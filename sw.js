/* PROVADIA PWA Service Worker (v16.0 · File 224/225 MY PROVADIA Home + File 218 Agents + Four Doors) — Network-first; never caches live RPC/API reads */
const CACHE_NAME = 'provadia-shell-v16-0';
const SHELL_URLS = [
  '/favicon.ico',
  '/icons/provadia-coin-192.png',
  '/icons/provadia-coin-512.png',
  '/manifest.webmanifest',
  '/my_home.html',
  '/surfer.html',
  '/w15_agents.html',
  '/lib/home_instruments_v16.json',
  '/lib/pilot_interactive_agents.json',
  '/world/my_provadia_home_v16.mjs',
  '/world/my_provadia_home_hud_v16.mjs',
  '/world/provadia_agent_hud_v15.mjs',
  '/world/provadia_surfer_recipe_player_v14.mjs',
  '/world/one_land_archipelago_v13.mjs',
  '/world/w15_live_blue_hologram_v12_2.mjs',
  '/world/ai_city_w15_v11.mjs',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(SHELL_URLS)).catch(() => null));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.pathname.startsWith('/api/') || url.hostname !== self.location.hostname) {
    return;
  }
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});
