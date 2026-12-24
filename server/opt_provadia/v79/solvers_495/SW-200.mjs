// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-200 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: ERLANG_B_BLOCKING_CAPACITY_OPT_200
// Title: #200 — PROVADIA BUILT SOFTWARE #200 (SUITE #62 / SUITE-NWH4-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-200",
  "safeSku": "SW-200",
  "title": "#200 — PROVADIA BUILT SOFTWARE #200 (SUITE #62 / SUITE-NWH4-100)",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 14999,
  "domainAlgorithm": "ERLANG_B_BLOCKING_CAPACITY_OPT_200",
  "strata4": [
    "TRAFFIC ERLANG LOAD",
    "ERLANG-B RECURSION",
    "OPTIMAL POOL C*",
    "BLOCKING COST SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "annualSpendUsd",
      "label": "Annual Cloud/ERP Spend (USD)",
      "def": 750000
    },
    {
      "k": "perpetualUsd",
      "label": "Sovereign Suite Deed (USD)",
      "def": 14999
    }
  ],
  "inputConstraints": [
    {
      "k": "annualSpendUsd",
      "type": "number",
      "min": 10000,
      "max": 500000000,
      "unit": "USD/yr capacity pool",
      "integer": false
    },
    {
      "k": "perpetualUsd",
      "type": "number",
      "min": 500,
      "max": 50000000,
      "unit": "USD NWH4 deed",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "costPerSlotMonthUsd",
      "label": "Pool unit monthly cost",
      "def": 1450,
      "min": 50,
      "max": 25000,
      "unit": "USD/slot-mo",
      "integer": false
    },
    {
      "k": "holdingTimeMin",
      "label": "Mean session holding time",
      "def": 18,
      "min": 0.5,
      "max": 480,
      "unit": "min",
      "integer": false
    },
    {
      "k": "blockedPenaltyUsd",
      "label": "Lost-call penalty value",
      "def": 85,
      "min": 1,
      "max": 5000,
      "unit": "USD/block",
      "integer": false
    },
    {
      "k": "schedGainPct",
      "label": "Holding-time compression via suite",
      "def": 19,
      "min": 1,
      "max": 60,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "offeredTrafficErlangsSovereign": "Erlang",
    "optimalBlockingProbPct": "%"
  },
  "exampleInputs": [
    {
      "annualSpendUsd": 750000,
      "perpetualUsd": 14999
    },
    {
      "annualSpendUsd": 1012500,
      "perpetualUsd": 11999.2
    },
    {
      "annualSpendUsd": 525000,
      "perpetualUsd": 22498.5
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
    const legacySlots = spend / (v.costPerSlotMonthUsd * 12);
    const offeredErlangsLegacy = Math.max(1.2, legacySlots * 0.72);
    const effGain = (v.schedGainPct / 100) * (1 - 0.15 * Math.min(1, deed / (spend * 0.08)));
    const offeredErlangsSov = offeredErlangsLegacy * (1 - effGain);
    const callsPerYr = (offeredErlangsLegacy * 8760 * 60) / v.holdingTimeMin;
    
    const erlangB = (c, a) => {
      let b = 1;
      for (let k = 1; k <= c; k++) b = (a * b) / (k + a * b);
      return b;
    };
    
    const totalPoolCost = (c, a) => {
      const b = erlangB(c, a);
      const blockedCalls = callsPerYr * (a / offeredErlangsLegacy) * b;
      return { b, blockedCalls, slotCost: c * v.costPerSlotMonthUsd * 12, penCost: blockedCalls * v.blockedPenaltyUsd, total: c * v.costPerSlotMonthUsd * 12 + blockedCalls * v.blockedPenaltyUsd };
    };
    
    let cOpt = Math.max(1, Math.floor(offeredErlangsSov * 0.5));
    let best = totalPoolCost(cOpt, offeredErlangsSov);
    const cMax = Math.ceil(offeredErlangsLegacy * 2.5) + 40;
    for (let c = cOpt + 1; c <= cMax; c++) {
      const cur = totalPoolCost(c, offeredErlangsSov);
      if (cur.total < best.total) { best = cur; cOpt = c; }
    }
    const legacyStats = totalPoolCost(Math.max(1, Math.round(legacySlots)), offeredErlangsLegacy);
    const carriedErlangs = offeredErlangsSov * (1 - best.b);
    const margPrev = totalPoolCost(Math.max(1, cOpt - 1), offeredErlangsSov);
    const marginalSlotValueUsd = margPrev.penCost - best.penCost;
    const netSavingsUsd = legacyStats.total - best.total - deed * 0.1;
    
    return {
      offeredTrafficErlangsLegacy: r(offeredErlangsLegacy, 3),
      offeredTrafficErlangsSovereign: r(offeredErlangsSov, 3),
      optimalPoolCapacitySlots: cOpt,
      optimalBlockingProbPct: r(best.b * 100, 4),
      legacyBlockingProbPct: r(legacyStats.b * 100, 4),
      carriedTrafficErlangs: r(carriedErlangs, 3),
      blockedPenaltyCostOptUsdYr: r(best.penCost, 2),
      legacyTotalPoolCostUsdYr: r(legacyStats.total, 2),
      optimalTotalPoolCostUsdYr: r(best.total, 2),
      marginalValueLastSlotUsdYr: r(marginalSlotValueUsd, 2),
      netAnnualSchedulingSavingsUsd: r(netSavingsUsd, 2),
      domainVerified: best.total < legacyStats.total && cOpt > 0 && best.b < 0.5
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
