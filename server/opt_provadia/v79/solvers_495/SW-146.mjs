// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-146 | Lane: LANE_11_SAAS_ARR_METRICS | Algorithm: SAAS_MULTIENTITY_TAX_SHIELD_EAC_146
// Title: #146 — PROVADIA Software #146 (Suite #8) — Sovereign Centaur-100M 50-in-1 Global Unicorn & Pre-IPO Command OS (v1.0.0)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-146",
  "safeSku": "SW-146",
  "title": "#146 — PROVADIA Software #146 (Suite #8) — Sovereign Centaur-100M 50-in-1 Global Unicorn & Pre-IPO Command OS (v1.0.0)",
  "lane": "LANE_11_SAAS_ARR_METRICS",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 2299,
  "domainAlgorithm": "SAAS_MULTIENTITY_TAX_SHIELD_EAC_146",
  "strata4": [
    "CONSOLIDATED SEAT EXPANSION",
    "INTANGIBLE TAX SHIELD",
    "FX HEDGE DRAG AUDIT",
    "AFTER-TAX NAB & EAC"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "replacedAnnualSaasUsd",
      "label": "Replaced Annual SaaS (USD)",
      "def": 72000
    },
    {
      "k": "perpetualPriceUsd",
      "label": "Perpetual Deed (USD)",
      "def": 2299
    }
  ],
  "inputConstraints": [
    {
      "k": "replacedAnnualSaasUsd",
      "type": "number",
      "min": 1000,
      "max": 100000000,
      "unit": "USD/yr",
      "integer": false
    },
    {
      "k": "perpetualPriceUsd",
      "type": "number",
      "min": 100,
      "max": 10000000,
      "unit": "USD",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "subsidiaries",
      "label": "Operating subsidiaries",
      "def": 4,
      "min": 1,
      "max": 64,
      "unit": "entities",
      "integer": true
    },
    {
      "k": "seatGrowthPct",
      "label": "Annual seat expansion rate",
      "def": 9,
      "min": 0,
      "max": 50,
      "unit": "%/yr",
      "integer": false
    },
    {
      "k": "corporateTaxPct",
      "label": "Blended statutory tax rate",
      "def": 25,
      "min": 0,
      "max": 45,
      "unit": "%",
      "integer": false
    },
    {
      "k": "amortYears",
      "label": "Tax amortization life",
      "def": 5,
      "min": 2,
      "max": 10,
      "unit": "years",
      "integer": true
    },
    {
      "k": "waccPct",
      "label": "After-tax WACC",
      "def": 9.5,
      "min": 1,
      "max": 30,
      "unit": "%/yr",
      "integer": false
    },
    {
      "k": "fxSpreadPct",
      "label": "Cross-border SaaS FX spread",
      "def": 1.8,
      "min": 0,
      "max": 6,
      "unit": "%",
      "integer": false
    },
    {
      "k": "prvCoinDiscountPct",
      "label": "PRV coin discount",
      "def": 10,
      "min": 0,
      "max": 30,
      "unit": "%",
      "integer": false
    },
    {
      "k": "maintPct",
      "label": "Annual maintenance fee",
      "def": 8,
      "min": 0,
      "max": 30,
      "unit": "%/yr",
      "integer": false
    }
  ],
  "outputUnits": {
    "netAdvantageToBuyingUsd": "USD",
    "eacAfterTaxSaasUsd": "USD/yr",
    "fxHedgingDragEliminatedUsd": "USD"
  },
  "exampleInputs": [
    {
      "replacedAnnualSaasUsd": 72000,
      "perpetualPriceUsd": 2299
    },
    {
      "replacedAnnualSaasUsd": 97200,
      "perpetualPriceUsd": 1839.2
    },
    {
      "replacedAnnualSaasUsd": 50400,
      "perpetualPriceUsd": 3448.5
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
    const tax = v.corporateTaxPct / 100;
    const wacc = v.waccPct / 100;
    const growth = v.seatGrowthPct / 100;
    const fx = v.fxSpreadPct / 100;
    const coinDeed = v.perpetualPriceUsd * (1 - v.prvCoinDiscountPct / 100);
    // Straight-line tax shield computed per year inside evalTax
    const maintYr = coinDeed * (v.maintPct / 100);
    const evalTax = (taxRate) => {
      let pvSaas = 0, pvBuy = coinDeed, pvShield = 0, fxDragTotal = 0;
      for (let yr = 1; yr <= v.amortYears; yr++) {
        const df = Math.pow(1 + wacc, yr);
        const grossRent = v.replacedAnnualSaasUsd * Math.pow(1 + growth, yr - 1);
        const fxFee = grossRent * fx * ((v.subsidiaries - 1) / v.subsidiaries);
        fxDragTotal += fxFee;
        pvSaas += ((grossRent + fxFee) * (1 - taxRate)) / df;
        const shield = (coinDeed / v.amortYears) * taxRate;
        pvShield += shield / df;
        pvBuy += (maintYr * (1 - taxRate) - shield) / df;
      }
      return { pvSaas, pvBuy, pvShield, fxDragTotal, nab: pvSaas - pvBuy };
    };
    const base = evalTax(tax);
    const taxUp = evalTax(Math.min(0.5, tax + 0.01));
    const annuityFactor = (1 - Math.pow(1 + wacc, -v.amortYears)) / wacc;
    const eacSaas = base.pvSaas / annuityFactor;
    const eacBuy = base.pvBuy / annuityFactor;
    const perEntityAnnSave = (eacSaas - eacBuy) / v.subsidiaries;
    const shieldAsPctSaasPv = (base.pvShield / Math.max(1, base.pvSaas)) * 100;
    return {
      discountedPerpetualCoinUsd: r(coinDeed, 2),
      pvAfterTaxSaasRentUsd: r(base.pvSaas, 2),
      pvAfterTaxOwnershipUsd: r(base.pvBuy, 2),
      netAdvantageToBuyingUsd: r(base.nab, 2),
      pvAmortizationTaxShieldUsd: r(base.pvShield, 2),
      fxHedgingDragEliminatedUsd: r(base.fxDragTotal, 2),
      eacAfterTaxSaasUsd: r(eacSaas, 2),
      eacAfterTaxOwnershipUsd: r(eacBuy, 2),
      annualSavingsPerSubsidiaryUsd: r(perEntityAnnSave, 2),
      taxShieldPctOfSaasPv: r(shieldAsPctSaasPv, 4),
      nabSensPerPctTaxRateUsd: r(taxUp.nab - base.nab, 2),
      domainVerified: base.pvSaas > 0 && annuityFactor > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
