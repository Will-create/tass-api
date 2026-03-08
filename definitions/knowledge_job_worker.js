'use strict';

// definitions/knowledge_job_worker.js
// Optional BullMQ worker for knowledge jobs.

var Worker = require('bullmq').Worker;
var IORedis = require('ioredis');

var worker = null;
var connection = null;

function knowledgeEnabled() {
    return String(CONF.knowledge_enabled || 'true').toLowerCase() !== 'false';
}

function workerEnabled() {
    if (!knowledgeEnabled()) return false;
    if (String(process.env.KNOWLEDGE_QUEUE_MODE || CONF.knowledge_queue_mode || '').toLowerCase() !== 'bullmq') return false;
    var env = String(process.env.KNOWLEDGE_WORKER_ENABLED || '').toLowerCase();
    if (env === '1' || env === 'true') return true;
    return String(CONF.knowledge_job_worker_enabled || '').toLowerCase() === 'true' ||
        CONF.knowledge_job_worker_enabled === true || CONF.knowledge_job_worker_enabled === 1;
}

function queueName() {
    return CONF.knowledge_queue_name || 'tass-knowledge-jobs';
}

ON('ready', function() {
    if (!workerEnabled()) return;

    connection = new IORedis({
        host: CONF.redis_host || '127.0.0.1',
        port: parseInt(CONF.redis_port || '6379', 10),
        password: CONF.redis_password || undefined,
        maxRetriesPerRequest: null
    });

    var tasks = MODULE('knowledge_tasks');
    worker = new Worker(queueName(), function(job) {
        return new Promise(function(resolve, reject) {
            tasks.run(job.name, job.data || {}, function(err, result) {
                if (err) return reject(err);
                resolve(result || {});
            });
        });
    }, {
        connection: connection,
        concurrency: parseInt(CONF.knowledge_worker_concurrency || '2', 10) || 2
    });

    worker.on('completed', function(job) {
        console.log('[KnowledgeWorker] Completed job', job && job.id, job && job.name);
    });
    worker.on('failed', function(job, err) {
        console.error('[KnowledgeWorker] Job failed', job && job.id, job && job.name, err && err.message);
    });
    worker.on('error', function(err) {
        console.error('[KnowledgeWorker] Worker error:', err && err.message);
    });

    console.log('[KnowledgeWorker] Started (queue=' + queueName() + ')');
});

ON('destroy', function() {
    if (worker) worker.close();
    if (connection) connection.disconnect();
});
