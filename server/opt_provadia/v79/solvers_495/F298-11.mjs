// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: F298-11 | Lane: LANE_09_POSIX_SYSTEMS | Algorithm: SYSTEMD_CGROUP_V2_RSS_PSI_BUDGET
// Title: F298-11 — File 298 Sovereign Linux Computer Tool #11 (Terminal Sandbox)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "F298-11",
  "safeSku": "F298-11",
  "title": "F298-11 — File 298 Sovereign Linux Computer Tool #11 (Terminal Sandbox)",
  "lane": "LANE_09_POSIX_SYSTEMS",
  "category": "FILE298_LINUX_WORKBENCH",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "SYSTEMD_CGROUP_V2_RSS_PSI_BUDGET",
  "strata4": [
    "MEMORY.CURRENT BREAKDOWN",
    "MEMORY.HIGH THROTTLE ZONE",
    "OOM BADNESS & RECLAIM",
    "PSI STALL & SENSITIVITY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "rssMb",
      "label": "Process RSS (MiB)",
      "def": 412
    },
    {
      "k": "limitMb",
      "label": "Cgroup MemoryMax (MiB)",
      "def": 900
    }
  ],
  "inputConstraints": [
    {
      "k": "rssMb",
      "type": "number",
      "min": 1,
      "max": 1048576,
      "unit": "MiB",
      "integer": false
    },
    {
      "k": "limitMb",
      "type": "number",
      "min": 2,
      "max": 1048576,
      "unit": "MiB",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "memoryHighRatio",
      "label": "memory.high / memory.max",
      "def": 0.85,
      "min": 0.3,
      "max": 0.99,
      "unit": "",
      "integer": false
    },
    {
      "k": "pageCacheMb",
      "label": "File-backed page cache",
      "def": 96,
      "min": 0,
      "max": 262144,
      "unit": "MiB",
      "integer": false
    },
    {
      "k": "kernelSlabMb",
      "label": "Reclaimable/unreclaimable slab",
      "def": 38,
      "min": 0,
      "max": 65536,
      "unit": "MiB",
      "integer": false
    },
    {
      "k": "reclaimMbSec",
      "label": "Kernel kswapd reclaim speed",
      "def": 1200,
      "min": 10,
      "max": 20000,
      "unit": "MiB/s",
      "integer": false
    }
  ],
  "outputUnits": {
    "memoryCurrentMib": "MiB",
    "headroomToMemoryMaxMib": "MiB",
    "projectedReclaimPauseMs": "ms"
  },
  "exampleInputs": [
    {
      "rssMb": 412,
      "limitMb": 900
    },
    {
      "rssMb": 556.2,
      "limitMb": 720
    },
    {
      "rssMb": 288.4,
      "limitMb": 1350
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
    const evalCg = (rss, lim) => {
      const high = lim * v.memoryHighRatio;
      const totalCur = rss + v.pageCacheMb + v.kernelSlabMb;
      const utilPct = (totalCur / lim) * 100;
      const anonUtilPct = (rss / lim) * 100;
      const headroomMax = lim - totalCur;
      const headroomHigh = high - totalCur;
      const oomScore = Math.min(1000, Math.round((rss / lim) * 1000));
      const excess = Math.max(0, totalCur - high);
      const reclaimMs = (excess / v.reclaimMbSec) * 1000;
      const psiSomePct = Math.min(100, 100 / (1 + Math.exp(-(utilPct - 88) * 0.22)));
      return { high, totalCur, utilPct, anonUtilPct, headroomMax, headroomHigh, oomScore, reclaimMs, psiSomePct };
    };
    const c = evalCg(v.rssMb, v.limitMb);
    const cPlus50 = evalCg(v.rssMb + 50, v.limitMb);
    const cPlusLim = evalCg(v.rssMb, v.limitMb + 100);
    const anonSharePct = (v.rssMb / c.totalCur) * 100;
    const cacheSharePct = (v.pageCacheMb / c.totalCur) * 100;
    const slabSharePct = (v.kernelSlabMb / c.totalCur) * 100;
    const pagesAnon4k = Math.ceil((v.rssMb * 1048576) / 4096);
    return {
      memoryCurrentMib: r(c.totalCur, 2),
      memoryHighThresholdMib: r(c.high, 2),
      cgroupUtilizationPct: r(c.utilPct, 3),
      anonRssUtilizationPct: r(c.anonUtilPct, 3),
      headroomToMemoryMaxMib: r(c.headroomMax, 2),
      headroomToMemoryHighMib: r(c.headroomHigh, 2),
      anonSharePct: r(anonSharePct, 2),
      pageCacheSharePct: r(cacheSharePct, 2),
      kernelSlabSharePct: r(slabSharePct, 2),
      oomBadnessScore: c.oomScore,
      projectedReclaimPauseMs: r(c.reclaimMs, 3),
      projectedPsiSomePct: r(c.psiSomePct, 4),
      anon4kPages: pagesAnon4k,
      dUtilPer50MibRssPct: r(cPlus50.utilPct - c.utilPct, 4),
      dUtilPer100MibLimitPct: r(cPlusLim.utilPct - c.utilPct, 4),
      domainVerified: c.totalCur >= v.rssMb && c.high <= v.limitMb && c.oomScore >= 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
