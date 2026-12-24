// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-582 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: GEOHASH_SOMIGLIANA_GRAVITY_ECEF_582
// Title: Software #582 — PROVADIA OneJobKitsPrecision Geohash Indexer v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-582",
  "safeSku": "OJK-INST-582",
  "title": "Software #582 — PROVADIA OneJobKitsPrecision Geohash Indexer v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "GEOHASH_SOMIGLIANA_GRAVITY_ECEF_582",
  "strata4": [
    "SOMIGLIANA GRAVITY",
    "CORIOLIS & ROTATION",
    "LOCAL SOLAR & GEOID",
    "OJK-582 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "latDeg",
      "label": "Latitude (deg)",
      "def": 43.233
    },
    {
      "k": "lonDeg",
      "label": "Longitude (deg)",
      "def": 27.445
    }
  ],
  "inputConstraints": [
    {
      "k": "latDeg",
      "type": "number",
      "min": -85,
      "max": 85,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "lonDeg",
      "type": "number",
      "min": -180,
      "max": 180,
      "unit": "deg",
      "integer": false
    }
  ],
  "optionalInputs": [],
  "outputUnits": {
    "normalGravityMs2": "m/s2",
    "geocentricRadiusKm": "km",
    "surfaceRotationSpeedKmh": "km/h",
    "oneDegLongitudeKm": "km",
    "localMeanTimeOffsetH": "h"
  },
  "exampleInputs": [
    {
      "latDeg": 43.233,
      "lonDeg": 27.445
    },
    {
      "latDeg": 58.3646,
      "lonDeg": 21.956
    },
    {
      "latDeg": 30.2631,
      "lonDeg": 41.1675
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
    const A = 6378137.0, B = 6356752.314245, OMEGA_E = 7.292115e-5, RAD = Math.PI / 180;
    const G_EQ = 9.7803253359, K_SOM = 0.00193185265241, E2 = 0.00669437999014;
    const calcGrav = (latDeg) => {
      const phi = latDeg * RAD, s2 = Math.sin(phi) ** 2, c = Math.cos(phi);
      const gNorm = G_EQ * ((1 + K_SOM * s2) / Math.sqrt(1 - E2 * s2));
      const rEllip = Math.sqrt(((A * A * c) ** 2 + (B * B * Math.sin(phi)) ** 2) / ((A * c) ** 2 + (B * Math.sin(phi)) ** 2));
      const rotSpeedMs = OMEGA_E * rEllip * c;
      const centAccel = OMEGA_E * OMEGA_E * rEllip * c;
      const coriolis = 2 * OMEGA_E * Math.sin(phi);
      const betaRossby = (2 * OMEGA_E * c) / rEllip;
      return { gNorm, rEllipKm: rEllip / 1000, rotSpeedKmh: rotSpeedMs * 3.6, centAccel, coriolis, betaRossby };
    };
    const g = calcGrav(v.latDeg);
    const gShift = calcGrav(Math.min(85, v.latDeg + 1));
    const gravAnomMgal = (g.gNorm - G_EQ) * 1e5;
    const lstOffsetH = v.lonDeg / 15;
    const pendulumPeriodH = Math.abs(Math.sin(v.latDeg * RAD)) > 1e-4 ? 23.93447 / Math.abs(Math.sin(v.latDeg * RAD)) : 9999;
    const scaleFactorLon = Math.cos(v.latDeg * RAD) * (1 / Math.sqrt(1 - E2 * Math.sin(v.latDeg * RAD) ** 2));
    const lonDegKm = (Math.PI / 180) * (A / 1000) * scaleFactorLon;
    const utcMeridianIdx = (v.lonDeg + 180) / 15;
    return {
      normalGravityMs2: r(g.gNorm, 6),
      equatorialDeltaMgal: r(gravAnomMgal, 3),
      geocentricRadiusKm: r(g.rEllipKm, 4),
      surfaceRotationSpeedKmh: r(g.rotSpeedKmh, 2),
      centrifugalAccelMs2: r(g.centAccel, 6),
      coriolisParameterPerS: sig(g.coriolis, 6),
      rossbyBetaPerMS: sig(g.betaRossby, 5),
      foucaultPendulumPeriodH: r(Math.min(999, pendulumPeriodH), 3),
      oneDegLongitudeKm: r(lonDegKm, 4),
      localMeanTimeOffsetH: r(lstOffsetH, 4),
      siderealZoneIndex: r(utcMeridianIdx, 4),
      gravitySensMgalPerDegLat: r((gShift.gNorm - g.gNorm) * 1e5, 3),
      domainVerified: g.gNorm > 9.77 && g.gNorm < 9.84 && g.rEllipKm > 6356 && g.rEllipKm < 6379
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
