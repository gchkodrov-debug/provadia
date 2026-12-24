#!/usr/bin/env node
// verify_git_to_live_server_parity.mjs
// Proves that every source file the live PROVADIA v72/v79 services execute resolves (via realpath) to a
// tracked file in the git repo whose working-tree SHA-256 equals the SHA-256 of the blob at HEAD.
// Also checks webroot copies of repo-served web files against HEAD.
// Usage: node scripts/verify_git_to_live_server_parity.mjs [--out <json>] [--remote]   (exit 1 on drift)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const REPO = '/root/provadia-forge';
const WEB = '/var/www/provadiacoin';
const args = process.argv.slice(2);
const outIdx = args.indexOf('--out');
const OUT = outIdx >= 0 ? args[outIdx + 1] : null;
const CHECK_REMOTE = args.includes('--remote');

const sh = (cmd, a, opts = {}) => execFileSync(cmd, a, { encoding: 'utf8', maxBuffer: 1 << 28, ...opts });
const sha = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const git = (...a) => sh('git', ['-C', REPO, ...a]);

const head = git('rev-parse', 'HEAD').trim();
const tracked = new Set(git('ls-files', '-z').split('\0').filter(Boolean));
let remoteHead = null;
if (CHECK_REMOTE) {
  try { remoteHead = git('ls-remote', 'origin', 'refs/heads/main').split(/\s+/)[0]; } catch (e) { remoteHead = 'ERROR:' + e.message; }
}

// 1) Collect entrypoints of all provadia systemd services.
const units = sh('systemctl', ['list-units', 'provadia*', '--all', '--no-legend', '--plain'])
  .split('\n').map((l) => l.trim().split(/\s+/)[0]).filter((u) => u && u.endsWith('.service'));
const unitInfo = [];
for (const u of units) {
  let exec = '';
  let wd = '';
  try { exec = sh('systemctl', ['show', '-p', 'ExecStart', '--value', u]); } catch {}
  try { wd = sh('systemctl', ['show', '-p', 'WorkingDirectory', '--value', u]).trim(); } catch {}
  // argv[] may embed a whole `sh -c '...; exec node x.mjs'` script containing ';' — scan the full value.
  const argv = (exec.match(/argv\[\]=(.*?)\s*;\s*ignore_errors=/s) || exec.match(/argv\[\]=([^;]*)/) || [])[1] || '';
  const scripts = [...new Set(argv.split(/[\s'"]+/).filter((t) => /\.(mjs|js|py|sh)$/.test(t) && !t.startsWith('$')))];
  // npm run <script> → resolve the package.json script's entry file
  const npmRun = argv.match(/npm\s+run\s+(\S+)/);
  if (npmRun && wd) {
    try {
      const pkg = JSON.parse(fs.readFileSync(path.join(wd, 'package.json'), 'utf8'));
      const cmd = (pkg.scripts || {})[npmRun[1]] || '';
      for (const t of cmd.split(/\s+/)) if (/\.(mjs|js|cjs)$/.test(t)) scripts.push(t);
      scripts.push('package.json');
    } catch {}
  }
  const resolvedScripts = scripts.map((s) => (path.isAbsolute(s) ? s : path.join(wd || '/', s)));
  unitInfo.push({ unit: u, workingDirectory: wd, scripts: resolvedScripts });
}

// 2) Walk static relative/absolute import graph from each entrypoint (JS/MJS) to find every loaded module.
const IMPORT_RE = /(?:import\s[^'"]*?from\s*|import\s*\(\s*|import\s*|export\s[^'"]*?from\s*|require\s*\(\s*)['"]([^'"]+)['"]/g;
function resolveSpec(fromFile, spec) {
  if (!(spec.startsWith('.') || spec.startsWith('/'))) return null; // bare package -> node_modules, skip
  let p = spec.startsWith('/') ? spec : path.resolve(path.dirname(fromFile), spec);
  if (spec.startsWith('file://')) p = new URL(spec).pathname;
  for (const cand of [p, p + '.mjs', p + '.js', path.join(p, 'index.mjs'), path.join(p, 'index.js')]) {
    try { if (fs.statSync(cand).isFile()) return cand; } catch {}
  }
  return null;
}
const loaded = new Map(); // realpath -> {via:Set}
function walk(file, via) {
  let real;
  try { real = fs.realpathSync(file); } catch { return; }
  if (real.includes('/node_modules/')) return;
  if (loaded.has(real)) { loaded.get(real).via.add(via); return; }
  loaded.set(real, { via: new Set([via]) });
  if (!/\.(mjs|js)$/.test(real)) return;
  let src = '';
  try { src = fs.readFileSync(real, 'utf8'); } catch { return; }
  for (const m of src.matchAll(IMPORT_RE)) {
    const r = resolveSpec(real, m[1]);
    if (r) walk(r, via);
  }
}
for (const u of unitInfo) for (const s of u.scripts) walk(s, u.unit);

// 3) Classify each loaded file.
const inRepo = [];
const outsideRepo = [];
for (const [real, { via }] of loaded) {
  if (real.startsWith(REPO + '/')) {
    const rel = path.relative(REPO, real);
    const row = { file: rel, units: [...via].sort() };
    if (!tracked.has(rel)) { row.status = 'UNTRACKED'; }
    else {
      const work = sha(fs.readFileSync(real));
      let headSha = null;
      try { headSha = sha(execFileSync('git', ['-C', REPO, 'show', `HEAD:${rel}`], { maxBuffer: 1 << 28 })); } catch {}
      row.workTreeSha256 = work;
      row.headSha256 = headSha;
      row.status = work === headSha ? 'MATCH' : 'DRIFT';
    }
    inRepo.push(row);
  } else {
    outsideRepo.push({ file: real, units: [...via].sort() });
  }
}

// 4) Webroot copies of repo web files: compare the files under these served dirs to HEAD.
const WEB_DIRS = ['v77-hypercity', 'softwares/app', 'assets/trophies', 'downloads'];
const WEB_FILES = ['index.html', 'gate00_supreme.html', 'status.html'];
const webRows = [];
function cmpWeb(rel) {
  const w = path.join(WEB, rel);
  const r = path.join(REPO, rel);
  if (!fs.existsSync(w) || !tracked.has(rel)) return;
  let headSha = null;
  try { headSha = sha(execFileSync('git', ['-C', REPO, 'show', `HEAD:${rel}`], { maxBuffer: 1 << 28 })); } catch {}
  const webSha = sha(fs.readFileSync(w));
  webRows.push({ file: rel, status: webSha === headSha ? 'MATCH' : 'DRIFT', webSha256: webSha, headSha256: headSha, repoExists: fs.existsSync(r) });
}
for (const f of WEB_FILES) cmpWeb(f);
for (const d of WEB_DIRS) {
  const base = path.join(REPO, d);
  if (!fs.existsSync(base)) continue;
  const stack = [base];
  while (stack.length) {
    const cur = stack.pop();
    for (const e of fs.readdirSync(cur, { withFileTypes: true })) {
      const p = path.join(cur, e.name);
      if (e.isDirectory()) stack.push(p);
      else if (/\.(html|mjs|js|json|css|glb)$/.test(e.name)) cmpWeb(path.relative(REPO, p));
    }
  }
}

const porcelain = git('status', '--porcelain').split('\n').filter(Boolean);
const symlinks = ['v79', 'v78', 'runpod_v79_universal_r1_entity_bundle'].map((d) => {
  const p = `/opt/provadia/${d}`;
  let target = null; try { target = fs.readlinkSync(p); } catch {}
  return { path: p, symlinkTarget: target, insideRepo: !!target && target.startsWith(REPO + '/') };
});

// 3b) Legacy files outside the repo: must have a byte-identical tracked mirror at server/legacy_live_mirror/<abs path>.
const NO_LEGACY = args.includes('--no-legacy-check');
try {
  const man = JSON.parse(fs.readFileSync(path.join(REPO, 'server/legacy_live_mirror/LEGACY_LIVE_MIRROR_MANIFEST.json'), 'utf8'));
  const have = new Set(outsideRepo.map((r) => r.file));
  for (const r of man.rows) if (!have.has(r.live) && fs.existsSync(r.live)) outsideRepo.push({ file: r.live, units: ['(mirror-manifest: nexus source/config)'] });
} catch {}
for (const row of outsideRepo) {
  const rel = path.join('server/legacy_live_mirror', row.file).replace(/^\/+/, '');
  const liveSha = sha(fs.readFileSync(row.file));
  row.liveSha256 = liveSha;
  row.mirror = rel;
  if (!tracked.has(rel)) { row.status = 'MIRROR_UNTRACKED'; continue; }
  let headSha = null;
  try { headSha = sha(execFileSync('git', ['-C', REPO, 'show', `HEAD:${rel}`], { maxBuffer: 1 << 28 })); } catch {}
  row.mirrorHeadSha256 = headSha;
  row.status = headSha === liveSha ? 'MATCH' : 'DRIFT';
}
const legacyDrift = NO_LEGACY ? [] : outsideRepo.filter((r) => r.status !== 'MATCH');
const drift = inRepo.filter((r) => r.status !== 'MATCH');
const webDrift = webRows.filter((r) => r.status !== 'MATCH');
const result = {
  schema: 'provadia.git_vs_live_server_parity.v1',
  generatedAtUtc: new Date().toISOString(),
  repo: REPO,
  headCommit: head,
  remoteMainCommit: remoteHead,
  headEqualsRemoteMain: CHECK_REMOTE ? remoteHead === head : null,
  gitStatusClean: porcelain.length === 0,
  gitStatusPorcelain: porcelain.slice(0, 50),
  serverLayerSymlinks: symlinks,
  servicesScanned: unitInfo.length,
  liveLoadedFilesInRepo: inRepo.length,
  liveLoadedFilesMatchingHead: inRepo.length - drift.length,
  liveLoadedFilesDriftOrUntracked: drift,
  webrootFilesCompared: webRows.length,
  webrootFilesDrift: webDrift,
  liveLoadedFilesOutsideRepo: outsideRepo.sort((a, b) => a.file.localeCompare(b.file)),
  note: 'Legacy stacks (api_v12, chain777111, gatehouse, computer, members/solnik/shim, room_v21, army-mcp, self-heal) run as non-root users that cannot traverse /root, so they stay in place and are mirrored byte-for-byte under server/legacy_live_mirror/ (see scripts/sync_legacy_live_mirror.mjs); parity = live SHA-256 equals the HEAD blob of the mirror.',
  units: unitInfo,
  inRepoRows: inRepo.sort((a, b) => a.file.localeCompare(b.file)),
};
result.legacyMirrorFilesMatchingHead = outsideRepo.length - legacyDrift.length;
result.legacyMirrorDrift = legacyDrift;
result.zeroDriftForRepoServedStack = drift.length === 0 && webDrift.length === 0 && legacyDrift.length === 0 && result.gitStatusClean && symlinks.every((s) => s.insideRepo) && (CHECK_REMOTE ? result.headEqualsRemoteMain : true);
const json = JSON.stringify(result, null, 2);
if (OUT) fs.writeFileSync(OUT, json);
console.log(JSON.stringify({
  headCommit: head, remoteMainCommit: remoteHead, gitStatusClean: result.gitStatusClean,
  liveLoadedFilesInRepo: inRepo.length, drift: drift.length, webrootFilesCompared: webRows.length, webDrift: webDrift.length,
  outsideRepo: outsideRepo.length, legacyMirrorDrift: legacyDrift.length, zeroDriftForRepoServedStack: result.zeroDriftForRepoServedStack,
}, null, 2));
process.exit(result.zeroDriftForRepoServedStack ? 0 : 1);
