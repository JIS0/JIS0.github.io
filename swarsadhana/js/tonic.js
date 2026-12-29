/* Find Sa in a recording: try all twelve keys (with fine tuning), weigh how well some raaga fits, plus how strongly Sa and Pa/ma ring in the bass. */
const Tonic = (() => {
  const G = typeof module !== 'undefined' ? require('./grammar.js') : Grammar, S = typeof module !== 'undefined' ? require('./dsp.js') : DSP;
  const ET = Array.from({ length: 12 }, (_, i) => i * 100);
  function histAt(fine, shift) { const h = new Array(12).fill(0); fine.forEach((v, i) => { const c = (i * 10 + 5 - shift + 2400 + 50) % 1200; h[Math.floor(c / 100)] += v; }); return h; }
  function forSa(res, shift) {
    const hist = histAt(res.fine, shift), bass = histAt(res.bass, shift), bs = bass.reduce((a, b) => a + b) || 1, hs = hist.reduce((a, b) => a + b) || 1;
    const tr = res.track.map(p => ({ t: p.t, c: p.c === null ? null : p.c - shift })), notes = S.segment(tr, ET, .09);
    /* phrase ends: the last swara before a silence tends to be Sa or another resting swara */
    let end = 0, ends = 0; notes.forEach((n, i) => { if (i === notes.length - 1 || notes[i + 1].t0 - n.t1 > .35 || n.t1 - n.t0 > .8) { ends++; if (((n.n % 12) + 12) % 12 === 0) end++; } });
    const rank = G.rank(hist, notes.map(n => n.n));
    const v = rank[0].score + .5 * bass[0] / bs + .2 * Math.max(bass[7], bass[5]) / bs + .25 * hist[0] / hs + .2 * (ends ? end / ends : 0);
    return { shift, hz: 55 * 2 ** (shift / 1200), hist, notes, rank, v };
  }
  function candidates(res) {
    /* tuning offset of the whole recording */
    let off = 0, bv = -1; for (let o = -50; o < 50; o += 10) { let s = 0; res.fine.forEach((v, i) => { const d = Math.abs((((i * 10 + 5 - o) % 100) + 100 + 50) % 100 - 50); s += v * (50 - d); }); if (s > bv) { bv = s; off = o; } }
    /* place Sa so the tune's middle sits in madhya saptak */
    const med = S.median(res.track.filter(p => p.c !== null).map(p => p.c)) || 1200;
    return Array.from({ length: 12 }, (_, k) => { let sh = k * 100 + off; while (med - sh > 1150) sh += 1200; while (med - sh < -50) sh -= 1200; return forSa(res, sh); }).sort((a, b) => b.v - a.v);
  }
  return { candidates, forSa };
})();
if (typeof module !== 'undefined') module.exports = Tonic;
