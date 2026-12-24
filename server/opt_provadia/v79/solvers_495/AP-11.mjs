// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: AP-11 | Lane: LANE_03_APOLLO_BROADCAST | Algorithm: BROADCAST_KEYNOTE_PACING_CURVE
// Title: AP-11 — Apex Studio Automation & Media Blade #11
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "AP-11",
  "safeSku": "AP-11",
  "title": "AP-11 — Apex Studio Automation & Media Blade #11",
  "lane": "LANE_03_APOLLO_BROADCAST",
  "category": "APEX_STUDIO_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "BROADCAST_KEYNOTE_PACING_CURVE",
  "strata4": [
    "Q&A + TRANSITION RESERVE",
    "3-ACT PACING WEIGHTING",
    "SPEECH WPM + COGNITIVE LOAD",
    "SLIDE MARGIN SENSITIVITY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "slideCount",
      "label": "Deck Slide Count",
      "def": 18
    },
    {
      "k": "minutesAllocated",
      "label": "Presentation Minutes",
      "def": 24
    }
  ],
  "inputConstraints": [
    {
      "k": "slideCount",
      "type": "number",
      "min": 1,
      "max": 500,
      "unit": "slides",
      "integer": true
    },
    {
      "k": "minutesAllocated",
      "type": "number",
      "min": 1,
      "max": 480,
      "unit": "min",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "speakerWpm",
      "label": "Average broadcast speaking rate",
      "def": 135,
      "min": 70,
      "max": 220,
      "unit": "wpm",
      "integer": false
    },
    {
      "k": "transitionSec",
      "label": "Per-slide transition buffer",
      "def": 4,
      "min": 0.5,
      "max": 30,
      "unit": "s",
      "integer": false
    },
    {
      "k": "qaReservePct",
      "label": "Reserved Q&A / live bumper share",
      "def": 12,
      "min": 0,
      "max": 50,
      "unit": "%",
      "integer": false
    },
    {
      "k": "wordsPerBullet",
      "label": "Mean words per on-screen bullet",
      "def": 14,
      "min": 4,
      "max": 40,
      "unit": "words",
      "integer": false
    }
  ],
  "outputUnits": {
    "netSpeakingSec": "s",
    "netSecondsPerSlide": "s/slide",
    "qaReserveSec": "s"
  },
  "exampleInputs": [
    {
      "slideCount": 18,
      "minutesAllocated": 24
    },
    {
      "slideCount": 24,
      "minutesAllocated": 19.2
    },
    {
      "slideCount": 13,
      "minutesAllocated": 36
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
    const slides = v.slideCount, totalSec = v.minutesAllocated * 60;
    const qaSec = totalSec * (v.qaReservePct / 100);
    const transTotalSec = Math.max(0, slides - 1) * v.transitionSec;
    const rawTalkSec = totalSec - qaSec - transTotalSec;
    if (rawTalkSec <= 0) return { __invalid: 'transitions and Q&A reserve exceed allocated presentation minutes' };
    const avgSecPerSlide = rawTalkSec / slides;
    const grossSecPerSlide = totalSec / slides;
    let weightedSum = 0;
    for (let s = 0; s < slides; s++) {
      const frac = slides === 1 ? 0.5 : s / (slides - 1);
      weightedSum += 0.85 + 0.35 * Math.sin(Math.PI * frac);
    }
    const act1Sec = (rawTalkSec * 0.85) / weightedSum;
    const act2PeakSec = (rawTalkSec * 1.20) / weightedSum;
    const wordsTotal = (rawTalkSec / 60) * v.speakerWpm;
    const wordsPerSlide = wordsTotal / slides;
    const impliedBulletsPerSlide = wordsPerSlide / v.wordsPerBullet;
    const speechDutyPct = (rawTalkSec / totalSec) * 100;
    const dSecPerAddedSlide = rawTalkSec / (slides + 1) - avgSecPerSlide;
    const pacingEntropyLoad = Math.log1p(wordsPerSlide) * (slides / v.minutesAllocated);
    return {
      netSpeakingSec: r(rawTalkSec, 1),
      transitionOverheadSec: r(transTotalSec, 1),
      qaReserveSec: r(qaSec, 1),
      grossSecondsPerSlide: r(grossSecPerSlide, 2),
      netSecondsPerSlide: r(avgSecPerSlide, 2),
      openingSlideBudgetSec: r(act1Sec, 2),
      midActPeakBudgetSec: r(act2PeakSec, 2),
      totalScriptWords: Math.round(wordsTotal),
      wordsPerSlide: r(wordsPerSlide, 1),
      bulletsPerSlideCap: r(impliedBulletsPerSlide, 2),
      speechDutyCyclePct: r(speechDutyPct, 2),
      sensSecPerExtraSlide: r(dSecPerAddedSlide, 3),
      cognitivePaceIndex: r(pacingEntropyLoad, 3),
      domainVerified: rawTalkSec > 0 && wordsTotal > 0 && avgSecPerSlide > 1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
