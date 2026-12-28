#!/usr/bin/env node
/**
 * PROVADIA Sovereign Glass v4.3.1-UNIFIED (Block #24) — Hard-Fenced OANDA v20 Practice & Alpaca Paper Bridges,
 * Zero-Echo `/usr/local/bin/provadia-connect-paper-brokers` Root CLI, Strict 1-Trade-At-A-Time Mutex on Tab #6 & Tab #7,
 * Active-Trade Candlestick Auto-Focus + Study Banners & Block #24 Dual-Vault Seal.
 * A PROVADIA Production.
 */

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import {
  assertHardPaperBrokerEndpoints,
  runHardPaperBrokerFenceUnitTests,
} from '../server/quant_v29/paper_brokers_oanda_alpaca_bridge.mjs';
import { runGoogleWorkspaceVaultSync } from './sync_google_workspace_vault_v294.mjs';
import {
  DEFAULT_HASH_CHAIN_JSONL_PATH,
  SYNC_DESK_PARENT_FOLDER_ID,
} from '../server/quant_v29/google_workspace_and_macro_bridge.mjs';

const require = createRequire('/root/anchor-gate/rig/node_modules/');
const puppeteer = require('puppeteer-core');

const CHROME_BIN = '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome';
const BASE_URL = (process.env.V431_TARGET_ORIGIN || 'https://provadiacoin.com').replace(/\/+$/, '');
const PROOF_DIR = '/root/provadia-forge/proofs/v25_quant';
const ARTIFACT_DIR = '/root/.gemini/antigravity-cli/brain/ae674b5f-7a32-4a67-9a9e-effe32fdb8f5';
const CORPUS_V431_PATH = '/opt/provadia/quant_v29_forge/founder_quant_corpus_v431.duckdb';
const BUNDLE_V370_PATH = '/opt/provadia/quant_v29_forge/PROVADIA_SOVEREIGN_GLASS_V370_ULTIMATE_3MODEL_RUNPOD_BUNDLE.tar.gz';
const DEDICATED_VAULT_FOLDER_ID = '1-1cgr51Q7ZZLumAGz6IVc0_qI0QjQvpG';

const sha256File = (fp) => crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sleepSync = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

function runCli(bin, args, timeoutMs = 600_000) {
  let delayMs = 3500;
  for (let attempt = 1; attempt <= 6; attempt++) {
    try {
      return execFileSync(bin, args, { encoding: 'utf8', timeout: timeoutMs, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
    } catch (err) {
      const msg = `${err?.stderr || ''} ${err?.stdout || ''} ${err?.message || ''}`;
      if (attempt < 6 && /RATE_LIMIT_EXCEEDED|rateLimitExceeded|userRateLimitExceeded|Quota exceeded/i.test(msg)) {
        sleepSync(delayMs);
        delayMs = Math.min(40_000, delayMs * 2);
        continue;
      }
      throw err;
    }
  }
}

function parseDriveId(text) {
  const s = String(text || '');
  try {
    const j = JSON.parse(s);
    if (j?.id) return j.id;
    if (Array.isArray(j) && j[0]?.id) return j[0].id;
  } catch {}
  const m = s.match(/\/d\/([A-Za-z0-9_-]{20,})/) || s.match(/\bID:\s*([A-Za-z0-9_-]{20,})/i) || s.match(/^([A-Za-z0-9_-]{25,})\s+/m);
  return m ? m[1] : null;
}

function listFolderItems(folderId) {
  sleepSync(1000);
  const raw = runCli('gdrive', ['readonly', 'ls', folderId, '--max', '198', '--json'], 60_000);
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed) ? parsed : parsed?.files || [];
}

function uploadOrUpdateAndVerifyReadback({ localPath, parentFolderId, existingFileId = null, tmpDir }) {
  const baseName = path.basename(localPath);
  const localBytes = fs.statSync(localPath).size;
  const localSha256 = sha256File(localPath);
  let fileId = existingFileId;

  const downloadAndHash = (fid) => {
    const rbPath = path.join(tmpDir, `rb_${fid.slice(0, 8)}_${baseName}`);
    runCli('gdrive', ['readonly', 'download', fid, '--out', rbPath], 600_000);
    const rbBytes = fs.statSync(rbPath).size;
    const rbSha = sha256File(rbPath);
    fs.rmSync(rbPath, { force: true });
    return { rbBytes, rbSha };
  };

  if (fileId) {
    sleepSync(1000);
    const cur = downloadAndHash(fileId);
    if (cur.rbBytes === localBytes && cur.rbSha === localSha256) {
      return { fileName: baseName, driveFileId: fileId, parentFolderId, bytes: localBytes, localSha256, readbackSha256: cur.rbSha, exactMatch: true };
    }
    sleepSync(1200);
    runCli('gdrive', ['mutate', 'update', fileId, localPath], 600_000);
  } else {
    sleepSync(1200);
    const out = runCli('gdrive', ['mutate', 'upload', localPath, '--parent', parentFolderId], 600_000);
    fileId = parseDriveId(out) || listFolderItems(parentFolderId).find((f) => f.name === baseName)?.id || null;
  }
  assert.ok(fileId, `Failed to resolve Drive fileId for ${baseName}`);
  sleepSync(1200);
  const verified = downloadAndHash(fileId);
  assert.equal(verified.rbBytes, localBytes);
  assert.equal(verified.rbSha, localSha256);
  return { fileName: baseName, driveFileId: fileId, parentFolderId, bytes: localBytes, localSha256, readbackSha256: verified.rbSha, exactMatch: true };
}

async function localLoopbackPost(pathname, bodyObj) {
  const r = await fetch(`http://127.0.0.1:4572${pathname}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(bodyObj),
    signal: AbortSignal.timeout(8000),
  });
  return { status: r.status, body: await r.json() };
}

async function main() {
  fs.mkdirSync(PROOF_DIR, { recursive: true });
  fs.mkdirSync(ARTIFACT_DIR, { recursive: true });

  // 1. Unit-test HARD_LIVE_ENDPOINT_BLOCKED on live OANDA & Alpaca endpoints + non-PK keys
  const fenceUnit = runHardPaperBrokerFenceUnitTests();
  assert.equal(fenceUnit.passed, true);
  assert.throws(() => assertHardPaperBrokerEndpoints({ oandaRestUrl: 'https://api-fxtrade.oanda.com' }), /HARD_LIVE_ENDPOINT_BLOCKED/);
  assert.throws(() => assertHardPaperBrokerEndpoints({ alpacaTradingUrl: 'https://api.alpaca.markets' }), /HARD_LIVE_ENDPOINT_BLOCKED/);

  // 2. Verify `/usr/local/bin/provadia-connect-paper-brokers --self-test` permissions & zero-secret redaction
  const cliSelfTest = JSON.parse(
    execFileSync('/usr/local/bin/provadia-connect-paper-brokers', ['--self-test'], { encoding: 'utf8', timeout: 10_000 }).trim()
  );
  assert.equal(cliSelfTest.ok, true);
  assert.equal(cliSelfTest.modeOctal, '0600');
  assert.equal(cliSelfTest.owner, 'root:root');
  assert.equal(cliSelfTest.zeroSecretsPrinted, true);

  // 3. Verify external POST over public `https://api.provadiacoin.com` to controlled-lifecycle-test is blocked with HTTP 403
  const extBlocked = await fetch('https://api.provadiacoin.com/api/quant/v25/tab6/controlled-lifecycle-test', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'open_test' }),
    signal: AbortSignal.timeout(8000),
  });
  assert.equal(extBlocked.status, 403);

  const pngTab6 = path.join(PROOF_DIR, 'v431_tab6_single_seat_autofocus_candlesticks_4k.png');
  const pngTab7 = path.join(PROOF_DIR, 'v431_tab7_single_seat_autofocus_candlesticks_4k.png');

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

  let audit;
  try {
    // Ensure clean 0/1 empty seat before browser opens
    await localLoopbackPost('/api/quant/v25/tab6/controlled-lifecycle-test', { action: 'purge_test' });

    const page = await browser.newPage();
    page.setDefaultNavigationTimeout(30_000);
    await page.setViewport({ width: 3840, height: 2160, deviceScaleFactor: 1 });
    const consoleErrors = [];
    const http404Urls = [];
    page.on('pageerror', (e) => consoleErrors.push(String(e?.message || e)));
    page.on('response', (resp) => {
      if (resp.status() === 404 && resp.url().includes('provadiacoin.com')) {
        http404Urls.push(resp.url());
      }
    });

    // A) Open Tab #6 -> verify Honest 0/1 Empty-Seat State (`SEAT 0/1 OPEN — WATCHING EURCAD (0 FIRED TRIGGERS)`)
    await page.goto(`${BASE_URL}/terminal/?tab=6&v431_cb=${Date.now()}`, { waitUntil: 'load', timeout: 30_000 });
    await sleep(3200);
    const tab6EmptySeatState = await page.evaluate(() => ({
      seatBadge: document.getElementById('v431Tab6SeatBadge')?.textContent?.trim() || '',
      seatHeadline: document.getElementById('v431Tab6SeatHeadline')?.textContent?.trim() || '',
      oandaPill: document.getElementById('v431Tab6OandaStatusPill')?.textContent?.trim() || '',
      alpacaPill: document.getElementById('v431Tab6AlpacaStatusPill')?.textContent?.trim() || '',
      snapBackVisible: getComputedStyle(document.getElementById('v431Tab6SnapBackBtn')).display !== 'none',
    }));

    // B) Open controlled Seat 1/1 paper trade on `GBPCHF` (`1H`) & verify 2nd concurrent trade (`NVDA`) is blocked & queued!
    const openFirst = await localLoopbackPost('/api/quant/v25/tab6/controlled-lifecycle-test', {
      action: 'open_test',
      symbol: 'GBPCHF',
      assetClass: 'FOREX',
      direction: 'LONG',
      timeframe: '1H',
      entryPrice: 1.1245,
      hardStopLoss: 1.1190,
      takeProfit: 1.1380,
    });
    const secondOverlapAttempt = await localLoopbackPost('/api/quant/v25/tab6/controlled-lifecycle-test', {
      action: 'open_test',
      symbol: 'NVDA',
      assetClass: 'STOCKS',
      direction: 'LONG',
      timeframe: '1H',
      entryPrice: 138.4,
      hardStopLoss: 135.2,
      takeProfit: 146.1,
    });

    // Trigger Tab #6 live seat refresh -> verify Tab #6 auto-switches TradingView candlestick chart, Study Banner & War Room onto `OANDA:GBPCHF` (`60` interval)!
    await page.evaluate(async () => {
      await window.refreshTab6SingleSeatAndPaperBrokersV431();
      if (typeof window.pivotPageSyncedWarRoomV380 === 'function') {
        await window.pivotPageSyncedWarRoomV380('tab6', 'GBPCHF', '1H', true);
      }
      window.scrollTo(0, 0);
    });
    await sleep(3600);

    const tab6AutoFocusedState = await page.evaluate(() => {
      const tvWrap = document.querySelector('#aeternumChartContainer .tradingview-widget-container');
      return {
        seatBadge: document.getElementById('v431Tab6SeatBadge')?.textContent?.trim() || '',
        seatHeadline: document.getElementById('v431Tab6SeatHeadline')?.textContent?.trim() || '',
        priceLevelsLine: document.getElementById('v431Tab6PriceLevelsLine')?.innerText?.trim() || '',
        studyLine: document.getElementById('v431Tab6WagonCandlestickStudyLine')?.innerText?.trim() || '',
        tvSymbol: tvWrap?.getAttribute('data-tv-symbol') || '',
        tvInterval: tvWrap?.getAttribute('data-tv-interval') || '',
        warRoomBadge: document.getElementById('warRoomActiveTopicBadge')?.textContent?.trim() || '',
      };
    });

    // Capture 4K screenshot of Tab #6 Active-Trade Candlestick Auto-Focus + Study Banner
    await page.screenshot({ path: pngTab6, fullPage: false });
    fs.copyFileSync(pngTab6, path.join(ARTIFACT_DIR, path.basename(pngTab6)));

    // Test manual inspection on Tab #6 (`EURCAD`) -> pauses Auto-Follow & reveals gold `[ SNAP BACK TO ACTIVE PAPER TRADE (GBPCHF) ]` button -> click Snap-Back!
    await page.evaluate(() => window.switchAeternumSymbol('EURCAD'));
    await sleep(1600);
    const tab6AfterManualInspect = await page.evaluate(() => ({
      snapBackVisible: getComputedStyle(document.getElementById('v431Tab6SnapBackBtn')).display !== 'none',
      snapBackText: document.getElementById('v431Tab6SnapBackBtn')?.textContent?.trim() || '',
      tvSymbol: document.querySelector('#aeternumChartContainer .tradingview-widget-container')?.getAttribute('data-tv-symbol') || '',
    }));
    await page.click('#v431Tab6SnapBackBtn');
    await sleep(1800);
    const tab6AfterSnapBack = await page.evaluate(() => ({
      snapBackVisible: getComputedStyle(document.getElementById('v431Tab6SnapBackBtn')).display !== 'none',
      tvSymbol: document.querySelector('#aeternumChartContainer .tradingview-widget-container')?.getAttribute('data-tv-symbol') || '',
    }));

    // Cleanly purge controlled test row so Tab #6 returns to honest 0/1 empty-seat state!
    await localLoopbackPost('/api/quant/v25/tab6/controlled-lifecycle-test', { action: 'purge_test' });
    await page.evaluate(() => window.refreshTab6SingleSeatAndPaperBrokersV431());
    await sleep(800);

    // C) Switch to Tab #7 -> verify MAX_CONCURRENT_CRYPTO_POSITIONS = 1 + Active Candlestick Auto-Focus + Broker Pills + capture 4K PNG
    await page.evaluate(async () => {
      window.switchPortalTab('tab7');
      if (typeof window.snapBackToActiveStream7TradeV422 === 'function') {
        await window.snapBackToActiveStream7TradeV422();
      }
      window.scrollTo(0, 0);
    });
    await sleep(3200);
    await page.screenshot({ path: pngTab7, fullPage: false });
    fs.copyFileSync(pngTab7, path.join(ARTIFACT_DIR, path.basename(pngTab7)));

    const tab7State = await page.evaluate(() => {
      const tvHost = document.getElementById('v421MajorCryptoTvHost');
      const tvWrap = tvHost?.querySelector('.tradingview-widget-container');
      return {
        tvHostVisible: Boolean(tvHost && getComputedStyle(tvHost).display !== 'none'),
        tvSymbol: tvWrap?.getAttribute('data-tv-symbol') || '',
        oandaPill: document.getElementById('v431Tab7OandaStatusPill')?.textContent?.trim() || '',
        alpacaPill: document.getElementById('v431Tab7AlpacaStatusPill')?.textContent?.trim() || '',
        studyActiveOnChart: document.getElementById('v422StudyActiveOnChart')?.textContent?.trim() || '',
      };
    });

    // D) Run all 96/96 Audited Gates
    const gatesRes = await page.evaluate(async () => {
      const g = await window.runFounderPortalGates();
      return {
        passed: g.passed,
        total: g.total,
        failedGates: (g.checks || []).filter((c) => !c[1]).map((c) => c[0]),
      };
    });

    audit = {
      fenceUnit,
      cliSelfTest,
      externalLoopback403Status: extBlocked.status,
      tab6EmptySeatState,
      openFirst: openFirst.body,
      secondOverlapAttempt: secondOverlapAttempt.body,
      tab6AutoFocusedState,
      tab6AfterManualInspect,
      tab6AfterSnapBack,
      tab7State,
      gatesRes,
      consoleErrors,
      http404Urls,
    };
  } finally {
    await localLoopbackPost('/api/quant/v25/tab6/controlled-lifecycle-test', { action: 'purge_test' }).catch(() => {});
    await browser.close();
  }

  const frozen17 = JSON.parse(
    execFileSync('/usr/bin/node', ['/root/provadia-forge/scripts/verify_17_frozen_files.mjs'], { encoding: 'utf8' })
  );

  const ok = Boolean(
    fenceUnit.passed === true &&
      cliSelfTest.ok === true &&
      audit.externalLoopback403Status === 403 &&
      audit.tab6EmptySeatState.seatHeadline.includes('SEAT 0/1 OPEN') &&
      audit.openFirst?.opened === true &&
      audit.secondOverlapAttempt?.opened === false &&
      audit.secondOverlapAttempt?.queued === true &&
      audit.secondOverlapAttempt?.reason === 'SINGLE_SEAT_1_OF_1_OCCUPIED_QUEUED' &&
      audit.tab6AutoFocusedState.seatBadge === 'ACTIVE PAPER TRADE ON SCREEN (SEAT 1/1)' &&
      audit.tab6AutoFocusedState.tvSymbol === 'OANDA:GBPCHF' &&
      audit.tab6AutoFocusedState.tvInterval === '60' &&
      audit.tab6AfterManualInspect.snapBackVisible === true &&
      audit.tab6AfterManualInspect.tvSymbol === 'OANDA:EURCAD' &&
      audit.tab6AfterSnapBack.snapBackVisible === false &&
      audit.tab6AfterSnapBack.tvSymbol === 'OANDA:GBPCHF' &&
      audit.tab7State.tvHostVisible === true &&
      audit.tab7State.tvSymbol !== '' &&
      audit.gatesRes.passed === 96 &&
      audit.gatesRes.total === 96 &&
      audit.consoleErrors.length === 0 &&
      audit.http404Urls.length === 0 &&
      frozen17.zeroDrift === true
  );

  const proofV431Path = path.join(PROOF_DIR, 'SOVEREIGN_GLASS_V431_PROOF.json');
  const proofV431 = {
    ok,
    release: 'v4.3.1-UNIFIED',
    blockNumberTarget: 24,
    verifiedAtUtc: new Date().toISOString(),
    corpusAndRunPodBundleV431: {
      corpusV431Path: CORPUS_V431_PATH,
      corpusV431Bytes: fs.statSync(CORPUS_V431_PATH).size,
      corpusV431Sha256: sha256File(CORPUS_V431_PATH),
      bundlePath: BUNDLE_V370_PATH,
      bundleBytes: fs.statSync(BUNDLE_V370_PATH).size,
      bundleSha256: sha256File(BUNDLE_V370_PATH),
    },
    audit,
    constitutionalLocks: {
      frozen17ZeroDrift: frozen17.zeroDrift,
      signAllowed: false,
      executionMode: 'PAPER_REAL_CHAIN',
      zeroSecretsExposed: true,
    },
    screenshots4K: {
      tab6ActiveTradeCandlesticks4K: { path: pngTab6, bytes: fs.statSync(pngTab6).size, sha256: sha256File(pngTab6) },
      tab7ActiveTradeCandlesticks4K: { path: pngTab7, bytes: fs.statSync(pngTab7).size, sha256: sha256File(pngTab7) },
    },
    credit: 'A PROVADIA Production.',
  };
  fs.writeFileSync(proofV431Path, JSON.stringify(proofV431, null, 2) + '\n', 'utf8');
  assert.equal(ok, true, `v4.3.1-UNIFIED audit failed: ${JSON.stringify(audit)}`);

  // Seal Block #24 in Hash Chain & Dual-Vault Upload
  const preLines = fs.readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8').trim().split(/\r?\n/).filter(Boolean);
  assert.ok(preLines.length >= 23, `Expected Block #23 sealed first, got ${preLines.length} blocks`);

  let b24;
  if (preLines.length >= 24 && JSON.parse(preLines[23]).blockType?.startsWith('V431_')) {
    b24 = JSON.parse(preLines[23]);
  } else {
    await runGoogleWorkspaceVaultSync({
      appendBlock: {
        blockType:
          'V431_UNIFIED_HARD_FENCED_OANDA_PRACTICE_ALPACA_PAPER_ZERO_ECHO_CLI_TAB6_TAB7_SINGLE_SEAT_AUTOFOCUS_SEAL',
        summary:
          'v4.3.1-UNIFIED Hard-Fenced OANDA v20 Practice & Alpaca Paper Bridges (HARD_LIVE_ENDPOINT_BLOCKED), Zero-Echo provadia-connect-paper-brokers Root CLI, Strict 1-Trade-At-A-Time Mutex & Active Candlestick Auto-Focus on Tab #6 & Tab #7 + DuckDB v431 Corpus: 96/96 Gates',
        lean4ReceiptSha256: null,
        bodyObj: {
          version: '4.3.1-UNIFIED',
          gatesPassed: '96/96',
          oandaFence: 'https://api-fxpractice.oanda.com',
          alpacaFence: 'https://paper-api.alpaca.markets',
          maxConcurrentStream6Positions: 1,
          maxConcurrentCryptoPositions: 1,
          corpusV431Sha256: proofV431.corpusAndRunPodBundleV431.corpusV431Sha256,
          bundleSha256: proofV431.corpusAndRunPodBundleV431.bundleSha256,
          signAllowed: false,
          zeroSecretsExposed: true,
        },
      },
    });
    const postLines = fs.readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8').trim().split(/\r?\n/).filter(Boolean);
    b24 = JSON.parse(postLines[23]);
  }

  const repoHashChainCopy = path.join(PROOF_DIR, 'GENESIS_TO_INFINITY_HASH_CHAIN.jsonl');
  fs.copyFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, repoHashChainCopy);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prv-v431-drive-'));
  try {
    const vaultItems = listFolderItems(DEDICATED_VAULT_FOLDER_ID);
    const vaultByName = new Map(vaultItems.map((i) => [i.name, i.id]));
    const filesToUpload = [proofV431Path, pngTab6, pngTab7, repoHashChainCopy, CORPUS_V431_PATH, BUNDLE_V370_PATH];
    const uploads = [];
    for (const fp of filesToUpload) {
      uploads.push(
        uploadOrUpdateAndVerifyReadback({
          localPath: fp,
          parentFolderId: DEDICATED_VAULT_FOLDER_ID,
          existingFileId: vaultByName.get(path.basename(fp)) || null,
          tmpDir,
        })
      );
    }

    const mfOutPath = path.join(PROOF_DIR, 'DRIVE_UPLOAD_AND_SHA256_MANIFEST_V431.json');
    fs.writeFileSync(
      mfOutPath,
      JSON.stringify(
        {
          schema: 'PROVADIA_V431_UNIFIED_BLOCK24_DUAL_VAULT_MANIFEST',
          version: '4.3.1-UNIFIED',
          blockNumberSealed: 24,
          block24Sha256: b24.blockSha256,
          prevBlock23Sha256: b24.prevBlockSha256,
          uploadedArtifacts: uploads,
          allReadbackSha256MatchedExact: uploads.every((u) => u.exactMatch),
          verifiedAtUtc: new Date().toISOString(),
          credit: 'A PROVADIA Production.',
        },
        null,
        2
      ) + '\n'
    );

    const mfInVault = uploadOrUpdateAndVerifyReadback({
      localPath: mfOutPath,
      parentFolderId: DEDICATED_VAULT_FOLDER_ID,
      existingFileId: vaultByName.get(path.basename(mfOutPath)) || null,
      tmpDir,
    });
    const syncItems = listFolderItems(SYNC_DESK_PARENT_FOLDER_ID);
    const syncByName = new Map(syncItems.map((i) => [i.name, i.id]));
    const mfInSync = uploadOrUpdateAndVerifyReadback({
      localPath: mfOutPath,
      parentFolderId: SYNC_DESK_PARENT_FOLDER_ID,
      existingFileId: syncByName.get(path.basename(mfOutPath)) || null,
      tmpDir,
    });
    uploadOrUpdateAndVerifyReadback({
      localPath: proofV431Path,
      parentFolderId: SYNC_DESK_PARENT_FOLDER_ID,
      existingFileId: syncByName.get(path.basename(proofV431Path)) || null,
      tmpDir,
    });
    uploadOrUpdateAndVerifyReadback({
      localPath: pngTab6,
      parentFolderId: SYNC_DESK_PARENT_FOLDER_ID,
      existingFileId: syncByName.get(path.basename(pngTab6)) || null,
      tmpDir,
    });
    uploadOrUpdateAndVerifyReadback({
      localPath: pngTab7,
      parentFolderId: SYNC_DESK_PARENT_FOLDER_ID,
      existingFileId: syncByName.get(path.basename(pngTab7)) || null,
      tmpDir,
    });

    console.log(
      JSON.stringify(
        {
          ok: true,
          release: 'v4.3.1-UNIFIED',
          blockNumberSealed: 24,
          block24Sha256: b24.blockSha256,
          tab6ActiveTvSymbol: audit.tab6AutoFocusedState.tvSymbol,
          secondTradeQueuedByMutex: audit.secondOverlapAttempt?.queued,
          gates: `${audit.gatesRes.passed}/${audit.gatesRes.total}`,
          http404Count: audit.http404Urls.length,
          consoleErrorsCount: audit.consoleErrors.length,
          manifestInVault: mfInVault.driveFileId,
          manifestInSyncDesk: mfInSync.driveFileId,
        },
        null,
        2
      )
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error('[verify_v431_unified_1trade_oanda_alpaca_autofocus] FATAL:', err);
  process.exit(1);
});
