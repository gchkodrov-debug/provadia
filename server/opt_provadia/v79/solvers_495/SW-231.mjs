// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-231 | Lane: LANE_16_AUTO_EV_RAIL | Algorithm: EV_ROAD_LOAD_RANGE_OBD2_CAN_CRC15_231
// Title: #231 (SUITE-AUTO-1M-10M) — SUITE-AUTO-1M-10M ($1M-$10M Automotive Diagnostics, CAN/OBD-II, EV Battery Pack & Short-Line Rail Yard Tools)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

function computeCan20bCrc15(payloadBytes) {
  const buf = Buffer.isBuffer(payloadBytes) ? payloadBytes : Buffer.from(String(payloadBytes), 'utf8');
  let crc = 0;
  for (const byte of buf) {
    for (let bit = 7; bit >= 0; bit--) {
      const crcNext = ((byte >> bit) & 1) ^ ((crc >> 14) & 1);
      crc = (crc << 1) & 0x7fff;
      if (crcNext) crc ^= 0x4599;
    }
  }
  return { crc15Hex: '0x' + crc.toString(16).padStart(4, '0'), bytesHashed: buf.length };
}

export const SKU_META = Object.freeze({
  "skuId": "SW-231",
  "safeSku": "SW-231",
  "title": "#231 (SUITE-AUTO-1M-10M) — SUITE-AUTO-1M-10M ($1M-$10M Automotive Diagnostics, CAN/OBD-II, EV Battery Pack & Short-Line Rail Yard Tools)",
  "lane": "LANE_16_AUTO_EV_RAIL",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 3999,
  "domainAlgorithm": "EV_ROAD_LOAD_RANGE_OBD2_CAN_CRC15_231",
  "strata4": [
    "AERO + ROLLING ROAD LOAD",
    "BATTERY POWER + C-RATE",
    "RANGE + SPEED SENSITIVITY",
    "OBD-II PID 0x0D CAN CRC-15"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "packKwh",
      "label": "Battery Pack (kWh)",
      "def": 75
    },
    {
      "k": "speedKmh",
      "label": "Vehicle/Rail Speed (km/h)",
      "def": 110
    }
  ],
  "inputConstraints": [
    {
      "k": "packKwh",
      "type": "number",
      "min": 1,
      "max": 1000,
      "unit": "kWh nominal pack",
      "integer": false
    },
    {
      "k": "speedKmh",
      "type": "number",
      "min": 5,
      "max": 400,
      "unit": "km/h steady cruise",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "massKg",
      "label": "Vehicle test mass",
      "def": 2100,
      "min": 300,
      "max": 60000,
      "unit": "kg",
      "integer": false
    },
    {
      "k": "cd",
      "label": "Drag coefficient",
      "def": 0.28,
      "min": 0.15,
      "max": 1.2,
      "unit": "-",
      "integer": false
    },
    {
      "k": "frontalAreaM2",
      "label": "Frontal area",
      "def": 2.4,
      "min": 1,
      "max": 12,
      "unit": "m2",
      "integer": false
    },
    {
      "k": "crr",
      "label": "Rolling resistance coefficient",
      "def": 0.009,
      "min": 0.001,
      "max": 0.05,
      "unit": "-",
      "integer": false
    },
    {
      "k": "drivetrainEff",
      "label": "Battery-to-wheel efficiency",
      "def": 0.88,
      "min": 0.5,
      "max": 0.99,
      "unit": "-",
      "integer": false
    },
    {
      "k": "usablePct",
      "label": "Usable pack fraction",
      "def": 92,
      "min": 50,
      "max": 100,
      "unit": "%",
      "integer": false
    },
    {
      "k": "auxKw",
      "label": "Auxiliary load",
      "def": 0.8,
      "min": 0,
      "max": 30,
      "unit": "kW",
      "integer": false
    },
    {
      "k": "packVoltage",
      "label": "Pack nominal voltage",
      "def": 400,
      "min": 48,
      "max": 1000,
      "unit": "V",
      "integer": false
    }
  ],
  "outputUnits": {},
  "exampleInputs": [
    {
      "packKwh": 75,
      "speedKmh": 110
    },
    {
      "packKwh": 101.25,
      "speedKmh": 88
    },
    {
      "packKwh": 52.5,
      "speedKmh": 165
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
    const RHO = 1.2, G = 9.81;
    const battKw = (kmh) => {
      const s = kmh / 3.6;
      const fA = 0.5 * RHO * v.cd * v.frontalAreaM2 * s * s, fR = v.crr * v.massKg * G;
      return { fA, fR, kw: (fA + fR) * s / 1000 / v.drivetrainEff + v.auxKw };
    };
    const p = battKw(v.speedKmh);
    const whPerKm = p.kw * 1000 / v.speedKmh;
    const usableKwh = v.packKwh * v.usablePct / 100;
    const rangeKm = usableKwh * 1000 / whPerKm;
    const rangeAt = (kmh) => usableKwh * 1000 / (battKw(kmh).kw * 1000 / kmh);
    const sens = (rangeAt(v.speedKmh + 1) - rangeAt(v.speedKmh - 1)) / 2;
    const pidSpeed = Math.min(255, Math.round(v.speedKmh));
    const socByte = Math.min(255, Math.round(usableKwh / v.packKwh * 255));
    const frame = Buffer.from([0x07, 0xE8, 0x04, 0x41, 0x0D, pidSpeed, 0x5B, socByte]);
    const crc = computeCan20bCrc15(frame);
    return {
      aeroDragN: r(p.fA, 2),
      totalRoadLoadN: r(p.fA + p.fR, 2),
      batteryPowerKw: r(p.kw, 3),
      consumptionWhPerKm: r(whPerKm, 2),
      usableEnergyKwh: r(usableKwh, 3),
      estimatedRangeKm: r(rangeKm, 1),
      timeToEmptyH: r(usableKwh / p.kw, 3),
      dischargeCRate: r(p.kw / v.packKwh, 4),
      packCurrentA: r(p.kw * 1000 / v.packVoltage, 2),
      rangeSensitivityKmPerKmh: r(sens, 4),
      obd2SpeedPidByte: pidSpeed,
      canFrameHex: frame.toString('hex'),
      canCrc15Hex: crc.crc15Hex,
      domainVerified: rangeKm > 0 && p.kw > 0 && crc.bytesHashed === 8
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
