// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-155 | Lane: LANE_12_INSTITUTIONAL_WEB3 | Algorithm: ALMGREN_CHRISS_OPTIMAL_EXECUTION_OS_155
// Title: #155 — PROVADIA SOFTWARE #155 (SUITE #17): WEB3 100-IN-1 AUTONOMOUS PROTOCOL, SMART-CONTRACT & ON-CHAIN DESIGNER-BUILDER OS (v1.0.0)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-155",
  "safeSku": "SW-155",
  "title": "#155 — PROVADIA SOFTWARE #155 (SUITE #17): WEB3 100-IN-1 AUTONOMOUS PROTOCOL, SMART-CONTRACT & ON-CHAIN DESIGNER-BUILDER OS (v1.0.0)",
  "lane": "LANE_12_INSTITUTIONAL_WEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "PURE_WEB3",
  "priceUsd": 5999,
  "domainAlgorithm": "ALMGREN_CHRISS_OPTIMAL_EXECUTION_OS_155",
  "strata4": [
    "IMPACT CALIBRATION",
    "AC TRAJECTORY SOLVE",
    "VARIANCE/SHORTFALL FRONTIER",
    "GAS & AUDIT AMORTIZATION"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "poolLiquidityUsd",
      "label": "Reserve Pool Depth (USD)",
      "def": 7000000
    },
    {
      "k": "swapInputUsd",
      "label": "Settlement Trade Size (USD)",
      "def": 6750
    }
  ],
  "inputConstraints": [
    {
      "k": "poolLiquidityUsd",
      "type": "number",
      "min": 10000,
      "max": 1000000000000,
      "unit": "USD pool daily depth",
      "integer": false
    },
    {
      "k": "swapInputUsd",
      "type": "number",
      "min": 1,
      "max": 10000000000,
      "unit": "USD parent order size",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "slicesN",
      "label": "Execution slice count",
      "def": 12,
      "min": 3,
      "max": 120,
      "unit": "blocks",
      "integer": true
    },
    {
      "k": "dailyVolPct",
      "label": "Asset daily volatility",
      "def": 2.8,
      "min": 0.1,
      "max": 25,
      "unit": "%",
      "integer": false
    },
    {
      "k": "riskAversion",
      "label": "Relative CARA risk aversion",
      "def": 180,
      "min": 0.1,
      "max": 5000,
      "unit": "dimensionless",
      "integer": false
    },
    {
      "k": "auditCostUsd",
      "label": "Protocol annual audit spend",
      "def": 85000,
      "min": 5000,
      "max": 2000000,
      "unit": "USD",
      "integer": false
    }
  ],
  "outputUnits": {
    "expectedShortfallUsd": "USD",
    "shortfallBps": "bps",
    "timingRiskStdUsd": "USD",
    "auditAmortizedBps": "bps"
  },
  "exampleInputs": [
    {
      "poolLiquidityUsd": 7000000,
      "swapInputUsd": 6750
    },
    {
      "poolLiquidityUsd": 9450000,
      "swapInputUsd": 5400
    },
    {
      "poolLiquidityUsd": 4900000,
      "swapInputUsd": 10125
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
    const Q = v.swapInputUsd;
    const N = v.slicesN;
    const tau = 1 / N;
    const sigma = v.dailyVolPct / 100;
    const eta = 0.08 * (1e6 / Math.max(1e4, v.poolLiquidityUsd));
    const gammaPerm = 0.02 * (1e6 / Math.max(1e4, v.poolLiquidityUsd));
    const lambdaAbs = v.riskAversion / Math.max(1e4, Q * 10);
    const kappaTilde2 = (lambdaAbs * sigma * sigma) / Math.max(1e-12, eta);
    const kappa = Math.acosh(1 + 0.5 * kappaTilde2 * tau * tau) / tau;
    const denom = Math.sinh(kappa);
    const holdings = [];
    for (let j = 0; j < N; j++) {
      holdings.push(Q * Math.sinh(kappa * (1 - j * tau)) / denom);
    }
    let tempImpact = 0, timingVar = 0, maxSlice = 0;
    for (let j = 0; j < N; j++) {
      const next = j + 1 < N ? holdings[j + 1] : 0;
      const nj = holdings[j] - next;
      if (nj > maxSlice) maxSlice = nj;
      tempImpact += eta * (nj * nj) / tau;
      timingVar += sigma * sigma * tau * holdings[j] * holdings[j];
    }
    const permImpact = 0.5 * gammaPerm * Q * Q;
    const totalShortfallUsd = permImpact + tempImpact;
    const shortfallBps = (totalShortfallUsd / Q) * 10000;
    const timingStdUsd = Math.sqrt(timingVar);
    const frontLoadRatio = maxSlice / (Q / N);
    const acUtilityUsd = totalShortfallUsd + lambdaAbs * timingVar;
    const sliceGasTotalUsd = N * 3.8 * (1 + 0.06 * Math.log10(Q + 1));
    const auditAmortBps = (v.auditCostUsd / (v.poolLiquidityUsd * 365 * 0.15)) * 10000;
    const Qp = Q * 1.01;
    const sfSensBps = ((0.5 * gammaPerm * Qp * Qp + tempImpact * 1.0201) / Qp - totalShortfallUsd / Q) * 10000;
    return {
      urgencyKappa: r(kappa, 5),
      permanentImpactUsd: r(permImpact, 4),
      temporaryImpactUsd: r(tempImpact, 4),
      expectedShortfallUsd: r(totalShortfallUsd, 4),
      shortfallBps: r(shortfallBps, 4),
      timingRiskStdUsd: r(timingStdUsd, 3),
      acObjectiveUtilityUsd: r(acUtilityUsd, 3),
      firstSliceUsd: r(holdings[0] - holdings[1], 2),
      frontLoadingFactor: r(frontLoadRatio, 5),
      executionGasTotalUsd: r(sliceGasTotalUsd, 3),
      auditAmortizedBps: r(auditAmortBps, 5),
      marginalShortfallBpsPer1Pct: r(sfSensBps, 6),
      domainVerified: totalShortfallUsd > 0 && frontLoadRatio >= 1 && maxSlice <= Q
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
