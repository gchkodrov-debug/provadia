#!/usr/bin/env node
/**
 * PROVADIA Sovereign Glass v4.2.2 — Surgical Tab #7 Active-Trade Candlestick Auto-Focus & Pattern Study Verifier.
 * Verifies against live https://provadiacoin.com/terminal/?tab=7:
 *  1) AUTO-FOLLOW ACTIVE STREAM-7 TRADE: ON by default -> renders real tv.js TradingView candlestick chart (e.g. COINBASE:SOLUSD), NOT PROVADIA/SOL DexScreener iframe!
 *  2) Live "Why In This Trade & Candlestick Pattern Study" Strip above chart displays ACTIVE ON CHART, PRICE LEVELS, Close Structure, Trigger Pattern & Candle Body, Why Entered & Invalidation.
 *  3) Clicking BTC -> COINBASE:BTCUSD, BONK -> BINANCE:BONKUSDT (5m), ★ PROVADIA COIN -> DexScreener File 195 embed, and [ SNAP BACK TO ACTIVE TRADE ] -> snaps back immediately.
 *  4) 93/93 gates pass, 0 console errors, 0 HTTP 404s, 17/17 frozen files zeroDrift: true, and uploads SOVEREIGN_GLASS_V422_PROOF.json + v422_tab7_active_trade_candlesticks_live_4k.png to Google Drive Sync Desk.
 * A PROVADIA Production.
 */

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { SYNC_DESK_PARENT_FOLDER_ID } from '../server/quant_v29/google_workspace_and_macro_bridge.mjs';

const require = createRequire('/root/anchor-gate/rig/node_modules/');
const puppeteer = require('puppeteer-core');

const CHROME_BIN = '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome';
const BASE_URL = (process.env.V422_TARGET_ORIGIN || 'https://provadiacoin.com').replace(/\/+$/, '');
const PROOF_DIR = '/root/provadia-forge/proofs/v25_quant';
const ARTIFACT_DIR = '/root/.gemini/antigravity-cli/brain/ae674b5f-7a32-4a67-9a9e-effe32fdb8f5';
const DEDICATED_VAULT_FOLDER_ID = '1-1cgr51Q7ZZLumAGz6IVc0_qI0QjQvpG';

const sha256File = (fp) => crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sleepSync = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

function runCli(bin, args, timeoutMs = 300_000) {
  let delayMs = 3500;
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      return execFileSync(bin, args, { encoding: 'utf8', timeout: timeoutMs, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
    } catch (err) {
      const msg = `${err?.stderr || ''} ${err?.stdout || ''} ${err?.message || ''}`;
      if (attempt < 5 && /RATE_LIMIT_EXCEEDED|rateLimitExceeded|userRateLimitExceeded|Quota exceeded/i.test(msg)) {
        sleepSync(delayMs);
        delayMs = Math.min(30_000, delayMs * 2);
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
    runCli('gdrive', ['readonly', 'download', fid, '--out', rbPath], 300_000);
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
    runCli('gdrive', ['mutate', 'update', fileId, localPath], 300_000);
  } else {
    sleepSync(1200);
    const out = runCli('gdrive', ['mutate', 'upload', localPath, '--parent', parentFolderId], 300_000);
    fileId = parseDriveId(out) || listFolderItems(parentFolderId).find((f) => f.name === baseName)?.id || null;
  }
  assert.ok(fileId, `Failed to resolve Drive fileId for ${baseName}`);
  sleepSync(1200);
  const verified = downloadAndHash(fileId);
  assert.equal(verified.rbBytes, localBytes);
  assert.equal(verified.rbSha, localSha256);
  return { fileName: baseName, driveFileId: fileId, parentFolderId, bytes: localBytes, localSha256, readbackSha256: verified.rbSha, exactMatch: true };
}

async function main() {
  fs.mkdirSync(PROOF_DIR, { recursive: true });
  fs.mkdirSync(ARTIFACT_DIR, { recursive: true });
  const pngPath = path.join(PROOF_DIR, 'v422_tab7_active_trade_candlesticks_live_4k.png');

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

    // 1. Open Tab #7 directly (`?tab=7`) -> Auto-Follow ON by default -> Must mount active Stream-7 TradingView chart (NOT PROVADIA DexScreener!)
    await page.goto(`${BASE_URL}/terminal/?tab=7&v422_cb=${Date.now()}`, { waitUntil: 'load', timeout: 30_000 });
    await sleep(3500);
    await page.evaluate(async () => {
      if (typeof window.pivotPageSyncedWarRoomV380 === 'function') {
        await window.pivotPageSyncedWarRoomV380('tab7', window.__V421_ACTIVE_CRYPTO_KEY || 'SOL', window.__V422_ACTIVE_CRYPTO_TF || '4H', true);
      }
    });
    await sleep(2200);

    const readTab7ChartState = () =>
      page.evaluate(() => {
        const tvHost = document.getElementById('v421MajorCryptoTvHost');
        const dexHost = document.getElementById('provadiaCoinLiveChartHostV390');
        const tvWrap = tvHost?.querySelector('.tradingview-widget-container');
        const tvIframe = tvHost?.querySelector('iframe');
        const dexIframe = document.getElementById('provadiaCoinChartIframeV390');
        const snapBtn = document.getElementById('v422SnapBackActiveTradeBtn');
        return {
          autoFollowBtnText: document.getElementById('v422AutoFollowToggleBtn')?.textContent?.trim() || '',
          snapBackVisible: Boolean(snapBtn && getComputedStyle(snapBtn).display !== 'none'),
          snapBackText: snapBtn?.textContent?.trim() || '',
          sectionTitle: document.getElementById('v422Tab7ChartSectionTitle')?.textContent?.trim() || '',
          tvHostVisible: Boolean(tvHost && getComputedStyle(tvHost).display !== 'none'),
          dexHostVisible: Boolean(dexHost && getComputedStyle(dexHost).display !== 'none'),
          tvSymbol: tvWrap?.getAttribute('data-tv-symbol') || '',
          tvInterval: tvWrap?.getAttribute('data-tv-interval') || '',
          tvIframePresent: Boolean(tvIframe),
          dexIframeSrc: dexIframe?.getAttribute('src') || '',
          studyActiveOnChart: document.getElementById('v422StudyActiveOnChart')?.textContent?.trim() || '',
          studyPriceLevels: document.getElementById('v422StudyPriceLevelsLine')?.innerText?.trim() || '',
          studyCloseStructure: document.getElementById('v422StudyCloseStructure')?.textContent?.trim() || '',
          studyTriggerPattern: document.getElementById('v422StudyTriggerPattern')?.textContent?.trim() || '',
          studyWhyAndInvalidation: document.getElementById('v422StudyWhyAndInvalidation')?.textContent?.trim() || '',
          timeframeButtonsCount: document.querySelectorAll('#v422Tab7TimeframeBar button').length,
        };
      });

    const initialAutoFollowState = await readTab7ChartState();

    // Capture 4K screenshot right on the live active-trade TradingView candlestick chart (`COINBASE:SOLUSD` + EMA 50/100 + Pattern Study Bar)
    await page.screenshot({ path: pngPath, fullPage: false });
    fs.copyFileSync(pngPath, path.join(ARTIFACT_DIR, path.basename(pngPath)));

    // 2. Click `BTC` button -> switches immediately to `COINBASE:BTCUSD`, pauses Auto-Follow, displays gold `[ SNAP BACK TO ACTIVE TRADE ]`
    await page.click('#v421CryptoUniverseBar button[data-crypto-key="BTC"]');
    await sleep(2200);
    const afterClickBtc = await readTab7ChartState();

    // 3. Click `BONK` button -> switches immediately to `BINANCE:BONKUSDT` (`5m` FAST_SCALP)
    await page.click('#v421CryptoUniverseBar button[data-crypto-key="BONK"]');
    await sleep(2200);
    const afterClickBonk = await readTab7ChartState();

    // 4. Click `★ PROVADIA COIN` -> switches cleanly to Official File 195 DexScreener candlestick embed
    await page.click('#v421CryptoUniverseBar button[data-crypto-key="PROVADIA"]');
    await sleep(1800);
    const afterClickProvadia = await readTab7ChartState();

    // 5. Click gold `[ SNAP BACK TO ACTIVE TRADE ]` -> snaps back immediately to active Stream-7 TradingView candlestick chart + Auto-Follow ON
    await page.click('#v422SnapBackActiveTradeBtn');
    await sleep(2500);
    const afterSnapBack = await readTab7ChartState();

    // 6. Verify all 93/93 gates remain intact
    const gatesRes = await page.evaluate(async () => {
      const g = await window.runFounderPortalGates();
      return {
        passedCount: g.passed,
        totalCount: g.total,
        failedGates: (g.checks || []).filter((c) => !c[1]).map((c) => c[0]),
      };
    });

    audit = {
      initialAutoFollowState,
      afterClickBtc,
      afterClickBonk,
      afterClickProvadia,
      afterSnapBack,
      gatesRes,
      consoleErrors,
      http404Urls,
    };
  } finally {
    await browser.close();
  }

  const frozen17 = JSON.parse(
    execFileSync('/usr/bin/node', ['/root/provadia-forge/scripts/verify_17_frozen_files.mjs'], { encoding: 'utf8' })
  );

  const ok = Boolean(
    audit.initialAutoFollowState.autoFollowBtnText.includes('AUTO-FOLLOW ACTIVE STREAM-7 TRADE: ON') &&
      audit.initialAutoFollowState.tvHostVisible === true &&
      audit.initialAutoFollowState.dexHostVisible === false &&
      audit.initialAutoFollowState.tvSymbol !== '' &&
      !audit.initialAutoFollowState.tvSymbol.includes('PROVADIA') &&
      audit.initialAutoFollowState.tvIframePresent === true &&
      audit.initialAutoFollowState.timeframeButtonsCount === 6 &&
      audit.initialAutoFollowState.studyPriceLevels.includes('Entry:') &&
      audit.initialAutoFollowState.studyPriceLevels.includes('Hard Stop-Loss:') &&
      audit.initialAutoFollowState.studyCloseStructure.length > 15 &&
      audit.initialAutoFollowState.studyTriggerPattern.includes('Body') &&
      audit.initialAutoFollowState.studyWhyAndInvalidation.includes('Invalidation:') &&
      audit.afterClickBtc.tvHostVisible === true &&
      audit.afterClickBtc.dexHostVisible === false &&
      audit.afterClickBtc.tvSymbol === 'COINBASE:BTCUSD' &&
      audit.afterClickBtc.snapBackVisible === true &&
      audit.afterClickBonk.tvHostVisible === true &&
      audit.afterClickBonk.dexHostVisible === false &&
      audit.afterClickBonk.tvSymbol === 'BINANCE:BONKUSDT' &&
      audit.afterClickBonk.tvInterval === '5' &&
      audit.afterClickProvadia.tvHostVisible === false &&
      audit.afterClickProvadia.dexHostVisible === true &&
      audit.afterClickProvadia.dexIframeSrc.includes('2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY') &&
      audit.afterClickProvadia.snapBackVisible === true &&
      audit.afterSnapBack.autoFollowBtnText.includes('AUTO-FOLLOW ACTIVE STREAM-7 TRADE: ON') &&
      audit.afterSnapBack.tvHostVisible === true &&
      audit.afterSnapBack.dexHostVisible === false &&
      audit.afterSnapBack.snapBackVisible === false &&
      audit.gatesRes.passedCount === 93 &&
      audit.gatesRes.totalCount === 93 &&
      audit.consoleErrors.length === 0 &&
      audit.http404Urls.length === 0 &&
      frozen17.zeroDrift === true
  );

  const proofPath = path.join(PROOF_DIR, 'SOVEREIGN_GLASS_V422_PROOF.json');
  const proofDoc = {
    ok,
    release: 'v4.2.2',
    verifiedAtUtc: new Date().toISOString(),
    targetOrigin: BASE_URL,
    tab7ActiveTradeCandlestickAudit: audit,
    constitutionalLocks: {
      frozen17ZeroDrift: frozen17.zeroDrift,
      signAllowed: false,
      executionMode: 'PAPER_REAL_CHAIN',
    },
    screenshot4K: {
      path: pngPath,
      bytes: fs.statSync(pngPath).size,
      sha256: sha256File(pngPath),
    },
    credit: 'A PROVADIA Production.',
  };
  fs.writeFileSync(proofPath, JSON.stringify(proofDoc, null, 2) + '\n', 'utf8');
  assert.equal(ok, true, `v4.2.2 audit failed: ${JSON.stringify(audit)}`);

  // Upload SOVEREIGN_GLASS_V422_PROOF.json + v422_tab7_active_trade_candlesticks_live_4k.png to Google Drive Sync Desk & Vault
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prv-v422-drive-'));
  try {
    const syncItems = listFolderItems(SYNC_DESK_PARENT_FOLDER_ID);
    const syncByName = new Map(syncItems.map((i) => [i.name, i.id]));
    const vaultItems = listFolderItems(DEDICATED_VAULT_FOLDER_ID);
    const vaultByName = new Map(vaultItems.map((i) => [i.name, i.id]));

    const upProofSync = uploadOrUpdateAndVerifyReadback({
      localPath: proofPath,
      parentFolderId: SYNC_DESK_PARENT_FOLDER_ID,
      existingFileId: syncByName.get(path.basename(proofPath)) || null,
      tmpDir,
    });
    const upPngSync = uploadOrUpdateAndVerifyReadback({
      localPath: pngPath,
      parentFolderId: SYNC_DESK_PARENT_FOLDER_ID,
      existingFileId: syncByName.get(path.basename(pngPath)) || null,
      tmpDir,
    });
    const upProofVault = uploadOrUpdateAndVerifyReadback({
      localPath: proofPath,
      parentFolderId: DEDICATED_VAULT_FOLDER_ID,
      existingFileId: vaultByName.get(path.basename(proofPath)) || null,
      tmpDir,
    });
    const upPngVault = uploadOrUpdateAndVerifyReadback({
      localPath: pngPath,
      parentFolderId: DEDICATED_VAULT_FOLDER_ID,
      existingFileId: vaultByName.get(path.basename(pngPath)) || null,
      tmpDir,
    });

    console.log(
      JSON.stringify(
        {
          ok: true,
          release: 'v4.2.2',
          initialTvSymbol: audit.initialAutoFollowState.tvSymbol,
          btcTvSymbol: audit.afterClickBtc.tvSymbol,
          bonkTvSymbol: audit.afterClickBonk.tvSymbol,
          provadiaDexActive: audit.afterClickProvadia.dexHostVisible,
          snapBackTvSymbol: audit.afterSnapBack.tvSymbol,
          gates: `${audit.gatesRes.passedCount}/${audit.gatesRes.totalCount}`,
          consoleErrorsCount: audit.consoleErrors.length,
          http404Count: audit.http404Urls.length,
          frozen17ZeroDrift: frozen17.zeroDrift,
          driveSyncDeskUploads: { proofId: upProofSync.driveFileId, pngId: upPngSync.driveFileId },
          driveVaultUploads: { proofId: upProofVault.driveFileId, pngId: upPngVault.driveFileId },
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
  console.error('[verify_v422_tab7_active_trade_candlesticks] FATAL:', err);
  process.exit(1);
});
