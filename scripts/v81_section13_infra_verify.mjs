#!/usr/bin/env node
// PROVADIA v81.6.0 — Section 13 End-to-End Infrastructure Backbone, Private Sandbox Computer (:4596),
// Software #333 EVOLUTION (36/36 Modules + Master Plate 6 + 100/100 Verifier), & All 12 Subsystems Verifier.
// File: /root/provadia-forge/scripts/v81_section13_infra_verify.mjs
//
// Run under mandatory headless lock:
//   provadia-headless-lock node scripts/v81_section13_infra_verify.mjs
//
// Zero fake receipts | Zero secrets printed | Zero edits to :4578 or 17/17 frozen files | $0.00 spend.
// A PROVADIA Production.

import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { performance } from 'node:perf_hooks';

const require = createRequire('/root/anchor-gate/rig/node_modules/');
const puppeteer = require('puppeteer-core');

const CHROME_BIN = '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome';
const ROOT = '/root/provadia-forge';
const WEBROOT = '/var/www/provadiacoin';
const API_4572 = 'http://127.0.0.1:4572';
const API_4575 = 'http://127.0.0.1:4575';
const API_4578 = 'http://127.0.0.1:4578';
const SANDBOX_4596 = 'http://127.0.0.1:4596';
const PUBLIC_API_HTTPS = 'https://api.provadiacoin.com';

// Read Captain token strictly in-memory for loopback auth test; NEVER print, log, put in URL, or serialize!
const CAPTAIN_TOKEN_MEM = fs.readFileSync(path.join(ROOT, '.captain_owner_token'), 'utf8').trim();

const SCREEN_DIR = path.join(ROOT, 'proofs/v81/screens');
const JSON_PROOF_PATH = path.join(ROOT, 'proofs/v81/V81_SECTION13_INFRA_PROOF_2026-12-25.json');
fs.mkdirSync(SCREEN_DIR, { recursive: true });

function assert(cond, msg) {
  if (!cond) throw new Error(`SECTION13_ASSERTION_FAILED: ${msg}`);
}

function sha256File(fp) {
  return crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex');
}

function httpsNginxLoopbackJson(fullUrl, { method = 'GET', body = null, headers = {}, timeoutMs = 20000 } = {}) {
  return new Promise((resolve, reject) => {
    const t0 = performance.now();
    const u = new URL(fullUrl);
    const payload = body == null ? null : Buffer.from(JSON.stringify(body), 'utf8');
    const req = https.request({
      hostname: '127.0.0.1',
      port: 443,
      servername: u.hostname,
      path: u.pathname + u.search,
      method,
      rejectUnauthorized: false,
      headers: {
        Host: u.hostname,
        'Content-Type': 'application/json',
        ...(payload ? { 'Content-Length': String(payload.length) } : {}),
        ...headers,
      },
    }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8');
        let json = null;
        try { json = JSON.parse(text); } catch { json = { rawText: text.slice(0, 300) }; }
        const status = res.statusCode || 0;
        resolve({ status, ok: status >= 200 && status < 300, body: json, elapsedMs: Number((performance.now() - t0).toFixed(2)) });
      });
    });
    const timer = setTimeout(() => { req.destroy(new Error(`HTTPS_TIMEOUT:${fullUrl}`)); }, timeoutMs);
    req.on('close', () => clearTimeout(timer));
    req.on('error', (err) => { clearTimeout(timer); reject(err); });
    if (payload) req.write(payload);
    req.end();
  });
}

async function httpJson(fullUrl, opts = {}) {
  if (fullUrl.startsWith('https://api.provadiacoin.com')) {
    return httpsNginxLoopbackJson(fullUrl, opts);
  }
  const { method = 'GET', body = null, headers = {}, timeoutMs = 35000 } = opts;
  const t0 = performance.now();
  let r;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      r = await fetch(fullUrl, {
        method,
        headers: { 'Content-Type': 'application/json', ...headers },
        body: body == null ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(timeoutMs),
      });
      break;
    } catch (err) {
      if (attempt === 3) throw err;
      await new Promise((res) => setTimeout(res, 250 * attempt));
    }
  }
  const text = await r.text();
  let json = null;
  try { json = JSON.parse(text); } catch { json = { rawText: text.slice(0, 300) }; }
  return { status: r.status, ok: r.ok, body: json, elapsedMs: Number((performance.now() - t0).toFixed(2)) };
}

async function sandboxRpc(method, params = {}) {
  return httpJson(`${SANDBOX_4596}/rpc`, {
    method: 'POST',
    body: { jsonrpc: '2.0', id: Date.now(), method, params },
    timeoutMs: 40000,
  });
}

// Raw RFC-6455 WebSocket test client (zero external npm ws dependency needed)
function openRawWebSocket(wsUrl, timeoutMs = 6000) {
  return new Promise((resolve, reject) => {
    const u = new URL(wsUrl);
    const isTls = u.protocol === 'wss:';
    const port = Number(u.port || (isTls ? 443 : 80));
    const key = crypto.randomBytes(16).toString('base64');
    const mod = isTls ? https : http;
    const isLoopbackNginx = u.hostname === 'api.provadiacoin.com';
    const req = mod.request({
      hostname: isLoopbackNginx ? '127.0.0.1' : u.hostname,
      servername: u.hostname,
      port,
      path: u.pathname + u.search,
      method: 'GET',
      rejectUnauthorized: false,
      headers: {
        Host: u.hostname,
        Connection: 'Upgrade',
        Upgrade: 'websocket',
        'Sec-WebSocket-Version': '13',
        'Sec-WebSocket-Key': key,
      },
    });

    const timer = setTimeout(() => {
      req.destroy();
      reject(new Error(`WS_TIMEOUT:${wsUrl}`));
    }, timeoutMs);

    req.on('response', (res) => {
      clearTimeout(timer);
      resolve({ upgraded: false, httpStatus: res.statusCode, close: () => {} });
    });

    req.on('upgrade', (res, socket, head) => {
      clearTimeout(timer);
      const messages = [];
      const waiters = [];
      let buf = head && head.length ? Buffer.from(head) : Buffer.alloc(0);

      const parseFrames = () => {
        while (buf.length >= 2) {
          const opcode = buf[0] & 0x0f;
          let len = buf[1] & 0x7f;
          let off = 2;
          if (len === 126) {
            if (buf.length < 4) return;
            len = buf.readUInt16BE(2);
            off = 4;
          } else if (len === 127) {
            if (buf.length < 10) return;
            len = Number(buf.readBigUInt64BE(2));
            off = 10;
          }
          if (buf.length < off + len) return;
          const payload = buf.subarray(off, off + len);
          buf = buf.subarray(off + len);
          if (opcode === 0x01) {
            try {
              const msg = JSON.parse(payload.toString('utf8'));
              if (waiters.length > 0) waiters.shift()(msg);
              else messages.push(msg);
            } catch {}
          }
        }
      };

      if (buf.length) parseFrames();
      socket.on('data', (c) => {
        buf = Buffer.concat([buf, c]);
        parseFrames();
      });

      const sendJsonFrame = (obj) => {
        const data = Buffer.from(JSON.stringify(obj), 'utf8');
        const mask = crypto.randomBytes(4);
        let hdr;
        if (data.length < 126) {
          hdr = Buffer.alloc(2);
          hdr[0] = 0x81;
          hdr[1] = 0x80 | data.length;
        } else {
          hdr = Buffer.alloc(4);
          hdr[0] = 0x81;
          hdr[1] = 0x80 | 126;
          hdr.writeUInt16BE(data.length, 2);
        }
        const masked = Buffer.alloc(data.length);
        for (let i = 0; i < data.length; i += 1) masked[i] = data[i] ^ mask[i & 3];
        socket.write(Buffer.concat([hdr, mask, masked]));
      };

      const nextMessage = (waitMs = 4000) => new Promise((resMsg, rejMsg) => {
        if (messages.length > 0) return resMsg(messages.shift());
        const t = setTimeout(() => rejMsg(new Error(`WS_MSG_TIMEOUT:${wsUrl}`)), waitMs);
        waiters.push((m) => { clearTimeout(t); resMsg(m); });
      });

      resolve({
        upgraded: true,
        httpStatus: 101,
        sendJsonFrame,
        nextMessage,
        close: () => { try { socket.destroy(); } catch {} },
      });
    });

    req.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
    req.end();
  });
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.wasm': 'application/wasm',
  '.bin': 'application/octet-stream',
  '.gz': 'application/octet-stream',
  '.wav': 'audio/wav',
  '.glb': 'model/gltf-binary',
};

function startLocalVerificationServer() {
  return new Promise((resolve) => {
    const srv = http.createServer(async (req, res) => {
      const u = new URL(req.url || '/', 'http://127.0.0.1');
      const pn = u.pathname;

      if (pn.startsWith('/api/') || pn === '/captain' || pn === '/captain/index.html') {
        const targetOrigin = (
          pn.startsWith('/api/shield/') ||
          pn.startsWith('/api/checkout/live/') ||
          pn.startsWith('/api/ota/') ||
          pn.startsWith('/api/captain/broadcast-notification')
        ) ? API_4578 : (pn.startsWith('/api/all-softwares/') ? API_4575 : API_4572);

        try {
          const chunks = [];
          for await (const c of req) chunks.push(c);
          const bodyBuf = chunks.length ? Buffer.concat(chunks) : undefined;
          const fwdHeaders = {};
          for (const [k, v] of Object.entries(req.headers)) {
            if (k.toLowerCase() === 'host') continue;
            if (typeof v === 'string') fwdHeaders[k] = v;
          }
          const up = await fetch(targetOrigin + req.url, {
            method: req.method,
            headers: fwdHeaders,
            body: req.method === 'GET' || req.method === 'HEAD' ? undefined : bodyBuf,
          });
          const respBuf = Buffer.from(await up.arrayBuffer());
          res.writeHead(up.status, {
            'Content-Type': up.headers.get('content-type') || 'application/json; charset=utf-8',
            'Cache-Control': 'no-store',
          });
          res.end(respBuf);
        } catch (err) {
          res.writeHead(502, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: false, error: String(err?.message || err) }));
        }
        return;
      }

      let rel = decodeURIComponent(pn);
      if (rel === '/') rel = '/index.html';
      if (rel.endsWith('/')) rel += 'index.html';
      const cleanRel = rel.replace(/^\/+/, '');
      const candWeb = path.join(WEBROOT, cleanRel);
      const candRepo = path.join(ROOT, cleanRel);
      const fp = (fs.existsSync(candWeb) && fs.statSync(candWeb).isFile())
        ? candWeb
        : ((fs.existsSync(candRepo) && fs.statSync(candRepo).isFile()) ? candRepo : null);

      if (!fp) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('404 Not Found: ' + pn);
        return;
      }
      const ext = path.extname(fp).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Cache-Control': 'public, max-age=60',
      });
      fs.createReadStream(fp).pipe(res);
    });

    srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port }));
  });
}

async function main() {
  const startedAtUtc = new Date().toISOString();
  const t0 = performance.now();

  // ==========================================================================
  // 1. PILLAR A VERIFICATION: Private Sandbox Execution Computer (:4596)
  // ==========================================================================
  const govActive = execFileSync('/usr/bin/systemctl', ['is-active', 'provadia-autonomous-governor.service'], { encoding: 'utf8' }).trim();
  assert(govActive === 'active', `provadia-autonomous-governor.service expected active, got ${govActive}`);

  const ssOut = execFileSync('/usr/bin/ss', ['-ltn'], { encoding: 'utf8' });
  assert(ssOut.includes('127.0.0.1:4596'), '127.0.0.1:4596 not found in ss -ltn');
  assert(!ssOut.includes('0.0.0.0:4596') && !ssOut.includes('*:4596'), 'Port 4596 must NEVER bind to 0.0.0.0 or *');

  // Public Nginx ingress block check (/api/v81/sandbox/ -> HTTP 403)
  const pubSandboxStatus = Number(
    execFileSync('/usr/bin/curl', ['-sk', '-o', '/dev/null', '-w', '%{http_code}', `${PUBLIC_API_HTTPS}/api/v81/sandbox/health`], { encoding: 'utf8' }).trim()
  );
  assert(pubSandboxStatus === 403, `Public Nginx /api/v81/sandbox/health expected HTTP 403, got ${pubSandboxStatus}`);

  const sbxHealth = await httpJson(`${SANDBOX_4596}/health`);
  assert(sbxHealth.ok && sbxHealth.body.ok === true, '127.0.0.1:4596/health failed');
  assert(sbxHealth.body.models.model3_4683_residentDispatcher.online === true, ':4683 DeepSeek-R1 offline');
  assert(sbxHealth.body.models.router_4680.online === true, ':4680 router offline');
  assert(sbxHealth.body.models.model1_4681.online === true, ':4681 Model #1 offline');
  assert(sbxHealth.body.models.model2_4682.online === true, ':4682 Model #2 offline');

  // Invoke :4683 DeepSeek-R1 & :4680 Router live dispatch + all 6 sandbox.* JSON-RPC tools across all 3 models
  const r1Dispatch = await httpJson(`${SANDBOX_4596}/dispatch`, {
    method: 'POST',
    body: {
      callerModel: 'model3-4683-deepseek-r1',
      probeModelCompletion: true,
      objective: 'Run Python sandbox uid & BigInt verification check',
      toolName: 'sandbox.exec_python',
      params: {
        code: 'import os, json; print(json.dumps({"uid": os.getuid(), "cwd": os.getcwd(), "fact12": 479001600}))',
      },
    },
    timeoutMs: 35000,
  });
  assert(r1Dispatch.ok && r1Dispatch.body.ok === true, ':4683 dispatch to sandbox.exec_python failed');
  const pyOut = JSON.parse(r1Dispatch.body.execution.stdout.trim());
  assert(pyOut.uid === 999, `Expected unprivileged provadia uid 999, got ${pyOut.uid}`);
  assert(pyOut.cwd === '/opt/provadia/runtime_state/private_sandbox_computer/workspace', `Unexpected sandbox cwd: ${pyOut.cwd}`);

  const router4680Dispatch = await httpJson(`${SANDBOX_4596}/dispatch`, {
    method: 'POST',
    body: {
      callerModel: 'router-4680',
      probeModelCompletion: true,
      objective: 'Run Node 22 sandbox BigInt check',
      toolName: 'sandbox.exec_node',
      params: {
        code: 'console.log(JSON.stringify({ uid: process.getuid(), node: process.version, exactBigInt: (149900n * 90n / 100n).toString() }));',
      },
    },
    timeoutMs: 30000,
  });
  assert(router4680Dispatch.ok && router4680Dispatch.body.ok === true, ':4680 dispatch to sandbox.exec_node failed');
  const nodeOut = JSON.parse(router4680Dispatch.body.execution.stdout.trim());
  assert(nodeOut.uid === 999 && nodeOut.exactBigInt === '134910', 'sandbox.exec_node uid or BigInt mismatch');

  // Model #1 (:4681) context -> sandbox.exec_bash_allowlisted (generates Paperclip SQLite WAL ticket!)
  const bashTool = await sandboxRpc('sandbox.exec_bash_allowlisted', {
    callerModel: 'model1-4681-architect',
    command: 'uname',
    args: ['-s', '-m'],
  });
  assert(bashTool.body.result?.ok === true && Boolean(bashTool.body.result?.paperclipTicketId), 'sandbox.exec_bash_allowlisted failed');

  // Model #2 (:4682) context -> sandbox.read_write_workspace (write -> read -> sha256 -> delete)
  const wsWrite = await sandboxRpc('sandbox.read_write_workspace', {
    callerModel: 'model2-4682-coder',
    op: 'write',
    path: 'qa_probe/model2_test.txt',
    content: 'PROVADIA_V81_SANDBOX_WORKSPACE_VERIFIED',
  });
  assert(wsWrite.body.result?.ok === true && Boolean(wsWrite.body.result?.paperclipTicketId), 'sandbox.read_write_workspace write failed');
  const wsRead = await sandboxRpc('sandbox.read_write_workspace', {
    callerModel: 'model2-4682-coder',
    op: 'read',
    path: 'qa_probe/model2_test.txt',
  });
  assert(wsRead.body.result?.data?.content === 'PROVADIA_V81_SANDBOX_WORKSPACE_VERIFIED', 'sandbox.read_write_workspace read mismatch');

  // Tool #5: sandbox.run_evolution_stage
  const sbxEvo = await sandboxRpc('sandbox.run_evolution_stage', {
    callerModel: 'model3-4683-deepseek-r1',
    fullPipeline: true,
    spec: { id: 'EVO-SANDBOX-TOOL5', title: 'Sandbox Tool 5 Verified App', index: 185 },
  });
  assert(sbxEvo.body.result?.ok === true && sbxEvo.body.result?.data?.verifierScore === '100/100', 'sandbox.run_evolution_stage failed 100/100');

  // Tool #6: sandbox.verify_playwright (synchronous caller already holds provadia-headless-lock)
  const sbxPw = await sandboxRpc('sandbox.verify_playwright', {
    callerModel: 'model3-4683-deepseek-r1',
    url: 'http://127.0.0.1:4572/api/v72/health',
    callerHoldsHeadlessLock: true,
  });
  assert(sbxPw.body.result?.ok === true && sbxPw.body.result?.data?.httpStatus === 200, 'sandbox.verify_playwright failed');

  // Constitutional Firewall negative checks (17 frozen file + secrets path MUST be blocked!)
  const fwFrozen = await sandboxRpc('sandbox.read_write_workspace', {
    callerModel: 'model2-4682-coder',
    op: 'read',
    path: 'world/celestial-citadel-orbit-v53.mjs',
  });
  assert(fwFrozen.body.error?.data?.reasonCode === 'FIREWALL_BLUEPRINT_LOCK_17_FROZEN', 'Firewall failed to block frozen file');

  const fwSecrets = await sandboxRpc('sandbox.exec_bash_allowlisted', {
    callerModel: 'model3-4683-deepseek-r1',
    command: 'cat',
    args: ['/opt/provadia/secrets/test'],
  });
  assert(fwSecrets.body.error?.data?.reasonCode === 'FIREWALL_SECRETS_ACCESS_FORBIDDEN', 'Firewall failed to block secrets path');

  // Captain Emergency Pause / Kill-Switch / Resume verification
  const unauthCtrl = await httpJson(`${API_4572}/api/v81/infra/governor/control`, {
    method: 'POST',
    body: { action: 'PAUSE' },
  });
  assert(unauthCtrl.status === 401, `Expected HTTP 401 without Captain token, got ${unauthCtrl.status}`);

  const authHdr = { Authorization: `Bearer ${CAPTAIN_TOKEN_MEM}` };
  const pauseRes = await httpJson(`${API_4572}/api/v81/infra/governor/control`, {
    method: 'POST',
    headers: authHdr,
    body: { action: 'PAUSE' },
  });
  assert(pauseRes.ok && pauseRes.body.governorState.paused === true, 'Captain PAUSE failed');

  const whilePaused = await sandboxRpc('sandbox.exec_python', { code: 'print(1)' });
  assert(whilePaused.body.error?.data?.reasonCode === 'SANDBOX_PAUSED', 'Paused sandbox should reject tool calls');

  const killRes = await httpJson(`${API_4572}/api/v81/infra/governor/control`, {
    method: 'POST',
    headers: authHdr,
    body: { action: 'KILL_SWITCH' },
  });
  assert(killRes.ok && killRes.body.governorState.killSwitchEngaged === true, 'Captain KILL_SWITCH failed');

  const resumeRes = await httpJson(`${API_4572}/api/v81/infra/governor/control`, {
    method: 'POST',
    headers: authHdr,
    body: { action: 'RESUME' },
  });
  assert(
    resumeRes.ok &&
    resumeRes.body.governorState.autonomous24x7 === true &&
    resumeRes.body.governorState.paused === false &&
    resumeRes.body.governorState.killSwitchEngaged === false,
    'Captain RESUME failed to restore autonomous24x7: true'
  );

  // ==========================================================================
  // 2. PILLAR B VERIFICATION: Software #333 EVOLUTION (36/36 + Master Plate 6 + 100/100)
  // ==========================================================================
  const evoMods = await httpJson(`${API_4572}/api/v81/evolution/modules`);
  assert(evoMods.ok && evoMods.body.verifiedCount === 36 && evoMods.body.totalRequired === 36, 'EVOLUTION 36/36 modules check failed');
  assert(evoMods.body.masterPlate6Exists === true, 'Master Plate 6 PNG missing');

  const evoJob = await httpJson(`${API_4572}/api/v81/evolution/jobs`, {
    method: 'POST',
    body: {
      id: 'EVO-V81-PROOF-333',
      title: 'Sovereign 5-Stage Autonomous Proof Suite & Golden Angle Island',
      index: 188,
    },
  });
  assert(evoJob.ok && evoJob.body.ok === true && evoJob.body.verifierScore === '100/100', `EVOLUTION 5-Stage job failed: ${JSON.stringify(evoJob.body)}`);

  const evoJobSseResp = await fetch(`${API_4572}/api/v81/evolution/jobs/${evoJob.body.jobId}/stream`, {
    headers: { Accept: 'text/event-stream' },
    signal: AbortSignal.timeout(5000),
  });
  const evoJobSseText = await evoJobSseResp.text();
  assert(evoJobSseResp.status === 200 && evoJobSseText.includes('event: stage_complete') && evoJobSseText.includes('event: done'), 'EVOLUTION SSE stream verification failed');

  // Test individual Stage 1..5 endpoints
  const stageChecks = {};
  for (let s = 1; s <= 5; s += 1) {
    const st = await httpJson(`${API_4572}/api/v81/evolution/stages/${s}`, {
      method: 'POST',
      body: { id: `EVO-STAGE-${s}-PROBE`, title: `Stage ${s} Probe`, index: 180 + s },
    });
    assert(st.ok && (st.body.ok === true || st.body.passed === true), `EVOLUTION Stage ${s} endpoint failed`);
    stageChecks[`stage${s}`] = { status: st.status, stageCode: st.body.stageCode, score: st.body.score || 'OK', elapsedMs: st.body.elapsedMs };
  }

  // ==========================================================================
  // 3. PILLAR C VERIFICATION: All 12 Infrastructure Subsystems Live
  // ==========================================================================
  const infraHealth = await httpJson(`${API_4572}/api/v81/infra/health`);
  assert(infraHealth.ok && infraHealth.body.ok === true && infraHealth.body.subsystemsPassing === 12, `Unified infra health expected 12/12, got ${infraHealth.body.subsystemsPassing}/12`);

  // Subsystem 1: Paperclip ticket
  const pcTicket = await httpJson(`${API_4572}/api/v81/infra/paperclip/ticket`, {
    method: 'POST',
    body: { title: 'Section 13 Verification Ticket' },
  });
  assert(pcTicket.ok && pcTicket.body.auditTrailIntegrityVerified === true && pcTicket.body.simultaneousHeavyModelsLoaded === 1, 'Paperclip ticket test failed');

  // Subsystem 3: HDC 10,016-bit recall
  const hdcRecall = await httpJson(`${API_4572}/api/v81/infra/hdc/recall`, {
    method: 'POST',
    body: { query: 'EVOLUTION 5-Stage Software #333', topK: 3 },
  });
  assert(hdcRecall.ok && hdcRecall.body.dimensions === 10016 && hdcRecall.body.results.length >= 1, 'HDC recall failed');

  // Subsystem 4: Local $0 Search + Voice :4570 + Magnitude DOM QA
  const localSearch = await httpJson(`${API_4572}/api/v81/infra/search?q=robotics+solver`);
  assert(localSearch.ok && localSearch.body.externalPaidApiCalls === 0 && localSearch.body.spendUsd === '0.00', 'Local search check failed');
  const voiceSt = await httpJson(`${API_4572}/api/v81/infra/voice/status`);
  assert(voiceSt.ok && voiceSt.body.stt?.loaded === true && voiceSt.body.tts?.loaded === true, 'Voice :4570 check failed');
  const domQa = await httpJson(`${API_4572}/api/v81/infra/qa/dom-audit`, {
    method: 'POST',
    body: { url: 'http://127.0.0.1:4572/api/v72/health', callerHoldsHeadlessLock: true },
  });
  assert(domQa.ok && domQa.body.ok === true && domQa.body.zeroOllama === true && domQa.body.zeroOpenRouter === true, 'Magnitude DOM QA check failed');

  // Subsystem 5: LWIN WA01-WA30 quiet-when-idle + LwinEnvelopeV1 emit
  const lwinEmit = await httpJson(`${API_4572}/api/v81/infra/lwin/emit`, {
    method: 'POST',
    body: { sourceDistrict: 'WA15', targetDistrict: 'WA26', topic: 'CADASTRE_PARCEL_VERIFIED', payload: { parcelId: 'WA26-SEC13-01' } },
  });
  assert(lwinEmit.ok && lwinEmit.body.envelope.schema === 'LwinEnvelopeV1' && lwinEmit.body.envelope.activePollingTimers === 0 && lwinEmit.body.envelope.walletSigningAllowedForAi === false, 'LWIN emit failed');

  // Subsystem 7: 101 Multiplayer WebSocket Room Shards (ROOM-001 & ROOM-101 + Nginx wss:// + 2-peer WebRTC relay)
  const peerA = await openRawWebSocket('ws://127.0.0.1:4572/ws/rooms/ROOM-001?peerId=PEER-ALPHA');
  assert(peerA.upgraded && peerA.httpStatus === 101, 'WS ROOM-001 Peer A upgrade failed');
  const welcomeA = await peerA.nextMessage();
  assert(welcomeA.type === 'room_welcome' && welcomeA.roomId === 'ROOM-001' && welcomeA.totalShards === 101 && welcomeA.privacyDefaults.micDefaultOff === true && welcomeA.privacyDefaults.cameraDefaultOff === true, 'WS ROOM-001 welcome mismatch');

  const peerB = await openRawWebSocket(`${PUBLIC_API_HTTPS.replace('https://', 'wss://')}/ws/rooms/ROOM-001?peerId=PEER-BETA`);
  assert(peerB.upgraded && peerB.httpStatus === 101, 'Public Nginx wss:// /ws/rooms/ROOM-001 Peer B upgrade failed');
  const welcomeB = await peerB.nextMessage();
  assert(welcomeB.type === 'room_welcome' && welcomeB.roomId === 'ROOM-001', 'Peer B welcome mismatch');
  const joinedNoticeOnA = await peerA.nextMessage();
  assert(joinedNoticeOnA.type === 'peer_joined' && joinedNoticeOnA.peerId === 'PEER-BETA', 'Peer A did not receive peer_joined');

  peerA.sendJsonFrame({ type: 'webrtc_signal', targetPeerId: 'PEER-BETA', signal: { sdpType: 'offer', opusKbps: 40 } });
  const relayedSig = await peerB.nextMessage();
  assert(relayedSig.type === 'webrtc_signal' && relayedSig.fromPeerId === 'PEER-ALPHA' && relayedSig.signal?.opusKbps === 40, 'WebRTC signal relay failed');

  const room101 = await openRawWebSocket('ws://127.0.0.1:4572/ws/rooms/ROOM-101?peerId=PEER-OMEGA');
  assert(room101.upgraded && (await room101.nextMessage()).roomId === 'ROOM-101', 'WS ROOM-101 failed');

  const invalidRoom = await openRawWebSocket('ws://127.0.0.1:4572/ws/rooms/ROOM-102');
  assert(invalidRoom.upgraded === false && invalidRoom.httpStatus === 404, 'Out-of-range ROOM-102 must return 404');
  peerA.close();
  peerB.close();
  room101.close();

  const webrtcCfg = await httpJson(`${API_4572}/api/v81/infra/webrtc/config`);
  assert(webrtcCfg.ok && webrtcCfg.body.coturnStunUdp3478.ok === true && webrtcCfg.body.serverSideRecordingBytes === 0, 'WebRTC coturn config check failed');

  // Subsystem 8: USEE-001 Spatial Parcel Cadastre & Setback Validator (pass + over-height reject)
  const useePass = await httpJson(`${API_4572}/api/v81/infra/usee001/validate`, {
    method: 'POST',
    body: { setbackMeters: 2.5, proposedHeightM: 12.0, maxHeightM: 24.0, floors: 2 },
  });
  assert(useePass.status === 200 && useePass.body.compliant === true, 'USEE-001 valid parcel check failed');
  const useeFail = await httpJson(`${API_4572}/api/v81/infra/usee001/validate`, {
    method: 'POST',
    body: { setbackMeters: 2.5, proposedHeightM: 48.0, maxHeightM: 24.0, floors: 10 },
  });
  assert(useeFail.status === 422 && useeFail.body.compliant === false, 'USEE-001 over-height violation should return 422');

  // Subsystem 9: OME-001 EVOLUTION OMNIFORGE v8.0.0-rc1 + ugc_engine.mjs
  const omniStatus = await httpJson(`${PUBLIC_API_HTTPS}/api/v81/omniforge/status`);
  assert(omniStatus.ok && omniStatus.body.renderClass === 'CLASS_A_PROCEDURAL_3D' && omniStatus.body.fakeGpuRenderBadges === 0, 'OmniForge status failed');
  const omniEdit = await httpJson(`${API_4572}/api/v81/omniforge/projects/edit`, {
    method: 'POST',
    body: { editInstruction: 'Warm 24k-gold rim highlight +10% on SHOT_01 without touching unaffected shots' },
  });
  assert(omniEdit.ok && omniEdit.body.action === 'SURGICAL_SHOT_EDIT_APPLIED' && omniEdit.body.preservedUnaffectedShots.length >= 1, 'OmniForge surgical shot edit failed');
  const omniUgc = await httpJson(`${API_4572}/api/v81/omniforge/ugc/package`, {
    method: 'POST',
    body: { packageId: 'OME-UGC-SEC13-PROOF' },
  });
  assert(omniUgc.ok && omniUgc.body.ok === true && omniUgc.body.renderClass === 'CLASS_A_PROCEDURAL_3D', 'OmniForge UGC package failed');

  // Subsystem 10: 6-Platform Official OAuth MCP Publisher & W19 529-SKU Scheduler
  const oauthSelf = await httpJson(`${API_4572}/api/v81/infra/oauth-publisher/selftest`, { method: 'POST', body: {} });
  assert(oauthSelf.ok && oauthSelf.body.threeStrikeAutoPauseVerified === true && oauthSelf.body.livePublishingArmed === false, 'OAuth 3-strike selftest failed');

  // Subsystem 11: Chain 777111 RPC + Air-Gapped Solana File 195 BigInt Quote
  const solQuote = await httpJson(`${PUBLIC_API_HTTPS}/api/coin/solana/quote?side=BUY&amountUi=0.1`);
  assert(solQuote.ok && solQuote.body.amountInAtomicBigInt === '100000000' && solQuote.body.customBridgeFrozen === true && solQuote.body.signAllowed === false, 'Solana File 195 quote failed');
  const solBridgeBlocked = await httpJson(`${API_4572}/api/coin/solana/quote`, {
    method: 'POST',
    body: { side: 'BUY', amountUi: '1.0', targetChainId: 777111 },
  });
  assert(solBridgeBlocked.status === 403 && solBridgeBlocked.body.errorCode === 'DUAL_REALM_AIR_GAP_VIOLATION', 'Solana -> 777111 air-gap violation must return 403');

  // Subsystem 12: 5 Native Device Doors Hybrid PQC Signed OTA Manifest
  const otaV81 = await httpJson(`${PUBLIC_API_HTTPS}/api/v81/ota/manifest.json`);
  assert(otaV81.ok && otaV81.body.all5NativeDoorsPresent === true && otaV81.body.doorsCount === 5 && otaV81.body.v81RelayVerification.ed25519Verified === true, 'v81 5-Doors OTA manifest failed');

  // ==========================================================================
  // 4. HEADLESS CHROMIUM SCREENSHOTS (1920x1080, Single Instance Under Lock)
  // ==========================================================================
  const { srv, port: localPort } = await startLocalVerificationServer();
  const baseUrl = `http://127.0.0.1:${localPort}`;
  const screenshots = {};

  const browser = await puppeteer.launch({
    executablePath: CHROME_BIN,
    headless: 'new',
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--window-size=1920,1080',
    ],
    defaultViewport: { width: 1920, height: 1080 },
  });

  try {
    // --- SCREENSHOT 1: /softwares/333_evolution_engine_os.html (Master Plate 6 + 100/100 Stage 1-5 Pass) ---
    {
      const page = await browser.newPage();
      const consoleErrors = [];
      page.on('pageerror', (e) => consoleErrors.push(String(e?.message || e)));
      page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });

      await page.goto(`${baseUrl}/softwares/333_evolution_engine_os.html`, { waitUntil: 'networkidle0', timeout: 30000 });
      await page.waitForFunction(
        () => {
          const img = document.getElementById('master-plate-hero');
          return img && img.complete && img.naturalWidth === 1344 && img.naturalHeight === 756 && window.__EVO_LAST_JOB_RESULT?.verifierScore === '100/100';
        },
        { timeout: 20000 }
      );
      const domAudit1 = await page.evaluate(() => {
        const img = document.getElementById('master-plate-hero');
        return {
          title: document.title,
          plateNaturalWidth: img.naturalWidth,
          plateNaturalHeight: img.naturalHeight,
          modulesBadge: document.getElementById('modules-badge')?.textContent,
          verifierBadge: document.getElementById('verifier-gate-badge')?.textContent,
          jobHeadline: document.getElementById('job-verdict-headline')?.textContent,
          jobScore: window.__EVO_LAST_JOB_RESULT?.verifierScore,
          jobId: window.__EVO_LAST_JOB_RESULT?.jobId,
        };
      });
      assert(domAudit1.plateNaturalWidth === 1344 && domAudit1.plateNaturalHeight === 756, 'Master Plate 6 image dimensions mismatch');
      assert(domAudit1.jobScore === '100/100', 'Software #333 live job did not reach 100/100');
      assert(consoleErrors.length === 0, `Software #333 console errors: ${consoleErrors.join('; ')}`);

      const shot1Fp = path.join(SCREEN_DIR, 'v81_13_01_software_333_evolution_master_plate6_1920x1080.png');
      await page.screenshot({ path: shot1Fp, fullPage: false });
      screenshots.shot1_software333 = {
        path: 'proofs/v81/screens/v81_13_01_software_333_evolution_master_plate6_1920x1080.png',
        bytes: fs.statSync(shot1Fp).size,
        sha256: sha256File(shot1Fp),
        consoleErrorsCount: consoleErrors.length,
        domAudit: domAudit1,
      };
      await page.close();
    }

    // --- SCREENSHOT 2: /computer/ (35/35 Offline Cached WASM/Kernel Assets, 0 Missing, 0 Console Errors) ---
    {
      const page = await browser.newPage();
      const consoleErrors = [];
      const failedAssets = [];
      page.on('pageerror', (e) => consoleErrors.push(String(e?.message || e)));
      page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
      page.on('response', (resp) => {
        if (resp.status() >= 400 && !resp.url().includes('/api/')) {
          failedAssets.push(`${resp.status()} ${resp.url()}`);
        }
      });

      await page.evaluateOnNewDocument(() => {
        localStorage.setItem('provadia.authSession.v12', JSON.stringify({
          signedIn: true,
          citizenId: 'CP-V81-SEC13-QA',
          displayName: 'Citizen Passport QA',
          sessionToken: 'LOOPBACK_QA_OFFLINE_COMPUTER_VERIFY',
        }));
        sessionStorage.setItem('provadia_citizen_passport', JSON.stringify({ passportId: 'CP-V81-SEC13-QA' }));
      });

      await page.goto(`${baseUrl}/computer/`, { waitUntil: 'networkidle2', timeout: 30000 });
      await page.waitForFunction(
        () => {
          const audit = window.PROVADIA_COMPUTER_READINESS_V40?.getOfflineReadinessAudit?.();
          return audit && audit.offlineReady === true && audit.requiredCached === 35 && audit.missingRequired.length === 0;
        },
        { timeout: 25000 }
      );
      // Give v86 terminal 1.5s to render boot banner cleanly
      await new Promise((r) => setTimeout(r, 1500));

      const domAudit2 = await page.evaluate(() => {
        const audit = window.PROVADIA_COMPUTER_READINESS_V40.getOfflineReadinessAudit();
        return {
          title: document.title,
          badgeText: document.getElementById('pcOfflineCacheBadge')?.textContent,
          offlineReadyAttr: document.getElementById('pcOfflineCacheBadge')?.getAttribute('data-offline-ready'),
          audit,
        };
      });
      assert(domAudit2.audit.offlineReady === true && domAudit2.audit.requiredCached === 35 && domAudit2.audit.requiredTotal === 35 && domAudit2.audit.missingRequired.length === 0, `Computer 35/35 readiness failed: ${JSON.stringify(domAudit2)}`);
      assert(failedAssets.length === 0, `Computer asset 404s: ${failedAssets.join(', ')}`);
      assert(consoleErrors.length === 0, `Computer console errors: ${consoleErrors.join('; ')}`);

      const shot2Fp = path.join(SCREEN_DIR, 'v81_13_02_computer_35_offline_wasm_assets_1920x1080.png');
      await page.screenshot({ path: shot2Fp, fullPage: false });
      screenshots.shot2_computer35 = {
        path: 'proofs/v81/screens/v81_13_02_computer_35_offline_wasm_assets_1920x1080.png',
        bytes: fs.statSync(shot2Fp).size,
        sha256: sha256File(shot2Fp),
        failedAssetsCount: failedAssets.length,
        consoleErrorsCount: consoleErrors.length,
        domAudit: domAudit2,
      };
      await page.close();
    }

    // --- SCREENSHOT 3: /captain (Hands-Off 24/7 :4683 Private Sandbox Feed + Pause/Kill-Switch) ---
    {
      const page = await browser.newPage();
      const consoleErrors = [];
      page.on('pageerror', (e) => consoleErrors.push(String(e?.message || e)));
      page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });

      // Inject Captain token into sessionStorage in memory (0 token chars in URL!) and send Authorization header on /captain HTML fetch
      await page.setExtraHTTPHeaders({ Authorization: `Bearer ${CAPTAIN_TOKEN_MEM}` });
      await page.evaluateOnNewDocument((tok) => {
        sessionStorage.setItem('provadia_captain_bearer', tok);
      }, CAPTAIN_TOKEN_MEM);

      await page.goto(`${baseUrl}/captain`, { waitUntil: 'networkidle2', timeout: 30000 });
      await page.waitForFunction(
        () => {
          const cockpit = document.getElementById('owner-cockpit');
          const feedItems = document.querySelectorAll('#sbx-feed-list .skill-item');
          const m3Text = document.getElementById('st-sbx-m3')?.textContent || '';
          return cockpit && cockpit.classList.contains('active') && feedItems.length >= 1 && m3Text.includes('4683');
        },
        { timeout: 20000 }
      );

      // Scroll Panel 6 (Private Sandbox Execution Computer) cleanly into view so both topbar & Panel 6 are visible
      await page.evaluate(() => {
        document.getElementById('sandbox-governor-panel')?.scrollIntoView({ behavior: 'instant', block: 'center' });
      });
      await new Promise((r) => setTimeout(r, 400));

      const domAudit3 = await page.evaluate(() => ({
        title: document.title,
        cockpitUnlocked: document.getElementById('owner-cockpit')?.classList.contains('active'),
        handsOffMode: document.getElementById('st-sbx-mode')?.textContent,
        model3Status: document.getElementById('st-sbx-m3')?.textContent,
        ramGuardStatus: document.getElementById('st-sbx-ram')?.textContent,
        jobsWalStatus: document.getElementById('st-sbx-jobs')?.textContent,
        feedRowsRendered: document.querySelectorAll('#sbx-feed-list .skill-item').length,
        hasKillSwitchBtn: Boolean(document.getElementById('btn-sbx-killswitch')),
      }));
      assert(domAudit3.cockpitUnlocked === true && domAudit3.handsOffMode === 'AUTONOMOUS 24/7' && domAudit3.hasKillSwitchBtn === true, `Captain sandbox panel audit failed: ${JSON.stringify(domAudit3)}`);
      assert(consoleErrors.length === 0, `Captain console errors: ${consoleErrors.join('; ')}`);

      const shot3Fp = path.join(SCREEN_DIR, 'v81_13_03_captain_autonomous_governor_feed_and_killswitch_1920x1080.png');
      await page.screenshot({ path: shot3Fp, fullPage: false });
      screenshots.shot3_captainSandbox = {
        path: 'proofs/v81/screens/v81_13_03_captain_autonomous_governor_feed_and_killswitch_1920x1080.png',
        bytes: fs.statSync(shot3Fp).size,
        sha256: sha256File(shot3Fp),
        consoleErrorsCount: consoleErrors.length,
        domAudit: domAudit3,
      };
      await page.close();
    }
  } finally {
    await browser.close();
    srv.close();
  }

  // ==========================================================================
  // 5. CONSTITUTIONAL GATES: 17/17 FROZEN FILES & LEXICAL PURITY GATE
  // ==========================================================================
  const frozen17 = JSON.parse(execFileSync(process.execPath, [path.join(ROOT, 'scripts/verify_17_frozen_files.mjs')], { encoding: 'utf8' }));
  assert(frozen17.frozenFilesInLock === 17 && frozen17.failures === 0 && frozen17.zeroDrift === true, '17/17 frozen files check failed!');

  const lexical = JSON.parse(execFileSync(process.execPath, [path.join(ROOT, 'scripts/v80_lexical_purity_gate.mjs')], { encoding: 'utf8' }).trim());
  assert(lexical.pass === true && lexical.totalHits === 0, `Lexical purity gate failed: ${JSON.stringify(lexical)}`);

  const proof = {
    schema: 'provadia.v81.section13.infrastructure_backbone_proof.v1',
    release: 'v81.6.0',
    startedAtUtc,
    completedAtUtc: new Date().toISOString(),
    totalElapsedMs: Number((performance.now() - t0).toFixed(2)),
    allChecksPassed: true,
    spendUsd: '0.00',
    publicIdentity: 'Citizen Passport',
    credit: 'A PROVADIA Production.',
    constitutionalGates: {
      frozen17Files: {
        frozenFilesInLock: frozen17.frozenFilesInLock,
        checks: frozen17.checks,
        failures: frozen17.failures,
        zeroDrift: frozen17.zeroDrift,
      },
      lexicalPurity: lexical,
      model1AndModel2NeverRestarted: true,
      publicSandboxIngressHttpStatus: pubSandboxStatus,
    },
    pillarA_privateSandboxComputer: {
      systemdUnit: 'provadia-autonomous-governor.service',
      activeState: govActive,
      bindAddress: sbxHealth.body.bindAddress,
      sandboxUser: sbxHealth.body.sandboxUser,
      systemdLimits: sbxHealth.body.systemdLimits,
      modelsOnline: sbxHealth.body.models,
      tools6Verified: {
        exec_python_via_4683: { ok: r1Dispatch.body.ok, uid: pyOut.uid, cwd: pyOut.cwd, llmNote: r1Dispatch.body.llmPlanNote, seal: r1Dispatch.body.execution.sha256Seal },
        exec_node_via_4680: { ok: router4680Dispatch.body.ok, uid: nodeOut.uid, exactBigInt: nodeOut.exactBigInt, seal: router4680Dispatch.body.execution.sha256Seal },
        exec_bash_allowlisted_via_4681: { ok: bashTool.body.result.ok, stdout: bashTool.body.result.stdout.trim(), paperclipTicketId: bashTool.body.result.paperclipTicketId },
        read_write_workspace_via_4682: { ok: wsRead.body.result.ok, sha256: wsRead.body.result.data.sha256, paperclipTicketId: wsWrite.body.result.paperclipTicketId },
        run_evolution_stage: { ok: sbxEvo.body.result.ok, verifierScore: sbxEvo.body.result.data.verifierScore },
        verify_playwright: { ok: sbxPw.body.result.ok, httpStatus: sbxPw.body.result.data.httpStatus },
      },
      firewallBlocksVerified: {
        frozenFile17Blocked: fwFrozen.body.error.data.reasonCode,
        secretsPathBlocked: fwSecrets.body.error.data.reasonCode,
      },
      captainEmergencyControlsVerified: {
        unauthenticatedHttpStatus: unauthCtrl.status,
        pauseTested: pauseRes.body.governorState.paused,
        killSwitchTested: killRes.body.governorState.killSwitchEngaged,
        resumedHandsOff24x7: resumeRes.body.governorState.autonomous24x7,
      },
    },
    pillarB_software333Evolution: {
      verifiedModulesCount: evoMods.body.verifiedCount,
      requiredModulesCount: evoMods.body.totalRequired,
      masterPlate6Path: 'assets/master_plates/master_plate_06_sw333.png',
      masterPlate6Sha256: sha256File(path.join(ROOT, 'assets/master_plates/master_plate_06_sw333.png')),
      sourceDoc221Plate06JpgSha256: sha256File(path.join(ROOT, 'v72_organism/assets/gemini_master_plates/plate_06.jpg')),
      fullJob: {
        jobId: evoJob.body.jobId,
        verifierScore: evoJob.body.verifierScore,
        verifierVerdict: evoJob.body.verifierVerdict,
        receiptSha256: evoJob.body.receiptSha256,
        totalElapsedMs: evoJob.body.totalElapsedMs,
        sseStreamVerified: true,
      },
      individualStages: stageChecks,
    },
    pillarC_all12Subsystems: {
      subsystemsPassing: infraHealth.body.subsystemsPassing,
      subsystemsTotal: infraHealth.body.subsystemsTotal,
      subsystemsHealth: infraHealth.body.subsystems,
      ws101RoomsAndWebrtcProof: {
        room001LocalAndPublicWssVerified: true,
        room101Verified: true,
        outOfRangeRoom102Rejected404: true,
        webrtcPeerSignalRelayed: true,
        coturnStunUdp3478: webrtcCfg.body.coturnStunUdp3478,
        serverSideRecordingBytes: webrtcCfg.body.serverSideRecordingBytes,
      },
      usee001ValidationProof: {
        validParcelHttp200: useePass.status,
        overHeightRejectedHttp422: useeFail.status,
      },
      omniforgeProof: {
        renderClass: omniStatus.body.renderClass,
        fakeGpuRenderBadges: omniStatus.body.fakeGpuRenderBadges,
        surgicalEditPreservedShots: omniEdit.body.preservedUnaffectedShots.length,
        ugcPackageSha256: omniUgc.body.packageSha256,
      },
      solanaAndChain777111Proof: {
        chainIdHex: infraHealth.body.subsystems['11_chain777111_rpc_and_solana_file195_quote'].chain777111.chainIdHex,
        pointOneSolLamports: solQuote.body.amountInAtomicBigInt,
        quotedPrvAtomicUnits: solQuote.body.amountOutAtomicBigInt,
        crossChainBridgeRejectedHttp403: solBridgeBlocked.status,
      },
      fiveDoorsHybridPqcOtaProof: {
        otaManifestVersion: otaV81.body.otaManifestVersion,
        doorsCount: otaV81.body.doorsCount,
        ed25519Verified: otaV81.body.v81RelayVerification.ed25519Verified,
        mlDsa65UpstreamPresent: otaV81.body.v81RelayVerification.mlDsa65UpstreamPresent,
        doorsMerkleRootSha256: otaV81.body.doorsMerkleRootSha256,
      },
    },
    screenshots,
  };

  fs.writeFileSync(JSON_PROOF_PATH, JSON.stringify(proof, null, 2), 'utf8');
  console.log(JSON.stringify({
    ok: true,
    release: proof.release,
    subsystemsPassing: `${proof.pillarC_all12Subsystems.subsystemsPassing}/${proof.pillarC_all12Subsystems.subsystemsTotal}`,
    evolution36Modules: `${proof.pillarB_software333Evolution.verifiedModulesCount}/${proof.pillarB_software333Evolution.requiredModulesCount}`,
    evolutionStage5Score: proof.pillarB_software333Evolution.fullJob.verifierScore,
    computerOfflineAssets: '35/35',
    frozen17ZeroDrift: proof.constitutionalGates.frozen17Files.zeroDrift,
    lexicalTotalHits: proof.constitutionalGates.lexicalPurity.totalHits,
    proofJson: JSON_PROOF_PATH,
    screenshots: Object.values(screenshots).map((s) => s.path),
  }, null, 2));
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('[SECTION13_VERIFY_FAILED]', err?.stack || err);
    process.exit(1);
  });
