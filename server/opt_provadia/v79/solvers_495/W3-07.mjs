// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: W3-07 | Lane: LANE_05_WEB3_MINT_AMM | Algorithm: MEV_SANDWICH_OPTIMAL_FRONTRUN_SOLVER
// Title: W3-07 — Non-Custodial Web3 Verification Blade #07
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "W3-07",
  "safeSku": "W3-07",
  "title": "W3-07 — Non-Custodial Web3 Verification Blade #07",
  "lane": "LANE_05_WEB3_MINT_AMM",
  "category": "WEB3_PROTOCOL_BLADE",
  "track": "PURE_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "MEV_SANDWICH_OPTIMAL_FRONTRUN_SOLVER",
  "strata4": [
    "VICTIM SLIPPAGE CEILING",
    "GOLDEN-SECTION FRONTRUN OPT",
    "3-LEG RESERVE TRANSITION",
    "SEARCHER/BUILDER/VICTIM SPLIT"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "poolReserveUsd",
      "label": "Pool Depth (USD)",
      "def": 500000
    },
    {
      "k": "tradeUsd",
      "label": "Victim Trade Size (USD)",
      "def": 4500
    }
  ],
  "inputConstraints": [
    {
      "k": "poolReserveUsd",
      "type": "number",
      "min": 1000,
      "max": 100000000000,
      "unit": "USD single-side depth",
      "integer": false
    },
    {
      "k": "tradeUsd",
      "type": "number",
      "min": 1,
      "max": 1000000000,
      "unit": "USD victim trade",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "feeBps",
      "label": "AMM swap fee",
      "def": 30,
      "min": 0,
      "max": 300,
      "unit": "bps",
      "integer": false
    },
    {
      "k": "userSlippageBps",
      "label": "Victim max slippage tolerance",
      "def": 100,
      "min": 5,
      "max": 2000,
      "unit": "bps",
      "integer": false
    },
    {
      "k": "gasCostUsd",
      "label": "Frontrun + backrun gas",
      "def": 8,
      "min": 0,
      "max": 500,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "builderTipPct",
      "label": "Priority bribe to block builder",
      "def": 85,
      "min": 0,
      "max": 99,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "optimalFrontrunUsd": "USD",
    "grossMevExtractedUsd": "USD",
    "victimLossUsd": "USD",
    "victimLossPctOfPool": "%"
  },
  "exampleInputs": [
    {
      "poolReserveUsd": 500000,
      "tradeUsd": 4500
    },
    {
      "poolReserveUsd": 675000,
      "tradeUsd": 3600
    },
    {
      "poolReserveUsd": 350000,
      "tradeUsd": 6750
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
    const R = v.poolReserveUsd, dxV = v.tradeUsd;
    const gamma = 1 - v.feeBps / 10000;
    const sMax = v.userSlippageBps / 10000;
    const swap = (rx, ry, dx) => {
      const dy = (ry * dx * gamma) / (rx + dx * gamma);
      return { dy, nx: rx + dx, ny: ry - dy };
    };
    const clean = swap(R, R, dxV);
    const minVictimOut = clean.dy * (1 - sMax);
    const evalSandwich = (f) => {
      const leg1 = swap(R, R, f);
      const leg2 = swap(leg1.nx, leg1.ny, dxV);
      const leg3 = swap(leg2.ny, leg2.nx, leg1.dy);
      return { profit: leg3.dy - f, victimOut: leg2.dy, f, leg1Dy: leg1.dy };
    };
    let lo = 0, hi = R * 2;
    for (let i = 0; i < 60; i++) {
      const mid = (lo + hi) / 2;
      if (evalSandwich(mid).victimOut >= minVictimOut) lo = mid; else hi = mid;
    }
    const fMax = lo;
    const phi = (Math.sqrt(5) - 1) / 2;
    let a = 0, b = fMax;
    for (let i = 0; i < 55; i++) {
      const c = b - phi * (b - a), d = a + phi * (b - a);
      if (evalSandwich(c).profit > evalSandwich(d).profit) b = d; else a = c;
    }
    const opt = evalSandwich((a + b) / 2);
    const grossMev = Math.max(0, opt.profit);
    const netMev = grossMev - v.gasCostUsd;
    const bribeUsd = Math.max(0, netMev) * (v.builderTipPct / 100);
    const searcherUsd = Math.max(0, netMev) - bribeUsd;
    const victimLossUsd = Math.max(0, clean.dy - opt.victimOut);
    const noAttackImpactPct = ((dxV - clean.dy) / dxV) * 100;
    const victimLossPctOfPool = (victimLossUsd / R) * 100;
    const frontrunDepthPct = (opt.f / R) * 100;
    const poolFeesUsd = (opt.f + dxV) * (v.feeBps / 10000);
    const safeSlippageBps = Math.max(1, (v.gasCostUsd / Math.max(1, dxV)) * 10000 * 0.5);
    const profitRatioBps = (grossMev / dxV) * 10000;
    return {
      optimalFrontrunUsd: r(opt.f, 2),
      maxFeasibleFrontrunUsd: r(fMax, 2),
      grossMevExtractedUsd: r(grossMev, 4),
      netMevAfterGasUsd: r(netMev, 4),
      builderBribeUsd: r(bribeUsd, 4),
      searcherKeptUsd: r(searcherUsd, 4),
      victimCleanOutUsd: r(clean.dy, 2),
      victimSandwichedOutUsd: r(opt.victimOut, 2),
      victimLossUsd: r(victimLossUsd, 4),
      victimLossPctOfPool: r(victimLossPctOfPool, 5),
      frontrunShareOfPoolPct: r(frontrunDepthPct, 4),
      noAttackImpactPct: r(noAttackImpactPct, 4),
      lpFeesCollectedUsd: r(poolFeesUsd, 4),
      mevToTradeRatioBps: r(profitRatioBps, 3),
      gasBreakEvenSlippageBps: r(safeSlippageBps, 2),
      domainVerified: opt.victimOut >= minVictimOut * (1 - 1e-6) && opt.f <= fMax + 1e-6
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
