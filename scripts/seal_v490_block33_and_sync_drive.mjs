#!/usr/bin/env node
// PROVADIA Sovereign Glass v4.9.0 (Block #33) — Cryptographic Manifest, Exact .ICS Hash Sync,
// Append-Only Drop Ledger, Genesis-to-Infinity Hash-Chain Sealer & Google Drive Read-Back Uploader
// File: /root/provadia-forge/scripts/seal_v490_block33_and_sync_drive.mjs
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
const V490_DIR = path.join(REPO_ROOT, 'proofs/v25_quant/v490_original_100usd_reliable_streams');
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
  const masterProofPath = path.join(V490_DIR, 'MASTER_V490_ORIGINAL_100USD_RELIABLE_STREAMS_PROOF.json');
  const selectionProofPath = path.join(V490_DIR, 'STREAM_BY_STREAM_EMPIRICAL_SELECTION_AND_LIVE_FILLS.json');
  const shot1 = path.join(V490_DIR, 'v490_tab1_100usd_profitable_headline_3running_8off_4k.png');
  const shot2 = path.join(V490_DIR, 'v490_11stream_empirical_audit_and_live_zero_guessing_fills_4k.png');
  const shot3 = path.join(V490_DIR, 'v490_streams_window_scroll1_3running_and_off_cards_1_to_6_4k.png');
  const shot4 = path.join(V490_DIR, 'v490_streams_window_scroll2_off_cards_7_to_11_4k.png');
  const shot5 = path.join(V490_DIR, 'v490_126_of_126_audited_gates_green_4k.png');

  for (const fp of [masterProofPath, selectionProofPath, shot1, shot2, shot3, shot4, shot5]) {
    assert.equal(fs.existsSync(fp), true, `Missing required proof file: ${fp}`);
  }
  const masterDoc = JSON.parse(fs.readFileSync(masterProofPath, 'utf8'));
  assert.equal(masterDoc.allChecksPassed, true, 'MASTER_V490 allChecksPassed must be true');

  const codeCommitSha = execFileSync('git', ['rev-parse', '--short=8', 'HEAD'], { cwd: REPO_ROOT, encoding: 'utf8' }).trim();

  // 1. Seal Block #33 into GENESIS_TO_INFINITY_HASH_CHAIN.jsonl & Dedicated Vault SQLite + Master Google Doc
  const preLines = fs.readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8').trim().split(/\r?\n/).filter(Boolean);
  assert.ok(preLines.length >= 32, `Expected Block #32 first, got ${preLines.length}`);

  const bk = masterDoc.order4And5_zeroGuessingProfitableAt100UsdAfterAllCosts;
  let b33;
  if (preLines.length >= 33 && JSON.parse(preLines[32]).blockType?.startsWith('V490_')) {
    b33 = JSON.parse(preLines[32]);
  } else {
    await runGoogleWorkspaceVaultSync({
      appendBlock: {
        blockType:
          'V490_ORIGINAL_100USD_ZERO_GUESSING_BASE_RESTORED_ONLY_3_RELIABLE_STREAMS_RUNNING_8_SHUT_OFF_AND_POSITIVE_AFTER_COSTS_NET_SEAL',
        summary:
          `v4.9.0 Restored Original Zero-Guessing Simultaneous Live-Orderbook Base at $100.00 Paper Wallet (Forecast-Guessing K=3.0 Gate Disconnected): ` +
          `Selected ONLY the 3 Historically Reliable Streams (S1 $40.00, S3 $30.00, S4 $30.00 = $100.00) and Shut the Other 8 Unreliable/Unready Streams OFF ($0.00, Cards Say OFF, Page Running Count = 3); ` +
          `Live Trades Happening (${bk.overallActive100Book.closedFills} Closed Fills, Gross ${bk.overallActive100Book.grossPnlFormatted}, Fee ${bk.overallActive100Book.totalFeesFormatted}, ` +
          `Spread ${bk.overallActive100Book.totalSpreadFormatted}, Slippage ${bk.overallActive100Book.totalSlippageFormatted}, True Net ${bk.overallActive100Book.netPnlFormatted}, ` +
          `Wallet ${bk.currentWalletExact4Formatted}): 126/126 Gates`,
        lean4ReceiptSha256: null,
        bodyObj: {
          version: '4.9.0',
          codeCommitSha,
          gatesPassed: '126/126',
          startingWalletUsd: 100.0,
          currentWalletExact4Formatted: bk.currentWalletExact4Formatted,
          runningStreamsCount: 3,
          shutOffStreamsCount: 8,
          keptReliableStreamIds: ['S1', 'S3', 'S4'],
          closedFillsCount: bk.overallActive100Book.closedFills,
          trueAfterCostsNetFormatted: bk.overallActive100Book.netPnlFormatted,
          zeroForecastGuessing: true,
          paperStreamsDefaultCount: 11,
          liveStreamsCount: 0,
          walletSigningAllowedForAi: false,
          zeroSecretsExposed: true,
        },
      },
    });
    const postLines = fs.readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8').trim().split(/\r?\n/).filter(Boolean);
    b33 = JSON.parse(postLines[32]);
  }

  // Sync /opt/provadia/quant_v29/*.ics -> proofs/v25_quant/*.ics AFTER vault sync and BEFORE SHA256SUMS!
  const repoIcsPath = path.join(REPO_ROOT, 'proofs/v25_quant/PROVADIA_SOVEREIGN_GLASS_AUDIT_AND_MACRO_CALENDAR.ics');
  fs.copyFileSync(DEFAULT_ICS_FILE_PATH, repoIcsPath);
  const finalIcsSha = sha256File(repoIcsPath);
  assert.equal(sha256File(DEFAULT_ICS_FILE_PATH), finalIcsSha, 'ICS opt vs repo SHA-256 mismatch');

  // Verify unbroken hash-chain linkage across Blocks 1..33
  const allBlocks = fs
    .readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8')
    .trim()
    .split(/\r?\n/)
    .filter(Boolean)
    .map((ln) => JSON.parse(ln));
  assert.equal(allBlocks.length, 33, `Expected 33 blocks in hash chain, got ${allBlocks.length}`);
  for (let i = 1; i < allBlocks.length; i++) {
    assert.equal(
      allBlocks[i].prevBlockSha256,
      allBlocks[i - 1].blockSha256,
      `Hash chain broken between Block #${i} and Block #${i + 1}`
    );
  }
  const repoHashChainCopy = path.join(REPO_ROOT, 'proofs/v25_quant/GENESIS_TO_INFINITY_HASH_CHAIN.jsonl');
  fs.copyFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, repoHashChainCopy);

  // 2. Build SHA256SUMS_V490.txt & RELEASE_MANIFEST_V490.json
  const trackedRelFiles = [
    'terminal/index.html',
    'founder_private_web3_portal.html',
    'assets/provadia_v440_stream_switches_and_challenge.js',
    'assets/provadia_v480_1000usd_test_and_stage1_archive.js',
    'src/quant_v25/runtime/sovereign_quant_v25_service.mjs',
    'server/quant_v29/real_per_fill_cost_and_single_truth_ledger.mjs',
    'server/quant_v29/google_sheets_pro_trade_journal.mjs',
    'server/quant_v29/daily_chronicle_and_r1_learner.mjs',
    'server/quant_v29/google_workspace_and_macro_bridge.mjs',
    'server/quant_v29/live_6stream_and_allpanels_engine.mjs',
    'server/quant_v29/v490_reliable_streams_100usd/reliable_streams_100usd_zero_guessing_engine_v490.mjs',
    'scripts/verify_v490_original_100usd_reliable_streams.mjs',
    'proofs/v25_quant/PROVADIA_SOVEREIGN_GLASS_AUDIT_AND_MACRO_CALENDAR.ics',
    'proofs/v25_quant/GENESIS_TO_INFINITY_HASH_CHAIN.jsonl',
    'proofs/v25_quant/v490_original_100usd_reliable_streams/MASTER_V490_ORIGINAL_100USD_RELIABLE_STREAMS_PROOF.json',
    'proofs/v25_quant/v490_original_100usd_reliable_streams/STREAM_BY_STREAM_EMPIRICAL_SELECTION_AND_LIVE_FILLS.json',
    'proofs/v25_quant/v490_original_100usd_reliable_streams/v490_tab1_100usd_profitable_headline_3running_8off_4k.png',
    'proofs/v25_quant/v490_original_100usd_reliable_streams/v490_11stream_empirical_audit_and_live_zero_guessing_fills_4k.png',
    'proofs/v25_quant/v490_original_100usd_reliable_streams/v490_streams_window_scroll1_3running_and_off_cards_1_to_6_4k.png',
    'proofs/v25_quant/v490_original_100usd_reliable_streams/v490_streams_window_scroll2_off_cards_7_to_11_4k.png',
    'proofs/v25_quant/v490_original_100usd_reliable_streams/v490_126_of_126_audited_gates_green_4k.png',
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
  const sha256SumsPath = path.join(V490_DIR, 'SHA256SUMS_V490.txt');
  fs.writeFileSync(sha256SumsPath, sha256SumsTxt, 'utf8');

  const manifestJson = {
    schema: 'PROVADIA_RELEASE_MANIFEST_V490',
    version: '4.9.0',
    sealedAtUtc: new Date().toISOString(),
    codeCommitSha,
    icsCalendarExactSha256: finalIcsSha,
    hashChainBlockIndex: b33.blockIndex,
    hashChainPrevBlockSha256: b33.prevBlockSha256,
    hashChainBlockSha256: b33.blockSha256,
    sha256SumsDigest: sha256Buf(Buffer.from(sha256SumsTxt, 'utf8')),
    filesCount: manifestEntries.length,
    files: manifestEntries,
    credit: 'A PROVADIA Production.',
  };
  const releaseManifestPath = path.join(V490_DIR, 'RELEASE_MANIFEST_V490.json');
  fs.writeFileSync(releaseManifestPath, JSON.stringify(manifestJson, null, 2), 'utf8');

  // 3. Append-Only Drop Ledger
  const ledgerPath = path.join(REPO_ROOT, 'proofs/v25_quant/PROVADIA_DROP_SEAL_LEDGER.jsonl');
  const existingLines = fs.existsSync(ledgerPath)
    ? fs.readFileSync(ledgerPath, 'utf8').trim().split(/\r?\n/).filter(Boolean)
    : [];
  const existingVersions = new Set(existingLines.map((l) => JSON.parse(l).version));
  if (!existingVersions.has('4.9.0')) {
    fs.appendFileSync(
      ledgerPath,
      JSON.stringify({
        dropSequence: 33,
        version: '4.9.0',
        sealedAtUtc: new Date().toISOString(),
        gitCommitRef: codeCommitSha,
        hashChainBlockIndex: b33.blockIndex,
        prevBlockSha256: b33.prevBlockSha256,
        blockSha256: b33.blockSha256,
        icsCalendarExactSha256: finalIcsSha,
        releaseManifestFile: 'proofs/v25_quant/v490_original_100usd_reliable_streams/RELEASE_MANIFEST_V490.json',
        releaseManifestSha256: sha256File(releaseManifestPath),
        sha256SumsFile: 'proofs/v25_quant/v490_original_100usd_reliable_streams/SHA256SUMS_V490.txt',
        sha256SumsSha256: sha256File(sha256SumsPath),
        summary: b33.summary,
        credit: 'A PROVADIA Production.',
      }) + '\n'
    );
  }

  // 4. Update journal.html with Block #33
  const journalPath = path.join(REPO_ROOT, 'journal.html');
  if (fs.existsSync(journalPath)) {
    let jHtml = fs.readFileSync(journalPath, 'utf8');
    if (!jHtml.includes('Block #33 (v4.9.0')) {
      jHtml = jHtml.replace(/BLOCK #22 &rarr; BLOCK #\d+/g, 'BLOCK #22 &rarr; BLOCK #33');
      const b33Short = `${b33.blockSha256.slice(0, 16)}...${b33.blockSha256.slice(-8)}`;
      jHtml = jHtml.replace(
        /(<strong>Block #32 \(v4\.8\.1[\s\S]*?\(125\/125 gates\)\.)/,
        `$1<br><br>\n        <strong>Block #33 (v4.9.0 &bull; Original $100.00 Zero-Guessing Simultaneous Live-Orderbook Base, 3 Reliable Streams ON &amp; 8 Unreliable Streams OFF):</strong> <code>${b33Short}</code> — Disconnected the forecast-guessing K=3.0 stranglehold, restored the original simultaneous live-orderbook Penny-Guard base at a $100.00 paper wallet, concentrated capital strictly into the 3 empirically reliable streams (S1 $40, S3 $30, S4 $30) while shutting the other 8 unreliable/unready streams OFF ($0.00, cards say OFF, running count = 3), and verified live real-costed fills earning positive net cents &amp; pennies after all fees, spread &amp; L2 slippage (126/126 gates).`
      );
      fs.writeFileSync(journalPath, jHtml, 'utf8');
      if (fs.existsSync('/var/www/provadiacoin/journal.html')) {
        fs.copyFileSync(journalPath, '/var/www/provadiacoin/journal.html');
      }
    }
  }

  // 5. Upload all v4.9.0 sealed artifacts, .ics & 4K screenshots to Google Drive with byte-for-byte SHA-256 read-back!
  const filesForVault = [
    masterProofPath,
    selectionProofPath,
    sha256SumsPath,
    releaseManifestPath,
    repoIcsPath,
    ledgerPath,
    repoHashChainCopy,
    shot1,
    shot2,
    shot3,
    shot4,
    shot5,
  ];

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prv-v490-drive-'));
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
    assert.equal(canonicalIcsReadback.readbackSha256, finalIcsSha, 'Drive canonical ICS SHA-256 must match SHA256SUMS_V490');

    const vaultItems = listFolderItems(DEDICATED_VAULT_FOLDER_ID);
    const vaultByName = new Map(vaultItems.map((f) => [f.name, f.id]));
    for (const fp of filesForVault) {
      const rec = uploadOrUpdateAndVerifyReadback({
        localPath: fp,
        parentFolderId: DEDICATED_VAULT_FOLDER_ID,
        existingFileId: vaultByName.get(path.basename(fp)) || null,
        tmpDir,
      });
      vaultUploads.push(rec);
    }

    const syncItems = listFolderItems(SYNC_DESK_PARENT_FOLDER_ID);
    const syncByName = new Map(syncItems.map((f) => [f.name, f.id]));
    for (const fp of [masterProofPath, selectionProofPath, sha256SumsPath, releaseManifestPath, shot1, shot2, shot3, shot4]) {
      const rec = uploadOrUpdateAndVerifyReadback({
        localPath: fp,
        parentFolderId: SYNC_DESK_PARENT_FOLDER_ID,
        existingFileId: syncByName.get(path.basename(fp)) || null,
        tmpDir,
      });
      syncDeskUploads.push(rec);
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  const syncReceipt = {
    schema: 'PROVADIA_V490_BLOCK33_SEAL_AND_DRIVE_READBACK_RECEIPT',
    version: '4.9.0',
    sealedAtUtc: new Date().toISOString(),
    blockIndex: b33.blockIndex,
    prevBlockSha256: b33.prevBlockSha256,
    blockSha256: b33.blockSha256,
    icsCalendarExactSha256: finalIcsSha,
    canonicalDriveIcsReadback: canonicalIcsReadback,
    dedicatedVaultFolderId: DEDICATED_VAULT_FOLDER_ID,
    dedicatedVaultUploadsCount: vaultUploads.length,
    dedicatedVaultUploads: vaultUploads,
    sharedSyncDeskFolderId: SYNC_DESK_PARENT_FOLDER_ID,
    sharedSyncDeskUploadsCount: syncDeskUploads.length,
    sharedSyncDeskUploads: syncDeskUploads,
    allReadbacksExactMatch:
      vaultUploads.every((u) => u.exactMatch) &&
      syncDeskUploads.every((u) => u.exactMatch) &&
      canonicalIcsReadback?.exactMatch === true,
    credit: 'A PROVADIA Production.',
  };
  const receiptPath = path.join(V490_DIR, 'GOOGLE_DRIVE_V490_READBACK_RECEIPT.json');
  fs.writeFileSync(receiptPath, JSON.stringify(syncReceipt, null, 2), 'utf8');

  console.log(
    JSON.stringify(
      {
        ok: true,
        version: '4.9.0',
        blockIndex: b33.blockIndex,
        blockSha256: b33.blockSha256,
        vaultUploads: vaultUploads.length,
        syncDeskUploads: syncDeskUploads.length,
        allReadbacksExactMatch: syncReceipt.allReadbacksExactMatch,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
