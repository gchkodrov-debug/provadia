#!/usr/bin/env node
// PROVADIA v80 — assembles proofs/v80/V80_LIVING_SIGNATURE_SECRET_SECOND_LIFE_AND_KINETIC_MORPH_PROOF_2026-12-24.json
// from receipts produced by code that actually ran (unit tests, headless runs, lexical gate, Khronos validator,
// frozen-file verifiers, scene-graph registration). Nothing is hard-coded as PASS: every verdict is computed here.
// Usage: node scripts/v80_build_kinetic_proof.mjs --desktop d.json --mobile m.json --present p.json [--present2 p2.json]
// A PROVADIA Production.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

const ROOT = '/root/provadia-forge';
const arg = (k) => { const i = process.argv.indexOf(k); return i > -1 ? process.argv[i + 1] : null; };
const readJ = (f) => { try { return f ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; } catch (e) { return { readError: String(e.message) }; } };
const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const OUT = path.join(ROOT, 'proofs/v80/V80_LIVING_SIGNATURE_SECRET_SECOND_LIFE_AND_KINETIC_MORPH_PROOF_2026-12-24.json');

// 1. unit tests (re-run now)
const UT = path.join(ROOT, 'proofs/v80/kinetic_engine_unit_test_results_2026-12-24.json');
const ut = spawnSync('node', [path.join(ROOT, 'scripts/v80_kinetic_engine_unit_test.mjs'), '--out', UT], { encoding: 'utf8' });
const unit = readJ(UT);

// 2. lexical purity gate (scope = this lane's files; whole repo = informational)
const SCOPE = ['v77-hypercity/v80_kinetic_living_signature.mjs', 'v77-hypercity/v80_kinetic_engine_core.mjs', 'scripts/v80_kinetic_engine_unit_test.mjs', 'scripts/v80_kinetic_headless_proof.mjs', 'scripts/v80_lexical_purity_gate.mjs', 'scripts/v80_register_kinetic_actions_scene_graph.mjs', 'scripts/v80_build_kinetic_proof.mjs', 'assets/g_a1_06', 'assets/v80_kinetic', 'v72_organism/runtime/PROVADIA_V80_KINETIC_LIVING_SIGNATURE_RULES.txt'];
const LEX_SCOPE = path.join(ROOT, 'proofs/v80/kinetic_lexical_purity_gate_scope_2026-12-24.json');
const LEX_ALL = path.join(ROOT, 'proofs/v80/kinetic_lexical_purity_gate_whole_repo_2026-12-24.json');
const g1 = spawnSync('node', [path.join(ROOT, 'scripts/v80_lexical_purity_gate.mjs'), '--scope', ...SCOPE, '--out', LEX_SCOPE], { encoding: 'utf8', cwd: ROOT });
const g2 = spawnSync('node', [path.join(ROOT, 'scripts/v80_lexical_purity_gate.mjs'), '--out', LEX_ALL], { encoding: 'utf8', cwd: ROOT });
const lexScope = readJ(LEX_SCOPE), lexAll = readJ(LEX_ALL);

// 3. assets + sha256 + Khronos glTF validator
const GV = '/root/.gemini/antigravity-cli/brain/96028728-4c6b-4015-ae2f-1cee8207f07a/scratch/npm/node_modules/gltf-validator';
let validator = null; try { validator = createRequire(import.meta.url)(GV); } catch (_) { validator = null; }
const driveSums = Object.fromEntries(fs.readFileSync(path.join(ROOT, 'assets/g_a1_06/G_A1_06_SHA256SUMS.txt'), 'utf8').split(/\r?\n/).filter(Boolean).map((l) => { const [h, f] = l.trim().split(/\s+/); return [path.basename(f), h]; }));
const assets = [];
for (const dir of ['assets/g_a1_06', 'assets/v80_kinetic']) {
  for (const f of fs.readdirSync(path.join(ROOT, dir)).sort()) {
    const abs = path.join(ROOT, dir, f); if (!fs.statSync(abs).isFile()) continue;
    const a = { file: `${dir}/${f}`, bytes: fs.statSync(abs).size, sha256: sha(abs) };
    if (driveSums[f]) a.matchesRecoveredSha256Sums = driveSums[f] === a.sha256;
    if (f.endsWith('.glb') && validator) {
      const r = await validator.validateBytes(new Uint8Array(fs.readFileSync(abs)), { maxIssues: 200 });
      const codes = {}; r.issues.messages.filter((m) => m.severity === 0).forEach((m) => { codes[m.code] = (codes[m.code] || 0) + 1; });
      a.khronosValidator = { version: r.validatorVersion, numErrors: r.issues.numErrors, numWarnings: r.issues.numWarnings, numInfos: r.issues.numInfos, errorCodes: codes, valid: r.issues.numErrors === 0 };
    }
    assets.push(a);
  }
}

// 4. headless runs
const desktop = readJ(arg('--desktop')), mobile = readJ(arg('--mobile')), present = readJ(arg('--present')), present2 = readJ(arg('--present2'));
const classes = {};
for (const r of (desktop && desktop.reassembly25) || []) {
  const k = r.cls || r.expectedClass; (classes[k] = classes[k] || []).push(r);
}
const reassemblyByClass = Object.fromEntries(Object.entries(classes).map(([k, list]) => {
  const ok = list.filter((r) => r.ok);
  return [k, {
    objectsTested: list.length, objectsMeasured: ok.length,
    maxLocalErrorAfter25Cycles: ok.length ? Math.max(...ok.map((r) => r.maxLocalErrorAfterSnap)) : null,
    maxWorldMatrixErrorAfter25Cycles: ok.length ? Math.max(...ok.map((r) => r.maxWorldMatrixError)) : null,
    under1e6: ok.length ? ok.every((r) => r.maxLocalErrorAfterSnap < 1e-6 && r.maxWorldMatrixError < 1e-6) : false,
    notMeasured: list.filter((r) => !r.ok).map((r) => ({ id: r.id, reason: r.error })),
    objects: list
  }];
}));

// 5. frozen files
const fz = spawnSync('node', [path.join(ROOT, 'scripts/verify_17_frozen_files.mjs')], { encoding: 'utf8', cwd: ROOT });
let frozen = null; try { const j = JSON.parse(fz.stdout); frozen = { frozenFilesInLock: j.frozenFilesInLock, checks: j.checks, failures: j.failures, zeroDrift: j.zeroDrift, verifiedAtUtc: j.verifiedAtUtc }; } catch (_) { frozen = { raw: fz.stdout.slice(0, 400) }; }
const bw = spawnSync('node', ['/opt/provadia/verify_blueprint_wall.mjs'], { encoding: 'utf8' });
let wall = null; try { const j = JSON.parse(bw.stdout); wall = { ok: j.ok, failures: j.failures, worldsVerifiedCount: j.worldsVerifiedCount }; } catch (_) { wall = { raw: bw.stdout.slice(0, 300) }; }

const sg = readJ(path.join(ROOT, 'proofs/v80/kinetic_scene_graph_registration_2026-12-24.json'));
const errs = (r) => r ? { consoleErrorsTotal: r.consoleErrors?.length ?? null, consoleErrorsFromKineticModule: r.consoleErrorsFromKineticModule ?? null, pageErrorsFromKineticModule: r.pageErrorsFromKineticModule ?? null, kineticModuleWarnings: r.consoleWarningsKinetic?.length ?? null, kineticInternalErrors: r.kineticStats?.errors || null, rafFps: r.rafFps ?? null, moduleFps: r.kineticStats?.fps?.value ?? null, fpsAfterTests: r.fpsAfterTests ?? null, loaderSlot: r.loaderSlot || null, timedOut: !!r.timedOut, fatal: r.fatal || null } : null;

const proof = {
  schema: 'provadia.v80.living_signature_kinetic_proof.v1',
  title: 'PROVADIA Living Signature — Secret Second Life [K] · Sovereign Kinetic Morph [M] · ?present=<projectId>',
  generatedAtUtc: new Date().toISOString(), spendUsd: 0,
  files: ['v77-hypercity/v80_kinetic_living_signature.mjs', 'v77-hypercity/v80_kinetic_engine_core.mjs', 'scripts/v80_kinetic_engine_unit_test.mjs', 'scripts/v80_kinetic_headless_proof.mjs', 'scripts/v80_lexical_purity_gate.mjs', 'scripts/v80_lexical_purity_denylist.json', 'scripts/v80_register_kinetic_actions_scene_graph.mjs', 'scripts/v80_build_kinetic_proof.mjs', 'v72_organism/runtime/PROVADIA_V80_KINETIC_LIVING_SIGNATURE_RULES.txt'].map((f) => ({ file: f, sha256: fs.existsSync(path.join(ROOT, f)) ? sha(path.join(ROOT, f)) : null })),
  unitTests: unit ? { passed: unit.passed, total: unit.total, failures: unit.failures, exitCode: ut.status, reassemblyAfter25Cycles: unit.reassemblyAfter25Cycles, antiPinch: unit.tests.filter((t) => /anti_pinch/.test(t.name)), reducedMotion: unit.tests.filter((t) => /reduced_motion/.test(t.name)), sweptCapsule: unit.tests.filter((t) => /swept/.test(t.name)), carry: unit.tests.filter((t) => /carry/.test(t.name)), file: path.relative(ROOT, UT) } : null,
  liveWorldReassemblyAfter25CyclesByClass: reassemblyByClass,
  liveSafety: desktop ? { antiPinch: desktop.antiPinchLive, reducedMotion: desktop.reducedMotionLive, sweptCapsuleWhileBridgeClosed: desktop.sweptCapsuleClosed, recovery: desktop.recovery } : null,
  liveControls: desktop ? { keyK: desktop.keyK, keyM: desktop.keyM, keyMStates: desktop.keyMStates, chatHook: desktop.chatHook, presentLink: desktop.presentLink } : null,
  presentMode: { run1: present ? { present: present.present, later: present.present2, banner: present.presentBanner, flag: present.presentModeFlag, shots: present.shots, ...errs(present) } : null, run2: present2 ? { present: present2.present, later: present2.present2, banner: present2.presentBanner, shots: present2.shots, ...errs(present2) } : null },
  consoleAndFps: { desktop1920x1080: errs(desktop), mobile390x844: errs(mobile) },
  solverTelemetry: desktop?.kineticStats?.solverCalls || null,
  screenshots: { desktop: desktop?.shots || [], mobile: mobile?.shots || [], present: present?.shots || [], sets: desktop?.shotSets?.map((s) => ({ cls: s.cls, id: s.id, mid: s.mid, settled: s.settled })) || [] },
  lexicalPurityGate: { gates: ['PG-019', 'PG-029'], scope: lexScope && { pass: lexScope.pass, filesScanned: lexScope.filesScanned, totalHits: lexScope.totalHits, exitCode: g1.status, file: path.relative(ROOT, LEX_SCOPE) }, wholeRepoInformational: lexAll && { pass: lexAll.pass, filesScanned: lexAll.filesScanned, totalHits: lexAll.totalHits, filesWithHits: lexAll.filesWithHits, exitCode: g2.status, topFiles: lexAll.topFiles.slice(0, 15), file: path.relative(ROOT, LEX_ALL) } },
  assets,
  assetNotes: ['8 MECH GLBs downloaded from Drive folder G-A1-06 (1GjtNw2b7evXYqMv4nu_K5Werj3oLEiss); sha256 compared with the recovered G_A1_06_SHA256SUMS.txt.', 'Lab page + engineering manual: one external personal name replaced by "classical" (lexical purity); the Drive originals are retained outside the repo.', 'SW336_hull_L60_B11.glb copied from proofs/v80 (SW-336 lane output) for the naval cutaway subject.'],
  sceneGraph: sg ? { upserted: sg.upserted.length, appended: sg.appended, verify: sg.verify, backup: 'VACUUM INTO /opt/provadia/backups/code_history/provadia_entity_scene_graph.sqlite.bak_<UTC>' } : null,
  frozen: { verify17: frozen, blueprintWall: wall },
  verdicts: {}
};
const v = proof.verdicts;
v.unitTestsAllPass = !!unit && unit.failures === 0;
v.liveReassemblyUnder1e6AllMeasuredClasses = Object.values(reassemblyByClass).length > 0 && Object.values(reassemblyByClass).every((c) => c.objectsMeasured === 0 || c.under1e6);
v.liveAntiPinchAllPass = !!desktop && Array.isArray(desktop.antiPinchLive) && desktop.antiPinchLive.length > 0 && desktop.antiPinchLive.every((r) => r.ok);
v.liveReducedMotionPass = !!desktop?.reducedMotionLive?.ok;
v.zeroKineticConsoleErrorsDesktop = desktop ? desktop.consoleErrorsFromKineticModule === 0 && desktop.pageErrorsFromKineticModule === 0 : null;
v.zeroKineticConsoleErrorsMobile = mobile ? mobile.consoleErrorsFromKineticModule === 0 && mobile.pageErrorsFromKineticModule === 0 : null;
v.fpsAboveZero = !!desktop && desktop.rafFps > 0 && (!mobile || mobile.rafFps > 0);
v.lexicalPurityScopePass = !!lexScope?.pass;
v.frozenZeroDrift = frozen?.failures === 0 && frozen?.zeroDrift === true && Array.isArray(wall?.failures) && wall.failures.length === 0;
v.allGlbsMatchRecoveredSha = assets.filter((a) => a.file.includes('MECH')).every((a) => a.matchesRecoveredSha256Sums === true);
fs.writeFileSync(OUT, JSON.stringify(proof, null, 2));
console.log(JSON.stringify(v, null, 1)); console.log('wrote', OUT);
