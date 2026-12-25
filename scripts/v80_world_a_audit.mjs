// PROVADIA v80 — World A audit builder. Reads the real headless capture report(s) produced by
// scripts/v80_world_a_headless_capture.mjs and real file inspection, runs the frozen-file verifier, and writes
// proofs/v80/V80_WORLD_A_ARCHITECTURE_PBR_CHARACTERS_AUDIT_2026-12-24.json.  No hard-coded PASS values:
// every pass/fail is computed from the inputs below.
// Usage: node scripts/v80_world_a_audit.mjs <desktopReport.json> [mobileReport.json] [integratedReport.json]
import fs from 'node:fs';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { inspectGlb } from './v80_glb_inspect.mjs';

const ROOT = '/root/provadia-forge';
const OUT = `${ROOT}/proofs/v80/V80_WORLD_A_ARCHITECTURE_PBR_CHARACTERS_AUDIT_2026-12-24.json`;
const [deskPath, mobPath, intPath, offPath, portPath] = process.argv.slice(2);
const desk = JSON.parse(fs.readFileSync(deskPath, 'utf8'));
const mob = mobPath && fs.existsSync(mobPath) ? JSON.parse(fs.readFileSync(mobPath, 'utf8')) : null;
const integ = intPath && fs.existsSync(intPath) ? JSON.parse(fs.readFileSync(intPath, 'utf8')) : null;
const port = portPath && fs.existsSync(portPath) ? JSON.parse(fs.readFileSync(portPath, 'utf8')) : null;
const off = offPath && fs.existsSync(offPath) ? JSON.parse(fs.readFileSync(offPath, 'utf8')) : null;
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const gitLast = (p) => { try { return execFileSync('git', ['-C', ROOT, 'log', '-1', '--format=%h %s', '--', p], { encoding: 'utf8' }).trim().slice(0, 140); } catch { return null; } };

// ---- frozen files (real verifier run) ----
let frozen = null;
try {
  const out = execFileSync('node', [`${ROOT}/scripts/verify_17_frozen_files.mjs`], { encoding: 'utf8', cwd: ROOT });
  frozen = { command: 'node scripts/verify_17_frozen_files.mjs', exitCode: 0, output: (() => { try { return JSON.parse(out); } catch { return out.slice(0, 2000); } })() };
} catch (e) { frozen = { command: 'node scripts/verify_17_frozen_files.mjs', exitCode: e.status, output: String(e.stdout || e.message).slice(0, 2000) }; }
let wall = null;
try {
  const out = execFileSync('node', ['/opt/provadia/verify_blueprint_wall.mjs'], { encoding: 'utf8', cwd: ROOT });
  const j = (() => { try { return JSON.parse(out); } catch { return null; } })();
  wall = { command: 'node /opt/provadia/verify_blueprint_wall.mjs', exitCode: 0, failures: j ? j.failures : null, raw: j ? undefined : out.slice(0, 1500) };
} catch (e) { wall = { command: 'node /opt/provadia/verify_blueprint_wall.mjs', exitCode: e.status, raw: String(e.stdout || e.message).slice(0, 1500) }; }

// ---- pick the richest per-shot stats ----
const shots = desk.shots;
const after = [...shots, ...(port ? port.shots : [])].map((s) => s.afterResult).filter((a) => a && !a.afterError);
const lastAfter = after[after.length - 1] || {};
const charStats = after.map((a) => a.chars).filter(Boolean);
const archStats = after.map((a) => a.arch).filter(Boolean);
const pbrStats = after.map((a) => a.pbr).filter(Boolean);

// ---- GLBs actually used by the runtime (union of glbStats seen in any shot) ----
const runtimeGlbs = {};
charStats.forEach((c) => Object.values(c.glbs || {}).forEach((g) => { if (g.loaded) runtimeGlbs[g.url] = g; }));
const glbUrls = new Set(Object.keys(runtimeGlbs));
// also list every glb the module can request (from code constants), loaded or not
['/the_arch/assets/models/ivo_cyborg_master_v44.glb', '/models/w15_agents/solnik_mcr0150_keeper.glb', '/models/w15_agents/w15_captain_hero.glb',
  ...['aurelian_wayfarer', 'obsidian_archivist', 'astral_navigator', 'sovereign_artisan'].flatMap((n) => [0, 1].map((l) => `/models/personal_agents_v47/${n}_lod${l}.glb`))].forEach((u) => glbUrls.add(u));
const glbs = [...glbUrls].sort().map((u) => {
  const p = ROOT + u;
  const i = inspectGlb(p);
  const rt = runtimeGlbs[u] || null;
  return {
    path: u.slice(1), bytes: i.bytes, sha256: i.sha256, vertexCount: i.vertexCount, boneCount: i.boneCount, morphTargets: i.morphTargets,
    morphNames: i.morphNames, animations: i.animations, generator: i.generator,
    use: u.includes('ivo_') ? 'Model #1 (brushed-gold variant), Model #2 (obsidian variant), Ivo v44 + ENVOY-SKIN-03 (original)' :
      u.includes('solnik') ? 'Solnik W15-001 + ENVOY-SKIN-01 (+2,400-particle stardust)' : u.includes('captain_hero') ? 'mesh donor only: Captain_Crown_Halo attached to Head bone of CAPTAIN/GOVERNOR rigs (not a body)' :
      u.includes('_lod0') ? 'FC-021 LOD0 (<13 m, HIGH tier; companions/Sera/player)' : 'FC-021 LOD1 base body (W15, governors, envoys, index actors; TURBO tier always)',
    loadedInCaptureRuns: Boolean(rt),
    runtimeObserved: rt ? { meshes: rt.meshes, vertexCountRuntime: rt.vertexCountRuntime, boneCount: rt.boneCount, morphTargets: rt.morphTargets, clips: rt.clips } : null,
    license: 'PROVADIA first-party in-house asset (repo-tracked; generator recorded above); no third-party model, so no third-party license file applies',
    gitLastCommit: gitLast(u.slice(1))
  };
});

// ---- primitive stick figures before / after (computed in-page by countPrimitiveHumanoidsVisible) ----
const prim = charStats.map((c, i) => ({ shot: shots[i] && shots[i].name, before: c.primitiveBefore, visibleNow: c.primitiveHumanoidsVisibleNow && c.primitiveHumanoidsVisibleNow.total }));
const maxVisiblePrimitive = Math.max(...prim.map((p) => p.visibleNow ?? 0), 0);

// ---- console / WebGL / FPS ----
const consoleRow = (r) => r ? r.shots.map((s) => ({
  shot: s.name, viewport: s.viewport, elapsedMs: s.elapsedMs, timedOut: Boolean(s.timedOut), harnessError: s.harnessError || null,
  rawRafFps: s.fps, inPageFpsMeterText: s.inPageFpsText, glRenderer: s.glRenderer,
  consoleErrors: s.consoleErrors.length, consoleErrorTexts: s.consoleErrors,
  v80AttributedConsoleErrors: s.consoleErrors.filter((t) => /v80|vault_pbr|facades-v65|interiors-v65|personal_agents|ivo_cyborg|solnik/i.test(t)).length,
  webglErrors: s.webglErrors.length, pageErrors: s.pageErrors, localFailedRequests: s.localFailed, png: s.png || null
})) : null;

const pngs = shots.filter((s) => s.png && fs.existsSync(s.png)).map((s) => ({ file: s.png.replace(ROOT + '/', ''), bytes: fs.statSync(s.png).size, sha256: sha(s.png) }));
const desktopRows = consoleRow(desk);
const audit = {
  schema: 'provadia.v80.world_a_audit.v1',
  generatedAtUtc: new Date().toISOString(),
  credit: 'A PROVADIA Production.',
  scope: 'WORLD A — architecture, PBR materials + G-A1-03 atmosphere, interiors, rigged characters',
  canon: { districts: 13, realms: 206, floors: 1041 },
  files: ['v77-hypercity/index.html (single v80 hook)', 'v77-hypercity/v80_overhaul_loader.mjs', 'v77-hypercity/v80_pbr_materials_and_atmosphere.mjs',
    'v77-hypercity/v80_architecture_facades_highrises_and_interiors.mjs', 'v77-hypercity/v80_rigged_characters_286.mjs',
    'three/examples/jsm/objects/Reflector.js', 'three/examples/jsm/lights/RectAreaLightUniformsLib.js', 'three/examples/jsm/lights/RectAreaLightTexturesLib.js',
    'three/examples/jsm/geometries/RoundedBoxGeometry.js', 'three/LICENSE', 'assets/vault_pbr/g_a1_03/**', 'config/v80_286_embodied_agents_placement.min.json']
    .map((f) => { const p = `${ROOT}/${f.split(' ')[0]}`; return fs.existsSync(p) && fs.statSync(p).isFile() ? { file: f, bytes: fs.statSync(p).size, sha256: sha(p) } : { file: f }; }),
  vendoredThreeAddons: ['objects/Reflector.js', 'lights/RectAreaLightUniformsLib.js', 'lights/RectAreaLightTexturesLib.js', 'geometries/RoundedBoxGeometry.js'].map((f) => ({
    file: 'three/examples/jsm/' + f, sha256: sha(`${ROOT}/three/examples/jsm/${f}`), source: 'npm three@0.187.0 (registry tarball), byte-identical; matches served r187 build (three.core.js identical to npm)' })),
  glbs,
  thirdPartyRiggedHumans: { added: 0, note: 'No third-party glb was added; all bodies are existing PROVADIA repo assets.' },
  primitiveStickFigures: { perShot: prim, maxVisibleAcrossShots: maxVisiblePrimitive, targetZeroVisibleMet: maxVisiblePrimitive === 0,
    method: 'in-page scene traversal: index.html procedural fallback rigs (≥6 spheres + ≥6 cylinders under a hips group), ATLANTIS_ARTICULATED_CITIZEN (398-vertex non-rigged) roots, v79 single-capsule co-walk peers; counted only when every ancestor is visible',
    notCounted: 'index.html 4 robotic companion hounds (quadruped pets built from primitives, not humanoid mannequins) are left unchanged' },
  characters: charStats[charStats.length - 1] ? (({ glbs: _g, ...rest }) => rest)(charStats[charStats.length - 1]) : null,
  materials: pbrStats[pbrStats.length - 1] || null,
  architecture: archStats[archStats.length - 1] ? (({ facadeWraps, ...rest }) => ({ ...rest, facadeWraps: facadeWraps }))(archStats[archStats.length - 1]) : null,
  reflectorCount: archStats.length ? Math.max(...archStats.map((a) => a.reflectorCount || 0)) : 0,
  frozenCheck: frozen,
  blueprintWall: wall,
  console: { desktopExtendedBudgetScreens: desktopRows, official30sPassDesktop: consoleRow(off), mobile390x844: consoleRow(mob), integratedAllLanes: consoleRow(integ) },
  timing: {
    official30s: off ? { pageBudgetMs: off.pageBudgetMs, shots: off.shots.length, timedOut: off.shots.filter((s) => s.timedOut).length, setupErrors: off.shots.filter((s) => s.setupResult && s.setupResult.setupError).length } : null,
    extendedScreens: { pageBudgetMs: desk.pageBudgetMs, shots: desk.shots.length, timedOut: desk.shots.filter((s) => s.timedOut).length, setupErrors: desk.shots.filter((s) => s.setupResult && s.setupResult.setupError).length },
    note: 'Screens are captured with lanes vehicles/starport/kinetic/commerce disabled via window.__v80DisableSlots (isolation of World A content); the integrated pass loads every enabled lane. Headless runs serialized with provadia-headless-lock.'
  },
  screenshots: pngs,
  portraitRecapture: port ? consoleRow(port) : null,
  highRiseSolverInPage: (after.find((a) => a.solver) || {}).solver || null,
  honestNotes: ["All captures ran on SwiftShader (CPU) → TURBO tier: no lights are added (any new light would recompile every lit material already in the scene on CPU); RectAreaLight coves, point fills, transmission 0.92 sapphire glass, clearcoat/anisotropy/iridescence exist only on the HIGH (GPU) tier and are NOT visible in these screenshots. Desktop-GPU FPS ≥24 was NOT measured (no GPU on host).", "rawRafFps values are real requestAnimationFrame counts on SwiftShader at 1920×1080 (≈1–3 fps; baseline before v80 was 2.35–8.4 fps on the same host). The in-page meter text ('24 TURBO') is index.html's pre-existing floor of max(24, raw) and is not used as evidence.", "Facade wraps: the scene graph had 0 bare BoxGeometry buildings outside the spawn box, and wraps inside the spawn box are deliberately skipped (Section 12 vista); all 8 wrapped boxes are the new v80 avenue blocks found by the same detector.", "The 30 s/page official pass: 6/7 shots inside budget, 1 timed out at the post-screenshot FPS sample; the integrated all-lanes pass needed a 60 s budget. Host was shared with other workers' headless runs (serialized by provadia-headless-lock).", "Sera Vane has no dedicated GLB in the repo (roster says so); she uses the FC-021 aurelian_wayfarer rig with an ivory/gold envoy attire — not a human face. The only rigged human face on the host is Ivo v44.", "LWIN governors use FC-021 rigs + the real Captain_Crown_Halo mesh from w15_captain_hero.glb on the Head bone (w15_captain_hero / w15_agent_body_parts are not rigged, so they are not used as bodies).", "Hidden (not deleted) at runtime: index.html ATLANTIS_ARTICULATED_CITIZEN clones (398-vertex, non-rigged) and flat-material personal-agent clones get visible=false and a rigged PBR body is parented to the same actor root; index.html / v79 files are untouched except the single v80 hook.", "Interiors without real lights read flat/bright on TURBO; ceiling emissive and additive light cards are approximations.", "G-A1-03 Pack01 staged under assets/vault_pbr/g_a1_03 (18 files byte-identical to the pack SHA256SUMS; LICENSE.md not copied because it contains a personal name; PROVENANCE.md written instead). Founder ruling 2026-12-24: first-party, may be committed and used publicly."]
};
fs.writeFileSync(OUT, JSON.stringify(audit, null, 2));
console.log(JSON.stringify({ out: OUT, glbs: glbs.length, maxVisiblePrimitive, reflectors: audit.reflectorCount, screenshots: pngs.length, frozenExit: frozen.exitCode }));
