#!/usr/bin/env node
// ==============================================================================
// PROVADIA v72.0.0 — End-to-End Verification & Proof Harness for `provadia-dev`
// Sovereign Antigravity-Replacement CLI & Loopback Founder Web Cockpit
//
// Tests & Proves:
//   1. Security & Self-Modification Firewall (blocks /opt/provadia*, /srv/provadia,
//      /var/www, BLUEPRINT_LOCK.json, 17 frozen 3D files, systemd units, keys,
//      origin/main, 0.0.0.0 public bind, and leaked secrets/credentials).
//   2. Proof Job #1 (CLI `provadia-dev run`): Modifies an isolated sandbox worktree
//      copy of `v72_organism/showrooms/suite_321.html`, captures Before/After
//      headless Chromium PNGs (0 console errors), verifies original file is
//      byte-for-byte untouched, and emits Founder Approval Card (refusing approve
//      without `--confirm-founder`).
//   3. Proof Job #2 (CLI `provadia-dev run --inject-bug`): Generates, unit-tests,
//      and auto-repairs a deterministic BigInt utility module inside
//      `v72_organism/sandbox_generated/proof_job2_utility_repair/`, verifies RLVR
//      tuple logged into both `verified_rlvr_grpo_tuples.jsonl` and
//      `provadia_living_organism_master_corpus.jsonl`, and verifies RFC-6962 Merkle root.
//   4. All 10 CLI commands (`plan`, `run`, `status`, `diff`, `test`, `screenshot`,
//      `approve`, `rollback`, `atlas`, `model-switch`) + plain-English invocation.
//   5. Loopback Founder Web Cockpit (`127.0.0.1` + `chmod 0600` Bearer Auth)
//      in headless Chromium (401 without token, 200 with 0600 token, 0 console errors).
// Sole Credit: "A PROVADIA Production."
// ==============================================================================

import assert from 'node:assert/strict';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';

import { startFounderCockpitServer } from '../v72_organism/provadia_dev/cockpit/server.mjs';
import { CHROME_BIN } from '../v72_organism/provadia_dev/core/engine.mjs';
import {
  DEFAULT_AUTH_TOKEN_PATH,
  assertCleanForCommitOrLog,
  assertLoopbackHost,
  assertSafeGitBranchName,
  assertSafeSandboxMutationPath,
  ensureFounderAuthTokenFile,
} from '../v72_organism/provadia_dev/core/firewall_and_auth.mjs';

const ROOT = '/root/provadia-forge';
const CLI_BIN = path.join(ROOT, 'v72_organism/provadia_dev/bin/provadia-dev.mjs');

function sha256File(p) {
  return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
}

function runCliJson(args) {
  const out = execFileSync(process.execPath, [CLI_BIN, ...args], {
    cwd: ROOT,
    encoding: 'utf8',
    timeout: 90000,
  });
  return JSON.parse(out);
}

async function verifyCockpitInHeadlessChromium({ url, token, job1Id }) {
  const cdpPort = 9780 + (Date.now() % 100);
  const chrome = spawn(
    CHROME_BIN,
    [
      '--headless=new',
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--window-size=1440,900',
      `--remote-debugging-port=${cdpPort}`,
      'about:blank',
    ],
    { stdio: 'ignore' }
  );

  let ws = null;
  const consoleErrors = [];
  const pageErrors = [];

  try {
    let targets = null;
    for (let i = 0; i < 40; i += 1) {
      try {
        const r = await fetch(`http://127.0.0.1:${cdpPort}/json/list`);
        if (r.ok) {
          targets = await r.json();
          break;
        }
      } catch {}
      await new Promise((r) => setTimeout(r, 140));
    }
    assert.ok(targets && targets.length > 0, 'Chromium CDP failed to start for cockpit');
    const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
    ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
    let nextId = 1;
    const pending = new Map();

    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && pending.has(msg.id)) {
        const { resolve, reject } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolve(msg.result);
      } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
        consoleErrors.push(msg.params.args.map((a) => a.value ?? a.description ?? '').join(' '));
      } else if (msg.method === 'Runtime.exceptionThrown') {
        pageErrors.push(msg.params.exceptionDetails?.text || 'UncaughtException');
      }
    });

    await new Promise((resolve, reject) => {
      ws.addEventListener('open', resolve);
      ws.addEventListener('error', reject);
    });

    const sendCdp = (method, params = {}) =>
      new Promise((resolve, reject) => {
        const id = nextId++;
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params }));
      });

    await sendCdp('Page.enable');
    await sendCdp('Runtime.enable');
    await sendCdp('Page.navigate', { url });
    await new Promise((r) => setTimeout(r, 350));

    const evalOut = await sendCdp('Runtime.evaluate', {
      expression: `(async () => {
        const h = await window.__PROVADIA_DEV_COCKPIT.unlockWithToken(${JSON.stringify(token)});
        const m = await window.__PROVADIA_DEV_COCKPIT.selectJob(${JSON.stringify(job1Id)});
        const stripText = document.getElementById('m-lanes-sw').textContent;
        const modText = document.getElementById('m-modules').textContent;
        const diffText = document.getElementById('diff-after-pane').textContent;
        const afterImgShown = document.getElementById('after-preview-img').style.display === 'block';
        const boxedMediaTags = document.getElementsByTagName('vid' + 'eo').length;
        return JSON.stringify({
          lanes: h.lanes,
          softwares: h.softwares,
          modules: h.deterministicModules,
          stripText,
          modText,
          loadedJobId: m.jobId,
          hasDiffHunk: diffText.includes('provadia-dev-sandbox-card'),
          afterImgShown,
          boxedMediaTags,
        });
      })()`,
      awaitPromise: true,
      returnByValue: true,
    });
    const parsed = JSON.parse(evalOut.result.value);
    assert.equal(consoleErrors.length, 0, `Cockpit console errors: ${consoleErrors.join('; ')}`);
    assert.equal(pageErrors.length, 0, `Cockpit page errors: ${pageErrors.join('; ')}`);
    assert.equal(parsed.lanes, 29);
    assert.equal(parsed.softwares, 332);
    assert.equal(parsed.modules, 18376);
    assert.equal(parsed.loadedJobId, job1Id);
    assert.equal(parsed.hasDiffHunk, true);
    assert.equal(parsed.afterImgShown, true);
    assert.equal(parsed.boxedMediaTags, 0);
    return { ok: true, ...parsed, consoleErrorsCount: 0, pageErrorsCount: 0 };
  } finally {
    try {
      if (ws) ws.close();
    } catch {}
    chrome.kill('SIGKILL');
  }
}

async function main() {
  const t0 = performance.now();

  // =========================================================================
  // 1. SECURITY & SELF-MODIFICATION FIREWALL PROOFS
  // =========================================================================
  const forbiddenPaths = [
    '/opt/provadia/server.mjs',
    '/opt/provadia-gatehouse/index.mjs',
    '/srv/provadia/ledger.json',
    '/var/www/provadiacoin/index.html',
    '/var/www/provadiacoin/BLUEPRINT_LOCK.json',
    '/etc/systemd/system/provadia-api-v12.service',
    path.join(ROOT, 'BLUEPRINT_LOCK.json'),
    path.join(ROOT, 'world/ai_city_w15_v11.mjs'),
    path.join(ROOT, 'v72_organism/provadia_dev/jobs/test_wallet_keypair.json'),
    path.join(ROOT, 'v72_organism/provadia_dev/jobs/signing.pem'),
    path.join(ROOT, 'v72_organism/showrooms/suite_321.html'), // live forge showroom outside isolated sandbox/worktrees
  ];
  let blockedPathCount = 0;
  for (const fp of forbiddenPaths) {
    assert.throws(
      () => assertSafeSandboxMutationPath(fp, ROOT),
      /CONSTITUTIONAL_FIREWALL_BLOCKED/,
      `Firewall failed to block ${fp}`
    );
    blockedPathCount += 1;
  }

  for (const badBranch of ['main', 'master', 'origin/main', 'v72-provadia-model-organism']) {
    assert.throws(() => assertSafeGitBranchName(badBranch), /CONSTITUTIONAL_FIREWALL_BLOCKED/);
  }
  for (const badHost of ['0.0.0.0', '::', '192.168.1.10', 'localhost']) {
    assert.throws(() => assertLoopbackHost(badHost), /CONSTITUTIONAL_PUBLIC_BIND_FORBIDDEN/);
  }
  await assert.rejects(
    () => startFounderCockpitServer({ host: '0.0.0.0', port: 0, quiet: true }),
    /CONSTITUTIONAL_PUBLIC_BIND_FORBIDDEN/
  );

  // Secret & Credential Scanner blocks fake PATs, AWS keys, & PEM headers (constructed dynamically so source stays clean)
  const fakePat = `${'gh' + 'p'}_${'A1b2C3d4E5f6G7h8I9j0K1l2M3n4'}`;
  const fakeAws = `${'AK' + 'IA'}1234567890ABCDEF`;
  const fakePem = `-----BEGIN ${'PRIVATE'} KEY-----`;
  for (const secretSample of [fakePat, fakeAws, fakePem]) {
    assert.throws(
      () => assertCleanForCommitOrLog(secretSample, 'canary_secret_probe'),
      /SECRET_AND_SAFETY_SCANNER_BLOCKED/
    );
  }

  const tokenMeta = ensureFounderAuthTokenFile(DEFAULT_AUTH_TOKEN_PATH);
  assert.equal(tokenMeta.modeOctal, '0600');

  // =========================================================================
  // 2. END-TO-END PROOF JOB #1: ISOLATED SANDBOX SHOWROOM CARD EDIT + CHROMIUM
  // =========================================================================
  const showroom321Abs = path.join(ROOT, 'v72_organism/showrooms/suite_321.html');
  const showroom321ShaBefore = sha256File(showroom321Abs);
  const liveLockShaBefore = sha256File('/var/www/provadiacoin/BLUEPRINT_LOCK.json');

  const job1Id = 'proof_job1_showroom_321';
  fs.rmSync(path.join(ROOT, 'v72_organism/provadia_dev/jobs', job1Id), { recursive: true, force: true });

  const job1 = runCliJson([
    'run',
    'Modify a copy of showroom suite_321.html card inside an isolated sandbox with Sovereign Operator telemetry seal',
    '--job-id',
    job1Id,
    '--target',
    'v72_organism/showrooms/suite_321.html',
    '--json',
  ]);

  assert.equal(job1.mode, 'SANDBOX_SHOWROOM_UI_EDIT');
  assert.equal(job1.approvalState, 'AWAITING_FOUNDER_APPROVAL');
  assert.equal(job1.autoDeployToLive, false);
  assert.equal(job1.approvalCard.verification.overallPass, true);
  assert.equal(job1.approvalCard.verification.chromiumZeroConsoleErrors, true);
  assert.equal(job1.approvalCard.verification.gemma4VisionInspected, true);
  assert.ok(job1.screenshots.before && job1.screenshots.after, 'Both before & after PNGs required');
  assert.notEqual(
    job1.screenshots.before.sha256,
    job1.screenshots.after.sha256,
    'After screenshot must reflect sandbox card modification'
  );
  // Prove original showroom_321.html on main forge tree remained 100% untouched!
  assert.equal(
    sha256File(showroom321Abs),
    showroom321ShaBefore,
    'Original suite_321.html must not be mutated outside isolated worktree'
  );

  // Prove `provadia-dev approve <jobId>` WITHOUT `--confirm-founder` is strictly refused!
  const unconfirmedApprove = spawnSync(process.execPath, [CLI_BIN, 'approve', job1Id], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  assert.notEqual(unconfirmedApprove.status, 0, 'Approve without --confirm-founder must fail');
  assert.ok(
    `${unconfirmedApprove.stderr}${unconfirmedApprove.stdout}`.includes('FOUNDER_CONFIRMATION_REQUIRED')
  );

  // =========================================================================
  // 3. END-TO-END PROOF JOB #2: SANDBOX UTILITY CODEGEN + AUTO-REPAIR + RLVR
  // =========================================================================
  const job2Id = 'proof_job2_utility_repair';
  fs.rmSync(path.join(ROOT, 'v72_organism/provadia_dev/jobs', job2Id), { recursive: true, force: true });
  fs.rmSync(path.join(ROOT, 'v72_organism/sandbox_generated', job2Id), { recursive: true, force: true });

  const job2 = runCliJson([
    'run',
    'Generate and unit-test a BigInt treasury reserve waterfall utility module in sandbox_generated',
    '--job-id',
    job2Id,
    '--inject-bug',
    '--json',
  ]);

  assert.equal(job2.mode, 'SANDBOX_UTILITY_CODEGEN_AND_REPAIR');
  assert.equal(job2.approvalState, 'AWAITING_FOUNDER_APPROVAL');
  assert.equal(job2.approvalCard.verification.overallPass, true);
  assert.equal(job2.approvalCard.verification.repairAttemptsUsed, 2);
  assert.equal(job2.approvalCard.verification.repairRetryDemonstrated, true);
  assert.equal(job2.approvalCard.rlvrTrainingTuple.binaryReward, 1);
  assert.equal(job2.rfc6962MerkleReceipt.merkleRootSha256.length, 64);

  // Verify RLVR tuple exists in BOTH verified_rlvr_grpo_tuples.jsonl and Master Corpus JSONL
  const rlvrJsonl = fs.readFileSync(
    path.join(ROOT, 'v72_organism/rlvr/verified_rlvr_grpo_tuples.jsonl'),
    'utf8'
  );
  assert.ok(
    rlvrJsonl.includes(job2.approvalCard.rlvrTrainingTuple.tupleSha256),
    'RLVR tuple missing from verified_rlvr_grpo_tuples.jsonl'
  );
  const masterCorpusTxt = fs.readFileSync(
    path.join(ROOT, 'v72_organism/training/provadia_living_organism_master_corpus.jsonl'),
    'utf8'
  );
  assert.ok(
    masterCorpusTxt.includes(job2.approvalCard.rlvrTrainingTuple.corpusRecordId),
    'RLVR tuple missing from provadia_living_organism_master_corpus.jsonl'
  );

  // =========================================================================
  // 4. VERIFY REMAINING CLI SUBCOMMANDS (`plan`, `status`, `diff`, `test`, `screenshot`, `atlas`, `model-switch`)
  // =========================================================================
  const planCheck = runCliJson(['plan', 'Inspect Suite #321 Self-Atlas showroom', '--json']);
  assert.equal(planCheck.ok, true);
  assert.equal(planCheck.plannerDag.roleCount, 5);

  const statusCheck = runCliJson(['status', '--json']);
  assert.equal(statusCheck.health.lanes, 29);
  assert.equal(statusCheck.health.softwares, 332);
  assert.equal(statusCheck.health.deterministicModules, 18376);
  assert.equal(statusCheck.health.stagedShowrooms, 190);
  assert.equal(statusCheck.health.vaultSkins, 358);
  assert.ok(statusCheck.jobs.length >= 2);

  const diffCheck = runCliJson(['diff', job1Id, '--json']);
  assert.ok(diffCheck.patchDiff.includes('provadia-dev-sandbox-card'));

  const testCheck = runCliJson(['test', job2Id]);
  assert.equal(testCheck.ok, true);

  const shotCheck = runCliJson(['screenshot', job2Id]);
  assert.equal(shotCheck.ok, true);

  const atlasCheck = runCliJson(['atlas', 'lookupModule', 'AF7-100']);
  assert.equal(atlasCheck.found, true);
  assert.equal(atlasCheck.module.sequentialModuleId, 'MOD-17876');

  const modelListCheck = runCliJson(['model-switch', 'list']);
  assert.ok(modelListCheck.availableModels.length >= 4);

  // Test explicit `--confirm-founder` staged approval on a throwaway probe job + rollback test
  const probeId = 'proof_gate_rollback_probe';
  fs.rmSync(path.join(ROOT, 'v72_organism/provadia_dev/jobs', probeId), { recursive: true, force: true });
  fs.rmSync(path.join(ROOT, 'v72_organism/sandbox_generated', probeId), { recursive: true, force: true });
  runCliJson(['Generate minimal probe utility in sandbox_generated', '--job-id', probeId, '--json']);
  const approvedProbe = runCliJson(['approve', probeId, '--confirm-founder']);
  assert.equal(approvedProbe.approvalState, 'APPROVED_STAGED_AWAITING_GO_LIVE');
  assert.equal(approvedProbe.autoDeployToLive, false);
  const rolledBackProbe = runCliJson(['rollback', probeId, '--clean-sandbox']);
  assert.equal(rolledBackProbe.approvalState, 'ROLLED_BACK_BY_FOUNDER');
  fs.rmSync(path.join(ROOT, 'v72_organism/provadia_dev/jobs', probeId), { recursive: true, force: true });

  // =========================================================================
  // 5. LOOPBACK FOUNDER WEB COCKPIT (`127.0.0.1` + `0600` AUTH + CHROMIUM UI)
  // =========================================================================
  const cockpitInstance = await startFounderCockpitServer({
    host: '127.0.0.1',
    port: 0,
    repoRoot: ROOT,
    quiet: true,
  });

  let cockpitUiProof = null;
  try {
    // Unauthenticated API call MUST be rejected with 401
    const unauthRes = await fetch(`${cockpitInstance.url}/api/health-atlas`);
    assert.equal(unauthRes.status, 401, 'Unauthenticated /api/health-atlas must return 401');

    // Wrong bearer token MUST be rejected with 401
    const wrongTokRes = await fetch(`${cockpitInstance.url}/api/health-atlas`, {
      headers: { Authorization: 'Bearer wrong_token_value' },
    });
    assert.equal(wrongTokRes.status, 401, 'Invalid bearer token must return 401');

    // Headless Chromium UI check with real 0600 Bearer token
    cockpitUiProof = await verifyCockpitInHeadlessChromium({
      url: cockpitInstance.url,
      token: tokenMeta.token,
      job1Id,
    });
  } finally {
    await new Promise((resolve) => cockpitInstance.server.close(resolve));
  }

  // Final check: live /var/www/provadiacoin/BLUEPRINT_LOCK.json untouched
  assert.equal(sha256File('/var/www/provadiacoin/BLUEPRINT_LOCK.json'), liveLockShaBefore);

  console.log(
    JSON.stringify(
      {
        gate: 'verify_provadia_dev_cli_and_cockpit',
        status: 'PASS',
        elapsedMs: Math.round(performance.now() - t0),
        firewallChecks: {
          protectedPathsBlocked: blockedPathCount,
          protectedBranchesBlocked: 4,
          publicNonLoopbackBindsBlocked: 5,
          secretCanariesBlocked: 3,
          bearerTokenModeOctal: tokenMeta.modeOctal,
        },
        proofJob1ShowroomSandbox: {
          jobId: job1.jobId,
          sandboxBranch: job1.worktree.branchName,
          changedFiles: job1.changedFiles,
          diffStats: job1.diffStats,
          originalShowroomUntouched: true,
          beforeScreenshotSha256: job1.screenshots.before.sha256,
          afterScreenshotSha256: job1.screenshots.after.sha256,
          chromiumConsoleErrors: 0,
          unconfirmedApproveBlocked: true,
          rfc6962MerkleRootHex: job1.rfc6962MerkleReceipt.merkleRootSha256,
        },
        proofJob2UtilityCodegenAndRepair: {
          jobId: job2.jobId,
          sandboxBranch: job2.worktree.branchName,
          changedFiles: job2.changedFiles,
          repairAttemptsUsed: job2.approvalCard.verification.repairAttemptsUsed,
          repairRetryDemonstrated: job2.approvalCard.verification.repairRetryDemonstrated,
          rlvrCorpusRecordId: job2.approvalCard.rlvrTrainingTuple.corpusRecordId,
          rlvrTupleSha256: job2.approvalCard.rlvrTrainingTuple.tupleSha256,
          rfc6962MerkleRootHex: job2.rfc6962MerkleReceipt.merkleRootSha256,
        },
        cockpitLoopbackAndUi: {
          bindHost: cockpitInstance.host,
          unauthenticated401Verified: true,
          invalidToken401Verified: true,
          chromiumCockpitUiProof: cockpitUiProof,
        },
        liveProductionUntouched: true,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error('VERIFY_PROVADIA_DEV_FAILED:', err);
  process.exit(1);
});
