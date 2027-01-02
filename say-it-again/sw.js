/* Offline copy of the whole app. tools/publish.js fills in the two lines below; a new version replaces the old one on the next opening. */
const VERSION = 'dfcc310899ff';
const FILES = ["./","manifest.webmanifest","css/app.css","js/app.js","js/checker.js","js/data.js","js/help.js","js/learn.js","js/play.js","js/recorder.js","js/scenes.js","js/store.js","fonts/anek-devanagari-latin-wght-normal.woff2","icons/icon-180.png","icons/icon-192.png","icons/icon-512.png"];
const NAME = 'say-it-again-' + VERSION;
self.addEventListener('install', e => e.waitUntil((async () => { const c = await caches.open(NAME); await c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))); await self.skipWaiting(); })()));
/* only this app's own caches: other apps share the address */
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('say-it-again-') && k !== NAME) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => (await (await caches.open(NAME)).match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })) || fetch(e.request))());
});
