// Studio FS — service worker
// Cache solo del guscio dell'hub. Gli strumenti veri stanno su altri URL
// e hanno ciascuno il proprio service worker.
const CACHE = 'studio-fs-v1';
const ASSETS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // gestiamo solo le richieste dell'hub stesso; tutto il resto va alla rete
  if (url.origin !== location.origin || !url.pathname.includes('/studio-hub/')) return;
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request))
  );
});
