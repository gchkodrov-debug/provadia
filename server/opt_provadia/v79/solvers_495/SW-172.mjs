// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-172 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: MARKOWITZ_VENDOR_PORTFOLIO_COVAR_172
// Title: #172 — PROVADIA BUILT SOFTWARE #172 (SUITE #34 / SUITE-NWB-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-172",
  "safeSku": "SW-172",
  "title": "#172 — PROVADIA BUILT SOFTWARE #172 (SUITE #34 / SUITE-NWB-100)",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 6999,
  "domainAlgorithm": "MARKOWITZ_VENDOR_PORTFOLIO_COVAR_172",
  "strata4": [
    "COVARIANCE MATRIX 3X3",
    "GAUSS-JORDAN INVERSION",
    "GMVP + TANGENT WEIGHTS",
    "COST-AT-RISK 95/99"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "annualSpendUsd",
      "label": "Annual Cloud/ERP Spend (USD)",
      "def": 330000
    },
    {
      "k": "perpetualUsd",
      "label": "Sovereign Suite Deed (USD)",
      "def": 6999
    }
  ],
  "inputConstraints": [
    {
      "k": "annualSpendUsd",
      "type": "number",
      "min": 5000,
      "max": 500000000,
      "unit": "USD/yr IT portfolio",
      "integer": false
    },
    {
      "k": "perpetualUsd",
      "type": "number",
      "min": 500,
      "max": 50000000,
      "unit": "USD NWB deed",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "vendorAVolPct",
      "label": "Hyperscaler A price/outage vol",
      "def": 18,
      "min": 2,
      "max": 60,
      "unit": "%",
      "integer": false
    },
    {
      "k": "vendorBVolPct",
      "label": "Hyperscaler B price/outage vol",
      "def": 22,
      "min": 2,
      "max": 60,
      "unit": "%",
      "integer": false
    },
    {
      "k": "sovereignVolPct",
      "label": "Sovereign base vol",
      "def": 6.5,
      "min": 1,
      "max": 40,
      "unit": "%",
      "integer": false
    },
    {
      "k": "corrAB",
      "label": "Corr(Cloud A, Cloud B)",
      "def": 0.62,
      "min": -0.5,
      "max": 0.95,
      "unit": "r",
      "integer": false
    },
    {
      "k": "corrAS",
      "label": "Corr(Cloud A, Sovereign)",
      "def": 0.16,
      "min": -0.5,
      "max": 0.95,
      "unit": "r",
      "integer": false
    },
    {
      "k": "corrBS",
      "label": "Corr(Cloud B, Sovereign)",
      "def": 0.12,
      "min": -0.5,
      "max": 0.95,
      "unit": "r",
      "integer": false
    },
    {
      "k": "riskFreePct",
      "label": "Treasury risk-free rate",
      "def": 4,
      "min": 0.1,
      "max": 15,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "costAtRisk95Usd": "USD",
    "costAtRisk99Usd": "USD",
    "gmvpVolatilityPct": "%"
  },
  "exampleInputs": [
    {
      "annualSpendUsd": 330000,
      "perpetualUsd": 6999
    },
    {
      "annualSpendUsd": 445500,
      "perpetualUsd": 5599.2
    },
    {
      "annualSpendUsd": 231000,
      "perpetualUsd": 10498.5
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
    const spend = v.annualSpendUsd, deed = v.perpetualUsd;
    const capRatio = deed / spend;
    const mu = [0.065, 0.082, Math.max(0.05, 0.24 - 0.95 * capRatio)];
    const sA = v.vendorAVolPct / 100;
    const sB = v.vendorBVolPct / 100;
    const sS = (v.sovereignVolPct / 100) * (1 + 2.4 * capRatio);
    const sigs = [sA, sB, sS];
    const C = [
      [sA * sA, v.corrAB * sA * sB, v.corrAS * sA * sS],
      [v.corrAB * sA * sB, sB * sB, v.corrBS * sB * sS],
      [v.corrAS * sA * sS, v.corrBS * sB * sS, sS * sS]
    ];
    
    const invert3 = (M) => {
      const A = M.map((row, i) => [...row, i === 0 ? 1 : 0, i === 1 ? 1 : 0, i === 2 ? 1 : 0]);
      for (let i = 0; i < 3; i++) {
        const piv = A[i][i];
        if (Math.abs(piv) < 1e-12) return null;
        for (let j = 0; j < 6; j++) A[i][j] /= piv;
        for (let rIdx = 0; rIdx < 3; rIdx++) {
          if (rIdx === i) continue;
          const f = A[rIdx][i];
          for (let j = 0; j < 6; j++) A[rIdx][j] -= f * A[i][j];
        }
      }
      return A.map((row) => row.slice(3));
    };
    
    const invC = invert3(C);
    if (!invC) return { __invalid: 'Singular vendor covariance matrix' };
    const matVec = (M, x) => M.map((row) => row[0] * x[0] + row[1] * x[1] + row[2] * x[2]);
    const ones = [1, 1, 1];
    const wGmvpRaw = matVec(invC, ones);
    const sumGmvp = wGmvpRaw.reduce((a, b) => a + b, 0);
    const wGmvp = wGmvpRaw.map((x) => x / sumGmvp);
    
    const rf = v.riskFreePct / 100;
    const excess = mu.map((m) => m - rf);
    const wTanRaw = matVec(invC, excess);
    const sumTan = wTanRaw.reduce((a, b) => a + b, 0);
    const wTan = wTanRaw.map((x) => x / sumTan);
    
    const portVar = (w) => {
      const cw = matVec(C, w);
      return w[0] * cw[0] + w[1] * cw[1] + w[2] * cw[2];
    };
    const gmvpVol = Math.sqrt(Math.max(0, portVar(wGmvp)));
    const tanRet = wTan[0] * mu[0] + wTan[1] * mu[1] + wTan[2] * mu[2];
    const tanVol = Math.sqrt(Math.max(0, portVar(wTan)));
    const weightedVol = wGmvp.reduce((s, wi, i) => s + Math.abs(wi) * sigs[i], 0);
    const divRatio = weightedVol / Math.max(1e-9, gmvpVol);
    const sharpe = (tanRet - rf) / Math.max(1e-9, tanVol);
    const car95Usd = spend * 1.6449 * gmvpVol;
    const car99Usd = spend * 2.3263 * gmvpVol;
    
    return {
      sovereignEffectiveReturnPct: r(mu[2] * 100, 3),
      sovereignEffectiveVolPct: r(sS * 100, 3),
      gmvpWeightCloudAPct: r(wGmvp[0] * 100, 3),
      gmvpWeightCloudBPct: r(wGmvp[1] * 100, 3),
      gmvpWeightSovereignPct: r(wGmvp[2] * 100, 3),
      gmvpVolatilityPct: r(gmvpVol * 100, 3),
      tangentExpectedReturnPct: r(tanRet * 100, 3),
      tangentVolatilityPct: r(tanVol * 100, 3),
      tangentSharpeRatio: r(sharpe, 4),
      diversificationRatio: r(divRatio, 4),
      costAtRisk95Usd: r(car95Usd, 2),
      costAtRisk99Usd: r(car99Usd, 2),
      domainVerified: gmvpVol < sA && divRatio >= 1 && Number.isFinite(sharpe)
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
