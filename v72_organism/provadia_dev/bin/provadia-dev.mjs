#!/usr/bin/env node
// ==============================================================================
// PROVADIA v72.0.0 — `provadia-dev`: Sovereign Antigravity-Replacement Operator CLI
// File: v72_organism/provadia_dev/bin/provadia-dev.mjs (Node 22 ESM, executable)
//
// Usage:
//   provadia-dev "<plain-English instruction>"
//   provadia-dev plan "<instruction>"
//   provadia-dev run "<instruction>" [--job-id <id>] [--target <relPath>] [--inject-bug] [--json]
//   provadia-dev status [job_id] [--json]
//   provadia-dev diff <job_id>
//   provadia-dev test <job_id_or_test_path>
//   provadia-dev screenshot <job_id_or_html_rel_path> [--out <png_path>]
//   provadia-dev approve <job_id> --confirm-founder
//   provadia-dev rollback <job_id>
//   provadia-dev atlas [summary|lookupModule|listBySector|resolveDependencyGraph|verifyToolExists] [arg]
//   provadia-dev model-switch [list|<preset_or_gguf_path>]
//   provadia-dev cockpit [--port 4772]
//
// Active Locks: FOUNDER_LIVE_CHECKOUT_GATE=REHEARSAL | signAllowed:false | customBridgeFrozen:true
//               STRICT_MODULE_BOUNDARY:true | $0.00/mo | Zero paid APIs | autoDeployToLive:false
// Sole Credit: "A PROVADIA Production."
// ==============================================================================

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { ProvadiaWholeOrganismMcpBus } from '../../kernel/provadia-whole-organism-mcp-bus.mjs';
import * as VisionDock from '../../vision/index.mjs';
import { getActiveModelState } from '../core/backend_router.mjs';
import {
  approveProvadiaDevJob,
  formatHumanReadableJobSummary,
  getSelfAtlasHealthStrip,
  listProvadiaDevJobs,
  loadProvadiaDevJob,
  planProvadiaDevTask,
  rollbackProvadiaDevJob,
  runHeadlessChromiumScreenshotAndAudit,
  runProvadiaDevTask,
  switchActiveBrainModel,
} from '../core/engine.mjs';
import {
  DEFAULT_REPO_ROOT,
  scanForSecretsAndForbiddenTokens,
} from '../core/firewall_and_auth.mjs';

const THIS_DIR = path.dirname(fileURLToPath(import.meta.url));
const KNOWN_COMMANDS = new Set([
  'plan',
  'run',
  'status',
  'diff',
  'test',
  'screenshot',
  'approve',
  'rollback',
  'atlas',
  'model-switch',
  'cockpit',
  'help',
  '--help',
  '-h',
]);

function parseFlagValue(args, flag, fallback = null) {
  const idx = args.indexOf(flag);
  if (idx !== -1 && args[idx + 1] && !args[idx + 1].startsWith('--')) {
    return args[idx + 1];
  }
  return fallback;
}

function stripFlags(args) {
  const positional = [];
  for (let i = 0; i < args.length; i += 1) {
    const a = args[i];
    if (a === '--job-id' || a === '--target' || a === '--out' || a === '--port') {
      i += 1;
      continue;
    }
    if (a.startsWith('--')) continue;
    positional.push(a);
  }
  return positional;
}

function printHelp() {
  console.log(
    [
      'PROVADIA-DEV v72.0.0 — Sovereign Antigravity-Replacement CLI & Founder Operator',
      'Usage:',
      '  provadia-dev "<plain-English instruction>"',
      '  provadia-dev plan "<instruction>" [--target <relPath>] [--json]',
      '  provadia-dev run "<instruction>" [--job-id <id>] [--target <relPath>] [--inject-bug] [--json]',
      '  provadia-dev status [job_id] [--json]',
      '  provadia-dev diff <job_id>',
      '  provadia-dev test <job_id_or_path>',
      '  provadia-dev screenshot <job_id_or_html_rel_path> [--out <png_path>]',
      '  provadia-dev approve <job_id> --confirm-founder',
      '  provadia-dev rollback <job_id> [--clean-sandbox]',
      '  provadia-dev atlas [summary|lookupModule|listBySector|resolveDependencyGraph|verifyToolExists] [arg]',
      '  provadia-dev model-switch [list|<preset_id_or_gguf_path>]',
      '  provadia-dev cockpit [--port 4772]',
      '',
      'Constitutional Locks: REHEARSAL | signAllowed=false | customBridgeFrozen=true | autoDeployToLive=false | $0.00/mo',
      'A PROVADIA Production.',
    ].join('\n')
  );
}

async function main() {
  const rawArgs = process.argv.slice(2);
  if (rawArgs.length === 0 || rawArgs[0] === 'help' || rawArgs[0] === '--help' || rawArgs[0] === '-h') {
    printHelp();
    return;
  }

  const jsonMode = rawArgs.includes('--json');
  const first = rawArgs[0];

  // Plain-English direct task runner: `provadia-dev "your instruction"`
  const command = KNOWN_COMMANDS.has(first) ? first : 'run';
  const rest = KNOWN_COMMANDS.has(first) ? rawArgs.slice(1) : rawArgs;

  if (command === 'plan') {
    const targetRelPath = parseFlagValue(rest, '--target', null);
    const instruction = stripFlags(rest).join(' ').trim();
    const plan = planProvadiaDevTask(instruction, { repoRoot: DEFAULT_REPO_ROOT, targetRelPath });
    if (jsonMode) {
      console.log(JSON.stringify(plan, null, 2));
    } else {
      console.log(
        [
          `[PROVADIA-DEV PLAN] Mode=${plan.mode} · TargetSoftware=#${plan.resolvedSoftwareId} (${plan.elapsedMs} ms)`,
          `Self-Atlas : ${plan.atlasContext.counts.mountedLanes} Lanes · ${plan.atlasContext.counts.totalSoftwares} Softwares · ${plan.atlasContext.counts.totalModules} Modules (sha256=${plan.atlasContext.snapshotSha256.slice(0, 16)}...)`,
          `HDC Recall : ${plan.hdcContext.recallElapsedMs} ms · Top hit=${plan.hdcContext.topEntities[0]?.id || 'N/A'}`,
          `Active GGUF: ${plan.activeBrain.label}`,
          '5-Role DAG :',
          ...plan.plannerDag.stages.map((s) => `  ${s.stepIndex}. [${s.role}] ${s.action}`),
        ].join('\n')
      );
    }
    return;
  }

  if (command === 'run') {
    const jobId = parseFlagValue(rest, '--job-id', null);
    const targetRelPath = parseFlagValue(rest, '--target', null);
    const injectBugForRepairProof = rest.includes('--inject-bug');
    const instruction = stripFlags(rest).join(' ').trim();
    const manifest = await runProvadiaDevTask(instruction, {
      repoRoot: DEFAULT_REPO_ROOT,
      jobId,
      targetRelPath,
      injectBugForRepairProof,
    });
    if (jsonMode) {
      console.log(JSON.stringify(manifest, null, 2));
    } else {
      console.log(formatHumanReadableJobSummary(manifest));
    }
    if (!manifest.approvalCard.verification.overallPass) {
      process.exit(1);
    }
    return;
  }

  if (command === 'status') {
    const pos = stripFlags(rest);
    if (pos.length > 0) {
      const { manifest } = loadProvadiaDevJob(pos[0], DEFAULT_REPO_ROOT);
      if (jsonMode) console.log(JSON.stringify(manifest, null, 2));
      else console.log(formatHumanReadableJobSummary(manifest));
      return;
    }
    const health = getSelfAtlasHealthStrip(DEFAULT_REPO_ROOT);
    const jobs = listProvadiaDevJobs(DEFAULT_REPO_ROOT).map((j) => ({
      jobId: j.jobId,
      approvalState: j.approvalState,
      mode: j.mode,
      changedFiles: j.changedFiles,
      merkleRoot: j.rfc6962MerkleReceipt?.merkleRootSha256,
      createdAtUtc: j.createdAtUtc,
    }));
    if (jsonMode) {
      console.log(JSON.stringify({ health, jobs }, null, 2));
    } else {
      console.log(
        [
          `[PROVADIA-DEV STATUS] ${health.lanes} Lanes · ${health.softwares} Softwares · ${health.deterministicModules} Deterministic Modules · ${health.stagedShowrooms} Showrooms`,
          `Active Brain : ${health.activeBrainGguf.label} (${health.activeBrainGguf.relativePath})`,
          `Disk Free    : ${health.diskFreeGib} GiB / ${health.diskTotalGib} GiB · HDC Entities: ${health.hdcEntities} · RFC-6962 Episodes: ${health.rfc6962Episodes}`,
          `Locks        : checkoutGate=${health.constitutionalLocks.checkoutGate} | signAllowed=${health.constitutionalLocks.signAllowed} | autoDeployToLive=${health.constitutionalLocks.autoDeployToLive}`,
          `Tracked Jobs : ${jobs.length}`,
          ...jobs.slice(0, 12).map((j) => `  - ${j.jobId} [${j.approvalState}] (${j.mode}) merkle=${String(j.merkleRoot || '').slice(0, 16)}...`),
        ].join('\n')
      );
    }
    return;
  }

  if (command === 'diff') {
    const jobId = stripFlags(rest)[0];
    if (!jobId) throw new Error('Usage: provadia-dev diff <job_id>');
    const { manifest, patchDiff } = loadProvadiaDevJob(jobId, DEFAULT_REPO_ROOT);
    if (jsonMode) {
      console.log(JSON.stringify({ jobId, diffStats: manifest.diffStats, fileDiffs: manifest.fileDiffs, patchDiff }, null, 2));
    } else {
      console.log(`# Job ${jobId} (+${manifest.diffStats.insertions}/-${manifest.diffStats.deletions} across ${manifest.diffStats.filesChanged} file(s))\n`);
      console.log(patchDiff);
    }
    return;
  }

  if (command === 'test') {
    const target = stripFlags(rest)[0];
    if (!target) throw new Error('Usage: provadia-dev test <job_id_or_path>');
    const jobCandidatePath = path.join(DEFAULT_REPO_ROOT, 'v72_organism/provadia_dev/jobs', target, 'job_manifest.json');
    if (fs.existsSync(jobCandidatePath)) {
      const { manifest, patchDiff } = loadProvadiaDevJob(target, DEFAULT_REPO_ROOT);
      const scan = scanForSecretsAndForbiddenTokens(patchDiff, { checkSourceHygiene: true });
      let retestOk = scan.passed;
      if (manifest.mode === 'SANDBOX_UTILITY_CODEGEN_AND_REPAIR') {
        const testFile = path.join(DEFAULT_REPO_ROOT, 'v72_organism/sandbox_generated', target, 'module.test.mjs');
        if (fs.existsSync(testFile)) {
          const proc = spawnSync(process.execPath, ['--test', testFile], { encoding: 'utf8' });
          retestOk = retestOk && proc.status === 0;
        }
      }
      const out = {
        ok: retestOk,
        jobId: target,
        secretAndHygieneScanPassed: scan.passed,
        recordedOverallPass: manifest.approvalCard.verification.overallPass,
      };
      console.log(JSON.stringify(out, null, 2));
      if (!retestOk) process.exit(1);
      return;
    }
    const absTarget = path.resolve(DEFAULT_REPO_ROOT, target);
    const proc = spawnSync(process.execPath, ['--test', absTarget], { stdio: 'inherit' });
    process.exit(proc.status ?? 1);
  }

  if (command === 'screenshot') {
    const target = stripFlags(rest)[0];
    if (!target) throw new Error('Usage: provadia-dev screenshot <job_id_or_html_rel_path> [--out <png_path>]');
    const jobManifestFile = path.join(DEFAULT_REPO_ROOT, 'v72_organism/provadia_dev/jobs', target, 'job_manifest.json');
    if (fs.existsSync(jobManifestFile)) {
      const { manifest } = loadProvadiaDevJob(target, DEFAULT_REPO_ROOT);
      console.log(JSON.stringify({ ok: true, jobId: target, screenshots: manifest.screenshots }, null, 2));
      return;
    }
    const outPng =
      parseFlagValue(rest, '--out', null) ||
      path.join(DEFAULT_REPO_ROOT, 'v72_organism/provadia_dev/jobs/_adhoc_screenshots', `shot_${Date.now()}.png`);
    const shot = await runHeadlessChromiumScreenshotAndAudit({
      urlRelPath: target,
      repoRoot: DEFAULT_REPO_ROOT,
      screenshotOutPath: outPng,
    });
    const vision = VisionDock.inspectVisualFrames60sAt1Fps({
      framesOrPngPaths: [shot.screenshotPath],
    });
    console.log(JSON.stringify({ ok: shot.ok && vision.ok, screenshot: shot, gemma4Vision: vision }, null, 2));
    if (!shot.ok) process.exit(1);
    return;
  }

  if (command === 'approve') {
    const jobId = stripFlags(rest)[0];
    if (!jobId) throw new Error('Usage: provadia-dev approve <job_id> --confirm-founder');
    const confirmFounder = rest.includes('--confirm-founder');
    const res = approveProvadiaDevJob(jobId, { confirmFounder, repoRoot: DEFAULT_REPO_ROOT });
    console.log(JSON.stringify(res, null, 2));
    return;
  }

  if (command === 'rollback') {
    const jobId = stripFlags(rest)[0];
    if (!jobId) throw new Error('Usage: provadia-dev rollback <job_id>');
    const res = rollbackProvadiaDevJob(jobId, {
      removeSandboxGenerated: rest.includes('--clean-sandbox'),
      repoRoot: DEFAULT_REPO_ROOT,
    });
    console.log(JSON.stringify(res, null, 2));
    return;
  }

  if (command === 'atlas') {
    const pos = stripFlags(rest);
    const action = pos[0] || 'summary';
    const arg = pos[1] || '';
    const bus = new ProvadiaWholeOrganismMcpBus(DEFAULT_REPO_ROOT);
    const res = bus.callMcpTool('atlas.query', {
      action,
      id: arg,
      moduleId: arg,
      sector: arg,
      softwareId: Number.isFinite(Number(arg)) && arg !== '' ? Number(arg) : arg,
      toolName: arg,
      prevHash: arg,
    });
    console.log(JSON.stringify(res, null, 2));
    return;
  }

  if (command === 'model-switch') {
    const pos = stripFlags(rest);
    if (pos.length === 0 || pos[0] === 'list') {
      console.log(JSON.stringify(getActiveModelState(DEFAULT_REPO_ROOT), null, 2));
      return;
    }
    const res = switchActiveBrainModel(pos[0], { repoRoot: DEFAULT_REPO_ROOT });
    console.log(JSON.stringify(res, null, 2));
    return;
  }

  if (command === 'cockpit') {
    const port = Number(parseFlagValue(rest, '--port', '4772'));
    const serverMod = await import(path.join(THIS_DIR, '../cockpit/server.mjs'));
    await serverMod.startFounderCockpitServer({ port, repoRoot: DEFAULT_REPO_ROOT });
  }
}

main().catch((err) => {
  console.error(`PROVADIA_DEV_ERROR: ${err.message}`);
  process.exit(1);
});
