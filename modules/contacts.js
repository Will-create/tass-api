'use strict';

// modules/contacts.js
// Contact capture service from webhook events and Zapwize group APIs.

function TassContactsService() {
    this.pg = null;
}

TassContactsService.prototype.init = function() {
    this.pg = MAIN.pgPool;
};

TassContactsService.prototype._pg = function() {
    if (!this.pg && MAIN && MAIN.pgPool) this.pg = MAIN.pgPool;
    return this.pg;
};

TassContactsService.prototype._normalizePhone = function(input) {
    if (input === undefined || input === null) return '';
    var raw = String(input).trim();
    if (!raw) return '';
    raw = raw.split('@')[0];
    raw = raw.split(':')[0];
    raw = raw.replace(/^\+/, '');
    var digits = raw.replace(/[^\d]/g, '');
    return digits || '';
};

TassContactsService.prototype._normalizeGroupId = function(input) {
    if (input === undefined || input === null) return '';
    var raw = String(input).trim();
    if (!raw) return '';
    if (raw.indexOf('@') === -1 && /^\d+$/.test(raw)) return raw + '@g.us';
    return raw;
};

TassContactsService.prototype._extractPhones = function(items) {
    var out = [];
    if (!items) return out;
    var arr = Array.isArray(items) ? items : [items];
    for (var i = 0; i < arr.length; i++) {
        var v = arr[i];
        if (!v) continue;
        if (typeof v === 'string' || typeof v === 'number') {
            out.push(this._normalizePhone(v));
            continue;
        }
        out.push(this._normalizePhone(v.phone));
        out.push(this._normalizePhone(v.number));
        out.push(this._normalizePhone(v.id));
        out.push(this._normalizePhone(v.jid));
        out.push(this._normalizePhone(v.user));
        out.push(this._normalizePhone(v.participant));
        if (v.wa_id) out.push(this._normalizePhone(v.wa_id));
    }
    var uniq = {};
    var clean = [];
    for (var j = 0; j < out.length; j++) {
        var p = out[j];
        if (!p || uniq[p]) continue;
        uniq[p] = 1;
        clean.push(p);
    }
    return clean;
};

TassContactsService.prototype._extractSharedContactPhones = function(rawContent) {
    var phones = [];
    if (!rawContent) return phones;

    var consume = function(v) {
        if (!v) return;
        if (typeof v === 'string' || typeof v === 'number') {
            phones.push(String(v));
            return;
        }
        if (Array.isArray(v)) {
            for (var i = 0; i < v.length; i++) consume(v[i]);
            return;
        }
        if (v.phone) phones.push(v.phone);
        if (v.number) phones.push(v.number);
        if (v.wa_id) phones.push(v.wa_id);
        if (v.value && /phone|tel/i.test(String(v.type || ''))) phones.push(v.value);
        if (v.phones) consume(v.phones);
        if (v.contacts) consume(v.contacts);
        if (v.vcard && typeof v.vcard === 'string') {
            var m = v.vcard.match(/TEL[^:]*:([^\n\r]+)/ig);
            if (m && m.length) {
                for (var k = 0; k < m.length; k++) {
                    var x = m[k].split(':');
                    if (x[1]) phones.push(x[1]);
                }
            }
        }
    };

    consume(rawContent);
    return this._extractPhones(phones);
};

TassContactsService.prototype._upsertContact = function(data, callback) {
    var pg = this._pg();
    if (!pg || typeof pg.query !== 'function') {
        return callback && callback(new Error('PostgreSQL pool unavailable'));
    }

    var phone = this._normalizePhone(data.phone);
    if (!phone) return callback && callback(null, false);

    var sql = `INSERT INTO contacts
               (phone, pushname, country_code, first_seen_at, last_seen_at, last_message_at, last_chat_id,
                is_user_sender, is_group_member, from_message_count, from_group_count, last_source, updated_at)
               VALUES ($1, $2, $3, NOW(), NOW(), $4, $5, $6, $7, $8, $9, $10, NOW())
               ON CONFLICT(phone) DO UPDATE
               SET pushname = COALESCE(EXCLUDED.pushname, contacts.pushname),
                   country_code = COALESCE(EXCLUDED.country_code, contacts.country_code),
                   last_seen_at = NOW(),
                   last_message_at = COALESCE(EXCLUDED.last_message_at, contacts.last_message_at),
                   last_chat_id = COALESCE(EXCLUDED.last_chat_id, contacts.last_chat_id),
                   is_user_sender = contacts.is_user_sender OR EXCLUDED.is_user_sender,
                   is_group_member = contacts.is_group_member OR EXCLUDED.is_group_member,
                   from_message_count = contacts.from_message_count + EXCLUDED.from_message_count,
                   from_group_count = contacts.from_group_count + EXCLUDED.from_group_count,
                   last_source = COALESCE(EXCLUDED.last_source, contacts.last_source),
                   updated_at = NOW()`;

    var isSender = data.isUserSender === true;
    var isGroupMember = data.isGroupMember === true;
    var touchMsg = data.touchMessage === true;
    pg.query(sql, [
        phone,
        data.pushname || null,
        data.countryCode || null,
        touchMsg ? new Date() : null,
        data.lastChatId || null,
        isSender,
        isGroupMember,
        touchMsg ? 1 : 0,
        isGroupMember ? 1 : 0,
        data.lastSource || null
    ], function(err) {
        if (err) return callback && callback(err);
        callback && callback(null, true);
    });
};

TassContactsService.prototype._upsertMembership = function(phone, groupId, groupName, source, callback) {
    var pg = this._pg();
    if (!pg || typeof pg.query !== 'function') {
        return callback && callback(new Error('PostgreSQL pool unavailable'));
    }
    if (!phone || !groupId) return callback && callback(null);

    var sql = `INSERT INTO contact_group_memberships
               (contact_phone, group_id, group_name, source, first_seen_at, last_seen_at, updated_at)
               VALUES ($1, $2, $3, $4, NOW(), NOW(), NOW())
               ON CONFLICT(contact_phone, group_id) DO UPDATE
               SET group_name = COALESCE(NULLIF(EXCLUDED.group_name, ''), contact_group_memberships.group_name),
                   source = COALESCE(EXCLUDED.source, contact_group_memberships.source),
                   last_seen_at = NOW(),
                   updated_at = NOW()`;
    pg.query(sql, [phone, groupId, groupName || null, source || 'webhook'], function(err) {
        if (callback) callback(err);
    });
};

TassContactsService.prototype._upsertGroupMeta = function(groupId, groupName, memberCount, callback) {
    var pg = this._pg();
    if (!pg || typeof pg.query !== 'function') {
        return callback && callback(new Error('PostgreSQL pool unavailable'));
    }
    if (!groupId) return callback && callback(null);

    var sql = `INSERT INTO groups (group_id, group_name, member_count, updated_at)
               VALUES ($1, $2, $3, NOW())
               ON CONFLICT(group_id) DO UPDATE
               SET group_name = COALESCE(NULLIF(EXCLUDED.group_name, ''), groups.group_name),
                   member_count = CASE
                       WHEN EXCLUDED.member_count IS NULL OR EXCLUDED.member_count <= 0 THEN groups.member_count
                       ELSE GREATEST(groups.member_count, EXCLUDED.member_count)
                   END,
                   updated_at = NOW()`;
    pg.query(sql, [groupId, groupName || null, memberCount || 0], function(err) {
        if (callback) callback(err);
    });
};

TassContactsService.prototype.captureFromMessage = function(msg, callback) {
    callback = callback || function() {};
    var self = this;
    var pg = self._pg();
    if (!pg || typeof pg.query !== 'function') return callback(null);
    if (!msg) return callback(null);

    var senderPhone = self._normalizePhone(msg.phone);
    var groupId = msg.group && msg.group.id ? String(msg.group.id) : '';
    var groupName = msg.group && msg.group.name ? String(msg.group.name) : '';
    var raw = msg.raw || {};
    var rawGroup = raw.group || {};
    var membersRaw = rawGroup.members || rawGroup.participants || raw.participants || raw.members;
    var groupMembers = self._extractPhones(membersRaw);
    var sharedPhones = (msg.type === 'contact')
        ? self._extractSharedContactPhones(raw.content)
        : [];

    var seen = {};
    var queue = [];
    var totalUpserts = 0;

    var enqueue = function(fn) { queue.push(fn); };

    var addContact = function(phone, opts) {
        if (!phone) return;
        if (!seen[phone]) seen[phone] = { phone: phone };
        var x = seen[phone];
        if (opts.pushname && !x.pushname) x.pushname = opts.pushname;
        if (opts.countryCode && !x.countryCode) x.countryCode = opts.countryCode;
        x.isUserSender = x.isUserSender || opts.isUserSender;
        x.isGroupMember = x.isGroupMember || opts.isGroupMember;
        x.touchMessage = x.touchMessage || opts.touchMessage;
        x.lastChatId = x.lastChatId || opts.lastChatId;
        x.lastSource = opts.lastSource || x.lastSource;
    };

    addContact(senderPhone, {
        pushname: msg.pushName || null,
        countryCode: msg.countryCode || null,
        isUserSender: true,
        isGroupMember: msg.isGroup === true,
        touchMessage: true,
        lastChatId: msg.chatId || null,
        lastSource: msg.isGroup ? 'webhook_group_sender' : 'webhook_direct_sender'
    });

    for (var i = 0; i < groupMembers.length; i++) {
        addContact(groupMembers[i], {
            isGroupMember: true,
            touchMessage: false,
            lastSource: 'webhook_group_member'
        });
    }

    for (var j = 0; j < sharedPhones.length; j++) {
        addContact(sharedPhones[j], {
            isGroupMember: false,
            touchMessage: false,
            lastSource: 'webhook_shared_contact'
        });
    }

    Object.keys(seen).forEach(function(phone) {
        enqueue(function(next) {
            self._upsertContact(seen[phone], function(err, ok) {
                if (!err && ok) totalUpserts++;
                if (groupId && seen[phone].isGroupMember) {
                    return self._upsertMembership(phone, groupId, groupName, 'webhook', function() {
                        next(err);
                    });
                }
                next(err);
            });
        });
    });

    if (groupId) {
        enqueue(function(next) {
            self._upsertGroupMeta(groupId, groupName, groupMembers.length, function() {
                next();
            });
        });
    }

    self._series(queue, function(err) {
        if (err) console.error('[Contacts] captureFromMessage error:', err.message);
        callback(null, { contactsUpserted: totalUpserts, groupMembersSeen: groupMembers.length });
    });
};

TassContactsService.prototype._knownGroupIdsFromDb = function(limit, callback) {
    var pg = this._pg();
    if (!pg || typeof pg.query !== 'function') return callback(null, []);
    var l = parseInt(limit || 300, 10);
    if (isNaN(l) || l < 1) l = 300;
    if (l > 2000) l = 2000;
    var sql = `SELECT DISTINCT group_id
               FROM groups
               WHERE group_id IS NOT NULL AND group_id <> ''
               ORDER BY group_id
               LIMIT $1`;
    pg.query(sql, [l], function(err, res) {
        if (err) return callback(err);
        var out = [];
        var rows = (res && res.rows) ? res.rows : [];
        for (var i = 0; i < rows.length; i++) {
            if (rows[i] && rows[i].group_id) out.push(String(rows[i].group_id));
        }
        callback(null, out);
    });
};

TassContactsService.prototype.syncFromZapwizeGroups = function(opts, callback) {
    callback = callback || function() {};
    opts = opts || {};
    var self = this;
    var zap = MODULE('zapwize');
    if (!zap || typeof zap.getGroupParticipants !== 'function') {
        return callback(new Error('Zapwize group API client not available'));
    }

    var summary = {
        triggerType: opts.triggerType || 'manual_admin',
        groupsScanned: 0,
        membersSeen: 0,
        contactsUpserted: 0,
        status: 'success',
        errorMessage: null
    };

    var provided = Array.isArray(opts.groupIds) ? opts.groupIds : [];
    var explicitIds = [];
    for (var p = 0; p < provided.length; p++) {
        var gidRaw = self._normalizeGroupId(provided[p]);
        if (!gidRaw) continue;
        if (explicitIds.indexOf(gidRaw) === -1) explicitIds.push(gidRaw);
    }
    var readGroupIds = explicitIds.length ? function(cb) { cb(null, explicitIds); } : function(cb) {
        self._knownGroupIdsFromDb(opts.groupLimit || 500, cb);
    };

    readGroupIds(function(errIds, ids) {
        if (errIds) {
            summary.status = 'error';
            summary.errorMessage = errIds.message;
            return self._logSync(summary, function() {
                callback(errIds, summary);
            });
        }

        var groupIds = [];
        for (var i = 0; i < (ids || []).length; i++) {
            var gid = String(ids[i] || '').trim();
            if (!gid) continue;
            if (groupIds.indexOf(gid) === -1) groupIds.push(gid);
        }

        summary.groupsScanned = groupIds.length;
        if (!groupIds.length) {
            var noGroupErr = new Error('No known WhatsApp groups found for sync');
            var failOnNoGroups = opts.failOnNoGroups !== false;
            if (failOnNoGroups) {
                summary.status = 'error';
                summary.errorMessage = noGroupErr.message;
                return self._logSync(summary, function() {
                    callback(noGroupErr, summary);
                });
            }
            summary.status = 'success';
            summary.errorMessage = null;
            return self._logSync(summary, function() {
                callback(null, summary);
            });
        }

        var queue = [];
        groupIds.forEach(function(groupId) {
            queue.push(function(nextGroup) {
                zap.getGroupParticipants(groupId, function(errParts, partsPayload) {
                    if (errParts) return nextGroup(errParts);

                    var members = zap.extractGroupParticipants(partsPayload);
                    var phones = self._extractPhones(members);
                    summary.membersSeen += phones.length;

                    var groupName = '';
                    if (typeof zap.extractGroupName === 'function') {
                        groupName = zap.extractGroupName(partsPayload);
                    }

                    var persistMembers = function() {
                        var membersQueue = [];
                        for (var j = 0; j < phones.length; j++) {
                            (function(phone) {
                                membersQueue.push(function(n) {
                                    self._upsertContact({
                                        phone: phone,
                                        isGroupMember: true,
                                        touchMessage: false,
                                        lastSource: 'zapwize_group_sync'
                                    }, function(err2, ok) {
                                        if (!err2 && ok) summary.contactsUpserted++;
                                        self._upsertMembership(phone, groupId, groupName, 'zapwize_api', function() {
                                            n(err2);
                                        });
                                    });
                                });
                            })(phones[j]);
                        }

                        membersQueue.push(function(n2) {
                            self._upsertGroupMeta(groupId, groupName, phones.length, function(errMeta) {
                                n2(errMeta);
                            });
                        });

                        self._series(membersQueue, nextGroup);
                    };

                    if (groupName || typeof zap.getGroupMetadata !== 'function') return persistMembers();
                    zap.getGroupMetadata(groupId, function(errMetaApi, metaPayload) {
                        if (!errMetaApi && typeof zap.extractGroupName === 'function') {
                            groupName = zap.extractGroupName(metaPayload) || groupName;
                        }
                        persistMembers();
                    });
                });
            });
        });

        self._series(queue, function(seriesErr) {
            if (seriesErr) {
                summary.status = 'partial';
                summary.errorMessage = seriesErr.message || 'Partial sync errors';
            }
            self._logSync(summary, function() {
                callback(seriesErr, summary);
            });
        });
    });
};

TassContactsService.prototype._logSync = function(summary, callback) {
    var pg = this._pg();
    if (!pg || typeof pg.query !== 'function') return callback && callback();
    var sql = `INSERT INTO contact_sync_logs
               (trigger_type, status, groups_scanned, members_seen, contacts_upserted, error_message)
               VALUES ($1, $2, $3, $4, $5, $6)`;
    pg.query(sql, [
        summary.triggerType || 'manual_admin',
        summary.status || 'success',
        summary.groupsScanned || 0,
        summary.membersSeen || 0,
        summary.contactsUpserted || 0,
        summary.errorMessage || null
    ], function() {
        callback && callback();
    });
};

TassContactsService.prototype.adminListContacts = function(opts, callback) {
    opts = opts || {};
    var pg = this._pg();
    if (!pg || typeof pg.query !== 'function') {
        return callback(new Error('PostgreSQL pool unavailable'));
    }

    var limit = parseInt(opts.limit || 100, 10);
    if (isNaN(limit) || limit < 1) limit = 100;
    if (limit > 500) limit = 500;
    var offset = parseInt(opts.offset || 0, 10);
    if (isNaN(offset) || offset < 0) offset = 0;
    var q = String(opts.q || '').trim();
    var source = String(opts.source || 'all').trim();

    var sql = `SELECT c.id, c.phone, c.pushname, c.country_code, c.first_seen_at, c.last_seen_at, c.last_message_at,
                      c.last_chat_id, c.is_user_sender, c.is_group_member, c.from_message_count, c.from_group_count,
                      c.last_source, c.updated_at,
                      COALESCE(gm.group_count, 0) AS group_count
               FROM contacts c
               LEFT JOIN (
                   SELECT contact_phone, COUNT(*)::INT AS group_count
                   FROM contact_group_memberships
                   GROUP BY contact_phone
               ) gm ON gm.contact_phone = c.phone
               WHERE ($1 = '' OR c.phone ILIKE ('%' || $1 || '%') OR c.pushname ILIKE ('%' || $1 || '%'))
                 AND ($2 = 'all' OR c.last_source = $2)
               ORDER BY c.last_seen_at DESC, c.id DESC
               LIMIT $3 OFFSET $4`;

    pg.query(sql, [q, source, limit, offset], function(err, res) {
        if (err) return callback(err);
        callback(null, res.rows || []);
    });
};

TassContactsService.prototype.adminStats = function(callback) {
    var pg = this._pg();
    if (!pg || typeof pg.query !== 'function') {
        return callback(new Error('PostgreSQL pool unavailable'));
    }
    var sql = `SELECT
      (SELECT COUNT(*)::INT FROM contacts) AS contacts_total,
      (SELECT COUNT(*)::INT FROM contacts WHERE is_user_sender = TRUE) AS senders_total,
      (SELECT COUNT(*)::INT FROM contacts WHERE is_group_member = TRUE) AS group_members_total,
      (SELECT COUNT(*)::INT FROM contact_group_memberships) AS memberships_total,
      (SELECT COUNT(*)::INT FROM contact_sync_logs WHERE created_at >= NOW() - INTERVAL '7 days') AS sync_runs_7d`;
    pg.query(sql, [], function(err, res) {
        if (err) return callback(err);
        callback(null, (res.rows && res.rows[0]) ? res.rows[0] : {
            contacts_total: 0,
            senders_total: 0,
            group_members_total: 0,
            memberships_total: 0,
            sync_runs_7d: 0
        });
    });
};

TassContactsService.prototype.adminRecentSyncs = function(limit, callback) {
    var pg = this._pg();
    if (!pg || typeof pg.query !== 'function') {
        return callback(new Error('PostgreSQL pool unavailable'));
    }
    var l = parseInt(limit || 8, 10);
    if (isNaN(l) || l < 1) l = 8;
    if (l > 100) l = 100;
    pg.query(
        `SELECT id, trigger_type, status, groups_scanned, members_seen, contacts_upserted, error_message, created_at
         FROM contact_sync_logs
         ORDER BY created_at DESC
         LIMIT $1`,
        [l],
        function(err, res) {
            if (err) return callback(err);
            callback(null, res.rows || []);
        }
    );
};

TassContactsService.prototype._series = function(tasks, done) {
    done = done || function() {};
    var i = 0;
    var next = function(err) {
        if (err) return done(err);
        if (i >= tasks.length) return done();
        var fn = tasks[i++];
        try {
            fn(next);
        } catch (e) {
            done(e);
        }
    };
    next();
};

var instance = new TassContactsService();

ON('ready', function() {
    instance.init();
});

module.exports = instance;
