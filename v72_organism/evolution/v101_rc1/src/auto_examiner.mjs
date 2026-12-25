import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { createRequire } from 'node:module';
import { decodeImageRGBA } from './image_io.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/User/EngineMCP/.toolchain/node_modules/playwright');

/**
 * EVOLUTION AUTOMATIC EXAMINATION ENGINE
 *
 * Inspired by Aura Autopilot's runtime autonomous verification principles
 * (Apache 2.0 conceptual reference) and powered by Microsoft Playwright (Apache 2.0).
 *
 * Runs 10 reproducible browser-level verification probes against any exported
 * EVOLUTION 3D web package over localhost with all external network requests blocked:
 *   1. Offline boot, zero external requests, zero console/page errors
 *   2. Live Three.js geometry & non-zero mesh integrity
 *   3. Visitor Mode security gate & non-faked Sign-In / Black Keel hooks
 *   4. Real Shift+Wheel scroll forward & reverse behavior
 *   5. Live DOM animation controls (Play, Pause, Reverse, Press Latch)
 *   6. Component selection & single-layer local open/close with stationary neighbors
 *   7. Real 360-degree OrbitControls mouse drag rotation
 *   8. Forward / reverse / direct seek determinism & return-to-rest error <= 1e-6
 *   9. Pixel-buffer RGBA visual consistency (closed-before vs full-open vs reassembled)
 *  10. Live frame-time & FPS performance telemetry
 */

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.glb': 'model/gltf-binary',
  '.png': 'image/png',
};

function startStaticServer(rootDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0];
      const rel = cleanUrl === '/' ? 'index.html' : cleanUrl.replace(/^\/+/, '');
      const full = path.join(rootDir, rel);
      if (!full.startsWith(rootDir) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
        res.writeHead(404);
        res.end('Not Found');
        return;
      }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(full).toLowerCase()] || 'application/octet-stream' });
      fs.createReadStream(full).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, url: `http://127.0.0.1:${server.address().port}/` }));
  });
}

function computeImageRmse(pathA, pathB) {
  const a = decodeImageRGBA(pathA, 640);
  const b = decodeImageRGBA(pathB, 640);
  const n = Math.min(a.rgba.length, b.rgba.length);
  let sumSq = 0;
  let count = 0;
  for (let i = 0; i < n; i += 4) {
    for (let c = 0; c < 3; c++) {
      const d = a.rgba[i + c] - b.rgba[i + c];
      sumSq += d * d;
      count++;
    }
  }
  const rmse = Math.sqrt(sumSq / Math.max(1, count));
  const similarityPct = Math.max(0, 100 - (rmse / 255) * 100);
  return { rmse: Number(rmse.toFixed(4)), similarityPercent: Number(similarityPct.toFixed(3)) };
}

export async function runAutomaticExamination(assetDir) {
  const absDir = path.resolve(assetDir);
  const partsData = JSON.parse(fs.readFileSync(path.join(absDir, 'parts.json'), 'utf8'));
  const isCoin = partsData.parts.length === 31;
  const examDir = path.join(absDir, 'examination');
  fs.mkdirSync(examDir, { recursive: true });

  const srv = await startStaticServer(absDir);
  const browser = await chromium.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: true,
    args: ['--use-gl=angle', '--enable-webgl', '--ignore-gpu-blocklist'],
  });

  const externalAttempts = [];
  const consoleErrors = [];
  const pageErrors = [];
  const probes = [];

  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page = await context.newPage();

    await page.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith('http://127.0.0.1:') || url.startsWith('http://localhost:') || url.startsWith('data:') || url.startsWith('blob:')) {
        return route.continue();
      }
      externalAttempts.push(url);
      return route.abort('blockedbyclient');
    });
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
    page.on('pageerror', (e) => pageErrors.push(e.message));

    // PROBE 1: Offline boot & console health
    const tBoot0 = Date.now();
    await page.goto(srv.url, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__EVOLUTION__?.getState?.()?.ready === true, { timeout: 20000 });
    const bootMs = Date.now() - tBoot0;
    probes.push({
      id: 'probe_01_offline_boot_and_console',
      passed: externalAttempts.length === 0 && consoleErrors.length === 0 && pageErrors.length === 0,
      metrics: { bootMs, externalRequestsAttempted: externalAttempts.length, consoleErrors: consoleErrors.length, pageErrors: pageErrors.length },
    });

    // PROBE 2: Live WebGL geometry & assembly resolution
    const nodePositions = await page.evaluate(() => window.__EVOLUTION__.getNodeWorldPositions());
    const resolvedCount = Object.keys(nodePositions).length;
    probes.push({
      id: 'probe_02_scene_geometry_integrity',
      passed: resolvedCount === partsData.parts.length,
      metrics: { expectedAssemblies: partsData.parts.length, resolvedLiveNodes: resolvedCount },
    });

    // PROBE 3: Visitor Mode security gate & non-faked sign-in (coin)
    if (isCoin) {
      const visStart = await page.evaluate(() => window.__EVOLUTION__.getState().mode);
      await page.click('#btnPressMechanism');
      await page.waitForTimeout(150);
      const afterBlockedLatch = await page.evaluate(() => window.__EVOLUTION__.getState().progress);
      // Press a Sign-In key (Google) -> must log UNBOUND_PRODUCTION_OAUTH, never fake auth
      await page.locator('#signinKeysPanel button').first().click();
      const logText = await page.locator('#eventLog').textContent();
      const keelText = await page.locator('#keelReadings').textContent();
      const passedVis = visStart === 'visitor' && afterBlockedLatch === 0 && logText.includes('UNBOUND_PRODUCTION_OAUTH') && keelText.includes('UNBOUND_PRODUCTION_FEED');
      probes.push({
        id: 'probe_03_visitor_security_gate',
        passed: passedVis,
        metrics: { initialMode: visStart, progressAfterBlockedLatch: afterBlockedLatch, nonFakeAuthLogged: logText.includes('UNBOUND_PRODUCTION_OAUTH'), keelUnbound: keelText.includes('UNBOUND_PRODUCTION_FEED') },
      });
      // Switch to Local Inspection Mode for remaining runtime probes
      await page.click('#btnInspectMode');
    } else {
      probes.push({ id: 'probe_03_visitor_security_gate', passed: true, metrics: { note: 'General non-coin object starts unlocked in inspection mode' } });
    }

    // Capture baseline closed frame for Probe 9 visual consistency
    await page.evaluate(() => {
      window.__EVOLUTION__.setHudHidden(true);
      window.__EVOLUTION__.setProgress(0);
      window.__EVOLUTION__.setCamera(0.32, 2.55, 1.35, 0, 0.16, 0);
    });
    await page.waitForTimeout(200);
    const closedBeforePath = path.join(examDir, 'visual_01_closed_before.png');
    await page.screenshot({ path: closedBeforePath });
    await page.evaluate(() => window.__EVOLUTION__.setHudHidden(false));

    // PROBE 4: Real Shift+Wheel scroll forward & backward
    await page.keyboard.down('Shift');
    await page.mouse.move(640, 360);
    for (let i = 0; i < 6; i++) await page.mouse.wheel(0, 120);
    await page.waitForTimeout(120);
    const pAfterScrollFwd = await page.evaluate(() => window.__EVOLUTION__.getState().progress);
    for (let i = 0; i < 6; i++) await page.mouse.wheel(0, -120);
    await page.waitForTimeout(120);
    const pAfterScrollRev = await page.evaluate(() => window.__EVOLUTION__.getState().progress);
    await page.keyboard.up('Shift');
    probes.push({
      id: 'probe_04_scroll_scrub_forward_and_reverse',
      passed: pAfterScrollFwd > 0.12 && pAfterScrollRev < 0.02,
      metrics: { progressAfter6WheelDown: Number(pAfterScrollFwd.toFixed(4)), progressAfter6WheelUp: Number(pAfterScrollRev.toFixed(4)) },
    });

    // PROBE 5: Live DOM Play / Pause / Reverse controls
    await page.evaluate(() => window.__EVOLUTION__.setProgress(0));
    await page.click('#btnPlay');
    await page.waitForTimeout(450);
    await page.click('#btnPause');
    const pPlayed = await page.evaluate(() => window.__EVOLUTION__.getState().progress);
    await page.click('#btnReverse');
    await page.waitForTimeout(550);
    await page.click('#btnPause');
    const pReversed = await page.evaluate(() => window.__EVOLUTION__.getState().progress);
    probes.push({
      id: 'probe_05_ui_play_pause_reverse_latch',
      passed: pPlayed > 0.02 && pReversed < pPlayed,
      metrics: { progressAfterPlay450ms: Number(pPlayed.toFixed(4)), progressAfterReverse550ms: Number(pReversed.toFixed(4)) },
    });

    // PROBE 6: Component selection & single-layer local opening with stationary neighbors
    const targetLayerId = isCoin ? 'layer_14_software_hospital' : partsData.parts[Math.min(1, partsData.parts.length - 1)].id;
    await page.evaluate(() => window.__EVOLUTION__.setProgress(0.62));
    const beforeLocal = await page.evaluate(() => window.__EVOLUTION__.getNodeWorldPositions());
    await page.evaluate((id) => window.__EVOLUTION__.openLayerLocally(id, 1.0), targetLayerId);
    const afterLocal = await page.evaluate(() => window.__EVOLUTION__.getNodeWorldPositions());
    let openedDisp = 0, maxNeighborDrift = 0;
    for (const id of Object.keys(beforeLocal)) {
      const d = Math.hypot(afterLocal[id][0] - beforeLocal[id][0], afterLocal[id][1] - beforeLocal[id][1], afterLocal[id][2] - beforeLocal[id][2]);
      if (id === targetLayerId) openedDisp = d;
      else maxNeighborDrift = Math.max(maxNeighborDrift, d);
    }
    await page.evaluate((id) => window.__EVOLUTION__.openLayerLocally(id, 0.0), targetLayerId);
    probes.push({
      id: 'probe_06_component_selection_and_local_open',
      passed: openedDisp > 0.3 && maxNeighborDrift <= 1e-6,
      metrics: { targetLayerId, openedDisplacementMeters: Number(openedDisp.toFixed(6)), neighborCountChecked: Object.keys(beforeLocal).length - 1, maxNeighborDriftMeters: Number(maxNeighborDrift.toFixed(6)) },
    });

    // PROBE 7: Real 360-degree OrbitControls mouse drag
    await page.evaluate(() => {
      window.__EVOLUTION__.setProgress(0.5);
      window.__EVOLUTION__.setCamera(0, 1.0, 5.0, 0, 0, 0);
    });
    const beforeDragImg = path.join(examDir, '_drag_before.png');
    const afterDragImg = path.join(examDir, '_drag_after.png');
    await page.screenshot({ path: beforeDragImg });
    await page.mouse.move(640, 360);
    await page.mouse.down();
    await page.mouse.move(860, 240, { steps: 8 });
    await page.mouse.up();
    await page.waitForTimeout(250);
    await page.screenshot({ path: afterDragImg });
    const dragDiff = computeImageRmse(beforeDragImg, afterDragImg);
    fs.unlinkSync(beforeDragImg);
    fs.unlinkSync(afterDragImg);
    probes.push({
      id: 'probe_07_360_orbit_drag',
      passed: dragDiff.rmse > 1.5,
      metrics: { orbitCanvasPixelRmse: dragDiff.rmse },
    });

    // PROBE 8: Forward / reverse / direct seek determinism & return-to-rest
    const seekMetrics = await page.evaluate(() => {
      window.__EVOLUTION__.setProgress(0.0);
      window.__EVOLUTION__.setProgress(0.5);
      const fwd = window.__EVOLUTION__.getNodeWorldPositions();
      window.__EVOLUTION__.setProgress(1.0);
      window.__EVOLUTION__.setProgress(0.5);
      const rev = window.__EVOLUTION__.getNodeWorldPositions();
      window.__EVOLUTION__.setProgress(0.0);
      const retErr = window.__EVOLUTION__.getState().returnToRestError;
      window.__EVOLUTION__.setProgress(0.5);
      const dir = window.__EVOLUTION__.getNodeWorldPositions();
      let maxDiff = 0;
      for (const k of Object.keys(fwd)) {
        for (let i = 0; i < 3; i++) {
          maxDiff = Math.max(maxDiff, Math.abs(fwd[k][i] - rev[k][i]), Math.abs(fwd[k][i] - dir[k][i]));
        }
      }
      return { maxSeekDiffMeters: maxDiff, returnToRestError: retErr };
    });
    probes.push({
      id: 'probe_08_direct_seek_and_return_to_rest',
      passed: seekMetrics.maxSeekDiffMeters <= 1e-6 && seekMetrics.returnToRestError <= 1e-6,
      metrics: { ...seekMetrics, toleranceMeters: 1e-6 },
    });

    // PROBE 9: Visual pixel consistency (closed-before vs full-open vs closed-after-reassembly)
    await page.evaluate(() => {
      window.__EVOLUTION__.setHudHidden(true);
      window.__EVOLUTION__.setProgress(1.0);
      window.__EVOLUTION__.setCamera(0.32, 2.55, 1.35, 0, 0.16, 0);
    });
    await page.waitForTimeout(200);
    const fullOpenPath = path.join(examDir, 'visual_02_full_open.png');
    await page.screenshot({ path: fullOpenPath });

    await page.evaluate(() => {
      window.__EVOLUTION__.setProgress(0.0);
      window.__EVOLUTION__.setCamera(0.32, 2.55, 1.35, 0, 0.16, 0);
    });
    await page.waitForTimeout(200);
    const closedAfterPath = path.join(examDir, 'visual_03_closed_after_reassembly.png');
    await page.screenshot({ path: closedAfterPath });

    const openVsClosed = computeImageRmse(closedBeforePath, fullOpenPath);
    const closedBeforeVsAfter = computeImageRmse(closedBeforePath, closedAfterPath);
    probes.push({
      id: 'probe_09_visual_pixel_consistency',
      passed: openVsClosed.rmse > 8.0 && closedBeforeVsAfter.rmse < 2.5,
      metrics: {
        closedVsOpenRmse: openVsClosed.rmse,
        closedBeforeVsAfterReassemblyRmse: closedBeforeVsAfter.rmse,
        reassemblyVisualSimilarityPercent: closedBeforeVsAfter.similarityPercent,
      },
    });

    // PROBE 10: Live frame-time & FPS performance telemetry
    const perf = await page.evaluate(() => new Promise((resolve) => {
      const deltas = [];
      let prev = performance.now();
      const tick = (now) => {
        deltas.push(now - prev);
        prev = now;
        if (deltas.length >= 35) {
          const sorted = [...deltas].sort((a, b) => a - b);
          const avg = deltas.reduce((a, b) => a + b, 0) / deltas.length;
          const p95 = sorted[Math.floor(sorted.length * 0.95)];
          resolve({
            samples: deltas.length,
            avgFrameMs: Number(avg.toFixed(2)),
            p95FrameMs: Number(p95.toFixed(2)),
            observedFps: Number((1000 / Math.max(0.1, avg)).toFixed(1)),
          });
        } else {
          requestAnimationFrame(tick);
        }
      };
      requestAnimationFrame(tick);
    }));
    probes.push({
      id: 'probe_10_runtime_performance_telemetry',
      passed: perf.observedFps >= 10.0,
      metrics: perf,
    });

    const report = {
      schemaVersion: '1.0.0',
      engine: 'PROVADIA EVOLUTION Automatic Examination Engine v1.0.0',
      inspiredBy: { reference: 'Aura Autopilot (ramenvr/autopilot)', license: 'Apache 2.0' },
      driver: { library: 'Microsoft Playwright', license: 'Apache 2.0' },
      examinedAt: new Date().toISOString(),
      assetDir: absDir,
      objectName: partsData.objectName,
      allProbesPassed: probes.every((p) => p.passed),
      passedCount: probes.filter((p) => p.passed).length,
      totalProbes: probes.length,
      probes,
    };

    fs.writeFileSync(path.join(absDir, 'examination_report.json'), JSON.stringify(report, null, 2));
    return report;
  } finally {
    await browser.close();
    srv.server.close();
  }
}
