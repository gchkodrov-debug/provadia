#!/usr/bin/env node
// PROVADIA Sovereign Glass v4.8.0 (Block #31) — Cryptographic Manifest, Exact .ICS Hash Sync,
// Append-Only Drop Ledger, Genesis-to-Infinity Hash-Chain Sealer & Google Drive Read-Back Uploader
// File: /root/provadia-forge/scripts/seal_v480_block31_and_sync_drive.mjs
//
// Zero secrets exposed. A PROVADIA Production.

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { runGoogleWorkspaceVaultSync } from './sync_google_workspace_vault_v294.mjs';
import {
  DEFAULT_HASH_CHAIN_JSONL_PATH,
  DEFAULT_ICS_FILE_PATH,
  SYNC_DESK_PARENT_FOLDER_ID,
} from '../server/quant_v29/google_workspace_and_macro_bridge.mjs';

const REPO_ROOT = '/root/provadia-forge';
const V480_DIR = path.join(REPO_ROOT, 'proofs/v25_quant/v480_1000usd_14day_test_and_stage1_archive');
const DEDICATED_VAULT_FOLDER_ID = '1-1cgr51Q7ZZLumAGz6IVc0_qI0QjQvpG';
const DRIVE_ICS_FILE_ID = '1APjpoMJiOOtZ4wbS6n8GdnRP_Ze-xxmy';

const sha256File = (fp) => crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex');
const sha256Buf = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const sleepSync = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

function resolveGdriveBin() {
  for (const cand of [
    '/root/.gemini/antigravity-cli/plugin_cli_shims/agy-plugin-cli-460600109/gdrive',
    '/usr/local/bin/gdrive',
    'gdrive',
  ]) {
    try {
      execFileSync(cand, ['--help'], { stdio: 'ignore', timeout: 5000 });
      return cand;
    } catch {}
  }
  return 'gdrive';
}

const GDRIVE_BIN = resolveGdriveBin();

function runCli(bin, args, timeoutMs = 600_000) {
  let delayMs = 3500;
  for (let attempt = 1; attempt <= 6; attempt += 1) {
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
  const m =
    s.match(/\/d\/([A-Za-z0-9_-]{20,})/) ||
    s.match(/\bID:\s*([A-Za-z0-9_-]{20,})/i) ||
    s.match(/^([A-Za-z0-9_-]{25,})\s+/m);
  return m ? m[1] : null;
}

function listFolderItems(folderId) {
  sleepSync(1000);
  const raw = runCli(GDRIVE_BIN, ['readonly', 'ls', folderId, '--max', '198', '--json'], 60_000);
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
    runCli(GDRIVE_BIN, ['readonly', 'download', fid, '--out', rbPath], 600_000);
    const rbBytes = fs.statSync(rbPath).size;
    const rbSha = sha256File(rbPath);
    fs.rmSync(rbPath, { force: true });
    return { rbBytes, rbSha };
  };

  if (fileId) {
    sleepSync(1000);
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
    sleepSync(1200);
    runCli(GDRIVE_BIN, ['mutate', 'update', fileId, localPath], 600_000);
  } else {
    sleepSync(1200);
    const out = runCli(GDRIVE_BIN, ['mutate', 'upload', localPath, '--parent', parentFolderId], 600_000);
    fileId = parseDriveId(out) || listFolderItems(parentFolderId).find((f) => f.name === baseName)?.id || null;
  }
  assert.ok(fileId, `Failed to resolve Drive fileId for ${baseName}`);
  sleepSync(1200);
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

async function main() {
  const masterProofPath = path.join(V480_DIR, 'MASTER_V480_1000USD_14DAY_TEST_AND_HEADLINE_FIX_PROOF.json');
  const stage1ArchProofPath = path.join(V480_DIR, 'STAGE1_CLOSED_BOOK_TAB2_ARCHIVE_PROOF.json');
  const day1LiveReportPath = path.join(V480_DIR, 'THOUSAND_DOLLAR_14DAY_SYSTEM_TEST_DAY1_LIVE_REPORT.json');
  const day14VerdictPackPath = path.join(V480_DIR, 'DAY14_VERDICT_PACK_STRUCTURE_AND_LIVE_TRACKER.json');

  for (const fp of [masterProofPath, stage1ArchProofPath, day1LiveReportPath, day14VerdictPackPath]) {
    assert.equal(fs.existsSync(fp), true, `Missing required proof file: ${fp}`);
  }
  const masterDoc = JSON.parse(fs.readFileSync(masterProofPath, 'utf8'));
  assert.equal(masterDoc.allChecksPassed, true, 'MASTER_V480 allChecksPassed must be true');

  const codeCommitSha = execFileSync('git', ['rev-parse', '--short=8', 'HEAD'], { cwd: REPO_ROOT, encoding: 'utf8' }).trim();

  // 1. Seal Block #31 into GENESIS_TO_INFINITY_HASH_CHAIN.jsonl & Dedicated Vault SQLite + Master Google Doc
  const preLines = fs.readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8').trim().split(/\r?\n/).filter(Boolean);
  assert.ok(preLines.length >= 30, `Expected Block #30 first, got ${preLines.length}`);

  let b31;
  if (preLines.length >= 31 && JSON.parse(preLines[30]).blockType?.startsWith('V480_')) {
    b31 = JSON.parse(preLines[30]);
  } else {
    const ts = masterDoc.thousandDollar14DaySystemTestSummary;
    await runGoogleWorkspaceVaultSync({
      appendBlock: {
        blockType:
          'V480_STAGE1_CLOSED_BOOK_TAB2_WHOLE_ARCHIVE_ACTIVE_1000USD_14DAY_ALL11_STREAMS_SYSTEM_TEST_AND_SINGLE_TRIAL_CLOCK_SEAL',
        summary:
          `v4.8.0 Stage-1 Closed Book Archived Whole on Tab 2 ("STAGE 1 — CLOSED BOOK": Gross +$13.4731, Fee $41.1305, Spread $3.7152, ` +
          `Slippage $7.7078, Net -$39.0804, 2,921 fills, 7 W / 2,914 L, 3-day re-audit & retired Day 8 / Day 3 counters intact), ` +
          `Tab 1 Headline Reset Strictly to Active $1,000.00 14-Day System Test (${ts.canonicalClock.upperBadge}, Wallet ${ts.headlineActiveBook.walletBalanceCentsFormatted} ` +
          `beside Prior ${ts.headlineActiveBook.yesterdayWalletBalanceCentsFormatted}, 0-0 Doctrine), Single Canonical Trial Clock Across Whole Terminal, ` +
          `All 11 Streams Live on Live Data in PAPER Mode Under Frozen Judge + Cost Stack + Gate, Unblended Daily Report, Day-15 Side List & 5-Part Day-14 Verdict Pack: 124/124 Gates`,
        lean4ReceiptSha256: null,
        bodyObj: {
          version: '4.8.0',
          codeCommitSha,
          gatesPassed: '124/124',
          stage1ClosedBookArchivedWholeOnTab2: true,
          stage1NumbersDeletedCount: 0,
          activeTestId: ts.testId,
          canonicalTrialDayBadge: ts.canonicalClock.upperBadge,
          startingPaperWalletUsd: 1000.0,
          currentPaperWalletFormatted: ts.headlineActiveBook.walletBalanceCentsFormatted,
          frozenJudgeAndGateUnchanged: ts.frozenMeasurementIntegrity.judgeCostStackAndGateFrozenFor14Days,
          streamsLiveCount: ts.streamsLiveCount,
          paperStreamsDefaultCount: 11,
          liveStreamsCount: 0,
          walletSigningAllowedForAi: false,
          zeroSecretsExposed: true,
        },
      },
    });
    const postLines = fs.readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8').trim().split(/\r?\n/).filter(Boolean);
    b31 = JSON.parse(postLines[30]);
  }

  // Sync /opt/provadia/quant_v29/*.ics -> proofs/v25_quant/*.ics AFTER vault sync and BEFORE SHA256SUMS!
  const repoIcsPath = path.join(REPO_ROOT, 'proofs/v25_quant/PROVADIA_SOVEREIGN_GLASS_AUDIT_AND_MACRO_CALENDAR.ics');
  fs.copyFileSync(DEFAULT_ICS_FILE_PATH, repoIcsPath);
  const finalIcsSha = sha256File(repoIcsPath);
  assert.equal(sha256File(DEFAULT_ICS_FILE_PATH), finalIcsSha, 'ICS opt vs repo SHA-256 mismatch');

  // Verify unbroken hash-chain linkage across Blocks 1..31
  const allBlocks = fs
    .readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8')
    .trim()
    .split(/\r?\n/)
    .filter(Boolean)
    .map((ln) => JSON.parse(ln));
  assert.equal(allBlocks.length, 31, `Expected 31 blocks in hash chain, got ${allBlocks.length}`);
  for (let i = 1; i < allBlocks.length; i++) {
    assert.equal(
      allBlocks[i].prevBlockSha256,
      allBlocks[i - 1].blockSha256,
      `Hash chain broken between Block #${i} and Block #${i + 1}`
    );
  }
  const repoHashChainCopy = path.join(REPO_ROOT, 'proofs/v25_quant/GENESIS_TO_INFINITY_HASH_CHAIN.jsonl');
  fs.copyFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, repoHashChainCopy);

  // 2. Build SHA256SUMS_V480.txt & RELEASE_MANIFEST_V480.json
  const trackedRelFiles = [
    'index.html',
    'terminal/index.html',
    'founder_private_web3_portal.html',
    'assets/provadia_v470_wakeup_finish_all.js',
    'assets/provadia_v480_1000usd_test_and_stage1_archive.js',
    'src/quant_v25/runtime/sovereign_quant_v25_service.mjs',
    'server/quant_v29/google_workspace_and_macro_bridge.mjs',
    'server/quant_v29/google_sheets_pro_trade_journal.mjs',
    'server/quant_v29/live_6stream_and_allpanels_engine.mjs',
    'server/quant_v29/daily_chronicle_and_r1_learner.mjs',
    'server/quant_v29/v480_1000usd_14day_test/thousand_dollar_14day_test_engine_v480.mjs',
    'scripts/verify_v480_1000usd_test_and_stage1_archive.mjs',
    'proofs/v25_quant/PROVADIA_SOVEREIGN_GLASS_AUDIT_AND_MACRO_CALENDAR.ics',
    'proofs/v25_quant/GENESIS_TO_INFINITY_HASH_CHAIN.jsonl',
    'proofs/v25_quant/v480_1000usd_14day_test_and_stage1_archive/MASTER_V480_1000USD_14DAY_TEST_AND_HEADLINE_FIX_PROOF.json',
    'proofs/v25_quant/v480_1000usd_14day_test_and_stage1_archive/STAGE1_CLOSED_BOOK_TAB2_ARCHIVE_PROOF.json',
    'proofs/v25_quant/v480_1000usd_14day_test_and_stage1_archive/THOUSAND_DOLLAR_14DAY_SYSTEM_TEST_DAY1_LIVE_REPORT.json',
    'proofs/v25_quant/v480_1000usd_14day_test_and_stage1_archive/DAY14_VERDICT_PACK_STRUCTURE_AND_LIVE_TRACKER.json',
    'proofs/v25_quant/v480_1000usd_14day_test_and_stage1_archive/v480_tab1_new_1000usd_headline_and_single_day1_clock_4k.png',
    'proofs/v25_quant/v480_1000usd_14day_test_and_stage1_archive/v480_tab1_1000usd_14day_all11_streams_daily_report_4k.png',
    'proofs/v25_quant/v480_1000usd_14day_test_and_stage1_archive/v480_tab2_chronicle_stage1_closed_book_archived_whole_4k.png',
    'proofs/v25_quant/v480_1000usd_14day_test_and_stage1_archive/v480_124_of_124_audited_gates_green_4k.png',
  ];

  const manifestEntries = trackedRelFiles.map((rel) => {
    const abs = path.join(REPO_ROOT, rel);
    assert.equal(fs.existsSync(abs), true, `Manifest file missing: ${abs}`);
    return {
      path: rel,
      bytes: fs.statSync(abs).size,
      sha256: sha256File(abs),
    };
  });

  const sha256SumsTxt = manifestEntries.map((e) => `${e.sha256}  ${e.path}`).join('\n') + '\n';
  const sha256SumsPath = path.join(V480_DIR, 'SHA256SUMS_V480.txt');
  fs.writeFileSync(sha256SumsPath, sha256SumsTxt, 'utf8');

  const manifestJson = {
    schema: 'PROVADIA_RELEASE_MANIFEST_V480',
    version: '4.8.0',
    sealedAtUtc: new Date().toISOString(),
    codeCommitSha,
    icsCalendarExactSha256: finalIcsSha,
    hashChainBlockIndex: b31.blockIndex,
    hashChainPrevBlockSha256: b31.prevBlockSha256,
    hashChainBlockSha256: b31.blockSha256,
    sha256SumsDigest: sha256Buf(Buffer.from(sha256SumsTxt, 'utf8')),
    filesCount: manifestEntries.length,
    files: manifestEntries,
    credit: 'A PROVADIA Production.',
  };
  const releaseManifestPath = path.join(V480_DIR, 'RELEASE_MANIFEST_V480.json');
  fs.writeFileSync(releaseManifestPath, JSON.stringify(manifestJson, null, 2), 'utf8');

  // 3. Append-Only Drop Ledger
  const ledgerPath = path.join(REPO_ROOT, 'proofs/v25_quant/PROVADIA_DROP_SEAL_LEDGER.jsonl');
  const existingLines = fs.existsSync(ledgerPath)
    ? fs.readFileSync(ledgerPath, 'utf8').trim().split(/\r?\n/).filter(Boolean)
    : [];
  const existingVersions = new Set(existingLines.map((l) => JSON.parse(l).version));
  if (!existingVersions.has('4.8.0')) {
    fs.appendFileSync(
      ledgerPath,
      JSON.stringify({
        dropSequence: 31,
        version: '4.8.0',
        sealedAtUtc: new Date().toISOString(),
        gitCommitRef: codeCommitSha,
        hashChainBlockIndex: b31.blockIndex,
        prevBlockSha256: b31.prevBlockSha256,
        blockSha256: b31.blockSha256,
        icsCalendarExactSha256: finalIcsSha,
        releaseManifestFile: 'proofs/v25_quant/v480_1000usd_14day_test_and_stage1_archive/RELEASE_MANIFEST_V480.json',
        releaseManifestSha256: sha256File(releaseManifestPath),
        sha256SumsFile: 'proofs/v25_quant/v480_1000usd_14day_test_and_stage1_archive/SHA256SUMS_V480.txt',
        sha256SumsSha256: sha256File(sha256SumsPath),
        summary: b31.summary,
        credit: 'A PROVADIA Production.',
      }) + '\n'
    );
  }

  // 4. Update journal.html with Block #31
  const journalPath = path.join(REPO_ROOT, 'journal.html');
  if (fs.existsSync(journalPath)) {
    let jHtml = fs.readFileSync(journalPath, 'utf8');
    if (!jHtml.includes('Block #31 (v4.8.0')) {
      jHtml = jHtml.replace(/BLOCK #22 &rarr; BLOCK #\d+/g, 'BLOCK #22 &rarr; BLOCK #31');
      const b31Short = `${b31.blockSha256.slice(0, 16)}...${b31.blockSha256.slice(-8)}`;
      jHtml = jHtml.replace(
        /(<strong>Block #30 \(v4\.7\.0[\s\S]*?\(118\/118 gates\)\.)/,
        `$1<br><br>\n        <strong>Block #31 (v4.8.0 &bull; Stage-1 Closed Book Tab-2 Whole Archive, Single Canonical Trial Clock &amp; $1,000.00 14-Day All-11-Streams System Test):</strong> <code>${b31Short}</code> — Archived Stage-1 Closed Book whole on Tab 2 (0 numbers deleted: Gross +$13.4731, Fee $41.1305, Spread $3.7152, Slippage $7.7078, Net -$39.0804, 2,921 fills, 7W/2,914L, 3-day re-audit &amp; retired Day 8 / Day 3 counters), unified the single canonical trial clock across the entire terminal, reset Tab 1 headline under 0-0 Doctrine to the active $1,000.00 14-day all-11-streams live-motion paper test under frozen Judge/Cost/Gate rules, with daily unblended reporting, Day-15 deferred side list &amp; 5-part Day-14 Verdict Pack (124/124 gates).`
      );
      fs.writeFileSync(journalPath, jHtml, 'utf8');
      if (fs.existsSync('/var/www/provadiacoin/journal.html')) {
        fs.copyFileSync(journalPath, '/var/www/provadiacoin/journal.html');
      }
    }
  }

  // 5. Upload all v4.8.0 sealed artifacts, .ics & 4K screenshots to Google Drive with byte-for-byte SHA-256 read-back!
  const filesForVault = [
    masterProofPath,
    stage1ArchProofPath,
    day1LiveReportPath,
    day14VerdictPackPath,
    sha256SumsPath,
    releaseManifestPath,
    repoIcsPath,
    ledgerPath,
    repoHashChainCopy,
    path.join(V480_DIR, 'v480_tab1_new_1000usd_headline_and_single_day1_clock_4k.png'),
    path.join(V480_DIR, 'v480_tab1_1000usd_14day_all11_streams_daily_report_4k.png'),
    path.join(V480_DIR, 'v480_tab2_chronicle_stage1_closed_book_archived_whole_4k.png'),
    path.join(V480_DIR, 'v480_124_of_124_audited_gates_green_4k.png'),
  ];

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prv-v480-drive-'));
  const vaultUploads = [];
  const syncDeskUploads = [];
  let canonicalIcsReadback = null;
  try {
    canonicalIcsReadback = uploadOrUpdateAndVerifyReadback({
      localPath: repoIcsPath,
      parentFolderId: SYNC_DESK_PARENT_FOLDER_ID,
      existingFileId: DRIVE_ICS_FILE_ID,
      tmpDir,
    });
    assert.equal(canonicalIcsReadback.readbackSha256, finalIcsSha, 'Drive canonical ICS SHA-256 must match SHA256SUMS_V480');

    const vaultItems = listFolderItems(DEDICATED_VAULT_FOLDER_ID);
    const vaultByName = new Map(vaultItems.map((i) => [i.name, i.id]));
    for (const fp of filesForVault) {
      vaultUploads.push(
        uploadOrUpdateAndVerifyReadback({
          localPath: fp,
          parentFolderId: DEDICATED_VAULT_FOLDER_ID,
          existingFileId: vaultByName.get(path.basename(fp)) || null,
          tmpDir,
        })
      );
    }

    const deskItems = listFolderItems(SYNC_DESK_PARENT_FOLDER_ID);
    const deskByName = new Map(deskItems.map((i) => [i.name, i.id]));
    for (const fp of [
      masterProofPath,
      stage1ArchProofPath,
      day1LiveReportPath,
      day14VerdictPackPath,
      releaseManifestPath,
      sha256SumsPath,
      ledgerPath,
      repoHashChainCopy,
    ]) {
      syncDeskUploads.push(
        uploadOrUpdateAndVerifyReadback({
          localPath: fp,
          parentFolderId: SYNC_DESK_PARENT_FOLDER_ID,
          existingFileId: deskByName.get(path.basename(fp)) || null,
          tmpDir,
        })
      );
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  const driveReceiptPath = path.join(V480_DIR, 'DRIVE_UPLOAD_AND_SHA256_READBACK_V480.json');
  fs.writeFileSync(
    driveReceiptPath,
    JSON.stringify(
      {
        schema: 'PROVADIA_V480_DRIVE_READBACK_RECEIPT',
        completedAtUtc: new Date().toISOString(),
        block31Sha256: b31.blockSha256,
        prevBlock30Sha256: b31.prevBlockSha256,
        icsExactSha256AcrossAll4Locations: finalIcsSha,
        canonicalDriveIcsReadback: canonicalIcsReadback,
        dedicatedVaultFolderId: DEDICATED_VAULT_FOLDER_ID,
        syncDeskFolderId: SYNC_DESK_PARENT_FOLDER_ID,
        vaultUploadsVerifiedCount: vaultUploads.length,
        syncDeskUploadsVerifiedCount: syncDeskUploads.length,
        vaultUploads,
        syncDeskUploads,
        credit: 'A PROVADIA Production.',
      },
      null,
      2
    )
  );

  console.log(
    JSON.stringify(
      {
        ok: true,
        blockIndex: b31.blockIndex,
        prevBlock30Sha256: b31.prevBlockSha256,
        block31Sha256: b31.blockSha256,
        icsExactSha256: finalIcsSha,
        manifestFilesCount: manifestEntries.length,
        vaultUploadsVerified: vaultUploads.length,
        syncDeskUploadsVerified: syncDeskUploads.length,
        driveReceiptPath,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error('SEAL_V480_FAILED:', err);
  process.exit(1);
});
