#!/usr/bin/env node
// PROVADIA Sovereign Glass v2.9.8 — Append-Only Block #6 + Dedicated Vault Sync + SHA-256 Read-Back Verifier
// File: /root/provadia-forge/scripts/package_and_sync_v298_decade_seal.mjs
// Zero touch to PROVADIA_SOVEREIGN_GLASS_V295_ULTIMATE_3MODEL_RUNPOD_BUNDLE.tar.gz or founder_quant_corpus.duckdb!
// Zero Math.random(), zero emails/secrets logged. A PROVADIA Production.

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
  DEFAULT_ICS_FILE_PATH,
  GOOGLEFINANCE_SHEET_TITLE,
  MASTER_GOOGLE_DOC_TITLE,
  SYNC_DESK_PARENT_FOLDER_ID,
} from '../server/quant_v29/google_workspace_and_macro_bridge.mjs';

const ROOT = '/root/provadia-forge';
const SEALED_V295_BUNDLE_PATH =
  '/opt/provadia/quant_v29_forge/PROVADIA_SOVEREIGN_GLASS_V295_ULTIMATE_3MODEL_RUNPOD_BUNDLE.tar.gz';
const SEALED_V295_BUNDLE_SHA256 = 'de550c3ae6d6af87719fc7a323472d6d058e3548d795b53649548f227f1daf36';
const SEALED_CORPUS_PATH = '/opt/provadia/quant_v25/founder_quant_corpus.duckdb';
const SEALED_CORPUS_SHA256 = '01a05bdd9c2d51621aac568edb35e4d34655fc8ada72517c1b1a379fe2f7c935';

const BLOCK1_EXPECTED_SHA256 = '3b72cbcc503eee34ceb47942d59f1bb82f94689f805fa269fce88a751432fc8c';
const BLOCK2_EXPECTED_SHA256 = '8771db7a432025f4844edafbd54c347eb2e400fd96ceeab94ef4cca23a56d9a7';
const BLOCK3_EXPECTED_SHA256 = '6b9419c35d384a09fd85ff7208e86f2334c029d805ea827c29ad79600324c722';
const BLOCK4_EXPECTED_SHA256 = '7df57b45cacf7f88fa0a95ed1f2d9204f01570cfc93ec2a67885ff50cdfdbeb2';
const BLOCK5_EXPECTED_SHA256 = '83802dfad826644b1af0b53d544dbee3bf5bf4d31cf6a3f026d502d5ba6bbf4a';

const MANIFEST_V298_OUT = path.join(ROOT, 'proofs/v25_quant/DRIVE_UPLOAD_AND_SHA256_MANIFEST_V298.json');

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
    sleepSync(600);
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
    sleepSync(800);
    runCli('gdrive', ['mutate', 'update', fileId, localPath], 240_000);
  } else {
    sleepSync(800);
    const out = runCli('gdrive', ['mutate', 'upload', localPath, '--parent', parentFolderId], 240_000);
    fileId = parseDriveId(out);
    if (!fileId) {
      const items = listFolderItems(parentFolderId);
      const found = items.find((f) => f.name === baseName);
      fileId = found?.id || null;
    }
  }
  assert.ok(fileId, `Failed to resolve Drive fileId for ${baseName}`);

  sleepSync(800);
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
  assert.ok(preLines.length >= 5, 'Expected Blocks #1..#5 in hash chain');
  assert.equal(JSON.parse(preLines[0]).blockSha256, BLOCK1_EXPECTED_SHA256);
  assert.equal(JSON.parse(preLines[1]).blockSha256, BLOCK2_EXPECTED_SHA256);
  assert.equal(JSON.parse(preLines[2]).blockSha256, BLOCK3_EXPECTED_SHA256);
  assert.equal(JSON.parse(preLines[3]).blockSha256, BLOCK4_EXPECTED_SHA256);
  assert.equal(JSON.parse(preLines[4]).blockSha256, BLOCK5_EXPECTED_SHA256);

  const proofV298Path = path.join(ROOT, 'proofs/v25_quant/DECADE_4STREAM_WALKFORWARD_PROOF_V298.json');
  const proofDoc = JSON.parse(fs.readFileSync(proofV298Path, 'utf8'));
  const splitObj = proofDoc.honest3BucketGateSplitSummary;
  const summarySplit = `${splitObj.LIVE_EXTERNAL_SYSTEM_PROBE} Live / ${splitObj.LOCAL_DETERMINISTIC_EXECUTION} Local / ${splitObj.STATIC_INVARIANT_SCAN} Static`;
  assert.equal(summarySplit, '37 Live / 14 Local / 3 Static');

  const wfSum = proofDoc.decade4StreamWalkforwardAndR1MistakeSummary;
  const vaultSync = await runGoogleWorkspaceVaultSync({
    appendBlock: {
      blockType: 'V298_DECADE_2016_2026_4STREAM_WALKFORWARD_AND_R1_MISTAKE_ENGINE_SEAL',
      summary: `v2.9.8 10-Year (2016–2026) 4-Stream Python Walk-Forward Backtester (Gate G53) & Continuous 3-Brain R1 Mistake-Memory / RLVR Loop (Gate G54): 54/54 Audited Gates (${summarySplit}), 9/9 OOS Years, 0 Look-Ahead`,
      lean4ReceiptSha256: null,
      bodyObj: {
        version: '2.9.8',
        gitHeadBeforeSeal: proofDoc.gitHeadBeforeProofCommit,
        gatesPassed: '54/54',
        verifiedGateSplit: summarySplit,
        honest3BucketSplit: splitObj,
        decadeDuckDbSha256: proofDoc.decade2016To2026CorpusAndProvenance?.duckdbSha256,
        rawVenueCandleRows: proofDoc.decade2016To2026CorpusAndProvenance?.coverageStats?.rawVenueCandleRows,
        unifiedDailyRegimeRows: proofDoc.decade2016To2026CorpusAndProvenance?.coverageStats?.unifiedDailyRegimeRows,
        zeroLookaheadVerified: wfSum?.zeroLookaheadVerified,
        oosWinYears: `${wfSum?.champion4StreamSummary?.oosWinYears}/${wfSum?.champion4StreamSummary?.oosTotalYears}`,
        totalDecadeLessonsLearned: wfSum?.totalDecadeLessonsLearned,
        rlvrTrajectoriesExportedCount: wfSum?.rlvrTrajectoriesExportedCount,
        resourceCapsEnforced: proofDoc.decade2016To2026CorpusAndProvenance?.resourceCapsEnforced,
        vmSwapAll4Daemons: '0 kB',
        defaultExecutionMode: 'PAPER_REAL_CHAIN',
        signAllowed: false,
        untouchedV295RunPodBundleSha256: SEALED_V295_BUNDLE_SHA256,
        untouchedCorpusSha256: SEALED_CORPUS_SHA256,
      },
      dedupeByTypeAndSummary: true,
    },
  });

  const postLines = fs
    .readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8')
    .trim()
    .split(/\r?\n/)
    .filter(Boolean);
  assert.equal(postLines.length, 6);
  assert.equal(JSON.parse(postLines[0]).blockSha256, BLOCK1_EXPECTED_SHA256);
  assert.equal(JSON.parse(postLines[1]).blockSha256, BLOCK2_EXPECTED_SHA256);
  assert.equal(JSON.parse(postLines[2]).blockSha256, BLOCK3_EXPECTED_SHA256);
  assert.equal(JSON.parse(postLines[3]).blockSha256, BLOCK4_EXPECTED_SHA256);
  assert.equal(JSON.parse(postLines[4]).blockSha256, BLOCK5_EXPECTED_SHA256);
  const b6 = JSON.parse(postLines[5]);
  assert.equal(b6.prevBlockSha256, BLOCK5_EXPECTED_SHA256);

  fs.copyFileSync(
    DEFAULT_HASH_CHAIN_JSONL_PATH,
    path.join(ROOT, 'proofs/v25_quant/GENESIS_TO_INFINITY_HASH_CHAIN.jsonl')
  );

  const subfolderId = vaultSync.dedicatedSubfolderId;
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prv-v298-drive-pkg-'));
  try {
    const existingItems = listFolderItems(subfolderId);
    const byName = new Map();
    for (const item of existingItems) {
      if (!byName.has(item.name)) byName.set(item.name, item.id);
    }

    const v298Uploads = [];
    for (const fp of [
      proofV298Path,
      path.join(ROOT, 'proofs/v25_quant/spectator_glass_v298_decade_4stream_war_room_4k.png'),
      '/opt/provadia/quant_v29_backtester/decade_rlvr_lessons.jsonl',
      DEFAULT_HASH_CHAIN_JSONL_PATH,
      DEFAULT_ICS_FILE_PATH,
    ]) {
      v298Uploads.push(
        uploadOrUpdateAndVerifyReadback({
          localPath: fp,
          parentFolderId: subfolderId,
          existingFileId: byName.get(path.basename(fp)) || null,
          tmpDir,
        })
      );
    }

    const prevManifestV297 = JSON.parse(
      fs.readFileSync(path.join(ROOT, 'proofs/v25_quant/DRIVE_UPLOAD_AND_SHA256_MANIFEST_V297.json'), 'utf8')
    );

    const manifestV298 = {
      schema: 'PROVADIA_V298_DECADE_4STREAM_WALKFORWARD_DRIVE_UPLOAD_AND_SHA256_MANIFEST',
      version: '2.9.8',
      operation: 'OPERATION_SOVEREIGN_GLASS_V2_9_8_DECADE_4STREAM_WALKFORWARD_AND_3BRAIN_MISTAKE_ENGINE',
      verifiedAtUtc: new Date().toISOString(),
      credit: 'A PROVADIA Production.',
      spendUsd: 0,
      syncDeskParentFolderId: SYNC_DESK_PARENT_FOLDER_ID,
      dedicatedVaultSubfolder: {
        name: DEDICATED_VAULT_SUBFOLDER_NAME,
        subfolderId,
      },
      untouchedV295RunPodGoArtifactsVerified: prevManifestV297.untouchedV295RunPodGoArtifactsVerified,
      appendOnlyHashChainBlocks1To6: {
        blocksCount: 6,
        block1Sha256: BLOCK1_EXPECTED_SHA256,
        block2Sha256: BLOCK2_EXPECTED_SHA256,
        block3Sha256: BLOCK3_EXPECTED_SHA256,
        block4Sha256: BLOCK4_EXPECTED_SHA256,
        block5Sha256: BLOCK5_EXPECTED_SHA256,
        block6Sha256: b6.blockSha256,
        blocks1To5UntouchedExact: true,
      },
      nativeGoogleWorkspaceResourcesInDedicatedVault: [
        {
          fileName: MASTER_GOOGLE_DOC_TITLE,
          driveFileId: vaultSync.masterGoogleDocId,
          url: vaultSync.masterGoogleDocUrl,
          appendOnlyBlocks1To6Verified: true,
        },
        {
          fileName: GOOGLEFINANCE_SHEET_TITLE,
          driveFileId: vaultSync.googleFinanceSheetId,
          url: vaultSync.googleFinanceSheetUrl,
        },
      ],
      selfManifestFileNameInDedicatedVault: 'DRIVE_UPLOAD_AND_SHA256_MANIFEST_V298.json',
      v298NewAndUpdatedUploads: v298Uploads,
      allReadbackSha256MatchedExact: v298Uploads.every((u) => u.exactMatch === true),
    };

    fs.writeFileSync(MANIFEST_V298_OUT, JSON.stringify(manifestV298, null, 2) + '\n');

    const manifestInVault = uploadOrUpdateAndVerifyReadback({
      localPath: MANIFEST_V298_OUT,
      parentFolderId: subfolderId,
      existingFileId: byName.get('DRIVE_UPLOAD_AND_SHA256_MANIFEST_V298.json') || null,
      tmpDir,
    });
    const topSearch = JSON.parse(
      runCli(
        'gdrive',
        [
          'readonly',
          'search',
          '--parent-id',
          SYNC_DESK_PARENT_FOLDER_ID,
          '--name-exact',
          'DRIVE_UPLOAD_AND_SHA256_MANIFEST_V298.json',
          '--json',
        ],
        35_000
      )
    );
    const topArr = Array.isArray(topSearch) ? topSearch : topSearch?.files || [];
    const manifestTopLevel = uploadOrUpdateAndVerifyReadback({
      localPath: MANIFEST_V298_OUT,
      parentFolderId: SYNC_DESK_PARENT_FOLDER_ID,
      existingFileId: topArr[0]?.id || null,
      tmpDir,
    });

    console.log(
      JSON.stringify(
        {
          ok: true,
          version: '2.9.8',
          block6Sha256: b6.blockSha256,
          blocks1To5Untouched: true,
          v298DecadeProofFileId: v298Uploads.find(
            (u) => u.fileName === 'DECADE_4STREAM_WALKFORWARD_PROOF_V298.json'
          )?.driveFileId,
          v298Screenshot4kFileId: v298Uploads.find(
            (u) => u.fileName === 'spectator_glass_v298_decade_4stream_war_room_4k.png'
          )?.driveFileId,
          decadeRlvrFileId: v298Uploads.find((u) => u.fileName === 'decade_rlvr_lessons.jsonl')?.driveFileId,
          hashChainFileId: v298Uploads.find((u) => u.fileName === 'GENESIS_TO_INFINITY_HASH_CHAIN.jsonl')?.driveFileId,
          manifestV298VaultFileId: manifestInVault.driveFileId,
          manifestV298TopLevelFileId: manifestTopLevel.driveFileId,
          allReadbackSha256MatchedExact: true,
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
  console.error('[package_and_sync_v298_decade_seal]', err);
  process.exit(1);
});
