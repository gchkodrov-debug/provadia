// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: F298-08 | Lane: LANE_09_POSIX_SYSTEMS | Algorithm: SVG_CUBIC_BEZIER_GAUSS_ARC_LENGTH
// Title: F298-08 — File 298 Sovereign Linux Computer Tool #8 (SVG Blueprint Drafter)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "F298-08",
  "safeSku": "F298-08",
  "title": "F298-08 — File 298 Sovereign Linux Computer Tool #8 (SVG Blueprint Drafter)",
  "lane": "LANE_09_POSIX_SYSTEMS",
  "category": "FILE298_LINUX_WORKBENCH",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "SVG_CUBIC_BEZIER_GAUSS_ARC_LENGTH",
  "strata4": [
    "BERNSTEIN CONTROL POLYGON",
    "POLYLINE VS GAUSS-5 LENGTH",
    "CURVATURE & DE CASTELJAU",
    "BBOX & RIBBON AREA"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "controlSpanPx",
      "label": "Bezier Span (px)",
      "def": 320
    },
    {
      "k": "segments",
      "label": "Subdivision Steps",
      "def": 32
    }
  ],
  "inputConstraints": [
    {
      "k": "controlSpanPx",
      "type": "number",
      "min": 1,
      "max": 100000,
      "unit": "px",
      "integer": false
    },
    {
      "k": "segments",
      "type": "number",
      "min": 4,
      "max": 8192,
      "unit": "steps",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "bulgeRatio",
      "label": "Control handle height/span",
      "def": 0.35,
      "min": 0.01,
      "max": 2.5,
      "unit": "",
      "integer": false
    },
    {
      "k": "asymmetry",
      "label": "Horizontal handle skew",
      "def": 0.15,
      "min": 0,
      "max": 0.8,
      "unit": "",
      "integer": false
    },
    {
      "k": "strokeWidthPx",
      "label": "Stroke width",
      "def": 2,
      "min": 0.25,
      "max": 100,
      "unit": "px",
      "integer": false
    },
    {
      "k": "flatnessTolPx",
      "label": "Flattening tolerance",
      "def": 0.25,
      "min": 0.01,
      "max": 10,
      "unit": "px",
      "integer": false
    }
  ],
  "outputUnits": {
    "gaussLegendreArcLengthPx": "px",
    "bboxHeightPx": "px",
    "strokedAreaPx2": "px2"
  },
  "exampleInputs": [
    {
      "controlSpanPx": 320,
      "segments": 32
    },
    {
      "controlSpanPx": 432,
      "segments": 26
    },
    {
      "controlSpanPx": 224,
      "segments": 48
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
    const makePts = (span, bulge) => [
      [0, 0],
      [span * (0.25 + v.asymmetry * 0.2), span * bulge],
      [span * (0.75 - v.asymmetry * 0.1), -span * bulge * 0.75],
      [span, 0]
    ];
    const evalB = (P, t) => {
      const u = 1 - t;
      const x = u*u*u*P[0][0] + 3*u*u*t*P[1][0] + 3*u*t*t*P[2][0] + t*t*t*P[3][0];
      const y = u*u*u*P[0][1] + 3*u*u*t*P[1][1] + 3*u*t*t*P[2][1] + t*t*t*P[3][1];
      return [x, y];
    };
    const evalD1 = (P, t) => {
      const u = 1 - t;
      return [
        3*(u*u*(P[1][0]-P[0][0]) + 2*u*t*(P[2][0]-P[1][0]) + t*t*(P[3][0]-P[2][0])),
        3*(u*u*(P[1][1]-P[0][1]) + 2*u*t*(P[2][1]-P[1][1]) + t*t*(P[3][1]-P[2][1]))
      ];
    };
    const evalD2 = (P, t) => {
      const u = 1 - t;
      return [
        6*(u*(P[2][0]-2*P[1][0]+P[0][0]) + t*(P[3][0]-2*P[2][0]+P[1][0])),
        6*(u*(P[2][1]-2*P[1][1]+P[0][1]) + t*(P[3][1]-2*P[2][1]+P[1][1]))
      ];
    };
    const gl5x = [-0.9061798459, -0.5384693101, 0, 0.5384693101, 0.9061798459];
    const gl5w = [0.2369268851, 0.4786286705, 0.5688888889, 0.4786286705, 0.2369268851];
    const arcGauss = (P, panels = 16) => {
      let sum = 0;
      for (let p = 0; p < panels; p++) {
        const a = p / panels, b = (p + 1) / panels, mid = (a + b) / 2, half = (b - a) / 2;
        for (let k = 0; k < 5; k++) { const d = evalD1(P, mid + half * gl5x[k]); sum += gl5w[k] * Math.hypot(d[0], d[1]) * half; }
      }
      return sum;
    };
    const P = makePts(v.controlSpanPx, v.bulgeRatio);
    const Pbulge = makePts(v.controlSpanPx, v.bulgeRatio * 1.01);
    let polyLen = 0, prev = P[0];
    for (let i = 1; i <= v.segments; i++) {
      const cur = evalB(P, i / v.segments);
      polyLen += Math.hypot(cur[0] - prev[0], cur[1] - prev[1]);
      prev = cur;
    }
    const gaussLen = arcGauss(P, 24);
    const gaussBulgeLen = arcGauss(Pbulge, 24);
    const ctrlPolyLen = Math.hypot(P[1][0]-P[0][0], P[1][1]-P[0][1]) + Math.hypot(P[2][0]-P[1][0], P[2][1]-P[1][1]) + Math.hypot(P[3][0]-P[2][0], P[3][1]-P[2][1]);
    const gravesenAvg = 0.5 * (v.controlSpanPx + ctrlPolyLen);
    let maxCurv = 0, minY = 0, maxY = 0;
    for (let i = 0; i <= 64; i++) {
      const t = i / 64, pt = evalB(P, t), d1 = evalD1(P, t), d2 = evalD2(P, t);
      minY = Math.min(minY, pt[1]); maxY = Math.max(maxY, pt[1]);
      const spd = Math.hypot(d1[0], d1[1]);
      const k = Math.abs(d1[0]*d2[1] - d1[1]*d2[0]) / Math.max(1e-9, spd ** 3);
      if (k > maxCurv) maxCurv = k;
    }
    const wangL0 = Math.max(Math.hypot(P[0][0]-2*P[1][0]+P[2][0], P[0][1]-2*P[1][1]+P[2][1]), Math.hypot(P[1][0]-2*P[2][0]+P[3][0], P[1][1]-2*P[2][1]+P[3][1]));
    const wangSubdivs = Math.ceil(Math.sqrt(Math.max(1, (0.75 * wangL0) / v.flatnessTolPx)));
    const relErrPpm = Math.abs(polyLen - gaussLen) / gaussLen * 1e6;
    return {
      polylineArcLengthPx: r(polyLen, 4),
      gaussLegendreArcLengthPx: r(gaussLen, 4),
      gravesenBoundsAvgPx: r(gravesenAvg, 3),
      controlPolygonUpperPx: r(ctrlPolyLen, 3),
      discretizationErrorPx: r(Math.abs(polyLen - gaussLen), 6),
      discretizationErrorPpm: r(relErrPpm, 3),
      maxCurvatureInvPx: sig(maxCurv, 5),
      minRadiusOfCurvaturePx: r(1 / Math.max(1e-9, maxCurv), 3),
      bboxHeightPx: r(maxY - minY, 3),
      strokedAreaPx2: r(gaussLen * v.strokeWidthPx, 2),
      wangMinSubdivisions: wangSubdivs,
      arcLengthPer1PctBulgePx: r(gaussBulgeLen - gaussLen, 4),
      domainVerified: gaussLen >= v.controlSpanPx && gaussLen <= ctrlPolyLen && polyLen <= gaussLen * 1.0001
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
