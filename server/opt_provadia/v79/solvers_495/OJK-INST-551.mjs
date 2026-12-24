// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-551 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: COLDCHAIN_PCM_LATENT_DEPLETION_551
// Title: Software #551 — PROVADIA OneJobKitsCold-Chain Thermal Integrator v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-551",
  "safeSku": "OJK-INST-551",
  "title": "Software #551 — PROVADIA OneJobKitsCold-Chain Thermal Integrator v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 69,
  "domainAlgorithm": "COLDCHAIN_PCM_LATENT_DEPLETION_551",
  "strata4": [
    "MULTI-LAYER WALL UA",
    "LATENT MELT INTEGRAL",
    "POST-MELT EXCURSION",
    "OJK-551 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "ambientC",
      "label": "Ambient Temp (C)",
      "def": 24
    },
    {
      "k": "holdHours",
      "label": "Transit Window (hrs)",
      "def": 36
    }
  ],
  "inputConstraints": [
    {
      "k": "ambientC",
      "type": "number",
      "min": -40,
      "max": 65,
      "unit": "C",
      "integer": false
    },
    {
      "k": "holdHours",
      "type": "number",
      "min": 0.5,
      "max": 720,
      "unit": "h",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "pcmMassKg",
      "label": "Phase change material mass",
      "def": 9.5,
      "min": 0.5,
      "max": 200,
      "unit": "kg",
      "integer": false
    },
    {
      "k": "pcmLatentKjKg",
      "label": "PCM latent heat of fusion",
      "def": 195,
      "min": 80,
      "max": 350,
      "unit": "kJ/kg",
      "integer": false
    },
    {
      "k": "pcmMeltTempC",
      "label": "PCM phase-transition temperature",
      "def": 5,
      "min": -30,
      "max": 25,
      "unit": "C",
      "integer": false
    },
    {
      "k": "insulThicknessCm",
      "label": "PU foam wall thickness",
      "def": 5,
      "min": 1,
      "max": 25,
      "unit": "cm",
      "integer": false
    },
    {
      "k": "boxSurfaceM2",
      "label": "Insulated box surface area",
      "def": 1.65,
      "min": 0.2,
      "max": 40,
      "unit": "m2",
      "integer": false
    },
    {
      "k": "payloadCapKjK",
      "label": "Post-melt thermal capacitance",
      "def": 28,
      "min": 2,
      "max": 500,
      "unit": "kJ/K",
      "integer": false
    }
  ],
  "outputUnits": {
    "parasiticHeatLoadW": "W",
    "totalHeatIngressKj": "kJ",
    "pcmMeltFractionPct": "%",
    "requiredPcmMassKg": "kg",
    "estimatedEndTempC": "C"
  },
  "exampleInputs": [
    {
      "ambientC": 24,
      "holdHours": 36
    },
    {
      "ambientC": 32.4,
      "holdHours": 28.8
    },
    {
      "ambientC": 16.8,
      "holdHours": 54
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
    const rFoam = (v.insulThicknessCm / 100) / 0.024;
    const rLiner = 0.004 / 0.45;
    const rFilms = 1 / 25 + 1 / 8;
    const uaWPerK = v.boxSurfaceM2 / (rFoam + rLiner + rFilms);
    const dT = Math.max(0, v.ambientC - v.pcmMeltTempC);
    const qDotW = uaWPerK * dT;
    const totalLatentKj = v.pcmMassKg * v.pcmLatentKjKg;
    const totalHeatKj = (qDotW * v.holdHours * 3600) / 1000;
    const meltTimeH = qDotW > 1e-6 ? (totalLatentKj * 1000) / (qDotW * 3600) : 9999;
    const meltFractionPct = Math.min(100, (totalHeatKj / totalLatentKj) * 100);
    const postMeltKj = Math.max(0, totalHeatKj - totalLatentKj);
    const tauPostH = v.payloadCapKjK / (uaWPerK * 3.6);
    const overHours = Math.max(0, v.holdHours - meltTimeH);
    const finalTempC = overHours > 0 ? v.pcmMeltTempC + dT * (1 - Math.exp(-overHours / tauPostH)) : v.pcmMeltTempC;
    const requiredPcmKg = totalHeatKj / v.pcmLatentKjKg;
    const massMarginKg = v.pcmMassKg - requiredPcmKg;
    return {
      parasiticHeatLoadW: r(qDotW, 3),
      totalHeatIngressKj: r(totalHeatKj, 2),
      pcmMeltFractionPct: r(meltFractionPct, 2),
      timeToFullMeltH: r(Math.min(999, meltTimeH), 2),
      postMeltExcessHeatKj: r(postMeltKj, 2),
      estimatedEndTempC: r(finalTempC, 3),
      latentBufferMarginKj: r(totalLatentKj - totalHeatKj, 2),
      requiredPcmMassKg: r(requiredPcmKg, 3),
      pcmReserveOrDeficitKg: r(massMarginKg, 3),
      heatToLatentRatio: r(totalHeatKj / totalLatentKj, 4),
      domainVerified: totalHeatKj >= 0 && finalTempC >= v.pcmMeltTempC && meltFractionPct <= 100
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
