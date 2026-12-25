// PROVADIA v80 — World A headless capture harness (SwiftShader, CPU only, $0.00).
// Serves the repo root on 127.0.0.1 (static, read-only), opens /v77-hypercity/ once per shot with a
// hard 30 s page budget, records REAL console errors / page errors / WebGL errors / failed requests,
// measures raw rAF FPS (not the in-page TURBO-floored meter), runs the shot's setup JS and saves an
// uncropped PNG.  Usage:
//   node scripts/v80_world_a_headless_capture.mjs <shots.json> <outJson> [--mobile]
// shots.json: [{ "name": "...png", "setup": "async () => {...}", "settleMs": 2500, "w":1920, "h":1080 }]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
// v81.5.0 Section 12.1: /v77-hypercity/ needs a server-validated Shield session; headless QA uses a loopback-only HMAC QA session.
import { mintLoopbackQaSession, qaSessionInitSource } from '/root/provadia-forge/scripts/lib/provadia_loopback_qa_session.mjs';
const __v81Qa = await mintLoopbackQaSession({ label: 'v80_world_a_headless_cap' });
const __v81QaInit = qaSessionInitSource(__v81Qa);

const require = createRequire('/root/anchor-gate/rig/node_modules/');
const puppeteer = require('puppeteer-core');
const CHROME = '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome';
const ROOT = '/root/provadia-forge';
const [shotsFile, outJson] = process.argv.slice(2);
const MOBILE = process.argv.includes('--mobile');
const PAGE_BUDGET_MS = Number(process.env.V80_PAGE_BUDGET_MS || 30000);
const PORT = 8800 + Math.floor(Math.random() * 90);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json',
  '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.wasm': 'application/wasm', '.mp4': 'video/mp4', '.css': 'text/css', '.svg': 'image/svg+xml', '.ktx2': 'image/ktx2' };

const srv = http.createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.startsWith('/api/')) {
    // Same routing the live page gets: relative /api/* → the public API host (server-side, no CORS).
    try {
      const chunks = []; for await (const c of req) chunks.push(c);
      const ac = new AbortController(); const to = setTimeout(() => ac.abort(), 20000);
      const r = await fetch((p.startsWith('/api/security/') ? 'http://127.0.0.1:4578' : 'https://api.provadiacoin.com') + req.url, { method: req.method, headers: { 'Content-Type': req.headers['content-type'] || 'application/json', 'X-Citizen-Passport': req.headers['x-citizen-passport'] || '' }, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks), signal: ac.signal });
      res.writeHead(r.status, { 'Content-Type': r.headers.get('content-type') || 'application/json' });
      if (r.body) { for await (const c of r.body) { res.write(c); } }
      clearTimeout(to);
      return res.end();
    } catch (e) { if (!res.headersSent) res.writeHead(504); return res.end(); }
  }
  if (p.endsWith('/')) p += 'index.html';
  const abs = path.join(ROOT, path.normalize(p));
  if (!abs.startsWith(ROOT) || abs.includes('/.git/') || /secrets|\.env$/.test(abs)) { res.writeHead(403); return res.end(); }
  fs.stat(abs, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(abs).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    fs.createReadStream(abs).pipe(res);
  });
});
await new Promise((r) => srv.listen(PORT, '127.0.0.1', r));

const shots = JSON.parse(fs.readFileSync(shotsFile, 'utf8'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const report = { generatedAt: new Date().toISOString(), chrome: CHROME, mobile: MOBILE, pageBudgetMs: PAGE_BUDGET_MS, shots: [] };

for (const shot of shots) {
  const w = MOBILE ? 390 : (shot.w || 1920);
  const h = MOBILE ? 844 : (shot.h || 1080);
  const t0 = Date.now();
  const browser = await puppeteer.launch({
    executablePath: CHROME, headless: 'new', protocolTimeout: PAGE_BUDGET_MS,
    args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', `--window-size=${w},${h}`],
    defaultViewport: { width: w, height: h, deviceScaleFactor: 1, isMobile: MOBILE, hasTouch: MOBILE },
  });
  const rec = { name: shot.name, viewport: [w, h], consoleErrors: [], consoleWarningsV80: [], pageErrors: [], webglErrors: [], failedRequests: [], localFailed: [] };
  const hard = setTimeout(() => { rec.timedOut = true; browser.close().catch(() => {}); }, PAGE_BUDGET_MS + 2000);
  try {
    const page = await browser.newPage();
    await page.evaluateOnNewDocument(__v81QaInit); // v81: loopback-HMAC QA Shield session
    await page.evaluateOnNewDocument(() => {
      // Test harness: the anonymous Citizen Passport session that GATE-00 issues to any visitor.
      /* v81: passport now comes from __v81QaInit */
    });
    if (shot.preInit) await page.evaluateOnNewDocument(shot.preInit);
    page.on('console', (m) => {
      const t = m.text();
      if (m.type() === 'error') rec.consoleErrors.push(t.slice(0, 400));
      if (/webgl|GL_INVALID|GL ERROR|shader/i.test(t) && (m.type() === 'error' || m.type() === 'warning')) rec.webglErrors.push(t.slice(0, 400));
      if (/v80/i.test(t) && m.type() === 'warning') rec.consoleWarningsV80.push(t.slice(0, 400));
    });
    page.on('pageerror', (e) => rec.pageErrors.push(String(e && e.message || e).slice(0, 400)));
    page.on('requestfailed', (r) => {
      const u = r.url();
      const entry = `${u.slice(0, 200)} :: ${r.failure()?.errorText}`;
      if (u.includes('127.0.0.1:' + PORT)) rec.localFailed.push(entry); else rec.failedRequests.push(entry);
    });
    page.on('response', (r) => { if (r.status() >= 400 && r.url().includes('127.0.0.1:' + PORT)) rec.localFailed.push(`${r.status()} ${r.url().slice(0, 200)}`); });
    await page.goto(`http://127.0.0.1:${PORT}/v77-hypercity/`, { waitUntil: 'domcontentloaded', timeout: 15000 });
    // wait for v79 + v80 mounts
    const tw = Date.now();
    while (Date.now() - tw < (shot.mountWaitMs || 20000)) {
      const ok = await page.evaluate(() => Boolean(window.__v79Apis && window.__v80Stats && window.__v80Stats.ready)).catch(() => false);
      if (ok) break;
      await sleep(250);
    }
    rec.mountMs = Date.now() - tw;
    if (shot.setup) {
      rec.setupResult = await page.evaluate(`(${shot.setup})()`).catch((e) => ({ setupError: String(e.message || e).slice(0, 300) }));
      if (rec.setupResult && rec.setupResult.setupError) rec.loaderAtError = await page.evaluate(() => window.__v80Stats && window.__v80Stats.modules).catch(() => null);
    }
    await sleep(shot.settleMs || 2500);
    const baseName = MOBILE ? shot.name.replace(/(_\d+x\d+)?\.png$/, '_mobile_390x844.png') : shot.name;
    const outPng = baseName.startsWith('/') ? baseName : path.join(process.env.V80_SCREEN_DIR || path.join(ROOT, 'proofs/v80/screens'), baseName);
    fs.mkdirSync(path.dirname(outPng), { recursive: true });
    await page.screenshot({ path: outPng, fullPage: false });
    rec.png = outPng;
    rec.fps = await page.evaluate(() => new Promise((res) => {
      let n = 0; const t = performance.now();
      const f = () => { n++; if (performance.now() - t < 2500) requestAnimationFrame(f); else res(+(n * 1000 / (performance.now() - t)).toFixed(2)); };
      requestAnimationFrame(f);
      setTimeout(() => res(+(n * 1000 / (performance.now() - t)).toFixed(3)), 6000);
    })).catch(() => null);
    rec.inPageFpsText = await page.evaluate(() => document.getElementById('m-fps')?.textContent || null).catch(() => null);
    rec.glRenderer = await page.evaluate(() => window.__v79GlRenderer || null).catch(() => null);
    rec.v80Stats = await page.evaluate(() => { try { return JSON.parse(JSON.stringify(window.__v80Stats || null)); } catch (e) { return { err: String(e) }; } }).catch(() => null);
    if (shot.after) rec.afterResult = await page.evaluate(`(${shot.after})()`).catch((e) => ({ afterError: String(e.message || e).slice(0, 300) }));
  } catch (e) {
    rec.harnessError = String(e && e.message || e).slice(0, 400);
  }
  clearTimeout(hard);
  rec.elapsedMs = Date.now() - t0;
  await browser.close().catch(() => {});
  report.shots.push(rec);
  console.log(JSON.stringify({ name: rec.name, elapsedMs: rec.elapsedMs, fps: rec.fps, errs: rec.consoleErrors.length, pageErrs: rec.pageErrors.length, gl: rec.webglErrors.length, localFailed: rec.localFailed.length, harnessError: rec.harnessError, timedOut: rec.timedOut }));
}
srv.close();
if (outJson) fs.writeFileSync(outJson, JSON.stringify(report, null, 2));
