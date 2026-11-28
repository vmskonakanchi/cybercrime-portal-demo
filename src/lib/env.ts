import path from 'node:path';

export interface AppConfig {
  port: number;
  dataDir: string;
  sarvamApiKey: string;
  openrouterApiKey: string;
  openrouterModel: string;
  openrouterVisionModel: string;
  sarvamSttModel: string;
  sarvamTtsModel: string;
  sarvamTtsSpeaker: string;
  maxAudioBytes: number;
}

export function getEnv(): AppConfig {
  const openrouterModel = (process.env.OPENROUTER_MODEL || 'deepseek/deepseek-v4.1-flash-1017').trim();
  return {
    port: Number(process.env.PORT || 3000),
    dataDir: process.env.DATA_DIR || path.resolve(process.cwd(), 'data'),
    sarvamApiKey: (process.env.SARVAM_API_KEY || '').trim(),
    openrouterApiKey: (process.env.OPENROUTER_API_KEY || '').trim(),
    openrouterModel,
    openrouterVisionModel: (process.env.OPENROUTER_VISION_MODEL || openrouterModel).trim(),
    sarvamSttModel: (process.env.SARVAM_STT_MODEL || 'saaras:v4').trim(),
    sarvamTtsModel: (process.env.SARVAM_TTS_MODEL || 'bulbul:v3').trim(),
    sarvamTtsSpeaker: (process.env.SARVAM_TTS_SPEAKER || 'shubh').trim(),
    maxAudioBytes: Number(process.env.MAX_AUDIO_BYTES || 5242880),
  };
}

export function getConfigStatus() {
  const env = getEnv();
  return {
    sarvamConfigured: Boolean(env.sarvamApiKey),
    openrouterConfigured: Boolean(env.openrouterApiKey),
  };
}
