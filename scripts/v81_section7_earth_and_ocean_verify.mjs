#!/usr/bin/env node
// PROVADIA v81.0.0 — Section 7 End-to-End Headless Verification & 5-Screenshot Proof Harness.
// Run ONLY via the host headless lock:
//   provadia-headless-lock node scripts/v81_section7_earth_and_ocean_verify.mjs
//
// Serves /root/provadia-forge on 127.0.0.1 with loopback proxies:
//   /api/security/*, /api/v80/*, /api/citizen/*, /api/shield/*, /api/checkout/* -> 127.0.0.1:4578
//   /api/all-softwares/*                                                        -> 127.0.0.1:4575
//   /api/panel/*                                                                -> 127.0.0.1:4579
//   /api/rpg/*, /api/models/*, /api/v72/*, /api/v78/*, /ws/models               -> 127.0.0.1:4572
// Authenticates cleanly via scripts/lib/provadia_loopback_qa_session.mjs.
// A PROVADIA Production.

import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mintLoopbackQaSession, qaSessionInitSource } from './lib/provadia_loopback_qa_session.mjs';

const require = createRequire('/root/anchor-gate/rig/node_modules/');
const puppeteer = require('puppeteer-core');

const CHROME = '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome';
const ROOT = '/root/provadia-forge';
const WEBROOT = '/var/www/provadiacoin';
const SCREENS_DIR = path.join(ROOT, 'proofs/v81/screens');
const OUT_JSON = path.join(ROOT, 'proofs/v81/V81_SECTION7_EARTH_AND_DEEP_OCEAN_AUDIT_2026-12-25.json');

const SHOTS = {
  s1: path.join(SCREENS_DIR, 'v81_01_animated_earth_globe_orbit_1920x1080.png'),
  s2: path.join(SCREENS_DIR, 'v81_02_walkable_street_city_avatar_agents_vehicles_1920x1080.png'),
  s3: path.join(SCREENS_DIR, 'v81_03_ocean_harbor_ships_and_sw336_custom_hull_1920x1080.png'),
  s4: path.join(SCREENS_DIR, 'v81_04_underwater_dive_submarines_marine_life_atlantis_1920x1080.png'),
  s5: path.join(SCREENS_DIR, 'v81_05_earth_mobile_390x844_zero_overlap.png')
};

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.glb': 'model/gltf-binary',
  '.wasm': 'application/wasm',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.ktx2': 'image/ktx2',
  '.glsl': 'text/plain; charset=utf-8'
};

function targetUpstream(pathname) {
  if (/^\/api\/(security|v80|citizen|shield|ota|notifications|gdpr)\//.test(pathname)) return 'http://127.0.0.1:4578';
  if (/^\/api\/checkout\/(live|4rail)\//.test(pathname)) return 'http://127.0.0.1:4578';
  if (pathname === '/api/marketplace/seller-60s-onboard' || pathname === '/api/coin/solana/quote') return 'http://127.0.0.1:4578';
  if (/^\/api\/v81\/(marketplace|shipping|maritime|rpg|travel|ota)\//.test(pathname)) return 'http://127.0.0.1:4578';
  if (/^\/api\/(all-softwares|softwares)\//.test(pathname)) return 'http://127.0.0.1:4575';
  if (/^\/api\/(panel|support|dmca)\//.test(pathname)) return 'http://127.0.0.1:4579';
  if (pathname.startsWith('/api/models/voice')) return 'http://127.0.0.1:4570';
  if (/^\/api\/rpg\/agents\/(roster|roster\/telemetry|(W15|LWIN|ENVOY|FC021|FLAGSHIP)-[A-Za-z0-9-]+)/.test(pathname)) return 'http://127.0.0.1:4572';
  if (/^\/api\/(models|v72|v78)\//.test(pathname) || /^\/api\/v81\/(evolution|infra|omniforge)\//.test(pathname)) return 'http://127.0.0.1:4572';
  if (/^\/api\/checkout\/(stripe|paypal|solana_coin|chain_777111)$/.test(pathname)) return 'http://127.0.0.1:4572';
  return 'http://127.0.0.1:4535';
}

const apiLog = [];
const srv = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://127.0.0.1');
  let p = decodeURIComponent(u.pathname);
  if (p === '/favicon.ico') { res.writeHead(204); return res.end(); }
  if (p.startsWith('/api/')) {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const upstream = targetUpstream(p);
    try {
      const headers = {};
      for (const [hk, hv] of Object.entries(req.headers)) {
        if (!hv || /^host$|^connection$|^content-length$|^x-forwarded|^x-real-ip|^forwarded$|^via$/i.test(hk)) continue;
        headers[hk] = Array.isArray(hv) ? hv.join(', ') : hv;
      }
      const r = await fetch(upstream + req.url, {
        method: req.method,
        headers,
        body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks)
      });
      const buf = Buffer.from(await r.arrayBuffer());
      if (apiLog.length < 250) apiLog.push({ method: req.method, path: p, upstream, status: r.status, bytes: buf.length });
      res.writeHead(r.status, {
        'Content-Type': r.headers.get('content-type') || 'application/json',
        'Cache-Control': 'no-store'
      });
      return res.end(buf);
    } catch (e) {
      if (apiLog.length < 250) apiLog.push({ method: req.method, path: p, upstream, status: 502, error: String(e && e.message || e) });
      res.writeHead(502, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ ok: false, errorCode: 'LOOPBACK_PROXY_ERROR' }));
    }
  }

  if (p.endsWith('/')) p += 'index.html';
  const norm = path.normalize(p);
  if (norm.includes('..') || norm.includes('/.git/') || /secrets|\.env$|captain_owner_token/i.test(norm)) {
    res.writeHead(403); return res.end();
  }
  let abs = path.join(ROOT, norm);
  if (!fs.existsSync(abs) && (norm.startsWith('/vault-skins-495/') || norm.startsWith('/assets/trophies/'))) {
    abs = path.join(WEBROOT, norm);
  } else if (!fs.existsSync(abs) && (norm.startsWith('/media/') || norm.startsWith('/surfer_frames_v14/'))) {
    abs = path.join('/opt/provadia', norm);
  }
  fs.stat(abs, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404); return res.end(); }
    const ext = path.extname(abs).toLowerCase();
    const range = req.headers.range;
    if (range) {
      const m = /bytes=(\d+)-(\d*)/.exec(range);
      if (m) {
        const start = Number(m[1]);
        const end = m[2] ? Math.min(st.size - 1, Number(m[2])) : st.size - 1;
        if (start <= end && start < st.size) {
          res.writeHead(206, {
            'Content-Type': MIME[ext] || 'application/octet-stream',
            'Content-Range': `bytes ${start}-${end}/${st.size}`,
            'Accept-Ranges': 'bytes',
            'Content-Length': end - start + 1
          });
          return fs.createReadStream(abs, { start, end }).pipe(res);
        }
      }
    }
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Content-Length': st.size,
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'no-store'
    });
    fs.createReadStream(abs).pipe(res);
  });
});

srv.on('upgrade', (req, socket, head) => {
  const up = net.connect(4572, '127.0.0.1', () => {
    const reqLine = `${req.method} ${req.url} HTTP/${req.httpVersion}\r\n`;
    const hdrs = Object.entries(req.headers)
      .filter(([k]) => !/^x-forwarded|^x-real-ip|^forwarded$|^via$/i.test(k))
      .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}\r\n`).join('');
    up.write(reqLine + hdrs + '\r\n');
    if (head && head.length) up.write(head);
    socket.pipe(up).pipe(socket);
  });
  up.on('error', () => socket.destroy());
  socket.on('error', () => up.destroy());
});

await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const PORT = srv.address().port;
const BASE = `http://127.0.0.1:${PORT}`;
fs.mkdirSync(SCREENS_DIR, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sha256File = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');

function attachErrorCollectors(page, bucket) {
  page.on('pageerror', (err) => bucket.pageErrors.push(String(err && err.message || err).slice(0, 260)));
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const txt = msg.text();
      bucket.consoleErrors.push(txt.slice(0, 260));
    }
  });
  page.on('response', (res) => {
    if (res.status() >= 400) {
      (bucket.httpErrors ||= []).push({ status: res.status(), url: res.url().slice(0, 220) });
    }
  });
}

async function sampleCanvasAndHud(page) {
  return page.evaluate(() => {
    const cv = document.querySelector('#v81e-root canvas.v81e-gl') || document.querySelector('canvas');
    let nonBlank = false, uniqueBuckets = 0, meanLuma = 0, stdLuma = 0, width = 0, height = 0;
    if (cv) {
      width = cv.width; height = cv.height;
      const probe = document.createElement('canvas');
      probe.width = 64; probe.height = 64;
      const ctx = probe.getContext('2d');
      ctx.drawImage(cv, 0, 0, 64, 64);
      const d = ctx.getImageData(0, 0, 64, 64).data;
      const lumas = [];
      const seen = new Set();
      for (let i = 0; i < d.length; i += 4) {
        const l = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
        lumas.push(l);
        seen.add(((d[i] >> 3) << 10) | ((d[i + 1] >> 3) << 5) | (d[i + 2] >> 3));
      }
      uniqueBuckets = seen.size;
      meanLuma = lumas.reduce((a, b) => a + b, 0) / lumas.length;
      const variance = lumas.reduce((a, b) => a + (b - meanLuma) ** 2, 0) / lumas.length;
      stdLuma = Math.sqrt(variance);
      nonBlank = uniqueBuckets >= 8 && stdLuma > 2.5;
    }
    const ids = ['v81e-title', 'v81e-bar', 'v81e-menu', 'v81e-tel', 'v81e-depth', 'v81e-help', 'v81e-attr', 'v81e-toast', 'v81e-pad'];
    const rects = [];
    for (const id of ids) {
      const el = document.getElementById(id);
      if (!el) continue;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) continue;
      rects.push({ id, left: +r.left.toFixed(1), top: +r.top.toFixed(1), right: +r.right.toFixed(1), bottom: +r.bottom.toFixed(1), width: +r.width.toFixed(1), height: +r.height.toFixed(1) });
    }
    let overlapAreaPx2 = 0;
    const overlaps = [];
    for (let i = 0; i < rects.length; i++) {
      for (let j = i + 1; j < rects.length; j++) {
        const a = rects[i], b = rects[j];
        const ix = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
        const iy = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
        const area = +(ix * iy).toFixed(2);
        if (area > 0) {
          overlapAreaPx2 += area;
          overlaps.push({ a: a.id, b: b.id, areaPx2: area });
        }
      }
    }
    const attrText = (document.getElementById('v81e-attr')?.textContent || '').trim();
    const telText = (document.getElementById('v81e-tel')?.textContent || '').trim();
    const depthText = (document.getElementById('v81e-depth')?.textContent || '').trim();
    return {
      canvas: { width, height, nonBlank, uniqueColorBuckets: uniqueBuckets, meanLuma: +meanLuma.toFixed(2), stdLuma: +stdLuma.toFixed(2) },
      hud: { visiblePanels: rects.map((r) => r.id), rects, overlapAreaPx2: +overlapAreaPx2.toFixed(2), overlaps, attrText, telText, depthText }
    };
  });
}

const report = {
  schema: 'provadia.v81.section7_earth_and_deep_ocean_audit.v1',
  version: '81.0.0',
  generatedAtUtc: new Date().toISOString(),
  spendUsd: 0,
  paidMapApisUsed: 0,
  checks: [],
  screenshots: {},
  metrics: {},
  constitutionalGates: {}
};
const addCheck = (name, pass, detail = {}) => report.checks.push({ name, pass: Boolean(pass), ...detail });

let desktopBrowser = null;
let mobileBrowser = null;
const hardTimer = setTimeout(async () => {
  report.timedOut = true;
  await finish(1);
}, 240000);

async function finish(forceCode = null) {
  clearTimeout(hardTimer);
  try { if (desktopBrowser) await desktopBrowser.close(); } catch (_) {}
  try { if (mobileBrowser) await mobileBrowser.close(); } catch (_) {}
  try { srv.close(); } catch (_) {}

  // Constitutional gates: 17/17 frozen files & lexical purity
  try {
    const frozenOut = JSON.parse(execFileSync('node', ['scripts/verify_17_frozen_files.mjs'], { cwd: ROOT, encoding: 'utf8' }));
    report.constitutionalGates.frozen17 = {
      frozenFilesInLock: frozenOut.frozenFilesInLock,
      checks: frozenOut.checks,
      failures: frozenOut.failures,
      zeroDrift: frozenOut.zeroDrift
    };
    addCheck('frozen_17_files_zero_drift', frozenOut.frozenFilesInLock === 17 && frozenOut.failures === 0 && frozenOut.zeroDrift === true, report.constitutionalGates.frozen17);
  } catch (e) {
    addCheck('frozen_17_files_zero_drift', false, { error: String(e && e.message || e) });
  }

  try {
    const lexOut = JSON.parse(execFileSync('node', ['scripts/v80_lexical_purity_gate.mjs'], { cwd: ROOT, encoding: 'utf8' }).trim().split('\n').pop());
    report.constitutionalGates.lexicalPurity = lexOut;
    addCheck('lexical_purity_zero_hits', lexOut.totalHits === 0 && lexOut.pass === true, lexOut);
  } catch (e) {
    addCheck('lexical_purity_zero_hits', false, { error: String(e && e.message || e) });
  }

  const webrootSynced = fs.existsSync('/var/www/provadiacoin/softwares/app/SW-336.html') &&
    sha256File(path.join(ROOT, 'softwares/app/SW-336.html')) === sha256File('/var/www/provadiacoin/softwares/app/SW-336.html');
  report.constitutionalGates.webrootSw336Synced = webrootSynced;
  addCheck('sw336_synced_to_webroot', webrootSynced, { sha256: sha256File(path.join(ROOT, 'softwares/app/SW-336.html')) });

  report.apiProxySummary = {
    totalCalls: apiLog.length,
    byStatus: apiLog.reduce((acc, c) => { acc[c.status] = (acc[c.status] || 0) + 1; return acc; }, {})
  };
  report.passCount = report.checks.filter((c) => c.pass).length;
  report.failCount = report.checks.filter((c) => !c.pass).length;
  report.ok = report.checks.length > 0 && report.failCount === 0 && !report.timedOut;

  fs.mkdirSync(path.dirname(OUT_JSON), { recursive: true });
  fs.writeFileSync(OUT_JSON, JSON.stringify(report, null, 2));
  console.log(JSON.stringify({
    ok: report.ok,
    passCount: report.passCount,
    failCount: report.failCount,
    failedChecks: report.checks.filter((c) => !c.pass).map((c) => c.name),
    screenshots: Object.fromEntries(Object.entries(report.screenshots).map(([k, v]) => [k, { file: v.file, bytes: v.bytes }]))
  }, null, 2));
  process.exit(forceCode ?? (report.ok ? 0 : 1));
}

try {
  const qa = await mintLoopbackQaSession({ label: 'v81-section7-verify' });

  desktopBrowser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    protocolTimeout: 60000,
    args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--window-size=1920,1080'],
    defaultViewport: { width: 1920, height: 1080, deviceScaleFactor: 1 }
  });

  // ------------------------------------------------------------------ 0. Section 12 Auth Gate on v81_earth_dimension.html
  {
    const ctx = await desktopBrowser.createBrowserContext();
    const page = await ctx.newPage();
    page.setDefaultNavigationTimeout(30000);
    page.setDefaultTimeout(30000);
    await page.evaluateOnNewDocument(() => {
      try {
        if (location.pathname.endsWith('/v81_earth_dimension.html')) {
          sessionStorage.setItem('provadia_citizen_passport', 'CITIZEN-FORGED');
          sessionStorage.setItem('provadia_shield_session', 'PRV-SESS-FORGED-TOKEN');
        }
      } catch (_) {}
    });
    await page.goto(`${BASE}/v77-hypercity/v81_earth_dimension.html`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForFunction(() => location.pathname === '/', { timeout: 15000 });
    const finalPath = new URL(page.url()).pathname;
    const saw401 = apiLog.some((c) => c.path === '/api/security/sessions/validate' && c.status === 401);
    addCheck('v81_earth_dimension_html_rejects_forged_session_401_to_gate00', finalPath === '/' && saw401, { finalPath, saw401 });
    await ctx.close();
  }

  // ------------------------------------------------------------------ 1 & 2 & 4. Orbit Globe, Walkable Street & Deep-Ocean Dive (1920x1080)
  {
    const ctx = await desktopBrowser.createBrowserContext();
    const page = await ctx.newPage();
    page.setDefaultNavigationTimeout(30000);
    page.setDefaultTimeout(30000);
    const errs = { pageErrors: [], consoleErrors: [] };
    attachErrorCollectors(page, errs);

    await page.evaluateOnNewDocument(qaSessionInitSource(qa, `
      window.__v80Apis = window.__v80Apis || {};
      window.__v80Apis.marketplaceTower = {
        spawnRegionalTower: async (info) => {
          window.__v81TowerHookCalls = (window.__v81TowerHookCalls || 0) + 1;
          window.__v81LastTowerRegion = info.region;
          return { mounted: true, region: info.region, siteId: info.site && info.site.id };
        }
      };
    `));

    // --- SHOT 1: 3D Animated Earth Globe Orbit
    await page.goto(`${BASE}/v77-hypercity/v81_earth_dimension.html`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForFunction(() => window.__v81PassportVerified === true && window.__v81Earth && window.__v81Earth.getActiveState().active === true, { timeout: 25000 });
    await page.evaluate(async () => {
      const d = await window.__v81Earth.dim();
      d.setTimeUtc('2026-06-21T12:30:00Z');
      window.__v81AddonTicks = 0;
      window.__v81Earth.registerSceneAddon('sec7-verify-addon', {
        mount(ctx) { window.__v81AddonMounted = Boolean(ctx && ctx.scene && ctx.localGroup); },
        update() { window.__v81AddonTicks++; }
      });
    });
    await page.waitForFunction(async () => {
      const s = await window.__v81Earth.stats();
      return s && s.dimension && s.dimension.globe && s.dimension.globe.loaded >= 12 && s.dimension.globe.visible >= 6 && s.dimension.fps > 0;
    }, { timeout: 25000 });
    await sleep(1100);

    const orbitInspect = await sampleCanvasAndHud(page);
    const orbitStats = await page.evaluate(async () => {
      const s = await window.__v81Earth.stats();
      const hooks = ['flyTo', 'getActiveState', 'boardVessel', 'diveToDepth', 'registerSceneAddon'].every((k) => typeof window.__v81Earth[k] === 'function');
      const geo = await import('/v77-hypercity/v81_earth/geo.mjs');
      return {
        hooksOk: hooks,
        addonMounted: !!window.__v81AddonMounted,
        addonTicks: window.__v81AddonTicks || 0,
        regionIds: geo.REGION_IDS,
        activeState: window.__v81Earth.getActiveState(),
        dim: s.dimension,
        worker: await (await window.__v81Earth.dim()).workerStats()
      };
    });

    await page.screenshot({ path: SHOTS.s1, type: 'png' });
    const s1Bytes = fs.statSync(SHOTS.s1).size;
    report.screenshots.s1_orbit_globe = { file: 'proofs/v81/screens/' + path.basename(SHOTS.s1), bytes: s1Bytes, sha256: sha256File(SHOTS.s1), canvas: orbitInspect.canvas, fps: orbitStats.dim.fps };
    report.metrics.orbit = {
      fps: orbitStats.dim.fps,
      globeTilesLoaded: orbitStats.dim.globe.loaded,
      globeTilesVisible: orbitStats.dim.globe.visible,
      regionStylesCount: orbitStats.regionIds.length,
      regionIds: orbitStats.regionIds,
      worker: orbitStats.worker,
      hudOverlapPx2: orbitInspect.hud.overlapAreaPx2
    };

    const attrOk = orbitInspect.hud.attrText.includes('© OpenStreetMap contributors, Overture Maps Foundation') &&
      orbitInspect.hud.attrText.includes('A PROVADIA Production.');
    addCheck('shot1_globe_orbit_nonblank_and_attributed', orbitInspect.canvas.nonBlank && s1Bytes > 30000 && attrOk && orbitStats.dim.fps > 0 && orbitInspect.hud.overlapAreaPx2 === 0, {
      bytes: s1Bytes, fps: orbitStats.dim.fps, globeLoaded: orbitStats.dim.globe.loaded, attrOk, overlapPx2: orbitInspect.hud.overlapAreaPx2
    });
    addCheck('programmatic_hooks_exposed_and_live', orbitStats.hooksOk && orbitStats.addonMounted && orbitStats.addonTicks > 5, {
      hooksOk: orbitStats.hooksOk, addonMounted: orbitStats.addonMounted, addonTicks: orbitStats.addonTicks
    });

    // --- SHOT 2: 1.7 m Walkable Street-Level City View (Avatar, AI Agents, Regional PBR Buildings, Vehicles, [K], [M], Interior)
    await page.evaluate(async () => {
      await window.__v81Earth.flyTo({ mode: 'street', site: 'paris' });
    });
    await page.waitForFunction(async () => {
      const s = await window.__v81Earth.stats();
      const d = s && s.dimension;
      return d && d.ready && d.ready.street && d.street && d.street.buildings > 10 && d.street.vehicles > 0 && d.characters && d.characters.avatarLoaded && d.characters.agents >= 4;
    }, { timeout: 28000 });

    const streetFeatures = await page.evaluate(async () => {
      const dim = await window.__v81Earth.dim();
      dim.setTimeUtc('2026-06-21T14:30:00Z');
      // Test walk-in procedural interior & exit cleanly, then frame open boulevard with avatar + companions + buildings + vehicles
      const st = dim.state();
      const savedPlayer = { x: st.player.x, y: st.player.y, z: st.player.z, yaw: st.player.yaw, pitch: st.player.pitch };
      const nearBldg = st.street.buildingsNear(st.player.x, st.player.z, 250)[0];
      let interiorType = null;
      if (nearBldg) {
        st.player.x = nearBldg.x; st.player.z = nearBldg.z + nearBldg.radius + 1.2;
        window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true }));
        interiorType = dim.getActiveState().interior;
        if (interiorType && st.interior) {
          st.player.x = st.interior.door.x; st.player.z = st.interior.door.z;
          window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true }));
        }
      }
      // Position player on the widest nearby open road polyline facing down the boulevard away from obstructing walls
      const lines = st.street.allVehLines().filter((l) => l.pts && l.pts.length >= 6);
      let placed = false;
      for (const ln of lines) {
        const mx = ln.pts[3], mz = ln.pts[5];
        const dx = ln.pts[6 ? Math.min(ln.pts.length - 3, 6) : 3] - ln.pts[0];
        const dz = ln.pts[6 ? Math.min(ln.pts.length - 1, 8) : 5] - ln.pts[2];
        const yaw = Math.atan2(dx, dz);
        const camBackX = mx - Math.sin(yaw) * 5.0, camBackZ = mz - Math.cos(yaw) * 5.0;
        const clearPlayer = !st.street.buildingsNear(mx, mz, 2).some((b) => b.d < b.radius + 2.5);
        const clearCam = !st.street.buildingsNear(camBackX, camBackZ, 2).some((b) => b.d < b.radius + 2.5);
        if (clearPlayer && clearCam && !st.street.isWater(mx, mz)) {
          st.player.x = mx; st.player.z = mz;
          st.player.y = st.street.groundAt(mx, mz) ?? savedPlayer.y;
          st.player.yaw = yaw; st.player.pitch = -0.06; st.player.fp = false;
          placed = true;
          break;
        }
      }
      if (!placed) Object.assign(st.player, savedPlayer);
      const kinRes = dim.kinetic();
      const morphRes = await dim.morph();
      return {
        interiorVisited: interiorType,
        backOnStreet: dim.getActiveState().interior === null,
        boulevardFramed: placed,
        kineticTriggered: !!kinRes,
        morphTriggered: !!(morphRes && morphRes.id),
        towerHookCalls: window.__v81TowerHookCalls || 0,
        towerRegion: window.__v81LastTowerRegion || null
      };
    });
    await sleep(1200);

    const streetInspect = await sampleCanvasAndHud(page);
    const streetStats = await page.evaluate(async () => (await window.__v81Earth.stats()).dimension);
    await page.screenshot({ path: SHOTS.s2, type: 'png' });
    const s2Bytes = fs.statSync(SHOTS.s2).size;
    report.screenshots.s2_walkable_street = { file: 'proofs/v81/screens/' + path.basename(SHOTS.s2), bytes: s2Bytes, sha256: sha256File(SHOTS.s2), canvas: streetInspect.canvas, fps: streetStats.fps };
    report.metrics.street = {
      fps: streetStats.fps,
      region: streetStats.region,
      streetSnap: streetStats.street,
      characters: streetStats.characters,
      features: streetFeatures,
      hudOverlapPx2: streetInspect.hud.overlapAreaPx2
    };

    addCheck('shot2_walkable_street_avatar_agents_buildings_vehicles', streetInspect.canvas.nonBlank && s2Bytes > 30000 && streetStats.fps > 0 &&
      streetStats.street.buildings > 10 && streetStats.street.vehicles > 0 && streetStats.characters.avatarLoaded && streetStats.characters.agents >= 4 &&
      streetFeatures.towerHookCalls >= 1 && streetFeatures.morphTriggered && streetInspect.hud.overlapAreaPx2 === 0, {
      bytes: s2Bytes, fps: streetStats.fps, buildings: streetStats.street.buildings, vehicles: streetStats.street.vehicles,
      agents: streetStats.characters.agents, cohorts: streetStats.characters.cohorts, interiorVisited: streetFeatures.interiorVisited,
      kineticRooftops: streetStats.street.kineticRooftops, parcels: streetStats.street.parcels, billboards: streetStats.street.billboards,
      towerHookCalls: streetFeatures.towerHookCalls
    });

    // --- SHOT 4: Underwater Dive (y < 0 m), Beer-Lambert Caustics, Submarines with #336 FEA, Marine Life & Atlantis .GLBs
    const diveZonesVisited = await page.evaluate(async () => {
      const z1 = await window.__v81Earth.diveToDepth(24, { site: 'atlantis' });
      return { sunlit: z1 };
    });
    await page.waitForFunction(async () => {
      const s = await window.__v81Earth.stats();
      const d = s && s.dimension;
      return d && d.ready && d.ready.dive && d.underwater && d.life && d.life.atlantis && d.life.atlantis.loaded >= 3 && d.fleet && d.fleet.vessels.length >= 6;
    }, { timeout: 28000 });

    // Board GLASS_DOME_SUBMERSIBLE briefly to verify pilotable subsea helm + live #336 Ti-6Al-4V FEA stress telemetry
    const subHelm = await page.evaluate(async () => {
      const dim = await window.__v81Earth.dim();
      dim.setTimeUtc('2026-06-21T10:15:00Z');
      const b = await window.__v81Earth.boardVessel('GLASS_DOME_SUBMERSIBLE');
      await dim.waitFor(() => dim.stats().fleet.telemetry && dim.stats().fleet.telemetry.pressureHull && dim.stats().fleet.telemetry.pressureHull.sphereVonMisesMPa > 0, 10000);
      return { board: b, telemetry: dim.stats().fleet.telemetry };
    });
    await sleep(1200);

    const diveInspect = await sampleCanvasAndHud(page);
    const diveStats = await page.evaluate(async () => (await window.__v81Earth.stats()).dimension);
    await page.screenshot({ path: SHOTS.s4, type: 'png' });
    const s4Bytes = fs.statSync(SHOTS.s4).size;
    report.screenshots.s4_underwater_dive = { file: 'proofs/v81/screens/' + path.basename(SHOTS.s4), bytes: s4Bytes, sha256: sha256File(SHOTS.s4), canvas: diveInspect.canvas, fps: diveStats.fps };

    // Also verify deep trench Hadal transition (10,400 m Challenger Deep) programmatically
    const trenchProbe = await page.evaluate(async () => {
      await window.__v81Earth.boardVessel(null);
      return window.__v81Earth.diveToDepth(9800, { site: 'trench' });
    });

    report.metrics.underwater = {
      fps: diveStats.fps,
      depthM: diveStats.depth,
      underwater: diveStats.underwater,
      subHelm,
      life: diveStats.life,
      trenchProbe,
      hudOverlapPx2: diveInspect.hud.overlapAreaPx2
    };

    addCheck('shot4_underwater_dive_submersibles_fea_marinelife_atlantis', diveInspect.canvas.nonBlank && s4Bytes > 25000 && diveStats.fps > 0 &&
      diveStats.underwater === true && diveStats.life.atlantis.loaded >= 3 && diveStats.life.visibleSpecies.length >= 3 &&
      Boolean(subHelm.telemetry && subHelm.telemetry.pressureHull && subHelm.telemetry.pressureHull.sphereVonMisesMPa > 0) &&
      trenchProbe.ok && trenchProbe.depthM > 4000 && diveInspect.hud.overlapAreaPx2 === 0, {
      bytes: s4Bytes, fps: diveStats.fps, atlantisSlots: diveStats.life.atlantis.slots, atlantisLoaded: diveStats.life.atlantis.loaded,
      visibleSpecies: diveStats.life.visibleSpecies, feaVonMisesMPa: subHelm.telemetry?.pressureHull?.sphereVonMisesMPa,
      trenchDepthM: trenchProbe.depthM, trenchZone: trenchProbe.zone?.id, diveZonesVisited
    });
    addCheck('desktop_earth_zero_page_and_console_errors', errs.pageErrors.length === 0 && errs.consoleErrors.length === 0, errs);
    await ctx.close();
  }

  // ------------------------------------------------------------------ 3. End-to-End SW-336 [LAUNCH CUSTOM HULL IN OCEAN] -> Harbor (1920x1080)
  {
    const ctx = await desktopBrowser.createBrowserContext();
    const page = await ctx.newPage();
    page.setDefaultNavigationTimeout(30000);
    page.setDefaultTimeout(30000);
    const errs = { pageErrors: [], consoleErrors: [] };
    attachErrorCollectors(page, errs);
    await page.evaluateOnNewDocument(qaSessionInitSource(qa));

    await page.goto(`${BASE}/softwares/app/SW-336.html`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForSelector('#launchOceanBtn', { timeout: 15000 });
    await page.waitForFunction(() => document.body.dataset.solved === '1' || (window.__sw336 && window.__sw336.out), { timeout: 20000 }).catch(() => {});

    // Click [🚀 LAUNCH CUSTOM HULL IN OCEAN] and follow navigation to /v77-hypercity/?earth=harbor&launch=sw336
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 30000 }),
      page.click('#launchOceanBtn')
    ]);

    const landedUrl = page.url();
    await page.waitForFunction(() => window.__v81PassportVerified === true && window.__v81Earth, { timeout: 28000 });
    await page.waitForFunction(async () => {
      if (!window.__v81Earth) return false;
      const s = await window.__v81Earth.stats();
      const d = s && s.dimension;
      return d && d.ready && d.ready.harbor && d.fleet && d.fleet.custom && d.fleet.vessels.length >= 4 && d.fps > 0;
    }, { timeout: 30000 });
    await page.evaluate(async () => {
      const dim = await window.__v81Earth.dim();
      dim.setTimeUtc('2026-06-21T13:30:00Z');
      dim.setView({ pilotOrbit: 0.72 });
    });
    await sleep(1200);

    const harborInspect = await sampleCanvasAndHud(page);
    const harborStats = await page.evaluate(async () => (await window.__v81Earth.stats()).dimension);
    await page.screenshot({ path: SHOTS.s3, type: 'png' });
    const s3Bytes = fs.statSync(SHOTS.s3).size;
    report.screenshots.s3_harbor_sw336_custom_hull = { file: 'proofs/v81/screens/' + path.basename(SHOTS.s3), bytes: s3Bytes, sha256: sha256File(SHOTS.s3), canvas: harborInspect.canvas, fps: harborStats.fps };
    report.metrics.harborSw336 = {
      landedPath: landedUrl.replace(BASE, ''),
      fps: harborStats.fps,
      fleetCount: harborStats.fleet.vessels.length,
      customHull: harborStats.fleet.custom,
      telemetry: harborStats.fleet.telemetry,
      telHudText: harborInspect.hud.telText,
      hudOverlapPx2: harborInspect.hud.overlapAreaPx2
    };

    const telOk = harborInspect.hud.telText.includes('SW-336 LIVE') && harborInspect.hud.telText.includes('GZ@heel') && harborInspect.hud.telText.includes('Speed');
    addCheck('shot3_sw336_1click_launch_harbor_ships_and_telemetry', landedUrl.includes('/v77-hypercity/?earth=harbor&launch=sw336') &&
      harborInspect.canvas.nonBlank && s3Bytes > 30000 && harborStats.fps > 0 &&
      harborStats.fleet.custom && harborStats.fleet.custom.glbMagic === 'glTF' && harborStats.fleet.custom.glbBytes > 10000 &&
      harborStats.fleet.vessels.length >= 4 && telOk && harborInspect.hud.overlapAreaPx2 === 0, {
      landedPath: landedUrl.replace(BASE, ''), bytes: s3Bytes, fps: harborStats.fps,
      fleetVessels: harborStats.fleet.vessels.length, customGlbBytes: harborStats.fleet.custom?.glbBytes, telOk
    });
    addCheck('sw336_to_harbor_zero_page_and_console_errors', errs.pageErrors.length === 0 && errs.consoleErrors.length === 0, errs);
    await ctx.close();
  }

  await desktopBrowser.close();
  desktopBrowser = null;

  // ------------------------------------------------------------------ 5. Separate Mobile 390x844 Portrait Verification
  {
    mobileBrowser = await puppeteer.launch({
      executablePath: CHROME,
      headless: 'new',
      protocolTimeout: 60000,
      args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--window-size=390,844'],
      defaultViewport: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
    });
    const ctx = await mobileBrowser.createBrowserContext();
    const page = await ctx.newPage();
    page.setDefaultNavigationTimeout(30000);
    page.setDefaultTimeout(30000);
    const errs = { pageErrors: [], consoleErrors: [] };
    attachErrorCollectors(page, errs);
    await page.evaluateOnNewDocument(qaSessionInitSource(qa));

    await page.goto(`${BASE}/v77-hypercity/v81_earth_dimension.html?earth=dive&site=atlantis`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForFunction(() => window.__v81PassportVerified === true && window.__v81Earth, { timeout: 25000 });
    await page.waitForFunction(async () => {
      const s = await window.__v81Earth.stats();
      const d = s && s.dimension;
      return d && d.ready && d.ready.dive && d.underwater && d.fps > 0;
    }, { timeout: 28000 });
    // Board submersible so ALL mobile panels (#v81e-title, #v81e-bar, #v81e-tel, #v81e-depth, #v81e-pad, #v81e-attr) are visible simultaneously!
    await page.evaluate(async () => {
      const dim = await window.__v81Earth.dim();
      dim.setTimeUtc('2026-06-21T10:15:00Z');
      await window.__v81Earth.boardVessel('TOURING_SUBMARINE');
    });
    await sleep(1100);

    const mobileInspect = await sampleCanvasAndHud(page);
    const mobileStats = await page.evaluate(async () => (await window.__v81Earth.stats()).dimension);
    await page.screenshot({ path: SHOTS.s5, type: 'png' });
    const s5Bytes = fs.statSync(SHOTS.s5).size;
    report.screenshots.s5_mobile_390x844 = { file: 'proofs/v81/screens/' + path.basename(SHOTS.s5), bytes: s5Bytes, sha256: sha256File(SHOTS.s5), canvas: mobileInspect.canvas, fps: mobileStats.fps };
    report.metrics.mobile390x844 = {
      viewport: '390x844',
      fps: mobileStats.fps,
      visibleHudPanels: mobileInspect.hud.visiblePanels,
      hudRects: mobileInspect.hud.rects,
      overlapAreaPx2: mobileInspect.hud.overlapAreaPx2,
      overlaps: mobileInspect.hud.overlaps
    };

    addCheck('shot5_mobile_390x844_zero_hud_overlap_and_nonblank', mobileInspect.canvas.nonBlank && s5Bytes > 20000 && mobileStats.fps > 0 &&
      mobileInspect.hud.overlapAreaPx2 === 0 && mobileInspect.hud.visiblePanels.length >= 5, {
      bytes: s5Bytes, fps: mobileStats.fps, overlapAreaPx2: mobileInspect.hud.overlapAreaPx2,
      visiblePanels: mobileInspect.hud.visiblePanels, overlaps: mobileInspect.hud.overlaps
    });
    addCheck('mobile_390x844_zero_page_and_console_errors', errs.pageErrors.length === 0 && errs.consoleErrors.length === 0, errs);
    await ctx.close();
  }
} catch (err) {
  report.fatalError = String(err && err.stack || err).slice(0, 1200);
  addCheck('no_fatal_harness_exception', false, { error: report.fatalError });
}

await finish();
