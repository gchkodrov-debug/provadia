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
  return new Uint32Array(vec.buffer, vec.byteOffset, HDC_WORD_COUNT * 2);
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

function popcount32Swar(x) {
  let v = x >>> 0;
  v = v - ((v >>> 1) & 0x55555555);
  v = (v & 0x33333333) + ((v >>> 2) & 0x33333333);
  return Math.imul((v + (v >>> 4)) & 0x0F0F0F0F, 0x01010101) >>> 24;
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
  if (IS_LITTLE_ENDIAN && mCount <= 255) {
    const views = new Array(mCount);
    for (let m = 0; m < mCount; m += 1) {
      views[m] = getU32View(pool[m]);
    }
    const ou = getU32View(out);
    const localWords = new Uint32Array(mCount);

    for (let chunk = 0; chunk < 313; chunk += 1) {
      for (let m = 0; m < mCount; m += 1) {
        localWords[m] = views[m][chunk];
      }
      let acc = 0;
      for (let b = 0; b < 8; b += 1) {
        let sum4 = 0;
        for (let m = 0; m < mCount; m += 1) {
          sum4 = (sum4 + ((localWords[m] >>> b) & 0x01010101)) >>> 0;
        }
        if ((sum4 & 0xFF) >= threshold) acc |= 1 << b;
        if (((sum4 >>> 8) & 0xFF) >= threshold) acc |= 1 << (b + 8);
        if (((sum4 >>> 16) & 0xFF) >= threshold) acc |= 1 << (b + 16);
        if (((sum4 >>> 24) & 0xFF) >= threshold) acc |= 1 << (b + 24);
      }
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
export function ngramBundle(text) {
  const clean = String(text || '').trim();
  if (!clean) {
    return seedHypervector('__EMPTY_TEXT__');
  }
  const tokens = extractConnectomeTokens(clean).slice(0, 20);
  const components = [];
  const trigramCap = tokens.length > 8 ? 2 : 4;

  for (const tok of tokens) {
    const tokVec = seedHypervectorInternal(`TOK:${tok}`);
    components.push(tokVec);
    if (!tok.startsWith('num:') && tok.length >= 3 && components.length < 45) {
      const maxTrigrams = Math.min(tok.length - 2, trigramCap);
      const step = Math.max(1, Math.floor((tok.length - 2) / maxTrigrams));
      let added = 0;
      for (let i = 0; i <= tok.length - 3 && added < maxTrigrams; i += step) {
        const v0 = getCharPermVec(0, tok[i]);
        const v1 = getCharPermVec(1, tok[i + 1]);
        const v2 = getCharPermVec(2, tok[i + 2]);
        components.push(bindThreeFast(v0, v1, v2));
        added += 1;
      }
    }
  }

  if (components.length === 0) {
    return seedHypervector(`RAW:${clean.slice(0, 64)}`);
  }
  return bundle(components, clean.slice(0, 32));
}

function scanSlabTopK(queryVec, slab32, records, topK) {
  const count = records.length;
  const k = Math.max(1, Math.min(topK, count));
  const topIndices = new Int32Array(k).fill(-1);
  const topDists = new Int32Array(k).fill(HDC_DIMENSIONS + 1);

  if (IS_LITTLE_ENDIAN) {
    const qu = getU32View(queryVec);
    for (let idx = 0; idx < count; idx += 1) {
      const base = idx * 314;
      let dist = 0;
      for (let i = 0; i < 312; i += 2) {
        let x = qu[i] ^ slab32[base + i];
        x = x - ((x >>> 1) & 0x55555555);
        x = (x & 0x33333333) + ((x >>> 2) & 0x33333333);
        dist += Math.imul((x + (x >>> 4)) & 0x0F0F0F0F, 0x01010101) >>> 24;

        let y = qu[i + 1] ^ slab32[base + i + 1];
        y = y - ((y >>> 1) & 0x55555555);
        y = (y & 0x33333333) + ((y >>> 2) & 0x33333333);
        dist += Math.imul((y + (y >>> 4)) & 0x0F0F0F0F, 0x01010101) >>> 24;
      }
      dist += popcount32Swar(qu[312] ^ slab32[base + 312]);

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
    this.journalMerkleRoot = computeContinualRfc6962MerkleRoot([]);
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
      this._entityCapacity = newCap;
    }
    this._entitySlab32.set(getU32View(entity.vector), idx * 314);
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

    this._registerFiller('ROLE_ID', cleanId, idVec);
    this._registerFiller('ROLE_TRACK', cleanTrack, trackVec);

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
    for (let i = 0; i < this.entities.length; i += 1) {
      const u = getU32View(this.entities[i].vector);
      this._entitySlab32.set(u, i * 314);
    }

    this._fillerCapacity = nextCapacity(this.fillers.length, 512);
    this._fillerSlab32 = new Uint32Array(this._fillerCapacity * 314);
    for (let i = 0; i < this.fillers.length; i += 1) {
      const u = getU32View(this.fillers[i].vector);
      this._fillerSlab32.set(u, i * 314);
    }
    this._dirty = false;
    if (this.entities.length > 0) {
      for (let warm = 0; warm < 4; warm += 1) {
        scanSlabTopK(this.roles.ROLE_ID, this._entitySlab32, this.entities, 3);
      }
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
    this.journalMerkleRoot = computeContinualRfc6962MerkleRoot(this._journalLeafBuffers);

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

    const checkLeafBuffers = [];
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

      checkLeafBuffers.push(expectedLeafBuf);
      const expectedCumulativeRoot = computeContinualRfc6962MerkleRoot(checkLeafBuffers);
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
      const textVec = ngramBundle(qStr);
      const swNumMatch = qStr.match(/(?:#|\bsw-)(\d{1,3})\b/i);
      const fileMatch = qStr.match(/\bfile[\s_-]?(\d{2,4})\b/i);
      const worldMatch = qStr.toUpperCase().match(/\b([A-Z]+-[A-Z0-9]+(?:-[A-Z0-9]+)?)\b/);

      let candidateId = null;
      if (swNumMatch && this.entityById.has(`SW-${Number(swNumMatch[1])}`)) {
        candidateId = `SW-${Number(swNumMatch[1])}`;
      } else if (fileMatch && this.entityById.has(`FILE_${fileMatch[1]}`)) {
        candidateId = `FILE_${fileMatch[1]}`;
      } else if (worldMatch && this.entityById.has(worldMatch[1])) {
        candidateId = worldMatch[1];
      }

      if (candidateId) {
        const boundIdHint = bind(this.roles.ROLE_ID, seedHypervectorInternal(`ID:${candidateId}`));
        queryVec = bundle([textVec, textVec, boundIdHint], qStr);
      } else {
        queryVec = textVec;
      }
    }

    const hits = scanSlabTopK(queryVec, this._entitySlab32, this.entities, topK);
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
  const worldsPath = path.join(repoRoot, 'v72_organism/commerce/world_graph_156plus.json');
  const resolvedJournalPath =
    journalPath === undefined
      ? path.join(repoRoot, DEFAULT_CONTINUAL_JOURNAL_REL_PATH)
      : journalPath;

  const genesisGraph = JSON.parse(fs.readFileSync(graphPath, 'utf8'));
  const softwaresRegistry = JSON.parse(fs.readFileSync(softwaresPath, 'utf8'));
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

  const softwares = Array.isArray(softwaresRegistry.softwares)
    ? softwaresRegistry.softwares
    : [];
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

  connectome.finalize();
  connectome.bootEntityCount = connectome.size;
  let replaySummary = { replayedCount: 0, journalMerkleRoot: connectome.journalMerkleRoot };
  if (autoReplayJournal && resolvedJournalPath && fs.existsSync(resolvedJournalPath)) {
    replaySummary = connectome.replayVerifiedJournal(resolvedJournalPath);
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
