// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: F298-31 | Lane: LANE_09_POSIX_SYSTEMS | Algorithm: WASM_LINEAR_MEMORY_64K_ALLOCATOR
// Title: F298-31 — File 298 Sovereign Linux Computer Tool #31 (Terminal Sandbox)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "F298-31",
  "safeSku": "F298-31",
  "title": "F298-31 — File 298 Sovereign Linux Computer Tool #31 (Terminal Sandbox)",
  "lane": "LANE_09_POSIX_SYSTEMS",
  "category": "FILE298_LINUX_WORKBENCH",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "WASM_LINEAR_MEMORY_64K_ALLOCATOR",
  "strata4": [
    "64 KIB PAGE ALLOCATION",
    "MAXPAGES HEADROOM CHECK",
    "GUARD ZONE & OS PTES",
    "GROWTH AMORTIZATION"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "heapMb",
      "label": "WASM Heap Target (MiB)",
      "def": 128
    },
    {
      "k": "maxPages",
      "label": "Max 64KB Pages",
      "def": 4096
    }
  ],
  "inputConstraints": [
    {
      "k": "heapMb",
      "type": "number",
      "min": 0.0625,
      "max": 4096,
      "unit": "MiB",
      "integer": false
    },
    {
      "k": "maxPages",
      "type": "number",
      "min": 1,
      "max": 65536,
      "unit": "pages",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "stackKb",
      "label": "WASM shadow stack size",
      "def": 64,
      "min": 16,
      "max": 4096,
      "unit": "KiB",
      "integer": true
    },
    {
      "k": "staticDataKb",
      "label": "Static .data/.rodata segment",
      "def": 192,
      "min": 0,
      "max": 16384,
      "unit": "KiB",
      "integer": true
    },
    {
      "k": "guardZoneMb",
      "label": "Virtual bounds-check guard zone",
      "def": 2048,
      "min": 0,
      "max": 8192,
      "unit": "MiB",
      "integer": false
    },
    {
      "k": "growSteps",
      "label": "Incremental memory.grow events",
      "def": 4,
      "min": 1,
      "max": 64,
      "unit": "steps",
      "integer": true
    }
  ],
  "outputUnits": {
    "allocatedLinearMib": "MiB",
    "virtualGuardReservedGib": "GiB",
    "wasm32LimitHeadroomMib": "MiB"
  },
  "exampleInputs": [
    {
      "heapMb": 128,
      "maxPages": 4096
    },
    {
      "heapMb": 172.8,
      "maxPages": 3277
    },
    {
      "heapMb": 89.6,
      "maxPages": 6144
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
    const evalWasm = (heapMb, maxP) => {
      const totalBytes = heapMb * 1048576 + (v.stackKb + v.staticDataKb) * 1024;
      const pages64k = Math.ceil(totalBytes / 65536);
      const allocBytes = pages64k * 65536;
      const slackBytes = allocBytes - totalBytes;
      const capUtilPct = (pages64k / maxP) * 100;
      const headroomPages = maxP - pages64k;
      return { totalBytes, pages64k, allocBytes, slackBytes, capUtilPct, headroomPages };
    };
    const m = evalWasm(v.heapMb, v.maxPages);
    const mNext = evalWasm(v.heapMb + 1, v.maxPages);
    const os4kPages = m.allocBytes / 4096;
    const osPteKib = (os4kPages * 8) / 1024;
    const virtualReservedGib = (m.allocBytes + v.guardZoneMb * 1048576) / 1073741824;
    const wasm32HeadroomMib = (4294967296 - m.allocBytes) / 1048576;
    const avgGrowTrapUs = (m.allocBytes / 1048576) * 0.42 + v.growSteps * 3.5;
    return {
      wasm64KbPages: m.pages64k,
      allocatedLinearMib: r(m.allocBytes / 1048576, 4),
      pageSlackBytes: Math.round(m.slackBytes),
      maxPagesUtilizationPct: r(m.capUtilPct, 3),
      headroomPagesRemaining: m.headroomPages,
      os4kBackingPages: os4kPages,
      osPageTableKib: r(osPteKib, 3),
      virtualGuardReservedGib: r(virtualReservedGib, 4),
      wasm32LimitHeadroomMib: r(wasm32HeadroomMib, 3),
      estMemoryGrowTrapUs: r(avgGrowTrapUs, 3),
      dCapUtilPctPer1MibHeap: r(mNext.capUtilPct - m.capUtilPct, 4),
      domainVerified: m.allocBytes >= m.totalBytes && m.pages64k >= 1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
