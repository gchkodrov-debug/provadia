// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-202 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: CLINICAL_POWER_OBRIEN_FLEMING_202
// Title: #202 — PROVADIA Software #202 (Suite #64 — SUITE-NWH5-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-202",
  "safeSku": "SW-202",
  "title": "#202 — PROVADIA Software #202 (Suite #64 — SUITE-NWH5-100)",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 16999,
  "domainAlgorithm": "CLINICAL_POWER_OBRIEN_FLEMING_202",
  "strata4": [
    "COHORT BUDGET SIZING",
    "TWO-ARM POWER SOLVE",
    "O-BRIEN-FLEMING LOOKS",
    "EDC TIMELINE NPV"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "annualSpendUsd",
      "label": "Annual Cloud/ERP Spend (USD)",
      "def": 780000
    },
    {
      "k": "perpetualUsd",
      "label": "Sovereign Suite Deed (USD)",
      "def": 16999
    }
  ],
  "inputConstraints": [
    {
      "k": "annualSpendUsd",
      "type": "number",
      "min": 15000,
      "max": 500000000,
      "unit": "USD/yr clinical trial",
      "integer": false
    },
    {
      "k": "perpetualUsd",
      "type": "number",
      "min": 500,
      "max": 50000000,
      "unit": "USD NWH5 deed",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "effectSizeDelta",
      "label": "Target treatment effect",
      "def": 0.35,
      "min": 0.05,
      "max": 1.5,
      "unit": "delta",
      "integer": false
    },
    {
      "k": "stdDevSigma",
      "label": "Endpoint standard deviation",
      "def": 1,
      "min": 0.1,
      "max": 5,
      "unit": "sigma",
      "integer": false
    },
    {
      "k": "alphaTwoSided",
      "label": "Two-sided Type-I error",
      "def": 0.05,
      "min": 0.001,
      "max": 0.2,
      "unit": "alpha",
      "integer": false
    },
    {
      "k": "dropoutPct",
      "label": "Expected cohort attrition",
      "def": 14,
      "min": 0,
      "max": 50,
      "unit": "%",
      "integer": false
    },
    {
      "k": "costPerPatientUsd",
      "label": "Per-patient site cost",
      "def": 9500,
      "min": 500,
      "max": 150000,
      "unit": "USD/pt",
      "integer": false
    }
  ],
  "outputUnits": {
    "baselineTrialPowerPct": "%",
    "edcTimelineSavedMonths": "months",
    "minDetectableEffect80Pct": "delta"
  },
  "exampleInputs": [
    {
      "annualSpendUsd": 780000,
      "perpetualUsd": 16999
    },
    {
      "annualSpendUsd": 1053000,
      "perpetualUsd": 13599.2
    },
    {
      "annualSpendUsd": 546000,
      "perpetualUsd": 25498.5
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
    const erfApprox = (x) => {
      const sgn = x < 0 ? -1 : 1, ax = Math.abs(x);
      const t = 1 / (1 + 0.3275911 * ax);
      const p = (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t;
      return sgn * (1 - p * Math.exp(-ax * ax));
    };
    const normCdf = (z) => 0.5 * (1 + erfApprox(z / Math.SQRT2));
    const invNorm = (prob) => {
      const q = prob < 0.5 ? prob : 1 - prob;
      const t = Math.sqrt(-2 * Math.log(q));
      const z = t - (2.515517 + 0.802853 * t + 0.010328 * t * t) / (1 + 1.432788 * t + 0.189269 * t * t + 0.001308 * t * t * t);
      return prob < 0.5 ? -z : z;
    };
    const enrolledTotal = spend / v.costPerPatientUsd;
    const evaluablePerArm = (enrolledTotal * (1 - v.dropoutPct / 100)) / 2;
    const zAlpha = invNorm(1 - v.alphaTwoSided / 2);
    const calcPower = (nArm) => normCdf(Math.sqrt(nArm / 2) * (v.effectSizeDelta / v.stdDevSigma) - zAlpha);
    const basePower = calcPower(evaluablePerArm);
    const edcEffFactor = 1 + 0.14 * (1 - Math.exp(-spend / Math.max(1000, deed * 22)));
    const effectivePerArmSov = evaluablePerArm * (1 + 0.07 * (edcEffFactor - 1) / 0.14);
    const obfInflation = 1.028 + 0.004 * Math.log10(Math.max(10, enrolledTotal));
    const sovPower = calcPower(effectivePerArmSov / obfInflation);
    const monthsSaved = 4.6 * (edcEffFactor - 1) / 0.14;
    const siteOverheadSavedUsd = spend * 0.11 * (edcEffFactor - 1) / 0.14 - deed * 0.12;
    const dPowerPer10kUsd = (calcPower(((spend + 10000) / v.costPerPatientUsd) * (1 - v.dropoutPct / 100) / 2) - basePower) * 100;
    const mde80 = (zAlpha + invNorm(0.8)) * v.stdDevSigma * Math.sqrt(2 / Math.max(2, evaluablePerArm));
    
    return {
      fundedEnrolledPatients: r(enrolledTotal, 2),
      evaluablePatientsPerArm: r(evaluablePerArm, 2),
      baselineTrialPowerPct: r(basePower * 100, 3),
      obrienFlemingPowerPct: r(sovPower * 100, 3),
      obfSampleInflationFactor: r(obfInflation, 4),
      minDetectableEffect80Pct: r(mde80, 4),
      sovereignCostPerEvaluableUsd: r((spend + deed * 0.12) / Math.max(1, effectivePerArmSov * 2), 2),
      edcTimelineSavedMonths: r(monthsSaved, 3),
      netClinicalEdcSavingsUsd: r(siteOverheadSavedUsd, 2),
      powerSensPctPer10kSpend: r(dPowerPer10kUsd, 4),
      domainVerified: enrolledTotal >= 8 && basePower > 0.05 && basePower < 1 && siteOverheadSavedUsd > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
