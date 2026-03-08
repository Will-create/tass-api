'use strict';

// modules/subscription.js
// TassSubscriptionManager — Plan management and LigdiCash SDK integration

var memory = null;
var LigdicashCtor = null;

function TassSubscriptionManager() {}

TassSubscriptionManager.prototype.init = function() {
    memory = MODULE('memory');
};

TassSubscriptionManager.prototype._memory = function() {
    if (!memory) memory = MODULE('memory');
    return memory;
};

// ─── Plan Resolution ──────────────────────────────────────────────────────────

TassSubscriptionManager.prototype.getUserPlan = function(phone, callback) {
    var self = this;
    var mem = self._memory();

    if (!mem || typeof mem.getCachedSubscription !== 'function') {
        return callback(null, { plan: 'free', active: true });
    }

    mem.getCachedSubscription(phone, function(err, cached) {
        if (cached) return callback(null, cached);

        var sql = `SELECT u.plan, u.plan_expires_at,
                          p.id AS payment_id, p.status AS payment_status,
                          p.period_end
                   FROM users u
                   LEFT JOIN payments p ON p.phone = u.phone AND p.status = 'active'
                   WHERE u.phone = $1
                   ORDER BY p.period_end DESC NULLS LAST
                   LIMIT 1`;

        var pg = MAIN.pgPool;
        if (!pg) return callback(null, { plan: 'free', active: true });

        pg.query(sql, [phone], function(e, res) {
            if (e || !res.rows.length) return callback(null, { plan: 'free', active: true });

            var row = res.rows[0];
            var now = new Date();
            var plan = 'free';

            if (row.plan === 'pro') {
                var expiresAt = row.plan_expires_at || row.period_end;
                if (expiresAt && new Date(expiresAt) > now) {
                    plan = 'pro';
                } else {
                    self._downgradeUser(phone);
                }
            }

            var sub = { plan: plan, active: true, expiresAt: row.plan_expires_at };
            mem.setCachedSubscription(phone, sub, function() {});
            callback(null, sub);
        });
    });
};

TassSubscriptionManager.prototype._downgradeUser = function(phone) {
    var pg = MAIN.pgPool;
    if (!pg) return;

    pg.query('UPDATE users SET plan = $1, updated_at = NOW() WHERE phone = $2', ['free', phone], function() {
        var mem = MODULE('memory');
        if (mem && mem.redis) mem.redis.del('sub:' + phone, function() {});
    });
};

// ─── Payment Link Generation (LigdiCash payWithRedirection) ─────────────────

TassSubscriptionManager.prototype.generatePaymentLink = function(phone, planType, period, callback) {
    var self = this;
    var amount = self._getPlanPrice(planType, period);
    var shortener = MODULE('shortener');
    var reuseEnabled = String(CONF.reuse_payment_links || 'true').toLowerCase() !== 'false';
    var scopeRecord = null;

    var finalize = function(longUrl, providerRef) {
        if (!shortener || typeof shortener.createOrUpdateScope !== 'function') {
            return callback(null, {
                url: longUrl,
                shortUrl: null,
                amount: amount,
                currency: 'XOF',
                ref: providerRef
            });
        }

        shortener.createOrUpdateScope(longUrl, phone, planType, period, function(shortErr, rec) {
            var shortUrl = !shortErr ? shortener.asPublicUrl(rec) : null;
            callback(null, {
                url: shortUrl || longUrl,
                shortUrl: shortUrl,
                longUrl: longUrl,
                shortCode: rec && rec.code ? rec.code : null,
                amount: amount,
                currency: 'XOF',
                ref: providerRef
            });
        });
    };

    var runFresh = function() {
        self._createFreshPaymentLink(phone, planType, period, amount, finalize, function(err) {
            if (!err) return;
            // Fallback: always provide a short link even if provider call fails now.
            if (scopeRecord && shortener && shortener.asPublicUrl(scopeRecord)) {
                return callback(null, {
                    url: shortener.asPublicUrl(scopeRecord),
                    shortUrl: shortener.asPublicUrl(scopeRecord),
                    longUrl: '',
                    shortCode: scopeRecord.code || null,
                    amount: amount,
                    currency: 'XOF',
                    ref: scopeRecord.code || null,
                    deferred: true
                });
            }
            callback(err);
        });
    };

    var continueWithExisting = function(existing) {
        if (!existing) return runFresh();
        scopeRecord = existing;
        if (reuseEnabled && existing.target_url) {
            var existingShortUrl = shortener && shortener.asPublicUrl ? shortener.asPublicUrl(existing) : null;
            return callback(null, {
                url: existingShortUrl || existing.target_url,
                shortUrl: existingShortUrl || null,
                longUrl: existing.target_url,
                shortCode: existing.code || null,
                amount: amount,
                currency: 'XOF',
                ref: existing.code || null,
                reused: true
            });
        }
        runFresh();
    };

    if (shortener && typeof shortener.ensureScopeLink === 'function') {
        return shortener.ensureScopeLink(phone, planType, period, function(scopeErr, scoped) {
            if (!scopeErr && scoped) return continueWithExisting(scoped);
            // no short link support, proceed with long-link generation only
            runFresh();
        });
    }

    runFresh();
};

TassSubscriptionManager.prototype._createFreshPaymentLink = function(phone, planType, period, amount, onSuccess, callback) {
    var self = this;

    var apiKey = CONF.ligdicash_api_key || CONF.ligdicash_apikey;
    var authToken = CONF.ligdicash_auth_token || CONF.ligdicash_apisecret;
    var platform = CONF.ligdicash_platform || 'test';
    var callbackUrl = CONF.ligdicash_callback_url || (CONF.zapwize_api_url ? CONF.zapwize_api_url + '/webhooks/payment' : '');
    var returnUrl = CONF.ligdicash_return_url || callbackUrl;
    var cancelUrl = CONF.ligdicash_cancel_url || callbackUrl;

    if (!apiKey || !authToken || !callbackUrl) {
        return callback(new Error('LigdiCash config missing. Set ligdicash_api_key (or ligdicash_apikey) and ligdicash_auth_token (or ligdicash_apisecret) in config.'));
    }

    self._getLigdicashClient({
        apiKey: apiKey,
        authToken: authToken,
        platform: platform
    }, function(err, client) {
        if (err) return callback(err);

        var internalRef = 'TASS_' + phone + '_' + Date.now();
        var invoice = client.Invoice({
            currency: 'xof',
            description: 'Tass Pro - ' + (period === 'yearly' ? 'Annuel' : 'Mensuel'),
            customer_firstname: 'Tass',
            customer_lastname: 'User',
            customer_email: '',
            store_name: CONF.ligdicash_store_name || 'Tass',
            store_website_url: CONF.ligdicash_store_website || ''
        });

        invoice.addItem({
            name: 'Tass Pro ' + (period === 'yearly' ? 'Yearly' : 'Monthly'),
            description: 'Subscription upgrade',
            quantity: 1,
            unit_price: amount
        });

        invoice.payWithRedirection({
            return_url: returnUrl,
            cancel_url: cancelUrl,
            callback_url: callbackUrl,
            custom_data: {
                phone: phone,
                plan: planType,
                period: period,
                internal_ref: internalRef
            }
        }).then(function(resp) {
            var paymentUrl = resp && (resp.response_text || resp.payment_url || resp.url);
            var providerRef = resp && (resp.token || resp.transaction_token || resp.reference || internalRef);

            if (!paymentUrl) {
                return callback(new Error('Invalid LigdiCash response (missing payment URL)'));
            }

            self._createPendingPayment(phone, planType, amount, providerRef, function() {});

            onSuccess(paymentUrl, providerRef);
        }).catch(function(e) {
            callback(e);
        });
    });
};

TassSubscriptionManager.prototype._getPlanPrice = function(planType, period) {
    if (period === 'yearly') return parseInt(CONF.pro_yearly_price) || 30000;
    return parseInt(CONF.pro_monthly_price) || 3000;
};

TassSubscriptionManager.prototype._createPendingPayment = function(phone, plan, amount, ref, callback) {
    var pg = MAIN.pgPool;
    if (!pg) return callback && callback();

    var sql = `INSERT INTO payments (phone, plan, amount, currency, status, provider, provider_ref)
               VALUES ($1, $2, $3, $4, $5, $6, $7)
               ON CONFLICT (provider_ref) DO UPDATE
               SET updated_at = NOW()`;

    pg.query(sql, [phone, plan, amount, 'XOF', 'pending', 'ligdicash', ref], function(err) {
        if (callback) callback(err);
    });
};

// ─── Payment Webhook Handler (LigdiCash callback) ────────────────────────────

TassSubscriptionManager.prototype.handlePaymentCallback = function(data, callback) {
    var pg = MAIN.pgPool;
    if (!pg || !data) return callback(new Error('Invalid callback data'));

    var self = this;
    var token = self._extractTransactionToken(data);

    if (!token) {
        return callback(new Error('Missing LigdiCash transaction token in callback payload'));
    }

    self._verifyLigdicashPayin(token, function(err, tx) {
        if (err) return callback(err);

        var status = String((tx && tx.status) || '').toLowerCase();
        var meta = self._extractCustomData(tx);
        var phone = meta.phone;
        var plan = meta.plan || 'pro';
        var period = meta.period || 'monthly';

        if (status !== 'completed') {
            pg.query('UPDATE payments SET status = $1, updated_at = NOW() WHERE provider_ref = $2',
                ['failed', token], function() {});
            return callback(null, false);
        }

        if (!phone) {
            return callback(new Error('LigdiCash transaction completed but custom_data.phone is missing'));
        }

        var now = new Date();
        var expiresAt = new Date(now);
        if (period === 'yearly') expiresAt.setFullYear(expiresAt.getFullYear() + 1);
        else expiresAt.setMonth(expiresAt.getMonth() + 1);

        self._activatePaymentAndPlan({
            token: token,
            phone: phone,
            plan: plan,
            amount: parseInt((tx && tx.amount) || self._getPlanPrice(plan, period)) || self._getPlanPrice(plan, period),
            now: now,
            expiresAt: expiresAt
        }, callback);
    });
};

TassSubscriptionManager.prototype._activatePaymentAndPlan = function(opts, callback) {
    var pg = MAIN.pgPool;
    var phone = opts.phone;

    pg.query(`UPDATE payments
              SET status = 'active', period_start = $1, period_end = $2, provider = $3, updated_at = NOW()
              WHERE provider_ref = $4`,
        [opts.now, opts.expiresAt, 'ligdicash', opts.token], function(err, res) {
            if (err) return callback(err);

            var afterPaymentWrite = function(done) {
                pg.query('UPDATE users SET plan = $1, plan_expires_at = $2, updated_at = NOW() WHERE phone = $3',
                    [opts.plan, opts.expiresAt, phone], function(e2) {
                        if (e2) return done(e2);

                        var redis = MAIN.redis;
                        if (redis) {
                            redis.del('sub:' + phone, function() {});
                            redis.del('profile:' + phone, function() {});
                        }

                        done(null, true, { phone: phone, plan: opts.plan, expiresAt: opts.expiresAt });
                    });
            };

            if (res && res.rowCount > 0) {
                return afterPaymentWrite(callback);
            }

            var insertSql = `INSERT INTO payments
                             (phone, plan, amount, currency, status, provider, provider_ref, period_start, period_end, updated_at)
                             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW())
                             ON CONFLICT (provider_ref) DO UPDATE
                             SET status = EXCLUDED.status,
                                 period_start = EXCLUDED.period_start,
                                 period_end = EXCLUDED.period_end,
                                 updated_at = NOW()`;

            pg.query(insertSql,
                [phone, opts.plan, opts.amount, 'XOF', 'active', 'ligdicash', opts.token, opts.now, opts.expiresAt],
                function(e3) {
                    if (e3) return callback(e3);
                    afterPaymentWrite(callback);
                });
        });
};

TassSubscriptionManager.prototype._extractCustomData = function(tx) {
    if (!tx) return {};

    var data = tx.custom_data || tx.customData || tx.metadata || {};
    if (typeof data === 'string') {
        try {
            return JSON.parse(data);
        } catch (e) {
            return {};
        }
    }

    return data;
};

TassSubscriptionManager.prototype._extractTransactionToken = function(data) {
    return data.token ||
           data.transaction_token ||
           data.transactionToken ||
           (data.transaction && (data.transaction.token || data.transaction.transaction_token)) ||
           null;
};

TassSubscriptionManager.prototype._verifyLigdicashPayin = function(token, callback) {
    var apiKey = CONF.ligdicash_api_key || CONF.ligdicash_apikey;
    var authToken = CONF.ligdicash_auth_token || CONF.ligdicash_apisecret;
    var platform = CONF.ligdicash_platform || 'test';

    if (!apiKey || !authToken) {
        return callback(new Error('LigdiCash is not configured (missing api key or auth token).'));
    }

    this._getLigdicashClient({
        apiKey: apiKey,
        authToken: authToken,
        platform: platform
    }, function(err, client) {
        if (err) return callback(err);

        client.getTransaction(token, 'payin')
            .then(function(tx) { callback(null, tx); })
            .catch(function(e) { callback(e); });
    });
};

TassSubscriptionManager.prototype._getLigdicashClient = function(opts, callback) {
    this._loadLigdicash(function(err, Ligdicash) {
        if (err) return callback(err);

        try {
            var client = new Ligdicash({
                apiKey: opts.apiKey,
                authToken: opts.authToken,
                platform: opts.platform || 'test'
            });
            callback(null, client);
        } catch (e) {
            callback(e);
        }
    });
};

TassSubscriptionManager.prototype._loadLigdicash = function(callback) {
    if (LigdicashCtor) return callback(null, LigdicashCtor);

    try {
        var pkg = require('ligdicash');
        LigdicashCtor = pkg && pkg.default ? pkg.default : pkg;
        return callback(null, LigdicashCtor);
    } catch (e) {
        // ESM fallback below
    }

    import('ligdicash').then(function(mod) {
        LigdicashCtor = mod && mod.default ? mod.default : mod;
        callback(null, LigdicashCtor);
    }).catch(function(err) {
        callback(new Error('Unable to load ligdicash SDK. Run `npm install ligdicash`. ' + (err && err.message ? err.message : '')));
    });
};

// ─── Upgrade Prompt Messages ──────────────────────────────────────────────────

TassSubscriptionManager.prototype.getUpgradeMessage = function(paymentLink, lang) {
    var price = parseInt(CONF.pro_monthly_price) || 3000;
    var link = paymentLink || (CONF.public_base_url ? (String(CONF.public_base_url).replace(/\/+$/, '') + '/status/') : '');

    if (lang === 'en') {
        return '🚀 *Tass Pro* — Upgrade Now!\n\n' +
               '✅ ' + (parseInt(CONF.pro_daily_messages) || 500) + ' messages/day\n' +
               '✅ Voice messages extended\n' +
               '✅ More image generation\n' +
               '✅ Priority processing\n\n' +
               '💰 Only ' + price + ' FCFA/month\n\n' +
               '👉 Pay here: ' + link;
    }

    return '🚀 *Tass Pro* — Passez à la version supérieure !\n\n' +
           '✅ ' + (parseInt(CONF.pro_daily_messages) || 500) + ' messages/jour\n' +
           '✅ Messages vocaux prolongés\n' +
           '✅ Plus de génération d\'images\n' +
           '✅ Traitement prioritaire\n\n' +
           '💰 Seulement ' + price + ' FCFA/mois\n\n' +
           '👉 Paiement ici : ' + link;
};

var instance = new TassSubscriptionManager();

ON('ready', function() {
    instance.init();
});

module.exports = instance;
