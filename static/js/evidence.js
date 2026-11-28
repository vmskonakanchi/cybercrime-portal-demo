import * as api from './api.js';
import { recordSegmented } from './audio.js';
import {
  getBootstrap,
  getSessionId,
  goTo,
  hideError,
  setSessionId,
  showError,
  startOver,
} from './shared.js';
import { speak } from './speech.js';
import { mergeDraft } from './draft.js';
import {
  addEvidence,
  createSession,
  getEvidence,
  getSession,
  removeEvidence,
  saveSession,
  updateEvidenceCaption,
} from './store.js';

const { lang, strings } = getBootstrap();
const evStrings = strings.evidence;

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
const objectUrls = [];
let speaking = false;
let activeRequests = 0;

function setActionsDisabled(disabled) {
  els.cameraBtn.disabled = disabled;
  els.uploadBtn.disabled = disabled;
  els.speakEvidenceBtn.disabled = disabled || speaking;
  els.startOverBtn.disabled = disabled;
  els.continueBtn.disabled =
    disabled || Object.values(readingStates).some((state) => state.state === 'reading');
  els.evidenceList.querySelectorAll('button').forEach((btn) => {
    btn.disabled = disabled;
  });
}

function showLoading(message) {
  activeRequests += 1;
  els.loadingMessage.textContent = message;
  els.loadingOverlay.classList.remove('hidden');
  setActionsDisabled(true);
}

function hideLoading() {
  activeRequests = Math.max(0, activeRequests - 1);
  if (activeRequests === 0) {
    els.loadingOverlay.classList.add('hidden');
    setActionsDisabled(false);
  }
}

function clearObjectUrls() {
  while (objectUrls.length > 0) {
    URL.revokeObjectURL(objectUrls.pop());
  }
}

async function ensureSession() {
  const id = getSessionId();
  if (id) {
    const found = await getSession(id);
    if (found) return found;
  }
  const created = await createSession({ languageCode: lang });
  setSessionId(created.id);
  return created;
}

async function renderEvidence() {
  clearObjectUrls();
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
      const url = URL.createObjectURL(record.blob);
      objectUrls.push(url);
      image.src = url;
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
    caption.textContent = record.caption || evStrings.noCaption;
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
    captionBtn.textContent =
      activeCaption?.evidenceId === record.id
        ? evStrings.listeningTapStop
        : evStrings.describeByVoice;
    captionBtn.addEventListener('click', () => toggleCaption(record.id, captionBtn));

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.textContent = evStrings.remove;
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

  setActionsDisabled(activeRequests > 0);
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

  readingStates[record.id] = { state: 'reading', text: evStrings.readingReceipt };
  await renderEvidence();
  showLoading(evStrings.readingReceipt);

  try {
    const outcome = await api.extractEvidence(record.blob, session.languageCode);

    if (outcome && outcome.status === 'done') {
      session.draft = mergeDraft(session.draft, outcome.patch);
      await saveSession(session);
      readingStates[record.id] = { state: 'done', text: evStrings.receiptReadDone };
    } else {
      readingStates[record.id] = {
        state: 'error',
        text: outcome?.message || evStrings.receiptReadError,
      };
    }
  } catch (error) {
    readingStates[record.id] = {
      state: 'error',
      text: error.message || evStrings.receiptReadError,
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
  els.speakEvidenceBtn.textContent = strings.speaking;
  els.speakingStatus.textContent = strings.speaking;
  try {
    await speak(els.evidencePrompt.textContent, session.languageCode);
  } finally {
    els.speakEvidenceBtn.disabled = false;
    els.speakEvidenceBtn.textContent = evStrings.hearQuestion;
    els.speakingStatus.textContent = '';
    speaking = false;
  }
}

async function processCaption(evidenceId, blobs) {
  showLoading(strings.processing);
  try {
    const parts = [];
    for (const blob of blobs) {
      const { transcript } = await api.transcribe(blob, session.languageCode);
      if (transcript && transcript.trim()) parts.push(transcript.trim());
    }
    const { caption } = await api.caption({
      transcript: parts.join(' ').trim(),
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
    active.button.textContent = evStrings.describeByVoice;
    const blobs = await active.stop();
    await processCaption(active.evidenceId, blobs);
    if (active.evidenceId === evidenceId) return;
  }

  try {
    const chosenMicId = localStorage.getItem('preferredMicId') || '';
    const active = await recordSegmented({ segmentMs: 25000, deviceId: chosenMicId });
    activeCaption = { evidenceId, ...active, button };
    button.textContent = evStrings.listeningTapStop;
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
els.continueBtn.addEventListener('click', () => goTo('/review', session.id, lang));
els.startOverBtn.addEventListener('click', () => startOver(lang));

async function init() {
  session = await ensureSession();
  els.speakEvidenceBtn.addEventListener('click', speakPrompt);
  await renderEvidence();
}

init();
