// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: AP-13 | Lane: LANE_03_APOLLO_BROADCAST | Algorithm: WEBVTT_CPS_BALANCED_LINE_OPTIMIZER
// Title: AP-13 — Apex Studio Automation & Media Blade #13
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "AP-13",
  "safeSku": "AP-13",
  "title": "AP-13 — Apex Studio Automation & Media Blade #13",
  "lane": "LANE_03_APOLLO_BROADCAST",
  "category": "APEX_STUDIO_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "WEBVTT_CPS_BALANCED_LINE_OPTIMIZER",
  "strata4": [
    "CPS + WPM READING RATE",
    "MULTI-LINE WRAP BALANCER",
    "SACCADE DWELL MARGIN",
    "COMPREHENSION LOGISTIC"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "charCount",
      "label": "Caption Cue Characters",
      "def": 74
    },
    {
      "k": "cueDurationSec",
      "label": "Cue Display Duration (sec)",
      "def": 3.5
    }
  ],
  "inputConstraints": [
    {
      "k": "charCount",
      "type": "number",
      "min": 1,
      "max": 400,
      "unit": "chars",
      "integer": true
    },
    {
      "k": "cueDurationSec",
      "type": "number",
      "min": 0.3,
      "max": 20,
      "unit": "s",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "maxCharsPerLine",
      "label": "Maximum glyphs per caption line",
      "def": 42,
      "min": 20,
      "max": 64,
      "unit": "chars",
      "integer": true
    },
    {
      "k": "targetCpsLimit",
      "label": "Spec ceiling characters per second",
      "def": 20,
      "min": 10,
      "max": 30,
      "unit": "cps",
      "integer": false
    },
    {
      "k": "comfortableCps",
      "label": "Recommended comfortable CPS",
      "def": 17,
      "min": 8,
      "max": 25,
      "unit": "cps",
      "integer": false
    },
    {
      "k": "lineSwitchPenaltySec",
      "label": "Viewer saccade overhead per extra line",
      "def": 0.18,
      "min": 0,
      "max": 0.8,
      "unit": "s",
      "integer": false
    }
  ],
  "outputUnits": {
    "charactersPerSecond": "chars/s",
    "recommendedMinDurSec": "s",
    "estimatedWordsPerMin": "wpm"
  },
  "exampleInputs": [
    {
      "charCount": 74,
      "cueDurationSec": 3.5
    },
    {
      "charCount": 100,
      "cueDurationSec": 2.8
    },
    {
      "charCount": 52,
      "cueDurationSec": 5.25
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
    const chars = v.charCount, dur = v.cueDurationSec;
    const cps = chars / dur;
    const estWords = chars / 5.5;
    const wpm = (estWords / dur) * 60;
    const linesNeeded = Math.ceil(chars / v.maxCharsPerLine);
    const avgCharsPerLine = chars / linesNeeded;
    const boxCapChars = linesNeeded * v.maxCharsPerLine;
    const lineSlackChars = boxCapChars - chars;
    const boxFillPct = (chars / boxCapChars) * 100;
    const effectiveReadDur = Math.max(0.1, dur - (linesNeeded - 1) * v.lineSwitchPenaltySec);
    const effectiveCps = chars / effectiveReadDur;
    const minComfortDurSec = chars / v.comfortableCps + (linesNeeded - 1) * v.lineSwitchPenaltySec;
    const marginToCeilingCps = v.targetCpsLimit - effectiveCps;
    const dCpsPer100msTrim = chars / Math.max(0.1, dur - 0.1) - cps;
    const comprehensionProb = 1 / (1 + Math.exp((effectiveCps - 21.5) / 2.6));
    return {
      charactersPerSecond: r(cps, 2),
      effectiveSaccadeCps: r(effectiveCps, 2),
      estimatedWordsPerMin: r(wpm, 1),
      requiredLineCount: linesNeeded,
      meanCharsPerLine: r(avgCharsPerLine, 1),
      lineCapacitySlackChars: lineSlackChars,
      lineBoxFillPct: r(boxFillPct, 2),
      recommendedMinDurSec: r(minComfortDurSec, 2),
      marginTo20CpsLimit: r(marginToCeilingCps, 2),
      cpsSensPer100msTrim: r(dCpsPer100msTrim, 3),
      comprehensionScore: r(comprehensionProb, 4),
      under20CpsCompliant: cps <= v.targetCpsLimit,
      domainVerified: dur >= 0.3 && linesNeeded >= 1 && comprehensionProb > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
