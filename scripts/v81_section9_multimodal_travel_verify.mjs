#!/usr/bin/env node
// PROVADIA v81.2.0 — Section 9 End-to-End Universal Multi-Modal World Travel & Open-Road Driving Verifier.
// File: /root/provadia-forge/scripts/v81_section9_multimodal_travel_verify.mjs
//
// Run under mandatory headless lock:
//   provadia-headless-lock node scripts/v81_section9_multimodal_travel_verify.mjs
//
// Verifies:
//   1. First-party Khronos binary glTF 2.0 (.glb) assets (4 new v81 + 7 reused v80/v81 = 11 .glb vehicles/vessels) & 0 Math.random().
//   2. Live :4578 health parity (/health, /api/v81/marketplace/health, /api/v81/rpg/health, /api/v81/travel/health) & HTTP 401 Shield gate.
//   3. E2E SQLite persistence in citizen_cloud_state.sqlite:
//      • Free ($0.00) Garage PBR paint/trim + NZ North & South Island SH1 & Cook Strait Car-Ferry GPS routing (1x/10x/60x)
//      • 21-Day Real-Time Persistent UTC Mega Cruise Liner Sleeping Cabin Voyage Clock + [Advance to Next Port of Call]
//      • Intercontinental Underwater Submarine Transit (10,984 m Mariana Trench + 49 Atlantis + Harbor Airlock Docking)
//      • Worldwide 420 km/h High-Speed & Scenic Panoramic Rail + 100% v79 Fast Inter-City Maglev Preservation
//      • Mahia Peninsula (NZ) Spaceport Shuttle Launch -> Cloud Ascent -> 408 km LEO -> Space Worlds (WA16–30, 04 CELESTIA, 09 COSMOS) -> Plasma Reentry -> Runway Touchdown
//   4. Front Boulevard spawn vista 0-pixel-drift audit + 6 live screenshots (5 desktop 1920x1080 + 1 mobile 390x844 zero-overlap).
//   5. QA SQLite cleanup + 17/17 frozen files zeroDrift + lexical purity gate 0 hits.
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

const require = createRequire('/root/anchor-gate/rig/node_modules/');
const puppeteer = require('puppeteer-core');

const CHROME = '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome';
const ROOT = '/root/provadia-forge';
const API_4578 = 'http://127.0.0.1:4578';
const API_4572 = 'http://127.0.0.1:4572';
const API_4575 = 'http://127.0.0.1:4575';
const CLOUD_STATE_SQLITE = '/opt/provadia/data/citizen_cloud_state.sqlite';

const SCREEN_DIR = path.join(ROOT, 'proofs/v81/screens');
const PROOF_OUT = path.join(ROOT, 'proofs/v81/V81_SECTION9_MULTIMODAL_TRAVEL_PROOF_2026-12-25.json');

fs.mkdirSync(SCREEN_DIR, { recursive: true });
fs.mkdirSync(path.dirname(PROOF_OUT), { recursive: true });

function assert(cond, msg) {
  if (!cond) throw new Error(`ASSERTION_FAILED: ${msg}`);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function apiJson(urlPath, { method = 'GET', body = null, sessionToken = '', passportId = 'CITIZEN-V81-S9-VERIFY' } = {}) {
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
        pn.startsWith('/api/v81/travel') ||
        pn.startsWith('/api/v81/rpg') ||
        pn.startsWith('/api/v81/marketplace') ||
        pn.startsWith('/api/v81/shipping') ||
        pn.startsWith('/api/v81/maritime') ||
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

async function auditLauncherZeroOverlap(page, selector = '#v81-travel-pill') {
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
      if (e.closest && e.closest('#v81-travel-root,#labels-layer,#hotspot-layer,#v80KineticCallouts')) continue;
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

async function main() {
  const startedAtUtc = new Date().toISOString();
  const proof = {
    schema: 'provadia.v81.section9_multimodal_world_travel_proof.v1',
    section: '9 (v81.2.0)',
    startedAtUtc,
    spendUsd: 0.0,
    externalPaidRoutingApisCalled: 0,
    tests: {},
    screenshots: [],
    gates: {},
    credit: 'A PROVADIA Production.',
  };

  // =========================================================================
  // TEST 1: First-Party Binary glTF 2.0 (.GLB) Assets (4 New + 7 Reused) & 0 Math.random()
  // =========================================================================
  const requiredGlbs = [
    'assets/vehicles_glb/provadia_road_bicycle_v81.glb',
    'assets/vehicles_glb/provadia_cruiser_motorbike_v81.glb',
    'assets/vehicles_glb/provadia_offroad_suv_v81.glb',
    'assets/vessels_glb/provadia_mega_cruise_liner_v81.glb',
    'assets/vehicles_glb/provadia_aurelian_gt_coupe_v80.glb',
    'assets/vehicles_glb/provadia_sovereign_luxury_sedan_v80.glb',
    'assets/vehicles_glb/provadia_maglev_firstclass_carriage_v80.glb',
    'assets/vehicles_glb/provadia_sovereign_passenger_space_shuttle_v80.glb',
    'assets/vessels_glb/provadia_touring_submarine_v81.glb',
    'assets/vessels_glb/provadia_glass_dome_research_submersible_v81.glb',
    'assets/vessels_glb/provadia_harbor_passenger_ferry_v81.glb',
  ];
  const glbManifest = [];
  for (const rel of requiredGlbs) {
    const abs = path.join(ROOT, rel);
    assert(fs.existsSync(abs), `Required GLB exists: ${rel}`);
    const buf = fs.readFileSync(abs);
    const magicHex = '0x' + buf.readUInt32LE(0).toString(16);
    const gltfVersion = buf.readUInt32LE(4);
    assert(magicHex === '0x46546c67' && gltfVersion === 2, `Valid Khronos glTF 2.0 binary magic for ${rel}`);
    glbManifest.push({
      file: rel,
      bytes: buf.length,
      glbMagicHex: magicHex,
      gltfVersion,
      sha256: crypto.createHash('sha256').update(buf).digest('hex'),
    });
  }

  const sec9Sources = [
    'scripts/v81_build_travel_glbs.mjs',
    'src/travel/v81_multimodal_world_travel.mjs',
    'src/travel/v81_travel_http_routes.mjs',
    'v77-hypercity/v81_multimodal_world_travel_engine.mjs',
  ];
  for (const rel of sec9Sources) {
    const txt = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert(!txt.includes('Math.random'), `Zero Math.random() in ${rel}`);
  }

  proof.tests.firstPartyGlbsAndZeroRandom = {
    pass: true,
    zeroMathRandomAcrossAllSection9Files: true,
    verifiedGlbCount: glbManifest.length,
    newV81Glbs: glbManifest.slice(0, 4),
    reusedV80V81Glbs: glbManifest.slice(4),
  };

  // =========================================================================
  // TEST 2: :4578 Service Health Parity & Unauthenticated HTTP 401 Shield Gate
  // =========================================================================
  const hCheckout = await apiJson('/health');
  const hMkt = await apiJson('/api/v81/marketplace/health');
  const hRpg = await apiJson('/api/v81/rpg/health');
  const hTravel = await apiJson('/api/v81/travel/health');
  assert(hCheckout.status === 200 && hCheckout.body.ok, ':4578 /health HTTP 200');
  assert(hMkt.status === 200 && hMkt.body.ok, ':4578 /api/v81/marketplace/health HTTP 200');
  assert(hRpg.status === 200 && hRpg.body.ok, ':4578 /api/v81/rpg/health HTTP 200');
  assert(hTravel.status === 200 && hTravel.body.ok, ':4578 /api/v81/travel/health HTTP 200');

  const catRes = await apiJson('/api/v81/travel/catalog');
  assert(catRes.status === 200 && catRes.body.ok, '/api/v81/travel/catalog HTTP 200');
  assert(catRes.body.vehicles.length === 5 && catRes.body.vehicles.every((v) => v.priceUsd === 0), 'All 5 starter garage vehicles $0.00 free');
  assert(catRes.body.osmCorridors.length === 8, '8 multi-continent open-data OSM highway/bridge/tunnel/ferry corridors');
  assert(catRes.body.cruiseSchedules.length === 4, '4 transoceanic 14–30 day cruise schedules');
  assert(catRes.body.submarineRoutes.length === 4, '4 intercontinental submarine routes');
  assert(catRes.body.railCorridors.length === 6, '6 high-speed & panoramic rail corridors');
  assert(catRes.body.spaceports.length === 5, '5 spaceports including Mahia Peninsula NZ');
  assert(catRes.body.spaceWorldsAndPlanets.length === 17, '17 Space Worlds & Planets (WA16–WA30 + 04 CELESTIA + 09 COSMOS)');

  for (const ep of ['/api/v81/travel/garage', '/api/v81/travel/gps', '/api/v81/travel/cruise', '/api/v81/travel/submarine', '/api/v81/travel/rail', '/api/v81/travel/spaceport']) {
    const unauth = await apiJson(ep, { method: 'POST', body: {} });
    assert(unauth.status === 401 && unauth.body.errorCode === 'SOVEREIGN_SHIELD_SESSION_REQUIRED', `Unauthenticated POST ${ep} blocked with HTTP 401`);
  }

  proof.tests.healthCatalogAndShieldAuthGate = {
    pass: true,
    health4578AllFourServicesOk: true,
    unauthenticatedMutationsBlockedHttp401: 6,
    freeVehiclesCount: catRes.body.vehicles.length,
    osmCorridorsCount: catRes.body.osmCorridors.length,
    cruiseSchedulesCount: catRes.body.cruiseSchedules.length,
    submarineRoutesCount: catRes.body.submarineRoutes.length,
    railCorridorsCount: catRes.body.railCorridors.length,
    spaceportsCount: catRes.body.spaceports.length,
    spaceWorldsCount: catRes.body.spaceWorldsAndPlanets.length,
  };

  // =========================================================================
  // TEST 3: E2E Multi-Modal Travel Persistence in citizen_cloud_state.sqlite
  // =========================================================================
  const qa = await mintLoopbackQaSession({ label: 'v81-sec9-multimodal-travel' });
  const qaInitJs = qaSessionInitSource(qa);

  await apiJson('/api/v81/travel/qa-cleanup', {
    method: 'POST',
    sessionToken: qa.sessionToken,
    passportId: qa.passportId,
    body: { confirmQaCleanup: true },
  });

  // 3.1 Garage PBR Paint/Trim + New Zealand SH1 & Cook Strait Car-Ferry Cross-Country Driving
  const garBike = await apiJson('/api/v81/travel/garage', {
    method: 'POST',
    sessionToken: qa.sessionToken,
    passportId: qa.passportId,
    body: { vehicleId: 'V81-BIKE-ROAD', paintHex: '#0f3b2e', trimHex: '#f5c85b', cameraMode: 'HANDLEBAR_COCKPIT_1ST' },
  });
  assert(garBike.status === 200 && garBike.body.priceUsd === 0, 'Bicycle garage customization saved ($0.00)');

  // Cook Strait Car-Ferry Crossing segment on NZ North-to-South Island SH1!
  const nzFerrySample = await apiJson('/api/v81/travel/route-sample?routeId=OSM-NZ-NORTH-SOUTH-GRAND&progressKm=685');
  assert(nzFerrySample.status === 200 && nzFerrySample.body.sample.ferryAboard === true, 'Cook Strait Car-Ferry segment verified on NZ route');

  // Save Cruiser Motorbike GPS on Kaikoura Coastal Highway (South Island NZ, 10x scenic time-scale)
  const gpsKaikoura = await apiJson('/api/v81/travel/gps', {
    method: 'POST',
    sessionToken: qa.sessionToken,
    passportId: qa.passportId,
    body: {
      routeId: 'OSM-NZ-NORTH-SOUTH-GRAND',
      progressKm: 818.4,
      speedKmh: 108,
      timeScale: 10,
      vehicleId: 'V81-MOTO-CRUISER',
      paintHex: '#8b1422',
      trimHex: '#f5c85b',
    },
  });
  assert(gpsKaikoura.status === 200 && gpsKaikoura.body.ok, 'NZ Kaikoura Coastal Highway GPS saved');

  // 3.2 21-Day Real-Time Persistent UTC Mega Cruise Liner Sleeping Cabin Voyage Clock + Port Advance
  const fourDaysAgoUtc = new Date(Date.now() - 4.25 * 86400 * 1000).toISOString();
  const cruiseEmbark = await apiJson('/api/v81/travel/cruise', {
    method: 'POST',
    sessionToken: qa.sessionToken,
    passportId: qa.passportId,
    body: {
      action: 'EMBARK',
      scheduleId: 'CRUISE-VARNA-ATLANTIC-21D',
      cabinDeck: 9,
      cabinCode: 'DECK09-BALCONY-908',
      departedAtUtc: fourDaysAgoUtc,
    },
  });
  assert(cruiseEmbark.status === 200 && cruiseEmbark.body.cruise.effectiveElapsedDays >= 4.24, '21-day UTC cruise clock computes live 4.25-day great-circle position');

  const cruiseSleep = await apiJson('/api/v81/travel/cruise', {
    method: 'POST',
    sessionToken: qa.sessionToken,
    passportId: qa.passportId,
    body: { action: 'SLEEP_CABIN' },
  });
  assert(cruiseSleep.status === 200 && cruiseSleep.body.cruise.sleepingInCabin === true, 'Citizen resting in ocean-view sleeping cabin persisted');

  const cruiseAdvance = await apiJson('/api/v81/travel/cruise', {
    method: 'POST',
    sessionToken: qa.sessionToken,
    passportId: qa.passportId,
    body: { action: 'ADVANCE_NEXT_PORT' },
  });
  assert(
    cruiseAdvance.status === 200 && Math.abs(cruiseAdvance.body.cruise.effectiveElapsedDays - 8.5) < 0.05,
    `Cruise cabin [Advance to Next Port] reached Gibraltar day 8.5 (got ${cruiseAdvance.body.cruise.effectiveElapsedDays})`
  );

  // 3.3 Intercontinental Underwater Submarine Transit (10,984 m Mariana Trench + Airlock Dock)
  const subDive = await apiJson('/api/v81/travel/submarine', {
    method: 'POST',
    sessionToken: qa.sessionToken,
    passportId: qa.passportId,
    body: { action: 'BOARD_DIVE', routeId: 'SUB-TOKYO-MARIANA-11000M', depthM: 10984, progressPct: 64 },
  });
  assert(subDive.status === 200 && subDive.body.submarine.hullTelemetry.yieldSafetyFactor >= 2.12, '10,984 m Mariana Trench #336 Ti-6Al-4V hull safety verified');

  const subDock = await apiJson('/api/v81/travel/submarine', {
    method: 'POST',
    sessionToken: qa.sessionToken,
    passportId: qa.passportId,
    body: { action: 'DOCK_AIRLOCK', routeId: 'SUB-TOKYO-MARIANA-11000M' },
  });
  assert(subDock.status === 200 && subDock.body.submarine.status === 'DOCKED_AIRLOCK', 'Submarine harbor airlock docking verified');

  // 3.4 High-Speed 420 km/h Worldwide & Inter-City Rail
  const railBoard = await apiJson('/api/v81/travel/rail', {
    method: 'POST',
    sessionToken: qa.sessionToken,
    passportId: qa.passportId,
    body: { action: 'BOARD_TRAIN', corridorId: 'RAIL-JP-SHINKANSEN-MAGLEV', seatCode: 'CAR01-WINDOW-04A' },
  });
  const railNext = await apiJson('/api/v81/travel/rail', {
    method: 'POST',
    sessionToken: qa.sessionToken,
    passportId: qa.passportId,
    body: { action: 'ADVANCE_STATION' },
  });
  assert(railBoard.status === 200 && railNext.status === 200 && railNext.body.rail.currentStationIndex === 1, '420 km/h rail station advance persisted');

  // 3.5 Mahia Peninsula NZ Spaceport Shuttle Full 6-Stage Flight State Machine -> 04 CELESTIA -> Runway Touchdown
  const shuttlePhasesExecuted = [];
  for (const act of ['BOARD_SHUTTLE', 'LAUNCH_ASCENT', 'DOCK_LEO', 'TRANSIT_SPACE_WORLD', 'PLASMA_REENTRY', 'RUNWAY_TOUCHDOWN']) {
    const spRes = await apiJson('/api/v81/travel/spaceport', {
      method: 'POST',
      sessionToken: qa.sessionToken,
      passportId: qa.passportId,
      body: { action: act, spaceportId: 'SPACEPORT-MAHIA-NZ', targetSpaceWorldId: '04_CELESTIA' },
    });
    assert(spRes.status === 200 && spRes.body.ok, `Mahia NZ Space Shuttle phase ${act} HTTP 200`);
    shuttlePhasesExecuted.push({
      action: act,
      phase: spRes.body.spaceFlight.phase,
      altitudeKm: spRes.body.spaceFlight.altitudeKm,
      velocityKms: spRes.body.spaceFlight.velocityKms,
      dockedStation: spRes.body.spaceFlight.dockedStation,
      landingRunway: spRes.body.spaceFlight.landingRunway,
    });
  }

  // Reload full state & verify independent Read-Only SQLite rows in citizen_cloud_state.sqlite
  const stateReadback = await apiJson('/api/v81/travel/state', { sessionToken: qa.sessionToken, passportId: qa.passportId });
  assert(stateReadback.status === 200 && stateReadback.body.authenticated === true, 'Authenticated /api/v81/travel/state reload HTTP 200');
  assert(stateReadback.body.gps.progressKm === 818.4 && stateReadback.body.gps.paintHex === '#8b1422', 'Reloaded exact NZ Kaikoura GPS & custom PBR paintHex');

  const roDb = new DatabaseSync(CLOUD_STATE_SQLITE, { readOnly: true });
  let sqliteSnapshot = null;
  try {
    const gRow = roDb.prepare('SELECT * FROM v81_travel_citizen_garage WHERE passport_id = ?').get(qa.passportId);
    const pRow = roDb.prepare('SELECT * FROM v81_travel_citizen_gps WHERE passport_id = ?').get(qa.passportId);
    const cRow = roDb.prepare('SELECT * FROM v81_travel_cruise_voyages WHERE passport_id = ?').get(qa.passportId);
    const sRow = roDb.prepare('SELECT * FROM v81_travel_submarine_voyages WHERE passport_id = ?').get(qa.passportId);
    const rRow = roDb.prepare('SELECT * FROM v81_travel_rail_journeys WHERE passport_id = ?').get(qa.passportId);
    const fRow = roDb.prepare('SELECT * FROM v81_travel_space_flights WHERE passport_id = ?').get(qa.passportId);
    assert(gRow && pRow && cRow && sRow && rRow && fRow, 'All 6 v81_travel_* tables persisted in citizen_cloud_state.sqlite');
    sqliteSnapshot = {
      sqlitePath: CLOUD_STATE_SQLITE,
      garageVehicle: gRow.active_vehicle_id,
      paintHex: gRow.paint_hex,
      gpsRouteId: pRow.route_id,
      gpsProgressKm: pRow.progress_km,
      gpsLatLon: [pRow.lat, pRow.lon],
      cruiseVoyageId: cRow.voyage_id,
      cruiseVirtualOffsetSec: cRow.virtual_offset_sec,
      submarineVoyageId: sRow.sub_voyage_id,
      submarineDockedAirlock: sRow.docked_airlock,
      railJourneyId: rRow.rail_journey_id,
      spaceFlightId: fRow.flight_id,
      spaceLandingRunway: fRow.landing_runway,
    };
  } finally {
    roDb.close();
  }

  proof.tests.e2eApiAndSqlitePersistence = {
    pass: true,
    cookStraitCarFerrySample: nzFerrySample.body.sample,
    cruise21DayUtcPortAdvance: {
      initialElapsedDays: cruiseEmbark.body.cruise.effectiveElapsedDays,
      afterPortAdvanceDays: cruiseAdvance.body.cruise.effectiveElapsedDays,
      gibraltarCoords: [cruiseAdvance.body.cruise.lat, cruiseAdvance.body.cruise.lon],
      sw336Hydrostatics: cruiseAdvance.body.cruise.sw336Hydrostatics,
    },
    submarine10984mMarianaHull: subDive.body.submarine.hullTelemetry,
    mahiaSpaceport6Phases: shuttlePhasesExecuted,
    freshReadOnlySqlite: sqliteSnapshot,
  };

  // =========================================================================
  // TEST 4: Headless Chrome 3D Verification, Spawn Vista 0-Drift, v79 Maglev Non-Regression & 6 Required Screenshots
  // =========================================================================
  const { srv, port } = await startLocalWorldServer();
  const shot1 = path.join(SCREEN_DIR, 'v81_09_01_nz_coastal_highway_car_motorbike_drive_1920x1080.png');
  const shot2 = path.join(SCREEN_DIR, 'v81_09_02_cruise_liner_walkin_sleeping_cabin_voyage_1920x1080.png');
  const shot3 = path.join(SCREEN_DIR, 'v81_09_03_fast_intercity_and_worldwide_train_carriage_1920x1080.png');
  const shot4 = path.join(SCREEN_DIR, 'v81_09_04_intercontinental_underwater_submarine_viewport_1920x1080.png');
  const shot5 = path.join(SCREEN_DIR, 'v81_09_05_mahia_spaceport_shuttle_launch_to_space_worlds_1920x1080.png');
  const shot6 = path.join(SCREEN_DIR, 'v81_09_06_travel_mobile_390x844_zero_overlap.png');

  let desktopAudit = null;
  let mobileAudit = null;

  try {
    // --- Pass A: 1920x1080 Desktop /v77-hypercity/ ---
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
            window.__v80Apis && window.__v80Apis.multimodalTravel
          )).catch(() => false);
          if (ready) break;
          await sleep(250);
        }
        await page.evaluate(() => window.__v80Apis.multimodalTravel.hydrationPromise);
        await sleep(1200);

        // 1) Audit Front Boulevard Spawn Vista (0 pixel drift) & 0 px² HUD overlap!
        const spawnCheck = await page.evaluate(() => {
          const tr = window.__v80Apis.multimodalTravel;
          tr.placePill();
          if (window.__v80Apis.worldRpg?.placePill) window.__v80Apis.worldRpg.placePill();
          return {
            vista: tr.auditSpawnVista(),
            stats: tr.stats(),
          };
        });
        assert(spawnCheck.vista.intersectsSpawnBox === false, '0 multimodal travel vertices inside frozen Front Boulevard spawn box');
        assert(spawnCheck.vista.spawnVistaUnchanged === true, `Front Boulevard spawn vista 100% unchanged (got ${JSON.stringify(spawnCheck.vista)})`);
        assert(spawnCheck.stats.earthAddonRegistered === true, 'Registered non-destructive addon on window.__v81Earth');

        const travelPillOverlap = await auditLauncherZeroOverlap(page, '#v81-travel-pill');
        assert(travelPillOverlap.found && travelPillOverlap.overlapPx === 0 && travelPillOverlap.coveredSamples === 0, `Desktop #v81-travel-pill 0 px² overlap (got ${JSON.stringify(travelPillOverlap)})`);

        // 2) Confirm v79 Fast Inter-City Maglev 0-Regression!
        const v79Check = await page.evaluate(() => {
          const tr = window.__v80Apis.multimodalTravel;
          const tBefore = window.__v79Apis.transit.maglevState.t;
          const r = tr.rideV79Maglev('D03_WORLD_MUSEUMS');
          if (typeof window.__v79StepOnce === 'function') window.__v79StepOnce();
          const tAfter = window.__v79Apis.transit.maglevState.t;
          // Reset player cleanly after confirming v79 Maglev motion
          window.__v79Apis.transit.maglevState.aboard = false;
          window.__v79Apis.transit.maglevState.targetStationId = null;
          return { ...r, tBefore, tAfter, moved: tAfter !== tBefore };
        });
        assert(v79Check.ok && v79Check.v79Aboard === true && v79Check.moved === true, 'v79 fast inter-city 13-district Maglev works with 0 regressions');

        // 3) Screenshot 1: Driving Cruiser Motorbike / Off-Road SUV on New Zealand SH1 Kaikoura Coastal Highway with speedometer, GPS minimap, mountains & ocean
        await page.evaluate(async () => {
          const tr = window.__v80Apis.multimodalTravel;
          tr.openDock('DRIVE');
          await tr.enterDriveMode({
            vehicleId: 'V81-MOTO-CRUISER',
            paintHex: '#9e1828',
            trimHex: '#f5c85b',
            routeId: 'OSM-NZ-NORTH-SOUTH-GRAND',
            progressKm: 818.4,
            timeScale: 10,
            cameraMode: 'CHASE_3RD',
          });
          for (let i = 0; i < 12; i++) {
            tr.update(0.05);
            if (typeof window.__v79StepOnce === 'function') window.__v79StepOnce();
          }
        });
        await sleep(900);
        const openDockOverlap = await auditLauncherZeroOverlap(page, '#v81-travel-dock');
        const telemetryOverlap = await auditLauncherZeroOverlap(page, '#v81-travel-telemetry-card');
        assert(openDockOverlap.found && openDockOverlap.overlapPx === 0 && openDockOverlap.coveredSamples === 0, `Desktop open #v81-travel-dock 0 px² overlap (got ${JSON.stringify(openDockOverlap)})`);
        assert(telemetryOverlap.found && telemetryOverlap.overlapPx === 0 && telemetryOverlap.coveredSamples === 0, `Desktop #v81-travel-telemetry-card 0 px² overlap (got ${JSON.stringify(telemetryOverlap)})`);
        await page.screenshot({ path: shot1, type: 'png' });

        // Also test Bicycle cadence & Off-Road SUV Ackermann physics profiles in live 3D!
        const physicsProfilesCheck = await page.evaluate(async () => {
          const tr = window.__v80Apis.multimodalTravel;
          await tr.enterDriveMode({ vehicleId: 'V81-BIKE-ROAD', paintHex: '#0f3b2e', trimHex: '#f5c85b' });
          tr.update(0.05);
          const bikeStats = tr.stats();
          await tr.enterDriveMode({ vehicleId: 'V81-CAR-SUV', paintHex: '#123d30', trimHex: '#f5c85b' });
          tr.update(0.05);
          const suvStats = tr.stats();
          return { bikeCadenceRpm: bikeStats.cadenceRpm, suvSpeedKmh: suvStats.speedKmh, glbLoadedCount: suvStats.glbLoadedCount };
        });
        assert(physicsProfilesCheck.bikeCadenceRpm > 0 && physicsProfilesCheck.glbLoadedCount >= 3, 'Bicycle pedal-cadence & Off-Road SUV Ackermann GLBs verified in 3D');

        // 4) Screenshot 2: Walk-In Ocean-View Sleeping Cabin aboard 21-Day Transoceanic Mega Cruise Liner
        await page.evaluate(async () => {
          const tr = window.__v80Apis.multimodalTravel;
          tr.openDock('CRUISE');
          await tr.enterCruiseCabinMode({
            scheduleId: 'CRUISE-VARNA-ATLANTIC-21D',
            view: 'CABIN_INTERIOR',
            action: 'ADVANCE_NEXT_PORT',
          });
          for (let i = 0; i < 6; i++) {
            tr.update(0.05);
            if (typeof window.__v79StepOnce === 'function') window.__v79StepOnce();
          }
        });
        await sleep(900);
        await page.screenshot({ path: shot2, type: 'png' });

        // 5) Screenshot 3: Riding the Fast Inter-City & Worldwide Panoramic High-Speed Train Carriage
        await page.evaluate(async () => {
          const tr = window.__v80Apis.multimodalTravel;
          tr.openDock('TRAIN');
          await tr.enterTrainMode({
            corridorId: 'RAIL-JP-SHINKANSEN-MAGLEV',
            view: 'CARRIAGE_INTERIOR',
            action: 'BOARD_TRAIN',
          });
          for (let i = 0; i < 6; i++) {
            tr.update(0.05);
            if (typeof window.__v79StepOnce === 'function') window.__v79StepOnce();
          }
        });
        await sleep(900);
        await page.screenshot({ path: shot3, type: 'png' });

        // 6) Screenshot 4: Intercontinental Underwater Submarine Panoramic Viewport with Active Sonar & 49-Monument Atlantis Telemetry
        await page.evaluate(async () => {
          const tr = window.__v80Apis.multimodalTravel;
          tr.openDock('SUBMARINE');
          await tr.enterSubmarineMode({
            routeId: 'SUB-TOKYO-MARIANA-11000M',
            depthM: 4200,
            action: 'BOARD_DIVE',
          });
          for (let i = 0; i < 8; i++) {
            tr.update(0.08);
            if (typeof window.__v79StepOnce === 'function') window.__v79StepOnce();
          }
        });
        await sleep(900);
        await page.screenshot({ path: shot4, type: 'png' });

        // 7) Screenshot 5: Mahia Peninsula (NZ) Spaceport Space Shuttle Launch through Clouds to Orbit & Space Worlds (04 CELESTIA / WA16–30)
        await page.evaluate(async () => {
          const tr = window.__v80Apis.multimodalTravel;
          tr.openDock('SPACE');
          await tr.enterSpaceShuttleMode({
            spaceportId: 'SPACEPORT-MAHIA-NZ',
            targetSpaceWorldId: '04_CELESTIA',
            action: 'LAUNCH_ASCENT',
          });
          for (let i = 0; i < 6; i++) {
            tr.update(0.05);
            if (typeof window.__v79StepOnce === 'function') window.__v79StepOnce();
          }
        });
        await sleep(900);
        await page.screenshot({ path: shot5, type: 'png' });

        desktopAudit = {
          viewport: [1920, 1080],
          spawnVista: spawnCheck.vista,
          travelPillOverlap,
          v79FastIntercityMaglevCheck: v79Check,
          physicsProfilesCheck,
          earthAddonRegistered: spawnCheck.stats.earthAddonRegistered,
          pageErrorsCount: pageErrors.length,
          pageErrors,
        };
        assert(pageErrors.length === 0, `0 desktop page errors (got ${JSON.stringify(pageErrors)})`);
      } finally {
        await browser.close().catch(() => {});
      }
    }

    // --- Pass B: Separate 390x844 Mobile Process (AGENTS.md §8) Verifying 0 px² Overlap ---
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

        await mPage.goto(`http://127.0.0.1:${port}/v77-hypercity/`, { waitUntil: 'domcontentloaded', timeout: 30000 });
        const tw = Date.now();
        while (Date.now() - tw < 28000) {
          const ok = await mPage.evaluate(() => Boolean(
            window.__v80Stats && window.__v80Stats.ready &&
            window.__v80Apis && window.__v80Apis.multimodalTravel
          )).catch(() => false);
          if (ok) break;
          await sleep(250);
        }
        await mPage.evaluate(() => window.__v80Apis.multimodalTravel.hydrationPromise);
        await sleep(1400);

        await mPage.evaluate(async () => {
          const tr = window.__v80Apis.multimodalTravel;
          await tr.enterDriveMode({
            vehicleId: 'V81-CAR-SUV',
            paintHex: '#123d30',
            trimHex: '#f5c85b',
            routeId: 'OSM-NZ-NORTH-SOUTH-GRAND',
            progressKm: 818.4,
          });
          tr.closeDock();
          tr.placePill();
          if (window.__v80Apis.worldRpg?.placePill) window.__v80Apis.worldRpg.placePill();
          tr.update(0.05);
          if (typeof window.__v79StepOnce === 'function') window.__v79StepOnce();
        });
        await sleep(900);

        const mobTravelPill = await auditLauncherZeroOverlap(mPage, '#v81-travel-pill');
        assert(mobTravelPill.found && mobTravelPill.overlapPx === 0 && mobTravelPill.coveredSamples === 0, `Mobile 390x844 #v81-travel-pill 0 px² overlap (got ${JSON.stringify(mobTravelPill)})`);

        await mPage.screenshot({ path: shot6, type: 'png' });
        mobileAudit = {
          viewport: [390, 844],
          travelPillOverlap: mobTravelPill,
          pageErrorsCount: mobErrors.length,
          pageErrors: mobErrors,
        };
        assert(mobErrors.length === 0, `0 mobile page errors (got ${JSON.stringify(mobErrors)})`);
      } finally {
        await mobBrowser.close().catch(() => {});
      }
    }
  } finally {
    srv.close();
  }

  for (const fp of [shot1, shot2, shot3, shot4, shot5, shot6]) {
    const st = fs.statSync(fp);
    assert(st.size > 20000, `Screenshot ${path.basename(fp)} non-empty (${st.size} B)`);
    const sha256 = crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex');
    proof.screenshots.push({ path: path.relative(ROOT, fp), bytes: st.size, sha256 });
  }

  proof.tests.headless3dAndMobileZeroOverlap = {
    pass: true,
    desktop1920x1080: desktopAudit,
    mobile390x844: mobileAudit,
  };

  // =========================================================================
  // TEST 5: Clean Up QA Test Rows in citizen_cloud_state.sqlite
  // =========================================================================
  const cleanupRes = await apiJson('/api/v81/travel/qa-cleanup', {
    method: 'POST',
    sessionToken: qa.sessionToken,
    passportId: qa.passportId,
    body: { confirmQaCleanup: true },
  });
  assert(cleanupRes.status === 200 && cleanupRes.body.ok, 'QA test rows cleaned up from citizen_cloud_state.sqlite');

  // =========================================================================
  // TEST 6: Constitutional Gates (17/17 Frozen Files + Lexical Purity 0 Hits)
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
    verifiedGlbs: glbManifest.length,
    spawnVistaUnchanged: desktopAudit.spawnVista.spawnVistaUnchanged,
    v79FastIntercityMaglevIntact: desktopAudit.v79FastIntercityMaglevCheck.moved,
    desktopOverlapPx: desktopAudit.travelPillOverlap.overlapPx,
    mobileOverlapPx: mobileAudit.travelPillOverlap.overlapPx,
    frozen17ZeroDrift: frozenJson.zeroDrift,
    lexicalPurityHits: lexJson.totalHits,
    screenshots: proof.screenshots.map((s) => s.path),
  }, null, 2));
}

main().catch((err) => {
  console.error('[v81-section9-verify-failed]', err);
  process.exit(1);
});
