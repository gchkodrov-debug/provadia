#!/usr/bin/env node
/**
 * PROVADIA Sovereign Glass v4.1.0 (Block #20) — Append-Only Hash-Chain & Google Drive Vault Seal
 * Preserves Blocks #1..#19 byte-identical, appends Block #20 (`v4.1.0` — 89/89 Audited Gates) to
 * `/opt/provadia/quant_v29/GENESIS_TO_INFINITY_HASH_CHAIN.jsonl` + Master Google Doc
 * (`1G1IYO9n9Uy3xGcrOdguZVtLxC_KCLO4ajOEAx-0-b2A`), and uploads + SHA-256 read-back verifies:
 *   - `SOVEREIGN_GLASS_V410_PROOF.json`
 *   - `v410_front_cover_coin_in_globe_4k.png`
 *   - `v410_direct_access_8door_directory_4k.png`
 *   - `v410_5_narrative_subpages_4k.png`
 *   - `v410_tab6_single_tradingview_and_wagon_read_4k.png`
 *   - `GENESIS_TO_INFINITY_HASH_CHAIN.jsonl` (20 blocks)
 *   - `founder_quant_corpus_v410.duckdb`
 *   - `PROVADIA_SOVEREIGN_GLASS_V370_ULTIMATE_3MODEL_RUNPOD_BUNDLE.tar.gz`
 *   - `DRIVE_UPLOAD_AND_SHA256_MANIFEST_V410.json`
 * in Dedicated Google Drive Vault (`1-1cgr51Q7ZZLumAGz6IVc0_qI0QjQvpG`) and Shared Sync Desk.
 * A PROVADIA Production.
 */

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { runGoogleWorkspaceVaultSync } from './sync_google_workspace_vault_v294.mjs';
import {
  DEDICATED_VAULT_SUBFOLDER_NAME,
  DEFAULT_HASH_CHAIN_JSONL_PATH,
  SYNC_DESK_PARENT_FOLDER_ID,
} from '../server/quant_v29/google_workspace_and_macro_bridge.mjs';

const ROOT = '/root/provadia-forge';
const PROOF_DIR = path.join(ROOT, 'proofs/v25_quant');
const CORPUS_V410_PATH = '/opt/provadia/quant_v29_forge/founder_quant_corpus_v410.duckdb';
const BUNDLE_V410_PATH =
  '/opt/provadia/quant_v29_forge/PROVADIA_SOVEREIGN_GLASS_V370_ULTIMATE_3MODEL_RUNPOD_BUNDLE.tar.gz';

const EXPECTED_PRIOR_BLOCKS_1_TO_19 = [
  '3b72cbcc503eee34ceb47942d59f1bb82f94689f805fa269fce88a751432fc8c', // #1
  '8771db7a432025f4844edafbd54c347eb2e400fd96ceeab94ef4cca23a56d9a7', // #2
  '6b9419c35d384a09fd85ff7208e86f2334c029d805ea827c29ad79600324c722', // #3
  '7df57b45cacf7f88fa0a95ed1f2d9204f01570cfc93ec2a67885ff50cdfdbeb2', // #4
  '83802dfad826644b1af0b53d544dbee3bf5bf4d31cf6a3f026d502d5ba6bbf4a', // #5
  'deb65638db1807c94c6a8b43d46718d04d19efe26454c96ce7a9c60d73c9cca4', // #6
  'f685e4ffdf60b7089edb7084d5d5380dca510c8aa28ece3e5fcd85ead95b6f25', // #7
  'aa8d09ae7b13cc0995d18253aef25fc548196ef9009606c1efa1013d5f44e519', // #8
  '5dc6311f24ea46d0f0e963c3af0132e9480e5c1c2a8cce167baf9f2a67381b75', // #9
  'd1bf6d75adce2e86de73fc1ed2597b6ce685090ee595b015707690424ef4caf7', // #10
  'fa817a425e4ad8c65c59e7593824b033f4be334aef1bbddb1ca5512b9f656c87', // #11
  'e196c04eb98110d78e12559955e05884a49767959eb9ae5e69028f55f5775262', // #12
  '53d092c7f3e04f7ea5eaae6354a8ebd4bb1392aa879c8ee7aa580ccd5106cc45', // #13
  '3bd03a63bba2c2f82ce969d10ccc9890b3740f80ee6f9475f08d68dbc0e429c0', // #14
  '51ef54b20629197027c4571604ab9eaf0d2a3871f712a5a61e0538d87b458c5a', // #15
  'a8a0e42587fcf075dd0f913e4895e85a0e0e0e25e9013f35c5e9ff7d188d3829', // #16
  '36b11cb01b5a0bcfc5bb39fd4fc1805c76cbe1e3b40d57a3947bd4b1aad89b27', // #17
  '4db181e83235a05f8603165d2a82e87f0af8dfcfec1a6ed59de8b0121970407c', // #18
  'fe120d7470634d756a855b4ef6f9fc88997cd3a7bd65350617e8ed1d589b155b', // #19
];

const sha256File = (fp) => crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex');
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
  const raw = runCli('gdrive', ['readonly', 'ls', folderId, '--max', '190', '--json'], 60_000);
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

async function main() {
  const preLines = fs.readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8').trim().split(/\r?\n/).filter(Boolean);
  assert.ok(preLines.length === 19 || preLines.length === 20, `Expected 19 or 20 blocks, got ${preLines.length}`);
  for (let i = 0; i < 19; i++) {
    assert.equal(JSON.parse(preLines[i]).blockSha256, EXPECTED_PRIOR_BLOCKS_1_TO_19[i], `Block #${i + 1} drifted!`);
  }

  const proofV410Path = path.join(PROOF_DIR, 'SOVEREIGN_GLASS_V410_PROOF.json');
  const proofV410 = JSON.parse(fs.readFileSync(proofV410Path, 'utf8'));
  assert.equal(proofV410.ok, true);
  assert.equal(proofV410.auditedGates.passed, 89);

  const corpusSha256 = sha256File(CORPUS_V410_PATH);
  const bundleSha256 = sha256File(BUNDLE_V410_PATH);

  const sync20 = await runGoogleWorkspaceVaultSync({
    appendBlock: {
      blockType:
        'V410_LUXURY_FRONT_COVER_5_NARRATIVE_SUBPAGES_8DOOR_DIRECTORY_SINGLE_TAB6_TRADINGVIEW_SEARCH_AND_12LAW_WAGON_READ_SEAL',
      summary:
        'v4.1.0 Obsidian Marble & 24k-Gold Front Cover (/index.html) with 4K Coin-in-Globe Canvas, 8-Door Direct Customer Portal, 5 Narrative Monographs (/technology, /innovation, /performance, /heritage, /journal), Migrated /terminal/ with Unified Single Tab #6 TradingView Multi-Asset Search (0 Tab #7 / 0 Pill Wall), and 12-Law Sovereign Wagon Read Protocol across UI + 3 Live Models + 38,489-Row RunPod DuckDB Corpus: 89/89 Gates',
      lean4ReceiptSha256: null,
      bodyObj: {
        version: '4.1.0',
        gatesPassed: '89/89',
        gateBuckets: proofV410.auditedGates.bucketCounts,
        frontCoverAnd5SubpagesHttp200: true,
        all8PortalDoorsAnd7InstallersHttp200: true,
        singleTab6TradingViewMultiAssetSearchVerified: true,
        eurcadLaw12Calibration: 'AT THE BOTTOM / 100th Wagon — NOWHERE. Flat. Watch.',
        board27SweepCounts: { atTheAoiGettingReady: 3, onTheWayToTheAoi: 4, nowhere: 20, firedTriggers: 0 },
        corpusV410Sha256: corpusSha256,
        bundleV370RepackedSha256: bundleSha256,
        defaultExecutionMode: 'PAPER_REAL_CHAIN',
        signAllowed: false,
      },
      dedupeByTypeAndSummary: true,
    },
  });

  const postLines = fs.readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8').trim().split(/\r?\n/).filter(Boolean);
  assert.equal(postLines.length, 20);
  for (let i = 0; i < 19; i++) {
    assert.equal(JSON.parse(postLines[i]).blockSha256, EXPECTED_PRIOR_BLOCKS_1_TO_19[i]);
  }
  const b20 = JSON.parse(postLines[19]);
  assert.equal(b20.prevBlockSha256, EXPECTED_PRIOR_BLOCKS_1_TO_19[18]);

  const repoHashChainCopy = path.join(PROOF_DIR, 'GENESIS_TO_INFINITY_HASH_CHAIN.jsonl');
  fs.copyFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, repoHashChainCopy);

  const vaultSubfolderId = sync20.dedicatedSubfolderId || '1-1cgr51Q7ZZLumAGz6IVc0_qI0QjQvpG';
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prv-v410-drive-'));

  try {
    const vaultItems = listFolderItems(vaultSubfolderId);
    const vaultByName = new Map(vaultItems.map((i) => [i.name, i.id]));

    const filesToUpload = [
      proofV410Path,
      path.join(PROOF_DIR, 'v410_front_cover_coin_in_globe_4k.png'),
      path.join(PROOF_DIR, 'v410_direct_access_8door_directory_4k.png'),
      path.join(PROOF_DIR, 'v410_5_narrative_subpages_4k.png'),
      path.join(PROOF_DIR, 'v410_tab6_single_tradingview_and_wagon_read_4k.png'),
      repoHashChainCopy,
      CORPUS_V410_PATH,
      BUNDLE_V410_PATH,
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

    const mfOutPath = path.join(PROOF_DIR, 'DRIVE_UPLOAD_AND_SHA256_MANIFEST_V410.json');
    fs.writeFileSync(
      mfOutPath,
      JSON.stringify(
        {
          schema: 'PROVADIA_V410_BLOCK20_DUAL_VAULT_MANIFEST',
          version: '4.1.0',
          blockNumberSealed: 20,
          block20Sha256: b20.blockSha256,
          prevBlock19Sha256: b20.prevBlockSha256,
          blocks1To19UntouchedExact: true,
          hashChainTotalBlocks: 20,
          hashChainFileSha256: sha256File(repoHashChainCopy),
          corpusV410Sha256: corpusSha256,
          bundleV370RepackedSha256: bundleSha256,
          verifiedAtUtc: new Date().toISOString(),
          dedicatedVaultSubfolder: { name: DEDICATED_VAULT_SUBFOLDER_NAME, subfolderId: vaultSubfolderId },
          masterGoogleDocId: sync20.masterGoogleDocId || '1G1IYO9n9Uy3xGcrOdguZVtLxC_KCLO4ajOEAx-0-b2A',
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

    const parentItems = listFolderItems(SYNC_DESK_PARENT_FOLDER_ID);
    const parentByName = new Map(parentItems.map((i) => [i.name, i.id]));
    const mfInParent = uploadOrUpdateAndVerifyReadback({
      localPath: mfOutPath,
      parentFolderId: SYNC_DESK_PARENT_FOLDER_ID,
      existingFileId: parentByName.get(path.basename(mfOutPath)) || null,
      tmpDir,
    });

    console.log(
      JSON.stringify(
        {
          ok: true,
          blockNumberSealed: 20,
          block20Sha256: b20.blockSha256,
          uploadedCount: uploads.length,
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
  console.error('[package_and_sync_v410_vault_seal] FATAL:', err);
  process.exit(1);
});
