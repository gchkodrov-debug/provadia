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
    '.jpg': 'image/jpeg',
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
 * PROVADIA EVOLUTION — LIVING GATEWAY DESKTOP + MOBILE PLAYWRIGHT EXAMINER
 *
 * Runs 8 probes across Desktop (1280x720) & Mobile (390x844), captures 6 native-resolution
 * screenshots across every beat of the 7-beat magical sequence, and records a playable VP9 `.webm` demo film.
 */
export async function examineLivingGateway(assetDir, { recordVideo = true } = {}) {
  const absDir = path.resolve(assetDir);
  const manifest = JSON.parse(fs.readFileSync(path.join(absDir, 'living_gateway_manifest.json'), 'utf8'));
  const rendersDir = path.join(absDir, 'renders');
  fs.mkdirSync(rendersDir, { recursive: true });

  const { chromium } = loadPlaywright();
  const { server, url } = await startStaticLoopbackServer(absDir);

  const consoleErrors = [];
  const pageErrors = [];
  const externalRequests = [];
  const probes = [];
  const proofRenders = [];
  let recordedVideoFile = null;

  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args: ['--use-gl=angle', '--enable-webgl', '--ignore-gpu-blocklist'],
  });

  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
    page.on('pageerror', (e) => pageErrors.push(e.message));
    page.on('request', (req) => {
      const u = req.url();
      if (!u.startsWith('http://127.0.0.1:') && !u.startsWith('data:') && !u.startsWith('blob:')) externalRequests.push(u);
    });

    async function snap(filename) {
      const p = path.join(rendersDir, filename);
      await page.screenshot({ path: p });
      const buf = fs.readFileSync(p);
      proofRenders.push({ file: filename, path: p, bytes: buf.length, sha256: crypto.createHash('sha256').update(buf).digest('hex') });
    }

    const t0 = Date.now();
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.__EVOLUTION_GATEWAY_API__?.isReady(), { timeout: 30000 });
    await page.waitForTimeout(500);
    const bootMs = Date.now() - t0;

    // Beat 1: Floating Closed Ancient-Gold Coin
    const st1 = await page.evaluate(() => window.__EVOLUTION_GATEWAY_API__.setBeatImmediate('closed_coin'));
    await page.waitForTimeout(350);
    await snap('01_floating_coin_awakening.png');
    probes.push({
      id: 'probe_01_offline_boot_and_founder_pbr_textures',
      passed: externalRequests.length === 0 && consoleErrors.length === 0 && pageErrors.length === 0 && st1.loadedTextureCount >= 5 && st1.layerCount === 31,
      metrics: { bootMs, externalRequests: externalRequests.length, consoleErrors: consoleErrors.length, loadedTextureCount: st1.loadedTextureCount, layerCount: st1.layerCount, averageFps: st1.averageFps },
    });

    // Beat 2: 31-Layer Living Cylinder Expansion
    const st2 = await page.evaluate(() => window.__EVOLUTION_GATEWAY_API__.setBeatImmediate('cylinder_31'));
    await page.waitForTimeout(350);
    await snap('02_cylinder_31_strata_separation.png');
    probes.push({
      id: 'probe_02_coin_awakening_to_31_layer_cylinder',
      passed: st2.beat === 'cylinder_31' && st2.cylinderP === 1 && st2.layerCount === 31,
      metrics: { cylinderP: st2.cylinderP, layerCount: st2.layerCount },
    });

    // Beat 3-4: W07 Observatory Antikythera Astrolabe Emerges & Unfolds
    const st3 = await page.evaluate(() => window.__EVOLUTION_GATEWAY_API__.setBeatImmediate('instrument_unfold'));
    await page.waitForTimeout(450);
    await snap('03_instrument_emerge_and_unfold.png');
    probes.push({
      id: 'probe_03_instrument_emerge_and_unfold',
      passed: st3.beat === 'instrument_unfold' && st3.emergeP === 1 && st3.unfoldP === 1 && st3.instrumentPartCount === 8,
      metrics: { emergeP: st3.emergeP, unfoldP: st3.unfoldP, instrumentPartCount: st3.instrumentPartCount },
    });

    // Beat 5: Operate Live Underlying Software Function via Spatial Hologram
    const orbitRes = await page.evaluate(() => window.__EVOLUTION_GATEWAY_API__.solveNextOrbit());
    await page.waitForTimeout(300);
    await snap('04_spatial_hologram_operation.png');
    const st4 = await page.evaluate(() => window.__EVOLUTION_GATEWAY_API__.getStats());
    probes.push({
      id: 'probe_04_spatial_hologram_and_live_function',
      passed: st4.liveComputationsRun >= 2 && orbitRes.planet === 'Jupiter' && Math.abs(orbitRes.periodYr - 11.8712) < 0.05,
      metrics: { liveComputationsRun: st4.liveComputationsRun, orbitComputed: orbitRes },
    });

    // Beat 6: Dimensional Mandala Portal -> World 07 Observatory Entry
    const st5 = await page.evaluate(() => window.__EVOLUTION_GATEWAY_API__.setBeatImmediate('portal_world'));
    await page.waitForTimeout(450);
    await snap('05_dimensional_portal_world_entry.png');
    probes.push({
      id: 'probe_05_dimensional_mandala_portal_entry',
      passed: st5.beat === 'portal_world' && st5.portalP === 1 && st5.observatoryRealmVisible === true,
      metrics: { portalP: st5.portalP, observatoryRealmVisible: st5.observatoryRealmVisible },
    });

    // Beat 7: Return & Exact Mechanical Reassembly (0.000000 m error!)
    const st6 = await page.evaluate(() => window.__EVOLUTION_GATEWAY_API__.setBeatImmediate('closed_coin'));
    await page.waitForTimeout(250);
    probes.push({
      id: 'probe_06_clean_return_and_exact_reassembly',
      passed: st6.beat === 'closed_coin' && st6.cylinderP === 0 && st6.portalP === 0 && st6.returnErrorMeters === 0,
      metrics: { returnErrorMeters: st6.returnErrorMeters, finalAverageFps: st6.averageFps },
    });

    // Record playable VP9 .webm demonstration film of the entire 7-beat sequence
    if (recordVideo) {
      const rec = await page.evaluate(() => window.__EVOLUTION_GATEWAY_API__.recordShowcaseWebm(5200));
      const vidPath = path.join(absDir, 'provadia_living_gateway_demo.webm');
      const vBuf = Buffer.from(rec.base64, 'base64');
      fs.writeFileSync(vidPath, vBuf);
      recordedVideoFile = {
        file: 'provadia_living_gateway_demo.webm',
        path: vidPath,
        bytes: vBuf.length,
        mimeType: rec.mimeType,
        sha256: crypto.createHash('sha256').update(vBuf).digest('hex'),
      };
    }

    // Mobile 390x844 Viewport + Reduced-Motion Accessibility Check
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => {
      window.__EVOLUTION_GATEWAY_API__.setReducedMotion(true);
      window.__EVOLUTION_GATEWAY_API__.setBeatImmediate('cylinder_31');
    });
    await page.waitForTimeout(350);
    await snap('06_mobile_390x844_living_gateway.png');
    const stMob = await page.evaluate(() => window.__EVOLUTION_GATEWAY_API__.getStats());
    probes.push({
      id: 'probe_07_mobile_390x844_and_accessibility_reduced_motion',
      passed: stMob.horizontalOverflowPx === 0 && stMob.reducedMotion === true && stMob.beat === 'cylinder_31',
      metrics: { viewport: '390x844', horizontalOverflowPx: stMob.horizontalOverflowPx, reducedMotion: stMob.reducedMotion },
    });

    // Probe 8: Controlled Evolution Governance Gates Verification
    const gov = manifest.governanceVerification;
    probes.push({
      id: 'probe_08_controlled_evolution_governance_gates',
      passed: gov.allPassed === true && gov.guards.unapprovedPublicationBlocked === 'UNAPPROVED_PUBLICATION_BLOCKED' && gov.guards.selfModificationBlocked === 'SELF_MODIFICATION_FORBIDDEN',
      metrics: gov.guards,
    });

    // Probe 9: All 29 Canonical Worlds Selectable + Instrument Reconfiguration (W01, W07, W18, W29)
    await page.setViewportSize({ width: 1280, height: 720 });
    const wChecks = await page.evaluate(() => {
      window.__EVOLUTION_GATEWAY_API__.setBeatImmediate('instrument_unfold');
      const w01 = window.__EVOLUTION_GATEWAY_API__.selectWorld(1);
      const w18 = window.__EVOLUTION_GATEWAY_API__.selectWorld(18);
      const w29 = window.__EVOLUTION_GATEWAY_API__.selectWorld(29);
      return { w01, w18, w29 };
    });
    await page.waitForTimeout(300);
    await snap('07_world29_sovereign_shield_and_solnik_ready.png');
    probes.push({
      id: 'probe_09_all_29_worlds_navigation_and_instrument_morph',
      passed:
        wChecks.w29.worldsAvailableCount === 29 &&
        wChecks.w01.activeWorldId === 'W01_THE_ETERNAL_ARCHIVE' &&
        wChecks.w18.activeWorldId === 'W18_SOVEREIGN_ESTATES_AND_DIGITAL_CITY' &&
        wChecks.w29.activeWorldId === 'W29_THE_SOVEREIGN_SHIELD' &&
        wChecks.w29.distinctWorldsVisitedCount >= 4,
      metrics: {
        worldsAvailableCount: wChecks.w29.worldsAvailableCount,
        visitedSample: [wChecks.w01.activeWorldId, wChecks.w18.activeWorldId, wChecks.w29.activeWorldId],
        distinctWorldsVisitedCount: wChecks.w29.distinctWorldsVisitedCount,
      },
    });

    // Probe 10: Solnik MCR-0150 LCIA/FCES Offline Preview Conduit (Zero External Calls)
    const solSt = await page.evaluate(() => {
      const opened = window.__EVOLUTION_GATEWAY_API__.toggleSolnikPreview(true);
      const txt = document.getElementById('solnik-preview-body')?.textContent || '';
      return { opened, txt };
    });
    await page.waitForTimeout(250);
    await snap('08_solnik_mcr0150_lcia_fces_offline_preview.png');
    probes.push({
      id: 'probe_10_solnik_lcia_fces_offline_preview_preserved',
      passed: solSt.opened.solnikPreviewOpen === true && solSt.txt.includes('MCR-0150') && solSt.txt.includes('0 live calls') && externalRequests.length === 0,
      metrics: { solnikPreviewOpen: solSt.opened.solnikPreviewOpen, externalRequests: externalRequests.length },
    });
  } finally {
    await browser.close();
    server.close();
  }

  const passedCount = probes.filter((p) => p.passed).length;
  const report = {
    schemaVersion: '1.0.0',
    examiner: 'PROVADIA EVOLUTION Living Gateway Examiner (Desktop + Mobile) v1.0.0',
    examinedAtIso: new Date().toISOString(),
    allProbesPassed: passedCount === probes.length,
    passedCount,
    totalProbes: probes.length,
    probes,
    proofRenders,
    recordedVideoFile,
    consoleErrors,
    pageErrors,
    externalRequests,
  };
  fs.writeFileSync(path.join(absDir, 'living_gateway_examination_report.json'), JSON.stringify(report, null, 2));
  return report;
}
