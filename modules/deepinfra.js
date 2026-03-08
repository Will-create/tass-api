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

    var payload = {
        model       : self._model(),
        messages    : messages,
        temperature : opts.temperature || 0.7,
        max_tokens  : opts.maxTokens || 1024,
        stream      : false
    };

    if (opts.tools && opts.tools.length) {
        payload.tools       = opts.tools;
        payload.tool_choice = opts.toolChoice || 'auto';
    }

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
    }, 4, callback);
};

// ─── Vision (multimodal) ──────────────────────────────────────────────────────

TassDeepInfra.prototype.vision = function(imageBase64, mimeType, userPrompt, systemPrompt, callback) {
    var self = this;
    var visionModel = CONF.deepinfra_vision_model || 'openbmb/MiniCPM-V-2_6';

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
        if (err) return callback(err);
        var data = self._parseJSONBody(self._extractResponsePayload(res, body));
        if (!data) return callback(new Error('Invalid vision response'));
        if (data.error) return callback(new Error(data.error.message || 'Vision API error'));
        var content = data.choices && data.choices[0] && data.choices[0].message
            ? data.choices[0].message.content
            : '';
        callback(null, content);
    });
};

// ─── ASR (Speech-to-Text) ─────────────────────────────────────────────────────

/*
    DeepInfra Whisper uses multipart form data.
    audioBuffer: Buffer of audio data
    audioFormat: 'ogg', 'mp3', 'wav', etc.
*/
TassDeepInfra.prototype.transcribe = function(audioBuffer, audioFormat, callback) {
    var self = this;
    var model = CONF.deepinfra_asr_model || 'openai/whisper-large-v3';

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
                if (json.error) return callback(new Error(json.error.message));
                callback(null, json.text || '');
            } catch(e) {
                callback(new Error('Invalid ASR response'));
            }
        });
    });

    req.on('error', callback);
    form.pipe(req);
};

// ─── TTS (Text-to-Speech) ─────────────────────────────────────────────────────

TassDeepInfra.prototype.synthesize = function(text, lang, callback) {
    var self = this;
    var ttsModel = CONF.deepinfra_tts_model || 'hexgrad/Kokoro-82M';

    // DeepInfra TTS (OpenAI-compatible endpoint)
    var voice = lang === 'en' ? 'af_sky' : 'af_nicole'; // Kokoro voice IDs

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
        if (err) return callback(err);
        var status = parseInt(res && (res.status || res.statusCode) || '0', 10) || 0;
        var payload = self._extractResponsePayload(res, body);
        if (status >= 400) {
            var parsed = self._parseJSONBody(payload);
            var msg = parsed && parsed.error ? (parsed.error.message || parsed.error) : ('TTS HTTP ' + status);
            return callback(new Error(msg));
        }

        if (payload === undefined || payload === null || payload === '') {
            return callback(new Error('Empty TTS audio payload'));
        }
        callback(null, payload, 'mp3');
    });
};

// ─── Image Generation ─────────────────────────────────────────────────────────

TassDeepInfra.prototype.generateImage = function(prompt, callback) {
    var self = this;
    var imageModel = CONF.deepinfra_image_model || 'black-forest-labs/FLUX-1-schnell';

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
        if (err) return callback(err);
        var data = self._parseJSONBody(self._extractResponsePayload(res, body));
        if (!data) return callback(new Error('Invalid image generation response'));
        if (data.error) {
            var msg = typeof data.error === 'string'
                ? data.error
                : (data.error.message || 'Image generation error');
            return callback(new Error(msg));
        }
        var images = data.images || data.output || [];
        if (!images.length) return callback(new Error('No image returned'));
        callback(null, images[0]); // URL or base64
    });
};

// ─── Extract text summary from model ─────────────────────────────────────────

TassDeepInfra.prototype.extractText = function(content, task, systemPrompt, callback) {
    this.chat({
        systemPrompt: systemPrompt,
        messages    : [{ role: 'user', content: task + '\n\n' + content }],
        maxTokens   : 2048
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
