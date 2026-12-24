// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-563 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: CAM_PRESSURE_ANGLE_SIDE_THRUST_563
// Title: Software #563 — PROVADIA OneJobKitsBezier Cam Profile Generator v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-563",
  "safeSku": "OJK-INST-563",
  "title": "Software #563 — PROVADIA OneJobKitsBezier Cam Profile Generator v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 149,
  "domainAlgorithm": "CAM_PRESSURE_ANGLE_SIDE_THRUST_563",
  "strata4": [
    "SHM RISE PROFILE",
    "PRESSURE ANGLE SWEEP",
    "GUIDE FRICTION & POWER",
    "OJK-563 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "liftMm",
      "label": "Max Cam Lift (mm)",
      "def": 21.5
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
      "def": 135,
      "min": 55,
      "max": 180,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "baseRadiusMm",
      "label": "Base circle radius",
      "def": 30,
      "min": 15,
      "max": 120,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "rollerRadiusMm",
      "label": "Roller radius",
      "def": 9,
      "min": 3,
      "max": 35,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "offsetMm",
      "label": "Follower eccentricity offset",
      "def": 2.5,
      "min": -15,
      "max": 15,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "guideFrictionMu",
      "label": "Follower guide friction coeff",
      "def": 0.08,
      "min": 0.01,
      "max": 0.35,
      "unit": "ratio",
      "integer": false
    },
    {
      "k": "axialLoadN",
      "label": "Peak spring+gas axial load",
      "def": 450,
      "min": 50,
      "max": 4000,
      "unit": "N",
      "integer": false
    },
    {
      "k": "followerMassG",
      "label": "Follower mass",
      "def": 150,
      "min": 20,
      "max": 1200,
      "unit": "g",
      "integer": false
    }
  ],
  "outputUnits": {
    "maxPressureAngleDeg": "deg",
    "peakGuideSideLoadN": "N",
    "meanGuideFrictionPowerW": "W",
    "peakCamDriveTorqueNm": "N*m",
    "minBaseRadiusFor30DegMm": "mm"
  },
  "exampleInputs": [
    {
      "liftMm": 21.5,
      "rpm": 1800
    },
    {
      "liftMm": 29.025,
      "rpm": 1440
    },
    {
      "liftMm": 15.05,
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
    const solvePa = (liftMm, rpm) => {
      const beta = (v.riseAngleDeg * Math.PI) / 180;
      const omega = (2 * Math.PI * rpm) / 60;
      const rp = Math.sqrt(Math.max(1, Math.pow(v.baseRadiusMm + v.rollerRadiusMm, 2) - v.offsetMm * v.offsetMm));
      const mKg = v.followerMassG * 0.001;
      let maxPhiRad = 0, maxSideN = 0, maxTorqueNm = 0, sumFricW = 0;
      const steps = 180;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const yMm = 0.5 * liftMm * (1 - Math.cos(Math.PI * u));
        const vPerRadMm = 0.5 * liftMm * (Math.PI / beta) * Math.sin(Math.PI * u);
        const aPerRad2Mm = 0.5 * liftMm * Math.pow(Math.PI / beta, 2) * Math.cos(Math.PI * u);
        const phi = Math.atan((vPerRadMm - v.offsetMm) / (rp + yMm));
        const absPhi = Math.abs(phi);
        if (absPhi > maxPhiRad) maxPhiRad = absPhi;
        const dynAxialN = Math.max(20, v.axialLoadN * (0.5 + 0.5 * (yMm / liftMm)) + mKg * aPerRad2Mm * 0.001 * omega * omega);
        const sideN = dynAxialN * Math.tan(absPhi);
        if (sideN > maxSideN) maxSideN = sideN;
        const velMs = vPerRadMm * 0.001 * omega;
        sumFricW += v.guideFrictionMu * sideN * Math.abs(velMs);
        const torqueNm = dynAxialN * (vPerRadMm * 0.001);
        if (Math.abs(torqueNm) > maxTorqueNm) maxTorqueNm = Math.abs(torqueNm);
      }
      const meanFricW = sumFricW / (steps + 1);
      const maxPhiDeg = (maxPhiRad * 180) / Math.PI;
      const reqBaseMm = Math.max(0, (0.5 * liftMm * (Math.PI / beta) - v.offsetMm) / Math.tan((30 * Math.PI) / 180) - v.rollerRadiusMm - 0.5 * liftMm);
      return { maxPhiDeg, maxSideN, maxTorqueNm, meanFricW, reqBaseMm, marginMm: v.baseRadiusMm - reqBaseMm };
    };
    const p = solvePa(v.liftMm, v.rpm);
    const pLift = solvePa(v.liftMm + 1, v.rpm);
    const pRpm = solvePa(v.liftMm, v.rpm + 100);
    return {
      maxPressureAngleDeg: r(p.maxPhiDeg, 3),
      peakGuideSideLoadN: r(p.maxSideN, 2),
      meanGuideFrictionPowerW: r(p.meanFricW, 3),
      peakCamDriveTorqueNm: r(p.maxTorqueNm, 3),
      minBaseRadiusFor30DegMm: r(p.reqBaseMm, 3),
      baseCircleMarginMm: r(p.marginMm, 3),
      angleLimitMarginDeg: r(30 - p.maxPhiDeg, 3),
      pressureAngleSensDegPerMm: r(pLift.maxPhiDeg - p.maxPhiDeg, 4),
      sideLoadSensNPer100Rpm: r(pRpm.maxSideN - p.maxSideN, 3),
      domainVerified: p.maxPhiDeg > 0 && p.maxPhiDeg < 75 && p.maxSideN >= 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
