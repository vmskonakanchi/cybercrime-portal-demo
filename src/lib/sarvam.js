import { ApiError } from './errors.js';

async function safeResponseText(response) {
  try {
    return await response.text();
  } catch {
    return '';
  }
}

export async function transcribeAudio(env, file, { languageCode = 'unknown' } = {}) {
  const maxBytes = Number(env.MAX_AUDIO_BYTES || 5242880);
  if (file.size > maxBytes) {
    throw new ApiError(413, 'audio_too_large', 'Audio must be under 5 MB.');
  }

  if (!env.SARVAM_API_KEY) {
    throw new ApiError(500, 'sarvam_key_missing', 'Sarvam API key is not configured.');
  }

  const form = new FormData();
  form.append('file', file, file.name || 'audio.webm');
  form.append('model', env.SARVAM_STT_MODEL || 'saaras:v3');
  form.append('language_code', languageCode);
  form.append('mode', 'transcribe');

  const response = await fetch('https://api.sarvam.ai/speech-to-text', {
    method: 'POST',
    headers: { 'api-subscription-key': env.SARVAM_API_KEY },
    body: form,
  });

  if (!response.ok) {
    const detail = await safeResponseText(response);
    console.error('Sarvam STT upstream error', response.status, detail);
    throw new ApiError(
      502,
      'sarvam_stt_failed',
      `Speech-to-text service failed with upstream status ${response.status}.`
    );
  }

  const data = await response.json();
  return {
    transcript: data.transcript || '',
    languageCode: data.language_code || 'en-IN',
  };
}

export async function synthesizeSpeech(env, text, languageCode) {
  if (!env.SARVAM_API_KEY) {
    throw new ApiError(500, 'sarvam_key_missing', 'Sarvam API key is not configured.');
  }

  const response = await fetch('https://api.sarvam.ai/text-to-speech', {
    method: 'POST',
    headers: {
      'api-subscription-key': env.SARVAM_API_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: env.SARVAM_TTS_MODEL || 'bulbul:v3',
      text,
      language_code: languageCode || 'en-IN',
      speaker: 'shubh',
    }),
  });

  if (!response.ok) {
    const detail = await safeResponseText(response);
    console.error('Sarvam TTS upstream error', response.status, detail);
    throw new ApiError(
      502,
      'sarvam_tts_failed',
      `Text-to-speech service failed with upstream status ${response.status}.`
    );
  }

  const data = await response.json();
  if (!Array.isArray(data.audios) || data.audios.length === 0) {
    throw new ApiError(502, 'sarvam_tts_empty', 'Text-to-speech returned no audio.');
  }

  return {
    audioBase64: data.audios.join(''),
    mimeType: 'audio/wav',
  };
}

const DOC_AI_BASE = 'https://api.sarvam.ai/doc-ai/v1/job';

function normalizeDocumentLanguage(languageCode) {
  return languageCode === 'or-IN' ? 'od-IN' : languageCode || 'en-IN';
}

export async function submitDocumentExtract(env, file, { languageCode = 'en-IN', schema = {} } = {}) {
  if (!env.SARVAM_API_KEY) {
    throw new ApiError(500, 'sarvam_key_missing', 'Sarvam API key is not configured.');
  }

  const form = new FormData();
  form.append('file', file, file.name || 'evidence');
  form.append('schema', JSON.stringify(schema));
  form.append('language', normalizeDocumentLanguage(languageCode));

  const response = await fetch(`${DOC_AI_BASE}/extract`, {
    method: 'POST',
    headers: { 'api-subscription-key': env.SARVAM_API_KEY },
    body: form,
  });

  if (!response.ok) {
    const detail = await safeResponseText(response);
    console.error('Sarvam Document AI extract error', response.status, detail);
    throw new ApiError(
      502,
      'sarvam_doc_extract_failed',
      `Document extraction service failed with upstream status ${response.status}.`
    );
  }

  const data = await response.json();
  return { jobId: data.job_id };
}

export async function getDocumentExtract(env, jobId) {
  if (!env.SARVAM_API_KEY) {
    throw new ApiError(500, 'sarvam_key_missing', 'Sarvam API key is not configured.');
  }

  const statusResponse = await fetch(`${DOC_AI_BASE}/${jobId}/status`, {
    method: 'GET',
    headers: { 'api-subscription-key': env.SARVAM_API_KEY },
  });

  if (!statusResponse.ok) {
    const detail = await safeResponseText(statusResponse);
    console.error('Sarvam Document AI status error', statusResponse.status, detail);
    throw new ApiError(
      502,
      'sarvam_doc_status_failed',
      `Document status check failed with upstream status ${statusResponse.status}.`
    );
  }

  const statusData = await statusResponse.json();
  const status = statusData.status;

  if (status === 'failed' || status === 'rejected') {
    return { status: 'error', message: `Receipt could not be read (${status}).` };
  }

  if (status !== 'completed' && status !== 'partially_completed') {
    return { status: 'pending' };
  }

  const resultsResponse = await fetch(`${DOC_AI_BASE}/${jobId}/results`, {
    method: 'GET',
    headers: { 'api-subscription-key': env.SARVAM_API_KEY },
  });

  if (!resultsResponse.ok) {
    const detail = await safeResponseText(resultsResponse);
    console.error('Sarvam Document AI results error', resultsResponse.status, detail);
    throw new ApiError(
      502,
      'sarvam_doc_results_failed',
      `Document results failed with upstream status ${resultsResponse.status}.`
    );
  }

  const resultsData = await resultsResponse.json();
  return { status: 'done', result: resultsData.result || {} };
}
