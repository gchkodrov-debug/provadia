// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-559 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: ACOUSTIC_TREATMENT_PANEL_BUDGET_559
// Title: Software #559 — PROVADIA OneJobKitsAcoustic RT60 Verifier v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-559",
  "safeSku": "OJK-INST-559",
  "title": "Software #559 — PROVADIA OneJobKitsAcoustic RT60 Verifier v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 69,
  "domainAlgorithm": "ACOUSTIC_TREATMENT_PANEL_BUDGET_559",
  "strata4": [
    "CURRENT VS TARGET SABINS",
    "PANEL & BASS-TRAP TAKEOFF",
    "POST-TREATMENT RT60 AUDIT",
    "OJK-559 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "volM3",
      "label": "Studio Volume (m3)",
      "def": 452
    },
    {
      "k": "alpha",
      "label": "Mean Absorption",
      "def": 0.32
    }
  ],
  "inputConstraints": [
    {
      "k": "volM3",
      "type": "number",
      "min": 10,
      "max": 50000,
      "unit": "m3",
      "integer": false
    },
    {
      "k": "alpha",
      "type": "number",
      "min": 0.02,
      "max": 0.98,
      "unit": "sabins/m2",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "targetRt60Sec",
      "label": "Target studio RT60",
      "def": 0.21,
      "min": 0.1,
      "max": 2,
      "unit": "s",
      "integer": false
    },
    {
      "k": "panelAlpha",
      "label": "Broadband panel absorption",
      "def": 0.88,
      "min": 0.3,
      "max": 0.99,
      "unit": "NRC",
      "integer": false
    },
    {
      "k": "panelAreaM2",
      "label": "Panel face area",
      "def": 0.72,
      "min": 0.2,
      "max": 2.4,
      "unit": "m2",
      "integer": false
    },
    {
      "k": "panelUsd",
      "label": "Unit panel cost",
      "def": 68,
      "min": 15,
      "max": 350,
      "unit": "$/panel",
      "integer": false
    },
    {
      "k": "bassTrapUsd",
      "label": "Corner bass trap cost",
      "def": 145,
      "min": 40,
      "max": 600,
      "unit": "$/unit",
      "integer": false
    }
  ],
  "outputUnits": {
    "currentRt60Sec": "s",
    "postTreatmentRt60Sec": "s",
    "panelCoverageAreaM2": "m2",
    "totalInstalledBudgetUsd": "USD"
  },
  "exampleInputs": [
    {
      "volM3": 452,
      "alpha": 0.32
    },
    {
      "volM3": 610.2,
      "alpha": 0.256
    },
    {
      "volM3": 316.4,
      "alpha": 0.48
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
    const plan = (V, a) => {
      const S = 6 * Math.pow(V, 2 / 3);
      const curA = -S * Math.log(Math.max(1e-4, 1 - a));
      const curRt60 = (0.161 * V) / curA;
      const reqA = (0.161 * V) / v.targetRt60Sec;
      const shortfallSabins = reqA - curA;
      const effDeltaAlpha = Math.max(0.08, v.panelAlpha - a);
      const panelTreatM2 = Math.max(0, shortfallSabins / effDeltaAlpha);
      const panelCount = Math.ceil(panelTreatM2 / v.panelAreaM2);
      const wallCovPct = ((panelCount * v.panelAreaM2) / S) * 100;
      const cornerTraps = Math.max(4, Math.round(4 * Math.cbrt(V) / 1.8));
      const installedA = curA + panelCount * v.panelAreaM2 * effDeltaAlpha;
      const postRt60 = (0.161 * V) / installedA;
      const matCostUsd = panelCount * v.panelUsd + cornerTraps * v.bassTrapUsd;
      const mountHardwareUsd = panelCount * 11.5 + panelTreatM2 * 4.2;
      const totalUsd = matCostUsd + mountHardwareUsd;
      const costPerTenthSecUsd = totalUsd / Math.max(0.01, (curRt60 - postRt60) * 10);
      return { S, curRt60, curA, reqA, shortfallSabins, panelTreatM2, panelCount, wallCovPct, cornerTraps, postRt60, matCostUsd, totalUsd, costPerTenthSecUsd };
    };
    const t0 = plan(v.volM3, v.alpha);
    const tA = plan(v.volM3, Math.min(0.95, v.alpha + 0.02));
    const dUsdPerAlpha = (tA.totalUsd - t0.totalUsd) / 0.02;
    return {
      currentRt60Sec: r(t0.curRt60, 4),
      currentSabinsM2: r(t0.curA, 2),
      requiredSabinsM2: r(t0.reqA, 2),
      sabinsShortfallM2: r(t0.shortfallSabins, 2),
      panelCoverageAreaM2: r(t0.panelTreatM2, 2),
      broadbandPanelCount: t0.panelCount,
      surfaceCoveragePct: r(t0.wallCovPct, 2),
      cornerBassTrapCount: t0.cornerTraps,
      postTreatmentRt60Sec: r(t0.postRt60, 4),
      materialBudgetUsd: r(t0.matCostUsd, 0),
      totalInstalledBudgetUsd: r(t0.totalUsd, 0),
      costPer100msReductionUsd: r(t0.costPerTenthSecUsd, 0),
      dBudgetUsdPerAlpha: r(dUsdPerAlpha, 0),
      domainVerified: t0.postRt60 < t0.curRt60 && t0.totalUsd > 0 && t0.panelCount > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
