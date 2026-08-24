const MIME_TYPES = ['audio/webm', 'audio/webm;codecs=opus', 'audio/mp4'];

export async function recordOnce() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const mimeType = MIME_TYPES.find((type) => MediaRecorder.isTypeSupported(type)) || '';
  const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
  const chunks = [];

  recorder.ondataavailable = (event) => {
    if (event.data.size > 0) chunks.push(event.data);
  };

  const stopped = new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      stream.getTracks().forEach((track) => track.stop());
      resolve(new Blob(chunks, { type: mimeType || 'audio/webm' }));
    };
    recorder.onstop = finish;
    recorder.onerror = finish;
  });

  recorder.start();
  return { recorder, stopped };
}
