# Voice-First Cybercrime Complaint Portal

A voice-first cybercrime complaint prototype built with **Node.js + Hono (`hono/jsx`) + Docker Compose** for the **Wispr × Scaler Hackathon ("Build for the way India talks")**.

## What it does

1. **Simple two-action entry (`/`)**: Choose **Register Complaint** (`/register`) or **Track Complaint** (`/track`).
2. **Single-button auto-detect voice Q&A (`/register`)**: No language picker screen or rigid form — tap once and speak freely in any of 11 languages (Telugu, Hindi, Tamil, Kannada, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Odia, or English). Sarvam `saaras:v4` detects your language automatically, switches the UI to that language via `/api/i18n`, and OpenRouter (`deepseek/deepseek-v4.1-flash-1017`) asks turn-by-turn spoken follow-up questions (`bulbul:v3` TTS) until all required filing details are gathered.
3. **Localized confirmation form & receipt OCR (`/register`)**: Once all details are collected, a pre-filled editable form opens in your language with **`🎙️`** voice-edit buttons on every field and **PhonePe / UPI receipt upload** buttons (parsed synchronously via OpenRouter Vision). *(Standalone `/evidence` and `/review` routes are also available.)*
4. **Verify & export (`/submit`)**: Verify with the demo OTP (`0000`) and download a formal English complaint PDF (non-English text is translated to ASCII English for filing).
5. **Dedicated Complaint Tracking (`/track`)**: Look up any submitted complaint by Acknowledgement ID (`CMP-XXXXXX`), inspect its status timeline, advance simulated demo statuses, and re-download the PDF/text draft.

> **Prototype Disclaimer:** All data is mock and synthetic. No real OTP/SMS is sent and nothing is submitted to `cybercrime.gov.in`.

---

## Quick Start (Docker Compose)

No `.env` file or live API keys are required to start the app:

```bash
docker compose up --build
```

Open `http://localhost:3000`.

- Without API keys, the main UI loads cleanly and shows a `"key not set"` notice. Features requiring `SARVAM_API_KEY` or `OPENROUTER_API_KEY` clearly report `"key not set"`, while text navigation, receipt attachments, draft review, mock OTP (`0000`), PDF export, and complaint tracking continue working.
- To enable live voice STT/TTS, receipt OCR, and AI extraction, copy `.env.example` to `.env` and add your keys before running `docker compose up`:

```bash
cp .env.example .env
```

---

## Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | No | `3000` | HTTP server port |
| `DATA_DIR` | No | `./data` (`/data` in Docker) | Directory where `complaints.json` is persisted for `/track` |
| `SARVAM_API_KEY` | Optional (for live voice STT/TTS) | `""` | Sarvam AI key for STT (`saaras:v4`) and TTS (`bulbul:v3`) |
| `OPENROUTER_API_KEY` | Optional (for live extraction & OCR) | `""` | OpenRouter key for intake extraction, clarification, captions, receipt Vision OCR, and English PDF translation |
| `OPENROUTER_MODEL` | No | `deepseek/deepseek-v4.1-flash-1017` | OpenRouter model used for intake, captions, and translation |
| `OPENROUTER_VISION_MODEL` | No | `deepseek/deepseek-v4.1-flash-1017` | OpenRouter multimodal model used for reading uploaded receipts |
| `SARVAM_STT_MODEL` | No | `saaras:v4` | Sarvam speech-to-text model |
| `SARVAM_TTS_MODEL` | No | `bulbul:v3` | Sarvam text-to-speech model |
| `SARVAM_TTS_SPEAKER` | No | `shubh` | Sarvam TTS speaker voice |
| `MAX_AUDIO_BYTES` | No | `5242880` | Max audio upload size (5 MB) |

---

## Local Development (without Docker)

```bash
npm install
npm run dev
```

For a production build locally:

```bash
npm run build
npm start
```

Run typechecking, syntax checks, and unit/route tests:

```bash
npm run check
npm test
```

---

## Architecture

- **Backend & SSR**: `src/server.tsx` (`@hono/node-server`) + `src/app.tsx` (`hono` + `hono/jsx` views in `src/views/`)
- **AI & Services**: `src/lib/sarvam.ts`, `src/lib/openrouter.ts`, `src/lib/intake.ts`, `src/lib/evidence.ts`, `src/lib/i18n.ts`
- **Persistence**:
  - Server-side `DATA_DIR/complaints.json` (`src/lib/complaintsStore.ts`) for `/track`
  - Browser IndexedDB (`static/js/db.js`, `static/js/store.js`) for in-progress drafts and receipt file Blobs
- **Frontend Scripts**: Vanilla ES modules under `static/js/` + `static/css/app.css`

See also:
- [API Contract](docs/api-contract.md)
- [Investment Pitch Deck (PDF)](docs/pitch-deck.pdf)
