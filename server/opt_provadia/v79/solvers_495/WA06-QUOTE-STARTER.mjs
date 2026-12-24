// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: WA06-QUOTE-STARTER | Lane: LANE_28_AI_AST_FOUNDRY | Algorithm: WA06_STARTER_WORKFLOW_PAYBACK_ROI
// Title: WA06 Custom Software Factory — Scoped Single-Workflow Build Package
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "WA06-QUOTE-STARTER",
  "safeSku": "WA06-QUOTE-STARTER",
  "title": "WA06 Custom Software Factory — Scoped Single-Workflow Build Package",
  "lane": "LANE_28_AI_AST_FOUNDRY",
  "category": "WA06_CUSTOM_QUOTE",
  "track": "NON_WEB3",
  "priceUsd": 999,
  "domainAlgorithm": "WA06_STARTER_WORKFLOW_PAYBACK_ROI",
  "strata4": [
    "WORKFLOW STEP SIZING",
    "SPRINT CAPACITY CHECK",
    "BIGINT FIXED BID",
    "ROI PAYBACK SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "modulesCount",
      "label": "Workflow Steps",
      "def": 10
    },
    {
      "k": "sprints",
      "label": "Sprints",
      "def": 2
    }
  ],
  "inputConstraints": [
    {
      "k": "modulesCount",
      "type": "number",
      "min": 1,
      "max": 100,
      "unit": "workflow steps",
      "integer": true
    },
    {
      "k": "sprints",
      "type": "number",
      "min": 1,
      "max": 26,
      "unit": "sprints",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "hoursPerStep",
      "label": "Build hours per workflow step",
      "def": 6,
      "min": 1,
      "max": 40,
      "unit": "hrs",
      "integer": false
    },
    {
      "k": "stepPriceUsd",
      "label": "Starter unit price",
      "def": 99.9,
      "min": 25,
      "max": 500,
      "unit": "USD/step",
      "integer": false
    },
    {
      "k": "savedHrsPerStepWk",
      "label": "Manual labor saved per step",
      "def": 0.45,
      "min": 0.05,
      "max": 8,
      "unit": "hrs/wk",
      "integer": false
    },
    {
      "k": "operatorUsdHr",
      "label": "Operator hourly cost",
      "def": 65,
      "min": 15,
      "max": 250,
      "unit": "USD/hr",
      "integer": false
    },
    {
      "k": "coinDiscountPct",
      "label": "Coin discount %",
      "def": 10,
      "min": 0,
      "max": 25,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "totalBuildHours": "hrs",
    "sprintCapacityUtilPct": "%",
    "studioQuoteUsd": "USD",
    "provadiaCoinQuoteUsd": "USD",
    "annualLaborSavingsUsd": "USD/yr",
    "paybackPeriodWeeks": "weeks"
  },
  "exampleInputs": [
    {
      "modulesCount": 10,
      "sprints": 2
    },
    {
      "modulesCount": 14,
      "sprints": 3
    },
    {
      "modulesCount": 7,
      "sprints": 3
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
    const steps = v.modulesCount, sp = v.sprints;
    const buildHrs = steps * v.hoursPerStep + Math.sqrt(steps) * 3.5;
    const stepsPerSprint = steps / sp;
    const sprintLoadPct = (buildHrs / (sp * 56)) * 100;
    const baseCents = BigInt(steps) * BigInt(Math.round(v.stepPriceUsd * 100));
    const qaCents = BigInt(Math.round(Math.sqrt(steps) * 4500));
    const quoteCents = baseCents + qaCents;
    const coinCents = (quoteCents * BigInt(Math.round((100 - v.coinDiscountPct) * 100))) / 10000n;
    const weeklyHrsSaved = steps * v.savedHrsPerStepWk * (1 / (1 + 0.015 * steps));
    const annualSavingsUsd = weeklyHrsSaved * 52 * v.operatorUsdHr;
    const quoteUsd = Number(quoteCents) / 100;
    const paybackWeeks = quoteUsd / Math.max(1, weeklyHrsSaved * v.operatorUsdHr);
    const yr1RoiMultiple = (annualSavingsUsd - quoteUsd) / quoteUsd;
    const toUsd = (b) => +(Number(b) / 100).toFixed(2);
    return {
      totalBuildHours: r(buildHrs, 2),
      stepsPerSprint: r(stepsPerSprint, 3),
      sprintCapacityUtilPct: r(sprintLoadPct, 2),
      studioQuoteUsd: toUsd(quoteCents),
      provadiaCoinQuoteUsd: toUsd(coinCents),
      weeklyManualHoursSaved: r(weeklyHrsSaved, 3),
      annualLaborSavingsUsd: r(annualSavingsUsd, 2),
      paybackPeriodWeeks: r(paybackWeeks, 2),
      firstYearNetRoiMultiple: r(yr1RoiMultiple, 3),
      domainVerified: buildHrs > 0 && quoteCents > 0n && annualSavingsUsd > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
