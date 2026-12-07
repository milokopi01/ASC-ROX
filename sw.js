/* Penukar Relief aSc v1.2.2 — Service Worker (luar talian untuk Hantar .roz Sahaja) */
const ARC_CACHE = 'arc-relief-v1-2-2';
const ARC_FAIL_CACHE = ['index.html', 'manifest.json', 'ikon.svg'];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(ARC_CACHE)
      .then((cache) => cache.addAll(ARC_FAIL_CACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((kunci) => Promise.all(
        kunci.filter((k) => k !== ARC_CACHE).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return; // hanya cache fail sendiri
  e.respondWith(
    caches.match(e.request).then((cache) => {
      if (cache) return cache;
      return fetch(e.request).then((res) => {
        if (res && res.status === 200) {
          const salinan = res.clone();
          caches.open(ARC_CACHE).then((c) => c.put(e.request, salinan));
        }
        return res;
      }).catch(() => caches.match('index.html'));
    })
  );
});
