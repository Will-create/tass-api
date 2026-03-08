'use strict';

exports.install = function() {
    ROUTE('GET /admin/login/', action_login_form);
    ROUTE('POST /admin/login/', action_login_submit, [], 1024 * 20);
    ROUTE('GET /admin/logout/', action_logout);

    ROUTE('GET /admin/community/', action_dashboard);
    ROUTE('GET /admin/community/submissions/', action_submissions);
    ROUTE('POST /admin/community/submissions/{id}/approve/', action_submission_approve, [], 1024 * 20);
    ROUTE('POST /admin/community/submissions/{id}/reject/', action_submission_reject, [], 1024 * 20);
    ROUTE('GET /admin/community/members/', action_members);
    ROUTE('GET /admin/community/analytics/', action_analytics);
    ROUTE('GET /admin/community/contacts/', action_contacts);
    ROUTE('POST /admin/community/contacts/sync/', action_contacts_sync, [], 1024 * 20);
    ROUTE('GET /admin/community/model-metrics/', action_model_metrics);
};

function esc(s) {
    return String(s || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function toInt(v, fallback) {
    var n = parseInt(v, 10);
    return isNaN(n) ? fallback : n;
}

function panelPage(title, session, bodyHtml) {
    var nav = session ?
        '<nav><a href="/admin/community/">Dashboard</a><a href="/admin/community/submissions/">Moderation</a><a href="/admin/community/members/">Members</a><a href="/admin/community/analytics/">Analytics</a><a href="/admin/community/contacts/">Contacts</a><a href="/admin/community/model-metrics/">Models</a><a href="/admin/logout/">Logout</a></nav>' :
        '';

    return '<!doctype html><html><head><meta charset="utf-8" />' +
        '<meta name="viewport" content="width=device-width, initial-scale=1" />' +
        '<title>' + esc(title) + '</title>' +
        '<style>' +
        ':root{--bg:#f2f6ff;--card:#ffffff;--ink:#0f172a;--muted:#4b5563;--line:#d8e2f1;--brand:#0455bf;--ok:#0f8a43;--bad:#c0392b}' +
        '*{box-sizing:border-box}body{margin:0;font-family:Segoe UI,Roboto,Arial,sans-serif;background:radial-gradient(circle at 0 0,#e8f1ff 0,#f8fbff 48%,#fff 100%);color:var(--ink)}' +
        '.wrap{max-width:1100px;margin:24px auto;padding:0 16px}.card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:18px;box-shadow:0 8px 28px rgba(15,23,42,.08)}' +
        'h1{margin:0 0 6px;font-size:1.35rem}.sub{margin:0 0 14px;color:var(--muted)}nav{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px}' +
        'nav a{display:inline-block;padding:8px 12px;border-radius:999px;background:#eaf1ff;border:1px solid #cfdcf5;color:#0d2a5b;text-decoration:none;font-weight:600}' +
        '.grid{display:grid;grid-template-columns:repeat(4,minmax(120px,1fr));gap:10px}.metric{border:1px solid var(--line);border-radius:12px;padding:12px;background:#fcfdff}' +
        '.metric b{display:block;font-size:1.15rem}.muted{color:var(--muted)}table{width:100%;border-collapse:collapse}.table-wrap{overflow:auto}th,td{padding:10px 8px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top;font-size:.95rem}' +
        'th{background:#f6f9ff;position:sticky;top:0}.tag{padding:3px 8px;border-radius:999px;font-size:.8rem;border:1px solid #cad8f0;background:#f5f9ff}' +
        '.tag.ok{color:var(--ok);border-color:#b8e6c8;background:#f1fbf4}.tag.bad{color:var(--bad);border-color:#efc1bb;background:#fff5f3}.row{display:flex;gap:8px;flex-wrap:wrap}' +
        'input,textarea,select{font:inherit;padding:9px;border:1px solid #c8d8f0;border-radius:10px;background:#fff;width:100%}textarea{min-height:68px;resize:vertical}' +
        'button{font:inherit;padding:8px 12px;border-radius:10px;border:0;background:var(--brand);color:#fff;font-weight:700;cursor:pointer}.danger{background:#a7342a}' +
        '.note{padding:10px;border:1px solid #cbe1ff;border-radius:10px;background:#f3f9ff}.oktxt{color:var(--ok)}.badtxt{color:var(--bad)}' +
        '@media(max-width:900px){.grid{grid-template-columns:repeat(2,minmax(120px,1fr))}}' +
        '</style></head><body><div class="wrap">' + nav + '<div class="card">' + bodyHtml + '</div></div></body></html>';
}

function requireAdmin(ctrl) {
    var auth = MODULE('adminauth');
    var session = auth.getSessionFromRequest(ctrl.req);
    if (!session || !session.ok) {
        ctrl.redirect('/admin/login/?next=' + encodeURIComponent(ctrl.url || '/admin/community/'));
        return null;
    }
    return session;
}

function action_login_form() {
    var ctrl = this;
    var auth = MODULE('adminauth');
    var existing = auth.getSessionFromRequest(ctrl.req);
    if (existing && existing.ok) {
        ctrl.redirect('/admin/community/');
        return;
    }

    var q = ctrl.query || {};
    var err = q.err ? '<p class="badtxt">Token admin invalide.</p>' : '';
    var next = q.next ? String(q.next) : '/admin/community/';
    var html = '' +
        '<h1>Admin Login</h1>' +
        '<p class="sub">Moderation panel access for TASS community operations.</p>' +
        err +
        '<form method="post" action="/admin/login/">' +
        '<input type="hidden" name="next" value="' + esc(next) + '" />' +
        '<label>Admin token</label>' +
        '<input type="password" name="token" autocomplete="current-password" required />' +
        '<button type="submit" style="margin-top:10px">Sign in</button>' +
        '</form>';

    ctrl.content(panelPage('Admin Login', null, html), 'text/html');
}

function action_login_submit() {
    var ctrl = this;
    var auth = MODULE('adminauth');
    var body = ctrl.body || {};
    var token = body.token || '';
    var next = body.next || '/admin/community/';

    if (!auth.isValidToken(token)) {
        ctrl.redirect('/admin/login/?err=1&next=' + encodeURIComponent(next));
        return;
    }

    var session = auth.createSession('admin', 12);
    auth.writeSessionCookie(ctrl, session);
    ctrl.redirect(next);
}

function action_logout() {
    var ctrl = this;
    var auth = MODULE('adminauth');
    auth.clearSessionCookie(ctrl);
    ctrl.redirect('/admin/login/');
}

function action_dashboard() {
    var ctrl = this;
    var session = requireAdmin(ctrl);
    if (!session) return;

    var community = MODULE('community');
    community.adminStats(function(err, stats) {
        if (err) {
            ctrl.content(panelPage('Community Dashboard', session,
                '<h1>Community Dashboard</h1><p class="badtxt">Unable to load stats: ' + esc(err.message) + '</p>'), 'text/html');
            return;
        }

        var clickRate = stats.invites_7d > 0 ? Math.round((stats.clicks_7d / stats.invites_7d) * 100) : 0;
        var joinRate = stats.invites_7d > 0 ? Math.round((stats.joins_7d / stats.invites_7d) * 100) : 0;

        var html = '' +
            '<h1>Community Dashboard</h1>' +
            '<p class="sub">Overview of membership growth and moderation pipeline.</p>' +
            '<div class="grid">' +
            '<div class="metric"><span class="muted">Active Members</span><b>' + esc(stats.members_active) + '</b></div>' +
            '<div class="metric"><span class="muted">Opt-in Members</span><b>' + esc(stats.members_opt_in) + '</b></div>' +
            '<div class="metric"><span class="muted">Catalog Items</span><b>' + esc(stats.catalog_items_active) + '</b></div>' +
            '<div class="metric"><span class="muted">Pending Moderation</span><b>' + esc(stats.submissions_pending) + '</b></div>' +
            '<div class="metric"><span class="muted">Approved Media</span><b>' + esc(stats.submissions_approved) + '</b></div>' +
            '<div class="metric"><span class="muted">Rejected Media</span><b>' + esc(stats.submissions_rejected) + '</b></div>' +
            '<div class="metric"><span class="muted">Invites (7d)</span><b>' + esc(stats.invites_7d) + '</b></div>' +
            '<div class="metric"><span class="muted">Joins (7d)</span><b>' + esc(stats.joins_7d) + '</b></div>' +
            '</div>' +
            '<p class="note" style="margin-top:12px">Invite funnel (7d): click rate <b>' + clickRate + '%</b>, join rate <b>' + joinRate + '%</b>.</p>';

        ctrl.content(panelPage('Community Dashboard', session, html), 'text/html');
    });
}

function action_submissions() {
    var ctrl = this;
    var session = requireAdmin(ctrl);
    if (!session) return;

    var q = ctrl.query || {};
    var status = q.status || 'pending';
    var limit = Math.min(Math.max(toInt(q.limit, 30), 1), 100);
    var offset = Math.max(toInt(q.offset, 0), 0);
    var community = MODULE('community');

    community.adminListSubmissions(status, limit, offset, function(err, rows) {
        if (err) {
            ctrl.content(panelPage('Moderation', session,
                '<h1>Moderation</h1><p class="badtxt">Unable to load submissions: ' + esc(err.message) + '</p>'), 'text/html');
            return;
        }

        var filter = '<div class="row" style="margin-bottom:12px">' +
            '<a class="tag" href="/admin/community/submissions/?status=pending">Pending</a>' +
            '<a class="tag" href="/admin/community/submissions/?status=approved">Approved</a>' +
            '<a class="tag" href="/admin/community/submissions/?status=rejected">Rejected</a>' +
            '<a class="tag" href="/admin/community/submissions/?status=all">All</a>' +
            '</div>';

        var table = '<div class="table-wrap"><table><thead><tr>' +
            '<th>ID</th><th>Member</th><th>Type</th><th>Media</th><th>Caption</th><th>Status</th><th>Actions</th>' +
            '</tr></thead><tbody>';

        if (!rows.length) {
            table += '<tr><td colspan="7" class="muted">No submissions found for this status.</td></tr>';
        }

        for (var i = 0; i < rows.length; i++) {
            var r = rows[i];
            var statusTag = r.admin_status === 'approved' ? 'ok' : (r.admin_status === 'rejected' ? 'bad' : '');
            table += '<tr>' +
                '<td>' + esc(r.id) + '</td>' +
                '<td>' + esc(r.full_name || '(no name)') + '<br /><span class="muted">' + esc(r.phone) + ' • ' + esc(r.city || '-') + '</span></td>' +
                '<td>' + esc(r.media_type) + '</td>' +
                '<td><a href="' + esc(r.media_url) + '" target="_blank" rel="noopener">open media</a></td>' +
                '<td>' + esc((r.caption || '').substring(0, 140)) + '</td>' +
                '<td><span class="tag ' + statusTag + '">' + esc(r.admin_status) + '</span></td>' +
                '<td>';

            if (r.admin_status === 'pending') {
                table += '<form method="post" action="/admin/community/submissions/' + esc(r.id) + '/approve/" style="margin-bottom:8px">' +
                    '<textarea name="note" placeholder="Optional note"></textarea>' +
                    '<button type="submit">Approve</button></form>' +
                    '<form method="post" action="/admin/community/submissions/' + esc(r.id) + '/reject/">' +
                    '<textarea name="note" placeholder="Why rejected"></textarea>' +
                    '<button type="submit" class="danger">Reject</button></form>';
            } else {
                table += '<span class="muted">Reviewed by ' + esc(r.reviewed_by || 'admin') + '</span>';
            }

            table += '</td></tr>';
        }
        table += '</tbody></table></div>';

        var html = '' +
            '<h1>Moderation Queue</h1>' +
            '<p class="sub">Visibility media moderation for WhatsApp status publication.</p>' +
            filter + table;

        ctrl.content(panelPage('Moderation Queue', session, html), 'text/html');
    });
}

function moderate(ctrl, id, status) {
    var session = requireAdmin(ctrl);
    if (!session) return;

    var community = MODULE('community');
    var note = (ctrl.body && ctrl.body.note) ? String(ctrl.body.note).trim().substring(0, 1000) : '';

    community.adminModerateSubmission(id, status, note, session.user || 'admin', function(err) {
        if (err) {
            ctrl.content(panelPage('Moderation Error', session,
                '<h1>Moderation Error</h1><p class="badtxt">' + esc(err.message) + '</p><p><a href="/admin/community/submissions/">Back</a></p>'), 'text/html');
            return;
        }
        ctrl.redirect('/admin/community/submissions/?status=pending');
    });
}

function action_submission_approve(id) {
    moderate(this, id, 'approved');
}

function action_submission_reject(id) {
    moderate(this, id, 'rejected');
}

function action_members() {
    var ctrl = this;
    var session = requireAdmin(ctrl);
    if (!session) return;

    var q = ctrl.query || {};
    var limit = Math.min(Math.max(toInt(q.limit, 50), 1), 200);
    var offset = Math.max(toInt(q.offset, 0), 0);

    MODULE('community').adminListMembers(limit, offset, function(err, rows) {
        if (err) {
            ctrl.content(panelPage('Members', session,
                '<h1>Members</h1><p class="badtxt">Unable to load members: ' + esc(err.message) + '</p>'), 'text/html');
            return;
        }

        var table = '<div class="table-wrap"><table><thead><tr>' +
            '<th>ID</th><th>Phone</th><th>Name</th><th>Type</th><th>City</th><th>Tags</th><th>Marketing</th><th>Updated</th>' +
            '</tr></thead><tbody>';

        if (!rows.length) table += '<tr><td colspan="8" class="muted">No members yet.</td></tr>';

        for (var i = 0; i < rows.length; i++) {
            var r = rows[i];
            table += '<tr>' +
                '<td>' + esc(r.id) + '</td>' +
                '<td>' + esc(r.phone) + '</td>' +
                '<td>' + esc(r.full_name || '-') + '</td>' +
                '<td>' + esc(r.member_type || '-') + '</td>' +
                '<td>' + esc(r.city || '-') + '</td>' +
                '<td>' + esc((r.domain_tags || '').substring(0, 120)) + '</td>' +
                '<td>' + (r.marketing_opt_in ? '<span class="oktxt">opt-in</span>' : '<span class="badtxt">opt-out</span>') + '</td>' +
                '<td>' + esc(r.updated_at || '') + '</td>' +
                '</tr>';
        }

        table += '</tbody></table></div>';

        var html = '' +
            '<h1>Community Members</h1>' +
            '<p class="sub">Current member directory and segmentation base for recommendations.</p>' +
            table;

        ctrl.content(panelPage('Community Members', session, html), 'text/html');
    });
}

function action_analytics() {
    var ctrl = this;
    var session = requireAdmin(ctrl);
    if (!session) return;

    MODULE('community').adminStats(function(err, stats) {
        if (err) {
            ctrl.content(panelPage('Analytics', session,
                '<h1>Analytics</h1><p class="badtxt">Unable to load analytics: ' + esc(err.message) + '</p>'), 'text/html');
            return;
        }

        var invites = stats.invites_7d || 0;
        var clicks = stats.clicks_7d || 0;
        var joins = stats.joins_7d || 0;
        var clickRate = invites ? ((clicks / invites) * 100).toFixed(1) : '0.0';
        var joinRate = invites ? ((joins / invites) * 100).toFixed(1) : '0.0';
        var clickToJoin = clicks ? ((joins / clicks) * 100).toFixed(1) : '0.0';

        var html = '' +
            '<h1>Analytics</h1>' +
            '<p class="sub">Operational conversion metrics for community growth funnel.</p>' +
            '<div class="grid">' +
            '<div class="metric"><span class="muted">Invites 7d</span><b>' + esc(invites) + '</b></div>' +
            '<div class="metric"><span class="muted">Clicks 7d</span><b>' + esc(clicks) + '</b></div>' +
            '<div class="metric"><span class="muted">Joins 7d</span><b>' + esc(joins) + '</b></div>' +
            '<div class="metric"><span class="muted">Pending Moderation</span><b>' + esc(stats.submissions_pending || 0) + '</b></div>' +
            '</div>' +
            '<div class="note" style="margin-top:14px">' +
            '<p><b>Invite to click:</b> ' + esc(clickRate) + '%</p>' +
            '<p><b>Invite to join:</b> ' + esc(joinRate) + '%</p>' +
            '<p><b>Click to join:</b> ' + esc(clickToJoin) + '%</p>' +
            '</div>';

        ctrl.content(panelPage('Community Analytics', session, html), 'text/html');
    });
}

function action_contacts() {
    var ctrl = this;
    var session = requireAdmin(ctrl);
    if (!session) return;

    var q = ctrl.query || {};
    var limit = Math.min(Math.max(toInt(q.limit, 100), 1), 300);
    var offset = Math.max(toInt(q.offset, 0), 0);
    var search = q.q ? String(q.q).trim() : '';
    var source = q.source ? String(q.source).trim() : 'all';
    var status = q.status ? String(q.status).trim() : '';
    var contacts = MODULE('contacts');

    contacts.adminStats(function(errStats, stats) {
        if (errStats) {
            ctrl.content(panelPage('Contacts', session,
                '<h1>Contacts</h1><p class="badtxt">Unable to load contact stats: ' + esc(errStats.message) + '</p>'), 'text/html');
            return;
        }

        contacts.adminRecentSyncs(8, function(errSyncs, syncs) {
            if (errSyncs) {
                ctrl.content(panelPage('Contacts', session,
                    '<h1>Contacts</h1><p class="badtxt">Unable to load sync logs: ' + esc(errSyncs.message) + '</p>'), 'text/html');
                return;
            }

            contacts.adminListContacts({
                limit: limit,
                offset: offset,
                q: search,
                source: source
            }, function(errRows, rows) {
                if (errRows) {
                    ctrl.content(panelPage('Contacts', session,
                        '<h1>Contacts</h1><p class="badtxt">Unable to load contacts: ' + esc(errRows.message) + '</p>'), 'text/html');
                    return;
                }

                var notice = '';
                if (status === 'ok') notice = '<p class="oktxt">Contacts sync launched successfully.</p>';
                if (status === 'err') notice = '<p class="badtxt">Contacts sync failed. Check logs below.</p>';

                var filters = '' +
                    '<form method="get" action="/admin/community/contacts/" class="row" style="margin:10px 0 12px">' +
                    '<input type="text" name="q" value="' + esc(search) + '" placeholder="Search phone or name" style="max-width:280px" />' +
                    '<select name="source" style="max-width:240px">' +
                    '<option value="all"' + (source === 'all' ? ' selected' : '') + '>All sources</option>' +
                    '<option value="webhook_direct_sender"' + (source === 'webhook_direct_sender' ? ' selected' : '') + '>Direct sender</option>' +
                    '<option value="webhook_group_sender"' + (source === 'webhook_group_sender' ? ' selected' : '') + '>Group sender</option>' +
                    '<option value="webhook_group_member"' + (source === 'webhook_group_member' ? ' selected' : '') + '>Group member (webhook)</option>' +
                    '<option value="webhook_shared_contact"' + (source === 'webhook_shared_contact' ? ' selected' : '') + '>Shared contact</option>' +
                    '<option value="zapwize_group_sync"' + (source === 'zapwize_group_sync' ? ' selected' : '') + '>Zapwize sync</option>' +
                    '</select>' +
                    '<button type="submit">Filter</button>' +
                    '</form>';

                var syncButton = '' +
                    '<form method="post" action="/admin/community/contacts/sync/" style="margin:10px 0 14px">' +
                    '<label>Optional group chat IDs (comma or newline separated)</label>' +
                    '<textarea name="group_ids" placeholder="1203630xxxx@g.us&#10;1203630yyyy@g.us"></textarea>' +
                    '<button type="submit">Sync Group Members From Zapwize</button>' +
                    '</form>';

                var cards = '' +
                    '<div class="grid">' +
                    '<div class="metric"><span class="muted">Total Contacts</span><b>' + esc(stats.contacts_total || 0) + '</b></div>' +
                    '<div class="metric"><span class="muted">Message Senders</span><b>' + esc(stats.senders_total || 0) + '</b></div>' +
                    '<div class="metric"><span class="muted">Group Members</span><b>' + esc(stats.group_members_total || 0) + '</b></div>' +
                    '<div class="metric"><span class="muted">Membership Links</span><b>' + esc(stats.memberships_total || 0) + '</b></div>' +
                    '</div>' +
                    '<p class="note" style="margin-top:12px">Sync runs in last 7 days: <b>' + esc(stats.sync_runs_7d || 0) + '</b>.</p>';

                var table = '<div class="table-wrap"><table><thead><tr>' +
                    '<th>Phone</th><th>Name</th><th>Source</th><th>Sender Msgs</th><th>Groups</th><th>Last Message</th><th>Last Seen</th>' +
                    '</tr></thead><tbody>';
                if (!rows.length) table += '<tr><td colspan="7" class="muted">No contacts captured yet.</td></tr>';
                for (var i = 0; i < rows.length; i++) {
                    var r = rows[i];
                    table += '<tr>' +
                        '<td>' + esc(r.phone) + '</td>' +
                        '<td>' + esc(r.pushname || '-') + '</td>' +
                        '<td><span class="tag">' + esc(r.last_source || '-') + '</span></td>' +
                        '<td>' + esc(r.from_message_count || 0) + '</td>' +
                        '<td>' + esc(r.group_count || 0) + '</td>' +
                        '<td>' + esc(r.last_message_at || '-') + '</td>' +
                        '<td>' + esc(r.last_seen_at || '-') + '</td>' +
                        '</tr>';
                }
                table += '</tbody></table></div>';

                var syncTable = '<div class="table-wrap" style="margin-top:14px"><table><thead><tr>' +
                    '<th>When</th><th>Trigger</th><th>Status</th><th>Groups</th><th>Members</th><th>Upserts</th><th>Error</th>' +
                    '</tr></thead><tbody>';
                if (!syncs.length) syncTable += '<tr><td colspan="7" class="muted">No sync history yet.</td></tr>';
                for (var j = 0; j < syncs.length; j++) {
                    var s = syncs[j];
                    var cls = s.status === 'success' ? 'ok' : (s.status === 'error' ? 'bad' : '');
                    syncTable += '<tr>' +
                        '<td>' + esc(s.created_at || '') + '</td>' +
                        '<td>' + esc(s.trigger_type || '-') + '</td>' +
                        '<td><span class="tag ' + cls + '">' + esc(s.status || '-') + '</span></td>' +
                        '<td>' + esc(s.groups_scanned || 0) + '</td>' +
                        '<td>' + esc(s.members_seen || 0) + '</td>' +
                        '<td>' + esc(s.contacts_upserted || 0) + '</td>' +
                        '<td>' + esc((s.error_message || '').substring(0, 140)) + '</td>' +
                        '</tr>';
                }
                syncTable += '</tbody></table></div>';

                var html = '' +
                    '<h1>Contacts</h1>' +
                    '<p class="sub">Capture and track all reachable contacts from direct chats and groups where the bot is present.</p>' +
                    notice + cards + syncButton + filters + table + syncTable;

                ctrl.content(panelPage('Contacts', session, html), 'text/html');
            });
        });
    });
}

function action_contacts_sync() {
    var ctrl = this;
    var session = requireAdmin(ctrl);
    if (!session) return;

    var contacts = MODULE('contacts');
    var body = ctrl.body || {};
    var raw = String(body.group_ids || '').trim();
    var groupIds = [];
    if (raw) {
        var parts = raw.split(/[\n,\s]+/);
        for (var i = 0; i < parts.length; i++) {
            var x = String(parts[i] || '').trim();
            if (!x) continue;
            groupIds.push(x);
        }
    }

    contacts.syncFromZapwizeGroups({
        triggerType: 'manual_admin',
        groupIds: groupIds
    }, function(err) {
        if (err) {
            ctrl.redirect('/admin/community/contacts/?status=err');
            return;
        }
        ctrl.redirect('/admin/community/contacts/?status=ok');
    });
}

function action_model_metrics() {
    var ctrl = this;
    var session = requireAdmin(ctrl);
    if (!session) return;

    var q = ctrl.query || {};
    var capability = String(q.capability || '').trim();
    var plan = String(q.plan || '').trim().toLowerCase();
    var model = String(q.model || '').trim();
    var dateFrom = String(q.date_from || '').trim();
    var dateTo = String(q.date_to || '').trim();
    var topLimit = Math.min(Math.max(toInt(q.top_limit, 20), 1), 100);
    var failLimit = Math.min(Math.max(toInt(q.fail_limit, 30), 1), 200);
    var filters = {
        capability: capability,
        plan: plan,
        model: model,
        dateFrom: dateFrom,
        dateTo: dateTo
    };
    var mm = MODULE('modelmetrics');

    if (!mm) {
        ctrl.content(panelPage('Model Metrics', session,
            '<h1>Model Metrics</h1><p class="badtxt">Model metrics module unavailable.</p>'), 'text/html');
        return;
    }

    mm.adminOverview(filters, function(errOverview, overview) {
        if (errOverview) {
            ctrl.content(panelPage('Model Metrics', session,
                '<h1>Model Metrics</h1><p class="badtxt">Unable to load overview: ' + esc(errOverview.message) + '</p>'), 'text/html');
            return;
        }

        mm.adminTopModels(topLimit, filters, function(errTop, topRows) {
            if (errTop) {
                ctrl.content(panelPage('Model Metrics', session,
                    '<h1>Model Metrics</h1><p class="badtxt">Unable to load model stats: ' + esc(errTop.message) + '</p>'), 'text/html');
                return;
            }

            mm.adminRecentFailures(failLimit, filters, function(errFail, failRows) {
                if (errFail) {
                    ctrl.content(panelPage('Model Metrics', session,
                        '<h1>Model Metrics</h1><p class="badtxt">Unable to load failures: ' + esc(errFail.message) + '</p>'), 'text/html');
                    return;
                }

                var total = parseInt(overview.total_calls || 0, 10) || 0;
                var ok = parseInt(overview.success_calls || 0, 10) || 0;
                var fail = parseInt(overview.failed_calls || 0, 10) || 0;
                var fallbackCalls = parseInt(overview.fallback_calls || 0, 10) || 0;
                var successRate = total > 0 ? ((ok / total) * 100).toFixed(1) : '0.0';
                var fallbackRate = total > 0 ? ((fallbackCalls / total) * 100).toFixed(1) : '0.0';

                var cards = '' +
                    '<div class="grid">' +
                    '<div class="metric"><span class="muted">Total Calls</span><b>' + esc(total) + '</b></div>' +
                    '<div class="metric"><span class="muted">Success Rate</span><b>' + esc(successRate) + '%</b></div>' +
                    '<div class="metric"><span class="muted">Fallback Rate</span><b>' + esc(fallbackRate) + '%</b></div>' +
                    '<div class="metric"><span class="muted">Avg Latency</span><b>' + esc(overview.avg_latency_ms || 0) + 'ms</b></div>' +
                    '<div class="metric"><span class="muted">Failures</span><b>' + esc(fail) + '</b></div>' +
                    '<div class="metric"><span class="muted">Filtered Cost</span><b>$' + esc(overview.cost_total || 0) + '</b></div>' +
                    '<div class="metric"><span class="muted">Fallback Calls</span><b>' + esc(fallbackCalls) + '</b></div>' +
                    '</div>';

                var capabilityOptions = ['chat', 'asr', 'tts', 'vision', 'ocr', 'image_gen'];
                var capHtml = '<option value="">All capabilities</option>';
                for (var c = 0; c < capabilityOptions.length; c++) {
                    var cap = capabilityOptions[c];
                    capHtml += '<option value="' + esc(cap) + '"' + (capability === cap ? ' selected' : '') + '>' + esc(cap) + '</option>';
                }

                var filtersBox = '' +
                    '<form method="get" action="/admin/community/model-metrics/" style="margin:10px 0 14px">' +
                    '<div class="row">' +
                    '<div style="min-width:180px;flex:1"><label>Capability</label><select name="capability">' + capHtml + '</select></div>' +
                    '<div style="min-width:140px;flex:1"><label>Plan</label><select name="plan">' +
                    '<option value="">All plans</option>' +
                    '<option value="free"' + (plan === 'free' ? ' selected' : '') + '>free</option>' +
                    '<option value="pro"' + (plan === 'pro' ? ' selected' : '') + '>pro</option>' +
                    '</select></div>' +
                    '<div style="min-width:180px;flex:1"><label>Model contains</label><input type="text" name="model" value="' + esc(model) + '" placeholder="Qwen / FLUX / whisper..." /></div>' +
                    '<div style="min-width:170px;flex:1"><label>Date from</label><input type="date" name="date_from" value="' + esc(dateFrom) + '" /></div>' +
                    '<div style="min-width:170px;flex:1"><label>Date to</label><input type="date" name="date_to" value="' + esc(dateTo) + '" /></div>' +
                    '</div>' +
                    '<div class="row" style="margin-top:8px">' +
                    '<div style="min-width:130px"><label>Top Models Limit</label><input type="number" name="top_limit" min="1" max="100" value="' + esc(topLimit) + '" /></div>' +
                    '<div style="min-width:130px"><label>Failures Limit</label><input type="number" name="fail_limit" min="1" max="200" value="' + esc(failLimit) + '" /></div>' +
                    '<div style="display:flex;align-items:flex-end;gap:8px">' +
                    '<button type="submit">Apply Filters</button>' +
                    '<a href="/admin/community/model-metrics/" style="display:inline-block;padding:8px 12px;border-radius:10px;background:#eef3ff;border:1px solid #cfdcf5;color:#0d2a5b;text-decoration:none;font-weight:700">Reset</a>' +
                    '</div>' +
                    '</div>' +
                    '</form>';

                var topTable = '<div class="table-wrap" style="margin-top:14px"><table><thead><tr>' +
                    '<th>Model</th><th>Capability</th><th>Calls</th><th>Success</th><th>Fail</th><th>Avg Latency</th><th>Total Cost</th>' +
                    '</tr></thead><tbody>';
                if (!topRows.length) topTable += '<tr><td colspan="7" class="muted">No model logs yet.</td></tr>';
                for (var i = 0; i < topRows.length; i++) {
                    var r = topRows[i];
                    topTable += '<tr>' +
                        '<td>' + esc(r.model_id) + '</td>' +
                        '<td><span class="tag">' + esc(r.capability) + '</span></td>' +
                        '<td>' + esc(r.calls || 0) + '</td>' +
                        '<td><span class="oktxt">' + esc(r.ok_calls || 0) + '</span></td>' +
                        '<td><span class="badtxt">' + esc(r.fail_calls || 0) + '</span></td>' +
                        '<td>' + esc(r.avg_latency_ms || 0) + 'ms</td>' +
                        '<td>$' + esc(r.cost_total || 0) + '</td>' +
                        '</tr>';
                }
                topTable += '</tbody></table></div>';

                var failTable = '<div class="table-wrap" style="margin-top:14px"><table><thead><tr>' +
                    '<th>When</th><th>Model</th><th>Capability</th><th>Plan</th><th>Attempt</th><th>Error</th><th>Message</th>' +
                    '</tr></thead><tbody>';
                if (!failRows.length) failTable += '<tr><td colspan="7" class="muted">No failures recorded.</td></tr>';
                for (var j = 0; j < failRows.length; j++) {
                    var f = failRows[j];
                    failTable += '<tr>' +
                        '<td>' + esc(f.created_at || '') + '</td>' +
                        '<td>' + esc(f.model_id || '-') + '</td>' +
                        '<td><span class="tag">' + esc(f.capability || '-') + '</span></td>' +
                        '<td>' + esc(f.plan || '-') + '</td>' +
                        '<td>' + esc(f.attempt_index || 0) + '</td>' +
                        '<td><span class="tag bad">' + esc(f.error_code || '-') + '</span></td>' +
                        '<td>' + esc((f.error_message || '').substring(0, 160)) + '</td>' +
                        '</tr>';
                }
                failTable += '</tbody></table></div>';

                var html = '' +
                    '<h1>Model Metrics</h1>' +
                    '<p class="sub">Reliability, fallback, latency, and cost telemetry across AI model calls.</p>' +
                    filtersBox +
                    cards +
                    '<h1 style="margin-top:16px">Top Models</h1>' +
                    '<p class="sub">Most-used models across capabilities.</p>' +
                    topTable +
                    '<h1 style="margin-top:16px">Recent Failures</h1>' +
                    '<p class="sub">Latest failed model calls for debugging and tuning fallback policy.</p>' +
                    failTable;

                ctrl.content(panelPage('Model Metrics', session, html), 'text/html');
            });
        });
    });
}
