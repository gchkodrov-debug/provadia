// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-154 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: DCF_NPV_IRR_MIRR_PAYBACK_ENGINE_154
// Title: #154 — PROVADIA SOFTWARE #154 (SUITE #16): NON-WEB3 100-IN-1 AUTONOMOUS SPECIALIST DESIGNER-BUILDER & PROBLEM-SOLVER OS (v1.0.0)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-154",
  "safeSku": "SW-154",
  "title": "#154 — PROVADIA SOFTWARE #154 (SUITE #16): NON-WEB3 100-IN-1 AUTONOMOUS SPECIALIST DESIGNER-BUILDER & PROBLEM-SOLVER OS (v1.0.0)",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 4999,
  "domainAlgorithm": "DCF_NPV_IRR_MIRR_PAYBACK_ENGINE_154",
  "strata4": [
    "LEGACY OPEX ESCALATION",
    "PERPETUAL DEED CAPEX",
    "IRR/MIRR BISECTION SOLVE",
    "NPV SENSITIVITY SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "annualSpendUsd",
      "label": "Annual Cloud/ERP Spend (USD)",
      "def": 60000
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
      "min": 1000,
      "max": 500000000,
      "unit": "USD/yr",
      "integer": false
    },
    {
      "k": "perpetualUsd",
      "type": "number",
      "min": 100,
      "max": 50000000,
      "unit": "USD deed",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "horizonYears",
      "label": "Evaluation horizon",
      "def": 5,
      "min": 2,
      "max": 20,
      "unit": "yr",
      "integer": true
    },
    {
      "k": "discountRatePct",
      "label": "Corporate discount rate",
      "def": 10,
      "min": 0.5,
      "max": 40,
      "unit": "%/yr",
      "integer": false
    },
    {
      "k": "saasEscalationPct",
      "label": "Annual SaaS price escalation",
      "def": 6,
      "min": 0,
      "max": 25,
      "unit": "%/yr",
      "integer": false
    },
    {
      "k": "maintPctOfDeed",
      "label": "Annual maintenance (% of deed)",
      "def": 12,
      "min": 0,
      "max": 40,
      "unit": "%/yr",
      "integer": false
    },
    {
      "k": "reinvestRatePct",
      "label": "MIRR reinvestment rate",
      "def": 7,
      "min": 0.5,
      "max": 30,
      "unit": "%/yr",
      "integer": false
    }
  ],
  "outputUnits": {
    "npvUsd": "USD",
    "irrPct": "%",
    "mirrPct": "%",
    "discountedPaybackMonths": "months"
  },
  "exampleInputs": [
    {
      "annualSpendUsd": 60000,
      "perpetualUsd": 4999
    },
    {
      "annualSpendUsd": 81000,
      "perpetualUsd": 3999.2
    },
    {
      "annualSpendUsd": 42000,
      "perpetualUsd": 7498.5
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.perpetualUsd > v.annualSpendUsd * 15) return 'perpetualUsd exceeds 15x annualSpendUsd';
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
    const nYr = v.horizonYears, rDisc = v.discountRatePct / 100;
    const esc = v.saasEscalationPct / 100, mFrac = v.maintPctOfDeed / 100;
    const rReinv = v.reinvestRatePct / 100;
    
    const buildCashFlows = (sVal, pVal, dRate) => {
      const cfs = [-pVal];
      let npv = -pVal, pvBenefits = 0, pvCosts = pVal, fvPos = 0, cumDisc = -pVal;
      let paybackMonths = nYr * 12, foundPayback = false;
      for (let t = 1; t <= nYr; t++) {
        const legacy = sVal * (1 + esc) ** (t - 1);
        const maint = pVal * mFrac;
        const netCf = legacy - maint;
        cfs.push(netCf);
        const df = (1 + dRate) ** t;
        npv += netCf / df;
        pvBenefits += legacy / df;
        pvCosts += maint / df;
        fvPos += Math.max(0, netCf) * (1 + rReinv) ** (nYr - t);
        const prevCum = cumDisc;
        cumDisc += netCf / df;
        if (!foundPayback && cumDisc >= 0 && netCf > 0) {
          paybackMonths = ((t - 1) + (-prevCum) / (netCf / df)) * 12;
          foundPayback = true;
        }
      }
      const mirr = (fvPos / Math.max(1e-9, pvCosts)) ** (1 / nYr) - 1;
      return { cfs, npv, pvBenefits, pvCosts, pi: pvBenefits / pvCosts, mirr, paybackMonths, foundPayback };
    };
    
    const solveIrrPct = (cfs) => {
      const npvAt = (rate) => cfs.reduce((acc, cf, idx) => acc + cf / (1 + rate) ** idx, 0);
      let lo = -0.85, hi = 2.0;
      while (npvAt(hi) > 0 && hi < 1000) hi *= 2;
      for (let it = 0; it < 64; it++) {
        const mid = 0.5 * (lo + hi);
        if (npvAt(mid) > 0) lo = mid; else hi = mid;
      }
      return 0.5 * (lo + hi) * 100;
    };
    
    const base = buildCashFlows(spend, deed, rDisc);
    const irrPct = solveIrrPct(base.cfs);
    const dNpvPerPctDisc = (buildCashFlows(spend, deed, rDisc + 0.01).npv - base.npv);
    const epsDeed = Math.max(10, deed * 0.01);
    const dIrrPer1kDeed = ((solveIrrPct(buildCashFlows(spend, deed + epsDeed, rDisc).cfs) - irrPct) / epsDeed) * 1000;
    const epsSpend = Math.max(50, spend * 0.01);
    const dPaybackPer1kSpend = ((buildCashFlows(spend + epsSpend, deed, rDisc).paybackMonths - base.paybackMonths) / epsSpend) * 1000;
    const discountedSeriesUsd = base.cfs.slice(1).map((cf, i) => r(cf / (1 + rDisc) ** (i + 1), 2));
    
    return {
      npvUsd: r(base.npv, 2),
      pvLegacyOpexUsd: r(base.pvBenefits, 2),
      pvOwnershipCostUsd: r(base.pvCosts, 2),
      profitabilityIndex: r(base.pi, 4),
      irrPct: r(irrPct, 2),
      mirrPct: r(base.mirr * 100, 3),
      discountedPaybackMonths: r(base.paybackMonths, 3),
      annualMaintenanceUsd: r(deed * mFrac, 2),
      year3NetSavingsUsd: r(base.cfs[Math.min(3, nYr)], 2),
      discountedAnnualSavingsUsd: discountedSeriesUsd,
      npvSensPerPctDiscountUsd: r(dNpvPerPctDisc, 2),
      irrSensPctPer1kDeed: r(dIrrPer1kDeed, 4),
      paybackSensMoPer1kSpend: r(dPaybackPer1kSpend, 5),
      domainVerified: base.npv > 0 && base.pi > 1 && base.foundPayback && irrPct > v.discountRatePct
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
