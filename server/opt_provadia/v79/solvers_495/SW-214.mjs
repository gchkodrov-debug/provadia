// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-214 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: COLD_CHAIN_FEFO_Q10_BOZER_WHITE_214
// Title: #214 — PROVADIA Software #214 — SUITE-NWA2-100: $600B–$700B/Yr Planetary Omnichannel Retail Supply-Chain, Cold-Chain FEFO & Warehouse Robotics 100
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-214",
  "safeSku": "SW-214",
  "title": "#214 — PROVADIA Software #214 — SUITE-NWA2-100: $600B–$700B/Yr Planetary Omnichannel Retail Supply-Chain, Cold-Chain FEFO & Warehouse Robotics 100",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "CROWN_JEWEL_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 28999,
  "domainAlgorithm": "COLD_CHAIN_FEFO_Q10_BOZER_WHITE_214",
  "strata4": [
    "Q10 SHELF-LIFE KINETICS",
    "FIFO VS FEFO SPOILAGE",
    "BOZER-WHITE AS/RS",
    "ROBOTICS + LABOR ROI"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "annualSpendUsd",
      "label": "Annual Cloud/ERP Spend (USD)",
      "def": 960000
    },
    {
      "k": "perpetualUsd",
      "label": "Sovereign Suite Deed (USD)",
      "def": 28999
    }
  ],
  "inputConstraints": [
    {
      "k": "annualSpendUsd",
      "type": "number",
      "min": 20000,
      "max": 500000000,
      "unit": "USD/yr cold-chain ops",
      "integer": false
    },
    {
      "k": "perpetualUsd",
      "type": "number",
      "min": 1000,
      "max": 50000000,
      "unit": "USD NWA2 deed",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "q10Factor",
      "label": "Thermal decay factor Q10",
      "def": 2.2,
      "min": 1.2,
      "max": 4.5,
      "unit": "Q10",
      "integer": false
    },
    {
      "k": "storageTempC",
      "label": "Target cold-room temp",
      "def": 4,
      "min": -25,
      "max": 18,
      "unit": "degC",
      "integer": false
    },
    {
      "k": "excursionTempC",
      "label": "FIFO dock excursion temp",
      "def": 10.5,
      "min": 0,
      "max": 35,
      "unit": "degC",
      "integer": false
    },
    {
      "k": "shelfLifeDays",
      "label": "Rated shelf life at T_ref",
      "def": 21,
      "min": 3,
      "max": 180,
      "unit": "days",
      "integer": false
    },
    {
      "k": "rackWidthM",
      "label": "AS/RS aisle length",
      "def": 42,
      "min": 10,
      "max": 180,
      "unit": "m",
      "integer": false
    },
    {
      "k": "rackHeightM",
      "label": "AS/RS rack height",
      "def": 12,
      "min": 4,
      "max": 42,
      "unit": "m",
      "integer": false
    },
    {
      "k": "horizSpeedMs",
      "label": "Crane horizontal speed",
      "def": 2.5,
      "min": 0.5,
      "max": 6,
      "unit": "m/s",
      "integer": false
    },
    {
      "k": "vertSpeedMs",
      "label": "Crane vertical speed",
      "def": 1.1,
      "min": 0.2,
      "max": 3,
      "unit": "m/s",
      "integer": false
    }
  ],
  "outputUnits": {
    "asrsDualCommandSec": "s",
    "dualCommandPicksPerHr": "picks/hr",
    "spoilageEliminatedUsdYr": "USD/yr"
  },
  "exampleInputs": [
    {
      "annualSpendUsd": 960000,
      "perpetualUsd": 28999
    },
    {
      "annualSpendUsd": 1296000,
      "perpetualUsd": 23199.2
    },
    {
      "annualSpendUsd": 672000,
      "perpetualUsd": 43498.5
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
    const spend = v.annualSpendUsd, deed = v.perpetualUsd;
    const annualThroughputUnits = spend / 12.5;
    const kRef = Math.LN2 / v.shelfLifeDays;
    const exTempEff = v.excursionTempC + 0.9 * Math.log10(Math.max(10, annualThroughputUnits / 1000));
    const kFifo = kRef * Math.pow(v.q10Factor, (exTempEff - v.storageTempC) / 10);
    const kFefo = kRef * Math.pow(v.q10Factor, ((v.storageTempC + 0.8) - v.storageTempC) / 10);
    const dwellFifoDays = 4.2 + 0.6 * Math.min(2, spend / 500000);
    const dwellFefoDays = 2.0 + 0.35 * Math.log10(Math.max(10, annualThroughputUnits / 1000));
    const spoilFracFifo = 1 - Math.exp(-kFifo * dwellFifoDays);
    const spoilFracFefo = 1 - Math.exp(-kFefo * dwellFefoDays);
    const spoilageValueSavedUsd = (spoilFracFifo - spoilFracFefo) * spend * 1.65;
    // Bozer-White expected AS/RS travel times
    const scaleRack = 1 + 0.14 * Math.log10(Math.max(10, annualThroughputUnits / 500));
    const tH = (v.rackWidthM * scaleRack) / v.horizSpeedMs;
    const tV = (v.rackHeightM * (0.9 + 0.1 * scaleRack)) / v.vertSpeedMs;
    const Tmax = Math.max(tH, tV);
    const bShape = Math.min(tH, tV) / Tmax;
    const scCycleSec = Tmax * (1 + (bShape * bShape) / 3) + 6.4;
    const dcCycleSec = Tmax * (4 / 3 + (bShape * bShape) / 2 - Math.pow(bShape, 3) / 30) + 11.2;
    const picksPerHrDual = (2 * 3600) / dcCycleSec;
    const singleCraneUtilPct = ((annualThroughputUnits / 2600) / picksPerHrDual) * 100;
    const netColdChainRoiUsd = spoilageValueSavedUsd - deed * 0.11;
    
    return {
      annualColdChainUnits: r(annualThroughputUnits, 0),
      fifoSpoilageRatePct: r(spoilFracFifo * 100, 3),
      fefoSpoilageRatePct: r(spoilFracFefo * 100, 3),
      spoilageEliminatedUsdYr: r(spoilageValueSavedUsd, 2),
      asrsSingleCommandSec: r(scCycleSec, 3),
      asrsDualCommandSec: r(dcCycleSec, 3),
      dualCommandPicksPerHr: r(picksPerHrDual, 2),
      singleCraneUtilizationPct: r(singleCraneUtilPct, 3),
      remainingShelfLifeGainDays: r(dwellFifoDays - dwellFefoDays, 3),
      netColdChainBenefitUsdYr: r(netColdChainRoiUsd, 2),
      domainVerified: spoilFracFefo < spoilFracFifo && scCycleSec < dcCycleSec && netColdChainRoiUsd > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
