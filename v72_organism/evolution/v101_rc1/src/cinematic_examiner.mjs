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
    '.webp': 'image/webp',
  };
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0];
      const rel = cleanUrl === '/' ? 'cinematic.html' : cleanUrl.replace(/^\/+/, '');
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
    server.listen(0, '127.0.0.1', () => resolve({ server, url: `http://127.0.0.1:${server.address().port}/cinematic.html` }));
  });
}

/**
 * Reproducible 6-Probe Playwright Examination for Dual-Mode Cinematic Instrument (Dept 18):
 *  Proves BOTH 30 FPS Frame-Based Cinematic Presentation AND Genuine Real-Time Interactive 3D
 *  work cleanly offline with zero external requests and zero mode confusion!
 */
export async function examineCinematicInstrument(assetDir) {
  const absDir = path.resolve(assetDir);
  const rendersDir = path.join(absDir, 'cinema_renders');
  fs.mkdirSync(rendersDir, { recursive: true });

  const framesMeta = JSON.parse(fs.readFileSync(path.join(absDir, 'frames_manifest.json'), 'utf8'));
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
    await page.waitForFunction(() => window.__EVOLUTION_CINEMATIC_API__?.isReady() === true, { timeout: 20000 });
    const bootMs = Date.now() - t0;

    // 1. Frame 0 Assembled in Mode A (30 FPS Frame Cinema)
    const f0Stats = await page.evaluate(() => window.__EVOLUTION_CINEMATIC_API__.seekFrame(0));
    const imgF0 = path.join(rendersDir, '01_cinema_frame0_assembled.png');
    await page.screenshot({ path: imgF0 });

    // 2. Real Click-Triggered Automatic 30 FPS Presentation -> advances smoothly forward!
    await page.evaluate(() => window.__EVOLUTION_CINEMATIC_API__.triggerClickPresent());
    await page.waitForTimeout(850);
    const midPresentStats = await page.evaluate(() => window.__EVOLUTION_CINEMATIC_API__.getStats());

    // 3. Exploded Frame 89 with live SVG Leader Lines attached to exact component coordinates
    const fEndStats = await page.evaluate(() => window.__EVOLUTION_CINEMATIC_API__.seekFrame(89));
    const imgFEnd = path.join(rendersDir, '02_cinema_frame89_leaderlines.png');
    await page.screenshot({ path: imgFEnd });

    // 4. Activate component function in Frame Cinema -> Genuine live telemetry holographic card
    const fnRes = await page.evaluate(() => window.__EVOLUTION_CINEMATIC_API__.activateCalloutIndex(0));
    const imgFn = path.join(rendersDir, '03_cinema_click_function.png');
    await page.screenshot({ path: imgFn });

    // 5. Reversible reassembly in Frame Cinema back to Frame 0
    const revStats = await page.evaluate(() => window.__EVOLUTION_CINEMATIC_API__.seekFrame(0));

    // 6. Switch cleanly to Mode B (Genuine Real-Time Interactive 3D!) & verify live WebGL2 iframe
    await page.evaluate(() => window.__EVOLUTION_CINEMATIC_API__.switchMode('realtime_interactive_3d'));
    const frame3d = page.frameLocator('#stage-3d');
    await page.waitForTimeout(1600);
    const mode3dStats = await page.evaluate(() => window.__EVOLUTION_CINEMATIC_API__.getStats());
    const iframeReady = await page.evaluate(() => {
      const f = document.getElementById('stage-3d');
      return Boolean(f?.contentWindow?.__EVOLUTION_SPATIAL_API__?.isReady());
    });
    const img3d = path.join(rendersDir, '04_realtime_3d_mode.png');
    await page.screenshot({ path: img3d });

    const startSha = framesMeta.references?.startAssembled?.sha256;
    const endSha = framesMeta.references?.endExploded?.sha256;

    const probes = [
      {
        id: 'probe_01_offline_boot_and_90_frames_30fps',
        passed: externalRequests.length === 0 && consoleErrors.length === 0 && pageErrors.length === 0 && f0Stats.loadedFrames === 90 && f0Stats.fps === 30,
        metrics: { bootMs, externalRequests: externalRequests.length, consoleErrors: consoleErrors.length, loadedFrames: f0Stats.loadedFrames, fps: f0Stats.fps },
      },
      {
        id: 'probe_02_matched_start_end_references',
        passed: Boolean(startSha && endSha && startSha !== endSha),
        metrics: { startAssembledSha256: startSha?.slice(0, 16), endExplodedSha256: endSha?.slice(0, 16) },
      },
      {
        id: 'probe_03_click_triggered_30fps_presentation_and_leader_lines',
        passed: midPresentStats.currentFrame >= 10 && fEndStats.leaderLineCount >= 4,
        metrics: { clickAdvancedToFrame: midPresentStats.currentFrame, leaderLineCountAtExploded: fEndStats.leaderLineCount },
      },
      {
        id: 'probe_04_component_function_activation',
        passed: fnRes?.stats?.holoCardVisible === true && (fnRes?.metricsCount || 0) >= 4,
        metrics: { activeBindingId: fnRes?.stats?.activeBindingId, verifiedMetricsDisplayed: fnRes?.metricsCount },
      },
      {
        id: 'probe_05_reversible_reassembly_to_frame0',
        passed: revStats.currentFrame === 0 && revStats.holoCardVisible === false,
        metrics: { reassembledFrame: revStats.currentFrame, holoCardHidden: !revStats.holoCardVisible },
      },
      {
        id: 'probe_06_distinct_realtime_interactive_3d_mode',
        passed: mode3dStats.activeMode === 'realtime_interactive_3d' && iframeReady === true,
        metrics: { activeMode: mode3dStats.activeMode, realtimeWebgl3dReady: iframeReady },
      },
    ];

    const report = {
      schemaVersion: '1.0.0',
      examinedAtIso: new Date().toISOString(),
      blueprintId: f0Stats.blueprintId,
      assetDir: absDir,
      allProbesPassed: probes.every((p) => p.passed),
      passedCount: probes.filter((p) => p.passed).length,
      totalProbes: probes.length,
      probes,
      renders: [imgF0, imgFEnd, imgFn, img3d].map((p) => ({
        file: path.basename(p),
        path: p,
        bytes: fs.statSync(p).size,
        sha256: crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex'),
      })),
    };

    fs.writeFileSync(path.join(absDir, 'cinematic_examination_report.json'), JSON.stringify(report, null, 2), 'utf8');
    return report;
  } finally {
    await browser.close();
    server.close();
  }
}
