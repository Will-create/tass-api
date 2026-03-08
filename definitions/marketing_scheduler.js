'use strict';

// definitions/marketing_scheduler.js
// Randomized plan-awareness and upgrade reminder campaign.

function enabled() {
    return String(CONF.marketing_enabled || '').toLowerCase() === 'true' ||
        CONF.marketing_enabled === true || CONF.marketing_enabled === 1;
}

function intervalMs() {
    return parseInt(CONF.marketing_interval_ms || '21600000', 10) || 21600000; // 6h
}

function minDaysBetween() {
    return parseInt(CONF.marketing_min_days_between || '7', 10) || 7;
}

function batchSize() {
    return parseInt(CONF.marketing_batch_size || '10', 10) || 10;
}

function candidateSql() {
    return `SELECT phone, language
            FROM users
            WHERE phone IS NOT NULL
              AND phone <> ''
              AND (last_marketing_at IS NULL OR last_marketing_at < NOW() - ($1 || ' days')::interval)
            ORDER BY RANDOM()
            LIMIT $2`;
}

function markSent(phone) {
    var pg = MAIN.pgPool;
    if (!pg) return;
    pg.query('UPDATE users SET last_marketing_at = NOW(), updated_at = NOW() WHERE phone = $1', [phone], function() {});
}

function buildMessage(lang, plan, paymentUrl) {
    var p = String(plan || 'free').toUpperCase();
    if (lang === 'en') {
        return '👋 Quick update about your account.\n\n' +
            'Current plan: *' + p + '*\n' +
            'You can upgrade anytime to unlock higher limits and priority responses.\n\n' +
            'Upgrade link: ' + paymentUrl + '\n\n' +
            'Reply /STATUS to check your usage.';
    }
    return '👋 Petit rappel pour ton compte.\n\n' +
        'Abonnement actuel: *' + p + '*\n' +
        'Tu peux passer à Pro à tout moment pour plus de limites et un traitement prioritaire.\n\n' +
        'Lien de paiement: ' + paymentUrl + '\n\n' +
        'Réponds /STATUS pour voir ta consommation.';
}

function runOnce() {
    if (!enabled()) return;
    var pg = MAIN.pgPool;
    if (!pg) return;

    var sub = MODULE('subscription');
    var zap = MODULE('zapwize');

    pg.query(candidateSql(), [String(minDaysBetween()), batchSize()], function(err, res) {
        if (err || !res || !res.rows || !res.rows.length) return;

        res.rows.forEach(function(row) {
            var phone = row.phone;
            var lang = row.language === 'en' ? 'en' : 'fr';
            sub.getUserPlan(phone, function(e1, planData) {
                if (e1) return;
                var plan = (planData && planData.plan) || 'free';
                if (plan === 'pro') return markSent(phone); // skip promo for active pro

                sub.generatePaymentLink(phone, 'pro', 'monthly', function(e2, linkData) {
                    if (e2 || !linkData || !linkData.url) return;
                    var text = buildMessage(lang, plan, linkData.url);
                    zap.sendText(phone, text, function(sendErr) {
                        if (!sendErr) markSent(phone);
                    });
                });
            });
        });
    });
}

ON('ready', function() {
    if (!enabled()) return;
    setTimeout(runOnce, 15000);
    setInterval(runOnce, intervalMs());
});
