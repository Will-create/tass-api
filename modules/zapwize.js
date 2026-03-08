'use strict';

// modules/zapwize.js
// Zapwize API client — sends messages and media back to WhatsApp

function TassZapwize() {}

TassZapwize.prototype._getHeaders = function() {
    return {
        'Authorization': 'Bearer ' + (CONF.zapwize_api_token || ''),
        'Content-Type' : 'application/json'
    };
};

TassZapwize.prototype._baseUrl = function() {
    return (CONF.zapwize_api_url || 'https://api.zapwize.com/v1');
};

TassZapwize.prototype._requestJson = function(method, path, body, callback) {
    var self = this;
    var url = /^https?:\/\//i.test(path) ? path : (self._baseUrl() + path);
    var req = {
        url: url,
        method: method || 'GET',
        headers: self._getHeaders()
    };
    if (body !== undefined && body !== null) req.body = JSON.stringify(body);

    REQUEST(req, function(err, res, raw) {
        if (err) return callback && callback(err);
        var parsed = raw;
        if (typeof raw === 'string' && raw.length) {
            try { parsed = JSON.parse(raw); } catch (e) {}
        }
        callback && callback(null, parsed, res);
    });
};

TassZapwize.prototype._extractActionPayload = function(payload) {
    if (!payload) return null;
    if (payload.data && typeof payload.data === 'object') return payload.data;
    if (payload.result && typeof payload.result === 'object') return payload.result;
    return payload;
};

TassZapwize.prototype.groupAction = function(action, payload, callback) {
    var act = String(action || '').trim().toLowerCase();
    if (!act) return callback && callback(new Error('Missing group action'));
    var base = String(CONF.zapwize_group_action_base || '/whatsapp/group');
    var endpoint = base.replace(/\/+$/, '') + '/' + act + '/';
    this._requestJson('POST', endpoint, payload || {}, function(err, body) {
        if (err) return callback && callback(err);
        if (body && typeof body.success === 'boolean' && body.success === false) {
            return callback && callback(new Error(body.message || ('Zapwize group action "' + act + '" failed')));
        }
        callback && callback(null, body);
    });
};

// ─── Send Text Message ────────────────────────────────────────────────────────

TassZapwize.prototype.sendText = function(chatId, text, opts, callback) {
    var self = this;
    if (typeof opts === 'function') {
        callback = opts;
        opts = {};
    }
    opts = opts || {};
    if (!text || !chatId) return callback && callback(new Error('Missing chatId or text'));

    var payload = { chatid: chatId, content: { text: text } };
    if (opts.replyTo) payload.replyTo = opts.replyTo;

    REQUEST({
        url    : self._baseUrl() + '/whatsapp/message',
        method : 'POST',
        headers: self._getHeaders(),
        body   : JSON.stringify(payload)
    }, function(err, res, body) {
        if (err) {
            console.error('[Zapwize] sendText error:', err.message);
            return callback && callback(err);
        }
        if (callback) callback(null, body);
    });
};

// ─── Send Media ───────────────────────────────────────────────────────────────

TassZapwize.prototype.sendMedia = function(chatId, opts, callback) {
    var self = this;
    // opts: { mediaCategory, url, caption }
    opts = opts || {};
    var payload = {
        chatid : chatId,
        content: {
            mediaCategory: opts.mediaCategory || 'image',
            type         : 'url',
            url          : opts.url,
            caption      : opts.caption || ''
        }
    };
    if (opts.replyTo) payload.replyTo = opts.replyTo;

    REQUEST({
        url    : self._baseUrl() + '/whatsapp/media',
        method : 'POST',
        headers: self._getHeaders(),
        body   : JSON.stringify(payload)
    }, function(err, res, body) {
        if (err) {
            console.error('[Zapwize] sendMedia error:', err.message);
            return callback && callback(err);
        }
        if (callback) callback(null, body);
    });
};

// ─── Send Audio (voice reply) ─────────────────────────────────────────────────

TassZapwize.prototype.sendAudio = function(chatId, audioUrl, opts, callback) {
    if (typeof opts === 'function') {
        callback = opts;
        opts = {};
    }
    opts = opts || {};
    this.sendMedia(chatId, {
        mediaCategory: 'audio',
        url: audioUrl,
        replyTo: opts.replyTo
    }, callback);
};

// ─── Send Image ───────────────────────────────────────────────────────────────

TassZapwize.prototype.sendImage = function(chatId, imageUrl, caption, opts, callback) {
    if (typeof opts === 'function') {
        callback = opts;
        opts = {};
    }
    opts = opts || {};
    this.sendMedia(chatId, {
        mediaCategory: 'image',
        url: imageUrl,
        caption: caption || '',
        replyTo: opts.replyTo
    }, callback);
};

// ─── Typing indicator (if supported) ─────────────────────────────────────────

TassZapwize.prototype.sendTyping = function(chatId, callback) {
    var self = this;
    REQUEST({
        url    : self._baseUrl() + '/whatsapp/typing',
        method : 'POST',
        headers: self._getHeaders(),
        body   : JSON.stringify({ chatid: chatId, action: 'typing' })
    }, function(err) {
        // Ignore errors — typing is best-effort
        if (callback) callback(err);
    });
};

TassZapwize.prototype.getGroupMetadata = function(chatId, callback) {
    this.groupAction('metadata', { chatid: chatId }, callback);
};

TassZapwize.prototype.getGroupParticipants = function(chatId, callback) {
    this.groupAction('participants', { chatid: chatId }, callback);
};

TassZapwize.prototype.extractGroupParticipants = function(payload) {
    var src = this._extractActionPayload(payload);
    if (!src) return [];
    if (Array.isArray(src)) return src;
    if (Array.isArray(src.participants)) return src.participants;
    if (Array.isArray(src.members)) return src.members;
    if (src.group && Array.isArray(src.group.participants)) return src.group.participants;
    if (src.metadata && Array.isArray(src.metadata.participants)) return src.metadata.participants;
    return [];
};

TassZapwize.prototype.extractGroupName = function(payload) {
    var src = this._extractActionPayload(payload);
    if (!src) return '';
    return String(src.subject || src.name || src.group_name || (src.group && src.group.subject) || '').trim();
};

// ─── Download media from Zapwize CDN ─────────────────────────────────────────

TassZapwize.prototype.downloadMedia = function(url, callback) {
    REQUEST({
        url    : url,
        method : 'GET',
        encoding: 'binary'
    }, function(err, res, body) {
        if (err) return callback(err);
        // body is binary buffer
        callback(null, body);
    });
};

var instance = new TassZapwize();
module.exports = instance;
