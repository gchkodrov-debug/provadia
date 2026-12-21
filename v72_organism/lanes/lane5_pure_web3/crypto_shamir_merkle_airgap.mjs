// Lane 5 Pure Web3 Cryptographic & Constitutional Engines:
// 1. Shamir Secret Sharing over GF(2^8) (Irreducible Rijndael Polynomial 0x11b)
// 2. Merkle-Sum Proof-of-Reserves (PoR) Tree (BigInt + SHA-256, Strict Non-Negative Balance Conservation)
// 3. Strict Dual-Realm Air-Gap Guard (Solana File 195 || Sovereign EVM Chain 777111)
// A PROVADIA Production.

import crypto from 'node:crypto';

// ============================================================================
// 1. SHAMIR SECRET SHARING OVER GF(2^8) (RIJNDAEL IRREDUCIBLE 0x11b)
// ============================================================================

export const RIJNDAEL_IRREDUCIBLE_POLY = 0x11b; // x^8 + x^4 + x^3 + x + 1

/**
 * Addition (and subtraction) in GF(2^8): bitwise XOR.
 */
export function gfAdd(a, b) {
  return (a ^ b) & 0xff;
}

export const gfSub = gfAdd;

/**
 * Multiplication in GF(2^8) modulo x^8 + x^4 + x^3 + x + 1 (0x11b).
 */
export function gfMul(a, b) {
  let x = a & 0xff;
  let y = b & 0xff;
  let prod = 0;
  for (let bit = 0; bit < 8; bit++) {
    if ((y & 1) !== 0) {
      prod ^= x;
    }
    const carry = x & 0x80;
    x = (x << 1) & 0xff;
    if (carry !== 0) {
      x ^= 0x1b; // 0x11b & 0xff
    }
    y >>= 1;
  }
  return prod & 0xff;
}

/**
 * Exponentiation in GF(2^8) via binary square-and-multiply.
 */
export function gfPow(a, exponent) {
  let base = a & 0xff;
  let exp = exponent;
  let result = 1;
  while (exp > 0) {
    if ((exp & 1) !== 0) {
      result = gfMul(result, base);
    }
    base = gfMul(base, base);
    exp >>= 1;
  }
  return result;
}

// Precompute & self-verify Fermat inverse table: a^(-1) = a^254 in GF(2^8)*
const GF256_INV_TABLE = new Uint8Array(256);
for (let elem = 1; elem < 256; elem++) {
  const inv = gfPow(elem, 254);
  if (gfMul(elem, inv) !== 1) {
    throw new Error(`GF(2^8) multiplicative inverse self-check failed at ${elem}`);
  }
  GF256_INV_TABLE[elem] = inv;
}

/**
 * Multiplicative inverse in GF(2^8) modulo 0x11b (Fermat a^254).
 */
export function gfInv(a) {
  const byte = a & 0xff;
  if (byte === 0) {
    throw new RangeError('GF(2^8) multiplicative inverse of 0 is undefined');
  }
  return GF256_INV_TABLE[byte];
}

/**
 * Division a / b in GF(2^8).
 */
export function gfDiv(a, b) {
  return gfMul(a & 0xff, gfInv(b));
}

function deriveDeterministicBytes(seed, byteCount) {
  const seedBuf = typeof seed === 'string' ? Buffer.from(seed, 'utf8') : Buffer.from(seed);
  const out = Buffer.alloc(byteCount);
  let offset = 0;
  let counter = 0;
  while (offset < byteCount) {
    const counterBuf = Buffer.alloc(4);
    counterBuf.writeUInt32BE(counter++, 0);
    const block = crypto
      .createHmac('sha256', seedBuf)
      .update('PROVADIA_GF256_SSS_DRBG:')
      .update(counterBuf)
      .digest();
    const copyLen = Math.min(block.length, byteCount - offset);
    block.copy(out, offset, 0, copyLen);
    offset += copyLen;
  }
  return new Uint8Array(out.buffer, out.byteOffset, out.byteLength);
}

/**
 * Splits a Uint8Array secret into n shares with reconstruction threshold t over GF(2^8).
 * Uses Node CSPRNG by default, or deterministic HMAC-SHA256 DRBG when options.deterministicSeed is set.
 */
export function splitSecret(secret, threshold, totalShares, options = {}) {
  if (!(secret instanceof Uint8Array) || secret.length === 0) {
    throw new TypeError('splitSecret: secret must be a non-empty Uint8Array');
  }
  if (!Number.isInteger(threshold) || !Number.isInteger(totalShares)) {
    throw new TypeError('splitSecret: threshold and totalShares must be integers');
  }
  if (threshold < 2 || threshold > totalShares || totalShares > 255) {
    throw new RangeError('splitSecret: require 2 <= threshold <= totalShares <= 255');
  }

  const secretLen = secret.length;
  const degree = threshold - 1;
  const randomCoeffBytesNeeded = degree * secretLen;
  const coeffStream = options.deterministicSeed !== undefined
    ? deriveDeterministicBytes(options.deterministicSeed, randomCoeffBytesNeeded)
    : new Uint8Array(crypto.randomBytes(randomCoeffBytesNeeded));

  const shareBuffers = Array.from({ length: totalShares }, () => new Uint8Array(secretLen));
  const secretCommitment = crypto.createHash('sha256').update(secret).digest('hex');

  // Evaluate f_k(x) = s_k + c_{k,1} x + ... + c_{k,t-1} x^(t-1) at x = 1..totalShares via Horner's rule
  for (let byteIdx = 0; byteIdx < secretLen; byteIdx++) {
    const baseOffset = byteIdx * degree;
    // Ensure top-degree coefficient is non-zero if strict degree requested (optional; standard uniform GF(256)^degree is information-theoretically perfect!)
    const sByte = secret[byteIdx];

    for (let s = 0; s < totalShares; s++) {
      const x = s + 1; // x in 1..255
      let acc = coeffStream[baseOffset + degree - 1];
      for (let d = degree - 2; d >= 0; d--) {
        acc = gfAdd(gfMul(acc, x), coeffStream[baseOffset + d]);
      }
      acc = gfAdd(gfMul(acc, x), sByte);
      shareBuffers[s][byteIdx] = acc;
    }
  }

  return shareBuffers.map((yBytes, idx) => ({
    x: idx + 1,
    y: yBytes,
    threshold,
    totalShares,
    byteLength: secretLen,
    shareSha256: crypto.createHash('sha256').update(Buffer.from([idx + 1, ...yBytes])).digest('hex'),
    secretCommitment,
  }));
}

/**
 * Reconstructs the exact Uint8Array secret from ANY subset of >= t shares
 * via Lagrange basis interpolation l_j(0) over GF(2^8).
 */
export function reconstructSecret(subset) {
  if (!Array.isArray(subset) || subset.length < 2) {
    throw new RangeError('reconstructSecret: subset must contain at least 2 shares');
  }

  const m = subset.length;
  const byteLength = subset[0]?.y?.length ?? 0;
  if (!(subset[0]?.y instanceof Uint8Array) || byteLength === 0) {
    throw new TypeError('reconstructSecret: each share.y must be a non-empty Uint8Array');
  }

  const seenX = new Set();
  const xs = new Uint8Array(m);
  for (let i = 0; i < m; i++) {
    const sh = subset[i];
    if (!Number.isInteger(sh.x) || sh.x < 1 || sh.x > 255) {
      throw new RangeError(`Invalid share x coordinate: ${sh?.x}`);
    }
    if (seenX.has(sh.x)) {
      throw new RangeError(`Duplicate share x coordinate detected: ${sh.x}`);
    }
    if (!(sh.y instanceof Uint8Array) || sh.y.length !== byteLength) {
      throw new RangeError('Mismatched share byte lengths in subset');
    }
    seenX.add(sh.x);
    xs[i] = sh.x;
  }

  // Precompute Lagrange basis evaluations at X = 0:
  // l_j(0) = prod_{r != j} (0 (+) x_r) / (x_j (+) x_r) = prod_{r != j} x_r / (x_j ^ x_r)
  const lagrangeAtZero = new Uint8Array(m);
  for (let j = 0; j < m; j++) {
    let numerator = 1;
    let denominator = 1;
    const xj = xs[j];
    for (let r = 0; r < m; r++) {
      if (r === j) continue;
      const xr = xs[r];
      numerator = gfMul(numerator, xr);
      denominator = gfMul(denominator, gfAdd(xj, xr));
    }
    lagrangeAtZero[j] = gfDiv(numerator, denominator);
  }

  const recovered = new Uint8Array(byteLength);
  for (let byteIdx = 0; byteIdx < byteLength; byteIdx++) {
    let sum = 0;
    for (let j = 0; j < m; j++) {
      sum = gfAdd(sum, gfMul(subset[j].y[byteIdx], lagrangeAtZero[j]));
    }
    recovered[byteIdx] = sum;
  }

  return recovered;
}

// ============================================================================
// 2. MERKLE-SUM PROOF-OF-RESERVES (PoR) TREE (BigInt + SHA-256)
// ============================================================================

const MAX_POR_UINT256 = (1n << 256n) - 1n;

function encodeUint256BE(value) {
  if (typeof value !== 'bigint') {
    throw new TypeError('MerkleSumPorTree balance/sum must be a BigInt (zero floats allowed)');
  }
  if (value < 0n) {
    throw new RangeError(`MerkleSumPorTree strictly rejects negative balance/sum: ${value}`);
  }
  if (value > MAX_POR_UINT256) {
    throw new RangeError('MerkleSumPorTree sum exceeds uint256 capacity');
  }
  const hex = value.toString(16).padStart(64, '0');
  return Buffer.from(hex, 'hex');
}

/**
 * Computes canonical leaf hash committing (0x00 || accountId || salt || uint256BE(balance)).
 */
export function hashPorLeaf(accountId, balance, salt = '') {
  if (typeof accountId !== 'string' || accountId.length === 0) {
    throw new TypeError('accountId must be a non-empty string');
  }
  const balanceBytes = encodeUint256BE(balance);
  return crypto
    .createHash('sha256')
    .update(Buffer.from([0x00]))
    .update(Buffer.from(`${accountId}|${salt}|`, 'utf8'))
    .update(balanceBytes)
    .digest('hex');
}

/**
 * Computes canonical internal node hash committing:
 * sha256(0x01 || leftHash(32B) || uint256BE(leftSum)(32B) || rightHash(32B) || uint256BE(rightSum)(32B))
 */
export function hashPorInternalNode(leftHash, leftSum, rightHash, rightSum) {
  if (typeof leftHash !== 'string' || leftHash.length !== 64 || typeof rightHash !== 'string' || rightHash.length !== 64) {
    throw new TypeError('Internal PoR node requires 64-char hex child hashes');
  }
  const leftHashBuf = Buffer.from(leftHash, 'hex');
  const rightHashBuf = Buffer.from(rightHash, 'hex');
  const leftSumBuf = encodeUint256BE(leftSum);
  const rightSumBuf = encodeUint256BE(rightSum);

  return crypto
    .createHash('sha256')
    .update(Buffer.from([0x01]))
    .update(leftHashBuf)
    .update(leftSumBuf)
    .update(rightHashBuf)
    .update(rightSumBuf)
    .digest('hex');
}

const PADDING_ZERO_LEAF_HASH = hashPorLeaf('__POR_ZERO_PADDING__', 0n, '0');

export class MerkleSumPorTree {
  constructor(accounts) {
    if (!Array.isArray(accounts) || accounts.length === 0) {
      throw new RangeError('MerkleSumPorTree requires a non-empty accounts array');
    }

    this.accountCount = accounts.length;
    this.accounts = accounts.map((acct, index) => {
      if (!acct || typeof acct.accountId !== 'string' || acct.accountId.trim().length === 0) {
        throw new TypeError(`Invalid accountId at index ${index}`);
      }
      if (typeof acct.balance !== 'bigint') {
        throw new TypeError(`Account ${acct.accountId} balance must be a BigInt (got ${typeof acct.balance})`);
      }
      if (acct.balance < 0n) {
        throw new RangeError(`Negative account balance rejected for ${acct.accountId}: ${acct.balance}`);
      }
      const salt = String(acct.salt ?? `SLOT_${index}`);
      const hash = hashPorLeaf(acct.accountId, acct.balance, salt);
      return {
        index,
        accountId: acct.accountId,
        balance: acct.balance,
        salt,
        hash,
        sum: acct.balance,
      };
    });

    // Pad leaves to power of 2 (minimum 2 leaves) with 0n-balance padding nodes
    let leafCapacity = 2;
    while (leafCapacity < this.accounts.length) {
      leafCapacity <<= 1;
    }

    const bottomLevel = [];
    for (let i = 0; i < leafCapacity; i++) {
      if (i < this.accounts.length) {
        bottomLevel.push({ hash: this.accounts[i].hash, sum: this.accounts[i].sum });
      } else {
        bottomLevel.push({ hash: PADDING_ZERO_LEAF_HASH, sum: 0n });
      }
    }

    this.levels = [bottomLevel];
    let currentLevel = bottomLevel;
    while (currentLevel.length > 1) {
      const nextLevel = [];
      for (let i = 0; i < currentLevel.length; i += 2) {
        const left = currentLevel[i];
        const right = currentLevel[i + 1];
        if (left.sum < 0n || right.sum < 0n) {
          throw new RangeError('Negative child sum detected during Merkle-Sum construction');
        }
        const parentHash = hashPorInternalNode(left.hash, left.sum, right.hash, right.sum);
        const parentSum = left.sum + right.sum;
        nextLevel.push({ hash: parentHash, sum: parentSum });
      }
      this.levels.push(nextLevel);
      currentLevel = nextLevel;
    }

    this.root = currentLevel[0];
    this.rootHash = this.root.hash;
    this.totalLiabilities = this.root.sum;
  }

  /**
   * Generates a Merkle-Sum inclusion proof for account at index.
   */
  generateInclusionProof(index) {
    if (!Number.isInteger(index) || index < 0 || index >= this.accountCount) {
      throw new RangeError(`Account index ${index} out of bounds [0, ${this.accountCount - 1}]`);
    }

    const acct = this.accounts[index];
    const siblings = [];
    let cursor = index;

    for (let lvl = 0; lvl < this.levels.length - 1; lvl++) {
      const isRightChild = (cursor & 1) === 1;
      const siblingIdx = isRightChild ? cursor - 1 : cursor + 1;
      const siblingNode = this.levels[lvl][siblingIdx];
      siblings.push({
        position: isRightChild ? 'LEFT' : 'RIGHT',
        hash: siblingNode.hash,
        sum: siblingNode.sum,
      });
      cursor >>= 1;
    }

    return {
      accountIndex: acct.index,
      accountId: acct.accountId,
      balance: acct.balance,
      salt: acct.salt,
      leafHash: acct.hash,
      siblings,
      rootHash: this.rootHash,
      totalLiabilities: this.totalLiabilities,
    };
  }
}

/**
 * Verifies a Merkle-Sum PoR inclusion proof against (rootHash, totalLiabilities),
 * strictly enforcing non-negative balances & non-negative sibling sums at every level.
 */
export function verifyInclusionProof(proof, rootHash, totalLiabilities) {
  try {
    if (!proof || typeof proof !== 'object' || !Array.isArray(proof.siblings)) {
      return false;
    }
    if (typeof proof.balance !== 'bigint' || proof.balance < 0n) {
      return false;
    }
    if (typeof totalLiabilities !== 'bigint' || totalLiabilities < 0n) {
      return false;
    }
    if (typeof rootHash !== 'string' || rootHash.length !== 64) {
      return false;
    }

    const recomputedLeafHash = hashPorLeaf(proof.accountId, proof.balance, proof.salt);
    if (recomputedLeafHash !== proof.leafHash) {
      return false;
    }

    let currentHash = recomputedLeafHash;
    let currentSum = proof.balance;

    for (const step of proof.siblings) {
      if (!step || typeof step.sum !== 'bigint' || step.sum < 0n) {
        // Blocks Maxwell negative-balance sibling injection attack!
        return false;
      }
      if (typeof step.hash !== 'string' || step.hash.length !== 64) {
        return false;
      }
      if (step.position === 'LEFT') {
        currentHash = hashPorInternalNode(step.hash, step.sum, currentHash, currentSum);
        currentSum = step.sum + currentSum;
      } else if (step.position === 'RIGHT') {
        currentHash = hashPorInternalNode(currentHash, currentSum, step.hash, step.sum);
        currentSum = currentSum + step.sum;
      } else {
        return false;
      }
    }

    return currentHash === rootHash && currentSum === totalLiabilities;
  } catch {
    return false;
  }
}

// ============================================================================
// 3. STRICT DUAL-REALM CONSTITUTIONAL AIR-GAP GUARD
//    Solana File 195 (PROVADIA Coin, 6-decimal BigInt 1_000_000n, 0 floats, 1/1 Living Coin NFT)
//    || Sovereign EVM Chain 777111 (22 sealed contracts, customBridgeFrozen: true, signAllowed: false)
// ============================================================================

export const DUAL_REALM_CONSTITUTION = Object.freeze({
  airGapEnforced: true,
  solanaFile195: Object.freeze({
    realmId: 'SOLANA_FILE_195',
    fileNumber: 195,
    token: 'PROVADIA Coin',
    decimals: 6,
    atomicScale: 1_000_000n,
    floatsAllowed: false,
    livingCoinNftEdition: '1/1',
    livingCoinNftSupply: 1n,
  }),
  sovereignEvmChain777111: Object.freeze({
    realmId: 'SOVEREIGN_EVM_777111',
    chainId: 777111n,
    sealedContractsCount: 22,
    customBridgeFrozen: true,
    metamaskPendingLock: true,
    checkoutGate: 'REHEARSAL',
    signAllowed: false,
  }),
});

export class AirGapViolationError extends Error {
  constructor(code, message, details = {}) {
    super(`[${code}] ${message}`);
    this.name = 'AirGapViolationError';
    this.code = code;
    this.airGapBlocked = true;
    this.details = details;
  }
}

/**
 * Converts a fixed-decimal string (up to 6 decimals) into exact Solana File 195
 * BigInt atomic units (1_000_000n scale) with ZERO floating-point operations.
 */
export function parseProvadiaCoinAtomic(decimalText) {
  if (typeof decimalText === 'number') {
    throw new AirGapViolationError(
      'ERR_AIRGAP_FLOAT_FORBIDDEN',
      'Floating-point numbers are strictly forbidden in Solana File 195 PROVADIA Coin math',
    );
  }
  if (typeof decimalText === 'bigint') {
    if (decimalText < 0n) {
      throw new AirGapViolationError('ERR_AIRGAP_NEGATIVE_ATOMIC', 'Negative PROVADIA Coin atomic balance');
    }
    return decimalText;
  }
  if (typeof decimalText !== 'string' || !/^\d+(\.\d{1,6})?$/.test(decimalText.trim())) {
    throw new AirGapViolationError(
      'ERR_AIRGAP_INVALID_DECIMAL_FORMAT',
      `Invalid 6-decimal PROVADIA Coin string: ${String(decimalText)}`,
    );
  }
  const [wholePart, fracPart = ''] = decimalText.trim().split('.');
  const paddedFrac = fracPart.padEnd(6, '0');
  return BigInt(wholePart) * DUAL_REALM_CONSTITUTION.solanaFile195.atomicScale + BigInt(paddedFrac);
}

export class DualRealmAirGapGuard {
  constructor() {
    this.constitution = DUAL_REALM_CONSTITUTION;
  }

  /**
   * Validates and attests an isolated single-realm rehearsal operation, hard-rejecting:
   *  1. Any cross-chain bridge transfer between Solana File 195 and Chain 777111
   *  2. Any live signature attempt (signAllowed: true / LIVE_SIGN / checkoutGate: LIVE)
   *  3. Any JavaScript float number in token / value amounts
   *  4. Any tampering with Chain 777111 22-contract seal or 1/1 Living Coin NFT edition
   */
  enforceOperation(request = {}) {
    if (!request || typeof request !== 'object') {
      throw new AirGapViolationError('ERR_AIRGAP_INVALID_REQUEST', 'Air-gap request must be an object');
    }

    const actionType = String(request.actionType ?? 'REHEARSAL_ATTEST').toUpperCase();
    const sourceRealm = String(request.sourceRealm ?? request.realm ?? 'SOLANA_FILE_195').toUpperCase();
    const targetRealm = request.targetRealm ? String(request.targetRealm).toUpperCase() : sourceRealm;

    // 1. Hard-reject any cross-realm bridge or custom bridge unlock attempt
    if (
      actionType.includes('BRIDGE') ||
      request.bridge === true ||
      request.customBridgeFrozen === false ||
      sourceRealm !== targetRealm
    ) {
      throw new AirGapViolationError(
        'ERR_AIRGAP_BRIDGE_FROZEN',
        `Constitutional Air-Gap Violation: cross-realm bridge ${sourceRealm} -> ${targetRealm} is permanently frozen`,
        { sourceRealm, targetRealm, customBridgeFrozen: true },
      );
    }

    // 2. Hard-reject any live cryptographic signing or broadcast attempt
    if (
      request.signAllowed === true ||
      request.liveSignature === true ||
      String(request.checkoutGate ?? 'REHEARSAL').toUpperCase() === 'LIVE' ||
      actionType === 'LIVE_SIGN' ||
      actionType === 'BROADCAST_SIGNED_TX' ||
      actionType === 'ETH_SEND_TRANSACTION' ||
      actionType === 'SOLANA_SIGN_AND_SEND'
    ) {
      throw new AirGapViolationError(
        'ERR_AIRGAP_LIVE_SIGNATURE_FORBIDDEN',
        'Constitutional Air-Gap Violation: live signing is disabled (signAllowed: false, checkoutGate: REHEARSAL)',
        { actionType, signAllowed: false },
      );
    }

    // 3. Hard-reject floating-point numbers in atomic amounts
    if (request.amountAtomic !== undefined) {
      if (typeof request.amountAtomic !== 'bigint') {
        throw new AirGapViolationError(
          'ERR_AIRGAP_FLOAT_FORBIDDEN',
          `Atomic amount must be BigInt (0 floats allowed), received ${typeof request.amountAtomic}`,
        );
      }
      if (request.amountAtomic < 0n) {
        throw new AirGapViolationError('ERR_AIRGAP_NEGATIVE_AMOUNT', 'Negative atomic amount rejected');
      }
    }

    // 4. Realm-specific constitutional seal verification
    if (sourceRealm === 'SOLANA_FILE_195') {
      const scale = request.atomicScale ?? this.constitution.solanaFile195.atomicScale;
      const edition = request.livingCoinNftEdition ?? this.constitution.solanaFile195.livingCoinNftEdition;
      const nftSupply = request.livingCoinNftSupply ?? this.constitution.solanaFile195.livingCoinNftSupply;
      if (scale !== 1_000_000n || edition !== '1/1' || nftSupply !== 1n) {
        throw new AirGapViolationError(
          'ERR_AIRGAP_SOLANA_195_SEAL_MISMATCH',
          'Solana File 195 requires 1_000_000n (6-decimal BigInt) scale and 1/1 Living Coin NFT singleton',
        );
      }
    } else if (sourceRealm === 'SOVEREIGN_EVM_777111') {
      const chainId = BigInt(request.chainId ?? 777111n);
      const contractsCount = request.sealedContractsCount ?? 22;
      if (chainId !== 777111n || contractsCount !== 22) {
        throw new AirGapViolationError(
          'ERR_AIRGAP_CHAIN_777111_SEAL_MISMATCH',
          'Sovereign EVM Chain 777111 requires chainId === 777111 and exactly 22 sealed contracts',
        );
      }
    } else {
      throw new AirGapViolationError(
        'ERR_AIRGAP_UNKNOWN_REALM',
        `Unrecognized sovereign realm: ${sourceRealm}`,
      );
    }

    const amountAtomic = request.amountAtomic ?? 0n;
    const attestationSha256 = crypto
      .createHash('sha256')
      .update(`AIRGAP_OK|${sourceRealm}|${actionType}|${amountAtomic.toString()}|BRIDGE_FROZEN|SIGN_FALSE`)
      .digest('hex');

    return {
      ok: true,
      airGapIntact: true,
      realm: sourceRealm,
      actionType,
      amountAtomic,
      solanaFile195Scale: 1_000_000n,
      livingCoinNft: '1/1',
      chain777111Id: 777111n,
      sealedContractsCount: 22,
      customBridgeFrozen: true,
      signAllowed: false,
      checkoutGate: 'REHEARSAL',
      attestationSha256,
    };
  }

  attemptBridgeTransfer({ fromRealm = 'SOLANA_FILE_195', toRealm = 'SOVEREIGN_EVM_777111', amountAtomic = 1_000_000n } = {}) {
    return this.enforceOperation({
      actionType: 'BRIDGE_TRANSFER',
      sourceRealm: fromRealm,
      targetRealm: toRealm,
      bridge: true,
      amountAtomic,
    });
  }

  attemptLiveSignature({ realm = 'SOVEREIGN_EVM_777111', payloadHash = '' } = {}) {
    return this.enforceOperation({
      actionType: 'LIVE_SIGN',
      sourceRealm: realm,
      signAllowed: true,
      liveSignature: true,
      payloadHash,
    });
  }
}
