// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-209 | Lane: LANE_12_INSTITUTIONAL_WEB3 | Algorithm: NELSON_SIEGEL_TOKENIZED_BOND_CURVE_209
// Title: #209 — PROVADIA Software #209 (Suite #71 — SUITE-W3T3-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-209",
  "safeSku": "SW-209",
  "title": "#209 — PROVADIA Software #209 (Suite #71 — SUITE-W3T3-100)",
  "lane": "LANE_12_INSTITUTIONAL_WEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "PURE_WEB3",
  "priceUsd": 20999,
  "domainAlgorithm": "NELSON_SIEGEL_TOKENIZED_BOND_CURVE_209",
  "strata4": [
    "NELSON-SIEGEL ZERO CURVE",
    "SPOT/FORWARD BOOTSTRAP",
    "MODIFIED DURATION & DV01",
    "REPO HAIRCUT VALUE"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "poolLiquidityUsd",
      "label": "Reserve Pool Depth (USD)",
      "def": 61000000
    },
    {
      "k": "swapInputUsd",
      "label": "Settlement Trade Size (USD)",
      "def": 20250
    }
  ],
  "inputConstraints": [
    {
      "k": "poolLiquidityUsd",
      "type": "number",
      "min": 10000,
      "max": 1000000000000,
      "unit": "USD tokenized bond pool TVL",
      "integer": false
    },
    {
      "k": "swapInputUsd",
      "type": "number",
      "min": 1,
      "max": 10000000000,
      "unit": "USD sovereign bond trade",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "nsBeta0Pct",
      "label": "Long-term level beta0",
      "def": 4.35,
      "min": 0.5,
      "max": 12,
      "unit": "%",
      "integer": false
    },
    {
      "k": "nsBeta1Pct",
      "label": "Slope factor beta1",
      "def": 0.85,
      "min": -5,
      "max": 5,
      "unit": "%",
      "integer": false
    },
    {
      "k": "nsBeta2Pct",
      "label": "Curvature factor beta2",
      "def": -0.65,
      "min": -6,
      "max": 6,
      "unit": "%",
      "integer": false
    },
    {
      "k": "nsTauYrs",
      "label": "Decay scale tau",
      "def": 1.65,
      "min": 0.3,
      "max": 10,
      "unit": "years",
      "integer": false
    },
    {
      "k": "bondCouponPct",
      "label": "Annual bond coupon rate",
      "def": 4.25,
      "min": 0,
      "max": 12,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "spot10yYieldPct": "%",
    "positionDv01Usd": "USD/bp",
    "haircutCollateralUsd": "USD"
  },
  "exampleInputs": [
    {
      "poolLiquidityUsd": 61000000,
      "swapInputUsd": 20250
    },
    {
      "poolLiquidityUsd": 82350000,
      "swapInputUsd": 16200
    },
    {
      "poolLiquidityUsd": 42700000,
      "swapInputUsd": 30375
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
    const utilShift = Math.sqrt(v.swapInputUsd / v.poolLiquidityUsd) * 6.5;
    const b0 = v.nsBeta0Pct + 0.15 * utilShift;
    const b1 = v.nsBeta1Pct - 0.65 * utilShift;
    const b2 = v.nsBeta2Pct + 0.40 * utilShift;
    const tau = v.nsTauYrs;
    const zeroYield = (t) => {
      const x = t / tau;
      const f1 = (1 - Math.exp(-x)) / x;
      return b0 + b1 * f1 + b2 * (f1 - Math.exp(-x));
    };
    const y3m = zeroYield(0.25), y2y = zeroYield(2.0), y10y = zeroYield(10.0);
    const fwd2y10y = (y10y * 10 - y2y * 2) / 8;
    const c = (v.bondCouponPct / 100) * 0.5;
    let pv = 0, macNum = 0, pvUp = 0, pvDn = 0;
    for (let k = 1; k <= 10; k++) {
      const t = k * 0.5;
      const y = zeroYield(t) / 100;
      const cf = k === 10 ? 1 + c : c;
      const dcf = cf * Math.exp(-y * t);
      pv += dcf;
      macNum += t * dcf;
      pvUp += cf * Math.exp(-(y + 0.01) * t);
      pvDn += cf * Math.exp(-(y - 0.01) * t);
    }
    const macDur = macNum / pv;
    const modDur = macDur / (1 + zeroYield(5) / 200);
    const dv01Usd = v.swapInputUsd * modDur * 0.0001;
    const effConvex = (pvDn + pvUp - 2 * pv) / (pv * 0.0001);
    const haircutPct = 2.0 + 0.65 * modDur + 4 * (v.swapInputUsd / v.poolLiquidityUsd);
    const repoAdvanceUsd = v.swapInputUsd * pv * (1 - haircutPct / 100);
    return {
      spot3mYieldPct: r(y3m, 4),
      spot2yYieldPct: r(y2y, 4),
      spot10yYieldPct: r(y10y, 4),
      forward2y10yPct: r(fwd2y10y, 4),
      bondDirtyPricePar: r(pv * 100, 4),
      macaulayDurationYrs: r(macDur, 6),
      modifiedDurationYrs: r(modDur, 6),
      positionDv01Usd: r(dv01Usd, 4),
      effectiveConvexity: r(effConvex, 5),
      repoHaircutPct: r(haircutPct, 4),
      haircutCollateralUsd: r(repoAdvanceUsd, 2),
      domainVerified: pv > 0 && macDur > 0 && y10y > -2 && repoAdvanceUsd > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
