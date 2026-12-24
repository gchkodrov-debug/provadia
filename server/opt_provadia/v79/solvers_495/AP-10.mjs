// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: AP-10 | Lane: LANE_03_APOLLO_BROADCAST | Algorithm: SIDECHAIN_RC_DUCKER_STI_SIMULATOR
// Title: AP-10 — Apex Studio Automation & Media Blade #10
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "AP-10",
  "safeSku": "AP-10",
  "title": "AP-10 — Apex Studio Automation & Media Blade #10",
  "lane": "LANE_03_APOLLO_BROADCAST",
  "category": "APEX_STUDIO_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "SIDECHAIN_RC_DUCKER_STI_SIMULATOR",
  "strata4": [
    "SPEECH-TO-MUSIC GAP",
    "RC ENVELOPE SIMULATION",
    "IEC 60268-16 STI PROXY",
    "POWER-SUMMED MIX LEVEL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "dialogueDb",
      "label": "Dialogue RMS (dB)",
      "def": -18
    },
    {
      "k": "musicDb",
      "label": "Music Bed RMS (dB)",
      "def": -14
    }
  ],
  "inputConstraints": [
    {
      "k": "dialogueDb",
      "type": "number",
      "min": -60,
      "max": 0,
      "unit": "dBFS",
      "integer": false
    },
    {
      "k": "musicDb",
      "type": "number",
      "min": -60,
      "max": 0,
      "unit": "dBFS",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "targetSnrDb",
      "label": "Target dialogue-to-music SNR",
      "def": 12,
      "min": 3,
      "max": 30,
      "unit": "dB",
      "integer": false
    },
    {
      "k": "duckRatio",
      "label": "Proportional sidechain ducking slope",
      "def": 0.85,
      "min": 0.2,
      "max": 1,
      "unit": "gain",
      "integer": false
    },
    {
      "k": "attackMs",
      "label": "Sidechain attack constant",
      "def": 15,
      "min": 1,
      "max": 120,
      "unit": "ms",
      "integer": false
    },
    {
      "k": "releaseMs",
      "label": "Sidechain release constant",
      "def": 320,
      "min": 40,
      "max": 1500,
      "unit": "ms",
      "integer": false
    },
    {
      "k": "burstDurationMs",
      "label": "Simulated dialogue burst duration",
      "def": 450,
      "min": 50,
      "max": 2000,
      "unit": "ms",
      "integer": false
    }
  ],
  "outputUnits": {
    "targetMusicDuckDb": "dB",
    "resultingSnrDb": "dB",
    "duckedMixDb": "dBFS"
  },
  "exampleInputs": [
    {
      "dialogueDb": -18,
      "musicDb": -14
    },
    {
      "dialogueDb": -24.3,
      "musicDb": -11.2
    },
    {
      "dialogueDb": -12.6,
      "musicDb": -21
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
    const dlg = v.dialogueDb, mus = v.musicDb;
    const naturalSnrDb = dlg - mus;
    const deficitDb = Math.max(0, (mus + v.targetSnrDb) - dlg);
    const targetDuckDb = deficitDb * v.duckRatio;
    const aCoef = Math.exp(-1 / v.attackMs);
    const rCoef = Math.exp(-1 / v.releaseMs);
    let envDb = 0, grSum = 0, grMax = 0, msSettleAttack = 0, msSettleRelease = 0;
    const totalMs = Math.round(v.burstDurationMs + v.releaseMs * 5);
    for (let t = 0; t < totalMs; t++) {
      const goal = t < v.burstDurationMs ? targetDuckDb : 0;
      const coef = goal > envDb ? aCoef : rCoef;
      envDb = coef * envDb + (1 - coef) * goal;
      grSum += envDb;
      if (envDb > grMax) grMax = envDb;
      if (t < v.burstDurationMs && msSettleAttack === 0 && targetDuckDb > 0.5 && (targetDuckDb - envDb) <= 0.5) msSettleAttack = t + 1;
      if (t >= v.burstDurationMs && msSettleRelease === 0 && targetDuckDb > 0.5 && envDb <= 0.5) msSettleRelease = t - v.burstDurationMs + 1;
    }
    const meanCycleDuckDb = grSum / totalMs;
    const duckedMusicDb = mus - grMax;
    const resultingSnrDb = dlg - duckedMusicDb;
    const stiFromSnr = (snr) => Math.max(0, Math.min(1, 1 / (1 + Math.exp(-(snr + 1) / 6.5))));
    const stiBefore = stiFromSnr(naturalSnrDb);
    const stiAfter = stiFromSnr(resultingSnrDb);
    const combinedMixDb = 10 * Math.log10(Math.pow(10, dlg / 10) + Math.pow(10, duckedMusicDb / 10));
    const unDuckedMixDb = 10 * Math.log10(Math.pow(10, dlg / 10) + Math.pow(10, mus / 10));
    const mixLoudnessDeltaDb = combinedMixDb - unDuckedMixDb;
    return {
      unassistedSnrDb: r(naturalSnrDb, 2),
      targetMusicDuckDb: r(targetDuckDb, 3),
      peakSimulatedDuckDb: r(grMax, 3),
      cycleMeanDuckDb: r(meanCycleDuckDb, 3),
      duckedMusicRmsDb: r(duckedMusicDb, 2),
      resultingSnrDb: r(resultingSnrDb, 2),
      stiBeforeDuck: r(stiBefore, 4),
      stiAfterDuck: r(stiAfter, 4),
      unDuckedMixDb: r(unDuckedMixDb, 2),
      duckedMixDb: r(combinedMixDb, 2),
      mixLevelDeltaDb: r(mixLoudnessDeltaDb, 3),
      attackWithinHalfDbMs: msSettleAttack,
      releaseWithinHalfDbMs: msSettleRelease,
      domainVerified: resultingSnrDb >= naturalSnrDb && stiAfter >= stiBefore && msSettleRelease > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
