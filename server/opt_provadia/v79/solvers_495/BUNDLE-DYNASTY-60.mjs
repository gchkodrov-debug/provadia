// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: BUNDLE-DYNASTY-60 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: DYNASTY_60_THREE_SUITE_USL_ORCHESTRATOR
// Title: Dynasty 60-Blade Master Pack (3 Super-Suites)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "BUNDLE-DYNASTY-60",
  "safeSku": "BUNDLE-DYNASTY-60",
  "title": "Dynasty 60-Blade Master Pack (3 Super-Suites)",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "SUPER_SUITE_BUNDLE",
  "track": "NON_WEB3",
  "priceUsd": 899,
  "domainAlgorithm": "DYNASTY_60_THREE_SUITE_USL_ORCHESTRATOR",
  "strata4": [
    "3-SUITE WORKLOAD SPLIT",
    "USL THROUGHPUT MODEL",
    "M/M/C QUEUE LATENCY",
    "CAPACITY & COST SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "workloadUnits",
      "label": "Enterprise Workload Units",
      "def": 600
    },
    {
      "k": "scaleMultiplier",
      "label": "Scale Multiplier",
      "def": 1
    }
  ],
  "inputConstraints": [
    {
      "k": "workloadUnits",
      "type": "number",
      "min": 10,
      "max": 100000,
      "unit": "batch jobs/hr",
      "integer": false
    },
    {
      "k": "scaleMultiplier",
      "type": "number",
      "min": 1,
      "max": 500,
      "unit": "tenant clusters",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "bundlePriceUsd",
      "label": "Pack license price",
      "def": 899,
      "min": 100,
      "max": 50000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "workersPerCluster",
      "label": "Dispatch workers per cluster",
      "def": 6,
      "min": 1,
      "max": 64,
      "unit": "workers",
      "integer": true
    },
    {
      "k": "contentionSigma",
      "label": "USL serialization fraction",
      "def": 0.04,
      "min": 0.001,
      "max": 0.5,
      "unit": "ratio",
      "integer": false
    },
    {
      "k": "coherencyKappa",
      "label": "USL coherency delay factor",
      "def": 0.002,
      "min": 0,
      "max": 0.1,
      "unit": "ratio",
      "integer": false
    },
    {
      "k": "serviceTimeSec",
      "label": "Mean blade job service time",
      "def": 12,
      "min": 0.5,
      "max": 300,
      "unit": "s",
      "integer": false
    }
  ],
  "outputUnits": {
    "effectiveCapacityJobsHr": "jobs/hr",
    "queueUtilizationPct": "%",
    "meanQueueWaitSec": "s",
    "totalLatencySec": "s",
    "clusterRssMemoryGib": "GiB",
    "amortizedCostUsdPer1kJobs": "USD/1k jobs"
  },
  "exampleInputs": [
    {
      "workloadUnits": 600,
      "scaleMultiplier": 1
    },
    {
      "workloadUnits": 810,
      "scaleMultiplier": 2
    },
    {
      "workloadUnits": 420,
      "scaleMultiplier": 4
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
    const jobsHr = v.workloadUnits;
    const clusters = v.scaleMultiplier;
    const bladeCount = 60;
    const suiteSplit = [
      { name: 'finance', jobs: jobsHr * 0.36, ramMb: 190 },
      { name: 'cad', jobs: jobsHr * 0.34, ramMb: 420 },
      { name: 'ops', jobs: jobsHr * 0.30, ramMb: 260 }
    ];
    const totalWorkers = clusters * v.workersPerCluster;
    const uslGain = (n) => n / (1 + v.contentionSigma * (n - 1) + v.coherencyKappa * n * (n - 1));
    const capacityFactor = uslGain(totalWorkers);
    const serviceRatePerWorkerHr = 3600 / v.serviceTimeSec;
    const effectiveCapHr = serviceRatePerWorkerHr * capacityFactor;
    const rho = jobsHr / Math.max(1e-9, effectiveCapHr);
    const erlangQueue = (rLoad, c) => {
      const u = Math.min(0.995, rLoad);
      const a = u * c;
      let sum = 1, term = 1;
      for (let k = 1; k < c; k++) { term *= a / k; sum += term; }
      const tail = (term * (a / c)) / Math.max(1e-6, 1 - u);
      const pWait = tail / (sum + tail);
      return pWait * (v.serviceTimeSec / Math.max(1, c * (1 - u)));
    };
    const waitSec = erlangQueue(rho, Math.min(totalWorkers, 64));
    const rssGib = suiteSplit.reduce((acc, s) => acc + (s.ramMb * clusters * 20) / (bladeCount * 1024), 0) + (jobsHr * 0.0018);
    const amortizedUsdPer1kJobs = (v.bundlePriceUsd / (jobsHr * 24 * 365)) * 1000;
    const peakUslN = Math.sqrt((1 - v.contentionSigma) / Math.max(1e-6, v.coherencyKappa)) * (1 + 0.005 * clusters);
    const dCapPerCluster = uslGain(totalWorkers + v.workersPerCluster) - capacityFactor;
    return {
      financeSuiteJobsHr: r(suiteSplit[0].jobs, 2),
      cadSuiteJobsHr: r(suiteSplit[1].jobs, 2),
      opsSuiteJobsHr: r(suiteSplit[2].jobs, 2),
      uslSpeedupFactor: r(capacityFactor, 4),
      effectiveCapacityJobsHr: r(effectiveCapHr, 1),
      queueUtilizationPct: r(rho * 100, 3),
      meanQueueWaitSec: r(waitSec, 3),
      totalLatencySec: r(v.serviceTimeSec + waitSec, 3),
      clusterRssMemoryGib: r(rssGib, 3),
      effectiveWorkerHeadroom: r(peakUslN - totalWorkers, 2),
      marginalSpeedupPerCluster: r(dCapPerCluster, 4),
      amortizedCostUsdPer1kJobs: sig(amortizedUsdPer1kJobs, 5),
      domainVerified: effectiveCapHr > 0 && rssGib > 0 && waitSec >= 0 && capacityFactor > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
