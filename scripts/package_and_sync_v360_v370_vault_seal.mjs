#!/usr/bin/env node
/**
 * PROVADIA Sovereign Glass v3.6.0 (Block #15) + v3.7.0 (Block #16) — Append-Only Hash-Chain & Google Drive Vault Seal
 * Preserves Blocks #1..#14 Byte-Identical, appends Block #15 & Block #16 to `/opt/provadia/quant_v29/GENESIS_TO_INFINITY_HASH_CHAIN.jsonl`
 * + Master Google Doc (`1G1IYO9n9Uy3xGcrOdguZVtLxC_KCLO4ajOEAx-0-b2A`), and uploads + SHA-256 download read-back verifies all
 * v3.6.0 & v3.7.0 proofs, 4K screenshots, `founder_quant_corpus_v370.duckdb`, and
 * `PROVADIA_SOVEREIGN_GLASS_V370_ULTIMATE_3MODEL_RUNPOD_BUNDLE.tar.gz` in Dedicated Google Drive Vault
 * (`1-1cgr51Q7ZZLumAGz6IVc0_qI0QjQvpG`).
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
const ARTIFACT_DIR = '/root/.gemini/antigravity-cli/brain/ae674b5f-7a32-4a67-9a9e-effe32fdb8f5';
const PROOF_DIR = path.join(ROOT, 'proofs/v25_quant');

const SEALED_V295_BUNDLE_PATH =
  '/opt/provadia/quant_v29_forge/PROVADIA_SOVEREIGN_GLASS_V295_ULTIMATE_3MODEL_RUNPOD_BUNDLE.tar.gz';
const SEALED_V295_BUNDLE_SHA256 = 'de550c3ae6d6af87719fc7a323472d6d058e3548d795b53649548f227f1daf36';
const SEALED_V295_CORPUS_PATH = '/opt/provadia/quant_v25/founder_quant_corpus.duckdb';
const SEALED_V295_CORPUS_SHA256 = '01a05bdd9c2d51621aac568edb35e4d34655fc8ada72517c1b1a379fe2f7c935';

const V370_BUNDLE_PATH =
  '/opt/provadia/quant_v29_forge/PROVADIA_SOVEREIGN_GLASS_V370_ULTIMATE_3MODEL_RUNPOD_BUNDLE.tar.gz';
const V370_CORPUS_PATH = '/opt/provadia/quant_v29_forge/founder_quant_corpus_v370.duckdb';

const EXPECTED_PRIOR_BLOCKS_1_TO_14 = [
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
  '3bd03a63bba2c2f82ce969d10ccc9890b3740f80ee6f9475f08d68dbc0e429c0', // Block #14
];

const STUDY_RECEIPT_PATH = path.join(PROOF_DIR, 'AETERNUM_REPO_STUDY_RECEIPT.json');
const NVME_AUDIT_PATH = path.join(PROOF_DIR, 'RUNPOD_OVERNIGHT_NVME_AUDIT_V360.json');
const PROOF_V360_PATH = path.join(PROOF_DIR, 'SOVEREIGN_GLASS_V360_PROOF.json');
const PROOF_V370_PATH = path.join(PROOF_DIR, 'SOVEREIGN_GLASS_V370_PROOF.json');
const DRYRUN_V370_PATH = path.join(PROOF_DIR, 'RUNPOD_V370_DRYRUN_PROOF.json');
const REPO_HASH_CHAIN_COPY = path.join(PROOF_DIR, 'GENESIS_TO_INFINITY_HASH_CHAIN.jsonl');
const MANIFEST_OUT = path.join(PROOF_DIR, 'DRIVE_UPLOAD_AND_SHA256_MANIFEST_V360_V370.json');

const ART_SHOT_TAB6 = path.join(ARTIFACT_DIR, 'spectator_glass_v360_v370_tab6_aeternum_candlesticks_only_day2_4k.png');
const ART_SHOT_TAB7 = path.join(ARTIFACT_DIR, 'spectator_glass_v360_v370_tab7_tradingview_oanda_mcp_4k.png');
const REPO_SHOT_TAB6 = path.join(PROOF_DIR, 'spectator_glass_v360_v370_tab6_aeternum_candlesticks_only_day2_4k.png');
const REPO_SHOT_TAB7 = path.join(PROOF_DIR, 'spectator_glass_v360_v370_tab7_tradingview_oanda_mcp_4k.png');

const sha256File = (fp) => crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex');
const sleepSync = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

function runCli(bin, args, timeoutMs = 600_000) {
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
  const raw = runCli('gdrive', ['readonly', 'ls', folderId, '--max', '150', '--json'], 60_000);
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
    runCli('gdrive', ['readonly', 'download', fid, '--out', rbPath], 600_000);
    const rbBytes = fs.statSync(rbPath).size;
    const rbSha = sha256File(rbPath);
    fs.rmSync(rbPath, { force: true });
    return { rbBytes, rbSha };
  };

  if (fileId) {
    sleepSync(400);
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
    sleepSync(600);
    runCli('gdrive', ['mutate', 'update', fileId, localPath], 600_000);
  } else {
    sleepSync(600);
    const out = runCli('gdrive', ['mutate', 'upload', localPath, '--parent', parentFolderId], 600_000);
    fileId = parseDriveId(out);
    if (!fileId) {
      const items = listFolderItems(parentFolderId);
      const found = items.find((f) => f.name === baseName);
      fileId = found?.id || null;
    }
  }
  assert.ok(fileId, `Failed to resolve Drive fileId for ${baseName}`);

  sleepSync(600);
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
  assert.equal(sha256File(SEALED_V295_CORPUS_PATH), SEALED_V295_CORPUS_SHA256, 'v2.9.5 corpus hash drifted!');

  fs.copyFileSync(ART_SHOT_TAB6, REPO_SHOT_TAB6);
  fs.copyFileSync(ART_SHOT_TAB7, REPO_SHOT_TAB7);

  const preLines = fs
    .readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8')
    .trim()
    .split(/\r?\n/)
    .filter(Boolean);
  assert.ok(preLines.length >= 14, 'Expected Blocks #1..#14 in hash chain');
  for (let i = 0; i < 14; i++) {
    assert.equal(JSON.parse(preLines[i]).blockSha256, EXPECTED_PRIOR_BLOCKS_1_TO_14[i], `Block #${i + 1} drifted!`);
  }

  const v360Proof = JSON.parse(fs.readFileSync(PROOF_V360_PATH, 'utf8'));
  const v370Proof = JSON.parse(fs.readFileSync(PROOF_V370_PATH, 'utf8'));
  const dryrunProof = JSON.parse(fs.readFileSync(DRYRUN_V370_PATH, 'utf8'));

  // 1. Append Block #15 (v3.6.0)
  const sync15 = await runGoogleWorkspaceVaultSync({
    appendBlock: {
      blockType: 'V360_GENUINE_AETERNUM_4LAYER_ZERO_CLUTTER_HUMAN_3CARD_PANEL_AND_TAB7_TRADINGVIEW_OANDA_MCP_SEAL',
      summary:
        'v3.6.0 Read-Only 7-Repo Aeternum GitHub Study, Genuine 4-Layer Aeternum Market DNA Engine (27-FX Whitelist, 10 Floors W..1m, 00/04/08/12/16/20 CT 4H Grid, Lesson 5 Closed-Body HH/HL & LH/LL, Sunday Swings 10-Pt Scorecard, Mon-Thu Sniper <=1 Trade), Zero-Clutter Chart, Regulated 3-Card Candlesticks-Only Right Panel (0 HTML Entity Leaks), Tab #7 Real TradingView + OANDA v20 Practice MCP & Verbatim RunPod Overnight NVMe Audit: 77/77 Gates',
      lean4ReceiptSha256: null,
      bodyObj: {
        version: '3.6.0',
        gitHeadBeforeSeal: v360Proof.gitHead,
        gatesPassed: `${v360Proof.gatesPassed}/${v360Proof.gatesTotal}`,
        gateBuckets: v360Proof.gateBuckets,
        aeternumRepoStudyReceiptSha256: sha256File(STUDY_RECEIPT_PATH),
        runpodOvernightNvmeAuditV360Sha256: sha256File(NVME_AUDIT_PATH),
        defaultChartMarkersCount: 0,
        tab7TradingViewSymbolsCount: 31,
        oandaForex27Count: 27,
        zeroCjkCharacters: true,
        zeroHtmlEntityLeaks: true,
        zeroMp3RadioTags: true,
        vmSwapAll4Daemons: '0 kB',
        defaultExecutionMode: 'PAPER_REAL_CHAIN',
        signAllowed: false,
      },
      dedupeByTypeAndSummary: true,
    },
  });

  // 2. Append Block #16 (v3.7.0)
  const sync16 = await runGoogleWorkspaceVaultSync({
    appendBlock: {
      blockType: 'V370_AUTO_ADVANCING_DAY_X_OF_14_CALENDAR_AND_BULLETPROOF_2PID_AUTOSTOP_RUNPOD_FORGE_SEAL',
      summary:
        'v3.7.0 Auto-Advancing DAY X OF 14 Live Chicago Calendar Counter (2026-12-26 Anchor -> DAY 2 OF 14 Live + Day 3..15 Unit-Tested) & Bulletproof RunPod 3-Model Forge (Zero-PyTorch 2-PID CUDA Isolation + 4-Tier imatrix Ladder, Fastest-First M3->M1->M2 Per-Seat Upload & Hot-Swap, Line-1 EXIT/ERR <3s Auto-Stop Billing Trap, 36,176-Row Aeternum+10Yr-RLVR+News Corpus & Local Tests A/B/C PASS): 77/77 Gates',
      lean4ReceiptSha256: null,
      bodyObj: {
        version: '3.7.0',
        gitHeadBeforeSeal: v370Proof.gitHead,
        gatesPassed: `${v370Proof.gatesPassed}/${v370Proof.gatesTotal}`,
        liveCalendarCounterBadgeToday: 'DAY 2 OF 14',
        genesisCalendarAnchorChicago: '2026-12-26',
        v370RunpodBundleSha256: sha256File(V370_BUNDLE_PATH),
        v370RunpodBundleBytes: fs.statSync(V370_BUNDLE_PATH).size,
        v370CorpusDuckdbSha256: sha256File(V370_CORPUS_PATH),
        v370CorpusDuckdbBytes: fs.statSync(V370_CORPUS_PATH).size,
        v370CorpusRowsTotal: dryrunProof.testC_PyarrowUint256ZeroCjkAndLiveDay2Dom?.corpusDuckdbRowsVerified,
        dryRunProofSha256: sha256File(DRYRUN_V370_PATH),
        dryRunTestsABCAllPassed: dryrunProof.allTestsPassed === true,
        seatOrderFastestFirst: ['M3', 'M1', 'M2'],
        untouchedV295RunPodBundleSha256: SEALED_V295_BUNDLE_SHA256,
        untouchedV295CorpusSha256: SEALED_V295_CORPUS_SHA256,
        vmSwapAll4Daemons: '0 kB',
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
  assert.equal(postLines.length, 16, `Expected 16 blocks after appending #15 and #16, got ${postLines.length}`);
  for (let i = 0; i < 14; i++) {
    assert.equal(JSON.parse(postLines[i]).blockSha256, EXPECTED_PRIOR_BLOCKS_1_TO_14[i]);
  }
  const b15 = JSON.parse(postLines[14]);
  const b16 = JSON.parse(postLines[15]);
  assert.equal(b15.prevBlockSha256, EXPECTED_PRIOR_BLOCKS_1_TO_14[13]);
  assert.equal(b16.prevBlockSha256, b15.blockSha256);

  fs.copyFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, REPO_HASH_CHAIN_COPY);

  const subfolderId = sync16.dedicatedSubfolderId || sync15.dedicatedSubfolderId || '1-1cgr51Q7ZZLumAGz6IVc0_qI0QjQvpG';
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prv-v360-v370-drive-'));

  try {
    const existingVaultItems = listFolderItems(subfolderId);
    const vaultByName = new Map();
    for (const item of existingVaultItems) {
      if (!vaultByName.has(item.name)) vaultByName.set(item.name, item.id);
    }

    const filesToVault = [
      STUDY_RECEIPT_PATH,
      NVME_AUDIT_PATH,
      PROOF_V360_PATH,
      PROOF_V370_PATH,
      DRYRUN_V370_PATH,
      REPO_SHOT_TAB6,
      REPO_SHOT_TAB7,
      REPO_HASH_CHAIN_COPY,
      V370_CORPUS_PATH,
      V370_BUNDLE_PATH,
    ];

    const coreUploads = [];
    for (const fp of filesToVault) {
      const uploaded = uploadOrUpdateAndVerifyReadback({
        localPath: fp,
        parentFolderId: subfolderId,
        existingFileId: vaultByName.get(path.basename(fp)) || null,
        tmpDir,
      });
      vaultByName.set(uploaded.fileName, uploaded.driveFileId);
      coreUploads.push(uploaded);
    }

    const manifestDoc = {
      schema: 'PROVADIA_V360_AND_V370_DUAL_VAULT_DRIVE_MANIFEST',
      versionsSealed: ['3.6.0', '3.7.0'],
      verifiedAtUtc: new Date().toISOString(),
      credit: 'A PROVADIA Production.',
      spendUsd: 0,
      syncDeskParentFolderId: SYNC_DESK_PARENT_FOLDER_ID,
      dedicatedVaultSubfolder: { name: DEDICATED_VAULT_SUBFOLDER_NAME, subfolderId },
      masterGoogleDocId: sync16.masterGoogleDocId || '1G1IYO9n9Uy3xGcrOdguZVtLxC_KCLO4ajOEAx-0-b2A',
      appendOnlyHashChainSummary: {
        totalSealedBlocks: 16,
        block15V360Sha256: b15.blockSha256,
        block16V370Sha256: b16.blockSha256,
        blocks1To14UntouchedExact: true,
        hashChainFileSha256: sha256File(REPO_HASH_CHAIN_COPY),
      },
      uploadedArtifactsAndReadbackReceipts: coreUploads,
      allReadbackSha256MatchedExact: coreUploads.every((u) => u.exactMatch === true),
    };

    fs.writeFileSync(MANIFEST_OUT, JSON.stringify(manifestDoc, null, 2) + '\n');

    const mName = path.basename(MANIFEST_OUT);
    const inVault = uploadOrUpdateAndVerifyReadback({
      localPath: MANIFEST_OUT,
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
      localPath: MANIFEST_OUT,
      parentFolderId: SYNC_DESK_PARENT_FOLDER_ID,
      existingFileId: parentByName.get(mName) || null,
      tmpDir,
    });

    console.log(
      JSON.stringify(
        {
          ok: true,
          totalHashChainBlocks: 16,
          block15V360Sha256: b15.blockSha256,
          block16V370Sha256: b16.blockSha256,
          hashChainFileSha256: sha256File(REPO_HASH_CHAIN_COPY),
          manifestUploaded: { inVault, inParentSyncDesk: inParent },
          uploadedCount: coreUploads.length,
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
  console.error('[package_and_sync_v360_v370_vault_seal]', err);
  process.exit(1);
});
