import { API_BASE } from './config.js';

async function request(path, options) {
  let response;
  try {
    response = await fetch(API_BASE + path, options);
  } catch {
    throw new Error('Network error. Check that the server is running.');
  }
  if (!response.ok) {
    let message = `Request failed (${response.status}).`;
    try {
      const body = await response.json();
      message = body?.error?.message || message;
    } catch {
      // keep status-based message
    }
    throw new Error(message);
  }
  return response.json();
}

function postJson(path, payload) {
  return request(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export function getI18n(lang) {
  return request(`/api/i18n?lang=${encodeURIComponent(lang)}`);
}

export function transcribe(audio, languageCode) {
  const form = new FormData();
  const ext = audio?.type?.includes('mp4') ? 'answer.mp4' : 'answer.webm';
  form.append('audio', audio, ext);
  if (languageCode) form.append('languageCode', languageCode);
  return request('/api/transcribe', { method: 'POST', body: form });
}

export function say(text, languageCode) {
  return postJson('/api/say', { text, languageCode });
}

export function intake({ transcript, draft, languageCode, turnCount, fieldHint }) {
  return postJson('/api/intake', { transcript, draft, languageCode, turnCount, fieldHint });
}

export function caption({ transcript, languageCode }) {
  return postJson('/api/caption', { transcript, languageCode });
}

export function extractEvidence(file, languageCode) {
  const form = new FormData();
  form.append('file', file, file.name || 'evidence');
  if (languageCode) form.append('languageCode', languageCode);
  return request('/api/evidence/extract', { method: 'POST', body: form });
}

export function translateDraft(draft) {
  return postJson('/api/export/english', { draft });
}

export function createComplaint({ draft, languageCode, evidence }) {
  return postJson('/api/complaints', { draft, languageCode, evidence });
}

export function getComplaint(id) {
  return request(`/api/complaints/${encodeURIComponent(id)}`);
}

export function advanceComplaint(id) {
  return postJson(`/api/complaints/${encodeURIComponent(id)}/advance`, {});
}
