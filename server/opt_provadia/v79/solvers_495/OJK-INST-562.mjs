// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-562 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: GEOHASH_WGS84_VINCENTY_GEODESIC_562
// Title: Software #562 — PROVADIA OneJobKitsPrecision Geohash Indexer v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-562",
  "safeSku": "OJK-INST-562",
  "title": "Software #562 — PROVADIA OneJobKitsPrecision Geohash Indexer v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 129,
  "domainAlgorithm": "GEOHASH_WGS84_VINCENTY_GEODESIC_562",
  "strata4": [
    "WGS84 ELLIPSOID RADII",
    "ECEF CARTESIAN TRANSFORM",
    "VINCENTY INVERSE SOLVE",
    "OJK-562 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "latDeg",
      "label": "Latitude (deg)",
      "def": 43.213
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
  "optionalInputs": [
    {
      "k": "anchorLatDeg",
      "label": "Anchor station latitude",
      "def": 42.6977,
      "min": -85,
      "max": 85,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "anchorLonDeg",
      "label": "Anchor station longitude",
      "def": 23.3219,
      "min": -180,
      "max": 180,
      "unit": "deg",
      "integer": false
    }
  ],
  "outputUnits": {
    "geodesicDistanceKm": "km",
    "forwardAzimuthDeg": "deg",
    "ellipsoidVsSphereDeltaM": "m",
    "ecefXKm": "km",
    "ecefYKm": "km",
    "ecefZKm": "km"
  },
  "exampleInputs": [
    {
      "latDeg": 43.213,
      "lonDeg": 27.445
    },
    {
      "latDeg": 58.3376,
      "lonDeg": 21.956
    },
    {
      "latDeg": 30.2491,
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
    const A = 6378137.0, F = 1 / 298.257223563, B = A * (1 - F), E2 = F * (2 - F), RAD = Math.PI / 180;
    const phi = v.latDeg * RAD, lam = v.lonDeg * RAD;
    const sinP = Math.sin(phi), cosP = Math.cos(phi);
    const N = A / Math.sqrt(1 - E2 * sinP * sinP);
    const M = (A * (1 - E2)) / Math.pow(1 - E2 * sinP * sinP, 1.5);
    const xKm = (N * cosP * Math.cos(lam)) / 1000;
    const yKm = (N * cosP * Math.sin(lam)) / 1000;
    const zKm = (N * (1 - E2) * sinP) / 1000;
    const geocentricLatDeg = Math.atan((1 - E2) * Math.tan(phi)) / RAD;
    const U1 = Math.atan((1 - F) * Math.tan(v.anchorLatDeg * RAD));
    const U2 = Math.atan((1 - F) * Math.tan(phi));
    const L = (v.lonDeg - v.anchorLonDeg) * RAD;
    let dl = L, sinSig = 0, cosSig = 0, sig = 0, sinAlpha = 0, cos2Alpha = 1, cos2SigM = 0;
    for (let i = 0; i < 60; i++) {
      const sinDl = Math.sin(dl), cosDl = Math.cos(dl);
      sinSig = Math.hypot(Math.cos(U2) * sinDl, Math.cos(U1) * Math.sin(U2) - Math.sin(U1) * Math.cos(U2) * cosDl);
      if (sinSig < 1e-12) break;
      cosSig = Math.sin(U1) * Math.sin(U2) + Math.cos(U1) * Math.cos(U2) * cosDl;
      sig = Math.atan2(sinSig, cosSig);
      sinAlpha = (Math.cos(U1) * Math.cos(U2) * sinDl) / sinSig;
      cos2Alpha = 1 - sinAlpha * sinAlpha;
      cos2SigM = cos2Alpha > 1e-12 ? cosSig - (2 * Math.sin(U1) * Math.sin(U2)) / cos2Alpha : 0;
      const C = (F / 16) * cos2Alpha * (4 + F * (4 - 3 * cos2Alpha));
      const dlNext = L + (1 - C) * F * sinAlpha * (sig + C * sinSig * (cos2SigM + C * cosSig * (-1 + 2 * cos2SigM * cos2SigM)));
      if (Math.abs(dlNext - dl) < 1e-12) { dl = dlNext; break; }
      dl = dlNext;
    }
    const uSq = cos2Alpha * ((A * A - B * B) / (B * B));
    const AA = 1 + (uSq / 16384) * (4096 + uSq * (-768 + uSq * (320 - 175 * uSq)));
    const BB = (uSq / 1024) * (256 + uSq * (-128 + uSq * (74 - 47 * uSq)));
    const dSig = BB * sinSig * (cos2SigM + (BB / 4) * (cosSig * (-1 + 2 * cos2SigM * cos2SigM) - (BB / 6) * cos2SigM * (-3 + 4 * sinSig * sinSig) * (-3 + 4 * cos2SigM * cos2SigM)));
    const distM = B * AA * (sig - dSig);
    const fwdAzDeg = ((Math.atan2(Math.cos(U2) * Math.sin(dl), Math.cos(U1) * Math.sin(U2) - Math.sin(U1) * Math.cos(U2) * Math.cos(dl)) / RAD) + 360) % 360;
    const dp = (v.latDeg - v.anchorLatDeg) * RAD, dlon = (v.lonDeg - v.anchorLonDeg) * RAD;
    const hav = 2 * 6371008.8 * Math.asin(Math.min(1, Math.sqrt(Math.sin(dp / 2) ** 2 + Math.cos(v.anchorLatDeg * RAD) * cosP * Math.sin(dlon / 2) ** 2)));
    return {
      geodesicDistanceKm: r(distM / 1000, 4),
      forwardAzimuthDeg: r(fwdAzDeg, 4),
      ellipsoidVsSphereDeltaM: r(distM - hav, 3),
      ecefXKm: r(xKm, 4),
      ecefYKm: r(yKm, 4),
      ecefZKm: r(zKm, 4),
      geocentricLatDeg: r(geocentricLatDeg, 6),
      primeVerticalRadiusKm: r(N / 1000, 4),
      meridionalRadiusKm: r(M / 1000, 4),
      domainVerified: distM >= 0 && Math.abs(Math.hypot(xKm, yKm, zKm) - 6371) < 25
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
