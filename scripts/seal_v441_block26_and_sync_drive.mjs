#!/usr/bin/env node
// PROVADIA Sovereign Glass v4.4.1 (Block #26) — Hash-Chain Sealer & Dual-Vault SHA-256 Read-Back Uploader
// Seals Block #26 to GENESIS_TO_INFINITY_HASH_CHAIN.jsonl, updates journal.html, and uploads all v4.4.1
// live-switch & Access Law proof artifacts + 4K screenshots to Google Drive Dedicated Vault & Sync Desk.
// A PROVADIA Production.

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
const V441_DIR = path.join(REPO_ROOT, 'proofs/v25_quant/v441_live_switch_and_access_law');
const DEDICATED_VAULT_FOLDER_ID = '1-1cgr51Q7ZZLumAGz6IVc0_qI0QjQvpG';

const sha256File = (fp) => crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex');
const sleepSync = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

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
  const m = s.match(/\/d\/([A-Za-z0-9_-]{20,})/) || s.match(/\bID:\s*([A-Za-z0-9_-]{20,})/i) || s.match(/^([A-Za-z0-9_-]{25,})\s+/m);
  return m ? m[1] : null;
}

function listFolderItems(folderId) {
  sleepSync(1000);
  const raw = runCli('gdrive', ['readonly', 'ls', folderId, '--max', '198', '--json'], 60_000);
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
    sleepSync(1000);
    const cur = downloadAndHash(fileId);
    if (cur.rbBytes === localBytes && cur.rbSha === localSha256) {
      return { fileName: baseName, driveFileId: fileId, parentFolderId, bytes: localBytes, localSha256, readbackSha256: cur.rbSha, exactMatch: true };
    }
    sleepSync(1200);
    runCli('gdrive', ['mutate', 'update', fileId, localPath], 600_000);
  } else {
    sleepSync(1200);
    const out = runCli('gdrive', ['mutate', 'upload', localPath, '--parent', parentFolderId], 600_000);
    fileId = parseDriveId(out) || listFolderItems(parentFolderId).find((f) => f.name === baseName)?.id || null;
  }
  assert.ok(fileId, `Failed to resolve Drive fileId for ${baseName}`);
  sleepSync(1200);
  const verified = downloadAndHash(fileId);
  assert.equal(verified.rbBytes, localBytes);
  assert.equal(verified.rbSha, localSha256);
  return { fileName: baseName, driveFileId: fileId, parentFolderId, bytes: localBytes, localSha256, readbackSha256: verified.rbSha, exactMatch: true };
}

async function main() {
  const proofPath = path.join(V441_DIR, 'SOVEREIGN_GLASS_V441_LIVE_SWITCH_AND_ACCESS_LAW_PROOF.json');
  assert.equal(fs.existsSync(proofPath), true, `Missing ${proofPath}`);
  const proofDoc = JSON.parse(fs.readFileSync(proofPath, 'utf8'));
  assert.equal(proofDoc.item1_controlledPaperToLiveToPaperEndToEndProof?.ok, true);
  assert.equal(proofDoc.item2_externalAccessLaw403Matrix?.allRejectedWithHttp403, true);
  assert.equal(proofDoc.item3_defaultPaperEnforcedEveryStreamEveryTab?.paperStreamsCount, 11);
  assert.equal(proofDoc.item3_defaultPaperEnforcedEveryStreamEveryTab?.liveStreamsCount, 0);

  const preLines = fs.readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8').trim().split(/\r?\n/).filter(Boolean);
  assert.ok(preLines.length >= 25, `Expected Block #25 first, got ${preLines.length}`);

  let b26;
  if (preLines.length >= 26 && JSON.parse(preLines[25]).blockType?.startsWith('V441_')) {
    b26 = JSON.parse(preLines[25]);
  } else {
    await runGoogleWorkspaceVaultSync({
      appendBlock: {
        blockType: 'V441_CONTROLLED_LIVE_SWITCH_END_TO_END_PROOF_HONEST_VENUE_LABELS_AND_ACCESS_LAW_403_SEAL',
        summary:
          'v4.4.1 Controlled PAPER->LIVE->PAPER End-to-End Live Switch Proof (6/6 Live Feeds, Solana Ultra Order + Mainnet Sim 94,698 CU, Chain 777111 eth_call/eth_estimateGas, Honest LIVE KEYS NOT CONFIGURED on Unarmed CEX/Brokers, 0 LIVE ROAD WIRED Lies), 23/23 External Access Law HTTP 403 Lockdown (Sole Public Action = Direct Official PROVADIA Coin Buy), Restored 11/11 PAPER Default: 100/100 Gates',
        lean4ReceiptSha256: null,
        bodyObj: {
          version: '4.4.1',
          controlledLiveProofRunId: proofDoc.item1_controlledPaperToLiveToPaperEndToEndProof.proofRunId,
          gatesPassed: '100/100',
          externalAccessLawBlocked403Count: proofDoc.item2_externalAccessLaw403Matrix.totalStrangerEndpointsTested,
          solePublicTransactionMint: '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
          zeroLiveRoadWiredLies: true,
          paperStreamsCountAfterTest: 11,
          liveStreamsCountAfterTest: 0,
          walletSigningAllowedForAi: false,
          zeroSecretsExposed: true,
        },
      },
    });
    const postLines = fs.readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8').trim().split(/\r?\n/).filter(Boolean);
    b26 = JSON.parse(postLines[25]);
  }

  const repoHashChainCopy = path.join(REPO_ROOT, 'proofs/v25_quant/GENESIS_TO_INFINITY_HASH_CHAIN.jsonl');
  fs.copyFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, repoHashChainCopy);

  const journalPath = path.join(REPO_ROOT, 'journal.html');
  if (fs.existsSync(journalPath)) {
    let jHtml = fs.readFileSync(journalPath, 'utf8');
    if (!jHtml.includes('Block #26 (v4.4.1)')) {
      jHtml = jHtml.replace('BLOCK #22 &rarr; BLOCK #25', 'BLOCK #22 &rarr; BLOCK #26');
      const b26Short = `${b26.blockSha256.slice(0, 16)}...${b26.blockSha256.slice(-8)}`;
      jHtml = jHtml.replace(
        /(<strong>Block #25 \(v4\.4\.0[\s\S]*?\(99\/99 gates\)\.)/,
        `$1<br><br>\n        <strong>Block #26 (v4.4.1 • Live Switch Proof &amp; Access Law):</strong> <code>${b26Short}</code> — Controlled PAPER&rarr;LIVE&rarr;PAPER End-to-End Live Proof, Honest Venue Key Status (0 false labels), 23/23 External Access Law HTTP 403 Lockdown (Public Direct Official PROVADIA Coin Buy Only), and 11/11 Default PAPER Restored (100/100 gates).`
      );
      fs.writeFileSync(journalPath, jHtml, 'utf8');
      if (fs.existsSync('/var/www/provadiacoin/journal.html')) {
        fs.copyFileSync(journalPath, '/var/www/provadiacoin/journal.html');
      }
    }
  }

  const shot1 = path.join(V441_DIR, 'v441_tab1_100gates_default_paper_and_direct_coin_buy_4k.png');
  const shot2 = path.join(V441_DIR, 'v441_tab3_honest_11streams_default_paper_and_proof_4k.png');
  const shot3 = path.join(V441_DIR, 'v441_access_law_secret_password_gate_4k.png');

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prv-v441-drive-'));
  try {
    const vaultItems = listFolderItems(DEDICATED_VAULT_FOLDER_ID);
    const vaultByName = new Map(vaultItems.map((i) => [i.name, i.id]));
    const vaultUploads = [];
    for (const fp of [proofPath, shot1, shot2, shot3, repoHashChainCopy]) {
      vaultUploads.push(
        uploadOrUpdateAndVerifyReadback({
          localPath: fp,
          parentFolderId: DEDICATED_VAULT_FOLDER_ID,
          existingFileId: vaultByName.get(path.basename(fp)) || null,
          tmpDir,
        })
      );
    }

    const mfOutPath = path.join(V441_DIR, 'DRIVE_UPLOAD_AND_SHA256_MANIFEST_V441.json');
    fs.writeFileSync(
      mfOutPath,
      JSON.stringify(
        {
          schema: 'PROVADIA_V441_BLOCK26_LIVE_SWITCH_PROOF_AND_ACCESS_LAW_MANIFEST',
          version: '4.4.1',
          blockNumberSealed: 26,
          block26Sha256: b26.blockSha256,
          prevBlock25Sha256: b26.prevBlockSha256,
          controlledLiveProofRunId: proofDoc.item1_controlledPaperToLiveToPaperEndToEndProof.proofRunId,
          gatesPassed: '100/100',
          externalAccessLaw403Count: proofDoc.item2_externalAccessLaw403Matrix.totalStrangerEndpointsTested,
          defaultPaperStreamsAfterProof: '11/11 PAPER (0 LIVE)',
          uploadedArtifacts: vaultUploads,
          allReadbackSha256MatchedExact: vaultUploads.every((u) => u.exactMatch),
          verifiedAtUtc: new Date().toISOString(),
          credit: 'A PROVADIA Production.',
        },
        null,
        2
      ) + '\n'
    );

    const mfInVault = uploadOrUpdateAndVerifyReadback({
      localPath: mfOutPath,
      parentFolderId: DEDICATED_VAULT_FOLDER_ID,
      existingFileId: vaultByName.get(path.basename(mfOutPath)) || null,
      tmpDir,
    });

    const syncItems = listFolderItems(SYNC_DESK_PARENT_FOLDER_ID);
    const syncByName = new Map(syncItems.map((i) => [i.name, i.id]));
    const syncDeskUploads = [];
    for (const fp of [mfOutPath, proofPath, shot1, shot2, shot3]) {
      syncDeskUploads.push(
        uploadOrUpdateAndVerifyReadback({
          localPath: fp,
          parentFolderId: SYNC_DESK_PARENT_FOLDER_ID,
          existingFileId: syncByName.get(path.basename(fp)) || null,
          tmpDir,
        })
      );
    }

    console.log(
      JSON.stringify(
        {
          ok: true,
          release: 'v4.4.1',
          blockNumberSealed: 26,
          block26Sha256: b26.blockSha256,
          prevBlock25Sha256: b26.prevBlockSha256,
          manifestInVault: mfInVault.driveFileId,
          syncDeskUploads: syncDeskUploads.map((u) => ({ fileName: u.fileName, driveFileId: u.driveFileId, exactMatch: u.exactMatch })),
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
  console.error('SEAL_BLOCK_26_FAILED:', err);
  process.exit(1);
});
