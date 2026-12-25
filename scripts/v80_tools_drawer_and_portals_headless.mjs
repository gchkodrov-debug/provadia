#!/usr/bin/env node
// PROVADIA v80 — headless proof for the Section 3 live tool console (dual_brain_hologram_matrix.mjs) and the
// Section 6.2 vault video portals (v80_vault_video_portals.mjs). SwiftShader CPU, $0.00.
// Serves the repo root on 127.0.0.1 (+ /api/all-softwares/* -> :4575 hotbus); vault skins stream cross-origin from
// https://api.provadiacoin.com/vault-skins-495/ exactly as on the public site.
// Usage: provadia-headless-lock node scripts/v80_tools_drawer_and_portals_headless.mjs <desktop|mobile> <outJson> <shotsDir>
// A PROVADIA Production.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
// v81.5.0 Section 12.1: /v77-hypercity/ needs a server-validated Shield session; headless QA uses a loopback-only HMAC QA session.
import { mintLoopbackQaSession, qaSessionInitSource } from '/root/provadia-forge/scripts/lib/provadia_loopback_qa_session.mjs';
const __v81Qa = await mintLoopbackQaSession({ label: 'v80_tools_drawer_and_por' });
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
  save('loaded');
  await page.waitForFunction(() => window.PROVADIA_BRAIN_HOLOGRAM && window.PROVADIA_BRAIN_HOLOGRAM.counts, { timeout: 150000, polling: 1000 });
  report.steps.counts = await page.evaluate(() => ({ ...window.PROVADIA_BRAIN_HOLOGRAM.counts, pills: [...document.querySelectorAll('#btn-m1-brain-holo,#btn-m2-brain-holo,#btn-m3-brain-holo,#btnV80ToolsDrawer')].map((b) => b.textContent.trim()) }));
  save('brain-ready');
  await page.waitForFunction(() => window.__v80Stats && window.__v80Stats.ready, { timeout: 150000, polling: 1000 }).catch(() => { report.steps.v80LoaderNotReady = true; });
  report.steps.v80Loader = await page.evaluate(() => window.__v80Stats ? { ready: window.__v80Stats.ready, modules: window.__v80Stats.modules } : null);
  save('v80-ready');

  const drawerAudit = () => page.evaluate(() => {
    const els = ['dualBrainHoloHud', 'inAirHoloInspector'].map((id) => document.getElementById(id)).filter(Boolean);
    const html = els.map((e) => e.innerHTML).join('\n');
    return {
      iframes: els.reduce((n, e) => n + e.querySelectorAll('iframe').length, 0),
      videos: els.reduce((n, e) => n + e.querySelectorAll('video').length, 0),
      youtubeMentions: (html.match(/youtube|youtu\.be|GaAYgkmKNOs|hDwvNpN5fU4/gi) || []).length,
      price149: (html.match(/\$149/g) || []).length,
      paywallPrices: (html.match(/\$(?!0\.00)\d[\d,]*(\.\d\d)?/g) || []).length,
      freeBadges: (html.match(/\$0\.00 FREE/g) || []).length
    };
  });

  if (!MOBILE) {
    // 1. M1 brain drawer (no YouTube, no paywall badge, live console instead of a video card)
    await page.evaluate(() => { window.PROVADIA_BRAIN_HOLOGRAM.projectBrainConstellation('M1'); });
    await page.waitForFunction(() => document.querySelector('#inAirHoloInspector [data-k]') || /unavailable/.test(document.querySelector('#hcForm')?.textContent || ''), { timeout: 30000 }).catch(() => {});
    await sleep(800);
    report.steps.m1Drawer = await drawerAudit();
    report.steps.m1Drawer.headline = await page.evaluate(() => document.querySelector('#dualBrainHoloHud')?.innerText.split('\n').slice(0, 3).join(' | '));
    await page.screenshot({ path: path.join(SHOTS, 'v80_brain_drawer_no_youtube_1920x1080.png') });
    report.shots.push('v80_brain_drawer_no_youtube_1920x1080.png');
    save('m1-drawer');

    // 2. M2 + M3 truthfulness
    await page.evaluate(() => { window.PROVADIA_BRAIN_HOLOGRAM.projectBrainConstellation('M2'); });
    await sleep(500);
    report.steps.m2Drawer = await drawerAudit();
    report.steps.m2Drawer.headline = await page.evaluate(() => document.querySelector('#dualBrainHoloHud')?.innerText.split('\n').slice(0, 3).join(' | '));
    await page.evaluate(() => { window.PROVADIA_BRAIN_HOLOGRAM.projectBrainConstellation('M3'); });
    await sleep(400);
    report.steps.m3Drawer = await page.evaluate(() => ({ text: (document.querySelector('#m3HonestStatus')?.innerText || '').slice(0, 400), consoleHidden: document.getElementById('inAirHoloInspector').style.display === 'none' }));
    save('m2-m3');
  }

  // 3. [TOOLS] drawer → pick a tool → RUN LIVE (real :4575 solver)
  const toolSku = MOBILE ? 'SW-222' : 'HY-01';
  await page.evaluate(() => { const b = document.getElementById('btnV80ToolsDrawer'); if (b) b.click(); else window.PROVADIA_BRAIN_HOLOGRAM.projectBrainConstellation('ALL'); });
  await sleep(500);
  report.steps.toolsHudHeadline = await page.evaluate(() => document.querySelector('#dualBrainHoloHud')?.innerText.split('\n').slice(0, 3).join(' | '));
  await page.evaluate((sku) => {
    const inp = document.getElementById('inpHoloFilter'); inp.value = sku; inp.dispatchEvent(new Event('input'));
  }, toolSku);
  await sleep(300);
  await page.evaluate((sku) => {
    const rows = [...document.querySelectorAll('.holo-sw-row')];
    const row = rows.find((r) => r.innerText.includes(sku)) || rows[0]; row.click();
  }, toolSku);
  await page.waitForFunction(() => document.querySelector('#inAirHoloInspector [data-k]') && !document.getElementById('btnRunLiveTool').disabled, { timeout: 30000 });
  report.steps.consoleForm = await page.evaluate(() => ({
    title: document.querySelector('#inAirHoloInspector')?.innerText.split('\n').slice(0, 2).join(' | '),
    fields: [...document.querySelectorAll('#inAirHoloInspector [data-k]')].map((e) => ({ k: e.dataset.k, kind: e.dataset.kind, optional: e.dataset.opt === '1', value: e.value }))
  }));
  const runs = [];
  for (let i = 0; i < 3; i++) {
    await page.evaluate(() => { document.getElementById('hcResults').innerHTML = ''; document.getElementById('btnRunLiveTool').click(); });
    await page.waitForFunction(() => document.querySelector('#hcResultTable') || /rejected/.test(document.getElementById('hcStatus')?.textContent || ''), { timeout: 30000 });
    runs.push(await page.evaluate(() => ({ ...window.PROVADIA_BRAIN_HOLOGRAM.consoleStats.lastRun, status: document.getElementById('hcStatus').innerText })));
  }
  report.steps.liveRuns = runs;
  report.steps.resultRows = await page.evaluate(() => [...document.querySelectorAll('#hcResultTable tr')].slice(0, 12).map((tr) => tr.innerText.replace(/\s+/g, ' ').trim()));
  report.steps.toolsDrawer = await drawerAudit();
  await sleep(1400);
  const shotName = MOBILE ? 'v80_tools_drawer_390x844.png' : 'v80_tools_drawer_live_console_1920x1080.png';
  await page.screenshot({ path: path.join(SHOTS, shotName) });
  report.shots.push(shotName);
  save('tools-live-run');

  if (!MOBILE) {
    // 4. Vault video portals (T1 lobby light walls + oculi)
    await page.evaluate(() => { document.getElementById('inAirHoloInspector').style.display = 'none'; document.getElementById('dualBrainHoloHud').style.display = 'none'; });
    const vp = await page.evaluate(() => !!(window.__v80Apis && window.__v80Apis.vaultPortals));
    report.steps.vaultPortalsMounted = vp;
    if (vp) {
      await page.evaluate(() => window.__v80Apis.vaultPortals.shots.lobby());
      const t = Date.now();
      await page.waitForFunction(() => { const s = window.__v80Apis.vaultPortals.stats(); return s.postersLoaded >= 5 && s.decodingNow >= 1; }, { timeout: 45000, polling: 500 }).catch(() => { report.steps.vaultPortalsWaitTimedOut = true; });
      report.steps.vaultPortalsWaitMs = Date.now() - t;
      await sleep(2500);
      report.steps.vaultPortalsLobby = await page.evaluate(() => { const s = window.__v80Apis.vaultPortals.stats(); return { ...s, placements: undefined, portals: window.__v80Apis.vaultPortals.portals() }; });
      report.steps.vaultVideoPlaying = await page.evaluate(() => [...document.querySelectorAll('video')].filter((v) => /vault-skins-495/.test(v.currentSrc || v.src)).map((v) => ({ src: (v.currentSrc || v.src).replace(/^https?:\/\/[^/]+/, ''), paused: v.paused, readyState: v.readyState, t: +v.currentTime.toFixed(2) })));
      await page.screenshot({ path: path.join(SHOTS, 'v80_vault_portals_1920x1080.png') });
      report.shots.push('v80_vault_portals_1920x1080.png');
      save('vault-lobby');
      await page.evaluate(() => window.__v80Apis.vaultPortals.shots.oculus());
      await sleep(4000);
      await page.screenshot({ path: path.join(SHOTS, 'v80_vault_portals_oculus_1920x1080.png') });
      report.shots.push('v80_vault_portals_oculus_1920x1080.png');
      report.steps.vaultPortalsOculus = await page.evaluate(() => window.__v80Apis.vaultPortals.portals());
      await page.evaluate(() => window.__v80Apis.vaultPortals.shots.release());
      report.steps.vaultPortalsPlacements = await page.evaluate(() => window.__v80Apis.vaultPortals.stats().placements);
      save('vault-oculus');
    }
  }
} catch (e) {
  report.fatal = String(e && e.stack || e).slice(0, 800);
}
clearTimeout(hard);
await finish();
