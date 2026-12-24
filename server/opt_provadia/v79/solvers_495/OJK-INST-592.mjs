// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-592 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: GEOHASH_WEB_MERCATOR_TILE_592
// Title: Software #592 — PROVADIA OneJobKitsPrecision Geohash Indexer v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-592",
  "safeSku": "OJK-INST-592",
  "title": "Software #592 — PROVADIA OneJobKitsPrecision Geohash Indexer v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 89,
  "domainAlgorithm": "GEOHASH_WEB_MERCATOR_TILE_592",
  "strata4": [
    "EPSG:3857 PROJECTION",
    "XYZ TILE PYRAMID",
    "QUADKEY BASE-4 ENCODE",
    "OJK-592 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "latDeg",
      "label": "Latitude (deg)",
      "def": 43.243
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
      "k": "zoomLevel",
      "label": "Web Mercator zoom level",
      "def": 12,
      "min": 1,
      "max": 20,
      "unit": "zoom",
      "integer": true
    }
  ],
  "outputUnits": {
    "mercatorXM": "m",
    "mercatorYM": "m",
    "groundSampleDistMPerPx": "m/px",
    "tileGroundAreaKm2": "km2"
  },
  "exampleInputs": [
    {
      "latDeg": 43.243,
      "lonDeg": 27.445
    },
    {
      "latDeg": 58.3781,
      "lonDeg": 21.956
    },
    {
      "latDeg": 30.2701,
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
    const R_MERC = 6378137.0;
    const RAD = Math.PI / 180;
    const z = v.zoomLevel;
    const nTiles = Math.pow(2, z);
    const phi = v.latDeg * RAD;
    const mercXM = R_MERC * (v.lonDeg * RAD);
    const mercYM = R_MERC * Math.log(Math.tan(Math.PI / 4 + phi / 2));
    const worldSizePx = nTiles * 256;
    const pxFloat = ((v.lonDeg + 180) / 360) * worldSizePx;
    const sinP = Math.sin(phi);
    const pyFloat = (0.5 - Math.log((1 + sinP) / (1 - sinP)) / (4 * Math.PI)) * worldSizePx;
    const tileX = Math.max(0, Math.min(nTiles - 1, Math.floor(pxFloat / 256)));
    const tileY = Math.max(0, Math.min(nTiles - 1, Math.floor(pyFloat / 256)));
    const subPxX = Math.floor(pxFloat - tileX * 256);
    const subPxY = Math.floor(pyFloat - tileY * 256);
    let quadkey = '';
    for (let i = z; i > 0; i--) {
      let digit = 0;
      const mask = 1 << (i - 1);
      if ((tileX & mask) !== 0) digit += 1;
      if ((tileY & mask) !== 0) digit += 2;
      quadkey += String(digit);
    }
    const gsdMPerPx = (Math.cos(phi) * 2 * Math.PI * R_MERC) / worldSizePx;
    const tileWidthKm = (gsdMPerPx * 256) / 1000;
    const secDistortion = 1 / Math.cos(phi);
    const areaDistortion = secDistortion * secDistortion;
    const distToCenterM = Math.hypot(subPxX - 128, subPxY - 128) * gsdMPerPx;
    const gsdShift = (Math.cos((v.latDeg + 1) * RAD) * 2 * Math.PI * R_MERC) / worldSizePx;
    return {
      mercatorXM: r(mercXM, 2),
      mercatorYM: r(mercYM, 2),
      tileX,
      tileY,
      subTilePixelX: subPxX,
      subTilePixelY: subPxY,
      quadkeyBase4: quadkey,
      groundSampleDistMPerPx: r(gsdMPerPx, 4),
      tileGroundWidthKm: r(tileWidthKm, 4),
      tileGroundAreaKm2: r(tileWidthKm * tileWidthKm, 4),
      conformalScaleSecLat: r(secDistortion, 5),
      areaDistortionFactor: r(areaDistortion, 5),
      offsetFromTileCenterM: r(distToCenterM, 2),
      gsdSensMPerPxDegLat: r(gsdShift - gsdMPerPx, 5),
      domainVerified: tileX >= 0 && tileY >= 0 && quadkey.length === z && gsdMPerPx > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
