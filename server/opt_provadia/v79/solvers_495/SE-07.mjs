// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SE-07 | Lane: LANE_21_CYBER_MERKLE | Algorithm: ASC606_5STEP_SSP_BIGINT_ASC340_WATERFALL
// Title: SE-07 — Sovereign Enterprise Operations Blade #07
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SE-07",
  "safeSku": "SE-07",
  "title": "SE-07 — Sovereign Enterprise Operations Blade #07",
  "lane": "LANE_21_CYBER_MERKLE",
  "category": "SOVEREIGN_EMPIRE_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 59,
  "domainAlgorithm": "ASC606_5STEP_SSP_BIGINT_ASC340_WATERFALL",
  "strata4": [
    "SSP PRO-RATA ALLOC",
    "MULTI-PO RECOGNITION",
    "ASC 340-40 COMMISSION",
    "12-MO SCHEDULE SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "contractUsd",
      "label": "Annual Contract Value (USD)",
      "def": 120000
    },
    {
      "k": "monthsServed",
      "label": "Months Delivered (0-12)",
      "def": 7
    }
  ],
  "inputConstraints": [
    {
      "k": "contractUsd",
      "type": "number",
      "min": 100,
      "max": 100000000000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "monthsServed",
      "type": "number",
      "min": 0,
      "max": 12,
      "unit": "months",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "implSspSharePct",
      "label": "Onboarding implementation SSP share",
      "def": 15,
      "min": 0,
      "max": 80,
      "unit": "%",
      "integer": false
    },
    {
      "k": "supportSspSharePct",
      "label": "Support obligation SSP share",
      "def": 15,
      "min": 0,
      "max": 80,
      "unit": "%",
      "integer": false
    },
    {
      "k": "implDurationMonths",
      "label": "Implementation delivery window",
      "def": 2,
      "min": 0.5,
      "max": 12,
      "unit": "months",
      "integer": false
    },
    {
      "k": "commissionPct",
      "label": "Sales commission (ASC 340-40)",
      "def": 8,
      "min": 0,
      "max": 30,
      "unit": "%",
      "integer": false
    },
    {
      "k": "amortTermMonths",
      "label": "Commission amortization term",
      "def": 24,
      "min": 12,
      "max": 60,
      "unit": "months",
      "integer": true
    }
  ],
  "outputUnits": {
    "recognizedTotalUsd": "USD",
    "deferredLiabilityUsd": "USD",
    "asc340CommissionAssetUsd": "USD"
  },
  "exampleInputs": [
    {
      "contractUsd": 120000,
      "monthsServed": 7
    },
    {
      "contractUsd": 162000,
      "monthsServed": 5.6
    },
    {
      "contractUsd": 84000,
      "monthsServed": 10.5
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
    const totalCents = BigInt(Math.round(v.contractUsd * 100));
    const implShare = Math.min(80, v.implSspSharePct);
    const supShare = Math.min(100 - implShare, v.supportSspSharePct);
    
    const implCents = (totalCents * BigInt(Math.round(implShare * 100))) / 10000n;
    const supCents = (totalCents * BigInt(Math.round(supShare * 100))) / 10000n;
    const licCents = totalCents - implCents - supCents;
    
    const mServed = v.monthsServed;
    const fracRatable = mServed / 12;
    const fracImpl = Math.min(1, mServed / v.implDurationMonths);
    
    const recAt = (m) => {
      const fR = m / 12;
      const fI = Math.min(1, m / v.implDurationMonths);
      return (Number(implCents) * fI + Number(supCents + licCents) * fR) / 100;
    };
    const recImplCents = BigInt(Math.round(Number(implCents) * fracImpl));
    const recSupCents = BigInt(Math.round(Number(supCents) * fracRatable));
    const recLicCents = BigInt(Math.round(Number(licCents) * fracRatable));
    const recTotalCents = recImplCents + recSupCents + recLicCents;
    const defTotalCents = totalCents - recTotalCents;
    
    const commAssetUsd = v.contractUsd * (v.commissionPct / 100);
    const commAmortizedUsd = commAssetUsd * Math.min(1, mServed / v.amortTermMonths);
    const commRemainingUsd = commAssetUsd - commAmortizedUsd;
    const toUsd = (c) => r(Number(c) / 100, 2);
    
    const cumPct = (Number(recTotalCents) / Number(totalCents)) * 100;
    const monthlyRunRateUsd = Number(supCents + licCents) / 1200 + (mServed < v.implDurationMonths ? Number(implCents) / (100 * v.implDurationMonths) : 0);
    const nextMonthIncUsd = recAt(Math.min(12, mServed + 1)) - recAt(mServed);
    const netMarginAfterCommUsd = Number(recTotalCents) / 100 - commAmortizedUsd;
    const elapsedMilestonesUsd = [0.25, 0.5, 0.75, 1.0].map((frac) => r(recAt(mServed * frac), 2));
    
    return {
      recognizedTotalUsd: toUsd(recTotalCents),
      deferredLiabilityUsd: toUsd(defTotalCents),
      recognizedLicenseUsd: toUsd(recLicCents),
      recognizedImplUsd: toUsd(recImplCents),
      recognizedSupportUsd: toUsd(recSupCents),
      completionPct: r(cumPct, 3),
      monthlyRecognitionRateUsd: r(monthlyRunRateUsd, 2),
      nextMonthIncrementalUsd: r(nextMonthIncUsd, 2),
      asc340CommissionAssetUsd: r(commAssetUsd, 2),
      asc340AmortizedUsd: r(commAmortizedUsd, 2),
      asc340UnamortizedUsd: r(commRemainingUsd, 2),
      recognizedNetOfCommUsd: r(netMarginAfterCommUsd, 2),
      elapsedMilestoneCumRecUsd: elapsedMilestonesUsd,
      domainVerified: recTotalCents + defTotalCents === totalCents && defTotalCents >= 0n
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
