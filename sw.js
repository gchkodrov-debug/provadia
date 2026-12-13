/* PROVADIA PWA Service Worker (v18.0 · File 237 Master Delivery — W13, Eye #501, Globe Film, Blockchain/22-Contracts/Coin/Wallet, Nervous System) — Network-first; never caches live RPC/API reads */
const CACHE_NAME = 'provadia-shell-v18-0';
const SHELL_URLS = [
  '/favicon.ico',
  '/icons/provadia-coin-192.png',
  '/icons/provadia-coin-512.png',
  '/manifest.webmanifest',
  '/w13_social_universe.html',
  '/eye_of_eternity.html',
  '/globe_film.html',
  '/blockchain.html',
  '/contracts_22.html',
  '/coin.html',
  '/wallet.html',
  '/nervous_system.html',
  '/my_home.html',
  '/surfer.html',
  '/w15_agents.html',
  '/css/provadia_screens_v18.css',
  '/js/provadia_screens_nav_v18.mjs',
  '/lib/door_cylinder_plates_v17.json',
  '/lib/home_instruments_v16.json',
  '/lib/pilot_interactive_agents.json',
  '/models/door_cylinder/provadia_door_cylinder_polished_v17.glb',
  '/world/provadia_door_coin_31_v12.mjs',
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
