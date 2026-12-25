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
      const rel = cleanUrl === '/' ? 'civilization.html' : cleanUrl.replace(/^\/+/, '');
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
      resolve({ server, url: `http://127.0.0.1:${server.address().port}/civilization.html` });
    });
  });
}

/**
 * PROVADIA EVOLUTION — AUTOMATED PLAYWRIGHT CIVILIZATION EXAMINER (Department 21)
 *
 * Executes 8 real WebGL2 runtime probes against `civilization.html`, captures 5 proof
 * renders (aerial, Solnik Agora monument, walkable residence interior, Sky-Tram river
 * bridge, and starlit night cycle), and records a playable VP9 `.webm` tour film.
 */
export async function examineProceduralCivilization(assetDir, { recordVideo = true } = {}) {
  const absDir = path.resolve(assetDir);
  const manifest = JSON.parse(fs.readFileSync(path.join(absDir, 'civilization_manifest.json'), 'utf8'));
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
      if (!u.startsWith('http://127.0.0.1:') && !u.startsWith('data:') && !u.startsWith('blob:')) {
        externalRequests.push(u);
      }
    });

    const tBoot0 = Date.now();
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.__EVOLUTION_CIV_API__?.isReady(), { timeout: 30000 });
    await page.evaluate(() => window.__EVOLUTION_CIV_API__.clearSavedState());
    await page.waitForTimeout(700);
    const bootMs = Date.now() - tBoot0;

    async function snap(filename) {
      const p = path.join(rendersDir, filename);
      await page.screenshot({ path: p });
      const buf = fs.readFileSync(p);
      proofRenders.push({
        file: filename,
        path: p,
        bytes: buf.length,
        sha256: crypto.createHash('sha256').update(buf).digest('hex'),
      });
    }

    // ---- Probe 1: Offline Boot, Zero Errors & GPU Instancing Performance ----
    await page.evaluate(() => {
      window.__EVOLUTION_CIV_API__.setHourOfDay(12.5);
      window.__EVOLUTION_CIV_API__.setCamera(18, 25, 45, -2, 2, 0);
    });
    await page.waitForTimeout(450);
    await snap('01_aerial_civilization_overview.png');
    const st1 = await page.evaluate(() => window.__EVOLUTION_CIV_API__.getStats());
    probes.push({
      id: 'probe_01_offline_boot_and_instanced_performance',
      passed: externalRequests.length === 0 && consoleErrors.length === 0 && pageErrors.length === 0 && st1.instancedSummary.totalInstancedObjects >= 80 && st1.averageFps >= 15,
      metrics: {
        bootMs,
        externalRequests: externalRequests.length,
        consoleErrors: consoleErrors.length,
        pageErrors: pageErrors.length,
        instancedObjects: st1.instancedSummary.totalInstancedObjects,
        drawCalls: st1.drawCalls,
        averageFps: st1.averageFps,
        activeDistricts: st1.activeDistricts.length,
      },
    });

    // ---- Probe 2: Procedural Terrain, Connected Road Graph & Multi-LOD GLBs ----
    const totalParcels = manifest.cityPlan.districts.reduce((acc, d) => acc + d.parcels.length, 0);
    const roadConn = manifest.cityPlan.roadGraph.connectivity;
    probes.push({
      id: 'probe_02_procedural_terrain_road_graph_and_lod',
      passed:
        roadConn.connected === true &&
        roadConn.connectedComponents === 1 &&
        manifest.cityPlan.districts.length === 3 &&
        totalParcels >= 10 &&
        manifest.glb.lod0.bytes > 0 &&
        manifest.glb.lod1.bytes > 0 &&
        manifest.glb.lod1.bytes < manifest.glb.lod0.bytes,
      metrics: {
        connectedComponents: roadConn.connectedComponents,
        roadNodes: roadConn.nodeCount,
        roadEdges: roadConn.edgeCount,
        districtCount: manifest.cityPlan.districts.length,
        parcelCount: totalParcels,
        lod0Bytes: manifest.glb.lod0.bytes,
        lod1Bytes: manifest.glb.lod1.bytes,
        lod1SavingsPercent: manifest.glb.lod1.savingsPercent,
      },
    });

    // Capture Solnik Agora Public Square & Monument close-up
    await page.evaluate(() => window.__EVOLUTION_CIV_API__.setCamera(10, 6.8, 12.5, -2, 3.6, 0));
    await page.waitForTimeout(450);
    await snap('02_solnik_agora_and_monument.png');

    // ---- Probe 3: Single-Building Patch & WA13 Two Free Homes Switch (Untouched Districts Preserved!) ----
    const hashesBefore = { ...st1.districtHashes };
    await page.evaluate(() => window.__EVOLUTION_CIV_API__.switchWa13Home('The Eternal Sanctuary'));
    await page.waitForTimeout(200);
    const st3 = await page.evaluate(() => window.__EVOLUTION_CIV_API__.getStats());
    const d1Mutated = st3.districtHashes.D1_SOVEREIGN_ESTATES !== hashesBefore.D1_SOVEREIGN_ESTATES;
    const d2Untouched = st3.districtHashes.D2_SOLNIK_AGORA_MARKET === hashesBefore.D2_SOLNIK_AGORA_MARKET;
    const d3Untouched = st3.districtHashes.D3_OBSERVATORY_TERRACE === hashesBefore.D3_OBSERVATORY_TERRACE;
    probes.push({
      id: 'probe_03_single_building_patch_and_wa13_home_switch',
      passed: st3.wa13HomeChoice === 'The Eternal Sanctuary' && d1Mutated && d2Untouched && d3Untouched,
      metrics: {
        wa13HomeChoice: st3.wa13HomeChoice,
        d1Mutated,
        d2Untouched,
        d3Untouched,
        singleBuildingEditsCount: st3.singleBuildingEditsCount,
      },
    });

    // ---- Probe 4: AABB Closed-Door Collision & Walkable Residence Interior ----
    const colResult = await page.evaluate(() => {
      const api = window.__EVOLUTION_CIV_API__;
      api.setDoorOpenImmediate(false);
      api.setPlayerPosition(-22, 0.0, 3.8);
      const blockedAttempt = api.attemptWalkStep(0, -1.2); // Try walking into closed door at Z = 2.9!
      api.setDoorOpenImmediate(true);
      api.setPlacedRelic(true);
      const walkThrough1 = api.attemptWalkStep(0, -1.4);
      const walkThrough2 = api.attemptWalkStep(0, -1.6);
      const afterStats = api.getStats();
      return { blockedAttempt, walkThrough1, walkThrough2, playerPos: afterStats.playerPos };
    });
    await page.waitForTimeout(450);
    await snap('03_walkable_residence_interior.png');
    probes.push({
      id: 'probe_04_collision_doors_and_walkable_interior',
      passed:
        colResult.blockedAttempt.blocked === true &&
        colResult.blockedAttempt.blockedBy === 'd1_residence_door_blocker' &&
        colResult.walkThrough1.blocked === false &&
        colResult.walkThrough2.blocked === false &&
        colResult.playerPos.z < 1.5,
      metrics: {
        closedDoorBlocked: colResult.blockedAttempt.blocked,
        blockedBy: colResult.blockedAttempt.blockedBy,
        walkedInsideZ: colResult.playerPos.z,
      },
    });

    // ---- Probe 5: Sovereign Portal Transit & Moving Autonomous Sky-Tram ----
    const portalRes = await page.evaluate(() => window.__EVOLUTION_CIV_API__.activatePortal('portal_agora'));
    await page.waitForTimeout(250);
    await page.evaluate(() => window.__EVOLUTION_CIV_API__.setRidingTram(true));
    const tramStart = await page.evaluate(() => window.__EVOLUTION_CIV_API__.getStats().tramX);
    await page.waitForTimeout(700);
    await snap('04_sky_tram_river_bridge.png');
    const tramEnd = await page.evaluate(() => window.__EVOLUTION_CIV_API__.getStats().tramX);
    probes.push({
      id: 'probe_05_portals_and_sky_tram_transit',
      passed: portalRes.ok === true && portalRes.targetLabel === 'Observatory Terrace' && Math.abs(tramEnd - tramStart) > 0.3,
      metrics: {
        portalTarget: portalRes.targetLabel,
        tramStartX: tramStart,
        tramEndX: tramEnd,
        tramDeltaX: Number((tramEnd - tramStart).toFixed(2)),
      },
    });

    // ---- Probe 6: 24-Hour Day-Night Cycle & Illuminated Night District ----
    await page.evaluate(() => {
      window.__EVOLUTION_CIV_API__.setRidingTram(false);
      window.__EVOLUTION_CIV_API__.setCamera(18, 22, 42, -2, 2, 0);
      window.__EVOLUTION_CIV_API__.setHourOfDay(18.5);
    });
    await page.waitForTimeout(350);
    const sunsetStats = await page.evaluate(() => window.__EVOLUTION_CIV_API__.getStats());
    await page.evaluate(() => window.__EVOLUTION_CIV_API__.setHourOfDay(22.5));
    await page.waitForTimeout(450);
    await snap('05_night_cycle_illuminated_district.png');
    const nightStats = await page.evaluate(() => window.__EVOLUTION_CIV_API__.getStats());
    probes.push({
      id: 'probe_06_day_night_cycle_and_environmental_fx',
      passed: sunsetStats.skyHex !== nightStats.skyHex && nightStats.nightGlowActive === true,
      metrics: {
        daySkyHex: st1.skyHex,
        sunsetSkyHex: sunsetStats.skyHex,
        nightSkyHex: nightStats.skyHex,
        nightGlowActive: nightStats.nightGlowActive,
      },
    });

    // ---- Probe 7: World 29 Sovereign Shield & Ownership-Only / Four Lives Governance ----
    const sv = manifest.sovereignShieldVerification;
    const gov = manifest.cityPlan.governanceCompliance;
    probes.push({
      id: 'probe_07_sovereign_shield_and_ownership_rules',
      passed:
        sv.allGovernanceChecksPassed === true &&
        sv.solnikPaymentBlocked === true &&
        sv.mainnetBlocked === true &&
        gov.ownershipOnlyRule === true &&
        gov.zeroLiveTransactions === true &&
        gov.twoFreePersonalHomes.length === 2,
      metrics: {
        governedBy: sv.governedBy,
        solnikPaymentBlocked: sv.solnikPaymentBlocked,
        mainnetBlocked: sv.mainnetBlocked,
        ownershipOnlyRule: gov.ownershipOnlyRule,
        oneDesignFourLives: gov.oneDesignFourLives,
        twoFreePersonalHomes: gov.twoFreePersonalHomes,
      },
    });

    // ---- Probe 8: Persistent World & Residence State Across Real Browser Reload ----
    await page.evaluate(() => {
      const api = window.__EVOLUTION_CIV_API__;
      api.switchWa13Home('The Eternal Sanctuary');
      api.setStyle('twilight_obsidian_cyan');
      api.setPlacedRelic(true);
      api.setHourOfDay(19.5);
      api.saveWorldState();
    });
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.__EVOLUTION_CIV_API__?.isReady(), { timeout: 30000 });
    await page.waitForTimeout(350);
    const reloaded = await page.evaluate(() => window.__EVOLUTION_CIV_API__.getStats());
    probes.push({
      id: 'probe_08_persistence_across_real_page_reload',
      passed:
        reloaded.restoredOnBoot === true &&
        reloaded.wa13HomeChoice === 'The Eternal Sanctuary' &&
        reloaded.stylePreset === 'twilight_obsidian_cyan' &&
        reloaded.placedRelic === true &&
        Math.abs(reloaded.hourOfDay - 19.5) < 0.01,
      metrics: {
        restoredOnBoot: reloaded.restoredOnBoot,
        wa13HomeChoice: reloaded.wa13HomeChoice,
        stylePreset: reloaded.stylePreset,
        placedRelic: reloaded.placedRelic,
        hourOfDay: reloaded.hourOfDay,
        finalAverageFps: reloaded.averageFps,
      },
    });

    if (recordVideo) {
      const rec = await page.evaluate(() => window.__EVOLUTION_CIV_API__.recordTourWebm(3600));
      const targetVid = path.join(absDir, 'civilization_tour.webm');
      const vBuf = Buffer.from(rec.base64, 'base64');
      fs.writeFileSync(targetVid, vBuf);
      recordedVideoFile = {
        file: 'civilization_tour.webm',
        path: targetVid,
        bytes: vBuf.length,
        mimeType: rec.mimeType,
        sha256: crypto.createHash('sha256').update(vBuf).digest('hex'),
      };
    }
  } finally {
    await browser.close();
    server.close();
  }

  const passedCount = probes.filter((p) => p.passed).length;
  const report = {
    schemaVersion: '1.0.0',
    examiner: 'PROVADIA EVOLUTION Procedural Civilization Examiner v1.0.0',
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

  const reportPath = path.join(absDir, 'civilization_examination_report.json');
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
  return report;
}
