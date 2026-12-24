#!/usr/bin/env node
// PROVADIA v80 — build_cleanroom_bundle.mjs (compatibility entry point)
// File: /opt/provadia/runpod_v79_universal_r1_entity_bundle/build_cleanroom_bundle.mjs
//
// The v79 builder wrote ONE flat datasets/<adapter>.jsonl per adapter and the v79 eval re-sampled its "holdout"
// cases from those same training files (100% train/test overlap). It has been retired.
// The full v79 source is preserved at /opt/provadia/backups/code_history/build_cleanroom_bundle.mjs.bak_20261224T160151Z.
//
// This entry point now delegates to the v80 strictly-disjoint split builder and then runs the mandatory
// zero-overlap assert, so `node build_cleanroom_bundle.mjs` can never again produce an overlapping bundle:
//     node build_train_holdout_split_v80.mjs [args...]   -> datasets/train/*.jsonl + datasets/holdout/*_holdout.jsonl
//     python3 assert_zero_train_holdout_overlap.py       -> exit 1 on even one leaked row
// A PROVADIA Production.

import path from 'node:path';
import { spawnSync } from 'node:child_process';

const BUNDLE_DIR = '/opt/provadia/runpod_v79_universal_r1_entity_bundle';

const gen = spawnSync(process.execPath, ['--no-warnings', path.join(BUNDLE_DIR, 'build_train_holdout_split_v80.mjs'), ...process.argv.slice(2)], {
  stdio: 'inherit',
});
if (gen.status !== 0) {
  console.error(JSON.stringify({ ok: false, step: 'build_train_holdout_split_v80', exitCode: gen.status }));
  process.exit(gen.status || 1);
}

const gate = spawnSync('python3', [path.join(BUNDLE_DIR, 'assert_zero_train_holdout_overlap.py'), '--bundle-dir', BUNDLE_DIR], { stdio: 'inherit' });
if (gate.status !== 0) {
  console.error(JSON.stringify({ ok: false, step: 'assert_zero_train_holdout_overlap', exitCode: gate.status }));
  process.exit(gate.status || 1);
}
console.log(JSON.stringify({ ok: true, delegatedTo: ['build_train_holdout_split_v80.mjs', 'assert_zero_train_holdout_overlap.py'] }));
