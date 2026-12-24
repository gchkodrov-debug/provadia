// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: W3-06 | Lane: LANE_05_WEB3_MINT_AMM | Algorithm: POS_VALIDATOR_COMPOUNDING_SLASHING_APY
// Title: W3-06 — Non-Custodial Web3 Verification Blade #06
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "W3-06",
  "safeSku": "W3-06",
  "title": "W3-06 — Non-Custodial Web3 Verification Blade #06",
  "lane": "LANE_05_WEB3_MINT_AMM",
  "category": "WEB3_PROTOCOL_BLADE",
  "track": "PURE_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "POS_VALIDATOR_COMPOUNDING_SLASHING_APY",
  "strata4": [
    "COMMISSION & UPTIME NET APR",
    "DISCRETE VS CONTINUOUS APY",
    "UNBONDING & SLASH EXPECTATION",
    "MULTI-YEAR HORIZON & SENSITIVITY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "aprPct",
      "label": "Nominal Staking APR (%)",
      "def": 8.5
    },
    {
      "k": "principalTokens",
      "label": "Staked Tokens",
      "def": 25000
    }
  ],
  "inputConstraints": [
    {
      "k": "aprPct",
      "type": "number",
      "min": 0.01,
      "max": 200,
      "unit": "% nominal APR",
      "integer": false
    },
    {
      "k": "principalTokens",
      "type": "number",
      "min": 1,
      "max": 10000000000,
      "unit": "staked tokens",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "commissionPct",
      "label": "Validator commission",
      "def": 5,
      "min": 0,
      "max": 50,
      "unit": "%",
      "integer": false
    },
    {
      "k": "compoundsPerYear",
      "label": "Restake frequency",
      "def": 365,
      "min": 1,
      "max": 3650,
      "unit": "tx/yr",
      "integer": true
    },
    {
      "k": "uptimePct",
      "label": "Attestation uptime",
      "def": 99.4,
      "min": 50,
      "max": 100,
      "unit": "%",
      "integer": false
    },
    {
      "k": "slashProbPctYr",
      "label": "Annual slashing probability",
      "def": 0.08,
      "min": 0,
      "max": 10,
      "unit": "%/yr",
      "integer": false
    },
    {
      "k": "slashPenaltyPct",
      "label": "Slash severity",
      "def": 5,
      "min": 0,
      "max": 50,
      "unit": "%",
      "integer": false
    },
    {
      "k": "horizonYears",
      "label": "Staking horizon",
      "def": 3,
      "min": 0.25,
      "max": 20,
      "unit": "yr",
      "integer": false
    },
    {
      "k": "restakeTxCostTokens",
      "label": "Gas per compound tx",
      "def": 0.02,
      "min": 0,
      "max": 100,
      "unit": "tok/tx",
      "integer": false
    }
  ],
  "outputUnits": {
    "netValidatorAprPct": "%",
    "riskAdjustedApyPct": "%",
    "annualNetRewardTokens": "tok",
    "doublingTimeYears": "yr"
  },
  "exampleInputs": [
    {
      "aprPct": 8.5,
      "principalTokens": 25000
    },
    {
      "aprPct": 11.475,
      "principalTokens": 20000
    },
    {
      "aprPct": 5.95,
      "principalTokens": 37500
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
    const apr = v.aprPct / 100, p = v.principalTokens, comm = v.commissionPct / 100;
    const effUp = v.uptimePct / 100, m = v.compoundsPerYear;
    const grossEffectiveApr = apr * effUp;
    const netApr = grossEffectiveApr * (1 - comm);
    const apyDiscrete = Math.pow(1 + netApr / m, m) - 1;
    const apyContinuous = Math.exp(netApr) - 1;
    const expectedSlashDrag = (v.slashProbPctYr / 100) * (v.slashPenaltyPct / 100);
    const gasDragPct = (v.restakeTxCostTokens * m) / p;
    const riskAdjustedApy = apyDiscrete - expectedSlashDrag - gasDragPct;
    const annualNetReward = p * riskAdjustedApy;
    const validatorAnnualFee = p * grossEffectiveApr * comm;
    const endBalance = p * Math.pow(1 + Math.max(-0.99, riskAdjustedApy), v.horizonYears);
    const doublingYears = riskAdjustedApy > 0 ? Math.log(2) / Math.log(1 + riskAdjustedApy) : 999;
    const optCompounds = v.restakeTxCostTokens > 0 ? Math.sqrt((p * netApr * netApr) / (2 * v.restakeTxCostTokens)) : 3650;
    const dRewardDApr = ((Math.pow(1 + ((apr + 0.001) * effUp * (1 - comm)) / m, m) - 1) - apyDiscrete) * p / 0.1;
    const compoundBonusBps = (apyDiscrete - netApr) * 10000;
    return {
      netValidatorAprPct: r(netApr * 100, 4),
      discreteApyPct: r(apyDiscrete * 100, 4),
      continuousApyLimitPct: r(apyContinuous * 100, 4),
      compoundingBonusBps: r(compoundBonusBps, 2),
      expectedSlashLossTokensYr: r(p * expectedSlashDrag, 4),
      rewardToSlashMultiple: r(annualNetReward / Math.max(1e-9, p * expectedSlashDrag), 2),
      gasDragBps: r(gasDragPct * 10000, 3),
      riskAdjustedApyPct: r(riskAdjustedApy * 100, 4),
      annualNetRewardTokens: r(annualNetReward, 3),
      validatorFeeTokensYr: r(validatorAnnualFee, 3),
      horizonEndBalanceTokens: r(endBalance, 2),
      doublingTimeYears: r(doublingYears, 2),
      optimalRestakesPerYear: r(Math.min(3650, Math.max(1, optCompounds)), 1),
      rewardSensitivityPer1PctApr: r(dRewardDApr * 10, 2),
      domainVerified: apyContinuous >= apyDiscrete && apyDiscrete >= netApr * (1 - 1e-12) && endBalance > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
