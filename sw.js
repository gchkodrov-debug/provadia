/* PROVADIA PWA Service Worker (v26.3 / v41.1 · Guardian G26-02 / V39-G01 Atomic Two-Phase Version-Isolated Update Protection)
 * Guarantees:
 *   1. Two-phase version-isolated staging for BOTH shell (145 assets) & computer (47 assets):
 *      stages into *__staging caches FIRST and commits BOTH target caches ONLY after 100% of required assets pass.
 *   2. Explicit required (183 unique URLs) vs optional (7) dependency maps with complete SHA-256 & MIME Content-Type verification.
 *   3. Fail-closed install: ANY failed fetch, bad HTTP status, wrong MIME type (e.g. HTML soft-404 on JS/WASM), or SHA-256 mismatch
 *      rolls back all new staging/target caches, NEVER calls skipWaiting(), and REJECTS install so the active SW & caches remain 100% intact.
 *   4. Non-destructive activate: preserves immediate prior validated working cache (N-1 rollback) AND all unrelated caches (outside managed prefixes).
 */
const SW_RELEASE_VERSION = '47.1.0';
const CACHE_NAME = 'provadia-shell-v47-1';
const COMPUTER_CACHE_NAME = 'provadia-computer-v41-1';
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
  "/api_static/workforce.json"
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
    "bytes": 204515,
    "sha256": "74922ad7d24c5d9eb157a23f185e1413cb87800ca49b968550725c18b8cf130a"
  },
  "/index.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 204515,
    "sha256": "74922ad7d24c5d9eb157a23f185e1413cb87800ca49b968550725c18b8cf130a"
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
    "bytes": 2304,
    "sha256": "4facc65e20e8d587cc785dec17ffc50f9ffd033f61979723844e601109d85035"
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
    "bytes": 15415,
    "sha256": "692d35952d4b2fd91ede6ac9a8224a2981d060a8229a5d7982053c4a1881bca4"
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
    "bytes": 100331,
    "sha256": "f7867876b051f94c631a9b8a25cbd1abaa43465f81dce6082698b8b80b598280"
  },
  "/ha_e01/": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 3657,
    "sha256": "beb60d8f27946369d9e3272cf8f5b9cacd0e80f71835b9dfdc147cffd816bfbe"
  },
  "/ha_e01/index.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 3657,
    "sha256": "beb60d8f27946369d9e3272cf8f5b9cacd0e80f71835b9dfdc147cffd816bfbe"
  },
  "/harmonic_atlas.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 991,
    "sha256": "ae29e49a107bf9d0380d3354b04e9865882cf64f1ed130a9a8de40c5882a3782"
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
    "bytes": 25920,
    "sha256": "a38f384b6f2a40c9fbcf78f8525b6fd67477db622594e9573206eed084df7ae4"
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
    "bytes": 80006,
    "sha256": "9d0d964e7e24f92af74e40fa3b00d1a43ee5db58668a89f02fd8271410a30f4a"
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
    "bytes": 24158,
    "sha256": "fcd12f0b69342cb07ed9f310e7dd06f637819a6e973412deb5ac646fd007b67f"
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
    "bytes": 32962,
    "sha256": "2e8ffbf0ae55d61dd504dee71db28d2691feee65e3cb2b4f173e917360acaa91"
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
    "bytes": 23120,
    "sha256": "8edc928bf9d9ed63925863012fec6965e74f9d27eb2e54b97680f7048681dea4"
  },
  "/mint/index.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 23120,
    "sha256": "8edc928bf9d9ed63925863012fec6965e74f9d27eb2e54b97680f7048681dea4"
  },
  "/mint.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 22963,
    "sha256": "ffea734c4d18032f11c61ead9d65a5f5e341f2c1c1fb99ca4963cab0870ca211"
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
    "bytes": 21794,
    "sha256": "93cdf8374013fad9c8c909a0a5ca427887ac560164ae4a63d76e705fe430e69b"
  },
  "/passport.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 21346,
    "sha256": "1bd516d3a1b6881adf408d99e40b4403255d4331ad9ac9bd7582b085435f5ce6"
  },
  "/tools/": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 5723,
    "sha256": "055a015ac8474975bde115aa89a25c1b4ef8313d0a07e3a391793fee87de0cb6"
  },
  "/tools/index.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 5723,
    "sha256": "055a015ac8474975bde115aa89a25c1b4ef8313d0a07e3a391793fee87de0cb6"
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
    "bytes": 37251,
    "sha256": "170898c210bcc6ba3c71c2d4d79debd6eeae80e635c2dc08c35573816c8fe144"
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
    "bytes": 25265,
    "sha256": "ba56b47ac07a2e519efb207ad289d1d98df602b37c514fc573f3e67d04fec73c"
  },
  "/contracts_22.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 34669,
    "sha256": "b3f8b045d0bc7cbe6294f07ffa58f97c422d2035038171e52cc746afdf453876"
  },
  "/coin.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 36830,
    "sha256": "410937e73b56938973312b32eadf4a195a1be74867ba2b0fd13c48fa05f04fd9"
  },
  "/wallet.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 26463,
    "sha256": "ff26ccbd9d342dcd72b2009c85c7c187a398cb3204609ad963f8085bbfdcde8a"
  },
  "/explorer.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 16451,
    "sha256": "21e28213bab0794dc8dbb7a2d81ef1a069c5ae1f65d3b5ceccb1e1d1ad3ca597"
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
    "bytes": 20696,
    "sha256": "b5d463127fc015d4fa95c79ad7ddf6ca2bf6cbbc33b258e948f59206d20f38db"
  },
  "/support_panel.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 21261,
    "sha256": "2aa9d4c522040631b72c4d6620729adeb8f3529987eec0f56e10b1b89f69cb49"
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
    "bytes": 17993,
    "sha256": "fafc8d618b9a76d6d6068ac26d7619a6c424deb1c9171461efdc025485392a5b"
  },
  "/w03_umbrella_galaxy_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 16772,
    "sha256": "bebf30c594e9e5ab96b8d521cfbbe757e74888c72660c060ff0fa34eaed7bb87"
  },
  "/w04_living_agora_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 16857,
    "sha256": "5ce8ed24b395e517a41daf2a50b232d46fa22987de0e70ef510ff6d227f06eda"
  },
  "/w05_chamber_of_possibilities_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 16165,
    "sha256": "6bb77a74c1c4860074e4ec392932264427d88793819652413380e78e7ec45b1c"
  },
  "/w06_software_factory_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 17247,
    "sha256": "6be652902eaf20d83828d7f3d8107ba28d06a7662cadcff8461115554a0c97d2"
  },
  "/w07_observatory_intelligence_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 17280,
    "sha256": "b5c008f3b2b97991257eb51b83a8779106c114009f1d4c1aac42a019d8aa23f7"
  },
  "/w08_time_machine_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 18267,
    "sha256": "b9324e5720d7ed629725e42c754f7036101849136c6da3977d884e138532ac16"
  },
  "/w09_chamber_of_trust_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 16603,
    "sha256": "08966c6e883b065c3444a7cb6dba2d43519f0d7e03ceb2224d5dcce8c59f1436"
  },
  "/w10_intelligence_universe_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 16515,
    "sha256": "65176a0b73190eb0c8114a7a606ffadf1305c94107d4bfdb65215244ebd2df2b"
  },
  "/w11_underground_mine_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 15649,
    "sha256": "3f440d58a6128603900fcf63c6d66e3f612677e566cf12c67233143dfc0c35a1"
  },
  "/w12_space_worlds_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 16268,
    "sha256": "5ae1210eff9916e7948416f264bd58d3cc2a916586c9abe9be965c99a95bdfbc"
  },
  "/w14_software_hospital_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 15812,
    "sha256": "324c02f80864fbb8a0f033e0c486241639dc3ca88f16819562e63c788e4f732c"
  },
  "/w15_agents.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 52273,
    "sha256": "a4d3b5b43f6474afcb09695222406de220464f7c80f67f763d1afca6a1e2f1d2"
  },
  "/w16_web3_services_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 16008,
    "sha256": "cfd1bb6264fe20218fdad29bd3d61536c2e3f492a33d9be22f90499c6b1c251b"
  },
  "/w17_idea_foundry_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 15387,
    "sha256": "2c98f8dd8841f96e85930dbe4b2cbe17050af9478ac017b2cac27f7e3bd72983"
  },
  "/w18_sovereign_estates_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 19394,
    "sha256": "ef097d2d4dce290a1207f63b1d9876ae57e6f44e9658120d7dec7f09e1a5e94a"
  },
  "/w19_global_merchant_alliance_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 16787,
    "sha256": "c3fd2246fcc60e6ef74acf7ede7dd9da88f3c515b924452af6e16f267e784a2a"
  },
  "/w20_wallet_exchange_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 20653,
    "sha256": "2024191322c211350ff1bc7c1a8f1a2ee6d04c22703f723e6e7546554e6afda6"
  },
  "/w21_blockchain_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 18662,
    "sha256": "ce889e896c3c3b6e18c36dda3a0b4fbcca8513972ce7e8770479e781c588ae1a"
  },
  "/w22_eternal_gallery_nfts_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 16685,
    "sha256": "1cd2db0a8790374aa3a863d68e29369530d5c7393a7a7ed374923e1037991521"
  },
  "/w23_eternal_builders_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 15450,
    "sha256": "c3447caa8da4d51cf6678a85db2cd1a115819b73ffd0e555e207d56a275210a0"
  },
  "/w24_infinite_academy_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 16382,
    "sha256": "1fb464c3a676a9eab7495ca75716ce1dfdca8d5ce0ca0cf90cbb33e2e96f4b69"
  },
  "/w25_eternal_spellforge_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 15464,
    "sha256": "5e4e7f128ac77d1fb9aaf792a4efabf866912a25db48858df2e3e404155a514b"
  },
  "/w26_vault_of_eternity_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 16082,
    "sha256": "78f8d004f11d415eb3051c5097fc672222e0cedc0c3c1cb2473bee79bc5874af"
  },
  "/w27_crystal_dominion_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 15330,
    "sha256": "bf49a804daa44663a8dd3c0c8498c144f1b62d05de55c96483a05b7b96f258d1"
  },
  "/w28_constellation_of_minds_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 16440,
    "sha256": "5e337ff3cc45c539e37800cb452175e67874d7194504582e59c393607e54385e"
  },
  "/w29_sovereign_shield_world.html": {
    "required": true,
    "scope": "shell",
    "expectedType": "html",
    "bytes": 20655,
    "sha256": "6e44d29e63ce01433e7c420125757ba69b1ee5e49c9f0fdbf823908416d0f7b8"
  },
  "/three/build/three.module.js": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 570357,
    "sha256": "8cd1b1ed9c81fb3e433615f5277f3feeebfb7404836b1fa22c282c02da26b080"
  },
  "/three/build/three.core.js": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 1126149,
    "sha256": "8af04b9919f19452d7e210db378a4be62f7952f3256739464c088a660d7d7c7f"
  },
  "/three/examples/jsm/controls/OrbitControls.js": {
    "required": true,
    "scope": "shell",
    "expectedType": "javascript",
    "bytes": 32471,
    "sha256": "64088a1d7b040c980f61de9a5de74daa21b282eaabb853ed1d52dafa62ec0418"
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
    "bytes": 16939,
    "sha256": "480295bf42dbf512df907f8dd2c41ab052bcbb5d85e2b68cac57212c83ffb053"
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
    "bytes": 40567,
    "sha256": "a27d37d36b0a71f1927d52620be4f15e561095a62f52cf33dcad9556d917d0cb"
  },
  "/computer/index.html": {
    "required": true,
    "scope": "computer",
    "expectedType": "html",
    "bytes": 40567,
    "sha256": "a27d37d36b0a71f1927d52620be4f15e561095a62f52cf33dcad9556d917d0cb"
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
  if (reusableImmutableCache) {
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
  if (typeof crypto !== 'undefined' && crypto.subtle && spec && spec.sha256) {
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
  event.waitUntil((async () => {
    await atomicTwoPhaseInstallAllSets();
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const [shellOk, compOk] = await Promise.all([
      isCacheCompleteForUrls(CACHE_NAME, SHELL_URLS),
      isCacheCompleteForUrls(COMPUTER_CACHE_NAME, COMPUTER_URLS),
    ]);
    const allKeys = await caches.keys();

    await Promise.all(allKeys.filter((k) => k.endsWith('__staging')).map((k) => caches.delete(k)));

    if (shellOk) {
      const priorShells = allKeys
        .filter((k) => k.startsWith(MANAGED_SHELL_PREFIX) && !k.endsWith('__staging') && k !== CACHE_NAME)
        .sort()
        .reverse();
      await Promise.all(priorShells.slice(1).map((k) => caches.delete(k)));
    }
    if (compOk) {
      const priorComps = allKeys
        .filter((k) => k.startsWith(MANAGED_COMPUTER_PREFIX) && !k.endsWith('__staging') && k !== COMPUTER_CACHE_NAME)
        .sort()
        .reverse();
      await Promise.all(priorComps.slice(1).map((k) => caches.delete(k)));
    }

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
