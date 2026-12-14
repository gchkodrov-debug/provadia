/* PROVADIA PWA Service Worker (v22.1 · File 288: Comms All-On v21.1 + File 287 Light Layer + File 285 Unlocked Mint) — Network-first; never precaches heavy master GLBs/MP4s */
const CACHE_NAME = 'provadia-shell-v22-1';
const SHELL_URLS = [
  '/favicon.ico',
  '/icons/provadia-coin-192.png',
  '/icons/provadia-coin-512.png',
  '/manifest.webmanifest',
  '/js/provadia_light_layer_v22.mjs',
  '/js/provadia_room_lru_streamer_v22.mjs',
  '/assets/tiers/light_layer_manifest_v22.json',
  '/assets/tiers/poster/main_page_bg_rings.jpg',
  '/crew_room.html',
  '/rpg_comms.html',
  '/js/provadia_crew_room_ui_v21.mjs',
  '/js/provadia_rpg_text_chat_v21.mjs',
  '/js/provadia_rpg_voice_webrtc_v21.mjs',
  '/js/provadia_rpg_video_gated_v21.mjs',
  '/mint/',
  '/mint.html',
  '/js/wa03_city_bus_and_handoff.mjs',
  '/my_home.html',
  '/passport.html',
  '/tools/index.html',
  '/w13_social_universe.html',
  '/eye_of_eternity.html',
  '/globe_film.html',
  '/blockchain.html',
  '/contracts_22.html',
  '/coin.html',
  '/wallet.html',
  '/nervous_system.html',
  '/living_map.html',
  '/telegram_panel.html',
  '/support_panel.html',
  '/house_panels.html',
  '/surfer.html',
  '/w15_agents.html',
  '/css/provadia_screens_v18.css',
  '/js/provadia_screens_nav_v18.mjs',
  '/js/provadia_citizen_arrangement_v18.mjs',
  '/js/provadia_living_map_v18.mjs',
  '/js/provadia_first_hour_home_v19.mjs',
  '/js/provadia_passport_client_v19.mjs',
  '/js/solnik_live_demo_worker_v19.mjs',
  '/lib/door_cylinder_plates_v17.json',
  '/lib/home_instruments_v16.json',
  '/lib/pilot_interactive_agents.json',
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
