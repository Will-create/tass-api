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
TassVoiceProcessor.prototype.transcribe = function(mediaUrl, ext, callback) {
    var self = this;
    var ai   = MODULE('deepinfra');

    console.log('[Voice] Downloading audio:', mediaUrl);

    self._downloadBuffer(mediaUrl, function(err, buffer) {
        if (err) {
            console.error('[Voice] Download error:', err.message);
            return callback(err);
        }

        console.log('[Voice] Transcribing audio, size:', buffer.length);

        ai.transcribe(buffer, ext || 'ogg', function(err, text) {
            if (err) {
                console.error('[Voice] Transcription error:', err.message);
                return callback(err);
            }
            console.log('[Voice] Transcribed:', text.substring(0, 80));
            callback(null, text);
        });
    });
};

// Generate TTS audio from text, upload to temp storage, return URL
// For now, returns a data URI or you can extend to upload to your CDN
TassVoiceProcessor.prototype.synthesize = function(text, lang, callback) {
    var ai = MODULE('deepinfra');

    // Truncate very long responses for TTS
    var ttsText = text.length > 1000 ? text.substring(0, 1000) + '...' : text;

    ai.synthesize(ttsText, lang, function(err, audioBuffer, format) {
        if (err) {
            console.error('[Voice] TTS error:', err.message);
            return callback(err);
        }
        // Return base64 data URI — caller can upload to CDN or store
        var base64 = Buffer.isBuffer(audioBuffer)
            ? audioBuffer.toString('base64')
            : Buffer.from(audioBuffer, 'binary').toString('base64');
        callback(null, 'data:audio/' + (format || 'mp3') + ';base64,' + base64);
    });
};

var instance = new TassVoiceProcessor();
module.exports = instance;
