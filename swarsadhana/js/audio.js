/* Sound: tanpura, harmonium, sitar and a sung "aa", tabla, microphone. Everything is tuned to the learner's Sa. */
const Sound = (() => {
  /* iPhone: without this the ring/silent switch mutes the tanpura, and the microphone cannot run beside it */
  const session = t => { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch (e) { } };
  let ac = null, master, bus = {}, wave = null; const buf = {}, live = new Set();
  const cfg = { sa: 207.65, tuning: 'ji', inst: 'harmonium', speaker: false, vol: { tanpura: .5, guide: .8, tabla: .7 }, first: 'P' };
  const tune = () => cfg.tuning === 'ji' ? JI.map(r => 1200 * Math.log2(r)) : JI.map((_, i) => i * 100);
  const hz = n => cfg.sa * 2 ** (octOf(n) + tune()[pc(n)] / 1200);
  function ctx() {
    if (!ac) {
      session('playback'); ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
      master = ac.createDynamicsCompressor(); master.threshold.value = -10; master.ratio.value = 4; master.connect(ac.destination);
      for (const k of ['tanpura', 'guide', 'tabla']) { bus[k] = ac.createGain(); bus[k].gain.value = cfg.vol[k]; bus[k].connect(master); }
      const re = new Float32Array(24), im = new Float32Array(24);
      [0, 1, .72, .6, .42, .36, .24, .2, .15, .13, .1, .085, .07, .055, .045, .04, .03, .026, .02, .016, .012, .01, .008, .006].forEach((v, i) => im[i] = v); wave = ac.createPeriodicWave(re, im);
      load();
    }
    if (ac.state !== 'running') wake();
    return ac;
  }
  /* Coming back to the app. After a call, the lock screen or another app, an iPhone can leave the sound engine stuck, or "running" but silent
     (WebKit bugs 291892, 263627, 276016), and nothing revives it. So the first tap after being away gets a new engine; it has to be a tap,
     because the iPhone only lets sound start from one. Elsewhere this happens only when the clock has really stopped. */
  const iphone = 'standalone' in navigator; let stale = false, probe = 0;
  const wake = () => { try { ac.resume()?.catch?.(() => { }); } catch (e) { } };
  /* calls back with false when the clock is not moving */
  const moving = (ms, f) => { const a = ac, t = a.currentTime; clearTimeout(probe); probe = setTimeout(() => ac === a && f(a.currentTime > t), ms); };
  function rebuild() {
    stale = false; const old = ac, drone = tpOn, beat = taal.on, c = clip, tunes = [...live];
    ac = null; clip = null; tp = null; taal.nodes = []; ctx();
    if (beat) { beat.q = []; beat.next = ac.currentTime + .12; }
    if (drone) tanpura(true);
    tunes.forEach(h => h.end()); if (c) { const f = c.onended; c.onended = null; f && f(); }
    try { old.close()?.catch?.(() => { }); } catch (e) { }
  }
  document.addEventListener('visibilitychange', () => {
    if (!ac) return; if (document.hidden) { if (iphone) stale = true; return; }
    if (ac.state !== 'running') wake();
    /* a tune frozen half way would leave its Stop button showing */
    moving(500, ok => { if (!ok) { stale = true; [...live].forEach(h => h.end()); } });
  });
  for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, () => {
    if (!ac || mic.on) return; if (stale) rebuild(); else if (ac.state !== 'running') wake(); else return;
    moving(900, ok => { if (!ok) stale = true; });
  }, { capture: true, passive: true });
  let ready = null;
  function load() {
    if (!ac) return ctx() && ready;
    return ready ||= Promise.all(['na', 'na_o', 'na_s', 'tun1', 'te1', 'te2', 'te_ne', 'ke1', 'ke3', 'ghe1', 'ghe3', 'ghe7', 'ghe8', 're'].map(s => 't_' + s).concat(['C3', 'Gb3', 'C4', 'Gb4', 'C5', 'Gb5'].map(s => 's_' + s))
      .map(async f => { try { const a = self.SAMPLES ? Uint8Array.from(atob(SAMPLES[f]), c => c.charCodeAt(0)).buffer : await (await fetch('samples/' + f + '.mp3')).arrayBuffer(); buf[f] = await new Promise((ok, no) => ac.decodeAudioData(a, ok, no)); } catch (e) { ready = null; console.warn('sample', f, e); } }));
  }
  const setVol = (k, v) => { cfg.vol[k] = v; if (bus[k]) bus[k].gain.setTargetAtTime(v, ac.currentTime, .04); };

  /* ---- Tanpura: additive strings whose bright band sweeps down the harmonics after each pluck (jivari), rendered once into a seamless loop ---- */
  let tp = null, tpOn = false, tpKey = '', cut = null;
  function string(f, sr, sec, bright) {
    const n = Math.round(sr * sec), out = new Float32Array(n), H = Math.min(44, Math.floor(6800 / f)), blk = 256;
    for (let h = 1; h <= H; h++) {
      const w = 2 * Math.PI * f * h * Math.sqrt(1 + 2.2e-5 * h * h) / sr, k = 2 * Math.cos(w); const p0 = h * h * 1.7; let y1 = Math.sin(p0 - w), y2 = Math.sin(p0 - 2 * w), a = 0;
      const env = t => { const c = 2 + 24 * bright * Math.exp(-t / 1.25), z = Math.log(h / c) / .62; return Math.exp(-t / (3.4 / (1 + h * .035))) * (.30 / h ** .8 + .30 * Math.exp(-.5 * z * z)) * Math.min(1, t / .012 + .02); };
      for (let b = 0; b < n; b += blk) { const e = env((b + blk) / sr), da = (e - a) / blk, m = Math.min(n, b + blk); for (let i = b; i < m; i++) { const y = k * y1 - y2; y2 = y1; y1 = y; a += da; out[i] += y * a; } }
    }
    const fade = Math.round(sr * .4); for (let i = 0; i < fade; i++) out[n - 1 - i] *= i / fade; return out;
  }
  function loop() {
    const sr = 22050, sa = cfg.sa, first = { P: 1.5, m: 4 / 3, N: 15 / 8 }[cfg.first] / 2, cyc = 5.2, L = Math.round(sr * cyc), out = new Float32Array(L);
    const S = [[first, 0, .9, .8], [1.0003, 1.25, 1, 1], [.9995, 2.3, 1, .95], [.5, 3.35, 1.05, 1.1]];
    for (const [r, t, g, br] of S) { const s = string(sa * r, sr, 8.5, br), o = Math.round(t * sr); for (let i = 0; i < s.length; i++) out[(o + i) % L] += s[i] * g; }
    let pk = 0; for (const v of out) pk = Math.max(pk, Math.abs(v)); for (let i = 0; i < L; i++) out[i] *= .8 / pk;
    const b = ac.createBuffer(1, L, sr); b.copyToChannel(out, 0); return b;
  }
  function tanpura(on = !tpOn) {
    ctx(); tpOn = on; const key = [cfg.sa.toFixed(2), cfg.first].join();
    if (tp && (!on || key !== tpKey)) { const o = tp; o.g.gain.setTargetAtTime(0, ac.currentTime, .15); o.s.stop(ac.currentTime + 1); tp = null; }
    if (on && !tp) { const s = ac.createBufferSource(), g = ac.createGain(); if (cut?.key !== key) cut = { key, b: loop() }; s.buffer = cut.b; s.loop = true; g.gain.value = 0; g.gain.setTargetAtTime(1, ac.currentTime, .25); s.connect(g).connect(bus.tanpura); s.start(); tp = { s, g, t0: ac.currentTime }; tpKey = key; }
    return tpOn;
  }
  const PLUCKS = [0, 1.25, 2.3, 3.35], CYCLE = 5.2;
  function pluckPhase() { return tp ? (ac.currentTime - tp.t0) % CYCLE : null; }

  /* ---- Melody voices ---- */
  function reed(notes, t0, unit, out, nodes) {
    let t = t0;
    for (const q of notes) {
      const d = q.d * unit; if (q.n !== null) {
        const g = ac.createGain(), a = Math.min(.03, d * .2), f = hz(q.n), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = Math.min(5200, f * 9);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.2, t + a); g.gain.setValueAtTime(.2, t + Math.max(a, d - .035)); g.gain.linearRampToValueAtTime(0, t + d + .02);
        for (const [m, v, c] of [[1, .8, 0], [1, .45, 2.5], [2, .22, -1.5]]) { const o = ac.createOscillator(), og = ac.createGain(); o.setPeriodicWave(wave); og.gain.value = v; if (q.slide && q.from !== undefined) { o.frequency.setValueAtTime(hz(q.from) * m, t); o.frequency.exponentialRampToValueAtTime(f * m, t + d * .4); } else o.frequency.setValueAtTime(f * m, t); o.detune.value = c; o.connect(og).connect(g); o.start(t); o.stop(t + d + .05); nodes.push(o); }
        g.connect(lp).connect(out);
      } t += d;
    }
  }
  const SIT = { C3: 130.81, Gb3: 185, C4: 261.63, Gb4: 369.99, C5: 523.25, Gb5: 739.99 };
  function sitar(notes, t0, unit, out, nodes) {
    let t = t0;
    for (const q of notes) { const d = q.d * unit; if (q.n !== null) { const f = hz(q.n), k = Object.keys(SIT).reduce((a, b) => Math.abs(Math.log(SIT[b] / f)) < Math.abs(Math.log(SIT[a] / f)) ? b : a), b = buf['s_' + k]; if (!b) { reed([{ ...q }], t, unit, out, nodes); } else { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; const r = f / SIT[k]; s.playbackRate.setValueAtTime(q.slide && q.from !== undefined ? hz(q.from) / SIT[k] : r, t); if (q.slide) s.playbackRate.linearRampToValueAtTime(r, t + d * .4); g.gain.setValueAtTime(.55, t); g.gain.setValueAtTime(.55, t + d); g.gain.setTargetAtTime(0, t + d, .06); s.connect(g).connect(out); s.start(t); s.stop(t + d + .4); nodes.push(s); } } t += d; }
  }
  /* sawtooth source through "aa" formants, one unbroken breath so that meend is real */
  function voice(notes, t0, unit, out, nodes) {
    const o = ac.createOscillator(), v = ac.createOscillator(), vg = ac.createGain(), g = ac.createGain(), sum = ac.createGain(); o.type = 'sawtooth'; v.frequency.value = 5.2; vg.gain.value = 0; v.connect(vg).connect(o.detune); g.gain.value = 0;
    for (const [f, q, a] of [[720, 7, 1], [1180, 9, .55], [2750, 11, .22], [3500, 12, .1]]) { const b = ac.createBiquadFilter(), bg = ac.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; bg.gain.value = a; g.connect(b); b.connect(bg).connect(sum); }
    const low = ac.createBiquadFilter(), lg = ac.createGain(); low.type = 'lowpass'; low.frequency.value = 420; lg.gain.value = .3; g.connect(low).connect(lg).connect(sum); sum.gain.value = .95; sum.connect(out); o.connect(g);
    let t = t0, last = null;
    for (const q of notes) { const d = q.d * unit; if (q.n === null) { g.gain.setTargetAtTime(0, t, .04); last = null; } else { const f = hz(q.n); if (last === null) { o.frequency.setValueAtTime(f, t); g.gain.setTargetAtTime(.5, t, .03); } else { if (last === q.n) { g.gain.setTargetAtTime(.16, t - .03, .015); g.gain.setTargetAtTime(.5, t + .02, .02); } o.frequency.setTargetAtTime(f, t, q.slide ? Math.min(.3, d * .28) : Math.min(.022, d * .15)); } vg.gain.setTargetAtTime(0, t, .03); if (d > .45) vg.gain.setTargetAtTime(14, t + .3, .15); last = q.n; } t += d; }
    g.gain.setTargetAtTime(0, t - .02, .04); o.start(t0); v.start(t0); o.stop(t + .4); v.stop(t + .4); nodes.push(o, v);
  }
  /* play [{n,d,slide}] ; returns a handle. onNote(i) fires as each swara sounds, onEnd once it finishes by itself */
  function play(notes, { unit = .5, inst = cfg.inst, when, onNote, onEnd, gain = 1, solo = true } = {}) {
    ctx(); if (solo) stopMelody(); let prev; const ns = notes.map(q => { const r = { ...q, from: prev }; if (q.n !== null) prev = q.n; return r; });
    const t0 = Math.max(when || 0, ac.currentTime + .06), g = ac.createGain(), nodes = []; g.gain.value = gain; g.connect(bus.guide);
    const start = () => { if (h.dead) return; (inst === 'voice' ? voice : inst === 'sitar' ? sitar : reed)(ns, t0, unit, g, nodes); };
    const dur = ns.reduce((s, q) => s + q.d, 0) * unit; let i = -1; const at = []; ns.reduce((t, q) => (at.push(t), t + q.d * unit), t0);
    const h = { t0, dur, dead: false, stop() { if (h.dead) return; h.dead = true; clearInterval(h.iv); live.delete(h); g.gain.cancelScheduledValues(0); g.gain.setTargetAtTime(0, ac.currentTime, .015); nodes.forEach(n => { try { n.stop(ac.currentTime + .1); } catch (e) { } }); }, end() { if (h.dead) return; h.stop(); onEnd && onEnd(); } };
    start(); live.add(h);
    h.iv = setInterval(() => { const t = now(); while (i + 1 < at.length && at[i + 1] <= t) { i++; onNote && onNote(i); } if (t > t0 + dur + .05) { clearInterval(h.iv); live.delete(h); h.dead = true; onEnd && onEnd(); } }, 20);
    return h;
  }
  const stopMelody = () => [...live].forEach(h => h.stop());
  const now = () => ac ? ac.currentTime - (ac.outputLatency || ac.baseLatency || 0) : 0;
  const note = (n, d = .9, inst) => play([{ n, d: 1 }], { unit: d, inst });

  /* ---- Tabla. Real strokes (CC0), dayan retuned to Sa ---- */
  const STROKE = { Dha: [['na', .8], ['ghe1', .9]], Dhin: [['na_o', .55], ['ghe3', .8]], Dhi: [['na_o', .5], ['ghe1', .75]], Din: [['tun1', .6], ['ghe3', .7]], Tin: [['na_o', .5]], Na: [['na', .75]], Ta: [['na', .8]], Tu: [['tun1', .7]], Ti: [['te1', .6]], Te: [['te2', .6]], Ra: [['te_ne', .5]], Ki: [['ke3', .5]], Ka: [['ke3', .7]], Kat: [['ke3', .8]], Ke: [['ke3', .6]], Ge: [['ghe1', .75]], Ga: [['ghe1', .75]], Gi: [['ghe1', .6]], Di: [['te1', .6]], '-': [] };
  function hit(name, t, g) { const b = buf['t_' + name]; if (!b) return; const s = ac.createBufferSource(), a = ac.createGain(); s.buffer = b; if (!name.startsWith('g')) { let r = cfg.sa / 279; while (r < .75) r *= 2; while (r > 1.5) r /= 2; s.playbackRate.value = r; } a.gain.value = g; s.connect(a).connect(bus.tabla); s.start(t); taal.nodes.push(s); }
  function click(t, strong) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = strong ? 1760 : 1170; g.gain.setValueAtTime(strong ? .4 : .22, t); g.gain.exponentialRampToValueAtTime(.001, t + .06); o.connect(g).connect(bus.tabla); o.start(t); o.stop(t + .08); taal.nodes.push(o); }
  const split = b => b === '-' ? ['-'] : b.match(/[A-Z][a-z]*/g);
  const taal = { on: null, nodes: [] };
  /* mode: theka | click | blind (even strokes, only the bass pattern hints) ; lay: bols squeezed into each matra; onMatra(i, cycle, time) on time */
  function startTaal(t, { bpm = t.bpm, mode = 'theka', lay = 1, from = 0, when, onMatra, layPlan } = {}) {
    ctx(); stopTaal(); const st = { t, bpm, mode, lay, k: 0, from, q: [], t0: Math.max(when || 0, ac.currentTime + .12), beats: [] }; st.next = st.t0; taal.on = st;
    const tick = () => {
      while (st.next < ac.currentTime + .2) {
        const spb = 60 / st.bpm, abs = st.k + from, i = abs % t.n, cyc = Math.floor(abs / t.n), L = layPlan ? layPlan(cyc) : st.lay;
        const q = st.mute && st.mute(cyc); if (!q && (st.mode === 'click' || L > 1)) click(st.next, i === 0);
        if (!q && st.mode === 'theka') for (let j = 0; j < L; j++) { const b = split(t.bols[(i * L + j) % t.n]); b.forEach((s, x) => (STROKE[t.alias?.[s] || s] || []).forEach(([nm, g]) => hit(nm, st.next + (j + x / b.length) * spb / L, g * (L > 1 ? .8 : 1) * (i === 0 && !j ? 1.15 : 1)))); }
        if (st.mode === 'blind') { const v = t.vib.reduce((a, _, z) => t.start[z] <= i ? z : a, 0), hd = t.start[v] === i, kh = t.mark[v] === '0'; hit('na', st.next, hd ? .7 : .35); if (!kh && hd) hit('ghe1', st.next, i === 0 ? 1.1 : .7); }
        st.beats.push(st.next); if (st.beats.length > 400) st.beats.shift(); st.q.push([st.next, i, cyc]); st.next += spb; st.k++;
      }
      const n = now(); while (st.q.length && st.q[0][0] <= n) { const [tm, i, c] = st.q.shift(); onMatra && onMatra(i, c, tm); }
    };
    st.iv = setInterval(tick, 25); tick(); return st;
  }
  function stopTaal() { const s = taal.on; if (s) { clearInterval(s.iv); taal.on = null; taal.nodes.forEach(n => { try { n.stop(); } catch (e) { } }); taal.nodes = []; } }

  /* ---- Microphone ---- */
  const mic = { on: false };
  async function micStart(onFrame) {
    ctx(); if (mic.on) micStop();
    if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error('nomic'), { name: 'NotFoundError' });
    session('play-and-record'); let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: cfg.speaker, noiseSuppression: false, autoGainControl: false, channelCount: 1 } }); } catch (e) { session('playback'); throw e; }
    const src = ac.createMediaStreamSource(stream), hp = ac.createBiquadFilter(), lp = ac.createBiquadFilter(), an = ac.createAnalyser();
    hp.type = 'highpass'; hp.frequency.value = 75; lp.type = 'lowpass'; lp.frequency.value = 3200; an.fftSize = 4096; an.smoothingTimeConstant = 0; src.connect(hp).connect(lp).connect(an);
    const dec = Math.max(1, Math.round(ac.sampleRate / 16000)), sr = ac.sampleRate / dec, raw = new Float32Array(4096), len = Math.floor(4096 / dec), x = new Float32Array(len), used = Math.min(len, Math.round(sr * .079)), sub = x.subarray(len - used);
    Object.assign(mic, { on: true, stream, src, frames: [], t0: ac.currentTime, chunks: [], rec: null });
    let last = 0;
    mic.iv = setInterval(() => {
      const t = ac.currentTime; if (t - last < .012) return; last = t; an.getFloatTimeDomainData(raw);
      for (let i = 0; i < len; i++) { let s = 0; for (let j = 0; j < dec; j++) s += raw[i * dec + j]; x[i] = s / dec; }
      const y = DSP.yin(sub, sr), f = { t: t - used / sr / 2, rms: y.rms, cand: y.cand }; if (mic.keep) mic.frames.push(f); onFrame && onFrame(f, y.rms > .004 ? DSP.pick(y.cand) : null);
    }, 16);
  }
  /* some iPhone web views have no MediaRecorder: keep the samples and write a WAV instead */
  function wavRecorder() {
    const n = ac.createScriptProcessor(4096, 1, 1), parts = []; n.onaudioprocess = e => { const x = e.inputBuffer.getChannelData(0), o = new Int16Array(x.length); for (let i = 0; i < x.length; i++) o[i] = Math.max(-1, Math.min(1, x[i])) * 32767; parts.push(o); };
    mic.src.connect(n); n.connect(ac.destination);
    return { mimeType: 'audio/wav', state: 'recording', stop() { this.state = 'inactive'; mic.src.disconnect(n); n.disconnect(); const len = parts.reduce((a, q) => a + q.length, 0) * 2, h = new DataView(new ArrayBuffer(44)), w = (o, t) => [...t].forEach((c, i) => h.setUint8(o + i, c.charCodeAt(0))); w(0, 'RIFF'); h.setUint32(4, 36 + len, true); w(8, 'WAVEfmt '); h.setUint32(16, 16, true); h.setUint16(20, 1, true); h.setUint16(22, 1, true); h.setUint32(24, ac.sampleRate, true); h.setUint32(28, ac.sampleRate * 2, true); h.setUint16(32, 2, true); h.setUint16(34, 16, true); w(36, 'data'); h.setUint32(40, len, true); mic.chunks = [h, ...parts]; this.onstop && this.onstop(); } };
  }
  function micRecord() { mic.frames = []; mic.keep = true; mic.chunks = []; mic.blob = null; try { if (!self.MediaRecorder) { mic.rec = wavRecorder(); mic.rt0 = ac.currentTime; return; } const ty = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'].find(t => MediaRecorder.isTypeSupported(t)); mic.rec = new MediaRecorder(mic.stream, ty ? { mimeType: ty } : {}); mic.rec.ondataavailable = e => mic.chunks.push(e.data); mic.rec.start(); mic.rt0 = ac.currentTime; } catch (e) { mic.rec = null; } }
  function micTake() { mic.keep = false; const frames = mic.frames; return new Promise(ok => { const fin = b => ok({ frames, blob: b, t0: mic.rt0 }); if (mic.rec && mic.rec.state !== 'inactive') { const r = mic.rec; r.onstop = () => fin(new Blob(mic.chunks, { type: r.mimeType })); r.stop(); } else fin(null); }); }
  function micStop() { if (!mic.on) return; mic.on = false; clearInterval(mic.iv); mic.stream.getTracks().forEach(t => t.stop()); try { mic.src.disconnect(); } catch (e) { } session('playback'); }
  let clip = null;
  async function playBlob(blob, { from = 0, onEnd } = {}) { ctx(); stopClip(); const b = await ac.decodeAudioData(await blob.arrayBuffer()); const s = ac.createBufferSource(); s.buffer = b; const g = ac.createGain(); g.gain.value = 1.6; s.connect(g).connect(master); s.start(ac.currentTime + .05, from); clip = s; s.onended = () => { if (clip === s) clip = null; onEnd && onEnd(); }; return s; }
  function playBuffer(b, from, dur, rate, onEnd) { ctx(); stopClip(); const s = ac.createBufferSource(); s.buffer = b; s.playbackRate.value = rate || 1; s.connect(master); s.start(0, from, dur); clip = s; s.onended = () => { if (clip === s) clip = null; onEnd && onEnd(); }; }
  const stopClip = () => { if (clip) { const c = clip; clip = null; try { c.stop(); } catch (e) { } } };
  function silence() { stopMelody(); stopTaal(); stopClip(); micStop(); }
  return { cfg, ctx, tune, hz, setVol, tanpura, get tanpuraOn() { return tpOn; }, pluckPhase, PLUCKS, play, note, stopMelody, startTaal, stopTaal, taal, split, mic, micStart, micRecord, micTake, micStop, playBlob, playBuffer, stopClip, silence, now, load, decode: a => ctx().decodeAudioData(a), get time() { return ac ? ac.currentTime : 0; } };
})();
