'use strict';

// definitions/config_guard.js
// Fails fast on critical missing production configuration.

function isProduction() {
    if (CONF.debug === false) return true;
    var env = (process.env.NODE_ENV || '').toLowerCase();
    return env === 'production';
}

function missing(key, value) {
    return !value || String(value).trim() === '';
}

ON('ready', function() {
    var prod = isProduction();
    var required = [
        ['deepinfra_api_key', CONF.deepinfra_api_key],
        ['zapwize_api_token', CONF.zapwize_api_token],
        ['postgres_host', CONF.postgres_host],
        ['postgres_user', CONF.postgres_user],
        ['postgres_password', CONF.postgres_password],
        ['redis_host', CONF.redis_host]
    ];

    var missingKeys = required.filter(function(item) {
        return missing(item[0], item[1]);
    }).map(function(item) {
        return item[0];
    });

    if (!missingKeys.length) return;

    var msg = '[Config] Missing required configuration: ' + missingKeys.join(', ');
    if (prod) {
        console.error(msg);
        process.exit(1);
    } else {
        console.warn(msg);
    }
});
