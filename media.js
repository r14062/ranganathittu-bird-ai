// Audio recording (MediaRecorder), conversion to WAV, and camera helpers.
window.Media = (() => {
  let stream, recorder, chunks = [], startedAt = 0;

  function secureOK() {
    return window.isSecureContext && navigator.mediaDevices && navigator.mediaDevices.getUserMedia;
  }

  async function startRecording() {
    if (!secureOK()) throw Object.assign(new Error("insecure"), { code: "insecure" });
    try {
      // Turn off voice processing: it is tuned for speech and suppresses bird calls.
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 }
      });
    } catch (e) {
      throw Object.assign(new Error("denied"), { code: e.name === "NotAllowedError" ? "denied" : "nomic", detail: e.message });
    }
    const types = ["audio/webm;codecs=opus", "audio/mp4", "audio/ogg;codecs=opus", "audio/webm"];
    const mimeType = types.find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t));
    recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    chunks = [];
    recorder.ondataavailable = e => e.data.size && chunks.push(e.data);
    recorder.start(250);
    startedAt = Date.now();
  }

  function elapsed() { return startedAt ? (Date.now() - startedAt) / 1000 : 0; }

  function stopRecording() {
    return new Promise(resolve => {
      if (!recorder) return resolve(null);
      recorder.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
        recorder = null; startedAt = 0;
        resolve(blob);
      };
      recorder.stop();
    });
  }

  // Decode any browser-playable audio and re-encode as 48 kHz mono 16-bit WAV (BirdNET's native rate).
  async function toWav(blob) {
    const buf = await blob.arrayBuffer();
    const AC = window.AudioContext || window.webkitAudioContext;
    const ctx = new AC();
    let decoded;
    try { decoded = await ctx.decodeAudioData(buf.slice(0)); } finally { ctx.close && ctx.close(); }
    const rate = 48000;
    const length = Math.ceil(decoded.duration * rate);
    const off = new OfflineAudioContext(1, length, rate);
    const src = off.createBufferSource();
    src.buffer = decoded; src.connect(off.destination); src.start();
    const rendered = await off.startRendering();
    return encodeWav(rendered.getChannelData(0), rate);
  }

  function encodeWav(samples, rate) {
    const buffer = new ArrayBuffer(44 + samples.length * 2);
    const v = new DataView(buffer);
    const w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    w(0, "RIFF"); v.setUint32(4, 36 + samples.length * 2, true); w(8, "WAVE"); w(12, "fmt ");
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    w(36, "data"); v.setUint32(40, samples.length * 2, true);
    let o = 44;
    for (let i = 0; i < samples.length; i++, o += 2) {
      const s = Math.max(-1, Math.min(1, samples[i]));
      v.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    }
    return new Blob([buffer], { type: "audio/wav" });
  }

  // Live camera for photo capture / QR scanning
  async function openCamera(video) {
    if (!secureOK()) throw Object.assign(new Error("insecure"), { code: "insecure" });
    const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
    video.srcObject = s; video.setAttribute("playsinline", ""); await video.play();
    return () => s.getTracks().forEach(t => t.stop());
  }

  function snapshot(video, maxSide = 1280) {
    const scale = Math.min(1, maxSide / Math.max(video.videoWidth, video.videoHeight));
    const c = document.createElement("canvas");
    c.width = video.videoWidth * scale; c.height = video.videoHeight * scale;
    c.getContext("2d").drawImage(video, 0, 0, c.width, c.height);
    return new Promise(r => c.toBlob(r, "image/jpeg", 0.92));
  }

  // Shrink large photos before sending (keeps the original on the device)
  async function shrinkImage(file, maxSide = 1280) {
    try {
      const bmp = await createImageBitmap(file);
      const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
      if (scale === 1 && file.size < 3e6) return file;
      const c = document.createElement("canvas");
      c.width = bmp.width * scale; c.height = bmp.height * scale;
      c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
      return await new Promise(r => c.toBlob(r, "image/jpeg", 0.92));
    } catch { return file; }
  }

  return { startRecording, stopRecording, elapsed, toWav, openCamera, snapshot, shrinkImage, secureOK };
})();
