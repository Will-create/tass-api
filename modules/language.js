'use strict';

// modules/language.js
// Lightweight language detector — French vs English
// Falls back to stored preference, then default (French)

function TassLanguageDetector() {}

// Common French words / patterns
var FR_PATTERNS = [
    /\b(je|tu|il|elle|nous|vous|ils|elles)\b/i,
    /\b(est|sont|avez|avoir|être|faire|aller|vouloir|pouvoir|savoir)\b/i,
    /\b(le|la|les|un|une|des|du|de|au|aux)\b/i,
    /\b(que|qui|quoi|comment|pourquoi|quand|où)\b/i,
    /\b(bonjour|bonsoir|merci|s'il vous plaît|oui|non)\b/i,
    /\b(avec|pour|dans|sur|sous|par|entre|chez)\b/i,
    /[àâäéèêëîïôùûüç]/i
];

// Common English words / patterns
var EN_PATTERNS = [
    /\b(i|you|he|she|we|they|it)\b/i,
    /\b(is|are|was|were|have|has|had|will|would|can|could|should)\b/i,
    /\b(the|a|an|this|that|these|those)\b/i,
    /\b(what|how|why|when|where|who|which)\b/i,
    /\b(hello|hi|thanks|please|yes|no|okay|ok)\b/i,
    /\b(with|for|in|on|at|by|from|about|into)\b/i
];

TassLanguageDetector.prototype.detect = function(text) {
    if (!text || text.length < 3) return null;

    var clean = text.toLowerCase();
    var frScore = 0;
    var enScore = 0;

    for (var i = 0; i < FR_PATTERNS.length; i++) {
        var matches = clean.match(FR_PATTERNS[i]);
        if (matches) frScore += matches.length;
    }

    for (var j = 0; j < EN_PATTERNS.length; j++) {
        var matchesEn = clean.match(EN_PATTERNS[j]);
        if (matchesEn) enScore += matchesEn.length;
    }

    // Need a clear majority to make a determination
    if (frScore === 0 && enScore === 0) return null;

    var total = frScore + enScore;
    var frRatio = frScore / total;

    if (frRatio > 0.6) return 'fr';
    if (frRatio < 0.4) return 'en';

    return null; // ambiguous
};

/*
    Resolves effective language for a message.
    Priority: detected from text > stored preference > default (fr)
*/
TassLanguageDetector.prototype.resolve = function(text, storedLang, callback) {
    var detected = this.detect(text);
    if (detected) return callback(null, detected);
    return callback(null, storedLang || 'fr');
};

var instance = new TassLanguageDetector();
module.exports = instance;
