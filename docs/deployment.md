# Deployment Runbook

Deploy the prototype as a Cloudflare Worker with static assets. There is no D1 database, R2 bucket, or migration step.

## Prerequisites

- Node.js 18+
- A Cloudflare account
- Optional: Sarvam AI API key (STT + TTS + document reading)
- Optional: OpenAI API key (extraction)

## 1. Install dependencies

```bash
npm install
```

Wrangler and Hono are local project dependencies. Nothing is installed globally.

## 2. Local development

```bash
npm run dev
```

Open `http://localhost:8787`. Add your live API keys before running:

```bash
cp .env.example .env
```

Then edit `.env`:

```bash
SARVAM_API_KEY=your_key
OPENAI_API_KEY=your_key
```

## 3. Deploy

```bash
npm run deploy
```

This publishes the Worker, including the Hono API and the static site from `static/`, to `*.workers.dev` (or the custom domain configured in your account).

## 4. Configure secrets

For production with live AI:

```bash
npx wrangler secret put SARVAM_API_KEY
npx wrangler secret put OPENAI_API_KEY
```

## 5. Verify

```bash
curl https://<your-worker-domain>/api/health
```

Expect `{"ok":true}`.

Then run the full journey in a mobile browser:

1. Language picker → start a Hindi session
2. Speak through the interview
3. Capture/upload evidence
4. Review and download the draft
5. Enter fixed demo OTP `0000` → submit → acknowledgement

## Troubleshooting

- **TTS silent** → `SARVAM_API_KEY` missing; the browser speech-synthesis fallback takes over.
- **Transcript fails** → `SARVAM_API_KEY` missing or invalid.
- **Receipt read fails** → `SARVAM_API_KEY` missing/invalid, or the file is not JPEG/PNG/PDF.
- **Extraction fails** → `OPENAI_API_KEY` missing or invalid.
- **Evidence lost on another device** → expected; all complaint data is browser-local by design.
