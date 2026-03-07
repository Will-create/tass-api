'use strict';

// definitions/db.js
// Runs once at startup — creates PostgreSQL tables and verifies Redis connection

var pg = require('pg');
var Redis = require('ioredis');

var redisClient = null;
var pgPool = null;

// ─── Redis ────────────────────────────────────────────────────────────────────

function createRedisClient() {
    var opts = {
        host: CONF.redis_host || '127.0.0.1',
        port: parseInt(CONF.redis_port || '6379'),
        lazyConnect: true,
        maxRetriesPerRequest: 3,
        retryStrategy: function(times) {
            if (times > 10) return null;
            return Math.min(times * 200, 2000);
        }
    };

    var password = CONF.redis_password;
    if (password) opts.password = password;

    var client = new Redis(opts);

    client.on('connect', function() {
        console.log('[TASS] Redis connected');
    });

    client.on('error', function(err) {
        console.error('[TASS] Redis error:', err.message);
    });

    client.on('reconnecting', function() {
        console.warn('[TASS] Redis reconnecting...');
    });

    return client;
}

// ─── PostgreSQL ───────────────────────────────────────────────────────────────

function createPgPool() {
    return new pg.Pool({
        host: CONF.postgres_host || '127.0.0.1',
        port: parseInt(CONF.postgres_port || '5432'),
        database: CONF.postgres_db || 'tass',
        user: CONF.postgres_user || 'tass',
        password: CONF.postgres_password || '',
        max: 20,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 5000
    });
}

var SCHEMA_SQL = `
-- Users
CREATE TABLE IF NOT EXISTS users (
    id              BIGSERIAL PRIMARY KEY,
    phone           VARCHAR(30)  NOT NULL UNIQUE,
    pushname        VARCHAR(100),
    country_code    VARCHAR(10),
    language        VARCHAR(10)  DEFAULT 'fr',
    plan            VARCHAR(20)  DEFAULT 'free',
    plan_expires_at TIMESTAMP,
    created_at      TIMESTAMP    DEFAULT NOW(),
    updated_at      TIMESTAMP    DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);

-- Message history
CREATE TABLE IF NOT EXISTS messages (
    id          BIGSERIAL PRIMARY KEY,
    phone       VARCHAR(30)  NOT NULL,
    chat_id     VARCHAR(100) NOT NULL,
    is_group    BOOLEAN      DEFAULT FALSE,
    group_id    VARCHAR(100),
    role        VARCHAR(20)  NOT NULL,  -- 'user' or 'assistant'
    type        VARCHAR(30)  DEFAULT 'text',
    content     TEXT         NOT NULL,
    tokens      INTEGER      DEFAULT 0,
    created_at  TIMESTAMP    DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_messages_phone     ON messages(phone);
CREATE INDEX IF NOT EXISTS idx_messages_chat_id   ON messages(chat_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at);

-- Subscriptions / payments
CREATE TABLE IF NOT EXISTS payments (
    id              BIGSERIAL PRIMARY KEY,
    phone           VARCHAR(30)  NOT NULL,
    plan            VARCHAR(20)  NOT NULL,
    amount          INTEGER      NOT NULL,
    currency        VARCHAR(10)  DEFAULT 'XOF',
    status          VARCHAR(20)  DEFAULT 'pending',
    provider        VARCHAR(50)  DEFAULT 'ligdicash',
    provider_ref    VARCHAR(200),
    period_start    TIMESTAMP,
    period_end      TIMESTAMP,
    created_at      TIMESTAMP    DEFAULT NOW(),
    updated_at      TIMESTAMP    DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payments_phone ON payments(phone);

-- News
CREATE TABLE IF NOT EXISTS news (
    id          BIGSERIAL PRIMARY KEY,
    title       TEXT         NOT NULL,
    summary     TEXT,
    source      VARCHAR(200),
    url         VARCHAR(500),
    category    VARCHAR(50),  -- politics, economy, security, sports, culture
    country     VARCHAR(50)  DEFAULT 'BF',
    published_at TIMESTAMP,
    created_at  TIMESTAMP    DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_news_category   ON news(category);
CREATE INDEX IF NOT EXISTS idx_news_created_at ON news(created_at);

-- Abuse logs
CREATE TABLE IF NOT EXISTS abuse_logs (
    id          BIGSERIAL PRIMARY KEY,
    phone       VARCHAR(30)  NOT NULL,
    reason      VARCHAR(200) NOT NULL,
    payload     TEXT,
    created_at  TIMESTAMP    DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_abuse_phone ON abuse_logs(phone);

-- Group metadata
CREATE TABLE IF NOT EXISTS groups (
    id          BIGSERIAL PRIMARY KEY,
    group_id    VARCHAR(100) NOT NULL UNIQUE,
    group_name  VARCHAR(200),
    member_count INTEGER     DEFAULT 0,
    respond_mode VARCHAR(30) DEFAULT 'tagged',  -- 'tagged' or 'always'
    created_at  TIMESTAMP    DEFAULT NOW(),
    updated_at  TIMESTAMP    DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_groups_group_id ON groups(group_id);

-- Function call logs
CREATE TABLE IF NOT EXISTS function_logs (
    id          BIGSERIAL PRIMARY KEY,
    phone       VARCHAR(30)  NOT NULL,
    fn_name     VARCHAR(100) NOT NULL,
    fn_args     JSONB,
    fn_result   TEXT,
    duration_ms INTEGER,
    success     BOOLEAN      DEFAULT TRUE,
    created_at  TIMESTAMP    DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_fnlogs_phone ON function_logs(phone);
`;

function runMigrations(pool, callback) {
    pool.query(SCHEMA_SQL, function(err) {
        if (err) {
            console.error('[TASS] DB migration error:', err.message);
            callback(err);
        } else {
            console.log('[TASS] PostgreSQL schema ready');
            callback(null);
        }
    });
}

// ─── Exports ──────────────────────────────────────────────────────────────────

ON('ready', function() {
    // Initialize Redis
    redisClient = createRedisClient();
    redisClient.connect().catch(function(err) {
        console.error('[TASS] Redis connect failed:', err.message);
    });

    // Initialize PostgreSQL
    pgPool = createPgPool();
    runMigrations(pgPool, function(err) {
        if (err) {
            console.error('[TASS] Failed to init database. App may be unstable.');
        }
    });

    // Expose globally
    MAIN.redis = redisClient;
    MAIN.pgPool = pgPool;
});

ON('destroy', function() {
    if (redisClient) redisClient.disconnect();
    if (pgPool) pgPool.end();
});
