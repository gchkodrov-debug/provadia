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
  const candidates = [
    path.join(WORKSPACE_ROOT, '.toolchain', 'node_modules', 'playwright'),
    'playwright',
  ];
  for (const c of candidates) {
    try {
      return req(c);
    } catch {}
  }
  throw new Error('Playwright not found in workspace .toolchain or node_modules');
}

function startStaticLoopbackServer(dir) {
  const mime = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.mjs': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.glb': 'model/gltf-binary',
    '.wav': 'audio/wav',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.css': 'text/css; charset=utf-8',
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
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, url: `http://127.0.0.1:${addr.port}/` });
    });
  });
}

/**
 * Automated Playwright Runtime Examination for Rigged 3D Characters & Animations:
 *  - Probe 1: Offline boot (`0` external requests, `0` console/page errors)
 *  - Probe 2: Live glTF 2.0 `THREE.SkinnedMesh` + `22` skeletal bones + `5` embedded clips
 *  - Probe 3: Skeletal locomotion animation (`Walk_Cycle`) & gesture clip switching
 *  - Probe 4: Facial lip-sync jaw articulation (`Facial_Speech_Visemes` jaw pitch > 0.05 rad)
 *  - Probe 5: Reversible AI-Surfer armor separation (`breastplateZ` delta >= 0.45 m) & exact `0.000000 m` return-to-rest
 *  - Probe 6: Captures 4 high-resolution visual proof renders for founder/human visual inspection
 */
export async function examineRiggedCharacter(assetDir) {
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
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    const tBoot0 = Date.now();
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.__EVOLUTION_CHAR_API__?.isReady() === true, { timeout: 15000 });
    const bootMs = Date.now() - tBoot0;

    // 1. Hero closed render
    await page.evaluate(() => {
      window.__EVOLUTION_CHAR_API__.setAiSurferProgress(0);
      window.__EVOLUTION_CHAR_API__.setSkeletonVisible(false);
      window.__EVOLUTION_CHAR_API__.playClipAtTime('Idle_Breathing', 0.5);
      window.__EVOLUTION_CHAR_API__.setCamera(0.45, 1.38, 3.05, 0.0, 1.05, 0.0);
    });
    const baseStats = await page.evaluate(() => window.__EVOLUTION_CHAR_API__.getStats());
    const p1Img = path.join(rendersDir, '01_hero_closed.png');
    await page.screenshot({ path: p1Img });

    // 2. Skeleton X-Ray Rig + Walk Cycle render
    const walkStats = await page.evaluate(() => {
      window.__EVOLUTION_CHAR_API__.setSkeletonVisible(true);
      window.__EVOLUTION_CHAR_API__.setCamera(1.55, 1.28, 2.55, 0.0, 1.02, 0.0);
      return window.__EVOLUTION_CHAR_API__.playClipAtTime('Walk_Cycle', 0.4);
    });
    const p2Img = path.join(rendersDir, '02_skeleton_rig_xray.png');
    await page.screenshot({ path: p2Img });

    // 3. Facial Speech Viseme close-up (find peak jaw opening time from manifest)
    const manifest = JSON.parse(fs.readFileSync(path.join(absDir, 'rig_manifest.json'), 'utf8'));
    const peakCue = (manifest.solnikSpeech?.visemes || []).reduce(
      (best, c) => (c.jawOpen > best.jawOpen ? c : best),
      { start: 0.4, jawOpen: 0 }
    );
    const speechStats = await page.evaluate((tPeak) => {
      window.__EVOLUTION_CHAR_API__.setSkeletonVisible(false);
      window.__EVOLUTION_CHAR_API__.setCamera(0.18, 1.66, 0.82, 0.0, 1.63, 0.04);
      return window.__EVOLUTION_CHAR_API__.playClipAtTime('Facial_Speech_Visemes', tPeak);
    }, peakCue.start);
    const p3Img = path.join(rendersDir, '03_solnik_talking_closeup.png');
    await page.screenshot({ path: p3Img });

    // 4. AI-Surfer Full Separation & Reveal render + Return-to-Rest verification
    const sepStats = await page.evaluate(() => {
      window.__EVOLUTION_CHAR_API__.playClipAtTime('Solnik_Gesture_Explain', 0.8);
      window.__EVOLUTION_CHAR_API__.setCamera(1.15, 1.42, 3.15, 0.0, 1.18, 0.0);
      return window.__EVOLUTION_CHAR_API__.setAiSurferProgress(1.0);
    });
    const p4Img = path.join(rendersDir, '04_ai_surfer_separated.png');
    await page.screenshot({ path: p4Img });

    const returnStats = await page.evaluate(() => window.__EVOLUTION_CHAR_API__.setAiSurferProgress(0.0));
    const sepDeltaZ = Number(Math.abs((sepStats.breastplateZ ?? 0) - (baseStats.breastplateZ ?? 0)).toFixed(6));
    const returnErrorZ = Number(Math.abs((returnStats.breastplateZ ?? 0) - (baseStats.breastplateZ ?? 0)).toFixed(6));

    const probes = [
      {
        id: 'probe_01_offline_boot',
        passed: externalRequests.length === 0 && consoleErrors.length === 0 && pageErrors.length === 0,
        metrics: { bootMs, externalRequests: externalRequests.length, consoleErrors: consoleErrors.length, pageErrors: pageErrors.length },
      },
      {
        id: 'probe_02_skinned_mesh_and_skeleton',
        passed: baseStats.skinnedMeshCount >= 1 && baseStats.boneCount === 22 && baseStats.clipNames.length === 5,
        metrics: {
          skinnedMeshCount: baseStats.skinnedMeshCount,
          boneCount: baseStats.boneCount,
          clipCount: baseStats.clipNames.length,
          clipNames: baseStats.clipNames,
          separableArmorCount: baseStats.separableArmorCount,
        },
      },
      {
        id: 'probe_03_skeletal_walk_and_xray',
        passed: walkStats.activeClipName === 'Walk_Cycle' && walkStats.skeletonVisible === true,
        metrics: { activeClipName: walkStats.activeClipName, skeletonVisible: walkStats.skeletonVisible },
      },
      {
        id: 'probe_04_facial_speech_jaw_viseme',
        passed: speechStats.activeClipName === 'Facial_Speech_Visemes' && (speechStats.jawPitchRad ?? 0) > 0.05,
        metrics: { peakCueTimeSec: peakCue.start, peakCueValue: peakCue.value, jawPitchRad: speechStats.jawPitchRad },
      },
      {
        id: 'probe_05_ai_surfer_reversible_separation',
        passed: sepDeltaZ >= 0.45 && returnErrorZ < 1e-6,
        metrics: {
          restBreastplateZ: baseStats.breastplateZ,
          separatedBreastplateZ: sepStats.breastplateZ,
          separationDeltaMeters: sepDeltaZ,
          returnToRestErrorMeters: returnErrorZ,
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
      renders: [p1Img, p2Img, p3Img, p4Img].map((p) => ({
        file: path.basename(p),
        path: p,
        bytes: fs.statSync(p).size,
        sha256: crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex'),
      })),
    };

    const repPath = path.join(absDir, 'character_examination_report.json');
    fs.writeFileSync(repPath, JSON.stringify(report, null, 2), 'utf8');
    return report;
  } finally {
    await browser.close();
    server.close();
  }
}
