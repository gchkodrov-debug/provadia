// PROVADIA v72.0.0 — Section 20.1–20.3: Unified 4-Dimension (172 + Dim IV = 173 Worlds)
// 2,880-Quest RPG Engine, Dual Physical 3D Walking Bodies & Sovereign Keep-vs-Buy-vs-Resell Economy Ledger.
// Canonical Character Lock: #001 Solnik (MCR-0150) renders STRICTLY in his canonical 2,400-particle
// warm-golden horological boy form (1.32m youthful child form — elderly form permanently forbidden).
// A PROVADIA Production.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

export const SACRED_NON_COMMERCIAL_WORLDS = Object.freeze([
  'W01', 'W09', 'W14', 'W23', 'W24', 'W25', 'W26', 'W29', 'CP-10',
  'SANCTUARIES_108_ZOOS_BIODOMES_AQUARIUMS_PARKS',
  'PUBLIC_MUSEUMS_AND_GOLDEN_BRIDGES',
]);

export const SOVEREIGN_CROWN_ENGINES_NOT_FOR_SALE = Object.freeze([
  'ENGINE_M1_QWEN3_30B_A3B',
  'ENGINE_M2_QWEN36_35B_A3B',
  'PAPERCLIP_DUAL_BRAIN_COORDINATOR',
  'ISLAND_00_712_NODE_DNA_CORE',
  'KEEL_360_MATRIX_SUPERSTRUCTURE',
  'SOLANA_FILE_195_MINT_AUTHORITY',
  'CHAIN_777111_22_CORE_CONTRACTS',
]);

export const CITIZEN_FREE_BIRTHRIGHTS = Object.freeze({
  freeLifetimeHomesWa13Count: 2,
  myHomeRoute: '/my_home.html',
  free3dAvatarSkinsSlotB: [
    { id: 'SKIN-01', title: 'Aurelian Solar Knight', joints: 28, priceUsdCents: '0' },
    { id: 'SKIN-02', title: 'Varna Gold Navigator', joints: 28, priceUsdCents: '0' },
    { id: 'SKIN-03', title: 'Obsidian Chronometer Artisan', joints: 26, priceUsdCents: '0' },
    { id: 'SKIN-04', title: 'Sapphire Dome Scholar', joints: 26, priceUsdCents: '0' },
    { id: 'SKIN-05', title: 'Solnitsata Heritage Pathfinder', joints: 25, priceUsdCents: '0' },
    { id: 'SKIN-06', title: 'Celestial Citadel Pilot', joints: 28, priceUsdCents: '0' },
    { id: 'SKIN-07', title: 'Emerald Matrix Architect', joints: 26, priceUsdCents: '0' },
    { id: 'SKIN-08', title: 'Living Earth Sanctuary Ranger', joints: 25, priceUsdCents: '0' },
    { id: 'SKIN-09', title: 'Aeterna Verticalis Sky-Captain', joints: 28, priceUsdCents: '0' },
    { id: 'SKIN-10', title: 'Custom VRM-944 Sovereign Citizen', joints: 28, priceUsdCents: '0' },
  ],
  free3dAiPartnersSlotA: [
    { id: 'FC-021-A', title: 'Aurelian Wayfarer', heightMeters: 1.92, capability: 'Palm 24k-Gold Quest Scan Reticle & Bridge Guide', priceUsdCents: '0' },
    { id: 'FC-021-B', title: 'Obsidian Archivist', heightMeters: 1.62, capability: 'PBKDF2 Clue Vault & Chronicles Film Crosswalk', priceUsdCents: '0' },
    { id: 'FC-021-C', title: 'Astral Navigator', heightMeters: 1.80, capability: '6-Lens Space Telescope & Orbital Shuttle Co-Pilot', priceUsdCents: '0' },
    { id: 'FC-021-D', title: 'Sovereign Artisan', heightMeters: 2.02, capability: '3D EVOLUTION Construction Beam & Interior Furnisher', priceUsdCents: '0' },
    { id: 'IVO-V44', title: 'Ivo v44 Hybrid Partner', asset: 'ivo_cyborg_master_v44.glb', haliteShuntMaxPct: 81.9, capability: 'Palm Quest Reticle + EVOLUTION Beam', priceUsdCents: '0' },
  ],
  canonicalSolnikLock: Object.freeze({
    id: '#001-SOLNIK-MCR-0150',
    title: '#001 Solnik (MCR-0150)',
    canonicalForm: '2400_PARTICLE_WARM_GOLDEN_HOROLOGICAL_BOY',
    particleCount: 2400,
    heightMeters: 1.32,
    elderlyFormForbidden: true,
  }),
  worldAiPopulation: Object.freeze({
    w15EmbodiedWorkingAgents: 238,
    wa26PropertyEnvoy: 'Sera Vane (3D Dollhouse Tours · 0 Wallet Control)',
    neuralGround: 'Model #1 Qwen3-30B-A3B (17.50 GiB GGUF) + 10,016-Bit HDC Cortex',
  }),
  freeVideoVaultCount: 1086,
});

export const ANCIENT_MACHINE_ISLANDS_6 = Object.freeze([
  { id: 'AM-01', title: 'Antikythera 223-Tooth Saros Eclipse Gear Train', targetRatio: '223/19', unlocksPlanets: ['CP-01', 'CP-02'] },
  { id: 'AM-02', title: 'Plimpton-322 Base-60 Rational Quadrance Ziggurat', targetTriple: [119, 120, 169], unlocksPlanets: ['CP-03', 'CP-04'] },
  { id: 'AM-03', title: 'Inca Khipu 7-Bit Knotted Decimal & Binary Cord Loom', targetValue: 777111, unlocksPlanets: ['CP-05', 'CP-06'] },
  { id: 'AM-04', title: 'Banu Musa Hydromechanical Programmable Waterfall Drum', targetPins: 24, unlocksPlanets: ['CP-07'] },
  { id: 'AM-05', title: 'Alexandrian Planispheric Stereographic Astrolabe', targetDeclinationDeg: 23.439, unlocksPlanets: ['CP-08', 'CP-09'] },
  { id: 'AM-06', title: 'CP-10 6-Lens 1420.4058 MHz Hydrogen-Line Space Telescope', targetFreqMhz: 1420.4058, unlocksPlanets: ['CP-10'] },
]);

export const DIMENSION_IV_QUESTS_30 = Object.freeze(
  Array.from({ length: 30 }, (_, idx) => {
    const n = idx + 1;
    const stratum = (idx % 5) + 1;
    const titles = [
      'Subterranean TBM-04 Hyper-Rail Resonance Check',
      '1,420m Golden Sky-Bridge Maglev Cant Calibration',
      'Level-180 Sky-Apartment Horological Wall Alignment',
      'Waterfall Sky-Opera Rotunda Acoustic Harmonic Lock',
      'Crown Summit Space-Shuttle Hohmann Launch to Orbit-01',
    ];
    return {
      questId: `Q-DIM4-${String(n).padStart(2, '0')}`,
      worldCode: 'W-DIM4-01',
      dimension: 'DIM_IV_AETERNA_VERTICALIS',
      stratum,
      title: `${titles[stratum - 1]} (#${n})`,
      dualBodyRequired: true,
      pbkdf2ClueLinked: true,
      payToWin: false,
    };
  })
);

/**
 * Deterministic BigInt Sovereign Economy & No-Loss Resale Evaluator (Section 20.3)
 */
export function evaluateSovereignEconomySettlement({
  skuId,
  worldCode = '',
  itemCategory = 'software', // 'software' | 'property_deed' | 'resale_deed' | 'citizen_creator_item' | 'balcony_video_ad'
  rail = 'solana_coin',
  priceCentsBigInt = 149900n,
  originalDeedFloorCentsBigInt = 0n,
  hasW19Affiliate = false,
  isVerifiedCreatorAffiliate = false,
  affiliateDepth = 1,
} = {}) {
  const cleanSku = String(skuId || '').toUpperCase();
  const cleanWorld = String(worldCode || '').toUpperCase();
  const cleanRail = String(rail || '').toLowerCase();

  // 1. Sacred Crown Engine & Non-Commercial World Privatization Hard-Revert
  if (
    cleanSku === 'M1' || cleanSku === 'M2' ||
    SOVEREIGN_CROWN_ENGINES_NOT_FOR_SALE.some(k => cleanSku.includes(k))
  ) {
    return {
      ok: false,
      reverted: true,
      errorCode: 'HARD_REVERT_CROWN_ENGINE_NOT_FOR_SALE',
      message: 'Sovereign Engines #M1 and #M2 are strictly NOT FOR SALE (internal civilization ground).',
    };
  }

  if (
    itemCategory !== 'software' &&
    SACRED_NON_COMMERCIAL_WORLDS.includes(cleanWorld)
  ) {
    return {
      ok: false,
      reverted: true,
      errorCode: 'HARD_REVERT_SACRED_PUBLIC_WORLD_PRIVATIZATION_FORBIDDEN',
      message: `Sacred public world ${cleanWorld} is free forever (0 private sale, 0 ads).`,
    };
  }

  if (Number(affiliateDepth) > 1) {
    return {
      ok: false,
      reverted: true,
      errorCode: 'HARD_REVERT_MLM_FORBIDDEN',
      message: 'Single-level W19 referrals only (depth === 1; 0% multi-level MLM).',
    };
  }

  const gross = BigInt(priceCentsBigInt);

  // 2. Regime A — All 333 Standalone Softwares & #333 EVOLUTION (4 Live Rails)
  if (itemCategory === 'software') {
    const allowedRails = ['stripe', 'paypal', 'solana_coin', 'chain_777111'];
    if (!allowedRails.includes(cleanRail)) {
      return { ok: false, errorCode: 'ERR_UNKNOWN_PAYMENT_RAIL', message: `Unsupported rail: ${cleanRail}` };
    }
    const isNativeCoinOr777111 = cleanRail === 'solana_coin' || cleanRail === 'chain_777111';
    const discountPct = isNativeCoinOr777111 ? (cleanSku === 'WA03' ? 20n : 10n) : 0n;
    const netSettledCents = (gross * (100n - discountPct)) / 100n;
    const w19Pct = hasW19Affiliate ? (isVerifiedCreatorAffiliate ? 30n : 25n) : 0n;
    const affiliateCents = (netSettledCents * w19Pct) / 100n;
    const houseTreasuryCents = netSettledCents - affiliateCents;
    return {
      ok: true,
      regime: 'REGIME_A_4RAIL',
      rail: cleanRail,
      discountPct: Number(discountPct),
      settledCents: netSettledCents.toString(),
      splits: {
        houseTreasuryCents: houseTreasuryCents.toString(),
        w19SingleLevelAffiliateCents: affiliateCents.toString(),
      },
      customBridgeFrozen: true,
      autoSignWallet: false,
    };
  }

  // 3. Regime B — In-City Villas, Dim IV Sky-Apartments, 94 Orbital Units, Planets CP-01..09, Resales & Balcony Ads
  if (cleanRail === 'stripe' || cleanRail === 'paypal' || cleanRail === 'card') {
    return {
      ok: false,
      reverted: true,
      errorCode: 'HARD_REVERT_REGIME_B_FIAT_FORBIDDEN',
      message: 'In-world real estate, resales, planets, and balcony ad-frames settle STRICTLY on Solana File 195 PROVADIA Coin or Sovereign Chain 777111 (22 Contracts).',
    };
  }

  // WA26 Citizen-to-Citizen Resale No-Loss Rule (Ask >= OriginalDeedFloor; Atomic 80% Seller / 15% House / 5% W19)
  if (itemCategory === 'resale_deed') {
    const floor = BigInt(originalDeedFloorCentsBigInt);
    if (gross < floor) {
      return {
        ok: false,
        reverted: true,
        errorCode: 'HARD_REVERT_WA26_NO_LOSS_FLOOR_VIOLATION',
        message: `Resale ask (${gross}) must be >= Original Deed Floor (${floor}) — zero principal loss enforced.`,
      };
    }
    const seller80 = (gross * 80n) / 100n;
    const affiliate5 = hasW19Affiliate ? (gross * 5n) / 100n : 0n;
    const houseShare = gross - seller80 - affiliate5; // 20% without affiliate, 15% with 5% affiliate
    return {
      ok: true,
      regime: 'REGIME_B_2RAIL_WA26_NO_LOSS_RESALE',
      rail: cleanRail,
      settledCents: gross.toString(),
      noLossFloorVerified: true,
      splits: {
        citizenSeller80PctCents: seller80.toString(),
        houseTreasuryCents: houseShare.toString(),
        w19Affiliate5PctCents: affiliate5.toString(),
      },
      customBridgeFrozen: true,
      autoSignWallet: false,
    };
  }

  // Citizen-Created 3D Furniture, Skins, Mini-Games & Apps (70% Creator / 30% House)
  if (itemCategory === 'citizen_creator_item') {
    const creator70 = (gross * 70n) / 100n;
    const house30 = gross - creator70;
    return {
      ok: true,
      regime: 'REGIME_B_2RAIL_CREATOR_70_30',
      rail: cleanRail,
      settledCents: gross.toString(),
      splits: {
        citizenCreator70PctCents: creator70.toString(),
        houseTreasury30PctCents: house30.toString(),
      },
      customBridgeFrozen: true,
      autoSignWallet: false,
    };
  }

  return {
    ok: true,
    regime: 'REGIME_B_2RAIL_PRIMARY_DEED',
    rail: cleanRail,
    settledCents: gross.toString(),
    splits: { houseTreasuryCents: gross.toString() },
    customBridgeFrozen: true,
    autoSignWallet: false,
  };
}

export function buildUnified4DRpgManifest(repoRoot = ROOT) {
  const core290 = JSON.parse(fs.readFileSync(path.join(repoRoot, 'data/authored_290_quests_v4.json'), 'utf8'));
  const multi2560 = JSON.parse(fs.readFileSync(path.join(repoRoot, 'v72_organism/worlds/multiverse_v62_rev4.json'), 'utf8'));
  const coreCount = core290.totalQuests || (core290.quests || []).length;
  const multiCount = multi2560.counts?.quests || 2560;
  const dim4Count = DIMENSION_IV_QUESTS_30.length;

  const manifest = {
    schema: 'PROVADIA_V72_UNIFIED_4D_RPG_AND_DUAL_BODY_MANIFEST',
    version: '72.0.0',
    generatedAtUtc: new Date().toISOString(),
    credit: 'A PROVADIA Production.',
    publicIdentity: 'Citizen Passport',
    worldCoverage: {
      dimensions: 4,
      preserved172Worlds: 172,
      dimensionIVAeternaVerticalis: 1,
      totalActiveWorlds: 173,
    },
    questLedger: {
      core290Pbkdf2Spine: coreCount,
      multiverse39RealmSpine: multiCount,
      dimensionIVVerticalMetropolisSpine: dim4Count,
      totalConnectedQuests: coreCount + multiCount + dim4Count,
      ancientMachineIslandsCount: ANCIENT_MACHINE_ISLANDS_6.length,
      civicDisputesActive: ['DISP-W15-01', 'DISP-W02-01', 'DISP-W08-01'],
      chroniclesTwoWayLinked: 'EP001-EP101 + Movie #1 + Movie #2 + Living Book #97',
    },
    multiplayerComms: {
      wssShards: 101,
      proximitySpeechBubbleRadiusMeters: 25,
      webrtcCoturnPartyVoiceMaxPeers: 4,
      serverAudioRecordingBytes: 0,
      switchExcludedFromPublicRpgChat: true,
    },
    dualPhysical3dBodies: CITIZEN_FREE_BIRTHRIGHTS,
    machineIslands: ANCIENT_MACHINE_ISLANDS_6,
    dimensionIVQuests: DIMENSION_IV_QUESTS_30,
  };
  manifest.sha256Receipt = crypto.createHash('sha256').update(JSON.stringify(manifest)).digest('hex');
  fs.writeFileSync(
    path.join(repoRoot, 'v72_organism/rpg/unified_4d_2880_quests_manifest.json'),
    JSON.stringify(manifest, null, 2)
  );
  return manifest;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const m = buildUnified4DRpgManifest();
  const resaleCheck = evaluateSovereignEconomySettlement({
    skuId: 'WA26-VILLA-104',
    worldCode: 'W18',
    itemCategory: 'resale_deed',
    rail: 'solana_coin',
    priceCentsBigInt: 15000n,
    originalDeedFloorCentsBigInt: 9900n,
    hasW19Affiliate: true,
  });
  const sacredRevertCheck = evaluateSovereignEconomySettlement({
    skuId: 'W01-TEMPLE',
    worldCode: 'W01',
    itemCategory: 'property_deed',
    rail: 'solana_coin',
    priceCentsBigInt: 9900n,
  });
  console.log(JSON.stringify({
    ok: m.questLedger.totalConnectedQuests >= 2850 && resaleCheck.ok && sacredRevertCheck.reverted === true,
    totalWorlds: m.worldCoverage.totalActiveWorlds,
    totalQuests: m.questLedger.totalConnectedQuests,
    solnikForm: m.dualPhysical3dBodies.canonicalSolnikLock.canonicalForm,
    resaleSplit80_15_5: resaleCheck.splits,
    sacredWorldBlocked: sacredRevertCheck.errorCode,
  }, null, 2));
}
