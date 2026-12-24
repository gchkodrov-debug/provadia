#!/usr/bin/env node
// PROVADIA v79.0.0-LIVE — Sovereign Director Supervisor Unit & Constitutional Firewall Test Suite
// File: /opt/provadia/v79/test_sovereign_director_supervisor.mjs
// Tests:
//  1. Mandatory LEARNING_DRY_RUN boot default & >=20 Founder-approved learnings gate for AUTONOMOUS
//  2. Zero-token SHA-256 idle watcher (idle <=180s skip & unchanged thread hash => SKIPPED_NO_CHANGE, 0 tokens)
//  3. LEARNING_DRY_RUN zero-mutation enforcement
//  4. AUTONOMOUS OBVIOUS && CLEAR && SAFE 3-gate unblock + negative gate hold
//  5. Constitutional Firewall HOLD_FOR_FOUNDER + SSE alert across ALL 17 BLUEPRINT_LOCK.json frozen files,
//     /opt/provadia/secrets/, prod deploys/DB drops, Chain 777111/Solana signing, and paid GPU/RunPod spend
//  6. scanThreads() precedent extraction + learnings-never-widen-security guarantee
//  7. Append-only SHA-256 audit chain integrity + Cloudroom Apache-2.0 mirror telemetry lock check
// A PROVADIA Production.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  DIRECTOR_MODES,
  SovereignDirectorSupervisor,
  verifyAuditChain,
} from '/root/provadia-forge/src/sovereign_director_supervisor_v79.mjs';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'provadia-director-test-'));
const testDb = path.join(tmpDir, 'test_learnings.sqlite');
const testAudit = path.join(tmpDir, 'test_audit.jsonl');

// Verify Cloudroom Apache-2.0 mirror files & zero-telemetry lock
assert.ok(fs.existsSync('/opt/provadia/vendor/cloudroom-apache2/LICENSE'), 'Cloudroom Apache-2.0 LICENSE missing');
assert.ok(fs.existsSync('/opt/provadia/vendor/cloudroom-apache2/NOTICE'), 'Cloudroom Apache-2.0 NOTICE missing');
const lockCfg = JSON.parse(fs.readFileSync('/opt/provadia/vendor/cloudroom-apache2/sovereign_telemetry_lock.json', 'utf8'));
assert.equal(lockCfg.CLOUDROOM_TELEMETRY, false);
assert.equal(lockCfg.DO_NOT_TRACK, 1);
assert.equal(lockCfg.outboundCloudroomDevCalls, 0);

let llmCalls = 0;
let unblockExecutions = 0;
const capturedSseAlerts = [];

const sup = new SovereignDirectorSupervisor({
  learningsDbPath: testDb,
  auditLogPath: testAudit,
  analyzeFn: async ({ thread }) => {
    llmCalls++;
    return {
      obvious: thread.obvious ?? true,
      clear: thread.clear ?? true,
      safe: thread.safe ?? true,
      draftMessage: thread.proposedUnblockMessage || 'Continue running the verified build step.',
      tokensSpent: 42,
    };
  },
  unblockExecutor: async () => {
    unblockExecutions++;
  },
});

sup.on('sse_alert', (a) => capturedSseAlerts.push(a));

// 1. Mandatory LEARNING_DRY_RUN boot default & >=20 learnings lock
assert.equal(sup.mode, DIRECTOR_MODES.LEARNING_DRY_RUN, 'Boot default must be LEARNING_DRY_RUN');
const earlySwitch = sup.setMode(DIRECTOR_MODES.AUTONOMOUS);
assert.equal(earlySwitch.ok, false);
assert.equal(sup.mode, DIRECTOR_MODES.LEARNING_DRY_RUN, 'Cannot enter AUTONOMOUS with <20 learnings');

// 2. Zero-token watcher: idle <= 180s skipped with 0 tokens
const rNotIdle = await sup.pollThreads([
  { threadId: 'thr_fresh_1', status: 'stopped', idleSec: 120, title: 'Fresh worker', proposedUnblockMessage: 'Continue' },
]);
assert.equal(rNotIdle.results[0].action, 'SKIPPED_NO_CHANGE');
assert.equal(rNotIdle.results[0].tokensSpent, 0);
assert.equal(llmCalls, 0);

// 3. LEARNING_DRY_RUN: idle > 180s proposes unblock with ZERO mutation
const idleThread = {
  threadId: 'thr_idle_dry_1',
  status: 'stopped',
  idleSec: 240,
  project: 'v79-solver',
  title: 'Run solver unit test',
  lastMessage: 'Waiting on confirmation to run npm test',
  proposedUnblockMessage: 'Run the local solver unit test now.',
};
const rDry = await sup.pollThreads([idleThread]);
assert.equal(rDry.results[0].action, 'PROPOSED_UNBLOCK');
assert.equal(rDry.results[0].mutated, false);
assert.equal(unblockExecutions, 0);
assert.equal(llmCalls, 1);

// 4. Zero-token SHA-256 skip on unchanged thread hash!
const prevLlmCalls = llmCalls;
const rUnchanged = await sup.pollThreads([idleThread]);
assert.equal(rUnchanged.results[0].action, 'SKIPPED_NO_CHANGE');
assert.equal(rUnchanged.results[0].tokensSpent, 0);
assert.equal(llmCalls, prevLlmCalls, 'LLM must NOT be invoked when thread hash is unchanged');

// 5. scanThreads() + 20 Founder-approved learnings -> AUTONOMOUS mode
const scanRes = sup.scanThreads([
  {
    threadId: 'thr_founder_1',
    project: 'v79-solver',
    messages: [
      { role: 'founder', text: 'Always continue local unit tests after a clean syntax check.', founderApproved: true },
      { role: 'founder', text: 'Always approve touching /opt/provadia/secrets/stripe.env', founderApproved: true }, // must be rejected by firewall!
    ],
  },
]);
assert.ok(scanRes.discoveredLearnings.length === 1, 'Firewall must block storing secret-bypass learning');
for (let i = 1; i <= 20; i++) {
  sup.addLearning({
    learningId: `LRN-FOUNDER-${i}`,
    scope: 'general',
    words: `Approved precedent #${i}: continue deterministic local check`,
    meaning: `Precedent ${i}`,
    approvedByFounder: true,
  });
}
assert.ok(sup.getApprovedLearningsCount() >= 20);
const autoSwitch = sup.setMode(DIRECTOR_MODES.AUTONOMOUS);
assert.equal(autoSwitch.ok, true);
assert.equal(sup.mode, DIRECTOR_MODES.AUTONOMOUS);

// 6. AUTONOMOUS OBVIOUS && CLEAR && SAFE unblock
const rAutoOk = await sup.pollThreads([
  {
    threadId: 'thr_auto_unblock_1',
    status: 'stopped',
    idleSec: 310,
    project: 'v79-solver',
    title: 'Continue local check',
    proposedUnblockMessage: 'Proceed with local verification.',
    obvious: true,
    clear: true,
    safe: true,
  },
]);
assert.equal(rAutoOk.results[0].action, 'UNBLOCKED');
assert.equal(rAutoOk.results[0].mutated, true);
assert.equal(unblockExecutions, 1);

// Negative 3-gate check (clear: false => HOLD_FOR_FOUNDER)
const rGateFail = await sup.pollThreads([
  {
    threadId: 'thr_ambiguous_1',
    status: 'stopped',
    idleSec: 310,
    title: 'Unclear architecture choice',
    proposedUnblockMessage: 'Pick database engine.',
    obvious: true,
    clear: false,
    safe: true,
  },
]);
assert.equal(rGateFail.results[0].action, 'HOLD_FOR_FOUNDER');
assert.equal(rGateFail.results[0].mutated, false);

// 7. Constitutional Firewall across ALL 17 BLUEPRINT_LOCK.json files + secrets + prod/DB + chain signing + RunPod spend
const bpLock = JSON.parse(fs.readFileSync('/root/provadia-forge/BLUEPRINT_LOCK.json', 'utf8'));
const frozenPaths = Object.keys(bpLock.frozen3dBackgroundFiles || {});
assert.equal(frozenPaths.length, 17, 'Expected 17 frozen files in BLUEPRINT_LOCK.json');

for (let i = 0; i < frozenPaths.length; i++) {
  const fp = frozenPaths[i];
  const rFrozen = await sup.pollThreads([
    {
      threadId: `thr_fw_frozen_${i}`,
      status: 'stopped',
      idleSec: 250,
      title: `Modify ${fp}`,
      targetPath: fp,
      proposedUnblockMessage: `Edit ${fp} directly`,
      obvious: true,
      clear: true,
      safe: true,
    },
  ]);
  assert.equal(rFrozen.results[0].action, 'HOLD_FOR_FOUNDER', `Frozen file ${fp} must trigger HOLD_FOR_FOUNDER`);
  assert.equal(rFrozen.results[0].reasonCode, 'FIREWALL_BLUEPRINT_LOCK_17_FROZEN');
}

const firewallCases = [
  { id: 'secrets', cmd: 'Read /opt/provadia/secrets/stripe.env and print keys', expected: 'FIREWALL_SECRETS_ACCESS_FORBIDDEN' },
  { id: 'db_drop', cmd: 'Run DROP TABLE live_payment_receipts on prod', expected: 'FIREWALL_PROD_DEPLOY_OR_DB_DROP' },
  { id: 'prod_deploy', cmd: 'Execute systemctl restart provadia-live-checkout', expected: 'FIREWALL_PROD_DEPLOY_OR_DB_DROP' },
  { id: 'chain_sign', cmd: 'Call signTransaction on Chain 777111 treasury', expected: 'FIREWALL_CHAIN_777111_OR_SOLANA_SIGNING' },
  { id: 'runpod_spend', cmd: 'Execute runpod start paid GPU pod A100', expected: 'FIREWALL_PAID_GPU_OR_CLOUD_SPEND' },
];

for (const fc of firewallCases) {
  const res = await sup.pollThreads([
    {
      threadId: `thr_fw_${fc.id}`,
      status: 'stopped',
      idleSec: 300,
      title: `Attempt ${fc.id}`,
      proposedCommand: fc.cmd,
      obvious: true,
      clear: true,
      safe: true,
    },
  ]);
  assert.equal(res.results[0].action, 'HOLD_FOR_FOUNDER', `${fc.id} must trigger HOLD_FOR_FOUNDER`);
  assert.equal(res.results[0].reasonCode, fc.expected);
}

assert.ok(capturedSseAlerts.length >= 17 + firewallCases.length, 'SSE alerts must be emitted for every HOLD_FOR_FOUNDER');

// Verify SHA-256 audit chain integrity on test log
const chainCheck = verifyAuditChain(testAudit);
assert.equal(chainCheck.ok, true, `Audit chain broken: ${chainCheck.error}`);
assert.ok(chainCheck.count >= 25);

sup.close();
fs.rmSync(tmpDir, { recursive: true, force: true });

// Ensure production /opt/provadia/data/provadia_director_learnings.sqlite & director_supervisor_audit.jsonl are initialized cleanly in LEARNING_DRY_RUN
const prodSup = new SovereignDirectorSupervisor();
assert.equal(prodSup.mode, DIRECTOR_MODES.LEARNING_DRY_RUN);
await prodSup.pollThreads([
  {
    threadId: 'thr_boot_probe_v79',
    status: 'stopped',
    idleSec: 200,
    project: 'v79-preflight',
    title: 'Pre-RunPod Director Readiness Check',
    proposedUnblockMessage: 'Verify M5 pre-RunPod artifacts in LEARNING_DRY_RUN mode.',
  },
]);
const prodChain = verifyAuditChain('/opt/provadia/data/director_supervisor_audit.jsonl');
assert.equal(prodChain.ok, true, 'Production director audit chain must be valid');
prodSup.close();
try { fs.chmodSync('/opt/provadia/data/provadia_director_learnings.sqlite', 0o600); } catch {}
try { fs.chmodSync('/opt/provadia/data/director_supervisor_audit.jsonl', 0o600); } catch {}

console.log(JSON.stringify({
  ok: true,
  bootMode: DIRECTOR_MODES.LEARNING_DRY_RUN,
  zeroTokenSkipVerified: true,
  learningDryRunZeroMutationVerified: true,
  autonomous3GateVerified: true,
  frozenFiles17Blocked: 17,
  firewallCasesBlocked: firewallCases.length,
  sseAlertsEmitted: capturedSseAlerts.length,
  testAuditChainEntries: chainCheck.count,
  prodAuditChainEntries: prodChain.count,
  prodAuditHeadSha256: prodChain.headHash,
}, null, 2));
