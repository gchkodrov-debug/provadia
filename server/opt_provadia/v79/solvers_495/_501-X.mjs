// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: #501-X | Lane: LANE_07_LIVING_BOOK_CODEX | Algorithm: CODEX_501X_BIGINT_ROYALTY_SHAMIR_GF256
// Title: #501-X — Sovereign Codex Offline AI Council & Living Scroll OS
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
  "skuId": "#501-X",
  "safeSku": "_501-X",
  "title": "#501-X — Sovereign Codex Offline AI Council & Living Scroll OS",
  "lane": "LANE_07_LIVING_BOOK_CODEX",
  "category": "CORE_FLAGSHIP",
  "track": "NON_WEB3",
  "priceUsd": 149,
  "domainAlgorithm": "CODEX_501X_BIGINT_ROYALTY_SHAMIR_GF256",
  "strata4": [
    "ROYALTY POOL WATERFALL",
    "COUNCIL SEAT STIPEND",
    "QUORUM COMBINATORICS",
    "GF(256) SHAMIR SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "netPoolUsd",
      "label": "Codex Royalty Pool (USD)",
      "def": 35291.77
    },
    {
      "k": "quorumT",
      "label": "GF(256) Shamir Threshold",
      "def": 3
    }
  ],
  "inputConstraints": [
    {
      "k": "netPoolUsd",
      "type": "number",
      "min": 10,
      "max": 10000000,
      "unit": "USD royalty pool",
      "integer": false
    },
    {
      "k": "quorumT",
      "type": "number",
      "min": 2,
      "max": 5,
      "unit": "Shamir quorum t",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "totalSharesN",
      "label": "Total Shamir shares n",
      "def": 5,
      "min": 3,
      "max": 9,
      "unit": "",
      "integer": true
    },
    {
      "k": "creatorSharePct",
      "label": "Creator pool share %",
      "def": 70,
      "min": 10,
      "max": 95,
      "unit": "%",
      "integer": false
    },
    {
      "k": "councilSeats",
      "label": "Offline AI council seats",
      "def": 7,
      "min": 3,
      "max": 21,
      "unit": "",
      "integer": true
    },
    {
      "k": "codexScrollPages",
      "label": "Scroll archive pages",
      "def": 320,
      "min": 10,
      "max": 5000,
      "unit": "",
      "integer": true
    }
  ],
  "outputUnits": {
    "creatorShareUsd": "USD",
    "treasuryShareUsd": "USD",
    "perCouncilSeatUsd": "USD/seat"
  },
  "exampleInputs": [
    {
      "netPoolUsd": 35291.77,
      "quorumT": 3
    },
    {
      "netPoolUsd": 47643.9,
      "quorumT": 2
    },
    {
      "netPoolUsd": 24704.2,
      "quorumT": 5
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.quorumT > v.totalSharesN) return 'quorumT cannot exceed totalSharesN';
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
    const poolCents = BigInt(Math.round(v.netPoolUsd * 100));
    const t = v.quorumT, n = v.totalSharesN;
    const creatorBps = BigInt(Math.round(v.creatorSharePct * 100));
    const creatorCents = (poolCents * creatorBps) / 10000n;
    const treasuryCents = poolCents - creatorCents;
    const seatStipendCents = treasuryCents / BigInt(v.councilSeats);
    const perPageRoyaltyCents = creatorCents / BigInt(v.codexScrollPages);
    const comb = (a, b) => { let c = 1; for (let i = 1; i <= b; i++) c = (c * (a - i + 1)) / i; return c; };
    const quorumSets = comb(n, t);
    const payload = 'CODEX_501X_' + poolCents.toString() + '_T' + t + 'N' + n;
    const shamir = executeRealShamirGf256(payload, t, n);
    const gfMulEvalCount = shamir.secretBytes * n * t;
    const toUsd = (b) => +(Number(b) / 100).toFixed(2);
    return {
      creatorShareUsd: toUsd(creatorCents),
      treasuryShareUsd: toUsd(treasuryCents),
      perCouncilSeatUsd: toUsd(seatStipendCents),
      perScrollPageRoyaltyUsd: r(Number(perPageRoyaltyCents) / 100, 3),
      quorumKeyCombinations: quorumSets,
      quorumRedundancyRatio: r(n / t, 4),
      gf256PolyEvalOps: gfMulEvalCount,
      shamirShareDigestHex: shamir.shareYSha256.slice(0, 16),
      creatorUsdPer1PctShift: r(Number(poolCents) / 10000, 2),
      domainVerified: shamir.reconstructedExactMatch && !shamir.underQuorumLeaksSecret && creatorCents + treasuryCents === poolCents
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
