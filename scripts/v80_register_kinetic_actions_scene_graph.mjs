#!/usr/bin/env node
// PROVADIA v80 — registers the Living Signature deterministic actions in /opt/provadia/data/provadia_entity_scene_graph.sqlite.
// Idempotent: (1) upserts the engine + one entity per kinetic mechanism (CLASS_08), (2) appends SOVEREIGN_KINETIC_MORPH to the
// Model #1 / #2 cyborgs, Ivo and FC-021 companions, (3) appends AWAKEN_SECRET_SECOND_LIFE to WA13 homes.
// Back up the DB first (VACUUM INTO /opt/provadia/backups/code_history/...). Usage: node scripts/v80_register_kinetic_actions_scene_graph.mjs [--out f.json]
// A PROVADIA Production.
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';

const DB = '/opt/provadia/data/provadia_entity_scene_graph.sqlite';
const out = process.argv.includes('--out') ? process.argv[process.argv.indexOf('--out') + 1] : null;
const db = new DatabaseSync(DB);
const now = new Date().toISOString();
const SRC = '/root/provadia-forge/v77-hypercity/v80_kinetic_living_signature.mjs';
const PARENT = JSON.stringify(['M1_4681', 'M2_4682']);
const AWAKEN = 'AWAKEN_SECRET_SECOND_LIFE', MORPH = 'SOVEREIGN_KINETIC_MORPH', CUT = 'KINETIC_CUTAWAY_AND_WING_MORPH', PRESENT = 'PRESENT_PROJECT_IN_3D';
const engineState = { engine: 'deterministic 240 Hz fixed step', easing: '6t^5-15t^4+10t^3', stages: ['PRESENT', 'AWAKEN', 'SEPARATE', 'REVEAL', 'EXPLAIN', 'DEMONSTRATE', 'REASSEMBLE'], restSnap: 'exact', antiPinch: 'single tick 1/240 s abort + auto-reopen', sweptCapsuleMaxSubstepM: 0.08, barrierOpenness: 0.98, reducedMotion: 'instant snap', keys: { K: AWAKEN, M: MORPH }, chat: ['/awaken', '/morph', '/cutaway', '/present'] };
const MECHS = [
  ['CLASS08_V80_KINETIC_BLD_MECH02_UNFOLDING_PAVILION', 'BLD-MECH02-UNFOLDING-PAVILION', { x: -72, z: 214 }, [AWAKEN]],
  ['CLASS08_V80_KINETIC_MON_MECH04_ROTATING_ASTROLABE', 'MON-MECH04-ROTATING-ASTROLABE', { x: 72, z: 214 }, [AWAKEN]],
  ['CLASS08_V80_KINETIC_BLD_MECH08_TRANSFORMATION', 'BLD-MECH08-ARCHITECTURAL-TRANSFORMATION', { x: -72, z: 302 }, [AWAKEN]],
  ['CLASS08_V80_KINETIC_MON_MECH01_PORTAL', 'MON-MECH01-MONUMENTAL-PORTAL', { x: 0, z: 178 }, [AWAKEN]],
  ['CLASS08_V80_KINETIC_BLD_T3_AURELIAN_NEEDLE', 'BLD-T3-AURELIAN-NEEDLE-SECOND-LIFE', { x: 64, z: 398 }, [AWAKEN]],
  ['CLASS08_V80_KINETIC_SANCTUM_T1_PENTHOUSE', 'SANCTUM-T1-PENTHOUSE', { x: 0, y: 292, z: 416.65 }, [AWAKEN]],
  ['CLASS08_V80_KINETIC_SANCTUM_WA13_SALON', 'SANCTUM-WA13-SALON', { x: 12.3, y: 32, z: -242.12 }, [AWAKEN]],
  ['CLASS08_V80_KINETIC_SANCTUM_WA26_SERA_PENTHOUSE', 'SANCTUM-WA26-SERA-PENTHOUSE', { x: -55, y: 32, z: -257.62 }, [AWAKEN]],
  ['CLASS08_V80_KINETIC_SANCTUM_ORBITAL_ARK_SUITE', 'SANCTUM-ORBITAL-ARK-SUITE', { frame: 'V80_ARK_WALKABLE_INTERIORS' }, [AWAKEN]],
  ['CLASS08_V80_KINETIC_BRIDGE_MECH06_NINE_VOUSSOIR', 'BRIDGE-MECH06-NINE-VOUSSOIR', { x: 0, z: 530 }, [AWAKEN]],
  ['CLASS08_V80_KINETIC_PLATFORM_MECH03_GYROSCOPIC', 'PLATFORM-MECH03-GYROSCOPIC', { x: 0, z: 556 }, [AWAKEN]],
  ['CLASS08_V80_KINETIC_HYPER_MECH07_LIVING_SCULPTURE', 'HYPER-MECH07-LIVING-SCULPTURE', { x: 72, z: 302 }, [AWAKEN]],
  ['CLASS08_V80_KINETIC_HYPER_ASTROLABE_7', 'HYPER-ASTROLABE-7', { x: 40, y: 3.2, z: 336 }, [AWAKEN]],
  ['CLASS08_V80_KINETIC_SW336_HULL_CUTAWAY', 'CUTAWAY-KINETIC_SW336_HULL', { x: 0, z: 602 }, [CUT, PRESENT]]
];
const upsert = db.prepare(`INSERT INTO entities (entity_id, entity_class, world_id, building_id, floor_id, current_state_json, deterministic_actions_json, owner_passport, parent_coordinator_json, source_path, verified_at_utc)
  VALUES (?, 'CLASS_08_FUTURE_DYNAMIC_BUILDINGS_VEHICLES_AND_PROPS', 'V77_HYPERCITY', ?, ?, ?, ?, 'HOUSE', ?, ?, ?)
  ON CONFLICT(entity_id) DO UPDATE SET current_state_json=excluded.current_state_json, deterministic_actions_json=excluded.deterministic_actions_json, source_path=excluded.source_path, verified_at_utc=excluded.verified_at_utc`);
const report = { db: DB, at: now, upserted: [], appended: [], skippedAlreadyPresent: [] };
db.exec('BEGIN');
try {
  upsert.run('CLASS08_V80_KINETIC_LIVING_SIGNATURE_ENGINE', 'V80_KINETIC_LIVING_SIGNATURE', null, JSON.stringify(engineState), JSON.stringify([AWAKEN, MORPH, CUT, PRESENT]), PARENT, SRC, now);
  report.upserted.push('CLASS08_V80_KINETIC_LIVING_SIGNATURE_ENGINE');
  for (const [eid, mechId, pos, actions] of MECHS) {
    upsert.run(eid, mechId, pos.y && pos.y > 30 ? 'UPPER' : 'F1', JSON.stringify({ mechanismId: mechId, position: pos, stage: 'PRESENT', openness: 0 }), JSON.stringify(actions), PARENT, SRC, now);
    report.upserted.push(eid);
  }
  const addAction = (where, action) => {
    for (const r of db.prepare(`SELECT entity_id, deterministic_actions_json FROM entities WHERE ${where}`).all()) {
      const list = JSON.parse(r.deterministic_actions_json || '[]');
      if (list.includes(action)) { report.skippedAlreadyPresent.push(`${r.entity_id}:${action}`); continue; }
      list.push(action);
      db.prepare('UPDATE entities SET deterministic_actions_json=?, verified_at_utc=? WHERE entity_id=?').run(JSON.stringify(list), now, r.entity_id);
      report.appended.push(`${r.entity_id}:${action}`);
    }
  };
  addAction(`entity_id IN ('CLASS07_V80_FLAGSHIP_M1_CYBORG','CLASS07_V80_FLAGSHIP_M2_CYBORG','CLASS07_AGENT_IVO_V44_PALM_SCANNER') OR entity_id LIKE 'CLASS07_V80_FC021_%' OR entity_id LIKE 'CLASS07_AGENT_FC021_%' OR entity_id LIKE 'CLASS07_V80_FLAGSHIP_IVO%'`, MORPH);
  addAction(`entity_id LIKE 'CLASS06_WA13_HOME_%'`, AWAKEN);
  db.exec('COMMIT');
} catch (e) { db.exec('ROLLBACK'); console.error(e); process.exit(1); }
report.verify = {
  engine: db.prepare("SELECT deterministic_actions_json FROM entities WHERE entity_id='CLASS08_V80_KINETIC_LIVING_SIGNATURE_ENGINE'").get()?.deterministic_actions_json,
  withAwaken: db.prepare("SELECT count(*) c FROM entities WHERE deterministic_actions_json LIKE '%AWAKEN_SECRET_SECOND_LIFE%'").get().c,
  withMorph: db.prepare("SELECT count(*) c FROM entities WHERE deterministic_actions_json LIKE '%SOVEREIGN_KINETIC_MORPH%'").get().c,
  totalEntities: db.prepare('SELECT count(*) c FROM entities').get().c
};
if (out) fs.writeFileSync(out, JSON.stringify(report, null, 2));
console.log(JSON.stringify({ upserted: report.upserted.length, appended: report.appended.length, skipped: report.skippedAlreadyPresent.length, verify: report.verify }));
