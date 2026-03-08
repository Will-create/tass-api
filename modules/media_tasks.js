'use strict';

// modules/media_tasks.js
// Shared media task implementations for inline queue and BullMQ workers.

var PROMPT = require('../resources/prompt');

function TassMediaTasks() {}

TassMediaTasks.prototype.run = function(taskName, payload, callback) {
    switch (taskName) {
        case 'video':
            return this._runVideo(payload || {}, callback);
        case 'document':
            return this._runDocument(payload || {}, callback);
        default:
            return callback(new Error('Unknown media task: ' + taskName));
    }
};

TassMediaTasks.prototype._runVideo = function(payload, callback) {
    var video = MODULE('video');
    if (!video || typeof video.analyze !== 'function') {
        return callback(new Error('Video processor unavailable'));
    }
    video.analyze(payload.mediaUrl, payload.userPrompt, payload.lang || 'fr', {
        plan: payload.plan || 'free',
        phone: payload.phone || null,
        chatId: payload.chatId || null
    }, function(err, summary) {
        if (err) return callback(err);
        callback(null, {
            summary: summary || '',
            fullUserContent: '[Video sent by user]\n' + (summary || '') +
                (payload.originalText ? '\n[User instruction]: ' + payload.originalText : '')
        });
    });
};

TassMediaTasks.prototype._runDocument = function(payload, callback) {
    var doc = MODULE('document');
    if (!doc || typeof doc.summarize !== 'function') {
        return callback(new Error('Document processor unavailable'));
    }

    var lang = payload.lang || 'fr';
    var prompt = PROMPT.build(lang);
    doc.summarize(payload.mediaUrl, payload.ext, payload.originalText, lang, prompt, {
        plan: payload.plan || 'free',
        phone: payload.phone || null,
        chatId: payload.chatId || null
    }, function(err, summary) {
        if (err) return callback(err);
        callback(null, {
            summary: summary || '',
            fullUserContent: '[Document: ' + (payload.name || 'file') + ']\n' + (summary || '')
        });
    });
};

var instance = new TassMediaTasks();
module.exports = instance;
