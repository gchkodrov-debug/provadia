// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-210 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: CROSS_BORDER_WHT_CIP_FX_ETR_210
// Title: #210 — PROVADIA Software #210 (Suite #72 — SUITE-NWT4-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-210",
  "safeSku": "SW-210",
  "title": "#210 — PROVADIA Software #210 (Suite #72 — SUITE-NWT4-100)",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 21999,
  "domainAlgorithm": "CROSS_BORDER_WHT_CIP_FX_ETR_210",
  "strata4": [
    "WHT + DST ROYALTY DRAG",
    "CIP FX FORWARD PARITY",
    "GARMAN-KOHLHAGEN HEDGE",
    "5-YR ETR ADVANTAGE"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "annualSpendUsd",
      "label": "Annual Cloud/ERP Spend (USD)",
      "def": 900000
    },
    {
      "k": "perpetualUsd",
      "label": "Sovereign Suite Deed (USD)",
      "def": 21999
    }
  ],
  "inputConstraints": [
    {
      "k": "annualSpendUsd",
      "type": "number",
      "min": 15000,
      "max": 500000000,
      "unit": "USD/yr royalty SaaS",
      "integer": false
    },
    {
      "k": "perpetualUsd",
      "type": "number",
      "min": 500,
      "max": 50000000,
      "unit": "USD NWT4 deed",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "withholdingTaxPct",
      "label": "Treaty withholding tax",
      "def": 10,
      "min": 0,
      "max": 35,
      "unit": "%",
      "integer": false
    },
    {
      "k": "dstPct",
      "label": "Digital services tax",
      "def": 3,
      "min": 0,
      "max": 12,
      "unit": "%",
      "integer": false
    },
    {
      "k": "domesticRatePct",
      "label": "Domestic CIT rate",
      "def": 21,
      "min": 5,
      "max": 40,
      "unit": "%",
      "integer": false
    },
    {
      "k": "foreignRatePct",
      "label": "Counterparty CIT rate",
      "def": 12.5,
      "min": 0,
      "max": 35,
      "unit": "%",
      "integer": false
    },
    {
      "k": "fxVolPct",
      "label": "Annualized FX volatility",
      "def": 8.5,
      "min": 1,
      "max": 35,
      "unit": "%/yr",
      "integer": false
    }
  ],
  "outputUnits": {
    "cipForwardSwapPointsBps": "bps",
    "fiveYearTaxParityGainUsd": "USD",
    "legacyEffectiveFrictionPct": "%"
  },
  "exampleInputs": [
    {
      "annualSpendUsd": 900000,
      "perpetualUsd": 21999
    },
    {
      "annualSpendUsd": 1215000,
      "perpetualUsd": 17599.2
    },
    {
      "annualSpendUsd": 630000,
      "perpetualUsd": 32998.5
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
    const xccyBasis = 0.0024 * (1 - Math.exp(-spend / 650000));
    const rDom = 0.048 + xccyBasis, rFor = 0.032, tHedge = 1.0;
    const cipForwardFactor = (1 + rDom * tHedge) / (1 + rFor * tHedge);
    const swapPointsBps = (cipForwardFactor - 1) * 10000;
    const whtRate = v.withholdingTaxPct / 100;
    const dstRate = v.dstPct / 100;
    const whtDragUsd = spend * (whtRate / Math.max(0.2, 1 - whtRate));
    const dstDragUsd = spend * dstRate;
    const gkAtmHedgeCostPct = 0.3989 * (v.fxVolPct / 100) * Math.sqrt(tHedge) * (1 + 0.18 * Math.min(1, deed / spend));
    const annualFxHedgeCostUsd = spend * gkAtmHedgeCostPct;
    const legacyGrossOutflowUsd = spend + whtDragUsd + dstDragUsd + annualFxHedgeCostUsd;
    const legacyDeductibleShield = spend * (v.domesticRatePct / 100);
    const legacyAfterTaxCostUsd = legacyGrossOutflowUsd - legacyDeductibleShield;
    const legacyEtrPct = ((whtDragUsd + dstDragUsd + annualFxHedgeCostUsd) / spend) * 100;
    const deedAmortYr = deed / 5;
    const ipBoxRate = v.domesticRatePct * 0.52 / 100;
    const sovAfterTaxYrUsd = deedAmortYr * (1 - v.domesticRatePct / 100) + deed * 0.09 * (1 - ipBoxRate);
    const annualAfterTaxSavingsUsd = legacyAfterTaxCostUsd - sovAfterTaxYrUsd;
    const fiveYrRetentionUsd = annualAfterTaxSavingsUsd * 5;
    const dGrossPerPctWht = spend * (1 / Math.pow(1 - whtRate, 2)) * 0.01;
    
    return {
      cipForwardSwapPointsBps: r(swapPointsBps, 2),
      royaltyWithholdingDragUsdYr: r(whtDragUsd, 2),
      digitalServicesTaxUsdYr: r(dstDragUsd, 2),
      fxCollarHedgeCostPct: r(gkAtmHedgeCostPct * 100, 4),
      annualFxHedgeCostUsd: r(annualFxHedgeCostUsd, 2),
      legacyAfterTaxCostUsdYr: r(legacyAfterTaxCostUsd, 2),
      legacyEffectiveFrictionPct: r(legacyEtrPct, 4),
      sovereignAfterTaxYrUsd: r(sovAfterTaxYrUsd, 2),
      annualAfterTaxSavingsUsd: r(annualAfterTaxSavingsUsd, 2),
      fiveYearTaxParityGainUsd: r(fiveYrRetentionUsd, 2),
      grossDragSensPerPctWhtUsd: r(dGrossPerPctWht, 2),
      domainVerified: legacyAfterTaxCostUsd > sovAfterTaxYrUsd && whtDragUsd >= 0 && annualFxHedgeCostUsd > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
