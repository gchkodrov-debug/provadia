// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-532 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: GEOHASH_BASE32_BIT_INTERLEAVE_532
// Title: Software #532 — PROVADIA OneJobKitsPrecision Geohash Indexer v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-532",
  "safeSku": "OJK-INST-532",
  "title": "Software #532 — PROVADIA OneJobKitsPrecision Geohash Indexer v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 169,
  "domainAlgorithm": "GEOHASH_BASE32_BIT_INTERLEAVE_532",
  "strata4": [
    "WGS84 COORDINATE CHECK",
    "BASE32 BIT INTERLEAVE",
    "CELL METRIC GEOMETRY",
    "OJK-532 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "latDeg",
      "label": "Latitude (deg)",
      "def": 43.183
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
    "cellHeightM": "m",
    "cellWidthM": "m",
    "cellDiagonalM": "m",
    "cellAreaM2": "m2",
    "quantizationErrorM": "m"
  },
  "exampleInputs": [
    {
      "latDeg": 43.183,
      "lonDeg": 27.445
    },
    {
      "latDeg": 58.2971,
      "lonDeg": 21.956
    },
    {
      "latDeg": 30.2281,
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
    const A = 6378137.0, F = 1 / 298.257223563, E2 = F * (2 - F);
    const encode = (lat, lon, prec) => {
      let latLo = -90, latHi = 90, lonLo = -180, lonHi = 180;
      let isEven = true, bit = 0, ch = 0, hash = '';
      let morton = 0n;
      while (hash.length < prec) {
        morton <<= 1n;
        if (isEven) {
          const mid = 0.5 * (lonLo + lonHi);
          if (lon >= mid) { ch |= 1 << (4 - bit); lonLo = mid; morton |= 1n; }
          else lonHi = mid;
        } else {
          const mid = 0.5 * (latLo + latHi);
          if (lat >= mid) { ch |= 1 << (4 - bit); latLo = mid; morton |= 1n; }
          else latHi = mid;
        }
        isEven = !isEven;
        if (++bit === 5) { hash += B32[ch]; bit = 0; ch = 0; }
      }
      return { hash, latLo, latHi, lonLo, lonHi, morton };
    };
    const enc = encode(v.latDeg, v.lonDeg, 10);
    const enc12 = encode(v.latDeg, v.lonDeg, 12);
    const cLat = 0.5 * (enc.latLo + enc.latHi);
    const cLon = 0.5 * (enc.lonLo + enc.lonHi);
    const rad = Math.PI / 180;
    const cellMetrics = (lat, dLat, dLon) => {
      const phi = lat * rad, s = Math.sin(phi);
      const w = Math.sqrt(1 - E2 * s * s);
      const M = (A * (1 - E2)) / (w * w * w);
      const N = A / w;
      const hM = M * dLat * rad;
      const wM = N * Math.cos(phi) * dLon * rad;
      return { hM, wM, diagM: Math.hypot(hM, wM), areaM2: hM * wM };
    };
    const dLat = enc.latHi - enc.latLo;
    const dLon = enc.lonHi - enc.lonLo;
    const gm = cellMetrics(cLat, dLat, dLon);
    const gmShift = cellMetrics(Math.max(-85, Math.min(85, cLat + 1)), dLat, dLon);
    const errLatM = (v.latDeg - cLat) * (gm.hM / dLat);
    const errLonM = (v.lonDeg - cLon) * (gm.wM / dLon);
    const quantErrM = Math.hypot(errLatM, errLonM);
    const m50 = enc.morton;
    return {
      geohash12: enc12.hash,
      geohash10: enc.hash,
      morton50Hex: '0x' + m50.toString(16).padStart(13, '0'),
      cellCenterLatDeg: r(cLat, 7),
      cellCenterLonDeg: r(cLon, 7),
      cellHeightM: r(gm.hM, 4),
      cellWidthM: r(gm.wM, 4),
      cellDiagonalM: r(gm.diagM, 4),
      cellAreaM2: r(gm.areaM2, 4),
      cellAspectRatio: r(gm.wM / Math.max(1e-9, gm.hM), 5),
      quantizationErrorM: r(quantErrM, 4),
      widthSensitivityMPerDegLat: r(gmShift.wM - gm.wM, 4),
      domainVerified: enc12.hash.length === 12 && quantErrM <= gm.diagM * 0.501 && gm.areaM2 > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
