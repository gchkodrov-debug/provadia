// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-304 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: MULTI_ECHELON_EOQ_EPPEN_RISK_POOL_304
// Title: #304 (SUITE-SUPPLY-1B-10B) — SUITE-SUPPLY-1B-10B ($1B-$10B Multi-Echelon Stochastic Safety-Stock Optimization, Wilson EOQ, ROP & Eppen Risk-Pooling Engine)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-304",
  "safeSku": "SW-304",
  "title": "#304 (SUITE-SUPPLY-1B-10B) — SUITE-SUPPLY-1B-10B ($1B-$10B Multi-Echelon Stochastic Safety-Stock Optimization, Wilson EOQ, ROP & Eppen Risk-Pooling Engine)",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 34999,
  "domainAlgorithm": "MULTI_ECHELON_EOQ_EPPEN_RISK_POOL_304",
  "strata4": [
    "WILSON EOQ + ROP",
    "EPPEN RISK POOLING",
    "NORMAL LOSS FILL RATE",
    "INVENTORY COST"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "shipments",
      "label": "Active Shipments",
      "def": 540
    },
    {
      "k": "avgMiles",
      "label": "Mean Leg Distance (mi)",
      "def": 320
    }
  ],
  "inputConstraints": [
    {
      "k": "shipments",
      "type": "number",
      "min": 10,
      "max": 100000,
      "unit": "monthly orders",
      "integer": true
    },
    {
      "k": "avgMiles",
      "type": "number",
      "min": 15,
      "max": 8000,
      "unit": "mi replenishment",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "dcCount",
      "label": "Regional distribution centers",
      "def": 6,
      "min": 2,
      "max": 40,
      "unit": "DCs",
      "integer": true
    },
    {
      "k": "serviceZ",
      "label": "Cycle service level z-score",
      "def": 1.96,
      "min": 0.84,
      "max": 3.09,
      "unit": "z",
      "integer": false
    },
    {
      "k": "orderCostUsd",
      "label": "Fixed replenishment setup cost",
      "def": 210,
      "min": 25,
      "max": 3000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "holdingUsdUnitYr",
      "label": "Annual holding cost per unit",
      "def": 28,
      "min": 2,
      "max": 400,
      "unit": "USD/unit-yr",
      "integer": false
    }
  ],
  "outputUnits": {
    "leadTimeDays": "days",
    "wilsonEoqUnits": "units",
    "annualInventoryTotalUsd": "USD/yr",
    "poolingHoldingSavedUsdYr": "USD/yr"
  },
  "exampleInputs": [
    {
      "shipments": 540,
      "avgMiles": 320
    },
    {
      "shipments": 729,
      "avgMiles": 256
    },
    {
      "shipments": 378,
      "avgMiles": 480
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
    const ordersMo = v.shipments, miles = v.avgMiles, nDc = v.dcCount;
    const annualDemand = ordersMo * 12;
    const dailyDemand = annualDemand / 365;
    const leadDays = 1.2 + miles / 460;
    const eoqUnits = Math.sqrt((2 * annualDemand * v.orderCostUsd) / v.holdingUsdUnitYr);
    // Correlated demand across regional DCs: pooling ratio sqrt(nDc) adjusted by correlation rho
    const rho = Math.min(0.45, 0.08 + 0.025 * Math.log10(ordersMo));
    const sigmaDcDay = (dailyDemand / nDc) * 0.34;
    const decenSafetyStock = nDc * v.serviceZ * sigmaDcDay * Math.sqrt(leadDays);
    const pooledSigmaDay = sigmaDcDay * Math.sqrt(nDc + nDc * (nDc - 1) * rho);
    const pooledSafetyStock = v.serviceZ * pooledSigmaDay * Math.sqrt(leadDays);
    const poolingSavingsUnits = decenSafetyStock - pooledSafetyStock;
    const poolingReductionPct = (poolingSavingsUnits / decenSafetyStock) * 100;
    const ropPooled = dailyDemand * leadDays + pooledSafetyStock;
    // Standard normal loss function L(z) = phi(z) - z*(1 - Phi(z)) for Type-2 fill rate
    const z = v.serviceZ;
    const phiZ = Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
    const t = 1 / (1 + 0.2316419 * z);
    const cdfTail = phiZ * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
    const lossZ = Math.max(1e-7, phiZ - z * cdfTail);
    const expectedShortPerCycle = pooledSigmaDay * Math.sqrt(leadDays) * lossZ;
    const betaFillRatePct = (1 - expectedShortPerCycle / eoqUnits) * 100;
    const annualTotalCostUsd = (annualDemand / eoqUnits) * v.orderCostUsd + (eoqUnits / 2 + pooledSafetyStock) * v.holdingUsdUnitYr;
    return {
      leadTimeDays: r(leadDays, 3),
      wilsonEoqUnits: r(eoqUnits, 2),
      decentralizedSafetyStock: r(decenSafetyStock, 2),
      eppenPooledSafetyStock: r(pooledSafetyStock, 2),
      riskPoolingReductionPct: r(poolingReductionPct, 3),
      reorderPointUnits: r(ropPooled, 2),
      expectedShortPerCycle: r(expectedShortPerCycle, 4),
      betaFillRatePct: r(betaFillRatePct, 5),
      annualInventoryTotalUsd: r(annualTotalCostUsd, 2),
      poolingHoldingSavedUsdYr: r(poolingSavingsUnits * v.holdingUsdUnitYr, 2),
      domainVerified: pooledSafetyStock < decenSafetyStock && betaFillRatePct > 90 && betaFillRatePct <= 100
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
