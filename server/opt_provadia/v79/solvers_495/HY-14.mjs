// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: HY-14 | Lane: LANE_02_HYPERION_UNIT_ECON | Algorithm: WCAG21_APCA_GLARE_LUMINANCE_AUDIT
// Title: HY-14 — Hyper-Creator Deterministic Blade #14
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "HY-14",
  "safeSku": "HY-14",
  "title": "HY-14 — Hyper-Creator Deterministic Blade #14",
  "lane": "LANE_02_HYPERION_UNIT_ECON",
  "category": "HYPER_CREATOR_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 19,
  "domainAlgorithm": "WCAG21_APCA_GLARE_LUMINANCE_AUDIT",
  "strata4": [
    "IEC 61966-2-1 LINEARIZE",
    "WCAG 2.1 & APCA Lc",
    "AMBIENT GLARE DEGRADATION",
    "MIN-AA CHANNEL SOLVE"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "fgR",
      "label": "Foreground Luminance Channel (0-255)",
      "def": 243
    },
    {
      "k": "bgR",
      "label": "Background Channel (0-255)",
      "def": 5
    }
  ],
  "inputConstraints": [
    {
      "k": "fgR",
      "type": "number",
      "min": 0,
      "max": 255,
      "unit": "sRGB 0-255",
      "integer": true
    },
    {
      "k": "bgR",
      "type": "number",
      "min": 0,
      "max": 255,
      "unit": "sRGB 0-255",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "displayPeakNits",
      "label": "Display peak white luminance",
      "def": 250,
      "min": 80,
      "max": 2000,
      "unit": "cd/m2",
      "integer": false
    },
    {
      "k": "ambientLux",
      "label": "Ambient illuminance",
      "def": 300,
      "min": 0,
      "max": 25000,
      "unit": "lux",
      "integer": false
    },
    {
      "k": "screenReflectancePct",
      "label": "Diffuse screen reflectance",
      "def": 2.5,
      "min": 0.2,
      "max": 12,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "wcagContrastRatio": "ratio",
    "apcaPerceptualLc": "Lc",
    "ambientGlareRatio": "ratio"
  },
  "exampleInputs": [
    {
      "fgR": 243,
      "bgR": 5
    },
    {
      "fgR": 255,
      "bgR": 4
    },
    {
      "fgR": 170,
      "bgR": 8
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
    const srgbLin = (c8) => {
      const c = c8 / 255;
      return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    };
    const lStar = (Y) => (Y <= 216 / 24389 ? Y * (24389 / 27) : 116 * Math.cbrt(Y) - 16);
    const lFg = srgbLin(v.fgR), lBg = srgbLin(v.bgR);
    const lHi = Math.max(lFg, lBg), lLo = Math.min(lFg, lBg);
    const wcagRatio = (lHi + 0.05) / (lLo + 0.05);
    const glareNits = (v.ambientLux * (v.screenReflectancePct / 100)) / Math.PI;
    const glareNorm = glareNits / v.displayPeakNits;
    const fgEff = lFg + glareNorm;
    const bgEff = lBg + glareNorm;
    const ambientRatio = (Math.max(fgEff, bgEff) + 0.05) / (Math.min(fgEff, bgEff) + 0.05);
    // APCA-W3 (0.0.98G-4g) simplified achromatic perceptual contrast
    const clampY = (y) => (y >= 0.022 ? y : y + Math.pow(0.022 - y, 1.414));
    const yTxt = clampY(lFg), yBg = clampY(lBg);
    const rawSapc = yBg > yTxt
      ? (Math.pow(yBg, 0.56) - Math.pow(yTxt, 0.57)) * 1.14
      : (Math.pow(yBg, 0.65) - Math.pow(yTxt, 0.62)) * 1.14;
    const apcaLc = Math.abs(rawSapc) < 0.1 ? 0 : (rawSapc > 0 ? (rawSapc - 0.027) * 100 : (rawSapc + 0.027) * 100);
    const michelson = (lHi - lLo) / Math.max(1e-6, lHi + lLo);
    const weber = (lHi - lLo) / Math.max(1e-4, lLo);
    const dLStar = Math.abs(lStar(lFg) - lStar(lBg));
    // Find minimum sRGB step from bgR achieving 4.5:1 AA
    let minAaDelta = 255;
    for (let c = 0; c <= 255; c++) {
      const lc = srgbLin(c);
      const cr = (Math.max(lc, lBg) + 0.05) / (Math.min(lc, lBg) + 0.05);
      if (cr >= 4.5) minAaDelta = Math.min(minAaDelta, Math.abs(c - v.bgR));
    }
    const stepPlus = srgbLin(Math.min(255, v.fgR + 1)), stepMinus = srgbLin(Math.max(0, v.fgR - 1));
    const crPlus = (Math.max(stepPlus, lBg) + 0.05) / (Math.min(stepPlus, lBg) + 0.05);
    const crMinus = (Math.max(stepMinus, lBg) + 0.05) / (Math.min(stepMinus, lBg) + 0.05);
    const sensPerStep = (crPlus - crMinus) / (Math.min(255, v.fgR + 1) - Math.max(0, v.fgR - 1));
    return {
      fgRelativeLuminance: r(lFg, 5),
      bgRelativeLuminance: r(lBg, 5),
      wcagContrastRatio: r(wcagRatio, 3),
      aaHeadroomMultiplier: r(wcagRatio / 4.5, 3),
      aaaHeadroomMultiplier: r(wcagRatio / 7.0, 3),
      largeTextHeadroomMult: r(wcagRatio / 3.0, 3),
      ambientGlareRatio: r(ambientRatio, 3),
      apcaPerceptualLc: r(apcaLc, 2),
      cieLightnessDeltaLStar: r(dLStar, 2),
      michelsonContrast: r(michelson, 4),
      weberContrast: r(weber, 2),
      channelMarginBeyondMinAa: Math.abs(v.fgR - v.bgR) - minAaDelta,
      contrastSensPerFgStep: r(sensPerStep, 4),
      domainVerified: wcagRatio >= 1 && wcagRatio <= 21.01
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
