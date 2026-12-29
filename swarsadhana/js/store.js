/* Progress. Saved on this device at once; also in the page's private per-person storage when it is available. */
const Store = (() => {
  const KEY = 'swarsadhana.v1', fresh = () => ({ v: 1, rev: 0, set: { sa: 'G#3', fine: 0, tuning: 'ji', inst: 'harmonium', script: 'roman', speaker: false, vol: { tanpura: .5, guide: .8, tabla: .7 }, goal: 30, name: '', setup: false, raaga: 'yaman', weights: { swara: 30, grammar: 25, rhythm: 20, structure: 15, clarity: 10 } }, days: {}, sw: {}, conf: {}, skill: {}, raaga: {}, count: {}, log: [], sup: {}, exams: {}, notes: {} });
  let s = fresh(), doc = null, timer, dirty = false; const subs = [];
  try { const j = JSON.parse(localStorage.getItem(KEY)); if (j && j.v === 1) { const f = fresh(); s = { ...f, ...j, set: { ...f.set, ...j.set } }; } } catch (e) { }
  const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  function save() { s.rev = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { } dirty = true; clearTimeout(timer); timer = setTimeout(push, 2500); subs.forEach(f => f()); }
  let busy = false;
  async function push() { if (!doc || !dirty || busy) return; busy = true; dirty = false; try { await doc.set(JSON.parse(JSON.stringify(s))); } catch (e) { dirty = true; } busy = false; if (dirty) { clearTimeout(timer); timer = setTimeout(push, 15000); } }
  /* two devices: keep the larger counters, the newer settings, and the union of the log */
  function merge(a, b) {
    const [n, o] = (a.rev || 0) >= (b.rev || 0) ? [a, b] : [b, a], f = fresh(), big = (x = {}, y = {}, k) => { const r = { ...y, ...x }; for (const i in y) if (x[i] && k(y[i]) > k(x[i])) r[i] = y[i]; return r; };
    const m = { ...f, ...o, ...n, set: { ...f.set, ...o.set, ...n.set } };
    m.days = { ...o.days }; for (const d in n.days) { const x = n.days[d], y = m.days[d]; if (!y) m.days[d] = x; else { const c = { ...y }; for (const k in x) c[k] = typeof x[k] === 'object' ? { ...y[k], ...x[k] } : Math.max(x[k] || 0, y[k] || 0); m.days[d] = c; } }
    m.sw = big(n.sw, o.sw, v => v.n); m.conf = big(n.conf, o.conf, v => v); m.skill = big(n.skill, o.skill, v => v.n); m.count = big(n.count, o.count, v => v); m.exams = big(n.exams, o.exams, v => v.score); m.notes = { ...o.notes, ...n.notes };
    m.raaga = { ...o.raaga }; for (const r in n.raaga) m.raaga[r] = big(n.raaga[r], o.raaga?.[r], v => v);
    const seen = new Set(); m.log = [...n.log, ...o.log].filter(e => !seen.has(e.t) && seen.add(e.t)).sort((x, y) => x.t - y.t).slice(-400); return m;
  }
  async function connect() {
    if (!self.claude?.use) return; try {
      const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return; const id = await user.id(); if (!id) return;
      const d = db.doc('data/users/' + id), sn = await d.get(); if (sn.metadata?.fromCache) return;
      if (sn.exists) { const r = JSON.parse(JSON.stringify(sn.data())); if (r.v === 1) { const had = s.set.setup; s = merge(s, r); s.set.setup = had || r.set.setup; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { } } }
      doc = d; dirty = s.rev > 0; subs.forEach(f => f('remote')); push();
    } catch (e) { console.warn('cloud save unavailable', e); }
  }
  addEventListener('visibilitychange', () => { if (document.hidden) push(); });
  const today = () => s.days[day()] ||= { min: 0 };
  /* skills: theory ear pitch transcribe raaga alaap taan alankar taal laya song */
  function record(skill, score, x = {}) {
    score = Math.max(0, Math.min(100, Math.round(score))); const k = s.skill[skill] ||= { m: 0, n: 0 }; k.n++; k.m += (score - k.m) * Math.max(.12, 1 / k.n);
    if (x.raaga && x.part) { const r = s.raaga[x.raaga] ||= {}; r[x.part] = Math.max(score, r[x.part] || 0); }
    s.log.push({ t: Date.now(), k: skill, s: score, ...(x.raaga && { r: x.raaga }), ...(x.bpm && { b: x.bpm }) }); if (s.log.length > 400) s.log.shift();
    const d = today(); (d.k ||= {})[skill] = (d.k[skill] || 0) + 1; save();
  }
  function swara(p, ok, said) { const w = s.sw[p] ||= { n: 0, m: .5 }; w.n++; w.m += ((ok ? 1 : 0) - w.m) * Math.max(.1, 1 / (w.n + 1)); if (!ok && said !== undefined && said !== null) { const k = p + '>' + said; s.conf[k] = (s.conf[k] || 0) + 1; } else if (ok) for (const k in s.conf) if (k.startsWith(p + '>') && s.conf[k] > 0 && Math.random() < .3) s.conf[k]--; }
  const count = (k, n = 1) => { s.count[k] = (s.count[k] || 0) + n; };
  const minute = (cat, m) => { const d = today(); d.min = (d.min || 0) + m; (d.c ||= {})[cat] = (d.c[cat] || 0) + m; save(); };
  function streak() { let n = 0; const d = new Date(); if (!(s.days[day(d)]?.min >= 1)) d.setDate(d.getDate() - 1); while (s.days[day(d)]?.min >= 1) { n++; d.setDate(d.getDate() - 1); } return n; }
  const weak = () => Object.entries(s.sw).filter(([, w]) => w.n >= 3).sort((a, b) => a[1].m - b[1].m).map(([p, w]) => ({ p: +p, m: w.m, n: w.n }));
  const reset = () => { const keep = s.set; s = fresh(); s.set = keep; save(); };
  /* recordings stay in this browser only */
  const idb = () => new Promise((ok, no) => { const r = indexedDB.open('swarsadhana', 1); r.onupgradeneeded = () => r.result.createObjectStore('takes', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const tx = async (mode, fn) => { const d = await idb(); return new Promise((ok, no) => { const t = d.transaction('takes', mode), q = fn(t.objectStore('takes')); t.oncomplete = () => ok(q.result); t.onerror = () => no(t.error); }); };
  const takes = { add: t => tx('readwrite', o => o.put(t)), all: () => tx('readonly', o => o.getAll()), del: id => tx('readwrite', o => o.delete(id)), clear: () => tx('readwrite', o => o.clear()) };
  return { get s() { return s; }, save, day, today, record, swara, count, minute, streak, weak, reset, connect, takes, on: f => subs.push(f), merge, get cloud() { return !!doc; }, load: j => { s = merge({ ...s, rev: -1 }, j); save(); } /* a backup's Sa, name and settings win over what is here */ };
})();
