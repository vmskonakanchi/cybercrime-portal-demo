import { Hono, type Context } from 'hono';
import { cors } from 'hono/cors';
import { getCookie } from 'hono/cookie';
import type { HtmlEscapedString } from 'hono/utils/html';
import { ApiError } from './lib/errors.js';
import { getConfigStatus } from './lib/env.js';
import { getStrings, normalizeLang } from './lib/i18n.js';
import { transcribeAudio, synthesizeSpeech } from './lib/sarvam.js';
import {
  extractReceiptWithVision,
  makeCaption,
  translateDraftToEnglish,
} from './lib/openrouter.js';
import { processFreeformIntake } from './lib/intake.js';
import {
  advanceComplaintStatus,
  createComplaint,
  getComplaint,
  listComplaints,
} from './lib/complaintsStore.js';
import { HomePage } from './views/HomePage.js';
import { RegisterPage } from './views/RegisterPage.js';
import { EvidencePage } from './views/EvidencePage.js';
import { ReviewPage } from './views/ReviewPage.js';
import { SubmitPage } from './views/SubmitPage.js';
import { TrackPage } from './views/TrackPage.js';

const EXTRACTABLE_TYPES = new Set(['image/jpeg', 'image/png', 'application/pdf']);
const MAX_EVIDENCE_BYTES = 10 * 1024 * 1024;

function resolveLang(c: Context): string {
  return normalizeLang(c.req.query('lang') || getCookie(c, 'lang') || 'en-IN');
}

function renderHtml(c: Context, page: HtmlEscapedString | Promise<HtmlEscapedString>) {
  return c.html(`<!doctype html>\n${String(page)}`);
}

export function createApp() {
  const app = new Hono();

  app.use('/api/*', cors());

  // SSR pages rendered via hono/jsx
  app.get('/', (c) => {
    const lang = resolveLang(c);
    return renderHtml(c, <HomePage lang={lang} config={getConfigStatus()} />);
  });

  app.get('/register', (c) => {
    const queryLang = c.req.query('lang');
    const autoDetect = !queryLang || queryLang === 'auto';
    const lang = autoDetect ? 'en-IN' : normalizeLang(queryLang);
    return renderHtml(c, <RegisterPage lang={lang} autoDetect={autoDetect} config={getConfigStatus()} />);
  });

  app.get('/evidence', (c) => {
    const lang = resolveLang(c);
    return renderHtml(c, <EvidencePage lang={lang} config={getConfigStatus()} />);
  });

  app.get('/review', (c) => {
    const lang = resolveLang(c);
    return renderHtml(c, <ReviewPage lang={lang} config={getConfigStatus()} />);
  });

  app.get('/submit', (c) => {
    const lang = resolveLang(c);
    return renderHtml(c, <SubmitPage lang={lang} config={getConfigStatus()} />);
  });

  app.get('/track', async (c) => {
    const lang = resolveLang(c);
    const queryId = (c.req.query('id') || '').trim();
    const recent = await listComplaints();
    const complaint = queryId ? await getComplaint(queryId) : null;
    return renderHtml(
      c,
      <TrackPage
        lang={lang}
        config={getConfigStatus()}
        queryId={queryId}
        complaint={complaint}
        recent={recent.slice(0, 10)}
        searched={Boolean(queryId)}
      />
    );
  });

  // Health & config status
  app.get('/api/health', (c) => c.json({ ok: true, ...getConfigStatus() }));

  // Localized UI strings for live language auto-detection
  app.get('/api/i18n', (c) => {
    const lang = normalizeLang(c.req.query('lang'));
    return c.json({ lang, strings: getStrings(lang) });
  });

  // Voice transcription (Sarvam STT)
  app.post('/api/transcribe', async (c) => {
    const form = await c.req.formData();
    const audio = form.get('audio');
    if (!audio || typeof (audio as Blob).arrayBuffer !== 'function') {
      throw new ApiError(400, 'audio_required', 'Audio file is required.');
    }
    const languageCode = String(form.get('languageCode') || 'unknown');
    return c.json(await transcribeAudio(audio as File, { languageCode }));
  });

  // Text-to-speech (Sarvam TTS)
  app.post('/api/say', async (c) => {
    const { text, languageCode } = await c.req.json();
    if (!text) {
      throw new ApiError(400, 'text_required', 'Text is required.');
    }
    return c.json(await synthesizeSpeech(String(text), languageCode ? String(languageCode) : 'en-IN'));
  });

  // Free-form voice intake + optional AI clarification
  app.post('/api/intake', async (c) => {
    const body = await c.req.json();
    const transcript = typeof body.transcript === 'string' ? body.transcript.trim() : '';
    if (!transcript) {
      throw new ApiError(400, 'transcript_required', 'Transcript or description is required.');
    }
    const languageCode = body.languageCode ? String(body.languageCode) : 'en-IN';
    const turnCount = Number(body.turnCount || 0);
    const fieldHint = typeof body.fieldHint === 'string' ? body.fieldHint.trim() : undefined;
    return c.json(
      await processFreeformIntake({
        transcript,
        draft: body.draft,
        languageCode,
        turnCount: Number.isFinite(turnCount) ? turnCount : 0,
        fieldHint,
      })
    );
  });

  // Evidence voice caption
  app.post('/api/caption', async (c) => {
    const { transcript, languageCode } = await c.req.json();
    if (!transcript) {
      throw new ApiError(400, 'transcript_required', 'Transcript is required.');
    }
    return c.json(await makeCaption({ transcript: String(transcript), languageCode }));
  });

  // Receipt/screenshot extraction (OpenRouter Vision)
  app.post('/api/evidence/extract', async (c) => {
    const form = await c.req.formData();
    const file = form.get('file');
    if (!file || typeof (file as Blob).arrayBuffer !== 'function') {
      throw new ApiError(400, 'file_required', 'An image or PDF file is required.');
    }
    const typedFile = file as File;
    if (!EXTRACTABLE_TYPES.has(typedFile.type)) {
      throw new ApiError(400, 'unsupported_file_type', 'Only JPEG, PNG, and PDF receipts can be read.');
    }
    if (typedFile.size > MAX_EVIDENCE_BYTES) {
      throw new ApiError(413, 'file_too_large', 'Receipts must be under 10 MB.');
    }

    const languageCode = String(form.get('languageCode') || 'en-IN');
    const { patch } = await extractReceiptWithVision(typedFile, { languageCode });
    return c.json({ status: 'done', patch });
  });

  // Official English PDF translation
  app.post('/api/export/english', async (c) => {
    const body = await c.req.json();
    if (!body.draft || typeof body.draft !== 'object') {
      throw new ApiError(400, 'draft_required', 'A draft is required.');
    }
    return c.json(await translateDraftToEnglish(body.draft));
  });

  // Complaints persistence & tracking API
  app.get('/api/complaints', async (c) => {
    const complaints = await listComplaints();
    return c.json({ complaints });
  });

  app.post('/api/complaints', async (c) => {
    const body = await c.req.json();
    if (!body.draft || typeof body.draft !== 'object') {
      throw new ApiError(400, 'draft_required', 'A complaint draft is required.');
    }
    const complaint = await createComplaint({
      draft: body.draft,
      languageCode: body.languageCode,
      evidence: body.evidence,
    });
    return c.json({ complaint }, 201);
  });

  app.get('/api/complaints/:id', async (c) => {
    const complaint = await getComplaint(c.req.param('id'));
    if (!complaint) {
      throw new ApiError(404, 'complaint_not_found', 'No complaint found with that acknowledgement ID.');
    }
    return c.json({ complaint });
  });

  app.post('/api/complaints/:id/advance', async (c) => {
    const complaint = await advanceComplaintStatus(c.req.param('id'));
    if (!complaint) {
      throw new ApiError(404, 'complaint_not_found', 'No complaint found with that acknowledgement ID.');
    }
    return c.json({ complaint });
  });

  app.notFound((c) => {
    if (c.req.path.startsWith('/api/')) {
      return c.json({ error: { code: 'not_found', message: 'Route not found.' } }, 404);
    }
    return c.text('Page not found', 404);
  });

  app.onError((err, c) => {
    if (err instanceof ApiError) {
      console.error(`[API ${err.status}] ${err.code}: ${err.message}`);
      return c.json({ error: { code: err.code, message: err.message } }, err.status as any);
    }
    console.error(err);
    return c.json(
      { error: { code: 'internal_error', message: 'Something went wrong.' } },
      500
    );
  });

  return app;
}

const app = createApp();
export default app;
