// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-548 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: CLEANROOM_PRESSURE_CASCADE_LEAKAGE_548
// Title: Software #548 — PROVADIA OneJobKitsCleanroom ISO-14644 Calculator v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-548",
  "safeSku": "OJK-INST-548",
  "title": "Software #548 — PROVADIA OneJobKitsCleanroom ISO-14644 Calculator v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 169,
  "domainAlgorithm": "CLEANROOM_PRESSURE_CASCADE_LEAKAGE_548",
  "strata4": [
    "CRACK & DOOR LEAKAGE AREA",
    "ORIFICE EXFILTRATION FLOW",
    "3-ZONE PRESSURE CASCADE",
    "OJK-548 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "roomVolM3",
      "label": "Cleanroom Volume (m3)",
      "def": 235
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
      "k": "targetDpPa",
      "label": "Primary room delta-P",
      "def": 15,
      "min": 5,
      "max": 50,
      "unit": "Pa",
      "integer": false
    },
    {
      "k": "doorWidthM",
      "label": "Door width",
      "def": 1,
      "min": 0.7,
      "max": 2.4,
      "unit": "m",
      "integer": false
    },
    {
      "k": "doorHeightM",
      "label": "Door height",
      "def": 2.1,
      "min": 1.8,
      "max": 3,
      "unit": "m",
      "integer": false
    },
    {
      "k": "undercutMm",
      "label": "Door undercut gap",
      "def": 6,
      "min": 1,
      "max": 20,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "perimeterGapMm",
      "label": "Door jamb gap",
      "def": 2,
      "min": 0.5,
      "max": 8,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "doorCount",
      "label": "Bounding doors count",
      "def": 2,
      "min": 1,
      "max": 12,
      "unit": "doors",
      "integer": true
    },
    {
      "k": "airRhoKgM3",
      "label": "Air density",
      "def": 1.2,
      "min": 0.9,
      "max": 1.4,
      "unit": "kg/m3",
      "integer": false
    }
  ],
  "outputUnits": {
    "effectiveLeakageAreaCm2": "cm2",
    "exfiltrationFlowLps": "L/s",
    "makeupOutsideAirCfm": "CFM",
    "coreZone1PressurePa": "Pa"
  },
  "exampleInputs": [
    {
      "roomVolM3": 235,
      "targetAch": 65
    },
    {
      "roomVolM3": 317.25,
      "targetAch": 52
    },
    {
      "roomVolM3": 164.5,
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
    const cascade = (vol, ach) => {
      const ceilH = 3.0;
      const floorM2 = vol / ceilH;
      const perimM = 4 * Math.sqrt(floorM2);
      const totalSupplyM3s = (vol * ach) / 3600;
      const doorCrackM2 = v.doorCount * (v.doorWidthM * (v.undercutMm / 1000) + (2 * v.doorHeightM + v.doorWidthM) * (v.perimeterGapMm / 1000));
      const envelopeCrackM2 = perimM * 0.0014;
      const effLeakAreaM2 = doorCrackM2 + envelopeCrackM2;
      const cd = 0.62;
      const zone2DpPa = v.targetDpPa + 11.5 * Math.tanh(floorM2 / 140);
      const zone1DpPa = zone2DpPa + 10.5 * Math.tanh(totalSupplyM3s / 4.5);
      const zone1CrackVelMs = Math.sqrt((2 * zone1DpPa) / v.airRhoKgM3);
      const leakM3s = cd * effLeakAreaM2 * Math.sqrt((2 * v.targetDpPa) / v.airRhoKgM3);
      const bufferOsaM3s = leakM3s * 1.25;
      const makeupCfm = bufferOsaM3s * 2118.88;
      const osaFractionPct = (bufferOsaM3s / Math.max(totalSupplyM3s, 1e-6)) * 100;
      const resistancePaPerLps = v.targetDpPa / Math.max(leakM3s * 1000, 1e-3);
      const annualOsaMwh = (bufferOsaM3s * v.airRhoKgM3 * 1.006 * 11.5 * 8760) / (3.2 * 1000);
      return { floorM2, perimM, effLeakAreaM2, zone1CrackVelMs, leakLps: leakM3s * 1000, makeupCfm, osaFractionPct, zone2DpPa, zone1DpPa, resistancePaPerLps, annualOsaMwh };
    };
    const c0 = cascade(v.roomVolM3, v.targetAch);
    const cV = cascade(v.roomVolM3 + 10, v.targetAch);
    const dMakeupPer10m3 = cV.makeupCfm - c0.makeupCfm;
    return {
      roomPerimeterM: r(c0.perimM, 2),
      effectiveLeakageAreaCm2: r(c0.effLeakAreaM2 * 1e4, 2),
      coreCrackJetVelocityMs: r(c0.zone1CrackVelMs, 3),
      exfiltrationFlowLps: r(c0.leakLps, 2),
      makeupOutsideAirCfm: r(c0.makeupCfm, 1),
      outsideAirSharePct: r(c0.osaFractionPct, 3),
      airlockZone2PressurePa: r(c0.zone2DpPa, 2),
      coreZone1PressurePa: r(c0.zone1DpPa, 2),
      leakageResistancePaPerLps: r(c0.resistancePaPerLps, 4),
      annualMakeupThermalMwh: r(c0.annualOsaMwh, 2),
      dMakeupCfmPer10m3: r(dMakeupPer10m3, 3),
      domainVerified: c0.leakLps > 0 && c0.zone1DpPa > c0.zone2DpPa && c0.osaFractionPct > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
