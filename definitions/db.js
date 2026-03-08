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
    last_marketing_at TIMESTAMP,
    created_at      TIMESTAMP    DEFAULT NOW(),
    updated_at      TIMESTAMP    DEFAULT NOW()
);

ALTER TABLE users
ADD COLUMN IF NOT EXISTS last_marketing_at TIMESTAMP;

CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);
CREATE INDEX IF NOT EXISTS idx_users_last_marketing_at ON users(last_marketing_at);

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

-- Remove duplicate provider refs before enforcing uniqueness
DELETE FROM payments a
USING payments b
WHERE a.ctid < b.ctid
  AND a.provider_ref IS NOT NULL
  AND a.provider_ref = b.provider_ref;

CREATE UNIQUE INDEX IF NOT EXISTS uq_payments_provider_ref ON payments(provider_ref);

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

-- Remove duplicate URLs before enforcing uniqueness
DELETE FROM news a
USING news b
WHERE a.ctid < b.ctid
  AND a.url IS NOT NULL
  AND a.url = b.url;

CREATE UNIQUE INDEX IF NOT EXISTS uq_news_url ON news(url);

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

-- Short links
CREATE TABLE IF NOT EXISTS short_links (
    id          BIGSERIAL PRIMARY KEY,
    code        VARCHAR(32) NOT NULL UNIQUE,
    target_url  TEXT        NOT NULL,
    phone       VARCHAR(30) NOT NULL DEFAULT '',
    plan        VARCHAR(20) NOT NULL DEFAULT '',
    period      VARCHAR(20) NOT NULL DEFAULT '',
    clicks      INTEGER     DEFAULT 0,
    active      BOOLEAN     DEFAULT TRUE,
    created_at  TIMESTAMP   DEFAULT NOW(),
    updated_at  TIMESTAMP   DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_short_links_scope ON short_links(phone, plan, period);
CREATE INDEX IF NOT EXISTS idx_short_links_code ON short_links(code);

-- Community members
CREATE TABLE IF NOT EXISTS community_members (
    id                  BIGSERIAL PRIMARY KEY,
    phone               VARCHAR(30)  NOT NULL UNIQUE,
    full_name           VARCHAR(160),
    language            VARCHAR(10)  DEFAULT 'fr',
    city                VARCHAR(120),
    country             VARCHAR(50)  DEFAULT 'BF',
    member_type         VARCHAR(30)  DEFAULT 'individual', -- individual|service|shop
    domain_tags         TEXT,
    description         TEXT,
    catalog_enabled     BOOLEAN      DEFAULT FALSE,
    consent_joined_at   TIMESTAMP,
    marketing_opt_in    BOOLEAN      DEFAULT TRUE,
    active              BOOLEAN      DEFAULT TRUE,
    created_at          TIMESTAMP    DEFAULT NOW(),
    updated_at          TIMESTAMP    DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_comm_members_active_type ON community_members(active, member_type);
CREATE INDEX IF NOT EXISTS idx_comm_members_city ON community_members(city);
CREATE INDEX IF NOT EXISTS idx_comm_members_country ON community_members(country);

-- Community catalog
CREATE TABLE IF NOT EXISTS community_catalog_items (
    id                  BIGSERIAL PRIMARY KEY,
    member_id           BIGINT       NOT NULL REFERENCES community_members(id) ON DELETE CASCADE,
    title               VARCHAR(220) NOT NULL,
    description         TEXT,
    price_label         VARCHAR(120),
    category            VARCHAR(100),
    keywords            TEXT,
    media_url           TEXT,
    active              BOOLEAN      DEFAULT TRUE,
    created_at          TIMESTAMP    DEFAULT NOW(),
    updated_at          TIMESTAMP    DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_comm_catalog_member_active ON community_catalog_items(member_id, active);
CREATE INDEX IF NOT EXISTS idx_comm_catalog_category ON community_catalog_items(category);

-- Daily winner draws
CREATE TABLE IF NOT EXISTS community_winner_draws (
    id                  BIGSERIAL PRIMARY KEY,
    member_id           BIGINT       NOT NULL REFERENCES community_members(id) ON DELETE CASCADE,
    draw_date           DATE         NOT NULL,
    status              VARCHAR(30)  NOT NULL DEFAULT 'selected',
    accept_token        VARCHAR(120),
    decision_at         TIMESTAMP,
    created_at          TIMESTAMP    DEFAULT NOW(),
    updated_at          TIMESTAMP    DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_comm_winner_draw_date_member ON community_winner_draws(draw_date, member_id);
CREATE INDEX IF NOT EXISTS idx_comm_winner_status_date ON community_winner_draws(status, draw_date);

-- Winner visibility submissions
CREATE TABLE IF NOT EXISTS community_visibility_submissions (
    id                  BIGSERIAL PRIMARY KEY,
    draw_id             BIGINT       NOT NULL REFERENCES community_winner_draws(id) ON DELETE CASCADE,
    member_id           BIGINT       NOT NULL REFERENCES community_members(id) ON DELETE CASCADE,
    media_type          VARCHAR(20)  NOT NULL, -- image|video
    media_url           TEXT         NOT NULL,
    caption             TEXT,
    admin_status        VARCHAR(20)  DEFAULT 'pending', -- pending|approved|rejected
    admin_note          TEXT,
    reviewed_by         VARCHAR(120),
    reviewed_at         TIMESTAMP,
    publish_start_at    TIMESTAMP,
    publish_end_at      TIMESTAMP,
    created_at          TIMESTAMP    DEFAULT NOW(),
    updated_at          TIMESTAMP    DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_comm_visibility_admin_status ON community_visibility_submissions(admin_status);
CREATE INDEX IF NOT EXISTS idx_comm_visibility_publish_window ON community_visibility_submissions(publish_start_at, publish_end_at);

-- Recommendation logs
CREATE TABLE IF NOT EXISTS community_reco_logs (
    id                      BIGSERIAL PRIMARY KEY,
    phone_requester         VARCHAR(30),
    query                   TEXT,
    member_id_recommended   BIGINT REFERENCES community_members(id) ON DELETE SET NULL,
    context                 TEXT,
    created_at              TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_comm_reco_phone ON community_reco_logs(phone_requester);
CREATE INDEX IF NOT EXISTS idx_comm_reco_member ON community_reco_logs(member_id_recommended);

-- Invite logs
CREATE TABLE IF NOT EXISTS community_invite_logs (
    id                  BIGSERIAL PRIMARY KEY,
    phone               VARCHAR(30) NOT NULL,
    campaign_type       VARCHAR(50) NOT NULL DEFAULT 'join_invite',
    short_code          VARCHAR(32),
    sent_at             TIMESTAMP   DEFAULT NOW(),
    clicked_at          TIMESTAMP,
    joined_at           TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_comm_invite_phone ON community_invite_logs(phone);
CREATE INDEX IF NOT EXISTS idx_comm_invite_sent ON community_invite_logs(sent_at);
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
