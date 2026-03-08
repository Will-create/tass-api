'use strict';

// modules/core.js
// TassCore — Main processing pipeline

var TOOLS = require('../resources/tools');
var PROMPT = require('../resources/prompt');

var MAX_ITERATIONS = 6;

function TassCore() {}

TassCore.prototype._replyOptions = function(msg) {
    if (msg && msg.isStatus && msg.id) {
        return { replyTo: msg.id };
    }
    return {};
};

TassCore.prototype._modules = function() {
    return {
        router    : MODULE('router'),
        memory    : MODULE('memory'),
        safety    : MODULE('safety'),
        limiter   : MODULE('ratelimiter'),
        sub       : MODULE('subscription'),
        ai        : MODULE('deepinfra'),
        voice     : MODULE('voice'),
        image     : MODULE('image'),
        video     : MODULE('video'),
        document  : MODULE('document'),
        workqueue : MODULE('workqueue'),
        mediajobs : MODULE('mediajobs'),
        lang      : MODULE('language'),
        orch      : MODULE('orchestrator'),
        zapwize   : MODULE('zapwize'),
        contacts  : MODULE('contacts')
    };
};

/*
    Main entry point — called by the webhook controller.
    payload: Raw Zapwize JSON body
    callback(err)
*/
TassCore.prototype.process = function(payload, callback) {
    var self = this;
    var m    = self._modules();
    callback = callback || function() {};

    if (!MAIN.pgPool) {
        console.warn('[Core] Skipping message: PostgreSQL not initialized yet');
        return callback(null);
    }

    // ── 1. Normalize message ─────────────────────────────────────────────────
    var msg = m.router.normalize(payload);
    if (!msg) {
        console.log('[Core] Message ignored (normalized to null)');
        return callback(null);
    }

    console.log('[Core] Processing message from:', msg.phone, 'type:', msg.type, 'group:', msg.isGroup);

    if (m.contacts && typeof m.contacts.captureFromMessage === 'function') {
        m.contacts.captureFromMessage(msg, function(err) {
            if (err) console.error('[Core] contacts capture error:', err.message);
        });
    }

    // ── 2. Load user & resolve plan/language ─────────────────────────────────
    m.memory.getOrCreateUser(msg, function(err, user) {
        if (err) {
            console.error('[Core] getOrCreateUser error:', err.message);
            user = { phone: msg.phone, plan: 'free', language: 'fr' };
        }

        // Detect/resolve language
        var textForLang = msg.text || '';
        m.lang.resolve(textForLang, user.language, function(err, lang) {
            lang = lang || 'fr';

            // Update stored language if changed
            if (lang !== user.language) {
                m.memory.setLanguage(msg.phone, lang, function() {});
                m.memory.updateUserLanguage(msg.phone, lang, function() {});
            }

            m.sub.getUserPlan(msg.phone, function(err2, planData) {
                var plan = (planData && planData.plan) || user.plan || 'free';
                self._processWithContext(msg, user, plan, lang, m, callback);
            });
        });
    });
};

TassCore.prototype._processWithContext = function(msg, user, plan, lang, m, callback) {
    var self = this;

    var continueProcessing = function() {
        // ── 4. Safety check ──────────────────────────────────────────────────────
        m.safety.validate(msg, function(err, safetyResult) {
        if (!safetyResult.safe) {
            if (safetyResult.block) {
                var blockMsg = m.safety.getBlockMessage(safetyResult.responseKey, lang);
                return self._send(msg, blockMsg, false, m, callback);
            }
            // Non-blocking ignore (sticker, unsupported type, etc.)
            return callback(null);
        }

        // ── 5. Rate limiting ─────────────────────────────────────────────────
        m.limiter.check(msg.phone, plan, 'messages', function(err, limitResult) {
            if (limitResult && limitResult.exceeded) {
                var limitMsg = m.limiter.getLimitMessage(plan, lang);
                return self._send(msg, limitMsg, false, m, callback);
            }

            var warningMsg = null;
            if (limitResult && limitResult.warning) {
                warningMsg = m.limiter.getWarningMessage(limitResult.used, limitResult.limit, lang);
            }

            // Increment message usage
            m.memory.incrementUsage(msg.phone, 'messages', 1, function() {});

            // ── 6. Special command shortcuts ─────────────────────────────────
            var text = (msg.text || '').trim().toUpperCase();
            if (text === 'UPGRADE' || text === '/UPGRADE') {
                return self._handleUpgrade(msg, lang, m, callback);
            }
            if (text === '/RESET' || text === 'RESET') {
                return self._handleReset(msg, lang, m, callback);
            }
            if (text === '/STATUS') {
                return self._handleStatus(msg, plan, lang, m, callback);
            }
            if (text === '/COMMUNAUTE' || text === '/COMMUNITY' || text === 'COMMUNAUTE' || text === 'COMMUNITY') {
                return self._handleCommunity(msg, lang, m, callback);
            }

            // ── 7. Media preprocessing ────────────────────────────────────────
            self._preprocessMedia(msg, lang, plan, m, function(err, processedMsg) {
                if (err) {
                    console.error('[Core] Media preprocess error:', err.message);
                    processedMsg = msg;
                    processedMsg.text = processedMsg.text ||
                        (lang === 'en' ? 'I sent a file but it could not be processed.' : 'J\'ai envoyé un fichier mais il n\'a pas pu être traité.');
                }

                // ── 8. Load conversation window ───────────────────────────────
                m.memory.getConversation(msg.chatId, function(err, history) {
                    history = history || [];

                    // Build system prompt
                    var systemPrompt = msg.isGroup
                        ? PROMPT.buildGroup(lang, msg.group.name)
                        : PROMPT.build(lang);

                    // Build context for function execution
                    var ctx = {
                        phone  : msg.phone,
                        chatId : msg.chatId,
                        lang   : lang,
                        plan   : plan
                    };

                    // ── 9. Function orchestration loop ────────────────────────
                    self._runModelLoop(processedMsg, systemPrompt, history, ctx, m, function(err, finalText, toolCtx) {
                        if (err) {
                            console.error('[Core] Model loop error:', err.message);
                            var emsg = (err && err.message ? err.message : '').toLowerCase();
                            var isBusy = emsg.indexOf('429') !== -1 || emsg.indexOf('rate limited') !== -1 || emsg.indexOf('model busy') !== -1;
                            if (isBusy) {
                                var busyMsg = lang === 'en'
                                    ? '⏳ The AI model is busy right now. Please retry in a few seconds.'
                                    : '⏳ Le modèle IA est occupé pour le moment. Réessaie dans quelques secondes.';
                                return self._send(msg, busyMsg, false, m, callback);
                            }
                            var errMsg = lang === 'en'
                                ? '⚠️ An error occurred. Please try again.'
                                : '⚠️ Une erreur s\'est produite. Veuillez réessayer.';
                            return self._send(msg, errMsg, false, m, callback);
                        }

                        // ── 10. Persist conversation to memory ────────────────
                        var userContent = processedMsg._fullUserContent || processedMsg.text || '';
                        m.memory.appendMessage(msg.chatId, 'user', userContent, function() {});
                        m.memory.appendMessage(msg.chatId, 'assistant', finalText, function() {});

                        // Save to PostgreSQL async
                        m.memory.saveMessage({
                            phone   : msg.phone,
                            chatId  : msg.chatId,
                            isGroup : msg.isGroup,
                            groupId : msg.group ? msg.group.id : null,
                            role    : 'user',
                            type    : msg.type,
                            content : userContent
                        }, function() {});

                        m.memory.saveMessage({
                            phone   : msg.phone,
                            chatId  : msg.chatId,
                            isGroup : msg.isGroup,
                            groupId : msg.group ? msg.group.id : null,
                            role    : 'assistant',
                            type    : 'text',
                            content : finalText
                        }, function() {});

                        // ── 11. Handle special tool outputs ───────────────────
                        // If an image was generated, send it as media
                        if (toolCtx && toolCtx._generatedImageUrl) {
                            var replyOpts = self._replyOptions(msg);
                            m.zapwize.sendImage(msg.chatId, toolCtx._generatedImageUrl, finalText, replyOpts, function(err) {
                                if (err) m.zapwize.sendText(msg.chatId, finalText, replyOpts, function() {});
                                if (warningMsg) m.zapwize.sendText(msg.chatId, warningMsg, replyOpts, function() {});
                            });
                            return callback(null);
                        }

                        // ── 12. Send reply (text or voice) ────────────────────
                        var isVoiceInput = msg.type === 'voice';
                        if (warningMsg) {
                            // Prepend warning to reply
                            finalText = warningMsg + '\n\n' + finalText;
                        }

                        self._send(msg, finalText, isVoiceInput, m, callback);
                    });
                });
            });
        });
    });
    };

    // ── 3. Group filtering ───────────────────────────────────────────────────
    if (msg.isGroup) {
        var groupRespondMode = 'tagged'; // default
        if (!msg.group || !msg.group.id) {
            if (!m.router.shouldRespondInGroup(msg, groupRespondMode)) {
                console.log('[Core] Group message not tagged — ignoring');
                return callback(null);
            }
            return continueProcessing();
        }

        return m.memory.getOrCreateGroup(msg.group.id, msg.group.name, function(err, groupMeta) {
            if (!err && groupMeta && groupMeta.respond_mode) {
                groupRespondMode = String(groupMeta.respond_mode).toLowerCase();
            }
            if (!m.router.shouldRespondInGroup(msg, groupRespondMode)) {
                console.log('[Core] Group message ignored (respond_mode=' + groupRespondMode + ')');
                return callback(null);
            }
            continueProcessing();
        });
    }

    continueProcessing();
};

// ─── Model Loop (function calling) ───────────────────────────────────────────

TassCore.prototype._runModelLoop = function(msg, systemPrompt, history, ctx, m, callback) {
    var maxIter = parseInt(CONF.max_function_iterations) || MAX_ITERATIONS;
    var iterCount = 0;

    // Build initial message list
    var messages = history.slice(); // conv window
    messages.push({ role: 'user', content: msg._fullUserContent || msg.text || '[media message]' });

    var loop = function(msgs) {
        if (iterCount >= maxIter) {
            console.warn('[Core] Max function iterations reached');
            return callback(null, msgs[msgs.length - 1].content || '', ctx);
        }

        iterCount++;

        m.ai.chat({
            systemPrompt: systemPrompt,
            messages    : msgs,
            tools       : TOOLS,
            toolChoice  : 'auto',
            maxTokens   : 1024,
            plan        : ctx.plan || 'free',
            phone       : ctx.phone || null,
            chatId      : ctx.chatId || null
        }, function(err, data) {
            if (err) return callback(err);

            var choice = data.choices && data.choices[0];
            if (!choice) return callback(new Error('No choice in response'));

            var message = choice.message;

            // No tool calls — we have our final answer
            if (!message.tool_calls || !message.tool_calls.length) {
                return callback(null, message.content || '', ctx);
            }

            // Process tool calls
            var toolCalls = message.tool_calls;
            var toolResults = [];
            var pending = toolCalls.length;

            // Append assistant message with tool calls
            msgs.push({ role: 'assistant', content: message.content || null, tool_calls: toolCalls });

            toolCalls.forEach(function(tc) {
                var fnName = tc.function && tc.function.name;
                var fnArgs = {};

                try {
                    fnArgs = JSON.parse(tc.function.arguments || '{}');
                } catch(e) {}

                m.orch.execute(fnName, fnArgs, ctx, function(err, result) {
                    toolResults.push({
                        tool_call_id: tc.id,
                        role        : 'tool',
                        content     : result || ''
                    });

                    pending--;
                    if (pending === 0) {
                        // Append all tool results and loop again
                        toolResults.forEach(function(tr) { msgs.push(tr); });
                        loop(msgs);
                    }
                });
            });
        });
    };

    loop(messages);
};

// ─── Media Preprocessing ─────────────────────────────────────────────────────

TassCore.prototype._preprocessMedia = function(msg, lang, plan, m, callback) {
    var self = this;

    if (msg.type === 'voice') {
        var startTime = Date.now();
        m.voice.transcribe(msg.media.url, msg.media.ext, { plan: plan || 'free', phone: msg.phone, chatId: msg.chatId }, function(err, text) {
            if (err) return callback(err, msg);
            var durationSec = (Date.now() - startTime) / 1000;
            m.memory.incrementUsage(msg.phone, 'voiceSec', Math.ceil(durationSec), function() {});

            msg._voiceTranscription = text;
            msg._fullUserContent = '[Voice message transcription]: ' + text;
            msg.text = text;
            callback(null, msg);
        });
        return;
    }

    if (msg.type === 'image') {
        var systemPrompt = PROMPT.build(lang);
        var userPrompt   = msg.text || (lang === 'en' ? 'Describe this image.' : 'Décris cette image.');
        m.image.analyze(msg.media.url, msg.media.mimeType, userPrompt, systemPrompt, {
            plan: plan || 'free',
            phone: msg.phone || null,
            chatId: msg.chatId || null
        }, function(err, description) {
            if (err) return callback(err, msg);
            msg._imageDescription = description;
            msg._fullUserContent = '[Image sent by user. Vision analysis]: ' + description +
                (msg.text ? '\n[User instruction]: ' + msg.text : '');
            msg.text = msg._fullUserContent;
            callback(null, msg);
        });
        return;
    }

    if (msg.type === 'video') {
        var videoPrompt = msg.text || (lang === 'en'
            ? 'Summarize what is happening in this video.'
            : 'Résume ce qui se passe dans cette vidéo.');
        var taskTimeout = parseInt(CONF.media_task_timeout_ms || '90000', 10) || 90000;
        var finished = false;
        var timer = setTimeout(function() {
            if (finished) return;
            finished = true;
            callback(new Error('Video processing timeout'), msg);
        }, taskTimeout);

        m.mediajobs.enqueue('video', {
            mediaUrl: msg.media && msg.media.url,
            userPrompt: videoPrompt,
            lang: lang,
            plan: plan || 'free',
            phone: msg.phone,
            chatId: msg.chatId,
            originalText: msg.text || ''
        }, function(err, result) {
            if (finished) return;
            finished = true;
            clearTimeout(timer);
            if (err) return callback(err, msg);
            var summary = result && result.summary ? result.summary : '';
            msg._videoSummary = summary;
            msg._fullUserContent = result && result.fullUserContent
                ? result.fullUserContent
                : ('[Video sent by user]\n' + summary + (msg.text ? '\n[User instruction]: ' + msg.text : ''));
            msg.text = msg._fullUserContent;
            callback(null, msg);
        });
        return;
    }

    if (msg.type === 'document') {
        var docSystemPrompt = PROMPT.build(lang);
        var docTimeout = parseInt(CONF.media_task_timeout_ms || '90000', 10) || 90000;
        var doneDoc = false;
        var docTimer = setTimeout(function() {
            if (doneDoc) return;
            doneDoc = true;
            callback(new Error('Document processing timeout'), msg);
        }, docTimeout);

        m.mediajobs.enqueue('document', {
            mediaUrl: msg.media && msg.media.url,
            ext: msg.media && msg.media.ext,
            name: msg.media && msg.media.name,
            originalText: msg.text || '',
            lang: lang,
            plan: plan || 'free',
            phone: msg.phone,
            chatId: msg.chatId
        }, function(err, result) {
            if (doneDoc) return;
            doneDoc = true;
            clearTimeout(docTimer);
            if (err) return callback(err, msg);
            var summary = result && result.summary ? result.summary : '';
            msg._docSummary = summary;
            msg._fullUserContent = result && result.fullUserContent
                ? result.fullUserContent
                : ('[Document: ' + (msg.media.name || 'file') + ']\n' + summary);
            msg.text = msg._fullUserContent;
            callback(null, msg);
        });
        return;
    }

    if (msg.type === 'location') {
        var loc = msg.location;
        msg._fullUserContent = '[User shared location]: Latitude ' + loc.lat + ', Longitude ' + loc.lng +
            '. Please describe this location and provide relevant information.';
        msg.text = msg._fullUserContent;
        callback(null, msg);
        return;
    }

    // For text and other types that don't need pre-processing
    msg._fullUserContent = msg.text || '';
    callback(null, msg);
};

// ─── Send Reply ───────────────────────────────────────────────────────────────

TassCore.prototype._send = function(msg, text, asVoice, m, callback) {
    var self = this;
    var replyOpts = self._replyOptions(msg);

    if (asVoice) {
        // Try TTS — fall back to text if it fails
        var sub = MODULE('subscription');
        var resolvePlan = function(done) {
            if (!sub || typeof sub.getUserPlan !== 'function') return done('free');
            sub.getUserPlan(msg.phone, function(err, data) {
                if (err) return done('free');
                done((data && data.plan) ? data.plan : 'free');
            });
        };

        resolvePlan(function(plan) {
            m.voice.synthesize(text, MODULE('language').detect(text) || 'fr', {
                plan: plan,
                phone: msg.phone,
                chatId: msg.chatId
            }, function(err, audioDataUri) {
                if (err) {
                    console.warn('[Core] TTS failed, falling back to text:', err.message);
                    m.zapwize.sendText(msg.chatId, text, replyOpts, callback);
                    return;
                }
                m.zapwize.sendAudio(msg.chatId, audioDataUri, replyOpts, function(err2) {
                    if (err2) {
                        // Fallback to text
                        m.zapwize.sendText(msg.chatId, text, replyOpts, callback);
                    } else {
                        callback(null);
                    }
                });
            });
        });
        return;
    }

    m.zapwize.sendText(msg.chatId, text, replyOpts, function(err) {
        if (err) console.error('[Core] sendText error:', err.message);
        callback(err);
    });
};

// ─── Command Handlers ─────────────────────────────────────────────────────────

TassCore.prototype._handleUpgrade = function(msg, lang, m, callback) {
    var self = this;
    var sub  = MODULE('subscription');

    sub.generatePaymentLink(msg.phone, 'pro', 'monthly', function(err, linkData) {
        var text;
        if (err || !linkData) {
            text = lang === 'en' ? 'Payment link generation failed. Please try again.' : 'Échec de la génération du lien de paiement. Veuillez réessayer.';
        } else {
            text = sub.getUpgradeMessage(linkData.shortUrl || linkData.url, lang);
        }
        self._send(msg, text, false, m, callback);
    });
};

TassCore.prototype._handleReset = function(msg, lang, m, callback) {
    var self = this;
    m.memory.clearConversation(msg.chatId, function() {
        var text = lang === 'en'
            ? '🔄 Conversation cleared. Starting fresh!'
            : '🔄 Conversation effacée. On repart de zéro !';
        self._send(msg, text, false, m, callback);
    });
};

TassCore.prototype._handleStatus = function(msg, plan, lang, m, callback) {
    var self = this;
    m.memory.getUsage(msg.phone, function(err, usage) {
        var limits = plan === 'pro'
            ? { messages: CONF.pro_daily_messages, voiceSec: CONF.pro_daily_voice_sec, images: CONF.pro_daily_images }
            : { messages: CONF.free_daily_messages, voiceSec: CONF.free_daily_voice_sec, images: CONF.free_daily_images };

        var text;
        if (lang === 'en') {
            text = '📊 *Status*\nPlan: ' + plan.toUpperCase() +
                '\nMessages: ' + (usage.messages || 0) + '/' + limits.messages +
                '\nVoice (s): ' + (usage.voiceSec || 0) + '/' + limits.voiceSec +
                '\nImages: ' + (usage.images || 0) + '/' + limits.images;
        } else {
            text = '📊 *Statut*\nAbonnement: ' + plan.toUpperCase() +
                '\nMessages: ' + (usage.messages || 0) + '/' + limits.messages +
                '\nVocal (s): ' + (usage.voiceSec || 0) + '/' + limits.voiceSec +
                '\nImages: ' + (usage.images || 0) + '/' + limits.images;
        }
        self._send(msg, text, false, m, callback);
    });
};

TassCore.prototype._handleCommunity = function(msg, lang, m, callback) {
    var self = this;
    var community = MODULE('community');
    if (!community || typeof community.getJoinLink !== 'function') {
        var unavailable = lang === 'en'
            ? 'Community join link is unavailable right now.'
            : 'Le lien d\'inscription à la communauté est indisponible pour le moment.';
        return self._send(msg, unavailable, false, m, callback);
    }

    community.logInvite(msg.phone, 'join_invite', function() {});
    community.getJoinLink(msg.phone, 'join_invite', function(err, linkData) {
        if (err || !linkData || !linkData.url) {
            var fail = lang === 'en'
                ? 'Community join link is unavailable right now.'
                : 'Le lien d\'inscription à la communauté est indisponible pour le moment.';
            return self._send(msg, fail, false, m, callback);
        }

        var text = lang === 'en'
            ? '🤝 *Join the TASS Community*\n\n10k members share trusted recommendations and free visibility opportunities.\n\nJoin here: ' + linkData.url
            : '🤝 *Rejoins la Communauté TASS*\n\n10k membres partagent des recommandations utiles et des opportunités de visibilité gratuite.\n\nInscription: ' + linkData.url;
        self._send(msg, text, false, m, callback);
    });
};

var instance = new TassCore();
module.exports = instance;
