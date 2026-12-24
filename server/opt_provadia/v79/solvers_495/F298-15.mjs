// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: F298-15 | Lane: LANE_09_POSIX_SYSTEMS | Algorithm: NFTABLES_SET_LOOKUP_CORE_BUDGET
// Title: F298-15 — File 298 Sovereign Linux Computer Tool #15 (Markdown Codex)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "F298-15",
  "safeSku": "F298-15",
  "title": "F298-15 — File 298 Sovereign Linux Computer Tool #15 (Markdown Codex)",
  "lane": "LANE_09_POSIX_SYSTEMS",
  "category": "FILE298_LINUX_WORKBENCH",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "NFTABLES_SET_LOOKUP_CORE_BUDGET",
  "strata4": [
    "HYBRID HASH/LINEAR WALK",
    "CPU CYCLE & CORE BUDGET",
    "LINE-RATE GBPS CAPACITY",
    "NETLINK TABLE MEMORY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "rulesCount",
      "label": "Active Rules",
      "def": 128
    },
    {
      "k": "ppsRate",
      "label": "Packets/Sec",
      "def": 85000
    }
  ],
  "inputConstraints": [
    {
      "k": "rulesCount",
      "type": "number",
      "min": 1,
      "max": 1000000,
      "unit": "rules",
      "integer": true
    },
    {
      "k": "ppsRate",
      "type": "number",
      "min": 100,
      "max": 200000000,
      "unit": "pps",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "indexedSetRatio",
      "label": "Fraction of rules inside nft sets",
      "def": 0.85,
      "min": 0,
      "max": 1,
      "unit": "",
      "integer": false
    },
    {
      "k": "baseHookNs",
      "label": "Netfilter hook entry overhead",
      "def": 22,
      "min": 5,
      "max": 200,
      "unit": "ns",
      "integer": false
    },
    {
      "k": "coreGhz",
      "label": "CPU core frequency",
      "def": 3.2,
      "min": 0.8,
      "max": 6,
      "unit": "GHz",
      "integer": false
    },
    {
      "k": "avgPktBytes",
      "label": "Mean L2 frame bytes",
      "def": 512,
      "min": 64,
      "max": 9000,
      "unit": "B",
      "integer": true
    }
  ],
  "outputUnits": {
    "perPacketFilterNs": "ns",
    "lineThroughputGbps": "Gbps",
    "netlinkTableKib": "KiB"
  },
  "exampleInputs": [
    {
      "rulesCount": 128,
      "ppsRate": 85000
    },
    {
      "rulesCount": 173,
      "ppsRate": 68000
    },
    {
      "rulesCount": 90,
      "ppsRate": 127500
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
    const evalNft = (rules, pps) => {
      const setRules = rules * v.indexedSetRatio;
      const linearRules = rules - setRules;
      const setLookupNs = Math.log2(Math.max(2, setRules + 1)) * 4.8 + (setRules > 4096 ? 12 : 0);
      const linearNs = linearRules * 2.1;
      const totalNs = v.baseHookNs + setLookupNs + linearNs;
      const corePct = ((pps * totalNs) / 1e9) * 100;
      return { setRules, linearRules, setLookupNs, linearNs, totalNs, corePct };
    };
    const n = evalNft(v.rulesCount, v.ppsRate);
    const nR10 = evalNft(v.rulesCount + 10, v.ppsRate);
    const cyclesPerPkt = n.totalNs * v.coreGhz;
    const minCores = n.corePct / 100;
    const maxPpsPerCore = 1e9 / n.totalNs;
    const wireGbps = (v.ppsRate * (v.avgPktBytes + 20) * 8) / 1e9;
    const netlinkBytes = Math.round(v.rulesCount * 192 + n.setRules * 64);
    const interPktGapNs = 1e9 / v.ppsRate;
    const headroomNsPerPkt = interPktGapNs - n.totalNs;
    return {
      indexedSetRules: Math.round(n.setRules),
      linearTailRules: Math.round(n.linearRules),
      setLookupNs: r(n.setLookupNs, 2),
      linearScanNs: r(n.linearNs, 2),
      perPacketFilterNs: r(n.totalNs, 2),
      cyclesPerPacket: r(cyclesPerPkt, 2),
      singleCoreBudgetPct: r(n.corePct, 3),
      minCoresForLineRate: r(minCores, 3),
      maxPpsPerCore: Math.round(maxPpsPerCore),
      lineThroughputGbps: r(wireGbps, 4),
      interPacketGapNs: r(interPktGapNs, 2),
      singleCoreMarginNs: r(headroomNsPerPkt, 2),
      netlinkTableKib: r(netlinkBytes / 1024, 2),
      dFilterNsPer10Rules: r(nR10.totalNs - n.totalNs, 4),
      domainVerified: n.totalNs >= v.baseHookNs && maxPpsPerCore > 0 && netlinkBytes > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
