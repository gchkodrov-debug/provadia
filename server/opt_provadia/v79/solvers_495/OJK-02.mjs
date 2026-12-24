// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-02 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: OJK02_ASC606_BIGINT_REVENUE_SCHEDULE
// Title: OneJobKits #02 — Small-Business ASC-606 Contract & Invoice Kit
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-02",
  "safeSku": "OJK-02",
  "title": "OneJobKits #02 — Small-Business ASC-606 Contract & Invoice Kit",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_PDF",
  "track": "NON_WEB3",
  "priceUsd": 19,
  "domainAlgorithm": "OJK02_ASC606_BIGINT_REVENUE_SCHEDULE",
  "strata4": [
    "BIGINT PENNY ALLOCATION",
    "RETAINAGE & TAX LEDGER",
    "CONTRACT LIABILITY SPLIT",
    "ACCRUAL SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "retainerUsd",
      "label": "Contract Retainer (USD)",
      "def": 4800
    },
    {
      "k": "milestonesDone",
      "label": "Milestones Verified (1-4)",
      "def": 3
    }
  ],
  "inputConstraints": [
    {
      "k": "retainerUsd",
      "type": "number",
      "min": 50,
      "max": 5000000,
      "unit": "USD contract value",
      "integer": false
    },
    {
      "k": "milestonesDone",
      "type": "number",
      "min": 1,
      "max": 4,
      "unit": "verified milestones",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "totalMilestones",
      "label": "Total performance obligations",
      "def": 4,
      "min": 2,
      "max": 12,
      "unit": "",
      "integer": true
    },
    {
      "k": "retainagePct",
      "label": "Customer holdback percentage",
      "def": 10,
      "min": 0,
      "max": 30,
      "unit": "%",
      "integer": false
    },
    {
      "k": "taxRatePct",
      "label": "Indirect sales/VAT rate",
      "def": 8.5,
      "min": 0,
      "max": 30,
      "unit": "%",
      "integer": false
    },
    {
      "k": "marginPct",
      "label": "Estimated gross margin",
      "def": 62,
      "min": 5,
      "max": 95,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "recognizedRevenueUsd": "USD",
    "deferredContractLiabilityUsd": "USD",
    "retainageHeldUsd": "USD",
    "cashCollectibleUsd": "USD",
    "percentCompletePct": "%"
  },
  "exampleInputs": [
    {
      "retainerUsd": 4800,
      "milestonesDone": 3
    },
    {
      "retainerUsd": 6480,
      "milestonesDone": 2
    },
    {
      "retainerUsd": 3360,
      "milestonesDone": 4
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.milestonesDone > v.totalMilestones) return 'milestonesDone cannot exceed totalMilestones';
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
    const totalCents = BigInt(Math.round(v.retainerUsd * 100));
    const done = BigInt(v.milestonesDone);
    const totMs = BigInt(v.totalMilestones);
    const earnedCents = (totalCents * done) / totMs;
    const deferredCents = totalCents - earnedCents;
    const retainBps = BigInt(Math.round(v.retainagePct * 100));
    const taxBps = BigInt(Math.round(v.taxRatePct * 100));
    const retainageCents = (earnedCents * retainBps) / 10000n;
    const billedNetCents = earnedCents - retainageCents;
    const salesTaxCents = (billedNetCents * taxBps) / 10000n;
    const cashCollectibleCents = billedNetCents + salesTaxCents;
    const recognizedGrossProfitCents = (earnedCents * BigInt(Math.round(v.marginPct * 100))) / 10000n;
    const progressPct = (v.milestonesDone / v.totalMilestones) * 100;
    const nextMilestoneCents = (totalCents * (done + 1n <= totMs ? done + 1n : done)) / totMs - earnedCents;
    const toUsd = (b) => +(Number(b) / 100).toFixed(2);
    return {
      recognizedRevenueUsd: toUsd(earnedCents),
      deferredContractLiabilityUsd: toUsd(deferredCents),
      retainageHeldUsd: toUsd(retainageCents),
      netInvoicedExTaxUsd: toUsd(billedNetCents),
      salesTaxDueUsd: toUsd(salesTaxCents),
      cashCollectibleUsd: toUsd(cashCollectibleCents),
      recognizedGrossProfitUsd: toUsd(recognizedGrossProfitCents),
      percentCompletePct: r(progressPct, 2),
      effectiveCashRatioPct: r((Number(cashCollectibleCents) / Math.max(1, Number(totalCents))) * 100, 3),
      marginalMilestoneStepUsd: toUsd(nextMilestoneCents),
      domainVerified: earnedCents + deferredCents === totalCents && billedNetCents + retainageCents === earnedCents && cashCollectibleCents > 0n
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
