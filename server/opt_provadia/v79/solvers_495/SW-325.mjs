// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-325 | Lane: LANE_28_AI_AST_FOUNDRY | Algorithm: RLVR_325_MINHASH_LSH_GRPO_DISTILL
// Title: #325 (SUITE-AIFACTORY-RLVR-DATA-100) — SUITE-AIFACTORY-RLVR-DATA-100 ($5B-$10B Model-Forge Dataset, 64-Bit SimHash/MinHash Dedup, KL Logit Distillation & GRPO Verifiable Reward Factory)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-325",
  "safeSku": "SW-325",
  "title": "#325 (SUITE-AIFACTORY-RLVR-DATA-100) — SUITE-AIFACTORY-RLVR-DATA-100 ($5B-$10B Model-Forge Dataset, 64-Bit SimHash/MinHash Dedup, KL Logit Distillation & GRPO Verifiable Reward Factory)",
  "lane": "LANE_28_AI_AST_FOUNDRY",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 79999,
  "domainAlgorithm": "RLVR_325_MINHASH_LSH_GRPO_DISTILL",
  "strata4": [
    "MINHASH LSH S-CURVE",
    "GRPO ROLLOUT TOKENS",
    "TOPK LOGIT DISTILLATION",
    "THROUGHPUT SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "moduleNodes",
      "label": "Capability Nodes",
      "def": 500
    },
    {
      "k": "parallelWorkers",
      "label": "DAG Parallel Workers",
      "def": 8
    }
  ],
  "inputConstraints": [
    {
      "k": "moduleNodes",
      "type": "number",
      "min": 10,
      "max": 50000,
      "unit": "thousand prompts (k)",
      "integer": true
    },
    {
      "k": "parallelWorkers",
      "type": "number",
      "min": 1,
      "max": 512,
      "unit": "GRPO rollout workers",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "groupSizeG",
      "label": "Completions sampled per prompt",
      "def": 8,
      "min": 2,
      "max": 64,
      "unit": "",
      "integer": true
    },
    {
      "k": "tokensPerSample",
      "label": "Mean completion tokens",
      "def": 640,
      "min": 32,
      "max": 8192,
      "unit": "",
      "integer": true
    },
    {
      "k": "lshBandsB",
      "label": "MinHash LSH bands",
      "def": 16,
      "min": 4,
      "max": 64,
      "unit": "",
      "integer": true
    },
    {
      "k": "rowsPerBandR",
      "label": "MinHash rows per band",
      "def": 8,
      "min": 2,
      "max": 32,
      "unit": "",
      "integer": true
    },
    {
      "k": "topKLogits",
      "label": "Distilled sparse logits per token",
      "def": 128,
      "min": 16,
      "max": 2048,
      "unit": "",
      "integer": true
    },
    {
      "k": "workerTokPerSec",
      "label": "Rollout decode speed per worker",
      "def": 1850,
      "min": 50,
      "max": 50000,
      "unit": "tok/s",
      "integer": false
    }
  ],
  "outputUnits": {
    "lshDetectionProbPct": "%",
    "deduplicatedRetentionPct": "%",
    "rolloutWallHours": "hrs",
    "sparseTopKLogitsGib": "GiB"
  },
  "exampleInputs": [
    {
      "moduleNodes": 500,
      "parallelWorkers": 8
    },
    {
      "moduleNodes": 675,
      "parallelWorkers": 6
    },
    {
      "moduleNodes": 350,
      "parallelWorkers": 12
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
    const prompts = v.moduleNodes * 1000;
    const workers = v.parallelWorkers;
    const baseJaccard = Math.min(0.95, 0.58 + 0.04 * Math.log10(prompts / 1000));
    const lshCatchProb = 1 - Math.pow(1 - Math.pow(baseJaccard, v.rowsPerBandR), v.lshBandsB);
    const dupFrac = Math.min(0.45, 0.06 + 0.03 * Math.log10(prompts / 1000)) * lshCatchProb;
    const uniquePrompts = Math.round(prompts * (1 - dupFrac));
    const totalRolloutTokens = uniquePrompts * v.groupSizeG * v.tokensPerSample;
    const fleetTokSec = workers * v.workerTokPerSec * (1 - 0.0004 * workers);
    const rolloutHours = totalRolloutTokens / (Math.max(1, fleetTokSec) * 3600);
    const advantageVarScale = Math.sqrt(v.groupSizeG / (v.groupSizeG - 1)) * (1 + 0.01 * Math.log2(workers));
    const sparseLogitsGib = (totalRolloutTokens * v.topKLogits * 2) / (1024 ** 3);
    const denseLogitsGib = (totalRolloutTokens * 128256 * 2) / (1024 ** 3);
    const rolloutHoursPlus2 = totalRolloutTokens / (Math.max(1, (workers + 2) * v.workerTokPerSec * (1 - 0.0004 * (workers + 2))) * 3600);
    return {
      lshDetectionProbPct: r(lshCatchProb * 100, 3),
      deduplicatedRetentionPct: r((uniquePrompts / prompts) * 100, 3),
      uniquePromptsKept: uniquePrompts,
      totalGrpoTokensM: r(totalRolloutTokens / 1e6, 3),
      fleetRolloutTokPerSec: r(fleetTokSec, 1),
      rolloutWallHours: r(rolloutHours, 3),
      grpoAdvantageScale: r(advantageVarScale, 5),
      sparseTopKLogitsGib: r(sparseLogitsGib, 2),
      distillStorageSavedGib: r(denseLogitsGib - sparseLogitsGib, 2),
      hoursSavedPer2Workers: r(rolloutHours - rolloutHoursPlus2, 4),
      domainVerified: uniquePrompts > 0 && rolloutHours > 0 && sparseLogitsGib < denseLogitsGib
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
