/* Thaat screens: overview with search, one page per thaat, and the quiz */
{
  const strip = (set, was) => `<div class="tstrip" aria-hidden="true">${SW.map((_, n) => `<span class="${set.includes(n) ? (was && !was.includes(n) ? 'in uniq' : 'in') : ''}">${set.includes(n) ? sw(n) : ''}</span>`).join('')}</div>`;
  const BIL = [0, 2, 4, 5, 7, 9, 11], names = ns => ns.map(n => SW_FULL[SW[n]].toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' and $1');
  const change = t => t.changed.length ? names(t.changed).replace(/^./, c => c.toUpperCase()) : 'All shuddha';
  const pairV = s => { const [a, b] = s.split(' '); return `${sw(SW.indexOf(a))} and ${sw(SW.indexOf(b))}`; };
  /* thaats that differ in exactly one swara */
  const near = t => THAATS.filter(o => o !== t && o.set.filter((n, i) => n !== t.set[i]).length === 1).map(o => { const i = o.set.findIndex((n, k) => n !== t.set[k]); return [o, t.set[i], o.set[i]]; });
  /* spellings differ from book to book: Poorvi, Purvi; Bhoopali, Bhupali; Jaijaiwanti, Jayjayvanti */
  const key = s => s.toLowerCase().replace(/[^a-z\u0900-\u097f]/g, '').replace(/ee|y/g, 'i').replace(/oo/g, 'u').replace(/w/g, 'v').replace(/sh/g, 's').replace(/([bcdgjkpt])h/g, '$1').replace(/(.)\1+/g, '$1');
  const home = r => r.th === 'outside' ? 'Outside the ten' : thaatOf(r.th).name + ' thaat';
  const SRC = '<p class="fine">Raagas were compared across Tanarang and SwarGanga, two published raaga references. Books and gharanas differ, so your teacher’s version always wins.</p>';

  const lessons = t => { const n = t.raagas.filter(r => r.full).length; return n ? `, ${n} with ${n > 1 ? 'lessons' : 'a lesson'}` : ''; };
  const rows = (rs, t) => `<div class="rgs">${[...rs].sort((a, b) => !!b.full - !!a.full).map(r => { const odd = t ? r.set.filter(n => !t.set.includes(n)) : []; return `<details id="rg-${r.id}"><summary><span><b>${r.name}</b> <span lang="hi">${r.dev}</span>${r.full ? `<em>12-step lesson${mastery(r.id).lv ? ', level ' + mastery(r.id).lv : ''}</em>` : ''}</span><small>${r.full ? (/\d.*$/.exec(r.time) || r.time.split(/[,;] /))[0] : r.time}</small></summary>
    <p>${r.tip}</p><dl class="facts slim">${[['Aroh', swStr(r.aroh)], ['Avroh', swStr(r.avroh)], ['Vadi, samvadi', pairV(r.vadi + ' ' + r.samvadi) + (r.v2 ? ` <small>(some say ${pairV(r.v2)})</small>` : '')], ['Left out', r.left], ['Time', r.time], ...(odd.length ? [['Beyond the thaat', `Also uses ${names(odd)}`]] : []), ...(r.alt ? [['Opinions differ', r.alt]] : [])].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    <div class="row"><button type="button" class="btn" data-play="${r.id}">${ic('play')}<span>Listen</span></button>${r.full ? `<a class="btn pri" href="#raaga-${r.id}">Learn it in 12 steps</a>` : ''}</div></details>`; }).join('')}</div>`;
  /* one Listen button sounds at a time */
  const listen = el => { let now = null; const idle = () => { if (now) { now.innerHTML = ic('play') + '<span>Listen</span>'; now = null; } }; el.addEventListener('click', e => { const b = e.target.closest('[data-play]'); if (!b) return; const same = b === now; Sound.stopMelody(); idle(); if (same) return; now = b; b.innerHTML = ic('stop') + '<span>Stop</span>'; const r = THAATS.all.find(x => x.id === b.dataset.play); Sound.play([...parseSeq(r.aroh), { n: null, d: 1 }, ...parseSeq(r.avroh)], { unit: .5, onEnd: idle }); }); return idle; };

  function overview(el) {
    el.innerHTML = `<header class="top solo"><div><h1>The ten thaats</h1><p>The families that raagas are sorted into</p></div></header>` + `<p class="lead">A thaat is a set of seven swaras, one of each kind, from Sa up to Ni. A raaga picks its swaras from a thaat and gives them life: which to stress, which to skip, how to climb and how to come home.</p>
      <label class="field" for="th-f"><span>Find a raaga</span><input type="search" id="th-f" placeholder="Hameer, Lalit, Megh …" autocomplete="off" autocapitalize="off" spellcheck="false"></label><div id="th-r" aria-live="polite"></div>
      <div class="mods" id="th-l">${THAATS.map(t => `<a href="#thaat-${t.id}"><h3>${t.name} <span lang="hi">${t.dev}</span></h3>${strip(t.set, BIL)}<p>${change(t)}. ${t.raagas.length} raagas${lessons(t)}.</p></a>`).join('')}<a href="#thaat-outside"><h3>Outside the ten</h3><p>${THAATS.outside.length} raagas whose swaras match no thaat.</p></a></div>
      <h2>Test yourself</h2><div class="links"><a href="#thaatquiz">Thaat quiz</a><a href="#raagaquiz">Identify the raaga by ear</a><a href="#compare">Compare two raagas</a><a href="#alankar">50 alankars</a></div>
      <h2>How a thaat differs from a raaga</h2><ul class="rules"><li>A thaat always has seven swaras. A raaga usually has five, six or seven.</li><li>A thaat never holds two forms of one swara, such as komal ga and shuddha Ga. A raaga may use both.</li><li>A thaat is only a ladder going up. A raaga has its own aroh and avroh.</li><li>A thaat has no mood, hour or main swara. A raaga has all three.</li><li>A thaat is not performed. We sing it only to learn its swaras.</li></ul>
      <h2>One swara at a time</h2><p>Learn them as a chain. Each step changes a single swara.</p>${chain()}
      <h2>Where this comes from</h2><p>V. N. Bhatkhande (1860–1936) chose these ten in the early 1900s, modelling them on the 72 melakartas of Carnatic music. Each is named after a well-known raaga in it, its janak raaga. Ten boxes cannot hold every raaga neatly, so some fit loosely and teachers place a few differently. Those are marked.</p>
      <p><a href="https://youtu.be/CfK4i1-fZG8" target="_blank" rel="noopener">Watch all ten sung slowly (Riyaz TV, in Hindi)</a></p>${SRC}`;
    const f = $('#th-f'); f.addEventListener('input', () => { const q = key(f.value), hit = q ? THAATS.all.filter(r => key(r.name).includes(q) || r.dev.includes(f.value.trim())).sort((a, b) => key(b.name).startsWith(q) - key(a.name).startsWith(q)) : []; $('#th-l').hidden = !!q; $('#th-r').innerHTML = !q ? '' : hit.length ? `<div class="hits">${hit.map(r => `<a href="#thaat-${r.th}:${r.id}"><b>${r.name}</b><span>${home(r)}</span></a>`).join('')}</div>` : '<p class="hint">Not in the list yet. Try another spelling.</p>'; });
  }
  function chain() {
    const line = ids => '<ol class="chain">' + ids.map((id, i) => { const t = thaatOf(id); if (!i) return `<li><a href="#thaat-${id}">${t.name}</a><span>${id === 'bilawal' ? 'all shuddha' : 'start again here'}</span></li>`; const p = thaatOf(ids[i - 1]), k = t.set.findIndex((n, j) => n !== p.set[j]); return `<li><a href="#thaat-${id}">${t.name}</a><span>${sw(p.set[k])} becomes ${sw(t.set[k])}</span></li>`; }).join('') + '</ol>';
    return line(['bilawal', 'khamaj', 'kafi', 'asavari', 'bhairavi']) + line(['bilawal', 'kalyan', 'marwa', 'poorvi', 'todi']) + '<p>Bhairav is one step from Poorvi: ' + `${sw(6)} becomes ${sw(5)}.</p>`;
  }

  V.learn = overview;
  V.thaat = (el, arg) => {
    const [id, open] = arg.split(':'), t = thaatOf(id); let kid; if (!t && id !== 'outside') { overview(el); return; }
    if (t) {
      const up = [...t.set, 12], notes = [...up.map(n => ({ n, d: n === 12 ? 2 : 1 })), ...[...up].reverse().map(n => ({ n, d: n === 0 ? 2 : 1 }))];
      el.innerHTML = head(`${t.name} <span lang="hi">${t.dev}</span>`, 'Thaat', 'learn') + `<p class="lead">${t.about}</p>${strip(t.set, BIL)}<div id="th-c"></div><p class="hint">Sing it slowly and hold each swara, to learn the sound of the thaat.</p>
        <dl class="facts">${[['Changed swaras', change(t)], ['Named after', t.janak], ['In Western music', t.west ? 'Same steps as ' + t.west : 'No common scale matches it'], ['In Carnatic music', t.carnatic], ['One swara away', near(t).map(([o, a, b]) => `<span class="nw"><a href="#thaat-${o.id}">${o.name}</a> (${sw(a)} to ${sw(b)})</span>`).join(', ')]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
        <h2>${t.raagas.length} raagas in ${t.name} thaat</h2><p class="hint">Tap a raaga to open it.</p>${rows(t.raagas, t)}${SRC}`;
      kid = coach($('#th-c'), { key: 'thaat-' + id, title: t.name + ' thaat', notes, bpm: 60, skill: 'pitch' });
    } else el.innerHTML = head('Outside the ten', 'Raagas whose swaras match no thaat', 'learn') + `<p class="lead">Ten thaats cover most raagas, but not all. These four mix komal and shuddha swaras in ways none of the ten do. Many came from Carnatic music, which has 72 parent scales.</p>${rows(THAATS.outside)}${SRC}`;
    listen(el); if (open) requestAnimationFrame(() => { const d = $('#rg-' + open, el); if (d) { d.open = true; d.scrollIntoView({ block: 'start' }); } }); return () => kid?.kill();
  };

  /* raagas that sit clearly in one thaat: every swara inside it, and no note that teachers differ */
  const clear = THAATS.flatMap(t => t.raagas.filter(r => !r.alt && r.set.every(n => t.set.includes(n)) && t.changed.every(n => r.set.includes(n)) && THAATS.filter(o => r.set.every(n => o.set.includes(n))).length === 1).map(r => [r, t]));
  const others = (t, n = 3) => { const c = near(t).map(x => x[0]); return shuffle([...new Set([...shuffle(c).slice(0, 2), ...shuffle(THAATS.filter(o => o !== t))])]).filter((o, i, a) => a.indexOf(o) === i).slice(0, n); };
  const opts = (t, f) => shuffle([t, ...others(t)]).map(o => [o.id, f(o)]);
  const KIND = [
    () => { const t = rnd(THAATS), up = [...t.set, 12]; const mel = u => () => Sound.play([...up.map(n => ({ n, d: n === 12 ? 2 : 1 })), ...[...up].reverse().map(n => ({ n, d: n === 0 ? 2 : 1 }))], { unit: u }); return { q: 'Which thaat is this?', play: mel(.5), slow: mel(.85), ref: 1, opts: opts(t, o => o.name), ans: t.id, why: `${t.name}: ${swSeq(t.set)}` }; },
    () => { const t = rnd(THAATS.slice(1)); return { q: `Which thaat has ${names(t.changed)}, with every other swara shuddha?`, opts: opts(t, o => o.name), ans: t.id, why: `${t.name}: ${swSeq(t.set)}` }; },
    () => { const t = rnd(THAATS); return { q: `Which are the swaras of ${t.name} thaat?`, opts: opts(t, o => swSeq(o.set)), ans: t.id, why: t.about }; },
    () => { const [r, t] = rnd(clear); return { q: `Raaga ${r.name} belongs to which thaat?`, opts: opts(t, o => o.name), ans: t.id, why: `${r.name} uses ${swSeq(r.set)}.` }; },
    () => { const t = rnd(THAATS), [o, a, b] = rnd(near(t)); return { q: `Start from ${t.name} and change ${SW_FULL[SW[a]].toLowerCase()} to ${SW_FULL[SW[b]].toLowerCase()}. Which thaat do you reach?`, opts: opts(o, x => x.name), ans: o.id, why: `${o.name}: ${swSeq(o.set)}` }; }
  ];
  V.thaatquiz = el => { el.innerHTML = head('Thaat quiz', 'Ten questions: some by ear, some from memory', 'learn') + '<div id="q"></div>'; const run = () => quiz($('#q'), { n: 10, make: i => KIND[i % KIND.length](), onDone: s => Store.record('theory', s) }); const kid = run(); return () => kid?.kill(); };
  App.thaatTest = { KIND, near, clear, key };
}
