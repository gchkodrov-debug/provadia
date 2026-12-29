#!/usr/bin/env node
// PROVADIA Sovereign Glass v5.0.0 (Block #34) — Cryptographic Manifest, Hash-Chain Sealer & Google Drive Read-Back Sync
// File: /root/provadia-forge/scripts/seal_v500_block34_and_sync_drive.mjs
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
const V500_DIR = path.join(REPO_ROOT, 'proofs/v25_quant/v500_website_hygiene_and_boss_creation');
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
  const masterProofPath = path.join(V500_DIR, 'MASTER_V500_WEBSITE_HYGIENE_AND_BOSS_CREATION_PROOF.json');
  const shot1 = path.join(V500_DIR, 'v500_front_cover_boss_creation_and_clean_site_4k.png');
  const shot2 = path.join(V500_DIR, 'v500_boss_password_creation_page_desktop_4k.png');
  const shot3 = path.join(V500_DIR, 'v500_boss_password_creation_mobile_phone_390x844.png');
  const shot4 = path.join(V500_DIR, 'v500_terminal_top_boss_creation_scoreboard_and_22contracts_4k.png');
  const shot5 = path.join(V500_DIR, 'v500_streams_window_live_trading_zero_models_4k.png');
  const shot6 = path.join(V500_DIR, 'v500_official_provadia_coin_buy_desk_present_4k.png');
  const shot7 = path.join(V500_DIR, 'v500_front_cover_directory_zero_coming_soon_4k.png');
  const shot8 = path.join(V500_DIR, 'v500_22_smart_contracts_chain777111_present_4k.png');

  for (const fp of [masterProofPath, shot1, shot2, shot3, shot4, shot5, shot6, shot7, shot8]) {
    assert.equal(fs.existsSync(fp), true, `Missing required proof file: ${fp}`);
  }
  const masterDoc = JSON.parse(fs.readFileSync(masterProofPath, 'utf8'));
  assert.equal(masterDoc.allChecksPassed, true);

  const codeCommitSha = execFileSync('git', ['rev-parse', '--short=8', 'HEAD'], { cwd: REPO_ROOT, encoding: 'utf8' }).trim();
  const preLines = fs.readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8').trim().split(/\r?\n/).filter(Boolean);
  assert.ok(preLines.length >= 33, `Expected Block #33 first, got ${preLines.length}`);

  const tb = masterDoc.order1_websiteHygieneModelsOffSoftwaresOff3dCityOff.liveTradingBookUninterrupted;
  let b34;
  if (preLines.length >= 34 && JSON.parse(preLines[33]).blockType?.startsWith('V500_')) {
    b34 = JSON.parse(preLines[33]);
  } else {
    await runGoogleWorkspaceVaultSync({
      appendBlock: {
        blockType:
          'V500_WEBSITE_HYGIENE_MODELS_OFF_SOFTWARES_OFF_3DCITY_OFF_GGUF_WEIGHTS_PRESERVED_AND_PHONE_READY_FIRST_BOSS_PASSWORD_CREATION_SEAL',
        summary:
          `v5.0.0 Website Hygiene & First-Time Boss Password Creation: Removed all Models, Softwares, 3D City & COMING SOON doors from the website; ` +
          `stopped model services :4680, :4681, :4682 & :4683 while keeping all 4 GGUF weight files untouched on disk; ` +
          `brought phone-ready 1-field, 1-button Boss first-time password creation to the front of the site (live vault state NOT_CREATED, 0 plaintext stored, unlocks Boss controls); ` +
          `trading engine, 3 running streams, proof book, 22 contracts & Official Coin uninterrupted (${tb.closedFills} fills, wallet ${tb.currentWalletExact4Formatted}, True Net ${tb.trueAfterCostsNet}).`,
        lean4ReceiptSha256: null,
        bodyObj: {
          version: '5.0.0',
          codeCommitSha,
          modelsOffOnWebsite: true,
          softwaresOffOnWebsite: true,
          city3dOffOnWebsite: true,
          modelPortsStopped4680To4683: true,
          ggufWeightsUntouchedOnDisk: true,
          bossPasswordProvisionedOnServerNow: false,
          bossProvisionedStateBeforeFounderStep: 'NOT_CREATED',
          phoneOneFieldOneButtonVerified390x844: true,
          liveTradingWallet: tb.currentWalletExact4Formatted,
          liveTradingClosedFills: tb.closedFills,
          liveTradingTrueAfterCostsNet: tb.trueAfterCostsNet,
          zeroSecretsExposed: true,
        },
      },
    });
    const postLines = fs.readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8').trim().split(/\r?\n/).filter(Boolean);
    b34 = JSON.parse(postLines[33]);
  }

  const repoIcsPath = path.join(REPO_ROOT, 'proofs/v25_quant/PROVADIA_SOVEREIGN_GLASS_AUDIT_AND_MACRO_CALENDAR.ics');
  fs.copyFileSync(DEFAULT_ICS_FILE_PATH, repoIcsPath);
  const finalIcsSha = sha256File(repoIcsPath);

  const allBlocks = fs
    .readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8')
    .trim()
    .split(/\r?\n/)
    .filter(Boolean)
    .map((ln) => JSON.parse(ln));
  assert.equal(allBlocks.length, 34, `Expected 34 blocks in hash chain, got ${allBlocks.length}`);
  for (let i = 1; i < allBlocks.length; i++) {
    assert.equal(allBlocks[i].prevBlockSha256, allBlocks[i - 1].blockSha256);
  }
  const repoHashChainCopy = path.join(REPO_ROOT, 'proofs/v25_quant/GENESIS_TO_INFINITY_HASH_CHAIN.jsonl');
  fs.copyFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, repoHashChainCopy);

  const trackedRelFiles = [
    'index.html',
    'boss/index.html',
    'terminal/index.html',
    'founder_private_web3_portal.html',
    'assets/provadia_v410_luxury.js',
    'assets/provadia_v500_boss_password_creation.js',
    'src/quant_v25/runtime/sovereign_quant_v25_service.mjs',
    'server/quant_v29/sovereign_pbkdf2_auth_vault.mjs',
    'proofs/v25_quant/GENESIS_TO_INFINITY_HASH_CHAIN.jsonl',
    'proofs/v25_quant/v500_website_hygiene_and_boss_creation/MASTER_V500_WEBSITE_HYGIENE_AND_BOSS_CREATION_PROOF.json',
    'proofs/v25_quant/v500_website_hygiene_and_boss_creation/v500_front_cover_boss_creation_and_clean_site_4k.png',
    'proofs/v25_quant/v500_website_hygiene_and_boss_creation/v500_boss_password_creation_page_desktop_4k.png',
    'proofs/v25_quant/v500_website_hygiene_and_boss_creation/v500_boss_password_creation_mobile_phone_390x844.png',
    'proofs/v25_quant/v500_website_hygiene_and_boss_creation/v500_terminal_top_boss_creation_scoreboard_and_22contracts_4k.png',
    'proofs/v25_quant/v500_website_hygiene_and_boss_creation/v500_streams_window_live_trading_zero_models_4k.png',
    'proofs/v25_quant/v500_website_hygiene_and_boss_creation/v500_official_provadia_coin_buy_desk_present_4k.png',
    'proofs/v25_quant/v500_website_hygiene_and_boss_creation/v500_front_cover_directory_zero_coming_soon_4k.png',
    'proofs/v25_quant/v500_website_hygiene_and_boss_creation/v500_22_smart_contracts_chain777111_present_4k.png',
  ];

  const manifestEntries = trackedRelFiles.map((rel) => {
    const abs = path.join(REPO_ROOT, rel);
    return { path: rel, bytes: fs.statSync(abs).size, sha256: sha256File(abs) };
  });
  const sha256SumsTxt = manifestEntries.map((e) => `${e.sha256}  ${e.path}`).join('\n') + '\n';
  const sha256SumsPath = path.join(V500_DIR, 'SHA256SUMS_V500.txt');
  fs.writeFileSync(sha256SumsPath, sha256SumsTxt, 'utf8');

  const releaseManifestPath = path.join(V500_DIR, 'RELEASE_MANIFEST_V500.json');
  fs.writeFileSync(
    releaseManifestPath,
    JSON.stringify(
      {
        schema: 'PROVADIA_RELEASE_MANIFEST_V500',
        version: '5.0.0',
        sealedAtUtc: new Date().toISOString(),
        codeCommitSha,
        icsCalendarExactSha256: finalIcsSha,
        hashChainBlockIndex: b34.blockIndex,
        hashChainPrevBlockSha256: b34.prevBlockSha256,
        hashChainBlockSha256: b34.blockSha256,
        sha256SumsDigest: sha256Buf(Buffer.from(sha256SumsTxt, 'utf8')),
        filesCount: manifestEntries.length,
        files: manifestEntries,
        credit: 'A PROVADIA Production.',
      },
      null,
      2
    ),
    'utf8'
  );

  const ledgerPath = path.join(REPO_ROOT, 'proofs/v25_quant/PROVADIA_DROP_SEAL_LEDGER.jsonl');
  const existingVersions = new Set(
    fs
      .readFileSync(ledgerPath, 'utf8')
      .trim()
      .split(/\r?\n/)
      .filter(Boolean)
      .map((l) => JSON.parse(l).version)
  );
  if (!existingVersions.has('5.0.0')) {
    fs.appendFileSync(
      ledgerPath,
      JSON.stringify({
        dropSequence: 34,
        version: '5.0.0',
        sealedAtUtc: new Date().toISOString(),
        gitCommitRef: codeCommitSha,
        hashChainBlockIndex: b34.blockIndex,
        prevBlockSha256: b34.prevBlockSha256,
        blockSha256: b34.blockSha256,
        releaseManifestFile: 'proofs/v25_quant/v500_website_hygiene_and_boss_creation/RELEASE_MANIFEST_V500.json',
        releaseManifestSha256: sha256File(releaseManifestPath),
        sha256SumsFile: 'proofs/v25_quant/v500_website_hygiene_and_boss_creation/SHA256SUMS_V500.txt',
        sha256SumsSha256: sha256File(sha256SumsPath),
        summary: b34.summary,
        credit: 'A PROVADIA Production.',
      }) + '\n'
    );
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prv-v500-drive-'));
  const vaultUploads = [];
  const syncDeskUploads = [];
  try {
    const vaultItems = listFolderItems(DEDICATED_VAULT_FOLDER_ID);
    const vaultByName = new Map(vaultItems.map((f) => [f.name, f.id]));
    for (const fp of [
      masterProofPath,
      sha256SumsPath,
      releaseManifestPath,
      ledgerPath,
      repoHashChainCopy,
      shot1,
      shot2,
      shot3,
      shot4,
      shot5,
      shot6,
      shot7,
      shot8,
    ]) {
      vaultUploads.push(
        uploadOrUpdateAndVerifyReadback({
          localPath: fp,
          parentFolderId: DEDICATED_VAULT_FOLDER_ID,
          existingFileId: vaultByName.get(path.basename(fp)) || null,
          tmpDir,
        })
      );
    }

    const syncItems = listFolderItems(SYNC_DESK_PARENT_FOLDER_ID);
    const syncByName = new Map(syncItems.map((f) => [f.name, f.id]));
    for (const fp of [masterProofPath, sha256SumsPath, releaseManifestPath, shot1, shot2, shot3, shot5]) {
      syncDeskUploads.push(
        uploadOrUpdateAndVerifyReadback({
          localPath: fp,
          parentFolderId: SYNC_DESK_PARENT_FOLDER_ID,
          existingFileId: syncByName.get(path.basename(fp)) || null,
          tmpDir,
        })
      );
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  console.log(
    JSON.stringify(
      {
        ok: true,
        version: '5.0.0',
        blockIndex: b34.blockIndex,
        blockSha256: b34.blockSha256,
        vaultUploads: vaultUploads.length,
        syncDeskUploads: syncDeskUploads.length,
        allReadbacksExactMatch:
          vaultUploads.every((u) => u.exactMatch) && syncDeskUploads.every((u) => u.exactMatch),
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error('V500 SEAL FAILED:', err);
  process.exit(1);
});
