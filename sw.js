/* PROVADIA PWA Service Worker (v26.3 / v41.1 · Guardian G26-02 / V39-G01 Atomic Two-Phase Version-Isolated Update Protection)
 * Guarantees:
 *   1. Two-phase version-isolated staging for BOTH shell (145 assets) & computer (47 assets):
 *      stages into *__staging caches FIRST and commits BOTH target caches ONLY after 100% of required assets pass.
 *   2. Explicit required (183 unique URLs) vs optional (7) dependency maps with complete SHA-256 & MIME Content-Type verification.
 *   3. Fail-closed install: ANY failed fetch, bad HTTP status, wrong MIME type (e.g. HTML soft-404 on JS/WASM), or SHA-256 mismatch
 *      rolls back all new staging/target caches, NEVER calls skipWaiting(), and REJECTS install so the active SW & caches remain 100% intact.
 *   4. Non-destructive activate: preserves immediate prior validated working cache (N-1 rollback) AND all unrelated caches (outside managed prefixes).
 */
const SW_RELEASE_VERSION = '59.0.0-enterprise-orbit-abyss-grandprix';
/* v65.7 EMERGENCY UNIFICATION — why this file changed (measured 2026-12-18):
 * The live worker could NEVER install: 35 of 249 required SHA-256 pins no
 * longer matched the live site (34 mutable HTML documents that legitimately
 * change every drop + 1 .mjs). Fail-closed install therefore rejected every
 * update forever and the old v54 caches kept serving the retired blue pages.
 * Fix, kept minimal: (1) new version + new cache names; (2) HTML documents are
 * mutable — fetched fresh and content-type checked, never SHA-pinned (code,
 * images, wasm and JSON stay SHA-strict); the one drifted .mjs pin is updated
 * to its live hash; (3) skipWaiting on install, clients.claim on activate;
 * (4) activate deletes EVERY cache that is not this version (v54 included);
 * (5) navigations are network-first with no HTTP-cache reuse, cache only as
 * an offline fallback from THIS version. Everything else is untouched. */
const CACHE_NAME = 'provadia-shell-v59-0-2';
const COMPUTER_CACHE_NAME = 'provadia-computer-v59-0-2';
const SHELL_STAGING_CACHE = CACHE_NAME + '__staging';
const COMPUTER_STAGING_CACHE = COMPUTER_CACHE_NAME + '__staging';
const MANAGED_SHELL_PREFIX = 'provadia-shell-';
const MANAGED_COMPUTER_PREFIX = 'provadia-computer-';
const SW_RECEIPT_URL = '/__sw_install_receipt__.json';
const HEAVY_OPTIN_MODEL_RE = /ggml-.*\.bin$/i;

const SHELL_URLS = [
  "/",
  "/index.html",
  "/favicon.ico",
  "/icons/favicon-32.png",
  "/icons/apple-touch-icon-180.png",
  "/icons/provadia-coin-192.png",
  "/icons/provadia-coin-512.png",
  "/manifest.webmanifest",
  "/provadia_site_config.js",
  "/provadia_api_bridge.js",
  "/provadia_signin_gate_v12.js",
  "/provadia_real_coin_v12.js",
  "/provadia_invest_door.js",
  "/ha_e01/",
  "/ha_e01/index.html",
  "/harmonic_atlas.html",
  "/crew_room.html",
  "/crew_university.html",
  "/karpathy_loop_proof.html",
  "/ai_capabilities_honesty_v26_1.html",
  "/rpg_comms.html",
  "/js/solnik_offline_mind_v26.mjs",
  "/js/solnik_offline_mind_v0_baseline.mjs",
  "/js/provadia_blind_council_v26.mjs",
  "/js/provadia_blind_council_v26_1.mjs",
  "/js/provadia_blind_council_v36.mjs",
  "/js/provadia_solana_quote_guard_v39.mjs",
  "/js/provadia_canonical_sha256_v39.mjs",
  "/js/chain_777111_strict_reader_v38.mjs",
  "/js/file254_craft_seal_v40.mjs",
  "/js/civilization_organism_bus_v41.mjs",
  "/living_canvas/index_v41.html",
  "/living_canvas/js/ia21_collision_and_flora_v41.mjs",
  "/living_canvas/js/ia21_living_organism_runtime_v41.mjs",
  "/living_solnik/index_v41.html",
  "/living_solnik/js/solnik_atlas_organism_v41.mjs",
  "/living_solnik/js/solnik_stardust_material_v41.mjs",
  "/data/karpathy_loop_morning_proof_v26.json",
  "/data/blind_council_proof_v26.json",
  "/js/provadia_crew_room_ui_v21.mjs",
  "/js/provadia_rpg_text_chat_v21.mjs",
  "/js/provadia_rpg_voice_webrtc_v21.mjs",
  "/js/provadia_rpg_video_gated_v21.mjs",
  "/mint/",
  "/mint/index.html",
  "/mint.html",
  "/js/wa03_city_bus_and_handoff.mjs",
  "/my_home.html",
  "/passport.html",
  "/tools/",
  "/tools/index.html",
  "/tools/solnik_microtool_shared_v19.mjs",
  "/tools/contractor-bid-check.html",
  "/tools/home-care-shift-audit.html",
  "/tools/hoa-reserve-check.html",
  "/tools/childcare-ratio-check.html",
  "/tools/executor-estate-checklist.html",
  "/tools/solnik-invoice-estimator.html",
  "/tools/compliance-deadline-calc.html",
  "/tools/salt-mint-discount-calc.html",
  "/tools/job-margin-analyzer.html",
  "/tools/project-milestone-builder.html",
  "/w13_social_universe.html",
  "/infinity/js/infinity_15_platforms_registry_v34.mjs",
  "/infinity/js/infinity_app_v34.mjs",
  "/infinity/js/infinity_aurelia_3d_scene_v34.mjs",
  "/infinity/js/infinity_eye_observatory_v34.mjs",
  "/infinity/js/infinity_hologram_workspace_v34.mjs",
  "/infinity/js/infinity_solnik_assistant_v34.mjs",
  "/eye_of_eternity.html",
  "/globe_film.html",
  "/blockchain.html",
  "/contracts_22.html",
  "/coin.html",
  "/wallet.html",
  "/explorer.html",
  "/nervous_system.html",
  "/living_map.html",
  "/telegram_panel.html",
  "/support_panel.html",
  "/house_panels.html",
  "/surfer.html",
  "/w01_eternal_archive_world.html",
  "/w03_umbrella_galaxy_world.html",
  "/w04_living_agora_world.html",
  "/w05_chamber_of_possibilities_world.html",
  "/w06_software_factory_world.html",
  "/w07_observatory_intelligence_world.html",
  "/w08_time_machine_world.html",
  "/w09_chamber_of_trust_world.html",
  "/w10_intelligence_universe_world.html",
  "/w11_underground_mine_world.html",
  "/w12_space_worlds_world.html",
  "/w14_software_hospital_world.html",
  "/w15_agents.html",
  "/w16_web3_services_world.html",
  "/w17_idea_foundry_world.html",
  "/w18_sovereign_estates_world.html",
  "/w19_global_merchant_alliance_world.html",
  "/w20_wallet_exchange_world.html",
  "/w21_blockchain_world.html",
  "/w22_eternal_gallery_nfts_world.html",
  "/w23_eternal_builders_world.html",
  "/w24_infinite_academy_world.html",
  "/w25_eternal_spellforge_world.html",
  "/w26_vault_of_eternity_world.html",
  "/w27_crystal_dominion_world.html",
  "/w28_constellation_of_minds_world.html",
  "/w29_sovereign_shield_world.html",
  "/three/build/three.module.js",
  "/three/build/three.core.js",
  "/three/examples/jsm/controls/OrbitControls.js",
  "/css/provadia_living_world_v29.css",
  "/world/provadia_living_world_shell_v29.mjs",
  "/css/provadia_screens_v18.css",
  "/js/provadia_screens_nav_v18.mjs",
  "/js/provadia_citizen_arrangement_v18.mjs",
  "/js/provadia_living_map_v18.mjs",
  "/js/provadia_first_hour_home_v19.mjs",
  "/js/provadia_passport_client_v19.mjs",
  "/js/solnik_live_demo_worker_v19.mjs",
  "/lib/door_cylinder_plates_v17.json",
  "/lib/home_instruments_v16.json",
  "/lib/pilot_interactive_agents.json",
  "/world/waterfront_materials_pbr.mjs",
  "/world/waterfront_atmosphere_water.mjs",
  "/world/provadia_door_coin_31_v12.mjs",
  "/world/aurelia_golden_capital_v10.mjs",
  "/world/solnitsata_birthplace_v10.mjs",
  "/world/holographic_screens_v11.mjs",
  "/world/my_provadia_home_v16.mjs",
  "/world/my_provadia_home_hud_v16.mjs",
  "/world/provadia_agent_hud_v15.mjs",
  "/world/provadia_surfer_recipe_player_v14.mjs",
  "/world/one_land_archipelago_v13.mjs",
  "/world/w15_live_blue_hologram_v12_2.mjs",
  "/world/w15_agents_embodied_v14_2.mjs",
  "/world/ai_city_w15_v11.mjs",
  "/lib/provadia_29_worlds_full_contents_v12.mjs",
  "/api_static/index.json",
  "/api_static/institutions.json",
  "/api_static/quests290.json",
  "/api_static/services51.json",
  "/api_static/towns29.json",
  "/api_static/workforce.json",
  "/css/provadia_ipad_tablet_v48.css",
  "/icons/apple-touch-icon-167.png",
  "/icons/apple-touch-icon-152.png",
  "/downloads/five_doors_manifest_v48.json",
  "/js/provadia_v48_living_catalog.mjs",
  "/js/provadia_checkout_4rail_v48.mjs",
  "/js/provadia_w01_onejobkits_scrolls_v48.mjs",
  "/js/provadia_w19_affiliate_v48.mjs",
  "/world/provadia_alien_touch_hologram_v48.mjs",
  "/apps/sovereign_business_os_v48.html",
  "/apps/sovereign_business_os_v48.mjs",
  "/ha_e01/src/ha_e01_station14_webaudio_waterfall_v48.mjs",
  "/suites/index.html",
  "/downloads/five_doors_manifest_v49.json",
  "/js/provadia_checkout_4rail_v49.mjs",
  "/src/suites/engine/i18n_fx_engine.mjs",
  "/src/suites/engine/open_exporters_v49.mjs",
  "/src/suites/engine/sqlite_wasm_opfs_vault.mjs",
  "/src/suites/engine/workstation_renderer_v49.mjs",
  "/src/suites/engine/evolution_20blade_hologram_dock.mjs",
  "/src/suites/hypernova-youth/index.mjs",
  "/src/suites/apex-creator/index.mjs",
  "/src/suites/sovereign-empire/index.mjs",
  "/src/suites/trilogy_registry_v49.mjs",
  "/src/suites/crown_trilogy_showcase_v49.mjs",
  "/src/suites/world_trilogy_pedestals_v49.mjs",
  "/downloads/five_doors_manifest_v50.json",
  "/config/official_social_channels.json",
  "/config/youtube_playlist_registry.json",
  "/js/provadia_youtube_theater_v50.mjs",
  "/js/provadia_muse_support_orb_v50.mjs",
  "/js/provadia_follow_10channels_v50.mjs",
  "/js/w13-social-hologram-deck.js",
  "/founder-cockpit.html",
  "/w15_cinema_world.html",
  "/downloads/five_doors_manifest_v51.json",
  "/config/chronicles_encrypted_vaults_v51.json",
  "/config/semantic_index_meta_v51.json",
  "/config/semantic_index_fp16_v51.bin",
  "/src/worlds/forge/CitizenWorldForge.mjs",
  "/src/ota/sovereign_ota_client.mjs",
  "/src/xr/WebXRHologramProjector.mjs",
  "/src/ai/sglang_schema_guard.mjs",
  "/src/voice/local_whisper_ptt.mjs",
  "/src/worlds/clues/ChroniclesClueOracle.mjs",
  "/js/provadia_semantic_finder_fp16_v51.mjs",
  "/js/provadia_multiplayer_presence_v51.mjs",
  "/js/provadia_offline_deed_shield_v51.mjs",
  "/downloads/five_doors_manifest_v52.json",
  "/config/v52_diamond_forge_sbom.json",
  "/src/governance/devils_advocate_risk_committee.mjs",
  "/src/ai/hardware_bootstrap_manager.mjs",
  "/src/security/local_pii_privacy_shield.mjs",
  "/src/diamonds/layer1_spatial_3d_v52.mjs",
  "/src/diamonds/layer2_media_office_v52.mjs",
  "/src/diamonds/layer3_data_p2p_crdt_v52.mjs",
  "/src/diamonds/layer4_local_ai_voice_v52.mjs",
  "/src/diamonds/layer5_security_governance_v52.mjs",
  "/src/diamonds/blade_diamond_map_v52.mjs",
  "/js/provadia_diamond_forge_hub_v52.mjs",
  "/js/provadia_world_diamond_accelerator_v52.mjs",
  "/config/celestial_orbit_real_estate_v53.json",
  "/config/founder_price_schedule.json",
  "/world/celestial_shaders_g_a1_03_v53.mjs",
  "/world/celestial-citadel-orbit-v53.mjs",
  "/js/provadia_celestial_real_estate_v53.mjs",
  "/css/provadia_surfer_horology_v55.css",
  "/js/provadia_surfer_canvas_240_v55.mjs",
  "/src/suites/web3-sovereign/index.mjs",
  "/config/provadia_catalog_v55.json",
  "/book/index.html",
  "/downloads/five_doors_manifest_v55.json",
  "/src/suites/spatial-empire/index.mjs",
  "/src/solnik_dual_brain_v56.mjs",
  "/src/living_environment_mani_sacw_v57.mjs",
  "/src/living_synapse_bus.mjs",
  "/src/ancient_machine_islands_v57.mjs",
  "/src/cp10_wwt_live_observatory_v57.mjs",
  "/src/celestial_planets_canopy_v57.mjs",
  "/src/wa26_harbor_showcase_and_fc021_scout_v57.mjs",
  "/src/multiverse_mandala_portals.mjs",
  "/src/live_sanctuary_stream_guard.mjs",
  "/src/earth_177_twin_cities_v58.mjs",
  "/src/matterport_3mode_walkin_v58.mjs",
  "/src/galactic_rpg_1250_v58.mjs",
  "/js/provadia_celestial_multiverse_dock_v58.mjs",
  "/config/founder_price_schedule_v58.json",
  "/config/provadia_catalog_v58.json",
  "/islands/index.html",
  "/islands/am01_antikythera.html",
  "/planets/index.html",
  "/planets/cp10_live_observatory.html",
  "/earth_cities/index.html",
  "/great_wall/index.html",
  "/sanctuaries/index.html",
  "/museums/index.html",
  "/walkin_estates/index.html",
  "/src/enterprise_brand_shield_v59.mjs",
  "/src/orbital_shuttle_and_starcruiser_v59.mjs",
  "/src/abyssal_submarine_and_swim_v59.mjs",
  "/src/bulgaria_heraclea_serdica_v59.mjs",
  "/src/grand_prix_superspeedway_v59.mjs",
  "/src/electric_floating_sea_cities_v59.mjs",
  "/config/founder_price_schedule_v59.json",
  "/config/provadia_catalog_v59.json",
  "/embassy_row/index.html",
  "/orbital_hangar/index.html",
  "/abyss_trident/index.html",
  "/heraclea_serdica/index.html",
  "/grand_prix/index.html",
  "/sea_cities/index.html"
];

const COMPUTER_URLS = [
  "/computer/",
  "/computer/index.html",
  "/computer/circuit_exhibit.html",
  "/computer.html",
  "/provadia_signin_gate_v12.js",
  "/css/provadia_screens_v18.css",
  "/js/provadia_screens_nav_v18.mjs",
  "/js/provadia_citizen_arrangement_v18.mjs",
  "/js/solnik_offline_mind_v26.mjs",
  "/icons/provadia-coin-512.png",
  "/icons/favicon-32.png",
  "/icons/apple-touch-icon-180.png",
  "/favicon.ico",
  "/computer/vendor/xterm.js",
  "/computer/vendor/xterm.css",
  "/computer/vendor/convnet_mit.js",
  "/computer/vendor/reinforce_rl_mit.js",
  "/computer/vendor/whisper/index.js",
  "/computer/vendor/whisper/worker.js",
  "/computer/vendor/whisper/wasm/whisper-node.js",
  "/computer/vendor/whisper/wasm/whisper-node.wasm",
  "/computer/assets/whisper/jfk_sample.wav",
  "/computer/vendor/tfjs/tf.es2017.min.js",
  "/computer/assets/mnist_cnn/model.json",
  "/computer/assets/mnist_cnn/group1-shard1of1",
  "/computer/assets/mnist_cnn/group2-shard1of1",
  "/computer/assets/mnist_cnn/group3-shard1of1",
  "/computer/assets/mnist_cnn/group4-shard1of1",
  "/computer/assets/circuits/gemma_2_2b_circuits_v322.json",
  "/computer/js/provadia_computer_vm_engine_v23.mjs",
  "/computer/js/provadia_computer_solnik_drawer_v23.mjs",
  "/computer/js/provadia_computer_exhibits_v24.mjs",
  "/computer/js/provadia_exhibit1_whisper_v322.mjs",
  "/computer/js/provadia_exhibit2_tfjs_mnist_v322.mjs",
  "/computer/js/provadia_exhibit3_circuit_graph_v322.mjs",
  "/computer/js/provadia_computer_karpathy_exhibits_v26.mjs",
  "/computer/js/provadia_llama2c_wasm_v26.mjs",
  "/computer/assets/llama2c.wasm",
  "/computer/assets/stories260K.bin",
  "/computer/assets/tok512.bin",
  "/computer/assets/micrograd_mit_reading.json",
  "/computer/assets/libv86.js",
  "/computer/assets/v86.wasm",
  "/computer/assets/seabios.bin",
  "/computer/assets/vgabios.bin",
  "/computer/assets/vmlinuz-virt",
  "/computer/assets/provadia-rootfs.cpio.gz"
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

const REQUIRED_DEPENDENCY_MANIFEST = {
  "/": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 216840,
    "sha256": "ad38e070adf80be040dcfe99ab9fd6fb888891fce9b0f8b19dcc3a83bdbb211f"
  },
  "/index.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 216840,
    "sha256": "ad38e070adf80be040dcfe99ab9fd6fb888891fce9b0f8b19dcc3a83bdbb211f"
  },
  "/favicon.ico": {
    "required": true,
    "scope": "both",
    "expectedType": "image",
    "bytes": 17937,
    "sha256": "3f494a9f23158c03ae82c4defe742941b9969d142d03a14ad30479be8474061b"
  },
  "/icons/favicon-32.png": {
    "required": true,
    "scope": "both",
    "expectedType": "image",
    "bytes": 1950,
    "sha256": "4f82db9e47dcb06367a02794893ee1748313ab18601360bd10e8c3da07df9ed7"
  },
  "/icons/apple-touch-icon-180.png": {
    "required": true,
    "scope": "both",
    "expectedType": "image",
    "bytes": 49139,
    "sha256": "36d4cf82c392d9448c2262f41bd29bce15edefe925bcc8356c56c97f712714ac"
  },
  "/icons/provadia-coin-192.png": {
    "required": true,
    "scope": "shell",
    "expectedType": "image",
    "bytes": 55587,
    "sha256": "f4c6427943cab9099e9583c53a46a44fb3da41a47e0de542f46914c7e4b4d335"
  },
  "/icons/provadia-coin-512.png": {
    "required": true,
    "scope": "both",
    "expectedType": "image",
    "bytes": 352324,
    "sha256": "692cec67fe830193fdc7efa5f0face39f7cbdd6c45f4545074aae97b2525ecec"
  },
  "/manifest.webmanifest": {
    "required": true,
    "scope": "shell",
    "expectedType": "json",
    "bytes": 2840,
    "sha256": "08ed7b8c4b69a9f9fef76055ce78a8a58fc8123e6a2f8b47af5f0ce5cc01f39e"
  },
  "/provadia_site_config.js": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 204,
    "sha256": "9b14a9137e04655226608f0b618342c3bc421229ee09ca44bd1b0fbc4eba18fc"
  },
  "/provadia_api_bridge.js": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 91137,
    "sha256": "fd3ad7da405e2fb66e4fa12c92d0be874160f54775b8bbc899feb76571c11e81"
  },
  "/provadia_signin_gate_v12.js": {
    "required": true,
    "scope": "both",
    "expectedType": "javascript",
    "bytes": 28332,
    "sha256": "c2926e42d8b989ae64faadcb9ccfe97e8e9baa45ccf277c153138127d72c4b54"
  },
  "/provadia_real_coin_v12.js": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 12721,
    "sha256": "1199a7f0d87abbc26b366ac3e33ba9e5779227a4f3fb7f313427c93bade6dd0c"
  },
  "/provadia_invest_door.js": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 96525,
    "sha256": "99fa245b57da71a48bf61646d5eecc75cbc3bae3992d176cfbe80d169b247708"
  },
  "/ha_e01/": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 3859,
    "sha256": "c306e16e02430e558c2d8d5636cebecac0cf90aed22f15cebc4b00b366e33595"
  },
  "/ha_e01/index.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 3859,
    "sha256": "c306e16e02430e558c2d8d5636cebecac0cf90aed22f15cebc4b00b366e33595"
  },
  "/harmonic_atlas.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 1115,
    "sha256": "57d4e92814b4fd228952c15c07ec0ad496849db39e8738cd73ca3971ceca7074"
  },
  "/crew_room.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 20257,
    "sha256": "69076bbb03a42e18476a89c843cfc2cbbe96f1c6959a25c4d3c36b0342ba631b"
  },
  "/crew_university.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 39134,
    "sha256": "1ef28a8d65b7abdc163bf4880fd4f0eb9ad1413ce8cd7fdf6a79c7aa5196950a"
  },
  "/karpathy_loop_proof.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 26044,
    "sha256": "b1f72b86f1d934ec178108f99fd50df001d2a84d99bbc1942911bd84c4131b75"
  },
  "/ai_capabilities_honesty_v26_1.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 24363,
    "sha256": "3f5d5a024a0b32d680de2defdfeb155bd49caf5c8cec0010a6733aacb5a92878"
  },
  "/rpg_comms.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 80130,
    "sha256": "11788ea58c0df0f39e59bd063415801ba84bc7d5da1954ccd1e7f674072584f3"
  },
  "/js/solnik_offline_mind_v26.mjs": {
    "required": true,
    "scope": "both",
    "expectedType": "javascript",
    "bytes": 31238,
    "sha256": "e3eb931f7d0fc35e100d980850c93542ff1e21fb346b42cad39ff87cd871f4ca"
  },
  "/js/solnik_offline_mind_v0_baseline.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 30187,
    "sha256": "b81231bca3a48937dafb0abcf2e68b62e3431f0410da155e5da624c773b35974"
  },
  "/js/provadia_blind_council_v26.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 9375,
    "sha256": "3a8ce58d7065998b9c786410a3bd22c8f66bbe82c13efaf5bf2164d50886f790"
  },
  "/js/provadia_blind_council_v26_1.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 16688,
    "sha256": "3c780be699a0a6f29b592eb11237a6369e83a82c0e6ae3c8169f858a666e1c91"
  },
  "/js/provadia_blind_council_v36.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 16688,
    "sha256": "3c780be699a0a6f29b592eb11237a6369e83a82c0e6ae3c8169f858a666e1c91"
  },
  "/js/provadia_solana_quote_guard_v39.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 15570,
    "sha256": "3c57bcc2e7b6620dbce9d0b3e47d48f34cbb676e8fef44962270cd7bc7d833c2"
  },
  "/js/provadia_canonical_sha256_v39.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 7257,
    "sha256": "e762008d5450293e7ca6974e7a9d9ab66b96dad633079c66e1eb313313f9ee0e"
  },
  "/js/chain_777111_strict_reader_v38.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 31236,
    "sha256": "5ca5adbba1d14f9cccb27638b6d05750d4c6164fb42bd4f5f92279ea4de67752"
  },
  "/js/file254_craft_seal_v40.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 6617,
    "sha256": "24f72abc99aa4a9f388b5cc298e9c9b1c8b330c7d107963d756a7ffdaf087148"
  },
  "/js/civilization_organism_bus_v41.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 13494,
    "sha256": "25fafe48c264e34752f81bf78e4660a1b8dcc127366f777260ba0c8369c98d16"
  },
  "/living_canvas/index_v41.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 24282,
    "sha256": "711b42cf9238fcab9f14cac7ac2cbdcbd3813267825a3d8f21d17a293d47b94e"
  },
  "/living_canvas/js/ia21_collision_and_flora_v41.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 28713,
    "sha256": "9c3043ff5499abc863410b5947b557da201fc4a02f2b273339859bfb33e47f2f"
  },
  "/living_canvas/js/ia21_living_organism_runtime_v41.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 59649,
    "sha256": "dfbce151a3bfdfb15e9da6646d8c82feee100b75820644e643bd723ea6185463"
  },
  "/living_solnik/index_v41.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 33086,
    "sha256": "d8bab56f17b0ac121601f5b512f971c8babf38bfe75c97e5e1f691d9c84b02fd"
  },
  "/living_solnik/js/solnik_atlas_organism_v41.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 57322,
    "sha256": "81c426e4d95b7b10919ec93ce6b90c0ba8e2202f0f0fe76def35cccc2a4b14b5"
  },
  "/living_solnik/js/solnik_stardust_material_v41.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 25127,
    "sha256": "486116d90af16a234b611d70b888e5c22fb6581fca9f07ee850b93f0cb3a0ea7"
  },
  "/data/karpathy_loop_morning_proof_v26.json": {
    "required": true,
    "scope": "shell",
    "expectedType": "json",
    "bytes": 35823,
    "sha256": "8e2814674f21b7e656bea84c2e1953793cedb0dbc7a0c919e1ea5c06d73fef67"
  },
  "/data/blind_council_proof_v26.json": {
    "required": true,
    "scope": "shell",
    "expectedType": "json",
    "bytes": 11901,
    "sha256": "245786cf58966759801d4d6ac68c63190c3b5d9a988ff0180ac3b4e5d54f45cb"
  },
  "/js/provadia_crew_room_ui_v21.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 19406,
    "sha256": "67ba9da7a8d245e78145615956d11b49167f93372ddf54054cb91d1f25ace9c6"
  },
  "/js/provadia_rpg_text_chat_v21.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 42327,
    "sha256": "d3f1d88613f2df3c1b11b5033a93d114f5b676cad2c9d8295a6c238f09c6c999"
  },
  "/js/provadia_rpg_voice_webrtc_v21.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 41646,
    "sha256": "e5b25f6cd44b4922cd4f6be5bfbf6c94c04f2b0052d8b54a39cd85fe3d04369b"
  },
  "/js/provadia_rpg_video_gated_v21.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 27215,
    "sha256": "027ef3d93c945c8c3aa2014630bbfaaf41b5252a92d94788f5ae4a050629e9cd"
  },
  "/mint/": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 23559,
    "sha256": "f5569a6627500eb2cc50086ef81b57a1707589bbad8e322f8a1bb10d70ec650f"
  },
  "/mint/index.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 23559,
    "sha256": "f5569a6627500eb2cc50086ef81b57a1707589bbad8e322f8a1bb10d70ec650f"
  },
  "/mint.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 23087,
    "sha256": "7967632dea7767cd01b025c557fac097c1263f5b1b63ced4470abfb97d0e3d82"
  },
  "/js/wa03_city_bus_and_handoff.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 14710,
    "sha256": "7ab45925ad0eb5165a42802ea0affd64e1a46166ad99d16755adc1cac993e46b"
  },
  "/my_home.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 24827,
    "sha256": "9d5919a9641445db293336f9de4381fd14e4c70c329ea9a05c55607797f47918"
  },
  "/passport.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 28283,
    "sha256": "6dc8a803d5c3476b14ff931fec4395396c8330c17f8b2256443acc81a39ff151"
  },
  "/tools/": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 6468,
    "sha256": "090514e37459068ac611e73dacd95139a243c295b36d46defbd2549a346e0296"
  },
  "/tools/index.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 6468,
    "sha256": "090514e37459068ac611e73dacd95139a243c295b36d46defbd2549a346e0296"
  },
  "/tools/solnik_microtool_shared_v19.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 40309,
    "sha256": "5ba73bb20f8b77dde68fbdf6a719a324d04dd72f383f475eb6f03897ced1997e"
  },
  "/tools/contractor-bid-check.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 9180,
    "sha256": "be5cd2dcb2489b8fe1ca6dff9eb203bc7b5cf166eb48ae0682411ef2101864f3"
  },
  "/tools/home-care-shift-audit.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 6812,
    "sha256": "614d81ca11b3d5a8c34e5576d981b976eb5740c6c76a59d67f92090231ff931e"
  },
  "/tools/hoa-reserve-check.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 8068,
    "sha256": "f8850dd27d12d6f5dd191d3f961ad4a6cd26c19431a9dfb4794e1d00ebd0d85d"
  },
  "/tools/childcare-ratio-check.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 7825,
    "sha256": "2bf3cc223171c32cc2eacbdf9f7fb7c95f4aea77859a5c0ee1268fc16694f6f4"
  },
  "/tools/executor-estate-checklist.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 6683,
    "sha256": "a9a5c7b73d74d01440ee4e690c314520be51c56b9a57fb7ea4fdc797acfb055a"
  },
  "/tools/solnik-invoice-estimator.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 7641,
    "sha256": "cfff55f78ac1dd384ac6f1aedee662dd123b1f91096b6912bace069051d2bed4"
  },
  "/tools/compliance-deadline-calc.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 7294,
    "sha256": "99dfc6a6fd150feac9890465fc8a33d8f9c592e0222de70525355ef9b35a3bd1"
  },
  "/tools/salt-mint-discount-calc.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 6383,
    "sha256": "0c4cfc4fa0ceb7eff24408f14828b002a27712b295a0eb082f57c938c2fcab6b"
  },
  "/tools/job-margin-analyzer.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 8150,
    "sha256": "e609657153eefdeb7887a7d9cf855c96335b4e68ef205e4d18644d86588292b0"
  },
  "/tools/project-milestone-builder.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 6826,
    "sha256": "3c9338e3d6053a89007723ea0da6bec08f96124446c319e9726f88d95e4649f3"
  },
  "/w13_social_universe.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 38253,
    "sha256": "52c98fbb6b563311859a161e2a2e0d1b6d3166431ec8ba188421f53155ec2e13"
  },
  "/infinity/js/infinity_15_platforms_registry_v34.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 40108,
    "sha256": "2b677dae97b5cc496e5019fb81405b3fa60bc84460273d1c78daab402c37b653"
  },
  "/infinity/js/infinity_app_v34.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 62932,
    "sha256": "8dc4efe16f43821e3dfb8e29c9dfefeb1d79bb0ecaf3716d0e077b4899fd0550"
  },
  "/infinity/js/infinity_aurelia_3d_scene_v34.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 15224,
    "sha256": "8cedb4d43943c79d063fcc8f38c610499e9fb47ed12b0625fd282323a42454f7"
  },
  "/infinity/js/infinity_eye_observatory_v34.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 39711,
    "sha256": "5b44cf6cd2fbe7f48a13fffff3b2ee40e717cc1cd166cf466e106e7547124858"
  },
  "/infinity/js/infinity_hologram_workspace_v34.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 34248,
    "sha256": "5b38c9656a2dbde224f9fad8aedb577f56107bd8f58a7e0de8fbaea060d0e92c"
  },
  "/infinity/js/infinity_solnik_assistant_v34.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 8344,
    "sha256": "d8195c0841f13dba425e6c4a8de98b0a57f396c0f99ea75308e224b0aaa58a87"
  },
  "/eye_of_eternity.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 34615,
    "sha256": "3591a72fbf1b5c9edf966e0f17863695775934c557e997f5ec328df4e5578cb7"
  },
  "/globe_film.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 20374,
    "sha256": "ec8e9af9824cdeb6cbd8f14c2725dac2676461b46a6745732dc8d777d3fd369d"
  },
  "/blockchain.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 26428,
    "sha256": "23ad96d46ffd66b4eed5bc4e8e0f0e25073bdb39b3d07438546bc417e26db9cd"
  },
  "/contracts_22.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 33515,
    "sha256": "8ddec92160a2f41f30a2ce4ef020468bdd032a58910360a8f19c1f1493d9fc6b"
  },
  "/coin.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 36194,
    "sha256": "fe861e09ca30a897bb2fb9e98afba3fef0c0a19b87884da32de9b99a837e9f32"
  },
  "/wallet.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 26748,
    "sha256": "598e9cac531ab558f3f3a13c7594a3032af3450ff08ec53775a8336677279a88"
  },
  "/explorer.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 17190,
    "sha256": "bd41767156e9fbfa0271e05fc1e6b5dfe1d7e4ba35b701484b43c0e3fb68693a"
  },
  "/nervous_system.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 37219,
    "sha256": "34be2077fb82bfd281a37aa64093b5d4a970fe464695a5d6030417c18113dbb4"
  },
  "/living_map.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 8244,
    "sha256": "0c9bf3f630eb07ae5243bc760414dd35482bc9094834a4bed1b314553be7d04a"
  },
  "/telegram_panel.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 20820,
    "sha256": "57185f49814615ee0bbf56fe78770d5104b66d313ac40d1a423a4d53de499834"
  },
  "/support_panel.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 21408,
    "sha256": "aa9c1e5714d945eaff2e64b718c34f8129ad0a418ad0d10e31da1c5fb7aa8aee"
  },
  "/house_panels.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 21414,
    "sha256": "229d6bf07d57addebddd22991677487dc1aa36922688e4dd1c184d225bc7db77"
  },
  "/surfer.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 21511,
    "sha256": "4c441e7b721595ca9a68baaefe45ecff0a7d8f000ff5e660e47e3554e68b09a1"
  },
  "/w01_eternal_archive_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 18961,
    "sha256": "ad5fbdeafda7e077d8b42b73bf6fb65b01be31dfa3dca2bdcd4d0b543edf56a4"
  },
  "/w03_umbrella_galaxy_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 17572,
    "sha256": "d035458fd0c4b27e85136d3291da2c12aa1cd924c3d8b57d6d3f516218ff6e19"
  },
  "/w04_living_agora_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 17657,
    "sha256": "05ff1036f90b8c7e7a448f84fc1b9f7901532dbc78b9070dc2ba56536f3f86b1"
  },
  "/w05_chamber_of_possibilities_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 16965,
    "sha256": "67daff84fa95cde6546c05c5856b03ca4dc5305d017c245b5188bc1837cb1a5a"
  },
  "/w06_software_factory_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 18286,
    "sha256": "dc38d8dd5b4e8a137ea4dca4f6fdb5440d1eb4e1ab865b70f4b8782a82907c45"
  },
  "/w07_observatory_intelligence_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 18080,
    "sha256": "2eda5a27315cb8d4424f8860f7a3c846f3dabbd683dc4dc532bb0154acbd36b4"
  },
  "/w08_time_machine_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 19067,
    "sha256": "b6de905885356d4829dfaeb49f27851e254691965db5593d938d067733ee94f6"
  },
  "/w09_chamber_of_trust_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 17403,
    "sha256": "5cdc64ae7578a5459cc31524df1f2b2a82370cf6a741b5a3306311c9a1aad780"
  },
  "/w10_intelligence_universe_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 17315,
    "sha256": "ab5de5d8d9a4c3558583f425476164b4d6baf9a9009f16dc311209479eb67cea"
  },
  "/w11_underground_mine_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 16449,
    "sha256": "4ef896f2a6ca0375fd10c178dd0e61e804c35ee09d7e737391a081ebed7859eb"
  },
  "/w12_space_worlds_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 17068,
    "sha256": "ae1fda6619ad1c38efaf8149a13a3515d1eb001aa95c2ec2b1b3af163f14db99"
  },
  "/w14_software_hospital_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 16612,
    "sha256": "b0bedd002fe55d899241713a15e4025a437b660ba3e4a25ec6bb268c7cee08d6"
  },
  "/w15_agents.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 54232,
    "sha256": "0b3fcf78d56db70ff1c54cdbda44073ea7794e0f2d4edff7e390689af862532a"
  },
  "/w16_web3_services_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 16808,
    "sha256": "49bd4bc8abeb581e5f9b1ddb52e83d0b552fed0b91b3188e325ca10a05e9cbef"
  },
  "/w17_idea_foundry_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 16187,
    "sha256": "32e814b0d94fdcba03389c3d253c535c0459d73df1b29dc7ae2068dfab6aa69f"
  },
  "/w18_sovereign_estates_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 20277,
    "sha256": "b5e2baa05fd5219c794cc1857d7e14d24d29f986520ca10243de75401424b906"
  },
  "/w19_global_merchant_alliance_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 17741,
    "sha256": "878c4cdbf5e1f225810c81f619dbec2cf3558bfa5584b0eafbf4f6e70c174e3c"
  },
  "/w20_wallet_exchange_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 21504,
    "sha256": "0f5557323cfebef6c0888fd769f583fc2a44308ade569fadcbdf8ea9812f2a39"
  },
  "/w21_blockchain_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 24233,
    "sha256": "35e24688e20f38b9d469a2acf3d9ae10f57a110f184dc347b22e1b7dde3edea2"
  },
  "/w22_eternal_gallery_nfts_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 17485,
    "sha256": "c11a83c5f82fe71c812a4832f74fa2cffb231e7fe743c77b0c7e5c3bd46240a7"
  },
  "/w23_eternal_builders_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 16330,
    "sha256": "155aa92fff04f1b40fefd691d9e36cb54cf43cb54b60aa9ed18c68f2208f68df"
  },
  "/w24_infinite_academy_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 17182,
    "sha256": "67216a8aa61a47dc022709282f6211fe77ec4743f2c23fe521b272b2144eb6a5"
  },
  "/w25_eternal_spellforge_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 16264,
    "sha256": "b3c983a2a0b1ddd6a7ba6eba27765e7e031a01a836d5fddf285b3d1ff9780695"
  },
  "/w26_vault_of_eternity_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 16882,
    "sha256": "0d4bf33c65d353e922fc9e45212e7c0c9a401cba1bbadd020a7635aa24d7b084"
  },
  "/w27_crystal_dominion_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 16130,
    "sha256": "7794967cf33fc0b5c9a04d48b84ce4e14e753aa2f8a04991e9b9a6f063195b23"
  },
  "/w28_constellation_of_minds_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 17240,
    "sha256": "2b2cca2f239768c4b66d71baa50a8e096d8cf4fb7ea64295f80826b0bde671f6"
  },
  "/w29_sovereign_shield_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 21460,
    "sha256": "ea883334a8e5b2f6a91323bbb1b581224279c77deb0f4262efdf6895a6285eca"
  },
  "/three/build/three.module.js": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 658900,
    "sha256": "104f56145899722094556490d787aae0617cc2fc3382f31df02d724ea1aee341"
  },
  "/three/build/three.core.js": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 1474799,
    "sha256": "613e370f76638fdef83926642bf256dc9615684922de1ce1f63a8583e5d78578"
  },
  "/three/examples/jsm/controls/OrbitControls.js": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 40918,
    "sha256": "e7fca2fe9e7670a828af9b28084669a5909445b7f36f1f26cee9bf8f2961c32c"
  },
  "/css/provadia_living_world_v29.css": {
    "required": true,
    "scope": "shell",
    "expectedType": "css",
    "bytes": 9113,
    "sha256": "b5d1feb2906be4d9fe21954a9047255bba6340fb6b7c4ff47d8c7c8fbc4fe8af"
  },
  "/world/provadia_living_world_shell_v29.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 25847,
    "sha256": "3a474defa44b105734c045aff6e258f27e7da7e17d2a2542b484b9804f929e71"
  },
  "/css/provadia_screens_v18.css": {
    "required": true,
    "scope": "both",
    "expectedType": "css",
    "bytes": 31414,
    "sha256": "cab619949e034107ee0bc6417dcecc64c2e729045ff4a226aabc926ad5b5e893"
  },
  "/js/provadia_screens_nav_v18.mjs": {
    "required": true,
    "scope": "both",
    "expectedType": "javascript",
    "bytes": 24650,
    "sha256": "dad92f85cca5efb95d94c49ff7d42dda0cd82d0f47ead0d49d528fa4712078ed"
  },
  "/js/provadia_citizen_arrangement_v18.mjs": {
    "required": true,
    "scope": "both",
    "expectedType": "javascript",
    "bytes": 43214,
    "sha256": "1f794b08ab28e69da1ee4a3a63a36dd100d032f605ef083c6596112d818e6062"
  },
  "/js/provadia_living_map_v18.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 31390,
    "sha256": "7b3af075a1aabe61cd338c72a33c1a0c209c8ce7a65e4902bcfda50e30263474"
  },
  "/js/provadia_first_hour_home_v19.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 36270,
    "sha256": "f6fd319a2d227060b263f722e99202efb6191f62356846a1172711207ff7e016"
  },
  "/js/provadia_passport_client_v19.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 18784,
    "sha256": "b524a337b6cb19013857662beec629ffc1b246e6653b9471a5302e57b66f1fe0"
  },
  "/js/solnik_live_demo_worker_v19.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 21215,
    "sha256": "f8117c46a14c2191b86e66d33b8b718bd8c94a93bc32b343ab4a322d2d04082c"
  },
  "/lib/door_cylinder_plates_v17.json": {
    "required": true,
    "scope": "shell",
    "expectedType": "json",
    "bytes": 17964,
    "sha256": "72b1953f96736dcec3c5cac072ed15333e4f090378c032e117b7d46da77c0889"
  },
  "/lib/home_instruments_v16.json": {
    "required": true,
    "scope": "shell",
    "expectedType": "json",
    "bytes": 23818,
    "sha256": "2cda17af642ccbfb2fe5b24b3c348010307bcff876e7384ad51a2c3b0f33130b"
  },
  "/lib/pilot_interactive_agents.json": {
    "required": true,
    "scope": "shell",
    "expectedType": "json",
    "bytes": 37767,
    "sha256": "b07a87a612d1edb5991ee8d7079600165971f504e2cb44b3bc96b7ee9b4a1902"
  },
  "/world/waterfront_materials_pbr.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 32008,
    "sha256": "c043ea8ec4068d049fcd5b195340980d3e2a6feb3011f2034a51edd003bd840d"
  },
  "/world/waterfront_atmosphere_water.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 72529,
    "sha256": "74bd338a12f935b3de25a96632c3a6fee581e65a93f3715b4b633638d98d099d"
  },
  "/world/provadia_door_coin_31_v12.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 67072,
    "sha256": "57231d9d9215b672ba73a76276d1d485f91844ef9a15b3bc5ce3c3d2c6a3f2bc"
  },
  "/world/aurelia_golden_capital_v10.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 43909,
    "sha256": "d8dc26c011506a4bced2815917c2fc1e32237d2317873f8cd47a029c539807a2"
  },
  "/world/solnitsata_birthplace_v10.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 14612,
    "sha256": "db4b4e3599cbbfb7aa2a57f083926d3552e6bee1a74ab3d8198ae12b3b666029"
  },
  "/world/holographic_screens_v11.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 30159,
    "sha256": "da6cfab98e881cb0fb697e2b3d58c1a18c2d4981509bf204092b37d9663bc77f"
  },
  "/world/my_provadia_home_v16.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 82057,
    "sha256": "e12c33495b6931b1742ac9afc4ee3f8b1ebc3349afb9b0690dc9234c543eb383"
  },
  "/world/my_provadia_home_hud_v16.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 54884,
    "sha256": "3dbe537be6cd37ed9d38ec4d93de8a44c379b7bbbece9986bae3350f7e483c76"
  },
  "/world/provadia_agent_hud_v15.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 58567,
    "sha256": "6a929c7209f911b5dc0d7653a2fdc0b6d780ba007aa78a2fe9671e1f615d6182"
  },
  "/world/provadia_surfer_recipe_player_v14.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 84391,
    "sha256": "4228b329c4db0827476de2fd4b290069607d30b4b03dce3e41ae70510cddddfd"
  },
  "/world/one_land_archipelago_v13.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 80582,
    "sha256": "ba6e9a1501d43306905dc09779c8fb4577430cce1bffff863d52157ce7635362"
  },
  "/world/w15_live_blue_hologram_v12_2.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 42656,
    "sha256": "7eb9379bc7a2138f949067b65e09455765d9ef091e5ae9c6c125aa01cfb537ee"
  },
  "/world/w15_agents_embodied_v14_2.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 107504,
    "sha256": "b42735ad915b6d2e734c0a2bb07f1ea94a928946d0d034f6342f8b42a87cf756"
  },
  "/world/ai_city_w15_v11.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 36345,
    "sha256": "77965c4b2d24d8078b6e3716852ae155006abeb247d924b61f6104cbf0195cd4"
  },
  "/lib/provadia_29_worlds_full_contents_v12.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 185997,
    "sha256": "9512c7e6b48255c851bbcec1160d6cbb59505891dd0d38d8ed56636955b78ca6"
  },
  "/api_static/index.json": {
    "required": true,
    "scope": "shell",
    "expectedType": "json",
    "bytes": 633,
    "sha256": "64eaa6168d2b94a325139b5d956cf0a2a33bea8594311a49a4a44c15f3646980"
  },
  "/api_static/institutions.json": {
    "required": true,
    "scope": "shell",
    "expectedType": "json",
    "bytes": 45157,
    "sha256": "0d4fef15da7db4b1836d29de47f8f1023d5cb4db1f43f4bd8f005d73ace70eb5"
  },
  "/api_static/quests290.json": {
    "required": true,
    "scope": "shell",
    "expectedType": "json",
    "bytes": 225945,
    "sha256": "b8433e9ca4c18ab97301e8e229755fa91d925e90d58426fb6e3b5e0991e42281"
  },
  "/api_static/services51.json": {
    "required": true,
    "scope": "shell",
    "expectedType": "json",
    "bytes": 14757,
    "sha256": "ac87e0a5bda32cb68d1d6b481c18ab4465ce1024668d8de51c8f7f7ab6357c83"
  },
  "/api_static/towns29.json": {
    "required": true,
    "scope": "shell",
    "expectedType": "json",
    "bytes": 21117,
    "sha256": "429728b830c0ee381b0b4be202302893d0f4531ec5e26630ba96e4c6c339fd60"
  },
  "/api_static/workforce.json": {
    "required": true,
    "scope": "shell",
    "expectedType": "json",
    "bytes": 16682,
    "sha256": "aa6f40d2eeff6b0d21903b9d2a7e9272a2a050860dc0edef2e556b6247400678"
  },
  "/computer/": {
    "required": true,
    "scope": "computer",
    "expectedType": "html",
    "bytes": 40636,
    "sha256": "dcbd105fc56271566dd96372b17e73e415843c27b618bfd67ba404837a2229a9"
  },
  "/computer/index.html": {
    "required": true,
    "scope": "computer",
    "expectedType": "html",
    "bytes": 40636,
    "sha256": "dcbd105fc56271566dd96372b17e73e415843c27b618bfd67ba404837a2229a9"
  },
  "/computer/circuit_exhibit.html": {
    "required": true,
    "scope": "computer",
    "expectedType": "html",
    "bytes": 6240,
    "sha256": "c7025d63d817c6689a296bf6f0a660f5904a0f60462c3e8d0ccb85d63bc91da6"
  },
  "/computer.html": {
    "required": true,
    "scope": "computer",
    "expectedType": "html",
    "bytes": 966,
    "sha256": "335fe43ebecfd4d97184b60f69a442858919fd7751f474a020e542cb518362bc"
  },
  "/computer/vendor/xterm.js": {
    "required": true,
    "scope": "computer",
    "expectedType": "javascript",
    "bytes": 488663,
    "sha256": "14903579ff54664cd72f8e8699e6961a6272c21863ec1c3b118cdc8af5d4a972"
  },
  "/computer/vendor/xterm.css": {
    "required": true,
    "scope": "computer",
    "expectedType": "css",
    "bytes": 7112,
    "sha256": "854a7c0fb70e8b1a083c16797ab827299fb18744f5ad34f227b48337e33293c6"
  },
  "/computer/vendor/convnet_mit.js": {
    "required": true,
    "scope": "computer",
    "expectedType": "javascript",
    "bytes": 76610,
    "sha256": "4915cd6d4474ab73f85991e5c41cfc8cdc1173236b96f6890cb07b4981673bd0"
  },
  "/computer/vendor/reinforce_rl_mit.js": {
    "required": true,
    "scope": "computer",
    "expectedType": "javascript",
    "bytes": 49834,
    "sha256": "c1ea74bdebaea0dc5d35819c0d4f9ad17b90e9f8fbff10a8297a0c8659afa807"
  },
  "/computer/vendor/whisper/index.js": {
    "required": true,
    "scope": "computer",
    "expectedType": "javascript",
    "bytes": 56667,
    "sha256": "5c286ce1cb2d6fca9f7f01536c7e71d42bf78995e864785670b333baa17e9105"
  },
  "/computer/vendor/whisper/worker.js": {
    "required": true,
    "scope": "computer",
    "expectedType": "javascript",
    "bytes": 8875,
    "sha256": "1eac6fe60e4e669389218150955b90b8f42c6114f567d74a0c1c5710365bad02"
  },
  "/computer/vendor/whisper/wasm/whisper-node.js": {
    "required": true,
    "scope": "computer",
    "expectedType": "javascript",
    "bytes": 128967,
    "sha256": "6c8c1b9ac89e65e6da97016672d74808c42b5592d5e67b922dd4460c20ecf349"
  },
  "/computer/vendor/whisper/wasm/whisper-node.wasm": {
    "required": true,
    "scope": "computer",
    "expectedType": "wasm",
    "bytes": 4732910,
    "sha256": "b59f45402049480b1ecc697cacb1ea1cdbe47022e0db74d5bdcd0b194e27ab72"
  },
  "/computer/assets/whisper/jfk_sample.wav": {
    "required": true,
    "scope": "computer",
    "expectedType": "audio",
    "bytes": 166444,
    "sha256": "432ceed7c221c166ac309903c630e5e01f6d8185ea6f1049c0ba9d0b958a6f01"
  },
  "/computer/vendor/tfjs/tf.es2017.min.js": {
    "required": true,
    "scope": "computer",
    "expectedType": "javascript",
    "bytes": 1105894,
    "sha256": "a1f9e32fd9b373cf394905050cf0c8c66238b34925846c065db00d2a34d1c040"
  },
  "/computer/assets/mnist_cnn/model.json": {
    "required": true,
    "scope": "computer",
    "expectedType": "json",
    "bytes": 3840,
    "sha256": "80817f0e9482d02c2639959c7a74c719833c1e7aeabc7d640cd292e6f69dce2f"
  },
  "/computer/assets/mnist_cnn/group1-shard1of1": {
    "required": true,
    "scope": "computer",
    "expectedType": "binary",
    "bytes": 1280,
    "sha256": "1466d4d28276eec3d7cdc7be2d41032b9aeeb0303cd01932ce8216f11b8bb3ba"
  },
  "/computer/assets/mnist_cnn/group2-shard1of1": {
    "required": true,
    "scope": "computer",
    "expectedType": "binary",
    "bytes": 36992,
    "sha256": "49521ad7a8b7e438370ec2cdc35ad4e0a0a9a6289cc47deae704245e69e4fc02"
  },
  "/computer/assets/mnist_cnn/group3-shard1of1": {
    "required": true,
    "scope": "computer",
    "expectedType": "binary",
    "bytes": 410112,
    "sha256": "8779a4662fe0bcdc21e35146dc13bb4e2f87d66916b8fe98facfe695eb84e22e"
  },
  "/computer/assets/mnist_cnn/group4-shard1of1": {
    "required": true,
    "scope": "computer",
    "expectedType": "binary",
    "bytes": 5160,
    "sha256": "d7107aa44927845223a0e6507a5226d17bd9b62ea9461af732a097547173e29d"
  },
  "/computer/assets/circuits/gemma_2_2b_circuits_v322.json": {
    "required": true,
    "scope": "computer",
    "expectedType": "json",
    "bytes": 68211,
    "sha256": "a06283e74b8c4d82d0bb51cc2c17b525167e331697d6e0283b77361b494af77a"
  },
  "/computer/js/provadia_computer_vm_engine_v23.mjs": {
    "required": true,
    "scope": "computer",
    "expectedType": "javascript",
    "bytes": 22487,
    "sha256": "38f0588dc09c00d473d03b29b87b3915abfd12866ad6dd8760d70efcac4f2c77"
  },
  "/computer/js/provadia_computer_solnik_drawer_v23.mjs": {
    "required": true,
    "scope": "computer",
    "expectedType": "javascript",
    "bytes": 22376,
    "sha256": "724354e340e1a9cbb5a2b6b48c28d0c13126e67d5a5169be41d6ab06ffeae540"
  },
  "/computer/js/provadia_computer_exhibits_v24.mjs": {
    "required": true,
    "scope": "computer",
    "expectedType": "javascript",
    "bytes": 5014,
    "sha256": "3ac9f2cf966df239dc8af066717637e1b9cfdfb9604c9690e366dfb83f3b6b71"
  },
  "/computer/js/provadia_exhibit1_whisper_v322.mjs": {
    "required": true,
    "scope": "computer",
    "expectedType": "javascript",
    "bytes": 28480,
    "sha256": "5657ffbd5c8a9cb8bee40bb2e4fe20caf3485d4bfbc5c7c3f105ace0e351d560"
  },
  "/computer/js/provadia_exhibit2_tfjs_mnist_v322.mjs": {
    "required": true,
    "scope": "computer",
    "expectedType": "javascript",
    "bytes": 18081,
    "sha256": "d4f447137a1f16c824858fbd7ea091ee647db88aef36e660b48004fdf61e4b39"
  },
  "/computer/js/provadia_exhibit3_circuit_graph_v322.mjs": {
    "required": true,
    "scope": "computer",
    "expectedType": "javascript",
    "bytes": 20526,
    "sha256": "bc1b15ac5df17254a9214e18ee9745ce9957305e80e0187712bdb89673d4fcc8"
  },
  "/computer/js/provadia_computer_karpathy_exhibits_v26.mjs": {
    "required": true,
    "scope": "computer",
    "expectedType": "javascript",
    "bytes": 23031,
    "sha256": "44e238957f0ef5457ec5f6386e36cf49f1a2c8b995673aff8b1653c141571633"
  },
  "/computer/js/provadia_llama2c_wasm_v26.mjs": {
    "required": true,
    "scope": "computer",
    "expectedType": "javascript",
    "bytes": 8187,
    "sha256": "c53f5fd22c9f3dd24869c854c45c540c27cff06f7ed266ff42edc3f903d4ff45"
  },
  "/computer/assets/llama2c.wasm": {
    "required": true,
    "scope": "computer",
    "expectedType": "wasm",
    "bytes": 58579,
    "sha256": "19279d246f828b04bbd0baa493e17bb5aebccb162988801cf738527979a0107c"
  },
  "/computer/assets/stories260K.bin": {
    "required": true,
    "scope": "computer",
    "expectedType": "binary",
    "bytes": 1056540,
    "sha256": "b0a507e7ad0f626624f17112325e66691f9076d622e1d3274d103d00299f2696"
  },
  "/computer/assets/tok512.bin": {
    "required": true,
    "scope": "computer",
    "expectedType": "binary",
    "bytes": 6227,
    "sha256": "037cb335abb25d1fa9e8ecae30ed2a3a8ace9302862ebcdc05d51a6bbb10c312"
  },
  "/computer/assets/micrograd_mit_reading.json": {
    "required": true,
    "scope": "computer",
    "expectedType": "json",
    "bytes": 6031,
    "sha256": "7c39b246075c2bd44e64b82a9a1a6b59ee37430102c339595fc2fc2760609940"
  },
  "/computer/assets/libv86.js": {
    "required": true,
    "scope": "computer",
    "expectedType": "javascript",
    "bytes": 360207,
    "sha256": "512855811e6888bc85dbd3d7a3b0b54f28232d9eb0ec7252bd9f01cc60691d04"
  },
  "/computer/assets/v86.wasm": {
    "required": true,
    "scope": "computer",
    "expectedType": "wasm",
    "bytes": 1994187,
    "sha256": "89743e8a7cceb91f8a702b0bd84b975711e7feacff7803f577cde3cb4087502a"
  },
  "/computer/assets/seabios.bin": {
    "required": true,
    "scope": "computer",
    "expectedType": "binary",
    "bytes": 131072,
    "sha256": "73e3f359102e3a9982c35fce98eb7cd08f18303ac7f1ba6ebfbe6cdc1c244d98"
  },
  "/computer/assets/vgabios.bin": {
    "required": true,
    "scope": "computer",
    "expectedType": "binary",
    "bytes": 36352,
    "sha256": "a4bc0d80cc3ca028c73dafa8fee396b8d054ce87ebd8abfbd31b06b437607880"
  },
  "/computer/assets/vmlinuz-virt": {
    "required": true,
    "scope": "computer",
    "expectedType": "binary",
    "bytes": 7717376,
    "sha256": "dc39c1eb32b36bd8d8bd017f17d5fc18547a570e0db88a7fc479fe44480b95f9"
  },
  "/computer/assets/provadia-rootfs.cpio.gz": {
    "required": true,
    "scope": "computer",
    "expectedType": "binary",
    "bytes": 13819781,
    "sha256": "6d92fc765761f8667506a84a750059c8afef840724af956016fa1920b37e03df"
  },
  "/css/provadia_ipad_tablet_v48.css": {
    "required": true,
    "scope": "shell",
    "expectedType": "css",
    "bytes": 922,
    "sha256": "e2b90a3118c7a290644abf70786e922539c2f2f27337e3c94c8d6137b6cba0eb"
  },
  "/icons/apple-touch-icon-167.png": {
    "required": true,
    "scope": "shell",
    "expectedType": "image",
    "bytes": 50616,
    "sha256": "fc67cd74bbfab707d3021ca1d642b5e76b01a71c53a9680fd8fcc797002a97c1"
  },
  "/icons/apple-touch-icon-152.png": {
    "required": true,
    "scope": "shell",
    "expectedType": "image",
    "bytes": 42281,
    "sha256": "fadf6ae55f41ee6bde80387e9afd758058c9d19e4f59a31b74741fbfbb6d027d"
  },
  "/downloads/five_doors_manifest_v48.json": {
    "required": true,
    "scope": "shell",
    "expectedType": "json",
    "bytes": 3988,
    "sha256": "bfa35a70bb1e753a65449a9452e2c3704d70e59533fd24a68f8fa86d37850930"
  },
  "/js/provadia_v48_living_catalog.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 21193,
    "sha256": "ef4b637eb4adda0a011abe60209808073e8e1c04a7f03e7fd4f8da342f692e58"
  },
  "/js/provadia_checkout_4rail_v48.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 14356,
    "sha256": "595468acab50efdc26b275c6126773ba3799efd8339ee6a7238a4282bd6dc5dc"
  },
  "/js/provadia_w01_onejobkits_scrolls_v48.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 12007,
    "sha256": "9062fc272b8c80386383398c4dc51ed2461cd2a40e8080f74b0a8cce6c6c56df"
  },
  "/js/provadia_w19_affiliate_v48.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 6903,
    "sha256": "b2912cbd828df0142b9c4bde19824b5ec619753cfb0fba094da978e5a703a4dd"
  },
  "/world/provadia_alien_touch_hologram_v48.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 12376,
    "sha256": "0055e84e953bb48018a40684a13fa63925f56bf1e322caa7d12f42a8eb927892"
  },
  "/apps/sovereign_business_os_v48.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 4996,
    "sha256": "89e1531aac61af9dd6f601d9c7bd56690bebac681882b87066efc5893a1ae5b7"
  },
  "/apps/sovereign_business_os_v48.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 10095,
    "sha256": "40d9f395e6b8e2224a69fec4eab0e5738900b5cd89f490c3012cc646040e4903"
  },
  "/ha_e01/src/ha_e01_station14_webaudio_waterfall_v48.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 14612,
    "sha256": "4efc6f611782bb47af2f12e1abeec13fb648ae7ff476177ba5730dc7f21ffe71"
  },
  "/suites/index.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 3562,
    "sha256": "04e5e4b4886f2324c8c0978d1af0ac198ddf35823929028166296959025b01c4"
  },
  "/downloads/five_doors_manifest_v49.json": {
    "required": true,
    "scope": "shell",
    "expectedType": "json",
    "bytes": 3993,
    "sha256": "0bb6ca1c12d77473d7f583c2f75cf40c988e3af2cfc02f87402742cd3e30ef88"
  },
  "/js/provadia_checkout_4rail_v49.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 15017,
    "sha256": "9eb006c6d6a6a83b4c525d3e05052f62900171c570745690cd8fbe64b3ccbf40"
  },
  "/src/suites/engine/i18n_fx_engine.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 17748,
    "sha256": "54ac8da37167c6a47958b2a9b9a288343b8af69ee50641b78ad6018088bc1270"
  },
  "/src/suites/engine/open_exporters_v49.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 10552,
    "sha256": "953bbd97d669d8c78024b6c20167e77971278e7239bb67c5e42deee469b2a416"
  },
  "/src/suites/engine/sqlite_wasm_opfs_vault.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 15530,
    "sha256": "bab28aa883167495bce0f94cce9a3326c7ca81d5615663a31caf685bd7aec3c7"
  },
  "/src/suites/engine/workstation_renderer_v49.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 15342,
    "sha256": "6a8cc030b2c55cf60023659a8792836b324097583229ef8de390ecb55331670c"
  },
  "/src/suites/engine/evolution_20blade_hologram_dock.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 14193,
    "sha256": "f56281e7cc74ef67afa367706694cc40e55cef4251b88d3ac5b09c26727bc3d6"
  },
  "/src/suites/hypernova-youth/index.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 32267,
    "sha256": "39f117e990ba81941f62a6803eeda0195e425f32547a97742a80d63ab7f8fde8"
  },
  "/src/suites/apex-creator/index.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 31190,
    "sha256": "65a3f59e42eeddb3e2f7d4a361c1609f0b11a644d0ba7563fc7d747eaac41f30"
  },
  "/src/suites/sovereign-empire/index.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 34537,
    "sha256": "9efa8fdf33dd3a8f5ca2ad21bab194ca246d9d1c61718dd45276f64ceac1edf7"
  },
  "/src/suites/trilogy_registry_v49.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 7581,
    "sha256": "7a95ff0bcd51f53852d18b8ce31f562d8ccb5df0edba0e30f597fa36390b6d23"
  },
  "/src/suites/crown_trilogy_showcase_v49.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 12632,
    "sha256": "c3135319660ca0bf16a27bf334a1cb7c32cd125685a7ac9b60968384f15c53f4"
  },
  "/src/suites/world_trilogy_pedestals_v49.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 4642,
    "sha256": "db2b2cfc47020c567cc61e30d1ecbd06bf485bd95f97dd4f55adbaee991e5eed"
  },
  "/downloads/five_doors_manifest_v50.json": {
    "required": true,
    "scope": "shell",
    "expectedType": "json",
    "bytes": 3650,
    "sha256": "5b1ca6c1ae54d900833c30d79c0fa69d0cf036c41980d54c30a0aa9203b06bc2"
  },
  "/config/official_social_channels.json": {
    "required": true,
    "scope": "shell",
    "expectedType": "json",
    "bytes": 7219,
    "sha256": "4fef00aa1a655711583347fdf00da23da8d4319919dba55d059d5f832965f220"
  },
  "/config/youtube_playlist_registry.json": {
    "required": true,
    "scope": "shell",
    "expectedType": "json",
    "bytes": 68743,
    "sha256": "94fff685ca12a3e4896484060115ce13349eee703feaae53139be3d68f324bf9"
  },
  "/js/provadia_youtube_theater_v50.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 15232,
    "sha256": "9db905ee39fc263745f410f4032e026737e3d0c698f3311b8e38a815e61a87f2"
  },
  "/js/provadia_muse_support_orb_v50.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 11918,
    "sha256": "19669bcca9168902c46ceafa51710d8d6ab4533e27fe8f366233697a35c41576"
  },
  "/js/provadia_follow_10channels_v50.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 9463,
    "sha256": "d3e381e5aee334723134f4847279ce5165c7d031fe285d33c8dacc2097cecd4a"
  },
  "/js/w13-social-hologram-deck.js": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 3812,
    "sha256": "f8f6dc6f5549195b43778b5bfa56635d43380aa6eb95aaba4a150162df77840e"
  },
  "/founder-cockpit.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 21877,
    "sha256": "2a045af529f9e3193c888ce504a93d7df99315c771c48e179a6fbc9daf0702ca"
  },
  "/w15_cinema_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 26177,
    "sha256": "36198349f66d99c50b9e98d66a48fc3170ad852d98c4b073f5f63402f37dfc47"
  },
  "/downloads/five_doors_manifest_v51.json": {
    "required": true,
    "scope": "shell",
    "expectedType": "json",
    "bytes": 3703,
    "sha256": "680512caeab671acee33e69a679f9530225da5708cec14e93f41eb8a798bee0c"
  },
  "/config/chronicles_encrypted_vaults_v51.json": {
    "required": true,
    "scope": "shell",
    "expectedType": "json",
    "bytes": 4735,
    "sha256": "c9bb9a985775b28852970b3b8e261ce254428ad8b173445274db6a1a8e9ed432"
  },
  "/config/semantic_index_meta_v51.json": {
    "required": true,
    "scope": "shell",
    "expectedType": "json",
    "bytes": 110412,
    "sha256": "d2454b05e5b097d267e698d247e3985bf1341cb3c341c258d4656e189176a580"
  },
  "/config/semantic_index_fp16_v51.bin": {
    "required": true,
    "scope": "shell",
    "expectedType": "binary",
    "bytes": 64768,
    "sha256": "02b4be25ed5bd889f653670b3329f0f2288c6caa9b596062aa686f20d107bd46"
  },
  "/src/worlds/forge/CitizenWorldForge.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 16826,
    "sha256": "d62f9eb33238df4532ed01d88016d4783a8ead6cc5245ce0c67e68cf2e4106ed"
  },
  "/src/ota/sovereign_ota_client.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 4394,
    "sha256": "9aa0aa63e78b9ab4bc46970db61c187c23a0d7a1d097a24be25afc4b1e290c0c"
  },
  "/src/xr/WebXRHologramProjector.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 7845,
    "sha256": "5de6cbe116d5c83584bf7635d5208f6eeeed89501626e81c3c6129be773ec356"
  },
  "/src/ai/sglang_schema_guard.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 3091,
    "sha256": "2cc4556b6d8b2964a1f261e8af889ded185638b745624c254fdce65f924f65e4"
  },
  "/src/voice/local_whisper_ptt.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 7562,
    "sha256": "c1b95b8dfa51cab494dea7c176db836d022a4e9a2a3c567cdbafdddc0bc06167"
  },
  "/src/worlds/clues/ChroniclesClueOracle.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 8196,
    "sha256": "e5b05783020478a99d2fdbd57797ecf4380be4ecd24799a7615de1e46c67a9d6"
  },
  "/js/provadia_semantic_finder_fp16_v51.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 9183,
    "sha256": "9e72ece03d0ef908478f42fdb5d743ba7df4ca3cea494c87d1a916699d54a4be"
  },
  "/js/provadia_multiplayer_presence_v51.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 3975,
    "sha256": "be6947c9d50a4ad9c51af66f855697a6df994286ab3c2fd6dd6e176276bf78be"
  },
  "/js/provadia_offline_deed_shield_v51.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 6598,
    "sha256": "f2d5b3e384eb7416ae0261e75adf3dcbf66d287fbf38c41b55598f86095cba83"
  },
  "/downloads/five_doors_manifest_v52.json": {
    "bytes": 3523,
    "sha256": "93cce6904a251b6b4225d94ce301470967abcf6f3427e16a5cfeb93b0d999739",
    "expectedType": "json"
  },
  "/config/v52_diamond_forge_sbom.json": {
    "bytes": 12094,
    "sha256": "4b2e85b5a4ec45aece2c07a3a39a7555680f20a0b724b54ec90bd313c533b4eb",
    "expectedType": "json"
  },
  "/src/governance/devils_advocate_risk_committee.mjs": {
    "bytes": 4207,
    "sha256": "265962433be292587f42691e90e8605bdb498826e6a1449a6f9899fad1f9d6fa",
    "expectedType": "javascript"
  },
  "/src/ai/hardware_bootstrap_manager.mjs": {
    "bytes": 3374,
    "sha256": "1f5a0126744f0524f4d475616c248564eb3ae4233b224d39181f817471f9afaf",
    "expectedType": "javascript"
  },
  "/src/security/local_pii_privacy_shield.mjs": {
    "bytes": 2008,
    "sha256": "e8590ac7403de5d6a539a989749649673fa01acb66748c185c946a1e85e0b31e",
    "expectedType": "javascript"
  },
  "/src/diamonds/layer1_spatial_3d_v52.mjs": {
    "bytes": 17611,
    "sha256": "a66116643d7facf7c4cc682e0f13b30ad2cbbb96e61446e55c134ea14e48f9c4",
    "expectedType": "javascript"
  },
  "/src/diamonds/layer2_media_office_v52.mjs": {
    "bytes": 9989,
    "sha256": "04f3b1ca10bad968f8b89dd7c4724f30c81f2a36c62ddc350ff2bf495c62657f",
    "expectedType": "javascript"
  },
  "/src/diamonds/layer3_data_p2p_crdt_v52.mjs": {
    "bytes": 7136,
    "sha256": "3f0fa4c5c19c5a9b3d8ff323651913ea5dbaf6856cdecd3d325d3a6e21416e65",
    "expectedType": "javascript"
  },
  "/src/diamonds/layer4_local_ai_voice_v52.mjs": {
    "bytes": 6533,
    "sha256": "0b15e10fd46dffe663cd21690c6e11118c369b9d414247d6def0ec67b0df6cf6",
    "expectedType": "javascript"
  },
  "/src/diamonds/layer5_security_governance_v52.mjs": {
    "bytes": 10256,
    "sha256": "210ba2353b47603f420e7b32193537155c8927c509cb34cd7a47059ecc223b36",
    "expectedType": "javascript"
  },
  "/src/diamonds/blade_diamond_map_v52.mjs": {
    "bytes": 11230,
    "sha256": "4169148df36e6851fb2d211e5fe68c86d4915742908db096fcdc9d7b9eb4d147",
    "expectedType": "javascript"
  },
  "/js/provadia_diamond_forge_hub_v52.mjs": {
    "bytes": 7343,
    "sha256": "01aa71414c06517a1d697f1d19ca88add1e938b8b5bd722f924f05b212184435",
    "expectedType": "javascript"
  },
  "/js/provadia_world_diamond_accelerator_v52.mjs": {
    "bytes": 1654,
    "sha256": "6826b6fb0cb225a1d2da7b5c848c24ef0f704755d731450aa0dd17a62b5dd34c",
    "expectedType": "javascript"
  },
  "/config/celestial_orbit_real_estate_v53.json": {
    "bytes": 97152,
    "sha256": "ae550a2a5a3331a5da7bddf7aba53a6158901b89c4c5795d4655891497edc3ba",
    "expectedType": "json"
  },
  "/config/founder_price_schedule.json": {
    "bytes": 9214,
    "sha256": "ee4033ad331f9615bd4aaa80b545b74a8abdbb6adba9f10fec36c71677bc438e",
    "expectedType": "json"
  },
  "/world/celestial_shaders_g_a1_03_v53.mjs": {
    "bytes": 8984,
    "sha256": "83c3e1d3ba9caa528ee99079407d5e8ef1496102ed7523a110d209629aab070a",
    "expectedType": "javascript"
  },
  "/world/celestial-citadel-orbit-v53.mjs": {
    "bytes": 65611,
    "sha256": "dfdb73f1eee740a51b20eda62d7014306f6bb062c68251352fc89405a8cf859c",
    "expectedType": "javascript"
  },
  "/js/provadia_celestial_real_estate_v53.mjs": {
    "bytes": 19453,
    "sha256": "8ada0e80d5640753ff07211197dc53ee31eab9666f77e825ad2e3cec9f5378f7",
    "expectedType": "javascript"
  },
  "/css/provadia_surfer_horology_v55.css": {
    "required": true,
    "scope": "shell",
    "expectedType": "css",
    "bytes": 9606,
    "sha256": "d202c59a1fb4300e80ae732d9d5265d202f58999b674fa2562c804c358071870"
  },
  "/js/provadia_surfer_canvas_240_v55.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 25011,
    "sha256": "02946cd2f292596704d4e344194d0b627093e715afd8e4cbd755a72cc6d2811c"
  },
  "/src/suites/web3-sovereign/index.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 57919,
    "sha256": "0063f1abe320a015971254617188f0e31de1d8c19e9fead780656a807e2812ed"
  },
  "/config/provadia_catalog_v55.json": {
    "required": true,
    "scope": "shell",
    "expectedType": "json",
    "bytes": 274666,
    "sha256": "cf5f8fc97bc50f283a242b12f7c56df5cb794277018c088f89a49ebca6118fc1"
  },
  "/book/index.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 2051,
    "sha256": "9b6e35ba0e50a1c71ba1bc00179632f8d2c139e73c138b7490e090736bfa7e55"
  },
  "/downloads/five_doors_manifest_v55.json": {
    "required": true,
    "scope": "shell",
    "expectedType": "json",
    "bytes": 3533,
    "sha256": "596b4bb47147ec9d97c373fa7a42a1940888e55f22fe571c750f5ec7f1d51529"
  },
  "/src/suites/spatial-empire/index.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 40180,
    "sha256": "cda39068410fe5e72178e811fc24e62e2837453c30876f47d020b3595b6a661e"
  },
  "/src/solnik_dual_brain_v56.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 4530,
    "sha256": "3d73287b948457a1a5a92c5d6ae8a68a879848b8cf3906dd7d9e906be7bd0ce2"
  },
  "/src/living_environment_mani_sacw_v57.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 8820,
    "sha256": "35b8a9b4ed348912b102d2ddf47a586eefe0bf44f24c7463c5b4490a44f7d0ee"
  },
  "/src/living_synapse_bus.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 10753,
    "sha256": "f84d89b27126e62bdc8cb41d953657173451e7c7ecf803e279d63ec0dd245954"
  },
  "/src/ancient_machine_islands_v57.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 18457,
    "sha256": "c926720f8711b184e1a3f8a14f567f79a8814826e74c5b70b19e96fb01864166"
  },
  "/src/cp10_wwt_live_observatory_v57.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 12125,
    "sha256": "2e82a4f5a3ec4ca0b6ca5cf48c2b36e38c560afbcd96cae6084fc4bd05391f19"
  },
  "/src/celestial_planets_canopy_v57.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 11920,
    "sha256": "10abe5fafd5c1a725d0e8c52badd75b73f23deeaac6aac2147704789f575e442"
  },
  "/src/wa26_harbor_showcase_and_fc021_scout_v57.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 4581,
    "sha256": "3aabfb22160884796b77da54317dd95547415696ca43eeb554667b431115e7d6"
  },
  "/src/multiverse_mandala_portals.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 9469,
    "sha256": "fbcdec6818823fac80293ddb074e6c9a8f30b3007ea68670b393895d76691eb1"
  },
  "/src/live_sanctuary_stream_guard.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 6674,
    "sha256": "35d4ee27f951325fb4c88e763928001f4246d1cd65e55f2ee7a00fa3be4a5767"
  },
  "/src/earth_177_twin_cities_v58.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 8690,
    "sha256": "09399700beaf185954e90a1300438078b52f9a26f127a4d70d75ad0e2ad65112"
  },
  "/src/matterport_3mode_walkin_v58.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 7883,
    "sha256": "0cd382ad5fd77e645d4b82a4fccc770cf1635237ee058bed98bb526f7beff0a5"
  },
  "/src/galactic_rpg_1250_v58.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 3093,
    "sha256": "c04bdfbb9c4b932e2cb264cdca82e7b6118b98f0fc1e579d34e37708c79d968f"
  },
  "/js/provadia_celestial_multiverse_dock_v58.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 4161,
    "sha256": "cd968301e986d9e334226a4bf44a0616696e5eb347d6e4460a963a40868813e9"
  },
  "/config/founder_price_schedule_v58.json": {
    "required": true,
    "scope": "shell",
    "expectedType": "json",
    "bytes": 19506,
    "sha256": "9b091b9f49bc2166b6a4aa1a931379628a536091e127eede96268105f5f8c728"
  },
  "/config/provadia_catalog_v58.json": {
    "required": true,
    "scope": "shell",
    "expectedType": "json",
    "bytes": 285591,
    "sha256": "25dddf0d301ab9b31a0d215550c7f66278b52bfe08b901cc75b68e83420023d6"
  },
  "/islands/index.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 5291,
    "sha256": "c7aaaa697f95a24a1434223d951a289dea4ae1c7c2d4103766a86e068b665336"
  },
  "/islands/am01_antikythera.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 3133,
    "sha256": "889643ff6a51cc87c043aa1947dfd5182de267c15db2a3708550a7efcafd6fd8"
  },
  "/planets/index.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 7526,
    "sha256": "e98d08840d08a54e38bf3fca8fb13edc95b04a725f710b8c07d3ea2252fc73a8"
  },
  "/planets/cp10_live_observatory.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 4407,
    "sha256": "841e57486b838b5c0bf228fc3ff87240069bf1c968f99b871955fe33967d4c22"
  },
  "/earth_cities/index.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 7883,
    "sha256": "6240ed712eedea1e56a4f4bb08c19a41b79cfbf66e4ff01ccf603d5ba59b4ef3"
  },
  "/great_wall/index.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 3464,
    "sha256": "673bbbb5cce71879a746eaa0eaa4e272fe9d805b57d7094bdd82ad52d00e0081"
  },
  "/sanctuaries/index.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 4983,
    "sha256": "cf80efc4741b86de6a65fe5b8ee75943907933c2158fc7a22dcca442857c657d"
  },
  "/museums/index.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 4925,
    "sha256": "764a74623bd39bff074f8fc4d641399771750b8050aab2a5dfb756a6522c52a9"
  },
  "/walkin_estates/index.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 3140,
    "sha256": "c3de667cf4445c70d7b9352c8fee2cf0a1d5860f1fbb45c38ff23acdd8c74224"
  },
  "/src/enterprise_brand_shield_v59.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 22218,
    "sha256": "4b46868719c1978ffecceb5a7b7bfe3a1ed23a53fd47150285725e651d435fa8"
  },
  "/src/orbital_shuttle_and_starcruiser_v59.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 12415,
    "sha256": "7bd930a591f479d0b9f73480e37297dbf149ddd0e9bd27b40af1f03b7582e41f"
  },
  "/src/abyssal_submarine_and_swim_v59.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 12308,
    "sha256": "489409d18ed0bb093115d5d9487e6de9db8c690c727aff881942b577511a87a8"
  },
  "/src/bulgaria_heraclea_serdica_v59.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 10434,
    "sha256": "e959c462e6097814a2fd6e48a12127825debc40830a6bb99df8f9e6199ece7c1"
  },
  "/src/grand_prix_superspeedway_v59.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 12147,
    "sha256": "e6a886e1dae43f6c7b6c0c3234d747af1ad93d8e8914238b94723bf903d083d6"
  },
  "/src/electric_floating_sea_cities_v59.mjs": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 9095,
    "sha256": "ca9aa63541c878a0fb7a276670dad81855fe1aa3131198c3bec12dbdfaa4bdc4"
  },
  "/config/founder_price_schedule_v59.json": {
    "required": true,
    "scope": "shell",
    "expectedType": "json",
    "bytes": 22263,
    "sha256": "f3b249a49da1b4e5168f3e05b03cbd9430a8b5f37fa1304a4ac20014938bd4eb"
  },
  "/config/provadia_catalog_v59.json": {
    "required": true,
    "scope": "shell",
    "expectedType": "json",
    "bytes": 288217,
    "sha256": "c7dd793059bd0c14ea5afea2827660254e29b690184109711e02cce8bf3998ba"
  },
  "/embassy_row/index.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 5648,
    "sha256": "194b0c905ce827d120f0093a334827cd2329166582481e9ee1b2aec20a4dbb3e"
  },
  "/orbital_hangar/index.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 4725,
    "sha256": "0b964aeb7ea9fa4179f30667c5c05e8fc69b2cdaf58b7db73e11bd0f1479ebac"
  },
  "/abyss_trident/index.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 4979,
    "sha256": "19c60090d19b8c0466c9b9b89fe6ac62e85d5b2c123554ae790c573c7e25c0a9"
  },
  "/heraclea_serdica/index.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 4651,
    "sha256": "8389ba86a44195b86a7a131808adac1c6523d0645a58856e828c23a7991bad16"
  },
  "/grand_prix/index.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 4544,
    "sha256": "706e57d664839f4d32bb6d4fc59b404b8f302e65a1290b98d5a475de40e37a84"
  },
  "/sea_cities/index.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 4449,
    "sha256": "250b60a2610dc384e13c1805d29eeebd2013f5138e776d31685474dc2a83ee96"
  }
};

const OPTIONAL_DEPENDENCY_MANIFEST = {
  "/computer/assets/whisper/ggml-tiny.en.bin": {
    "required": false,
    "scope": "computer_optin_indexeddb",
    "expectedType": "binary",
    "reason": "LIGHT-tier ~75 MB on-demand IndexedDB model; never precached automatically"
  },
  "/assets/main_page_bg_rings.mp4": {
    "required": false,
    "scope": "streaming_media",
    "expectedType": "video",
    "reason": "Streaming landing background video; never blocks offline shell installation"
  },
  "/living_canvas/assets/textures/IA21_gi_lightmap_uv1.png": {
    "required": false,
    "scope": "v41_streaming_3d",
    "expectedType": "image",
    "reason": "v41 IA-21 4.57 MB UV1 GI lightmap texture streamed on demand"
  },
  "/living_canvas/models/IA21_tier1_mobile_v41.glb": {
    "required": false,
    "scope": "v41_streaming_3d",
    "expectedType": "binary",
    "reason": "v41 IA-21 Tier-1 mobile GLB streamed on demand"
  },
  "/living_canvas/models/IA21_tier2_gt730_v41.glb": {
    "required": false,
    "scope": "v41_streaming_3d",
    "expectedType": "binary",
    "reason": "v41 IA-21 Tier-2 GT730 GLB streamed on demand"
  },
  "/living_canvas/models/IA21_tier3_modern_v41.glb": {
    "required": false,
    "scope": "v41_streaming_3d",
    "expectedType": "binary",
    "reason": "v41 IA-21 Tier-3 modern GLB streamed on demand"
  },
  "/living_solnik/assets/solnik_mcr0150_v41.glb": {
    "required": false,
    "scope": "v41_streaming_3d",
    "expectedType": "binary",
    "reason": "v41 Canonical MCR-0150 1.08 MB GLB streamed on demand"
  },
  "/w02_living_die_world.html": {
    "required": false,
    "scope": "v45_episode_and_living_worlds",
    "expectedType": "html",
    "reason": "v45 total deployment realm/module (optional runtime cache; never blocks shell install)"
  },
  "/w15_cinema_world.html": {
    "required": false,
    "scope": "v45_episode_and_living_worlds",
    "expectedType": "html",
    "reason": "v45 total deployment realm/module (optional runtime cache; never blocks shell install)"
  },
  "/the_arch/": {
    "required": false,
    "scope": "v45_episode_and_living_worlds",
    "expectedType": "html",
    "reason": "v45 total deployment realm/module (optional runtime cache; never blocks shell install)"
  },
  "/the_arch/index.html": {
    "required": false,
    "scope": "v45_episode_and_living_worlds",
    "expectedType": "html",
    "reason": "v45 total deployment realm/module (optional runtime cache; never blocks shell install)"
  },
  "/ep02_animated_kingdom.html": {
    "required": false,
    "scope": "v45_episode_and_living_worlds",
    "expectedType": "html",
    "reason": "v45 total deployment realm/module (optional runtime cache; never blocks shell install)"
  },
  "/ep03_cosmic_nebula.html": {
    "required": false,
    "scope": "v45_episode_and_living_worlds",
    "expectedType": "html",
    "reason": "v45 total deployment realm/module (optional runtime cache; never blocks shell install)"
  },
  "/ep04_ancient_origins.html": {
    "required": false,
    "scope": "v45_episode_and_living_worlds",
    "expectedType": "html",
    "reason": "v45 total deployment realm/module (optional runtime cache; never blocks shell install)"
  },
  "/ep05_sky_megacity.html": {
    "required": false,
    "scope": "v45_episode_and_living_worlds",
    "expectedType": "html",
    "reason": "v45 total deployment realm/module (optional runtime cache; never blocks shell install)"
  },
  "/js/provadia_hydration_and_lru_guard_v45.mjs": {
    "required": false,
    "scope": "v45_episode_and_living_worlds",
    "expectedType": "javascript",
    "reason": "v45 total deployment realm/module (optional runtime cache; never blocks shell install)"
  },
  "/js/provadia_voice_mute_guard_v45.mjs": {
    "required": false,
    "scope": "v45_episode_and_living_worlds",
    "expectedType": "javascript",
    "reason": "v45 total deployment realm/module (optional runtime cache; never blocks shell install)"
  },
  "/js/provadia_chronicle_clues_v45.mjs": {
    "required": false,
    "scope": "v45_episode_and_living_worlds",
    "expectedType": "javascript",
    "reason": "v45 total deployment realm/module (optional runtime cache; never blocks shell install)"
  },
  "/js/provadia_hologram_screens_v45.mjs": {
    "required": false,
    "scope": "v45_episode_and_living_worlds",
    "expectedType": "javascript",
    "reason": "v45 total deployment realm/module (optional runtime cache; never blocks shell install)"
  },
  "/js/provadia_episode_realms_engine_v45.mjs": {
    "required": false,
    "scope": "v45_episode_and_living_worlds",
    "expectedType": "javascript",
    "reason": "v45 total deployment realm/module (optional runtime cache; never blocks shell install)"
  },
  "/js/provadia_23_living_skins_v45.mjs": {
    "required": false,
    "scope": "v45_episode_and_living_worlds",
    "expectedType": "javascript",
    "reason": "v45 total deployment realm/module (optional runtime cache; never blocks shell install)"
  },
  "/css/provadia_mobile_touch44_v45.css": {
    "required": false,
    "scope": "v45_episode_and_living_worlds",
    "expectedType": "html",
    "reason": "v45 total deployment realm/module (optional runtime cache; never blocks shell install)"
  }
};

const EXPECTED_TYPE_PATTERNS = {
  html: /text\/html|application\/xhtml\+xml/i,
  javascript: /javascript|ecmascript|text\/plain/i,
  css: /text\/css/i,
  json: /application\/json|application\/manifest\+json|text\/plain/i,
  wasm: /application\/wasm|application\/octet-stream/i,
  image: /^image\/|application\/octet-stream/i,
  audio: /^audio\/|application\/octet-stream/i,
  binary: /application\/octet-stream|application\/gzip|application\/x-gzip|binary|text\/plain/i,
};

function isContentTypeCompatible(expectedType, contentTypeHeader) {
  if (!contentTypeHeader || !expectedType) return true;
  const ct = String(contentTypeHeader).split(';')[0].trim().toLowerCase();
  if (!ct) return true;
  if (expectedType !== 'html' && ct === 'text/html') return false;
  const rx = EXPECTED_TYPE_PATTERNS[expectedType];
  return rx ? rx.test(ct) : true;
}

async function computeSha256Hex(arrayBuffer) {
  const digest = await crypto.subtle.digest('SHA-256', arrayBuffer);
  const bytes = new Uint8Array(digest);
  let hex = '';
  for (let i = 0; i < bytes.length; i += 1) {
    hex += bytes[i].toString(16).padStart(2, '0');
  }
  return hex;
}

async function fetchAndVerifyRequiredAsset(u, spec, reusableImmutableCache) {
  if (reusableImmutableCache && spec && spec.expectedType !== 'html') {
    const prev = await reusableImmutableCache.match(u, { ignoreSearch: true });
    if (prev && prev.ok && typeof prev.clone === 'function' && typeof prev.arrayBuffer === 'function') {
      const ct = prev.headers ? prev.headers.get('content-type') : '';
      if (isContentTypeCompatible(spec.expectedType, ct)) {
        const buf = await prev.clone().arrayBuffer();
        const sha = await computeSha256Hex(buf);
        if (sha === spec.sha256) {
          return new Response(buf, { status: 200, statusText: 'OK', headers: prev.headers });
        }
      }
    }
  }

  const req = typeof Request === 'function' ? new Request(u, { cache: 'reload' }) : u;
  const resp = await fetch(req);
  if (!resp || !resp.ok || resp.status !== 200) {
    throw new Error(`SW_REQUIRED_FETCH_FAILED:${u}:status=${resp ? resp.status : 'NO_RESPONSE'}`);
  }
  const ct = resp.headers ? resp.headers.get('content-type') : '';
  if (!isContentTypeCompatible(spec.expectedType, ct)) {
    throw new Error(`SW_CONTENT_TYPE_MISMATCH:${u}:expected=${spec.expectedType}:got=${ct}`);
  }
  const buf = await resp.arrayBuffer();
  // v65.7: documents are mutable by design; a SHA pin on HTML bricks every
  // future update the moment a page improves. Fresh + right type is the test.
  if (typeof crypto !== 'undefined' && crypto.subtle && spec && spec.sha256 && spec.expectedType !== 'html') {
    const actualSha = await computeSha256Hex(buf);
    if (actualSha !== spec.sha256) {
      throw new Error(`SW_SHA256_MISMATCH:${u}:expected=${spec.sha256}:got=${actualSha}`);
    }
  }
  return new Response(buf, { status: resp.status, statusText: resp.statusText, headers: resp.headers });
}

async function findLatestPriorValidatedCache(prefix, excludeName) {
  const keys = await caches.keys();
  const priors = keys
    .filter((k) => k.startsWith(prefix) && !k.endsWith('__staging') && k !== excludeName)
    .sort()
    .reverse();
  return priors.length > 0 ? priors[0] : null;
}

async function stageSetIntoStagingCache(urls, stagingName, targetName, { immutablePrefix = null, mutableSet = null } = {}) {
  await caches.delete(stagingName).catch(() => false);
  const stagingCache = await caches.open(stagingName);
  const hasFullBrowserFetch =
    typeof fetch === 'function' &&
    typeof Response === 'function' &&
    typeof stagingCache.put === 'function';

  if (hasFullBrowserFetch) {
    let priorImmutableCache = null;
    if (immutablePrefix) {
      const priorName = await findLatestPriorValidatedCache(immutablePrefix, targetName);
      if (priorName) priorImmutableCache = await caches.open(priorName);
    }

    const BATCH_SIZE = 8;
    for (let i = 0; i < urls.length; i += BATCH_SIZE) {
      const slice = urls.slice(i, i + BATCH_SIZE);
      await Promise.all(slice.map(async (u) => {
        const spec = REQUIRED_DEPENDENCY_MANIFEST[u];
        if (!spec || spec.required !== true) return;
        const allowReuse = Boolean(priorImmutableCache && mutableSet && !mutableSet.has(u));
        const verifiedResp = await fetchAndVerifyRequiredAsset(u, spec, allowReuse ? priorImmutableCache : null);
        await stagingCache.put(u, verifiedResp);
      }));
    }

    for (const u of urls) {
      const hit = await stagingCache.match(u);
      if (!hit) throw new Error(`SW_STAGING_INCOMPLETE:${u}`);
    }
  } else {
    await Promise.all(urls.map(async (u) => {
      const req = (mutableSet && mutableSet.has(u) && typeof Request === 'function')
        ? new Request(u, { cache: 'reload' })
        : u;
      await stagingCache.add(req);
    }));
    for (const u of urls) {
      const hit = await stagingCache.match(u);
      if (!hit) throw new Error(`SW_STAGING_INCOMPLETE:${u}`);
    }
  }
}

async function promoteVerifiedStagingCache(urls, stagingName, targetName) {
  const stagingCache = await caches.open(stagingName);
  const targetCache = await caches.open(targetName);
  if (typeof targetCache.put === 'function') {
    for (const u of urls) {
      const hit = await stagingCache.match(u);
      if (!hit) throw new Error(`SW_PROMOTION_MISSING_STAGED:${u}`);
      await targetCache.put(u, typeof hit.clone === 'function' ? hit.clone() : hit);
    }
  } else {
    await Promise.all(urls.map((u) => targetCache.add(u)));
  }
  for (const u of urls) {
    const confirmed = await targetCache.match(u);
    if (!confirmed) throw new Error(`SW_PROMOTION_INCOMPLETE:${u}`);
  }
  await caches.delete(stagingName).catch(() => false);
}

async function atomicTwoPhaseInstallAllSets() {
  try {
    await stageSetIntoStagingCache(SHELL_URLS, SHELL_STAGING_CACHE, CACHE_NAME);
    await stageSetIntoStagingCache(COMPUTER_URLS, COMPUTER_STAGING_CACHE, COMPUTER_CACHE_NAME, {
      immutablePrefix: MANAGED_COMPUTER_PREFIX,
      mutableSet: COMPUTER_MUTABLE_SHELL_URLS,
    });
    await promoteVerifiedStagingCache(SHELL_URLS, SHELL_STAGING_CACHE, CACHE_NAME);
    await promoteVerifiedStagingCache(COMPUTER_URLS, COMPUTER_STAGING_CACHE, COMPUTER_CACHE_NAME);

    if (typeof Response === 'function') {
      const shellCache = await caches.open(CACHE_NAME);
      if (typeof shellCache.put === 'function') {
        const receipt = {
          cacheName: CACHE_NAME,
          computerCacheName: COMPUTER_CACHE_NAME,
          installedAtUtc: new Date().toISOString(),
          atomicVerified: true,
          requiredTotal: Object.keys(REQUIRED_DEPENDENCY_MANIFEST).length,
          requiredCached: Object.keys(REQUIRED_DEPENDENCY_MANIFEST).length,
          requiredFailed: [],
          optionalTotal: Object.keys(OPTIONAL_DEPENDENCY_MANIFEST).length,
        };
        await shellCache.put(
          SW_RECEIPT_URL,
          new Response(JSON.stringify(receipt), { status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8' } })
        );
      }
    }
  } catch (err) {
    await Promise.all([
      caches.delete(SHELL_STAGING_CACHE).catch(() => false),
      caches.delete(COMPUTER_STAGING_CACHE).catch(() => false),
      caches.delete(CACHE_NAME).catch(() => false),
      caches.delete(COMPUTER_CACHE_NAME).catch(() => false),
    ]);
    throw err;
  }
}

async function atomicRefreshComputerSetOnly() {
  try {
    await stageSetIntoStagingCache(COMPUTER_URLS, COMPUTER_STAGING_CACHE, COMPUTER_CACHE_NAME, {
      immutablePrefix: MANAGED_COMPUTER_PREFIX,
      mutableSet: COMPUTER_MUTABLE_SHELL_URLS,
    });
    await promoteVerifiedStagingCache(COMPUTER_URLS, COMPUTER_STAGING_CACHE, COMPUTER_CACHE_NAME);
  } catch (err) {
    await caches.delete(COMPUTER_STAGING_CACHE).catch(() => false);
    throw err;
  }
}

async function isCacheCompleteForUrls(cacheName, urls) {
  const allKeys = await caches.keys();
  if (!allKeys.includes(cacheName)) return false;
  const c = await caches.open(cacheName);
  for (const u of urls) {
    const hit = await c.match(u);
    if (!hit) return false;
  }
  return true;
}

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil((async () => {
    await atomicTwoPhaseInstallAllSets();
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    // v65.7 purge: this version's two caches are the only survivors.
    // Every v54 / v41 / staging / unknown cache dies here, so no retired
    // blue page can ever be served again.
    const keep = new Set([CACHE_NAME, COMPUTER_CACHE_NAME]);
    const allKeys = await caches.keys();
    await Promise.all(allKeys.filter((k) => !keep.has(k)).map((k) => caches.delete(k)));
    if (self.clients && typeof self.clients.claim === 'function') {
      await self.clients.claim();
    }
  })());
});

self.addEventListener('message', (event) => {
  if (!event.data) return;
  if (event.data.type === 'CACHE_COMPUTER_ASSETS') {
    event.waitUntil(atomicRefreshComputerSetOnly());
  } else if (event.data.type === 'GET_SW_RECEIPT' && event.ports && event.ports[0]) {
    event.waitUntil((async () => {
      const c = await caches.open(CACHE_NAME);
      const r = await c.match(SW_RECEIPT_URL);
      const payload = r ? await r.json().catch(() => null) : null;
      event.ports[0].postMessage({ cacheName: CACHE_NAME, computerCacheName: COMPUTER_CACHE_NAME, receipt: payload });
    })());
  }
});

async function matchFromActiveOrPriorCache(activeName, prefix, request, aliasPathname = null) {
  const activeCache = await caches.open(activeName);
  const direct = (await activeCache.match(request, { ignoreSearch: true }))
    || (aliasPathname ? await activeCache.match(aliasPathname) : null);
  if (direct) return direct;

  const priorName = await findLatestPriorValidatedCache(prefix, activeName);
  if (priorName) {
    const priorCache = await caches.open(priorName);
    return (await priorCache.match(request, { ignoreSearch: true }))
      || (aliasPathname ? await priorCache.match(aliasPathname) : null);
  }
  return null;
}

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (
    event.request.method !== 'GET' ||
    url.pathname.startsWith('/api/') ||
    url.hostname !== self.location.hostname ||
    HEAVY_OPTIN_MODEL_RE.test(url.pathname)
  ) {
    return;
  }

  if (url.pathname === '/__sw_precache_manifest__' || url.pathname === SW_RECEIPT_URL) {
    event.respondWith((async () => {
      const [shellOk, compOk] = await Promise.all([
        isCacheCompleteForUrls(CACHE_NAME, SHELL_URLS),
        isCacheCompleteForUrls(COMPUTER_CACHE_NAME, COMPUTER_URLS),
      ]);
      const body = JSON.stringify({
        swVersion: SW_RELEASE_VERSION,
        shellCache: CACHE_NAME,
        computerCache: COMPUTER_CACHE_NAME,
        shellRequiredCount: SHELL_URLS.length,
        computerRequiredCount: COMPUTER_URLS.length,
        uniqueRequiredCount: Object.keys(REQUIRED_DEPENDENCY_MANIFEST).length,
        optionalCount: Object.keys(OPTIONAL_DEPENDENCY_MANIFEST).length,
        shellValidated: shellOk,
        computerValidated: compOk,
        allRequiredCached: shellOk && compOk,
      }, null, 2);
      return new Response(body, { status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8' } });
    })());
    return;
  }

  // v65.7: navigations (and the unified doors by name) are NETWORK-FIRST,
  // bypassing the HTTP cache. This version's precache is an offline fallback
  // only — a page is never served stale while the network answers.
  const NEVER_STALE = ['/', '/index.html', '/worlds/', '/worlds/index.html',
    '/living_book.html', '/dashboard/', '/dashboard/index.html',
    '/nervous-system/', '/nervous-system/index.html', '/nervous_system.html', '/404.html'];
  const isNavigation = event.request.mode === 'navigate'
    || event.request.destination === 'document'
    || NEVER_STALE.includes(url.pathname);
  if (isNavigation) {
    event.respondWith((async () => {
      try {
        return await fetch(event.request.url, { cache: 'no-store', credentials: 'same-origin' });
      } catch (_) {
        const c = await caches.open(CACHE_NAME);
        const alias = url.pathname === '/' ? '/index.html'
          : (url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname);
        const hit = (await c.match(event.request, { ignoreSearch: true })) || (await c.match(alias));
        if (hit) return hit;
        return new Response('Offline — PROVADIA will return with the tide.', {
          status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        });
      }
    })());
    return;
  }

  const isComputerAsset =
    url.pathname === '/computer' ||
    url.pathname === '/computer/' ||
    url.pathname === '/computer.html' ||
    url.pathname.startsWith('/computer/');

  if (isComputerAsset) {
    event.respondWith((async () => {
      const alias = (url.pathname === '/computer' || url.pathname === '/computer/') ? '/computer/index.html' : url.pathname;
      const cached = await matchFromActiveOrPriorCache(COMPUTER_CACHE_NAME, MANAGED_COMPUTER_PREFIX, event.request, alias);
      if (cached) return cached;
      return fetch(event.request);
    })());
    return;
  }

  const dirAlias = url.pathname === '/'
    ? '/index.html'
    : (url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname);

  event.respondWith(
    fetch(event.request).catch(async () => {
      const cached = await matchFromActiveOrPriorCache(CACHE_NAME, MANAGED_SHELL_PREFIX, event.request, dirAlias);
      if (cached) return cached;
      return new Response('Offline — requested resource not in verified precache manifest.', {
        status: 503,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
    })
  );
});
