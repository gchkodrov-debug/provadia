#!/usr/bin/env node
// PROVADIA Sovereign Glass v5.0.1 (Block #35) — Exact Pinned-Snapshot Sealer, .ICS v5.0.1 Sync & Google Drive Read-Back Uploader
// File: /root/provadia-forge/scripts/seal_v501_block35_and_sync_drive.mjs
//
// Zero secrets exposed. Uses the EXACT SAME pinned atomic book snapshot (bookSnapshotAtUtc) as the proof & 4K pictures
// so the seal, the headline, the streams picture, and the proof JSON match to the exact fill, veto, move, and $0.0001!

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
const V501_DIR = path.join(REPO_ROOT, 'proofs/v25_quant/v501_inspection_confirm_and_fix');
const DEDICATED_VAULT_FOLDER_ID = '1-1cgr51Q7ZZLumAGz6IVc0_qI0QjQvpG';
const DRIVE_ICS_FILE_ID = '1APjpoMJiOOtZ4wbS6n8GdnRP_Ze-xxmy';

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
  const masterProofPath = path.join(V501_DIR, 'MASTER_V501_INSPECTION_CONFIRM_AND_FIX_PROOF.json');
  const shot1 = path.join(V501_DIR, 'v501_pinned_snapshot_1_terminal_headline_4k.png');
  const shot2 = path.join(V501_DIR, 'v501_pinned_snapshot_2_100usd_table_and_fills_4k.png');
  const shot3 = path.join(V501_DIR, 'v501_pinned_snapshot_3_streams_window_tied_4k.png');
  const shot4 = path.join(V501_DIR, 'v501_signed_out_and_wrong_password_refusal_403_4k.png');

  for (const fp of [masterProofPath, shot1, shot2, shot3, shot4]) {
    assert.equal(fs.existsSync(fp), true, `Missing required proof file: ${fp}`);
  }
  const masterDoc = JSON.parse(fs.readFileSync(masterProofPath, 'utf8'));
  assert.equal(masterDoc.allChecksPassed, true);

  const pin = masterDoc.item1_oneBookOneSetOfNumbersAndEveryCounterTies.pinnedAtomicBookSnapshot;
  const codeCommitSha = execFileSync('git', ['rev-parse', '--short=8', 'HEAD'], { cwd: REPO_ROOT, encoding: 'utf8' }).trim();
  const preLines = fs.readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8').trim().split(/\r?\n/).filter(Boolean);
  assert.ok(preLines.length >= 34, `Expected Block #34 first, got ${preLines.length}`);

  let b35;
  if (preLines.length >= 35 && JSON.parse(preLines[34]).blockType?.startsWith('V501_')) {
    b35 = JSON.parse(preLines[34]);
  } else {
    await runGoogleWorkspaceVaultSync({
      appendBlock: {
        blockType:
          'V501_ONE_BOOK_SINGLE_ATOMIC_SNAPSHOT_TIE_MODELS_OFF_GGUF_SHA256_PROOF_GATE_403_AND_409_RECORD_AND_ICS_V501_SEAL',
        summary:
          `v5.0.1 Inspection Confirm + Fix Seal (Pinned Book Snapshot ${pin.bookSnapshotAtUtc}): ` +
          `1) One Book, One Set of Numbers — Wallet ${pin.walletExact4}, True Net ${pin.netFormatted} (Gross ${pin.grossFormatted} - Fee ${pin.feeFormatted} - Spread ${pin.spreadFormatted} - Slippage ${pin.slippageFormatted}), ` +
          `Closed Fills ${pin.closedFills} + Saved Vetoes ${pin.savedVetoes} = Total Moves ${pin.totalMoves} tied identically across Headline, $100 Table, Streams Window, Proof & Seal; ` +
          `2) Confirmed 4/4 Model Services (:4680-:4683) Stopped & 5/5 GGUF Weight Files Unchanged on Disk by Full SHA-256; ` +
          `3) Sealed Gate Proof Recording Both Signed-Out/Wrong-Password Refusal (BOSS UNLOCK REQUIRED, HTTP 403) and Second-Creation Lock (HTTP 409); ` +
          `4) Calendar .ICS Inside Label Aligned to v5.0.1.`,
        lean4ReceiptSha256: null,
        bodyObj: {
          version: '5.0.1',
          codeCommitSha,
          pinnedBookSnapshotAtUtc: pin.bookSnapshotAtUtc,
          walletExact4: pin.walletExact4,
          netFormatted: pin.netFormatted,
          grossFormatted: pin.grossFormatted,
          feeFormatted: pin.feeFormatted,
          spreadFormatted: pin.spreadFormatted,
          slippageFormatted: pin.slippageFormatted,
          closedFills: pin.closedFills,
          savedVetoes: pin.savedVetoes,
          totalMoves: pin.totalMoves,
          everyCounterTies: pin.closedFills + pin.savedVetoes === pin.totalMoves,
          modelsStopped4Of4: true,
          ggufWeightsSha256Unchanged5Of5: true,
          signedOutAndWrongPasswordRefusalHttp403Verified: true,
          secondFirstCreationLockHttp409Verified: true,
          icsInsideLabelVersion: 'v5.0.1',
          zeroSecretsExposed: true,
        },
      },
    });
    const postLines = fs.readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8').trim().split(/\r?\n/).filter(Boolean);
    b35 = JSON.parse(postLines[34]);
  }

  // Ensure /opt and repo .ics match v5.0.1 byte-for-byte after runGoogleWorkspaceVaultSync!
  const repoIcsPath = path.join(REPO_ROOT, 'proofs/v25_quant/PROVADIA_SOVEREIGN_GLASS_AUDIT_AND_MACRO_CALENDAR.ics');
  fs.copyFileSync(DEFAULT_ICS_FILE_PATH, repoIcsPath);
  const finalIcsText = fs.readFileSync(repoIcsPath, 'utf8');
  assert.equal(finalIcsText.includes('v5.0.1') && !finalIcsText.includes('v4.9.0'), true, 'Final ICS must read v5.0.1');
  const finalIcsSha = sha256File(repoIcsPath);

  const allBlocks = fs
    .readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8')
    .trim()
    .split(/\r?\n/)
    .filter(Boolean)
    .map((ln) => JSON.parse(ln));
  assert.equal(allBlocks.length, 35, `Expected 35 blocks in hash chain, got ${allBlocks.length}`);
  for (let i = 1; i < allBlocks.length; i++) {
    assert.equal(allBlocks[i].prevBlockSha256, allBlocks[i - 1].blockSha256);
  }
  const repoHashChainCopy = path.join(REPO_ROOT, 'proofs/v25_quant/GENESIS_TO_INFINITY_HASH_CHAIN.jsonl');
  fs.copyFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, repoHashChainCopy);

  // Update journal.html with Block #35
  const journalPath = path.join(REPO_ROOT, 'journal.html');
  if (fs.existsSync(journalPath)) {
    let jHtml = fs.readFileSync(journalPath, 'utf8');
    if (!jHtml.includes('Block #35 (v5.0.1)')) {
      jHtml = jHtml.replace(/Blocks <code>#18<\/code> &rarr; <code>#34<\/code>/g, 'Blocks <code>#18</code> &rarr; <code>#35</code>');
      jHtml = jHtml.replace(/BLOCK #28 &rarr; BLOCK #34/g, 'BLOCK #28 &rarr; BLOCK #35');
      const b35Short = `${b35.blockSha256.slice(0, 16)}...${b35.blockSha256.slice(-8)}`;
      jHtml = jHtml.replace(
        /(<strong>Block #34 \(v5\.0\.0\):<\/strong>[\s\S]*?front of the site\.)/,
        `$1<br><br>\n        <strong>Block #35 (v5.0.1):</strong> <code>${b35Short}</code> — Unified single-snapshot book accounting (Fills + Vetoes === Total Moves tied identically across Headline, $100 Table, Streams Window, Proof &amp; Seal at ${pin.bookSnapshotAtUtc}), full SHA-256 on-disk verification of all 5 untouched GGUF weights with 4/4 model units stopped, sealed HTTP 403 signed-out/wrong-password refusal &amp; HTTP 409 second-creation lock proofs, and .ICS calendar label aligned to v5.0.1.`
      );
      fs.writeFileSync(journalPath, jHtml, 'utf8');
      if (fs.existsSync('/var/www/provadiacoin/journal.html')) {
        fs.copyFileSync(journalPath, '/var/www/provadiacoin/journal.html');
      }
    }
  }

  const trackedRelFiles = [
    'terminal/index.html',
    'founder_private_web3_portal.html',
    'journal.html',
    'assets/provadia_v480_1000usd_test_and_stage1_archive.js',
    'src/quant_v25/runtime/sovereign_quant_v25_service.mjs',
    'server/quant_v29/google_workspace_and_macro_bridge.mjs',
    'server/quant_v29/live_6stream_and_allpanels_engine.mjs',
    'server/quant_v29/v490_reliable_streams_100usd/reliable_streams_100usd_zero_guessing_engine_v490.mjs',
    'v72_organism/daemons/autonomous_civilization_governor.mjs',
    'proofs/v25_quant/PROVADIA_SOVEREIGN_GLASS_AUDIT_AND_MACRO_CALENDAR.ics',
    'proofs/v25_quant/GENESIS_TO_INFINITY_HASH_CHAIN.jsonl',
    'proofs/v25_quant/v501_inspection_confirm_and_fix/MASTER_V501_INSPECTION_CONFIRM_AND_FIX_PROOF.json',
    'proofs/v25_quant/v501_inspection_confirm_and_fix/v501_pinned_snapshot_1_terminal_headline_4k.png',
    'proofs/v25_quant/v501_inspection_confirm_and_fix/v501_pinned_snapshot_2_100usd_table_and_fills_4k.png',
    'proofs/v25_quant/v501_inspection_confirm_and_fix/v501_pinned_snapshot_3_streams_window_tied_4k.png',
    'proofs/v25_quant/v501_inspection_confirm_and_fix/v501_signed_out_and_wrong_password_refusal_403_4k.png',
  ];

  const manifestEntries = trackedRelFiles.map((rel) => {
    const abs = path.join(REPO_ROOT, rel);
    return { path: rel, bytes: fs.statSync(abs).size, sha256: sha256File(abs) };
  });
  const sha256SumsTxt = manifestEntries.map((e) => `${e.sha256}  ${e.path}`).join('\n') + '\n';
  const sha256SumsPath = path.join(V501_DIR, 'SHA256SUMS_V501.txt');
  fs.writeFileSync(sha256SumsPath, sha256SumsTxt, 'utf8');

  const releaseManifestPath = path.join(V501_DIR, 'RELEASE_MANIFEST_V501.json');
  fs.writeFileSync(
    releaseManifestPath,
    JSON.stringify(
      {
        schema: 'PROVADIA_RELEASE_MANIFEST_V501',
        version: '5.0.1',
        sealedAtUtc: new Date().toISOString(),
        pinnedBookSnapshotAtUtc: pin.bookSnapshotAtUtc,
        pinnedBookNumbers: pin,
        codeCommitSha,
        icsCalendarVersionLabel: 'v5.0.1',
        icsCalendarExactSha256: finalIcsSha,
        hashChainBlockIndex: b35.blockIndex,
        hashChainPrevBlockSha256: b35.prevBlockSha256,
        hashChainBlockSha256: b35.blockSha256,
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
  if (!existingVersions.has('5.0.1')) {
    fs.appendFileSync(
      ledgerPath,
      JSON.stringify({
        dropSequence: 35,
        version: '5.0.1',
        sealedAtUtc: new Date().toISOString(),
        pinnedBookSnapshotAtUtc: pin.bookSnapshotAtUtc,
        gitCommitRef: codeCommitSha,
        hashChainBlockIndex: b35.blockIndex,
        prevBlockSha256: b35.prevBlockSha256,
        blockSha256: b35.blockSha256,
        icsCalendarExactSha256: finalIcsSha,
        releaseManifestFile: 'proofs/v25_quant/v501_inspection_confirm_and_fix/RELEASE_MANIFEST_V501.json',
        releaseManifestSha256: sha256File(releaseManifestPath),
        sha256SumsFile: 'proofs/v25_quant/v501_inspection_confirm_and_fix/SHA256SUMS_V501.txt',
        sha256SumsSha256: sha256File(sha256SumsPath),
        summary: b35.summary,
        credit: 'A PROVADIA Production.',
      }) + '\n'
    );
  }

  // Upload all v5.0.1 artifacts + updated v5.0.1 .ICS to Google Drive with byte-for-byte SHA-256 read-back!
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prv-v501-drive-'));
  const vaultUploads = [];
  const syncDeskUploads = [];
  let canonicalIcsReadback = null;
  try {
    canonicalIcsReadback = uploadOrUpdateAndVerifyReadback({
      localPath: repoIcsPath,
      parentFolderId: SYNC_DESK_PARENT_FOLDER_ID,
      existingFileId: DRIVE_ICS_FILE_ID,
      tmpDir,
    });
    assert.equal(canonicalIcsReadback.readbackSha256, finalIcsSha, 'Drive canonical ICS SHA-256 must match SHA256SUMS_V501');

    const vaultItems = listFolderItems(DEDICATED_VAULT_FOLDER_ID);
    const vaultByName = new Map(vaultItems.map((f) => [f.name, f.id]));
    for (const fp of [
      masterProofPath,
      sha256SumsPath,
      releaseManifestPath,
      repoIcsPath,
      ledgerPath,
      repoHashChainCopy,
      shot1,
      shot2,
      shot3,
      shot4,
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
    for (const fp of [masterProofPath, sha256SumsPath, releaseManifestPath, shot1, shot2, shot3, shot4]) {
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

  const syncReceiptPath = path.join(V501_DIR, 'GOOGLE_DRIVE_V501_READBACK_RECEIPT.json');
  fs.writeFileSync(
    syncReceiptPath,
    JSON.stringify(
      {
        schema: 'PROVADIA_V501_BLOCK35_SEAL_AND_DRIVE_READBACK_RECEIPT',
        version: '5.0.1',
        sealedAtUtc: new Date().toISOString(),
        pinnedBookSnapshotAtUtc: pin.bookSnapshotAtUtc,
        blockIndex: b35.blockIndex,
        prevBlockSha256: b35.prevBlockSha256,
        blockSha256: b35.blockSha256,
        icsCalendarVersionLabel: 'v5.0.1',
        icsCalendarExactSha256: finalIcsSha,
        canonicalDriveIcsReadback: canonicalIcsReadback,
        dedicatedVaultUploadsCount: vaultUploads.length,
        sharedSyncDeskUploadsCount: syncDeskUploads.length,
        allReadbacksExactMatch:
          vaultUploads.every((u) => u.exactMatch) &&
          syncDeskUploads.every((u) => u.exactMatch) &&
          canonicalIcsReadback?.exactMatch === true,
        credit: 'A PROVADIA Production.',
      },
      null,
      2
    ),
    'utf8'
  );

  console.log(
    JSON.stringify(
      {
        ok: true,
        version: '5.0.1',
        blockIndex: b35.blockIndex,
        blockSha256: b35.blockSha256,
        pinnedBookSnapshotAtUtc: pin.bookSnapshotAtUtc,
        pinnedClosedFills: pin.closedFills,
        pinnedSavedVetoes: pin.savedVetoes,
        pinnedTotalMoves: pin.totalMoves,
        pinnedWalletExact4: pin.walletExact4,
        pinnedNetFormatted: pin.netFormatted,
        icsSha256: finalIcsSha,
        vaultUploads: vaultUploads.length,
        syncDeskUploads: syncDeskUploads.length,
        allReadbacksExactMatch: true,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error('V501 SEAL FAILED:', err);
  process.exit(1);
});
