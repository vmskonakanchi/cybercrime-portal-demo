import { dbPut, dbGet, dbDelete, dbGetByIndex } from './db.js';
import { emptyDraft, makeAcknowledgementId } from './draft.js';

export async function createSession({ languageCode = 'en-IN' } = {}) {
  const session = {
    id: crypto.randomUUID(),
    languageCode,
    status: 'in_progress',
    currentStep: 'story',
    draft: emptyDraft(),
    transcriptLog: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  await dbPut('sessions', session);
  return session;
}

export async function getSession(sessionId) {
  if (!sessionId) return null;
  return dbGet('sessions', sessionId);
}

export async function saveSession(session) {
  session.updatedAt = new Date().toISOString();
  await dbPut('sessions', session);
  return session;
}

export async function getEvidence(sessionId) {
  const rows = await dbGetByIndex('evidence', 'sessionId', sessionId);
  return rows.sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1));
}

const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf',
]);

export async function addEvidence(sessionId, file, caption = '') {
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error('Only images and PDFs are supported.');
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('Evidence must be under 10 MB.');
  }
  const record = {
    id: crypto.randomUUID(),
    sessionId,
    blob: file,
    fileName: file.name || 'evidence',
    mimeType: file.type,
    size: file.size,
    caption,
    createdAt: new Date().toISOString(),
  };
  await dbPut('evidence', record);
  return record;
}

export async function updateEvidenceCaption(evidenceId, caption) {
  const record = await dbGet('evidence', evidenceId);
  if (!record) throw new Error('Evidence not found.');
  record.caption = caption;
  await dbPut('evidence', record);
  return record;
}

export async function removeEvidence(evidenceId) {
  await dbDelete('evidence', evidenceId);
}

export async function saveComplaint(sessionId, draft) {
  const complaint = {
    acknowledgementId: makeAcknowledgementId(),
    sessionId,
    draft,
    submittedAt: new Date().toISOString(),
  };
  await dbPut('complaints', complaint);
  return complaint;
}
