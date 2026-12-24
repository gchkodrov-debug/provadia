// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: AP-20 | Lane: LANE_03_APOLLO_BROADCAST | Algorithm: BROADCAST_BLACKLEVEL_FREEZE_QC_GATE
// Title: AP-20 — Apex Studio Automation & Media Blade #20
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "AP-20",
  "safeSku": "AP-20",
  "title": "AP-20 — Apex Studio Automation & Media Blade #20",
  "lane": "LANE_03_APOLLO_BROADCAST",
  "category": "APEX_STUDIO_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "BROADCAST_BLACKLEVEL_FREEZE_QC_GATE",
  "strata4": [
    "SRGB TO LINEAR LUMINANCE",
    "LEGAL 10-BIT RANGE MAP",
    "FREEZE-FRAME DEFECT RATE",
    "CONTINUITY RELIABILITY SCORE"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "measuredMinRgb",
      "label": "Measured Border RGB Max",
      "def": 5
    },
    {
      "k": "freezeFrames",
      "label": "Detected Freeze Frames",
      "def": 0
    }
  ],
  "inputConstraints": [
    {
      "k": "measuredMinRgb",
      "type": "number",
      "min": 0,
      "max": 255,
      "unit": "code8",
      "integer": false
    },
    {
      "k": "freezeFrames",
      "type": "number",
      "min": 0,
      "max": 50000,
      "unit": "frames",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "maxBlackCeilingRgb",
      "label": "Maximum legal obsidian border RGB",
      "def": 8,
      "min": 1,
      "max": 32,
      "unit": "code8",
      "integer": false
    },
    {
      "k": "programTotalFrames",
      "label": "Total frames scanned",
      "def": 24000,
      "min": 100,
      "max": 500000,
      "unit": "frames",
      "integer": true
    },
    {
      "k": "fps",
      "label": "Program frame rate",
      "def": 24,
      "min": 12,
      "max": 120,
      "unit": "fps",
      "integer": false
    }
  ],
  "outputUnits": {
    "freezeDurationSec": "s",
    "freezeDefectRatePpm": "ppm",
    "streamContinuityDb": "dB"
  },
  "exampleInputs": [
    {
      "measuredMinRgb": 5,
      "freezeFrames": 0
    },
    {
      "measuredMinRgb": 6.75,
      "freezeFrames": 1
    },
    {
      "measuredMinRgb": 3.5,
      "freezeFrames": 2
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
    const rgb8 = v.measuredMinRgb, freezes = v.freezeFrames;
    const srgbNorm = rgb8 / 255;
    const linearLuma = srgbNorm <= 0.04045 ? srgbNorm / 12.92 : Math.pow((srgbNorm + 0.055) / 1.055, 2.4);
    const legal10BitCode = 64 + (rgb8 / 255) * (940 - 64);
    const ceilingMarginRgb = v.maxBlackCeilingRgb - rgb8;
    const ceilingNorm = v.maxBlackCeilingRgb / 255;
    const ceilingLin = ceilingNorm <= 0.04045 ? ceilingNorm / 12.92 : Math.pow((ceilingNorm + 0.055) / 1.055, 2.4);
    const ceilingHeadroomPct = ((v.maxBlackCeilingRgb - rgb8) / v.maxBlackCeilingRgb) * 100;
    const contrastVsWhite = (1.0 + 0.05) / (linearLuma + 0.05);
    const freezeSec = freezes / v.fps;
    const freezeRatePpm = (freezes / v.programTotalFrames) * 1e6;
    const cleanFrameRatio = 1 - freezes / v.programTotalFrames;
    const continuityDb = -10 * Math.log10(Math.max(1e-7, (freezes + 0.1) / v.programTotalFrames));
    const qcCompositePenalty = Math.max(0, -ceilingMarginRgb) * 12 + freezeRatePpm * 0.15 + Math.abs(rgb8 - 5) * 0.4;
    const linToCeilingRatio = linearLuma / Math.max(1e-9, ceilingLin);
    return {
      linearBorderLuminance: r(linearLuma, 6),
      legal10BitBlackCode: r(legal10BitCode, 2),
      obsidianCeilingMarginRgb: r(ceilingMarginRgb, 2),
      ceilingHeadroomPct: r(ceilingHeadroomPct, 2),
      lumaToCeilingRatio: r(linToCeilingRatio, 4),
      contrastRatioToWhite: r(contrastVsWhite, 3),
      freezeDurationSec: r(freezeSec, 3),
      freezeDefectRatePpm: r(freezeRatePpm, 2),
      cleanContinuityPct: r(cleanFrameRatio * 100, 4),
      streamContinuityDb: r(continuityDb, 2),
      qcPenaltyIndex: r(qcCompositePenalty, 3),
      domainVerified: legal10BitCode >= 64 && legal10BitCode <= 940 && cleanFrameRatio >= 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
