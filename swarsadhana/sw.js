/* Offline copy of the whole app. tools/publish.js fills in the two lines below; a new version replaces the old one on the next opening. */
const VERSION = '4881cdf02294';
const FILES = ["./","manifest.webmanifest","css/app.css","js/app.js","js/audio.js","js/data.js","js/dsp.js","js/grammar.js","js/lessons.js","js/store.js","js/thaats.js","js/thaatviews.js","js/tonic.js","js/ui.js","js/views1.js","js/views2.js","fonts/anek-devanagari-devanagari-wght-normal.woff2","fonts/anek-devanagari-latin-wght-normal.woff2","samples/s_C3.mp3","samples/s_C4.mp3","samples/s_C5.mp3","samples/s_Gb3.mp3","samples/s_Gb4.mp3","samples/s_Gb5.mp3","samples/t_ghe1.mp3","samples/t_ghe3.mp3","samples/t_ghe7.mp3","samples/t_ghe8.mp3","samples/t_ke1.mp3","samples/t_ke3.mp3","samples/t_na.mp3","samples/t_na_o.mp3","samples/t_na_s.mp3","samples/t_re.mp3","samples/t_te1.mp3","samples/t_te2.mp3","samples/t_te_ne.mp3","samples/t_tun1.mp3","icons/icon-180.png","icons/icon-192.png","icons/icon-512.png"];
const NAME = 'swarsadhana-' + VERSION;
self.addEventListener('install', e => e.waitUntil((async () => { const c = await caches.open(NAME); await c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))); await self.skipWaiting(); })()));
/* only this app's own caches: other apps share the address */
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('swarsadhana-') && k !== NAME) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => (await (await caches.open(NAME)).match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })) || fetch(e.request))());
});
