'use strict';

// modules/deepinfra.js
// TassDeepInfra — Wraps all DeepInfra API calls (OpenAI-compatible)

function TassDeepInfra() {}

TassDeepInfra.prototype._key = function() {
    return CONF.deepinfra_api_key || '';
};

TassDeepInfra.prototype._base = function() {
    return CONF.deepinfra_base_url || 'https://api.deepinfra.com/v1/openai';
};

TassDeepInfra.prototype._model = function() {
    return CONF.deepinfra_model || 'meta-llama/Meta-Llama-3-8B-Instruct';
};

TassDeepInfra.prototype._chatCompletionUrls = function() {
    var base = (this._base() || '').replace(/\/+$/, '');
    var urls = [];

    if (!base) return ['https://api.deepinfra.com/v1/openai/chat/completions'];
    if (base.indexOf('/chat/completions') !== -1) return [base];

    urls.push(base + '/chat/completions');

    if (/\/v1\/openai$/i.test(base)) {
        urls.push(base.replace(/\/openai$/i, '') + '/chat/completions');
    } else if (/\/v1$/i.test(base)) {
        urls.push(base + '/openai/chat/completions');
    }

    // De-duplicate while preserving order
    return urls.filter(function(u, i) { return urls.indexOf(u) === i; });
};

TassDeepInfra.prototype._headers = function() {
    return {
        'Authorization': 'Bearer ' + this._key(),
        'Content-Type' : 'application/json'
    };
};

TassDeepInfra.prototype._retry = function(fn, retries, callback) {
    var attempt = 0;
    var run = function() {
        fn(function(err, result) {
            if (!err) return callback(null, result);
            attempt++;
            if (attempt >= retries) return callback(err);
            var delay = err && err.retryAfterMs ? err.retryAfterMs : (1000 * attempt);
            setTimeout(run, delay);
        });
    };
    run();
};

TassDeepInfra.prototype._parseJSONBody = function(body) {
    if (!body) return null;
    if (Buffer.isBuffer(body)) body = body.toString('utf8');
    if (typeof body === 'object') return body;

    var text = String(body).trim();
    if (!text) return null;
    if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1); // Strip BOM

    try {
        return JSON.parse(text);
    } catch(e) {}

    // Some upstream proxies prepend/append text around JSON payloads.
    var firstBrace = text.indexOf('{');
    var lastBrace  = text.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
        try {
            return JSON.parse(text.substring(firstBrace, lastBrace + 1));
        } catch(e2) {}
    }

    // SSE-style payload fallback: parse first valid `data: { ... }` chunk.
    if (text.indexOf('data:') !== -1) {
        var lines = text.split('\n');
        for (var i = 0; i < lines.length; i++) {
            var line = lines[i].trim();
            if (line.indexOf('data:') !== 0) continue;
            var payload = line.substring(5).trim();
            if (!payload || payload === '[DONE]') continue;
            try {
                return JSON.parse(payload);
            } catch(e3) {}
        }
    }

    return null;
};

TassDeepInfra.prototype._extractResponsePayload = function(res, body) {
    if (body !== undefined && body !== null && body !== '') return body;
    if (!res) return body;

    if (res.body !== undefined && res.body !== null && res.body !== '') return res.body;
    if (res.data !== undefined && res.data !== null && res.data !== '') return res.data;
    if (res.response !== undefined && res.response !== null && res.response !== '') return res.response;
    if (res.content !== undefined && res.content !== null && res.content !== '') return res.content;
    return body;
};

TassDeepInfra.prototype._errorCode = function(err) {
    if (!err || !err.message) return 'UNKNOWN';
    var m = String(err.message).toLowerCase();
    if (m.indexOf('429') !== -1 || m.indexOf('rate limited') !== -1) return 'RATE_LIMITED';
    if (m.indexOf('timeout') !== -1) return 'TIMEOUT';
    if (m.indexOf('invalid') !== -1 || m.indexOf('json') !== -1 || m.indexOf('parse') !== -1) return 'BAD_RESPONSE';
    if (m.indexOf('503') !== -1 || m.indexOf('502') !== -1 || m.indexOf('504') !== -1 || m.indexOf('unavailable') !== -1) return 'MODEL_UNAVAILABLE';
    if (m.indexOf('network') !== -1 || m.indexOf('socket') !== -1 || m.indexOf('econn') !== -1) return 'TRANSIENT_NETWORK';
    return 'ERROR';
};

TassDeepInfra.prototype._logModelCall = function(entry) {
    var mm = MODULE('modelmetrics');
    if (!mm || typeof mm.logCall !== 'function') return;
    mm.logCall(entry, function() {});
};

// ─── Chat Completion ──────────────────────────────────────────────────────────

/*
    opts:
    {
        messages     : Array<{role, content}>
        systemPrompt : String
        tools        : Array (optional function definitions)
        toolChoice   : 'auto' | 'none' | specific
        temperature  : Number
        maxTokens    : Number
    }
*/
TassDeepInfra.prototype.chat = function(opts, callback) {
    var self = this;

    var messages = [];

    if (opts.systemPrompt) {
        messages.push({ role: 'system', content: opts.systemPrompt });
    }

    if (opts.messages && opts.messages.length) {
        for (var i = 0; i < opts.messages.length; i++) {
            var m = opts.messages[i];
            // Keep tool-calling fields when present; drop only internal metadata.
            var msg = { role: m.role };
            if (m.content !== undefined) msg.content = m.content;
            if (m.tool_calls) msg.tool_calls = m.tool_calls;
            if (m.tool_call_id) msg.tool_call_id = m.tool_call_id;
            if (m.name) msg.name = m.name;
            messages.push(msg);
        }
    }

    var modelPolicy = MODULE('modelpolicy');
    var plan = opts.plan || 'free';
    var candidateModels = (modelPolicy && typeof modelPolicy.getCandidates === 'function')
        ? modelPolicy.getCandidates('chat', plan, { requireTools: !!(opts.tools && opts.tools.length) })
        : [self._model()];

    if (!candidateModels || !candidateModels.length) {
        candidateModels = [self._model()];
    }

    var basePayload = {
        messages    : messages,
        temperature : opts.temperature || 0.7,
        max_tokens  : opts.maxTokens || 1024,
        stream      : false
    };

    if (opts.tools && opts.tools.length) {
        basePayload.tools       = opts.tools;
        basePayload.tool_choice = opts.toolChoice || 'auto';
    }

    var tryCandidate = function(i) {
        if (i >= candidateModels.length) {
            return callback(new Error('All chat model candidates failed'));
        }

        var model = candidateModels[i];
        var startedAt = Date.now();
        var payload = Object.assign({ model: model }, basePayload);

        self._retry(function(cb) {
            var urls = self._chatCompletionUrls();

            var tryUrl = function(index) {
                var url = urls[index];
                REQUEST({
                    url    : url,
                    method : 'POST',
                    headers: self._headers(),
                    body   : JSON.stringify(payload)
                }, function(err, res, body) {
                    if (err) return cb(err);

                    var status = parseInt(res && (res.status || res.statusCode) || '0', 10) || 0;
                    var payloadBody = self._extractResponsePayload(res, body);
                    var data = self._parseJSONBody(payloadBody);

                    // Auto-fallback across OpenAI-compatible URL variants on 404.
                    if (status === 404 && index < urls.length - 1) return tryUrl(index + 1);

                    if (status === 429) {
                        var retryAfterHeader = res && res.headers
                            ? (res.headers['retry-after'] || res.headers['Retry-After'])
                            : null;
                        var retryAfterMs = parseInt(retryAfterHeader || '0', 10);
                        var rlErr = new Error((data && data.error && data.error.message) || 'DeepInfra rate limited (HTTP 429)');
                        if (retryAfterMs > 0) rlErr.retryAfterMs = retryAfterMs * 1000;
                        return cb(rlErr);
                    }

                    if (data && data.error) return cb(new Error(data.error.message || 'DeepInfra error'));
                    if (data) return cb(null, data);

                    var raw = typeof payloadBody === 'string' ? payloadBody : (payloadBody ? String(payloadBody) : '');
                    var preview = raw ? raw.substring(0, 220).replace(/\s+/g, ' ') : '';
                    var parseErr = new Error('Invalid JSON from DeepInfra chat [' + url + ']' +
                        (status ? ' (HTTP ' + status + ')' : '') +
                        (preview ? ': ' + preview : ''));

                    // Transient upstream formatting glitches occasionally happen on 200.
                    if (status === 200) parseErr.retryAfterMs = 1200;
                    cb(parseErr);
                });
            };

            tryUrl(0);
        }, 4, function(err, data) {
            if (!err && data) {
                var usage = data.usage || {};
                self._logModelCall({
                    phone: opts.phone || null,
                    chatId: opts.chatId || null,
                    capability: 'chat',
                    modelId: model,
                    plan: plan,
                    attemptIndex: i,
                    success: true,
                    latencyMs: Date.now() - startedAt,
                    estimatedCostUsd: usage.estimated_cost !== undefined ? usage.estimated_cost : null,
                    meta: { toolMode: !!(opts.tools && opts.tools.length), totalTokens: usage.total_tokens || null }
                });
                try { data._model_used = model; } catch (e) {}
                return callback(null, data);
            }
            self._logModelCall({
                phone: opts.phone || null,
                chatId: opts.chatId || null,
                capability: 'chat',
                modelId: model,
                plan: plan,
                attemptIndex: i,
                success: false,
                latencyMs: Date.now() - startedAt,
                errorCode: self._errorCode(err),
                errorMessage: err && err.message ? err.message : 'unknown',
                meta: { toolMode: !!(opts.tools && opts.tools.length) }
            });
            console.warn('[DeepInfra] Chat model failed:', model, '-', err && err.message ? err.message : 'unknown');
            tryCandidate(i + 1);
        });
    };

    tryCandidate(0);
};

// ─── Vision (multimodal) ──────────────────────────────────────────────────────

TassDeepInfra.prototype.vision = function(imageBase64, mimeType, userPrompt, systemPrompt, opts, callback) {
    var self = this;
    if (typeof systemPrompt === 'function') {
        callback = systemPrompt;
        systemPrompt = null;
        opts = {};
    } else if (typeof opts === 'function') {
        callback = opts;
        opts = {};
    }
    opts = opts || {};
    var plan = opts.plan || 'free';
    var modelPolicy = MODULE('modelpolicy');
    var candidates = (modelPolicy && typeof modelPolicy.getCandidates === 'function')
        ? modelPolicy.getCandidates('vision', plan, {})
        : [CONF.deepinfra_vision_model || 'Qwen/Qwen3-VL-235B-A22B-Instruct'];
    if (!candidates || !candidates.length) {
        candidates = [CONF.deepinfra_vision_model || 'Qwen/Qwen3-VL-235B-A22B-Instruct'];
    }

    var messages = [];
    if (systemPrompt) messages.push({ role: 'system', content: systemPrompt });

    messages.push({
        role   : 'user',
        content: [
            {
                type     : 'image_url',
                image_url: { url: 'data:' + mimeType + ';base64,' + imageBase64 }
            },
            { type: 'text', text: userPrompt || 'Describe this image in detail.' }
        ]
    });

    var tryCandidate = function(i, lastErr) {
        if (i >= candidates.length) {
            return callback(lastErr || new Error('All vision model candidates failed'));
        }

        var visionModel = candidates[i];
        var startedAt = Date.now();
        REQUEST({
            url    : self._base() + '/chat/completions',
            method : 'POST',
            headers: self._headers(),
            body   : JSON.stringify({
                model     : visionModel,
                messages  : messages,
                max_tokens: 1024
            })
        }, function(err, res, body) {
            if (err) {
                self._logModelCall({
                    phone: opts.phone || null,
                    chatId: opts.chatId || null,
                    capability: 'vision',
                    modelId: visionModel,
                    plan: plan,
                    attemptIndex: i,
                    success: false,
                    latencyMs: Date.now() - startedAt,
                    errorCode: self._errorCode(err),
                    errorMessage: err.message || 'unknown'
                });
                return tryCandidate(i + 1, err);
            }
            var data = self._parseJSONBody(self._extractResponsePayload(res, body));
            if (!data) {
                var e0 = new Error('Invalid vision response');
                self._logModelCall({
                    phone: opts.phone || null,
                    chatId: opts.chatId || null,
                    capability: 'vision',
                    modelId: visionModel,
                    plan: plan,
                    attemptIndex: i,
                    success: false,
                    latencyMs: Date.now() - startedAt,
                    errorCode: self._errorCode(e0),
                    errorMessage: e0.message
                });
                return tryCandidate(i + 1, e0);
            }
            if (data.error) {
                var e1 = new Error(data.error.message || 'Vision API error');
                self._logModelCall({
                    phone: opts.phone || null,
                    chatId: opts.chatId || null,
                    capability: 'vision',
                    modelId: visionModel,
                    plan: plan,
                    attemptIndex: i,
                    success: false,
                    latencyMs: Date.now() - startedAt,
                    errorCode: self._errorCode(e1),
                    errorMessage: e1.message
                });
                return tryCandidate(i + 1, e1);
            }
            var status = parseInt(res && (res.status || res.statusCode) || '0', 10) || 0;
            if (status >= 400) {
                var e2 = new Error('Vision API error (HTTP ' + status + ')');
                self._logModelCall({
                    phone: opts.phone || null,
                    chatId: opts.chatId || null,
                    capability: 'vision',
                    modelId: visionModel,
                    plan: plan,
                    attemptIndex: i,
                    success: false,
                    latencyMs: Date.now() - startedAt,
                    errorCode: self._errorCode(e2),
                    errorMessage: e2.message
                });
                return tryCandidate(i + 1, e2);
            }
            var content = data.choices && data.choices[0] && data.choices[0].message
                ? data.choices[0].message.content
                : '';
            if (!content || !String(content).trim()) {
                var e3 = new Error('Vision empty content');
                self._logModelCall({
                    phone: opts.phone || null,
                    chatId: opts.chatId || null,
                    capability: 'vision',
                    modelId: visionModel,
                    plan: plan,
                    attemptIndex: i,
                    success: false,
                    latencyMs: Date.now() - startedAt,
                    errorCode: 'BAD_RESPONSE',
                    errorMessage: e3.message
                });
                return tryCandidate(i + 1, e3);
            }
            self._logModelCall({
                phone: opts.phone || null,
                chatId: opts.chatId || null,
                capability: 'vision',
                modelId: visionModel,
                plan: plan,
                attemptIndex: i,
                success: true,
                latencyMs: Date.now() - startedAt,
                estimatedCostUsd: data.usage && data.usage.estimated_cost !== undefined ? data.usage.estimated_cost : null
            });
            callback(null, content);
        });
    };

    tryCandidate(0, null);
};

TassDeepInfra.prototype.ocr = function(imageBase64, mimeType, lang, opts, callback) {
    var self = this;
    if (typeof opts === 'function') {
        callback = opts;
        opts = {};
    }
    opts = opts || {};
    var modelPolicy = MODULE('modelpolicy');
    var candidates = (modelPolicy && typeof modelPolicy.getCandidates === 'function')
        ? modelPolicy.getCandidates('ocr', opts.plan || 'free', {})
        : ['PaddlePaddle/PaddleOCR-VL-0.9B', CONF.deepinfra_vision_model || 'Qwen/Qwen3-VL-235B-A22B-Instruct'];
    if (!candidates || !candidates.length) {
        candidates = ['PaddlePaddle/PaddleOCR-VL-0.9B', CONF.deepinfra_vision_model || 'Qwen/Qwen3-VL-235B-A22B-Instruct'];
    }

    var prompt = lang === 'en'
        ? 'Extract all readable text exactly from this image. Keep line breaks when possible and keep original language.'
        : 'Extrais exactement tout le texte lisible de cette image. Garde les retours ligne si possible et la langue originale.';

    var tryCandidate = function(i) {
        if (i >= candidates.length) {
            // Final fallback to existing vision path.
            return self.vision(imageBase64, mimeType, prompt, null, opts, callback);
        }
        var model = candidates[i];
        var startedAt = Date.now();
        REQUEST({
            url    : self._base() + '/chat/completions',
            method : 'POST',
            headers: self._headers(),
            body   : JSON.stringify({
                model: model,
                max_tokens: 2048,
                messages: [{
                    role: 'user',
                    content: [
                        { type: 'image_url', image_url: { url: 'data:' + (mimeType || 'image/png') + ';base64,' + imageBase64 } },
                        { type: 'text', text: prompt }
                    ]
                }]
            })
        }, function(err, res, body) {
            if (err) {
                self._logModelCall({
                    phone: opts.phone || null,
                    chatId: opts.chatId || null,
                    capability: 'ocr',
                    modelId: model,
                    plan: opts.plan || 'free',
                    attemptIndex: i,
                    success: false,
                    latencyMs: Date.now() - startedAt,
                    errorCode: self._errorCode(err),
                    errorMessage: err.message || 'unknown'
                });
                console.warn('[DeepInfra] OCR model failed:', model, '-', err.message);
                return tryCandidate(i + 1);
            }
            var data = self._parseJSONBody(self._extractResponsePayload(res, body));
            var status = parseInt(res && (res.status || res.statusCode) || '0', 10) || 0;
            if (!data || status >= 400 || data.error) {
                var msg = data && data.error ? (data.error.message || data.error) : ('HTTP ' + status);
                self._logModelCall({
                    phone: opts.phone || null,
                    chatId: opts.chatId || null,
                    capability: 'ocr',
                    modelId: model,
                    plan: opts.plan || 'free',
                    attemptIndex: i,
                    success: false,
                    latencyMs: Date.now() - startedAt,
                    errorCode: self._errorCode(new Error(msg)),
                    errorMessage: msg
                });
                console.warn('[DeepInfra] OCR model failed:', model, '-', msg);
                return tryCandidate(i + 1);
            }
            var content = data.choices && data.choices[0] && data.choices[0].message
                ? data.choices[0].message.content
                : '';
            if (!content || !String(content).trim()) {
                self._logModelCall({
                    phone: opts.phone || null,
                    chatId: opts.chatId || null,
                    capability: 'ocr',
                    modelId: model,
                    plan: opts.plan || 'free',
                    attemptIndex: i,
                    success: false,
                    latencyMs: Date.now() - startedAt,
                    errorCode: 'BAD_RESPONSE',
                    errorMessage: 'empty content'
                });
                console.warn('[DeepInfra] OCR model failed:', model, '- empty content');
                return tryCandidate(i + 1);
            }
            self._logModelCall({
                phone: opts.phone || null,
                chatId: opts.chatId || null,
                capability: 'ocr',
                modelId: model,
                plan: opts.plan || 'free',
                attemptIndex: i,
                success: true,
                latencyMs: Date.now() - startedAt,
                estimatedCostUsd: data.usage && data.usage.estimated_cost !== undefined ? data.usage.estimated_cost : null
            });
            callback(null, content);
        });
    };

    tryCandidate(0);
};

// ─── ASR (Speech-to-Text) ─────────────────────────────────────────────────────

/*
    DeepInfra Whisper uses multipart form data.
    audioBuffer: Buffer of audio data
    audioFormat: 'ogg', 'mp3', 'wav', etc.
*/
TassDeepInfra.prototype.transcribe = function(audioBuffer, audioFormat, opts, callback) {
    var self = this;
    if (typeof opts === 'function') {
        callback = opts;
        opts = {};
    }
    opts = opts || {};

    var modelPolicy = MODULE('modelpolicy');
    var candidates = (modelPolicy && typeof modelPolicy.getCandidates === 'function')
        ? modelPolicy.getCandidates('asr', opts.plan || 'free', {})
        : [CONF.deepinfra_asr_model || 'openai/whisper-large-v3'];
    if (!candidates || !candidates.length) {
        candidates = [CONF.deepinfra_asr_model || 'openai/whisper-large-v3'];
    }

    var runWithModel = function(model, done) {
        // Build multipart form manually for Total.js REQUEST
        var FormData = require('form-data');
        var form = new FormData();
        form.append('audio', audioBuffer, {
            filename   : 'audio.' + (audioFormat || 'ogg'),
            contentType: 'audio/' + (audioFormat || 'ogg')
        });
        form.append('model', model);

        var formHeaders = form.getHeaders();
        var headers = {
            'Authorization': 'Bearer ' + self._key()
        };

        // Merge form headers
        Object.keys(formHeaders).forEach(function(k) {
            headers[k] = formHeaders[k];
        });

        // Total.js REQUEST doesn't handle form-data streams well for binary, use node http directly
        var https = require('https');
        var url   = require('url');
        var endpoint = 'https://api.deepinfra.com/v1/openai/audio/transcriptions';
        var parsed = url.parse(endpoint);

        var options = {
            hostname: parsed.hostname,
            path    : parsed.path,
            method  : 'POST',
            headers : headers
        };

        var req = https.request(options, function(res) {
            var data = '';
            res.on('data', function(chunk) { data += chunk; });
            res.on('end', function() {
                try {
                    var json = JSON.parse(data);
                    if (json.error) return done(new Error(json.error.message));
                    done(null, json.text || '');
                } catch(e) {
                    done(new Error('Invalid ASR response'));
                }
            });
        });

        req.on('error', done);
        form.pipe(req);
    };

    var tryCandidate = function(i) {
        if (i >= candidates.length) return callback(new Error('All ASR model candidates failed'));
        var model = candidates[i];
        var startedAt = Date.now();
        runWithModel(model, function(err, text) {
            if (!err) {
                self._logModelCall({
                    phone: opts.phone || null,
                    chatId: opts.chatId || null,
                    capability: 'asr',
                    modelId: model,
                    plan: opts.plan || 'free',
                    attemptIndex: i,
                    success: true,
                    latencyMs: Date.now() - startedAt
                });
                return callback(null, text);
            }
            self._logModelCall({
                phone: opts.phone || null,
                chatId: opts.chatId || null,
                capability: 'asr',
                modelId: model,
                plan: opts.plan || 'free',
                attemptIndex: i,
                success: false,
                latencyMs: Date.now() - startedAt,
                errorCode: self._errorCode(err),
                errorMessage: err && err.message ? err.message : 'unknown'
            });
            console.warn('[DeepInfra] ASR model failed:', model, '-', err && err.message ? err.message : 'unknown');
            tryCandidate(i + 1);
        });
    };

    tryCandidate(0);
};

// ─── TTS (Text-to-Speech) ─────────────────────────────────────────────────────

TassDeepInfra.prototype.synthesize = function(text, lang, opts, callback) {
    var self = this;
    if (typeof opts === 'function') {
        callback = opts;
        opts = {};
    }
    opts = opts || {};
    var modelPolicy = MODULE('modelpolicy');
    var candidates = (modelPolicy && typeof modelPolicy.getCandidates === 'function')
        ? modelPolicy.getCandidates('tts', opts.plan || 'free', {})
        : [CONF.deepinfra_tts_model || 'hexgrad/Kokoro-82M'];
    if (!candidates || !candidates.length) {
        candidates = [CONF.deepinfra_tts_model || 'hexgrad/Kokoro-82M'];
    }

    // DeepInfra TTS (OpenAI-compatible endpoint)
    var voice = lang === 'en' ? 'af_sky' : 'af_nicole'; // Kokoro voice IDs

    var tryCandidate = function(i) {
        if (i >= candidates.length) return callback(new Error('All TTS model candidates failed'));
        var ttsModel = candidates[i];
        var startedAt = Date.now();

        REQUEST({
            url    : self._base() + '/audio/speech',
            method : 'POST',
            headers: Object.assign({ 'Accept': 'audio/mpeg' }, self._headers()),
            body   : JSON.stringify({
                model : ttsModel,
                input : text,
                voice : voice,
                response_format: 'mp3'
            }),
            encoding: 'binary'
        }, function(err, res, body) {
            if (err) {
                self._logModelCall({
                    phone: opts.phone || null,
                    chatId: opts.chatId || null,
                    capability: 'tts',
                    modelId: ttsModel,
                    plan: opts.plan || 'free',
                    attemptIndex: i,
                    success: false,
                    latencyMs: Date.now() - startedAt,
                    errorCode: self._errorCode(err),
                    errorMessage: err.message || 'unknown'
                });
                console.warn('[DeepInfra] TTS model failed:', ttsModel, '-', err.message);
                return tryCandidate(i + 1);
            }
            var status = parseInt(res && (res.status || res.statusCode) || '0', 10) || 0;
            var payload = self._extractResponsePayload(res, body);
            if (status >= 400) {
                var parsed = self._parseJSONBody(payload);
                var msg = parsed && parsed.error ? (parsed.error.message || parsed.error) : ('TTS HTTP ' + status);
                self._logModelCall({
                    phone: opts.phone || null,
                    chatId: opts.chatId || null,
                    capability: 'tts',
                    modelId: ttsModel,
                    plan: opts.plan || 'free',
                    attemptIndex: i,
                    success: false,
                    latencyMs: Date.now() - startedAt,
                    errorCode: self._errorCode(new Error(msg)),
                    errorMessage: msg
                });
                console.warn('[DeepInfra] TTS model failed:', ttsModel, '-', msg);
                return tryCandidate(i + 1);
            }

            if (payload === undefined || payload === null || payload === '') {
                self._logModelCall({
                    phone: opts.phone || null,
                    chatId: opts.chatId || null,
                    capability: 'tts',
                    modelId: ttsModel,
                    plan: opts.plan || 'free',
                    attemptIndex: i,
                    success: false,
                    latencyMs: Date.now() - startedAt,
                    errorCode: 'BAD_RESPONSE',
                    errorMessage: 'Empty TTS audio payload'
                });
                console.warn('[DeepInfra] TTS model failed:', ttsModel, '- Empty TTS audio payload');
                return tryCandidate(i + 1);
            }
            self._logModelCall({
                phone: opts.phone || null,
                chatId: opts.chatId || null,
                capability: 'tts',
                modelId: ttsModel,
                plan: opts.plan || 'free',
                attemptIndex: i,
                success: true,
                latencyMs: Date.now() - startedAt
            });
            callback(null, payload, 'mp3');
        });
    };

    tryCandidate(0);
};

// ─── Image Generation ─────────────────────────────────────────────────────────

TassDeepInfra.prototype.generateImage = function(prompt, opts, callback) {
    var self = this;
    if (typeof opts === 'function') {
        callback = opts;
        opts = {};
    }
    opts = opts || {};
    var modelPolicy = MODULE('modelpolicy');
    var candidates = (modelPolicy && typeof modelPolicy.getCandidates === 'function')
        ? modelPolicy.getCandidates('image_gen', opts.plan || 'free', {})
        : [CONF.deepinfra_image_model || 'black-forest-labs/FLUX-1-schnell'];
    if (!candidates || !candidates.length) {
        candidates = [CONF.deepinfra_image_model || 'black-forest-labs/FLUX-1-schnell'];
    }

    var tryCandidate = function(i) {
        if (i >= candidates.length) return callback(new Error('All image model candidates failed'));
        var imageModel = candidates[i];
        var startedAt = Date.now();
        REQUEST({
            url    : 'https://api.deepinfra.com/v1/inference/' + imageModel,
            method : 'POST',
            headers: {
                'Authorization': 'Bearer ' + self._key(),
                'Content-Type' : 'application/json'
            },
            body   : JSON.stringify({
                prompt         : prompt,
                num_outputs    : 1,
                output_format  : 'webp',
                width          : 1024,
                height         : 1024
            })
        }, function(err, res, body) {
            if (err) {
                self._logModelCall({
                    phone: opts.phone || null,
                    chatId: opts.chatId || null,
                    capability: 'image_gen',
                    modelId: imageModel,
                    plan: opts.plan || 'free',
                    attemptIndex: i,
                    success: false,
                    latencyMs: Date.now() - startedAt,
                    errorCode: self._errorCode(err),
                    errorMessage: err.message || 'unknown'
                });
                console.warn('[DeepInfra] Image model failed:', imageModel, '-', err.message);
                return tryCandidate(i + 1);
            }
            var data = self._parseJSONBody(self._extractResponsePayload(res, body));
            if (!data || data.error) {
                var msg = data && data.error
                    ? (typeof data.error === 'string' ? data.error : (data.error.message || 'Image generation error'))
                    : 'Invalid image generation response';
                self._logModelCall({
                    phone: opts.phone || null,
                    chatId: opts.chatId || null,
                    capability: 'image_gen',
                    modelId: imageModel,
                    plan: opts.plan || 'free',
                    attemptIndex: i,
                    success: false,
                    latencyMs: Date.now() - startedAt,
                    errorCode: self._errorCode(new Error(msg)),
                    errorMessage: msg
                });
                console.warn('[DeepInfra] Image model failed:', imageModel, '-', msg);
                return tryCandidate(i + 1);
            }
            var images = data.images || data.output || [];
            if (!images.length) {
                self._logModelCall({
                    phone: opts.phone || null,
                    chatId: opts.chatId || null,
                    capability: 'image_gen',
                    modelId: imageModel,
                    plan: opts.plan || 'free',
                    attemptIndex: i,
                    success: false,
                    latencyMs: Date.now() - startedAt,
                    errorCode: 'BAD_RESPONSE',
                    errorMessage: 'No image returned'
                });
                console.warn('[DeepInfra] Image model failed:', imageModel, '- No image returned');
                return tryCandidate(i + 1);
            }
            self._logModelCall({
                phone: opts.phone || null,
                chatId: opts.chatId || null,
                capability: 'image_gen',
                modelId: imageModel,
                plan: opts.plan || 'free',
                attemptIndex: i,
                success: true,
                latencyMs: Date.now() - startedAt
            });
            callback(null, images[0]); // URL or base64
        });
    };

    tryCandidate(0);
};

// ─── Extract text summary from model ─────────────────────────────────────────

TassDeepInfra.prototype.extractText = function(content, task, systemPrompt, opts, callback) {
    if (typeof opts === 'function') {
        callback = opts;
        opts = {};
    }
    opts = opts || {};
    this.chat({
        systemPrompt: systemPrompt,
        messages    : [{ role: 'user', content: task + '\n\n' + content }],
        maxTokens   : 2048,
        plan        : opts.plan || 'free'
    }, function(err, data) {
        if (err) return callback(err);
        var content = data.choices && data.choices[0] && data.choices[0].message
            ? data.choices[0].message.content
            : '';
        callback(null, content);
    });
};

var instance = new TassDeepInfra();
module.exports = instance;
