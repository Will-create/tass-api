'use strict';

// modules/voice.js
// TassVoiceProcessor — Download voice, transcribe via ASR, optionally TTS for reply

var https = require('https');
var http  = require('http');

function TassVoiceProcessor() {}

TassVoiceProcessor.prototype._downloadBuffer = function(url, callback) {
    var lib = url.startsWith('https') ? https : http;
    var chunks = [];

    lib.get(url, function(res) {
        if (res.statusCode !== 200) {
            return callback(new Error('Media download failed: HTTP ' + res.statusCode));
        }
        res.on('data', function(c) { chunks.push(c); });
        res.on('end', function() {
            callback(null, Buffer.concat(chunks));
        });
        res.on('error', callback);
    }).on('error', callback);
};

// Transcribe a voice message URL → text
TassVoiceProcessor.prototype.transcribe = function(mediaUrl, ext, opts, callback) {
    var self = this;
    var ai   = MODULE('deepinfra');
    if (typeof opts === 'function') {
        callback = opts;
        opts = {};
    }
    opts = opts || {};

    console.log('[Voice] Downloading audio:', mediaUrl);

    self._downloadBuffer(mediaUrl, function(err, buffer) {
        if (err) {
            console.error('[Voice] Download error:', err.message);
            return callback(err);
        }

        console.log('[Voice] Transcribing audio, size:', buffer.length);

        ai.transcribe(buffer, ext || 'ogg', {
            plan: opts.plan || 'free',
            phone: opts.phone || null,
            chatId: opts.chatId || null
        }, function(err, text) {
            if (err) {
                console.error('[Voice] Transcription error:', err.message);
                return callback(err);
            }
            console.log('[Voice] Transcribed:', text.substring(0, 80));
            callback(null, text);
        });
    });
};

// Generate TTS audio from text and return playable URL/data URI
TassVoiceProcessor.prototype.synthesize = function(text, lang, opts, callback) {
    var ai = MODULE('deepinfra');
    if (typeof opts === 'function') {
        callback = opts;
        opts = {};
    }
    opts = opts || {};

    // Truncate very long responses for TTS
    var ttsText = text.length > 1000 ? text.substring(0, 1000) + '...' : text;

    ai.synthesize(ttsText, lang, {
        plan: opts.plan || 'free',
        phone: opts.phone || null,
        chatId: opts.chatId || null
    }, function(err, audioBuffer, format) {
        if (err) {
            console.error('[Voice] TTS error:', err.message);
            return callback(err);
        }
        if (audioBuffer === undefined || audioBuffer === null || audioBuffer === '') {
            return callback(new Error('TTS returned empty audio buffer'));
        }
        var buf = Buffer.isBuffer(audioBuffer)
            ? audioBuffer
            : Buffer.from(audioBuffer, 'binary');

        var publicBase = (CONF.public_base_url || '').replace(/\/+$/, '');
        var store = MODULE('mediastore');
        if (publicBase && store && typeof store.saveAudio === 'function') {
            return store.saveAudio(buf, format || 'mp3', function(storeErr, rec) {
                if (storeErr) return callback(storeErr);
                callback(null, publicBase + '/media/tts/' + rec.id + '/');
            });
        }

        var base64 = buf.toString('base64');
        callback(null, 'data:audio/' + (format || 'mp3') + ';base64,' + base64);
    });
};

var instance = new TassVoiceProcessor();
module.exports = instance;
