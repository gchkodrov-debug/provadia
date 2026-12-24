// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-263 | Lane: LANE_03_APOLLO_BROADCAST | Algorithm: WALKER_DELTA_LEO_VISIBILITY_DOPPLER
// Title: #263 (SUITE-TELECOM-LEO-SAT-100) — SUITE-TELECOM-LEO-SAT-100 ($100M-$1B Walker-Delta LEO Constellation Visibility Cone, Slant Range, S/Ka Doppler & OISL Latency)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-263",
  "safeSku": "SW-263",
  "title": "#263 (SUITE-TELECOM-LEO-SAT-100) — SUITE-TELECOM-LEO-SAT-100 ($100M-$1B Walker-Delta LEO Constellation Visibility Cone, Slant Range, S/Ka Doppler & OISL Latency)",
  "lane": "LANE_03_APOLLO_BROADCAST",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 19999,
  "domainAlgorithm": "WALKER_DELTA_LEO_VISIBILITY_DOPPLER",
  "strata4": [
    "KEPLERIAN SHELL VELOCITY",
    "VISIBILITY CONE + SLANT RANGE",
    "MAX KA-BAND DOPPLER + RATE",
    "OISL CHORD + LATENCY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "freqGhz",
      "label": "Carrier Freq (GHz)",
      "def": 21
    },
    {
      "k": "distanceKm",
      "label": "Slant Link Range (km)",
      "def": 550
    }
  ],
  "inputConstraints": [
    {
      "k": "freqGhz",
      "type": "number",
      "min": 1,
      "max": 100,
      "unit": "GHz",
      "integer": false
    },
    {
      "k": "distanceKm",
      "type": "number",
      "min": 160,
      "max": 2000,
      "unit": "km altitude",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "minElevDeg",
      "label": "Minimum ground terminal elevation",
      "def": 25,
      "min": 5,
      "max": 75,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "satsPerPlane",
      "label": "Satellites per orbital plane",
      "def": 22,
      "min": 4,
      "max": 72,
      "unit": "sats",
      "integer": true
    },
    {
      "k": "orbitalPlanes",
      "label": "Walker-Delta orbital planes",
      "def": 12,
      "min": 2,
      "max": 72,
      "unit": "planes",
      "integer": true
    }
  ],
  "outputUnits": {
    "orbitalVelocityKmS": "km/s",
    "maxDopplerShiftKhz": "kHz",
    "zenithOneWayLatencyMs": "ms"
  },
  "exampleInputs": [
    {
      "freqGhz": 21,
      "distanceKm": 550
    },
    {
      "freqGhz": 28.35,
      "distanceKm": 440
    },
    {
      "freqGhz": 14.7,
      "distanceKm": 825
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
    const MU = 398600.4418, RE = 6378.137, C_KMS = 299792.458;
    const fGhz = v.freqGhz, hKm = v.distanceKm;
    const rOrb = RE + hKm;
    const vOrbKmS = Math.sqrt(MU / rOrb);
    const periodMin = (2 * Math.PI * Math.sqrt(Math.pow(rOrb, 3) / MU)) / 60;
    const elRad = (v.minElevDeg * Math.PI) / 180;
    const rhoRatio = RE / rOrb;
    const nadirRad = Math.asin(rhoRatio * Math.cos(elRad));
    const centralAngleRad = (Math.PI / 2) - elRad - nadirRad;
    const slantMaxKm = RE * (Math.sin(centralAngleRad) / Math.max(1e-6, Math.sin(nadirRad)));
    const coverageCapKm2 = 2 * Math.PI * RE * RE * (1 - Math.cos(centralAngleRad));
    const totalEarthKm2 = 4 * Math.PI * RE * RE;
    const minShellSats = Math.ceil((totalEarthKm2 / coverageCapKm2) * 1.45);
    const maxDopplerKhz = ((vOrbKmS / C_KMS) * (fGhz * 1e6)) * rhoRatio * Math.cos(elRad);
    const zenithDopplerRateHzS = ((vOrbKmS * vOrbKmS) / (hKm * C_KMS)) * (fGhz * 1e9);
    const zenithLatencyMs = (hKm / C_KMS) * 1000;
    const horizonLatencyMs = (slantMaxKm / C_KMS) * 1000;
    const oislChordKm = 2 * rOrb * Math.sin(Math.PI / v.satsPerPlane);
    const visibilityArcMin = (2 * centralAngleRad / (2 * Math.PI)) * periodMin;
    return {
      orbitalVelocityKmS: r(vOrbKmS, 4),
      orbitalPeriodMin: r(periodMin, 2),
      halfCentralAngleDeg: r((centralAngleRad * 180) / Math.PI, 3),
      horizonSlantRangeKm: r(slantMaxKm, 2),
      singleSatFootprintKm2: r(coverageCapKm2, 0),
      minConstellationSats: minShellSats,
      maxPassDurationMin: r(visibilityArcMin, 2),
      maxDopplerShiftKhz: r(maxDopplerKhz, 2),
      zenithDopplerRateHzPerS: r(zenithDopplerRateHzS, 1),
      zenithOneWayLatencyMs: r(zenithLatencyMs, 4),
      horizonOneWayLatencyMs: r(horizonLatencyMs, 4),
      oislIntraPlaneChordKm: r(oislChordKm, 2),
      oislHopLatencyMs: r((oislChordKm / C_KMS) * 1000, 4),
      domainVerified: slantMaxKm > hKm && maxDopplerKhz > 0 && visibilityArcMin > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
