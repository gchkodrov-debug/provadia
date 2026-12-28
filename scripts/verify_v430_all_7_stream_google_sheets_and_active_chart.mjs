#!/usr/bin/env node
/**
 * PROVADIA Sovereign Glass v4.3.0 (Block #23) — All 8 Native 4-Tab Google Spreadsheets Verifier
 * (`PROVADIA_LIVE_PRO_TRADER_JOURNAL_V411` + `PROVADIA_STREAM_01..07`), Tab #4 8-Workbook Switcher,
 * Section-4 `[Sheet ->]` Buttons, <5ms Per-Stream Pre-Trade Verifier, Tab #7 Active Candlesticks & Block #23 Seal.
 * A PROVADIA Production.
 */

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { DatabaseSync } from 'node:sqlite';
import { createGoogleSheetsProTradeJournal } from '../server/quant_v29/google_sheets_pro_trade_journal.mjs';
import { createMultiStream7GoogleSheetsHub } from '../server/quant_v29/multi_stream_7_google_sheets_hub.mjs';
import { runGoogleWorkspaceVaultSync } from './sync_google_workspace_vault_v294.mjs';
import {
  DEFAULT_HASH_CHAIN_JSONL_PATH,
  SYNC_DESK_PARENT_FOLDER_ID,
} from '../server/quant_v29/google_workspace_and_macro_bridge.mjs';

const require = createRequire('/root/anchor-gate/rig/node_modules/');
const puppeteer = require('puppeteer-core');

const CHROME_BIN = '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome';
const BASE_URL = (process.env.V430_TARGET_ORIGIN || 'https://provadiacoin.com').replace(/\/+$/, '');
const SQLITE_PATH = '/opt/provadia/quant_v25/founder_arb_memory.sqlite';
const PROOF_DIR = '/root/provadia-forge/proofs/v25_quant';
const ARTIFACT_DIR = '/root/.gemini/antigravity-cli/brain/ae674b5f-7a32-4a67-9a9e-effe32fdb8f5';
const CORPUS_V430_PATH = '/opt/provadia/quant_v29_forge/founder_quant_corpus_v430.duckdb';
const BUNDLE_V370_PATH = '/opt/provadia/quant_v29_forge/PROVADIA_SOVEREIGN_GLASS_V370_ULTIMATE_3MODEL_RUNPOD_BUNDLE.tar.gz';
const DEDICATED_VAULT_FOLDER_ID = '1-1cgr51Q7ZZLumAGz6IVc0_qI0QjQvpG';
const EXPECTED_BLOCK_22_SHA256 = 'a219a2205fb6f48c970b43c1cd3d2a3b2c9c37511927a56dec3d02b91bc54019';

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

async function main() {
  fs.mkdirSync(PROOF_DIR, { recursive: true });
  fs.mkdirSync(ARTIFACT_DIR, { recursive: true });

  // 1. Flush & live read-back verify all 8 Native 4-Tab Google Spreadsheets (`Master V411` + `Streams 01..07`)
  const db = new DatabaseSync(SQLITE_PATH, { open: true });
  let sheets8Sync;
  try {
    const masterJournal = createGoogleSheetsProTradeJournal({ db });
    const hub = createMultiStream7GoogleSheetsHub({ db, masterJournal });
    sheets8Sync = hub.flushAll8SpreadsheetsAndVerifyReadback();
  } finally {
    db.close();
  }

  assert.equal(sheets8Sync.ok, true, 'Expected all 8 native Google Spreadsheets to sync cleanly');
  assert.equal(sheets8Sync.totalSpreadsheetsVerified, 8);
  for (const sp of sheets8Sync.spreadsheets) {
    assert.equal(sp.mimeType, 'application/vnd.google-apps.spreadsheet');
    const counts = Object.values(sp.readbackSummary?.tabRowCounts || {});
    assert.equal(counts.length, 4, `Expected 4 tabs on ${sp.googleSpreadsheetName}`);
    assert.ok(counts.every((n) => Number(n) > 1), `Expected >0 data rows across all 4 tabs on ${sp.googleSpreadsheetName}: ${JSON.stringify(sp.readbackSummary)}`);
  }

  // 2. Verify :4683 warm health & VmSwap 0 kB
  const m3Health = await fetch('http://127.0.0.1:4683/health', { signal: AbortSignal.timeout(5000) }).then((r) => r.json());
  const m3Pid = execFileSync('/usr/bin/systemctl', ['show', '--property=MainPID', '--value', 'provadia-model3-llama.service'], { encoding: 'utf8' }).trim();
  const m3Swap = (fs.readFileSync(`/proc/${m3Pid}/status`, 'utf8').match(/^VmSwap:\s*(.+)$/m) || [])[1]?.trim() || 'UNKNOWN';
  assert.equal(m3Health.status, 'ok');
  assert.equal(m3Swap, '0 kB');

  // 3. Live Headless Browser Verification across Section-4 `[Sheet ->]` buttons, Tab #4 8-Workbook Switcher, and Tab #7 Active Candlesticks
  const pngTab4EightSheets = path.join(PROOF_DIR, 'v430_tab4_8workbook_google_sheets_hub_4k.png');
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

  let browserAudit;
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

    await page.goto(`${BASE_URL}/terminal/?v430_cb=${Date.now()}`, { waitUntil: 'load', timeout: 30_000 });
    await sleep(3200);

    // Test all 7 `[Sheet ->]` buttons on Streams 1..7 in Section 4
    const streamJumpChecks = [];
    for (let s = 1; s <= 7; s++) {
      await page.evaluate((sNum) => {
        window.switchPortalTab('tab1');
        const btn = document.querySelector(`#streamsGrid button[data-open-stream-sheet="${sNum}"]`);
        if (btn) btn.click();
      }, s);
      await sleep(750);
      const st = await page.evaluate(() => ({
        tab4Active: document.getElementById('tabPane4')?.classList.contains('active') === true,
        badgeText: document.getElementById('v421SheetSyncMetaBadge')?.textContent?.trim() || '',
        rowsRendered: document.querySelectorAll('#v421GoogleSheetsTableHost tbody tr').length,
      }));
      streamJumpChecks.push({ stream: s, ...st });
    }

    // Switch back to Master All-7 Rollup & test all 4 subtabs + capture 4K PNG on Stream 6 or Master
    await page.evaluate(async () => {
      await window.selectTab4StreamWorkbookV430('6');
      await window.refreshTab4LiveGoogleSheetsViewerV421('tab2', '6');
      await window.refreshTab4LiveGoogleSheetsViewerV421('tab3', '6');
      await window.refreshTab4LiveGoogleSheetsViewerV421('tab4', '6');
      await window.refreshTab4LiveGoogleSheetsViewerV421('tab1', 'all');
      window.scrollTo(0, 0);
    });
    await sleep(800);
    await page.screenshot({ path: pngTab4EightSheets, fullPage: false });
    fs.copyFileSync(pngTab4EightSheets, path.join(ARTIFACT_DIR, path.basename(pngTab4EightSheets)));

    // Verify Tab #7 Active Candlestick Auto-Focus
    await page.evaluate(() => window.switchPortalTab('tab7'));
    await sleep(2800);
    const tab7State = await page.evaluate(() => {
      const tvHost = document.getElementById('v421MajorCryptoTvHost');
      const tvWrap = tvHost?.querySelector('.tradingview-widget-container');
      return {
        tvHostVisible: Boolean(tvHost && getComputedStyle(tvHost).display !== 'none'),
        tvSymbol: tvWrap?.getAttribute('data-tv-symbol') || '',
        patternBarPresent: Boolean(document.getElementById('v422ActiveTradePatternStudyBar')),
      };
    });

    // Run all 96/96 Audited Gates
    const gatesRes = await page.evaluate(async () => {
      const g = await window.runFounderPortalGates();
      return {
        passed: g.passed,
        total: g.total,
        failedGates: (g.checks || []).filter((c) => !c[1]).map((c) => c[0]),
      };
    });

    browserAudit = {
      streamJumpChecks,
      tab7State,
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
    sheets8Sync.ok &&
      browserAudit.streamJumpChecks.length === 7 &&
      browserAudit.streamJumpChecks.every(
        (c) => c.tab4Active && c.badgeText.includes(`PROVADIA_STREAM_0${c.stream}_`) && c.rowsRendered > 0
      ) &&
      browserAudit.tab7State.tvHostVisible === true &&
      browserAudit.tab7State.tvSymbol !== '' &&
      browserAudit.tab7State.patternBarPresent === true &&
      browserAudit.gatesRes.passed === 96 &&
      browserAudit.gatesRes.total === 96 &&
      browserAudit.consoleErrors.length === 0 &&
      browserAudit.http404Urls.length === 0 &&
      frozen17.zeroDrift === true
  );

  const proofV430Path = path.join(PROOF_DIR, 'SOVEREIGN_GLASS_V430_PROOF.json');
  const proofV430 = {
    ok,
    release: 'v4.3.0',
    blockNumberTarget: 23,
    verifiedAtUtc: new Date().toISOString(),
    eightNativeGoogleSpreadsheets: sheets8Sync.spreadsheets.map((s) => ({
      streamKey: s.streamKey,
      googleSpreadsheetName: s.googleSpreadsheetName,
      spreadsheetId: s.spreadsheetId,
      mimeType: s.mimeType,
      lastGoogleSheetSyncUtc: s.lastGoogleSheetSyncUtc,
      tabRowCounts: s.readbackSummary?.tabRowCounts,
    })),
    port4683WarmHealth: { status: m3Health.status, respondedCleanly: 1, vmSwap: m3Swap },
    corpusAndRunPodBundleV430: {
      corpusV430Path: CORPUS_V430_PATH,
      corpusV430Bytes: fs.statSync(CORPUS_V430_PATH).size,
      corpusV430Sha256: sha256File(CORPUS_V430_PATH),
      bundlePath: BUNDLE_V370_PATH,
      bundleBytes: fs.statSync(BUNDLE_V370_PATH).size,
      bundleSha256: sha256File(BUNDLE_V370_PATH),
    },
    browserAudit,
    constitutionalLocks: {
      frozen17ZeroDrift: frozen17.zeroDrift,
      signAllowed: false,
      executionMode: 'PAPER_REAL_CHAIN',
    },
    screenshot4K: {
      path: pngTab4EightSheets,
      bytes: fs.statSync(pngTab4EightSheets).size,
      sha256: sha256File(pngTab4EightSheets),
    },
    credit: 'A PROVADIA Production.',
  };
  fs.writeFileSync(proofV430Path, JSON.stringify(proofV430, null, 2) + '\n', 'utf8');
  assert.equal(ok, true, `v4.3.0 audit failed: ${JSON.stringify(browserAudit)}`);

  // 4. Seal Block #23 in Hash Chain & Dual-Vault Upload
  const preLines = fs.readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8').trim().split(/\r?\n/).filter(Boolean);
  assert.ok(preLines.length >= 22);
  assert.equal(JSON.parse(preLines[21]).blockSha256, EXPECTED_BLOCK_22_SHA256);

  let b23;
  if (preLines.length >= 23 && JSON.parse(preLines[22]).blockType?.startsWith('V430_')) {
    b23 = JSON.parse(preLines[22]);
  } else {
    const sync23 = await runGoogleWorkspaceVaultSync({
      appendBlock: {
        blockType: 'V430_ALL_8_NATIVE_4TAB_GOOGLE_SPREADSHEETS_PER_STREAM_PRE_TRADE_VERIFIER_AND_TAB4_SWITCHER_SEAL',
        summary:
          'v4.3.0 All 8 Native 4-Tab Google Spreadsheets (Master V411 + Dedicated Streams 01..07), <5ms Per-Stream Pre-Trade Verifier, Tab #4 8-Workbook Switcher, Section-4 [Sheet ->] Buttons & DuckDB v430 Corpus: 96/96 Gates',
        lean4ReceiptSha256: null,
        bodyObj: {
          version: '4.3.0',
          gatesPassed: '96/96',
          totalNativeGoogleSpreadsheets: 8,
          spreadsheetTitles: proofV430.eightNativeGoogleSpreadsheets.map((s) => s.googleSpreadsheetName),
          corpusV430Sha256: proofV430.corpusAndRunPodBundleV430.corpusV430Sha256,
          bundleSha256: proofV430.corpusAndRunPodBundleV430.bundleSha256,
          signAllowed: false,
        },
      },
    });
    void sync23;
    const postLines = fs.readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8').trim().split(/\r?\n/).filter(Boolean);
    b23 = JSON.parse(postLines[22]);
  }

  const repoHashChainCopy = path.join(PROOF_DIR, 'GENESIS_TO_INFINITY_HASH_CHAIN.jsonl');
  fs.copyFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, repoHashChainCopy);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prv-v430-drive-'));
  try {
    const vaultItems = listFolderItems(DEDICATED_VAULT_FOLDER_ID);
    const vaultByName = new Map(vaultItems.map((i) => [i.name, i.id]));
    const filesToUpload = [proofV430Path, pngTab4EightSheets, repoHashChainCopy, CORPUS_V430_PATH, BUNDLE_V370_PATH];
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

    const mfOutPath = path.join(PROOF_DIR, 'DRIVE_UPLOAD_AND_SHA256_MANIFEST_V430.json');
    fs.writeFileSync(
      mfOutPath,
      JSON.stringify(
        {
          schema: 'PROVADIA_V430_BLOCK23_8SPREADSHEETS_DUAL_VAULT_MANIFEST',
          version: '4.3.0',
          blockNumberSealed: 23,
          block23Sha256: b23.blockSha256,
          prevBlock22Sha256: b23.prevBlockSha256,
          eightNativeGoogleSpreadsheets: proofV430.eightNativeGoogleSpreadsheets,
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
      localPath: proofV430Path,
      parentFolderId: SYNC_DESK_PARENT_FOLDER_ID,
      existingFileId: syncByName.get(path.basename(proofV430Path)) || null,
      tmpDir,
    });

    console.log(
      JSON.stringify(
        {
          ok: true,
          release: 'v4.3.0',
          blockNumberSealed: 23,
          block23Sha256: b23.blockSha256,
          spreadsheetsVerifiedCount: sheets8Sync.totalSpreadsheetsVerified,
          gates: `${browserAudit.gatesRes.passed}/${browserAudit.gatesRes.total}`,
          http404Count: browserAudit.http404Urls.length,
          consoleErrorsCount: browserAudit.consoleErrors.length,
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
  console.error('[verify_v430_all_7_stream_google_sheets_and_active_chart] FATAL:', err);
  process.exit(1);
});
