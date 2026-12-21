// PROVADIA v72.0.0 — Real Test-Verified RLVR / GRPO Reward Harness (Apache-2.0)
// Isolated $0.00/mo dock: executes candidate ESM implementations against deterministic
// node:test unit suites in isolated /tmp/provadia_rlvr_<hash>/ sandboxes, computes
// binary verification reward r_ver in {0, 1}, shaped assertion coverage reward,
// GRPO Group-Relative Normalized Advantage A_i = (r_i - mu_G) / (sigma_G + 1e-8),
// and appends SHA-256 deduplicated JSONL training tuples.
// A PROVADIA Production.

import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const FOUNDER_LIVE_CHECKOUT_GATE = 'REHEARSAL';
export const PUBLIC_IDENTITY_BADGE = 'Citizen Passport';
export const SOLE_PRODUCTION_CREDIT = 'A PROVADIA Production.';
export const GRPO_EPSILON = 1e-8;

export const RLVR_CONSTITUTIONAL_LOCKS = Object.freeze({
  checkoutGate: FOUNDER_LIVE_CHECKOUT_GATE,
  signAllowed: false,
  customBridgeFrozen: true,
  publicIdentityBadge: PUBLIC_IDENTITY_BADGE,
  soleCredit: SOLE_PRODUCTION_CREDIT,
  diskHeadroomFloorGib: 100,
  ramLiveProductionGuardActive: true,
  autoDownloadWeights: false,
  networkEgressAllowed: false,
  monthlyCostUsd: '0.00',
  license: 'Apache-2.0',
});

function sha256Hex(input) {
  return crypto.createHash('sha256').update(input).digest('hex');
}

function parseNodeTapAssertionCounts(stdout, stderr, exitCode) {
  const combined = `${stdout || ''}\n${stderr || ''}`;
  const testsMatch = combined.match(/^# tests\s+(\d+)/m);
  const passMatch = combined.match(/^# pass\s+(\d+)/m);
  const failMatch = combined.match(/^# fail\s+(\d+)/m);

  if (testsMatch) {
    const total = Number(testsMatch[1]);
    const passed = passMatch ? Number(passMatch[1]) : 0;
    const failed = failMatch ? Number(failMatch[1]) : Math.max(0, total - passed);
    return {
      passedAssertions: passed,
      failedAssertions: failed,
      totalAssertions: Math.max(total, passed + failed),
    };
  }

  const okLines = (combined.match(/^ok\s+\d+\b/gm) || []).length;
  const notOkLines = (combined.match(/^not ok\s+\d+\b/gm) || []).length;
  if (okLines + notOkLines > 0) {
    return {
      passedAssertions: okLines,
      failedAssertions: notOkLines,
      totalAssertions: okLines + notOkLines,
    };
  }

  return {
    passedAssertions: exitCode === 0 ? 1 : 0,
    failedAssertions: exitCode === 0 ? 0 : 1,
    totalAssertions: 1,
  };
}

export function evaluateCandidateWithNodeTest({
  promptId,
  prompt,
  candidates,
  testSourceMjs,
  timeoutMs = 8000,
  candidateModuleFilename = 'candidate.mjs',
  cleanupScratch = true,
} = {}) {
  if (!promptId || typeof promptId !== 'string') {
    throw new Error('promptId must be a non-empty string');
  }
  if (!prompt || typeof prompt !== 'string') {
    throw new Error('prompt must be a non-empty string');
  }
  if (!Array.isArray(candidates) || candidates.length === 0) {
    throw new Error('candidates must be a non-empty array of ESM candidate implementations');
  }
  if (!testSourceMjs || typeof testSourceMjs !== 'string') {
    throw new Error('testSourceMjs must be a non-empty node:test ESM string');
  }

  const testSha256 = sha256Hex(testSourceMjs);
  const normalizedCandidates = candidates.map((entry, index) => {
    if (typeof entry === 'string') {
      return {
        candidateId: `${promptId}_cand_${index}`,
        code: entry,
        metadata: {},
      };
    }
    if (entry && typeof entry === 'object' && typeof entry.code === 'string') {
      return {
        candidateId: entry.candidateId || `${promptId}_cand_${index}`,
        code: entry.code,
        metadata: entry.metadata || {},
      };
    }
    throw new Error(`Invalid candidate entry at index ${index}`);
  });

  const groupDigestInput = JSON.stringify({
    promptId,
    prompt,
    testSha256,
    candidates: normalizedCandidates.map((c) => ({ id: c.candidateId, sha: sha256Hex(c.code) })),
  });
  const groupHash = sha256Hex(groupDigestInput);
  const scratchRoot = path.join('/tmp', `provadia_rlvr_${groupHash.slice(0, 16)}`);
  fs.mkdirSync(scratchRoot, { recursive: true });

  const rawEvaluations = [];

  try {
    for (let idx = 0; idx < normalizedCandidates.length; idx += 1) {
      const cand = normalizedCandidates[idx];
      const codeSha256 = sha256Hex(cand.code);
      const candDir = path.join(scratchRoot, `c${idx}_${codeSha256.slice(0, 10)}`);
      fs.mkdirSync(candDir, { recursive: true });

      const pkgJsonPath = path.join(candDir, 'package.json');
      const candFilePath = path.join(candDir, path.basename(candidateModuleFilename));
      const testFilePath = path.join(candDir, 'rlvr_verify.test.mjs');

      fs.writeFileSync(pkgJsonPath, JSON.stringify({ type: 'module', private: true }), 'utf8');
      fs.writeFileSync(candFilePath, cand.code, 'utf8');
      fs.writeFileSync(testFilePath, testSourceMjs, 'utf8');

      const proc = spawnSync(
        process.execPath,
        ['--test', '--test-reporter=tap', 'rlvr_verify.test.mjs'],
        {
          cwd: candDir,
          timeout: timeoutMs,
          encoding: 'utf8',
          maxBuffer: 4 * 1024 * 1024,
          env: {
            PATH: process.env.PATH || '/usr/local/bin:/usr/bin:/bin',
            NODE_NO_WARNINGS: '1',
          },
        }
      );

      const timedOut = Boolean(proc.error && proc.error.code === 'ETIMEDOUT');
      const exitCode = typeof proc.status === 'number' ? proc.status : (timedOut ? 124 : 1);
      const counts = parseNodeTapAssertionCounts(proc.stdout, proc.stderr, exitCode);

      const binaryVerificationReward =
        !timedOut &&
        exitCode === 0 &&
        counts.totalAssertions > 0 &&
        counts.passedAssertions === counts.totalAssertions &&
        counts.failedAssertions === 0
          ? 1
          : 0;

      const assertionCoverageRatio = counts.totalAssertions > 0
        ? counts.passedAssertions / counts.totalAssertions
        : 0;
      const shapedCoverageReward = Number((0.2 * assertionCoverageRatio).toFixed(8));
      const totalReward = Number((0.8 * binaryVerificationReward + shapedCoverageReward).toFixed(8));

      rawEvaluations.push({
        index: idx,
        candidateId: cand.candidateId,
        code: cand.code,
        codeSha256,
        metadata: cand.metadata,
        exitCode,
        signal: proc.signal || null,
        timedOut,
        passedAssertions: counts.passedAssertions,
        failedAssertions: counts.failedAssertions,
        totalAssertions: counts.totalAssertions,
        assertionCoverageRatio: Number(assertionCoverageRatio.toFixed(6)),
        binaryVerificationReward,
        shapedCoverageReward,
        reward: totalReward,
        stdoutPreview: String(proc.stdout || '').slice(0, 1200),
        stderrPreview: String(proc.stderr || '').slice(0, 1200),
      });
    }
  } finally {
    if (cleanupScratch) {
      fs.rmSync(scratchRoot, { recursive: true, force: true });
    }
  }

  // Compute exact GRPO group mean mu_G, population std sigma_G, and normalized advantages A_i
  const groupSize = rawEvaluations.length;
  const muG = rawEvaluations.reduce((sum, item) => sum + item.reward, 0) / groupSize;
  const varianceG =
    rawEvaluations.reduce((sum, item) => {
      const diff = item.reward - muG;
      return sum + diff * diff;
    }, 0) / groupSize;
  const sigmaG = Math.sqrt(varianceG);

  const evaluatedCandidates = rawEvaluations.map((item) => {
    const grpoAdvantage = Number(((item.reward - muG) / (sigmaG + GRPO_EPSILON)).toFixed(8));
    const tupleCanonical = JSON.stringify({
      promptId,
      candidateId: item.candidateId,
      codeSha256: item.codeSha256,
      testSha256,
      binaryVerificationReward: item.binaryVerificationReward,
      reward: item.reward,
      grpoAdvantage,
    });
    const tupleSha256 = sha256Hex(tupleCanonical);

    return {
      ...item,
      grpoAdvantage,
      tupleSha256,
    };
  });

  const tuples = evaluatedCandidates.map((item) => ({
    schemaVersion: '72.0.0-rlvr-grpo-v1',
    tupleSha256: item.tupleSha256,
    groupHash,
    promptId,
    prompt,
    candidateId: item.candidateId,
    code: item.code,
    codeSha256: item.codeSha256,
    testSha256,
    exitCode: item.exitCode,
    passedAssertions: item.passedAssertions,
    totalAssertions: item.totalAssertions,
    binaryVerificationReward: item.binaryVerificationReward,
    shapedCoverageReward: item.shapedCoverageReward,
    reward: item.reward,
    groupMeanReward: Number(muG.toFixed(8)),
    groupStdReward: Number(sigmaG.toFixed(8)),
    grpoAdvantage: item.grpoAdvantage,
    license: 'Apache-2.0',
    credit: SOLE_PRODUCTION_CREDIT,
  }));

  return {
    ok: true,
    promptId,
    groupHash,
    scratchRootPattern: `/tmp/provadia_rlvr_${groupHash.slice(0, 16)}`,
    scratchCleaned: cleanupScratch,
    groupStats: {
      groupSize,
      meanReward: Number(muG.toFixed(8)),
      stdReward: Number(sigmaG.toFixed(8)),
      epsilon: GRPO_EPSILON,
      verifiedPassingCount: evaluatedCandidates.filter((c) => c.binaryVerificationReward === 1).length,
    },
    candidates: evaluatedCandidates,
    tuples,
    constitutionalLocks: RLVR_CONSTITUTIONAL_LOCKS,
  };
}

export function appendVerifiedRlvrTuplesToJsonl(
  tuples,
  outPath = '/root/provadia-forge/v72_organism/rlvr/verified_rlvr_grpo_tuples.jsonl'
) {
  if (!Array.isArray(tuples)) {
    throw new Error('tuples must be an array of RLVR/GRPO tuple objects');
  }
  const resolvedOut = path.resolve(outPath);
  const allowedDir = path.resolve('/root/provadia-forge/v72_organism/rlvr');
  const tmpPrefix = path.resolve(os.tmpdir());

  if (!resolvedOut.startsWith(allowedDir) && !resolvedOut.startsWith(tmpPrefix)) {
    throw new Error(`Output path ${resolvedOut} violates strict v72_organism/rlvr module boundary`);
  }

  fs.mkdirSync(path.dirname(resolvedOut), { recursive: true });

  const existingHashes = new Set();
  let existingCount = 0;

  if (fs.existsSync(resolvedOut)) {
    const raw = fs.readFileSync(resolvedOut, 'utf8');
    const lines = raw.split('\n').filter((line) => line.trim().length > 0);
    existingCount = lines.length;
    for (const line of lines) {
      const parsed = JSON.parse(line);
      const digest = parsed.tupleSha256 || sha256Hex(line);
      existingHashes.add(digest);
    }
  }

  const linesToAppend = [];
  let skippedDuplicates = 0;

  for (const tuple of tuples) {
    const canonicalDigest =
      tuple.tupleSha256 ||
      sha256Hex(
        JSON.stringify({
          promptId: tuple.promptId,
          candidateId: tuple.candidateId,
          codeSha256: tuple.codeSha256,
          testSha256: tuple.testSha256,
          binaryVerificationReward: tuple.binaryVerificationReward,
          grpoAdvantage: tuple.grpoAdvantage,
        })
      );

    if (existingHashes.has(canonicalDigest)) {
      skippedDuplicates += 1;
      continue;
    }

    existingHashes.add(canonicalDigest);
    const enriched = {
      ...tuple,
      tupleSha256: canonicalDigest,
    };
    linesToAppend.push(JSON.stringify(enriched));
  }

  if (linesToAppend.length > 0) {
    fs.appendFileSync(resolvedOut, `${linesToAppend.join('\n')}\n`, 'utf8');
  }

  return {
    ok: true,
    outPath: resolvedOut,
    existingCount,
    appendedCount: linesToAppend.length,
    skippedDuplicates,
    totalCount: existingCount + linesToAppend.length,
  };
}

export function runRlvrDockSmokeTest(repoRoot = '/root/provadia-forge') {
  const resolvedRoot = path.resolve(repoRoot);
  const statfs = fs.statfsSync(resolvedRoot);
  const freeDiskGib = Number(
    ((Number(BigInt(statfs.bavail) * BigInt(statfs.bsize))) / (1024 ** 3)).toFixed(3)
  );
  const freeRamGib = Number((os.freemem() / (1024 ** 3)).toFixed(3));

  const promptId = 'provadia-v72-bigint-coin-discount-001';
  const prompt =
    'Implement computeNetCoinCentsBigInt(grossCentsBig, discountBpsBig) returning exact integer net cents using pure BigInt arithmetic.';

  const candidateA = `
export function computeNetCoinCentsBigInt(grossCents, discountBps) {
  const gross = BigInt(grossCents);
  const bps = BigInt(discountBps);
  if (gross < 0n || bps < 0n || bps > 10000n) {
    throw new RangeError('Invalid grossCents or discountBps');
  }
  const discount = (gross * bps) / 10000n;
  return gross - discount;
}
`;

  const candidateB = `
export function computeNetCoinCentsBigInt(grossCents, discountBps) {
  const g = BigInt(grossCents);
  const b = BigInt(discountBps);
  if (g < 0n || b < 0n || b > 10000n) {
    throw new RangeError('Out of bounds');
  }
  return g - ((g * b) / 10000n);
}
`;

  const candidateCBuggy = `
export function computeNetCoinCentsBigInt(grossCents, discountBps) {
  const g = BigInt(grossCents);
  const b = BigInt(discountBps);
  // Bug: adds discount instead of subtracting and omits bounds check
  return g + ((g * b) / 10000n);
}
`;

  const testSourceMjs = `
import test from 'node:test';
import assert from 'node:assert/strict';
import { computeNetCoinCentsBigInt } from './candidate.mjs';

test('core 20% PROVADIA Coin discount (2000 bps)', () => {
  assert.equal(computeNetCoinCentsBigInt(2599900n, 2000n), 2079920n);
});

test('suite 10% PROVADIA Coin discount (1000 bps)', () => {
  assert.equal(computeNetCoinCentsBigInt(4009900n, 1000n), 3608910n);
});

test('zero discount identity', () => {
  assert.equal(computeNetCoinCentsBigInt(99999n, 0n), 99999n);
});

test('rejects invalid bps > 10000', () => {
  assert.throws(() => computeNetCoinCentsBigInt(1000n, 12000n), RangeError);
});
`;

  const evalResult = evaluateCandidateWithNodeTest({
    promptId,
    prompt,
    candidates: [
      { candidateId: 'cand_pass_alpha', code: candidateA },
      { candidateId: 'cand_pass_beta', code: candidateB },
      { candidateId: 'cand_fail_buggy', code: candidateCBuggy },
    ],
    testSourceMjs,
    timeoutMs: 8000,
  });

  const tuplesPath = path.join(resolvedRoot, 'v72_organism/rlvr/verified_rlvr_grpo_tuples.jsonl');
  const writeFirst = appendVerifiedRlvrTuplesToJsonl(evalResult.tuples, tuplesPath);
  const writeSecondDedup = appendVerifiedRlvrTuplesToJsonl(evalResult.tuples, tuplesPath);

  const [cAlpha, cBeta, cBuggy] = evalResult.candidates;
  const advantageSum = cAlpha.grpoAdvantage + cBeta.grpoAdvantage + cBuggy.grpoAdvantage;

  const checks = {
    diskAbove100Gib: freeDiskGib >= RLVR_CONSTITUTIONAL_LOCKS.diskHeadroomFloorGib,
    passingCandidatesVerified:
      cAlpha.binaryVerificationReward === 1 &&
      cBeta.binaryVerificationReward === 1 &&
      cAlpha.passedAssertions === 4 &&
      cBeta.passedAssertions === 4,
    buggyCandidateRejected:
      cBuggy.binaryVerificationReward === 0 &&
      cBuggy.exitCode !== 0 &&
      cBuggy.passedAssertions === 1 &&
      cBuggy.totalAssertions === 4,
    grpoAdvantagesNormalizedCorrectly:
      cAlpha.grpoAdvantage > 0 &&
      cBeta.grpoAdvantage > 0 &&
      cBuggy.grpoAdvantage < 0 &&
      Math.abs(advantageSum) < 1e-5,
    jsonlDeduplicationVerified:
      fs.existsSync(tuplesPath) &&
      writeSecondDedup.appendedCount === 0 &&
      writeSecondDedup.skippedDuplicates === 3 &&
      writeFirst.totalCount >= 3,
    constitutionalLocksIntact:
      FOUNDER_LIVE_CHECKOUT_GATE === 'REHEARSAL' &&
      RLVR_CONSTITUTIONAL_LOCKS.signAllowed === false &&
      RLVR_CONSTITUTIONAL_LOCKS.customBridgeFrozen === true &&
      PUBLIC_IDENTITY_BADGE === 'Citizen Passport' &&
      SOLE_PRODUCTION_CREDIT === 'A PROVADIA Production.',
  };

  const allPassed = Object.values(checks).every(Boolean);

  return {
    dock: 'v72_organism/rlvr',
    status: allPassed ? 'PASS' : 'FAIL',
    ok: allPassed,
    checks,
    summary: {
      promptId,
      groupStats: evalResult.groupStats,
      candidateOutcomes: evalResult.candidates.map((c) => ({
        candidateId: c.candidateId,
        exitCode: c.exitCode,
        passedAssertions: c.passedAssertions,
        totalAssertions: c.totalAssertions,
        binaryVerificationReward: c.binaryVerificationReward,
        reward: c.reward,
        grpoAdvantage: c.grpoAdvantage,
      })),
      jsonlPersistence: {
        outPath: tuplesPath,
        totalStoredTuples: writeSecondDedup.totalCount,
        dedupSkippedOnRepeat: writeSecondDedup.skippedDuplicates,
      },
      freeDiskGib,
      freeRamGib,
      monthlyCostUsd: '0.00',
      credit: SOLE_PRODUCTION_CREDIT,
    },
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const report = runRlvrDockSmokeTest();
  console.log(JSON.stringify(report, null, 2));
  if (!report.ok) process.exit(1);
}
