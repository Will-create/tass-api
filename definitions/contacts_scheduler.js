'use strict';

// definitions/contacts_scheduler.js
// Scheduled contacts sync from Zapwize group participants endpoint.

function enabled() {
    return String(CONF.contacts_sync_enabled || '').toLowerCase() === 'true' ||
        CONF.contacts_sync_enabled === true || CONF.contacts_sync_enabled === 1;
}

function intervalMs() {
    // Default: every 12h (twice/day). Set to 86400000 for once/day.
    return parseInt(CONF.contacts_sync_interval_ms || '43200000', 10) || 43200000;
}

function startupDelayMs() {
    return parseInt(CONF.contacts_sync_startup_delay_ms || '30000', 10) || 30000;
}

function runOnce() {
    var contacts = MODULE('contacts');
    if (!contacts || typeof contacts.syncFromZapwizeGroups !== 'function') return;

    contacts.syncFromZapwizeGroups({
        triggerType: 'scheduled',
        failOnNoGroups: false
    }, function(err, summary) {
        if (err) {
            console.error('[ContactsScheduler] Sync error:', err.message);
            return;
        }
        summary = summary || {};
        console.log('[ContactsScheduler] Sync done. groups=' + (summary.groupsScanned || 0) +
            ' members=' + (summary.membersSeen || 0) +
            ' upserts=' + (summary.contactsUpserted || 0) +
            ' status=' + (summary.status || 'success'));
    });
}

ON('ready', function() {
    if (!enabled()) return;
    setTimeout(runOnce, startupDelayMs());
    setInterval(runOnce, intervalMs());
});
