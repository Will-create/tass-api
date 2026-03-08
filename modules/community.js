'use strict';

// modules/community.js
// Community domain service for consented member growth and campaign workflows.

var crypto = require('crypto');
var memory = null;

function TassCommunityService() {}

TassCommunityService.prototype.init = function() {
    memory = MODULE('memory');
};

TassCommunityService.prototype._memory = function() {
    if (!memory) memory = MODULE('memory');
    return memory;
};

TassCommunityService.prototype._pg = function() {
    return MAIN.pgPool;
};

TassCommunityService.prototype._secret = function() {
    return CONF.secret || 'tass-community-secret';
};

TassCommunityService.prototype._sign = function(data) {
    return crypto.createHmac('sha256', this._secret()).update(data).digest('base64url');
};

TassCommunityService.prototype.createJoinToken = function(phone, campaignType, ttlHours) {
    var ttl = parseInt(ttlHours || CONF.community_join_link_ttl_hours || '72', 10) || 72;
    var payload = {
        p: String(phone || ''),
        c: String(campaignType || 'join_invite'),
        exp: Date.now() + (ttl * 3600 * 1000)
    };
    var p64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
    var sig = this._sign(p64);
    return p64 + '.' + sig;
};

TassCommunityService.prototype.verifyJoinToken = function(token) {
    if (!token || token.indexOf('.') === -1) return { ok: false, reason: 'invalid_token' };
    var parts = String(token).split('.');
    if (parts.length !== 2) return { ok: false, reason: 'invalid_token' };

    var p64 = parts[0];
    var sig = parts[1];
    var expected = this._sign(p64);
    var a = Buffer.from(sig);
    var b = Buffer.from(expected);
    if (a.length !== b.length) return { ok: false, reason: 'bad_signature' };
    try {
        if (!crypto.timingSafeEqual(a, b)) return { ok: false, reason: 'bad_signature' };
    } catch (e) {
        return { ok: false, reason: 'bad_signature' };
    }

    var payload = null;
    try {
        payload = JSON.parse(Buffer.from(p64, 'base64url').toString('utf8'));
    } catch (e2) {
        return { ok: false, reason: 'invalid_payload' };
    }
    if (!payload || !payload.p || !payload.exp) return { ok: false, reason: 'invalid_payload' };
    if (Date.now() > parseInt(payload.exp, 10)) return { ok: false, reason: 'expired' };

    return {
        ok: true,
        phone: String(payload.p),
        campaignType: String(payload.c || 'join_invite'),
        expiresAt: parseInt(payload.exp, 10)
    };
};

TassCommunityService.prototype.getJoinLink = function(phone, campaignType, callback) {
    var token = this.createJoinToken(phone, campaignType);
    var base = (CONF.public_base_url || '').replace(/\/+$/, '');
    var target = base ? (base + '/community/join/' + token + '/') : ('/community/join/' + token + '/');
    var shortener = MODULE('shortener');

    if (!shortener || typeof shortener.createOrUpdateScope !== 'function') {
        return callback(null, { url: target, longUrl: target, shortUrl: null, token: token });
    }

    shortener.createOrUpdateScope(target, phone, 'community', campaignType || 'join_invite', function(err, rec) {
        if (err || !rec) return callback(null, { url: target, longUrl: target, shortUrl: null, token: token });
        var shortUrl = shortener.asPublicUrl(rec);
        callback(null, {
            url: shortUrl || target,
            longUrl: target,
            shortUrl: shortUrl || null,
            token: token,
            shortCode: rec.code || null
        });
    });
};

TassCommunityService.prototype.getMemberByPhone = function(phone, callback) {
    var pg = this._pg();
    if (!pg) return callback(new Error('PostgreSQL unavailable'));
    if (!phone) return callback(null, null);

    var sql = `SELECT *
               FROM community_members
               WHERE phone = $1
               LIMIT 1`;
    pg.query(sql, [phone], function(err, res) {
        if (err) return callback(err);
        callback(null, (res.rows && res.rows[0]) || null);
    });
};

TassCommunityService.prototype.upsertMember = function(payload, callback) {
    var pg = this._pg();
    if (!pg) return callback(new Error('PostgreSQL unavailable'));
    if (!payload || !payload.phone) return callback(new Error('Missing phone'));

    var p = payload;
    var sql = `INSERT INTO community_members
               (phone, full_name, language, city, country, member_type, domain_tags, description, catalog_enabled, consent_joined_at, marketing_opt_in, active, updated_at)
               VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, COALESCE($10, NOW()), COALESCE($11, TRUE), COALESCE($12, TRUE), NOW())
               ON CONFLICT (phone) DO UPDATE
               SET full_name = EXCLUDED.full_name,
                   language = EXCLUDED.language,
                   city = EXCLUDED.city,
                   country = EXCLUDED.country,
                   member_type = EXCLUDED.member_type,
                   domain_tags = EXCLUDED.domain_tags,
                   description = EXCLUDED.description,
                   catalog_enabled = EXCLUDED.catalog_enabled,
                   consent_joined_at = COALESCE(community_members.consent_joined_at, EXCLUDED.consent_joined_at),
                   marketing_opt_in = EXCLUDED.marketing_opt_in,
                   active = EXCLUDED.active,
                   updated_at = NOW()
               RETURNING *`;

    pg.query(sql, [
        p.phone,
        p.fullName || p.full_name || null,
        p.language || 'fr',
        p.city || null,
        p.country || 'BF',
        p.memberType || p.member_type || 'individual',
        p.domainTags || p.domain_tags || null,
        p.description || null,
        p.catalogEnabled === true || p.catalog_enabled === true,
        p.consentJoinedAt || p.consent_joined_at || null,
        p.marketingOptIn !== false && p.marketing_opt_in !== false,
        p.active !== false
    ], function(err, res) {
        if (err) return callback(err);
        callback(null, res.rows[0]);
    });
};

TassCommunityService.prototype.setCommunityOpt = function(phone, enabled, callback) {
    var pg = this._pg();
    if (!pg) return callback(new Error('PostgreSQL unavailable'));
    if (!phone) return callback(new Error('Missing phone'));

    pg.query(
        `UPDATE community_members
         SET marketing_opt_in = $1, updated_at = NOW()
         WHERE phone = $2`,
        [enabled === true, phone],
        function(err) {
            if (callback) callback(err || null);
        }
    );
};

TassCommunityService.prototype.isEligibleForWinner = function(phone, callback) {
    var pg = this._pg();
    if (!pg) return callback(new Error('PostgreSQL unavailable'));
    if (!phone) return callback(null, false);

    var cooldownDays = parseInt(CONF.community_winner_cooldown_days || '30', 10) || 30;
    var sql = `SELECT cm.id
               FROM community_members cm
               WHERE cm.phone = $1
                 AND cm.active = TRUE
                 AND cm.marketing_opt_in = TRUE
                 AND cm.consent_joined_at IS NOT NULL
                 AND NOT EXISTS (
                    SELECT 1
                    FROM community_winner_draws cwd
                    WHERE cwd.member_id = cm.id
                      AND cwd.draw_date >= CURRENT_DATE - ($2 || ' days')::interval
                 )
               LIMIT 1`;
    pg.query(sql, [phone, String(cooldownDays)], function(err, res) {
        if (err) return callback(err);
        callback(null, !!(res.rows && res.rows.length));
    });
};

TassCommunityService.prototype.logInvite = function(phone, campaignType, callback) {
    var pg = this._pg();
    if (!pg) return callback && callback(new Error('PostgreSQL unavailable'));
    if (!phone) return callback && callback(new Error('Missing phone'));

    var sql = `INSERT INTO community_invite_logs (phone, campaign_type, sent_at)
               VALUES ($1, $2, NOW())`;
    pg.query(sql, [phone, campaignType || 'join_invite'], function(err) {
        if (callback) callback(err || null);
    });
};

TassCommunityService.prototype.markInviteClicked = function(phone, campaignType, callback) {
    var pg = this._pg();
    if (!pg) return callback && callback(new Error('PostgreSQL unavailable'));
    if (!phone) return callback && callback(new Error('Missing phone'));

    var sql = `UPDATE community_invite_logs
               SET clicked_at = COALESCE(clicked_at, NOW())
               WHERE id = (
                   SELECT id
                   FROM community_invite_logs
                   WHERE phone = $1
                     AND campaign_type = $2
                   ORDER BY sent_at DESC
                   LIMIT 1
               )`;
    pg.query(sql, [phone, campaignType || 'join_invite'], function(err) {
        if (callback) callback(err || null);
    });
};

TassCommunityService.prototype.markInviteJoined = function(phone, campaignType, callback) {
    var pg = this._pg();
    if (!pg) return callback && callback(new Error('PostgreSQL unavailable'));
    if (!phone) return callback && callback(new Error('Missing phone'));

    var sql = `UPDATE community_invite_logs
               SET joined_at = COALESCE(joined_at, NOW())
               WHERE id = (
                   SELECT id
                   FROM community_invite_logs
                   WHERE phone = $1
                     AND campaign_type = $2
                   ORDER BY sent_at DESC
                   LIMIT 1
               )`;
    pg.query(sql, [phone, campaignType || 'join_invite'], function(err) {
        if (callback) callback(err || null);
    });
};

TassCommunityService.prototype.adminListSubmissions = function(status, limit, offset, callback) {
    var pg = this._pg();
    if (!pg) return callback(new Error('PostgreSQL unavailable'));

    var st = status || 'pending';
    var lim = parseInt(limit || '30', 10) || 30;
    var off = parseInt(offset || '0', 10) || 0;
    var sql = `SELECT cvs.*,
                      cm.phone,
                      cm.full_name,
                      cm.city,
                      cm.member_type,
                      cwd.draw_date
               FROM community_visibility_submissions cvs
               JOIN community_members cm ON cm.id = cvs.member_id
               JOIN community_winner_draws cwd ON cwd.id = cvs.draw_id
               WHERE ($1 = 'all' OR cvs.admin_status = $1)
               ORDER BY cvs.created_at DESC
               LIMIT $2 OFFSET $3`;

    pg.query(sql, [st, lim, off], function(err, res) {
        if (err) return callback(err);
        callback(null, res.rows || []);
    });
};

TassCommunityService.prototype.adminModerateSubmission = function(id, status, note, reviewer, callback) {
    var pg = this._pg();
    if (!pg) return callback(new Error('PostgreSQL unavailable'));
    if (!id) return callback(new Error('Missing submission id'));

    var nextStatus = status === 'approved' ? 'approved' : 'rejected';
    var sql = `UPDATE community_visibility_submissions
               SET admin_status = $1,
                   admin_note = $2,
                   reviewed_by = $3,
                   reviewed_at = NOW(),
                   publish_start_at = CASE WHEN $1 = 'approved' THEN NOW() ELSE NULL END,
                   publish_end_at = CASE WHEN $1 = 'approved' THEN NOW() + INTERVAL '24 hours' ELSE NULL END,
                   updated_at = NOW()
               WHERE id = $4
               RETURNING *`;
    pg.query(sql, [nextStatus, note || null, reviewer || 'admin', parseInt(id, 10)], function(err, res) {
        if (err) return callback(err);
        if (!res.rows || !res.rows.length) return callback(new Error('Submission not found'));
        callback(null, res.rows[0]);
    });
};

TassCommunityService.prototype.adminListMembers = function(limit, offset, callback) {
    var pg = this._pg();
    if (!pg) return callback(new Error('PostgreSQL unavailable'));
    var lim = parseInt(limit || '50', 10) || 50;
    var off = parseInt(offset || '0', 10) || 0;
    var sql = `SELECT id, phone, full_name, language, city, country, member_type, domain_tags,
                      catalog_enabled, marketing_opt_in, active, consent_joined_at, created_at, updated_at
               FROM community_members
               ORDER BY updated_at DESC
               LIMIT $1 OFFSET $2`;
    pg.query(sql, [lim, off], function(err, res) {
        if (err) return callback(err);
        callback(null, res.rows || []);
    });
};

TassCommunityService.prototype.adminStats = function(callback) {
    var pg = this._pg();
    if (!pg) return callback(new Error('PostgreSQL unavailable'));

    var sql = `
    SELECT
      (SELECT COUNT(*)::INT FROM community_members WHERE active = TRUE) AS members_active,
      (SELECT COUNT(*)::INT FROM community_members WHERE marketing_opt_in = TRUE) AS members_opt_in,
      (SELECT COUNT(*)::INT FROM community_catalog_items WHERE active = TRUE) AS catalog_items_active,
      (SELECT COUNT(*)::INT FROM community_visibility_submissions WHERE admin_status = 'pending') AS submissions_pending,
      (SELECT COUNT(*)::INT FROM community_visibility_submissions WHERE admin_status = 'approved') AS submissions_approved,
      (SELECT COUNT(*)::INT FROM community_visibility_submissions WHERE admin_status = 'rejected') AS submissions_rejected,
      (SELECT COUNT(*)::INT FROM community_winner_draws WHERE draw_date = CURRENT_DATE) AS today_draws,
      (SELECT COUNT(*)::INT FROM community_invite_logs WHERE sent_at >= NOW() - INTERVAL '7 days') AS invites_7d,
      (SELECT COUNT(*)::INT FROM community_invite_logs WHERE clicked_at IS NOT NULL AND sent_at >= NOW() - INTERVAL '7 days') AS clicks_7d,
      (SELECT COUNT(*)::INT FROM community_invite_logs WHERE joined_at IS NOT NULL AND sent_at >= NOW() - INTERVAL '7 days') AS joins_7d
    `;

    pg.query(sql, [], function(err, res) {
        if (err) return callback(err);
        callback(null, (res.rows && res.rows[0]) || {});
    });
};

var instance = new TassCommunityService();

ON('ready', function() {
    instance.init();
});

module.exports = instance;
