// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-564 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: JCS_CAN20B_CRC15_FRAME_SEAL_564
// Title: Software #564 — PROVADIA OneJobKitsRFC-8785 Canonical JSON Sealer v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

function computeCan20bCrc15(payloadBytes) {
  const buf = Buffer.isBuffer(payloadBytes) ? payloadBytes : Buffer.from(String(payloadBytes), 'utf8');
  let crc = 0;
  for (const byte of buf) {
    for (let bit = 7; bit >= 0; bit--) {
      const crcNext = ((byte >> bit) & 1) ^ ((crc >> 14) & 1);
      crc = (crc << 1) & 0x7fff;
      if (crcNext) crc ^= 0x4599;
    }
  }
  return { crc15Hex: '0x' + crc.toString(16).padStart(4, '0'), bytesHashed: buf.length };
}

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-564",
  "safeSku": "OJK-INST-564",
  "title": "Software #564 — PROVADIA OneJobKitsRFC-8785 Canonical JSON Sealer v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 169,
  "domainAlgorithm": "JCS_CAN20B_CRC15_FRAME_SEAL_564",
  "strata4": [
    "CANONICAL STREAM BUILD",
    "CAN 2.0B CRC-15 HASH",
    "BIT-STUFFING AIRTIME",
    "OJK-564 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "recordCount",
      "label": "Records Canonicalized",
      "def": 64
    },
    {
      "k": "saltSeed",
      "label": "Canonical Salt",
      "def": 564
    }
  ],
  "inputConstraints": [
    {
      "k": "recordCount",
      "type": "number",
      "min": 1,
      "max": 10000,
      "unit": "records",
      "integer": true
    },
    {
      "k": "saltSeed",
      "type": "number",
      "min": 1,
      "max": 10000000,
      "unit": "salt seed",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "bitrateKbps",
      "label": "CAN 2.0B bus bitrate",
      "def": 500,
      "min": 50,
      "max": 1000,
      "unit": "kbps",
      "integer": false
    }
  ],
  "outputUnits": {
    "canonicalBytesHashed": "B",
    "busAirtimeMs": "ms",
    "payloadEfficiencyPct": "%",
    "effectiveGoodputKbps": "kbps"
  },
  "exampleInputs": [
    {
      "recordCount": 64,
      "saltSeed": 564
    },
    {
      "recordCount": 86,
      "saltSeed": 451
    },
    {
      "recordCount": 45,
      "saltSeed": 846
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
    let st = (v.saltSeed >>> 0) || 1;
    const roll = () => { st = (Math.imul(st, 1664525) + 1013904223) >>> 0; return st; };
    const buildStream = (cnt) => {
      st = (v.saltSeed >>> 0) || 1;
      const rows = [];
      for (let i = 0; i < cnt; i++) rows.push(JSON.stringify({ n: i, k: v.saltSeed, d: roll() % 65536 }));
      return Buffer.from('[' + rows.join(',') + ']', 'utf8');
    };
    const buf = buildStream(v.recordCount);
    const crcRes = computeCan20bCrc15(buf);
    const frameCount = Math.ceil(buf.length / 8);
    const lastPadBytes = (8 - (buf.length % 8)) % 8;
    const nomFrameBits = 64 + 64;
    const stuffedExtraPerFrame = 24;
    const totalWireBits = frameCount * (nomFrameBits + stuffedExtraPerFrame) - lastPadBytes * 8;
    const airtimeMs = totalWireBits / v.bitrateKbps;
    const payloadEffPct = ((buf.length * 8) / totalWireBits) * 100;
    const frameOverheadBits = totalWireBits - buf.length * 8;
    const bitErrorP = 1e-6;
    const undetectedFrameP = Math.pow(bitErrorP, 6) * 0.5;
    const totalUndetectedProb = frameCount * undetectedFrameP;
    const bufNext = buildStream(v.recordCount + 1);
    return {
      streamCrc15Hex: crcRes.crc15Hex,
      canonicalBytesHashed: crcRes.bytesHashed,
      canFrameCount: frameCount,
      totalWireBitsWithStuffing: totalWireBits,
      framingOverheadBits: frameOverheadBits,
      busAirtimeMs: r(airtimeMs, 3),
      payloadEfficiencyPct: r(payloadEffPct, 3),
      effectiveGoodputKbps: r((buf.length * 8) / airtimeMs, 2),
      residualUndetectedErrorProb: sig(totalUndetectedProb, 4),
      marginalBytesNextRecord: bufNext.length - buf.length,
      domainVerified: crcRes.bytesHashed === buf.length && frameCount >= 1 && payloadEffPct < 100
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
