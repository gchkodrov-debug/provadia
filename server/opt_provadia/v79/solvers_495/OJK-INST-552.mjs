// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-552 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: GEOHASH_UTM_KRUGER_PROJECTION_552
// Title: Software #552 — PROVADIA OneJobKitsPrecision Geohash Indexer v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-552",
  "safeSku": "OJK-INST-552",
  "title": "Software #552 — PROVADIA OneJobKitsPrecision Geohash Indexer v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 89,
  "domainAlgorithm": "GEOHASH_UTM_KRUGER_PROJECTION_552",
  "strata4": [
    "UTM ZONE SELECTION",
    "KRUGER SERIES EXPANSION",
    "SCALE & CONVERGENCE",
    "OJK-552 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "latDeg",
      "label": "Latitude (deg)",
      "def": 43.203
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
      "min": -80,
      "max": 84,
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
    "eastingM": "m",
    "northingM": "m",
    "meridionalArcM": "m",
    "gridDistortionPpm": "ppm",
    "meridianConvergenceDeg": "deg"
  },
  "exampleInputs": [
    {
      "latDeg": 43.203,
      "lonDeg": 27.445
    },
    {
      "latDeg": 58.3241,
      "lonDeg": 21.956
    },
    {
      "latDeg": 30.2421,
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
    const A = 6378137.0, F = 1 / 298.257223563, K0 = 0.9996;
    const E2 = F * (2 - F), EP2 = E2 / (1 - E2), RAD = Math.PI / 180;
    const project = (latDeg, lonDeg) => {
      const zone = Math.min(60, Math.max(1, Math.floor((lonDeg + 180) / 6) + 1));
      const lon0Deg = (zone - 1) * 6 - 180 + 3;
      const phi = latDeg * RAD, lam = (lonDeg - lon0Deg) * RAD;
      const sinP = Math.sin(phi), cosP = Math.cos(phi), tanP = Math.tan(phi);
      const N = A / Math.sqrt(1 - E2 * sinP * sinP);
      const T = tanP * tanP;
      const C = EP2 * cosP * cosP;
      const aa = cosP * lam;
      const e4 = E2 * E2, e6 = e4 * E2;
      const M = A * ((1 - E2 / 4 - (3 * e4) / 64 - (5 * e6) / 256) * phi
        - ((3 * E2) / 8 + (3 * e4) / 32 + (45 * e6) / 1024) * Math.sin(2 * phi)
        + ((15 * e4) / 256 + (45 * e6) / 1024) * Math.sin(4 * phi)
        - ((35 * e6) / 3072) * Math.sin(6 * phi));
      const easting = K0 * N * (aa + ((1 - T + C) * aa ** 3) / 6 + ((5 - 18 * T + T * T + 72 * C - 58 * EP2) * aa ** 5) / 120) + 500000;
      let northing = K0 * (M + N * tanP * ((aa * aa) / 2 + ((5 - T + 9 * C + 4 * C * C) * aa ** 4) / 24 + ((61 - 58 * T + T * T + 600 * C - 330 * EP2) * aa ** 6) / 720));
      if (latDeg < 0) northing += 10000000;
      const scaleK = K0 * (1 + ((1 + C) * aa * aa) / 2 + ((5 - 4 * T + 42 * C + 13 * C * C - 28 * EP2) * aa ** 4) / 24);
      const convDeg = Math.atan(tanP * Math.sin(lam)) / RAD;
      return { zone, lon0Deg, easting, northing, meridArcM: M, scaleK, convDeg, dMeridKm: (easting - 500000) / 1000 };
    };
    const p = project(v.latDeg, v.lonDeg);
    const pLon = project(v.latDeg, v.lonDeg + 0.01);
    const scalePpm = (p.scaleK - 1) * 1e6;
    return {
      utmZone: p.zone,
      centralMeridianDeg: p.lon0Deg,
      eastingM: r(p.easting, 3),
      northingM: r(p.northing, 3),
      meridionalArcM: r(p.meridArcM, 3),
      offsetFromMeridianKm: r(p.dMeridKm, 4),
      pointScaleFactor: r(p.scaleK, 7),
      gridDistortionPpm: r(scalePpm, 3),
      meridianConvergenceDeg: r(p.convDeg, 5),
      eastingSensMPerMilliDeg: r((pLon.easting - p.easting) / 10, 4),
      domainVerified: p.zone >= 1 && p.zone <= 60 && p.easting > 100000 && p.easting < 900000
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
