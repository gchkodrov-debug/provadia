// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SP-16 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: PMREM_CUBEMAP_MIP_CONVOLUTION
// Title: SP-16 — Spatial 3D, PBR & Horology Blade #16
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SP-16",
  "safeSku": "SP-16",
  "title": "SP-16 — Spatial 3D, PBR & Horology Blade #16",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "SPATIAL_3D_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "PMREM_CUBEMAP_MIP_CONVOLUTION",
  "strata4": [
    "6-FACE MIP PYRAMID",
    "GGX BAKE RAY COUNT",
    "SOLID-ANGLE DISTORTION",
    "ATLAS PACK & BW TIME"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "faceResPx",
      "label": "Cubemap Face Size (px)",
      "def": 256
    },
    {
      "k": "bytesPerPixel",
      "label": "RGBM/Half-Float BPP",
      "def": 8
    }
  ],
  "inputConstraints": [
    {
      "k": "faceResPx",
      "type": "number",
      "min": 32,
      "max": 2048,
      "unit": "px",
      "integer": true
    },
    {
      "k": "bytesPerPixel",
      "type": "number",
      "min": 2,
      "max": 32,
      "unit": "B/px",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "samplesPerTexel",
      "label": "GGX convolution samples",
      "def": 64,
      "min": 8,
      "max": 1024,
      "unit": "samples",
      "integer": true
    },
    {
      "k": "gpuBandwidthGbs",
      "label": "GPU VRAM bandwidth",
      "def": 320,
      "min": 20,
      "max": 2000,
      "unit": "GB/s",
      "integer": false
    }
  ],
  "outputUnits": {
    "pmremVramMb": "MB",
    "centerTexelAngleDeg": "deg",
    "atlasPackEfficiencyPct": "%",
    "fullCubeStreamMs": "ms"
  },
  "exampleInputs": [
    {
      "faceResPx": 256,
      "bytesPerPixel": 8
    },
    {
      "faceResPx": 346,
      "bytesPerPixel": 6
    },
    {
      "faceResPx": 179,
      "bytesPerPixel": 12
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
    const evalPmrem = (f, bpp) => {
      const levels = Math.floor(Math.log2(f)) + 1;
      let totalTexels = 0, bakeRays = 0, dim = f;
      for (let l = 0; l < levels; l++) {
        const lvlTexels = 6 * dim * dim;
        totalTexels += lvlTexels;
        const lvlSamples = l === 0 ? 1 : Math.round(v.samplesPerTexel * (0.5 + 0.5 * (l / Math.max(1, levels - 1))));
        bakeRays += lvlTexels * lvlSamples;
        dim = Math.max(1, Math.floor(dim / 2));
      }
      const baseTexels = 6 * f * f;
      const vramMb = (totalTexels * bpp) / (1024 * 1024);
      const tailOverheadPct = ((totalTexels - baseTexels) / baseTexels) * 100;
      const centerTexelDeg = 2 * Math.atan(1 / f) * 180 / Math.PI;
      const uEdge = (f - 1) / f;
      const cornerSolidRatio = Math.pow(1 + 2 * uEdge * uEdge, -1.5);
      const readMs = (vramMb / 1024 / v.gpuBandwidthGbs) * 1000;
      return { levels, totalTexels, bakeRays, vramMb, tailOverheadPct, centerTexelDeg, cornerSolidRatio, readMs };
    };
    const m = evalPmrem(v.faceResPx, v.bytesPerPixel);
    const mNext = evalPmrem(Math.min(2048, v.faceResPx + 32), v.bytesPerPixel);
    const dMbPer32Px = mNext.vramMb - m.vramMb;
    const atlasW = 3 * v.faceResPx, atlasH = 4 * v.faceResPx;
    const atlasEfficiencyPct = (m.totalTexels / (atlasW * atlasH)) * 100;
    return {
      fullMipLevels: m.levels,
      continuousRoughnessOctaves: r(Math.log2(v.faceResPx), 4),
      totalCubemapTexelsM: r(m.totalTexels / 1e6, 4),
      pmremVramMb: r(m.vramMb, 3),
      mipTailOverheadPct: r(m.tailOverheadPct, 2),
      bakeConvolutionRaysM: r(m.bakeRays / 1e6, 2),
      centerTexelAngleDeg: r(m.centerTexelDeg, 4),
      cornerSolidAngleRatio: r(m.cornerSolidRatio, 5),
      atlasPackEfficiencyPct: r(atlasEfficiencyPct, 2),
      fullCubeStreamMs: sig(m.readMs, 4),
      dVramMbPer32Px: r(dMbPer32Px, 3),
      domainVerified: m.vramMb > 0 && m.cornerSolidRatio > 0 && m.cornerSolidRatio < 1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
