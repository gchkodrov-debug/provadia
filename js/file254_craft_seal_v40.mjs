/**
 * PROVADIA v40.0.0-rc1 — LANE B: FILE 254 CRAFT SEAL STRICT SHA-256 MODULE (Reg 123 #38)
 * ======================================================================================
 * Replaces the defective non-SHA fallback (`...offline0000...000`) and overstated anchor text
 * in `site_deploy_provadiacoin/cartridges/*.prv.html` (L257–274, L315–336):
 *   1. Requires genuine SHA-256 (WebCrypto `crypto.subtle` or pure-JS FIPS 180-4 SHA-256).
 *   2. If hashing fails or is unavailable -> returns `{ ok: false, status: 'DIGEST_UNAVAILABLE' }`
 *      and NEVER emits a fake digest or attempts anchoring.
 *   3. Strict anchor verification: NEVER claims anchored unless `res.ok`, `j.ok`, non-empty
 *      `j.receipt.receiptId`, AND `j.receipt.payloadSha256 === digest` all hold.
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

function rotr(x, n) { return (x >>> n) | (x << (32 - n)); }

export function pureJsSha256Hex(input) {
  const bytes = input instanceof Uint8Array ? input : new TextEncoder().encode(String(input ?? ''));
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
    for (let i = 0; i < 16; i += 1) W[i] = view.getUint32(off + i * 4, false);
    for (let i = 16; i < 64; i += 1) {
      const s0 = rotr(W[i - 15], 7) ^ rotr(W[i - 15], 18) ^ (W[i - 15] >>> 3);
      const s1 = rotr(W[i - 2], 17) ^ rotr(W[i - 2], 19) ^ (W[i - 2] >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i += 1) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + SHA256_K[i] + W[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0;
      d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
  }
  return Array.from(H).map((v) => v.toString(16).padStart(8, '0')).join('');
}

export async function computeCraftSealSha256(payloadStr, { subtle = globalThis?.crypto?.subtle, allowPureJsFallback = true } = {}) {
  try {
    if (subtle && typeof subtle.digest === 'function') {
      const buf = new TextEncoder().encode(String(payloadStr));
      const hash = await subtle.digest('SHA-256', buf);
      const hex = Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, '0')).join('');
      if (/^[0-9a-f]{64}$/.test(hex)) return { ok: true, status: 'SHA256_WEBCRYPTO', digest: hex };
    }
  } catch (_) {
    if (!allowPureJsFallback) return { ok: false, status: 'DIGEST_UNAVAILABLE', digest: null };
  }
  if (!allowPureJsFallback) return { ok: false, status: 'DIGEST_UNAVAILABLE', digest: null };
  try {
    const hex = pureJsSha256Hex(String(payloadStr));
    if (/^[0-9a-f]{64}$/.test(hex)) return { ok: true, status: 'SHA256_PURE_JS', digest: hex };
  } catch (_) {}
  return { ok: false, status: 'DIGEST_UNAVAILABLE', digest: null };
}

export async function stampCraftSealStrict({
  cartridgeId,
  title,
  stateObj,
  apiBase = '',
  fetchImpl = globalThis.fetch,
  subtle = globalThis?.crypto?.subtle,
  allowPureJsFallback = true,
}) {
  const payloadStr = JSON.stringify({ cartridgeId, state: stateObj });
  const seal = await computeCraftSealSha256(payloadStr, { subtle, allowPureJsFallback });
  if (!seal.ok || !seal.digest) {
    return { ok: false, anchored: false, status: 'DIGEST_UNAVAILABLE', digest: null, receiptId: null };
  }
  if (!apiBase) {
    return { ok: true, anchored: false, status: 'LOCAL_SHA256_ONLY_OFFLINE', digest: seal.digest, receiptId: null };
  }
  try {
    const r = await fetchImpl(`${apiBase.replace(/\/+$/, '')}/api/saltmint/receipt`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind: 'CARTRIDGE_CRAFT_SEAL', cartridgeId, title, payloadSha256: seal.digest }),
    });
    if (!r || !r.ok) {
      return { ok: true, anchored: false, status: 'ANCHOR_REQUEST_FAILED_LOCAL_SHA256_ONLY', digest: seal.digest, receiptId: null };
    }
    const j = await r.json();
    const receipt = j && j.receipt;
    const receiptId = receipt && typeof receipt.receiptId === 'string' && receipt.receiptId.trim() ? receipt.receiptId.trim() : null;
    if (!j || j.ok !== true || !receiptId) {
      return { ok: false, anchored: false, status: 'ANCHOR_UNVERIFIED_MISSING_RECEIPT_ID', digest: seal.digest, receiptId: null };
    }
    const returnedDigest = typeof receipt.payloadSha256 === 'string' ? receipt.payloadSha256.toLowerCase() : null;
    if (returnedDigest !== seal.digest) {
      return { ok: false, anchored: false, status: 'ANCHOR_UNVERIFIED_DIGEST_MISMATCH', digest: seal.digest, receiptId, returnedDigest };
    }
    return { ok: true, anchored: true, status: 'CHAIN_ANCHOR_VERIFIED', digest: seal.digest, receiptId };
  } catch {
    return { ok: true, anchored: false, status: 'ANCHOR_NETWORK_ERROR_LOCAL_SHA256_ONLY', digest: seal.digest, receiptId: null };
  }
}
