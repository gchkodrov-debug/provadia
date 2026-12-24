// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-235 | Lane: LANE_16_AUTO_EV_RAIL | Algorithm: MAGLEV_AERO_LEVITATION_CURVE_RADIUS_HOVER_RESERVE_235
// Title: #235 (SUITE-AUTO-10B-100B) — SUITE-AUTO-10B-100B ($10B-$100B Global Automotive & Rail Prime Ecosystem, National Track Grid & Formal Safety Assurance)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-235",
  "safeSku": "SW-235",
  "title": "#235 (SUITE-AUTO-10B-100B) — SUITE-AUTO-10B-100B ($10B-$100B Global Automotive & Rail Prime Ecosystem, National Track Grid & Formal Safety Assurance)",
  "lane": "LANE_16_AUTO_EV_RAIL",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 49999,
  "domainAlgorithm": "MAGLEV_AERO_LEVITATION_CURVE_RADIUS_HOVER_RESERVE_235",
  "strata4": [
    "AERODYNAMIC DRAG POWER",
    "LEVITATION + PROPULSION LEDGER",
    "CANT + LATERAL COMFORT RADIUS",
    "ROUTE ENERGY + HOVER RESERVE"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "packKwh",
      "label": "Battery Pack (kWh)",
      "def": 135
    },
    {
      "k": "speedKmh",
      "label": "Vehicle/Rail Speed (km/h)",
      "def": 370
    }
  ],
  "inputConstraints": [
    {
      "k": "packKwh",
      "type": "number",
      "min": 1,
      "max": 50000,
      "unit": "kWh onboard levitation backup battery",
      "integer": false
    },
    {
      "k": "speedKmh",
      "type": "number",
      "min": 50,
      "max": 650,
      "unit": "km/h cruise speed",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "sections",
      "label": "Vehicle sections",
      "def": 5,
      "min": 1,
      "max": 16,
      "unit": "sections",
      "integer": true
    },
    {
      "k": "sectionMassT",
      "label": "Mass per section",
      "def": 60,
      "min": 10,
      "max": 120,
      "unit": "t",
      "integer": false
    },
    {
      "k": "levitationKwPerT",
      "label": "Levitation power per tonne",
      "def": 1.7,
      "min": 0.2,
      "max": 5,
      "unit": "kW/t",
      "integer": false
    },
    {
      "k": "cdaM2",
      "label": "Lead drag area CdA",
      "def": 1.6,
      "min": 0.3,
      "max": 6,
      "unit": "m2",
      "integer": false
    },
    {
      "k": "maxCantDeg",
      "label": "Max guideway cant",
      "def": 12,
      "min": 0,
      "max": 16,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "lateralComfortMs2",
      "label": "Uncompensated lateral acceleration",
      "def": 1,
      "min": 0.3,
      "max": 2,
      "unit": "m/s2",
      "integer": false
    },
    {
      "k": "routeKm",
      "label": "Route length",
      "def": 300,
      "min": 5,
      "max": 3000,
      "unit": "km",
      "integer": false
    },
    {
      "k": "accelMs2",
      "label": "Accel/decel rate",
      "def": 1,
      "min": 0.2,
      "max": 2,
      "unit": "m/s2",
      "integer": false
    },
    {
      "k": "seats",
      "label": "Seats",
      "def": 450,
      "min": 20,
      "max": 2000,
      "unit": "seats",
      "integer": true
    }
  ],
  "outputUnits": {},
  "exampleInputs": [
    {
      "packKwh": 135,
      "speedKmh": 370
    },
    {
      "packKwh": 182.25,
      "speedKmh": 296
    },
    {
      "packKwh": 94.5,
      "speedKmh": 555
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
    const s = v.speedKmh / 3.6, RHO = 1.2, G = 9.81;
    const mass = v.sections * v.sectionMassT;
    const cda = v.cdaM2 * (1 + 0.2 * (v.sections - 1));
    const dragKn = 0.5 * RHO * cda * s * s / 1000;
    const aeroMw = dragKn * s / 1000;
    const levMw = mass * v.levitationKwPerT / 1000;
    const totalMw = aeroMw / 0.85 + levMw;
    const radiusM = s * s / (G * Math.tan(v.maxCantDeg * Math.PI / 180) + v.lateralComfortMs2);
    const dAcc = s * s / (2 * v.accelMs2);
    const L = v.routeKm * 1000;
    const cruise = Math.max(0, L - 2 * dAcc);
    const vPeak = cruise > 0 ? s : Math.sqrt(v.accelMs2 * L);
    const tripS = cruise > 0 ? 2 * s / v.accelMs2 + cruise / s : 2 * vPeak / v.accelMs2;
    const energyKwh = (aeroMw / 0.85) * 1000 * (cruise / s) / 3600 + levMw * 1000 * tripS / 3600 + 0.5 * mass * 1000 * vPeak * vPeak / 3.6e6;
    return {
      aeroDragKn: r(dragKn, 3),
      aeroPowerMw: r(aeroMw, 4),
      levitationSharePct: r(100 * levMw / totalMw, 3),
      totalTractionPowerMw: r(totalMw, 4),
      minCurveRadiusKm: r(radiusM / 1000, 4),
      accelerationDistanceKm: r(dAcc / 1000, 4),
      tripTimeMin: r(tripS / 60, 3),
      averageSpeedKmh: r(L / tripS * 3.6, 2),
      tripEnergyKwh: r(energyKwh, 1),
      energyPerSeatKwh: r(energyKwh / v.seats, 4),
      hoverReserveMin: r(v.packKwh / (levMw * 1000) * 60, 3),
      domainVerified: radiusM > 0 && tripS > 0 && energyKwh > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
