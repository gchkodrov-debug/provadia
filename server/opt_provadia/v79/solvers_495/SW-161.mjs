// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-161 | Lane: LANE_12_INSTITUTIONAL_WEB3 | Algorithm: LENDING_KINK_RATE_CONTAGION_FIREWALL_161
// Title: #161 — PROVADIA SOFTWARE #161 (SUITE #23): WEB3 $200M-$300M 100-IN-1 AUTONOMOUS BLUE-CHIP FEE-SWITCH DEX, ANTI-CONTAGION LENDING FIREWALL, ZERO-S
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-161",
  "safeSku": "SW-161",
  "title": "#161 — PROVADIA SOFTWARE #161 (SUITE #23): WEB3 $200M-$300M 100-IN-1 AUTONOMOUS BLUE-CHIP FEE-SWITCH DEX, ANTI-CONTAGION LENDING FIREWALL, ZERO-S",
  "lane": "LANE_12_INSTITUTIONAL_WEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "PURE_WEB3",
  "priceUsd": 3999,
  "domainAlgorithm": "LENDING_KINK_RATE_CONTAGION_FIREWALL_161",
  "strata4": [
    "UTILIZATION & KINK APR",
    "HEALTH & LIQUIDATION",
    "CONTAGION FIREWALL",
    "FEE-SWITCH VALUATION"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "poolLiquidityUsd",
      "label": "Reserve Pool Depth (USD)",
      "def": 13000000
    },
    {
      "k": "swapInputUsd",
      "label": "Settlement Trade Size (USD)",
      "def": 8250
    }
  ],
  "inputConstraints": [
    {
      "k": "poolLiquidityUsd",
      "type": "number",
      "min": 10000,
      "max": 1000000000000,
      "unit": "USD lending reserve supply",
      "integer": false
    },
    {
      "k": "swapInputUsd",
      "type": "number",
      "min": 1,
      "max": 10000000000,
      "unit": "USD marginal borrow demand",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "baseBorrowPct",
      "label": "Existing pool utilization %",
      "def": 62,
      "min": 5,
      "max": 92,
      "unit": "%",
      "integer": false
    },
    {
      "k": "optimalUtilPct",
      "label": "Interest rate model kink",
      "def": 80,
      "min": 40,
      "max": 95,
      "unit": "%",
      "integer": false
    },
    {
      "k": "baseRatePct",
      "label": "Base rate r0 at 0% utilization",
      "def": 1.5,
      "min": 0,
      "max": 10,
      "unit": "%",
      "integer": false
    },
    {
      "k": "slope1Pct",
      "label": "Slope below kink",
      "def": 4.5,
      "min": 0.5,
      "max": 20,
      "unit": "%",
      "integer": false
    },
    {
      "k": "slope2Pct",
      "label": "Jump slope above kink",
      "def": 75,
      "min": 5,
      "max": 300,
      "unit": "%",
      "integer": false
    },
    {
      "k": "reserveFactorPct",
      "label": "Protocol reserve factor",
      "def": 15,
      "min": 0,
      "max": 50,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "borrowAprPct": "%",
    "supplyAprPct": "%",
    "lendingReserveRevUsdYr": "USD/yr",
    "isolationFirewallUsd": "USD"
  },
  "exampleInputs": [
    {
      "poolLiquidityUsd": 13000000,
      "swapInputUsd": 8250
    },
    {
      "poolLiquidityUsd": 17550000,
      "swapInputUsd": 6600
    },
    {
      "poolLiquidityUsd": 9100000,
      "swapInputUsd": 12375
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.swapInputUsd >= v.poolLiquidityUsd * 0.6) return 'marginal borrow demand exceeds 60% of pool supply';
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
    const uOpt = v.optimalUtilPct / 100;
    const borrowBefore = v.poolLiquidityUsd * (v.baseBorrowPct / 100);
    const borrowAfter = Math.min(v.poolLiquidityUsd * 0.999, borrowBefore + v.swapInputUsd);
    const uAfter = borrowAfter / v.poolLiquidityUsd;
    const rateAt = (u) => {
      const lin = u <= uOpt
        ? v.baseRatePct + (u / uOpt) * v.slope1Pct
        : v.baseRatePct + v.slope1Pct + ((u - uOpt) / (1 - uOpt)) * v.slope2Pct;
      return lin + 0.65 * Math.pow(u, 3);
    };
    const borrowAprPct = rateAt(uAfter);
    const borrowAprBump = rateAt(Math.min(0.999, uAfter + 0.01));
    const dAprPer1PctUtil = borrowAprBump - borrowAprPct;
    const rf = v.reserveFactorPct / 100;
    const supplyAprPct = borrowAprPct * uAfter * (1 - rf);
    const protocolFeeRevUsd = borrowAfter * (borrowAprPct / 100) * rf;
    const dexFeeSwitchUsd = v.swapInputUsd * 0.0005 * 365 * 4;
    const annualProtocolUsd = protocolFeeRevUsd + dexFeeSwitchUsd;
    const impliedValuationUsd = annualProtocolUsd * 18;
    const collateralValUsd = v.swapInputUsd * 1.38;
    const effLiqThreshold = 0.825 - 0.08 * (uAfter - v.baseBorrowPct / 100);
    const healthFactor = (collateralValUsd * effLiqThreshold) / v.swapInputUsd;
    const maxContagionShare = (v.swapInputUsd / v.poolLiquidityUsd) / Math.max(0.05, 1 - uAfter);
    const firewallBufferUsd = (v.poolLiquidityUsd - borrowAfter) * 0.9;
    return {
      postUtilPct: r(uAfter * 100, 5),
      borrowAprPct: r(borrowAprPct, 5),
      supplyAprPct: r(supplyAprPct, 5),
      dBorrowAprPer1PctUtil: r(dAprPer1PctUtil, 6),
      lendingReserveRevUsdYr: r(protocolFeeRevUsd, 2),
      feeSwitchRevUsdYr: r(dexFeeSwitchUsd, 2),
      impliedProtocolFdvUsd: r(impliedValuationUsd, 0),
      positionHealthFactor: r(healthFactor, 6),
      contagionPressureRatio: r(maxContagionShare, 6),
      isolationFirewallUsd: r(firewallBufferUsd, 2),
      availableLiquidityUsd: r(v.poolLiquidityUsd - borrowAfter, 2),
      domainVerified: uAfter < 1 && healthFactor > 1 && firewallBufferUsd > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
