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
