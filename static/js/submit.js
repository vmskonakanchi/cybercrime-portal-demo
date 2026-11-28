import { renderComplaintText } from './draft.js';
import { buildComplaintPdf } from './pdf.js';
import * as api from './api.js';
import {
  createSession,
  getEvidence,
  getSession,
  saveComplaint,
  saveSession,
} from './store.js';
import {
  getBootstrap,
  getSessionId,
  hideError,
  setSessionId,
  showError,
  startOver,
} from './shared.js';

const FIXED_OTP = '0000';
const { lang, strings } = getBootstrap();

const els = {
  errorBanner: document.getElementById('errorBanner'),
  verifyCard: document.getElementById('verifyCard'),
  resultCard: document.getElementById('resultCard'),
  otpInput: document.getElementById('otpInput'),
  verifyBtn: document.getElementById('verifyBtn'),
  ackId: document.getElementById('ackId'),
  trackComplaintLink: document.getElementById('trackComplaintLink'),
  downloadBtn: document.getElementById('downloadBtn'),
  downloadTextBtn: document.getElementById('downloadTextBtn'),
  startOverBtn: document.getElementById('startOverBtn'),
};

let session = null;

function showResult(acknowledgementId) {
  els.verifyCard.classList.add('hidden');
  els.resultCard.classList.remove('hidden');
  els.ackId.textContent = acknowledgementId;
  els.trackComplaintLink.href = `/track?id=${encodeURIComponent(acknowledgementId)}&lang=${encodeURIComponent(lang)}`;
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function hasNonAscii(draft) {
  return /[^\x00-\x7F]/.test(JSON.stringify(draft));
}

async function downloadPdf() {
  const button = els.downloadBtn;
  button.disabled = true;
  button.textContent = strings.submit.preparing;
  try {
    let draft = session.draft;
    if (hasNonAscii(draft)) {
      const result = await api.translateDraft(draft);
      draft = result.draft;
    }
    downloadBlob(buildComplaintPdf(draft), `${session.acknowledgementId || 'complaint'}-draft.pdf`);
  } catch {
    downloadBlob(buildComplaintPdf(session.draft), `${session.acknowledgementId || 'complaint'}-draft.pdf`);
  } finally {
    button.disabled = false;
    button.textContent = strings.submit.downloadPdf;
  }
}

function downloadText() {
  const text = renderComplaintText(session.draft);
  downloadBlob(
    new Blob([text], { type: 'text/plain' }),
    `${session.acknowledgementId || 'complaint'}-draft.txt`
  );
}

els.verifyBtn.addEventListener('click', async () => {
  hideError(els.errorBanner);
  if (els.otpInput.value.trim() !== FIXED_OTP) {
    showError(els.errorBanner, 'Incorrect demo OTP. The demo code is 0000.');
    return;
  }

  els.verifyBtn.disabled = true;
  try {
    const evidenceRows = await getEvidence(session.id);
    const evidenceSummary = evidenceRows.map((ev) => ({
      fileName: ev.fileName,
      mimeType: ev.mimeType,
      caption: ev.caption || '',
    }));

    const { complaint } = await api.createComplaint({
      draft: session.draft,
      languageCode: session.languageCode || lang,
      evidence: evidenceSummary,
    });

    session.status = 'submitted';
    session.acknowledgementId = complaint.acknowledgementId;
    await saveSession(session);
    await saveComplaint(session.id, session.draft);
    showResult(complaint.acknowledgementId);
  } catch (error) {
    showError(els.errorBanner, error.message || 'Could not submit the complaint.');
  } finally {
    els.verifyBtn.disabled = false;
  }
});

els.downloadBtn.addEventListener('click', downloadPdf);
els.downloadTextBtn.addEventListener('click', downloadText);
els.startOverBtn.addEventListener('click', () => startOver(lang));

async function init() {
  session = await getSession(getSessionId());
  if (!session) {
    session = await createSession({ languageCode: lang });
    setSessionId(session.id);
  }
  if (session.status === 'submitted' && session.acknowledgementId) {
    showResult(session.acknowledgementId);
  }
}

init();
