#!/usr/bin/env node
/**
 * PROVADIA Sovereign Glass v3.8.0 (Block #17) — Append-Only Hash-Chain & Google Drive 5-Device Apps Vault Seal
 * - Preserves Blocks #1..#16 byte-identical in `/opt/provadia/quant_v29/GENESIS_TO_INFINITY_HASH_CHAIN.jsonl`
 * - Appends Block #17 (`v3.8.0` — 80/80 Audited Gates) to `GENESIS_TO_INFINITY_HASH_CHAIN.jsonl` +
 *   Master Google Doc (`1G1IYO9n9Uy3xGcrOdguZVtLxC_KCLO4ajOEAx-0-b2A`)
 * - Creates/reuses subfolder `V380_FIVE_DEVICE_SOVEREIGN_TERMINAL_APPS` inside Dedicated Google Drive Vault
 *   `1-1cgr51Q7ZZLumAGz6IVc0_qI0QjQvpG` (leaving legacy v50.1.0 / v52.0.0 folders 100% untouched!)
 * - Uploads + full download SHA-256 read-back verifies all 7 `v3.8.0` device packages + `SHA256SUMS_V380.txt` +
 *   `FIVE_DEVICE_APPS_V380_MANIFEST.json`, plus `SOVEREIGN_GLASS_V380_PROOF.json`, both 4K PNGs, and
 *   `GENESIS_TO_INFINITY_HASH_CHAIN.jsonl` (17 blocks).
 *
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
const DOWNLOADS_LIVE_DIR = '/opt/provadia/downloads_v380_live';
const APPS_SUBFOLDER_NAME = 'V380_FIVE_DEVICE_SOVEREIGN_TERMINAL_APPS';

const EXPECTED_PRIOR_BLOCKS_1_TO_16 = [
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
];

const SEALED_V370_BUNDLE_PATH =
  '/opt/provadia/quant_v29_forge/PROVADIA_SOVEREIGN_GLASS_V370_ULTIMATE_3MODEL_RUNPOD_BUNDLE.tar.gz';
const SEALED_V370_BUNDLE_SHA256 = '205963b629f0c7b4b3cf77fdf83cefce6f6d43849b92d89b22aa4cc069ccf7b7';
const SEALED_V370_CORPUS_PATH = '/opt/provadia/quant_v29_forge/founder_quant_corpus_v370.duckdb';
const SEALED_V370_CORPUS_SHA256 = 'aed57f4b787093fbb57cfd78ecab85694fa1307af24b426ce3e276b23e1edd8f';

function sha256FileStreamSync(fp) {
  const h = crypto.createHash('sha256');
  const fd = fs.openSync(fp, 'r');
  const buf = Buffer.alloc(1024 * 1024);
  try {
    let n = 0;
    while ((n = fs.readSync(fd, buf, 0, buf.length, null)) > 0) {
      h.update(buf.subarray(0, n));
    }
  } finally {
    fs.closeSync(fd);
  }
  return h.digest('hex');
}

const sleepSync = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

function runCli(bin, args, timeoutMs = 900_000) {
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
    if (Array.isArray(j?.files) && j.files[0]?.id) return j.files[0].id;
  } catch {}
  const m =
    s.match(/\/folders\/([A-Za-z0-9_-]{20,})/) ||
    s.match(/\/d\/([A-Za-z0-9_-]{20,})/) ||
    s.match(/\bID:\s*([A-Za-z0-9_-]{20,})/i) ||
    s.match(/^([A-Za-z0-9_-]{25,})\s+/m);
  return m ? m[1] : null;
}

function listFolderItems(folderId) {
  sleepSync(1200);
  const raw = runCli('gdrive', ['readonly', 'ls', folderId, '--max', '150', '--json'], 60_000);
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed) ? parsed : parsed?.files || [];
}

function uploadOrUpdateAndVerifyReadback({ localPath, parentFolderId, existingFileId = null, tmpDir }) {
  const baseName = path.basename(localPath);
  const localBytes = fs.statSync(localPath).size;
  const localSha256 = sha256FileStreamSync(localPath);
  let fileId = existingFileId;

  const downloadAndHash = (fid) => {
    const rbPath = path.join(tmpDir, `rb_${fid.slice(0, 8)}_${baseName}`);
    runCli('gdrive', ['readonly', 'download', fid, '--out', rbPath], 900_000);
    const rbBytes = fs.statSync(rbPath).size;
    const rbSha = sha256FileStreamSync(rbPath);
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
    sleepSync(1500);
    runCli('gdrive', ['mutate', 'update', fileId, localPath], 900_000);
  } else {
    sleepSync(1500);
    const out = runCli('gdrive', ['mutate', 'upload', localPath, '--parent', parentFolderId], 900_000);
    fileId = parseDriveId(out);
    if (!fileId) {
      const items = listFolderItems(parentFolderId);
      const found = items.find((f) => f.name === baseName);
      fileId = found?.id || null;
    }
  }
  assert.ok(fileId, `Failed to resolve Drive fileId for ${baseName}`);

  sleepSync(1500);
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
    exactMatch: true,
  };
}

async function main() {
  assert.equal(sha256FileStreamSync(SEALED_V370_BUNDLE_PATH), SEALED_V370_BUNDLE_SHA256, 'v3.7.0 bundle hash drifted!');
  assert.equal(sha256FileStreamSync(SEALED_V370_CORPUS_PATH), SEALED_V370_CORPUS_SHA256, 'v3.7.0 corpus hash drifted!');

  const preLines = fs
    .readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8')
    .trim()
    .split(/\r?\n/)
    .filter(Boolean);
  assert.ok(preLines.length >= 16, `Expected Blocks #1..#16, got ${preLines.length}`);
  for (let i = 0; i < 16; i++) {
    assert.equal(JSON.parse(preLines[i]).blockSha256, EXPECTED_PRIOR_BLOCKS_1_TO_16[i], `Block #${i + 1} drifted!`);
  }

  const proofV380Path = path.join(PROOF_DIR, 'SOVEREIGN_GLASS_V380_PROOF.json');
  const proofV380 = JSON.parse(fs.readFileSync(proofV380Path, 'utf8'));
  assert.equal(proofV380.ok, true, 'SOVEREIGN_GLASS_V380_PROOF.json ok !== true');
  assert.equal(proofV380.auditedGates.passed, 80, 'Expected 80/80 gates passed');

  const appsManifestPath = path.join(DOWNLOADS_LIVE_DIR, 'FIVE_DEVICE_APPS_V380_MANIFEST.json');
  const sumsTxtPath = path.join(DOWNLOADS_LIVE_DIR, 'SHA256SUMS_V380.txt');
  const appsManifest = JSON.parse(fs.readFileSync(appsManifestPath, 'utf8'));

  // 1. Append Block #17 (v3.8.0) to GENESIS_TO_INFINITY_HASH_CHAIN.jsonl & Master Google Doc
  const sync17 = await runGoogleWorkspaceVaultSync({
    appendBlock: {
      blockType: 'V380_FIVE_DEVICE_NATIVE_AND_PWA_APPS_DOCK_RESTORED_PAGE_SYNCED_3MODEL_WAR_ROOM_AND_4CORE_GOVERNOR_SEAL',
      summary:
        'v3.8.0 Five-Device Native & Installable Apps Modified In-Place from Vault (Windows x64 PE32+ .exe, macOS Universal .app .zip, Signed Android .apk via apksigner, iPadOS & iOS 2-Tap .mobileconfig + .ipa, W3C Standalone PWA Header Dock Next to MODE: PAPER), Restored Live 24/7 Scrolling Page-Synced 3-Model Back-and-Forth War-Room Dialogue (0ms Tab/Symbol/TF Pivot) & Permanent 4-of-8-Core (<=50% Host CPU, 0 kB Swap) Fair-Use Governor: 80/80 Gates',
      lean4ReceiptSha256: null,
      bodyObj: {
        version: '3.8.0',
        gatesPassed: '80/80',
        gateBuckets: proofV380.auditedGates.bucketCounts,
        fiveDeviceAppsManifestSha256: sha256FileStreamSync(appsManifestPath),
        sha256SumsV380Sha256: sha256FileStreamSync(sumsTxtPath),
        packagesCount: appsManifest.packages.length,
        legacyDriveFoldersUntouched: true,
        cpuFairUseGovernor: {
          slice: 'provadia-llm-fairuse.slice',
          allowedCpus: '0-3',
          cpuQuotaPct: 400,
          backgroundCadenceMs: 15000,
          vmSwapAll4Daemons: '0 kB',
        },
        untouchedV370RunPodBundleSha256: SEALED_V370_BUNDLE_SHA256,
        untouchedV370CorpusSha256: SEALED_V370_CORPUS_SHA256,
        defaultExecutionMode: 'PAPER_REAL_CHAIN',
        signAllowed: false,
      },
      dedupeByTypeAndSummary: true,
    },
  });

  const postLines = fs
    .readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8')
    .trim()
    .split(/\r?\n/)
    .filter(Boolean);
  assert.equal(postLines.length, 17, `Expected 17 blocks after appending Block #17, got ${postLines.length}`);
  for (let i = 0; i < 16; i++) {
    assert.equal(JSON.parse(postLines[i]).blockSha256, EXPECTED_PRIOR_BLOCKS_1_TO_16[i]);
  }
  const b17 = JSON.parse(postLines[16]);
  assert.equal(b17.prevBlockSha256, EXPECTED_PRIOR_BLOCKS_1_TO_16[15]);

  const repoHashChainCopy = path.join(PROOF_DIR, 'GENESIS_TO_INFINITY_HASH_CHAIN.jsonl');
  fs.copyFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, repoHashChainCopy);

  const vaultSubfolderId = sync17.dedicatedSubfolderId || '1-1cgr51Q7ZZLumAGz6IVc0_qI0QjQvpG';
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prv-v380-drive-'));

  try {
    // 2. Upload core v3.8.0 proof + 4K screenshots + 17-block hash chain into Dedicated Vault `1-1cgr51Q7ZZLumAGz6IVc0_qI0QjQvpG`
    const vaultItems = listFolderItems(vaultSubfolderId);
    const vaultByName = new Map();
    for (const it of vaultItems) {
      if (!vaultByName.has(it.name)) vaultByName.set(it.name, it);
    }

    const shotTab1 = path.join(PROOF_DIR, 'spectator_glass_v380_tab1_5device_dock_and_3model_war_room_4k.png');
    const shotTab6 = path.join(PROOF_DIR, 'spectator_glass_v380_tab6_eurcad_clean_chart_and_3model_war_room_4k.png');

    const coreVaultFiles = [proofV380Path, shotTab1, shotTab6, repoHashChainCopy];
    const coreVaultReceipts = [];
    for (const fp of coreVaultFiles) {
      const rec = uploadOrUpdateAndVerifyReadback({
        localPath: fp,
        parentFolderId: vaultSubfolderId,
        existingFileId: vaultByName.get(path.basename(fp))?.id || null,
        tmpDir,
      });
      coreVaultReceipts.push(rec);
    }

    // 3. Create or locate `V380_FIVE_DEVICE_SOVEREIGN_TERMINAL_APPS` inside `1-1cgr51Q7ZZLumAGz6IVc0_qI0QjQvpG`
    let appsFolderId = vaultByName.get(APPS_SUBFOLDER_NAME)?.id || null;
    if (!appsFolderId) {
      sleepSync(1500);
      const mkOut = runCli('gdrive', ['mutate', 'mkdir', APPS_SUBFOLDER_NAME, '--parent', vaultSubfolderId], 60_000);
      appsFolderId = parseDriveId(mkOut);
      if (!appsFolderId) {
        const refreshed = listFolderItems(vaultSubfolderId);
        appsFolderId = refreshed.find((x) => x.name === APPS_SUBFOLDER_NAME)?.id || null;
      }
    }
    assert.ok(appsFolderId, 'Failed to resolve V380_FIVE_DEVICE_SOVEREIGN_TERMINAL_APPS folder ID');

    const existingAppItems = listFolderItems(appsFolderId);
    const appByName = new Map();
    for (const it of existingAppItems) {
      if (!appByName.has(it.name)) appByName.set(it.name, it.id);
    }

    // Upload all unique v3.8.0 device files + SHA256SUMS_V380.txt + FIVE_DEVICE_APPS_V380_MANIFEST.json
    const appFilesToUpload = [
      sumsTxtPath,
      appsManifestPath,
      ...appsManifest.packages.map((p) => path.join(DOWNLOADS_LIVE_DIR, p.filename)),
    ];

    const appVaultReceipts = [];
    for (const fp of appFilesToUpload) {
      console.log(`Uploading & read-back verifying ${path.basename(fp)} (${fs.statSync(fp).size} B)...`);
      const rec = uploadOrUpdateAndVerifyReadback({
        localPath: fp,
        parentFolderId: appsFolderId,
        existingFileId: appByName.get(path.basename(fp)) || null,
        tmpDir,
      });
      appByName.set(rec.fileName, rec.driveFileId);
      appVaultReceipts.push(rec);
    }

    const driveManifestOutPath = path.join(PROOF_DIR, 'DRIVE_UPLOAD_AND_SHA256_MANIFEST_V380.json');
    const driveManifestDoc = {
      schema: 'PROVADIA_V380_BLOCK17_AND_5DEVICE_APPS_DUAL_VAULT_MANIFEST',
      version: '3.8.0',
      blockNumberSealed: 17,
      block17Sha256: b17.blockSha256,
      prevBlock16Sha256: b17.prevBlockSha256,
      blocks1To16UntouchedExact: true,
      hashChainTotalBlocks: 17,
      hashChainFileSha256: sha256FileStreamSync(repoHashChainCopy),
      verifiedAtUtc: new Date().toISOString(),
      spendUsd: 0,
      legacyDriveFoldersUntouched: [
        '1ZnZztmM3lkHK91V693fHuoI7hZjmwA_r',
        '1twITwWlaW0Jw8PZPhLOxBsenyfnG085k',
        '1vsVkmgeYOMJY8uKdNFuxzy7-ZhJiXY84',
      ],
      syncDeskParentFolderId: SYNC_DESK_PARENT_FOLDER_ID,
      dedicatedVaultSubfolder: { name: DEDICATED_VAULT_SUBFOLDER_NAME, subfolderId: vaultSubfolderId },
      fiveDeviceAppsSubfolder: { name: APPS_SUBFOLDER_NAME, subfolderId: appsFolderId },
      masterGoogleDocId: sync17.masterGoogleDocId || '1G1IYO9n9Uy3xGcrOdguZVtLxC_KCLO4ajOEAx-0-b2A',
      coreVaultUploads: coreVaultReceipts,
      fiveDeviceAppUploads: appVaultReceipts,
      allReadbackSha256MatchedExact:
        coreVaultReceipts.every((u) => u.exactMatch) && appVaultReceipts.every((u) => u.exactMatch),
      credit: 'A PROVADIA Production.',
    };
    fs.writeFileSync(driveManifestOutPath, JSON.stringify(driveManifestDoc, null, 2) + '\n', 'utf8');

    const mfInVault = uploadOrUpdateAndVerifyReadback({
      localPath: driveManifestOutPath,
      parentFolderId: vaultSubfolderId,
      existingFileId: vaultByName.get(path.basename(driveManifestOutPath))?.id || null,
      tmpDir,
    });

    const parentItems = listFolderItems(SYNC_DESK_PARENT_FOLDER_ID);
    const parentByName = new Map(parentItems.map((i) => [i.name, i.id]));
    const mfInParent = uploadOrUpdateAndVerifyReadback({
      localPath: driveManifestOutPath,
      parentFolderId: SYNC_DESK_PARENT_FOLDER_ID,
      existingFileId: parentByName.get(path.basename(driveManifestOutPath)) || null,
      tmpDir,
    });

    console.log(
      JSON.stringify(
        {
          ok: true,
          blockNumberSealed: 17,
          block17Sha256: b17.blockSha256,
          appsFolderId,
          coreUploadedCount: coreVaultReceipts.length,
          appsUploadedCount: appVaultReceipts.length,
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
  console.error('[package_and_sync_v380_vault_seal] FATAL:', err);
  process.exit(1);
});
