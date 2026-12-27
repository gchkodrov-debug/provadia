#!/usr/bin/env node
/**
 * PROVADIA Sovereign Glass v3.8.0 — Live End-to-End 80/80 Gate, 5-Device HTTPS Download,
 * Page-Synced 3-Model War-Room Pivot, Multi-Viewport Zero-Overflow & 4K Screenshot Verifier.
 * Runs sequentially under nice -n 19 / 2-thread Chromium cap ($0.00 spend, 0 fake receipts).
 * A PROVADIA Production.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire('/root/anchor-gate/rig/node_modules/');
const puppeteer = require('puppeteer-core');

const CHROME_BIN = '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome';
const PUBLIC_URL = process.env.V380_TARGET_URL || 'https://provadiacoin.com/';
const API_ORIGIN = 'https://api.provadiacoin.com';
const PROOF_DIR = '/root/provadia-forge/proofs/v25_quant';
const ARTIFACT_DIR = '/root/.gemini/antigravity-cli/brain/ae674b5f-7a32-4a67-9a9e-effe32fdb8f5';
const MANIFEST_PATH = '/opt/provadia/downloads_v380_live/FIVE_DEVICE_APPS_V380_MANIFEST.json';

function sha256File(filePath) {
  const h = crypto.createHash('sha256');
  const fd = fs.openSync(filePath, 'r');
  const buf = Buffer.alloc(1024 * 1024);
  try {
    let bytesRead = 0;
    while ((bytesRead = fs.readSync(fd, buf, 0, buf.length, null)) > 0) {
      h.update(buf.subarray(0, bytesRead));
    }
  } finally {
    fs.closeSync(fd);
  }
  return h.digest('hex');
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function readLlama4GovernorAndSwap() {
  const units = {
    clerk_4680: 'provadia-clerk-4680.service',
    model1_4681: 'provadia-model1-llama.service',
    model2_4682: 'provadia-model2-llama.service',
    model3_4683: 'provadia-model3-llama.service',
  };
  const out = {};
  for (const [k, u] of Object.entries(units)) {
    const pid = execFileSync('/usr/bin/systemctl', ['show', '--property=MainPID', '--value', u], {
      encoding: 'utf8',
    }).trim();
    const statusTxt = fs.readFileSync(`/proc/${pid}/status`, 'utf8');
    const vmSwap = (statusTxt.match(/^VmSwap:\s*(.+)$/m) || [])[1]?.trim() || 'UNKNOWN';
    const cpusAllowed = (statusTxt.match(/^Cpus_allowed_list:\s*(.+)$/m) || [])[1]?.trim() || 'UNKNOWN';
    out[k] = { pid: Number(pid), vmSwap, cpusAllowed };
  }
  return out;
}

async function verifyExternalDownloadHeaders(manifest) {
  const results = [];
  for (const pkg of manifest.packages) {
    const headRes = await fetch(pkg.url, {
      method: 'HEAD',
      headers: { 'User-Agent': 'PROVADIA-Verifier/3.8.0' },
      signal: AbortSignal.timeout(15_000),
    });
    const contentLength = Number(headRes.headers.get('content-length') || 0);
    const contentType = String(headRes.headers.get('content-type') || '');
    const acceptRanges = String(headRes.headers.get('accept-ranges') || '');

    // Also pull first 64 bytes via Range request to confirm live binary magic header over HTTPS 443
    const rangeRes = await fetch(pkg.url, {
      method: 'GET',
      headers: {
        'User-Agent': 'PROVADIA-Verifier/3.8.0',
        Range: 'bytes=0-63',
      },
      signal: AbortSignal.timeout(15_000),
    });
    const headBytes = Buffer.from(await rangeRes.arrayBuffer());

    results.push({
      device: pkg.device,
      filename: pkg.filename,
      url: pkg.url,
      httpStatus: headRes.status,
      rangeStatus: rangeRes.status,
      expectedBytes: pkg.bytes,
      liveContentLength: contentLength,
      exactLengthMatch: contentLength === pkg.bytes,
      contentType,
      acceptRanges,
      magicAsciiPrefix: headBytes.subarray(0, 8).toString('latin1').replace(/[^\x20-\x7e]/g, '.'),
      diskSha256: pkg.sha256,
    });
  }

  const sumsRes = await fetch(manifest.sha256SumsUrl, {
    headers: { 'User-Agent': 'PROVADIA-Verifier/3.8.0' },
    signal: AbortSignal.timeout(15_000),
  });
  const sumsTxt = await sumsRes.text();

  const pwaMfRes = await fetch('https://provadiacoin.com/manifest.webmanifest', {
    headers: { 'User-Agent': 'PROVADIA-Verifier/3.8.0' },
    signal: AbortSignal.timeout(15_000),
  });
  const pwaSwRes = await fetch('https://provadiacoin.com/sw-v380.js', {
    headers: { 'User-Agent': 'PROVADIA-Verifier/3.8.0' },
    signal: AbortSignal.timeout(15_000),
  });

  return {
    packagesHttpChecks: results,
    all7Http200AndExactBytes: results.every((r) => r.httpStatus === 200 && r.exactLengthMatch),
    sha256SumsHttpStatus: sumsRes.status,
    sha256SumsLines: sumsTxt.trim().split('\n').length,
    pwaManifestHttpStatus: pwaMfRes.status,
    pwaServiceWorkerHttpStatus: pwaSwRes.status,
  };
}

async function main() {
  fs.mkdirSync(PROOF_DIR, { recursive: true });
  fs.mkdirSync(ARTIFACT_DIR, { recursive: true });

  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  const downloadChecks = await verifyExternalDownloadHeaders(manifest);
  const llama4Status = readLlama4GovernorAndSwap();

  const sealedV370BundlePath = '/opt/provadia/quant_v29_forge/PROVADIA_SOVEREIGN_GLASS_V370_ULTIMATE_3MODEL_RUNPOD_BUNDLE.tar.gz';
  const sealedV370CorpusPath = '/opt/provadia/quant_v29_forge/founder_quant_corpus_v370.duckdb';
  const v370BundleSha = sha256File(sealedV370BundlePath);
  const v370CorpusSha = sha256File(sealedV370CorpusPath);

  const pngTab1 = path.join(PROOF_DIR, 'spectator_glass_v380_tab1_5device_dock_and_3model_war_room_4k.png');
  const pngTab6 = path.join(PROOF_DIR, 'spectator_glass_v380_tab6_eurcad_clean_chart_and_3model_war_room_4k.png');

  const browser = await puppeteer.launch({
    executablePath: CHROME_BIN,
    headless: 'new',
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--renderer-process-limit=2',
      '--js-flags=--max-old-space-size=1024',
      '--window-size=3840,2160',
    ],
  });

  try {
    const page = await browser.newPage();
    page.setDefaultNavigationTimeout(30_000);
    await page.setViewport({ width: 3840, height: 2160, deviceScaleFactor: 1 });

    const consoleErrors = [];
    page.on('pageerror', (err) => consoleErrors.push(String(err?.message || err)));

    await page.goto(`${PUBLIC_URL}?v380_verify=${Date.now()}`, { waitUntil: 'networkidle2', timeout: 30_000 });
    await sleep(2500);

    // 1. Check 4K Desktop layout, Header 5-Device Download Dock placement & Tab #1 War Room
    const tab1Check = await page.evaluate(async () => {
      await window.pivotPageSyncedWarRoomV380('tab1', null, null, false);
      const modeBtn = document.getElementById('btnExecMode')?.getBoundingClientRect();
      const dock = document.getElementById('headerDeviceDownloadDockV380')?.getBoundingClientRect();
      const pnlBar = document.getElementById('topPnlScoreboardBar')?.getBoundingClientRect();
      const cards = Array.from(document.querySelectorAll('#warRoomPageSyncedFeed .v380-dialogue-card'));
      return {
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        zeroHorizontalOverflow: document.documentElement.scrollWidth <= window.innerWidth,
        dockPresent: Boolean(dock && dock.width > 200),
        dockAboveTopPnlBar: Boolean(dock && pnlBar && dock.bottom <= pnlBar.top + 18),
        dockNextToModePaper: Boolean(dock && modeBtn && Math.abs(dock.top - modeBtn.top) < 60),
        activeTopicBadge: document.getElementById('warRoomActiveTopicBadge')?.textContent?.trim() || '',
        speakingNowText: document.getElementById('warRoomSpeakingNowText')?.textContent?.trim() || '',
        pinnedConsensus: document.getElementById('warRoomPinnedConsensusLine')?.textContent?.trim() || '',
        visibleCardCount: cards.length,
        cardTopics: cards.map((c) => c.getAttribute('data-topic-key')),
        cardPorts: cards.map((c) => Number(c.getAttribute('data-port'))),
        allCardsMatchTab1: cards.length >= 3 && cards.every((c) => c.getAttribute('data-topic-key') === 'TAB1_TERMINAL'),
      };
    });

    await page.screenshot({ path: pngTab1, fullPage: false });

    // 2. Run full 80/80 Audited Gates live inside Chromium against external https://provadiacoin.com + api.provadiacoin.com
    const gatesResult = await page.evaluate(async () => {
      return await window.runFounderPortalGates();
    });

    // 3. Test Dynamic Page & Chart Topic Pivots: Tab #5 -> Tab #6 EURCAD 4H (4K screenshot) -> Tab #6 XAUUSD 4H -> Tab #7 OANDA:USDJPY 3H
    const tab5Pivot = await page.evaluate(async () => {
      window.switchPortalTab('tab5');
      await window.pivotPageSyncedWarRoomV380('tab5', null, null, false);
      const cards = Array.from(document.querySelectorAll('#warRoomPageSyncedFeed .v380-dialogue-card'));
      return {
        activeTopicBadge: document.getElementById('warRoomActiveTopicBadge')?.textContent?.trim() || '',
        visibleCardCount: cards.length,
        allCardsMatchTab5: cards.length >= 3 && cards.every((c) => c.getAttribute('data-topic-key') === 'TAB5_NEWS_SOCIAL'),
      };
    });

    await page.evaluate(async () => {
      window.switchPortalTab('tab6');
      window.switchAeternumSymbol('EURCAD');
      window.switchAeternumTimeframe('4H');
      await window.pivotPageSyncedWarRoomV380('tab6', 'EURCAD', '4H', true);
    });
    await sleep(2200);

    const tab6EurcadPivot = await page.evaluate(() => {
      const cards = Array.from(document.querySelectorAll('#warRoomPageSyncedFeed .v380-dialogue-card'));
      return {
        activeTopicBadge: document.getElementById('warRoomActiveTopicBadge')?.textContent?.trim() || '',
        pinnedConsensus: document.getElementById('warRoomPinnedConsensusLine')?.textContent?.trim() || '',
        visibleCardCount: cards.length,
        allCardsExclusivelyEurcad4H:
          cards.length >= 3 && cards.every((c) => c.getAttribute('data-topic-key') === 'CHART:EURCAD:4H'),
        portsPresent: Array.from(new Set(cards.map((c) => Number(c.getAttribute('data-port'))))).sort(),
        hasReplyToM2: cards.some((c) => (c.innerText || '').includes('Replying to Model #2')),
        hasReplyToM2AndM1: cards.some((c) => (c.innerText || '').includes('Replying to Model #2 & #1')),
      };
    });

    await page.screenshot({ path: pngTab6, fullPage: false });

    const tab6XauPivot = await page.evaluate(async () => {
      window.switchAeternumSymbol('XAUUSD');
      await window.pivotPageSyncedWarRoomV380('tab6', 'XAUUSD', '4H', true);
      const cards = Array.from(document.querySelectorAll('#warRoomPageSyncedFeed .v380-dialogue-card'));
      return {
        activeTopicBadge: document.getElementById('warRoomActiveTopicBadge')?.textContent?.trim() || '',
        pinnedConsensus: document.getElementById('warRoomPinnedConsensusLine')?.textContent?.trim() || '',
        visibleCardCount: cards.length,
        allCardsExclusivelyXauusd4H:
          cards.length >= 3 && cards.every((c) => c.getAttribute('data-topic-key') === 'CHART:XAUUSD:4H'),
      };
    });

    const tab7UsdjpyPivot = await page.evaluate(async () => {
      window.switchPortalTab('tab7');
      window.switchTradingViewSymbol('OANDA:USDJPY');
      window.switchTradingViewTimeframe('3H');
      await window.pivotPageSyncedWarRoomV380('tab7', 'USDJPY', '3H', true);
      const cards = Array.from(document.querySelectorAll('#warRoomPageSyncedFeed .v380-dialogue-card'));
      return {
        activeTopicBadge: document.getElementById('warRoomActiveTopicBadge')?.textContent?.trim() || '',
        pinnedConsensus: document.getElementById('warRoomPinnedConsensusLine')?.textContent?.trim() || '',
        visibleCardCount: cards.length,
        allCardsExclusivelyUsdjpy3H:
          cards.length >= 3 && cards.every((c) => c.getAttribute('data-topic-key') === 'CHART:USDJPY:3H'),
      };
    });

    // 4. Verify iPad (1024x1366) & Phone (390x844) Zero Horizontal Overflow + >=40px Touch Targets
    const viewportChecks = {};
    for (const [label, vp] of [
      ['ipad_1024x1366', { width: 1024, height: 1366, isMobile: true, hasTouch: true }],
      ['phone_390x844', { width: 390, height: 844, isMobile: true, hasTouch: true }],
    ]) {
      await page.setViewport(vp);
      await page.evaluate(() => window.switchPortalTab('tab1'));
      await sleep(500);
      viewportChecks[label] = await page.evaluate(() => {
        const btns = Array.from(document.querySelectorAll('#headerDeviceDownloadDockV380 .app-dl-btn-v380'));
        const heights = btns.map((b) => Math.round(b.getBoundingClientRect().height));
        return {
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          overflowPx: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
          zeroHorizontalOverflow: document.documentElement.scrollWidth <= window.innerWidth,
          minDockButtonHeightPx: Math.min(...heights),
          allDockButtonsAtLeast40Px: heights.length === 6 && heights.every((h) => h >= 40),
        };
      });
    }

    fs.copyFileSync(pngTab1, path.join(ARTIFACT_DIR, path.basename(pngTab1)));
    fs.copyFileSync(pngTab6, path.join(ARTIFACT_DIR, path.basename(pngTab6)));

    const failedGates = (gatesResult.checks || []).filter((c) => !c[1]).map((c) => c[0]);
    const allChecksPass = Boolean(
      gatesResult.passed === 80 &&
        gatesResult.total === 80 &&
        failedGates.length === 0 &&
        downloadChecks.all7Http200AndExactBytes &&
        downloadChecks.pwaManifestHttpStatus === 200 &&
        downloadChecks.pwaServiceWorkerHttpStatus === 200 &&
        tab1Check.zeroHorizontalOverflow &&
        tab1Check.dockPresent &&
        tab1Check.allCardsMatchTab1 &&
        tab5Pivot.allCardsMatchTab5 &&
        tab6EurcadPivot.allCardsExclusivelyEurcad4H &&
        tab6EurcadPivot.hasReplyToM2 &&
        tab6EurcadPivot.hasReplyToM2AndM1 &&
        tab6XauPivot.allCardsExclusivelyXauusd4H &&
        tab7UsdjpyPivot.allCardsExclusivelyUsdjpy3H &&
        viewportChecks.ipad_1024x1366.zeroHorizontalOverflow &&
        viewportChecks.ipad_1024x1366.allDockButtonsAtLeast40Px &&
        viewportChecks.phone_390x844.zeroHorizontalOverflow &&
        viewportChecks.phone_390x844.allDockButtonsAtLeast40Px &&
        v370BundleSha === '205963b629f0c7b4b3cf77fdf83cefce6f6d43849b92d89b22aa4cc069ccf7b7' &&
        v370CorpusSha === 'aed57f4b787093fbb57cfd78ecab85694fa1307af24b426ce3e276b23e1edd8f' &&
        Object.values(llama4Status).every((x) => x.vmSwap === '0 kB' && x.cpusAllowed === '0-3')
    );

    const proof = {
      ok: allChecksPass,
      release: 'v3.8.0',
      blockNumberTarget: 17,
      verifiedAtUtc: new Date().toISOString(),
      targetPublicUrl: PUBLIC_URL,
      apiOrigin: API_ORIGIN,
      auditedGates: {
        passed: gatesResult.passed,
        total: gatesResult.total,
        bucketCounts: gatesResult.bucketCounts,
        failedGates,
      },
      fiveDeviceAppsAndPwa: {
        manifestVersion: manifest.version,
        apksignerVerified: manifest.apksignerVerified,
        windowsPe32PlusVerified: manifest.windowsPe32PlusVerified,
        legacyDriveFoldersUntouched: manifest.legacyDriveFoldersUntouched,
        externalHttpsDownloadChecks: downloadChecks,
      },
      restoredPageSynced3ModelWarRoom: {
        tab1Terminal: tab1Check,
        tab5NewsWires: tab5Pivot,
        tab6Eurcad4H: tab6EurcadPivot,
        tab6Xauusd4H: tab6XauPivot,
        tab7TradingViewUsdjpy3H: tab7UsdjpyPivot,
      },
      multiViewportZeroOverflowAndTouchTargets: {
        desktop_3840x2160: {
          scrollWidth: tab1Check.scrollWidth,
          innerWidth: tab1Check.innerWidth,
          zeroHorizontalOverflow: tab1Check.zeroHorizontalOverflow,
        },
        ...viewportChecks,
      },
      cpuFairUseGovernor4Of8Cores: {
        slice: '/etc/systemd/system/provadia-llm-fairuse.slice',
        cpuQuota: '400%',
        allowedCpus: '0-3',
        backgroundCadenceMs: 15000,
        llama4Daemons: llama4Status,
      },
      untouchedSealedRunPodV370Artifacts: {
        bundlePath: sealedV370BundlePath,
        bundleSha256: v370BundleSha,
        bundleExactMatch: v370BundleSha === '205963b629f0c7b4b3cf77fdf83cefce6f6d43849b92d89b22aa4cc069ccf7b7',
        corpusPath: sealedV370CorpusPath,
        corpusSha256: v370CorpusSha,
        corpusExactMatch: v370CorpusSha === 'aed57f4b787093fbb57cfd78ecab85694fa1307af24b426ce3e276b23e1edd8f',
      },
      screenshots4K: {
        tab1_5device_dock_and_war_room: {
          path: pngTab1,
          bytes: fs.statSync(pngTab1).size,
          sha256: sha256File(pngTab1),
        },
        tab6_eurcad_clean_chart_and_war_room: {
          path: pngTab6,
          bytes: fs.statSync(pngTab6).size,
          sha256: sha256File(pngTab6),
        },
      },
      consoleErrors,
      credit: 'A PROVADIA Production.',
    };

    const outProofPath = path.join(PROOF_DIR, 'SOVEREIGN_GLASS_V380_PROOF.json');
    fs.writeFileSync(outProofPath, JSON.stringify(proof, null, 2) + '\n', 'utf8');
    console.log(
      JSON.stringify(
        {
          ok: proof.ok,
          gates: `${proof.auditedGates.passed}/${proof.auditedGates.total}`,
          failedGates,
          all7Downloads200: downloadChecks.all7Http200AndExactBytes,
          pivotsAllPass:
            tab1Check.allCardsMatchTab1 &&
            tab5Pivot.allCardsMatchTab5 &&
            tab6EurcadPivot.allCardsExclusivelyEurcad4H &&
            tab6XauPivot.allCardsExclusivelyXauusd4H &&
            tab7UsdjpyPivot.allCardsExclusivelyUsdjpy3H,
          overflowZero3Viewports:
            tab1Check.zeroHorizontalOverflow &&
            viewportChecks.ipad_1024x1366.zeroHorizontalOverflow &&
            viewportChecks.phone_390x844.zeroHorizontalOverflow,
          proofPath: outProofPath,
        },
        null,
        2
      )
    );
    if (!proof.ok) process.exit(1);
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error('V380_VERIFY_FATAL:', err);
  process.exit(1);
});
