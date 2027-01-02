/* Records one telling. start(seconds, hooks): hooks.tick(state) ten times a second, hooks.done(result or null) once. */
const Recorder = {
  now: null, GRACE: 6,            // seconds to finish a sentence after the time is up
  session(type) { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch { } },
  async start(seconds, hooks) {
    if (!navigator.mediaDevices?.getUserMedia || !self.MediaRecorder) throw new DOMException('no recorder', 'NotSupportedError');
    this.session('play-and-record'); let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (e) { this.session('playback'); throw e; }
    const ac = new (self.AudioContext || self.webkitAudioContext)(), an = ac.createAnalyser(); an.fftSize = 1024; ac.resume(); ac.createMediaStreamSource(stream).connect(an);
    const type = ['audio/mp4;codecs=mp4a.40.2', 'audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'].find(m => MediaRecorder.isTypeSupported(m));
    const rec = new MediaRecorder(stream, { audioBitsPerSecond: 64000, ...(type && { mimeType: type }) }), t = performance.now();
    const r = this.now = { stream, ac, an, rec, hooks, len: seconds, t0: t, heard: t, chunks: [], levels: [], data: new Float32Array(1024), floor: .004, smooth: 0, spoke: false, keep: true };
    rec.ondataavailable = e => { if (e.data.size) r.chunks.push(e.data); };
    rec.onstop = () => this.ended(r);
    stream.getTracks()[0].addEventListener('ended', () => this.stop(true, true));
    navigator.wakeLock?.request('screen').then(l => { if (this.now === r) r.lock = l; else l.release(); }).catch(() => { });
    rec.start(1000); r.timer = setInterval(() => this.tick(r), 100);
  },
  tick(r) {
    r.an.getFloatTimeDomainData(r.data); let sum = 0; for (const x of r.data) sum += x * x;
    const level = Math.sqrt(sum / r.data.length), now = performance.now(), left = r.len - (now - r.t0) / 1000;
    r.levels.push(Math.round(level * 1e4) / 1e4);
    /* follow the room's own noise, so a fan is not taken for speech */
    r.floor = Math.min(.02, level < r.floor ? r.floor * .8 + level * .2 : Math.max(.0005, r.floor) * 1.004);
    r.smooth = (r.smooth + level) / 2; r.talking = r.smooth > Math.max(.008, r.floor * 2.5);
    if (r.talking) { r.heard = now; r.spoke = true; }
    r.hooks.tick({ left, len: r.len, level: r.smooth, talking: r.talking, spoke: r.spoke, silent: (now - r.heard) / 1000 });
    if (left < -this.GRACE) this.stop();
  },
  stop(keep = true, cut = false) {
    const r = this.now; if (!r || r.stopping) return; r.stopping = true; r.keep = keep; r.cut = cut; r.secs = Math.max(.1, (performance.now() - r.t0) / 1000); clearInterval(r.timer);
    if (r.rec.state === 'inactive') this.ended(r); else r.rec.stop();
  },
  async ended(r) {
    if (r.over) return; r.over = true; clearInterval(r.timer); if (!r.stopping) { r.cut = true; r.secs = Math.max(.1, (performance.now() - r.t0) / 1000); }
    r.stream.getTracks().forEach(t => t.stop()); r.ac.close().catch(() => { }); r.lock?.release().catch(() => { }); this.now = null; this.session('playback');
    if (!r.keep) return r.hooks.done(null);
    const mime = (r.rec.mimeType || r.chunks[0]?.type || 'audio/webm').split(';')[0];
    r.hooks.done({ mime, buf: await new Blob(r.chunks, { type: mime }).arrayBuffer(), secs: Math.round(r.secs * 10) / 10, levels: r.levels, quiet: !r.spoke, cut: !!r.cut });
  }
};
/* a call or another app takes the microphone: keep what was said so far */
document.addEventListener('visibilitychange', () => { if (document.hidden && Recorder.now) Recorder.stop(true, true); });
