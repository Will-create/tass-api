# Tass Production Finish Plan

## Goal
Deliver a production-ready WhatsApp AI application with robust handling for text, voice, image, video, and document messages, strong security defaults, predictable failures, and operational observability.

## Current State Summary
1. Core pipeline is functional for text, voice, image, and document in basic form.
2. Video is not implemented end-to-end (normalized but not actually understood).
3. Multiple startup race and resilience issues can still crash or degrade behavior.
4. Security controls are present in concept but not enforced for webhooks/payments.
5. Config/repo currently contains plaintext secrets and unsafe production defaults.

## Modality Completion Matrix
| Modality | Current | Gap | Required Completion |
|---|---|---|---|
| Text | Implemented | Reliability and guardrails gaps | Keep, harden retries/error mapping |
| Voice | Basic ASR + TTS | Uses data URI audio send path and fragile media download | Implement media staging + robust download/auth + timeout/retry |
| Image | Basic vision path | No strict mime/size validation; weak failure recovery | Add media validation, timeout/retry, degraded fallback |
| Video | Routed as `video` only | No transcription/summarization pipeline | Implement video download, audio extraction, frame sampling + vision/ASR summary |
| Document | Basic PDF/DOC/TXT extraction | DOCX parsing is not real unzip parse; no OCR fallback | Implement reliable parsers + OCR path for scanned PDFs/images |

## Priority 0: Critical Production Blockers

### 0.1 Enforce webhook authenticity
Problem:
- Zapwize signature validation middleware is commented out in `controllers/webhook.js`.

How to implement:
1. Re-enable HMAC verification middleware for `/webhook/`.
2. Reject missing/invalid signature with 401 when secret is configured.
3. Add replay protection with timestamp + tolerance window.
4. Log only hash/request-id, not full payload.

Acceptance criteria:
- Invalid signature never reaches `core.process`.
- Valid signed requests process normally.

### 0.2 Secure payment callback verification
Problem:
- `/webhooks/payment/` accepts payload and immediately processes; no authenticity check.

How to implement:
1. Validate LigdiCash callback signature/token (provider-supported mechanism).
2. Enforce idempotency by `provider_ref` unique index and upsert logic.
3. Reject callback if transaction token is missing or mismatched.

Acceptance criteria:
- Replay/forged callbacks cannot activate plans.
- Duplicate callbacks do not duplicate upgrades.

### 0.3 Remove plaintext secrets from repository/config
Problem:
- API keys, DB credentials, and tokens exist in `config`.

How to implement:
1. Move all secrets to environment variables.
2. Replace committed values with placeholders.
3. Add startup validation that fails fast on missing required secrets in production.
4. Rotate all leaked credentials immediately.

Acceptance criteria:
- No real credentials in git tree.
- Production start fails with clear error when required secrets are missing.

### 0.4 Fix module initialization race conditions globally
Problem:
- Prior runtime errors show module init order races (`memory`, `subscription`).
- `memory` still has unguarded Redis/PG calls in many methods.

How to implement:
1. Add `_ensureClients()` and null-guards to all `memory` methods using Redis/PG.
2. Add lazy memory binding in `subscription`, `ratelimiter`, `safety` (`MODULE('memory')` fallback per call).
3. Add boot readiness gate: refuse processing until DB/Redis are initialized or fallback mode is explicitly enabled.

Acceptance criteria:
- No `Cannot read properties of null/undefined` on startup bursts.
- Service behavior is deterministic during warm-up.

## Priority 1: Modality Completion

### 1.1 Video modality (missing)
Problem:
- `router` maps `video`, but `core._preprocessMedia` has no `video` branch.

How to implement:
1. Create `modules/video.js`:
- Download video with size/time limits.
- Extract audio track (ffmpeg) for ASR.
- Sample key frames for vision model.
- Produce concise multimodal summary text.
2. Add `video` branch in `_preprocessMedia` that sets `msg._fullUserContent`.
3. Add usage accounting for video duration/size to prevent abuse.

Acceptance criteria:
- Video inputs consistently produce useful contextual summaries.
- Oversized/unsupported videos return graceful user-facing errors.

### 1.2 Document extraction quality
Problem:
- DOCX parser is heuristic string scanning, not ZIP/XML parse.
- PDF extraction fails on scanned PDFs (no OCR).

How to implement:
1. Use stable parsers:
- PDF: `pdf-parse` for text PDFs.
- DOCX: unzip + `word/document.xml` parse (`jszip` + XML text extraction).
2. Add OCR fallback for image-only/scanned docs (Tesseract or OCR API).
3. Add file-type sniffing from bytes, not only extension.

Acceptance criteria:
- DOCX text extraction works on real office files.
- Scanned PDFs produce partial/usable text instead of empty output.

### 1.3 Voice/media transport hardening
Problem:
- Voice reply sends data URI directly; comment indicates non-production path.
- Media download paths use direct unauthenticated URL fetch and no timeout/size guard.

How to implement:
1. Introduce temporary object storage (S3/minio) for generated audio and large media.
2. Upload generated TTS audio and send HTTPS URL.
3. Add explicit request timeouts, max byte limits, and content-type checks for all downloads.
4. If Zapwize requires auth for media retrieval, route downloads through authenticated client.

Acceptance criteria:
- Voice responses are sent as reliable media URLs.
- Media handling cannot OOM on large payloads.

## Priority 2: Reliability and Error Semantics

### 2.1 DeepInfra response normalization across all methods
Problem:
- `chat()` hardened, but `vision`, `generateImage`, and some methods still use fragile direct `JSON.parse(body)`.

How to implement:
1. Reuse `_extractResponsePayload` + `_parseJSONBody` in all DeepInfra calls.
2. Normalize provider errors by HTTP class (4xx user/config, 5xx retryable).
3. Add jittered exponential backoff and max elapsed time for retries.

Acceptance criteria:
- No generic "Invalid JSON" for recoverable provider responses.
- Clear user-facing messages for model busy/config errors.

### 2.2 Tool execution robustness
Problem:
- Tool loop ignores tool execution errors and always pushes result string.

How to implement:
1. Preserve error state for tool call and inject explicit tool error payload.
2. Limit per-tool execution time with timeout wrapper.
3. Add circuit breaker for repeatedly failing tools.

Acceptance criteria:
- Tool failures do not stall loops.
- Model can recover with meaningful tool-error context.

### 2.3 Persistent fallback strategy
Problem:
- Many failures silently degrade to mock data or generic errors.

How to implement:
1. Define strict fallback policy per module (`hard-fail`, `soft-fail`, `cached-failover`).
2. Remove production mock news fallback unless explicitly in dev mode.
3. Return structured internal error codes for analytics.

Acceptance criteria:
- Production behavior is explicit and observable.

## Priority 3: Data Integrity and Schema Hardening

### 3.1 Add missing constraints and indexes
Problem:
- `news` inserts use `ON CONFLICT DO NOTHING` but no uniqueness constraints.
- Payment references not unique.

How to implement:
1. Add migration scripts:
- unique index on `payments(provider_ref)` where provider_ref is not null.
- unique composite index for news dedupe (e.g., `url`, or `title+source+published_at`).
2. Add `NOT NULL` and check constraints where appropriate.

Acceptance criteria:
- Duplicate payments/news cannot accumulate silently.

### 3.2 Migration versioning
Problem:
- Schema setup is one large runtime SQL blob; no migration history.

How to implement:
1. Introduce migration tool (`node-pg-migrate`, `knex`, or SQL migration runner).
2. Separate schema evolution from app startup.
3. Add rollback scripts for critical migrations.

Acceptance criteria:
- Deterministic DB upgrades across environments.

## Priority 4: Security and Privacy Controls

### 4.1 PII-safe logging
Problem:
- Webhook payload previews include phone numbers and message content in logs.

How to implement:
1. Redact phone numbers/tokens/content in logs.
2. Keep only request IDs, type, source, and checksum.
3. Add log retention policy and structured audit levels.

Acceptance criteria:
- Logs are useful operationally without storing sensitive user content by default.

### 4.2 Prompt-injection handling refinement
Problem:
- Current patterns may over-block valid user requests and under-cover obfuscated attacks.

How to implement:
1. Add layered classifier (heuristics + policy model check for high-risk instructions).
2. Distinguish benign meta-questions from true jailbreak attempts.
3. Keep refusal style friendly and non-revealing.

Acceptance criteria:
- Lower false positives while preserving leak resistance.

## Priority 5: Product Behavior and Human-Like UX

### 5.1 Consistent persona and emoji policy enforcement
Problem:
- Prompt asks for occasional emoji, but no post-generation guard enforces response style consistency.

How to implement:
1. Add lightweight output post-processor:
- Clamp max emoji count.
- Remove policy leakage phrases.
- Normalize overlong replies.
2. Add locale-specific style tuning (FR/EN).

Acceptance criteria:
- Replies remain human-like, concise, and consistent across modalities.

### 5.2 Group behavior configurability
Problem:
- Group respond mode is hardcoded `tagged` in `core` and ignores DB `respond_mode`.

How to implement:
1. Fetch group `respond_mode` from DB/cache before routing decision.
2. Add admin command to switch mode per group.

Acceptance criteria:
- Group behavior matches stored configuration.

## Priority 6: Operations, Testing, and Delivery

### 6.1 Automated test suite (currently absent)
How to implement:
1. Add unit tests for router, safety, language, and rate limiter.
2. Add integration tests for webhook -> core -> zapwize with mocked providers.
3. Add modality fixture tests (text/voice/image/video/document payloads).
4. Add chaos tests for provider 429/500/timeouts.

Acceptance criteria:
- CI blocks merges on failing tests.
- High-confidence regression coverage for critical flows.

### 6.2 CI/CD and quality gates
How to implement:
1. Add linting (`eslint`) and formatting checks.
2. Add security scanning (`npm audit`, secret scan).
3. Add build pipeline with environment-specific config validation.

Acceptance criteria:
- No deploy without passing tests, lint, and secret checks.

### 6.3 Runtime health/readiness
Problem:
- `/health/` is shallow and does not verify downstream readiness deeply.

How to implement:
1. Split endpoints:
- `/health` (liveness)
- `/ready` (readiness with Redis/PG/dependency probes)
2. Add queue depth and model dependency status metrics.

Acceptance criteria:
- Orchestrators can safely restart/unroute unhealthy pods.

### 6.4 Timeouts, backpressure, and queueing
How to implement:
1. Add per-request timeout budget and cancellable downstream calls.
2. Queue heavy media work (video/doc OCR) with worker pool (BullMQ/RQ equivalent).
3. Apply concurrency limits per user and global.

Acceptance criteria:
- Heavy workloads do not block message loop or degrade entire service.

## Priority 7: Documentation and Config Hygiene

### 7.1 Fix outdated/misaligned docs
Problems observed:
1. README model value is outdated.
2. README references `.env.example` but repository has `.env copy.example`.
3. Production guidance is incomplete for signature verification and media requirements.

How to implement:
1. Align README with actual config keys and defaults.
2. Add explicit production checklist and incident runbook.
3. Add modality capability table with limits and fallback behavior.

Acceptance criteria:
- A new engineer can deploy safely from docs without tribal knowledge.

## Recommended Execution Order
1. P0 security + secret rotation + init race fixes.
2. P1 modality completion (video + robust document/media handling).
3. P2/P3 reliability + schema hardening.
4. P4/P5 UX/security tuning.
5. P6 testing/CI/operations.
6. P7 documentation finalization.

## Definition of Done for Production Release
1. All five modalities pass integration tests with golden fixtures.
2. Invalid/forged webhooks and payment callbacks are rejected.
3. No plaintext secrets in repo; rotated credentials in secret manager.
4. Service survives dependency turbulence (429/500/timeouts) with graceful user messaging.
5. Health/readiness endpoints reflect actual dependency state.
6. CI gates enforce tests, lint, and secret scanning.
7. Observability dashboards and alerts are in place for latency, failures, and provider saturation.
