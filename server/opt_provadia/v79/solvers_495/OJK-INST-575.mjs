// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-575 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: GEODESIC_RING_BEAM_FOUNDATION_575
// Title: Software #575 — PROVADIA OneJobKits Geodesic Dome Solver v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-575",
  "safeSku": "OJK-INST-575",
  "title": "Software #575 — PROVADIA OneJobKits Geodesic Dome Solver v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 69,
  "domainAlgorithm": "GEODESIC_RING_BEAM_FOUNDATION_575",
  "strata4": [
    "MEMBRANE HOOP THRUST",
    "ACI 318 TENSION TIE REBAR",
    "SOIL BEARING & PIER PADS",
    "OJK-575 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "radiusM",
      "label": "Dome Radius (m)",
      "def": 13.5
    },
    {
      "k": "freqV",
      "label": "Geodesic Frequency v",
      "def": 2
    }
  ],
  "inputConstraints": [
    {
      "k": "radiusM",
      "type": "number",
      "min": 1,
      "max": 150,
      "unit": "m",
      "integer": false
    },
    {
      "k": "freqV",
      "type": "number",
      "min": 1,
      "max": 12,
      "unit": "subdivision freq",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "soilBearingKpa",
      "label": "Allowable soil bearing",
      "def": 150,
      "min": 40,
      "max": 600,
      "unit": "kPa",
      "integer": false
    },
    {
      "k": "concreteDensityKgM3",
      "label": "Concrete density",
      "def": 2400,
      "min": 1800,
      "max": 2600,
      "unit": "kg/m3",
      "integer": false
    },
    {
      "k": "ringWidthM",
      "label": "Ring beam width",
      "def": 0.55,
      "min": 0.25,
      "max": 2,
      "unit": "m",
      "integer": false
    },
    {
      "k": "ringDepthM",
      "label": "Ring beam depth",
      "def": 0.8,
      "min": 0.3,
      "max": 2.5,
      "unit": "m",
      "integer": false
    },
    {
      "k": "deadLoadKpa",
      "label": "Shell dead load",
      "def": 0.85,
      "min": 0.2,
      "max": 3.5,
      "unit": "kPa",
      "integer": false
    },
    {
      "k": "liveLoadKpa",
      "label": "Roof live load",
      "def": 1,
      "min": 0.2,
      "max": 4.5,
      "unit": "kPa",
      "integer": false
    },
    {
      "k": "concreteUsdM3",
      "label": "Placed concrete cost",
      "def": 185,
      "min": 70,
      "max": 450,
      "unit": "$/m3",
      "integer": false
    }
  ],
  "outputUnits": {
    "concreteVolumeM3": "m3",
    "hoopTensionForceKn": "kN",
    "soilBearingPressKpa": "kPa",
    "foundationCostUsd": "USD"
  },
  "exampleInputs": [
    {
      "radiusM": 13.5,
      "freqV": 2
    },
    {
      "radiusM": 18.2,
      "freqV": 3
    },
    {
      "radiusM": 9.45,
      "freqV": 4
    }
  ],
  "exampleInputsSource": "override(defaults + 2 author vectors)"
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
    const foundCalc = (R, freq) => {
      const G = 9.80665;
      const circumM = 2 * Math.PI * R;
      const shellAreaM2 = 2 * Math.PI * R * R;
      const totalVertKn = (v.deadLoadKpa + v.liveLoadKpa) * shellAreaM2;
      const ringVolM3 = circumM * v.ringWidthM * v.ringDepthM;
      const ringWeightKn = (ringVolM3 * v.concreteDensityKgM3 * G) / 1000;
      const vertLineKnM = (totalVertKn + ringWeightKn) / circumM;
      // Outward radial thrust component from discrete base strut angle (flattens slightly with higher v)
      const baseSlopeRad = Math.PI / 2 - Math.PI / (5 * freq);
      const horizThrustKnM = (totalVertKn / circumM) / Math.tan(Math.max(0.45, baseSlopeRad));
      const hoopTensionKn = horizThrustKnM * R;
      const factoredTensionKn = 1.4 * hoopTensionKn;
      const reqRebarMm2 = (factoredTensionKn * 1000) / (0.9 * 420);
      const rebarMassKg = (reqRebarMm2 * 1e-6) * circumM * 7850 * 1.15;
      const soilPressKpa = vertLineKnM / v.ringWidthM;
      const minWidthM = vertLineKnM / v.soilBearingKpa;
      const bearingUtilPct = (soilPressKpa / v.soilBearingKpa) * 100;
      const slidingFs = (0.48 * vertLineKnM) / Math.max(0.01, horizThrustKnM);
      const pierCount = 5 * freq;
      const pierLoadKn = (totalVertKn + ringWeightKn) / pierCount;
      const eqPierPadSideM = Math.sqrt(pierLoadKn / v.soilBearingKpa);
      const foundationCostUsd = ringVolM3 * v.concreteUsdM3 + rebarMassKg * 2.15;
      return { circumM, ringVolM3, vertLineKnM, hoopTensionKn, reqRebarMm2, rebarMassKg, soilPressKpa, minWidthM, bearingUtilPct, slidingFs, pierCount, eqPierPadSideM, foundationCostUsd };
    };
    const f0 = foundCalc(v.radiusM, v.freqV);
    const fR = foundCalc(v.radiusM + 0.5, v.freqV);
    const dHoopPerM = (fR.hoopTensionKn - f0.hoopTensionKn) / 0.5;
    return {
      ringCircumferenceM: r(f0.circumM, 2),
      concreteVolumeM3: r(f0.ringVolM3, 2),
      verticalLineLoadKnM: r(f0.vertLineKnM, 2),
      hoopTensionForceKn: r(f0.hoopTensionKn, 2),
      requiredTieRebarMm2: r(f0.reqRebarMm2, 1),
      rebarSteelMassKg: r(f0.rebarMassKg, 1),
      soilBearingPressKpa: r(f0.soilPressKpa, 2),
      minRequiredWidthM: r(f0.minWidthM, 3),
      bearingUtilPct: r(f0.bearingUtilPct, 2),
      slidingSafetyFactor: r(f0.slidingFs, 3),
      isolatedPierCount: f0.pierCount,
      eqPierPadSideM: r(f0.eqPierPadSideM, 3),
      foundationCostUsd: r(f0.foundationCostUsd, 0),
      dHoopKnPerRadiusM: r(dHoopPerM, 2),
      domainVerified: f0.soilPressKpa > 0 && f0.hoopTensionKn > 0 && f0.rebarMassKg > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
