// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SP-03 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: DRACO_EDGEBREAKER_QUANT_BUDGET
// Title: SP-03 — Spatial 3D, PBR & Horology Blade #03
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SP-03",
  "safeSku": "SP-03",
  "title": "SP-03 — Spatial 3D, PBR & Horology Blade #03",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "SPATIAL_3D_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "DRACO_EDGEBREAKER_QUANT_BUDGET",
  "strata4": [
    "EULER MANIFOLD STATS",
    "RAW GLTF BUFFER BYTES",
    "EDGEBREAKER CLERS RATE",
    "50K SANDBOX MARGIN"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "triangles",
      "label": "Input Triangles",
      "def": 42000
    },
    {
      "k": "quantBits",
      "label": "Position Quant Bits",
      "def": 12
    }
  ],
  "inputConstraints": [
    {
      "k": "triangles",
      "type": "number",
      "min": 100,
      "max": 2000000,
      "unit": "triangles",
      "integer": true
    },
    {
      "k": "quantBits",
      "type": "number",
      "min": 8,
      "max": 16,
      "unit": "bits/axis",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "normalBits",
      "label": "Octahedral normal bits",
      "def": 10,
      "min": 6,
      "max": 14,
      "unit": "bits/normal",
      "integer": true
    },
    {
      "k": "uvBits",
      "label": "UV channel quant bits",
      "def": 10,
      "min": 6,
      "max": 14,
      "unit": "bits/uv",
      "integer": true
    },
    {
      "k": "entropyFactor",
      "label": "Entropy residual ratio",
      "def": 0.62,
      "min": 0.2,
      "max": 1.2,
      "unit": "bits/symbol",
      "integer": false
    },
    {
      "k": "sandboxLimitTris",
      "label": "Sandbox triangle cap",
      "def": 50000,
      "min": 1000,
      "max": 500000,
      "unit": "triangles",
      "integer": true
    }
  ],
  "outputUnits": {
    "rawBufferKb": "KB",
    "dracoPayloadKb": "KB",
    "compressionSavingsPct": "%",
    "positionQuantumMmPerM": "mm/m",
    "sandboxUtilizationPct": "%"
  },
  "exampleInputs": [
    {
      "triangles": 42000,
      "quantBits": 12
    },
    {
      "triangles": 56700,
      "quantBits": 10
    },
    {
      "triangles": 29400,
      "quantBits": 16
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
    const estimate = (tris, qBits) => {
      const baseVerts = Math.round(tris / 2 + 2);
      const seamVerts = Math.round(baseVerts * 1.18);
      const indexBytesPerIdx = seamVerts > 65535 ? 4 : 2;
      const idxCap = indexBytesPerIdx === 2 ? 65535 : 4294967295;
      const rawTotalBytes = seamVerts * (12 + 12 + 8) + tris * 3 * indexBytesPerIdx;
      const connBits = tris * (1.15 + 0.85 * v.entropyFactor);
      const predEfficiency = 0.28 + 0.032 * (qBits - 8);
      const attrBits = seamVerts * (3 * qBits + 2 * v.normalBits + 2 * v.uvBits) * predEfficiency;
      const headerBytes = 96;
      const dracoBytes = Math.ceil((connBits + attrBits) / 8) + headerBytes;
      return { baseVerts, seamVerts, indexBytesPerIdx, idxHeadroomVerts: idxCap - seamVerts, rawTotalBytes, connBytes: connBits / 8, attrBytes: attrBits / 8, dracoBytes };
    };
    const m = estimate(v.triangles, v.quantBits);
    const qHi = Math.min(16, v.quantBits + 1), qLo = Math.max(8, v.quantBits - 1);
    const dKbPerBit = ((estimate(v.triangles, qHi).dracoBytes - estimate(v.triangles, qLo).dracoBytes) / 1024) / (qHi - qLo);
    const savingsPct = (1 - m.dracoBytes / m.rawTotalBytes) * 100;
    const posQuantumMm = 1000 / ((1 << v.quantBits) - 1);
    const budgetUtilPct = (v.triangles / v.sandboxLimitTris) * 100;
    return {
      estimatedVertices: m.seamVerts,
      indexLimitHeadroomVerts: m.idxHeadroomVerts,
      rawBufferKb: r(m.rawTotalBytes / 1024, 2),
      connectivityKb: r(m.connBytes / 1024, 2),
      predictedAttributesKb: r(m.attrBytes / 1024, 2),
      dracoPayloadKb: r(m.dracoBytes / 1024, 2),
      bitsPerTriangle: r((m.dracoBytes * 8) / v.triangles, 3),
      compressionRatioX: r(m.rawTotalBytes / m.dracoBytes, 2),
      compressionSavingsPct: r(savingsPct, 2),
      positionQuantumMmPerM: r(posQuantumMm, 4),
      sandboxUtilizationPct: r(budgetUtilPct, 2),
      sandboxMarginTris: v.sandboxLimitTris - v.triangles,
      withinSandboxBudget: v.triangles <= v.sandboxLimitTris,
      dDracoKbPerQuantBit: r(dKbPerBit, 3),
      domainVerified: m.dracoBytes > 0 && m.dracoBytes < m.rawTotalBytes
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
