# Voice-First Cybercrime Complaint Portal

## Summary

`Filing a cybercrime complaint in India is often harder than the fraud itself. Today's government portal is a long, English-first, multi-field form that must be filled manually under stress, and it can fail at the final submit. This project rebuilds that journey around voice.`

A victim chooses one of 10 Indian languages (or English) and simply speaks. A guided interview asks one question at a time — what happened, when, how much and how the money moved, suspect details, and contact details — and automatically skips questions whose answers were already captured. Sarvam speech-to-text transcribes each answer, OpenAI turns it into structured complaint fields, and Sarvam Document AI reads uploaded receipts to fill in amounts, UPI IDs, and transaction references. The user reviews an editable draft, downloads a formal English complaint letter as a PDF, and finishes with a mock OTP and acknowledgement number.

The result is faster, calmer, and mobile-first: no typing, no English literacy required, no missed fields, and evidence captured automatically. It runs as a stateless Cloudflare Worker with browser-local storage, so it is cheap, private, and easy to deploy at scale.

Prototype for the **Build What Moves India** hackathon. It lets a victim of online financial fraud file a complaint **entirely by voice, in their own language** — no long government-style form to struggle through.

> ⚠️ Hackathon prototype. All data is mock. No real OTP/SMS is sent, nothing is submitted to `cybercrime.gov.in`, and voice audio is only used for transcription and never stored.

## How it works

1. Pick a language — 10 Indian languages + English.
2. Talk — a guided voice interview asks up to five questions: what happened, when, how much and how you paid plus which app/website, suspect details, and your contact details. Tap to record each answer; the app transcribes it, shows the transcript, extracts the details, and moves to the next question. Questions whose details were already captured are skipped automatically.
3. AI extraction — speech is transcribed with Sarvam STT and converted into structured complaint fields by OpenAI. Receipts and screenshots are read by Sarvam Document AI.
4. Evidence — tap "Take a photo" or "Upload" to attach screenshots/receipts. Each receipt is automatically read to fill in transaction details, and you can optionally describe items by voice.
5. Review — a simple editable draft plus a formal English complaint letter you can download as a PDF (or plain text). Non-English text is translated to English for the PDF.
6. Verify & submit — fixed demo OTP (`0000`) and a mock acknowledgement number.

## Tech stack

- **Frontend:** plain HTML/CSS/vanilla JS — no framework, no bundler
- **Backend:** Cloudflare Worker with Hono — stateless, no database, no object storage
- **Data:** browser-only — IndexedDB for sessions/drafts/evidence, localStorage for config
- **Voice:** Sarvam AI — REST STT (`saaras:v3`) and TTS (`bulbul:v3`)
- **Document AI:** Sarvam Document AI (Vision) for reading receipts/screenshots
- **Extraction:** OpenAI chat completions with structured JSON output

## Local development

```bash
npm install
npm run dev
```

Open the URL printed by Wrangler (usually `http://localhost:8787`).

Copy `.env.example` to `.env` and add your live API keys:

```bash
SARVAM_API_KEY=your_key
OPENAI_API_KEY=your_key
```

## Deploying

```bash
npm run deploy
```

Set secrets first if you want live AI:

```bash
npx wrangler secret put SARVAM_API_KEY
npx wrangler secret put OPENAI_API_KEY
```

No D1 database, R2 bucket, or migrations are needed. All complaint data stays in the browser.

## Safety & privacy

- No real personal data, Aadhaar/PAN, OTP, or SMS is used anywhere.
- Complaint voice audio is transcribed then discarded — never persisted.
- Evidence files are stored as Blobs in IndexedDB. Receipts/images are sent transiently to Sarvam for extraction but are never stored by us; the complaint data stays in the browser.
- Every screen carries a mock-data disclaimer.

## Docs

- [API contract](docs/api-contract.md)
- [Deployment runbook](docs/deployment.md)
- [Hackathon pitch](docs/pitch.md)
- [Judge demo script](docs/demo-script.md)
- [Test plan](docs/test-plan.md)
