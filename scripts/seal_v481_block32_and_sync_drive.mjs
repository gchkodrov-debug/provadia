#!/usr/bin/env node
// PROVADIA Sovereign Glass v4.8.1 (Block #32) — Cryptographic Manifest, Exact .ICS Hash Sync,
// Append-Only Drop Ledger, Genesis-to-Infinity Hash-Chain Sealer & Google Drive Read-Back Uploader
// File: /root/provadia-forge/scripts/seal_v481_block32_and_sync_drive.mjs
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
const V481_DIR = path.join(REPO_ROOT, 'proofs/v25_quant/v481_all_11_stream_cards_window');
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
  const masterProofPath = path.join(V481_DIR, 'MASTER_V481_ALL_11_STREAM_CARDS_WINDOW_PROOF.json');
  const rosterProofPath = path.join(V481_DIR, 'ALL_11_STREAMS_ROSTER_AND_CARD_GEOMETRY_PROOF.json');
  const shot1 = path.join(V481_DIR, 'v481_streams_window_scroll1_header_and_cards_1_to_6_4k.png');
  const shot2 = path.join(V481_DIR, 'v481_streams_window_scroll2_cards_4_to_9_4k.png');
  const shot3 = path.join(V481_DIR, 'v481_streams_window_scroll3_cards_7_to_11_4k.png');
  const shot4 = path.join(V481_DIR, 'v481_tab1_unreset_1000usd_headline_and_125_of_125_gates_4k.png');

  for (const fp of [masterProofPath, rosterProofPath, shot1, shot2, shot3, shot4]) {
    assert.equal(fs.existsSync(fp), true, `Missing required proof file: ${fp}`);
  }
  const masterDoc = JSON.parse(fs.readFileSync(masterProofPath, 'utf8'));
  assert.equal(masterDoc.allChecksPassed, true, 'MASTER_V481 allChecksPassed must be true');

  const codeCommitSha = execFileSync('git', ['rev-parse', '--short=8', 'HEAD'], { cwd: REPO_ROOT, encoding: 'utf8' }).trim();

  // 1. Seal Block #32 into GENESIS_TO_INFINITY_HASH_CHAIN.jsonl & Dedicated Vault SQLite + Master Google Doc
  const preLines = fs.readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8').trim().split(/\r?\n/).filter(Boolean);
  assert.ok(preLines.length >= 31, `Expected Block #31 first, got ${preLines.length}`);

  let b32;
  if (preLines.length >= 32 && JSON.parse(preLines[31]).blockType?.startsWith('V481_')) {
    b32 = JSON.parse(preLines[31]);
  } else {
    await runGoogleWorkspaceVaultSync({
      appendBlock: {
        blockType:
          'V481_ALL_11_STREAM_CARDS_ON_STREAMS_WINDOW_COUNT_EQUALS_CARDS_HONEST_FACE_STATUS_DYNAMIC_BIRTH_HOOK_AND_UNTOUCHED_1000USD_TEST_SEAL',
        summary:
          `v4.8.1 Measurement-Neutral Streams Window Repair: All 11/11 Stream Cards (Stream 1 .. Stream 11) Rendered Directly on One Window ` +
          `(0 hidden/paginated cards; exact stated count === 11 rendered cards; $1,000.00 paper cap summed across 100% shares; ` +
          `honest face status on Stream 6 waiting on OANDA keys, Stream 2 PumpSwap 125 bps whitelist block, Streams 5 & 7 Calibration Loop rulings, ` +
          `and Stream 8 Two-Realm Air-Gap; dynamic birth-card hook 11 -> 12 verified; running $1,000 14-day test clock & Frozen Judge/Gate 100% untouched): 125/125 Gates`,
        lean4ReceiptSha256: null,
        bodyObj: {
          version: '4.8.1',
          codeCommitSha,
          gatesPassed: '125/125',
          renderedStreamCardsOnWindow: 11,
          statedCountEqualsRenderedCards: true,
          dynamicBirthCardHookVerified: true,
          charterStartedAtUtcUnchanged: masterDoc.fix4_displayOnlyRunning1000TestUntouched.charterStartedAtUtc,
          frozenJudgeAndGateUnchanged: true,
          paperStreamsDefaultCount: 11,
          liveStreamsCount: 0,
          walletSigningAllowedForAi: false,
          zeroSecretsExposed: true,
        },
      },
    });
    const postLines = fs.readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8').trim().split(/\r?\n/).filter(Boolean);
    b32 = JSON.parse(postLines[31]);
  }

  // Sync /opt/provadia/quant_v29/*.ics -> proofs/v25_quant/*.ics AFTER vault sync and BEFORE SHA256SUMS!
  const repoIcsPath = path.join(REPO_ROOT, 'proofs/v25_quant/PROVADIA_SOVEREIGN_GLASS_AUDIT_AND_MACRO_CALENDAR.ics');
  fs.copyFileSync(DEFAULT_ICS_FILE_PATH, repoIcsPath);
  const finalIcsSha = sha256File(repoIcsPath);
  assert.equal(sha256File(DEFAULT_ICS_FILE_PATH), finalIcsSha, 'ICS opt vs repo SHA-256 mismatch');

  // Verify unbroken hash-chain linkage across Blocks 1..32
  const allBlocks = fs
    .readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8')
    .trim()
    .split(/\r?\n/)
    .filter(Boolean)
    .map((ln) => JSON.parse(ln));
  assert.equal(allBlocks.length, 32, `Expected 32 blocks in hash chain, got ${allBlocks.length}`);
  for (let i = 1; i < allBlocks.length; i++) {
    assert.equal(
      allBlocks[i].prevBlockSha256,
      allBlocks[i - 1].blockSha256,
      `Hash chain broken between Block #${i} and Block #${i + 1}`
    );
  }
  const repoHashChainCopy = path.join(REPO_ROOT, 'proofs/v25_quant/GENESIS_TO_INFINITY_HASH_CHAIN.jsonl');
  fs.copyFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, repoHashChainCopy);

  // 2. Build SHA256SUMS_V481.txt & RELEASE_MANIFEST_V481.json
  const trackedRelFiles = [
    'terminal/index.html',
    'founder_private_web3_portal.html',
    'assets/provadia_v440_stream_switches_and_challenge.js',
    'assets/provadia_v480_1000usd_test_and_stage1_archive.js',
    'src/quant_v25/runtime/sovereign_quant_v25_service.mjs',
    'server/quant_v29/google_workspace_and_macro_bridge.mjs',
    'server/quant_v29/live_6stream_and_allpanels_engine.mjs',
    'server/quant_v29/v480_1000usd_14day_test/thousand_dollar_14day_test_engine_v480.mjs',
    'scripts/verify_v481_all_11_stream_cards_window.mjs',
    'proofs/v25_quant/PROVADIA_SOVEREIGN_GLASS_AUDIT_AND_MACRO_CALENDAR.ics',
    'proofs/v25_quant/GENESIS_TO_INFINITY_HASH_CHAIN.jsonl',
    'proofs/v25_quant/v481_all_11_stream_cards_window/MASTER_V481_ALL_11_STREAM_CARDS_WINDOW_PROOF.json',
    'proofs/v25_quant/v481_all_11_stream_cards_window/ALL_11_STREAMS_ROSTER_AND_CARD_GEOMETRY_PROOF.json',
    'proofs/v25_quant/v481_all_11_stream_cards_window/v481_streams_window_scroll1_header_and_cards_1_to_6_4k.png',
    'proofs/v25_quant/v481_all_11_stream_cards_window/v481_streams_window_scroll2_cards_4_to_9_4k.png',
    'proofs/v25_quant/v481_all_11_stream_cards_window/v481_streams_window_scroll3_cards_7_to_11_4k.png',
    'proofs/v25_quant/v481_all_11_stream_cards_window/v481_tab1_unreset_1000usd_headline_and_125_of_125_gates_4k.png',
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
  const sha256SumsPath = path.join(V481_DIR, 'SHA256SUMS_V481.txt');
  fs.writeFileSync(sha256SumsPath, sha256SumsTxt, 'utf8');

  const manifestJson = {
    schema: 'PROVADIA_RELEASE_MANIFEST_V481',
    version: '4.8.1',
    sealedAtUtc: new Date().toISOString(),
    codeCommitSha,
    icsCalendarExactSha256: finalIcsSha,
    hashChainBlockIndex: b32.blockIndex,
    hashChainPrevBlockSha256: b32.prevBlockSha256,
    hashChainBlockSha256: b32.blockSha256,
    sha256SumsDigest: sha256Buf(Buffer.from(sha256SumsTxt, 'utf8')),
    filesCount: manifestEntries.length,
    files: manifestEntries,
    credit: 'A PROVADIA Production.',
  };
  const releaseManifestPath = path.join(V481_DIR, 'RELEASE_MANIFEST_V481.json');
  fs.writeFileSync(releaseManifestPath, JSON.stringify(manifestJson, null, 2), 'utf8');

  // 3. Append-Only Drop Ledger
  const ledgerPath = path.join(REPO_ROOT, 'proofs/v25_quant/PROVADIA_DROP_SEAL_LEDGER.jsonl');
  const existingLines = fs.existsSync(ledgerPath)
    ? fs.readFileSync(ledgerPath, 'utf8').trim().split(/\r?\n/).filter(Boolean)
    : [];
  const existingVersions = new Set(existingLines.map((l) => JSON.parse(l).version));
  if (!existingVersions.has('4.8.1')) {
    fs.appendFileSync(
      ledgerPath,
      JSON.stringify({
        dropSequence: 32,
        version: '4.8.1',
        sealedAtUtc: new Date().toISOString(),
        gitCommitRef: codeCommitSha,
        hashChainBlockIndex: b32.blockIndex,
        prevBlockSha256: b32.prevBlockSha256,
        blockSha256: b32.blockSha256,
        icsCalendarExactSha256: finalIcsSha,
        releaseManifestFile: 'proofs/v25_quant/v481_all_11_stream_cards_window/RELEASE_MANIFEST_V481.json',
        releaseManifestSha256: sha256File(releaseManifestPath),
        sha256SumsFile: 'proofs/v25_quant/v481_all_11_stream_cards_window/SHA256SUMS_V481.txt',
        sha256SumsSha256: sha256File(sha256SumsPath),
        summary: b32.summary,
        credit: 'A PROVADIA Production.',
      }) + '\n'
    );
  }

  // 4. Update journal.html with Block #32
  const journalPath = path.join(REPO_ROOT, 'journal.html');
  if (fs.existsSync(journalPath)) {
    let jHtml = fs.readFileSync(journalPath, 'utf8');
    if (!jHtml.includes('Block #32 (v4.8.1')) {
      jHtml = jHtml.replace(/BLOCK #22 &rarr; BLOCK #\d+/g, 'BLOCK #22 &rarr; BLOCK #32');
      const b32Short = `${b32.blockSha256.slice(0, 16)}...${b32.blockSha256.slice(-8)}`;
      jHtml = jHtml.replace(
        /(<strong>Block #31 \(v4\.8\.0[\s\S]*?\(124\/124 gates\)\.)/,
        `$1<br><br>\n        <strong>Block #32 (v4.8.1 &bull; All 11 Stream Cards Rendered on Streams Window, Exact Count-to-Card Parity, Honest Paused/Vetoed Face Status &amp; Dynamic Birth-Card Hook):</strong> <code>${b32Short}</code> — Rendered all 11/11 streams (Stream 1 .. Stream 11) as complete individual cards on the one streams window with exact count===cards parity, honest paused/vetoed/calibration status on card faces, automatic birth-card rendering for any newly created stream, and 0 reset or change to the running $1,000.00 14-day test clock or Frozen Judge/Gate (125/125 gates).`
      );
      fs.writeFileSync(journalPath, jHtml, 'utf8');
      if (fs.existsSync('/var/www/provadiacoin/journal.html')) {
        fs.copyFileSync(journalPath, '/var/www/provadiacoin/journal.html');
      }
    }
  }

  // 5. Upload all v4.8.1 sealed artifacts, .ics & 4K scroll screenshots to Google Drive with byte-for-byte SHA-256 read-back!
  const filesForVault = [
    masterProofPath,
    rosterProofPath,
    sha256SumsPath,
    releaseManifestPath,
    repoIcsPath,
    ledgerPath,
    repoHashChainCopy,
    shot1,
    shot2,
    shot3,
    shot4,
  ];

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prv-v481-drive-'));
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
    assert.equal(canonicalIcsReadback.readbackSha256, finalIcsSha, 'Drive canonical ICS SHA-256 must match SHA256SUMS_V481');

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
    for (const fp of [masterProofPath, rosterProofPath, sha256SumsPath, releaseManifestPath, shot1, shot2, shot3]) {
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
    schema: 'PROVADIA_V481_BLOCK32_SEAL_AND_DRIVE_READBACK_RECEIPT',
    version: '4.8.1',
    sealedAtUtc: new Date().toISOString(),
    blockIndex: b32.blockIndex,
    prevBlockSha256: b32.prevBlockSha256,
    blockSha256: b32.blockSha256,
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
  const receiptPath = path.join(V481_DIR, 'GOOGLE_DRIVE_V481_READBACK_RECEIPT.json');
  fs.writeFileSync(receiptPath, JSON.stringify(syncReceipt, null, 2), 'utf8');

  console.log(
    JSON.stringify(
      {
        ok: true,
        version: '4.8.1',
        blockIndex: b32.blockIndex,
        blockSha256: b32.blockSha256,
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
