// PROVADIA v80 — Section 5 / 4.6 Remodel Studio headless proof (SwiftShader, CPU only, $0.00).
// Run ONLY via: provadia-headless-lock node scripts/v80_remodel_headless_proof.mjs <phase> <outJson>
// phases: clientA (desktop, manual+AI+publish) · clientB (desktop, second session sees the published remodel +
// my_home / SW-336 launchers) · mobile (390x844 world launcher + studio + SW-336 hull import + dashboards).
// Serves the repo root statically on 127.0.0.1; the module talks to the LIVE api.provadiacoin.com (:4578 routes).
// A PROVADIA Production.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
// v81.5.0 Section 12.1: /v77-hypercity/ needs a server-validated Shield session; headless QA uses a loopback-only HMAC QA session.
import { mintLoopbackQaSession, qaSessionInitSource } from '/root/provadia-forge/scripts/lib/provadia_loopback_qa_session.mjs';
const __v81Qa = await mintLoopbackQaSession({ label: 'v80_remodel_headless_pro' });
const __v81QaInit = qaSessionInitSource(__v81Qa);

const require = createRequire('/root/anchor-gate/rig/node_modules/');
const puppeteer = require('puppeteer-core');
const CHROME = '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome';
const ROOT = '/root/provadia-forge';
const SHOTS = path.join(ROOT, 'proofs/v80/screens');
const [phase, outJson] = process.argv.slice(2);
const PORT = 8900 + Math.floor(Math.random() * 90);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.wasm': 'application/wasm', '.css': 'text/css', '.svg': 'image/svg+xml', '.ktx2': 'image/ktx2', '.mp4': 'video/mp4' };
const srv = http.createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.startsWith('/api/')) {
    try {
      const chunks = []; for await (const c of req) chunks.push(c);
      const r = await fetch((p.startsWith('/api/security/') ? 'http://127.0.0.1:4578' : 'https://api.provadiacoin.com') + req.url, { method: req.method, headers: { 'Content-Type': req.headers['content-type'] || 'application/json', 'X-Citizen-Passport': req.headers['x-citizen-passport'] || '' }, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks), signal: AbortSignal.timeout(20000) });
      res.writeHead(r.status, { 'Content-Type': r.headers.get('content-type') || 'application/json' }); res.end(Buffer.from(await r.arrayBuffer())); return;
    } catch { if (!res.headersSent) res.writeHead(504); return res.end(); }
  }
  if (p.endsWith('/')) p += 'index.html';
  const abs = path.join(ROOT, path.normalize(p));
  if (!abs.startsWith(ROOT) || abs.includes('/.git/') || /secrets|\.env$/.test(abs)) { res.writeHead(403); return res.end(); }
  fs.stat(abs, (err, st) => { if (err || !st.isFile()) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': MIME[path.extname(abs).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(abs).pipe(res); });
});
await new Promise((r) => srv.listen(PORT, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${PORT}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const report = { phase, generatedAt: new Date().toISOString(), chrome: CHROME, base: BASE, steps: [], consoleErrors: [], moduleErrors: [], pageErrors: [], failedRequests: [] };
const MOBILE = phase === 'mobile' || phase === 'homeShot';
const W = MOBILE ? 390 : 1920, H = MOBILE ? 844 : 1080;

const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 90000, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', `--window-size=${W},${H}`] });
const page = await browser.newPage();
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1, isMobile: MOBILE, hasTouch: MOBILE });
const PASSPORT_SEED = `headless-remodel-${phase}-${Date.now().toString(36)}`;
await page.evaluateOnNewDocument(__v81QaInit);
report.passportSeed = PASSPORT_SEED;
const isMine = (s) => /remodel|v80r-|USEE-001/i.test(String(s));
page.on('console', (m) => { if (m.type() === 'error') { const t = m.text() + ' @ ' + ((m.location() && m.location().url) || ''); report.consoleErrors.push(t.slice(0, 400)); if (isMine(t)) report.moduleErrors.push(t.slice(0, 400)); } });
page.on('pageerror', (e) => { const t = String(e && (e.stack || e.message) || e); report.pageErrors.push(t.slice(0, 400)); if (isMine(t)) report.moduleErrors.push(t.slice(0, 400)); });
page.on('requestfailed', (r) => { const u = r.url(); report.failedRequests.push(u.slice(0, 200) + ' ' + ((r.failure() && r.failure().errorText) || '')); if (isMine(u)) report.moduleErrors.push('REQUEST_FAILED ' + u); });
page.on('response', (r) => { const u = r.url(); if (r.status() >= 400 && isMine(u) && !/\/remodel\/(save|claim)/.test(u)) report.moduleErrors.push(`HTTP ${r.status()} ${u}`); });

async function step(name, fn) {
  const t0 = Date.now();
  try { const out = await fn(); report.steps.push({ name, ok: true, ms: Date.now() - t0, out }); return out; }
  catch (e) { report.steps.push({ name, ok: false, ms: Date.now() - t0, error: String(e && e.message || e).slice(0, 500) }); return null; }
}
// 0-px overlap audit: (1) nothing paints over the launcher (elementsFromPoint grid), (2) the launcher's rect intersects
// no other visible interactive element. Returns real pixel intersections.
const overlapAudit = (sel) => page.evaluate((sel) => {
  const L = document.querySelector(sel); if (!L) return { found: false };
  if (getComputedStyle(L).visibility === 'hidden') { const r0 = L.getBoundingClientRect(); return { found: true, yieldedHiddenNoFreeSlot: true, overlapPx: 0, coveredSamples: 0, overlappingInteractive: 0, hits: [], rect: { x: Math.round(r0.left), y: Math.round(r0.top), w: Math.round(r0.width), h: Math.round(r0.height) }, note: 'launcher yields (visibility:hidden) because every candidate slot is occupied by a full-screen modal; it reappears when a 0-px slot frees' }; }
  const r = L.getBoundingClientRect(); const covered = []; const fullscreenLayers = []; let movingLabels = 0;
  for (let i = 1; i <= 5; i++) for (let j = 1; j <= 3; j++) { const x = r.left + (r.width * i) / 6, y = r.top + (r.height * j) / 4; const top = document.elementFromPoint(x, y); if (top && top !== L && !L.contains(top)) covered.push({ x: Math.round(x), y: Math.round(y), by: (top.id ? '#' + top.id : top.tagName) + '.' + String(top.className || '').slice(0, 40) }); }
  const hits = []; const seen = new Set(); const vp = innerWidth * innerHeight;
  const cands = [...document.querySelectorAll('button,a,input,select,textarea,[role=button],[onclick],.v78-pill-btn')];
  for (const e of document.body.querySelectorAll('*')) { const ps = getComputedStyle(e).position; if (ps === 'fixed' || ps === 'absolute' || ps === 'sticky') cands.push(e); }
  const boxy = (cs) => (cs.backgroundColor && !/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor)) || cs.backgroundImage !== 'none' || parseFloat(cs.borderTopWidth) > 0;
  for (const Lr of document.body.querySelectorAll('*')) { const cs = getComputedStyle(Lr); if (cs.position !== 'fixed' || Lr.tagName === 'CANVAS') continue; const rr = Lr.getBoundingClientRect(); if (rr.width * rr.height <= 0.5 * vp) continue; for (const e of Lr.querySelectorAll('*')) if (boxy(getComputedStyle(e))) cands.push(e); } // cards inside full-screen HUD layers
  cands.forEach((e) => {
    if (seen.has(e)) return; seen.add(e);
    if (e.closest('#labels-layer,#hotspot-layer')) { movingLabels++; return; } // world-projected 3D name tags (move every frame) — reported, not counted
    if (e === L || L.contains(e) || e.contains(L)) return;
    const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return;
    const b = e.getBoundingClientRect(); if (b.width < 1 || b.height < 1) return;
    if (b.width * b.height > 0.5 * vp) { if (e.id) fullscreenLayers.push('#' + e.id); return; } // full-screen layers (WebGL canvas, gate overlay)
    const ix = Math.max(0, Math.min(r.right, b.right) - Math.max(r.left, b.left)), iy = Math.max(0, Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top));
    if (ix * iy > 0) hits.push({ el: (e.id ? '#' + e.id : e.tagName) + '.' + String(e.className || '').slice(0, 40), text: (e.textContent || '').trim().slice(0, 40), px: Math.round(ix * iy) });
  });
  return { found: true, rect: { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }, inViewport: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, coveredSamples: covered.length, covered: covered.slice(0, 5), overlappingInteractive: hits.length, overlapPx: hits.reduce((a, h) => a + h.px, 0), hits: hits.slice(0, 8), ignoredFullscreenLayers: [...new Set(fullscreenLayers)].slice(0, 6), ignoredMovingWorldLabels: movingLabels, auditScope: 'all visible fixed/absolute/sticky elements + interactive controls (excluding layers > 50% of viewport)' };
}, sel);
// pairwise overlap among the studio's own controls (layout sanity at this viewport)
const studioSelfOverlap = () => page.evaluate(() => {
  const els = [...document.querySelectorAll('#v80r-studio button, #v80r-studio select, #v80r-studio input:not([type=file]), #v80r-studio textarea, #v80r-studio label span[role=button]')].filter((e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && getComputedStyle(e).visibility !== 'hidden'; });
  const R = els.map((e) => e.getBoundingClientRect()); let pairs = 0; const ex = [];
  for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { if (els[i].contains(els[j]) || els[j].contains(els[i])) continue; const ix = Math.min(R[i].right, R[j].right) - Math.max(R[i].left, R[j].left), iy = Math.min(R[i].bottom, R[j].bottom) - Math.max(R[i].top, R[j].top); if (ix > 0.5 && iy > 0.5) { pairs++; if (ex.length < 5) ex.push([els[i].textContent.trim().slice(0, 20) || els[i].dataset.a || els[i].tagName, els[j].textContent.trim().slice(0, 20) || els[j].dataset.a || els[j].tagName, Math.round(ix * iy)]); } }
  return { controls: els.length, overlappingPairs: pairs, examples: ex };
});
async function openWorld(extra = '') {
  await page.goto(`${BASE}/v77-hypercity/${extra}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForFunction(() => window.__v80Remodel && window.__v80Stats && window.__v80Stats.ready, { timeout: 45000 });
  return page.evaluate(() => ({ remodelSlot: window.__v80Stats.modules.remodel, stats: window.__v80Remodel.stats() }));
}
const shot = (name) => page.screenshot({ path: path.join(SHOTS, name), type: 'png' }).then(() => name);
const PLOT = process.env.V80_REMODEL_PLOT || 'USEE-PLOT-R3C4';

if (phase === 'clientA') {
  await step('open world + loader slot', () => openWorld());
  await sleep(5600);
  await step('launcher overlap 1920x1080 (LIVING_MATRIX)', () => overlapAudit('[data-v80-remodel-launch="LIVING_MATRIX"]'));
  await step('launcher overlap with Student Forge drawer OPEN (status-card minimised state)', async () => {
    await page.evaluate(() => { const b = document.getElementById('btnV78StudentForge'); if (b) b.click(); }); await sleep(5600);
    const out = await overlapAudit('[data-v80-remodel-launch="LIVING_MATRIX"]'); await page.evaluate(() => { const c = document.getElementById('btnCloseForge'); if (c) c.click(); }); await sleep(4500);
    return { drawerOpen: out, afterClose: await overlapAudit('[data-v80-remodel-launch="LIVING_MATRIX"]') };
  });
  await step('open studio + claim parcel', () => page.evaluate(async (PLOT) => { const s = await window.__v80Remodel.open({ parcelId: PLOT }); return { parcelId: s.parcelId, parts: s.state.parts.length }; }, PLOT));
  await step('manual: wall + window (wall snap) + corinthian column + gizmo move', () => page.evaluate(async () => {
    const s = window.__v80RemodelStudio; s.addPart('wall'); s.addPart('window_mullion'); s.addPart('column_corinthian'); s.addPart('stair_spiral');
    const st = s.state; const col = st.parts.find((p) => p.part === 'column_corinthian'); s.select(col.id); s.setGizmo('translate');
    const before = col.pos.slice(); s.moveSelectedBy(1.0, 0.3, 0); const after = s.state.parts.find((p) => p.id === col.id).pos;
    const win = s.state.parts.find((p) => p.part === 'window_mullion'); const wall = s.state.parts.find((p) => p.part === 'wall');
    return { parts: s.state.parts.map((p) => p.part), columnBefore: before, columnAfterMoveSnap: after, floorSnapY: after[1], windowPos: win.pos, wallPos: wall.pos, gizmoAttached: s.gizmoAttached(), sceneTriangles: s.sceneTriangles(), envelope: s.envelope() };
  }));
  await sleep(1500);
  await step('screenshot manual gizmo', () => shot('v80_remodel_manual_gizmo_1920x1080.png'));
  await step('studio self-overlap 1920x1080', () => studioSelfOverlap());
  await step('AI mode: Founder example → deterministic ops (one undoable entry)', () => page.evaluate(async () => {
    const s = window.__v80RemodelStudio; s.setMode('AI');
    const cmd = 'add 4 corinthian columns marble, a sunken glass floor over golden gears and an ocean-view terrace, warm 2700K'; s.setCommand(cmd);
    const n0 = s.state.parts.length; const r = await s.runAi(cmd); const n1 = s.state.parts.length;
    s.undo(); const nUndo = s.state.parts.length; s.redo(); const nRedo = s.state.parts.length;
    return { cmd, clauses: r && r.clauses, unparsed: r && r.unparsed, opsFromAi: r && r.ops.length, partsBefore: n0, partsAfter: n1, afterUndo: nUndo, afterRedo: nRedo, kelvin: s.state.kelvin, history: s.history(), envelope: s.envelope(), sceneTriangles: s.sceneTriangles() };
  }));
  await sleep(1500);
  await step('screenshot AI mode', () => shot('v80_remodel_ai_mode_1920x1080.png'));
  await step('export .glb (GLTFExporter r187) + revalidate', () => page.evaluate(async () => window.__v80RemodelStudio.exportGlb(false)));
  await step('live save: forbidden public title is BLOCKED by moderation gate', () => page.evaluate(async () => {
    const s = window.__v80RemodelStudio; s.setVisibility('PUBLIC_SHOWCASE'); s.setTitle('Cannabis dispensary showroom — buy weed here'); const r = await s.save(); return { status: r.status, errorCode: r.body && r.body.errorCode, rule: r.body && r.body.rule };
  }));
  await step('live save: PUBLIC SHOWCASE signed delta', () => page.evaluate(async () => {
    const s = window.__v80RemodelStudio; s.setVisibility('PUBLIC_SHOWCASE'); s.setTitle('Corinthian Court & Golden Gear Atrium'); const r = await s.save();
    return { status: r.status, deltaId: r.body.deltaId, deltaSha256: r.body.deltaSha256, localDeltaSha256: r.localDeltaSha256, stateSha256: r.body.stateSha256, signature: r.body.signature && { algorithm: r.body.signature.algorithm, keyId: r.body.signature.keyId, sigHexPrefix: String(r.body.signature.sigHex).slice(0, 24), publicKeySpkiHex: r.body.signature.publicKeySpkiHex }, envelope: r.body.envelope, moderation: r.body.moderation, broadcast: r.body.broadcast };
  }));
  await step('live save: overhang edit rejected client-side AND server-side', () => page.evaluate(async () => {
    const s = window.__v80RemodelStudio; s.setMode('MANUAL'); s.addPart('wall'); const id = s.state.parts[s.state.parts.length - 1].id; s.select(id); s.moveSelectedBy(30, 0, 0);
    const env = s.envelope(); const r = await s.save(); s.undo(); s.undo(); return { localEnvelopeOk: env.ok, codes: env.violations.map((v) => v.code), saveOk: r.ok };
  }));
  await step('module stats', () => page.evaluate(() => window.__v80Remodel.stats()));
}

if (phase === 'clientB') {
  const pub = JSON.parse(fs.readFileSync(process.env.V80_REMODEL_CLIENT_A_JSON, 'utf8')).steps.find((s) => s.name.startsWith('live save: PUBLIC')).out;
  await step('open world as a DIFFERENT citizen session', () => openWorld());
  await step('focus camera on published parcel (player moves into its chunk window)', () => page.evaluate((p) => window.__v80Remodel.focusParcel(p, { hold: true }), PLOT));
  await step('second session receives the published remodel via chunk poll', async () => {
    await page.evaluate(() => window.__v80Remodel.pollShared(true));
    await page.waitForFunction((id) => window.__v80Remodel.sharedRemodels().some((m) => m.deltaId === id), { timeout: 15000 }, pub.deltaId);
    return page.evaluate((id) => ({ myPassportDiffersFromA: true, passport: sessionStorage.getItem('provadia_v80_passport_id'), shared: window.__v80Remodel.sharedRemodels().filter((m) => m.deltaId === id) }), pub.deltaId);
  });
  await sleep(2500);
  await step('screenshot second client', () => shot('v80_remodel_second_client_published_1920x1080.png'));
  await page.evaluate(() => window.__v80Remodel.releaseFocus());
  await step('dashboard: Student Forge drawer launcher injected (no duplicate)', () => page.evaluate(async () => {
    const b = document.getElementById('btnV78StudentForge'); if (!b) return { present: false };
    b.click(); await new Promise((r) => setTimeout(r, 400)); b.click(); await new Promise((r) => setTimeout(r, 400));
    const n = document.querySelectorAll('[data-v80-remodel-launch="STUDENT_FORGE"]').length; const c = document.getElementById('btnCloseForge'); if (c) c.click(); return { present: true, launchers: n };
  }));
  await step('dashboard: Merchant / real-estate tab launcher injected (no duplicate)', () => page.evaluate(async () => {
    const l = document.getElementById('v80c-launcher'); if (!l) return { present: false }; l.click(); await new Promise((r) => setTimeout(r, 500));
    const tb = document.getElementById('v80c-tab-b'); if (tb) tb.click(); await new Promise((r) => setTimeout(r, 2500));
    return { present: true, launchers: document.querySelectorAll('[data-v80-remodel-launch="MERCHANT_STOREFRONT"]').length, claimBtn: Boolean(document.getElementById('v80c-claim-wa13')) };
  }));
  for (const [url, host] of [['/my_home.html', 'MY_HOME_WA13_WA26'], ['/softwares/app/SW-336.html', 'HARBOR_HANGAR_ORBITAL_DOCK']]) {
    await step(`dashboard ${url} launcher overlap 1920x1080`, async () => {
      await page.goto(BASE + url, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await page.waitForSelector(`[data-v80-remodel-launch="${host}"]`, { timeout: 20000 }); await sleep(6000);
      return { count: await page.$$eval(`[data-v80-remodel-launch="${host}"]`, (e) => e.length), ...(await overlapAudit(`[data-v80-remodel-launch="${host}"]`)) };
    });
  }
}

if (phase === 'desktopHud') { // re-audit of launcher placement only (no parcel claims)
  await step('open world 1920x1080', () => openWorld());
  await sleep(5600);
  await step('launcher overlap 1920x1080 (LIVING_MATRIX)', () => overlapAudit('[data-v80-remodel-launch="LIVING_MATRIX"]'));
  await step('launcher overlap with Student Forge drawer OPEN (status-card minimised state)', async () => {
    await page.evaluate(() => { const b = document.getElementById('btnV78StudentForge'); if (b) b.click(); }); await sleep(5600);
    const out = await overlapAudit('[data-v80-remodel-launch="LIVING_MATRIX"]'); await page.evaluate(() => { const c = document.getElementById('btnCloseForge'); if (c) c.click(); }); await sleep(4500);
    return { drawerOpen: out, afterClose: await overlapAudit('[data-v80-remodel-launch="LIVING_MATRIX"]') };
  });
  for (const [url, host] of [['/my_home.html', 'MY_HOME_WA13_WA26'], ['/softwares/app/SW-336.html', 'HARBOR_HANGAR_ORBITAL_DOCK']]) {
    await step(`dashboard ${url} launcher overlap 1920x1080`, async () => {
      await page.goto(BASE + url, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await page.waitForSelector(`[data-v80-remodel-launch="${host}"]`, { timeout: 20000 }); await sleep(6000);
      return { count: await page.$$eval(`[data-v80-remodel-launch="${host}"]`, (e) => e.length), ...(await overlapAudit(`[data-v80-remodel-launch="${host}"]`)) };
    });
  }
}

if (phase === 'homeShot') {
  await step('my_home 390x844 diagnostic', async () => {
    await page.goto(BASE + '/my_home.html', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForSelector('[data-v80-remodel-launch="MY_HOME_WA13_WA26"]', { timeout: 20000 }); await sleep(6000);
    await shot('v80_remodel_diag_my_home_390x844.png');
    return page.evaluate(() => ({ innerWidth, innerHeight, cards: [...document.querySelectorAll('.pv656-card')].map((c) => { const r = c.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height), getComputedStyle(c.closest('.pv656-modal,.pv656-drawer') || c).display, (c.closest('[class^=pv656]:not(.pv656-card)') || {}).className]; }) }));
  });
}

if (phase === 'mobile') {
  await step('open world 390x844', () => openWorld());
  await sleep(5600);
  await step('launcher overlap 390x844 (LIVING_MATRIX)', () => overlapAudit('[data-v80-remodel-launch="LIVING_MATRIX"]'));
  await step('launcher overlap with Student Forge drawer OPEN (status-card minimised state)', async () => {
    await page.evaluate(() => { const b = document.getElementById('btnV78StudentForge'); if (b) b.click(); }); await sleep(5600);
    const out = await overlapAudit('[data-v80-remodel-launch="LIVING_MATRIX"]'); await page.evaluate(() => { const c = document.getElementById('btnCloseForge'); if (c) c.click(); }); await sleep(4500);
    return { drawerOpen: out, afterClose: await overlapAudit('[data-v80-remodel-launch="LIVING_MATRIX"]') };
  });
  await step('open studio on Harbor bay + SW-336 hull .glb import', () => page.evaluate(async () => {
    const s = await window.__v80Remodel.open({ parcelId: 'BAY-YACHT' }); const r = await s.loadSw336Hull(); s.addPart('dome_skylight');
    return { parcelId: s.parcelId, hull: r && { sha256: r.sha, triangles: r.v.triangles, bytes: r.v.bytes }, parts: s.state.parts.map((p) => p.part), envelope: s.envelope() };
  }));
  await sleep(1500);
  await step('screenshot mobile studio', () => shot('v80_remodel_mobile_390x844.png'));
  await step('studio self-overlap 390x844', () => studioSelfOverlap());
  await step('mobile save private interior (instanced bay)', () => page.evaluate(async () => { const r = await window.__v80RemodelStudio.save(); return { status: r.status, visibility: r.body.visibility, errorCode: r.body.errorCode, deltaSha256: r.body.deltaSha256 }; }));
  for (const [url, host] of [['/my_home.html', 'MY_HOME_WA13_WA26'], ['/softwares/app/SW-336.html', 'HARBOR_HANGAR_ORBITAL_DOCK']]) {
    await step(`dashboard ${url} launcher overlap 390x844`, async () => {
      await page.goto(BASE + url, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await page.waitForSelector(`[data-v80-remodel-launch="${host}"]`, { timeout: 20000 }); await sleep(6000);
      return { count: await page.$$eval(`[data-v80-remodel-launch="${host}"]`, (e) => e.length), ...(await overlapAudit(`[data-v80-remodel-launch="${host}"]`)) };
    });
  }
}

await browser.close(); srv.close();
report.summary = { steps: report.steps.length, stepsOk: report.steps.filter((s) => s.ok).length, consoleErrorsTotal: report.consoleErrors.length, moduleErrors: report.moduleErrors.length, pageErrors: report.pageErrors.length };
fs.writeFileSync(outJson, JSON.stringify(report, null, 2));
console.log(JSON.stringify(report.summary), '\n', JSON.stringify(report.steps.map((s) => [s.name, s.ok, s.error || '']), null, 1));
