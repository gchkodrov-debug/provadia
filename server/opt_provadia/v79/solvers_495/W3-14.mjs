// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: W3-14 | Lane: LANE_05_WEB3_MINT_AMM | Algorithm: TOKEN_VESTING_TGE_CLIFF_LINEAR_STREAM
// Title: W3-14 — Non-Custodial Web3 Verification Blade #14
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "W3-14",
  "safeSku": "W3-14",
  "title": "W3-14 — Non-Custodial Web3 Verification Blade #14",
  "lane": "LANE_05_WEB3_MINT_AMM",
  "category": "WEB3_PROTOCOL_BLADE",
  "track": "PURE_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "TOKEN_VESTING_TGE_CLIFF_LINEAR_STREAM",
  "strata4": [
    "TGE & CLIFF BOUNDARY GATE",
    "LINEAR STREAM ACCRUAL",
    "NEXT-MONTH DELTA & RATE",
    "AFTER-TAX LIQUID VALUE"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "totalGrantTokens",
      "label": "Total Grant Tokens",
      "def": 100000
    },
    {
      "k": "monthsElapsed",
      "label": "Months Elapsed",
      "def": 18
    }
  ],
  "inputConstraints": [
    {
      "k": "totalGrantTokens",
      "type": "number",
      "min": 10,
      "max": 100000000000,
      "unit": "total granted tokens",
      "integer": false
    },
    {
      "k": "monthsElapsed",
      "type": "number",
      "min": 0,
      "max": 120,
      "unit": "months since grant",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "cliffMonths",
      "label": "Vesting cliff duration",
      "def": 12,
      "min": 0,
      "max": 48,
      "unit": "months",
      "integer": false
    },
    {
      "k": "totalDurationMonths",
      "label": "Full vesting schedule length",
      "def": 48,
      "min": 12,
      "max": 120,
      "unit": "months",
      "integer": false
    },
    {
      "k": "tgeUnlockPct",
      "label": "Immediate TGE unlock fraction",
      "def": 5,
      "min": 0,
      "max": 50,
      "unit": "%",
      "integer": false
    },
    {
      "k": "tokenPriceUsd",
      "label": "Token spot price",
      "def": 2.4,
      "min": 0.0001,
      "max": 100000,
      "unit": "USD/tok",
      "integer": false
    },
    {
      "k": "taxWithholdPct",
      "label": "Estimated tax withholding",
      "def": 15,
      "min": 0,
      "max": 60,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "vestedTokens": "tok",
    "vestedPct": "%",
    "vestedValueUsd": "USD",
    "afterTaxLiquidUsd": "USD"
  },
  "exampleInputs": [
    {
      "totalGrantTokens": 100000,
      "monthsElapsed": 18
    },
    {
      "totalGrantTokens": 135000,
      "monthsElapsed": 9
    },
    {
      "totalGrantTokens": 70000,
      "monthsElapsed": 30
    }
  ],
  "exampleInputsSource": "override(defaults + 2 author vectors)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.cliffMonths >= v.totalDurationMonths) return 'cliffMonths must be less than totalDurationMonths';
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
    const total = v.totalGrantTokens, m = v.monthsElapsed;
    const cliff = v.cliffMonths, dur = v.totalDurationMonths;
    const tgeTokens = total * (v.tgeUnlockPct / 100);
    const vestingPool = total - tgeTokens;
    const vestedAt = (mo) => {
      if (mo < cliff) return tgeTokens;
      if (mo >= dur) return total;
      return tgeTokens + vestingPool * (mo / dur);
    };
    const vested = vestedAt(m);
    const vestedNextMo = vestedAt(m + 1);
    const nextMonthDelta = vestedNextMo - vested;
    const locked = total - vested;
    const vestedPct = (vested / total) * 100;
    const cliffJumpTokens = cliff > 0 ? vestingPool * (cliff / dur) : 0;
    const cliffPassed = m >= cliff;
    const monthsToCliff = Math.max(0, cliff - m);
    const monthsToFull = Math.max(0, dur - m);
    const dailyRate = cliffPassed && m < dur ? vestingPool / (dur * 30.4375) : 0;
    const vestedValUsd = vested * v.tokenPriceUsd;
    const afterTaxUsd = vestedValUsd * (1 - v.taxWithholdPct / 100);
    return {
      cliffPassed,
      tgeUnlockedTokens: r(tgeTokens, 2),
      cliffUnlockJumpTokens: r(cliffJumpTokens, 2),
      vestedTokens: r(vested, 2),
      lockedRemainingTokens: r(locked, 2),
      vestedPct: r(vestedPct, 2),
      nextMonthUnlockTokens: r(nextMonthDelta, 2),
      dailyStreamRateTokens: r(dailyRate, 3),
      monthsUntilCliff: r(monthsToCliff, 2),
      monthsToFullVest: r(monthsToFull, 2),
      vestedValueUsd: r(vestedValUsd, 2),
      afterTaxLiquidUsd: r(afterTaxUsd, 2),
      lockedOverhangUsd: r(locked * v.tokenPriceUsd, 2),
      domainVerified: vested >= tgeTokens && Math.abs(vested + locked - total) < 0.02
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
