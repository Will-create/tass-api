'use strict';

// modules/document.js
// TassDocumentProcessor — Extracts and analyzes PDF, DOCX, and TXT files

var https = require('https');
var http  = require('http');

function TassDocumentProcessor() {}

TassDocumentProcessor.prototype._downloadBuffer = function(url, callback) {
    var lib = url.startsWith('https') ? https : http;
    var chunks = [];

    lib.get(url, function(res) {
        if (res.statusCode !== 200) {
            return callback(new Error('Document download failed: HTTP ' + res.statusCode));
        }
        res.on('data', function(c) { chunks.push(c); });
        res.on('end', function() { callback(null, Buffer.concat(chunks)); });
        res.on('error', callback);
    }).on('error', callback);
};

// Simple PDF text extractor using raw buffer parsing
// Extracts text streams from PDF without heavy libraries
TassDocumentProcessor.prototype._extractPdfText = function(buffer) {
    var str = buffer.toString('latin1');
    var texts = [];
    var re = /BT[\s\S]*?ET/g;
    var match;

    while ((match = re.exec(str)) !== null) {
        var block = match[0];
        // Extract Tj and TJ operands
        var textRe = /\(([^)]*)\)\s*Tj|\[([^\]]*)\]\s*TJ/g;
        var tm;
        while ((tm = textRe.exec(block)) !== null) {
            var t = tm[1] || tm[2] || '';
            t = t.replace(/\\n/g, '\n').replace(/\\r/g, '').trim();
            if (t.length > 1) texts.push(t);
        }
    }

    var extracted = texts.join(' ').replace(/\s+/g, ' ').trim();
    // If extraction is too sparse, return raw string subset
    if (extracted.length < 50) {
        extracted = str.replace(/[^\x20-\x7E\n]/g, ' ').replace(/\s+/g, ' ').substring(0, 5000);
    }
    return extracted;
};

// Very basic DOCX text extraction (DOCX is a zip with word/document.xml inside)
TassDocumentProcessor.prototype._extractDocxText = function(buffer, callback) {
    try {
        // Try to find the XML content directly in the buffer
        var str  = buffer.toString('utf-8', 0, buffer.length);
        var xmlStart = str.indexOf('<?xml');
        var xmlEnd   = str.lastIndexOf('</w:document>');

        if (xmlStart !== -1 && xmlEnd !== -1) {
            var xml = str.substring(xmlStart, xmlEnd + 13);
            // Strip XML tags
            var text = xml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
            return callback(null, text.substring(0, 20000));
        }

        // Fallback: extract readable ASCII
        var ascii = buffer.toString('utf-8').replace(/[^\x20-\x7E\n]/g, ' ').replace(/\s+/g, ' ');
        callback(null, ascii.substring(0, 10000));
    } catch(e) {
        callback(e);
    }
};

TassDocumentProcessor.prototype.extract = function(mediaUrl, ext, callback) {
    var self = this;

    console.log('[Document] Downloading:', mediaUrl, 'ext:', ext);

    self._downloadBuffer(mediaUrl, function(err, buffer) {
        if (err) return callback(err);

        var fileExt = (ext || '').toLowerCase();

        if (fileExt === 'txt') {
            return callback(null, buffer.toString('utf-8').substring(0, 20000));
        }

        if (fileExt === 'pdf') {
            var text = self._extractPdfText(buffer);
            return callback(null, text.substring(0, 20000));
        }

        if (fileExt === 'docx' || fileExt === 'doc') {
            return self._extractDocxText(buffer, callback);
        }

        // Unknown — try UTF-8 decode
        callback(null, buffer.toString('utf-8').replace(/[^\x20-\x7E\n]/g, ' ').substring(0, 10000));
    });
};

// Extract + summarize via LLM
TassDocumentProcessor.prototype.summarize = function(mediaUrl, ext, userInstruction, lang, systemPrompt, callback) {
    var self = this;
    var ai   = MODULE('deepinfra');

    self.extract(mediaUrl, ext, function(err, text) {
        if (err) return callback(err);
        if (!text || text.trim().length < 10) {
            return callback(null, lang === 'en'
                ? 'Could not extract readable text from this document.'
                : 'Impossible d\'extraire le texte de ce document.');
        }

        var task = userInstruction || (lang === 'en'
            ? 'Summarize the following document clearly and concisely:'
            : 'Résume le document suivant de façon claire et concise :');

        // Chunk if too large
        var maxChunkSize = 15000;
        var content = text.length > maxChunkSize ? text.substring(0, maxChunkSize) + '\n[Document truncated]' : text;

        ai.extractText(content, task, systemPrompt, callback);
    });
};

var instance = new TassDocumentProcessor();
module.exports = instance;
