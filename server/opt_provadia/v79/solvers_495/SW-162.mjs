// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-162 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: EOQ_SAFETY_STOCK_NEWSVENDOR_162
// Title: #162 — PROVADIA Software #162 / Suite #24 (SUITE-NWC-100 / SW-162)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-162",
  "safeSku": "SW-162",
  "title": "#162 — PROVADIA Software #162 / Suite #24 (SUITE-NWC-100 / SW-162)",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 4999,
  "domainAlgorithm": "EOQ_SAFETY_STOCK_NEWSVENDOR_162",
  "strata4": [
    "DEMAND VOLUME PROXY",
    "EOQ + ROP OPTIMIZER",
    "INV-NORMAL SAFETY STOCK",
    "NEWSVENDOR FRACTILE"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "annualSpendUsd",
      "label": "Annual Cloud/ERP Spend (USD)",
      "def": 180000
    },
    {
      "k": "perpetualUsd",
      "label": "Sovereign Suite Deed (USD)",
      "def": 4999
    }
  ],
  "inputConstraints": [
    {
      "k": "annualSpendUsd",
      "type": "number",
      "min": 5000,
      "max": 500000000,
      "unit": "USD/yr procurement",
      "integer": false
    },
    {
      "k": "perpetualUsd",
      "type": "number",
      "min": 500,
      "max": 50000000,
      "unit": "USD NWC suite deed",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "unitCostUsd",
      "label": "Mean SKU unit cost",
      "def": 120,
      "min": 1,
      "max": 100000,
      "unit": "USD/unit",
      "integer": false
    },
    {
      "k": "orderCostUsd",
      "label": "PO setup & receiving cost",
      "def": 350,
      "min": 10,
      "max": 25000,
      "unit": "USD/order",
      "integer": false
    },
    {
      "k": "holdingPct",
      "label": "Annual inventory carrying rate",
      "def": 22,
      "min": 4,
      "max": 60,
      "unit": "%/yr",
      "integer": false
    },
    {
      "k": "leadTimeDays",
      "label": "Supplier lead time",
      "def": 14,
      "min": 1,
      "max": 180,
      "unit": "days",
      "integer": false
    },
    {
      "k": "serviceLevelPct",
      "label": "Cycle service level target",
      "def": 97.5,
      "min": 55,
      "max": 99.9,
      "unit": "%",
      "integer": false
    },
    {
      "k": "forecastErrCutPct",
      "label": "Demand sigma reduction via suite",
      "def": 28,
      "min": 1,
      "max": 75,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "economicOrderQtyUnits": "units",
    "reorderPointUnits": "units",
    "newsvendorSavingsYrUsd": "USD/yr"
  },
  "exampleInputs": [
    {
      "annualSpendUsd": 180000,
      "perpetualUsd": 4999
    },
    {
      "annualSpendUsd": 243000,
      "perpetualUsd": 3999.2
    },
    {
      "annualSpendUsd": 126000,
      "perpetualUsd": 7498.5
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
    const spend = v.annualSpendUsd, deed = v.perpetualUsd;
    const D = spend / v.unitCostUsd;
    const H = v.unitCostUsd * (v.holdingPct / 100);
    const K = v.orderCostUsd;
    const eoq = Math.sqrt((2 * D * K) / H);
    const ordersPerYr = D / eoq;
    const legacyOrderHoldUsd = (D / eoq) * K + (eoq / 2) * H;
    const invNormal = (p) => {
      const q = p < 0.5 ? p : 1 - p;
      const t = Math.sqrt(-2 * Math.log(q));
      const z = t - (2.515517 + 0.802853 * t + 0.010328 * t * t) / (1 + 1.432788 * t + 0.189269 * t * t + 0.001308 * t * t * t);
      return p < 0.5 ? -z : z;
    };
    const zSL = invNormal(v.serviceLevelPct / 100);
    const dailyDemand = D / 365;
    const sigmaDay = dailyDemand * (0.28 + 0.08 * Math.min(1, deed / spend));
    const sigmaLT = sigmaDay * Math.sqrt(v.leadTimeDays);
    const ssLegacy = zSL * sigmaLT;
    const ssSovereign = ssLegacy * (1 - v.forecastErrCutPct / 100);
    const ropUnits = dailyDemand * v.leadTimeDays + ssSovereign;
    const holdingSavedUsd = (ssLegacy - ssSovereign) * H;
    const cu = v.unitCostUsd * 0.42;
    const co = v.unitCostUsd * 0.18;
    const critFractile = cu / (cu + co);
    const zNews = invNormal(critFractile);
    const newsLossBefore = (cu + co) * sigmaDay * Math.exp(-0.5 * zNews * zNews) / Math.sqrt(2 * Math.PI);
    const newsSavingsYrUsd = newsLossBefore * (v.forecastErrCutPct / 100) * 365;
    const annualTurns = D / Math.max(1e-6, eoq / 2 + ssSovereign);
    const netAnnualGainUsd = holdingSavedUsd + newsSavingsYrUsd - deed * 0.1;
    const dEoqDSpend = (Math.sqrt((2 * ((spend + 100) / v.unitCostUsd) * K) / H) - eoq) / 100;
    
    return {
      annualDemandUnits: r(D, 2),
      economicOrderQtyUnits: r(eoq, 2),
      optimalOrdersPerYr: r(ordersPerYr, 3),
      eoqTotalCycleCostUsd: r(legacyOrderHoldUsd, 2),
      legacySafetyStockUnits: r(ssLegacy, 2),
      sovereignSafetyStockUnits: r(ssSovereign, 2),
      reorderPointUnits: r(ropUnits, 2),
      safetyStockCarrySavedUsd: r(holdingSavedUsd, 2),
      newsvendorSavingsYrUsd: r(newsSavingsYrUsd, 2),
      inventoryTurnsPerYr: r(annualTurns, 3),
      netAnnualCommerceGainUsd: r(netAnnualGainUsd, 2),
      eoqSensPerSpendDollar: r(dEoqDSpend, 6),
      domainVerified: eoq > 0 && ssSovereign < ssLegacy && annualTurns > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
