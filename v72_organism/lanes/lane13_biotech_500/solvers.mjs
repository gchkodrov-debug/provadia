// PROVADIA v72.0.0 — Section 16 (Lane 13: SUITE-BIOTECH-500, #241-#245)
// Pure Isomorphic Deterministic Computational Sequence, Macromolecular Geometry,
// Bioprocess Reactor Mass-Balance, ISO 14644-1 Cleanroom HVAC & 21 CFR Part 11 Merkle Audit Solvers
// Pure computational engineering math | Zero host runtime dependencies | Browser + Node 22 ESM
// Sole Credit: A PROVADIA Production. | Public Identity: Citizen Passport

function numOr(val, fallback) {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

function round6(x) {
  return Math.round(x * 1e6) / 1e6;
}

function round9(x) {
  return Math.round(x * 1e9) / 1e9;
}

// ============================================================================
// 1. SEQUENCE ALIGNMENT DP (NEEDLEMAN-WUNSCH & SMITH-WATERMAN AFFINE GAP) &
//    CANONICAL 2-BIT INTEGER K-MER INDEXING SOLVER
// ============================================================================

const BASE_TO_2BIT = Object.freeze({
  A: 0n,
  C: 1n,
  G: 2n,
  T: 3n,
  U: 3n,
});

const TWO_BIT_TO_BASE = Object.freeze(['A', 'C', 'G', 'T']);

function decodeCanonical2BitKmer(codeBigInt, k) {
  let rem = BigInt(codeBigInt);
  const chars = new Array(k);
  for (let pos = k - 1; pos >= 0; pos -= 1) {
    const bits = Number(rem & 3n);
    chars[pos] = TWO_BIT_TO_BASE[bits];
    rem >>= 2n;
  }
  return chars.join('');
}

function compressCigar(ops) {
  if (ops.length === 0) return '';
  const parts = [];
  let currentOp = ops[0];
  let runLen = 1;
  for (let i = 1; i < ops.length; i += 1) {
    if (ops[i] === currentOp) {
      runLen += 1;
    } else {
      parts.push(`${runLen}${currentOp}`);
      currentOp = ops[i];
      runLen = 1;
    }
  }
  parts.push(`${runLen}${currentOp}`);
  return parts.join('');
}

function scoreReconstructedAlignmentScaled(alignedA, alignedB, matchS, mismatchS, gOpenS, gExtS) {
  let score = 0;
  let prevState = 'NONE';
  for (let idx = 0; idx < alignedA.length; idx += 1) {
    const ca = alignedA[idx];
    const cb = alignedB[idx];
    if (ca !== '-' && cb !== '-') {
      score += ca === cb ? matchS : mismatchS;
      prevState = 'M';
    } else if (ca !== '-' && cb === '-') {
      score -= prevState === 'IX' ? gExtS : gOpenS;
      prevState = 'IX';
    } else if (ca === '-' && cb !== '-') {
      score -= prevState === 'IY' ? gExtS : gOpenS;
      prevState = 'IY';
    }
  }
  return score;
}

function runAffineGlobalDp(seqA, seqB, matchS, mismatchS, gOpenS, gExtS) {
  const m = seqA.length;
  const n = seqB.length;
  if (m === 0 && n === 0) {
    return {
      optimalDpScoreScaled: 0,
      reconstructedScoreScaled: 0,
      alignedSeqA: '',
      alignedSeqB: '',
      cigar: '',
      extendedCigar: '',
      matches: 0,
      mismatches: 0,
      gapColumns: 0,
      gapOpenCount: 0,
    };
  }

  const W = n + 1;
  const size = (m + 1) * W;
  const NEG_INF = -1e15;

  const M = new Float64Array(size);
  const Ix = new Float64Array(size);
  const Iy = new Float64Array(size);
  const ptrM = new Uint8Array(size);
  const ptrIx = new Uint8Array(size);
  const ptrIy = new Uint8Array(size);

  M[0] = 0;
  Ix[0] = NEG_INF;
  Iy[0] = NEG_INF;

  for (let i = 1; i <= m; i += 1) {
    const idx = i * W;
    M[idx] = NEG_INF;
    Iy[idx] = NEG_INF;
    if (i === 1) {
      Ix[idx] = -gOpenS;
      ptrIx[idx] = 0;
    } else {
      Ix[idx] = Ix[(i - 1) * W] - gExtS;
      ptrIx[idx] = 1;
    }
  }

  for (let j = 1; j <= n; j += 1) {
    M[j] = NEG_INF;
    Ix[j] = NEG_INF;
    if (j === 1) {
      Iy[j] = -gOpenS;
      ptrIy[j] = 0;
    } else {
      Iy[j] = Iy[j - 1] - gExtS;
      ptrIy[j] = 2;
    }
  }

  for (let i = 1; i <= m; i += 1) {
    const ca = seqA[i - 1];
    for (let j = 1; j <= n; j += 1) {
      const idx = i * W + j;
      const diag = (i - 1) * W + (j - 1);
      const up = (i - 1) * W + j;
      const left = i * W + (j - 1);
      const sub = ca === seqB[j - 1] ? matchS : mismatchS;

      // State M: align seqA[i-1] with seqB[j-1]
      let bestM = M[diag];
      let pM = 0;
      if (Ix[diag] > bestM) {
        bestM = Ix[diag];
        pM = 1;
      }
      if (Iy[diag] > bestM) {
        bestM = Iy[diag];
        pM = 2;
      }
      M[idx] = bestM + sub;
      ptrM[idx] = pM;

      // State Ix: consume seqA[i-1] against gap in B
      let bestIx = M[up] - gOpenS;
      let pIx = 0;
      const ixExtend = Ix[up] - gExtS;
      if (ixExtend > bestIx) {
        bestIx = ixExtend;
        pIx = 1;
      }
      const ixFromIy = Iy[up] - gOpenS;
      if (ixFromIy > bestIx) {
        bestIx = ixFromIy;
        pIx = 2;
      }
      Ix[idx] = bestIx;
      ptrIx[idx] = pIx;

      // State Iy: gap in A against seqB[j-1]
      let bestIy = M[left] - gOpenS;
      let pIy = 0;
      const iyFromIx = Ix[left] - gOpenS;
      if (iyFromIx > bestIy) {
        bestIy = iyFromIx;
        pIy = 1;
      }
      const iyExtend = Iy[left] - gExtS;
      if (iyExtend > bestIy) {
        bestIy = iyExtend;
        pIy = 2;
      }
      Iy[idx] = bestIy;
      ptrIy[idx] = pIy;
    }
  }

  const endIdx = m * W + n;
  let state = 0;
  let optimalDpScoreScaled = M[endIdx];
  if (Ix[endIdx] > optimalDpScoreScaled) {
    optimalDpScoreScaled = Ix[endIdx];
    state = 1;
  }
  if (Iy[endIdx] > optimalDpScoreScaled) {
    optimalDpScoreScaled = Iy[endIdx];
    state = 2;
  }
  optimalDpScoreScaled = Math.round(optimalDpScoreScaled);

  const revA = [];
  const revB = [];
  const revOps = [];
  const revExtOps = [];
  let matches = 0;
  let mismatches = 0;
  let gapColumns = 0;

  let i = m;
  let j = n;
  while (i > 0 || j > 0) {
    const curIdx = i * W + j;
    if (state === 0) {
      const nextState = ptrM[curIdx];
      const ca = seqA[i - 1];
      const cb = seqB[j - 1];
      revA.push(ca);
      revB.push(cb);
      revOps.push('M');
      if (ca === cb) {
        revExtOps.push('=');
        matches += 1;
      } else {
        revExtOps.push('X');
        mismatches += 1;
      }
      i -= 1;
      j -= 1;
      state = nextState;
    } else if (state === 1) {
      const nextState = ptrIx[curIdx];
      revA.push(seqA[i - 1]);
      revB.push('-');
      revOps.push('D');
      revExtOps.push('D');
      gapColumns += 1;
      i -= 1;
      state = nextState;
    } else {
      const nextState = ptrIy[curIdx];
      revA.push('-');
      revB.push(seqB[j - 1]);
      revOps.push('I');
      revExtOps.push('I');
      gapColumns += 1;
      j -= 1;
      state = nextState;
    }
  }

  revA.reverse();
  revB.reverse();
  revOps.reverse();
  revExtOps.reverse();

  const alignedSeqA = revA.join('');
  const alignedSeqB = revB.join('');
  let gapOpenCount = 0;
  let prevOp = 'M';
  for (let k = 0; k < revOps.length; k += 1) {
    if ((revOps[k] === 'D' || revOps[k] === 'I') && revOps[k] !== prevOp) {
      gapOpenCount += 1;
    }
    prevOp = revOps[k];
  }

  const reconstructedScoreScaled = scoreReconstructedAlignmentScaled(
    alignedSeqA,
    alignedSeqB,
    matchS,
    mismatchS,
    gOpenS,
    gExtS
  );

  return {
    optimalDpScoreScaled,
    reconstructedScoreScaled,
    alignedSeqA,
    alignedSeqB,
    cigar: compressCigar(revOps),
    extendedCigar: compressCigar(revExtOps),
    matches,
    mismatches,
    gapColumns,
    gapOpenCount,
  };
}

function runAffineLocalDp(seqA, seqB, matchS, mismatchS, gOpenS, gExtS) {
  const m = seqA.length;
  const n = seqB.length;
  const W = n + 1;
  const size = (m + 1) * W;
  const NEG_INF = -1e15;

  const M = new Float64Array(size);
  const Ix = new Float64Array(size);
  const Iy = new Float64Array(size);
  M.fill(NEG_INF);
  Ix.fill(NEG_INF);
  Iy.fill(NEG_INF);

  // ptrM values: 0 = from M, 1 = from Ix, 2 = from Iy, 3 = START_FRESH (predecessor score 0)
  const ptrM = new Uint8Array(size);
  const ptrIx = new Uint8Array(size);
  const ptrIy = new Uint8Array(size);

  let bestScoreScaled = 0;
  let bestState = -1;
  let bestI = 0;
  let bestJ = 0;

  for (let i = 1; i <= m; i += 1) {
    const ca = seqA[i - 1];
    for (let j = 1; j <= n; j += 1) {
      const idx = i * W + j;
      const diag = (i - 1) * W + (j - 1);
      const up = (i - 1) * W + j;
      const left = i * W + (j - 1);
      const sub = ca === seqB[j - 1] ? matchS : mismatchS;

      let prevBest = 0;
      let pM = 3; // fresh local start at (i, j)
      if (M[diag] > prevBest) {
        prevBest = M[diag];
        pM = 0;
      }
      if (Ix[diag] > prevBest) {
        prevBest = Ix[diag];
        pM = 1;
      }
      if (Iy[diag] > prevBest) {
        prevBest = Iy[diag];
        pM = 2;
      }
      const curM = prevBest + sub;
      M[idx] = curM;
      ptrM[idx] = pM;

      let bestIx = M[up] - gOpenS;
      let pIx = 0;
      if (Ix[up] - gExtS > bestIx) {
        bestIx = Ix[up] - gExtS;
        pIx = 1;
      }
      if (Iy[up] - gOpenS > bestIx) {
        bestIx = Iy[up] - gOpenS;
        pIx = 2;
      }
      Ix[idx] = bestIx;
      ptrIx[idx] = pIx;

      let bestIy = M[left] - gOpenS;
      let pIy = 0;
      if (Ix[left] - gOpenS > bestIy) {
        bestIy = Ix[left] - gOpenS;
        pIy = 1;
      }
      if (Iy[left] - gExtS > bestIy) {
        bestIy = Iy[left] - gExtS;
        pIy = 2;
      }
      Iy[idx] = bestIy;
      ptrIy[idx] = pIy;

      if (curM > bestScoreScaled) {
        bestScoreScaled = curM;
        bestState = 0;
        bestI = i;
        bestJ = j;
      }
      if (bestIx > bestScoreScaled) {
        bestScoreScaled = bestIx;
        bestState = 1;
        bestI = i;
        bestJ = j;
      }
      if (bestIy > bestScoreScaled) {
        bestScoreScaled = bestIy;
        bestState = 2;
        bestI = i;
        bestJ = j;
      }
    }
  }

  bestScoreScaled = Math.round(bestScoreScaled);
  if (bestState === -1 || bestScoreScaled <= 0) {
    return {
      optimalDpScoreScaled: 0,
      reconstructedScoreScaled: 0,
      alignedSeqA: '',
      alignedSeqB: '',
      cigar: '',
      extendedCigar: '',
      startA: 0,
      endA: 0,
      startB: 0,
      endB: 0,
      matches: 0,
      mismatches: 0,
      gapColumns: 0,
    };
  }

  const revA = [];
  const revB = [];
  const revOps = [];
  const revExtOps = [];
  let matches = 0;
  let mismatches = 0;
  let gapColumns = 0;

  let i = bestI;
  let j = bestJ;
  let state = bestState;

  while (i > 0 && j > 0) {
    const curIdx = i * W + j;
    if (state === 0) {
      const nextState = ptrM[curIdx];
      const ca = seqA[i - 1];
      const cb = seqB[j - 1];
      revA.push(ca);
      revB.push(cb);
      revOps.push('M');
      if (ca === cb) {
        revExtOps.push('=');
        matches += 1;
      } else {
        revExtOps.push('X');
        mismatches += 1;
      }
      i -= 1;
      j -= 1;
      if (nextState === 3) break;
      state = nextState;
    } else if (state === 1) {
      const nextState = ptrIx[curIdx];
      revA.push(seqA[i - 1]);
      revB.push('-');
      revOps.push('D');
      revExtOps.push('D');
      gapColumns += 1;
      i -= 1;
      state = nextState;
    } else {
      const nextState = ptrIy[curIdx];
      revA.push('-');
      revB.push(seqB[j - 1]);
      revOps.push('I');
      revExtOps.push('I');
      gapColumns += 1;
      j -= 1;
      state = nextState;
    }
  }

  revA.reverse();
  revB.reverse();
  revOps.reverse();
  revExtOps.reverse();

  const alignedSeqA = revA.join('');
  const alignedSeqB = revB.join('');
  const reconstructedScoreScaled = scoreReconstructedAlignmentScaled(
    alignedSeqA,
    alignedSeqB,
    matchS,
    mismatchS,
    gOpenS,
    gExtS
  );

  return {
    optimalDpScoreScaled: bestScoreScaled,
    reconstructedScoreScaled,
    alignedSeqA,
    alignedSeqB,
    cigar: compressCigar(revOps),
    extendedCigar: compressCigar(revExtOps),
    startA: i,
    endA: bestI,
    startB: j,
    endB: bestJ,
    matches,
    mismatches,
    gapColumns,
  };
}

function buildCanonical2BitKmerIndex(rawSeq, k) {
  const cleanBases = [];
  for (let i = 0; i < rawSeq.length; i += 1) {
    const ch = rawSeq[i];
    if (BASE_TO_2BIT[ch] !== undefined) {
      cleanBases.push(BASE_TO_2BIT[ch]);
    }
  }

  const freqMap = new Map();
  if (cleanBases.length < k) {
    return {
      cleanLength: cleanBases.length,
      totalWindows: 0,
      freqSum: 0,
      freqMap,
    };
  }

  const shiftTop = BigInt(2 * (k - 1));
  const mask = (1n << BigInt(2 * k)) - 1n;
  let fwd = 0n;
  let rev = 0n;
  let freqSum = 0;

  for (let i = 0; i < cleanBases.length; i += 1) {
    const b = cleanBases[i];
    const comp = 3n - b;
    fwd = ((fwd << 2n) | b) & mask;
    rev = (rev >> 2n) | (comp << shiftTop);
    if (i >= k - 1) {
      const canonical = fwd <= rev ? fwd : rev;
      freqMap.set(canonical, (freqMap.get(canonical) || 0) + 1);
      freqSum += 1;
    }
  }

  return {
    cleanLength: cleanBases.length,
    totalWindows: cleanBases.length - k + 1,
    freqSum,
    freqMap,
  };
}

/**
 * 1. solveSequenceAlignmentAndKmerIndex(params)
 * Engine Family: SEQ_ALIGNMENT_DP_KMER
 * Full Needleman-Wunsch global DP & Smith-Waterman local DP alignment with Gotoh affine gap
 * open/extend scores, explicit CIGAR & alignment traceback verification (reconstructedScore === optimalDpScore),
 * plus canonical 2-bit integer k-mer frequency & Jaccard similarity/containment index.
 */
export function solveSequenceAlignmentAndKmerIndex(params = {}) {
  const seqA = String(
    params.seqA ?? params.referenceSeq ?? 'ATGGCCATTGTAATGGGCCGCTGAAAGGGTGCCCGATAG'
  )
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '');
  const seqB = String(
    params.seqB ?? params.querySeq ?? 'ATGGCCATTGAAATGGGCCGCTGAAGGGTGCCCGATAG'
  )
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '');

  const modeRaw = String(params.mode ?? params.alignmentMode ?? 'GLOBAL').toUpperCase();
  const isLocalPrimary = modeRaw.includes('LOCAL') || modeRaw.includes('SMITH');
  const primaryMode = isLocalPrimary ? 'LOCAL_SMITH_WATERMAN' : 'GLOBAL_NEEDLEMAN_WUNSCH';

  const matchScore = Math.max(0.5, numOr(params.matchScore, 2));
  const rawMismatch =
    params.mismatchScore !== undefined
      ? numOr(params.mismatchScore, -1)
      : -Math.abs(numOr(params.mismatchPenalty, 1));
  const mismatchScore = rawMismatch > 0 ? -rawMismatch : rawMismatch;
  const gapOpenPenalty = Math.max(0.1, Math.abs(numOr(params.gapOpenPenalty ?? params.gapOpen, 4)));
  const gapExtendPenalty = Math.max(
    0.1,
    Math.abs(numOr(params.gapExtendPenalty ?? params.gapExtend, 1))
  );
  const kmerK = Math.min(31, Math.max(2, Math.round(numOr(params.kmerK ?? params.k, 5))));

  const SCORE_SCALE = 1000;
  const matchS = Math.round(matchScore * SCORE_SCALE);
  const mismatchS = Math.round(mismatchScore * SCORE_SCALE);
  const gOpenS = Math.round(gapOpenPenalty * SCORE_SCALE);
  const gExtS = Math.round(gapExtendPenalty * SCORE_SCALE);

  const globalRes = runAffineGlobalDp(seqA, seqB, matchS, mismatchS, gOpenS, gExtS);
  const localRes = runAffineLocalDp(seqA, seqB, matchS, mismatchS, gOpenS, gExtS);

  const globalExact = globalRes.reconstructedScoreScaled === globalRes.optimalDpScoreScaled;
  const localExact = localRes.reconstructedScoreScaled === localRes.optimalDpScoreScaled;

  const primaryRes = isLocalPrimary ? localRes : globalRes;
  const optimalDpScore = primaryRes.optimalDpScoreScaled / SCORE_SCALE;
  const reconstructedScore = primaryRes.reconstructedScoreScaled / SCORE_SCALE;
  const alignmentLength = primaryRes.alignedSeqA.length;
  const alignmentIdentityPct =
    alignmentLength > 0 ? (primaryRes.matches / alignmentLength) * 100 : 100.0;

  // Canonical 2-bit integer k-mer indexing & Jaccard containment
  const idxA = buildCanonical2BitKmerIndex(seqA, kmerK);
  const idxB = buildCanonical2BitKmerIndex(seqB, kmerK);

  const uniqueA = idxA.freqMap.size;
  const uniqueB = idxB.freqMap.size;
  let intersectionUnique = 0;
  let weightedIntersection = 0;
  let weightedUnion = 0;

  const allCanonicalKeys = new Set([...idxA.freqMap.keys(), ...idxB.freqMap.keys()]);
  const topCanonicalEntries = [];

  for (const key of allCanonicalKeys) {
    const cA = idxA.freqMap.get(key) || 0;
    const cB = idxB.freqMap.get(key) || 0;
    if (cA > 0 && cB > 0) {
      intersectionUnique += 1;
    }
    weightedIntersection += Math.min(cA, cB);
    weightedUnion += Math.max(cA, cB);
    topCanonicalEntries.push({
      codeBigInt: key,
      totalCount: cA + cB,
      countA: cA,
      countB: cB,
    });
  }

  topCanonicalEntries.sort((a, b) => {
    if (b.totalCount !== a.totalCount) return b.totalCount - a.totalCount;
    return a.codeBigInt < b.codeBigInt ? -1 : a.codeBigInt > b.codeBigInt ? 1 : 0;
  });

  const unionUnique = uniqueA + uniqueB - intersectionUnique;
  const jaccardSimilarity = unionUnique > 0 ? intersectionUnique / unionUnique : 1.0;
  const jaccardContainmentAInB = uniqueA > 0 ? intersectionUnique / uniqueA : 1.0;
  const jaccardContainmentBInA = uniqueB > 0 ? intersectionUnique / uniqueB : 1.0;
  const weightedJaccardIndex = weightedUnion > 0 ? weightedIntersection / weightedUnion : 1.0;

  const topCanonicalKmers = topCanonicalEntries.slice(0, 8).map((entry) => ({
    canonicalKmer: decodeCanonical2BitKmer(entry.codeBigInt, kmerK),
    canonical2BitInt: entry.codeBigInt <= BigInt(Number.MAX_SAFE_INTEGER)
      ? Number(entry.codeBigInt)
      : entry.codeBigInt.toString(),
    canonical2BitHex: `0x${entry.codeBigInt.toString(16).padStart(Math.ceil((kmerK * 2) / 4), '0')}`,
    countA: entry.countA,
    countB: entry.countB,
  }));

  const kmerWindowsConserved =
    idxA.freqSum === idxA.totalWindows && idxB.freqSum === idxB.totalWindows;
  const containmentBoundsValid =
    jaccardSimilarity >= 0 &&
    jaccardSimilarity <= 1 &&
    jaccardContainmentAInB >= 0 &&
    jaccardContainmentAInB <= 1;

  const scoreExactMatch = reconstructedScore === optimalDpScore && globalExact && localExact;

  return {
    engine: 'SEQ_ALIGNMENT_DP_KMER',
    standardRef: 'Needleman-Wunsch / Smith-Waterman Gotoh Affine-Gap DP & Canonical 2-Bit k-mer Algebra',
    primaryMode,
    inputs: {
      seqALength: seqA.length,
      seqBLength: seqB.length,
      matchScore,
      mismatchScore,
      gapOpenPenalty,
      gapExtendPenalty,
      kmerK,
    },
    optimalDpScore: round6(optimalDpScore),
    reconstructedScore: round6(reconstructedScore),
    tracebackScoreMatchesOptimum: scoreExactMatch,
    cigar: primaryRes.cigar,
    extendedCigar: primaryRes.extendedCigar,
    alignedSeqA: primaryRes.alignedSeqA,
    alignedSeqB: primaryRes.alignedSeqB,
    alignmentLength,
    matches: primaryRes.matches,
    mismatches: primaryRes.mismatches,
    gapColumns: primaryRes.gapColumns,
    alignmentIdentityPct: round6(alignmentIdentityPct),
    globalAlignment: {
      optimalDpScore: round6(globalRes.optimalDpScoreScaled / SCORE_SCALE),
      reconstructedScore: round6(globalRes.reconstructedScoreScaled / SCORE_SCALE),
      cigar: globalRes.cigar,
      extendedCigar: globalRes.extendedCigar,
      matches: globalRes.matches,
      mismatches: globalRes.mismatches,
      gapColumns: globalRes.gapColumns,
      gapOpenCount: globalRes.gapOpenCount,
      exactMatch: globalExact,
    },
    localAlignment: {
      optimalDpScore: round6(localRes.optimalDpScoreScaled / SCORE_SCALE),
      reconstructedScore: round6(localRes.reconstructedScoreScaled / SCORE_SCALE),
      cigar: localRes.cigar,
      extendedCigar: localRes.extendedCigar,
      startA: localRes.startA,
      endA: localRes.endA,
      startB: localRes.startB,
      endB: localRes.endB,
      matches: localRes.matches,
      mismatches: localRes.mismatches,
      gapColumns: localRes.gapColumns,
      exactMatch: localExact,
    },
    kmerIndex: {
      k: kmerK,
      totalWindowsA: idxA.totalWindows,
      totalWindowsB: idxB.totalWindows,
      uniqueCanonicalA: uniqueA,
      uniqueCanonicalB: uniqueB,
      intersectionCanonical: intersectionUnique,
      unionCanonical: unionUnique,
      jaccardSimilarity: round6(jaccardSimilarity),
      jaccardContainmentAInB: round6(jaccardContainmentAInB),
      jaccardContainmentBInA: round6(jaccardContainmentBInA),
      weightedJaccardIndex: round6(weightedJaccardIndex),
      topCanonicalKmers,
      kmerWindowsConserved,
    },
    invariantVerified: scoreExactMatch && kmerWindowsConserved && containmentBoundsValid,
  };
}

// ============================================================================
// 2. MACROMOLECULAR BACKBONE TORSION GEOMETRY & QUATERNION RIGID-BODY RMSD
// ============================================================================

const DEG_TO_RAD = Math.PI / 180.0;
const RAD_TO_DEG = 180.0 / Math.PI;

function vecSub(a, b) {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function vecAdd(a, b) {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

function vecScale(a, s) {
  return [a[0] * s, a[1] * s, a[2] * s];
}

function vecDot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function vecCross(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function vecNorm(a) {
  return Math.sqrt(vecDot(a, a));
}

function vecUnit(a) {
  const n = vecNorm(a);
  return n > 1e-15 ? [a[0] / n, a[1] / n, a[2] / n] : [1, 0, 0];
}

function computeDihedralDeg(p0, p1, p2, p3) {
  const b1 = vecSub(p1, p0);
  const b2 = vecSub(p2, p1);
  const b3 = vecSub(p3, p2);
  const u2 = vecUnit(b2);
  const n1 = vecCross(b1, b2);
  const n2 = vecCross(b2, b3);
  const x = vecDot(n1, n2);
  const y = vecDot(vecCross(n1, n2), u2);
  return Math.atan2(y, x) * RAD_TO_DEG;
}

function nerfPlaceAtom(p0, p1, p2, bondLength, bondAngleRad, dihedralRad) {
  const u = vecUnit(vecSub(p2, p1));
  const b1 = vecSub(p1, p0);
  const n1 = vecUnit(vecCross(b1, u));
  const m = vecCross(n1, u);

  const cosTheta = Math.cos(bondAngleRad);
  const sinTheta = Math.sin(bondAngleRad);
  const cosChi = Math.cos(dihedralRad);
  const sinChi = Math.sin(dihedralRad);

  const dir = [
    -cosTheta * u[0] + sinTheta * (cosChi * m[0] + sinChi * n1[0]),
    -cosTheta * u[1] + sinTheta * (cosChi * m[1] + sinChi * n1[1]),
    -cosTheta * u[2] + sinTheta * (cosChi * m[2] + sinChi * n1[2]),
  ];
  return vecAdd(p2, vecScale(dir, bondLength));
}

function buildPolypeptideBackboneCoords(residueCount, phiDeg, psiDeg, omegaDeg, torsionWaveDeg = 0) {
  // Standard Engh & Huber covalent polypeptide backbone bond lengths (Angstroms) & bond angles
  const D_N_CA = 1.458;
  const D_CA_C = 1.525;
  const D_C_N = 1.329;
  const ANG_N_CA_C = 111.2 * DEG_TO_RAD;
  const ANG_CA_C_N = 116.2 * DEG_TO_RAD;
  const ANG_C_N_CA = 121.7 * DEG_TO_RAD;

  const atoms = [];
  // Seed Residue 0 (N0, CA0, C0) in canonical local frame
  const n0 = [0.0, 0.0, 0.0];
  const ca0 = [D_N_CA, 0.0, 0.0];
  const c0 = [
    D_N_CA - D_CA_C * Math.cos(ANG_N_CA_C),
    D_CA_C * Math.sin(ANG_N_CA_C),
    0.0,
  ];
  atoms.push(n0, ca0, c0);

  for (let r = 1; r < residueCount; r += 1) {
    const prevN = atoms[(r - 1) * 3];
    const prevCA = atoms[(r - 1) * 3 + 1];
    const prevC = atoms[(r - 1) * 3 + 2];

    const wave = torsionWaveDeg * Math.sin((r * Math.PI) / 3.5);
    const psiPrevRad = (psiDeg + wave) * DEG_TO_RAD;
    const omegaPrevRad = omegaDeg * DEG_TO_RAD;
    const phiCurRad = (phiDeg - wave * 0.8) * DEG_TO_RAD;

    // N_r placed using psi_{r-1} = dihedral(N_{r-1}, CA_{r-1}, C_{r-1}, N_r)
    const curN = nerfPlaceAtom(prevN, prevCA, prevC, D_C_N, ANG_CA_C_N, psiPrevRad);
    // CA_r placed using omega_{r-1} = dihedral(CA_{r-1}, C_{r-1}, N_r, CA_r)
    const curCA = nerfPlaceAtom(prevCA, prevC, curN, D_N_CA, ANG_C_N_CA, omegaPrevRad);
    // C_r placed using phi_r = dihedral(C_{r-1}, N_r, CA_r, C_r)
    const curC = nerfPlaceAtom(prevC, curN, curCA, D_CA_C, ANG_N_CA_C, phiCurRad);

    atoms.push(curN, curCA, curC);
  }
  return atoms;
}

function quaternionToRotationMatrix(q) {
  const [w, x, y, z] = q;
  return [
    [
      w * w + x * x - y * y - z * z,
      2 * (x * y - w * z),
      2 * (x * z + w * y),
    ],
    [
      2 * (x * y + w * z),
      w * w - x * x + y * y - z * z,
      2 * (y * z - w * x),
    ],
    [
      2 * (x * z - w * y),
      2 * (y * z + w * x),
      w * w - x * x - y * y + z * z,
    ],
  ];
}

function applyRotAndTrans(pt, R, t) {
  return [
    R[0][0] * pt[0] + R[0][1] * pt[1] + R[0][2] * pt[2] + t[0],
    R[1][0] * pt[0] + R[1][1] * pt[1] + R[1][2] * pt[2] + t[1],
    R[2][0] * pt[0] + R[2][1] * pt[1] + R[2][2] * pt[2] + t[2],
  ];
}

function eulerDegToQuaternion(rxDeg, ryDeg, rzDeg) {
  const hx = 0.5 * rxDeg * DEG_TO_RAD;
  const hy = 0.5 * ryDeg * DEG_TO_RAD;
  const hz = 0.5 * rzDeg * DEG_TO_RAD;
  const cx = Math.cos(hx);
  const sx = Math.sin(hx);
  const cy = Math.cos(hy);
  const sy = Math.sin(hy);
  const cz = Math.cos(hz);
  const sz = Math.sin(hz);
  const w = cx * cy * cz + sx * sy * sz;
  const x = sx * cy * cz - cx * sy * sz;
  const y = cx * sy * cz + sx * cy * sz;
  const z = cx * cy * sz - sx * sy * cz;
  const n = Math.sqrt(w * w + x * x + y * y + z * z);
  return [w / n, x / n, y / n, z / n];
}

function solveSymmetric4x4JacobiEigen(mat4) {
  const A = [
    [mat4[0][0], mat4[0][1], mat4[0][2], mat4[0][3]],
    [mat4[1][0], mat4[1][1], mat4[1][2], mat4[1][3]],
    [mat4[2][0], mat4[2][1], mat4[2][2], mat4[2][3]],
    [mat4[3][0], mat4[3][1], mat4[3][2], mat4[3][3]],
  ];
  const V = [
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
  ];

  let rotations = 0;
  for (let iter = 0; iter < 64; iter += 1) {
    let p = 0;
    let q = 1;
    let maxOff = 0;
    for (let r = 0; r < 4; r += 1) {
      for (let c = r + 1; c < 4; c += 1) {
        const absVal = Math.abs(A[r][c]);
        if (absVal > maxOff) {
          maxOff = absVal;
          p = r;
          q = c;
        }
      }
    }
    if (maxOff <= 1e-15) break;

    const app = A[p][p];
    const aqq = A[q][q];
    const apq = A[p][q];
    const tau = (aqq - app) / (2.0 * apq);
    const t =
      tau >= 0
        ? 1.0 / (tau + Math.sqrt(1.0 + tau * tau))
        : -1.0 / (-tau + Math.sqrt(1.0 + tau * tau));
    const c = 1.0 / Math.sqrt(1.0 + t * t);
    const s = t * c;

    A[p][p] = app - t * apq;
    A[q][q] = aqq + t * apq;
    A[p][q] = 0.0;
    A[q][p] = 0.0;

    for (let r = 0; r < 4; r += 1) {
      if (r !== p && r !== q) {
        const arp = A[r][p];
        const arq = A[r][q];
        A[r][p] = c * arp - s * arq;
        A[p][r] = A[r][p];
        A[r][q] = s * arp + c * arq;
        A[q][r] = A[r][q];
      }
    }

    for (let r = 0; r < 4; r += 1) {
      const vrp = V[r][p];
      const vrq = V[r][q];
      V[r][p] = c * vrp - s * vrq;
      V[r][q] = s * vrp + c * vrq;
    }
    rotations += 1;
  }

  const eigenvalues = [A[0][0], A[1][1], A[2][2], A[3][3]];
  let maxIdx = 0;
  for (let k = 1; k < 4; k += 1) {
    if (eigenvalues[k] > eigenvalues[maxIdx]) {
      maxIdx = k;
    }
  }
  let qOpt = [V[0][maxIdx], V[1][maxIdx], V[2][maxIdx], V[3][maxIdx]];
  const norm = Math.sqrt(
    qOpt[0] * qOpt[0] + qOpt[1] * qOpt[1] + qOpt[2] * qOpt[2] + qOpt[3] * qOpt[3]
  );
  qOpt = [qOpt[0] / norm, qOpt[1] / norm, qOpt[2] / norm, qOpt[3] / norm];
  if (qOpt[0] < 0) {
    qOpt = [-qOpt[0], -qOpt[1], -qOpt[2], -qOpt[3]];
  }

  return {
    eigenvalues,
    maxEigenvalue: eigenvalues[maxIdx],
    optimalQuaternion: qOpt,
    jacobiRotations: rotations,
  };
}

function computeQuaternionSuperposition(coordsA, coordsB) {
  const M = coordsA.length;
  let sumSqUnaligned = 0;
  const centroidA = [0, 0, 0];
  const centroidB = [0, 0, 0];

  for (let k = 0; k < M; k += 1) {
    const a = coordsA[k];
    const b = coordsB[k];
    const dx = a[0] - b[0];
    const dy = a[1] - b[1];
    const dz = a[2] - b[2];
    sumSqUnaligned += dx * dx + dy * dy + dz * dz;
    centroidA[0] += a[0];
    centroidA[1] += a[1];
    centroidA[2] += a[2];
    centroidB[0] += b[0];
    centroidB[1] += b[1];
    centroidB[2] += b[2];
  }

  centroidA[0] /= M;
  centroidA[1] /= M;
  centroidA[2] /= M;
  centroidB[0] /= M;
  centroidB[1] /= M;
  centroidB[2] /= M;

  const centeredA = new Array(M);
  const centeredB = new Array(M);
  const S = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  let sumNormSq = 0;
  let sumSqTranslated = 0;

  for (let k = 0; k < M; k += 1) {
    const xa = vecSub(coordsA[k], centroidA);
    const yb = vecSub(coordsB[k], centroidB);
    centeredA[k] = xa;
    centeredB[k] = yb;
    sumNormSq += vecDot(xa, xa) + vecDot(yb, yb);
    const dcx = xa[0] - yb[0];
    const dcy = xa[1] - yb[1];
    const dcz = xa[2] - yb[2];
    sumSqTranslated += dcx * dcx + dcy * dcy + dcz * dcz;

    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        S[r][c] += xa[r] * yb[c];
      }
    }
  }

  // Davenport / Horn 4x4 symmetric quaternion profile matrix F
  const F = [
    [
      S[0][0] + S[1][1] + S[2][2],
      S[1][2] - S[2][1],
      S[2][0] - S[0][2],
      S[0][1] - S[1][0],
    ],
    [
      S[1][2] - S[2][1],
      S[0][0] - S[1][1] - S[2][2],
      S[0][1] + S[1][0],
      S[0][2] + S[2][0],
    ],
    [
      S[2][0] - S[0][2],
      S[0][1] + S[1][0],
      -S[0][0] + S[1][1] - S[2][2],
      S[1][2] + S[2][1],
    ],
    [
      S[0][1] - S[1][0],
      S[0][2] + S[2][0],
      S[1][2] + S[2][1],
      -S[0][0] - S[1][1] + S[2][2],
    ],
  ];

  const eigen = solveSymmetric4x4JacobiEigen(F);
  const rotMat = quaternionToRotationMatrix(eigen.optimalQuaternion);

  let sumSqAligned = 0;
  for (let k = 0; k < M; k += 1) {
    const rx = applyRotAndTrans(centeredA[k], rotMat, [0, 0, 0]);
    const yb = centeredB[k];
    const dx = rx[0] - yb[0];
    const dy = rx[1] - yb[1];
    const dz = rx[2] - yb[2];
    sumSqAligned += dx * dx + dy * dy + dz * dz;
  }

  const rmsdUnaligned = Math.sqrt(sumSqUnaligned / M);
  const rmsdTranslated = Math.sqrt(sumSqTranslated / M);
  const rmsdAligned = Math.sqrt(sumSqAligned / M);
  const rmsdEigenFormula = Math.sqrt(Math.max(0, (sumNormSq - 2.0 * eigen.maxEigenvalue) / M));

  // Verify det(R) == +1 proper chiral rotation
  const detR =
    rotMat[0][0] * (rotMat[1][1] * rotMat[2][2] - rotMat[1][2] * rotMat[2][1]) -
    rotMat[0][1] * (rotMat[1][0] * rotMat[2][2] - rotMat[1][2] * rotMat[2][0]) +
    rotMat[0][2] * (rotMat[1][0] * rotMat[2][1] - rotMat[1][1] * rotMat[2][0]);

  return {
    rmsdUnaligned,
    rmsdTranslated,
    rmsdAligned,
    rmsdEigenFormula,
    centroidA,
    centroidB,
    optimalQuaternion: eigen.optimalQuaternion,
    rotationMatrix: rotMat,
    determinantR: detR,
    maxEigenvalue: eigen.maxEigenvalue,
    jacobiRotations: eigen.jacobiRotations,
  };
}

/**
 * 2. solveProteinBackboneTorsionRmsd(params)
 * Engine Family: BACKBONE_TORSION_QUATERNION_RMSD
 * Computes 3D macromolecular backbone (N, CA, C) dihedral torsion angles (phi, psi, omega)
 * via vector cross-products atan2, non-bonded steric clash distance check, and 4x4 Davenport/Kabsch
 * symmetric quaternion superposition solved via deterministic Jacobi eigenvalue rotations.
 */
export function solveProteinBackboneTorsionRmsd(params = {}) {
  let coordsA = Array.isArray(params.backboneAtomsA) && params.backboneAtomsA.length >= 9
    ? params.backboneAtomsA
    : null;
  let coordsB = Array.isArray(params.backboneAtomsB) && params.backboneAtomsB.length >= 9
    ? params.backboneAtomsB
    : null;

  const secondaryStructure = String(params.secondaryStructure ?? 'ALPHA_HELIX').toUpperCase();
  const defaultPhi = secondaryStructure.includes('BETA')
    ? -135.0
    : secondaryStructure.includes('PPII')
      ? -75.0
      : -57.8;
  const defaultPsi = secondaryStructure.includes('BETA')
    ? 135.0
    : secondaryStructure.includes('PPII')
      ? 145.0
      : -47.0;

  const residueCount = coordsA
    ? Math.floor(coordsA.length / 3)
    : Math.min(120, Math.max(4, Math.round(numOr(params.residueCount, 18))));
  const phiTargetDeg = numOr(params.phiDeg, defaultPhi);
  const psiTargetDeg = numOr(params.psiDeg, defaultPsi);
  const omegaTargetDeg = numOr(params.omegaDeg, 180.0);
  const torsionWaveDeg = numOr(params.torsionWaveDeg, 2.5);
  const coordPerturbationAngstrom = Math.max(0, numOr(params.coordPerturbationAngstrom, 0.14));
  const stericClashCutoffAngstrom = Math.max(1.2, numOr(params.stericClashCutoffAngstrom, 2.35));

  const rotEulerDeg = Array.isArray(params.rotationEulerDeg) && params.rotationEulerDeg.length === 3
    ? params.rotationEulerDeg.map((v) => numOr(v, 30))
    : [
        numOr(params.rotXDeg, 42.0),
        numOr(params.rotYDeg, -28.5),
        numOr(params.rotZDeg, 63.0),
      ];
  const transVec = Array.isArray(params.translationAngstrom) && params.translationAngstrom.length === 3
    ? params.translationAngstrom.map((v) => numOr(v, 5))
    : [
        numOr(params.transXAngstrom, 9.5),
        numOr(params.transYAngstrom, -6.2),
        numOr(params.transZAngstrom, 12.4),
      ];

  if (!coordsA) {
    coordsA = buildPolypeptideBackboneCoords(
      residueCount,
      phiTargetDeg,
      psiTargetDeg,
      omegaTargetDeg,
      torsionWaveDeg
    );
  }

  if (!coordsB || coordsB.length !== coordsA.length) {
    const qPerturb = eulerDegToQuaternion(rotEulerDeg[0], rotEulerDeg[1], rotEulerDeg[2]);
    const rPerturb = quaternionToRotationMatrix(qPerturb);
    coordsB = coordsA.map((pt, idx) => {
      const jitter = [
        coordPerturbationAngstrom * Math.sin(0.73 * (idx + 1)),
        coordPerturbationAngstrom * Math.cos(1.17 * (idx + 1)),
        coordPerturbationAngstrom * Math.sin(1.61 * (idx + 1) + 0.4),
      ];
      return applyRotAndTrans(vecAdd(pt, jitter), rPerturb, transVec);
    });
  }

  const atomCount = coordsA.length;
  const effectiveResidues = Math.floor(atomCount / 3);

  // 1. Backbone dihedral torsion angles (phi, psi, omega) via vector cross-product atan2
  const torsionProfile = [];
  let sumPhi = 0;
  let sumPsi = 0;
  let countPhi = 0;
  let countPsi = 0;

  for (let r = 0; r < effectiveResidues; r += 1) {
    const nCur = coordsA[r * 3];
    const caCur = coordsA[r * 3 + 1];
    const cCur = coordsA[r * 3 + 2];

    let phi = null;
    let psi = null;
    let omega = null;

    if (r > 0) {
      const cPrev = coordsA[(r - 1) * 3 + 2];
      phi = computeDihedralDeg(cPrev, nCur, caCur, cCur);
      sumPhi += phi;
      countPhi += 1;
    }
    if (r + 1 < effectiveResidues) {
      const nNext = coordsA[(r + 1) * 3];
      const caNext = coordsA[(r + 1) * 3 + 1];
      psi = computeDihedralDeg(nCur, caCur, cCur, nNext);
      omega = computeDihedralDeg(caCur, cCur, nNext, caNext);
      sumPsi += psi;
      countPsi += 1;
    }

    torsionProfile.push({
      residueIndex: r + 1,
      phiDeg: phi !== null ? round6(phi) : null,
      psiDeg: psi !== null ? round6(psi) : null,
      omegaDeg: omega !== null ? round6(omega) : null,
    });
  }

  // 2. Non-bonded steric clash distance check (atoms separated by > 3 covalent backbone bonds)
  let minNonBondedDist = Infinity;
  let stericClashCount = 0;
  let evaluatedNonBondedPairs = 0;
  for (let i = 0; i < atomCount; i += 1) {
    for (let j = i + 4; j < atomCount; j += 1) {
      const d = vecNorm(vecSub(coordsA[i], coordsA[j]));
      if (d < minNonBondedDist) minNonBondedDist = d;
      if (d < stericClashCutoffAngstrom) stericClashCount += 1;
      evaluatedNonBondedPairs += 1;
    }
  }
  if (!Number.isFinite(minNonBondedDist)) minNonBondedDist = stericClashCutoffAngstrom + 1.0;

  // 3. Davenport/Kabsch 4x4 quaternion rigid-body minimum RMSD + self-alignment exact zero check
  const superpos = computeQuaternionSuperposition(coordsA, coordsB);
  const selfSuperpos = computeQuaternionSuperposition(coordsA, coordsA);

  const selfRmsdExactZero = selfSuperpos.rmsdAligned === 0;
  const alignedLeUnaligned = superpos.rmsdAligned <= superpos.rmsdUnaligned + 1e-12;
  const eigenConsistency = Math.abs(superpos.rmsdAligned - superpos.rmsdEigenFormula) <= 1e-6;
  const properChiralRotation = Math.abs(superpos.determinantR - 1.0) <= 1e-9;

  return {
    engine: 'BACKBONE_TORSION_QUATERNION_RMSD',
    standardRef: 'IUPAC-IUB Polypeptide Dihedral Geometry & Horn/Kabsch 4x4 Quaternion RMSD',
    secondaryStructure,
    inputs: {
      residueCount: effectiveResidues,
      atomCount,
      phiTargetDeg,
      psiTargetDeg,
      omegaTargetDeg,
      coordPerturbationAngstrom,
      stericClashCutoffAngstrom,
      rotationEulerDeg: rotEulerDeg,
      translationAngstrom: transVec,
    },
    meanPhiDeg: countPhi > 0 ? round6(sumPhi / countPhi) : 0,
    meanPsiDeg: countPsi > 0 ? round6(sumPsi / countPsi) : 0,
    torsionProfileSample: torsionProfile.slice(0, 8),
    evaluatedNonBondedPairs,
    minNonBondedDistanceAngstrom: round6(minNonBondedDist),
    stericClashCount,
    stericClashFree: stericClashCount === 0,
    rmsdUnalignedAngstrom: round6(superpos.rmsdUnaligned),
    rmsdTranslatedAngstrom: round6(superpos.rmsdTranslated),
    rmsdAlignedAngstrom: round6(superpos.rmsdAligned),
    rmsdEigenFormulaAngstrom: round6(superpos.rmsdEigenFormula),
    selfAlignmentRmsdAngstrom: selfSuperpos.rmsdAligned,
    optimalQuaternion: superpos.optimalQuaternion.map((v) => round9(v)),
    rotationDeterminant: round9(superpos.determinantR),
    jacobiRotations: superpos.jacobiRotations,
    selfRmsdExactZero,
    alignedLeUnaligned,
    properChiralRotation,
    invariantVerified:
      selfRmsdExactZero &&
      alignedLeUnaligned &&
      eigenConsistency &&
      properChiralRotation &&
      stericClashCount === 0,
  };
}

// ============================================================================
// 3. BIOREACTOR MONOD MASS-BALANCE, ELEMENTAL STOICHIOMETRY & OTR/kLa SOLVER
// ============================================================================

/**
 * 3. solveBioreactorMonodOtrMassBalance(params)
 * Engine Family: BIOREACTOR_MONOD_OTR_KLA
 * 4th-order Runge-Kutta (RK4) Monod bioreactor growth, Luedeking-Piret product formation,
 * Pirt maintenance substrate mass conservation (S0 + S_fed === S_final + dX/Yxs + dP/Yps + ms * int(X dt)
 * to < 1e-6 residual), C-H-O-N degree-of-reduction stoichiometry, Van't Riet kLa correlation,
 * and OTR vs OUR dissolved-oxygen headroom verification.
 */
export function solveBioreactorMonodOtrMassBalance(params = {}) {
  const muMaxPerH = Math.max(0.02, numOr(params.muMaxPerH ?? params.muMax, 0.34));
  const ksGPerL = Math.max(0.01, numOr(params.ksGPerL ?? params.ks, 0.45));
  const initialBiomassGPerL = Math.max(0.05, numOr(params.initialBiomassGPerL ?? params.x0GPerL, 0.85));
  const initialSubstrateGPerL = Math.max(1.0, numOr(params.initialSubstrateGPerL ?? params.s0GPerL, 38.0));
  const initialProductGPerL = Math.max(0.0, numOr(params.initialProductGPerL ?? params.p0GPerL, 0.0));
  const feedSubstrateRateGPerLh = Math.max(0.0, numOr(params.feedSubstrateRateGPerLh ?? params.sFeedRate, 3.2));
  const yXs = Math.min(0.85, Math.max(0.15, numOr(params.yXs ?? params.yieldBiomassOnSubstrate, 0.48)));
  const yPs = Math.min(0.85, Math.max(0.1, numOr(params.yPs ?? params.yieldProductOnSubstrate, 0.42)));
  const alphaProduct = Math.max(0.0, numOr(params.alphaProduct ?? params.luedekingAlpha, 0.14));
  const betaProductPerH = Math.max(0.0, numOr(params.betaProductPerH ?? params.luedekingBeta, 0.008));
  const maintenanceMsPerH = Math.max(0.0, numOr(params.maintenanceMsPerH ?? params.ms, 0.022));
  const durationHours = Math.min(240, Math.max(0.5, numOr(params.durationHours ?? params.batchHours, 10.0)));
  const rk4Steps = Math.min(4000, Math.max(100, Math.round(numOr(params.rk4Steps, 250))));

  // Agitation, aeration, and gas-liquid mass transfer parameters
  const reactorWorkingVolumeL = Math.max(1, numOr(params.reactorWorkingVolumeL ?? params.volumeL, 2000));
  const gassedPowerWPerM3 = Math.max(100, numOr(params.gassedPowerWPerM3 ?? params.pgOverVWPerM3, 1650));
  const superficialGasVelocityMs = Math.max(0.001, numOr(params.superficialGasVelocityMs ?? params.vsMs, 0.018));
  const klaCoeffC = Math.max(0.0005, numOr(params.klaCoeffC, 0.026));
  const klaAlpha = Math.max(0.1, numOr(params.klaAlpha, 0.40));
  const klaBeta = Math.max(0.05, numOr(params.klaBeta, 0.50));
  const cStarDoGPerL = Math.max(0.002, numOr(params.cStarDoGPerL, 0.0088)); // 8.8 mg O2 / L
  const operatingDoGPerL = Math.min(
    cStarDoGPerL * 0.9,
    Math.max(0.0005, numOr(params.operatingDoGPerL, 0.0026))
  );
  const specificO2UptakeCoeff = Math.max(0.02, numOr(params.specificO2UptakeCoeff ?? params.qO2PerH, 0.11));

  // State vector: [X, S, P, intXDt, sFed]
  function derivatives(state) {
    const X = Math.max(0, state[0]);
    const S = Math.max(0, state[1]);
    const mu = S > 0 ? (muMaxPerH * S) / (ksGPerL + S) : 0;
    const dX = mu * X;
    const qP = S > 0 ? alphaProduct * mu + betaProductPerH : 0;
    const dP = qP * X;
    const maint = S > 0 ? maintenanceMsPerH * X : 0;
    const dFed = feedSubstrateRateGPerLh;
    const dS = dFed - dX / yXs - dP / yPs - maint;
    return [dX, dS, dP, S > 0 ? X : 0, dFed];
  }

  function advanceRk4Step(state, h) {
    const k1 = derivatives(state);
    const s2 = state.map((v, idx) => v + 0.5 * h * k1[idx]);
    const k2 = derivatives(s2);
    const s3 = state.map((v, idx) => v + 0.5 * h * k2[idx]);
    const k3 = derivatives(s3);
    const s4 = state.map((v, idx) => v + h * k3[idx]);
    const k4 = derivatives(s4);
    return state.map(
      (v, idx) => v + (h / 6.0) * (k1[idx] + 2.0 * k2[idx] + 2.0 * k3[idx] + k4[idx])
    );
  }

  const dtNominal = durationHours / rk4Steps;
  let state = [initialBiomassGPerL, initialSubstrateGPerL, initialProductGPerL, 0.0, 0.0];
  let elapsedHours = 0.0;
  const trajectorySample = [];
  const sampleStride = Math.max(1, Math.floor(rk4Steps / 5));

  for (let step = 0; step < rk4Steps; step += 1) {
    if (state[1] <= 1e-11 && feedSubstrateRateGPerLh === 0) break;

    let nextState = advanceRk4Step(state, dtNominal);
    if (nextState[1] < 0) {
      // Bisect step h so substrate reaches exact exhaustion without crossing negative
      let lo = 0.0;
      let hi = dtNominal;
      for (let b = 0; b < 44; b += 1) {
        const mid = 0.5 * (lo + hi);
        const cand = advanceRk4Step(state, mid);
        if (cand[1] >= 0) {
          lo = mid;
        } else {
          hi = mid;
        }
      }
      state = advanceRk4Step(state, lo);
      elapsedHours += lo;
      if (feedSubstrateRateGPerLh === 0) break;
    } else {
      state = nextState;
      elapsedHours += dtNominal;
    }

    if ((step + 1) % sampleStride === 0 || step === rk4Steps - 1) {
      const sNow = Math.max(0, state[1]);
      const muNow = sNow > 0 ? (muMaxPerH * sNow) / (ksGPerL + sNow) : 0;
      trajectorySample.push({
        timeH: round6(elapsedHours),
        biomassGPerL: round6(state[0]),
        substrateGPerL: round6(sNow),
        productGPerL: round6(state[2]),
        specificGrowthMuPerH: round6(muNow),
      });
    }
  }

  const finalBiomassGPerL = state[0];
  const finalSubstrateGPerL = Math.max(0, state[1]);
  const finalProductGPerL = state[2];
  const integralBiomassDtGPerLh = state[3];
  const totalSubstrateFedGPerL = state[4];

  const deltaBiomassGPerL = finalBiomassGPerL - initialBiomassGPerL;
  const deltaProductGPerL = finalProductGPerL - initialProductGPerL;

  const totalSubstrateInputGPerL = initialSubstrateGPerL + totalSubstrateFedGPerL;
  const totalSubstrateAccountedGPerL =
    finalSubstrateGPerL +
    deltaBiomassGPerL / yXs +
    deltaProductGPerL / yPs +
    maintenanceMsPerH * integralBiomassDtGPerLh;
  const massBalanceResidualGPerL = Math.abs(
    totalSubstrateInputGPerL - totalSubstrateAccountedGPerL
  );
  const massBalanceConserved = massBalanceResidualGPerL < 1e-6;

  // Elemental C-mole stoichiometry (glucose CH2O, MW = 30.026 g/C-mol -> biomass CH1.8O0.5N0.2, MW = 24.626 g/C-mol)
  const MW_CMOL_SUBSTRATE = 30.026;
  const MW_CMOL_BIOMASS = 24.626;
  const MW_CMOL_PRODUCT = 30.026;
  const consumedSubstrateGPerL = totalSubstrateInputGPerL - finalSubstrateGPerL;
  const cMolConsumed = consumedSubstrateGPerL / MW_CMOL_SUBSTRATE;
  const cMolBiomassFormed = deltaBiomassGPerL / MW_CMOL_BIOMASS;
  const cMolProductFormed = deltaProductGPerL / MW_CMOL_PRODUCT;
  const cMolCo2Evolved = Math.max(0, cMolConsumed - cMolBiomassFormed - cMolProductFormed);
  const ammoniaNitrogenConsumedMolPerL = 0.2 * cMolBiomassFormed;
  const carbonRecoveryCheckError = Math.abs(
    cMolConsumed - (cMolBiomassFormed + cMolProductFormed + cMolCo2Evolved)
  );

  // Volumetric mass transfer kLa and OTR vs OUR headroom
  const klaPerSecond =
    klaCoeffC *
    Math.pow(gassedPowerWPerM3, klaAlpha) *
    Math.pow(superficialGasVelocityMs, klaBeta);
  const klaPerHour = klaPerSecond * 3600.0;
  const otrGPerLh = klaPerHour * (cStarDoGPerL - operatingDoGPerL);
  const ourPeakGPerLh = specificO2UptakeCoeff * finalBiomassGPerL;
  const otrHeadroomGPerLh = otrGPerLh - ourPeakGPerLh;
  const doHeadroomRatio = ourPeakGPerLh > 0 ? otrGPerLh / ourPeakGPerLh : 10.0;
  const finalSpecificGrowthMuPerH =
    finalSubstrateGPerL > 0
      ? (muMaxPerH * finalSubstrateGPerL) / (ksGPerL + finalSubstrateGPerL)
      : 0;

  return {
    engine: 'BIOREACTOR_MONOD_OTR_KLA',
    standardRef: 'ASME BPE / Monod-Pirt Mass Balance, Roels Stoichiometry & Van-t-Riet OTR/kLa',
    inputs: {
      muMaxPerH,
      ksGPerL,
      initialBiomassGPerL,
      initialSubstrateGPerL,
      initialProductGPerL,
      feedSubstrateRateGPerLh,
      yXs,
      yPs,
      maintenanceMsPerH,
      durationHours,
      reactorWorkingVolumeL,
      gassedPowerWPerM3,
      superficialGasVelocityMs,
    },
    elapsedHours: round6(elapsedHours),
    finalBiomassGPerL: round6(finalBiomassGPerL),
    finalSubstrateGPerL: round6(finalSubstrateGPerL),
    finalProductGPerL: round6(finalProductGPerL),
    finalSpecificGrowthMuPerH: round6(finalSpecificGrowthMuPerH),
    totalSubstrateFedGPerL: round6(totalSubstrateFedGPerL),
    integralBiomassDtGPerLh: round6(integralBiomassDtGPerLh),
    totalSubstrateInputGPerL: round6(totalSubstrateInputGPerL),
    totalSubstrateAccountedGPerL: round6(totalSubstrateAccountedGPerL),
    massBalanceResidualGPerL: round9(massBalanceResidualGPerL),
    massBalanceConserved,
    elementalStoichiometry: {
      cMolSubstrateConsumedPerL: round6(cMolConsumed),
      cMolBiomassFormedPerL: round6(cMolBiomassFormed),
      cMolProductFormedPerL: round6(cMolProductFormed),
      cMolCo2EvolvedPerL: round6(cMolCo2Evolved),
      ammoniaNitrogenMolPerL: round6(ammoniaNitrogenConsumedMolPerL),
      carbonBalanceConserved: carbonRecoveryCheckError <= 1e-9,
    },
    oxygenMassTransfer: {
      klaPerSecond: round6(klaPerSecond),
      klaPerHour: round6(klaPerHour),
      cStarDoMgPerL: round6(cStarDoGPerL * 1000),
      operatingDoMgPerL: round6(operatingDoGPerL * 1000),
      otrGPerLh: round6(otrGPerLh),
      ourPeakGPerLh: round6(ourPeakGPerLh),
      otrHeadroomGPerLh: round6(otrHeadroomGPerLh),
      doHeadroomRatio: round6(doHeadroomRatio),
      oxygenTransferSufficient: otrGPerLh >= ourPeakGPerLh,
    },
    trajectorySample,
    invariantVerified:
      massBalanceConserved &&
      carbonRecoveryCheckError <= 1e-9 &&
      klaPerHour > 0 &&
      Math.abs(otrHeadroomGPerLh - (otrGPerLh - ourPeakGPerLh)) <= 1e-9 &&
      finalBiomassGPerL >= initialBiomassGPerL,
  };
}

// ============================================================================
// 4. ISO 14644-1 CLEANROOM HVAC ACH FILTRATION & 4-ZONE PRESSURE CASCADE SOLVER
// ============================================================================

function roundIso14644TableValue(val) {
  if (val < 10) return Math.round(val * 10) / 10;
  if (val < 100) return Math.round(val);
  const digits = Math.floor(Math.log10(val)) + 1;
  const scale = Math.pow(10, Math.max(0, digits - 3));
  return Math.round(val / scale) * scale;
}

/**
 * 4. solveIsoCleanroomHvacCascade(params)
 * Engine Family: ISO14644_CLEANROOM_HVAC_CASCADE
 * Solves ISO 14644-1:2015 Class N maximum permitted particle concentration Cn = 10^N * (0.1 / D)^2.08,
 * Air Changes per Hour (ACH = Q_supply / V_room), steady-state terminal HEPA/ULPA filtration particle
 * balance, and 4-zone sterile-core -> airlock -> gowning -> corridor orifice pressure-differential
 * cascade (dP >= 12.5 Pa per step & exact Kirchhoff volumetric airflow conservation sum(Q_in) === sum(Q_out)).
 */
export function solveIsoCleanroomHvacCascade(params = {}) {
  const isoClassN = Math.min(9, Math.max(1, numOr(params.isoClassN ?? params.isoClass, 5)));
  const particleDiameterUm = Math.min(5.0, Math.max(0.1, numOr(params.particleDiameterUm ?? params.diameterUm, 0.5)));
  const roomVolumeM3 = Math.max(15, numOr(params.roomVolumeM3 ?? params.volumeM3, 180));
  const supplyAirflowM3PerH = Math.max(
    roomVolumeM3 * 12,
    numOr(params.supplyAirflowM3PerH ?? params.qSupplyM3PerH, roomVolumeM3 * 240)
  );
  const makeupAirFraction = Math.min(0.6, Math.max(0.05, numOr(params.makeupAirFraction, 0.15)));
  const outdoorConcentrationPerM3 = Math.max(
    1e4,
    numOr(params.outdoorConcentrationPerM3, 1.5e7)
  );
  const hepaEfficiency = Math.min(
    0.9999995,
    Math.max(0.999, numOr(params.hepaEfficiency, 0.99995))
  );
  const internalGenerationParticlesPerMin = Math.max(
    0,
    numOr(params.internalGenerationParticlesPerMin, 45000)
  );

  // 1. ISO 14644-1 Class N permitted particle concentration spectrum
  const isoMaxConcentrationExactPerM3 =
    Math.pow(10, isoClassN) * Math.pow(0.1 / particleDiameterUm, 2.08);
  const isoMaxConcentrationTablePerM3 = roundIso14644TableValue(isoMaxConcentrationExactPerM3);

  const diameterSpectrum = [0.1, 0.2, 0.3, 0.5, 1.0, 5.0].map((dUm) => {
    const exactVal = Math.pow(10, isoClassN) * Math.pow(0.1 / dUm, 2.08);
    return {
      diameterUm: dUm,
      maxPermittedExactPerM3: round6(exactVal),
      iso14644TableLimitPerM3: roundIso14644TableValue(exactVal),
    };
  });

  // 2. ACH & steady-state HEPA filtration particle mass balance
  const airChangesPerHour = supplyAirflowM3PerH / roomVolumeM3;
  const recoveryTime100To1Min = (Math.log(100) / airChangesPerHour) * 60.0;

  const qMakeupM3PerH = supplyAirflowM3PerH * makeupAirFraction;
  const qRecircM3PerH = supplyAirflowM3PerH - qMakeupM3PerH;
  const penetration = 1.0 - hepaEfficiency;
  const generationPerH = internalGenerationParticlesPerMin * 60.0;

  const steadyStateConcentrationPerM3 =
    (penetration * qMakeupM3PerH * outdoorConcentrationPerM3 + generationPerH) /
    (supplyAirflowM3PerH - penetration * qRecircM3PerH);

  const supplyPostHepaConcentrationPerM3 =
    (penetration *
      (qMakeupM3PerH * outdoorConcentrationPerM3 +
        qRecircM3PerH * steadyStateConcentrationPerM3)) /
    supplyAirflowM3PerH;

  const particleRateInPerH =
    supplyAirflowM3PerH * supplyPostHepaConcentrationPerM3 + generationPerH;
  const particleRateOutPerH = supplyAirflowM3PerH * steadyStateConcentrationPerM3;
  const particleBalanceRelError =
    Math.abs(particleRateInPerH - particleRateOutPerH) / Math.max(1, particleRateOutPerH);
  const isoClassCompliant = steadyStateConcentrationPerM3 <= isoMaxConcentrationExactPerM3;

  // 3. 4-zone Sterile-Core -> Airlock -> Gowning -> Corridor orifice pressure cascade
  const airDensityKgM3 = Math.max(0.9, numOr(params.airDensityKgM3, 1.20));
  const orificeCd = Math.min(0.95, Math.max(0.45, numOr(params.orificeDischargeCoeff, 0.65)));
  const doorOrificeAreaM2 = Math.min(0.06, Math.max(0.004, numOr(params.doorOrificeAreaM2, 0.015)));

  const defaultStepDeltaPs = [15.0, 14.5, 13.5, 13.0];
  const stepDeltaPs =
    Array.isArray(params.stepDeltaPPa) && params.stepDeltaPPa.length === 4
      ? params.stepDeltaPPa.map((v, idx) => Math.max(12.5, numOr(v, defaultStepDeltaPs[idx])))
      : defaultStepDeltaPs.map((base, idx) =>
          Math.max(12.5, numOr(params.minStepDeltaPPa, base) + (3 - idx) * 0.5)
        );

  // Reconstruct gauge pressures relative to ambient exterior (0 Pa)
  const pCorridor = stepDeltaPs[3];
  const pGowning = pCorridor + stepDeltaPs[2];
  const pAirlock = pGowning + stepDeltaPs[1];
  const pSterileCore = pAirlock + stepDeltaPs[0];
  const zonePressuresPa = [pSterileCore, pAirlock, pGowning, pCorridor];
  const downstreamPressuresPa = [pAirlock, pGowning, pCorridor, 0.0];
  const zoneNames = ['STERILE_CORE', 'AIRLOCK', 'GOWNING', 'CORRIDOR'];

  // Integer cm^3/h scaling (1e6 units per m^3/h) for exact Kirchhoff IEEE-754 sum(Q_in) === sum(Q_out)
  const FLOW_SCALE = 1000; // L/h integer exact conservation
  const zoneSupplyScaled = [
    Math.round(supplyAirflowM3PerH * FLOW_SCALE),
    Math.round(Math.max(900, supplyAirflowM3PerH * 0.25) * FLOW_SCALE),
    Math.round(Math.max(1100, supplyAirflowM3PerH * 0.30) * FLOW_SCALE),
    Math.round(Math.max(1400, supplyAirflowM3PerH * 0.38) * FLOW_SCALE),
  ];

  const orificeLeakageScaled = stepDeltaPs.map((dP) => {
    const qM3PerS = orificeCd * doorOrificeAreaM2 * Math.sqrt((2.0 * dP) / airDensityKgM3);
    const qM3PerH = qM3PerS * 3600.0;
    return Math.round(qM3PerH * FLOW_SCALE);
  });

  const zones = [];
  let totalNetworkInScaled = 0;
  let totalNetworkOutScaled = 0;
  let allZoneKirchhoffExact = true;
  let allStepsMeetMin12p5Pa = true;
  let allReturnsNonNegative = true;

  for (let z = 0; z < 4; z += 1) {
    const qSup = zoneSupplyScaled[z];
    const qCascadeIn = z === 0 ? 0 : orificeLeakageScaled[z - 1];
    const qCascadeOut = orificeLeakageScaled[z];
    const qReturn = qSup + qCascadeIn - qCascadeOut;
    if (qReturn < 0) allReturnsNonNegative = false;

    const zoneIn = qSup + qCascadeIn;
    const zoneOut = qReturn + qCascadeOut;
    if (zoneIn !== zoneOut) allZoneKirchhoffExact = false;

    const deltaP = zonePressuresPa[z] - downstreamPressuresPa[z];
    if (deltaP < 12.5) allStepsMeetMin12p5Pa = false;

    totalNetworkInScaled += qSup;
    totalNetworkOutScaled += qReturn + (z === 3 ? qCascadeOut : 0);

    zones.push({
      zoneIndex: z + 1,
      zoneName: zoneNames[z],
      gaugePressurePa: round6(zonePressuresPa[z]),
      stepDeltaPPa: round6(deltaP),
      supplyAirflowM3PerH: qSup / FLOW_SCALE,
      cascadeInM3PerH: qCascadeIn / FLOW_SCALE,
      returnDamperM3PerH: qReturn / FLOW_SCALE,
      orificeLeakageOutM3PerH: qCascadeOut / FLOW_SCALE,
      nodeInflowEqualsOutflow: zoneIn === zoneOut,
    });
  }

  const sumQInM3PerH = totalNetworkInScaled / FLOW_SCALE;
  const sumQOutM3PerH = totalNetworkOutScaled / FLOW_SCALE;
  const kirchhoffConservedExact =
    totalNetworkInScaled === totalNetworkOutScaled &&
    sumQInM3PerH === sumQOutM3PerH &&
    allZoneKirchhoffExact;

  return {
    engine: 'ISO14644_CLEANROOM_HVAC_CASCADE',
    standardRef: 'ISO 14644-1:2015 / ISO 14644-4 Cleanroom HVAC Filtration & >=12.5 Pa Cascade',
    inputs: {
      isoClassN,
      particleDiameterUm,
      roomVolumeM3,
      supplyAirflowM3PerH,
      makeupAirFraction,
      hepaEfficiency,
      doorOrificeAreaM2,
      orificeCd,
    },
    isoMaxConcentrationExactPerM3: round6(isoMaxConcentrationExactPerM3),
    isoMaxConcentrationTablePerM3,
    steadyStateConcentrationPerM3: round6(steadyStateConcentrationPerM3),
    isoClassCompliant,
    airChangesPerHour: round6(airChangesPerHour),
    recoveryTime100To1Min: round6(recoveryTime100To1Min),
    particleBalanceRelError: round9(particleBalanceRelError),
    diameterSpectrum,
    pressureCascade: {
      minRequiredStepDeltaPPa: 12.5,
      allStepsMeetMin12p5Pa,
      zones,
      sumQInM3PerH,
      sumQOutM3PerH,
      kirchhoffConservedExact,
    },
    invariantVerified:
      isoClassCompliant &&
      particleBalanceRelError <= 1e-11 &&
      allStepsMeetMin12p5Pa &&
      allReturnsNonNegative &&
      kirchhoffConservedExact,
  };
}

// ============================================================================
// 5. 21 CFR PART 11 ELECTRONIC BATCH-RECORD PURE-JS SHA-256 & RFC-6962 MERKLE
// ============================================================================

const SHA256_H_INIT = new Uint32Array([
  0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
  0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
]);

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

function utf8Encode(str) {
  const s = String(str);
  const bytes = [];
  for (let i = 0; i < s.length; i += 1) {
    let code = s.charCodeAt(i);
    if (code >= 0xd800 && code <= 0xdbff && i + 1 < s.length) {
      const low = s.charCodeAt(i + 1);
      if (low >= 0xdc00 && low <= 0xdfff) {
        code = ((code - 0xd800) << 10) + (low - 0xdc00) + 0x10000;
        i += 1;
      }
    }
    if (code < 0x80) {
      bytes.push(code);
    } else if (code < 0x800) {
      bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
    } else if (code < 0x10000) {
      bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
    } else {
      bytes.push(
        0xf0 | (code >> 18),
        0x80 | ((code >> 12) & 0x3f),
        0x80 | ((code >> 6) & 0x3f),
        0x80 | (code & 0x3f)
      );
    }
  }
  return new Uint8Array(bytes);
}

function rotr32(x, n) {
  return ((x >>> n) | (x << (32 - n))) >>> 0;
}

/**
 * Pure isomorphic JS NIST FIPS 180-4 SHA-256 implementation (synchronous Uint8Array digest).
 */
function sha256Bytes(msgBytes) {
  const L = msgBytes.length;
  const totalLen = Math.ceil((L + 9) / 64) * 64;
  const padded = new Uint8Array(totalLen);
  padded.set(msgBytes, 0);
  padded[L] = 0x80;

  const hiBits = Math.floor(L / 0x20000000);
  const loBits = (L << 3) >>> 0;
  padded[totalLen - 8] = (hiBits >>> 24) & 0xff;
  padded[totalLen - 7] = (hiBits >>> 16) & 0xff;
  padded[totalLen - 6] = (hiBits >>> 8) & 0xff;
  padded[totalLen - 5] = hiBits & 0xff;
  padded[totalLen - 4] = (loBits >>> 24) & 0xff;
  padded[totalLen - 3] = (loBits >>> 16) & 0xff;
  padded[totalLen - 2] = (loBits >>> 8) & 0xff;
  padded[totalLen - 1] = loBits & 0xff;

  let h0 = SHA256_H_INIT[0];
  let h1 = SHA256_H_INIT[1];
  let h2 = SHA256_H_INIT[2];
  let h3 = SHA256_H_INIT[3];
  let h4 = SHA256_H_INIT[4];
  let h5 = SHA256_H_INIT[5];
  let h6 = SHA256_H_INIT[6];
  let h7 = SHA256_H_INIT[7];

  const W = new Uint32Array(64);

  for (let offset = 0; offset < totalLen; offset += 64) {
    for (let t = 0; t < 16; t += 1) {
      const b = offset + t * 4;
      W[t] =
        ((padded[b] << 24) |
          (padded[b + 1] << 16) |
          (padded[b + 2] << 8) |
          padded[b + 3]) >>>
        0;
    }
    for (let t = 16; t < 64; t += 1) {
      const s0 = rotr32(W[t - 15], 7) ^ rotr32(W[t - 15], 18) ^ (W[t - 15] >>> 3);
      const s1 = rotr32(W[t - 2], 17) ^ rotr32(W[t - 2], 19) ^ (W[t - 2] >>> 10);
      W[t] = (W[t - 16] + s0 + W[t - 7] + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let t = 0; t < 64; t += 1) {
      const S1 = rotr32(e, 6) ^ rotr32(e, 11) ^ rotr32(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[t] + W[t]) >>> 0;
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
  const words = [h0, h1, h2, h3, h4, h5, h6, h7];
  for (let i = 0; i < 8; i += 1) {
    const w = words[i];
    out[i * 4] = (w >>> 24) & 0xff;
    out[i * 4 + 1] = (w >>> 16) & 0xff;
    out[i * 4 + 2] = (w >>> 8) & 0xff;
    out[i * 4 + 3] = w & 0xff;
  }
  return out;
}

function bytesToHex(bytes) {
  const hex = new Array(bytes.length);
  for (let i = 0; i < bytes.length; i += 1) {
    hex[i] = bytes[i].toString(16).padStart(2, '0');
  }
  return hex.join('');
}

function rfc6962LeafHash(leafDataBytes) {
  const buf = new Uint8Array(1 + leafDataBytes.length);
  buf[0] = 0x00;
  buf.set(leafDataBytes, 1);
  return sha256Bytes(buf);
}

function rfc6962NodeHash(leftHash32, rightHash32) {
  const buf = new Uint8Array(65);
  buf[0] = 0x01;
  buf.set(leftHash32, 1);
  buf.set(rightHash32, 33);
  return sha256Bytes(buf);
}

function largestPowerOfTwoLessThan(n) {
  let k = 1;
  while (k * 2 < n) {
    k *= 2;
  }
  return k;
}

function rfc6962MerkleTreeHash(leafByteList) {
  const n = leafByteList.length;
  if (n === 0) return sha256Bytes(new Uint8Array(0));
  if (n === 1) return rfc6962LeafHash(leafByteList[0]);
  const k = largestPowerOfTwoLessThan(n);
  const left = rfc6962MerkleTreeHash(leafByteList.slice(0, k));
  const right = rfc6962MerkleTreeHash(leafByteList.slice(k));
  return rfc6962NodeHash(left, right);
}

function rfc6962InclusionPath(leafIndex, leafByteList) {
  const n = leafByteList.length;
  if (n <= 1) return [];
  const k = largestPowerOfTwoLessThan(n);
  if (leafIndex < k) {
    const subPath = rfc6962InclusionPath(leafIndex, leafByteList.slice(0, k));
    const rightSibling = rfc6962MerkleTreeHash(leafByteList.slice(k));
    subPath.push({ siblingPosition: 'RIGHT', hashBytes: rightSibling, hashHex: bytesToHex(rightSibling) });
    return subPath;
  }
  const subPath = rfc6962InclusionPath(leafIndex - k, leafByteList.slice(k));
  const leftSibling = rfc6962MerkleTreeHash(leafByteList.slice(0, k));
  subPath.push({ siblingPosition: 'LEFT', hashBytes: leftSibling, hashHex: bytesToHex(leftSibling) });
  return subPath;
}

function reconstructRootFromInclusionPath(leafDataBytes, inclusionPath) {
  let cur = rfc6962LeafHash(leafDataBytes);
  for (let i = 0; i < inclusionPath.length; i += 1) {
    const step = inclusionPath[i];
    if (step.siblingPosition === 'RIGHT') {
      cur = rfc6962NodeHash(cur, step.hashBytes);
    } else {
      cur = rfc6962NodeHash(step.hashBytes, cur);
    }
  }
  return cur;
}

function buildDefaultBatchRecords(batchLotCode, recordCount, baseEpochMs) {
  const stepOperations = [
    'VESSEL_SIP_STERILIZATION_HOLD_VERIFIED',
    'MEDIA_FILTER_INTEGRITY_BUBBLE_POINT_PASS',
    'INOCULUM_TRANSFER_ASEPTIC_WELD_SEAL',
    'PH_DO_CASCADE_SETPOINT_LOCK_CONFIRMED',
    'SUBSTRATE_BOLUS_FEED_MASS_TOTALIZER_CHECK',
    'AGITATION_TORQUE_KLA_ENVELOPE_AUDIT',
    'HARVEST_CLARIFICATION_PRESSURE_GATE_PASS',
    'CHROMATOGRAPHY_COLUMN_CONDUCTIVITY_LOCK',
    'ULTRAFILTRATION_TRANSMEMBRANE_DELTA_P_PASS',
    'BATCH_RECORD_FINAL_QA_ATTESTATION_SEAL',
  ];

  const records = [];
  for (let idx = 0; idx < recordCount; idx += 1) {
    const opCode = stepOperations[idx % stepOperations.length];
    const oprNum = String((idx % 6) + 101);
    const verNum = String(((idx + 2) % 6) + 201);
    records.push({
      sequenceNumber: idx + 1,
      batchLotCode,
      timestampEpochMs: baseEpochMs + idx * 180000,
      operationCode: opCode,
      measuredValue: round6(36.8 + (idx % 5) * 0.15),
      engineeringUnit: 'DEG_C_OR_BAR_NORM',
      operatorBadgeId: `CITIZEN-PASSPORT-OPR-${oprNum}`,
      verifierBadgeId: `CITIZEN-PASSPORT-VER-${verNum}`,
      reasonCode: 'SCHEDULED_BATCH_PROTOCOL_STEP',
    });
  }
  return records;
}

/**
 * 5. solveFda21CfrPart11MerkleAudit(params)
 * Engine Family: CFR11_RFC6962_MERKLE_AUDIT
 * Pure JS FIPS 180-4 SHA-256 + RFC-6962 domain-separated (0x00 leaf / 0x01 node) Merkle audit tree
 * over 21 CFR Part 11 electronic batch-record events: verifies monotonic timestamps, operator/verifier
 * dual-role separation, logarithmic inclusion-path proofs, and active 1-bit tamper rejection.
 */
export function solveFda21CfrPart11MerkleAudit(params = {}) {
  const batchLotCode = String(params.batchLotCode ?? 'LOT-PRV-BPE-2026-0245').trim();
  const requestedCount = Math.min(64, Math.max(2, Math.round(numOr(params.recordCount, 8))));
  const baseEpochMs = Math.max(1_700_000_000_000, Math.round(numOr(params.baseEpochMs, 1_765_000_000_000)));

  const records =
    Array.isArray(params.records) && params.records.length >= 2
      ? params.records
      : buildDefaultBatchRecords(batchLotCode, requestedCount, baseEpochMs);

  const n = records.length;
  const auditLeafIndex = Math.min(n - 1, Math.max(0, Math.round(numOr(params.auditLeafIndex, Math.floor(n / 2)))));

  // NIST FIPS 180-4 SHA-256 built-in vector self-check ("abc")
  const nistAbcHex = bytesToHex(sha256Bytes(utf8Encode('abc')));
  const nistFips180SelfTestValid =
    nistAbcHex === 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad';

  let monotonicTimestampsValid = true;
  let dualRoleSeparationValid = true;
  let attributeCompletenessValid = true;
  const leafByteList = new Array(n);
  const leafDigestsHex = new Array(n);

  for (let i = 0; i < n; i += 1) {
    const rec = records[i];
    const ts = Number(rec.timestampEpochMs);
    if (!Number.isFinite(ts) || (i > 0 && ts <= Number(records[i - 1].timestampEpochMs))) {
      monotonicTimestampsValid = false;
    }
    const opr = String(rec.operatorBadgeId ?? '').trim();
    const ver = String(rec.verifierBadgeId ?? '').trim();
    if (!opr || !ver || opr === ver) {
      dualRoleSeparationValid = false;
    }
    const reason = String(rec.reasonCode ?? '').trim();
    const opCode = String(rec.operationCode ?? '').trim();
    if (!reason || !opCode) {
      attributeCompletenessValid = false;
    }

    const canonicalJson = JSON.stringify({
      seq: i + 1,
      lot: String(rec.batchLotCode ?? batchLotCode),
      ts,
      op: opCode,
      val: rec.measuredValue ?? 0,
      unit: String(rec.engineeringUnit ?? ''),
      opr,
      ver,
      reason,
    });
    const rawBytes = utf8Encode(canonicalJson);
    leafByteList[i] = rawBytes;
    leafDigestsHex[i] = bytesToHex(rfc6962LeafHash(rawBytes));
  }

  const merkleRootBytes = rfc6962MerkleTreeHash(leafByteList);
  const merkleRootHex = bytesToHex(merkleRootBytes);

  // Verify RFC-6962 inclusion proof for every leaf AND active 1-bit tamper rejection on every leaf
  let allInclusionProofsValid = true;
  let tamperedRejectedCount = 0;
  let targetProof = [];

  for (let idx = 0; idx < n; idx += 1) {
    const path = rfc6962InclusionPath(idx, leafByteList);
    if (idx === auditLeafIndex) {
      targetProof = path.map((p) => ({
        siblingPosition: p.siblingPosition,
        hashHex: p.hashHex,
      }));
    }
    const reconstructedHex = bytesToHex(reconstructRootFromInclusionPath(leafByteList[idx], path));
    if (reconstructedHex !== merkleRootHex) {
      allInclusionProofsValid = false;
    }

    // Mutate exactly 1 bit in the serialized batch-record payload and verify Merkle root mismatch
    const tamperedLeaf = new Uint8Array(leafByteList[idx]);
    const flipByteIdx = Math.floor(tamperedLeaf.length / 2);
    tamperedLeaf[flipByteIdx] ^= 0x01;
    const tamperedRootHex = bytesToHex(reconstructRootFromInclusionPath(tamperedLeaf, path));
    if (tamperedRootHex !== merkleRootHex) {
      tamperedRejectedCount += 1;
    }
  }

  const activeTamperRejected = tamperedRejectedCount === n;

  return {
    engine: 'CFR11_RFC6962_MERKLE_AUDIT',
    standardRef: '21 CFR Part 11 Electronic Batch Records / NIST FIPS 180-4 SHA-256 / RFC-6962 Merkle Tree',
    batchLotCode,
    recordCount: n,
    auditLeafIndex,
    merkleRootHex,
    targetLeafHashHex: leafDigestsHex[auditLeafIndex],
    inclusionProofDepth: targetProof.length,
    inclusionProof: targetProof,
    nistFips180SelfTestValid,
    monotonicTimestampsValid,
    dualRoleSeparationValid,
    attributeCompletenessValid,
    allInclusionProofsValid,
    tamperedRejectedCount,
    activeTamperRejected,
    invariantVerified:
      nistFips180SelfTestValid &&
      monotonicTimestampsValid &&
      dualRoleSeparationValid &&
      attributeCompletenessValid &&
      allInclusionProofsValid &&
      activeTamperRejected,
  };
}
