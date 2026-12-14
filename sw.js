/* PROVADIA PWA Service Worker (v40.0 · SP17-011 Atomic Required Shell Staging + File 322 Three Shelf Exhibits Inside /computer)
 * - Atomically stages ALL REQUIRED_SHELL_URLS into a new versioned cache (`provadia-shell-v40-0`).
 * - If ANY SINGLE required asset fails fetch or returns !resp.ok, deletes the incomplete staged cache,
 *   REJECTS install, NEVER calls skipWaiting(), and NEVER deletes the previous working cache.
 * - OPTIONAL_SHELL_URLS are strictly non-blocking and never abort install.
 * - Never precaches heavy master GLBs/MP4s or ~75 MB ggml Whisper models.
 */
const CACHE_NAME = 'provadia-shell-v40-0';
const COMPUTER_CACHE_NAME = 'provadia-computer-v23-0';
const VOICE_PACK_CACHE_NAME = 'provadia-voicepack-v26';
const HEAVY_OPTIN_MODEL_RE = /ggml-.*\.bin$/i;
const SW_RECEIPT_URL = '/__sw_install_receipt__.json';

const REQUIRED_SHELL_URLS = [
  '/favicon.ico',
  '/icons/provadia-coin-192.png',
  '/icons/provadia-coin-512.png',
  '/manifest.webmanifest',
  '/provadia_site_config.js',
  '/provadia_api_bridge.js',
  '/provadia_signin_gate_v12.js',
  '/provadia_invest_door.js',
  '/js/solnik_offline_mind_v26.mjs',
  '/tools/index.html',
  '/tools/solnik_microtool_shared_v19.mjs',
  '/tools/contractor-bid-check.html',
  '/tools/home-care-shift-audit.html',
  '/tools/hoa-reserve-check.html',
  '/tools/childcare-ratio-check.html',
  '/tools/executor-estate-checklist.html',
  '/tools/solnik-invoice-estimator.html',
  '/tools/compliance-deadline-calc.html',
  '/tools/salt-mint-discount-calc.html',
  '/tools/job-margin-analyzer.html',
  '/tools/project-milestone-builder.html',
  '/css/provadia_screens_v18.css',
  '/js/provadia_screens_nav_v18.mjs',
  '/js/provadia_citizen_arrangement_v18.mjs',
  '/mint.html',
  '/w13_social_universe.html',
  '/w15_agents.html',
  '/contracts_22.html',
  '/coin.html',
  '/wallet.html',
  '/support_panel.html',
];

const OPTIONAL_SHELL_URLS = [
  '/ha_e01/',
  '/ha_e01/index.html',
  '/harmonic_atlas.html',
  '/crew_room.html',
  '/crew_university.html',
  '/karpathy_loop_proof.html',
  '/rpg_comms.html',
  '/js/solnik_offline_mind_v0_baseline.mjs',
  '/js/provadia_blind_council_v26.mjs',
  '/data/karpathy_loop_morning_proof_v26.json',
  '/data/blind_council_proof_v26.json',
  '/js/provadia_crew_room_ui_v21.mjs',
  '/js/provadia_rpg_text_chat_v21.mjs',
  '/js/provadia_rpg_voice_webrtc_v21.mjs',
  '/js/provadia_rpg_video_gated_v21.mjs',
  '/mint/',
  '/js/wa03_city_bus_and_handoff.mjs',
  '/my_home.html',
  '/passport.html',
  '/eye_of_eternity.html',
  '/globe_film.html',
  '/blockchain.html',
  '/explorer.html',
  '/nervous_system.html',
  '/living_map.html',
  '/telegram_panel.html',
  '/house_panels.html',
  '/surfer.html',
  '/w01_eternal_archive_world.html',
  '/w03_umbrella_galaxy_world.html',
  '/w04_living_agora_world.html',
  '/w05_chamber_of_possibilities_world.html',
  '/w06_software_factory_world.html',
  '/w07_observatory_intelligence_world.html',
  '/w08_time_machine_world.html',
  '/w09_chamber_of_trust_world.html',
  '/w10_intelligence_universe_world.html',
  '/w11_underground_mine_world.html',
  '/w12_space_worlds_world.html',
  '/w14_software_hospital_world.html',
  '/w16_web3_services_world.html',
  '/w17_idea_foundry_world.html',
  '/w18_sovereign_estates_world.html',
  '/w19_global_merchant_alliance_world.html',
  '/w20_wallet_exchange_world.html',
  '/w21_blockchain_world.html',
  '/w22_eternal_gallery_nfts_world.html',
  '/w23_eternal_builders_world.html',
  '/w24_infinite_academy_world.html',
  '/w25_eternal_spellforge_world.html',
  '/w26_vault_of_eternity_world.html',
  '/w27_crystal_dominion_world.html',
  '/w28_constellation_of_minds_world.html',
  '/w29_sovereign_shield_world.html',
  '/css/provadia_living_world_v29.css',
  '/world/provadia_living_world_shell_v29.mjs',
  '/js/provadia_living_map_v18.mjs',
  '/js/provadia_first_hour_home_v19.mjs',
  '/js/provadia_passport_client_v19.mjs',
  '/js/solnik_live_demo_worker_v19.mjs',
  '/lib/door_cylinder_plates_v17.json',
  '/lib/home_instruments_v16.json',
  '/lib/pilot_interactive_agents.json',
  '/world/provadia_door_coin_31_v12.mjs',
  '/world/aurelia_golden_capital_v10.mjs',
  '/world/solnitsata_birthplace_v10.mjs',
  '/world/holographic_screens_v11.mjs',
  '/world/my_provadia_home_v16.mjs',
  '/world/my_provadia_home_hud_v16.mjs',
  '/world/provadia_agent_hud_v15.mjs',
  '/world/provadia_surfer_recipe_player_v14.mjs',
  '/world/one_land_archipelago_v13.mjs',
  '/world/w15_live_blue_hologram_v12_2.mjs',
  '/world/ai_city_w15_v11.mjs',
];

const SHELL_URLS = [...REQUIRED_SHELL_URLS, ...OPTIONAL_SHELL_URLS];

const COMPUTER_URLS = [
  '/computer/',
  '/computer/index.html',
  '/computer/circuit_exhibit.html',
  '/computer.html',
  '/provadia_signin_gate_v12.js',
  '/css/provadia_screens_v18.css',
  '/js/provadia_screens_nav_v18.mjs',
  '/js/provadia_citizen_arrangement_v18.mjs',
  '/js/solnik_offline_mind_v26.mjs',
  '/icons/provadia-coin-512.png',
  '/icons/favicon-32.png',
  '/icons/apple-touch-icon-180.png',
  '/favicon.ico',
  '/computer/vendor/xterm.js',
  '/computer/vendor/xterm.css',
  '/computer/vendor/convnet_mit.js',
  '/computer/vendor/reinforce_rl_mit.js',
  '/computer/vendor/whisper/index.js',
  '/computer/vendor/whisper/worker.js',
  '/computer/vendor/whisper/wasm/whisper-node.js',
  '/computer/vendor/whisper/wasm/whisper-node.wasm',
  '/computer/assets/whisper/jfk_sample.wav',
  '/computer/vendor/tfjs/tf.es2017.min.js',
  '/computer/assets/mnist_cnn/model.json',
  '/computer/assets/mnist_cnn/group1-shard1of1',
  '/computer/assets/mnist_cnn/group2-shard1of1',
  '/computer/assets/mnist_cnn/group3-shard1of1',
  '/computer/assets/mnist_cnn/group4-shard1of1',
  '/computer/assets/circuits/gemma_2_2b_circuits_v322.json',
  '/computer/js/provadia_computer_vm_engine_v23.mjs',
  '/computer/js/provadia_computer_solnik_drawer_v23.mjs',
  '/computer/js/provadia_computer_exhibits_v24.mjs',
  '/computer/js/provadia_exhibit1_whisper_v322.mjs',
  '/computer/js/provadia_exhibit2_tfjs_mnist_v322.mjs',
  '/computer/js/provadia_exhibit3_circuit_graph_v322.mjs',
  '/computer/js/provadia_computer_karpathy_exhibits_v26.mjs',
  '/computer/js/provadia_llama2c_wasm_v26.mjs',
  '/computer/assets/llama2c.wasm',
  '/computer/assets/stories260K.bin',
  '/computer/assets/tok512.bin',
  '/computer/assets/micrograd_mit_reading.json',
  '/computer/assets/libv86.js',
  '/computer/assets/v86.wasm',
  '/computer/assets/seabios.bin',
  '/computer/assets/vgabios.bin',
  '/computer/assets/vmlinuz-virt',
  '/computer/assets/provadia-rootfs.cpio.gz',
];

const COMPUTER_MUTABLE_SHELL_URLS = new Set([
  '/computer/',
  '/computer/index.html',
  '/computer/circuit_exhibit.html',
  '/computer.html',
  '/provadia_signin_gate_v12.js',
  '/css/provadia_screens_v18.css',
  '/js/provadia_screens_nav_v18.mjs',
  '/js/provadia_citizen_arrangement_v18.mjs',
  '/js/solnik_offline_mind_v26.mjs',
  '/computer/js/provadia_computer_vm_engine_v23.mjs',
  '/computer/js/provadia_computer_solnik_drawer_v23.mjs',
  '/computer/js/provadia_computer_exhibits_v24.mjs',
  '/computer/js/provadia_exhibit1_whisper_v322.mjs',
  '/computer/js/provadia_exhibit2_tfjs_mnist_v322.mjs',
  '/computer/js/provadia_exhibit3_circuit_graph_v322.mjs',
  '/computer/js/provadia_computer_karpathy_exhibits_v26.mjs',
  '/computer/js/provadia_llama2c_wasm_v26.mjs',
  '/computer/assets/circuits/gemma_2_2b_circuits_v322.json',
]);

async function atomicStageShellCache() {
  // Always start from a clean staged cache for this version
  await caches.delete(CACHE_NAME).catch(() => false);
  const stagedCache = await caches.open(CACHE_NAME);
  const failedRequired = [];

  for (const url of REQUIRED_SHELL_URLS) {
    try {
      const resp = await fetch(new Request(url, { cache: 'reload' }));
      if (!resp || !resp.ok) {
        failedRequired.push({ url, status: resp ? resp.status : 0 });
        continue;
      }
      await stagedCache.put(url, resp.clone());
    } catch (err) {
      failedRequired.push({ url, error: String(err && err.message ? err.message : err) });
    }
  }

  if (failedRequired.length > 0) {
    // Atomic rollback: delete incomplete staged cache and reject install so previous SW + cache stay 100% intact
    await caches.delete(CACHE_NAME).catch(() => false);
    const failedList = failedRequired.map((f) => `${f.url}(${f.status ?? f.error ?? 'ERR'})`).join(', ');
    throw new Error(`SW_ATOMIC_INSTALL_REJECTED: ${failedRequired.length}/${REQUIRED_SHELL_URLS.length} required asset(s) failed: ${failedList}`);
  }

  // Optional shell URLs are strictly non-blocking and never abort install
  const optionalFailed = [];
  await Promise.allSettled(
    OPTIONAL_SHELL_URLS.map(async (url) => {
      try {
        const resp = await fetch(new Request(url, { cache: 'reload' }));
        if (resp && resp.ok) {
          await stagedCache.put(url, resp.clone());
        } else {
          optionalFailed.push({ url, status: resp ? resp.status : 0 });
        }
      } catch (err) {
        optionalFailed.push({ url, error: String(err && err.message ? err.message : err) });
      }
    })
  );

  const receipt = {
    cacheName: CACHE_NAME,
    installedAtUtc: new Date().toISOString(),
    atomicVerified: true,
    requiredTotal: REQUIRED_SHELL_URLS.length,
    requiredCached: REQUIRED_SHELL_URLS.length,
    requiredFailed: [],
    optionalTotal: OPTIONAL_SHELL_URLS.length,
    optionalCached: OPTIONAL_SHELL_URLS.length - optionalFailed.length,
    optionalFailed,
  };
  await stagedCache.put(
    SW_RECEIPT_URL,
    new Response(JSON.stringify(receipt), {
      status: 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    })
  );
  return receipt;
}

async function warmComputerCache() {
  const cache = await caches.open(COMPUTER_CACHE_NAME);
  await Promise.allSettled(
    COMPUTER_URLS.map(async (u) => {
      if (COMPUTER_MUTABLE_SHELL_URLS.has(u)) {
        const resp = await fetch(new Request(u, { cache: 'reload' }));
        if (resp && resp.ok) await cache.put(u, resp.clone());
        return;
      }
      const existing = await cache.match(u);
      if (!existing) {
        const resp = await fetch(new Request(u, { cache: 'reload' }));
        if (resp && resp.ok) await cache.put(u, resp.clone());
      }
    })
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      // SP17-011: Atomic required shell install MUST succeed 100% before skipWaiting() is ever called.
      await atomicStageShellCache();
      await warmComputerCache().catch(() => null);
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  const keep = new Set([CACHE_NAME, COMPUTER_CACHE_NAME, VOICE_PACK_CACHE_NAME]);
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => !keep.has(k)).map((k) => caches.delete(k)));
      await self.clients.claim();
    })()
  );
});

self.addEventListener('message', (event) => {
  if (!event.data) return;
  if (event.data.type === 'CACHE_COMPUTER_ASSETS') {
    event.waitUntil(warmComputerCache().catch(() => null));
  } else if (event.data.type === 'GET_SW_RECEIPT' && event.ports && event.ports[0]) {
    event.waitUntil(
      (async () => {
        const c = await caches.open(CACHE_NAME);
        const r = await c.match(SW_RECEIPT_URL);
        const payload = r ? await r.json().catch(() => null) : null;
        event.ports[0].postMessage({ cacheName: CACHE_NAME, receipt: payload });
      })()
    );
  }
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.pathname.startsWith('/api/') || url.hostname !== self.location.hostname || HEAVY_OPTIN_MODEL_RE.test(url.pathname)) {
    return;
  }

  const isComputerAsset =
    url.pathname === '/computer' ||
    url.pathname === '/computer/' ||
    url.pathname === '/computer.html' ||
    url.pathname.startsWith('/computer/');

  if (isComputerAsset) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(COMPUTER_CACHE_NAME);
        const cached =
          (await cache.match(event.request, { ignoreSearch: true })) ||
          ((url.pathname === '/computer' || url.pathname === '/computer/')
            ? await cache.match('/computer/index.html')
            : null);
        if (cached) return cached;
        try {
          const resp = await fetch(event.request);
          if (resp && resp.ok) {
            cache.put(event.request, resp.clone()).catch(() => null);
          }
          return resp;
        } catch (_) {
          return new Response(`Offline asset not cached: ${url.pathname}`, {
            status: 503,
            statusText: 'Service Unavailable (Offline Asset Missing)',
            headers: { 'Content-Type': 'text/plain; charset=utf-8' },
          });
        }
      })()
    );
    return;
  }

  event.respondWith(
    fetch(event.request).catch(async () => {
      const shellCache = await caches.open(CACHE_NAME);
      const hit =
        (await shellCache.match(event.request, { ignoreSearch: true })) ||
        (await caches.match(event.request, { ignoreSearch: true }));
      if (hit) return hit;
      return new Response(`Offline resource unavailable: ${url.pathname}`, {
        status: 503,
        statusText: 'Service Unavailable (Offline)',
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
    })
  );
});
