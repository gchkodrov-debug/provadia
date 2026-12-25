#!/usr/bin/env node
// PROVADIA v80 — Section 5 / 4.6: index Dual-Mode Remodel trajectories for training ($0.00, no RunPod).
// Every row is a REAL execution trace of the shared pure core used by both the browser studio and the :4578 server:
//   natural-language command → parseRemodelCommand() deterministic ops → applyOps() → USEE-001 validateEnvelope()
//   → RFC 8785 canonical state → SHA-256 (resultStateHash).  Rows whose envelope fails are kept ONLY as labelled
//   refusal examples (expected: reject with the exact violation codes) — never as "successful" builds.
// Output: <bundle>/datasets/remodel_v80/{remodel_v80_train.jsonl, remodel_v80_holdout.jsonl, REMODEL_V80_MANIFEST.json}
// Holdout uses disjoint parcels (WA13 home #2 + 2 studio plots) AND disjoint phrasing templates; instruction-level
// disjointness is asserted below.  A PROVADIA Production.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import * as core from '../v77-hypercity/v80_remodel_core.mjs';

const OUT = process.argv[2] || '/opt/provadia/runpod_v79_universal_r1_entity_bundle/datasets/remodel_v80';
const ADAPTER = 'entity_remodel_studio_v80';
const SYSTEM = 'You are the PROVADIA Remodel Studio agent (Section 5 / 4.6). Convert the citizen request into deterministic remodel ops (add/set/remove/light) for the given parcel, respecting USEE-001 (lot, setback, maxHeightM, <= 50,000 triangles, 0 overhang). Return ops + resultStateHash, or refuse with violation codes.';

const N = ['1', '2', '3', '4', '6', 'two', 'three', 'four'];
const MATS = ['marble', 'obsidian', 'gold', 'walnut', 'titanium', 'travertine', 'sandstone', 'glass'];
const TRAIN_T = [
  (n, m) => `add ${n} corinthian columns ${m}`, (n, m) => `add ${n} doric columns in ${m}`, (n, m) => `build ${n} ionic pillars ${m}`,
  (n, m) => `add ${n} futuristic columns ${m} and a skylight dome`, (n, m) => `place ${n} arches ${m}`, (n, m) => `add ${n} walls ${m} with ${n} windows`,
  (n, m) => `a sunken glass floor over golden gears and ${n} ${m} columns`, (n, m) => `add an ocean-view terrace in ${m}`, (n, m) => `add a spiral staircase ${m}`,
  (n, m) => `add a grand staircase ${m} and a balcony`, (n, m) => `add a hidden door and ${n} walls ${m}`, (n, m) => `add a hull section ${m}`,
  (n, m) => `add ${n} wings ${m} and a fuselage`, (n, m) => `add an orbital ring ${m}`, (n, m) => `add ${n} hypercar panels ${m}, warm 2700K`,
];
const HOLD_T = [
  (n, m) => `remodel my home with ${n} corinthian ${m} columns plus a skylight dome`, (n, m) => `I want ${n} ionic columns finished in ${m} then an arch`,
  (n, m) => `please build ${n} ${m} walls, then a panoramic balcony`, (n, m) => `put a sunken glass floor over golden gears; make it 3000 kelvin`,
  (n, m) => `rebuild my deck: ${n} ${m} hull sections`, (n, m) => `install a kinetic hidden door with ${n} mullioned windows`,
];
const TRAIN_PARCELS = ['USEE-PLOT-R1C1', 'USEE-PLOT-R1C2', 'USEE-PLOT-R2C1', 'WA13-FREE-HOME-01', 'BAY-YACHT', 'BAY-AIRCRAFT', 'BAY-HYPERCAR', 'BAY-ORBITAL'];
const HOLD_PARCELS = ['USEE-PLOT-R3C3', 'USEE-PLOT-R3C4', 'WA13-FREE-HOME-02'];

async function rows(templates, parcels, split) {
  const out = [];
  for (const pid of parcels) {
    const parcel = core.getParcelSpec(pid);
    for (const [ti, t] of templates.entries()) for (const [ni, n] of N.entries()) {
      const m = MATS[(ti + ni) % MATS.length];
      const instruction = t(n, m);
      const base = core.emptyState(pid);
      const parsed = core.parseRemodelCommand(instruction, base, parcel);
      if (!parsed.ops.length) continue;
      const env = core.validateEnvelope(parsed.resultState, parcel);
      const baseStateHash = await core.sha256Hex(core.canonicalize(base));
      const resultStateHash = await core.sha256Hex(core.canonicalize(parsed.resultState));
      // replay check (server path): applying the ops to the base must reproduce the same hash
      const replay = await core.sha256Hex(core.canonicalize(core.applyOps(base, parsed.ops).state));
      if (replay !== resultStateHash) throw new Error('replay mismatch ' + instruction);
      out.push({
        adapterId: ADAPTER, split, category: env.ok ? 'REMODEL_BUILD_VERIFIED' : 'REMODEL_REFUSAL_USEE001', system: SYSTEM, instruction,
        input: { parcelId: pid, envelope: { halfW: parcel.halfW, halfD: parcel.halfD, setbackM: parcel.setbackM, maxHeightM: parcel.maxHeightM, maxTriangles: core.MAX_PARCEL_TRIANGLES }, baseStateHash },
        output: env.ok
          ? { decision: 'APPLY', ops: parsed.ops, clauses: parsed.clauses.map((c) => c.rule), resultStateHash, triangles: env.triangles, maxY: env.maxY }
          : { decision: 'REFUSE', violations: [...new Set(env.violations.map((v) => v.code))], triangles: env.triangles, attemptedOps: parsed.ops.length },
        groundTruth: `v80_remodel_core ${core.REMODEL_CORE_VERSION} (parse→applyOps→validateEnvelope→JCS→SHA-256, replay-verified)`,
      });
    }
  }
  return out;
}

const train = await rows(TRAIN_T, TRAIN_PARCELS, 'train');
const holdout = await rows(HOLD_T, HOLD_PARCELS, 'holdout');
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const trainSet = new Set(train.map((r) => norm(r.instruction) + '|' + r.input.parcelId));
const overlap = holdout.filter((r) => trainSet.has(norm(r.instruction) + '|' + r.input.parcelId)).length;
const instrOverlap = holdout.filter((r) => train.some((t) => norm(t.instruction) === norm(r.instruction))).length;
if (overlap || instrOverlap) throw new Error(`train/holdout overlap ${overlap}/${instrOverlap}`);
fs.mkdirSync(OUT, { recursive: true });
const write = (name, arr) => { const txt = arr.map((r) => JSON.stringify(r)).join('\n') + '\n'; fs.writeFileSync(path.join(OUT, name), txt); return { file: name, rows: arr.length, sha256: crypto.createHash('sha256').update(txt).digest('hex'), verified: arr.filter((r) => r.category === 'REMODEL_BUILD_VERIFIED').length, refusals: arr.filter((r) => r.category !== 'REMODEL_BUILD_VERIFIED').length }; };
const manifest = {
  schema: 'PROVADIA_V80_REMODEL_TRAJECTORY_MANIFEST', adapterId: ADAPTER, coreVersion: core.REMODEL_CORE_VERSION, generatedAtUtc: new Date().toISOString(),
  files: [write('remodel_v80_train.jsonl', train), write('remodel_v80_holdout.jsonl', holdout)],
  disjointness: { holdoutInstructionOverlapWithTrain: instrOverlap, holdoutParcels: HOLD_PARCELS, trainParcels: TRAIN_PARCELS },
  integration: 'NOT yet wired into build_train_holdout_split_v80.mjs (coordinator step): copy remodel_v80_train.jsonl → datasets/train/entity_remodel_studio_v80.jsonl and remodel_v80_holdout.jsonl → datasets/holdout/entity_remodel_studio_v80_holdout.jsonl via an extraAdapters entry that re-runs scripts/build_v80_remodel_trajectories.mjs, then re-run assert_zero_train_holdout_overlap.py.',
  credit: 'A PROVADIA Production.',
};
fs.writeFileSync(path.join(OUT, 'REMODEL_V80_MANIFEST.json'), JSON.stringify(manifest, null, 2));
console.log(JSON.stringify(manifest.files), 'overlap', instrOverlap);
