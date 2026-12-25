#!/usr/bin/env node
// PROVADIA v80 — unit tests for v77-hypercity/v80_kinetic_engine_core.mjs using the repo's real three.js build.
// Every number written to the results JSON is computed here. A PROVADIA Production.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from '../three/build/three.module.js';
import {
  KineticRig, KineticMechanism, quintic, FIXED_DT, sweepCapsule, carryOnDeck, resolveSafeRecoveryPose,
  occupies, barrierActive, parsePresentParam, buildPresentLink, CEREMONY_TIMING, breathing, transformError
} from '../v77-hypercity/v80_kinetic_engine_core.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = process.argv.includes('--out') ? process.argv[process.argv.indexOf('--out') + 1] : path.join(ROOT, 'proofs/v80/kinetic_engine_unit_test_results_2026-12-24.json');

// Deterministic LCG (no Math.random anywhere in the tests).
let seed = 0x80a11;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const results = { schema: 'provadia.v80.kinetic_unit_tests.v1', threeRevision: THREE.REVISION, startedAtUtc: new Date().toISOString(), tests: [], reassemblyAfter25Cycles: {} };
let failures = 0;
function record(name, pass, detail) { results.tests.push({ name, pass: !!pass, ...detail }); if (!pass) failures++; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}  ${JSON.stringify(detail).slice(0, 220)}`); }

// ---- 1. quintic easing ----------------------------------------------------------------------
{
  const h = 1e-6; const d0 = (quintic(h) - quintic(0)) / h; const d1 = (quintic(1) - quintic(1 - h)) / h;
  const ok = quintic(0) === 0 && quintic(1) === 1 && Math.abs(quintic(0.5) - 0.5) < 1e-15 && Math.abs(d0) < 1e-9 && Math.abs(d1) < 1e-5;
  record('quintic_6t5_15t4_10t3_endpoints_and_zero_velocity', ok, { q0: quintic(0), q05: quintic(0.5), q1: quintic(1), slopeAt0: d0, slopeAt1: d1 });
}

// ---- helpers --------------------------------------------------------------------------------
function randomRest(o) {
  o.position.set((rnd() - 0.5) * 20, rnd() * 10, (rnd() - 0.5) * 20);
  o.quaternion.setFromEuler(new THREE.Euler(rnd() * 6.28, rnd() * 6.28, rnd() * 6.28));
  const s = 0.5 + rnd(); o.scale.set(s, s, s);
}
function buildClass(kind, nParts) {
  const root = new THREE.Group(); randomRest(root);
  const parts = []; let parent = root;
  for (let i = 0; i < nParts; i++) {
    const g = kind === 'cyborgBones' ? new THREE.Bone() : new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1));
    randomRest(g); (kind === 'cyborgBones' || i % 3 === 0 ? parent : root).add(g); parts.push(g);
    if (kind === 'cyborgBones') parent = g; // bone chain hierarchy
  }
  root.updateMatrixWorld(true);
  const restWorld = parts.map((p) => p.matrixWorld.clone());
  const rig = new KineticRig();
  parts.forEach((p, i) => rig.add({ obj: p, offset: [(rnd() - 0.5) * 6, rnd() * 4, (rnd() - 0.5) * 6], axis: [rnd(), rnd(), rnd()], angle: (rnd() - 0.5) * 3, scale: 0.8 + rnd() * 0.4, window: [i / (nParts * 2), Math.min(1, 0.5 + i / (nParts * 2))], arc: rnd() * 2 }));
  return { root, parts, rig, restWorld };
}
function worldErr(cls) {
  cls.root.updateMatrixWorld(true); let m = 0;
  cls.parts.forEach((p, i) => { const a = p.matrixWorld.elements, b = cls.restWorld[i].elements; for (let k = 0; k < 16; k++) m = Math.max(m, Math.abs(a[k] - b[k])); });
  return m;
}
const dtSeq = [1 / 60, 1 / 144, 1 / 30, 0.0213, 1 / 240, 0.05, 1 / 90]; // irregular frame times

// ---- 2. 25-cycle reassembly per object class --------------------------------------------------
const classes = { building: 24, interiorSanctum: 18, bridge9Voussoir: 9, floatingPlatform: 12, vehicleCutaway: 16, orbitalStation: 20, cyborgBones: 22, hyperObject: 7 };
for (const [kind, n] of Object.entries(classes)) {
  const cls = buildClass(kind, n);
  const mech = new KineticMechanism({ id: kind, rig: cls.rig });
  let di = 0, maxMidSep = 0, worstPreSnap = 0, worstPost = 0, worstWorld = 0;
  for (let c = 0; c < 25; c++) {
    mech.open(); let guard = 0;
    while (mech.openness < 1 && guard++ < 100000) mech.step(dtSeq[di++ % dtSeq.length]);
    for (const p of cls.rig.parts) maxMidSep = Math.max(maxMidSep, transformError(p.obj, p.rest).positionM);
    mech.close(); guard = 0;
    while (mech.t > 0 && guard++ < 100000) mech.step(dtSeq[di++ % dtSeq.length]);
    worstPreSnap = Math.max(worstPreSnap, mech.lastPreSnapResidual.positionM, mech.lastPreSnapResidual.quaternion, mech.lastPreSnapResidual.scale);
    const post = cls.rig.maxError(); worstPost = Math.max(worstPost, post.positionM, post.quaternion, post.scale);
    worstWorld = Math.max(worstWorld, worldErr(cls));
  }
  const entry = { parts: n, cycles: mech.cycles, ticks: mech.tick, maxSeparationWhileOpenM: +maxMidSep.toFixed(4), maxLocalErrorAfterSnap: worstPost, maxPreSnapAnalyticResidual: worstPreSnap, maxWorldMatrixErrorAfter25Cycles: worstWorld };
  results.reassemblyAfter25Cycles[kind] = entry;
  record(`reassembly_25_cycles_${kind}`, mech.cycles === 25 && worstPost < 1e-6 && worstWorld < 1e-6 && maxMidSep > 0.1, entry);
}

// ---- 3. anti-pinch single-tick abort + auto-reopen --------------------------------------------
{
  const cls = buildClass('interiorSanctum', 6);
  const volume = { minX: -1, maxX: 1, minY: 0, maxY: 3, minZ: -1, maxZ: 1 };
  const player = { x: 10, y: 0, z: 10 };
  const mech = new KineticMechanism({ id: 'pinch', rig: cls.rig, closingVolumeOccupied: () => occupies(player, [volume]) });
  mech.open(); while (mech.openness < 1) mech.step(1 / 60);
  mech.close(); for (let i = 0; i < 240; i++) mech.step(FIXED_DT); // 1 s of closing
  const tBefore = mech.t; const opBefore = mech.openness;
  player.x = 0; player.z = 0; // walks into the closing volume
  const tickAtEntry = mech.tick; mech.step(FIXED_DT);
  const abortedWithinTicks = mech.lastPinchTick - tickAtEntry;
  const closingAfter = mech.closing; const tAfter = mech.t;
  for (let i = 0; i < 240; i++) mech.step(FIXED_DT);
  const reopened = mech.t > tAfter && !mech.closing;
  record('anti_pinch_single_tick_abort_and_auto_reopen', abortedWithinTicks === 1 && closingAfter === false && tAfter === tBefore && reopened, { tickAtEntry, abortTick: mech.lastPinchTick, abortedWithinTicks, opennessAtEntry: opBefore, tAfterAbort: tAfter, tAfter1s: mech.t, reopened, pinchAborts: mech.pinchAborts });
  // refusal at request time
  const r = mech.close();
  record('anti_pinch_close_request_refused_while_occupied', r.refused === 'ANTI_PINCH_OCCUPIED' && !mech.closing, { refused: r.refused || null });
  // companion leaves -> closes fully and exactly
  player.x = 10; mech.close(); let g = 0; while (mech.t > 0 && g++ < 10000) mech.step(1 / 60);
  const e = cls.rig.maxError();
  record('anti_pinch_close_completes_after_volume_clears', mech.t === 0 && e.positionM === 0 && e.quaternion === 0, { cycles: mech.cycles, errorAfter: e });
}

// ---- 4. prefers-reduced-motion instant snap ---------------------------------------------------
{
  const cls = buildClass('building', 8);
  let occupied = false;
  const mech = new KineticMechanism({ id: 'rm', rig: cls.rig, reducedMotion: true, closingVolumeOccupied: () => occupied });
  const s1 = mech.open();
  const s2 = mech.close(); const e = cls.rig.maxError();
  mech.open(); occupied = true; const s3 = mech.close(); occupied = false;
  record('reduced_motion_instant_open_and_exact_snap_close', s1.openness === 1 && s1.tick === 0 && s2.openness === 0 && e.positionM === 0 && e.quaternion === 0 && e.scale === 0 && s3.refused === 'ANTI_PINCH_OCCUPIED', { openAfterZeroTicks: s1.openness, ticksUsed: s1.tick, closeAfterZeroTicks: s2.openness, errorAfterSnap: e, occupiedCloseRefused: s3.refused || null });
}

// ---- 5. swept capsule: no tunnelling through a 5 cm wall at 120 m/s ---------------------------
{
  const wall = { minX: 2, maxX: 2.05, minY: 0, maxY: 4, minZ: -5, maxZ: 5 };
  const res = sweepCapsule({ x: 0, y: 0, z: 0 }, { x: 2, y: 0, z: 0 }, [wall]);
  const fast = sweepCapsule({ x: 0, y: 0, z: 0 }, { x: 6, y: 0, z: 0 }, [wall]);
  record('swept_capsule_substeps_le_0p08m_no_tunnel', fast.blocked && fast.x < 2 - 0.4 + 1e-9 && fast.maxSubstepM <= 0.08 && res.blocked, { attemptedM: 6, stoppedAtX: +fast.x.toFixed(4), substeps: fast.substeps, maxSubstepM: +fast.maxSubstepM.toFixed(5) });
}

// ---- 6. zero-slip passenger carry ------------------------------------------------------------
{
  let deck = { x: 0, y: 3, z: 0 }; let player = { x: 0.7, y: 3, z: -0.4 };
  const rel0 = { x: player.x - deck.x, y: player.y - deck.y, z: player.z - deck.z };
  let maxSlip = 0;
  for (let i = 1; i <= 2400; i++) {
    const th = i * FIXED_DT; const nd = { x: 8 * Math.sin(th * 0.4), y: 3 + 1.5 * Math.sin(th * 0.9), z: 6 * Math.cos(th * 0.3) - 6 };
    const box = { minX: deck.x - 2, maxX: deck.x + 2, minZ: deck.z - 2, maxZ: deck.z + 2, maxY: deck.y };
    player = carryOnDeck(player, box, { dx: nd.x - deck.x, dy: nd.y - deck.y, dz: nd.z - deck.z }); deck = nd;
    maxSlip = Math.max(maxSlip, Math.hypot(player.x - deck.x - rel0.x, player.y - deck.y - rel0.y, player.z - deck.z - rel0.z));
  }
  record('zero_slip_passenger_carry_10s_at_240hz', maxSlip < 1e-9, { ticks: 2400, maxSlipM: maxSlip });
}

// ---- 7. safe recovery pose ---------------------------------------------------------------------
{
  const sanctum = { minX: -3, maxX: 3, minY: 0, maxY: 3, minZ: -3, maxZ: 3 };
  const safePose = { x: 0, y: 0, z: 8 };
  const a = resolveSafeRecoveryPose({ x: 0, y: 0, z: 0 }, { openness: 0, sealedInterior: sanctum, safePose });
  const b = resolveSafeRecoveryPose({ x: 0, y: 0, z: 0 }, { openness: 1, sealedInterior: sanctum, safePose });
  const c = resolveSafeRecoveryPose({ x: 50, y: 0, z: 0 }, { openness: 0.5, isOverAbyss: (x) => x > 40, safePose });
  const d = resolveSafeRecoveryPose(null, { safePose });
  record('resolve_safe_recovery_pose', a.relocated && !b.relocated && c.relocated && d.relocated, { sealed: a.reason, open: b.reason, abyss: c.reason, corrupt: d.reason });
}

// ---- 8. barriers until openness >= 0.98 ------------------------------------------------------
record('bridge_barrier_solid_until_0p98', barrierActive(0) && barrierActive(0.979999) && !barrierActive(0.98) && !barrierActive(1), { at0: barrierActive(0), at0_979999: barrierActive(0.979999), at0_98: barrierActive(0.98) });

// ---- 9. determinism -------------------------------------------------------------------------
{
  const run = () => { seed = 777; const cls = buildClass('vehicleCutaway', 10); const m = new KineticMechanism({ id: 'det', rig: cls.rig }); m.open(); for (let i = 0; i < 500; i++) m.step(dtSeq[i % 7]); return JSON.stringify(cls.parts.map((p) => [p.position.toArray(), p.quaternion.toArray()])) + m.tick; };
  const a = run(), b = run();
  record('deterministic_replay_identical', a === b, { bytes: a.length });
}

// ---- 10. present param & breathing -----------------------------------------------------------
{
  const p1 = parsePresentParam('?present=AEROSPACE:shuttle-7'); const p2 = parsePresentParam('?present=SW-336'); const p3 = parsePresentParam('?present=<script>');
  const link = buildPresentLink('https://provadiacoin.com', 'NAVAL_SUBMERSIBLE:SW-336');
  const b0 = breathing(0), b1 = breathing(240 * 4);
  record('present_param_parse_and_link', p1.profileKey === 'AEROSPACE' && p1.subject === 'shuttle-7' && p2.profileKey === 'NAVAL_SUBMERSIBLE' && p3.projectId === 'script' && p1.readOnly && link.endsWith('?present=NAVAL_SUBMERSIBLE%3ASW-336'), { p1, p2: p2.profileKey, p3: p3.projectId, link });
  record('accordion_breathing_ccw', b0.spread === 0 && Math.abs(b1.spread - 1) < 1e-12 && b1.yawRad > 0, { spreadAt0: b0.spread, spreadAtHalf: b1.spread, yawAtHalfRad: b1.yawRad });
}

results.timing = CEREMONY_TIMING;
results.failures = failures; results.total = results.tests.length; results.passed = results.total - failures;
results.finishedAtUtc = new Date().toISOString();
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(results, null, 2));
console.log(`\n${results.passed}/${results.total} passed -> ${OUT}`);
process.exit(failures ? 1 : 0);
