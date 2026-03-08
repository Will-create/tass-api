'use strict';

// modules/modelmetrics.js
// Persists model-level telemetry for latency/fallback/cost analysis.

function TassModelMetrics() {
    this.pg = null;
}

TassModelMetrics.prototype.init = function() {
    this.pg = MAIN.pgPool;
};

TassModelMetrics.prototype._pg = function() {
    if (!this.pg && MAIN && MAIN.pgPool) this.pg = MAIN.pgPool;
    return this.pg;
};

TassModelMetrics.prototype._enabled = function() {
    var raw = CONF.model_metrics_enabled;
    if (raw === undefined || raw === null || raw === '') return true;
    if (raw === true || raw === 1) return true;
    if (raw === false || raw === 0) return false;
    var s = String(raw).toLowerCase().trim();
    return s === 'true' || s === '1' || s === 'yes' || s === 'on';
};

TassModelMetrics.prototype.logCall = function(entry, callback) {
    callback = callback || function() {};
    if (!this._enabled()) return callback(null);
    var pg = this._pg();
    if (!pg || typeof pg.query !== 'function') return callback(null);

    var sql = `INSERT INTO model_call_logs
               (phone, chat_id, capability, model_id, plan, attempt_index, success, latency_ms, estimated_cost_usd,
                error_code, error_message, meta)
               VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`;

    var meta = null;
    try { meta = entry && entry.meta ? JSON.stringify(entry.meta) : null; } catch (e) {}

    pg.query(sql, [
        entry.phone || null,
        entry.chatId || null,
        entry.capability || 'unknown',
        entry.modelId || 'unknown',
        entry.plan || 'free',
        parseInt(entry.attemptIndex || 0, 10) || 0,
        entry.success !== false,
        parseInt(entry.latencyMs || 0, 10) || 0,
        entry.estimatedCostUsd !== undefined && entry.estimatedCostUsd !== null
            ? Number(entry.estimatedCostUsd)
            : null,
        entry.errorCode || null,
        entry.errorMessage || null,
        meta
    ], function(err) {
        if (err) console.error('[ModelMetrics] logCall error:', err.message);
        callback(err || null);
    });
};

TassModelMetrics.prototype._normalizeFilters = function(filters) {
    filters = filters || {};
    return {
        capability: filters.capability ? String(filters.capability).trim() : '',
        plan: filters.plan ? String(filters.plan).trim().toLowerCase() : '',
        model: filters.model ? String(filters.model).trim() : '',
        dateFrom: filters.dateFrom ? String(filters.dateFrom).trim() : '',
        dateTo: filters.dateTo ? String(filters.dateTo).trim() : ''
    };
};

TassModelMetrics.prototype._buildWhere = function(filters, baseIndex) {
    var f = this._normalizeFilters(filters);
    var idx = parseInt(baseIndex || 1, 10);
    var parts = [];
    var args = [];

    if (f.capability) {
        parts.push('capability = $' + (idx++));
        args.push(f.capability);
    }

    if (f.plan === 'free' || f.plan === 'pro') {
        parts.push('plan = $' + (idx++));
        args.push(f.plan);
    }

    if (f.model) {
        parts.push('model_id ILIKE $' + (idx++));
        args.push('%' + f.model + '%');
    }

    if (/^\d{4}-\d{2}-\d{2}$/.test(f.dateFrom)) {
        parts.push('created_at >= $' + (idx++));
        args.push(f.dateFrom + 'T00:00:00Z');
    }

    if (/^\d{4}-\d{2}-\d{2}$/.test(f.dateTo)) {
        parts.push('created_at < $' + (idx++));
        args.push(f.dateTo + 'T23:59:59.999Z');
    }

    return {
        clause: parts.length ? ('WHERE ' + parts.join(' AND ')) : '',
        args: args,
        nextIndex: idx
    };
};

TassModelMetrics.prototype.adminOverview = function(filters, callback) {
    if (typeof filters === 'function') {
        callback = filters;
        filters = {};
    }
    var pg = this._pg();
    if (!pg || typeof pg.query !== 'function') return callback(new Error('PostgreSQL pool unavailable'));
    var where = this._buildWhere(filters, 1);
    var sql = `SELECT
      COUNT(*)::INT AS total_calls,
      COUNT(*) FILTER (WHERE success = TRUE)::INT AS success_calls,
      COUNT(*) FILTER (WHERE success = FALSE)::INT AS failed_calls,
      COUNT(*) FILTER (WHERE attempt_index > 0)::INT AS fallback_calls,
      COALESCE(AVG(latency_ms) FILTER (WHERE success = TRUE),0)::INT AS avg_latency_ms,
      COALESCE(SUM(estimated_cost_usd),0)::NUMERIC(14,8) AS cost_total
      FROM model_call_logs
      ${where.clause}`;
    pg.query(sql, where.args, function(err, res) {
        if (err) return callback(err);
        callback(null, (res.rows && res.rows[0]) ? res.rows[0] : {});
    });
};

TassModelMetrics.prototype.adminTopModels = function(limit, filters, callback) {
    if (typeof filters === 'function') {
        callback = filters;
        filters = {};
    }
    var pg = this._pg();
    if (!pg || typeof pg.query !== 'function') return callback(new Error('PostgreSQL pool unavailable'));
    var l = parseInt(limit || 20, 10);
    if (isNaN(l) || l < 1) l = 20;
    if (l > 100) l = 100;
    var where = this._buildWhere(filters, 2);
    var sql = `SELECT model_id, capability,
                      COUNT(*)::INT AS calls,
                      COUNT(*) FILTER (WHERE success = TRUE)::INT AS ok_calls,
                      COUNT(*) FILTER (WHERE success = FALSE)::INT AS fail_calls,
                      COALESCE(AVG(latency_ms),0)::INT AS avg_latency_ms,
                      COALESCE(SUM(estimated_cost_usd),0)::NUMERIC(14,8) AS cost_total
               FROM model_call_logs
               ${where.clause}
               GROUP BY model_id, capability
               ORDER BY calls DESC, model_id ASC
               LIMIT $1`;
    pg.query(sql, [l].concat(where.args), function(err, res) {
        if (err) return callback(err);
        callback(null, res.rows || []);
    });
};

TassModelMetrics.prototype.adminRecentFailures = function(limit, filters, callback) {
    if (typeof filters === 'function') {
        callback = filters;
        filters = {};
    }
    var pg = this._pg();
    if (!pg || typeof pg.query !== 'function') return callback(new Error('PostgreSQL pool unavailable'));
    var l = parseInt(limit || 30, 10);
    if (isNaN(l) || l < 1) l = 30;
    if (l > 200) l = 200;
    var where = this._buildWhere(filters, 2);
    var failureClause = where.clause ? (where.clause + ' AND success = FALSE') : 'WHERE success = FALSE';
    var sql = `SELECT created_at, capability, model_id, plan, attempt_index, phone, chat_id, error_code, error_message
               FROM model_call_logs
               ${failureClause}
               ORDER BY created_at DESC
               LIMIT $1`;
    pg.query(sql, [l].concat(where.args), function(err, res) {
        if (err) return callback(err);
        callback(null, res.rows || []);
    });
};

var instance = new TassModelMetrics();

ON('ready', function() {
    instance.init();
});

module.exports = instance;
