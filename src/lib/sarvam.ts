import { ApiError } from './errors.js';
import { getEnv } from './env.js';

async function safeResponseText(response: Response): Promise<string> {
  try {
    return await response.text();
  } catch {
    return '';
  }
}

export async function transcribeAudio(
  file: Blob & { name?: string },
  { languageCode = 'unknown' }: { languageCode?: string } = {}
) {
  const env = getEnv();
  if (file.size > env.maxAudioBytes) {
    throw new ApiError(413, 'audio_too_large', 'Audio must be under 5 MB.');
  }

  if (!env.sarvamApiKey) {
    throw new ApiError(503, 'sarvam_key_not_set', 'SARVAM_API_KEY is not set.');
  }

  const rawType = file.type || 'audio/webm';
  const cleanType = rawType.split(';')[0].trim() || 'audio/webm';
  const uploadBlob =
    rawType === cleanType ? file : new Blob([await file.arrayBuffer()], { type: cleanType });
  const ext = cleanType.includes('mp4') ? 'audio.mp4' : cleanType.includes('wav') ? 'audio.wav' : 'audio.webm';

  const form = new FormData();
  form.append('file', uploadBlob, file.name || ext);
  form.append('model', env.sarvamSttModel);
  form.append('language_code', languageCode);
  form.append('mode', 'codemix');

  console.log(`[Sarvam STT] model=${env.sarvamSttModel} lang=${languageCode} type=${cleanType} bytes=${file.size}`);

  const response = await fetch('https://api.sarvam.ai/speech-to-text', {
    method: 'POST',
    headers: { 'api-subscription-key': env.sarvamApiKey },
    body: form,
  });

  if (!response.ok) {
    const detail = await safeResponseText(response);
    console.error('Sarvam STT upstream error', response.status, detail);
    let upstreamMessage = '';
    try {
      upstreamMessage = JSON.parse(detail)?.error?.message || '';
    } catch {
      // ignore non-JSON body
    }
    throw new ApiError(
      502,
      'sarvam_stt_failed',
      upstreamMessage || `Speech-to-text service failed with upstream status ${response.status}.`
    );
  }

  const data = (await response.json()) as { transcript?: string; language_code?: string };
  console.log(
    `[Sarvam STT] ok lang=${data.language_code || languageCode} chars=${(data.transcript || '').length} preview=${JSON.stringify((data.transcript || '').slice(0, 60))}`
  );
  return {
    transcript: data.transcript || '',
    languageCode: data.language_code || languageCode || 'en-IN',
  };
}

export async function synthesizeSpeech(text: string, languageCode?: string) {
  const env = getEnv();
  if (!env.sarvamApiKey) {
    throw new ApiError(503, 'sarvam_key_not_set', 'SARVAM_API_KEY is not set.');
  }

  const response = await fetch('https://api.sarvam.ai/text-to-speech', {
    method: 'POST',
    headers: {
      'api-subscription-key': env.sarvamApiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: env.sarvamTtsModel,
      text,
      language_code: languageCode || 'en-IN',
      speaker: env.sarvamTtsSpeaker,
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

  const data = (await response.json()) as { audios?: string[] };
  if (!Array.isArray(data.audios) || data.audios.length === 0) {
    throw new ApiError(502, 'sarvam_tts_empty', 'Text-to-speech returned no audio.');
  }

  return {
    audioBase64: data.audios.join(''),
    mimeType: 'audio/wav',
  };
}
