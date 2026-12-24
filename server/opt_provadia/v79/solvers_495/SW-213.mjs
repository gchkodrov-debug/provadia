// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-213 | Lane: LANE_12_INSTITUTIONAL_WEB3 | Algorithm: INTRADAY_TOKENIZED_REPO_NSFR_213
// Title: #213 — PROVADIA Software #213 — SUITE-W3A1-100: $500B–$600B Institutional Tokenized Fund AUM, Intraday Repo & Tri-Party Collateral Mobility 100-in
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-213",
  "safeSku": "SW-213",
  "title": "#213 — PROVADIA Software #213 — SUITE-W3A1-100: $500B–$600B Institutional Tokenized Fund AUM, Intraday Repo & Tri-Party Collateral Mobility 100-in",
  "lane": "LANE_12_INSTITUTIONAL_WEB3",
  "category": "CROWN_JEWEL_SUITE",
  "track": "PURE_WEB3",
  "priceUsd": 26099,
  "domainAlgorithm": "INTRADAY_TOKENIZED_REPO_NSFR_213",
  "strata4": [
    "HAIRCUT CASH LEG",
    "ACT/360 MINUTE INTEREST",
    "BASEL III NSFR RATIO",
    "REHYPOTHECATION VELOCITY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "poolLiquidityUsd",
      "label": "Reserve Pool Depth (USD)",
      "def": 65000000
    },
    {
      "k": "swapInputUsd",
      "label": "Settlement Trade Size (USD)",
      "def": 21250
    }
  ],
  "inputConstraints": [
    {
      "k": "poolLiquidityUsd",
      "type": "number",
      "min": 10000,
      "max": 1000000000000,
      "unit": "USD tri-party fund AUM",
      "integer": false
    },
    {
      "k": "swapInputUsd",
      "type": "number",
      "min": 1,
      "max": 10000000000,
      "unit": "USD intraday repo collateral",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "repoRatePct",
      "label": "GC intraday repo rate",
      "def": 5.15,
      "min": 0.1,
      "max": 18,
      "unit": "%",
      "integer": false
    },
    {
      "k": "tenorMinutes",
      "label": "Intraday settlement term",
      "def": 240,
      "min": 15,
      "max": 1440,
      "unit": "min",
      "integer": true
    },
    {
      "k": "baseHaircutPct",
      "label": "Tri-party collateral haircut",
      "def": 2,
      "min": 0.25,
      "max": 25,
      "unit": "%",
      "integer": false
    },
    {
      "k": "maxRehypoHops",
      "label": "Policy rehypothecation cap",
      "def": 4,
      "min": 1,
      "max": 10,
      "unit": "hops",
      "integer": true
    }
  ],
  "outputUnits": {
    "repoCashLegUsd": "USD",
    "intradayRepoInterestUsd": "USD",
    "baselNsfrPct": "%",
    "savingsVsT2SettlementUsd": "USD"
  },
  "exampleInputs": [
    {
      "poolLiquidityUsd": 65000000,
      "swapInputUsd": 21250
    },
    {
      "poolLiquidityUsd": 87750000,
      "swapInputUsd": 17000
    },
    {
      "poolLiquidityUsd": 45500000,
      "swapInputUsd": 31875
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
    const util = v.swapInputUsd / v.poolLiquidityUsd;
    const effHaircut = (v.baseHaircutPct / 100) + 0.08 * Math.sqrt(util);
    const cashLegUsd = v.swapInputUsd * (1 - effHaircut);
    const act360MinDenom = 360 * 1440;
    const effRatePct = v.repoRatePct + 2.4 * util;
    const intradayInterestUsd = cashLegUsd * (effRatePct / 100) * (v.tenorMinutes / act360MinDenom);
    const varMarginCallUsd = v.swapInputUsd * 0.0085 * (1 + 4 * util);
    const asfUsd = v.poolLiquidityUsd * 0.92 + cashLegUsd * 0.5;
    const rsfUsd = v.poolLiquidityUsd * 0.65 + v.swapInputUsd * 0.15;
    const nsfrPct = (asfUsd / Math.max(1, rsfUsd)) * 100;
    const velMult = (1 - Math.pow(1 - effHaircut, v.maxRehypoHops)) / effHaircut;
    const t2FundingCostUsd = v.swapInputUsd * (effRatePct / 100) * (2 / 360);
    const t0IntradaySavingsUsd = t2FundingCostUsd - intradayInterestUsd;
    const failPenaltyUsd = v.swapInputUsd * Math.max(0.0001, (3.0 - effRatePct) / 100) / 360;
    return {
      effectiveHaircutPct: r(effHaircut * 100, 4),
      repoCashLegUsd: r(cashLegUsd, 2),
      intradayRepoInterestUsd: r(intradayInterestUsd, 5),
      variationMarginShockUsd: r(varMarginCallUsd, 3),
      baselNsfrPct: r(nsfrPct, 4),
      collateralVelocityMult: r(velMult, 4),
      mobilizedCollateralUsd: r(v.swapInputUsd * velMult, 2),
      savingsVsT2SettlementUsd: r(t0IntradaySavingsUsd, 4),
      tmpgFailPenaltyDayUsd: r(failPenaltyUsd, 4),
      repoSpreadBpsOverBase: r((effRatePct - v.repoRatePct) * 100, 4),
      domainVerified: cashLegUsd > 0 && nsfrPct > 100 && t0IntradaySavingsUsd > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
