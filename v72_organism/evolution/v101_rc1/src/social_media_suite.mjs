import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import {
  ProvadiaSocialMediaEngine,
  SOCIAL_ENGINE_VERSION,
  SOCIAL_GOVERNANCE_POLICY,
} from './social_media_engine.mjs';
import { buildSocialUniverseExperience } from './social_universe_factory.mjs';
import { ProvadiaLivingBrain } from './provadia_living_brain.mjs';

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
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
  };
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const rel = (req.url || '/').split('?')[0] === '/' ? 'index.html' : (req.url || '/').split('?')[0].replace(/^\/+/, '');
      const full = path.resolve(dir, rel);
      if (!full.startsWith(path.resolve(dir)) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
        res.writeHead(404); res.end('Not found'); return;
      }
      res.writeHead(200, { 'Content-Type': mime[path.extname(full).toLowerCase()] || 'application/octet-stream' });
      fs.createReadStream(full).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, url: `http://127.0.0.1:${server.address().port}/` }));
  });
}

export async function runSocialMediaUniverseVerification({
  outDir = path.join(PKG_ROOT, 'out', 'social_media_universe'),
} = {}) {
  const t0 = Date.now();
  const absOut = path.resolve(outDir);
  fs.mkdirSync(absOut, { recursive: true });
  const dbPath = path.join(absOut, 'social_media_engine.sqlite');
  for (const suf of ['', '-wal', '-shm']) {
    if (fs.existsSync(`${dbPath}${suf}`)) fs.unlinkSync(`${dbPath}${suf}`);
  }

  const engine = new ProvadiaSocialMediaEngine({ dbPath });
  const tests = [];

  try {
    // SM01: Register All 7 Primary + 6 Expansion Official Platforms
    const sync = engine.syncPlatforms();
    const { payload: matrix, outPath: matrixPath } = engine.exportPlatformMatrix(path.join(absOut, 'social_platform_matrix.json'));
    const requiredPrimary = ['tiktok', 'x', 'instagram', 'snapchat', 'facebook', 'pinterest', 'youtube'];
    const requiredExpansion = ['threads', 'reddit', 'discord', 'telegram', 'linkedin', 'twitch'];
    const ids = new Set(matrix.platforms.map((p) => p.platformId));
    tests.push({
      id: 'SM01_ALL_7_PRIMARY_AND_6_EXPANSION_PLATFORMS_REGISTERED',
      passed:
        sync.syncedCount === 13 &&
        requiredPrimary.every((id) => ids.has(id)) &&
        requiredExpansion.every((id) => ids.has(id)) &&
        matrix.summary.dormantPaidConnectors.includes('x') &&
        matrix.summary.dormantPaidConnectors.includes('reddit'),
      metrics: { summary: matrix.summary, matrixPath },
    });

    // SM02: Security & Ethical Guards (No Passwords, No Fake Engagement/Scraping, Paid Connectors Dormant!)
    const blkPass = engine.connectAccountOAuth({ platformId: 'youtube', accountHandle: '@provadia', password: 'not-allowed-password' });
    const blkFake = engine.evaluateSocialAction({ action: 'buy_followers' });
    const blkScrape = engine.evaluateSocialAction({ action: 'scrape_private_profiles' });
    const blkPaidX = engine.connectAccountOAuth({ platformId: 'x', accountHandle: '@provadia' });
    const blkPaidReddit = engine.connectAccountOAuth({ platformId: 'reddit', accountHandle: 'u/provadia' });
    tests.push({
      id: 'SM02_NO_PASSWORDS_NO_FAKE_ENGAGEMENT_AND_PAID_CONNECTORS_DORMANT',
      passed:
        blkPass.code === 'PASSWORD_COLLECTION_STRICTLY_FORBIDDEN' &&
        blkFake.code === 'ARTIFICIAL_ENGAGEMENT_OR_BYPASS_FORBIDDEN' &&
        blkScrape.code === 'ARTIFICIAL_ENGAGEMENT_OR_BYPASS_FORBIDDEN' &&
        blkPaidX.code === 'PAID_CONNECTOR_DORMANT_APPROVAL_REQUIRED' &&
        blkPaidReddit.code === 'PAID_CONNECTOR_DORMANT_APPROVAL_REQUIRED',
      metrics: {
        passwordBlocked: blkPass.code,
        fakeEngagementBlocked: blkFake.code,
        paidXBlocked: blkPaidX.code,
        paidRedditBlocked: blkPaidReddit.code,
      },
    });

    // SM03: OAuth2/PKCE Connection + Owner-Approved Publishing Gate + TikTok PNG Format Guard
    const ytConn = engine.connectAccountOAuth({
      platformId: 'youtube',
      accountType: 'BUSINESS',
      accountHandle: '@PROVADIA_OFFICIAL_SYNTHETIC',
      scopes: ['youtube.readonly', 'youtube.upload'],
      syntheticDemoMode: true,
    });
    const ttConn = engine.connectAccountOAuth({
      platformId: 'tiktok',
      accountType: 'CREATOR',
      accountHandle: '@provadia_synthetic',
      scopes: ['user.info.basic', 'video.publish'],
      syntheticDemoMode: true,
    });
    const ttRejectPng = engine.stagePublishRequest({
      platformId: 'tiktok',
      connectionId: ttConn.connectionId,
      title: 'PNG Test',
      caption: 'Should reject PNG per TikTok API spec',
      mediaRef: 'coin.png',
    });
    const staged = engine.stagePublishRequest({
      platformId: 'youtube',
      connectionId: ytConn.connectionId,
      title: 'PROVADIA Living Coin 31-Layer Reveal',
      caption: 'Original PROVADIA Civilization broadcast.',
      aspectRatio: '16:9',
      mediaRef: 'out/provadia_living_gateway/provadia_living_gateway_demo.webm',
    });
    const blkUnapproved = engine.executeApprovedPublish({ publishId: staged.publishId, accountOwnerApproved: false });
    const okApproved = engine.executeApprovedPublish({
      publishId: staged.publishId,
      accountOwnerApproved: true,
      approvedByHandle: '@PROVADIA_OFFICIAL_SYNTHETIC',
    });
    tests.push({
      id: 'SM03_OAUTH_PKCE_OWNER_APPROVED_PUBLISHING_AND_FORMAT_RULES',
      passed:
        ytConn.ok === true &&
        ytConn.privateVaultIsolated === true &&
        ttRejectPng.code === 'TIKTOK_REJECTS_PNG_USE_MP4_JPEG_OR_WEBP' &&
        blkUnapproved.code === 'OWNER_EXPLICIT_APPROVAL_REQUIRED' &&
        okApproved.ok === true &&
        okApproved.liveExternalCallsMade === 0,
      metrics: {
        youtubeConnectionId: ytConn.connectionId,
        tiktokPngReject: ttRejectPng.code,
        unapprovedBlock: blkUnapproved.code,
        approvedStatus: okApproved.status,
      },
    });

    // SM04: Private Account Isolation + Living Brain Approved Sync (Zero Private Tokens in Shared Brain!)
    const brainSync = engine.syncPlatformKnowledgeToLivingBrain();
    const brain = new ProvadiaLivingBrain();
    let leakedPrivateVault = false;
    try {
      const hits = brain.queryKnowledge({ query: 'PROVADIA_OFFICIAL_SYNTHETIC ISOLATED_VAULT_REF', allowedPartitions: ['PUBLIC_CIVILIZATION', 'INTERNAL_ENGINEERING', 'FOUNDER_RESTRICTED', 'PRIVATE_CITIZEN'] });
      leakedPrivateVault = hits.some((h) => h.content.includes('PROVADIA_OFFICIAL_SYNTHETIC') || h.content.includes('ISOLATED_VAULT_REF'));
    } finally {
      brain.close();
    }
    tests.push({
      id: 'SM04_PRIVATE_ACCOUNT_ISOLATION_AND_LIVING_BRAIN_SYNC',
      passed: brainSync.ok === true && brainSync.privateDataExcluded === true && !leakedPrivateVault,
      metrics: { brainRecordId: brainSync.recordId, leakedPrivateVault },
    });

    // SM05: Unified Content Discovery & Permitted Analytics (Honest Synthetic Labelling — Zero Fabricated Live Numbers!)
    const disc = engine.discoverUnifiedContent();
    const analytics = engine.getPermittedAnalytics({ connectionId: ytConn.connectionId });
    tests.push({
      id: 'SM05_UNIFIED_DISCOVERY_AND_HONEST_PERMITTED_ANALYTICS',
      passed:
        disc.ok === true &&
        disc.itemCount === 7 &&
        disc.items.every((i) => i.sourceAttribution && i.timestampIso && i.mandatoryBrandingPreserved && i.dataMode === 'SYNTHETIC_ISOLATED_DEMONSTRATION') &&
        analytics.ok === true &&
        analytics.liveMetricsFabricated === false &&
        analytics.metrics.views === null,
      metrics: { discoveredPrimaryPortals: disc.itemCount, liveMetricsFabricated: analytics.liveMetricsFabricated },
    });

    // SM06: Graceful Provider Outage (429/503) & Offline Recovery
    const outage = engine.discoverUnifiedContent({ platforms: ['youtube', 'tiktok'], simulatedProviderOutage: 'youtube' });
    const offline = engine.discoverUnifiedContent({ platforms: ['youtube', 'tiktok', 'instagram'], offlineMode: true });
    tests.push({
      id: 'SM06_GRACEFUL_PROVIDER_FAILURE_AND_OFFLINE_RECOVERY',
      passed:
        outage.items.find((i) => i.platformId === 'youtube')?.connectionStatus === 'PROVIDER_UNAVAILABLE_GRACEFUL_OFFLINE_CACHE' &&
        offline.items.every((i) => i.connectionStatus === 'OFFLINE_GRACEFUL_CACHE'),
      metrics: {
        youtubeOutageStatus: outage.items.find((i) => i.platformId === 'youtube')?.connectionStatus,
        offlineItemsRecovered: offline.items.length,
      },
    });

    // SM07: Build World 13 Living 3D Social Universe + Reusable Residence/Commercial Component
    const built = buildSocialUniverseExperience({ outDir: absOut });
    tests.push({
      id: 'SM07_LIVING_3D_SOCIAL_UNIVERSE_AND_REUSABLE_COMPONENT_BUILT',
      passed: fs.existsSync(built.indexPath) && fs.existsSync(built.widgetPath),
      metrics: { indexPath: built.indexPath, widgetPath: built.widgetPath },
    });

    // SM08-SM10: Live Playwright Chromium Desktop (1280x720) & Mobile (390x844) WebGL2 Examination
    const rendersDir = path.join(absOut, 'renders');
    fs.mkdirSync(rendersDir, { recursive: true });
    const desktopShot = path.join(rendersDir, '01_world13_social_orrery_desktop_1280x720.png');
    const residenceShot = path.join(rendersDir, '02_residence_relic_tiktok_portal.png');
    const mobileShot = path.join(rendersDir, '03_world13_social_mobile_390x844.png');

    const { chromium } = loadPlaywright();
    const sysChrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
    const launchOpts = { headless: true, args: ['--use-gl=angle', '--enable-webgl', '--ignore-gpu-blocklist'] };
    if (process.platform === 'win32' && fs.existsSync(sysChrome)) launchOpts.executablePath = sysChrome;

    const { server, url } = await startStaticLoopbackServer(absOut);
    const browser = await chromium.launch(launchOpts);
    const consoleErrors = [];
    const extReqs = [];
    try {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
      const page = await ctx.newPage();
      page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
      page.on('pageerror', (e) => consoleErrors.push(String(e)));
      page.on('request', (r) => {
        const u = r.url();
        if (!u.startsWith('http://127.0.0.1:') && !u.startsWith('data:') && !u.startsWith('blob:')) extReqs.push(u);
      });

      await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
      await page.waitForFunction(() => Boolean(window.__PROVADIA_SOCIAL_UNIVERSE__ && window.__PROVADIA_SOCIAL_UNIVERSE__.ready), null, { timeout: 20000 });
      await page.waitForTimeout(600);
      await page.screenshot({ path: desktopShot });

      // Test SM08: Unapproved UI stage button blocks -> check owner approval -> stages cleanly
      await page.click('#btnStagePost');
      const blockedText = await page.textContent('#stageFeedback');
      await page.check('#ownerApproveChk');
      await page.click('#btnStagePost');
      const approvedText = await page.textContent('#stageFeedback');

      tests.push({
        id: 'SM08_LIVING_3D_ORRERY_DESKTOP_RENDER_AND_UI_APPROVAL_GATE',
        passed:
          consoleErrors.length === 0 &&
          extReqs.length === 0 &&
          blockedText.includes('OWNER_EXPLICIT_APPROVAL_REQUIRED') &&
          approvedText.includes('STAGED SYNTHETIC DRAFT'),
        metrics: { consoleErrors: consoleErrors.length, externalRequests: extReqs.length, desktopShot },
      });

      // Test SM09: Switch to TikTok Portal + Activate Personal Digital Residence Relic Mode + Offline Mode
      await page.evaluate(() => {
        window.__PROVADIA_SOCIAL_UNIVERSE__.selectPlatformById('tiktok');
        window.__PROVADIA_SOCIAL_UNIVERSE__.setResidenceMode(true);
        window.__PROVADIA_SOCIAL_UNIVERSE__.setOfflineMode(true);
      });
      await page.waitForTimeout(500);
      await page.screenshot({ path: residenceShot });
      const pillAfter = await page.textContent('#connStatusPill');
      tests.push({
        id: 'SM09_RESIDENCE_RELIC_AND_OFFLINE_GRACEFUL_MODE_RENDER',
        passed: pillAfter.includes('OFFLINE CACHE') && fs.existsSync(residenceShot),
        metrics: { connStatusPill: pillAfter, residenceShot },
      });

      // Test SM10: Mobile 390x844 Responsive Check (Zero Horizontal Overflow)
      await page.evaluate(() => {
        window.__PROVADIA_SOCIAL_UNIVERSE__.setResidenceMode(false);
        window.__PROVADIA_SOCIAL_UNIVERSE__.setOfflineMode(false);
        window.__PROVADIA_SOCIAL_UNIVERSE__.selectPlatformById('instagram');
      });
      await page.setViewportSize({ width: 390, height: 844 });
      await page.waitForTimeout(500);
      const mobileOverflowPx = await page.evaluate(() => Math.max(0, document.documentElement.scrollWidth - window.innerWidth));
      await page.screenshot({ path: mobileShot });
      tests.push({
        id: 'SM10_MOBILE_390X844_RESPONSIVE_ZERO_OVERFLOW',
        passed: mobileOverflowPx === 0 && consoleErrors.length === 0 && fs.existsSync(mobileShot),
        metrics: { mobileOverflowPx, mobileShot },
      });
    } finally {
      await browser.close();
      server.close();
    }

    const passedCount = tests.filter((t) => t.passed).length;
    const evidence = {
      schemaVersion: '1.0.0',
      engineVersion: SOCIAL_ENGINE_VERSION,
      suite: 'PROVADIA Universal Living Social Media Engine Verification (Module 35 — World 13)',
      verifiedAtIso: new Date().toISOString(),
      policy: SOCIAL_GOVERNANCE_POLICY,
      liveExternalCallsMade: 0,
      liveSocialPostsPublished: 0,
      realSpendUsd: 0.0,
      allTestsPassed: passedCount === tests.length,
      passedCount,
      totalTests: tests.length,
      totalDurationMs: Date.now() - t0,
      rendersToVisuallyInspect: [desktopShot, residenceShot, mobileShot],
      tests,
    };
    const evidencePath = path.join(absOut, 'social_media_evidence.json');
    fs.writeFileSync(evidencePath, JSON.stringify(evidence, null, 2));
    return { evidence, evidencePath, matrixPath };
  } finally {
    engine.close();
  }
}
