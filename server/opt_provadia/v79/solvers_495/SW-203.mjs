// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-203 | Lane: LANE_12_INSTITUTIONAL_WEB3 | Algorithm: GATHERAL_SVI_VOL_SURFACE_BUTTERFLY_203
// Title: #203 — PROVADIA Software #203 (Suite #65 — SUITE-W3H5-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-203",
  "safeSku": "SW-203",
  "title": "#203 — PROVADIA Software #203 (Suite #65 — SUITE-W3H5-100)",
  "lane": "LANE_12_INSTITUTIONAL_WEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "PURE_WEB3",
  "priceUsd": 17999,
  "domainAlgorithm": "GATHERAL_SVI_VOL_SURFACE_BUTTERFLY_203",
  "strata4": [
    "SVI TOTAL VARIANCE",
    "SKEW & CURVATURE",
    "DURRLEMAN G(K) CHECK",
    "25D RR & BUTTERFLY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "poolLiquidityUsd",
      "label": "Reserve Pool Depth (USD)",
      "def": 55000000
    },
    {
      "k": "swapInputUsd",
      "label": "Settlement Trade Size (USD)",
      "def": 18750
    }
  ],
  "inputConstraints": [
    {
      "k": "poolLiquidityUsd",
      "type": "number",
      "min": 10000,
      "max": 1000000000000,
      "unit": "USD options MM vault TVL",
      "integer": false
    },
    {
      "k": "swapInputUsd",
      "type": "number",
      "min": 1,
      "max": 10000000000,
      "unit": "USD wing vega trade notional",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "sviA",
      "label": "SVI vertical shift a",
      "def": 0.04,
      "min": 0.001,
      "max": 0.5,
      "unit": "var",
      "integer": false
    },
    {
      "k": "sviB",
      "label": "SVI angle slope b",
      "def": 0.18,
      "min": 0.01,
      "max": 2,
      "unit": "slope",
      "integer": false
    },
    {
      "k": "sviRho",
      "label": "SVI skew correlation rho",
      "def": -0.42,
      "min": -0.95,
      "max": 0.95,
      "unit": "corr",
      "integer": false
    },
    {
      "k": "sviSigma",
      "label": "SVI ATM curvature sigma",
      "def": 0.16,
      "min": 0.02,
      "max": 1.5,
      "unit": "curv",
      "integer": false
    },
    {
      "k": "tenorDays",
      "label": "Surface slice tenor",
      "def": 30,
      "min": 7,
      "max": 365,
      "unit": "days",
      "integer": true
    }
  ],
  "outputUnits": {
    "atmImpliedVolPct": "%",
    "wingImpliedVolPct": "%",
    "riskReversal25dPct": "%",
    "wingVegaExposureUsd": "USD/volpt"
  },
  "exampleInputs": [
    {
      "poolLiquidityUsd": 55000000,
      "swapInputUsd": 18750
    },
    {
      "poolLiquidityUsd": 74250000,
      "swapInputUsd": 15000
    },
    {
      "poolLiquidityUsd": 38500000,
      "swapInputUsd": 28125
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
    const T = v.tenorDays / 365;
    const flowRatio = v.swapInputUsd / v.poolLiquidityUsd;
    const kTarget = -0.15 - Math.sqrt(flowRatio) * 1.4;
    const mShift = -0.02 - 0.5 * flowRatio;
    const bDyn = v.sviB * (1 + 2.2 * Math.sqrt(flowRatio));
    const rho = v.sviRho;
    const sigS = v.sviSigma;
    const wFn = (k) => v.sviA + bDyn * (rho * (k - mShift) + Math.sqrt((k - mShift) ** 2 + sigS * sigS));
    const dwFn = (k) => bDyn * (rho + (k - mShift) / Math.sqrt((k - mShift) ** 2 + sigS * sigS));
    const d2wFn = (k) => bDyn * (sigS * sigS) / Math.pow((k - mShift) ** 2 + sigS * sigS, 1.5);
    const gDurr = (k) => {
      const wk = wFn(k), wp = dwFn(k), wpp = d2wFn(k);
      const t1 = 1 - (k * wp) / (2 * wk);
      return t1 * t1 - (wp * wp / 4) * (1 / wk + 0.25) + 0.5 * wpp;
    };
    let minG = Infinity;
    for (let i = -20; i <= 20; i++) {
      const gk = gDurr(i * 0.05);
      if (gk < minG) minG = gk;
    }
    const atmIvPct = Math.sqrt(wFn(0) / T) * 100;
    const wingIvPct = Math.sqrt(wFn(kTarget) / T) * 100;
    const put25IvPct = Math.sqrt(wFn(-0.18) / T) * 100;
    const call25IvPct = Math.sqrt(wFn(0.18) / T) * 100;
    const rr25Pct = call25IvPct - put25IvPct;
    const fly25Pct = 0.5 * (call25IvPct + put25IvPct) - atmIvPct;
    const vegaUsd = v.swapInputUsd * Math.sqrt(T) * 0.3989 * 0.01;
    return {
      targetLogMoneyness: r(kTarget, 5),
      atmImpliedVolPct: r(atmIvPct, 4),
      wingImpliedVolPct: r(wingIvPct, 4),
      smileSkewDwDk: r(dwFn(kTarget), 5),
      smileCurvatureD2w: r(d2wFn(kTarget), 5),
      minDurrlemanDensity: r(minG, 5),
      riskReversal25dPct: r(rr25Pct, 4),
      butterfly25dPct: r(fly25Pct, 4),
      wingVegaExposureUsd: r(vegaUsd, 3),
      totalVarianceAtWing: r(wFn(kTarget), 6),
      domainVerified: wFn(0) > 0 && minG > 0 && wingIvPct > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
