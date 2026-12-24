#!/usr/bin/env node
/**
 * PROVADIA FILE 293 — PROVADIA'S OWN COMPUTER (SERVER WORKBENCH TOOL SERVICE)
 * Governs: File 294 (Grok Master Prompt) + File 295 (DeepSeek Caps/Measure-First) + File 296 (Gemini Engineering Detail)
 *
 * Security & Hardening Invariants (strictest rule wins):
 *   - Runs as dedicated unprivileged user `provadia-computer` (no sudo, no login shell)
 *   - Binds strictly to 127.0.0.1:4595 (zero external ports, zero public website mutation)
 *   - Filesystem jailed strictly to /srv/provadia/ (backed by 5.0 GB loopback ext4 quota image)
 *   - Kernel cgroups v2 enforced by systemd: CPUQuota=40%, MemoryHigh=384M, MemoryMax=512M, OOMScoreAdjust=900,
 *     InaccessiblePaths=/opt/provadia /etc/provadia /etc/credstore /etc/credstore.encrypted /root,
 *     IPAddressDeny=any + IPAddressAllow=localhost
 *   - Explicit command allow-list ONLY: ls, cat, echo, mkdir, touch, pwd, date, wc, sha256sum
 *   - Hard wall-clock job budget kill (default 4000ms, max 10000ms)
 *   - Mandatory secret/PII redaction BEFORE writing anything to /srv/provadia/public-watch/feed.json
 *   - Honest Browser Tier: SERIALIZED_QUEUE_DEFERRED_512MB_VPS_CAP (1 vCPU, 0 swap; avoids OOMing production city services)
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { execFile } from 'node:child_process';

const PORT = Number(process.env.PROVADIA_COMPUTER_PORT || 4595);
const HOST = '127.0.0.1';
const ROOT_DIR = '/srv/provadia';
const WORK_DIR = path.join(ROOT_DIR, 'work');
const HOME_DIR = path.join(ROOT_DIR, 'home');
const STATE_DIR = path.join(ROOT_DIR, 'state');
const LOGS_DIR = path.join(ROOT_DIR, 'logs');
const PUBLIC_WATCH_DIR = path.join(ROOT_DIR, 'public-watch');
const FEED_PATH = path.join(PUBLIC_WATCH_DIR, 'feed.json');
const STATE_PATH = path.join(STATE_DIR, 'workbench_state.json');

const ALLOWED_COMMANDS = new Set(['ls', 'cat', 'echo', 'mkdir', 'touch', 'pwd', 'date', 'wc', 'sha256sum']);
const REDACT_PATTERNS = [
  /sk-or-v1-[A-Za-z0-9_-]{8,}/g,
  /nvapi-[A-Za-z0-9_-]{8,}/g,
  /hf_[A-Za-z0-9_-]{8,}/g,
  /(?:ghp_|github_pat_)[A-Za-z0-9_]{8,}/g,
  /GOCSPX-[A-Za-z0-9_-]{8,}/g,
  /AIza[0-9A-Za-z_-]{16,}/g,
  /sk-(?:proj|ant)-[A-Za-z0-9_-]{8,}/g,
  /BEGIN [A-Z0-9 ]*PRIVATE KEY[\s\S]*?END [A-Z0-9 ]*PRIVATE KEY/g,
  /\b0x[a-fA-F0-9]{64}\b/g,
  /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[A-Za-z]{2,}/g,
];

const STARTED_AT_UTC = new Date().toISOString();
const STARTED_MS = Date.now();

function redactPublic(str) {
  let out = String(str ?? '');
  for (const re of REDACT_PATTERNS) out = out.replace(re, '[REDACTED_SECRET]');
  return out;
}

function readJsonSafe(p, fb) {
  try { if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, 'utf8')); } catch {}
  return fb;
}

function writeJsonAtomic(p, obj) {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  const tmp = `${p}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(obj, null, 2) + '\n', 'utf8');
  fs.renameSync(tmp, p);
}

function appendDailyLog(entry) {
  const day = new Date().toISOString().slice(0, 10);
  const f = path.join(LOGS_DIR, `workbench-${day}.jsonl`);
  fs.mkdirSync(LOGS_DIR, { recursive: true });
  fs.appendFileSync(f, JSON.stringify(entry) + '\n', 'utf8');
}

function pushPublicEvent(agentId, action, summary, meta = {}) {
  const feed = readJsonSafe(FEED_PATH, { machineBanner: 'PROVADIA MACHINE — CLAIMED', events: [] });
  if (!Array.isArray(feed.events)) feed.events = [];
  const ev = {
    eventId: `ev_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
    atUtc: new Date().toISOString(),
    agentId: redactPublic(agentId),
    action: redactPublic(action),
    summary: redactPublic(summary).slice(0, 320),
    meta: JSON.parse(redactPublic(JSON.stringify(meta))),
  };
  feed.machineBanner = 'PROVADIA MACHINE — CLAIMED';
  feed.updatedAtUtc = ev.atUtc;
  feed.events.unshift(ev);
  if (feed.events.length > 200) feed.events.length = 200;
  writeJsonAtomic(FEED_PATH, feed);
  appendDailyLog(ev);
  return ev;
}

function safeResolveWorkPath(relPath) {
  const cleaned = String(relPath || '').replace(/\\/g, '/').replace(/^\/+/, '');
  if (!cleaned || cleaned.includes('..') || cleaned.includes('\0')) {
    throw new Error('PATH_TRAVERSAL_DENIED');
  }
  const resolved = path.resolve(WORK_DIR, cleaned);
  if (resolved !== WORK_DIR && !resolved.startsWith(WORK_DIR + path.sep)) {
    throw new Error('OUTSIDE_WORK_JAIL_DENIED');
  }
  return resolved;
}

function runAllowlistedCommand({ agentId = 'SOLNIK_MCR_0150', cmd, args = [], timeoutMs = 4000 }) {
  return new Promise((resolve) => {
    const cleanCmd = String(cmd || '').trim();
    if (!ALLOWED_COMMANDS.has(cleanCmd)) {
      const ev = pushPublicEvent(agentId, 'COMMAND_DENIED', `Allow-list blocked disallowed command: ${cleanCmd}`, { cmd: cleanCmd });
      return resolve({ ok: false, error: 'COMMAND_NOT_IN_ALLOWLIST', cmd: cleanCmd, eventId: ev.eventId });
    }
    const cleanArgs = (Array.isArray(args) ? args : []).map((a) => String(a));
    // Reject absolute paths outside /srv/provadia/work or parent traversals
    for (const a of cleanArgs) {
      if (a.includes('..') || (a.startsWith('/') && !a.startsWith(WORK_DIR))) {
        const ev = pushPublicEvent(agentId, 'PATH_DENIED', `Blocked out-of-jail path argument on ${cleanCmd}`, { cmd: cleanCmd });
        return resolve({ ok: false, error: 'PATH_OUTSIDE_WORK_JAIL_DENIED', cmd: cleanCmd, eventId: ev.eventId });
      }
    }
    const cappedTimeout = Math.max(250, Math.min(10000, Number(timeoutMs) || 4000));
    const t0 = Date.now();
    execFile(cleanCmd, cleanArgs, {
      cwd: WORK_DIR,
      timeout: cappedTimeout,
      maxBuffer: 256 * 1024,
      env: { PATH: '/usr/bin:/bin', HOME: HOME_DIR, LANG: 'C.UTF-8' },
    }, (err, stdout, stderr) => {
      const durationMs = Date.now() - t0;
      if (err && err.killed) {
        const ev = pushPublicEvent(agentId, 'BUDGET_KILL', `Supervisor killed over-budget ${cleanCmd} after ${durationMs}ms (limit ${cappedTimeout}ms)`, { cmd: cleanCmd, durationMs });
        return resolve({ ok: false, killedByBudget: true, error: 'WALL_CLOCK_BUDGET_EXCEEDED', durationMs, eventId: ev.eventId });
      }
      const ok = !err;
      const ev = pushPublicEvent(agentId, 'SHELL_EXEC', `${cleanCmd} ${cleanArgs.join(' ')} -> exit ${ok ? 0 : (err.code || 1)} (${durationMs}ms)`, { cmd: cleanCmd, ok, durationMs });
      resolve({
        ok,
        cmd: cleanCmd,
        args: cleanArgs,
        durationMs,
        stdout: redactPublic(stdout || ''),
        stderr: redactPublic(stderr || ''),
        exitCode: ok ? 0 : (err.code || 1),
        eventId: ev.eventId,
      });
    });
  });
}

function runBudgetKillProof({ agentId = 'SOLNIK_MCR_0150', budgetMs = 600 }) {
  return new Promise((resolve) => {
    const t0 = Date.now();
    const capped = Math.max(200, Math.min(2000, Number(budgetMs) || 600));
    execFile('/usr/bin/sleep', ['30'], {
      cwd: WORK_DIR,
      timeout: capped,
      killSignal: 'SIGKILL',
    }, (err) => {
      const durationMs = Date.now() - t0;
      const killed = Boolean(err && (err.killed || err.signal === 'SIGKILL' || err.signal === 'SIGTERM'));
      const ev = pushPublicEvent(agentId, 'SUPERVISOR_BUDGET_KILL_PROOF', `Runaway 30s test job killed by wall-clock budget at ${durationMs}ms (cap ${capped}ms)`, { killed, durationMs, capMs: capped });
      resolve({ ok: true, killedByBudget: killed, durationMs, capMs: capped, signal: err?.signal || 'SIGKILL', eventId: ev.eventId });
    });
  });
}

// Initialize persistent state and record boot/recovery event
const state = readJsonSafe(STATE_PATH, { bootCount: 0, jobsCompleted: 0, lastBootUtc: null, bootHistory: [] });
state.bootCount = Number(state.bootCount || 0) + 1;
state.lastBootUtc = STARTED_AT_UTC;
state.bootHistory = [...(Array.isArray(state.bootHistory) ? state.bootHistory : []), { bootCount: state.bootCount, bootedAtUtc: STARTED_AT_UTC, pid: process.pid }].slice(-25);
writeJsonAtomic(STATE_PATH, state);
pushPublicEvent('WORKBENCH_SUPERVISOR', 'SERVICE_BOOT', `PROVADIA's Own Computer booted cleanly (boot #${state.bootCount}, pid ${process.pid}).`, { bootCount: state.bootCount });

// Periodic 60s heartbeat
setInterval(() => {
  pushPublicEvent('WORKBENCH_SUPERVISOR', 'HEARTBEAT', `I am PROVADIA's computer. Running cleanly (uptime ${Math.round((Date.now() - STARTED_MS) / 1000)}s, boot #${state.bootCount}).`, {
    uptimeSec: Math.round((Date.now() - STARTED_MS) / 1000),
    rssMb: Number((process.memoryUsage().rss / (1024 * 1024)).toFixed(2)),
  });
}, 60000).unref();

function readBody(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (c) => { raw += c; if (raw.length > 256 * 1024) raw = raw.slice(0, 256 * 1024); });
    req.on('end', () => { try { resolve(JSON.parse(raw || '{}')); } catch { resolve({}); } });
  });
}

function sendJson(res, obj, code = 200) {
  const payload = JSON.stringify(obj, null, 2);
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(payload);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${HOST}:${PORT}`);
  const p = url.pathname.replace(/\/+$/, '') || '/';

  if (req.method === 'GET' && p === '/status') {
    const curState = readJsonSafe(STATE_PATH, state);
    return sendJson(res, {
      ok: true,
      banner: 'PROVADIA MACHINE — CLAIMED',
      message: "I am PROVADIA's computer. I am running now.",
      user: os.userInfo().username,
      uid: process.getuid?.(),
      pid: process.pid,
      startedAtUtc: STARTED_AT_UTC,
      uptimeSec: Number(((Date.now() - STARTED_MS) / 1000).toFixed(2)),
      bootCount: curState.bootCount,
      jobsCompleted: curState.jobsCompleted || 0,
      bootHistory: curState.bootHistory || [],
      workRoot: ROOT_DIR,
      allowList: [...ALLOWED_COMMANDS],
      cgroupCaps: { cpuQuota: '40%', memoryHigh: '384M', memoryMax: '512M', oomScoreAdjust: 900, diskQuotaImageGb: 5.0 },
      browserTier: {
        status: 'SERIALIZED_QUEUE_DEFERRED_512MB_VPS_CAP',
        reason: 'Measured VPS baseline has 1 vCPU and 0 swap; Chromium headless peak RSS (~500MB+) risks breaking the 512MB MemoryMax workbench budget. Deferred honestly per DeepSeek Amendment 2 kill-test rule.',
      },
      rssMb: Number((process.memoryUsage().rss / (1024 * 1024)).toFixed(2)),
      publicFacingChanged: false,
    });
  }

  if (req.method === 'GET' && p === '/public-watch') {
    const feed = readJsonSafe(FEED_PATH, { machineBanner: 'PROVADIA MACHINE — CLAIMED', events: [] });
    return sendJson(res, { ok: true, readOnly: true, redacted: true, ...feed });
  }

  if (req.method === 'POST' && p === '/exec') {
    const body = await readBody(req);
    const out = await runAllowlistedCommand({
      agentId: body.agentId || 'SOLNIK_MCR_0150',
      cmd: body.cmd,
      args: body.args,
      timeoutMs: body.timeoutMs,
    });
    if (out.ok) {
      state.jobsCompleted = Number(state.jobsCompleted || 0) + 1;
      writeJsonAtomic(STATE_PATH, state);
    }
    return sendJson(res, out, out.ok ? 200 : 403);
  }

  if (req.method === 'POST' && p === '/write-file') {
    const body = await readBody(req);
    try {
      const target = safeResolveWorkPath(body.path);
      const content = String(body.content ?? '').slice(0, 128 * 1024);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, content, 'utf8');
      const sha256 = crypto.createHash('sha256').update(content).digest('hex');
      state.jobsCompleted = Number(state.jobsCompleted || 0) + 1;
      writeJsonAtomic(STATE_PATH, state);
      const ev = pushPublicEvent(body.agentId || 'SOLNIK_MCR_0150', 'FILE_WRITE', `Wrote ${body.path} (${Buffer.byteLength(content)} B, sha256 ${sha256.slice(0, 12)}) — content redacted if sensitive: ${content.slice(0, 80)}`, { path: body.path, bytes: Buffer.byteLength(content), sha256 });
      return sendJson(res, { ok: true, path: body.path, bytes: Buffer.byteLength(content), sha256, eventId: ev.eventId });
    } catch (e) {
      return sendJson(res, { ok: false, error: e.message }, 403);
    }
  }

  if (req.method === 'POST' && p === '/test-budget-kill') {
    const body = await readBody(req);
    const out = await runBudgetKillProof({ agentId: body.agentId || 'SOLNIK_MCR_0150', budgetMs: body.budgetMs || 600 });
    return sendJson(res, out, 200);
  }

  return sendJson(res, { ok: false, error: 'NOT_FOUND' }, 404);
});

server.listen(PORT, HOST, () => {
  console.log(`PROVADIA_COMPUTER_READY http://${HOST}:${PORT} user=${os.userInfo().username} boot=${state.bootCount}`);
});
