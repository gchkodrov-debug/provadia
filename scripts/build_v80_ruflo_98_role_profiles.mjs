#!/usr/bin/env node
// PROVADIA v80 — build the 98 RuFlo role profiles from the REAL ruflo@3.88.1 / @claude-flow/cli@3.88.1 npm tarballs
// (fetched with `npm pack --ignore-scripts`; no ruflo code is executed). Output: config/v80_ruflo_98_role_profiles.json
// Source order (deterministic): (1) every agent definition file shipped in @claude-flow/cli (.claude/agents/**,
// templates/grok/agents/**, plugins/*/agents/**), de-duplicated by frontmatter name; (2) agent-type ids declared in
// ruflo dist constants (commands/agent.js, commands/hooks.js, business-pods/pod-schema.js, memory/sona-optimizer.js)
// not already covered by (1). The first 98 are taken. A PROVADIA Production.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const PACK_DIR = '/opt/provadia/vendor/ruflo_npm_pack_v3_88_1';
const CLI = path.join(PACK_DIR, 'claude-flow-cli-3.88.1/package');
const RUFLO = path.join(PACK_DIR, 'ruflo-3.88.1/package');
const OUT = '/root/provadia-forge/config/v80_ruflo_98_role_profiles.json';
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');

function walk(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, acc); else if (/\.(md|ya?ml)$/i.test(e.name)) acc.push(p);
  }
  return acc;
}
function frontmatter(text) {
  const m = text.match(/^---\s*\n([\s\S]*?)\n---/);
  const fm = {};
  const body = m ? m[1] : text.split('\n').filter((l) => /^[a-z_]+:/i.test(l)).join('\n');
  for (const line of body.split('\n')) {
    const kv = line.match(/^([A-Za-z_]+):\s*(.*)$/);
    if (kv && kv[2] !== '') fm[kv[1]] = kv[2].replace(/^["']|["']$/g, '').trim();
  }
  if (!fm.capabilities) {
    const cap = body.match(/capabilities:\s*\n((?:\s+-\s+.*\n?)+)/);
    if (cap) fm.capabilitiesList = cap[1].split('\n').map((l) => l.replace(/^\s*-\s*/, '').trim()).filter(Boolean);
  }
  return fm;
}
const CODER_RE = /\b(coder|code|dev|developer|backend|mobile|react|test|tester|tdd|ci|cd|cicd|ops|devops|ml|model|api|implement|refactor|debug|debugger|template|benchmark|perf|performance|optimizer|database|sandbox|browser|matrix)\b/i;
const brainFor = (s) => (CODER_RE.test(s) ? 'M2_4682' : 'M1_4681');

const pkgCli = JSON.parse(fs.readFileSync(path.join(CLI, 'package.json'), 'utf8'));
const pkgRuflo = JSON.parse(fs.readFileSync(path.join(RUFLO, 'package.json'), 'utf8'));
if (pkgCli.license !== 'MIT' || pkgRuflo.license !== 'MIT') throw new Error(`LICENSE_NOT_MIT ruflo=${pkgRuflo.license} cli=${pkgCli.license}`);

const defFiles = [
  ...walk(path.join(CLI, '.claude/agents')),
  ...walk(path.join(CLI, 'templates')).filter((p) => p.includes('/agents/')),
  ...walk(path.join(CLI, 'plugins')).filter((p) => p.includes('/agents/')),
];
const profiles = []; const seen = new Set(); const duplicates = [];
for (const f of defFiles) {
  const raw = fs.readFileSync(f); const text = raw.toString('utf8');
  const fm = frontmatter(text);
  const name = (fm.name || path.basename(f).replace(/\.(md|ya?ml)$/i, '')).trim();
  const key = name.toLowerCase().replace(/\s+/g, '-');
  if (seen.has(key)) { duplicates.push({ name, file: path.relative(CLI, f) }); continue; }
  seen.add(key);
  const rel = path.relative(CLI, f);
  const category = rel.split('/').slice(-2, -1)[0];
  const desc = (fm.description || text.replace(/^---[\s\S]*?---/, '').replace(/[#>*`]/g, ' ').replace(/\s+/g, ' ').trim()).slice(0, 280);
  const caps = fm.capabilitiesList || (fm.capabilities ? fm.capabilities.replace(/[[\]]/g, '').split(',').map((s) => s.trim()).filter(Boolean) : []);
  profiles.push({ roleId: key, name, category, type: fm.type || null, description: desc, capabilities: caps.slice(0, 12), localBrain: brainFor(`${key} ${category} ${fm.type || ''}`), source: { kind: 'RUFLO_AGENT_DEFINITION_FILE', package: `${pkgCli.name}@${pkgCli.version}`, file: rel, sha256: sha(raw) } });
}
const definitionCount = profiles.length;
const constFiles = ['dist/src/commands/agent.js', 'dist/src/commands/hooks.js', 'dist/src/business-pods/pod-schema.js', 'dist/src/memory/sona-optimizer.js', 'dist/src/commands/route.js'];
const codeTypes = [];
for (const rel of constFiles) {
  const s = fs.readFileSync(path.join(CLI, rel), 'utf8');
  const m = s.match(/const (AGENT_TYPES|KNOWN_AGENT_TYPES) = \[([\s\S]*?)\];/);
  if (!m) continue;
  const objs = [...m[2].matchAll(/\{\s*(?:value|id):\s*['"]([a-z0-9-]+)['"](?:,\s*(?:label|name):\s*['"]([^'"]+)['"])?(?:,\s*(?:hint|description):\s*['"]([^'"]+)['"])?/g)];
  const ids = objs.length ? objs.map((o) => ({ id: o[1], label: o[2] || null, hint: o[3] || null })) : [...m[2].matchAll(/['"]([a-z0-9-]+)['"]/g)].map((x) => ({ id: x[1], label: null, hint: null }));
  for (const t of ids) if (!codeTypes.find((c) => c.id === t.id)) codeTypes.push({ ...t, file: rel, sha256: sha(fs.readFileSync(path.join(CLI, rel))) });
}
for (const t of codeTypes) {
  if (profiles.length >= 98) break;
  if (seen.has(t.id)) continue;
  seen.add(t.id);
  profiles.push({ roleId: t.id, name: t.label || t.id, category: 'ruflo-core-agent-type', type: t.id, description: t.hint || `RuFlo core agent type "${t.id}" declared in ${t.file}`, capabilities: [], localBrain: brainFor(t.id), source: { kind: 'RUFLO_DIST_AGENT_TYPE_CONSTANT', package: `${pkgCli.name}@${pkgCli.version}`, file: t.file, sha256: t.sha256 } });
}
const selected = profiles.slice(0, 98);
const out = {
  schema: 'provadia.v80.ruflo_98_role_profiles.v1', generatedAtUtc: new Date().toISOString(), credit: 'A PROVADIA Production.',
  upstream: {
    ruflo: { name: pkgRuflo.name, version: pkgRuflo.version, license: pkgRuflo.license, repository: pkgRuflo.repository?.url, tarballSha256: sha(fs.readFileSync(path.join(PACK_DIR, 'ruflo-3.88.1.tgz'))) },
    claudeFlowCli: { name: pkgCli.name, version: pkgCli.version, license: pkgCli.license, repository: pkgCli.repository?.url, tarballSha256: sha(fs.readFileSync(path.join(PACK_DIR, 'claude-flow-cli-3.88.1.tgz'))) },
    acquisition: 'npm pack --ignore-scripts (tarball only; no install scripts, no ruflo code executed, no telemetry)',
    licenseEvidence: 'package.json "license": "MIT" in both tarballs + README MIT badge; neither tarball ships a LICENSE file',
    readmeClaim: 'README: "Full Ruflo loop — 98 agents" (npx ruflo init); AGENTS_MAP categories hive-mind and dual-mode are referenced by init but absent from the 3.88.1 tarball',
  },
  counts: { agentDefinitionFilesFound: defFiles.length, uniqueDefinitionRoles: definitionCount, duplicateDefinitionNames: duplicates.length, codeLevelAgentTypesFound: codeTypes.length, selected: selected.length, fromDefinitions: selected.filter((p) => p.source.kind === 'RUFLO_AGENT_DEFINITION_FILE').length, fromDistConstants: selected.filter((p) => p.source.kind === 'RUFLO_DIST_AGENT_TYPE_CONSTANT').length, brainSplit: selected.reduce((m, p) => ((m[p.localBrain] = (m[p.localBrain] || 0) + 1), m), {}) },
  duplicates, profiles: selected,
};
fs.writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n');
console.log(JSON.stringify(out.counts));
