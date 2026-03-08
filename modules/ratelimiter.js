'use strict';

// modules/ratelimiter.js
// TassRateLimiter — Enforces daily usage limits per plan

var memory = null;

function TassRateLimiter() {}

TassRateLimiter.prototype.init = function() {
    memory = MODULE('memory');
};

TassRateLimiter.prototype._memory = function() {
    if (!memory) memory = MODULE('memory');
    return memory;
};

TassRateLimiter.prototype._getLimits = function(plan) {
    if (plan === 'pro') {
        return {
            messages : parseInt(CONF.pro_daily_messages)  || 500,
            voiceSec : parseInt(CONF.pro_daily_voice_sec) || 3600,
            images   : parseInt(CONF.pro_daily_images)    || 20
        };
    }
    return {
        messages : parseInt(CONF.free_daily_messages)  || 20,
        voiceSec : parseInt(CONF.free_daily_voice_sec) || 120,
        images   : parseInt(CONF.free_daily_images)    || 2
    };
};

/*
    check(phone, plan, field) — checks if the user can send this type of request
    Returns:
    { allowed: true }
    { allowed: false, exceeded: Boolean, warning: Boolean, used: N, limit: N }
*/
TassRateLimiter.prototype.check = function(phone, plan, field, callback) {
    var self = this;
    var mem = self._memory();
    var limits = self._getLimits(plan || 'free');
    var limit  = limits[field || 'messages'];

    if (!mem || typeof mem.getUsage !== 'function') {
        return callback(null, { allowed: true });
    }

    mem.getUsage(phone, function(err, usage) {
        if (err) {
            // On Redis failure, degrade gracefully — allow through
            return callback(null, { allowed: true });
        }

        var used = usage[field || 'messages'] || 0;
        var ratio = used / limit;

        if (ratio >= 1) {
            return callback(null, {
                allowed  : false,
                exceeded : true,
                warning  : false,
                used     : used,
                limit    : limit,
                field    : field
            });
        }

        if (ratio >= 0.8) {
            return callback(null, {
                allowed  : true,
                exceeded : false,
                warning  : true,
                used     : used,
                limit    : limit,
                field    : field
            });
        }

        callback(null, { allowed: true, used: used, limit: limit });
    });
};

TassRateLimiter.prototype.increment = function(phone, field, amount, callback) {
    var mem = this._memory();
    if (!mem || typeof mem.incrementUsage !== 'function') {
        return callback && callback(null);
    }
    mem.incrementUsage(phone, field || 'messages', amount || 1, callback);
};

// ─── Response messages ────────────────────────────────────────────────────────

TassRateLimiter.prototype.getWarningMessage = function(used, limit, lang) {
    var remaining = limit - used;
    if (lang === 'en') {
        return '⚠️ You have ' + remaining + ' messages remaining today. Upgrade to Pro for unlimited access.';
    }
    return '⚠️ Il te reste ' + remaining + ' messages aujourd\'hui. Passe à Pro pour un accès illimité.';
};

TassRateLimiter.prototype.getLimitMessage = function(plan, lang) {
    if (lang === 'en') {
        return '🚫 You\'ve reached your daily limit. Upgrade to Tass Pro to continue.\n\nReply *UPGRADE* to get your payment link.';
    }
    return '🚫 Tu as atteint ta limite quotidienne. Passe à Tass Pro pour continuer.\n\nRéponds *UPGRADE* pour obtenir ton lien de paiement.';
};

var instance = new TassRateLimiter();

ON('ready', function() {
    instance.init();
});

module.exports = instance;
