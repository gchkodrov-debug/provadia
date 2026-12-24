// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: F298-19 | Lane: LANE_09_POSIX_SYSTEMS | Algorithm: WIREGUARD_CHACHA20_POLY1305_THROUGHPUT
// Title: F298-19 — File 298 Sovereign Linux Computer Tool #19 (JSON Schema Verifier)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "F298-19",
  "safeSku": "F298-19",
  "title": "F298-19 — File 298 Sovereign Linux Computer Tool #19 (JSON Schema Verifier)",
  "lane": "LANE_09_POSIX_SYSTEMS",
  "category": "FILE298_LINUX_WORKBENCH",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "WIREGUARD_CHACHA20_POLY1305_THROUGHPUT",
  "strata4": [
    "WG PACKET ENCAPSULATION",
    "CHACHA20-POLY1305 CYCLES",
    "MULTI-QUEUE NAPI SCALING",
    "REKEY & SENSITIVITY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "mtuBytes",
      "label": "WireGuard MTU",
      "def": 1420
    },
    {
      "k": "cores",
      "label": "NIC Queue Cores",
      "def": 4
    }
  ],
  "inputConstraints": [
    {
      "k": "mtuBytes",
      "type": "number",
      "min": 576,
      "max": 9000,
      "unit": "B",
      "integer": true
    },
    {
      "k": "cores",
      "type": "number",
      "min": 1,
      "max": 256,
      "unit": "cores",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "cyclesPerByte",
      "label": "ChaCha20-Poly1305 cost",
      "def": 2.6,
      "min": 0.5,
      "max": 12,
      "unit": "cyc/B",
      "integer": false
    },
    {
      "k": "coreGhz",
      "label": "CPU core frequency",
      "def": 3.4,
      "min": 0.8,
      "max": 6,
      "unit": "GHz",
      "integer": false
    },
    {
      "k": "perPktOverheadNs",
      "label": "sk_buff + UDP + routing cost",
      "def": 320,
      "min": 50,
      "max": 2000,
      "unit": "ns",
      "integer": false
    },
    {
      "k": "ipv6Outer",
      "label": "Outer IP version (0=IPv4, 1=IPv6)",
      "def": 0,
      "min": 0,
      "max": 1,
      "unit": "flag",
      "integer": true
    }
  ],
  "outputUnits": {
    "goodputGbps": "Gbps",
    "wireRateGbps": "Gbps",
    "totalNsPerPacket": "ns"
  },
  "exampleInputs": [
    {
      "mtuBytes": 1420,
      "cores": 4
    },
    {
      "mtuBytes": 1917,
      "cores": 3
    },
    {
      "mtuBytes": 994,
      "cores": 6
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
    const evalWg = (mtu, cores) => {
      const outerHdr = v.ipv6Outer ? 80 : 60; // IP(20/40) + UDP(8) + WG hdr(16) + Poly1305 tag(16)
      const wireBytes = mtu + outerHdr;
      const effPct = (mtu / wireBytes) * 100;
      const cryptoNs = (mtu * v.cyclesPerByte) / v.coreGhz;
      const totalNsPerPkt = cryptoNs + v.perPktOverheadNs;
      const scaleEff = cores / (1 + 0.012 * (cores - 1));
      const pps = (1e9 / totalNsPerPkt) * scaleEff;
      const goodputGbps = (pps * mtu * 8) / 1e9;
      const wireGbps = (pps * wireBytes * 8) / 1e9;
      return { outerHdr, wireBytes, effPct, cryptoNs, totalNsPerPkt, pps, goodputGbps, wireGbps };
    };
    const w = evalWg(v.mtuBytes, v.cores);
    const wCore = evalWg(v.mtuBytes, v.cores + 1);
    const wMtu = evalWg(v.mtuBytes + 100, v.cores);
    const chachaBlocks = Math.ceil(v.mtuBytes / 64);
    const poly1305Blocks = Math.ceil(v.mtuBytes / 16) + 1;
    const secUntilRekeyMsgs = (2 ** 32) / Math.max(1, w.pps);
    return {
      wirePacketBytes: w.wireBytes,
      encapsulationOverheadPct: r(100 - w.effPct, 3),
      payloadEfficiencyPct: r(w.effPct, 3),
      chacha64BBlocksPerPkt: chachaBlocks,
      poly1305BlocksPerPkt: poly1305Blocks,
      cryptoTimePerPktNs: r(w.cryptoNs, 2),
      totalNsPerPacket: r(w.totalNsPerPkt, 2),
      aggregateKpps: r(w.pps / 1000, 2),
      goodputGbps: r(w.goodputGbps, 4),
      wireRateGbps: r(w.wireGbps, 4),
      rekeyAt2p32MsgsHours: r(secUntilRekeyMsgs / 3600, 3),
      dGoodputPerExtraCoreGbps: r(wCore.goodputGbps - w.goodputGbps, 4),
      dGoodputPer100MtuGbps: r(wMtu.goodputGbps - w.goodputGbps, 4),
      domainVerified: w.wireBytes > v.mtuBytes && w.goodputGbps > 0 && w.wireGbps >= w.goodputGbps
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
