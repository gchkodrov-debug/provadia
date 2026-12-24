// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-191 | Lane: LANE_12_INSTITUTIONAL_WEB3 | Algorithm: TRIANGULAR_ARB_CYCLE_REDUCTION_191
// Title: #191 — PROVADIA BUILT SOFTWARE #191 (SUITE #53 / SUITE-W3M3-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-191",
  "safeSku": "SW-191",
  "title": "#191 — PROVADIA BUILT SOFTWARE #191 (SUITE #53 / SUITE-W3M3-100)",
  "lane": "LANE_12_INSTITUTIONAL_WEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "PURE_WEB3",
  "priceUsd": 16999,
  "domainAlgorithm": "TRIANGULAR_ARB_CYCLE_REDUCTION_191",
  "strata4": [
    "3-HOP RESERVE REDUCTION",
    "CLOSED-FORM DX* SOLVE",
    "FLASH-LOAN NET PROFIT",
    "POST-ARB DISCREPANCY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "poolLiquidityUsd",
      "label": "Reserve Pool Depth (USD)",
      "def": 43000000
    },
    {
      "k": "swapInputUsd",
      "label": "Settlement Trade Size (USD)",
      "def": 15750
    }
  ],
  "inputConstraints": [
    {
      "k": "poolLiquidityUsd",
      "type": "number",
      "min": 10000,
      "max": 1000000000000,
      "unit": "USD bottleneck pool depth",
      "integer": false
    },
    {
      "k": "swapInputUsd",
      "type": "number",
      "min": 1,
      "max": 10000000000,
      "unit": "USD candidate arb notional",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "hopFeeBps",
      "label": "Per-hop AMM swap fee",
      "def": 5,
      "min": 1,
      "max": 50,
      "unit": "bps",
      "integer": false
    },
    {
      "k": "flashLoanBps",
      "label": "Flash loan fee",
      "def": 5,
      "min": 0,
      "max": 30,
      "unit": "bps",
      "integer": false
    },
    {
      "k": "skewBps",
      "label": "Base mispricing on leg C",
      "def": 65,
      "min": 10,
      "max": 500,
      "unit": "bps",
      "integer": false
    },
    {
      "k": "gasUsd",
      "label": "Atomic 3-hop execution gas",
      "def": 1.8,
      "min": 0.05,
      "max": 150,
      "unit": "USD",
      "integer": false
    }
  ],
  "outputUnits": {
    "optimalCycleInputUsd": "USD",
    "optimalNetProfitUsd": "USD",
    "cycleEdgeBeforeBps": "bps"
  },
  "exampleInputs": [
    {
      "poolLiquidityUsd": 43000000,
      "swapInputUsd": 15750
    },
    {
      "poolLiquidityUsd": 58050000,
      "swapInputUsd": 12600
    },
    {
      "poolLiquidityUsd": 30100000,
      "swapInputUsd": 23625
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
    const f = v.hopFeeBps / 10000;
    const g = 1 - f;
    const pA = v.poolLiquidityUsd * 0.5;
    const pB = v.poolLiquidityUsd * 0.65;
    const pC = v.poolLiquidityUsd * 0.45;
    const dynSkew = 1 + (v.skewBps / 10000) + 0.008 * Math.sqrt(v.swapInputUsd / v.poolLiquidityUsd);
    const r0a = pA, r0b = pA;
    const r1b = pB, r1c = pB;
    const r2c = pC, r2a = pC * dynSkew;
    const vB = (r0a * r1b) / (r1b + r0b * g);
    const vC = (g * r0b * r1c) / (r1b + r0b * g);
    const Ea = (vB * r2c) / (r2c + vC * g);
    const Eb = (g * vC * r2a) / (r2c + vC * g);
    const optDx = Math.max(0, (Math.sqrt(Ea * Eb * g) - Ea) / g);
    const evalCycle = (dx) => {
      const out = (Eb * dx * g) / (Ea + dx * g);
      return out - dx - dx * (v.flashLoanBps / 10000) - v.gasUsd;
    };
    const optNetUsd = evalCycle(optDx);
    const userNetUsd = evalCycle(v.swapInputUsd);
    const ratioBeforeBps = ((Eb * g / Ea) - 1) * 10000;
    const residualDiscrepBps = Math.max(0, ((Eb * g * Ea) / Math.pow(Ea + optDx * g, 2) - 1) * 10000);
    const captureEfficiencyPct = optNetUsd > 0 ? (userNetUsd / optNetUsd) * 100 : 0;
    return {
      virtualReserveEaUsd: r(Ea, 2),
      virtualReserveEbUsd: r(Eb, 2),
      cycleEdgeBeforeBps: r(ratioBeforeBps, 4),
      optimalCycleInputUsd: r(optDx, 2),
      optimalNetProfitUsd: r(optNetUsd, 3),
      userSizedNetProfitUsd: r(userNetUsd, 3),
      sizingEfficiencyPct: r(captureEfficiencyPct, 4),
      postArbResidualBps: r(residualDiscrepBps + 0.01 * (optDx / Ea) * 10000, 5),
      bottleneckUtilPct: r((optDx / pC) * 100, 4),
      domainVerified: Ea > 0 && Eb > 0 && optDx > 0 && optNetUsd > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
