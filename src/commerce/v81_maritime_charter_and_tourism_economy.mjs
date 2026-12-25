// PROVADIA v81.3.0 — Section 10: Paid Private Yacht, Cruise Liner & Excursion Submarine Ownership +
// Citizen Maritime Tourism, Cabin Remodeling & Charter Business Economy.
// File: /root/provadia-forge/src/commerce/v81_maritime_charter_and_tourism_economy.mjs
//
// Constitutional guarantees:
//   • $0.00 external spend, 0 paid APIs, 0 pseudo-random telemetry, 0 external trademarks.
//   • 17/17 frozen legacy files in BLUEPRINT_LOCK.json left strictly hands-off on the back burner.
//   • Free Everyday Citizen Mobility ($0.00 forever): personal bicycles, motorbikes, starter cars,
//     public inter-city trains, and basic harbor passenger ferries remain $0.00 free (0 paywalls added).
//   • SQLite WAL persisted strictly in /opt/provadia/data/v80_commerce/v81_maritime_charter.sqlite (0600),
//     NEVER inside git-tracked paths.
//   • Strict Two-Track separation:
//       - Track 2 (2-Rail ONLY: Solana PROVADIA Coin & Sovereign Chain 777111; Stripe/PayPal ->
//         HTTP 403 ERR_REGIME_B_FIAT_FORBIDDEN): Private Superyacht ($29/mo · $149/6mo · $249/yr),
//         Multi-Cabin Cruise Liner ($59/mo · $299/6mo · $499/yr), and Touring Submarine ($59/mo · $299/6mo · $499/yr)
//         auto-renewable Marina & Charter Licenses, permanent WA26 / C01..C22 (C18) Vessel Ownership Deeds,
//         and pre-moderated City Hologram Billboard departure ad slots.
//       - Track 1 (Cross-Citizen Maritime Tourism & Sleeping-Cabin Ticket Escrow, REHEARSAL / signAllowed:false):
//         Automated non-custodial escrow settles 80% to Vessel Owner / Tour Operator & 20% to PROVADIA House Treasury
//         (85% Operator / 15% Treasury on verified .edu marine research expeditions), enforcing 192/192 positive-margin
//         processor fee floors across all 4 Track-1 rails.
// A PROVADIA Production.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

import {
  classifyAsset,
  assertRailPermitted,
  runTrack1FeeMatrixSelfTest,
  normalizeRail,
  quoteAdPlan,
  RAILS,
  TRACK1_RAILS,
  TRACK2_RAILS,
  TRACK1_FEE_SCHEDULE,
  TREASURY_LABEL,
  CREDIT,
  FVR19,
  FILE_195_REFERENCE_USD_PER_PRV,
  CONTRACT_ADAPTERS,
} from './provadia_unified_treasury_ads_leases_and_resale_v80.mjs';
import { VERDICTS, canonicalJson } from '../security/ad_and_ugc_safety_moderation_gate_v80.mjs';
import {
  PARTS,
  emptyState,
  applyOps,
  parseRemodelCommand,
  validateEnvelope,
  canonicalize,
  buildDelta,
  validateGlb,
} from '../../v77-hypercity/v80_remodel_core.mjs';

export const V81_MARITIME_CHARTER_VERSION = '81.3.0-maritime-charter-and-tourism-economy';
export const FROZEN_SPAWN_BOX = Object.freeze({ xMin: -180, xMax: 180, zMin: -165, zMax: 160 });

// 3D Private Marina Berth & Departure Kiosk coordinates — strictly outside x:[-180,180], z:[-165,160]
// and behind the opening Front Boulevard camera (z >= 295, x <= -285).
export const MARINA_BERTH_3D_GEOMETRY = Object.freeze({
  marinaId: 'V81_SOVEREIGN_HARBOR_PRIVATE_MARINA_PIER',
  x: -335,
  y: 0,
  z: 340,
  basinWidthM: 76,
  basinLengthM: 72,
  marketplaceTowerF8Position: Object.freeze({ x: 245, y: 98.0, z: 320, floor: 8, floorCode: 'F8' }),
});

// ---------------------------------------------------------------------------------------------------
// 10.2 Free Everyday Citizen Mobility ($0.00 forever — 0 paywalls added)
// ---------------------------------------------------------------------------------------------------
export const FREE_EVERYDAY_MOBILITY_CATALOG = Object.freeze([
  {
    mobilityId: 'FREE-MOBILITY-BICYCLE',
    mode: 'PERSONAL_BICYCLE',
    title: 'Personal Citizen Commuter & Coastal Trail Bicycle',
    priceCents: 0,
    priceUsd: 0.0,
    paywallAdded: false,
    licenseRequired: false,
    accessRule: 'FREE_FOR_EVERY_CITIZEN_FOREVER',
  },
  {
    mobilityId: 'FREE-MOBILITY-MOTORBIKE',
    mode: 'PERSONAL_MOTORBIKE',
    title: 'Personal Citizen Cruiser Motorbike',
    priceCents: 0,
    priceUsd: 0.0,
    paywallAdded: false,
    licenseRequired: false,
    accessRule: 'FREE_FOR_EVERY_CITIZEN_FOREVER',
  },
  {
    mobilityId: 'FREE-MOBILITY-STARTER-CAR',
    mode: 'STARTER_CAR',
    title: 'Citizen Garage Starter Grand Tourer & Off-Road SUV',
    priceCents: 0,
    priceUsd: 0.0,
    paywallAdded: false,
    licenseRequired: false,
    accessRule: 'FREE_FOR_EVERY_CITIZEN_FOREVER',
  },
  {
    mobilityId: 'FREE-MOBILITY-PUBLIC-INTERCITY-TRAIN',
    mode: 'PUBLIC_INTERCITY_TRAIN',
    title: 'Public Inter-City, District & Continental High-Speed Rail',
    priceCents: 0,
    priceUsd: 0.0,
    paywallAdded: false,
    licenseRequired: false,
    accessRule: 'FREE_FOR_EVERY_CITIZEN_FOREVER',
  },
  {
    mobilityId: 'FREE-MOBILITY-HARBOR-PASSENGER-FERRY',
    mode: 'BASIC_HARBOR_PASSENGER_FERRY',
    title: 'Public Harbor & Strait Citizen Passenger Ferry',
    glbAsset: '/assets/vessels_glb/provadia_harbor_passenger_ferry_v81.glb',
    priceCents: 0,
    priceUsd: 0.0,
    paywallAdded: false,
    licenseRequired: false,
    accessRule: 'FREE_FOR_EVERY_CITIZEN_FOREVER',
  },
]);

// ---------------------------------------------------------------------------------------------------
// Track 2 Commercial / Private Vessel Classes, Flagship GLBs, Marina Licenses & WA26 Deeds
// Strictly Track 2 (2-Rail: Solana PROVADIA Coin & Chain 777111 ONLY — HTTP 403 on Stripe/PayPal)
// ---------------------------------------------------------------------------------------------------
export const VESSEL_CLASSES = Object.freeze({
  PRIVATE_SUPERYACHT: {
    vesselClass: 'PRIVATE_SUPERYACHT',
    label: 'Private Superyachts & Island-Hopping Charter Yachts',
    track: 2,
    regime: 'B',
    allowedRails: TRACK2_RAILS,
    fiatPolicy: 'HTTP 403 ERR_REGIME_B_FIAT_FORBIDDEN',
    flagshipGlbs: Object.freeze([
      '/assets/vessels_glb/provadia_obsidian_superyacht_v81.glb',
    ]),
    software336CustomGlbSupported: true,
    software336SuiteId: 'SW-336:SUITE-OCEANIC-TRILLION-100',
    cabinParcelEnvelope: Object.freeze({ halfW: 7.0, halfD: 18.0, setbackM: 0, maxHeightM: 6.0 }),
    subseaCapable: false,
    maxRatedDepthM: 0,
    defaultCabinsCapacity: 12,
    licenseTiers: Object.freeze({
      YACHT_1MO: { planId: 'YACHT_1MO', skuId: 'VESSEL-YACHT-LICENSE-1MO', label: '1 Month Superyacht Marina & Charter License ($29/mo)', days: 30, priceCents: 2900, autoRenewDefault: true, contract: 'C13' },
      YACHT_6MO: { planId: 'YACHT_6MO', skuId: 'VESSEL-YACHT-LICENSE-6MO', label: '6 Months Superyacht Marina & Charter License ($149/6mo)', days: 182, priceCents: 14900, autoRenewDefault: true, contract: 'C13' },
      YACHT_1YR: { planId: 'YACHT_1YR', skuId: 'VESSEL-YACHT-LICENSE-1YR', label: '1 Year Superyacht Marina & Charter License ($249/yr)', days: 365, priceCents: 24900, autoRenewDefault: true, contract: 'C13' },
    }),
    permanentDeed: Object.freeze({
      deedSkuId: 'WA26-VESSEL-SUPERYACHT-DEED',
      label: 'Permanent WA26 / C01..C22 Private Superyacht Ownership Deed',
      priceCents: 89900,
      contract: 'C18',
      contractRange: 'WA26 / C01..C22',
      noLossFloor: true,
    }),
  },
  MULTI_CABIN_CRUISE_LINER: {
    vesselClass: 'MULTI_CABIN_CRUISE_LINER',
    label: 'Commercial Multi-Cabin Cruise Liners & Transoceanic Expedition Ships',
    track: 2,
    regime: 'B',
    allowedRails: TRACK2_RAILS,
    fiatPolicy: 'HTTP 403 ERR_REGIME_B_FIAT_FORBIDDEN',
    flagshipGlbs: Object.freeze([
      '/assets/vessels_glb/provadia_mega_cruise_liner_v81.glb',
      '/assets/vessels_glb/provadia_container_carrier_v81.glb',
    ]),
    software336CustomGlbSupported: true,
    software336SuiteId: 'SW-336:SUITE-OCEANIC-TRILLION-100',
    cabinParcelEnvelope: Object.freeze({ halfW: 11.0, halfD: 26.0, setbackM: 0, maxHeightM: 8.0 }),
    subseaCapable: false,
    maxRatedDepthM: 0,
    defaultCabinsCapacity: 120,
    licenseTiers: Object.freeze({
      LINER_1MO: { planId: 'LINER_1MO', skuId: 'VESSEL-LINER-LICENSE-1MO', label: '1 Month Commercial Cruise Liner Marina & Charter License ($59/mo)', days: 30, priceCents: 5900, autoRenewDefault: true, contract: 'C13' },
      LINER_6MO: { planId: 'LINER_6MO', skuId: 'VESSEL-LINER-LICENSE-6MO', label: '6 Months Commercial Cruise Liner Marina & Charter License ($299/6mo)', days: 182, priceCents: 29900, autoRenewDefault: true, contract: 'C13' },
      LINER_1YR: { planId: 'LINER_1YR', skuId: 'VESSEL-LINER-LICENSE-1YR', label: '1 Year Commercial Cruise Liner Marina & Charter License ($499/yr)', days: 365, priceCents: 49900, autoRenewDefault: true, contract: 'C13' },
    }),
    permanentDeed: Object.freeze({
      deedSkuId: 'WA26-VESSEL-CRUISE-LINER-DEED',
      label: 'Permanent WA26 / C01..C22 Multi-Cabin Cruise Liner Ownership Deed',
      priceCents: 189900,
      contract: 'C18',
      contractRange: 'WA26 / C01..C22',
      noLossFloor: true,
    }),
  },
  TOURING_SUBMARINE: {
    vesselClass: 'TOURING_SUBMARINE',
    label: 'Private Touring Submarines & Deep-Ocean Excursion Submersibles',
    track: 2,
    regime: 'B',
    allowedRails: TRACK2_RAILS,
    fiatPolicy: 'HTTP 403 ERR_REGIME_B_FIAT_FORBIDDEN',
    flagshipGlbs: Object.freeze([
      '/assets/vessels_glb/provadia_touring_submarine_v81.glb',
      '/assets/vessels_glb/provadia_glass_dome_research_submersible_v81.glb',
    ]),
    software336CustomGlbSupported: true,
    software336SuiteId: 'SW-336:SUITE-OCEANIC-TRILLION-100',
    cabinParcelEnvelope: Object.freeze({ halfW: 5.5, halfD: 15.0, setbackM: 0, maxHeightM: 5.0 }),
    subseaCapable: true,
    maxRatedDepthM: 11000,
    defaultCabinsCapacity: 18,
    licenseTiers: Object.freeze({
      SUBMARINE_1MO: { planId: 'SUBMARINE_1MO', skuId: 'SUBMARINE-MARINA-LICENSE-1MO', label: '1 Month Commercial Subsea Marina & Charter License ($59/mo)', days: 30, priceCents: 5900, autoRenewDefault: true, contract: 'C13' },
      SUBMARINE_6MO: { planId: 'SUBMARINE_6MO', skuId: 'SUBMARINE-MARINA-LICENSE-6MO', label: '6 Months Commercial Subsea Marina & Charter License ($299/6mo)', days: 182, priceCents: 29900, autoRenewDefault: true, contract: 'C13' },
      SUBMARINE_1YR: { planId: 'SUBMARINE_1YR', skuId: 'SUBMARINE-MARINA-LICENSE-1YR', label: '1 Year Commercial Subsea Marina & Charter License ($499/yr)', days: 365, priceCents: 49900, autoRenewDefault: true, contract: 'C13' },
    }),
    permanentDeed: Object.freeze({
      deedSkuId: 'WA26-VESSEL-SUBMARINE-DEED',
      label: 'Permanent WA26 / C01..C22 Touring Submarine Ownership Deed',
      priceCents: 129900,
      contract: 'C18',
      contractRange: 'WA26 / C01..C22',
      noLossFloor: true,
    }),
  },
});

const REPO_ROOT = '/root/provadia-forge';

function sha256Buf(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function enforceSqlite0600(dbFilePath) {
  for (const suffix of ['', '-wal', '-shm']) {
    const fp = `${dbFilePath}${suffix}`;
    try { if (fs.existsSync(fp)) fs.chmodSync(fp, 0o600); } catch {}
  }
}

function anonOperatorLabel(passportId) {
  if (!passportId) return 'CITIZEN-OPERATOR';
  if (passportId.startsWith('PROVADIA-MARITIME-FLAGSHIP')) return 'PROVADIA HARBOR FLAGSHIP FLEET';
  return 'OPERATOR-' + crypto.createHash('sha256').update('v81maritime|' + passportId).digest('hex').slice(0, 10).toUpperCase();
}

export function resolveVesselClassKey(raw) {
  const s = String(raw || '').trim().toUpperCase().replace(/[^A-Z0-9_]/g, '_');
  if (VESSEL_CLASSES[s]) return s;
  if (s.includes('YACHT')) return 'PRIVATE_SUPERYACHT';
  if (s.includes('LINER') || s.includes('CRUISE') || s.includes('CARRIER')) return 'MULTI_CABIN_CRUISE_LINER';
  if (s.includes('SUB')) return 'TOURING_SUBMARINE';
  return '';
}

export function resolveLicensePlan(vesselClass, planIdRaw) {
  const clsKey = resolveVesselClassKey(vesselClass);
  const spec = VESSEL_CLASSES[clsKey];
  if (!spec) return null;
  const p = String(planIdRaw || '').trim().toUpperCase().replace(/[^A-Z0-9_]/g, '_');
  if (spec.licenseTiers[p]) return { vesselClass: clsKey, ...spec.licenseTiers[p] };
  const suffix = p.endsWith('1YR') || p === '12MO' || p === 'ANNUAL' || p === 'YEARLY' ? '1YR'
    : (p.endsWith('6MO') || p === 'SEMIANNUAL' ? '6MO' : (p.endsWith('1MO') || p === 'MONTHLY' || !p ? '1MO' : ''));
  if (!suffix) return null;
  const match = Object.values(spec.licenseTiers).find((t) => t.planId.endsWith(`_${suffix}`));
  return match ? { vesselClass: clsKey, ...match } : null;
}

// ---------------------------------------------------------------------------------------------------
// Software #336 (SUITE-OCEANIC-TRILLION-100) Hydrostatic GZ & Structural FEA Hull Validator
// ---------------------------------------------------------------------------------------------------
export function validateSoftware336HullSpec({
  vesselClass,
  glbBuffer = null,
  glbAssetPath = '',
  expectedSha256 = '',
  hydrostatics = {},
  structuralFea = {},
} = {}) {
  const clsKey = resolveVesselClassKey(vesselClass);
  const clsSpec = VESSEL_CLASSES[clsKey];
  if (!clsSpec) {
    return { ok: false, errorCode: 'ERR_UNKNOWN_VESSEL_CLASS', violations: ['Unknown vesselClass'] };
  }

  const violations = [];
  let resolvedBuf = glbBuffer;
  let resolvedPath = String(glbAssetPath || '').trim();

  if (!resolvedBuf) {
    if (!resolvedPath) resolvedPath = clsSpec.flagshipGlbs[0];
    if (!resolvedPath.startsWith('/assets/vessels_glb/')) {
      violations.push('GLB_PATH_MUST_BE_UNDER_ASSETS_VESSELS_GLB_OR_INLINE_BASE64');
    } else {
      const diskPath = path.join(REPO_ROOT, resolvedPath.replace(/^\//, ''));
      const normDisk = path.normalize(diskPath);
      if (!normDisk.startsWith(path.join(REPO_ROOT, 'assets/vessels_glb/')) || !fs.existsSync(normDisk)) {
        violations.push('FLAGSHIP_GLB_NOT_FOUND_ON_DISK');
      } else {
        resolvedBuf = fs.readFileSync(normDisk);
      }
    }
  } else {
    resolvedPath = resolvedPath || `custom_336_${clsKey.toLowerCase()}.glb`;
  }

  let computedSha256 = null;
  let glbValidation = null;
  if (Buffer.isBuffer(resolvedBuf) && resolvedBuf.length > 0) {
    computedSha256 = sha256Buf(resolvedBuf);
    if (expectedSha256 && String(expectedSha256).trim().toLowerCase() !== computedSha256) {
      violations.push(`SHA256_MISMATCH:expected=${String(expectedSha256).trim().toLowerCase()},actual=${computedSha256}`);
    }
    glbValidation = validateGlb(new Uint8Array(resolvedBuf));
    if (!glbValidation.ok) {
      for (const err of glbValidation.errors) violations.push(`GLB_${err}`);
    }
  } else if (!violations.length) {
    violations.push('EMPTY_GLB_BUFFER');
  }

  // Naval Architecture Hydrostatic GZ / GM / Subsea Depth Checks (#336 SUITE-OCEANIC-TRILLION-100)
  const loaM = Number(hydrostatics.lengthOverallM ?? (clsKey === 'MULTI_CABIN_CRUISE_LINER' ? 248 : clsKey === 'PRIVATE_SUPERYACHT' ? 62 : 38));
  const beamM = Number(hydrostatics.beamM ?? (clsKey === 'MULTI_CABIN_CRUISE_LINER' ? 32.2 : clsKey === 'PRIVATE_SUPERYACHT' ? 11.4 : 7.2));
  const draftM = Number(hydrostatics.draftM ?? (clsKey === 'MULTI_CABIN_CRUISE_LINER' ? 8.4 : clsKey === 'PRIVATE_SUPERYACHT' ? 3.4 : 4.6));
  const displacementTonnes = Number(hydrostatics.displacementTonnes ?? (clsKey === 'MULTI_CABIN_CRUISE_LINER' ? 42800 : clsKey === 'PRIVATE_SUPERYACHT' ? 980 : 640));

  if (!(loaM >= 8 && loaM <= 450)) violations.push('LOA_OUT_OF_NAVAL_BOUNDS_8M_450M');
  if (!(beamM >= 2.2 && beamM <= 80)) violations.push('BEAM_OUT_OF_NAVAL_BOUNDS_2_2M_80M');
  if (!(draftM >= 0.6 && draftM <= 24)) violations.push('DRAFT_OUT_OF_NAVAL_BOUNDS_0_6M_24M');
  if (!(displacementTonnes >= 4 && displacementTonnes <= 350000)) violations.push('DISPLACEMENT_OUT_OF_BOUNDS');

  let stabilitySummary = {};
  if (clsSpec.subseaCapable) {
    const bgM = Number(hydrostatics.submergedBgStabilityM ?? hydrostatics.metacentricHeightGmM ?? 0.42);
    const ratedDepthM = Number(hydrostatics.ratedDepthM ?? 11000);
    const crushDepthM = Number(hydrostatics.crushDepthM ?? Math.round(ratedDepthM * 1.65));
    const depthSafetyFactor = ratedDepthM > 0 ? Number((crushDepthM / ratedDepthM).toFixed(3)) : 0;
    if (!(bgM >= 0.12)) violations.push(`SUBSEA_BG_PENDULUM_STABILITY_BELOW_0_12M:${bgM}`);
    if (!(ratedDepthM >= 50 && ratedDepthM <= 11500)) violations.push(`SUBSEA_RATED_DEPTH_OUT_OF_BOUNDS:${ratedDepthM}`);
    if (!(depthSafetyFactor >= 1.5)) violations.push(`SUBSEA_CRUSH_DEPTH_SAFETY_FACTOR_BELOW_1_50:${depthSafetyFactor}`);
    stabilitySummary = {
      regime: 'SUBSEA_HYDROSTATIC_PRESSURE_HULL',
      submergedBgStabilityM: Number(bgM.toFixed(3)),
      ratedDepthM,
      crushDepthM,
      crushDepthSafetyFactor: depthSafetyFactor,
    };
  } else {
    const gmM = Number(hydrostatics.metacentricHeightGmM ?? 1.42);
    const maxGzM = Number(hydrostatics.maxRightingLeverGzM ?? 0.68);
    const angleMaxGzDeg = Number(hydrostatics.angleOfMaxGzDeg ?? 38);
    const vanishingDeg = Number(hydrostatics.vanishingStabilityDeg ?? 74);
    if (!(gmM >= 0.35)) violations.push(`METACENTRIC_HEIGHT_GM_BELOW_0_35M:${gmM}`);
    if (!(maxGzM >= 0.20)) violations.push(`MAX_RIGHTING_LEVER_GZ_BELOW_0_20M:${maxGzM}`);
    if (!(angleMaxGzDeg >= 25)) violations.push(`ANGLE_OF_MAX_GZ_BELOW_25_DEG:${angleMaxGzDeg}`);
    if (!(vanishingDeg >= 55)) violations.push(`VANISHING_STABILITY_ANGLE_BELOW_55_DEG:${vanishingDeg}`);
    stabilitySummary = {
      regime: 'IMO_INTACT_GZ_SURFACE_HYDROSTATICS',
      metacentricHeightGmM: Number(gmM.toFixed(3)),
      maxRightingLeverGzM: Number(maxGzM.toFixed(3)),
      angleOfMaxGzDeg: Number(angleMaxGzDeg.toFixed(1)),
      vanishingStabilityDeg: Number(vanishingDeg.toFixed(1)),
    };
  }

  // Structural Finite-Element Analysis (FEA) Von-Mises Yield Safety Factor
  const hullMaterial = String(structuralFea.hullMaterial || (clsSpec.subseaCapable ? 'Ti-6Al-4V_Grade5_Titanium' : 'Marine_AH36_High_Tensile_Steel')).slice(0, 80);
  const yieldStrengthMpa = Number(structuralFea.yieldStrengthMpa ?? (clsSpec.subseaCapable ? 880 : 355));
  const maxVonMisesMpa = Number(structuralFea.maxVonMisesStressMpa ?? (clsSpec.subseaCapable ? 410 : 148));
  const feaSafetyFactor = maxVonMisesMpa > 0 ? Number((yieldStrengthMpa / maxVonMisesMpa).toFixed(3)) : 0;
  if (!(yieldStrengthMpa >= 220)) violations.push(`HULL_YIELD_STRENGTH_BELOW_220_MPA:${yieldStrengthMpa}`);
  if (!(maxVonMisesMpa > 0)) violations.push('INVALID_VON_MISES_STRESS');
  if (!(feaSafetyFactor >= 1.5)) violations.push(`FEA_VON_MISES_SAFETY_FACTOR_BELOW_1_50:${feaSafetyFactor}`);

  return {
    ok: violations.length === 0,
    errorCode: violations.length === 0 ? null : 'ERR_HULL_336_GZ_FEA_VALIDATION_FAILED',
    violations,
    softwareSuite: 'SW-336:SUITE-OCEANIC-TRILLION-100',
    vesselClass: clsKey,
    glbAssetPath: resolvedPath,
    glbSha256: computedSha256,
    glbBytes: resolvedBuf ? resolvedBuf.length : 0,
    glbTriangles: glbValidation ? glbValidation.triangles : 0,
    glbMeshes: glbValidation ? glbValidation.meshes : 0,
    dimensions: {
      lengthOverallM: Number(loaM.toFixed(2)),
      beamM: Number(beamM.toFixed(2)),
      draftM: Number(draftM.toFixed(2)),
      displacementTonnes: Number(displacementTonnes.toFixed(1)),
    },
    hydrostatics: stabilitySummary,
    structuralFea: {
      hullMaterial,
      yieldStrengthMpa: Number(yieldStrengthMpa.toFixed(1)),
      maxVonMisesStressMpa: Number(maxVonMisesMpa.toFixed(1)),
      feaSafetyFactor,
      minRequiredSafetyFactor: 1.5,
    },
  };
}

// ---------------------------------------------------------------------------------------------------
// Non-Custodial Maritime Ticket & Cabin Charter Escrow Calculator
//   • Standard Citizen Charter: 80% Vessel Owner / Tour Operator · 20% PROVADIA House Treasury
//   • Verified .edu Marine Research Expedition: 85% Research Operator · 15% PROVADIA House Treasury
//   • Enforces positive-margin processor fee floor on fiat rails (Stripe/PayPal 2.9% + $0.30 + $0.10 margin)
//     so platform net margin is strictly positive (> 0 cents) on every possible transaction!
// ---------------------------------------------------------------------------------------------------
export function calculateMaritimeCharterEscrowQuote({
  grossCents,
  rail = 'solana_prv',
  eduResearchExpedition = false,
} = {}) {
  const r = normalizeRail(rail);
  if (!TRACK1_RAILS.includes(r)) {
    const e = new Error('ERR_UNKNOWN_RAIL');
    e.httpStatus = 400;
    e.errorCode = 'ERR_UNKNOWN_RAIL';
    throw e;
  }
  const gross = BigInt(Math.max(100, Math.round(Number(grossCents) || 0)));
  const isFiat = Boolean(RAILS[r].fiat);
  const edu = Boolean(eduResearchExpedition);
  const treasuryBps = edu ? 1500n : 2000n;
  const ceilDiv = (a, b) => (a + b - 1n) / b;

  const pctTreasuryCents = ceilDiv(gross * treasuryBps, 10000n);
  const processorCents = isFiat
    ? ceilDiv(gross * BigInt(TRACK1_FEE_SCHEDULE.processor.pctBps), 10000n) + BigInt(TRACK1_FEE_SCHEDULE.processor.fixedCents)
    : 0n;
  const minPositiveFloorCents = isFiat
    ? processorCents + BigInt(TRACK1_FEE_SCHEDULE.processor.floorMarginCents)
    : 1n;

  const houseTreasuryCents = pctTreasuryCents > minPositiveFloorCents ? pctTreasuryCents : minPositiveFloorCents;
  const operatorNetCents = gross - houseTreasuryCents;
  const platformNetAfterProcessorCents = houseTreasuryCents - processorCents;

  return {
    ok: true,
    track: 1,
    rail: r,
    isFiat,
    eduResearchExpedition: edu,
    splitRatio: edu ? '85/15' : '80/20',
    operatorSharePct: edu ? 85 : 80,
    treasurySharePct: edu ? 15 : 20,
    grossCents: Number(gross),
    operatorNetCents: Number(operatorNetCents),
    houseTreasuryCents: Number(houseTreasuryCents),
    processorCents: Number(processorCents),
    platformNetAfterProcessorCents: Number(platformNetAfterProcessorCents),
    processorFloorApplied: isFiat && minPositiveFloorCents >= pctTreasuryCents,
    positiveMarginVerified: platformNetAfterProcessorCents > 0n && operatorNetCents > 0n,
    exactSumVerified: Number(operatorNetCents + houseTreasuryCents) === Number(gross),
    fiatRefundReserveDays: isFiat ? TRACK1_FEE_SCHEDULE.fiatRefundReserveDays : 0,
    checkoutExecutionMode: 'REHEARSAL_NON_CUSTODIAL_ESCROW',
    liveFiatSigningAllowedForAi: false,
    treasury: TREASURY_LABEL,
  };
}

export function isVerifiedEduDomain(domainOrEmail = '') {
  const clean = String(domainOrEmail || '').trim().toLowerCase().replace(/^.*@/, '');
  if (!clean || !/^[a-z0-9.-]+\.[a-z]{2,12}$/.test(clean)) return false;
  return clean.endsWith('.edu') || /\.edu\.[a-z]{2,3}$/.test(clean) || /\.ac\.[a-z]{2,3}$/.test(clean);
}

// ---------------------------------------------------------------------------------------------------
// Seeded Flagship Live Departures (Connected to Marketplace High-Rise F8 & Harbor Marina Berth)
// ---------------------------------------------------------------------------------------------------
const SEED_FLAGSHIP_VESSELS = [
  {
    vesselId: 'VESSEL-V81-SEED-YACHT-VARNA',
    ownerPassportId: 'PROVADIA-MARITIME-FLAGSHIP-FLEET',
    vesselClass: 'PRIVATE_SUPERYACHT',
    vesselName: 'M/Y Aurelia Varna Sovereign (62m)',
    glbAssetPath: '/assets/vessels_glb/provadia_obsidian_superyacht_v81.glb',
    homePort: 'Varna Gold Coast Marina',
    cabinsCapacity: 12,
  },
  {
    vesselId: 'VESSEL-V81-SEED-LINER-MILFORD',
    ownerPassportId: 'PROVADIA-MARITIME-FLAGSHIP-FLEET',
    vesselClass: 'MULTI_CABIN_CRUISE_LINER',
    vesselName: 'M/V Southern Cross Sapphire Liner (248m)',
    glbAssetPath: '/assets/vessels_glb/provadia_mega_cruise_liner_v81.glb',
    homePort: 'Auckland Viaduct & Milford Sound',
    cabinsCapacity: 120,
  },
  {
    vesselId: 'VESSEL-V81-SEED-SUB-ATLANTIS',
    ownerPassportId: 'PROVADIA-MARITIME-FLAGSHIP-FLEET',
    vesselClass: 'TOURING_SUBMARINE',
    vesselName: 'S/V Solnitsata Abyssal 11,000m Explorer',
    glbAssetPath: '/assets/vessels_glb/provadia_touring_submarine_v81.glb',
    homePort: 'Metropolis Deep-Ocean Trench Airlock',
    cabinsCapacity: 18,
  },
];

const SEED_FLAGSHIP_CHARTERS = [
  {
    charterId: 'CHR-V81-VARNA-AEGEAN-14D',
    vesselId: 'VESSEL-V81-SEED-YACHT-VARNA',
    vesselClass: 'PRIVATE_SUPERYACHT',
    ownerPassportId: 'PROVADIA-MARITIME-FLAGSHIP-FLEET',
    title: '14-Day Varna Gold Coast & Aegean Islands Private Superyacht Charter',
    originPort: 'Varna Gold Coast Marina',
    destinationPort: 'Santorini, Rhodes & Crete Loop',
    waypoints: ['Varna Gold Coast', 'Bosphorus Strait', 'Santorini Caldera', 'Rhodes Mandraki Harbor'],
    originCoords: { lat: 43.2047, lon: 27.9186 },
    destinationCoords: { lat: 36.3932, lon: 25.4615 },
    durationDays: 14,
    maxDepthM: 0,
    cabinTierLabel: 'Panoramic Teak Stateroom',
    ticketPriceCents: 189000,
    totalCabins: 8,
    eduResearchExpedition: 0,
    eduDomain: null,
    itinerarySummary: 'Island-hopping 62m obsidian-and-24k-gold superyacht charter across the Black Sea and Aegean archipelagos with private sleeping staterooms.',
  },
  {
    charterId: 'CHR-V81-MILFORD-PACIFIC-21D',
    vesselId: 'VESSEL-V81-SEED-LINER-MILFORD',
    vesselClass: 'MULTI_CABIN_CRUISE_LINER',
    ownerPassportId: 'PROVADIA-MARITIME-FLAGSHIP-FLEET',
    title: '21-Day New Zealand Milford Sound Fjords to South Pacific Sleeping-Cabin Cruise',
    originPort: 'Milford Sound & Fiordland Terminal, NZ',
    destinationPort: 'Auckland, Sydney & Tokyo Transoceanic Corridor',
    waypoints: ['Milford Sound Fjords', 'Cook Strait', 'Auckland Viaduct', 'Sydney Harbor', 'Tokyo Bay'],
    originCoords: { lat: -44.6716, lon: 167.9256 },
    destinationCoords: { lat: 35.6528, lon: 139.7594 },
    durationDays: 21,
    maxDepthM: 0,
    cabinTierLabel: 'Ocean-View Balcony Sleeping Cabin',
    ticketPriceCents: 245000,
    totalCabins: 64,
    eduResearchExpedition: 0,
    eduDomain: null,
    itinerarySummary: 'Multi-deck ocean liner voyage departing Milford Sound glacial fjords across the Pacific with walk-in sleeping cabins and bridge observation lounge.',
  },
  {
    charterId: 'CHR-V81-ATLANTIS-EDU-30D',
    vesselId: 'VESSEL-V81-SEED-SUB-ATLANTIS',
    vesselClass: 'TOURING_SUBMARINE',
    ownerPassportId: 'PROVADIA-MARITIME-FLAGSHIP-FLEET',
    title: '30-Day .edu Abyssal 11,000m Hadal Trench & 49 Atlantis Monuments Research Expedition',
    originPort: 'Metropolis Subsea Airlock Pier',
    destinationPort: 'Challenger Deep 11,000m & Atlantis 49-Monument Ridge',
    waypoints: ['Continental Shelf 200m', 'Bathypelagic Ridge 3,800m', 'Atlantis 49-GLB Monument Basin', 'Hadal Trench Floor 11,000m'],
    originCoords: { lat: 11.3733, lon: 142.5917 },
    destinationCoords: { lat: 11.3500, lon: 142.2000 },
    durationDays: 30,
    maxDepthM: 11000,
    cabinTierLabel: 'Acrylic-Viewport Research Berth (.edu 85/15)',
    ticketPriceCents: 160000,
    totalCabins: 14,
    eduResearchExpedition: 1,
    eduDomain: 'marine-institute.edu',
    itinerarySummary: 'Verified .edu marine bathymetry and benthic biology submarine voyage descending to 11,000m abyssal trenches and the 49 Atlantis monuments.',
  },
];

// ---------------------------------------------------------------------------------------------------
// Main Engine Class
// ---------------------------------------------------------------------------------------------------
export class MaritimeCharterAndTourismEngineV81 {
  constructor({
    dbPath = '/opt/provadia/data/v80_commerce/v81_maritime_charter.sqlite',
    moderationGate,
    signer = null,
    usdPerPrv = () => FILE_195_REFERENCE_USD_PER_PRV,
    now = () => Date.now(),
  } = {}) {
    if (String(dbPath).startsWith(REPO_ROOT)) {
      throw new Error('CONSTITUTIONAL_VIOLATION_SQLITE_MUST_LIVE_OUTSIDE_GIT_REPO');
    }
    this.dbPath = dbPath;
    this.moderationGate = moderationGate;
    this.signer = signer || (moderationGate && moderationGate.signer) || null;
    this.usdPerPrv = usdPerPrv;
    this.now = now;

    fs.mkdirSync(path.dirname(dbPath), { recursive: true, mode: 0o700 });
    this.db = new DatabaseSync(dbPath);
    this.db.exec('PRAGMA journal_mode = WAL;');
    this.db.exec('PRAGMA synchronous = NORMAL;');
    this.db.exec('PRAGMA foreign_keys = ON;');
    this._initSchema();
    enforceSqlite0600(dbPath);
    this._seedFlagshipsIfEmpty();
    enforceSqlite0600(dbPath);
  }

  _initSchema() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS v81_marina_licenses (
        license_id TEXT PRIMARY KEY,
        owner_passport_id TEXT NOT NULL,
        vessel_class TEXT NOT NULL,
        plan_id TEXT NOT NULL,
        sku_id TEXT NOT NULL,
        rail TEXT NOT NULL,
        price_cents INTEGER NOT NULL,
        prv_amount TEXT NOT NULL,
        usd_per_prv REAL NOT NULL,
        auto_renew INTEGER NOT NULL DEFAULT 1,
        status TEXT NOT NULL DEFAULT 'ACTIVE',
        execution_mode TEXT NOT NULL DEFAULT 'TRACK2_2RAIL_REHEARSAL',
        starts_ms INTEGER NOT NULL,
        expires_ms INTEGER NOT NULL,
        contract_adapter TEXT NOT NULL,
        signature_hex TEXT,
        qa_tag TEXT,
        created_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_v81_marina_lic_owner ON v81_marina_licenses(owner_passport_id, vessel_class, status);

      CREATE TABLE IF NOT EXISTS v81_vessel_deeds (
        deed_id TEXT PRIMARY KEY,
        owner_passport_id TEXT NOT NULL,
        vessel_class TEXT NOT NULL,
        sku_id TEXT NOT NULL,
        rail TEXT NOT NULL,
        price_cents INTEGER NOT NULL,
        no_loss_floor_cents INTEGER NOT NULL,
        prv_amount TEXT NOT NULL,
        usd_per_prv REAL NOT NULL,
        contract_adapter TEXT NOT NULL DEFAULT 'C18',
        status TEXT NOT NULL DEFAULT 'ACTIVE',
        execution_mode TEXT NOT NULL DEFAULT 'TRACK2_2RAIL_REHEARSAL',
        signature_hex TEXT,
        qa_tag TEXT,
        created_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_v81_vessel_deeds_owner ON v81_vessel_deeds(owner_passport_id, vessel_class, status);

      CREATE TABLE IF NOT EXISTS v81_registered_vessels (
        vessel_id TEXT PRIMARY KEY,
        owner_passport_id TEXT NOT NULL,
        vessel_class TEXT NOT NULL,
        vessel_name TEXT NOT NULL,
        authority_ref TEXT NOT NULL,
        glb_asset_path TEXT NOT NULL,
        glb_sha256 TEXT NOT NULL,
        glb_bytes INTEGER NOT NULL,
        glb_triangles INTEGER NOT NULL,
        software_suite TEXT NOT NULL,
        dimensions_json TEXT NOT NULL,
        hydrostatics_json TEXT NOT NULL,
        structural_fea_json TEXT NOT NULL,
        home_port TEXT NOT NULL,
        cabins_capacity INTEGER NOT NULL,
        cabin_parcel_id TEXT NOT NULL,
        moderation_receipt_id TEXT,
        status TEXT NOT NULL DEFAULT 'ACTIVE_BERTHED',
        qa_tag TEXT,
        created_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_v81_reg_vessels_owner ON v81_registered_vessels(owner_passport_id, vessel_class);

      CREATE TABLE IF NOT EXISTS v81_charter_voyages (
        charter_id TEXT PRIMARY KEY,
        vessel_id TEXT NOT NULL,
        vessel_class TEXT NOT NULL,
        owner_passport_id TEXT NOT NULL,
        authority_ref TEXT NOT NULL,
        title TEXT NOT NULL,
        origin_port TEXT NOT NULL,
        destination_port TEXT NOT NULL,
        waypoints_json TEXT NOT NULL,
        origin_coords_json TEXT NOT NULL,
        destination_coords_json TEXT NOT NULL,
        duration_days INTEGER NOT NULL,
        max_depth_m INTEGER NOT NULL DEFAULT 0,
        cabin_tier_label TEXT NOT NULL,
        ticket_price_cents INTEGER NOT NULL,
        total_cabins INTEGER NOT NULL,
        booked_cabins INTEGER NOT NULL DEFAULT 0,
        edu_research_expedition INTEGER NOT NULL DEFAULT 0,
        edu_domain TEXT,
        itinerary_summary TEXT NOT NULL,
        departure_utc TEXT NOT NULL,
        arrival_utc TEXT NOT NULL,
        cabin_staged_delta_id TEXT,
        billboard_ad_id TEXT,
        moderation_receipt_id TEXT NOT NULL,
        signature_hex TEXT,
        status TEXT NOT NULL DEFAULT 'BOARDING_OPEN',
        qa_tag TEXT,
        created_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_v81_charters_status ON v81_charter_voyages(status, vessel_class);

      CREATE TABLE IF NOT EXISTS v81_vessel_cabin_remodels (
        delta_id TEXT PRIMARY KEY,
        charter_id TEXT NOT NULL,
        vessel_id TEXT NOT NULL,
        parcel_id TEXT NOT NULL,
        owner_passport_id TEXT NOT NULL,
        stage_title TEXT NOT NULL,
        mode_used TEXT NOT NULL,
        state_canonical TEXT NOT NULL,
        state_sha256 TEXT NOT NULL,
        delta_canonical TEXT NOT NULL,
        delta_sha256 TEXT NOT NULL,
        parts_count INTEGER NOT NULL,
        triangles INTEGER NOT NULL,
        kelvin INTEGER NOT NULL,
        moderation_receipt_id TEXT NOT NULL,
        signature_hex TEXT,
        qa_tag TEXT,
        updated_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_v81_cabin_remodels_vessel ON v81_vessel_cabin_remodels(vessel_id, charter_id);

      CREATE TABLE IF NOT EXISTS v81_charter_billboard_ads (
        ad_id TEXT PRIMARY KEY,
        charter_id TEXT NOT NULL,
        vessel_id TEXT NOT NULL,
        owner_passport_id TEXT NOT NULL,
        slot_id TEXT NOT NULL,
        plan_id TEXT NOT NULL,
        placement TEXT NOT NULL,
        rail TEXT NOT NULL,
        price_cents INTEGER NOT NULL,
        prv_amount TEXT NOT NULL,
        headline TEXT NOT NULL,
        description TEXT NOT NULL,
        cta TEXT NOT NULL,
        moderation_receipt_id TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'ACTIVE_MODERATED_REHEARSAL',
        expires_ms INTEGER NOT NULL,
        signature_hex TEXT,
        qa_tag TEXT,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS v81_charter_ticket_bookings (
        booking_id TEXT PRIMARY KEY,
        charter_id TEXT NOT NULL,
        vessel_id TEXT NOT NULL,
        buyer_passport_id TEXT NOT NULL,
        operator_passport_id TEXT NOT NULL,
        cabins_booked INTEGER NOT NULL,
        cabin_preference TEXT NOT NULL,
        rail TEXT NOT NULL,
        edu_research_expedition INTEGER NOT NULL DEFAULT 0,
        split_ratio TEXT NOT NULL,
        gross_cents INTEGER NOT NULL,
        operator_net_cents INTEGER NOT NULL,
        house_treasury_cents INTEGER NOT NULL,
        processor_cents INTEGER NOT NULL,
        platform_net_cents INTEGER NOT NULL,
        positive_margin_verified INTEGER NOT NULL,
        escrow_state TEXT NOT NULL,
        boarding_status TEXT NOT NULL DEFAULT 'TICKET_ISSUED_READY_TO_BOARD',
        boarded_at TEXT,
        boarding_pass_token_sha256 TEXT NOT NULL,
        signature_hex TEXT,
        qa_tag TEXT,
        created_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_v81_bookings_charter ON v81_charter_ticket_bookings(charter_id, buyer_passport_id);
    `);
  }

  _signPayload(obj) {
    if (!this.signer || typeof this.signer.sign !== 'function') return null;
    return this.signer.sign(Buffer.from(canonicalJson(obj)));
  }

  _prvQuote(priceCents) {
    const rate = Math.max(1e-9, Number(this.usdPerPrv()) || FILE_195_REFERENCE_USD_PER_PRV);
    const usd = Number(priceCents) / 100;
    const prv = (usd / rate).toFixed(4);
    return { usdPerPrv: rate, prvAmount: prv };
  }

  _seedFlagshipsIfEmpty() {
    const count = this.db.prepare('SELECT COUNT(*) AS n FROM v81_charter_voyages').get().n;
    if (count > 0) return;
    const nowMs = this.now();
    const nowIso = new Date(nowMs).toISOString();

    const insDeed = this.db.prepare(`
      INSERT OR IGNORE INTO v81_vessel_deeds
      (deed_id, owner_passport_id, vessel_class, sku_id, rail, price_cents, no_loss_floor_cents, prv_amount, usd_per_prv, contract_adapter, status, execution_mode, signature_hex, qa_tag, created_at)
      VALUES (?, ?, ?, ?, 'chain_777111', ?, ?, '0.0000', ?, 'C18', 'ACTIVE', 'GENESIS_FLAGSHIP_SEED', ?, NULL, ?)
    `);
    const insVessel = this.db.prepare(`
      INSERT OR IGNORE INTO v81_registered_vessels
      (vessel_id, owner_passport_id, vessel_class, vessel_name, authority_ref, glb_asset_path, glb_sha256, glb_bytes, glb_triangles, software_suite, dimensions_json, hydrostatics_json, structural_fea_json, home_port, cabins_capacity, cabin_parcel_id, moderation_receipt_id, status, qa_tag, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'MOD-GENESIS-FLAGSHIP', 'ACTIVE_BERTHED', NULL, ?)
    `);
    const insCharter = this.db.prepare(`
      INSERT OR IGNORE INTO v81_charter_voyages
      (charter_id, vessel_id, vessel_class, owner_passport_id, authority_ref, title, origin_port, destination_port, waypoints_json, origin_coords_json, destination_coords_json, duration_days, max_depth_m, cabin_tier_label, ticket_price_cents, total_cabins, booked_cabins, edu_research_expedition, edu_domain, itinerary_summary, departure_utc, arrival_utc, cabin_staged_delta_id, billboard_ad_id, moderation_receipt_id, signature_hex, status, qa_tag, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, NULL, NULL, 'MOD-GENESIS-FLAGSHIP', ?, 'BOARDING_OPEN', NULL, ?)
    `);

    this.db.exec('BEGIN');
    for (const fv of SEED_FLAGSHIP_VESSELS) {
      const clsSpec = VESSEL_CLASSES[fv.vesselClass];
      const deedId = `DEED-FLAGSHIP-${fv.vesselClass}`;
      const sig = this._signPayload({ deedId, vesselId: fv.vesselId, nowIso });
      insDeed.run(
        deedId,
        fv.ownerPassportId,
        fv.vesselClass,
        clsSpec.permanentDeed.deedSkuId,
        clsSpec.permanentDeed.priceCents,
        clsSpec.permanentDeed.priceCents,
        FILE_195_REFERENCE_USD_PER_PRV,
        sig,
        nowIso
      );
      const val = validateSoftware336HullSpec({
        vesselClass: fv.vesselClass,
        glbAssetPath: fv.glbAssetPath,
      });
      insVessel.run(
        fv.vesselId,
        fv.ownerPassportId,
        fv.vesselClass,
        fv.vesselName,
        deedId,
        val.glbAssetPath,
        val.glbSha256 || '0'.repeat(64),
        val.glbBytes,
        val.glbTriangles,
        val.softwareSuite,
        JSON.stringify(val.dimensions),
        JSON.stringify(val.hydrostatics),
        JSON.stringify(val.structuralFea),
        fv.homePort,
        fv.cabinsCapacity,
        `VESSEL-CABIN-${fv.vesselId}`,
        nowIso
      );
    }

    for (let i = 0; i < SEED_FLAGSHIP_CHARTERS.length; i++) {
      const c = SEED_FLAGSHIP_CHARTERS[i];
      const depMs = nowMs + (i + 1) * 3600 * 1000 * 6;
      const arrMs = depMs + c.durationDays * 86400000;
      const sig = this._signPayload({ charterId: c.charterId, vesselId: c.vesselId, ticketPriceCents: c.ticketPriceCents });
      insCharter.run(
        c.charterId,
        c.vesselId,
        c.vesselClass,
        c.ownerPassportId,
        `DEED-FLAGSHIP-${c.vesselClass}`,
        c.title,
        c.originPort,
        c.destinationPort,
        JSON.stringify(c.waypoints),
        JSON.stringify(c.originCoords),
        JSON.stringify(c.destinationCoords),
        c.durationDays,
        c.maxDepthM,
        c.cabinTierLabel,
        c.ticketPriceCents,
        c.totalCabins,
        c.eduResearchExpedition,
        c.eduDomain,
        c.itinerarySummary,
        new Date(depMs).toISOString(),
        new Date(arrMs).toISOString(),
        sig,
        nowIso
      );
    }
    this.db.exec('COMMIT');
  }

  // ---------------------------------------------------------------------------------------------------
  // Read-only Health, Free Mobility & Catalog Endpoints
  // ---------------------------------------------------------------------------------------------------
  health() {
    const insideSpawnBox = (
      MARINA_BERTH_3D_GEOMETRY.x > FROZEN_SPAWN_BOX.xMin &&
      MARINA_BERTH_3D_GEOMETRY.x < FROZEN_SPAWN_BOX.xMax &&
      MARINA_BERTH_3D_GEOMETRY.z > FROZEN_SPAWN_BOX.zMin &&
      MARINA_BERTH_3D_GEOMETRY.z < FROZEN_SPAWN_BOX.zMax
    );
    const feeSelfTest = runTrack1FeeMatrixSelfTest();
    const counts = {
      activeLicenses: this.db.prepare("SELECT COUNT(*) AS n FROM v81_marina_licenses WHERE status = 'ACTIVE'").get().n,
      activeVesselDeeds: this.db.prepare("SELECT COUNT(*) AS n FROM v81_vessel_deeds WHERE status = 'ACTIVE'").get().n,
      registeredVessels: this.db.prepare('SELECT COUNT(*) AS n FROM v81_registered_vessels').get().n,
      liveCharters: this.db.prepare("SELECT COUNT(*) AS n FROM v81_charter_voyages WHERE status = 'BOARDING_OPEN'").get().n,
      stagedCabinRemodels: this.db.prepare('SELECT COUNT(*) AS n FROM v81_vessel_cabin_remodels').get().n,
      ticketBookings: this.db.prepare('SELECT COUNT(*) AS n FROM v81_charter_ticket_bookings').get().n,
    };
    return {
      ok: true,
      service: 'provadia-v81-maritime-charter-and-tourism-economy',
      version: V81_MARITIME_CHARTER_VERSION,
      sqliteWalOutsideGit: !this.dbPath.startsWith(REPO_ROOT),
      marinaBerthGeometry: MARINA_BERTH_3D_GEOMETRY,
      outsideFrozenFrontBoulevardSpawnBox: !insideSpawnBox,
      freeEverydayMobilityPreserved: {
        allZeroUsd: FREE_EVERYDAY_MOBILITY_CATALOG.every((m) => m.priceCents === 0 && m.paywallAdded === false),
        modesCount: FREE_EVERYDAY_MOBILITY_CATALOG.length,
        modes: FREE_EVERYDAY_MOBILITY_CATALOG.map((m) => m.mode),
      },
      twoTrackLaw: {
        vesselDeedsAndMarinaLicensesTrack: 2,
        vesselDeedsAndMarinaLicensesRails: [...TRACK2_RAILS],
        fiatOnTrack2DeedsOrLicenses: 'HTTP 403 ERR_REGIME_B_FIAT_FORBIDDEN',
        citizenCharterTicketsTrack: 1,
        standardCharterSplit: '80% Operator / 20% PROVADIA House Treasury',
        verifiedEduResearchSplit: '85% .edu Operator / 15% PROVADIA House Treasury',
        track1PositiveMarginMatrix192: feeSelfTest,
      },
      fvr19: FVR19,
      counts,
      treasury: TREASURY_LABEL,
      credit: CREDIT,
    };
  }

  getFreeMobilityManifest() {
    return {
      ok: true,
      paywallsAddedToEverydayMobility: 0,
      allZeroCostConfirmed: true,
      freeMobilityModes: FREE_EVERYDAY_MOBILITY_CATALOG,
      credit: CREDIT,
    };
  }

  getCatalog() {
    return {
      ok: true,
      version: V81_MARITIME_CHARTER_VERSION,
      priceSource: 'SERVER_SIDE_ONLY',
      freeEverydayMobility: FREE_EVERYDAY_MOBILITY_CATALOG,
      vesselClasses: VESSEL_CLASSES,
      escrowSplits: {
        standardCharter: { operatorPct: 80, houseTreasuryPct: 20, ratio: '80/20' },
        verifiedEduMarineResearch: { operatorPct: 85, houseTreasuryPct: 15, ratio: '85/15' },
        track1PositiveMarginFloor: TRACK1_FEE_SCHEDULE.processor,
      },
      marinaBerth3d: MARINA_BERTH_3D_GEOMETRY,
      treasury: TREASURY_LABEL,
      credit: CREDIT,
    };
  }

  // ---------------------------------------------------------------------------------------------------
  // Authority Check: Active Verified Vessel Deed or Marina & Charter License
  // ---------------------------------------------------------------------------------------------------
  getOwnerStatus(passportId) {
    const pp = String(passportId || '').trim();
    const nowMs = this.now();
    const licenses = pp ? this.db.prepare(
      "SELECT * FROM v81_marina_licenses WHERE owner_passport_id = ? AND status = 'ACTIVE' AND expires_ms > ? ORDER BY created_at DESC"
    ).all(pp, nowMs) : [];
    const deeds = pp ? this.db.prepare(
      "SELECT * FROM v81_vessel_deeds WHERE owner_passport_id = ? AND status = 'ACTIVE' ORDER BY created_at DESC"
    ).all(pp) : [];
    const vessels = pp ? this.db.prepare(
      "SELECT * FROM v81_registered_vessels WHERE owner_passport_id = ? ORDER BY created_at DESC"
    ).all(pp) : [];
    const charters = pp ? this.db.prepare(
      "SELECT * FROM v81_charter_voyages WHERE owner_passport_id = ? ORDER BY created_at DESC"
    ).all(pp) : [];

    const unlockedClasses = [...new Set([
      ...licenses.map((l) => l.vessel_class),
      ...deeds.map((d) => d.vessel_class),
    ])];

    return {
      ok: true,
      passportId: pp || null,
      tourismCharterBusinessConsoleUnlocked: unlockedClasses.length > 0,
      unlockedVesselClasses: unlockedClasses,
      activeLicenses: licenses.map((l) => ({
        licenseId: l.license_id,
        vesselClass: l.vessel_class,
        planId: l.plan_id,
        skuId: l.sku_id,
        rail: l.rail,
        priceCents: l.price_cents,
        prvAmount: l.prv_amount,
        autoRenew: Boolean(l.auto_renew),
        expiresAtUtc: new Date(l.expires_ms).toISOString(),
        contractAdapter: l.contract_adapter,
      })),
      activeDeeds: deeds.map((d) => ({
        deedId: d.deed_id,
        vesselClass: d.vessel_class,
        skuId: d.sku_id,
        rail: d.rail,
        priceCents: d.price_cents,
        noLossFloorCents: d.no_loss_floor_cents,
        prvAmount: d.prv_amount,
        contractAdapter: d.contract_adapter,
      })),
      registeredVessels: vessels.map((v) => ({
        vesselId: v.vessel_id,
        vesselClass: v.vessel_class,
        vesselName: v.vessel_name,
        authorityRef: v.authority_ref,
        glbAssetPath: v.glb_asset_path,
        glbSha256: v.glb_sha256,
        glbTriangles: v.glb_triangles,
        softwareSuite: v.software_suite,
        homePort: v.home_port,
        cabinsCapacity: v.cabins_capacity,
        cabinParcelId: v.cabin_parcel_id,
        dimensions: JSON.parse(v.dimensions_json),
        hydrostatics: JSON.parse(v.hydrostatics_json),
        structuralFea: JSON.parse(v.structural_fea_json),
      })),
      publishedChartersCount: charters.length,
    };
  }

  _findAuthorityForOwner(passportId, vesselClass = null) {
    const pp = String(passportId || '').trim();
    if (!pp) return null;
    const nowMs = this.now();
    const clsKey = vesselClass ? resolveVesselClassKey(vesselClass) : '';
    const deed = clsKey
      ? this.db.prepare("SELECT * FROM v81_vessel_deeds WHERE owner_passport_id = ? AND vessel_class = ? AND status = 'ACTIVE' ORDER BY created_at DESC LIMIT 1").get(pp, clsKey)
      : this.db.prepare("SELECT * FROM v81_vessel_deeds WHERE owner_passport_id = ? AND status = 'ACTIVE' ORDER BY created_at DESC LIMIT 1").get(pp);
    if (deed) return { kind: 'WA26_VESSEL_DEED', refId: deed.deed_id, vesselClass: deed.vessel_class };

    const lic = clsKey
      ? this.db.prepare("SELECT * FROM v81_marina_licenses WHERE owner_passport_id = ? AND vessel_class = ? AND status = 'ACTIVE' AND expires_ms > ? ORDER BY expires_ms DESC LIMIT 1").get(pp, clsKey, nowMs)
      : this.db.prepare("SELECT * FROM v81_marina_licenses WHERE owner_passport_id = ? AND status = 'ACTIVE' AND expires_ms > ? ORDER BY expires_ms DESC LIMIT 1").get(pp, nowMs);
    if (lic) return { kind: 'MARINA_CHARTER_LICENSE', refId: lic.license_id, vesselClass: lic.vessel_class, expiresMs: lic.expires_ms };
    return null;
  }

  // ---------------------------------------------------------------------------------------------------
  // Track 2 Marina & Charter License Acquisition ($29/$149/$249 Yacht; $59/$299/$499 Liner & Submarine)
  // ---------------------------------------------------------------------------------------------------
  acquireMarinaCharterLicense({
    ownerPassportId,
    vesselClass,
    planId,
    rail,
    autoRenew = true,
    qaTag = null,
  } = {}) {
    const pp = String(ownerPassportId || '').trim();
    if (!pp) return { httpStatus: 401, body: { ok: false, errorCode: 'PASSPORT_REQUIRED' } };

    const plan = resolveLicensePlan(vesselClass, planId);
    if (!plan) {
      return {
        httpStatus: 400,
        body: { ok: false, errorCode: 'ERR_UNKNOWN_MARINA_LICENSE_PLAN', vesselClass, planId },
      };
    }

    // Strict Two-Track rail enforcement BEFORE and AFTER server-side price lookup (client priceUsd ignored)
    const classification = classifyAsset({ assetType: 'vessel', skuId: plan.skuId, itemCategory: 'vessel', regime: 'B' });
    const railCheck = assertRailPermitted(classification, rail);
    if (!railCheck.ok) {
      return { httpStatus: railCheck.httpStatus, body: { ok: false, ...railCheck, skuId: plan.skuId, vesselClass: plan.vesselClass } };
    }

    const nowMs = this.now();
    const nowIso = new Date(nowMs).toISOString();
    const expiresMs = nowMs + plan.days * 86400000;
    const { usdPerPrv, prvAmount } = this._prvQuote(plan.priceCents);
    const licenseId = 'LIC-V81-' + crypto.randomUUID().slice(0, 12).toUpperCase();
    const contractAdapter = plan.contract || 'C13';

    const sigPayload = {
      schema: 'PROVADIA_V81_MARINA_CHARTER_LICENSE',
      licenseId,
      ownerPassportId: pp,
      vesselClass: plan.vesselClass,
      planId: plan.planId,
      skuId: plan.skuId,
      rail: railCheck.rail,
      priceCents: plan.priceCents,
      prvAmount,
      startsMs: nowMs,
      expiresMs,
      contractAdapter,
    };
    const sigHex = this._signPayload(sigPayload);

    this.db.prepare(`
      INSERT INTO v81_marina_licenses
      (license_id, owner_passport_id, vessel_class, plan_id, sku_id, rail, price_cents, prv_amount, usd_per_prv, auto_renew, status, execution_mode, starts_ms, expires_ms, contract_adapter, signature_hex, qa_tag, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE', 'TRACK2_2RAIL_REHEARSAL', ?, ?, ?, ?, ?, ?)
    `).run(
      licenseId,
      pp,
      plan.vesselClass,
      plan.planId,
      plan.skuId,
      railCheck.rail,
      plan.priceCents,
      prvAmount,
      usdPerPrv,
      autoRenew ? 1 : 0,
      nowMs,
      expiresMs,
      contractAdapter,
      sigHex,
      qaTag ? String(qaTag).slice(0, 64) : null,
      nowIso
    );

    return {
      httpStatus: 201,
      body: {
        ok: true,
        track: 2,
        regime: 'B',
        licenseId,
        ownerPassportId: pp,
        vesselClass: plan.vesselClass,
        planId: plan.planId,
        skuId: plan.skuId,
        label: plan.label,
        rail: railCheck.rail,
        allowedRails: [...TRACK2_RAILS],
        fiatPermitted: false,
        serverAuthoritativePriceCents: plan.priceCents,
        prvEquivalentAmount: prvAmount,
        usdPerPrv,
        autoRenew: Boolean(autoRenew),
        startsAtUtc: nowIso,
        expiresAtUtc: new Date(expiresMs).toISOString(),
        contractAdapter,
        contractAddress: CONTRACT_ADAPTERS[contractAdapter]?.address || null,
        executionMode: 'TRACK2_2RAIL_REHEARSAL',
        fvr19: FVR19,
        tourismCharterBusinessConsoleUnlocked: true,
        signature: sigHex ? { algorithm: 'Ed25519', keyId: this.signer.keyId, sigHex } : null,
        treasury: TREASURY_LABEL,
      },
    };
  }

  // ---------------------------------------------------------------------------------------------------
  // Track 2 Permanent WA26 / C01..C22 (C18) Vessel Ownership Deed Acquisition
  // ---------------------------------------------------------------------------------------------------
  acquireVesselOwnershipDeed({
    ownerPassportId,
    vesselClass,
    rail,
    qaTag = null,
  } = {}) {
    const pp = String(ownerPassportId || '').trim();
    if (!pp) return { httpStatus: 401, body: { ok: false, errorCode: 'PASSPORT_REQUIRED' } };

    const clsKey = resolveVesselClassKey(vesselClass);
    const clsSpec = VESSEL_CLASSES[clsKey];
    if (!clsSpec) {
      return { httpStatus: 400, body: { ok: false, errorCode: 'ERR_UNKNOWN_VESSEL_CLASS', vesselClass } };
    }
    const deedSpec = clsSpec.permanentDeed;

    const classification = classifyAsset({ assetType: 'vessel', skuId: deedSpec.deedSkuId, itemCategory: 'vessel_deed', regime: 'B' });
    const railCheck = assertRailPermitted(classification, rail);
    if (!railCheck.ok) {
      return { httpStatus: railCheck.httpStatus, body: { ok: false, ...railCheck, skuId: deedSpec.deedSkuId, vesselClass: clsKey } };
    }

    const nowIso = new Date(this.now()).toISOString();
    const { usdPerPrv, prvAmount } = this._prvQuote(deedSpec.priceCents);
    const deedId = 'DEED-WA26-V81-' + crypto.randomUUID().slice(0, 12).toUpperCase();

    const sigPayload = {
      schema: 'PROVADIA_V81_WA26_VESSEL_DEED',
      deedId,
      ownerPassportId: pp,
      vesselClass: clsKey,
      skuId: deedSpec.deedSkuId,
      rail: railCheck.rail,
      priceCents: deedSpec.priceCents,
      noLossFloorCents: deedSpec.priceCents,
      prvAmount,
      contractAdapter: deedSpec.contract,
      createdAtUtc: nowIso,
    };
    const sigHex = this._signPayload(sigPayload);

    this.db.prepare(`
      INSERT INTO v81_vessel_deeds
      (deed_id, owner_passport_id, vessel_class, sku_id, rail, price_cents, no_loss_floor_cents, prv_amount, usd_per_prv, contract_adapter, status, execution_mode, signature_hex, qa_tag, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE', 'TRACK2_2RAIL_REHEARSAL', ?, ?, ?)
    `).run(
      deedId,
      pp,
      clsKey,
      deedSpec.deedSkuId,
      railCheck.rail,
      deedSpec.priceCents,
      deedSpec.priceCents,
      prvAmount,
      usdPerPrv,
      deedSpec.contract,
      sigHex,
      qaTag ? String(qaTag).slice(0, 64) : null,
      nowIso
    );

    return {
      httpStatus: 201,
      body: {
        ok: true,
        track: 2,
        regime: 'B',
        deedId,
        ownerPassportId: pp,
        vesselClass: clsKey,
        skuId: deedSpec.deedSkuId,
        label: deedSpec.label,
        rail: railCheck.rail,
        allowedRails: [...TRACK2_RAILS],
        fiatPermitted: false,
        serverAuthoritativePriceCents: deedSpec.priceCents,
        noLossFloorCents: deedSpec.priceCents,
        prvEquivalentAmount: prvAmount,
        usdPerPrv,
        contractAdapter: deedSpec.contract,
        contractRange: deedSpec.contractRange,
        contractAddress: CONTRACT_ADAPTERS[deedSpec.contract]?.address || null,
        executionMode: 'TRACK2_2RAIL_REHEARSAL',
        fvr19: FVR19,
        tourismCharterBusinessConsoleUnlocked: true,
        signature: sigHex ? { algorithm: 'Ed25519', keyId: this.signer.keyId, sigHex } : null,
        treasury: TREASURY_LABEL,
      },
    };
  }

  // ---------------------------------------------------------------------------------------------------
  // Register Flagship or Custom Software #336 (SUITE-OCEANIC-TRILLION-100) .GLB Hull
  // ---------------------------------------------------------------------------------------------------
  async registerVesselHull({
    ownerPassportId,
    vesselClass,
    vesselName,
    glbBase64 = '',
    glbAssetPath = '',
    expectedSha256 = '',
    hydrostatics = {},
    structuralFea = {},
    homePort = 'Varna Gold Coast Marina',
    cabinsCapacity = null,
    qaTag = null,
  } = {}) {
    const pp = String(ownerPassportId || '').trim();
    if (!pp) return { httpStatus: 401, body: { ok: false, errorCode: 'PASSPORT_REQUIRED' } };

    const clsKey = resolveVesselClassKey(vesselClass);
    const clsSpec = VESSEL_CLASSES[clsKey];
    if (!clsSpec) {
      return { httpStatus: 400, body: { ok: false, errorCode: 'ERR_UNKNOWN_VESSEL_CLASS', vesselClass } };
    }

    const authority = this._findAuthorityForOwner(pp, clsKey);
    if (!authority) {
      return {
        httpStatus: 403,
        body: {
          ok: false,
          errorCode: 'MARINA_CHARTER_LICENSE_REQUIRED',
          vesselClass: clsKey,
          message: `An active Track-2 Marina & Charter License or WA26 Vessel Ownership Deed for ${clsKey} (PROVADIA Coin / Chain 777111) is required to register a commercial charter hull.`,
        },
      };
    }

    const cleanName = String(vesselName || `${clsSpec.label.split(' ')[0]} Sovereign`).trim().slice(0, 120);
    const cleanPort = String(homePort || 'Varna Gold Coast Marina').trim().slice(0, 120);

    if (this.moderationGate) {
      const mod = await this.moderationGate.evaluate({
        context: 'VESSEL_HULL_REGISTRATION',
        headline: cleanName,
        description: cleanPort,
      });
      if (mod.verdict !== VERDICTS.APPROVED) {
        return {
          httpStatus: 422,
          body: {
            ok: false,
            errorCode: 'ERR_VESSEL_NAME_BLOCKED_BY_MODERATION',
            verdict: mod.verdict,
            rule: mod.rule,
            moderationReceiptId: mod.receiptId,
          },
        };
      }
    }

    let glbBuf = null;
    if (typeof glbBase64 === 'string' && glbBase64.trim().length > 0) {
      glbBuf = Buffer.from(glbBase64.replace(/^data:[^,]+,/, ''), 'base64');
    }

    const specCheck = validateSoftware336HullSpec({
      vesselClass: clsKey,
      glbBuffer: glbBuf,
      glbAssetPath,
      expectedSha256,
      hydrostatics,
      structuralFea,
    });
    if (!specCheck.ok) {
      return {
        httpStatus: 422,
        body: {
          ok: false,
          errorCode: specCheck.errorCode,
          violations: specCheck.violations,
          softwareSuite: specCheck.softwareSuite,
        },
      };
    }

    const vesselId = 'VESSEL-V81-' + crypto.randomUUID().slice(0, 10).toUpperCase();
    const cabinParcelId = `VESSEL-CABIN-${vesselId}`;
    const cap = Math.max(1, Math.min(2500, Math.round(Number(cabinsCapacity || clsSpec.defaultCabinsCapacity))));
    const nowIso = new Date(this.now()).toISOString();

    this.db.prepare(`
      INSERT INTO v81_registered_vessels
      (vessel_id, owner_passport_id, vessel_class, vessel_name, authority_ref, glb_asset_path, glb_sha256, glb_bytes, glb_triangles, software_suite, dimensions_json, hydrostatics_json, structural_fea_json, home_port, cabins_capacity, cabin_parcel_id, moderation_receipt_id, status, qa_tag, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'MOD-APPROVED', 'ACTIVE_BERTHED', ?, ?)
    `).run(
      vesselId,
      pp,
      clsKey,
      cleanName,
      authority.refId,
      specCheck.glbAssetPath,
      specCheck.glbSha256,
      specCheck.glbBytes,
      specCheck.glbTriangles,
      specCheck.softwareSuite,
      JSON.stringify(specCheck.dimensions),
      JSON.stringify(specCheck.hydrostatics),
      JSON.stringify(specCheck.structuralFea),
      cleanPort,
      cap,
      cabinParcelId,
      qaTag ? String(qaTag).slice(0, 64) : null,
      nowIso
    );

    return {
      httpStatus: 201,
      body: {
        ok: true,
        vesselId,
        ownerPassportId: pp,
        vesselClass: clsKey,
        vesselName: cleanName,
        authority,
        cabinParcelId,
        cabinsCapacity: cap,
        homePort: cleanPort,
        hullValidation336: specCheck,
        tourismCharterBusinessConsoleUnlocked: true,
        createdAtUtc: nowIso,
      },
    };
  }

  // ---------------------------------------------------------------------------------------------------
  // Publish Custom Tourism Routes, 1-30 Day Sleeping-Cabin Cruises & 11,000m Submarine Expeditions
  // ---------------------------------------------------------------------------------------------------
  async publishCharterVoyage({
    ownerPassportId,
    vesselId = '',
    vesselClass = '',
    title,
    originPort,
    destinationPort,
    waypoints = [],
    originCoords = { lat: -44.6716, lon: 167.9256 },
    destinationCoords = { lat: 35.6528, lon: 139.7594 },
    durationDays = 14,
    maxDepthM = 0,
    cabinTierLabel = 'Ocean-View Stateroom Cabin',
    ticketPriceCents = 120000,
    totalCabins = 12,
    eduResearchExpedition = false,
    eduDomain = '',
    itinerarySummary = '',
    qaTag = null,
  } = {}) {
    const pp = String(ownerPassportId || '').trim();
    if (!pp) return { httpStatus: 401, body: { ok: false, errorCode: 'PASSPORT_REQUIRED' } };

    // Resolve vessel + verify active Deed or Marina/Charter License -> HTTP 403 MARINA_CHARTER_LICENSE_REQUIRED
    let vesselRow = null;
    if (vesselId) {
      vesselRow = this.db.prepare('SELECT * FROM v81_registered_vessels WHERE vessel_id = ? AND owner_passport_id = ?').get(String(vesselId).trim(), pp);
    }
    const targetClass = vesselRow ? vesselRow.vessel_class : resolveVesselClassKey(vesselClass || 'PRIVATE_SUPERYACHT');
    const authority = this._findAuthorityForOwner(pp, targetClass || null) || (!vesselClass ? this._findAuthorityForOwner(pp, null) : null);
    if (!authority) {
      return {
        httpStatus: 403,
        body: {
          ok: false,
          errorCode: 'MARINA_CHARTER_LICENSE_REQUIRED',
          message: 'An active verified Track-2 Vessel Ownership Deed or Marina & Charter License (PROVADIA Coin / Chain 777111) is required before publishing commercial maritime charters on [TOURISM & CHARTER BUSINESS CONSOLE].',
        },
      };
    }

    const finalClass = vesselRow ? vesselRow.vessel_class : authority.vesselClass;
    const clsSpec = VESSEL_CLASSES[finalClass];

    const days = Math.round(Number(durationDays) || 0);
    if (!(days >= 1 && days <= 30)) {
      return {
        httpStatus: 400,
        body: { ok: false, errorCode: 'ERR_CHARTER_DURATION_MUST_BE_1_TO_30_DAYS', durationDays },
      };
    }

    const priceCents = Math.round(Number(ticketPriceCents) || 0);
    if (!(priceCents >= 500 && priceCents <= 25000000)) {
      return {
        httpStatus: 400,
        body: { ok: false, errorCode: 'ERR_INVALID_TICKET_PRICE_CENTS', minCents: 500, maxCents: 25000000 },
      };
    }

    const depth = Math.max(0, Math.round(Number(maxDepthM) || 0));
    if (depth > 0 && !clsSpec.subseaCapable) {
      return {
        httpStatus: 400,
        body: { ok: false, errorCode: 'ERR_SUBSEA_DEPTH_REQUIRES_SUBMARINE_CLASS', vesselClass: finalClass, maxDepthM: depth },
      };
    }
    if (depth > 11500) {
      return { httpStatus: 400, body: { ok: false, errorCode: 'ERR_DEPTH_EXCEEDS_HADAL_LIMIT_11500M', maxDepthM: depth } };
    }

    const isEdu = Boolean(eduResearchExpedition);
    const cleanEduDomain = isEdu ? String(eduDomain || '').trim().toLowerCase() : null;
    if (isEdu && !isVerifiedEduDomain(cleanEduDomain)) {
      return {
        httpStatus: 422,
        body: {
          ok: false,
          errorCode: 'ERR_UNVERIFIED_EDU_INSTITUTION_DOMAIN',
          message: '85% / 15% .edu marine research expeditions require a verified academic institution domain (.edu / .ac.*).',
        },
      };
    }

    const cleanTitle = String(title || '').trim().slice(0, 140);
    const cleanOrigin = String(originPort || '').trim().slice(0, 120);
    const cleanDest = String(destinationPort || '').trim().slice(0, 120);
    const cleanCabinLabel = String(cabinTierLabel || 'Ocean-View Sleeping Cabin').trim().slice(0, 90);
    const cleanSummary = String(itinerarySummary || `${days}-day maritime voyage from ${cleanOrigin} to ${cleanDest}.`).trim().slice(0, 800);
    const cleanWaypoints = (Array.isArray(waypoints) ? waypoints : []).map((w) => String(w || '').trim().slice(0, 90)).filter(Boolean).slice(0, 16);

    if (!cleanTitle || !cleanOrigin || !cleanDest) {
      return { httpStatus: 400, body: { ok: false, errorCode: 'ERR_MISSING_CHARTER_ROUTE_FIELDS' } };
    }

    // Pre-publication UGC Safety Moderation Gate (L1..L4)
    if (!this.moderationGate) {
      return { httpStatus: 503, body: { ok: false, errorCode: 'ERR_MODERATION_GATE_UNAVAILABLE' } };
    }
    const mod = await this.moderationGate.evaluate({
      context: 'MARITIME_CHARTER_PUBLISH',
      headline: cleanTitle,
      description: `${cleanOrigin} -> ${cleanDest}\n${cleanCabinLabel}\n${cleanSummary}`,
      extraText: cleanWaypoints,
    });
    if (mod.verdict !== VERDICTS.APPROVED) {
      return {
        httpStatus: 422,
        body: {
          ok: false,
          errorCode: 'ERR_CHARTER_BLOCKED_BY_MODERATION',
          verdict: mod.verdict,
          rule: mod.rule,
          category: mod.category,
          rejectRules: mod.rejectRules,
          moderationReceiptId: mod.receiptId,
        },
      };
    }

    // Auto-provision flagship hull record for licensed owner if they didn't pass a custom vesselId
    if (!vesselRow) {
      const autoReg = await this.registerVesselHull({
        ownerPassportId: pp,
        vesselClass: finalClass,
        vesselName: `${cleanOrigin.split(/[ ,]/)[0] || 'Sovereign'} Charter Flagship`,
        glbAssetPath: clsSpec.flagshipGlbs[0],
        homePort: cleanOrigin,
        cabinsCapacity: totalCabins || clsSpec.defaultCabinsCapacity,
        qaTag,
      });
      if (autoReg.httpStatus !== 201) return autoReg;
      vesselRow = this.db.prepare('SELECT * FROM v81_registered_vessels WHERE vessel_id = ?').get(autoReg.body.vesselId);
    }

    const charterId = 'CHR-V81-' + crypto.randomUUID().slice(0, 10).toUpperCase();
    const cabins = Math.max(1, Math.min(vesselRow.cabins_capacity, Math.round(Number(totalCabins) || vesselRow.cabins_capacity)));
    const nowMs = this.now();
    const nowIso = new Date(nowMs).toISOString();
    const depIso = new Date(nowMs + 2 * 3600 * 1000).toISOString();
    const arrIso = new Date(nowMs + 2 * 3600 * 1000 + days * 86400000).toISOString();

    const sigHex = this._signPayload({
      charterId,
      vesselId: vesselRow.vessel_id,
      ownerPassportId: pp,
      authorityRef: authority.refId,
      durationDays: days,
      ticketPriceCents: priceCents,
      eduResearchExpedition: isEdu,
      moderationReceiptId: mod.receiptId,
    });

    this.db.prepare(`
      INSERT INTO v81_charter_voyages
      (charter_id, vessel_id, vessel_class, owner_passport_id, authority_ref, title, origin_port, destination_port, waypoints_json, origin_coords_json, destination_coords_json, duration_days, max_depth_m, cabin_tier_label, ticket_price_cents, total_cabins, booked_cabins, edu_research_expedition, edu_domain, itinerary_summary, departure_utc, arrival_utc, cabin_staged_delta_id, billboard_ad_id, moderation_receipt_id, signature_hex, status, qa_tag, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, NULL, NULL, ?, ?, 'BOARDING_OPEN', ?, ?)
    `).run(
      charterId,
      vesselRow.vessel_id,
      finalClass,
      pp,
      authority.refId,
      cleanTitle,
      cleanOrigin,
      cleanDest,
      JSON.stringify(cleanWaypoints),
      JSON.stringify({ lat: Number(originCoords?.lat || 0), lon: Number(originCoords?.lon || 0) }),
      JSON.stringify({ lat: Number(destinationCoords?.lat || 0), lon: Number(destinationCoords?.lon || 0) }),
      days,
      depth,
      cleanCabinLabel,
      priceCents,
      cabins,
      isEdu ? 1 : 0,
      cleanEduDomain,
      cleanSummary,
      depIso,
      arrIso,
      mod.receiptId,
      sigHex,
      qaTag ? String(qaTag).slice(0, 64) : null,
      nowIso
    );

    return {
      httpStatus: 201,
      body: {
        ok: true,
        charterId,
        vesselId: vesselRow.vessel_id,
        cabinParcelId: vesselRow.cabin_parcel_id,
        vesselClass: finalClass,
        authority,
        title: cleanTitle,
        originPort: cleanOrigin,
        destinationPort: cleanDest,
        waypoints: cleanWaypoints,
        durationDays: days,
        maxDepthM: depth,
        cabinTierLabel: cleanCabinLabel,
        ticketPriceCents: priceCents,
        totalCabins: cabins,
        eduResearchExpedition: isEdu,
        eduDomain: cleanEduDomain,
        escrowSplitRatio: isEdu ? '85/15' : '80/20',
        departureUtc: depIso,
        arrivalUtc: arrIso,
        marketplaceF8ConcourseSynced: true,
        moderationReceiptId: mod.receiptId,
        signature: sigHex ? { algorithm: 'Ed25519', keyId: this.signer.keyId, sigHex } : null,
      },
    };
  }

  // ---------------------------------------------------------------------------------------------------
  // Stage & Remodel Guest Sleeping Cabins, Lounges & Decks (v80 Dual-Mode AI + Manual CAD Core,
  // parcel namespace VESSEL-CABIN-<vesselId>)
  // ---------------------------------------------------------------------------------------------------
  async stageCabinAndDeckRemodel({
    ownerPassportId,
    charterId,
    stageTitle = 'Panoramic Stateroom & Teak Observation Lounge',
    aiPrompt = '',
    ops = [],
    qaTag = null,
  } = {}) {
    const pp = String(ownerPassportId || '').trim();
    if (!pp) return { httpStatus: 401, body: { ok: false, errorCode: 'PASSPORT_REQUIRED' } };

    const charter = this.db.prepare('SELECT * FROM v81_charter_voyages WHERE charter_id = ?').get(String(charterId || '').trim());
    if (!charter) return { httpStatus: 404, body: { ok: false, errorCode: 'ERR_CHARTER_NOT_FOUND' } };
    if (charter.owner_passport_id !== pp) {
      return { httpStatus: 403, body: { ok: false, errorCode: 'ERR_NOT_CHARTER_VESSEL_OWNER' } };
    }
    const authority = this._findAuthorityForOwner(pp, charter.vessel_class);
    if (!authority) {
      return { httpStatus: 403, body: { ok: false, errorCode: 'MARINA_CHARTER_LICENSE_REQUIRED' } };
    }

    const parcelId = `VESSEL-CABIN-${charter.vessel_id}`;
    const envBounds = VESSEL_CLASSES[charter.vessel_class]?.cabinParcelEnvelope || { halfW: 7, halfD: 18, setbackM: 0, maxHeightM: 6 };
    const parcelSpec = {
      parcelId,
      kind: 'VESSEL_CABIN',
      shared: false,
      title: `${parcelId} Cabin & Deck Envelope`,
      origin: null,
      ...envBounds,
    };

    const cleanStageTitle = String(stageTitle || 'Panoramic Stateroom & Observation Deck').trim().slice(0, 120);
    const mod = await this.moderationGate.evaluate({
      context: 'VESSEL_CABIN_REMODEL_STAGE',
      headline: cleanStageTitle,
      description: String(aiPrompt || '').slice(0, 500),
    });
    if (mod.verdict !== VERDICTS.APPROVED) {
      return {
        httpStatus: 422,
        body: {
          ok: false,
          errorCode: 'ERR_CABIN_STAGE_BLOCKED_BY_MODERATION',
          verdict: mod.verdict,
          rule: mod.rule,
          moderationReceiptId: mod.receiptId,
        },
      };
    }

    const prevRow = this.db.prepare('SELECT * FROM v81_vessel_cabin_remodels WHERE vessel_id = ? ORDER BY updated_at DESC LIMIT 1').get(charter.vessel_id);
    const baseState = prevRow ? JSON.parse(prevRow.state_canonical) : emptyState(parcelId);
    let workState = JSON.parse(JSON.stringify(baseState));
    let modeUsed = 'MANUAL_TRANSFORM_CONTROLS';
    const appliedOpsSummary = [];

    if (typeof aiPrompt === 'string' && aiPrompt.trim().length > 0) {
      const parsed = parseRemodelCommand(aiPrompt, workState, parcelSpec);
      workState = parsed.resultState;
      appliedOpsSummary.push(...parsed.ops);
      modeUsed = Array.isArray(ops) && ops.length > 0 ? 'DUAL_AI_AND_TRANSFORM_CONTROLS' : 'AI_AGENT_MODE_A';
    }

    if (Array.isArray(ops) && ops.length > 0) {
      const r = applyOps(workState, ops);
      if (r.errors.length > 0) {
        return { httpStatus: 422, body: { ok: false, errorCode: 'ERR_CABIN_REMODEL_OPS_INVALID', errors: r.errors } };
      }
      workState = r.state;
      appliedOpsSummary.push(...ops);
    }

    // Default signature stateroom staging if caller invoked without ops or prompt
    if (workState.parts.length === 0) {
      const defaultOps = [
        { op: 'add', id: 'p1', part: 'column_corinthian', pos: [-2.2, 0, 2.4], rot: [0, 0, 0], scl: [1, 1, 1], mat: 'calacattaMarble' },
        { op: 'add', id: 'p2', part: 'column_corinthian', pos: [2.2, 0, 2.4], rot: [0, 0, 0], scl: [1, 1, 1], mat: 'calacattaMarble' },
        { op: 'add', id: 'p3', part: 'dome_skylight', pos: [0, 2.2, 0], rot: [0, 0, 0], scl: [1, 1, 1], mat: 'sapphireGlass' },
        { op: 'light', kelvin: 2700 },
      ];
      workState = applyOps(workState, defaultOps).state;
      appliedOpsSummary.push(...defaultOps);
    }

    const envCheck = validateEnvelope(workState, parcelSpec);
    if (!envCheck.ok) {
      return {
        httpStatus: 422,
        body: {
          ok: false,
          errorCode: 'ERR_VESSEL_CABIN_ENVELOPE_VIOLATION',
          parcelId,
          violations: envCheck.violations,
        },
      };
    }

    const built = await buildDelta(baseState, workState);
    const stateCanonical = canonicalize(workState);
    const stateSha256 = sha256Buf(Buffer.from(stateCanonical, 'utf8'));
    const deltaId = 'RMD-CABIN-' + crypto.randomUUID().slice(0, 10).toUpperCase();
    const nowIso = new Date(this.now()).toISOString();
    const sigHex = this._signPayload({ deltaId, parcelId, charterId: charter.charter_id, stateSha256, deltaSha256: built.deltaHash });

    this.db.prepare(`
      INSERT INTO v81_vessel_cabin_remodels
      (delta_id, charter_id, vessel_id, parcel_id, owner_passport_id, stage_title, mode_used, state_canonical, state_sha256, delta_canonical, delta_sha256, parts_count, triangles, kelvin, moderation_receipt_id, signature_hex, qa_tag, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      deltaId,
      charter.charter_id,
      charter.vessel_id,
      parcelId,
      pp,
      cleanStageTitle,
      modeUsed,
      stateCanonical,
      stateSha256,
      built.canonical,
      built.deltaHash,
      workState.parts.length,
      envCheck.triangles,
      workState.kelvin,
      mod.receiptId,
      sigHex,
      qaTag ? String(qaTag).slice(0, 64) : null,
      nowIso
    );

    this.db.prepare('UPDATE v81_charter_voyages SET cabin_staged_delta_id = ? WHERE charter_id = ?').run(deltaId, charter.charter_id);

    return {
      httpStatus: 200,
      body: {
        ok: true,
        deltaId,
        charterId: charter.charter_id,
        vesselId: charter.vessel_id,
        parcelId,
        stageTitle: cleanStageTitle,
        modeUsed,
        partsCount: workState.parts.length,
        availablePartsPaletteCount: Object.keys(PARTS).length,
        triangles: envCheck.triangles,
        kelvin: workState.kelvin,
        state: workState,
        stateSha256,
        deltaSha256: built.deltaHash,
        moderationReceiptId: mod.receiptId,
        signature: sigHex ? { algorithm: 'Ed25519', keyId: this.signer.keyId, sigHex } : null,
      },
    };
  }

  // ---------------------------------------------------------------------------------------------------
  // Advertise Departure on Pre-Moderated Track-2 City Hologram Billboards
  // (Strictly 2-Rail Coin / Chain 777111 — HTTP 403 ERR_REGIME_B_FIAT_FORBIDDEN on Stripe/PayPal)
  // ---------------------------------------------------------------------------------------------------
  async promoteCharterOnHologramBillboard({
    ownerPassportId,
    charterId,
    rail = 'solana_prv',
    planId = 'AD_1MO',
    placement = 'prime',
    slotId = 'HOLO-AD-MARINA-AND-F8-BOARD',
    headline = '',
    description = '',
    cta = 'BOOK CABIN ON F8 / MARINA PIER',
    qaTag = null,
  } = {}) {
    const pp = String(ownerPassportId || '').trim();
    if (!pp) return { httpStatus: 401, body: { ok: false, errorCode: 'PASSPORT_REQUIRED' } };

    const charter = this.db.prepare('SELECT * FROM v81_charter_voyages WHERE charter_id = ?').get(String(charterId || '').trim());
    if (!charter) return { httpStatus: 404, body: { ok: false, errorCode: 'ERR_CHARTER_NOT_FOUND' } };
    if (charter.owner_passport_id !== pp) {
      return { httpStatus: 403, body: { ok: false, errorCode: 'ERR_NOT_CHARTER_VESSEL_OWNER' } };
    }
    const authority = this._findAuthorityForOwner(pp, charter.vessel_class);
    if (!authority) {
      return { httpStatus: 403, body: { ok: false, errorCode: 'MARINA_CHARTER_LICENSE_REQUIRED' } };
    }

    // Track 2 rail check (Hologram / Billboard ads are strictly Track 2 2-Rail!)
    const cls = classifyAsset({ assetType: 'hologram_ad', skuId: slotId, regime: 'B' });
    const railCheck = assertRailPermitted(cls, rail);
    if (!railCheck.ok) {
      return { httpStatus: railCheck.httpStatus, body: { ok: false, ...railCheck, slotId } };
    }

    let adQuote;
    try {
      adQuote = quoteAdPlan({ planId, placement });
    } catch (err) {
      return { httpStatus: 400, body: { ok: false, errorCode: 'ERR_UNKNOWN_AD_PLAN', message: err.message } };
    }

    const cleanHeadline = String(headline || charter.title).trim().slice(0, 120);
    const cleanDesc = String(description || `${charter.origin_port} -> ${charter.destination_port} (${charter.duration_days} Days)`).trim().slice(0, 320);
    const cleanCta = String(cta || 'BOOK CABIN').trim().slice(0, 64);

    // Pre-moderation BEFORE payment intent or ad activation
    const mod = await this.moderationGate.evaluate({
      context: 'HOLOGRAM_AD',
      headline: cleanHeadline,
      description: cleanDesc,
      cta: cleanCta,
    });
    if (mod.verdict !== VERDICTS.APPROVED) {
      return {
        httpStatus: 422,
        body: {
          ok: false,
          errorCode: 'ERR_BILLBOARD_AD_BLOCKED_BY_MODERATION',
          verdict: mod.verdict,
          rule: mod.rule,
          rejectRules: mod.rejectRules,
          moderationReceiptId: mod.receiptId,
        },
      };
    }

    const adId = 'HOLO-CHR-' + crypto.randomUUID().slice(0, 10).toUpperCase();
    const nowMs = this.now();
    const nowIso = new Date(nowMs).toISOString();
    const expiresMs = nowMs + adQuote.days * 86400000;
    const { prvAmount } = this._prvQuote(adQuote.cents);
    const cleanSlot = String(slotId || 'HOLO-AD-MARINA-AND-F8-BOARD').trim().slice(0, 80);
    const sigHex = this._signPayload({ adId, charterId: charter.charter_id, slotId: cleanSlot, rail: railCheck.rail, priceCents: adQuote.cents, moderationReceiptId: mod.receiptId });

    this.db.prepare(`
      INSERT INTO v81_charter_billboard_ads
      (ad_id, charter_id, vessel_id, owner_passport_id, slot_id, plan_id, placement, rail, price_cents, prv_amount, headline, description, cta, moderation_receipt_id, status, expires_ms, signature_hex, qa_tag, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE_MODERATED_REHEARSAL', ?, ?, ?, ?)
    `).run(
      adId,
      charter.charter_id,
      charter.vessel_id,
      pp,
      cleanSlot,
      adQuote.planId,
      adQuote.placement,
      railCheck.rail,
      adQuote.cents,
      prvAmount,
      cleanHeadline,
      cleanDesc,
      cleanCta,
      mod.receiptId,
      expiresMs,
      sigHex,
      qaTag ? String(qaTag).slice(0, 64) : null,
      nowIso
    );

    this.db.prepare('UPDATE v81_charter_voyages SET billboard_ad_id = ? WHERE charter_id = ?').run(adId, charter.charter_id);

    return {
      httpStatus: 201,
      body: {
        ok: true,
        track: 2,
        adId,
        charterId: charter.charter_id,
        slotId: cleanSlot,
        planId: adQuote.planId,
        placement: adQuote.placement,
        rail: railCheck.rail,
        allowedRails: [...TRACK2_RAILS],
        serverAuthoritativePriceCents: adQuote.cents,
        prvEquivalentAmount: prvAmount,
        headline: cleanHeadline,
        moderationReceiptId: mod.receiptId,
        expiresAtUtc: new Date(expiresMs).toISOString(),
        signature: sigHex ? { algorithm: 'Ed25519', keyId: this.signer.keyId, sigHex } : null,
      },
    };
  }

  // ---------------------------------------------------------------------------------------------------
  // Live Departures Feed (Marina Berth Kiosk, Vessel Bridge & Marketplace High-Rise F8 Board)
  // ---------------------------------------------------------------------------------------------------
  listDepartures({ vesselClass = '', eduOnly = false, q = '', limit = 50 } = {}) {
    const clsFilter = vesselClass ? resolveVesselClassKey(vesselClass) : '';
    const query = String(q || '').trim().toLowerCase();
    const rows = this.db.prepare(`
      SELECT c.*, v.vessel_name, v.glb_asset_path, v.glb_sha256, v.cabin_parcel_id, v.software_suite
      FROM v81_charter_voyages c
      LEFT JOIN v81_registered_vessels v ON v.vessel_id = c.vessel_id
      WHERE c.status = 'BOARDING_OPEN'
      ORDER BY c.created_at DESC
    `).all();

    const filtered = rows.filter((r) => {
      if (clsFilter && r.vessel_class !== clsFilter) return false;
      if (eduOnly && !r.edu_research_expedition) return false;
      if (query) {
        const hay = `${r.title} ${r.origin_port} ${r.destination_port} ${r.vessel_name || ''} ${r.itinerary_summary}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    }).slice(0, Math.max(1, Math.min(200, Number(limit) || 50)));

    const departures = filtered.map((r) => {
      const staged = r.cabin_staged_delta_id
        ? this.db.prepare('SELECT delta_id, parcel_id, stage_title, parts_count, triangles, kelvin, state_canonical FROM v81_vessel_cabin_remodels WHERE delta_id = ?').get(r.cabin_staged_delta_id)
        : null;
      const isEdu = Boolean(r.edu_research_expedition);
      return {
        charterId: r.charter_id,
        vesselId: r.vessel_id,
        vesselClass: r.vessel_class,
        vesselName: r.vessel_name || 'Charter Flagship',
        glbAssetPath: r.glb_asset_path || VESSEL_CLASSES[r.vessel_class]?.flagshipGlbs?.[0] || null,
        glbSha256: r.glb_sha256 || null,
        cabinParcelId: r.cabin_parcel_id || `VESSEL-CABIN-${r.vessel_id}`,
        operatorLabel: anonOperatorLabel(r.owner_passport_id),
        title: r.title,
        originPort: r.origin_port,
        destinationPort: r.destination_port,
        waypoints: JSON.parse(r.waypoints_json || '[]'),
        originCoords: JSON.parse(r.origin_coords_json || '{"lat":0,"lon":0}'),
        destinationCoords: JSON.parse(r.destination_coords_json || '{"lat":0,"lon":0}'),
        durationDays: r.duration_days,
        maxDepthM: r.max_depth_m,
        cabinTierLabel: r.cabin_tier_label,
        ticketPriceCents: r.ticket_price_cents,
        totalCabins: r.total_cabins,
        bookedCabins: r.booked_cabins,
        cabinsAvailable: Math.max(0, r.total_cabins - r.booked_cabins),
        eduResearchExpedition: isEdu,
        eduDomain: r.edu_domain || null,
        splitRatio: isEdu ? '85/15' : '80/20',
        itinerarySummary: r.itinerarySummary || r.itinerary_summary,
        departureUtc: r.departure_utc,
        arrivalUtc: r.arrival_utc,
        cabinRemodelStage: staged ? {
          deltaId: staged.delta_id,
          parcelId: staged.parcel_id,
          stageTitle: staged.stage_title,
          partsCount: staged.parts_count,
          triangles: staged.triangles,
          kelvin: staged.kelvin,
          state: JSON.parse(staged.state_canonical),
        } : null,
        billboardAdId: r.billboard_ad_id || null,
        status: r.status,
      };
    });

    return {
      ok: true,
      count: departures.length,
      marketplaceConcourse: { towerFloor: 8, floorCode: 'F8', title: 'Global Maritime Tourism & 14-30 Day Cabin Cruises Concourse' },
      marinaBerth3d: MARINA_BERTH_3D_GEOMETRY,
      freeHarborFerryPriceUsd: 0.0,
      departures,
    };
  }

  // ---------------------------------------------------------------------------------------------------
  // Book Passenger Sleeping Cabin or Excursion Ticket (80/20 Standard · 85/15 .edu Non-Custodial Escrow)
  // ---------------------------------------------------------------------------------------------------
  bookCharterTicket({
    buyerPassportId,
    charterId,
    rail = 'solana_prv',
    cabinsCount = 1,
    cabinPreference = 'Panoramic Ocean-View Stateroom',
    qaTag = null,
  } = {}) {
    const buyer = String(buyerPassportId || '').trim() || 'CITIZEN-PASSPORT';
    const charter = this.db.prepare('SELECT * FROM v81_charter_voyages WHERE charter_id = ?').get(String(charterId || '').trim());
    if (!charter) return { httpStatus: 404, body: { ok: false, errorCode: 'ERR_CHARTER_NOT_FOUND' } };
    if (charter.status !== 'BOARDING_OPEN') {
      return { httpStatus: 409, body: { ok: false, errorCode: 'ERR_CHARTER_NOT_OPEN_FOR_BOARDING', status: charter.status } };
    }

    const qty = Math.max(1, Math.min(20, Math.round(Number(cabinsCount) || 1)));
    const available = charter.total_cabins - charter.booked_cabins;
    if (qty > available) {
      return { httpStatus: 409, body: { ok: false, errorCode: 'ERR_INSUFFICIENT_CABINS_AVAILABLE', cabinsAvailable: available, requested: qty } };
    }

    // Server-authoritative ticket price (client priceUsd ALWAYS ignored!)
    const grossCents = charter.ticket_price_cents * qty;
    let escrow;
    try {
      escrow = calculateMaritimeCharterEscrowQuote({
        grossCents,
        rail,
        eduResearchExpedition: Boolean(charter.edu_research_expedition),
      });
    } catch (err) {
      return { httpStatus: err.httpStatus || 400, body: { ok: false, errorCode: err.errorCode || 'ERR_INVALID_RAIL', message: err.message } };
    }

    const bookingId = 'TKT-V81-' + crypto.randomUUID().slice(0, 10).toUpperCase();
    const boardingPassToken = 'BOARD-' + crypto.randomBytes(12).toString('hex').toUpperCase();
    const tokenSha = sha256Buf(Buffer.from(boardingPassToken, 'utf8'));
    const nowIso = new Date(this.now()).toISOString();
    const cleanPref = String(cabinPreference || charter.cabin_tier_label).trim().slice(0, 90);
    const escrowState = escrow.isFiat
      ? `NON_CUSTODIAL_ESCROW_REHEARSAL_${escrow.fiatRefundReserveDays}D_RESERVE`
      : 'NON_CUSTODIAL_ESCROW_SETTLED_80_20_REHEARSAL';

    const sigHex = this._signPayload({
      bookingId,
      charterId: charter.charter_id,
      buyerPassportId: buyer,
      grossCents: escrow.grossCents,
      operatorNetCents: escrow.operatorNetCents,
      houseTreasuryCents: escrow.houseTreasuryCents,
      splitRatio: escrow.splitRatio,
      rail: escrow.rail,
    });

    this.db.exec('BEGIN');
    this.db.prepare(`
      INSERT INTO v81_charter_ticket_bookings
      (booking_id, charter_id, vessel_id, buyer_passport_id, operator_passport_id, cabins_booked, cabin_preference, rail, edu_research_expedition, split_ratio, gross_cents, operator_net_cents, house_treasury_cents, processor_cents, platform_net_cents, positive_margin_verified, escrow_state, boarding_status, boarded_at, boarding_pass_token_sha256, signature_hex, qa_tag, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'TICKET_ISSUED_READY_TO_BOARD', NULL, ?, ?, ?, ?)
    `).run(
      bookingId,
      charter.charter_id,
      charter.vessel_id,
      buyer,
      charter.owner_passport_id,
      qty,
      cleanPref,
      escrow.rail,
      escrow.eduResearchExpedition ? 1 : 0,
      escrow.splitRatio,
      escrow.grossCents,
      escrow.operatorNetCents,
      escrow.houseTreasuryCents,
      escrow.processorCents,
      escrow.platformNetAfterProcessorCents,
      escrow.positiveMarginVerified ? 1 : 0,
      escrowState,
      tokenSha,
      sigHex,
      qaTag ? String(qaTag).slice(0, 64) : null,
      nowIso
    );
    this.db.prepare('UPDATE v81_charter_voyages SET booked_cabins = booked_cabins + ? WHERE charter_id = ?').run(qty, charter.charter_id);
    this.db.exec('COMMIT');

    return {
      httpStatus: 201,
      body: {
        ok: true,
        bookingId,
        boardingPassTokenOnce: boardingPassToken,
        charterId: charter.charter_id,
        vesselId: charter.vessel_id,
        vesselClass: charter.vessel_class,
        title: charter.title,
        originPort: charter.origin_port,
        destinationPort: charter.destination_port,
        durationDays: charter.duration_days,
        maxDepthM: charter.max_depth_m,
        cabinsBooked: qty,
        cabinPreference: cleanPref,
        cabinParcelId: `VESSEL-CABIN-${charter.vessel_id}`,
        escrow,
        escrowState,
        boardingStatus: 'TICKET_ISSUED_READY_TO_BOARD',
        signature: sigHex ? { algorithm: 'Ed25519', keyId: this.signer.keyId, sigHex } : null,
        createdAtUtc: nowIso,
      },
    };
  }

  // ---------------------------------------------------------------------------------------------------
  // Board Chartered Ship or Submarine (boardCharterVessel)
  // ---------------------------------------------------------------------------------------------------
  boardCharterVessel({ bookingId, buyerPassportId, boardingPassToken = '' } = {}) {
    const row = this.db.prepare('SELECT * FROM v81_charter_ticket_bookings WHERE booking_id = ?').get(String(bookingId || '').trim());
    if (!row) return { httpStatus: 404, body: { ok: false, errorCode: 'ERR_BOOKING_NOT_FOUND' } };

    const pp = String(buyerPassportId || '').trim();
    const tokenOk = boardingPassToken
      ? sha256Buf(Buffer.from(String(boardingPassToken).trim(), 'utf8')) === row.boarding_pass_token_sha256
      : false;
    if (row.buyer_passport_id !== pp && !tokenOk) {
      return { httpStatus: 403, body: { ok: false, errorCode: 'ERR_NOT_BOOKING_PASSENGER' } };
    }

    const charter = this.db.prepare('SELECT * FROM v81_charter_voyages WHERE charter_id = ?').get(row.charter_id);
    const vessel = charter ? this.db.prepare('SELECT * FROM v81_registered_vessels WHERE vessel_id = ?').get(charter.vessel_id) : null;
    const nowIso = new Date(this.now()).toISOString();

    this.db.prepare("UPDATE v81_charter_ticket_bookings SET boarding_status = 'BOARDED_ON_VESSEL', boarded_at = ? WHERE booking_id = ?").run(nowIso, row.booking_id);

    const berthOffset = charter?.vessel_class === 'MULTI_CABIN_CRUISE_LINER'
      ? { x: MARINA_BERTH_3D_GEOMETRY.x + 24, y: 6.2, z: MARINA_BERTH_3D_GEOMETRY.z + 10 }
      : charter?.vessel_class === 'TOURING_SUBMARINE'
        ? { x: MARINA_BERTH_3D_GEOMETRY.x - 22, y: 2.1, z: MARINA_BERTH_3D_GEOMETRY.z + 8 }
        : { x: MARINA_BERTH_3D_GEOMETRY.x, y: 4.4, z: MARINA_BERTH_3D_GEOMETRY.z + 6 };

    return {
      httpStatus: 200,
      body: {
        ok: true,
        bookingId: row.booking_id,
        charterId: row.charter_id,
        vesselId: row.vessel_id,
        vesselClass: charter?.vessel_class || 'PRIVATE_SUPERYACHT',
        vesselName: vessel?.vessel_name || 'Charter Flagship',
        glbAssetPath: vessel?.glb_asset_path || null,
        boardingStatus: 'BOARDED_ON_VESSEL',
        boardedAtUtc: nowIso,
        cabinParcelId: `VESSEL-CABIN-${row.vessel_id}`,
        bridgeAndDeckPose3d: berthOffset,
        voyageSchedule: charter ? {
          originPort: charter.origin_port,
          destinationPort: charter.destination_port,
          durationDays: charter.duration_days,
          maxDepthM: charter.max_depth_m,
          departureUtc: charter.departure_utc,
          arrivalUtc: charter.arrival_utc,
          originCoords: JSON.parse(charter.origin_coords_json || '{"lat":0,"lon":0}'),
          destinationCoords: JSON.parse(charter.destination_coords_json || '{"lat":0,"lon":0}'),
        } : null,
      },
    };
  }

  // ---------------------------------------------------------------------------------------------------
  // Scoped QA Cleanup (removes temporary verification rows cleanly)
  // ---------------------------------------------------------------------------------------------------
  cleanupQaRows({ passportId = '', qaTag = '' } = {}) {
    const pp = String(passportId || '').trim();
    const tag = String(qaTag || '').trim();
    if (!pp && !tag) {
      return { httpStatus: 400, body: { ok: false, errorCode: 'ERR_QA_CLEANUP_SCOPE_REQUIRED' } };
    }
    if (pp.startsWith('PROVADIA-MARITIME-FLAGSHIP')) {
      return { httpStatus: 403, body: { ok: false, errorCode: 'ERR_CANNOT_DELETE_GENESIS_FLAGSHIPS' } };
    }

    this.db.exec('BEGIN');
    const delByTagOrOwner = (table, ownerCol) => {
      let n = 0;
      if (tag) n += this.db.prepare(`DELETE FROM ${table} WHERE qa_tag = ?`).run(tag).changes;
      if (pp) n += this.db.prepare(`DELETE FROM ${table} WHERE ${ownerCol} = ?`).run(pp).changes;
      return n;
    };
    const deleted = {
      bookings: delByTagOrOwner('v81_charter_ticket_bookings', 'buyer_passport_id'),
      billboardAds: delByTagOrOwner('v81_charter_billboard_ads', 'owner_passport_id'),
      cabinRemodels: delByTagOrOwner('v81_vessel_cabin_remodels', 'owner_passport_id'),
      charters: delByTagOrOwner('v81_charter_voyages', 'owner_passport_id'),
      vessels: delByTagOrOwner('v81_registered_vessels', 'owner_passport_id'),
      licenses: delByTagOrOwner('v81_marina_licenses', 'owner_passport_id'),
      deeds: delByTagOrOwner('v81_vessel_deeds', 'owner_passport_id'),
    };
    // Re-sync booked_cabins counter on surviving seeded charters
    this.db.exec(`
      UPDATE v81_charter_voyages
      SET booked_cabins = COALESCE((
        SELECT SUM(b.cabins_booked) FROM v81_charter_ticket_bookings b WHERE b.charter_id = v81_charter_voyages.charter_id
      ), 0);
    `);
    this.db.exec('COMMIT');

    return {
      httpStatus: 200,
      body: { ok: true, deleted },
    };
  }
}

export default MaritimeCharterAndTourismEngineV81;
