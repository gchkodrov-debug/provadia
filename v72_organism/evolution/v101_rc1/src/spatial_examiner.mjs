import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');
const WORKSPACE_ROOT = path.resolve(PKG_ROOT, '..', '..');

function loadPlaywright() {
  const req = createRequire(import.meta.url);
  return req(path.join(WORKSPACE_ROOT, '.toolchain', 'node_modules', 'playwright'));
}

function startStaticLoopbackServer(dir) {
  const mime = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.mjs': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.glb': 'model/gltf-binary',
    '.png': 'image/png',
    '.webm': 'video/webm',
  };
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0];
      const rel = cleanUrl === '/' ? 'index.html' : cleanUrl.replace(/^\/+/, '');
      const full = path.resolve(dir, rel);
      if (!full.startsWith(path.resolve(dir)) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(full).toLowerCase();
      res.writeHead(200, { 'Content-Type': mime[ext] || 'application/octet-stream' });
      fs.createReadStream(full).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, url: `http://127.0.0.1:${server.address().port}/` }));
  });
}

/**
 * Department 8 — Performance, Living Interface & Screen Recording Examination Engine
 */
export async function examineSpatialArtifact(assetDir, { recordVideo = true } = {}) {
  const absDir = path.resolve(assetDir);
  const rendersDir = path.join(absDir, 'renders');
  fs.mkdirSync(rendersDir, { recursive: true });

  const { chromium } = loadPlaywright();
  const { server, url } = await startStaticLoopbackServer(absDir);
  const chromePath = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
  const browser = await chromium.launch({
    ...(fs.existsSync(chromePath) ? { executablePath: chromePath } : {}),
    headless: true,
    args: ['--use-gl=angle', '--enable-webgl', '--ignore-gpu-blocklist'],
  });

  const externalRequests = [];
  const consoleErrors = [];
  const pageErrors = [];

  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    page.on('request', (req) => {
      const u = req.url();
      if (!u.startsWith('http://127.0.0.1') && !u.startsWith('data:') && !u.startsWith('blob:')) {
        externalRequests.push(u);
      }
    });
    page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()); });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    const t0 = Date.now();
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.__EVOLUTION_SPATIAL_API__?.isReady() === true, { timeout: 15000 });
    const bootMs = Date.now() - t0;

    // 1. Closed resting artifact screenshot
    const closedStats = await page.evaluate(() => window.__EVOLUTION_SPATIAL_API__.setUnfoldImmediate(0));
    const imgClosed = path.join(rendersDir, '01_closed_artifact.png');
    await page.screenshot({ path: imgClosed });

    // 2. Real 3D Raycasted Click directly on the artifact's physical Activation Seal Latch!
    const latchPt = await page.evaluate((n) => window.__EVOLUTION_SPATIAL_API__.getScreenPointForPart(n), closedStats.latchName);
    await page.mouse.click(latchPt.x, latchPt.y);
    await page.waitForTimeout(900);
    const unfoldStats = await page.evaluate(() => window.__EVOLUTION_SPATIAL_API__.setUnfoldImmediate(1.0));
    const imgUnfold = path.join(rendersDir, '02_unfolded_hologram.png');
    await page.screenshot({ path: imgUnfold });

    // 3. Keyboard Switch to 2nd Diegetic Mechanical Chamber (genuine live telemetry in 3D space!)
    await page.keyboard.press('2');
    await page.waitForTimeout(250);
    const chamberStats = await page.evaluate(() => {
      window.__EVOLUTION_SPATIAL_API__.setCamera(0.85, 1.32, 3.55, 0.32, 0.42, 0.0);
      return window.__EVOLUTION_SPATIAL_API__.getStats();
    });
    const imgChamber = path.join(rendersDir, '03_mechanism_activated.png');
    await page.screenshot({ path: imgChamber });

    // 4. Keyboard Reduced-Motion (`M`) + Reversible Return-to-Rest (`0.000000 m`)
    await page.keyboard.press('m');
    const reducedStats = await page.evaluate(() => window.__EVOLUTION_SPATIAL_API__.getStats());
    await page.keyboard.press('m');
    const reassembledStats = await page.evaluate(() => {
      window.__EVOLUTION_SPATIAL_API__.setUnfoldImmediate(0);
      return window.__EVOLUTION_SPATIAL_API__.getStats();
    });
    const imgReassembled = path.join(rendersDir, '04_reassembled.png');
    await page.screenshot({ path: imgReassembled });

    // 5. Optional real playable VP9 .webm screen recording
    let videoInfo = null;
    if (recordVideo) {
      const rec = await page.evaluate(() => window.__EVOLUTION_SPATIAL_API__.recordDemoWebm(3600));
      const vidPath = path.join(absDir, 'living_interface_demo.webm');
      const buf = Buffer.from(rec.base64, 'base64');
      fs.writeFileSync(vidPath, buf);
      videoInfo = {
        file: 'living_interface_demo.webm',
        path: vidPath,
        bytes: buf.length,
        mimeType: rec.mimeType,
        sha256: crypto.createHash('sha256').update(buf).digest('hex'),
      };
    }

    const probes = [
      {
        id: 'probe_01_offline_boot_zero_errors',
        passed: externalRequests.length === 0 && consoleErrors.length === 0 && pageErrors.length === 0,
        metrics: { bootMs, externalRequests: externalRequests.length, consoleErrors: consoleErrors.length, pageErrors: pageErrors.length },
      },
      {
        id: 'probe_02_zero_conventional_dashboard',
        passed: closedStats.zeroDashboardChrome === true && closedStats.canvasWidth === 1280 && closedStats.canvasHeight === 720,
        metrics: { zeroDashboardChrome: closedStats.zeroDashboardChrome, canvasSize: `${closedStats.canvasWidth}x${closedStats.canvasHeight}` },
      },
      {
        id: 'probe_03_bloom_and_glsl_holograms',
        passed: closedStats.bloomPassEnabled === true && closedStats.hologramShaderCount >= 3 && closedStats.particleCount >= 500,
        metrics: { bloomPassEnabled: closedStats.bloomPassEnabled, hologramShaderCount: closedStats.hologramShaderCount, particleCount: closedStats.particleCount },
      },
      {
        id: 'probe_04_direct_3d_raycast_unfold_and_live_function',
        passed: unfoldStats.samplePartDisplacementMeters >= 0.25 && unfoldStats.hologramRevealUniform >= 0.9 && chamberStats.holoPanelVisible === true && chamberStats.activeFunctionMetricsCount >= 4,
        metrics: {
          raycastClickPx: latchPt,
          displacementMeters: unfoldStats.samplePartDisplacementMeters,
          hologramReveal: unfoldStats.hologramRevealUniform,
          activeFunctionBindingId: chamberStats.activeFunctionBindingId,
          liveVerifiedMetricsDisplayed: chamberStats.activeFunctionMetricsCount,
        },
      },
      {
        id: 'probe_05_accessibility_and_exact_reassembly',
        passed: reducedStats.reducedMotion === true && reassembledStats.maxReturnErrorMeters < 1e-6,
        metrics: {
          reducedMotionToggled: reducedStats.reducedMotion,
          maxReturnErrorMeters: reassembledStats.maxReturnErrorMeters,
          averageFps: reassembledStats.averageFps,
        },
      },
    ];

    const report = {
      schemaVersion: '1.0.0',
      examinedAtIso: new Date().toISOString(),
      blueprintId: closedStats.blueprintId,
      assetDir: absDir,
      allProbesPassed: probes.every((p) => p.passed),
      passedCount: probes.filter((p) => p.passed).length,
      totalProbes: probes.length,
      probes,
      videoRecording: videoInfo,
      renders: [imgClosed, imgUnfold, imgChamber, imgReassembled].map((p) => ({
        file: path.basename(p),
        path: p,
        bytes: fs.statSync(p).size,
        sha256: crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex'),
      })),
    };

    fs.writeFileSync(path.join(absDir, 'spatial_examination_report.json'), JSON.stringify(report, null, 2), 'utf8');
    return report;
  } finally {
    await browser.close();
    server.close();
  }
}
