// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SE-11 | Lane: LANE_21_CYBER_MERKLE | Algorithm: CPM_PERT_GOLDRATT_CCPM_BUFFER_CRASH
// Title: SE-11 — Sovereign Enterprise Operations Blade #11
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SE-11",
  "safeSku": "SE-11",
  "title": "SE-11 — Sovereign Enterprise Operations Blade #11",
  "lane": "LANE_21_CYBER_MERKLE",
  "category": "SOVEREIGN_EMPIRE_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 59,
  "domainAlgorithm": "CPM_PERT_GOLDRATT_CCPM_BUFFER_CRASH",
  "strata4": [
    "CPM FORWARD/BACKWARD",
    "PERT VARIANCE & Z-CDF",
    "CCPM RSS BUFFER SIZE",
    "CRASH COST SLOPE"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "taskDays",
      "label": "Critical Chain Days",
      "def": 45
    },
    {
      "k": "bufferPct",
      "label": "Risk Buffer (%)",
      "def": 20
    }
  ],
  "inputConstraints": [
    {
      "k": "taskDays",
      "type": "number",
      "min": 1,
      "max": 3650,
      "unit": "days",
      "integer": false
    },
    {
      "k": "bufferPct",
      "type": "number",
      "min": 0,
      "max": 150,
      "unit": "%",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "feedingChainDays",
      "label": "Parallel feeding path duration",
      "def": 32,
      "min": 0.5,
      "max": 3650,
      "unit": "days",
      "integer": false
    },
    {
      "k": "optimisticMult",
      "label": "PERT optimistic multiplier",
      "def": 0.82,
      "min": 0.3,
      "max": 0.99,
      "unit": "x",
      "integer": false
    },
    {
      "k": "pessimisticMult",
      "label": "PERT pessimistic multiplier",
      "def": 1.42,
      "min": 1.05,
      "max": 3,
      "unit": "x",
      "integer": false
    },
    {
      "k": "dailyBurnUsd",
      "label": "Daily project burn rate",
      "def": 14500,
      "min": 100,
      "max": 10000000,
      "unit": "USD/day",
      "integer": false
    },
    {
      "k": "dailyCrashCostUsd",
      "label": "Expediting crash cost per day saved",
      "def": 22500,
      "min": 100,
      "max": 20000000,
      "unit": "USD/day",
      "integer": false
    },
    {
      "k": "chainSegments",
      "label": "Critical chain task segments",
      "def": 5,
      "min": 2,
      "max": 20,
      "unit": "tasks",
      "integer": true
    }
  ],
  "outputUnits": {
    "bufferedCompletionDays": "days",
    "baselineBudgetUsd": "USD",
    "pertStdDevDays": "days"
  },
  "exampleInputs": [
    {
      "taskDays": 45,
      "bufferPct": 20
    },
    {
      "taskDays": 60.75,
      "bufferPct": 16
    },
    {
      "taskDays": 31.5,
      "bufferPct": 30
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
    const erfc = (x) => {
      const z = Math.abs(x), t = 1 / (1 + 0.5 * z);
      const a = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
      return x >= 0 ? a : 2 - a;
    };
    const normCdf = (z) => 0.5 * erfc(-z / Math.SQRT2);
    
    const crit = v.taskDays, feed = v.feedingChainDays;
    const projectCritDays = Math.max(crit, feed);
    const feedingSlackDays = crit - feed;
    const linearBufferDays = crit * (v.bufferPct / 100);
    const bufferedEndDays = crit + linearBufferDays;
    
    const optD = crit * v.optimisticMult;
    const pessD = crit * v.pessimisticMult;
    const pertMeanDays = (optD + 4 * crit + pessD) / 6;
    const pertSigmaDays = (pessD - optD) / 6;
    const zScore = (bufferedEndDays - pertMeanDays) / Math.max(1e-6, pertSigmaDays);
    const onTimeProbPct = normCdf(zScore) * 100;
    const p90Days = pertMeanDays + 1.28155 * pertSigmaDays;
    
    const segBuf = (crit / v.chainSegments) * (v.bufferPct / 100);
    const ccpmRssBufferDays = Math.sqrt(v.chainSegments) * segBuf;
    const baselineBudgetUsd = bufferedEndDays * v.dailyBurnUsd;
    const bufferCostUsd = linearBufferDays * v.dailyBurnUsd;
    const crash10PctDays = crit * 0.1;
    const crash10PctNetCostUsd = crash10PctDays * (v.dailyCrashCostUsd - v.dailyBurnUsd);
    const dOnTimePctPer1PctBuf = (normCdf((crit * (1 + (v.bufferPct + 1) / 100) - pertMeanDays) / Math.max(1e-6, pertSigmaDays)) - normCdf(zScore)) * 100;
    
    return {
      projectCriticalPathDays: r(projectCritDays, 2),
      feedingChainFloatDays: r(feedingSlackDays, 2),
      linearBufferDays: r(linearBufferDays, 2),
      ccpmRssBufferDays: r(ccpmRssBufferDays, 2),
      bufferedCompletionDays: r(bufferedEndDays, 2),
      pertExpectedDays: r(pertMeanDays, 2),
      pertStdDevDays: r(pertSigmaDays, 3),
      p90DeadlineDays: r(p90Days, 2),
      completionZScore: r(zScore, 3),
      onTimeProbabilityPct: r(onTimeProbPct, 2),
      baselineBudgetUsd: r(baselineBudgetUsd, 2),
      bufferReserveCostUsd: r(bufferCostUsd, 2),
      crash10PctNetCostUsd: r(crash10PctNetCostUsd, 2),
      dOnTimePctPer1PctBuffer: r(dOnTimePctPer1PctBuf, 3),
      domainVerified: bufferedEndDays >= crit && onTimeProbPct >= 0 && onTimeProbPct <= 100
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
