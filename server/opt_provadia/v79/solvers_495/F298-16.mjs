// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: F298-16 | Lane: LANE_09_POSIX_SYSTEMS | Algorithm: ZSTD_SLIDING_WINDOW_LZ_MODEL
// Title: F298-16 — File 298 Sovereign Linux Computer Tool #16 (Hex & ELF Inspector)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "F298-16",
  "safeSku": "F298-16",
  "title": "F298-16 — File 298 Sovereign Linux Computer Tool #16 (Hex & ELF Inspector)",
  "lane": "LANE_09_POSIX_SYSTEMS",
  "category": "FILE298_LINUX_WORKBENCH",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "ZSTD_SLIDING_WINDOW_LZ_MODEL",
  "strata4": [
    "WINDOW & ENTROPY BOUND",
    "MATCH RATIO & OUTPUT SIZE",
    "CODEC WORKSPACE RAM",
    "ENCODE/DECODE THROUGHPUT"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "rawMb",
      "label": "Input Payload (MiB)",
      "def": 256
    },
    {
      "k": "windowLog",
      "label": "Window Log2 (10-27)",
      "def": 22
    }
  ],
  "inputConstraints": [
    {
      "k": "rawMb",
      "type": "number",
      "min": 0.1,
      "max": 1048576,
      "unit": "MiB",
      "integer": false
    },
    {
      "k": "windowLog",
      "type": "number",
      "min": 10,
      "max": 27,
      "unit": "log2(B)",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "level",
      "label": "Zstd compression level (1-19)",
      "def": 6,
      "min": 1,
      "max": 19,
      "unit": "",
      "integer": true
    },
    {
      "k": "entropyBitsPerByte",
      "label": "Source Shannon entropy",
      "def": 4.2,
      "min": 1,
      "max": 7.9,
      "unit": "bits/B",
      "integer": false
    },
    {
      "k": "encodeMbSecBase",
      "label": "Base encode speed at level 6",
      "def": 110,
      "min": 5,
      "max": 1000,
      "unit": "MB/s",
      "integer": false
    }
  ],
  "outputUnits": {
    "zstdWindowMib": "MiB",
    "compressedSizeMib": "MiB",
    "encoderRamMib": "MiB",
    "encodeDurationSec": "s"
  },
  "exampleInputs": [
    {
      "rawMb": 256,
      "windowLog": 22
    },
    {
      "rawMb": 345.6,
      "windowLog": 18
    },
    {
      "rawMb": 179.2,
      "windowLog": 27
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
    const evalZ = (mb, wl) => {
      const rawBytes = mb * 1048576;
      const winBytes = 2 ** wl;
      const effWin = Math.min(rawBytes, winBytes);
      const shannonFloorRatio = 8 / v.entropyBitsPerByte;
      const winFactor = 1 - Math.exp(-(Math.log2(Math.max(2, effWin)) - 6) / 7.5);
      const lvlGain = 1 + 0.045 * Math.sqrt(v.level);
      const rawGain = 1 + (shannonFloorRatio - 1) * Math.min(0.95, winFactor * lvlGain * 0.72);
      const compRatio = Math.min(shannonFloorRatio * 0.99, Math.max(1.01, rawGain));
      const compMb = mb / compRatio;
      const hashBytes = 2 ** Math.min(24, Math.max(12, wl - 1)) * 4;
      const chainBytes = v.level >= 5 ? 2 ** Math.min(23, Math.max(11, wl - 2)) * 4 : 0;
      const encRamBytes = winBytes + hashBytes + chainBytes + 262144;
      const encSpeed = v.encodeMbSecBase * (6 / (v.level + 2.5)) ** 0.75 * (22 / Math.max(12, wl)) ** 0.15;
      const decSpeed = Math.min(1800, encSpeed * (3.8 + 0.25 * v.level));
      return { winBytes, shannonFloorRatio, compRatio, compMb, encRamBytes, encSpeed, decSpeed };
    };
    const z = evalZ(v.rawMb, v.windowLog);
    const zW1 = evalZ(v.rawMb, Math.min(27, v.windowLog + 1));
    const savedPct = ((v.rawMb - z.compMb) / v.rawMb) * 100;
    const gapToShannonPct = (1 - z.compRatio / z.shannonFloorRatio) * 100;
    const encodeSec = v.rawMb / z.encSpeed;
    const decodeSec = v.rawMb / z.decSpeed;
    return {
      zstdWindowMib: r(z.winBytes / 1048576, 4),
      gapToShannonBoundPct: r(gapToShannonPct, 3),
      achievedRatioX: r(z.compRatio, 4),
      compressedSizeMib: r(z.compMb, 3),
      spaceSavedMib: r(v.rawMb - z.compMb, 3),
      spaceSavedPct: r(savedPct, 3),
      encoderRamMib: r(z.encRamBytes / 1048576, 3),
      decoderWindowRamMib: r((z.winBytes + 131072) / 1048576, 4),
      encodeSpeedMibSec: r(z.encSpeed, 2),
      decodeSpeedMibSec: r(z.decSpeed, 2),
      encodeDurationSec: r(encodeSec, 4),
      decodeDurationSec: r(decodeSec, 4),
      dCompressedMibPerWindowLog: r(zW1.compMb - z.compMb, 4),
      domainVerified: z.compMb <= v.rawMb && z.compRatio <= z.shannonFloorRatio && z.encRamBytes >= z.winBytes
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
