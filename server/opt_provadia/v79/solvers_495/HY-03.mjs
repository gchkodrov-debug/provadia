// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: HY-03 | Lane: LANE_02_HYPERION_UNIT_ECON | Algorithm: BAYESIAN_BETA_BINOMIAL_CTR_REGRET
// Title: HY-03 — Hyper-Creator Deterministic Blade #03
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "HY-03",
  "safeSku": "HY-03",
  "title": "HY-03 — Hyper-Creator Deterministic Blade #03",
  "lane": "LANE_02_HYPERION_UNIT_ECON",
  "category": "HYPER_CREATOR_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 19,
  "domainAlgorithm": "BAYESIAN_BETA_BINOMIAL_CTR_REGRET",
  "strata4": [
    "CONJUGATE BETA PRIOR",
    "POSTERIOR CREDIBLE INTERVAL",
    "P(B>A) & EXPECTED LOSS",
    "POWER & REVENUE LIFT"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "impressionsA",
      "label": "Variant A Impressions",
      "def": 12000
    },
    {
      "k": "clicksB",
      "label": "Variant B Clicks (out of 12000)",
      "def": 960
    }
  ],
  "inputConstraints": [
    {
      "k": "impressionsA",
      "type": "number",
      "min": 100,
      "max": 5000000,
      "unit": "impressions/arm",
      "integer": true
    },
    {
      "k": "clicksB",
      "type": "number",
      "min": 0,
      "max": 5000000,
      "unit": "clicks",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "clicksA",
      "label": "Control variant A clicks",
      "def": 720,
      "min": 0,
      "max": 5000000,
      "unit": "clicks",
      "integer": true
    },
    {
      "k": "priorAlpha",
      "label": "Beta prior alpha",
      "def": 1,
      "min": 0.5,
      "max": 50,
      "unit": "alpha",
      "integer": false
    },
    {
      "k": "priorBeta",
      "label": "Beta prior beta",
      "def": 1,
      "min": 0.5,
      "max": 50,
      "unit": "beta",
      "integer": false
    },
    {
      "k": "valuePerClickUsd",
      "label": "Attributed value per click",
      "def": 1.25,
      "min": 0.05,
      "max": 100,
      "unit": "USD/click",
      "integer": false
    },
    {
      "k": "targetPowerZ",
      "label": "Power quantile (0.8416=80%)",
      "def": 0.8416,
      "min": 0.5,
      "max": 2,
      "unit": "z",
      "integer": false
    }
  ],
  "outputUnits": {
    "posteriorMeanACtrPct": "%",
    "posteriorMeanBCtrPct": "%",
    "revLiftPer100kImpUsd": "USD"
  },
  "exampleInputs": [
    {
      "impressionsA": 12000,
      "clicksB": 960
    },
    {
      "impressionsA": 16200,
      "clicksB": 768
    },
    {
      "impressionsA": 8400,
      "clicksB": 1440
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.clicksB > v.impressionsA) return 'clicksB cannot exceed impressionsA'; if (v.clicksA > v.impressionsA) return 'clicksA cannot exceed impressionsA';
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
    const erf = (x) => {
      const s = x < 0 ? -1 : 1, a = Math.abs(x);
      const t = 1 / (1 + 0.3275911 * a);
      const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a);
      return s * y;
    };
    const phi = (z) => Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
    const Phi = (z) => 0.5 * (1 + erf(z / Math.SQRT2));
    const n = v.impressionsA;
    const aA = v.priorAlpha + v.clicksA, bA = v.priorBeta + (n - v.clicksA);
    const aB = v.priorAlpha + v.clicksB, bB = v.priorBeta + (n - v.clicksB);
    const muA = aA / (aA + bA), muB = aB / (aB + bB);
    const varA = (aA * bA) / (((aA + bA) ** 2) * (aA + bA + 1));
    const varB = (aB * bB) / (((aB + bB) ** 2) * (aB + bB + 1));
    const diff = muB - muA;
    const seDiff = Math.sqrt(Math.max(1e-12, varA + varB));
    const zPost = diff / seDiff;
    const probBGtA = Phi(zPost);
    const expectedLossChooseB = seDiff * (phi(zPost) - zPost * Phi(-zPost));
    const expectedLossChooseA = seDiff * (phi(zPost) + zPost * Phi(zPost));
    const pPool = (v.clicksA + v.clicksB) / (2 * n);
    const sePool = Math.sqrt(Math.max(1e-12, 2 * pPool * (1 - pPool) / n));
    const zFreq = (v.clicksB / n - v.clicksA / n) / sePool;
    const pValTwoSided = 2 * (1 - Phi(Math.abs(zFreq)));
    const relLiftPct = ((muB - muA) / Math.max(1e-9, muA)) * 100;
    const effGap = Math.max(0.0005, Math.abs(muB - muA));
    const nReq80 = Math.ceil(((1.96 + v.targetPowerZ) ** 2) * (muA * (1 - muA) + muB * (1 - muB)) / (effGap * effGap));
    const revLift100kUsd = (muB - muA) * 100000 * v.valuePerClickUsd;
    const klTerm = (k, tot, p) => (k > 0 ? k * Math.log((k / tot) / Math.max(1e-12, p)) : 0);
    const gStat = 2 * (klTerm(v.clicksA, n, pPool) + klTerm(n - v.clicksA, n, 1 - pPool) + klTerm(v.clicksB, n, pPool) + klTerm(n - v.clicksB, n, 1 - pPool));
    return {
      posteriorMeanACtrPct: r(muA * 100, 4),
      posteriorMeanBCtrPct: r(muB * 100, 4),
      posteriorB95CiLowPct: r(Math.max(0, muB - 1.96 * Math.sqrt(varB)) * 100, 4),
      posteriorB95CiHighPct: r(Math.min(1, muB + 1.96 * Math.sqrt(varB)) * 100, 4),
      relativeLiftPct: r(relLiftPct, 2),
      probBGreaterThanAPct: r(probBGtA * 100, 3),
      expectedLossPickBBps: sig(Math.max(1e-12, expectedLossChooseB) * 10000, 5),
      expectedLossPickABps: r(Math.max(0, expectedLossChooseA) * 10000, 3),
      frequentistZScore: r(zFreq, 4),
      twoSidedPValue: sig(Math.max(1e-15, pValTwoSided), 5),
      gTestLikelihoodRatio: r(gStat, 3),
      samplePerArmForPower: nReq80,
      revLiftPer100kImpUsd: r(revLift100kUsd, 2),
      domainVerified: probBGtA >= 0 && probBGtA <= 1 && nReq80 > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
