'use strict';

// modules/memory.js
// TassMemoryEngine — Redis (short-term) + PostgreSQL (persistent) memory management

function TassMemoryEngine() {
    this.redis = null;
    this.pg    = null;
    this.windowSize = 20;
    this.ttl = 86400; // 24h default
}

TassMemoryEngine.prototype.init = function() {
    this.redis = MAIN.redis;
    this.pg    = MAIN.pgPool;
    this.windowSize = parseInt(CONF.conversation_window) || 20;
    this.ttl  = parseInt(CONF.redis_ttl_seconds) || 86400;
};

TassMemoryEngine.prototype._ensureClients = function() {
    if (!this.redis && MAIN && MAIN.redis) this.redis = MAIN.redis;
    if (!this.pg && MAIN && MAIN.pgPool) this.pg = MAIN.pgPool;
};

// ─── Redis Key Helpers ────────────────────────────────────────────────────────

TassMemoryEngine.prototype._convKey      = function(chatId) { return 'conv:' + chatId; };
TassMemoryEngine.prototype._langKey      = function(phone)  { return 'lang:' + phone; };
TassMemoryEngine.prototype._usageKey     = function(phone, date) { return 'usage:' + phone + ':' + date; };
TassMemoryEngine.prototype._subKey       = function(phone)  { return 'sub:' + phone; };
TassMemoryEngine.prototype._fnStateKey   = function(chatId) { return 'fnstate:' + chatId; };
TassMemoryEngine.prototype._profileKey   = function(phone)  { return 'profile:' + phone; };
TassMemoryEngine.prototype._groupKey     = function(groupId){ return 'group:' + groupId; };

TassMemoryEngine.prototype._todayStr = function() {
    return new Date().toISOString().substring(0, 10);
};

// ─── Conversation Window (Redis) ──────────────────────────────────────────────

TassMemoryEngine.prototype.getConversation = function(chatId, callback) {
    var self = this;
    self._ensureClients();
    if (!self.redis || typeof self.redis.lrange !== 'function') {
        return callback(null, []);
    }
    var key = self._convKey(chatId);
    self.redis.lrange(key, 0, -1, function(err, items) {
        if (err) {
            console.error('[Memory] Redis lrange error:', err.message);
            return callback(null, []);
        }
        var messages = [];
        for (var i = 0; i < items.length; i++) {
            try { messages.push(JSON.parse(items[i])); } catch(e) {}
        }
        callback(null, messages);
    });
};

TassMemoryEngine.prototype.appendMessage = function(chatId, role, content, callback) {
    var self = this;
    self._ensureClients();
    if (!self.redis || typeof self.redis.pipeline !== 'function') {
        if (callback) callback(null);
        return;
    }
    var key  = self._convKey(chatId);
    var item = JSON.stringify({ role: role, content: content, ts: Date.now() });

    // Pipeline: rpush + ltrim + expire
    var pipe = self.redis.pipeline();
    pipe.rpush(key, item);
    pipe.ltrim(key, -self.windowSize, -1);
    pipe.expire(key, self.ttl);
    pipe.exec(function(err) {
        if (err) console.error('[Memory] Redis append error:', err.message);
        if (callback) callback(err);
    });
};

TassMemoryEngine.prototype.clearConversation = function(chatId, callback) {
    this._ensureClients();
    if (!this.redis || typeof this.redis.del !== 'function') {
        if (callback) callback(null);
        return;
    }
    this.redis.del(this._convKey(chatId), function(err) {
        if (callback) callback(err);
    });
};

// ─── Language Preference (Redis) ──────────────────────────────────────────────

TassMemoryEngine.prototype.getLanguage = function(phone, callback) {
    this._ensureClients();
    if (!this.redis || typeof this.redis.get !== 'function') {
        return callback(null, 'fr');
    }
    this.redis.get(this._langKey(phone), function(err, val) {
        callback(null, val || 'fr');
    });
};

TassMemoryEngine.prototype.setLanguage = function(phone, lang, callback) {
    this._ensureClients();
    if (!this.redis || typeof this.redis.set !== 'function') {
        if (callback) callback(null);
        return;
    }
    var key = this._langKey(phone);
    this.redis.set(key, lang, 'EX', this.ttl * 30, function(err) {
        if (callback) callback(err);
    });
};

// ─── Daily Usage Counters (Redis) ─────────────────────────────────────────────

TassMemoryEngine.prototype.getUsage = function(phone, callback) {
    var self    = this;
    self._ensureClients();
    if (!self.redis || typeof self.redis.hgetall !== 'function') {
        return callback(null, { messages: 0, voiceSec: 0, images: 0 });
    }
    var today   = self._todayStr();
    var key     = self._usageKey(phone, today);
    self.redis.hgetall(key, function(err, data) {
        if (err || !data) {
            return callback(null, { messages: 0, voiceSec: 0, images: 0 });
        }
        callback(null, {
            messages  : parseInt(data.messages  || '0'),
            voiceSec  : parseInt(data.voiceSec  || '0'),
            images    : parseInt(data.images    || '0')
        });
    });
};

TassMemoryEngine.prototype.incrementUsage = function(phone, field, amount, callback) {
    var self  = this;
    self._ensureClients();
    if (!self.redis || typeof self.redis.pipeline !== 'function') {
        if (callback) callback(null);
        return;
    }
    var today = self._todayStr();
    var key   = self._usageKey(phone, today);
    var pipe  = self.redis.pipeline();
    pipe.hincrby(key, field, amount || 1);
    // Expire at midnight UTC+1 (next day boundary ~86400s)
    pipe.expire(key, 90000);
    pipe.exec(function(err) {
        if (callback) callback(err);
    });
};

// ─── Subscription Cache (Redis) ───────────────────────────────────────────────

TassMemoryEngine.prototype.getCachedSubscription = function(phone, callback) {
    this._ensureClients();
    if (!this.redis || typeof this.redis.get !== 'function') {
        return callback(null, null);
    }
    this.redis.get(this._subKey(phone), function(err, val) {
        if (err || !val) return callback(null, null);
        try { callback(null, JSON.parse(val)); } catch(e) { callback(null, null); }
    });
};

TassMemoryEngine.prototype.setCachedSubscription = function(phone, sub, callback) {
    this._ensureClients();
    if (!this.redis || typeof this.redis.set !== 'function') {
        if (callback) callback(null);
        return;
    }
    var key = this._subKey(phone);
    var ttl = 3600; // 1 hour cache
    this.redis.set(key, JSON.stringify(sub), 'EX', ttl, function(err) {
        if (callback) callback(err);
    });
};

// ─── User Profile Cache (Redis) ───────────────────────────────────────────────

TassMemoryEngine.prototype.getCachedProfile = function(phone, callback) {
    this._ensureClients();
    if (!this.redis || typeof this.redis.get !== 'function') {
        return callback(null, null);
    }
    this.redis.get(this._profileKey(phone), function(err, val) {
        if (err || !val) return callback(null, null);
        try { callback(null, JSON.parse(val)); } catch(e) { callback(null, null); }
    });
};

TassMemoryEngine.prototype.setCachedProfile = function(phone, profile, callback) {
    this._ensureClients();
    if (!this.redis || typeof this.redis.set !== 'function') {
        if (callback) callback(null);
        return;
    }
    var key = this._profileKey(phone);
    this.redis.set(key, JSON.stringify(profile), 'EX', 3600, function(err) {
        if (callback) callback(err);
    });
};

// ─── User Profile (PostgreSQL) ────────────────────────────────────────────────

TassMemoryEngine.prototype.getOrCreateUser = function(msg, callback) {
    var self = this;
    var phone = msg.phone;
    self._ensureClients();

    if (!self.pg || typeof self.pg.query !== 'function') {
        return callback(new Error('PostgreSQL pool unavailable'));
    }

    // Check cache first
    self.getCachedProfile(phone, function(err, cached) {
        if (cached) return callback(null, cached);

        var sql = 'SELECT * FROM users WHERE phone = $1 LIMIT 1';
        self.pg.query(sql, [phone], function(err, res) {
            if (err) return callback(err);

            if (res.rows.length > 0) {
                var user = res.rows[0];
                self.setCachedProfile(phone, user, function() {});
                return callback(null, user);
            }

            // Create new user
            var insertSql = `INSERT INTO users (phone, pushname, country_code, language, plan)
                             VALUES ($1, $2, $3, $4, $5) RETURNING *`;
            self.pg.query(insertSql, [phone, msg.pushName, msg.countryCode, 'fr', 'free'], function(err2, res2) {
                if (err2) return callback(err2);
                var newUser = res2.rows[0];
                self.setCachedProfile(phone, newUser, function() {});
                callback(null, newUser);
            });
        });
    });
};

TassMemoryEngine.prototype.updateUserLanguage = function(phone, lang, callback) {
    var self = this;
    self._ensureClients();
    if (!self.pg || typeof self.pg.query !== 'function') {
        if (callback) callback(new Error('PostgreSQL pool unavailable'));
        return;
    }
    self.pg.query('UPDATE users SET language = $1, updated_at = NOW() WHERE phone = $2',
        [lang, phone], function(err) {
            if (err) console.error('[Memory] updateUserLanguage error:', err.message);
            // Invalidate cache
            if (self.redis && typeof self.redis.del === 'function') self.redis.del(self._profileKey(phone), function() {});
            if (callback) callback(err);
        });
};

// ─── Message History (PostgreSQL) ─────────────────────────────────────────────

TassMemoryEngine.prototype.saveMessage = function(opts, callback) {
    this._ensureClients();
    if (!this.pg || typeof this.pg.query !== 'function') {
        if (callback) callback(new Error('PostgreSQL pool unavailable'));
        return;
    }
    var sql = `INSERT INTO messages (phone, chat_id, is_group, group_id, role, type, content, tokens)
               VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`;
    this.pg.query(sql, [
        opts.phone, opts.chatId, opts.isGroup || false,
        opts.groupId || null, opts.role, opts.type || 'text',
        opts.content, opts.tokens || 0
    ], function(err) {
        if (err) console.error('[Memory] saveMessage error:', err.message);
        if (callback) callback(err);
    });
};

TassMemoryEngine.prototype.getMessageHistory = function(chatId, limit, callback) {
    this._ensureClients();
    if (!this.pg || typeof this.pg.query !== 'function') {
        return callback(null, []);
    }
    var sql = `SELECT role, content, type, created_at FROM messages
               WHERE chat_id = $1 ORDER BY created_at DESC LIMIT $2`;
    this.pg.query(sql, [chatId, limit || 50], function(err, res) {
        if (err) return callback(err, []);
        callback(null, (res.rows || []).reverse());
    });
};

// ─── Function Loop State (Redis) ──────────────────────────────────────────────

TassMemoryEngine.prototype.getFnIterations = function(chatId, callback) {
    this._ensureClients();
    if (!this.redis || typeof this.redis.get !== 'function') {
        return callback(null, 0);
    }
    this.redis.get(this._fnStateKey(chatId), function(err, val) {
        callback(null, parseInt(val || '0'));
    });
};

TassMemoryEngine.prototype.incrementFnIterations = function(chatId, callback) {
    var self = this;
    self._ensureClients();
    if (!self.redis || typeof self.redis.pipeline !== 'function') {
        return callback && callback(null, 0);
    }
    var key  = self._fnStateKey(chatId);
    var pipe = self.redis.pipeline();
    pipe.incr(key);
    pipe.expire(key, 300); // 5 min TTL
    pipe.exec(function(err, results) {
        if (callback) callback(err, results ? parseInt(results[0][1]) : 0);
    });
};

TassMemoryEngine.prototype.resetFnIterations = function(chatId, callback) {
    this._ensureClients();
    if (!this.redis || typeof this.redis.del !== 'function') {
        if (callback) callback(null);
        return;
    }
    this.redis.del(this._fnStateKey(chatId), function(err) {
        if (callback) callback(err);
    });
};

// ─── Group Metadata (PostgreSQL + Redis) ──────────────────────────────────────

TassMemoryEngine.prototype.getOrCreateGroup = function(groupId, groupName, callback) {
    var self = this;
    self._ensureClients();
    if (!self.pg || typeof self.pg.query !== 'function') {
        return callback(new Error('PostgreSQL pool unavailable'));
    }
    var key  = self._groupKey(groupId);

    if (!self.redis || typeof self.redis.get !== 'function') {
        return self.pg.query('SELECT * FROM groups WHERE group_id = $1 LIMIT 1', [groupId], function(err, res) {
            if (err) return callback(err);
            if (res.rows.length > 0) return callback(null, res.rows[0]);
            var ins = `INSERT INTO groups (group_id, group_name) VALUES ($1, $2) RETURNING *`;
            self.pg.query(ins, [groupId, groupName || ''], function(err2, res2) {
                if (err2) return callback(err2);
                callback(null, res2.rows[0]);
            });
        });
    }

    self.redis.get(key, function(err, val) {
        if (val) {
            try { return callback(null, JSON.parse(val)); } catch(e) {}
        }

        var sql = 'SELECT * FROM groups WHERE group_id = $1 LIMIT 1';
        self.pg.query(sql, [groupId], function(err, res) {
            if (err) return callback(err);

            if (res.rows.length > 0) {
                var g = res.rows[0];
                self.redis.set(key, JSON.stringify(g), 'EX', 3600, function() {});
                return callback(null, g);
            }

            var ins = `INSERT INTO groups (group_id, group_name) VALUES ($1, $2) RETURNING *`;
            self.pg.query(ins, [groupId, groupName || ''], function(err2, res2) {
                if (err2) return callback(err2);
                var newG = res2.rows[0];
                self.redis.set(key, JSON.stringify(newG), 'EX', 3600, function() {});
                callback(null, newG);
            });
        });
    });
};

// ─── Abuse Logging ────────────────────────────────────────────────────────────

TassMemoryEngine.prototype.logAbuse = function(phone, reason, payload, callback) {
    this._ensureClients();
    if (!this.pg || typeof this.pg.query !== 'function') {
        if (callback) callback(new Error('PostgreSQL pool unavailable'));
        return;
    }
    var sql = 'INSERT INTO abuse_logs (phone, reason, payload) VALUES ($1, $2, $3)';
    this.pg.query(sql, [phone, reason, payload ? JSON.stringify(payload) : null], function(err) {
        if (err) console.error('[Memory] logAbuse error:', err.message);
        if (callback) callback(err);
    });
};

// ─── Function Logging ─────────────────────────────────────────────────────────

TassMemoryEngine.prototype.logFunctionCall = function(opts, callback) {
    this._ensureClients();
    if (!this.pg || typeof this.pg.query !== 'function') {
        if (callback) callback(new Error('PostgreSQL pool unavailable'));
        return;
    }
    var sql = `INSERT INTO function_logs (phone, fn_name, fn_args, fn_result, duration_ms, success)
               VALUES ($1, $2, $3, $4, $5, $6)`;
    this.pg.query(sql, [
        opts.phone, opts.fnName,
        opts.args ? JSON.stringify(opts.args) : null,
        opts.result ? String(opts.result).substring(0, 2000) : null,
        opts.durationMs || 0, opts.success !== false
    ], function(err) {
        if (err) console.error('[Memory] logFunctionCall error:', err.message);
        if (callback) callback(err);
    });
};

var instance = new TassMemoryEngine();

ON('ready', function() {
    instance.init();
});

module.exports = instance;
