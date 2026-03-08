'use strict';

// modules/mediastore.js
// Temporary media storage for generated assets (e.g. TTS audio).

var fs = require('fs');
var os = require('os');
var path = require('path');
var crypto = require('crypto');

function TassMediaStore() {
    this.baseDir = path.join(os.tmpdir(), 'tass_media');
    this.ttlSeconds = parseInt(CONF.media_store_ttl_seconds || '3600', 10) || 3600;
}

TassMediaStore.prototype.init = function() {
    try { fs.mkdirSync(this.baseDir, { recursive: true }); } catch (e) {}
};

TassMediaStore.prototype._cleanup = function() {
    var self = this;
    fs.readdir(self.baseDir, function(err, files) {
        if (err || !files || !files.length) return;
        var now = Date.now();
        files.forEach(function(file) {
            var full = path.join(self.baseDir, file);
            fs.stat(full, function(statErr, st) {
                if (statErr || !st) return;
                if (now - st.mtimeMs > (self.ttlSeconds * 1000)) {
                    fs.unlink(full, function() {});
                }
            });
        });
    });
};

TassMediaStore.prototype.saveAudio = function(buffer, format, callback) {
    var self = this;
    self.init();
    var ext = (format || 'mp3').replace(/[^a-z0-9]/gi, '').toLowerCase() || 'mp3';
    var id = crypto.randomBytes(16).toString('hex');
    var file = path.join(self.baseDir, id + '.' + ext);
    fs.writeFile(file, buffer, function(err) {
        if (err) return callback(err);
        self._cleanup();
        callback(null, { id: id, ext: ext });
    });
};

TassMediaStore.prototype.resolve = function(id) {
    if (!id || !/^[a-f0-9]{32}$/i.test(id)) return null;
    var files = fs.readdirSync(this.baseDir);
    for (var i = 0; i < files.length; i++) {
        if (files[i].indexOf(id + '.') === 0) {
            return path.join(this.baseDir, files[i]);
        }
    }
    return null;
};

var instance = new TassMediaStore();

ON('ready', function() {
    instance.init();
});

module.exports = instance;
