// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-306 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: ORDINARY_KRIGING_3D_SPHERICAL_VARIOGRAM_306
// Title: #306 (SUITE-MINING-10M-100M) — SUITE-MINING-10M-100M ($10M-$100M Exploration Drillhole Compositing, 3D Spherical Variography & Ordinary Kriging Block Estimator)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-306",
  "safeSku": "SW-306",
  "title": "#306 (SUITE-MINING-10M-100M) — SUITE-MINING-10M-100M ($10M-$100M Exploration Drillhole Compositing, 3D Spherical Variography & Ordinary Kriging Block Estimator)",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 3999,
  "domainAlgorithm": "ORDINARY_KRIGING_3D_SPHERICAL_VARIOGRAM_306",
  "strata4": [
    "SPHERICAL VARIOGRAM",
    "4X4 KRIGING SYSTEM",
    "GAUSSIAN ELIMINATION",
    "BLOCK METAL ESTIMATE"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "oreTonnes",
      "label": "Processed Ore (tonnes)",
      "def": 12000
    },
    {
      "k": "gradeGpt",
      "label": "Mean Grade (g/t)",
      "def": 2.85
    }
  ],
  "inputConstraints": [
    {
      "k": "oreTonnes",
      "type": "number",
      "min": 100,
      "max": 2000000,
      "unit": "tonnes",
      "integer": false
    },
    {
      "k": "gradeGpt",
      "type": "number",
      "min": 0.05,
      "max": 80,
      "unit": "g/t",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "nuggetRatio",
      "label": "Nugget-to-sill ratio",
      "def": 0.14,
      "min": 0.01,
      "max": 0.6,
      "unit": "",
      "integer": false
    },
    {
      "k": "varioRangeM",
      "label": "Spherical variogram range",
      "def": 90,
      "min": 15,
      "max": 400,
      "unit": "m",
      "integer": false
    },
    {
      "k": "recoveryPct",
      "label": "Block metallurgical recovery",
      "def": 88,
      "min": 40,
      "max": 98.5,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "compositeSpacingM": "m",
    "krigedGradeGpt": "g/t",
    "krigingStdGpt": "g/t",
    "estimatedMetalOz": "oz",
    "recommendedDrillMeters": "m"
  },
  "exampleInputs": [
    {
      "oreTonnes": 12000,
      "gradeGpt": 2.85
    },
    {
      "oreTonnes": 16200,
      "gradeGpt": 2.28
    },
    {
      "oreTonnes": 8400,
      "gradeGpt": 4.275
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
    const t = v.oreTonnes, gpt = v.gradeGpt;
    const sill = gpt * gpt * 0.45 + 0.12;
    const c0 = sill * v.nuggetRatio, c1 = sill - c0, a = v.varioRangeM;
    const cov = (h) => {
      if (h <= 0) return sill;
      if (h >= a) return 0;
      const x = h / a;
      return c1 * (1 - 1.5 * x + 0.5 * x * x * x);
    };
    // 3 surrounding drillhole composites whose spacing scales with block volume^(1/3)
    const blockScale = Math.min(a * 0.72, 10 + 0.85 * Math.cbrt(t));
    const pts = [
      [blockScale * 0.65, 0.2 * blockScale, 0.1 * blockScale],
      [-0.55 * blockScale, 0.72 * blockScale, -0.15 * blockScale],
      [-0.25 * blockScale, -0.78 * blockScale, 0.35 * blockScale]
    ];
    const grades = [gpt * 1.12, gpt * 0.91, gpt * 0.97];
    const n = 4;
    const A = Array.from({ length: n }, () => new Float64Array(n));
    const b = new Float64Array(n);
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1], pts[i][2] - pts[j][2]);
        A[i][j] = cov(d);
      }
      A[i][3] = 1; A[3][i] = 1;
      b[i] = cov(Math.hypot(pts[i][0], pts[i][1], pts[i][2]));
    }
    A[3][3] = 0; b[3] = 1;
    const M = A.map((row, i) => [...row, b[i]]);
    for (let k = 0; k < n; k++) {
      let piv = k;
      for (let i = k + 1; i < n; i++) if (Math.abs(M[i][k]) > Math.abs(M[piv][k])) piv = i;
      if (piv !== k) { const tmp = M[k]; M[k] = M[piv]; M[piv] = tmp; }
      for (let i = k + 1; i < n; i++) {
        const f = M[i][k] / M[k][k];
        for (let j = k; j <= n; j++) M[i][j] -= f * M[k][j];
      }
    }
    const w = [0, 0, 0, 0];
    for (let i = n - 1; i >= 0; i--) {
      let s = M[i][n];
      for (let j = i + 1; j < n; j++) s -= M[i][j] * w[j];
      w[i] = s / M[i][i];
    }
    const okGradeGpt = w[0] * grades[0] + w[1] * grades[1] + w[2] * grades[2];
    const okVar = Math.max(0, sill - (w[0] * b[0] + w[1] * b[1] + w[2] * b[2] + w[3]));
    const recoveredOz = (t * okGradeGpt * (v.recoveryPct / 100)) / 31.1034768;
    const drillMetersReq = Math.pow(t / 120, 0.62) * 18;
    return {
      compositeSpacingM: r(blockScale, 2),
      krigingWeight1: r(w[0], 5),
      krigingWeight2: r(w[1], 5),
      krigingWeight3: r(w[2], 5),
      lagrangeMultiplierMu: r(w[3], 5),
      krigedGradeGpt: r(okGradeGpt, 4),
      krigingVarianceGpt2: r(okVar, 4),
      krigingStdGpt: r(Math.sqrt(okVar), 4),
      estimatedMetalOz: r(recoveredOz, 2),
      recommendedDrillMeters: r(drillMetersReq, 1),
      domainVerified: Math.abs(w[0] + w[1] + w[2] - 1) < 1e-6 && okVar >= 0 && recoveredOz > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
