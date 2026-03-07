'use strict';

// definitions/logger.js
// Structured logging for all significant events

var LOG_LEVELS = { DEBUG: 0, INFO: 1, WARN: 2, ERROR: 3 };
var CURRENT_LEVEL = CONF.debug === false ? LOG_LEVELS.INFO : LOG_LEVELS.DEBUG;

function formatLog(level, category, message, meta) {
    var entry = {
        ts      : new Date().toISOString(),
        level   : level,
        category: category,
        message : message
    };
    if (meta) entry.meta = meta;
    return JSON.stringify(entry);
}

global.TASS_LOG = {
    debug: function(cat, msg, meta) {
        if (CURRENT_LEVEL <= LOG_LEVELS.DEBUG) console.log(formatLog('DEBUG', cat, msg, meta));
    },
    info: function(cat, msg, meta) {
        if (CURRENT_LEVEL <= LOG_LEVELS.INFO) console.log(formatLog('INFO', cat, msg, meta));
    },
    warn: function(cat, msg, meta) {
        if (CURRENT_LEVEL <= LOG_LEVELS.WARN) console.warn(formatLog('WARN', cat, msg, meta));
    },
    error: function(cat, msg, meta) {
        if (CURRENT_LEVEL <= LOG_LEVELS.ERROR) console.error(formatLog('ERROR', cat, msg, meta));
    }
};

// Log unhandled errors
process.on('uncaughtException', function(err) {
    TASS_LOG.error('PROCESS', 'Uncaught exception', { error: err.message, stack: err.stack });
    // Don't exit in production
});

process.on('unhandledRejection', function(reason) {
    TASS_LOG.error('PROCESS', 'Unhandled rejection', { reason: String(reason) });
});

// Override console methods in production to add structure
if (CONF.debug === false) {
    var _log = console.log;
    console.log = function() {
        _log.apply(console, arguments);
    };
}

ON('ready', function() {
    TASS_LOG.info('APP', 'Tass started', {
        port   : CONF.port || 3000,
        version: '1.0.0',
        env    : CONF.debug === false ? 'production' : 'development'
    });
});
