/* Shared interface pieces */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const S = () => Store.s, rnd = Grammar.rnd, shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---- swara text in the learner's script; dots mark saptak, underline komal, a small stroke tivra ---- */
function sw(n, cls = '') {
  if (n === null) return `<span class="sw rest ${cls}">–</span>`;
  const k = SW[pc(n)], o = octOf(n), sc = S().set.script, t = sc === 'dev' ? SW_DEV[k] : sc === 'name' ? SW_NAME[k][0].toUpperCase() + SW_NAME[k].slice(1) : k;
  return `<span class="sw ${KOMAL.has(k) ? 'komal' : ''} ${k === 'M' ? 'tivra' : ''} ${o < 0 ? 'lo' : o > 0 ? 'hi' : ''} ${cls}" lang="${sc === 'dev' ? 'hi' : 'en'}" aria-label="${SW_FULL[k]}${o < 0 ? ', mandra' : o > 0 ? ', taar' : ''}">${t}</span>`;
}
const swSeq = a => a.map(n => sw(typeof n === 'object' && n ? n.n : n)).join(' ');
const swStr = str => str.split('|').map(p => swSeq(parseSeq(p))).join('<i class="bar"></i>');
const icon = { play: '<path d="M7 4.5v15l12-7.5z"/>', stop: '<path d="M6 6h12v12H6z"/>', mic: '<path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zm-7 8h2a5 5 0 0 0 10 0h2a7 7 0 0 1-6 6.9V21h-2v-3.1A7 7 0 0 1 5 11z"/>', loop: '<path d="M7 7h9V4l5 4.5L16 13v-3H7a2 2 0 0 0 0 4h1v3H7A5 5 0 0 1 7 7z"/>', next: '<path d="M5 5v14l9-7zM16 5h3v14h-3z"/>', home: '<path d="M12 3 3 11h2v9h5v-6h4v6h5v-9h2z"/>', learn: '<path d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1zm9 3v9"/>', practice: '<path d="M4 9h3v6H4zm4-4h3v14H8zm5 3h3v8h-3zm4-5h3v18h-3z"/>', analyze: '<path d="M10 3a7 7 0 1 0 4.2 12.6L19.6 21 21 19.6l-5.4-5.4A7 7 0 0 0 10 3zm0 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10z"/>', profile: '<path d="M12 3a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zM4 21c0-4.5 3.5-7 8-7s8 2.5 8 7z"/>', back: '<path d="M15 4 7 12l8 8 1.6-1.6L10.2 12l6.4-6.4z"/>', del: '<path d="M8 5h13v14H8l-6-7zm3 4 6 6m0-6-6 6"/>' };
const ic = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${icon[k]}</svg>`;
const btn = (id, label, o = {}) => `<button type="button" id="${id}" class="btn ${o.cls || ''}" ${o.off ? 'disabled' : ''}>${o.ic ? ic(o.ic) : ''}<span>${label}</span></button>`;
const chips = (name, opts, val) => `<div class="chips" role="group" data-chips="${name}">${opts.map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${String(v) === String(val)}">${l}</button>`).join('')}</div>`;
function onChips(root, name, fn) { const g = $(`[data-chips="${name}"]`, root); g && g.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('button', g).forEach(x => x.setAttribute('aria-pressed', x === b)); fn(b.dataset.v); }); }
const select = (id, label, opts, val) => `<label class="field" for="${id}"><span>${label}</span><select id="${id}">${opts.map(([v, l]) => `<option value="${v}" ${String(v) === String(val) ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`;
const slider = (id, label, min, max, step, val, unit = '') => `<label class="field" for="${id}"><span>${label} <b id="${id}-v">${val}${unit}</b></span><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"></label>`;
function onSlider(id, fn, unit = '') { const e = $('#' + id); e.addEventListener('input', () => { $(`#${id}-v`).textContent = e.value + unit; fn(+e.value); }); }
let toastT; function toast(m) { const t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 3800); }
/* pickers list the first 12, then any others that have been practised, plus the open one */
const raagaOpts = (...also) => [...RAAGAS, ...MORE.filter(r => S().raaga[r.id] || r.id === S().set.raaga || also.includes(r))].map(r => [r.id, r.name]);
const curRaaga = () => raagaOf(S().set.raaga) || RAAGAS[0];
const setRaaga = id => { S().set.raaga = id; Sound.cfg.first = tanpuraFirst(); if (Sound.tanpuraOn) Sound.tanpura(true); Store.save(); };
const tanpuraFirst = () => curRaaga().tanpura || 'P';
/* the tanpura starts only from its own buttons; a question that would give Sa away pauses it, and this brings it back */
const resumeDrone = () => { if (App.paused) { App.paused = false; Sound.tanpura(true); paintDrone(); } };
const grade = v => v >= 85 ? 'good' : v >= 60 ? 'fair' : 'poor';
/* iPhone Safari, not yet opened from the Home Screen */
const inSafari = () => 'standalone' in navigator && !navigator.standalone && !self.IosApp && !self.claude && (/iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.maxTouchPoints > 1);
const onHome = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const micFail = e => toast(e && e.name === 'NotFoundError' ? 'No microphone was found on this device.' : self.AndroidApp || self.IosApp ? 'Allow the microphone for SwarSadhana in your phone’s settings, then try again.' : onHome() ? 'The microphone is off. Close SwarSadhana, open it again and tap Allow.' : 'The microphone is not available here. Open this page in Chrome or Safari and allow the microphone.');
const inkOf = () => { const c = getComputedStyle(document.body), rgb = c.backgroundColor.match(/\d+/g).map(Number), dark = rgb[0] + rgb[1] + rgb[2] < 380; return dark ? { ink: '#fdeef2', sub: '#bfa3ae', line: '#3d2831', bg: '#21141a', tgt: '#6d2a40', trace: '#ffc72c', good: '#8fd694', bad: '#ff7d6b', head: '#ff5c86' } : { ink: '#2b0714', sub: '#6f5661', line: '#eadde2', bg: '#ffffff', tgt: '#f1b9c8', trace: '#a5123a', good: '#2c7d3c', bad: '#d43a1c', head: '#ffb400' }; };

/* ---- Harmonium keyboard: white keys shuddha, black keys komal and tivra ---- */
function keyboard(el, { only, onTap, sound = true } = {}) {
  let oct = 0; const W = [0, 2, 4, 5, 7, 9, 11], B = [[1, 1], [3, 2], [6, 4], [8, 5], [10, 6]];
  const draw = () => {
    const off = n => only && !only.includes(n);
    el.innerHTML = `<div class="kb"><div class="kb-w">${[...W, 12].map(n => `<button type="button" data-n="${n + oct * 12}" ${off(n % 12) ? 'disabled' : ''}>${sw(n + oct * 12)}</button>`).join('')}</div>${B.map(([n, p]) => `<button type="button" class="blk" style="left:${p * 12.5 - 4}%" data-n="${n + oct * 12}" ${off(n) ? 'disabled' : ''}>${sw(n + oct * 12)}</button>`).join('')}</div>${chips('oct', [[-1, 'Mandra'], [0, 'Madhya'], [1, 'Taar']], oct)}`;
    onChips(el, 'oct', v => { oct = +v; draw(); });
  };
  draw();
  el.addEventListener('pointerdown', e => { const b = e.target.closest('[data-n]'); if (!b || b.disabled) return; if (sound) Sound.note(+b.dataset.n, .7); });
  el.addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (!b) return; if (sound && e.detail === 0) Sound.note(+b.dataset.n, .7); onTap && onTap(+b.dataset.n); });
}

/* ---- Pitch lane: targets as bars, the voice as a line ---- */
class Lane {
  constructor(cv, { set, targets = [], lo, hi } = {}) { this.cv = cv; this.set = set; this.targets = targets; this.trace = []; this.span = 6; this.hide = false; this.result = null; const ns = targets.filter(t => t.n !== null).map(t => t.n); this.lo = lo ?? (ns.length ? Math.min(...ns) - 2 : -6); this.hi = hi ?? (ns.length ? Math.max(...ns) + 2 : 14); if (this.hi - this.lo < 9) { this.hi += 2; this.lo -= 2; } this.ro = new ResizeObserver(() => this.draw(this.t || 0)); this.ro.observe(cv); }
  y(c) { const tn = Sound.tune(); void tn; return this.h - 14 - (c / 100 - this.lo) / (this.hi - this.lo) * (this.h - 28); }
  cents(n) { return octOf(n) * 1200 + Sound.tune()[pc(n)]; }
  draw(t, full) {
    this.t = t; const cv = this.cv, w = cv.clientWidth, h = cv.clientHeight; if (!w) return; const r = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); }
    const g = cv.getContext('2d'), C = inkOf(); this.w = w; this.h = h; g.setTransform(r, 0, 0, r, 0, 0); g.fillStyle = C.bg; g.fillRect(0, 0, w, h);
    const L = 42; let a, span; if (full) { const end = Math.max(1, ...this.targets.map(x => x.t + x.d), ...(this.trace.length ? [this.trace[this.trace.length - 1].t] : [])); a = -.1; span = end + .3; } else { span = this.span; a = t - span * .38; } const X = s => L + (s - a) / span * (w - L);
    g.font = '600 13px "Anek Devanagari", sans-serif'; g.textBaseline = 'middle';
    /* on a wide range the names would overlap: Sa always shows, the others only where there is room */
    const rows = []; for (let n = Math.ceil(this.lo); n <= this.hi; n++) if (!this.set || this.set.includes(pc(n))) rows.push(n); const named = []; for (const k of [0, 7, 4, 3, 9, 8, 2, 5, 11, 10, 6, 1]) for (const n of rows) if (pc(n) === k) { const y = this.y(this.cents(n)); if (!k || named.every(q => Math.abs(q[1] - y) >= 11)) named.push([n, y]); }
    for (const n of rows) { const y = this.y(this.cents(n)); g.strokeStyle = C.line; g.lineWidth = pc(n) === 0 ? 2.5 : 1; g.beginPath(); g.moveTo(L, y); g.lineTo(w, y); g.stroke(); if (!named.some(q => q[0] === n)) continue; g.fillStyle = pc(n) === 0 ? C.ink : C.sub; g.fillText((S().set.script === 'dev' ? SW_DEV : S().set.script === 'name' ? SW_NAME : { ...Object.fromEntries(SW.map(k => [k, k])) })[SW[pc(n)]] + (octOf(n) < 0 ? ' ˳' : octOf(n) > 0 ? ' ˙' : ''), 8, y); }
    g.save(); g.beginPath(); g.rect(L, 0, w - L, h); g.clip();
    if (!this.hide) this.targets.forEach((x, i) => { if (x.n === null) return; const x0 = X(x.t), x1 = X(x.t + x.d); if (x1 < L || x0 > w) return; const y = this.y(this.cents(x.n)), nr = this.result?.[i]; if (x.hidden && !this.result) { g.strokeStyle = C.tgt; g.setLineDash([4, 4]); g.strokeRect(x0 + 1, 8, x1 - x0 - 3, h - 16); g.setLineDash([]); return; } g.fillStyle = nr ? (nr.missed ? C.line : nr.score >= 85 ? C.good : nr.score >= 60 ? C.head : C.bad) : (t >= x.t && t < x.t + x.d && !full ? C.head : C.tgt); g.globalAlpha = nr ? .55 : 1; g.beginPath(); const rh = 13; g.roundRect ? g.roundRect(x0 + 1, y - rh / 2, Math.max(3, x1 - x0 - 2), rh, 5) : g.rect(x0 + 1, y - rh / 2, Math.max(3, x1 - x0 - 2), rh); g.fill(); g.globalAlpha = 1; });
    g.strokeStyle = C.trace; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); let pen = false, lt = 0, lc = 0; for (const p of this.trace) { if (p.c === null || p.t < a - .2) { pen = false; continue; } const x = X(p.t), y = this.y(p.c); if (pen && p.t - lt < .1 && Math.abs(p.c - lc) < 500) g.lineTo(x, y); else g.moveTo(x, y); pen = true; lt = p.t; lc = p.c; } g.stroke();
    if (!full) { g.fillStyle = C.ink; g.fillRect(X(t) - 1, 0, 2, h); } g.restore();
  }
  kill() { this.ro.disconnect(); }
}

/* ---- live sung swara readout ---- */
const nearest = c => { const tn = Sound.tune(), o = Math.floor(c / 1200); let b = 0, d = 1e9; for (let k = -1; k <= 1; k++) for (let s = 0; s < 12; s++) { const v = (o + k) * 1200 + tn[s]; if (Math.abs(c - v) < d) { d = Math.abs(c - v); b = (o + k) * 12 + s; } } return { n: b, off: Math.round(c - (octOf(b) * 1200 + tn[pc(b)])) }; };

const STEPS = [['With the guide', 'The guide sings along softly.'], ['Notation only', 'No guide. Follow the notation and the lane.'], ['Missing swaras', 'Some swaras are hidden. Fill them in with your voice.'], ['From memory', 'Nothing is shown. Listen, wait, sing.']];

/* ---- The coach: listen, sing, get note by note feedback, and lose the crutches one at a time ----
   item: {key,title,notes:[{n,d,slide}],raaga,part,skill,bpm,per(swaras per matra),taal,fromMatra,exam,onScore} */
function coach(el, item) {
  const per = item.per || 1, set = S().set, sup = S().sup; let bpm = item.bpm || 60, step = item.exam ? 1 : item.step ?? sup[item.key]?.step ?? 0, tabla = !!item.taal, looping = false, busy = false, lane, raf, dead = false, last = null, h;
  const r = item.raaga && raagaOf(item.raaga), allow = r ? [...new Set([...r.set, ...item.notes.filter(q => q.n !== null).map(q => pc(q.n))])] : null;
  const unit = () => 60 / bpm / per, targets = () => { let t = 0; return item.notes.map((q, i) => { const x = { n: q.n, t, d: q.d * unit(), hidden: step === 2 && (i * 7 + item.notes.length) % 3 === 1 }; t += x.d; return x; }); };
  el.innerHTML = `<section class="coach"><div class="notation" id="c-not" aria-label="Notation"></div><canvas id="c-lane" class="lane" role="img" aria-label="Pitch lane: bars are the target swaras, the line is your voice"></canvas><div class="live" id="c-live" aria-live="off"></div>
   <div class="row">${item.exam ? '' : btn('c-listen', 'Listen', { ic: 'play' })}${btn('c-sing', 'Sing', { ic: 'mic', cls: 'pri' })}${item.exam ? '' : btn('c-loop', 'Repeat', { ic: 'loop' })}</div>
   ${item.exam ? '' : `<div class="steps" id="c-steps" role="group" aria-label="How much help">${STEPS.map((s, i) => `<button type="button" data-i="${i}">${s[0]}</button>`).join('')}</div><p class="hint" id="c-hint"></p>
   <div class="grid3">${slider('c-bpm', 'Tempo', 30, 220, 2, bpm, ' bpm')}${select('c-inst', 'Guide sound', [['harmonium', 'Harmonium'], ['voice', 'Voice (aa)'], ['sitar', 'Sitar']], set.inst)}<label class="check"><input type="checkbox" id="c-tabla" ${tabla ? 'checked' : ''}> ${item.taal ? 'Tabla' : 'Click'} while singing</label></div>`}
   <div id="c-res"></div></section>`;
  const paint = (hi = -1, res) => { const box = $('#c-not', el); if (!box) return; box.innerHTML = item.notes.map((q, i) => { const hid = (step === 3 || (step === 2 && targets()[i].hidden)) && !res && !item.listening, k = res ? res[i] : null; return `<span class="nt ${i === hi ? 'on' : ''} ${k ? (k.missed ? 'miss' : grade(k.score)) : ''} ${item.cell && i && i % item.cell === 0 ? 'gap' : ''}" style="--d:${Math.min(q.d, 4)}">${hid ? '<span class="sw">?</span>' : sw(q.n)}${q.slide && !hid ? '<i class="meend"></i>' : ''}${k ? `<small>${k.missed ? '–' : (k.off > 0 ? '+' : '') + k.off}</small>` : q.d > 1 && !hid ? `<small>${'·'.repeat(Math.min(q.d - 1, 4))}</small>` : ''}</span>`; }).join(''); if (hi >= 0) { const o = $('.on', box); if (o && box.scrollHeight > box.clientHeight) box.scrollTop = o.offsetTop - box.clientHeight / 2; } };
  const relane = () => { lane && lane.kill(); lane = new Lane($('#c-lane', el), { set: allow, targets: targets() }); lane.span = clamp(unit() * 14, 3.5, 9); lane.hide = step === 3; lane.draw(0); };
  const paintSteps = () => { if (item.exam) return; $$('#c-steps button', el).forEach((b, i) => { b.setAttribute('aria-pressed', i === step); }); $('#c-hint', el).textContent = STEPS[step][1]; };
  const stop = () => { busy = false; item.listening = false; cancelAnimationFrame(raf); clearTimeout(coach.t); h && h.stop(); Sound.stopMelody(); Sound.stopTaal(); Sound.stopClip(); Sound.micStop(); if (dead || !$('#c-sing', el)) return; $('#c-sing span', el).textContent = 'Sing'; const l = $('#c-listen span', el); if (l) l.textContent = 'Listen'; $('#c-live', el).textContent = ''; el.classList.remove('rec'); };
  function listen() {
    if (busy) { const was = busy; stop(); paint(); if (was === 'listen') return; } busy = 'listen'; item.listening = true; $('#c-listen span', el).textContent = 'Stop'; $('#c-res', el).innerHTML = ''; relane(); lane.hide = false; paint();
    const go = () => { h = Sound.play(item.notes, { unit: unit(), inst: set.inst, onNote: i => paint(i), onEnd: () => { if (looping && busy === 'listen') go(); else { stop(); paint(); } } }); }; go();
    const tick = () => { if (busy !== 'listen') return; lane.draw(Sound.now() - h.t0); raf = requestAnimationFrame(tick); }; tick();
  }
  async function sing() {
    if (busy) { stop(); paint(); return; } $('#c-res', el).innerHTML = ''; busy = 'sing'; relane(); paint();
    const live = $('#c-live', el); let t0 = 1e9;
    try { await Sound.micStart((f, p) => { if (!busy) return; const c = p ? DSP.cents(p.f, set_sa()) : null; lane.trace.push({ t: f.t - t0, c: c === null ? null : c + (lane.sh || 0) }); if (lane.trace.length > 6000) lane.trace.shift(); if (c !== null) { if (!lane.sh && lane.trace.length > 20) { const m = DSP.median(lane.trace.slice(-40).filter(q => q.c !== null).map(q => q.c)); if (m < lane.lo * 100 - 350) lane.sh = 1200; else if (m > lane.hi * 100 + 350) lane.sh = -1200; } const k = nearest(c); live.innerHTML = sw(k.n) + `<b class="${Math.abs(k.off) <= 15 ? 'good' : Math.abs(k.off) <= 35 ? 'fair' : 'poor'}">${k.off > 0 ? '+' : ''}${k.off} cents</b>`; } }); }
    catch (e) { stop(); micFail(e); return; }
    if (!busy) { Sound.micStop(); return; }
    el.classList.add('rec'); $('#c-sing span', el).textContent = 'Stop'; const beat = 60 / bpm, lead = 4, st = Sound.time + .25; t0 = st + lead * beat; const L = item.notes.reduce((s, q) => s + q.d, 0) * unit();
    if (item.taal) { const T = taalOf(item.taal); Sound.startTaal(T, { bpm, mode: tabla ? 'theka' : 'click', from: (((item.fromMatra || 0) - lead) % T.n + T.n) % T.n, when: st }); if (!tabla) setTimeout(() => busy === 'sing' && Sound.stopTaal(), (lead * beat + .25) * 1000); }
    else { Sound.startTaal({ n: 4, bols: ['-', '-', '-', '-'], start: [0], vib: [4], mark: ['X'] }, { bpm, mode: 'click', when: st }); if (!(tabla || $('#c-tabla', el)?.checked)) setTimeout(() => busy === 'sing' && Sound.stopTaal(), (lead * beat + .15) * 1000); }
    Sound.micRecord(); if (step === 0) h = Sound.play(item.notes, { unit: unit(), inst: set.inst, when: t0, gain: .45 });
    let shown = -1; const tg = targets(); const tick = () => { if (busy !== 'sing') return; const t = Sound.now() - t0; if (t < 0) live.innerHTML = `<b class="count">${Math.ceil(-t / beat)}</b>`; const i = tg.findIndex(x => t >= x.t && t < x.t + x.d); if (i !== shown && i >= 0) { shown = i; paint(i); } lane.draw(t); raf = requestAnimationFrame(tick); }; tick();
    coach.t = setTimeout(async () => { if (busy !== 'sing') return; const take = await Sound.micTake(); if (dead) return; const fr = take.frames.filter(f => f.t > t0 - .25 && f.t < t0 + L + .75).map(f => ({ ...f, t: f.t - t0 })); stop(); finish(fr, take, t0, tg); }, (t0 + L + .7 - Sound.time) * 1000);
  }
  const set_sa = () => Sound.cfg.sa;
  function finish(fr, take, t0, tg) {
    const tr = DSP.viterbi(fr, set_sa()), res = DSP.scoreTimed(tr, tg, Sound.tune()); last = { take, t0 };
    const full = []; let j = 0; item.notes.forEach(q => full.push(q.n === null ? null : res.notes[j++]));
    if (res.empty) { $('#c-res', el).innerHTML = `<div class="result"><p><b>I could not hear a clear voice.</b> Come closer to the phone, sing a full “aa”, and use earphones so the tanpura does not reach the microphone.</p></div>`; paint(); return; }
    lane.trace = tr.map(p => ({ t: p.t - res.lag, c: p.c === null ? null : p.c - res.shift })); lane.targets = tg; lane.result = full; lane.hide = false; lane.draw(0, true); paint(-1, full);
    res.notes.forEach(n => { if (!n.missed) Store.swara(pc(n.n), n.score >= 70, n.sung !== null ? pc(n.sung) : null); });
    Store.record(item.skill || 'pitch', res.total, { raaga: item.raaga, part: item.part, bpm: Math.round(bpm * per) }); if (item.skill !== 'pitch') { const k = S().skill.pitch ||= { m: 0, n: 0 }; k.n++; k.m += (res.pitch - k.m) * Math.max(.1, 1 / k.n); } if (item.count) Store.count(item.count);
    const tips = tipsFor(res), st = sup[item.key] ||= { step: 0, lowRun: 0 }; let moved = '';
    if (!item.exam) { if (res.total >= 80 && res.pitch >= 78) { st.lowRun = 0; if (step < 3) { step++; moved = `Next round: ${STEPS[step][0].toLowerCase()}.`; } else moved = `You own this one. Raise the tempo to ${Math.round(bpm * 1.1)} bpm.`; } else if (res.total < 50 && ++st.lowRun >= 2 && step > 0) { step--; st.lowRun = 0; moved = `Let us bring back some help: ${STEPS[step][0].toLowerCase()}.`; } st.step = step; Store.save(); paintSteps(); }
    $('#c-res', el).innerHTML = `<div class="result"><div class="big ${grade(res.total)}">${res.total}<small>of 100</small></div><dl>${[['In tune', res.pitch], ['Rhythm', res.timing], ['Steady', res.steady], ['Sung', res.complete]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}%</dd><i style="width:${v}%"></i></div>`).join('')}</dl><ul>${tips.map(t => `<li>${t}</li>`).join('')}${moved ? `<li><b>${moved}</b></li>` : ''}</ul><div class="row">${take.blob ? btn('c-hear', 'Hear my take', { ic: 'play' }) + btn('c-both', 'Compare with guide', { ic: 'play' }) + btn('c-save', 'Keep recording') : ''}</div></div>`;
    const hear = both => { stop(); if (both) { const lagIn = t0 - take.t0 + res.lag; Sound.playBlob(take.blob, { from: Math.max(0, lagIn) }); Sound.play(item.notes, { unit: unit(), gain: .5 }); } else Sound.playBlob(take.blob, { from: Math.max(0, t0 - take.t0 - .3) }); };
    $('#c-hear', el)?.addEventListener('click', () => hear(false)); $('#c-both', el)?.addEventListener('click', () => hear(true)); $('#c-save', el)?.addEventListener('click', e => { saveTake(take.blob, item.title, res.total); e.currentTarget.disabled = true; });
    item.onScore && item.onScore(res.total, res);
  }
  $('#c-listen', el)?.addEventListener('click', listen); $('#c-sing', el).addEventListener('click', sing); $('#c-loop', el)?.addEventListener('click', e => { looping = !looping; e.currentTarget.classList.toggle('on', looping); e.currentTarget.setAttribute('aria-pressed', looping); });
  $('#c-steps', el)?.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; stop(); step = +b.dataset.i; (sup[item.key] ||= { lowRun: 0 }).step = step; paintSteps(); relane(); paint(); });
  if (!item.exam) { onSlider('c-bpm', v => { bpm = v; if (!busy) relane(); }, ' bpm'); $('#c-inst', el).addEventListener('change', e => { set.inst = Sound.cfg.inst = e.target.value; Store.save(); }); $('#c-tabla', el).addEventListener('change', e => tabla = e.target.checked); $('#c-bpm', el).addEventListener('change', () => { if (busy === 'listen') { stop(); listen(); } }); }
  paintSteps(); relane(); paint(); return { stop, kill() { dead = true; stop(); lane && lane.kill(); } };
}
function tipsFor(res) {
  const t = [], got = res.notes.filter(n => !n.missed), nm = n => `<b>${SW_NAME[SW[pc(n)]]}</b>`;
  if (res.complete < 85) t.push('Some swaras were too soft or too short to hear. Hold each one for its full value.');
  if (Math.abs(res.bias) > 14) t.push(`Everything sits about ${Math.abs(res.bias)} cents ${res.bias < 0 ? 'low. Support the breath and listen to Sa in the tanpura before you begin' : 'high. Relax the throat and sing a little softer'}.`);
  const by = {}; got.forEach(n => (by[pc(n.n)] ||= []).push(n.off - res.bias)); const w = Object.entries(by).map(([p, a]) => [+p, a.reduce((s, v) => s + v, 0) / a.length]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))[0];
  if (w && Math.abs(w[1]) > 18) t.push(`${nm(w[0])} is ${Math.round(Math.abs(w[1]))} cents ${w[1] < 0 ? 'flat' : 'sharp'} compared with your other swaras. Sing Sa–${SW_NAME[SW[w[0]]]}–Sa slowly five times.`);
  const wrong = got.find(n => n.sung !== null && pc(n.sung) !== pc(n.n)); if (wrong) t.push(`Where ${nm(wrong.n)} was written, you sang closer to ${nm(wrong.sung)}.`);
  if (res.timing < 70 && res.complete > 60) t.push('The swaras do not change evenly. Lower the tempo by 10 and clap the beat while singing.');
  if (res.steady < 65) t.push('Long swaras wobble. Practise steady Sa for two minutes, then come back.');
  if (!t.length) t.push('In tune and in time.'); return t.slice(0, 3);
}
async function saveTake(blob, title, score) { try { await Store.takes.add({ id: Date.now(), title, score, blob }); toast('Recording kept on this device. Find it in Profile.'); } catch (e) { toast('This browser would not store the recording.'); } }

/* ---- Free singing: the learner invents, the app listens for raaga grammar ----
   o: {raaga,kind:'alaap'|'taan',start,end,only,taal,bpm,jati,onScore,exam} */
function freeSing(el, o) {
  const r = raagaOf(o.raaga); let on = false, lane, raf, t0, dead = false, got = [], T = null;
  el.innerHTML = `<section class="coach"><canvas class="lane" id="f-lane" role="img" aria-label="Your voice as a line over the swaras of ${r.name}"></canvas><div class="live" id="f-live"></div><div class="row">${btn('f-rec', 'Start singing', { ic: 'mic', cls: 'pri' })}</div><p class="hint">Up to ${o.kind === 'taan' ? 40 : 90} seconds. Take your time; the tanpura holds Sa for you.</p><div id="f-res"></div></section>`;
  const set = o.only || r.set, mk = () => { lane && lane.kill(); lane = new Lane($('#f-lane', el), { set, lo: -8, hi: 19 }); lane.span = 8; lane.draw(0); }; mk();
  const halt = () => { on = false; cancelAnimationFrame(raf); clearTimeout(freeSing.t); Sound.stopTaal(); Sound.micStop(); if (!dead) { $('#f-rec span', el).textContent = 'Start singing'; $('#f-live', el).textContent = ''; el.classList.remove('rec'); } };
  async function start() {
    mk(); $('#f-res', el).innerHTML = ''; const live = $('#f-live', el); t0 = 1e9;
    try { await Sound.micStart((f, p) => { if (!on) return; const c = p ? DSP.cents(p.f, Sound.cfg.sa) : null; lane.trace.push({ t: f.t - t0, c }); if (c !== null) { const k = nearest(c); live.innerHTML = sw(k.n) + `<b class="${Math.abs(k.off) <= 15 ? 'good' : Math.abs(k.off) <= 35 ? 'fair' : 'poor'}">${k.off > 0 ? '+' : ''}${k.off} cents</b>${o.taal ? `<span id="f-m"></span>` : ''}`; } }); } catch (e) { micFail(e); return; }
    on = true; t0 = Sound.time; el.classList.add('rec'); $('#f-rec span', el).textContent = 'Finish'; if (o.taal) T = Sound.startTaal(taalOf(o.taal), { bpm: o.bpm, mode: 'theka', onMatra: i => { const m = $('#f-m', el); if (m) m.textContent = i ? ' matra ' + (i + 1) : ' sam'; } });
    Sound.micRecord(); const tick = () => { if (!on) return; lane.draw(Sound.now() - t0); raf = requestAnimationFrame(tick); }; tick(); freeSing.t = setTimeout(done, (o.kind === 'taan' ? 40 : 90) * 1000);
  }
  async function done() {
    if (!on) return; on = false; const take = await Sound.micTake(), beats = T ? T.beats.map(b => b - t0) : null, from = T ? T.from : 0; halt(); if (dead) return;
    let tr = DSP.viterbi(take.frames.map(f => ({ ...f, t: f.t - t0 })), Sound.cfg.sa); const v = tr.filter(p => p.c !== null).map(p => p.c), md = DSP.median(v), sh = md < -700 ? 1200 : md > 1700 ? -1200 : 0; tr = tr.map(p => ({ ...p, c: p.c === null ? null : p.c + sh }));
    const seg = DSP.segment(tr, Sound.tune(), o.kind === 'taan' ? .06 : .1, r.set), ns = seg.map(x => x.n); got = ns;
    if (ns.length < 4) { $('#f-res', el).innerHTML = '<div class="result"><p><b>Too short to judge.</b> Sing at least four or five clear swaras.</p></div>'; return; }
    const g = Grammar.check(r, ns, { start: o.start, end: o.end, breaths: seg.map((x, i) => i && x.t0 - seg[i - 1].t1 > .28 ? i : -1).filter(i => i > 0) }), W = S().set.weights, off = seg.map(x => Math.abs(x.off)), swara = clamp(100 - Math.max(0, off.reduce((a, b) => a + b, 0) / off.length - 10) * 2.2, 0, 100);
    if (o.only) { const ex = [...new Set(ns.map(pc).filter(p => !o.only.includes(p)))]; if (ex.length) { g.tips.unshift(`This task allows only ${o.only.map(p => SW_NAME[SW[p]]).join(', ')}. You also used ${ex.map(p => SW_NAME[SW[p]]).join(', ')}.`); g.score = Math.min(g.score, 65); } }
    let rhythm = null, sam = ''; if (beats && beats.length > 4) { const sp = 60 / o.bpm / (o.jati || 2), on2 = seg.map(x => x.t0), d = on2.map(t => ((t - beats[0]) / sp % 1 + 1) % 1), ang = Math.atan2(d.reduce((s, x) => s + Math.sin(2 * Math.PI * x), 0), d.reduce((s, x) => s + Math.cos(2 * Math.PI * x), 0)) / 2 / Math.PI, dev = d.map(x => Math.abs(((x - ang + .5) % 1 + 1) % 1 - .5)); rhythm = clamp(115 - dev.reduce((a, b) => a + b, 0) / dev.length * 380, 0, 100); const n = taalOf(o.taal).n, sams = beats.filter((_, i) => (i + from) % n === 0), e = seg[seg.length - 1].t0, near = Math.min(...sams.map(s => Math.abs(s + .12 - e))); if (near < 60 / o.bpm * .35) { sam = 'You landed on sam.'; } else { sam = 'The last swara missed sam. Count back from sam and start the taan earlier or later.'; rhythm *= .85; } }
    const voiced = seg.reduce((s, x) => s + x.t1 - x.t0, 0) / Math.max(1, seg[seg.length - 1].t1 - seg[0].t0), clarity = clamp(voiced * 125, 0, 100), longs = seg.filter(x => x.t1 - x.t0 > (o.kind === 'taan' ? .3 : .6)).length, structure = clamp(100 * (.4 * (g.parts.rest || 0) + .3 * Math.min(1, new Set(ns).size / 5) + .3 * (o.kind === 'taan' ? Math.min(1, ns.length / 12) : Math.min(1, longs / 2))), 0, 100);
    const P = [['Swara', swara, W.swara], ['Raaga grammar', g.score, W.grammar], ['Rhythm', rhythm, W.rhythm], ['Phrase shape', structure, W.structure], ['Clarity', clarity, W.clarity]].filter(x => x[1] !== null), tot = Math.round(P.reduce((s, x) => s + x[1] * x[2], 0) / Math.max(1, P.reduce((s, x) => s + x[2], 0)));
    if (longs < 2 && o.kind !== 'taan') g.tips.push('Let the phrases breathe. Hold a resting swara for two or three seconds before moving on.');
    lane.trace = tr; const lo = Math.min(...ns), hi = Math.max(...ns); lane.lo = Math.min(-3, lo - 2); lane.hi = Math.max(13, hi + 2); lane.draw(0, true);
    Store.record(o.kind, tot, { raaga: r.id, part: o.kind === 'taan' ? 'indTaan' : 'indAlaap', bpm: o.kind === 'taan' ? o.bpm * (o.jati || 1) : 0 }); if (tot >= 60) Store.count(o.kind === 'taan' ? 'indTaan' : 'indAlaap'); Store.save();
    $('#f-res', el).innerHTML = `<div class="result"><div class="big ${grade(tot)}">${tot}<small>of 100</small></div><dl>${P.map(([k, v]) => `<div><dt>${k}</dt><dd>${Math.round(v)}%</dd><i style="width:${v}%"></i></div>`).join('')}</dl><p class="sub">What I heard</p><div class="notation still">${seg.map((x, i) => `<span class="nt ${g.bad.includes(i) ? 'poor' : ''}" style="--d:${clamp((x.t1 - x.t0) / .4, 1, 4)}">${sw(x.n)}</span>`).join('')}</div>${g.hits.length ? `<p class="sub">Signature phrases found: ${g.hits.slice(0, 3).map(h => swSeq(h)).join('<i class="bar"></i>')}</p>` : ''}<ul>${[sam, ...g.tips].filter(Boolean).slice(0, 4).map(t => `<li>${t}</li>`).join('')}</ul><div class="row">${take.blob ? btn('f-hear', 'Hear my take', { ic: 'play' }) + btn('f-save', 'Keep recording') : ''}${btn('f-ref', 'Hear it on harmonium', { ic: 'play' })}${btn('f-ask', 'Ask the tutor')}</div></div>`;
    $('#f-hear', el)?.addEventListener('click', () => Sound.playBlob(take.blob)); $('#f-save', el)?.addEventListener('click', e => { saveTake(take.blob, `${o.kind === 'taan' ? 'Taan' : 'Alaap'} in ${r.name}`, tot); e.currentTarget.disabled = true; });
    $('#f-ref', el).addEventListener('click', () => Sound.play(seg.map(x => ({ n: x.n, d: Math.max(1, Math.round((x.t1 - x.t0) / .12)) })), { unit: .12 })); $('#f-ask', el).addEventListener('click', () => { App.ask = `I sang this ${o.kind} in ${r.name}: ${seqStr(ns)}. The app scored grammar ${g.score}. How can I make it more clearly ${r.name}?`; location.hash = 'tutor'; });
    o.onScore && o.onScore(tot);
  }
  $('#f-rec', el).addEventListener('click', () => on ? done() : start()); return { kill() { dead = true; if (on) halt(); lane.kill(); } };
}

/* ---- Quiz engine ---- make(i) -> {q, play?, slow?, opts:[[v,html]], ans, why, onAnswer(ok,val)} or {keys:true, ans:[notes]} */
function quiz(el, { make, n = 0, onDone, onStat }) {
  let i = 0, ok = 0, cur, lock, dead = false, tm;
  const next = () => { if (dead) return; if (n && i >= n) { el.innerHTML = `<div class="result"><div class="big ${grade(100 * ok / n)}">${Math.round(100 * ok / n)}<small>of 100</small></div><p>${ok} of ${n} right.</p></div>`; onDone && onDone(Math.round(100 * ok / n)); return; } cur = make(i); lock = false; draw(); if (cur.play) { clearTimeout(tm); tm = setTimeout(() => !dead && cur.play(), 250); } };
  const draw = () => {
    el.innerHTML = `<section class="quiz"><p class="tally">${n ? `Question ${i + 1} of ${n}` : `${ok} right of ${i}`}</p><h3>${cur.q}</h3>${cur.play ? `<div class="row">${btn('q-play', 'Play again', { ic: 'play' })}${cur.slow ? btn('q-slow', 'Slower') : ''}${cur.ref ? btn('q-ref', 'Hear Sa') : ''}</div>` : ''}${cur.keys ? `<div class="notation still" id="q-in"></div><div id="q-kb"></div><div class="row">${btn('q-del', 'Undo')}${btn('q-ok', 'Check', { cls: 'pri' })}</div>` : `<div class="opts">${cur.opts.map(([v, l], k) => `<button type="button" data-v="${esc(v)}" id="q-o${k}">${l}</button>`).join('')}</div>`}<div id="q-fb" aria-live="polite"></div></section>`;
    $('#q-play', el)?.addEventListener('click', () => cur.play()); $('#q-slow', el)?.addEventListener('click', () => cur.slow()); $('#q-ref', el)?.addEventListener('click', () => Sound.note(0, 1.4));
    if (cur.keys) { const inp = [], p = () => $('#q-in', el).innerHTML = cur.ans.map((_, k) => `<span class="nt ${k < inp.length ? '' : 'miss'}">${k < inp.length ? sw(inp[k]) : '<span class="sw">·</span>'}</span>`).join(''); p(); keyboard($('#q-kb', el), { only: cur.only, onTap: v => { if (lock || inp.length >= cur.ans.length) return; inp.push(v); p(); if (cur.ans.length === 1) done(inp); } }); $('#q-del', el).addEventListener('click', () => { if (!lock) { inp.pop(); p(); } }); $('#q-ok', el).addEventListener('click', () => inp.length ? done(inp) : toast('Enter the swaras you heard.')); }
    else $('.opts', el).addEventListener('click', e => { const b = e.target.closest('button'); if (b) done(b.dataset.v, b); });
  };
  const done = (v, b) => {
    if (lock) return; lock = true; let good; if (cur.keys) { const a = Grammar.align(cur.ans, v); good = a.score === 100; cur.ans.forEach((p, k) => Store.swara(pc(p), v[k] === p, v[k] !== undefined ? pc(v[k]) : null)); $('#q-in', el).innerHTML = a.pairs.map(p => `<span class="nt ${p.ref === p.got ? 'good' : 'poor'}">${sw(p.got)}${p.ref !== p.got ? `<small>${p.ref === null ? 'extra' : seqStr([p.ref])}</small>` : ''}</span>`).join(''); }
    else { good = String(v) === String(cur.ans); $$('.opts button', el).forEach(x => { if (x.dataset.v === String(cur.ans)) x.classList.add('good'); else if (x === b) x.classList.add('poor'); }); }
    i++; if (good) ok++; cur.onAnswer && cur.onAnswer(good, v); onStat && onStat(good); const lastQ = n && i >= n;
    $('#q-fb', el).innerHTML = `<p class="fb ${good ? 'good' : 'poor'}"><b>${good ? 'Right.' : 'Not quite.'}</b> ${cur.why || ''}</p>${btn('q-next', lastQ ? 'See result' : 'Next', { ic: 'next', cls: 'pri' })}`; $('#q-next', el).addEventListener('click', next); $('#q-next', el).focus({ preventScroll: true }); $('#q-next', el).scrollIntoView({ block: 'nearest' });
  };
  next(); return { kill() { dead = true; clearTimeout(tm); } };
}
