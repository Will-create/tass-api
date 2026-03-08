'use strict';

/**
 * Scrape top Burkina Faso news sites using Puppeteer + Cheerio
 * and save extracted article titles/links into JSON.
 */

var fs = require('fs');
var path = require('path');
var cheerio = require('cheerio');
var puppeteer = require('puppeteer');
var pg = require('pg');

var SOURCES = [
    { name: 'Lefaso', url: 'https://lefaso.net/' },
    { name: 'Burkina24', url: 'https://burkina24.com/' },
    { name: 'Sidwaya', url: 'https://www.sidwaya.info/' },
    { name: 'AIB', url: 'https://www.aib.media/' },
    { name: 'Omega Medias', url: 'https://omegamedias.info/' },
    { name: 'Le Pays', url: 'https://lepays.bf/' },
    { name: 'Minute BF', url: 'https://minute.bf/' },
    { name: 'Faso7', url: 'https://faso7.com/' },
    { name: 'Wakat Sera', url: 'https://www.wakatsera.com/' },
    { name: 'L Economiste du Faso', url: 'https://leconomistedufaso.com/' }
];

var SELECTOR_HINTS = [
    'h1 a', 'h2 a', 'h3 a',
    'article a', '.post a', '.entry-title a', '.title a',
    '.post-title a', '.news-item a', '.jeg_post_title a'
];

function parseArgs() {
    var argv = process.argv.slice(2);
    return {
        saveDb: argv.indexOf('--save-db') !== -1
    };
}

function loadConfigFile() {
    var cfg = {};
    var file = path.join(process.cwd(), 'config');
    if (!fs.existsSync(file)) return cfg;
    var lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
    lines.forEach(function(line) {
        var raw = String(line || '').trim();
        if (!raw || raw[0] === '#') return;
        var idx = raw.indexOf(':');
        if (idx === -1) return;
        var key = raw.substring(0, idx).trim();
        var val = raw.substring(idx + 1).trim();
        cfg[key] = val;
    });
    return cfg;
}

function pick(config, key, envKey, def) {
    if (process.env[envKey] !== undefined && process.env[envKey] !== '') return process.env[envKey];
    if (config[key] !== undefined && config[key] !== '') return config[key];
    return def;
}

async function saveToDb(items) {
    var conf = loadConfigFile();
    var pool = new pg.Pool({
        host: pick(conf, 'postgres_host', 'POSTGRES_HOST', '127.0.0.1'),
        port: parseInt(pick(conf, 'postgres_port', 'POSTGRES_PORT', '5432'), 10),
        database: pick(conf, 'postgres_db', 'POSTGRES_DB', 'tass'),
        user: pick(conf, 'postgres_user', 'POSTGRES_USER', 'tass'),
        password: pick(conf, 'postgres_password', 'POSTGRES_PASSWORD', '')
    });

    var client = await pool.connect();
    var ok = 0;
    var failed = 0;
    try {
        await client.query('BEGIN');
        for (var i = 0; i < items.length; i++) {
            var it = items[i];
            if (!it || !it.link || !it.title) continue;
            try {
                await client.query(
                    `INSERT INTO news (title, summary, source, url, category, country, published_at)
                     VALUES ($1, $2, $3, $4, $5, $6, $7)
                     ON CONFLICT (url) DO UPDATE
                     SET title = EXCLUDED.title,
                         summary = EXCLUDED.summary,
                         source = EXCLUDED.source`,
                    [it.title, it.summary || '', it.source || '', it.link, 'general', 'BF', new Date()]
                );
                ok++;
            } catch (e) {
                failed++;
            }
        }
        await client.query('COMMIT');
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
        await pool.end();
    }
    return { ok: ok, failed: failed };
}

function absUrl(base, href) {
    try { return new URL(href, base).toString(); } catch (e) { return ''; }
}

function cleanText(text) {
    return String(text || '').replace(/\s+/g, ' ').trim();
}

function looksLikeArticle(link, title) {
    if (!link || !title) return false;
    if (title.length < 18) return false;
    if (link.indexOf('javascript:') === 0) return false;
    if (/\.(jpg|jpeg|png|gif|svg|webp)$/i.test(link)) return false;
    return true;
}

function dedupe(items) {
    var seen = new Set();
    return items.filter(function(item) {
        var key = item.link;
        if (!key || seen.has(key)) return false;
        seen.add(key);
        return true;
    });
}

function extractWithCheerio(html, baseUrl) {
    var $ = cheerio.load(html);
    var out = [];

    SELECTOR_HINTS.forEach(function(sel) {
        $(sel).each(function() {
            var a = $(this);
            var href = absUrl(baseUrl, a.attr('href'));
            var title = cleanText(a.text());
            if (looksLikeArticle(href, title)) {
                out.push({ title: title, link: href });
            }
        });
    });

    // Generic fallback: all anchors with useful text
    if (out.length < 8) {
        $('a[href]').each(function() {
            var a = $(this);
            var href = absUrl(baseUrl, a.attr('href'));
            var title = cleanText(a.text());
            if (looksLikeArticle(href, title)) {
                out.push({ title: title, link: href });
            }
        });
    }

    return dedupe(out).slice(0, 40);
}

async function scrapeSource(browser, source) {
    var page = await browser.newPage();
    await page.setUserAgent('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome Safari/537.36');
    await page.setViewport({ width: 1366, height: 900 });
    await page.setRequestInterception(true);

    page.on('request', function(req) {
        var type = req.resourceType();
        if (type === 'image' || type === 'font' || type === 'media') return req.abort();
        req.continue();
    });

    try {
        await page.goto(source.url, { waitUntil: 'domcontentloaded', timeout: 35000 });
        await new Promise(function(resolve) { setTimeout(resolve, 1500); });
        var html = await page.content();
        var items = extractWithCheerio(html, source.url);
        await page.close();
        return { source: source.name, url: source.url, ok: true, count: items.length, items: items };
    } catch (err) {
        await page.close();
        return { source: source.name, url: source.url, ok: false, error: err.message, count: 0, items: [] };
    }
}

async function run() {
    var args = parseArgs();
    var outDir = path.join(process.cwd(), 'tmp');
    fs.mkdirSync(outDir, { recursive: true });

    var browser = await puppeteer.launch({
        headless: true,
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-gpu',
            '--no-zygote',
            '--single-process'
        ]
    });

    var results = [];
    for (var i = 0; i < SOURCES.length; i++) {
        var src = SOURCES[i];
        /* eslint-disable no-console */
        console.log('[SCRAPE]', src.name, src.url);
        var res = await scrapeSource(browser, src);
        results.push(res);
        console.log('  ->', res.ok ? ('ok (' + res.count + ')') : ('error: ' + res.error));
    }

    await browser.close();

    var merged = [];
    results.forEach(function(r) {
        r.items.forEach(function(item) {
            merged.push({
                source: r.source,
                title: item.title,
                link: item.link
            });
        });
    });

    var payload = {
        generatedAt: new Date().toISOString(),
        sourceCount: SOURCES.length,
        itemCount: merged.length,
        sources: results,
        items: merged
    };

    var outFile = path.join(outDir, 'bf_news_puppeteer_cheerio.json');
    fs.writeFileSync(outFile, JSON.stringify(payload, null, 2), 'utf8');
    console.log('[DONE] Saved:', outFile, 'items:', merged.length);

    if (args.saveDb) {
        var dbRes = await saveToDb(merged);
        console.log('[DB] Upsert complete:', dbRes.ok, 'ok,', dbRes.failed, 'failed');
    }
}

async function scrapeAndSave(opts) {
    var options = opts || {};
    var outDir = path.join(process.cwd(), 'tmp');
    fs.mkdirSync(outDir, { recursive: true });

    var browser = await puppeteer.launch({
        headless: true,
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-gpu',
            '--no-zygote',
            '--single-process'
        ]
    });

    var results = [];
    for (var i = 0; i < SOURCES.length; i++) {
        var src = SOURCES[i];
        console.log('[SCRAPE]', src.name, src.url);
        var res = await scrapeSource(browser, src);
        results.push(res);
        console.log('  ->', res.ok ? ('ok (' + res.count + ')') : ('error: ' + res.error));
    }

    await browser.close();

    var merged = [];
    results.forEach(function(r) {
        r.items.forEach(function(item) {
            merged.push({
                source: r.source,
                title: item.title,
                link: item.link
            });
        });
    });

    var payload = {
        generatedAt: new Date().toISOString(),
        sourceCount: SOURCES.length,
        itemCount: merged.length,
        sources: results,
        items: merged
    };

    var outFile = options.outFile || path.join(outDir, 'bf_news_puppeteer_cheerio.json');
    fs.writeFileSync(outFile, JSON.stringify(payload, null, 2), 'utf8');
    console.log('[DONE] Saved:', outFile, 'items:', merged.length);

    var dbRes = null;
    if (options.saveDb) {
        dbRes = await saveToDb(merged);
        console.log('[DB] Upsert complete:', dbRes.ok, 'ok,', dbRes.failed, 'failed');
    }
    return { payload: payload, outFile: outFile, db: dbRes };
}

module.exports = {
    SOURCES: SOURCES,
    extractWithCheerio: extractWithCheerio,
    scrapeAndSave: scrapeAndSave,
    saveToDb: saveToDb
};

if (require.main === module) {
    run().catch(function(err) {
        console.error('[FATAL]', err && err.stack ? err.stack : err);
        process.exit(1);
    });
}
