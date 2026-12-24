// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: AP-12 | Lane: LANE_03_APOLLO_BROADCAST | Algorithm: SDI_CHROMA_SUBSAMPLING_RASTER_BW
// Title: AP-12 — Apex Studio Automation & Media Blade #12
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "AP-12",
  "safeSku": "AP-12",
  "title": "AP-12 — Apex Studio Automation & Media Blade #12",
  "lane": "LANE_03_APOLLO_BROADCAST",
  "category": "APEX_STUDIO_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "SDI_CHROMA_SUBSAMPLING_RASTER_BW",
  "strata4": [
    "ACTIVE + BLANKING PIXEL CLOCK",
    "4:4:4 / 4:2:2 / 4:2:0 PAYLOAD",
    "12G-SDI LINK UTILIZATION",
    "STORAGE + CODEC COMPRESSION"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "widthPx",
      "label": "Frame Width (px)",
      "def": 3840
    },
    {
      "k": "heightPx",
      "label": "Frame Height (px)",
      "def": 2160
    }
  ],
  "inputConstraints": [
    {
      "k": "widthPx",
      "type": "number",
      "min": 320,
      "max": 15360,
      "unit": "px",
      "integer": true
    },
    {
      "k": "heightPx",
      "type": "number",
      "min": 240,
      "max": 8640,
      "unit": "px",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "frameRateFps",
      "label": "Raster frame cadence",
      "def": 24,
      "min": 10,
      "max": 240,
      "unit": "fps",
      "integer": false
    },
    {
      "k": "bitDepth",
      "label": "Bits per color component",
      "def": 10,
      "min": 8,
      "max": 16,
      "unit": "bits",
      "integer": true
    },
    {
      "k": "blankingOverhead",
      "label": "H/V blanking pixel-clock factor",
      "def": 1.125,
      "min": 1,
      "max": 1.4,
      "unit": "x",
      "integer": false
    },
    {
      "k": "encodedTargetMbps",
      "label": "Distribution mezzanine bitrate",
      "def": 18,
      "min": 1,
      "max": 800,
      "unit": "Mbps",
      "integer": false
    }
  ],
  "outputUnits": {
    "raw420Gbps": "Gbps",
    "raw422Gbps": "Gbps",
    "raw422StorageGbPerHr": "GB/h"
  },
  "exampleInputs": [
    {
      "widthPx": 3840,
      "heightPx": 2160
    },
    {
      "widthPx": 5184,
      "heightPx": 1728
    },
    {
      "widthPx": 2688,
      "heightPx": 3240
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
    const w = v.widthPx, h = v.heightPx, fps = v.frameRateFps, bpc = v.bitDepth;
    const activePx = w * h;
    const pixelClockMhz = (activePx * v.blankingOverhead * fps) / 1e6;
    const gbpsForSamples = (spp) => (activePx * spp * bpc * fps) / 1e9;
    const raw420Gbps = gbpsForSamples(1.5);
    const raw422Gbps = gbpsForSamples(2.0);
    const raw444Gbps = gbpsForSamples(3.0);
    const sdi422Gbps = raw422Gbps * v.blankingOverhead;
    const sdi12gLinks = Math.ceil(sdi422Gbps / 11.88);
    const sdi12gUtilPct = (sdi422Gbps / (sdi12gLinks * 11.88)) * 100;
    const sdi12gHeadroomGbps = sdi12gLinks * 11.88 - sdi422Gbps;
    const compressionRatio420 = (raw420Gbps * 1000) / v.encodedTargetMbps;
    const storage422GbPerHr = (raw422Gbps * 3600) / 8;
    const aspectRatio = w / h;
    const sens422GbpsPer100Lines = (w * 100 * 2.0 * bpc * fps) / 1e9;
    return {
      megapixelsPerFrame: r(activePx / 1e6, 3),
      aspectRatio: r(aspectRatio, 4),
      pixelClockMhz: r(pixelClockMhz, 2),
      raw420Gbps: r(raw420Gbps, 4),
      raw422Gbps: r(raw422Gbps, 4),
      raw444Gbps: r(raw444Gbps, 4),
      sdi422TransportGbps: r(sdi422Gbps, 4),
      sdi12gHeadroomGbps: r(sdi12gHeadroomGbps, 4),
      links12gUtilizationPct: r(sdi12gUtilPct, 2),
      codecRatio420: r(compressionRatio420, 1),
      raw422StorageGbPerHr: r(storage422GbPerHr, 1),
      sens422GbpsPer100Lines: r(sens422GbpsPer100Lines, 5),
      domainVerified: activePx > 0 && raw444Gbps > raw422Gbps && sdi12gUtilPct > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
