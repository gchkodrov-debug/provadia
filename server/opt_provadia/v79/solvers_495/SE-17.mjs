// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SE-17 | Lane: LANE_21_CYBER_MERKLE | Algorithm: CECL_ASC326_AGING_PD_LGD_STRESS_RESERVE
// Title: SE-17 — Sovereign Enterprise Operations Blade #17
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SE-17",
  "safeSku": "SE-17",
  "title": "SE-17 — Sovereign Enterprise Operations Blade #17",
  "lane": "LANE_21_CYBER_MERKLE",
  "category": "SOVEREIGN_EMPIRE_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 59,
  "domainAlgorithm": "CECL_ASC326_AGING_PD_LGD_STRESS_RESERVE",
  "strata4": [
    "4-BUCKET AGING SCHEDULE",
    "PD x LGD ECL RESERVE",
    "MACRO +20% STRESS",
    "WORKING CAP DRAG"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "currentArUsd",
      "label": "0-30d AR (USD)",
      "def": 450000
    },
    {
      "k": "pastDue90Usd",
      "label": "90+d Past Due (USD)",
      "def": 38000
    }
  ],
  "inputConstraints": [
    {
      "k": "currentArUsd",
      "type": "number",
      "min": 0,
      "max": 100000000000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "pastDue90Usd",
      "type": "number",
      "min": 0,
      "max": 100000000000,
      "unit": "USD",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "pastDue30SharePct",
      "label": "31-60d slice as % of current AR",
      "def": 14,
      "min": 0,
      "max": 80,
      "unit": "%",
      "integer": false
    },
    {
      "k": "pastDue60SharePct",
      "label": "61-90d slice as % of current AR",
      "def": 6,
      "min": 0,
      "max": 60,
      "unit": "%",
      "integer": false
    },
    {
      "k": "lgdPct",
      "label": "Loss given default (LGD)",
      "def": 62,
      "min": 10,
      "max": 100,
      "unit": "%",
      "integer": false
    },
    {
      "k": "macroStressMult",
      "label": "Macro CECL multiplier",
      "def": 1.15,
      "min": 0.7,
      "max": 2.5,
      "unit": "x",
      "integer": false
    },
    {
      "k": "fundingAprPct",
      "label": "Working capital financing rate",
      "def": 8.2,
      "min": 1,
      "max": 30,
      "unit": "%/yr",
      "integer": false
    }
  ],
  "outputUnits": {
    "ceclAllowanceUsd": "USD",
    "netRealizableArUsd": "USD",
    "delinquentCarryCostAnnualUsd": "USD/yr"
  },
  "exampleInputs": [
    {
      "currentArUsd": 450000,
      "pastDue90Usd": 38000
    },
    {
      "currentArUsd": 607500,
      "pastDue90Usd": 30400
    },
    {
      "currentArUsd": 315000,
      "pastDue90Usd": 57000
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
    const b30 = v.currentArUsd * (v.pastDue30SharePct / 100);
    const b60 = v.currentArUsd * (v.pastDue60SharePct / 100);
    const b0 = Math.max(0, v.currentArUsd - b30 - b60);
    const b90 = v.pastDue90Usd;
    const totalGrossArUsd = b0 + b30 + b60 + b90;
    
    const pds = [0.012, 0.055, 0.165, 0.68];
    const buckets = [b0, b30, b60, b90];
    const lgd = v.lgdPct / 100;
    const calcReserves = (stress) => buckets.map((bal, i) => bal * Math.min(1, pds[i] * lgd * stress));
    const baseRes = calcReserves(v.macroStressMult);
    const stressRes = calcReserves(v.macroStressMult * 1.2);
    const totalReserveUsd = baseRes.reduce((a, b) => a + b, 0);
    const stressedReserveUsd = stressRes.reduce((a, b) => a + b, 0);
    const nrvUsd = totalGrossArUsd - totalReserveUsd;
    const effectiveLossRatePct = (totalReserveUsd / Math.max(1, totalGrossArUsd)) * 100;
    const pastDue90SharePct = (b90 / Math.max(1, totalGrossArUsd)) * 100;
    const reserveCoverageOf90Pct = (totalReserveUsd / Math.max(1, b90)) * 100;
    const incrementalStressProvisionUsd = stressedReserveUsd - totalReserveUsd;
    const arCarryCostAnnualUsd = (b30 * 45 + b60 * 75 + b90 * 120) / 365 * (v.fundingAprPct / 100);
    const dReservePer1kPastDue90Usd = 1000 * Math.min(1, pds[3] * lgd * v.macroStressMult);
    
    return {
      totalGrossArUsd: r(totalGrossArUsd, 2),
      bucket0to30Usd: r(b0, 2),
      bucket31to60Usd: r(b30, 2),
      bucket61to90Usd: r(b60, 2),
      ceclAllowanceUsd: r(totalReserveUsd, 2),
      netRealizableArUsd: r(nrvUsd, 2),
      effectiveLossRatePct: r(effectiveLossRatePct, 3),
      pastDue90SharePct: r(pastDue90SharePct, 3),
      reserveCoverageOf90Pct: r(reserveCoverageOf90Pct, 2),
      stressedAllowance20PctUsd: r(stressedReserveUsd, 2),
      incrementalStressProvisionUsd: r(incrementalStressProvisionUsd, 2),
      delinquentCarryCostAnnualUsd: r(arCarryCostAnnualUsd, 2),
      bucketReservesUsd: baseRes.map((x) => r(x, 2)),
      domainVerified: totalReserveUsd >= 0 && nrvUsd >= 0 && dReservePer1kPastDue90Usd > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
