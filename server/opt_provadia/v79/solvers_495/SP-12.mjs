// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SP-12 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: ANISO_GGX_CONDUCTOR_GOLD_BRDF
// Title: SP-12 — Spatial 3D, PBR & Horology Blade #12
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SP-12",
  "safeSku": "SP-12",
  "title": "SP-12 — Spatial 3D, PBR & Horology Blade #12",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "SPATIAL_3D_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "ANISO_GGX_CONDUCTOR_GOLD_BRDF",
  "strata4": [
    "TANGENT AX/AY BASIS",
    "ANISO GGX NDF",
    "COMPLEX-IOR GOLD FRESNEL",
    "HIGHLIGHT ASPECT RATIO"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "roughnessU",
      "label": "Brush Roughness U",
      "def": 0.14
    },
    {
      "k": "roughnessV",
      "label": "Cross Roughness V",
      "def": 0.42
    }
  ],
  "inputConstraints": [
    {
      "k": "roughnessU",
      "type": "number",
      "min": 0.02,
      "max": 1,
      "unit": "alpha_u",
      "integer": false
    },
    {
      "k": "roughnessV",
      "type": "number",
      "min": 0.02,
      "max": 1,
      "unit": "alpha_v",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "hDotT",
      "label": "Half-vector tangent component",
      "def": 0.28,
      "min": 0,
      "max": 0.95,
      "unit": "T.H",
      "integer": false
    },
    {
      "k": "hDotB",
      "label": "Half-vector bitangent component",
      "def": 0.18,
      "min": 0,
      "max": 0.95,
      "unit": "B.H",
      "integer": false
    },
    {
      "k": "nDotV",
      "label": "View cosine N.V",
      "def": 0.72,
      "min": 0.1,
      "max": 1,
      "unit": "N.V",
      "integer": false
    },
    {
      "k": "nDotL",
      "label": "Light cosine N.L",
      "def": 0.68,
      "min": 0.1,
      "max": 1,
      "unit": "N.L",
      "integer": false
    }
  ],
  "outputUnits": {
    "anisotropyAspectRatio": "ratio"
  },
  "exampleInputs": [
    {
      "roughnessU": 0.14,
      "roughnessV": 0.42
    },
    {
      "roughnessU": 0.189,
      "roughnessV": 0.336
    },
    {
      "roughnessU": 0.098,
      "roughnessV": 0.63
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.hDotT * v.hDotT + v.hDotB * v.hDotB >= 0.98) return 'hDotT^2 + hDotB^2 must be < 0.98';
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
    const conductorFresnel = (cosTheta, eta, k) => {
      const c2 = cosTheta * cosTheta;
      const e2k2 = eta * eta + k * k;
      const rs = (e2k2 - 2 * eta * cosTheta + c2) / (e2k2 + 2 * eta * cosTheta + c2);
      const rp = (e2k2 * c2 - 2 * eta * cosTheta + 1) / (e2k2 * c2 + 2 * eta * cosTheta + 1);
      return 0.5 * (rs + rp);
    };
    const evalAniso = (ru, rv) => {
      const ax = Math.max(0.0004, ru * ru);
      const ay = Math.max(0.0004, rv * rv);
      const ht = v.hDotT, hb = v.hDotB;
      const hn = Math.sqrt(Math.max(1e-4, 1 - ht * ht - hb * hb));
      const denomTerm = (ht * ht) / (ax * ax) + (hb * hb) / (ay * ay) + hn * hn;
      const ndf = 1 / (Math.PI * ax * ay * denomTerm * denomTerm);
      const nv = v.nDotV, nl = v.nDotL;
      const aEff = Math.sqrt(ax * ay);
      const g1v = (2 * nv) / (nv + Math.sqrt(aEff * aEff + (1 - aEff * aEff) * nv * nv));
      const g1l = (2 * nl) / (nl + Math.sqrt(aEff * aEff + (1 - aEff * aEff) * nl * nl));
      const G = g1v * g1l;
      const wU = (ht * ht) / (ht * ht + hb * hb + 1e-6);
      const rDir = ru * wU + rv * (1 - wU);
      const effCos = Math.min(1, Math.max(0.08, nv * Math.cos(Math.atan(rDir * 0.9))));
      const fR = conductorFresnel(effCos, 0.18, 3.00);
      const fG = conductorFresnel(effCos, 0.54, 2.24);
      const fB = conductorFresnel(effCos, 1.36, 1.88);
      const specScale = (ndf * G) / (4 * nv * nl);
      return { ax, ay, ndf, G, fR, fG, fB, specRGB: [specScale * fR, specScale * fG, specScale * fB] };
    };
    const e = evalAniso(v.roughnessU, v.roughnessV);
    const du = 0.005;
    const uHi = Math.min(1, v.roughnessU + du), uLo = Math.max(0.02, v.roughnessU - du);
    const dNdfDRu = (evalAniso(uHi, v.roughnessV).ndf - evalAniso(uLo, v.roughnessV).ndf) / (uHi - uLo);
    const anisoRatio = Math.max(e.ax, e.ay) / Math.min(e.ax, e.ay);
    const anisoStrength = (v.roughnessV - v.roughnessU) / (v.roughnessV + v.roughnessU);
    const peakLuminance = 0.2126 * e.specRGB[0] + 0.7152 * e.specRGB[1] + 0.0722 * e.specRGB[2];
    return {
      alphaU: r(e.ax, 5),
      alphaV: r(e.ay, 5),
      anisotropyAspectRatio: r(anisoRatio, 3),
      signedAnisoStrength: r(anisoStrength, 4),
      anisoNdfD: r(e.ndf, 5),
      smithMaskingG: r(e.G, 5),
      goldFresnelRGB: [r(e.fR, 5), r(e.fG, 5), r(e.fB, 5)],
      specularRadianceRGB: e.specRGB.map((c) => r(c, 5)),
      specularLuminance: r(peakLuminance, 5),
      dNdfDRoughnessU: r(dNdfDRu, 4),
      domainVerified: e.ndf > 0 && e.fR > e.fB && e.G > 0 && e.G <= 1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
