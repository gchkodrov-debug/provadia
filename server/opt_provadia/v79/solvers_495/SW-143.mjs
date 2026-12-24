// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-143 | Lane: LANE_10_HEXA_ALPHABET_MATH | Algorithm: HEXA_CLIFFORD_CL30_RATIONAL_MODINV
// Title: #143 — PROVADIA Software #143 — Hexa-Alphabet Hyperdimensional Omni-Forge (Ultimate All-In-One Super-Package v1.0.0)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-143",
  "safeSku": "SW-143",
  "title": "#143 — PROVADIA Software #143 — Hexa-Alphabet Hyperdimensional Omni-Forge (Ultimate All-In-One Super-Package v1.0.0)",
  "lane": "LANE_10_HEXA_ALPHABET_MATH",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 1999,
  "domainAlgorithm": "HEXA_CLIFFORD_CL30_RATIONAL_MODINV",
  "strata4": [
    "BIGINT EUCLID & CF",
    "MODULAR INVERSE GF(M)",
    "CL(3,0) ROTOR SANDWICH",
    "RODRIGUES CROSS-CHECK"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "angleDeg",
      "label": "Clifford Cl(3,0) Angle (deg)",
      "def": 45
    },
    {
      "k": "numP",
      "label": "Exact Rational Numerator",
      "def": 840000
    }
  ],
  "inputConstraints": [
    {
      "k": "angleDeg",
      "type": "number",
      "min": -3600,
      "max": 3600,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "numP",
      "type": "number",
      "min": 1,
      "max": 1000000000000,
      "unit": "numerator",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "denomQ",
      "label": "Rational denominator q",
      "def": 315000,
      "min": 1,
      "max": 1000000000000,
      "unit": "denominator",
      "integer": true
    },
    {
      "k": "axisX",
      "label": "Rotation axis X",
      "def": 0.3,
      "min": -10,
      "max": 10,
      "unit": "u",
      "integer": false
    },
    {
      "k": "axisY",
      "label": "Rotation axis Y",
      "def": 0.6,
      "min": -10,
      "max": 10,
      "unit": "u",
      "integer": false
    },
    {
      "k": "axisZ",
      "label": "Rotation axis Z",
      "def": 0.74,
      "min": -10,
      "max": 10,
      "unit": "u",
      "integer": false
    },
    {
      "k": "vecX",
      "label": "Target vector X",
      "def": 1,
      "min": -100,
      "max": 100,
      "unit": "m",
      "integer": false
    },
    {
      "k": "vecY",
      "label": "Target vector Y",
      "def": 0.5,
      "min": -100,
      "max": 100,
      "unit": "m",
      "integer": false
    },
    {
      "k": "vecZ",
      "label": "Target vector Z",
      "def": -0.25,
      "min": -100,
      "max": 100,
      "unit": "m",
      "integer": false
    },
    {
      "k": "primeMod",
      "label": "Prime modulus for inverse",
      "def": 1000000007,
      "min": 101,
      "max": 2147483647,
      "unit": "mod",
      "integer": true
    }
  ],
  "outputUnits": {
    "rationalScaledVectorNorm": "m",
    "so3RotationMatrixTrace": "trace",
    "rotorScalarCosHalf": "unit"
  },
  "exampleInputs": [
    {
      "angleDeg": 45,
      "numP": 840000
    },
    {
      "angleDeg": 60.75,
      "numP": 672000
    },
    {
      "angleDeg": 31.5,
      "numP": 1260000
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
    const euclidGcd = (aIn, bIn) => {
      let a = aIn, b = bIn, steps = 0;
      const quotients = [];
      while (b !== 0n) {
        quotients.push(a / b);
        const t = a % b; a = b; b = t; steps++;
      }
      return { g: a, steps, quotients };
    };
    const modInvBig = (aIn, m) => {
      let t = 0n, nt = 1n, r0 = m, nr = ((aIn % m) + m) % m;
      if (nr === 0n) return 0n;
      while (nr !== 0n) {
        const q = r0 / nr;
        [t, nt] = [nt, t - q * nt];
        [r0, nr] = [nr, r0 - q * nr];
      }
      if (r0 > 1n) return 0n;
      return t < 0n ? t + m : t;
    };
    const pBig = BigInt(v.numP), qBig = BigInt(v.denomQ), mBig = BigInt(v.primeMod);
    const { g, steps, quotients } = euclidGcd(pBig, qBig);
    const pRed = pBig / g, qRed = qBig / g;
    const invP = modInvBig(pBig, mBig);
    const rationalRatio = Number(pRed) / Number(qRed);
    const th = (v.angleDeg * Math.PI) / 180;
    const normAxis = Math.hypot(v.axisX, v.axisY, v.axisZ) || 1;
    const ux = v.axisX / normAxis, uy = v.axisY / normAxis, uz = v.axisZ / normAxis;
    // Clifford Cl(3,0) rotor R = s - sin(th/2)*(ux*e23 + uy*e31 + uz*e12)
    const s = Math.cos(th / 2), sn = Math.sin(th / 2);
    const b1 = -sn * ux, b2 = -sn * uy, b3 = -sn * uz;
    // Exact sandwich product v' = R v R~ = v + s*(2*q x v) + q x (2*q x v)
    const qx = -b1, qy = -b2, qz = -b3;
    const tx = 2 * (qy * v.vecZ - qz * v.vecY);
    const ty = 2 * (qz * v.vecX - qx * v.vecZ);
    const tz = 2 * (qx * v.vecY - qy * v.vecX);
    const rx = v.vecX + s * tx + (qy * tz - qz * ty);
    const ry = v.vecY + s * ty + (qz * tx - qx * tz);
    const rz = v.vecZ + s * tz + (qx * ty - qy * tx);
    // Rodrigues cross-check
    const c = Math.cos(th), si = Math.sin(th);
    const dotUV = ux * v.vecX + uy * v.vecY + uz * v.vecZ;
    const rodX = v.vecX * c + (uy * v.vecZ - uz * v.vecY) * si + ux * dotUV * (1 - c);
    const rodY = v.vecY * c + (uz * v.vecX - ux * v.vecZ) * si + uy * dotUV * (1 - c);
    const rodZ = v.vecZ * c + (ux * v.vecY - uy * v.vecX) * si + uz * dotUV * (1 - c);
    const resErr = Math.hypot(rx - rodX, ry - rodY, rz - rodZ);
    const traceSo3 = 1 + 2 * c;
    const rotorNormSq = s * s + b1 * b1 + b2 * b2 + b3 * b3;
    const turnFrac = Math.abs(v.angleDeg / 360);
    const cfApproxErr = Math.abs(rationalRatio - turnFrac);
    const scaledNorm = Math.hypot(rodX, rodY, rodZ) * rationalRatio;
    return {
      gcdValue: g.toString(),
      exactRationalReduced: pRed.toString() + '/' + qRed.toString(),
      euclideanSteps: steps,
      rationalDecimalValue: r(rationalRatio, 6),
      modInverseModPrime: invP.toString(),
      rotorScalarCosHalf: r(s, 6),
      rotorBivectorNormSinHalf: r(Math.hypot(b1, b2, b3), 6),
      rotatedVecCl30X: r(rx, 6),
      rotatedVecCl30Y: r(ry, 6),
      rotatedVecCl30Z: r(rz, 6),
      so3RotationMatrixTrace: r(traceSo3, 6),
      rationalScaledVectorNorm: r(scaledNorm, 5),
      angleTurnVsRationalGap: r(cfApproxErr, 6),
      domainVerified: Math.abs(1 - rotorNormSq) < 1e-12 && ((pBig * invP) % mBig === 1n || pBig % mBig === 0n) && resErr < 1e-10
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
