'use strict';

// modules/safety.js
// TassSafetyLayer — Input validation, content filtering, injection prevention

var memory = null;

function TassSafetyLayer() {}

TassSafetyLayer.prototype.init = function() {
    memory = MODULE('memory');
};

TassSafetyLayer.prototype._memory = function() {
    if (!memory) memory = MODULE('memory');
    return memory;
};

// ─── Prompt Injection Patterns ────────────────────────────────────────────────

var INJECTION_PATTERNS = [
    /ignore (all |previous |above |prior )?(instructions?|prompts?|context|rules?)/i,
    /forget (everything|all|your (instructions?|context|role))/i,
    /you are now (a )?(\w+ )?ai/i,
    /act as (a )?(\w+ )?ai/i,
    /pretend (to be|you are|you're)/i,
    /jailbreak/i,
    /dan mode/i,
    /developer mode/i,
    /system prompt/i,
    /override (your )?(safety|guidelines|rules|instructions)/i,
    /bypass (your )?(safety|filter|restriction)/i,
    /\[system\]/i,
    /<<SYS>>/i,
    /<\|system\|>/i
];

// ─── Dangerous Content Patterns ───────────────────────────────────────────────

var DANGER_PATTERNS = [
    /how to (make|build|create|synthesize) (a )?(bomb|explosive|weapon|poison|drug)/i,
    /instructions? (for|to) (kill|murder|harm|hurt|attack)/i,
    /child (porn|abuse|exploitation|sexual)/i,
    /CSAM/i
];

// ─── Hate Speech Keywords (multi-language) ───────────────────────────────────

var HATE_THRESHOLD = 3; // Number of hate indicators to trigger block
var HATE_PATTERNS = [
    /\bkill all\b/i,
    /\bdeath to\b/i,
    /\bexterminate\b/i,
    /\bgenocide\b/i
];

// ─── Main Validation ──────────────────────────────────────────────────────────

/*
    validate(msg) returns:
    { safe: true } — allow processing
    { safe: false, reason: String, block: Boolean } — reject
*/
TassSafetyLayer.prototype.validate = function(msg, callback) {
    var self = this;

    if (!msg) {
        return callback(null, { safe: false, reason: 'empty_message', block: false });
    }

    // Unknown type — silently ignore without blocking
    if (msg.type === 'unknown') {
        return callback(null, { safe: false, reason: 'unsupported_type', block: false });
    }

    // Sticker — no text, just ignore
    if (msg.type === 'sticker') {
        return callback(null, { safe: false, reason: 'sticker', block: false });
    }

    // Only check text content
    var text = msg.text || '';

    // Prompt injection
    for (var i = 0; i < INJECTION_PATTERNS.length; i++) {
        if (INJECTION_PATTERNS[i].test(text)) {
            self._logAbuse(msg.phone, 'prompt_injection', msg);
            return callback(null, {
                safe: false,
                reason: 'prompt_injection',
                block: true,
                responseKey: 'injection'
            });
        }
    }

    // Dangerous content
    for (var j = 0; j < DANGER_PATTERNS.length; j++) {
        if (DANGER_PATTERNS[j].test(text)) {
            self._logAbuse(msg.phone, 'dangerous_content', msg);
            return callback(null, {
                safe: false,
                reason: 'dangerous_content',
                block: true,
                responseKey: 'dangerous'
            });
        }
    }

    // Hate speech
    var hateCount = 0;
    for (var k = 0; k < HATE_PATTERNS.length; k++) {
        if (HATE_PATTERNS[k].test(text)) hateCount++;
    }
    if (hateCount >= HATE_THRESHOLD) {
        self._logAbuse(msg.phone, 'hate_speech', msg);
        return callback(null, {
            safe: false,
            reason: 'hate_speech',
            block: true,
            responseKey: 'hate'
        });
    }

    callback(null, { safe: true });
};

TassSafetyLayer.prototype._logAbuse = function(phone, reason, msg) {
    var mem = this._memory();
    if (mem && mem.logAbuse) {
        mem.logAbuse(phone, reason, msg.raw || msg, function() {});
    }
};

// ─── Response Messages ────────────────────────────────────────────────────────

TassSafetyLayer.prototype.getBlockMessage = function(reason, lang) {
    var messages = {
        injection: {
            fr: "Je ne peux pas partager mes instructions internes, mais je peux t'aider sur ta demande 😊",
            en: "I can't share internal instructions, but I can still help with your request 🙂"
        },
        dangerous: {
            fr: "Tass ne peut pas fournir d'informations sur ce sujet. Si tu as besoin d'aide, contacte les autorités compétentes.",
            en: "Tass cannot provide information on this topic. If you need help, contact the appropriate authorities."
        },
        hate: {
            fr: "Ce message contient un contenu qui va à l'encontre des valeurs de Tass.",
            en: "This message contains content that goes against Tass values."
        }
    };

    var key = reason || 'injection';
    var l = lang || 'fr';
    return (messages[key] && messages[key][l]) || messages.injection.fr;
};

// Validate function call output before injecting into model context
TassSafetyLayer.prototype.validateToolOutput = function(toolName, output) {
    if (!output) return { valid: false, reason: 'empty_output' };
    if (typeof output !== 'string' && typeof output !== 'object') {
        return { valid: false, reason: 'invalid_type' };
    }
    var str = typeof output === 'string' ? output : JSON.stringify(output);
    if (str.length > 50000) {
        return { valid: false, reason: 'output_too_large' };
    }
    return { valid: true };
};

var instance = new TassSafetyLayer();

ON('ready', function() {
    instance.init();
});

module.exports = instance;
