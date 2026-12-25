#!/usr/bin/env node
// PROVADIA v80 — builds v72_organism/runtime/PROVADIA_DUAL_MODEL_UNIFIED_BRAIN_V80.txt deterministically from the V79
// brain + the authoritative Two-Track commerce law (PROVADIA_V80_TWO_TRACK_COMMERCE_RULES.txt) + the Kinetic Living
// Signature rules (PROVADIA_V80_KINETIC_LIVING_SIGNATURE_RULES.txt).
// The two stale V79 Regime A/B bullet lines (which said "zero rentals" and implied a mandatory 80/15/5 split) are
// replaced by a pointer to the V80 law; everything else in V79 is kept byte-for-byte.
// Usage: node scripts/build_v80_unified_brain_text.mjs [--check]   (--check exits 1 if the file on disk is stale)
// A PROVADIA Production.
import fs from 'node:fs';
import crypto from 'node:crypto';

const DIR = '/root/provadia-forge/v72_organism/runtime';
const V79 = `${DIR}/PROVADIA_DUAL_MODEL_UNIFIED_BRAIN_V79.txt`;
const RULES = `${DIR}/PROVADIA_V80_TWO_TRACK_COMMERCE_RULES.txt`;
// v80 lexical-purity pass: the Kinetic Living Signature rules are part of the build (previously appended by hand).
const KINETIC = `${DIR}/PROVADIA_V80_KINETIC_LIVING_SIGNATURE_RULES.txt`;
const V80 = `${DIR}/PROVADIA_DUAL_MODEL_UNIFIED_BRAIN_V80.txt`;

const v79 = fs.readFileSync(V79, 'utf8');
const rules = fs.readFileSync(RULES, 'utf8').trim();
const kinetic = fs.readFileSync(KINETIC, 'utf8').trim();
const lines = v79.split(/\r?\n/);
let replaced = 0;
const out = [];
for (const line of lines) {
  if (/^- Regime A \(downloadable Ed25519/.test(line)) {
    out.push('- TRACK 1 (Regime A, 4 rails) and TRACK 2 (Regime B, PROVADIA Coin + Chain 777111 only) are defined ONLY by the "PROVADIA v80 TWO-TRACK COMMERCE LAW" at the end of this brain — it is authoritative and supersedes older lines.');
    replaced++;
    continue;
  }
  if (/^- Regime B \(WA26 ownership-only/.test(line)) {
    out.push('- Every Citizen Passport starts with 2 FREE WA13 Lifetime Starter Homes ($0.00), and USEE-001 blocks placing private apartments on public streets or occupied lots while highlighting available multi-floor deeds, store leases and ad frames.');
    replaced++;
    continue;
  }
  out.push(line);
}
const text = `${out.join('\n').trimEnd()}\n\n${rules}\n\n${kinetic}\n`;
const check = process.argv.includes('--check');
const onDisk = fs.existsSync(V80) ? fs.readFileSync(V80, 'utf8') : null;
if (check) {
  const fresh = onDisk === text;
  console.log(JSON.stringify({ v80Path: V80, fresh, replacedV79RegimeLines: replaced }));
  process.exit(fresh ? 0 : 1);
}
fs.writeFileSync(V80, text);
console.log(JSON.stringify({ v80Path: V80, bytes: Buffer.byteLength(text), sha256: crypto.createHash('sha256').update(text).digest('hex'), replacedV79RegimeLines: replaced, v79Bytes: Buffer.byteLength(v79), rulesBytes: Buffer.byteLength(rules), kineticRulesBytes: Buffer.byteLength(kinetic) }));
