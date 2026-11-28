import * as api from './api.js';
import { renderComplaintText } from './draft.js';
import { buildComplaintPdf } from './pdf.js';
import { getBootstrap } from './shared.js';

const { strings } = getBootstrap();

const card = document.getElementById('trackedComplaintCard');
const advanceBtn = document.getElementById('advanceStatusBtn');
const downloadPdfBtn = document.getElementById('trackDownloadPdfBtn');
const downloadTextBtn = document.getElementById('trackDownloadTextBtn');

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

if (card) {
  const ackId = card.dataset.ackId;

  advanceBtn?.addEventListener('click', async () => {
    advanceBtn.disabled = true;
    try {
      await api.advanceComplaint(ackId);
      window.location.reload();
    } catch {
      advanceBtn.disabled = false;
    }
  });

  downloadPdfBtn?.addEventListener('click', async () => {
    downloadPdfBtn.disabled = true;
    downloadPdfBtn.textContent = strings.submit.preparing;
    try {
      const { complaint } = await api.getComplaint(ackId);
      let draft = complaint.draft;
      if (hasNonAscii(draft)) {
        try {
          const translated = await api.translateDraft(draft);
          draft = translated.draft;
        } catch {
          // fallback to current draft if OpenAI key is not set
        }
      }
      downloadBlob(buildComplaintPdf(draft), `${ackId}-complaint.pdf`);
    } finally {
      downloadPdfBtn.disabled = false;
      downloadPdfBtn.textContent = strings.submit.downloadPdf;
    }
  });

  downloadTextBtn?.addEventListener('click', async () => {
    const { complaint } = await api.getComplaint(ackId);
    const text = renderComplaintText(complaint.draft);
    downloadBlob(new Blob([text], { type: 'text/plain' }), `${ackId}-complaint.txt`);
  });
}
