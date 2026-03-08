'use strict';

// modules/modelpolicy.js
// Centralized model selection policy with free/pro tiering and fallback chains.

function TassModelPolicy() {}

TassModelPolicy.prototype._bool = function(v, fallback) {
    if (v === undefined || v === null || v === '') return fallback;
    if (v === true || v === 1) return true;
    if (v === false || v === 0) return false;
    var s = String(v).toLowerCase().trim();
    if (s === 'true' || s === '1' || s === 'yes' || s === 'on') return true;
    if (s === 'false' || s === '0' || s === 'no' || s === 'off') return false;
    return fallback;
};

TassModelPolicy.prototype.enabled = function() {
    return this._bool(CONF.model_policy_enabled, true);
};

TassModelPolicy.prototype.preferToolModels = function() {
    return this._bool(CONF.model_policy_prefer_tool_models, true);
};

TassModelPolicy.prototype._csv = function(v) {
    if (!v) return [];
    var s = String(v);
    var out = [];
    s.split(',').forEach(function(x) {
        var z = String(x || '').trim();
        if (z) out.push(z);
    });
    return out;
};

TassModelPolicy.prototype._unique = function(arr) {
    var seen = {};
    var out = [];
    (arr || []).forEach(function(x) {
        var k = String(x || '').trim();
        if (!k || seen[k]) return;
        seen[k] = 1;
        out.push(k);
    });
    return out;
};

TassModelPolicy.prototype._chatFree = function() {
    var configured = this._csv(CONF.model_policy_chat_free_models);
    if (configured.length) return configured;
    return [
        'Qwen/Qwen3-235B-A22B-Instruct-2507',
        'zai-org/GLM-4.7-Flash',
        CONF.deepinfra_model || 'meta-llama/Meta-Llama-3-8B-Instruct'
    ];
};

TassModelPolicy.prototype._chatPro = function() {
    var configured = this._csv(CONF.model_policy_chat_pro_models);
    if (configured.length) return configured;
    return [
        'Qwen/Qwen3-Max-Thinking',
        'MiniMaxAI/MiniMax-M2.5',
        'moonshotai/Kimi-K2.5',
        'zai-org/GLM-4.7-Flash',
        CONF.deepinfra_model || 'meta-llama/Meta-Llama-3-8B-Instruct'
    ];
};

TassModelPolicy.prototype._asrFree = function() {
    var configured = this._csv(CONF.model_policy_asr_free_models);
    if (configured.length) return configured;
    return ['openai/whisper-large-v3-turbo', CONF.deepinfra_asr_model || 'openai/whisper-large-v3'];
};

TassModelPolicy.prototype._asrPro = function() {
    var configured = this._csv(CONF.model_policy_asr_pro_models);
    if (configured.length) return configured;
    return [CONF.deepinfra_asr_model || 'openai/whisper-large-v3', 'openai/whisper-large-v3-turbo'];
};

TassModelPolicy.prototype._ttsFree = function() {
    var configured = this._csv(CONF.model_policy_tts_free_models);
    if (configured.length) return configured;
    return ['ResembleAI/chatterbox-turbo', CONF.deepinfra_tts_model || 'hexgrad/Kokoro-82M'];
};

TassModelPolicy.prototype._ttsPro = function() {
    var configured = this._csv(CONF.model_policy_tts_pro_models);
    if (configured.length) return configured;
    return ['Zyphra/Zonos-v0.1-hybrid', 'ResembleAI/chatterbox-turbo', CONF.deepinfra_tts_model || 'hexgrad/Kokoro-82M'];
};

TassModelPolicy.prototype._imageGenFree = function() {
    var configured = this._csv(CONF.model_policy_image_free_models);
    if (configured.length) return configured;
    return ['black-forest-labs/FLUX-2-klein-4b', CONF.deepinfra_image_model || 'black-forest-labs/FLUX-1-schnell'];
};

TassModelPolicy.prototype._imageGenPro = function() {
    var configured = this._csv(CONF.model_policy_image_pro_models);
    if (configured.length) return configured;
    return ['black-forest-labs/FLUX-2-klein-9b', 'black-forest-labs/FLUX-2-klein-4b', CONF.deepinfra_image_model || 'black-forest-labs/FLUX-1-schnell'];
};

TassModelPolicy.prototype._visionFree = function() {
    var configured = this._csv(CONF.model_policy_vision_free_models);
    if (configured.length) return configured;
    return ['Qwen/Qwen3-VL-235B-A22B-Instruct', 'PaddlePaddle/PaddleOCR-VL-0.9B'];
};

TassModelPolicy.prototype._visionPro = function() {
    var configured = this._csv(CONF.model_policy_vision_pro_models);
    if (configured.length) return configured;
    return ['Qwen/Qwen3-VL-235B-A22B-Instruct', 'PaddlePaddle/PaddleOCR-VL-0.9B'];
};

TassModelPolicy.prototype._ocrFree = function() {
    var configured = this._csv(CONF.model_policy_ocr_free_models);
    if (configured.length) return configured;
    return ['PaddlePaddle/PaddleOCR-VL-0.9B', CONF.deepinfra_vision_model || 'Qwen/Qwen3-VL-235B-A22B-Instruct'];
};

TassModelPolicy.prototype._ocrPro = function() {
    var configured = this._csv(CONF.model_policy_ocr_pro_models);
    if (configured.length) return configured;
    return ['PaddlePaddle/PaddleOCR-VL-0.9B', CONF.deepinfra_vision_model || 'Qwen/Qwen3-VL-235B-A22B-Instruct'];
};

TassModelPolicy.prototype.getCandidates = function(capability, plan, opts) {
    opts = opts || {};
    var cap = String(capability || 'chat').toLowerCase();
    var tier = String(plan || 'free').toLowerCase() === 'pro' ? 'pro' : 'free';

    if (!this.enabled()) {
        return [CONF.deepinfra_model || 'meta-llama/Meta-Llama-3-8B-Instruct'];
    }

    if (cap === 'chat') {
        var base = tier === 'pro' ? this._chatPro() : this._chatFree();
        if (opts.requireTools && this.preferToolModels()) {
            // Keep order from policy; lists should already be tool-capable-first.
            return this._unique(base);
        }
        return this._unique(base);
    }

    if (cap === 'asr') {
        return this._unique(tier === 'pro' ? this._asrPro() : this._asrFree());
    }

    if (cap === 'tts') {
        return this._unique(tier === 'pro' ? this._ttsPro() : this._ttsFree());
    }

    if (cap === 'image_gen') {
        return this._unique(tier === 'pro' ? this._imageGenPro() : this._imageGenFree());
    }

    if (cap === 'vision') {
        return this._unique(tier === 'pro' ? this._visionPro() : this._visionFree());
    }

    if (cap === 'ocr') {
        return this._unique(tier === 'pro' ? this._ocrPro() : this._ocrFree());
    }

    // Fallback for non-chat capabilities in this phase.
    return [CONF.deepinfra_model || 'meta-llama/Meta-Llama-3-8B-Instruct'];
};

var instance = new TassModelPolicy();
module.exports = instance;
