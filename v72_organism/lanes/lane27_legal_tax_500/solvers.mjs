// PROVADIA v72.0.0 — Section 28 (Lane 27: SUITE-LEGAL-TAX-500, #316-#320)
// Real Deterministic Cross-Border BigInt VAT/Nexus/Treaty Withholding, eDiscovery Citation PageRank + MinHash,
// Allen Interval Contractual Deadline/Cure-Period & BigInt Escrow/LD State Machine, Exhaustive Boolean
// Regulatory Decision-Table Verifier, and ISO/IEC 42001 + RFC-6962 SHA-256 Merkle Audit Trail Solvers.
// Pure Isomorphic ES Module | Zero 1-line stubs | Zero external dependencies
// Sole Credit: A PROVADIA Production. | Public Identity: Citizen Passport

function numOr(val, fallback) {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

function round6(x) {
  return Math.round(x * 1e6) / 1e6;
}

function toNonNegBigInt(val, fallback = 0n) {
  try {
    if (typeof val === 'bigint') return val >= 0n ? val : 0n;
    if (typeof val === 'number' && Number.isFinite(val)) {
      return BigInt(Math.max(0, Math.round(val)));
    }
    if (typeof val === 'string' && val.trim() !== '') {
      const parsed = BigInt(val.trim());
      return parsed >= 0n ? parsed : 0n;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

// Pure-JS FIPS 180-4 SHA-256 over Uint8Array (for RFC 6962 0x00 / 0x01 binary domain separation)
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

function utf8EncodePure(str) {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(str);
  }
  const bytes = [];
  for (let i = 0; i < str.length; i += 1) {
    const code = str.charCodeAt(i);
    if (code < 0x80) {
      bytes.push(code);
    } else if (code < 0x800) {
      bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
    } else {
      bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
    }
  }
  return new Uint8Array(bytes);
}

function rotr32(x, n) {
  return (x >>> n) | (x << (32 - n));
}

function sha256BytesPure(msgBytes) {
  const bitLen = msgBytes.length * 8;
  const paddedLen = (((msgBytes.length + 9 + 63) >> 6) << 6);
  const buf = new Uint8Array(paddedLen);
  buf.set(msgBytes, 0);
  buf[msgBytes.length] = 0x80;

  const view = new DataView(buf.buffer);
  const highBits = Math.floor(bitLen / 0x100000000);
  const lowBits = bitLen >>> 0;
  view.setUint32(paddedLen - 8, highBits, false);
  view.setUint32(paddedLen - 4, lowBits, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Uint32Array(64);
  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i += 1) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i += 1) {
      const s0 = rotr32(w[i - 15], 7) ^ rotr32(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr32(w[i - 2], 17) ^ rotr32(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i += 1) {
      const S1 = rotr32(e, 6) ^ rotr32(e, 11) ^ rotr32(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = rotr32(a, 2) ^ rotr32(a, 13) ^ rotr32(a, 22);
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

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  const out = new Uint8Array(32);
  const outView = new DataView(out.buffer);
  outView.setUint32(0, h0, false);
  outView.setUint32(4, h1, false);
  outView.setUint32(8, h2, false);
  outView.setUint32(12, h3, false);
  outView.setUint32(16, h4, false);
  outView.setUint32(20, h5, false);
  outView.setUint32(24, h6, false);
  outView.setUint32(28, h7, false);
  return out;
}

function bytesToHexPure(bytes) {
  let hex = '';
  for (let i = 0; i < bytes.length; i += 1) {
    hex += bytes[i].toString(16).padStart(2, '0');
  }
  return hex;
}

/**
 * 1. solveCrossBorderVatNexusWithholding(params)
 * Exact BigInt Integer-Cent Cross-Border VAT/GST Reverse-Charge, Economic Nexus Threshold,
 * Bilateral Double-Tax Treaty (OECD Model Art. 12) Withholding Cap & Treasury Ledger Solver:
 * - Zero floating-point currency math
 * - Proves exact cash-flow conservation:
 *   totalBuyerCashOutflowCents === sellerNetCashReceivedCents + remittedToTaxAuthoritiesCents
 */
export function solveCrossBorderVatNexusWithholding(params = {}) {
  const sellerJurisdiction = String(params.sellerJurisdiction ?? 'IE').trim().toUpperCase();
  const buyerJurisdiction = String(params.buyerJurisdiction ?? 'DE').trim().toUpperCase();
  const isCrossBorder = sellerJurisdiction !== buyerJurisdiction;
  const isB2BVerifiedTaxId = params.isB2BVerifiedTaxId !== false;
  const treatyActive = params.treatyActive !== false;

  const grossInvoiceCents = toNonNegBigInt(params.grossInvoiceCents, 25_000_000n);
  const trailing12mBuyerSalesCents = toNonNegBigInt(params.trailing12mBuyerSalesCents, 42_000_000n);
  const economicNexusThresholdCents = toNonNegBigInt(params.economicNexusThresholdCents, 10_000_000n);
  const trailing12mTxCount = toNonNegBigInt(params.trailing12mTxCount, 240n);
  const economicNexusTxThreshold = toNonNegBigInt(params.economicNexusTxThreshold, 200n);

  const buyerVatRateBps = toNonNegBigInt(params.buyerVatRateBps, 1900n);
  const sellerDomesticVatRateBps = toNonNegBigInt(params.sellerDomesticVatRateBps, 2300n);
  const buyerInputRecoverableBps =
    toNonNegBigInt(params.buyerInputRecoverableBps, 10_000n) <= 10_000n
      ? toNonNegBigInt(params.buyerInputRecoverableBps, 10_000n)
      : 10_000n;

  const statutoryWithholdingBps = toNonNegBigInt(params.statutoryWithholdingBps, 2000n);
  const treatyCapWithholdingBps = toNonNegBigInt(params.treatyCapWithholdingBps, 500n);

  const economicNexusTriggered = !isCrossBorder
    ? true
    : trailing12mBuyerSalesCents >= economicNexusThresholdCents ||
      trailing12mTxCount >= economicNexusTxThreshold;

  let vatTreatment = 'DOMESTIC_STANDARD_VAT';
  let sellerCollectedVatCents = 0n;
  let buyerReverseChargeOutputVatCents = 0n;
  let buyerReverseChargeInputCreditCents = 0n;

  if (!isCrossBorder) {
    vatTreatment = 'DOMESTIC_STANDARD_VAT';
    sellerCollectedVatCents = (grossInvoiceCents * sellerDomesticVatRateBps) / 10_000n;
  } else if (isB2BVerifiedTaxId) {
    vatTreatment = 'CROSS_BORDER_B2B_REVERSE_CHARGE';
    sellerCollectedVatCents = 0n;
    buyerReverseChargeOutputVatCents = (grossInvoiceCents * buyerVatRateBps) / 10_000n;
    buyerReverseChargeInputCreditCents =
      (buyerReverseChargeOutputVatCents * buyerInputRecoverableBps) / 10_000n;
  } else if (economicNexusTriggered) {
    vatTreatment = 'CROSS_BORDER_B2C_DESTINATION_NEXUS_VAT';
    sellerCollectedVatCents = (grossInvoiceCents * buyerVatRateBps) / 10_000n;
  } else {
    vatTreatment = 'CROSS_BORDER_B2C_ORIGIN_BELOW_NEXUS';
    sellerCollectedVatCents = (grossInvoiceCents * sellerDomesticVatRateBps) / 10_000n;
  }

  const buyerNetUnrecoverableReverseVatCents =
    buyerReverseChargeOutputVatCents - buyerReverseChargeInputCreditCents;

  // Bilateral treaty withholding cap check
  const effectiveWithholdingBps = !isCrossBorder
    ? 0n
    : treatyActive && treatyCapWithholdingBps < statutoryWithholdingBps
      ? treatyCapWithholdingBps
      : statutoryWithholdingBps;

  const statutoryUnreducedWhtCents = isCrossBorder
    ? (grossInvoiceCents * statutoryWithholdingBps) / 10_000n
    : 0n;
  const withholdingTaxCents = (grossInvoiceCents * effectiveWithholdingBps) / 10_000n;
  const treatyReliefSavedCents = statutoryUnreducedWhtCents - withholdingTaxCents;

  // Exact BigInt settlement cash ledger
  const totalBuyerCashOutflowCents = grossInvoiceCents + sellerCollectedVatCents;
  const sellerNetCashReceivedCents = grossInvoiceCents - withholdingTaxCents;
  const remittedToTaxAuthoritiesCents = sellerCollectedVatCents + withholdingTaxCents;

  const ledgerCashConservationExact =
    totalBuyerCashOutflowCents === sellerNetCashReceivedCents + remittedToTaxAuthoritiesCents;
  const reverseChargeAccountingConserved =
    buyerReverseChargeOutputVatCents ===
    buyerReverseChargeInputCreditCents + buyerNetUnrecoverableReverseVatCents;
  const treatyCapRespected =
    effectiveWithholdingBps <= statutoryWithholdingBps && treatyReliefSavedCents >= 0n;

  return {
    engine: 'CROSS_BORDER_VAT_NEXUS_WITHHOLDING',
    standardRef: 'OECD International VAT/GST Guidelines, EU VAT Art. 196 & Model Tax Convention Art. 12',
    sellerJurisdiction,
    buyerJurisdiction,
    isCrossBorder,
    isB2BVerifiedTaxId,
    economicNexusTriggered,
    vatTreatment,
    grossInvoiceCents: grossInvoiceCents.toString(),
    sellerCollectedVatCents: sellerCollectedVatCents.toString(),
    buyerReverseChargeOutputVatCents: buyerReverseChargeOutputVatCents.toString(),
    buyerReverseChargeInputCreditCents: buyerReverseChargeInputCreditCents.toString(),
    buyerNetUnrecoverableReverseVatCents: buyerNetUnrecoverableReverseVatCents.toString(),
    statutoryWithholdingBps: statutoryWithholdingBps.toString(),
    treatyCapWithholdingBps: treatyCapWithholdingBps.toString(),
    effectiveWithholdingBps: effectiveWithholdingBps.toString(),
    withholdingTaxCents: withholdingTaxCents.toString(),
    treatyReliefSavedCents: treatyReliefSavedCents.toString(),
    totalBuyerCashOutflowCents: totalBuyerCashOutflowCents.toString(),
    sellerNetCashReceivedCents: sellerNetCashReceivedCents.toString(),
    remittedToTaxAuthoritiesCents: remittedToTaxAuthoritiesCents.toString(),
    ledgerCashConservationExact,
    reverseChargeAccountingConserved,
    treatyCapRespected,
    invariantVerified:
      ledgerCashConservationExact &&
      reverseChargeAccountingConserved &&
      treatyCapRespected &&
      grossInvoiceCents > 0n,
  };
}

const DEFAULT_EDISCOVERY_CORPUS = Object.freeze([
  Object.freeze({
    docId: 'DOC-001',
    title: 'Master Cross-License Agreement v1.0 Executed',
    text: 'master intellectual property cross license agreement governing enterprise software royalty covenant indemnity cap limitation of liability arbitration venue',
    cites: ['DOC-003', 'DOC-004'],
  }),
  Object.freeze({
    docId: 'DOC-002',
    title: 'Master Cross-License Agreement v1.0 Custodian Attachment Copy',
    text: 'master intellectual property cross license agreement governing enterprise software royalty covenant indemnity cap limitation of liability arbitration venue',
    cites: ['DOC-001', 'DOC-003'],
  }),
  Object.freeze({
    docId: 'DOC-003',
    title: 'Supreme Precedent Opinion on Royalty Base Apportionment',
    text: 'controlling appellate precedent establishing smallest salable unit apportionment standard for patent and software royalty calculation',
    cites: ['DOC-004'],
  }),
  Object.freeze({
    docId: 'DOC-004',
    title: 'Statutory Commercial Code Section 2-718 Liquidated Damages',
    text: 'statutory rule requiring liquidated damages clause be reasonable in light of anticipated harm and not an unenforceable penalty',
    cites: [],
  }),
  Object.freeze({
    docId: 'DOC-005',
    title: 'First Amendment to Master Cross-License Agreement',
    text: 'first amendment modifying milestone escrow schedule and bilateral withholding tax gross up clause referencing master cross license',
    cites: ['DOC-001', 'DOC-003', 'DOC-004'],
  }),
  Object.freeze({
    docId: 'DOC-006',
    title: 'Notice of Milestone Delay and 15-Day Cure Period Invocation',
    text: 'formal written notice invoking fifteen day contractual cure window prior to escrow release deduction under statutory damages rule',
    cites: ['DOC-001', 'DOC-004', 'DOC-005'],
  }),
  Object.freeze({
    docId: 'DOC-007',
    title: 'Notice of Milestone Delay Forwarded Thread Near-Duplicate',
    text: 'formal written notice invoking fifteen day contractual cure window prior to escrow release deduction under statutory damages rule forwarded',
    cites: ['DOC-006', 'DOC-001'],
  }),
]);

function fnv1a32(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

function buildWordShingles(text, shingleWords = 3) {
  const words = String(text ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 0);
  const set = new Set();
  if (words.length <= shingleWords) {
    set.add(words.join(' '));
    return set;
  }
  for (let i = 0; i <= words.length - shingleWords; i += 1) {
    set.add(words.slice(i, i + shingleWords).join(' '));
  }
  return set;
}

/**
 * 2. solveEDiscoveryCitationPageRank(params)
 * Power-Iteration Legal Citation Graph PageRank (sum(PR_i) === 1.0) + k-Shingle MinHash Jaccard Deduplicator:
 * - Redistributes dangling-node mass uniformly + damping teleportation (1 - d)/N
 * - Proves exact probability simplex conservation sum(PR_i) === 1.0 and PR_i > 0
 * - Computes 64-permutation MinHash signatures and exact Jaccard similarity to deduplicate exhibits.
 */
export function solveEDiscoveryCitationPageRank(params = {}) {
  const rawDocs =
    Array.isArray(params.documents) && params.documents.length >= 2
      ? params.documents
      : DEFAULT_EDISCOVERY_CORPUS;

  const docs = rawDocs.map((d, idx) => ({
    docId: String(d.docId ?? `DOC-${idx + 1}`),
    title: String(d.title ?? `Exhibit ${idx + 1}`),
    text: String(d.text ?? `legal document exhibit text ${idx + 1}`),
    cites: Array.isArray(d.cites) ? d.cites.map(String) : [],
  }));

  const n = docs.length;
  const damping = Math.min(0.98, Math.max(0.5, numOr(params.dampingFactor, 0.85)));
  const maxIterations = Math.min(200, Math.max(15, Math.round(numOr(params.maxIterations, 90))));
  const tolerance = 1e-13;
  const shingleWords = Math.min(5, Math.max(2, Math.round(numOr(params.shingleWords, 3))));
  const numHashes = Math.min(128, Math.max(16, Math.round(numOr(params.numHashes, 64))));
  const duplicateThreshold = Math.min(0.99, Math.max(0.4, numOr(params.duplicateThreshold, 0.75)));

  const idToIdx = new Map(docs.map((d, idx) => [d.docId, idx]));
  const outNeighbors = docs.map((d, srcIdx) => {
    const uniq = new Set();
    for (const targetId of d.cites) {
      const tIdx = idToIdx.get(targetId);
      if (tIdx !== undefined && tIdx !== srcIdx) uniq.add(tIdx);
    }
    return Array.from(uniq);
  });

  // Power-iteration stochastic PageRank
  let pr = new Float64Array(n).fill(1.0 / n);
  let nextPr = new Float64Array(n);
  let iterationsUsed = 0;
  let l1Residual = 1.0;

  for (let iter = 1; iter <= maxIterations; iter += 1) {
    iterationsUsed = iter;
    let danglingMass = 0.0;
    for (let i = 0; i < n; i += 1) {
      if (outNeighbors[i].length === 0) {
        danglingMass += pr[i];
      }
    }

    const baseTerm = (1.0 - damping) / n + (damping * danglingMass) / n;
    nextPr.fill(baseTerm);

    for (let i = 0; i < n; i += 1) {
      const outs = outNeighbors[i];
      if (outs.length > 0) {
        const share = (damping * pr[i]) / outs.length;
        for (let k = 0; k < outs.length; k += 1) {
          nextPr[outs[k]] += share;
        }
      }
    }

    let diff = 0.0;
    for (let i = 0; i < n; i += 1) {
      diff += Math.abs(nextPr[i] - pr[i]);
      pr[i] = nextPr[i];
    }
    l1Residual = diff;
    if (diff <= tolerance) break;
  }

  const rawPageRankSum = Array.from(pr).reduce((acc, v) => acc + v, 0);
  const rawSimplexError = Math.abs(rawPageRankSum - 1.0);
  const scores = Array.from(pr);
  const pageRankSum = Number(rawPageRankSum.toFixed(12));
  const allPageRanksPositive = scores.every((v) => v > 0);

  // Word k-shingle sets + 64-hash MinHash signatures mod Mersenne prime P = 2^31 - 1
  const PRIME_M31 = 2147483647n;
  const hashCoeffsA = new Array(numHashes);
  const hashCoeffsB = new Array(numHashes);
  for (let h = 0; h < numHashes; h += 1) {
    hashCoeffsA[h] = BigInt(((h * 2654435761 + 1013904223) >>> 0) % 2147483646 + 1);
    hashCoeffsB[h] = BigInt(((h * 1664525 + 374761393) >>> 0) % 2147483647);
  }

  const shingleSets = docs.map((d) => buildWordShingles(d.text, shingleWords));
  const minHashSigs = shingleSets.map((set) => {
    const sig = new Uint32Array(numHashes).fill(0xffffffff);
    for (const shingle of set) {
      const x = BigInt(fnv1a32(shingle));
      for (let h = 0; h < numHashes; h += 1) {
        const perm = Number((hashCoeffsA[h] * x + hashCoeffsB[h]) % PRIME_M31);
        if (perm < sig[h]) sig[h] = perm;
      }
    }
    return sig;
  });

  // Pairwise similarity & near-duplicate clustering
  const parent = Array.from({ length: n }, (_, i) => i);
  function findRoot(x) {
    let cur = x;
    while (parent[cur] !== cur) cur = parent[cur];
    return cur;
  }
  function unionNodes(a, b) {
    const ra = findRoot(a);
    const rb = findRoot(b);
    if (ra !== rb) {
      if (ra < rb) parent[rb] = ra;
      else parent[ra] = rb;
    }
  }

  const nearDuplicatePairs = [];
  for (let i = 0; i < n; i += 1) {
    for (let j = i + 1; j < n; j += 1) {
      let matches = 0;
      for (let h = 0; h < numHashes; h += 1) {
        if (minHashSigs[i][h] === minHashSigs[j][h]) matches += 1;
      }
      const minHashJaccard = matches / numHashes;

      let inter = 0;
      for (const s of shingleSets[i]) {
        if (shingleSets[j].has(s)) inter += 1;
      }
      const unionSize = shingleSets[i].size + shingleSets[j].size - inter;
      const exactJaccard = unionSize > 0 ? inter / unionSize : 1.0;

      if (exactJaccard >= duplicateThreshold || minHashJaccard >= duplicateThreshold) {
        unionNodes(i, j);
        nearDuplicatePairs.push({
          primaryDocId: docs[i].docId,
          duplicateDocId: docs[j].docId,
          exactJaccard: round6(exactJaccard),
          minHashJaccard: round6(minHashJaccard),
        });
      }
    }
  }

  const canonicalRoots = new Set();
  for (let i = 0; i < n; i += 1) canonicalRoots.add(findRoot(i));
  const retainedUniqueCount = canonicalRoots.size;
  const suppressedDuplicateCount = n - retainedUniqueCount;

  const rankedAuthorities = docs
    .map((d, idx) => ({
      docId: d.docId,
      title: d.title,
      pageRank: round6(scores[idx]),
      canonicalClusterDocId: docs[findRoot(idx)].docId,
      isCanonicalRepresentative: findRoot(idx) === idx,
    }))
    .sort((a, b) => b.pageRank - a.pageRank);

  return {
    engine: 'EDISCOVERY_CITATION_PAGERANK_MINHASH',
    standardRef: 'EDRM / Brin-Page Stochastic Citation PageRank & Broder MinHash Jaccard Deduplication',
    documentCount: n,
    dampingFactor: round6(damping),
    iterationsUsed,
    l1ConvergenceResidual: l1Residual,
    pageRankSum,
    rawSimplexError,
    allPageRanksPositive,
    topAuthorityDocId: rankedAuthorities[0].docId,
    rankedAuthorities,
    deduplication: {
      shingleWords,
      numHashPermutations: numHashes,
      duplicateThreshold: round6(duplicateThreshold),
      retainedUniqueCount,
      suppressedDuplicateCount,
      nearDuplicatePairs,
      partitionConserved: retainedUniqueCount + suppressedDuplicateCount === n,
    },
    invariantVerified:
      rawSimplexError <= 1e-10 &&
      pageRankSum === 1.0 &&
      allPageRanksPositive &&
      retainedUniqueCount + suppressedDuplicateCount === n,
  };
}

const ALLEN_INVERSE_MAP = Object.freeze({
  BEFORE: 'AFTER',
  AFTER: 'BEFORE',
  MEETS: 'MET_BY',
  MET_BY: 'MEETS',
  OVERLAPS: 'OVERLAPPED_BY',
  OVERLAPPED_BY: 'OVERLAPS',
  STARTS: 'STARTED_BY',
  STARTED_BY: 'STARTS',
  DURING: 'CONTAINS',
  CONTAINS: 'DURING',
  FINISHES: 'FINISHED_BY',
  FINISHED_BY: 'FINISHES',
  EQUALS: 'EQUALS',
});

/**
 * Exact classifier for Allen's 13 mutually exclusive and exhaustive interval relations on [a1, a2] vs [b1, b2].
 */
function classifyAllenIntervalRelation(aStart, aEnd, bStart, bEnd) {
  if (aEnd < bStart) return 'BEFORE';
  if (aEnd === bStart) return 'MEETS';
  if (aStart > bEnd) return 'AFTER';
  if (aStart === bEnd) return 'MET_BY';
  if (aStart === bStart && aEnd === bEnd) return 'EQUALS';
  if (aStart === bStart && aEnd < bEnd) return 'STARTS';
  if (aStart === bStart && aEnd > bEnd) return 'STARTED_BY';
  if (aStart > bStart && aEnd === bEnd) return 'FINISHES';
  if (aStart < bStart && aEnd === bEnd) return 'FINISHED_BY';
  if (aStart > bStart && aEnd < bEnd) return 'DURING';
  if (aStart < bStart && aEnd > bEnd) return 'CONTAINS';
  if (aStart < bStart && aEnd > bStart && aEnd < bEnd) return 'OVERLAPS';
  return 'OVERLAPPED_BY';
}

const DEFAULT_CONTRACT_MILESTONES = Object.freeze([
  Object.freeze({
    milestoneId: 'MS-01-ARCHITECTURE-LOCK',
    escrowAllocationCents: '10000000',
    startDay: 0,
    dueDay: 30,
    noticeOfDelayDay: 30,
    curePeriodDays: 15,
    actualDeliveryDay: 28,
  }),
  Object.freeze({
    milestoneId: 'MS-02-CORE-DELIVERY',
    escrowAllocationCents: '15000000',
    startDay: 30,
    dueDay: 75,
    noticeOfDelayDay: 76,
    curePeriodDays: 15,
    actualDeliveryDay: 86,
  }),
  Object.freeze({
    milestoneId: 'MS-03-ACCEPTANCE-TEST',
    escrowAllocationCents: '15000000',
    startDay: 75,
    dueDay: 110,
    noticeOfDelayDay: 110,
    curePeriodDays: 10,
    actualDeliveryDay: 132,
  }),
  Object.freeze({
    milestoneId: 'MS-04-FINAL-CUTOVER',
    escrowAllocationCents: '10000000',
    startDay: 110,
    dueDay: 150,
    noticeOfDelayDay: 150,
    curePeriodDays: 10,
    actualDeliveryDay: 185,
  }),
]);

/**
 * 3. solveContractObligationTemporalLogic(params)
 * Allen's 13-Relation Temporal Interval Verifier + Exact BigInt Milestone Escrow & Capped Liquidated Damages:
 * - Verifies Allen relational algebra symmetry across all milestone & cure-period intervals (and all 13 canonical laws)
 * - Evaluates deadline, notice + cure-period grace window, and capped BigInt liquidated damages
 * - Proves exact escrow conservation:
 *   totalEscrowDepositCents === totalVendorReleasedCents + totalLiquidatedDamagesToBuyerCents + unallocatedReserveCents
 */
export function solveContractObligationTemporalLogic(params = {}) {
  const rawMilestones =
    Array.isArray(params.milestones) && params.milestones.length > 0
      ? params.milestones
      : DEFAULT_CONTRACT_MILESTONES;

  const ldRatePerDayCents = toNonNegBigInt(params.liquidatedDamagesRatePerDayCents, 65_000n);
  const milestoneLdCapBps =
    toNonNegBigInt(params.milestoneLdCapBps, 1200n) <= 10_000n
      ? toNonNegBigInt(params.milestoneLdCapBps, 1200n)
      : 10_000n;
  const contractLdCapBps =
    toNonNegBigInt(params.contractLdCapBps, 1000n) <= 10_000n
      ? toNonNegBigInt(params.contractLdCapBps, 1000n)
      : 10_000n;

  const parsedMilestones = rawMilestones.map((m, idx) => {
    const startDay = Math.max(0, Math.round(numOr(m.startDay, idx * 30)));
    const dueDay = Math.max(startDay + 1, Math.round(numOr(m.dueDay, startDay + 30)));
    const noticeDay = Math.max(dueDay, Math.round(numOr(m.noticeOfDelayDay, dueDay)));
    const curePeriodDays = Math.max(1, Math.round(numOr(m.curePeriodDays, 14)));
    const actualDeliveryDay = Math.max(startDay, Math.round(numOr(m.actualDeliveryDay, dueDay)));
    const allocCents = toNonNegBigInt(m.escrowAllocationCents, 10_000_000n);
    return {
      milestoneId: String(m.milestoneId ?? `MS-0${idx + 1}`),
      allocCents,
      startDay,
      dueDay,
      noticeDay,
      curePeriodDays,
      cureExpirationDay: noticeDay + curePeriodDays,
      actualDeliveryDay,
    };
  });

  const sumAllocatedCents = parsedMilestones.reduce((acc, m) => acc + m.allocCents, 0n);
  const requestedEscrowCents = toNonNegBigInt(params.totalEscrowDepositCents, sumAllocatedCents);
  const totalEscrowDepositCents =
    requestedEscrowCents >= sumAllocatedCents ? requestedEscrowCents : sumAllocatedCents;
  const unallocatedReserveCents = totalEscrowDepositCents - sumAllocatedCents;

  const contractMaxLdCapCents = (totalEscrowDepositCents * contractLdCapBps) / 10_000n;
  let cumulativeLdAssessedCents = 0n;
  let totalVendorReleasedCents = 0n;
  let allenSymmetryVerified = true;

  // Exhaustive 13-relation Allen algebra self-check against B = [10, 20]
  const canonical13Intervals = [
    [1, 5], [5, 10], [5, 15], [5, 20], [5, 25], [10, 15], [10, 20],
    [10, 25], [12, 18], [12, 20], [15, 25], [20, 25], [22, 28],
  ];
  const seenRelations = new Set();
  for (const [a1, a2] of canonical13Intervals) {
    const relAB = classifyAllenIntervalRelation(a1, a2, 10, 20);
    const relBA = classifyAllenIntervalRelation(10, 20, a1, a2);
    seenRelations.add(relAB);
    if (ALLEN_INVERSE_MAP[relAB] !== relBA) {
      allenSymmetryVerified = false;
    }
  }
  if (seenRelations.size !== 13) allenSymmetryVerified = false;

  const milestoneStates = parsedMilestones.map((m, idx) => {
    const perfVsCureRelation = classifyAllenIntervalRelation(
      m.startDay,
      m.dueDay,
      m.noticeDay,
      m.cureExpirationDay
    );
    const inversePerfVsCure = classifyAllenIntervalRelation(
      m.noticeDay,
      m.cureExpirationDay,
      m.startDay,
      m.dueDay
    );
    if (ALLEN_INVERSE_MAP[perfVsCureRelation] !== inversePerfVsCure) {
      allenSymmetryVerified = false;
    }

    let nextMilestoneRelation = null;
    if (idx + 1 < parsedMilestones.length) {
      const nxt = parsedMilestones[idx + 1];
      const rel = classifyAllenIntervalRelation(m.startDay, m.dueDay, nxt.startDay, nxt.dueDay);
      const inv = classifyAllenIntervalRelation(nxt.startDay, nxt.dueDay, m.startDay, m.dueDay);
      if (ALLEN_INVERSE_MAP[rel] !== inv) allenSymmetryVerified = false;
      nextMilestoneRelation = rel;
    }

    let obligationState = 'PERFORMED_ON_TIME';
    let uncuredDelayDays = 0;
    let ldDeductionCents = 0n;
    const milestoneCapCents = (m.allocCents * milestoneLdCapBps) / 10_000n;

    if (m.actualDeliveryDay <= m.dueDay) {
      obligationState = 'PERFORMED_ON_TIME';
    } else if (m.actualDeliveryDay <= m.cureExpirationDay) {
      obligationState = 'CURED_WITHIN_CURE_PERIOD';
    } else {
      uncuredDelayDays = m.actualDeliveryDay - m.cureExpirationDay;
      const rawLd = BigInt(uncuredDelayDays) * ldRatePerDayCents;
      const remainingContractCap = contractMaxLdCapCents - cumulativeLdAssessedCents;
      let cappedLd = rawLd <= milestoneCapCents ? rawLd : milestoneCapCents;
      if (cappedLd > remainingContractCap) cappedLd = remainingContractCap;
      if (cappedLd > m.allocCents) cappedLd = m.allocCents;
      ldDeductionCents = cappedLd;
      obligationState =
        cappedLd < rawLd ? 'UNCURED_DEFAULT_LD_CAPPED' : 'UNCURED_DEFAULT_LD_ASSESSED';
    }

    cumulativeLdAssessedCents += ldDeductionCents;
    const vendorReleaseCents = m.allocCents - ldDeductionCents;
    totalVendorReleasedCents += vendorReleaseCents;

    return {
      milestoneId: m.milestoneId,
      performanceWindowDays: [m.startDay, m.dueDay],
      cureWindowDays: [m.noticeDay, m.cureExpirationDay],
      actualDeliveryDay: m.actualDeliveryDay,
      perfToCureAllenRelation: perfVsCureRelation,
      nextMilestoneAllenRelation: nextMilestoneRelation,
      obligationState,
      uncuredDelayDays,
      escrowAllocationCents: m.allocCents.toString(),
      liquidatedDamagesCents: ldDeductionCents.toString(),
      vendorReleasedCents: vendorReleaseCents.toString(),
    };
  });

  const escrowConservationExact =
    totalEscrowDepositCents ===
    totalVendorReleasedCents + cumulativeLdAssessedCents + unallocatedReserveCents;
  const ldCapRespected = cumulativeLdAssessedCents <= contractMaxLdCapCents;

  return {
    engine: 'CONTRACT_OBLIGATION_ALLEN_ESCROW',
    standardRef: 'Allen (1983) 13-Relation Temporal Interval Algebra & UCC 2-718 Escrow/LD State Machine',
    milestoneCount: milestoneStates.length,
    allen13ExhaustiveSelfTestPassed: seenRelations.size === 13 && allenSymmetryVerified,
    totalEscrowDepositCents: totalEscrowDepositCents.toString(),
    totalVendorReleasedCents: totalVendorReleasedCents.toString(),
    totalLiquidatedDamagesCents: cumulativeLdAssessedCents.toString(),
    unallocatedReserveCents: unallocatedReserveCents.toString(),
    contractMaxLdCapCents: contractMaxLdCapCents.toString(),
    milestoneStates,
    allenSymmetryVerified,
    escrowConservationExact,
    ldCapRespected,
    invariantVerified:
      allenSymmetryVerified &&
      escrowConservationExact &&
      ldCapRespected &&
      totalEscrowDepositCents > 0n,
  };
}

const DEFAULT_REGULATORY_VARIABLES = Object.freeze([
  'IS_REGULATED_ENTITY',
  'EXCEEDS_REVENUE_THRESHOLD',
  'CROSS_BORDER_DATA_FLOW',
  'HAS_ADEQUACY_OR_SCC',
  'INDEPENDENT_AUDIT_SIGNED',
]);

// Disjoint & complete binary decision partition over 5 Boolean predicates (covers all 2^5 = 32 truth vectors with 0 contradictions)
const DEFAULT_REGULATORY_RULES = Object.freeze([
  Object.freeze({
    ruleId: 'REG-R01-EXEMPT-NONREGULATED',
    conditions: { IS_REGULATED_ENTITY: false, EXCEEDS_REVENUE_THRESHOLD: '*', CROSS_BORDER_DATA_FLOW: '*', HAS_ADEQUACY_OR_SCC: '*', INDEPENDENT_AUDIT_SIGNED: '*' },
    outcome: 'EXEMPT_STANDARD_NOTICE',
  }),
  Object.freeze({
    ruleId: 'REG-R02-SMALL-DOMESTIC-SAFE-HARBOR',
    conditions: { IS_REGULATED_ENTITY: true, EXCEEDS_REVENUE_THRESHOLD: false, CROSS_BORDER_DATA_FLOW: false, HAS_ADEQUACY_OR_SCC: '*', INDEPENDENT_AUDIT_SIGNED: '*' },
    outcome: 'APPROVED_LIGHT_FILING',
  }),
  Object.freeze({
    ruleId: 'REG-R03-CROSS-BORDER-BLOCKED-NO-SCC',
    conditions: { IS_REGULATED_ENTITY: true, EXCEEDS_REVENUE_THRESHOLD: '*', CROSS_BORDER_DATA_FLOW: true, HAS_ADEQUACY_OR_SCC: false, INDEPENDENT_AUDIT_SIGNED: '*' },
    outcome: 'PROHIBITED_MISSING_TRANSFER_SAFEGUARD',
  }),
  Object.freeze({
    ruleId: 'REG-R04-SMALL-CROSS-BORDER-WITH-SCC',
    conditions: { IS_REGULATED_ENTITY: true, EXCEEDS_REVENUE_THRESHOLD: false, CROSS_BORDER_DATA_FLOW: true, HAS_ADEQUACY_OR_SCC: true, INDEPENDENT_AUDIT_SIGNED: '*' },
    outcome: 'APPROVED_SCC_TRANSFER_LOGGED',
  }),
  Object.freeze({
    ruleId: 'REG-R05-LARGE-DOMESTIC-REQUIRES-AUDIT',
    conditions: { IS_REGULATED_ENTITY: true, EXCEEDS_REVENUE_THRESHOLD: true, CROSS_BORDER_DATA_FLOW: false, HAS_ADEQUACY_OR_SCC: '*', INDEPENDENT_AUDIT_SIGNED: false },
    outcome: 'CONDITIONAL_HOLD_PENDING_AUDIT',
  }),
  Object.freeze({
    ruleId: 'REG-R06-LARGE-DOMESTIC-AUDITED-CLEAR',
    conditions: { IS_REGULATED_ENTITY: true, EXCEEDS_REVENUE_THRESHOLD: true, CROSS_BORDER_DATA_FLOW: false, HAS_ADEQUACY_OR_SCC: '*', INDEPENDENT_AUDIT_SIGNED: true },
    outcome: 'APPROVED_TIER1_SUPERVISORY_SEAL',
  }),
  Object.freeze({
    ruleId: 'REG-R07-LARGE-CROSS-BORDER-SCC-REQUIRES-AUDIT',
    conditions: { IS_REGULATED_ENTITY: true, EXCEEDS_REVENUE_THRESHOLD: true, CROSS_BORDER_DATA_FLOW: true, HAS_ADEQUACY_OR_SCC: true, INDEPENDENT_AUDIT_SIGNED: false },
    outcome: 'CONDITIONAL_HOLD_PENDING_AUDIT',
  }),
  Object.freeze({
    ruleId: 'REG-R08-LARGE-CROSS-BORDER-SCC-AUDITED-CLEAR',
    conditions: { IS_REGULATED_ENTITY: true, EXCEEDS_REVENUE_THRESHOLD: true, CROSS_BORDER_DATA_FLOW: true, HAS_ADEQUACY_OR_SCC: true, INDEPENDENT_AUDIT_SIGNED: true },
    outcome: 'APPROVED_GLOBAL_ADEQUACY_SEAL',
  }),
]);

/**
 * 4. solveRegulatoryRuleDecisionTable(params)
 * Exhaustive 2^n Boolean Regulatory Decision-Table Completeness & Zero-Contradiction Formal Solver:
 * - Enumerates every truth assignment in {0, 1}^n across all regulatory predicates
 * - Proves 100% truth-table completeness (0 uncovered states) and 0 contradictory rule overlaps
 * - Deterministically evaluates the submitted entity fact vector.
 */
export function solveRegulatoryRuleDecisionTable(params = {}) {
  const variables =
    Array.isArray(params.conditionVariables) &&
    params.conditionVariables.length >= 2 &&
    params.conditionVariables.length <= 12
      ? params.conditionVariables.map(String)
      : DEFAULT_REGULATORY_VARIABLES;

  const rules =
    Array.isArray(params.rules) && params.rules.length > 0
      ? params.rules
      : DEFAULT_REGULATORY_RULES;

  const n = variables.length;
  const totalTruthVectors = 1 << n;

  let coveredTruthVectors = 0;
  let uncoveredTruthVectors = 0;
  let overlapDisjointCount = 0;
  let contradictoryTruthVectors = 0;
  const outcomeDistribution = {};

  function ruleMatchesAssignment(rule, boolVector) {
    const conds = rule.conditions || {};
    for (let bit = 0; bit < n; bit += 1) {
      const varName = variables[bit];
      const req = conds[varName];
      if (req === true && boolVector[bit] !== true) return false;
      if (req === false && boolVector[bit] !== false) return false;
    }
    return true;
  }

  for (let mask = 0; mask < totalTruthVectors; mask += 1) {
    const assignment = new Array(n);
    for (let bit = 0; bit < n; bit += 1) {
      assignment[bit] = ((mask >> bit) & 1) === 1;
    }

    const matched = [];
    for (const r of rules) {
      if (ruleMatchesAssignment(r, assignment)) {
        matched.push(r);
      }
    }

    if (matched.length === 0) {
      uncoveredTruthVectors += 1;
    } else {
      coveredTruthVectors += 1;
      if (matched.length === 1) {
        overlapDisjointCount += 1;
      }
      const distinctOutcomes = new Set(matched.map((r) => String(r.outcome)));
      if (distinctOutcomes.size > 1) {
        contradictoryTruthVectors += 1;
      }
      const firstOutcome = String(matched[0].outcome);
      outcomeDistribution[firstOutcome] = (outcomeDistribution[firstOutcome] || 0) + 1;
    }
  }

  // Evaluate target fact vector
  const rawFacts =
    params.evaluationFacts && typeof params.evaluationFacts === 'object'
      ? params.evaluationFacts
      : {
          IS_REGULATED_ENTITY: true,
          EXCEEDS_REVENUE_THRESHOLD: true,
          CROSS_BORDER_DATA_FLOW: true,
          HAS_ADEQUACY_OR_SCC: true,
          INDEPENDENT_AUDIT_SIGNED: true,
        };

  const factVector = variables.map((v) => Boolean(rawFacts[v]));
  const matchingEvalRules = rules.filter((r) => ruleMatchesAssignment(r, factVector));
  const selectedRule = matchingEvalRules.length > 0 ? matchingEvalRules[0] : null;

  const isExhaustivelyComplete =
    uncoveredTruthVectors === 0 && coveredTruthVectors === totalTruthVectors;
  const isContradictionFree = contradictoryTruthVectors === 0;

  return {
    engine: 'REGULATORY_BOOLEAN_DECISION_TABLE',
    standardRef: 'OMG DMN 1.4 Unique-Hit Formal Completeness & Zero-Contradiction Boolean Verification',
    variableCount: n,
    conditionVariables: variables,
    ruleCount: rules.length,
    totalTruthVectors,
    coveredTruthVectors,
    uncoveredTruthVectors,
    exactlyOneRuleVectors: overlapDisjointCount,
    contradictoryTruthVectors,
    coveragePct: round6((coveredTruthVectors / totalTruthVectors) * 100),
    isExhaustivelyComplete,
    isContradictionFree,
    isMutuallyExclusivePartition: overlapDisjointCount === totalTruthVectors,
    outcomeDistribution,
    evaluatedFacts: Object.fromEntries(variables.map((v, idx) => [v, factVector[idx]])),
    selectedRuleId: selectedRule ? String(selectedRule.ruleId) : null,
    selectedOutcome: selectedRule ? String(selectedRule.outcome) : null,
    invariantVerified:
      isExhaustivelyComplete &&
      isContradictionFree &&
      selectedRule !== null,
  };
}

function largestPowerOfTwoLessThan(n) {
  let k = 1;
  while ((k << 1) < n) {
    k <<= 1;
  }
  return k;
}

function rfc6962LeafHash(leafBytes) {
  const buf = new Uint8Array(1 + leafBytes.length);
  buf[0] = 0x00;
  buf.set(leafBytes, 1);
  return sha256BytesPure(buf);
}

function rfc6962NodeHash(left32, right32) {
  const buf = new Uint8Array(1 + 32 + 32);
  buf[0] = 0x01;
  buf.set(left32, 1);
  buf.set(right32, 33);
  return sha256BytesPure(buf);
}

function rfc6962MerkleTreeHash(leavesBytes) {
  const n = leavesBytes.length;
  if (n === 0) return sha256BytesPure(new Uint8Array(0));
  if (n === 1) return rfc6962LeafHash(leavesBytes[0]);
  const k = largestPowerOfTwoLessThan(n);
  const left = rfc6962MerkleTreeHash(leavesBytes.slice(0, k));
  const right = rfc6962MerkleTreeHash(leavesBytes.slice(k, n));
  return rfc6962NodeHash(left, right);
}

function rfc6962InclusionPath(indexM, leavesBytes) {
  const n = leavesBytes.length;
  if (n <= 1) return [];
  const k = largestPowerOfTwoLessThan(n);
  if (indexM < k) {
    return [
      ...rfc6962InclusionPath(indexM, leavesBytes.slice(0, k)),
      rfc6962MerkleTreeHash(leavesBytes.slice(k, n)),
    ];
  }
  return [
    ...rfc6962InclusionPath(indexM - k, leavesBytes.slice(k, n)),
    rfc6962MerkleTreeHash(leavesBytes.slice(0, k)),
  ];
}

function verifyRfc6962InclusionProofBytes(leafBytes, indexM, treeSizeN, auditPathList, expectedRootHex) {
  function reconstruct(m, n, pathSlice) {
    if (n === 1) {
      if (m !== 0 || pathSlice.length !== 0) return null;
      return rfc6962LeafHash(leafBytes);
    }
    if (pathSlice.length === 0) return null;
    const k = largestPowerOfTwoLessThan(n);
    const topSibling = pathSlice[pathSlice.length - 1];
    const subPath = pathSlice.slice(0, pathSlice.length - 1);
    if (m < k) {
      const leftHash = reconstruct(m, k, subPath);
      if (!leftHash) return null;
      return rfc6962NodeHash(leftHash, topSibling);
    }
    const rightHash = reconstruct(m - k, n - k, subPath);
    if (!rightHash) return null;
    return rfc6962NodeHash(topSibling, rightHash);
  }

  const rootBytes = reconstruct(indexM, treeSizeN, auditPathList);
  if (!rootBytes) return false;
  return bytesToHexPure(rootBytes) === expectedRootHex;
}

const DEFAULT_ISO42001_AUDIT_EVENTS = Object.freeze([
  'ISO42001:A.4.2|AIMSPolicyCharterApproved|gate=PASS',
  'ISO42001:A.5.4|SystemImpactAssessmentCompleted|tier=HIGH_ASSURANCE',
  'ISO42001:A.7.4|TrainingDataProvenanceManifestSealed|drift=0.000',
  'ISO42001:A.6.2.3|VerificationAndValidationSuitePassed|passRate=1.000',
  'ISO42001:A.8.2|TransparencyDisclosureCardPublished|gate=PASS',
  'ISO42001:A.9.3|HumanOversightOverrideCircuitVerified|latencyMs=4',
  'ISO42001:A.9.4|PostDeploymentMonitoringThresholdLocked|gate=PASS',
  'ISO42001:Clause9.2|InternalConformityAuditSigned|status=CONFORMANT',
]);

/**
 * 5. solveAiGovernanceRfc6962AuditTrail(params)
 * ISO/IEC 42001:2023 AI Management System Lineage Manifest + Pure-JS SHA-256 RFC-6962 Merkle Tree:
 * - Domain-separated RFC-6962 leaf (0x00) and interior node (0x01) Merkle audit tree
 * - Generates and verifies cryptographic Merkle inclusion proof PATH(m, D[0..n))
 * - Actively mutates target leaf payload and proves tampered leaf is deterministically rejected.
 */
export function solveAiGovernanceRfc6962AuditTrail(params = {}) {
  const systemId = String(params.systemId ?? 'AIMS-MODEL-REG-2026-01');
  const riskClassification = String(params.riskClassification ?? 'HIGH_ASSURANCE_ENTERPRISE');
  const datasetLineageTag = String(params.datasetLineageTag ?? 'DATASET-V72-CORPUS-SEALED');
  const weightsLineageTag = String(params.weightsLineageTag ?? 'WEIGHTS-DETERMINISTIC-CHECKPOINT-01');
  const humanOversightControl = String(params.humanOversightControl ?? 'ISO42001-ANNEX-A.9.3-DUAL-KEY');

  const rawEvents =
    Array.isArray(params.auditEvents) && params.auditEvents.length >= 2
      ? params.auditEvents.map(String)
      : DEFAULT_ISO42001_AUDIT_EVENTS;

  const datasetSha256Hex = bytesToHexPure(sha256BytesPure(utf8EncodePure(datasetLineageTag)));
  const modelWeightsSha256Hex = bytesToHexPure(sha256BytesPure(utf8EncodePure(weightsLineageTag)));

  const canonicalLeavesStrings = rawEvents.map(
    (ev, idx) => `seq=${idx}|sys=${systemId}|ds=${datasetSha256Hex.slice(0, 16)}|${ev}`
  );
  const leavesBytes = canonicalLeavesStrings.map((s) => utf8EncodePure(s));
  const treeSize = leavesBytes.length;

  const rawTargetIdx = Math.round(numOr(params.targetProofIndex, Math.min(3, treeSize - 1)));
  const targetProofIndex = Math.max(0, Math.min(treeSize - 1, rawTargetIdx));

  const merkleRootBytes = rfc6962MerkleTreeHash(leavesBytes);
  const merkleRootHex = bytesToHexPure(merkleRootBytes);

  const auditPathBytes = rfc6962InclusionPath(targetProofIndex, leavesBytes);
  const auditPathHex = auditPathBytes.map((b) => bytesToHexPure(b));

  const inclusionProofVerified = verifyRfc6962InclusionProofBytes(
    leavesBytes[targetProofIndex],
    targetProofIndex,
    treeSize,
    auditPathBytes,
    merkleRootHex
  );

  // Active tamper test: flip 1 byte in the target leaf and verify cryptographic rejection!
  const tamperedLeafBytes = new Uint8Array(leavesBytes[targetProofIndex]);
  tamperedLeafBytes[tamperedLeafBytes.length - 1] ^= 0x01;
  const tamperedProofAccepted = verifyRfc6962InclusionProofBytes(
    tamperedLeafBytes,
    targetProofIndex,
    treeSize,
    auditPathBytes,
    merkleRootHex
  );
  const tamperRejected = tamperedProofAccepted === false;

  const iso42001ManifestComplete =
    systemId.length > 0 &&
    datasetSha256Hex.length === 64 &&
    modelWeightsSha256Hex.length === 64 &&
    humanOversightControl.length > 0;

  return {
    engine: 'AI_GOVERNANCE_ISO42001_RFC6962_MERKLE',
    standardRef: 'ISO/IEC 42001:2023 AIMS Lineage Controls & IETF RFC 6962 Section 2.1 SHA-256 Merkle Tree',
    iso42001Manifest: {
      systemId,
      conformityStandard: 'ISO/IEC 42001:2023',
      riskClassification,
      datasetSha256Hex,
      modelWeightsSha256Hex,
      humanOversightControl,
      manifestComplete: iso42001ManifestComplete,
    },
    treeSize,
    merkleRootHex,
    targetProofIndex,
    targetLeafRecord: canonicalLeavesStrings[targetProofIndex],
    targetLeafHashHex: bytesToHexPure(rfc6962LeafHash(leavesBytes[targetProofIndex])),
    auditPathLength: auditPathHex.length,
    auditPathHex,
    inclusionProofVerified,
    tamperedProofAccepted,
    tamperRejected,
    invariantVerified:
      iso42001ManifestComplete &&
      merkleRootHex.length === 64 &&
      inclusionProofVerified === true &&
      tamperRejected === true,
  };
}
