// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: W3-16 | Lane: LANE_05_WEB3_MINT_AMM | Algorithm: CURVE_STABLESWAP_NEWTON_RAPHSON_EXACT
// Title: W3-16 — Non-Custodial Web3 Verification Blade #16
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "W3-16",
  "safeSku": "W3-16",
  "title": "W3-16 — Non-Custodial Web3 Verification Blade #16",
  "lane": "LANE_05_WEB3_MINT_AMM",
  "category": "WEB3_PROTOCOL_BLADE",
  "track": "PURE_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "CURVE_STABLESWAP_NEWTON_RAPHSON_EXACT",
  "strata4": [
    "NEWTON INVARIANT D SOLVER",
    "NEWTON POST-SWAP Y SOLVER",
    "VS X*Y=K ADVANTAGE",
    "RESIDUAL & PEG BALANCE CHECK"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "reserveA",
      "label": "Stable Pool A",
      "def": 5000000
    },
    {
      "k": "swapIn",
      "label": "Swap Size",
      "def": 100000
    }
  ],
  "inputConstraints": [
    {
      "k": "reserveA",
      "type": "number",
      "min": 100,
      "max": 1000000000000,
      "unit": "stablecoin A reserve",
      "integer": false
    },
    {
      "k": "swapIn",
      "type": "number",
      "min": 1,
      "max": 100000000000,
      "unit": "token A swap input",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "reserveB",
      "label": "Stablecoin B reserve",
      "def": 5000000,
      "min": 100,
      "max": 1000000000000,
      "unit": "stablecoin B reserve",
      "integer": false
    },
    {
      "k": "amplificationA",
      "label": "Curve amplification factor A",
      "def": 100,
      "min": 1,
      "max": 5000,
      "unit": "A",
      "integer": false
    },
    {
      "k": "swapFeeBps",
      "label": "Pool swap fee",
      "def": 4,
      "min": 0,
      "max": 100,
      "unit": "bps",
      "integer": false
    },
    {
      "k": "adminFeePct",
      "label": "DAO admin fee share",
      "def": 50,
      "min": 0,
      "max": 100,
      "unit": "% of fee",
      "integer": false
    }
  ],
  "outputUnits": {
    "stableSwapOutB": "B",
    "slippageBps": "bps",
    "deltaVsXykB": "B"
  },
  "exampleInputs": [
    {
      "reserveA": 5000000,
      "swapIn": 100000
    },
    {
      "reserveA": 6750000,
      "swapIn": 80000
    },
    {
      "reserveA": 3500000,
      "swapIn": 150000
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.swapIn > v.reserveA * 5) return 'swapIn exceeds 5x reserveA';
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
    const scale = v.reserveA + v.reserveB;
    const x0 = v.reserveA / scale, y0 = v.reserveB / scale, dx = v.swapIn / scale;
    const Ann = v.amplificationA * 4;
    const solveD = (xa, ya) => {
      const S = xa + ya;
      let D = S, iters = 0;
      for (let i = 0; i < 64; i++) {
        iters++;
        const D_P = (D * D * D) / (4 * xa * ya);
        const prev = D;
        D = ((Ann * S + 2 * D_P) * D) / ((Ann - 1) * D + 3 * D_P);
        if (Math.abs(D - prev) <= 1e-13 * D) break;
      }
      return { D, iters };
    };
    const solveY = (xNew, D) => {
      const c = (D * D * D) / (4 * xNew * Ann);
      const b = xNew + D / Ann;
      let y = D, iters = 0;
      for (let i = 0; i < 64; i++) {
        iters++;
        const prev = y;
        y = (y * y + c) / (2 * y + b - D);
        if (Math.abs(y - prev) <= 1e-13 * y) break;
      }
      return { y, iters };
    };
    const dRes = solveD(x0, y0);
    const feeFrac = v.swapFeeBps / 10000;
    const yRes = solveY(x0 + dx, dRes.D);
    const rawDy = (y0 - yRes.y) * scale;
    const swapFee = rawDy * feeFrac;
    const netDy = rawDy - swapFee;
    const adminFee = swapFee * (v.adminFeePct / 100);
    const x1 = x0 + dx, y1 = y0 - (rawDy - (swapFee - adminFee)) / scale;
    const dAfter = solveD(x1, y1).D;
    const xykDy = (v.reserveB * v.swapIn * (1 - feeFrac)) / (v.reserveA + v.swapIn * (1 - feeFrac));
    const slippageBps = (1 - netDy / v.swapIn) * 10000;
    const residual = Math.abs(Ann * (x0 + dx + yRes.y) + dRes.D - Ann * dRes.D - Math.pow(dRes.D, 3) / (4 * (x0 + dx) * yRes.y));
    const balanceIdx = (4 * v.reserveA * v.reserveB) / (scale * scale);
    const dSpot = solveY(x0 + dx + 1e-6, dRes.D);
    const marginalRate = (yRes.y - dSpot.y) / 1e-6;
    return {
      invariantD: r(dRes.D * scale, 2),
      newtonIterD: dRes.iters,
      postSwapImbalancePct: r((Math.abs(x1 - y1) / (x1 + y1)) * 100, 4),
      stableSwapOutB: r(netDy, 4),
      swapFeeB: r(swapFee, 4),
      adminFeeB: r(adminFee, 4),
      xykComparisonOutB: r(xykDy, 4),
      deltaVsXykB: r(netDy - xykDy, 4),
      effectiveRateBPerA: r(netDy / v.swapIn, 6),
      marginalSpotRateAfter: r(marginalRate, 6),
      slippageBps: r(slippageBps, 3),
      poolBalanceIndex: r(balanceIdx, 6),
      virtualPriceGrowthBps: r(((dAfter - dRes.D) / dRes.D) * 10000, 5),
      invariantResidual: sig(residual, 4),
      domainVerified: residual < 1e-8 && netDy > 0 && netDy < v.reserveB && dAfter >= dRes.D * (1 - 1e-12)
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
