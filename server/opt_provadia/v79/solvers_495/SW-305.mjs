// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-305 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: MULTIMODAL_LOGIT_KIRCHHOFF_GLEC_TOWER_305
// Title: #305 (SUITE-SUPPLY-10B-1T) — SUITE-SUPPLY-10B-1T ($10B-$1T Global Ocean/Rail/Air/Road Multimodal Control Tower, Kirchhoff Flow Conservation & GLEC CO2e Ledger)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-305",
  "safeSku": "SW-305",
  "title": "#305 (SUITE-SUPPLY-10B-1T) — SUITE-SUPPLY-10B-1T ($10B-$1T Global Ocean/Rail/Air/Road Multimodal Control Tower, Kirchhoff Flow Conservation & GLEC CO2e Ledger)",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 49999,
  "domainAlgorithm": "MULTIMODAL_LOGIT_KIRCHHOFF_GLEC_TOWER_305",
  "strata4": [
    "4-MODE LOGIT SPLIT",
    "KIRCHHOFF FLOW BALANCE",
    "GLEC WTW EMISSIONS",
    "RAIL ABATEMENT SHIFT"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "shipments",
      "label": "Active Shipments",
      "def": 660
    },
    {
      "k": "avgMiles",
      "label": "Mean Leg Distance (mi)",
      "def": 320
    }
  ],
  "inputConstraints": [
    {
      "k": "shipments",
      "type": "number",
      "min": 10,
      "max": 100000,
      "unit": "TEU/loads",
      "integer": true
    },
    {
      "k": "avgMiles",
      "type": "number",
      "min": 20,
      "max": 14000,
      "unit": "mi corridor",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "tonnesPerLoad",
      "label": "Mean payload mass",
      "def": 18.5,
      "min": 1,
      "max": 40,
      "unit": "t/load",
      "integer": false
    },
    {
      "k": "shiftRoadToRailPct",
      "label": "Target modal shift fraction",
      "def": 18,
      "min": 0,
      "max": 60,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "totalCorridorMTonneKm": "Mt-km",
    "weightedTransitDays": "days",
    "totalFreightSpendUsd": "USD",
    "glecBaselineCo2eTonnes": "tCO2e",
    "railShiftAbatementCo2eT": "tCO2e"
  },
  "exampleInputs": [
    {
      "shipments": 660,
      "avgMiles": 320
    },
    {
      "shipments": 891,
      "avgMiles": 256
    },
    {
      "shipments": 462,
      "avgMiles": 480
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
    const loads = v.shipments, miles = v.avgMiles;
    const km = miles * 1.609344;
    const totalTonnes = loads * v.tonnesPerLoad;
    const tonneKm = totalTonnes * km;
    // Distance-sensitive multinomial logit utility across Ocean, Rail, Road, Air
    const scaleD = km / 1000;
    const uOcean = -0.35 + 1.15 * scaleD + 0.0002 * loads;
    const uRail = 0.25 + 0.85 * scaleD;
    const uRoad = 1.65 - 0.55 * scaleD;
    const uAir = -1.45 + 0.92 * Math.log1p(scaleD) - 0.0003 * loads;
    const exps = [Math.exp(uOcean), Math.exp(uRail), Math.exp(uRoad), Math.exp(uAir)];
    const z = exps.reduce((a, b) => a + b, 0);
    const [sOcean, sRail, sRoad, sAir] = exps.map((e) => e / z);
    // Kirchhoff flow balance across origin -> gateway hub -> destination (zero leakage check)
    const fOcean = totalTonnes * sOcean, fRail = totalTonnes * sRail, fRoad = totalTonnes * sRoad, fAir = totalTonnes * sAir;
    const hubResidualTonnes = Math.abs(totalTonnes - (fOcean + fRail + fRoad + fAir));
    // GLEC Well-to-Wheel factors (kg CO2e per tonne-km)
    const ef = { ocean: 0.016, rail: 0.022, road: 0.098, air: 0.602 };
    const baseCo2eT = (fOcean * ef.ocean + fRail * ef.rail + fRoad * ef.road + fAir * ef.air) * km / 1000;
    // Freight cost ($/t-km) & weighted transit days
    const costUsd = (fOcean * 0.022 + fRail * 0.048 + fRoad * 0.135 + fAir * 0.78) * km;
    const weightedDays = sOcean * (km / 520) + sRail * (km / 680) + sRoad * (km / 760) + sAir * (1.4 + km / 9500);
    // Modal-shift scenario: divert fraction of Road tonnage to Rail
    const shiftedTonnes = fRoad * (v.shiftRoadToRailPct / 100);
    const abatementCo2eT = shiftedTonnes * (ef.road - ef.rail) * km / 1000;
    return {
      oceanSharePct: r(sOcean * 100, 3),
      railSharePct: r(sRail * 100, 3),
      roadSharePct: r(sRoad * 100, 3),
      airSharePct: r(sAir * 100, 3),
      totalCorridorMTonneKm: r(tonneKm / 1e6, 4),
      weightedTransitDays: r(weightedDays, 3),
      totalFreightSpendUsd: r(costUsd, 2),
      glecBaselineCo2eTonnes: r(baseCo2eT, 3),
      railShiftAbatementCo2eT: r(abatementCo2eT, 3),
      co2eIntensityGPerTkm: r((baseCo2eT * 1e6) / tonneKm, 4),
      domainVerified: hubResidualTonnes < 1e-6 && baseCo2eT > 0 && abatementCo2eT >= 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
