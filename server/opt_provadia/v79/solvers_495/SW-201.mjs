// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-201 | Lane: LANE_12_INSTITUTIONAL_WEB3 | Algorithm: MERTON_CDS_HAZARD_TRANCHE_CREDIT_201
// Title: #201 — PROVADIA BUILT SOFTWARE #201 (SUITE #63 / SUITE-W3H4-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-201",
  "safeSku": "SW-201",
  "title": "#201 — PROVADIA BUILT SOFTWARE #201 (SUITE #63 / SUITE-W3H4-100)",
  "lane": "LANE_12_INSTITUTIONAL_WEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "PURE_WEB3",
  "priceUsd": 15999,
  "domainAlgorithm": "MERTON_CDS_HAZARD_TRANCHE_CREDIT_201",
  "strata4": [
    "MERTON DISTANCE-TO-DEFAULT",
    "HAZARD RATE & PAR CDS",
    "RISKY DV01 & CVA",
    "TRANCHE WATERFALL LOSS"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "poolLiquidityUsd",
      "label": "Reserve Pool Depth (USD)",
      "def": 53000000
    },
    {
      "k": "swapInputUsd",
      "label": "Settlement Trade Size (USD)",
      "def": 18250
    }
  ],
  "inputConstraints": [
    {
      "k": "poolLiquidityUsd",
      "type": "number",
      "min": 10000,
      "max": 1000000000000,
      "unit": "USD protocol asset value V",
      "integer": false
    },
    {
      "k": "swapInputUsd",
      "type": "number",
      "min": 1,
      "max": 10000000000,
      "unit": "USD new senior debt tranche",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "existingDebtRatioPct",
      "label": "Baseline protocol debt / assets",
      "def": 48,
      "min": 5,
      "max": 88,
      "unit": "%",
      "integer": false
    },
    {
      "k": "assetVolPct",
      "label": "Asset volatility sigma_V",
      "def": 46,
      "min": 5,
      "max": 180,
      "unit": "%",
      "integer": false
    },
    {
      "k": "riskFreePct",
      "label": "Risk-free rate r",
      "def": 4.5,
      "min": 0,
      "max": 15,
      "unit": "%",
      "integer": false
    },
    {
      "k": "horizonYrs",
      "label": "CDS protection tenor",
      "def": 1,
      "min": 0.25,
      "max": 10,
      "unit": "years",
      "integer": false
    },
    {
      "k": "recoveryPct",
      "label": "Recovery rate R given default",
      "def": 40,
      "min": 5,
      "max": 90,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "parCdsSpreadBps": "bps",
    "creditValAdjUsd": "USD",
    "riskNeutralPdPct": "%"
  },
  "exampleInputs": [
    {
      "poolLiquidityUsd": 53000000,
      "swapInputUsd": 18250
    },
    {
      "poolLiquidityUsd": 71550000,
      "swapInputUsd": 14600
    },
    {
      "poolLiquidityUsd": 37100000,
      "swapInputUsd": 27375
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
    const normCdf = (x) => {
      const s = x < 0 ? -1 : 1;
      const ax = Math.abs(x) / Math.SQRT2;
      const t = 1 / (1 + 0.3275911 * ax);
      const erf = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-ax * ax);
      return 0.5 * (1 + s * erf);
    };
    const V = v.poolLiquidityUsd;
    const baseDebt = V * (v.existingDebtRatioPct / 100);
    const D = Math.min(V * 0.96, baseDebt + v.swapInputUsd * 12);
    const sigV = v.assetVolPct / 100;
    const T = v.horizonYrs;
    const rf = v.riskFreePct / 100;
    const d1 = (Math.log(V / D) + (rf + 0.5 * sigV * sigV) * T) / (sigV * Math.sqrt(T));
    const d2 = d1 - sigV * Math.sqrt(T);
    const pdRiskNeutral = Math.max(1e-7, Math.min(0.99, normCdf(-d2)));
    const hazardLambda = -Math.log(1 - pdRiskNeutral) / T;
    const lgd = 1 - v.recoveryPct / 100;
    const parCdsBps = hazardLambda * lgd * 10000;
    const riskyDv01Usd = v.swapInputUsd * T * Math.exp(-(rf + hazardLambda) * T) * 0.0001;
    const cvaUsd = v.swapInputUsd * lgd * pdRiskNeutral;
    const equityTrancheUsd = Math.max(1, V - D);
    const expectedLossTotalUsd = D * lgd * pdRiskNeutral;
    const seniorTrancheElUsd = expectedLossTotalUsd * (v.swapInputUsd / D) * 1.15;
    return {
      debtBarrierUsd: r(D, 2),
      distanceToDefaultSigma: r(d2, 5),
      riskNeutralPdPct: r(pdRiskNeutral * 100, 5),
      hazardRateLambda: r(hazardLambda, 6),
      parCdsSpreadBps: r(parCdsBps, 4),
      riskyDv01Usd: r(riskyDv01Usd, 5),
      creditValAdjUsd: r(cvaUsd, 4),
      impliedEquityValueUsd: r(equityTrancheUsd, 2),
      seniorExpectedLossUsd: r(seniorTrancheElUsd, 4),
      assetToDebtCoverageX: r(V / D, 5),
      domainVerified: V > D && pdRiskNeutral > 0 && parCdsBps > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
