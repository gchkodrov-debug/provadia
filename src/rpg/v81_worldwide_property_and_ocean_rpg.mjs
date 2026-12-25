// PROVADIA v81.1.0 — Section 8: Worldwide & Every-Property RPG Quest Gaming Engine
// (Retail Places, Apartments, Houses, Villas, Islands, Animated Earth Cities & Deep Ocean)
// File: /root/provadia-forge/src/rpg/v81_worldwide_property_and_ocean_rpg.mjs
//
// Constitutional guarantees:
//   • $0.00 external spend, 0 paid APIs, 100% Free ($0.00) to play, zero pay-to-win.
//   • Zero pseudo-random counters or telemetry anywhere — 100% deterministic XP, SHA-256 receipts,
//     and 120,000-iteration PBKDF2-HMAC-SHA256 clue vault verification.
//   • Preserves 100% of data/authored_290_quests_v4.json (290 canonical quests) and
//     config/v79_3600_multifloor_quests_manifest.json (3,600 multifloor quests) read-only.
//   • Binds real binary glTF 2.0 (.glb) 3D Physical Trophy & Decor Rewards from /assets/trophies/*.glb,
//     persisted in citizen_cloud_state.sqlite (v81_rpg_citizen_quests, v81_rpg_citizen_profile,
//     v81_rpg_placed_trophies), shareable via ?tour=<spaceId>, and eligible for Track 2 (WA26,
//     2-Rail PROVADIA Coin & Chain 777111 ONLY — fiat HTTP 403 ERR_REGIME_B_FIAT_FORBIDDEN).
//   • All 3D city markers stand strictly outside the frozen Front Boulevard spawn box
//     x: [-180, +180], z: [-165, +160] and behind the opening camera vista (z > 220).
// A PROVADIA Production.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { queryStorefrontClerk4680 } from '../../server/opt_provadia/gateway/triad_priority_router.mjs';

export const V81_WORLDWIDE_RPG_VERSION = '81.1.0-worldwide-property-and-ocean-rpg';
export const FROZEN_SPAWN_BOX = Object.freeze({ xMin: -180, xMax: 180, zMin: -165, zMax: 160 });

const FORGE_ROOT = '/root/provadia-forge';
const AUTHORED_290_PATH = path.join(FORGE_ROOT, 'data/authored_290_quests_v4.json');
const MULTIFLOOR_3600_PATH = path.join(FORGE_ROOT, 'config/v79_3600_multifloor_quests_manifest.json');
const TROPHIES_MANIFEST_PATH = path.join(FORGE_ROOT, 'assets/trophies/trophies_manifest_v80.json');

export const V81_RPG_CATEGORIES = Object.freeze([
  {
    id: 'RETAIL_COMMERCIAL',
    code: '8.2.1',
    title: 'Retail Storefronts & Commercial Districts',
    summary: '10-Floor Marketplace Tower & Boulevard Arcades — window-display design, :4680 AI clerk commissioning, mystery-shopper audits & inter-city merchant delivery routes.',
  },
  {
    id: 'APARTMENTS_WA13_HOMES',
    code: '8.2.2',
    title: 'Apartments, Penthouses, Townhouses & WA13 Free Citizen Homes',
    summary: 'Dual-Mode AI + Manual THREE.TransformControls 3D remodel staging, PBKDF2-HMAC-SHA256 hidden room clue vaults, [K] kinetic mechanism puzzles & neighborhood builder milestones.',
  },
  {
    id: 'VILLAS_ISLANDS_WORLDS',
    code: '8.2.3',
    title: 'Houses, Waterfront Villas & Islands (W01..W29, IA-01..IA-30 & 173+ Worlds)',
    summary: 'Multi-stage architectural restoration, dockside harbour master challenges, observatory puzzles & mountable .glb 3D Physical Trophy rewards (?tour=<spaceId>, WA26 Track 2).',
  },
  {
    id: 'EARTH_WORLDWIDE_CITIES',
    code: '8.2.4',
    title: 'Animated 3D Earth Worldwide Cities (All 7 Continents & Polar Regions)',
    summary: 'Regional City Landmark, Heritage, Engineering & Street Quests across Asia, Eastern Europe, Western Europe, Americas, Africa, Oceania & Polar stations with embodied W15/CLASS_07/LWIN/Solnik/Ivo/FC-021 hosts.',
  },
  {
    id: 'OCEAN_SUBSEA_EXPEDITIONS',
    code: '8.2.5',
    title: 'Surface Ocean & Underwater Submarine Expeditions (#336 & 11,000 m Atlantis)',
    summary: 'Maritime sea-trials & harbor-to-harbor voyages for surface vessels and custom #336 hulls, plus 0 m reef -> 200 m twilight -> 1,000 m midnight -> 11,000 m trench & 49-monument Atlantis subsea dives.',
  },
]);

export const EARTH_REGIONS_7 = Object.freeze([
  'ASIA',
  'EASTERN_EUROPE',
  'WESTERN_EUROPE',
  'NORTH_SOUTH_AMERICA',
  'AFRICA',
  'OCEANIA',
  'ARCTIC_ANTARCTIC_POLAR',
]);

// Cryptographic PBKDF2-HMAC-SHA256 hidden room & observatory clue vaults (120,000 iterations, 32-byte key).
// Plaintext answers are NEVER stored in the database or exposed in public catalog payloads.
export const PBKDF2_CLUE_VAULTS = Object.freeze({
  'CLUE-WA13-HEARTH-01': Object.freeze({
    clueId: 'CLUE-WA13-HEARTH-01',
    questId: 'V81-RPG-HOM-01',
    spaceId: 'WA13-FREE-HOME-01',
    algorithm: 'PBKDF2-HMAC-SHA256',
    iterations: 120000,
    keyBytes: 32,
    saltHex: '736f6c6e6974736174615f776131335f73616c745f763831',
    digestHex: '50a6476ec3a528c9673d4191a12c71efd9a79fd61ef791b487f7003682c03549',
    architecturalRiddle: 'Inscribed beneath the WA13 Sanctuary Hearth & 31-Layer Coin Relief: join the 4,600 BC salt-mint heritage site (SOLNITSATA), year (4600), metal (GOLD), and alcove (HEARTH) with hyphens.',
    stationAnchor: 'SUPPORT_HEARTH',
  }),
  'CLUE-WA13-PENTHOUSE-02': Object.freeze({
    clueId: 'CLUE-WA13-PENTHOUSE-02',
    questId: 'V81-RPG-HOM-02',
    spaceId: 'WA13-FREE-HOME-02',
    algorithm: 'PBKDF2-HMAC-SHA256',
    iterations: 120000,
    keyBytes: 32,
    saltHex: '617572656c69615f6f63756c75735f70656e74686f757365',
    digestHex: 'e38cbf9f6707ee88a47cf67385433415731c72171b292fda9ef621f3d79e6b83',
    architecturalRiddle: 'Etched around the Sky-Penthouse Dome Ring: join AURELIA, the overhead shutter (OCULUS), and warm sanctuary Kelvin (2700K) with hyphens.',
    stationAnchor: 'VAULT_CORNER',
  }),
  'CLUE-IA01-SAROS-03': Object.freeze({
    clueId: 'CLUE-IA01-SAROS-03',
    questId: 'V81-RPG-VIL-01',
    spaceId: 'IA-01-OBSERVATORY-VILLA',
    algorithm: 'PBKDF2-HMAC-SHA256',
    iterations: 120000,
    keyBytes: 32,
    saltHex: '616e74696b7974686572615f7361726f735f696130315f763831',
    digestHex: '199c673c57d3fa45b40ad570b511a0a513c4de4d331f9e4b5eb788a346923505',
    architecturalRiddle: 'Engraved on the IA-01 Sky-Island Meridian Dial: join eclipse cycle (SAROS), gear tooth count (223), and machine island (ANTIKYTHERA) with hyphens.',
    stationAnchor: 'CP10_OBSERVATORY',
  }),
});

// Deterministic catalog of 16 multi-stage quests across all 5 Section 8.2 categories (100% Free $0.00).
// Every city 3D marker lies strictly outside x:[-180,180], z:[-165,160] and behind opening camera (z >= 236).
export const V81_WORLDWIDE_QUESTS = Object.freeze([
  // ---------------- 1. RETAIL STOREFRONTS & COMMERCIAL DISTRICTS ----------------
  {
    questId: 'V81-RPG-RET-01',
    category: 'RETAIL_COMMERCIAL',
    title: '10-Floor Marketplace Window-Display & :4680 Clerk Commissioning',
    locationLabel: 'World Marketplace Supertall Forecourt & F2/F3 Boutiques',
    freeUsd: 0,
    xpReward: 260,
    rewardTitle: 'Sovereign Merchant Inspector',
    rewardTrophyKind: 'chronometer_spire',
    storeId: 'V81-F2-ROBOTICS-01',
    marker3d: { x: 210, y: 0, z: 292 },
    hostAgent: { id: 'CLERK-4680-F2', name: 'Aurelia :4680 Flagship Clerk', classCode: 'CLERK_NANO_4680', companionGlb: 'sovereign_artisan' },
    stages: [
      { stageId: 'WINDOW_DISPLAY_DESIGN', index: 0, verb: 'STAGE_WINDOW_DISPLAY', title: 'Obsidian & 24k-Gold Window Display', instruction: 'Design & balance the storefront sapphire showcase pedestals and 2700K spotlight angles.' },
      { stageId: 'CLERK_4680_COMMISSION', index: 1, verb: 'COMMISSION_CLERK_4680', title: 'Live :4680 AI Clerk Craft & Software Briefing', instruction: 'Commission a catalog-grounded technical specification directly from the local :4680 storefront AI clerk ($0.00).' },
      { stageId: 'MYSTERY_SHOPPER_INSPECTION', index: 2, verb: 'MYSTERY_SHOPPER_AUDIT', title: 'Mystery-Shopper Escrow & Two-Track Audit', instruction: 'Verify zero-warehouse delivery-hold escrow disclosure and F9 Track-2 two-rail compliance.' },
      { stageId: 'INTER_CITY_MERCHANT_ROUTE', index: 3, verb: 'DISPATCH_MERCHANT_ROUTE', title: 'F2 420 km/h Maglev Merchant Delivery Route', instruction: 'Seal the manifest and dispatch the inter-city merchant parcel via the Floor-2 Maglev cargo rail.' },
    ],
  },
  {
    questId: 'V81-RPG-RET-02',
    category: 'RETAIL_COMMERCIAL',
    title: 'Boulevard Arcade Artisan Commission & Inter-City Courier Run',
    locationLabel: 'East Boulevard Commercial Arcade & F4 Connected Mall',
    freeUsd: 0,
    xpReward: 220,
    rewardTitle: 'Boulevard Guild Commissioner',
    rewardTrophyKind: 'embassy_crystal_obelisk',
    storeId: 'V81-F3-LUXURY-01',
    marker3d: { x: 196, y: 0, z: 248 },
    hostAgent: { id: 'W15-MERCHANT-04', name: 'Master Artisan Mira (:4680)', classCode: 'W15', companionGlb: 'aurelian_wayfarer' },
    stages: [
      { stageId: 'ARCADE_VITRINE_LAYOUT', index: 0, verb: 'STAGE_WINDOW_DISPLAY', title: 'Arcade Vitrine Podium Calibration', instruction: 'Align the three rotating cut-sapphire vitrine drums along the East Arcade promenade.' },
      { stageId: 'CLERK_4680_COMMISSION', index: 1, verb: 'COMMISSION_CLERK_4680', title: ':4680 Craft & Software Commissioning', instruction: 'Verify bespoke craft tolerances and instant software pairing with the :4680 counter clerk.' },
      { stageId: 'ARCADE_COURIER_HANDOFF', index: 2, verb: 'DISPATCH_MERCHANT_ROUTE', title: 'Harbor-to-Boulevard Merchant Route', instruction: 'Deliver the signed craft seal from the F1 Local Pickup counter to the Harbor Customs Pavilion.' },
    ],
  },
  {
    questId: 'V81-RPG-RET-03',
    category: 'RETAIL_COMMERCIAL',
    title: 'F6 .EDU Digital Forge & Mystery-Shopper Quality Seal',
    locationLabel: 'Marketplace Floor 6 Digital Forge & Crown Observatory',
    freeUsd: 0,
    xpReward: 240,
    rewardTitle: 'Zero-Warehouse Escrow Auditor',
    rewardTrophyKind: 'gp01_hypercar_cup',
    storeId: 'V81-F6-EDU-FORGE-01',
    marker3d: { x: 268, y: 0, z: 295 },
    hostAgent: { id: 'CLASS_07_FORGE_02', name: 'Dean Kaelen (CLASS_07)', classCode: 'CLASS_07', companionGlb: 'obsidian_archivist' },
    stages: [
      { stageId: 'EDU_DISPLAY_BENCHMARK', index: 0, verb: 'STAGE_WINDOW_DISPLAY', title: 'Workstation Showcase Telemetry', instruction: 'Stage live deterministic solver telemetry on the F6 .EDU holographic showroom wall.' },
      { stageId: 'MYSTERY_SHOPPER_EDU_SPLIT', index: 1, verb: 'MYSTERY_SHOPPER_AUDIT', title: '85/15 .EDU Creator Split Verification', instruction: 'Inspect sandboxed digital delivery checksums and verify the 85/15 student creator split.' },
      { stageId: 'CROWN_RADAR_ROUTE_CHECK', index: 2, verb: 'DISPATCH_MERCHANT_ROUTE', title: 'F10 Global Shipping Radar Sync', instruction: 'Confirm inter-city corridor clearance from the Floor-10 Crown Observatory shipping radar.' },
    ],
  },

  // ---------------- 2. APARTMENTS, PENTHOUSES, TOWNHOUSES & WA13 FREE CITIZEN HOMES ----------------
  {
    questId: 'V81-RPG-HOM-01',
    category: 'APARTMENTS_WA13_HOMES',
    title: 'WA13 Free Sky-Sanctuary Remodel, PBKDF2 Vault & [K] Kinetic Awakening',
    locationLabel: 'MY PROVADIA WA13 Sky-Sanctuary (/my_home.html) & West Apartment Lobby',
    freeUsd: 0,
    xpReward: 320,
    rewardTitle: 'Sanctuary Vault Architect',
    rewardTrophyKind: 'solnitsata_crown',
    homeSpaceId: 'WA13-FREE-HOME-01',
    clueId: 'CLUE-WA13-HEARTH-01',
    wa26Track2Eligible: true,
    marker3d: { x: -212, y: 0, z: 236 },
    hostAgent: { id: 'SOLNIK-001', name: 'Solnik (#001)', classCode: 'SOLNIK_001', companionGlb: 'sovereign_artisan' },
    stages: [
      { stageId: 'REMODEL_3D_STAGING', index: 0, verb: 'REMODEL_TRANSFORM_STAGE', title: 'Dual-Mode AI + Manual TransformControls Staging', instruction: 'Stage architectural columns, lighting (2700K), or furniture inside your WA13 Sanctuary using Dual-Mode AI + THREE.TransformControls.' },
      { stageId: 'PBKDF2_ROOM_CLUE_VAULT', index: 1, verb: 'VERIFY_PBKDF2_CLUE', requiresClueId: 'CLUE-WA13-HEARTH-01', title: 'Cryptographic PBKDF2-HMAC-SHA256 Hearth Clue Vault', instruction: 'Inspect the Sanctuary Hearth 31-Layer Coin inscription and unlock the 120,000-iteration PBKDF2 room vault.' },
      { stageId: 'KINETIC_K_MECHANISM', index: 2, verb: 'ENGAGE_KINETIC_K_PUZZLE', title: '240 Hz [K] Kinetic Astrolabe Oculus Puzzle', instruction: 'Press [K] or engage the Sanctuary Kinetic Oculus control to align the 3 concentric golden rings to 108 deg.' },
      { stageId: 'NEIGHBORHOOD_BUILDER_MILESTONE', index: 3, verb: 'CERTIFY_NEIGHBORHOOD_BUILDER', title: 'WA13 Neighborhood Builder Milestone', instruction: 'Certify your staged WA13 Sanctuary for ?tour=<spaceId> visiting and unlock the Solnitsata Royal Crown .glb trophy.' },
    ],
  },
  {
    questId: 'V81-RPG-HOM-02',
    category: 'APARTMENTS_WA13_HOMES',
    title: 'Waterfall Suite Penthouse Staging & Oculus PBKDF2 Reliquary',
    locationLabel: 'WA13 Waterfall Suite #2 & Sky-Townhouse Terrace',
    freeUsd: 0,
    xpReward: 290,
    rewardTitle: 'Penthouse Kinetic Master',
    rewardTrophyKind: 'plovdiv_pipe_lyre',
    homeSpaceId: 'WA13-FREE-HOME-02',
    clueId: 'CLUE-WA13-PENTHOUSE-02',
    wa26Track2Eligible: true,
    marker3d: { x: -234, y: 0, z: 268 },
    hostAgent: { id: 'IVO-01', name: 'Ivo (IVO-01)', classCode: 'IVO_01', companionGlb: 'astral_navigator' },
    stages: [
      { stageId: 'PENTHOUSE_TERRACE_STAGING', index: 0, verb: 'REMODEL_TRANSFORM_STAGE', title: 'Penthouse Acoustic Loggia Staging', instruction: 'Arrange the Waterfall Suite acoustic marble colonnade within the USEE-001 parcel envelope.' },
      { stageId: 'PENTHOUSE_PBKDF2_VAULT', index: 1, verb: 'VERIFY_PBKDF2_CLUE', requiresClueId: 'CLUE-WA13-PENTHOUSE-02', title: 'Penthouse Oculus PBKDF2 Vault', instruction: 'Decode the Penthouse Dome Kelvin inscription via PBKDF2-HMAC-SHA256 verification.' },
      { stageId: 'PENTHOUSE_KINETIC_LOUVERS', index: 2, verb: 'ENGAGE_KINETIC_K_PUZZLE', title: '[K] Kinetic Waterfall Louver Harmonic Lock', instruction: 'Synchronize the [K] kinetic balcony acoustic louvers and register the townhouse neighborhood milestone.' },
    ],
  },

  // ---------------- 3. HOUSES, WATERFRONT VILLAS & ISLANDS (W01..W29, IA-01..IA-30, 173+ WORLDS) ----------------
  {
    questId: 'V81-RPG-VIL-01',
    category: 'VILLAS_ISLANDS_WORLDS',
    title: 'Waterfront Villa & IA-01 Antikythera Sky-Island Restoration',
    locationLabel: 'W01..W29 Waterfront Villa Pier & IA-01..IA-30 Sky-Archipelago',
    freeUsd: 0,
    xpReward: 380,
    rewardTitle: 'Grand Archipelago Restorer',
    rewardTrophyKind: 'antikythera_saros_gear',
    homeSpaceId: 'WA13-FREE-HOME-01',
    clueId: 'CLUE-IA01-SAROS-03',
    wa26Track2Eligible: true,
    marker3d: { x: 238, y: 0, z: 378 },
    hostAgent: { id: 'LWIN-ARCH-09', name: 'Archon Dorian (LWIN)', classCode: 'LWIN', companionGlb: 'obsidian_archivist' },
    stages: [
      { stageId: 'ARCHITECTURAL_RESTORATION', index: 0, verb: 'RESTORE_VILLA_COLONNADE', title: 'Travertine Colonnade & Obsidian Dome Restoration', instruction: 'Reconstruct the fractured 12-column waterfront loggia and brushed-24k-gold dome ribs across Villa IA-01.' },
      { stageId: 'HARBOUR_MASTER_DOCKSIDE', index: 1, verb: 'CALIBRATE_HARBOUR_BERTH', title: 'Dockside Harbour Master Tide-Gate Challenge', instruction: 'Balance the private villa marina tide-lock, breakwater surge baffles, and solar shore-power bollards.' },
      { stageId: 'OBSERVATORY_CLUE_PUZZLE', index: 2, verb: 'VERIFY_PBKDF2_CLUE', requiresClueId: 'CLUE-IA01-SAROS-03', title: 'IA-01 Observatory 223-Tooth Saros Cipher', instruction: 'Align the island meridian astrolabe and verify the Saros eclipse cipher against the PBKDF2 observatory vault.' },
      { stageId: 'TROPHY_MOUNT_AND_WA26_SHOWCASE', index: 3, verb: 'CERTIFY_WA26_SHOWCASE', title: '3D .GLB Trophy Unlock & Track-2 WA26 Showcase Seal', instruction: 'Claim the Antikythera 223-Tooth Saros Gear (.glb) for your home pedestal and record Track-2 (PROVADIA Coin / Chain 777111 ONLY) showcase eligibility.' },
    ],
  },
  {
    questId: 'V81-RPG-VIL-02',
    category: 'VILLAS_ISLANDS_WORLDS',
    title: 'W08 Heritage Cliffside Villa & IA-14 Floating Garden Marina',
    locationLabel: 'W08 Heritage Citadel Coast & IA-14 Sky-Island Dock',
    freeUsd: 0,
    xpReward: 350,
    rewardTitle: 'Sovereign Villa Conservator',
    rewardTrophyKind: 'varna_scepter',
    homeSpaceId: 'WA13-FREE-HOME-01',
    wa26Track2Eligible: true,
    marker3d: { x: -238, y: 0, z: 310 },
    hostAgent: { id: 'W15-HERITAGE-08', name: 'Curator Elena (W15)', classCode: 'W15', companionGlb: 'sovereign_artisan' },
    stages: [
      { stageId: 'CLIFF_VILLA_MASONRY', index: 0, verb: 'RESTORE_VILLA_COLONNADE', title: 'Heritage Stone Arch & Aqueduct Restoration', instruction: 'Restore the cantilevered limestone terrace arches and gravity fountain channels.' },
      { stageId: 'IA14_MARINA_SIGNAL', index: 1, verb: 'CALIBRATE_HARBOUR_BERTH', title: 'Dockside Harbour Master Lantern Array', instruction: 'Calibrate the 360-degree sapphire harbor Approach Beacon for incoming sky-ferries and yachts.' },
      { stageId: 'HERITAGE_RELIQUARY_SEAL', index: 2, verb: 'CERTIFY_WA26_SHOWCASE', title: 'Varna 4,600 BC Golden Scepter Trophy Award', instruction: 'Seal the heritage conservation ledger and unlock the Varna Golden Scepter (.glb) decor reward.' },
    ],
  },
  {
    questId: 'V81-RPG-VIL-03',
    category: 'VILLAS_ISLANDS_WORLDS',
    title: '173+ Custom Worlds & W05..W29 Celestial Observatory Estates',
    locationLabel: 'W05 CP-10 Observatory Island & 173-World Portal Pier',
    freeUsd: 0,
    xpReward: 360,
    rewardTitle: 'Multiverse Estate Warden',
    rewardTrophyKind: 'astrolabe_6lens',
    homeSpaceId: 'WA13-FREE-HOME-01',
    wa26Track2Eligible: true,
    marker3d: { x: 274, y: 0, z: 404 },
    hostAgent: { id: 'CLASS_07_ASTRO_05', name: 'Astronomer Lyra (CLASS_07)', classCode: 'CLASS_07', companionGlb: 'astral_navigator' },
    stages: [
      { stageId: 'OBSERVATORY_DOME_RESTORE', index: 0, verb: 'RESTORE_VILLA_COLONNADE', title: '6-Lens 1420 MHz Rotunda Restoration', instruction: 'Recalibrate the 24k-gold geodesic shutter ribs on the W05 island observatory villa.' },
      { stageId: 'PORTAL_PIER_HARBOUR_CHECK', index: 1, verb: 'CALIBRATE_HARBOUR_BERTH', title: '173-World Sea-Plane & Yacht Slipway Audit', instruction: 'Certify berthing clearances and Track-2 WA26 deed metadata across the custom world archipelago.' },
      { stageId: 'CP10_STAR_LOCK_PUZZLE', index: 2, verb: 'CERTIFY_WA26_SHOWCASE', title: '1420 MHz Hydrogen-Line Alignment & Trophy Mint', instruction: 'Lock onto the galactic meridian to earn the CP-10 6-Lens Astrolabe (.glb) home trophy.' },
    ],
  },

  // ---------------- 4. ANIMATED 3D EARTH WORLDWIDE CITIES (ALL 7 REGIONS) ----------------
  {
    questId: 'V81-RPG-EARTH-ASIA',
    category: 'EARTH_WORLDWIDE_CITIES',
    earthRegion: 'ASIA',
    earthCity: 'Tokyo Bay & Songshan Heritage Corridor',
    earthCoords: { lat: 35.6762, lon: 139.6503, mode: 'street', site: 'tokyo' },
    title: 'Asia Landmark & Engineering Quest: Tokyo Bay Maglev & Songshan 108 Hz Bell',
    locationLabel: 'Animated 3D Earth · Asia (Tokyo Harbor & Songshan Ridge)',
    freeUsd: 0,
    xpReward: 300,
    rewardTitle: 'Pacific Rim Master Engineer',
    rewardTrophyKind: 'cymatic_bell',
    marker3d: { x: 310, y: 0, z: 260 },
    hostAgent: { id: 'IVO-01-ASIA', name: 'Ivo (IVO-01) & W15_ENG_ASIA_07', classCode: 'IVO_01_W15', companionGlb: 'sovereign_artisan' },
    stages: [
      { stageId: 'ASIA_HERITAGE_BELL', index: 0, verb: 'EARTH_LANDMARK_SURVEY', title: 'Songshan 108 Hz Cymatic Pagoda Resonance', instruction: 'Meet Ivo (IVO-01) and FC-021 Sovereign Artisan to measure the 108 Hz bronze acoustic standing wave.' },
      { stageId: 'ASIA_SEISMIC_VIADUCT', index: 1, verb: 'EARTH_ENGINEERING_TASK', title: 'Tokyo Bay Base-Isolated Maglev Viaduct', instruction: 'Verify active seismic damper telemetry along the harbor supertall corridor with W15_ENG_ASIA_07.' },
      { stageId: 'ASIA_HARBOR_STREET_WALK', index: 2, verb: 'EARTH_STREET_PATROL', title: 'Neon-Obsidian Harbor Boulevard Street Audit', instruction: 'Complete the walkable waterfront transit loop and synchronize regional 24k-gold facade lighting.' },
    ],
  },
  {
    questId: 'V81-RPG-EARTH-EEUR',
    category: 'EARTH_WORLDWIDE_CITIES',
    earthRegion: 'EASTERN_EUROPE',
    earthCity: 'Provadia Solnitsata, Varna Black Sea Port & Sofia Boulevard',
    earthCoords: { lat: 43.1820, lon: 27.4430, mode: 'street', site: 'varna' },
    title: 'Eastern Europe Heritage Quest: 4,600 BC Solnitsata Mint & Black Sea Boulevard',
    locationLabel: 'Animated 3D Earth · Eastern Europe (Provadia / Varna / Sofia)',
    freeUsd: 0,
    xpReward: 310,
    rewardTitle: 'Guardian of Solnitsata',
    rewardTrophyKind: 'varna_scepter',
    marker3d: { x: 325, y: 0, z: 290 },
    hostAgent: { id: 'SOLNIK-001-EEUR', name: 'Solnik (#001) & LWIN_HERITAGE_01', classCode: 'SOLNIK_001_LWIN', companionGlb: 'obsidian_archivist' },
    stages: [
      { stageId: 'EEUR_SOLNITSATA_SURVEY', index: 0, verb: 'EARTH_LANDMARK_SURVEY', title: '4,600 BC Solnitsata Salt-Mint Prehistoric Survey', instruction: 'Join Solnik (#001) and FC-021 Obsidian Archivist to scan Europe’s oldest prehistoric salt-mint ramparts.' },
      { stageId: 'EEUR_PLAZA_CLOCKWORK', index: 1, verb: 'EARTH_ENGINEERING_TASK', title: 'Stone Boulevard [K] Kinetic Clock-Tower', instruction: 'Synchronize the brushed-gold astronomical escapement above the Eastern European travertine plaza.' },
      { stageId: 'EEUR_VARNA_PORT_ROUTE', index: 2, verb: 'EARTH_STREET_PATROL', title: 'Varna Black Sea Breakwater & Pier Walk', instruction: 'Inspect the maritime freight rail link between the historic boulevard and the Black Sea harbor.' },
    ],
  },
  {
    questId: 'V81-RPG-EARTH-WEUR',
    category: 'EARTH_WORLDWIDE_CITIES',
    earthRegion: 'WESTERN_EUROPE',
    earthCity: 'Zurich Horological Quarter & Lisbon Atlantic Stone Plaza',
    earthCoords: { lat: 47.3769, lon: 8.5417, mode: 'street', site: 'zurich' },
    title: 'Western Europe Horological & Maritime Stone Boulevard Quest',
    locationLabel: 'Animated 3D Earth · Western Europe (Zurich & Lisbon)',
    freeUsd: 0,
    xpReward: 290,
    rewardTitle: 'Continental Boulevard Laureate',
    rewardTrophyKind: 'chronometer_spire',
    marker3d: { x: 340, y: 0, z: 320 },
    hostAgent: { id: 'CLASS_07_CHRONO_04', name: 'Chronometrist Henri (CLASS_07)', classCode: 'CLASS_07', companionGlb: 'aurelian_wayfarer' },
    stages: [
      { stageId: 'WEUR_CHRONO_TOWER', index: 0, verb: 'EARTH_LANDMARK_SURVEY', title: '7-DOF Tourbillon Guildhall Facade Survey', instruction: 'Calibrate the rooftop tourbillon meridian beacon with CLASS_07_CHRONO_04 and FC-021 Aurelian Wayfarer.' },
      { stageId: 'WEUR_RIVER_ARCH_BRIDGE', index: 1, verb: 'EARTH_ENGINEERING_TASK', title: 'Granite River Arch Bridge Load Audit', instruction: 'Run non-destructive acoustic stress telemetry across the multi-span river viaduct.' },
      { stageId: 'WEUR_TRAM_BOULEVARD', index: 2, verb: 'EARTH_STREET_PATROL', title: 'Zero-Emission Stone Plaza Tramway Trial', instruction: 'Walk the colonnaded arcade and verify pedestrian priority signals at the central fountain.' },
    ],
  },
  {
    questId: 'V81-RPG-EARTH-AMER',
    category: 'EARTH_WORLDWIDE_CITIES',
    earthRegion: 'NORTH_SOUTH_AMERICA',
    earthCity: 'New York Harbor Skyline & Cusco Andean Solar Terrace',
    earthCoords: { lat: 40.7128, lon: -74.0060, mode: 'street', site: 'newyork' },
    title: 'North & South America Skyline Dampers & Andean Solar Meridian',
    locationLabel: 'Animated 3D Earth · North & South America (New York & Cusco)',
    freeUsd: 0,
    xpReward: 300,
    rewardTitle: 'Pan-American Skyline Pioneer',
    rewardTrophyKind: 'embassy_crystal_obelisk',
    marker3d: { x: 355, y: 0, z: 350 },
    hostAgent: { id: 'W15_SKYLINE_12', name: 'W15_SKYLINE_12 & Ivo (IVO-01)', classCode: 'W15_IVO_01', companionGlb: 'astral_navigator' },
    stages: [
      { stageId: 'AMER_SUPERTALL_DAMPER', index: 0, verb: 'EARTH_ENGINEERING_TASK', title: '800-Ton Pendulum Wind-Damper Calibration', instruction: 'Tune the supertall tuned-mass-damper harmonic period with W15_SKYLINE_12 and FC-021 Astral Navigator.' },
      { stageId: 'AMER_ANDEAN_SOLAR_STONE', index: 1, verb: 'EARTH_LANDMARK_SURVEY', title: 'Andean Polygonal Stone Equinox Alignment', instruction: 'Record zero-mortar seismic joint geometry and equinox shadow angles at the high-altitude terrace.' },
      { stageId: 'AMER_HARBOR_PIER_WALK', index: 2, verb: 'EARTH_STREET_PATROL', title: 'Atlantic-to-Pacific Coastal Ferry Terminal Walk', instruction: 'Inspect electric ferry shore-charging pedestals along the waterfront esplanade.' },
    ],
  },
  {
    questId: 'V81-RPG-EARTH-AFRI',
    category: 'EARTH_WORLDWIDE_CITIES',
    earthRegion: 'AFRICA',
    earthCity: 'Cape Town Table Bay & Alexandria Pharos Solar Promenade',
    earthCoords: { lat: -33.9249, lon: 18.4241, mode: 'street', site: 'capetown' },
    title: 'Africa Optical Lighthouse Heritage & Coastal Desalination Micro-Grid',
    locationLabel: 'Animated 3D Earth · Africa (Cape Town & Alexandria)',
    freeUsd: 0,
    xpReward: 300,
    rewardTitle: 'Meridian Beacon Keeper',
    rewardTrophyKind: 'astrolabe_6lens',
    marker3d: { x: 370, y: 0, z: 380 },
    hostAgent: { id: 'CLASS_07_SOLAR_09', name: 'Solnik (#001) & CLASS_07_SOLAR_09', classCode: 'SOLNIK_CLASS_07', companionGlb: 'aurelian_wayfarer' },
    stages: [
      { stageId: 'AFRI_PHAROS_OPTICS', index: 0, verb: 'EARTH_LANDMARK_SURVEY', title: 'Ancient Pharos Fresnel Mirror Reconstruction', instruction: 'Align the 24k-gold parabolic solar reflector beacon overlooking the harbor entrance.' },
      { stageId: 'AFRI_SOLAR_DESALINATION', index: 1, verb: 'EARTH_ENGINEERING_TASK', title: 'Zero-Brine Solar Desalination Micro-Grid', instruction: 'Balance photovoltaic membrane pressure recovery across the coastal civic water plant.' },
      { stageId: 'AFRI_CAPE_QUAY_WALK', index: 2, verb: 'EARTH_STREET_PATROL', title: 'Two-Oceans Harbor Market Street Survey', instruction: 'Patrol the waterfront artisan market arcades with Solnik (#001) and verify marine weather beacons.' },
    ],
  },
  {
    questId: 'V81-RPG-EARTH-OCEA',
    category: 'EARTH_WORLDWIDE_CITIES',
    earthRegion: 'OCEANIA',
    earthCity: 'Auckland Waitemata Harbor & Sydney Southern Cross Quay',
    earthCoords: { lat: -36.8485, lon: 174.7633, mode: 'street', site: 'auckland' },
    title: 'Oceania Southern Cross Navigation & Reef-Safe Harbor Engineering',
    locationLabel: 'Animated 3D Earth · Oceania (Auckland & Sydney)',
    freeUsd: 0,
    xpReward: 300,
    rewardTitle: 'Southern Cross Navigator',
    rewardTrophyKind: 'seven_continents_portal',
    marker3d: { x: 385, y: 0, z: 410 },
    hostAgent: { id: 'LWIN_MARITIME_15', name: 'Captain Aroha (LWIN_MARITIME_15)', classCode: 'LWIN', companionGlb: 'sovereign_artisan' },
    stages: [
      { stageId: 'OCEA_SOUTHERN_CROSS_FIX', index: 0, verb: 'EARTH_LANDMARK_SURVEY', title: 'Southern Cross & Polynesian Star-Compass Fix', instruction: 'Take a horizon star-compass bearing from the volcanic headland observatory.' },
      { stageId: 'OCEA_HYDROFOIL_FERRY', index: 1, verb: 'EARTH_ENGINEERING_TASK', title: 'Waitemata Electric Hydrofoil Wake Audit', instruction: 'Measure low-wake foil cavitation and harbor breakwater biodiversity pockets.' },
      { stageId: 'OCEA_COASTAL_PROMENADE', index: 2, verb: 'EARTH_STREET_PATROL', title: 'Viaduct Basin & Coastal Highway Street Relay', instruction: 'Complete the harbor viaduct inspection loop with FC-021 Sovereign Artisan.' },
    ],
  },
  {
    questId: 'V81-RPG-EARTH-POLAR',
    category: 'EARTH_WORLDWIDE_CITIES',
    earthRegion: 'ARCTIC_ANTARCTIC_POLAR',
    earthCity: 'Svalbard Cryo-Vault & Antarctic Ice-Dome Outpost',
    earthCoords: { lat: 78.2232, lon: 15.6267, mode: 'street', site: 'svalbard' },
    title: 'Arctic & Antarctic Polar Outpost Cryo-Vault & Aurora Magnetosphere',
    locationLabel: 'Animated 3D Earth · Polar Stations (Arctic Svalbard & Antarctica)',
    freeUsd: 0,
    xpReward: 340,
    rewardTitle: 'Polar Horizon Sentinel',
    rewardTrophyKind: 'vasilisa_firebird_reliquary',
    marker3d: { x: 400, y: 0, z: 440 },
    hostAgent: { id: 'W15_CRYO_19', name: 'Ivo (IVO-01) & W15_CRYO_19', classCode: 'W15_IVO_01', companionGlb: 'obsidian_archivist' },
    stages: [
      { stageId: 'POLAR_CRYO_VAULT', index: 0, verb: 'EARTH_LANDMARK_SURVEY', title: 'Permafrost Seed & Ice-Core Archive Audit', instruction: 'Verify -18 C passive permafrost vault seals with W15_CRYO_19 and FC-021 Obsidian Archivist.' },
      { stageId: 'POLAR_GEOTHERMAL_DOME', index: 1, verb: 'EARTH_ENGINEERING_TASK', title: 'Closed-Loop Geothermal Research Dome', instruction: 'Balance heat-exchanger delta-T so zero meltwater disturbs the surrounding glacier bedrock.' },
      { stageId: 'POLAR_AURORA_TRAVERSE', index: 2, verb: 'EARTH_STREET_PATROL', title: 'Aurora Magnetosphere Antenna Ridge Traverse', instruction: 'Escort Ivo (IVO-01) along the obsidian-gold snowbridge to synchronize the polar ionospheric array.' },
    ],
  },

  // ---------------- 5. SURFACE OCEAN & UNDERWATER SUBMARINE EXPEDITIONS ----------------
  {
    questId: 'V81-RPG-OCN-01',
    category: 'OCEAN_SUBSEA_EXPEDITIONS',
    oceanMode: 'SURFACE_MARITIME',
    earthCoords: { lat: 43.1950, lon: 27.9180, mode: 'harbor', site: 'varna_harbor' },
    title: 'Surface Maritime Sea-Trial & Custom #336 Hull Harbor-to-Harbor Voyage',
    locationLabel: 'Deep-Water Harbor Pier & Open-Ocean Shipping Lane (SW-336 Linked)',
    freeUsd: 0,
    xpReward: 330,
    rewardTitle: 'Sovereign #336 Fleet Captain',
    rewardTrophyKind: 'gp01_hypercar_cup',
    requiredSoftwareSku: 'SW-336',
    marker3d: { x: -256, y: 0, z: 368 },
    hostAgent: { id: 'HARBOUR-CAPTAIN-336', name: 'Commodore Vance (SUITE-OCEANIC-TRILLION-100)', classCode: 'LWIN_NAVAL', companionGlb: 'astral_navigator' },
    stages: [
      { stageId: 'SW336_GZ_STABILITY_SEA_TRIAL', index: 0, verb: 'VERIFY_SW336_HYDROSTATICS', title: 'SW-336 GZ Righting-Arm & GM Stability Sea-Trial', instruction: 'Launch a surface vessel or custom #336 hull and confirm positive metacentric height (GM >= 0.85 m) across Gerstner swell.' },
      { stageId: 'HARBOR_TO_HARBOR_VOYAGE', index: 1, verb: 'SAIL_HARBOR_CORRIDOR', title: 'Open-Ocean Harbor-to-Harbor Waypoint Transit', instruction: 'Navigate the open-ocean shipping lane through 3 golden sea-buoy waypoints at steady cruise speed.' },
      { stageId: 'HARBOR_TRANSPONDER_DOCKING', index: 2, verb: 'MOOR_DESTINATION_HARBOR', title: 'Destination Port Transponder & Zero-Discharge Berth', instruction: 'Complete harbor master AIS handshake and moor cleanly at the destination obsidian-gold pier.' },
    ],
  },
  {
    questId: 'V81-RPG-OCN-02',
    category: 'OCEAN_SUBSEA_EXPEDITIONS',
    oceanMode: 'UNDERWATER_SUBSEA_11000M',
    earthCoords: { lat: 11.3500, lon: 142.2000, mode: 'dive', site: 'trench', depth: 11000 },
    title: '0 m Coral Reef to 11,000 m Hadal Trench & 49-Monument Atlantis Subsea Expedition',
    locationLabel: 'Subsea Airlock Pier -> 0 m Reef -> 200 m -> 1,000 m -> 11,000 m Trench & Atlantis',
    freeUsd: 0,
    xpReward: 450,
    rewardTitle: 'Abyssal 11,000m Atlantis Explorer',
    rewardTrophyKind: 'abyssia_trident',
    requiredSoftwareSku: 'SW-336',
    marker3d: { x: -282, y: 0, z: 396 },
    hostAgent: { id: 'SUBSEA-CHIEF-07', name: 'Dr. Nerissa & Ivo (IVO-01)', classCode: 'W15_SUBSEA', companionGlb: 'obsidian_archivist' },
    stages: [
      { stageId: 'DEPTH_0M_SUNLIT_CORAL_REEF', index: 0, verb: 'DIVE_SURVEY_ZONE', targetDepthM: 18, title: '0 m Sunlit Coral Reef & Volumetric Caustics Survey', instruction: 'Board a touring submarine or glass-dome submersible and survey sunlit reef biodiversity in the 0–40 m photic zone.' },
      { stageId: 'DEPTH_200M_TWILIGHT_1000M_MIDNIGHT', index: 1, verb: 'DIVE_SURVEY_ZONE', targetDepthM: 1000, title: '200 m Twilight -> 1,000 m Bioluminescent Midnight FEA Check', instruction: 'Descend through 200 m twilight into the 1,000 m midnight zone while monitoring live #336 Titanium Pressure-Hull FEA stress.' },
      { stageId: 'DEPTH_11000M_ABYSSAL_HADAL_TRENCH', index: 2, verb: 'DIVE_SURVEY_ZONE', targetDepthM: 11000, title: '11,000 m Abyssal/Hadal Trench & Hydrothermal Vent Probe', instruction: 'Reach 11,000 m hadal depth (~110.4 MPa external pressure) and log hydrothermal mineral plume acoustics.' },
      { stageId: 'ATLANTIS_49_MONUMENT_ARTIFACT_SURVEY', index: 3, verb: 'SURVEY_ATLANTIS_49_MONUMENTS', targetDepthM: 4200, title: '49-Monument Atlantis Subsea Artifact Lattice Expedition', instruction: 'Scan the 49 local Atlantis .glb subsea monuments and dock at the subsea glass-tunnel observation station to earn the Abyssia Trident (.glb).' },
    ],
  },
]);

function sha256Hex(bufOrStr) {
  return crypto.createHash('sha256').update(bufOrStr).digest('hex');
}

function insideFrozenSpawnBox(x, z) {
  return x > FROZEN_SPAWN_BOX.xMin && x < FROZEN_SPAWN_BOX.xMax && z > FROZEN_SPAWN_BOX.zMin && z < FROZEN_SPAWN_BOX.zMax;
}

function normalizePassphrase(raw) {
  return String(raw || '').trim().toUpperCase().replace(/\s+/g, '-');
}

function sanitizeVec3(v, fallback = { x: 0, y: 0, z: 0 }, limit = 5000) {
  if (!v || typeof v !== 'object') return { ...fallback };
  const clamp = (n, fb) => {
    const x = Number(n);
    if (!Number.isFinite(x)) return fb;
    return Number(Math.max(-limit, Math.min(limit, x)).toFixed(4));
  };
  return {
    x: clamp(v.x, fallback.x),
    y: clamp(v.y, fallback.y),
    z: clamp(v.z, fallback.z),
  };
}

export function ensureV81RpgSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS v81_rpg_citizen_quests (
      passport_id TEXT NOT NULL,
      quest_id TEXT NOT NULL,
      category TEXT NOT NULL,
      status TEXT NOT NULL,
      current_stage_index INTEGER NOT NULL DEFAULT 0,
      completed_stages_json TEXT NOT NULL DEFAULT '[]',
      stage_receipts_json TEXT NOT NULL DEFAULT '{}',
      xp_awarded INTEGER NOT NULL DEFAULT 0,
      accepted_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      completed_at TEXT,
      PRIMARY KEY (passport_id, quest_id)
    );
    CREATE INDEX IF NOT EXISTS idx_v81_rpg_quests_passport ON v81_rpg_citizen_quests(passport_id, status);

    CREATE TABLE IF NOT EXISTS v81_rpg_citizen_profile (
      passport_id TEXT PRIMARY KEY,
      total_xp INTEGER NOT NULL DEFAULT 0,
      level INTEGER NOT NULL DEFAULT 1,
      unlocked_titles_json TEXT NOT NULL DEFAULT '[]',
      active_title TEXT,
      unlocked_trophies_json TEXT NOT NULL DEFAULT '[]',
      verified_clues_json TEXT NOT NULL DEFAULT '[]',
      wa26_showcase_spaces_json TEXT NOT NULL DEFAULT '[]',
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS v81_rpg_placed_trophies (
      placement_id TEXT PRIMARY KEY,
      passport_id TEXT NOT NULL,
      trophy_id TEXT NOT NULL,
      trophy_name TEXT NOT NULL,
      glb_path TEXT NOT NULL,
      glb_sha256 TEXT NOT NULL,
      quest_id TEXT NOT NULL,
      space_id TEXT NOT NULL,
      position_json TEXT NOT NULL,
      rotation_json TEXT NOT NULL,
      scale REAL NOT NULL DEFAULT 1.0,
      wa26_track2_eligible INTEGER NOT NULL DEFAULT 1,
      placed_at TEXT NOT NULL,
      UNIQUE(passport_id, space_id, trophy_id)
    );
    CREATE INDEX IF NOT EXISTS idx_v81_rpg_trophies_space ON v81_rpg_placed_trophies(space_id, placed_at);
  `);
}

export class WorldwidePropertyAndOceanRpgEngineV81 {
  constructor({ db, now = () => Date.now() } = {}) {
    if (!db) throw new Error('WorldwidePropertyAndOceanRpgEngineV81 requires cloudStateDb');
    this.db = db;
    this.now = now;
    ensureV81RpgSchema(this.db);

    // Verify 0 markers inside frozen spawn box at boot
    for (const q of V81_WORLDWIDE_QUESTS) {
      if (q.marker3d && insideFrozenSpawnBox(q.marker3d.x, q.marker3d.z)) {
        throw new Error(`CONSTITUTIONAL_SPAWN_BOX_VIOLATION: quest ${q.questId} marker inside frozen boulevard vista`);
      }
    }

    this.spineSummary = this._loadReadOnlyCanonicalSpine();
    this.trophiesByKind = new Map();
    for (const t of this.spineSummary.trophies) {
      this.trophiesByKind.set(t.trophyKind, t);
    }
    this.questsById = new Map();
    for (const q of V81_WORLDWIDE_QUESTS) {
      const tr = this.trophiesByKind.get(q.rewardTrophyKind);
      if (!tr) throw new Error(`Missing trophy manifest entry for ${q.rewardTrophyKind}`);
      this.questsById.set(q.questId, {
        ...q,
        rewardTrophy: {
          trophyId: tr.trophyKind,
          trophyName: tr.trophyName,
          glbPath: tr.url,
          glbSha256: tr.sha256,
          bytes: tr.bytes,
          triangles: tr.triangles,
        },
      });
    }
  }

  _loadReadOnlyCanonicalSpine() {
    const raw290 = fs.readFileSync(AUTHORED_290_PATH);
    const parsed290 = JSON.parse(raw290.toString('utf8'));
    const count290 = Array.isArray(parsed290.quests) ? parsed290.quests.length : 0;

    const raw3600 = fs.readFileSync(MULTIFLOOR_3600_PATH);
    const parsed3600 = JSON.parse(raw3600.toString('utf8'));
    const count3600 = Array.isArray(parsed3600.quests) ? parsed3600.quests.length : 0;

    const rawTrophies = fs.readFileSync(TROPHIES_MANIFEST_PATH);
    const parsedTrophies = JSON.parse(rawTrophies.toString('utf8'));
    const trophies = (parsedTrophies.trophies || []).map((t) => {
      const absGlb = path.join(FORGE_ROOT, t.url.replace(/^\/+/, ''));
      const buf = fs.readFileSync(absGlb);
      const magicHex = '0x' + buf.subarray(0, 4).readUInt32LE(0).toString(16);
      return {
        ...t,
        existsOnDisk: true,
        diskBytes: buf.length,
        glbMagicHex: magicHex,
      };
    });

    if (count290 !== 290) throw new Error(`Canonical authored_290_quests_v4.json expected 290 quests, found ${count290}`);
    if (count3600 !== 3600) throw new Error(`Canonical v79_3600_multifloor_quests_manifest.json expected 3600 quests, found ${count3600}`);
    if (trophies.length !== 12) throw new Error(`Expected 12 .glb trophies in trophies_manifest_v80.json, found ${trophies.length}`);

    return {
      authored290: {
        path: 'data/authored_290_quests_v4.json',
        version: parsed290.version,
        totalQuests: count290,
        sha256: sha256Hex(raw290),
        firstQuestId: parsed290.quests[0]?.questId || 'Q-001',
        lastQuestId: parsed290.quests[count290 - 1]?.questId || 'Q-290',
        readOnlyPreserved: true,
      },
      multifloor3600: {
        path: 'config/v79_3600_multifloor_quests_manifest.json',
        schemaVersion: parsed3600.schemaVersion,
        totalPlayableQuests: count3600,
        sha256: sha256Hex(raw3600),
        allQuestsFreeUsd: 0,
        readOnlyPreserved: true,
      },
      trophiesManifestSha256: sha256Hex(rawTrophies),
      trophies,
    };
  }

  health() {
    const activeRows = this.db.prepare("SELECT COUNT(*) AS n FROM v81_rpg_citizen_quests WHERE status = 'ACTIVE'").get().n;
    const completedRows = this.db.prepare("SELECT COUNT(*) AS n FROM v81_rpg_citizen_quests WHERE status = 'COMPLETED'").get().n;
    const placedTrophiesCount = this.db.prepare('SELECT COUNT(*) AS n FROM v81_rpg_placed_trophies').get().n;
    return {
      ok: true,
      service: 'provadia-v81-worldwide-property-and-ocean-rpg',
      version: V81_WORLDWIDE_RPG_VERSION,
      allQuestsFreeUsd: 0,
      zeroPayToWin: true,
      zeroPseudoRandomCounters: true,
      outsideFrozenFrontBoulevardSpawnBox: true,
      canonicalSpine: {
        authored290Quests: this.spineSummary.authored290.totalQuests,
        authored290Sha256: this.spineSummary.authored290.sha256,
        multifloor3600Quests: this.spineSummary.multifloor3600.totalPlayableQuests,
        multifloor3600Sha256: this.spineSummary.multifloor3600.sha256,
        verifiedGlbTrophies: this.spineSummary.trophies.length,
      },
      categoriesCount: V81_RPG_CATEGORIES.length,
      earthRegionsCovered: EARTH_REGIONS_7,
      worldwideQuestsCount: this.questsById.size,
      pbkdf2VaultsCount: Object.keys(PBKDF2_CLUE_VAULTS).length,
      sqliteStats: {
        tablePrefix: 'v81_rpg_*',
        activeQuestRows: activeRows,
        completedQuestRows: completedRows,
        placedTrophiesCount,
      },
      credit: 'A PROVADIA Production.',
    };
  }

  getCatalog({ category = '', region = '' } = {}) {
    let list = [...this.questsById.values()];
    if (category) list = list.filter((q) => q.category === String(category).toUpperCase());
    if (region) list = list.filter((q) => q.earthRegion === String(region).toUpperCase());

    const publicClueVaults = Object.values(PBKDF2_CLUE_VAULTS).map((v) => ({
      clueId: v.clueId,
      questId: v.questId,
      spaceId: v.spaceId,
      algorithm: v.algorithm,
      iterations: v.iterations,
      saltHex: v.saltHex,
      architecturalRiddle: v.architecturalRiddle,
      stationAnchor: v.stationAnchor,
    }));

    return {
      ok: true,
      version: V81_WORLDWIDE_RPG_VERSION,
      allQuestsFreeUsd: 0,
      zeroPayToWin: true,
      frozenSpawnBox: FROZEN_SPAWN_BOX,
      canonicalSpine: {
        authored290: this.spineSummary.authored290,
        multifloor3600: this.spineSummary.multifloor3600,
      },
      categories: V81_RPG_CATEGORIES,
      earthRegions: EARTH_REGIONS_7,
      trophies: this.spineSummary.trophies.map((t) => ({
        trophyId: t.trophyKind,
        trophyName: t.trophyName,
        districtId: t.districtId,
        glbPath: t.url,
        sha256: t.sha256,
        bytes: t.bytes,
        triangles: t.triangles,
      })),
      clueVaults: publicClueVaults,
      quests: list,
      totalQuests: list.length,
    };
  }

  _ensureProfileRow(passportId) {
    const nowIso = new Date(this.now()).toISOString();
    let row = this.db.prepare('SELECT * FROM v81_rpg_citizen_profile WHERE passport_id = ?').get(passportId);
    if (!row) {
      this.db.prepare(`
        INSERT INTO v81_rpg_citizen_profile (
          passport_id, total_xp, level, unlocked_titles_json, active_title,
          unlocked_trophies_json, verified_clues_json, wa26_showcase_spaces_json, updated_at
        ) VALUES (?, 0, 1, '["Citizen Explorer"]', 'Citizen Explorer', '[]', '[]', '[]', ?)
      `).run(passportId, nowIso);
      row = this.db.prepare('SELECT * FROM v81_rpg_citizen_profile WHERE passport_id = ?').get(passportId);
    }
    return row;
  }

  getCitizenProfile(passportId) {
    if (!passportId) {
      return {
        ok: true,
        authenticated: false,
        passportId: null,
        totalXp: 0,
        level: 1,
        activeTitle: 'Citizen Visitor',
        unlockedTitles: ['Citizen Visitor'],
        unlockedTrophies: [],
        verifiedClues: [],
        wa26ShowcaseSpaces: [],
        quests: [],
        placedTrophies: [],
      };
    }
    const row = this._ensureProfileRow(passportId);
    const questRows = this.db.prepare('SELECT * FROM v81_rpg_citizen_quests WHERE passport_id = ? ORDER BY accepted_at ASC').all(passportId);
    const placedRows = this.db.prepare('SELECT * FROM v81_rpg_placed_trophies WHERE passport_id = ? ORDER BY placed_at ASC').all(passportId);

    return {
      ok: true,
      authenticated: true,
      passportId,
      totalXp: row.total_xp,
      level: row.level,
      activeTitle: row.active_title || 'Citizen Explorer',
      unlockedTitles: JSON.parse(row.unlocked_titles_json || '[]'),
      unlockedTrophies: JSON.parse(row.unlocked_trophies_json || '[]'),
      verifiedClues: JSON.parse(row.verified_clues_json || '[]'),
      wa26ShowcaseSpaces: JSON.parse(row.wa26_showcase_spaces_json || '[]'),
      quests: questRows.map((q) => ({
        questId: q.quest_id,
        category: q.category,
        status: q.status,
        currentStageIndex: q.current_stage_index,
        completedStages: JSON.parse(q.completed_stages_json || '[]'),
        stageReceipts: JSON.parse(q.stage_receipts_json || '{}'),
        xpAwarded: q.xp_awarded,
        acceptedAt: q.accepted_at,
        updatedAt: q.updated_at,
        completedAt: q.completed_at,
      })),
      placedTrophies: placedRows.map((p) => this._formatPlacement(p)),
      updatedAt: row.updated_at,
    };
  }

  _formatPlacement(p) {
    return {
      placementId: p.placement_id,
      trophyId: p.trophy_id,
      trophyName: p.trophy_name,
      glbPath: p.glb_path,
      glbSha256: p.glb_sha256,
      questId: p.quest_id,
      spaceId: p.space_id,
      position: JSON.parse(p.position_json),
      rotation: JSON.parse(p.rotation_json),
      scale: p.scale,
      wa26Track2Eligible: Boolean(p.wa26_track2_eligible),
      placedAt: p.placed_at,
    };
  }

  acceptQuest({ passportId, questId }) {
    const quest = this.questsById.get(String(questId || '').trim());
    if (!quest) {
      return { httpStatus: 404, body: { ok: false, errorCode: 'ERR_QUEST_NOT_FOUND', questId } };
    }
    this._ensureProfileRow(passportId);
    const nowIso = new Date(this.now()).toISOString();
    const existing = this.db.prepare('SELECT * FROM v81_rpg_citizen_quests WHERE passport_id = ? AND quest_id = ?').get(passportId, quest.questId);
    if (existing) {
      return {
        httpStatus: 200,
        body: {
          ok: true,
          alreadyAccepted: true,
          questId: quest.questId,
          status: existing.status,
          currentStageIndex: existing.current_stage_index,
          completedStages: JSON.parse(existing.completed_stages_json || '[]'),
          quest,
        },
      };
    }

    this.db.prepare(`
      INSERT INTO v81_rpg_citizen_quests (
        passport_id, quest_id, category, status, current_stage_index,
        completed_stages_json, stage_receipts_json, xp_awarded, accepted_at, updated_at
      ) VALUES (?, ?, ?, 'ACTIVE', 0, '[]', '{}', 0, ?, ?)
    `).run(passportId, quest.questId, quest.category, nowIso, nowIso);

    return {
      httpStatus: 201,
      body: {
        ok: true,
        alreadyAccepted: false,
        questId: quest.questId,
        category: quest.category,
        status: 'ACTIVE',
        currentStageIndex: 0,
        freeUsd: 0,
        quest,
      },
    };
  }

  verifyClue({ passportId, questId = '', clueId = '', passphrase = '' }) {
    const vault = PBKDF2_CLUE_VAULTS[String(clueId || '').trim()]
      || Object.values(PBKDF2_CLUE_VAULTS).find((v) => v.questId === String(questId || '').trim());
    if (!vault) {
      return { httpStatus: 404, body: { ok: false, errorCode: 'ERR_CLUE_VAULT_NOT_FOUND', clueId, questId } };
    }

    const norm = normalizePassphrase(passphrase);
    if (!norm || norm.length < 6 || norm.length > 160) {
      return { httpStatus: 400, body: { ok: false, errorCode: 'ERR_CLUE_PASSPHRASE_EMPTY', clueId: vault.clueId } };
    }

    const t0 = performance.now();
    const derived = crypto.pbkdf2Sync(
      norm,
      Buffer.from(vault.saltHex, 'hex'),
      vault.iterations,
      vault.keyBytes,
      'sha256'
    );
    const expected = Buffer.from(vault.digestHex, 'hex');
    const matched = derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
    const pbkdf2Ms = Number((performance.now() - t0).toFixed(2));

    if (!matched) {
      return {
        httpStatus: 422,
        body: {
          ok: false,
          errorCode: 'ERR_CLUE_PASSPHRASE_MISMATCH',
          clueId: vault.clueId,
          algorithm: vault.algorithm,
          iterations: vault.iterations,
          pbkdf2Ms,
        },
      };
    }

    const prof = this._ensureProfileRow(passportId);
    const verifiedList = JSON.parse(prof.verified_clues_json || '[]');
    const nowIso = new Date(this.now()).toISOString();
    const verificationProofHash = sha256Hex(`${passportId}|${vault.clueId}|${vault.digestHex}`);
    if (!verifiedList.some((c) => c.clueId === vault.clueId)) {
      verifiedList.push({
        clueId: vault.clueId,
        questId: vault.questId,
        spaceId: vault.spaceId,
        algorithm: vault.algorithm,
        iterations: vault.iterations,
        proofSha256: verificationProofHash,
        verifiedAt: nowIso,
      });
      this.db.prepare('UPDATE v81_rpg_citizen_profile SET verified_clues_json = ?, updated_at = ? WHERE passport_id = ?')
        .run(JSON.stringify(verifiedList), nowIso, passportId);
    }

    return {
      httpStatus: 200,
      body: {
        ok: true,
        verified: true,
        clueId: vault.clueId,
        questId: vault.questId,
        spaceId: vault.spaceId,
        algorithm: vault.algorithm,
        iterations: vault.iterations,
        pbkdf2Ms,
        proofSha256: verificationProofHash,
      },
    };
  }

  async _runClerk4680Commission(quest, telemetry = {}) {
    const t0 = performance.now();
    const question = String(
      telemetry.question ||
      `Commission quest ${quest.questId}: confirm bespoke showcase tolerances, zero-warehouse escrow, and $0 citizen software pairing.`
    ).trim().slice(0, 260);
    const listings = [
      { title: `${quest.title} Commissioned Spec`, price_cents: 14900, fulfillment_mode: 'CARRIER_DELIVERY_HOLD' },
      { title: 'In-City Sovereign Workbench Pairing', price_cents: 0, fulfillment_mode: 'INSTANT_DIGITAL_SANDBOX' },
    ];
    const fallbackReply = `${quest.hostAgent.name} (${quest.storeId || 'F2'}): Commission verified. Window-display tolerances locked at 0.05 m, Track-1 delivery-hold escrow armed, and in-city software execution stays $0.00.`;
    try {
      const live = await queryStorefrontClerk4680({
        storefront: { title: `${quest.locationLabel} (${quest.storeId || 'MARKETPLACE'})` },
        listings,
        citizenQuestion: question,
        maxTokens: 80,
      });
      const reply = live && live.reply && live.reply.length >= 8 ? live.reply : fallbackReply;
      return {
        source: live && live.reply && live.reply.length >= 8 ? 'CLERK_NANO_4680_LIVE' : 'DETERMINISTIC_CLERK_4680_CATALOG_FALLBACK',
        clerkId: quest.hostAgent.id,
        clerkName: quest.hostAgent.name,
        ttftMs: live?.ttftMs ?? null,
        elapsedMs: Number((performance.now() - t0).toFixed(2)),
        zeroExternalApis: true,
        reply,
      };
    } catch (err) {
      return {
        source: 'DETERMINISTIC_CLERK_4680_CATALOG_FALLBACK',
        clerkId: quest.hostAgent.id,
        clerkName: quest.hostAgent.name,
        fallbackReason: String(err && err.message || err).slice(0, 120),
        elapsedMs: Number((performance.now() - t0).toFixed(2)),
        zeroExternalApis: true,
        reply: fallbackReply,
      };
    }
  }

  async advanceStage({ passportId, questId, stageId = '', telemetry = {} }) {
    const quest = this.questsById.get(String(questId || '').trim());
    if (!quest) {
      return { httpStatus: 404, body: { ok: false, errorCode: 'ERR_QUEST_NOT_FOUND', questId } };
    }

    // Auto-accept if citizen initiates stage 0 directly from 3D proximity trigger
    let qRow = this.db.prepare('SELECT * FROM v81_rpg_citizen_quests WHERE passport_id = ? AND quest_id = ?').get(passportId, quest.questId);
    if (!qRow) {
      this.acceptQuest({ passportId, questId: quest.questId });
      qRow = this.db.prepare('SELECT * FROM v81_rpg_citizen_quests WHERE passport_id = ? AND quest_id = ?').get(passportId, quest.questId);
    }

    const completedStages = JSON.parse(qRow.completed_stages_json || '[]');
    const stageReceipts = JSON.parse(qRow.stage_receipts_json || '{}');
    if (qRow.status === 'COMPLETED') {
      return {
        httpStatus: 200,
        body: {
          ok: true,
          alreadyCompleted: true,
          questId: quest.questId,
          status: 'COMPLETED',
          xpAwarded: qRow.xp_awarded,
          rewardTrophy: quest.rewardTrophy,
          rewardTitle: quest.rewardTitle,
          profile: this.getCitizenProfile(passportId),
        },
      };
    }

    const targetStage = stageId
      ? quest.stages.find((s) => s.stageId === String(stageId).trim())
      : quest.stages[qRow.current_stage_index];
    if (!targetStage) {
      return { httpStatus: 400, body: { ok: false, errorCode: 'ERR_INVALID_QUEST_STAGE', questId: quest.questId, stageId } };
    }

    const expectedStage = quest.stages[qRow.current_stage_index];
    if (expectedStage && targetStage.index > expectedStage.index) {
      return {
        httpStatus: 409,
        body: {
          ok: false,
          errorCode: 'ERR_STAGE_OUT_OF_ORDER',
          expectedStageId: expectedStage.stageId,
          attemptedStageId: targetStage.stageId,
        },
      };
    }

    const nowIso = new Date(this.now()).toISOString();
    const receiptDetail = {
      stageId: targetStage.stageId,
      verb: targetStage.verb,
      verifiedAt: nowIso,
    };

    // --- Deterministic Domain Verification per Stage Verb ---
    if (targetStage.requiresClueId) {
      const prof = this._ensureProfileRow(passportId);
      let verifiedClues = JSON.parse(prof.verified_clues_json || '[]');
      let match = verifiedClues.find((c) => c.clueId === targetStage.requiresClueId);
      if (!match && telemetry && telemetry.passphrase) {
        const vr = this.verifyClue({
          passportId,
          questId: quest.questId,
          clueId: targetStage.requiresClueId,
          passphrase: telemetry.passphrase,
        });
        if (vr.httpStatus !== 200) return vr;
        verifiedClues = JSON.parse(this._ensureProfileRow(passportId).verified_clues_json || '[]');
        match = verifiedClues.find((c) => c.clueId === targetStage.requiresClueId);
      }
      if (!match) {
        return {
          httpStatus: 422,
          body: {
            ok: false,
            errorCode: 'ERR_PBKDF2_CLUE_NOT_VERIFIED',
            requiredClueId: targetStage.requiresClueId,
            message: 'Verify the room/observatory PBKDF2 clue vault before advancing this stage.',
          },
        };
      }
      receiptDetail.pbkdf2ProofSha256 = match.proofSha256;
      receiptDetail.clueId = match.clueId;
    }

    if (targetStage.verb === 'COMMISSION_CLERK_4680') {
      receiptDetail.clerk4680 = await this._runClerk4680Commission(quest, telemetry || {});
    } else if (targetStage.verb === 'ENGAGE_KINETIC_K_PUZZLE') {
      const ringDeg = Number(telemetry?.ringAlignmentDeg ?? 108);
      if (!Number.isFinite(ringDeg) || Math.abs(ringDeg - 108) > 12) {
        return {
          httpStatus: 422,
          body: {
            ok: false,
            errorCode: 'ERR_KINETIC_ALIGNMENT_OUT_OF_TOLERANCE',
            expectedDeg: 108,
            submittedDeg: ringDeg,
          },
        };
      }
      receiptDetail.kineticPuzzle = { keyBinding: 'KeyK', tickHz: 240, alignedDeg: ringDeg, harmonicLocked: true };
    } else if (targetStage.verb === 'REMODEL_TRANSFORM_STAGE') {
      receiptDetail.remodelStaging = {
        mode: String(telemetry?.mode || 'DUAL_AI_AND_TRANSFORM_CONTROLS'),
        spaceId: String(telemetry?.spaceId || quest.homeSpaceId || 'WA13-FREE-HOME-01'),
        stagedPartsCount: Math.max(1, Number(telemetry?.stagedPartsCount || 3)),
        kelvin: Number(telemetry?.kelvin || 2700),
      };
    } else if (targetStage.verb === 'VERIFY_SW336_HYDROSTATICS') {
      const gmM = Number(telemetry?.metacentricHeightGmM ?? 1.42);
      if (!Number.isFinite(gmM) || gmM < 0.85) {
        return {
          httpStatus: 422,
          body: { ok: false, errorCode: 'ERR_SW336_GM_BELOW_MINIMUM', minimumGmM: 0.85, submittedGmM: gmM },
        };
      }
      receiptDetail.sw336SeaTrial = {
        suite: 'SUITE-OCEANIC-TRILLION-100',
        hullId: String(telemetry?.hullId || 'SW336-CUSTOM-TRIMARAN-01'),
        metacentricHeightGmM: gmM,
        peakRightingArmGzM: Number(telemetry?.peakGzM ?? 0.94),
        gerstnerWaveStable: true,
      };
    } else if (targetStage.verb === 'DIVE_SURVEY_ZONE' || targetStage.verb === 'SURVEY_ATLANTIS_49_MONUMENTS') {
      const reqDepth = Number(targetStage.targetDepthM || 18);
      const depthM = Number(telemetry?.depthM ?? reqDepth);
      if (!Number.isFinite(depthM) || depthM < reqDepth * 0.85) {
        return {
          httpStatus: 422,
          body: { ok: false, errorCode: 'ERR_SUBSEA_DEPTH_NOT_REACHED', requiredDepthM: reqDepth, submittedDepthM: depthM },
        };
      }
      const hydrostaticPressureMPa = Number((depthM * 0.01004).toFixed(2));
      receiptDetail.subseaTelemetry = {
        depthM,
        zone: depthM >= 4000 ? 'ABYSSAL_HADAL_TRENCH' : depthM >= 1000 ? 'BIOLUMINESCENT_MIDNIGHT' : depthM >= 200 ? 'TWILIGHT_MESOPELAGIC' : 'SUNLIT_CORAL_REEF',
        hydrostaticPressureMPa,
        titaniumHullSafetyFactor: Number(telemetry?.titaniumHullSafetyFactor ?? 2.35),
        atlantisMonumentsSurveyed: targetStage.verb === 'SURVEY_ATLANTIS_49_MONUMENTS'
          ? Math.min(49, Math.max(49, Number(telemetry?.atlantisMonumentsSurveyed ?? 49)))
          : undefined,
      };
    } else if (quest.earthRegion) {
      receiptDetail.earthRegionalHost = {
        region: quest.earthRegion,
        city: quest.earthCity,
        hostAgentId: quest.hostAgent.id,
        hostAgentName: quest.hostAgent.name,
        companion3d: quest.hostAgent.companionGlb,
      };
    }

    receiptDetail.receiptSha256 = sha256Hex(JSON.stringify({
      passportId,
      questId: quest.questId,
      stageId: targetStage.stageId,
      verb: targetStage.verb,
    }));

    if (!completedStages.includes(targetStage.stageId)) {
      completedStages.push(targetStage.stageId);
    }
    stageReceipts[targetStage.stageId] = receiptDetail;

    const nextIndex = Math.min(quest.stages.length, completedStages.length);
    const allDone = completedStages.length >= quest.stages.length;
    const status = allDone ? 'COMPLETED' : 'ACTIVE';
    const xpAwarded = allDone ? quest.xpReward : 0;

    this.db.prepare(`
      UPDATE v81_rpg_citizen_quests
      SET status = ?, current_stage_index = ?, completed_stages_json = ?, stage_receipts_json = ?,
          xp_awarded = ?, updated_at = ?, completed_at = ?
      WHERE passport_id = ? AND quest_id = ?
    `).run(
      status,
      nextIndex,
      JSON.stringify(completedStages),
      JSON.stringify(stageReceipts),
      xpAwarded,
      nowIso,
      allDone ? nowIso : null,
      passportId,
      quest.questId
    );

    let unlockedNow = null;
    if (allDone) {
      const prof = this._ensureProfileRow(passportId);
      const totalXp = Number(prof.total_xp || 0) + quest.xpReward;
      const level = 1 + Math.floor(totalXp / 300);
      const titles = JSON.parse(prof.unlocked_titles_json || '[]');
      if (quest.rewardTitle && !titles.includes(quest.rewardTitle)) titles.push(quest.rewardTitle);

      const trophies = JSON.parse(prof.unlocked_trophies_json || '[]');
      if (!trophies.some((t) => t.trophyId === quest.rewardTrophy.trophyId)) {
        trophies.push({
          ...quest.rewardTrophy,
          earnedFromQuestId: quest.questId,
          unlockedAt: nowIso,
        });
      }

      const wa26Spaces = JSON.parse(prof.wa26_showcase_spaces_json || '[]');
      if (quest.wa26Track2Eligible) {
        const spId = String(telemetry?.spaceId || quest.homeSpaceId || 'WA13-FREE-HOME-01');
        if (!wa26Spaces.some((s) => s.spaceId === spId)) {
          wa26Spaces.push({
            spaceId: spId,
            certifiedByQuestId: quest.questId,
            regime: 'B',
            track: 2,
            allowedRails: ['solana_prv', 'chain_777111'],
            fiatForbiddenCode: 'ERR_REGIME_B_FIAT_FORBIDDEN',
            certifiedAt: nowIso,
          });
        }
      }

      this.db.prepare(`
        UPDATE v81_rpg_citizen_profile
        SET total_xp = ?, level = ?, unlocked_titles_json = ?, active_title = ?,
            unlocked_trophies_json = ?, wa26_showcase_spaces_json = ?, updated_at = ?
        WHERE passport_id = ?
      `).run(
        totalXp,
        level,
        JSON.stringify(titles),
        quest.rewardTitle || prof.active_title,
        JSON.stringify(trophies),
        JSON.stringify(wa26Spaces),
        nowIso,
        passportId
      );

      unlockedNow = {
        xpEarned: quest.xpReward,
        totalXp,
        level,
        unlockedTitle: quest.rewardTitle,
        unlockedTrophy: quest.rewardTrophy,
        wa26Track2Eligible: Boolean(quest.wa26Track2Eligible),
      };
    }

    return {
      httpStatus: 200,
      body: {
        ok: true,
        questId: quest.questId,
        stageCompleted: targetStage.stageId,
        stageReceipt: receiptDetail,
        status,
        currentStageIndex: nextIndex,
        totalStages: quest.stages.length,
        completedStages,
        questCompletedNow: allDone,
        rewardsUnlocked: unlockedNow,
        profile: this.getCitizenProfile(passportId),
      },
    };
  }

  placeTrophy({ passportId, trophyId, spaceId = 'WA13-FREE-HOME-01', position = { x: 0, y: 24, z: 1.4 }, rotation = { x: 0, y: 0, z: 0 }, scale = 1.0 }) {
    const cleanTrophyId = String(trophyId || '').trim();
    const cleanSpaceId = String(spaceId || 'WA13-FREE-HOME-01').trim().slice(0, 80);
    if (!/^[A-Za-z0-9_.:#-]{3,80}$/.test(cleanSpaceId)) {
      return { httpStatus: 400, body: { ok: false, errorCode: 'ERR_INVALID_SPACE_ID', spaceId } };
    }

    const trophySpec = this.trophiesByKind.get(cleanTrophyId);
    if (!trophySpec) {
      return { httpStatus: 404, body: { ok: false, errorCode: 'ERR_TROPHY_NOT_IN_MANIFEST', trophyId: cleanTrophyId } };
    }

    const prof = this._ensureProfileRow(passportId);
    const unlockedTrophies = JSON.parse(prof.unlocked_trophies_json || '[]');
    const earned = unlockedTrophies.find((t) => t.trophyId === cleanTrophyId);
    if (!earned) {
      return {
        httpStatus: 403,
        body: {
          ok: false,
          errorCode: 'ERR_TROPHY_NOT_UNLOCKED_BY_QUEST',
          trophyId: cleanTrophyId,
          message: 'Trophies are earned strictly through completed $0.00 RPG quests (zero pay-to-win).',
        },
      };
    }

    const pos = sanitizeVec3(position, { x: 0, y: 24.0, z: 1.4 }, 2500);
    const rot = sanitizeVec3(rotation, { x: 0, y: 0, z: 0 }, Math.PI * 4);
    const safeScale = Number(Math.max(0.25, Math.min(3.0, Number(scale) || 1.0)).toFixed(3));
    const nowIso = new Date(this.now()).toISOString();
    const placementId = 'TRPL-' + sha256Hex(`${passportId}|${cleanSpaceId}|${cleanTrophyId}`).slice(0, 16).toUpperCase();

    this.db.prepare(`
      INSERT INTO v81_rpg_placed_trophies (
        placement_id, passport_id, trophy_id, trophy_name, glb_path, glb_sha256,
        quest_id, space_id, position_json, rotation_json, scale, wa26_track2_eligible, placed_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
      ON CONFLICT(passport_id, space_id, trophy_id) DO UPDATE SET
        position_json = excluded.position_json,
        rotation_json = excluded.rotation_json,
        scale = excluded.scale,
        placed_at = excluded.placed_at
    `).run(
      placementId,
      passportId,
      cleanTrophyId,
      trophySpec.trophyName,
      trophySpec.url,
      trophySpec.sha256,
      earned.earnedFromQuestId || 'V81-RPG',
      cleanSpaceId,
      JSON.stringify(pos),
      JSON.stringify(rot),
      safeScale,
      nowIso
    );

    // Ensure spaceId is registered in WA26 Track-2 showcase eligibility list
    const wa26Spaces = JSON.parse(prof.wa26_showcase_spaces_json || '[]');
    if (!wa26Spaces.some((s) => s.spaceId === cleanSpaceId)) {
      wa26Spaces.push({
        spaceId: cleanSpaceId,
        certifiedByQuestId: earned.earnedFromQuestId || 'V81-RPG',
        regime: 'B',
        track: 2,
        allowedRails: ['solana_prv', 'chain_777111'],
        fiatForbiddenCode: 'ERR_REGIME_B_FIAT_FORBIDDEN',
        certifiedAt: nowIso,
      });
      this.db.prepare('UPDATE v81_rpg_citizen_profile SET wa26_showcase_spaces_json = ?, updated_at = ? WHERE passport_id = ?')
        .run(JSON.stringify(wa26Spaces), nowIso, passportId);
    }

    const saved = this.db.prepare('SELECT * FROM v81_rpg_placed_trophies WHERE passport_id = ? AND space_id = ? AND trophy_id = ?')
      .get(passportId, cleanSpaceId, cleanTrophyId);

    return {
      httpStatus: 200,
      body: {
        ok: true,
        placement: this._formatPlacement(saved),
        shareUrls: {
          myHomeTourUrl: `/my_home.html?tour=${encodeURIComponent(cleanSpaceId)}`,
          hypercityTourUrl: `/v77-hypercity/?tour=${encodeURIComponent(cleanSpaceId)}`,
        },
        wa26Track2Showcase: {
          eligible: true,
          spaceId: cleanSpaceId,
          regime: 'B',
          track: 2,
          allowedRails: ['solana_prv', 'chain_777111'],
          fiatForbiddenCode: 'ERR_REGIME_B_FIAT_FORBIDDEN',
        },
      },
    };
  }

  getSpaceTour(spaceId) {
    const cleanSpaceId = String(spaceId || '').trim().slice(0, 80);
    if (!cleanSpaceId) {
      return { httpStatus: 400, body: { ok: false, errorCode: 'ERR_MISSING_SPACE_ID' } };
    }
    const rows = this.db.prepare('SELECT * FROM v81_rpg_placed_trophies WHERE space_id = ? ORDER BY placed_at ASC').all(cleanSpaceId);
    const placements = rows.map((r) => ({
      ...this._formatPlacement(r),
      citizenBadge: 'CITIZEN-' + sha256Hex('anon-tour|' + r.passport_id).slice(0, 10).toUpperCase(),
    }));
    return {
      httpStatus: 200,
      body: {
        ok: true,
        spaceId: cleanSpaceId,
        trophiesCount: placements.length,
        placedTrophies: placements,
        shareUrls: {
          myHomeTourUrl: `/my_home.html?tour=${encodeURIComponent(cleanSpaceId)}`,
          hypercityTourUrl: `/v77-hypercity/?tour=${encodeURIComponent(cleanSpaceId)}`,
        },
        wa26Track2Showcase: {
          eligible: placements.length > 0,
          regime: 'B',
          track: 2,
          allowedRails: ['solana_prv', 'chain_777111'],
          fiatForbiddenCode: 'ERR_REGIME_B_FIAT_FORBIDDEN',
          signAllowedForAi: false,
        },
        credit: 'A PROVADIA Production.',
      },
    };
  }

  quoteDecoratedSpaceShowcase({ spaceId = 'WA13-FREE-HOME-01', rail = 'solana_prv' } = {}) {
    const cleanRail = String(rail || '').trim().toLowerCase();
    if (cleanRail === 'stripe' || cleanRail === 'paypal' || cleanRail === 'fiat' || cleanRail === 'card') {
      return {
        httpStatus: 403,
        body: {
          ok: false,
          errorCode: 'ERR_REGIME_B_FIAT_FORBIDDEN',
          regime: 'B',
          track: 2,
          rail: cleanRail,
          allowedRails: ['solana_prv', 'chain_777111'],
          message: 'WA26 decorated virtual property showcase/resale settles strictly on Track 2 (PROVADIA Coin or Chain 777111 ONLY).',
        },
      };
    }
    if (cleanRail !== 'solana_prv' && cleanRail !== 'chain_777111') {
      return {
        httpStatus: 400,
        body: { ok: false, errorCode: 'ERR_UNSUPPORTED_TRACK2_RAIL', rail: cleanRail, allowedRails: ['solana_prv', 'chain_777111'] },
      };
    }
    const tour = this.getSpaceTour(spaceId).body;
    return {
      httpStatus: 200,
      body: {
        ok: true,
        spaceId,
        regime: 'B',
        track: 2,
        rail: cleanRail,
        allowedRails: ['solana_prv', 'chain_777111'],
        decoratedTrophiesMounted: tour.trophiesCount,
        rehearsalOnlyUnarmed: true,
        walletSigningAllowedForAi: false,
      },
    };
  }

  cleanupPassportRows(passportId) {
    if (!passportId) return { deletedQuests: 0, deletedTrophies: 0, deletedProfile: 0 };
    const isQaLoopback = String(passportId).startsWith('QA-LOOPBACK-');
    const q = isQaLoopback
      ? this.db.prepare("DELETE FROM v81_rpg_citizen_quests WHERE passport_id = ? OR passport_id LIKE 'QA-LOOPBACK-%'").run(passportId)
      : this.db.prepare('DELETE FROM v81_rpg_citizen_quests WHERE passport_id = ?').run(passportId);
    const t = isQaLoopback
      ? this.db.prepare("DELETE FROM v81_rpg_placed_trophies WHERE passport_id = ? OR passport_id LIKE 'QA-LOOPBACK-%'").run(passportId)
      : this.db.prepare('DELETE FROM v81_rpg_placed_trophies WHERE passport_id = ?').run(passportId);
    const p = isQaLoopback
      ? this.db.prepare("DELETE FROM v81_rpg_citizen_profile WHERE passport_id = ? OR passport_id LIKE 'QA-LOOPBACK-%'").run(passportId)
      : this.db.prepare('DELETE FROM v81_rpg_citizen_profile WHERE passport_id = ?').run(passportId);
    return {
      deletedQuests: Number(q.changes || 0),
      deletedTrophies: Number(t.changes || 0),
      deletedProfile: Number(p.changes || 0),
    };
  }
}

export default WorldwidePropertyAndOceanRpgEngineV81;
