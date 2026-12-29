#!/usr/bin/env node
// PROVADIA Sovereign Glass v4.7.0 (Block #30) — Cryptographic Manifest, Exact .ICS Hash Sync,
// Append-Only Drop Ledger, Genesis-to-Infinity Hash-Chain Sealer & Google Drive Read-Back Uploader
// File: /root/provadia-forge/scripts/seal_v470_block30_and_sync_drive.mjs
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
const V470_DIR = path.join(REPO_ROOT, 'proofs/v25_quant/v470_wakeup_master_drop');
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
  const masterProofPath = path.join(V470_DIR, 'MASTER_V470_WAKEUP_FINISH_ALL_PROOF.json');
  const item1ProofPath = path.join(V470_DIR, 'ITEM1_FULL_CALIBRATION_LOOP_PROOF.json');
  const item2ProofPath = path.join(V470_DIR, 'ITEM2_BOSS_PROVISIONING_AND_OANDA_STATUS_PROOF.json');
  const item3ProofPath = path.join(V470_DIR, 'ITEM3_GROK_BUILDS_3_TO_12_AND_GAP10_LEGAL_PROOF.json');
  const items45ProofPath = path.join(V470_DIR, 'ITEMS4_AND_5_CREATOR_ENGINE_AND_6_LIVE_MOTION_SURVIVORS_PROOF.json');
  const item6ProofPath = path.join(V470_DIR, 'ITEM6_PREPARED_UNFUNDED_SEED_MEASUREMENT_POOL_PROOF.json');

  for (const fp of [masterProofPath, item1ProofPath, item2ProofPath, item3ProofPath, items45ProofPath, item6ProofPath]) {
    assert.equal(fs.existsSync(fp), true, `Missing required proof file: ${fp}`);
  }
  const masterDoc = JSON.parse(fs.readFileSync(masterProofPath, 'utf8'));
  assert.equal(masterDoc.allChecksPassed, true, 'MASTER_V470 allChecksPassed must be true');

  const codeCommitSha = execFileSync('git', ['rev-parse', '--short=8', 'HEAD'], { cwd: REPO_ROOT, encoding: 'utf8' }).trim();

  // 1. Seal Block #30 into GENESIS_TO_INFINITY_HASH_CHAIN.jsonl & Dedicated Vault SQLite + Master Google Doc
  const preLines = fs.readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8').trim().split(/\r?\n/).filter(Boolean);
  assert.ok(preLines.length >= 29, `Expected Block #29 first, got ${preLines.length}`);

  let b30;
  if (preLines.length >= 30 && JSON.parse(preLines[29]).blockType?.startsWith('V470_')) {
    b30 = JSON.parse(preLines[29]);
  } else {
    const fl = masterDoc.finishListItemVerdicts;
    await runGoogleWorkspaceVaultSync({
      appendBlock: {
        blockType:
          'V470_WAKEUP_COMPLETION_CALIBRATION_LOOP_BOSS_PROVISIONING_GROK_12_STACK_TESTNET_X402_6_LIVE_MOTION_SURVIVORS_AND_UNFUNDED_POOL_SEAL',
        summary:
          `v4.7.0 Wake-Up Completion Seal: Item 1 Full EWMA-50 Calibration Loop (${fl.item1_calibrationLoop.reconciledFillsCount} 5-component reconciliations, ` +
          `${fl.item1_calibrationLoop.distinctNonFlatStreamsCount} non-flat streams, ${fl.item1_calibrationLoop.stateTransitionsLoggedCount} drift transitions incl. PAUSED & K=3.5), ` +
          `Item 2 Boss-Locked Terminal Provisioning Desk (honest ${fl.item2_trueOandaConnection.badgeText} until Founder keys land), ` +
          `Item 3 Complete Grok Builds 3-12 + Gap 10 Legal Lock (3-Policy OOS Optimizer, $10-$25k Breakeven Curve, Stress MCR Cluster Veto, Build 6 Integrity Lock, ` +
          `Point-in-Time Toxicity, Build 8 Realism + BUILT-UNPROVEN Harness, Build 9 On-Chain EVM Testnet EIP-3009 tUSDC x402 tx ${fl.item3_remainingGrokBuilds3To12.build9_testnetUsdcEip3009OnChainTxHash}, ` +
          `DeFi $27 Scanner, 22/22 Contract Audit Pack, 5-Bridge Grades), Items 4 & 5 All 6 IN_TEST Survivors Active in Live-Motion Paper ` +
          `(${fl.item5_sixSurvivorsInLiveMotionPaper.totalLiveMotionPaperTradesExecuted} real gated trades, 200-trade proof standard), ` +
          `and Item 6 Prepared Unfunded $0.00 Measurement Pool: 118/118 Gates`,
        lean4ReceiptSha256: null,
        bodyObj: {
          version: '4.7.0',
          codeCommitSha,
          gatesPassed: '118/118',
          finishListVerdicts: fl,
          paperStreamsDefaultCount: 11,
          liveStreamsCount: 0,
          grokGap10LivePermitted: false,
          measurementPoolFundedUsd: 0.0,
          realMoneyMovedOrRequestedUsd: 0.0,
          walletSigningAllowedForAi: false,
          zeroSecretsExposed: true,
        },
      },
    });
    const postLines = fs.readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8').trim().split(/\r?\n/).filter(Boolean);
    b30 = JSON.parse(postLines[29]);
  }

  // Sync /opt/provadia/quant_v29/*.ics -> proofs/v25_quant/*.ics AFTER vault sync and BEFORE SHA256SUMS!
  const repoIcsPath = path.join(REPO_ROOT, 'proofs/v25_quant/PROVADIA_SOVEREIGN_GLASS_AUDIT_AND_MACRO_CALENDAR.ics');
  fs.copyFileSync(DEFAULT_ICS_FILE_PATH, repoIcsPath);
  const finalIcsSha = sha256File(repoIcsPath);
  assert.equal(sha256File(DEFAULT_ICS_FILE_PATH), finalIcsSha, 'ICS opt vs repo SHA-256 mismatch');

  // Verify unbroken hash-chain linkage across Blocks 1..30
  const allBlocks = fs
    .readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8')
    .trim()
    .split(/\r?\n/)
    .filter(Boolean)
    .map((ln) => JSON.parse(ln));
  assert.equal(allBlocks.length, 30, `Expected 30 blocks in hash chain, got ${allBlocks.length}`);
  for (let i = 1; i < allBlocks.length; i++) {
    assert.equal(
      allBlocks[i].prevBlockSha256,
      allBlocks[i - 1].blockSha256,
      `Hash chain broken between Block #${i} and Block #${i + 1}`
    );
  }
  const repoHashChainCopy = path.join(REPO_ROOT, 'proofs/v25_quant/GENESIS_TO_INFINITY_HASH_CHAIN.jsonl');
  fs.copyFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, repoHashChainCopy);

  // 2. Build SHA256SUMS_V470.txt & RELEASE_MANIFEST_V470.json
  const trackedRelFiles = [
    'index.html',
    'terminal/index.html',
    'founder_private_web3_portal.html',
    'assets/provadia_v450_visitor_lock_and_calibration.js',
    'assets/provadia_v460_creator_engine_and_grok_bench.js',
    'assets/provadia_v470_wakeup_finish_all.js',
    'src/quant_v25/runtime/sovereign_quant_v25_service.mjs',
    'server/quant_v29/google_workspace_and_macro_bridge.mjs',
    'server/quant_v29/v470_wakeup_completion/item1_full_calibration_loop_v470.mjs',
    'server/quant_v29/v470_wakeup_completion/item2_boss_venue_provisioning_and_oanda_v470.mjs',
    'server/quant_v29/v470_wakeup_completion/item3_grok_remaining_builds_3_to_12_v470.mjs',
    'server/quant_v29/v470_wakeup_completion/items4_5_live_motion_survivors_runner_v470.mjs',
    'server/quant_v29/v470_wakeup_completion/item6_seed_measurement_pool_v470.mjs',
    'scripts/verify_v470_wakeup_finish_all.mjs',
    'proofs/v25_quant/PROVADIA_SOVEREIGN_GLASS_AUDIT_AND_MACRO_CALENDAR.ics',
    'proofs/v25_quant/GENESIS_TO_INFINITY_HASH_CHAIN.jsonl',
    'proofs/v25_quant/v470_wakeup_master_drop/MASTER_V470_WAKEUP_FINISH_ALL_PROOF.json',
    'proofs/v25_quant/v470_wakeup_master_drop/ITEM1_FULL_CALIBRATION_LOOP_PROOF.json',
    'proofs/v25_quant/v470_wakeup_master_drop/ITEM2_BOSS_PROVISIONING_AND_OANDA_STATUS_PROOF.json',
    'proofs/v25_quant/v470_wakeup_master_drop/ITEM3_GROK_BUILDS_3_TO_12_AND_GAP10_LEGAL_PROOF.json',
    'proofs/v25_quant/v470_wakeup_master_drop/ITEMS4_AND_5_CREATOR_ENGINE_AND_6_LIVE_MOTION_SURVIVORS_PROOF.json',
    'proofs/v25_quant/v470_wakeup_master_drop/ITEM6_PREPARED_UNFUNDED_SEED_MEASUREMENT_POOL_PROOF.json',
    'proofs/v25_quant/v470_wakeup_master_drop/v470_item1_calibration_loop_and_6_live_motion_survivors_4k.png',
    'proofs/v25_quant/v470_wakeup_master_drop/v470_item2_oanda_provisioning_item6_seed_pool_and_grok_3_to_9_4k.png',
    'proofs/v25_quant/v470_wakeup_master_drop/v470_grok_breakeven_defi_27_contracts_22_bridges_5_and_gap10_4k.png',
    'proofs/v25_quant/v470_wakeup_master_drop/v470_tab4_five_columns_and_118_of_118_gates_green_4k.png',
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
  const sha256SumsPath = path.join(V470_DIR, 'SHA256SUMS_V470.txt');
  fs.writeFileSync(sha256SumsPath, sha256SumsTxt, 'utf8');

  const manifestJson = {
    schema: 'PROVADIA_RELEASE_MANIFEST_V470',
    version: '4.7.0',
    sealedAtUtc: new Date().toISOString(),
    codeCommitSha,
    icsCalendarExactSha256: finalIcsSha,
    hashChainBlockIndex: b30.blockIndex,
    hashChainPrevBlockSha256: b30.prevBlockSha256,
    hashChainBlockSha256: b30.blockSha256,
    sha256SumsDigest: sha256Buf(Buffer.from(sha256SumsTxt, 'utf8')),
    filesCount: manifestEntries.length,
    files: manifestEntries,
    credit: 'A PROVADIA Production.',
  };
  const releaseManifestPath = path.join(V470_DIR, 'RELEASE_MANIFEST_V470.json');
  fs.writeFileSync(releaseManifestPath, JSON.stringify(manifestJson, null, 2), 'utf8');

  // 3. Append-Only Drop Ledger
  const ledgerPath = path.join(REPO_ROOT, 'proofs/v25_quant/PROVADIA_DROP_SEAL_LEDGER.jsonl');
  const existingLines = fs.existsSync(ledgerPath)
    ? fs.readFileSync(ledgerPath, 'utf8').trim().split(/\r?\n/).filter(Boolean)
    : [];
  const existingVersions = new Set(existingLines.map((l) => JSON.parse(l).version));
  if (!existingVersions.has('4.7.0')) {
    fs.appendFileSync(
      ledgerPath,
      JSON.stringify({
        dropSequence: 30,
        version: '4.7.0',
        sealedAtUtc: new Date().toISOString(),
        gitCommitRef: codeCommitSha,
        hashChainBlockIndex: b30.blockIndex,
        prevBlockSha256: b30.prevBlockSha256,
        blockSha256: b30.blockSha256,
        icsCalendarExactSha256: finalIcsSha,
        releaseManifestFile: 'proofs/v25_quant/v470_wakeup_master_drop/RELEASE_MANIFEST_V470.json',
        releaseManifestSha256: sha256File(releaseManifestPath),
        sha256SumsFile: 'proofs/v25_quant/v470_wakeup_master_drop/SHA256SUMS_V470.txt',
        sha256SumsSha256: sha256File(sha256SumsPath),
        summary: b30.summary,
        credit: 'A PROVADIA Production.',
      }) + '\n'
    );
  }

  // 4. Update journal.html with Block #30
  const journalPath = path.join(REPO_ROOT, 'journal.html');
  if (fs.existsSync(journalPath)) {
    let jHtml = fs.readFileSync(journalPath, 'utf8');
    if (!jHtml.includes('Block #30 (v4.7.0')) {
      jHtml = jHtml.replace(/BLOCK #22 &rarr; BLOCK #\d+/g, 'BLOCK #22 &rarr; BLOCK #30');
      const b30Short = `${b30.blockSha256.slice(0, 16)}...${b30.blockSha256.slice(-8)}`;
      jHtml = jHtml.replace(
        /(<strong>Block #29 \(v4\.6\.0[\s\S]*?\(112\/112 gates\)\.)/,
        `$1<br><br>\n        <strong>Block #30 (v4.7.0 &bull; Calibration Loop, Boss Provisioning, Grok Builds 3&ndash;12 + Testnet x402, 6 Live-Motion Survivors &amp; Prepared Unfunded Pool):</strong> <code>${b30Short}</code> — Section B Part 6 EWMA-50 5-component Calibration Loop (3,021+ fills reconciled, real PAUSED &amp; K=3.5 drift transitions), Boss-locked Terminal Venue Provisioning Desk (honest LIVE KEYS NOT CONFIGURED badge), Grok Builds 3&ndash;12 + Gap 10 Legal Readiness Gate (incl. on-chain EVM Testnet EIP-3009 tUSDC x402 settlement, DeFi $27 Scanner, 22/22 Contract Audit Pack, 5-Bridge Grades), all 6 IN_TEST survivors active in live-motion paper on live OKX 1H candles (200-trade proof standard), and prepared $0.00 Measurement Pool (118/118 gates).`
      );
      fs.writeFileSync(journalPath, jHtml, 'utf8');
      if (fs.existsSync('/var/www/provadiacoin/journal.html')) {
        fs.copyFileSync(journalPath, '/var/www/provadiacoin/journal.html');
      }
    }
  }

  // 5. Upload all v4.7.0 sealed artifacts, .ics & 4K screenshots to Google Drive with byte-for-byte SHA-256 read-back!
  const filesForVault = [
    masterProofPath,
    item1ProofPath,
    item2ProofPath,
    item3ProofPath,
    items45ProofPath,
    item6ProofPath,
    sha256SumsPath,
    releaseManifestPath,
    repoIcsPath,
    ledgerPath,
    repoHashChainCopy,
    path.join(V470_DIR, 'v470_item1_calibration_loop_and_6_live_motion_survivors_4k.png'),
    path.join(V470_DIR, 'v470_item2_oanda_provisioning_item6_seed_pool_and_grok_3_to_9_4k.png'),
    path.join(V470_DIR, 'v470_grok_breakeven_defi_27_contracts_22_bridges_5_and_gap10_4k.png'),
    path.join(V470_DIR, 'v470_tab4_five_columns_and_118_of_118_gates_green_4k.png'),
  ];

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prv-v470-drive-'));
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
    assert.equal(canonicalIcsReadback.readbackSha256, finalIcsSha, 'Drive canonical ICS SHA-256 must match SHA256SUMS_V470');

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
      item1ProofPath,
      item3ProofPath,
      items45ProofPath,
      item6ProofPath,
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

  const driveReceiptPath = path.join(V470_DIR, 'DRIVE_UPLOAD_AND_SHA256_READBACK_V470.json');
  fs.writeFileSync(
    driveReceiptPath,
    JSON.stringify(
      {
        schema: 'PROVADIA_V470_DRIVE_READBACK_RECEIPT',
        completedAtUtc: new Date().toISOString(),
        block30Sha256: b30.blockSha256,
        prevBlock29Sha256: b30.prevBlockSha256,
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
        blockIndex: b30.blockIndex,
        prevBlock29Sha256: b30.prevBlockSha256,
        block30Sha256: b30.blockSha256,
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
  console.error('SEAL_V470_FAILED:', err);
  process.exit(1);
});
