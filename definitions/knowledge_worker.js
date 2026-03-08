'use strict';

// definitions/knowledge_worker.js
// Scheduler for core knowledge jobs (seed + news ingest).

function isWorkerOnlyProcess() {
    var v = String(process.env.MEDIA_WORKER_ONLY || CONF.media_worker_only || '').toLowerCase();
    return v === '1' || v === 'true' || CONF.media_worker_only === true || CONF.media_worker_only === 1;
}

function knowledgeEnabled() {
    return String(CONF.knowledge_enabled || 'true').toLowerCase() !== 'false';
}

function enqueueJob(name, payload, label) {
    var jobs = MODULE('knowledgejobs');
    if (!jobs || typeof jobs.enqueue !== 'function') return;

    jobs.enqueue(name, payload || {}, function(err, stats) {
        if (err) return console.error('[KnowledgeScheduler] ' + label + ' error:', err.message);
        console.log('[KnowledgeScheduler] ' + label + ' complete:', JSON.stringify(stats || {}));
    });
}

ON('ready', function() {
    if (isWorkerOnlyProcess()) return;
    if (!knowledgeEnabled()) return;

    var enabled = String(CONF.knowledge_worker_enabled || 'true').toLowerCase() !== 'false';
    if (!enabled) return;

    var interval = parseInt(CONF.knowledge_refresh_interval || 900000, 10) || 900000; // 15 min

    setTimeout(function() {
        enqueueJob('seed_institutions', {}, 'seed_institutions');
        enqueueJob('ingest_news', {
            limit: parseInt(CONF.knowledge_ingest_news_limit || 250, 10) || 250
        }, 'ingest_news');
    }, 12000);

    setInterval(function() {
        enqueueJob('ingest_news', {
            limit: parseInt(CONF.knowledge_ingest_news_limit || 250, 10) || 250
        }, 'ingest_news');
    }, interval);
});
