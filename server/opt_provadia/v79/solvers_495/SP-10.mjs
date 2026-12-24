// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SP-10 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: ISO_INVOLUTE_SPUR_GEAR_LEWIS
// Title: SP-10 — Spatial 3D, PBR & Horology Blade #10
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SP-10",
  "safeSku": "SP-10",
  "title": "SP-10 — Spatial 3D, PBR & Horology Blade #10",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "SPATIAL_3D_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "ISO_INVOLUTE_SPUR_GEAR_LEWIS",
  "strata4": [
    "PITCH & BASE CIRCLES",
    "INVOLUTE TIP THICKNESS",
    "CONTACT RATIO EPS",
    "LEWIS BENDING STRESS"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "teethZ",
      "label": "Gear Teeth Count Z",
      "def": 28
    },
    {
      "k": "moduleMm",
      "label": "Gear Module m (mm)",
      "def": 2.5
    }
  ],
  "inputConstraints": [
    {
      "k": "teethZ",
      "type": "number",
      "min": 10,
      "max": 240,
      "unit": "teeth",
      "integer": true
    },
    {
      "k": "moduleMm",
      "type": "number",
      "min": 0.2,
      "max": 25,
      "unit": "mm",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "pressureAngleDeg",
      "label": "Pressure angle alpha",
      "def": 20,
      "min": 14.5,
      "max": 25,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "matingPinionZ",
      "label": "Mating gear teeth Z2",
      "def": 18,
      "min": 10,
      "max": 120,
      "unit": "teeth",
      "integer": true
    },
    {
      "k": "faceWidthFactor",
      "label": "Face width multiplier",
      "def": 10,
      "min": 4,
      "max": 16,
      "unit": "x mod",
      "integer": false
    },
    {
      "k": "torqueNm",
      "label": "Transmitted torque",
      "def": 18,
      "min": 0.1,
      "max": 5000,
      "unit": "N*m",
      "integer": false
    },
    {
      "k": "allowableStressMpa",
      "label": "Allowable bending stress",
      "def": 180,
      "min": 30,
      "max": 800,
      "unit": "MPa",
      "integer": false
    }
  ],
  "outputUnits": {
    "pitchDiameterMm": "mm",
    "centerDistanceMm": "mm",
    "tangentialForceN": "N",
    "lewisBendingStressMpa": "MPa"
  },
  "exampleInputs": [
    {
      "teethZ": 28,
      "moduleMm": 2.5
    },
    {
      "teethZ": 38,
      "moduleMm": 2
    },
    {
      "teethZ": 20,
      "moduleMm": 3.75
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
    const alpha = (v.pressureAngleDeg * Math.PI) / 180;
    const cosA = Math.cos(alpha), sinA = Math.sin(alpha);
    const inv = (ang) => Math.tan(ang) - ang;
    const evalGear = (z, mod) => {
      const pitchD = z * mod;
      const baseD = pitchD * cosA;
      const outerD = (z + 2) * mod;
      const rootD = (z - 2.5) * mod;
      const circPitch = Math.PI * mod;
      const basePitch = circPitch * cosA;
      const pitchToothMm = circPitch / 2;
      const tipAlpha = Math.acos(Math.min(1, baseD / outerD));
      const tipToothMm = outerD * (pitchToothMm / pitchD + inv(alpha) - inv(tipAlpha));
      const r1 = pitchD / 2, r2 = (v.matingPinionZ * mod) / 2;
      const ra1 = outerD / 2, ra2 = r2 + mod;
      const rb1 = baseD / 2, rb2 = r2 * cosA;
      const loA = Math.sqrt(Math.max(0, ra1 * ra1 - rb1 * rb1)) + Math.sqrt(Math.max(0, ra2 * ra2 - rb2 * rb2)) - (r1 + r2) * sinA;
      const contactRatio = loA / basePitch;
      const minUndercutZ = 2 / (sinA * sinA);
      const faceWidthMm = v.faceWidthFactor * mod;
      const tangentialN = (v.torqueNm * 2000) / pitchD;
      const radialN = tangentialN * Math.tan(alpha);
      const lewisY = Math.max(0.12, 0.484 - 2.87 / z);
      const bendingMpa = tangentialN / (faceWidthMm * mod * lewisY);
      return { pitchD, baseD, outerD, rootD, tipToothMm, centerDist: r1 + r2, contactRatio, minUndercutZ, tangentialN, radialN, lewisY, bendingMpa, sf: v.allowableStressMpa / bendingMpa };
    };
    const g = evalGear(v.teethZ, v.moduleMm);
    const gPlus = evalGear(v.teethZ, v.moduleMm + 0.1);
    const dStressDMod = (gPlus.bendingMpa - g.bendingMpa) / 0.1;
    return {
      pitchDiameterMm: r(g.pitchD, 3),
      baseCircleMm: r(g.baseD, 3),
      outerDiameterMm: r(g.outerD, 3),
      rootDiameterMm: r(g.rootD, 3),
      centerDistanceMm: r(g.centerDist, 3),
      tipToothThicknessMm: r(g.tipToothMm, 3),
      contactRatioEps: r(g.contactRatio, 4),
      undercutMarginTeeth: r(v.teethZ - g.minUndercutZ, 2),
      tangentialForceN: r(g.tangentialN, 2),
      radialForceN: r(g.radialN, 2),
      lewisFormFactorY: r(g.lewisY, 4),
      lewisBendingStressMpa: r(g.bendingMpa, 2),
      bendingSafetyFactor: r(g.sf, 3),
      dStressMpaPerMmMod: r(dStressDMod, 2),
      domainVerified: g.rootD > 0 && g.tipToothMm > 0.2 * v.moduleMm && g.contactRatio > 1.0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
