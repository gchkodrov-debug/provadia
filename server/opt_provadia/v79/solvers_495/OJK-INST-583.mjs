// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-583 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: CAM_DFT_HARMONIC_VIBRATION_583
// Title: Software #583 — PROVADIA OneJobKitsBezier Cam Profile Generator v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-583",
  "safeSku": "OJK-INST-583",
  "title": "Software #583 — PROVADIA OneJobKitsBezier Cam Profile Generator v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 69,
  "domainAlgorithm": "CAM_DFT_HARMONIC_VIBRATION_583",
  "strata4": [
    "4-5-6-7 POLYNOMIAL LIFT",
    "12-HARMONIC DFT",
    "THD + SDOF RESIDUAL",
    "OJK-583 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "liftMm",
      "label": "Max Cam Lift (mm)",
      "def": 26.5
    },
    {
      "k": "rpm",
      "label": "Camshaft RPM",
      "def": 1800
    }
  ],
  "inputConstraints": [
    {
      "k": "liftMm",
      "type": "number",
      "min": 0.5,
      "max": 100,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "rpm",
      "type": "number",
      "min": 60,
      "max": 20000,
      "unit": "rpm",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "riseAngleDeg",
      "label": "Cam rise angle",
      "def": 120,
      "min": 50,
      "max": 170,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "naturalFreqHz",
      "label": "Valvetrain natural frequency",
      "def": 460,
      "min": 80,
      "max": 2500,
      "unit": "Hz",
      "integer": false
    },
    {
      "k": "dampingRatio",
      "label": "Modal damping ratio",
      "def": 0.06,
      "min": 0.01,
      "max": 0.35,
      "unit": "zeta",
      "integer": false
    }
  ],
  "outputUnits": {
    "harmonic1AmpMm": "mm",
    "rmsCamLiftMm": "mm",
    "totalHarmonicDistortionPct": "%",
    "residualVibrationMm": "mm"
  },
  "exampleInputs": [
    {
      "liftMm": 26.5,
      "rpm": 1800
    },
    {
      "liftMm": 35.775,
      "rpm": 1440
    },
    {
      "liftMm": 18.55,
      "rpm": 2700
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
    const poly4567 = (u) => {
      const u4 = u ** 4;
      return 35 * u4 - 84 * u4 * u + 70 * u4 * u * u - 20 * u4 * u * u * u;
    };
    const evalVib = (liftMm, rpm) => {
      const N = 128;
      const betaDeg = v.riseAngleDeg;
      const dwellEnd = betaDeg + 30;
      const fallEnd = dwellEnd + betaDeg;
      const y = [];
      for (let i = 0; i < N; i++) {
        const deg = (i / N) * 360;
        let s = 0;
        if (deg < betaDeg) s = poly4567(deg / betaDeg);
        else if (deg < dwellEnd) s = 1;
        else if (deg < fallEnd) s = 1 - poly4567((deg - dwellEnd) / betaDeg);
        y.push(liftMm * s);
      }
      const amps = [];
      let sumSqHigher = 0, accEnergy = 0;
      const camHz = rpm / 60;
      for (let k = 1; k <= 12; k++) {
        let re = 0, im = 0;
        for (let i = 0; i < N; i++) {
          const ang = (2 * Math.PI * k * i) / N;
          re += y[i] * Math.cos(ang);
          im -= y[i] * Math.sin(ang);
        }
        const ak = (2 / N) * Math.hypot(re, im);
        amps.push(ak);
        if (k >= 2) sumSqHigher += ak * ak;
        const wk = 2 * Math.PI * k * camHz;
        accEnergy += 0.5 * Math.pow(ak * 0.001 * wk * wk, 2);
      }
      const dafAt = (k) => {
        const rf = (k * camHz) / v.naturalFreqHz;
        return 1 / Math.hypot(1 - rf * rf, 2 * v.dampingRatio * rf);
      };
      let filtHigherSq = 0;
      let peakModalMm = 0;
      for (let k = 1; k <= 12; k++) {
        const mAmp = amps[k - 1] * dafAt(k);
        if (mAmp > peakModalMm) peakModalMm = mAmp;
        if (k >= 2) filtHigherSq += mAmp * mAmp;
      }
      const modalThdPct = (Math.sqrt(filtHigherSq) / Math.max(1e-9, amps[0] * dafAt(1))) * 100;
      const domOrder = Math.max(1, Math.round(v.naturalFreqHz / camHz));
      const daf = dafAt(domOrder);
      const kEff = Math.min(11, domOrder - 1);
      const resVibMm = Math.max(1e-7, amps[kEff] * daf * 0.12);
      const freqRatio = camHz / v.naturalFreqHz;
      return { amps, modalThdPct, peakModalMm, accEnergy, daf, resVibMm, freqRatio, rmsLiftMm: Math.sqrt(y.reduce((a, b) => a + b * b, 0) / N) };
    };
    const vb = evalVib(v.liftMm, v.rpm);
    const vbRpm = evalVib(v.liftMm, v.rpm + 100);
    return {
      harmonic1AmpMm: r(vb.amps[0], 4),
      harmonic2AmpMm: r(vb.amps[1], 4),
      harmonic3AmpMm: r(vb.amps[2], 4),
      harmonic4AmpMm: r(vb.amps[3], 4),
      rmsCamLiftMm: r(vb.rmsLiftMm, 4),
      modalFilteredThdPct: r(vb.modalThdPct, 3),
      peakModalResponseMm: r(vb.peakModalMm, 4),
      spectralAccelEnergyJPerKg: r(vb.accEnergy, 1),
      modalDynamicAmpFactor: r(vb.daf, 3),
      residualVibrationMm: sig(vb.resVibMm, 4),
      camToNaturalFreqRatio: r(vb.freqRatio, 5),
      accelEnergySensPer100Rpm: r(vbRpm.accEnergy - vb.accEnergy, 1),
      domainVerified: vb.amps[0] > 0 && vb.daf > 0 && vb.modalThdPct > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
