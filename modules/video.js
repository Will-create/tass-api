'use strict';

// modules/video.js
// TassVideoProcessor — Extracts scene + speech context from incoming videos

var fs = require('fs');
var os = require('os');
var path = require('path');
var http = require('http');
var https = require('https');
var execFile = require('child_process').execFile;

function TassVideoProcessor() {}

TassVideoProcessor.prototype._downloadToFile = function(url, targetFile, callback) {
    var lib = url.indexOf('https://') === 0 ? https : http;
    var req = lib.get(url, function(res) {
        if (res.statusCode !== 200) {
            return callback(new Error('Video download failed: HTTP ' + res.statusCode));
        }
        var out = fs.createWriteStream(targetFile);
        res.pipe(out);
        out.on('finish', function() { out.close(function() { callback(null); }); });
        out.on('error', callback);
    });
    req.setTimeout(30000, function() {
        req.destroy(new Error('Video download timeout'));
    });
    req.on('error', callback);
};

TassVideoProcessor.prototype._runCmd = function(cmd, args, callback) {
    execFile(cmd, args, { timeout: 45000 }, function(err, stdout, stderr) {
        if (err) {
            var msg = stderr ? String(stderr).trim() : (err.message || 'command failed');
            return callback(new Error(msg));
        }
        callback(null, stdout);
    });
};

TassVideoProcessor.prototype._exists = function(filePath) {
    try { return fs.existsSync(filePath); } catch (e) { return false; }
};

TassVideoProcessor.prototype._cleanup = function(files) {
    (files || []).forEach(function(f) {
        try { if (f && fs.existsSync(f)) fs.unlinkSync(f); } catch (e) {}
    });
};

TassVideoProcessor.prototype.analyze = function(mediaUrl, userPrompt, lang, opts, callback) {
    var self = this;
    var ai = MODULE('deepinfra');
    if (typeof opts === 'function') {
        callback = opts;
        opts = {};
    }
    opts = opts || {};

    var stamp = Date.now() + '-' + Math.random().toString(36).slice(2, 8);
    var tmpDir = os.tmpdir();
    var videoFile = path.join(tmpDir, 'tass_video_' + stamp + '.mp4');
    var frameFile = path.join(tmpDir, 'tass_video_' + stamp + '.jpg');
    var audioFile = path.join(tmpDir, 'tass_video_' + stamp + '.mp3');
    var files = [videoFile, frameFile, audioFile];

    self._downloadToFile(mediaUrl, videoFile, function(err) {
        if (err) return callback(err);

        self._runCmd('ffmpeg', ['-y', '-i', videoFile, '-frames:v', '1', frameFile], function(frameErr) {
            self._runCmd('ffmpeg', ['-y', '-i', videoFile, '-vn', '-ac', '1', '-ar', '16000', audioFile], function(audioErr) {
                var sceneText = '';
                var speechText = '';
                var pending = 0;
                var done = function() {
                    if (pending > 0) return;
                    var parts = [];
                    if (sceneText) parts.push('[Scene analysis] ' + sceneText);
                    if (speechText) parts.push('[Speech transcript] ' + speechText);

                    self._cleanup(files);

                    if (!parts.length) {
                        var fallback = lang === 'en'
                            ? 'I received your video. Share what you want me to focus on (scene, speech, objects, summary).'
                            : 'J\'ai bien reçu ta vidéo. Dis-moi ce que tu veux que j\'analyse (scène, voix, objets, résumé).';
                        return callback(null, fallback);
                    }
                    callback(null, parts.join('\n\n'));
                };

                if (!frameErr && self._exists(frameFile)) {
                    pending++;
                    var frameBuffer = fs.readFileSync(frameFile);
                    var frameBase64 = frameBuffer.toString('base64');
                    var prompt = userPrompt || (lang === 'en'
                        ? 'Describe the main scene and notable visual details from this video frame.'
                        : 'Décris la scène principale et les détails visuels importants de cette image extraite de vidéo.');
                    ai.vision(frameBase64, 'image/jpeg', prompt, null, {
                        plan: opts.plan || 'free',
                        phone: opts.phone || null,
                        chatId: opts.chatId || null
                    }, function(e1, text) {
                        if (!e1 && text) sceneText = text;
                        pending--;
                        done();
                    });
                }

                if (!audioErr && self._exists(audioFile)) {
                    pending++;
                    var audioBuffer = fs.readFileSync(audioFile);
                    ai.transcribe(audioBuffer, 'mp3', {
                        plan: opts.plan || 'free',
                        phone: opts.phone || null,
                        chatId: opts.chatId || null
                    }, function(e2, text2) {
                        if (!e2 && text2) speechText = text2;
                        pending--;
                        done();
                    });
                }

                done();
            });
        });
    });
};

var instance = new TassVideoProcessor();
module.exports = instance;
