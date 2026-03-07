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
    return CONF.deepinfra_model || 'meta-llama/Meta-Llama-3.3-70B-Instruct';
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
            setTimeout(run, 1000 * attempt);
        });
    };
    run();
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
            // Strip internal timestamp field
            messages.push({ role: m.role, content: m.content });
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
        REQUEST({
            url    : self._base() + '/chat/completions',
            method : 'POST',
            headers: self._headers(),
            body   : JSON.stringify(payload)
        }, function(err, res, body) {
            if (err) return cb(err);
            try {
                var data = JSON.parse(body);
                if (data.error) return cb(new Error(data.error.message || 'DeepInfra error'));
                cb(null, data);
            } catch(e) {
                cb(new Error('Invalid JSON from DeepInfra chat'));
            }
        });
    }, 2, callback);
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
        try {
            var data = JSON.parse(body);
            if (data.error) return callback(new Error(data.error.message));
            var content = data.choices && data.choices[0] && data.choices[0].message
                ? data.choices[0].message.content
                : '';
            callback(null, content);
        } catch(e) {
            callback(new Error('Invalid vision response'));
        }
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
        // body should be binary audio
        callback(null, body, 'mp3');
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
        try {
            var data = JSON.parse(body);
            if (data.error) return callback(new Error(data.error));
            var images = data.images || data.output || [];
            if (!images.length) return callback(new Error('No image returned'));
            callback(null, images[0]); // URL or base64
        } catch(e) {
            callback(new Error('Invalid image generation response'));
        }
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
