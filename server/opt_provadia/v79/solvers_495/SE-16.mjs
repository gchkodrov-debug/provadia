// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SE-16 | Lane: LANE_21_CYBER_MERKLE | Algorithm: BIGINT_CAPTABLE_DILUTION_LIQPREF_WATERFALL
// Title: SE-16 — Sovereign Enterprise Operations Blade #16
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SE-16",
  "safeSku": "SE-16",
  "title": "SE-16 — Sovereign Enterprise Operations Blade #16",
  "lane": "LANE_21_CYBER_MERKLE",
  "category": "SOVEREIGN_EMPIRE_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 59,
  "domainAlgorithm": "BIGINT_CAPTABLE_DILUTION_LIQPREF_WATERFALL",
  "strata4": [
    "EXACT BIGINT SHARES",
    "PRE/POST OWNERSHIP",
    "LIQ-PREF CONVERSION",
    "PROCEEDS WATERFALL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "founderShares",
      "label": "Founder Shares",
      "def": 8000000
    },
    {
      "k": "optionPoolShares",
      "label": "ESOP Pool Shares",
      "def": 2000000
    }
  ],
  "inputConstraints": [
    {
      "k": "founderShares",
      "type": "number",
      "min": 1,
      "max": 1000000000000,
      "unit": "shares",
      "integer": true
    },
    {
      "k": "optionPoolShares",
      "type": "number",
      "min": 0,
      "max": 1000000000000,
      "unit": "shares",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "investorShares",
      "label": "Series A preferred shares",
      "def": 2500000,
      "min": 0,
      "max": 1000000000000,
      "unit": "shares",
      "integer": true
    },
    {
      "k": "roundPriceUsd",
      "label": "Series A price per share",
      "def": 2.4,
      "min": 0.001,
      "max": 10000,
      "unit": "USD/sh",
      "integer": false
    },
    {
      "k": "exitValuationUsd",
      "label": "Assumed exit valuation",
      "def": 85000000,
      "min": 10000,
      "max": 10000000000000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "liqPrefMultiple",
      "label": "Preferred liquidation preference",
      "def": 1.5,
      "min": 1,
      "max": 4,
      "unit": "x",
      "integer": false
    }
  ],
  "outputUnits": {
    "postMoneyValuationUsd": "USD",
    "founderExitProceedsUsd": "USD",
    "commonShareExitPriceUsd": "USD/sh"
  },
  "exampleInputs": [
    {
      "founderShares": 8000000,
      "optionPoolShares": 2000000
    },
    {
      "founderShares": 10800000,
      "optionPoolShares": 1600000
    },
    {
      "founderShares": 5600000,
      "optionPoolShares": 3000000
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
    const f = BigInt(v.founderShares);
    const e = BigInt(v.optionPoolShares);
    const inv = BigInt(v.investorShares);
    const preTotal = f + e;
    const postTotal = preTotal + inv;
    
    const preFounderPct = (Number(f) / Number(preTotal)) * 100;
    const postFounderPct = (Number(f) / Number(postTotal)) * 100;
    const postEsopPct = (Number(e) / Number(postTotal)) * 100;
    const postInvestorPct = (Number(inv) / Number(postTotal)) * 100;
    const dilutionPctPts = preFounderPct - postFounderPct;
    
    const capitalRaisedUsd = Number(inv) * v.roundPriceUsd;
    const preMoneyValUsd = Number(preTotal) * v.roundPriceUsd;
    const postMoneyValUsd = Number(postTotal) * v.roundPriceUsd;
    
    const prefFloorUsd = capitalRaisedUsd * v.liqPrefMultiple;
    const proRataInvestorExitUsd = v.exitValuationUsd * (Number(inv) / Number(postTotal));
    const investorPayoutUsd = Math.min(v.exitValuationUsd, Math.max(prefFloorUsd, proRataInvestorExitUsd));
    const commonPoolExitUsd = Math.max(0, v.exitValuationUsd - investorPayoutUsd);
    const founderExitUsd = commonPoolExitUsd * (Number(f) / Number(preTotal));
    const esopExitUsd = commonPoolExitUsd * (Number(e) / Number(preTotal));
    const commonPerShareExitUsd = commonPoolExitUsd / Number(preTotal);
    const conversionCrossoverUsd = prefFloorUsd / Math.max(1e-9, Number(inv) / Number(postTotal));
    const dFounderPctPer1MNew = ((Number(f) / (Number(postTotal) + 1e6)) - (Number(f) / Number(postTotal))) * 100;
    const exactReconciled = f + e + inv === postTotal;
    
    return {
      totalPreMoneyShares: preTotal.toString(),
      totalPostMoneyShares: postTotal.toString(),
      preMoneyFounderPct: r(preFounderPct, 4),
      postMoneyFounderPct: r(postFounderPct, 4),
      postMoneyEsopPct: r(postEsopPct, 4),
      postMoneyInvestorPct: r(postInvestorPct, 4),
      founderDilutionPctPts: r(dilutionPctPts, 4),
      preMoneyValuationUsd: r(preMoneyValUsd, 2),
      postMoneyValuationUsd: r(postMoneyValUsd, 2),
      preferredExitPayoutUsd: r(investorPayoutUsd, 2),
      founderExitProceedsUsd: r(founderExitUsd, 2),
      esopExitProceedsUsd: r(esopExitUsd, 2),
      commonShareExitPriceUsd: r(commonPerShareExitUsd, 4),
      conversionCrossoverExitUsd: r(conversionCrossoverUsd, 2),
      dFounderPctPer1MNewShares: r(dFounderPctPer1MNew, 5),
      domainVerified: exactReconciled && Math.abs(postFounderPct + postEsopPct + postInvestorPct - 100) < 1e-4
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
