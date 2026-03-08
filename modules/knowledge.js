'use strict';

// modules/knowledge.js
// Central Burkina knowledge base (sources + normalized knowledge items)

var Crypto = require('crypto');

function TassKnowledgeHub() {
    this.pg = null;
}

TassKnowledgeHub.prototype.init = function() {
    this.pg = MAIN.pgPool;
};

TassKnowledgeHub.prototype._hash = function(input) {
    return Crypto.createHash('sha1').update(String(input || '')).digest('hex');
};

TassKnowledgeHub.prototype._normalizeTags = function(tags) {
    if (!tags) return [];
    if (Array.isArray(tags)) {
        return tags.map(function(x) { return String(x || '').trim(); }).filter(Boolean).slice(0, 30);
    }
    return String(tags).split(',').map(function(x) { return x.trim(); }).filter(Boolean).slice(0, 30);
};

TassKnowledgeHub.prototype.upsertSource = function(source, callback) {
    callback = callback || function() {};
    if (!this.pg) return callback(new Error('DB not available'));

    source = source || {};
    var key = String(source.sourceKey || source.key || '').trim().toLowerCase();
    if (!key) return callback(new Error('sourceKey is required'));

    var sql = `INSERT INTO knowledge_sources
               (source_key, source_type, label, url, is_active, metadata, last_fetch_at)
               VALUES ($1, $2, $3, $4, $5, $6, $7)
               ON CONFLICT (source_key) DO UPDATE
               SET source_type = EXCLUDED.source_type,
                   label = EXCLUDED.label,
                   url = EXCLUDED.url,
                   is_active = EXCLUDED.is_active,
                   metadata = EXCLUDED.metadata,
                   last_fetch_at = COALESCE(EXCLUDED.last_fetch_at, knowledge_sources.last_fetch_at),
                   updated_at = NOW()
               RETURNING id, source_key`;

    this.pg.query(sql, [
        key,
        source.sourceType || 'mixed',
        source.label || key,
        source.url || null,
        source.isActive !== false,
        source.metadata || {},
        source.lastFetchAt || null
    ], function(err, res) {
        if (err) return callback(err);
        callback(null, res.rows[0]);
    });
};

TassKnowledgeHub.prototype.upsertItem = function(item, callback) {
    var self = this;
    callback = callback || function() {};

    if (!self.pg) return callback(new Error('DB not available'));

    item = item || {};
    var sourceKey = String(item.sourceKey || 'internal.manual').trim().toLowerCase();

    self.upsertSource({
        sourceKey : sourceKey,
        sourceType: item.sourceType || 'mixed',
        label     : item.sourceLabel || sourceKey,
        url       : item.sourceUrl || null,
        metadata  : item.sourceMeta || {}
    }, function(err, src) {
        if (err) return callback(err);

        var externalId = item.externalId || item.url || self._hash([
            sourceKey,
            item.domain || 'general',
            item.title || '',
            item.summary || '',
            item.publishedAt || ''
        ].join('|'));

        var tags = self._normalizeTags(item.tags);

        var sql = `INSERT INTO knowledge_items
                   (source_id, external_id, domain, title, summary, body, url, location,
                    tags, lang, country, published_at, valid_until, score, meta, fetched_at)
                   VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
                   ON CONFLICT (source_id, external_id) DO UPDATE
                   SET domain = EXCLUDED.domain,
                       title = EXCLUDED.title,
                       summary = EXCLUDED.summary,
                       body = EXCLUDED.body,
                       url = EXCLUDED.url,
                       location = EXCLUDED.location,
                       tags = EXCLUDED.tags,
                       lang = EXCLUDED.lang,
                       country = EXCLUDED.country,
                       published_at = EXCLUDED.published_at,
                       valid_until = EXCLUDED.valid_until,
                       score = EXCLUDED.score,
                       meta = EXCLUDED.meta,
                       fetched_at = EXCLUDED.fetched_at,
                       updated_at = NOW()
                   RETURNING id`;

        self.pg.query(sql, [
            src.id,
            String(externalId),
            item.domain || 'general',
            item.title || '(untitled)',
            item.summary || null,
            item.body || null,
            item.url || null,
            item.location || null,
            tags,
            item.lang || 'fr',
            item.country || 'BF',
            item.publishedAt || null,
            item.validUntil || null,
            typeof item.score === 'number' ? item.score : 0,
            item.meta || {},
            item.fetchedAt || new Date()
        ], function(err2, res) {
            if (err2) return callback(err2);
            callback(null, res.rows[0]);
        });
    });
};

TassKnowledgeHub.prototype.ingestFromNews = function(limit, callback) {
    var self = this;
    callback = callback || function() {};
    if (!self.pg) return callback(new Error('DB not available'));

    var lim = parseInt(limit || 200);
    if (lim < 1) lim = 50;
    if (lim > 1000) lim = 1000;

    var sql = `SELECT title, summary, source, url, category, country, published_at, created_at
               FROM news
               ORDER BY published_at DESC NULLS LAST, created_at DESC
               LIMIT $1`;

    self.pg.query(sql, [lim], function(err, res) {
        if (err) return callback(err);

        var rows = (res && res.rows) || [];
        var idx = 0;
        var count = 0;

        var next = function() {
            if (idx >= rows.length) return callback(null, { ingested: count, total: rows.length });
            var row = rows[idx++];
            self.upsertItem({
                sourceKey  : 'news.' + String(row.source || 'unknown').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                sourceType : 'rss',
                sourceLabel: row.source || 'News',
                sourceUrl  : row.url || null,
                externalId : row.url || self._hash((row.title || '') + '|' + (row.published_at || row.created_at || '')),
                domain     : row.category || 'general',
                title      : row.title,
                summary    : row.summary,
                url        : row.url,
                tags       : [row.category || 'general', 'news', 'burkina-faso'],
                country    : row.country || 'BF',
                lang       : 'fr',
                publishedAt: row.published_at || row.created_at,
                score      : 0.75,
                meta       : { pipeline: 'news_ingest' }
            }, function(e) {
                if (!e) count++;
                next();
            });
        };

        next();
    });
};

TassKnowledgeHub.prototype.search = function(opts, callback) {
    callback = callback || function() {};
    if (!this.pg) return callback(new Error('DB not available'));

    opts = opts || {};
    var limit = parseInt(opts.limit || 5);
    if (limit < 1) limit = 5;
    if (limit > 20) limit = 20;

    var where = ['country = $1'];
    var params = [opts.country || 'BF'];

    if (opts.domain) {
        params.push(String(opts.domain).toLowerCase());
        where.push('domain = $' + params.length);
    }

    if (opts.query) {
        params.push('%' + String(opts.query).toLowerCase() + '%');
        where.push('(LOWER(title) LIKE $' + params.length + ' OR LOWER(summary) LIKE $' + params.length + ' OR LOWER(COALESCE(body, \'\')) LIKE $' + params.length + ')');
    }

    params.push(limit);

    var sql = `SELECT domain, title, summary, url, source_id, tags, country, lang, published_at, score, updated_at
               FROM knowledge_items
               WHERE ${where.join(' AND ')}
               ORDER BY score DESC, published_at DESC NULLS LAST, updated_at DESC
               LIMIT $${params.length}`;

    this.pg.query(sql, params, function(err, res) {
        if (err) return callback(err);
        callback(null, (res && res.rows) || []);
    });
};

TassKnowledgeHub.prototype.format = function(items, lang) {
    if (!items || !items.length) {
        return lang === 'en'
            ? 'No Burkina Faso knowledge entries matched this query.'
            : 'Aucune entree de base de connaissance du Burkina Faso ne correspond a cette demande.';
    }

    var head = lang === 'en'
        ? 'Knowledge Snapshot - Burkina Faso\n\n'
        : 'Base de connaissance - Burkina Faso\n\n';

    var out = items.map(function(x, i) {
        var row = (i + 1) + '. [' + (x.domain || 'general') + '] ' + (x.title || '(untitled)');
        if (x.summary) row += '\n   ' + x.summary;
        if (x.url) row += '\n   Source: ' + x.url;
        if (x.published_at) row += '\n   Date: ' + new Date(x.published_at).toISOString().slice(0, 10);
        return row;
    }).join('\n\n');

    return head + out;
};

var instance = new TassKnowledgeHub();

ON('ready', function() {
    instance.init();
});

module.exports = instance;
