// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-300 | Lane: LANE_25_ROBOTICS_MES_OEE | Algorithm: ASRS_BOZER_WHITE_CHEBYSHEV_DUAL_300
// Title: #300 (SUITE-ROBOT-10B-1T) — SUITE-ROBOT-10B-1T ($10B-$1T Automated AS/RS High-Bay Warehouse Control WMS, Chebyshev Dual-Command & Lights-Out Giga-Factory Twin)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-300",
  "safeSku": "SW-300",
  "title": "#300 (SUITE-ROBOT-10B-1T) — SUITE-ROBOT-10B-1T ($10B-$1T Automated AS/RS High-Bay Warehouse Control WMS, Chebyshev Dual-Command & Lights-Out Giga-Factory Twin)",
  "lane": "LANE_25_ROBOTICS_MES_OEE",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 49999,
  "domainAlgorithm": "ASRS_BOZER_WHITE_CHEBYSHEV_DUAL_300",
  "strata4": [
    "HIGH-BAY RACK SIZING",
    "BOZER-WHITE E[SC] / E[DC]",
    "CHEBYSHEV ORDER AUDIT",
    "CRANE ENERGY & MARGIN"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "shiftMinutes",
      "label": "Shift Duration (min)",
      "def": 450
    },
    {
      "k": "dailyDemand",
      "label": "Cell Target Units",
      "def": 1600
    }
  ],
  "inputConstraints": [
    {
      "k": "shiftMinutes",
      "type": "number",
      "min": 60,
      "max": 1440,
      "unit": "min",
      "integer": false
    },
    {
      "k": "dailyDemand",
      "type": "number",
      "min": 10,
      "max": 50000,
      "unit": "units/shift",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "rackLengthM",
      "label": "Aisle rack length",
      "def": 68,
      "min": 20,
      "max": 200,
      "unit": "m",
      "integer": false
    },
    {
      "k": "rackHeightM",
      "label": "Aisle rack height",
      "def": 22,
      "min": 8,
      "max": 45,
      "unit": "m",
      "integer": false
    },
    {
      "k": "horizSpeedMs",
      "label": "Crane horizontal speed",
      "def": 3.6,
      "min": 1,
      "max": 6.5,
      "unit": "m/s",
      "integer": false
    },
    {
      "k": "vertSpeedMs",
      "label": "Crane hoist speed",
      "def": 1.3,
      "min": 0.4,
      "max": 3,
      "unit": "m/s",
      "integer": false
    },
    {
      "k": "pdTimeSec",
      "label": "Pick/deposit handling time",
      "def": 8.5,
      "min": 3,
      "max": 20,
      "unit": "s",
      "integer": false
    },
    {
      "k": "palletMassKg",
      "label": "Loaded pallet mass",
      "def": 650,
      "min": 50,
      "max": 2000,
      "unit": "kg",
      "integer": false
    }
  ],
  "outputUnits": {
    "singleCommandSec": "s",
    "dualCommandSec": "s",
    "shiftCraneEnergyKwh": "kWh",
    "craneUtilizationPct": "%"
  },
  "exampleInputs": [
    {
      "shiftMinutes": 450,
      "dailyDemand": 1600
    },
    {
      "shiftMinutes": 607.5,
      "dailyDemand": 1280
    },
    {
      "shiftMinutes": 315,
      "dailyDemand": 2400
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
    const palletsShift = Math.ceil(v.dailyDemand / 8);
          const reqPalletsHr = palletsShift / (v.shiftMinutes / 60);
          // Rack dimensions scale slightly with shift throughput
          const L = v.rackLengthM * (0.85 + 0.15 * Math.min(2.2, v.dailyDemand / 1400));
          const H = v.rackHeightM;
          const th = L / v.horizSpeedMs;
          const tv = H / v.vertSpeedMs;
          const T = Math.max(th, tv);
          const b = Math.min(th, tv) / T; // Bozer-White shape factor in (0,1]
          // Bozer & White (1984) exact continuous analytical cycle times
          const eSC = T * (1 + (b * b) / 3) + 2 * v.pdTimeSec;
          const eDC = T * (4 / 3 + (b * b) / 2 - Math.pow(b, 3) / 30) + 4 * v.pdTimeSec;
          // Chebyshev discrete audit over 32 deterministic dual-command order pairs
          let chebSum = 0;
          for (let i = 0; i < 32; i++) {
            const x1 = ((i * 29 + v.dailyDemand) % 97) / 97 * L;
            const y1 = ((i * 41 + Math.round(v.shiftMinutes)) % 89) / 89 * H;
            const x2 = ((i * 53 + v.dailyDemand * 3) % 97) / 97 * L;
            const y2 = ((i * 17 + Math.round(v.shiftMinutes) * 2) % 89) / 89 * H;
            const tOut = Math.max(x1 / v.horizSpeedMs, y1 / v.vertSpeedMs);
            const tBetween = Math.max(Math.abs(x2 - x1) / v.horizSpeedMs, Math.abs(y2 - y1) / v.vertSpeedMs);
            const tIn = Math.max(x2 / v.horizSpeedMs, y2 / v.vertSpeedMs);
            chebSum += tOut + tBetween + tIn + 4 * v.pdTimeSec;
          }
          const meanSampleDcSec = chebSum / 32;
          const dualCapHrPerCrane = (2 * 3600) / eDC;
          const cranesNeeded = Math.max(1, Math.ceil(reqPalletsHr / (dualCapHrPerCrane * 0.88)));
          const craneUtilPct = (reqPalletsHr / (cranesNeeded * dualCapHrPerCrane)) * 100;
          // Crane energy: horizontal drive + hoist potential with 62% regen recovery
          const eHoistJ = v.palletMassKg * 9.80665 * (H * 0.5) * 0.38;
          const eHorizJ = 0.5 * (v.palletMassKg + 1800) * v.horizSpeedMs * v.horizSpeedMs * 1.4;
          const shiftEnergyKwh = (palletsShift * (eHoistJ + eHorizJ)) / 3.6e6;
          const taktSec = (v.shiftMinutes * 60) / v.dailyDemand;
          return {
            effectiveRackLengthM: r(L, 2),
            bozerShapeFactorB: r(b, 4),
            singleCommandSec: r(eSC, 3),
            dualCommandSec: r(eDC, 3),
            chebyshevSampleDcSec: r(meanSampleDcSec, 3),
            palletsPerShift: palletsShift,
            requiredPalletsHr: r(reqPalletsHr, 2),
            dualCapPerCraneHr: r(dualCapHrPerCrane, 2),
            craneEquivalentLoad: r(reqPalletsHr / (dualCapHrPerCrane * 0.88), 4),
            craneHeadroomPalletsHr: r(cranesNeeded * dualCapHrPerCrane - reqPalletsHr, 2),
            craneUtilizationPct: r(craneUtilPct, 2),
            shiftCraneEnergyKwh: r(shiftEnergyKwh, 3),
            taktTimeSec: r(taktSec, 3),
            domainVerified: b > 0 && b <= 1 && eDC > eSC && craneUtilPct <= 100
          };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
