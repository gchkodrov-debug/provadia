// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-542 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: GEOHASH_NEIGHBOR_RING_COVER_542
// Title: Software #542 — PROVADIA OneJobKitsPrecision Geohash Indexer v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-542",
  "safeSku": "OJK-INST-542",
  "title": "Software #542 — PROVADIA OneJobKitsPrecision Geohash Indexer v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "GEOHASH_NEIGHBOR_RING_COVER_542",
  "strata4": [
    "CENTER CELL ENCODE",
    "8-DIRECTION ADJACENCY",
    "HAVERSINE DISTANCES",
    "OJK-542 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "latDeg",
      "label": "Latitude (deg)",
      "def": 43.193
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
      "k": "precision",
      "label": "Geohash character precision",
      "def": 7,
      "min": 4,
      "max": 9,
      "unit": "chars",
      "integer": true
    }
  ],
  "outputUnits": {
    "meanNeighborDistanceM": "m",
    "minDistanceToBoundaryM": "m",
    "cellPerimeterM": "m",
    "ringCoverageAreaKm2": "km2"
  },
  "exampleInputs": [
    {
      "latDeg": 43.193,
      "lonDeg": 27.445
    },
    {
      "latDeg": 58.3105,
      "lonDeg": 21.956
    },
    {
      "latDeg": 30.2351,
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
    const B32 = '0123456789bcdefghjkmnpqrstuvwxyz';
    const R_EARTH = 6371008.8;
    const RAD = Math.PI / 180;
    const encode = (lat, lon, prec) => {
      const wrapLon = ((((lon + 180) % 360) + 360) % 360) - 180;
      const clampLat = Math.max(-89.99999, Math.min(89.99999, lat));
      let loLat = -90, hiLat = 90, loLon = -180, hiLon = 180, even = true, bit = 0, idx = 0, s = '';
      while (s.length < prec) {
        if (even) { const m = 0.5 * (loLon + hiLon); if (wrapLon >= m) { idx |= 1 << (4 - bit); loLon = m; } else hiLon = m; }
        else { const m = 0.5 * (loLat + hiLat); if (clampLat >= m) { idx |= 1 << (4 - bit); loLat = m; } else hiLat = m; }
        even = !even;
        if (++bit === 5) { s += B32[idx]; bit = 0; idx = 0; }
      }
      return { hash: s, loLat, hiLat, loLon, hiLon, cLat: 0.5 * (loLat + hiLat), cLon: 0.5 * (loLon + hiLon) };
    };
    const haversineM = (aLat, aLon, bLat, bLon) => {
      const dp = (bLat - aLat) * RAD, dl = (bLon - aLon) * RAD;
      const h = Math.sin(dp / 2) ** 2 + Math.cos(aLat * RAD) * Math.cos(bLat * RAD) * Math.sin(dl / 2) ** 2;
      return 2 * R_EARTH * Math.asin(Math.min(1, Math.sqrt(h)));
    };
    const center = encode(v.latDeg, v.lonDeg, v.precision);
    const dLat = center.hiLat - center.loLat;
    const dLon = center.hiLon - center.loLon;
    const dirs = [['n', 1, 0], ['ne', 1, 1], ['e', 0, 1], ['se', -1, 1], ['s', -1, 0], ['sw', -1, -1], ['w', 0, -1], ['nw', 1, -1]];
    const neighbors = {};
    const dists = [];
    for (const [k, sy, sx] of dirs) {
      const nc = encode(center.cLat + sy * dLat, center.cLon + sx * dLon, v.precision);
      neighbors[k] = nc.hash;
      dists.push(haversineM(v.latDeg, v.lonDeg, nc.cLat, nc.cLon));
    }
    const edgeN = haversineM(v.latDeg, v.lonDeg, center.hiLat, v.lonDeg);
    const edgeS = haversineM(v.latDeg, v.lonDeg, center.loLat, v.lonDeg);
    const edgeE = haversineM(v.latDeg, v.lonDeg, v.latDeg, center.hiLon);
    const edgeW = haversineM(v.latDeg, v.lonDeg, v.latDeg, center.loLon);
    const minEdgeM = Math.min(edgeN, edgeS, edgeE, edgeW);
    const widthM = haversineM(center.cLat, center.loLon, center.cLat, center.hiLon);
    const heightM = haversineM(center.loLat, center.cLon, center.hiLat, center.cLon);
    const patchAreaKm2 = (widthM * heightM * 9) / 1e6;
    const meanDist = dists.reduce((a, b) => a + b, 0) / dists.length;
    const spreadDist = Math.max(...dists) - Math.min(...dists);
    return {
      centerGeohash: center.hash,
      neighborRing: neighbors,
      meanNeighborDistanceM: r(meanDist, 2),
      maxNeighborDistanceM: r(Math.max(...dists), 2),
      minNeighborDistanceM: r(Math.min(...dists), 2),
      neighborDistanceSpreadM: r(spreadDist, 2),
      minDistanceToBoundaryM: r(minEdgeM, 2),
      cellPerimeterM: r(2 * (widthM + heightM), 2),
      ringCoverageAreaKm2: r(patchAreaKm2, 4),
      eastWestHeightRatio: r(widthM / Math.max(1e-9, heightM), 5),
      domainVerified: Object.keys(neighbors).length === 8 && patchAreaKm2 > 0 && minEdgeM >= 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
