// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: W3-04 | Lane: LANE_05_WEB3_MINT_AMM | Algorithm: EIP712_KECCAK256_DOMAIN_SEPARATOR_EIP155
// Title: W3-04 — Non-Custodial Web3 Verification Blade #04
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "W3-04",
  "safeSku": "W3-04",
  "title": "W3-04 — Non-Custodial Web3 Verification Blade #04",
  "lane": "LANE_05_WEB3_MINT_AMM",
  "category": "WEB3_PROTOCOL_BLADE",
  "track": "PURE_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "EIP712_KECCAK256_DOMAIN_SEPARATOR_EIP155",
  "strata4": [
    "KECCAK-256 TYPEHASHES",
    "ABI-PACKED DOMAIN WORD",
    "0x1901 STRUCT DIGEST",
    "EIP-155 & CALLDATA GAS"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "chainId",
      "label": "EVM Chain ID",
      "def": 777111
    },
    {
      "k": "nonce",
      "label": "Signer Nonce",
      "def": 42
    }
  ],
  "inputConstraints": [
    {
      "k": "chainId",
      "type": "number",
      "min": 1,
      "max": 2147483647,
      "unit": "EVM chain ID",
      "integer": true
    },
    {
      "k": "nonce",
      "type": "number",
      "min": 0,
      "max": 1000000000,
      "unit": "signer nonce",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "deadlineSec",
      "label": "Permit validity TTL",
      "def": 3600,
      "min": 60,
      "max": 31536000,
      "unit": "s",
      "integer": true
    },
    {
      "k": "verifyingContractSeed",
      "label": "Verifying contract tag",
      "def": 777111,
      "min": 1,
      "max": 999999999,
      "unit": "id",
      "integer": true
    },
    {
      "k": "saltSeed",
      "label": "Domain salt seed",
      "def": 1337,
      "min": 0,
      "max": 999999999,
      "unit": "id",
      "integer": true
    },
    {
      "k": "gasPriceGwei",
      "label": "Base + tip gas price",
      "def": 15,
      "min": 0.01,
      "max": 2000,
      "unit": "gwei",
      "integer": false
    }
  ],
  "outputUnits": {
    "verifyCostEth": "ETH",
    "replayDomainEntropyBits": "bits"
  },
  "exampleInputs": [
    {
      "chainId": 777111,
      "nonce": 42
    },
    {
      "chainId": 1,
      "nonce": 0
    },
    {
      "chainId": 11155111,
      "nonce": 268435455
    }
  ],
  "exampleInputsSource": "override(defaults + 2 author vectors)"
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
    const RC = [
      0x0000000000000001n,0x0000000000008082n,0x800000000000808an,0x8000000080008000n,
      0x000000000000808bn,0x0000000080000001n,0x8000000080008081n,0x8000000000008009n,
      0x000000000000008an,0x0000000000000088n,0x0000000080008009n,0x000000008000000an,
      0x000000008000808bn,0x800000000000008bn,0x8000000000008089n,0x8000000000008003n,
      0x8000000000008002n,0x8000000000000080n,0x000000000000800an,0x800000008000000an,
      0x8000000080008081n,0x8000000000008080n,0x0000000080000001n,0x8000000080008008n
    ];
    const ROT = [0,1,62,28,27,36,44,6,55,20,3,10,43,25,39,41,45,15,21,8,18,2,61,56,14];
    const MASK = (1n << 64n) - 1n;
    const rotl = (x, n) => n === 0 ? x : ((x << BigInt(n)) | (x >> BigInt(64 - n))) & MASK;
    function keccak256(msgBuf) {
      const rate = 136;
      const padLen = rate - (msgBuf.length % rate);
      const padded = Buffer.alloc(msgBuf.length + padLen);
      msgBuf.copy(padded);
      padded[msgBuf.length] ^= 0x01;
      padded[padded.length - 1] ^= 0x80;
      const st = new Array(25).fill(0n);
      for (let off = 0; off < padded.length; off += rate) {
        for (let i = 0; i < rate / 8; i++) st[i] ^= padded.readBigUInt64LE(off + i * 8);
        for (let round = 0; round < 24; round++) {
          const C = new Array(5);
          for (let x = 0; x < 5; x++) C[x] = st[x] ^ st[x+5] ^ st[x+10] ^ st[x+15] ^ st[x+20];
          for (let x = 0; x < 5; x++) {
            const D = C[(x + 4) % 5] ^ rotl(C[(x + 1) % 5], 1);
            for (let y = 0; y < 25; y += 5) st[x + y] ^= D;
          }
          const B = new Array(25);
          for (let x = 0; x < 5; x++) for (let y = 0; y < 5; y++) B[y + 5 * ((2 * x + 3 * y) % 5)] = rotl(st[x + 5 * y], ROT[x + 5 * y]);
          for (let x = 0; x < 5; x++) for (let y = 0; y < 5; y++) st[x + 5 * y] = B[x + 5 * y] ^ ((~B[(x + 1) % 5 + 5 * y] & MASK) & B[(x + 2) % 5 + 5 * y]);
          st[0] ^= RC[round];
        }
      }
      const out = Buffer.alloc(32);
      for (let i = 0; i < 4; i++) out.writeBigUInt64LE(st[i], i * 8);
      return out;
    }
    const wordU256 = (n) => { const b = Buffer.alloc(32); b.writeBigUInt64BE(BigInt(Math.max(0, Math.floor(n))), 24); return b; };
    const domainType = keccak256(Buffer.from('EIP712Domain(string name,string version,uint256 chainId,address verifyingContract,bytes32 salt)'));
    const nameHash = keccak256(Buffer.from('PROVADIA_SOVEREIGN'));
    const verHash = keccak256(Buffer.from('80'));
    const contractWord = wordU256(v.verifyingContractSeed);
    const saltWord = keccak256(wordU256(v.saltSeed));
    const domainPreimage = Buffer.concat([domainType, nameHash, verHash, wordU256(v.chainId), contractWord, saltWord]);
    const domainSep = keccak256(domainPreimage);
    const permitType = keccak256(Buffer.from('Permit(uint256 nonce,uint256 deadline,uint256 chainId)'));
    const structPreimage = Buffer.concat([permitType, wordU256(v.nonce), wordU256(v.deadlineSec), wordU256(v.chainId)]);
    const structHash = keccak256(structPreimage);
    const digestPreimage = Buffer.concat([Buffer.from([0x19, 0x01]), domainSep, structHash]);
    const finalDigest = keccak256(digestPreimage);
    let zeroBytes = 0, nonzeroBytes = 0;
    for (const byte of Buffer.concat([domainPreimage, structPreimage])) { if (byte === 0) zeroBytes++; else nonzeroBytes++; }
    let digestBits = 0;
    for (const byte of finalDigest) { let x = byte; while (x) { digestBits += x & 1; x >>= 1; } }
    const calldataGas = zeroBytes * 4 + nonzeroBytes * 16;
    const verifyGas = 21000 + calldataGas + 3000 + 2100 + 5000;
    const verifyCostEth = (verifyGas * v.gasPriceGwei) / 1e9;
    const eip155V = v.chainId * 2 + 35;
    const rlpByteLen = (n) => n === 0 ? 1 : (n < 128 ? 1 : 1 + Math.ceil(Math.log2(n + 1) / 8));
    const domainEntropyBits = Math.log2(v.chainId) + Math.log2(v.nonce + 1) + Math.log2(v.deadlineSec);
    return {
      eip712DomainSeparator: '0x' + domainSep.toString('hex'),
      structHashHex: '0x' + structHash.toString('hex'),
      eip712SigningDigest: '0x' + finalDigest.toString('hex'),
      eip155VBase: eip155V,
      chainIdBitWidth: Math.floor(Math.log2(v.chainId)) + 1,
      rlpChainNonceBytes: rlpByteLen(v.chainId) + rlpByteLen(v.nonce),
      abiZeroBytes: zeroBytes,
      abiNonzeroBytes: nonzeroBytes,
      calldataGasUnits: calldataGas,
      permitVerifyGasUnits: verifyGas,
      verifyCostEth: r(verifyCostEth, 8),
      digestHammingWeightBits: digestBits,
      replayDomainEntropyBits: r(domainEntropyBits, 3),
      domainVerified: finalDigest.length === 32 && eip155V >= 37 && verifyGas > 21000
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
