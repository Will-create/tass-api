'use strict';

// definitions/news_fetcher.js
// Background job: fetches news from West African RSS/JSON feeds
// Runs every 30 minutes to keep news fresh

var RSS_SOURCES = [
    {
        url     : 'https://lefaso.net/rss.php',
        source  : 'Lefaso.net',
        country : 'BF',
        category: 'general'
    },
    {
        url     : 'https://burkina24.com/feed/',
        source  : 'Burkina24',
        country : 'BF',
        category: 'general'
    },
    {
        url     : 'https://www.rtb.bf/feed/',
        source  : 'RTB',
        country : 'BF',
        category: 'general'
    }
];
var scraper = null;
try {
    scraper = require('../scripts/news_bf_puppeteer_cheerio');
} catch (e) {
    console.warn('[News] Puppeteer scraper module unavailable:', e.message);
}

function parseRSSItem(itemStr) {
    var title   = (itemStr.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>/) ||
                   itemStr.match(/<title>(.*?)<\/title>/) || [])[1] || '';
    var desc    = (itemStr.match(/<description><!\[CDATA\[(.*?)\]\]><\/description>/) ||
                   itemStr.match(/<description>(.*?)<\/description>/) || [])[1] || '';
    var link    = (itemStr.match(/<link>(.*?)<\/link>/) || [])[1] || '';
    var pubDate = (itemStr.match(/<pubDate>(.*?)<\/pubDate>/) || [])[1] || '';

    // Clean HTML tags from description
    desc = desc.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<')
               .replace(/&gt;/g, '>').replace(/&#\d+;/g, '').trim();

    return {
        title      : title.trim().substring(0, 500),
        summary    : desc.substring(0, 1000),
        url        : link.trim(),
        publishedAt: pubDate ? new Date(pubDate) : new Date()
    };
}

function fetchRSSFeed(source, callback) {
    REQUEST({
        url    : source.url,
        method : 'GET',
        timeout: 10000,
        headers: { 'User-Agent': 'Tass-NewsBot/1.0' }
    }, function(err, res, body) {
        if (err) {
            console.error('[News] RSS fetch error for', source.source, ':', err.message);
            return callback(null, []);
        }

        // Simple RSS item extraction
        var items = [];
        var itemRe = /<item>([\s\S]*?)<\/item>/g;
        var match;
        var count = 0;

        while ((match = itemRe.exec(body)) !== null && count < 10) {
            var parsed = parseRSSItem(match[1]);
            if (parsed.title) {
                items.push({
                    title      : parsed.title,
                    summary    : parsed.summary,
                    source     : source.source,
                    url        : parsed.url,
                    category   : source.category,
                    country    : source.country,
                    publishedAt: parsed.publishedAt
                });
                count++;
            }
        }

        callback(null, items);
    });
}

function fetchAllNews() {
    var news = MODULE('news');
    var done = 0;
    var total = RSS_SOURCES.length;

    if (total === 0) return;

    RSS_SOURCES.forEach(function(src) {
        fetchRSSFeed(src, function(err, items) {
            items.forEach(function(item) {
                news.store(item, function() {});
            });

            done++;
            if (done === total) {
                console.log('[News] Refresh complete.');
            }
        });
    });
}

function runPuppeteerScrape() {
    if (!scraper || typeof scraper.scrapeAndSave !== 'function') return;
    var enabled = String(CONF.news_puppeteer_enabled || 'true').toLowerCase() !== 'false';
    if (!enabled) return;

    console.log('[News] Puppeteer scrape started...');
    scraper.scrapeAndSave({ saveDb: true }).then(function(result) {
        var count = result && result.payload ? result.payload.itemCount : 0;
        console.log('[News] Puppeteer scrape finished. items:', count);
    }).catch(function(err) {
        console.error('[News] Puppeteer scrape error:', err.message);
    });
}

ON('ready', function() {
    var interval = parseInt(CONF.news_refresh_interval) || 1800000;

    // Initial fetch after 10s startup delay
    setTimeout(function() {
        console.log('[News] Initial news fetch...');
        fetchAllNews();
        runPuppeteerScrape();
    }, 10000);

    // Recurring fetch
    setInterval(function() {
        fetchAllNews();
        runPuppeteerScrape();
    }, interval);
});
