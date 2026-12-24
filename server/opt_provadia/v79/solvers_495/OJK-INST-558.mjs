// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-558 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: CLEANROOM_SENSIBLE_COOLING_COIL_558
// Title: Software #558 — PROVADIA OneJobKitsCleanroom ISO-14644 Calculator v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-558",
  "safeSku": "OJK-INST-558",
  "title": "Software #558 — PROVADIA OneJobKitsCleanroom ISO-14644 Calculator v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "CLEANROOM_SENSIBLE_COOLING_COIL_558",
  "strata4": [
    "INTERNAL & FAN HEAT GAINS",
    "COIL CAPACITY & CHW FLOW",
    "CHILLER ENERGY & SHR",
    "OJK-558 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "roomVolM3",
      "label": "Cleanroom Volume (m3)",
      "def": 285
    },
    {
      "k": "targetAch",
      "label": "Air Changes/Hr (ACH)",
      "def": 35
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
      "k": "processHeatWm2",
      "label": "Process tool heat density",
      "def": 115,
      "min": 10,
      "max": 800,
      "unit": "W/m2",
      "integer": false
    },
    {
      "k": "lightingWm2",
      "label": "Lighting heat density",
      "def": 18,
      "min": 4,
      "max": 60,
      "unit": "W/m2",
      "integer": false
    },
    {
      "k": "ceilingHeightM",
      "label": "Ceiling height",
      "def": 3,
      "min": 2.2,
      "max": 8,
      "unit": "m",
      "integer": false
    },
    {
      "k": "fanTotalDpPa",
      "label": "Total fan pressure rise",
      "def": 550,
      "min": 200,
      "max": 1500,
      "unit": "Pa",
      "integer": false
    },
    {
      "k": "fanEffPct",
      "label": "Fan efficiency",
      "def": 66,
      "min": 35,
      "max": 90,
      "unit": "%",
      "integer": false
    },
    {
      "k": "chwDeltaTK",
      "label": "Chilled water delta-T",
      "def": 5.5,
      "min": 2,
      "max": 12,
      "unit": "K",
      "integer": false
    },
    {
      "k": "chillerCop",
      "label": "Chiller plant COP",
      "def": 4.5,
      "min": 2,
      "max": 7.5,
      "unit": "COP",
      "integer": false
    }
  ],
  "outputUnits": {
    "totalCoilCapacityKw": "kW",
    "coilRefrigerationTons": "TR",
    "chilledWaterFlowLps": "L/s",
    "annualChillerMwh": "MWh/yr"
  },
  "exampleInputs": [
    {
      "roomVolM3": 285,
      "targetAch": 35
    },
    {
      "roomVolM3": 384.75,
      "targetAch": 28
    },
    {
      "roomVolM3": 199.5,
      "targetAch": 52.5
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
    const loadCalc = (vol, ach) => {
      const floorM2 = vol / v.ceilingHeightM;
      const qM3s = (vol * ach) / 3600;
      const mDotAirKgS = qM3s * 1.2;
      const fanShaftKw = (qM3s * v.fanTotalDpPa) / 1000;
      const fanHeatKw = fanShaftKw / (v.fanEffPct / 100);
      const internalKw = (floorM2 * (v.processHeatWm2 + v.lightingWm2)) / 1000;
      const envKw = (4 * Math.sqrt(floorM2) * v.ceilingHeightM * 0.45 * 9.5) / 1000;
      const totalSensibleKw = fanHeatKw + internalKw + envKw;
      const latentReserveKw = internalKw * 0.14 + qM3s * 0.085;
      const totalCoilKw = totalSensibleKw + latentReserveKw;
      const coilTons = totalCoilKw / 3.51685;
      const airDeltaTK = totalSensibleKw / Math.max(mDotAirKgS * 1.006, 1e-4);
      const chwLps = totalCoilKw / (4.186 * v.chwDeltaTK);
      const shr = totalSensibleKw / totalCoilKw;
      const chillerElecKw = totalCoilKw / v.chillerCop;
      const annualChillerMwh = (chillerElecKw * 8760) / 1000;
      return { floorM2, mDotAirKgS, fanHeatKw, internalKw, totalSensibleKw, latentReserveKw, totalCoilKw, coilTons, airDeltaTK, chwLps, shr, annualChillerMwh };
    };
    const h0 = loadCalc(v.roomVolM3, v.targetAch);
    const hA = loadCalc(v.roomVolM3, v.targetAch + 5);
    const dCoilPerAch = (hA.totalCoilKw - h0.totalCoilKw) / 5;
    return {
      airMassFlowKgS: r(h0.mDotAirKgS, 3),
      fanHeatGainKw: r(h0.fanHeatKw, 3),
      internalEquipmentKw: r(h0.internalKw, 3),
      sensibleCoolingKw: r(h0.totalSensibleKw, 3),
      latentLoadKw: r(h0.latentReserveKw, 3),
      totalCoilCapacityKw: r(h0.totalCoilKw, 3),
      coilRefrigerationTons: r(h0.coilTons, 3),
      supplyReturnDeltaTK: r(h0.airDeltaTK, 3),
      chilledWaterFlowLps: r(h0.chwLps, 3),
      sensibleHeatRatio: r(h0.shr, 4),
      annualChillerMwh: r(h0.annualChillerMwh, 2),
      dCoilKwPerAch: r(dCoilPerAch, 4),
      domainVerified: h0.totalCoilKw > h0.fanHeatKw && h0.shr > 0.5 && h0.shr < 1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
