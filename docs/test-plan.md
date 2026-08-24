# Test Plan

Acceptance matrix for the voice-first cybercrime complaint portal.

## Core journey

| # | Scenario | How to test | Pass criteria |
|---|----------|-------------|---------------|
| 1 | Happy path (English) | Start a session, answer the guided questions, upload a photo + PDF, review, enter OTP `0000`, submit | Draft fields filled; evidence cards show thumbnails; OTP accepted; acknowledgement ID returned; PDF export renders |
| 2 | Happy path (Hindi) | Repeat flow in `hi-IN` | Prompts in Hindi; extraction lands in correct fields; review + submission succeed |
| 3 | Resume | Reload any page mid-flow | Session/draft/evidence survive from IndexedDB/localStorage |
| 4 | Dynamic skip | Speak a story that already includes date, amount, mode, and platform | Interview skips `date` and `payment` and advances to the next missing step |

## Language coverage

| # | Scenario | Pass criteria |
|---|----------|--------------|
| 5 | Language picker | All 10 Indic languages + English selectable |
| 6 | Selected-language transcription | Prompts, TTS, and Sarvam STT use the selected language for each answer |
| 7 | TTS prompts | Spoken prompt plays in the selected language; text fallback works |

## Entity accuracy (dog-vaccine fixture)

| # | Field | Expected value |
|---|-------|----------------|
| 8 | incident.dateTime | 18 July 2026, 11:42 AM |
| 9 | transactions[0].amountInr | 2500 |
| 10 | incident.subcategory | upi |
| 11 | suspect.name | Sanjay Verma |
| 12 | suspect.upiId | sanju.vet@okaxis |
| 13 | incident.platformOrApp | WhatsApp |
| 14 | complainant.fullName / mobile | Rahul Sharma / 9876543210 |

## Evidence

| # | Scenario | Pass criteria |
|---|----------|--------------|
| 17 | Upload + caption | File Blob stored in IndexedDB; English caption appears on card |
| 18 | Receipt auto-read | Upload a receipt screenshot; amount, mode, transaction ID, and UPI/account fields populate the draft; card shows "Receipt read" and stays editable in review |
| 18a | Receipt read loading | While a receipt is being read, its card shows a spinner, dims, and displays "Reading receipt…" |
| 18b | Continue disabled while reading | "Continue to review" is disabled while any receipt is being read and re-enables after reading finishes |
| 19 | Remove evidence | Card disappears and IndexedDB record is deleted |
| 20 | Invalid/oversized file | Clear error; nothing stored |
| 20a | Evidence prompt speaking | On page load and on "Hear question", the button shows "🔊 Speaking…" and a "Speaking…" status line, then resets |

## OTP

| # | Scenario | Pass criteria |
|---|----------|--------------|
| 21 | Correct OTP `0000` | Submit succeeds with acknowledgement |
| 22 | Wrong OTP | Clear error; no complaint saved |
| 23 | Download PDF | Tap "Download complaint (PDF)"; a valid PDF downloads with the complaint sections |
| 23a | English PDF export | With a non-English complaint, tapping Download PDF produces an English PDF while preserving identifiers |
| 23b | English export fallback | If the translation fails, the current PDF still downloads |

## Errors and resilience

| # | Scenario | Pass criteria |
|---|----------|--------------|
| 24 | Mic permission denied | Clear guidance; retry works |
| 25 | Sarvam/OpenAI failure | Error banner with retry; visible text prompt still shown |
| 26 | Slow network | Interview continues with loading state; no dead end |

## Privacy and safety

| # | Scenario | Pass criteria |
|---|----------|--------------|
| 27 | No real PII/OTP/SMS | Only synthetic data; fixed demo OTP; no SMS gateway |
| 28 | Data stays local | No D1/R2 writes; draft and evidence Blobs stay in the browser |
| 29 | Receipts are transient | Receipt images are sent to Sarvam for extraction and never stored by the Worker |
| 30 | Disclaimers | "Prototype — mock data" visible on every page |

## Low-end mobile

| # | Scenario | Pass criteria |
|---|----------|--------------|
| 31 | Low-end Android browser | Full journey completes; pages load fast |
| 32 | Offline fallbacks | Static pages render without network; API actions show retry banners |

## Automated checks

- `npm run check` — syntax-checks all Worker and frontend JS files.
- `npm test` — unit tests for draft merge, prompts, interview progression, evidence mapping, and PDF generation.
