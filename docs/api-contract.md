# API Contract

Base URL: the Worker origin. During local dev this is `http://localhost:8787`. The frontend calls the same origin by default.

The Worker is stateless: it never stores sessions, drafts, evidence, or OTPs. All complaint data lives in browser IndexedDB; localStorage only holds the current session ID and app config.

Error responses use the matching HTTP status and this shape:

```json
{ "error": { "code": "machine_readable_code", "message": "human readable message" } }
```

## Health

### `GET /api/health`

```json
{ "ok": true }
```

## Prompt

### `GET /api/prompt?step=story&languageCode=hi-IN`

Returns the guided interview prompt for a step and language.

```json
{
  "step": "story",
  "languageCode": "hi-IN",
  "prompt": {
    "text": "कृपया बताइए, क्या हुआ?",
    "languageCode": "hi-IN"
  }
}
```

## Voice transcription

### `POST /api/transcribe`

Multipart form field:

- `audio` — WebM/Opus recording from `MediaRecorder`
- `languageCode` — optional BCP-47 language code; defaults to `unknown`

The Worker calls Sarvam STT. Audio is never persisted by the Worker.

```json
{
  "transcript": "recognized text",
  "languageCode": "en-IN"
}
```

## Text-to-speech

### `POST /api/say`

Request (JSON):

```json
{ "text": "Please tell me what happened.", "languageCode": "en-IN" }
```

Response:

```json
{
  "audioBase64": "...",
  "mimeType": "audio/wav"
}
```

When no Sarvam key is configured, the endpoint returns `501` and the frontend falls back to the browser's built-in speech synthesis.

## Extraction

### `POST /api/extract`

Request (JSON):

```json
{
  "transcript": "I paid 2500 rupees on WhatsApp for dog vaccines.",
  "draft": {},
  "step": "story",
  "languageCode": "en-IN"
}
```

The Worker calls OpenAI and returns the merged draft and the next interview step.

```json
{
  "draft": {},
  "nextStep": "date",
  "prompt": {
    "text": "When did this happen? Tell me the date and time.",
    "languageCode": "en-IN"
  }
}
```

When a step's details are already present in the draft, it is skipped and `nextStep` points to the next unfilled step. When all remaining fields are filled, `nextStep` is `"evidence"` and `prompt` is `null`.

## Evidence captions

### `POST /api/caption`

Request (JSON):

```json
{ "transcript": "UPI receipt showing payment", "languageCode": "en-IN" }
```

Response:

```json
{ "caption": "Screenshot or receipt: UPI receipt showing payment" }
```

## Evidence extraction (Document AI)

Receipts and screenshots are read with Sarvam Document AI. The Worker proxies the asynchronous job lifecycle so the browser never holds a long-lived request.

### `POST /api/evidence/extract`

Multipart form fields:

- `file` — a JPEG, PNG, or PDF receipt (up to 10 MB)
- `languageCode` — optional BCP-47 language code

Starts a Sarvam extraction job and returns its id.

```json
{ "jobId": "..." }
```

### `GET /api/evidence/extract/:jobId`

Polls the job. Returns `pending` while running, `done` with a ready-to-merge draft `patch`, or `error` with a `message`.

```json
{
  "status": "done",
  "patch": {
    "transactions": [{ "amountInr": 2500, "mode": "upi", "transactionId": "UTR...", "fromAccountLast4": "1234", "toAccountOrUpi": "seller@upi", "dateTime": "18 July 2026" }],
    "incident": { "platformOrApp": "WhatsApp" }
  }
}
```

## English PDF export

### `POST /api/export/english`

Request (JSON):

```json
{ "draft": { "complainant": { "fullName": "राहुल शर्मा", "mobile": "9876543210" }, "incident": { "narrative": "क्या हुआ" } } }
```

Returns the same `ComplaintDraft` shape with free-text fields translated to English and identifiers (names, phone, UPI IDs, amounts, transaction IDs) preserved.

```json
{ "draft": { "complainant": { "fullName": "Rahul Sharma", "mobile": "9876543210" }, "incident": { "narrative": "What happened" } } }
```

The browser uses this English copy to generate the downloadable PDF so non-Latin text does not render as `?`.

## ComplaintDraft shape

`/api/extract` accepts and returns this shape. Unknown fields remain unchanged.

```json
{
  "complainant": {
    "fullName": "",
    "mobile": ""
  },
  "incident": {
    "category": "online_financial_fraud",
    "subcategory": "upi",
    "dateTime": "",
    "platformOrApp": "",
    "narrative": ""
  },
  "suspect": {
    "name": "",
    "phone": "",
    "upiId": "",
    "bankAccount": "",
    "websiteOrProfile": ""
  },
  "transactions": [
    {
      "dateTime": "",
      "amountInr": 0,
      "mode": "",
      "transactionId": "",
      "fromAccountLast4": "",
      "toAccountOrUpi": ""
    }
  ]
}
```

## Interview steps

The guided interview follows this order:

1. `story` — what happened
2. `date` — when it happened
3. `payment` — amount, payment method, and app/website used
4. `suspect` — fraudster details
5. `complainant` — victim details
6. `evidence` — browser-local evidence capture (and receipt auto-read)

## OTP and submission

There is no OTP API. The prototype uses a fixed demo OTP (`0000`) checked entirely in the browser, then saves the complaint to IndexedDB and generates a mock acknowledgement ID.

The final complaint can be downloaded as a PDF (English, generated in the browser) or as plain text. If the draft contains non-Latin text, the app first translates it to English; if that fails, it falls back to the untranslated PDF.
