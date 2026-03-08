'use strict';

// definitions/knowledge_connectors_worker.js
// Scheduler for connector sub-agents (gov/news/social/public channels)

function isWorkerOnlyProcess() {
    var v = String(process.env.MEDIA_WORKER_ONLY || CONF.media_worker_only || '').toLowerCase();
    return v === '1' || v === 'true' || CONF.media_worker_only === true || CONF.media_worker_only === 1;
}

function knowledgeEnabled() {
    return String(CONF.knowledge_enabled || 'true').toLowerCase() !== 'false';
}

function runConnectorsOnce() {
    var jobs = MODULE('knowledgejobs');
    if (!jobs || typeof jobs.enqueue !== 'function') return;

    jobs.enqueue('sync_connectors', {}, function(err, stats) {
        if (err) return console.error('[KnowledgeConnectorsWorker] sync error:', err.message);
        console.log('[KnowledgeConnectorsWorker] sync complete:', JSON.stringify(stats || {}));
    });
}

ON('ready', function() {
    if (isWorkerOnlyProcess()) return;
    if (!knowledgeEnabled()) return;

    var enabled = String(CONF.knowledge_connectors_enabled || 'true').toLowerCase() !== 'false';
    if (!enabled) return;

    var interval = parseInt(CONF.knowledge_connectors_interval_ms || 600000); // 10 min
    var startupDelay = parseInt(CONF.knowledge_connectors_startup_delay_ms || 20000);

    setTimeout(function() {
        runConnectorsOnce();
    }, startupDelay);

    setInterval(function() {
        runConnectorsOnce();
    }, interval);
});
