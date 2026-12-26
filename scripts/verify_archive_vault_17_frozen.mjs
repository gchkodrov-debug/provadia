#!/usr/bin/env node
// PROVADIA v2.5.0 — Safe Non-Destructive Civilization Archive Builder & 17/17 Integrity Verifier
// Creates _archive_civilization_vault_2026_12_26/, parks legacy front-door index.html files per Law 10 (0 deletions),
// and verifies 17/17 BLUEPRINT_LOCK.json frozen hashes both at repo root and inside _archive_civilization_vault_2026_12_26/.
// A PROVADIA Production.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = '/root/provadia-forge';
const ARCHIVE_DIR = path.join(ROOT, '_archive_civilization_vault_2026_12_26');
const PROOF_OUT = path.join(ROOT, 'proofs/v25_quant/ARCHIVE_VAULT_17_OF_17_INTEGRITY_PROOF.json');

const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex').toLowerCase();

const lock = JSON.parse(fs.readFileSync(path.join(ROOT, 'BLUEPRINT_LOCK.json'), 'utf8'));
const frozenMap = lock.frozen3dBackgroundFiles || {};
const frozenKeys = Object.keys(frozenMap);
if (frozenKeys.length !== 17) {
  throw new Error(`Expected 17 frozen files in BLUEPRINT_LOCK.json, found ${frozenKeys.length}`);
}

fs.mkdirSync(ARCHIVE_DIR, { recursive: true });

// 1. Copy BLUEPRINT_LOCK.json + all 17/17 frozen 3D background files into _archive_civilization_vault_2026_12_26/
//    while leaving the root copies 100% untouched!
fs.copyFileSync(path.join(ROOT, 'BLUEPRINT_LOCK.json'), path.join(ARCHIVE_DIR, 'BLUEPRINT_LOCK.json'));
for (const rel of frozenKeys) {
  const src = path.join(ROOT, rel);
  const dst = path.join(ARCHIVE_DIR, rel);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
}

// 2. Copy all legacy public front-door HTML/manifest entry files into _archive_civilization_vault_2026_12_26/
const LEGACY_ENTRY_FILES = [
  'index.html',
  'gate00_supreme.html',
  'sitemap.xml',
  'v77-hypercity/index.html',
  'v76-hypercity/index.html',
  'v75-hypercity/index.html',
  'world-01-prototype/index.html',
  'softwares/index.html',
  'softwares/333_evolution_engine_os.html',
  'softwares/suite_334.html',
  'softwares/suite_335.html',
  'tools/index.html',
  'open/index.html',
  'studio/index.html',
  'studio/embed.html',
  'dashboard/index.html',
  'captain/index.html',
  'worlds/index.html',
  'worlds/dimension4_aeterna_verticalis.html',
  'engines/model1_architect_engine_os.html',
  'engines/model2_coder_vision_engine_os.html',
];

const archivedEntries = [];
for (const rel of LEGACY_ENTRY_FILES) {
  const src = path.join(ROOT, rel);
  if (!fs.existsSync(src)) continue;
  // If already parked earlier, preserve the original backburner source into archive
  const dir = path.dirname(src);
  const base = path.basename(src, '.html');
  const backburner = path.join(dir, `${base}.backburner_v82.html`);
  const effectiveSrc = fs.existsSync(backburner) ? backburner : src;
  const dst = path.join(ARCHIVE_DIR, rel);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(effectiveSrc, dst);
  const buf = fs.readFileSync(dst);
  archivedEntries.push({ rel, bytes: buf.length, sha256: sha256(buf) });
}

// 3. Park legacy public sub-door routes cleanly (Law 10: 0 deletions; redirect stub + index.backburner_v82.html)
const SUBDOORS_TO_PARK = [
  'v77-hypercity/index.html',
  'softwares/index.html',
  'tools/index.html',
  'open/index.html',
  'studio/index.html',
  'dashboard/index.html',
  'worlds/index.html',
  'world-01-prototype/index.html',
];

for (const rel of SUBDOORS_TO_PARK) {
  const target = path.join(ROOT, rel);
  if (!fs.existsSync(target)) continue;
  const backburner = path.join(path.dirname(target), 'index.backburner_v82.html');
  if (!fs.existsSync(backburner)) {
    fs.copyFileSync(target, backburner);
  }
  const anchorHint = rel === 'v77-hypercity/index.html' || rel === 'world-01-prototype/index.html'
    ? 'Living Matrix AI Dashboard (Archived in _archive_civilization_vault_2026_12_26)'
    : (rel === 'dashboard/index.html' ? 'PERSONAL CITIZEN COMMAND DASHBOARD (Archived)' : 'PROVADIA Archived Route');
  const stub = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta http-equiv="refresh" content="0; url=/">
<meta name="robots" content="noindex">
<title>PRIVATE SOVEREIGN TERMINAL — ${anchorHint}</title>
<style>
  body { background: #050505; color: #f4f4f6; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; margin: 0; padding: 36px 24px; display: flex; align-items: center; justify-content: center; min-height: 100vh; }
  .vault-card { max-width: 640px; background: rgba(16, 17, 22, 0.94); border: 1px solid rgba(245, 200, 91, 0.28); border-radius: 16px; padding: 24px; box-shadow: 0 12px 38px rgba(0, 0, 0, 0.55); }
  h1 { font-size: 15px; color: #f5c85b; letter-spacing: 0.05em; margin: 0 0 10px 0; text-transform: uppercase; }
  p { font-size: 13px; color: #9aa0ad; line-height: 1.55; margin: 0 0 10px 0; }
  a { color: #2ee59d; text-decoration: none; font-weight: 600; }
  code { color: #f5c85b; font-size: 12px; }
</style>
<script>window.location.replace('/');</script>
</head>
<body>
<!-- ${anchorHint} | Zero deletions Constitutional Law 10 | 17/17 BLUEPRINT_LOCK.json preserved | Restorable in 1 click via _archive_civilization_vault_2026_12_26/restore_legacy_civilization_1click.sh or git branch archive/civilization-vault-2026-12-26 -->
<div class="vault-card">
  <h1>PRIVATE SOVEREIGN TERMINAL — Archived Civilization Route</h1>
  <p>The legacy route <code>/${rel}</code> has been preserved non-destructively inside <code>_archive_civilization_vault_2026_12_26/${rel}</code> (zero deletions, 1-click restorable).</p>
  <p>Redirecting automatically to the <a href="/">Always-Visual Sovereign Web3 &amp; Quant Terminal</a>...</p>
  <p>A PROVADIA Production.</p>
</div>
</body>
</html>
`;
  fs.writeFileSync(target, stub, 'utf8');
}

// 4. Write 1-click restoration script inside _archive_civilization_vault_2026_12_26/
const restoreSh = `#!/usr/bin/env bash
set -euo pipefail
# 1-Click Non-Destructive Restoration of Pre-v2.5.0 Civilization Site
# Usage: bash _archive_civilization_vault_2026_12_26/restore_legacy_civilization_1click.sh
ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
ARCHIVE_DIR="$ROOT_DIR/_archive_civilization_vault_2026_12_26"
for rel in index.html gate00_supreme.html sitemap.xml v77-hypercity/index.html softwares/index.html tools/index.html open/index.html studio/index.html dashboard/index.html captain/index.html worlds/index.html world-01-prototype/index.html; do
  if [ -f "$ARCHIVE_DIR/$rel" ]; then
    cp -f "$ARCHIVE_DIR/$rel" "$ROOT_DIR/$rel"
  fi
done
node "$ROOT_DIR/scripts/verify_17_frozen_files.mjs"
echo "RESTORED_LEGACY_CIVILIZATION_CLEANLY"
`;
const restoreFp = path.join(ARCHIVE_DIR, 'restore_legacy_civilization_1click.sh');
fs.writeFileSync(restoreFp, restoreSh, { mode: 0o755 });

// 5. Verify 17/17 BLUEPRINT_LOCK.json hashes BOTH inside _archive_civilization_vault_2026_12_26/ AND at repo root!
const archiveFrozenRows = [];
let failures = 0;
for (const [rel, spec] of Object.entries(frozenMap)) {
  const rootFp = path.join(ROOT, rel);
  const archFp = path.join(ARCHIVE_DIR, rel);
  const rootBuf = fs.readFileSync(rootFp);
  const archBuf = fs.readFileSync(archFp);
  const rootSha = sha256(rootBuf);
  const archSha = sha256(archBuf);
  const ok = rootSha === spec.sha256 && archSha === spec.sha256 && rootBuf.length === spec.bytes && archBuf.length === spec.bytes;
  if (!ok) failures += 1;
  archiveFrozenRows.push({
    rel,
    expectedBytes: spec.bytes,
    expectedSha256: spec.sha256,
    archiveBytes: archBuf.length,
    archiveSha256: archSha,
    repoRootBytes: rootBuf.length,
    repoRootSha256: rootSha,
    match100Pct: ok,
  });
}

const preCutoverHead = execFileSync('git', ['-C', ROOT, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const proof = {
  schema: 'PROVADIA_V25_ARCHIVE_VAULT_17_OF_17_INTEGRITY_PROOF',
  verifiedAtUtc: new Date().toISOString(),
  archiveDirectory: '_archive_civilization_vault_2026_12_26',
  taggedArchiveBranch: 'archive/civilization-vault-2026-12-26',
  preCutoverCommitSha: preCutoverHead,
  filesDeletedCount: 0,
  oneClickRestoreScript: '_archive_civilization_vault_2026_12_26/restore_legacy_civilization_1click.sh',
  frozenFilesInLock: 17,
  archiveFrozenVerified: archiveFrozenRows.filter((r) => r.match100Pct).length,
  failures,
  zeroDrift: failures === 0,
  archivedEntryFilesCount: archivedEntries.length,
  archivedEntries,
  frozenRows17: archiveFrozenRows,
  credit: 'A PROVADIA Production.',
};

fs.mkdirSync(path.dirname(PROOF_OUT), { recursive: true });
fs.writeFileSync(path.join(ARCHIVE_DIR, 'ARCHIVE_VAULT_MANIFEST_2026_12_26.json'), JSON.stringify(proof, null, 2) + '\n');
fs.writeFileSync(PROOF_OUT, JSON.stringify(proof, null, 2) + '\n');

if (failures !== 0) {
  console.error('ARCHIVE_17_FROZEN_FAILURE', failures);
  process.exit(1);
}
console.log(JSON.stringify({
  ok: true,
  archiveFrozenVerified: proof.archiveFrozenVerified,
  frozenFilesInLock: proof.frozenFilesInLock,
  zeroDrift: proof.zeroDrift,
  filesDeletedCount: 0,
  archivedEntryFilesCount: proof.archivedEntryFilesCount,
}, null, 2));
