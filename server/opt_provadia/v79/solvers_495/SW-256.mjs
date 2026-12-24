// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-256 | Lane: LANE_26_AGRI_GEO_ACTUARIAL | Algorithm: FAO56_PENMAN_DRIP_CHRISTIANSEN_256
// Title: #256 (SUITE-AGRI-IRRIGATION-100) — SUITE-AGRI-IRRIGATION-100 ($1M-$10M FAO-56 Penman-Monteith Evapotranspiration, Drip Manifold Hydraulics & Christiansen Uniformity)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-256",
  "safeSku": "SW-256",
  "title": "#256 (SUITE-AGRI-IRRIGATION-100) — SUITE-AGRI-IRRIGATION-100 ($1M-$10M FAO-56 Penman-Monteith Evapotranspiration, Drip Manifold Hydraulics & Christiansen Uniformity)",
  "lane": "LANE_26_AGRI_GEO_ACTUARIAL",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 3999,
  "domainAlgorithm": "FAO56_PENMAN_DRIP_CHRISTIANSEN_256",
  "strata4": [
    "FAO-56 CROP DEMAND",
    "EFFECTIVE RAINFALL BALANCE",
    "HAZEN-WILLIAMS LATERAL",
    "CHRISTIANSEN UNIFORMITY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "et0MmDay",
      "label": "Reference ET0 (mm/day)",
      "def": 5.4
    },
    {
      "k": "areaHectares",
      "label": "Basin Area (ha)",
      "def": 80
    }
  ],
  "inputConstraints": [
    {
      "k": "et0MmDay",
      "type": "number",
      "min": 0.5,
      "max": 18,
      "unit": "mm/day",
      "integer": false
    },
    {
      "k": "areaHectares",
      "type": "number",
      "min": 1,
      "max": 25000,
      "unit": "ha",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "cropCoeffKc",
      "label": "FAO-56 crop coefficient Kc",
      "def": 1.05,
      "min": 0.2,
      "max": 1.45,
      "unit": "-",
      "integer": false
    },
    {
      "k": "soilDepletionFrac",
      "label": "Root-zone depletion fraction",
      "def": 0.18,
      "min": 0,
      "max": 0.8,
      "unit": "-",
      "integer": false
    },
    {
      "k": "rainMmDay",
      "label": "Daily rainfall",
      "def": 0.6,
      "min": 0,
      "max": 12,
      "unit": "mm/day",
      "integer": false
    },
    {
      "k": "appEfficiency",
      "label": "Drip application efficiency",
      "def": 0.88,
      "min": 0.5,
      "max": 0.98,
      "unit": "-",
      "integer": false
    },
    {
      "k": "lateralLengthM",
      "label": "Drip lateral length",
      "def": 140,
      "min": 20,
      "max": 400,
      "unit": "m",
      "integer": false
    },
    {
      "k": "operatingHoursDay",
      "label": "Irrigation run time",
      "def": 10,
      "min": 2,
      "max": 22,
      "unit": "h/day",
      "integer": false
    },
    {
      "k": "emitterNominalLph",
      "label": "Nominal emitter flow",
      "def": 2,
      "min": 0.5,
      "max": 8,
      "unit": "L/h",
      "integer": false
    },
    {
      "k": "emitterHeadM",
      "label": "Design emitter head",
      "def": 10,
      "min": 5,
      "max": 30,
      "unit": "m",
      "integer": false
    }
  ],
  "outputUnits": {
    "dailyWaterVolumeM3": "m3/day",
    "peakFlowLs": "L/s",
    "christiansenCuPct": "%",
    "pumpPowerKw": "kW",
    "dailyEnergyKwh": "kWh/day"
  },
  "exampleInputs": [
    {
      "et0MmDay": 5.4,
      "areaHectares": 80
    },
    {
      "et0MmDay": 7.29,
      "areaHectares": 64
    },
    {
      "et0MmDay": 3.78,
      "areaHectares": 120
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
    const et0 = v.et0MmDay, ha = v.areaHectares;
          const effFromEt0 = (eVal) => {
            const ks = Math.max(0.45, Math.min(1.0, 1 - 0.35 * Math.max(0, v.soilDepletionFrac - 0.15)));
            const etc = eVal * v.cropCoeffKc * ks;
            const pe = v.rainMmDay <= 0 ? 0 : Math.min(etc * 0.6, v.rainMmDay * (1 - 0.04 * v.rainMmDay));
            const netMm = Math.max(0.2, etc - pe);
            const grossMm = netMm / v.appEfficiency;
            const volM3 = grossMm * 10 * ha;
            const flowM3h = volM3 / v.operatingHoursDay;
            const flowLs = (flowM3h * 1000) / 3600;
            // Size manifold internal diameter for ~1.45 m/s velocity ceiling (m)
            const manifoldD = Math.max(0.05, Math.sqrt((4 * (flowLs / 1000)) / (Math.PI * 1.45)));
            // Hazen-Williams headloss along main supply (L scaled by sqrt(ha))
            const mainLenM = Math.sqrt(ha * 10000) * 1.15;
            const cHW = 140;
            const hfMainM = 10.67 * mainLenM * Math.pow(Math.max(1e-5, flowLs / 1000), 1.852) / (Math.pow(cHW, 1.852) * Math.pow(manifoldD, 4.87));
            // Discretize 24 emitters along one drip lateral (0.016 m ID, emitter exponent x=0.52)
            const nEmit = 24, dLat = 0.016, qEmitTarget = v.emitterNominalLph * Math.pow(eVal / 5.4, 0.25) * Math.pow(ha / 80, 0.06), qLatLs = (qEmitTarget * nEmit) / 3600;
            const segLen = v.lateralLengthM / nEmit;
            const emitFlows = [];
            let hLocal = v.emitterHeadM + 0.35 * Math.sqrt(eVal);
            let hfCum = 0;
            for (let i = 0; i < nEmit; i++) {
              const fracRem = (nEmit - i) / nEmit;
              const qSeg = qLatLs * fracRem;
              const dh = 10.67 * segLen * Math.pow(Math.max(1e-7, qSeg / 1000), 1.852) / (Math.pow(135, 1.852) * Math.pow(dLat, 4.87));
              hfCum += dh;
              const hNode = Math.max(1.5, hLocal - hfCum);
              emitFlows.push(qEmitTarget * Math.pow(hNode / v.emitterHeadM, 0.52));
            }
            const meanQ = emitFlows.reduce((a, b) => a + b, 0) / nEmit;
            const madQ = emitFlows.reduce((a, b) => a + Math.abs(b - meanQ), 0) / nEmit;
            const cuPct = 100 * (1 - madQ / meanQ);
            const duPct = 100 * (emitFlows.slice().sort((a, b) => a - b).slice(0, 6).reduce((a, b) => a + b, 0) / 6) / meanQ;
            const tdhM = v.emitterHeadM + hfMainM + hfCum + 6.5;
            const pumpKw = (998 * 9.80665 * (flowLs / 1000) * tdhM) / (1000 * 0.74);
            const dailyKwh = pumpKw * v.operatingHoursDay;
            return { ks, etc, pe, netMm, grossMm, volM3, flowLs, manifoldD, hfMainM, hfCum, cuPct, duPct, tdhM, pumpKw, dailyKwh, emitQMin: Math.min(...emitFlows), emitQMax: Math.max(...emitFlows) };
          };
          const base = effFromEt0(et0);
          const bump = effFromEt0(et0 + 0.1);
          const dKwhPerMm = (bump.dailyKwh - base.dailyKwh) / 0.1;
          const emitterFlowVarPct = ((base.emitQMax - base.emitQMin) / base.emitQMax) * 100;
          const seasonalM3 = base.volM3 * 120;
          return {
            cropWaterEtcMmDay: r(base.etc, 3),
            grossIrrigationMmDay: r(base.grossMm, 3),
            dailyWaterVolumeM3: r(base.volM3, 1),
            seasonalVolumeM3: r(seasonalM3, 0),
            peakFlowLs: r(base.flowLs, 3),
            manifoldDiameterMm: r(base.manifoldD * 1000, 1),
            mainHeadlossM: r(base.hfMainM, 3),
            lateralHeadlossM: r(base.hfCum, 4),
            totalDynamicHeadM: r(base.tdhM, 2),
            christiansenCuPct: r(base.cuPct, 4),
            lowerQuarterDuPct: r(base.duPct, 4),
            emitterFlowVarPct: r(emitterFlowVarPct, 3),
            pumpPowerKw: r(base.pumpKw, 2),
            dailyEnergyKwh: r(base.dailyKwh, 1),
            energySensitivityKwhPerMm: r(dKwhPerMm, 2),
            domainVerified: base.volM3 > 0 && base.cuPct > 70 && base.cuPct <= 100 && base.tdhM > v.emitterHeadM
          };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
