import { say } from './api.js';

function fallbackSpeech(text, languageCode) {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) {
      resolve();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = (languageCode || 'en-IN').replace('-', '_');
    utterance.onend = () => resolve();
    utterance.onerror = () => resolve();
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  });
}

function playBlob(blob, mimeType) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);

    audio.onended = () => {
      URL.revokeObjectURL(url);
      resolve();
    };
    audio.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Audio playback failed.'));
    };

    audio.play().catch((error) => {
      URL.revokeObjectURL(url);
      reject(error);
    });
  });
}

export async function speak(text, languageCode) {
  try {
    const result = await say(text, languageCode);
    if (!result.audioBase64) throw new Error('No audio returned.');
    const binary = atob(result.audioBase64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: result.mimeType || 'audio/wav' });
    await playBlob(blob, result.mimeType || 'audio/wav');
  } catch {
    await fallbackSpeech(text, languageCode);
  }
}
