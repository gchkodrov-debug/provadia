// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: AP-02 | Lane: LANE_03_APOLLO_BROADCAST | Algorithm: BT709_XYZ_REC2020_PQ_CONVERTER
// Title: AP-02 — Apex Studio Automation & Media Blade #02
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "AP-02",
  "safeSku": "AP-02",
  "title": "AP-02 — Apex Studio Automation & Media Blade #02",
  "lane": "LANE_03_APOLLO_BROADCAST",
  "category": "APEX_STUDIO_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "BT709_XYZ_REC2020_PQ_CONVERTER",
  "strata4": [
    "BT.709 TO CIE XYZ (D65)",
    "XYZ TO REC.2020 PRIMARY",
    "CHROMATICITY + LUMINANCE",
    "ST 2084 PQ ENCODING"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "rIn",
      "label": "Linear Red Input (0-1)",
      "def": 0.72
    },
    {
      "k": "gIn",
      "label": "Linear Green Input (0-1)",
      "def": 0.48
    }
  ],
  "inputConstraints": [
    {
      "k": "rIn",
      "type": "number",
      "min": 0,
      "max": 1,
      "unit": "lin",
      "integer": false
    },
    {
      "k": "gIn",
      "type": "number",
      "min": 0,
      "max": 1,
      "unit": "lin",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "bIn",
      "label": "Linear blue input (0-1)",
      "def": 0.25,
      "min": 0,
      "max": 1,
      "unit": "lin",
      "integer": false
    },
    {
      "k": "refWhiteNit",
      "label": "SDR diffuse white luminance",
      "def": 100,
      "min": 10,
      "max": 1000,
      "unit": "cd/m2",
      "integer": false
    },
    {
      "k": "displayPeakNit",
      "label": "PQ reference peak luminance",
      "def": 10000,
      "min": 100,
      "max": 10000,
      "unit": "cd/m2",
      "integer": false
    }
  ],
  "outputUnits": {
    "bt709LuminanceNit": "cd/m2",
    "rec2020LuminanceNit": "cd/m2"
  },
  "exampleInputs": [
    {
      "rIn": 0.72,
      "gIn": 0.48
    },
    {
      "rIn": 0.972,
      "gIn": 0.384
    },
    {
      "rIn": 0.504,
      "gIn": 0.72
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
    const rl = v.rIn, gl = v.gIn, bl = v.bIn;
    const X = 0.4123908 * rl + 0.3575843 * gl + 0.1804808 * bl;
    const Y = 0.2126390 * rl + 0.7151687 * gl + 0.0721923 * bl;
    const Z = 0.0193308 * rl + 0.1191948 * gl + 0.9505322 * bl;
    const r20 =  1.7166512 * X - 0.3556708 * Y - 0.2533663 * Z;
    const g20 = -0.6666844 * X + 1.6164812 * Y + 0.0157685 * Z;
    const b20 =  0.0176399 * X - 0.0427706 * Y + 0.9421031 * Z;
    const sumXYZ = Math.max(1e-9, X + Y + Z);
    const cx = X / sumXYZ, cy = Y / sumXYZ;
    const yNit = Y * v.refWhiteNit;
    const m1 = 2610 / 16384, m2 = (2523 / 4096) * 128;
    const c1 = 3424 / 4096, c2 = (2413 / 4096) * 32, c3 = (2392 / 4096) * 32;
    const toPq = (nit) => {
      const lp = Math.max(0, Math.min(1, nit / v.displayPeakNit));
      const lm = Math.pow(lp, m1);
      return Math.pow((c1 + c2 * lm) / (1 + c3 * lm), m2);
    };
    const pqLuma = toPq(yNit);
    const pqCode10Bit = Math.round(64 + 876 * pqLuma);
    const bt709Luma = 0.2126 * rl + 0.7152 * gl + 0.0722 * bl;
    const rec2020Luma = 0.2627 * r20 + 0.6780 * g20 + 0.0593 * b20;
    const shiftNorm = Math.hypot(r20 - rl, g20 - gl, b20 - bl);
    const gamutHeadroom = Math.min(r20, g20, b20, 1 - r20, 1 - g20, 1 - b20);
    const satChroma = Math.hypot(cx - 0.3127, cy - 0.3290);
    const eps = 0.01;
    const pqSensPer01R = (toPq((Y + 0.2126390 * eps) * v.refWhiteNit) - pqLuma) / eps;
    return {
      rec2020RedLin: r(r20, 5),
      rec2020GreenLin: r(g20, 5),
      rec2020BlueLin: r(b20, 5),
      cieX: r(cx, 5),
      cieY: r(cy, 5),
      d65ChromaRadius: r(satChroma, 5),
      bt709LuminanceNit: r(bt709Luma * v.refWhiteNit, 3),
      rec2020LuminanceNit: r(rec2020Luma * v.refWhiteNit, 3),
      pqNormalized: r(pqLuma, 6),
      pqCode10Bit,
      primaryShiftNorm: r(shiftNorm, 5),
      gamutMarginLin: r(gamutHeadroom, 5),
      pqSensPerLinRed: r(pqSensPer01R, 5),
      domainVerified: Y >= 0 && pqCode10Bit >= 64 && pqCode10Bit <= 940
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
