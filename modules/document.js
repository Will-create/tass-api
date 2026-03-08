'use strict';

// modules/document.js
// TassDocumentProcessor — Extracts and analyzes PDF, DOCX, and TXT files

var https = require('https');
var http  = require('http');
var fs = require('fs');
var os = require('os');
var path = require('path');
var execFile = require('child_process').execFile;
var pdfParse = require('pdf-parse');
var JSZip = require('jszip');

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

TassDocumentProcessor.prototype._extractPdfText = function(buffer, callback) {
    pdfParse(buffer).then(function(data) {
        var text = (data && data.text ? data.text : '').replace(/\s+/g, ' ').trim();
        callback(null, text);
    }).catch(function(err) {
        callback(err);
    });
};

TassDocumentProcessor.prototype._extractDocxText = function(buffer, callback) {
    JSZip.loadAsync(buffer).then(function(zip) {
        var file = zip.file('word/document.xml');
        if (!file) return callback(new Error('DOCX document.xml not found'));
        return file.async('string').then(function(xml) {
            // Keep paragraph/run text boundaries readable.
            var text = xml
                .replace(/<\/w:p>/g, '\n')
                .replace(/<w:tab\/>/g, '\t')
                .replace(/<[^>]+>/g, ' ')
                .replace(/\s+/g, ' ')
                .trim();
            callback(null, text);
        });
    }).catch(function(err) {
        callback(err);
    });
};

TassDocumentProcessor.prototype._detectKind = function(buffer, ext) {
    var fileExt = (ext || '').toLowerCase();
    if (fileExt) {
        if (fileExt === 'pdf') return 'pdf';
        if (fileExt === 'docx') return 'docx';
        if (fileExt === 'txt') return 'txt';
        if (fileExt === 'png' || fileExt === 'jpg' || fileExt === 'jpeg' || fileExt === 'webp' || fileExt === 'gif') return 'image';
    }

    if (buffer && buffer.length > 4) {
        // PDF signature: %PDF
        if (buffer[0] === 0x25 && buffer[1] === 0x50 && buffer[2] === 0x44 && buffer[3] === 0x46) return 'pdf';
        // ZIP signature: PK..
        if (buffer[0] === 0x50 && buffer[1] === 0x4B) return 'zip';
        // PNG signature
        if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47) return 'image';
        // JPG signature
        if (buffer[0] === 0xFF && buffer[1] === 0xD8) return 'image';
    }
    return 'unknown';
};

TassDocumentProcessor.prototype._extractByKind = function(buffer, kind, callback) {
    var self = this;
    if (kind === 'txt') {
        return callback(null, buffer.toString('utf-8').substring(0, 20000));
    }
    if (kind === 'pdf') {
        return self._extractPdfText(buffer, function(pdfErr, text) {
            if (pdfErr) return callback(pdfErr);
            callback(null, (text || '').substring(0, 20000));
        });
    }
    if (kind === 'docx' || kind === 'zip') {
        return self._extractDocxText(buffer, function(docxErr, text2) {
            if (docxErr) return callback(docxErr);
            callback(null, (text2 || '').substring(0, 20000));
        });
    }
    callback(null, buffer.toString('utf-8').replace(/[^\x20-\x7E\n]/g, ' ').substring(0, 10000));
};

TassDocumentProcessor.prototype._ocrFromImageBuffer = function(imageBuffer, lang, opts, callback) {
    var ai = MODULE('deepinfra');
    if (typeof opts === 'function') {
        callback = opts;
        opts = {};
    }
    opts = opts || {};
    ai.ocr(imageBuffer.toString('base64'), 'image/png', lang, {
        plan: opts.plan || 'free',
        phone: opts.phone || null,
        chatId: opts.chatId || null
    }, function(err, text) {
        if (err) return callback(err);
        callback(null, (text || '').trim());
    });
};

TassDocumentProcessor.prototype._pdfFirstPageToImageBuffer = function(pdfBuffer, callback) {
    var stamp = Date.now() + '-' + Math.random().toString(36).slice(2, 8);
    var base = path.join(os.tmpdir(), 'tass_doc_' + stamp);
    var pdfFile = base + '.pdf';
    var pngFile = base + '.png';

    fs.writeFile(pdfFile, pdfBuffer, function(err) {
        if (err) return callback(err);

        execFile('pdftoppm', ['-f', '1', '-singlefile', '-png', pdfFile, base], { timeout: 30000 }, function(cmdErr) {
            if (cmdErr) {
                try { fs.unlinkSync(pdfFile); } catch (e1) {}
                return callback(cmdErr);
            }
            fs.readFile(pngFile, function(readErr, imageBuffer) {
                try { fs.unlinkSync(pdfFile); } catch (e2) {}
                try { fs.unlinkSync(pngFile); } catch (e3) {}
                if (readErr) return callback(readErr);
                callback(null, imageBuffer);
            });
        });
    });
};

TassDocumentProcessor.prototype.extract = function(mediaUrl, ext, callback) {
    var self = this;

    console.log('[Document] Downloading:', mediaUrl, 'ext:', ext);

    self._downloadBuffer(mediaUrl, function(err, buffer) {
        if (err) return callback(err);

        var kind = self._detectKind(buffer, ext);

        self._extractByKind(buffer, kind, callback);
    });
};

// Extract + summarize via LLM
TassDocumentProcessor.prototype.summarize = function(mediaUrl, ext, userInstruction, lang, systemPrompt, opts, callback) {
    var self = this;
    var ai   = MODULE('deepinfra');
    if (typeof opts === 'function') {
        callback = opts;
        opts = {};
    }
    opts = opts || {};

    self._downloadBuffer(mediaUrl, function(err, buffer) {
        if (err) return callback(err);
        var kind = self._detectKind(buffer, ext);

        self._extractByKind(buffer, kind, function(extractErr, text) {
            if (extractErr) text = '';

            var needsOcr = !text || text.trim().length < 80;
            if (!needsOcr) return finalizeSummary(text);

            if (kind === 'image') {
                return self._ocrFromImageBuffer(buffer, lang, { plan: opts.plan || 'free' }, function(ocrErr, ocrText) {
                    if (!ocrErr && ocrText && ocrText.length > 10) return finalizeSummary(ocrText);
                    finalizeSummary(text || '');
                });
            }

            if (kind === 'pdf') {
                return self._pdfFirstPageToImageBuffer(buffer, function(convErr, imageBuffer) {
                    if (convErr || !imageBuffer) return finalizeSummary(text || '');
                    self._ocrFromImageBuffer(imageBuffer, lang, { plan: opts.plan || 'free' }, function(ocrErr2, ocrText2) {
                        if (!ocrErr2 && ocrText2 && ocrText2.length > 10) return finalizeSummary(ocrText2);
                        finalizeSummary(text || '');
                    });
                });
            }

            finalizeSummary(text || '');
        });
    });

    function finalizeSummary(text) {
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

        ai.extractText(content, task, systemPrompt, {
            plan: opts.plan || 'free',
            phone: opts.phone || null,
            chatId: opts.chatId || null
        }, callback);
    }
};

var instance = new TassDocumentProcessor();
module.exports = instance;
