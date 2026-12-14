/**
 * PROVADIA — OPERATION ABSOLUTE COMPLETION (v39.0.0-rc1)
 * Reg #26 & #28 Replacement Module: Canonical UTF-8 (No-BOM) Genuine SHA-256 Digest Engine
 * =========================================================================================
 * Replaces the defective repeated 16-char hashHex() in provadia_unified_civilization_v35.mjs
 * (lines 14-22, 169, 204, 227-229, 243, 251-252) with genuine FIPS 180-4 / RFC 6234 SHA-256
 * computed over deterministic canonical UTF-8 JSON bytes (zero BOM).
 *
 * Isomorphic pure ES Module (Browser + Node.js 18/22+, zero external dependencies, $0.00 spend).
 * Preserves legacy v35 repeated short hashes strictly under `historicalShortHash_v35` for audit continuity.
 */

const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

const SHA256_INIT = new Uint32Array([
  0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
  0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
]);

function rotr(x, n) {
  return (x >>> n) | (x << (32 - n));
}

/**
 * Genuine FIPS 180-4 SHA-256 over raw Uint8Array or UTF-8 string (synchronous, zero deps).
 * Returns exact 64-character lowercase hex digest.
 */
export function sha256HexSync(input) {
  const bytes = input instanceof Uint8Array
    ? input
    : new TextEncoder().encode(String(input ?? ''));

  const bitLenHi = Math.floor((bytes.length * 8) / 0x100000000);
  const bitLenLo = (bytes.length * 8) >>> 0;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes, 0);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, bitLenHi, false);
  view.setUint32(paddedLen - 4, bitLenLo, false);

  const H = new Uint32Array(SHA256_INIT);
  const W = new Uint32Array(64);

  for (let off = 0; off < paddedLen; off += 64) {
    for (let i = 0; i < 16; i += 1) {
      W[i] = view.getUint32(off + i * 4, false);
    }
    for (let i = 16; i < 64; i += 1) {
      const s0 = rotr(W[i - 15], 7) ^ rotr(W[i - 15], 18) ^ (W[i - 15] >>> 3);
      const s1 = rotr(W[i - 2], 17) ^ rotr(W[i - 2], 19) ^ (W[i - 2] >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
    }

    let a = H[0], b = H[1], c = H[2], d = H[3];
    let e = H[4], f = H[5], g = H[6], h = H[7];

    for (let i = 0; i < 64; i += 1) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[i] + W[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    H[0] = (H[0] + a) >>> 0;
    H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0;
    H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0;
    H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0;
    H[7] = (H[7] + h) >>> 0;
  }

  let hex = '';
  for (let i = 0; i < 8; i += 1) {
    hex += H[i].toString(16).padStart(8, '0');
  }
  return hex;
}

/**
 * Deterministic canonical JSON serializer (recursively sorted object keys, zero whitespace,
 * strips undefined properties). Guarantees identical UTF-8 byte sequence across platforms.
 */
export function canonicalizeJsonValue(val) {
  if (val === null || typeof val !== 'object') return val;
  if (Array.isArray(val)) return val.map((item) => canonicalizeJsonValue(item));
  const sorted = {};
  const keys = Object.keys(val).sort();
  for (const k of keys) {
    if (val[k] !== undefined) {
      sorted[k] = canonicalizeJsonValue(val[k]);
    }
  }
  return sorted;
}

export function serializeCanonicalUtf8Json(obj) {
  const canonicalJson = JSON.stringify(canonicalizeJsonValue(obj));
  const utf8Bytes = new TextEncoder().encode(canonicalJson);
  return { canonicalJson, utf8Bytes };
}

/**
 * Detects leading UTF-8 BOM (0xEF 0xBB 0xBF) on raw bytes or U+FEFF on string.
 */
export function hasUtf8Bom(raw) {
  if (raw instanceof Uint8Array) {
    return raw.length >= 3 && raw[0] === 0xef && raw[1] === 0xbb && raw[2] === 0xbf;
  }
  if (typeof raw === 'string') {
    return raw.charCodeAt(0) === 0xfeff;
  }
  return false;
}

/**
 * Preserves the legacy v35 repeated 16-char non-cryptographic accumulator strictly for
 * historical provenance comparison (`historicalShortHash_v35`). NEVER use as proofSha256!
 */
export function legacyHistoricalShortHashV35(s) {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  const str = String(s ?? '');
  for (let i = 0; i < str.length; i += 1) {
    const c = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 16777619);
    h2 = Math.imul(h2 ^ c, 2654435761);
  }
  return ((h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0')).repeat(4);
}

/**
 * Computes genuine SHA-256 over canonical UTF-8 JSON bytes (no BOM) for any receipt payload.
 */
export function computeCanonicalReceiptDigest(payloadObj, legacyShortHashInput = null) {
  const { canonicalJson, utf8Bytes } = serializeCanonicalUtf8Json(payloadObj);
  const sha256Hex = sha256HexSync(utf8Bytes);
  return {
    algorithm: 'SHA-256',
    encoding: 'UTF-8-NO-BOM',
    canonicalJson,
    utf8ByteLength: utf8Bytes.length,
    hasUtf8Bom: hasUtf8Bom(utf8Bytes),
    proofSha256: sha256Hex,
    historicalShortHash_v35: legacyShortHashInput != null ? legacyHistoricalShortHashV35(legacyShortHashInput) : null,
  };
}

/**
 * Strict verifier: rejects UTF-8 BOM, rejects repeated-16-char fake hashes, and fails if
 * even 1 single byte of the canonical UTF-8 payload is altered.
 */
export function verifyCanonicalReceiptDigest(rawBytesOrJson, expectedSha256Hex) {
  if (hasUtf8Bom(rawBytesOrJson)) {
    return { ok: false, code: 'UTF8_BOM_REJECTED', expected: expectedSha256Hex, actual: null };
  }
  if (typeof expectedSha256Hex !== 'string' || !/^[0-9a-f]{64}$/.test(expectedSha256Hex)) {
    return { ok: false, code: 'INVALID_SHA256_FORMAT', expected: expectedSha256Hex, actual: null };
  }
  if (expectedSha256Hex.slice(0, 16).repeat(4) === expectedSha256Hex) {
    return { ok: false, code: 'REPEATED_SHORT_HASH_REJECTED', expected: expectedSha256Hex, actual: null };
  }
  const actual = sha256HexSync(rawBytesOrJson);
  if (actual !== expectedSha256Hex) {
    return { ok: false, code: 'DIGEST_MISMATCH', expected: expectedSha256Hex, actual };
  }
  return { ok: true, code: 'SHA256_MATCH', expected: expectedSha256Hex, actual };
}
