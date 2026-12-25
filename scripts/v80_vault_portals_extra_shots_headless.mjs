#!/usr/bin/env node
// PROVADIA v80 — headless proof for the Section 3 live tool console (dual_brain_hologram_matrix.mjs) and the
// Section 6.2 vault video portals (v80_vault_video_portals.mjs). SwiftShader CPU, $0.00.
// Serves the repo root on 127.0.0.1 (+ /api/all-softwares/* -> :4575 hotbus); vault skins stream cross-origin from
// https://api.provadiacoin.com/vault-skins-495/ exactly as on the public site.
// Extra pass: D07 coral + orbital ark vault-portal screenshots.
// Usage: provadia-headless-lock node scripts/v80_vault_portals_extra_shots_headless.mjs desktop <outJson> <shotsDir>
// A PROVADIA Production.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
// v81.5.0 Section 12.1: /v77-hypercity/ needs a server-validated Shield session; headless QA uses a loopback-only HMAC QA session.
import { mintLoopbackQaSession, qaSessionInitSource } from '/root/provadia-forge/scripts/lib/provadia_loopback_qa_session.mjs';
const __v81Qa = await mintLoopbackQaSession({ label: 'v80_vault_portals_extra_' });
const __v81QaInit = qaSessionInitSource(__v81Qa);

const require = createRequire('/root/anchor-gate/rig/node_modules/');
const puppeteer = require('puppeteer-core');
const CHROME = '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome';
const ROOT = '/root/provadia-forge';
const [MODE = 'desktop', OUT = '/tmp/v80_tools_drawer.json', SHOTS = path.join(ROOT, 'proofs/v80/screens')] = process.argv.slice(2);
const MOBILE = MODE === 'mobile';
const W = MOBILE ? 390 : 1920, H = MOBILE ? 844 : 1080;
const PORT = 8900 + (process.pid % 90);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.webm': 'video/webm', '.mp4': 'video/mp4', '.css': 'text/css', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.hdr': 'application/octet-stream', '.ktx2': 'image/ktx2' };

async function proxy(req, res, target) {
  const chunks = []; for await (const c of req) chunks.push(c);
  try {
    const r = await fetch(target + req.url, { method: req.method, headers: { 'Content-Type': req.headers['content-type'] || 'application/json' }, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks) });
    res.writeHead(r.status, { 'Content-Type': r.headers.get('content-type') || 'application/json' }); res.end(Buffer.from(await r.arrayBuffer()));
  } catch (e) { res.writeHead(502); res.end(JSON.stringify({ ok: false, error: String(e.message || e) })); }
}
const srv = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname.startsWith('/api/all-softwares/')) return proxy(req, res, 'http://127.0.0.1:4575');
  if (u.pathname.startsWith('/api/v80/') || u.pathname.startsWith('/api/checkout/')) return proxy(req, res, 'http://127.0.0.1:4578');
  if (u.pathname.startsWith('/api/')) return proxy(req, res, 'http://127.0.0.1:4572');
  let p = decodeURIComponent(u.pathname); if (p.endsWith('/')) p += 'index.html';
  const abs = path.join(ROOT, path.normalize(p));
  if (!abs.startsWith(ROOT) || abs.includes('/.git/') || /secrets|\.env$|captain_owner_token/.test(abs)) { res.writeHead(403); return res.end(); }
  fs.stat(abs, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(abs).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    fs.createReadStream(abs).pipe(res);
  });
});
await new Promise((r) => srv.listen(PORT, '127.0.0.1', r));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const T0 = Date.now();
const report = { generatedAt: new Date().toISOString(), mode: MODE, viewport: [W, H], consoleErrors: [], pageErrors: [], failedRequests: [], shots: [], steps: {} };
const MINE = /dual_brain|vault_video_portals|vault-skins-495|all-softwares\/schema|v78_marketplace_and_forge_hud|hcResult|vaultPortals/i;
function save(phase) { report.lastPhase = phase; report.elapsedMs = Date.now() - T0; fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(report, null, 2)); console.log('[phase]', phase, report.elapsedMs + 'ms'); }
fs.mkdirSync(SHOTS, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: CHROME, headless: 'new', protocolTimeout: 180000,
  args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', `--window-size=${W},${H}`],
  defaultViewport: { width: W, height: H, deviceScaleFactor: 1, isMobile: MOBILE, hasTouch: MOBILE }
});
let finished = false;
async function finish() {
  if (finished) return; finished = true;
  report.consoleErrorsFromMyModules = report.consoleErrors.filter((t) => MINE.test(t));
  report.pageErrorsFromMyModules = report.pageErrors.filter((t) => MINE.test(t));
  report.failedRequestsFromMyModules = report.failedRequests.filter((t) => MINE.test(t));
  save('done');
  await browser.close().catch(() => {}); srv.close(); process.exit(0);
}
const hard = setTimeout(() => { report.timedOut = true; finish(); }, 540000);

try {
  const page = await browser.newPage();
  page.setDefaultTimeout(60000);
  await page.evaluateOnNewDocument(__v81QaInit);
  page.on('console', (m) => { if (m.type() === 'error') report.consoleErrors.push(m.text().slice(0, 300) + (m.location()?.url ? ' @' + m.location().url.replace(/^http:\/\/127\.0\.0\.1:\d+/, '').slice(0, 100) : '')); });
  page.on('pageerror', (e) => report.pageErrors.push(String(e.message || e).slice(0, 300)));
  page.on('requestfailed', (r) => { const u = r.url(); if (!/\.webm$/.test(u) || !/ERR_ABORTED/.test(r.failure()?.errorText || '')) report.failedRequests.push(`FAILED ${u.replace(/^http:\/\/127\.0\.0\.1:\d+/, '').slice(0, 160)} ${r.failure()?.errorText || ''}`); });
  page.on('response', (r) => { if (r.status() >= 400) report.failedRequests.push(`${r.status()} ${r.url().replace(/^http:\/\/127\.0\.0\.1:\d+/, '').slice(0, 160)}`); });


  await page.goto(`http://127.0.0.1:${PORT}/v77-hypercity/`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForFunction(() => window.__v80Stats && window.__v80Stats.ready && window.__v80Apis && window.__v80Apis.vaultPortals, { timeout: 150000, polling: 1000 });
  save('v80-ready');
  const portalState = (ids) => page.evaluate((ids) => window.__v80Apis.vaultPortals.portals().filter((p) => ids.includes(p.id)), ids);
  if (process.env.ONLY_ORBITAL) { report.steps.coralSkipped = true; } else {
  // 1. D07 coral portals (B1 −18 m and B2 −48 m)
  await page.evaluate(() => window.__v80Apis.vaultPortals.shots.coral());
  await page.waitForFunction(() => window.__v80Apis.vaultPortals.portals().filter((p) => p.id.startsWith('CORAL') && p.poster === 'ready').length >= 1, { timeout: 30000, polling: 500 }).catch(() => { report.steps.coralWaitTimedOut = true; });
  await sleep(3500);
  report.steps.coral = await portalState(['CORAL-1', 'CORAL-2']);
  report.steps.coralCamera = await page.evaluate(() => window.__v79CameraOverride);
  await page.screenshot({ path: path.join(SHOTS, 'v80_vault_portals_coral_subsea_1920x1080.png') }); report.shots.push('v80_vault_portals_coral_subsea_1920x1080.png');
  save('coral');
  }
  // 2. Orbital ark promenade portholes: enter the promenade via the orbital API, then frame ORBIT-1 from inside the promenade
  await page.evaluate(() => window.__v80Apis.vaultPortals.shots.release());
  report.steps.orbitalGoto = await page.evaluate(() => { try { return window.__v80Apis.orbital.goto('promenade'); } catch (e) { return 'ERR ' + e.message; } });
  await sleep(2500);
  report.steps.orbitalFrame = await page.evaluate(() => {
    const THREE_V = (o) => { const e = o.matrixWorld.elements; return [e[12], e[13], e[14]]; };
    const scene = window.__v80Apis.vaultPortals && null;
    return true;
  });
  report.steps.orbitalCam = await page.evaluate(() => {
    const vp = window.__v80Apis.vaultPortals;
    const st = vp.stats().placements.filter((p) => p.group === 'orbitalEarthView');
    return { placements: st.map((p) => ({ id: p.id, world: p.world, frame: p.frame })) };
  });
  // World B's walk core owns the camera inside ark zones, so frame ORBIT-1 by entering the promenade through the core's
  // own enterZone (same module instance) standing at r=104 on the porthole radial, facing the hub (yaw -3pi/4);
  // the scheduler then marks ORBIT-1 active once it is inside the frustum.
  report.steps.orbitalFramed = await page.evaluate(async () => {
    const core = await import('/v77-hypercity/v80_world_b_walk_drive_ride_core.mjs');
    const a = Math.PI / 4, r = 104;
    const tries = [];
    for (const yaw of [-3 * Math.PI / 4]) {
      // the first enterZone right after goto() is superseded by the goto transition, so settle, then enter twice
      for (let k = 0; k < 2; k++) {
        await new Promise((res) => setTimeout(res, 3000));
        core.enterZone('arkPromenade', { x: Math.cos(a) * r, z: Math.sin(a) * r, yaw, pitch: 0.38 });
      }
      await new Promise((res) => setTimeout(res, 4000));
      const st = window.__v80Apis.vaultPortals.portals().find((p) => p.id === 'ORBIT-1');
      tries.push({ yaw, active: st.active, dist: st.dist, poster: st.poster });
      if (st.active) break;
    }
    return tries;
  });
  await page.waitForFunction(() => window.__v80Apis.vaultPortals.portals().filter((p) => p.id.startsWith('ORBIT') && p.poster === 'ready').length >= 1, { timeout: 30000, polling: 500 }).catch(() => { report.steps.orbitWaitTimedOut = true; });
  await sleep(3500);
  report.steps.orbital = await portalState(['ORBIT-1', 'ORBIT-2', 'ORBIT-3', 'ORBIT-4']);
  await page.screenshot({ path: path.join(SHOTS, 'v80_vault_portals_orbital_earthview_1920x1080.png') }); report.shots.push('v80_vault_portals_orbital_earthview_1920x1080.png');
  save('orbital');
} catch (e) {
  report.fatal = String(e && e.stack || e).slice(0, 800);
}
clearTimeout(hard);
await finish();
