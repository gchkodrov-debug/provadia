#!/usr/bin/env node
// PROVADIA v2.9 — Additive Google Drive Sync + Download Read-Back SHA-256 Verifier
// for 1/1 Living Coin NFT Metadata Audit + Staged JSON & Gate G43 PBKDF2 Auth Proof
// Target Folder: PROVADIA Shared Engineering Sync Desk (1kDCVhI1_Ar4Lxsk0IHLHlxKHVtGigKua)
// Zero secrets printed or uploaded. A PROVADIA Production.

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const SYNC_DESK_FOLDER_ID = '1kDCVhI1_Ar4Lxsk0IHLHlxKHVtGigKua';
const ROOT = '/root/provadia-forge';
const MANIFEST_OUT = path.join(ROOT, 'proofs/v25_quant/DRIVE_UPLOAD_NFT_AND_G43_MANIFEST_V29.json');

const ARTIFACTS = [
  {
    filename: 'LIVING_COIN_1OF1_NFT_METADATA_AUDIT_V29.json',
    localPath: path.join(ROOT, 'proofs/v25_quant/LIVING_COIN_1OF1_NFT_METADATA_AUDIT_V29.json'),
  },
  {
    filename: 'living-coin-1of1-v29-metadata.json',
    localPath: path.join(ROOT, 'nft/living-coin-1of1-v29-metadata.json'),
  },
  {
    filename: 'AUTH_G43_FAMILY_KEY_PROOF.json',
    localPath: path.join(ROOT, 'proofs/v25_quant/AUTH_G43_FAMILY_KEY_PROOF.json'),
  },
  {
    filename: 'SOVEREIGN_GLASS_V29_MASTER_LIVE_42_OF_42_PROOF.json',
    localPath: path.join(ROOT, 'proofs/v25_quant/SOVEREIGN_GLASS_V29_MASTER_LIVE_42_OF_42_PROOF.json'),
  },
  {
    filename: 'spectator_glass_v29_tab1_terminal_4k.png',
    localPath: path.join(ROOT, 'proofs/v25_quant/spectator_glass_v29_tab1_terminal_4k.png'),
  },
];

const sha256File = (fp) => crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function gdriveExec(args, maxAttempts = 10) {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const out = execFileSync('gdrive', args, {
        cwd: ROOT,
        encoding: 'utf8',
        maxBuffer: 32 * 1024 * 1024,
      }).trim();
      await sleep(2400);
      return out;
    } catch (err) {
      const stderr = String(err?.stderr || err?.message || '');
      if (
        (stderr.includes('RATE_LIMIT') || stderr.includes('rateLimit') || stderr.includes('Quota') || stderr.includes('503')) &&
        attempt < maxAttempts
      ) {
        await sleep(Math.min(60_000, 8_000 * attempt));
        continue;
      }
      throw err;
    }
  }
  throw new Error('Exhausted gdrive retries');
}

async function findFileId(filename) {
  const out = await gdriveExec([
    'readonly',
    'search',
    '--parent-id',
    SYNC_DESK_FOLDER_ID,
    '--name-exact',
    filename,
    '--json',
  ]);
  const parsed = JSON.parse(out || '[]');
  const files = Array.isArray(parsed) ? parsed : parsed.files || [];
  const exact = files.find((f) => f && f.name === filename && !f.trashed);
  return exact ? exact.id : null;
}

async function uploadAndReadBackVerify({ filename, localPath }) {
  assert.ok(fs.existsSync(localPath), `Missing local file: ${localPath}`);
  const localBytes = fs.statSync(localPath).size;
  const localSha256 = sha256File(localPath);

  let fileId = await findFileId(filename);
  let action = 'UPLOADED_NEW';
  if (fileId) {
    await gdriveExec(['files', 'update', fileId, localPath]);
    action = 'UPDATED_IN_PLACE';
  } else {
    await gdriveExec(['files', 'upload', '--parent', SYNC_DESK_FOLDER_ID, localPath]);
    fileId = await findFileId(filename);
  }
  assert.ok(fileId, `Failed to resolve Drive fileId for ${filename}`);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prv_nft_g43_rb_'));
  try {
    await gdriveExec(['readonly', 'download', fileId, '--dest', tmpDir, '--overwrite']);
    const dlPath = path.join(tmpDir, filename);
    const actualFile = fs.existsSync(dlPath)
      ? dlPath
      : path.join(tmpDir, fs.readdirSync(tmpDir)[0]);
    const readbackSha256 = sha256File(actualFile);
    assert.equal(readbackSha256, localSha256, `Read-back SHA-256 mismatch on ${filename}`);
    return {
      filename,
      driveFileId: fileId,
      driveFolderId: SYNC_DESK_FOLDER_ID,
      syncAction: action,
      bytes: localBytes,
      localSha256,
      readbackSha256,
      sha256Match: true,
      verifiedAtUtc: new Date().toISOString(),
    };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function main() {
  const results = [];
  for (const item of ARTIFACTS) {
    console.log(`[Drive Sync NFT+G43] Uploading & read-back verifying ${item.filename}...`);
    const rec = await uploadAndReadBackVerify(item);
    console.log(`  -> OK id=${rec.driveFileId} bytes=${rec.bytes} sha256=${rec.readbackSha256.slice(0, 16)}... match=true`);
    results.push(rec);
  }

  const manifest = {
    schema: 'PROVADIA_V29_NFT_AND_G43_DRIVE_READBACK_MANIFEST',
    version: '2.9.0',
    generatedAtUtc: new Date().toISOString(),
    targetFolderId: SYNC_DESK_FOLDER_ID,
    totalFilesVerified: results.length + 1,
    allReadbackSha256Matched: true,
    credit: 'A PROVADIA Production.',
    files: results,
  };
  fs.writeFileSync(MANIFEST_OUT, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  const mRec = await uploadAndReadBackVerify({
    filename: 'DRIVE_UPLOAD_NFT_AND_G43_MANIFEST_V29.json',
    localPath: MANIFEST_OUT,
  });

  console.log(
    JSON.stringify(
      {
        ok: true,
        manifestDriveFileId: mRec.driveFileId,
        manifestSha256: mRec.readbackSha256,
        verifiedCount: results.length + 1,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error('SYNC_NFT_G43_DRIVE_FAILED:', err);
  process.exit(1);
});
