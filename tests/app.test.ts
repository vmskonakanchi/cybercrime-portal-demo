import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../src/app.js';

test('app renders SSR pages in selected language and handles missing keys gracefully', async () => {
  const originalSarvam = process.env.SARVAM_API_KEY;
  const originalOpenrouter = process.env.OPENROUTER_API_KEY;
  const originalDataDir = process.env.DATA_DIR;
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'app-test-'));

  delete process.env.SARVAM_API_KEY;
  delete process.env.OPENROUTER_API_KEY;
  process.env.DATA_DIR = tmpDir;

  try {
    const app = createApp();

    const healthRes = await app.request('/api/health');
    assert.equal(healthRes.status, 200);
    const health = await healthRes.json();
    assert.deepEqual(health, { ok: true, sarvamConfigured: false, openrouterConfigured: false });

    const homeRes = await app.request('/');
    assert.equal(homeRes.status, 200);
    const homeHtml = await homeRes.text();
    assert.match(homeHtml, /Register Complaint/);
    assert.match(homeHtml, /Track Complaint/);

    const registerRes = await app.request('/register');
    assert.equal(registerRes.status, 200);
    const registerHtml = await registerRes.text();
    assert.match(registerHtml, /id="recordBtn"/);
    assert.match(registerHtml, /id="langOverrideSelect"/);
    assert.match(registerHtml, /id="confirmForm"/);
    assert.match(registerHtml, /id="uploadBtn"/);
    assert.match(registerHtml, /Auto-detect language/);

    const teVoice = await app.request('/register?lang=te-IN');
    assert.equal(teVoice.status, 200);
    const teHtml = await teVoice.text();
    assert.match(teHtml, /మీ భాషను ఎంచుకొని|మీ మాటల్లో|మాట్లాడటానికి నొక్కండి/);
    assert.match(teHtml, /key not set/);

    const i18nRes = await app.request('/api/i18n?lang=te-IN');
    assert.equal(i18nRes.status, 200);
    const i18nJson = await i18nRes.json();
    assert.equal(i18nJson.lang, 'te-IN');
    assert.match(i18nJson.strings.tapToSpeak, /మాట్లాడటానికి/);

    const intakeRes = await app.request('/api/intake', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transcript: 'Test fraud', languageCode: 'en-IN' }),
    });
    assert.equal(intakeRes.status, 503);
    const intakeBody = await intakeRes.json();
    assert.match(intakeBody.error.message, /not set/i);

    const sttForm = new FormData();
    sttForm.append('audio', new Blob(['fake'], { type: 'audio/webm;codecs=opus' }), 'answer.webm');
    const sttRes = await app.request('/api/transcribe', { method: 'POST', body: sttForm });
    assert.equal(sttRes.status, 503);
    const sttBody = await sttRes.json();
    assert.equal(sttBody.error.code, 'sarvam_key_not_set');

    const createRes = await app.request('/api/complaints', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        languageCode: 'te-IN',
        draft: {
          complainant: { fullName: 'రమేష్', mobile: '9876543210' },
          incident: { narrative: '₹2,500 మోసం' },
        },
        evidence: [{ fileName: 'upi.png', mimeType: 'image/png' }],
      }),
    });
    assert.equal(createRes.status, 201);
    const { complaint } = await createRes.json();

    const advanceRes = await app.request(`/api/complaints/${complaint.acknowledgementId}/advance`, {
      method: 'POST',
    });
    assert.equal(advanceRes.status, 200);
    const { complaint: advanced } = await advanceRes.json();
    assert.equal(advanced.status, 'under_review');

    const trackPage = await app.request(`/track?id=${complaint.acknowledgementId}&lang=te-IN`);
    assert.equal(trackPage.status, 200);
    const trackHtml = await trackPage.text();
    assert.match(trackHtml, new RegExp(complaint.acknowledgementId));
    assert.match(trackHtml, /ఫిర్యాదు నమోదైంది/);
    assert.match(trackHtml, /AI పరిశీలన/);
  } finally {
    if (originalSarvam !== undefined) process.env.SARVAM_API_KEY = originalSarvam;
    if (originalOpenrouter !== undefined) process.env.OPENROUTER_API_KEY = originalOpenrouter;
    if (originalDataDir === undefined) delete process.env.DATA_DIR;
    else process.env.DATA_DIR = originalDataDir;
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
});
