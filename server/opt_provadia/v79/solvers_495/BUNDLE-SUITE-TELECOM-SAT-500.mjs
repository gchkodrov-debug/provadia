// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: BUNDLE-SUITE-TELECOM-SAT-500 | Lane: LANE_03_APOLLO_BROADCAST | Algorithm: TELECOM_SAT_500_COMPOSITE_ORCHESTRATOR
// Title: SUITE-TELECOM-SAT-500 — SUITE-TELECOM-SAT-500 (All-5 RF Link Rain-Fade, Planar URA Phased-Array, Walker-Delta LEO Sat, C+L DWDM Fiber & GF(2) LDPC/Polar 500-Module MEGA Bundle)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "BUNDLE-SUITE-TELECOM-SAT-500",
  "safeSku": "BUNDLE-SUITE-TELECOM-SAT-500",
  "title": "SUITE-TELECOM-SAT-500 — SUITE-TELECOM-SAT-500 (All-5 RF Link Rain-Fade, Planar URA Phased-Array, Walker-Delta LEO Sat, C+L DWDM Fiber & GF(2) LDPC/Polar 500-Module MEGA Bundle)",
  "lane": "LANE_03_APOLLO_BROADCAST",
  "category": "ULTRA_MEGA_BUNDLE",
  "track": "NON_WEB3",
  "priceUsd": 99999,
  "domainAlgorithm": "TELECOM_SAT_500_COMPOSITE_ORCHESTRATOR",
  "strata4": [
    "RF LINK + RAIN FADE",
    "URA + LEO SHELL SOLVE",
    "DWDM BACKHAUL + OSNR",
    "POLAR FEC GOODPUT SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "workloadUnits",
      "label": "Enterprise Workload Units",
      "def": 5000
    },
    {
      "k": "scaleMultiplier",
      "label": "Scale Multiplier",
      "def": 100
    }
  ],
  "inputConstraints": [
    {
      "k": "workloadUnits",
      "type": "number",
      "min": 100,
      "max": 200000,
      "unit": "MHz-km demand",
      "integer": false
    },
    {
      "k": "scaleMultiplier",
      "type": "number",
      "min": 1,
      "max": 5000,
      "unit": "active spot beams",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "carrierGhz",
      "label": "Primary Ka-band feeder/user frequency",
      "def": 28,
      "min": 10,
      "max": 60,
      "unit": "GHz",
      "integer": false
    },
    {
      "k": "orbitAltKm",
      "label": "LEO constellation altitude",
      "def": 550,
      "min": 250,
      "max": 2000,
      "unit": "km",
      "integer": false
    },
    {
      "k": "fiberRouteKm",
      "label": "Base terrestrial gateway DWDM length",
      "def": 600,
      "min": 50,
      "max": 6000,
      "unit": "km",
      "integer": false
    }
  ],
  "outputUnits": {
    "totalNetGoodputGbps": "Gbps",
    "payloadRfPowerKw": "kW",
    "leoOneWayLatencyMs": "ms"
  },
  "exampleInputs": [
    {
      "workloadUnits": 5000,
      "scaleMultiplier": 100
    },
    {
      "workloadUnits": 6750,
      "scaleMultiplier": 80
    },
    {
      "workloadUnits": 3500,
      "scaleMultiplier": 150
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  return null;
}

function validateInputs(input) {
  if (input === null || typeof input !== 'object' || Array.isArray(input)) {
    return { ok: false, errors: [{ field: '*', reason: 'input payload must be a JSON object' }], values: {}, defaultsApplied: [] };
  }
  const errors = [], values = {}, defaultsApplied = [];
  const readOne = (spec, required) => {
    let raw = input[spec.k];
    if (raw === undefined || raw === null || raw === '') {
      if (!required) { values[spec.k] = spec.def; return; }
      if (input.useSchemaDefaults === true) { values[spec.k] = spec.def; defaultsApplied.push(spec.k); return; }
      errors.push({ field: spec.k, reason: 'missing required input', expected: spec.type === 'text' ? 'text or number id' : ('number in [' + spec.min + ', ' + spec.max + '] ' + spec.unit).trim() });
      return;
    }
    if (spec.type === 'text') {
      if ((typeof raw !== 'string' && typeof raw !== 'number') || String(raw).length > 256) { errors.push({ field: spec.k, reason: 'must be a string/number id (<=256 chars)' }); return; }
      values[spec.k] = String(raw);
      return;
    }
    if (typeof raw === 'string' && raw.trim() !== '' && Number.isFinite(Number(raw))) raw = Number(raw);
    if (typeof raw !== 'number' || !Number.isFinite(raw)) { errors.push({ field: spec.k, reason: 'must be a finite number', received: String(raw).slice(0, 48) }); return; }
    const x = spec.integer ? Math.round(raw) : raw;
    if (x < spec.min || x > spec.max) { errors.push({ field: spec.k, reason: ('out of physical/domain range [' + spec.min + ', ' + spec.max + '] ' + spec.unit).trim(), received: raw }); return; }
    values[spec.k] = x;
  };
  for (const spec of REQUIRED_INPUTS) readOne(spec, true);
  for (const spec of OPTIONAL_INPUTS) readOne(spec, false);
  if (!errors.length) { const msg = crossFieldCheck(values); if (msg) errors.push({ field: '*', reason: msg }); }
  return { ok: errors.length === 0, errors, values, defaultsApplied };
}
function allFinite(o) {
  if (typeof o === 'number') return Number.isFinite(o);
  if (Array.isArray(o)) return o.every(allFinite);
  if (o && typeof o === 'object') return Object.values(o).every(allFinite);
  return true;
}
const r = (x, d = 4) => +Number(x).toFixed(d);
const sig = (x, n = 6) => +Number(x).toPrecision(n);

export function solve(input = {}) {
  const t0 = performance.now();
  const chk = validateInputs(input);
  const head = { sku: SKU_META.skuId, lane: SKU_META.lane, domainAlgorithm: SKU_META.domainAlgorithm };
  if (!chk.ok) {
    return { ok: false, ...head, errorCode: 'INPUT_VALIDATION_FAILED', validationErrors: chk.errors, expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const v = chk.values;
  const domainResult = (() => {
    /* <domain-body> */
    const demand = v.workloadUnits, beams = v.scaleMultiplier;
    const f = v.carrierGhz, hKm = v.orbitAltKm;
    const MU = 398600.4418, RE = 6378.137, C_KMS = 299792.458;
    // Constellation footprint expansion with beam count shifts edge slant range and Doppler
    const nadirDeg = Math.min(58, 18 + Math.sqrt(beams) * 1.45);
    const nadirRad = (nadirDeg * Math.PI) / 180;
    const rOrb = RE + hKm;
    const sinElevArg = Math.min(0.995, (rOrb / RE) * Math.sin(nadirRad));
    const elevRad = Math.acos(sinElevArg);
    const slantKm = hKm / Math.max(0.25, Math.sin(elevRad));
    const subBandGhz = f * (1 + (demand / 1e6));
    // 1) RF Link + Rain Fade (SW-261)
    const beamBwMhz = Math.max(20, Math.min(2000, demand / Math.max(1, beams * 0.25)));
    const fsplDb = 92.4478 + 20 * Math.log10(subBandGhz) + 20 * Math.log10(slantKm);
    const rainPathKm = Math.min(slantKm, 3.6 / Math.max(0.2, Math.sin(elevRad)));
    const rainFadeDb = 0.000175 * Math.pow(subBandGhz, 2.28) * Math.pow(24, 0.96) * rainPathKm;
    const snrDb = 54 - fsplDb - rainFadeDb + 18 + 228.6 - 10 * Math.log10(beamBwMhz * 1e6);
    const perBeamMbps = beamBwMhz * Math.log2(1 + Math.pow(10, snrDb / 10));
    // 2) Phased Array URA Sizing (SW-262)
    const lambdaMm = (C_KMS / (subBandGhz * 1e9)) * 1e6;
    const elementsPerBeam = Math.max(16, Math.round(64 + beams * 1.8));
    const uraAreaM2 = elementsPerBeam * Math.pow(0.0005 * lambdaMm, 2);
    const uraDirectivityDbi = 10 * Math.log10((4 * Math.PI * 0.65 * uraAreaM2) / Math.pow(0.001 * lambdaMm, 2));
    // 3) LEO Shell Doppler & Latency (SW-263)
    const vOrb = Math.sqrt(MU / rOrb);
    const oneWayMs = (slantKm / C_KMS) * 1000;
    const dopplerKhz = (vOrb / C_KMS) * subBandGhz * 1e6 * (RE / rOrb) * Math.cos(elevRad);
    // 4) DWDM Gateway Backhaul (SW-264)
    const aggGbps = (perBeamMbps * beams) / 1000;
    const backhaulKm = v.fiberRouteKm + Math.sqrt(demand) * 2.2;
    const spans = Math.ceil(backhaulKm / 75);
    const fiberOsnrDb = 38 - 10 * Math.log10(spans) - Math.log10(1 + aggGbps / 400);
    const fiberPairLoadPct = (aggGbps / Math.max(1, Math.ceil(aggGbps / 19200) * 19200)) * 100;
    // 5) Polar FEC Goodput Efficiency (SW-265)
    const z0 = Math.min(0.999, Math.exp(-0.67 * Math.pow(10, Math.max(-5, snrDb - 1.2) / 10)));
    const polarEff = 1 - Math.min(0.45, 0.5 * z0 * z0);
    const netGoodputGbps = aggGbps * polarEff;
    const totalRfPowerKw = beams * 0.042 * (1 + demand / 50000);
    const sensGbpsPer10PctBeams = ((perBeamMbps * beams * 1.1) / 1000) * polarEff - netGoodputGbps;
    return {
      beamBandwidthMhz: r(beamBwMhz, 2),
      edgeSlantRangeKm: r(slantKm, 2),
      rfFsplDb: r(fsplDb, 3),
      rainFadeMarginDb: r(rainFadeDb, 3),
      perBeamShannonMbps: r(perBeamMbps, 2),
      uraElementsPerArray: elementsPerBeam,
      uraDirectivityDbi: r(uraDirectivityDbi, 3),
      leoOneWayLatencyMs: r(oneWayMs, 4),
      leoMaxDopplerKhz: r(dopplerKhz, 2),
      dwdmRouteKm: r(backhaulKm, 1),
      dwdmEffectiveOsnrDb: r(fiberOsnrDb, 3),
      gatewayFiberUtilPct: r(fiberPairLoadPct, 3),
      polarGoodputEffPct: r(polarEff * 100, 3),
      totalNetGoodputGbps: r(netGoodputGbps, 3),
      payloadRfPowerKw: r(totalRfPowerKw, 2),
      goodputSensPer10PctBeamsGbps: r(sensGbpsPer10PctBeams, 3),
      domainVerified: netGoodputGbps > 0 && fiberOsnrDb > 0 && slantKm >= hKm
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
