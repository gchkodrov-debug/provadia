#!/usr/bin/env node
// PROVADIA Sovereign Glass v2.9-ULTIMATE — Step 8: Google Drive Sync + Download Read-Back SHA-256 Verifier
// File: /root/provadia-forge/scripts/sync_v29_drive_and_verify_sha256.mjs
// Uploads all 11 mandatory v2.9.0 proofs, 3x 4K tab screenshots, calibration/audit reports,
// and the $0.00-staged 3-Model 96GB RunPod Bundle to PROVADIA Shared Engineering Sync Desk
// (1kDCVhI1_Ar4Lxsk0IHLHlxKHVtGigKua) with byte-exact download read-back SHA-256 verification.
// Zero secrets printed or uploaded. A PROVADIA Production.

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const SYNC_DESK_FOLDER_ID = '1kDCVhI1_Ar4Lxsk0IHLHlxKHVtGigKua';
const ROOT = '/root/provadia-forge';
const MANIFEST_OUT = path.join(ROOT, 'proofs/v25_quant/DRIVE_UPLOAD_AND_SHA256_MANIFEST_V29.json');

const ARTIFACTS_TO_SYNC = [
  {
    filename: 'SOVEREIGN_GLASS_V29_MASTER_LIVE_42_OF_42_PROOF.json',
    localPath: path.join(ROOT, 'proofs/v25_quant/SOVEREIGN_GLASS_V29_MASTER_LIVE_42_OF_42_PROOF.json'),
  },
  {
    filename: 'GATE_0C_V29_3MODEL_BLIND_50_SCENARIO_AND_SUB5S_PROOF.json',
    localPath: path.join(ROOT, 'proofs/v25_quant/GATE_0C_V29_3MODEL_BLIND_50_SCENARIO_AND_SUB5S_PROOF.json'),
  },
  {
    filename: 'DAILY_CHRONICLE_DAY1_AND_R1_MISTAKE_MEMORY_PROOF_V29.json',
    localPath: path.join(ROOT, 'proofs/v25_quant/DAILY_CHRONICLE_DAY1_AND_R1_MISTAKE_MEMORY_PROOF_V29.json'),
  },
  {
    filename: 'spectator_glass_v29_tab1_terminal_4k.png',
    localPath: path.join(ROOT, 'proofs/v25_quant/spectator_glass_v29_tab1_terminal_4k.png'),
  },
  {
    filename: 'spectator_glass_v29_tab2_daily_chronicle_r1_4k.png',
    localPath: path.join(ROOT, 'proofs/v25_quant/spectator_glass_v29_tab2_daily_chronicle_r1_4k.png'),
  },
  {
    filename: 'spectator_glass_v29_tab3_about_protocol_4k.png',
    localPath: path.join(ROOT, 'proofs/v25_quant/spectator_glass_v29_tab3_about_protocol_4k.png'),
  },
  {
    filename: 'GITHUB_QUANT_AUDIT_REPORT_V29.md',
    localPath: path.join(ROOT, 'GITHUB_QUANT_AUDIT_REPORT_V29.md'),
  },
  {
    filename: 'SOVEREIGN_GLASS_V29_DETERMINISTIC_CALIBRATION_PROOF.json',
    localPath: path.join(ROOT, 'proofs/v25_quant/SOVEREIGN_GLASS_V29_DETERMINISTIC_CALIBRATION_PROOF.json'),
  },
  {
    filename: 'PROVADIA_SOVEREIGN_GLASS_V29_ULTIMATE_3MODEL_RUNPOD_BUNDLE.tar.gz',
    localPath: '/opt/provadia/quant_v29_forge/PROVADIA_SOVEREIGN_GLASS_V29_ULTIMATE_3MODEL_RUNPOD_BUNDLE.tar.gz',
  },
  {
    filename: 'RUNPOD_3MODEL_LAUNCH_CHECKLIST_3_CLICKS.md',
    localPath: path.join(ROOT, 'RUNPOD_3MODEL_LAUNCH_CHECKLIST_3_CLICKS.md'),
  },
  {
    filename: 'founder_quant_corpus.duckdb',
    localPath: '/opt/provadia/quant_v25/founder_quant_corpus.duckdb',
  },
];

function sha256FileStreamSync(filePath) {
  const hash = crypto.createHash('sha256');
  const fd = fs.openSync(filePath, 'r');
  const buf = Buffer.alloc(4 * 1024 * 1024);
  try {
    let bytesRead = 0;
    while ((bytesRead = fs.readSync(fd, buf, 0, buf.length, null)) > 0) {
      hash.update(buf.subarray(0, bytesRead));
    }
  } finally {
    fs.closeSync(fd);
  }
  return hash.digest('hex');
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function gdriveExecWithRetry(args, maxAttempts = 12) {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const out = execFileSync('gdrive', args, {
        cwd: ROOT,
        encoding: 'utf8',
        maxBuffer: 64 * 1024 * 1024,
      }).trim();
      await sleep(2400);
      return out;
    } catch (err) {
      const stderr = String(err?.stderr || err?.message || '');
      const isRateLimit =
        stderr.includes('RATE_LIMIT_EXCEEDED') ||
        stderr.includes('rateLimitExceeded') ||
        stderr.includes('Quota exceeded') ||
        stderr.includes('userRateLimitExceeded') ||
        stderr.includes('503') ||
        stderr.includes('500');
      if (isRateLimit && attempt < maxAttempts) {
        const waitMs = Math.min(65_000, 8_000 * attempt);
        console.log(`  [gdrive quota backoff] attempt ${attempt}/${maxAttempts} waiting ${waitMs}ms...`);
        await sleep(waitMs);
        continue;
      }
      throw err;
    }
  }
  throw new Error(`Exhausted retries for gdrive ${args.join(' ')}`);
}

async function findExistingFileIdInFolder(filename) {
  const out = await gdriveExecWithRetry([
    'readonly',
    'search',
    '--parent-id',
    SYNC_DESK_FOLDER_ID,
    '--name-exact',
    filename,
    '--json',
  ]);
  if (!out) return null;
  const parsed = JSON.parse(out);
  const list = Array.isArray(parsed) ? parsed : (parsed.files || parsed.items || []);
  if (list.length > 0 && list[0].id) return String(list[0].id);
  return null;
}

async function uploadOrUpdateAndVerifyReadback(localPath, filename, tmpDir) {
  if (!fs.existsSync(localPath)) {
    throw new Error(`Missing local artifact required for Drive sync: ${localPath}`);
  }
  const localBytes = fs.statSync(localPath).size;
  const localSha256 = sha256FileStreamSync(localPath);

  let fileId = await findExistingFileIdInFolder(filename);
  let action = 'UPLOADED_NEW';
  if (fileId) {
    await gdriveExecWithRetry(['mutate', 'update', fileId, localPath]);
    action = 'UPDATED_IN_PLACE';
  } else {
    await gdriveExecWithRetry(['mutate', 'upload', localPath, '--parent', SYNC_DESK_FOLDER_ID]);
    fileId = await findExistingFileIdInFolder(filename);
  }
  if (!fileId) {
    throw new Error(`Failed to resolve uploaded Google Drive File ID for ${filename}`);
  }

  const readbackPath = path.join(tmpDir, `${filename}.readback`);
  if (fs.existsSync(readbackPath)) fs.unlinkSync(readbackPath);
  await gdriveExecWithRetry(['readonly', 'download', fileId, '--out', readbackPath]);

  const readbackBytes = fs.statSync(readbackPath).size;
  const readbackSha256 = sha256FileStreamSync(readbackPath);
  fs.unlinkSync(readbackPath);

  assert.equal(readbackBytes, localBytes, `Drive read-back byte mismatch for ${filename}`);
  assert.equal(readbackSha256, localSha256, `Drive read-back SHA-256 mismatch for ${filename}`);

  return {
    filename,
    driveFileId: fileId,
    driveFolderId: SYNC_DESK_FOLDER_ID,
    syncAction: action,
    bytes: localBytes,
    localSha256,
    readbackSha256,
    sha256Match: readbackSha256 === localSha256,
    verifiedAtUtc: new Date().toISOString(),
  };
}

async function main() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prv_v29_drive_verify_'));
  try {
    const records = [];
    for (const item of ARTIFACTS_TO_SYNC) {
      console.log(`[Drive Sync v2.9] Uploading & read-back verifying ${item.filename}...`);
      const rec = await uploadOrUpdateAndVerifyReadback(item.localPath, item.filename, tmpDir);
      console.log(`  -> OK id=${rec.driveFileId} bytes=${rec.bytes} sha256=${rec.localSha256.slice(0, 16)}... match=${rec.sha256Match}`);
      records.push(rec);
    }

    const manifestPayload = {
      schema: 'PROVADIA_V29_DRIVE_UPLOAD_AND_SHA256_READBACK_MANIFEST',
      version: '2.9.0',
      generatedAtUtc: new Date().toISOString(),
      credit: 'A PROVADIA Production.',
      targetFolderName: 'PROVADIA Shared Engineering Sync Desk',
      targetFolderId: SYNC_DESK_FOLDER_ID,
      totalFilesVerified: records.length + 1,
      allReadbackSha256Matched: records.every((r) => r.sha256Match === true),
      files: records,
    };

    fs.mkdirSync(path.dirname(MANIFEST_OUT), { recursive: true });
    fs.writeFileSync(MANIFEST_OUT, JSON.stringify(manifestPayload, null, 2) + '\n');

    console.log('[Drive Sync v2.9] Uploading & read-back verifying DRIVE_UPLOAD_AND_SHA256_MANIFEST_V29.json...');
    const manifestRec = await uploadOrUpdateAndVerifyReadback(
      MANIFEST_OUT,
      'DRIVE_UPLOAD_AND_SHA256_MANIFEST_V29.json',
      tmpDir
    );
    console.log(
      JSON.stringify(
        {
          ok: true,
          manifestDriveFileId: manifestRec.driveFileId,
          manifestSha256: manifestRec.localSha256,
          manifestReadbackMatch: manifestRec.sha256Match,
          verifiedFilesCount: records.length + 1,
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
  console.error('[drive-sync-v29-failed]', err);
  process.exit(1);
});
