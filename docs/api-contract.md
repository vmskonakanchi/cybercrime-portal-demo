# API Contract

Base URL: `http://localhost:3000` (configurable via `PORT`).

Error responses use the matching HTTP status and shape:

```json
{ "error": { "code": "machine_readable_code", "message": "human readable message" } }
```

When `SARVAM_API_KEY` or `OPENROUTER_API_KEY` is missing, dependent endpoints return `503` with `"<KEY_NAME> is not set."`.

## Health & Config

### `GET /api/health`

```json
{ "ok": true, "sarvamConfigured": false, "openrouterConfigured": false }
```

### `GET /api/i18n?lang=te-IN`
Returns localized UI strings (`{ "lang": "te-IN", "strings": { ... } }`) for live client-side UI updates after language auto-detection.

## Voice Transcription & TTS (Sarvam AI)

### `POST /api/transcribe`
Multipart form: `audio` (WebM/MP4/WAV), optional `languageCode`.

```json
{ "transcript": "recognized text", "languageCode": "te-IN" }
```

### `POST /api/say`
JSON: `{ "text": "...", "languageCode": "te-IN" }`

```json
{ "audioBase64": "...", "mimeType": "audio/wav" }
```

## Free-Form Intake & Dynamic Clarification

### `POST /api/intake`
JSON:
```json
{
  "transcript": "నేను జూలై 18న వాట్సాప్‌లో ₹2,500 UPI ద్వారా పంపి మోసపోయాను",
  "draft": {},
  "languageCode": "auto",
  "turnCount": 0,
  "fieldHint": "optional field path + label for single-field voice updates"
}
```

Response:
```json
{
  "draft": {},
  "confirmationSummary": "మీరు జూలై 18న WhatsApp ద్వారా ₹2,500 నష్టపోయారని అర్థమైంది.",
  "status": "ready",
  "clarificationQuestion": null,
  "languageCode": "te-IN"
}
```

`status` is `"clarify"` (with 1 short `clarificationQuestion` in the user's language) when required complaint fields are still missing and `turnCount < 5` (unless `fieldHint` is set). Passing `languageCode: "auto"` detects the language automatically.

## Evidence Captions & Receipt OCR

### `POST /api/caption`
JSON: `{ "transcript": "...", "languageCode": "te-IN" }` → `{ "caption": "..." }`

### `POST /api/evidence/extract`
Multipart form: `file` (JPEG, PNG, or PDF up to 10 MB), optional `languageCode`.

Uses OpenRouter Vision (`OPENROUTER_VISION_MODEL`) to extract receipt transaction fields in one synchronous call:

```json
{
  "status": "done",
  "patch": {
    "transactions": [{ "amountInr": 2500, "mode": "UPI", "transactionId": "UTR123", "toAccountOrUpi": "seller@upi" }],
    "incident": { "platformOrApp": "WhatsApp" }
  }
}
```

## English PDF Translation

### `POST /api/export/english`
JSON: `{ "draft": { ... } }` → `{ "draft": { ... } }` with natural-language fields translated to plain ASCII English while preserving identifiers.

## Complaint Submission & Tracking

### `POST /api/complaints`
JSON: `{ "draft": { ... }, "languageCode": "te-IN", "evidence": [{ "fileName": "receipt.png", "mimeType": "image/png", "caption": "..." }] }`

Returns `201`: `{ "complaint": { "acknowledgementId": "CMP-XXXXXX", "status": "submitted", "timeline": [...] } }`.

### `GET /api/complaints`
Returns `{ "complaints": [...] }` sorted newest first.

### `GET /api/complaints/:id`
Returns `{ "complaint": { ... } }` or `404`.

### `POST /api/complaints/:id/advance`
Advances demo tracking status (`submitted` → `under_review` → `bank_hold_requested` → `resolved`) and appends a timestamped timeline entry.
