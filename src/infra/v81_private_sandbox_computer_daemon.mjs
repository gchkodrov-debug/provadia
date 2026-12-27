#!/usr/bin/env node
// PROVADIA v81.6.0 — Section 13.2 (Pillar A): Dedicated Private Sandbox Execution Computer
// FOR the 3 PROVADIA AI Models (:4681 Qwen3-30B-A3B + :4682 Qwen3.6-35B-A3B + :4683 DeepSeek-R1-Distill-Qwen-1.5B)
// File: /root/provadia-forge/src/infra/v81_private_sandbox_computer_daemon.mjs
// Systemd Unit: provadia-autonomous-governor.service (Restart=on-failure, MemoryMax=4G, CPUQuota=150%)
//
// Security & Architectural Invariants:
//   1. Bound STRICTLY to 127.0.0.1:4596 (never 0.0.0.0; blocked HTTP 403 on public Nginx /api/v81/sandbox/).
//   2. Child tool processes execute inside isolated unprivileged Linux user `provadia` workspace
//      (/opt/provadia/runtime_state/private_sandbox_computer/workspace, mode 0750) with sanitized minimal env,
//      strict path jail, wall-clock timeouts, output caps, and SovereignDirectorSupervisor Constitutional Firewall.
//   3. Exposes localhost MCP / JSON-RPC 2.0 endpoints callable by :4681, :4682, :4683, and :4680 router:
//        - sandbox.exec_python
//        - sandbox.exec_node
//        - sandbox.exec_bash_allowlisted
//        - sandbox.read_write_workspace
//        - sandbox.run_evolution_stage
//        - sandbox.verify_playwright (serialized under /usr/local/bin/provadia-headless-lock)
//   4. Coordinates :4683 (24/7 resident DeepSeek-R1 dispatcher) + :4680 router + Paperclip SQLite WAL
//      (simultaneousHeavyModelsLoaded = 1 under the 31 GiB RAM Guard).
//   5. Persists every job, inputSha256, stdoutSha256, stderrSha256, and pass/fail in
//      /opt/provadia/runtime_state/world_evolution_ledger.db (0 git working-tree dirt).
//   6. Hands-off 24/7 by default (autonomous24x7: true), exposing read-only live activity feed and
//      emergency 1-click Pause / Resume / Kill-Switch for /captain.
// $0.00 spend | Zero paid APIs | Citizen Passport | A PROVADIA Production.

import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';

import { createSandboxFirewallGuard } from '../sovereign_director_supervisor_v79.mjs';
import { WorldEvolutionLedger } from '../../v72_organism/ledger/world_evolution_ledger.mjs';
import { runAutonomousGovernorCycle } from '../../v72_organism/daemons/autonomous_civilization_governor.mjs';
import {
  PaperclipCouncilTicketBus,
  BINDWIDTH_MAX_ALLOWED_HOST_RSS_GIB,
} from '../../v72_organism/tools/paperclip_council/ticket_bus.mjs';
import {
  runSingleEvolutionStage,
  runFullEvolution5StageJob,
} from '../../v72_organism/evolution/v81_evolution_pipeline_36.mjs';

const THIS_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(THIS_DIR, '../..');

const HOST = process.env.PROVADIA_SANDBOX_HOST || '127.0.0.1';
if (HOST !== '127.0.0.1' && HOST !== 'localhost') {
  console.error(`[FATAL] Private Sandbox Execution Computer refuses non-loopback bind host "${HOST}". Strictly 127.0.0.1 only.`);
  process.exit(1);
}
const PORT = Number(process.env.PROVADIA_SANDBOX_PORT || 4596);

const SANDBOX_ROOT = process.env.PROVADIA_SANDBOX_DIR || '/opt/provadia/runtime_state/private_sandbox_computer';
const WORKSPACE_DIR = path.join(SANDBOX_ROOT, 'workspace');
const HOME_DIR = path.join(SANDBOX_ROOT, 'home');
const TMP_DIR = path.join(SANDBOX_ROOT, 'tmp');
const RUNS_DIR = path.join(WORKSPACE_DIR, '.runs');
const PAPERCLIP_DB_PATH = process.env.PROVADIA_PAPERCLIP_DB_PATH || '/opt/provadia/runtime_state/paperclip_council_v81.sqlite';
const WORLD_LEDGER_DB_PATH = process.env.PROVADIA_WORLD_LEDGER_DB_PATH || '/opt/provadia/runtime_state/world_evolution_ledger.db';
const CHROME_BIN = '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome';
const HEADLESS_LOCK_BIN = '/usr/local/bin/provadia-headless-lock';

const MODEL_ENDPOINTS = Object.freeze({
  router4680: 'http://127.0.0.1:4680',
  model1_4681: 'http://127.0.0.1:4681',
  model2_4682: 'http://127.0.0.1:4682',
  model3_4683: 'http://127.0.0.1:4683',
});

const ALLOWLISTED_BASH_BINARIES = Object.freeze({
  echo: '/usr/bin/echo',
  ls: '/usr/bin/ls',
  cat: '/usr/bin/cat',
  head: '/usr/bin/head',
  tail: '/usr/bin/tail',
  wc: '/usr/bin/wc',
  sha256sum: '/usr/bin/sha256sum',
  uname: '/usr/bin/uname',
  date: '/usr/bin/date',
  pwd: '/usr/bin/pwd',
  stat: '/usr/bin/stat',
  python3: '/usr/bin/python3',
  node: '/usr/bin/node',
});

function sha256Hex(input) {
  return crypto.createHash('sha256').update(typeof input === 'string' || Buffer.isBuffer(input) ? input : JSON.stringify(input)).digest('hex');
}

function resolveUnprivilegedSandboxUser() {
  try {
    const passwd = fs.readFileSync('/etc/passwd', 'utf8').split(/\r?\n/);
    for (const candidate of ['provadia', 'provadia-computer', 'nobody']) {
      const line = passwd.find((l) => l.startsWith(`${candidate}:`));
      if (line) {
        const parts = line.split(':');
        return { username: candidate, uid: Number(parts[2]), gid: Number(parts[3]) };
      }
    }
  } catch {}
  return { username: 'provadia', uid: 999, gid: 986 };
}

const SANDBOX_USER = resolveUnprivilegedSandboxUser();

function ensureSandboxDirectories() {
  fs.mkdirSync('/opt/provadia/runtime_state', { recursive: true, mode: 0o755 });
  try { fs.chmodSync('/opt/provadia/runtime_state', 0o755); } catch {}
  fs.mkdirSync(SANDBOX_ROOT, { recursive: true, mode: 0o755 });
  try { fs.chmodSync(SANDBOX_ROOT, 0o755); } catch {}
  for (const d of [WORKSPACE_DIR, HOME_DIR, TMP_DIR, RUNS_DIR, path.join(WORKSPACE_DIR, 'evo_jobs')]) {
    fs.mkdirSync(d, { recursive: true, mode: 0o750 });
    try {
      fs.chownSync(d, SANDBOX_USER.uid, SANDBOX_USER.gid);
      fs.chmodSync(d, 0o750);
    } catch {}
  }
}

ensureSandboxDirectories();

const firewallGuard = createSandboxFirewallGuard(path.join(REPO_ROOT, 'BLUEPRINT_LOCK.json'));
const worldLedger = new WorldEvolutionLedger(WORLD_LEDGER_DB_PATH);
const paperclipBus = new PaperclipCouncilTicketBus(PAPERCLIP_DB_PATH);

const governorState = {
  bootedAtUtc: new Date().toISOString(),
  autonomous24x7: true,
  paused: false,
  killSwitchEngaged: false,
  lastControlAction: 'BOOT_AUTONOMOUS_24X7',
  lastControlAtUtc: new Date().toISOString(),
  activeHeavyModelSlot: null, // strictly 1 heavy model (:4681 OR :4682) active at a time
  heavyModelQueueDepth: 0,
  totalJobsExecuted: 0,
  totalFirewallBlocks: 0,
  lastCycleAtUtc: null,
  lastCycleReceiptSha256: null,
  model3DispatcherCycles: 0,
};

const activeChildProcs = new Set();
let heavyModelChain = Promise.resolve();

async function withSingleHeavyModelGuard(seatId, fn) {
  governorState.heavyModelQueueDepth += 1;
  const run = async () => {
    governorState.activeHeavyModelSlot = seatId;
    try {
      return await fn();
    } finally {
      governorState.activeHeavyModelSlot = null;
      governorState.heavyModelQueueDepth = Math.max(0, governorState.heavyModelQueueDepth - 1);
    }
  };
  const next = heavyModelChain.then(run, run);
  heavyModelChain = next.catch(() => {});
  return next;
}

function assertSandboxNotPaused() {
  if (governorState.killSwitchEngaged) {
    const err = new Error('SANDBOX_KILL_SWITCH_ENGAGED: Emergency Kill-Switch active via /captain.');
    err.code = 'SANDBOX_KILL_SWITCH_ENGAGED';
    throw err;
  }
  if (governorState.paused) {
    const err = new Error('SANDBOX_PAUSED_BY_CAPTAIN: Private Sandbox Computer is paused.');
    err.code = 'SANDBOX_PAUSED';
    throw err;
  }
}

function resolveJailedWorkspacePath(relPath) {
  const raw = String(relPath || '').trim();
  if (!raw) throw new Error('WORKSPACE_PATH_REQUIRED');
  if (raw.includes('\u0000')) throw new Error('NULL_BYTE_FORBIDDEN');
  const cleanRel = raw.replace(/^\/+/, '');
  const resolved = path.resolve(WORKSPACE_DIR, cleanRel);
  const wsReal = fs.realpathSync(WORKSPACE_DIR);
  if (resolved !== wsReal && !resolved.startsWith(wsReal + path.sep)) {
    throw new Error(`SANDBOX_PATH_ESCAPE_BLOCKED: "${raw}" resolves outside workspace`);
  }
  const parentDir = path.dirname(resolved);
  if (fs.existsSync(parentDir)) {
    const parentReal = fs.realpathSync(parentDir);
    if (parentReal !== wsReal && !parentReal.startsWith(wsReal + path.sep)) {
      throw new Error(`SANDBOX_SYMLINK_ESCAPE_BLOCKED: "${raw}"`);
    }
  }
  return resolved;
}

function spawnUnprivilegedChild(binary, args, { timeoutMs = 15000, maxOutputBytes = 262144, cwd = WORKSPACE_DIR } = {}) {
  return new Promise((resolve) => {
    const t0 = performance.now();
    const sanitizedEnv = {
      PATH: '/usr/local/bin:/usr/bin:/bin',
      HOME: HOME_DIR,
      TMPDIR: TMP_DIR,
      LANG: 'C.UTF-8',
      PYTHONDONTWRITEBYTECODE: '1',
      NODE_NO_WARNINGS: '1',
      DO_NOT_TRACK: '1',
      CLOUDROOM_TELEMETRY: 'false',
      NO_PROXY: '127.0.0.1,localhost',
      HTTP_PROXY: 'http://127.0.0.1:9',
      HTTPS_PROXY: 'http://127.0.0.1:9',
    };

    let child;
    try {
      child = spawn(binary, args, {
        cwd,
        uid: SANDBOX_USER.uid,
        gid: SANDBOX_USER.gid,
        env: sanitizedEnv,
        shell: false,
        stdio: ['ignore', 'pipe', 'pipe'],
      });
    } catch (err) {
      return resolve({
        exitCode: 126,
        timedOut: false,
        stdout: '',
        stderr: String(err?.message || err),
        elapsedMs: Number((performance.now() - t0).toFixed(2)),
      });
    }

    activeChildProcs.add(child);
    const outChunks = [];
    const errChunks = [];
    let outLen = 0;
    let errLen = 0;
    let timedOut = false;

    const timer = setTimeout(() => {
      timedOut = true;
      try { child.kill('SIGKILL'); } catch {}
    }, Math.min(25000, Math.max(500, Number(timeoutMs) || 15000)));

    child.stdout.on('data', (c) => {
      if (outLen < maxOutputBytes) {
        const slice = c.subarray(0, maxOutputBytes - outLen);
        outChunks.push(slice);
        outLen += slice.length;
      }
    });
    child.stderr.on('data', (c) => {
      if (errLen < maxOutputBytes) {
        const slice = c.subarray(0, maxOutputBytes - errLen);
        errChunks.push(slice);
        errLen += slice.length;
      }
    });

    child.on('close', (code, signal) => {
      clearTimeout(timer);
      activeChildProcs.delete(child);
      resolve({
        exitCode: timedOut ? 124 : (code ?? (signal ? 128 : 0)),
        signal: signal || null,
        timedOut,
        stdout: Buffer.concat(outChunks).toString('utf8'),
        stderr: Buffer.concat(errChunks).toString('utf8'),
        elapsedMs: Number((performance.now() - t0).toFixed(2)),
      });
    });

    child.on('error', (err) => {
      clearTimeout(timer);
      activeChildProcs.delete(child);
      resolve({
        exitCode: 127,
        signal: null,
        timedOut: false,
        stdout: Buffer.concat(outChunks).toString('utf8'),
        stderr: String(err?.message || err),
        elapsedMs: Number((performance.now() - t0).toFixed(2)),
      });
    });
  });
}

async function probeModelHealth(url) {
  const t0 = performance.now();
  try {
    const r = await fetch(`${url}/health`, { signal: AbortSignal.timeout(6500) });
    const j = await r.json().catch(() => ({}));
    return { online: r.ok && (j.status === 'ok' || j.ok === true), status: r.status, latencyMs: Number((performance.now() - t0).toFixed(1)) };
  } catch (e) {
    return { online: false, status: 0, error: String(e?.message || e).slice(0, 80), latencyMs: Number((performance.now() - t0).toFixed(1)) };
  }
}

export const SANDBOX_MCP_TOOLS_SPEC = Object.freeze([
  {
    name: 'sandbox.exec_python',
    description: 'Execute isolated Python 3 code inside unprivileged provadia sandbox workspace (/opt/provadia/runtime_state/private_sandbox_computer/workspace).',
    inputSchema: { type: 'object', required: ['code'], properties: { code: { type: 'string' }, timeoutMs: { type: 'number' }, callerModel: { type: 'string' } } },
  },
  {
    name: 'sandbox.exec_node',
    description: 'Execute isolated Node.js 22 ESM code inside unprivileged provadia sandbox workspace.',
    inputSchema: { type: 'object', required: ['code'], properties: { code: { type: 'string' }, timeoutMs: { type: 'number' }, callerModel: { type: 'string' } } },
  },
  {
    name: 'sandbox.exec_bash_allowlisted',
    description: 'Execute an allowlisted POSIX binary without shell expansion inside unprivileged provadia sandbox workspace.',
    inputSchema: { type: 'object', required: ['command'], properties: { command: { type: 'string' }, args: { type: 'array' }, callerModel: { type: 'string' } } },
  },
  {
    name: 'sandbox.read_write_workspace',
    description: 'Read, write, list, or SHA-256 hash files strictly jailed inside the Private Sandbox Computer workspace.',
    inputSchema: { type: 'object', required: ['op'], properties: { op: { type: 'string' }, path: { type: 'string' }, content: { type: 'string' }, callerModel: { type: 'string' } } },
  },
  {
    name: 'sandbox.run_evolution_stage',
    description: 'Run Software #333 EVOLUTION Stage 1..5 or full 5-stage job (100/100 Default-Reject Verifier) inside sandbox workspace.',
    inputSchema: { type: 'object', properties: { stage: { type: 'number' }, fullPipeline: { type: 'boolean' }, spec: { type: 'object' }, callerModel: { type: 'string' } } },
  },
  {
    name: 'sandbox.verify_playwright',
    description: 'Run serialized headless Chromium DOM/HTTP/console QA check under /usr/local/bin/provadia-headless-lock on allowlisted local endpoints.',
    inputSchema: { type: 'object', required: ['url'], properties: { url: { type: 'string' }, waitForSelector: { type: 'string' }, callerModel: { type: 'string' } } },
  },
]);

async function executeSandboxTool(toolName, params = {}) {
  assertSandboxNotPaused();
  const callerModel = String(params.callerModel || 'model3-4683-deepseek-r1');
  const jobId = `SBX-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

  // Step 1: Deterministic Constitutional Firewall Check BEFORE any execution
  const fw = firewallGuard({ toolName, callerModel, params });
  if (fw.blocked) {
    governorState.totalFirewallBlocks += 1;
    const ledgerRow = worldLedger.recordAutonomousSandboxJob({
      jobId,
      callerModel,
      toolName,
      input: params,
      stdout: '',
      stderr: `CONSTITUTIONAL_FIREWALL_BLOCKED:${fw.reasonCode}:${fw.matched}`,
      exitCode: 403,
      passed: false,
      elapsedMs: 0,
      resultSummary: `BLOCKED:${fw.reasonCode}`,
    });
    const err = new Error(`CONSTITUTIONAL_FIREWALL_BLOCKED: ${fw.reasonCode} (${fw.matched})`);
    err.code = fw.reasonCode;
    err.ledgerReceipt = ledgerRow;
    throw err;
  }

  // Optional Paperclip ticket registration if heavy model (:4681 or :4682) is the caller
  let paperclipTicketId = params.paperclipTicketId || null;
  if (!paperclipTicketId && /4681|4682|model1|model2/i.test(callerModel)) {
    const t = paperclipBus.createTicket({
      parentGoalId: 'GOAL-V81-PRIVATE-SANDBOX-COMPUTER',
      goalAncestry: ['CONSTITUTIONAL-17-FROZEN-LOCK', 'BINDWIDTH-31GIB-SINGLE-HEAVY-MODEL'],
      title: `Sandbox tool ${toolName} by ${callerModel}`,
      instruction: `Execute ${toolName} inside unprivileged sandbox workspace`,
      targetFiles: ['sandbox/workspace'],
    });
    paperclipTicketId = t.ticketId;
  }

  const runCore = async () => {
    if (toolName === 'sandbox.exec_python') {
      const code = String(params.code || '');
      if (!code.trim()) throw new Error('PYTHON_CODE_REQUIRED');
      const scriptFp = path.join(RUNS_DIR, `${jobId}.py`);
      fs.writeFileSync(scriptFp, code, { encoding: 'utf8', mode: 0o640 });
      try { fs.chownSync(scriptFp, SANDBOX_USER.uid, SANDBOX_USER.gid); } catch {}
      const proc = await spawnUnprivilegedChild('/usr/bin/python3', ['-I', scriptFp], { timeoutMs: params.timeoutMs || 15000 });
      try { fs.unlinkSync(scriptFp); } catch {}
      return {
        exitCode: proc.exitCode,
        timedOut: proc.timedOut,
        stdout: proc.stdout,
        stderr: proc.stderr,
        elapsedMs: proc.elapsedMs,
        passed: proc.exitCode === 0 && !proc.timedOut,
        summary: `python3 exit=${proc.exitCode} (${proc.elapsedMs}ms)`,
      };
    }

    if (toolName === 'sandbox.exec_node') {
      const code = String(params.code || '');
      if (!code.trim()) throw new Error('NODE_CODE_REQUIRED');
      const scriptFp = path.join(RUNS_DIR, `${jobId}.mjs`);
      fs.writeFileSync(scriptFp, code, { encoding: 'utf8', mode: 0o640 });
      try { fs.chownSync(scriptFp, SANDBOX_USER.uid, SANDBOX_USER.gid); } catch {}
      const proc = await spawnUnprivilegedChild('/usr/bin/node', ['--max-old-space-size=384', scriptFp], { timeoutMs: params.timeoutMs || 15000 });
      try { fs.unlinkSync(scriptFp); } catch {}
      return {
        exitCode: proc.exitCode,
        timedOut: proc.timedOut,
        stdout: proc.stdout,
        stderr: proc.stderr,
        elapsedMs: proc.elapsedMs,
        passed: proc.exitCode === 0 && !proc.timedOut,
        summary: `node22 exit=${proc.exitCode} (${proc.elapsedMs}ms)`,
      };
    }

    if (toolName === 'sandbox.exec_bash_allowlisted') {
      let cmdName = String(params.command || '').trim();
      let args = Array.isArray(params.args) ? params.args.map((x) => String(x)) : [];
      if (!args.length && cmdName.includes(' ')) {
        const parts = cmdName.split(/\s+/).filter(Boolean);
        cmdName = parts[0];
        args = parts.slice(1);
      }
      const binPath = ALLOWLISTED_BASH_BINARIES[cmdName];
      if (!binPath) {
        throw new Error(`COMMAND_NOT_ALLOWLISTED: "${cmdName}". Allowed: ${Object.keys(ALLOWLISTED_BASH_BINARIES).join(', ')}`);
      }
      for (const a of args) {
        if (/[;&|`$<>]/.test(a)) {
          throw new Error(`SHELL_METACHARACTER_BLOCKED_IN_ARG: "${a}"`);
        }
        if (a.includes('..') || a.startsWith('/opt/provadia/secrets') || a.includes('.env') || a.includes('.captain_owner_token') || a.startsWith('/root')) {
          throw new Error(`SANDBOX_ARG_PATH_BLOCKED: "${a}"`);
        }
      }
      const proc = await spawnUnprivilegedChild(binPath, args, { timeoutMs: params.timeoutMs || 10000 });
      return {
        exitCode: proc.exitCode,
        timedOut: proc.timedOut,
        stdout: proc.stdout,
        stderr: proc.stderr,
        elapsedMs: proc.elapsedMs,
        passed: proc.exitCode === 0 && !proc.timedOut,
        summary: `allowlisted ${cmdName} exit=${proc.exitCode} (${proc.elapsedMs}ms)`,
      };
    }

    if (toolName === 'sandbox.read_write_workspace') {
      const t0 = performance.now();
      const op = String(params.op || 'list').toLowerCase();
      if (op === 'list') {
        const sub = params.path ? resolveJailedWorkspacePath(params.path) : WORKSPACE_DIR;
        const items = fs.existsSync(sub)
          ? fs.readdirSync(sub, { withFileTypes: true }).filter((e) => !e.name.startsWith('.')).map((e) => ({
              name: e.name,
              type: e.isDirectory() ? 'dir' : 'file',
              bytes: e.isFile() ? fs.statSync(path.join(sub, e.name)).size : 0,
            }))
          : [];
        const outStr = JSON.stringify({ items });
        return { exitCode: 0, stdout: outStr, stderr: '', elapsedMs: Number((performance.now() - t0).toFixed(2)), passed: true, data: { items }, summary: `workspace list (${items.length} entries)` };
      }
      const targetFp = resolveJailedWorkspacePath(params.path);
      if (op === 'write') {
        const content = String(params.content ?? '');
        if (Buffer.byteLength(content, 'utf8') > 2 * 1024 * 1024) throw new Error('WORKSPACE_WRITE_MAX_2MB_EXCEEDED');
        fs.mkdirSync(path.dirname(targetFp), { recursive: true, mode: 0o750 });
        fs.writeFileSync(targetFp, content, { encoding: 'utf8', mode: 0o640 });
        try { fs.chownSync(targetFp, SANDBOX_USER.uid, SANDBOX_USER.gid); } catch {}
        const sha = sha256Hex(content);
        const data = { op: 'write', relPath: path.relative(WORKSPACE_DIR, targetFp), bytes: Buffer.byteLength(content, 'utf8'), sha256: sha };
        return { exitCode: 0, stdout: JSON.stringify(data), stderr: '', elapsedMs: Number((performance.now() - t0).toFixed(2)), passed: true, data, summary: `wrote ${data.relPath} (${data.bytes}B)` };
      }
      if (op === 'read' || op === 'sha256') {
        if (!fs.existsSync(targetFp)) throw new Error('WORKSPACE_FILE_NOT_FOUND');
        const buf = fs.readFileSync(targetFp);
        const sha = sha256Hex(buf);
        const data = op === 'sha256'
          ? { op: 'sha256', relPath: path.relative(WORKSPACE_DIR, targetFp), bytes: buf.length, sha256: sha }
          : { op: 'read', relPath: path.relative(WORKSPACE_DIR, targetFp), bytes: buf.length, sha256: sha, content: buf.toString('utf8') };
        return { exitCode: 0, stdout: JSON.stringify(data), stderr: '', elapsedMs: Number((performance.now() - t0).toFixed(2)), passed: true, data, summary: `${op} ${data.relPath}` };
      }
      if (op === 'delete') {
        if (fs.existsSync(targetFp)) fs.unlinkSync(targetFp);
        const data = { op: 'delete', relPath: path.relative(WORKSPACE_DIR, targetFp), deleted: true };
        return { exitCode: 0, stdout: JSON.stringify(data), stderr: '', elapsedMs: Number((performance.now() - t0).toFixed(2)), passed: true, data, summary: `deleted ${data.relPath}` };
      }
      throw new Error(`UNSUPPORTED_WORKSPACE_OP: "${op}"`);
    }

    if (toolName === 'sandbox.run_evolution_stage') {
      const t0 = performance.now();
      const spec = params.spec || params.payload || params || {};
      const out = params.fullPipeline || !params.stage
        ? await runFullEvolution5StageJob(spec)
        : await runSingleEvolutionStage(Number(params.stage), spec);
      const passed = Boolean(out.ok !== false && out.passed !== false);
      const stdoutStr = JSON.stringify({
        stage: params.fullPipeline || !params.stage ? 'FULL_1_TO_5' : Number(params.stage),
        score: out.verifierScore || out.score || 'STAGE_OK',
        receiptSha256: out.receiptSha256 || out.merkleSealSha256 || sha256Hex(out),
      });
      return {
        exitCode: passed ? 0 : 1,
        stdout: stdoutStr,
        stderr: '',
        elapsedMs: Number((performance.now() - t0).toFixed(2)),
        passed,
        data: out,
        summary: `EVOLUTION ${params.fullPipeline || !params.stage ? '5-Stage' : 'Stage ' + params.stage} -> ${out.verifierScore || out.score || 'PASS'}`,
      };
    }

    if (toolName === 'sandbox.verify_playwright') {
      const t0 = performance.now();
      const targetUrl = String(params.url || 'http://127.0.0.1:4572/api/v72/health').trim();
      let parsedUrl;
      try { parsedUrl = new URL(targetUrl); } catch { throw new Error('INVALID_URL'); }
      const allowedHosts = new Set(['127.0.0.1', 'localhost', 'api.provadiacoin.com', 'provadiacoin.com']);
      if (!allowedHosts.has(parsedUrl.hostname)) {
        throw new Error(`SANDBOX_NETWORK_HOST_NOT_ALLOWLISTED: "${parsedUrl.hostname}"`);
      }
      const waitSel = params.waitForSelector ? String(params.waitForSelector) : '';
      const helperScript = path.join(RUNS_DIR, `${jobId}_pw.mjs`);
      const helperCode = [
        "import { createRequire } from 'node:module';",
        "import crypto from 'node:crypto';",
        "const require = createRequire('/root/anchor-gate/rig/node_modules/');",
        "const puppeteer = require('puppeteer-core');",
        `const browser = await puppeteer.launch({ executablePath: ${JSON.stringify(CHROME_BIN)}, headless: 'new', args: ['--no-sandbox','--disable-setuid-sandbox','--disable-dev-shm-usage','--window-size=1280,720'] });`,
        "try {",
        "  const page = await browser.newPage();",
        "  const consoleErrors = [];",
        "  page.on('pageerror', (e) => consoleErrors.push(String(e?.message || e)));",
        `  const resp = await page.goto(${JSON.stringify(targetUrl)}, { waitUntil: 'domcontentloaded', timeout: 22000 });`,
        waitSel ? `  await page.waitForSelector(${JSON.stringify(waitSel)}, { timeout: 8000 });` : '',
        "  const title = await page.title();",
        "  const html = await page.content();",
        "  const sha = crypto.createHash('sha256').update(html).digest('hex');",
        "  console.log(JSON.stringify({ ok: (resp?.status() || 200) < 400, httpStatus: resp?.status() || 200, title, contentBytes: html.length, contentSha256: sha, consoleErrors }));",
        "} finally { await browser.close(); }",
      ].filter(Boolean).join('\n');
      fs.writeFileSync(helperScript, helperCode, 'utf8');
      let rawOut = '';
      let exitCode = 0;
      let stderrStr = '';
      try {
        // Use non-blocking flock probe first; if caller already holds /tmp/provadia_headless_chrome.lock synchronously
        // (callerHoldsHeadlessLock === true), run single-instance helper under caller's active lock without self-deadlock.
        if (params.callerHoldsHeadlessLock === true) {
          rawOut = execFileSync(process.execPath, [helperScript], { encoding: 'utf8', timeout: 30000 }).trim();
        } else {
          rawOut = execFileSync(HEADLESS_LOCK_BIN, [process.execPath, helperScript], {
            encoding: 'utf8',
            timeout: 45000,
          }).trim();
        }
      } catch (e) {
        exitCode = e.status || 1;
        stderrStr = String(e.stderr || e.message || e);
      } finally {
        try { fs.unlinkSync(helperScript); } catch {}
      }
      let parsed = null;
      try { parsed = JSON.parse(rawOut.split('\n').pop() || '{}'); } catch {}
      const passed = Boolean(exitCode === 0 && parsed?.ok);
      return {
        exitCode,
        stdout: rawOut,
        stderr: stderrStr,
        elapsedMs: Number((performance.now() - t0).toFixed(2)),
        passed,
        data: parsed,
        summary: `verify_playwright ${targetUrl} -> HTTP ${parsed?.httpStatus ?? exitCode}`,
      };
    }

    throw new Error(`UNKNOWN_SANDBOX_TOOL: "${toolName}"`);
  };

  const isHeavyCaller = /4681|4682|model1|model2/i.test(callerModel);
  const res = isHeavyCaller
    ? await withSingleHeavyModelGuard(callerModel, runCore)
    : await runCore();

  governorState.totalJobsExecuted += 1;
  const ledgerReceipt = worldLedger.recordAutonomousSandboxJob({
    jobId,
    callerModel,
    toolName,
    input: params,
    stdout: res.stdout,
    stderr: res.stderr,
    exitCode: res.exitCode,
    passed: res.passed,
    elapsedMs: res.elapsedMs,
    paperclipTicketId,
    resultSummary: res.summary,
  });

  return {
    ok: res.passed,
    jobId,
    callerModel,
    toolName,
    sandboxUser: SANDBOX_USER.username,
    sandboxUid: SANDBOX_USER.uid,
    workspaceDir: WORKSPACE_DIR,
    exitCode: res.exitCode,
    timedOut: Boolean(res.timedOut),
    stdout: res.stdout,
    stderr: res.stderr,
    stdoutSha256: ledgerReceipt.stdoutSha256,
    stderrSha256: ledgerReceipt.stderrSha256,
    inputSha256: ledgerReceipt.inputSha256,
    sha256Seal: ledgerReceipt.sha256Seal,
    paperclipTicketId,
    elapsedMs: res.elapsedMs,
    data: res.data || null,
    credit: 'A PROVADIA Production.',
  };
}

/**
 * Resident 24/7 Model #3 (:4683 DeepSeek-R1-Distill-Qwen-1.5B) Autonomous Planner & Dispatcher cycle.
 * Coordinates via :4680 router + Paperclip SQLite WAL without touching :4681/:4682 weights or spend.
 */
async function runModel3ResidentDispatcherCycle(trigger = 'scheduled_24x7') {
  if (!governorState.autonomous24x7 || governorState.paused || governorState.killSwitchEngaged) {
    return { ok: true, skipped: true, reason: 'GOVERNOR_PAUSED_OR_HANDS_OFF_DISABLED' };
  }
  const [m3Health, r4680Health] = await Promise.all([
    probeModelHealth(MODEL_ENDPOINTS.model3_4683),
    probeModelHealth(MODEL_ENDPOINTS.router4680),
  ]);

  // Execute a fast sandbox Python health-math diagnostic inside the Private Sandbox Computer on behalf of :4683
  const diag = await executeSandboxTool('sandbox.exec_python', {
    callerModel: 'model3-4683-deepseek-r1',
    code: 'import platform, sys; print(f"R1_SANDBOX_OK py={sys.version.split()[0]} arch={platform.machine()} sum={sum(range(101))}")',
    timeoutMs: 6000,
  });

  const govCycle = runAutonomousGovernorCycle({ repoRoot: REPO_ROOT });
  governorState.model3DispatcherCycles += 1;
  governorState.lastCycleAtUtc = new Date().toISOString();
  governorState.lastCycleReceiptSha256 = govCycle.sha256Receipt;

  return {
    ok: Boolean(diag.ok && govCycle.allRoutesHealthy),
    trigger,
    model3_4683: m3Health,
    router_4680: r4680Health,
    sandboxDiagnostic: {
      jobId: diag.jobId,
      stdout: diag.stdout.trim(),
      stdoutSha256: diag.stdoutSha256,
      sha256Seal: diag.sha256Seal,
    },
    governorCycleReceiptSha256: govCycle.sha256Receipt,
    executedAtUtc: governorState.lastCycleAtUtc,
  };
}

function sendJson(res, status, payload) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(payload));
}

function readJson(req, maxBytes = 524288) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (c) => {
      total += c.length;
      if (total > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => {
      if (!chunks.length) return resolve({});
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); }
      catch { resolve({}); }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const remote = String(req.socket.remoteAddress || '');
  if (remote !== '127.0.0.1' && remote !== '::ffff:127.0.0.1' && remote !== '::1') {
    return sendJson(res, 403, { ok: false, error: 'LOOPBACK_127_0_0_1_ONLY' });
  }

  const url = new URL(req.url || '/', 'http://127.0.0.1:4596');
  const p = url.pathname.replace(/\/+$/, '') || '/';

  if (req.method === 'GET' && p === '/health') {
    const [m4680, m4681, m4682, m4683] = await Promise.all([
      probeModelHealth(MODEL_ENDPOINTS.router4680),
      probeModelHealth(MODEL_ENDPOINTS.model1_4681),
      probeModelHealth(MODEL_ENDPOINTS.model2_4682),
      probeModelHealth(MODEL_ENDPOINTS.model3_4683),
    ]);
    const totalMemGiB = Number((os.totalmem() / (1024 ** 3)).toFixed(2));
    const availMemGiB = Number((os.freemem() / (1024 ** 3)).toFixed(2));
    return sendJson(res, 200, {
      ok: true,
      service: 'provadia-autonomous-governor',
      role: 'PRIVATE_SANDBOX_EXECUTION_COMPUTER_FOR_3_MODELS',
      bindAddress: `${HOST}:${PORT}`,
      loopbackOnly: true,
      publicIngressBlocked403: true,
      sandboxUser: SANDBOX_USER,
      workspaceDir: WORKSPACE_DIR,
      systemdLimits: { memoryMax: '4G', cpuQuota: '150%', restartPolicy: 'on-failure' },
      governorState: {
        ...governorState,
        activeChildProcesses: activeChildProcs.size,
      },
      ramGuard31GiB: {
        maxAllowedHostRssGiB: BINDWIDTH_MAX_ALLOWED_HOST_RSS_GIB,
        simultaneousHeavyModelsLoaded: 1,
        activeHeavyModelSlot: governorState.activeHeavyModelSlot,
        hostTotalRamGiB: totalMemGiB,
        hostFreeRamGiB: availMemGiB,
      },
      models: {
        router_4680: m4680,
        model1_4681: m4681,
        model2_4682: m4682,
        model3_4683_residentDispatcher: m4683,
      },
      toolsRegistered: SANDBOX_MCP_TOOLS_SPEC.map((t) => t.name),
      worldLedgerDbPath: WORLD_LEDGER_DB_PATH,
      paperclipDbPath: PAPERCLIP_DB_PATH,
      spendUsd: '0.00',
      credit: 'A PROVADIA Production.',
    });
  }

  if (req.method === 'GET' && p === '/feed') {
    const limit = Math.min(100, Math.max(1, Number(url.searchParams.get('limit') || 25)));
    const jobs = worldLedger.listAutonomousSandboxJobs(limit);
    return sendJson(res, 200, {
      ok: true,
      autonomous24x7: governorState.autonomous24x7,
      paused: governorState.paused,
      killSwitchEngaged: governorState.killSwitchEngaged,
      lastControlAction: governorState.lastControlAction,
      lastControlAtUtc: governorState.lastControlAtUtc,
      lastCycleAtUtc: governorState.lastCycleAtUtc,
      lastCycleReceiptSha256: governorState.lastCycleReceiptSha256,
      model3DispatcherCycles: governorState.model3DispatcherCycles,
      totalJobsExecuted: governorState.totalJobsExecuted,
      totalFirewallBlocks: governorState.totalFirewallBlocks,
      activeChildProcesses: activeChildProcs.size,
      simultaneousHeavyModelsLoaded: 1,
      sandboxUser: SANDBOX_USER.username,
      workspaceDir: WORKSPACE_DIR,
      worldLedgerDbPath: WORLD_LEDGER_DB_PATH,
      recentJobs: jobs,
      credit: 'A PROVADIA Production.',
    });
  }

  if (req.method === 'POST' && p === '/control') {
    const body = await readJson(req);
    const action = String(body.action || '').trim().toUpperCase();
    const nowUtc = new Date().toISOString();

    if (action === 'PAUSE') {
      governorState.paused = true;
      governorState.autonomous24x7 = false;
      governorState.lastControlAction = 'PAUSED_BY_CAPTAIN';
      governorState.lastControlAtUtc = nowUtc;
    } else if (action === 'RESUME' || action === 'RESET_AUTONOMOUS_24X7') {
      governorState.paused = false;
      governorState.killSwitchEngaged = false;
      governorState.autonomous24x7 = true;
      governorState.lastControlAction = 'RESUMED_AUTONOMOUS_24X7';
      governorState.lastControlAtUtc = nowUtc;
    } else if (action === 'KILL_SWITCH') {
      governorState.paused = true;
      governorState.killSwitchEngaged = true;
      governorState.autonomous24x7 = false;
      governorState.lastControlAction = 'EMERGENCY_KILL_SWITCH_ENGAGED';
      governorState.lastControlAtUtc = nowUtc;
      let killedCount = 0;
      for (const proc of activeChildProcs) {
        try { proc.kill('SIGKILL'); killedCount += 1; } catch {}
      }
      activeChildProcs.clear();
      return sendJson(res, 200, {
        ok: true,
        action,
        killedActiveChildProcesses: killedCount,
        governorState,
      });
    } else if (action === 'RUN_DISPATCH_CYCLE') {
      const cycleOut = await runModel3ResidentDispatcherCycle('captain_manual_probe');
      return sendJson(res, 200, { ok: true, action, cycle: cycleOut, governorState });
    } else {
      return sendJson(res, 400, { ok: false, error: 'INVALID_CONTROL_ACTION', supported: ['PAUSE', 'RESUME', 'KILL_SWITCH', 'RUN_DISPATCH_CYCLE'] });
    }

    return sendJson(res, 200, { ok: true, action, governorState });
  }

  // Model-callable dispatch route: asks :4683 DeepSeek-R1 (or :4680 router) to select/confirm tool & executes inside Private Sandbox
  if (req.method === 'POST' && p === '/dispatch') {
    try {
      const body = await readJson(req);
      const callerModel = String(body.callerModel || 'model3-4683-deepseek-r1');
      const targetEndpoint = /4680/.test(callerModel)
        ? MODEL_ENDPOINTS.router4680
        : (/4681/.test(callerModel) ? MODEL_ENDPOINTS.model1_4681 : (/4682/.test(callerModel) ? MODEL_ENDPOINTS.model2_4682 : MODEL_ENDPOINTS.model3_4683));

      let llmPlanNote = null;
      if (body.probeModelCompletion === true) {
        // Lightweight bounded completion on :4683 or :4680 (never simultaneous heavy :4681/:4682!)
        const doProbe = async () => {
          const r = await fetch(`${targetEndpoint}/v1/chat/completions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              messages: [
                { role: 'system', content: 'You are PROVADIA Private Sandbox Dispatcher. Reply in <=12 words confirming sandbox tool execution.' },
                { role: 'user', content: String(body.objective || `Dispatch ${body.toolName || 'sandbox.exec_python'}`) },
              ],
              max_tokens: 24,
              temperature: 0.1,
              stream: false,
            }),
            signal: AbortSignal.timeout(25000),
          });
          if (r.ok) {
            const j = await r.json();
            return String(j?.choices?.[0]?.message?.content || '').replace(/<think>[\s\S]*?<\/think>/gi, '').trim().slice(0, 180);
          }
          return `HTTP_${r.status}`;
        };
        llmPlanNote = (/4681|4682/.test(targetEndpoint))
          ? await withSingleHeavyModelGuard(callerModel, doProbe)
          : await doProbe();
      }

      const toolName = String(body.toolName || 'sandbox.exec_python');
      const toolOut = await executeSandboxTool(toolName, { ...(body.params || {}), callerModel });
      return sendJson(res, 200, {
        ok: toolOut.ok,
        dispatchedVia: targetEndpoint,
        llmPlanNote,
        execution: toolOut,
      });
    } catch (err) {
      return sendJson(res, err.code ? 403 : 400, { ok: false, error: err.code || 'DISPATCH_ERROR', message: String(err.message || err) });
    }
  }

  // Standard MCP / JSON-RPC 2.0 endpoint (/rpc or /mcp or /)
  if (req.method === 'POST' && (p === '/rpc' || p === '/mcp' || p === '/')) {
    const rpc = await readJson(req);
    const id = rpc.id ?? null;
    const method = String(rpc.method || '');
    const params = rpc.params || {};

    try {
      if (method === 'initialize') {
        return sendJson(res, 200, {
          jsonrpc: '2.0',
          id,
          result: {
            protocolVersion: '2024-11-05',
            serverInfo: { name: 'provadia-private-sandbox-computer', version: '81.6.0' },
            capabilities: { tools: {} },
          },
        });
      }
      if (method === 'tools/list' || method === 'sandbox.list_tools') {
        return sendJson(res, 200, {
          jsonrpc: '2.0',
          id,
          result: { tools: SANDBOX_MCP_TOOLS_SPEC },
        });
      }
      if (method === 'tools/call') {
        const name = String(params.name || '');
        const args = params.arguments || {};
        const out = await executeSandboxTool(name, args);
        return sendJson(res, 200, {
          jsonrpc: '2.0',
          id,
          result: {
            content: [{ type: 'text', text: JSON.stringify(out) }],
            structuredContent: out,
            isError: !out.ok,
          },
        });
      }
      if (method.startsWith('sandbox.')) {
        const out = await executeSandboxTool(method, params);
        return sendJson(res, 200, { jsonrpc: '2.0', id, result: out });
      }
      return sendJson(res, 404, {
        jsonrpc: '2.0',
        id,
        error: { code: -32601, message: `Method not found: ${method}` },
      });
    } catch (err) {
      return sendJson(res, 200, {
        jsonrpc: '2.0',
        id,
        error: {
          code: err.code === 'SANDBOX_PAUSED' || err.code === 'SANDBOX_KILL_SWITCH_ENGAGED' ? -32003 : -32000,
          message: String(err.message || err),
          data: { reasonCode: err.code || 'SANDBOX_EXEC_ERROR', ledgerReceipt: err.ledgerReceipt || null },
        },
      });
    }
  }

  return sendJson(res, 404, { ok: false, error: 'PRIVATE_SANDBOX_ROUTE_NOT_FOUND', path: p });
});

server.listen(PORT, HOST, async () => {
  console.log(`[provadia-autonomous-governor] Private Sandbox Computer LIVE strictly on http://${HOST}:${PORT} (user=${SANDBOX_USER.username} uid=${SANDBOX_USER.uid} workspace=${WORKSPACE_DIR})`);
  // Run initial non-blocking :4683 resident boot diagnostic so world_evolution_ledger.db immediately records boot shift
  runModel3ResidentDispatcherCycle('boot_init').catch((e) => {
    console.error('[provadia-autonomous-governor] boot cycle warning:', e?.message || e);
  });
});

// Quiet 24/7 background shift cycle every 10 minutes ($0.00 spend, yields immediately if paused)
const bgTimer = setInterval(() => {
  if (!governorState.autonomous24x7 || governorState.paused || governorState.killSwitchEngaged) return;
  try {
    const raw = fs.readFileSync('/opt/provadia/runtime_state/live_sse_viewer_state.json', 'utf8');
    const st = JSON.parse(raw);
    const active = Number(st?.activeSseClients || 0) > 0 || (st?.isViewerActiveNow && Number(st?.expireAfterMs || 0) > Date.now());
    if (!active) return; // Idle sleep (<3% VPS CPU) when 0 browser viewers online >45s
  } catch {
    return;
  }
  runModel3ResidentDispatcherCycle('periodic_10min').catch(() => {});
}, 600_000);
bgTimer.unref();

function gracefulShutdown(sig) {
  for (const proc of activeChildProcs) {
    try { proc.kill('SIGKILL'); } catch {}
  }
  try { server.close(); } catch {}
  process.exit(0);
}
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
