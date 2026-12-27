#!/usr/bin/env node
/**
 * PROVADIA Sovereign Glass v3.9.0 (Block #18) — Append-Only Hash-Chain & Google Drive Vault Seal
 * Preserves Blocks #1..#17 byte-identical, appends Block #18 (`v3.9.0` — 83/83 Audited Gates) to
 * `/opt/provadia/quant_v29/GENESIS_TO_INFINITY_HASH_CHAIN.jsonl` + Master Google Doc
 * (`1G1IYO9n9Uy3xGcrOdguZVtLxC_KCLO4ajOEAx-0-b2A`), and uploads + SHA-256 read-back verifies
 * `SOVEREIGN_GLASS_V390_PROOF.json`, both 4K PNGs, and `GENESIS_TO_INFINITY_HASH_CHAIN.jsonl` (18 blocks)
 * in Dedicated Google Drive Vault (`1-1cgr51Q7ZZLumAGz6IVc0_qI0QjQvpG`).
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

const EXPECTED_PRIOR_BLOCKS_1_TO_17 = [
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
      return { fileName: baseName, driveFileId: fileId, parentFolderId, bytes: localBytes, localSha256, readbackSha256: cur.rbSha, exactMatch: true };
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
  return { fileName: baseName, driveFileId: fileId, parentFolderId, bytes: localBytes, localSha256, readbackSha256: verified.rbSha, exactMatch: true };
}

async function main() {
  const preLines = fs.readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8').trim().split(/\r?\n/).filter(Boolean);
  assert.ok(preLines.length === 17 || preLines.length === 18, `Expected 17 or 18 blocks, got ${preLines.length}`);
  for (let i = 0; i < 17; i++) {
    assert.equal(JSON.parse(preLines[i]).blockSha256, EXPECTED_PRIOR_BLOCKS_1_TO_17[i], `Block #${i + 1} drifted!`);
  }

  const proofV390Path = path.join(PROOF_DIR, 'SOVEREIGN_GLASS_V390_PROOF.json');
  const proofV390 = JSON.parse(fs.readFileSync(proofV390Path, 'utf8'));
  assert.equal(proofV390.ok, true);
  assert.equal(proofV390.auditedGates.passed, 83);

  const sync18 = await runGoogleWorkspaceVaultSync({
    appendBlock: {
      blockType: 'V390_OFFICIAL_PROVADIA_COIN_LIVE_SOLANA_CHART_AND_NONCUSTODIAL_BUY_DESK_TAB6_REAL_TRADINGVIEW_AND_ZERO_TZ_LEAK_SEAL',
      summary:
        'v3.9.0 Official File 195 PROVADIA Coin Live Solana/DexScreener/Pump.fun Candlestick Chart & Direct Client-Signed Phantom/Solflare/Jupiter Buy/Swap Desk (9-Dec SOL <-> 6-Dec PROVADIA Exact BigInt, 0% Token-2022 Tax, Two-Realm Air-Gap, Bot signAllowed: false), Tab #6 Real TradingView Advanced Chart + 4-Layer Aeternum DNA, 100% Purge of Personal Timezone UI Text (0 Matches Across All 7 Tabs) & Armed Autonomous RunPod v3.7.0 SSH/API Supervisor: 83/83 Gates',
      lean4ReceiptSha256: null,
      bodyObj: {
        version: '3.9.0',
        gatesPassed: '83/83',
        gateBuckets: proofV390.auditedGates.bucketCounts,
        provadiaMint: '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
        provadiaPool: '2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY',
        livingCoinNft1of1: '7vDNNu36dNDKt86Bd1kJfiamKhT1X2PcReWYrRyAuFVV',
        zeroTimezoneLeakMatchesAcrossAll7Tabs: true,
        zeroCjkCharacters: true,
        tab6RealTradingViewAdvancedChartMounted: true,
        runpodV370SupervisorServiceActive: true,
        defaultExecutionMode: 'PAPER_REAL_CHAIN',
        signAllowed: false,
      },
      dedupeByTypeAndSummary: true,
    },
  });

  const postLines = fs.readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8').trim().split(/\r?\n/).filter(Boolean);
  assert.equal(postLines.length, 18);
  for (let i = 0; i < 17; i++) {
    assert.equal(JSON.parse(postLines[i]).blockSha256, EXPECTED_PRIOR_BLOCKS_1_TO_17[i]);
  }
  const b18 = JSON.parse(postLines[17]);
  assert.equal(b18.prevBlockSha256, EXPECTED_PRIOR_BLOCKS_1_TO_17[16]);

  const repoHashChainCopy = path.join(PROOF_DIR, 'GENESIS_TO_INFINITY_HASH_CHAIN.jsonl');
  fs.copyFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, repoHashChainCopy);

  const vaultSubfolderId = sync18.dedicatedSubfolderId || '1-1cgr51Q7ZZLumAGz6IVc0_qI0QjQvpG';
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prv-v390-drive-'));

  try {
    const vaultItems = listFolderItems(vaultSubfolderId);
    const vaultByName = new Map(vaultItems.map((i) => [i.name, i.id]));

    const shotCoin = path.join(PROOF_DIR, 'spectator_glass_v390_provadia_coin_live_chart_and_buy_desk_4k.png');
    const shotTab6 = path.join(PROOF_DIR, 'spectator_glass_v390_tab6_real_tradingview_aeternum_dna_4k.png');

    const uploads = [];
    for (const fp of [proofV390Path, shotCoin, shotTab6, repoHashChainCopy]) {
      uploads.push(
        uploadOrUpdateAndVerifyReadback({
          localPath: fp,
          parentFolderId: vaultSubfolderId,
          existingFileId: vaultByName.get(path.basename(fp)) || null,
          tmpDir,
        })
      );
    }

    const mfOutPath = path.join(PROOF_DIR, 'DRIVE_UPLOAD_AND_SHA256_MANIFEST_V390.json');
    fs.writeFileSync(
      mfOutPath,
      JSON.stringify(
        {
          schema: 'PROVADIA_V390_BLOCK18_DUAL_VAULT_MANIFEST',
          version: '3.9.0',
          blockNumberSealed: 18,
          block18Sha256: b18.blockSha256,
          prevBlock17Sha256: b18.prevBlockSha256,
          blocks1To17UntouchedExact: true,
          hashChainTotalBlocks: 18,
          hashChainFileSha256: sha256File(repoHashChainCopy),
          verifiedAtUtc: new Date().toISOString(),
          dedicatedVaultSubfolder: { name: DEDICATED_VAULT_SUBFOLDER_NAME, subfolderId: vaultSubfolderId },
          masterGoogleDocId: sync18.masterGoogleDocId || '1G1IYO9n9Uy3xGcrOdguZVtLxC_KCLO4ajOEAx-0-b2A',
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
          blockNumberSealed: 18,
          block18Sha256: b18.blockSha256,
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
  console.error('[package_and_sync_v390_vault_seal] FATAL:', err);
  process.exit(1);
});
