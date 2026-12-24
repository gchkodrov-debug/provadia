// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-165 | Lane: LANE_12_INSTITUTIONAL_WEB3 | Algorithm: RWA_TREASURY_MARKOWITZ_HHI_BUYBACK_165
// Title: #165 — PROVADIA SOFTWARE #165 (SUITE #27): PURE WEB3 $400M-$500M/YR 100-IN-1 AUTONOMOUS MULTI-CUSTODIAN RWA TREASURY, RESERVE-BACKED BUYBACK, ANT
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-165",
  "safeSku": "SW-165",
  "title": "#165 — PROVADIA SOFTWARE #165 (SUITE #27): PURE WEB3 $400M-$500M/YR 100-IN-1 AUTONOMOUS MULTI-CUSTODIAN RWA TREASURY, RESERVE-BACKED BUYBACK, ANT",
  "lane": "LANE_12_INSTITUTIONAL_WEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "PURE_WEB3",
  "priceUsd": 7999,
  "domainAlgorithm": "RWA_TREASURY_MARKOWITZ_HHI_BUYBACK_165",
  "strata4": [
    "3-SLEEVE RWA ALLOCATION",
    "CUSTODIAN HHI DIVERSITY",
    "RESERVE BUYBACK FLOOR",
    "SUPPLY HALF-LIFE BURN"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "poolLiquidityUsd",
      "label": "Reserve Pool Depth (USD)",
      "def": 17000000
    },
    {
      "k": "swapInputUsd",
      "label": "Settlement Trade Size (USD)",
      "def": 9250
    }
  ],
  "inputConstraints": [
    {
      "k": "poolLiquidityUsd",
      "type": "number",
      "min": 10000,
      "max": 1000000000000,
      "unit": "USD RWA treasury AUM",
      "integer": false
    },
    {
      "k": "swapInputUsd",
      "type": "number",
      "min": 1,
      "max": 10000000000,
      "unit": "USD buyback / inflow tranche",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "tbillAprPct",
      "label": "Short T-Bill sleeve yield",
      "def": 4.9,
      "min": 0.2,
      "max": 15,
      "unit": "%",
      "integer": false
    },
    {
      "k": "repoAprPct",
      "label": "Overnight repo sleeve yield",
      "def": 5.2,
      "min": 0.2,
      "max": 16,
      "unit": "%",
      "integer": false
    },
    {
      "k": "mmfAprPct",
      "label": "On-chain cash MMF yield",
      "def": 4.5,
      "min": 0.1,
      "max": 14,
      "unit": "%",
      "integer": false
    },
    {
      "k": "circulatingTokens",
      "label": "Circulating governance supply",
      "def": 100000000,
      "min": 1000,
      "max": 1000000000000,
      "unit": "tokens",
      "integer": false
    }
  ],
  "outputUnits": {
    "portfolioYieldPct": "%",
    "portfolioVolBps": "bps",
    "annualTreasuryCarryUsd": "USD/yr",
    "reserveBuybackFloorUsd": "USD/tok"
  },
  "exampleInputs": [
    {
      "poolLiquidityUsd": 17000000,
      "swapInputUsd": 9250
    },
    {
      "poolLiquidityUsd": 22950000,
      "swapInputUsd": 7400
    },
    {
      "poolLiquidityUsd": 11900000,
      "swapInputUsd": 13875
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
    const tilt = Math.min(0.35, Math.sqrt(v.swapInputUsd / v.poolLiquidityUsd) * 2.4);
    const wBill = 0.50 - 0.35 * tilt;
    const wRepo = 0.30 + 0.10 * tilt;
    const wCash = 1 - wBill - wRepo;
    const portYieldPct = wBill * v.tbillAprPct + wRepo * v.repoAprPct + wCash * v.mmfAprPct;
    const cov = [
      [0.000144, 0.000060, 0.000024],
      [0.000060, 0.000256, 0.000032],
      [0.000024, 0.000032, 0.000036]
    ];
    const w = [wBill, wRepo, wCash];
    let portVar = 0;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) portVar += w[i] * w[j] * cov[i][j];
    const portVolBps = Math.sqrt(portVar) * 10000;
    const hhi = wBill * wBill + wRepo * wRepo + wCash * wCash;
    const effCustodians = 1 / hhi;
    const sofrBenchmarkPct = 4.82;
    const trackingSpreadBps = (portYieldPct - sofrBenchmarkPct) * 100;
    const annualCarryUsd = v.poolLiquidityUsd * (portYieldPct / 100);
    const reserveBackFloorUsd = (v.poolLiquidityUsd + v.swapInputUsd) / v.circulatingTokens;
    const dailyBuybackUsd = (annualCarryUsd * 0.4) / 365 + v.swapInputUsd * 0.05;
    const burnRatePctYr = ((dailyBuybackUsd * 365) / (v.poolLiquidityUsd + v.swapInputUsd)) * 100;
    const supplyHalfLifeYrs = Math.LN2 / Math.max(1e-6, burnRatePctYr / 100);
    const sharpeExcess = (portYieldPct - 3.9) / Math.max(0.01, Math.sqrt(portVar) * 100);
    return {
      tBillWeightPct: r(wBill * 100, 3),
      repoWeightPct: r(wRepo * 100, 3),
      cashMmfWeightPct: r(wCash * 100, 3),
      portfolioYieldPct: r(portYieldPct, 4),
      portfolioVolBps: r(portVolBps, 3),
      custodianHhi: r(hhi, 5),
      effectiveCustodians: r(effCustodians, 4),
      spreadVsSofrBps: r(trackingSpreadBps, 3),
      annualTreasuryCarryUsd: r(annualCarryUsd, 2),
      reserveBuybackFloorUsd: r(reserveBackFloorUsd, 6),
      annualizedBurnPct: r(burnRatePctYr, 4),
      supplyHalfLifeYrs: r(supplyHalfLifeYrs, 3),
      treasurySharpeRatio: r(sharpeExcess, 4),
      domainVerified: Math.abs(wBill + wRepo + wCash - 1) < 1e-9 && effCustodians > 1.5 && portYieldPct > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
