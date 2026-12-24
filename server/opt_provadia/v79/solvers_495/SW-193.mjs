// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-193 | Lane: LANE_12_INSTITUTIONAL_WEB3 | Algorithm: AVELLANEDA_STOIKOV_INVENTORY_MM_193
// Title: #193 — PROVADIA BUILT SOFTWARE #193 (SUITE #55 / SUITE-W3M4-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-193",
  "safeSku": "SW-193",
  "title": "#193 — PROVADIA BUILT SOFTWARE #193 (SUITE #55 / SUITE-W3M4-100)",
  "lane": "LANE_12_INSTITUTIONAL_WEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "PURE_WEB3",
  "priceUsd": 10999,
  "domainAlgorithm": "AVELLANEDA_STOIKOV_INVENTORY_MM_193",
  "strata4": [
    "RESERVATION PRICE SKEW",
    "OPTIMAL BID/ASK SPREAD",
    "FILL INTENSITY LAMBDA",
    "EXPECTED MM P&L/SHARPE"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "poolLiquidityUsd",
      "label": "Reserve Pool Depth (USD)",
      "def": 45000000
    },
    {
      "k": "swapInputUsd",
      "label": "Settlement Trade Size (USD)",
      "def": 16250
    }
  ],
  "inputConstraints": [
    {
      "k": "poolLiquidityUsd",
      "type": "number",
      "min": 10000,
      "max": 1000000000000,
      "unit": "USD market-maker equity",
      "integer": false
    },
    {
      "k": "swapInputUsd",
      "type": "number",
      "min": 1,
      "max": 10000000000,
      "unit": "USD current inventory q",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "midPriceUsd",
      "label": "Reference mid price s",
      "def": 3200,
      "min": 0.1,
      "max": 200000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "riskAversionGamma",
      "label": "Inventory risk aversion gamma",
      "def": 0.45,
      "min": 0.01,
      "max": 10,
      "unit": "1/var",
      "integer": false
    },
    {
      "k": "sessionVolPct",
      "label": "Session price volatility sigma",
      "def": 1.8,
      "min": 0.1,
      "max": 20,
      "unit": "%",
      "integer": false
    },
    {
      "k": "arrivalIntensityA",
      "label": "Baseline order arrival A",
      "def": 140,
      "min": 5,
      "max": 5000,
      "unit": "fills/h",
      "integer": false
    },
    {
      "k": "bookDecayK",
      "label": "Fill-rate decay parameter k",
      "def": 1.5,
      "min": 0.1,
      "max": 20,
      "unit": "1/pct",
      "integer": false
    }
  ],
  "outputUnits": {
    "reservationPriceUsd": "USD",
    "totalSpreadBps": "bps",
    "expectedSpreadIncomeUsdHr": "USD/h"
  },
  "exampleInputs": [
    {
      "poolLiquidityUsd": 45000000,
      "swapInputUsd": 16250
    },
    {
      "poolLiquidityUsd": 60750000,
      "swapInputUsd": 13000
    },
    {
      "poolLiquidityUsd": 31500000,
      "swapInputUsd": 24375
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
    const qNorm = v.swapInputUsd / v.poolLiquidityUsd;
    const sigma = v.sessionVolPct / 100;
    const tau = Math.max(0.05, 1 - Math.min(0.9, qNorm * 8));
    const gam = v.riskAversionGamma * (1 + 2.5 * qNorm);
    const resSkewFrac = qNorm * gam * sigma * sigma * tau * 250;
    const resPriceUsd = v.midPriceUsd * (1 - resSkewFrac);
    const halfSpreadFrac = (gam * sigma * sigma * tau * 0.5) + (1 / (gam * 1000)) * Math.log(1 + gam / v.bookDecayK);
    const bidUsd = resPriceUsd * (1 - halfSpreadFrac);
    const askUsd = resPriceUsd * (1 + halfSpreadFrac);
    const spreadBps = ((askUsd - bidUsd) / v.midPriceUsd) * 10000;
    const distBidPct = Math.max(0, (v.midPriceUsd - bidUsd) / v.midPriceUsd) * 100;
    const distAskPct = Math.max(0, (askUsd - v.midPriceUsd) / v.midPriceUsd) * 100;
    const lamBid = v.arrivalIntensityA * Math.exp(-v.bookDecayK * distBidPct);
    const lamAsk = v.arrivalIntensityA * Math.exp(-v.bookDecayK * distAskPct);
    const expSpreadIncomeUsdHr = (lamBid + lamAsk) * 0.5 * (v.swapInputUsd * halfSpreadFrac);
    const invVarUsd2 = Math.pow(v.swapInputUsd * sigma, 2) * tau;
    const mmSharpe = expSpreadIncomeUsdHr / Math.max(1e-6, Math.sqrt(invVarUsd2));
    return {
      normalizedInventoryPct: r(qNorm * 100, 5),
      reservationPriceUsd: r(resPriceUsd, 4),
      reservationSkewBps: r(resSkewFrac * 10000, 4),
      optimalBidUsd: r(bidUsd, 4),
      optimalAskUsd: r(askUsd, 4),
      totalSpreadBps: r(spreadBps, 4),
      bidFillRatePerHr: r(lamBid, 3),
      askFillRatePerHr: r(lamAsk, 3),
      expectedSpreadIncomeUsdHr: r(expSpreadIncomeUsdHr, 4),
      inventoryStdUsd: r(Math.sqrt(invVarUsd2), 3),
      hourlyMmSharpe: r(mmSharpe, 5),
      domainVerified: askUsd > bidUsd && spreadBps > 0 && lamBid > lamAsk * 0.1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
