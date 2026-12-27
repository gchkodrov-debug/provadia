#!/usr/bin/env node
// PROVADIA Sovereign Glass v3.1.0 (Block #9) — Append-Only Hash-Chain & Dual Google Drive Vault Seal
// Appends Block #9 (`V310_AETERNUM_HOMMA_CANDLESTICK_BIBLE_AND_4RING_DNA_WORKSTATION_SEAL`, preserving
// Blocks #1..#8 byte-identical), updates Master Google Doc (`1G1IYO9n9Uy3xGcrOdguZVtLxC_KCLO4ajOEAx-0-b2A`),
// and uploads `SOVEREIGN_GLASS_V310_MASTER_64_OF_64_PROOF.json`, `spectator_glass_v310_tab6_aeternum_homma_dna_4k.png`,
// 9-block `GENESIS_TO_INFINITY_HASH_CHAIN.jsonl`, and `DRIVE_UPLOAD_AND_SHA256_MANIFEST_V310.json`
// to Dedicated Google Drive Vault (`1-1cgr51Q7ZZLumAGz6IVc0_qI0QjQvpG`) & Shared Sync Desk
// (`1kDCVhI1_Ar4Lxsk0IHLHlxKHVtGigKua`) with 100% SHA-256 download read-back verification.
// Zero touch to sealed RunPod v2.9.5 bundle or founder_quant_corpus.duckdb! A PROVADIA Production.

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
const SEALED_V295_BUNDLE_PATH =
  '/opt/provadia/quant_v29_forge/PROVADIA_SOVEREIGN_GLASS_V295_ULTIMATE_3MODEL_RUNPOD_BUNDLE.tar.gz';
const SEALED_V295_BUNDLE_SHA256 = 'de550c3ae6d6af87719fc7a323472d6d058e3548d795b53649548f227f1daf36';
const SEALED_CORPUS_PATH = '/opt/provadia/quant_v25/founder_quant_corpus.duckdb';
const SEALED_CORPUS_SHA256 = '01a05bdd9c2d51621aac568edb35e4d34655fc8ada72517c1b1a379fe2f7c935';

const EXPECTED_PRIOR_BLOCKS_1_TO_8 = [
  '3b72cbcc503eee34ceb47942d59f1bb82f94689f805fa269fce88a751432fc8c', // Block #1
  '8771db7a432025f4844edafbd54c347eb2e400fd96ceeab94ef4cca23a56d9a7', // Block #2
  '6b9419c35d384a09fd85ff7208e86f2334c029d805ea827c29ad79600324c722', // Block #3
  '7df57b45cacf7f88fa0a95ed1f2d9204f01570cfc93ec2a67885ff50cdfdbeb2', // Block #4
  '83802dfad826644b1af0b53d544dbee3bf5bf4d31cf6a3f026d502d5ba6bbf4a', // Block #5
  'deb65638db1807c94c6a8b43d46718d04d19efe26454c96ce7a9c60d73c9cca4', // Block #6
  'f685e4ffdf60b7089edb7084d5d5380dca510c8aa28ece3e5fcd85ead95b6f25', // Block #7
  'aa8d09ae7b13cc0995d18253aef25fc548196ef9009606c1efa1013d5f44e519', // Block #8
];

const PROOF_V310_PATH = path.join(ROOT, 'proofs/v25_quant/SOVEREIGN_GLASS_V310_MASTER_64_OF_64_PROOF.json');
const SHOT_TAB6_V310 = path.join(ROOT, 'proofs/v25_quant/spectator_glass_v310_tab6_aeternum_homma_dna_4k.png');
const REPO_HASH_CHAIN_COPY = path.join(ROOT, 'proofs/v25_quant/GENESIS_TO_INFINITY_HASH_CHAIN.jsonl');
const MANIFEST_V310_OUT = path.join(ROOT, 'proofs/v25_quant/DRIVE_UPLOAD_AND_SHA256_MANIFEST_V310.json');

const sha256File = (fp) => crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex');
const sleepSync = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

function runCli(bin, args, timeoutMs = 180_000) {
  let delayMs = 5000;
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
  const raw = runCli('gdrive', ['readonly', 'ls', folderId, '--max', '100', '--json'], 45_000);
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed) ? parsed : parsed?.files || [];
}

function uploadOrUpdateAndVerifyReadback({ localPath, parentFolderId, existingFileId = null, tmpDir }) {
  const baseName = path.basename(localPath);
  const localBytes = fs.statSync(localPath).size;
  const localSha256 = sha256File(localPath);
  let fileId = existingFileId;

  const downloadAndHash = (fid) => {
    const rbPath = path.join(tmpDir, `rb_${parentFolderId.slice(0, 5)}_${fid.slice(0, 6)}_${baseName}`);
    runCli('gdrive', ['readonly', 'download', fid, '--out', rbPath], 240_000);
    const rbBytes = fs.statSync(rbPath).size;
    const rbSha = sha256File(rbPath);
    fs.rmSync(rbPath, { force: true });
    return { rbBytes, rbSha };
  };

  if (fileId) {
    sleepSync(500);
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
    sleepSync(700);
    runCli('gdrive', ['mutate', 'update', fileId, localPath], 240_000);
  } else {
    sleepSync(700);
    const out = runCli('gdrive', ['mutate', 'upload', localPath, '--parent', parentFolderId], 240_000);
    fileId = parseDriveId(out);
    if (!fileId) {
      const items = listFolderItems(parentFolderId);
      const found = items.find((f) => f.name === baseName);
      fileId = found?.id || null;
    }
  }
  assert.ok(fileId, `Failed to resolve Drive fileId for ${baseName}`);

  sleepSync(700);
  const verified = downloadAndHash(fileId);
  assert.equal(verified.rbBytes, localBytes, `Read-back byte count mismatch on ${baseName}`);
  assert.equal(verified.rbSha, localSha256, `Read-back SHA-256 mismatch on ${baseName}`);

  return {
    fileName: baseName,
    driveFileId: fileId,
    parentFolderId,
    bytes: localBytes,
    localSha256,
    readbackSha256: verified.rbSha,
    exactMatch: verified.rbSha === localSha256,
  };
}

async function main() {
  assert.equal(sha256File(SEALED_V295_BUNDLE_PATH), SEALED_V295_BUNDLE_SHA256, 'v2.9.5 RunPod bundle hash drifted!');
  assert.equal(sha256File(SEALED_CORPUS_PATH), SEALED_CORPUS_SHA256, 'founder_quant_corpus.duckdb hash drifted!');

  const preLines = fs
    .readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8')
    .trim()
    .split(/\r?\n/)
    .filter(Boolean);
  assert.ok(preLines.length >= 8, 'Expected Blocks #1..#8 in hash chain');
  for (let i = 0; i < 8; i++) {
    assert.equal(JSON.parse(preLines[i]).blockSha256, EXPECTED_PRIOR_BLOCKS_1_TO_8[i], `Block #${i + 1} drifted!`);
  }

  const proofV310 = JSON.parse(fs.readFileSync(PROOF_V310_PATH, 'utf8'));
  const prevManifestV300 = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'proofs/v25_quant/DRIVE_UPLOAD_AND_SHA256_MANIFEST_V300.json'), 'utf8')
  );

  const splitObj = proofV310.honest3BucketGateSplitSummary;
  const summarySplit = `${splitObj.LIVE_EXTERNAL_SYSTEM_PROBE} Live / ${splitObj.LOCAL_DETERMINISTIC_EXECUTION} Local / ${splitObj.STATIC_INVARIANT_SCAN} Static`;
  assert.equal(summarySplit, '47 Live / 14 Local / 3 Static');

  const vaultSync9 = await runGoogleWorkspaceVaultSync({
    appendBlock: {
      blockType: 'V310_AETERNUM_HOMMA_CANDLESTICK_BIBLE_AND_4RING_DNA_WORKSTATION_SEAL',
      summary: `v3.1.0 Top Tab #6 AETERNUM Munehisa Homma 75-Entry Candlestick Bible & 4-Ring Hair-Close Market DNA Swing Workstation (36 Zero-Key Closed-Candle Assets incl. 27 Forex Whitelist Pairs, Gold, Crypto & Equities, Apache-2.0 Lightweight-Charts, 10-Yr DuckDB Twins & Stream #5 Isolated Paper Swing): 64/64 Audited Gates (${summarySplit})`,
      lean4ReceiptSha256: null,
      bodyObj: {
        version: '3.1.0',
        gitHeadBeforeSeal: proofV310.gitHeadBeforeProofCommit,
        gatesPassed: '64/64',
        verifiedGateSplit: summarySplit,
        honest3BucketSplit: splitObj,
        totalAssetsCount: 36,
        forex27WhitelistCount: 27,
        hommaMothership75Count: 75,
        permissiveSbomVerified: proofV310.permissiveSbomVerified,
        vmSwapAll4Daemons: '0 kB',
        defaultExecutionMode: 'PAPER_REAL_CHAIN',
        signAllowed: false,
        untouchedV295RunPodBundleSha256: SEALED_V295_BUNDLE_SHA256,
        untouchedCorpusSha256: SEALED_CORPUS_SHA256,
      },
      dedupeByTypeAndSummary: true,
    },
  });

  const linesAfter9 = fs
    .readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8')
    .trim()
    .split(/\r?\n/)
    .filter(Boolean);
  assert.equal(linesAfter9.length, 9);
  for (let i = 0; i < 8; i++) {
    assert.equal(JSON.parse(linesAfter9[i]).blockSha256, EXPECTED_PRIOR_BLOCKS_1_TO_8[i]);
  }
  const b9 = JSON.parse(linesAfter9[8]);
  assert.equal(b9.prevBlockSha256, EXPECTED_PRIOR_BLOCKS_1_TO_8[7]);

  fs.copyFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, REPO_HASH_CHAIN_COPY);

  const subfolderId = vaultSync9.dedicatedSubfolderId;
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prv-v310-drive-'));

  try {
    const existingVaultItems = listFolderItems(subfolderId);
    const vaultByName = new Map();
    for (const item of existingVaultItems) {
      if (!vaultByName.has(item.name)) vaultByName.set(item.name, item.id);
    }

    const v310Uploads = [];
    for (const fp of [PROOF_V310_PATH, SHOT_TAB6_V310, REPO_HASH_CHAIN_COPY]) {
      const uploaded = uploadOrUpdateAndVerifyReadback({
        localPath: fp,
        parentFolderId: subfolderId,
        existingFileId: vaultByName.get(path.basename(fp)) || null,
        tmpDir,
      });
      vaultByName.set(uploaded.fileName, uploaded.driveFileId);
      v310Uploads.push(uploaded);
    }

    const manifestV310 = {
      schema: 'PROVADIA_V310_AETERNUM_HOMMA_4RING_DNA_DRIVE_UPLOAD_AND_SHA256_MANIFEST',
      version: '3.1.0',
      operation:
        'OPERATION_SOVEREIGN_GLASS_V3_1_0_AETERNUM_MUNEHISA_HOMMA_CANDLESTICK_BIBLE_AND_4RING_MARKET_DNA_WORKSTATION',
      verifiedAtUtc: new Date().toISOString(),
      credit: 'A PROVADIA Production.',
      spendUsd: 0,
      syncDeskParentFolderId: SYNC_DESK_PARENT_FOLDER_ID,
      dedicatedVaultSubfolder: { name: DEDICATED_VAULT_SUBFOLDER_NAME, subfolderId },
      masterGoogleDocId: vaultSync9.masterGoogleDocId || '1G1IYO9n9Uy3xGcrOdguZVtLxC_KCLO4ajOEAx-0-b2A',
      untouchedV295RunPodGoArtifactsVerified: prevManifestV300.untouchedV295RunPodGoArtifactsVerified,
      appendOnlyHashChainBlocks1To9: {
        blocksCount: 9,
        block1Sha256: EXPECTED_PRIOR_BLOCKS_1_TO_8[0],
        block2Sha256: EXPECTED_PRIOR_BLOCKS_1_TO_8[1],
        block3Sha256: EXPECTED_PRIOR_BLOCKS_1_TO_8[2],
        block4Sha256: EXPECTED_PRIOR_BLOCKS_1_TO_8[3],
        block5Sha256: EXPECTED_PRIOR_BLOCKS_1_TO_8[4],
        block6Sha256: EXPECTED_PRIOR_BLOCKS_1_TO_8[5],
        block7Sha256: EXPECTED_PRIOR_BLOCKS_1_TO_8[6],
        block8Sha256: EXPECTED_PRIOR_BLOCKS_1_TO_8[7],
        block9Sha256: b9.blockSha256,
        blocks1To8UntouchedExact: true,
        hashChainFileSha256: sha256File(REPO_HASH_CHAIN_COPY),
      },
      selfManifestFileNameInDedicatedVault: 'DRIVE_UPLOAD_AND_SHA256_MANIFEST_V310.json',
      v310NewAndUpdatedUploads: v310Uploads,
      allReadbackSha256MatchedExact: v310Uploads.every((u) => u.exactMatch === true),
    };
    fs.writeFileSync(MANIFEST_V310_OUT, JSON.stringify(manifestV310, null, 2) + '\n');

    const manifestInVault = uploadOrUpdateAndVerifyReadback({
      localPath: MANIFEST_V310_OUT,
      parentFolderId: subfolderId,
      existingFileId: vaultByName.get('DRIVE_UPLOAD_AND_SHA256_MANIFEST_V310.json') || null,
      tmpDir,
    });

    const parentItems = listFolderItems(SYNC_DESK_PARENT_FOLDER_ID);
    const parentByName = new Map();
    for (const item of parentItems) {
      if (!parentByName.has(item.name)) parentByName.set(item.name, item.id);
    }
    const manifestInParent = uploadOrUpdateAndVerifyReadback({
      localPath: MANIFEST_V310_OUT,
      parentFolderId: SYNC_DESK_PARENT_FOLDER_ID,
      existingFileId: parentByName.get('DRIVE_UPLOAD_AND_SHA256_MANIFEST_V310.json') || null,
      tmpDir,
    });

    console.log(
      JSON.stringify(
        {
          ok: true,
          version: '3.1.0',
          blockNumber: 9,
          block9Sha256: b9.blockSha256,
          hashChainFileSha256: sha256File(REPO_HASH_CHAIN_COPY),
          dedicatedVaultSubfolderId: subfolderId,
          manifestInVault,
          manifestInParentSyncDesk: manifestInParent,
          v310Uploads,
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
  console.error('[package_and_sync_v310_aeternum_seal]', err);
  process.exit(1);
});
