import * as api from './api.js';
import { recordOnce } from './audio.js';
import { goTo, hideError, setSessionId, showError, startOver } from './shared.js';
import { speak } from './speech.js';
import { createSession, saveSession } from './store.js';

const STEP_ORDER = ['story', 'date', 'payment', 'suspect', 'complainant'];

const LANGUAGE_OPTIONS = [
  { code: 'hi-IN', label: 'हिन्दी' },
  { code: 'en-IN', label: 'English' },
  { code: 'ta-IN', label: 'தமிழ்' },
  { code: 'te-IN', label: 'తెలుగు' },
  { code: 'kn-IN', label: 'ಕನ್ನಡ' },
  { code: 'ml-IN', label: 'മലയാളം' },
  { code: 'mr-IN', label: 'मराठी' },
  { code: 'bn-IN', label: 'বাংলা' },
  { code: 'gu-IN', label: 'ગુજરાતી' },
  { code: 'pa-IN', label: 'ਪੰਜਾਬੀ' },
  { code: 'od-IN', label: 'ଓଡ଼ିଆ' },
];

const els = {
  welcome: document.getElementById('welcome'),
  interview: document.getElementById('interview'),
  languageGrid: document.getElementById('languageGrid'),
  landingError: document.getElementById('landingError'),
  errorBanner: document.getElementById('errorBanner'),
  progress: document.getElementById('progress'),
  promptText: document.getElementById('promptText'),
  recordBtn: document.getElementById('recordBtn'),
  recordingStatus: document.getElementById('recordingStatus'),
  transcriptCard: document.getElementById('transcriptCard'),
  startOverBtn: document.getElementById('startOverBtn'),
};

let currentSession = null;
let currentPrompt = null;
let recorder = null;
let recording = false;
let starting = false;
let activeSpeech = null;
let languageButtons = [];

function setStatus(text) {
  els.recordingStatus.textContent = text;
}

function showTranscript(text) {
  els.transcriptCard.textContent = text;
  els.transcriptCard.classList.remove('hidden');
}

function hideTranscript() {
  els.transcriptCard.textContent = '';
  els.transcriptCard.classList.add('hidden');
}

function setRecordReady(ready) {
  els.recordBtn.disabled = !ready;
  els.recordBtn.classList.remove('recording');
  els.recordBtn.textContent = ready ? '🎙️ Tap to record' : '🔊 Speaking...';
  if (ready) setStatus('');
}

function displayPrompt(prompt) {
  currentPrompt = prompt;
  els.promptText.textContent = prompt.text;
  const index = STEP_ORDER.indexOf(currentSession.currentStep);
  els.progress.textContent =
    index >= 0 ? `Question ${index + 1} of ${STEP_ORDER.length}` : 'Final questions';
}

async function speakPrompt(prompt) {
  hideTranscript();
  displayPrompt(prompt);
  setRecordReady(false);
  els.recordingStatus.textContent = 'Speaking...';

  const task = speak(prompt.text, prompt.languageCode || currentSession.languageCode);
  activeSpeech = task;
  try {
    await task;
  } finally {
    if (activeSpeech === task) activeSpeech = null;
  }

  setRecordReady(true);
}

function renderLanguageOptions() {
  els.languageGrid.replaceChildren();
  languageButtons = LANGUAGE_OPTIONS.map((language) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'language-btn';
    button.textContent = language.label;
    button.dataset.languageCode = language.code;
    button.addEventListener('click', () => chooseLanguage(language.code));
    els.languageGrid.appendChild(button);
    return button;
  });
}

function setLanguageButtonsDisabled(disabled) {
  for (const button of languageButtons) {
    button.disabled = disabled;
  }
}

function markSelectedLanguage(languageCode) {
  for (const button of languageButtons) {
    button.classList.toggle('selected', button.dataset.languageCode === languageCode);
  }
}

async function chooseLanguage(languageCode) {
  hideError(els.landingError);
  setLanguageButtonsDisabled(true);
  markSelectedLanguage(languageCode);

  try {
    const session = await createSession({ languageCode });
    setSessionId(session.id);
    await startInterview(session);
  } catch (error) {
    setLanguageButtonsDisabled(false);
    showError(els.landingError, error.message || 'Could not start the session.');
  }
}

async function startInterview(session) {
  currentSession = session;
  els.welcome.classList.add('hidden');
  els.interview.classList.remove('hidden');
  hideError(els.errorBanner);
  hideTranscript();

  if (
    session.currentStep === 'evidence' ||
    session.currentStep === 'review' ||
    session.currentStep === 'submitted'
  ) {
    goTo('evidence.html', session.id);
    return;
  }

  const result = await api.prompt(session.currentStep, session.languageCode);
  await speakPrompt(result.prompt);
}

async function handleRecord() {
  hideError(els.errorBanner);

  if (els.recordBtn.disabled || starting) return;

  if (recording) {
    recording = false;
    els.recordBtn.disabled = true;
    els.recordBtn.classList.remove('recording');
    els.recordBtn.textContent = '⏳ Processing...';
    setStatus('Processing your answer...');
    recorder.recorder.stop();
    const blob = await recorder.stopped;
    recorder = null;
    await sendAnswer(blob);
    return;
  }

  starting = true;
  els.recordBtn.disabled = true;
  els.recordBtn.textContent = '⏳ Starting...';
  setStatus('Starting microphone...');

  try {
    recorder = await recordOnce();
  } catch (error) {
    showError(els.errorBanner, error.message || 'Microphone is unavailable.');
    setRecordReady(true);
    starting = false;
    return;
  }

  starting = false;
  recording = true;
  els.recordBtn.disabled = false;
  els.recordBtn.classList.add('recording');
  els.recordBtn.textContent = '🔴 Tap to stop';
  setStatus('Recording...');
}

async function sendAnswer(blob) {
  const step = currentSession.currentStep;

  try {
    setStatus('Transcribing your answer...');
    const { transcript } = await api.transcribe(blob, currentSession.languageCode);
    showTranscript(transcript);

    setStatus('Extracting details...');
    const result = await api.extract({
      transcript,
      draft: currentSession.draft,
      step,
      languageCode: currentSession.languageCode,
    });

    currentSession.draft = result.draft;
    currentSession.currentStep = result.nextStep;
    currentSession.transcriptLog.push({
      step,
      transcript,
      at: new Date().toISOString(),
    });
    await saveSession(currentSession);

    if (result.nextStep === 'evidence') {
      goTo('evidence.html', currentSession.id);
      return;
    }

    await speakPrompt(result.prompt);
  } catch (error) {
    showError(els.errorBanner, error.message || 'Could not process the answer.');
    setRecordReady(true);
  }
}

els.recordBtn.addEventListener('click', handleRecord);
els.startOverBtn.addEventListener('click', startOver);

renderLanguageOptions();
