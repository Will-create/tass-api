'use strict';

require('./setup');
var test = require('node:test');
var assert = require('node:assert/strict');

function loadRouter() {
    delete require.cache[require.resolve('../modules/router')];
    return require('../modules/router');
}

test('router normalizes text payload', function() {
    global.CONF.respond_to_status_messages = false;
    var router = loadRouter();
    var msg = router.normalize({
        id: 'abc',
        type: 'text',
        content: 'Hello',
        chatid: '22611111111@s.whatsapp.net',
        from: { number: '22611111111', pushname: 'User', countrycode: '226', fromMe: false },
        group: {}
    });

    assert.ok(msg);
    assert.equal(msg.type, 'text');
    assert.equal(msg.text, 'Hello');
});

test('router ignores status messages by default', function() {
    global.CONF.respond_to_status_messages = false;
    var router = loadRouter();
    var msg = router.normalize({
        id: 's1',
        type: 'text',
        content: 'status content',
        chatid: 'status@broadcast',
        from: { id: 'status@broadcast', number: '22611111111', fromMe: false },
        group: {}
    });
    assert.equal(msg, null);
});

test('router accepts status messages when enabled', function() {
    global.CONF.respond_to_status_messages = true;
    var router = loadRouter();
    var msg = router.normalize({
        id: 's2',
        type: 'status',
        content: 'status content',
        chatid: 'status@broadcast',
        from: { id: 'status@broadcast', number: '22611111111', fromMe: false },
        group: {}
    });
    assert.ok(msg);
    assert.equal(msg.isStatus, true);
});
