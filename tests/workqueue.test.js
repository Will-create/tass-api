'use strict';

require('./setup');
var test = require('node:test');
var assert = require('node:assert/strict');

test('workqueue enforces max queue', async function() {
    global.CONF.media_worker_concurrency = 1;
    global.CONF.media_worker_queue_max = 1;

    delete require.cache[require.resolve('../modules/workqueue')];
    var queue = require('../modules/workqueue');

    queue.enqueue('a', function(cb) {
        setTimeout(function() { cb(null, 'ok'); }, 30);
    }, function() {});

    await new Promise(function(resolve) {
        queue.enqueue('b', function(cb) {
            setTimeout(function() { cb(null, 'ok'); }, 30);
        }, function(err) {
            assert.ok(err);
            resolve();
        });
    });
});
