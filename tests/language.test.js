'use strict';

require('./setup');
var test = require('node:test');
var assert = require('node:assert/strict');
var lang = require('../modules/language');

test('language detects french', function() {
    assert.equal(lang.detect('Bonjour, comment vas-tu aujourd\'hui ?'), 'fr');
});

test('language detects english', function() {
    assert.equal(lang.detect('Hello, how are you today?'), 'en');
});

test('language resolve falls back to stored language', async function() {
    var resolved = await new Promise(function(resolve, reject) {
        lang.resolve('', 'en', function(err, value) {
            if (err) return reject(err);
            resolve(value);
        });
    });
    assert.equal(resolved, 'en');
});
