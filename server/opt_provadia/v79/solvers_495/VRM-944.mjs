// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: VRM-944 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: VRM_HUMANOID_ANTHROPOMETRY_SKINNING
// Title: VRM-944 — 28-Joint Humanoid Avatar & Dual-Wardrobe Rigging Studio
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "VRM-944",
  "safeSku": "VRM-944",
  "title": "VRM-944 — 28-Joint Humanoid Avatar & Dual-Wardrobe Rigging Studio",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "CORE_FLAGSHIP",
  "track": "NON_WEB3",
  "priceUsd": 199,
  "domainAlgorithm": "VRM_HUMANOID_ANTHROPOMETRY_SKINNING",
  "strata4": [
    "WINTER ANTHROPOMETRY",
    "BONE MATRIX BUFFERS",
    "DUAL-WARDROBE SKINNING",
    "ANIM CLIP PAYLOAD"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "joints",
      "label": "Humanoid Skeleton Joints",
      "def": 28
    },
    {
      "k": "heightM",
      "label": "Avatar Stature (m)",
      "def": 1.76
    }
  ],
  "inputConstraints": [
    {
      "k": "joints",
      "type": "number",
      "min": 15,
      "max": 120,
      "unit": "joints",
      "integer": true
    },
    {
      "k": "heightM",
      "type": "number",
      "min": 0.8,
      "max": 2.4,
      "unit": "m",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "bmiTarget",
      "label": "Target body mass index",
      "def": 22,
      "min": 15,
      "max": 38,
      "unit": "kg/m^2",
      "integer": false
    },
    {
      "k": "wardrobeLayers",
      "label": "Active wardrobe mesh layers",
      "def": 2,
      "min": 1,
      "max": 6,
      "unit": "layers",
      "integer": true
    },
    {
      "k": "vertsPerLayer",
      "label": "Vertices per garment layer",
      "def": 8500,
      "min": 1000,
      "max": 50000,
      "unit": "verts",
      "integer": true
    },
    {
      "k": "influencesPerVert",
      "label": "Bone weights per vertex",
      "def": 4,
      "min": 1,
      "max": 8,
      "unit": "weights",
      "integer": true
    },
    {
      "k": "animSeconds",
      "label": "Baked clip duration",
      "def": 10,
      "min": 1,
      "max": 120,
      "unit": "s",
      "integer": false
    }
  ],
  "outputUnits": {
    "shoulderSpanM": "m",
    "estimatedMassKg": "kg",
    "bodySurfaceAreaM2": "m2",
    "jointUniformBufferKb": "KB",
    "animClipPayloadKb": "KB"
  },
  "exampleInputs": [
    {
      "joints": 28,
      "heightM": 1.76
    },
    {
      "joints": 38,
      "heightM": 1.408
    },
    {
      "joints": 20,
      "heightM": 2.4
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
    const evalRig = (j, h) => {
      const massKg = v.bmiTarget * h * h;
      const heightCm = h * 100;
      // Du Bois body surface area (m^2)
      const bsaM2 = 0.007184 * Math.pow(massKg, 0.425) * Math.pow(heightCm, 0.725);
      const springBones = Math.max(0, j - 22);
      const skinBufKb = (j * (64 + 64 + 40)) / 1024;
      const totalVerts = v.wardrobeLayers * v.vertsPerLayer;
      const skinMFlops = (totalVerts * v.influencesPerVert * 24 + j * 120) / 1e6;
      const clipPayloadKb = (j * (16 + 12) * 30 * v.animSeconds * 0.42) / 1024;
      return { massKg, bsaM2, springBones, skinBufKb, totalVerts, skinMFlops, clipPayloadKb };
    };
    const m = evalRig(v.joints, v.heightM);
    const mUp = evalRig(v.joints, v.heightM + 0.05);
    const dMassPer5Cm = mUp.massKg - m.massKg;
    return {
      shoulderSpanM: r(v.heightM * 0.259, 4),
      hipBreadthM: r(v.heightM * 0.191, 4),
      armSpanM: r(v.heightM * 1.015, 4),
      femurLengthM: r(v.heightM * 0.245, 4),
      tibiaLengthM: r(v.heightM * 0.246, 4),
      standingEyeHeightM: r(v.heightM * 0.936, 4),
      centerOfMassHeightM: r(v.heightM * 0.56, 4),
      estimatedMassKg: r(m.massKg, 2),
      bodySurfaceAreaM2: r(m.bsaM2, 3),
      secondarySpringBones: m.springBones,
      jointUniformBufferKb: r(m.skinBufKb, 3),
      skinningComputeMFlops: r(m.skinMFlops, 3),
      animClipPayloadKb: r(m.clipPayloadKb, 2),
      dMassKgPer5CmHeight: r(dMassPer5Cm, 3),
      domainVerified: v.joints >= 15 && m.massKg > 10 && m.bsaM2 > 0.3
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
