// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: F298-32 | Lane: LANE_09_POSIX_SYSTEMS | Algorithm: GIT_PACKFILE_SLIDING_DELTA_MODEL
// Title: F298-32 — File 298 Sovereign Linux Computer Tool #32 (SQLite WAL Explorer)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "F298-32",
  "safeSku": "F298-32",
  "title": "F298-32 — File 298 Sovereign Linux Computer Tool #32 (SQLite WAL Explorer)",
  "lane": "LANE_09_POSIX_SYSTEMS",
  "category": "FILE298_LINUX_WORKBENCH",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "GIT_PACKFILE_SLIDING_DELTA_MODEL",
  "strata4": [
    "SLIDING WINDOW PAIRS",
    "DELTA CHAIN & ZLIB RATIO",
    "IDX V2 FANOUT OVERHEAD",
    "REPACK & CHECKOUT COST"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "objectsCount",
      "label": "Git Objects Count",
      "def": 28000
    },
    {
      "k": "deltaWindow",
      "label": "Delta Window Depth",
      "def": 50
    }
  ],
  "inputConstraints": [
    {
      "k": "objectsCount",
      "type": "number",
      "min": 10,
      "max": 50000000,
      "unit": "objects",
      "integer": true
    },
    {
      "k": "deltaWindow",
      "type": "number",
      "min": 1,
      "max": 500,
      "unit": "window",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "avgObjectKb",
      "label": "Mean uncompressed object size",
      "def": 18,
      "min": 0.5,
      "max": 1024,
      "unit": "KiB",
      "integer": false
    },
    {
      "k": "maxDepth",
      "label": "pack.depth limit",
      "def": 50,
      "min": 5,
      "max": 250,
      "unit": "depth",
      "integer": true
    },
    {
      "k": "zlibRatio",
      "label": "Base zlib deflate ratio",
      "def": 2.45,
      "min": 1.1,
      "max": 10,
      "unit": "x",
      "integer": false
    },
    {
      "k": "threads",
      "label": "pack.threads workers",
      "def": 4,
      "min": 1,
      "max": 64,
      "unit": "threads",
      "integer": true
    }
  ],
  "outputUnits": {
    "looseRepoRawMib": "MiB",
    "packedSizeMib": "MiB",
    "packIdxV2Kib": "KiB",
    "repackWallTimeSec": "s"
  },
  "exampleInputs": [
    {
      "objectsCount": 28000,
      "deltaWindow": 50
    },
    {
      "objectsCount": 37800,
      "deltaWindow": 40
    },
    {
      "objectsCount": 19600,
      "deltaWindow": 75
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
    const evalGit = (obj, win) => {
      const rawMib = (obj * v.avgObjectKb) / 1024;
      const deltaShare = 1 - Math.exp(-0.045 * win);
      const avgChainDepth = Math.min(v.maxDepth, 1 + 2.2 * Math.log1p(win));
      const deltaReduction = 1 + deltaShare * (1.8 + 0.55 * Math.log10(win + 1));
      const packRatio = v.zlibRatio * deltaReduction;
      const packMib = rawMib / packRatio;
      const windowComparisons = obj * win;
      const repackSec = (windowComparisons * 18e-6) / v.threads + (rawMib / 380);
      return { rawMib, deltaShare, avgChainDepth, packRatio, packMib, windowComparisons, repackSec };
    };
    const g = evalGit(v.objectsCount, v.deltaWindow);
    const gW = evalGit(v.objectsCount, v.deltaWindow + 10);
    const idxV2Bytes = 1024 + v.objectsCount * (20 + 4 + 4) + 40;
    const checkoutReadKib = v.avgObjectKb * (1 + g.avgChainDepth * 0.14);
    const spaceSavedPct = ((g.rawMib - g.packMib) / g.rawMib) * 100;
    return {
      looseRepoRawMib: r(g.rawMib, 2),
      deltafiedObjectsEst: Math.round(v.objectsCount * g.deltaShare),
      meanDeltaChainDepth: r(g.avgChainDepth, 3),
      packCompressionRatioX: r(g.packRatio, 3),
      packedSizeMib: r(g.packMib, 3),
      spaceSavedPct: r(spaceSavedPct, 3),
      packIdxV2Kib: r(idxV2Bytes / 1024, 2),
      deltaWindowComparisons: g.windowComparisons,
      repackWallTimeSec: r(g.repackSec, 2),
      meanCheckoutReadKib: r(checkoutReadKib, 2),
      dPackMibPer10Window: r(gW.packMib - g.packMib, 4),
      domainVerified: g.packMib < g.rawMib && g.avgChainDepth >= 1 && g.repackSec > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
