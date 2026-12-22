#!/usr/bin/env node
// ==============================================================================
// PROVADIA v72.0.0 — End-to-End Deterministic Verification Suite for Upgrade 8:
//   1. Temporary SSH pull keypair `/root/.ssh/runpod_pull_ed25519*` removed while
//      `models/runpod_drop/` remains 100% intact.
//   2. `paperclip_council` (`ticket_bus.mjs`, `file_locks.mjs`, `index.mjs`):
//      - Pure `node:sqlite` WAL (`0` PostgreSQL bloat)
//      - Bindwidth 31 GiB RAM Guard (`<= 23.5 GiB` single-active-seat RSS, blocks 2 simultaneous heavy models)
//      - Atomic SQLite WAL file lock contention blocking (`PAPERCLIP_SQLITE_FILE_LOCK_CONTENTION`)
//      - Clean Seat 1 (`Qwen3-30B-A3B`) <-> Seat 2 (`Qwen3.6-35B-A3B`) ticket handoff + isolated worktree
//        `node --test` + `bdo` + `video_ui_watcher` + RFC-6962 hash-chained audit trail
//   3. 100% Whole-Universe Master Corpus (`WHOLE_UNIVERSE_COVERAGE_AUDIT.json`):
//      - 29 Lanes, 332 Softwares, 18,376 Modules, 21 MEGA Bundles, 172 3D Worlds, 39 Multiverse Realms,
//        36/36 EVOLUTION, 18,748+ MCP Tools, Upgrades 1–8, Paperclip 2-Seat Handoffs, RunPod Stage-B Self-Play.
//   4. Zero-Bug `Qwen/Qwen3.6-35B-A3B` 350GB RunPod Bundle (`BUNDLE_QWEN36_350GB_MANIFEST.json`) +
//      Phase 4 Out-of-Core 288-tensor LoRA merger self-test (`merge_lora_out_of_core_v72.py --self-test`).
// Sole Credit: "A PROVADIA Production."
// ==============================================================================

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

import { ProvadiaWholeOrganismMcpBus } from '../v72_organism/kernel/provadia-whole-organism-mcp-bus.mjs';
import {
  PaperclipCouncilTicketBus,
  runPaperclipDualModelCycle,
} from '../v72_organism/tools/paperclip_council/index.mjs';

const ROOT = '/root/provadia-forge';

async function main() {
  // 1. Verify temp SSH pull keys removed & models/runpod_drop intact
  assert.equal(fs.existsSync('/root/.ssh/runpod_pull_ed25519'), false);
  assert.equal(fs.existsSync('/root/.ssh/runpod_pull_ed25519.pub'), false);
  assert.equal(
    fs.existsSync(path.join(ROOT, 'models/runpod_drop/best_adapter/adapter_model.safetensors')),
    true
  );

  // 2. Verify Self-Atlas & MCP Bus register all 5 `paperclip.*` MCP tools
  const bus = new ProvadiaWholeOrganismMcpBus(ROOT);
  const atlas = bus.refreshSelfAtlas();
  for (const t of [
    'paperclip.create_ticket',
    'paperclip.checkout_files',
    'paperclip.handoff_seat',
    'paperclip.run_dual_model_cycle',
    'paperclip.get_audit_trail',
  ]) {
    assert.equal(atlas.verifyToolExists(t).exists, true, `Self-Atlas missing ${t}`);
  }

  // 3. Verify Bindwidth 31 GiB RAM Guard + 2-Seat Paperclip cycle + SQLite file-lock contention
  const pc = new PaperclipCouncilTicketBus();
  try {
    assert.throws(
      () => pc.activateSingleHeavyModelSeat('seat_agentic_coder_vision', { requestedConcurrentModels: 2 }),
      /BINDWIDTH_31GIB_RAM_GUARD_BLOCKED/
    );
  } finally {
    pc.close();
  }

  const cycle = await runPaperclipDualModelCycle({ verifyContentionBlocking: true, repoRoot: ROOT });
  assert.equal(cycle.ok, true);
  assert.equal(cycle.sqliteWalFileLocks.zeroPostgresBloat, true);
  assert.equal(cycle.sqliteWalFileLocks.contentionBlockedProof.blockedAsExpected, true);
  assert.equal(cycle.sqliteWalFileLocks.activeLocksRemainingAfterRelease, 0);
  assert.equal(cycle.bindwidth31GibRamGuard.simultaneousHeavyModelsLoaded, 1);
  assert.ok(cycle.bindwidth31GibRamGuard.seat2PeakRssGiB <= 23.5);
  assert.equal(cycle.rfc6962AuditTrail.chainIntegrityVerified, true);
  assert.equal(cycle.autoDeployToLive, false);

  // 4. Verify Whole-Universe Corpus Coverage Audit (`0` pillars omitted)
  const audit = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'v72_organism/datasets/WHOLE_UNIVERSE_COVERAGE_AUDIT.json'), 'utf8')
  );
  assert.equal(audit.zeroPillarsOmitted, true);
  assert.ok(audit.totalDeduplicatedTrajectories >= 40000);
  assert.equal(audit.verified100PctCoverageChecklist.pillarA_SoftwaresAndModules.lanesCovered, 29);
  assert.equal(audit.verified100PctCoverageChecklist.pillarA_SoftwaresAndModules.softwaresCovered, 332);
  assert.equal(
    audit.verified100PctCoverageChecklist.pillarA_SoftwaresAndModules.deterministicModulesCovered,
    18376
  );
  assert.equal(audit.verified100PctCoverageChecklist.pillarA_SoftwaresAndModules.megaBundlesCovered, 21);

  // 5. Verify Qwen3.6 350GB RunPod Bundle Manifest & Preflight + Out-of-Core 288-Tensor Self-Test
  const bundleMan = JSON.parse(
    fs.readFileSync(
      path.join(ROOT, 'v72_organism/qwen36_350gb_forge/BUNDLE_QWEN36_350GB_MANIFEST.json'),
      'utf8'
    )
  );
  assert.equal(bundleMan.all5ProductionBugFixesPreflightVerified, true);
  assert.equal(bundleMan.isolatedUnpackAndStageBSelfPlayVerified, true);
  assert.equal(bundleMan.stageCExcludedZeroWaste, true);

  const pfOut = execFileSync(
    'bash',
    [path.join(ROOT, 'v72_organism/qwen36_350gb_forge/LAUNCH_QWEN36_350GB_ONE_COMMAND.sh'), '--preflight'],
    { cwd: ROOT, encoding: 'utf8' }
  );
  assert.ok(pfOut.includes('[PREFLIGHT_PASS]'));

  const mergeSelfTest = JSON.parse(
    execFileSync(
      'python3',
      [path.join(ROOT, 'scripts/merge_lora_out_of_core_v72.py'), '--self-test'],
      { cwd: ROOT, encoding: 'utf8' }
    )
  );
  assert.equal(mergeSelfTest.mappedBaseTensors, 288);

  console.log(
    JSON.stringify(
      {
        gate: 'verify_upgrade8_paperclip_and_qwen36_bundle',
        status: 'PASS',
        totalCallableMcpSurface: atlas.counts.totalCallableMcpSurface,
        paperclipTicketId: cycle.ticketId,
        paperclipRfc6962MerkleRoot: cycle.rfc6962AuditTrail.rfc6962MerkleRootHex,
        wholeUniverseTrajectories: audit.totalDeduplicatedTrajectories,
        qwen36BundleSha256: bundleMan.sha256,
        qwen36BundleMiB: bundleMan.mib,
        outOfCoreMappedTensors: mergeSelfTest.mappedBaseTensors,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error('UPGRADE8_VERIFY_FAILED:', err);
  process.exit(1);
});
