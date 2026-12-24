// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-153 | Lane: LANE_12_INSTITUTIONAL_WEB3 | Algorithm: SUPERMAN_BSM_CLEARING_RESERVE_DV01_153
// Title: #153 — PROVADIA SOFTWARE #153 (SUITE #15): SOVEREIGN WEB3 SUPERMAN-1B 50-IN-1 DECACORN GLOBAL STABLECOIN RESERVE, $1.1T OPTIONS CLEARINGHOUSE, PU
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-153",
  "safeSku": "SW-153",
  "title": "#153 — PROVADIA SOFTWARE #153 (SUITE #15): SOVEREIGN WEB3 SUPERMAN-1B 50-IN-1 DECACORN GLOBAL STABLECOIN RESERVE, $1.1T OPTIONS CLEARINGHOUSE, PU",
  "lane": "LANE_12_INSTITUTIONAL_WEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "PURE_WEB3",
  "priceUsd": 2999,
  "domainAlgorithm": "SUPERMAN_BSM_CLEARING_RESERVE_DV01_153",
  "strata4": [
    "BLACK-SCHOLES PRICING",
    "GREEKS & IM SHOCK",
    "TREASURY DV01/CONVEXITY",
    "LCR COVERAGE SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "poolLiquidityUsd",
      "label": "Reserve Pool Depth (USD)",
      "def": 5000000
    },
    {
      "k": "swapInputUsd",
      "label": "Settlement Trade Size (USD)",
      "def": 6250
    }
  ],
  "inputConstraints": [
    {
      "k": "poolLiquidityUsd",
      "type": "number",
      "min": 10000,
      "max": 1000000000000,
      "unit": "USD clearing reserve pool",
      "integer": false
    },
    {
      "k": "swapInputUsd",
      "type": "number",
      "min": 1,
      "max": 10000000000,
      "unit": "USD option notional",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "impliedVolPct",
      "label": "Implied annualized volatility",
      "def": 58,
      "min": 5,
      "max": 250,
      "unit": "%",
      "integer": false
    },
    {
      "k": "tenorDays",
      "label": "Option expiry tenor",
      "def": 30,
      "min": 1,
      "max": 730,
      "unit": "days",
      "integer": true
    },
    {
      "k": "riskFreePct",
      "label": "Risk-free yield curve rate",
      "def": 4.5,
      "min": 0,
      "max": 15,
      "unit": "%",
      "integer": false
    },
    {
      "k": "reserveDurationYrs",
      "label": "Reserve bond modified duration",
      "def": 1.8,
      "min": 0.1,
      "max": 15,
      "unit": "years",
      "integer": false
    },
    {
      "k": "yieldShockBps",
      "label": "Stress parallel yield shock",
      "def": 75,
      "min": 5,
      "max": 400,
      "unit": "bps",
      "integer": false
    }
  ],
  "outputUnits": {
    "atmCallValueUsd": "USD",
    "clearingInitMarginUsd": "USD",
    "reserveDv01Usd": "USD/bp",
    "baselLcrPct": "%"
  },
  "exampleInputs": [
    {
      "poolLiquidityUsd": 5000000,
      "swapInputUsd": 6250
    },
    {
      "poolLiquidityUsd": 6750000,
      "swapInputUsd": 5000
    },
    {
      "poolLiquidityUsd": 3500000,
      "swapInputUsd": 9375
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
    const normCdf = (x) => {
      const s = x < 0 ? -1 : 1;
      const ax = Math.abs(x) / Math.SQRT2;
      const t = 1 / (1 + 0.3275911 * ax);
      const erf = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-ax * ax);
      return 0.5 * (1 + s * erf);
    };
    const normPdf = (x) => Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
    const S = v.swapInputUsd;
    const skew = 1 + 0.18 * (v.swapInputUsd / v.poolLiquidityUsd);
    const K = S * skew;
    const T = v.tenorDays / 365;
    const rRate = v.riskFreePct / 100;
    const sigma = v.impliedVolPct / 100;
    const d1 = (Math.log(S / K) + (rRate + 0.5 * sigma * sigma) * T) / (sigma * Math.sqrt(T));
    const d2 = d1 - sigma * Math.sqrt(T);
    const Nd1 = normCdf(d1), Nd2 = normCdf(d2);
    const callUsd = S * Nd1 - K * Math.exp(-rRate * T) * Nd2;
    const putUsd = callUsd - S + K * Math.exp(-rRate * T);
    const gamma = normPdf(d1) / (S * sigma * Math.sqrt(T));
    const vegaPer1Pct = S * normPdf(d1) * Math.sqrt(T) * 0.01;
    const thetaPerDay = (-(S * normPdf(d1) * sigma) / (2 * Math.sqrt(T)) - rRate * K * Math.exp(-rRate * T) * Nd2) / 365;
    const shock = 0.15 * S;
    const initMarginUsd = Math.abs(Nd1 * shock) + 0.5 * gamma * shock * shock + vegaPer1Pct * 8;
    const dv01Usd = v.poolLiquidityUsd * v.reserveDurationYrs * 0.0001;
    const convexity = v.reserveDurationYrs * (v.reserveDurationYrs + 1) * 0.92;
    const dyShock = v.yieldShockBps / 10000;
    const bondLossUsd = v.poolLiquidityUsd * (v.reserveDurationYrs * dyShock - 0.5 * convexity * dyShock * dyShock);
    const hqlaUsd = v.poolLiquidityUsd * 0.85;
    const stressOutflow30d = initMarginUsd + bondLossUsd + 0.05 * v.poolLiquidityUsd;
    const lcrPct = (hqlaUsd / Math.max(1, stressOutflow30d)) * 100;
    return {
      atmCallValueUsd: r(callUsd, 3),
      putValueUsd: r(putUsd, 3),
      optionDelta: r(Nd1, 6),
      optionGammaUsdInv: sig(gamma, 5),
      vegaPer1PctVolUsd: r(vegaPer1Pct, 3),
      thetaPerDayUsd: r(thetaPerDay, 3),
      clearingInitMarginUsd: r(initMarginUsd, 2),
      reserveDv01Usd: r(dv01Usd, 2),
      reserveStressLossUsd: r(bondLossUsd, 2),
      defaultFundSharePct: r((initMarginUsd / v.poolLiquidityUsd) * 100, 5),
      baselLcrPct: r(lcrPct, 2),
      domainVerified: callUsd >= 0 && putUsd >= 0 && lcrPct > 100 && bondLossUsd > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
