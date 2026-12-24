// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-247 | Lane: LANE_19_MARITIME_HYDROSTATICS | Algorithm: ITTC1957_HOLTROP_RESISTANCE_PROPULSION_247
// Title: #247 (SUITE-MARITIME-PROPULSION-100) — SUITE-MARITIME-PROPULSION-100 ($10M-$100M ITTC-1957 Hull Frictional/Wave Resistance, Froude Scaling & Marine Shaft Propulsion)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-247",
  "safeSku": "SW-247",
  "title": "#247 (SUITE-MARITIME-PROPULSION-100) — SUITE-MARITIME-PROPULSION-100 ($10M-$100M ITTC-1957 Hull Frictional/Wave Resistance, Froude Scaling & Marine Shaft Propulsion)",
  "lane": "LANE_19_MARITIME_HYDROSTATICS",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 9999,
  "domainAlgorithm": "ITTC1957_HOLTROP_RESISTANCE_PROPULSION_247",
  "strata4": [
    "HULL WETTED SURFACE",
    "ITTC-1957 FRICTION & FROUDE",
    "WAVE & FORM RESISTANCE",
    "SHAFT POWER & CO2 BURN"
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
      "def": 9500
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
      "k": "speedKn",
      "label": "Service speed",
      "def": 19.5,
      "min": 8,
      "max": 28,
      "unit": "kn",
      "integer": false
    },
    {
      "k": "sfocGKwh",
      "label": "Main engine SFOC",
      "def": 168,
      "min": 135,
      "max": 215,
      "unit": "g/kWh",
      "integer": false
    },
    {
      "k": "propEff",
      "label": "Open-water propeller efficiency",
      "def": 0.67,
      "min": 0.5,
      "max": 0.8,
      "unit": "fraction",
      "integer": false
    },
    {
      "k": "kinVisc",
      "label": "Seawater kinematic viscosity",
      "def": 0.000001188,
      "min": 8e-7,
      "max": 0.0000019,
      "unit": "m2/s",
      "integer": false
    },
    {
      "k": "modelScale",
      "label": "Towing-tank model scale factor",
      "def": 40,
      "min": 15,
      "max": 80,
      "unit": "ratio",
      "integer": false
    }
  ],
  "outputUnits": {
    "hullBeamM": "m",
    "wettedSurfaceM2": "m2",
    "totalResistanceKn": "kN",
    "effectivePowerMw": "MW",
    "brakeShaftPowerMw": "MW",
    "dailyFuelBurnTonnes": "t/day"
  },
  "exampleInputs": [
    {
      "bmM": 6.1,
      "teuCount": 9500
    },
    {
      "bmM": 8.235,
      "teuCount": 7600
    },
    {
      "bmM": 4.27,
      "teuCount": 14250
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
    const g = 9.80665, rho = 1025.0;
    const dispT = teu * 11.8 + 18500 + 3.5 * teu;
    const nabla = dispT / 1.025;
    const L = 115 + 1.95 * Math.sqrt(teu);
    const cwp = 0.81, cb = 0.67, cm = 0.98;
    const B = Math.cbrt((12 * BM * nabla) / (cwp * cwp * L));
    const T = nabla / (cb * L * B);
    const S = L * (2 * T + B) * Math.sqrt(cm) * (0.453 + 0.4425 * cb - 0.2862 * cm - 0.003467 * (B / T) + 0.3696 * cwp);
    const V = v.speedKn * 0.514444;
    const reShip = (V * L) / v.kinVisc;
    const fr = V / Math.sqrt(g * L);
    const cf = 0.075 / Math.pow(Math.log10(reShip) - 2, 2);
    const formK = 0.93 + 0.4871 * 0.9995 * Math.pow(B / L, 1.068) * Math.pow(T / L, 0.461) * Math.pow(L / Math.cbrt(nabla), 0.12) - 1;
    const ca = 0.006 * Math.pow(L + 100, -0.16) - 0.00205;
    const cw = 0.00042 * Math.exp(3.2 * fr) * Math.pow(fr, 3.1) * (1 + 0.45 * (B / L));
    const ct = (1 + formK) * cf + Math.max(0.0001, ca) + cw;
    const rFricKn = (0.5 * rho * V * V * S * cf) / 1000;
    const rWaveKn = (0.5 * rho * V * V * S * cw) / 1000;
    const rTotalKn = (0.5 * rho * V * V * S * ct) / 1000;
    const peMw = (rTotalKn * V) / 1000;
    const etaD = v.propEff * ((1 - 0.18) / (1 - 0.25)) * 1.01;
    const pbMw = peMw / (etaD * 0.985);
    const fuelTonnesDay = (pbMw * 1000 * v.sfocGKwh * 24) / 1e6;
    const modelSpeedMs = V / Math.sqrt(v.modelScale);
    const reModel = (modelSpeedMs * (L / v.modelScale)) / 1.004e-6;
    const cfModel = 0.075 / Math.pow(Math.log10(reModel) - 2, 2);
    const rModelN = 0.5 * 998.2 * modelSpeedMs * modelSpeedMs * (S / (v.modelScale * v.modelScale)) * ((1 + formK) * cfModel + cw);
    const B2 = Math.cbrt((12 * (BM + 0.2) * nabla) / (cwp * cwp * L));
    const T2 = nabla / (cb * L * B2);
    const S2 = L * (2 * T2 + B2) * Math.sqrt(cm) * (0.453 + 0.4425 * cb - 0.2862 * cm - 0.003467 * (B2 / T2) + 0.3696 * cwp);
    const cw2 = 0.00042 * Math.exp(3.2 * fr) * Math.pow(fr, 3.1) * (1 + 0.45 * (B2 / L));
    const dPbdBM = ((((0.5 * rho * V * V * S2 * ((1 + formK) * cf + Math.max(0.0001, ca) + cw2)) / 1000) * V / 1000) / (etaD * 0.985) - pbMw) / 0.2;
    return {
      hullBeamM: r(B, 2),
      beamToDraftRatio: r(B / T, 3),
      wettedSurfaceM2: r(S, 1),
      froudeNumber: r(fr, 4),
      ittc57Cf1e3: r(cf * 1000, 4),
      waveCoeffCw1e3: r(cw * 1000, 4),
      frictionalResistanceKn: r(rFricKn, 1),
      waveResistanceKn: r(rWaveKn, 1),
      totalResistanceKn: r(rTotalKn, 1),
      effectivePowerMw: r(peMw, 3),
      brakeShaftPowerMw: r(pbMw, 3),
      dailyFuelBurnTonnes: r(fuelTonnesDay, 2),
      dailyCo2Tonnes: r(fuelTonnesDay * 3.114, 2),
      modelResistanceN: r(rModelN, 2),
      powerSensitivityMwPerBmM: r(dPbdBM, 4),
      domainVerified: fr > 0.05 && fr < 0.6 && pbMw > peMw && rTotalKn > rFricKn
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
