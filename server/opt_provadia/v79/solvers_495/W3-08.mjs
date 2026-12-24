// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: W3-08 | Lane: LANE_05_WEB3_MINT_AMM | Algorithm: MULTISIG_SHAMIR_GF256_BINOMIAL_QUORUM
// Title: W3-08 — Non-Custodial Web3 Verification Blade #08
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
  "skuId": "W3-08",
  "safeSku": "W3-08",
  "title": "W3-08 — Non-Custodial Web3 Verification Blade #08",
  "lane": "LANE_05_WEB3_MINT_AMM",
  "category": "WEB3_PROTOCOL_BLADE",
  "track": "PURE_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "MULTISIG_SHAMIR_GF256_BINOMIAL_QUORUM",
  "strata4": [
    "SHAMIR GF(256) RECONSTRUCTION",
    "BINOMIAL COMPROMISE TAIL",
    "LOCKOUT & BFT FAULT BOUNDS",
    "OPTIMAL THRESHOLD SEARCH"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "thresholdM",
      "label": "Required Signers M",
      "def": 3
    },
    {
      "k": "totalSignersN",
      "label": "Total Signers N",
      "def": 5
    }
  ],
  "inputConstraints": [
    {
      "k": "thresholdM",
      "type": "number",
      "min": 1,
      "max": 32,
      "unit": "required signers",
      "integer": true
    },
    {
      "k": "totalSignersN",
      "type": "number",
      "min": 2,
      "max": 64,
      "unit": "total signers",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "signerCompromiseProb",
      "label": "Per-signer compromise probability",
      "def": 0.05,
      "min": 0.001,
      "max": 0.5,
      "unit": "prob/yr",
      "integer": false
    },
    {
      "k": "signerLossProb",
      "label": "Per-signer permanent key loss prob",
      "def": 0.03,
      "min": 0.001,
      "max": 0.5,
      "unit": "prob/yr",
      "integer": false
    },
    {
      "k": "treasuryUsd",
      "label": "Guarded treasury balance",
      "def": 5000000,
      "min": 1000,
      "max": 100000000000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "gasPerSigUsd",
      "label": "On-chain verification gas per sig",
      "def": 1.5,
      "min": 0.01,
      "max": 100,
      "unit": "USD/sig",
      "integer": false
    }
  ],
  "outputUnits": {
    "quorumRatioPct": "%",
    "expectedAnnualLossUsd": "USD/yr",
    "signingGasPerTxUsd": "USD"
  },
  "exampleInputs": [
    {
      "thresholdM": 3,
      "totalSignersN": 5
    },
    {
      "thresholdM": 4,
      "totalSignersN": 6
    },
    {
      "thresholdM": 2,
      "totalSignersN": 7
    }
  ],
  "exampleInputsSource": "override(defaults + 2 author vectors)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.thresholdM > v.totalSignersN) return 'thresholdM cannot exceed totalSignersN';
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
    const m = v.thresholdM, n = v.totalSignersN;
    const pc = v.signerCompromiseProb, pl = v.signerLossProb;
    const comb = (nn, kk) => {
      if (kk < 0 || kk > nn) return 0;
      let k = Math.min(kk, nn - kk), acc = 1;
      for (let i = 1; i <= k; i++) acc = (acc * (nn - k + i)) / i;
      return acc;
    };
    const binomTail = (nn, startK, p) => {
      let s = 0;
      for (let k = startK; k <= nn; k++) s += comb(nn, k) * Math.pow(p, k) * Math.pow(1 - p, nn - k);
      return s;
    };
    const pCompromise = binomTail(n, m, pc);
    const pLockout = binomTail(n, n - m + 1, pl);
    const expRiskUsd = v.treasuryUsd * (pCompromise + pLockout);
    const signingGasUsd = m * v.gasPerSigUsd;
    let bestM = 1, bestCost = Infinity;
    for (let cand = 1; cand <= n; cand++) {
      const cRisk = v.treasuryUsd * (binomTail(n, cand, pc) + binomTail(n, n - cand + 1, pl)) + cand * v.gasPerSigUsd * 12;
      if (cRisk < bestCost) { bestCost = cRisk; bestM = cand; }
    }
    const shamir = executeRealShamirGf256('MULTISIG_' + m + '_' + n + '_' + Math.round(v.treasuryUsd), m, n);
    const livenessFaults = n - m;
    const bftMaxFaults = Math.floor((n - 1) / 3);
    const shannonBits = Math.log2(Math.max(1, comb(n, m)));
    return {
      quorumRatioPct: r((m / n) * 100, 2),
      livenessFaultToleranceNodes: livenessFaults,
      bftMaxByzantineFaults: bftMaxFaults,
      annualCompromiseProb: sig(pCompromise, 5),
      annualLockoutProb: sig(pLockout, 5),
      expectedAnnualLossUsd: r(expRiskUsd, 2),
      signingGasPerTxUsd: r(signingGasUsd, 2),
      optimalThresholdM: bestM,
      optimalTotalAnnualCostUsd: r(bestCost, 2),
      subsetCombinations: Math.round(comb(n, m)),
      quorumSelectionEntropyBits: r(shannonBits, 4),
      shamirShareYSha256Prefix: shamir.shareYSha256.slice(0, 16),
      domainVerified: shamir.reconstructedExactMatch && !shamir.underQuorumLeaksSecret && livenessFaults >= 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
