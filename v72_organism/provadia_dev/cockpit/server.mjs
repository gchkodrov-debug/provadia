#!/usr/bin/env node
// ==============================================================================
// PROVADIA v72.0.0 — Private Founder-Only Loopback Web Cockpit Server
// File: v72_organism/provadia_dev/cockpit/server.mjs
//
// Security Guarantees:
//   - Strictly bound to `127.0.0.1` via `assertLoopbackHost` (HARD-BLOCKS 0.0.0.0 / :: / public IPs).
//   - Requires `chmod 0600` Bearer Token (`Authorization: Bearer <token>`) on every `/api/*` route.
//   - Strict Content-Security-Policy (`connect-src 'self'`), zero external network egress.
//   - `autoDeployToLive: false` | `FOUNDER_LIVE_CHECKOUT_GATE = REHEARSAL` | `signAllowed: false`
// Sole Credit: "A PROVADIA Production."
// ==============================================================================

import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  approveProvadiaDevJob,
  getSelfAtlasHealthStrip,
  listProvadiaDevJobs,
  loadProvadiaDevJob,
  planProvadiaDevTask,
  rollbackProvadiaDevJob,
  runProvadiaDevTask,
  switchActiveBrainModel,
} from '../core/engine.mjs';
import {
  DEFAULT_AUTH_TOKEN_PATH,
  DEFAULT_REPO_ROOT,
  assertLoopbackHost,
  ensureFounderAuthTokenFile,
  verifyFounderCockpitRequest,
} from '../core/firewall_and_auth.mjs';
import {
  PaperclipCouncilTicketBus,
  PAPERCLIP_SEAT_ROSTER,
  runPaperclipDualModelCycle,
} from '../../tools/paperclip_council/index.mjs';

const THIS_DIR = path.dirname(fileURLToPath(import.meta.url));
const COCKPIT_HTML_PATH = path.join(THIS_DIR, 'index.html');
const BINDWIDTH_HTML_PATH = path.resolve(THIS_DIR, '../../tools/bindwidth_sizer/bindwidth_sizer.html');
const BINDWIDTH_ENGINE_PATH = path.resolve(THIS_DIR, '../../tools/bindwidth_sizer/engine.mjs');

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 256 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch (err) {
        reject(new Error(`INVALID_JSON_BODY: ${err.message}`));
      }
    });
    req.on('error', reject);
  });
}

export async function startFounderCockpitServer({
  host = '127.0.0.1',
  port = 4772,
  repoRoot = DEFAULT_REPO_ROOT,
  tokenPath = DEFAULT_AUTH_TOKEN_PATH,
  quiet = false,
} = {}) {
  // Hard loopback firewall — throws CONSTITUTIONAL_PUBLIC_BIND_FORBIDDEN on anything except '127.0.0.1'
  const safeHost = assertLoopbackHost(host);
  const root = path.resolve(repoRoot);
  const tokenInfo = ensureFounderAuthTokenFile(tokenPath);

  const server = http.createServer(async (req, res) => {
    try {
      const method = String(req.method || 'GET').toUpperCase();
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);

      if (urlPath === '/favicon.ico') {
        res.writeHead(204);
        res.end();
        return;
      }

      // Serve local loopback HTML shell (contains ZERO job data; all `/api/*` endpoints require 0600 Bearer token)
      if (method === 'GET' && (urlPath === '/' || urlPath === '/index.html')) {
        const html = fs.readFileSync(COCKPIT_HTML_PATH, 'utf8');
        res.writeHead(200, {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store',
          'Content-Security-Policy':
            "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'",
          'X-Content-Type-Options': 'nosniff',
          'X-Frame-Options': 'DENY',
        });
        res.end(html);
        return;
      }

      // Serve pure-JS zero-backend Bindwidth Sovereign Hardware/TCO Sizer on loopback (`127.0.0.1` only)
      if (method === 'GET' && (urlPath === '/bindwidth-sizer' || urlPath === '/bindwidth_sizer.html')) {
        const bwHtml = fs.readFileSync(BINDWIDTH_HTML_PATH, 'utf8');
        res.writeHead(200, {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store',
          'Content-Security-Policy':
            "default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'",
          'X-Content-Type-Options': 'nosniff',
          'X-Frame-Options': 'DENY',
        });
        res.end(bwHtml);
        return;
      }

      if (
        method === 'GET' &&
        (urlPath === '/engine.mjs' || urlPath === '/tools/bindwidth_sizer/engine.mjs')
      ) {
        const bwJs = fs.readFileSync(BINDWIDTH_ENGINE_PATH, 'utf8');
        res.writeHead(200, {
          'Content-Type': 'application/javascript; charset=utf-8',
          'Cache-Control': 'no-store',
          'X-Content-Type-Options': 'nosniff',
        });
        res.end(bwJs);
        return;
      }

      // Every `/api/*` route strictly enforces loopback socket + chmod 0600 Bearer Token auth
      if (urlPath.startsWith('/api/')) {
        const auth = verifyFounderCockpitRequest(req, tokenInfo.token);
        if (!auth.authorized) {
          sendJson(res, auth.statusCode, {
            ok: false,
            error: auth.reason,
            hint: `Supply valid Founder Bearer token from ${tokenInfo.tokenPath} (mode ${tokenInfo.modeOctal})`,
          });
          return;
        }

        if (method === 'GET' && urlPath === '/api/health-atlas') {
          const strip = getSelfAtlasHealthStrip(root);
          sendJson(res, 200, {
            ...strip,
            cockpitSecurity: {
              bindHost: safeHost,
              tokenModeOctal: tokenInfo.modeOctal,
              tokenFingerprintSha256: tokenInfo.tokenFingerprintSha256,
            },
          });
          return;
        }

        if (method === 'GET' && urlPath === '/api/jobs') {
          const jobs = listProvadiaDevJobs(root).map((j) => ({
            jobId: j.jobId,
            createdAtUtc: j.createdAtUtc,
            approvalState: j.approvalState,
            instruction: j.instruction,
            mode: j.mode,
            changedFiles: j.changedFiles,
            diffStats: j.diffStats,
            merkleRootHex: j.rfc6962MerkleReceipt?.merkleRootSha256 || null,
            overallPass: Boolean(j.approvalCard?.verification?.overallPass),
          }));
          sendJson(res, 200, { ok: true, jobs });
          return;
        }

        const jobDetailMatch = /^\/api\/jobs\/([A-Za-z0-9_.-]+)$/.exec(urlPath);
        if (method === 'GET' && jobDetailMatch) {
          const jobId = jobDetailMatch[1];
          const loaded = loadProvadiaDevJob(jobId, root);
          const beforePngAbs = path.join(loaded.jobDir, 'before_preview.png');
          const afterPngAbs = path.join(loaded.jobDir, 'after_preview.png');
          sendJson(res, 200, {
            ok: true,
            manifest: loaded.manifest,
            patchDiff: loaded.patchDiff,
            beforeFiles: loaded.beforeFiles,
            afterFiles: loaded.afterFiles,
            beforePreviewDataUri: fs.existsSync(beforePngAbs)
              ? `data:image/png;base64,${fs.readFileSync(beforePngAbs).toString('base64')}`
              : null,
            afterPreviewDataUri: fs.existsSync(afterPngAbs)
              ? `data:image/png;base64,${fs.readFileSync(afterPngAbs).toString('base64')}`
              : null,
          });
          return;
        }

        if (method === 'POST' && urlPath === '/api/plan') {
          const body = await readJsonBody(req);
          const plan = planProvadiaDevTask(body.instruction, {
            repoRoot: root,
            targetRelPath: body.targetRelPath || null,
          });
          sendJson(res, 200, plan);
          return;
        }

        if (method === 'POST' && urlPath === '/api/run') {
          const body = await readJsonBody(req);
          const manifest = await runProvadiaDevTask(body.instruction, {
            repoRoot: root,
            jobId: body.jobId || null,
            targetRelPath: body.targetRelPath || null,
            injectBugForRepairProof: Boolean(body.injectBugForRepairProof),
          });
          const loaded = loadProvadiaDevJob(manifest.jobId, root);
          const beforePngAbs = path.join(loaded.jobDir, 'before_preview.png');
          const afterPngAbs = path.join(loaded.jobDir, 'after_preview.png');
          sendJson(res, 200, {
            ok: true,
            manifest,
            patchDiff: loaded.patchDiff,
            beforeFiles: loaded.beforeFiles,
            afterFiles: loaded.afterFiles,
            beforePreviewDataUri: fs.existsSync(beforePngAbs)
              ? `data:image/png;base64,${fs.readFileSync(beforePngAbs).toString('base64')}`
              : null,
            afterPreviewDataUri: fs.existsSync(afterPngAbs)
              ? `data:image/png;base64,${fs.readFileSync(afterPngAbs).toString('base64')}`
              : null,
          });
          return;
        }

        if (method === 'POST' && urlPath === '/api/approve') {
          const body = await readJsonBody(req);
          const resOut = approveProvadiaDevJob(body.jobId, {
            confirmFounder: body.confirmFounder === true,
            repoRoot: root,
          });
          sendJson(res, 200, resOut);
          return;
        }

        if (method === 'POST' && urlPath === '/api/rollback') {
          const body = await readJsonBody(req);
          const resOut = rollbackProvadiaDevJob(body.jobId, {
            removeSandboxGenerated: Boolean(body.removeSandboxGenerated),
            repoRoot: root,
          });
          sendJson(res, 200, resOut);
          return;
        }

        if (method === 'POST' && urlPath === '/api/model-switch') {
          const body = await readJsonBody(req);
          const resOut = switchActiveBrainModel(body.presetOrPath, { repoRoot: root });
          sendJson(res, 200, resOut);
          return;
        }

        if (method === 'GET' && urlPath === '/api/paperclip-audit') {
          const pcBus = new PaperclipCouncilTicketBus();
          try {
            const trail = pcBus.getVerifiedAuditTrail();
            sendJson(res, 200, {
              ok: true,
              seats: PAPERCLIP_SEAT_ROSTER,
              maxAllowedHostRssGiB: 23.5,
              zeroPostgresBloat: true,
              auditTrail: trail,
            });
          } finally {
            pcBus.close();
          }
          return;
        }

        if (method === 'POST' && urlPath === '/api/paperclip-cycle') {
          const body = await readJsonBody(req);
          const cycleOut = await runPaperclipDualModelCycle({
            ...body,
            repoRoot: root,
          });
          sendJson(res, 200, cycleOut);
          return;
        }

        sendJson(res, 404, { ok: false, error: `UNKNOWN_API_ROUTE: ${method} ${urlPath}` });
        return;
      }

      sendJson(res, 404, { ok: false, error: 'NOT_FOUND' });
    } catch (err) {
      const code = err.code === 'FOUNDER_CONFIRMATION_REQUIRED' ? 400 : 500;
      sendJson(res, code, { ok: false, error: err.message, code: err.code || 'INTERNAL_ERROR' });
    }
  });

  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, safeHost, resolve);
  });

  const boundPort = server.address().port;
  const url = `http://${safeHost}:${boundPort}`;

  if (!quiet) {
    console.log(
      JSON.stringify(
        {
          cockpit: 'PROVADIA-DEV_FOUNDER_WEB_COCKPIT',
          status: 'LISTENING_LOOPBACK_ONLY',
          url,
          bindAddress: safeHost,
          publicExposure: false,
          bearerTokenFile: tokenInfo.tokenPath,
          bearerTokenPermissions: tokenInfo.modeOctal,
          tokenFingerprintSha256: tokenInfo.tokenFingerprintSha256,
          autoDeployToLive: false,
          credit: 'A PROVADIA Production.',
        },
        null,
        2
      )
    );
  }

  return {
    server,
    host: safeHost,
    port: boundPort,
    url,
    tokenPath: tokenInfo.tokenPath,
    tokenModeOctal: tokenInfo.modeOctal,
    tokenFingerprintSha256: tokenInfo.tokenFingerprintSha256,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const portIdx = process.argv.indexOf('--port');
  const port = portIdx !== -1 && process.argv[portIdx + 1] ? Number(process.argv[portIdx + 1]) : 4772;
  startFounderCockpitServer({ host: '127.0.0.1', port }).catch((err) => {
    console.error('COCKPIT_BOOT_FAILED:', err.message);
    process.exit(1);
  });
}
