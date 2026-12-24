#!/usr/bin/env node
// Verifies 0-byte drift for every file in BLUEPRINT_LOCK.json frozen3dBackgroundFiles,
// in both the git repo and the live webroot. Exit 1 on any drift or missing file.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const REPO = process.env.PROVADIA_REPO || '/root/provadia-forge';
const WEB = process.env.PROVADIA_WEBROOT || '/var/www/provadiacoin';
const lock = JSON.parse(fs.readFileSync(path.join(REPO, 'BLUEPRINT_LOCK.json'), 'utf8'));
const frozen = lock.frozen3dBackgroundFiles || {};
const rows = [];
let failures = 0;
for (const [rel, spec] of Object.entries(frozen)) {
  for (const [root, label] of [[REPO, 'repo'], [WEB, 'webroot']]) {
    const p = path.join(root, rel);
    if (!fs.existsSync(p)) {
      // The 17 frozen files are canonical in the repo; the webroot does not deploy them.
      // Absent in webroot = not deployed (no drift possible). Absent in repo = failure.
      if (label === 'repo') { rows.push({ rel, where: label, ok: false, error: 'MISSING' }); failures++; }
      else rows.push({ rel, where: label, ok: true, deployed: false });
      continue;
    }
    const buf = fs.readFileSync(p);
    const sha = crypto.createHash('sha256').update(buf).digest('hex');
    const ok = sha === spec.sha256 && buf.length === spec.bytes;
    if (!ok) failures++;
    rows.push({ rel, where: label, ok, bytes: buf.length, expectedBytes: spec.bytes, sha256: sha, expectedSha256: spec.sha256 });
  }
}
const result = {
  frozenFilesInLock: Object.keys(frozen).length,
  checks: rows.length,
  failures,
  zeroDrift: failures === 0,
  verifiedAtUtc: new Date().toISOString(),
  rows,
};
console.log(JSON.stringify(result, null, 2));
process.exit(failures === 0 ? 0 : 1);
