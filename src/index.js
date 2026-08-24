import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { ApiError } from './lib/errors.js';
import { transcribeAudio, synthesizeSpeech, submitDocumentExtract, getDocumentExtract } from './lib/sarvam.js';
import { makeCaption, translateDraftToEnglish } from './lib/openai.js';
import { getPromptForStep } from './lib/prompts.js';
import { processAnswer } from './lib/interview.js';
import { EVIDENCE_EXTRACT_SCHEMA, mapExtractResultToPatch } from './lib/evidence.js';

const app = new Hono();

app.use('/api/*', cors());

app.get('/api/health', (c) => c.json({ ok: true }));

app.get('/api/prompt', (c) => {
  const step = c.req.query('step') || 'story';
  const languageCode = c.req.query('languageCode') || 'en-IN';
  return c.json({
    step,
    languageCode,
    prompt: { text: getPromptForStep(step, languageCode), languageCode },
  });
});

app.post('/api/transcribe', async (c) => {
  const form = await c.req.formData();
  const audio = form.get('audio');
  if (!audio || typeof audio.arrayBuffer !== 'function') {
    throw new ApiError(400, 'audio_required', 'Audio file is required.');
  }
  const languageCode = form.get('languageCode') || 'unknown';
  return c.json(await transcribeAudio(c.env, audio, { languageCode }));
});

app.post('/api/say', async (c) => {
  const { text, languageCode } = await c.req.json();
  if (!text) {
    throw new ApiError(400, 'text_required', 'Text is required.');
  }
  return c.json(await synthesizeSpeech(c.env, text, languageCode || 'en-IN'));
});

app.post('/api/extract', async (c) => {
  const body = await c.req.json();
  if (!body.transcript) {
    throw new ApiError(400, 'transcript_required', 'Transcript is required.');
  }
  const languageCode = body.languageCode || 'en-IN';
  const step = body.step || 'story';
  return c.json(
    await processAnswer(c.env, {
      transcript: body.transcript,
      draft: body.draft,
      step,
      languageCode,
    })
  );
});

app.post('/api/caption', async (c) => {
  const { transcript, languageCode } = await c.req.json();
  if (!transcript) {
    throw new ApiError(400, 'transcript_required', 'Transcript is required.');
  }
  return c.json(await makeCaption(c.env, { transcript, languageCode }));
});

const EXTRACTABLE_TYPES = new Set(['image/jpeg', 'image/png', 'application/pdf']);
const MAX_EVIDENCE_BYTES = 10 * 1024 * 1024;

app.post('/api/evidence/extract', async (c) => {
  const form = await c.req.formData();
  const file = form.get('file');
  if (!file || typeof file.arrayBuffer !== 'function') {
    throw new ApiError(400, 'file_required', 'An image or PDF file is required.');
  }
  if (!EXTRACTABLE_TYPES.has(file.type)) {
    throw new ApiError(400, 'unsupported_file_type', 'Only JPEG, PNG, and PDF receipts can be read.');
  }
  if (file.size > MAX_EVIDENCE_BYTES) {
    throw new ApiError(413, 'file_too_large', 'Receipts must be under 10 MB.');
  }

  const languageCode = form.get('languageCode') || 'en-IN';
  const { jobId } = await submitDocumentExtract(c.env, file, {
    languageCode,
    schema: EVIDENCE_EXTRACT_SCHEMA,
  });
  return c.json({ jobId });
});

app.get('/api/evidence/extract/:jobId', async (c) => {
  const jobId = c.req.param('jobId');
  const result = await getDocumentExtract(c.env, jobId);
  if (result.status === 'done') {
    return c.json({ status: 'done', patch: mapExtractResultToPatch(result.result) });
  }
  if (result.status === 'error') {
    return c.json({ status: 'error', message: result.message });
  }
  return c.json({ status: 'pending' });
});

app.post('/api/export/english', async (c) => {
  const body = await c.req.json();
  if (!body.draft || typeof body.draft !== 'object') {
    throw new ApiError(400, 'draft_required', 'A draft is required.');
  }
  return c.json(await translateDraftToEnglish(c.env, body.draft));
});

app.notFound((c) =>
  c.json({ error: { code: 'not_found', message: 'Route not found.' } }, 404)
);

app.onError((err, c) => {
  if (err instanceof ApiError) {
    return c.json({ error: { code: err.code, message: err.message } }, err.status);
  }
  console.error(err);
  return c.json(
    { error: { code: 'internal_error', message: 'Something went wrong.' } },
    500
  );
});

export default app;
