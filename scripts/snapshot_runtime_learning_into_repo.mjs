#!/usr/bin/env node
// PROVADIA v80 — Snapshot runtime learned data back into the tracked repo paths (run right before a milestone commit).
// The v72 self-improvement daemon writes its learned data to an untracked runtime dir
// (PROVADIA_SELF_IMPROVE_STATE_DIR, default /opt/provadia/runtime_state/self_improve) so hourly cycles never dirty git.
// This script copies the current runtime state into the tracked snapshot paths so learned data stays versioned:
//   memory/verified_episodes_rfc6962_journal.jsonl, training/provadia_living_organism_master_corpus.jsonl,
//   training/corpus_manifest.json, brain_atlas/self_atlas.json, and the self-improvement ledgers
//   (self_improvement_latest.json + provadia_v72_self_improvement_daily_*.json).
// Usage: node scripts/snapshot_runtime_learning_into_repo.mjs [--dry-run]
// Only files whose bytes differ are copied (atomic tmp+rename). Prints a JSON summary.
// A PROVADIA Production.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const STATE_DIR = process.env.PROVADIA_SELF_IMPROVE_STATE_DIR || '/opt/provadia/runtime_state/self_improve';
const DRY = process.argv.includes('--dry-run');

const LEARNED = [
  ['memory/verified_episodes_rfc6962_journal.jsonl', 'v72_organism/memory/verified_episodes_rfc6962_journal.jsonl'],
  ['training/provadia_living_organism_master_corpus.jsonl', 'v72_organism/training/provadia_living_organism_master_corpus.jsonl'],
  ['training/corpus_manifest.json', 'v72_organism/training/corpus_manifest.json'],
  ['brain_atlas/self_atlas.json', 'v72_organism/brain_atlas/self_atlas.json'],
];
const ledgerDir = path.join(STATE_DIR, 'ledgers');
if (fs.existsSync(ledgerDir)) {
  for (const f of fs.readdirSync(ledgerDir).sort()) {
    if (f === 'self_improvement_latest.json' || /^provadia_v72_self_improvement_daily_\d{4}-\d{2}-\d{2}\.json$/.test(f)) {
      LEARNED.push([`ledgers/${f}`, `v72_organism/daemons/ledgers/${f}`]);
    }
  }
}

const sha = (fp) => (fs.existsSync(fp) ? crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex') : null);
const results = [];
for (const [rel, trackedRel] of LEARNED) {
  const src = path.join(STATE_DIR, rel);
  const dst = path.join(REPO, trackedRel);
  if (!fs.existsSync(src)) { results.push({ file: trackedRel, action: 'no_runtime_copy' }); continue; }
  const s = sha(src), d = sha(dst);
  if (s === d) { results.push({ file: trackedRel, action: 'unchanged', sha256: s }); continue; }
  if (!DRY) {
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(src, `${dst}.snapshot_tmp`);
    fs.renameSync(`${dst}.snapshot_tmp`, dst);
  }
  results.push({ file: trackedRel, action: DRY ? 'would_copy' : 'copied', bytes: fs.statSync(src).size, sha256: s, previousSha256: d });
}
console.log(JSON.stringify({ stateDir: STATE_DIR, dryRun: DRY, changed: results.filter((r) => r.action === 'copied' || r.action === 'would_copy').length, results }, null, 2));
