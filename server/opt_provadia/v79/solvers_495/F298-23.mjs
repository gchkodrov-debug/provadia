// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: F298-23 | Lane: LANE_09_POSIX_SYSTEMS | Algorithm: POSIX_MMAP_TLB_HIERARCHY_WALKER
// Title: F298-23 — File 298 Sovereign Linux Computer Tool #23 (FTS5 Corpus Search)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "F298-23",
  "safeSku": "F298-23",
  "title": "F298-23 — File 298 Sovereign Linux Computer Tool #23 (FTS5 Corpus Search)",
  "lane": "LANE_09_POSIX_SYSTEMS",
  "category": "FILE298_LINUX_WORKBENCH",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "POSIX_MMAP_TLB_HIERARCHY_WALKER",
  "strata4": [
    "4-LEVEL PAGE TABLE SIZE",
    "L1/L2 TLB REACH COVERAGE",
    "HARDWARE WALK PENALTY",
    "HUGEPAGE SAVINGS"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "mapSizeMb",
      "label": "Mapped Region (MiB)",
      "def": 17920
    },
    {
      "k": "hugePageMb",
      "label": "Page Size (MiB)",
      "def": 2
    }
  ],
  "inputConstraints": [
    {
      "k": "mapSizeMb",
      "type": "number",
      "min": 0.064,
      "max": 4194304,
      "unit": "MiB",
      "integer": false
    },
    {
      "k": "hugePageMb",
      "type": "number",
      "min": 0.004,
      "max": 1024,
      "unit": "MiB",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "l1TlbEntries",
      "label": "L1 dTLB entries",
      "def": 64,
      "min": 16,
      "max": 2048,
      "unit": "entries",
      "integer": true
    },
    {
      "k": "l2StlbEntries",
      "label": "L2 sTLB entries",
      "def": 1536,
      "min": 128,
      "max": 8192,
      "unit": "entries",
      "integer": true
    },
    {
      "k": "pageWalkNs",
      "label": "4-level PTW latency",
      "def": 28,
      "min": 5,
      "max": 150,
      "unit": "ns",
      "integer": false
    },
    {
      "k": "minorFaultUs",
      "label": "Minor page fault handler time",
      "def": 1.6,
      "min": 0.2,
      "max": 20,
      "unit": "us",
      "integer": false
    }
  ],
  "outputUnits": {
    "pageTableHierarchyKib": "KiB",
    "expectedWalkPenaltyNs": "ns",
    "coldTouchMinorFaultMs": "ms"
  },
  "exampleInputs": [
    {
      "mapSizeMb": 17920,
      "hugePageMb": 2
    },
    {
      "mapSizeMb": 32768,
      "hugePageMb": 2
    },
    {
      "mapSizeMb": 4096,
      "hugePageMb": 0.004
    }
  ],
  "exampleInputsSource": "override(defaults + 2 author vectors)"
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
    const evalMap = (szMb, pgMb) => {
      const pte = Math.ceil(szMb / pgMb);
      const pt4LvlBytes = pte * 8 + Math.ceil(pte / 512) * 4096 + Math.ceil(pte / 262144) * 4096 + 4096;
      const l1ReachMb = v.l1TlbEntries * pgMb;
      const l2ReachMb = v.l2StlbEntries * pgMb;
      const l1MissProb = Math.max(0, 1 - l1ReachMb / szMb);
      const l2MissProb = Math.max(0, 1 - l2ReachMb / szMb);
      const expWalkNs = l2MissProb * v.pageWalkNs + Math.max(0, l1MissProb - l2MissProb) * 7.5;
      const coldFaultMs = (pte * v.minorFaultUs) / 1000;
      return { pte, pt4LvlBytes, l1ReachMb, l2ReachMb, l1MissProb, l2MissProb, expWalkNs, coldFaultMs };
    };
    const m = evalMap(v.mapSizeMb, v.hugePageMb);
    const base4k = evalMap(v.mapSizeMb, 0.004);
    const mNext = evalMap(v.mapSizeMb + 1024, v.hugePageMb);
    const pteReductionX = base4k.pte / Math.max(1, m.pte);
    return {
      pageTableEntries: m.pte,
      pageTableHierarchyKib: r(m.pt4LvlBytes / 1024, 2),
      base4kPteCount: base4k.pte,
      pteReductionVs4kX: r(pteReductionX, 1),
      l1DtlbReachMib: r(m.l1ReachMb, 3),
      l2StlbReachMib: r(m.l2ReachMb, 3),
      randomL1MissPct: r(m.l1MissProb * 100, 3),
      randomL2MissPct: r(m.l2MissProb * 100, 3),
      expectedWalkPenaltyNs: r(m.expWalkNs, 3),
      coldTouchMinorFaultMs: r(m.coldFaultMs, 2),
      pageTableBytesSavedVs4kMib: r((base4k.pt4LvlBytes - m.pt4LvlBytes) / 1048576, 3),
      dFaultMsPer1GibMap: r(mNext.coldFaultMs - m.coldFaultMs, 3),
      domainVerified: m.pte >= 1 && m.pt4LvlBytes >= 4096 && m.coldFaultMs > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
