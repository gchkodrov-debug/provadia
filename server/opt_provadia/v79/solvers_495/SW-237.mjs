// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-237 | Lane: LANE_17_CLEAN_ENERGY_OPF | Algorithm: TOKAMAK_LAWSON_IPB98_Q95_HVDC_237
// Title: #237 (SUITE-ENERGY-TOKAMAK-100) — SUITE-ENERGY-TOKAMAK-100 ($10M-$100M Tokamak Magnetic Confinement, Lawson Triple-Product & MHD Safety Factor q95)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-237",
  "safeSku": "SW-237",
  "title": "#237 (SUITE-ENERGY-TOKAMAK-100) — SUITE-ENERGY-TOKAMAK-100 ($10M-$100M Tokamak Magnetic Confinement, Lawson Triple-Product & MHD Safety Factor q95)",
  "lane": "LANE_17_CLEAN_ENERGY_OPF",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 9999,
  "domainAlgorithm": "TOKAMAK_LAWSON_IPB98_Q95_HVDC_237",
  "strata4": [
    "BOSCH-HALE D-T REACTIVITY",
    "GREENWALD & MHD q95",
    "IPB98(y,2) CONFINEMENT",
    "NET EXPORT BALANCE"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "transferMw",
      "label": "Generation / Grid Load (MW)",
      "def": 580
    },
    {
      "k": "voltageKv",
      "label": "HVDC Voltage (kV)",
      "def": 525
    }
  ],
  "inputConstraints": [
    {
      "k": "transferMw",
      "type": "number",
      "min": 50,
      "max": 2500,
      "unit": "MWe gross fusion target",
      "integer": false
    },
    {
      "k": "voltageKv",
      "type": "number",
      "min": 69,
      "max": 1200,
      "unit": "kV bipolar HVDC",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "baseRadiusM",
      "label": "Reference DEMO major radius R0 at 580 MWe",
      "def": 8.2,
      "min": 3,
      "max": 14,
      "unit": "m",
      "integer": false
    },
    {
      "k": "aspectRatio",
      "label": "Aspect ratio",
      "def": 3.1,
      "min": 1.5,
      "max": 5,
      "unit": "R/a",
      "integer": false
    },
    {
      "k": "elongationK",
      "label": "Plasma elongation kappa",
      "def": 1.7,
      "min": 1.1,
      "max": 2.2,
      "unit": "ratio",
      "integer": false
    },
    {
      "k": "triangularityD",
      "label": "Plasma triangularity delta",
      "def": 0.33,
      "min": 0,
      "max": 0.6,
      "unit": "ratio",
      "integer": false
    },
    {
      "k": "bToroidalT",
      "label": "On-axis toroidal field",
      "def": 6.2,
      "min": 2,
      "max": 15,
      "unit": "T",
      "integer": false
    },
    {
      "k": "ionTempKev",
      "label": "Volume-avg ion temperature",
      "def": 12.5,
      "min": 7,
      "max": 30,
      "unit": "keV",
      "integer": false
    },
    {
      "k": "blanketMult",
      "label": "Breeding blanket energy multiplier",
      "def": 1.18,
      "min": 1,
      "max": 1.4,
      "unit": "ratio",
      "integer": false
    },
    {
      "k": "thermalEff",
      "label": "Power-cycle thermal efficiency",
      "def": 0.4,
      "min": 0.28,
      "max": 0.55,
      "unit": "fraction",
      "integer": false
    },
    {
      "k": "lineKm",
      "label": "HVDC transmission length",
      "def": 300,
      "min": 10,
      "max": 2500,
      "unit": "km",
      "integer": false
    }
  ],
  "outputUnits": {
    "majorRadiusScaledM": "m",
    "fusionPowerMwth": "MWth",
    "plasmaVolumeM3": "m3",
    "neutronWallLoadMwM2": "MW/m2",
    "plasmaCurrentMa": "MA",
    "confinementTauES": "s",
    "hvdcLineLossMw": "MW",
    "netGridExportMw": "MW"
  },
  "exampleInputs": [
    {
      "transferMw": 580,
      "voltageKv": 525
    },
    {
      "transferMw": 783,
      "voltageKv": 420
    },
    {
      "transferMw": 406,
      "voltageKv": 787.5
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
    const Pe = v.transferMw;
    const R = v.baseRadiusM * Math.pow(Pe / 580, 0.22);
    const A = v.aspectRatio, a = R / A;
    const k = v.elongationK, d = v.triangularityD, Bt = v.bToroidalT, T = v.ionTempKev;
    const effectiveThermalFactor = 0.8 * v.blanketMult + 0.2;
    const pFusMw = Pe / (v.thermalEff * effectiveThermalFactor);
    const pAlphaMw = 0.2 * pFusMw;
    const volM3 = 2 * Math.PI * Math.PI * R * a * a * k;
    const wallAreaM2 = 4 * Math.PI * Math.PI * R * a * Math.sqrt((1 + k * k) / 2);
    const neutronWallLoadMwM2 = (0.8 * pFusMw) / wallAreaM2;
    const bg = 34.3827, mrc2 = 1124656;
    const c1 = 1.17302e-9, c2 = 1.51361e-2, c3 = 7.51886e-2, c4 = 4.60643e-3, c5 = 1.35000e-2, c6 = -1.06750e-4, c7 = 1.36600e-5;
    const theta = T / (1 - (T * (c2 + T * (c4 + T * c6))) / (1 + T * (c3 + T * (c5 + T * c7))));
    const xi = Math.pow((bg * bg) / (4 * theta), 1 / 3);
    const sigV = c1 * theta * Math.sqrt(xi / (mrc2 * T * T * T)) * Math.exp(-3 * xi) * 1e-6;
    const eFusJ = 17.58e6 * 1.602176634e-19;
    const nM3 = Math.sqrt((pFusMw * 1e6) / (0.25 * sigV * eFusJ * volM3));
    const n20 = nM3 / 1e20;
    const fGw = 0.85;
    const ipMa = (n20 / fGw) * Math.PI * a * a;
    const shapeF = ((1 + k * k * (1 + 2 * d * d - 1.2 * d * d * d)) / 2) * ((1.17 - 0.65 / A) / Math.pow(1 - 1 / (A * A), 2));
    const q95 = (5 * a * a * Bt / (R * ipMa)) * shapeF;
    const wThMj = (3 * nM3 * T * 1000 * 1.602176634e-19 * volM3) / 1e6;
    let pLossMw = Math.max(10, pAlphaMw * 0.8);
    let tauES = 3.0;
    for (let it = 0; it < 20; it++) {
      tauES = 0.0562 * Math.pow(ipMa, 0.93) * Math.pow(Bt, 0.15) * Math.pow(n20 * 10, 0.41) * Math.pow(pLossMw, -0.69) * Math.pow(R, 1.97) * Math.pow(1 / A, 0.58) * Math.pow(k, 0.78) * Math.pow(2.5, 0.19);
      pLossMw = Math.max(5, wThMj / tauES);
    }
    const pAuxMw = Math.max(1, pLossMw - pAlphaMw);
    const qGain = pFusMw / pAuxMw;
    const tripleProd = n20 * T * tauES;
    const betaPct = (2 * 4e-7 * Math.PI * 2 * nM3 * T * 1000 * 1.602176634e-19) / (Bt * Bt) * 100;
    const betaNorm = betaPct * a * Bt / ipMa;
    const hvdcCurrentKa = Pe / v.voltageKv;
    const rLoopOhm = 2 * 0.0155 * v.lineKm;
    const hvdcLossMw = hvdcCurrentKa * hvdcCurrentKa * rLoopOhm;
    const netExportMw = Pe - pAuxMw * 1.6 - hvdcLossMw;
    const dQ95dMw = ((5 * a * a * Bt / (R * ((Math.sqrt(((Pe + 10) / (v.thermalEff * effectiveThermalFactor) * 1e6) / (0.25 * sigV * eFusJ * volM3)) / 1e20 / fGw) * Math.PI * a * a))) * shapeF - q95) / 10;
    return {
      majorRadiusScaledM: r(R, 3),
      fusionPowerMwth: r(pFusMw, 2),
      plasmaVolumeM3: r(volM3, 1),
      neutronWallLoadMwM2: r(neutronWallLoadMwM2, 3),
      density1e20M3: r(n20, 4),
      plasmaCurrentMa: r(ipMa, 3),
      safetyFactorQ95: r(q95, 3),
      confinementTauES: r(tauES, 3),
      lawsonTriple1e21KeVsM3: r(tripleProd / 10, 4),
      fusionGainQ: r(qGain, 3),
      troyonBetaN: r(betaNorm, 3),
      hvdcLineLossMw: r(hvdcLossMw, 3),
      netGridExportMw: r(netExportMw, 2),
      q95SensitivityPerMw: r(dQ95dMw, 6),
      domainVerified: q95 > 1.5 && tripleProd > 0 && betaNorm < 6.0 && Number.isFinite(qGain)
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
