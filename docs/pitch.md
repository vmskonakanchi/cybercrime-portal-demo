# Pitch: Voice-First Cybercrime Complaint Portal

**Build What Moves India · Prototype submission**

## The problem

Filing a cybercrime complaint in India should not be harder than losing the money. Yet for millions of people it is: a long multi-section web form, mostly in English, that demands precise details under stress, from a phone that may be slow and a user who may not be comfortable typing.

The story behind this prototype is real. A friend bought dog vaccines from a seller on WhatsApp, paid ₹2,500 by UPI, and the seller disappeared with the money. When the victim sat down to lodge a complaint on the government portal, every field was filled correctly — and the site failed at the final submit. Nothing worked. No error message that made sense, no way forward.

## Why voice

Language is the first barrier. Hindi, Tamil, Telugu, Bengali, and Hinglish are how most of India speaks; the form is in English. Voice removes the barrier entirely — the user speaks naturally and the system understands, in their language.

The interview asks at most five questions: what happened, when, how much and how the money moved plus which app, what you know about the fraudster, and your contact details. Each answer is transcribed (Sarvam STT) and converted into structured complaint fields by an LLM. When an answer already covers later fields, those questions are skipped automatically.

## Evidence, without a form

The user taps "Take a photo" or "Upload," attaches a receipt or screenshot, and the app reads it with Sarvam Document AI to fill in the amount, UPI ID, and transaction details. Each item becomes a captioned, removable evidence card, and the user can describe it by voice.

## Review, verify, submit — honestly mocked

The final step shows a simple editable draft and a formal English complaint letter downloadable as a PDF (or plain text). Verification uses a fixed demo OTP (`0000`) shown on screen — no SMS is sent. Submission produces a mock acknowledgement number. This is a hackathon prototype: it does **not** connect to `cybercrime.gov.in`, and every screen says so.

## Why this moves India

The same pattern — voice-first, structured extraction, guided one-question-at-a-time flow, minimal UI — can apply to dozens of public services. The architecture (a Cloudflare Worker with Hono plus browser-local data, Sarvam for voice and document reading, an LLM for extraction) is cheap, serverless, and easy to deploy.

The design target is not the power user; it is the person with a ₹2,500 loss, a Hindi voice, and a low-end Android phone. If the complaint is easy to file, more people will file it — and that is how reporting, and ultimately recovery, improves.

## What's next

- Wire the mock submission to a sandbox of the actual grievance workflow
- Add real SMS OTP behind the demo flow for a production pilot
- Field-test with real users across languages and low-end devices
- Investigate official integration pathways with state cybercrime cells
