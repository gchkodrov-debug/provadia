#!/usr/bin/env node
// PROVADIA Sovereign Glass v3.2.0 (Block #10) + v3.3.0 (Block #11) + v3.4.0 (Block #12) + v3.4.1 (Block #13)
// Sequential Append-Only Hash-Chain & Dual Google Drive Vault Seal (Preserving Blocks #1..#9 Byte-Identical!)
// Uploads:
//   - SOVEREIGN_GLASS_V341_MASTER_72_OF_72_PROOF.json
//   - spectator_glass_v340_tab6_oanda_alpaca_brackets_war_room_4k.png
//   - spectator_glass_v330_tab7_hyper4d_frame001_whole_4k.png
//   - spectator_glass_v340_tab7_hyper4d_frame125_exploded_5strata_4k.png
//   - 13-block GENESIS_TO_INFINITY_HASH_CHAIN.jsonl
//   - DRIVE_UPLOAD_AND_SHA256_MANIFEST_V320.json
//   - DRIVE_UPLOAD_AND_SHA256_MANIFEST_V330.json
//   - DRIVE_UPLOAD_AND_SHA256_MANIFEST_V340.json
//   - DRIVE_UPLOAD_AND_SHA256_MANIFEST_V341.json
// to Dedicated Google Drive Vault (`1-1cgr51Q7ZZLumAGz6IVc0_qI0QjQvpG`) & Master Google Doc
// (`1G1IYO9n9Uy3xGcrOdguZVtLxC_KCLO4ajOEAx-0-b2A`) with 100% SHA-256 download read-back verification.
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

const EXPECTED_PRIOR_BLOCKS_1_TO_9 = [
  '3b72cbcc503eee34ceb47942d59f1bb82f94689f805fa269fce88a751432fc8c', // Block #1
  '8771db7a432025f4844edafbd54c347eb2e400fd96ceeab94ef4cca23a56d9a7', // Block #2
  '6b9419c35d384a09fd85ff7208e86f2334c029d805ea827c29ad79600324c722', // Block #3
  '7df57b45cacf7f88fa0a95ed1f2d9204f01570cfc93ec2a67885ff50cdfdbeb2', // Block #4
  '83802dfad826644b1af0b53d544dbee3bf5bf4d31cf6a3f026d502d5ba6bbf4a', // Block #5
  'deb65638db1807c94c6a8b43d46718d04d19efe26454c96ce7a9c60d73c9cca4', // Block #6
  'f685e4ffdf60b7089edb7084d5d5380dca510c8aa28ece3e5fcd85ead95b6f25', // Block #7
  'aa8d09ae7b13cc0995d18253aef25fc548196ef9009606c1efa1013d5f44e519', // Block #8
  '5dc6311f24ea46d0f0e963c3af0132e9480e5c1c2a8cce167baf9f2a67381b75', // Block #9
];

const PROOF_V341_PATH = path.join(ROOT, 'proofs/v25_quant/SOVEREIGN_GLASS_V341_MASTER_72_OF_72_PROOF.json');
const SHOT_TAB6_BRACKETS = path.join(
  ROOT,
  'proofs/v25_quant/spectator_glass_v340_tab6_oanda_alpaca_brackets_war_room_4k.png'
);
const SHOT_TAB7_F001 = path.join(
  ROOT,
  'proofs/v25_quant/spectator_glass_v330_tab7_hyper4d_frame001_whole_4k.png'
);
const SHOT_TAB7_F125 = path.join(
  ROOT,
  'proofs/v25_quant/spectator_glass_v340_tab7_hyper4d_frame125_exploded_5strata_4k.png'
);
const REPO_HASH_CHAIN_COPY = path.join(ROOT, 'proofs/v25_quant/GENESIS_TO_INFINITY_HASH_CHAIN.jsonl');

const MANIFEST_V320_OUT = path.join(ROOT, 'proofs/v25_quant/DRIVE_UPLOAD_AND_SHA256_MANIFEST_V320.json');
const MANIFEST_V330_OUT = path.join(ROOT, 'proofs/v25_quant/DRIVE_UPLOAD_AND_SHA256_MANIFEST_V330.json');
const MANIFEST_V340_OUT = path.join(ROOT, 'proofs/v25_quant/DRIVE_UPLOAD_AND_SHA256_MANIFEST_V340.json');
const MANIFEST_V341_OUT = path.join(ROOT, 'proofs/v25_quant/DRIVE_UPLOAD_AND_SHA256_MANIFEST_V341.json');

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
  assert.ok(preLines.length >= 9, 'Expected Blocks #1..#9 in hash chain');
  for (let i = 0; i < 9; i++) {
    assert.equal(JSON.parse(preLines[i]).blockSha256, EXPECTED_PRIOR_BLOCKS_1_TO_9[i], `Block #${i + 1} drifted!`);
  }

  const proof = JSON.parse(fs.readFileSync(PROOF_V341_PATH, 'utf8'));
  const prevManifestV310 = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'proofs/v25_quant/DRIVE_UPLOAD_AND_SHA256_MANIFEST_V310.json'), 'utf8')
  );

  // Append Block #10 (`v3.2.0`)
  const sync10 = await runGoogleWorkspaceVaultSync({
    appendBlock: {
      blockType: 'V320_AUTONOMOUS_OANDA_PRACTICE_AND_ALPACA_PAPER_ON_CHART_BRACKET_TRADER_SEAL',
      summary:
        'v3.2.0 Autonomous OANDA v20 Practice 27-FX + Alpaca Paper Candlestick Live Chart-Trading Engine, On-Chart Entry/Hard-AOI-SL/>=2R-TP Brackets, Stream #6 1x CME Micro Basis Desk, Teacher-to-AI RLVR Studio & HTTP 400 Live-Money Fence',
      lean4ReceiptSha256: null,
      bodyObj: {
        version: '3.2.0',
        gitHeadBeforeSeal: proof.gitHeadBeforeProofCommit,
        brokerSandboxHardFenceHttpProof: proof.brokerSandboxHardFenceHttpProof,
        openBracketsCount: proof.v341GatesG65ToG72Summary?.g68AutonomousOnChartEntrySlTpPaperBrackets?.openBracketsCount,
        teacherGoldStandardLessons: proof.v341GatesG65ToG72Summary?.g66FounderTeacherStudioG43LockedAndRlvr?.totalGoldStandardLessons,
        stream6CmeMicroContracts: 5,
        defaultExecutionMode: 'PAPER_REAL_CHAIN',
        signAllowed: false,
      },
      dedupeByTypeAndSummary: true,
    },
  });

  // Append Block #11 (`v3.3.0`)
  await runGoogleWorkspaceVaultSync({
    appendBlock: {
      blockType: 'V330_240FRAME_RGB555_4D_HYPER_CANDLESTICK_AND_12ROOT_75WORD_IDEOGRAM_ALPHABET_SEAL',
      summary:
        'v3.3.0 240-Frame #050505 rgb(5,5,5) Borderless 4D AI Surfer Hyper-Candlestick 5-Strata Mechanical Teardown & Official 12-Root / 75-Word Sovereign Market DNA Ideogram Alphabet Codex',
      lean4ReceiptSha256: null,
      bodyObj: {
        version: '3.3.0',
        gitHeadBeforeSeal: proof.gitHeadBeforeProofCommit,
        rootGlyphsCount: 12,
        compoundWordsCount: 75,
        totalFrames: 240,
        borderPixelsExactRgb555: true,
        videoElementsCount: 0,
        signAllowed: false,
      },
      dedupeByTypeAndSummary: true,
    },
  });

  // Append Block #12 (`v3.4.0`)
  await runGoogleWorkspaceVaultSync({
    appendBlock: {
      blockType: 'V340_TWO_DEDICATED_CANDLESTICK_PAGES_TAB6_TAB7_AND_4PORT_CONCURRENT_PIPELINE_SEAL',
      summary:
        'v3.4.0 Dedicated Tab #6 (Real OANDA/Alpaca Candlestick Desk + Lane B War-Room) & Tab #7 (4D Hyper-Candlestick + Lane C War-Room) + True 4-Daemon (:4680–:4683) Concurrent Multi-Task Pipeline at VmSwap: 0 kB',
      lean4ReceiptSha256: null,
      bodyObj: {
        version: '3.4.0',
        gitHeadBeforeSeal: proof.gitHeadBeforeProofCommit,
        tabsCount: 7,
        concurrentProof: proof.concurrent4PortMultiTaskPipelineProof?.concurrentProof,
        vmSwapAll4Daemons: '0 kB',
        signAllowed: false,
      },
      dedupeByTypeAndSummary: true,
    },
  });

  // Append Block #13 (`v3.4.1`)
  const sync13 = await runGoogleWorkspaceVaultSync({
    appendBlock: {
      blockType: 'V341_AUTONOMOUS_SSE_MODEL_DRIVEN_4D_HYPER_CANDLESTICK_LIVE_DRIVE_MOTOR_SEAL',
      summary:
        'v3.4.1 Autonomous Model-Driven 4D Hyper-Candlestick Motor (AI LIVE DRIVE: ON by default, 5-stage SSE choreography across Present -> Exploded 5-Strata -> Reassembled with zero mouse input): 72/72 Audited Gates (55 Live / 14 Local / 3 Static)',
      lean4ReceiptSha256: null,
      bodyObj: {
        version: '3.4.1',
        gitHeadBeforeSeal: proof.gitHeadBeforeProofCommit,
        gatesPassed: '72/72',
        verifiedGateSplit: '55 Live / 14 Local / 3 Static',
        handsFreeAutonomous4dMotorProof:
          proof.publicBrowser72GatesMotorAndExact3840x2160Captures?.handsFreeAutonomous4dMotorProof,
        vmSwapAll4Daemons: '0 kB',
        defaultExecutionMode: 'PAPER_REAL_CHAIN',
        signAllowed: false,
        untouchedV295RunPodBundleSha256: SEALED_V295_BUNDLE_SHA256,
        untouchedCorpusSha256: SEALED_CORPUS_SHA256,
      },
      dedupeByTypeAndSummary: true,
    },
  });

  const linesAfter13 = fs
    .readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8')
    .trim()
    .split(/\r?\n/)
    .filter(Boolean);
  assert.equal(linesAfter13.length, 13);
  for (let i = 0; i < 9; i++) {
    assert.equal(JSON.parse(linesAfter13[i]).blockSha256, EXPECTED_PRIOR_BLOCKS_1_TO_9[i]);
  }
  const b10 = JSON.parse(linesAfter13[9]);
  const b11 = JSON.parse(linesAfter13[10]);
  const b12 = JSON.parse(linesAfter13[11]);
  const b13 = JSON.parse(linesAfter13[12]);
  assert.equal(b10.prevBlockSha256, EXPECTED_PRIOR_BLOCKS_1_TO_9[8]);
  assert.equal(b11.prevBlockSha256, b10.blockSha256);
  assert.equal(b12.prevBlockSha256, b11.blockSha256);
  assert.equal(b13.prevBlockSha256, b12.blockSha256);

  fs.copyFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, REPO_HASH_CHAIN_COPY);

  const subfolderId = sync13.dedicatedSubfolderId || sync10.dedicatedSubfolderId;
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prv-v341-drive-'));

  try {
    const existingVaultItems = listFolderItems(subfolderId);
    const vaultByName = new Map();
    for (const item of existingVaultItems) {
      if (!vaultByName.has(item.name)) vaultByName.set(item.name, item.id);
    }

    const coreUploads = [];
    for (const fp of [PROOF_V341_PATH, SHOT_TAB6_BRACKETS, SHOT_TAB7_F001, SHOT_TAB7_F125, REPO_HASH_CHAIN_COPY]) {
      const uploaded = uploadOrUpdateAndVerifyReadback({
        localPath: fp,
        parentFolderId: subfolderId,
        existingFileId: vaultByName.get(path.basename(fp)) || null,
        tmpDir,
      });
      vaultByName.set(uploaded.fileName, uploaded.driveFileId);
      coreUploads.push(uploaded);
    }

    const buildManifestDoc = (verStr, schemaName, headBlockNum, headBlockSha) => ({
      schema: schemaName,
      version: verStr,
      verifiedAtUtc: new Date().toISOString(),
      credit: 'A PROVADIA Production.',
      spendUsd: 0,
      syncDeskParentFolderId: SYNC_DESK_PARENT_FOLDER_ID,
      dedicatedVaultSubfolder: { name: DEDICATED_VAULT_SUBFOLDER_NAME, subfolderId },
      masterGoogleDocId: sync13.masterGoogleDocId || '1G1IYO9n9Uy3xGcrOdguZVtLxC_KCLO4ajOEAx-0-b2A',
      untouchedV295RunPodGoArtifactsVerified: prevManifestV310.untouchedV295RunPodGoArtifactsVerified,
      appendOnlyHashChainSummary: {
        totalSealedBlocks: 13,
        milestoneBlockNumber: headBlockNum,
        milestoneBlockSha256: headBlockSha,
        block10V320Sha256: b10.blockSha256,
        block11V330Sha256: b11.blockSha256,
        block12V340Sha256: b12.blockSha256,
        block13V341Sha256: b13.blockSha256,
        blocks1To9UntouchedExact: true,
        hashChainFileSha256: sha256File(REPO_HASH_CHAIN_COPY),
      },
      uploadedProofsAnd4kScreenshots: coreUploads,
      allReadbackSha256MatchedExact: coreUploads.every((u) => u.exactMatch === true),
    });

    const manifestsToPublish = [
      [MANIFEST_V320_OUT, buildManifestDoc('3.2.0', 'PROVADIA_V320_OANDA_BRACKET_TRADER_DRIVE_MANIFEST', 10, b10.blockSha256)],
      [MANIFEST_V330_OUT, buildManifestDoc('3.3.0', 'PROVADIA_V330_4D_HYPER_CANDLESTICK_IDEOGRAM_DRIVE_MANIFEST', 11, b11.blockSha256)],
      [MANIFEST_V340_OUT, buildManifestDoc('3.4.0', 'PROVADIA_V340_DUAL_TAB6_TAB7_AND_4PORT_PIPELINE_DRIVE_MANIFEST', 12, b12.blockSha256)],
      [MANIFEST_V341_OUT, buildManifestDoc('3.4.1', 'PROVADIA_V341_AUTONOMOUS_4D_MOTOR_72_OF_72_DRIVE_MANIFEST', 13, b13.blockSha256)],
    ];

    const parentItems = listFolderItems(SYNC_DESK_PARENT_FOLDER_ID);
    const parentByName = new Map();
    for (const item of parentItems) {
      if (!parentByName.has(item.name)) parentByName.set(item.name, item.id);
    }

    const uploadedManifests = {};
    for (const [mPath, mObj] of manifestsToPublish) {
      fs.writeFileSync(mPath, JSON.stringify(mObj, null, 2) + '\n');
      const mName = path.basename(mPath);
      const inVault = uploadOrUpdateAndVerifyReadback({
        localPath: mPath,
        parentFolderId: subfolderId,
        existingFileId: vaultByName.get(mName) || null,
        tmpDir,
      });
      vaultByName.set(mName, inVault.driveFileId);
      const inParent = uploadOrUpdateAndVerifyReadback({
        localPath: mPath,
        parentFolderId: SYNC_DESK_PARENT_FOLDER_ID,
        existingFileId: parentByName.get(mName) || null,
        tmpDir,
      });
      parentByName.set(mName, inParent.driveFileId);
      uploadedManifests[mName] = { inVault, inParentSyncDesk: inParent };
    }

    console.log(
      JSON.stringify(
        {
          ok: true,
          version: '3.4.1',
          totalHashChainBlocks: 13,
          block10V320Sha256: b10.blockSha256,
          block11V330Sha256: b11.blockSha256,
          block12V340Sha256: b12.blockSha256,
          block13V341Sha256: b13.blockSha256,
          hashChainFileSha256: sha256File(REPO_HASH_CHAIN_COPY),
          uploadedManifests,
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
  console.error('[package_and_sync_v320_to_v341_vault_seal]', err);
  process.exit(1);
});
