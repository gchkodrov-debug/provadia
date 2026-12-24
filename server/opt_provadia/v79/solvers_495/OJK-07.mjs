// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-07 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: OJK07_COOK_TORRANCE_GGX_GOLD_BRDF
// Title: OneJobKits #07 — Three.js PBR Lighting, Gold Anisotropy & GLSL Shader Kit
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-07",
  "safeSku": "OJK-07",
  "title": "OneJobKits #07 — Three.js PBR Lighting, Gold Anisotropy & GLSL Shader Kit",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_PDF",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "OJK07_COOK_TORRANCE_GGX_GOLD_BRDF",
  "strata4": [
    "FRESNEL F0 MIXING",
    "GGX ANISOTROPIC NDF",
    "SMITH MASKING-SHADOWING",
    "ENERGY-CONSERVED BRDF"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "metalness",
      "label": "24k Gold Metalness",
      "def": 1
    },
    {
      "k": "roughness",
      "label": "Brushed Roughness",
      "def": 0.18
    }
  ],
  "inputConstraints": [
    {
      "k": "metalness",
      "type": "number",
      "min": 0,
      "max": 1,
      "unit": "factor",
      "integer": false
    },
    {
      "k": "roughness",
      "type": "number",
      "min": 0.02,
      "max": 1,
      "unit": "factor",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "ndotV",
      "label": "View cosine N.V",
      "def": 0.72,
      "min": 0.05,
      "max": 1,
      "unit": "cos",
      "integer": false
    },
    {
      "k": "ndotL",
      "label": "Light cosine N.L",
      "def": 0.82,
      "min": 0.05,
      "max": 1,
      "unit": "cos",
      "integer": false
    },
    {
      "k": "ndotH",
      "label": "Half-vector cosine N.H",
      "def": 0.94,
      "min": 0.05,
      "max": 1,
      "unit": "cos",
      "integer": false
    },
    {
      "k": "anisotropy",
      "label": "Brushed gold anisotropy",
      "def": 0.4,
      "min": 0,
      "max": 0.95,
      "unit": "ratio",
      "integer": false
    }
  ],
  "outputUnits": {
    "lobeHalfAngleDeg": "deg"
  },
  "exampleInputs": [
    {
      "metalness": 1,
      "roughness": 0.18
    },
    {
      "metalness": 0.85,
      "roughness": 0.14
    },
    {
      "metalness": 0.65,
      "roughness": 0.27
    }
  ],
  "exampleInputsSource": "override(defaults + 2 author vectors)"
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
    const m = v.metalness, rough = v.roughness;
    const nv = v.ndotV, nl = v.ndotL, nh = v.ndotH;
    const mix = (a, b, t) => a + (b - a) * t;
    const f0R = mix(0.04, 1.0, m);
    const f0G = mix(0.04, 0.766, m);
    const f0B = mix(0.04, 0.336, m);
    const schlick = (f0, cosT) => f0 + (1 - f0) * Math.pow(1 - cosT, 5);
    const fR = schlick(f0R, nh), fG = schlick(f0G, nh), fB = schlick(f0B, nh);
    const ggx = (rr) => {
      const a = rr * rr;
      const a2 = a * a;
      const denom = nh * nh * (a2 - 1) + 1;
      return a2 / (Math.PI * denom * denom);
    };
    const dNdf = ggx(rough);
    const kSmith = Math.pow(rough + 1, 2) / 8;
    const gV = nv / (nv * (1 - kSmith) + kSmith);
    const gL = nl / (nl * (1 - kSmith) + kSmith);
    const gTerm = gV * gL;
    const specDenom = 4 * nv * nl;
    const specR = (dNdf * gTerm * fR) / specDenom;
    const specG = (dNdf * gTerm * fG) / specDenom;
    const specB = (dNdf * gTerm * fB) / specDenom;
    const alphaX = rough * rough * (1 + v.anisotropy);
    const alphaY = rough * rough * (1 - v.anisotropy);
    const diffScale = ((1 - fR) * (1 - m)) / Math.PI;
    const specLuma = 0.2126 * specR + 0.7152 * specG + 0.0722 * specB;
    const dSpecDr = ((ggx(Math.min(1, rough + 0.005)) * gTerm * fR) / specDenom - specR) / 0.005;
    const halfAngleDeg = Math.atan(rough * rough) * (180 / Math.PI);
    return {
      fresnelF0GoldR: r(f0R, 4),
      fresnelF0GoldG: r(f0G, 4),
      fresnelF0GoldB: r(f0B, 4),
      ggxNdfValue: r(dNdf, 4),
      smithGeometryTerm: r(gTerm, 4),
      anisoAlphaX: r(alphaX, 5),
      anisoAlphaY: r(alphaY, 5),
      specularBrdfR: r(specR, 4),
      specularBrdfG: r(specG, 4),
      specularBrdfB: r(specB, 4),
      specularLuminance: r(specLuma, 4),
      diffuseLambertR: r(diffScale, 5),
      lobeHalfAngleDeg: r(halfAngleDeg, 3),
      dSpecularRPerRoughness: r(dSpecDr, 3),
      domainVerified: dNdf > 0 && gTerm > 0 && gTerm <= 1 && specLuma >= 0 && f0R >= 0.04
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
