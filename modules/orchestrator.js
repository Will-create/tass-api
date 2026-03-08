'use strict';

// modules/orchestrator.js
// TassFunctionOrchestrator — Executes tool calls from the model loop

var CITY_TIMEZONES = {
    'ouagadougou'    : 'Africa/Ouagadougou',
    'bobo-dioulasso' : 'Africa/Ouagadougou',
    'abidjan'        : 'Africa/Abidjan',
    'dakar'          : 'Africa/Dakar',
    'bamako'         : 'Africa/Bamako',
    'accra'          : 'Africa/Accra',
    'lome'           : 'Africa/Lome',
    'cotonou'        : 'Africa/Porto-Novo',
    'niamey'         : 'Africa/Niamey',
    'conakry'        : 'Africa/Conakry',
    'freetown'       : 'Africa/Freetown',
    'monrovia'       : 'Africa/Monrovia',
    'banjul'         : 'Africa/Banjul',
    'bissau'         : 'Africa/Bissau',
    'nouakchott'     : 'Africa/Nouakchott',
    'lagos'          : 'Africa/Lagos'
};

function TassFunctionOrchestrator() {}

function knowledgeEnabled() {
    return String(CONF.knowledge_enabled || 'true').toLowerCase() !== 'false';
}

function knowledgeToolEnabled() {
    return String(CONF.knowledge_tool_enabled || 'true').toLowerCase() !== 'false';
}

/*
    execute(toolName, args, context, callback)
    context: { phone, chatId, lang }
*/
TassFunctionOrchestrator.prototype.execute = function(toolName, args, context, callback) {
    var self    = this;
    var safety  = MODULE('safety');
    var memory  = MODULE('memory');
    var start   = Date.now();

    console.log('[Orchestrator] Executing function:', toolName, JSON.stringify(args || {}));

    var done = function(err, result) {
        var duration = Date.now() - start;
        var resultStr = err ? ('ERROR: ' + err.message) : (typeof result === 'string' ? result : JSON.stringify(result));

        // Validate output
        var validation = safety.validateToolOutput(toolName, resultStr);
        if (!validation.valid) {
            resultStr = 'Function returned invalid output: ' + validation.reason;
        }

        // Log to DB async
        memory.logFunctionCall({
            phone     : context.phone,
            fnName    : toolName,
            args      : args,
            result    : resultStr,
            durationMs: duration,
            success   : !err
        }, function() {});

        callback(null, resultStr);
    };

    switch (toolName) {
        case 'getBurkinaNews':
            return self._getBurkinaNews(args || {}, context, done);

        case 'getBurkinaKnowledge':
            return self._getBurkinaKnowledge(args || {}, context, done);

        case 'webSearch':
            return self._webSearch(args || {}, context, done);

        case 'generateImage':
            return self._generateImage(args || {}, context, done);

        case 'getExchangeRates':
            return self._getExchangeRates(args || {}, context, done);

        case 'getWeatherWestAfrica':
            return self._getWeatherWestAfrica(args || {}, context, done);

        case 'getLocalTime':
            return self._getLocalTime(args || {}, context, done);

        case 'subscriptionStatus':
            return self._subscriptionStatus(args || {}, context, done);

        case 'generatePaymentLink':
            return self._generatePaymentLink(args || {}, context, done);

        case 'getCommunityJoinLink':
            return self._getCommunityJoinLink(args || {}, context, done);

        case 'summarizeConversation':
            return self._summarizeConversation(args || {}, context, done);

        default:
            done(null, 'Unknown function: ' + toolName);
    }
};

// ─── Function Implementations ─────────────────────────────────────────────────

TassFunctionOrchestrator.prototype._getBurkinaNews = function(args, ctx, callback) {
    var news = MODULE('news');
    news.getLatest({
        category: args.category || null,
        country : args.country || 'BF',
        limit   : 5
    }, function(err, articles) {
        if (err) return callback(err);
        var formatted = news.format(articles, ctx.lang);
        callback(null, formatted);
    });
};

TassFunctionOrchestrator.prototype._getBurkinaKnowledge = function(args, ctx, callback) {
    if (!knowledgeEnabled() || !knowledgeToolEnabled()) {
        return callback(null, ctx.lang === 'en'
            ? 'Burkina knowledge tool is disabled by configuration.'
            : 'L\'outil de base de connaissance Burkina est desactive dans la configuration.');
    }

    var knowledge = MODULE('knowledge');
    if (!knowledge || typeof knowledge.search !== 'function') {
        return callback(null, ctx.lang === 'en'
            ? 'Knowledge service is unavailable right now.'
            : 'Le service de base de connaissance est indisponible pour le moment.');
    }

    knowledge.search({
        query  : args.query || '',
        domain : args.domain || null,
        limit  : args.limit || 5,
        country: 'BF'
    }, function(err, items) {
        if (err) return callback(null, 'Knowledge lookup error');
        callback(null, knowledge.format(items, ctx.lang));
    });
};

TassFunctionOrchestrator.prototype._webSearch = function(args, ctx, callback) {
    if (!args.query) return callback(null, 'No query provided');

    // Use a free search API (DuckDuckGo instant answer)
    var query = encodeURIComponent(args.query);
    var url   = 'https://api.duckduckgo.com/?q=' + query + '&format=json&no_redirect=1&no_html=1';

    REQUEST({
        url    : url,
        method : 'GET',
        headers: { 'User-Agent': 'Tass-WhatsApp-Bot/1.0' }
    }, function(err, res, body) {
        if (err) return callback(null, 'Web search unavailable: ' + err.message);
        try {
            var data = JSON.parse(body);
            var results = [];

            if (data.AbstractText) results.push(data.AbstractText);
            if (data.Answer) results.push('Answer: ' + data.Answer);

            if (data.RelatedTopics && data.RelatedTopics.length) {
                data.RelatedTopics.slice(0, 3).forEach(function(t) {
                    if (t.Text) results.push('- ' + t.Text);
                });
            }

            if (!results.length) {
                return callback(null, 'No results found for: ' + args.query);
            }

            callback(null, results.join('\n\n'));
        } catch(e) {
            callback(null, 'Search parse error');
        }
    });
};

TassFunctionOrchestrator.prototype._generateImage = function(args, ctx, callback) {
    if (!args.prompt) return callback(null, 'No image prompt provided');

    var ai = MODULE('deepinfra');
    ai.generateImage(args.prompt, {
        plan: ctx.plan || 'free',
        phone: ctx.phone || null,
        chatId: ctx.chatId || null
    }, function(err, imageUrl) {
        if (err) return callback(null, 'Image generation failed: ' + err.message);

        // Store image URL in context for post-processing to send as media
        ctx._generatedImageUrl = imageUrl;
        ctx._generatedImagePrompt = args.prompt;

        // Also increment image usage
        MODULE('memory').incrementUsage(ctx.phone, 'images', 1, function() {});

        callback(null, JSON.stringify({ imageUrl: imageUrl, prompt: args.prompt }));
    });
};

TassFunctionOrchestrator.prototype._getExchangeRates = function(args, ctx, callback) {
    var base    = (args.base || 'USD').toUpperCase();
    var targets = args.targets || ['XOF', 'EUR', 'USD', 'GBP'];

    // Use exchangerate-api free tier
    var url = 'https://open.er-api.com/v6/latest/' + base;

    REQUEST({ url: url, method: 'GET' }, function(err, res, body) {
        if (err) return callback(null, 'Exchange rates unavailable');
        try {
            var data = JSON.parse(body);
            if (!data.rates) return callback(null, 'No rates data');

            var lines = ['💱 Exchange Rates (' + base + '):'];
            targets.forEach(function(t) {
                t = t.toUpperCase();
                if (data.rates[t]) {
                    lines.push('  1 ' + base + ' = ' + data.rates[t].toFixed(2) + ' ' + t);
                }
            });
            // Always include XOF/FCFA
            if (data.rates['XOF'] && targets.indexOf('XOF') === -1) {
                lines.push('  1 ' + base + ' = ' + data.rates['XOF'].toFixed(0) + ' XOF (FCFA)');
            }

            callback(null, lines.join('\n'));
        } catch(e) {
            callback(null, 'Rate parse error');
        }
    });
};

TassFunctionOrchestrator.prototype._getWeatherWestAfrica = function(args, ctx, callback) {
    var city = args.city || 'Ouagadougou';

    // Use Open-Meteo (free, no key required) with city geocoding
    var geocodeUrl = 'https://geocoding-api.open-meteo.com/v1/search?name=' +
        encodeURIComponent(city) + '&count=1&language=fr&format=json';

    REQUEST({ url: geocodeUrl, method: 'GET' }, function(err, res, body) {
        if (err) return callback(null, 'Weather service unavailable');
        try {
            var geo = JSON.parse(body);
            if (!geo.results || !geo.results.length) {
                return callback(null, 'City not found: ' + city);
            }

            var loc = geo.results[0];
            var weatherUrl = 'https://api.open-meteo.com/v1/forecast?' +
                'latitude=' + loc.latitude + '&longitude=' + loc.longitude +
                '&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m' +
                '&daily=temperature_2m_max,temperature_2m_min,precipitation_sum' +
                '&timezone=auto&forecast_days=3';

            REQUEST({ url: weatherUrl, method: 'GET' }, function(err2, res2, body2) {
                if (err2) return callback(null, 'Weather data unavailable');
                try {
                    var w = JSON.parse(body2);
                    var curr = w.current || {};
                    var daily = w.daily || {};

                    var emoji = curr.temperature_2m > 35 ? '🌡️' : curr.temperature_2m > 25 ? '☀️' : '🌤️';

                    var result = emoji + ' *Météo — ' + (loc.name || city) + '*\n\n';
                    result += '🌡️ Température: ' + curr.temperature_2m + '°C\n';
                    result += '💧 Humidité: ' + curr.relative_humidity_2m + '%\n';
                    result += '💨 Vent: ' + curr.wind_speed_10m + ' km/h\n';

                    if (daily.temperature_2m_max && daily.temperature_2m_max.length >= 2) {
                        result += '\n📅 Prévisions:\n';
                        for (var i = 0; i < Math.min(3, daily.time.length); i++) {
                            result += '  ' + daily.time[i] + ': ' +
                                daily.temperature_2m_min[i] + '°C - ' +
                                daily.temperature_2m_max[i] + '°C';
                            if (daily.precipitation_sum[i] > 0) {
                                result += ' 🌧️ ' + daily.precipitation_sum[i] + 'mm';
                            }
                            result += '\n';
                        }
                    }

                    callback(null, result);
                } catch(e2) {
                    callback(null, 'Weather parse error');
                }
            });
        } catch(e) {
            callback(null, 'Geocode parse error');
        }
    });
};

TassFunctionOrchestrator.prototype._getLocalTime = function(args, ctx, callback) {
    var cityRaw = (args.city || 'Ouagadougou').toLowerCase().trim();
    var tz      = CITY_TIMEZONES[cityRaw] || 'Africa/Ouagadougou';

    try {
        var now = new Date();
        var formatter = new Intl.DateTimeFormat('fr-FR', {
            timeZone   : tz,
            weekday    : 'long',
            year       : 'numeric',
            month      : 'long',
            day        : 'numeric',
            hour       : '2-digit',
            minute     : '2-digit',
            second     : '2-digit'
        });
        var timeStr = formatter.format(now);
        callback(null, '🕐 ' + (args.city || 'Ouagadougou') + ': ' + timeStr);
    } catch(e) {
        callback(null, 'Time zone unavailable for: ' + args.city);
    }
};

TassFunctionOrchestrator.prototype._subscriptionStatus = function(args, ctx, callback) {
    var sub  = MODULE('subscription');
    var mem  = MODULE('memory');
    var lang = ctx.lang || 'fr';

    sub.getUserPlan(ctx.phone, function(err, planData) {
        if (err) return callback(null, 'Subscription data unavailable');

        mem.getUsage(ctx.phone, function(err2, usage) {
            var plan  = planData.plan || 'free';
            var limits = plan === 'pro'
                ? { messages: CONF.pro_daily_messages, voiceSec: CONF.pro_daily_voice_sec, images: CONF.pro_daily_images }
                : { messages: CONF.free_daily_messages, voiceSec: CONF.free_daily_voice_sec, images: CONF.free_daily_images };

            if (lang === 'en') {
                var r = '📊 *Your Tass Account*\n\n';
                r += '🎯 Plan: *' + plan.toUpperCase() + '*\n';
                r += '💬 Messages today: ' + (usage.messages || 0) + '/' + limits.messages + '\n';
                r += '🎙️ Voice (sec): ' + (usage.voiceSec || 0) + '/' + limits.voiceSec + '\n';
                r += '🖼️ Images today: ' + (usage.images || 0) + '/' + limits.images + '\n';
                if (planData.expiresAt) r += '\n📅 Expires: ' + new Date(planData.expiresAt).toLocaleDateString('en-GB');
                return callback(null, r);
            }

            var r = '📊 *Ton compte Tass*\n\n';
            r += '🎯 Abonnement: *' + plan.toUpperCase() + '*\n';
            r += '💬 Messages aujourd\'hui: ' + (usage.messages || 0) + '/' + limits.messages + '\n';
            r += '🎙️ Vocal (sec): ' + (usage.voiceSec || 0) + '/' + limits.voiceSec + '\n';
            r += '🖼️ Images aujourd\'hui: ' + (usage.images || 0) + '/' + limits.images + '\n';
            if (planData.expiresAt) r += '\n📅 Expire le: ' + new Date(planData.expiresAt).toLocaleDateString('fr-FR');
            callback(null, r);
        });
    });
};

TassFunctionOrchestrator.prototype._generatePaymentLink = function(args, ctx, callback) {
    var sub  = MODULE('subscription');
    var period = args.period || 'monthly';

    sub.generatePaymentLink(ctx.phone, 'pro', period, function(err, linkData) {
        if (err) return callback(null, 'Payment link generation failed');
        var msg = sub.getUpgradeMessage((linkData && (linkData.shortUrl || linkData.url)) || '', ctx.lang);
        ctx._paymentLinkGenerated = true;
        callback(null, msg);
    });
};

TassFunctionOrchestrator.prototype._getCommunityJoinLink = function(args, ctx, callback) {
    var community = MODULE('community');
    var campaignType = args.campaignType || 'join_invite';
    var lang = ctx.lang || 'fr';

    if (!community || typeof community.getJoinLink !== 'function') {
        return callback(null, lang === 'en'
            ? 'Community join link is unavailable right now.'
            : 'Le lien d\'inscription à la communauté est indisponible pour le moment.');
    }

    community.logInvite(ctx.phone, campaignType, function() {});
    community.getJoinLink(ctx.phone, campaignType, function(err, linkData) {
        if (err || !linkData || !linkData.url) {
            return callback(null, lang === 'en'
                ? 'Community join link is unavailable right now.'
                : 'Le lien d\'inscription à la communauté est indisponible pour le moment.');
        }
        if (lang === 'en') {
            return callback(null,
                '🤝 *Join the TASS Community*\n\n' +
                '10k members share trusted recommendations for services and products.\n' +
                'You can also gain free visibility for your business.\n\n' +
                'Join here: ' + linkData.url);
        }
        callback(null,
            '🤝 *Rejoins la Communauté TASS*\n\n' +
            '10k membres partagent des recommandations utiles sur les services et produits.\n' +
            'Tu peux aussi obtenir de la visibilité gratuite pour ton activité.\n\n' +
            'Inscription: ' + linkData.url);
    });
};

TassFunctionOrchestrator.prototype._summarizeConversation = function(args, ctx, callback) {
    var mem  = MODULE('memory');
    var ai   = MODULE('deepinfra');
    var lang = ctx.lang || 'fr';

    mem.getConversation(ctx.chatId, function(err, history) {
        if (err || !history.length) {
            return callback(null, lang === 'en'
                ? 'No conversation history to summarize.'
                : 'Pas d\'historique de conversation à résumer.');
        }

        var convoText = history.map(function(m) {
            return (m.role === 'user' ? 'User' : 'Tass') + ': ' + m.content;
        }).join('\n');

        var task = lang === 'en'
            ? 'Summarize this conversation briefly and clearly:'
            : 'Résume cette conversation brièvement et clairement :';

        ai.extractText(convoText, task, null, {
            plan: ctx.plan || 'free',
            phone: ctx.phone || null,
            chatId: ctx.chatId || null
        }, function(err2, summary) {
            callback(null, summary || 'Summary unavailable');
        });
    });
};

var instance = new TassFunctionOrchestrator();
module.exports = instance;
