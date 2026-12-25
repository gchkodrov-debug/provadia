#!/usr/bin/env node
// sync_host_config_mirror.mjs — copies live host config into the repo so git tracks it:
//   /etc/systemd/system/provadia-*.{service,timer}      -> server/systemd/
//   /etc/nginx/sites-enabled/*, /etc/nginx/provadia-*.conf, /etc/nginx/conf.d/provadia-*.conf -> server/nginx/
// nginx files are REDACTED before writing: Authorization/Bearer values, long random URL path segments and
// any key=/secret=/token= query values are replaced with <REDACTED> so the PUBLIC repo never receives secrets.
// Usage: node scripts/sync_host_config_mirror.mjs [--check]
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const REPO = '/root/provadia-forge';
const CHECK = process.argv.includes('--check');
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const rows = [];

function redactNginx(text) {
  let n = 0;
  const out = text
    .replace(/(Authorization\s+"?Bearer\s+)[A-Za-z0-9._\-]+/gi, (m, a) => { n++; return a + '<REDACTED>'; })
    .replace(/(\/)([A-Za-z0-9_\-]{24,})(?=\/)/g, (m, a) => { n++; return a + '<REDACTED_PATH_SECRET>'; })
    .replace(/((?:key|secret|token|password)\s*[=:]\s*)[^\s;"']{8,}/gi, (m, a) => { n++; return a + '<REDACTED>'; });
  return { out, n };
}

function mirror(src, destRel, redact) {
  const raw = fs.readFileSync(src, 'utf8');
  const { out, n } = redact ? redactNginx(raw) : { out: raw, n: 0 };
  const dest = path.join(REPO, destRel);
  const row = { src, dest: destRel, liveSha256: sha(raw), mirrorSha256: sha(out), redactions: n };
  if (CHECK) row.status = fs.existsSync(dest) && fs.readFileSync(dest, 'utf8') === out ? 'MATCH' : 'DRIFT';
  else { fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.writeFileSync(dest, out); row.status = 'MIRRORED'; }
  rows.push(row);
}

for (const f of fs.readdirSync('/etc/systemd/system')) {
  if (/^provadia-.*\.(service|timer)$/.test(f) && fs.statSync(path.join('/etc/systemd/system', f)).isFile()) {
    mirror(path.join('/etc/systemd/system', f), path.join('server/systemd', f), false);
  }
}
for (const f of fs.readdirSync('/etc/nginx/sites-enabled')) mirror(fs.realpathSync(path.join('/etc/nginx/sites-enabled', f)), path.join('server/nginx/sites-enabled', f), true);
for (const f of fs.readdirSync('/etc/nginx')) if (/^provadia-.*\.conf$/.test(f)) mirror(path.join('/etc/nginx', f), path.join('server/nginx', f), true);
for (const f of fs.readdirSync('/etc/nginx/conf.d')) if (/^provadia-.*\.conf$/.test(f)) mirror(path.join('/etc/nginx/conf.d', f), path.join('server/nginx/conf.d', f), true);

const manifest = { schema: 'provadia.host_config_mirror.v1', generatedAtUtc: new Date().toISOString(), count: rows.length, redactedFiles: rows.filter((r) => r.redactions).length, rows };
if (!CHECK) fs.writeFileSync(path.join(REPO, 'server/HOST_CONFIG_MIRROR_MANIFEST.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(JSON.stringify({ count: rows.length, redactedFiles: manifest.redactedFiles, statuses: rows.reduce((a, r) => ((a[r.status] = (a[r.status] || 0) + 1), a), {}) }));
process.exit(rows.every((r) => r.status !== 'DRIFT') ? 0 : 1);
