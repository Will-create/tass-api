'use strict';

// modules/news.js
// TassNewsService — Fetches and serves Burkina Faso & West Africa news

var REFRESH_INTERVAL = null;

function TassNewsService() {
    this.pg = null;
}

TassNewsService.prototype.init = function() {
    this.pg = MAIN.pgPool;
    var interval = parseInt(CONF.news_refresh_interval) || 1800000; // 30 min
    REFRESH_INTERVAL = setInterval(function() {
        // Future: auto-scrape news sources
        // For now, news is inserted externally (WhatsApp channel sync)
    }, interval);
};

// ─── Get Latest News ──────────────────────────────────────────────────────────

TassNewsService.prototype.getLatest = function(opts, callback) {
    var self = this;
    // opts: { category, country, limit }
    var limit    = opts.limit || 5;
    var category = opts.category || null;
    var country  = opts.country || 'BF';

    var params = [country, limit];
    var where  = ['country = $1'];
    var idx    = 3;

    if (category) {
        where.push('category = $' + idx);
        params.splice(idx - 1, 0, category);
        idx++;
    }

    var sql = `SELECT title, summary, source, url, category, published_at
               FROM news
               WHERE ${where.join(' AND ')}
               ORDER BY published_at DESC NULLS LAST, created_at DESC
               LIMIT $2`;

    if (!self.pg) {
        return callback(null, self._mockNews(country, category));
    }

    self.pg.query(sql, params, function(err, res) {
        if (err || !res.rows.length) {
            // Return mock data if no news in DB yet
            return callback(null, self._mockNews(country, category));
        }
        callback(null, res.rows);
    });
};

// ─── Store news item ──────────────────────────────────────────────────────────

TassNewsService.prototype.store = function(item, callback) {
    var self = this;
    if (!self.pg) return callback && callback(new Error('DB not available'));

    var sql = `INSERT INTO news (title, summary, source, url, category, country, published_at)
               VALUES ($1, $2, $3, $4, $5, $6, $7)
               ON CONFLICT DO NOTHING`;
    self.pg.query(sql, [
        item.title, item.summary, item.source, item.url,
        item.category || 'general', item.country || 'BF',
        item.publishedAt || new Date()
    ], function(err) {
        if (callback) callback(err);
    });
};

// ─── Format news for WhatsApp ─────────────────────────────────────────────────

TassNewsService.prototype.format = function(articles, lang) {
    if (!articles || !articles.length) {
        return lang === 'en'
            ? '📰 No recent news available at the moment.'
            : '📰 Aucune actualité récente disponible pour le moment.';
    }

    var header = lang === 'en'
        ? '📰 *Latest News — Burkina Faso*\n\n'
        : '📰 *Actualités — Burkina Faso*\n\n';

    var body = articles.map(function(a, i) {
        var line = (i + 1) + '. *' + a.title + '*';
        if (a.summary) line += '\n   ' + a.summary;
        if (a.source) line += '\n   _Source: ' + a.source + '_';
        return line;
    }).join('\n\n');

    return header + body;
};

// ─── Mock news for development/fallback ──────────────────────────────────────

TassNewsService.prototype._mockNews = function(country, category) {
    return [
        {
            title      : 'Situation sécuritaire au Burkina Faso',
            summary    : 'Les forces de défense et de sécurité poursuivent leurs opérations contre le terrorisme.',
            source     : 'RTB',
            category   : 'security',
            published_at: new Date()
        },
        {
            title      : 'Économie nationale : les projections 2025',
            summary    : 'Le gouvernement présente ses objectifs de croissance économique pour l\'année en cours.',
            source     : 'Lefaso.net',
            category   : 'economy',
            published_at: new Date()
        },
        {
            title      : 'Sport : les Étalons se préparent',
            summary    : 'L\'équipe nationale de football intensifie sa préparation pour les prochaines compétitions.',
            source     : 'Burkina24',
            category   : 'sports',
            published_at: new Date()
        }
    ];
};

var instance = new TassNewsService();

ON('ready', function() {
    instance.init();
});

module.exports = instance;
