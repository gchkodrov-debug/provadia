// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: F298-33 | Lane: LANE_09_POSIX_SYSTEMS | Algorithm: RSYNC_ADLER32_ROLLING_BLOCK_OPT
// Title: F298-33 — File 298 Sovereign Linux Computer Tool #33 (FTS5 Corpus Search)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "F298-33",
  "safeSku": "F298-33",
  "title": "F298-33 — File 298 Sovereign Linux Computer Tool #33 (FTS5 Corpus Search)",
  "lane": "LANE_09_POSIX_SYSTEMS",
  "category": "FILE298_LINUX_WORKBENCH",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "RSYNC_ADLER32_ROLLING_BLOCK_OPT",
  "strata4": [
    "BLOCK & SIGNATURE STREAM",
    "OPTIMAL CHUNK SIZING",
    "ADLER-32 COLLISION RISK",
    "WIRE DELTA TRANSFER"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "fileSizeMb",
      "label": "Synced File Size (MiB)",
      "def": 640
    },
    {
      "k": "blockKb",
      "label": "Block Size (KB)",
      "def": 16
    }
  ],
  "inputConstraints": [
    {
      "k": "fileSizeMb",
      "type": "number",
      "min": 0.01,
      "max": 1048576,
      "unit": "MiB",
      "integer": false
    },
    {
      "k": "blockKb",
      "type": "number",
      "min": 0.5,
      "max": 4096,
      "unit": "KiB",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "strongDigestBytes",
      "label": "Strong checksum length",
      "def": 16,
      "min": 4,
      "max": 32,
      "unit": "B",
      "integer": true
    },
    {
      "k": "changedPct",
      "label": "Mutated file fraction",
      "def": 2.5,
      "min": 0.01,
      "max": 100,
      "unit": "%",
      "integer": false
    },
    {
      "k": "linkMbps",
      "label": "Network link bandwidth",
      "def": 100,
      "min": 0.5,
      "max": 40000,
      "unit": "Mbps",
      "integer": false
    }
  ],
  "outputUnits": {
    "signatureStreamKib": "KiB",
    "totalWireTransferMib": "MiB",
    "deltaTransferTimeSec": "s"
  },
  "exampleInputs": [
    {
      "fileSizeMb": 640,
      "blockKb": 16
    },
    {
      "fileSizeMb": 864,
      "blockKb": 12.8
    },
    {
      "fileSizeMb": 448,
      "blockKb": 24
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
    const adler32Str = (str) => {
      let a = 1, b = 0;
      for (let i = 0; i < str.length; i++) { a = (a + str.charCodeAt(i)) % 65521; b = (b + a) % 65521; }
      return '0x' + (((b << 16) | a) >>> 0).toString(16).padStart(8, '0');
    };
    const evalRs = (mb, bKb) => {
      const fileBytes = mb * 1048576;
      const blockBytes = bKb * 1024;
      const blocks = Math.ceil(fileBytes / blockBytes);
      const sigEntryB = 4 + v.strongDigestBytes;
      const sigBytes = blocks * sigEntryB;
      const changedBytes = fileBytes * (v.changedPct / 100);
      const matchTokenBytes = blocks * 4;
      const totalWireBytes = sigBytes + changedBytes + matchTokenBytes;
      const optBlockBytes = Math.sqrt((fileBytes * sigEntryB) / Math.max(1e-6, v.changedPct / 100));
      return { fileBytes, blockBytes, blocks, sigBytes, changedBytes, totalWireBytes, optBlockBytes };
    };
    const rs = evalRs(v.fileSizeMb, v.blockKb);
    const rsNext = evalRs(v.fileSizeMb, v.blockKb * 1.1);
    const savingsPct = (1 - rs.totalWireBytes / rs.fileBytes) * 100;
    const adlerBirthdayProb = 1 - Math.exp(-(rs.blocks * (rs.blocks - 1)) / (2 * 4294967296));
    const strongBits = v.strongDigestBytes * 8;
    const log10StrongColl = 2 * Math.log10(Math.max(2, rs.blocks)) - Math.log10(2) - strongBits * Math.log10(2);
    const transferSec = (rs.totalWireBytes * 8) / (v.linkMbps * 1e6);
    const headerSeed = Math.round(rs.fileBytes) + ':' + Math.round(rs.blockBytes) + ':' + v.strongDigestBytes;
    return {
      rollingChecksumBlocks: rs.blocks,
      signatureStreamKib: r(rs.sigBytes / 1024, 2),
      optimalBlockSizeKib: r(rs.optBlockBytes / 1024, 2),
      blockToOptimalRatioX: r(rs.blockBytes / rs.optBlockBytes, 3),
      expectedLiteralDeltaMib: r(rs.changedBytes / 1048576, 3),
      totalWireTransferMib: r(rs.totalWireBytes / 1048576, 3),
      bandwidthSavedPct: r(savingsPct, 3),
      weakAdler32CollisionProb: sig(adlerBirthdayProb, 5),
      strongHashLog10CollProb: r(log10StrongColl, 2),
      deltaTransferTimeSec: r(transferSec, 3),
      paramHeaderAdler32Hex: adler32Str(headerSeed),
      dWireKibPer10PctBlock: r((rsNext.totalWireBytes - rs.totalWireBytes) / 1024, 2),
      domainVerified: rs.blocks >= 1 && rs.totalWireBytes > 0 && transferSec > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
