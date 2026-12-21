// PROVADIA v72.0.0 — Multi-File Repo Edit-Test-Retry Coding Agent Loop (Apache-2.0)
// Isolated $0.00/mo dock: per-file lock table, pre-edit SHA-256 atomic rollback snapshots,
// structured minimal search/replace & unified diff applier, real node --test subprocess
// FailureDiagnostic parser, cycle-loop state-hash detector, and RFC-6962 Merkle execution receipts.
// A PROVADIA Production.

import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const FOUNDER_LIVE_CHECKOUT_GATE = 'REHEARSAL';
export const PUBLIC_IDENTITY_BADGE = 'Citizen Passport';
export const SOLE_PRODUCTION_CREDIT = 'A PROVADIA Production.';

export const AGENT_HARNESS_CONSTITUTIONAL_LOCKS = Object.freeze({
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

export const GLOBAL_FILE_LOCK_TABLE = new Map();

function sha256Hex(data) {
  return crypto.createHash('sha256').update(data).digest('hex');
}

// RFC 6962 Section 2.1 Certificate Transparency Merkle Tree Hashing (0x00 leaf, 0x01 internal node)
function rfc6962LeafHash(payloadStringOrBuf) {
  const buf = Buffer.isBuffer(payloadStringOrBuf)
    ? payloadStringOrBuf
    : Buffer.from(String(payloadStringOrBuf), 'utf8');
  return crypto.createHash('sha256').update(Buffer.from([0x00])).update(buf).digest();
}

function rfc6962NodeHash(leftBuf, rightBuf) {
  return crypto
    .createHash('sha256')
    .update(Buffer.from([0x01]))
    .update(leftBuf)
    .update(rightBuf)
    .digest();
}

export function buildRfc6962ExecutionReceipt(leafObjects, metadata = {}) {
  const serializedLeaves = leafObjects.map((obj) => JSON.stringify(obj));
  const leafHashes = serializedLeaves.map((s) => rfc6962LeafHash(s));

  function computeSubtreeRoot(hashes) {
    if (hashes.length === 0) {
      return crypto.createHash('sha256').digest();
    }
    if (hashes.length === 1) {
      return hashes[0];
    }
    // RFC 6962 largest power of two strictly less than n
    let k = 1;
    while (k * 2 < hashes.length) {
      k *= 2;
    }
    const left = computeSubtreeRoot(hashes.slice(0, k));
    const right = computeSubtreeRoot(hashes.slice(k));
    return rfc6962NodeHash(left, right);
  }

  const rootHashHex = computeSubtreeRoot(leafHashes).toString('hex');
  return {
    standard: 'RFC-6962-SHA256-MERKLE',
    treeSize: leafHashes.length,
    merkleRootSha256: rootHashHex,
    leafHashesHex: leafHashes.map((h) => h.toString('hex')),
    ...metadata,
  };
}

function resolveConfinedTargetFile(workspaceRoot, relFile) {
  const resolvedWorkspace = path.resolve(workspaceRoot);
  const resolvedFile = path.resolve(resolvedWorkspace, relFile);
  if (
    resolvedFile !== resolvedWorkspace &&
    !resolvedFile.startsWith(`${resolvedWorkspace}${path.sep}`)
  ) {
    throw new Error(`Target file "${relFile}" escapes workspace boundary "${resolvedWorkspace}"`);
  }
  return resolvedFile;
}

function acquireFileLocks(lockTable, absPaths, runOwnerId) {
  for (const p of absPaths) {
    if (lockTable.has(p)) {
      throw new Error(`LOCK_CONFLICT: file "${p}" is currently locked by ${lockTable.get(p).ownerId}`);
    }
  }
  const acquiredAt = Date.now();
  for (const p of absPaths) {
    lockTable.set(p, { ownerId: runOwnerId, acquiredAt });
  }
}

function releaseFileLocks(lockTable, absPaths, runOwnerId) {
  for (const p of absPaths) {
    const entry = lockTable.get(p);
    if (entry && entry.ownerId === runOwnerId) {
      lockTable.delete(p);
    }
  }
}

function computeWorkspaceStateSnapshot(absFileEntries) {
  const composite = crypto.createHash('sha256');
  const files = {};
  for (const { relPath, absPath } of absFileEntries) {
    const exists = fs.existsSync(absPath);
    const content = exists ? fs.readFileSync(absPath, 'utf8') : null;
    const sha256 = exists ? sha256Hex(content) : 'MISSING';
    composite.update(`${relPath}:${sha256}\n`);
    files[relPath] = { absPath, exists, content, sha256 };
  }
  return {
    stateSha256: composite.digest('hex'),
    files,
  };
}

function restoreAtomicSnapshot(initialSnapshot) {
  for (const entry of Object.values(initialSnapshot.files)) {
    if (entry.exists) {
      fs.mkdirSync(path.dirname(entry.absPath), { recursive: true });
      fs.writeFileSync(entry.absPath, entry.content, 'utf8');
    } else if (fs.existsSync(entry.absPath)) {
      fs.rmSync(entry.absPath, { force: true });
    }
  }

  let allVerified = true;
  for (const entry of Object.values(initialSnapshot.files)) {
    const existsNow = fs.existsSync(entry.absPath);
    if (existsNow !== entry.exists) {
      allVerified = false;
      break;
    }
    if (existsNow) {
      const currentSha = sha256Hex(fs.readFileSync(entry.absPath, 'utf8'));
      if (currentSha !== entry.sha256) {
        allVerified = false;
        break;
      }
    }
  }
  return allVerified;
}

export function applyUnifiedDiffToText(originalText, unifiedDiffText) {
  const origLines = originalText.split('\n');
  const diffLines = unifiedDiffText.replace(/\r\n/g, '\n').split('\n');

  const hunks = [];
  let currentHunk = null;

  for (const line of diffLines) {
    if (line.startsWith('--- ') || line.startsWith('+++ ')) {
      continue;
    }
    const headerMatch = line.match(/^@@\s+-(\d+)(?:,(\d+))?\s+\+(\d+)(?:,(\d+))?\s+@@/);
    if (headerMatch) {
      currentHunk = {
        oldStart: Number(headerMatch[1]),
        lines: [],
      };
      hunks.push(currentHunk);
      continue;
    }
    if (currentHunk && (line.startsWith(' ') || line.startsWith('-') || line.startsWith('+'))) {
      currentHunk.lines.push(line);
    }
  }

  if (hunks.length === 0) {
    throw new Error('Unified diff contained zero valid @@ hunks');
  }

  const outLines = [];
  let cursor = 0;

  for (const hunk of hunks) {
    const targetIdx = Math.max(0, hunk.oldStart - 1);
    while (cursor < targetIdx && cursor < origLines.length) {
      outLines.push(origLines[cursor]);
      cursor += 1;
    }

    for (const hLine of hunk.lines) {
      const op = hLine[0];
      const text = hLine.slice(1);
      if (op === ' ') {
        if (origLines[cursor] !== text) {
          throw new Error(
            `Unified diff context mismatch at line ${cursor + 1}: expected "${text}", found "${origLines[cursor]}"`
          );
        }
        outLines.push(origLines[cursor]);
        cursor += 1;
      } else if (op === '-') {
        if (origLines[cursor] !== text) {
          throw new Error(
            `Unified diff deletion mismatch at line ${cursor + 1}: expected "${text}", found "${origLines[cursor]}"`
          );
        }
        cursor += 1;
      } else if (op === '+') {
        outLines.push(text);
      }
    }
  }

  while (cursor < origLines.length) {
    outLines.push(origLines[cursor]);
    cursor += 1;
  }

  return outLines.join('\n');
}

function applyPatchProposal(workspaceDir, allowedFileMap, proposal) {
  const editList = Array.isArray(proposal)
    ? proposal
    : (Array.isArray(proposal?.edits) ? proposal.edits : [proposal]);

  const appliedFiles = [];

  for (const edit of editList) {
    if (!edit || typeof edit !== 'object') continue;
    let targetRel = edit.file;

    if (!targetRel && typeof edit.unifiedDiff === 'string') {
      const headerMatch = edit.unifiedDiff.match(/^\+\+\+\s+(?:b\/)?([^\s]+)$/m);
      if (headerMatch) {
        targetRel = headerMatch[1];
      }
    }

    if (!targetRel || typeof targetRel !== 'string') {
      throw new Error('Patch edit missing target "file" path');
    }

    const absTarget = resolveConfinedTargetFile(workspaceDir, targetRel);
    if (!allowedFileMap.has(absTarget)) {
      throw new Error(`Patch attempted to modify unlocked/non-target file: ${targetRel}`);
    }

    const original = fs.readFileSync(absTarget, 'utf8');
    let updated = original;

    if (typeof edit.unifiedDiff === 'string') {
      updated = applyUnifiedDiffToText(original, edit.unifiedDiff);
    } else if (typeof edit.search === 'string' && typeof edit.replace === 'string') {
      if (!original.includes(edit.search)) {
        throw new Error(`Search block not found in ${targetRel}: "${edit.search.slice(0, 80)}"`);
      }
      updated = original.replace(edit.search, edit.replace);
    } else if (Array.isArray(edit.replacements)) {
      for (const rep of edit.replacements) {
        if (!updated.includes(rep.search)) {
          throw new Error(`Search block not found in ${targetRel}: "${String(rep.search).slice(0, 80)}"`);
        }
        updated = updated.replace(rep.search, rep.replace);
      }
    } else {
      throw new Error(`Unsupported patch edit structure for ${targetRel}`);
    }

    fs.writeFileSync(absTarget, updated, 'utf8');
    appliedFiles.push(allowedFileMap.get(absTarget));
  }

  return appliedFiles;
}

export function parseFailureDiagnostic({ workspaceDir, exitCode, signal, stdout, stderr }) {
  const combined = `${stderr || ''}\n${stdout || ''}`;
  const errorTypeSet = new Set();
  const errorMatches = combined.matchAll(/\b([A-Z][A-Za-z0-9_]*Error)\b(?:\s*\[([A-Z0-9_]+)\])?/g);
  for (const m of errorMatches) {
    errorTypeSet.add(m[1]);
  }

  const locations = [];
  const seenLoc = new Set();
  const locRegex = /(file:\/\/[^\s():]+|\/[^\s():]+\.(?:m?js|cjs)):(\d+):(\d+)/g;
  for (const m of combined.matchAll(locRegex)) {
    let rawPath = m[1];
    if (rawPath.startsWith('file://')) {
      try {
        rawPath = fileURLToPath(rawPath);
      } catch {
        rawPath = rawPath.replace(/^file:\/\//, '');
      }
    }
    if (rawPath.startsWith('node:')) continue;
    const line = Number(m[2]);
    const column = Number(m[3]);
    const relFile = path.relative(workspaceDir, rawPath);
    const key = `${rawPath}:${line}:${column}`;
    if (!seenLoc.has(key)) {
      seenLoc.add(key);
      locations.push({
        file: rawPath,
        relFile,
        insideWorkspace: !relFile.startsWith('..') && !path.isAbsolute(relFile),
        line,
        column,
      });
    }
  }

  const failingTests = [];
  for (const m of combined.matchAll(/^not ok\s+\d+\s+-\s+(.+)$/gm)) {
    failingTests.push(m[1].trim());
  }
  for (const m of combined.matchAll(/✖\s+(.+?)(?:\s+\([\d.]+m?s\))?$/gm)) {
    failingTests.push(m[1].trim());
  }

  let primaryMessage = '';
  const msgMatch =
    combined.match(/AssertionError\s*(?:\[[^\]]+\])?:\s*([^\n]+)/) ||
    combined.match(/([A-Z][A-Za-z0-9_]*Error:\s*[^\n]+)/) ||
    combined.match(/error:\s*'([^']+)'/);
  if (msgMatch) {
    primaryMessage = msgMatch[1].trim();
  } else {
    primaryMessage = combined.trim().split('\n').slice(0, 4).join(' | ');
  }

  return {
    passed: exitCode === 0,
    exitCode,
    signal: signal || null,
    errorTypes: Array.from(errorTypeSet),
    primaryMessage,
    failingTests: Array.from(new Set(failingTests)),
    locations,
    workspaceLocations: locations.filter((l) => l.insideWorkspace),
    stdout: String(stdout || ''),
    stderr: String(stderr || ''),
  };
}

export async function runSandboxedEditTestRetryLoop({
  workspaceDir,
  targetFiles,
  testCommandArgs = ['--test', '--test-reporter=tap'],
  patchProposalFn,
  maxAttempts = 4,
  timeoutMs = 8000,
  lockTable = GLOBAL_FILE_LOCK_TABLE,
} = {}) {
  if (!workspaceDir || typeof workspaceDir !== 'string') {
    throw new Error('workspaceDir must be a valid directory path');
  }
  const resolvedWorkspace = path.resolve(workspaceDir);
  if (!fs.existsSync(resolvedWorkspace)) {
    throw new Error(`workspaceDir does not exist: ${resolvedWorkspace}`);
  }
  if (!Array.isArray(targetFiles) || targetFiles.length === 0) {
    throw new Error('targetFiles must be a non-empty array of relative file paths');
  }
  if (!Number.isInteger(maxAttempts) || maxAttempts < 1 || maxAttempts > 16) {
    throw new Error(`maxAttempts (${maxAttempts}) must be an integer in [1, 16]`);
  }

  const absFileEntries = targetFiles.map((rel) => {
    const absPath = resolveConfinedTargetFile(resolvedWorkspace, rel);
    const normalizedRel = path.relative(resolvedWorkspace, absPath);
    return { relPath: normalizedRel, absPath };
  });
  const allowedFileMap = new Map(absFileEntries.map((e) => [e.absPath, e.relPath]));
  const absPaths = Array.from(allowedFileMap.keys()).sort();

  const runId = `agent_run_${sha256Hex(`${resolvedWorkspace}:${absPaths.join(',')}:${process.hrtime.bigint()}`).slice(0, 16)}`;

  acquireFileLocks(lockTable, absPaths, runId);

  try {
    const initialSnapshot = computeWorkspaceStateSnapshot(absFileEntries);
    const visitedFailedStates = new Set();
    const attemptHistory = [];
    const receiptLeaves = [
      {
        event: 'INITIAL_SNAPSHOT',
        runId,
        workspaceDir: resolvedWorkspace,
        stateSha256: initialSnapshot.stateSha256,
      },
    ];

    let terminationReason = 'MAX_ATTEMPTS_EXHAUSTED';
    let cycleDetected = false;

    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      const currentSnapshot = computeWorkspaceStateSnapshot(absFileEntries);

      if (visitedFailedStates.has(currentSnapshot.stateSha256)) {
        cycleDetected = true;
        terminationReason = 'CYCLE_STATE_DETECTED';
        receiptLeaves.push({
          event: 'CYCLE_DETECTED',
          attempt,
          repeatedStateSha256: currentSnapshot.stateSha256,
        });
        break;
      }

      const proc = spawnSync(process.execPath, testCommandArgs, {
        cwd: resolvedWorkspace,
        timeout: timeoutMs,
        encoding: 'utf8',
        maxBuffer: 4 * 1024 * 1024,
        env: {
          PATH: process.env.PATH || '/usr/local/bin:/usr/bin:/bin',
          NODE_NO_WARNINGS: '1',
        },
      });

      const timedOut = Boolean(proc.error && proc.error.code === 'ETIMEDOUT');
      const exitCode = typeof proc.status === 'number' ? proc.status : (timedOut ? 124 : 1);
      const diagnostic = parseFailureDiagnostic({
        workspaceDir: resolvedWorkspace,
        exitCode,
        signal: proc.signal,
        stdout: proc.stdout,
        stderr: proc.stderr,
      });

      receiptLeaves.push({
        event: 'TEST_EXECUTION',
        attempt,
        stateSha256: currentSnapshot.stateSha256,
        exitCode,
        passed: exitCode === 0 && !timedOut,
        errorTypes: diagnostic.errorTypes,
      });

      if (exitCode === 0 && !timedOut) {
        attemptHistory.push({
          attempt,
          stateSha256: currentSnapshot.stateSha256,
          passed: true,
          exitCode: 0,
          diagnostic,
        });
        const receipt = buildRfc6962ExecutionReceipt(receiptLeaves, {
          runId,
          finalStatus: 'PASS',
          initialStateSha256: initialSnapshot.stateSha256,
          finalStateSha256: currentSnapshot.stateSha256,
        });

        return {
          ok: true,
          status: 'PASS',
          runId,
          attemptsUsed: attempt,
          maxAttempts,
          rolledBack: false,
          rollbackVerified: null,
          cycleDetected: false,
          terminationReason: 'TESTS_PASSED',
          initialStateSha256: initialSnapshot.stateSha256,
          finalStateSha256: currentSnapshot.stateSha256,
          history: attemptHistory,
          receipt,
          constitutionalLocks: AGENT_HARNESS_CONSTITUTIONAL_LOCKS,
        };
      }

      visitedFailedStates.add(currentSnapshot.stateSha256);

      let modifiedFiles = [];
      let patchError = null;

      if (attempt < maxAttempts && typeof patchProposalFn === 'function') {
        const currentFilesView = {};
        for (const [rel, info] of Object.entries(currentSnapshot.files)) {
          currentFilesView[rel] = info.content;
        }

        const proposal = await patchProposalFn(attempt, diagnostic, currentFilesView);
        if (!proposal) {
          terminationReason = 'NO_PATCH_PROPOSED';
          attemptHistory.push({
            attempt,
            stateSha256: currentSnapshot.stateSha256,
            passed: false,
            exitCode,
            diagnostic,
            modifiedFiles: [],
          });
          break;
        }

        try {
          modifiedFiles = applyPatchProposal(resolvedWorkspace, allowedFileMap, proposal);
          const postPatchSnapshot = computeWorkspaceStateSnapshot(absFileEntries);
          receiptLeaves.push({
            event: 'PATCH_APPLIED',
            attempt,
            modifiedFiles,
            postPatchStateSha256: postPatchSnapshot.stateSha256,
          });

          if (visitedFailedStates.has(postPatchSnapshot.stateSha256)) {
            cycleDetected = true;
            terminationReason = 'CYCLE_STATE_DETECTED';
            attemptHistory.push({
              attempt,
              stateSha256: currentSnapshot.stateSha256,
              postPatchStateSha256: postPatchSnapshot.stateSha256,
              passed: false,
              exitCode,
              diagnostic,
              modifiedFiles,
              cycleDetected: true,
            });
            break;
          }
        } catch (err) {
          patchError = err.message;
          terminationReason = 'INVALID_PATCH_ROLLED_BACK';
          attemptHistory.push({
            attempt,
            stateSha256: currentSnapshot.stateSha256,
            passed: false,
            exitCode,
            diagnostic,
            patchError,
          });
          break;
        }
      }

      attemptHistory.push({
        attempt,
        stateSha256: currentSnapshot.stateSha256,
        passed: false,
        exitCode,
        diagnostic,
        modifiedFiles,
      });
    }

    const rollbackVerified = restoreAtomicSnapshot(initialSnapshot);
    const postRollbackSnapshot = computeWorkspaceStateSnapshot(absFileEntries);
    receiptLeaves.push({
      event: 'ATOMIC_ROLLBACK',
      rollbackVerified,
      restoredStateSha256: postRollbackSnapshot.stateSha256,
      terminationReason,
    });

    const receipt = buildRfc6962ExecutionReceipt(receiptLeaves, {
      runId,
      finalStatus: 'ROLLED_BACK',
      initialStateSha256: initialSnapshot.stateSha256,
      finalStateSha256: postRollbackSnapshot.stateSha256,
    });

    return {
      ok: false,
      status: 'ROLLED_BACK',
      runId,
      attemptsUsed: attemptHistory.length,
      maxAttempts,
      rolledBack: true,
      rollbackVerified,
      cycleDetected,
      terminationReason,
      initialStateSha256: initialSnapshot.stateSha256,
      finalStateSha256: postRollbackSnapshot.stateSha256,
      history: attemptHistory,
      receipt,
      constitutionalLocks: AGENT_HARNESS_CONSTITUTIONAL_LOCKS,
    };
  } finally {
    releaseFileLocks(lockTable, absPaths, runId);
  }
}

export async function runAgentHarnessSmokeTest(repoRoot = '/root/provadia-forge') {
  const resolvedRoot = path.resolve(repoRoot);
  const statfs = fs.statfsSync(resolvedRoot);
  const freeDiskGib = Number(
    ((Number(BigInt(statfs.bavail) * BigInt(statfs.bsize))) / (1024 ** 3)).toFixed(3)
  );
  const freeRamGib = Number((os.freemem() / (1024 ** 3)).toFixed(3));

  const smokeDir = '/tmp/provadia_agent_harness_smoke';
  fs.rmSync(smokeDir, { recursive: true, force: true });
  fs.mkdirSync(path.join(smokeDir, 'src'), { recursive: true });
  fs.mkdirSync(path.join(smokeDir, 'test'), { recursive: true });

  fs.writeFileSync(
    path.join(smokeDir, 'package.json'),
    JSON.stringify({ name: 'provadia-agent-harness-smoke', type: 'module', private: true }, null, 2),
    'utf8'
  );

  // File 1: Buggy math module (subtracts wrong sign in discount calculation)
  fs.writeFileSync(
    path.join(smokeDir, 'src/math_core.mjs'),
    [
      'export function applyBpsDiscount(amountBig, bpsBig) {',
      '  const amount = BigInt(amountBig);',
      '  const bps = BigInt(bpsBig);',
      '  const reduction = (amount * bps) / 10000n;',
      '  return amount + reduction;',
      '}',
      '',
    ].join('\n'),
    'utf8'
  );

  // File 2: Multi-file consumer aggregating line items using math_core.mjs
  fs.writeFileSync(
    path.join(smokeDir, 'src/invoice_rollup.mjs'),
    [
      "import { applyBpsDiscount } from './math_core.mjs';",
      '',
      'export function sumDiscountedLineItems(items, bpsBig) {',
      '  let acc = 0n;',
      '  for (const item of items) {',
      '    acc += applyBpsDiscount(item, bpsBig);',
      '  }',
      '  return acc;',
      '}',
      '',
    ].join('\n'),
    'utf8'
  );

  // Test Suite exercising the 2-file ESM math project
  fs.writeFileSync(
    path.join(smokeDir, 'test/rollup.test.mjs'),
    [
      "import test from 'node:test';",
      "import assert from 'node:assert/strict';",
      "import { applyBpsDiscount } from '../src/math_core.mjs';",
      "import { sumDiscountedLineItems } from '../src/invoice_rollup.mjs';",
      '',
      "test('single item 20% discount (2000 bps)', () => {",
      '  assert.equal(applyBpsDiscount(10000n, 2000n), 8000n);',
      '});',
      '',
      "test('multi-item rollup 10% discount (1000 bps)', () => {",
      '  assert.equal(sumDiscountedLineItems([10000n, 25000n, 5000n], 1000n), 36000n);',
      '});',
      '',
    ].join('\n'),
    'utf8'
  );

  // Scenario 1: Attempt 1 fails with AssertionError -> repair on Attempt 2 -> 100% PASS
  const repairResult = await runSandboxedEditTestRetryLoop({
    workspaceDir: smokeDir,
    targetFiles: ['src/math_core.mjs', 'src/invoice_rollup.mjs'],
    testCommandArgs: ['--test', '--test-reporter=tap', 'test/rollup.test.mjs'],
    maxAttempts: 3,
    patchProposalFn: (attempt, diagnostic) => {
      if (attempt === 1 && diagnostic.errorTypes.includes('AssertionError')) {
        return {
          edits: [
            {
              file: 'src/math_core.mjs',
              unifiedDiff: [
                '--- a/src/math_core.mjs',
                '+++ b/src/math_core.mjs',
                '@@ -2,5 +2,5 @@',
                '   const amount = BigInt(amountBig);',
                '   const bps = BigInt(bpsBig);',
                '   const reduction = (amount * bps) / 10000n;',
                '-  return amount + reduction;',
                '+  return amount - reduction;',
                ' }',
              ].join('\n'),
            },
          ],
        };
      }
      return null;
    },
  });

  // Scenario 2: Unfixable bug + cycle-state detection + verified atomic rollback
  const brokenDir = path.join(smokeDir, 'unfixable_case');
  fs.mkdirSync(brokenDir, { recursive: true });
  fs.writeFileSync(
    path.join(brokenDir, 'package.json'),
    JSON.stringify({ type: 'module', private: true }),
    'utf8'
  );
  const initialBrokenCode = 'export const computeVal = (x) => x * 0;\n';
  fs.writeFileSync(path.join(brokenDir, 'broken.mjs'), initialBrokenCode, 'utf8');
  fs.writeFileSync(
    path.join(brokenDir, 'broken.test.mjs'),
    [
      "import test from 'node:test';",
      "import assert from 'node:assert/strict';",
      "import { computeVal } from './broken.mjs';",
      "test('expects x * 7', () => { assert.equal(computeVal(6), 42); });",
      '',
    ].join('\n'),
    'utf8'
  );

  const preRollbackSha = sha256Hex(fs.readFileSync(path.join(brokenDir, 'broken.mjs'), 'utf8'));

  const rollbackResult = await runSandboxedEditTestRetryLoop({
    workspaceDir: brokenDir,
    targetFiles: ['broken.mjs'],
    testCommandArgs: ['--test', '--test-reporter=tap', 'broken.test.mjs'],
    maxAttempts: 4,
    patchProposalFn: (attempt) => {
      if (attempt === 1) {
        return {
          file: 'broken.mjs',
          search: 'x * 0',
          replace: 'x * 2',
        };
      }
      // Attempt 2 proposes reverting back to x * 0, triggering cycle-loop hash detector & rollback!
      return {
        file: 'broken.mjs',
        search: 'x * 2',
        replace: 'x * 0',
      };
    },
  });

  const postRollbackSha = sha256Hex(fs.readFileSync(path.join(brokenDir, 'broken.mjs'), 'utf8'));

  const checks = {
    diskAbove100Gib: freeDiskGib >= AGENT_HARNESS_CONSTITUTIONAL_LOCKS.diskHeadroomFloorGib,
    attempt1ParsedAssertionError:
      repairResult.history.length === 2 &&
      repairResult.history[0].passed === false &&
      repairResult.history[0].diagnostic.errorTypes.includes('AssertionError') &&
      repairResult.history[0].diagnostic.workspaceLocations.length > 0,
    attempt2RepairedAndPassed:
      repairResult.ok === true &&
      repairResult.status === 'PASS' &&
      repairResult.attemptsUsed === 2 &&
      repairResult.rolledBack === false,
    rfc6962ReceiptValid:
      repairResult.receipt.standard === 'RFC-6962-SHA256-MERKLE' &&
      repairResult.receipt.merkleRootSha256.length === 64,
    rollbackAndCycleDetectionVerified:
      rollbackResult.ok === false &&
      rollbackResult.status === 'ROLLED_BACK' &&
      rollbackResult.rolledBack === true &&
      rollbackResult.rollbackVerified === true &&
      rollbackResult.cycleDetected === true &&
      preRollbackSha === postRollbackSha &&
      GLOBAL_FILE_LOCK_TABLE.size === 0,
    constitutionalLocksIntact:
      FOUNDER_LIVE_CHECKOUT_GATE === 'REHEARSAL' &&
      AGENT_HARNESS_CONSTITUTIONAL_LOCKS.signAllowed === false &&
      AGENT_HARNESS_CONSTITUTIONAL_LOCKS.customBridgeFrozen === true &&
      PUBLIC_IDENTITY_BADGE === 'Citizen Passport' &&
      SOLE_PRODUCTION_CREDIT === 'A PROVADIA Production.',
  };

  const allPassed = Object.values(checks).every(Boolean);

  return {
    dock: 'v72_organism/agent_harness',
    status: allPassed ? 'PASS' : 'FAIL',
    ok: allPassed,
    checks,
    summary: {
      repairScenario: {
        status: repairResult.status,
        attemptsUsed: repairResult.attemptsUsed,
        attempt1Errors: repairResult.history[0].diagnostic.errorTypes,
        attempt1FailingLocations: repairResult.history[0].diagnostic.workspaceLocations,
        merkleRootSha256: repairResult.receipt.merkleRootSha256,
      },
      rollbackScenario: {
        status: rollbackResult.status,
        terminationReason: rollbackResult.terminationReason,
        cycleDetected: rollbackResult.cycleDetected,
        rolledBack: rollbackResult.rolledBack,
        rollbackVerified: rollbackResult.rollbackVerified,
        restoredSha256Matched: preRollbackSha === postRollbackSha,
      },
      activeLocksRemaining: GLOBAL_FILE_LOCK_TABLE.size,
      freeDiskGib,
      freeRamGib,
      monthlyCostUsd: '0.00',
      credit: SOLE_PRODUCTION_CREDIT,
    },
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const report = await runAgentHarnessSmokeTest();
  console.log(JSON.stringify(report, null, 2));
  if (!report.ok) process.exit(1);
}
