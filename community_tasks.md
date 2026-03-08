# Community Phase-1 Task Board

## Objective
Ship a production-ready Phase-1 of TASS Community with consented onboarding, recommendation-ready member data, daily winner flow, admin moderation, and status publication pipeline.

---

## Milestone A: Schema & Core Domain
### A1. DB migration: community entities
Status: `todo`
Files:
1. `definitions/db.js`

Tasks:
1. Add tables:
- `community_members`
- `community_catalog_items`
- `community_winner_draws`
- `community_visibility_submissions`
- `community_reco_logs`
- `community_invite_logs`
2. Add constraints/indexes:
- unique `community_members(phone)`
- lookup indexes for status and draw dates
- full-text/trigram-friendly columns for search
3. Add compatibility guards:
- `ALTER TABLE ... ADD COLUMN IF NOT EXISTS ...` when extending existing tables

Acceptance:
1. App starts with `PostgreSQL schema ready` on both fresh DB and existing DB.
2. No migration failure on second startup.

---

### A2. Community module skeleton
Status: `todo`
Files:
1. `modules/community.js`

Tasks:
1. Implement APIs:
- `getMemberByPhone(phone)`
- `upsertMember(payload)`
- `setCommunityOpt(phone, enabled)`
- `isEligibleForWinner(phone)`
- `logInvite(phone, campaignType)`
2. Keep all SQL parameterized.
3. Add redis cache keys for member lookup hot path.

Acceptance:
1. CRUD flows work from unit tests and manual API calls.
2. No uncaught errors when member does not exist.

---

## Milestone B: Public Community Routes (Professional Forms)
### B1. Join consent flow
Status: `todo`
Files:
1. `controllers/community.js`
2. `modules/shortener.js` (reuse)

Routes:
1. `GET /community/join/{token}/`
2. `POST /community/join/{token}/`

Tasks:
1. Token validation (phone-bound, expiry-bound).
2. Professional responsive HTML form (name, city, domain, type, description, consent checkbox).
3. Save to `community_members`.
4. Mark invite log conversion.

Acceptance:
1. Invalid/expired token rejected cleanly.
2. Valid submit persists member and returns success screen.

---

### B2. Winner decision and upload flow
Status: `todo`
Files:
1. `controllers/community.js`
2. `modules/mediastore.js` (reuse or extend)

Routes:
1. `GET /community/winner/{token}/`
2. `POST /community/winner/{token}/decision`
3. `GET /community/winner/{token}/upload`
4. `POST /community/winner/{token}/upload`

Tasks:
1. Accept/decline update on `community_winner_draws`.
2. Upload one media only (`image` or `video`), enforce size/type limits.
3. Create `community_visibility_submissions` with `pending` status.

Acceptance:
1. Cannot upload before acceptance.
2. Upload rejects invalid media and oversized files.
3. Pending submission appears in admin queue.

---

## Milestone C: Admin Moderation & Operations
### C1. Admin moderation endpoints
Status: `todo`
Files:
1. `controllers/community_admin.js`

Routes:
1. `GET /admin/community/submissions`
2. `POST /admin/community/submissions/{id}/approve`
3. `POST /admin/community/submissions/{id}/reject`

Tasks:
1. Protect routes with admin auth middleware.
2. Approve/reject with note + reviewer.
3. Persist moderation logs.

Acceptance:
1. Unauthorized access blocked.
2. Approved submissions transition to publishable state.

---

### C2. Publication board endpoint
Status: `todo`
Files:
1. `controllers/community.js`

Routes:
1. `GET /community/board/`

Tasks:
1. Render active approved/published submissions.
2. Hide expired/disabled entries.

Acceptance:
1. Only valid current entries are visible.

---

## Milestone D: Agent/Chat Integration
### D1. Tooling for recommendations
Status: `todo`
Files:
1. `resources/tools.js`
2. `modules/orchestrator.js`
3. `modules/community_reco.js`

Tasks:
1. Add tool definitions:
- `findCommunityProviders`
- `getCommunityJoinLink`
2. Implement orchestrator handlers:
- query community DB by domain/keywords/city
- return concise recommendation bullets
3. Log recommendation events to `community_reco_logs`.

Acceptance:
1. When user asks for services/products, community results can be returned.
2. Tool path works in model loop without regressions.

---

### D2. Prompt updates for community marketing
Status: `todo`
Files:
1. `resources/prompt.js`

Tasks:
1. Add concise behavior instructions:
- suggest community join when relevant
- avoid spam/repetition
- keep message short and friendly
2. Include rules for explaining winner visibility flow clearly.

Acceptance:
1. Replies include join CTA only when contextually relevant.
2. Tone remains concise/human.

---

## Milestone E: Campaign Automation
### E1. Invite campaign scheduler
Status: `todo`
Files:
1. `definitions/community_campaign.js`
2. `modules/community.js`
3. `modules/subscription.js` (reuse short links)

Tasks:
1. Randomized batch invite with cooldown windows.
2. Respect opt-out flags.
3. Send short-link join CTA.

Acceptance:
1. No duplicate invite spam.
2. Invite logs updated correctly.

---

### E2. Daily winner draw scheduler
Status: `todo`
Files:
1. `definitions/community_campaign.js`
2. `modules/community.js`

Tasks:
1. Once daily random winner among eligible members.
2. Generate decision link via shortener.
3. Send congrats WhatsApp message.
4. Handle no-eligible-user case gracefully.

Acceptance:
1. Exactly one selected winner/day (or explicit no-winner log).
2. Winner receives actionable link.

---

## Milestone F: Status Publication Integration
### F1. Publish approved winner to WhatsApp status
Status: `todo`
Files:
1. `modules/status_campaign.js`
2. `modules/zapwize.js` (extend if endpoint needed)
3. `definitions/community_campaign.js`

Tasks:
1. On admin approval, queue publication.
2. Publish media/caption to status.
3. Store `publish_start_at`, `publish_end_at` (+ external id if available).
4. Auto-expire at +24h.

Acceptance:
1. Approved media appears in status flow.
2. Records auto-expire after 24 hours.

---

## Milestone G: Security, Limits, and Reliability
### G1. Security and abuse controls
Status: `todo`
Files:
1. `controllers/community.js`
2. `controllers/community_admin.js`
3. `modules/safety.js` (if needed)

Tasks:
1. CSRF on form posts.
2. Rate limit public endpoints by IP/phone/token.
3. Validate MIME signatures server-side for uploads.
4. Add antivirus hook placeholder API if available.

Acceptance:
1. Invalid uploads/abuse attempts blocked with clear errors.
2. Token replay prevented.

---

### G2. Observability
Status: `todo`
Files:
1. `definitions/logger.js`
2. `controllers/webhook.js`
3. new `definitions/community_metrics.js` (optional)

Tasks:
1. Add structured logs for campaign sends, joins, winner lifecycle, moderation.
2. Add health indicators for campaign and publication jobs.

Acceptance:
1. Operational issues diagnosable from logs without exposing PII.

---

## Milestone H: Tests & CI Expansion
### H1. Unit tests
Status: `todo`
Files:
1. `tests/community.*.test.js`

Tasks:
1. Member upsert/lookup logic.
2. Winner eligibility and draw fairness constraints.
3. Recommendation query behavior.

Acceptance:
1. Deterministic passing tests in CI.

---

### H2. Integration tests
Status: `todo`
Files:
1. `tests/community_flow.test.js`

Tasks:
1. Join flow (token -> form -> save).
2. Winner flow (draw -> decision -> upload -> admin approve).
3. Publication lifecycle transitions.

Acceptance:
1. End-to-end flow passes with mocks.

---

## Sequencing (Execution Order)
1. A1 -> A2
2. B1 -> B2
3. C1 -> C2
4. D1 -> D2
5. E1 -> E2
6. F1
7. G1 -> G2
8. H1 -> H2

---

## Config Keys to Add
1. `community_enabled` (bool)
2. `community_join_link_ttl_hours`
3. `community_invite_enabled`
4. `community_invite_interval_ms`
5. `community_invite_batch_size`
6. `community_winner_enabled`
7. `community_winner_draw_hour_utc`
8. `community_winner_cooldown_days`
9. `community_upload_max_mb`
10. `community_upload_video_max_sec`
11. `community_admin_token` (or integrate existing auth)

---

## Definition of Done (Phase 1)
1. User can join community via secure short link and consent form.
2. Agent can recommend community members during chats.
3. Daily winner pipeline runs reliably (select -> notify -> upload -> approve -> publish -> expire).
4. Admin has moderation control and auditability.
5. Tests cover critical flows and pass in CI.
