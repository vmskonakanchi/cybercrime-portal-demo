import * as api from './api.js';
import { listMicrophones, recordSegmented } from './audio.js';
import { mergeDraft } from './draft.js';
import {
  getBootstrap,
  goTo,
  hideError,
  setLanguageCookie,
  setSessionId,
  showError,
  startOver,
} from './shared.js';
import { speak } from './speech.js';
import {
  addEvidence,
  createSession,
  getEvidence,
  getSession,
  removeEvidence,
  saveSession,
} from './store.js';

const bootstrap = getBootstrap();
let strings = bootstrap.strings;

const intakeCard = document.getElementById('intakeCard');
const initialAuto = intakeCard?.dataset.initialAuto === 'true';
let activeLang = initialAuto ? 'auto' : bootstrap.lang;

let currentSession = null;
let recorder = null;
let recording = false;
let starting = false;
let busy = false;
let activeFieldMic = null;

const EXTRACTABLE_TYPES = new Set(['image/jpeg', 'image/png', 'application/pdf']);
const readingStates = {};
const objectUrls = [];

if (intakeCard) {
  const els = {
    heroBadgeText: document.getElementById('heroBadgeText'),
    heroTitleText: document.getElementById('heroTitleText'),
    heroLedeText: document.getElementById('heroLedeText'),
    langOverrideSelect: document.getElementById('langOverrideSelect'),
    errorBanner: document.getElementById('errorBanner'),
    confirmErrorBanner: document.getElementById('confirmErrorBanner'),
    promptText: document.getElementById('promptText'),
    clarificationBadge: document.getElementById('clarificationBadge'),
    hearPromptBtn: document.getElementById('hearPromptBtn'),
    startOverBtn: document.getElementById('startOverBtn'),
    micLabelText: document.getElementById('micLabelText'),
    recordBtn: document.getElementById('recordBtn'),
    micPickerWrap: document.getElementById('micPickerWrap'),
    micSelect: document.getElementById('micSelect'),
    micMeterWrap: document.getElementById('micMeterWrap'),
    micMeterBar: document.getElementById('micMeterBar'),
    recordingStatus: document.getElementById('recordingStatus'),
    turnLoader: document.getElementById('turnLoader'),
    turnLoaderText: document.getElementById('turnLoaderText'),
    orTypeSummary: document.getElementById('orTypeSummary'),
    manualTranscriptInput: document.getElementById('manualTranscriptInput'),
    submitTextBtn: document.getElementById('submitTextBtn'),
    skipQuestionsBtn: document.getElementById('skipQuestionsBtn'),
    transcriptCard: document.getElementById('transcriptCard'),
    heardHeadingText: document.getElementById('heardHeadingText'),
    transcriptText: document.getElementById('transcriptText'),
    confirmationCard: document.getElementById('confirmationCard'),
    confirmHeadingText: document.getElementById('confirmHeadingText'),
    confirmHintText: document.getElementById('confirmHintText'),
    fieldVoiceHintText: document.getElementById('fieldVoiceHintText'),
    summaryBox: document.getElementById('summaryBox'),
    summaryText: document.getElementById('summaryText'),
    hearSummaryBtn: document.getElementById('hearSummaryBtn'),
    confirmForm: document.getElementById('confirmForm'),
    extractedSummaryRoot: document.getElementById('extractedSummaryRoot'),
    receiptHeadingText: document.getElementById('receiptHeadingText'),
    receiptPromptText: document.getElementById('receiptPromptText'),
    cameraBtn: document.getElementById('cameraBtn'),
    uploadBtn: document.getElementById('uploadBtn'),
    cameraInput: document.getElementById('cameraInput'),
    uploadInput: document.getElementById('uploadInput'),
    evidenceList: document.getElementById('evidenceList'),
    emptyEvidence: document.getElementById('emptyEvidence'),
    confirmContinueBtn: document.getElementById('confirmContinueBtn'),
    addMoreBtn: document.getElementById('addMoreBtn'),
    confirmStartOverBtn: document.getElementById('confirmStartOverBtn'),
  };

  const getResolvedLang = () => (activeLang === 'auto' ? 'en-IN' : activeLang);

  const setStatus = (text) => {
    els.recordingStatus.textContent = text;
  };

  const showTurnLoader = (message) => {
    els.turnLoader?.classList.remove('hidden');
    if (els.turnLoaderText) els.turnLoaderText.textContent = message;
  };

  const hideTurnLoader = () => {
    els.turnLoader?.classList.add('hidden');
  };

  const setControlsDisabled = (disabled, { allowRecordBtn = false, allowFieldPath = '' } = {}) => {
    els.recordBtn.disabled = disabled && !allowRecordBtn;
    els.submitTextBtn.disabled = disabled;
    els.skipQuestionsBtn.disabled = disabled;
    els.manualTranscriptInput.disabled = disabled;
    els.hearPromptBtn.disabled = disabled;
    els.hearSummaryBtn.disabled = disabled;
    els.startOverBtn.disabled = disabled;
    els.confirmStartOverBtn.disabled = disabled;
    els.addMoreBtn.disabled = disabled;
    els.cameraBtn.disabled = disabled;
    els.uploadBtn.disabled = disabled;
    const readingAny = Object.values(readingStates).some((st) => st.state === 'reading');
    els.confirmContinueBtn.disabled = disabled || readingAny;
    if (els.langOverrideSelect) els.langOverrideSelect.disabled = disabled;
    if (els.micSelect) els.micSelect.disabled = disabled;
    els.extractedSummaryRoot.querySelectorAll('.field-mic-btn').forEach((btn) => {
      btn.disabled = disabled && btn.dataset.fieldPath !== allowFieldPath;
    });
    els.evidenceList.querySelectorAll('button').forEach((btn) => {
      btn.disabled = disabled;
    });
  };

  const setUiBusy = (isBusy) => {
    busy = isBusy;
    setControlsDisabled(isBusy);
  };

  const setRecordReady = (ready) => {
    els.recordBtn.disabled = !ready || busy;
    els.recordBtn.classList.remove('recording');
    els.recordBtn.textContent = ready ? strings.tapToSpeak : strings.speaking;
    if (ready) setStatus('');
  };

  const applyUiStrings = (nextLang, nextStrings) => {
    strings = nextStrings;
    if (els.heroBadgeText) els.heroBadgeText.textContent = strings.heroBadge;
    if (els.heroTitleText) els.heroTitleText.textContent = strings.heroTitle;
    if (els.heroLedeText) els.heroLedeText.textContent = strings.heroLede;
    if (els.clarificationBadge) els.clarificationBadge.textContent = strings.clarificationBadge;
    if (!currentSession?.clarificationQuestion && els.promptText) {
      els.promptText.textContent = strings.openPrompt;
    }
    if (els.hearPromptBtn) els.hearPromptBtn.textContent = strings.evidence.hearQuestion;
    if (els.startOverBtn) els.startOverBtn.textContent = strings.startOverBtn;
    if (els.confirmStartOverBtn) els.confirmStartOverBtn.textContent = strings.startOverBtn;
    if (els.micLabelText) els.micLabelText.textContent = strings.microphoneLabel;
    if (!recording && !busy && els.recordBtn) els.recordBtn.textContent = strings.tapToSpeak;
    if (els.orTypeSummary) els.orTypeSummary.textContent = strings.orTypeLabel;
    if (els.manualTranscriptInput) els.manualTranscriptInput.placeholder = strings.textPlaceholder;
    if (els.submitTextBtn) els.submitTextBtn.textContent = strings.submitTextBtn;
    if (els.skipQuestionsBtn) els.skipQuestionsBtn.textContent = strings.skipClarificationBtn;
    if (els.heardHeadingText) els.heardHeadingText.textContent = strings.heardHeading;
    if (els.confirmHeadingText) els.confirmHeadingText.textContent = strings.confirmHeading;
    if (els.confirmHintText) els.confirmHintText.textContent = strings.confirmHint;
    if (els.fieldVoiceHintText) els.fieldVoiceHintText.textContent = strings.fieldVoiceHint;
    if (els.hearSummaryBtn) els.hearSummaryBtn.textContent = strings.hearSummaryBtn;
    if (els.receiptHeadingText) els.receiptHeadingText.textContent = strings.evidence.title;
    if (els.receiptPromptText) els.receiptPromptText.textContent = strings.evidence.prompt;
    if (els.cameraBtn) els.cameraBtn.textContent = strings.evidence.takePhoto;
    if (els.uploadBtn) els.uploadBtn.textContent = strings.evidence.uploadFile;
    if (els.emptyEvidence) els.emptyEvidence.textContent = strings.evidence.empty;
    if (els.confirmContinueBtn) els.confirmContinueBtn.textContent = strings.review.continueSubmit;
    if (els.addMoreBtn) els.addMoreBtn.textContent = strings.addMoreDetailsBtn;

    const trackNav = document.querySelector('a.nav-link[href^="/track"]');
    if (trackNav) {
      trackNav.textContent = strings.navTrack;
      trackNav.href = `/track?lang=${encodeURIComponent(nextLang)}`;
    }
    const reportNav = document.querySelector('a.nav-link[href^="/register"]');
    if (reportNav) reportNav.textContent = strings.navReport;
  };

  const applyDetectedLanguage = async (detectedLang) => {
    if (!detectedLang || detectedLang === 'auto' || detectedLang === 'unknown') return;
    activeLang = detectedLang;
    setLanguageCookie(detectedLang);
    if (els.langOverrideSelect) els.langOverrideSelect.value = detectedLang;
    if (currentSession && currentSession.languageCode !== detectedLang) {
      currentSession.languageCode = detectedLang;
      await saveSession(currentSession);
    }
    try {
      const data = await api.getI18n(detectedLang);
      if (data?.strings) applyUiStrings(data.lang || detectedLang, data.strings);
    } catch {
      // keep existing strings if i18n fetch fails
    }
  };

  const showTranscript = (text) => {
    els.transcriptText.textContent = text;
    els.transcriptCard.classList.remove('hidden');
  };

  const setFieldLoading = (fieldPath, message) => {
    const row = els.extractedSummaryRoot.querySelector(`[data-field-row="${CSS.escape(fieldPath)}"]`);
    if (!row) return;
    const status = row.querySelector('.field-inline-status');
    if (!status) return;
    status.classList.remove('hidden');
    status.replaceChildren();
    const spinner = document.createElement('span');
    spinner.className = 'spinner';
    spinner.setAttribute('aria-hidden', 'true');
    const text = document.createElement('span');
    text.textContent = message;
    status.append(spinner, text);
  };

  const formatElapsed = (secs) => {
    const mins = Math.floor(secs / 60);
    const rem = String(secs % 60).padStart(2, '0');
    return `${mins}:${rem}`;
  };

  const refreshMicrophones = async (activeId = '') => {
    try {
      const mics = await listMicrophones();
      const hasPermission = mics.some((m) => m.hasLabel);
      if (!hasPermission || mics.length === 0 || !els.micSelect || !els.micPickerWrap) return;

      const savedId = localStorage.getItem('preferredMicId') || '';
      const targetId = activeId || savedId;
      els.micSelect.replaceChildren();
      for (const mic of mics) {
        const option = document.createElement('option');
        option.value = mic.deviceId;
        option.textContent = mic.label;
        els.micSelect.appendChild(option);
      }
      if (targetId && mics.some((m) => m.deviceId === targetId)) {
        els.micSelect.value = targetId;
      }
      els.micPickerWrap.classList.remove('hidden');
    } catch {
      // ignore device enumeration failures
    }
  };

  const speakText = async (text) => {
    try {
      await speak(text, getResolvedLang());
    } catch {
      // ignore speech failure cleanly
    }
  };

  const getPath = (obj, path) => {
    if (path.startsWith('transactions[0].')) {
      const key = path.slice('transactions[0].'.length);
      return obj?.transactions?.[0]?.[key] ?? '';
    }
    return path.split('.').reduce((val, key) => val?.[key], obj) ?? '';
  };

  const setPath = (obj, path, value) => {
    if (path.startsWith('transactions[0].')) {
      const key = path.slice('transactions[0].'.length);
      if (!Array.isArray(obj.transactions)) obj.transactions = [];
      if (!obj.transactions[0]) obj.transactions[0] = {};
      if (key === 'amountInr') {
        const num = Number(value);
        obj.transactions[0][key] = value === '' ? '' : Number.isFinite(num) ? num : value;
      } else {
        obj.transactions[0][key] = value;
      }
      return;
    }
    const keys = path.split('.');
    let target = obj;
    for (let i = 0; i < keys.length - 1; i += 1) {
      target[keys[i]] = target[keys[i]] || {};
      target = target[keys[i]];
    }
    target[keys[keys.length - 1]] = value;
  };

  const getFieldSpecs = () => {
    const f = strings.fields;
    return [
      { path: 'complainant.fullName', label: f.fullName },
      { path: 'complainant.mobile', label: f.mobile },
      { path: 'incident.dateTime', label: f.dateTime },
      { path: 'incident.platformOrApp', label: f.platformOrApp },
      {
        path: 'incident.subcategory',
        label: f.subcategory,
        type: 'select',
        options: ['upi', 'bank', 'wallet', 'merchant', 'vishing', 'other'],
      },
      { path: 'transactions[0].amountInr', label: f.amountInr, type: 'number' },
      { path: 'transactions[0].mode', label: f.mode },
      { path: 'transactions[0].transactionId', label: f.transactionId },
      { path: 'transactions[0].toAccountOrUpi', label: f.toAccountOrUpi },
      { path: 'suspect.name', label: f.suspectName },
      { path: 'suspect.phone', label: f.suspectPhone },
      { path: 'suspect.upiId', label: f.suspectUpi },
      { path: 'suspect.bankAccount', label: f.suspectBank },
      { path: 'suspect.websiteOrProfile', label: f.suspectWebsite },
      { path: 'incident.narrative', label: f.narrative, type: 'textarea', full: true },
    ];
  };

  const collectFormEdits = () => {
    if (!currentSession) return;
    els.extractedSummaryRoot.querySelectorAll('[data-field-input]').forEach((input) => {
      setPath(currentSession.draft, input.dataset.fieldInput, input.value.trim());
    });
    if (Array.isArray(currentSession.draft.transactions)) {
      currentSession.draft.transactions = currentSession.draft.transactions.filter(
        (tx) => tx && Object.values(tx).some((v) => v !== '' && v !== null && v !== undefined)
      );
    }
  };

  const toggleFieldMic = async (fieldPath, label, button) => {
    hideError(els.confirmErrorBanner);
    if (recording || starting || busy) return;

    if (activeFieldMic) {
      const active = activeFieldMic;
      activeFieldMic = null;
      active.button.classList.remove('recording');
      active.button.textContent = '🎙️';

      setUiBusy(true);
      const maxLevel = active.recorder.getMaxLevel ? active.recorder.getMaxLevel() : 1;
      const blobs = await active.recorder.stop();

      if (active.fieldPath === fieldPath) {
        try {
          collectFormEdits();
          if (maxLevel < 0.015) {
            throw new Error(
              'Your browser microphone recorded silence. Check your microphone selection.'
            );
          }
          setFieldLoading(active.fieldPath, strings.transcribing);
          const parts = [];
          const sttLang = activeLang === 'auto' ? 'unknown' : activeLang;
          for (const blob of blobs) {
            const { transcript, languageCode } = await api.transcribe(blob, sttLang);
            if (activeLang === 'auto' && languageCode) {
              await applyDetectedLanguage(languageCode);
            }
            if (transcript && transcript.trim()) parts.push(transcript.trim());
          }
          const combined = parts.join(' ').trim();
          if (!combined) {
            throw new Error('No speech was detected. Please try speaking again.');
          }
          setFieldLoading(active.fieldPath, strings.extracting);
          await processNarrative(combined, `${active.fieldPath} (${active.label})`, {
            fieldPath: active.fieldPath,
          });
        } catch (error) {
          renderConfirmationForm(currentSession);
          showError(els.confirmErrorBanner, error.message || 'Could not update field by voice.');
        } finally {
          setUiBusy(false);
        }
        return;
      }
      setUiBusy(false);
    }

    try {
      const chosenMicId = els.micSelect?.value || localStorage.getItem('preferredMicId') || '';
      const rec = await recordSegmented({
        segmentMs: 25000,
        deviceId: chosenMicId,
      });
      await refreshMicrophones(rec.activeDeviceId);
      activeFieldMic = { fieldPath, label, button, recorder: rec };
      button.classList.add('recording');
      button.textContent = '🔴';
      setControlsDisabled(true, { allowFieldPath: fieldPath });
    } catch (error) {
      showError(els.confirmErrorBanner, error.message || 'Microphone is unavailable.');
    }
  };

  function renderConfirmationForm(session) {
    const d = session.draft || {};
    els.extractedSummaryRoot.replaceChildren();

    if (session.lastSummary) {
      els.summaryText.textContent = session.lastSummary;
      els.summaryBox.classList.remove('hidden');
    } else {
      els.summaryBox.classList.add('hidden');
    }

    for (const spec of getFieldSpecs()) {
      const wrap = document.createElement('div');
      wrap.className = spec.full ? 'confirm-field-full' : '';
      wrap.dataset.fieldRow = spec.path;

      const label = document.createElement('label');
      label.textContent = spec.label;

      const row = document.createElement('div');
      row.className = 'confirm-field-row';

      let control;
      const val = getPath(d, spec.path);
      if (spec.type === 'select') {
        control = document.createElement('select');
        const blank = document.createElement('option');
        blank.value = '';
        blank.textContent = '—';
        control.appendChild(blank);
        for (const opt of spec.options) {
          const optionEl = document.createElement('option');
          optionEl.value = opt;
          optionEl.textContent = opt.toUpperCase();
          control.appendChild(optionEl);
        }
        control.value = val || '';
      } else if (spec.type === 'textarea') {
        control = document.createElement('textarea');
        control.rows = 3;
        control.value = val || '';
      } else {
        control = document.createElement('input');
        control.type = spec.type || 'text';
        control.value = val ?? '';
      }
      control.dataset.fieldInput = spec.path;

      const micBtn = document.createElement('button');
      micBtn.type = 'button';
      micBtn.className = 'field-mic-btn';
      micBtn.dataset.fieldPath = spec.path;
      micBtn.title = spec.label;
      micBtn.setAttribute('aria-label', `${spec.label} voice input`);
      micBtn.textContent = '🎙️';
      micBtn.addEventListener('click', () => toggleFieldMic(spec.path, spec.label, micBtn));

      const statusLine = document.createElement('div');
      statusLine.className = 'field-inline-status muted hidden';
      statusLine.style.fontSize = '0.8rem';
      statusLine.style.marginTop = '0.25rem';

      row.append(control, micBtn);
      wrap.append(label, row, statusLine);
      els.extractedSummaryRoot.appendChild(wrap);
    }
  }

  function showConfirmationScreen() {
    intakeCard.classList.add('hidden');
    els.confirmationCard.classList.remove('hidden');
    renderConfirmationForm(currentSession);
    renderEvidence();
  }

  function showVoiceQaScreen() {
    els.confirmationCard.classList.add('hidden');
    intakeCard.classList.remove('hidden');
  }

  function clearObjectUrls() {
    while (objectUrls.length > 0) {
      URL.revokeObjectURL(objectUrls.pop());
    }
  }

  async function renderEvidence() {
    if (!currentSession) return;
    clearObjectUrls();
    const rows = await getEvidence(currentSession.id);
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
      info.appendChild(name);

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
      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.textContent = strings.evidence.remove;
      removeBtn.addEventListener('click', async () => {
        delete readingStates[record.id];
        await removeEvidence(record.id);
        await renderEvidence();
      });
      actions.appendChild(removeBtn);
      info.appendChild(actions);
      card.append(thumb, info);
      els.evidenceList.appendChild(card);
    }

    setControlsDisabled(busy);
  }

  async function autoReadEvidence(record) {
    if (!EXTRACTABLE_TYPES.has(record.mimeType)) return;

    readingStates[record.id] = { state: 'reading', text: strings.evidence.readingReceipt };
    await renderEvidence();

    try {
      const outcome = await api.extractEvidence(record.blob, getResolvedLang());
      if (outcome && outcome.status === 'done') {
        collectFormEdits();
        currentSession.draft = mergeDraft(currentSession.draft, outcome.patch);
        await saveSession(currentSession);
        renderConfirmationForm(currentSession);
        readingStates[record.id] = { state: 'done', text: strings.evidence.receiptReadDone };
      } else {
        readingStates[record.id] = {
          state: 'error',
          text: outcome?.message || strings.evidence.receiptReadError,
        };
      }
    } catch (error) {
      readingStates[record.id] = {
        state: 'error',
        text: error.message || strings.evidence.receiptReadError,
      };
    }

    await renderEvidence();
  }

  async function handleReceiptFile(file) {
    hideError(els.confirmErrorBanner);
    try {
      const record = await addEvidence(currentSession.id, file);
      await renderEvidence();
      autoReadEvidence(record);
    } catch (error) {
      showError(els.confirmErrorBanner, error.message || 'Could not add receipt.');
    }
  }

  async function processNarrative(transcript, fieldHint, { fieldPath = '' } = {}) {
    const cleaned = (transcript || '').trim();
    if (!cleaned) return;

    hideError(els.errorBanner);
    hideError(els.confirmErrorBanner);
    if (!fieldPath) showTranscript(cleaned);
    setUiBusy(true);
    els.recordBtn.textContent = strings.processing;
    setStatus(strings.extracting);

    if (fieldPath) {
      setFieldLoading(fieldPath, strings.extracting);
    } else {
      showTurnLoader(strings.extracting);
    }

    try {
      const result = await api.intake({
        transcript: cleaned,
        draft: currentSession.draft,
        languageCode: activeLang,
        turnCount: currentSession.turnCount || 0,
        fieldHint,
      });

      if (activeLang === 'auto' && result.languageCode) {
        await applyDetectedLanguage(result.languageCode);
      }

      currentSession.draft = result.draft;
      if (!fieldHint) {
        currentSession.turnCount = (currentSession.turnCount || 0) + 1;
      }
      currentSession.lastSummary = result.confirmationSummary || currentSession.lastSummary || '';
      currentSession.clarificationQuestion = fieldHint
        ? null
        : result.clarificationQuestion || null;
      currentSession.readyForConfirmation = Boolean(fieldHint || result.status === 'ready');
      currentSession.transcriptLog.push({
        transcript: cleaned,
        at: new Date().toISOString(),
      });
      await saveSession(currentSession);
      hideTurnLoader();

      if (fieldPath || result.status === 'ready') {
        showConfirmationScreen();
        setUiBusy(false);
        setRecordReady(true);
        if (!fieldHint && result.confirmationSummary) {
          await speakText(result.confirmationSummary);
        }
      } else {
        // Still gathering details turn-by-turn: keep confirmation form hidden!
        els.clarificationBadge.classList.remove('hidden');
        els.promptText.textContent = result.clarificationQuestion || strings.openPrompt;
        setRecordReady(false);
        setStatus(strings.speaking);
        if (result.clarificationQuestion) {
          await speakText(result.clarificationQuestion);
        }
        setUiBusy(false);
        setRecordReady(true);
      }
    } catch (error) {
      hideTurnLoader();
      if (fieldPath) {
        renderConfirmationForm(currentSession);
        showError(els.confirmErrorBanner, error.message || 'Could not update field.');
      } else {
        showError(els.errorBanner, error.message || 'Could not process your description.');
      }
      setUiBusy(false);
      setRecordReady(true);
    }
  }

  const handleRecord = async () => {
    hideError(els.errorBanner);
    if (els.recordBtn.disabled || starting || activeFieldMic || busy) return;

    if (recording) {
      recording = false;
      els.micMeterWrap?.classList.add('hidden');
      if (els.micMeterBar) els.micMeterBar.style.width = '0%';
      setUiBusy(true);
      els.recordBtn.classList.remove('recording');
      els.recordBtn.textContent = strings.processing;
      setStatus(strings.transcribing);
      showTurnLoader(strings.transcribing);

      const maxLevel = recorder.getMaxLevel ? recorder.getMaxLevel() : 1;
      const blobs = await recorder.stop();
      recorder = null;

      try {
        if (maxLevel < 0.015) {
          throw new Error(
            'Your browser microphone recorded silence. Check that the right microphone is selected and not muted in your browser/system settings.'
          );
        }
        const parts = [];
        const sttLang = activeLang === 'auto' ? 'unknown' : activeLang;
        for (let idx = 0; idx < blobs.length; idx += 1) {
          if (blobs.length > 1) {
            const msg = `${strings.transcribing} (${idx + 1}/${blobs.length})`;
            setStatus(msg);
            showTurnLoader(msg);
          }
          const { transcript, languageCode } = await api.transcribe(blobs[idx], sttLang);
          if (activeLang === 'auto' && languageCode) {
            await applyDetectedLanguage(languageCode);
          }
          if (transcript && transcript.trim()) parts.push(transcript.trim());
        }
        const combined = parts.join(' ').trim();
        if (!combined) {
          throw new Error('No speech was detected. Please try speaking again.');
        }
        await processNarrative(combined);
      } catch (error) {
        hideTurnLoader();
        showError(els.errorBanner, error.message || 'Could not transcribe audio.');
        setUiBusy(false);
        setRecordReady(true);
      }
      return;
    }

    starting = true;
    setControlsDisabled(true);
    els.recordBtn.textContent = strings.startingMic;
    setStatus(strings.startingMic);

    try {
      const chosenMicId = els.micSelect?.value || localStorage.getItem('preferredMicId') || '';
      recorder = await recordSegmented({
        segmentMs: 25000,
        deviceId: chosenMicId,
        onTick: (secs) => {
          if (recording) setStatus(`🔴 ${formatElapsed(secs)}`);
        },
        onLevel: (peak) => {
          if (recording && els.micMeterBar) {
            const pct = Math.min(100, Math.round(peak * 220));
            els.micMeterBar.style.width = `${pct}%`;
          }
        },
      });
      await refreshMicrophones(recorder.activeDeviceId);
    } catch (error) {
      showError(els.errorBanner, error.message || 'Microphone is unavailable.');
      setControlsDisabled(false);
      setRecordReady(true);
      starting = false;
      return;
    }

    starting = false;
    recording = true;
    els.micMeterWrap?.classList.remove('hidden');
    setControlsDisabled(true, { allowRecordBtn: true });
    els.recordBtn.classList.add('recording');
    els.recordBtn.textContent = strings.tapToStop;
    setStatus('🔴 0:00');
  };

  const isPageReload = () => {
    const nav = performance.getEntriesByType?.('navigation')?.[0];
    return nav?.type === 'reload';
  };

  const initVoiceStep = async () => {
    const reloaded = isPageReload();
    const urlSession = new URLSearchParams(window.location.search).get('session');
    if (!reloaded && urlSession) {
      currentSession = await getSession(urlSession);
    }
    if (!currentSession) {
      currentSession = await createSession({ languageCode: getResolvedLang() });
      setSessionId(currentSession.id);
    }
    if (!initialAuto) {
      setLanguageCookie(bootstrap.lang);
    }

    if (currentSession.readyForConfirmation) {
      showConfirmationScreen();
    } else {
      if (currentSession.transcriptLog?.length > 0) {
        const last = currentSession.transcriptLog[currentSession.transcriptLog.length - 1];
        if (last?.transcript) showTranscript(last.transcript);
      }
      if (currentSession.clarificationQuestion) {
        els.clarificationBadge.classList.remove('hidden');
        els.promptText.textContent = currentSession.clarificationQuestion;
      }
    }

    els.langOverrideSelect?.addEventListener('change', async () => {
      const val = els.langOverrideSelect.value;
      if (val === 'auto') {
        activeLang = 'auto';
        const data = await api.getI18n('en-IN');
        if (data?.strings) applyUiStrings('en-IN', data.strings);
      } else {
        await applyDetectedLanguage(val);
      }
    });

    els.recordBtn.addEventListener('click', handleRecord);
    els.micSelect?.addEventListener('change', () => {
      localStorage.setItem('preferredMicId', els.micSelect.value);
    });
    await refreshMicrophones();
    navigator.mediaDevices?.addEventListener?.('devicechange', () => refreshMicrophones());
    els.hearPromptBtn.addEventListener('click', () => speakText(els.promptText.textContent));
    els.hearSummaryBtn.addEventListener('click', () => speakText(els.summaryText.textContent));

    els.submitTextBtn.addEventListener('click', () => {
      if (busy || recording || activeFieldMic) return;
      const val = els.manualTranscriptInput.value.trim();
      if (val) {
        els.manualTranscriptInput.value = '';
        processNarrative(val);
      }
    });

    els.skipQuestionsBtn.addEventListener('click', async () => {
      if (busy || recording || activeFieldMic) return;
      currentSession.readyForConfirmation = true;
      await saveSession(currentSession);
      showConfirmationScreen();
    });

    els.addMoreBtn.addEventListener('click', () => {
      collectFormEdits();
      saveSession(currentSession);
      showVoiceQaScreen();
    });

    els.cameraBtn.addEventListener('click', () => els.cameraInput.click());
    els.uploadBtn.addEventListener('click', () => els.uploadInput.click());
    els.cameraInput.addEventListener('change', async () => {
      const file = els.cameraInput.files[0];
      els.cameraInput.value = '';
      if (file) await handleReceiptFile(file);
    });
    els.uploadInput.addEventListener('change', async () => {
      for (const file of els.uploadInput.files) {
        await handleReceiptFile(file);
      }
      els.uploadInput.value = '';
    });

    els.confirmForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (busy || recording || activeFieldMic) return;
      hideError(els.confirmErrorBanner);
      try {
        collectFormEdits();
        currentSession.currentStep = 'review';
        await saveSession(currentSession);
        goTo('/submit', currentSession.id, getResolvedLang());
      } catch (error) {
        showError(els.confirmErrorBanner, error.message || 'Could not save confirmation.');
      }
    });

    els.startOverBtn.addEventListener('click', () => startOver());
    els.confirmStartOverBtn.addEventListener('click', () => startOver());
  };

  initVoiceStep();
}
