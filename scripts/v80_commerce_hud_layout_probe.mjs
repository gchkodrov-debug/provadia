// PROVADIA v80 — HUD layout probe for the commerce lane (read-only, $0.00, SwiftShader CPU).
// Serves the repo root on 127.0.0.1, opens /v77-hypercity/ with the anonymous Citizen Passport session,
// waits for the v80 loader, then dumps the bounding rects of every visible position:fixed element so the
// commerce UI can be placed with 0 px overlap. Optional: --with-commerce also measures #v80c-* elements and
// reports pairwise overlap between commerce elements and every pre-existing HUD element.
// Usage: node scripts/v80_commerce_hud_layout_probe.mjs <w> <h> <outJson> [--with-commerce] [--png out.png] [--setup "<js>"]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
// v81.5.0 Section 12.1: /v77-hypercity/ needs a server-validated Shield session; headless QA uses a loopback-only HMAC QA session.
import { mintLoopbackQaSession, qaSessionInitSource } from '/root/provadia-forge/scripts/lib/provadia_loopback_qa_session.mjs';
const __v81Qa = await mintLoopbackQaSession({ label: 'v80_commerce_hud_layout_' });
const __v81QaInit = qaSessionInitSource(__v81Qa);

const require = createRequire('/root/anchor-gate/rig/node_modules/');
const puppeteer = require('puppeteer-core');
const CHROME = '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome';
const ROOT = '/root/provadia-forge';
const argv = process.argv.slice(2);
const W = Number(argv[0] || 1920);
const H = Number(argv[1] || 1080);
const OUT = argv[2] || '/tmp/v80_layout.json';
const WITH_COMMERCE = argv.includes('--with-commerce');
const pngIdx = argv.indexOf('--png');
const PNG = pngIdx > -1 ? argv[pngIdx + 1] : '';
const setupIdx = argv.indexOf('--setup');
const SETUP = setupIdx > -1 ? argv[setupIdx + 1] : '';
const settleIdx = argv.indexOf('--settle');
const SETTLE = settleIdx > -1 ? Number(argv[settleIdx + 1]) : 9000;
const MOBILE = W < 600;
const PORT = 8900 + Math.floor(Math.random() * 90);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json',
  '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.wasm': 'application/wasm', '.mp4': 'video/mp4', '.webm': 'video/webm', '.css': 'text/css', '.svg': 'image/svg+xml', '.ktx2': 'image/ktx2' };

async function proxy(req, res, target) {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  try {
    const r = await fetch(target + req.url, { method: req.method, headers: { 'Content-Type': req.headers['content-type'] || 'application/json', 'X-Citizen-Passport': req.headers['x-citizen-passport'] || '' }, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks), signal: AbortSignal.timeout(20000) });
    res.writeHead(r.status, { 'Content-Type': r.headers.get('content-type') || 'application/json' });
    res.end(Buffer.from(await r.arrayBuffer()));
  } catch (e) { res.writeHead(502); res.end(JSON.stringify({ ok: false, error: String(e.message || e) })); }
}

const srv = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname.startsWith('/api/v80/') || u.pathname.startsWith('/api/checkout/')) return proxy(req, res, 'http://127.0.0.1:4578');
  if (u.pathname.startsWith('/api/')) return proxy(req, res, 'http://127.0.0.1:4572');
  let p = decodeURIComponent(u.pathname);
  if (p.endsWith('/')) p += 'index.html';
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
const report = { generatedAt: new Date().toISOString(), viewport: [W, H], withCommerce: WITH_COMMERCE, consoleErrors: [], pageErrors: [] };
const browser = await puppeteer.launch({
  executablePath: CHROME, headless: 'new', protocolTimeout: 45000,
  args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', `--window-size=${W},${H}`],
  defaultViewport: { width: W, height: H, deviceScaleFactor: 1, isMobile: MOBILE, hasTouch: MOBILE },
});
const hard = setTimeout(() => { report.timedOut = true; browser.close().catch(() => {}); }, 75000);
try {
  const page = await browser.newPage();
  await page.evaluateOnNewDocument(__v81QaInit); // v81: loopback-HMAC QA Shield session
  await page.evaluateOnNewDocument(() => {
    /* v81: passport now comes from __v81QaInit */
  });
  page.on('console', (m) => { if (m.type() === 'error') report.consoleErrors.push(m.text().slice(0, 300)); });
  page.on('pageerror', (e) => report.pageErrors.push(String(e.message || e).slice(0, 300)));
  const q = argv.includes('--tour') ? `?tour=${encodeURIComponent(argv[argv.indexOf('--tour') + 1])}` : '';
  await page.goto(`http://127.0.0.1:${PORT}/v77-hypercity/${q}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  const t0 = Date.now();
  while (Date.now() - t0 < 30000) {
    const ready = await page.evaluate(() => Boolean(window.__v80Stats && window.__v80Stats.ready)).catch(() => false);
    if (ready) break;
    await sleep(400);
  }
  await sleep(SETTLE);
  if (SETUP) {
    report.setupResult = await page.evaluate(`(async () => { ${SETUP} })()`).catch((e) => 'SETUP_ERROR: ' + e.message);
    await sleep(1500);
  }
  report.v80Stats = await page.evaluate(() => {
    const s = window.__v80Stats || {};
    return { ready: s.ready, modules: s.modules, commerce: (window.__v80Apis && window.__v80Apis.commerce && window.__v80Apis.commerce.stats) ? window.__v80Apis.commerce.stats() : null };
  }).catch((e) => ({ error: e.message }));
  report.layout = await page.evaluate((withCommerce) => {
    const vw = innerWidth, vh = innerHeight;
    const out = [];
    const all = document.body.querySelectorAll('*');
    for (const el of all) {
      const cs = getComputedStyle(el);
      if (cs.position !== 'fixed' && cs.position !== 'sticky') continue;
      if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) continue;
      if (el.tagName === 'CANVAS' && el.width > 0 && el.getBoundingClientRect().width >= vw * 0.95) continue; // 3D viewport itself
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      if (r.right <= 0 || r.bottom <= 0 || r.left >= vw || r.top >= vh) continue;
      if (cs.pointerEvents === 'none' && r.width >= vw * 0.95 && r.height >= vh * 0.95) continue; // full-screen passive overlays
      // The full-screen 3D world container (#viewport etc.) is the scene layer, not a HUD element.
      if (r.width >= vw * 0.95 && r.height >= vh * 0.95 && r.left <= vw * 0.05 && r.top <= vh * 0.05 && !(/^v80c-/.test(el.id || ''))) continue;
      const isCommerce = /^v80c-/.test(el.id || '') || Boolean(el.closest('[data-v80c]'));
      out.push({ id: el.id || null, cls: (el.className && typeof el.className === 'string') ? el.className.slice(0, 60) : null, tag: el.tagName, z: cs.zIndex, isCommerce, rect: { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }, text: (el.innerText || '').trim().slice(0, 50) });
    }
    let overlaps = [];
    if (withCommerce) {
      const mine = out.filter((o) => o.isCommerce && o.id && /^v80c-(launcher|plaque-legend)/.test(o.id));
      const others = out.filter((o) => !o.isCommerce);
      for (const a of mine) for (const b of others) {
        const ix = Math.max(0, Math.min(a.rect.x + a.rect.w, b.rect.x + b.rect.w) - Math.max(a.rect.x, b.rect.x));
        const iy = Math.max(0, Math.min(a.rect.y + a.rect.h, b.rect.y + b.rect.h) - Math.max(a.rect.y, b.rect.y));
        if (ix * iy > 0) overlaps.push({ mine: a.id, other: b.id || b.cls || b.tag, overlapPx: ix * iy });
      }
    }
    return { vw, vh, fixedElements: out, persistentCommerceOverlaps: overlaps };
  }, WITH_COMMERCE);
  if (PNG) await page.screenshot({ path: PNG, type: 'png' });
  report.ok = true;
} catch (e) {
  report.ok = false;
  report.error = String(e.message || e);
} finally {
  clearTimeout(hard);
  await browser.close().catch(() => {});
  srv.close();
}
fs.writeFileSync(OUT, JSON.stringify(report, null, 2));
console.log(JSON.stringify({ ok: report.ok, out: OUT, fixed: report.layout?.fixedElements?.length, overlaps: report.layout?.persistentCommerceOverlaps?.length ?? null, error: report.error || null }));
