// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-527 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: OFFGRID_PV_LIFEPO4_SIZER_527
// Title: Software #527 — PROVADIA OneJobKitsSolar Microgrid Sizer v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-527",
  "safeSku": "OJK-INST-527",
  "title": "Software #527 — PROVADIA OneJobKitsSolar Microgrid Sizer v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 69,
  "domainAlgorithm": "OFFGRID_PV_LIFEPO4_SIZER_527",
  "strata4": [
    "DERATE LOSS CHAIN",
    "PV ARRAY & MPPT SIZING",
    "LIFEPO4 BANK & INVERTER",
    "OJK-527 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "dailyKwh",
      "label": "Daily Load (kWh)",
      "def": 25.5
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
      "k": "autonomyDays",
      "label": "Battery autonomy days",
      "def": 2,
      "min": 0.5,
      "max": 7,
      "unit": "days",
      "integer": false
    },
    {
      "k": "dodMaxPct",
      "label": "Max depth of discharge",
      "def": 80,
      "min": 30,
      "max": 95,
      "unit": "%",
      "integer": false
    },
    {
      "k": "busVoltageV",
      "label": "DC battery bus voltage",
      "def": 48,
      "min": 12,
      "max": 400,
      "unit": "V",
      "integer": false
    },
    {
      "k": "panelWp",
      "label": "PV module nameplate",
      "def": 410,
      "min": 100,
      "max": 720,
      "unit": "Wp",
      "integer": false
    },
    {
      "k": "tempDeratePct",
      "label": "Thermal derating loss",
      "def": 11,
      "min": 0,
      "max": 30,
      "unit": "%",
      "integer": false
    },
    {
      "k": "soilingPct",
      "label": "Soiling & mismatch loss",
      "def": 5,
      "min": 0,
      "max": 20,
      "unit": "%",
      "integer": false
    },
    {
      "k": "invEffPct",
      "label": "Inverter efficiency",
      "def": 94,
      "min": 80,
      "max": 99,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "requiredArrayKwp": "kWp",
    "nominalBatteryKwh": "kWh",
    "batteryBankAh": "Ah",
    "mpptChargeCurrentA": "A",
    "arrayFootprintM2": "m2"
  },
  "exampleInputs": [
    {
      "dailyKwh": 25.5,
      "sunHours": 4.8
    },
    {
      "dailyKwh": 34.425,
      "sunHours": 3.84
    },
    {
      "dailyKwh": 17.85,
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
    const calcSize = (kwh, psh) => {
      const etaInv = v.invEffPct / 100;
      const etaTemp = 1 - v.tempDeratePct / 100;
      const etaSoil = 1 - v.soilingPct / 100;
      const etaWire = 0.975;
      const etaBatt = 0.95;
      const dcLoadKwh = kwh / etaInv;
      const sysDerate = etaTemp * etaSoil * etaWire * etaBatt;
      const arrayKwp = dcLoadKwh / (psh * sysDerate);
      const panelCount = Math.ceil((arrayKwp * 1000) / v.panelWp);
      const installedKwp = (panelCount * v.panelWp) / 1000;
      const battUsableKwh = dcLoadKwh * v.autonomyDays;
      const battNominalKwh = battUsableKwh / (v.dodMaxPct / 100);
      const battAh = (battNominalKwh * 1000) / v.busVoltageV;
      const peakChargeA = (installedKwp * 1000 * 1.15) / v.busVoltageV;
      const estPeakLoadKw = (kwh / 24) * 3.8 * 1.25;
      const roofAreaM2 = panelCount * (v.panelWp / 215);
      const dailyExpectedYieldKwh = installedKwp * psh * sysDerate * etaInv;
      const dailySurplusPct = ((dailyExpectedYieldKwh - kwh) / kwh) * 100;
      const fullChargeSolarHrs = battUsableKwh / Math.max(installedKwp * sysDerate, 0.05);
      return { dcLoadKwh, sysDerate, arrayKwp, panelCount, installedKwp, battUsableKwh, battNominalKwh, battAh, peakChargeA, estPeakLoadKw, roofAreaM2, dailyExpectedYieldKwh, dailySurplusPct, fullChargeSolarHrs };
    };
    const s = calcSize(v.dailyKwh, v.sunHours);
    const sPsh = calcSize(v.dailyKwh, v.sunHours + 0.25);
    const dKwpPerPsh = (sPsh.arrayKwp - s.arrayKwp) / 0.25;
    const peakToArrayRatio = s.estPeakLoadKw / Math.max(s.installedKwp, 0.1);
    return {
      dcDailyDemandKwh: r(s.dcLoadKwh, 2),
      requiredArrayKwp: r(s.arrayKwp, 3),
      installedArrayKwp: r(s.installedKwp, 3),
      panelCount: s.panelCount,
      mpptChargeCurrentA: r(s.peakChargeA, 1),
      usableBatteryKwh: r(s.battUsableKwh, 2),
      nominalBatteryKwh: r(s.battNominalKwh, 2),
      batteryBankAh: r(s.battAh, 1),
      peakLoadToArrayRatio: r(peakToArrayRatio, 3),
      bankRechargeSunHrs: r(s.fullChargeSolarHrs, 2),
      recommendedInverterKw: r(s.estPeakLoadKw, 2),
      arrayFootprintM2: r(s.roofAreaM2, 2),
      expectedDailyYieldKwh: r(s.dailyExpectedYieldKwh, 2),
      yieldMarginPct: r(s.dailySurplusPct, 2),
      dArrayKwpPerSunHr: r(dKwpPerPsh, 3),
      domainVerified: s.installedKwp >= s.arrayKwp && s.battNominalKwh > s.battUsableKwh && s.dailyExpectedYieldKwh >= v.dailyKwh
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
