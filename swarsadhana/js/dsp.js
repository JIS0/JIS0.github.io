/* Signal processing: pitch candidates (YIN), Viterbi smoothing as in pYIN, note segmentation, song analysis.
   Runs in the page, in a Web Worker, and in Node for tests. */
const DSP = (() => {
  /* YIN difference function with cumulative mean normalisation. Returns up to 4 candidates [{f, c}] (c = 0 is perfect). */
  function yin(x, sr, fmin = 70, fmax = 1100) {
    const tmax = Math.min(Math.floor(sr / fmin), x.length >> 1), tmin = Math.floor(sr / fmax), W = x.length - tmax;
    let e = 0; for (let i = 0; i < x.length; i++) e += x[i] * x[i];
    const rms = Math.sqrt(e / x.length); if (rms < 1e-4) return { rms, cand: [] };
    const d = new Float32Array(tmax + 1); let run = 0; d[0] = 1;
    for (let t = 1; t <= tmax; t++) { let s = 0; for (let i = 0; i < W; i++) { const v = x[i] - x[i + t]; s += v * v; } run += s; d[t] = run ? s * t / run : 1; }
    const cand = [];
    for (let t = Math.max(2, tmin); t < tmax; t++) if (d[t] < .5 && d[t] <= d[t - 1] && d[t] < d[t + 1]) {
      const a = d[t - 1], b = d[t], c = d[t + 1], p = (a - c) / (2 * (a - 2 * b + c) || 1); cand.push({ f: sr / (t + p), c: Math.max(0, b - .25 * (a - c) * p) });
    }
    cand.sort((a, b) => (a.c + .02 * Math.log2(sr / a.f)) - (b.c + .02 * Math.log2(sr / b.f)));
    return { rms, cand: cand.slice(0, 4) };
  }
  /* One live estimate: first dip that is nearly as good as the best (avoids octave-down errors) */
  function pick(c) { if (!c.length) return null; const m = Math.min(...c.map(v => v.c)); const g = c.filter(v => v.c < m + .08).sort((a, b) => b.f - a.f)[0]; return g.c < .3 ? g : null; }
  const cents = (f, sa) => 1200 * Math.log2(f / sa);
  /* frames: [{t, rms, cand}] -> [{t, c}] with c in cents above sa, or null when unvoiced */
  function viterbi(fr, sa, gate) {
    if (!fr.length) return [];
    if (gate === undefined) { const r = fr.map(f => f.rms).sort((a, b) => a - b); gate = Math.max(.002, Math.min(r[Math.floor(r.length * .95)] * .06, .02)); }
    let prev = [{ c: null, v: .3 }]; const back = [];
    for (const f of fr) {
      const st = [{ c: null, e: f.rms < gate ? 0 : .35 }];
      if (f.rms >= gate) for (const k of f.cand) st.push({ c: cents(k.f, sa), e: k.c + .015 * Math.log2(800 / k.f) });
      const cur = st.map(s => { let bi = 0, bv = 1e9; prev.forEach((p, i) => { const tr = p.c === null || s.c === null ? (p.c === s.c ? 0 : .12) : Math.min(.9, Math.abs(p.c - s.c) / 100 * .045); const v = p.v + tr; if (v < bv) { bv = v; bi = i; } }); return { c: s.c, v: bv + s.e, b: bi }; });
      back.push(cur); prev = cur;
    }
    let i = prev.reduce((b, s, k) => s.v < prev[b].v ? k : b, 0); const out = [];
    for (let k = fr.length - 1; k >= 0; k--) { out.unshift({ t: fr[k].t, c: back[k][i].c, rms: fr[k].rms }); i = back[k][i].b; }
    return out;
  }
  const median = a => { if (!a.length) return NaN; const b = [...a].sort((x, y) => x - y); return b[b.length >> 1]; };
  /* Fold the whole take into the learner's octave: a man following a woman's guide sings an octave away, and that is fine */
  function octaveShift(track, refMean) { const v = track.filter(p => p.c !== null).map(p => p.c); return v.length ? 1200 * Math.round((median(v) - refMean) / 1200) : 0; }
  /* cents track -> sung notes. ratios: cents of each semitone; allow: permitted semitones 0..11 (or null) */
  function segment(track, tune, minDur = .08, allow = null) {
    const near = c => { let best = 0, bd = 1e9; const o = Math.floor(c / 1200); for (let k = -1; k <= 1; k++) for (let s = 0; s < 12; s++) { const v = (o + k) * 1200 + tune[s], d = Math.abs(c - v) + (allow && !allow.includes(s) ? 25 : 0); if (d < bd) { bd = d; best = (o + k) * 12 + s; } } return best; };
    const T = track.map((p, i) => p.c === null ? null : median(track.slice(Math.max(0, i - 2), i + 3).filter(q => q.c !== null).map(q => q.c)));
    const raw = []; let cur = null;
    track.forEach((p, i) => {
      if (T[i] === null) { cur = null; return; }
      const n = near(T[i]);
      if (cur && (n === cur.n || Math.abs(T[i] - cur.m) < 62)) { cur.pts.push(T[i]); cur.t1 = p.t; }
      else { cur = { n, m: n * 100, t0: p.t, t1: p.t, pts: [T[i]] }; cur.m = Math.floor(n / 12) * 1200 + tune[((n % 12) + 12) % 12]; raw.push(cur); }
    });
    const out = [];
    for (const s of raw) {
      const dur = s.t1 - s.t0; if (dur < minDur) continue;
      const mid = s.pts.slice(Math.floor(s.pts.length * .2), Math.ceil(s.pts.length * .85)), md = median(mid);
      let flat = false; for (let i = 2; i < s.pts.length; i++) if (Math.abs(s.pts[i] - s.pts[i - 2]) < 28) flat = true;
      if (dur < .16 && !flat) continue; /* a glide passing through, not a sung swara */
      const n = near(md), ideal = Math.floor(n / 12) * 1200 + tune[((n % 12) + 12) % 12], last = out[out.length - 1];
      if (last && last.n === n && s.t0 - last.t1 < .07) { last.t1 = s.t1; continue; }
      out.push({ n, t0: s.t0, t1: s.t1, off: Math.round(md - ideal) });
    }
    return out;
  }
  /* Score a take against timed targets [{n, t, d}] (seconds). Finds the best global lag first (device latency, late entry). */
  function scoreTimed(track, targets, tune) {
    const tgt = targets.filter(x => x.n !== null), ideal = n => Math.floor(n / 12) * 1200 + tune[((n % 12) + 12) % 12];
    if (!tgt.length) return null;
    const mean = tgt.reduce((s, x) => s + ideal(x.n), 0) / tgt.length, sh = octaveShift(track, mean), pts = track.filter(p => p.c !== null).map(p => ({ t: p.t, c: p.c - sh }));
    if (pts.length < 4) return { empty: true, notes: [], pitch: 0, timing: 0, complete: 0, steady: 0, total: 0, bias: 0 };
    const at = (lag) => { let s = 0, j = 0; for (const x of tgt) { let h = 0, k = 0; const a = x.t + lag + x.d * .2, b = x.t + lag + x.d * .9; while (j > 0 && pts[j - 1] && pts[j - 1].t > a) j--; while (j < pts.length && pts[j].t < a) j++; for (let i = j; i < pts.length && pts[i].t <= b; i++) { k++; if (Math.abs(pts[i].c - ideal(x.n)) < 60) h++; } if (k) s += h / k; } return s; };
    let lag = 0, bs = -1; for (let l = -.12; l <= .62; l += .02) { const s = at(l) - Math.abs(l - .12) * .15; if (s > bs) { bs = s; lag = l; } }
    const notes = tgt.map(x => {
      const a = x.t + lag, b = a + x.d, inn = pts.filter(p => p.t >= a + x.d * .22 && p.t <= b - x.d * .08), id = ideal(x.n);
      if (inn.length < 2) return { n: x.n, missed: true, off: null, score: 0 };
      const m = median(inn.map(p => p.c)), off = Math.round(m - id), sd = Math.sqrt(inn.reduce((s, p) => s + (p.c - m) ** 2, 0) / inn.length);
      const on = pts.find(p => p.t >= a - .18 && p.t <= b && Math.abs(p.c - id) < 70), late = on ? on.t - a : null;
      const ao = Math.abs(off), score = ao <= 15 ? 100 : ao <= 50 ? 100 - (ao - 15) * 1.15 : Math.max(0, 60 - (ao - 50) * 4);
      return { n: x.n, off, sd: Math.round(sd), late, score: Math.round(score), sung: ao > 60 ? Math.round(m / 100) : null };
    });
    const got = notes.filter(n => !n.missed), avg = a => a.length ? a.reduce((s, v) => s + v, 0) / a.length : 0;
    const pitch = avg(got.map(n => n.score)), complete = 100 * got.length / notes.length;
    const lt = got.filter(n => n.late !== null).map(n => n.late), ml = median(lt), timing = lt.length ? Math.max(0, 100 - 420 * avg(lt.map(v => Math.max(0, Math.abs(v - ml) - .03)))) : 0;
    const steady = Math.max(0, 100 - 1.6 * Math.max(0, avg(got.map(n => n.sd)) - 12));
    return { notes, lag, shift: sh, pitch: Math.round(pitch), timing: Math.round(timing), complete: Math.round(complete), steady: Math.round(steady), bias: Math.round(median(got.map(n => n.off)) || 0),
      total: Math.round((.6 * pitch + .25 * timing + .15 * steady) * complete / 100) };
  }

  /* ---------- FFT and song analysis ---------- */
  function fft(re, im) {
    const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let len = 2; len <= n; len <<= 1) { const a = -2 * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a), h = len >> 1; for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < h; k++) { const p = i + k, q = p + h, xr = re[q] * cr - im[q] * ci, xi = re[q] * ci + im[q] * cr; re[q] = re[p] - xr; im[q] = im[p] - xi; re[p] += xr; im[p] += xi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } } }
  }
  /* Predominant melody by harmonic summation, with 4 candidates a frame for Viterbi; also an onset envelope and bass chroma */
  function spectra(x, sr, onProgress) {
    const Nf = 4096, W = 2048, hop = Math.round(sr * .02), re = new Float64Array(Nf), im = new Float64Array(Nf), win = new Float64Array(W);
    for (let i = 0; i < W; i++) win[i] = .5 - .5 * Math.cos(2 * Math.PI * i / W);
    const B = 192, f0 = 110, bins = Array.from({ length: B }, (_, i) => f0 * 2 ** (i / 60)), H = 7;
    const frames = [], onset = [], bass = new Float64Array(120); let prev = null; const F = Math.max(0, Math.floor((x.length - W) / hop));
    for (let k = 0; k < F; k++) {
      re.fill(0); im.fill(0); let e = 0; for (let i = 0; i < W; i++) { const v = x[k * hop + i]; re[i] = v * win[i]; e += v * v; }
      fft(re, im); const mag = new Float64Array(Nf / 2); for (let i = 0; i < Nf / 2; i++) mag[i] = Math.sqrt(Math.hypot(re[i], im[i]));
      let fl = 0; if (prev) for (let i = 4; i < 1600; i++) { const v = mag[i] - prev[i]; if (v > 0) fl += v; } onset.push(fl); prev = mag;
      const sal = new Float64Array(B); let mx = 0;
      for (let b = 0; b < B; b++) { let s = 0; for (let h = 1; h <= H; h++) { const p = bins[b] * h * Nf / sr, i = Math.floor(p), fr = p - i; if (i + 1 >= Nf / 2) break; s += .82 ** (h - 1) * (mag[i] * (1 - fr) + mag[i + 1] * fr); } sal[b] = s; if (s > mx) mx = s; }
      const c = []; for (let b = 1; b < B - 1; b++) if (sal[b] >= sal[b - 1] && sal[b] > sal[b + 1] && sal[b] > mx * .75) { const a = sal[b - 1], q = sal[b], z = sal[b + 1], p = (a - z) / (2 * (a - 2 * q + z) || 1); c.push({ f: f0 * 2 ** ((b + p) / 60), c: (1 - q / mx) * 1.1 + .16 * Math.max(0, Math.log2(190 / (f0 * 2 ** (b / 60)))) }); }
      c.sort((a, b) => a.c - b.c); frames.push({ t: k * hop / sr, rms: Math.sqrt(e / W), cand: c.slice(0, 5) });
      for (let i = 16; i < 66; i++) { const f = i * sr / Nf; bass[Math.floor(((12 * Math.log2(f / 55)) % 12 + 12) % 12 * 10) % 120] += mag[i]; }
      if (onProgress && k % 200 === 0) onProgress(k / F);
    }
    return { frames, onset, bass, dt: hop / sr };
  }
  function rhythm(on, dt) {
    const n = on.length; if (n < 200) return null;
    const m = on.map((v, i) => { let s = 0, c = 0; for (let k = Math.max(0, i - 25); k <= Math.min(n - 1, i + 25); k++) { s += on[k]; c++; } return Math.max(0, v - s / c); });
    const L = Math.min(n >> 1, Math.round(13 / dt)), ac = new Float64Array(L); for (let l = 1; l < L; l++) { let s = 0; for (let i = 0; i + l < n; i++) s += m[i] * m[i + l]; ac[l] = s / (n - l); }
    let e0 = 0; for (const v of m) e0 += v * v; e0 /= n; const A = l => { const i = Math.round(l); return i > 0 && i < L ? Math.max(ac[i], ac[i - 1], ac[i + 1] || 0) / (e0 || 1) : 0; };
    let best = 0, bv = -1; for (let bpm = 55; bpm <= 200; bpm += .5) { const p = 60 / bpm / dt; let v = 0; for (let k = 1; k <= 4; k++) v += A(p * k) / k; v *= Math.exp(-.5 * (Math.log2(bpm / 105) / .9) ** 2); if (v > bv) { bv = v; best = bpm; } }
    /* refine the beat period on many beats, find its phase, then compare whole beats with each other */
    let p = 60 / best / dt, rv = -1; for (let q = p * .985; q <= p * 1.015; q += p * .0008) { let v = 0; for (let k = 1; k <= 24 && q * k < L - 1; k++) { const z = q * k, i = Math.floor(z); v += ac[i] + (ac[i + 1] - ac[i]) * (z - i); } if (v > rv) { rv = v; best = 60 / q / dt; } }
    p = 60 / best / dt; let ph = 0, pv = -1; for (let o = 0; o < p; o++) { let v = 0; for (let t = o; t < n; t += p) v += m[Math.round(t)] || 0; if (v > pv) { pv = v; ph = o; } }
    const beat = []; for (let t = ph; t < n - 2; t += p) { const i = Math.round(t); beat.push(Math.log1p(Math.max(m[i - 1] || 0, m[i], m[i + 1] || 0))); }
    const bm = beat.reduce((a, b) => a + b, 0) / beat.length, z = beat.map(v => v - bm), va = z.reduce((a, b) => a + b * b, 0) / z.length || 1;
    const cor = k => { let s = 0, c = 0; for (let i = 0; i + k < z.length; i++) { s += z[i] * z[i + k]; c++; } return c > 5 ? s / c / va : 0; };
    const g = [3, 4, 5, 6, 7, 8, 10, 12, 14, 16].map(k => ({ beats: k, v: (cor(k) + (z.length > k * 3 ? cor(2 * k) : cor(k))) / 2 - .012 * k * .5 })).sort((a, b) => b.v - a.v);
    return { bpm: Math.round(best), strength: bv, groups: g };
  }
  function song(x, sr, onProgress) {
    const s = spectra(x, sr, onProgress), tr = viterbi(s.frames, 55), pts = tr.filter(p => p.c !== null);
    const fine = new Float64Array(120); pts.forEach(p => { fine[Math.floor((((p.c % 1200) + 1200) % 1200) / 10) % 120] += 1; });
    return { track: tr, fine: Array.from(fine), bass: Array.from(s.bass), rhythm: rhythm(s.onset, s.dt), dur: x.length / sr };
  }
  return { yin, pick, cents, viterbi, segment, scoreTimed, octaveShift, median, song, fft, rhythm };
})();
if (typeof module !== 'undefined') module.exports = DSP;
else if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) self.onmessage = e => { const r = DSP.song(e.data.x, e.data.sr, p => self.postMessage({ p })); self.postMessage({ r }); };
