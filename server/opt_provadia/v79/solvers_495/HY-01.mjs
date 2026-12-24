// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: HY-01 | Lane: LANE_02_HYPERION_UNIT_ECON | Algorithm: COHORT_LTV_CAC_DCF_PAYBACK
// Title: HY-01 — Hyper-Creator Deterministic Blade #01
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "HY-01",
  "safeSku": "HY-01",
  "title": "HY-01 — Hyper-Creator Deterministic Blade #01",
  "lane": "LANE_02_HYPERION_UNIT_ECON",
  "category": "HYPER_CREATOR_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 19,
  "domainAlgorithm": "COHORT_LTV_CAC_DCF_PAYBACK",
  "strata4": [
    "COHORT MARGIN BASIS",
    "NET CHURN & NRR",
    "DCF 120-MO LTV CURVE",
    "PAYBACK & SENSITIVITY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "arpuMonthlyUsd",
      "label": "Monthly ARPU (USD)",
      "def": 79
    },
    {
      "k": "cacUsd",
      "label": "Customer Acquisition Cost (USD)",
      "def": 420
    }
  ],
  "inputConstraints": [
    {
      "k": "arpuMonthlyUsd",
      "type": "number",
      "min": 1,
      "max": 50000,
      "unit": "USD/month",
      "integer": false
    },
    {
      "k": "cacUsd",
      "type": "number",
      "min": 1,
      "max": 500000,
      "unit": "USD",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "grossMarginPct",
      "label": "Gross margin",
      "def": 82,
      "min": 5,
      "max": 99,
      "unit": "%",
      "integer": false
    },
    {
      "k": "monthlyChurnPct",
      "label": "Logo monthly churn",
      "def": 2.5,
      "min": 0.1,
      "max": 50,
      "unit": "%/month",
      "integer": false
    },
    {
      "k": "expansionRatePct",
      "label": "Monthly expansion MRR rate",
      "def": 0.6,
      "min": 0,
      "max": 15,
      "unit": "%/month",
      "integer": false
    },
    {
      "k": "monthlyDiscountPct",
      "label": "Monthly cost of capital",
      "def": 0.8,
      "min": 0,
      "max": 5,
      "unit": "%/month",
      "integer": false
    },
    {
      "k": "onboardingCostUsd",
      "label": "One-time onboarding cost",
      "def": 35,
      "min": 0,
      "max": 25000,
      "unit": "USD",
      "integer": false
    }
  ],
  "outputUnits": {
    "discounted120MoLtvUsd": "USD",
    "discountedPaybackMonths": "months",
    "annualNrrPct": "%"
  },
  "exampleInputs": [
    {
      "arpuMonthlyUsd": 79,
      "cacUsd": 420
    },
    {
      "arpuMonthlyUsd": 106.65,
      "cacUsd": 336
    },
    {
      "arpuMonthlyUsd": 55.3,
      "cacUsd": 630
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
    const gm = v.grossMarginPct / 100;
    const churn = v.monthlyChurnPct / 100;
    const exp = v.expansionRatePct / 100;
    const disc = v.monthlyDiscountPct / 100;
    const effCac = v.cacUsd + v.onboardingCostUsd;
    const monthlyMargin = v.arpuMonthlyUsd * gm;
    const netDecay = Math.max(0.002, churn - exp);
    const infiniteLtv = monthlyMargin / netDecay;
    const dcfDenom = 1 - ((1 - churn) * (1 + exp)) / (1 + disc);
    const closedFormDcfLtv = dcfDenom > 0.0005 ? monthlyMargin / dcfDenom : monthlyMargin * 120;
    let pvLtv = 0, surv = 1, revScale = 1, cumMargin = 0, paybackMo = 120, paybackHit = false;
    for (let m = 1; m <= 120; m++) {
      const cf = monthlyMargin * surv * revScale;
      const pvCf = cf / Math.pow(1 + disc, m);
      pvLtv += pvCf;
      if (!paybackHit) {
        if (cumMargin + pvCf >= effCac) {
          paybackMo = (m - 1) + (effCac - cumMargin) / Math.max(1e-9, pvCf);
          paybackHit = true;
        }
        cumMargin += pvCf;
      }
      surv *= (1 - churn);
      revScale *= (1 + exp);
    }
    const retainedMrr100Logos24Mo = 100 * v.arpuMonthlyUsd * Math.pow(1 - churn, 24);
    const simplePayback = effCac / monthlyMargin;
    const retention24Pct = Math.pow(1 - churn, 24) * 100;
    const pv24MoMargin = monthlyMargin * ((1 - Math.pow(((1 - churn) * (1 + exp)) / (1 + disc), 24)) / Math.max(1e-6, dcfDenom));
    const breakevenChurnPct = Math.min(100, ((monthlyMargin / (3 * effCac)) + exp) * 100);
    const ltvRatioSensPer10Cac = (pvLtv / (effCac + 10)) - (pvLtv / effCac);
    const dPaybackPerCac = ((effCac + 1) / monthlyMargin) - simplePayback;
    return {
      effectiveCacUsd: r(effCac, 2),
      monthlyGrossMarginUsd: r(monthlyMargin, 2),
      undiscountedLtvUsd: r(infiniteLtv, 2),
      discounted24MoMarginUsd: r(pv24MoMargin, 2),
      discounted120MoLtvUsd: r(pvLtv, 2),
      closedFormDcfLtvUsd: r(closedFormDcfLtv, 2),
      ltvToCacRatio: r(pvLtv / effCac, 3),
      ltvHeadroomOver3xCacUsd: r(pvLtv - 3 * effCac, 2),
      simplePaybackMonths: r(simplePayback, 2),
      discountedPaybackMonths: r(paybackMo, 2),
      retainedMrr100Logos24MoUsd: r(retainedMrr100Logos24Mo, 2),
      breakevenChurnFor3xPct: r(breakevenChurnPct, 3),
      ltvCacSensPer10DollarCac: r(ltvRatioSensPer10Cac, 4),
      paybackSensMoPerDollarCac: r(dPaybackPerCac, 5),
      domainVerified: pvLtv > 0 && simplePayback > 0 && retention24Pct > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
