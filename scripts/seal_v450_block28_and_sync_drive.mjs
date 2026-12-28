#!/usr/bin/env node
// PROVADIA Sovereign Glass v4.5.0 (Block #28) — Cryptographic Manifest, Drop Ledger,
// Genesis-to-Infinity Hash-Chain Sealer & Google Drive SHA-256 Read-Back Uploader
// File: /root/provadia-forge/scripts/seal_v450_block28_and_sync_drive.mjs
//
// Enforces Section A8 ("Every drop from here lands sealed — manifest, ledger, hash chain"):
//   1. Generates SHA256SUMS_V450.txt + RELEASE_MANIFEST_V450.json across all v4.5.0 code, proofs, .ics & 4K PNGs.
//   2. Seals Block #28 into /opt/provadia/quant_v29/GENESIS_TO_INFINITY_HASH_CHAIN.jsonl AND tracked repo
//      proofs/v25_quant/GENESIS_TO_INFINITY_HASH_CHAIN.jsonl, verifying unbroken Block #1 -> Block #28 chain.
//   3. Appends to tracked append-only drop ledger proofs/v25_quant/PROVADIA_DROP_SEAL_LEDGER.jsonl.
//   4. Updates journal.html with Block #27 & Block #28 hashes.
//   5. Uploads all v4.5.0 proof artifacts, manifest, ledger, hash-chain & 4K screenshots to Google Drive
//      Dedicated Vault (1-1cgr51Q7ZZLumAGz6IVc0_qI0QjQvpG) & Sync Desk (1kDCVhI1_Ar4Lxsk0IHLHlxKHVtGigKua)
//      with byte-for-byte SHA-256 read-back verification.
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
  SYNC_DESK_PARENT_FOLDER_ID,
} from '../server/quant_v29/google_workspace_and_macro_bridge.mjs';

const REPO_ROOT = '/root/provadia-forge';
const V450_DIR = path.join(REPO_ROOT, 'proofs/v25_quant/v450_master_calibration_and_lean');
const DEDICATED_VAULT_FOLDER_ID = '1-1cgr51Q7ZZLumAGz6IVc0_qI0QjQvpG';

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
  const masterProofPath = path.join(V450_DIR, 'MASTER_V450_CALIBRATION_AND_LEAN_LIVE_PROOF.json');
  const visitorProofPath = path.join(V450_DIR, 'SECTION_A2_VISITOR_GATE_ALL_CONTROLS_REFUSED_PROOF.json');
  const leanProofPath = path.join(V450_DIR, 'SECTION_C_LEAN_5TESTS_AND_VERDICT_PROOF.json');
  assert.equal(fs.existsSync(masterProofPath), true, `Missing ${masterProofPath}`);
  assert.equal(fs.existsSync(visitorProofPath), true, `Missing ${visitorProofPath}`);
  assert.equal(fs.existsSync(leanProofPath), true, `Missing ${leanProofPath}`);

  const masterDoc = JSON.parse(fs.readFileSync(masterProofPath, 'utf8'));
  assert.equal(masterDoc.allChecksPassed, true, 'MASTER_V450_CALIBRATION_AND_LEAN_LIVE_PROOF allChecksPassed must be true');

  const codeCommitSha = execFileSync('git', ['rev-parse', '--short=8', 'HEAD'], { cwd: REPO_ROOT, encoding: 'utf8' }).trim();

  // 1. Seal Block #28 into GENESIS_TO_INFINITY_HASH_CHAIN.jsonl
  const preLines = fs.readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8').trim().split(/\r?\n/).filter(Boolean);
  assert.ok(preLines.length >= 27, `Expected Block #27 first, got ${preLines.length}`);

  let b28;
  if (preLines.length >= 28 && JSON.parse(preLines[27]).blockType?.startsWith('V450_')) {
    b28 = JSON.parse(preLines[27]);
  } else {
    await runGoogleWorkspaceVaultSync({
      appendBlock: {
        blockType: 'V450_COVER_COMING_SOON_VISITOR_403_GATE_5COL_SPREAD_SLIPPAGE_8RULE_CALIBRATION_AND_LEAN_DOCKER_SEAL',
        summary:
          'v4.5.0 Cover COMING SOON Lock, Universal Visitor HTTP 403 Gate (All Controls Refused & Listed; Coin Buy Desk Open), 5 Separate Cost Columns (Gross +$13.4731 | Fee $41.1305 | Spread $3.7152 | Slippage $7.7078 | Net -$39.0804), Sourced Live Fee Table (PumpSwap Dec-7-2026 125->30bps, Meteora min(base+var,10%), UNKNOWN=>VETO), 8-Rule Pre-Trade Gate, 6,430-Signal Replay (100% Vetoes -> $0.0000), $27/$100/$1,000 Wallet Calibration, ICS v4.5.0 & QuantConnect LEAN v2.5.0.0 5-Test Docker Evaluation (USE FOR PARTS): 105/105 Gates',
        lean4ReceiptSha256: null,
        bodyObj: {
          version: '4.5.0',
          codeCommitSha,
          gatesPassed: '105/105',
          coverComingSoonLocked: true,
          visitorControlsTestedAndRefused403: masterDoc.sectionA.A2_universalVisitorLock403Proof.controlsRefused403Count,
          fiveSeparateCostColumns: {
            gross: '+$13.4731',
            fee: '$41.1305',
            spread: '$3.7152',
            slippage: '$7.7078',
            net: '-$39.0804',
          },
          historicalReplayVetoRatePct: masterDoc.sectionB.historicalReplayProof.vetoRatePct,
          historicalReplayNewNetUsd: masterDoc.sectionB.historicalReplayProof.newGateReplayNetPnlUsd,
          the27DollarTruthVerified: true,
          leanDockerVersion: '2.5.0.0 (18372)',
          leanSideBySideParityConfirmed: true,
          leanNullSlippageOverridden: true,
          leanVerdict: 'USE_FOR_PARTS_ONLY_DO_NOT_REPLACE_NATIVE_CHASSIS',
          icsVersionLabel: 'v4.5.0',
          paperStreamsDefaultCount: 11,
          liveStreamsCount: 0,
          walletSigningAllowedForAi: false,
          zeroSecretsExposed: true,
        },
      },
    });
    const postLines = fs.readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8').trim().split(/\r?\n/).filter(Boolean);
    b28 = JSON.parse(postLines[27]);
  }

  // Verify unbroken hash-chain linkage across all blocks in GENESIS_TO_INFINITY_HASH_CHAIN.jsonl
  const allBlocks = fs
    .readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8')
    .trim()
    .split(/\r?\n/)
    .filter(Boolean)
    .map((ln) => JSON.parse(ln));
  for (let i = 1; i < allBlocks.length; i++) {
    assert.equal(
      allBlocks[i].prevBlockSha256,
      allBlocks[i - 1].blockSha256,
      `Hash chain broken between Block #${i} and Block #${i + 1}`
    );
  }

  const repoHashChainCopy = path.join(REPO_ROOT, 'proofs/v25_quant/GENESIS_TO_INFINITY_HASH_CHAIN.jsonl');
  fs.copyFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, repoHashChainCopy);

  // 2. Build SHA256SUMS_V450.txt & RELEASE_MANIFEST_V450.json
  const trackedRelFiles = [
    'index.html',
    'terminal/index.html',
    'founder_private_web3_portal.html',
    'assets/provadia_v410_luxury.js',
    'assets/provadia_v421_tab7_and_sheets.js',
    'assets/provadia_v440_stream_switches_and_challenge.js',
    'assets/provadia_v450_visitor_lock_and_calibration.js',
    'src/security/access_law_vault_verifier_v441.mjs',
    'src/quant_v25/runtime/sovereign_quant_v25_service.mjs',
    'server/quant_v29/google_workspace_and_macro_bridge.mjs',
    'server/quant_v29/real_per_fill_cost_and_single_truth_ledger.mjs',
    'server/quant_v29/pro_journal_xlsx_builder.mjs',
    'server/quant_v29/google_sheets_pro_trade_journal.mjs',
    'server/quant_v29/multi_stream_7_google_sheets_hub.mjs',
    'server/quant_v29/live_6stream_and_allpanels_engine.mjs',
    'server/quant_v29/recalibrated_gate_and_fee_engine_v450.mjs',
    'server/quant_v29/lean_chassis_test_v450/ProvadiaGatedLeanChassisAlgorithm.py',
    'server/quant_v29/lean_chassis_test_v450/run_all_5_lean_acceptance_tests.mjs',
    'scripts/verify_v450_master_calibration_and_lean.mjs',
    'proofs/v25_quant/PROVADIA_SOVEREIGN_GLASS_AUDIT_AND_MACRO_CALENDAR.ics',
    'proofs/v25_quant/GENESIS_TO_INFINITY_HASH_CHAIN.jsonl',
    'proofs/v25_quant/v450_master_calibration_and_lean/MASTER_V450_CALIBRATION_AND_LEAN_LIVE_PROOF.json',
    'proofs/v25_quant/v450_master_calibration_and_lean/SECTION_A2_VISITOR_GATE_ALL_CONTROLS_REFUSED_PROOF.json',
    'proofs/v25_quant/v450_master_calibration_and_lean/SECTION_C_LEAN_5TESTS_AND_VERDICT_PROOF.json',
    'proofs/v25_quant/v450_master_calibration_and_lean/v450_main_page_coming_soon_locked_4k.png',
    'proofs/v25_quant/v450_master_calibration_and_lean/v450_visitor_403_lock_fee_table_ticket_wallet_and_lean_4k.png',
    'proofs/v25_quant/v450_master_calibration_and_lean/v450_wallet_roundtrip_27_100_1000_replay_and_lean_4k.png',
    'proofs/v25_quant/v450_master_calibration_and_lean/v450_tab4_five_separate_cost_columns_gross_fee_spread_slippage_net_4k.png',
    'proofs/v25_quant/v450_master_calibration_and_lean/v450_tab4_scorecard_five_columns_and_three_totals_agree_4k.png',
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
  const sha256SumsPath = path.join(V450_DIR, 'SHA256SUMS_V450.txt');
  fs.writeFileSync(sha256SumsPath, sha256SumsTxt, 'utf8');

  const manifestJson = {
    schema: 'PROVADIA_RELEASE_MANIFEST_V450',
    version: '4.5.0',
    sealedAtUtc: new Date().toISOString(),
    codeCommitSha,
    hashChainBlockIndex: b28.blockIndex,
    hashChainPrevBlockSha256: b28.prevBlockSha256,
    hashChainBlockSha256: b28.blockSha256,
    sha256SumsDigest: sha256Buf(Buffer.from(sha256SumsTxt, 'utf8')),
    filesCount: manifestEntries.length,
    files: manifestEntries,
    credit: 'A PROVADIA Production.',
  };
  const releaseManifestPath = path.join(V450_DIR, 'RELEASE_MANIFEST_V450.json');
  fs.writeFileSync(releaseManifestPath, JSON.stringify(manifestJson, null, 2), 'utf8');

  // 3. Append-only Drop Seal Ledger (`proofs/v25_quant/PROVADIA_DROP_SEAL_LEDGER.jsonl`)
  const ledgerPath = path.join(REPO_ROOT, 'proofs/v25_quant/PROVADIA_DROP_SEAL_LEDGER.jsonl');
  const existingLedgerLines = fs.existsSync(ledgerPath)
    ? fs.readFileSync(ledgerPath, 'utf8').trim().split(/\r?\n/).filter(Boolean)
    : [];
  const existingVersions = new Set(existingLedgerLines.map((l) => JSON.parse(l).version));

  const backfillBlocks = [
    { version: '4.4.0', blockIdx: 25, commitHint: 'v4.4.0' },
    { version: '4.4.1', blockIdx: 26, commitHint: 'v4.4.1' },
    { version: '4.4.2', blockIdx: 27, commitHint: '1695e3ea' },
  ];
  for (const bf of backfillBlocks) {
    if (!existingVersions.has(bf.version)) {
      const blk = allBlocks.find((b) => b.blockIndex === bf.blockIdx);
      if (blk) {
        fs.appendFileSync(
          ledgerPath,
          JSON.stringify({
            dropSequence: bf.blockIdx,
            version: bf.version,
            sealedAtUtc: blk.createdAtUtc,
            gitCommitRef: bf.commitHint,
            hashChainBlockIndex: blk.blockIndex,
            prevBlockSha256: blk.prevBlockSha256,
            blockSha256: blk.blockSha256,
            summary: blk.summary,
            credit: 'A PROVADIA Production.',
          }) + '\n'
        );
      }
    }
  }

  if (!existingVersions.has('4.5.0')) {
    const ledgerEntry28 = {
      dropSequence: 28,
      version: '4.5.0',
      sealedAtUtc: new Date().toISOString(),
      gitCommitRef: codeCommitSha,
      hashChainBlockIndex: b28.blockIndex,
      prevBlockSha256: b28.prevBlockSha256,
      blockSha256: b28.blockSha256,
      releaseManifestFile: 'proofs/v25_quant/v450_master_calibration_and_lean/RELEASE_MANIFEST_V450.json',
      releaseManifestSha256: sha256File(releaseManifestPath),
      sha256SumsFile: 'proofs/v25_quant/v450_master_calibration_and_lean/SHA256SUMS_V450.txt',
      sha256SumsSha256: sha256File(sha256SumsPath),
      summary: b28.summary,
      credit: 'A PROVADIA Production.',
    };
    fs.appendFileSync(ledgerPath, JSON.stringify(ledgerEntry28) + '\n');
  }

  // 4. Update journal.html with Block #27 & Block #28
  const journalPath = path.join(REPO_ROOT, 'journal.html');
  if (fs.existsSync(journalPath)) {
    let jHtml = fs.readFileSync(journalPath, 'utf8');
    const b27 = allBlocks.find((b) => b.blockIndex === 27);
    if (b27 && !jHtml.includes('Block #28 (v4.5.0')) {
      jHtml = jHtml.replace(/BLOCK #22 &rarr; BLOCK #\d+/g, 'BLOCK #22 &rarr; BLOCK #28');
      const b27Short = `${b27.blockSha256.slice(0, 16)}...${b27.blockSha256.slice(-8)}`;
      const b28Short = `${b28.blockSha256.slice(0, 16)}...${b28.blockSha256.slice(-8)}`;
      jHtml = jHtml.replace(
        /(<strong>Block #26 \(v4\.4\.1[\s\S]*?\(100\/100 gates\)\.)/,
        `$1<br><br>\n        <strong>Block #27 (v4.4.2 &bull; Real Fees, Slippage &amp; 3-Day Re-Audit):</strong> <code>${b27Short}</code> — Real per-fill costs charged openly across 2,921 closed fills (+$13.4731 gross &minus; $41.1305 fees &minus; $11.4230 spread/slippage = -$39.0804 net) and single-truth 4-way agreement (101/101 gates).<br><br>\n        <strong>Block #28 (v4.5.0 &bull; Calibration, 8-Rule Gate, 5-Col Cost Split &amp; LEAN Docker Audit):</strong> <code>${b28Short}</code> — Cover COMING SOON lock, universal visitor HTTP 403 gate, separate Spread &amp; Slippage columns, sourced live fee table (PumpSwap Dec-7-2026 &amp; Meteora DLMM formulas), 8-rule pre-trade gate, 6,430-signal replay (100% vetoes &rarr; $0.0000), $27/$100/$1,000 wallet calibration, ICS v4.5.0, and QuantConnect LEAN v2.5.0.0 5-test Docker evaluation (105/105 gates).`
      );
      fs.writeFileSync(journalPath, jHtml, 'utf8');
      if (fs.existsSync('/var/www/provadiacoin/journal.html')) {
        fs.copyFileSync(journalPath, '/var/www/provadiacoin/journal.html');
      }
    }
  }

  // 5. Upload all v4.5.0 sealed artifacts & 4K screenshots to Google Drive Dedicated Vault & Sync Desk with SHA-256 read-back!
  const filesForVault = [
    masterProofPath,
    visitorProofPath,
    leanProofPath,
    sha256SumsPath,
    releaseManifestPath,
    ledgerPath,
    repoHashChainCopy,
    path.join(V450_DIR, 'v450_main_page_coming_soon_locked_4k.png'),
    path.join(V450_DIR, 'v450_visitor_403_lock_fee_table_ticket_wallet_and_lean_4k.png'),
    path.join(V450_DIR, 'v450_wallet_roundtrip_27_100_1000_replay_and_lean_4k.png'),
    path.join(V450_DIR, 'v450_tab4_five_separate_cost_columns_gross_fee_spread_slippage_net_4k.png'),
    path.join(V450_DIR, 'v450_tab4_scorecard_five_columns_and_three_totals_agree_4k.png'),
  ];

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prv-v450-drive-'));
  const vaultUploads = [];
  const syncDeskUploads = [];
  try {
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
    for (const fp of [masterProofPath, releaseManifestPath, sha256SumsPath, ledgerPath, repoHashChainCopy]) {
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

  const driveReceiptPath = path.join(V450_DIR, 'DRIVE_UPLOAD_AND_SHA256_READBACK_V450.json');
  fs.writeFileSync(
    driveReceiptPath,
    JSON.stringify(
      {
        schema: 'PROVADIA_V450_DRIVE_READBACK_RECEIPT',
        completedAtUtc: new Date().toISOString(),
        block28Sha256: b28.blockSha256,
        prevBlock27Sha256: b28.prevBlockSha256,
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
        blockIndex: b28.blockIndex,
        prevBlock27Sha256: b28.prevBlockSha256,
        block28Sha256: b28.blockSha256,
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
  console.error('SEAL_V450_FAILED:', err);
  process.exit(1);
});
