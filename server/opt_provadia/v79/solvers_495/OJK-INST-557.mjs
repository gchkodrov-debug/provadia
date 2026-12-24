// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-557 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: DC_PV_CABLE_VOLTDROP_AMPACITY_557
// Title: Software #557 — PROVADIA OneJobKitsSolar Microgrid Sizer v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-557",
  "safeSku": "OJK-INST-557",
  "title": "Software #557 — PROVADIA OneJobKitsSolar Microgrid Sizer v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 29,
  "domainAlgorithm": "DC_PV_CABLE_VOLTDROP_AMPACITY_557",
  "strata4": [
    "COPPER RESISTIVITY @ TEMP",
    "IEC GAUGE SELECTION",
    "I2R LOSS & COPPER MASS",
    "OJK-557 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "dailyKwh",
      "label": "Daily Load (kWh)",
      "def": 48
    },
    {
      "k": "sunHours",
      "label": "Peak Sun Hours",
      "def": 4.8
    }
  ],
  "inputConstraints": [
    {
      "k": "dailyKwh",
      "type": "number",
      "min": 0.5,
      "max": 5000,
      "unit": "kWh/day",
      "integer": false
    },
    {
      "k": "sunHours",
      "type": "number",
      "min": 0.5,
      "max": 12,
      "unit": "h/day",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "dcBusV",
      "label": "DC trunk bus voltage",
      "def": 48,
      "min": 12,
      "max": 600,
      "unit": "V",
      "integer": false
    },
    {
      "k": "oneWayRunM",
      "label": "One-way cable distance",
      "def": 18,
      "min": 1,
      "max": 200,
      "unit": "m",
      "integer": false
    },
    {
      "k": "wireTempC",
      "label": "Conduit conductor temp",
      "def": 55,
      "min": 10,
      "max": 90,
      "unit": "C",
      "integer": false
    },
    {
      "k": "maxDropPct",
      "label": "Max allowed voltage drop",
      "def": 2,
      "min": 0.3,
      "max": 8,
      "unit": "%",
      "integer": false
    },
    {
      "k": "copperUsdPerKg",
      "label": "Insulated copper price",
      "def": 12.5,
      "min": 5,
      "max": 35,
      "unit": "$/kg",
      "integer": false
    }
  ],
  "outputUnits": {
    "minRequiredCopperMm2": "mm2",
    "loopResistanceOhm": "ohm",
    "copperMassKg": "kg",
    "conductorCostUsd": "USD"
  },
  "exampleInputs": [
    {
      "dailyKwh": 48,
      "sunHours": 4.8
    },
    {
      "dailyKwh": 64.8,
      "sunHours": 3.84
    },
    {
      "dailyKwh": 33.6,
      "sunHours": 7.2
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
    const iecSizes = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240, 300, 400, 500, 630, 800, 1000];
    const cableCalc = (kwh, psh) => {
      const kwp = kwh / (psh * 0.82);
      const impA = (kwp * 1000) / v.dcBusV;
      const designCurrentA = impA * 1.25;
      const effTempC = v.wireTempC + (psh - 4.5) * 1.6;
      const rhoCu = 0.01724 * (1 + 0.00393 * (effTempC - 20));
      const roundTripM = 2 * v.oneWayRunM;
      const maxDropV = v.dcBusV * (v.maxDropPct / 100);
      const rawAreaMm2 = (rhoCu * roundTripM * impA) / maxDropV;
      const chosenMm2 = iecSizes.find((s) => s >= rawAreaMm2) || Math.ceil(rawAreaMm2 / 50) * 50;
      const resistanceOhm = (rhoCu * roundTripM) / chosenMm2;
      const actualDropV = impA * resistanceOhm;
      const peakI2rW = impA * impA * resistanceOhm;
      const dailyWhLost = peakI2rW * psh * 0.72;
      const copperMassKg = (chosenMm2 * roundTripM * 8.96) / 1000;
      const conductorCostUsd = copperMassKg * v.copperUsdPerKg;
      const fuseRatingA = designCurrentA * 1.25;
      const cablePowerLossPct = (peakI2rW / (kwp * 1000)) * 100;
      return { kwp, impA, designCurrentA, effTempC, rawAreaMm2, chosenMm2, resistanceOhm, actualDropV, peakI2rW, dailyWhLost, copperMassKg, conductorCostUsd, fuseRatingA, cablePowerLossPct };
    };
    const c0 = cableCalc(v.dailyKwh, v.sunHours);
    const cP = cableCalc(v.dailyKwh, v.sunHours + 0.2);
    const dRawAreaPerPsh = (cP.rawAreaMm2 - c0.rawAreaMm2) / 0.2;
    return {
      arrayKwp: r(c0.kwp, 3),
      operatingCurrentA: r(c0.impA, 2),
      necDesignCurrentA: r(c0.designCurrentA, 2),
      effectiveConductorTempC: r(c0.effTempC, 2),
      minRequiredCopperMm2: r(c0.rawAreaMm2, 2),
      selectedIecGaugeMm2: c0.chosenMm2,
      loopResistanceOhm: r(c0.resistanceOhm, 5),
      actualVoltageDropV: r(c0.actualDropV, 3),
      peakResistiveLossW: r(c0.peakI2rW, 2),
      cablePowerLossPct: r(c0.cablePowerLossPct, 3),
      dailyCopperLossWh: r(c0.dailyWhLost, 1),
      recommendedFuseA: r(c0.fuseRatingA, 1),
      copperMassKg: r(c0.copperMassKg, 2),
      conductorCostUsd: r(c0.conductorCostUsd, 2),
      dMinCopperMm2PerSunHr: r(dRawAreaPerPsh, 3),
      domainVerified: c0.chosenMm2 >= c0.rawAreaMm2 && c0.copperMassKg > 0 && c0.actualDropV <= v.dcBusV * (v.maxDropPct / 100) * 1.001
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
