'use strict';

var crypto = require('crypto');

function TassAdminAuth() {}

TassAdminAuth.prototype._secret = function() {
    return CONF.secret || 'tass-admin-secret';
};

TassAdminAuth.prototype._token = function() {
    return CONF.community_admin_token || '';
};

TassAdminAuth.prototype._sign = function(data) {
    return crypto.createHmac('sha256', this._secret()).update(data).digest('base64url');
};

TassAdminAuth.prototype._cookieName = function() {
    return 'tass_admin_session';
};

TassAdminAuth.prototype._parseCookie = function(req, name) {
    if (!req || !req.headers) return '';
    var raw = req.headers.cookie || '';
    var parts = raw.split(';');
    for (var i = 0; i < parts.length; i++) {
        var p = parts[i].trim();
        var idx = p.indexOf('=');
        if (idx === -1) continue;
        var k = p.substring(0, idx).trim();
        var v = p.substring(idx + 1).trim();
        if (k === name) return decodeURIComponent(v);
    }
    return '';
};

TassAdminAuth.prototype.createSession = function(username, ttlHours) {
    var ttl = parseInt(ttlHours || '12', 10) || 12;
    var payload = {
        u: username || 'admin',
        exp: Date.now() + (ttl * 3600 * 1000)
    };
    var p64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
    var sig = this._sign(p64);
    return p64 + '.' + sig;
};

TassAdminAuth.prototype.verifySession = function(token) {
    if (!token || token.indexOf('.') === -1) return { ok: false };
    var parts = token.split('.');
    if (parts.length !== 2) return { ok: false };

    var p64 = parts[0];
    var sig = parts[1];
    var expected = this._sign(p64);
    var a = Buffer.from(sig);
    var b = Buffer.from(expected);
    if (a.length !== b.length) return { ok: false };
    try {
        if (!crypto.timingSafeEqual(a, b)) return { ok: false };
    } catch (e) {
        return { ok: false };
    }

    var payload = null;
    try {
        payload = JSON.parse(Buffer.from(p64, 'base64url').toString('utf8'));
    } catch (e2) {
        return { ok: false };
    }
    if (!payload || !payload.exp || Date.now() > payload.exp) return { ok: false };
    return { ok: true, user: payload.u || 'admin', exp: payload.exp };
};

TassAdminAuth.prototype.isValidToken = function(inputToken) {
    var expected = this._token();
    if (!expected) return false;
    var a = Buffer.from(String(expected));
    var b = Buffer.from(String(inputToken || ''));
    if (a.length !== b.length) return false;
    try {
        return crypto.timingSafeEqual(a, b);
    } catch (e) {
        return false;
    }
};

TassAdminAuth.prototype.getSessionFromRequest = function(req) {
    var cookieVal = this._parseCookie(req, this._cookieName());
    return this.verifySession(cookieVal);
};

TassAdminAuth.prototype.writeSessionCookie = function(ctrl, sessionToken) {
    // SameSite=Lax and HttpOnly to reduce attack surface.
    ctrl.res.setHeader('Set-Cookie',
        this._cookieName() + '=' + encodeURIComponent(sessionToken) +
        '; Path=/; HttpOnly; SameSite=Lax');
};

TassAdminAuth.prototype.clearSessionCookie = function(ctrl) {
    ctrl.res.setHeader('Set-Cookie',
        this._cookieName() + '=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax');
};

var instance = new TassAdminAuth();
module.exports = instance;
