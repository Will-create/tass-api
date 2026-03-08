'use strict';

// definitions/media_worker.js
// Optional BullMQ worker for heavy media jobs (video/document).

var Worker = require('bullmq').Worker;
var IORedis = require('ioredis');

var worker = null;
var connection = null;

function workerEnabled() {
    if (String(process.env.MEDIA_QUEUE_MODE || CONF.media_queue_mode || '').toLowerCase() !== 'bullmq') return false;
    var env = String(process.env.MEDIA_WORKER_ENABLED || '').toLowerCase();
    if (env === '1' || env === 'true') return true;
    return String(CONF.media_worker_enabled || '').toLowerCase() === 'true' || CONF.media_worker_enabled === true || CONF.media_worker_enabled === 1;
}

function queueName() {
    return CONF.media_queue_name || 'tass-media-jobs';
}

ON('ready', function() {
    if (!workerEnabled()) return;

    connection = new IORedis({
        host: CONF.redis_host || '127.0.0.1',
        port: parseInt(CONF.redis_port || '6379', 10),
        password: CONF.redis_password || undefined,
        maxRetriesPerRequest: null
    });

    var tasks = MODULE('media_tasks');
    worker = new Worker(queueName(), function(job) {
        return new Promise(function(resolve, reject) {
            tasks.run(job.name, job.data || {}, function(err, result) {
                if (err) return reject(err);
                resolve(result || {});
            });
        });
    }, {
        connection: connection,
        concurrency: parseInt(CONF.media_worker_concurrency || '2', 10) || 2
    });

    worker.on('completed', function(job) {
        console.log('[MediaWorker] Completed job', job && job.id, job && job.name);
    });
    worker.on('failed', function(job, err) {
        console.error('[MediaWorker] Job failed', job && job.id, job && job.name, err && err.message);
    });
    worker.on('error', function(err) {
        console.error('[MediaWorker] Worker error:', err && err.message);
    });

    console.log('[MediaWorker] Started (queue=' + queueName() + ')');
});

ON('destroy', function() {
    if (worker) worker.close();
    if (connection) connection.disconnect();
});
