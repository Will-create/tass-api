'use strict';

// modules/image.js
// TassImageProcessor — Download images and analyze with vision model

var https = require('https');
var http  = require('http');

function TassImageProcessor() {}

TassImageProcessor.prototype._downloadBase64 = function(url, callback) {
    var lib = url.startsWith('https') ? https : http;
    var chunks = [];

    lib.get(url, function(res) {
        if (res.statusCode !== 200) {
            return callback(new Error('Image download failed: HTTP ' + res.statusCode));
        }
        var mimeType = res.headers['content-type'] || 'image/jpeg';
        res.on('data', function(c) { chunks.push(c); });
        res.on('end', function() {
            var buffer = Buffer.concat(chunks);
            callback(null, buffer.toString('base64'), mimeType);
        });
        res.on('error', callback);
    }).on('error', callback);
};

TassImageProcessor.prototype.analyze = function(mediaUrl, mimeType, userPrompt, systemPrompt, opts, callback) {
    var self = this;
    var ai   = MODULE('deepinfra');
    if (typeof opts === 'function') {
        callback = opts;
        opts = {};
    }
    opts = opts || {};

    console.log('[Image] Downloading image:', mediaUrl);

    self._downloadBase64(mediaUrl, function(err, base64, detectedMime) {
        if (err) {
            console.error('[Image] Download error:', err.message);
            return callback(err);
        }

        var mime = mimeType || detectedMime || 'image/jpeg';
        console.log('[Image] Analyzing image, mime:', mime);

        ai.vision(base64, mime, userPrompt, systemPrompt, opts, function(err, description) {
            if (err) {
                console.error('[Image] Vision error:', err.message);
                return callback(err);
            }
            callback(null, description);
        });
    });
};

var instance = new TassImageProcessor();
module.exports = instance;
