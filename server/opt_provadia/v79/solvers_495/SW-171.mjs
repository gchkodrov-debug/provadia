// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-171 | Lane: LANE_12_INSTITUTIONAL_WEB3 | Algorithm: SOR_LAGRANGE_MULTI_VENUE_ROUTER_171
// Title: #171 — PROVADIA BUILT SOFTWARE #171 (SUITE #33 / SUITE-W3R-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-171",
  "safeSku": "SW-171",
  "title": "#171 — PROVADIA BUILT SOFTWARE #171 (SUITE #33 / SUITE-W3R-100)",
  "lane": "LANE_12_INSTITUTIONAL_WEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "PURE_WEB3",
  "priceUsd": 5999,
  "domainAlgorithm": "SOR_LAGRANGE_MULTI_VENUE_ROUTER_171",
  "strata4": [
    "3-VENUE IMPACT CURVES",
    "KKT DUAL BISECTION",
    "OPTIMAL SPLIT WEIGHTS",
    "SINGLE-VENUE SAVINGS"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "poolLiquidityUsd",
      "label": "Reserve Pool Depth (USD)",
      "def": 23000000
    },
    {
      "k": "swapInputUsd",
      "label": "Settlement Trade Size (USD)",
      "def": 10750
    }
  ],
  "inputConstraints": [
    {
      "k": "poolLiquidityUsd",
      "type": "number",
      "min": 10000,
      "max": 1000000000000,
      "unit": "USD combined venue depth",
      "integer": false
    },
    {
      "k": "swapInputUsd",
      "type": "number",
      "min": 1,
      "max": 10000000000,
      "unit": "USD aggregate order size",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "cpmmFeeBps",
      "label": "Venue A CL-AMM fee",
      "def": 3.2,
      "min": 0.5,
      "max": 100,
      "unit": "bps",
      "integer": false
    },
    {
      "k": "stableFeeBps",
      "label": "Venue B stable fee",
      "def": 2.5,
      "min": 0.5,
      "max": 40,
      "unit": "bps",
      "integer": false
    },
    {
      "k": "rfqSpreadBps",
      "label": "Venue C RFQ half-spread",
      "def": 2.9,
      "min": 0.5,
      "max": 50,
      "unit": "bps",
      "integer": false
    }
  ],
  "outputUnits": {
    "shadowPriceBps": "bps",
    "optimalRouterCostUsd": "USD",
    "routingSavingsUsd": "USD",
    "blendedAllInCostBps": "bps"
  },
  "exampleInputs": [
    {
      "poolLiquidityUsd": 23000000,
      "swapInputUsd": 10750
    },
    {
      "poolLiquidityUsd": 31050000,
      "swapInputUsd": 8600
    },
    {
      "poolLiquidityUsd": 16100000,
      "swapInputUsd": 16125
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.swapInputUsd >= v.poolLiquidityUsd * 0.5) return 'swapInputUsd must be less than 50% of combined venue depth';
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
    const Q = v.swapInputUsd;
    const dA = v.poolLiquidityUsd * 0.45, cA = v.cpmmFeeBps / 10000;
    const dB = v.poolLiquidityUsd * 0.35, cB = v.stableFeeBps / 10000;
    const dC = v.poolLiquidityUsd * 0.20, cC = v.rfqSpreadBps / 10000;
    const alloc = (lam) => [
      Math.max(0, (lam - cA) * dA / 2.2),
      Math.max(0, (lam - cB) * dB / 0.85),
      Math.max(0, (lam - cC) * dC / 1.4)
    ];
    let lo = Math.min(cA, cB, cC), hi = Math.max(cA, cB, cC) + 3 * Q / Math.min(dA, dB, dC) + 0.05;
    for (let it = 0; it < 64; it++) {
      const mid = 0.5 * (lo + hi);
      const [xa, xb, xc] = alloc(mid);
      if (xa + xb + xc < Q) lo = mid; else hi = mid;
    }
    const lamStar = 0.5 * (lo + hi);
    const [xA, xB, xC] = alloc(lamStar);
    const costTotal = (xa, xb, xc) =>
      (cA * xa + 1.1 * (xa * xa) / dA) +
      (cB * xb + 0.425 * (xb * xb) / dB) +
      (cC * xc + 0.7 * (xc * xc) / dC);
    const optCostUsd = costTotal(xA, xB, xC);
    const bestSingleUsd = Math.min(costTotal(Q, 0, 0), costTotal(0, Q, 0), costTotal(0, 0, Q));
    const savedUsd = bestSingleUsd - optCostUsd;
    const blendedCostBps = (optCostUsd / Q) * 10000;
    return {
      shadowPriceBps: r(lamStar * 10000, 4),
      venueAClAmmUsd: r(xA, 2),
      venueBStableUsd: r(xB, 2),
      venueCRfqUsd: r(xC, 2),
      venueSharesPct: [r((xA / Q) * 100, 3), r((xB / Q) * 100, 3), r((xC / Q) * 100, 3)],
      optimalRouterCostUsd: r(optCostUsd, 4),
      bestSingleVenueCostUsd: r(bestSingleUsd, 4),
      routingSavingsUsd: r(savedUsd, 4),
      routingSavingsBps: r((savedUsd / Q) * 10000, 5),
      blendedAllInCostBps: r(blendedCostBps, 4),
      domainVerified: Math.abs(xA + xB + xC - Q) < 1e-3 && savedUsd >= -1e-6 && optCostUsd > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
