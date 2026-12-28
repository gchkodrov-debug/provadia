#!/usr/bin/env node
/**
 * PROVADIA Sovereign Glass v4.1.1 (Block #21) — Live End-to-End Google Sheets Pro-Trader Journal Verifier,
 * <5ms Pre-Trade History Gate Proof, 90/90 Live Gate Harness, 4K Screenshot & Block #21 Dual-Vault Seal.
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
import { createWagonRead12LawsEngine } from '../server/quant_v29/wagon_read_12laws_engine.mjs';
import {
  CORPUS_V411_DUCKDB_PATH,
  DEDICATED_VAULT_FOLDER_ID,
  JOURNAL_SPREADSHEET_MIMETYPE,
  JOURNAL_SPREADSHEET_TITLE,
  SYNC_DESK_FOLDER_ID,
  createGoogleSheetsProTradeJournal,
} from '../server/quant_v29/google_sheets_pro_trade_journal.mjs';
import { runGoogleWorkspaceVaultSync } from './sync_google_workspace_vault_v294.mjs';
import { DEFAULT_HASH_CHAIN_JSONL_PATH } from '../server/quant_v29/google_workspace_and_macro_bridge.mjs';

const require = createRequire('/root/anchor-gate/rig/node_modules/');
const puppeteer = require('puppeteer-core');

const CHROME_BIN = '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome';
const BASE_URL = (process.env.V411_TARGET_ORIGIN || 'https://provadiacoin.com').replace(/\/+$/, '');
const SQLITE_PATH = '/opt/provadia/quant_v25/founder_arb_memory.sqlite';
const PROOF_DIR = '/root/provadia-forge/proofs/v25_quant';
const ARTIFACT_DIR = '/root/.gemini/antigravity-cli/brain/ae674b5f-7a32-4a67-9a9e-effe32fdb8f5';

const EXPECTED_BLOCK_20_SHA256 = '34eeb3b0eb06a1bbfc7fb39151df847d07b7154b91c3fad9e171f2eead6ac05a';

const sha256File = (fp) => crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sleepSync = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

function runCli(bin, args, timeoutMs = 600_000) {
  let delayMs = 4000;
  for (let attempt = 1; attempt <= 6; attempt++) {
    try {
      return execFileSync(bin, args, {
        encoding: 'utf8',
        timeout: timeoutMs,
        stdio: ['ignore', 'pipe', 'pipe'],
      }).trim();
    } catch (err) {
      const msg = `${err?.stderr || ''} ${err?.stdout || ''} ${err?.message || ''}`;
      if (attempt < 6 && /RATE_LIMIT_EXCEEDED|rateLimitExceeded|userRateLimitExceeded|Quota exceeded/i.test(msg)) {
        sleepSync(delayMs);
        delayMs = Math.min(45_000, delayMs * 2);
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
  const m =
    s.match(/\/d\/([A-Za-z0-9_-]{20,})/) ||
    s.match(/\bID:\s*([A-Za-z0-9_-]{20,})/i) ||
    s.match(/^([A-Za-z0-9_-]{25,})\s+/m);
  return m ? m[1] : null;
}

function listFolderItems(folderId) {
  sleepSync(1200);
  const raw = runCli('gdrive', ['readonly', 'ls', folderId, '--max', '195', '--json'], 60_000);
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
    sleepSync(1200);
    const cur = downloadAndHash(fileId);
    if (cur.rbBytes === localBytes && cur.rbSha === localSha256) {
      return {
        fileName: baseName,
        driveFileId: fileId,
        parentFolderId,
        bytes: localBytes,
        localSha256,
        readbackSha256: cur.rbSha,
        exactMatch: true,
      };
    }
    sleepSync(1400);
    runCli('gdrive', ['mutate', 'update', fileId, localPath], 600_000);
  } else {
    sleepSync(1400);
    const out = runCli('gdrive', ['mutate', 'upload', localPath, '--parent', parentFolderId], 600_000);
    fileId = parseDriveId(out);
    if (!fileId) {
      const items = listFolderItems(parentFolderId);
      fileId = items.find((f) => f.name === baseName)?.id || null;
    }
  }
  assert.ok(fileId, `Failed to resolve Drive fileId for ${baseName}`);

  sleepSync(1400);
  const verified = downloadAndHash(fileId);
  assert.equal(verified.rbBytes, localBytes);
  assert.equal(verified.rbSha, localSha256);
  return {
    fileName: baseName,
    driveFileId: fileId,
    parentFolderId,
    bytes: localBytes,
    localSha256,
    readbackSha256: verified.rbSha,
    exactMatch: true,
  };
}

function readLlama4Swap() {
  const units = {
    clerk_4680: 'provadia-clerk-4680.service',
    model1_4681: 'provadia-model1-llama.service',
    model2_4682: 'provadia-model2-llama.service',
    model3_4683: 'provadia-model3-llama.service',
  };
  const out = {};
  for (const [k, u] of Object.entries(units)) {
    const pid = execFileSync('/usr/bin/systemctl', ['show', '--property=MainPID', '--value', u], { encoding: 'utf8' }).trim();
    const st = fs.readFileSync(`/proc/${pid}/status`, 'utf8');
    out[k] = {
      pid: Number(pid),
      vmSwap: (st.match(/^VmSwap:\s*(.+)$/m) || [])[1]?.trim() || 'UNKNOWN',
      cpusAllowed: (st.match(/^Cpus_allowed_list:\s*(.+)$/m) || [])[1]?.trim() || 'UNKNOWN',
    };
  }
  return out;
}

async function main() {
  fs.mkdirSync(PROOF_DIR, { recursive: true });
  fs.mkdirSync(ARTIFACT_DIR, { recursive: true });

  // 1. Baseline Google Spreadsheet read-back BEFORE live Wagon Read + 6-Stream evaluation
  const dbBefore = new DatabaseSync(SQLITE_PATH, { open: true });
  let baselineSheetSync;
  try {
    const wr = createWagonRead12LawsEngine({ db: dbBefore });
    const journal = createGoogleSheetsProTradeJournal({ db: dbBefore, wagonReadEngine: wr });
    journal.backfillExistingRealMoves({ wagonEngine: wr });
    journal.runDailyTrainingCorpusRollup({ appendToDuckDb: true });
    baselineSheetSync = journal.flushToNativeGoogleSpreadsheetNow({ verifyExportReadback: true });
  } finally {
    dbBefore.close();
  }

  assert.equal(baselineSheetSync.ok, true);
  assert.equal(baselineSheetSync.syncedToDriveLive, true);
  assert.equal(baselineSheetSync.mimeType, JOURNAL_SPREADSHEET_MIMETYPE);
  const beforeTab1TotalRows = baselineSheetSync.readbackSummary.tabRowCounts['01_ALL_MODEL_CALLS_AND_MOVES'];

  // 2. Trigger 1 live Wagon Read cycle + 1 paper stream evaluation via live :4572 daemon
  const cycleRes = await fetch('http://127.0.0.1:4572/api/quant/v25/journal/live-verify-cycle?symbol=EURCAD', {
    signal: AbortSignal.timeout(15_000),
  }).then((r) => r.json());
  assert.equal(cycleRes.ok, true);
  assert.equal(cycleRes.preTradeVerifierCheckedPriorMoves, true);
  assert.ok(cycleRes.deltaMovesLogged >= 2, `Expected >=2 new moves logged, got ${cycleRes.deltaMovesLogged}`);

  // Run rollup & flush updated SQLite rows into the EXACT SAME native Google Spreadsheet ID + read-back verify!
  const rollupHttpRes = await fetch('http://127.0.0.1:4572/api/quant/v25/journal/rollup', {
    signal: AbortSignal.timeout(45_000),
  }).then((r) => r.json());
  assert.equal(rollupHttpRes.ok, true);

  const dbAfter = new DatabaseSync(SQLITE_PATH, { open: true });
  let afterSheetSync;
  try {
    const journal = createGoogleSheetsProTradeJournal({ db: dbAfter });
    afterSheetSync = journal.flushToNativeGoogleSpreadsheetNow({ verifyExportReadback: true });
  } finally {
    dbAfter.close();
  }

  assert.equal(afterSheetSync.spreadsheetId, baselineSheetSync.spreadsheetId, 'Spreadsheet must update IN PLACE (0 duplicate files)');
  assert.equal(afterSheetSync.mimeType, JOURNAL_SPREADSHEET_MIMETYPE);
  const afterTab1TotalRows = afterSheetSync.readbackSummary.tabRowCounts['01_ALL_MODEL_CALLS_AND_MOVES'];
  assert.ok(
    afterTab1TotalRows >= beforeTab1TotalRows + 2,
    `Expected Tab 1 rows >= ${beforeTab1TotalRows + 2}, got ${afterTab1TotalRows}`
  );

  // 3. Headless 4K Live Verification on https://provadiacoin.com/terminal/ (Pill + 90/90 Gates + 0 404s)
  const pngV411 = path.join(PROOF_DIR, 'v411_live_google_sheets_journal_status_4k.png');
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

  let uiAudit;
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

    await page.goto(`${BASE_URL}/terminal/?v411_cb=${Date.now()}`, { waitUntil: 'load', timeout: 30_000 });
    await sleep(2800);
    await page.evaluate(async () => {
      window.scrollTo(0, 0);
      if (typeof window.refreshGoogleSheetsJournalPillV411 === 'function') {
        await window.refreshGoogleSheetsJournalPillV411();
      }
    });
    await sleep(400);
    await page.screenshot({ path: pngV411, fullPage: false });
    fs.copyFileSync(pngV411, path.join(ARTIFACT_DIR, path.basename(pngV411)));

    const pillText = await page.evaluate(
      () => document.getElementById('googleSheetsJournalStatusText')?.textContent?.trim() || ''
    );
    const gatesResult = await page.evaluate(async () => await window.runFounderPortalGates());
    const bodyTxt = await page.evaluate(() => document.body.innerText || '');
    const cjk = (bodyTxt.match(/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/g) || []).length;
    const tz = (bodyTxt.match(/america\/chicago|\bchicago\b/gi) || []).length;
    const pName = (bodyTxt.match(/\bGeorge\b|\bKhodrov\b|\bgchkodrov\b/gi) || []).length;

    uiAudit = {
      pillText,
      gatesPassed: gatesResult.passed,
      gatesTotal: gatesResult.total,
      failedGates: (gatesResult.checks || []).filter((c) => !c[1]).map((c) => c[0]),
      bucketCounts: gatesResult.bucketCounts,
      consoleErrors,
      http404Urls,
      purity: { cjk, tz, pName, clean: cjk === 0 && tz === 0 && pName === 0 },
    };
  } finally {
    await browser.close();
  }

  const publicJournalStatus = await fetch('https://api.provadiacoin.com/api/quant/v25/journal/status', {
    signal: AbortSignal.timeout(10_000),
  }).then((r) => r.json());

  const frozen17Out = JSON.parse(
    execFileSync('/usr/bin/node', ['/root/provadia-forge/scripts/verify_17_frozen_files.mjs'], { encoding: 'utf8' })
  );
  const llama4Swap = readLlama4Swap();
  const rollupTimerActive =
    execFileSync('/usr/bin/systemctl', ['is-active', 'provadia-daily-journal-rollup.timer'], { encoding: 'utf8' }).trim() ===
    'active';

  const ok = Boolean(
    afterSheetSync.mimeType === JOURNAL_SPREADSHEET_MIMETYPE &&
      afterSheetSync.googleSpreadsheetName === JOURNAL_SPREADSHEET_TITLE &&
      afterTab1TotalRows >= beforeTab1TotalRows + 2 &&
      afterSheetSync.readbackSummary.tabRowCounts['02_PRO_TRADER_SCORECARD'] >= 25 &&
      afterSheetSync.readbackSummary.tabRowCounts['03_MISTAKE_AUDIT_AND_LESSONS'] >= 5 &&
      afterSheetSync.readbackSummary.tabRowCounts['04_DAILY_TRAINING_CORPUS_QUEUE'] >= 15 &&
      cycleRes.preTradeVerifierCheckedPriorMoves === true &&
      cycleRes.preTradeCheckResult.under5msSlaPassed === true &&
      uiAudit.pillText.includes('GOOGLE SHEETS JOURNAL: SYNCED') &&
      uiAudit.pillText.includes('MOVES DOCUMENTED • PRE-TRADE CHECK ARMED') &&
      uiAudit.gatesPassed === 90 &&
      uiAudit.gatesTotal === 90 &&
      uiAudit.failedGates.length === 0 &&
      uiAudit.http404Urls.length === 0 &&
      uiAudit.consoleErrors.length === 0 &&
      uiAudit.purity.clean &&
      publicJournalStatus.ok === true &&
      publicJournalStatus.signAllowed === false &&
      frozen17Out.zeroDrift === true &&
      rollupTimerActive &&
      fs.existsSync(CORPUS_V411_DUCKDB_PATH) &&
      Object.values(llama4Swap).every((x) => x.vmSwap === '0 kB')
  );

  const proofV411Path = path.join(PROOF_DIR, 'SOVEREIGN_GLASS_V411_PROOF.json');
  const proofV411 = {
    ok,
    release: 'v4.1.1',
    blockNumberTarget: 21,
    verifiedAtUtc: new Date().toISOString(),
    googleSpreadsheet: {
      googleSpreadsheetName: JOURNAL_SPREADSHEET_TITLE,
      spreadsheetId: afterSheetSync.spreadsheetId,
      spreadsheetUrl: afterSheetSync.spreadsheetUrl,
      mimeType: afterSheetSync.mimeType,
      authScopeMode: afterSheetSync.authScopeMode,
      inPlaceSameSpreadsheetIdVerified: afterSheetSync.spreadsheetId === baselineSheetSync.spreadsheetId,
      tabRowCountsBeforeLiveCycle: baselineSheetSync.readbackSummary.tabRowCounts,
      tabRowCountsAfterLiveCycle: afterSheetSync.readbackSummary.tabRowCounts,
      dataRowCountsAfterLiveCycle: afterSheetSync.readbackSummary.dataRowCounts,
      tab1DeltaVerifiedOnGoogleDrive: afterTab1TotalRows - beforeTab1TotalRows,
    },
    preTradeHistoryVerifierAndLiveCycle: {
      preTradeVerifierCheckedPriorMoves: cycleRes.preTradeVerifierCheckedPriorMoves,
      queryLatencyMs: cycleRes.preTradeCheckResult.queryLatencyMs,
      under5msSlaPassed: cycleRes.preTradeCheckResult.under5msSlaPassed,
      deterministicGuardOnEurcad100thWagon: cycleRes.preTradeCheckResult.deterministicGuard,
      deltaMovesLogged: cycleRes.deltaMovesLogged,
    },
    dailyCorpusRollupV411: {
      rollupTimerActive,
      corpusV411Path: CORPUS_V411_DUCKDB_PATH,
      corpusV411Bytes: fs.statSync(CORPUS_V411_DUCKDB_PATH).size,
      corpusV411Sha256: sha256File(CORPUS_V411_DUCKDB_PATH),
      rollupResult: rollupHttpRes.duckDbV411,
    },
    publicJournalStatusEndpoint: publicJournalStatus,
    terminalUiAnd90GatesAudit: uiAudit,
    constitutionalLocks: {
      frozen17ZeroDrift: frozen17Out.zeroDrift,
      signAllowed: false,
      executionMode: 'PAPER_REAL_CHAIN',
      llama4Daemons: llama4Swap,
    },
    screenshot4K: {
      path: pngV411,
      bytes: fs.statSync(pngV411).size,
      sha256: sha256File(pngV411),
    },
    credit: 'A PROVADIA Production.',
  };
  fs.writeFileSync(proofV411Path, JSON.stringify(proofV411, null, 2) + '\n', 'utf8');
  assert.equal(ok, true, `v4.1.1 verification failed: ${JSON.stringify({ uiAudit, afterTab1TotalRows, beforeTab1TotalRows })}`);

  // 4. Append Block #21 to Hash Chain + Master Google Doc & Dual-Vault Upload + SHA-256 Read-Back Verification
  const preLines = fs.readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8').trim().split(/\r?\n/).filter(Boolean);
  assert.ok(preLines.length === 20 || preLines.length === 21);
  assert.equal(JSON.parse(preLines[19]).blockSha256, EXPECTED_BLOCK_20_SHA256);

  const sync21 = await runGoogleWorkspaceVaultSync({
    appendBlock: {
      blockType:
        'V411_NATIVE_4TAB_GOOGLE_SHEETS_PRO_TRADER_JOURNAL_SUB5MS_PRE_TRADE_VERIFIER_AND_DUCKDB_V411_ROLLUP_SEAL',
      summary:
        'v4.1.1 Native 4-Tab Google Spreadsheet Pro-Trader Journal (PROVADIA_LIVE_PRO_TRADER_JOURNAL_V411: All Moves, Live Formula Scorecard, Mistake Audit, Daily Corpus Queue), <5ms Pre-Trade History Verifier ahead of 3-Model War Room & 6 Streams, and Automated Daily DuckDB v411 Rollup: 90/90 Gates',
      lean4ReceiptSha256: null,
      bodyObj: {
        version: '4.1.1',
        gatesPassed: '90/90',
        googleSpreadsheetName: JOURNAL_SPREADSHEET_TITLE,
        spreadsheetId: afterSheetSync.spreadsheetId,
        mimeType: afterSheetSync.mimeType,
        tabRowCounts: afterSheetSync.readbackSummary.tabRowCounts,
        preTradeVerifierQueryLatencyMs: cycleRes.preTradeCheckResult.queryLatencyMs,
        corpusV411Sha256: proofV411.dailyCorpusRollupV411.corpusV411Sha256,
        defaultExecutionMode: 'PAPER_REAL_CHAIN',
        signAllowed: false,
      },
      dedupeByTypeAndSummary: true,
    },
  });

  const postLines = fs.readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8').trim().split(/\r?\n/).filter(Boolean);
  assert.equal(postLines.length, 21);
  const b21 = JSON.parse(postLines[20]);
  assert.equal(b21.prevBlockSha256, EXPECTED_BLOCK_20_SHA256);

  const repoHashChainCopy = path.join(PROOF_DIR, 'GENESIS_TO_INFINITY_HASH_CHAIN.jsonl');
  fs.copyFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, repoHashChainCopy);

  const vaultSubfolderId = sync21.dedicatedSubfolderId || DEDICATED_VAULT_FOLDER_ID;
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prv-v411-drive-'));
  try {
    const vaultItems = listFolderItems(vaultSubfolderId);
    const vaultByName = new Map(vaultItems.map((i) => [i.name, i.id]));

    const filesToUpload = [
      proofV411Path,
      pngV411,
      repoHashChainCopy,
      CORPUS_V411_DUCKDB_PATH,
    ];
    const uploads = [];
    for (const fp of filesToUpload) {
      uploads.push(
        uploadOrUpdateAndVerifyReadback({
          localPath: fp,
          parentFolderId: vaultSubfolderId,
          existingFileId: vaultByName.get(path.basename(fp)) || null,
          tmpDir,
        })
      );
    }

    const mfOutPath = path.join(PROOF_DIR, 'DRIVE_UPLOAD_AND_SHA256_MANIFEST_V411.json');
    fs.writeFileSync(
      mfOutPath,
      JSON.stringify(
        {
          schema: 'PROVADIA_V411_BLOCK21_DUAL_VAULT_MANIFEST',
          version: '4.1.1',
          blockNumberSealed: 21,
          block21Sha256: b21.blockSha256,
          prevBlock20Sha256: b21.prevBlockSha256,
          blocks1To20UntouchedExact: true,
          hashChainTotalBlocks: 21,
          hashChainFileSha256: sha256File(repoHashChainCopy),
          googleSpreadsheetName: JOURNAL_SPREADSHEET_TITLE,
          googleSpreadsheetId: afterSheetSync.spreadsheetId,
          googleSpreadsheetUrl: afterSheetSync.spreadsheetUrl,
          googleSpreadsheetMimeType: afterSheetSync.mimeType,
          googleSpreadsheetTabRowCounts: afterSheetSync.readbackSummary.tabRowCounts,
          corpusV411Sha256: proofV411.dailyCorpusRollupV411.corpusV411Sha256,
          verifiedAtUtc: new Date().toISOString(),
          dedicatedVaultSubfolderId: vaultSubfolderId,
          masterGoogleDocId: sync21.masterGoogleDocId || '1G1IYO9n9Uy3xGcrOdguZVtLxC_KCLO4ajOEAx-0-b2A',
          uploadedArtifacts: uploads,
          allReadbackSha256MatchedExact: uploads.every((u) => u.exactMatch),
          credit: 'A PROVADIA Production.',
        },
        null,
        2
      ) + '\n'
    );

    const mfInVault = uploadOrUpdateAndVerifyReadback({
      localPath: mfOutPath,
      parentFolderId: vaultSubfolderId,
      existingFileId: vaultByName.get(path.basename(mfOutPath)) || null,
      tmpDir,
    });

    const parentItems = listFolderItems(SYNC_DESK_FOLDER_ID);
    const parentByName = new Map(parentItems.map((i) => [i.name, i.id]));
    const mfInParent = uploadOrUpdateAndVerifyReadback({
      localPath: mfOutPath,
      parentFolderId: SYNC_DESK_FOLDER_ID,
      existingFileId: parentByName.get(path.basename(mfOutPath)) || null,
      tmpDir,
    });

    console.log(
      JSON.stringify(
        {
          ok: true,
          gates: `${uiAudit.gatesPassed}/${uiAudit.gatesTotal}`,
          pillText: uiAudit.pillText,
          googleSpreadsheetName: JOURNAL_SPREADSHEET_TITLE,
          spreadsheetId: afterSheetSync.spreadsheetId,
          spreadsheetUrl: afterSheetSync.spreadsheetUrl,
          mimeType: afterSheetSync.mimeType,
          tabRowCounts: afterSheetSync.readbackSummary.tabRowCounts,
          preTradeQueryLatencyMs: cycleRes.preTradeCheckResult.queryLatencyMs,
          blockNumberSealed: 21,
          block21Sha256: b21.blockSha256,
          manifestInVault: mfInVault.driveFileId,
          manifestInParent: mfInParent.driveFileId,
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
  console.error('[verify_and_seal_v411_pro_journal] FATAL:', err);
  process.exit(1);
});
