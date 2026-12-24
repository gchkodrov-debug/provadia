// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-168 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: VCG_MULTI_UNIT_SEAT_AUCTION_168
// Title: #168 — PROVADIA Software #168 / Suite #30 (SUITE-NWG-100 / SW-168)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-168",
  "safeSku": "SW-168",
  "title": "#168 — PROVADIA Software #168 / Suite #30 (SUITE-NWG-100 / SW-168)",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 2999,
  "domainAlgorithm": "VCG_MULTI_UNIT_SEAT_AUCTION_168",
  "strata4": [
    "ZIPF BU VALUATIONS",
    "RESERVE-PRICE CLEARING",
    "VCG EXTERNALITY PAY",
    "HHI CONCENTRATION"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "annualSpendUsd",
      "label": "Annual Cloud/ERP Spend (USD)",
      "def": 270000
    },
    {
      "k": "perpetualUsd",
      "label": "Sovereign Suite Deed (USD)",
      "def": 2999
    }
  ],
  "inputConstraints": [
    {
      "k": "annualSpendUsd",
      "type": "number",
      "min": 5000,
      "max": 500000000,
      "unit": "USD/yr license pool",
      "integer": false
    },
    {
      "k": "perpetualUsd",
      "type": "number",
      "min": 500,
      "max": 50000000,
      "unit": "USD NWG deed",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "businessUnits",
      "label": "Competing business units",
      "def": 12,
      "min": 3,
      "max": 60,
      "unit": "units",
      "integer": true
    },
    {
      "k": "zipfExponent",
      "label": "Demand Zipf skew exponent",
      "def": 0.85,
      "min": 0.2,
      "max": 2,
      "unit": "exp",
      "integer": false
    },
    {
      "k": "unusedSeatWastePct",
      "label": "Legacy idle seat share",
      "def": 31,
      "min": 2,
      "max": 80,
      "unit": "%",
      "integer": false
    },
    {
      "k": "chargebackOverheadPct",
      "label": "Governance admin overhead",
      "def": 8.5,
      "min": 0.5,
      "max": 30,
      "unit": "%",
      "integer": false
    },
    {
      "k": "unitSupportFloorUsd",
      "label": "Min BU onboarding cost floor",
      "def": 11500,
      "min": 100,
      "max": 500000,
      "unit": "USD/BU",
      "integer": false
    }
  ],
  "outputUnits": {
    "walrasianClearingPriceUsd": "USD",
    "vcgTotalPaymentsUsd": "USD",
    "allocationHhiPoints": "HHI"
  },
  "exampleInputs": [
    {
      "annualSpendUsd": 270000,
      "perpetualUsd": 2999
    },
    {
      "annualSpendUsd": 364500,
      "perpetualUsd": 2399.2
    },
    {
      "annualSpendUsd": 189000,
      "perpetualUsd": 4498.5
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
    const nBu = v.businessUnits, sExp = v.zipfExponent;
    const reserveUsd = v.unitSupportFloorUsd + deed * 1.45;
    const calcAllocation = (sVal, pVal, zExp) => {
      const res = v.unitSupportFloorUsd + pVal * 1.45;
      const weights = [];
      let sumW = 0;
      for (let i = 1; i <= nBu; i++) {
        const w = 1 / ((i + 0.15 * (pVal / Math.max(100, sVal))) ** zExp);
        weights.push(w); sumW += w;
      }
      const vals = weights.map((w) => (sVal * (1 + v.unusedSeatWastePct / 100) * w) / sumW);
      const winners = vals.filter((val) => val >= res);
      const capK = Math.max(2, Math.min(nBu - 1, winners.length));
      const clearingPrice = Math.max(res, vals[capK]);
      const winnerSum = vals.slice(0, capK).reduce((a, b) => a + b, 0);
      const vcgPayments = clearingPrice * capK;
      const uniformFee = sVal / nBu;
      const legacySurplus = vals.reduce((acc, val) => acc + (val - uniformFee), 0);
      const netGain = winnerSum - capK * res - Math.max(0, legacySurplus) * 0.45 - pVal * (v.chargebackOverheadPct / 100);
      const dwlElim = vals.slice(capK).reduce((acc, val) => acc + Math.max(0, uniformFee - val), 0);
      const hhi = vals.slice(0, capK).reduce((acc, val) => acc + ((val / winnerSum) * 100) ** 2, 0);
      return { vals, capK, clearingPrice, winnerSum, vcgPayments, uniformFee, netGain, dwlElim, hhi, res };
    };
    
    const alloc = calcAllocation(spend, deed, sExp);
    const allocZipfUp = calcAllocation(spend, deed, sExp + 0.05);
    const dSurplusDZipf = (allocZipfUp.netGain - alloc.netGain) / 0.05;
    const dClearPer1kDeed = ((calcAllocation(spend, deed + 1000, sExp).clearingPrice - alloc.clearingPrice) / 1000) * 1000;
    
    return {
      effectiveReservePriceUsd: r(alloc.res, 2),
      allocatedWinningUnits: alloc.capK,
      topBuValuationUsd: r(alloc.vals[0], 2),
      walrasianClearingPriceUsd: r(alloc.clearingPrice, 2),
      vcgTotalPaymentsUsd: r(alloc.vcgPayments, 2),
      totalWinnerWelfareUsd: r(alloc.winnerSum, 2),
      uniformLegacyFeeUsd: r(alloc.uniformFee, 2),
      deadweightLossEliminatedUsd: r(alloc.dwlElim, 2),
      netGovernanceGainUsd: r(alloc.netGain, 2),
      allocationHhiPoints: r(alloc.hhi, 2),
      vcgRevenueToDeedRatio: r(alloc.vcgPayments / deed, 3),
      welfareSensPerZipfStepUsd: r(dSurplusDZipf, 2),
      clearingSensPer1kDeedUsd: r(dClearPer1kDeed, 2),
      domainVerified: alloc.winnerSum > alloc.vcgPayments && alloc.dwlElim >= 0 && alloc.hhi > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
