// PROVADIA v82.0.0 — Software #337 (SW-337) Offline Studio Service Worker
// 100% client-side zero-upload architecture; caches core studio shell, shaders, codecs, and fonts for offline reload.
// A PROVADIA Production.

const CACHE_NAME = 'provadia-studio-337-v82';
const PRECACHE_ASSETS = [
  '/studio/',
  '/studio/index.html',
  '/studio/embed.html',
  '/studio/manifest.webmanifest',
  '/studio/css/studio.css',
  '/studio/js/webgl2_compositor.mjs',
  '/studio/js/psd_codecs.mjs',
  '/studio/js/vector_pdf_engine.mjs',
  '/studio/js/tools_24_and_ai.mjs',
  '/studio/js/bridge_3d_glb.mjs',
  '/studio/js/raw_worker.js',
  '/studio/js/studio_app.mjs',
  '/studio/vendor/ag-psd.mjs',
  '/studio/vendor/raster-codecs.mjs',
  '/studio/vendor/jsquash-codecs.mjs',
  '/studio/vendor/pdf-lib.mjs',
  '/studio/vendor/pdfjs.mjs',
  '/studio/vendor/pdf.worker.mjs',
  '/studio/vendor/opentype.mjs',
  '/studio/vendor/fonts/LiberationSans-Regular.ttf',
  '/studio/vendor/fonts/LiberationSans-Bold.ttf',
  '/studio/vendor/wasm/webp_enc.wasm',
  '/studio/vendor/wasm/webp_dec.wasm',
  '/studio/vendor/wasm/mozjpeg_enc.wasm',
  '/studio/vendor/wasm/mozjpeg_dec.wasm'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      for (const url of PRECACHE_ASSETS) {
        try {
          const resp = await fetch(url, { cache: 'no-cache' });
          if (resp && resp.ok) await cache.put(url, resp);
        } catch (_) {}
      }
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin !== self.location.origin) return;
  if (u.pathname.startsWith('/api/')) return;

  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const normalizedPath = u.pathname === '/studio' ? '/studio/' : u.pathname;
      const cached = await cache.match(normalizedPath, { ignoreSearch: true })
        || (normalizedPath === '/studio/' ? await cache.match('/studio/index.html') : null);
      if (cached) {
        fetch(req).then((fresh) => {
          if (fresh && fresh.ok) cache.put(normalizedPath, fresh.clone());
        }).catch(() => {});
        return cached;
      }
      try {
        const netResp = await fetch(req);
        if (netResp && netResp.ok && (u.pathname.startsWith('/studio/') || u.pathname.startsWith('/three/') || u.pathname.startsWith('/assets/'))) {
          cache.put(normalizedPath, netResp.clone());
        }
        return netResp;
      } catch (_) {
        if (req.mode === 'navigate') {
          const fallback = await cache.match('/studio/index.html') || await cache.match('/studio/');
          if (fallback) return fallback;
        }
        return new Response('Offline cache miss', { status: 503, statusText: 'Offline' });
      }
    })
  );
});
