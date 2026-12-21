#!/usr/bin/env node
// Verify Zero Dead Buttons on GATE-00 SUPREME and all 6 Phase 2 HTML pages
// Checks every <button id="..."> and [data-auth-provider] has a matching handler binding!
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
];
const pageChecks = [];
for (const p of phase2Pages) {
  const html = fs.readFileSync(path.join(ROOT, p), 'utf8');
  const ids = [...html.matchAll(/<button[^>]*id="([^"]+)"/g)].map((m) => m[1]);
  const missing = ids.filter((id) => !html.includes(`getElementById('${id}')`));
  pageChecks.push({ page: p, buttons: ids.length, deadButtons: missing.length });
}

const ok =
  unbound.length === 0 &&
  hasAuthBinding &&
  authBtns.length === 8 &&
  pageChecks.every((c) => c.deadButtons === 0);

console.log(JSON.stringify({
  gate: 'verify_zero_dead_buttons',
  status: ok ? 'PASS' : 'FAIL',
  gate00Buttons: btnIds.length,
  gate00AuthProviders: authBtns.length,
  gate00Unbound: unbound,
  pageChecks,
}, null, 2));

if (!ok) process.exit(1);
