'use strict';

// controllers/webhook.js
// Handles incoming Zapwize webhooks and payment callbacks

var crypto = require('crypto');
var fs = require('fs');
var APP_VERSION = '1.0.0';

function safeEqual(a, b) {
    if (!a || !b) return false;
    var aa = Buffer.from(String(a));
    var bb = Buffer.from(String(b));
    if (aa.length !== bb.length) return false;
    try {
        return crypto.timingSafeEqual(aa, bb);
    } catch (e) {
        return false;
    }
}

function _json(obj) {
    try { return JSON.stringify(obj || {}); } catch (e) { return '{}'; }
}

function buildHmac(secret, payload, ts) {
    var base = ts ? (String(ts) + '.' + payload) : payload;
    var digest = crypto.createHmac('sha256', secret).update(base).digest('hex');
    return {
        raw: digest,
        prefixed: 'sha256=' + digest
    };
}

function verifySignature(req, secret, signatureHeader, timestampHeader, maxSkewSec) {
    if (!secret) return { ok: true, reason: 'secret_not_configured' };
    if (!signatureHeader) return { ok: false, reason: 'missing_signature' };

    var ts = timestampHeader ? parseInt(timestampHeader, 10) : null;
    if (ts && maxSkewSec > 0) {
        var nowSec = Math.floor(Date.now() / 1000);
        if (Math.abs(nowSec - ts) > maxSkewSec) {
            return { ok: false, reason: 'timestamp_out_of_window' };
        }
    }

    var rawBody = req.$rawbody || '';
    var expected = buildHmac(secret, rawBody, ts);
    var got = String(signatureHeader).trim();
    if (safeEqual(got, expected.raw) || safeEqual(got, expected.prefixed)) {
        return { ok: true };
    }

    // Compatibility fallback: some providers sign body-only even with timestamp header present.
    var bodyOnly = buildHmac(secret, rawBody, null);
    if (safeEqual(got, bodyOnly.raw) || safeEqual(got, bodyOnly.prefixed)) {
        return { ok: true, warning: 'timestamp_not_in_signature' };
    }

    return { ok: false, reason: 'signature_mismatch' };
}

function previewPayload(body) {
    if (!body) return '(empty)';

    try {
        var clone = JSON.parse(JSON.stringify(body));
        if (clone.number) clone.number = '[redacted]';
        if (clone.chatid) clone.chatid = '[redacted]';
        if (clone.content && typeof clone.content === 'string') clone.content = '[redacted]';
        if (clone.from && typeof clone.from === 'object') {
            if (clone.from.number) clone.from.number = '[redacted]';
            if (clone.from.id) clone.from.id = '[redacted]';
            if (clone.from.pushname) clone.from.pushname = '[redacted]';
        }
        var json = JSON.stringify(clone);
        return json.length > 1200 ? json.substring(0, 1200) + '... [truncated]' : json;
    } catch (e) {
        return '[unserializable payload: ' + (e && e.message ? e.message : 'unknown error') + ']';
    }
}

exports.install = function() {
    var workerOnly = String(process.env.MEDIA_WORKER_ONLY || CONF.media_worker_only || '').toLowerCase() === 'true' ||
        CONF.media_worker_only === true || CONF.media_worker_only === 1;

    // Main Zapwize webhook
    if (!workerOnly) ROUTE('POST /webhook/', action_webhook, ['webhook_validate']);

    // LigdiCash payment callback
    if (!workerOnly) ROUTE('POST /webhooks/payment/', action_payment, ['payment_validate'], 0);

    // Health check
    ROUTE('GET /health/', action_health);
    ROUTE('GET /ready/', action_ready);
    ROUTE('GET /media/tts/{id}/', action_tts_media);
};

// ─── Webhook Validation Middleware ────────────────────────────────────────────

MIDDLEWARE('webhook_validate', function(req, res, next) {
    req.buffer(function(buf) {
        req.$rawbody = buf ? buf.toString('utf8') : '';
        var headers = req.headers || {};
        var secret = CONF.zapwize_webhook_secret || '';
        var signature = headers['x-zapwize-signature'] || headers['x-signature'] || '';
        var timestamp = headers['x-zapwize-timestamp'] || headers['x-timestamp'] || '';
        var skew = parseInt(CONF.webhook_timestamp_tolerance_sec || '300', 10) || 300;
        var verification = verifySignature(req, secret, signature, timestamp, skew);

        if (!verification.ok) {
            console.warn('[Webhook] Signature validation failed:', verification.reason);
            res.writeHead(401, { 'Content-Type': 'application/json' });
            return res.end(_json({ error: 'Invalid webhook signature' }));
        }
        next();
    });
});

MIDDLEWARE('payment_validate', function(req, res, next) {
    req.buffer(function(buf) {
        req.$rawbody = buf ? buf.toString('utf8') : '';
        var headers = req.headers || {};
        var secret = CONF.ligdicash_webhook_secret || CONF.ligdicash_auth_token || CONF.ligdicash_apisecret || '';
        var signature = headers['x-ligdicash-signature'] || headers['x-signature'] || '';
        var timestamp = headers['x-ligdicash-timestamp'] || headers['x-timestamp'] || '';
        var skew = parseInt(CONF.payment_timestamp_tolerance_sec || '300', 10) || 300;
        var verification = verifySignature(req, secret, signature, timestamp, skew);

        if (!verification.ok) {
            console.warn('[Payment] Signature validation failed:', verification.reason);
            res.writeHead(401, { 'Content-Type': 'application/json' });
            return res.end(_json({ error: 'Invalid payment signature' }));
        }
        next();
    });
});

// ─── Main Webhook Handler ─────────────────────────────────────────────────────

function action_webhook() {
    var ctrl = this;
    var body = ctrl.body;
    var req = ctrl.req || {};
    var headers = req.headers || {};
    var requestId = Date.now() + '-' + Math.random().toString(36).slice(2, 8);

    console.log('[Webhook][' + requestId + '] Incoming POST /webhook/', {
        ip: req.ip || headers['x-forwarded-for'] || 'unknown',
        userAgent: headers['user-agent'] || '',
        contentType: headers['content-type'] || '',
        contentLength: headers['content-length'] || '',
        topLevelKeys: body && typeof body === 'object' ? Object.keys(body) : [],
        payloadPreview: previewPayload(body)
    });

    // Acknowledge immediately — Zapwize expects fast 200
    ctrl.res.writeHead(200, { 'Content-Type': 'application/json' });
    ctrl.res.end(JSON.stringify({ status: 'ok' }));
    console.log('[Webhook][' + requestId + '] ACK sent (200)');

    // Process async after responding
    var core = MODULE('core');
    var startedAt = Date.now();

    setImmediate(function() {
        core.process(body, function(err) {
            if (err) {
                console.error('[Webhook][' + requestId + '] Process error after ' + (Date.now() - startedAt) + 'ms:', err.message);
                return;
            }

            console.log('[Webhook][' + requestId + '] Processed successfully in ' + (Date.now() - startedAt) + 'ms');
        });
    });
}

// ─── Payment Callback Handler ─────────────────────────────────────────────────

function action_payment() {
    var ctrl = this;
    var body = ctrl.body;

    // Acknowledge immediately
    ctrl.res.writeHead(200, { 'Content-Type': 'application/json' });
    ctrl.res.end(JSON.stringify({ received: true }));

    setImmediate(function() {
        var sub = MODULE('subscription');
        sub.handlePaymentCallback(body, function(err, success, data) {
            if (err) {
                console.error('[Payment] Callback error:', err.message);
                return;
            }

            if (success && data && data.phone) {
                // Send confirmation message to user
                var zapwize = MODULE('zapwize');
                var lang = 'fr'; // default — could look up user language

                var msg = lang === 'en'
                    ? '🎉 *Payment confirmed!*\n\nWelcome to Tass Pro! Your account has been upgraded.\n\nType /STATUS to see your new limits.'
                    : '🎉 *Paiement confirmé !*\n\nBienvenue dans Tass Pro ! Votre compte a été mis à niveau.\n\nTapez /STATUS pour voir vos nouveaux avantages.';

                zapwize.sendText(data.phone, msg, function(err) {
                    if (err) console.error('[Payment] Could not send confirmation:', err.message);
                });
            }
        });
    });
}

// ─── Health Check ─────────────────────────────────────────────────────────────

function action_health() {
    var ctrl = this;
    var redis = MAIN.redis;
    var pg    = MAIN.pgPool;
    var queue = MODULE('workqueue');

    var status = {
        status   : 'ok',
        timestamp: new Date().toISOString(),
        version  : APP_VERSION,
        uptimeSec: Math.floor(process.uptime()),
        redis    : redis ? (redis.status || 'unknown') : 'not_initialized',
        postgres : pg ? 'pool_active' : 'not_initialized',
        memoryMB : Math.round((process.memoryUsage().rss / (1024 * 1024)) * 100) / 100,
        queue    : queue && queue.stats ? queue.stats() : null
    };

    ctrl.json(status);
}

function action_ready() {
    var ctrl = this;
    var redis = MAIN.redis;
    var pg = MAIN.pgPool;

    var result = {
        status: 'not_ready',
        timestamp: new Date().toISOString(),
        version: APP_VERSION,
        checks: {
            redis: 'not_ready',
            postgres: 'not_ready'
        }
    };

    var done = 0;
    var finalize = function() {
        done++;
        if (done < 2) return;
        var ready = result.checks.redis === 'ok' && result.checks.postgres === 'ok';
        result.status = ready ? 'ready' : 'not_ready';
        ctrl.res.writeHead(ready ? 200 : 503, { 'Content-Type': 'application/json' });
        ctrl.res.end(_json(result));
    };

    if (!redis || typeof redis.ping !== 'function') {
        result.checks.redis = 'not_ready';
        finalize();
    } else {
        var redisDone = false;
        var rt = setTimeout(function() {
            if (redisDone) return;
            redisDone = true;
            result.checks.redis = 'timeout';
            finalize();
        }, 2000);
        redis.ping(function(err, pong) {
            if (redisDone) return;
            redisDone = true;
            clearTimeout(rt);
            result.checks.redis = (!err && String(pong || '').toUpperCase() === 'PONG') ? 'ok' : 'not_ready';
            finalize();
        });
    }

    if (!pg || typeof pg.query !== 'function') {
        result.checks.postgres = 'not_ready';
        finalize();
    } else {
        var pgDone = false;
        var pt = setTimeout(function() {
            if (pgDone) return;
            pgDone = true;
            result.checks.postgres = 'timeout';
            finalize();
        }, 2500);
        pg.query('SELECT 1', function(err) {
            if (pgDone) return;
            pgDone = true;
            clearTimeout(pt);
            result.checks.postgres = err ? 'not_ready' : 'ok';
            finalize();
        });
    }
}

function action_tts_media(id) {
    var ctrl = this;
    var store = MODULE('mediastore');
    var file = store && store.resolve ? store.resolve(id) : null;
    if (!file) {
        ctrl.res.writeHead(404, { 'Content-Type': 'application/json' });
        return ctrl.res.end(_json({ error: 'Not found' }));
    }

    var ext = file.split('.').pop().toLowerCase();
    var type = ext === 'wav' ? 'audio/wav' : ext === 'ogg' ? 'audio/ogg' : 'audio/mpeg';
    ctrl.res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'private, max-age=600' });
    fs.createReadStream(file).pipe(ctrl.res);
}
