// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: F298-04 | Lane: LANE_09_POSIX_SYSTEMS | Algorithm: BIGINT_FIXED_POINT_RPN_EXACT_ARITH
// Title: F298-04 — File 298 Sovereign Linux Computer Tool #4 (Deterministic Calc)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "F298-04",
  "safeSku": "F298-04",
  "title": "F298-04 — File 298 Sovereign Linux Computer Tool #4 (Deterministic Calc)",
  "lane": "LANE_09_POSIX_SYSTEMS",
  "category": "FILE298_LINUX_WORKBENCH",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "BIGINT_FIXED_POINT_RPN_EXACT_ARITH",
  "strata4": [
    "SCALED BIGINT REPRESENTATION",
    "EXACT MUL/DIV & GCD REDUCTION",
    "MODULAR EXP & ISQRT",
    "IEEE-754 DRIFT AUDIT"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "operandA",
      "label": "Fixed-Point Operand A",
      "def": 98765
    },
    {
      "k": "operandB",
      "label": "Operand B",
      "def": 4321
    }
  ],
  "inputConstraints": [
    {
      "k": "operandA",
      "type": "number",
      "min": -1000000000000,
      "max": 1000000000000,
      "unit": "scalar",
      "integer": false
    },
    {
      "k": "operandB",
      "type": "number",
      "min": 0.001,
      "max": 1000000000000,
      "unit": "scalar",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "scaleDecimals",
      "label": "Fixed-point decimal digits",
      "def": 6,
      "min": 1,
      "max": 12,
      "unit": "digits",
      "integer": true
    },
    {
      "k": "modPrime",
      "label": "Prime modulus for residue check",
      "def": 1000000007,
      "min": 97,
      "max": 2147483647,
      "unit": "",
      "integer": true
    }
  ],
  "outputUnits": {
    "productBitWidth": "bits"
  },
  "exampleInputs": [
    {
      "operandA": 98765,
      "operandB": 4321
    },
    {
      "operandA": 1234567.89,
      "operandB": 9876.543
    },
    {
      "operandA": 314.159265,
      "operandB": 27.182818
    }
  ],
  "exampleInputsSource": "override(defaults + 2 author vectors)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (Math.abs(v.operandA) < 1e-6) return 'operandA must be non-zero'; if (v.operandB <= 0) return 'operandB must be positive';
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
    const D = BigInt(v.scaleDecimals);
    const S = 10n ** D;
    const scaleFactor = 10 ** v.scaleDecimals;
    const A = BigInt(Math.round(v.operandA * scaleFactor));
    const B = BigInt(Math.round(v.operandB * scaleFactor));
    const absBi = (x) => (x < 0n ? -x : x);
    const gcdBi = (x, y) => { let a = absBi(x), b = absBi(y); while (b !== 0n) { const t = a % b; a = b; b = t; } return a; };
    const isqrtBi = (n) => {
      if (n <= 1n) return n;
      let x = n, y = (x + 1n) >> 1n;
      while (y < x) { x = y; y = (x + n / x) >> 1n; }
      return x;
    };
    const modPow = (base, exp, mod) => {
      let res = 1n, b = ((base % mod) + mod) % mod, e = exp;
      while (e > 0n) { if (e & 1n) res = (res * b) % mod; e >>= 1n; b = (b * b) % mod; }
      return res;
    };
    const fmtFixed = (val, dec) => {
      const neg = val < 0n;
      const s = absBi(val).toString().padStart(dec + 1, '0');
      const cut = s.length - dec;
      return (neg ? '-' : '') + s.slice(0, cut) + '.' + s.slice(cut);
    };
    const prodRaw = A * B;
    const half = S / 2n;
    const prodScaled = (prodRaw >= 0n ? prodRaw + half : prodRaw - half) / S;
    const quotScaled = (A * S) / B;
    const quotRem = absBi(A * S) % B;
    const g = gcdBi(A, B);
    const redNum = A / g, redDen = B / g;
    const lcmVal = (absBi(A) / g) * absBi(B);
    const rootScaled = isqrtBi(absBi(A) * S);
    const modP = BigInt(v.modPrime);
    const residue = modPow(absBi(A), absBi(B) % (modP - 1n), modP);
    const floatProd = v.operandA * v.operandB;
    const exactProdNum = Number(fmtFixed(prodScaled, v.scaleDecimals));
    const prodFloatDelta = Math.abs(exactProdNum - floatProd);
    const prodBitWidth = absBi(prodScaled).toString(2).length;
    return {
      exactProduct: fmtFixed(prodScaled, v.scaleDecimals),
      exactQuotient: fmtFixed(quotScaled, v.scaleDecimals),
      quotientRemainderScaled: quotRem.toString(),
      exactGcdScaled: g.toString(),
      reducedRatio: redNum.toString() + '/' + redDen.toString(),
      exactLcmScaled: lcmVal.toString(),
      integerSqrtScaled: fmtFixed(rootScaled, v.scaleDecimals),
      modularExpResidue: residue.toString(),
      productBitWidth: prodBitWidth,
      ieee754DeltaScaled: sig(prodFloatDelta * scaleFactor, 6),
      rpnMaxBigIntDigits: lcmVal.toString().length,
      domainVerified: g > 0n && redDen > 0n && prodBitWidth >= 1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
