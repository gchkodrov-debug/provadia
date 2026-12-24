// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SP-02 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: COOK_TORRANCE_GGX_SMITH_CORRELATED
// Title: SP-02 — Spatial 3D, PBR & Horology Blade #02
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SP-02",
  "safeSku": "SP-02",
  "title": "SP-02 — Spatial 3D, PBR & Horology Blade #02",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "SPATIAL_3D_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "COOK_TORRANCE_GGX_SMITH_CORRELATED",
  "strata4": [
    "GGX ALPHA=R^2",
    "SMITH CORRELATED G2",
    "SCHLICK FRESNEL F(V.H)",
    "ENERGY-CONSERVED BRDF"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "roughness",
      "label": "Surface Roughness (0-1)",
      "def": 0.22
    },
    {
      "k": "nDotH",
      "label": "Half-Vector Cosine N.H",
      "def": 0.92
    }
  ],
  "inputConstraints": [
    {
      "k": "roughness",
      "type": "number",
      "min": 0.02,
      "max": 1,
      "unit": "roughness",
      "integer": false
    },
    {
      "k": "nDotH",
      "type": "number",
      "min": 0.05,
      "max": 1,
      "unit": "cos(theta_h)",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "nDotV",
      "label": "View cosine N.V",
      "def": 0.78,
      "min": 0.05,
      "max": 1,
      "unit": "cos(theta_v)",
      "integer": false
    },
    {
      "k": "nDotL",
      "label": "Light cosine N.L",
      "def": 0.72,
      "min": 0.05,
      "max": 1,
      "unit": "cos(theta_l)",
      "integer": false
    },
    {
      "k": "ior",
      "label": "Base dielectric IOR",
      "def": 1.5,
      "min": 1,
      "max": 3.5,
      "unit": "IOR",
      "integer": false
    },
    {
      "k": "metallic",
      "label": "Metallic blend factor",
      "def": 0.85,
      "min": 0,
      "max": 1,
      "unit": "metalness",
      "integer": false
    }
  ],
  "outputUnits": {
    "halfVectorAngleDeg": "deg",
    "lobeHwhmDeg": "deg",
    "specularSharePct": "%"
  },
  "exampleInputs": [
    {
      "roughness": 0.22,
      "nDotH": 0.92
    },
    {
      "roughness": 0.297,
      "nDotH": 0.736
    },
    {
      "roughness": 0.154,
      "nDotH": 1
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
    const ggxEval = (rough, ndh) => {
      const alpha = rough * rough;
      const a2 = alpha * alpha;
      const denomCore = ndh * ndh * (a2 - 1) + 1;
      const ndf = a2 / (Math.PI * denomCore * denomCore);
      const nv = v.nDotV, nl = v.nDotL;
      const g1v = (2 * nv) / (nv + Math.sqrt(a2 + (1 - a2) * nv * nv));
      const g1l = (2 * nl) / (nl + Math.sqrt(a2 + (1 - a2) * nl * nl));
      const smithG2 = (2 * nl * nv) / (nl * Math.sqrt(a2 + (1 - a2) * nv * nv) + nv * Math.sqrt(a2 + (1 - a2) * nl * nl));
      const sinH = Math.sqrt(Math.max(0, 1 - ndh * ndh));
      const sinV = Math.sqrt(Math.max(0, 1 - nv * nv));
      const vDotH = Math.min(1, Math.max(0.01, ndh * nv + sinH * sinV * 0.5));
      const dieF0 = ((v.ior - 1) / (v.ior + 1)) ** 2;
      const f0GoldLum = 0.2126 * 1.0 + 0.7152 * 0.766 + 0.0722 * 0.336;
      const f0Mix = dieF0 * (1 - v.metallic) + f0GoldLum * v.metallic;
      const fresnel = f0Mix + (1 - f0Mix) * Math.pow(1 - vDotH, 5);
      const spec = (ndf * smithG2 * fresnel) / (4 * nv * nl);
      const kd = (1 - fresnel) * (1 - v.metallic);
      const diff = (kd / Math.PI) * 0.85;
      return { alpha, a2, ndf, g1v, g1l, smithG2, vDotH, fresnel, spec, kd, diff };
    };
    const e = ggxEval(v.roughness, v.nDotH);
    const peak = ggxEval(v.roughness, 1.0);
    const dr = 0.005;
    const rHi = Math.min(1, v.roughness + dr), rLo = Math.max(0.02, v.roughness - dr);
    const dSpecDRough = (ggxEval(rHi, v.nDotH).spec - ggxEval(rLo, v.nDotH).spec) / (rHi - rLo);
    const halfAngleDeg = Math.acos(Math.min(1, v.nDotH)) * 180 / Math.PI;
    const sinSqHalfMax = ((Math.SQRT2 - 1) * e.a2) / Math.max(1e-6, 1 - e.a2);
    const lobeHwhmDeg = sinSqHalfMax >= 1 ? 90 : Math.asin(Math.sqrt(Math.max(0, sinSqHalfMax))) * 180 / Math.PI;
    return {
      ggxAlpha: r(e.alpha, 5),
      halfVectorAngleDeg: r(halfAngleDeg, 3),
      microfacetNdfD: r(e.ndf, 5),
      peakNdfAtNormal: r(peak.ndf, 4),
      smithG1View: r(e.g1v, 5),
      smithG1Light: r(e.g1l, 5),
      smithCorrelatedG2: r(e.smithG2, 5),
      effectiveVDotH: r(e.vDotH, 5),
      schlickFresnelF: r(e.fresnel, 5),
      specularBrdf: r(e.spec, 5),
      diffuseBrdf: r(e.diff, 5),
      specularSharePct: r((e.spec / (e.spec + e.diff)) * 100, 3),
      lobeHwhmDeg: r(lobeHwhmDeg, 3),
      dSpecDRoughness: r(dSpecDRough, 4),
      domainVerified: e.ndf > 0 && e.smithG2 > 0 && e.smithG2 <= 1 && e.fresnel <= 1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
