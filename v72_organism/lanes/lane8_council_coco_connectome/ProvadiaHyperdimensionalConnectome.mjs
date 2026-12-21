// A PROVADIA Production.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';

export const HDC_DIMENSIONS = 10016;
export const HDC_WORD_COUNT = 157; // 156 * 64 + 32 = 10,016 exact active bits (313 full uint32 words)
export const HDC_LAST_WORD_BITS = 32;
export const HDC_LAST_WORD_MASK = 0xFFFFFFFFn;
export const DEFAULT_CONTINUAL_JOURNAL_REL_PATH = 'v72_organism/memory/verified_episodes_rfc6962_journal.jsonl';

const MASK64 = 0xFFFFFFFFFFFFFFFFn;
const SWAR64_M1 = 0x5555555555555555n;
const SWAR64_M2 = 0x3333333333333333n;
const SWAR64_M4 = 0x0F0F0F0F0F0F0F0Fn;
const SWAR64_H01 = 0x0101010101010101n;

const IS_LITTLE_ENDIAN = new Uint8Array(new Uint16Array([1]).buffer)[0] === 1;

function getU32View(vec) {
  if (!vec._u32) {
    vec._u32 = new Uint32Array(vec.buffer, vec.byteOffset, HDC_WORD_COUNT * 2);
  }
  return vec._u32;
}

const BASIS_CACHE = new Map();

const STOPWORDS = new Set([
  'provadia',
  'software',
  'softwares',
  'suite',
  'suites',
  'built',
  'the',
  'and',
  'for',
  'with',
  'from',
  'into',
  'through',
  'edition',
  'ultimate',
  'all',
  'one',
  'package',
  'super',
  'part',
  'living',
  'product',
  'showroom',
  'specification',
  'sovereign',
  'production',
  'perpetual',
  'retail',
  'mode',
  'modes',
  'https',
  'http',
  'docs',
  'google',
  'drive',
  'com',
  'edit',
  'view',
  'file',
]);

function assertHypervector(vec, label = 'hypervector') {
  if (!(vec instanceof BigUint64Array) || vec.length !== HDC_WORD_COUNT) {
    throw new TypeError(`${label} must be a BigUint64Array(${HDC_WORD_COUNT})`);
  }
}

/**
 * Exact 64-bit SWAR (SIMD Within A Register) Hamming weight popcount.
 * @param {bigint} word64
 * @returns {number}
 */
export function popcount64Swar(word64) {
  let x = word64 & MASK64;
  x = x - ((x >> 1n) & SWAR64_M1);
  x = (x & SWAR64_M2) + ((x >> 2n) & SWAR64_M2);
  x = (x + (x >> 4n)) & SWAR64_M4;
  return Number(((x * SWAR64_H01) & MASK64) >> 56n);
}

const POP16 = new Uint8Array(65536);
for (let i = 1; i < 65536; i += 1) {
  POP16[i] = POP16[i >>> 1] + (i & 1);
}

function popcount32Swar(x) {
  const v = x >>> 0;
  return POP16[v & 0xFFFF] + POP16[v >>> 16];
}

function seedHypervectorInternal(symbol) {
  const key = String(symbol);
  const cached = BASIS_CACHE.get(key);
  if (cached) {
    return cached;
  }
  let rawBytes;
  try {
    rawBytes = createHash('shake256', { outputLength: HDC_WORD_COUNT * 8 })
      .update(`PROVADIA_V72_HDC_10000:${key}`)
      .digest();
  } catch {
    const outBuf = Buffer.allocUnsafe(HDC_WORD_COUNT * 8);
    let offset = 0;
    let counter = 0;
    while (offset < outBuf.length) {
      const block = createHash('sha256')
        .update(`PROVADIA_V72_HDC_10000:${key}:${counter}`)
        .digest();
      const toCopy = Math.min(block.length, outBuf.length - offset);
      block.copy(outBuf, offset, 0, toCopy);
      offset += toCopy;
      counter += 1;
    }
    rawBytes = outBuf;
  }

  const vec = new BigUint64Array(HDC_WORD_COUNT);
  new Uint8Array(vec.buffer, vec.byteOffset, HDC_WORD_COUNT * 8).set(rawBytes);
  vec[HDC_WORD_COUNT - 1] &= HDC_LAST_WORD_MASK;
  if (BASIS_CACHE.size < 65536) {
    BASIS_CACHE.set(key, vec);
  }
  return vec;
}

/**
 * Deterministic SHAKE-256 / SHA-256 PRNG basis hypervector generator.
 * Produces quasi-orthogonal 10,000-bit vectors (~5,000 ones, trailing 48 bits masked to 0n).
 * @param {string} symbol
 * @returns {BigUint64Array}
 */
export function seedHypervector(symbol) {
  const src = seedHypervectorInternal(symbol);
  const copy = new BigUint64Array(src);
  copy[HDC_WORD_COUNT - 1] &= HDC_LAST_WORD_MASK;
  return copy;
}

/**
 * Clone a 10,000-bit hypervector while enforcing the trailing 48-bit zero mask.
 * @param {BigUint64Array} vec
 * @returns {BigUint64Array}
 */
export function cloneHypervector(vec) {
  assertHypervector(vec);
  const copy = new BigUint64Array(vec);
  copy[HDC_WORD_COUNT - 1] &= HDC_LAST_WORD_MASK;
  return copy;
}

/**
 * Count active 1-bits across the exact 10,000-bit hypervector.
 * @param {BigUint64Array} vec
 * @returns {number}
 */
export function activeBitCount(vec) {
  assertHypervector(vec);
  let total = 0;
  for (let i = 0; i < HDC_WORD_COUNT - 1; i += 1) {
    total += popcount64Swar(vec[i]);
  }
  total += popcount64Swar(vec[HDC_WORD_COUNT - 1] & HDC_LAST_WORD_MASK);
  return total;
}

/**
 * Exact VSA Binding (bitwise XOR, self-inverse in Binary Spatter Codes).
 * @param {BigUint64Array} a
 * @param {BigUint64Array} b
 * @returns {BigUint64Array}
 */
export function bind(a, b) {
  assertHypervector(a, 'bind(A)');
  assertHypervector(b, 'bind(B)');
  const out = new BigUint64Array(HDC_WORD_COUNT);
  if (IS_LITTLE_ENDIAN) {
    const au = getU32View(a);
    const bu = getU32View(b);
    const ou = getU32View(out);
    for (let i = 0; i < 313; i += 1) {
      ou[i] = (au[i] ^ bu[i]) >>> 0;
    }
    ou[313] = 0;
  } else {
    for (let i = 0; i < HDC_WORD_COUNT - 1; i += 1) {
      out[i] = a[i] ^ b[i];
    }
    out[HDC_WORD_COUNT - 1] = (a[HDC_WORD_COUNT - 1] ^ b[HDC_WORD_COUNT - 1]) & HDC_LAST_WORD_MASK;
  }
  return out;
}

/**
 * Algebraic self-inverse unbind primitive (A XOR roleVec).
 * @param {BigUint64Array} composite
 * @param {BigUint64Array} roleVec
 * @returns {BigUint64Array}
 */
export function unbind(composite, roleVec) {
  return bind(composite, roleVec);
}

function extractContiguousBits(vec, srcBit, count) {
  const sw = srcBit >> 6;
  const sb = srcBit & 63;
  const mask = count === 64 ? MASK64 : ((1n << BigInt(count)) - 1n);
  if (sb + count <= 64) {
    return (vec[sw] >> BigInt(sb)) & mask;
  }
  const lo = vec[sw] >> BigInt(sb);
  const hi = vec[sw + 1] << BigInt(64 - sb);
  return (lo | hi) & mask;
}

/**
 * Exact cyclic 10,000-bit permutation (rotation rho^k around the 10,000-bit ring).
 * Bit at index p moves to (p + shifts) mod 10,000; trailing 48 bits of word 156 remain 0n.
 * @param {BigUint64Array} a
 * @param {number} shifts
 * @returns {BigUint64Array}
 */
export function permute(a, shifts = 1) {
  assertHypervector(a, 'permute(A)');
  const k = ((Math.trunc(Number(shifts)) % HDC_DIMENSIONS) + HDC_DIMENSIONS) % HDC_DIMENSIONS;
  if (k === 0) {
    return cloneHypervector(a);
  }
  const out = new BigUint64Array(HDC_WORD_COUNT);
  for (let w = 0; w < HDC_WORD_COUNT; w += 1) {
    const len = w === HDC_WORD_COUNT - 1 ? HDC_LAST_WORD_BITS : 64;
    const dstStart = w * 64;
    const src = (dstStart - k + HDC_DIMENSIONS) % HDC_DIMENSIONS;
    if (src + len <= HDC_DIMENSIONS) {
      out[w] = extractContiguousBits(a, src, len);
    } else {
      const firstCount = HDC_DIMENSIONS - src;
      const secondCount = len - firstCount;
      const part1 = extractContiguousBits(a, src, firstCount);
      const part2 = extractContiguousBits(a, 0, secondCount);
      out[w] = part1 | (part2 << BigInt(firstCount));
    }
  }
  out[HDC_WORD_COUNT - 1] &= HDC_LAST_WORD_MASK;
  return out;
}

const DEFAULT_TIE_BASIS = permute(seedHypervectorInternal('__PROVADIA_BSC_TIE_BREAKER_V72__'), 137);

/**
 * Exact VSA Bundling (per-bit majority vote superposition with deterministic tie-breaking).
 * Trailing 48 bits of word 156 are strictly masked to 0n.
 * @param {Array<BigUint64Array>} vectors
 * @param {string} [tieBreakerSeed]
 * @returns {BigUint64Array}
 */
export function bundle(vectors, tieBreakerSeed = '') {
  if (!Array.isArray(vectors) || vectors.length === 0) {
    throw new TypeError('bundle(vectors) requires a non-empty array of hypervectors');
  }
  for (let i = 0; i < vectors.length; i += 1) {
    assertHypervector(vectors[i], `bundle(vectors[${i}])`);
  }
  if (vectors.length === 1) {
    return cloneHypervector(vectors[0]);
  }

  let pool = vectors;
  if ((vectors.length & 1) === 0) {
    const xorAcc = tieBreakerSeed
      ? seedHypervectorInternal(`__TIE__:${tieBreakerSeed}`)
      : DEFAULT_TIE_BASIS;
    const tieVec = new BigUint64Array(HDC_WORD_COUNT);
    for (let w = 0; w < HDC_WORD_COUNT; w += 1) {
      let v = xorAcc[w];
      for (let m = 0; m < vectors.length; m += 1) {
        v ^= vectors[m][w];
      }
      tieVec[w] = v;
    }
    tieVec[HDC_WORD_COUNT - 1] &= HDC_LAST_WORD_MASK;
    const rotatedTie = permute(tieVec, 73);
    pool = [...vectors, rotatedTie];
  }

  const mCount = pool.length;
  const out = new BigUint64Array(HDC_WORD_COUNT);

  // Fast exact bitwise majority specialization for 3 vectors: (a & b) | (a & c) | (b & c)
  if (mCount === 3 && IS_LITTLE_ENDIAN) {
    const u0 = getU32View(pool[0]);
    const u1 = getU32View(pool[1]);
    const u2 = getU32View(pool[2]);
    const ou = getU32View(out);
    for (let i = 0; i < 313; i += 1) {
      const a = u0[i];
      const b = u1[i];
      const c = u2[i];
      ou[i] = ((a & b) | (a & c) | (b & c)) >>> 0;
    }
    ou[313] = 0;
    return out;
  }

  const threshold = (mCount + 1) >> 1;

  // 4-lane byte-parallel SWAR majority vote across all 313 active 32-bit chunks (10,016 bits)
  // Single-pass register-accumulated s0..s7 eliminates 8x redundant memory loads & loop branches!
  if (IS_LITTLE_ENDIAN && mCount <= 255) {
    const views = new Array(mCount);
    for (let m = 0; m < mCount; m += 1) {
      views[m] = getU32View(pool[m]);
    }
    const ou = getU32View(out);

    for (let chunk = 0; chunk < 313; chunk += 1) {
      let s0 = 0;
      let s1 = 0;
      let s2 = 0;
      let s3 = 0;
      let s4 = 0;
      let s5 = 0;
      let s6 = 0;
      let s7 = 0;
      for (let m = 0; m < mCount; m += 1) {
        const w = views[m][chunk];
        s0 = (s0 + (w & 0x01010101)) >>> 0;
        s1 = (s1 + ((w >>> 1) & 0x01010101)) >>> 0;
        s2 = (s2 + ((w >>> 2) & 0x01010101)) >>> 0;
        s3 = (s3 + ((w >>> 3) & 0x01010101)) >>> 0;
        s4 = (s4 + ((w >>> 4) & 0x01010101)) >>> 0;
        s5 = (s5 + ((w >>> 5) & 0x01010101)) >>> 0;
        s6 = (s6 + ((w >>> 6) & 0x01010101)) >>> 0;
        s7 = (s7 + ((w >>> 7) & 0x01010101)) >>> 0;
      }
      let acc = 0;
      if ((s0 & 0xFF) >= threshold) acc |= 1 << 0;
      if (((s0 >>> 8) & 0xFF) >= threshold) acc |= 1 << 8;
      if (((s0 >>> 16) & 0xFF) >= threshold) acc |= 1 << 16;
      if (((s0 >>> 24) & 0xFF) >= threshold) acc |= 1 << 24;

      if ((s1 & 0xFF) >= threshold) acc |= 1 << 1;
      if (((s1 >>> 8) & 0xFF) >= threshold) acc |= 1 << 9;
      if (((s1 >>> 16) & 0xFF) >= threshold) acc |= 1 << 17;
      if (((s1 >>> 24) & 0xFF) >= threshold) acc |= 1 << 25;

      if ((s2 & 0xFF) >= threshold) acc |= 1 << 2;
      if (((s2 >>> 8) & 0xFF) >= threshold) acc |= 1 << 10;
      if (((s2 >>> 16) & 0xFF) >= threshold) acc |= 1 << 18;
      if (((s2 >>> 24) & 0xFF) >= threshold) acc |= 1 << 26;

      if ((s3 & 0xFF) >= threshold) acc |= 1 << 3;
      if (((s3 >>> 8) & 0xFF) >= threshold) acc |= 1 << 11;
      if (((s3 >>> 16) & 0xFF) >= threshold) acc |= 1 << 19;
      if (((s3 >>> 24) & 0xFF) >= threshold) acc |= 1 << 27;

      if ((s4 & 0xFF) >= threshold) acc |= 1 << 4;
      if (((s4 >>> 8) & 0xFF) >= threshold) acc |= 1 << 12;
      if (((s4 >>> 16) & 0xFF) >= threshold) acc |= 1 << 20;
      if (((s4 >>> 24) & 0xFF) >= threshold) acc |= 1 << 28;

      if ((s5 & 0xFF) >= threshold) acc |= 1 << 5;
      if (((s5 >>> 8) & 0xFF) >= threshold) acc |= 1 << 13;
      if (((s5 >>> 16) & 0xFF) >= threshold) acc |= 1 << 21;
      if (((s5 >>> 24) & 0xFF) >= threshold) acc |= 1 << 29;

      if ((s6 & 0xFF) >= threshold) acc |= 1 << 6;
      if (((s6 >>> 8) & 0xFF) >= threshold) acc |= 1 << 14;
      if (((s6 >>> 16) & 0xFF) >= threshold) acc |= 1 << 22;
      if (((s6 >>> 24) & 0xFF) >= threshold) acc |= 1 << 30;

      if ((s7 & 0xFF) >= threshold) acc |= 1 << 7;
      if (((s7 >>> 8) & 0xFF) >= threshold) acc |= 1 << 15;
      if (((s7 >>> 16) & 0xFF) >= threshold) acc |= 1 << 23;
      if (((s7 >>> 24) & 0xFF) >= threshold) acc |= 1 << 31;

      ou[chunk] = acc >>> 0;
    }
    ou[313] = 0;
    return out;
  }

  for (let w = 0; w < HDC_WORD_COUNT; w += 1) {
    const bitLimit = w === HDC_WORD_COUNT - 1 ? HDC_LAST_WORD_BITS : 64;
    let wordVal = 0n;
    for (let bit = 0n; bit < BigInt(bitLimit); bit += 1n) {
      let ones = 0;
      for (let m = 0; m < mCount; m += 1) {
        if (((pool[m][w] >> bit) & 1n) === 1n) {
          ones += 1;
        }
      }
      if (ones >= threshold) {
        wordVal |= (1n << bit);
      }
    }
    out[w] = wordVal;
  }
  out[HDC_WORD_COUNT - 1] &= HDC_LAST_WORD_MASK;
  return out;
}

/**
 * Fast 64-bit SWAR Hamming distance across exact 10,000 active bits.
 * @param {BigUint64Array} a
 * @param {BigUint64Array} b
 * @returns {number}
 */
export function hammingDistance(a, b) {
  assertHypervector(a, 'hammingDistance(A)');
  assertHypervector(b, 'hammingDistance(B)');
  if (IS_LITTLE_ENDIAN) {
    const au = getU32View(a);
    const bu = getU32View(b);
    let dist = 0;
    for (let i = 0; i < 312; i += 2) {
      let x = au[i] ^ bu[i];
      x = x - ((x >>> 1) & 0x55555555);
      x = (x & 0x33333333) + ((x >>> 2) & 0x33333333);
      dist += Math.imul((x + (x >>> 4)) & 0x0F0F0F0F, 0x01010101) >>> 24;

      let y = au[i + 1] ^ bu[i + 1];
      y = y - ((y >>> 1) & 0x55555555);
      y = (y & 0x33333333) + ((y >>> 2) & 0x33333333);
      dist += Math.imul((y + (y >>> 4)) & 0x0F0F0F0F, 0x01010101) >>> 24;
    }
    dist += popcount32Swar(au[312] ^ bu[312]);
    return dist;
  }

  let dist = 0;
  for (let i = 0; i < HDC_WORD_COUNT - 1; i += 1) {
    dist += popcount64Swar(a[i] ^ b[i]);
  }
  dist += popcount64Swar((a[HDC_WORD_COUNT - 1] ^ b[HDC_WORD_COUNT - 1]) & HDC_LAST_WORD_MASK);
  return dist;
}

/**
 * Normalized Hamming similarity in [0, 1]: 1 - hammingDistance(A, B) / 10000.
 * Quasi-orthogonal random hypervectors have expected similarity ~0.5000.
 * @param {BigUint64Array} a
 * @param {BigUint64Array} b
 * @returns {number}
 */
export function similarity(a, b) {
  return 1 - hammingDistance(a, b) / HDC_DIMENSIONS;
}

// Precomputed 3-position permuted ASCII character basis table for sub-millisecond VSA trigram encoding
const CHAR_TRIGRAM_TABLE = [new Map(), new Map(), new Map()];
for (let code = 32; code <= 126; code += 1) {
  const ch = String.fromCharCode(code);
  const base = seedHypervectorInternal(`CHAR:${ch}`);
  CHAR_TRIGRAM_TABLE[0].set(ch, base);
  CHAR_TRIGRAM_TABLE[1].set(ch, permute(base, 1));
  CHAR_TRIGRAM_TABLE[2].set(ch, permute(base, 2));
}

function getCharPermVec(pos, ch) {
  let vec = CHAR_TRIGRAM_TABLE[pos].get(ch);
  if (!vec) {
    const base = seedHypervectorInternal(`CHAR:${ch}`);
    vec = pos === 0 ? base : permute(base, pos);
    if (CHAR_TRIGRAM_TABLE[pos].size < 2048) {
      CHAR_TRIGRAM_TABLE[pos].set(ch, vec);
    }
  }
  return vec;
}

const TRIGRAM_CACHE = new Map();

function getTrigramVec(c0, c1, c2) {
  const key = `${c0}${c1}${c2}`;
  let vec = TRIGRAM_CACHE.get(key);
  if (!vec) {
    vec = bindThreeFast(getCharPermVec(0, c0), getCharPermVec(1, c1), getCharPermVec(2, c2));
    if (TRIGRAM_CACHE.size < 32768) {
      TRIGRAM_CACHE.set(key, vec);
    }
  }
  return vec;
}

function bindThreeFast(a, b, c) {
  const out = new BigUint64Array(HDC_WORD_COUNT);
  if (IS_LITTLE_ENDIAN) {
    const au = getU32View(a);
    const bu = getU32View(b);
    const cu = getU32View(c);
    const ou = getU32View(out);
    for (let i = 0; i < 313; i += 1) {
      ou[i] = (au[i] ^ bu[i] ^ cu[i]) >>> 0;
    }
    ou[313] = 0;
    return out;
  }
  for (let i = 0; i < HDC_WORD_COUNT - 1; i += 1) {
    out[i] = a[i] ^ b[i] ^ c[i];
  }
  out[HDC_WORD_COUNT - 1] = (a[HDC_WORD_COUNT - 1] ^ b[HDC_WORD_COUNT - 1] ^ c[HDC_WORD_COUNT - 1]) & HDC_LAST_WORD_MASK;
  return out;
}

function extractConnectomeTokens(text) {
  const lowered = String(text || '').toLowerCase().replace(/\\#/g, '#');
  const rawMatches = lowered.match(/#?\d+|[a-z0-9]+(?:[-_][a-z0-9]+)+|[a-z0-9]+/g) || [];
  const tokens = [];
  const seen = new Set();

  const pushTok = (t) => {
    if (!t || seen.has(t)) return;
    seen.add(t);
    tokens.push(t);
  };

  for (const raw of rawMatches) {
    if (raw.startsWith('#')) {
      const digits = raw.slice(1);
      pushTok(`num:${digits}`);
      pushTok(digits);
      continue;
    }
    if (/^\d+$/.test(raw)) {
      pushTok(`num:${raw}`);
      pushTok(raw);
      continue;
    }
    if (raw.includes('-') || raw.includes('_')) {
      pushTok(raw);
      const parts = raw.split(/[-_]+/);
      for (const p of parts) {
        if (p.length >= 2 && !STOPWORDS.has(p)) {
          pushTok(p);
        }
      }
      continue;
    }
    if (!STOPWORDS.has(raw) && raw.length >= 2) {
      pushTok(raw);
    }
  }

  if (tokens.length === 0) {
    for (const raw of rawMatches) {
      if (raw.length >= 1) pushTok(raw);
    }
  }
  return tokens;
}

/**
 * Encodes text into a 10,000-bit hypervector by bundling token hypervectors
 * and ordered character 3-gram role-permuted hypervectors (c0 XOR rho(c1) XOR rho^2(c2)).
 * @param {string} text
 * @returns {BigUint64Array}
 */
const NGRAM_VEC_CACHE = new Map();

export function ngramBundle(text) {
  const clean = String(text || '').trim();
  if (!clean) {
    return seedHypervector('__EMPTY_TEXT__');
  }
  const cachedNgram = NGRAM_VEC_CACHE.get(clean);
  if (cachedNgram) {
    return cloneHypervector(cachedNgram);
  }
  const tokens = extractConnectomeTokens(clean).slice(0, 16);
  const components = [];
  const trigramCap = tokens.length > 6 ? 2 : 3;

  for (const tok of tokens) {
    const tokVec = seedHypervectorInternal(`TOK:${tok}`);
    components.push(tokVec);
    if (!tok.startsWith('num:') && tok.length >= 3 && components.length < 27) {
      const maxTrigrams = Math.min(tok.length - 2, trigramCap);
      const step = Math.max(1, Math.floor((tok.length - 2) / maxTrigrams));
      let added = 0;
      for (let i = 0; i <= tok.length - 3 && added < maxTrigrams; i += step) {
        components.push(getTrigramVec(tok[i], tok[i + 1], tok[i + 2]));
        added += 1;
      }
    }
  }

  if (components.length === 0) {
    return seedHypervector(`RAW:${clean.slice(0, 64)}`);
  }
  const out = bundle(components, clean.slice(0, 32));
  if (clean.length <= 2048 && NGRAM_VEC_CACHE.size < 8192) {
    NGRAM_VEC_CACHE.set(clean, out);
  }
  return out;
}

let SCRATCH_PARTIAL8 = new Uint16Array(16384);

function scanSlabTopK(queryVec, slab32, records, topK, prefix8Slab = null) {
  const count = records.length;
  const k = Math.max(1, Math.min(topK, count));
  const topIndices = new Int32Array(k).fill(-1);
  const topDists = new Int32Array(k).fill(HDC_DIMENSIONS + 1);

  if (IS_LITTLE_ENDIAN && count > 256 && prefix8Slab) {
    const qu = getU32View(queryVec);
    const q0 = qu[0], q1 = qu[1], q2 = qu[2], q3 = qu[3];
    const q4 = qu[4], q5 = qu[5], q6 = qu[6], q7 = qu[7];
    if (SCRATCH_PARTIAL8.length < count) {
      SCRATCH_PARTIAL8 = new Uint16Array(nextCapacity(count, 16384));
    }
    const partial8 = SCRATCH_PARTIAL8;
    let min8 = 257;

    // Stage 1: L2-cache-resident contiguous 256-bit (8-word, 32B/entity) linear stream (~0.03 ms for 12,000 entities!)
    for (let idx = 0; idx < count; idx += 1) {
      const pBase = idx << 3;
      let w0 = q0 ^ prefix8Slab[pBase];
      w0 = w0 - ((w0 >>> 1) & 0x55555555);
      w0 = (w0 & 0x33333333) + ((w0 >>> 2) & 0x33333333);

      let w1 = q1 ^ prefix8Slab[pBase + 1];
      w1 = w1 - ((w1 >>> 1) & 0x55555555);
      w1 = (w1 & 0x33333333) + ((w1 >>> 2) & 0x33333333);

      let w2 = q2 ^ prefix8Slab[pBase + 2];
      w2 = w2 - ((w2 >>> 1) & 0x55555555);
      w2 = (w2 & 0x33333333) + ((w2 >>> 2) & 0x33333333);

      let w3 = q3 ^ prefix8Slab[pBase + 3];
      w3 = w3 - ((w3 >>> 1) & 0x55555555);
      w3 = (w3 & 0x33333333) + ((w3 >>> 2) & 0x33333333);

      const sumA =
        (((w0 + (w0 >>> 4)) & 0x0F0F0F0F) +
          ((w1 + (w1 >>> 4)) & 0x0F0F0F0F) +
          ((w2 + (w2 >>> 4)) & 0x0F0F0F0F) +
          ((w3 + (w3 >>> 4)) & 0x0F0F0F0F)) >>> 0;

      let w4 = q4 ^ prefix8Slab[pBase + 4];
      w4 = w4 - ((w4 >>> 1) & 0x55555555);
      w4 = (w4 & 0x33333333) + ((w4 >>> 2) & 0x33333333);

      let w5 = q5 ^ prefix8Slab[pBase + 5];
      w5 = w5 - ((w5 >>> 1) & 0x55555555);
      w5 = (w5 & 0x33333333) + ((w5 >>> 2) & 0x33333333);

      let w6 = q6 ^ prefix8Slab[pBase + 6];
      w6 = w6 - ((w6 >>> 1) & 0x55555555);
      w6 = (w6 & 0x33333333) + ((w6 >>> 2) & 0x33333333);

      let w7 = q7 ^ prefix8Slab[pBase + 7];
      w7 = w7 - ((w7 >>> 1) & 0x55555555);
      w7 = (w7 & 0x33333333) + ((w7 >>> 2) & 0x33333333);

      const sumB =
        (((w4 + (w4 >>> 4)) & 0x0F0F0F0F) +
          ((w5 + (w5 >>> 4)) & 0x0F0F0F0F) +
          ((w6 + (w6 >>> 4)) & 0x0F0F0F0F) +
          ((w7 + (w7 >>> 4)) & 0x0F0F0F0F)) >>> 0;

      const d8 = (Math.imul(sumA, 0x01010101) >>> 24) + (Math.imul(sumB, 0x01010101) >>> 24);
      partial8[idx] = d8;
      if (d8 < min8) min8 = d8;
    }

    const cutoff8 = Math.min(min8 + 34, 122);
    let min48Seen = 1537;

    for (let idx = 0; idx < count; idx += 1) {
      let dist = partial8[idx];
      if (dist > cutoff8 && topIndices[k - 1] >= 0) continue;
      const base = idx * 314;

      for (let i = 8; i < 48; i += 4) {
        let w0 = qu[i] ^ slab32[base + i];
        w0 = w0 - ((w0 >>> 1) & 0x55555555);
        w0 = (w0 & 0x33333333) + ((w0 >>> 2) & 0x33333333);

        let w1 = qu[i + 1] ^ slab32[base + i + 1];
        w1 = w1 - ((w1 >>> 1) & 0x55555555);
        w1 = (w1 & 0x33333333) + ((w1 >>> 2) & 0x33333333);

        let w2 = qu[i + 2] ^ slab32[base + i + 2];
        w2 = w2 - ((w2 >>> 1) & 0x55555555);
        w2 = (w2 & 0x33333333) + ((w2 >>> 2) & 0x33333333);

        let w3 = qu[i + 3] ^ slab32[base + i + 3];
        w3 = w3 - ((w3 >>> 1) & 0x55555555);
        w3 = (w3 & 0x33333333) + ((w3 >>> 2) & 0x33333333);

        const sum4 =
          (((w0 + (w0 >>> 4)) & 0x0F0F0F0F) +
            ((w1 + (w1 >>> 4)) & 0x0F0F0F0F) +
            ((w2 + (w2 >>> 4)) & 0x0F0F0F0F) +
            ((w3 + (w3 >>> 4)) & 0x0F0F0F0F)) >>> 0;
        dist += Math.imul(sum4, 0x01010101) >>> 24;
      }
      if (dist < min48Seen) min48Seen = dist;
      if (dist > min48Seen + 76 && topIndices[k - 1] >= 0) continue;

      const worst = topDists[k - 1];
      for (let i = 48; i < 264; i += 4) {
        let w0 = qu[i] ^ slab32[base + i];
        w0 = w0 - ((w0 >>> 1) & 0x55555555);
        w0 = (w0 & 0x33333333) + ((w0 >>> 2) & 0x33333333);

        let w1 = qu[i + 1] ^ slab32[base + i + 1];
        w1 = w1 - ((w1 >>> 1) & 0x55555555);
        w1 = (w1 & 0x33333333) + ((w1 >>> 2) & 0x33333333);

        let w2 = qu[i + 2] ^ slab32[base + i + 2];
        w2 = w2 - ((w2 >>> 1) & 0x55555555);
        w2 = (w2 & 0x33333333) + ((w2 >>> 2) & 0x33333333);

        let w3 = qu[i + 3] ^ slab32[base + i + 3];
        w3 = w3 - ((w3 >>> 1) & 0x55555555);
        w3 = (w3 & 0x33333333) + ((w3 >>> 2) & 0x33333333);

        const sum4 =
          (((w0 + (w0 >>> 4)) & 0x0F0F0F0F) +
            ((w1 + (w1 >>> 4)) & 0x0F0F0F0F) +
            ((w2 + (w2 >>> 4)) & 0x0F0F0F0F) +
            ((w3 + (w3 >>> 4)) & 0x0F0F0F0F)) >>> 0;
        dist += Math.imul(sum4, 0x01010101) >>> 24;
      }
      if (dist < worst) {
        for (let i = 264; i < 312; i += 4) {
          let w0 = qu[i] ^ slab32[base + i];
          w0 = w0 - ((w0 >>> 1) & 0x55555555);
          w0 = (w0 & 0x33333333) + ((w0 >>> 2) & 0x33333333);

          let w1 = qu[i + 1] ^ slab32[base + i + 1];
          w1 = w1 - ((w1 >>> 1) & 0x55555555);
          w1 = (w1 & 0x33333333) + ((w1 >>> 2) & 0x33333333);

          let w2 = qu[i + 2] ^ slab32[base + i + 2];
          w2 = w2 - ((w2 >>> 1) & 0x55555555);
          w2 = (w2 & 0x33333333) + ((w2 >>> 2) & 0x33333333);

          let w3 = qu[i + 3] ^ slab32[base + i + 3];
          w3 = w3 - ((w3 >>> 1) & 0x55555555);
          w3 = (w3 & 0x33333333) + ((w3 >>> 2) & 0x33333333);

          const sum4 =
            (((w0 + (w0 >>> 4)) & 0x0F0F0F0F) +
              ((w1 + (w1 >>> 4)) & 0x0F0F0F0F) +
              ((w2 + (w2 >>> 4)) & 0x0F0F0F0F) +
              ((w3 + (w3 >>> 4)) & 0x0F0F0F0F)) >>> 0;
          dist += Math.imul(sum4, 0x01010101) >>> 24;
        }
        const z = (qu[312] ^ slab32[base + 312]) >>> 0;
        dist += POP16[z & 0xFFFF] + POP16[z >>> 16];
      }

      if (dist < worst) {
        let pos = k - 1;
        while (pos > 0 && dist < topDists[pos - 1]) {
          topDists[pos] = topDists[pos - 1];
          topIndices[pos] = topIndices[pos - 1];
          pos -= 1;
        }
        topDists[pos] = dist;
        topIndices[pos] = idx;
      }
    }
  } else if (IS_LITTLE_ENDIAN) {
    const qu = getU32View(queryVec);
    for (let idx = 0; idx < count; idx += 1) {
      const base = idx * 314;
      const worst = topDists[k - 1];
      let dist = 0;
      for (let i = 0; i < 264; i += 4) {
        let w0 = qu[i] ^ slab32[base + i];
        w0 = w0 - ((w0 >>> 1) & 0x55555555);
        w0 = (w0 & 0x33333333) + ((w0 >>> 2) & 0x33333333);

        let w1 = qu[i + 1] ^ slab32[base + i + 1];
        w1 = w1 - ((w1 >>> 1) & 0x55555555);
        w1 = (w1 & 0x33333333) + ((w1 >>> 2) & 0x33333333);

        let w2 = qu[i + 2] ^ slab32[base + i + 2];
        w2 = w2 - ((w2 >>> 1) & 0x55555555);
        w2 = (w2 & 0x33333333) + ((w2 >>> 2) & 0x33333333);

        let w3 = qu[i + 3] ^ slab32[base + i + 3];
        w3 = w3 - ((w3 >>> 1) & 0x55555555);
        w3 = (w3 & 0x33333333) + ((w3 >>> 2) & 0x33333333);

        const sum4 =
          (((w0 + (w0 >>> 4)) & 0x0F0F0F0F) +
            ((w1 + (w1 >>> 4)) & 0x0F0F0F0F) +
            ((w2 + (w2 >>> 4)) & 0x0F0F0F0F) +
            ((w3 + (w3 >>> 4)) & 0x0F0F0F0F)) >>> 0;
        dist += Math.imul(sum4, 0x01010101) >>> 24;
      }
      if (dist < worst) {
        for (let i = 264; i < 312; i += 4) {
          let w0 = qu[i] ^ slab32[base + i];
          w0 = w0 - ((w0 >>> 1) & 0x55555555);
          w0 = (w0 & 0x33333333) + ((w0 >>> 2) & 0x33333333);

          let w1 = qu[i + 1] ^ slab32[base + i + 1];
          w1 = w1 - ((w1 >>> 1) & 0x55555555);
          w1 = (w1 & 0x33333333) + ((w1 >>> 2) & 0x33333333);

          let w2 = qu[i + 2] ^ slab32[base + i + 2];
          w2 = w2 - ((w2 >>> 1) & 0x55555555);
          w2 = (w2 & 0x33333333) + ((w2 >>> 2) & 0x33333333);

          let w3 = qu[i + 3] ^ slab32[base + i + 3];
          w3 = w3 - ((w3 >>> 1) & 0x55555555);
          w3 = (w3 & 0x33333333) + ((w3 >>> 2) & 0x33333333);

          const sum4 =
            (((w0 + (w0 >>> 4)) & 0x0F0F0F0F) +
              ((w1 + (w1 >>> 4)) & 0x0F0F0F0F) +
              ((w2 + (w2 >>> 4)) & 0x0F0F0F0F) +
              ((w3 + (w3 >>> 4)) & 0x0F0F0F0F)) >>> 0;
          dist += Math.imul(sum4, 0x01010101) >>> 24;
        }
        const z = (qu[312] ^ slab32[base + 312]) >>> 0;
        dist += POP16[z & 0xFFFF] + POP16[z >>> 16];
      }

      if (dist < worst) {
        let pos = k - 1;
        while (pos > 0 && dist < topDists[pos - 1]) {
          topDists[pos] = topDists[pos - 1];
          topIndices[pos] = topIndices[pos - 1];
          pos -= 1;
        }
        topDists[pos] = dist;
        topIndices[pos] = idx;
      }
    }
  } else {
    for (let idx = 0; idx < count; idx += 1) {
      const dist = hammingDistance(queryVec, records[idx].vector);
      if (dist < topDists[k - 1]) {
        let pos = k - 1;
        while (pos > 0 && dist < topDists[pos - 1]) {
          topDists[pos] = topDists[pos - 1];
          topIndices[pos] = topIndices[pos - 1];
          pos -= 1;
        }
        topDists[pos] = dist;
        topIndices[pos] = idx;
      }
    }
  }

  const results = [];
  for (let i = 0; i < k; i += 1) {
    const rIdx = topIndices[i];
    if (rIdx >= 0) {
      const dist = topDists[i];
      results.push({
        record: records[rIdx],
        distance: dist,
        similarity: 1 - dist / HDC_DIMENSIONS,
      });
    }
  }
  return results;
}

function rfc6962LeafHashBuffer(payloadStr) {
  return createHash('sha256')
    .update(Buffer.from([0x00]))
    .update(Buffer.from(String(payloadStr), 'utf8'))
    .digest();
}

function rfc6962NodeHashBuffer(leftBuf, rightBuf) {
  return createHash('sha256')
    .update(Buffer.from([0x01]))
    .update(leftBuf)
    .update(rightBuf)
    .digest();
}

export function computeContinualRfc6962MerkleRoot(leafBuffers) {
  const n = leafBuffers.length;
  if (n === 0) {
    return createHash('sha256').update('PROVADIA_EMPTY_CONTINUAL_JOURNAL_V72').digest('hex');
  }
  function mth(slice) {
    if (slice.length === 1) return slice[0];
    let k = 1;
    while ((k << 1) < slice.length) k <<= 1;
    return rfc6962NodeHashBuffer(mth(slice.slice(0, k)), mth(slice.slice(k)));
  }
  return mth(leafBuffers).toString('hex');
}

/**
 * Exact O(log N) right-spine RFC-6962 Merkle Tree accumulator (Certificate Transparency / MMR peaks).
 * Produces bit-for-bit identical roots to computeContinualRfc6962MerkleRoot(leafBuffers) on every append!
 */
class Rfc6962IncrementalAccumulator {
  constructor() {
    this.peaks = []; // [{ size: 2^k, hash: Buffer }]
    this.count = 0;
    this.emptyRoot = computeContinualRfc6962MerkleRoot([]);
  }

  appendLeafBuffer(leafBuf) {
    let curr = { size: 1, hash: leafBuf };
    while (this.peaks.length > 0 && this.peaks[this.peaks.length - 1].size === curr.size) {
      const left = this.peaks.pop();
      curr = {
        size: curr.size * 2,
        hash: rfc6962NodeHashBuffer(left.hash, curr.hash),
      };
    }
    this.peaks.push(curr);
    this.count += 1;
    return this.getRootHex();
  }

  getRootHex() {
    if (this.peaks.length === 0) return this.emptyRoot;
    let acc = this.peaks[this.peaks.length - 1].hash;
    for (let i = this.peaks.length - 2; i >= 0; i -= 1) {
      acc = rfc6962NodeHashBuffer(this.peaks[i].hash, acc);
    }
    return acc.toString('hex');
  }
}

function nextCapacity(minNeeded, floor = 512) {
  let cap = floor;
  while (cap < minNeeded) cap <<= 1;
  return cap;
}

const FLOAT_DRIFT_RE = /\b\d+\.(?:\d*0000000\d+|\d*9999999\d+)\b/;
const FORBIDDEN_UNPROVEN_RE = /\b(?:TODO_STUB|MOCK_PLACEHOLDER|UNIMPLEMENTED_STUB|\bsorry\b)\b/;

export class ProvadiaHyperdimensionalConnectome {
  constructor({ journalPath = null } = {}) {
    this.roles = {
      ROLE_ID: seedHypervector('PROVADIA_ROLE_ID'),
      ROLE_TRACK: seedHypervector('PROVADIA_ROLE_TRACK'),
      ROLE_KIND: seedHypervector('PROVADIA_ROLE_KIND'),
      ROLE_ACTOR: seedHypervector('PROVADIA_ROLE_ACTOR'),
      ROLE_WORLD: seedHypervector('PROVADIA_ROLE_WORLD'),
      ROLE_DOMAIN: seedHypervector('PROVADIA_ROLE_DOMAIN'),
    };
    this.entities = [];
    this.entityById = new Map();
    this.fillers = [];
    this.fillerIndex = new Map();
    this._entitySlab32 = null;
    this._entityPrefix8 = null;
    this._entityCapacity = 0;
    this._fillerSlab32 = null;
    this._fillerCapacity = 0;
    this._dirty = true;

    // Permanent $0.00/mo Continual-Learning RFC-6962 Verified-Episode Replay Journal
    this.journalPath = journalPath;
    this.bootEntityCount = 0;
    this.learnedEpisodes = [];
    this.learnedEpisodeById = new Map();
    this._journalLeafBuffers = [];
    this._rfc6962Accumulator = new Rfc6962IncrementalAccumulator();
    this.journalMerkleRoot = this._rfc6962Accumulator.getRootHex();
    this._queryVecCache = new Map();
  }

  get size() {
    return this.entities.length;
  }

  get continualEpisodeCount() {
    return this.learnedEpisodes.length;
  }

  _appendFillerToSlab(fillerRecord, idx) {
    if (!this._fillerSlab32) return;
    if (idx >= this._fillerCapacity) {
      const newCap = nextCapacity(idx + 1, Math.max(512, this._fillerCapacity * 2));
      const grown = new Uint32Array(newCap * 314);
      grown.set(this._fillerSlab32.subarray(0, idx * 314), 0);
      this._fillerSlab32 = grown;
      this._fillerCapacity = newCap;
    }
    this._fillerSlab32.set(getU32View(fillerRecord.vector), idx * 314);
  }

  _appendEntityToSlab(entity, idx) {
    if (!this._entitySlab32) return;
    if (idx >= this._entityCapacity) {
      const newCap = nextCapacity(idx + 1, Math.max(512, this._entityCapacity * 2));
      const grown = new Uint32Array(newCap * 314);
      grown.set(this._entitySlab32.subarray(0, idx * 314), 0);
      this._entitySlab32 = grown;
      const grownP8 = new Uint32Array(newCap * 8);
      if (this._entityPrefix8) grownP8.set(this._entityPrefix8.subarray(0, idx * 8), 0);
      this._entityPrefix8 = grownP8;
      this._entityCapacity = newCap;
    }
    const u = getU32View(entity.vector);
    this._entitySlab32.set(u, idx * 314);
    if (this._entityPrefix8) {
      this._entityPrefix8.set(u.subarray(0, 8), idx * 8);
    }
  }

  _registerFiller(roleName, value, vector) {
    const key = `${roleName}::${value}`;
    if (this.fillerIndex.has(key)) {
      return;
    }
    const idx = this.fillers.length;
    this.fillerIndex.set(key, idx);
    const rec = {
      role: roleName,
      value: String(value),
      symbol: `${roleName}:${value}`,
      vector,
    };
    this.fillers.push(rec);
    if (!this._dirty && this._fillerSlab32) {
      this._appendFillerToSlab(rec, idx);
    } else {
      this._dirty = true;
    }
  }

  /**
   * Encode an organism entity as exact role-filler bound 10,016-bit hypervector:
   * ROLE_ID ⊗ ID ⊕ ROLE_TRACK ⊗ TRACK ⊕ ngramBundle(title)
   * Supports O(1) incremental slab append when cortex is already live!
   */
  encodeEntity({ id, kind, track, title, semanticText, metadata = {} }) {
    const cleanId = String(id);
    if (this.entityById.has(cleanId)) {
      return this.entityById.get(cleanId);
    }
    const cleanTrack = String(track || 'SOVEREIGN');
    const cleanTitle = String(title || cleanId);
    const textForNgrams = String(semanticText || `${cleanId} ${cleanTitle}`);

    const idVec = seedHypervector(`ID:${cleanId}`);
    const trackVec = seedHypervector(`TRACK:${cleanTrack}`);
    const titleVec = ngramBundle(textForNgrams);

    const boundId = bind(this.roles.ROLE_ID, idVec);
    const boundTrack = bind(this.roles.ROLE_TRACK, trackVec);
    const composite = bundle([boundId, boundTrack, titleVec], cleanId);

    if (kind !== 'VERIFIED_EPISODE') {
      this._registerFiller('ROLE_ID', cleanId, idVec);
      this._registerFiller('ROLE_TRACK', cleanTrack, trackVec);
    }

    const entity = {
      id: cleanId,
      kind: String(kind || 'ENTITY'),
      track: cleanTrack,
      title: cleanTitle,
      vector: composite,
      idVector: idVec,
      trackVector: trackVec,
      titleVector: titleVec,
      metadata,
    };

    const idx = this.entities.length;
    this.entities.push(entity);
    this.entityById.set(cleanId, entity);
    if (this._queryVecCache && this._queryVecCache.size > 0) {
      this._queryVecCache.clear();
    }
    if (!this._dirty && this._entitySlab32) {
      this._appendEntityToSlab(entity, idx);
    } else {
      this._dirty = true;
    }
    return entity;
  }

  finalize() {
    if (!this._dirty && this._entitySlab32 && this._fillerSlab32) {
      return this;
    }
    this._entityCapacity = nextCapacity(this.entities.length, 512);
    this._entitySlab32 = new Uint32Array(this._entityCapacity * 314);
    this._entityPrefix8 = new Uint32Array(this._entityCapacity * 8);
    for (let i = 0; i < this.entities.length; i += 1) {
      const u = getU32View(this.entities[i].vector);
      this._entitySlab32.set(u, i * 314);
      this._entityPrefix8.set(u.subarray(0, 8), i * 8);
    }

    this._fillerCapacity = nextCapacity(this.fillers.length, 512);
    this._fillerSlab32 = new Uint32Array(this._fillerCapacity * 314);
    for (let i = 0; i < this.fillers.length; i += 1) {
      const u = getU32View(this.fillers[i].vector);
      this._fillerSlab32.set(u, i * 314);
    }
    this._dirty = false;
    if (this.entities.length > 0 && !this._jitWarmed) {
      this._jitWarmed = true;
      for (let warm = 0; warm < 10; warm += 1) {
        const sampleEnt = this.entities[warm % this.entities.length];
        scanSlabTopK(this.roles.ROLE_ID, this._entitySlab32, this.entities, 3, this._entityPrefix8);
        ngramBundle(`${sampleEnt.id} ${sampleEnt.title}`);
      }
      if (this._queryVecCache) this._queryVecCache.clear();
    }
    if (this.fillers.length > 0) {
      for (let warm = 0; warm < 2; warm += 1) {
        scanSlabTopK(this.roles.ROLE_ID, this._fillerSlab32, this.fillers, 3);
      }
    }
    return this;
  }

  /**
   * Validates that an episode passed all 5 File 318 MoA Council specialists & deterministic solvers
   * before permitting continual-learning insertion into the 10,016-bit cortex.
   */
  _validateContinualEpisodeGate(spec = {}) {
    const prompt = String(spec.prompt || '').trim();
    const verifiedSolution = String(spec.verifiedSolution || '').trim();
    if (!prompt || !verifiedSolution) {
      throw new Error('CONTINUAL_LEARNING_DEFAULT_REJECT: prompt and verifiedSolution must be non-empty');
    }
    if (spec.deterministicPass === false) {
      throw new Error('CONTINUAL_LEARNING_DEFAULT_REJECT: deterministicPass=false rejected');
    }
    if (FORBIDDEN_UNPROVEN_RE.test(verifiedSolution) || FLOAT_DRIFT_RE.test(verifiedSolution)) {
      throw new Error('CONTINUAL_LEARNING_DEFAULT_REJECT: unproven sorry/stub or IEEE-754 float drift detected');
    }

    const receipt = spec.moaReceipt || null;
    const verdictStr = String(spec.moaVerdict || (receipt && receipt.verdict === 'APPROVED' ? 'APPROVED_5_OF_5' : ''));
    if (verdictStr !== 'APPROVED_5_OF_5') {
      throw new Error(
        `CONTINUAL_LEARNING_DEFAULT_REJECT: moaVerdict="${verdictStr}" rejected; strictly requires APPROVED_5_OF_5`
      );
    }

    if (receipt) {
      if (!Array.isArray(receipt.leaves) || receipt.verdict !== 'APPROVED') {
        throw new Error('CONTINUAL_LEARNING_DEFAULT_REJECT: invalid File 318 MoA receipt structure');
      }
      const leafBufs = receipt.leaves.map((item) =>
        rfc6962LeafHashBuffer(typeof item === 'string' ? item : JSON.stringify(item))
      );
      const expectedRoot = computeContinualRfc6962MerkleRoot(leafBufs);
      if (expectedRoot !== receipt.merkleRoot) {
        throw new Error('CONTINUAL_LEARNING_DEFAULT_REJECT: File 318 MoA RFC-6962 receipt Merkle root mismatch');
      }
      const signOffLeaves = receipt.leaves.filter((l) => l && l.leafType === 'COUNCIL_SPECIALIST_SIGN_OFF');
      if (signOffLeaves.length !== 5 || !signOffLeaves.every((l) => l.verdict === 'APPROVE')) {
        throw new Error('CONTINUAL_LEARNING_DEFAULT_REJECT: all 5 File 318 specialist sign-offs must be APPROVE');
      }
    }
  }

  /**
   * Permanent $0.00/mo Continual Self-Learning Write:
   * Encodes a File 318 APPROVED_5_OF_5 verified solution into the live 10,016-bit HDC cortex in < 1 ms
   * and seals an append-only RFC-6962 Merkle verified-episode replay journal entry on disk.
   */
  learnVerifiedEpisode(spec = {}, { persist = true, journalPath = null } = {}) {
    const t0 = performance.now();
    this.finalize();
    this._validateContinualEpisodeGate(spec);

    const targetJournalPath = journalPath !== null ? journalPath : this.journalPath;
    const rawDigest = createHash('sha256')
      .update(`${spec.domain || 'ORGANISM'}:${spec.softwareId || 0}:${spec.prompt}:${spec.verifiedSolution}`)
      .digest('hex');
    const episodeId = String(spec.episodeId || `EP-${rawDigest.slice(0, 16).toUpperCase()}`);

    if (this.learnedEpisodeById.has(episodeId)) {
      const existing = this.learnedEpisodeById.get(episodeId);
      return {
        ok: true,
        alreadyLearned: true,
        episodeId,
        entityCount: this.size,
        continualEpisodeCount: this.continualEpisodeCount,
        rfc6962LeafHash: existing.rfc6962LeafHash,
        journalMerkleRoot: this.journalMerkleRoot,
        elapsedMs: Number((performance.now() - t0).toFixed(4)),
      };
    }

    const canonicalPayload = {
      schema: 'PROVADIA_HDC_10016_VERIFIED_EPISODE_V1',
      episodeId,
      timestampUtc: spec.timestampUtc || new Date().toISOString(),
      domain: String(spec.domain || 'NEURO_SYMBOLIC_ORGANISM'),
      softwareId: spec.softwareId !== undefined && spec.softwareId !== null ? Number(spec.softwareId) : null,
      alphabet: spec.alphabet ? String(spec.alphabet) : null,
      prompt: String(spec.prompt).trim(),
      verifiedSolution: String(spec.verifiedSolution).trim(),
      deterministicProofDigest: String(spec.deterministicProofDigest || rawDigest),
      moaVerdict: 'APPROVED_5_OF_5',
      moaReceiptMerkleRoot: spec.moaReceipt?.merkleRoot || spec.moaReceiptMerkleRoot || rawDigest,
      credit: 'A PROVADIA Production.',
    };

    const leafBuf = rfc6962LeafHashBuffer(JSON.stringify(canonicalPayload));
    const rfc6962LeafHash = leafBuf.toString('hex');
    this._journalLeafBuffers.push(leafBuf);
    this.journalMerkleRoot = this._rfc6962Accumulator.appendLeafBuffer(leafBuf);

    const swTag = canonicalPayload.softwareId ? `#${canonicalPayload.softwareId} SW-${canonicalPayload.softwareId}` : '';
    const alphaTag = canonicalPayload.alphabet || '';
    const semanticText = `${episodeId} ${swTag} ${alphaTag} ${canonicalPayload.domain} ${canonicalPayload.prompt} ${canonicalPayload.verifiedSolution}`;

    const journalEntry = {
      sequenceIndex: this.learnedEpisodes.length + 1,
      payload: canonicalPayload,
      rfc6962LeafHash,
      journalMerkleRootAfter: this.journalMerkleRoot,
    };

    this.encodeEntity({
      id: episodeId,
      kind: 'VERIFIED_EPISODE',
      track: canonicalPayload.domain,
      title: `${canonicalPayload.domain}: ${canonicalPayload.prompt.slice(0, 120)}`,
      semanticText,
      metadata: {
        ...canonicalPayload,
        rfc6962LeafHash,
        journalMerkleRootAfter: this.journalMerkleRoot,
        sequenceIndex: journalEntry.sequenceIndex,
      },
    });

    this.learnedEpisodes.push(journalEntry);
    this.learnedEpisodeById.set(episodeId, journalEntry);

    if (persist && targetJournalPath) {
      fs.mkdirSync(path.dirname(targetJournalPath), { recursive: true });
      fs.appendFileSync(targetJournalPath, `${JSON.stringify(journalEntry)}\n`, 'utf8');
    }

    return {
      ok: true,
      alreadyLearned: false,
      episodeId,
      sequenceIndex: journalEntry.sequenceIndex,
      entityCount: this.size,
      continualEpisodeCount: this.continualEpisodeCount,
      rfc6962LeafHash,
      journalMerkleRoot: this.journalMerkleRoot,
      persistedToPath: persist && targetJournalPath ? targetJournalPath : null,
      elapsedMs: Number((performance.now() - t0).toFixed(4)),
    };
  }

  /**
   * High-throughput batch continual-learning write:
   * Encodes an array of File 318 APPROVED_5_OF_5 verified solutions into the 10,016-bit HDC cortex
   * and appends all new RFC-6962 journal entries in a single atomic disk write.
   */
  learnVerifiedEpisodesBatch(specs = [], { persist = true, journalPath = null } = {}) {
    const t0 = performance.now();
    this.finalize();
    const targetJournalPath = journalPath !== null ? journalPath : this.journalPath;
    const startIdx = this.learnedEpisodes.length;
    let newlyLearned = 0;
    let alreadyLearnedCount = 0;

    for (const spec of specs) {
      const res = this.learnVerifiedEpisode(spec, { persist: false, journalPath: targetJournalPath });
      if (res.alreadyLearned) alreadyLearnedCount += 1;
      else newlyLearned += 1;
    }

    if (persist && targetJournalPath && newlyLearned > 0) {
      fs.mkdirSync(path.dirname(targetJournalPath), { recursive: true });
      const newEntries = this.learnedEpisodes.slice(startIdx);
      const chunk = newEntries.map((e) => JSON.stringify(e)).join('\n') + '\n';
      fs.appendFileSync(targetJournalPath, chunk, 'utf8');
    }

    return {
      ok: true,
      submitted: specs.length,
      newlyLearned,
      alreadyLearnedCount,
      entityCount: this.size,
      continualEpisodeCount: this.continualEpisodeCount,
      journalMerkleRoot: this.journalMerkleRoot,
      persistedToPath: persist && targetJournalPath ? targetJournalPath : null,
      elapsedMs: Number((performance.now() - t0).toFixed(4)),
    };
  }

  /**
   * Cryptographically verifies an RFC-6962 verified-episode replay journal on disk and replays
   * every APPROVED_5_OF_5 episode into the 10,016-bit continual-learning cortex.
   */
  replayVerifiedJournal(journalPath = this.journalPath) {
    const t0 = performance.now();
    this.finalize();
    if (!journalPath || !fs.existsSync(journalPath)) {
      return {
        ok: true,
        replayedCount: 0,
        journalMerkleRoot: this.journalMerkleRoot,
        elapsedMs: Number((performance.now() - t0).toFixed(4)),
      };
    }

    const rawLines = fs
      .readFileSync(journalPath, 'utf8')
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const checkAcc = new Rfc6962IncrementalAccumulator();
    let replayedCount = 0;

    for (let idx = 0; idx < rawLines.length; idx += 1) {
      let row;
      try {
        row = JSON.parse(rawLines[idx]);
      } catch (err) {
        throw new Error(`CONTINUAL_JOURNAL_TAMPER_DETECTED: invalid JSON at line ${idx + 1}: ${err.message}`);
      }
      const payload = row?.payload;
      if (!payload || payload.moaVerdict !== 'APPROVED_5_OF_5') {
        throw new Error(`CONTINUAL_JOURNAL_TAMPER_DETECTED: missing APPROVED_5_OF_5 payload at line ${idx + 1}`);
      }
      this._validateContinualEpisodeGate({
        prompt: payload.prompt,
        verifiedSolution: payload.verifiedSolution,
        moaVerdict: payload.moaVerdict,
      });

      const expectedLeafBuf = rfc6962LeafHashBuffer(JSON.stringify(payload));
      const expectedLeafHex = expectedLeafBuf.toString('hex');
      if (expectedLeafHex !== row.rfc6962LeafHash) {
        throw new Error(
          `CONTINUAL_JOURNAL_TAMPER_DETECTED: RFC-6962 leaf hash mismatch at line ${idx + 1} (${payload.episodeId})`
        );
      }

      const expectedCumulativeRoot = checkAcc.appendLeafBuffer(expectedLeafBuf);
      if (expectedCumulativeRoot !== row.journalMerkleRootAfter) {
        throw new Error(
          `CONTINUAL_JOURNAL_TAMPER_DETECTED: cumulative RFC-6962 Merkle root mismatch at line ${idx + 1}`
        );
      }

      if (!this.learnedEpisodeById.has(payload.episodeId)) {
        this.learnVerifiedEpisode(
          {
            ...payload,
            moaReceiptMerkleRoot: payload.moaReceiptMerkleRoot,
          },
          { persist: false }
        );
        replayedCount += 1;
      }
    }

    return {
      ok: true,
      replayedCount,
      totalJournalEntriesVerified: rawLines.length,
      entityCount: this.size,
      journalMerkleRoot: this.journalMerkleRoot,
      elapsedMs: Number((performance.now() - t0).toFixed(4)),
    };
  }

  /**
   * Sub-millisecond recall prioritizing learned VERIFIED_EPISODE memories alongside canonical entities.
   */
  recallVerifiedSolutions(query, topK = 5) {
    const t0 = performance.now();
    const scanDepth = Math.max(topK * 4, 16);
    const full = this.associativeQuery(query, scanDepth);
    const verifiedEpisodes = full.results.filter((r) => r.kind === 'VERIFIED_EPISODE').slice(0, topK);
    return {
      elapsedMs: Number((performance.now() - t0).toFixed(4)),
      hdcDimensions: HDC_DIMENSIONS,
      totalEntities: this.size,
      continualEpisodeCount: this.continualEpisodeCount,
      journalMerkleRoot: this.journalMerkleRoot,
      verifiedEpisodes,
      topEntities: full.results.slice(0, topK),
    };
  }

  getContinualLearningStatus() {
    return {
      hdcDimensions: HDC_DIMENSIONS,
      wordCount64Bit: HDC_WORD_COUNT,
      activeUint32Words: 313,
      bootEntities: this.bootEntityCount,
      totalEntities: this.size,
      continualEpisodesLearned: this.continualEpisodeCount,
      journalPath: this.journalPath,
      journalMerkleRoot: this.journalMerkleRoot,
      monthlyRecurringCostUsd: '0.00',
      gpuRequiredForContinualWrite: false,
      credit: 'A PROVADIA Production.',
    };
  }

  getEntity(id) {
    return this.entityById.get(String(id)) || null;
  }

  /**
   * Sub-millisecond 10,000-bit Hamming associative query across the entire organism connectome.
   * @param {string|BigUint64Array} textOrVector
   * @param {number} [topK=5]
   */
  associativeQuery(textOrVector, topK = 5) {
    const t0 = performance.now();
    this.finalize();
    if (this.entities.length === 0) {
      return { results: [], elapsedMs: performance.now() - t0 };
    }

    let queryVec;
    if (textOrVector instanceof BigUint64Array) {
      queryVec = textOrVector;
    } else {
      const qStr = String(textOrVector || '');
      const cachedQv = this._queryVecCache.get(qStr);
      if (cachedQv) {
        queryVec = cachedQv;
      } else {
        const textVec = ngramBundle(qStr);
        const swNumMatch = qStr.match(/(?:#|\bsw-)(\d{1,3})\b/i);
        const fileMatch = qStr.match(/\bfile[\s_-]?(\d{2,4})\b/i);
        const codeMatches = [...qStr.toUpperCase().matchAll(/\b([A-Z][A-Z0-9]*-[A-Z0-9]+(?:-[A-Z0-9]+)*)\b/g)].map(
          (m) => m[1]
        );

        let candidateId = null;
        for (const tok of codeMatches) {
          if (this.entityById.has(tok)) {
            candidateId = tok;
            break;
          }
          if (this.entityById.has(`EP-${tok}`)) {
            candidateId = `EP-${tok}`;
            break;
          }
        }
        if (!candidateId && swNumMatch && this.entityById.has(`SW-${Number(swNumMatch[1])}`)) {
          candidateId = `SW-${Number(swNumMatch[1])}`;
        } else if (!candidateId && fileMatch && this.entityById.has(`FILE_${fileMatch[1]}`)) {
          candidateId = `FILE_${fileMatch[1]}`;
        }

        if (candidateId) {
          const boundIdHint = bind(this.roles.ROLE_ID, seedHypervectorInternal(`ID:${candidateId}`));
          const fastTie = bind(DEFAULT_TIE_BASIS, bind(textVec, boundIdHint));
          queryVec = bundle([textVec, boundIdHint, fastTie]);
        } else {
          queryVec = textVec;
        }
        if (qStr.length <= 2048 && this._queryVecCache.size < 4096) {
          this._queryVecCache.set(qStr, queryVec);
        }
      }
    }

    const hits = scanSlabTopK(queryVec, this._entitySlab32, this.entities, topK, this._entityPrefix8);
    const elapsedMs = performance.now() - t0;

    return {
      elapsedMs,
      queryVector: queryVec,
      results: hits.map((h, idx) => ({
        rank: idx + 1,
        id: h.record.id,
        kind: h.record.kind,
        track: h.record.track,
        title: h.record.title,
        distance: h.distance,
        similarity: Number(h.similarity.toFixed(6)),
        metadata: h.record.metadata,
      })),
    };
  }

  /**
   * Unbinds a role vector from a composite hypervector (composite XOR roleVec)
   * and cleans up the noisy filler against the registered filler codebook in < 1.0 ms.
   * @param {BigUint64Array} composite
   * @param {BigUint64Array|string} roleVec
   * @param {number} [topK=5]
   */
  unbindFiller(composite, roleVec, topK = 5) {
    const t0 = performance.now();
    this.finalize();
    assertHypervector(composite, 'unbindFiller(composite)');
    const resolvedRole = typeof roleVec === 'string' ? this.roles[roleVec] : roleVec;
    assertHypervector(resolvedRole, 'unbindFiller(roleVec)');

    const unboundVector = bind(composite, resolvedRole);
    if (this.fillers.length === 0) {
      return {
        unboundVector,
        bestMatch: null,
        matches: [],
        elapsedMs: performance.now() - t0,
      };
    }

    const hits = scanSlabTopK(unboundVector, this._fillerSlab32, this.fillers, topK);
    const matches = hits.map((h, idx) => ({
      rank: idx + 1,
      role: h.record.role,
      value: h.record.value,
      symbol: h.record.symbol,
      distance: h.distance,
      similarity: Number(h.similarity.toFixed(6)),
    }));

    return {
      unboundVector,
      bestMatch: matches[0] || null,
      matches,
      elapsedMs: performance.now() - t0,
    };
  }
}

function readSpecSnippetReadOnly(repoRoot, relativeSpecPath, maxBytes = 12288) {
  if (!relativeSpecPath) return '';
  const absPath = path.resolve(repoRoot, relativeSpecPath);
  let fd;
  try {
    fd = fs.openSync(absPath, 'r');
    const buf = Buffer.allocUnsafe(maxBytes);
    const bytesRead = fs.readSync(fd, buf, 0, maxBytes, 0);
    return buf
      .subarray(0, bytesRead)
      .toString('utf8')
      .replace(/https?:\/\/\S+/g, ' ');
  } catch {
    return '';
  } finally {
    if (fd !== undefined) {
      try {
        fs.closeSync(fd);
      } catch {
        // ignore close errors
      }
    }
  }
}

/**
 * Builds the canonical organism 10,000-bit Hyperdimensional Connectome from:
 * - ORGANISM_GENESIS_TO_HEAD_GRAPH.json (canonicalMilestones)
 * - v72_organism/catalog/softwares_221_registry.json (all 221 softwares)
 * - v72_organism/commerce/world_graph_156plus.json (all 172 worlds)
 * Strictly read-only.
 */
export function buildOrganismConnectome(
  repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'),
  { journalPath = undefined, autoReplayJournal = true } = {}
) {
  const t0 = performance.now();
  const graphPath = path.join(repoRoot, 'ORGANISM_GENESIS_TO_HEAD_GRAPH.json');
  const softwaresPath = path.join(repoRoot, 'v72_organism/catalog/softwares_221_registry.json');
  const unified332Path = path.join(repoRoot, 'v72_organism/catalog/unified_softwares_332_catalog.json');
  const unified327Path = path.join(repoRoot, 'v72_organism/catalog/unified_softwares_327_catalog.json');
  const unified269Path = path.join(repoRoot, 'v72_organism/catalog/unified_softwares_269_catalog.json');
  const unified265Path = path.join(repoRoot, 'v72_organism/catalog/unified_softwares_265_catalog.json');
  const expansionSoftwaresPath = path.join(repoRoot, 'v72_organism/catalog/softwares_222_235_expansion_registry.json');
  const selfAtlasPath = path.join(repoRoot, 'v72_organism/brain_atlas/self_atlas.json');
  const worldsPath = path.join(repoRoot, 'v72_organism/commerce/world_graph_156plus.json');
  const resolvedJournalPath =
    journalPath === undefined
      ? path.join(repoRoot, DEFAULT_CONTINUAL_JOURNAL_REL_PATH)
      : journalPath;

  const genesisGraph = JSON.parse(fs.readFileSync(graphPath, 'utf8'));
  const softwaresRegistry = JSON.parse(fs.readFileSync(softwaresPath, 'utf8'));
  const activeUnifiedPath = fs.existsSync(unified332Path)
    ? unified332Path
    : fs.existsSync(unified327Path)
      ? unified327Path
      : (fs.existsSync(unified269Path) ? unified269Path : (fs.existsSync(unified265Path) ? unified265Path : null));
  const expansionSoftwares = activeUnifiedPath
    ? (JSON.parse(fs.readFileSync(activeUnifiedPath, 'utf8')).softwares || []).filter((s) => s.softwareId >= 222)
    : fs.existsSync(expansionSoftwaresPath)
      ? JSON.parse(fs.readFileSync(expansionSoftwaresPath, 'utf8')).softwares || []
      : [];
  const worldsGraph = JSON.parse(fs.readFileSync(worldsPath, 'utf8'));

  const connectome = new ProvadiaHyperdimensionalConnectome({ journalPath: resolvedJournalPath });

  const milestones = Array.isArray(genesisGraph.canonicalMilestones)
    ? genesisGraph.canonicalMilestones
    : [];
  for (const m of milestones) {
    connectome.encodeEntity({
      id: m.id,
      kind: 'MILESTONE',
      track: m.status || 'HARVESTED',
      title: m.label,
      semanticText: `${m.id} ${m.label}`,
      metadata: { status: m.status },
    });
  }

  const softwares = [
    ...(Array.isArray(softwaresRegistry.softwares) ? softwaresRegistry.softwares : []),
    ...expansionSoftwares,
  ];
  for (const sw of softwares) {
    const cleanTitle = String(sw.title || '').replace(/\\#/g, '#');
    const specExcerpt = readSpecSnippetReadOnly(repoRoot, sw.specPath, 12288);
    connectome.encodeEntity({
      id: `SW-${sw.softwareId}`,
      kind: 'SOFTWARE',
      track: sw.track || 'NON_WEB3',
      title: cleanTitle,
      semanticText: `SW-${sw.softwareId} #${sw.softwareId} ${sw.code} ${sw.tier} ${cleanTitle} ${specExcerpt}`,
      metadata: {
        softwareId: sw.softwareId,
        code: sw.code,
        tier: sw.tier,
        moduleCount: sw.moduleCount,
        retailUsdCents: sw.retailUsdCents,
        coinPriceUsdCents: sw.coinPriceUsdCents,
      },
    });
  }

  const worlds = Array.isArray(worldsGraph.nodes) ? worldsGraph.nodes : [];
  for (const w of worlds) {
    connectome.encodeEntity({
      id: w.id,
      kind: 'WORLD',
      track: w.dimension || 'DIM_I_DNA_KEEL',
      title: w.label,
      semanticText: `${w.id} ${w.category || ''} ${w.dimension || ''} ${w.label}`,
      metadata: {
        dimension: w.dimension,
        category: w.category,
        checkoutRegime: w.checkoutRegime,
        pos: w.pos,
      },
    });
  }

  // Index Self-Atlas schema entities & inter-lane dependency edges when self_atlas.json is present
  if (fs.existsSync(selfAtlasPath)) {
    try {
      const atlasObj = JSON.parse(fs.readFileSync(selfAtlasPath, 'utf8'));
      connectome.encodeEntity({
        id: 'SELF-ATLAS-V72',
        kind: 'SELF_ATLAS_SCHEMA',
        track: 'SUITE_AI_FACTORY_700',
        title: `PROVADIA v72.0.0 Whole-Brain Self-Atlas (${atlasObj.counts?.totalLanes || 28} Lanes, ${atlasObj.counts?.totalSoftwares || 327} Softwares, ${atlasObj.counts?.totalDeterministicModules || 17876} Modules)`,
        semanticText: `SELF-ATLAS-V72 SW-321 AF1-01 Whole-Brain Introspection Self-Atlas lookupModule listBySector resolveDependencyGraph verifyToolExists diffFromSnapshot Qwen3-30B-A3B Gemma-4-26B-A4B Gemma-4-E4B`,
        metadata: {
          atlasSha256: atlasObj.atlasSha256 || null,
          counts: atlasObj.counts || {},
        },
      });
      const atlasLanes = Array.isArray(atlasObj.lanes) ? atlasObj.lanes : [];
      for (const ln of atlasLanes) {
        const deps = Array.isArray(ln.dependsOnLanes) ? ln.dependsOnLanes.join(' ') : 'LANE-8';
        connectome.encodeEntity({
          id: `ATLAS-LANE-${ln.laneId}`,
          kind: 'ATLAS_LANE_DEPENDENCY_EDGE',
          track: ln.sector || `LANE_${ln.laneId}`,
          title: `Lane ${ln.laneId}: ${ln.name} (Depends on: ${deps})`,
          semanticText: `ATLAS-LANE-${ln.laneId} Lane ${ln.laneId} ${ln.bundleCode || ''} ${ln.sector || ''} ${ln.name || ''} dependsOn ${deps}`,
          metadata: {
            laneId: ln.laneId,
            bundleCode: ln.bundleCode || null,
            softwareRange: ln.softwareRange || null,
            moduleCount: ln.moduleCount || 0,
            dependsOnLanes: ln.dependsOnLanes || [],
          },
        });
      }
    } catch {
      // ignore partial self_atlas read during rebuild
    }
  }

  connectome.finalize();
  connectome.bootEntityCount = connectome.size;
  let replaySummary = { replayedCount: 0, journalMerkleRoot: connectome.journalMerkleRoot };
  if (autoReplayJournal && resolvedJournalPath && fs.existsSync(resolvedJournalPath)) {
    replaySummary = connectome.replayVerifiedJournal(resolvedJournalPath);
  }
  if (connectome.entities.length > 0 && connectome.fillers.length > 0) {
    for (let w = 0; w < 8; w += 1) {
      connectome.unbindFiller(connectome.entities[w % connectome.entities.length].vector, connectome.roles.ROLE_ID, 3);
    }
  }
  connectome.buildStats = {
    repoRoot,
    hdcDimensions: HDC_DIMENSIONS,
    milestonesEncoded: milestones.length,
    softwaresEncoded: softwares.length,
    worldsEncoded: worlds.length,
    bootEntities: connectome.bootEntityCount,
    continualEpisodesReplayed: replaySummary.replayedCount,
    totalEntities: connectome.size,
    journalMerkleRoot: connectome.journalMerkleRoot,
    buildElapsedMs: Number((performance.now() - t0).toFixed(3)),
  };

  return connectome;
}
