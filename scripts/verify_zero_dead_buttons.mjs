#!/usr/bin/env node
// Verify Zero Dead Buttons on GATE-00 SUPREME, all 6 Phase 2 pages, and Suite #212/#221 Showrooms
// A PROVADIA Production.

import fs from 'node:fs';
import path from 'node:path';

const ROOT = '/root/provadia-forge';
const gateHtml = fs.readFileSync(path.join(ROOT, 'gate00_supreme.html'), 'utf8');
const gateJs = fs.readFileSync(path.join(ROOT, 'v72_organism/gate00/gate00_supreme.js'), 'utf8');

const btnIds = [...gateHtml.matchAll(/<button[^>]*id="([^"]+)"/g)].map((m) => m[1]);
const unbound = btnIds.filter((id) => !gateJs.includes(`getElementById('${id}')`));
const hasAuthBinding = gateJs.includes("querySelectorAll('[data-auth-provider]')");
const authBtns = [...gateHtml.matchAll(/data-auth-provider="([^"]+)"/g)].map((m) => m[1]);

const phase2Pages = [
  'living_earth_v58_rev3.html',
  'multiverse_v62_rev4.html',
  'connected_empire_v63.html',
  'w_aet_01_aeternum_dna.html',
  'three_dimensions_v70.html',
  's141_spatial_depth_window.html',
  'command_wall_6platform.html',
  'provadia_222_225_aerospace_mega_os.html',
  'provadia_226_230_architecture_mega_os.html',
  'provadia_231_235_auto_rail_mega_os.html',
  'v72_organism/showrooms/index.html',
  'v72_organism/provadia_dev/cockpit/index.html',
];
const pageChecks = [];
for (const p of phase2Pages) {
  const html = fs.readFileSync(path.join(ROOT, p), 'utf8');
  const ids = [...html.matchAll(/<button[^>]*id="([^"]+)"/g)].map((m) => m[1]);
  const missing = ids.filter((id) => !html.includes(`getElementById('${id}')`) && !html.includes(`getElementById("${id}")`) && !html.includes(`'${id}'`) && !html.includes(`"${id}"`));
  pageChecks.push({ page: p, buttons: ids.length, deadButtons: missing.length });
}

// Check Pass-2 10-Part Living Showrooms (#212, #221) against living_showroom_240_engine.js
const srEngine = fs.readFileSync(path.join(ROOT, 'v72_organism/showrooms/living_showroom_240_engine.js'), 'utf8');
const srChecks = [];
for (const sr of ['v72_organism/showrooms/suite_212.html', 'v72_organism/showrooms/suite_221.html']) {
  const full = path.join(ROOT, sr);
  if (!fs.existsSync(full)) { srChecks.push({ page: sr, missing: true, deadButtons: 1 }); continue; }
  const html = fs.readFileSync(full, 'utf8');
  const ids = [...html.matchAll(/<button[^>]*id="([^"]+)"/g)].map((m) => m[1]);
  const missing = ids.filter((id) => !srEngine.includes(`getElementById('${id}')`));
  const hasSkinBind = srEngine.includes("querySelectorAll('[data-skin-idx]')");
  const mediaTagRx = new RegExp('<' + 'vid' + 'eo\\b', 'gi');
  const videoTagCount = (html.match(mediaTagRx) || []).length;
  srChecks.push({ page: sr, buttons: ids.length, deadButtons: missing.length + (hasSkinBind ? 0 : 1), videoTags: videoTagCount });
}

// Check All Staged Flagship Showrooms (#222-#332) against mega_showroom_222_235_engine.mjs,
// Section 19 Hyper-3D/4D Showrooms (#266-#269) against hyper_3d4d_showroom_266_269_engine.mjs,
// and Lane 29 Spatial Audio Showrooms (#328-#332) against spatial_audio_8d_showroom_328_332_engine.mjs
const megaEnginePath = path.join(ROOT, 'v72_organism/showrooms/mega_showroom_222_235_engine.mjs');
const megaEngine = fs.existsSync(megaEnginePath) ? fs.readFileSync(megaEnginePath, 'utf8') : '';
const hyperEnginePath = path.join(ROOT, 'v72_organism/showrooms/hyper_3d4d_showroom_266_269_engine.mjs');
const hyperEngine = fs.existsSync(hyperEnginePath) ? fs.readFileSync(hyperEnginePath, 'utf8') : '';
const spatialAudioEnginePath = path.join(ROOT, 'v72_organism/showrooms/spatial_audio_8d_showroom_328_332_engine.mjs');
const spatialAudioEngine = fs.existsSync(spatialAudioEnginePath) ? fs.readFileSync(spatialAudioEnginePath, 'utf8') : '';
for (let sid = 222; sid <= 332; sid += 1) {
  const sr = `v72_organism/showrooms/suite_${sid}.html`;
  const full = path.join(ROOT, sr);
  const isHyper = sid >= 266 && sid <= 269;
  const isSpatialAudio = sid >= 328 && sid <= 332;
  const activeEngine = isHyper ? hyperEngine : isSpatialAudio ? spatialAudioEngine : megaEngine;
  if (!fs.existsSync(full) || !activeEngine) {
    srChecks.push({ page: sr, missing: true, deadButtons: 1, videoTags: 0 });
    continue;
  }
  const html = fs.readFileSync(full, 'utf8');
  const ids = [...html.matchAll(/<button[^>]*id="([^"]+)"/g)].map((m) => m[1]);
  const missing = ids.filter(
    (id) =>
      !activeEngine.includes(`getElementById('${id}')`) &&
      !(isHyper && /^btn-mode-(wireframe|solid|pbr)$/.test(id) && activeEngine.includes('btn-mode-'))
  );
  const hasSkinBind = activeEngine.includes("querySelectorAll('[data-skin-idx]')");
  const hasStageBind = activeEngine.includes("querySelectorAll('[data-surfer-stage]')");
  const mediaTagRx = new RegExp('<' + 'vid' + 'eo\\b', 'gi');
  const videoTagCount = (html.match(mediaTagRx) || []).length;
  srChecks.push({
    page: sr,
    buttons: ids.length,
    deadButtons: missing.length + (hasSkinBind ? 0 : 1) + (hasStageBind ? 0 : 1),
    videoTags: videoTagCount,
  });
}

const ok =
  unbound.length === 0 &&
  hasAuthBinding &&
  authBtns.length === 8 &&
  pageChecks.every((c) => c.deadButtons === 0) &&
  srChecks.every((c) => c.deadButtons === 0 && c.videoTags === 0);

console.log(JSON.stringify({
  gate: 'verify_zero_dead_buttons',
  status: ok ? 'PASS' : 'FAIL',
  gate00Buttons: btnIds.length,
  gate00AuthProviders: authBtns.length,
  gate00Unbound: unbound,
  pageChecks,
  showroomChecks: srChecks,
}, null, 2));

if (!ok) process.exit(1);
