// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-151 | Lane: LANE_12_INSTITUTIONAL_WEB3 | Algorithm: CENTAUR_STABLESWAP_NEWTON_TREASURY_151
// Title: #151 — PROVADIA SOFTWARE #151 (SUITE #13): SOVEREIGN WEB3 CENTAUR-100M 50-IN-1 GLOBAL STABLECOIN ORCHESTRATION, TOKENIZED TREASURY, PRIME BROKERA
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-151",
  "safeSku": "SW-151",
  "title": "#151 — PROVADIA SOFTWARE #151 (SUITE #13): SOVEREIGN WEB3 CENTAUR-100M 50-IN-1 GLOBAL STABLECOIN ORCHESTRATION, TOKENIZED TREASURY, PRIME BROKERA",
  "lane": "LANE_12_INSTITUTIONAL_WEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "PURE_WEB3",
  "priceUsd": 2799,
  "domainAlgorithm": "CENTAUR_STABLESWAP_NEWTON_TREASURY_151",
  "strata4": [
    "STABLESWAP INVARIANT D",
    "NEWTON-RAPHSON Y SOLVE",
    "CPMM SLIPPAGE DELTA",
    "T-BILL RESERVE YIELD"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "poolLiquidityUsd",
      "label": "Reserve Pool Depth (USD)",
      "def": 3000000
    },
    {
      "k": "swapInputUsd",
      "label": "Settlement Trade Size (USD)",
      "def": 5750
    }
  ],
  "inputConstraints": [
    {
      "k": "poolLiquidityUsd",
      "type": "number",
      "min": 10000,
      "max": 1000000000000,
      "unit": "USD stablecoin pool TVL",
      "integer": false
    },
    {
      "k": "swapInputUsd",
      "type": "number",
      "min": 1,
      "max": 10000000000,
      "unit": "USD redemption/swap size",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "ampFactorA",
      "label": "Curve amplification factor A",
      "def": 120,
      "min": 1,
      "max": 5000,
      "unit": "dimensionless",
      "integer": false
    },
    {
      "k": "poolFeeBps",
      "label": "StableSwap pool fee",
      "def": 4,
      "min": 0.5,
      "max": 50,
      "unit": "bps",
      "integer": false
    },
    {
      "k": "tbillYieldPct",
      "label": "Backing T-Bill reserve yield",
      "def": 4.85,
      "min": 0,
      "max": 15,
      "unit": "%",
      "integer": false
    },
    {
      "k": "imbalanceSkewPct",
      "label": "Initial coin-0 share of pool",
      "def": 52,
      "min": 20,
      "max": 80,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "invariantDUsd": "USD",
    "stableSwapOutUsd": "USD",
    "stableSlippageBps": "bps",
    "annualTbillIncomeUsd": "USD/yr"
  },
  "exampleInputs": [
    {
      "poolLiquidityUsd": 3000000,
      "swapInputUsd": 5750
    },
    {
      "poolLiquidityUsd": 4050000,
      "swapInputUsd": 4600
    },
    {
      "poolLiquidityUsd": 2100000,
      "swapInputUsd": 8625
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.swapInputUsd >= v.poolLiquidityUsd * 0.45) return 'swapInputUsd must be under 45% of poolLiquidityUsd';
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
    const solveD = (x, y, A) => {
      const S = x + y;
      if (S === 0) return 0;
      let D = S;
      const Ann = A * 4;
      for (let i = 0; i < 64; i++) {
        let Dp = D;
        Dp = (Dp * D) / (x * 2);
        Dp = (Dp * D) / (y * 2);
        const prev = D;
        D = ((Ann * S + Dp * 2) * D) / ((Ann - 1) * D + 3 * Dp);
        if (Math.abs(D - prev) <= 1e-7 * D) break;
      }
      return D;
    };
    const solveY = (xNew, D, A) => {
      const Ann = A * 4;
      const c = (D * D * D) / (4 * xNew * Ann);
      const b = xNew + D / Ann;
      let y = D;
      for (let i = 0; i < 64; i++) {
        const prev = y;
        y = (y * y + c) / (2 * y + b - D);
        if (Math.abs(y - prev) <= 1e-7 * y) break;
      }
      return y;
    };
    const w0 = v.imbalanceSkewPct / 100;
    const x0 = v.poolLiquidityUsd * w0;
    const y0 = v.poolLiquidityUsd * (1 - w0);
    const fee = v.poolFeeBps / 10000;
    const dxNet = v.swapInputUsd * (1 - fee);
    const D = solveD(x0, y0, v.ampFactorA);
    const yNew = solveY(x0 + dxNet, D, v.ampFactorA);
    const dyStable = y0 - yNew;
    const dyCpmm = (y0 * dxNet) / (x0 + dxNet);
    const slipStableBps = (1 - dyStable / v.swapInputUsd) * 10000;
    const slipCpmmBps = (1 - dyCpmm / v.swapInputUsd) * 10000;
    const slippageSavedUsd = dyStable - dyCpmm;
    const yAmpUp = solveY(x0 + dxNet, solveD(x0, y0, v.ampFactorA + 10), v.ampFactorA + 10);
    const sensPer10AUsd = (y0 - yAmpUp) - dyStable;
    const pegPriceAfter = (x0 + dxNet) / Math.max(1e-9, yNew);
    const depegBps = Math.abs(pegPriceAfter - 1) * 10000;
    const annualReserveIncomeUsd = v.poolLiquidityUsd * (v.tbillYieldPct / 100);
    const dailyRedeemCapRatio = (v.poolLiquidityUsd * 0.2) / v.swapInputUsd;
    const dPost = solveD(x0 + dxNet, yNew, v.ampFactorA);
    return {
      invariantDUsd: r(D, 2),
      stableSwapOutUsd: r(dyStable, 4),
      cpmmComparisonOutUsd: r(dyCpmm, 4),
      slippageSavedVsCpmmUsd: r(slippageSavedUsd, 4),
      stableSlippageBps: r(slipStableBps, 4),
      cpmmSlippageBps: r(slipCpmmBps, 4),
      postSwapPegRatio: r(pegPriceAfter, 7),
      pegDeviationBps: r(depegBps, 4),
      ampSensitivityPer10AUsd: r(sensPer10AUsd, 5),
      annualTbillIncomeUsd: r(annualReserveIncomeUsd, 2),
      inavCollarStressBps: r(slipStableBps + depegBps * 0.25, 4),
      redemptionQueueCoverX: r(dailyRedeemCapRatio, 3),
      invariantResidualRatio: sig(Math.abs(dPost - D) / D, 4),
      domainVerified: dyStable > dyCpmm && dyStable > 0 && Math.abs(dPost - D) / D < 1e-6
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
