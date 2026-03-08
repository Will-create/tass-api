'use strict';

// modules/shortener.js
// Short URL helper for payment and campaign links.

var crypto = require('crypto');

function TassShortener() {}

TassShortener.prototype._pg = function() {
    return MAIN.pgPool;
};

TassShortener.prototype._baseUrl = function() {
    return (CONF.shortener_base_url || CONF.public_base_url || '').replace(/\/+$/, '');
};

TassShortener.prototype._shortUrl = function(code) {
    var base = this._baseUrl();
    if (!base) return null;
    return base + '/u/' + code + '/';
};

TassShortener.prototype._newCode = function() {
    return crypto.randomBytes(5).toString('base64')
        .replace(/[^a-zA-Z0-9]/g, '')
        .substring(0, 8)
        .toLowerCase();
};

TassShortener.prototype.getByScope = function(phone, plan, period, callback) {
    var pg = this._pg();
    if (!pg) return callback(null, null);

    var sql = `SELECT code, target_url, phone, plan, period
               FROM short_links
               WHERE phone = $1 AND plan = $2 AND period = $3
               LIMIT 1`;
    pg.query(sql, [phone || '', plan || '', period || ''], function(err, res) {
        if (err || !res.rows.length) return callback(null, null);
        callback(null, res.rows[0]);
    });
};

TassShortener.prototype.ensureScopeLink = function(phone, plan, period, callback) {
    var self = this;
    var pg = self._pg();
    if (!pg) return callback(null, null);

    self.getByScope(phone, plan, period, function(err, existing) {
        if (existing && existing.code) return callback(null, existing);

        var attempts = 0;
        var maxAttempts = 8;
        var tryInsert = function() {
            attempts++;
            var code = self._newCode();
            var sql = `INSERT INTO short_links (code, target_url, phone, plan, period, active, updated_at)
                       VALUES ($1, $2, $3, $4, $5, TRUE, NOW())
                       RETURNING code, target_url, phone, plan, period`;
            pg.query(sql, [code, '', phone || '', plan || '', period || ''], function(e2, r2) {
                if (!e2 && r2.rows.length) return callback(null, r2.rows[0]);
                if (attempts >= maxAttempts) return callback(e2 || new Error('short code creation failed'));
                tryInsert();
            });
        };
        tryInsert();
    });
};

TassShortener.prototype.createOrUpdateScope = function(targetUrl, phone, plan, period, callback) {
    var self = this;
    var pg = self._pg();
    if (!pg || !targetUrl) return callback(null, null);

    self.getByScope(phone, plan, period, function(err, existing) {
        if (existing && existing.code) {
            var up = `UPDATE short_links
                      SET target_url = $1, active = TRUE, updated_at = NOW()
                      WHERE code = $2
                      RETURNING code, target_url, phone, plan, period`;
            return pg.query(up, [targetUrl, existing.code], function(e2, r2) {
                if (e2 || !r2.rows.length) return callback(e2 || null, null);
                callback(null, r2.rows[0]);
            });
        }

        var attempts = 0;
        var maxAttempts = 8;

        var tryInsert = function() {
            attempts++;
            var code = self._newCode();
            var sql = `INSERT INTO short_links (code, target_url, phone, plan, period, active, updated_at)
                       VALUES ($1, $2, $3, $4, $5, TRUE, NOW())
                       RETURNING code, target_url, phone, plan, period`;
            pg.query(sql, [code, targetUrl, phone || '', plan || '', period || ''], function(e3, r3) {
                if (!e3 && r3.rows.length) return callback(null, r3.rows[0]);
                if (attempts >= maxAttempts) return callback(e3 || new Error('short code creation failed'));
                tryInsert();
            });
        };
        tryInsert();
    });
};

TassShortener.prototype.resolve = function(code, callback) {
    var pg = this._pg();
    if (!pg) return callback(new Error('DB unavailable'));
    if (!code) return callback(new Error('Invalid code'));

    var sql = `SELECT code, target_url, active, phone, plan, period
               FROM short_links
               WHERE code = $1
               LIMIT 1`;
    pg.query(sql, [String(code).toLowerCase()], function(err, res) {
        if (err || !res.rows.length) return callback(new Error('Short link not found'));
        var row = res.rows[0];
        if (!row.active) return callback(new Error('Short link disabled'));
        var target = row.target_url || '';

        var done = function(finalUrl) {
            pg.query('UPDATE short_links SET clicks = clicks + 1, updated_at = NOW() WHERE code = $1', [row.code], function() {});
            callback(null, finalUrl);
        };

        if (target) return done(target);

        // Lazy-generate missing target URL on first click.
        if (!row.phone || !row.plan || !row.period) {
            return callback(new Error('Short link target unavailable'));
        }

        var sub = MODULE('subscription');
        if (!sub || typeof sub.generatePaymentLink !== 'function') {
            return callback(new Error('Payment service unavailable'));
        }

        sub.generatePaymentLink(row.phone, row.plan, row.period, function(genErr, linkData) {
            if (genErr || !linkData) return callback(genErr || new Error('Unable to generate payment link'));
            var longUrl = linkData.longUrl || linkData.url || '';
            if (!longUrl) return callback(new Error('Generated payment link is empty'));
            // Prevent redirect loop to same short code.
            if (longUrl.indexOf('/u/' + row.code + '/') !== -1) {
                return callback(new Error('Invalid generated target URL'));
            }
            pg.query('UPDATE short_links SET target_url = $1, active = TRUE, updated_at = NOW() WHERE code = $2',
                [longUrl, row.code], function() {});
            done(longUrl);
        });
    });
};

TassShortener.prototype.asPublicUrl = function(rec) {
    if (!rec || !rec.code) return null;
    return this._shortUrl(rec.code);
};

var instance = new TassShortener();
module.exports = instance;
