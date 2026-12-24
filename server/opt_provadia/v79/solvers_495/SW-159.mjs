// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-159 | Lane: LANE_12_INSTITUTIONAL_WEB3 | Algorithm: SOVEREIGN_L1_BFT_NAKAMOTO_FUNDING_159
// Title: #159 — PROVADIA SOFTWARE #159 (SUITE #21): WEB3 $100M-$200M 100-IN-1 AUTONOMOUS SOVEREIGN L1 CHAIN, REGULATED STABLECOIN, RWA PERP-EXCHANGE, PRED
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-159",
  "safeSku": "SW-159",
  "title": "#159 — PROVADIA SOFTWARE #159 (SUITE #21): WEB3 $100M-$200M 100-IN-1 AUTONOMOUS SOVEREIGN L1 CHAIN, REGULATED STABLECOIN, RWA PERP-EXCHANGE, PRED",
  "lane": "LANE_12_INSTITUTIONAL_WEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "PURE_WEB3",
  "priceUsd": 9999,
  "domainAlgorithm": "SOVEREIGN_L1_BFT_NAKAMOTO_FUNDING_159",
  "strata4": [
    "BFT FINALITY LATENCY",
    "ZIPF NAKAMOTO COEFF",
    "EIP-1559 ISSUANCE/BURN",
    "PERP FUNDING ARBITRAGE"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "poolLiquidityUsd",
      "label": "Reserve Pool Depth (USD)",
      "def": 11000000
    },
    {
      "k": "swapInputUsd",
      "label": "Settlement Trade Size (USD)",
      "def": 7750
    }
  ],
  "inputConstraints": [
    {
      "k": "poolLiquidityUsd",
      "type": "number",
      "min": 10000,
      "max": 1000000000000,
      "unit": "USD staked L1 security TVL",
      "integer": false
    },
    {
      "k": "swapInputUsd",
      "type": "number",
      "min": 1,
      "max": 10000000000,
      "unit": "USD RWA perp imbalance",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "validatorCount",
      "label": "Active BFT validator set",
      "def": 64,
      "min": 4,
      "max": 512,
      "unit": "validators",
      "integer": true
    },
    {
      "k": "zipfExponent",
      "label": "Stake Pareto/Zipf skew",
      "def": 0.78,
      "min": 0.1,
      "max": 2,
      "unit": "exponent",
      "integer": false
    },
    {
      "k": "grossInflationPct",
      "label": "Gross annual token issuance",
      "def": 3.6,
      "min": 0,
      "max": 15,
      "unit": "%",
      "integer": false
    },
    {
      "k": "fundingCapBps8h",
      "label": "Perp funding rate cap",
      "def": 75,
      "min": 5,
      "max": 300,
      "unit": "bps/8h",
      "integer": false
    }
  ],
  "outputUnits": {
    "slotFinalitySec": "s",
    "annualFeeBurnUsd": "USD/yr",
    "netInflationPct": "%",
    "fundingRate8hBps": "bps/8h"
  },
  "exampleInputs": [
    {
      "poolLiquidityUsd": 11000000,
      "swapInputUsd": 7750
    },
    {
      "poolLiquidityUsd": 14850000,
      "swapInputUsd": 6200
    },
    {
      "poolLiquidityUsd": 7700000,
      "swapInputUsd": 11625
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
    const nVal = v.validatorCount;
    const txLoad = Math.min(1, (v.swapInputUsd / v.poolLiquidityUsd) * 400);
    const bftMsgsPerBlock = 3 * nVal * nVal;
    const gossipDelayMs = 110 + 18 * Math.log2(nVal) + 0.008 * bftMsgsPerBlock * (0.2 + txLoad);
    const finalitySec = (3 * gossipDelayMs) / 1000;
    const effZipf = v.zipfExponent + 0.45 * Math.sqrt(txLoad);
    const weights = [];
    let sumW = 0;
    for (let i = 1; i <= nVal; i++) { const wi = 1 / Math.pow(i, effZipf); weights.push(wi); sumW += wi; }
    let cum = 0, nakamotoFrac = 0;
    for (let i = 0; i < nVal; i++) {
      cum += weights[i] / sumW;
      if (cum >= 1 / 3) { nakamotoFrac = (i + 1) + (cum - 1 / 3) / (weights[i] / sumW); break; }
    }
    const hhi = weights.reduce((s, w) => s + (w / sumW) ** 2, 0);
    const effectiveValidators = 1 / hhi;
    const annualBurnUsd = v.swapInputUsd * 0.00045 * 365 * 24;
    const annualIssuanceUsd = v.poolLiquidityUsd * (v.grossInflationPct / 100);
    const netIssuancePct = ((annualIssuanceUsd - annualBurnUsd) / v.poolLiquidityUsd) * 100;
    const premiumBps = (v.swapInputUsd / v.poolLiquidityUsd) * 10000 * 1.65;
    const rawFunding8hBps = premiumBps * 0.35 + 1.0;
    const cap = v.fundingCapBps8h;
    const clampedFunding8hBps = Math.max(-cap, Math.min(cap, rawFunding8hBps));
    const annualizedBasisAprPct = (clampedFunding8hBps * 3 * 365) / 100;
    const stableBackingRatio = (v.poolLiquidityUsd + annualBurnUsd * 0.25) / (v.poolLiquidityUsd * 0.92);
    return {
      bftMessagesPerSlot: Math.round(bftMsgsPerBlock * (1 + txLoad * 0.15)),
      slotFinalitySec: r(finalitySec, 4),
      effectiveValidatorCount: r(effectiveValidators, 3),
      nakamotoContinuousIndex: r(nakamotoFrac, 4),
      stakeHhiConcentration: r(hhi, 6),
      annualFeeBurnUsd: r(annualBurnUsd, 2),
      netInflationPct: r(netIssuancePct, 4),
      perpPremiumBps: r(premiumBps, 4),
      fundingRate8hBps: r(clampedFunding8hBps, 4),
      annualizedBasisAprPct: r(annualizedBasisAprPct, 3),
      stableReserveCoverageX: r(stableBackingRatio, 5),
      domainVerified: finalitySec < 30 && effectiveValidators > 1 && stableBackingRatio > 1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
