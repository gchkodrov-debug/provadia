#!/usr/bin/env node
// PROVADIA v80 — headless proof for v77-hypercity/v80_kinetic_living_signature.mjs (SwiftShader CPU, $0.00).
// Serves the repo root on 127.0.0.1 (+ /api/all-softwares/* -> :4575 hotbus), opens /v77-hypercity/ with the anonymous
// Citizen Passport session, and records: console errors, FPS, kinetic stats, 25-cycle reassembly per object class on
// the REAL scene objects, live anti-pinch / reduced-motion / swept-capsule tests, ?present= mode and screenshots.
// Usage: provadia-headless-lock node scripts/v80_kinetic_headless_proof.mjs <mode:desktop|mobile|present> <outJson> [--shots dir] [--present id]
// A PROVADIA Production.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
// v81.5.0 Section 12.1: /v77-hypercity/ needs a server-validated Shield session; headless QA uses a loopback-only HMAC QA session.
import { mintLoopbackQaSession, qaSessionInitSource } from '/root/provadia-forge/scripts/lib/provadia_loopback_qa_session.mjs';
const __v81Qa = await mintLoopbackQaSession({ label: 'v80_kinetic_headless_pro' });
const __v81QaInit = qaSessionInitSource(__v81Qa);

const require = createRequire('/root/anchor-gate/rig/node_modules/');
const puppeteer = require('puppeteer-core');
const CHROME = '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome';
const ROOT = '/root/provadia-forge';
const argv = process.argv.slice(2);
const MODE = argv[0] || 'desktop';
const OUT = argv[1] || '/tmp/v80_kinetic_headless.json';
const SHOTS = argv.includes('--shots') ? argv[argv.indexOf('--shots') + 1] : '';
const PRESENT = argv.includes('--present') ? argv[argv.indexOf('--present') + 1] : 'NAVAL_SUBMERSIBLE:SW-336';
const ONLY = argv.includes('--only') ? argv[argv.indexOf('--only') + 1].split(',') : null;
const MOBILE = MODE === 'mobile';
const W = MOBILE ? 390 : 1920, H = MOBILE ? 844 : 1080;
const PORT = 8800 + Math.floor((process.pid % 90));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.wasm': 'application/wasm', '.mp4': 'video/mp4', '.webm': 'video/webm', '.css': 'text/css', '.svg': 'image/svg+xml', '.ktx2': 'image/ktx2', '.hdr': 'application/octet-stream' };

async function proxy(req, res, target) {
  const chunks = []; for await (const c of req) chunks.push(c);
  try {
    const r = await fetch(target + req.url, { method: req.method, headers: { 'Content-Type': req.headers['content-type'] || 'application/json' }, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks), signal: AbortSignal.timeout(20000) });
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
function save(phase) { report.lastPhase = phase; report.elapsedMs = Date.now() - T0; try { fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(report, null, 2)); } catch (_) { } console.log(`[${((Date.now() - T0) / 1000).toFixed(1)}s] ${phase}`); }
const report = { generatedAt: new Date().toISOString(), mode: MODE, viewport: [W, H], consoleErrors: [], consoleWarningsKinetic: [], pageErrors: [], failedRequests: [], shots: [] };
const browser = await puppeteer.launch({
  executablePath: CHROME, headless: 'new', protocolTimeout: 120000,
  args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', `--window-size=${W},${H}`],
  defaultViewport: { width: W, height: H, deviceScaleFactor: 1, isMobile: MOBILE, hasTouch: MOBILE }
});
const hard = setTimeout(() => { report.timedOut = true; finish(); }, Number(process.env.KIN_HARD_MS || 420000));
let finished = false;
async function finish() {
  if (finished) return; finished = true; clearTimeout(hard);
  report.consoleErrorsFromKineticModule = report.consoleErrors.filter((t) => /kinetic|g_a1_06|v80_kinetic|SW336_hull/i.test(t)).length + (report.kineticHttpErrors || []).length;
  report.pageErrorsFromKineticModule = report.pageErrors.filter((t) => /kinetic|g_a1_06/i.test(t)).length;
  fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(report, null, 2));
  await browser.close().catch(() => { }); srv.close(); console.log('wrote', OUT); process.exit(0);
}
try {
  const page = await browser.newPage();
  await page.evaluateOnNewDocument(__v81QaInit);
  page.on('console', (m) => { const t = m.text(); if (m.type() === 'error') report.consoleErrors.push(t.slice(0, 300)); else if (m.type() === 'warning' && /kinetic/i.test(t)) report.consoleWarningsKinetic.push(t.slice(0, 300)); });
  page.on('pageerror', (e) => report.pageErrors.push(String(e.message || e).slice(0, 300)));
  page.on('requestfailed', (r) => report.failedRequests.push(r.url().replace(/^http:\/\/127\.0\.0\.1:\d+/, '').slice(0, 160)));
  page.on('response', (r) => {
    if (r.status() < 400) return;
    const u = r.url().replace(/^http:\/\/127\.0\.0\.1:\d+/, '');
    report.failedRequests.push(`${r.status()} ${u.slice(0, 160)}`);
    // attribution: our asset paths, or a solver call carrying one of this module's exact solver inputs
    let body = ''; try { body = r.request().postData() || ''; } catch (_) { }
    const mine = /assets\/g_a1_06|assets\/v80_kinetic|v80_kinetic/.test(u) || (/all-softwares\/execute/.test(u) && /"(domeRadiusM":13|driverTeeth":24|floors":3,"footprintM2":616|floors":1,"footprintM2":24|spanM":32,"loadKnM":5|packKwh":95|orbit1Km":400|lengthM":60,"beamM":11|velocityMs":1.4|moduleNodes":17876|targetX":0.6)/.test(body));
    if (mine) (report.kineticHttpErrors = report.kineticHttpErrors || []).push(`${r.status()} ${u.slice(0, 120)} ${body.slice(0, 80)}`);
  });
  const q = MODE === 'present' ? `?present=${encodeURIComponent(PRESENT)}` : '';
  const tNav = Date.now();
  await page.goto(`http://127.0.0.1:${PORT}/v77-hypercity/${q}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  report.navMs = Date.now() - tNav;
  const t0 = Date.now();
  while (Date.now() - t0 < 30000) { const ok = await page.evaluate(() => Boolean(window.__v80Stats && window.__v80Stats.ready && window.__v80Apis && window.__v80Apis.kinetic)).catch(() => false); if (ok) break; await sleep(400); }
  report.loaderReadyMs = Date.now() - t0; save('loader-ready');
  report.kineticReady = await page.evaluate(() => Promise.race([window.__v80Apis.kinetic.ready().then(() => true), new Promise((r) => setTimeout(() => r('timeout'), 30000))])).catch((e) => 'ERR ' + e.message);
  save('kinetic-ready ' + report.kineticReady);
  // wait (bounded) for the characters lane to instantiate the cyborg bodies near spawn
  const tc = Date.now(); while (Date.now() - tc < Number(process.env.KIN_CHAR_WAIT_MS || 45000)) { const d = await page.evaluate(() => window.__v80Apis.kinetic.stats().diag).catch(() => null); report.diagWait = d; if (d && d.morphTargetsWithBody && d.morphTargetsWithBody.length >= 2) break; await sleep(2000); }
  save('characters-wait ' + JSON.stringify(report.diagWait && report.diagWait.morphTargetsWithBody));
  await sleep(2500);
  report.loaderSlot = await page.evaluate(() => window.__v80Stats.modules.kinetic).catch((e) => ({ error: e.message }));
  // independent FPS sample via rAF for 3 s
  report.rafFps = await page.evaluate(() => new Promise((res) => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else res(+(n / ((performance.now() - t0) / 1000)).toFixed(2)); }; requestAnimationFrame(f); }));
  const K = (fn, ...a) => page.evaluate(fn, ...a);
  const shot = async (name) => { if (!SHOTS) return; await sleep(MOBILE ? 600 : 900); const f = path.join(SHOTS, `kinetic_${name}.png`); await page.screenshot({ path: f }); report.shots.push(path.relative(ROOT, f)); };

  if (MODE === 'present') {
    await sleep(9000);
    report.present = await K(() => window.__v80Apis.kinetic.stats().present);
    report.presentBanner = await K(() => document.getElementById('v80PresentBanner')?.innerText || null);
    report.presentModeFlag = await K(() => window.__v80PresentMode || null);
    await shot('present_' + PRESENT.split(':')[0].toLowerCase());
    await sleep(6000);
    report.present2 = await K(() => window.__v80Apis.kinetic.stats().present);
    await shot('present_' + PRESENT.split(':')[0].toLowerCase() + '_later');
  } else {
    report.list = await K(() => window.__v80Apis.kinetic.list());
    const want = (k) => !ONLY || ONLY.includes(k);
    // --- screenshot sets (before / mid / reassembled)
    const sets = [
      ['building', 'BLD-MECH02-UNFOLDING-PAVILION', { yaw: 0.9 }, 4.6],
      ['cyborg', 'FLAGSHIP-M1-CYBORG', { dist: 4.2, height: 1.2, yaw: 0.5 }, 5.2],
      ['sanctum', 'SANCTUM-WA13-SALON', { dist: 4.6, height: 0.2, yaw: 2.9 }, 5.4],
      ['bridge', 'BRIDGE-MECH06-NINE-VOUSSOIR', { dist: 34, height: 12, yaw: 2.2 }, 4.4],
      ['vehicle', 'V80_KINETIC_SW336_HULL', { dist: 46, height: 16, yaw: 1.0 }, 5.0]
    ];
    if (!MOBILE && SHOTS) {
      for (const [cls, id, fr, tMid] of sets) {
        if (!want(cls)) continue;
        const r = { cls, id };
        if (cls === 'sanctum') await K(() => window.__v80Apis.kinetic.visit('SANCTUM-WA13-SALON'));
        r.frame = await K((id, fr) => window.__v80Apis.kinetic.frame(id, fr), id, fr);
        if (!r.frame) { r.error = 'subject not available'; report.shots.push({ cls, error: r.error }); continue; }
        await shot(`${cls}_1_before`);
        r.mid = await K((id, t) => window.__v80Apis.kinetic.scrub(id, t, { freeze: true }), id, tMid);
        await K((id, fr) => window.__v80Apis.kinetic.frame(id, fr), id, fr);
        await shot(`${cls}_2_mid`);
        r.open = await K((id) => window.__v80Apis.kinetic.scrub(id, 6.5, { freeze: true }), id);
        if (cls === 'cyborg' || cls === 'vehicle') { await K((id, fr) => window.__v80Apis.kinetic.frame(id, fr), id, fr); await shot(`${cls}_3_open`); }
        r.settled = await K((id) => window.__v80Apis.kinetic.settle(id), id);
        await K((id, fr) => window.__v80Apis.kinetic.frame(id, fr), id, fr);
        await shot(`${cls}_4_reassembled`);
        (report.shotSets = report.shotSets || []).push(r); save('shots ' + cls);
      }
      await K(() => window.__v80Apis.kinetic.releaseCamera());
    }
    // --- 25-cycle reassembly per object class on the real scene objects
    const classes = [['building', 'BLD-MECH02-UNFOLDING-PAVILION'], ['building', 'MON-MECH04-ROTATING-ASTROLABE'], ['building', 'BLD-MECH08-ARCHITECTURAL-TRANSFORMATION'], ['building', 'MON-MECH01-MONUMENTAL-PORTAL'], ['building', 'BLD-T3-AURELIAN-NEEDLE-SECOND-LIFE'],
      ['interiorSanctum', 'SANCTUM-WA13-SALON'], ['interiorSanctum', 'SANCTUM-T1-PENTHOUSE'], ['interiorSanctum', 'SANCTUM-WA26-SERA-PENTHOUSE'], ['interiorSanctum', 'SANCTUM-ORBITAL-ARK-SUITE'],
      ['bridge', 'BRIDGE-MECH06-NINE-VOUSSOIR'], ['floatingPlatform', 'PLATFORM-MECH03-GYROSCOPIC'],
      ['vehicle', 'V80_KINETIC_SW336_HULL'], ['vehicle', 'V80_DRIVABLE_AURELIAN_GT'], ['vehicle', 'V80_SOVEREIGN_PASSENGER_SPACE_SHUTTLE'],
      ['cyborg', 'FLAGSHIP-M1-CYBORG'], ['cyborg', 'FLAGSHIP-M2-CYBORG'], ['cyborg', 'FLAGSHIP-IVO-V44'], ['cyborg', 'FC021-AURELIAN-WAYFARER'], ['cyborg', 'MODEL-3-CYBORG'],
      ['hyperObject', 'HYPER-MECH07-LIVING-SCULPTURE'], ['hyperObject', 'HYPER-ASTROLABE-7']];
    report.reassembly25 = [];
    for (const [cls, id] of classes) {
      const t = Date.now();
      const r = await K((id) => { try { return window.__v80Apis.kinetic.runCycles(id, 25); } catch (e) { return { id, ok: false, error: String(e.message || e) }; } }, id).catch((e) => ({ id, ok: false, error: e.message }));
      r.expectedClass = cls; r.wallMs = Date.now() - t; report.reassembly25.push(r); save('cycles ' + id);
    }
    // --- live safety tests
    report.antiPinchLive = [];
    for (const id of ['SANCTUM-WA13-SALON', 'BRIDGE-MECH06-NINE-VOUSSOIR', 'BLD-MECH02-UNFOLDING-PAVILION']) report.antiPinchLive.push(await K((id) => window.__v80Apis.kinetic.antiPinchLiveTest(id), id).catch((e) => ({ id, ok: false, error: e.message })));
    report.reducedMotionLive = await K(() => window.__v80Apis.kinetic.reducedMotionLiveTest('BLD-MECH02-UNFOLDING-PAVILION')).catch((e) => ({ ok: false, error: e.message }));
    report.sweptCapsuleClosed = await K(() => window.__v80Apis.kinetic.sweptCapsuleLiveTest()).catch((e) => ({ ok: false, error: e.message }));
    report.recovery = await K(() => window.__v80Apis.kinetic.recoveryCheck('headless')).catch((e) => ({ error: e.message }));
    save('safety-tests');
    report.presentLink = await K(() => window.__v80Apis.kinetic.presentLink('NAVAL_SUBMERSIBLE:SW-336'));
    // [K] and [M] through real key events
    await K(() => window.__v80Apis.kinetic.visit('SANCTUM-WA13-SALON'));
    await sleep(500);
    await page.keyboard.press('KeyK'); await sleep(1500);
    report.keyK = await K(() => window.__v80Apis.kinetic.state('SANCTUM-WA13-SALON'));
    await K(() => { window.__v80Apis.kinetic.settle('SANCTUM-WA13-SALON'); window.__v79Apis.playerState.position.set(0, 0, 18); });
    await sleep(800);
    await page.keyboard.press('KeyM'); await sleep(1500);
    report.keyM = await K(() => window.__v80Apis.kinetic.stats().lastMorph);
    report.keyMStates = await K(() => window.__v80Apis.kinetic.list().filter((x) => x.cls === 'cyborg').map((x) => ({ id: x.id, stage: x.stage, openness: x.openness })));
    // chat command hook
    report.chatHook = await K(() => { const i = document.getElementById('mc-input'); if (!i || typeof window.handleMatrixChatSubmit !== 'function') return { ok: false, reason: 'chat input missing' }; i.value = '/morph'; window.handleMatrixChatSubmit({ preventDefault() { } }); return { ok: true, inputCleared: i.value === '', lastMorph: window.__v80Apis.kinetic.stats().lastMorph }; });
    await sleep(3000);
    report.fpsAfterTests = await page.evaluate(() => new Promise((res) => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else res(+(n / ((performance.now() - t0) / 1000)).toFixed(2)); }; requestAnimationFrame(f); }));
    if (MOBILE && SHOTS) { await K(() => window.__v80Apis.kinetic.frame('BLD-MECH02-UNFOLDING-PAVILION', { yaw: 0.9 })); await shot('mobile_390x844_building'); }
  }
  report.kineticStats = await K(() => window.__v80Apis.kinetic.stats()).catch((e) => ({ error: e.message }));
} catch (e) { report.fatal = String(e.message || e); }
await finish();
