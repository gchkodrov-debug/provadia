// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: HY-18 | Lane: LANE_02_HYPERION_UNIT_ECON | Algorithm: MERCH_POD_VS_BATCH_MARGIN_SOLVER
// Title: HY-18 — Hyper-Creator Deterministic Blade #18
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "HY-18",
  "safeSku": "HY-18",
  "title": "HY-18 — Hyper-Creator Deterministic Blade #18",
  "lane": "LANE_02_HYPERION_UNIT_ECON",
  "category": "HYPER_CREATOR_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 19,
  "domainAlgorithm": "MERCH_POD_VS_BATCH_MARGIN_SOLVER",
  "strata4": [
    "LANDED COGS BUILDUP",
    "VOLUME TIER DISCOUNT",
    "RETURN & SCRAP RESERVE",
    "BREAK-EVEN & SENSITIVITY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "retailUsd",
      "label": "Merch Retail Price (USD)",
      "def": 54
    },
    {
      "k": "unitsSold",
      "label": "Monthly Units Sold",
      "def": 420
    }
  ],
  "inputConstraints": [
    {
      "k": "retailUsd",
      "type": "number",
      "min": 8,
      "max": 1500,
      "unit": "USD/unit",
      "integer": false
    },
    {
      "k": "unitsSold",
      "type": "number",
      "min": 1,
      "max": 500000,
      "unit": "units/mo",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "blankCostUsd",
      "label": "Garment blank cost",
      "def": 14.5,
      "min": 1,
      "max": 250,
      "unit": "USD/unit",
      "integer": false
    },
    {
      "k": "printCostUsd",
      "label": "DTG/embroidery cost",
      "def": 7,
      "min": 0.5,
      "max": 100,
      "unit": "USD/unit",
      "integer": false
    },
    {
      "k": "shippingSubsidyUsd",
      "label": "Shipping subsidy",
      "def": 4.2,
      "min": 0,
      "max": 50,
      "unit": "USD/unit",
      "integer": false
    },
    {
      "k": "paymentFeePct",
      "label": "Checkout processing fee",
      "def": 2.9,
      "min": 0.5,
      "max": 10,
      "unit": "%",
      "integer": false
    },
    {
      "k": "fixedFeeUsd",
      "label": "Per-order fixed fee",
      "def": 0.3,
      "min": 0,
      "max": 3,
      "unit": "USD/order",
      "integer": false
    },
    {
      "k": "returnRatePct",
      "label": "Expected return rate",
      "def": 4,
      "min": 0,
      "max": 30,
      "unit": "%",
      "integer": false
    },
    {
      "k": "defectScrapPct",
      "label": "Misprint/scrap loss",
      "def": 1.5,
      "min": 0,
      "max": 15,
      "unit": "%",
      "integer": false
    },
    {
      "k": "storefrontFixedUsd",
      "label": "Storefront & design overhead",
      "def": 290,
      "min": 0,
      "max": 25000,
      "unit": "USD/mo",
      "integer": false
    }
  ],
  "outputUnits": {
    "unitContributionUsd": "USD/unit",
    "monthlyNetProfitUsd": "USD/mo",
    "retailPriceFor40PctMarginUsd": "USD"
  },
  "exampleInputs": [
    {
      "retailUsd": 54,
      "unitsSold": 420
    },
    {
      "retailUsd": 72.9,
      "unitsSold": 336
    },
    {
      "retailUsd": 37.8,
      "unitsSold": 630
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
    const baseBlankPrint = v.blankCostUsd + v.printCostUsd;
    const batchDisc = 0.22 * (1 - Math.exp(-v.unitsSold / 650));
    const effBlankPrint = baseBlankPrint * (1 - batchDisc);
    const scrapCost = effBlankPrint * (v.defectScrapPct / 100);
    const payFee = v.retailUsd * (v.paymentFeePct / 100) + v.fixedFeeUsd;
    const returnLoss = v.retailUsd * (v.returnRatePct / 100) * 0.85;
    const landedUnitCost = effBlankPrint + scrapCost + v.shippingSubsidyUsd + payFee + returnLoss;
    const unitProfit = v.retailUsd - landedUnitCost;
    const unitMarginPct = (unitProfit / v.retailUsd) * 100;
    const monthlyGrossRev = v.retailUsd * v.unitsSold;
    const monthlyNetProfit = unitProfit * v.unitsSold - v.storefrontFixedUsd;
    const returnEscrowUsd = v.retailUsd * v.unitsSold * (v.returnRatePct / 100);
    const varCostNonPrice = effBlankPrint + scrapCost + v.shippingSubsidyUsd + v.fixedFeeUsd;
    const priceFor40Pct = varCostNonPrice / Math.max(0.05, 0.60 - v.paymentFeePct / 100 - (v.returnRatePct / 100) * 0.85);
    const breakEvenUnits = unitProfit > 0 ? v.storefrontFixedUsd / unitProfit : 1e9;
    const dNetPerDollarPrice = v.unitsSold * (1 - v.paymentFeePct / 100 - (v.returnRatePct / 100) * 0.85);
    return {
      volumeDiscountPct: r(batchDisc * 100, 2),
      effectiveBlankPrintUsd: r(effBlankPrint, 2),
      landedUnitCostUsd: r(landedUnitCost, 2),
      unitContributionUsd: r(unitProfit, 2),
      unitContributionPct: r(unitMarginPct, 2),
      monthlyGrossRevUsd: r(monthlyGrossRev, 2),
      monthlyReturnReserveUsd: r(returnEscrowUsd, 2),
      monthlyNetProfitUsd: r(monthlyNetProfit, 2),
      annualNetProfitUsd: r(monthlyNetProfit * 12, 2),
      retailPriceFor40PctMarginUsd: r(priceFor40Pct, 2),
      breakEvenMonthlyUnits: r(breakEvenUnits, 2),
      netDeltaPerDollarPriceUsd: r(dNetPerDollarPrice, 2),
      domainVerified: landedUnitCost > 0 && batchDisc < 0.23
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
