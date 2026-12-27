// PROVADIA Sovereign Terminal v3.8.0 — W3C Service Worker (Network-First Live OTA + Offline Workstation Cache)
// Zero CJK, Zero Custody, PAPER_REAL_CHAIN. A PROVADIA Production.

const CACHE_NAME = 'provadia-sovereign-terminal-v3.8.0';
const SHELL_ASSETS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/vendor/lightweight-charts/lightweight-charts.standalone.production.js',
  '/icons/provadia-coin-180.png',
  '/icons/provadia-coin-192.png',
  '/icons/provadia-coin-512.png',
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL_ASSETS))
      .catch(() => {})
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.map((k) => {
            if (k !== CACHE_NAME && k.startsWith('provadia-sovereign-terminal-')) {
              return caches.delete(k);
            }
            return Promise.resolve();
          })
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Never intercept SSE streams or cross-origin TradingView/RPC streams
  if (
    url.pathname.includes('/stream') ||
    req.headers.get('accept') === 'text/event-stream' ||
    (url.origin !== self.location.origin && !url.hostname.endsWith('provadiacoin.com'))
  ) {
    return;
  }

  // Network-first so automatic OTA live UI & real-time API updates always appear immediately without reinstalling,
  // falling back cleanly to cached v3.8.0 shell when offline.
  event.respondWith(
    fetch(req)
      .then((resp) => {
        if (resp && resp.status === 200 && url.origin === self.location.origin) {
          const clone = resp.clone();
          caches
            .open(CACHE_NAME)
            .then((cache) => cache.put(req, clone))
            .catch(() => {});
        }
        return resp;
      })
      .catch(() =>
        caches.match(req).then((hit) => {
          if (hit) return hit;
          if (req.mode === 'navigate') {
            return caches.match('/index.html') || caches.match('/');
          }
          return Response.error();
        })
      )
  );
});
