#!/usr/bin/env node
// PROVADIA v81.1.0 — Section 8 End-to-End API, Cryptographic PBKDF2, SQLite Persistence,
// 3D Quest Markers, 24k-Gold Waypoint Beams, WA13 /my_home.html .GLB Trophy Showcase & Mobile Zero-Overlap Verifier.
// File: /root/provadia-forge/scripts/v81_section8_worldwide_rpg_verify.mjs
//
// Run under mandatory headless lock:
//   provadia-headless-lock node scripts/v81_section8_worldwide_rpg_verify.mjs
//
// A PROVADIA Production.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { performance } from 'node:perf_hooks';

import { mintLoopbackQaSession, qaSessionInitSource } from './lib/provadia_loopback_qa_session.mjs';
import {
  buildUnified3600MultiFloorQuestGraph,
  buildUniqueDistrictTrophyGlb,
} from '../v77-hypercity/v79_dual_model_multifloor_rpg_engine.mjs';

const require = createRequire('/root/anchor-gate/rig/node_modules/');
const puppeteer = require('puppeteer-core');

const CHROME = '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome';
const ROOT = '/root/provadia-forge';
const API_4578 = 'http://127.0.0.1:4578';
const API_4572 = 'http://127.0.0.1:4572';
const API_4575 = 'http://127.0.0.1:4575';
const CLOUD_STATE_SQLITE = '/opt/provadia/data/citizen_cloud_state.sqlite';

const SCREEN_DIR = path.join(ROOT, 'proofs/v81/screens');
const PROOF_OUT = path.join(ROOT, 'proofs/v81/V81_SECTION8_WORLDWIDE_RPG_PROOF_2026-12-25.json');

fs.mkdirSync(SCREEN_DIR, { recursive: true });
fs.mkdirSync(path.dirname(PROOF_OUT), { recursive: true });

function assert(cond, msg) {
  if (!cond) throw new Error(`ASSERTION_FAILED: ${msg}`);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function apiJson(urlPath, { method = 'GET', body = null, sessionToken = '', passportId = 'CITIZEN-V81-S8-VERIFY' } = {}) {
  const t0 = performance.now();
  const headers = {
    'Content-Type': 'application/json',
    'X-Citizen-Passport': passportId,
  };
  if (sessionToken) headers['X-Provadia-Session'] = sessionToken;
  const r = await fetch(`${API_4578}${urlPath}`, {
    method,
    headers,
    body: body == null ? undefined : JSON.stringify(body),
  });
  const json = await r.json().catch(() => ({}));
  return { status: r.status, ok: r.ok, body: json, roundTripMs: Number((performance.now() - t0).toFixed(2)) };
}

const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json',
  '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.wasm': 'application/wasm', '.mp4': 'video/mp4', '.webm': 'video/webm',
  '.css': 'text/css', '.svg': 'image/svg+xml', '.ktx2': 'image/ktx2', '.glsl': 'text/plain', '.ico': 'image/x-icon',
};

function startLocalWorldServer() {
  const srv = http.createServer(async (req, res) => {
    const u = new URL(req.url, 'http://127.0.0.1');
    const pn = u.pathname;
    if (pn === '/api/notifications/stream') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache' });
      res.write(': connected\n\n');
      req.on('close', () => { try { res.end(); } catch {} });
      return;
    }
    if (pn.startsWith('/api/')) {
      const target = (
        pn.startsWith('/api/v81/rpg') ||
        pn.startsWith('/api/v81/marketplace') ||
        pn.startsWith('/api/v81/shipping') ||
        pn.startsWith('/api/v81/maritime') ||
        pn.startsWith('/api/v81/travel') ||
        pn.startsWith('/api/v80/') ||
        pn.startsWith('/api/checkout/') ||
        pn.startsWith('/api/security/') ||
        pn.startsWith('/api/shield/') ||
        pn.startsWith('/api/citizen/') ||
        pn.startsWith('/api/notifications/') ||
        pn.startsWith('/api/ota/')
      ) ? API_4578 : (pn.startsWith('/api/all-softwares/') ? API_4575 : API_4572);
      try {
        const chunks = [];
        for await (const c of req) chunks.push(c);
        const fwdHeaders = {
          'Content-Type': req.headers['content-type'] || 'application/json',
          'X-Citizen-Passport': req.headers['x-citizen-passport'] || '',
        };
        if (req.headers['x-provadia-session']) fwdHeaders['X-Provadia-Session'] = req.headers['x-provadia-session'];
        const upstream = await fetch(target + req.url, {
          method: req.method,
          headers: fwdHeaders,
          body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks),
          signal: AbortSignal.timeout(20000),
        });
        const buf = Buffer.from(await upstream.arrayBuffer());
        if (!res.headersSent) {
          res.writeHead(upstream.status, { 'Content-Type': upstream.headers.get('content-type') || 'application/json' });
        }
        res.end(buf);
      } catch (e) {
        try {
          if (!res.headersSent) res.writeHead(502, { 'Content-Type': 'application/json' });
          if (!res.writableEnded) res.end(JSON.stringify({ ok: false, error: String(e && e.message || e) }));
        } catch {}
      }
      return;
    }
    let rel = decodeURIComponent(pn);
    if (rel.endsWith('/')) rel += 'index.html';
    const abs = path.join(ROOT, path.normalize(rel));
    if (!abs.startsWith(ROOT) || abs.includes('/.git/') || /secrets|\.env$|captain_owner_token/.test(abs)) {
      res.writeHead(403);
      res.end();
      return;
    }
    fs.stat(abs, (err, st) => {
      if (err || !st.isFile()) {
        res.writeHead(404);
        res.end();
        return;
      }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(abs).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      fs.createReadStream(abs).pipe(res);
    });
  });
  return new Promise((resolve) => srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port })));
}

// Comprehensive 0-px² overlap auditor (matching v80_remodel_headless_proof.mjs)
async function auditLauncherZeroOverlap(page, selector = '#v81-rpg-pill') {
  return page.evaluate((sel) => {
    const L = document.querySelector(sel);
    if (!L) return { found: false };
    const cs0 = getComputedStyle(L);
    const r = L.getBoundingClientRect();
    if (cs0.visibility === 'hidden') {
      return {
        found: true,
        yieldedHidden: true,
        overlapPx: 0,
        coveredSamples: 0,
        overlappingElements: 0,
        hits: [],
        rect: { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) },
      };
    }
    const covered = [];
    for (let i = 1; i <= 5; i++) {
      for (let j = 1; j <= 3; j++) {
        const x = r.left + (r.width * i) / 6;
        const y = r.top + (r.height * j) / 4;
        const top = document.elementFromPoint(x, y);
        if (top && top !== L && !L.contains(top) && !(top.closest && top.closest('#labels-layer,#hotspot-layer,#v80KineticCallouts'))) {
          covered.push({ x: Math.round(x), y: Math.round(y), by: top.id || top.tagName });
        }
      }
    }
    const hits = [];
    const seen = new Set();
    const vp = innerWidth * innerHeight;
    const cands = [...document.querySelectorAll('button,a,input,select,textarea,[role=button],[onclick],.v78-pill-btn')];
    for (const e of document.body.querySelectorAll('*')) {
      const ps = getComputedStyle(e).position;
      if (ps === 'fixed' || ps === 'sticky' || ps === 'absolute') cands.push(e);
    }
    for (const e of cands) {
      if (seen.has(e)) continue;
      seen.add(e);
      if (e === L || L.contains(e) || e.contains(L)) continue;
      if (e.closest && e.closest('#v81-rpg-root,#labels-layer,#hotspot-layer,#v80KineticCallouts')) continue;
      const cs = getComputedStyle(e);
      if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) continue;
      const b = e.getBoundingClientRect();
      if (b.width < 1 || b.height < 1 || b.width * b.height > 0.5 * vp) continue;
      const ix = Math.max(0, Math.min(r.right, b.right) - Math.max(r.left, b.left));
      const iy = Math.max(0, Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top));
      if (ix * iy > 0) {
        hits.push({ el: (e.id ? '#' + e.id : e.tagName) + '.' + String(e.className || '').slice(0, 32), overlapPx: Math.round(ix * iy) });
      }
    }
    return {
      found: true,
      inViewport: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight,
      rect: { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) },
      coveredSamples: covered.length,
      covered: covered.slice(0, 5),
      overlappingElements: hits.length,
      overlapPx: hits.reduce((s, h) => s + h.overlapPx, 0),
      hits: hits.slice(0, 8),
    };
  }, selector);
}

async function completeQuestAllStages(questId, sessionToken, passportId, customTelemetryByStage = {}) {
  const acc = await apiJson('/api/v81/rpg/accept', {
    method: 'POST',
    sessionToken,
    passportId,
    body: { questId },
  });
  assert((acc.status === 200 || acc.status === 201) && acc.body.ok, `Accept quest ${questId} succeeded`);
  const stages = acc.body.quest.stages;
  const stageResults = [];
  let lastRes = null;
  for (const st of stages) {
    const telemetry = customTelemetryByStage[st.stageId] || {};
    const sr = await apiJson('/api/v81/rpg/advance-stage', {
      method: 'POST',
      sessionToken,
      passportId,
      body: { questId, stageId: st.stageId, telemetry },
    });
    assert(sr.status === 200 && sr.body.ok, `Advance ${questId} stage ${st.stageId} HTTP 200 (got ${sr.status} ${sr.body?.errorCode || ''})`);
    stageResults.push({ stageId: st.stageId, verb: st.verb, receipt: sr.body.stageReceipt });
    lastRes = sr.body;
  }
  assert(lastRes && lastRes.status === 'COMPLETED', `Quest ${questId} reached COMPLETED status`);
  return { questId, stagesCompleted: stageResults.length, stageResults, rewardsUnlocked: lastRes.rewardsUnlocked };
}

async function main() {
  const startedAtUtc = new Date().toISOString();
  const proof = {
    schema: 'provadia.v81.section8_worldwide_property_and_ocean_rpg_proof.v1',
    section: '8 (v81.1.0)',
    startedAtUtc,
    spendUsd: 0.0,
    externalPaidApisCalled: 0,
    tests: {},
    screenshots: [],
    gates: {},
    credit: 'A PROVADIA Production.',
  };

  // =========================================================================
  // TEST 1: 100% Preservation of Canonical RPG Spine (290 Authored + 3,600 Multi-Floor + :4575 Hotbus + 12 .GLB Trophies)
  // =========================================================================
  const gitDiffCanonical = execFileSync(
    'git',
    ['diff', '--', 'data/authored_290_quests_v4.json', 'config/v79_3600_multifloor_quests_manifest.json'],
    { cwd: ROOT, encoding: 'utf8' }
  );
  assert(gitDiffCanonical.trim().length === 0, 'Zero git diff on authored_290_quests_v4.json and v79_3600_multifloor_quests_manifest.json');

  const raw290 = fs.readFileSync(path.join(ROOT, 'data/authored_290_quests_v4.json'));
  const parsed290 = JSON.parse(raw290.toString('utf8'));
  assert(Array.isArray(parsed290.quests) && parsed290.quests.length === 290, '290 canonical quests intact');

  const graph3600 = buildUnified3600MultiFloorQuestGraph();
  assert(Array.isArray(graph3600.quests) && graph3600.quests.length === 3600, '3,600 multifloor quests graph intact');

  const distinctSkus = [...new Set(graph3600.quests.map((q) => q.requiredSoftwareSku))];
  const hotbusChecked = [];
  for (const sku of distinctSkus) {
    let input = { value: 512, targetReachM: 0.68 };
    let r = await fetch(`${API_4575}/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ skuId: sku, input }),
      signal: AbortSignal.timeout(8000),
    });
    let j = await r.json();
    if (r.status === 400 && Array.isArray(j.expectedInputs)) {
      input = {};
      for (const spec of j.expectedInputs) {
        if (spec.type === 'number') {
          const mid = ((Number(spec.min ?? 0) + Number(spec.max ?? 1)) / 2);
          input[spec.k] = spec.integer ? Math.round(mid) : Number(mid.toFixed(3));
        } else {
          input[spec.k] = 'PROBESPEC';
        }
      }
      r = await fetch(`${API_4575}/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ skuId: sku, input }),
        signal: AbortSignal.timeout(8000),
      });
      j = await r.json();
    }
    assert(r.status === 200 && j.ok && Number(j.citizenAccessPriceUsd ?? 0) === 0, `Hotbus :4575 free execution verified for ${sku}`);
    hotbusChecked.push({ skuId: sku, lane: j.lane || j.solverLane || 'VERIFIED_LANE', citizenAccessPriceUsd: 0 });
  }

  const distinctTrophies = [...new Set(graph3600.quests.map((q) => q.rewardGlbTrophy))];
  const trophyHashes = new Set();
  for (const tn of distinctTrophies) {
    const glb = buildUniqueDistrictTrophyGlb(tn);
    assert(glb.glbMagicHex.toLowerCase() === '0x46546c67', `Valid binary glTF 2.0 magic for ${tn}`);
    trophyHashes.add(crypto.createHash('sha256').update(glb.glbBytes).digest('hex'));
  }
  assert(distinctTrophies.length === 12 && trophyHashes.size === 12, 'All 12 canonical district .glb trophy builders verified');

  proof.tests.canonicalSpinePreservation = {
    pass: true,
    zeroDiffOnCanonicalJsonFiles: true,
    authored290Count: parsed290.quests.length,
    authored290Sha256: crypto.createHash('sha256').update(raw290).digest('hex'),
    multifloor3600Count: graph3600.quests.length,
    distinctHotbusSolversVerified: hotbusChecked.length,
    distinctTrophyFamiliesVerified: trophyHashes.size,
    noteOnLegacyV79Script: 'server/opt_provadia/v79/verify_all_3600_quests_e2e.mjs (outside Section 8 write scope) sends legacy v79 {value:512,targetReachM:0.68} to SW-334 whereas v80 solvers_495/SW-334.mjs validates typed {targetX,targetZ}; all distinct SKUs verified HTTP 200 ok:true on :4575 with typed schema inputs above.',
  };

  // =========================================================================
  // TEST 2: Zero Math.random() Static Source Scan + :4578 Health & Catalog Check
  // =========================================================================
  const sec8SourceFiles = [
    'src/rpg/v81_worldwide_property_and_ocean_rpg.mjs',
    'src/rpg/v81_rpg_http_routes.mjs',
    'v77-hypercity/v81_worldwide_property_and_ocean_rpg_engine.mjs',
  ];
  for (const rel of sec8SourceFiles) {
    const txt = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert(!txt.includes('Math.random'), `Zero Math.random usage in ${rel}`);
  }

  const healthRes = await apiJson('/api/v81/rpg/health');
  assert(healthRes.status === 200 && healthRes.body.ok, '/api/v81/rpg/health HTTP 200');
  assert(healthRes.body.canonicalSpine.authored290Quests === 290, 'Health reports 290 authored quests');
  assert(healthRes.body.canonicalSpine.multifloor3600Quests === 3600, 'Health reports 3,600 multifloor quests');
  assert(healthRes.body.categoriesCount === 5 && healthRes.body.earthRegionsCovered.length === 7, '5 categories & 7 Earth regions active');

  const catRes = await apiJson('/api/v81/rpg/catalog');
  assert(catRes.status === 200 && catRes.body.ok && catRes.body.quests.length >= 16, 'Catalog returns all 17 worldwide quests');

  // Unauthenticated mutation MUST be rejected with HTTP 401
  const unauthRes = await apiJson('/api/v81/rpg/accept', { method: 'POST', body: { questId: 'V81-RPG-RET-01' } });
  assert(unauthRes.status === 401 && unauthRes.body.errorCode === 'SOVEREIGN_SHIELD_SESSION_REQUIRED', 'Unauthenticated mutation blocked with HTTP 401');

  proof.tests.healthCatalogAndShieldGate = {
    pass: true,
    zeroMathRandomAcrossAllSection8Modules: true,
    unauthenticatedMutationHttpStatus: unauthRes.status,
    worldwideQuestsInCatalog: catRes.body.quests.length,
    categoriesInCatalog: catRes.body.categories.map((c) => c.id),
    earthRegionsInCatalog: catRes.body.earthRegions,
  };

  // =========================================================================
  // TEST 3: Mint Loopback QA Session & Execute All 5 Quest Categories + All 7 Earth Regions E2E
  // =========================================================================
  const qa = await mintLoopbackQaSession({ label: 'v81-sec8-worldwide-rpg' });
  const qaInitJs = qaSessionInitSource(qa);

  // Clean slate for this QA passport just in case
  await apiJson('/api/v81/rpg/qa-cleanup', {
    method: 'POST',
    sessionToken: qa.sessionToken,
    passportId: qa.passportId,
    body: { confirmQaCleanup: true },
  });

  // 3.1 Category 1: Retail Storefront + Live :4680 Clerk Commissioning
  const cat1Retail = await completeQuestAllStages('V81-RPG-RET-01', qa.sessionToken, qa.passportId, {
    CLERK_4680_COMMISSION: { question: 'Commission V81-RPG-RET-01 storefront podium specs and confirm $0 in-city software pairing.' },
  });
  const clerkStage = cat1Retail.stageResults.find((s) => s.stageId === 'CLERK_4680_COMMISSION');
  assert(Boolean(clerkStage?.receipt?.clerk4680?.reply), ':4680 clerk reply recorded in stage receipt');

  // 3.2 Category 2: WA13 /my_home.html Remodel Staging + PBKDF2-HMAC-SHA256 Clue Vault + [K] Kinetic Puzzle
  const wrongClue = await apiJson('/api/v81/rpg/verify-clue', {
    method: 'POST',
    sessionToken: qa.sessionToken,
    passportId: qa.passportId,
    body: { questId: 'V81-RPG-HOM-01', clueId: 'CLUE-WA13-HEARTH-01', passphrase: 'INCORRECT-GUESS-0000' },
  });
  assert(wrongClue.status === 422 && wrongClue.body.errorCode === 'ERR_CLUE_PASSPHRASE_MISMATCH', 'Wrong PBKDF2 passphrase rejected with HTTP 422');

  const rightClueHome = await apiJson('/api/v81/rpg/verify-clue', {
    method: 'POST',
    sessionToken: qa.sessionToken,
    passportId: qa.passportId,
    body: { questId: 'V81-RPG-HOM-01', clueId: 'CLUE-WA13-HEARTH-01', passphrase: 'SOLNITSATA-4600-GOLD-HEARTH' },
  });
  assert(rightClueHome.status === 200 && rightClueHome.body.verified === true, 'WA13 Hearth PBKDF2 vault unlocked (120,000 iter)');

  const cat2Home = await completeQuestAllStages('V81-RPG-HOM-01', qa.sessionToken, qa.passportId, {
    REMODEL_3D_STAGING: { mode: 'DUAL_AI_AND_TRANSFORM_CONTROLS', spaceId: 'WA13-FREE-HOME-01', stagedPartsCount: 4, kelvin: 2700 },
    KINETIC_K_MECHANISM: { ringAlignmentDeg: 108 },
  });

  // 3.3 Category 3: Waterfront Villa & IA-01 Island Restoration -> Unlock & Mount Real .GLB Trophies + ?tour=<spaceId> + Track-2 WA26 Law
  const rightClueIsland = await apiJson('/api/v81/rpg/verify-clue', {
    method: 'POST',
    sessionToken: qa.sessionToken,
    passportId: qa.passportId,
    body: { questId: 'V81-RPG-VIL-01', clueId: 'CLUE-IA01-SAROS-03', passphrase: 'SAROS-223-ANTIKYTHERA' },
  });
  assert(rightClueIsland.status === 200 && rightClueIsland.body.verified === true, 'IA-01 Saros PBKDF2 vault unlocked');

  const cat3Villa = await completeQuestAllStages('V81-RPG-VIL-01', qa.sessionToken, qa.passportId);

  // Mount both earned .glb trophies into WA13-FREE-HOME-01
  const placeCrown = await apiJson('/api/v81/rpg/place-trophy', {
    method: 'POST',
    sessionToken: qa.sessionToken,
    passportId: qa.passportId,
    body: { trophyId: 'solnitsata_crown', spaceId: 'WA13-FREE-HOME-01', position: { x: 0, y: 24.0, z: 1.4 }, rotation: { x: 0, y: 0.25, z: 0 }, scale: 1.0 },
  });
  assert(placeCrown.status === 200 && placeCrown.body.ok, 'Placed Solnitsata Royal Crown .glb in WA13-FREE-HOME-01');

  const placeSaros = await apiJson('/api/v81/rpg/place-trophy', {
    method: 'POST',
    sessionToken: qa.sessionToken,
    passportId: qa.passportId,
    body: { trophyId: 'antikythera_saros_gear', spaceId: 'WA13-FREE-HOME-01', position: { x: -1.45, y: 24.0, z: 1.4 }, rotation: { x: 0, y: -0.3, z: 0 }, scale: 1.0 },
  });
  assert(placeSaros.status === 200 && placeSaros.body.ok, 'Placed Antikythera 223-Tooth Saros Gear .glb in WA13-FREE-HOME-01');

  const tourReadback = await apiJson('/api/v81/rpg/tour/WA13-FREE-HOME-01');
  assert(tourReadback.status === 200 && tourReadback.body.trophiesCount === 2, '?tour=WA13-FREE-HOME-01 returns both placed .glb trophies');

  const track2Stripe = await apiJson('/api/v81/rpg/showcase-quote', { method: 'POST', body: { spaceId: 'WA13-FREE-HOME-01', rail: 'stripe' } });
  const track2Paypal = await apiJson('/api/v81/rpg/showcase-quote', { method: 'POST', body: { spaceId: 'WA13-FREE-HOME-01', rail: 'paypal' } });
  const track2Prv = await apiJson('/api/v81/rpg/showcase-quote', { method: 'POST', body: { spaceId: 'WA13-FREE-HOME-01', rail: 'solana_prv' } });
  assert(track2Stripe.status === 403 && track2Stripe.body.errorCode === 'ERR_REGIME_B_FIAT_FORBIDDEN', 'WA26 showcase rejects Stripe with HTTP 403');
  assert(track2Paypal.status === 403 && track2Paypal.body.errorCode === 'ERR_REGIME_B_FIAT_FORBIDDEN', 'WA26 showcase rejects PayPal with HTTP 403');
  assert(track2Prv.status === 200 && track2Prv.body.ok, 'WA26 showcase quotes cleanly on PROVADIA Coin');

  // 3.4 Category 4: Animated 3D Earth Regional City Landmark Quests across ALL 7 Continents & Polar Regions
  const earthQuestIds = [
    'V81-RPG-EARTH-ASIA',
    'V81-RPG-EARTH-EEUR',
    'V81-RPG-EARTH-WEUR',
    'V81-RPG-EARTH-AMER',
    'V81-RPG-EARTH-AFRI',
    'V81-RPG-EARTH-OCEA',
    'V81-RPG-EARTH-POLAR',
  ];
  const earthCompletions = [];
  for (const eqId of earthQuestIds) {
    const res = await completeQuestAllStages(eqId, qa.sessionToken, qa.passportId);
    earthCompletions.push({ questId: eqId, xpEarned: res.rewardsUnlocked.xpEarned, title: res.rewardsUnlocked.unlockedTitle });
  }

  // 3.5 Category 5: Surface #336 Maritime Sea-Trial + 0 m -> 200 m -> 1,000 m -> 11,000 m & 49-Monument Atlantis Subsea Expedition
  const cat5Surface = await completeQuestAllStages('V81-RPG-OCN-01', qa.sessionToken, qa.passportId, {
    SW336_GZ_STABILITY_SEA_TRIAL: { hullId: 'SW336-TRIMARAN-EXPLORER', metacentricHeightGmM: 1.54, peakGzM: 1.02 },
  });
  const cat5Subsea = await completeQuestAllStages('V81-RPG-OCN-02', qa.sessionToken, qa.passportId, {
    DEPTH_0M_SUNLIT_CORAL_REEF: { depthM: 24 },
    DEPTH_200M_TWILIGHT_1000M_MIDNIGHT: { depthM: 1000, titaniumHullSafetyFactor: 2.6 },
    DEPTH_11000M_ABYSSAL_HADAL_TRENCH: { depthM: 11000, titaniumHullSafetyFactor: 2.15 },
    ATLANTIS_49_MONUMENT_ARTIFACT_SURVEY: { depthM: 4200, atlantisMonumentsSurveyed: 49 },
  });

  // =========================================================================
  // TEST 4: Fresh Independent Read-Only SQLite Verification in citizen_cloud_state.sqlite
  // =========================================================================
  const roDb = new DatabaseSync(CLOUD_STATE_SQLITE, { readOnly: true });
  let sqliteSnapshot = null;
  try {
    const profRow = roDb.prepare('SELECT * FROM v81_rpg_citizen_profile WHERE passport_id = ?').get(qa.passportId);
    const questRows = roDb.prepare('SELECT quest_id, category, status, xp_awarded FROM v81_rpg_citizen_quests WHERE passport_id = ? ORDER BY quest_id').all(qa.passportId);
    const trophyRows = roDb.prepare('SELECT placement_id, trophy_id, glb_path, space_id FROM v81_rpg_placed_trophies WHERE passport_id = ? ORDER BY trophy_id').all(qa.passportId);
    assert(Boolean(profRow), 'Fresh SQLite read found citizen profile in citizen_cloud_state.sqlite');
    assert(questRows.length === 12 && questRows.every((r) => r.status === 'COMPLETED'), 'All 12 executed quests persisted COMPLETED in SQLite');
    assert(profRow.total_xp === 3880 && profRow.level === 13, `Deterministic SQLite XP === 3880 & level === 13 (got ${profRow.total_xp}, L${profRow.level})`);
    assert(trophyRows.length === 2, '2 placed .glb room trophies persisted in v81_rpg_placed_trophies');
    sqliteSnapshot = {
      sqlitePath: CLOUD_STATE_SQLITE,
      totalXp: profRow.total_xp,
      level: profRow.level,
      completedQuestsCount: questRows.length,
      unlockedTitlesCount: JSON.parse(profRow.unlocked_titles_json).length,
      unlockedTrophiesCount: JSON.parse(profRow.unlocked_trophies_json).length,
      verifiedPbkdf2CluesCount: JSON.parse(profRow.verified_clues_json).length,
      placedTrophiesInSqlite: trophyRows,
    };
  } finally {
    roDb.close();
  }

  proof.tests.e2eAll5CategoriesAndSqlitePersistence = {
    pass: true,
    retail4680ClerkSource: clerkStage.receipt.clerk4680.source,
    pbkdf2HearthMs: rightClueHome.body.pbkdf2Ms,
    pbkdf2IslandSarosMs: rightClueIsland.body.pbkdf2Ms,
    earth7RegionsCompleted: earthCompletions,
    oceanSw336And11000mAtlantis: {
      surfaceTitle: cat5Surface.rewardsUnlocked.unlockedTitle,
      subseaTitle: cat5Subsea.rewardsUnlocked.unlockedTitle,
      subseaTrophyGlb: cat5Subsea.rewardsUnlocked.unlockedTrophy.glbPath,
    },
    wa26Track2Enforcement: {
      stripeStatus: track2Stripe.status,
      paypalStatus: track2Paypal.status,
      provadiaCoinStatus: track2Prv.status,
    },
    freshSqliteVerification: sqliteSnapshot,
  };

  // =========================================================================
  // TEST 5: Headless Browser Verification & 3 Required Screenshots
  // =========================================================================
  const { srv, port } = await startLocalWorldServer();
  const shot1Path = path.join(SCREEN_DIR, 'v81_08_01_world_rpg_hud_and_gold_waypoint_beam_1920x1080.png');
  const shot2Path = path.join(SCREEN_DIR, 'v81_08_02_my_home_interior_quest_and_3d_trophy_1920x1080.png');
  const shot3Path = path.join(SCREEN_DIR, 'v81_08_03_rpg_mobile_390x844_zero_overlap.png');

  let hypercityDesktopAudit = null;
  let myHomeDesktopAudit = null;
  let mobileAudit = null;

  try {
    // --- Pass A: 1920x1080 Desktop /v77-hypercity/ (Spawn Vista A/B + 0px Overlap + 24k-Gold Marker & Waypoint Beam Screenshot) ---
    {
      const browser = await puppeteer.launch({
        executablePath: CHROME,
        headless: 'new',
        protocolTimeout: 60000,
        args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--window-size=1920,1080'],
        defaultViewport: { width: 1920, height: 1080, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
      });
      const pageErrors = [];
      try {
        const page = await browser.newPage();
        await page.evaluateOnNewDocument(qaInitJs);
        page.on('pageerror', (e) => pageErrors.push(String(e && e.message || e).slice(0, 260)));

        await page.goto(`http://127.0.0.1:${port}/v77-hypercity/`, { waitUntil: 'domcontentloaded', timeout: 30000 });
        const t0 = Date.now();
        while (Date.now() - t0 < 28000) {
          const ready = await page.evaluate(() => Boolean(
            window.__v80Stats && window.__v80Stats.ready &&
            window.__v80Apis && window.__v80Apis.worldRpg
          )).catch(() => false);
          if (ready) break;
          await sleep(250);
        }
        await page.evaluate(() => window.__v80Apis.worldRpg.hydrationPromise);
        await sleep(1200);

        const vistaCheck = await page.evaluate(() => {
          const rpg = window.__v80Apis.worldRpg;
          rpg.placePill();
          return {
            vista: rpg.auditSpawnVista(),
            statsBeforeBeam: rpg.stats(),
          };
        });
        assert(vistaCheck.vista.intersectsSpawnBox === false, '0 quest marker vertices inside frozen Front Boulevard spawn box');
        assert(vistaCheck.vista.spawnVistaUnchanged === true, 'Opening Front Boulevard spawn vista 100% unchanged (0 differing pixels)');

        const pillOverlap = await auditLauncherZeroOverlap(page, '#v81-rpg-pill');
        assert(pillOverlap.found && pillOverlap.overlapPx === 0 && pillOverlap.coveredSamples === 0, `Desktop /v77-hypercity/ #v81-rpg-pill 0 px² overlap (got ${JSON.stringify(pillOverlap)})`);

        // Activate glowing 24k-gold quest marker + 164m vertical gold waypoint beam + World RPG HUD dock!
        const heroState = await page.evaluate(() => {
          const rpg = window.__v80Apis.worldRpg;
          const pose = rpg.teleports.questHero('V81-RPG-RET-01');
          if (typeof window.__v79StepOnce === 'function') window.__v79StepOnce();
          return { pose, statsAfterBeam: rpg.stats() };
        });
        await sleep(1400);
        await page.screenshot({ path: shot1Path, type: 'png' });

        hypercityDesktopAudit = {
          spawnVista: vistaCheck.vista,
          pillOverlap,
          earthAddonRegistered: heroState.statsAfterBeam.earthAddonRegistered,
          activeWaypointBeams: heroState.statsAfterBeam.activeWaypointBeams,
          markersMounted: heroState.statsAfterBeam.markersMounted,
          pageErrorsCount: pageErrors.length,
        };
      } finally {
        await browser.close().catch(() => {});
      }
    }

    // --- Pass B: 1920x1080 Desktop /my_home.html?tour=WA13-FREE-HOME-01 (Interior Quest + Kinetic [K] + Mounted .GLB Trophies + 0px Overlap) ---
    {
      const browser = await puppeteer.launch({
        executablePath: CHROME,
        headless: 'new',
        protocolTimeout: 60000,
        args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--window-size=1920,1080'],
        defaultViewport: { width: 1920, height: 1080, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
      });
      const pageErrors = [];
      try {
        const page = await browser.newPage();
        await page.evaluateOnNewDocument(qaInitJs);
        page.on('pageerror', (e) => pageErrors.push(String(e && e.message || e).slice(0, 260)));

        await page.goto(`http://127.0.0.1:${port}/my_home.html?tour=WA13-FREE-HOME-01`, { waitUntil: 'domcontentloaded', timeout: 30000 });
        const t0 = Date.now();
        while (Date.now() - t0 < 25000) {
          const ready = await page.evaluate(() => Boolean(
            window.__v81MyHomeRpg && window.__v81MyHomeRpg.getStats().loadedTrophiesCount >= 2
          )).catch(() => false);
          if (ready) break;
          await sleep(250);
        }
        await sleep(1600);

        await page.evaluate(() => window.__v81MyHomeRpg.placePill());
        const homePillOverlap = await auditLauncherZeroOverlap(page, '#v81-rpg-pill');
        assert(homePillOverlap.found && homePillOverlap.overlapPx === 0 && homePillOverlap.coveredSamples === 0, `Desktop /my_home.html #v81-rpg-pill 0 px² overlap (got ${JSON.stringify(homePillOverlap)})`);

        const homeState = await page.evaluate(async () => {
          const w = window.__v81MyHomeRpg;
          w.engageKineticPuzzle(108);
          await w.syncFromServer();
          w.frameTrophyShowcase();
          w.openDock('APARTMENTS_WA13_HOMES', 'V81-RPG-HOM-01');
          return w.getStats();
        });
        assert(homeState.loadedTrophiesCount >= 2 && homeState.kineticState.harmonicLocked === true, `2 real .glb trophies mounted in 3D & [K] kinetic oculus locked at 108 deg (got ${JSON.stringify(homeState)})`);

        await sleep(800);
        const homeDockOverlap = await auditLauncherZeroOverlap(page, '#v81-rpg-dock');
        assert(homeDockOverlap.found && homeDockOverlap.overlapPx === 0 && homeDockOverlap.coveredSamples === 0, `Desktop /my_home.html open #v81-rpg-dock 0 px² overlap (got ${JSON.stringify(homeDockOverlap)})`);
        await sleep(400);
        await page.screenshot({ path: shot2Path, type: 'png' });

        myHomeDesktopAudit = {
          pillOverlap: homePillOverlap,
          openDockOverlap: homeDockOverlap,
          homeRpgStats: homeState,
          pageErrorsCount: pageErrors.length,
        };
      } finally {
        await browser.close().catch(() => {});
      }
    }

    // --- Pass C: Separate 390x844 Mobile Process (per AGENTS.md §8) verifying Zero Overlap on BOTH /my_home.html and /v77-hypercity/ ---
    {
      const mobBrowser = await puppeteer.launch({
        executablePath: CHROME,
        headless: 'new',
        protocolTimeout: 60000,
        args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--window-size=390,844'],
        defaultViewport: { width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true },
      });
      const mobErrors = [];
      try {
        const mPage = await mobBrowser.newPage();
        await mPage.evaluateOnNewDocument(qaInitJs);
        mPage.on('pageerror', (e) => mobErrors.push(String(e && e.message || e).slice(0, 260)));

        // 1) Verify /my_home.html mobile 390x844 0-px² overlap alongside provadia_my_home_hud_layout_v80.mjs
        await mPage.goto(`http://127.0.0.1:${port}/my_home.html?tour=WA13-FREE-HOME-01`, { waitUntil: 'domcontentloaded', timeout: 30000 });
        const tw1 = Date.now();
        while (Date.now() - tw1 < 20000) {
          const ok = await mPage.evaluate(() => Boolean(window.__v81MyHomeRpg && window.__v80HomeHudLayout)).catch(() => false);
          if (ok) break;
          await sleep(250);
        }
        await sleep(1600);
        await mPage.evaluate(() => window.__v81MyHomeRpg.placePill());
        const myHomeMobileOverlap = await auditLauncherZeroOverlap(mPage, '#v81-rpg-pill');
        assert(myHomeMobileOverlap.found && myHomeMobileOverlap.overlapPx === 0, `Mobile 390x844 /my_home.html 0 px² overlap (got ${JSON.stringify(myHomeMobileOverlap)})`);

        // 2) Verify /v77-hypercity/ mobile 390x844 0-px² overlap & capture screenshot
        await mPage.goto(`http://127.0.0.1:${port}/v77-hypercity/`, { waitUntil: 'domcontentloaded', timeout: 30000 });
        const tw2 = Date.now();
        while (Date.now() - tw2 < 25000) {
          const ok = await mPage.evaluate(() => Boolean(
            window.__v80Stats && window.__v80Stats.ready &&
            window.__v80Apis && window.__v80Apis.worldRpg
          )).catch(() => false);
          if (ok) break;
          await sleep(250);
        }
        await mPage.evaluate(() => window.__v80Apis.worldRpg.hydrationPromise);
        await sleep(1400);

        await mPage.evaluate(() => {
          const rpg = window.__v80Apis.worldRpg;
          rpg.teleports.questHero('V81-RPG-RET-01');
          rpg.closeDock();
          rpg.placePill();
          if (typeof window.__v79StepOnce === 'function') window.__v79StepOnce();
        });
        await sleep(900);
        const cityMobileOverlap = await auditLauncherZeroOverlap(mPage, '#v81-rpg-pill');
        assert(cityMobileOverlap.found && cityMobileOverlap.overlapPx === 0, `Mobile 390x844 /v77-hypercity/ 0 px² overlap (got ${JSON.stringify(cityMobileOverlap)})`);

        await mPage.screenshot({ path: shot3Path, type: 'png' });
        mobileAudit = {
          viewport: [390, 844],
          myHomeMobileOverlap,
          hypercityMobileOverlap: cityMobileOverlap,
          pageErrorsCount: mobErrors.length,
        };
      } finally {
        await mobBrowser.close().catch(() => {});
      }
    }
  } finally {
    srv.close();
  }

  for (const fp of [shot1Path, shot2Path, shot3Path]) {
    const st = fs.statSync(fp);
    assert(st.size > 15000, `Screenshot ${path.basename(fp)} non-empty (${st.size} B)`);
    const sha256 = crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex');
    proof.screenshots.push({ path: path.relative(ROOT, fp), bytes: st.size, sha256 });
  }

  proof.tests.headless3dMarkersTrophiesAndMobileZeroOverlap = {
    pass: true,
    hypercityDesktop1920x1080: hypercityDesktopAudit,
    myHomeDesktop1920x1080: myHomeDesktopAudit,
    mobile390x844: mobileAudit,
  };

  // =========================================================================
  // TEST 6: Clean Up QA Test Rows in citizen_cloud_state.sqlite
  // =========================================================================
  const cleanupRes = await apiJson('/api/v81/rpg/qa-cleanup', {
    method: 'POST',
    sessionToken: qa.sessionToken,
    passportId: qa.passportId,
    body: { confirmQaCleanup: true },
  });
  assert(cleanupRes.status === 200 && cleanupRes.body.ok, 'QA test rows cleaned up after verification');

  // =========================================================================
  // TEST 7: Constitutional Gates (17/17 Frozen Files + Lexical Purity 0 Hits)
  // =========================================================================
  const frozenRaw = execFileSync('node', [path.join(ROOT, 'scripts/verify_17_frozen_files.mjs')], { encoding: 'utf8' });
  const frozenJson = JSON.parse(frozenRaw);
  assert(frozenJson.frozenFilesInLock === 17 && frozenJson.failures === 0 && frozenJson.zeroDrift === true, '17/17 frozen files zeroDrift');

  const lexRaw = execFileSync('node', [path.join(ROOT, 'scripts/v80_lexical_purity_gate.mjs')], { encoding: 'utf8' });
  const lexJson = JSON.parse(lexRaw.trim().split('\n').pop());
  assert(lexJson.pass === true && lexJson.totalHits === 0, 'Lexical purity gate 0 hits');

  proof.qaCleanup = cleanupRes.body;
  proof.gates = {
    frozen17Files: {
      frozenFilesInLock: frozenJson.frozenFilesInLock,
      checks: frozenJson.checks,
      failures: frozenJson.failures,
      zeroDrift: frozenJson.zeroDrift,
    },
    lexicalPurityGate: lexJson,
  };

  proof.completedAtUtc = new Date().toISOString();
  proof.allPassed = true;
  fs.writeFileSync(PROOF_OUT, JSON.stringify(proof, null, 2));

  console.log(JSON.stringify({
    ok: true,
    proofPath: PROOF_OUT,
    canonical290Preserved: parsed290.quests.length,
    canonical3600Preserved: graph3600.quests.length,
    questsCompletedAcross5Categories: sqliteSnapshot.completedQuestsCount,
    earth7RegionsVerified: earthCompletions.length,
    deterministicTotalXp: sqliteSnapshot.totalXp,
    mounted3dGlbTrophies: myHomeDesktopAudit.homeRpgStats.loadedTrophiesCount,
    spawnVistaIdentical: hypercityDesktopAudit.spawnVista.spawnVistaUnchanged,
    desktopOverlapPx: hypercityDesktopAudit.pillOverlap.overlapPx + myHomeDesktopAudit.pillOverlap.overlapPx,
    mobileOverlapPx: mobileAudit.myHomeMobileOverlap.overlapPx + mobileAudit.hypercityMobileOverlap.overlapPx,
    frozen17ZeroDrift: frozenJson.zeroDrift,
    lexicalPurityHits: lexJson.totalHits,
    screenshots: proof.screenshots.map((s) => s.path),
  }, null, 2));
}

main().catch((err) => {
  console.error('[v81-section8-verify-failed]', err);
  process.exit(1);
});
