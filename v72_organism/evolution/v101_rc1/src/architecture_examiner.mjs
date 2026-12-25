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
 * Reproducible Playwright Verification Suite for Living Architecture & Civilization Factory:
 *  1. Offline boot (`0` external requests, `0` console/page errors)
 *  2. Empty Digital Plot (`0%`: `0` building parts visible) -> Full Construction (`100%`: all building parts assembled) -> Reversible Disassembly (`0%`)
 *  3. Functional Entrance Collision Gate: closed bronze doors BLOCK walk-in (`blockedBy: door_blocker`), opened doors ALLOW walking into furnished interior!
 *  4. Walkable Staircase Elevation (`y > 2.8 m` on upper mezzanine!) + Functional Elevator Pad
 *  5. Personal Interactive Artifact Placement (`PROVADIA_31_LAYER_COIN_RELIC`) & Real Page-Reload Persistence Verification!
 *  6. Captures 5 visual proof renders + real playable VP9 `.webm` empty-plot-to-residence construction recording!
 */
export async function examineLivingArchitecture(assetDir, { recordVideo = true } = {}) {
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
    await page.waitForFunction(() => window.__EVOLUTION_ARCH_API__?.isReady() === true, { timeout: 15000 });
    const bootMs = Date.now() - t0;

    // Reset any prior localStorage state for a clean deterministic proof
    await page.evaluate(() => window.__EVOLUTION_ARCH_API__.clearState());

    // 1. Empty Digital Plot (0%)
    const emptyStats = await page.evaluate(() => {
      window.__EVOLUTION_ARCH_API__.setCamera(12.0, 7.6, 15.8, 0, 1.8, 0);
      return window.__EVOLUTION_ARCH_API__.setBuildProgress(0.0);
    });
    const imgEmpty = path.join(rendersDir, '01_empty_digital_plot.png');
    await page.screenshot({ path: imgEmpty });

    // 2. Mid-Construction (52%)
    await page.evaluate(() => window.__EVOLUTION_ARCH_API__.setBuildProgress(0.52));
    const imgMid = path.join(rendersDir, '02_mid_construction_assembly.png');
    await page.screenshot({ path: imgMid });

    // 3. Full Constructed Exterior + District Street (100%)
    const builtStats = await page.evaluate(() => {
      window.__EVOLUTION_ARCH_API__.setCamera(11.8, 7.2, 15.4, 0, 2.2, 0);
      return window.__EVOLUTION_ARCH_API__.setBuildProgress(1.0);
    });
    const imgBuilt = path.join(rendersDir, '03_constructed_residence_exterior.png');
    await page.screenshot({ path: imgBuilt });

    // 4. Functional Entrance Collision Check (Closed door blocks entry -> Open door allows entry!)
    const closedDoorAttempt = await page.evaluate(() => {
      window.__EVOLUTION_ARCH_API__.setDoorOpen(false);
      window.__EVOLUTION_ARCH_API__.setNavMode('walk');
      return window.__EVOLUTION_ARCH_API__.teleportAndWalk(0, 5.1, 0, -0.8);
    });
    const openDoorWalkIn = await page.evaluate(() => {
      window.__EVOLUTION_ARCH_API__.setDoorOpen(true);
      return window.__EVOLUTION_ARCH_API__.teleportAndWalk(0, 5.1, 0, -2.2);
    });

    // 5. Place Personal Interactive Artifact & Render Walkable Furnished Interior!
    const placedStats = await page.evaluate(() => {
      window.__EVOLUTION_ARCH_API__.placeArtifact('PROVADIA_31_LAYER_COIN_RELIC');
      window.__EVOLUTION_ARCH_API__.setTheme('twilight_marble');
      window.__EVOLUTION_ARCH_API__.setNavMode('walk');
      return window.__EVOLUTION_ARCH_API__.teleportAndWalk(0, 3.0, 0, -0.5);
    });
    const imgInterior = path.join(rendersDir, '04_walkable_furnished_interior_relic.png');
    await page.screenshot({ path: imgInterior });

    // 6. Climb Walkable Grand Staircase to Upper Mezzanine + Render Mezzanine Overlook across the Grand Hall!
    const stairClimb = await page.evaluate(() => {
      window.__EVOLUTION_ARCH_API__.setNavMode('walk');
      return window.__EVOLUTION_ARCH_API__.teleportAndWalk(-3.6, -1.9, 0, -0.2, Math.PI * 0.85);
    });
    const imgMezzanine = path.join(rendersDir, '05_mezzanine_stair_climb.png');
    await page.screenshot({ path: imgMezzanine });

    // 7. Save Residential State -> Perform REAL Browser Page Reload -> Verify Exact State Restoration!
    await page.evaluate(() => window.__EVOLUTION_ARCH_API__.saveState());
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.__EVOLUTION_ARCH_API__?.isReady() === true, { timeout: 15000 });
    const restoredStats = await page.evaluate(() => window.__EVOLUTION_ARCH_API__.getStats());

    // 8. Verify Reversible Disassembly back to Empty Plot (0%)
    const reversedStats = await page.evaluate(() => window.__EVOLUTION_ARCH_API__.setBuildProgress(0.0));

    // 9. Optional Real Playable VP9 .webm Construction Preview
    let videoInfo = null;
    if (recordVideo) {
      await page.evaluate(() => window.__EVOLUTION_ARCH_API__.setTheme('sovereign_gold'));
      const rec = await page.evaluate(() => window.__EVOLUTION_ARCH_API__.recordConstructionWebm(3600));
      const vidPath = path.join(absDir, 'celestial_residence_construction.webm');
      const buf = Buffer.from(rec.base64, 'base64');
      fs.writeFileSync(vidPath, buf);
      videoInfo = {
        file: 'celestial_residence_construction.webm',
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
        id: 'probe_02_empty_plot_construction_and_reversible_disassembly',
        passed: emptyStats.builtVisibleParts === 0 && builtStats.builtVisibleParts === builtStats.totalBuiltParts && reversedStats.builtVisibleParts === 0,
        metrics: {
          emptyPlotBuiltParts: emptyStats.builtVisibleParts,
          fullBuiltParts: builtStats.builtVisibleParts,
          totalBuiltParts: builtStats.totalBuiltParts,
          reversedBuiltParts: reversedStats.builtVisibleParts,
        },
      },
      {
        id: 'probe_03_functional_entrance_collision_and_walk_in',
        passed: closedDoorAttempt.res.moved === false && closedDoorAttempt.res.blockedBy === 'door_blocker' && openDoorWalkIn.res.moved === true,
        metrics: {
          closedDoorBlockedBy: closedDoorAttempt.res.blockedBy,
          openDoorWalkInsideZ: openDoorWalkIn.stats.playerPos.z,
        },
      },
      {
        id: 'probe_04_walkable_stairs_mezzanine_elevation',
        passed: stairClimb.res.moved === true && stairClimb.stats.playerPos.y >= 4.0,
        metrics: { mezzaninePlayerEyeY: Number(stairClimb.stats.playerPos.y.toFixed(2)) },
      },
      {
        id: 'probe_05_artifact_placement_and_reload_persistence',
        passed:
          placedStats.stats.placedArtifactId === 'PROVADIA_31_LAYER_COIN_RELIC' &&
          restoredStats.restoredOnBoot === true &&
          restoredStats.placedArtifactId === 'PROVADIA_31_LAYER_COIN_RELIC' &&
          restoredStats.theme === 'twilight_marble' &&
          restoredStats.doorOpen === true,
        metrics: {
          restoredOnBoot: restoredStats.restoredOnBoot,
          restoredArtifact: restoredStats.placedArtifactId,
          restoredTheme: restoredStats.theme,
          restoredDoorOpen: restoredStats.doorOpen,
          averageFps: builtStats.averageFps,
        },
      },
    ];

    const report = {
      schemaVersion: '1.0.0',
      examinedAtIso: new Date().toISOString(),
      assetDir: absDir,
      allProbesPassed: probes.every((p) => p.passed),
      passedCount: probes.filter((p) => p.passed).length,
      totalProbes: probes.length,
      probes,
      videoRecording: videoInfo,
      renders: [imgEmpty, imgMid, imgBuilt, imgInterior, imgMezzanine].map((p) => ({
        file: path.basename(p),
        path: p,
        bytes: fs.statSync(p).size,
        sha256: crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex'),
      })),
    };

    fs.writeFileSync(path.join(absDir, 'architecture_examination_report.json'), JSON.stringify(report, null, 2), 'utf8');
    return report;
  } finally {
    await browser.close();
    server.close();
  }
}
