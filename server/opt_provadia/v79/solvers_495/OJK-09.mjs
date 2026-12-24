// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-09 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: OJK09_SINGLE_LEVEL_BIGINT_PAYOUT_WATERFALL
// Title: OneJobKits #09 — W19 Single-Level Ethical Creator Distribution Kit
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-09",
  "safeSku": "OJK-09",
  "title": "OneJobKits #09 — W19 Single-Level Ethical Creator Distribution Kit",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_PDF",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "OJK09_SINGLE_LEVEL_BIGINT_PAYOUT_WATERFALL",
  "strata4": [
    "REFUND & FEE DEDUCTION",
    "SINGLE-LEVEL SHARE",
    "BIGINT NET RETAINED",
    "BREAK-EVEN SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "salesUsd",
      "label": "Creator Sales (USD)",
      "def": 10000
    },
    {
      "k": "refPct",
      "label": "Single-Level Share (%)",
      "def": 25
    }
  ],
  "inputConstraints": [
    {
      "k": "salesUsd",
      "type": "number",
      "min": 10,
      "max": 10000000,
      "unit": "USD gross sales",
      "integer": false
    },
    {
      "k": "refPct",
      "type": "number",
      "min": 1,
      "max": 45,
      "unit": "% single-level share",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "paymentFeePct",
      "label": "Card processor fee %",
      "def": 2.9,
      "min": 0,
      "max": 8,
      "unit": "%",
      "integer": false
    },
    {
      "k": "fixedFeeUsd",
      "label": "Per-transaction fixed fee",
      "def": 0.3,
      "min": 0,
      "max": 2,
      "unit": "USD/tx",
      "integer": false
    },
    {
      "k": "avgOrderUsd",
      "label": "Average order value",
      "def": 79,
      "min": 5,
      "max": 5000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "refundReservePct",
      "label": "Refund/chargeback reserve",
      "def": 3,
      "min": 0,
      "max": 20,
      "unit": "%",
      "integer": false
    },
    {
      "k": "platformOpsPct",
      "label": "Platform operations fee",
      "def": 8,
      "min": 0,
      "max": 30,
      "unit": "%",
      "integer": false
    },
    {
      "k": "launchCostUsd",
      "label": "Creator campaign setup cost",
      "def": 500,
      "min": 50,
      "max": 50000,
      "unit": "USD",
      "integer": false
    }
  ],
  "outputUnits": {
    "refundReserveUsd": "USD",
    "processorFeesUsd": "USD",
    "singleLevelAffiliateUsd": "USD",
    "creatorRetainedNetUsd": "USD",
    "effectiveTakeRatePct": "%"
  },
  "exampleInputs": [
    {
      "salesUsd": 10000,
      "refPct": 25
    },
    {
      "salesUsd": 13500,
      "refPct": 20
    },
    {
      "salesUsd": 7000,
      "refPct": 37.5
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.refPct + v.platformOpsPct + v.paymentFeePct + v.refundReservePct >= 95) return 'combined deductions must stay below 95%';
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
    const grossCents = BigInt(Math.round(v.salesUsd * 100));
    const txCount = Math.max(1, Math.round(v.salesUsd / v.avgOrderUsd));
    const refundCents = (grossCents * BigInt(Math.round(v.refundReservePct * 100))) / 10000n;
    const procPctCents = (grossCents * BigInt(Math.round(v.paymentFeePct * 100))) / 10000n;
    const procFixedCents = BigInt(txCount) * BigInt(Math.round(v.fixedFeeUsd * 100));
    const totalProcCents = procPctCents + procFixedCents;
    const netPoolCents = grossCents - refundCents - totalProcCents;
    const refCents = (netPoolCents * BigInt(Math.round(v.refPct * 100))) / 10000n;
    const opsCents = (netPoolCents * BigInt(Math.round(v.platformOpsPct * 100))) / 10000n;
    const retainedCents = netPoolCents - refCents - opsCents;
    const toUsd = (b) => +(Number(b) / 100).toFixed(2);
    const retainedPerTx = Number(retainedCents) / (100 * txCount);
    const breakEvenOrders = v.launchCostUsd / Math.max(0.01, retainedPerTx);
    const effCreatorMarginPct = (Number(retainedCents) / Math.max(1, Number(grossCents))) * 100;
    const sensitivity1PctUsd = -(Number(netPoolCents) / 10000);
    return {
      estimatedOrderCount: txCount,
      refundReserveUsd: toUsd(refundCents),
      processorFeesUsd: toUsd(totalProcCents),
      netDistributablePoolUsd: toUsd(netPoolCents),
      singleLevelAffiliateUsd: toUsd(refCents),
      platformOpsUsd: toUsd(opsCents),
      creatorRetainedNetUsd: toUsd(retainedCents),
      effectiveTakeRatePct: r(100 - effCreatorMarginPct, 3),
      retainedPerOrderUsd: r(retainedPerTx, 2),
      campaignBreakEvenOrders: r(breakEvenOrders, 2),
      retainedDeltaPer1PctShareUsd: r(sensitivity1PctUsd, 2),
      domainVerified: retainedCents > 0n && refundCents + totalProcCents + refCents + opsCents + retainedCents === grossCents
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
