#!/usr/bin/env node
// PROVADIA v80 — headless Chrome (SwiftShader) check for the SW-336 workstation pages.
// Serves the repo root on 127.0.0.1 (so /three/... importmap paths resolve exactly as on GitHub Pages), loads each page at
// 1920x1080 and 390x844 in separate Chrome processes with a hard 30 s budget, records console errors / page errors /
// failed requests, waits for the live SW-336 solver result + a measured FPS > 0, and writes screenshots.
// Usage: node scripts/v80_sw336_headless_check.mjs [outJson]
// A PROVADIA Production.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire('/root/anchor-gate/rig/node_modules/');
const puppeteer = require('puppeteer-core');
const CHROME = '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome';
const ROOT = '/root/provadia-forge';
const SHOTS = path.join(ROOT, 'proofs/v80/screens');
const OUT = process.argv[2] || path.join(ROOT, 'proofs/v80/sw336_headless_check.json');
const PORT = 8836;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.wasm': 'application/wasm' };

const srv = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const fp = path.join(ROOT, path.normalize(p).replace(/^(\.\.[/\\])+/, ''));
  if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) { res.writeHead(404); return res.end('nf'); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  fs.createReadStream(fp).pipe(res);
});
await new Promise((r) => srv.listen(PORT, '127.0.0.1', r));
fs.mkdirSync(SHOTS, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function runOne(urlPath, w, h, shotName, { awaken = false } = {}) {
  const t0 = Date.now();
  const rec = { page: urlPath, viewport: `${w}x${h}`, consoleErrors: [], pageErrors: [], failedRequests: [], http4xx5xx: [] };
  const browser = await puppeteer.launch({
    executablePath: CHROME, headless: 'new', protocolTimeout: 30000,
    args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', `--window-size=${w},${h}`, '--hide-scrollbars']
  });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: w < 500, hasTouch: w < 500 });
    page.on('console', (m) => { if (m.type() === 'error') rec.consoleErrors.push(m.text().slice(0, 300)); });
    page.on('pageerror', (e) => rec.pageErrors.push(String(e && e.message || e).slice(0, 300)));
    page.on('requestfailed', (r) => rec.failedRequests.push(r.url().slice(0, 160) + ' ' + (r.failure() && r.failure().errorText)));
    page.on('response', (r) => { if (r.status() >= 400) rec.http4xx5xx.push(r.status() + ' ' + r.url().slice(0, 160)); });
    const deadline = t0 + 30000;
    await page.goto(`http://127.0.0.1:${PORT}${urlPath}`, { waitUntil: 'domcontentloaded', timeout: 25000 });
    let ok = false;
    while (Date.now() < deadline - 6000) {
      ok = await page.evaluate(() => document.body.dataset.solved === '1' && (window.__sw336Fps || 0) > 0 && (window.__sw336?.glbParsedMeshes || 0) > 0).catch(() => false);
      if (ok) break;
      await sleep(400);
    }
    if (awaken && ok) {
      await page.evaluate(() => document.querySelector('.dockBtn[data-mode="awaken"]').click());
      await sleep(Math.min(3500, Math.max(500, deadline - Date.now() - 4000)));
    } else await sleep(800);
    const m = await page.evaluate(() => ({
      solved: document.body.dataset.solved === '1',
      fps: window.__sw336Fps || 0,
      glbParsedMeshes: window.__sw336?.glbParsedMeshes || 0,
      awaken: window.__sw336?.awaken || 0,
      status: document.getElementById('solverStatus')?.textContent || '',
      gzTitle: document.getElementById('gzTitle')?.textContent || '',
      feaTitle: document.getElementById('feaTitle')?.textContent || '',
      cfdTitle: document.getElementById('cfdTitle')?.textContent || '',
      glbInfo: document.getElementById('glbInfo')?.textContent || '',
      leaderPaths: document.querySelectorAll('#leaders path').length,
      dockButtons: [...document.querySelectorAll('.dockBtn')].map((b) => b.textContent.trim()),
      credit: document.body.innerText.includes('A PROVADIA Production.'),
      supportBadge: !!document.getElementById('supportBotStatusBadge'),
      webgl: (() => { const c = document.createElement('canvas'); const g = c.getContext('webgl2') || c.getContext('webgl'); const d = g && g.getExtension('WEBGL_debug_renderer_info'); return d ? g.getParameter(d.UNMASKED_RENDERER_WEBGL) : (g ? 'webgl' : 'none'); })()
    }));
    Object.assign(rec, m, { pass: ok && rec.consoleErrors.length === 0 && rec.pageErrors.length === 0 && m.fps > 0 });
    if (shotName) { const fp = path.join(SHOTS, shotName); await page.screenshot({ path: fp }); rec.screenshot = fp; }
  } catch (e) {
    rec.error = String(e && e.message || e).slice(0, 300);
    rec.pass = false;
  } finally {
    await browser.close().catch(() => {});
  }
  rec.elapsedMs = Date.now() - t0;
  return rec;
}

const results = [];
results.push(await runOne('/softwares/app/SW-336.html', 1920, 1080, 'sw336_workstation_1920x1080.png', { awaken: true }));
results.push(await runOne('/softwares/app/SW-336.html', 390, 844, 'sw336_workstation_390x844.png'));
results.push(await runOne('/softwares/suite_336_oceanic_naval_trillion.html', 1920, 1080, 'sw336_suite_1920x1080.png', { awaken: true }));
results.push(await runOne('/softwares/suite_336_oceanic_naval_trillion.html', 390, 844, 'sw336_suite_390x844.png'));
srv.close();
const summary = { generatedUtc: new Date().toISOString(), chrome: 'chrome-linux64 157.0.8103.78 (SwiftShader, --use-angle=swiftshader)', servedFrom: ROOT, hardTimeoutMsPerPage: 30000, allPass: results.every((r) => r.pass), results };
fs.writeFileSync(OUT, JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ out: OUT, allPass: summary.allPass, results: results.map((r) => ({ page: r.page, vp: r.viewport, pass: r.pass, fps: r.fps, consoleErrors: r.consoleErrors, pageErrors: r.pageErrors, http: r.http4xx5xx, failed: r.failedRequests, status: r.status, ms: r.elapsedMs, err: r.error })) }, null, 2));
