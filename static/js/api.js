import { API_BASE } from './config.js';

async function request(path, options) {
  let response;
  try {
    response = await fetch(API_BASE + path, options);
  } catch {
    throw new Error('Network error. Check that the Worker API is running.');
  }
  if (!response.ok) {
    let message = `Request failed (${response.status}).`;
    try {
      const body = await response.json();
      message = body?.error?.message || message;
    } catch {
      // keep the status-based message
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

export function transcribe(audio, languageCode) {
  const form = new FormData();
  form.append('audio', audio, 'answer.webm');
  if (languageCode) form.append('languageCode', languageCode);
  return request('/api/transcribe', { method: 'POST', body: form });
}

export function prompt(step, languageCode) {
  return request(`/api/prompt?step=${encodeURIComponent(step)}&languageCode=${encodeURIComponent(languageCode)}`);
}

export function say(text, languageCode) {
  return postJson('/api/say', { text, languageCode });
}

export function extract({ transcript, draft, step, languageCode }) {
  return postJson('/api/extract', { transcript, draft, step, languageCode });
}

export function caption({ transcript, languageCode }) {
  return postJson('/api/caption', { transcript, languageCode });
}

export function extractEvidenceSubmit(file, languageCode) {
  const form = new FormData();
  form.append('file', file, file.name || 'evidence');
  if (languageCode) form.append('languageCode', languageCode);
  return request('/api/evidence/extract', { method: 'POST', body: form });
}

export function extractEvidenceStatus(jobId) {
  return request(`/api/evidence/extract/${encodeURIComponent(jobId)}`);
}

export function translateDraft(draft) {
  return postJson('/api/export/english', { draft });
}
