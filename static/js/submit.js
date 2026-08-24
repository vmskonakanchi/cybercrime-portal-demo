import { renderComplaintText } from './draft.js';
import { buildComplaintPdf } from './pdf.js';
import { translateDraft } from './api.js';
import {
  getSession,
  saveComplaint,
  saveSession,
} from './store.js';
import {
  getSessionId,
  goTo,
  hideError,
  showError,
  startOver,
} from './shared.js';

const FIXED_OTP = '0000';

const els = {
  errorBanner: document.getElementById('errorBanner'),
  verifyCard: document.getElementById('verifyCard'),
  resultCard: document.getElementById('resultCard'),
  otpInput: document.getElementById('otpInput'),
  verifyBtn: document.getElementById('verifyBtn'),
  ackId: document.getElementById('ackId'),
  downloadBtn: document.getElementById('downloadBtn'),
  downloadTextBtn: document.getElementById('downloadTextBtn'),
  startOverBtn: document.getElementById('startOverBtn'),
};

let session = null;

function showResult(acknowledgementId) {
  els.verifyCard.classList.add('hidden');
  els.resultCard.classList.remove('hidden');
  els.ackId.textContent = acknowledgementId;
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
  button.textContent = 'Preparing…';
  try {
    let draft = session.draft;
    if (hasNonAscii(draft)) {
      const result = await translateDraft(draft);
      draft = result.draft;
    }
    downloadBlob(buildComplaintPdf(draft), 'complaint-draft.pdf');
  } catch {
    downloadBlob(buildComplaintPdf(session.draft), 'complaint-draft.pdf');
  } finally {
    button.disabled = false;
    button.textContent = '⬇️ Download complaint (PDF)';
  }
}

function downloadText() {
  const text = renderComplaintText(session.draft);
  downloadBlob(new Blob([text], { type: 'text/plain' }), 'complaint-draft.txt');
}

els.verifyBtn.addEventListener('click', async () => {
  hideError(els.errorBanner);
  if (els.otpInput.value.trim() !== FIXED_OTP) {
    showError(els.errorBanner, 'Incorrect demo OTP. The demo code is 0000.');
    return;
  }

  try {
    session.status = 'submitted';
    await saveSession(session);
    const complaint = await saveComplaint(session.id, session.draft);
    session.acknowledgementId = complaint.acknowledgementId;
    await saveSession(session);
    showResult(complaint.acknowledgementId);
  } catch (error) {
    showError(els.errorBanner, error.message || 'Could not submit the complaint.');
  }
});

els.downloadBtn.addEventListener('click', downloadPdf);
els.downloadTextBtn.addEventListener('click', downloadText);
els.startOverBtn.addEventListener('click', startOver);

async function init() {
  session = await getSession(getSessionId());
  if (!session) {
    goTo('index.html');
    return;
  }
  if (session.status === 'submitted' && session.acknowledgementId) {
    showResult(session.acknowledgementId);
  }
}

init();
