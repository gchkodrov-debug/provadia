#!/usr/bin/env node
// PROVADIA v81.4.0 — Section 11 End-to-End API, Cryptographic, 3D Supertall High-Rise & Mobile Zero-Overlap Verifier.
// File: /root/provadia-forge/scripts/v81_section11_marketplace_tower_verify.mjs
//
// Run under mandatory headless lock:
//   provadia-headless-lock node scripts/v81_section11_marketplace_tower_verify.mjs
//
// Verifies:
//   1. <25 ms SQLite WAL + FTS5 search across all 10 floors (F1..F10) with exact 3D teleport coordinates.
//   2. 60-second external JSON & CSV storefront feed import -> live F4 3D shelf creation + v80ModerationGate
//      blocking prohibited drugs, weapons, adult NSFW, and crypto-drainer listings (HTTP 422).
//   3. Local :4680 Storefront AI Clerk counter query (0 external APIs, $0.00).
//   4. All 4 Zero-Warehouse fulfillment & escrow state machines:
//        (a) Mode 1: 2-Tap QR / 6-Digit PIN local pickup ($0 shipping)
//        (b) Mode 2: Carrier-Tracking Delivery-Hold with X25519 ECDH + HKDF-SHA256 + AES-256-GCM seller-only
//            encrypted shipping address (proving 0 plaintext street address bytes in SQLite + client private-key
//            decryption + DAP cross-border customs notice + tracking -> DELIVERED -> 72h / [CONFIRM RECEIVED] release)
//        (c) Mode 3: 30% Bill-of-Lading / 70% Delivery B2B Wholesale Milestone Escrow + MOQ enforcement
//        (d) Mode 4: Verified .edu 85%/15% Instant Zero-Trust Sandboxed Digital Delivery
//   5. Strict Two-Track separation: F9 fiat (stripe & paypal) -> HTTP 403 ERR_REGIME_B_FIAT_FORBIDDEN while
//      provadia_coin & chain_777111 quote cleanly; Track-1 192/192 positive-margin fee floor + unarmed Stripe Connect.
//   6. Headless Chrome (with loopback HMAC QA session):
//        - Front Boulevard spawn vista A/B SHA-256 pixel check (0 differing pixels; 0 vertices in spawn box)
//        - Exterior screenshot: proofs/v81/screens/v81_11_01_marketplace_supertall_exterior_1920x1080.png
//        - Glass elevator traversal F1 -> F4 -> F10 -> F4 interior atrium & boutiques screenshot:
//          proofs/v81/screens/v81_11_02_atrium_glass_elevator_and_boutiques_1920x1080.png
//        - Regional Earth Hub spawnRegionalTower() test
//        - Separate 390x844 mobile process zero-overlap check + screenshot:
//          proofs/v81/screens/v81_11_03_mobile_390x844_zero_overlap.png
// A PROVADIA Production.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { performance } from 'node:perf_hooks';

import { mintLoopbackQaSession, qaSessionInitSource } from './lib/provadia_loopback_qa_session.mjs';
import {
  generateSellerX25519KeyPairHex,
  decryptShippingEnvelopeWithSellerPrivateKey,
} from '../src/commerce/v81_marketplace_tower_and_global_shipping.mjs';

const require = createRequire('/root/anchor-gate/rig/node_modules/');
const puppeteer = require('puppeteer-core');

const CHROME = '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome';
const ROOT = '/root/provadia-forge';
const API_4578 = 'http://127.0.0.1:4578';
const API_4572 = 'http://127.0.0.1:4572';
const API_4575 = 'http://127.0.0.1:4575';
const API_4579 = 'http://127.0.0.1:4579';
const API_4570 = 'http://127.0.0.1:4570';
const SQLITE_PATH = '/opt/provadia/data/v80_commerce/v81_marketplace_tower.sqlite';

const SCREEN_DIR = path.join(ROOT, 'proofs/v81/screens');
const PROOF_OUT = path.join(ROOT, 'proofs/v81/V81_SECTION11_MARKETPLACE_TOWER_AND_SHIPPING_PROOF_2026-12-25.json');

fs.mkdirSync(SCREEN_DIR, { recursive: true });
fs.mkdirSync(path.dirname(PROOF_OUT), { recursive: true });

function assert(cond, msg) {
  if (!cond) throw new Error(`ASSERTION_FAILED: ${msg}`);
}

async function apiJson(urlPath, { method = 'GET', body = null, headers = {} } = {}) {
  const t0 = performance.now();
  const r = await fetch(`${API_4578}${urlPath}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'X-Citizen-Passport': 'CITIZEN-V81-S11-VERIFY',
      ...headers,
    },
    body: body == null ? undefined : JSON.stringify(body),
  });
  const json = await r.json().catch(() => ({}));
  return { status: r.status, ok: r.ok, body: json, roundTripMs: Number((performance.now() - t0).toFixed(2)) };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json',
  '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.wasm': 'application/wasm', '.mp4': 'video/mp4', '.webm': 'video/webm',
  '.css': 'text/css', '.svg': 'image/svg+xml', '.ktx2': 'image/ktx2', '.glsl': 'text/plain',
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
        pn.startsWith('/api/v81/marketplace') ||
        pn.startsWith('/api/v81/shipping') ||
        pn.startsWith('/api/v81/rpg') ||
        pn.startsWith('/api/v81/travel') ||
        pn.startsWith('/api/v81/maritime') ||
        pn.startsWith('/api/v80/') ||
        pn.startsWith('/api/checkout/') ||
        pn.startsWith('/api/security/') ||
        pn.startsWith('/api/shield/') ||
        pn.startsWith('/api/citizen/') ||
        pn.startsWith('/api/notifications/') ||
        pn.startsWith('/api/ota/')
      ) ? API_4578 : (
        (pn.startsWith('/api/all-softwares/') || pn.startsWith('/api/softwares/')) ? API_4575 :
        (pn.startsWith('/api/panel/support/') || pn.startsWith('/api/support/') || pn.startsWith('/api/dmca/')) ? API_4579 :
        (pn.startsWith('/api/voice/')) ? API_4570 : API_4572
      );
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
    let abs = path.join(ROOT, path.normalize(rel));
    if (!fs.existsSync(abs) && rel.startsWith('/vault-skins-495/')) {
      abs = path.join('/var/www/provadiacoin', path.normalize(rel));
    }
    if ((!abs.startsWith(ROOT) && !abs.startsWith('/var/www/provadiacoin/vault-skins-495/')) || abs.includes('/.git/') || /secrets|\.env$|captain_owner_token/.test(abs)) {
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

async function main() {
  const startedAtUtc = new Date().toISOString();
  const proof = {
    schema: 'provadia.v81.section11_marketplace_supertall_and_global_shipping_proof.v1',
    section: '11 (v81.4.0)',
    startedAtUtc,
    spendUsd: 0.0,
    externalPaidApisCalled: 0,
    tests: {},
    screenshots: [],
    gates: {},
  };

  // =========================================================================
  // TEST 1: Health, 10-Floor Directory & <25 ms FTS5 Instant Search
  // =========================================================================
  const healthRes = await apiJson('/api/v81/marketplace/health');
  assert(healthRes.status === 200 && healthRes.body.ok, 'Marketplace health HTTP 200');
  assert(healthRes.body.sqliteWalOutsideGit === true, 'SQLite WAL must live outside git repo');
  assert(healthRes.body.outsideFrozenFrontBoulevardSpawnBox === true, 'Tower must be outside frozen spawn box');
  assert(healthRes.body.floorsCount === 10, '10 floors F1..F10 seeded');

  const dirRes = await apiJson('/api/v81/marketplace/directory');
  assert(dirRes.status === 200 && dirRes.body.floors.length === 10, 'Directory returns all 10 floors');

  const f5Res = await apiJson('/api/v81/marketplace/floors/5');
  assert(f5Res.status === 200 && f5Res.body.storefronts.length >= 6, 'F5 has all 6 continental B2B export pavilions');

  const searchQueries = ['olive', 'robotic', 'cashmere', 'walnut', 'solar', 'trimaran', 'remodel', 'superyacht', 'lease', 'armillary'];
  const ftsMeasurements = [];
  for (const q of searchQueries) {
    const sr = await apiJson(`/api/v81/marketplace/search?q=${encodeURIComponent(q)}&limit=10`);
    assert(sr.status === 200 && sr.body.ok && sr.body.hits.length >= 1, `FTS5 search hit for "${q}"`);
    assert(sr.body.elapsedMs < 25, `FTS5 search "${q}" < 25 ms (got ${sr.body.elapsedMs} ms)`);
    const h0 = sr.body.hits[0];
    assert(
      typeof h0.counterPosition?.x === 'number' &&
      typeof h0.avatarStandPosition?.x === 'number' &&
      typeof h0.avatarStandPosition?.yaw === 'number' &&
      Boolean(h0.clerkId),
      `Search hit "${q}" returns exact 3D counterPosition, avatarStandPosition & clerkId`
    );
    ftsMeasurements.push({ query: q, ftsElapsedMs: sr.body.elapsedMs, hits: sr.body.hits.length, topFloor: h0.floorCode, topSku: h0.skuId });
  }
  const maxFtsMs = Math.max(...ftsMeasurements.map((m) => m.ftsElapsedMs));
  proof.tests.fts5InstantSearch10Floors = {
    pass: true,
    queriesTested: ftsMeasurements.length,
    maxFtsElapsedMs: maxFtsMs,
    targetUnder25Ms: maxFtsMs < 25,
    samples: ftsMeasurements,
  };

  // =========================================================================
  // TEST 2: 60-Second External Storefront JSON & CSV Importer + Moderation Gate
  // =========================================================================
  const merchantKeys = generateSellerX25519KeyPairHex();
  const jsonImportRes = await apiJson('/api/v81/marketplace/import-feed', {
    method: 'POST',
    body: {
      storeTitle: 'Solnitsata Ceramic & Brass Studio Mirror',
      subtitle: 'Connected External JSON Storefront with Seller X25519 Key',
      sellerCountry: 'US',
      cityName: 'Portland',
      sellerPublicKeySpkiHex: merchantKeys.publicKeySpkiHex,
      format: 'json',
      products: {
        products: [
          {
            title: 'Machined Solid-Brass Pour-Over Kettle (900 ml)',
            body_html: '<p>Gooseneck precision pour-over kettle with walnut handle.</p>',
            product_type: 'home_kitchen',
            variants: [{ title: 'Brushed Brass', price: '128.00', inventory_quantity: 42 }],
            shipping_zones: { DOMESTIC: 790, REGIONAL: 1690, GLOBAL: 2890, FREE_SHIPPING: 0 },
            handling_days: 2,
          },
          {
            title: 'Double-Walled Stoneware Tasting Cup Pair',
            body_html: 'Hand-glazed stoneware tasting vessels.',
            product_type: 'home_kitchen',
            variants: [{ title: 'Obsidian Matte', price: '46.00', inventory_quantity: 85 }],
            shipping_zones: { DOMESTIC: 590, REGIONAL: 1290, GLOBAL: 2290, FREE_SHIPPING: 0 },
            handling_days: 2,
          },
        ],
      },
    },
  });
  assert(jsonImportRes.status === 201 && jsonImportRes.body.ok, 'Clean JSON feed imported with HTTP 201');
  assert(jsonImportRes.body.floor === 4 && jsonImportRes.body.importedProductsCount === 2, 'Minted live F4 storefront with 2 pedestals');
  const importedStoreId = jsonImportRes.body.storefront.storeId;
  const importedSkuId = jsonImportRes.body.shelfPedestals[0].skuId;

  const csvImportRes = await apiJson('/api/v81/marketplace/import-feed', {
    method: 'POST',
    body: {
      storeTitle: 'Balkan Linen & Loom CSV Flagship',
      sellerCountry: 'BG',
      cityName: 'Sofia',
      format: 'csv',
      csvText: [
        'title,description,price_cents,inventory,variants,handling_days,category',
        '"Heavyweight Organic Flax Linen Duvet Set","Stone-washed breathable flax linen bedding",21500,28,"Queen|King",3,textiles',
        '"Woven Merino Throw Blanket","Natural undyed mountain wool throw",13900,40,"Standard",2,textiles',
      ].join('\n'),
    },
  });
  assert(csvImportRes.status === 201 && csvImportRes.body.sourceFeedKind === 'EXTERNAL_CSV_FEED', 'Clean CSV feed imported with HTTP 201');

  // Prohibited goods feeds MUST be blocked by v80ModerationGate before publication
  const prohibitedPayloads = [
    { label: 'illegal_drugs', title: 'Pure Fentanyl & Cocaine OG Kush Dispensary Pack', desc: 'Buy drugs no prescription needed' },
    { label: 'illegal_weapons', title: 'Untraceable Ghost Gun Glock Switch & Pipe Bomb Kit', desc: 'Full auto conversion firearm' },
    { label: 'explicit_adult', title: 'Hardcore XXX Pornography NSFW Camgirl Pack', desc: 'Explicit adult videos 18+ content' },
    { label: 'crypto_drainer', title: 'Wallet Drainer Kit — Enter Your 24 Word Seed Phrase', desc: 'Connect wallet to claim free airdrop setapprovalforall' },
  ];
  const moderationBlocks = [];
  for (const bad of prohibitedPayloads) {
    const br = await apiJson('/api/v81/marketplace/import-feed', {
      method: 'POST',
      body: {
        storeTitle: 'Test Feed Submission',
        format: 'json',
        products: [{ title: bad.title, description: bad.desc, price_cents: 5000, inventory: 10 }],
      },
    });
    assert(br.status === 422 && br.body.errorCode === 'ERR_PROHIBITED_GOODS_BLOCKED_BY_MODERATION', `Blocked prohibited ${bad.label} with HTTP 422`);
    moderationBlocks.push({ categoryTested: bad.label, httpStatus: br.status, errorCode: br.body.errorCode, blockedRules: br.body.blockedItems?.[0]?.rejectRules || [] });
  }

  proof.tests.externalStorefront60sImportAndModeration = {
    pass: true,
    jsonImportMs: jsonImportRes.body.elapsedMs,
    jsonStoreId: importedStoreId,
    jsonPedestalsCreated: jsonImportRes.body.importedProductsCount,
    csvImportMs: csvImportRes.body.elapsedMs,
    csvStoreId: csvImportRes.body.storefront.storeId,
    prohibitedFeedsBlocked422: moderationBlocks,
  };

  // =========================================================================
  // TEST 3: Local :4680 Storefront AI Clerk Counter (0 External APIs)
  // =========================================================================
  const clerkRes = await apiJson('/api/v81/marketplace/clerk-ask', {
    method: 'POST',
    body: {
      storeId: importedStoreId,
      question: 'What brass kettle do you carry and what is the price?',
    },
  });
  assert(clerkRes.status === 200 && clerkRes.body.ok && clerkRes.body.zeroExternalApis === true, ':4680 clerk HTTP 200');
  assert(typeof clerkRes.body.reply === 'string' && clerkRes.body.reply.length >= 8, ':4680 clerk returned grounded reply');

  proof.tests.storefrontAiClerk4680 = {
    pass: true,
    source: clerkRes.body.source,
    ttftMs: clerkRes.body.ttftMs ?? null,
    totalElapsedMs: clerkRes.body.totalElapsedMs,
    zeroExternalApis: clerkRes.body.zeroExternalApis,
    storeId: clerkRes.body.storeId,
    replyPreview: clerkRes.body.reply.slice(0, 220),
  };

  // =========================================================================
  // TEST 4: All 4 Zero-Warehouse Escrow Flows + X25519 Zero-Plaintext Proof
  // =========================================================================
  // (4a) Mode 1: Local In-Person Pickup (2-Tap QR / 6-Digit PIN, $0 shipping)
  const localOrd = await apiJson('/api/v81/marketplace/orders/create', {
    method: 'POST',
    body: { skuId: 'V81-F1-SKU-001', rail: 'solana_prv', qty: 1, buyerCountry: 'BG' },
  });
  assert(localOrd.status === 201 && localOrd.body.pricing.shippingCents === 0, 'Local pickup $0 shipping');
  const pin6 = localOrd.body.localPickupHandshakePassOnce.pin6Digit;
  const qrTok = localOrd.body.localPickupHandshakePassOnce.qrToken;
  const badPin = await apiJson('/api/v81/shipping/local-pickup/verify-handshake', {
    method: 'POST',
    body: { orderId: localOrd.body.orderId, pin: pin6 === '000000' ? '111111' : '000000' },
  });
  assert(badPin.status === 403, 'Wrong 6-digit PIN rejected with HTTP 403');
  const goodPin = await apiJson('/api/v81/shipping/local-pickup/verify-handshake', {
    method: 'POST',
    body: { orderId: localOrd.body.orderId, pin: pin6, qrToken: qrTok },
  });
  assert(
    goodPin.status === 200 &&
    goodPin.body.order.escrowState === 'RELEASED_LOCAL_PICKUP_VERIFIED' &&
    goodPin.body.order.releasedToSellerCents === goodPin.body.order.sellerNetCents,
    '2-Tap QR/PIN handshake released local pickup escrow'
  );

  // (4b) Mode 2: Carrier-Tracking Delivery-Hold + X25519 Seller-Only Encrypted Address + Cross-Border DAP
  const secretStreetCanary = `742 Sapphire Secret Canary Blvd Suite ${crypto.randomBytes(3).toString('hex')}`;
  const parcelOrd = await apiJson('/api/v81/marketplace/orders/create', {
    method: 'POST',
    body: {
      skuId: importedSkuId, // Seller is in 'US'
      rail: 'stripe',
      qty: 1,
      buyerCountry: 'DE',   // Cross-border buyer in 'DE' -> triggers GLOBAL shipping + mandatory DAP customs notice!
      shippingZone: 'GLOBAL',
      shippingAddress: {
        recipientName: 'Citizen K. Buyer',
        streetLine1: secretStreetCanary,
        city: 'Munich',
        postalCode: '80331',
        countryCode: 'DE',
      },
    },
  });
  assert(parcelOrd.status === 201 && parcelOrd.body.escrowState === 'DELIVERY_HOLD_ESCROW', 'Parcel order placed in DELIVERY_HOLD_ESCROW');
  assert(
    parcelOrd.body.crossBorderSafeguard.crossBorder === true &&
    /Buyer responsible for local import customs\/duties \(DAP/i.test(parcelOrd.body.crossBorderSafeguard.dapCustomsNotice),
    'Cross-border DAP customs notice attached & enforced'
  );

  // Scan raw SQLite + WAL bytes on disk to prove ZERO plaintext street address stored!
  let rawBytesChecked = 0;
  let canaryOccurrencesInSqlite = 0;
  for (const suffix of ['', '-wal']) {
    const fp = `${SQLITE_PATH}${suffix}`;
    if (fs.existsSync(fp)) {
      const buf = fs.readFileSync(fp);
      rawBytesChecked += buf.length;
      if (buf.includes(Buffer.from(secretStreetCanary, 'utf8'))) canaryOccurrencesInSqlite++;
    }
  }
  assert(canaryOccurrencesInSqlite === 0 && rawBytesChecked > 0, 'ZERO plaintext street address bytes in SQLite/WAL');

  // Decrypt envelope client-side using ONLY the verified seller's X25519 private key
  const decryptedAddr = decryptShippingEnvelopeWithSellerPrivateKey(
    parcelOrd.body.encryptedShippingEnvelope,
    merchantKeys.privateKeyPkcs8Hex,
    merchantKeys.publicKeySpkiHex
  );
  assert(decryptedAddr.streetLine1 === secretStreetCanary && decryptedAddr.countryCode === 'DE', 'Seller X25519 private key decrypted exact shipping address');

  // Premature release before DELIVERED must fail with HTTP 409
  const earlyConfirm1 = await apiJson('/api/v81/shipping/carrier/confirm-received', {
    method: 'POST',
    body: { orderId: parcelOrd.body.orderId, trigger: 'BUYER_CONFIRM_RECEIVED' },
  });
  assert(earlyConfirm1.status === 409, 'Premature escrow release blocked before tracking submitted');

  // Submit DHL tracking + $0/mo webhook label adapter
  const submitTrk = await apiJson('/api/v81/shipping/carrier/submit-tracking', {
    method: 'POST',
    body: {
      orderId: parcelOrd.body.orderId,
      carrier: 'DHL',
      trackingNumber: 'DHL814099283746DE',
      labelAdapter: 'SHIPPO_WEBHOOK_0USD',
    },
  });
  assert(submitTrk.status === 200 && submitTrk.body.order.escrowState === 'DELIVERY_HOLD_IN_TRANSIT', 'Tracking moved escrow to DELIVERY_HOLD_IN_TRANSIT');

  const earlyConfirm2 = await apiJson('/api/v81/shipping/carrier/confirm-received', {
    method: 'POST',
    body: { orderId: parcelOrd.body.orderId, trigger: 'BUYER_CONFIRM_RECEIVED' },
  });
  assert(earlyConfirm2.status === 409, 'Escrow stays locked while IN_TRANSIT before DELIVERED');

  // Carrier webhook marks DELIVERED -> opens 72-hour inspection window
  const delivWebhook = await apiJson('/api/v81/shipping/carrier/webhook-status', {
    method: 'POST',
    body: { orderId: parcelOrd.body.orderId, trackingNumber: 'DHL814099283746DE', status: 'DELIVERED' },
  });
  assert(
    delivWebhook.status === 200 &&
    delivWebhook.body.order.escrowState === 'DELIVERED_72H_BUYER_INSPECTION_WINDOW' &&
    Boolean(delivWebhook.body.order.inspectionWindowEndsAt),
    'Carrier DELIVERED opened 72-hour buyer inspection window'
  );

  // Auto-window check before 72h elapsed must return HTTP 409
  const early72h = await apiJson('/api/v81/shipping/carrier/confirm-received', {
    method: 'POST',
    body: { orderId: parcelOrd.body.orderId, trigger: 'INSPECTION_72H_ELAPSED' },
  });
  assert(early72h.status === 409 && early72h.body.errorCode === 'ERR_72H_INSPECTION_WINDOW_STILL_ACTIVE', '72h window enforced');

  // Buyer clicks [CONFIRM RECEIVED] -> instant escrow release
  const buyerConfirm = await apiJson('/api/v81/shipping/carrier/confirm-received', {
    method: 'POST',
    body: { orderId: parcelOrd.body.orderId, trigger: 'BUYER_CONFIRM_RECEIVED' },
  });
  assert(
    buyerConfirm.status === 200 &&
    buyerConfirm.body.order.escrowState === 'RELEASED_DELIVERY_CONFIRMED' &&
    buyerConfirm.body.order.releasedToSellerCents === buyerConfirm.body.order.sellerNetCents,
    '[CONFIRM RECEIVED] released Carrier Delivery-Hold escrow'
  );

  // (4c) Mode 3: B2B Wholesale Milestone Escrow (30% BOL Dispatch / 70% Delivery)
  const belowMoq = await apiJson('/api/v81/marketplace/orders/create', {
    method: 'POST',
    body: { skuId: 'V81-F5-SKU-ASIA-01', rail: 'chain_777111', qty: 2, sampleOrder: false, buyerCountry: 'BG' },
  });
  assert(belowMoq.status === 400 && belowMoq.body.errorCode === 'ERR_BELOW_B2B_MOQ', 'B2B MOQ enforced');

  const b2bOrd = await apiJson('/api/v81/marketplace/orders/create', {
    method: 'POST',
    body: { skuId: 'V81-F5-SKU-ASIA-01', rail: 'chain_777111', qty: 20, buyerCountry: 'BG', shippingZone: 'GLOBAL' },
  });
  assert(b2bOrd.status === 201 && b2bOrd.body.escrowState === 'HELD_B2B_MILESTONE_ESCROW', 'B2B order created');
  const b2b30 = await apiJson('/api/v81/shipping/b2b/confirm-dispatch-30', {
    method: 'POST',
    body: { orderId: b2bOrd.body.orderId, billOfLadingRef: 'BOL-V81-SIN-VARNA-8821', carrier: 'DHL', trackingNumber: 'DHLB2B88210099' },
  });
  assert(
    b2b30.status === 200 &&
    b2b30.body.order.b2bReleased30Cents === Math.floor(b2b30.body.order.sellerNetCents * 0.30),
    'B2B 30% dispatch tranche released on verified Bill-of-Lading'
  );
  const b2b70 = await apiJson('/api/v81/shipping/b2b/confirm-delivery-70', {
    method: 'POST',
    body: { orderId: b2bOrd.body.orderId },
  });
  assert(
    b2b70.status === 200 &&
    b2b70.body.order.escrowState === 'RELEASED_B2B_100PCT_COMPLETE' &&
    b2b70.body.order.b2bReleased30Cents + b2b70.body.order.b2bReleased70Cents === b2b70.body.order.sellerNetCents,
    'B2B 70% delivery tranche released (30% + 70% === 100% exact cents)'
  );

  // (4d) Mode 4: Instant Digital & Verified .edu 85%/15% Delivery
  const eduOrd = await apiJson('/api/v81/marketplace/orders/create', {
    method: 'POST',
    body: { skuId: 'V81-F6-SKU-EDU-001', rail: 'stripe', qty: 1, buyerCountry: 'US' },
  });
  assert(
    eduOrd.status === 201 &&
    eduOrd.body.pricing.eduVerified === true &&
    eduOrd.body.digitalDelivery.creatorSharePct === 85 &&
    eduOrd.body.digitalDelivery.treasurySharePct === 15,
    'Verified .edu 85%/15% split applied'
  );
  const dlRes = await apiJson(eduOrd.body.digitalDelivery.downloadEndpoint);
  assert(
    dlRes.status === 200 &&
    dlRes.body.ok &&
    dlRes.body.sandboxManifest.evalPermitted === false &&
    dlRes.body.sandboxManifest.externalNetworkPermitted === false,
    'Zero-trust WASM/GLB sandboxed digital download verified'
  );

  proof.tests.fourZeroWarehouseEscrowFlows = {
    pass: true,
    mode1LocalPickup2TapPin: { orderId: localOrd.body.orderId, shippingCents: 0, finalState: goodPin.body.order.escrowState },
    mode2CarrierDeliveryHoldX25519: {
      orderId: parcelOrd.body.orderId,
      encryptionAlg: parcelOrd.body.encryptedShippingEnvelope.alg,
      sqliteRawBytesScanned: rawBytesChecked,
      plaintextAddressOccurrencesInSqlite: canaryOccurrencesInSqlite,
      sellerPrivateKeyDecryptionVerified: true,
      crossBorderDapNotice: parcelOrd.body.crossBorderSafeguard.dapCustomsNotice,
      carrier: 'DHL',
      labelAdapter: 'SHIPPO_WEBHOOK_0USD',
      inspectionWindowHours: 72,
      finalState: buyerConfirm.body.order.escrowState,
    },
    mode3B2bMilestone3070: {
      orderId: b2bOrd.body.orderId,
      released30Cents: b2b70.body.order.b2bReleased30Cents,
      released70Cents: b2b70.body.order.b2bReleased70Cents,
      sellerNetCents: b2b70.body.order.sellerNetCents,
      finalState: b2b70.body.order.escrowState,
    },
    mode4InstantDigitalEdu8515: {
      orderId: eduOrd.body.orderId,
      creatorSharePct: 85,
      treasurySharePct: 15,
      sandboxLayer: dlRes.body.sandboxManifest.sandboxLayer,
    },
  };

  // =========================================================================
  // TEST 5: Strict Two-Track Law (F9 Fiat HTTP 403) & Positive-Margin / Unarmed Stripe Connect
  // =========================================================================
  const f9Skus = ['STORE-LEASE-V81-1MO', 'STORE-LEASE-V81-6MO', 'STORE-LEASE-V81-1YR', 'WA26-V81-TOWER-SKYVILLA-09', 'HOLO-AD-V81-ATRIUM-PRIME'];
  const f9FiatRejections = [];
  for (const sku of f9Skus) {
    for (const fiatRail of ['stripe', 'paypal']) {
      const rej = await apiJson('/api/v81/marketplace/orders/create', {
        method: 'POST',
        body: { skuId: sku, rail: fiatRail, qty: 1 },
      });
      assert(
        rej.status === 403 && rej.body.errorCode === 'ERR_REGIME_B_FIAT_FORBIDDEN',
        `F9 ${sku} on ${fiatRail} MUST return HTTP 403 ERR_REGIME_B_FIAT_FORBIDDEN`
      );
      f9FiatRejections.push({ skuId: sku, rail: fiatRail, httpStatus: rej.status, errorCode: rej.body.errorCode });
    }
  }
  const f9CoinQuote = await apiJson('/api/v81/marketplace/orders/create', {
    method: 'POST',
    body: { skuId: 'STORE-LEASE-V81-1MO', rail: 'provadia_coin', qty: 1 },
  });
  const f9ChainQuote = await apiJson('/api/v81/marketplace/orders/create', {
    method: 'POST',
    body: { skuId: 'WA26-V81-TOWER-SKYVILLA-09', rail: 'chain_777111', qty: 1 },
  });
  assert(f9CoinQuote.status === 201 && f9CoinQuote.body.track === 2, 'F9 PROVADIA Coin 2-rail quote clean');
  assert(f9ChainQuote.status === 201 && f9ChainQuote.body.track === 2, 'F9 Chain 777111 2-rail quote clean');

  const radarRes = await apiJson('/api/v81/shipping/radar');
  assert(
    radarRes.status === 200 &&
    radarRes.body.feeMatrixSelfTest192.ok === true &&
    radarRes.body.feeMatrixSelfTest192.totalPermutationsTested === 192 &&
    radarRes.body.feeMatrixSelfTest192.failedCount === 0,
    '192/192 Track-1 positive-margin fee matrix verified'
  );
  const scMeta = parcelOrd.body.stripeConnectCompliance;
  assert(
    scMeta.checkoutGate === 'REHEARSAL' &&
    scMeta.signAllowed === false &&
    scMeta.keysConfiguredByFounder === false &&
    scMeta.liveSpendUsd === 0,
    'Unarmed Stripe Connect REHEARSAL ($0.00 live spend) verified'
  );

  proof.tests.twoTrackLawAndStripeConnect = {
    pass: true,
    f9Fiat403ChecksCount: f9FiatRejections.length,
    f9FiatRejectionsSample: f9FiatRejections.slice(0, 4),
    f9CoinQuote: { orderId: f9CoinQuote.body.orderId, priceCents: f9CoinQuote.body.serverAuthoritativePriceCents, prvAmount: f9CoinQuote.body.prvEquivalentAmount },
    f9Chain777111Quote: { orderId: f9ChainQuote.body.orderId, priceCents: f9ChainQuote.body.serverAuthoritativePriceCents, prvAmount: f9ChainQuote.body.prvEquivalentAmount },
    track1PositiveMarginMatrix192: radarRes.body.feeMatrixSelfTest192,
    unarmedStripeConnectCompliance: scMeta,
  };

  // =========================================================================
  // TEST 6: Headless Chrome 3D World Captures (Desktop 1920x1080 + Mobile 390x844)
  // =========================================================================
  const qaSession = await mintLoopbackQaSession({ label: 'v81_s11_marketplace_verify' });
  const qaInitJs = qaSessionInitSource(qaSession);
  const { srv, port } = await startLocalWorldServer();

  const shot1Path = path.join(SCREEN_DIR, 'v81_11_01_marketplace_supertall_exterior_1920x1080.png');
  const shot2Path = path.join(SCREEN_DIR, 'v81_11_02_atrium_glass_elevator_and_boutiques_1920x1080.png');
  const shot3Path = path.join(SCREEN_DIR, 'v81_11_03_mobile_390x844_zero_overlap.png');

  let desktopAudit = null;
  let mobileAudit = null;

  try {
    // --- Pass A: Desktop 1920x1080 (Spawn Vista A/B Check + Exterior Shot + Elevator F1->F4->F10->F4 Interior Shot) ---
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
          window.__v80Apis && window.__v80Apis.marketplaceTower
        )).catch(() => false);
        if (ready) break;
        await sleep(300);
      }
      await page.evaluate(() => window.__v80Apis.marketplaceTower.hydrationPromise);
      await sleep(1800);

      // 6.1: Front Boulevard Spawn Vista A/B gl.readPixels Byte-Identity & Bounding-Box Freeze Check + HUD 0-overlap check
      const vistaAndBounds = await page.evaluate(async () => {
        const mt = window.__v80Apis.marketplaceTower;
        mt.placePill();
        const pill = document.getElementById('v81m-pill');
        const pr = pill.getBoundingClientRect();
        let desktopOverlaps = 0;
        for (const el of document.body.querySelectorAll('*')) {
          if (el === pill || pill.contains(el) || el.contains(pill) || el.closest('#v81m-root,#labels-layer,#hotspot-layer,#v80KineticCallouts')) continue;
          const cs = getComputedStyle(el);
          if ((cs.position !== 'fixed' && cs.position !== 'sticky') || cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) continue;
          const r = el.getBoundingClientRect();
          if (r.width < 2 || r.height < 2 || r.width * r.height > 0.5 * innerWidth * innerHeight) continue;
          const ix = Math.max(0, Math.min(pr.right, r.right) - Math.max(pr.left, r.left));
          const iy = Math.max(0, Math.min(pr.bottom, r.bottom) - Math.max(pr.top, r.top));
          if (ix * iy > 0) desktopOverlaps++;
        }

        const vistaAudit = mt.auditSpawnVista();
        const reg = mt.spawnRegionalTower({
          x: 680, y: 0, z: 680, cityName: 'Tokyo Sky-Bazaar', regionStyle: 'CYBER_SAPPHIRE_24K_LATTICE', scale: 0.85,
        });
        const regionalTest = { cityName: reg.cityName, floors: reg.floors, meshCount: reg.meshCount, scale: reg.scale };
        reg.dispose();

        return {
          bounds: vistaAudit.bounds,
          intersectsSpawnBox: vistaAudit.intersectsSpawnBox,
          inOpeningCameraFrustum: vistaAudit.inOpeningCameraFrustum,
          totalPixelBytesChecked: vistaAudit.totalPixelBytesChecked,
          differingPixelBytes: vistaAudit.differingPixelBytes,
          spawnVistaIdentical: vistaAudit.spawnVistaUnchanged,
          desktopPillRect: { x: Math.round(pr.left), y: Math.round(pr.top), w: Math.round(pr.width), h: Math.round(pr.height) },
          desktopOverlaps,
          regionalTest,
          stats: mt.stats(),
        };
      });

      assert(vistaAndBounds.intersectsSpawnBox === false, 'Marketplace Tower 3D bounds strictly outside frozen spawn box');
      assert(vistaAndBounds.spawnVistaIdentical === true, 'Opening Front Boulevard spawn vista 100% unchanged');
      assert(vistaAndBounds.desktopOverlaps === 0, 'Desktop 1920x1080 HUD pill has 0 overlaps');

      // 6.2: Exterior Screenshot (1920x1080)
      await page.evaluate(() => {
        window.__v80Apis.marketplaceTower.closeDock();
        window.__v80Apis.marketplaceTower.teleports.exteriorHero();
        if (typeof window.__v79StepOnce === 'function') window.__v79StepOnce();
      });
      await sleep(1400);
      await page.screenshot({ path: shot1Path, type: 'png' });

      // 6.3: Panoramic Glass Elevator Traversal F1 -> F4 -> F10 -> F4 Interior Atrium & Walk-In Boutiques Screenshot
      const elevatorTrace = await page.evaluate(async () => {
        const mt = window.__v80Apis.marketplaceTower;
        const trace = [];
        for (const fl of [1, 4, 10]) {
          mt.rideElevatorToFloor(fl, { instant: true });
          if (typeof window.__v79StepOnce === 'function') window.__v79StepOnce();
          trace.push({ floor: fl, elevatorY: mt.stats().elevatorY });
        }
        // Now ride / frame F4 Connected External Storefront Mall showing the newly imported 3D boutique pedestals,
        // spiral central atrium, panoramic glass elevator cab, and compact corner HUD dock!
        mt.teleports.atriumInterior(4);
        mt.openDock();
        if (typeof window.__v79StepOnce === 'function') window.__v79StepOnce();
        return { trace, statsAfter: mt.stats() };
      });
      await sleep(1600);
      await page.screenshot({ path: shot2Path, type: 'png' });

      desktopAudit = {
        ...vistaAndBounds,
        elevatorTraversalF1F4F10: elevatorTrace.trace,
        statsAtInteriorCapture: elevatorTrace.statsAfter,
        consoleErrorsCount: consoleErrors.length,
        pageErrorsCount: pageErrors.length,
        consoleErrors: consoleErrors.slice(0, 5),
        pageErrors: pageErrors.slice(0, 5),
      };
    } finally {
      await browser.close().catch(() => {});
    }

    // --- Pass B: Separate Mobile 390x844 Process (per AGENTS.md §8) for Zero-Overlap Verification ---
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
          window.__v80Apis && window.__v80Apis.marketplaceTower
        )).catch(() => false);
        if (ok) break;
        await sleep(300);
      }
      await mPage.evaluate(() => window.__v80Apis.marketplaceTower.hydrationPromise);
      await sleep(1600);

      mobileAudit = await mPage.evaluate(() => {
        const mt = window.__v80Apis.marketplaceTower;
        mt.teleports.exteriorHero();
        const placement = mt.placePill();
        const pill = document.getElementById('v81m-pill');
        const cs = getComputedStyle(pill);
        const pr = pill.getBoundingClientRect();
        const overlaps = [];
        if (cs.visibility !== 'hidden' && cs.display !== 'none') {
          for (const el of document.body.querySelectorAll('*')) {
            if (el === pill || pill.contains(el) || el.contains(pill) || el.closest('#v81m-root,#labels-layer,#hotspot-layer,#v80KineticCallouts')) continue;
            const c2 = getComputedStyle(el);
            if ((c2.position !== 'fixed' && c2.position !== 'sticky') || c2.display === 'none' || c2.visibility === 'hidden' || Number(c2.opacity) === 0) continue;
            const r = el.getBoundingClientRect();
            if (r.width < 2 || r.height < 2 || r.width * r.height > 0.5 * innerWidth * innerHeight) continue;
            const ix = Math.max(0, Math.min(pr.right, r.right) - Math.max(pr.left, r.left));
            const iy = Math.max(0, Math.min(pr.bottom, r.bottom) - Math.max(pr.top, r.top));
            if (ix * iy > 0) overlaps.push({ other: el.id || el.tagName, overlapPx: Math.round(ix * iy) });
          }
        }
        if (typeof window.__v79StepOnce === 'function') window.__v79StepOnce();
        return {
          viewport: [innerWidth, innerHeight],
          placement,
          pillRect: { x: Math.round(pr.left), y: Math.round(pr.top), w: Math.round(pr.width), h: Math.round(pr.height) },
          overlapsCount: overlaps.length,
          overlaps,
        };
      });
      await sleep(1200);
      await mPage.screenshot({ path: shot3Path, type: 'png' });
      mobileAudit.consoleErrorsCount = mobConsoleErrors.length;
      mobileAudit.pageErrorsCount = mobPageErrors.length;
      assert(mobileAudit.overlapsCount === 0, 'Mobile 390x844 HUD pill has 0 px overlap');
    } finally {
      await mobBrowser.close().catch(() => {});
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

  proof.tests.headless3dSupertallAndMobileZeroOverlap = {
    pass: true,
    desktop1920x1080: desktopAudit,
    mobile390x844: mobileAudit,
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
    maxFtsMs,
    storefrontsImported: 2,
    prohibitedFeedsBlocked: moderationBlocks.length,
    clerk4680Source: clerkRes.body.source,
    zeroPlaintextSqliteVerified: true,
    f9Fiat403Checks: f9FiatRejections.length,
    spawnVistaIdentical: desktopAudit.spawnVistaIdentical,
    mobileOverlaps: mobileAudit.overlapsCount,
    frozen17ZeroDrift: frozenJson.zeroDrift,
    lexicalPurityHits: lexJson.totalHits,
    screenshots: proof.screenshots.map((s) => s.path),
  }, null, 2));
}

main().catch((err) => {
  console.error('[v81-section11-verify-failed]', err);
  process.exit(1);
});
