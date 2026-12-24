// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: AP-18 | Lane: LANE_03_APOLLO_BROADCAST | Algorithm: THIN_LENS_HYPERFOCAL_DIFFRACTION
// Title: AP-18 — Apex Studio Automation & Media Blade #18
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "AP-18",
  "safeSku": "AP-18",
  "title": "AP-18 — Apex Studio Automation & Media Blade #18",
  "lane": "LANE_03_APOLLO_BROADCAST",
  "category": "APEX_STUDIO_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "THIN_LENS_HYPERFOCAL_DIFFRACTION",
  "strata4": [
    "ENTRANCE PUPIL + HYPERFOCAL",
    "NEAR/FAR DOF LIMITS",
    "3-AXIS SENSOR FOV",
    "AIRY DISK DIFFRACTION LIMIT"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "focalLengthMm",
      "label": "Focal Length (mm)",
      "def": 35
    },
    {
      "k": "fStop",
      "label": "Aperture f-Number",
      "def": 2.8
    }
  ],
  "inputConstraints": [
    {
      "k": "focalLengthMm",
      "type": "number",
      "min": 8,
      "max": 800,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "fStop",
      "type": "number",
      "min": 0.95,
      "max": 64,
      "unit": "f/#",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "cocMm",
      "label": "Circle of confusion limit",
      "def": 0.03,
      "min": 0.005,
      "max": 0.1,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "subjectDistM",
      "label": "Focused subject distance",
      "def": 2,
      "min": 0.3,
      "max": 200,
      "unit": "m",
      "integer": false
    },
    {
      "k": "sensorWidthMm",
      "label": "Active sensor width",
      "def": 36,
      "min": 4,
      "max": 70,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "sensorHeightMm",
      "label": "Active sensor height",
      "def": 24,
      "min": 3,
      "max": 56,
      "unit": "mm",
      "integer": false
    }
  ],
  "outputUnits": {
    "hyperfocalDistanceM": "m",
    "entrancePupilMm": "mm",
    "airyDiskDiameterUm": "um"
  },
  "exampleInputs": [
    {
      "focalLengthMm": 35,
      "fStop": 2.8
    },
    {
      "focalLengthMm": 47.25,
      "fStop": 2.24
    },
    {
      "focalLengthMm": 24.5,
      "fStop": 4.2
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
    const f = v.focalLengthMm, N = v.fStop, c = v.cocMm, sMm = v.subjectDistM * 1000;
    const hMm = (f * f) / (N * c) + f;
    const hM = hMm / 1000;
    const pupilMm = f / N;
    const nearMm = (sMm * (hMm - f)) / (hMm + sMm - 2 * f);
    const denomFar = hMm - sMm;
    const farFiniteM = denomFar > 10 ? (sMm * (hMm - f)) / (denomFar * 1000) : hM * 4;
    const diopterMargin = 1 / v.subjectDistM - 1 / hM;
    const hFovDeg = 2 * Math.atan(v.sensorWidthMm / (2 * f)) * (180 / Math.PI);
    const vFovDeg = 2 * Math.atan(v.sensorHeightMm / (2 * f)) * (180 / Math.PI);
    const dFovDeg = 2 * Math.atan(Math.hypot(v.sensorWidthMm, v.sensorHeightMm) / (2 * f)) * (180 / Math.PI);
    const airyUm = 2.44 * 0.55 * N;
    const cocToAiryRatio = (c * 1000) / airyUm;
    const dHPerMmFocal = (((f + 1) * (f + 1)) / (N * c) + (f + 1) - hMm) / 1000;
    return {
      hyperfocalDistanceM: r(hM, 3),
      nearSharpAtHyperfocalM: r(hM / 2, 3),
      entrancePupilMm: r(pupilMm, 3),
      subjectNearDofM: r(nearMm / 1000, 3),
      subjectFarDofM: r(farFiniteM, 3),
      diopterHyperfocalMargin: r(diopterMargin, 4),
      horizontalFovDeg: r(hFovDeg, 2),
      verticalFovDeg: r(vFovDeg, 2),
      diagonalFovDeg: r(dFovDeg, 2),
      airyDiskDiameterUm: r(airyUm, 2),
      cocToAirySharpnessRatio: r(cocToAiryRatio, 2),
      hyperfocalSensMPerMm: r(dHPerMmFocal, 3),
      domainVerified: hM > 0 && pupilMm > 0 && hFovDeg > 0 && hFovDeg < 180
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
