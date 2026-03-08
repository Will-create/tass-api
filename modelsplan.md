# Models Integration Strategy (Plan + Redundancy)

## 1. Objective
Build a plan-aware, cost-controlled, fault-tolerant model routing layer for TASS so each capability (chat, STT, TTS, image, OCR/document, video understanding) has:
- primary + fallback model(s)
- free vs pro tiering where cost/quality tradeoffs exist
- consistent retry/error handling
- observable cost/latency/reliability metrics
- preference for function-calling / tool-using capable models in most reasoning/chat flows

This document is a specification only (no implementation in this step).

## 2. Current Integration Audit (from existing code)

### 2.1 Current model entry points
- `modules/deepinfra.js`
  - Chat: `chat()` using `CONF.deepinfra_model`
  - Vision: `vision()` using `CONF.deepinfra_vision_model`
  - STT: `transcribe()` using `CONF.deepinfra_asr_model`
  - TTS: `synthesize()` using `CONF.deepinfra_tts_model`
  - Image gen: `generateImage()` using `CONF.deepinfra_image_model`
- `modules/core.js`
  - Media preprocessing calls `voice`, `image`, `video`, `document`
  - TTS send path is used for voice replies with text fallback
- `modules/video.js`
  - ffmpeg keyframe + audio extraction
  - vision + ASR summary composition
- `modules/document.js`
  - PDF/DOCX/TXT extraction
  - OCR fallback via vision when extraction weak
  - LLM summarization via `extractText()`

### 2.2 Current strengths
- Existing retries for chat (`_retry`) and URL variant fallback
- Good text fallback on TTS failure
- Async media queue path already present (`mediajobs`)

### 2.3 Current gaps to address in implementation phase
- Single-model config per capability (no plan-aware routing)
- No centralized model policy/routing module
- STT and TTS endpoint styles differ across DeepInfra models (OpenAI-compatible vs `/v1/inference/...`), currently abstracted as one path
- Error classes are not normalized (rate-limit vs timeout vs transient upstream)
- No cost/latency telemetry per model/provider decision

## 3. Model Catalog Decisions (based on `deepinfra_models.md`)

## 3.0 Hard routing constraint (owner requirement)
- In most conversational and reasoning requests, route to models that explicitly support:
  - OpenAI-compatible chat completions
  - JSON mode
  - function/tool calling
- Non-tool models remain as fallback only, except where capability itself does not require tools (e.g., some pure STT/TTS/image lanes).

## 3.1 Chat / agentic text
- Premium reasoning + tool-use candidate: `Qwen/Qwen3-Max-Thinking`
- Cost-optimized tool-capable candidate: `Qwen/Qwen3-235B-A22B-Instruct-2507` (or `Qwen/Qwen3-Next-80B-A3B-Instruct` when preferred)
- Mid/high-capability candidates: `MiniMaxAI/MiniMax-M2.5`, `moonshotai/Kimi-K2.5`, `zai-org/GLM-4.7-Flash`
- Baseline compatibility fallback: current `meta-llama/Meta-Llama-3-8B-Instruct`

Policy:
- Free: low-cost Qwen tool-capable lane primary
- Pro: `Qwen3-Max-Thinking` primary for agentic/tool-heavy reasoning
- Fallback chain always ends at current Llama model to avoid hard outages

## 3.2 STT (ASR)
- Cost/latency tier: `openai/whisper-large-v3-turbo`
- Quality tier: `openai/whisper-large-v3`

Policy:
- Free: turbo primary, large-v3 fallback when confidence or quality is poor
- Pro: large-v3 primary, turbo fallback on saturation/timeouts

## 3.3 TTS
- Low-cost/fast candidate: `ResembleAI/chatterbox-turbo`
- Mid/high-quality candidates: `Zyphra/Zonos-v0.1-hybrid`, `bosonai/HiggsAudioV2.5`

Policy:
- Free: chatterbox-turbo primary
- Pro: zonos primary, chatterbox fallback; Higgs optional premium/brand voice lane
- Always fallback to text response if all TTS providers fail

## 3.4 Image generation
- Fast/cost lane: `black-forest-labs/FLUX-2-klein-4b`
- Better quality lane: `black-forest-labs/FLUX-2-klein-9b`
- Legacy fallback: `black-forest-labs/FLUX-1-schnell` (current)
- Editing/in-context lane: `black-forest-labs/FLUX.1-Kontext-dev` for image modification workflows

Policy:
- Free: FLUX-2-klein-4b
- Pro: FLUX-2-klein-9b
- Fallback to FLUX-1-schnell for compatibility
- If input includes an existing image + edit instruction, prioritize `FLUX.1-Kontext-dev`.

## 3.5 OCR / document parsing
- OCR-specialized multimodal: `PaddlePaddle/PaddleOCR-VL-0.9B`
- Generic vision fallback: current `openbmb/MiniCPM-V-2_6`

Policy:
- OCR-first for scanned docs/images with PaddleOCR-VL
- Fallback to MiniCPM vision when OCR model fails or is unavailable

## 3.6 Video understanding
- Current practical path remains:
  - ffmpeg keyframe extraction
  - vision model on frame
  - ASR on extracted audio
  - merged summary
- DeepInfra `video_mask_by_prompt` / `video_eraser` are editing/masking tools, not primary semantic understanding.

Policy:
- Keep current architecture for understanding
- Improve by model tiering in sub-steps (vision + ASR plan-aware)

## 4. Routing Architecture Specification

## 4.1 New logical layer
Introduce a model policy/router module (design target):
- Input: `capability`, `plan`, `language`, `payload characteristics`, `runtime health`
- Output: ordered model candidates with endpoint mode and request parameters

Capabilities:
- `chat`
- `vision_general`
- `ocr`
- `asr`
- `tts`
- `image_gen`
- `video_scene` (uses vision chain)

## 4.2 Plan-aware routing
- `free`: minimize cost while meeting baseline UX
- `pro`: prioritize quality and reliability
- If no explicit cheap/expensive pair exists: use best available single model

## 4.3 Dynamic fallback order
Fallback triggers:
- HTTP 429/5xx
- timeout
- invalid JSON/invalid schema
- empty/low-confidence output

Fallback policy:
- Same capability alternate model first
- Then legacy current model
- Finally user-safe degraded response (e.g., text-only, “please retry”)

## 4.4 Endpoint compatibility modes
Support 2 invocation styles per model entry:
- OpenAI-compatible (`/v1/openai/...`)
- Inference-style (`/v1/inference/{model}`)

Per model metadata must include endpoint mode to avoid invalid calls.

## 5. Reliability and Error Handling Specification

## 5.1 Error normalization
Standard internal error types:
- `RATE_LIMITED`
- `TIMEOUT`
- `BAD_RESPONSE`
- `MODEL_UNAVAILABLE`
- `UNSUPPORTED_INPUT`
- `TRANSIENT_NETWORK`

Each provider call returns normalized code + raw details.

## 5.2 Retry policy
- Retry only for transient categories (`RATE_LIMITED`, `TIMEOUT`, `TRANSIENT_NETWORK`, selected `5xx`)
- Exponential backoff + jitter
- Max attempts per candidate model
- Then immediate fallback to next candidate

## 5.3 Guardrails
- Hard timeout budgets by capability (chat, asr, tts, vision, image)
- Output validation per capability before accepting result
- Circuit breaker per model (temporary open state after repeated failures)

## 6. Cost and Quality Controls

## 6.1 Per-capability budget caps
- Daily/monthly budget thresholds per plan tier
- If nearing cap: auto-shift free/pro to lower-cost fallback lane

## 6.2 Request shaping
- Token caps by plan
- Media duration/size limits enforced before expensive calls
- Optional prompt caching key for long repeated system context (where model supports it)

## 6.3 Escalation heuristics
- Auto-upgrade to stronger model when cheap model confidence/quality low
- Only for pro by default; free can optionally ask user confirmation for costly operations

## 7. Observability and Analytics Specification

Log per model call:
- `capability`, `selected_model`, `fallback_index`, `plan`
- latency, success/failure, normalized error code
- token/audio/image size metrics
- estimated cost (from usage/inference_status where available)

Dashboards:
- success rate by model
- p50/p95 latency by capability/model
- cost by plan and capability
- fallback frequency (health signal)

Alerts:
- spike in fallback rate
- sustained 429/5xx for a model
- cost anomaly per day

## 8. Configuration Specification

Use structured config (design target):
- Model catalog entries per capability with metadata:
  - `model_id`
  - `endpoint_mode` (`openai` or `inference`)
  - `priority_free`, `priority_pro`
  - `timeouts`, `max_retries`
  - optional quality flags (e.g., `ocr_specialized`)

Keep current `deepinfra_*_model` keys as compatibility defaults during migration.

## 9. Rollout Plan

Phase 1: Policy + routing skeleton
- Introduce central model policy resolver
- Keep current models as defaults

Phase 2: Tiered routing for STT/TTS/chat
- Activate free/pro model splits
- Add fallback chains

Phase 3: OCR specialization
- Add PaddleOCR-VL lane for scanned docs/images
- Maintain vision fallback

Phase 4: Full telemetry + budget enforcement
- Cost visibility and adaptive routing

Phase 5: Hardening
- circuit breakers
- confidence-based escalation
- failover drills

## 10. Acceptance Criteria

- Every capability has documented primary + fallback model chain
- Free vs pro routing is deterministic and testable
- No single-model hard dependency for core paths
- User-facing flow degrades gracefully when model failures occur
- Per-call model + cost telemetry is available
- Existing behavior preserved when new routing is disabled

## 11. Proposed Initial Free/Pro Matrix

- Chat
  - Free: `Qwen/Qwen3-235B-A22B-Instruct-2507` -> `zai-org/GLM-4.7-Flash` -> `meta-llama/Meta-Llama-3-8B-Instruct`
  - Pro: `Qwen/Qwen3-Max-Thinking` -> `MiniMaxAI/MiniMax-M2.5` -> `moonshotai/Kimi-K2.5` -> `zai-org/GLM-4.7-Flash`

- STT
  - Free: `openai/whisper-large-v3-turbo` -> `openai/whisper-large-v3`
  - Pro: `openai/whisper-large-v3` -> `openai/whisper-large-v3-turbo`

- TTS
  - Free: `ResembleAI/chatterbox-turbo` -> text fallback
  - Pro: `Zyphra/Zonos-v0.1-hybrid` -> `ResembleAI/chatterbox-turbo` -> text fallback

- Vision general
  - Free: `openbmb/MiniCPM-V-2_6`
  - Pro: `openbmb/MiniCPM-V-2_6` (until a stronger pro-only VLM is selected)

- OCR / document parsing
  - Free: `PaddlePaddle/PaddleOCR-VL-0.9B` -> `openbmb/MiniCPM-V-2_6`
  - Pro: `PaddlePaddle/PaddleOCR-VL-0.9B` -> `openbmb/MiniCPM-V-2_6`

- Image generation
  - Free: `black-forest-labs/FLUX-2-klein-4b` -> `black-forest-labs/FLUX-1-schnell`
  - Pro: `black-forest-labs/FLUX-2-klein-9b` -> `black-forest-labs/FLUX-2-klein-4b`
  - Edit use-cases (both plans): `black-forest-labs/FLUX.1-Kontext-dev` -> standard generation lane fallback

- Video understanding
  - Free/Pro: current ffmpeg decomposition pipeline with tiered ASR+vision sub-routing

## 12. Notes for Implementation Phase

- Preserve backward compatibility while migrating (`deepinfra_*_model` remains valid).
- Add config flags to enforce tool-capable chat model preference:
  - `model_policy_prefer_tool_models`
  - `model_policy_chat_primary_free`
  - `model_policy_chat_primary_pro`
- Add integration tests per capability for:
  - primary success
  - retry then success
  - fallback success
  - full failure graceful response
- Keep changes incremental and feature-flagged.
