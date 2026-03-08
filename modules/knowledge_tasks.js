'use strict';

// modules/knowledge_tasks.js
// Shared knowledge task implementations for inline queue and BullMQ workers.

var Fs = require('fs');
var Path = require('path');

var SEED_PATH = Path.join(__dirname, '..', 'resources', 'bf_institutions_seed.json');

function TassKnowledgeTasks() {}

function knowledgeEnabled() {
    return String(CONF.knowledge_enabled || 'true').toLowerCase() !== 'false';
}

TassKnowledgeTasks.prototype.run = function(taskName, payload, callback) {
    if (!knowledgeEnabled()) return callback(new Error('Knowledge pipeline disabled by configuration'));
    switch (taskName) {
        case 'seed_institutions':
            return this._seedInstitutions(payload || {}, callback);
        case 'ingest_news':
            return this._ingestNews(payload || {}, callback);
        case 'sync_connectors':
            return this._syncConnectors(payload || {}, callback);
        default:
            return callback(new Error('Unknown knowledge task: ' + taskName));
    }
};

TassKnowledgeTasks.prototype._loadSeedItems = function() {
    try {
        if (!Fs.existsSync(SEED_PATH)) return [];
        var raw = Fs.readFileSync(SEED_PATH, 'utf8');
        var parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
        return [];
    }
};

TassKnowledgeTasks.prototype._seedInstitutions = function(payload, callback) {
    var knowledge = MODULE('knowledge');
    if (!knowledge || typeof knowledge.upsertItem !== 'function') {
        return callback(new Error('Knowledge module unavailable'));
    }

    var rows = this._loadSeedItems();
    if (!rows.length) return callback(null, { seeded: 0, total: 0 });

    var i = 0;
    var ok = 0;
    var self = this;

    var next = function() {
        if (i >= rows.length) return callback(null, { seeded: ok, total: rows.length });

        var row = rows[i++];
        knowledge.upsertItem({
            sourceKey  : 'seed.bf.institutions',
            sourceType : 'manual',
            sourceLabel: 'Burkina institutions seed',
            externalId : 'seed:' + (row.title || ('row-' + i)).toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            domain     : row.domain || 'general',
            title      : row.title || 'Institution Burkina Faso',
            summary    : row.summary || null,
            url        : row.url || null,
            tags       : row.tags || [row.domain || 'general', 'burkina-faso'],
            lang       : row.lang || 'fr',
            country    : row.country || 'BF',
            score      : typeof row.score === 'number' ? row.score : 0.65,
            meta       : { pipeline: 'seed_institutions', from: 'knowledge_tasks' }
        }, function(err) {
            if (!err) ok++;
            next();
        });
    };

    next();
};

TassKnowledgeTasks.prototype._ingestNews = function(payload, callback) {
    var knowledge = MODULE('knowledge');
    if (!knowledge || typeof knowledge.ingestFromNews !== 'function') {
        return callback(new Error('Knowledge module unavailable'));
    }

    var limit = parseInt(payload.limit || CONF.knowledge_ingest_news_limit || 250, 10) || 250;
    knowledge.ingestFromNews(limit, callback);
};

TassKnowledgeTasks.prototype._syncConnectors = function(payload, callback) {
    var connectors = MODULE('knowledge_connectors');
    if (!connectors || typeof connectors.syncAll !== 'function') {
        return callback(new Error('Knowledge connectors unavailable'));
    }
    connectors.syncAll(callback);
};

var instance = new TassKnowledgeTasks();
module.exports = instance;
