// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: F298-35 | Lane: LANE_09_POSIX_SYSTEMS | Algorithm: SQUASHFS_BLOCK_FRAGMENT_COMPRESSION
// Title: F298-35 — File 298 Sovereign Linux Computer Tool #35 (Markdown Codex)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "F298-35",
  "safeSku": "F298-35",
  "title": "F298-35 — File 298 Sovereign Linux Computer Tool #35 (Markdown Codex)",
  "lane": "LANE_09_POSIX_SYSTEMS",
  "category": "FILE298_LINUX_WORKBENCH",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "SQUASHFS_BLOCK_FRAGMENT_COMPRESSION",
  "strata4": [
    "BLOCK SIZE SCALING",
    "FRAGMENT & INDEX TABLES",
    "IMAGE SAVINGS & METADATA",
    "RANDOM READ AMP"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "rootfsMb",
      "label": "Rootfs Size (MiB)",
      "def": 1450
    },
    {
      "k": "blockKb",
      "label": "SquashFS Block (KB)",
      "def": 128
    }
  ],
  "inputConstraints": [
    {
      "k": "rootfsMb",
      "type": "number",
      "min": 1,
      "max": 1048576,
      "unit": "MiB",
      "integer": false
    },
    {
      "k": "blockKb",
      "type": "number",
      "min": 4,
      "max": 1024,
      "unit": "KiB",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "baseRatioAt128k",
      "label": "Baseline ratio at 128 KiB block",
      "def": 2.95,
      "min": 1.05,
      "max": 12,
      "unit": "x",
      "integer": false
    },
    {
      "k": "inodeCount",
      "label": "Rootfs inode count",
      "def": 42000,
      "min": 100,
      "max": 5000000,
      "unit": "inodes",
      "integer": true
    },
    {
      "k": "fragSharePct",
      "label": "Tail bytes packed into fragments",
      "def": 11,
      "min": 0,
      "max": 60,
      "unit": "%",
      "integer": false
    },
    {
      "k": "baseReadIops",
      "label": "Backing storage 4 KiB IOPS",
      "def": 65000,
      "min": 1000,
      "max": 1000000,
      "unit": "IOPS",
      "integer": false
    }
  ],
  "outputUnits": {
    "compressedImageMib": "MiB",
    "spaceSavedMib": "MiB",
    "blockListTableKib": "KiB",
    "effectiveRandomReadIops": "IOPS"
  },
  "exampleInputs": [
    {
      "rootfsMb": 1450,
      "blockKb": 128
    },
    {
      "rootfsMb": 1957.5,
      "blockKb": 102
    },
    {
      "rootfsMb": 1015,
      "blockKb": 192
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
    const evalSq = (mb, bKb) => {
      const rawBytes = mb * 1048576;
      const blockBytes = bKb * 1024;
      const blocks = Math.ceil(rawBytes / blockBytes);
      const ratio = Math.max(1.02, v.baseRatioAt128k * (1 + 0.095 * Math.log2(bKb / 128)));
      const compPayloadBytes = rawBytes / ratio;
      const blockPtrTableBytes = blocks * 4;
      const fragBlocks = Math.ceil((rawBytes * (v.fragSharePct / 100)) / blockBytes);
      const fragTableBytes = fragBlocks * 16;
      const metaTablesBytes = Math.round((v.inodeCount * 36) / Math.sqrt(ratio));
      const totalImageBytes = compPayloadBytes + blockPtrTableBytes + fragTableBytes + metaTablesBytes;
      const readAmpX = bKb / 4;
      return { rawBytes, blocks, ratio, compPayloadBytes, blockPtrTableBytes, fragBlocks, fragTableBytes, metaTablesBytes, totalImageBytes, readAmpX };
    };
    const s = evalSq(v.rootfsMb, v.blockKb);
    const sNext = evalSq(v.rootfsMb, Math.min(1024, v.blockKb + 64));
    const savedPct = ((s.rawBytes - s.totalImageBytes) / s.rawBytes) * 100;
    const effReadIops = v.baseReadIops / Math.max(1, s.readAmpX ** 0.55);
    return {
      squashfsBlocks: s.blocks,
      fragmentBlocksCount: s.fragBlocks,
      effectiveCompressRatioX: r(s.ratio, 4),
      compressedImageMib: r(s.totalImageBytes / 1048576, 3),
      spaceSavedMib: r((s.rawBytes - s.totalImageBytes) / 1048576, 3),
      spaceSavedPct: r(savedPct, 3),
      blockListTableKib: r(s.blockPtrTableBytes / 1024, 2),
      fragmentTableKib: r(s.fragTableBytes / 1024, 2),
      compressedMetaTableKib: r(s.metaTablesBytes / 1024, 2),
      random4kReadAmpX: r(s.readAmpX, 2),
      effectiveRandomReadIops: Math.round(effReadIops),
      dImageMibPer64kBlock: r((sNext.totalImageBytes - s.totalImageBytes) / 1048576, 4),
      domainVerified: s.blocks >= 1 && s.totalImageBytes > 0 && s.totalImageBytes < s.rawBytes
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
