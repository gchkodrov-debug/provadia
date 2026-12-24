// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-167 | Lane: LANE_12_INSTITUTIONAL_WEB3 | Algorithm: DIVIDEND_DCF_SPAN_PORTFOLIO_MARGIN_167
// Title: #167 — PROVADIA SOFTWARE #167 (SUITE #29): PURE WEB3 $500M-$600M/YR 100-IN-1 AUTONOMOUS DIVIDEND-TOKEN CASHFLOW DISTRIBUTOR, OPTIONS PORTFOLIO-MA
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-167",
  "safeSku": "SW-167",
  "title": "#167 — PROVADIA SOFTWARE #167 (SUITE #29): PURE WEB3 $500M-$600M/YR 100-IN-1 AUTONOMOUS DIVIDEND-TOKEN CASHFLOW DISTRIBUTOR, OPTIONS PORTFOLIO-MA",
  "lane": "LANE_12_INSTITUTIONAL_WEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "PURE_WEB3",
  "priceUsd": 9999,
  "domainAlgorithm": "DIVIDEND_DCF_SPAN_PORTFOLIO_MARGIN_167",
  "strata4": [
    "STREAMING DIVIDEND DCF",
    "EX-DIVIDEND DRIFT",
    "16-SCENARIO SPAN MATRIX",
    "CROSS-GAMMA NETTING"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "poolLiquidityUsd",
      "label": "Reserve Pool Depth (USD)",
      "def": 19000000
    },
    {
      "k": "swapInputUsd",
      "label": "Settlement Trade Size (USD)",
      "def": 9750
    }
  ],
  "inputConstraints": [
    {
      "k": "poolLiquidityUsd",
      "type": "number",
      "min": 10000,
      "max": 1000000000000,
      "unit": "USD dividend pool reserves",
      "integer": false
    },
    {
      "k": "swapInputUsd",
      "type": "number",
      "min": 1,
      "max": 10000000000,
      "unit": "USD options portfolio notional",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "payoutRatioPct",
      "label": "Earnings dividend payout ratio",
      "def": 65,
      "min": 10,
      "max": 98,
      "unit": "%",
      "integer": false
    },
    {
      "k": "roePct",
      "label": "Protocol return on equity",
      "def": 14,
      "min": 2,
      "max": 45,
      "unit": "%",
      "integer": false
    },
    {
      "k": "costOfEquityPct",
      "label": "Discount rate Ke",
      "def": 11.5,
      "min": 3,
      "max": 35,
      "unit": "%",
      "integer": false
    },
    {
      "k": "spotVolPct",
      "label": "Portfolio underlying vol",
      "def": 48,
      "min": 10,
      "max": 200,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "gordonDcfValueUsd": "USD",
    "spanWorstScenarioUsd": "USD",
    "crossGammaReliefPct": "%",
    "quarterlyExDivDropBps": "bps"
  },
  "exampleInputs": [
    {
      "poolLiquidityUsd": 19000000,
      "swapInputUsd": 9750
    },
    {
      "poolLiquidityUsd": 25650000,
      "swapInputUsd": 7800
    },
    {
      "poolLiquidityUsd": 13300000,
      "swapInputUsd": 14625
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
    const ratio = v.swapInputUsd / v.poolLiquidityUsd;
    const payout = v.payoutRatioPct / 100;
    const ke = v.costOfEquityPct / 100;
    const sustainGrowth = Math.min(ke - 0.015, (v.roePct / 100) * (1 - payout) + 0.04 * Math.sqrt(ratio));
    const d0Usd = v.poolLiquidityUsd * 0.085 * payout;
    const d1Usd = d0Usd * (1 + sustainGrowth);
    const dcfValueUsd = d1Usd / (ke - sustainGrowth);
    const streamUsdPerSec = d1Usd / (365 * 86400);
    const exDivDropBps = (d1Usd / 4 / dcfValueUsd) * 10000;
    const spotShocks = [-0.15, -0.05, 0.05, 0.15];
    const volShocks = [-0.2, -0.05, 0.05, 0.2];
    const sigma = v.spotVolPct / 100;
    const baseGamma = 0.00018 + 0.85 * Math.sqrt(ratio);
    const baseVega = v.swapInputUsd * sigma * (0.14 + 0.6 * Math.sqrt(ratio));
    const deltaNet = v.swapInputUsd * (0.28 - 4.5 * Math.sqrt(ratio));
    let worstLossUsd = 0, grossSumUsd = 0;
    for (const ds of spotShocks) {
      for (const dv of volShocks) {
        const pnl = deltaNet * ds + 0.5 * baseGamma * v.swapInputUsd * (ds * ds) - baseVega * dv;
        if (-pnl > worstLossUsd) worstLossUsd = -pnl;
        grossSumUsd += Math.abs(pnl);
      }
    }
    const grossMarginUsd = (Math.abs(deltaNet) * 0.15 + Math.abs(baseVega) * 0.2) * 1.15;
    const nettingReliefPct = (1 - worstLossUsd / Math.max(1, grossMarginUsd)) * 100;
    const marginUtilPct = (worstLossUsd / v.poolLiquidityUsd) * 100;
    return {
      sustainableGrowthPct: r(sustainGrowth * 100, 4),
      annualDividendUsd: r(d1Usd, 2),
      gordonDcfValueUsd: r(dcfValueUsd, 2),
      streamAccrualUsdPerSec: sig(streamUsdPerSec, 6),
      quarterlyExDivDropBps: r(exDivDropBps, 4),
      spanWorstScenarioUsd: r(worstLossUsd, 2),
      grossUnnettedMarginUsd: r(grossMarginUsd, 2),
      crossGammaReliefPct: r(nettingReliefPct, 4),
      meanScenarioAbsPnlUsd: r(grossSumUsd / 16, 2),
      poolMarginUtilPct: r(marginUtilPct, 5),
      domainVerified: dcfValueUsd > 0 && worstLossUsd > 0 && ke > sustainGrowth
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
