# Judge Demo Script (5 minutes)

Everything below is the live prototype at its deployed URL. Keep the demo machine's volume up — the app speaks.

## 0:00 – 0:45 · Problem pitch

Say: *"Filing a cybercrime complaint is harder than the fraud itself. A victim answered every field on the portal and it failed at final submit. We rebuilt the journey around voice, in the victim's language."*

## 0:45 – 1:30 · Landing and language

1. Show the landing page: one clear problem statement and a language grid.
2. Explain that there is no form to fill — the user only picks a language and starts speaking.
3. Tap **हिन्दी (Hindi)** in the language grid to start the complaint.

## 1:30 – 2:30 · Live Hindi voice interview

1. Confirm **हिन्दी (Hindi)** is selected on the landing page.
2. The app plays the first question in Hindi and shows the text.
3. Tap the record button, speak the story aloud, and tap again to stop.
4. Watch the transcript appear and the extracted fields fill in as the app moves to the next question.

Suggested narration:

> "I paid ₹2,500 on WhatsApp for dog vaccines and the seller took the money. He sent me a UPI request and I paid on 18 July. He never delivered and he is not answering now."

## 2:30 – 3:30 · Evidence

1. On the evidence page, tap **Upload** and pick a receipt screenshot or PDF. The app automatically reads it and fills the amount, UPI ID, and transaction fields.
2. Tap **Describe by voice** on the new card and say: *"UPI receipt showing ₹2,500 sent to the seller."*
3. Show the English caption appear on the card.
4. Tap **Continue to review**.

## 3:30 – 4:30 · OTP, submit, acknowledgement

1. On the submit page, the demo OTP `0000` is displayed on screen.
2. Enter `0000`, tap **Submit complaint**.
3. Show the acknowledgement number and tap **Download complaint (PDF)** to download the formal letter as a PDF.
4. Say: *"Complete journey — voice to acknowledgement — in under three minutes, with a visible mock-data disclaimer on every screen."*

## 4:30 – 5:00 · Transparency & next steps

Say:

*"Nothing here is real: no SMS, no government submission, no stored audio. Voice is transcribed and discarded; receipt images are sent to Sarvam for extraction but never stored, and the complaint data stays in the browser. There is no database or object storage — the whole demo runs on a Cloudflare Worker and IndexedDB. Next we wire the mock submission to a sandboxed grievance workflow and test with real users on low-end devices."*

## Failure fallbacks (if live AI fails)

- TTS unavailable → the browser's built-in speech synthesis reads the prompt.
- Mic permission denied → a clear error banner appears; taps work everywhere.
