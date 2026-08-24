import * as api from './api.js';
import { recordOnce } from './audio.js';
import {
  getSessionId,
  goTo,
  hideError,
  showError,
  startOver,
} from './shared.js';
import { speak } from './speech.js';
import { mergeDraft } from './draft.js';
import {
  addEvidence,
  getEvidence,
  getSession,
  removeEvidence,
  saveSession,
  updateEvidenceCaption,
} from './store.js';

const els = {
  errorBanner: document.getElementById('errorBanner'),
  evidencePrompt: document.getElementById('evidencePrompt'),
  speakEvidenceBtn: document.getElementById('speakEvidenceBtn'),
  speakingStatus: document.getElementById('speakingStatus'),
  cameraBtn: document.getElementById('cameraBtn'),
  uploadBtn: document.getElementById('uploadBtn'),
  cameraInput: document.getElementById('cameraInput'),
  uploadInput: document.getElementById('uploadInput'),
  evidenceList: document.getElementById('evidenceList'),
  emptyEvidence: document.getElementById('emptyEvidence'),
  loadingOverlay: document.getElementById('loadingOverlay'),
  loadingMessage: document.getElementById('loadingMessage'),
  continueBtn: document.getElementById('continueBtn'),
  startOverBtn: document.getElementById('startOverBtn'),
};

let session = null;
let activeCaption = null;

const EXTRACTABLE_TYPES = new Set(['image/jpeg', 'image/png', 'application/pdf']);
const readingStates = {};
let speaking = false;
let activeRequests = 0;

function showLoading(message) {
  activeRequests += 1;
  els.loadingMessage.textContent = message;
  els.loadingOverlay.classList.remove('hidden');
}

function hideLoading() {
  activeRequests = Math.max(0, activeRequests - 1);
  if (activeRequests === 0) {
    els.loadingOverlay.classList.add('hidden');
  }
}

async function loadSession() {
  const id = getSessionId();
  if (!id) {
    goTo('index.html');
    return null;
  }
  const found = await getSession(id);
  if (!found) {
    goTo('index.html');
    return null;
  }
  return found;
}

async function renderEvidence() {
  const rows = await getEvidence(session.id);
  els.evidenceList.replaceChildren();
  els.emptyEvidence.classList.toggle('hidden', rows.length > 0);

  for (const record of rows) {
    const card = document.createElement('div');
    card.className = 'evidence-card';

    const thumb = document.createElement('div');
    thumb.className = 'evidence-thumb';
    if (record.mimeType.startsWith('image/')) {
      const image = document.createElement('img');
      image.src = URL.createObjectURL(record.blob);
      image.alt = record.fileName;
      thumb.appendChild(image);
    } else {
      thumb.textContent = '📄 PDF';
    }

    const info = document.createElement('div');
    info.className = 'evidence-info';

    const name = document.createElement('strong');
    name.textContent = record.fileName;
    const caption = document.createElement('p');
    caption.className = 'muted';
    caption.textContent = record.caption || 'No description yet.';
    info.append(name, caption);

    if (readingStates[record.id]) {
      const state = readingStates[record.id];
      const status = document.createElement('div');
      status.className = 'evidence-status';
      status.dataset.state = state.state;
      if (state.state === 'reading') {
        card.classList.add('is-reading');
        const spinner = document.createElement('span');
        spinner.className = 'spinner';
        spinner.setAttribute('aria-hidden', 'true');
        status.appendChild(spinner);
      }
      const text = document.createElement('span');
      text.textContent = state.text;
      status.appendChild(text);
      info.appendChild(status);
    }

    const actions = document.createElement('div');
    actions.className = 'evidence-actions';

    const captionBtn = document.createElement('button');
    captionBtn.type = 'button';
    captionBtn.textContent = '🎙️ Describe by voice';
    captionBtn.addEventListener('click', () => toggleCaption(record.id, captionBtn));

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.textContent = 'Remove';
    removeBtn.addEventListener('click', async () => {
      delete readingStates[record.id];
      await removeEvidence(record.id);
      await renderEvidence();
    });

    actions.append(captionBtn, removeBtn);
    info.appendChild(actions);
    card.append(thumb, info);
    els.evidenceList.appendChild(card);
  }

  els.continueBtn.disabled = Object.values(readingStates).some((state) => state.state === 'reading');
}

async function handleFile(file) {
  hideError(els.errorBanner);
  try {
    const record = await addEvidence(session.id, file);
    await renderEvidence();
    autoReadEvidence(record);
  } catch (error) {
    showError(els.errorBanner, error.message || 'Could not add evidence.');
  }
}

async function autoReadEvidence(record) {
  if (!EXTRACTABLE_TYPES.has(record.mimeType)) return;

  readingStates[record.id] = { state: 'reading', text: 'Reading receipt…' };
  await renderEvidence();
  showLoading('Reading receipt…');

  try {
    const { jobId } = await api.extractEvidenceSubmit(record.blob, session.languageCode);
    let outcome;
    for (let attempt = 0; attempt < 15; attempt += 1) {
      outcome = await api.extractEvidenceStatus(jobId);
      if (outcome.status !== 'pending') break;
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }

    if (outcome && outcome.status === 'done') {
      session.draft = mergeDraft(session.draft, outcome.patch);
      await saveSession(session);
      readingStates[record.id] = { state: 'done', text: 'Receipt read and fields filled.' };
    } else {
      readingStates[record.id] = {
        state: 'error',
        text: outcome?.message || 'Could not read the receipt.',
      };
    }
  } catch (error) {
    readingStates[record.id] = {
      state: 'error',
      text: error.message || 'Could not read the receipt.',
    };
  } finally {
    hideLoading();
  }

  await renderEvidence();
}

async function speakPrompt() {
  if (speaking) return;
  speaking = true;
  els.speakEvidenceBtn.disabled = true;
  els.speakEvidenceBtn.textContent = '🔊 Speaking…';
  els.speakingStatus.textContent = 'Speaking…';
  try {
    await speak(els.evidencePrompt.textContent, session.languageCode);
  } finally {
    els.speakEvidenceBtn.disabled = false;
    els.speakEvidenceBtn.textContent = '🔊 Hear question';
    els.speakingStatus.textContent = '';
    speaking = false;
  }
}

async function processCaption(evidenceId, blob) {
  showLoading('Processing description…');
  try {
    const { transcript } = await api.transcribe(blob, session.languageCode);
    const { caption } = await api.caption({
      transcript,
      languageCode: session.languageCode,
    });
    await updateEvidenceCaption(evidenceId, caption);
    await renderEvidence();
  } catch (error) {
    showError(els.errorBanner, error.message || 'Could not caption the evidence.');
  } finally {
    hideLoading();
  }
}

async function toggleCaption(evidenceId, button) {
  hideError(els.errorBanner);

  if (activeCaption) {
    const active = activeCaption;
    activeCaption = null;
    active.recorder.stop();
    button.textContent = '🎙️ Describe by voice';
    await processCaption(active.evidenceId, await active.stopped);
    return;
  }

  try {
    const active = await recordOnce();
    activeCaption = { evidenceId, ...active, button };
    button.textContent = '🔴 Listening... tap to stop';
  } catch (error) {
    showError(els.errorBanner, error.message || 'Microphone is unavailable.');
  }
}

els.cameraBtn.addEventListener('click', () => els.cameraInput.click());
els.uploadBtn.addEventListener('click', () => els.uploadInput.click());
els.cameraInput.addEventListener('change', async () => {
  const file = els.cameraInput.files[0];
  els.cameraInput.value = '';
  if (file) await handleFile(file);
});
els.uploadInput.addEventListener('change', async () => {
  for (const file of els.uploadInput.files) {
    await handleFile(file);
  }
  els.uploadInput.value = '';
});
els.continueBtn.addEventListener('click', () => goTo('review.html', session.id));
els.startOverBtn.addEventListener('click', startOver);

async function init() {
  session = await loadSession();
  if (!session) return;

  const promptData = await api.prompt('evidence', session.languageCode);
  els.evidencePrompt.textContent = promptData.prompt.text;
  els.speakEvidenceBtn.addEventListener('click', speakPrompt);
  speakPrompt();
  await renderEvidence();
}

init();
