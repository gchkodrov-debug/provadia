#!/usr/bin/env node
// sync_legacy_live_mirror.mjs
// Legacy services (api_v12, chain777111, gatehouse, computer, members/solnik/shim, room_v21, army-mcp, self-heal probes)
// run as non-root users that cannot traverse /root, so they cannot be symlinked into the repo.
// Instead their exact live files are mirrored byte-for-byte into server/legacy_live_mirror/<absolute path>
// and verify_git_to_live_server_parity.mjs proves live SHA-256 == mirror SHA-256 == git HEAD SHA-256.
// Usage: node scripts/sync_legacy_live_mirror.mjs [--check]
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const REPO = '/root/provadia-forge';
const MIRROR = path.join(REPO, 'server/legacy_live_mirror');
const CHECK = process.argv.includes('--check');
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');

// Ask the parity verifier for the live-loaded files outside the repo.
const tmp = '/tmp/_parity_for_legacy_mirror.json';
try { execFileSync('node', [path.join(REPO, 'scripts/verify_git_to_live_server_parity.mjs'), '--out', tmp, '--no-legacy-check'], { stdio: 'ignore' }); } catch { /* exit 1 expected while drift exists */ }
const parity = JSON.parse(fs.readFileSync(tmp, 'utf8'));
const outside = parity.liveLoadedFilesOutsideRepo.map((r) => r.file);
// Next.js nexus app (provadia-nexus.service, `next start`): mirror its source + config (never node_modules/.next/.env*).
const NEXUS = '/opt/provadia/nexus';
const nexusExtra = [];
function walkDir(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walkDir(p);
    else if (e.isFile()) nexusExtra.push(p);
  }
}
for (const sub of ['src', 'scripts']) { try { walkDir(path.join(NEXUS, sub)); } catch {} }
for (const f of ['package.json', 'package-lock.json', 'next.config.ts', 'tsconfig.json', 'postcss.config.mjs', 'next-env.d.ts', '.env.example', 'README.md', 'LICENSE']) {
  if (fs.existsSync(path.join(NEXUS, f))) nexusExtra.push(path.join(NEXUS, f));
}
for (const f of nexusExtra) if (!outside.includes(f)) outside.push(f);

const rows = [];
for (const live of outside) {
  const buf = fs.readFileSync(live);
  const text = buf.toString('utf8');
  // Refuse to mirror anything that looks like it embeds a secret value.
  const secretHit = /-----BEGIN [A-Z ]*PRIVATE KEY-----|\bsk_live_[0-9A-Za-z]{16,}|\b\d{8,10}:AA[0-9A-Za-z_\-]{33}\b|\bghp_[0-9A-Za-z]{20,}|\bAKIA[0-9A-Z]{16}\b/.test(text);
  const dest = path.join(MIRROR, live);
  const row = { live, mirror: path.relative(REPO, dest), bytes: buf.length, sha256: sha(buf), secretHit };
  if (secretHit) { row.status = 'REFUSED_SECRET_PATTERN'; rows.push(row); continue; }
  if (CHECK) {
    row.status = fs.existsSync(dest) && sha(fs.readFileSync(dest)) === row.sha256 ? 'MATCH' : 'DRIFT';
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, buf);
    row.status = 'MIRRORED';
  }
  rows.push(row);
}
const manifest = { schema: 'provadia.legacy_live_mirror.v1', generatedAtUtc: new Date().toISOString(), count: rows.length, rows };
if (!CHECK) fs.writeFileSync(path.join(MIRROR, 'LEGACY_LIVE_MIRROR_MANIFEST.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(JSON.stringify({ count: rows.length, statuses: rows.reduce((a, r) => ((a[r.status] = (a[r.status] || 0) + 1), a), {}) }, null, 2));
process.exit(rows.every((r) => r.status === 'MIRRORED' || r.status === 'MATCH') ? 0 : 1);
