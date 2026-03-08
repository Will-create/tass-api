'use strict';

// modules/mediajobs.js
// Unified media task enqueue API: inline local queue or BullMQ (Redis-backed).

var Queue = require('bullmq').Queue;
var QueueEvents = require('bullmq').QueueEvents;
var IORedis = require('ioredis');

var queue = null;
var queueEvents = null;
var connection = null;

function TassMediaJobs() {}

TassMediaJobs.prototype._mode = function() {
    return String(process.env.MEDIA_QUEUE_MODE || CONF.media_queue_mode || 'inline').toLowerCase();
};

TassMediaJobs.prototype._queueName = function() {
    return CONF.media_queue_name || 'tass-media-jobs';
};

TassMediaJobs.prototype._connection = function() {
    if (connection) return connection;
    connection = new IORedis({
        host: CONF.redis_host || '127.0.0.1',
        port: parseInt(CONF.redis_port || '6379', 10),
        password: CONF.redis_password || undefined,
        maxRetriesPerRequest: null
    });
    return connection;
};

TassMediaJobs.prototype._queue = function() {
    if (!queue) {
        queue = new Queue(this._queueName(), { connection: this._connection() });
    }
    return queue;
};

TassMediaJobs.prototype._events = function() {
    if (!queueEvents) {
        queueEvents = new QueueEvents(this._queueName(), { connection: this._connection() });
    }
    return queueEvents;
};

TassMediaJobs.prototype.enqueue = function(taskName, payload, callback) {
    var self = this;
    var mode = self._mode();
    if (mode !== 'bullmq') {
        var workqueue = MODULE('workqueue');
        var tasks = MODULE('media_tasks');
        return workqueue.enqueue(taskName, function(done) {
            tasks.run(taskName, payload || {}, done);
        }, callback);
    }

    var timeoutMs = parseInt(CONF.media_job_timeout_ms || CONF.media_task_timeout_ms || '120000', 10) || 120000;
    self._queue().add(taskName, payload || {}, {
        removeOnComplete: 1000,
        removeOnFail: 1000,
        attempts: 2,
        backoff: { type: 'exponential', delay: 1500 }
    }).then(function(job) {
        return job.waitUntilFinished(self._events(), timeoutMs);
    }).then(function(result) {
        callback(null, result);
    }).catch(function(err) {
        callback(err);
    });
};

var instance = new TassMediaJobs();
module.exports = instance;
