// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-248 | Lane: LANE_19_MARITIME_HYDROSTATICS | Algorithm: TEU_STOWAGE_CG_GREAT_CIRCLE_ROUTING_248
// Title: #248 (SUITE-MARITIME-CONTAINER-100) — SUITE-MARITIME-CONTAINER-100 ($100M-$1B Cellular TEU Container Bay-Row-Tier Stowage CG & Great-Circle Weather Routing)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-248",
  "safeSku": "SW-248",
  "title": "#248 (SUITE-MARITIME-CONTAINER-100) — SUITE-MARITIME-CONTAINER-100 ($100M-$1B Cellular TEU Container Bay-Row-Tier Stowage CG & Great-Circle Weather Routing)",
  "lane": "LANE_19_MARITIME_HYDROSTATICS",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 19999,
  "domainAlgorithm": "TEU_STOWAGE_CG_GREAT_CIRCLE_ROUTING_248",
  "strata4": [
    "CELLULAR BAY-ROW-TIER STOW",
    "STACK VERTICAL CG & GM",
    "GREAT-CIRCLE HAVERSINE",
    "KWON WEATHER SPEED LOSS"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "bmM",
      "label": "Metacentric Radius BM (m)",
      "def": 6.1
    },
    {
      "k": "teuCount",
      "label": "Container Load (TEU)",
      "def": 13000
    }
  ],
  "inputConstraints": [
    {
      "k": "bmM",
      "type": "number",
      "min": 1.5,
      "max": 18,
      "unit": "m metacentric radius",
      "integer": false
    },
    {
      "k": "teuCount",
      "type": "number",
      "min": 500,
      "max": 28000,
      "unit": "TEU container load",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "originLatDeg",
      "label": "Origin port latitude",
      "def": 31.23,
      "min": -60,
      "max": 70,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "originLonDeg",
      "label": "Origin port longitude",
      "def": 121.47,
      "min": -180,
      "max": 180,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "destLatDeg",
      "label": "Destination port latitude",
      "def": 51.92,
      "min": -60,
      "max": 70,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "destLonDeg",
      "label": "Destination port longitude",
      "def": 4.48,
      "min": -180,
      "max": 180,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "beaufortScale",
      "label": "Forecast head-sea Beaufort",
      "def": 5,
      "min": 0,
      "max": 9,
      "unit": "Bf",
      "integer": true
    },
    {
      "k": "serviceKn",
      "label": "Calm-water speed",
      "def": 18.5,
      "min": 10,
      "max": 25,
      "unit": "kn",
      "integer": false
    },
    {
      "k": "bunkerUsdTonne",
      "label": "VLSFO bunker price",
      "def": 615,
      "min": 300,
      "max": 1200,
      "unit": "USD/t",
      "integer": false
    }
  ],
  "outputUnits": {
    "cargoMassTonnes": "t",
    "cargoVerticalKgM": "m",
    "vesselGmM": "m",
    "voyageDurationDays": "days",
    "voyageFuelTonnes": "t",
    "voyageBunkerUsd": "USD"
  },
  "exampleInputs": [
    {
      "bmM": 6.1,
      "teuCount": 13000
    },
    {
      "bmM": 8.235,
      "teuCount": 10400
    },
    {
      "bmM": 4.27,
      "teuCount": 19500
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
    const teu = v.teuCount, BM = v.bmM;
    // Higher TEU utilization spills more boxes onto higher deck tiers (realistic stowage stacking)
    const nTiers = 10, tierHeightM = 2.68, baseTankTopM = 2.2;
    const deckTilt = Math.min(1.4, teu / 13000);
    const rawFrac = [0.13, 0.13, 0.13, 0.12, 0.11, 0.10, 0.09 * deckTilt, 0.08 * deckTilt, 0.06 * deckTilt, 0.05 * deckTilt];
    const fSum = rawFrac.reduce((a, b) => a + b, 0);
    const tierUnitMassT = [16.4, 15.2, 14.0, 12.8, 11.7, 10.6, 9.5, 8.6, 7.8, 7.0];
    let cargoMassT = 0, cargoMomTm = 0, holdTeu = 0, deckTeu = 0, placed = 0;
    for (let t = 0; t < nTiers; t++) {
      const cnt = t === nTiers - 1 ? teu - placed : Math.round(teu * (rawFrac[t] / fSum));
      const zM = baseTankTopM + (t + 0.5) * tierHeightM + (t >= 6 ? 1.4 : 0);
      const mT = cnt * tierUnitMassT[t];
      cargoMassT += mT;
      cargoMomTm += mT * zM;
      if (t < 6) holdTeu += cnt; else deckTeu += cnt;
      placed += cnt;
    }
    const kgCargoM = cargoMomTm / cargoMassT;
    const lightshipT = 19000 + 2.8 * teu;
    const dispT = cargoMassT + lightshipT + 4800;
    const nabla = dispT / 1.025;
    const L = 118 + 1.95 * Math.sqrt(teu);
    const B = Math.cbrt((12 * BM * nabla) / (0.81 * 0.81 * L));
    const T = nabla / (0.68 * L * B);
    const kgVesselM = (cargoMomTm + lightshipT * (0.6 * T + 2.5) + 4800 * (0.28 * T + 1.2)) / dispT;
    const gmM = 0.53 * T + BM - kgVesselM;
    const toRad = (x) => (x * Math.PI) / 180;
    const dLat = toRad(v.destLatDeg - v.originLatDeg), dLon = toRad(v.destLonDeg - v.originLonDeg);
    const aHav = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(v.originLatDeg)) * Math.cos(toRad(v.destLatDeg)) * Math.sin(dLon / 2) ** 2;
    const seaRouteNm = 2 * 3440.065 * Math.asin(Math.min(1, Math.sqrt(aHav))) * 1.28;
    const speedLossPct = Math.min(35, (0.7 * v.beaufortScale + Math.pow(v.beaufortScale, 6.5) / (22 * Math.pow(nabla, 2 / 3))) * 1.15);
    const effKn = v.serviceKn * (1 - speedLossPct / 100);
    const voyageDays = seaRouteNm / (effKn * 24);
    const powerMw = 0.0029 * Math.pow(dispT, 0.62) * Math.pow(v.serviceKn, 2.55) / 1000;
    const fuelTonnes = powerMw * 24 * voyageDays * 168 / 1000;
    const bunkerUsd = fuelTonnes * v.bunkerUsdTonne;
    const co2GPerTeuNm = (fuelTonnes * 3.114 * 1e6) / (teu * seaRouteNm);
    return {
      cargoMassTonnes: r(cargoMassT, 0),
      holdTeuCount: holdTeu,
      deckTeuCount: deckTeu,
      deckSharePct: r((deckTeu / teu) * 100, 2),
      cargoVerticalKgM: r(kgCargoM, 3),
      hullBeamM: r(B, 2),
      draftM: r(T, 3),
      vesselGmM: r(gmM, 3),
      kwonSpeedLossPct: r(speedLossPct, 3),
      effectiveSpeedKn: r(effKn, 3),
      voyageDurationDays: r(voyageDays, 2),
      voyageFuelTonnes: r(fuelTonnes, 1),
      voyageBunkerUsd: r(bunkerUsd, 0),
      intensityGCo2PerTeuNm: r(co2GPerTeuNm, 3),
      domainVerified: holdTeu + deckTeu === teu && seaRouteNm > 100 && effKn > 5 && gmM > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
