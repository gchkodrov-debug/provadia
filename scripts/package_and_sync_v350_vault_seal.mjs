#!/usr/bin/env node
// PROVADIA Sovereign Glass v3.5.0 (Block #14) — Append-Only Hash-Chain & Google Drive Vault Seal
// Preserves Blocks #1..#13 Byte-Identical and uploads:
//   - SOVEREIGN_GLASS_V350_MASTER_72_OF_72_PROOF.json
//   - spectator_glass_v350_tab5_english_news_wires_4k.png
//   - spectator_glass_v350_tab6_clean_english_candlesticks_4k.png
//   - 14-block GENESIS_TO_INFINITY_HASH_CHAIN.jsonl
//   - DRIVE_UPLOAD_AND_SHA256_MANIFEST_V350.json
// to Dedicated Google Drive Vault (`1-1cgr51Q7ZZLumAGz6IVc0_qI0QjQvpG`) & Master Google Doc
// (`1G1IYO9n9Uy3xGcrOdguZVtLxC_KCLO4ajOEAx-0-b2A`) with 100% SHA-256 download read-back verification.
// Zero touch to sealed RunPod v2.9.5 bundle, staging receiver :49572, or founder_quant_corpus.duckdb!
// A PROVADIA Production.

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

const EXPECTED_PRIOR_BLOCKS_1_TO_13 = [
  '3b72cbcc503eee34ceb47942d59f1bb82f94689f805fa269fce88a751432fc8c', // Block #1
  '8771db7a432025f4844edafbd54c347eb2e400fd96ceeab94ef4cca23a56d9a7', // Block #2
  '6b9419c35d384a09fd85ff7208e86f2334c029d805ea827c29ad79600324c722', // Block #3
  '7df57b45cacf7f88fa0a95ed1f2d9204f01570cfc93ec2a67885ff50cdfdbeb2', // Block #4
  '83802dfad826644b1af0b53d544dbee3bf5bf4d31cf6a3f026d502d5ba6bbf4a', // Block #5
  'deb65638db1807c94c6a8b43d46718d04d19efe26454c96ce7a9c60d73c9cca4', // Block #6
  'f685e4ffdf60b7089edb7084d5d5380dca510c8aa28ece3e5fcd85ead95b6f25', // Block #7
  'aa8d09ae7b13cc0995d18253aef25fc548196ef9009606c1efa1013d5f44e519', // Block #8
  '5dc6311f24ea46d0f0e963c3af0132e9480e5c1c2a8cce167baf9f2a67381b75', // Block #9
  'd1bf6d75adce2e86de73fc1ed2597b6ce685090ee595b015707690424ef4caf7', // Block #10
  'fa817a425e4ad8c65c59e7593824b033f4be334aef1bbddb1ca5512b9f656c87', // Block #11
  'e196c04eb98110d78e12559955e05884a49767959eb9ae5e69028f55f5775262', // Block #12
  '53d092c7f3e04f7ea5eaae6354a8ebd4bb1392aa879c8ee7aa580ccd5106cc45', // Block #13
];

const PROOF_V350_PATH = path.join(ROOT, 'proofs/v25_quant/SOVEREIGN_GLASS_V350_MASTER_72_OF_72_PROOF.json');
const SHOT_TAB5_WIRES = path.join(
  ROOT,
  'proofs/v25_quant/spectator_glass_v350_tab5_english_news_wires_4k.png'
);
const SHOT_TAB6_CANDLES = path.join(
  ROOT,
  'proofs/v25_quant/spectator_glass_v350_tab6_clean_english_candlesticks_4k.png'
);
const REPO_HASH_CHAIN_COPY = path.join(ROOT, 'proofs/v25_quant/GENESIS_TO_INFINITY_HASH_CHAIN.jsonl');
const MANIFEST_V350_OUT = path.join(ROOT, 'proofs/v25_quant/DRIVE_UPLOAD_AND_SHA256_MANIFEST_V350.json');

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
  const raw = runCli('gdrive', ['readonly', 'ls', folderId, '--max', '120', '--json'], 45_000);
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
    sleepSync(450);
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
    sleepSync(650);
    runCli('gdrive', ['mutate', 'update', fileId, localPath], 240_000);
  } else {
    sleepSync(650);
    const out = runCli('gdrive', ['mutate', 'upload', localPath, '--parent', parentFolderId], 240_000);
    fileId = parseDriveId(out);
    if (!fileId) {
      const items = listFolderItems(parentFolderId);
      const found = items.find((f) => f.name === baseName);
      fileId = found?.id || null;
    }
  }
  assert.ok(fileId, `Failed to resolve Drive fileId for ${baseName}`);

  sleepSync(650);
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
  assert.ok(preLines.length >= 13, 'Expected Blocks #1..#13 in hash chain');
  for (let i = 0; i < 13; i++) {
    assert.equal(JSON.parse(preLines[i]).blockSha256, EXPECTED_PRIOR_BLOCKS_1_TO_13[i], `Block #${i + 1} drifted!`);
  }

  const proof = JSON.parse(fs.readFileSync(PROOF_V350_PATH, 'utf8'));

  // Append Block #14 (`v3.5.0`) — 100% pure ASCII/English summary (0 CJK characters!)
  const sync14 = await runGoogleWorkspaceVaultSync({
    appendBlock: {
      blockType: 'V350_ZERO_CJK_CLEAN_6TAB_ENGLISH_NEWS_WIRES_MODEL_RECEIPTS_AND_2D_CANDLESTICK_SEAL',
      summary:
        'v3.5.0 Deleted Tab #7 4D Kanji Candlesticks, Purged 100% CJK Characters System-Wide (0 matches), Replaced Tab #5 Audio Radio Tuner with Model-Ingested Plain-English Text News Wires (:4680/:4681/:4682/:4683 Receipts + Lane C Scoring) & Clean Tab #6 2D Real Candlesticks: 72/72 Audited Gates (VmSwap 0 kB)',
      lean4ReceiptSha256: null,
      bodyObj: {
        version: '3.5.0',
        gitHeadBeforeSeal: proof.gitHeadBeforeProofCommit,
        gatesPassed: '72/72',
        verifiedGateSplit: '55 Live / 14 Local / 3 Static',
        zeroCjkAndUiCleanupAudit: proof.zeroCjkAndUiCleanupAudit,
        totalEnglishWireItems: proof.tab5EnglishNewsWiresSummary?.totalEnglishWireItems,
        modelIngestionCounts: proof.tab5EnglishNewsWiresSummary?.modelIngestionCounts,
        vmSwapAll4Daemons: '0 kB',
        defaultExecutionMode: 'PAPER_REAL_CHAIN',
        signAllowed: false,
        untouchedV295RunPodBundleSha256: SEALED_V295_BUNDLE_SHA256,
        untouchedCorpusSha256: SEALED_CORPUS_SHA256,
      },
      dedupeByTypeAndSummary: true,
    },
  });

  const linesAfter14 = fs
    .readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8')
    .trim()
    .split(/\r?\n/)
    .filter(Boolean);
  assert.equal(linesAfter14.length, 14);
  for (let i = 0; i < 13; i++) {
    assert.equal(JSON.parse(linesAfter14[i]).blockSha256, EXPECTED_PRIOR_BLOCKS_1_TO_13[i]);
  }
  const b14 = JSON.parse(linesAfter14[13]);
  assert.equal(b14.prevBlockSha256, EXPECTED_PRIOR_BLOCKS_1_TO_13[12]);

  fs.copyFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, REPO_HASH_CHAIN_COPY);

  const subfolderId = sync14.dedicatedSubfolderId || '1-1cgr51Q7ZZLumAGz6IVc0_qI0QjQvpG';
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prv-v350-drive-'));

  try {
    const existingVaultItems = listFolderItems(subfolderId);
    const vaultByName = new Map();
    for (const item of existingVaultItems) {
      if (!vaultByName.has(item.name)) vaultByName.set(item.name, item.id);
    }

    const coreUploads = [];
    for (const fp of [PROOF_V350_PATH, SHOT_TAB5_WIRES, SHOT_TAB6_CANDLES, REPO_HASH_CHAIN_COPY]) {
      const uploaded = uploadOrUpdateAndVerifyReadback({
        localPath: fp,
        parentFolderId: subfolderId,
        existingFileId: vaultByName.get(path.basename(fp)) || null,
        tmpDir,
      });
      vaultByName.set(uploaded.fileName, uploaded.driveFileId);
      coreUploads.push(uploaded);
    }

    const manifestV350 = {
      schema: 'PROVADIA_V350_ZERO_CJK_ENGLISH_WIRES_AND_2D_CANDLESTICKS_DRIVE_MANIFEST',
      version: '3.5.0',
      verifiedAtUtc: new Date().toISOString(),
      credit: 'A PROVADIA Production.',
      spendUsd: 0,
      syncDeskParentFolderId: SYNC_DESK_PARENT_FOLDER_ID,
      dedicatedVaultSubfolder: { name: DEDICATED_VAULT_SUBFOLDER_NAME, subfolderId },
      masterGoogleDocId: sync14.masterGoogleDocId || '1G1IYO9n9Uy3xGcrOdguZVtLxC_KCLO4ajOEAx-0-b2A',
      untouchedV295RunPodGoArtifactsVerified: {
        runPodBundleSha256: SEALED_V295_BUNDLE_SHA256,
        corpusSha256: SEALED_CORPUS_SHA256,
      },
      appendOnlyHashChainSummary: {
        totalSealedBlocks: 14,
        milestoneBlockNumber: 14,
        milestoneBlockSha256: b14.blockSha256,
        prevBlock13Sha256: EXPECTED_PRIOR_BLOCKS_1_TO_13[12],
        blocks1To13UntouchedExact: true,
        hashChainFileSha256: sha256File(REPO_HASH_CHAIN_COPY),
      },
      uploadedProofsAnd4kScreenshots: coreUploads,
      allReadbackSha256MatchedExact: coreUploads.every((u) => u.exactMatch === true),
    };

    fs.writeFileSync(MANIFEST_V350_OUT, JSON.stringify(manifestV350, null, 2) + '\n');

    const mName = path.basename(MANIFEST_V350_OUT);
    const inVault = uploadOrUpdateAndVerifyReadback({
      localPath: MANIFEST_V350_OUT,
      parentFolderId: subfolderId,
      existingFileId: vaultByName.get(mName) || null,
      tmpDir,
    });

    const parentItems = listFolderItems(SYNC_DESK_PARENT_FOLDER_ID);
    const parentByName = new Map();
    for (const item of parentItems) {
      if (!parentByName.has(item.name)) parentByName.set(item.name, item.id);
    }
    const inParent = uploadOrUpdateAndVerifyReadback({
      localPath: MANIFEST_V350_OUT,
      parentFolderId: SYNC_DESK_PARENT_FOLDER_ID,
      existingFileId: parentByName.get(mName) || null,
      tmpDir,
    });

    console.log(
      JSON.stringify(
        {
          ok: true,
          version: '3.5.0',
          totalHashChainBlocks: 14,
          block14V350Sha256: b14.blockSha256,
          hashChainFileSha256: sha256File(REPO_HASH_CHAIN_COPY),
          manifestUploaded: { inVault, inParentSyncDesk: inParent },
          coreUploads,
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
  console.error('[package_and_sync_v350_vault_seal]', err);
  process.exit(1);
});
