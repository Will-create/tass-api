'use strict';

// controllers/webhook.js
// Handles incoming Zapwize webhooks and payment callbacks

var crypto = require('crypto');

exports.install = function() {
    // Main Zapwize webhook
    ROUTE('POST /webhook/', action_webhook, ['#webhook_validate'], 0);

    // LigdiCash payment callback
    ROUTE('POST /webhooks/payment/', action_payment, [], 0);

    // Health check
    ROUTE('GET /health/', action_health);
};

// ─── Webhook Validation Middleware ────────────────────────────────────────────

MIDDLEWARE('webhook_validate', function(req, res, next) {
    // Validate HMAC signature from Zapwize if secret is configured
    var secret = CONF.zapwize_webhook_secret;

    if (!secret) {
        // No secret configured — skip validation in dev
        return next();
    }

    var signature = req.headers['x-zapwize-signature'] || req.headers['x-signature'] || '';
    if (!signature) {
        console.warn('[Webhook] Missing signature header');
        return res.status(401).json({ error: 'Missing signature' });
    }

    req.buffer(function(buf) {
        var expected = 'sha256=' + crypto
            .createHmac('sha256', secret)
            .update(buf)
            .digest('hex');

        var valid = false;
        try {
            valid = crypto.timingSafeEqual(
                Buffer.from(signature),
                Buffer.from(expected)
            );
        } catch(e) {}

        if (!valid) {
            console.warn('[Webhook] Invalid signature');
            return res.status(401).json({ error: 'Invalid signature' });
        }

        next();
    });
});

// ─── Main Webhook Handler ─────────────────────────────────────────────────────

function action_webhook() {
    var ctrl = this;
    var body = ctrl.body;

    // Acknowledge immediately — Zapwize expects fast 200
    ctrl.res.writeHead(200, { 'Content-Type': 'application/json' });
    ctrl.res.end(JSON.stringify({ status: 'ok' }));

    // Process async after responding
    var core = MODULE('core');

    setImmediate(function() {
        core.process(body, function(err) {
            if (err) {
                console.error('[Webhook] Process error:', err.message);
            }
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

                zapwize.sendText(data.phone + '@s.whatsapp.net', msg, function(err) {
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

    var status = {
        status   : 'ok',
        timestamp: new Date().toISOString(),
        version  : '1.0.0',
        redis    : redis ? (redis.status || 'unknown') : 'not_initialized',
        postgres : pg ? 'pool_active' : 'not_initialized'
    };

    ctrl.json(status);
}
