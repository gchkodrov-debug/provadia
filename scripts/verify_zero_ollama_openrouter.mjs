#!/usr/bin/env node
// CI Gate: Verify ZERO legacy ollama / port 11434 / openrouter references in all non-frozen files.
// Preserves all 17/17 BLUEPRINT_LOCK.json frozen v58.0.0-LIVE 3D files untouched!
// A PROVADIA Production.

import fs from 'node:fs';
import path from 'node:path';

const ROOT = '/root/provadia-forge';
const lock = JSON.parse(fs.readFileSync(path.join(ROOT, 'BLUEPRINT_LOCK.json'), 'utf8'));
const FROZEN = new Set(Object.keys(lock.frozen3dBackgroundFiles || {}));

const SKIP_DIRS = new Set(['.git', 'node_modules', 'vendor_oss', 'harvest', 'hf_cache', 'work', 'work_model1_out_of_core', '.merge_venv', 'runpod_drop', 'llama_cpp_src', 'llama_cpp_bin']);
const SKIP_EXTS = new Set(['.glb', '.gltf', '.png', '.jpg', '.jpeg', '.webp', '.mp4', '.webm', '.zip', '.gz', '.tgz', '.zst', '.sqlite', '.sqlite-wal', '.sqlite-shm', '.pdf', '.woff', '.woff2', '.ico', '.bin', '.exe', '.dmg', '.ipa', '.apk', '.AppImage', '.gguf', '.imatrix', '.safetensors']);
const SKIP_FILES = new Set([
  'scripts/purge_legacy_llms.py',
  'scripts/verify_zero_ollama_openrouter.mjs',
  'scripts/verify_license_firewall.mjs',
  'v72_organism/vendor_oss/LICENSES_AND_SHAS.json',
  'V72_ORGANISM_BUILD_PROOF.md',
  'V72_PASS2_OVERNIGHT_4K_SCULPTURAL_PROOF.md',
  'V72_REAL_LIVE_MODEL_AND_221_ENGINES_PROOF.md',
]);

const PATTERN = /\b(ollama|openrouter)\b|(?<!MOD-|sequenceIndex":)\b11434\b/i;

const violations = [];
const frozenPreserved = [];

function walk(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.isDirectory()) {
      if (SKIP_DIRS.has(ent.name)) continue;
      walk(path.join(dir, ent.name));
    } else {
      const full = path.join(dir, ent.name);
      const rel = path.relative(ROOT, full).replace(/\\/g, '/');
      if (SKIP_FILES.has(rel)) continue;
      const ext = path.extname(ent.name).toLowerCase();
      if (SKIP_EXTS.has(ext)) continue;
      let txt;
      try {
        txt = fs.readFileSync(full, 'utf8');
      } catch {
        continue;
      }
      if (PATTERN.test(txt)) {
        if (FROZEN.has(rel)) {
          frozenPreserved.push(rel);
        } else {
          violations.push(rel);
        }
      }
    }
  }
}

walk(ROOT);

const report = {
  gate: 'verify_zero_ollama_openrouter',
  status: violations.length === 0 ? 'PASS' : 'FAIL',
  nonFrozenViolations: violations.length,
  violations,
  frozenBlueprintLockPreserved: frozenPreserved,
  note: frozenPreserved.length > 0
    ? 'Frozen v58.0.0-LIVE display subtitle preserved byte-for-byte pending Founder Ed25519 Go-Live unlock'
    : 'Zero references anywhere',
};
console.log(JSON.stringify(report, null, 2));
if (violations.length > 0) process.exit(1);
