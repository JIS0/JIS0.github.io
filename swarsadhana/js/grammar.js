/* Raaga grammar: which moves a raaga allows, how strongly a phrase says its name, and generators that obey it. */
const Grammar = (() => {
  const D = typeof module !== 'undefined' ? require('./data.js') : { pc, octOf, tok, seqStr, RAAGAS, SW, SW_FULL, SW_NAME };
  const rnd = a => a[Math.floor(Math.random() * a.length)];
  const cache = {};
  /* moves: Map "fromPc:delta" for every step heard in aroh, avroh or a known phrase */
  function model(r) {
    if (cache[r.id]) return cache[r.id];
    const mv = new Map(), add = (seq, w) => { for (let i = 1; i < seq.length; i++) { const k = D.pc(seq[i - 1]) + ':' + (seq[i] - seq[i - 1]); mv.set(k, (mv.get(k) || 0) + w); } };
    add(r.up, 2); add(r.down, 2); r.ph.forEach(p => add(p, 1)); if (r.th) { add(r.runDown, 1); if (r.runUp) add(r.runUp, 1); }
    const weight = new Array(12).fill(0);
    [r.up, r.down, ...r.ph].forEach(s => s.forEach(n => weight[D.pc(n)]++));
    const sum = weight.reduce((a, b) => a + b); weight.forEach((w, i) => weight[i] = w / sum);
    weight[D.SW.indexOf(r.vadi)] *= 1.6; weight[D.SW.indexOf(r.samvadi)] *= 1.3; weight[0] *= 1.3;
    r.nyasSet.forEach(s => weight[D.SW.indexOf(s)] *= 1.15);
    const t = weight.reduce((a, b) => a + b);
    return cache[r.id] = { mv, dist: weight.map(w => w / t) };
  }
  const allowed = (r, a, b) => a === b || Math.abs(b - a) === 12 || model(r).mv.has(D.pc(a) + ':' + (b - a));
  /* longest-first search for known phrases, in any octave */
  function motifs(r, ns) {
    const hits = [], x = ns.filter((n, i) => i === 0 || n !== ns[i - 1]);
    for (const p of r.ph) for (let i = 0; i + p.length <= x.length; i++) {
      const o = x[i] - p[0]; if (o % 12) continue;
      if (p.every((n, j) => x[i + j] - n === o)) { hits.push(p); break; }
    }
    return hits.sort((a, b) => b.length - a.length);
  }
  function check(r, ns, opt = {}) {
    if (ns.length < 2) return { score: 0, tips: ['Too short to judge. Sing at least four or five clear swaras.'], bad: [], hits: [], parts: {} };
    const tips = [], bad = [];
    const outside = [...new Set(ns.map(D.pc).filter(p => !r.set.includes(p)))];
    ns.forEach((n, i) => { if (!r.set.includes(D.pc(n))) bad.push(i); });
    let ok = 0, tot = 0; const odd = [];
    for (let i = 1; i < ns.length; i++) {
      const a = ns[i - 1], b = ns[i]; if (a === b || opt.breaths?.includes(i)) continue; tot++; /* a breath starts a new phrase */
      if (allowed(r, a, b)) ok++;
      else if (Math.abs(b - a) >= 5 && r.set.includes(D.pc(a)) && r.set.includes(D.pc(b)) && (r.nyasSet.includes(D.SW[D.pc(a)]) || r.nyasSet.includes(D.SW[D.pc(b)]))) ok += .6;
      else { odd.push([a, b]); bad.push(i); }
    }
    const hits = motifs(r, ns), strong = hits.filter(h => h.length >= 3);
    const purity = 1 - ns.filter(n => !r.set.includes(D.pc(n))).length / ns.length;
    const move = tot ? ok / tot : 1;
    const covered = Math.min(1, strong.reduce((s, h) => s + h.length, 0) / Math.max(4, ns.length * .6));
    const last = D.SW[D.pc(ns[ns.length - 1])], rest = last === 'S' || r.nyasSet.includes(last) ? 1 : .4; /* Sa is home in every raaga */
    let score = 100 * (.35 * purity + .3 * move + .25 * covered + .1 * rest);
    if (purity < 1) score = Math.min(score, 70); if (purity < .8) score = Math.min(score, 45);
    if (outside.length) tips.push(`${outside.map(p => D.SW_FULL[D.SW[p]]).join(' and ')} ${outside.length > 1 ? 'are' : 'is'} not used in ${r.name}.`);
    if (odd.length) {
      const [a, b] = odd[0], up = b > a, line = up ? r.up : r.down;
      const next = line.map(D.pc).indexOf(D.pc(a)) >= 0 ? line[line.map(D.pc).indexOf(D.pc(a)) + 1] : undefined;
      tips.push(`${D.SW_NAME[D.SW[D.pc(a)]]} going ${up ? 'up' : 'down'} to ${D.SW_NAME[D.SW[D.pc(b)]]} is not a usual move in ${r.name}.` + (next !== undefined ? ` From ${D.SW_NAME[D.SW[D.pc(a)]]}, try ${D.SW_NAME[D.SW[D.pc(next)]]} instead.` : ''));
    }
    if (!strong.length && purity === 1) tips.push(`The swaras are allowed, but the movement does not say ${r.name} strongly yet. Work in a signature phrase such as ${D.seqStr(r.ph[0])} or ${D.seqStr(r.ph[1])}.`);
    if (rest < 1) tips.push(`Finish on a resting swara: ${r.nyasSet.map(s => D.SW_NAME[s]).join(', ')}.`);
    if (!ns.some(n => D.SW[D.pc(n)] === r.vadi)) tips.push(`The vadi, ${D.SW_NAME[r.vadi]}, never appears. Give it a long, settled moment.`);
    if (opt.start !== undefined && D.pc(ns[0]) !== D.pc(opt.start)) { tips.push(`The task asked you to begin on ${D.SW_NAME[D.SW[D.pc(opt.start)]]}.`); score -= 8; }
    if (opt.end !== undefined && D.pc(ns[ns.length - 1]) !== D.pc(opt.end)) { tips.push(`The task asked you to resolve on ${D.SW_NAME[D.SW[D.pc(opt.end)]]}.`); score -= 8; }
    if (!tips.length) tips.push(hits.length ? `Clearly ${r.name}: I heard ${D.seqStr(strong[0] || hits[0])}. Next time, hold the vadi ${D.SW_NAME[r.vadi]} a little longer.` : 'Well formed.');
    return { score: Math.round(Math.max(0, score)), tips, bad, hits: strong, parts: { purity, move, covered, rest } };
  }
  /* ladder of raaga swaras across three octaves for each direction */
  const ladder = (r, dir) => { const base = [...new Set((dir > 0 ? r.runUp || r.up : r.runDown).map(D.pc))]; const o = []; for (let k = -12; k <= 12; k += 12) base.forEach(p => o.push(p + k)); return o.sort((a, b) => a - b); };
  const LO = -5, HI = 16;
  /* raagas from lessons.js move in the order of their own aroh and avroh, so a winding raaga stays winding */
  const succ = (r, dir, cur) => {
    if (!r.th) return undefined; const L = dir > 0 ? r.runUp || r.up : r.runDown, at = [];
    for (let i = 0; i < L.length - 1; i++) if (D.pc(L[i]) === D.pc(cur) && L[i + 1] !== L[i]) at.push(L[i + 1] - L[i]);
    return at.length ? cur + rnd(at) : undefined;
  };
  function walk(r, start, len, shape) {
    const ns = [start]; let dir = shape === 'avroh' ? -1 : 1, run = 0;
    const seed = r.ph.filter(p => p.length >= 3);
    while (ns.length < len) {
      const cur = ns[ns.length - 1];
      const lad = ladder(r, dir); let next = succ(r, dir, cur); if (next === undefined || next > HI || next < LO) next = dir > 0 ? lad.find(n => n > cur) : [...lad].reverse().find(n => n < cur);
      if (next === undefined || next > HI || next < LO) { dir = -dir; run = 0; if (++walk.guard > 400) return null; continue; }
      if (shape !== 'sapat' && Math.random() < .35) {
        const fits = seed.map(p => p.map(n => n + 12 * D.octOf(cur) - 12 * D.octOf(p[0]))).filter(p => p[0] === cur && p.every(n => n >= LO && n <= HI) && ns.length + p.length - 1 <= len);
        if (fits.length) { const p = rnd(fits); ns.push(...p.slice(1)); dir = p[p.length - 1] > p[p.length - 2] ? 1 : -1; run = 0; continue; }
      }
      ns.push(next); run++;
      const turn = { sapat: run > 6 ? .5 : run > 3 ? .15 : 0, aroh: dir > 0 ? .12 : .6, avroh: dir < 0 ? .12 : .6, vakra: run > 1 ? .5 : .15, mixed: run > 2 ? .35 : .08 }[shape] ?? .3;
      if (Math.random() < turn) { dir = -dir; run = 0; }
    }
    return ns;
  }
  /* Build many candidates, keep only those that obey the raaga, return the most characteristic */
  function taan(r, { type = 'mixed', count = 16, start, end } = {}) {
    let best = null;
    if (start === undefined) start = rnd(r.up.slice(0, 4)); /* first swara stays fixed; the shape varies */ if (end === undefined) end = 0;
    const loose = type === 'palta' || type === 'merukhand';
    for (let t = 0; t < 1500 && !(t > 150 && best && (loose || !best.check.bad.length)); t++) {
      walk.guard = 0; let ns;
      /* the last few swaras are a straight run home, so the taan always lands on its target */
      const home = r.th && end === 0 ? r.runDown.filter(n => n >= 0) : r.th && end === 12 ? (r.runUp || r.up).filter(n => n <= 12) : end >= 12 ? ladder(r, 1).filter(n => n <= end) : ladder(r, -1).filter(n => n >= end).reverse(), k0 = Math.min(2 + t % 5, count >> 1), tail = home.slice(-k0), full = count; count -= tail.length;
      try {
      if (type === 'palta' || type === 'merukhand') {
        /* climb cell by cell, turn, and come down with the cell mirrored, until the count is full */
        const L1 = ladder(r, 1).filter(n => n >= LO && n <= HI), L2 = ladder(r, -1).filter(n => n >= LO && n <= HI); ns = [];
        const cells = type === 'palta' ? [rnd([[0, 1, 2], [0, 1, 2, 1], [0, 1, 0, 1, 2], [0, 1, 2, 3], [0, 2, 1]])] : Array.from({ length: 4 }, () => [0, 1, 2, 3].sort(() => Math.random() - .5));
        let i = Math.max(0, L1.indexOf(start)), dir = 1, k = 0; const top = Math.ceil(count * (.35 + Math.random() * .3));
        while (ns.length < count && k < 200) {
          const cell = cells[k++ % cells.length], lad = dir > 0 ? L1 : L2, c = cell.map(o => lad[i + dir * o]);
          if (c.some(n => n === undefined)) { const cur = ns.length ? ns[ns.length - 1] : 0; dir = -dir; const l = dir > 0 ? L1 : L2; i = l.reduce((b, n, j) => Math.abs(n - cur) < Math.abs(l[b] - cur) ? j : b, 0); continue; }
          ns.push(...c); i += dir;
          if (dir > 0 && ns.length >= top) { const cur = ns[ns.length - 1]; dir = -1; i = L2.reduce((b, n, j) => Math.abs(n - cur) < Math.abs(L2[b] - cur) ? j : b, 0); }
        }
        if (ns.length < count) continue; ns = ns.slice(0, count);
      } else ns = walk(r, start, count, type === 'gamak' ? 'sapat' : type);
      if (!ns) continue;
      ns.push(...tail); if (ns[ns.length - 1] !== end) continue;
      } finally { count = full; }
      const c = check(r, ns), miss = 0, rep = new Set(ns).size;
      const v = c.score - miss * 9 + Math.min(rep, 8) - (type === 'palta' || type === 'merukhand' ? 0 : c.bad.length * 12) - (r.th ? 12 * ns.filter((n, i) => i && Math.abs(n - ns[i - 1]) > 7).length : 0); /* no wide jumps */
      if (!best || v > best.v) best = { v, ns, check: c };
    }
    return best;
  }
  /* A guided alaap: 2 to 4 known phrases, joined by legal moves, with a long rest after each */
  function alaap(r, parts = 2, end = 0) {
    let best = null;
    for (let t = 0; t < 120; t++) {
      const seq = []; let cur = null;
      for (let k = 0; k < parts; k++) {
        const opts = r.ph.filter(p => p.length >= 3 && p.length <= 6 && (cur === null || p[0] === cur || allowed(r, cur, p[0]))); if (!opts.length) break;
        const p = rnd(opts); (p[0] === cur ? p.slice(1) : p).forEach((n, i, a) => seq.push({ n, d: i === a.length - 1 ? 3 : 1 })); cur = p[p.length - 1];
      }
      const c = check(r, seq.map(x => x.n)), v = c.score - Math.abs(cur - end) * 6 - c.bad.length * 15 + Math.random() * 6;
      if (!best || v > best.v) best = { v, seq, check: c };
    }
    return best.seq;
  }
  const phrase = (r, len) => { const f = r.ph.filter(p => p.length >= Math.min(len, 6) - 1); return rnd(f.length ? f : r.ph); };
  /* Which raaga does this sound like? 12-bin swara weights (Bhattacharyya) plus phrase evidence */
  function rank(hist, ns) {
    const s = hist.reduce((a, b) => a + b) || 1;
    return D.RAAGAS.map(r => {
      const m = model(r); let b = 0, out = 0;
      for (let i = 0; i < 12; i++) { b += Math.sqrt(hist[i] / s * m.dist[i]); if (!r.set.includes(i)) out += hist[i] / s; }
      let mv = 0, tot = 0; for (let i = 1; i < ns.length; i++) if (ns[i] !== ns[i - 1]) { tot++; if (allowed(r, ns[i - 1], ns[i])) mv++; }
      const ph = motifs(r, ns).filter(h => h.length >= 3).length;
      return { r, score: .6 * b + .25 * (tot ? mv / tot : 0) + .15 * Math.min(1, ph / 3) - .5 * out, phrases: ph, outside: out };
    }).sort((a, b) => b.score - a.score);
  }
  /* Alankar cell laid along the raaga or thaat ladder, up and back down */
  function alankar(r, cell, straight) {
    const up = straight ? straight : [...new Set(r.up.filter(n => n >= 0 && n <= 12))].sort((a, b) => a - b);
    const dn = straight ? straight : [...new Set(r.down.filter(n => n >= 0 && n <= 12))].sort((a, b) => a - b);
    const max = Math.max(...cell), out = [];
    for (let i = 0; i + max < up.length; i++) out.push(cell.map(c => up[i + c]));
    const turn = out.length;
    for (let i = dn.length - 1; i - max >= 0; i--) out.push(cell.map(c => dn[i - c]));
    return { cells: out, turn };
  }
  /* edit distance with alignment, for transcription answers */
  function align(ref, got) {
    const n = ref.length, m = got.length, d = Array.from({ length: n + 1 }, (_, i) => [i]); for (let j = 0; j <= m; j++) d[0][j] = j;
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) d[i][j] = Math.min(d[i - 1][j - 1] + (ref[i - 1] === got[j - 1] ? 0 : 1), d[i - 1][j] + 1, d[i][j - 1] + 1);
    const out = []; let i = n, j = m;
    while (i || j) {
      if (i && j && d[i][j] === d[i - 1][j - 1] + (ref[i - 1] === got[j - 1] ? 0 : 1)) { out.unshift({ ref: ref[--i], got: got[--j] }); }
      else if (i && d[i][j] === d[i - 1][j] + 1) out.unshift({ ref: ref[--i], got: null });
      else out.unshift({ ref: null, got: got[--j] });
    }
    return { pairs: out, score: Math.round(100 * Math.max(0, 1 - d[n][m] / Math.max(1, n))) };
  }
  return { model, allowed, motifs, check, taan, alaap, phrase, rank, alankar, align, rnd };
})();
if (typeof module !== 'undefined') module.exports = Grammar;
