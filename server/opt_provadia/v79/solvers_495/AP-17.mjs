// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: AP-17 | Lane: LANE_03_APOLLO_BROADCAST | Algorithm: PCM_QUANTIZATION_TPDF_BUS_SOLVER
// Title: AP-17 — Apex Studio Automation & Media Blade #17
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "AP-17",
  "safeSku": "AP-17",
  "title": "AP-17 — Apex Studio Automation & Media Blade #17",
  "lane": "LANE_03_APOLLO_BROADCAST",
  "category": "APEX_STUDIO_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "PCM_QUANTIZATION_TPDF_BUS_SOLVER",
  "strata4": [
    "LSB STEP + SQNR PHYSICS",
    "TPDF DITHER NOISE FLOOR",
    "PREAMP ENOB MARGIN",
    "BUS BANDWIDTH + MADI LOAD"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "bitDepth",
      "label": "PCM Bit Depth",
      "def": 24
    },
    {
      "k": "channels",
      "label": "Audio Bus Channels",
      "def": 8
    }
  ],
  "inputConstraints": [
    {
      "k": "bitDepth",
      "type": "number",
      "min": 8,
      "max": 32,
      "unit": "bits",
      "integer": true
    },
    {
      "k": "channels",
      "type": "number",
      "min": 1,
      "max": 128,
      "unit": "ch",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "sampleRateHz",
      "label": "Bus sampling frequency",
      "def": 48000,
      "min": 8000,
      "max": 384000,
      "unit": "Hz",
      "integer": true
    },
    {
      "k": "fullScaleVrms",
      "label": "0 dBFS reference voltage (+4 dBu)",
      "def": 1.228,
      "min": 0.1,
      "max": 12,
      "unit": "Vrms",
      "integer": false
    },
    {
      "k": "analogPreampNoiseDbu",
      "label": "Frontend EIN noise floor",
      "def": -126,
      "min": -140,
      "max": -90,
      "unit": "dBu",
      "integer": false
    }
  ],
  "outputUnits": {
    "theoreticalSqnrDb": "dB",
    "pcmBusBitrateKbps": "kbps",
    "storageMbPerMinute": "MB/min"
  },
  "exampleInputs": [
    {
      "bitDepth": 24,
      "channels": 8
    },
    {
      "bitDepth": 32,
      "channels": 6
    },
    {
      "bitDepth": 17,
      "channels": 12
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
    const bits = v.bitDepth, ch = v.channels, sr = v.sampleRateHz;
    const sqnrDb = 6.0206 * bits + 1.7609;
    const rpdfFloorDbfs = -sqnrDb;
    const tpdfFloorDbfs = rpdfFloorDbfs + 3.0103;
    const log10Levels = bits * Math.log10(2);
    const lsbStepV = (2 * Math.SQRT2 * v.fullScaleVrms) / Math.pow(2, bits);
    const fullScaleDbu = 20 * Math.log10(v.fullScaleVrms / 0.7746);
    const analogFloorDbfs = v.analogPreampNoiseDbu - fullScaleDbu;
    const effectiveDrDb = Math.min(-tpdfFloorDbfs, -analogFloorDbfs);
    const enobBits = (effectiveDrDb - 1.7609) / 6.0206;
    const digitalNoiseMarginDb = analogFloorDbfs - tpdfFloorDbfs;
    const busKbps = (bits * sr * ch) / 1000;
    const mbPerMinute = (busKbps * 60) / 8000;
    const madi64UtilPct = (ch / 64) * 100;
    return {
      theoreticalSqnrDb: r(sqnrDb, 2),
      rpdfNoiseFloorDbfs: r(rpdfFloorDbfs, 2),
      tpdfDitherFloorDbfs: r(tpdfFloorDbfs, 2),
      quantizationLevelsLog10: r(log10Levels, 4),
      lsbStepMicrovolts: r(lsbStepV * 1e6, 5),
      effectiveSystemDrDb: r(effectiveDrDb, 2),
      effectiveNumBitsEnob: r(enobBits, 2),
      ditherBelowAnalogDb: r(digitalNoiseMarginDb, 2),
      pcmBusBitrateKbps: r(busKbps, 1),
      storageMbPerMinute: r(mbPerMinute, 2),
      madi64ChannelUtilPct: r(madi64UtilPct, 2),
      domainVerified: sqnrDb > 40 && busKbps > 0 && enobBits > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
