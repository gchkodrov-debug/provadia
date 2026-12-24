// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: HY-11 | Lane: LANE_02_HYPERION_UNIT_ECON | Algorithm: AFFILIATE_SINGLE_TIER_BIGINT_LEDGER
// Title: HY-11 — Hyper-Creator Deterministic Blade #11
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "HY-11",
  "safeSku": "HY-11",
  "title": "HY-11 — Hyper-Creator Deterministic Blade #11",
  "lane": "LANE_02_HYPERION_UNIT_ECON",
  "category": "HYPER_CREATOR_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 19,
  "domainAlgorithm": "AFFILIATE_SINGLE_TIER_BIGINT_LEDGER",
  "strata4": [
    "GROSS TO CENT LEDGER",
    "GATEWAY & REFUND ESCROW",
    "SINGLE-TIER W19 SPLIT",
    "ZERO-DRIFT RECONCILE"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "referralSalesUsd",
      "label": "Monthly Referral Gross (USD)",
      "def": 18500
    },
    {
      "k": "commissionPct",
      "label": "Creator Tier Rate (25-30%)",
      "def": 28
    }
  ],
  "inputConstraints": [
    {
      "k": "referralSalesUsd",
      "type": "number",
      "min": 10,
      "max": 10000000,
      "unit": "USD/month",
      "integer": false
    },
    {
      "k": "commissionPct",
      "type": "number",
      "min": 25,
      "max": 30,
      "unit": "%",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "refundReservePct",
      "label": "Clawback refund reserve",
      "def": 5,
      "min": 0,
      "max": 25,
      "unit": "%",
      "integer": false
    },
    {
      "k": "clawbackWindowDays",
      "label": "Refund holdback window",
      "def": 30,
      "min": 7,
      "max": 90,
      "unit": "days",
      "integer": true
    },
    {
      "k": "paymentFeePct",
      "label": "Payment processor fee",
      "def": 2.9,
      "min": 0.5,
      "max": 8,
      "unit": "%",
      "integer": false
    },
    {
      "k": "fixedFeePerTxnUsd",
      "label": "Fixed fee per transaction",
      "def": 0.3,
      "min": 0,
      "max": 2,
      "unit": "USD/txn",
      "integer": false
    },
    {
      "k": "avgOrderUsd",
      "label": "Average referred order",
      "def": 149,
      "min": 10,
      "max": 10000,
      "unit": "USD/order",
      "integer": false
    },
    {
      "k": "withholdingTaxPct",
      "label": "Backup tax withholding",
      "def": 0,
      "min": 0,
      "max": 30,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "creatorImmediateNetUsd": "USD",
    "houseNetContributionUsd": "USD",
    "refundReserveEscrowUsd": "USD"
  },
  "exampleInputs": [
    {
      "referralSalesUsd": 18500,
      "commissionPct": 28
    },
    {
      "referralSalesUsd": 24975,
      "commissionPct": 25.5
    },
    {
      "referralSalesUsd": 12950,
      "commissionPct": 29.8
    }
  ],
  "exampleInputsSource": "override(defaults + 2 author vectors)"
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
    const grossCents = BigInt(Math.round(v.referralSalesUsd * 100));
    const txns = Math.max(1, Math.round(v.referralSalesUsd / v.avgOrderUsd));
    const feePctBps = BigInt(Math.round(v.paymentFeePct * 100));
    const feeCents = (grossCents * feePctBps) / 10000n + BigInt(txns) * BigInt(Math.round(v.fixedFeePerTxnUsd * 100));
    const afterFeeCents = grossCents > feeCents ? grossCents - feeCents : 0n;
    const reserveBps = BigInt(Math.round(v.refundReservePct * 100));
    const reserveCents = (afterFeeCents * reserveBps) / 10000n;
    const commissionableCents = afterFeeCents - reserveCents;
    const rateBps = BigInt(Math.round(v.commissionPct * 100));
    const creatorGrossCommCents = (commissionableCents * rateBps) / 10000n;
    const taxBps = BigInt(Math.round(v.withholdingTaxPct * 100));
    const taxHoldCents = (creatorGrossCommCents * taxBps) / 10000n;
    const creatorNetPayoutCents = creatorGrossCommCents - taxHoldCents;
    const houseNetCents = commissionableCents - creatorGrossCommCents;
    const deferredCreatorCents = (reserveCents * rateBps) / 10000n;
    const varianceCents = grossCents - feeCents - reserveCents - creatorNetPayoutCents - taxHoldCents - houseNetCents;
    const effTakePct = Number(creatorGrossCommCents) / Math.max(1, Number(grossCents)) * 100;
    const sensPer1kSales = 1000 * (1 - v.paymentFeePct / 100) * (1 - v.refundReservePct / 100) * (v.commissionPct / 100) - (v.fixedFeePerTxnUsd * (1000 / v.avgOrderUsd) * (1 - v.refundReservePct / 100) * (v.commissionPct / 100));
    return {
      estimatedOrders: txns,
      grossSalesUsd: r(Number(grossCents) / 100, 2),
      paymentFeesUsd: r(Number(feeCents) / 100, 2),
      refundReserveEscrowUsd: r(Number(reserveCents) / 100, 2),
      commissionableBasisUsd: r(Number(commissionableCents) / 100, 2),
      creatorGrossCommissionUsd: r(Number(creatorGrossCommCents) / 100, 2),
      afterFeeNetSalesUsd: r(Number(afterFeeCents) / 100, 2),
      creatorShareOfAfterFeePct: r((Number(creatorGrossCommCents) / Math.max(1, Number(afterFeeCents))) * 100, 3),
      creatorImmediateNetUsd: r(Number(creatorNetPayoutCents) / 100, 2),
      deferredEscrowBonusUsd: r(Number(deferredCreatorCents) / 100, 2),
      houseNetContributionUsd: r(Number(houseNetCents) / 100, 2),
      effectiveGrossCommissionPct: r(effTakePct, 3),
      clawbackWindowEscrowUsd: r((Number(reserveCents) / 100) * (v.clawbackWindowDays / 30), 2),
      creatorDeltaPer1kSalesUsd: r(sensPer1kSales, 2),
      domainVerified: varianceCents === 0n && grossCents >= creatorGrossCommCents
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
