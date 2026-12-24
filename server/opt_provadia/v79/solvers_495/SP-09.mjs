// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SP-09 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: TEXEL_DENSITY_MIP_PYRAMID_ANISO
// Title: SP-09 — Spatial 3D, PBR & Horology Blade #09
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SP-09",
  "safeSku": "SP-09",
  "title": "SP-09 — Spatial 3D, PBR & Horology Blade #09",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "SPATIAL_3D_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "TEXEL_DENSITY_MIP_PYRAMID_ANISO",
  "strata4": [
    "UV PACKING DENSITY",
    "EXACT MIPMAP PYRAMID",
    "ANISO FOOTPRINT LOD",
    "VRAM COMPRESSION RATIO"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "texturePx",
      "label": "Texture Resolution (px)",
      "def": 2048
    },
    {
      "k": "surfaceM",
      "label": "Physical Width (m)",
      "def": 4
    }
  ],
  "inputConstraints": [
    {
      "k": "texturePx",
      "type": "number",
      "min": 64,
      "max": 16384,
      "unit": "px",
      "integer": true
    },
    {
      "k": "surfaceM",
      "type": "number",
      "min": 0.05,
      "max": 200,
      "unit": "m",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "bytesPerTexel",
      "label": "Uncompressed bytes per texel",
      "def": 4,
      "min": 0.5,
      "max": 16,
      "unit": "B/tx",
      "integer": false
    },
    {
      "k": "anisoLevel",
      "label": "Anisotropic filtering tap limit",
      "def": 8,
      "min": 1,
      "max": 16,
      "unit": "x",
      "integer": true
    },
    {
      "k": "uvCoveragePct",
      "label": "UV atlas fill efficiency",
      "def": 78,
      "min": 10,
      "max": 100,
      "unit": "%",
      "integer": false
    },
    {
      "k": "targetTexelsPerM",
      "label": "Target texel density",
      "def": 512,
      "min": 32,
      "max": 4096,
      "unit": "tx/m",
      "integer": false
    },
    {
      "k": "viewDistanceM",
      "label": "Nominal viewer distance",
      "def": 6,
      "min": 0.5,
      "max": 100,
      "unit": "m",
      "integer": false
    }
  ],
  "outputUnits": {
    "rawTexelsPerM": "tx/m",
    "effectiveTexelsPerM": "tx/m",
    "texelPitchMm": "mm",
    "uncompressedVramMb": "MB",
    "bc7CompressedVramMb": "MB"
  },
  "exampleInputs": [
    {
      "texturePx": 2048,
      "surfaceM": 4
    },
    {
      "texturePx": 2765,
      "surfaceM": 3.2
    },
    {
      "texturePx": 1434,
      "surfaceM": 6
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
    const evalMip = (px, surfM) => {
      const linearFill = Math.sqrt(v.uvCoveragePct / 100);
      const rawTexelsPerM = px / surfM;
      const effTexelsPerM = (px * linearFill) / surfM;
      let w = px, totalTexels = 0, levels = 0;
      while (w >= 1) {
        totalTexels += w * w;
        levels++;
        if (w === 1) break;
        w = Math.max(1, Math.floor(w / 2));
      }
      const baseTexels = px * px;
      const rawMb = (totalTexels * v.bytesPerTexel) / (1024 * 1024);
      const bc7Mb = (totalTexels * 1.0) / (1024 * 1024);
      const mipOverheadPct = ((totalTexels - baseTexels) / baseTexels) * 100;
      const screenWorldPxM = (2 * v.viewDistanceM * Math.tan(Math.PI / 6)) / 1080;
      const idealLod = Math.max(0, Math.min(levels - 1, Math.log2(Math.max(1e-6, effTexelsPerM * screenWorldPxM))));
      const anisoFetchBytes = 4 * v.bytesPerTexel * Math.min(v.anisoLevel, 1 + idealLod * 1.5);
      return { rawTexelsPerM, effTexelsPerM, totalTexels, levels, rawMb, bc7Mb, mipOverheadPct, idealLod, anisoFetchBytes };
    };
    const m = evalMip(v.texturePx, v.surfaceM);
    const mHi = evalMip(Math.min(16384, v.texturePx + 256), v.surfaceM);
    const dMbPer256Px = mHi.rawMb - m.rawMb;
    const texelPitchMm = 1000 / m.effTexelsPerM;
    const targetRatio = m.effTexelsPerM / v.targetTexelsPerM;
    return {
      rawTexelsPerM: r(m.rawTexelsPerM, 1),
      effectiveTexelsPerM: r(m.effTexelsPerM, 1),
      texelPitchMm: r(texelPitchMm, 3),
      targetDensityRatioX: r(targetRatio, 3),
      mipLevels: m.levels,
      totalMipTexelsM: r(m.totalTexels / 1e6, 4),
      mipOverheadPct: r(m.mipOverheadPct, 3),
      uncompressedVramMb: r(m.rawMb, 3),
      bc7CompressedVramMb: r(m.bc7Mb, 3),
      nominalOptimalLod: r(m.idealLod, 3),
      anisoFilterBytesPerSample: r(m.anisoFetchBytes, 1),
      dVramMbPer256Px: r(dMbPer256Px, 3),
      domainVerified: m.effTexelsPerM > 0 && m.rawMb >= m.bc7Mb && m.levels >= 7
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
