// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-211 | Lane: LANE_12_INSTITUTIONAL_WEB3 | Algorithm: DIAMOND_DYBVIG_BANK_RUN_LVAR_211
// Title: #211 — PROVADIA Software #211 (Suite #73 — SUITE-W3T4-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-211",
  "safeSku": "SW-211",
  "title": "#211 — PROVADIA Software #211 (Suite #73 — SUITE-W3T4-100)",
  "lane": "LANE_12_INSTITUTIONAL_WEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "PURE_WEB3",
  "priceUsd": 22999,
  "domainAlgorithm": "DIAMOND_DYBVIG_BANK_RUN_LVAR_211",
  "strata4": [
    "MULTI-EPOCH PANIC CASCADE",
    "LIQUID VS RWA FIRE-SALE",
    "BDS LIQUIDITY-ADJ VAR",
    "RECOVERY NAV SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "poolLiquidityUsd",
      "label": "Reserve Pool Depth (USD)",
      "def": 63000000
    },
    {
      "k": "swapInputUsd",
      "label": "Settlement Trade Size (USD)",
      "def": 20750
    }
  ],
  "inputConstraints": [
    {
      "k": "poolLiquidityUsd",
      "type": "number",
      "min": 10000,
      "max": 1000000000000,
      "unit": "USD deposit pool reserve",
      "integer": false
    },
    {
      "k": "swapInputUsd",
      "type": "number",
      "min": 1,
      "max": 10000000000,
      "unit": "USD initial day-1 withdrawal",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "liquidCashPct",
      "label": "Tier-0 instant cash share",
      "def": 32,
      "min": 5,
      "max": 80,
      "unit": "%",
      "integer": false
    },
    {
      "k": "fireSaleHaircutPct",
      "label": "Illiquid RWA fire-sale discount",
      "def": 8.5,
      "min": 0.5,
      "max": 40,
      "unit": "%",
      "integer": false
    },
    {
      "k": "panicElasticity",
      "label": "Redemption contagion elasticity",
      "def": 1.25,
      "min": 0.2,
      "max": 3,
      "unit": "exponent",
      "integer": false
    },
    {
      "k": "dailyAssetVolPct",
      "label": "Portfolio daily return vol",
      "def": 1.4,
      "min": 0.1,
      "max": 15,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "fireSaleLossUsd": "USD",
    "liquidityAdjustedVarUsd": "USD",
    "recoveryNavPct": "%"
  },
  "exampleInputs": [
    {
      "poolLiquidityUsd": 63000000,
      "swapInputUsd": 20750
    },
    {
      "poolLiquidityUsd": 85050000,
      "swapInputUsd": 16600
    },
    {
      "poolLiquidityUsd": 44100000,
      "swapInputUsd": 31125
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
    let cashUsd = v.poolLiquidityUsd * (v.liquidCashPct / 100);
    let illiqUsd = v.poolLiquidityUsd - cashUsd;
    let flow = Math.max(v.swapInputUsd, v.poolLiquidityUsd * Math.min(0.22, Math.sqrt(v.swapInputUsd / v.poolLiquidityUsd) * 3.8));
    let totalRedeemed = 0, fireSaleLoss = 0, day1Ratio = 0, cashExhaustDay = 0;
    const haircut = v.fireSaleHaircutPct / 100;
    for (let day = 1; day <= 7; day++) {
      const nav = cashUsd + illiqUsd;
      const req = Math.min(nav * 0.45, flow);
      if (day === 1) day1Ratio = req / nav;
      if (req <= cashUsd) {
        cashUsd -= req;
      } else {
        if (cashExhaustDay === 0) cashExhaustDay = (day - 1) + cashUsd / Math.max(1, req);
        const gap = req - cashUsd;
        cashUsd = 0;
        const grossSell = Math.min(illiqUsd, gap / (1 - haircut));
        fireSaleLoss += grossSell * haircut;
        illiqUsd -= grossSell;
      }
      totalRedeemed += req;
      flow = flow * (1 + v.panicElasticity * Math.sqrt(Math.max(0.0001, req / Math.max(1, nav))));
    }
    const finalNavUsd = cashUsd + illiqUsd;
    const navRetentionPct = (finalNavUsd / (v.poolLiquidityUsd - totalRedeemed + fireSaleLoss)) * 100;
    const var99Usd = v.poolLiquidityUsd * (v.dailyAssetVolPct / 100) * 2.326;
    const spreadMean = 0.0018 + 0.05 * Math.sqrt(day1Ratio);
    const spreadStd = 0.0009 + 0.02 * day1Ratio;
    const exogSpreadCostUsd = 0.5 * v.swapInputUsd * (spreadMean + 2.326 * spreadStd);
    const bdsLvarUsd = var99Usd + exogSpreadCostUsd;
    return {
      day7CumulativeOutflowUsd: r(totalRedeemed, 2),
      fireSaleLossUsd: r(fireSaleLoss, 3),
      cashExhaustionDay: r(cashExhaustDay > 0 ? cashExhaustDay : 7 + cashUsd / Math.max(1, flow), 4),
      remainingIlliquidUsd: r(illiqUsd, 2),
      recoveryNavPct: r(navRetentionPct, 5),
      standardVar99Usd: r(var99Usd, 2),
      exogenousSpreadCostUsd: r(exogSpreadCostUsd, 3),
      liquidityAdjustedVarUsd: r(bdsLvarUsd, 2),
      lvarUpliftPct: r((exogSpreadCostUsd / Math.max(1, var99Usd)) * 100, 4),
      panicTippingRatio: r(totalRedeemed / v.poolLiquidityUsd, 5),
      domainVerified: finalNavUsd > 0 && bdsLvarUsd > var99Usd && navRetentionPct <= 100.001
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
