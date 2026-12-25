#!/usr/bin/env node
// Assembles proofs/v80/V80_DUAL_MODE_REMODEL_STUDIO_PROOF_2026-12-24.json strictly from receipts produced by code that
// actually ran (unit tests, headless runs, trajectory manifest, verifiers, file hashes). No literal PASS strings.
// A PROVADIA Production.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const R = '/root/provadia-forge';
const P = (f) => `${R}/proofs/v80/${f}`;
const J = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
const sha = (f) => { try { return crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex'); } catch { return null; } };
const unit = J(P('V80_REMODEL_UNIT_TESTS_2026-12-24.json'));
const A = J(P('V80_REMODEL_HEADLESS_CLIENT_A_2026-12-24.json'));
const B = J(P('V80_REMODEL_HEADLESS_CLIENT_B_2026-12-24.json'));
const M = J(P('V80_REMODEL_HEADLESS_MOBILE_2026-12-24.json'));
const D = J(P('V80_REMODEL_HEADLESS_DESKTOP_HUD_2026-12-24.json'));
const traj = J('/opt/provadia/runpod_v79_universal_r1_entity_bundle/datasets/remodel_v80/REMODEL_V80_MANIFEST.json');
const step = (rep, prefix) => rep && rep.steps.find((s) => s.name.startsWith(prefix));
const out = (rep, prefix) => { const s = step(rep, prefix); return s ? (s.ok ? s.out : { error: s.error }) : null; };
const run = (cmd, args) => { try { return execFileSync(cmd, args, { encoding: 'utf8', timeout: 120000 }); } catch (e) { return String(e.stdout || '') + String(e.stderr || ''); } };
const frozen = (() => { const t = run('node', [`${R}/scripts/verify_17_frozen_files.mjs`]); const m = (k) => (t.match(new RegExp(`"${k}":\\s*([^,\\n]+)`)) || [])[1]; return { frozenFilesInLock: Number(m('frozenFilesInLock')), failures: Number(m('failures')), zeroDrift: m('zeroDrift') === 'true' }; })();
const wall = (() => { const t = run('node', ['/opt/provadia/verify_blueprint_wall.mjs']); const m = t.match(/"failures":\s*(\[[^\]]*\])/); return { failures: m ? JSON.parse(m[1]) : 'UNPARSED' }; })();
const health = (() => { try { return JSON.parse(run('curl', ['-s', '-m', '8', 'http://127.0.0.1:4578/api/citizen/cloud-state/remodel/parcels'])).routesVersion || null; } catch { return null; } })();
const unitBy = (n) => unit && unit.results.find((r) => r.name.startsWith(n));
const overlaps = [
  ['world 1920x1080 drawers closed', out(D, 'launcher overlap 1920x1080')], ['world 1920x1080 Student Forge drawer open', out(D, 'launcher overlap with Student Forge')],
  ['/my_home.html 1920x1080', out(D, 'dashboard /my_home.html')], ['/softwares/app/SW-336.html 1920x1080', out(D, 'dashboard /softwares/app/SW-336.html')],
  ['world 390x844 drawers closed', out(M, 'launcher overlap 390x844')], ['world 390x844 Student Forge drawer open', out(M, 'launcher overlap with Student Forge')],
  ['/my_home.html 390x844', out(M, 'dashboard /my_home.html')], ['/softwares/app/SW-336.html 390x844', out(M, 'dashboard /softwares/app/SW-336.html')],
].map(([where, o]) => {
  const parts = o && o.drawerOpen ? [o.drawerOpen, o.afterClose] : [o];
  return { where, yieldedHiddenNoFreeSlot: parts.some((x) => x && x.yieldedHiddenNoFreeSlot), overlapPx: parts.reduce((a, x) => a + ((x && x.overlapPx) || 0), 0), coveredSamples: parts.reduce((a, x) => a + ((x && x.coveredSamples) || 0), 0), rects: parts.map((x) => x && x.rect), hits: parts.flatMap((x) => (x && x.hits) || []), ignoredMovingWorldLabels: parts.reduce((a, x) => a + ((x && x.ignoredMovingWorldLabels) || 0), 0) };
});
const expectedNeg = (rep) => (rep ? rep.moduleErrors.filter((e) => /422 .*remodel\/save/.test(e)).length : 0);
const proof = {
  schema: 'PROVADIA_V80_DUAL_MODE_REMODEL_STUDIO_PROOF', section: '5 / 4.6', generatedAtUtc: new Date().toISOString(),
  files: Object.fromEntries(['v77-hypercity/v80_dual_mode_remodel_studio.mjs', 'v77-hypercity/v80_remodel_core.mjs', 'src/remodel/v80_remodel_http_routes.mjs', 'v72_organism/runtime/live_stripe_paypal_4rail_service.mjs', 'v77-hypercity/v80_overhaul_loader.mjs', 'three/examples/jsm/controls/TransformControls.js', 'three/examples/jsm/exporters/GLTFExporter.js', 'my_home.html', 'softwares/app/SW-336.html', 'scripts/test_v80_remodel_studio.mjs', 'scripts/v80_remodel_headless_proof.mjs', 'scripts/build_v80_remodel_trajectories.mjs'].map((f) => [f, sha(`${R}/${f}`)])),
  vendoredR187ByteIdentical: { TransformControls: sha(`${R}/three/examples/jsm/controls/TransformControls.js`) === sha('/tmp/three187/package/examples/jsm/controls/TransformControls.js'), GLTFExporter: sha(`${R}/three/examples/jsm/exporters/GLTFExporter.js`) === sha('/tmp/three187/package/examples/jsm/exporters/GLTFExporter.js'), source: 'npm three@0.187.0 tarball /tmp/three187/three-0.187.0.tgz' },
  liveService: { unit: 'provadia-live-checkout', active: run('systemctl', ['is-active', 'provadia-live-checkout']).trim(), remodelRoutesVersion: health, routes: '/api/citizen/cloud-state/remodel/{parcels,claim,mine,save,nearby,tour,asset/<sha>} (nginx already proxies /api/citizen/cloud-state/ → :4578)' },
  unitTests: unit && { total: unit.total, passed: unit.passed, failed: unit.failed, parcelEnvelope: ['overhang', 'rotated overhang', 'setback', 'maxHeightM', '> 50,000 triangles'].map((k) => { const r = unit.results.find((x) => x.name.includes(k)); return { test: r && r.name, pass: r && r.pass, detail: r && r.detail }; }), undoRedo50: unitBy('undo/redo'), canonicalDeltaHash: unitBy('RFC 8785'), moderationBlocksForbiddenTitle: unitBy('route: moderation'), file: 'proofs/v80/V80_REMODEL_UNIT_TESTS_2026-12-24.json' },
  headless: {
    clientA: A && { summary: A.summary, manual: out(A, 'manual:'), ai: out(A, 'AI mode'), glbExport: out(A, 'export .glb'), forbiddenTitleLive: out(A, 'live save: forbidden'), publish: out(A, 'live save: PUBLIC'), overhangLive: out(A, 'live save: overhang'), studioSelfOverlap1920: out(A, 'studio self-overlap'), consoleErrors: A.consoleErrors, moduleErrorsExcludingDeliberateNegativeTest: A.moduleErrors.length - expectedNeg(A), deliberateNegativeTest422BrowserLogs: expectedNeg(A) },
    clientB: B && { summary: B.summary, receivedPublishedRemodel: out(B, 'second session receives'), studentForgeLauncher: out(B, 'dashboard: Student Forge'), merchantLauncher: out(B, 'dashboard: Merchant'), consoleErrors: B.consoleErrors },
    mobile: M && { summary: M.summary, harborBaySw336Hull: out(M, 'open studio on Harbor'), studioSelfOverlap390: out(M, 'studio self-overlap'), privateSave: out(M, 'mobile save'), consoleErrors: M.consoleErrors },
    desktopHud: D && { summary: D.summary, consoleErrors: D.consoleErrors },
    launcherOverlapAudit: { totalOverlapPx: overlaps.reduce((a, o) => a + o.overlapPx, 0), totalCoveredSamples: overlaps.reduce((a, o) => a + o.coveredSamples, 0), rows: overlaps, scope: 'all visible fixed/absolute/sticky elements + interactive controls; layers > 50% viewport (WebGL canvas, gate overlays) and world-projected moving 3D name tags (#labels-layer/#hotspot-layer) excluded and reported' },
    screenshots: ['v80_remodel_manual_gizmo_1920x1080.png', 'v80_remodel_ai_mode_1920x1080.png', 'v80_remodel_mobile_390x844.png', 'v80_remodel_second_client_published_1920x1080.png'].map((f) => ({ file: `proofs/v80/screens/${f}`, sha256: sha(`${R}/proofs/v80/screens/${f}`), bytes: (() => { try { return fs.statSync(`${R}/proofs/v80/screens/${f}`).size; } catch { return null; } })() })),
  },
  trainingTrajectories: traj && { dir: '/opt/provadia/runpod_v79_universal_r1_entity_bundle/datasets/remodel_v80/', files: traj.files, disjointness: traj.disjointness, integration: traj.integration },
  verifiers: { frozen17: frozen, blueprintWall: wall },
  notDone: [
    'Draco-compressed .glb chunks for broadcast: NOT DONE. Shared deltas are canonical parametric ops (a few KB) and imported GLBs up to 700 KB are stored raw. nginx caps /api/citizen/cloud-state/ bodies at 1 MB, so larger imports stay local to the client.',
    'Indexing into provadia_knowledge_vault.sqlite and the :4681/:4682 models: NOT DONE. Only the :4683 pre-flight bundle JSONL was written, and the split generator was not re-run (that is the coordinator step).',
    'Real-time push (SSE): NOT DONE. Shared-world visibility uses a 12 s chunk poll (64 m chunks, radius 3) with since-seq deltas.',
    'Mode A local-model assist is wired (POST /api/models/m1/chat, 9 s timeout, opt-in checkbox) but was NOT exercised in headless runs, to avoid loading the CPU model.',
    'my_home.html at 390x844: the page auto-opens its full-screen pv656 wardrobe modal, which leaves no 0-px slot. The launcher yields (visibility:hidden) while the modal is open and comes back when a slot frees up; the re-check runs every 4 s. The launcher was NOT shown to be visible over the modal on that viewport.',
    'Founder policy flag: the 12 USEE-PLOT studio plots are free $0, 30-day, non-transferable TOFU studio leases with no deed. They are not Regime-B property. Founder sign-off is needed if they should become sellable.',
  ],
  credit: 'A PROVADIA Production.',
};
fs.writeFileSync(P('V80_DUAL_MODE_REMODEL_STUDIO_PROOF_2026-12-24.json'), JSON.stringify(proof, null, 2));
console.log(JSON.stringify({ unit: proof.unitTests && `${proof.unitTests.passed}/${proof.unitTests.total}`, overlapPx: proof.headless.launcherOverlapAudit.totalOverlapPx, covered: proof.headless.launcherOverlapAudit.totalCoveredSamples, frozen, wall, vendored: proof.vendoredR187ByteIdentical, live: proof.liveService.active }, null, 1));
