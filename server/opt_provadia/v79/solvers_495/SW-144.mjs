// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-144 | Lane: LANE_11_SAAS_ARR_METRICS | Algorithm: SAAS_TCO_DCF_IRR_MIRR_PAYBACK_144
// Title: #144 — PROVADIA Software #144 (Suite #6) — Sovereign Million-ARR 20-in-1 Business & Growth Omni-Suite (v1.0.0)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-144",
  "safeSku": "SW-144",
  "title": "#144 — PROVADIA Software #144 (Suite #6) — Sovereign Million-ARR 20-in-1 Business & Growth Omni-Suite (v1.0.0)",
  "lane": "LANE_11_SAAS_ARR_METRICS",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 2099,
  "domainAlgorithm": "SAAS_TCO_DCF_IRR_MIRR_PAYBACK_144",
  "strata4": [
    "ESCALATING RENT STREAM",
    "PERPETUAL + MAINT OUTFLOW",
    "BISECTION IRR & MIRR",
    "NPV, PI & PAYBACK"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "replacedAnnualSaasUsd",
      "label": "Replaced Annual SaaS (USD)",
      "def": 24000
    },
    {
      "k": "perpetualPriceUsd",
      "label": "Perpetual Deed (USD)",
      "def": 2099
    }
  ],
  "inputConstraints": [
    {
      "k": "replacedAnnualSaasUsd",
      "type": "number",
      "min": 100,
      "max": 50000000,
      "unit": "USD/yr",
      "integer": false
    },
    {
      "k": "perpetualPriceUsd",
      "type": "number",
      "min": 10,
      "max": 5000000,
      "unit": "USD",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "annualMaintPct",
      "label": "Optional annual support pct",
      "def": 12,
      "min": 0,
      "max": 40,
      "unit": "%/yr",
      "integer": false
    },
    {
      "k": "saasInflationPct",
      "label": "Annual SaaS vendor price hike",
      "def": 7.5,
      "min": 0,
      "max": 25,
      "unit": "%/yr",
      "integer": false
    },
    {
      "k": "discountRatePct",
      "label": "WACC discount rate",
      "def": 10,
      "min": 1,
      "max": 35,
      "unit": "%/yr",
      "integer": false
    },
    {
      "k": "horizonYears",
      "label": "DCF analysis horizon",
      "def": 5,
      "min": 2,
      "max": 15,
      "unit": "years",
      "integer": true
    },
    {
      "k": "prvCoinDiscountPct",
      "label": "PRV coin settlement discount",
      "def": 10,
      "min": 0,
      "max": 30,
      "unit": "%",
      "integer": false
    },
    {
      "k": "migrationCostUsd",
      "label": "One-time migration cost",
      "def": 1200,
      "min": 0,
      "max": 500000,
      "unit": "USD",
      "integer": false
    }
  ],
  "outputUnits": {
    "npvAtWaccUsd": "USD",
    "bisectionIrrPct": "%",
    "paybackMonths": "months"
  },
  "exampleInputs": [
    {
      "replacedAnnualSaasUsd": 24000,
      "perpetualPriceUsd": 2099
    },
    {
      "replacedAnnualSaasUsd": 32400,
      "perpetualPriceUsd": 1679.2
    },
    {
      "replacedAnnualSaasUsd": 16800,
      "perpetualPriceUsd": 3148.5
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
    const coinPerp = v.perpetualPriceUsd * (1 - v.prvCoinDiscountPct / 100);
    const outlay0 = coinPerp + v.migrationCostUsd;
    const inf = v.saasInflationPct / 100;
    const maintYr = coinPerp * (v.annualMaintPct / 100);
    const wacc = v.discountRatePct / 100;
    const cfs = [-outlay0];
    let cumSaas3 = 0, cumSaasH = 0, cumOwnH = outlay0, pvInflows = 0, fvPos = 0, paybackYrs = v.horizonYears;
    let hitPayback = false, cumNet = -outlay0;
    for (let t = 1; t <= v.horizonYears; t++) {
      const saasT = v.replacedAnnualSaasUsd * Math.pow(1 + inf, t - 1);
      const netSave = saasT - maintYr;
      cfs.push(netSave);
      if (t <= 3) cumSaas3 += saasT;
      cumSaasH += saasT;
      cumOwnH += maintYr;
      pvInflows += netSave / Math.pow(1 + wacc, t);
      fvPos += Math.max(0, netSave) * Math.pow(1 + wacc, v.horizonYears - t);
      if (!hitPayback && netSave > 0 && cumNet + netSave >= 0) {
        paybackYrs = (t - 1) + (-cumNet) / netSave;
        hitPayback = true;
      }
      cumNet += netSave;
    }
    const npv = pvInflows - outlay0;
    const npvAt = (rate) => cfs.reduce((acc, cf, idx) => acc + cf / Math.pow(1 + rate, idx), 0);
    let lo = -0.9, hi = 120;
    if (npvAt(hi) > 0) hi = 1000;
    for (let i = 0; i < 64; i++) {
      const mid = 0.5 * (lo + hi);
      if (npvAt(mid) > 0) lo = mid; else hi = mid;
    }
    const irrPct = 0.5 * (lo + hi) * 100;
    const mirrPct = (Math.pow(Math.max(1e-6, fvPos) / outlay0, 1 / v.horizonYears) - 1) * 100;
    const pi = pvInflows / outlay0;
    const crf = (wacc * Math.pow(1 + wacc, v.horizonYears)) / (Math.pow(1 + wacc, v.horizonYears) - 1);
    const eacSavings = npv * crf;
    const saasHPlus = Array.from({ length: v.horizonYears }, (_, idx) => (v.replacedAnnualSaasUsd * Math.pow(1 + inf + 0.01, idx) - maintYr) / Math.pow(1 + wacc, idx + 1)).reduce((a, b) => a + b, 0) - outlay0;
    return {
      perpetualCoinUsd: r(coinPerp, 2),
      totalInitialOutlayUsd: r(outlay0, 2),
      threeYearSaasCostUsd: r(cumSaas3, 2),
      horizonSaasCostUsd: r(cumSaasH, 2),
      horizonPerpetualTotalUsd: r(cumOwnH, 2),
      netHorizonSavingsUsd: r(cumSaasH - cumOwnH, 2),
      npvAtWaccUsd: r(npv, 2),
      profitabilityIndex: r(pi, 3),
      bisectionIrrPct: r(irrPct, 2),
      mirrReinvestedPct: r(mirrPct, 2),
      paybackMonths: r(paybackYrs * 12, 2),
      equivalentAnnualSavingUsd: r(eacSavings, 2),
      npvSensPerPctInflationUsd: r(saasHPlus - npv, 2),
      domainVerified: outlay0 > 0 && Number.isFinite(npv) && pi !== 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
