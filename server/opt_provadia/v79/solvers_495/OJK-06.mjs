// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-06 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: OJK06_BIP39_ENTROPY_SHAMIR_GF256_QUORUM
// Title: OneJobKits #06 — Non-Custodial Hardware & Cold-Wallet Safety Kit
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import crypto from 'node:crypto';
import { performance } from 'node:perf_hooks';

function gfMul(a, b) {
  let p = 0, x = a & 0xff, y = b & 0xff;
  for (let i = 0; i < 8; i++) { if (y & 1) p ^= x; const hi = x & 0x80; x = (x << 1) & 0xff; if (hi) x ^= 0x1b; y >>= 1; }
  return p;
}
function gfInv(a) { let res = 1, base = a & 0xff, e = 254; while (e > 0) { if (e & 1) res = gfMul(res, base); base = gfMul(base, base); e >>= 1; } return res; }
function executeRealShamirGf256(secretText, thresholdT = 3, totalSharesN = 5) {
  const secret = Buffer.from(String(secretText), 'utf8');
  const seed = crypto.createHash('sha256').update(secret).digest();
  const shares = Array.from({ length: totalSharesN }, (_, idx) => ({ x: idx + 1, y: Buffer.alloc(secret.length) }));
  for (let b = 0; b < secret.length; b++) {
    const coeffs = [secret[b]];
    for (let c = 1; c < thresholdT; c++) coeffs.push(seed[(b * 7 + c * 13) % seed.length] || 1);
    for (let s = 0; s < totalSharesN; s++) { let val = 0; for (let c = coeffs.length - 1; c >= 0; c--) val = gfMul(val, shares[s].x) ^ coeffs[c]; shares[s].y[b] = val; }
  }
  const subset = shares.slice(shares.length - thresholdT);
  const rec = Buffer.alloc(secret.length);
  for (let b = 0; b < secret.length; b++) {
    let sum = 0;
    for (let i = 0; i < thresholdT; i++) {
      let numL = 1, denL = 1;
      for (let j = 0; j < thresholdT; j++) { if (i !== j) { numL = gfMul(numL, subset[j].x); denL = gfMul(denL, subset[i].x ^ subset[j].x); } }
      sum ^= gfMul(subset[i].y[b], gfMul(numL, gfInv(denL)));
    }
    rec[b] = sum;
  }
  // Insufficient quorum (t-1 shares) must NOT reconstruct the secret.
  const under = shares.slice(0, Math.max(1, thresholdT - 1));
  const recUnder = Buffer.alloc(secret.length);
  for (let b = 0; b < secret.length; b++) {
    let sum = 0;
    for (let i = 0; i < under.length; i++) {
      let numL = 1, denL = 1;
      for (let j = 0; j < under.length; j++) { if (i !== j) { numL = gfMul(numL, under[j].x); denL = gfMul(denL, under[i].x ^ under[j].x); } }
      sum ^= gfMul(under[i].y[b], gfMul(numL, gfInv(denL)));
    }
    recUnder[b] = sum;
  }
  return { thresholdT, totalSharesN, secretBytes: secret.length, reconstructedExactMatch: Buffer.compare(secret, rec) === 0, underQuorumLeaksSecret: Buffer.compare(secret, recUnder) === 0, shareYSha256: crypto.createHash('sha256').update(Buffer.concat(shares.map((s) => s.y))).digest('hex') };
}

export const SKU_META = Object.freeze({
  "skuId": "OJK-06",
  "safeSku": "OJK-06",
  "title": "OneJobKits #06 — Non-Custodial Hardware & Cold-Wallet Safety Kit",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_PDF",
  "track": "NON_WEB3",
  "priceUsd": 29,
  "domainAlgorithm": "OJK06_BIP39_ENTROPY_SHAMIR_GF256_QUORUM",
  "strata4": [
    "BIP-39 ENTROPY BITS",
    "BRUTE-FORCE LOG10 YRS",
    "QUORUM LOSS PROB",
    "GF(256) SHAMIR SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "seedWords",
      "label": "BIP-39 Word Count",
      "def": 24
    },
    {
      "k": "quorumT",
      "label": "Hardware Quorum",
      "def": 3
    }
  ],
  "inputConstraints": [
    {
      "k": "seedWords",
      "type": "number",
      "min": 12,
      "max": 48,
      "unit": "BIP-39 words",
      "integer": true
    },
    {
      "k": "quorumT",
      "type": "number",
      "min": 2,
      "max": 5,
      "unit": "threshold signers t",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "totalSignersN",
      "label": "Total hardware cosigners n",
      "def": 5,
      "min": 3,
      "max": 9,
      "unit": "",
      "integer": true
    },
    {
      "k": "passphraseLen",
      "label": "BIP-39 passphrase characters",
      "def": 0,
      "min": 0,
      "max": 64,
      "unit": "",
      "integer": true
    },
    {
      "k": "deviceLossRateYr",
      "label": "Annual single-device loss probability",
      "def": 0.04,
      "min": 0.001,
      "max": 0.3,
      "unit": "prob/yr",
      "integer": false
    },
    {
      "k": "deviceTheftRateYr",
      "label": "Annual single-device compromise rate",
      "def": 0.015,
      "min": 0.001,
      "max": 0.2,
      "unit": "prob/yr",
      "integer": false
    },
    {
      "k": "hashRateLog10",
      "label": "Attacker brute-force rate exponent",
      "def": 12,
      "min": 3,
      "max": 24,
      "unit": "log10(H/s)",
      "integer": false
    }
  ],
  "outputUnits": {
    "bip39EntropyBits": "bits",
    "effectiveSecurityBits": "bits",
    "annualPermanentLossProbPct": "%",
    "annualQuorumTheftProbPct": "%"
  },
  "exampleInputs": [
    {
      "seedWords": 24,
      "quorumT": 3
    },
    {
      "seedWords": 15,
      "quorumT": 2
    },
    {
      "seedWords": 18,
      "quorumT": 4
    }
  ],
  "exampleInputsSource": "override(defaults + 2 author vectors)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.seedWords % 3 !== 0) return 'seedWords must be a multiple of 3 (12, 15, 18, 21, 24...)'; if (v.quorumT > v.totalSignersN) return 'quorumT cannot exceed totalSignersN';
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
    const words = v.seedWords, t = v.quorumT, n = v.totalSignersN;
    const totalMnemonicBits = words * 11;
    const checksumBits = totalMnemonicBits / 33;
    const entropyBits = totalMnemonicBits - checksumBits;
    const passphraseBits = v.passphraseLen * Math.log2(94);
    const effSecurityBits = entropyBits + passphraseBits;
    const log10CrackYears = (effSecurityBits - 1) * Math.log10(2) - v.hashRateLog10 - Math.log10(31557600);
    const choose = (a, b) => {
      let res = 1;
      for (let i = 1; i <= b; i++) res = (res * (a - i + 1)) / i;
      return res;
    };
    const validSigningSets = choose(n, t);
    let probLoss = 0;
    for (let k = n - t + 1; k <= n; k++) {
      probLoss += choose(n, k) * Math.pow(v.deviceLossRateYr, k) * Math.pow(1 - v.deviceLossRateYr, n - k);
    }
    let probTheft = 0;
    for (let k = t; k <= n; k++) {
      probTheft += choose(n, k) * Math.pow(v.deviceTheftRateYr, k) * Math.pow(1 - v.deviceTheftRateYr, n - k);
    }
    const secretTag = 'BIP39_' + words + '_Q' + t + 'OF' + n;
    const shamir = executeRealShamirGf256(secretTag, t, n);
    const shareFingerprintHex = shamir.shareYSha256.slice(0, 16);
    const expectedSecurityBitsNext = ((words + 3) * 11 * 32) / 33;
    return {
      bip39EntropyBits: entropyBits,
      checksumBits,
      effectiveSecurityBits: r(effSecurityBits, 2),
      crackTimeLog10Years: r(log10CrackYears, 2),
      validQuorumCombinations: validSigningSets,
      annualPermanentLossProbPct: sig(probLoss * 100, 4),
      annualQuorumTheftProbPct: sig(probTheft * 100, 4),
      maxFaultsTolerated: n - t,
      gf256LagrangeOps: shamir.secretBytes * t * t,
      shamirShareFingerprintHex: shareFingerprintHex,
      securityMarginOver128Bits: r(effSecurityBits - 128, 2),
      domainVerified: shamir.reconstructedExactMatch && !shamir.underQuorumLeaksSecret && entropyBits >= 128
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
