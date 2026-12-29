/* Shell: routing, tanpura control, practice timer */
{
  const CAT = { sthir: 'pitch', sur: 'ear', alankar: 'alankar', alaap: 'alaap', taan: 'taan', taal: 'taal', melody: 'transcribe', raagaquiz: 'raaga', thaat: 'raaga', thaatquiz: 'raaga', compare: 'raaga', raaga: 'raaga', song: 'song', free: 'pitch', exam: 'theory' }, TAB = { home: 'home', sa: 'home', learn: 'learn', raaga: 'learn', compare: 'learn', thaat: 'learn', thaatquiz: 'learn', raagaquiz: 'learn', analyze: 'analyze', song: 'analyze', free: 'analyze', melody: 'analyze', profile: 'profile' };
  const view = $('#view'); let off = null, touched = Date.now();
  self.paintDrone = () => { const on = Sound.tanpuraOn, b = $('#drone'); b.setAttribute('aria-pressed', on); b.innerHTML = ic(on ? 'stop' : 'play') + '<span>Tanpura</span>'; const h = $('#h-t'); if (h) h.innerHTML = ic(on ? 'stop' : 'play') + `<span>${on ? 'Stop tanpura' : 'Play tanpura'}</span>`; if (on) strings(); };
  self.toggleDrone = () => { App.paused = false; Sound.tanpura(); paintDrone(); };
  App.go = () => {
    const h = location.hash.slice(1) || 'home', i = h.indexOf('-'), k = i < 0 ? h : h.slice(0, i), arg = i < 0 ? '' : h.slice(i + 1), f = V[k] || V.home; if (off) { try { off(); } catch (e) { console.error(e); } } off = null; Sound.silence(); view.className = 'v-' + k; const neu = document.createElement('div'); neu.className = 'page'; view.replaceChildren(neu); App.cat = CAT[k] || null; off = f(neu, arg) || null; const tab = TAB[k] || (V[k] ? 'practice' : 'home'); $$('#nav a').forEach(a => a.getAttribute('href') === '#' + tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); scrollTo(0, 0);
  };
  /* the home picture: strings swing when the loop plucks them */
  const calm = matchMedia('(prefers-reduced-motion: reduce)'); let sr = 0;
  function strings() { cancelAnimationFrame(sr); const step = () => { const p = $$('#tanpura .t-str path'); const ph = Sound.pluckPhase(); if (!p.length || ph === null || calm.matches) { p.forEach(e => e.setAttribute('d', `M62 ${e.dataset.y}L778 ${e.dataset.y}`)); return; } p.forEach((e, i) => { const y = +e.dataset.y, t = (ph - Sound.PLUCKS[i] + 5.2) % 5.2, a = 9 * Math.exp(-t * 1.5) * Math.sin(t * 70); e.setAttribute('d', `M62 ${y}Q420 ${(y + a * 2).toFixed(1)} 778 ${y}`); }); sr = requestAnimationFrame(step); }; step(); }
  /* never listen while the app is out of sight: end the take and show the screen afresh */
  document.addEventListener('visibilitychange', () => { if (document.hidden && Sound.mic.on) App.go(); });
  $('#drone').addEventListener('click', toggleDrone); $$('#nav a').forEach(a => a.insertAdjacentHTML('afterbegin', ic(a.dataset.i)));
  addEventListener('hashchange', () => { App.go(); if (Sound.tanpuraOn) strings(); }); for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => touched = Date.now(), { passive: true });
  setInterval(() => { if (document.hidden || !App.cat) return; if (Date.now() - touched < 90000 || Sound.mic.on) Store.minute(App.cat, .25); }, 15000);
  const cap = n => self.claude?.use ? claude.use(n).catch(() => null) : Promise.resolve(null); App.sample = cap('sample'); App.downloads = cap('downloads');
  /* on the web: keep an offline copy, ask the browser not to clear progress, and keep the screen on while practising */
  if (!self.AndroidApp && !self.IosApp && !self.claude && isSecureContext && location.protocol !== 'file:') {
    navigator.serviceWorker?.register('sw.js').catch(() => { }); navigator.storage?.persist?.().catch(() => { });
    let lock = null; const awake = () => { if (document.hidden || (lock && !lock.released)) return; navigator.wakeLock?.request('screen').then(l => lock = l, () => { }); }; addEventListener('pointerup', awake); document.addEventListener('visibilitychange', awake);
  }
  applySa(); paintDrone(); Store.on(w => { if (w === 'remote') { applySa(); if (['home', 'profile', 'learn', 'practice', ''].includes(location.hash.slice(1))) App.go(); } }); Store.connect(); App.go(); if (location.search === '?debug') self.Sound = Sound;
}
