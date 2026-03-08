# Tass — WhatsApp AI Assistant for Burkina Faso & West Africa

**Version:** 1.0.0  
**Stack:** Node.js + Total.js + DeepInfra + Zapwize + Redis + PostgreSQL

---

## Architecture

```
Zapwize Webhook
    → POST /webhook/
    → TassMessageRouter     (normalize payload)
    → TassSafetyLayer       (inject/hate/danger check)
    → TassRateLimiter       (daily usage check)
    → TassCore._preprocess  (voice ASR / image vision / doc extract)
    → TassCore._runModelLoop (LLM + function calling)
    → TassFunctionOrchestrator (tools: news, weather, FX, image, etc.)
    → TassDeepInfra          (DeepInfra API calls)
    → TassZapwize            (send reply to WhatsApp)
```

---

## Prerequisites

- Node.js 18+
- Redis 7+
- PostgreSQL 15+
- A [Zapwize](https://zapwize.com) account with a connected WhatsApp number
- A [DeepInfra](https://deepinfra.com) account
- A [LigdiCash](https://developers.ligdicash.com/) account (for payments)

---

## Quick Start

### 1. Clone and install

```bash
git clone <repo>
cd tass
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
# Edit .env with your API keys
```

Or edit the `config` file directly for Total.js config values.

### 3. Start services (Docker)

```bash
docker-compose up -d redis postgres
```

### 4. Start the app

```bash
npm start
```

The app runs on **port 3000** by default.

### 5. Configure Zapwize Webhook

In your Zapwize dashboard:
- Set webhook URL to: `https://your-domain.com/webhook/`
- Enable all message types

---

## Environment Variables

| Variable | Description |
|---|---|
| `DEEPINFRA_API_KEY` | Your DeepInfra API key |
| `ZAPWIZE_API_TOKEN` | Your Zapwize API token |
| `ZAPWIZE_WEBHOOK_SECRET` | HMAC secret for webhook validation |
| `REDIS_HOST` | Redis host (default: 127.0.0.1) |
| `REDIS_PORT` | Redis port (default: 6379) |
| `REDIS_PASSWORD` | Redis password |
| `POSTGRES_HOST` | PostgreSQL host |
| `POSTGRES_DB` | Database name (default: tass) |
| `POSTGRES_USER` | Database user |
| `POSTGRES_PASSWORD` | Database password |
| `ligdicash_api_key` | LigdiCash API key (in `config`) |
| `ligdicash_auth_token` | LigdiCash auth token (in `config`) |
| `ligdicash_callback_url` | LigdiCash callback URL (in `config`) |

---

## API Endpoints

| Method | Path | Description |
|---|---|---|
| `POST` | `/webhook/` | Zapwize incoming messages (signature validated) |
| `POST` | `/webhooks/payment/` | LigdiCash payment callbacks (signature validated) |
| `GET` | `/health/` | Liveness + runtime stats |
| `GET` | `/ready/` | Readiness probe (Redis + PostgreSQL check) |
| `GET` | `/media/tts/{id}/` | Temporary hosted TTS audio |

---

## V1 Tool Functions

| Function | Trigger |
|---|---|
| `getBurkinaNews` | User asks about news, actualités |
| `webSearch` | Real-time web lookup |
| `generateImage` | User asks to create/draw an image |
| `getExchangeRates` | Currency conversion |
| `getWeatherWestAfrica` | Weather for West African cities |
| `getLocalTime` | Current time for any city |
| `subscriptionStatus` | Account & usage info |
| `generatePaymentLink` | Upgrade to Pro |
| `summarizeConversation` | Recap current chat |

---

## User Commands

| Command | Action |
|---|---|
| `UPGRADE` | Get Pro payment link |
| `/STATUS` | Show usage & plan |
| `/RESET` | Clear conversation history |

---

## Rate Limits

| Plan | Messages/day | Voice/day | Images/day |
|---|---|---|---|
| Free | 20 | 120s | 2 |
| Pro | 500 | 3600s | 20 |

---

## Adding News Sources

Insert news directly into the `news` table:

```sql
INSERT INTO news (title, summary, source, url, category, country, published_at)
VALUES ('Titre', 'Résumé', 'RTB', 'https://...', 'politics', 'BF', NOW());
```

Or configure external RSS sources in `definitions/news_fetcher.js`.

---

## DeepInfra Models Used

| Purpose | Model |
|---|---|
| Chat/LLM | `meta-llama/Meta-Llama-3-8B-Instruct` |
| Vision | `openbmb/MiniCPM-V-2_6` |
| ASR (Speech) | `openai/whisper-large-v3` |
| TTS | `hexgrad/Kokoro-82M` |
| Image Gen | `black-forest-labs/FLUX-1-schnell` |

All configurable in the `config` file.

---

## Scaling

For 10k–50k users:

1. Run multiple Node.js instances behind a load balancer (nginx)
2. All state is in Redis + PostgreSQL — servers are stateless
3. Redis should be a cluster in production
4. PostgreSQL should use connection pooling (PgBouncer recommended)

```
[Nginx]
  → [Tass App 1]
  → [Tass App 2]  →  [Redis Cluster]
  → [Tass App 3]  →  [PostgreSQL]
```

---

## Security

- HMAC webhook validation (`ZAPWIZE_WEBHOOK_SECRET`)
- Payment callback signature validation (`ligdicash_webhook_secret` or LigdiCash auth secret fallback)
- Rate limiting per user per day
- Safety layer: prompt injection, dangerous content, hate speech
- All API keys via environment variables
- PostgreSQL parameterized queries (no SQL injection)

---

## Quality Gates

```bash
npm run check:syntax
npm test
```

---

## Media Worker Mode (BullMQ)

For heavy video/document processing in a separate worker process:

1. Set `media_queue_mode : bullmq` in `config`.
2. Run API app as usual (`npm start`).
3. Run media worker separately:

```bash
npm run worker:media
```

---

## License

Proprietary — Tass Project
