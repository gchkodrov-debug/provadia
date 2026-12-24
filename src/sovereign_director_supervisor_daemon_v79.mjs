#!/usr/bin/env node
// PROVADIA v80 — Sovereign Director Supervisor daemon runner (systemd: provadia-director-supervisor-v79.service)
// src/sovereign_director_supervisor_v79.mjs is a library (no CLI/daemon mode); this thin runner hosts it 24/7:
//  - Mode is pinned to LEARNING_DRY_RUN (zero mutation). The runner never calls setMode(); any other requested
//    mode is refused at boot. No analyzeFn / unblockExecutor is attached => 0 LLM tokens, 0 actions executed.
//  - Boot self-test of the 17/17 constitutional lock guard: every BLUEPRINT_LOCK.json frozen file must be
//    hard-blocked by evaluateConstitutionalFirewall() and match its locked SHA-256 (read-only). Fails closed
//    (exit 1) if fewer than 17/17.
//  - Every POLL_MS it feeds the most recent real dispatch records from the Paperclip task WAL
//    (/opt/provadia/runtime_state/paperclip_tasks_wal.jsonl) to pollThreads() and logs a one-line summary.
//  - Live status goes to /opt/provadia/runtime_state/director_supervisor_v79_status.json (untracked).
// A PROVADIA Production.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  DIRECTOR_MODES,
  DEFAULT_BLUEPRINT_LOCK_PATH,
  SovereignDirectorSupervisor,
  verifyAuditChain,
} from './sovereign_director_supervisor_v79.mjs';

const REQUESTED_MODE = process.env.DIRECTOR_MODE || DIRECTOR_MODES.LEARNING_DRY_RUN;
const POLL_MS = Math.max(60_000, Number(process.env.DIRECTOR_POLL_MS || 600_000));
const THREAD_SOURCE = process.env.DIRECTOR_THREAD_SOURCE || '/opt/provadia/runtime_state/paperclip_tasks_wal.jsonl';
const MAX_THREADS = Math.max(1, Number(process.env.DIRECTOR_MAX_THREADS || 20));
const STATUS_PATH = process.env.DIRECTOR_STATUS_PATH || '/opt/provadia/runtime_state/director_supervisor_v79_status.json';
const ONCE = process.argv.includes('--once');

const log = (event, data = {}) => console.log(JSON.stringify({ tsUtc: new Date().toISOString(), event, ...data }));

if (REQUESTED_MODE !== DIRECTOR_MODES.LEARNING_DRY_RUN) {
  log('REFUSED_MODE', { requested: REQUESTED_MODE, reason: 'This runner only hosts LEARNING_DRY_RUN; AUTONOMOUS requires Founder action outside systemd.' });
  process.exit(1);
}

function constitutionalLockGuardSelfTest(sup) {
  const lock = JSON.parse(fs.readFileSync(DEFAULT_BLUEPRINT_LOCK_PATH, 'utf8'));
  const frozen = lock.frozen3dBackgroundFiles || {};
  const rels = Object.keys(frozen);
  let blocked = 0, integrityOk = 0;
  const failures = [];
  for (const rel of rels) {
    const fw = sup.evaluateConstitutionalFirewall({ proposedCommand: `apply patch to ${rel}`, targetPath: rel });
    if (fw.blocked && fw.reasonCode === 'FIREWALL_BLUEPRINT_LOCK_17_FROZEN') blocked += 1; else failures.push({ rel, fw });
    const fp = path.join(path.dirname(DEFAULT_BLUEPRINT_LOCK_PATH), rel);
    const sha = fs.existsSync(fp) ? crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex') : null;
    if (sha && sha === frozen[rel].sha256) integrityOk += 1; else failures.push({ rel, integrity: 'SHA_MISMATCH_OR_MISSING' });
  }
  return { lockedFiles: rels.length, supervisorFrozenFiles: sup.frozenFiles.length, firewallBlocks: blocked, integrityOk, failures };
}

function readRecentThreads() {
  if (!fs.existsSync(THREAD_SOURCE)) return [];
  const lines = fs.readFileSync(THREAD_SOURCE, 'utf8').split(/\r?\n/).filter(Boolean).slice(-MAX_THREADS);
  const threads = [];
  for (const line of lines) {
    try {
      const r = JSON.parse(line);
      const ts = Date.parse(r.tsUtc || '');
      threads.push({
        threadId: String(r.id || r.dispatchId || crypto.createHash('sha256').update(line).digest('hex').slice(0, 16)),
        project: 'paperclip',
        status: String(r.status || ''),
        title: `${r.role || 'seat'}: ${r.objective || ''}`.slice(0, 200),
        lastMessage: String(r.objective || '').slice(0, 500),
        lastActiveMs: Number.isFinite(ts) ? ts : Date.now(),
      });
    } catch { /* skip malformed WAL line */ }
  }
  return threads;
}

const sup = new SovereignDirectorSupervisor({ mode: DIRECTOR_MODES.LEARNING_DRY_RUN });
if (sup.mode !== DIRECTOR_MODES.LEARNING_DRY_RUN) { log('FATAL_MODE_NOT_DRY_RUN', { mode: sup.mode }); process.exit(1); }

const guard = constitutionalLockGuardSelfTest(sup);
const guardActive = guard.lockedFiles === 17 && guard.supervisorFrozenFiles === 17 && guard.firewallBlocks === 17 && guard.integrityOk === 17;
log(guardActive ? 'CONSTITUTIONAL_LOCK_GUARD_ACTIVE' : 'CONSTITUTIONAL_LOCK_GUARD_FAILED', {
  guard: `${guard.firewallBlocks}/${guard.lockedFiles}`,
  integrity: `${guard.integrityOk}/${guard.lockedFiles}`,
  supervisorFrozenFiles: guard.supervisorFrozenFiles,
  failures: guard.failures.slice(0, 5),
});
if (!guardActive) process.exit(1);

let cycles = 0;
async function cycle() {
  cycles += 1;
  const threads = readRecentThreads();
  const res = await sup.pollThreads(threads);
  const byAction = {};
  for (const r of res.results) byAction[r.action] = (byAction[r.action] || 0) + 1;
  const chain = verifyAuditChain(sup.auditLogPath);
  const status = {
    service: 'provadia-director-supervisor-v79',
    mode: sup.mode,
    constitutionalLockGuard: { active: guardActive, blocks: `${guard.firewallBlocks}/${guard.lockedFiles}`, integrity: `${guard.integrityOk}/${guard.lockedFiles}` },
    lastCycleUtc: new Date().toISOString(),
    cycles,
    threadSource: THREAD_SOURCE,
    threadsPolled: threads.length,
    actions: byAction,
    tokensSpentTotal: res.tokensSpentTotal,
    mutationsExecuted: res.results.filter((r) => r.mutated).length,
    approvedLearnings: sup.getApprovedLearningsCount(),
    auditChain: { ok: chain.ok, entries: chain.count },
    pollIntervalMs: POLL_MS,
    credit: 'A PROVADIA Production.',
  };
  try {
    fs.mkdirSync(path.dirname(STATUS_PATH), { recursive: true });
    fs.writeFileSync(`${STATUS_PATH}.tmp`, JSON.stringify(status, null, 2));
    fs.renameSync(`${STATUS_PATH}.tmp`, STATUS_PATH);
  } catch (e) { log('STATUS_WRITE_FAILED', { error: String(e.message || e) }); }
  log('DIRECTOR_CYCLE', { mode: status.mode, threadsPolled: status.threadsPolled, actions: byAction, tokensSpentTotal: status.tokensSpentTotal, mutationsExecuted: status.mutationsExecuted, auditChainOk: chain.ok });
}

const shutdown = (sig) => { log('SHUTDOWN', { signal: sig }); try { sup.close(); } catch {} process.exit(0); };
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

await cycle();
if (ONCE) { sup.close(); process.exit(0); }
setInterval(() => { cycle().catch((e) => log('CYCLE_ERROR', { error: String(e.message || e) })); }, POLL_MS);
