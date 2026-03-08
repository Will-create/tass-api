'use strict';

// modules/knowledge_connectors.js
// Real-time connector sub-agents for Burkina knowledge ingestion

var Fs = require('fs');
var Path = require('path');

var CONNECTOR_CONFIG_PATH = Path.join(__dirname, '..', 'resources', 'knowledge_connectors.json');

function TassKnowledgeConnectors() {
    this.knowledge = null;
}

TassKnowledgeConnectors.prototype.init = function() {
    this.knowledge = MODULE('knowledge');
};

TassKnowledgeConnectors.prototype._now = function() {
    return new Date();
};

TassKnowledgeConnectors.prototype._loadConnectors = function() {
    try {
        if (!Fs.existsSync(CONNECTOR_CONFIG_PATH)) return [];
        var raw = Fs.readFileSync(CONNECTOR_CONFIG_PATH, 'utf8');
        var parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed.filter(function(x) { return x && x.enabled !== false; }) : [];
    } catch (e) {
        console.error('[KnowledgeConnectors] config parse error:', e.message);
        return [];
    }
};

TassKnowledgeConnectors.prototype._parseRssItems = function(xml) {
    var out = [];
    var itemRe = /<item>([\s\S]*?)<\/item>/g;
    var m;

    while ((m = itemRe.exec(xml)) !== null && out.length < 30) {
        var chunk = m[1] || '';
        var title = (chunk.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>/i) ||
                     chunk.match(/<title>(.*?)<\/title>/i) || [])[1] || '';
        var desc = (chunk.match(/<description><!\[CDATA\[(.*?)\]\]><\/description>/i) ||
                    chunk.match(/<description>(.*?)<\/description>/i) || [])[1] || '';
        var link = (chunk.match(/<link>(.*?)<\/link>/i) || [])[1] || '';
        var pub = (chunk.match(/<pubDate>(.*?)<\/pubDate>/i) || [])[1] || '';

        desc = String(desc || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

        out.push({
            title      : String(title || '').trim().slice(0, 500),
            summary    : String(desc || '').trim().slice(0, 1200),
            url        : String(link || '').trim() || null,
            publishedAt: pub ? new Date(pub) : null
        });
    }

    return out;
};

TassKnowledgeConnectors.prototype._parseJsonItems = function(body, connector) {
    var parsed;
    try {
        parsed = JSON.parse(body);
    } catch (e) {
        return [];
    }

    var root = connector.jsonRootPath;
    var rows = parsed;

    if (root && typeof root === 'string') {
        root.split('.').forEach(function(k) {
            if (rows && typeof rows === 'object') rows = rows[k];
        });
    }

    if (!Array.isArray(rows)) {
        if (rows && Array.isArray(rows.items)) rows = rows.items;
        else return [];
    }

    return rows.slice(0, 40).map(function(r) {
        return {
            title      : r.title || r.name || r.headline || '',
            summary    : r.summary || r.description || r.body || '',
            url        : r.url || r.link || null,
            publishedAt: r.published_at || r.publishedAt || r.date || null,
            externalId : r.id || r.guid || r.slug || null,
            tags       : r.tags || []
        };
    }).filter(function(x) { return x.title; });
};

TassKnowledgeConnectors.prototype._freshnessScore = function(publishedAt) {
    if (!publishedAt) return 0.35;
    var t = new Date(publishedAt).getTime();
    if (!t) return 0.35;

    var ageHours = (Date.now() - t) / 3600000;
    if (ageHours <= 6) return 1.0;
    if (ageHours <= 24) return 0.9;
    if (ageHours <= 72) return 0.75;
    if (ageHours <= 168) return 0.55;
    return 0.35;
};

TassKnowledgeConnectors.prototype._confidenceScore = function(connector) {
    var sourceType = String(connector.sourceType || '').toLowerCase();
    if (sourceType === 'gov') return 0.95;
    if (sourceType === 'public_whatsapp') return 0.70;
    if (sourceType === 'social') return 0.65;
    if (sourceType === 'news') return 0.80;
    return 0.60;
};

TassKnowledgeConnectors.prototype._compositeScore = function(connector, publishedAt) {
    var conf = this._confidenceScore(connector);
    var fresh = this._freshnessScore(publishedAt);
    return Number((0.65 * conf + 0.35 * fresh).toFixed(3));
};

TassKnowledgeConnectors.prototype._upsertBatch = function(connector, items, callback) {
    callback = callback || function() {};
    var self = this;
    if (!self.knowledge || typeof self.knowledge.upsertItem !== 'function') {
        return callback(new Error('Knowledge module unavailable'));
    }

    var i = 0;
    var ok = 0;

    var next = function() {
        if (i >= items.length) return callback(null, { inserted: ok, seen: items.length });

        var x = items[i++];
        var publishedAt = x.publishedAt ? new Date(x.publishedAt) : null;

        self.knowledge.upsertItem({
            sourceKey  : connector.sourceKey,
            sourceType : connector.transport || 'rss',
            sourceLabel: connector.label || connector.sourceKey,
            sourceUrl  : connector.url || null,
            externalId : x.externalId || x.url || [x.title, publishedAt ? publishedAt.toISOString() : ''].join('|'),
            domain     : connector.domain || 'general',
            title      : x.title,
            summary    : x.summary || null,
            url        : x.url || null,
            location   : connector.location || 'Burkina Faso',
            tags       : (x.tags && Array.isArray(x.tags) ? x.tags : []).concat(connector.tags || []),
            lang       : connector.lang || 'fr',
            country    : connector.country || 'BF',
            publishedAt: publishedAt,
            score      : self._compositeScore(connector, publishedAt),
            meta       : {
                pipeline    : 'connector_subagent',
                sourceType  : connector.sourceType || 'mixed',
                confidence  : self._confidenceScore(connector),
                freshness   : self._freshnessScore(publishedAt),
                transport   : connector.transport || 'rss'
            },
            fetchedAt  : self._now()
        }, function(err) {
            if (!err) ok++;
            next();
        });
    };

    next();
};

TassKnowledgeConnectors.prototype._fetchConnector = function(connector, callback) {
    callback = callback || function() {};
    var self = this;

    REQUEST({
        method : 'GET',
        url    : connector.url,
        timeout: parseInt(connector.timeoutMs || 12000),
        headers: {
            'User-Agent': 'Tass-Knowledge-Connector/1.0',
            'Accept'    : connector.transport === 'json' ? 'application/json' : 'application/rss+xml, application/xml, text/xml, */*'
        }
    }, function(err, res, body) {
        if (err) return callback(err);

        var items = [];
        if ((connector.transport || 'rss') === 'json') {
            items = self._parseJsonItems(body, connector);
        } else {
            items = self._parseRssItems(body);
        }

        if (!items.length) return callback(null, { inserted: 0, seen: 0 });
        self._upsertBatch(connector, items, callback);
    });
};

TassKnowledgeConnectors.prototype.syncAll = function(callback) {
    callback = callback || function() {};

    var connectors = this._loadConnectors();
    if (!connectors.length) return callback(null, { connectors: 0, inserted: 0, seen: 0 });

    var self = this;
    var i = 0;
    var agg = { connectors: connectors.length, inserted: 0, seen: 0, failed: 0 };

    var next = function() {
        if (i >= connectors.length) return callback(null, agg);
        var c = connectors[i++];

        self._fetchConnector(c, function(err, stats) {
            if (err) {
                agg.failed++;
                console.error('[KnowledgeConnectors] fetch error [' + c.sourceKey + ']:', err.message);
            } else {
                agg.inserted += (stats && stats.inserted) || 0;
                agg.seen += (stats && stats.seen) || 0;
            }
            next();
        });
    };

    next();
};

var instance = new TassKnowledgeConnectors();

ON('ready', function() {
    instance.init();
});

module.exports = instance;
