# TASS Community Feature Plan

## 1. Objective
Build a professional **TASS Community** system that:
1. Gets explicit user consent to join.
2. Converts chat users into community members through concise WhatsApp messaging.
3. Collects structured member profiles via web form.
4. Supports business visibility (catalog + recommendation surface in chats).
5. Runs a daily random “visibility winner” workflow with user approval, media upload, admin moderation, and 24h publication.

This must work within WhatsApp constraints and remain simple, fast, and reliable.

---

## 2. Product Scope
### 2.1 Core journeys
1. Community invitation from bot in WhatsApp.
2. User taps short link -> opens membership form.
3. User submits profile (individual/service/shop).
4. If shop/service: user can add catalog entries.
5. Data becomes searchable by agents/tools for recommendations.
6. Daily system picks a random eligible member as winner.
7. Winner gets WhatsApp message + accept/decline link.
8. If accepted: upload one media (flyer/image/video) + short promo text.
9. Admin approves/rejects.
10. If approved: publish to board + WhatsApp status for 24h.

### 2.2 Out of scope (phase 1)
1. Complex payments inside community feature.
2. Multi-language custom translations beyond FR/EN templates.
3. Full social feed/commenting.

---

## 3. Architecture Additions
## 3.1 New modules
1. `modules/community.js`
- Consent status checks.
- Invite message generation.
- Eligibility logic for winner draw.
- Recommendation query API.

2. `modules/community_reco.js`
- Search ranking for member suggestions by domain/keywords/location.

3. `modules/community_campaign.js`
- Scheduler for invite nudges + daily winner draw.

## 3.2 New controllers
1. `controllers/community.js`
- Public member form routes.
- Winner accept/decline routes.
- Winner media upload route.

2. `controllers/community_admin.js`
- Admin listing/review/approve/reject endpoints/pages.

3. Reuse existing shortener controller for all campaign/form links.

## 3.3 New background jobs
1. Daily winner selection cron.
2. Winner expiry cleanup (24h visibility end).
3. Reminder jobs (pending acceptance, pending admin review).

---

## 4. Data Model (PostgreSQL)
Create migration(s) for:

1. `community_members`
- `id`, `phone` (unique), `full_name`, `language`, `city`, `country`, `consent_joined_at`
- `member_type` (`individual`, `service`, `shop`)
- `domain_tags` (text[] or normalized table)
- `description`
- `catalog_enabled` (bool)
- `active` (bool)
- `created_at`, `updated_at`

2. `community_catalog_items`
- `id`, `member_id`
- `title`, `description`, `price_label` (optional), `category`, `keywords`
- `media_url` (optional)
- `active`
- timestamps

3. `community_winner_draws`
- `id`, `member_id`, `draw_date`, `status`
- statuses: `selected`, `declined`, `accepted`, `submitted`, `approved`, `rejected`, `published`, `expired`
- `accept_token`, `decision_at`
- `created_at`, `updated_at`

4. `community_visibility_submissions`
- `id`, `draw_id`, `member_id`
- `media_type` (`image` or `video`), `media_url`, `caption`
- `admin_status` (`pending`, `approved`, `rejected`)
- `admin_note`, `reviewed_by`, `reviewed_at`
- `publish_start_at`, `publish_end_at`

5. `community_reco_logs`
- `id`, `phone_requester`, `query`, `member_id_recommended`, `context`, `created_at`

6. `community_invite_logs`
- `id`, `phone`, `campaign_type`, `sent_at`, `clicked_at`, `joined_at`

Indexes:
1. `community_members(phone) unique`
2. `community_members(active, member_type)`
3. `community_catalog_items(member_id, active)`
4. `community_winner_draws(draw_date, status)`
5. full-text / trigram index for `domain_tags + description + catalog keywords`.

---

## 5. Web Routes & Forms
## 5.1 Public member routes
1. `GET /community/join/{token}/`
- Token bound to phone + expiry.
- Renders professional responsive form.

2. `POST /community/join/{token}/`
- Validates + stores member profile.
- Marks consent joined.

3. `GET /community/catalog/{token}/`
4. `POST /community/catalog/{token}/`
- Manage catalog entries (phase 1 can be add-only + list).

## 5.2 Winner decision routes
1. `GET /community/winner/{token}/`
- Shows congratulations + accept/decline buttons.

2. `POST /community/winner/{token}/decision`
- Accept or decline.

3. `GET /community/winner/{token}/upload`
4. `POST /community/winner/{token}/upload`
- Upload exactly one media (image/video) + caption.
- Enforce file size/type constraints.

## 5.3 Admin routes
1. `GET /admin/community/submissions`
2. `POST /admin/community/submissions/{id}/approve`
3. `POST /admin/community/submissions/{id}/reject`
4. `GET /admin/community/members`
5. `GET /admin/community/analytics`

Admin auth:
1. Require admin token/session middleware.
2. Log all moderation actions.

---

## 6. WhatsApp Bot Conversation Flow
## 6.1 Invite pitch style (FR/EN)
Requirements:
1. Friendly, concise, business-oriented.
2. Emphasize 10k users, free visibility, community trust.
3. Always include short link.
4. Never spam: respect cooldown and opt-out.

Template concept:
1. Hook: “Tu veux plus de visibilité gratuite ?”
2. Value: “10k membres, recommandations réelles.”
3. Action: “Rejoins ici: short_url”
4. Optional command: “Réponds STOPCOMMUNAUTE pour ne plus recevoir ces messages.”

## 6.2 Agent behavior updates
Prompt/system behavior additions:
1. If user asks for services/products -> first search community members/catalog.
2. If matching member exists -> recommend with short details + disclaimer “info fournie par membre”.
3. If no match -> fallback to web/tool flow.
4. When relevant and user not a member -> suggest joining with short link.

## 6.3 User controls
1. Join consent explicit checkbox in form.
2. Opt-out keyword in WhatsApp: `STOPCOMMUNAUTE`.
3. Re-enable keyword: `STARTCOMMUNAUTE`.

---

## 7. Recommendation Engine (Agent + Script)
## 7.1 Search strategy
1. Normalize user need text (domain, location, intent).
2. Query active members + catalog by tags/keywords.
3. Rank by:
- domain match score
- city proximity (if present)
- catalog freshness/activity
- approved visibility history

## 7.2 Tool surface
Add tool definitions:
1. `findCommunityProviders(query, city, category)`
2. `getCommunityJoinLink()`

The model uses these tools before generic web search for local services.

---

## 8. Daily Winner Workflow
## 8.1 Selection rules
1. Daily at configured time.
2. Eligible = active member + consent + not winner in last N days + not pending submission.
3. Random draw with fairness constraints.

## 8.2 Winner messaging
1. Send congratulations message with decision link.
2. If no response in X hours -> reminder.
3. If declined -> draw optional alternate winner or skip day.

## 8.3 Submission constraints
1. One media only (image/video).
2. Max size and duration limits.
3. Caption length limit.

## 8.4 Moderation and publication
1. Admin approves/rejects.
2. On approve:
- publish on web “community board”
- post on WhatsApp status via Zapwize integration
- set 24h expiry
3. Auto-expire after 24h.

---

## 9. WhatsApp Status Publishing Integration
Implement `modules/status_campaign.js`:
1. `publishWinnerSubmission(submissionId)`
- Pull approved media.
- Send to status endpoint (Zapwize status publish API).
- Persist external status id.

2. `expireWinnerPublication()`
- mark expired in DB.
- optionally call status remove endpoint if available.

If API lacks status posting endpoint:
1. Keep submission in “approved queue”.
2. Provide admin action to manually publish with deep link or operator tooling.

---

## 10. Link Strategy (Short URLs)
Use current shortener tables/controllers for:
1. Join form links (`/u/{code}` -> `/community/join/{token}`)
2. Winner decision links
3. Winner upload links

Rules:
1. Reuse stable short links per user/scope where possible.
2. Rotating secure tokens behind short links.

---

## 11. Security, Compliance, Abuse Prevention
1. Form CSRF protection and server validation.
2. Upload antivirus + MIME verification.
3. Rate limits for form submissions and winner actions.
4. Consent logs with timestamp/IP/user-agent.
5. Data retention policy and delete request path.
6. Profanity/content moderation on captions/media.

---

## 12. Admin Exploitability & Reporting
Admin dashboards should answer:
1. Total members / active members.
2. Join conversion rate from WhatsApp invites.
3. Top domains/categories.
4. Recommendation usage and click-through.
5. Winner participation rate (accept/decline/submitted/approved).
6. Status campaign reach proxies (clicks, inquiries).

Export support:
1. CSV export for members/catalog/winner history.
2. Audit logs for moderation decisions.

---

## 13. Implementation Phases
## Phase 1 (MVP, production-safe)
1. DB schema + migrations.
2. Join form + consent save.
3. Bot invite message + short links.
4. Community search tool for recommendations.
5. Daily winner draw + accept/decline + upload.
6. Admin approval UI/API.
7. Publish to board + status (or approved queue fallback).

## Phase 2
1. Rich catalog management UI.
2. Better ranking signals and analytics.
3. Multi-language UX polish.
4. A/B testing invite templates.

## Phase 3
1. Sponsored placements (optional).
2. CRM automation and cohort campaigns.
3. Reputation score/reviews.

---

## 14. Technical Deliverables Checklist
1. `controllers/community.js`
2. `controllers/community_admin.js`
3. `modules/community.js`
4. `modules/community_reco.js`
5. `modules/community_campaign.js`
6. `modules/status_campaign.js`
7. DB migration SQL for all new tables/indexes.
8. Prompt/tool updates in `resources/prompt.js` + `resources/tools.js`.
9. Scheduler hooks in `definitions/`.
10. Test coverage (unit + integration).

---

## 15. KPI Targets (First 60 Days)
1. Join conversion >= 12% of invited users.
2. 30% of members add domain/catalog information.
3. >= 1 approved winner publication/day.
4. >= 20% recommendation response usefulness feedback positive.
5. Opt-out rate < 3% per month.

---

## 16. Open Decisions To Validate Together
1. Exact admin stack: server-rendered pages vs separate frontend.
2. Status publish API availability and capabilities in Zapwize.
3. Fairness rules for winner draw (cooldown window in days).
4. Allowed media policy and moderation SLA.
5. Legal text for consent and visibility rights.

