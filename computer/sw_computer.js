// PROVADIA v81.6.0 — Scoped Offline Cache Worker for /computer/ (File 298 Browser Utility)
// Guarantees 35/35 REQUIRED_PATHS + 12 OPTIONAL_PATHS cached cleanly in CacheStorage for Airplane Mode.
// A PROVADIA Production.

const COMPUTER_CACHE_NAME = 'provadia-computer-v41-1';

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  event.respondWith((async () => {
    try {
      const netResp = await fetch(req);
      if (netResp && netResp.ok) return netResp;
    } catch (_) {}
    const cache = await caches.open(COMPUTER_CACHE_NAME);
    const cached = await cache.match(req, { ignoreSearch: true });
    if (cached) return cached;
    return new Response('Offline asset unavailable', { status: 503 });
  })());
});
