const MIME_TYPES = ['audio/webm', 'audio/webm;codecs=opus', 'audio/mp4'];

function pickMimeType() {
  return MIME_TYPES.find((type) => MediaRecorder.isTypeSupported(type)) || '';
}

export async function listMicrophones() {
  if (!navigator.mediaDevices?.enumerateDevices) return [];
  const devices = await navigator.mediaDevices.enumerateDevices();
  return devices
    .filter((d) => d.kind === 'audioinput')
    .map((d, index) => ({
      deviceId: d.deviceId,
      label: d.label || `Microphone ${index + 1}`,
      hasLabel: Boolean(d.label),
    }));
}

async function openMicStream(deviceId) {
  if (deviceId) {
    try {
      return await navigator.mediaDevices.getUserMedia({
        audio: { deviceId: { exact: deviceId } },
      });
    } catch {
      // Fallback to default mic if previously selected device was unplugged
    }
  }
  return navigator.mediaDevices.getUserMedia({ audio: true });
}

function recordSingleSegment(stream, mimeType) {
  const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
  const chunks = [];

  recorder.ondataavailable = (event) => {
    if (event.data.size > 0) chunks.push(event.data);
  };

  const done = new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      const rawType = mimeType || recorder.mimeType || 'audio/webm';
      const baseType = rawType.split(';')[0].trim() || 'audio/webm';
      resolve(new Blob(chunks, { type: baseType }));
    };
    recorder.onstop = finish;
    recorder.onerror = finish;
  });

  recorder.start();
  return { recorder, done };
}

function startLevelMonitor(stream, onLevel) {
  let maxLevel = 0;
  let audioCtx = null;
  let levelTimer = null;

  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) {
      audioCtx = new AudioCtx();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);

      levelTimer = setInterval(() => {
        analyser.getByteTimeDomainData(data);
        let peak = 0;
        for (let i = 0; i < data.length; i += 1) {
          const deviation = Math.abs(data[i] - 128) / 128;
          if (deviation > peak) peak = deviation;
        }
        if (peak > maxLevel) maxLevel = peak;
        if (onLevel) onLevel(peak);
      }, 100);
    }
  } catch {
    // ignore WebAudio failures cleanly
  }

  return {
    getMaxLevel: () => maxLevel,
    cleanup: () => {
      if (levelTimer) clearInterval(levelTimer);
      if (audioCtx) {
        audioCtx.close().catch(() => {});
      }
    },
  };
}

export async function recordSegmented({ segmentMs = 25000, deviceId = '', onTick, onLevel } = {}) {
  const stream = await openMicStream(deviceId);
  const activeDeviceId = stream.getAudioTracks()[0]?.getSettings?.().deviceId || deviceId || '';
  const mimeType = pickMimeType();
  const segments = [];
  const monitor = startLevelMonitor(stream, onLevel);

  let stopping = false;
  let current = recordSingleSegment(stream, mimeType);
  const startedAt = Date.now();

  const tickTimer = onTick
    ? setInterval(() => {
        const secs = Math.floor((Date.now() - startedAt) / 1000);
        onTick(secs);
      }, 1000)
    : null;

  const rotateTimer = setInterval(async () => {
    if (stopping || !current) return;
    const prev = current;
    prev.recorder.stop();
    const blob = await prev.done;
    if (blob.size > 0) segments.push(blob);
    if (!stopping) {
      current = recordSingleSegment(stream, mimeType);
    }
  }, segmentMs);

  async function stop() {
    if (stopping) return segments;
    stopping = true;
    clearInterval(rotateTimer);
    if (tickTimer) clearInterval(tickTimer);
    monitor.cleanup();

    const last = current;
    current = null;
    if (last && last.recorder.state !== 'inactive') {
      last.recorder.stop();
    }
    const lastBlob = last ? await last.done : null;
    stream.getTracks().forEach((track) => track.stop());

    if (lastBlob && lastBlob.size > 0) {
      segments.push(lastBlob);
    }
    return segments;
  }

  return { stop, getMaxLevel: monitor.getMaxLevel, activeDeviceId };
}

export async function recordOnce() {
  const session = await recordSegmented({ segmentMs: 25000 });
  return {
    stop: async () => {
      const blobs = await session.stop();
      return blobs[0] || new Blob([], { type: 'audio/webm' });
    },
  };
}
