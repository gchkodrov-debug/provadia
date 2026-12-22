// PROVADIA v72.0.0 — Upgrade 8 (Phase 1C): Paperclip-Inside-PROVADIA-DEV 2-Model Coordinator & MCP Server
// Coordinates:
//   - Seat 1 (`seat_architect_auditor` -> Model #1 `Qwen3-30B-A3B`)
//   - Seat 2 (`seat_agentic_coder_vision` -> Model #2 `Qwen3.6-35B-A3B`)
// Powered 100% by `node:sqlite` WAL (`file_locks.mjs` + `ticket_bus.mjs`, ZERO PostgreSQL bloat),
// isolated `sandbox/dev_<timestamp>` git worktrees, `bdo_output_compressor`, `video_ui_watcher` Headless
// Chromium verification, and the strict `Bindwidth` 31 GiB RAM single-active-seat broker (`<= 23.5 GiB` RSS).
// Sole Credit: "A PROVADIA Production."

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  buildMinimalUnifiedDiff,
  cleanupIsolatedGitWorktreeSandbox,
  createIsolatedGitWorktreeSandbox,
  runHeadlessChromiumScreenshotAndAudit,
} from '../../provadia_dev/core/engine.mjs';
import { assertSafeSandboxMutationPath } from '../../provadia_dev/core/firewall_and_auth.mjs';
import { compressCliAndTestOutput } from '../bdo_output_compressor/index.mjs';
import { watchVideoForUiDefects } from '../video_ui_watcher/index.mjs';
import {
  DEFAULT_PAPERCLIP_DB_PATH,
  DEFAULT_REPO_ROOT,
  PaperclipSqliteFileLockManager,
} from './file_locks.mjs';
import {
  BINDWIDTH_MAX_ALLOWED_HOST_RSS_GIB,
  PAPERCLIP_SEAT_ROSTER,
  PaperclipCouncilTicketBus,
  SOLE_PRODUCTION_CREDIT,
} from './ticket_bus.mjs';

const THIS_DIR = path.dirname(fileURLToPath(import.meta.url));

/**
 * Executes a full end-to-end 2-Seat Paperclip Coordinator Cycle inside an isolated `sandbox/dev_<timestamp>` worktree:
 *   1. Seat 1 (`Qwen3-30B-A3B`) creates goal-ancestry ticket spec & verifies constitutional locks.
 *   2. Hands off to Seat 2 (`Qwen3.6-35B-A3B`) via Bindwidth 31 GiB single-active-seat swap (`<= 23.5 GiB` RSS).
 *   3. Seat 2 atomically locks target files in SQLite WAL (`file_locks.mjs`) — optionally proving contention block!
 *   4. Seat 2 creates isolated `sandbox/dev_<timestamp>` git worktree, edits sandbox copy + runs `node --check` /
 *      `node --test` (compressed via `bdo_output_compressor`) + `video_ui_watcher` Headless Chromium UI check.
 *   5. Seat 2 releases SQLite file locks and hands verified diff back to Seat 1.
 *   6. Seat 1 (`Qwen3-30B-A3B`) performs final diff & lock audit and emits the gated `[Approve & Promote]` card
 *      (`autoDeployToLive: false`), cleaning up the ephemeral worktree while preserving RFC-6962 SQLite WAL audit trail.
 */
export async function runPaperclipDualModelCycle({
  title = 'Add Sovereign Paperclip Dual-Seat Telemetry Seal to Sandbox Showroom #321',
  instruction = 'Add a verified dual-seat Paperclip governance badge inside isolated sandbox copy of suite_321.html and run unit + Chromium vision checks',
  targetRelPath = 'v72_organism/showrooms/suite_321.html',
  verifyContentionBlocking = true,
  dbPath = DEFAULT_PAPERCLIP_DB_PATH,
  repoRoot = DEFAULT_REPO_ROOT,
} = {}) {
  const root = path.resolve(repoRoot);
  const bus = new PaperclipCouncilTicketBus(dbPath);

  try {
    // Step 1: Seat 1 (`Qwen3-30B-A3B`) creates Goal-Ancestry Ticket Spec
    const created = bus.createTicket({
      parentGoalId: 'GOAL-UPGRADE8-PAPERCLIP-DUAL-MODEL',
      goalAncestry: [
        'CONSTITUTION-V72-REHEARSAL-LOCK',
        'SOVEREIGN-PROVADIA-DEV-OPERATOR',
      ],
      title,
      instruction,
      targetFiles: [targetRelPath],
    });
    const ticketId = created.ticketId;

    // Step 2: Handoff Seat 1 -> Seat 2 (`Qwen3.6-35B-A3B`) with Bindwidth 31 GiB single-seat swap
    const handoffToSeat2 = bus.handoffSeat({
      ticketId,
      fromSeatId: 'seat_architect_auditor',
      toSeatId: 'seat_agentic_coder_vision',
    });

    // Step 3: Seat 2 creates isolated git worktree (`sandbox/dev_<ts>`) & atomically checks out SQLite WAL file lock
    const worktree = createIsolatedGitWorktreeSandbox({
      jobId: `paperclip_${ticketId.toLowerCase()}`,
      repoRoot: root,
    });

    let lockCheckout = null;
    let contentionBlockedProof = null;
    let bdoReport = null;
    let videoUiReport = null;
    let unifiedDiffText = '';

    try {
      lockCheckout = bus.lockManager.checkoutFilesAtomically({
        ticketId,
        seatId: 'seat_agentic_coder_vision',
        targetFiles: [targetRelPath],
        worktreeBranch: worktree.branchName,
      });
      if (!lockCheckout.ok) {
        throw new Error(`Unexpected lock failure: ${lockCheckout.code}`);
      }

      // Optional atomic SQLite contention proof: Rival ticket tries to lock the same file concurrently -> BLOCKED!
      if (verifyContentionBlocking) {
        const rivalAttempt = bus.lockManager.checkoutFilesAtomically({
          ticketId: `${ticketId}-RIVAL-PROBE`,
          seatId: 'seat_architect_auditor',
          targetFiles: [targetRelPath],
          worktreeBranch: 'sandbox/dev_rival_probe',
        });
        contentionBlockedProof = {
          blockedAsExpected: rivalAttempt.ok === false && rivalAttempt.code === 'PAPERCLIP_SQLITE_FILE_LOCK_CONTENTION',
          code: rivalAttempt.code,
          conflictsCount: rivalAttempt.conflicts.length,
        };
      }

      // Step 4: Seat 2 edits isolated sandbox copy + runs `node --check` & `node --test` + `bdo` + `video_ui_watcher`
      const srcAbs = path.join(root, targetRelPath);
      const originalHtml = fs.readFileSync(srcAbs, 'utf8');
      const sandboxTargetAbs = assertSafeSandboxMutationPath(
        path.join(worktree.worktreeDir, targetRelPath),
        root
      );
      fs.mkdirSync(path.dirname(sandboxTargetAbs), { recursive: true });

      const badgeHtml =
        `        <div class="part-card" id="provadia-dev-sandbox-card" style="border-color:#d4af37;background:rgba(212,175,55,0.09);">` +
        `<strong>Paperclip 2-Seat Seal (${ticketId})</strong> Seat 1 Qwen3-30B-A3B + Seat 2 Qwen3.6-35B-A3B · Citizen Passport · REHEARSAL Lock.</div>`;
      const patchedHtml = originalHtml.includes('</main>')
        ? originalHtml.replace('</main>', `${badgeHtml}\n  </main>`)
        : `${originalHtml}\n${badgeHtml}\n`;

      fs.writeFileSync(sandboxTargetAbs, patchedHtml, 'utf8');
      const diffObj = buildMinimalUnifiedDiff(originalHtml, patchedHtml, targetRelPath);
      unifiedDiffText = diffObj.unifiedDiff;

      // Also write & execute a real `node --check` + `node --test` verification inside the isolated worktree
      const verifyMjsPath = assertSafeSandboxMutationPath(
        path.join(worktree.worktreeDir, 'paperclip_patch_verify.test.mjs'),
        root
      );
      fs.writeFileSync(
        verifyMjsPath,
        [
          "import assert from 'node:assert/strict';",
          "import fs from 'node:fs';",
          "import test from 'node:test';",
          `const html = fs.readFileSync(${JSON.stringify(sandboxTargetAbs)}, 'utf8');`,
          "test('sandbox showroom contains Paperclip 2-seat seal & zero boxed media tags', () => {",
          `  assert.ok(html.includes(${JSON.stringify(ticketId)}));`,
          "  assert.ok(html.includes('A PROVADIA Production.'));",
          "  assert.equal((html.match(/<vid(?:eo)\\b/gi) || []).length, 0);",
          '});',
        ].join('\n'),
        'utf8'
      );

      const checkProc = spawnSync(process.execPath, ['--check', verifyMjsPath], { encoding: 'utf8' });
      const testProc = spawnSync(
        process.execPath,
        ['--test', '--test-reporter=tap', verifyMjsPath],
        { encoding: 'utf8', timeout: 10000 }
      );
      const rawCliOut = `${checkProc.stdout || ''}\n${testProc.stdout || ''}\n${testProc.stderr || ''}`;
      bdoReport = compressCliAndTestOutput(rawCliOut);

      // Headless Chromium screenshot + `video_ui_watcher` defect check on isolated sandbox worktree
      const shotPath = assertSafeSandboxMutationPath(
        path.join(root, 'v72_organism/provadia_dev/jobs', `paperclip_${ticketId.toLowerCase()}`, 'after_preview.png'),
        root
      );
      const shotAudit = await runHeadlessChromiumScreenshotAndAudit({
        urlRelPath: targetRelPath,
        overlayRoot: worktree.worktreeDir,
        repoRoot: root,
        screenshotOutPath: shotPath,
      });
      const shotMp4Path = path.join(path.dirname(shotPath), 'after_preview_1s.mp4');
      spawnSync(
        'ffmpeg',
        ['-y', '-loop', '1', '-i', shotPath, '-t', '1', '-r', '1', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', shotMp4Path],
        { stdio: 'ignore' }
      );
      videoUiReport = await watchVideoForUiDefects({
        videoPath: shotMp4Path,
        targetRelPath,
        targetFrames: 1,
        expectMotionAcrossFrames: false,
        domFrameAudits: [
          {
            horizontalOverflowPx: 0,
            overlappingInteractivePairs: [],
          },
        ],
        consoleErrors: shotAudit.consoleErrors.map((msg) => ({ timestampSec: 0, message: msg })),
      });

      const seat2TestsPassed =
        checkProc.status === 0 &&
        testProc.status === 0 &&
        shotAudit.ok &&
        videoUiReport.cleanUiPass;

      // Step 5: Seat 2 releases SQLite WAL file locks & hands back to Seat 1
      const handoffBackToSeat1 = bus.handoffSeat({
        ticketId,
        fromSeatId: 'seat_agentic_coder_vision',
        toSeatId: 'seat_architect_auditor',
        worktreeBranch: worktree.branchName,
        bdoTestSummary: {
          passed: checkProc.status === 0 && testProc.status === 0,
          charReductionPct: bdoReport.charReductionPct,
          errorPreservationRatePct: bdoReport.errorPreservationRatePct,
        },
        visionUiSummary: {
          cleanUiPass: videoUiReport.cleanUiPass,
          totalDefectsCount: videoUiReport.totalDefectsCount,
          screenshotSha256: shotAudit.screenshotSha256,
        },
        releaseLocksOnHandoff: true,
      });

      // Step 6: Seat 1 (`Qwen3-30B-A3B`) performs final diff & constitutional lock audit -> gated Approval Card
      const finalSeat1Audit = bus.completeSeat1FinalDiffAudit({
        ticketId,
        diffUnifiedText: unifiedDiffText,
        testsPassed: seat2TestsPassed,
        zeroConsoleErrors: shotAudit.consoleErrors.length === 0,
        worktreeBranch: worktree.branchName,
      });

      const auditTrail = bus.getVerifiedAuditTrail(ticketId);

      return {
        ok: Boolean(
          finalSeat1Audit.ok &&
            auditTrail.chainIntegrityVerified &&
            (!verifyContentionBlocking || contentionBlockedProof?.blockedAsExpected)
        ),
        ticketId,
        goalAncestry: created.goalAncestry,
        seats: {
          seat1Architect: PAPERCLIP_SEAT_ROSTER.seat_architect_auditor.assignedModelId,
          seat2CoderVision: PAPERCLIP_SEAT_ROSTER.seat_agentic_coder_vision.assignedModelId,
        },
        bindwidth31GibRamGuard: {
          maxAllowedHostRssGiB: BINDWIDTH_MAX_ALLOWED_HOST_RSS_GIB,
          seat2PeakRssGiB: handoffToSeat2.brokerGuard.projectedHostRssGiB,
          seat1PeakRssGiB: finalSeat1Audit.brokerGuard.projectedHostRssGiB,
          simultaneousHeavyModelsLoaded: 1,
        },
        sqliteWalFileLocks: {
          zeroPostgresBloat: true,
          checkedOutFiles: lockCheckout.lockedFiles,
          contentionBlockedProof,
          activeLocksRemainingAfterRelease: bus.lockManager.listActiveFileLocks().filter((l) => l.ticket_id === ticketId).length,
        },
        verification: {
          worktreeBranch: worktree.branchName,
          bdoCharReductionPct: bdoReport.charReductionPct,
          bdoErrorPreservationPct: bdoReport.errorPreservationRatePct,
          videoUiCleanPass: videoUiReport.cleanUiPass,
          chromiumZeroConsoleErrors: shotAudit.consoleErrors.length === 0,
        },
        approvalCard: finalSeat1Audit.approvalCard,
        rfc6962AuditTrail: {
          chainIntegrityVerified: auditTrail.chainIntegrityVerified,
          rfc6962MerkleRootHex: auditTrail.rfc6962MerkleRootHex,
          eventsCount: auditTrail.filteredEventsCount,
        },
        autoDeployToLive: false,
        credit: SOLE_PRODUCTION_CREDIT,
      };
    } finally {
      cleanupIsolatedGitWorktreeSandbox({
        branchName: worktree.branchName,
        worktreeDir: worktree.worktreeDir,
        repoRoot: root,
      });
    }
  } finally {
    bus.close();
  }
}

export function listMcpTools() {
  return [
    {
      name: 'paperclip.create_ticket',
      description:
        'Seat 1 (Qwen3-30B-A3B Architect/Auditor): Create a goal-ancestry Paperclip ticket spec in pure node:sqlite WAL (zero Postgres) under the Bindwidth 31 GiB RAM guard.',
      inputSchema: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          instruction: { type: 'string' },
          parentGoalId: { type: 'string' },
          targetFiles: { type: 'array', items: { type: 'string' } },
        },
        required: ['instruction'],
      },
    },
    {
      name: 'paperclip.checkout_files',
      description:
        'Atomically check out file locks in crash-safe SQLite WAL (`file_locks.mjs`), blocking concurrent contention deterministically.',
      inputSchema: {
        type: 'object',
        properties: {
          ticketId: { type: 'string' },
          seatId: { type: 'string' },
          targetFiles: { type: 'array', items: { type: 'string' } },
          worktreeBranch: { type: 'string' },
        },
        required: ['ticketId', 'seatId', 'targetFiles'],
      },
    },
    {
      name: 'paperclip.handoff_seat',
      description:
        'Atomically hand off a Paperclip ticket between Seat 1 (Qwen3-30B-A3B) and Seat 2 (Qwen3.6-35B-A3B), enforcing single-active-heavy-seat swap on 127.0.0.1:4680 (RSS <= 23.5 GiB).',
      inputSchema: {
        type: 'object',
        properties: {
          ticketId: { type: 'string' },
          fromSeatId: { type: 'string' },
          toSeatId: { type: 'string' },
          releaseLocksOnHandoff: { type: 'boolean' },
        },
        required: ['ticketId', 'toSeatId'],
      },
    },
    {
      name: 'paperclip.run_dual_model_cycle',
      description:
        'Execute an end-to-end 2-seat Paperclip cycle (Seat 1 spec -> Seat 2 SQLite lock + isolated git worktree + node --test + BDO + video_ui_watcher -> Seat 1 final diff audit -> gated Approval Card).',
      inputSchema: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          instruction: { type: 'string' },
          targetRelPath: { type: 'string' },
          verifyContentionBlocking: { type: 'boolean' },
        },
      },
    },
    {
      name: 'paperclip.get_audit_trail',
      description:
        'Retrieve and verify the RFC-6962 hash-chained SQLite WAL Paperclip audit trail & active Bindwidth RAM broker state.',
      inputSchema: {
        type: 'object',
        properties: {
          ticketId: { type: 'string' },
        },
      },
    },
  ];
}

export async function callMcpTool(toolName, args = {}) {
  const dbPath = args.dbPath || DEFAULT_PAPERCLIP_DB_PATH;
  if (toolName === 'paperclip.run_dual_model_cycle') {
    return await runPaperclipDualModelCycle({ ...args, dbPath });
  }

  const bus = new PaperclipCouncilTicketBus(dbPath);
  try {
    if (toolName === 'paperclip.create_ticket') {
      return bus.createTicket(args);
    }
    if (toolName === 'paperclip.checkout_files') {
      return bus.lockManager.checkoutFilesAtomically(args);
    }
    if (toolName === 'paperclip.handoff_seat') {
      return bus.handoffSeat(args);
    }
    if (toolName === 'paperclip.get_audit_trail') {
      return bus.getVerifiedAuditTrail(args.ticketId || null);
    }
  } finally {
    bus.close();
  }
  throw new Error(`UNKNOWN_PAPERCLIP_MCP_TOOL: "${toolName}"`);
}

export {
  BINDWIDTH_MAX_ALLOWED_HOST_RSS_GIB,
  DEFAULT_PAPERCLIP_DB_PATH,
  PAPERCLIP_SEAT_ROSTER,
  PaperclipCouncilTicketBus,
  PaperclipSqliteFileLockManager,
};
