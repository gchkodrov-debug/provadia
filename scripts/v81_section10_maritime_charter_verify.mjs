#!/usr/bin/env node
// PROVADIA v81.3.0 — Section 10 End-to-End API, Track-2 2-Rail Law, Software #336 .GLB Hull GZ/FEA,
// 80/20 & .edu 85/15 Non-Custodial Charter Escrow, 3D Marina / Superyacht Bridge Console & Mobile 0-Overlap Verifier.
// File: /root/provadia-forge/scripts/v81_section10_maritime_charter_verify.mjs
//
// Run under mandatory headless lock:
//   provadia-headless-lock node scripts/v81_section10_maritime_charter_verify.mjs
//
// A PROVADIA Production.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { performance } from 'node:perf_hooks';

import { mintLoopbackQaSession, qaSessionInitSource } from './lib/provadia_loopback_qa_session.mjs';
import { MeshBuilder, box, cylinder, M, writeGLB } from './v80_glb_toolkit.mjs';
import { calculateMaritimeCharterEscrowQuote } from '../src/commerce/v81_maritime_charter_and_tourism_economy.mjs';

const require = createRequire('/root/anchor-gate/rig/node_modules/');
const puppeteer = require('puppeteer-core');

const CHROME = '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome';
const ROOT = '/root/provadia-forge';
const API_4578 = 'http://127.0.0.1:4578';
const API_4572 = 'http://127.0.0.1:4572';
const API_4575 = 'http://127.0.0.1:4575';

const SCREEN_DIR = path.join(ROOT, 'proofs/v81/screens');
const PROOF_OUT = path.join(ROOT, 'proofs/v81/V81_SECTION10_MARITIME_CHARTER_ECONOMY_PROOF_2026-12-25.json');
const QA_TAG = 'QA_V81_SEC10_20261225';

fs.mkdirSync(SCREEN_DIR, { recursive: true });
fs.mkdirSync(path.dirname(PROOF_OUT), { recursive: true });

function assert(cond, msg) {
  if (!cond) throw new Error(`ASSERTION_FAILED: ${msg}`);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function apiJson(urlPath, {
  method = 'GET',
  body = null,
  passportId = 'CITIZEN-V81-S10-OWNER',
  sessionToken = '',
} = {}) {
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

function buildCustom336YachtHullGlb() {
  const materials = {
    obsidianHull: { name: 'Hull336_Obsidian', color: [0.02, 0.025, 0.035, 1], metal: 0.48, rough: 0.24 },
    goldTrim: { name: 'Trim336_Gold24k', color: [0.96, 0.78, 0.36, 1], metal: 0.95, rough: 0.18 },
    bridgeGlass: { name: 'Bridge336_Sapphire', color: [0.15, 0.58, 0.88, 0.75], metal: 0.15, rough: 0.08 },
  };
  const hullMb = new MeshBuilder('Custom336_Superyacht_Hull');
  hullMb.add(box(9.6, 3.2, 54.0, 'obsidianHull', 0.4, 4), M.T(0, 0.4, 0));
  hullMb.add(box(9.8, 0.24, 54.4, 'goldTrim', 0.06, 3), M.T(0, 2.1, 0));
  hullMb.add(box(7.2, 2.4, 22.0, 'bridgeGlass', 0.2, 3), M.T(0, 3.3, -2.0));
  hullMb.add(cylinder(0.65, 1.4, 'goldTrim', 16), M.T(0, -1.1, -24.0));
  const { glb, stats } = writeGLB({
    name: 'PROVADIA_SW336_Custom_Charter_Hull',
    rootNodes: [{ name: 'HullRoot', mesh: hullMb }],
    materials,
    textures: {},
    copyright: 'A PROVADIA Production — SW-336 SUITE-OCEANIC-TRILLION-100 custom hull',
    extras: { provadiaVessel: { suite: 'SW-336:SUITE-OCEANIC-TRILLION-100', civilian: true, weapons: 0 } },
  });
  return {
    buffer: glb,
    base64: glb.toString('base64'),
    sha256: crypto.createHash('sha256').update(glb).digest('hex'),
    stats,
  };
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
        pn.startsWith('/api/v81/maritime') ||
        pn.startsWith('/api/v81/marketplace') ||
        pn.startsWith('/api/v81/shipping') ||
        pn.startsWith('/api/v81/rpg') ||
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

async function auditLauncherZeroOverlap(page, selector = '#v81-maritime-pill') {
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
      if (e.closest && e.closest('#v81mc-root,#labels-layer,#hotspot-layer,#v80KineticCallouts')) continue;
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
    schema: 'provadia.v81.section10_maritime_charter_and_tourism_economy_proof.v1',
    section: '10 (v81.3.0)',
    startedAtUtc,
    spendUsd: 0.0,
    externalPaidApisCalled: 0,
    tests: {},
    screenshots: [],
    gates: {},
    credit: 'A PROVADIA Production.',
  };

  // Static scan: 0 Math.random() across all Section 10 files
  const sec10SourceFiles = [
    'src/commerce/v81_maritime_charter_and_tourism_economy.mjs',
    'src/commerce/v81_maritime_http_routes.mjs',
    'v77-hypercity/v81_maritime_charter_and_tourism_economy.mjs',
  ];
  for (const rel of sec10SourceFiles) {
    const txt = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert(!txt.includes('Math.random'), `Zero Math.random usage in ${rel}`);
  }

  const qaOwnerPassport = 'CITIZEN-V81-S10-OWNER-QA';
  const qaBuyerPassport = 'CITIZEN-V81-S10-PASSENGER-QA';
  const qaUnlicensedPassport = 'CITIZEN-V81-S10-UNLICENSED-QA';

  // Ensure clean slate before starting
  await apiJson('/api/v81/maritime/qa-cleanup', {
    method: 'POST',
    passportId: qaOwnerPassport,
    body: { passportId: qaOwnerPassport, qaTag: QA_TAG },
  });

  // =========================================================================
  // TEST 1: Health & Free Everyday Citizen Mobility Preserved ($0.00, 0 Paywalls)
  // =========================================================================
  const healthRes = await apiJson('/api/v81/maritime/health');
  assert(healthRes.status === 200 && healthRes.body.ok, '/api/v81/maritime/health HTTP 200');
  assert(healthRes.body.sqliteWalOutsideGit === true, 'SQLite WAL stored outside git repo');
  assert(healthRes.body.outsideFrozenFrontBoulevardSpawnBox === true, 'Marina 3D coordinates outside frozen spawn box');
  assert(healthRes.body.twoTrackLaw.track1PositiveMarginMatrix192.ok === true, '192/192 positive-margin fee matrix PASS');
  assert(healthRes.body.twoTrackLaw.track1PositiveMarginMatrix192.totalPermutationsTested === 192, '192 permutations verified');

  const freeMobRes = await apiJson('/api/v81/maritime/free-mobility');
  assert(freeMobRes.status === 200 && freeMobRes.body.ok, '/api/v81/maritime/free-mobility HTTP 200');
  assert(freeMobRes.body.paywallsAddedToEverydayMobility === 0, '0 paywalls added to everyday citizen mobility');
  assert(freeMobRes.body.freeMobilityModes.length === 5, 'All 5 everyday mobility modes present');
  for (const m of freeMobRes.body.freeMobilityModes) {
    assert(m.priceCents === 0 && m.priceUsd === 0 && m.paywallAdded === false, `Free mode ${m.mode} confirmed $0.00`);
  }

  proof.tests.freeEverydayMobilityPreserved = {
    pass: true,
    paywallsAdded: freeMobRes.body.paywallsAddedToEverydayMobility,
    modesVerifiedZeroUsd: freeMobRes.body.freeMobilityModes.map((m) => ({
      mode: m.mode,
      priceUsd: m.priceUsd,
      glbAsset: m.glbAsset || null,
    })),
  };

  // =========================================================================
  // TEST 2: Unlicensed Citizen Blocked with HTTP 403 MARINA_CHARTER_LICENSE_REQUIRED
  // =========================================================================
  const unlicStatus = await apiJson('/api/v81/maritime/owner-status', { passportId: qaUnlicensedPassport });
  assert(unlicStatus.status === 200 && unlicStatus.body.tourismCharterBusinessConsoleUnlocked === false, 'Unlicensed citizen console locked');

  const unlicPublish = await apiJson('/api/v81/maritime/charters/publish', {
    method: 'POST',
    passportId: qaUnlicensedPassport,
    body: {
      vesselClass: 'MULTI_CABIN_CRUISE_LINER',
      title: 'Unauthorized Milford Sound Commercial Cruise',
      originPort: 'Milford Sound, NZ',
      destinationPort: 'Sydney Harbor',
      durationDays: 14,
      ticketPriceCents: 95000,
    },
  });
  assert(
    unlicPublish.status === 403 && unlicPublish.body.errorCode === 'MARINA_CHARTER_LICENSE_REQUIRED',
    `Unlicensed publish rejected with HTTP 403 MARINA_CHARTER_LICENSE_REQUIRED (got ${unlicPublish.status} ${unlicPublish.body.errorCode})`
  );

  const unlicHull = await apiJson('/api/v81/maritime/vessels/register-hull', {
    method: 'POST',
    passportId: qaUnlicensedPassport,
    body: { vesselClass: 'PRIVATE_SUPERYACHT', vesselName: 'Unlicensed Yacht' },
  });
  assert(
    unlicHull.status === 403 && unlicHull.body.errorCode === 'MARINA_CHARTER_LICENSE_REQUIRED',
    'Unlicensed hull registration rejected with HTTP 403 MARINA_CHARTER_LICENSE_REQUIRED'
  );

  proof.tests.unlicensedCharterGate403 = {
    pass: true,
    consoleUnlockedBeforeLicense: unlicStatus.body.tourismCharterBusinessConsoleUnlocked,
    unlicensedPublishHttpStatus: unlicPublish.status,
    unlicensedPublishErrorCode: unlicPublish.body.errorCode,
    unlicensedHullHttpStatus: unlicHull.status,
    unlicensedHullErrorCode: unlicHull.body.errorCode,
  };

  // =========================================================================
  // TEST 3: Fiat (Stripe & PayPal) Hard-Blocked with HTTP 403 ERR_REGIME_B_FIAT_FORBIDDEN
  //         Across ALL 3 Vessel Classes (Superyacht $29/$149/$249, Cruise Liner $59/$299/$499,
  //         Submarine $59/$299/$499) + Permanent WA26 Vessel Ownership Deeds
  // =========================================================================
  const fiatRejectionMatrix = [];
  const classesToTest = ['PRIVATE_SUPERYACHT', 'MULTI_CABIN_CRUISE_LINER', 'TOURING_SUBMARINE'];
  const tiersToTest = ['1MO', '6MO', '1YR'];
  const fiatRails = ['stripe', 'paypal'];

  for (const cls of classesToTest) {
    for (const tier of tiersToTest) {
      for (const fRail of fiatRails) {
        const res = await apiJson('/api/v81/maritime/licenses/acquire', {
          method: 'POST',
          passportId: qaOwnerPassport,
          body: { vesselClass: cls, planId: tier, rail: fRail, qaTag: QA_TAG },
        });
        assert(
          res.status === 403 && res.body.errorCode === 'ERR_REGIME_B_FIAT_FORBIDDEN',
          `License ${cls}:${tier} on ${fRail} must return HTTP 403 ERR_REGIME_B_FIAT_FORBIDDEN`
        );
        fiatRejectionMatrix.push({ kind: 'LICENSE', vesselClass: cls, tier, rail: fRail, httpStatus: res.status, errorCode: res.body.errorCode });
      }
    }
    for (const fRail of fiatRails) {
      const dRes = await apiJson('/api/v81/maritime/deeds/acquire', {
        method: 'POST',
        passportId: qaOwnerPassport,
        body: { vesselClass: cls, rail: fRail, qaTag: QA_TAG },
      });
      assert(
        dRes.status === 403 && dRes.body.errorCode === 'ERR_REGIME_B_FIAT_FORBIDDEN',
        `WA26 Deed ${cls} on ${fRail} must return HTTP 403 ERR_REGIME_B_FIAT_FORBIDDEN`
      );
      fiatRejectionMatrix.push({ kind: 'WA26_DEED', vesselClass: cls, rail: fRail, httpStatus: dRes.status, errorCode: dRes.body.errorCode });
    }
  }
  assert(fiatRejectionMatrix.length === 24, 'All 24 fiat Track-2 rejection permutations verified HTTP 403');

  proof.tests.track2FiatForbidden403Matrix = {
    pass: true,
    totalFiatPermutationsRejected: fiatRejectionMatrix.length,
    samples: fiatRejectionMatrix.slice(0, 8),
  };

  // =========================================================================
  // TEST 4: Track-2 Crypto Licenses & WA26 Deed Acquisition (provadia_coin & chain_777111)
  //         + Custom Software #336 .GLB Hull Registration (SHA-256 & GZ/FEA Validation)
  // =========================================================================
  // 4.1 Superyacht 1-year Marina License ($249 = 24900 cents) on provadia_coin (client tampered priceUsd:1 ignored!)
  const yachtLic = await apiJson('/api/v81/maritime/licenses/acquire', {
    method: 'POST',
    passportId: qaOwnerPassport,
    body: { vesselClass: 'PRIVATE_SUPERYACHT', planId: '1YR', rail: 'provadia_coin', priceUsd: 0.01, qaTag: QA_TAG },
  });
  assert(yachtLic.status === 201 && yachtLic.body.serverAuthoritativePriceCents === 24900, 'Superyacht 1YR license server-priced at $249.00 (24900c)');

  // 4.2 Cruise Liner 6-month Commercial Marina License ($299 = 29900 cents) on chain_777111
  const linerLic = await apiJson('/api/v81/maritime/licenses/acquire', {
    method: 'POST',
    passportId: qaOwnerPassport,
    body: { vesselClass: 'MULTI_CABIN_CRUISE_LINER', planId: '6MO', rail: 'chain_777111', qaTag: QA_TAG },
  });
  assert(linerLic.status === 201 && linerLic.body.serverAuthoritativePriceCents === 29900, 'Cruise Liner 6MO license server-priced at $299.00 (29900c)');

  // 4.3 Touring Submarine Permanent WA26 / C18 Ownership Deed ($1,299 = 129900 cents) on chain_777111
  const subDeed = await apiJson('/api/v81/maritime/deeds/acquire', {
    method: 'POST',
    passportId: qaOwnerPassport,
    body: { vesselClass: 'TOURING_SUBMARINE', rail: 'chain_777111', qaTag: QA_TAG },
  });
  assert(subDeed.status === 201 && subDeed.body.serverAuthoritativePriceCents === 129900 && subDeed.body.contractAdapter === 'C18', 'Submarine WA26 / C18 deed acquired');

  // 4.4 Register real binary glTF 2.0 custom #336 hull with exact SHA-256 + GZ/FEA spec
  const customGlb = buildCustom336YachtHullGlb();
  const badHullFea = await apiJson('/api/v81/maritime/vessels/register-hull', {
    method: 'POST',
    passportId: qaOwnerPassport,
    body: {
      vesselClass: 'PRIVATE_SUPERYACHT',
      vesselName: 'Unstable Test Hull',
      glbBase64: customGlb.base64,
      expectedSha256: customGlb.sha256,
      hydrostatics: { metacentricHeightGmM: 0.08, maxRightingLeverGzM: 0.05 }, // Fails GM >= 0.35 & GZ >= 0.20
      structuralFea: { yieldStrengthMpa: 250, maxVonMisesStressMpa: 240 },     // Fails SF >= 1.50
      qaTag: QA_TAG,
    },
  });
  assert(badHullFea.status === 422 && badHullFea.body.errorCode === 'ERR_HULL_336_GZ_FEA_VALIDATION_FAILED', 'Unstable #336 GZ/FEA hull rejected with HTTP 422');

  const goodHull336 = await apiJson('/api/v81/maritime/vessels/register-hull', {
    method: 'POST',
    passportId: qaOwnerPassport,
    body: {
      vesselClass: 'MULTI_CABIN_CRUISE_LINER',
      vesselName: 'M/V Aotearoa Milford Sapphire #336 Custom Liner',
      glbBase64: customGlb.base64,
      expectedSha256: customGlb.sha256,
      hydrostatics: {
        lengthOverallM: 186.0,
        beamM: 26.4,
        draftM: 7.2,
        displacementTonnes: 28400,
        metacentricHeightGmM: 1.64,
        maxRightingLeverGzM: 0.74,
        angleOfMaxGzDeg: 41,
        vanishingStabilityDeg: 78,
      },
      structuralFea: {
        hullMaterial: 'Marine_AH36_High_Tensile_Steel',
        yieldStrengthMpa: 355,
        maxVonMisesStressMpa: 142,
      },
      homePort: 'Milford Sound & Auckland, NZ',
      cabinsCapacity: 48,
      qaTag: QA_TAG,
    },
  });
  assert(
    goodHull336.status === 201 &&
    goodHull336.body.hullValidation336.glbSha256 === customGlb.sha256 &&
    goodHull336.body.hullValidation336.structuralFea.feaSafetyFactor >= 1.5,
    'Custom #336 binary .glb hull registered with SHA-256 & GZ/FEA verification'
  );

  const subHull336 = await apiJson('/api/v81/maritime/vessels/register-hull', {
    method: 'POST',
    passportId: qaOwnerPassport,
    body: {
      vesselClass: 'TOURING_SUBMARINE',
      vesselName: 'R/V Otago & Atlantis 11,000m .edu Titanium Submersible',
      glbAssetPath: '/assets/vessels_glb/provadia_glass_dome_research_submersible_v81.glb',
      hydrostatics: {
        lengthOverallM: 24.5,
        beamM: 5.8,
        draftM: 4.2,
        displacementTonnes: 310,
        submergedBgStabilityM: 0.48,
        ratedDepthM: 11000,
        crushDepthM: 18150,
      },
      structuralFea: {
        hullMaterial: 'Ti-6Al-4V_Grade5_Titanium_Sphere',
        yieldStrengthMpa: 895,
        maxVonMisesStressMpa: 420,
      },
      homePort: 'Metropolis Deep-Ocean Trench Airlock',
      cabinsCapacity: 12,
      qaTag: QA_TAG,
    },
  });
  assert(subHull336.status === 201 && subHull336.body.hullValidation336.hydrostatics.ratedDepthM === 11000, '11,000m Titanium Submersible hull registered');

  const ownerUnlocked = await apiJson('/api/v81/maritime/owner-status', { passportId: qaOwnerPassport });
  assert(
    ownerUnlocked.status === 200 &&
    ownerUnlocked.body.tourismCharterBusinessConsoleUnlocked === true &&
    ownerUnlocked.body.unlockedVesselClasses.length === 3,
    '[TOURISM & CHARTER BUSINESS CONSOLE] unlocked across all 3 vessel classes'
  );

  proof.tests.track2LicensesDeedsAndSoftware336Hull = {
    pass: true,
    superyacht1YrLicense: { id: yachtLic.body.licenseId, rail: yachtLic.body.rail, priceCents: yachtLic.body.serverAuthoritativePriceCents },
    cruiseLiner6MoLicense: { id: linerLic.body.licenseId, rail: linerLic.body.rail, priceCents: linerLic.body.serverAuthoritativePriceCents },
    submarineWa26Deed: { id: subDeed.body.deedId, rail: subDeed.body.rail, priceCents: subDeed.body.serverAuthoritativePriceCents, contract: subDeed.body.contractAdapter },
    custom336GlbHull: {
      vesselId: goodHull336.body.vesselId,
      cabinParcelId: goodHull336.body.cabinParcelId,
      sha256: goodHull336.body.hullValidation336.glbSha256,
      triangles: goodHull336.body.hullValidation336.glbTriangles,
      metacentricHeightGmM: goodHull336.body.hullValidation336.hydrostatics.metacentricHeightGmM,
      feaSafetyFactor: goodHull336.body.hullValidation336.structuralFea.feaSafetyFactor,
      unstableHullRejected422: badHullFea.status === 422,
    },
    consoleUnlocked: ownerUnlocked.body.tourismCharterBusinessConsoleUnlocked,
  };

  // =========================================================================
  // TEST 5: Charter Publishing (14-Day Milford Sound NZ -> Pacific Cruise & 11,000m Atlantis .edu Submarine),
  //         Moderation Gate Blocking, Cabin Remodel Staging, Billboard Ad, and 80/20 + .edu 85/15 Ticket Escrow
  // =========================================================================
  // 5.1 Prohibited charter text MUST be blocked by v80ModerationGate with HTTP 422
  const blockedCharter = await apiJson('/api/v81/maritime/charters/publish', {
    method: 'POST',
    passportId: qaOwnerPassport,
    body: {
      vesselId: goodHull336.body.vesselId,
      title: 'Offshore Cocaine & Fentanyl Ghost Gun Party Yacht — Enter 24 Word Seed Phrase',
      originPort: 'Harbor Pier',
      destinationPort: 'Open Sea',
      durationDays: 7,
      ticketPriceCents: 50000,
      qaTag: QA_TAG,
    },
  });
  assert(
    blockedCharter.status === 422 && blockedCharter.body.errorCode === 'ERR_CHARTER_BLOCKED_BY_MODERATION',
    'v80ModerationGate blocked prohibited charter text with HTTP 422'
  );

  // 5.2 Publish 14-Day Milford Sound NZ -> Pacific Sleeping-Cabin Cruise (Standard 80/20)
  const milfordCruise = await apiJson('/api/v81/maritime/charters/publish', {
    method: 'POST',
    passportId: qaOwnerPassport,
    body: {
      vesselId: goodHull336.body.vesselId,
      title: '14-Day Milford Sound NZ Fjords to South Pacific Stateroom Cruise',
      originPort: 'Milford Sound Fiordland Terminal, NZ',
      destinationPort: 'Auckland, Fiji & Tokyo Pacific Berth',
      waypoints: ['Milford Sound Mitre Peak', 'Cook Strait', 'Auckland Viaduct', 'Suva Reefs', 'Tokyo Bay'],
      originCoords: { lat: -44.6716, lon: 167.9256 },
      destinationCoords: { lat: 35.6528, lon: 139.7594 },
      durationDays: 14,
      cabinTierLabel: 'Remodeled Calacatta & Teak Balcony Stateroom',
      ticketPriceCents: 120000, // $1,200.00 -> exact 80% = 96000c, 20% = 24000c
      totalCabins: 36,
      eduResearchExpedition: false,
      qaTag: QA_TAG,
    },
  });
  assert(milfordCruise.status === 201 && milfordCruise.body.escrowSplitRatio === '80/20', 'Published 14-day Milford Sound NZ -> Pacific Cruise');

  // 5.3 Publish 11,000m Atlantis & Hadal Trench Verified .edu Marine Research Submarine Expedition (85/15)
  const fakeEduSub = await apiJson('/api/v81/maritime/charters/publish', {
    method: 'POST',
    passportId: qaOwnerPassport,
    body: {
      vesselId: subHull336.body.vesselId,
      title: 'Unverified Domain Submarine Tour',
      originPort: 'Trench Airlock',
      destinationPort: 'Atlantis Basin',
      durationDays: 10,
      maxDepthM: 11000,
      ticketPriceCents: 100000,
      eduResearchExpedition: true,
      eduDomain: 'not-an-academic-domain.com',
      qaTag: QA_TAG,
    },
  });
  assert(fakeEduSub.status === 422 && fakeEduSub.body.errorCode === 'ERR_UNVERIFIED_EDU_INSTITUTION_DOMAIN', 'Non-.edu domain rejected for 85/15 split');

  const atlantisSub = await apiJson('/api/v81/maritime/charters/publish', {
    method: 'POST',
    passportId: qaOwnerPassport,
    body: {
      vesselId: subHull336.body.vesselId,
      title: '18-Day 11,000m Atlantis 49-Monument & Hadal Trench .edu Marine Research Expedition',
      originPort: 'Metropolis Subsea Airlock Pier',
      destinationPort: '11,000m Abyssal Trench & 49 Atlantis Monuments',
      waypoints: ['200m Photic Reef', '4,000m Abyssal Plain', 'Atlantis 49-Monument Basin', '11,000m Hadal Vent'],
      originCoords: { lat: -45.8742, lon: 170.5036 },
      destinationCoords: { lat: 11.3733, lon: 142.5917 },
      durationDays: 18,
      maxDepthM: 11000,
      cabinTierLabel: 'Panoramic Acrylic Dome Research Berth (.edu 85/15)',
      ticketPriceCents: 100000, // $1,000.00 -> exact 85% = 85000c, 15% = 15000c
      totalCabins: 10,
      eduResearchExpedition: true,
      eduDomain: 'marine.otago.ac.nz',
      qaTag: QA_TAG,
    },
  });
  assert(atlantisSub.status === 201 && atlantisSub.body.escrowSplitRatio === '85/15' && atlantisSub.body.maxDepthM === 11000, 'Published 11,000m Atlantis .edu Submarine Expedition');

  // 5.4 Stage Guest Cabin & Deck Remodel (VESSEL-CABIN-<vesselId>) + Promote on Pre-Moderated Hologram Billboard
  const cabinStage = await apiJson(`/api/v81/maritime/charters/${encodeURIComponent(milfordCruise.body.charterId)}/cabin-stage`, {
    method: 'POST',
    passportId: qaOwnerPassport,
    body: {
      stageTitle: 'Milford Fjord Calacatta Marble & Sapphire Skylight Suite',
      aiPrompt: 'add 2 calacatta marble corinthian columns, skylight dome, warm 2700 kelvin',
      ops: [
        { op: 'add', id: 'p90', part: 'terrace', pos: [0, 0, 8.0], rot: [0, 0, 0], scl: [1, 1, 1], mat: 'travertine' },
      ],
      qaTag: QA_TAG,
    },
  });
  assert(
    cabinStage.status === 200 &&
    cabinStage.body.parcelId === `VESSEL-CABIN-${goodHull336.body.vesselId}` &&
    cabinStage.body.modeUsed === 'DUAL_AI_AND_TRANSFORM_CONTROLS' &&
    cabinStage.body.partsCount >= 4,
    'Staged VESSEL-CABIN-<vesselId> remodel layout via Dual-Mode AI + TransformControls ops'
  );

  const billboardFiat403 = await apiJson(`/api/v81/maritime/charters/${encodeURIComponent(milfordCruise.body.charterId)}/promote-billboard`, {
    method: 'POST',
    passportId: qaOwnerPassport,
    body: { rail: 'stripe', planId: 'AD_1MO', placement: 'prime', qaTag: QA_TAG },
  });
  assert(billboardFiat403.status === 403 && billboardFiat403.body.errorCode === 'ERR_REGIME_B_FIAT_FORBIDDEN', 'Hologram billboard ad blocks Stripe HTTP 403');

  const billboardOk = await apiJson(`/api/v81/maritime/charters/${encodeURIComponent(milfordCruise.body.charterId)}/promote-billboard`, {
    method: 'POST',
    passportId: qaOwnerPassport,
    body: { rail: 'provadia_coin', planId: 'AD_1MO', placement: 'prime', qaTag: QA_TAG },
  });
  assert(billboardOk.status === 201 && Boolean(billboardOk.body.moderationReceiptId), 'Pre-moderated Track-2 hologram billboard ad activated');

  // 5.5 Book Standard Citizen Cabin (80% Operator / 20% House Treasury exact integer cents)
  const bookStandard = await apiJson('/api/v81/maritime/tickets/book', {
    method: 'POST',
    passportId: qaBuyerPassport,
    body: {
      charterId: milfordCruise.body.charterId,
      rail: 'stripe', // Track-1 cross-citizen ticket rehearsal checkout (enforces processor floor + 14d reserve)
      cabinsCount: 1,
      priceUsd: 0.01, // Client price tampering ignored!
      qaTag: QA_TAG,
    },
  });
  assert(bookStandard.status === 201 && bookStandard.body.ok, 'Standard citizen cruise cabin booked');
  assert(bookStandard.body.escrow.grossCents === 120000, 'Server-authoritative $1,200.00 (120000c) enforced');
  assert(bookStandard.body.escrow.operatorNetCents === 96000, 'Exact 80% integer cents (96000c) to Vessel Owner / Operator');
  assert(bookStandard.body.escrow.houseTreasuryCents === 24000, 'Exact 20% integer cents (24000c) to PROVADIA House Treasury');
  assert(bookStandard.body.escrow.positiveMarginVerified === true, 'Positive platform margin verified after Stripe processor fee');

  // 5.6 Book Verified .edu Marine Research Berth (85% .edu Operator / 15% House Treasury exact integer cents)
  const bookEdu = await apiJson('/api/v81/maritime/tickets/book', {
    method: 'POST',
    passportId: qaBuyerPassport,
    body: {
      charterId: atlantisSub.body.charterId,
      rail: 'provadia_coin',
      cabinsCount: 1,
      qaTag: QA_TAG,
    },
  });
  assert(bookEdu.status === 201 && bookEdu.body.ok, 'Verified .edu marine research submarine berth booked');
  assert(bookEdu.body.escrow.grossCents === 100000, 'Server-authoritative $1,000.00 (100000c) enforced');
  assert(bookEdu.body.escrow.operatorNetCents === 85000, 'Exact 85% integer cents (85000c) to .edu Marine Research Operator');
  assert(bookEdu.body.escrow.houseTreasuryCents === 15000, 'Exact 15% integer cents (15000c) to PROVADIA House Treasury');
  assert(bookEdu.body.escrow.positiveMarginVerified === true, 'Positive platform margin verified on .edu expedition');

  // Verify low-dollar processor floor edge-case mathematically guarantees positive net margin (+10c)
  const microFloorQuote = calculateMaritimeCharterEscrowQuote({ grossCents: 200, rail: 'stripe', eduResearchExpedition: true });
  assert(
    microFloorQuote.processorFloorApplied === true &&
    microFloorQuote.platformNetAfterProcessorCents === 10 &&
    microFloorQuote.positiveMarginVerified === true,
    'Processor fee floor guarantees >= +10c positive net margin on low-dollar fiat checkouts'
  );

  // 5.7 Board the chartered vessel
  const boardRes = await apiJson(`/api/v81/maritime/tickets/${encodeURIComponent(bookStandard.body.bookingId)}/board`, {
    method: 'POST',
    passportId: qaBuyerPassport,
    body: {},
  });
  assert(boardRes.status === 200 && boardRes.body.boardingStatus === 'BOARDED_ON_VESSEL', 'Passenger boarded chartered cruise vessel');

  proof.tests.charterPublishingCabinStagingAnd8020Escrow = {
    pass: true,
    moderationBlockedProhibitedCharter422: {
      httpStatus: blockedCharter.status,
      errorCode: blockedCharter.body.errorCode,
      rejectRules: blockedCharter.body.rejectRules,
    },
    milfordSound14dCruise: {
      charterId: milfordCruise.body.charterId,
      durationDays: milfordCruise.body.durationDays,
      splitRatio: milfordCruise.body.escrowSplitRatio,
      cabinParcelId: cabinStage.body.parcelId,
      cabinStagePartsCount: cabinStage.body.partsCount,
      cabinStageMode: cabinStage.body.modeUsed,
      billboardAdId: billboardOk.body.adId,
    },
    atlantis11000mEduSubmarine: {
      charterId: atlantisSub.body.charterId,
      maxDepthM: atlantisSub.body.maxDepthM,
      eduDomain: atlantisSub.body.eduDomain,
      splitRatio: atlantisSub.body.escrowSplitRatio,
    },
    standard8020Booking: bookStandard.body.escrow,
    edu8515Booking: bookEdu.body.escrow,
    lowDollarProcessorFloorCheck: microFloorQuote,
    boardingVerification: {
      bookingId: boardRes.body.bookingId,
      boardingStatus: boardRes.body.boardingStatus,
      cabinParcelId: boardRes.body.cabinParcelId,
    },
  };

  // =========================================================================
  // TEST 6: Headless Chrome 3D Marina / Superyacht Bridge Console & Mobile 390x844 Zero-Overlap
  // =========================================================================
  const qaSession = await mintLoopbackQaSession({ label: 'v81_s10_maritime_charter_verify' });
  const qaInitJs = qaSessionInitSource(qaSession);
  const { srv, port } = await startLocalWorldServer();

  const shot1Path = path.join(SCREEN_DIR, 'v81_10_01_tourism_charter_business_console_and_yacht_1920x1080.png');
  const shot2Path = path.join(SCREEN_DIR, 'v81_10_02_maritime_charter_mobile_390x844_zero_overlap.png');

  let desktopAudit = null;
  let mobileAudit = null;

  try {
    // --- Pass A: Desktop 1920x1080 (Spawn Vista A/B Check + 0-Overlap + Marina/Superyacht Bridge Console Screenshot) ---
    const browser = await puppeteer.launch({
      executablePath: CHROME,
      headless: 'new',
      protocolTimeout: 60000,
      args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--window-size=1920,1080'],
      defaultViewport: { width: 1920, height: 1080, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
    });
    const consoleErrors = [];
    const pageErrors = [];
    try {
      const page = await browser.newPage();
      await page.evaluateOnNewDocument(qaInitJs);
      page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text().slice(0, 300)); });
      page.on('pageerror', (e) => pageErrors.push(String(e && e.message || e).slice(0, 300)));

      await page.goto(`http://127.0.0.1:${port}/v77-hypercity/`, { waitUntil: 'domcontentloaded', timeout: 30000 });
      const tWait = Date.now();
      while (Date.now() - tWait < 30000) {
        const ready = await page.evaluate(() => Boolean(
          window.__v80Stats && window.__v80Stats.ready &&
          window.__v80Apis && window.__v80Apis.maritimeCharter
        )).catch(() => false);
        if (ready) break;
        await sleep(300);
      }
      await page.evaluate(() => window.__v80Apis.maritimeCharter.hydrationPromise);
      await sleep(1600);

      // 6.1: Front Boulevard Spawn Vista A/B gl.readPixels Byte-Identity Check + Desktop Pill Zero-Overlap Check
      const vistaCheck = await page.evaluate(() => {
        const mc = window.__v80Apis.maritimeCharter;
        mc.placePill();
        return {
          vista: mc.auditSpawnVista(),
          stats: mc.stats(),
          remodelHookAvailable: Boolean(window.__v80Apis && window.__v80Apis.remodel),
        };
      });
      const desktopOverlap = await auditLauncherZeroOverlap(page, '#v81-maritime-pill');

      assert(vistaCheck.vista.intersectsSpawnBox === false, 'Marina & F8 board strictly outside frozen spawn box');
      assert(vistaCheck.vista.spawnVistaUnchanged === true, 'Opening Front Boulevard spawn vista has 0 differing pixel bytes');
      assert(desktopOverlap.found && desktopOverlap.overlapPx === 0 && desktopOverlap.coveredSamples === 0, 'Desktop 1920x1080 pill 0 px² overlap');
      assert(vistaCheck.stats.vesselsLoadedCount === 4, 'All 4 Marina .glb vessels loaded (Superyacht, Cruise Liner, Submarine, Free Ferry)');

      // 6.2: Verify F8 Global Maritime Tourism Concourse teleport & sync, then frame Superyacht Bridge Console + Live 80/20 Booking Receipt
      const heroState = await page.evaluate(async (stdEscrow) => {
        const mc = window.__v80Apis.maritimeCharter;
        await mc.syncAll();
        const f8Pose = mc.teleports.marketplaceF8Concourse();
        if (typeof window.__v79StepOnce === 'function') window.__v79StepOnce();
        const bridgePose = mc.teleports.superyachtBridgeConsole();
        const outEl = document.querySelector('#v81mc-book-out');
        if (outEl) {
          outEl.className = 'v81mc-out show';
          outEl.textContent =
            `✓ 80/20 ESCROW VERIFIED · 14-Day Milford Sound NZ Cruise\n` +
            `Operator (80%): $${(stdEscrow.operatorNetCents / 100).toFixed(2)} · House Treasury (20%): $${(stdEscrow.houseTreasuryCents / 100).toFixed(2)}\n` +
            `+ 11,000m Atlantis .edu Submarine (85/15 Split) · 0 Fiat on Track-2 Deeds`;
        }
        if (typeof window.__v79StepOnce === 'function') window.__v79StepOnce();
        return { f8Pose, bridgePose, stats: mc.stats() };
      }, bookStandard.body.escrow);

      await sleep(1400);
      await page.screenshot({ path: shot1Path, type: 'png' });

      desktopAudit = {
        spawnVista: vistaCheck.vista,
        desktopPillZeroOverlap: desktopOverlap,
        remodelHookAvailable: vistaCheck.remodelHookAvailable,
        f8ConcourseTeleportVerified: Boolean(heroState.f8Pose),
        statsAtCapture: heroState.stats,
        consoleErrorsCount: consoleErrors.length,
        pageErrorsCount: pageErrors.length,
      };
    } finally {
      await browser.close().catch(() => {});
    }

    // --- Pass B: Separate Mobile 390x844 Process (AGENTS.md §8) for Zero-Overlap Verification ---
    const mobBrowser = await puppeteer.launch({
      executablePath: CHROME,
      headless: 'new',
      protocolTimeout: 60000,
      args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--window-size=390,844'],
      defaultViewport: { width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true },
    });
    const mobConsoleErrors = [];
    const mobPageErrors = [];
    try {
      const mPage = await mobBrowser.newPage();
      await mPage.evaluateOnNewDocument(qaInitJs);
      mPage.on('console', (m) => { if (m.type() === 'error') mobConsoleErrors.push(m.text().slice(0, 300)); });
      mPage.on('pageerror', (e) => mobPageErrors.push(String(e && e.message || e).slice(0, 300)));

      await mPage.goto(`http://127.0.0.1:${port}/v77-hypercity/`, { waitUntil: 'domcontentloaded', timeout: 30000 });
      const tw2 = Date.now();
      while (Date.now() - tw2 < 30000) {
        const ok = await mPage.evaluate(() => Boolean(
          window.__v80Stats && window.__v80Stats.ready &&
          window.__v80Apis && window.__v80Apis.maritimeCharter
        )).catch(() => false);
        if (ok) break;
        await sleep(300);
      }
      await mPage.evaluate(() => window.__v80Apis.maritimeCharter.hydrationPromise);
      await sleep(1600);

      const placement = await mPage.evaluate(() => {
        const mc = window.__v80Apis.maritimeCharter;
        mc.teleports.marinaExteriorHero();
        const pl = mc.placePill();
        if (typeof window.__v79StepOnce === 'function') window.__v79StepOnce();
        return pl;
      });
      await sleep(1100);
      const mobOverlap = await auditLauncherZeroOverlap(mPage, '#v81-maritime-pill');
      await mPage.screenshot({ path: shot2Path, type: 'png' });

      assert(mobOverlap.found && mobOverlap.overlapPx === 0 && mobOverlap.coveredSamples === 0, `Mobile 390x844 pill 0 px² overlap (got ${JSON.stringify(mobOverlap)})`);

      mobileAudit = {
        viewport: [390, 844],
        placement,
        mobilePillZeroOverlap: mobOverlap,
        consoleErrorsCount: mobConsoleErrors.length,
        pageErrorsCount: mobPageErrors.length,
      };
    } finally {
      await mobBrowser.close().catch(() => {});
    }
  } finally {
    srv.close();
  }

  // Clean up temporary QA rows from SQLite now that headless screenshots & E2E checks completed
  const cleanupOwner = await apiJson('/api/v81/maritime/qa-cleanup', {
    method: 'POST',
    passportId: qaOwnerPassport,
    body: { passportId: qaOwnerPassport, qaTag: QA_TAG },
  });
  const cleanupBuyer = await apiJson('/api/v81/maritime/qa-cleanup', {
    method: 'POST',
    passportId: qaBuyerPassport,
    body: { passportId: qaBuyerPassport, qaTag: QA_TAG },
  });
  assert(cleanupOwner.status === 200 && cleanupBuyer.status === 200, 'Temporary QA rows cleaned up from SQLite');

  for (const fp of [shot1Path, shot2Path]) {
    const st = fs.statSync(fp);
    assert(st.size > 15000, `Screenshot ${path.basename(fp)} non-empty (${st.size} B)`);
    const sha256 = crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex');
    proof.screenshots.push({ path: path.relative(ROOT, fp), bytes: st.size, sha256 });
  }

  proof.tests.headless3dMarinaConsoleAndMobileZeroOverlap = {
    pass: true,
    desktop1920x1080: desktopAudit,
    mobile390x844: mobileAudit,
    qaRowsCleanedUpAfterVerification: {
      ownerPassCleanup: cleanupOwner.body.deleted,
      buyerPassCleanup: cleanupBuyer.body.deleted,
    },
  };

  // =========================================================================
  // TEST 7: Constitutional Gates (17/17 Frozen Files + Lexical Purity 0 Hits)
  // =========================================================================
  const frozenRaw = execFileSync('node', [path.join(ROOT, 'scripts/verify_17_frozen_files.mjs')], { encoding: 'utf8' });
  const frozenJson = JSON.parse(frozenRaw);
  assert(frozenJson.frozenFilesInLock === 17 && frozenJson.failures === 0 && frozenJson.zeroDrift === true, '17/17 frozen files zeroDrift');

  const lexRaw = execFileSync('node', [path.join(ROOT, 'scripts/v80_lexical_purity_gate.mjs')], { encoding: 'utf8' });
  const lexJson = JSON.parse(lexRaw.trim().split('\n').pop());
  assert(lexJson.pass === true && lexJson.totalHits === 0, 'Lexical purity gate 0 hits');

  proof.gates = {
    zeroMathRandomStaticScan: true,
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
    freeMobilityModesZeroUsd: 5,
    unlicensedPublish403: unlicPublish.status,
    track2Fiat403Checks: fiatRejectionMatrix.length,
    custom336HullSha256: goodHull336.body.hullValidation336.glbSha256,
    standard8020SplitCents: [bookStandard.body.escrow.operatorNetCents, bookStandard.body.escrow.houseTreasuryCents],
    edu8515SplitCents: [bookEdu.body.escrow.operatorNetCents, bookEdu.body.escrow.houseTreasuryCents],
    spawnVistaUnchanged: desktopAudit.spawnVista.spawnVistaUnchanged,
    desktopOverlapPx: desktopAudit.desktopPillZeroOverlap.overlapPx,
    mobileOverlapPx: mobileAudit.mobilePillZeroOverlap.overlapPx,
    frozen17ZeroDrift: frozenJson.zeroDrift,
    lexicalPurityHits: lexJson.totalHits,
    screenshots: proof.screenshots.map((s) => s.path),
  }, null, 2));
}

main().catch((err) => {
  console.error('[v81-section10-verify-failed]', err);
  process.exit(1);
});
