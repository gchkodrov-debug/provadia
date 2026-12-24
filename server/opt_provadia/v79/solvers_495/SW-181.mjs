// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-181 | Lane: LANE_12_INSTITUTIONAL_WEB3 | Algorithm: PENDLE_LOGIT_PT_YT_YIELD_AMM_181
// Title: #181 — PROVADIA BUILT SOFTWARE #181 (SUITE #43 / SUITE-W3D3-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-181",
  "safeSku": "SW-181",
  "title": "#181 — PROVADIA BUILT SOFTWARE #181 (SUITE #43 / SUITE-W3D3-100)",
  "lane": "LANE_12_INSTITUTIONAL_WEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "PURE_WEB3",
  "priceUsd": 10999,
  "domainAlgorithm": "PENDLE_LOGIT_PT_YT_YIELD_AMM_181",
  "strata4": [
    "TIME-DECAY RATE SCALAR",
    "LOGIT AMM EXCHANGE RATE",
    "PT/YT IMPLIED APY",
    "PULL-TO-PAR DV01"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "poolLiquidityUsd",
      "label": "Reserve Pool Depth (USD)",
      "def": 33000000
    },
    {
      "k": "swapInputUsd",
      "label": "Settlement Trade Size (USD)",
      "def": 13250
    }
  ],
  "inputConstraints": [
    {
      "k": "poolLiquidityUsd",
      "type": "number",
      "min": 10000,
      "max": 1000000000000,
      "unit": "USD PT/SY pool liquidity",
      "integer": false
    },
    {
      "k": "swapInputUsd",
      "type": "number",
      "min": 1,
      "max": 10000000000,
      "unit": "USD yield-tokenization trade",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "maturityDays",
      "label": "Days remaining to maturity",
      "def": 180,
      "min": 7,
      "max": 1095,
      "unit": "days",
      "integer": true
    },
    {
      "k": "scalarRoot",
      "label": "Pendle initial rateScalar anchor",
      "def": 50,
      "min": 5,
      "max": 300,
      "unit": "scalar",
      "integer": false
    },
    {
      "k": "baseImpliedApyPct",
      "label": "Market anchor implied APY",
      "def": 8.4,
      "min": 0.5,
      "max": 60,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "impliedApyAfterPct": "%",
    "pullToParBpsPerDay": "bps/d",
    "ptPositionDv01Usd": "USD/bp",
    "logitSlippageBps": "bps"
  },
  "exampleInputs": [
    {
      "poolLiquidityUsd": 33000000,
      "swapInputUsd": 13250
    },
    {
      "poolLiquidityUsd": 44550000,
      "swapInputUsd": 10600
    },
    {
      "poolLiquidityUsd": 23100000,
      "swapInputUsd": 19875
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.swapInputUsd >= v.poolLiquidityUsd * 0.45) return 'trade exceeds 45% of PT/SY pool';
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
    const tYrs = v.maturityDays / 365;
    const rateScalar = v.scalarRoot / Math.sqrt(tYrs);
    const anchorRate = 1 + (v.baseImpliedApyPct / 100);
    const ptShare0 = 0.51;
    const logitRate = (p) => Math.log(p / (1 - p)) / rateScalar + anchorRate;
    const rate0 = logitRate(ptShare0);
    const ptPrice0 = Math.pow(rate0, -tYrs);
    const dpShift = (v.swapInputUsd / v.poolLiquidityUsd) * 0.85;
    const ptShare1 = Math.min(0.95, Math.max(0.05, ptShare0 + dpShift));
    const rate1 = logitRate(ptShare1);
    const ptPrice1 = Math.pow(rate1, -tYrs);
    const impliedApyBeforePct = (rate0 - 1) * 100;
    const impliedApyAfterPct = (rate1 - 1) * 100;
    const impliedApyShiftBps = (impliedApyAfterPct - impliedApyBeforePct) * 100;
    const ytPrice1 = 1 - ptPrice1;
    const ytLeverageMult = 1 / Math.max(1e-5, ytPrice1);
    const ptUnitsOut = v.swapInputUsd / ((ptPrice0 + ptPrice1) * 0.5);
    const fixedMaturityProfitUsd = ptUnitsOut - v.swapInputUsd;
    const pullToParBpsDay = ((1 - ptPrice1) / v.maturityDays) * 10000;
    const ptDv01Usd = ptUnitsOut * ptPrice1 * tYrs * 0.0001;
    const swapSlippageBps = ((ptPrice1 / ptPrice0) - 1) * 10000;
    return {
      ptPriceAfter: r(ptPrice1, 7),
      ytPriceAfter: r(ytPrice1, 7),
      impliedApyAfterPct: r(impliedApyAfterPct, 5),
      impliedApyShiftBps: r(impliedApyShiftBps, 4),
      ytImpliedLeverageX: r(ytLeverageMult, 4),
      ptUnitsPurchased: r(ptUnitsOut, 3),
      fixedMaturityGainUsd: r(fixedMaturityProfitUsd, 3),
      pullToParBpsPerDay: r(pullToParBpsDay, 5),
      ptPositionDv01Usd: r(ptDv01Usd, 5),
      logitSlippageBps: r(swapSlippageBps, 4),
      domainVerified: ptPrice1 > 0 && ptPrice1 < 1 && ytLeverageMult > 1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
