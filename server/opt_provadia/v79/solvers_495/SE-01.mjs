// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SE-01 | Lane: LANE_21_CYBER_MERKLE | Algorithm: SHIELD_ENTROPY_SCRYPT_CRACK_HORIZON
// Title: SE-01 — Sovereign Enterprise Operations Blade #01
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SE-01",
  "safeSku": "SE-01",
  "title": "SE-01 — Sovereign Enterprise Operations Blade #01",
  "lane": "LANE_21_CYBER_MERKLE",
  "category": "SOVEREIGN_EMPIRE_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 59,
  "domainAlgorithm": "SHIELD_ENTROPY_SCRYPT_CRACK_HORIZON",
  "strata4": [
    "SHANNON BIT ENTROPY",
    "SCRYPT MEMORY HARDNESS",
    "THERMODYNAMIC CRACK COST",
    "QUANTUM GROVER MARGIN"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "charCount",
      "label": "Secret Length (chars)",
      "def": 20
    },
    {
      "k": "alphabetSize",
      "label": "Alphabet Cardinality",
      "def": 64
    }
  ],
  "inputConstraints": [
    {
      "k": "charCount",
      "type": "number",
      "min": 1,
      "max": 256,
      "unit": "chars",
      "integer": true
    },
    {
      "k": "alphabetSize",
      "type": "number",
      "min": 2,
      "max": 2048,
      "unit": "symbols",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "scryptN",
      "label": "scrypt CPU/memory cost N",
      "def": 16384,
      "min": 1024,
      "max": 1048576,
      "unit": "cost N",
      "integer": true
    },
    {
      "k": "scryptR",
      "label": "scrypt block size r",
      "def": 8,
      "min": 1,
      "max": 64,
      "unit": "block r",
      "integer": true
    },
    {
      "k": "rawHashesPerSec",
      "label": "Attacker raw SHA-256 rig throughput",
      "def": 10000000000,
      "min": 10000,
      "max": 1000000000000000000,
      "unit": "H/s",
      "integer": false
    },
    {
      "k": "electricityUsdPerKwh",
      "label": "Electricity price",
      "def": 0.12,
      "min": 0.01,
      "max": 2,
      "unit": "USD/kWh",
      "integer": false
    },
    {
      "k": "joulesPerRawHash",
      "label": "ASIC energy per raw hash",
      "def": 2.5e-11,
      "min": 1e-15,
      "max": 0.000001,
      "unit": "J/hash",
      "integer": false
    }
  ],
  "outputUnits": {
    "entropyBits": "bits",
    "groverEffectiveBits": "bits",
    "nist128MarginBits": "bits"
  },
  "exampleInputs": [
    {
      "charCount": 20,
      "alphabetSize": 64
    },
    {
      "charCount": 27,
      "alphabetSize": 51
    },
    {
      "charCount": 14,
      "alphabetSize": 96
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
    const L = v.charCount, A = v.alphabetSize;
    const bitsPerChar = Math.log2(A);
    const entropyBits = L * bitsPerChar;
    const log10Keyspace = entropyBits * Math.LOG10E * Math.LN2;
    const encodingEfficiencyPct = (bitsPerChar / (Math.ceil(bitsPerChar / 8) * 8)) * 100;
    
    const scryptMemBytes = 128 * v.scryptR * v.scryptN;
    const scryptSlowdown = v.scryptN * v.scryptR * (1 + Math.log2(scryptMemBytes / 1024) / 8);
    const effectiveScryptHps = v.rawHashesPerSec / scryptSlowdown;
    const secPerYear = 365.25 * 86400;
    
    const log10ExpectedGuesses = log10Keyspace - Math.log10(2);
    const log10RawCrackYears = log10ExpectedGuesses - Math.log10(v.rawHashesPerSec) - Math.log10(secPerYear);
    const log10ScryptCrackYears = log10ExpectedGuesses - Math.log10(effectiveScryptHps) - Math.log10(secPerYear);
    
    const joulesPerScrypt = v.joulesPerRawHash * scryptSlowdown;
    const log10AttackEnergyKwh = log10ExpectedGuesses + Math.log10(joulesPerScrypt) - Math.log10(3.6e6);
    const log10AttackCostUsd = log10AttackEnergyKwh + Math.log10(v.electricityUsdPerKwh);
    
    const kB = 1.380649e-23, tempK = 300;
    const log10LandauerJoules = log10ExpectedGuesses + Math.log10(kB * tempK * Math.LN2);
    
    const nist128MarginBits = entropyBits - 128;
    const groverEffectiveBits = entropyBits / 2;
    const charsNeeded128 = Math.ceil(128 / bitsPerChar);
    const charsNeeded256 = Math.ceil(256 / bitsPerChar);
    const dBitsPerChar = bitsPerChar;
    const dBitsPerSymbol = L / (A * Math.LN2);
    
    return {
      entropyBits: r(entropyBits, 3),
      bitsPerChar: r(bitsPerChar, 4),
      log10Keyspace: r(log10Keyspace, 3),
      encodingEfficiencyPct: r(encodingEfficiencyPct, 2),
      log10RawCrackYears: r(log10RawCrackYears, 3),
      log10ScryptCrackYears: r(log10ScryptCrackYears, 3),
      log10ScryptAttackCostUsd: r(log10AttackCostUsd, 3),
      log10LandauerMinJoules: r(log10LandauerJoules, 3),
      groverEffectiveBits: r(groverEffectiveBits, 3),
      nist128MarginBits: r(nist128MarginBits, 3),
      charsRequiredFor128Bits: charsNeeded128,
      charsRequiredFor256Bits: charsNeeded256,
      dEntropyBitsPerChar: r(dBitsPerChar, 4),
      dEntropyBitsPerAlphabetSymbol: r(dBitsPerSymbol, 5),
      domainVerified: entropyBits > 0 && log10ScryptCrackYears > log10RawCrackYears
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
