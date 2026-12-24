// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-528 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: CLEANROOM_HEPA_BANK_BLOWER_528
// Title: Software #528 — PROVADIA OneJobKitsCleanroom ISO-14644 Calculator v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-528",
  "safeSku": "OJK-INST-528",
  "title": "Software #528 — PROVADIA OneJobKitsCleanroom ISO-14644 Calculator v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 89,
  "domainAlgorithm": "CLEANROOM_HEPA_BANK_BLOWER_528",
  "strata4": [
    "AIRFLOW UNIT CONVERSION",
    "HEPA FACE AREA & COUNT",
    "FILTER LOADING DP CURVE",
    "OJK-528 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "roomVolM3",
      "label": "Cleanroom Volume (m3)",
      "def": 135
    },
    {
      "k": "targetAch",
      "label": "Air Changes/Hr (ACH)",
      "def": 65
    }
  ],
  "inputConstraints": [
    {
      "k": "roomVolM3",
      "type": "number",
      "min": 5,
      "max": 50000,
      "unit": "m3",
      "integer": false
    },
    {
      "k": "targetAch",
      "type": "number",
      "min": 5,
      "max": 800,
      "unit": "ACH",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "hepaFaceVelMs",
      "label": "Design HEPA face velocity",
      "def": 0.45,
      "min": 0.2,
      "max": 0.75,
      "unit": "m/s",
      "integer": false
    },
    {
      "k": "filterAreaEachM2",
      "label": "Single 610x610 HEPA face area",
      "def": 0.372,
      "min": 0.15,
      "max": 2.5,
      "unit": "m2",
      "integer": false
    },
    {
      "k": "initialDpPa",
      "label": "Clean filter delta-P",
      "def": 125,
      "min": 50,
      "max": 300,
      "unit": "Pa",
      "integer": false
    },
    {
      "k": "finalDpPa",
      "label": "Dirty change-out delta-P",
      "def": 300,
      "min": 150,
      "max": 600,
      "unit": "Pa",
      "integer": false
    },
    {
      "k": "fanEffPct",
      "label": "Fan static efficiency",
      "def": 68,
      "min": 35,
      "max": 90,
      "unit": "%",
      "integer": false
    },
    {
      "k": "ceilingHeightM",
      "label": "Cleanroom ceiling height",
      "def": 3,
      "min": 2.2,
      "max": 8,
      "unit": "m",
      "integer": false
    }
  ],
  "outputUnits": {
    "airflowCfm": "CFM",
    "requiredHepaAreaM2": "m2",
    "actualFaceVelocityMs": "m/s",
    "blowerElecKwMidLife": "kW",
    "annualFanEnergyMwh": "MWh/yr"
  },
  "exampleInputs": [
    {
      "roomVolM3": 135,
      "targetAch": 65
    },
    {
      "roomVolM3": 182.25,
      "targetAch": 52
    },
    {
      "roomVolM3": 94.5,
      "targetAch": 97.5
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
    const calcBank = (vol, ach) => {
      const m3h = vol * ach;
      const m3s = m3h / 3600;
      const cfm = m3s * 2118.88;
      const lps = m3s * 1000;
      const floorM2 = vol / v.ceilingHeightM;
      const reqFaceM2 = m3s / v.hepaFaceVelMs;
      const hepaCount = Math.max(1, Math.ceil(reqFaceM2 / v.filterAreaEachM2));
      const actualFaceVelMs = m3s / (hepaCount * v.filterAreaEachM2);
      const ceilingCovPct = ((hepaCount * v.filterAreaEachM2) / floorM2) * 100;
      const sysStaticBasePa = 320;
      const dpMidPa = sysStaticBasePa + 0.5 * (v.initialDpPa + v.finalDpPa) * Math.pow(actualFaceVelMs / v.hepaFaceVelMs, 1.3);
      const dpEndPa = sysStaticBasePa + v.finalDpPa * Math.pow(actualFaceVelMs / v.hepaFaceVelMs, 1.3);
      const fanShaftKwMid = (m3s * dpMidPa) / 1000;
      const fanElecKwMid = fanShaftKwMid / (v.fanEffPct / 100);
      const fanElecKwEnd = (m3s * dpEndPa) / (1000 * (v.fanEffPct / 100));
      const annualMwh = (fanElecKwMid * 8760) / 1000;
      const isoClassCont = Math.max(3, Math.min(8.9, 8.6 - 1.32 * Math.log10(Math.max(1, ach))));
      return { m3h, m3s, cfm, lps, floorM2, reqFaceM2, hepaCount, actualFaceVelMs, ceilingCovPct, dpMidPa, dpEndPa, fanElecKwMid, fanElecKwEnd, annualMwh, isoClassCont };
    };
    const b = calcBank(v.roomVolM3, v.targetAch);
    const bPlus = calcBank(v.roomVolM3, v.targetAch + 5);
    const dKwPerAch = (bPlus.fanElecKwMid - b.fanElecKwMid) / 5;
    return {
      airflowM3h: r(b.m3h, 1),
      airflowCfm: r(b.cfm, 1),
      airflowLps: r(b.lps, 1),
      floorFootprintM2: r(b.floorM2, 2),
      requiredHepaAreaM2: r(b.reqFaceM2, 2),
      hepaModuleCount: b.hepaCount,
      actualFaceVelocityMs: r(b.actualFaceVelMs, 4),
      ceilingFilterCoveragePct: r(b.ceilingCovPct, 2),
      midLifeTotalStaticPa: r(b.dpMidPa, 1),
      endOfLifeStaticPa: r(b.dpEndPa, 1),
      blowerElecKwMidLife: r(b.fanElecKwMid, 3),
      blowerElecKwEndLife: r(b.fanElecKwEnd, 3),
      annualFanEnergyMwh: r(b.annualMwh, 2),
      estimatedIsoClassIndex: r(b.isoClassCont, 2),
      dBlowerKwPerAch: r(dKwPerAch, 4),
      domainVerified: b.hepaCount >= 1 && b.actualFaceVelMs <= v.hepaFaceVelMs * 1.05 && b.fanElecKwEnd > b.fanElecKwMid
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
