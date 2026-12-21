// PROVADIA v72.0.0 — Lane 29 Public Entry Point (`lane29_spatial_audio_8d_500/index.mjs`)
// #328-#332: SUITE-SPATIAL-AUDIO-8D-500 (500 Deterministic Isomorphic Node 22 / Browser ESM Modules, MOD-17877..MOD-18376)
// Enforces STRICT_MODULE_BOUNDARY, FOUNDER_LIVE_CHECKOUT_GATE = 'REHEARSAL', SIGN_ALLOWED = false,
// CUSTOM_BRIDGE_FROZEN = true, exact BigInt integer cents pricing, Citizen Passport,
// Zero clinical or wellness claims, Zero proprietary trademark claims, Sole Credit: "A PROVADIA Production."

import {
  AI_SURFER_7_STAGES,
  CUSTOM_BRIDGE_FROZEN,
  FOUNDER_LIVE_CHECKOUT_GATE,
  LANE_META,
  MEGA_BUNDLE,
  MODULES_REGISTRY,
  MODULE_ALIASES,
  PUBLIC_IDENTITY_BADGE,
  SIGN_ALLOWED,
  SOLE_PRODUCTION_CREDIT,
  STRICT_MODULE_BOUNDARY,
  SUITES_REGISTRY,
} from './catalog.mjs';

import {
  bytesToHexIsomorphic,
  encodeAcnSn3dSphericalHarmonics,
  encodeStereoPcmWavBytes,
  sha256BytesIsomorphic,
  solve8dAutoPanOrbitAndWavExport,
  solveHigherOrderAmbisonicsHoa64,
  solveHrtfBinauralWoodworthHeadTrack,
  solveObjectSpatialCinemaRoomLufs,
  solvePlanetaryCabinWfsMerkleStem,
  synthesizeDeterministicHarmonicPadMono,
} from './solvers.mjs';

const BPS_DENOMINATOR = 10_000n;
const SUITE_BY_ID = new Map(SUITES_REGISTRY.map((s) => [s.softwareId, s]));
const SUITE_BY_CODE = new Map(SUITES_REGISTRY.map((s) => [s.code.toUpperCase(), s]));
const MODULE_BY_ID = new Map();
const MODULES_BY_SUITE = new Map();

for (const m of MODULES_REGISTRY) {
  MODULE_BY_ID.set(m.moduleId.toUpperCase(), m);
  MODULE_BY_ID.set(m.sequentialModuleId.toUpperCase(), m);
  if (m.aliasModuleId) {
    MODULE_BY_ID.set(m.aliasModuleId.toUpperCase(), m);
  }
  if (!MODULES_BY_SUITE.has(m.softwareId)) {
    MODULES_BY_SUITE.set(m.softwareId, []);
  }
  MODULES_BY_SUITE.get(m.softwareId).push(m);
}

const SOLVER_DISPATCH = Object.freeze({
  SA1_8D_AUTOPAN_ORBIT_AND_WAV_ENCODER: solve8dAutoPanOrbitAndWavExport,
  SA2_HRTF_BINAURAL_WOODWORTH_QUATERNION: solveHrtfBinauralWoodworthHeadTrack,
  SA3_HIGHER_ORDER_AMBISONICS_ACN_SN3D_64CH: solveHigherOrderAmbisonicsHoa64,
  SA4_OBJECT_SPATIAL_ISM_ROOM_AND_BS1770_LUFS: solveObjectSpatialCinemaRoomLufs,
  SA5_CABIN_ALIGNMENT_WFS_AND_RFC6962_STEM_SEAL: solvePlanetaryCabinWfsMerkleStem,
});

const RAIL_ALIASES = Object.freeze({
  STRIPE_PAYPAL_USD: 'STRIPE_PAYPAL_USD',
  CARD: 'STRIPE_PAYPAL_USD',
  SOLANA_FILE_195_COIN: 'SOLANA_FILE_195_COIN',
  PROVADIA_COIN: 'SOLANA_FILE_195_COIN',
  PRV_COIN: 'SOLANA_FILE_195_COIN',
  CHAIN_777111: 'CHAIN_777111',
  EVM_777111: 'CHAIN_777111',
  ENTERPRISE_INVOICE_PO: 'ENTERPRISE_INVOICE_PO',
  BANK: 'ENTERPRISE_INVOICE_PO',
});

function fmtUsdBigInt(centsBig) {
  const c = BigInt(centsBig);
  const whole = (c / 100n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const rem = (c % 100n).toString().padStart(2, '0');
  return `$${whole}.${rem}`;
}

export function quoteSuiteCheckout({
  targetCodeOrSoftwareId = 'SUITE-SPATIAL-AUDIO-8D-500',
  rail = 'STRIPE_PAYPAL_USD',
  sourceRealm = null,
  targetRealm = null,
} = {}) {
  const rawRail = String(rail ?? '').trim().toUpperCase();
  if (
    rawRail.includes('BRIDGE') ||
    (sourceRealm &&
      targetRealm &&
      String(sourceRealm).trim().toUpperCase() !== String(targetRealm).trim().toUpperCase())
  ) {
    throw new Error(
      'DUAL_REALM_AIRGAP_VIOLATION: Cross-realm bridge between Solana File 195 and Chain 777111 is permanently frozen'
    );
  }

  const canonicalRail = RAIL_ALIASES[rawRail];
  if (!canonicalRail) {
    throw new Error(`UNSUPPORTED_CHECKOUT_RAIL: "${rail}"`);
  }

  const rawTarget = String(targetCodeOrSoftwareId ?? '').trim().toUpperCase();
  const numTarget = Number(rawTarget);

  let retailCents;
  let targetCode;
  let targetKind;

  if (rawTarget === MEGA_BUNDLE.bundleCode || rawTarget === 'BUNDLE') {
    retailCents = BigInt(MEGA_BUNDLE.bundleRetailUsdCents);
    targetCode = MEGA_BUNDLE.bundleCode;
    targetKind = 'MEGA_BUNDLE';
  } else {
    const sw = SUITE_BY_ID.get(numTarget) || SUITE_BY_CODE.get(rawTarget);
    if (!sw) {
      throw new Error(`UNKNOWN_SPATIAL_AUDIO_SUITE_TARGET: "${targetCodeOrSoftwareId}"`);
    }
    retailCents = BigInt(sw.retailUsdCents);
    targetCode = sw.code;
    targetKind = 'SINGLE_SUITE';
  }

  const isCoinOr777111 =
    canonicalRail === 'SOLANA_FILE_195_COIN' || canonicalRail === 'CHAIN_777111';
  const discountBps = isCoinOr777111 ? 1000n : 0n;
  const discountCents = (retailCents * discountBps) / BPS_DENOMINATOR;
  const netCents = retailCents - discountCents;

  return {
    ok: true,
    laneId: 29,
    targetKind,
    targetCode,
    rail: canonicalRail,
    retailUsdCents: retailCents.toString(),
    discountBps: discountBps.toString(),
    discountUsdCents: discountCents.toString(),
    netUsdCents: netCents.toString(),
    formattedRetailUsd: fmtUsdBigInt(retailCents),
    formattedNetUsd: fmtUsdBigInt(netCents),
    checkoutGate: FOUNDER_LIVE_CHECKOUT_GATE,
    signAllowed: SIGN_ALLOWED,
    customBridgeFrozen: CUSTOM_BRIDGE_FROZEN,
    publicIdentityBadge: PUBLIC_IDENTITY_BADGE,
    credit: SOLE_PRODUCTION_CREDIT,
  };
}

export function executeLaneModule(moduleId, input = {}, callerSuiteId = undefined) {
  const key = String(moduleId ?? '').trim().toUpperCase();
  const mod = MODULE_BY_ID.get(key);
  if (!mod) {
    throw new Error(`UNKNOWN_LANE29_MODULE_ID: "${moduleId}"`);
  }

  if (
    STRICT_MODULE_BOUNDARY &&
    callerSuiteId !== undefined &&
    callerSuiteId !== null &&
    Number(callerSuiteId) !== mod.softwareId
  ) {
    throw new Error(
      `STRICT_MODULE_BOUNDARY_VIOLATION: Caller suite #${callerSuiteId} cannot invoke ${mod.moduleId} owned by suite #${mod.softwareId}`
    );
  }

  const solverFn = SOLVER_DISPATCH[mod.engineFamily];
  const mergedParams = { ...mod.defaultParams, ...(input || {}) };
  const outputs = solverFn(mergedParams);

  return {
    ok: Boolean(outputs && outputs.ok && outputs.invariantVerified),
    laneId: 29,
    softwareId: mod.softwareId,
    suiteCode: mod.suiteCode,
    moduleId: mod.moduleId,
    sequentialModuleId: mod.sequentialModuleId,
    aliasModuleId: mod.aliasModuleId,
    title: mod.title,
    engineFamily: mod.engineFamily,
    standardRef: mod.standardRef,
    invariant: mod.invariant,
    invariantVerified: Boolean(outputs && outputs.invariantVerified),
    outputs,
    governance: {
      checkoutGate: FOUNDER_LIVE_CHECKOUT_GATE,
      signAllowed: SIGN_ALLOWED,
      customBridgeFrozen: CUSTOM_BRIDGE_FROZEN,
      strictModuleBoundary: STRICT_MODULE_BOUNDARY,
    },
    publicIdentityBadge: PUBLIC_IDENTITY_BADGE,
    credit: SOLE_PRODUCTION_CREDIT,
  };
}

export function executeSuite(softwareId, payload = {}) {
  const sid = Number(softwareId);
  const sw = SUITE_BY_ID.get(sid);
  if (!sw) {
    throw new Error(`UNKNOWN_LANE29_SOFTWARE_ID: "${softwareId}"`);
  }
  const mods = MODULES_BY_SUITE.get(sid) || [];
  const slot = Math.max(1, Math.min(mods.length, Number(payload?.slot || 1)));
  const modOut = executeLaneModule(mods[slot - 1].moduleId, payload, sid);
  const quoteCoin = quoteSuiteCheckout({
    targetCodeOrSoftwareId: sid,
    rail: 'SOLANA_FILE_195_COIN',
  });

  return {
    ok: modOut.ok,
    laneId: 29,
    softwareId: sid,
    code: sw.code,
    title: sw.title,
    moduleCount: mods.length,
    sampleModuleResult: modOut,
    rehearsalCoinQuote: quoteCoin,
    checkoutGate: FOUNDER_LIVE_CHECKOUT_GATE,
    signAllowed: SIGN_ALLOWED,
    credit: SOLE_PRODUCTION_CREDIT,
  };
}

export function runShowroomPrimaryDemo(params = {}) {
  const orbitSec = Number(params.a ?? 8.0);
  const azDeg = Number(params.b ?? 45.0);
  const elDeg = Number(params.c ?? 18.0);
  const orderL = Math.max(1, Math.min(7, Math.round(Number(params.d ?? 7))));

  const pan8d = solve8dAutoPanOrbitAndWavExport({
    orbitPeriodSec: orbitSec,
    initialAzimuthDeg: azDeg,
    durationSec: 0.25,
  });
  const hrtf = solveHrtfBinauralWoodworthHeadTrack({
    azimuthDeg: azDeg,
    elevationDeg: elDeg,
  });
  const hoa = solveHigherOrderAmbisonicsHoa64({
    ambisonicOrder: orderL,
    azimuthDeg: azDeg,
    elevationDeg: elDeg,
  });

  const ok = Boolean(pan8d.invariantVerified && hrtf.invariantVerified && hoa.invariantVerified);
  return {
    ok,
    invariantVerified: ok,
    engine: 'LANE29_8D_HRTF_HOA64_PRIMARY_ESM',
    headline: `8D Orbit T=${pan8d.orbitPeriodSec}s (gL²+gR²=1, <190Hz Mono Sub) · Woodworth ITD=${hrtf.itdMs} ms / ILD=${hrtf.ildDbAtProbeFreq} dB · ${hoa.ambisonicOrder}-Order HOA (${hoa.acnChannelCount}-Ch ACN/SN3D)`,
    orbitPeriodSec: pan8d.orbitPeriodSec,
    wavByteLength: pan8d.wavByteLength,
    woodworthItdMs: hrtf.itdMs,
    rayleighIldDb: hrtf.ildDbAtProbeFreq,
    hoaChannels: hoa.acnChannelCount,
    hoaAdditionTheoremDrift: hoa.maxDegreeAdditionTheoremDrift,
  };
}

export function runShowroomSecondaryDemo(params = {}) {
  const cinema = solveObjectSpatialCinemaRoomLufs({
    objectCount: 64,
    radialVelocityMps: -22.0,
  });
  const cabinWfs = solvePlanetaryCabinWfsMerkleStem({
    wfsSpeakerCount: 32,
  });
  const ok = Boolean(cinema.invariantVerified && cabinWfs.invariantVerified);
  return {
    ok,
    invariantVerified: ok,
    engine: 'LANE29_OBJECT_CINEMA_LUFS_CABIN_WFS_ESM',
    headline: `BS.1770 LUFS=${cinema.integratedLoudnessLufs} / True-Peak=${cinema.truePeakDbtp} dBTP · Eyring RT60=${cinema.eyringRt60Sec}s · Cabin Spread=${cabinWfs.maxCabinArrivalSpreadMs} ms · WFS=${cabinWfs.wfsActiveSecondarySources} Drivers`,
    integratedLoudnessLufs: cinema.integratedLoudnessLufs,
    truePeakDbtp: cinema.truePeakDbtp,
    eyringRt60Sec: cinema.eyringRt60Sec,
    maxCabinArrivalSpreadMs: cabinWfs.maxCabinArrivalSpreadMs,
    wfsActiveSecondarySources: cabinWfs.wfsActiveSecondarySources,
    stemRfc6962MerkleRootHex: cabinWfs.stemRfc6962MerkleRootHex,
  };
}

const NAMED_MCP_TOOLS = Object.freeze([
  {
    name: 'lane29.solve_8d_autopan_orbit_wav',
    description: 'Execute #328 8D BPM-locked auto-pan orbit, <190Hz mono-anchored sub-bass, pinna rear EQ, FDN reverb & pure-JS 16/24-bit stereo WAV export.',
  },
  {
    name: 'lane29.solve_hrtf_binaural_headtrack',
    description: 'Execute #329 Woodworth spherical-head ITD, Rayleigh ILD, 16-tap minimum-phase FIR & quaternion head-tracked renderer.',
  },
  {
    name: 'lane29.solve_ambisonics_hoa64',
    description: 'Execute #330 Higher-Order Ambisonics (1st-order 4-ch FOA through 7th-order 64-ch ACN/SN3D, SO(3) rotation & AllRAD/max-rE decode).',
  },
  {
    name: 'lane29.solve_object_cinema_room_lufs',
    description: 'Execute #331 128-track object spatial mixer, Doppler/air-absorption, shoebox ISM room reflections & ITU-R BS.1770-4 LUFS / 4x True-Peak verifier.',
  },
  {
    name: 'lane29.solve_cabin_wfs_merkle_stem',
    description: 'Execute #332 Multi-seat automotive cabin delay/phase alignment, 2.5D Wave-Field Synthesis (WFS) & RFC-6962 stem provenance seal.',
  },
  {
    name: 'lane29.quote_spatial_audio_checkout',
    description: 'Quote exact BigInt 4-rail REHEARSAL pricing for #328-#332 or SUITE-SPATIAL-AUDIO-8D-500.',
  },
]);

export function listMcpTools() {
  return NAMED_MCP_TOOLS;
}

export function callMcpTool(toolName, args = {}) {
  const t = String(toolName ?? '').trim();
  if (t === 'lane29.solve_8d_autopan_orbit_wav') return solve8dAutoPanOrbitAndWavExport(args);
  if (t === 'lane29.solve_hrtf_binaural_headtrack') return solveHrtfBinauralWoodworthHeadTrack(args);
  if (t === 'lane29.solve_ambisonics_hoa64') return solveHigherOrderAmbisonicsHoa64(args);
  if (t === 'lane29.solve_object_cinema_room_lufs') return solveObjectSpatialCinemaRoomLufs(args);
  if (t === 'lane29.solve_cabin_wfs_merkle_stem') return solvePlanetaryCabinWfsMerkleStem(args);
  if (t === 'lane29.quote_spatial_audio_checkout') return quoteSuiteCheckout(args);
  if (MODULE_BY_ID.has(t.toUpperCase())) {
    return executeLaneModule(t, args.input || args, args.callerSuiteId);
  }
  throw new Error(`UNKNOWN_LANE29_MCP_TOOL: "${toolName}"`);
}

export {
  AI_SURFER_7_STAGES,
  CUSTOM_BRIDGE_FROZEN,
  FOUNDER_LIVE_CHECKOUT_GATE,
  LANE_META,
  MEGA_BUNDLE,
  MODULES_REGISTRY,
  MODULE_ALIASES,
  PUBLIC_IDENTITY_BADGE,
  SIGN_ALLOWED,
  SOLE_PRODUCTION_CREDIT,
  STRICT_MODULE_BOUNDARY,
  SUITES_REGISTRY,
  bytesToHexIsomorphic,
  encodeAcnSn3dSphericalHarmonics,
  encodeStereoPcmWavBytes,
  sha256BytesIsomorphic,
  solve8dAutoPanOrbitAndWavExport,
  solveHigherOrderAmbisonicsHoa64,
  solveHrtfBinauralWoodworthHeadTrack,
  solveObjectSpatialCinemaRoomLufs,
  solvePlanetaryCabinWfsMerkleStem,
  synthesizeDeterministicHarmonicPadMono,
};
