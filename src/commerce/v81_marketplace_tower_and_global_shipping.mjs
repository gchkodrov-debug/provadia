// PROVADIA v81.4.0 — Section 11: The 3D World Marketplace Supertall High-Rise Tower +
// Zero-Warehouse Global Physical Shipping, Carrier-Tracking Escrow & 60-Second External Storefront Engine.
// File: /root/provadia-forge/src/commerce/v81_marketplace_tower_and_global_shipping.mjs
//
// Constitutional guarantees:
//   • $0.00 live external spend, 0 paid APIs, 0 external trademarks in product/store brands.
//   • SQLite WAL + FTS5 stored strictly in /opt/provadia/data/v80_commerce/v81_marketplace_tower.sqlite (0600),
//     NEVER inside git-tracked paths.
//   • Tower stands at (x: 245, z: 320), strictly outside the frozen Front Boulevard spawn box
//     x: [-180, +180], z: [-165, +160] and clear of all World A / World B landmarks.
//   • Strict Two-Track separation:
//       - F1..F8: Track 1 (4-Rail) under the 192/192 positive-margin fee table (2.5% Chain 777111, 3% PROVADIA Coin,
//         6% + processor floor USD cards, 85%/15% verified .edu, 80%/20% standard digital/charter) with unarmed
//         Stripe Connect destination/separate-charge & PayPal Multiparty metadata (REHEARSAL, signAllowed:false).
//       - F9: Track 2 (2-Rail: PROVADIA Coin & Chain 777111 ONLY) — Stripe/PayPal -> HTTP 403 ERR_REGIME_B_FIAT_FORBIDDEN.
//   • Buyer shipping addresses in Mode 2 (CARRIER_DELIVERY_HOLD) are encrypted immediately in memory via
//     ephemeral X25519 ECDH + HKDF-SHA256 + AES-256-GCM strictly to the verified seller's X25519 public key.
//     Zero plaintext street addresses, names, or postal codes are ever written to SQLite.
//   • Cross-border physical orders (buyerCountry !== sellerCountry) automatically attach & enforce the
//     Incoterms 2020 DAP ("Buyer responsible for local import customs/duties (DAP)") notice.
// A PROVADIA Production.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { DatabaseSync } from 'node:sqlite';

import {
  classifyAsset,
  assertRailPermitted,
  calculateTrack1FeeQuote,
  runTrack1FeeMatrixSelfTest,
  normalizeRail,
  RAILS,
  TRACK1_RAILS,
  TRACK2_RAILS,
  TREASURY_LABEL,
  FVR19,
  FILE_195_REFERENCE_USD_PER_PRV,
  LEASE_PLANS,
} from './provadia_unified_treasury_ads_leases_and_resale_v80.mjs';
import { VERDICTS } from '../security/ad_and_ugc_safety_moderation_gate_v80.mjs';
import { queryStorefrontClerk4680 } from '../../server/opt_provadia/gateway/triad_priority_router.mjs';

export const V81_MARKETPLACE_TOWER_VERSION = '81.4.0-world-marketplace-supertall-and-shipping';
export const FROZEN_SPAWN_BOX = Object.freeze({ xMin: -180, xMax: 180, zMin: -165, zMax: 160 });

// Metropolis World Marketplace Supertall High-Rise coordinates — strictly outside x:[-180,180], z:[-165,160]
// and behind the opening boulevard camera (z >= 186), with zero collision against World A Plaza (x in [-100,100]).
export const MARKETPLACE_TOWER_GEOMETRY = Object.freeze({
  towerId: 'V81_METROPOLIS_WORLD_MARKETPLACE_SUPERTALL',
  x: 245,
  y: 0,
  z: 320,
  plazaRadiusM: 42,
  towerPlanRadiusM: 28,
  atriumRadiusM: 9.5,
  counterRadiusM: 19.5,
  avatarStandRadiusM: 15.6,
  floorCount: 10,
  floorStrideM: 14.0,
  roofEvtolPadY: 140.0,
  spireTipY: 188.0,
  maglevPlatformY: 14.0,
  maglevDesignSpeedKmh: 420,
  elevatorShaftLocal: Object.freeze({ x: 0, z: -10.2 }),
});

export const SUPPORTED_CARRIERS = Object.freeze([
  'DHL', 'UPS', 'FedEx', 'USPS', 'DPD', 'Econt', 'EMS', 'NationalPost',
]);
export const WEBHOOK_LABEL_ADAPTERS = Object.freeze([
  'NONE', 'SHIPPO_WEBHOOK_0USD', 'EASYPOST_WEBHOOK_0USD', 'OPEN_CARRIER_WEBHOOK_0USD',
]);
export const SHIPPING_ZONES = Object.freeze(['DOMESTIC', 'REGIONAL', 'GLOBAL', 'FREE_SHIPPING']);
export const FULFILLMENT_MODES = Object.freeze([
  'LOCAL_PICKUP_QR_PIN',
  'CARRIER_DELIVERY_HOLD',
  'B2B_MILESTONE_30_70',
  'INSTANT_DIGITAL_EDU',
  'TRACK2_SOVEREIGN_ONCHAIN_DEED',
]);

export const DAP_CUSTOMS_NOTICE =
  'Buyer responsible for local import customs/duties (DAP — Delivered At Place, Incoterms 2020). Zero-warehouse direct seller dispatch.';

export const REGIONAL_EARTH_HUB_TOWERS = Object.freeze([
  { hubId: 'HUB-METROPOLIS', cityName: 'Present-World Metropolis', continent: 'Metropolis Prime', regionStyle: 'OBSIDIAN_SAPPHIRE_24K', lat: 43.2141, lon: 27.9147 },
  { hubId: 'HUB-NORTH-AMERICA', cityName: 'Chicago & New York Trade Spire', continent: 'North America', regionStyle: 'ART_DECO_SAPPHIRE_GOLD', lat: 41.8781, lon: -87.6298 },
  { hubId: 'HUB-SOUTH-AMERICA', cityName: 'Sao Paulo & Andes Emerald Spire', continent: 'South America', regionStyle: 'TROPICAL_OBSIDIAN_GOLD', lat: -23.5505, lon: -46.6333 },
  { hubId: 'HUB-EUROPE', cityName: 'Varna, Zurich & Milan Grand Galleria', continent: 'Europe', regionStyle: 'CLASSICAL_TRAVERTINE_SAPPHIRE', lat: 47.3769, lon: 8.5417 },
  { hubId: 'HUB-ASIA', cityName: 'Tokyo, Singapore & Shenzhen Sky-Bazaar', continent: 'Asia', regionStyle: 'CYBER_SAPPHIRE_24K_LATTICE', lat: 35.6762, lon: 139.6503 },
  { hubId: 'HUB-AFRICA', cityName: 'Nairobi & Casablanca Solar Trade Tower', continent: 'Africa', regionStyle: 'SOLAR_BRONZE_SAPPHIRE_CROWN', lat: -1.2921, lon: 36.8219 },
  { hubId: 'HUB-OCEANIA', cityName: 'Sydney & Auckland Harbor Trade Spire', continent: 'Oceania', regionStyle: 'MARITIME_SAPPHIRE_PEARL_GOLD', lat: -33.8688, lon: 151.2093 },
]);

export const FLOOR_DIRECTORY_10 = Object.freeze([
  {
    floor: 1, code: 'F1', elevationM: 0, track: 1, defaultMode: 'LOCAL_PICKUP_QR_PIN',
    title: 'Grand Global Atrium & Near-Me Local City Goods',
    theme: 'Interactive 3D Earth trade globe + local city/country radius booths with 2-Tap QR / 6-Digit PIN in-person pickup escrow ($0 shipping)',
    architecturalHighlights: ['Interactive 3D Earth Trade Globe', '10-Story Skylit Cut-Sapphire Atrium', 'Panoramic Glass Elevator Lobby', 'Spiral Atrium Escalator Base'],
  },
  {
    floor: 2, code: 'F2', elevationM: 14, track: 1, defaultMode: 'CARRIER_DELIVERY_HOLD',
    title: 'Maglev Concourse & Global Electronics, Hardware, Robotics & Automotive Showrooms',
    theme: 'Floor-2 420 km/h Maglev Train Platform connected directly to walk-in 3D tech, hardware, robotics & EV telemetry stores',
    architecturalHighlights: ['420 km/h Maglev Boarding Concourse', 'Walk-In 3D Hardware & Robotics Labs', 'Worldwide Carrier-Tracked Parcel Escrow'],
  },
  {
    floor: 3, code: 'F3', elevationM: 28, track: 1, defaultMode: 'CARRIER_DELIVERY_HOLD',
    title: 'Fashion, Luxury, Home Decor, Art & Handcrafted 3D Galleries',
    theme: 'Rotating 3D product pedestals, atelier lookbooks, Window #3 7-Social 3D share postcards (?dest=&sku=&ref=), and :4680 AI clerks',
    architecturalHighlights: ['Rotating 24k-Gold Product Pedestals', 'Window #3 7-Social 3D Share Postcards', 'Rigged :4680 AI Atelier Clerks'],
  },
  {
    floor: 4, code: 'F4', elevationM: 42, track: 1, defaultMode: 'CARRIER_DELIVERY_HOLD',
    title: 'Connected External Storefront Flagship Mall (60-Second 3D Storefront Mirror)',
    theme: 'Live 3D walk-in storefronts auto-minted in 60 seconds from external JSON/CSV product feeds after local moderation',
    architecturalHighlights: ['60-Second JSON/CSV 3D Shelf Importer', 'Live Variant, Inventory & Zone Mirror', 'Pre-Publication Safety Moderation Gate'],
  },
  {
    floor: 5, code: 'F5', elevationM: 56, track: 1, defaultMode: 'B2B_MILESTONE_30_70',
    title: 'Global B2B Wholesale, Manufacturing & Export Trade Floor',
    theme: 'Country-by-country manufacturer & exporter pavilions (Asia, Eastern Europe, Western Europe, Americas, Africa, Oceania) with MOQ tiers & 30%/70% escrow',
    architecturalHighlights: ['6 Continental Export Pavilions', 'MOQ Tier Pricing & Sample Orders', '30% Bill-of-Lading / 70% Delivery Escrow'],
  },
  {
    floor: 6, code: 'F6', elevationM: 70, track: 1, defaultMode: 'INSTANT_DIGITAL_EDU',
    title: 'Digital Software, AI Agents, #333 EVOLUTION & .edu Student Builder Forge',
    theme: 'Layer A-D zero-trust WASM-sandboxed softwares, 3D .glb CAD/naval/architectural models, #333 EVOLUTION & 85%/15% verified .edu showrooms',
    architecturalHighlights: ['85% / 15% Verified .edu Creator Split', 'Zero-Trust WASM Sandboxed Downloads', 'Student ?present=<projectId> 3D Showrooms'],
  },
  {
    floor: 7, code: 'F7', elevationM: 84, track: 1, defaultMode: 'B2B_MILESTONE_30_70',
    title: 'Freelance, Engineering, Architecture & Creative Services Wing',
    theme: 'Walk-in 3D consultation offices for structural engineering, 3D CAD remodeling, smart-contract auditing & spatial audio with milestone escrow',
    architecturalHighlights: ['Walk-In 3D Consultation Offices', '30% / 70% Milestone Deliverable Escrow', 'Live :4680 Intake Concierge Clerks'],
  },
  {
    floor: 8, code: 'F8', elevationM: 98, track: 1, defaultMode: 'INSTANT_DIGITAL_EDU',
    title: 'Global Maritime Tourism, Yacht Charters & 14-30 Day Cabin Cruises Concourse',
    theme: 'Live departure boards & cabin booking counters for Private Superyachts, Multi-Cabin Cruise Liners & Touring Submarines (80/20 & .edu 85/15)',
    architecturalHighlights: ['Live 14-30 Day Cruise Departure Boards', 'Superyacht, Liner & Submarine Counters', '80/20 Operator & 85/15 .edu Marine Split'],
  },
  {
    floor: 9, code: 'F9', elevationM: 112, track: 2, defaultMode: 'TRACK2_SOVEREIGN_ONCHAIN_DEED',
    title: 'Sovereign WA26 Virtual Real Estate, High-Rise Store Leases & Moderated Hologram Ad Exchange',
    theme: 'Strictly Track 2 (2-Rail: PROVADIA Coin & Chain 777111 ONLY — HTTP 403 on fiat) for WA26 villas/penthouses, $19/$99/$179 store leases & hologram ads',
    architecturalHighlights: ['Strictly 2-Rail Coin & Chain 777111 Only', 'High-Rise Store Leases $19 / $99 / $179 PRV', 'Pre-Moderated Hologram Ad Exchange'],
  },
  {
    floor: 10, code: 'F10', elevationM: 126, track: 1, defaultMode: 'CARRIER_DELIVERY_HOLD',
    title: 'Crown Sky-Observatory, Global Shipping Radar & Rooftop eVTOL Sky-Pad',
    theme: 'Panoramic 360-degree cut-sapphire observatory dome with live 3D Global Shipping Radar corridors and rooftop eVTOL flight deck (+140 m)',
    architecturalHighlights: ['360-Degree Cut-Sapphire Sky-Observatory', '3D Global Zero-Warehouse Shipping Radar', 'Rooftop eVTOL Sky-Car Docking Pad (+140 m)'],
  },
]);

/** Compute exact 3D counter, avatar teleport stand, and shelf pedestal positions for a floor bay. */
export function computeBay3dPositions(floorNum, bayIndex, bayCount = 6, pedestalIndex = 0) {
  const g = MARKETPLACE_TOWER_GEOMETRY;
  const f = Math.max(1, Math.min(10, Number(floorNum) || 1));
  const y = Number(((f - 1) * g.floorStrideM).toFixed(3));
  // Leave the south-front elevator opening (-PI/2) clear by spanning angles cleanly around the gallery ring.
  const slots = Math.max(4, Number(bayCount) || 6);
  const idx = ((Number(bayIndex) || 0) % slots + slots) % slots;
  // Angles offset from -PI/2 (elevator at z - 10.2) so no boutique ever blocks the panoramic glass elevator door!
  const span = Math.PI * 1.68;
  const startAngle = -Math.PI / 2 + (Math.PI * 2 - span) / 2 + 0.18;
  const theta = startAngle + (slots === 1 ? 0 : (idx / (slots - 1)) * (span - 0.36));

  const cx = Number((g.x + Math.cos(theta) * g.counterRadiusM).toFixed(3));
  const cz = Number((g.z + Math.sin(theta) * g.counterRadiusM).toFixed(3));
  const ax = Number((g.x + Math.cos(theta) * g.avatarStandRadiusM).toFixed(3));
  const az = Number((g.z + Math.sin(theta) * g.avatarStandRadiusM).toFixed(3));
  const yaw = Number(Math.atan2(cx - ax, cz - az).toFixed(4));

  // Tangential offset for up to 6 rotating 3D product pedestals per walk-in boutique
  const tangX = -Math.sin(theta);
  const tangZ = Math.cos(theta);
  const pSlot = (Number(pedestalIndex) || 0) % 6;
  const lateral = (pSlot - 1.5) * 1.65;
  const radial = g.counterRadiusM - 1.55 + (pSlot >= 4 ? 1.3 : 0);
  const px = Number((g.x + Math.cos(theta) * radial + tangX * lateral).toFixed(3));
  const pz = Number((g.z + Math.sin(theta) * radial + tangZ * lateral).toFixed(3));

  return {
    theta: Number(theta.toFixed(4)),
    counterPosition: { x: cx, y, z: cz },
    avatarStandPosition: { x: ax, y, z: az, yaw },
    pedestalPosition: { x: px, y: Number((y + 1.08).toFixed(3)), z: pz },
  };
}

// ---------------------------------------------------------------------------------------------------
// X25519 ECDH + HKDF-SHA256 + AES-256-GCM Zero-Plaintext Seller-Only Address Encryption
// ---------------------------------------------------------------------------------------------------
export function generateSellerX25519KeyPairHex() {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('x25519');
  return {
    publicKeySpkiHex: publicKey.export({ type: 'spki', format: 'der' }).toString('hex'),
    privateKeyPkcs8Hex: privateKey.export({ type: 'pkcs8', format: 'der' }).toString('hex'),
  };
}

export function fingerprintPublicKeyHex(pubSpkiHex) {
  return crypto.createHash('sha256').update(Buffer.from(String(pubSpkiHex), 'hex')).digest('hex').slice(0, 24);
}

export function encryptShippingAddressForSeller(shippingAddress, sellerPublicKeySpkiHex) {
  if (!shippingAddress || typeof shippingAddress !== 'object') {
    const e = new Error('MISSING_SHIPPING_ADDRESS');
    e.httpStatus = 400;
    throw e;
  }
  const sellerPubDer = Buffer.from(String(sellerPublicKeySpkiHex || '').trim(), 'hex');
  let sellerPubKey;
  try {
    sellerPubKey = crypto.createPublicKey({ key: sellerPubDer, format: 'der', type: 'spki' });
    if (sellerPubKey.asymmetricKeyType !== 'x25519') throw new Error('NOT_X25519');
  } catch {
    const e = new Error('INVALID_SELLER_X25519_PUBLIC_KEY');
    e.httpStatus = 400;
    throw e;
  }

  const normalizedPayload = {
    schema: 'provadia.v81.seller_encrypted_shipping_label.v1',
    recipientName: String(shippingAddress.recipientName || shippingAddress.name || 'Citizen Buyer').trim().slice(0, 120),
    streetLine1: String(shippingAddress.streetLine1 || shippingAddress.street || '').trim().slice(0, 180),
    streetLine2: String(shippingAddress.streetLine2 || '').trim().slice(0, 120),
    city: String(shippingAddress.city || '').trim().slice(0, 90),
    regionState: String(shippingAddress.regionState || shippingAddress.state || '').trim().slice(0, 90),
    postalCode: String(shippingAddress.postalCode || shippingAddress.zip || '').trim().slice(0, 32),
    countryCode: String(shippingAddress.countryCode || shippingAddress.country || 'US').trim().toUpperCase().slice(0, 2),
    encryptedAtUtc: new Date().toISOString(),
  };
  if (!normalizedPayload.streetLine1 || !normalizedPayload.city || !normalizedPayload.postalCode) {
    const e = new Error('INCOMPLETE_SHIPPING_ADDRESS_FIELDS');
    e.httpStatus = 400;
    throw e;
  }

  const eph = crypto.generateKeyPairSync('x25519');
  const sharedSecret = crypto.diffieHellman({ privateKey: eph.privateKey, publicKey: sellerPubKey });
  const salt = crypto.randomBytes(16);
  const aesKey = Buffer.from(
    crypto.hkdfSync('sha256', sharedSecret, salt, Buffer.from('provadia-v81-shipping-address-aes256gcm', 'utf8'), 32)
  );
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', aesKey, iv);
  const aad = Buffer.from(`seller:${fingerprintPublicKeyHex(sellerPublicKeySpkiHex)}`, 'utf8');
  cipher.setAAD(aad);
  const plainBuf = Buffer.from(JSON.stringify(normalizedPayload), 'utf8');
  const ciphertext = Buffer.concat([cipher.update(plainBuf), cipher.final()]);
  const authTag = cipher.getAuthTag();

  // Zero sensitive buffers immediately
  plainBuf.fill(0);
  sharedSecret.fill(0);
  aesKey.fill(0);

  return {
    alg: 'X25519-HKDF-SHA256-AES-256-GCM',
    sellerPubKeyFingerprint: fingerprintPublicKeyHex(sellerPublicKeySpkiHex),
    ephemeralPubSpkiHex: eph.publicKey.export({ type: 'spki', format: 'der' }).toString('hex'),
    saltHex: salt.toString('hex'),
    ivHex: iv.toString('hex'),
    ciphertextHex: ciphertext.toString('hex'),
    authTagHex: authTag.toString('hex'),
    plaintextStoredInDb: false,
  };
}

export function decryptShippingEnvelopeWithSellerPrivateKey(envelope, sellerPrivateKeyPkcs8Hex, sellerPublicKeySpkiHex) {
  const privKey = crypto.createPrivateKey({
    key: Buffer.from(String(sellerPrivateKeyPkcs8Hex), 'hex'),
    format: 'der',
    type: 'pkcs8',
  });
  const ephPubKey = crypto.createPublicKey({
    key: Buffer.from(String(envelope.ephemeralPubSpkiHex), 'hex'),
    format: 'der',
    type: 'spki',
  });
  const sharedSecret = crypto.diffieHellman({ privateKey: privKey, publicKey: ephPubKey });
  const aesKey = Buffer.from(
    crypto.hkdfSync(
      'sha256',
      sharedSecret,
      Buffer.from(String(envelope.saltHex), 'hex'),
      Buffer.from('provadia-v81-shipping-address-aes256gcm', 'utf8'),
      32
    )
  );
  const decipher = crypto.createDecipheriv('aes-256-gcm', aesKey, Buffer.from(String(envelope.ivHex), 'hex'));
  const fp = sellerPublicKeySpkiHex ? fingerprintPublicKeyHex(sellerPublicKeySpkiHex) : envelope.sellerPubKeyFingerprint;
  decipher.setAAD(Buffer.from(`seller:${fp}`, 'utf8'));
  decipher.setAuthTag(Buffer.from(String(envelope.authTagHex), 'hex'));
  const plain = Buffer.concat([
    decipher.update(Buffer.from(String(envelope.ciphertextHex), 'hex')),
    decipher.final(),
  ]);
  sharedSecret.fill(0);
  aesKey.fill(0);
  return JSON.parse(plain.toString('utf8'));
}

// ---------------------------------------------------------------------------------------------------
// RFC-4180 CSV parser for 60-Second External Storefront Importer
// ---------------------------------------------------------------------------------------------------
export function parseExternalStorefrontCsv(csvText) {
  const src = String(csvText || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
  if (!src) return [];
  const rows = [];
  let cur = '';
  let row = [];
  let inQuotes = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (inQuotes) {
      if (ch === '"' && src[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') { inQuotes = false; }
      else { cur += ch; }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cur.trim());
      cur = '';
    } else if (ch === '\n') {
      row.push(cur.trim());
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
      cur = '';
    } else {
      cur += ch;
    }
  }
  row.push(cur.trim());
  if (row.some((c) => c.length > 0)) rows.push(row);
  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.toLowerCase().replace(/[^a-z0-9_]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, ''));
  return rows.slice(1).map((cols) => {
    const obj = {};
    headers.forEach((h, idx) => { obj[h] = cols[idx] ?? ''; });
    return obj;
  });
}

function enforceSqlite0600(dbFilePath) {
  for (const suffix of ['', '-wal', '-shm']) {
    const fp = `${dbFilePath}${suffix}`;
    try { if (fs.existsSync(fp)) fs.chmodSync(fp, 0o600); } catch {}
  }
}

function buildSharePostcardUrl(floorNum, skuId, ref = 'CITIZEN') {
  return `https://provadiacoin.com/v77-hypercity/?dest=${encodeURIComponent(`MARKETPLACE_TOWER:F${floorNum}`)}&sku=${encodeURIComponent(skuId)}&ref=${encodeURIComponent(ref)}`;
}

// ---------------------------------------------------------------------------------------------------
// Pre-seeded 10-Floor Storefronts & Products (100% first-party PROVADIA citizen/atelier brands)
// ---------------------------------------------------------------------------------------------------
const SEED_STORES = [
  // F1 — Grand Global Atrium & Near-Me Local City Goods (LOCAL_PICKUP_QR_PIN, $0 shipping)
  {
    storeId: 'V81-F1-LOCAL-VARNA-01', floor: 1, bay: 0, aisleId: 'F1-ATRIUM-NE',
    title: 'Varna Gold Coast Olive-Wood & Ceramic Atelier',
    subtitle: 'Near-Me Local City Booth · $0 In-Person 2-Tap QR / 6-Digit PIN Pickup',
    region: 'Eastern Europe', country: 'BG', city: 'Varna', track: 1, mode: 'LOCAL_PICKUP_QR_PIN',
    clerkId: 'CLERK-F1-01', clerkName: 'Elena — Atrium Local Concierge', archetype: 'sovereign_artisan',
    zones: { DOMESTIC: 0, REGIONAL: 0, GLOBAL: 0, FREE_SHIPPING: 0 }, handlingDays: 0,
    items: [
      { skuId: 'V81-F1-SKU-001', title: 'Hand-Turned Black Sea Olive-Wood Espresso Tamper & Bowl Set', category: 'local_goods', assetType: 'physical_local_pickup', priceCents: 6800, qty: 14, desc: 'Locally crafted solid olive-wood espresso set inspected in person with 2-Tap QR/PIN escrow.' },
      { skuId: 'V81-F1-SKU-002', title: 'Kiln-Glazed Terracotta Amphora Carafe (1.8 L)', category: 'local_goods', assetType: 'physical_local_pickup', priceCents: 5400, qty: 9, desc: 'Wheel-thrown Varna coastal stoneware carafe with zero-shipping local pickup.' },
    ],
  },
  {
    storeId: 'V81-F1-LOCAL-LAKEFRONT-02', floor: 1, bay: 1, aisleId: 'F1-ATRIUM-NW',
    title: 'Lakefront Precision Commuter Cycles & Acoustic Lutherie',
    subtitle: 'Near-Me City Radius Counter · Physical Inspection PIN Handshake',
    region: 'North America', country: 'US', city: 'Chicago', track: 1, mode: 'LOCAL_PICKUP_QR_PIN',
    clerkId: 'CLERK-F1-02', clerkName: 'Marcus — Near-Me Goods Clerk', archetype: 'aurelian_wayfarer',
    zones: { DOMESTIC: 0, REGIONAL: 0, GLOBAL: 0, FREE_SHIPPING: 0 }, handlingDays: 0,
    items: [
      { skuId: 'V81-F1-SKU-003', title: 'Brazed Chromoly Belt-Drive City Commuter Bicycle', category: 'local_goods', assetType: 'physical_local_pickup', priceCents: 74900, qty: 5, desc: '8.9 kg urban belt-drive bicycle ready for same-day local plaza test ride and 6-digit PIN release.' },
      { skuId: 'V81-F1-SKU-004', title: 'Solid Sitka Spruce Parlour Acoustic Guitar', category: 'local_goods', assetType: 'physical_local_pickup', priceCents: 59000, qty: 4, desc: 'Hand-voiced parlour acoustic with bone nut and hard case.' },
    ],
  },
  {
    storeId: 'V81-F1-LOCAL-ALPINE-03', floor: 1, bay: 2, aisleId: 'F1-ATRIUM-SE',
    title: 'Zurich Alpine Optics & Field Chronometer Bench',
    subtitle: 'Local Precision Instruments · 2-Tap QR Escrow',
    region: 'Western Europe', country: 'CH', city: 'Zurich', track: 1, mode: 'LOCAL_PICKUP_QR_PIN',
    clerkId: 'CLERK-F1-03', clerkName: 'Lukas — Precision Desk Clerk', archetype: 'obsidian_archivist',
    zones: { DOMESTIC: 0, REGIONAL: 0, GLOBAL: 0, FREE_SHIPPING: 0 }, handlingDays: 0,
    items: [
      { skuId: 'V81-F1-SKU-005', title: 'Aurelian Brass 10x42 Roof-Prism Field Binoculars', category: 'local_goods', assetType: 'physical_local_pickup', priceCents: 31500, qty: 11, desc: 'Multi-coated ED glass field optics with local counter inspection.' },
    ],
  },

  // F2 — Maglev Concourse & Global Electronics, Hardware, Robotics & Automotive Showrooms
  {
    storeId: 'V81-F2-ROBOTICS-01', floor: 2, bay: 0, aisleId: 'F2-MAGLEV-EAST',
    title: 'Aurelian Robotics, Actuator & Edge-Compute Foundry',
    subtitle: '420 km/h Maglev Concourse · Worldwide Carrier-Tracked Parcel Escrow',
    region: 'Asia', country: 'JP', city: 'Tokyo', track: 1, mode: 'CARRIER_DELIVERY_HOLD',
    clerkId: 'CLERK-F2-01', clerkName: 'Kenji — Robotics & Hardware Clerk', archetype: 'ivo_cyborg',
    zones: { DOMESTIC: 900, REGIONAL: 1900, GLOBAL: 3400, FREE_SHIPPING: 0 }, handlingDays: 2,
    items: [
      { skuId: 'V81-F2-SKU-001', title: '6-DOF Brushless Quasi-Direct-Drive Robotic Arm Kit', category: 'robotics_hardware', assetType: 'physical_shipped', priceCents: 129900, qty: 24, desc: 'Desktop 6-axis CAN-FD robotic manipulator with precision planetary actuators and open firmware.' },
      { skuId: 'V81-F2-SKU-002', title: 'Sovereign RISC-V 64-Core Fanless Workstation Node', category: 'electronics', assetType: 'physical_shipped', priceCents: 89500, qty: 32, desc: 'CNC aluminum fanless RISC-V developer workstation with dual NVMe bays.' },
    ],
  },
  {
    storeId: 'V81-F2-AUTO-EV-02', floor: 2, bay: 1, aisleId: 'F2-MAGLEV-WEST',
    title: 'Hyperion EV Telemetry, LiDAR & Sim-Cockpit Showroom',
    subtitle: 'Automotive Instrumentation & Spatial Sensors · Carrier Delivery-Hold',
    region: 'Western Europe', country: 'DE', city: 'Munich', track: 1, mode: 'CARRIER_DELIVERY_HOLD',
    clerkId: 'CLERK-F2-02', clerkName: 'Clara — Automotive Systems Clerk', archetype: 'astral_navigator',
    zones: { DOMESTIC: 1100, REGIONAL: 2200, GLOBAL: 3900, FREE_SHIPPING: 0 }, handlingDays: 3,
    items: [
      { skuId: 'V81-F2-SKU-003', title: 'Solid-State 360-Degree Automotive Navigation LiDAR Puck', category: 'automotive_hardware', assetType: 'physical_shipped', priceCents: 145000, qty: 18, desc: 'IP67 solid-state rangefinder sensor for autonomous rover and track telemetry.' },
      { skuId: 'V81-F2-SKU-004', title: 'Direct-Drive 18 Nm Carbon-Paddle Sim Racing Wheelbase', category: 'electronics', assetType: 'physical_shipped', priceCents: 64900, qty: 27, desc: 'Machined anodized chassis force-feedback wheelbase with magnetic hall paddles.' },
    ],
  },

  // F3 — Fashion, Luxury, Home Decor, Art & Handcrafted 3D Galleries (Window #3 7-Social share postcards)
  {
    storeId: 'V81-F3-ATELIER-01', floor: 3, bay: 0, aisleId: 'F3-GALLERY-NORTH',
    title: 'Maison Solnitsata Tailored Mulberry Silk & Cashmere Salon',
    subtitle: '3D Rotating Lookbook Pedestals + 7-Social Share Postcards',
    region: 'Western Europe', country: 'IT', city: 'Milan', track: 1, mode: 'CARRIER_DELIVERY_HOLD',
    clerkId: 'CLERK-F3-01', clerkName: 'Sofia — Couture & Textile Curator', archetype: 'sovereign_artisan',
    zones: { DOMESTIC: 800, REGIONAL: 1600, GLOBAL: 2800, FREE_SHIPPING: 0 }, handlingDays: 2,
    items: [
      { skuId: 'V81-F3-SKU-001', title: 'Double-Faced Obsidian Cashmere Trench Coat', category: 'fashion_luxury', assetType: 'physical_shipped', priceCents: 84000, qty: 16, desc: 'Unlined hand-finished cashmere overcoat with brushed brass horn buttons.', variants: ['S', 'M', 'L', 'XL'] },
      { skuId: 'V81-F3-SKU-002', title: '24k-Thread Geometric Woven Mulberry Silk Scarf', category: 'fashion_luxury', assetType: 'physical_shipped', priceCents: 19500, qty: 45, desc: 'Twill-woven heavy mulberry silk scarf inspired by Varna gold proportions.' },
    ],
  },
  {
    storeId: 'V81-F3-DECOR-02', floor: 3, bay: 1, aisleId: 'F3-GALLERY-SOUTH',
    title: 'Calacatta & Cut-Sapphire Sculptural Lighting Gallery',
    subtitle: 'Handcrafted Architectural Lamps & Art Objects',
    region: 'Eastern Europe', country: 'BG', city: 'Plovdiv', track: 1, mode: 'CARRIER_DELIVERY_HOLD',
    clerkId: 'CLERK-F3-02', clerkName: 'Damyan — Art & Lighting Curator', archetype: 'obsidian_archivist',
    zones: { DOMESTIC: 1200, REGIONAL: 2400, GLOBAL: 4200, FREE_SHIPPING: 0 }, handlingDays: 3,
    items: [
      { skuId: 'V81-F3-SKU-003', title: 'Alabaster & Brushed-Brass Orbital Table Luminaire', category: 'home_decor_art', assetType: 'physical_shipped', priceCents: 42000, qty: 20, desc: 'Carved translucent stone hemisphere resting on a solid machined brass gimbal ring.' },
    ],
  },

  // F4 — Connected External Storefront Flagship Mall (60-Second JSON/CSV 3D Storefront Mirror)
  {
    storeId: 'V81-F4-FLAGSHIP-TIMBER-01', floor: 4, bay: 0, aisleId: 'F4-MIRROR-A1',
    title: 'Nordic Joinery & Walnut Desk Flagship (Synced External Feed)',
    subtitle: 'Live 60-Second External JSON/CSV Feed Mirror with 3D Shelf Pedestals',
    region: 'Western Europe', country: 'SE', city: 'Stockholm', track: 1, mode: 'CARRIER_DELIVERY_HOLD',
    clerkId: 'CLERK-F4-01', clerkName: 'Astrid — Connected Flagship Clerk', archetype: 'aurelian_wayfarer',
    zones: { DOMESTIC: 1500, REGIONAL: 2900, GLOBAL: 5400, FREE_SHIPPING: 0 }, handlingDays: 4,
    sourceFeedKind: 'EXTERNAL_JSON_FEED',
    items: [
      { skuId: 'V81-F4-SKU-001', title: 'Solid American Walnut Acoustic Architect Standing Desk', category: 'connected_storefront', assetType: 'physical_shipped', priceCents: 118000, qty: 19, desc: 'Mortise-and-tenon solid walnut desktop with dual quiet linear columns.', variants: ['150x75cm', '180x80cm'] },
      { skuId: 'V81-F4-SKU-002', title: 'Bent-Oak Ergonomic Drafting Stool with Brass Footring', category: 'connected_storefront', assetType: 'physical_shipped', priceCents: 34500, qty: 38, desc: 'Steam-bent white oak studio stool synced from merchant inventory feed.' },
    ],
  },

  // F5 — Global B2B Wholesale, Manufacturing & Export Trade Floor (6 Continental Pavilions, 30%/70% Milestone Escrow)
  {
    storeId: 'V81-F5-B2B-ASIA-01', floor: 5, bay: 0, aisleId: 'F5-PAVILION-ASIA',
    title: 'Asia Export Pavilion — Precision CNC & Monocrystalline Solar Modules',
    subtitle: 'MOQ Tier Wholesale · 30% Bill-of-Lading / 70% Delivery Escrow',
    region: 'Asia', country: 'SG', city: 'Singapore', track: 1, mode: 'B2B_MILESTONE_30_70',
    clerkId: 'CLERK-F5-01', clerkName: 'Mei — Asia B2B Trade Officer', archetype: 'astral_navigator',
    zones: { DOMESTIC: 4500, REGIONAL: 12000, GLOBAL: 26000, FREE_SHIPPING: 0 }, handlingDays: 7,
    items: [
      { skuId: 'V81-F5-SKU-ASIA-01', title: 'Bifacial N-Type 580W Architectural Solar Glass Panel (Pallet Lot)', category: 'b2b_wholesale', assetType: 'physical_shipped', priceCents: 14500, moq: 20, moqTiers: [{ minQty: 20, unitCents: 14500 }, { minQty: 100, unitCents: 12900 }, { minQty: 500, unitCents: 11400 }], qty: 5000, desc: 'Export-grade double-glass 580W solar modules shipped direct from factory floor under 30/70 BOL escrow.' },
    ],
  },
  {
    storeId: 'V81-F5-B2B-EEU-02', floor: 5, bay: 1, aisleId: 'F5-PAVILION-EAST-EUROPE',
    title: 'Eastern Europe Export Pavilion — Industrial Busbars & Botanical Distillates',
    subtitle: 'Varna, Sofia & Bucharest Direct Factory Export · 30/70 Milestone Escrow',
    region: 'Eastern Europe', country: 'BG', city: 'Varna', track: 1, mode: 'B2B_MILESTONE_30_70',
    clerkId: 'CLERK-F5-02', clerkName: 'Nikolai — Eastern Europe Export Officer', archetype: 'sovereign_artisan',
    zones: { DOMESTIC: 3500, REGIONAL: 9500, GLOBAL: 21000, FREE_SHIPPING: 0 }, handlingDays: 5,
    items: [
      { skuId: 'V81-F5-SKU-EEU-01', title: 'Electrolytic Tin-Plated Copper Switchgear Busbar Lot (10 kg)', category: 'b2b_wholesale', assetType: 'physical_shipped', priceCents: 16800, moq: 15, moqTiers: [{ minQty: 15, unitCents: 16800 }, { minQty: 60, unitCents: 15200 }], qty: 2400, desc: '99.99% conductivity CNC-punched copper busbars for data center & marine switchboards.' },
    ],
  },
  {
    storeId: 'V81-F5-B2B-WEU-03', floor: 5, bay: 2, aisleId: 'F5-PAVILION-WEST-EUROPE',
    title: 'Western Europe Export Pavilion — Hybrid Ceramic Bearings & Travertine Slabs',
    subtitle: 'Stuttgart & Carrara Direct Mill Supply · 30/70 BOL Escrow',
    region: 'Western Europe', country: 'DE', city: 'Stuttgart', track: 1, mode: 'B2B_MILESTONE_30_70',
    clerkId: 'CLERK-F5-03', clerkName: 'Henrik — Western Europe Export Officer', archetype: 'obsidian_archivist',
    zones: { DOMESTIC: 4000, REGIONAL: 10500, GLOBAL: 24000, FREE_SHIPPING: 0 }, handlingDays: 6,
    items: [
      { skuId: 'V81-F5-SKU-WEU-01', title: 'Silicon-Nitride ABEC-9 High-Speed Spindle Bearing Carton', category: 'b2b_wholesale', assetType: 'physical_shipped', priceCents: 21000, moq: 10, moqTiers: [{ minQty: 10, unitCents: 21000 }, { minQty: 50, unitCents: 18400 }], qty: 1800, desc: 'Precision hybrid ceramic bearings for CNC spindles and turbine assemblies.' },
    ],
  },
  {
    storeId: 'V81-F5-B2B-AMER-04', floor: 5, bay: 3, aisleId: 'F5-PAVILION-AMERICAS',
    title: 'Americas Export Pavilion — Titanium Aerospace Fasteners & LoRa Ag-Sensors',
    subtitle: 'North & South America Direct Foundry Export · 30/70 Milestone Escrow',
    region: 'Americas', country: 'US', city: 'Detroit', track: 1, mode: 'B2B_MILESTONE_30_70',
    clerkId: 'CLERK-F5-04', clerkName: 'Valeria — Americas Export Officer', archetype: 'aurelian_wayfarer',
    zones: { DOMESTIC: 3800, REGIONAL: 11000, GLOBAL: 23500, FREE_SHIPPING: 0 }, handlingDays: 5,
    items: [
      { skuId: 'V81-F5-SKU-AMER-01', title: 'Grade-5 Ti-6Al-4V Structural Hex-Flange Fastener Case (500 pcs)', category: 'b2b_wholesale', assetType: 'physical_shipped', priceCents: 28500, moq: 10, moqTiers: [{ minQty: 10, unitCents: 28500 }, { minQty: 40, unitCents: 25500 }], qty: 1500, desc: 'Lot-traceable titanium structural fasteners for marine and airframe fabrication.' },
    ],
  },
  {
    storeId: 'V81-F5-B2B-AFR-05', floor: 5, bay: 4, aisleId: 'F5-PAVILION-AFRICA',
    title: 'Africa Export Pavilion — Single-Origin Cacao, Shea & Solar Micro-Inverters',
    subtitle: 'Casablanca, Accra & Nairobi Direct Cooperative Export · 30/70 Escrow',
    region: 'Africa', country: 'MA', city: 'Casablanca', track: 1, mode: 'B2B_MILESTONE_30_70',
    clerkId: 'CLERK-F5-05', clerkName: 'Amara — Africa Export Officer', archetype: 'sovereign_artisan',
    zones: { DOMESTIC: 3200, REGIONAL: 9800, GLOBAL: 21500, FREE_SHIPPING: 0 }, handlingDays: 6,
    items: [
      { skuId: 'V81-F5-SKU-AFR-01', title: ' Sun-Dried Criollo Heritage Cacao Bean Burlap Sack (25 kg)', category: 'b2b_wholesale', assetType: 'physical_shipped', priceCents: 18900, moq: 12, moqTiers: [{ minQty: 12, unitCents: 18900 }, { minQty: 50, unitCents: 16900 }], qty: 2200, desc: 'Direct-cooperative fermented fine-aroma cacao beans with phytosanitary export certificate.' },
    ],
  },
  {
    storeId: 'V81-F5-B2B-OCE-06', floor: 5, bay: 5, aisleId: 'F5-PAVILION-OCEANIA',
    title: 'Oceania Export Pavilion — Marine Carbon Spars & Ultrafine Merino Bale',
    subtitle: 'Auckland & Melbourne Direct Maritime Export · 30/70 BOL Escrow',
    region: 'Oceania', country: 'NZ', city: 'Auckland', track: 1, mode: 'B2B_MILESTONE_30_70',
    clerkId: 'CLERK-F5-06', clerkName: 'Tane — Oceania Export Officer', archetype: 'astral_navigator',
    zones: { DOMESTIC: 4200, REGIONAL: 11800, GLOBAL: 25500, FREE_SHIPPING: 0 }, handlingDays: 7,
    items: [
      { skuId: 'V81-F5-SKU-OCE-01', title: 'Pre-Preg Carbon-Fiber Marine Hydrofoil Strut Blank', category: 'b2b_wholesale', assetType: 'physical_shipped', priceCents: 46000, moq: 6, moqTiers: [{ minQty: 6, unitCents: 46000 }, { minQty: 24, unitCents: 41000 }], qty: 600, desc: 'Autoclave-cured high-modulus carbon strut blank for offshore foiling vessels.' },
    ],
  },

  // F6 — Digital Software, AI Agents, #333 EVOLUTION & .edu Student Builder Forge (85%/15% .edu split)
  {
    storeId: 'V81-F6-EDU-FORGE-01', floor: 6, bay: 0, aisleId: 'F6-EDU-FORGE-NORTH',
    title: 'Verified .edu Student Builder Forge — Naval, Structural & Robotics .glb Vault',
    subtitle: '85% Student Creator / 15% Treasury Split · Layer A-D WASM Sandboxed',
    region: 'Global .edu', country: 'US', city: 'Cambridge', eduVerified: 1, track: 1, mode: 'INSTANT_DIGITAL_EDU',
    clerkId: 'CLERK-F6-01', clerkName: 'Nora — .edu Student Forge Clerk', archetype: 'astral_navigator',
    zones: { DOMESTIC: 0, REGIONAL: 0, GLOBAL: 0, FREE_SHIPPING: 0 }, handlingDays: 0,
    items: [
      { skuId: 'V81-F6-SKU-EDU-001', title: 'Parametric Trimaran Research Hull .glb + Hydrostatic WASM Solver Pack', category: 'student_forge', assetType: 'edu_forge_addon', eduVerified: 1, priceCents: 4900, qty: 9999, desc: 'Verified .edu naval architecture thesis bundle (?present=EDU-TRIMARAN-81) with 85/15 creator split.' },
      { skuId: 'V81-F6-SKU-EDU-002', title: 'Seismic Base-Isolation Supertall Finite-Element WASM Module', category: 'student_forge', assetType: 'edu_forge_addon', eduVerified: 1, priceCents: 3900, qty: 9999, desc: 'Zero-trust WASM structural damping visualizer built in the .edu Student Forge.' },
    ],
  },
  {
    storeId: 'V81-F6-EVOLUTION-333-02', floor: 6, bay: 1, aisleId: 'F6-EVOLUTION-SOUTH',
    title: 'Software #333 EVOLUTION & Autonomous Local Agent Pack Foundry',
    subtitle: '5-Stage App & 3D World Scaffolds · Instant Zero-Trust Digital Delivery',
    region: 'Metropolis', country: 'US', city: 'Metropolis', eduVerified: 0, track: 1, mode: 'INSTANT_DIGITAL_EDU',
    clerkId: 'CLERK-F6-02', clerkName: 'Ivo — #333 EVOLUTION Clerk', archetype: 'ivo_cyborg',
    zones: { DOMESTIC: 0, REGIONAL: 0, GLOBAL: 0, FREE_SHIPPING: 0 }, handlingDays: 0,
    items: [
      { skuId: 'V81-F6-SKU-333-001', title: '#333 EVOLUTION Commercial Multi-World Scaffolding Pack', category: 'digital_software', assetType: 'digital_good', eduVerified: 0, priceCents: 14900, qty: 9999, desc: 'Commercial offline template & WASM agent harness for 5-stage app/world generation.' },
    ],
  },

  // F7 — Freelance, Engineering, Architecture & Creative Services Wing
  {
    storeId: 'V81-F7-ENG-OFFICE-01', floor: 7, bay: 0, aisleId: 'F7-SERVICES-EAST',
    title: 'Supertall Structural, Wind-Tunnel & 3D CAD Remodel Practice',
    subtitle: 'Walk-In 3D Consultation Office · 30% Kickoff / 70% Deliverable Escrow',
    region: 'Global Services', country: 'CH', city: 'Zurich', track: 1, mode: 'B2B_MILESTONE_30_70',
    clerkId: 'CLERK-F7-01', clerkName: ' Viktor — Principal Engineering Clerk', archetype: 'obsidian_archivist',
    zones: { DOMESTIC: 0, REGIONAL: 0, GLOBAL: 0, FREE_SHIPPING: 0 }, handlingDays: 5,
    items: [
      { skuId: 'V81-F7-SKU-001', title: 'Bespoke Walk-In Flagship Boutique & Penthouse 3D GLB Remodel Sprint', category: 'freelance_engineering', assetType: 'freelance_gig', priceCents: 45000, qty: 50, desc: 'Custom PBR interior & facade commission delivered as Khronos-clean .glb under milestone escrow.' },
      { skuId: 'V81-F7-SKU-002', title: 'Zero-Trust Smart-Contract & Webhook Invariant Security Audit', category: 'freelance_engineering', assetType: 'freelance_gig', priceCents: 79000, qty: 30, desc: 'Line-by-line formal state-machine audit with reproducible test harness.' },
    ],
  },

  // F8 — Global Maritime Tourism, Yacht Charters & 14-30 Day Cabin Cruises Concourse
  {
    storeId: 'V81-F8-MARITIME-CRUISE-01', floor: 8, bay: 0, aisleId: 'F8-MARINA-NORTH',
    title: 'Gold Coast, Aegean & Fjord 14-30 Day Sleeping-Cabin Cruise Concourse',
    subtitle: 'Live Vessel Departures · 80/20 Operator Split (85/15 .edu Expeditions)',
    region: 'Mediterranean & Pacific', country: 'BG', city: 'Varna Harbor', track: 1, mode: 'INSTANT_DIGITAL_EDU',
    clerkId: 'CLERK-F8-01', clerkName: 'Captain Adriana — Maritime Charter Desk', archetype: 'astral_navigator',
    zones: { DOMESTIC: 0, REGIONAL: 0, GLOBAL: 0, FREE_SHIPPING: 0 }, handlingDays: 0,
    items: [
      { skuId: 'V81-F8-SKU-001', title: '14-Day Varna Gold Coast & Aegean Islands Superyacht Cabin Charter', category: 'maritime_charter_ticket', assetType: 'digital_good', priceCents: 189000, qty: 24, desc: '14-day private stateroom boarding pass aboard 62m Varna Sovereign Superyacht (next departure live).', variants: ['Panoramic Stateroom', 'Owner Deck Suite'] },
      { skuId: 'V81-F8-SKU-002', title: '21-Day New Zealand Milford Fjord Multi-Cabin Cruise Liner Voyage', category: 'maritime_charter_ticket', assetType: 'digital_good', priceCents: 245000, qty: 60, desc: '21-day transoceanic fjord expedition sleeping cabin with observation lounge access.' },
      { skuId: 'V81-F8-SKU-003', title: '30-Day .edu Pelagic Trench -240m Research Submarine Berth', category: 'maritime_charter_ticket', assetType: 'edu_forge_addon', eduVerified: 1, priceCents: 159000, qty: 12, desc: 'Verified .edu marine biology & bathymetry expedition berth (85/15 research split).' },
    ],
  },

  // F9 — Sovereign WA26 Virtual Real Estate, Store Leases & Moderated Hologram Ad Exchange (STRICTLY TRACK 2 2-RAIL ONLY!)
  {
    storeId: 'V81-F9-SOVEREIGN-WA26-01', floor: 9, bay: 0, aisleId: 'F9-WA26-SOVEREIGN',
    title: 'PROVADIA Sovereign WA26 Real Estate, Tower Store Leases & Hologram Ad Exchange',
    subtitle: 'STRICTLY TRACK 2 · 2-RAIL ONLY (PROVADIA Coin & Chain 777111 · HTTP 403 on Fiat)',
    region: 'Metropolis Sovereign', country: 'PR', city: 'Metropolis', track: 2, mode: 'TRACK2_SOVEREIGN_ONCHAIN_DEED',
    clerkId: 'CLERK-F9-01', clerkName: 'Aurelia — WA26 & Lease Authority Officer', archetype: 'sovereign_artisan',
    zones: { DOMESTIC: 0, REGIONAL: 0, GLOBAL: 0, FREE_SHIPPING: 0 }, handlingDays: 0,
    items: [
      { skuId: 'STORE-LEASE-V81-1MO', title: 'Marketplace Supertall 3D Walk-In Boutique Lease — 1 Month ($19 PRV)', category: 'store_lease', assetType: 'store_space_lease', priceCents: 1900, qty: 200, desc: '30-day high-rise walk-in 3D boutique lease settled strictly in PROVADIA Coin or Chain 777111.' },
      { skuId: 'STORE-LEASE-V81-6MO', title: 'Marketplace Supertall 3D Walk-In Boutique Lease — 6 Months ($99 PRV)', category: 'store_lease', assetType: 'store_space_lease', priceCents: 9900, qty: 200, desc: '182-day high-rise walk-in 3D boutique lease settled strictly in PROVADIA Coin or Chain 777111.' },
      { skuId: 'STORE-LEASE-V81-1YR', title: 'Marketplace Supertall 3D Walk-In Boutique Lease — 1 Year ($179 PRV)', category: 'store_lease', assetType: 'store_space_lease', priceCents: 17900, qty: 200, desc: '365-day flagship high-rise walk-in 3D boutique lease settled strictly in PROVADIA Coin or Chain 777111.' },
      { skuId: 'WA26-V81-TOWER-SKYVILLA-09', title: 'WA26 Deed — Cut-Sapphire Sky-Villa Residence (Level 98)', category: 'wa26_real_estate', assetType: 'highrise_penthouse', priceCents: 199200, qty: 8, desc: 'Sovereign WA26 virtual penthouse deed with No-Loss resale floor; 2-rail crypto only.' },
      { skuId: 'HOLO-AD-V81-ATRIUM-PRIME', title: 'Pre-Moderated 10-Story Central Atrium Hologram Ad Slot (30 Days)', category: 'ad_frame', assetType: 'hologram_ad', priceCents: 4900, qty: 40, desc: 'Prime atrium hologram ad slot; moderated before payment intent, 2-rail crypto only.' },
    ],
  },

  // F10 — Crown Sky-Observatory, Global Shipping Radar & Rooftop eVTOL Sky-Pad
  {
    storeId: 'V81-F10-OBSERVATORY-01', floor: 10, bay: 0, aisleId: 'F10-CROWN-RADAR',
    title: 'Crown Sky-Observatory Cartography, Global Trade Atlas & eVTOL Flight Desk',
    subtitle: '360-Degree Cut-Sapphire Dome · Live Global Shipping Radar & +140m Sky-Pad',
    region: 'Crown Observatory', country: 'CH', city: 'Metropolis Crown', track: 1, mode: 'CARRIER_DELIVERY_HOLD',
    clerkId: 'CLERK-F10-01', clerkName: 'Orion — Observatory & Sky-Pad Steward', archetype: 'ivo_cyborg',
    zones: { DOMESTIC: 700, REGIONAL: 1500, GLOBAL: 2700, FREE_SHIPPING: 0 }, handlingDays: 2,
    items: [
      { skuId: 'V81-F10-SKU-001', title: 'Engraved Brass & Sapphire Celestial Trade-Route Armillary Globe', category: 'observatory_collectible', assetType: 'physical_shipped', priceCents: 38500, qty: 30, desc: 'Desk armillary sphere mapping the 7 continental Marketplace High-Rise trade corridors.' },
      { skuId: 'V81-F10-SKU-002', title: 'Global Zero-Warehouse Maritime & Air Corridor Cartography Folio', category: 'observatory_collectible', assetType: 'digital_good', priceCents: 2900, qty: 9999, desc: 'Interactive 3D trade-route dataset and observatory telemetry pack.' },
    ],
  },
];

export const MARITIME_LIVE_DEPARTURES_F8 = Object.freeze([
  { departureId: 'DEP-V81-VARNA-AEGEAN-14D', skuId: 'V81-F8-SKU-001', vesselName: 'M/Y Aurelia Varna Sovereign (62m)', vesselClass: 'PRIVATE_SUPERYACHT', originPort: 'Varna Gold Coast Marina', destinationPort: 'Santorini & Rhodes Loop', durationDays: 14, cabinsAvailable: 6, splitRatio: '80/20', status: 'BOARDING_OPEN' },
  { departureId: 'DEP-V81-MILFORD-FJORD-21D', skuId: 'V81-F8-SKU-002', vesselName: 'M/V Southern Cross Sapphire Liner', vesselClass: 'MULTI_CABIN_CRUISE_LINER', originPort: 'Auckland Viaduct Basin', destinationPort: 'Milford Sound & Fiordland', durationDays: 21, cabinsAvailable: 34, splitRatio: '80/20', status: 'SCHEDULED_LIVE' },
  { departureId: 'DEP-V81-ABYSS-EDU-30D', skuId: 'V81-F8-SKU-003', vesselName: 'S/V Solnitsata Abyssal -240m Explorer', vesselClass: 'TOURING_SUBMARINE_EDU', originPort: 'Metropolis Deep-Ocean Trench Dock', destinationPort: 'Hadal Hydrothermal Ridge', durationDays: 30, cabinsAvailable: 8, splitRatio: '85/15 (.EDU VERIFIED)', status: 'RESEARCH_BERTHS_OPEN' },
]);

// ---------------------------------------------------------------------------------------------------
// Main Engine Class
// ---------------------------------------------------------------------------------------------------
export class MarketplaceTowerAndShippingEngineV81 {
  constructor({
    dbPath = '/opt/provadia/data/v80_commerce/v81_marketplace_tower.sqlite',
    moderationGate,
    signer = null,
    usdPerPrv = () => FILE_195_REFERENCE_USD_PER_PRV,
  } = {}) {
    if (dbPath.startsWith('/root/provadia-forge')) {
      throw new Error('CONSTITUTIONAL_VIOLATION_SQLITE_MUST_LIVE_OUTSIDE_GIT_REPO');
    }
    this.dbPath = dbPath;
    this.moderationGate = moderationGate;
    this.signer = signer || (moderationGate && moderationGate.signer) || null;
    this.usdPerPrv = usdPerPrv;

    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    this.db = new DatabaseSync(dbPath);
    this.db.exec('PRAGMA journal_mode = WAL;');
    this.db.exec('PRAGMA synchronous = NORMAL;');
    this.db.exec('PRAGMA foreign_keys = ON;');
    this._initSchema();
    enforceSqlite0600(dbPath);
    this._prepareStatements();
    this._seedIfEmpty();
    enforceSqlite0600(dbPath);
  }

  _initSchema() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS v81_floors (
        floor_num INTEGER PRIMARY KEY,
        code TEXT NOT NULL,
        title TEXT NOT NULL,
        theme TEXT NOT NULL,
        track INTEGER NOT NULL,
        default_mode TEXT NOT NULL,
        elevation_m REAL NOT NULL,
        highlights_json TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS v81_storefronts (
        store_id TEXT PRIMARY KEY,
        floor_num INTEGER NOT NULL,
        aisle_id TEXT NOT NULL,
        bay_index INTEGER NOT NULL,
        title TEXT NOT NULL,
        subtitle TEXT NOT NULL,
        owner_passport_id TEXT NOT NULL,
        region_name TEXT NOT NULL,
        country_code TEXT NOT NULL,
        city_name TEXT NOT NULL,
        edu_verified INTEGER NOT NULL DEFAULT 0,
        track INTEGER NOT NULL,
        fulfillment_mode TEXT NOT NULL,
        clerk_id TEXT NOT NULL,
        clerk_name TEXT NOT NULL,
        clerk_archetype TEXT NOT NULL,
        seller_x25519_pub_spki_hex TEXT NOT NULL,
        shipping_zones_json TEXT NOT NULL,
        handling_days INTEGER NOT NULL DEFAULT 2,
        counter_pos_json TEXT NOT NULL,
        avatar_stand_json TEXT NOT NULL,
        source_feed_kind TEXT NOT NULL DEFAULT 'NATIVE_3D',
        moderation_receipt_id TEXT,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS v81_listings (
        sku_id TEXT PRIMARY KEY,
        store_id TEXT NOT NULL REFERENCES v81_storefronts(store_id),
        floor_num INTEGER NOT NULL,
        aisle_id TEXT NOT NULL,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        category TEXT NOT NULL,
        asset_type TEXT NOT NULL,
        track INTEGER NOT NULL,
        price_cents INTEGER NOT NULL,
        currency TEXT NOT NULL DEFAULT 'USD',
        inventory_qty INTEGER NOT NULL DEFAULT 100,
        moq_qty INTEGER NOT NULL DEFAULT 1,
        moq_tiers_json TEXT NOT NULL DEFAULT '[]',
        variants_json TEXT NOT NULL DEFAULT '[]',
        fulfillment_mode TEXT NOT NULL,
        shipping_zones_json TEXT NOT NULL,
        handling_days INTEGER NOT NULL DEFAULT 2,
        seller_country TEXT NOT NULL,
        edu_verified INTEGER NOT NULL DEFAULT 0,
        pedestal_index INTEGER NOT NULL DEFAULT 0,
        pedestal_pos_json TEXT NOT NULL,
        share_postcard_url TEXT NOT NULL,
        moderation_status TEXT NOT NULL DEFAULT 'APPROVED',
        created_at TEXT NOT NULL
      );

      CREATE VIRTUAL TABLE IF NOT EXISTS v81_listings_fts USING fts5(
        sku_id UNINDEXED,
        store_id UNINDEXED,
        floor_num UNINDEXED,
        title,
        description,
        category,
        store_title,
        region_tags,
        tokenize='unicode61'
      );

      CREATE TABLE IF NOT EXISTS v81_orders_escrow (
        order_id TEXT PRIMARY KEY,
        sku_id TEXT NOT NULL,
        store_id TEXT NOT NULL,
        floor_num INTEGER NOT NULL,
        track INTEGER NOT NULL,
        rail TEXT NOT NULL,
        fulfillment_mode TEXT NOT NULL,
        buyer_passport_id TEXT NOT NULL,
        seller_passport_id TEXT NOT NULL,
        qty INTEGER NOT NULL,
        sample_order INTEGER NOT NULL DEFAULT 0,
        unit_price_cents INTEGER NOT NULL,
        merchandise_cents INTEGER NOT NULL,
        shipping_zone TEXT NOT NULL,
        shipping_cents INTEGER NOT NULL,
        gross_cents INTEGER NOT NULL,
        house_fee_cents INTEGER NOT NULL,
        processor_cents INTEGER NOT NULL,
        platform_net_cents INTEGER NOT NULL,
        seller_net_cents INTEGER NOT NULL,
        edu_verified INTEGER NOT NULL DEFAULT 0,
        revenue_split_label TEXT NOT NULL,
        buyer_country TEXT NOT NULL,
        seller_country TEXT NOT NULL,
        cross_border_dap_required INTEGER NOT NULL DEFAULT 0,
        dap_customs_notice TEXT,
        encrypted_shipping_envelope_json TEXT,
        pickup_pin_sha256 TEXT,
        pickup_qr_token_sha256 TEXT,
        carrier_code TEXT,
        label_adapter TEXT DEFAULT 'NONE',
        tracking_number TEXT,
        carrier_status TEXT NOT NULL DEFAULT 'NONE',
        delivered_at TEXT,
        inspection_window_ends_at TEXT,
        b2b_bol_ref TEXT,
        b2b_released_30_cents INTEGER NOT NULL DEFAULT 0,
        b2b_released_70_cents INTEGER NOT NULL DEFAULT 0,
        released_to_seller_cents INTEGER NOT NULL DEFAULT 0,
        digital_download_token TEXT,
        digital_sandbox_manifest_json TEXT,
        escrow_state TEXT NOT NULL,
        stripe_connect_meta_json TEXT NOT NULL,
        audit_log_json TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    `);
  }

  _prepareStatements() {
    this.stmts = {
      upsertFloor: this.db.prepare(`
        INSERT INTO v81_floors (floor_num, code, title, theme, track, default_mode, elevation_m, highlights_json)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(floor_num) DO UPDATE SET
          title=excluded.title, theme=excluded.theme, track=excluded.track,
          default_mode=excluded.default_mode, elevation_m=excluded.elevation_m, highlights_json=excluded.highlights_json
      `),
      insertStore: this.db.prepare(`
        INSERT OR IGNORE INTO v81_storefronts (
          store_id, floor_num, aisle_id, bay_index, title, subtitle, owner_passport_id,
          region_name, country_code, city_name, edu_verified, track, fulfillment_mode,
          clerk_id, clerk_name, clerk_archetype, seller_x25519_pub_spki_hex,
          shipping_zones_json, handling_days, counter_pos_json, avatar_stand_json,
          source_feed_kind, moderation_receipt_id, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `),
      insertListing: this.db.prepare(`
        INSERT OR IGNORE INTO v81_listings (
          sku_id, store_id, floor_num, aisle_id, title, description, category, asset_type,
          track, price_cents, currency, inventory_qty, moq_qty, moq_tiers_json, variants_json,
          fulfillment_mode, shipping_zones_json, handling_days, seller_country, edu_verified,
          pedestal_index, pedestal_pos_json, share_postcard_url, moderation_status, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `),
      insertFts: this.db.prepare(`
        INSERT INTO v81_listings_fts (sku_id, store_id, floor_num, title, description, category, store_title, region_tags)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `),
      ftsSearchAll: this.db.prepare(`
        SELECT l.sku_id, l.store_id, l.floor_num, l.aisle_id, l.title, l.description, l.category, l.asset_type,
               l.track, l.price_cents, l.inventory_qty, l.moq_qty, l.fulfillment_mode, l.seller_country,
               l.edu_verified, l.pedestal_pos_json, l.share_postcard_url,
               s.title AS store_title, s.clerk_id, s.clerk_name, s.counter_pos_json, s.avatar_stand_json,
               s.region_name, s.city_name
        FROM v81_listings_fts f
        JOIN v81_listings l ON l.sku_id = f.sku_id
        JOIN v81_storefronts s ON s.store_id = l.store_id
        WHERE v81_listings_fts MATCH ?
        ORDER BY bm25(v81_listings_fts)
        LIMIT ?
      `),
      ftsSearchFloor: this.db.prepare(`
        SELECT l.sku_id, l.store_id, l.floor_num, l.aisle_id, l.title, l.description, l.category, l.asset_type,
               l.track, l.price_cents, l.inventory_qty, l.moq_qty, l.fulfillment_mode, l.seller_country,
               l.edu_verified, l.pedestal_pos_json, l.share_postcard_url,
               s.title AS store_title, s.clerk_id, s.clerk_name, s.counter_pos_json, s.avatar_stand_json,
               s.region_name, s.city_name
        FROM v81_listings_fts f
        JOIN v81_listings l ON l.sku_id = f.sku_id
        JOIN v81_storefronts s ON s.store_id = l.store_id
        WHERE v81_listings_fts MATCH ? AND l.floor_num = ?
        ORDER BY bm25(v81_listings_fts)
        LIMIT ?
      `),
      browseAll: this.db.prepare(`
        SELECT l.sku_id, l.store_id, l.floor_num, l.aisle_id, l.title, l.description, l.category, l.asset_type,
               l.track, l.price_cents, l.inventory_qty, l.moq_qty, l.fulfillment_mode, l.seller_country,
               l.edu_verified, l.pedestal_pos_json, l.share_postcard_url,
               s.title AS store_title, s.clerk_id, s.clerk_name, s.counter_pos_json, s.avatar_stand_json,
               s.region_name, s.city_name
        FROM v81_listings l
        JOIN v81_storefronts s ON s.store_id = l.store_id
        ORDER BY l.floor_num ASC, l.sku_id ASC
        LIMIT ?
      `),
      browseFloor: this.db.prepare(`
        SELECT l.sku_id, l.store_id, l.floor_num, l.aisle_id, l.title, l.description, l.category, l.asset_type,
               l.track, l.price_cents, l.inventory_qty, l.moq_qty, l.fulfillment_mode, l.seller_country,
               l.edu_verified, l.pedestal_pos_json, l.share_postcard_url,
               s.title AS store_title, s.clerk_id, s.clerk_name, s.counter_pos_json, s.avatar_stand_json,
               s.region_name, s.city_name
        FROM v81_listings l
        JOIN v81_storefronts s ON s.store_id = l.store_id
        WHERE l.floor_num = ?
        ORDER BY l.sku_id ASC
        LIMIT ?
      `),
      getStore: this.db.prepare('SELECT * FROM v81_storefronts WHERE store_id = ?'),
      getStoreByClerk: this.db.prepare('SELECT * FROM v81_storefronts WHERE clerk_id = ?'),
      getListingsForStore: this.db.prepare('SELECT * FROM v81_listings WHERE store_id = ? ORDER BY pedestal_index ASC'),
      getListing: this.db.prepare('SELECT * FROM v81_listings WHERE sku_id = ?'),
      getOrder: this.db.prepare('SELECT * FROM v81_orders_escrow WHERE order_id = ?'),
    };
  }

  _seedIfEmpty() {
    const now = new Date().toISOString();
    for (const fl of FLOOR_DIRECTORY_10) {
      this.stmts.upsertFloor.run(
        fl.floor, fl.code, fl.title, fl.theme, fl.track, fl.defaultMode, fl.elevationM, JSON.stringify(fl.architecturalHighlights)
      );
    }
    const existingCount = this.db.prepare('SELECT COUNT(*) AS n FROM v81_storefronts').get().n;
    if (existingCount > 0) return;

    const baysPerFloor = new Map();
    for (const s of SEED_STORES) baysPerFloor.set(s.floor, (baysPerFloor.get(s.floor) || 0) + 1);

    for (const s of SEED_STORES) {
      // Generate public key ONLY and immediately discard private half so 0 private keys ever touch DB!
      const { publicKeySpkiHex } = generateSellerX25519KeyPairHex();
      const baySlots = Math.max(6, baysPerFloor.get(s.floor) || 6);
      const pos0 = computeBay3dPositions(s.floor, s.bay, baySlots, 0);
      this.stmts.insertStore.run(
        s.storeId,
        s.floor,
        s.aisleId,
        s.bay,
        s.title,
        s.subtitle,
        `MERCHANT-${s.storeId}`,
        s.region,
        s.country,
        s.city,
        s.eduVerified ? 1 : 0,
        s.track,
        s.mode,
        s.clerkId,
        s.clerkName,
        s.archetype,
        publicKeySpkiHex,
        JSON.stringify(s.zones),
        s.handlingDays,
        JSON.stringify(pos0.counterPosition),
        JSON.stringify(pos0.avatarStandPosition),
        s.sourceFeedKind || 'NATIVE_3D',
        null,
        now
      );

      s.items.forEach((it, pIdx) => {
        const pPos = computeBay3dPositions(s.floor, s.bay, baySlots, pIdx);
        const postcard = buildSharePostcardUrl(s.floor, it.skuId, 'CITIZEN');
        this.stmts.insertListing.run(
          it.skuId,
          s.storeId,
          s.floor,
          s.aisleId,
          it.title,
          it.desc,
          it.category,
          it.assetType,
          s.track,
          it.priceCents,
          'USD',
          it.qty ?? 50,
          it.moq ?? 1,
          JSON.stringify(it.moqTiers || []),
          JSON.stringify(it.variants || []),
          s.mode,
          JSON.stringify(s.zones),
          s.handlingDays,
          s.country,
          it.eduVerified || s.eduVerified ? 1 : 0,
          pIdx,
          JSON.stringify(pPos.pedestalPosition),
          postcard,
          'APPROVED',
          now
        );
        this.stmts.insertFts.run(
          it.skuId,
          s.storeId,
          String(s.floor),
          it.title,
          it.desc,
          it.category,
          s.title,
          `F${s.floor} floor${s.floor} ${s.region} ${s.city} ${s.country} ${s.mode}`
        );
      });
    }
  }

  // -------------------------------------------------------------------------------------------------
  // Health, 10-Floor Directory & Floor Inspection
  // -------------------------------------------------------------------------------------------------
  health() {
    const stores = this.db.prepare('SELECT COUNT(*) AS n FROM v81_storefronts').get().n;
    const listings = this.db.prepare('SELECT COUNT(*) AS n FROM v81_listings').get().n;
    const orders = this.db.prepare('SELECT COUNT(*) AS n FROM v81_orders_escrow').get().n;
    const g = MARKETPLACE_TOWER_GEOMETRY;
    const outsideSpawnBox =
      (g.x - g.plazaRadiusM > FROZEN_SPAWN_BOX.xMax || g.x + g.plazaRadiusM < FROZEN_SPAWN_BOX.xMin) &&
      (g.z - g.plazaRadiusM > FROZEN_SPAWN_BOX.zMax || g.z + g.plazaRadiusM < FROZEN_SPAWN_BOX.zMin);
    return {
      ok: true,
      version: V81_MARKETPLACE_TOWER_VERSION,
      sqliteWalOutsideGit: !this.dbPath.startsWith('/root/provadia-forge'),
      dbPath: this.dbPath,
      towerGeometry: g,
      outsideFrozenFrontBoulevardSpawnBox: outsideSpawnBox,
      frozenSpawnBox: FROZEN_SPAWN_BOX,
      floorsCount: 10,
      storefrontsCount: stores,
      listingsCount: listings,
      escrowOrdersCount: orders,
      regionalEarthHubTowers: REGIONAL_EARTH_HUB_TOWERS.length,
      supportedCarriers: SUPPORTED_CARRIERS,
      fulfillmentModes: FULFILLMENT_MODES,
      twoTrackSeparation: {
        floors1To8: 'TRACK_1_FOUR_RAIL_POSITIVE_MARGIN_192_192',
        floor9: 'TRACK_2_TWO_RAIL_PROVADIA_COIN_AND_CHAIN_777111_ONLY_HTTP_403_ON_FIAT',
        stripeConnectMode: 'UNARMED_REHEARSAL_ZERO_LIVE_SPEND_AWAITING_FOUNDER_KEYS',
      },
      fvr19: FVR19,
      treasury: TREASURY_LABEL,
      credit: 'A PROVADIA Production.',
    };
  }

  getDirectory() {
    const floorCounts = this.db.prepare(`
      SELECT s.floor_num,
             COUNT(DISTINCT s.store_id) AS storefronts,
             COUNT(l.sku_id) AS listings
      FROM v81_storefronts s
      LEFT JOIN v81_listings l ON l.store_id = s.store_id
      GROUP BY s.floor_num
    `).all();
    const byFloor = new Map(floorCounts.map((r) => [r.floor_num, r]));
    return {
      ok: true,
      version: V81_MARKETPLACE_TOWER_VERSION,
      towerGeometry: MARKETPLACE_TOWER_GEOMETRY,
      regionalEarthHubTowers: REGIONAL_EARTH_HUB_TOWERS,
      maritimeLiveDeparturesF8: MARITIME_LIVE_DEPARTURES_F8,
      floors: FLOOR_DIRECTORY_10.map((fl) => ({
        ...fl,
        storefrontsCount: byFloor.get(fl.floor)?.storefronts || 0,
        listingsCount: byFloor.get(fl.floor)?.listings || 0,
        allowedRails: fl.track === 2 ? [...TRACK2_RAILS] : [...TRACK1_RAILS],
      })),
    };
  }

  getFloorDetail(rawFloor) {
    const fNum = Number(String(rawFloor || '1').replace(/[^0-9]/g, ''));
    const meta = FLOOR_DIRECTORY_10.find((f) => f.floor === fNum);
    if (!meta) return { httpStatus: 404, body: { ok: false, errorCode: 'ERR_FLOOR_NOT_FOUND', floor: rawFloor } };
    const stores = this.db.prepare('SELECT * FROM v81_storefronts WHERE floor_num = ? ORDER BY bay_index ASC').all(fNum);
    const listings = this.db.prepare('SELECT * FROM v81_listings WHERE floor_num = ? ORDER BY store_id ASC, pedestal_index ASC').all(fNum);
    const byStore = new Map();
    for (const l of listings) {
      if (!byStore.has(l.store_id)) byStore.set(l.store_id, []);
      byStore.get(l.store_id).push(this._formatListingRow(l));
    }
    return {
      httpStatus: 200,
      body: {
        ok: true,
        floor: meta,
        allowedRails: meta.track === 2 ? [...TRACK2_RAILS] : [...TRACK1_RAILS],
        maritimeDepartures: fNum === 8 ? MARITIME_LIVE_DEPARTURES_F8 : undefined,
        storefronts: stores.map((s) => ({
          storeId: s.store_id,
          floor: s.floor_num,
          floorCode: `F${s.floor_num}`,
          aisleId: s.aisle_id,
          bayIndex: s.bay_index,
          title: s.title,
          subtitle: s.subtitle,
          ownerPassportId: s.owner_passport_id,
          region: s.region_name,
          countryCode: s.country_code,
          cityName: s.city_name,
          eduVerified: Boolean(s.edu_verified),
          track: s.track,
          fulfillmentMode: s.fulfillment_mode,
          clerkId: s.clerk_id,
          clerkName: s.clerk_name,
          clerkArchetype: s.clerk_archetype,
          sellerPublicKeySpkiHex: s.seller_x25519_pub_spki_hex,
          shippingZones: JSON.parse(s.shipping_zones_json || '{}'),
          handlingDays: s.handling_days,
          counterPosition: JSON.parse(s.counter_pos_json),
          avatarStandPosition: JSON.parse(s.avatar_stand_json),
          sourceFeedKind: s.source_feed_kind,
          listings: byStore.get(s.store_id) || [],
        })),
      },
    };
  }

  _formatListingRow(l) {
    return {
      skuId: l.sku_id,
      storeId: l.store_id,
      floor: l.floor_num,
      floorCode: `F${l.floor_num}`,
      aisleId: l.aisle_id,
      title: l.title,
      description: l.description,
      category: l.category,
      assetType: l.asset_type,
      track: l.track,
      priceCents: l.price_cents,
      currency: l.currency,
      inventoryQty: l.inventory_qty,
      moqQty: l.moq_qty,
      moqTiers: JSON.parse(l.moq_tiers_json || '[]'),
      variants: JSON.parse(l.variants_json || '[]'),
      fulfillmentMode: l.fulfillment_mode,
      shippingZones: JSON.parse(l.shipping_zones_json || '{}'),
      handlingDays: l.handling_days,
      sellerCountry: l.seller_country,
      eduVerified: Boolean(l.edu_verified),
      pedestalIndex: l.pedestal_index,
      pedestalPosition: JSON.parse(l.pedestal_pos_json),
      sharePostcardUrl: l.share_postcard_url,
    };
  }

  // -------------------------------------------------------------------------------------------------
  // <25 ms FTS5 Instant 3D Aisle Teleport Search
  // -------------------------------------------------------------------------------------------------
  search({ q = '', floor = '', limit = 30 } = {}) {
    const t0 = performance.now();
    const cap = Math.max(1, Math.min(100, Number(limit) || 30));
    const floorNum = floor ? Number(String(floor).replace(/[^0-9]/g, '')) : 0;
    const validFloor = floorNum >= 1 && floorNum <= 10 ? floorNum : 0;
    const tokens = String(q || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 8);

    let rows;
    if (tokens.length === 0) {
      rows = validFloor ? this.stmts.browseFloor.all(validFloor, cap) : this.stmts.browseAll.all(cap);
    } else {
      const ftsExpr = tokens.map((tok) => `"${tok}"*`).join(' AND ');
      rows = validFloor
        ? this.stmts.ftsSearchFloor.all(ftsExpr, validFloor, cap)
        : this.stmts.ftsSearchAll.all(ftsExpr, cap);
      if (rows.length === 0 && tokens.length > 1) {
        const orExpr = tokens.map((tok) => `"${tok}"*`).join(' OR ');
        rows = validFloor
          ? this.stmts.ftsSearchFloor.all(orExpr, validFloor, cap)
          : this.stmts.ftsSearchAll.all(orExpr, cap);
      }
    }

    const hits = rows.map((r) => ({
      skuId: r.sku_id,
      title: r.title,
      description: r.description,
      category: r.category,
      assetType: r.asset_type,
      track: r.track,
      allowedRails: r.track === 2 ? [...TRACK2_RAILS] : [...TRACK1_RAILS],
      priceCents: r.price_cents,
      inventoryQty: r.inventory_qty,
      moqQty: r.moq_qty,
      fulfillmentMode: r.fulfillment_mode,
      sellerCountry: r.seller_country,
      eduVerified: Boolean(r.edu_verified),
      floor: r.floor_num,
      floorCode: `F${r.floor_num}`,
      aisleId: r.aisle_id,
      storeId: r.store_id,
      storeTitle: r.store_title,
      region: r.region_name,
      cityName: r.city_name,
      clerkId: r.clerk_id,
      clerkName: r.clerk_name,
      counterPosition: JSON.parse(r.counter_pos_json),
      avatarStandPosition: JSON.parse(r.avatar_stand_json),
      pedestalPosition: JSON.parse(r.pedestal_pos_json),
      sharePostcardUrl: r.share_postcard_url,
    }));

    const elapsedMs = Number((performance.now() - t0).toFixed(3));
    return {
      ok: true,
      query: q,
      floorFilter: validFloor || null,
      elapsedMs,
      under25msTarget: elapsedMs < 25,
      clientTeleportBudgetMs: 1,
      total: hits.length,
      hits,
    };
  }

  // -------------------------------------------------------------------------------------------------
  // 60-Second External Storefront JSON / CSV 3D Shelf Importer (Floor 4)
  // -------------------------------------------------------------------------------------------------
  async importExternalFeed({
    storeTitle = '',
    subtitle = '',
    ownerPassportId = 'CITIZEN-MERCHANT',
    sellerCountry = 'US',
    cityName = 'Metropolis',
    regionName = 'Connected External Mall',
    sellerPublicKeySpkiHex = '',
    shippingZones = null,
    handlingDays = 2,
    format = 'json',
    products = null,
    csvText = '',
  } = {}) {
    const t0 = performance.now();
    const cleanStoreTitle = String(storeTitle || 'Connected 3D Flagship Boutique').trim().slice(0, 120);
    const cleanSubtitle = String(subtitle || '60-Second External Feed 3D Walk-In Storefront').trim().slice(0, 160);
    const country = String(sellerCountry || 'US').trim().toUpperCase().slice(0, 2) || 'US';

    // 1. Parse either external products.json shape or CSV rows
    let rawItems = [];
    if (String(format).toLowerCase() === 'csv' || (csvText && !products)) {
      rawItems = parseExternalStorefrontCsv(csvText);
    } else if (Array.isArray(products)) {
      rawItems = products;
    } else if (products && Array.isArray(products.products)) {
      rawItems = products.products;
    }

    if (!rawItems.length) {
      return { httpStatus: 400, body: { ok: false, errorCode: 'ERR_EMPTY_EXTERNAL_FEED', message: 'Provide at least 1 product in products[] or csvText.' } };
    }
    if (rawItems.length > 64) rawItems = rawItems.slice(0, 64);

    const normalizedItems = rawItems.map((item, idx) => {
      const variantsArr = Array.isArray(item.variants)
        ? item.variants.map((v) => (typeof v === 'string' ? v : (v.title || v.sku || 'Standard')))
        : (item.variants ? String(item.variants).split('|').map((s) => s.trim()).filter(Boolean) : ['Standard']);
      const firstVar = Array.isArray(item.variants) && typeof item.variants[0] === 'object' ? item.variants[0] : null;
      const rawCents = item.priceCents ?? item.price_cents ?? firstVar?.price_cents;
      const rawUsd = item.price ?? item.variant_price ?? firstVar?.price;
      const priceCents = Math.max(
        100,
        Math.round(rawCents != null && rawCents !== '' ? Number(rawCents) : Number(rawUsd || 19.0) * 100)
      );
      const inv = Math.max(
        0,
        Math.round(Number(item.inventoryQty ?? item.inventory_qty ?? item.inventory ?? item.variant_inventory_qty ?? firstVar?.inventory_quantity ?? 25))
      );
      const hDays = Math.max(0, Math.min(30, Math.round(Number(item.handlingDays ?? item.handling_days ?? handlingDays ?? 2))));
      const itemZones = item.shippingZones || item.shipping_zones || shippingZones || {
        DOMESTIC: Number(item.domestic_shipping_cents || 790),
        REGIONAL: Number(item.regional_shipping_cents || 1590),
        GLOBAL: Number(item.global_shipping_cents || 2790),
        FREE_SHIPPING: 0,
      };
      return {
        title: String(item.title || item.name || `Imported Item ${idx + 1}`).trim().slice(0, 140),
        description: String(item.description || item.body_html || item.body || 'Connected external storefront product.').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 400),
        category: String(item.category || item.product_type || 'connected_storefront').toLowerCase().replace(/[^a-z0-9_]/g, '_').slice(0, 48) || 'connected_storefront',
        priceCents,
        inventoryQty: inv,
        handlingDays: hDays,
        variants: variantsArr.slice(0, 12),
        shippingZones: {
          DOMESTIC: Math.max(0, Math.round(Number(itemZones.DOMESTIC ?? 790))),
          REGIONAL: Math.max(0, Math.round(Number(itemZones.REGIONAL ?? 1590))),
          GLOBAL: Math.max(0, Math.round(Number(itemZones.GLOBAL ?? 2790))),
          FREE_SHIPPING: 0,
        },
      };
    });

    // 2. Mandatory Pre-Publication Safety Moderation Gate (blocks drugs, adult/NSFW, weapons, hate, phishing/drainers)
    if (!this.moderationGate) {
      return { httpStatus: 503, body: { ok: false, errorCode: 'ERR_MODERATION_GATE_UNAVAILABLE' } };
    }
    const storeMod = await this.moderationGate.evaluate({
      context: 'V81_F4_STOREFRONT_IMPORT',
      headline: cleanStoreTitle,
      description: cleanSubtitle,
      useLocalModel: false,
    });
    if (storeMod.verdict !== VERDICTS.APPROVED) {
      return {
        httpStatus: 422,
        body: {
          ok: false,
          errorCode: 'ERR_PROHIBITED_GOODS_BLOCKED_BY_MODERATION',
          stage: 'STOREFRONT_HEADER',
          verdict: storeMod.verdict,
          rejectRules: storeMod.rejectRules || [],
          moderationReceipt: storeMod,
        },
      };
    }

    const blockedItems = [];
    for (let i = 0; i < normalizedItems.length; i++) {
      const it = normalizedItems[i];
      const r = await this.moderationGate.evaluate({
        context: 'V81_F4_PRODUCT_SHELF_IMPORT',
        headline: it.title,
        description: it.description,
        text: `${it.category} ${it.variants.join(' ')}`,
        useLocalModel: false,
      });
      if (r.verdict !== VERDICTS.APPROVED) {
        blockedItems.push({ index: i, title: it.title, verdict: r.verdict, rejectRules: r.rejectRules || [], receiptId: r.receiptId });
      }
    }
    if (blockedItems.length > 0) {
      return {
        httpStatus: 422,
        body: {
          ok: false,
          errorCode: 'ERR_PROHIBITED_GOODS_BLOCKED_BY_MODERATION',
          stage: 'PRODUCT_LISTINGS',
          blockedCount: blockedItems.length,
          blockedItems,
          message: 'One or more imported products violated the PROVADIA zero-tolerance prohibited-goods safety gate (drugs, adult content, weapons, hate, or drainers). Zero shelves were published.',
        },
      };
    }

    // 3. Validate or mint seller X25519 public key (never storing any private key in DB)
    let pubSpkiHex = String(sellerPublicKeySpkiHex || '').trim();
    let generatedEphemeralPubOnly = false;
    if (pubSpkiHex) {
      try {
        const k = crypto.createPublicKey({ key: Buffer.from(pubSpkiHex, 'hex'), format: 'der', type: 'spki' });
        if (k.asymmetricKeyType !== 'x25519') throw new Error('NOT_X25519');
      } catch {
        return { httpStatus: 400, body: { ok: false, errorCode: 'ERR_INVALID_SELLER_X25519_PUBLIC_KEY' } };
      }
    } else {
      pubSpkiHex = generateSellerX25519KeyPairHex().publicKeySpkiHex;
      generatedEphemeralPubOnly = true;
    }

    // 4. Auto-mint live Floor 4 walk-in 3D storefront & 3D shelf pedestals
    const f4Count = this.db.prepare('SELECT COUNT(*) AS n FROM v81_storefronts WHERE floor_num = 4').get().n;
    const bayIndex = f4Count;
    const baySlots = Math.max(6, f4Count + 1);
    const shortHash = crypto.randomBytes(3).toString('hex').toUpperCase();
    const storeId = `V81-F4-EXT-${shortHash}`;
    const aisleId = `F4-MIRROR-B${bayIndex + 1}`;
    const clerkId = `CLERK-F4-EXT-${shortHash}`;
    const clerkName = `${cleanStoreTitle.split(/\s+/)[0].slice(0, 18)} — :4680 Flagship Clerk`;
    const basePos = computeBay3dPositions(4, bayIndex, baySlots, 0);
    const storeZones = normalizedItems[0].shippingZones;
    const storeHandling = normalizedItems[0].handlingDays;
    const now = new Date().toISOString();
    const feedKind = String(format).toLowerCase() === 'csv' || (csvText && !products) ? 'EXTERNAL_CSV_FEED' : 'EXTERNAL_JSON_FEED';

    const shelfPedestals = [];
    this.db.exec('BEGIN IMMEDIATE;');
    try {
      this.stmts.insertStore.run(
        storeId, 4, aisleId, bayIndex, cleanStoreTitle, cleanSubtitle,
        String(ownerPassportId || 'CITIZEN-MERCHANT').slice(0, 96),
        String(regionName).slice(0, 64), country, String(cityName).slice(0, 64),
        0, 1, 'CARRIER_DELIVERY_HOLD',
        clerkId, clerkName, 'sovereign_artisan',
        pubSpkiHex, JSON.stringify(storeZones), storeHandling,
        JSON.stringify(basePos.counterPosition), JSON.stringify(basePos.avatarStandPosition),
        feedKind, storeMod.receiptId || null, now
      );

      normalizedItems.forEach((it, idx) => {
        const skuId = `${storeId}-P${String(idx + 1).padStart(2, '0')}`;
        const pPos = computeBay3dPositions(4, bayIndex, baySlots, idx);
        const postcard = buildSharePostcardUrl(4, skuId, ownerPassportId || 'MERCHANT');
        this.stmts.insertListing.run(
          skuId, storeId, 4, aisleId, it.title, it.description, it.category, 'physical_shipped',
          1, it.priceCents, 'USD', it.inventoryQty, 1, '[]', JSON.stringify(it.variants),
          'CARRIER_DELIVERY_HOLD', JSON.stringify(it.shippingZones), it.handlingDays,
          country, 0, idx, JSON.stringify(pPos.pedestalPosition), postcard, 'APPROVED', now
        );
        this.stmts.insertFts.run(
          skuId, storeId, '4', it.title, it.description, it.category, cleanStoreTitle,
          `F4 floor4 connected external feed ${cityName} ${country} CARRIER_DELIVERY_HOLD`
        );
        shelfPedestals.push({
          skuId,
          pedestalIndex: idx,
          title: it.title,
          priceCents: it.priceCents,
          inventoryQty: it.inventoryQty,
          variants: it.variants,
          shippingZones: it.shippingZones,
          handlingDays: it.handlingDays,
          pedestalPosition: pPos.pedestalPosition,
          sharePostcardUrl: postcard,
        });
      });
      this.db.exec('COMMIT;');
    } catch (err) {
      try { this.db.exec('ROLLBACK;'); } catch {}
      throw err;
    }

    const elapsedMs = Number((performance.now() - t0).toFixed(2));
    return {
      httpStatus: 201,
      body: {
        ok: true,
        elapsedMs,
        under60Seconds: elapsedMs < 60000,
        floor: 4,
        floorCode: 'F4',
        sourceFeedKind: feedKind,
        moderationVerdict: 'APPROVED',
        moderationReceiptId: storeMod.receiptId || null,
        storefront: {
          storeId,
          floor: 4,
          aisleId,
          bayIndex,
          title: cleanStoreTitle,
          subtitle: cleanSubtitle,
          sellerCountry: country,
          clerkId,
          clerkName,
          sellerPublicKeyFingerprint: fingerprintPublicKeyHex(pubSpkiHex),
          rehearsalEphemeralKeyGenerated: generatedEphemeralPubOnly,
          counterPosition: basePos.counterPosition,
          avatarStandPosition: basePos.avatarStandPosition,
        },
        importedProductsCount: shelfPedestals.length,
        shelfPedestals,
      },
    };
  }

  // -------------------------------------------------------------------------------------------------
  // :4680 Storefront AI Clerk Counter
  // -------------------------------------------------------------------------------------------------
  async askClerk4680({ storeId = '', clerkId = '', question = '' } = {}) {
    const t0 = performance.now();
    const store = storeId
      ? this.stmts.getStore.get(String(storeId))
      : clerkId
        ? this.stmts.getStoreByClerk.get(String(clerkId))
        : this.stmts.getStore.get('V81-F2-ROBOTICS-01');
    if (!store) {
      return { httpStatus: 404, body: { ok: false, errorCode: 'ERR_STOREFRONT_NOT_FOUND', storeId, clerkId } };
    }
    const listings = this.stmts.getListingsForStore.all(store.store_id);
    const cleanQ = String(question || 'What items do you carry and how does shipping or escrow work?').trim().slice(0, 280);

    const deterministicSummary = () => {
      const itemsText = listings.slice(0, 4).map(
        (l) => `${l.title} ($${(l.price_cents / 100).toFixed(2)}, ${l.fulfillment_mode})`
      ).join('; ');
      const railText = store.track === 2
        ? 'Floor 9 settles strictly on Track 2 (PROVADIA Coin or Chain 777111 only; fiat cards are forbidden).'
        : `Floor ${store.floor_num} settles on Track 1 (4 rails) with ${store.fulfillment_mode} escrow.`;
      return `Welcome to ${store.title} (${store.aisle_id}): we carry ${itemsText}. ${railText}`;
    };

    try {
      const live = await queryStorefrontClerk4680({
        storefront: { title: `${store.title} (Floor F${store.floor_num})` },
        listings,
        citizenQuestion: cleanQ,
        maxTokens: 96,
      });
      const reply = live.reply && live.reply.length >= 8 ? live.reply : deterministicSummary();
      return {
        httpStatus: 200,
        body: {
          ok: true,
          source: live.reply && live.reply.length >= 8 ? 'CLERK_NANO_4680_LIVE' : 'DETERMINISTIC_CATALOG_FALLBACK',
          tier: live.tier,
          ttftMs: live.ttftMs,
          totalElapsedMs: live.totalElapsedMs,
          zeroExternalApis: true,
          storeId: store.store_id,
          floor: store.floor_num,
          clerkId: store.clerk_id,
          clerkName: store.clerk_name,
          track: store.track,
          reply,
          catalogGroundedItems: listings.map((l) => ({ skuId: l.sku_id, title: l.title, priceCents: l.price_cents, fulfillmentMode: l.fulfillment_mode })),
        },
      };
    } catch (err) {
      return {
        httpStatus: 200,
        body: {
          ok: true,
          source: 'DETERMINISTIC_CATALOG_FALLBACK',
          fallbackReason: String(err.message || err).slice(0, 120),
          totalElapsedMs: Number((performance.now() - t0).toFixed(2)),
          zeroExternalApis: true,
          storeId: store.store_id,
          floor: store.floor_num,
          clerkId: store.clerk_id,
          clerkName: store.clerk_name,
          track: store.track,
          reply: deterministicSummary(),
          catalogGroundedItems: listings.map((l) => ({ skuId: l.sku_id, title: l.title, priceCents: l.price_cents, fulfillmentMode: l.fulfillment_mode })),
        },
      };
    }
  }

  // -------------------------------------------------------------------------------------------------
  // 4 Automated Zero-Warehouse Fulfillment & Escrow Modes + Two-Track Law
  // -------------------------------------------------------------------------------------------------
  createOrder({
    skuId = '',
    rail = 'stripe',
    qty = 1,
    sampleOrder = false,
    shippingZone = 'DOMESTIC',
    buyerCountry = 'US',
    shippingAddress = null,
    encryptedShippingEnvelope = null,
    sellerTrustRank = 'BRONZE',
    buyerPassportId = 'CITIZEN-BUYER',
  } = {}) {
    const listing = this.stmts.getListing.get(String(skuId || '').trim());
    if (!listing) {
      return { httpStatus: 404, body: { ok: false, errorCode: 'ERR_SKU_NOT_FOUND', skuId } };
    }
    const store = this.stmts.getStore.get(listing.store_id);
    const normalizedRail = normalizeRail(rail);

    // 1. Strict Two-Track Classification & Floor-9 Fiat Rejection (HTTP 403 ERR_REGIME_B_FIAT_FORBIDDEN)
    const cls = classifyAsset({
      assetType: listing.asset_type,
      skuId: listing.sku_id,
      itemCategory: listing.category,
      regime: listing.track === 2 || listing.floor_num === 9 ? 'B' : 'A',
    });
    const effectiveTrack = (listing.floor_num === 9 || listing.track === 2 || cls.track === 2) ? 2 : 1;
    const law = assertRailPermitted({ track: effectiveTrack, regime: effectiveTrack === 2 ? 'B' : 'A' }, normalizedRail);
    if (!law.ok) {
      return {
        httpStatus: law.httpStatus,
        body: {
          ok: false,
          errorCode: law.errorCode,
          floor: listing.floor_num,
          skuId: listing.sku_id,
          track: effectiveTrack,
          rail: normalizedRail,
          allowedRails: law.allowedRails || [...TRACK2_RAILS],
          message: law.message || 'Floor 9 Track 2 assets settle strictly on PROVADIA Coin or Sovereign Chain 777111.',
        },
      };
    }

    const quantity = Math.max(1, Math.min(10000, Math.round(Number(qty) || 1)));
    const isSample = Boolean(sampleOrder);
    if (listing.fulfillment_mode === 'B2B_MILESTONE_30_70' && !isSample && quantity < listing.moq_qty) {
      return {
        httpStatus: 400,
        body: {
          ok: false,
          errorCode: 'ERR_BELOW_B2B_MOQ',
          moqQty: listing.moq_qty,
          requestedQty: quantity,
          hint: 'Increase qty to meet MOQ or pass sampleOrder: true for a verified sample order.',
        },
      };
    }

    // Server-authoritative unit price (never trusts client priceUsd/priceCents!)
    let unitPriceCents = listing.price_cents;
    const tiers = JSON.parse(listing.moq_tiers_json || '[]');
    if (tiers.length > 0 && !isSample) {
      for (const t of tiers) {
        if (quantity >= Number(t.minQty)) unitPriceCents = Number(t.unitCents);
      }
    }
    const merchandiseCents = unitPriceCents * quantity;

    // 2. Track 2 Sovereign On-Chain Quote / Rehearsal Intent (F9 WA26 real estate, $19/$99/$179 leases, hologram ads)
    if (effectiveTrack === 2) {
      const rate = Math.max(1e-9, Number(this.usdPerPrv() || FILE_195_REFERENCE_USD_PER_PRV));
      const prvAmount = Number(((merchandiseCents / 100) / rate).toFixed(2));
      const orderId = `V81-T2-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
      const now = new Date().toISOString();
      const connectMeta = {
        track: 2,
        fiatPermitted: false,
        checkoutGate: 'REHEARSAL_NON_CUSTODIAL_QUOTE',
        walletSigningAllowedForAi: false,
        liveSpendUsd: 0,
        prvEquivalentAmount: prvAmount,
        referenceUsdPerPrv: rate,
      };
      const audit = [{ at: now, event: 'TRACK2_2RAIL_QUOTE_CREATED', rail: normalizedRail, prvAmount }];
      this.db.prepare(`
        INSERT INTO v81_orders_escrow (
          order_id, sku_id, store_id, floor_num, track, rail, fulfillment_mode,
          buyer_passport_id, seller_passport_id, qty, sample_order, unit_price_cents, merchandise_cents,
          shipping_zone, shipping_cents, gross_cents, house_fee_cents, processor_cents, platform_net_cents, seller_net_cents,
          edu_verified, revenue_split_label, buyer_country, seller_country, cross_border_dap_required,
          escrow_state, stripe_connect_meta_json, audit_log_json, created_at, updated_at
        ) VALUES (?, ?, ?, ?, 2, ?, 'TRACK2_SOVEREIGN_ONCHAIN_DEED', ?, ?, ?, 0, ?, ?, 'ONCHAIN_NONE', 0, ?, ?, 0, ?, 0, 0, '100% SOVEREIGN TREASURY / CONTRACT', ?, ?, 0, 'AWAITING_CITIZEN_WALLET_ONCHAIN_TX', ?, ?, ?, ?)
      `).run(
        orderId, listing.sku_id, store.store_id, listing.floor_num, normalizedRail,
        String(buyerPassportId || 'CITIZEN-BUYER'), store.owner_passport_id, quantity,
        unitPriceCents, merchandiseCents, merchandiseCents, merchandiseCents, merchandiseCents,
        String(buyerCountry || 'PR').toUpperCase().slice(0, 2), store.country_code,
        JSON.stringify(connectMeta), JSON.stringify(audit), now, now
      );
      return {
        httpStatus: 201,
        body: {
          ok: true,
          orderId,
          track: 2,
          regime: 'B',
          floor: listing.floor_num,
          skuId: listing.sku_id,
          title: listing.title,
          rail: normalizedRail,
          allowedRails: [...TRACK2_RAILS],
          serverAuthoritativePriceCents: merchandiseCents,
          prvEquivalentAmount: prvAmount,
          referenceUsdPerPrv: rate,
          escrowState: 'AWAITING_CITIZEN_WALLET_ONCHAIN_TX',
          fvr19: FVR19,
          treasury: TREASURY_LABEL,
        },
      };
    }

    // 3. Track 1 (F1..F8 & F10) Fulfillment Mode, Zone Shipping, DAP Notice & Positive-Margin Fee Split
    const mode = listing.fulfillment_mode;
    const zones = JSON.parse(listing.shipping_zones_json || '{}');
    const bCountry = String(buyerCountry || 'US').trim().toUpperCase().slice(0, 2) || 'US';
    const sCountry = String(listing.seller_country || store.country_code || 'US').trim().toUpperCase().slice(0, 2);

    let zoneKey = String(shippingZone || 'DOMESTIC').toUpperCase();
    if (!SHIPPING_ZONES.includes(zoneKey)) zoneKey = bCountry === sCountry ? 'DOMESTIC' : 'GLOBAL';
    if (bCountry !== sCountry && zoneKey === 'DOMESTIC') zoneKey = 'GLOBAL';

    let shippingCents = 0;
    if (mode === 'LOCAL_PICKUP_QR_PIN' || mode === 'INSTANT_DIGITAL_EDU') {
      zoneKey = 'FREE_SHIPPING';
      shippingCents = 0;
    } else {
      shippingCents = Math.max(0, Math.round(Number(zones[zoneKey] ?? zones.GLOBAL ?? 1500)));
    }

    const grossCents = merchandiseCents + shippingCents;
    const isEdu = Boolean(listing.edu_verified || store.edu_verified);
    const feeKind = isEdu
      ? 'edu_forge'
      : (mode === 'INSTANT_DIGITAL_EDU' || listing.asset_type === 'digital_good' ? 'digital' : 'goods');

    const feeQuote = calculateTrack1FeeQuote({
      feeKind,
      assetType: isEdu ? 'edu_forge_addon' : listing.asset_type,
      rail: normalizedRail,
      grossCents,
      sellerTrustRank,
    });

    const isPhysicalCrossBorder =
      (mode === 'CARRIER_DELIVERY_HOLD' || mode === 'B2B_MILESTONE_30_70') && bCountry !== sCountry;
    const dapNotice = isPhysicalCrossBorder ? DAP_CUSTOMS_NOTICE : null;

    // Mode-specific cryptographic artifacts
    let encryptedEnvelope = null;
    let pickupPinPlainOnce = null;
    let pickupQrTokenOnce = null;
    let pickupPinSha256 = null;
    let pickupQrSha256 = null;
    let digitalToken = null;
    let digitalManifest = null;
    let escrowState = 'DELIVERY_HOLD_ESCROW';
    let carrierStatus = 'NONE';
    let releasedCents = 0;

    if (mode === 'LOCAL_PICKUP_QR_PIN') {
      pickupPinPlainOnce = String(crypto.randomInt(100000, 1000000));
      pickupQrTokenOnce = `PRV-PICKUP-${crypto.randomBytes(12).toString('hex').toUpperCase()}`;
      pickupPinSha256 = crypto.createHash('sha256').update(pickupPinPlainOnce).digest('hex');
      pickupQrSha256 = crypto.createHash('sha256').update(pickupQrTokenOnce).digest('hex');
      escrowState = 'HELD_AWAITING_LOCAL_PICKUP_HANDSHAKE';
    } else if (mode === 'CARRIER_DELIVERY_HOLD') {
      if (encryptedShippingEnvelope && encryptedShippingEnvelope.ciphertextHex && encryptedShippingEnvelope.ephemeralPubSpkiHex) {
        encryptedEnvelope = { ...encryptedShippingEnvelope, plaintextStoredInDb: false };
      } else if (shippingAddress) {
        encryptedEnvelope = encryptShippingAddressForSeller(shippingAddress, store.seller_x25519_pub_spki_hex);
      } else {
        return {
          httpStatus: 400,
          body: {
            ok: false,
            errorCode: 'ERR_SHIPPING_ADDRESS_REQUIRED',
            message: 'Mode 2 CARRIER_DELIVERY_HOLD requires shippingAddress (encrypted immediately to seller X25519 public key; 0 plaintext stored) or pre-encrypted encryptedShippingEnvelope.',
          },
        };
      }
      escrowState = 'DELIVERY_HOLD_ESCROW';
      carrierStatus = 'AWAITING_DISPATCH';
    } else if (mode === 'B2B_MILESTONE_30_70') {
      if (shippingAddress) {
        encryptedEnvelope = encryptShippingAddressForSeller(shippingAddress, store.seller_x25519_pub_spki_hex);
      }
      escrowState = 'HELD_B2B_MILESTONE_ESCROW';
      carrierStatus = 'AWAITING_BOL_DISPATCH';
    } else if (mode === 'INSTANT_DIGITAL_EDU') {
      digitalToken = `DL-V81-${crypto.randomBytes(16).toString('hex')}`;
      escrowState = 'DELIVERED_INSTANT_SANDBOXED_DIGITAL';
      releasedCents = feeQuote.sellerNetCents;
    }

    const orderId = `V81-ORD-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    if (mode === 'INSTANT_DIGITAL_EDU') {
      digitalManifest = {
        schema: 'provadia.v81.zero_trust_sandboxed_delivery.v1',
        orderId,
        skuId: listing.sku_id,
        sandboxLayer: 'LAYER_A_D_WASM_GLB_ISOLATED',
        evalPermitted: false,
        externalNetworkPermitted: false,
        eduVerified8515Split: isEdu,
        creatorSharePct: isEdu ? 85 : Number((100 - feeQuote.effectiveBps / 100).toFixed(2)),
        treasurySharePct: isEdu ? 15 : Number((feeQuote.effectiveBps / 100).toFixed(2)),
        downloadEndpoint: `/api/v81/marketplace/orders/${orderId}/download?token=${digitalToken}`,
      };
    }

    // Unarmed Stripe Connect destination/separate-charge & PayPal Multiparty compliance metadata ($0.00 live spend)
    const stripeConnectMeta = {
      checkoutGate: 'REHEARSAL',
      signAllowed: false,
      keysConfiguredByFounder: false,
      liveSpendUsd: 0.0,
      positiveMargin192Of192Verified: feeQuote.positiveMarginVerified,
      architecture: 'STRIPE_CONNECT_DESTINATION_SEPARATE_CHARGES_AND_PAYPAL_MULTIPARTY',
      stripeConnect: {
        armed: false,
        chargeModel: 'DESTINATION_SEPARATE_CHARGE_AND_TRANSFER',
        applicationFeeCents: feeQuote.houseFeeCents,
        processorEstimatedCents: feeQuote.processorCents,
        platformNetPositiveCents: feeQuote.platformNetCents,
        sellerTransferNetCents: feeQuote.sellerNetCents,
        connectedSellerAccountRef: `acct_rehearsal_${store.store_id.toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
        sellerKycTax1099AndChargebacksHandledByStripe: true,
        automaticTaxEnabled: true,
        fiatRefundReserveDays: feeQuote.fiatRefundReserveDays,
      },
      paypalMultiparty: {
        armed: false,
        partnerFeeCents: feeQuote.houseFeeCents,
        sellerPayeeRef: `paypal_rehearsal_${store.store_id.toLowerCase()}`,
      },
    };

    const splitLabel = isEdu
      ? '85% Verified .edu Creator / 15% PROVADIA Treasury'
      : feeQuote.split;
    const now = new Date().toISOString();
    const auditLog = [
      {
        at: now,
        event: 'ORDER_CREATED_IN_ESCROW',
        mode,
        rail: normalizedRail,
        escrowState,
        crossBorderDap: isPhysicalCrossBorder,
        zeroPlaintextAddressInDb: true,
      },
    ];

    this.db.prepare(`
      INSERT INTO v81_orders_escrow (
        order_id, sku_id, store_id, floor_num, track, rail, fulfillment_mode,
        buyer_passport_id, seller_passport_id, qty, sample_order, unit_price_cents, merchandise_cents,
        shipping_zone, shipping_cents, gross_cents, house_fee_cents, processor_cents, platform_net_cents, seller_net_cents,
        edu_verified, revenue_split_label, buyer_country, seller_country, cross_border_dap_required, dap_customs_notice,
        encrypted_shipping_envelope_json, pickup_pin_sha256, pickup_qr_token_sha256,
        carrier_status, released_to_seller_cents, digital_download_token, digital_sandbox_manifest_json,
        escrow_state, stripe_connect_meta_json, audit_log_json, created_at, updated_at
      ) VALUES (?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      orderId, listing.sku_id, store.store_id, listing.floor_num, normalizedRail, mode,
      String(buyerPassportId || 'CITIZEN-BUYER').slice(0, 96), store.owner_passport_id,
      quantity, isSample ? 1 : 0, unitPriceCents, merchandiseCents,
      zoneKey, shippingCents, grossCents,
      feeQuote.houseFeeCents, feeQuote.processorCents, feeQuote.platformNetCents, feeQuote.sellerNetCents,
      isEdu ? 1 : 0, splitLabel, bCountry, sCountry, isPhysicalCrossBorder ? 1 : 0, dapNotice,
      encryptedEnvelope ? JSON.stringify(encryptedEnvelope) : null,
      pickupPinSha256, pickupQrSha256,
      carrierStatus, releasedCents, digitalToken, digitalManifest ? JSON.stringify(digitalManifest) : null,
      escrowState, JSON.stringify(stripeConnectMeta), JSON.stringify(auditLog), now, now
    );

    return {
      httpStatus: 201,
      body: {
        ok: true,
        orderId,
        track: 1,
        regime: 'A',
        floor: listing.floor_num,
        storeId: store.store_id,
        skuId: listing.sku_id,
        title: listing.title,
        rail: normalizedRail,
        fulfillmentMode: mode,
        qty: quantity,
        sampleOrder: isSample,
        pricing: {
          unitPriceCents,
          merchandiseCents,
          shippingZone: zoneKey,
          shippingCents,
          handlingDays: listing.handling_days,
          grossCents,
          houseFeeCents: feeQuote.houseFeeCents,
          processorCents: feeQuote.processorCents,
          platformNetCents: feeQuote.platformNetCents,
          sellerNetCents: feeQuote.sellerNetCents,
          positiveMarginVerified: feeQuote.positiveMarginVerified,
          revenueSplitLabel: splitLabel,
          eduVerified: isEdu,
        },
        crossBorderSafeguard: {
          buyerCountry: bCountry,
          sellerCountry: sCountry,
          crossBorder: isPhysicalCrossBorder,
          incoterms: isPhysicalCrossBorder ? 'DAP_INCOTERMS_2020' : 'DOMESTIC',
          dapCustomsNotice: dapNotice,
        },
        escrowState,
        carrierStatus,
        releasedToSellerCents: releasedCents,
        encryptedShippingEnvelope: encryptedEnvelope || undefined,
        localPickupHandshakePassOnce: mode === 'LOCAL_PICKUP_QR_PIN'
          ? { pin6Digit: pickupPinPlainOnce, qrToken: pickupQrTokenOnce, shippingCents: 0, note: 'PIN & QR token are hashed with SHA-256 in SQLite; present at counter inspection to release escrow.' }
          : undefined,
        digitalDelivery: digitalManifest || undefined,
        stripeConnectCompliance: stripeConnectMeta,
      },
    };
  }

  getOrderStatus(orderId) {
    const row = this.stmts.getOrder.get(String(orderId || '').trim());
    if (!row) return { httpStatus: 404, body: { ok: false, errorCode: 'ERR_ORDER_NOT_FOUND', orderId } };
    return { httpStatus: 200, body: { ok: true, order: this._formatOrderRow(row) } };
  }

  _formatOrderRow(row) {
    return {
      orderId: row.order_id,
      skuId: row.sku_id,
      storeId: row.store_id,
      floor: row.floor_num,
      track: row.track,
      rail: row.rail,
      fulfillmentMode: row.fulfillment_mode,
      qty: row.qty,
      sampleOrder: Boolean(row.sample_order),
      unitPriceCents: row.unit_price_cents,
      merchandiseCents: row.merchandise_cents,
      shippingZone: row.shipping_zone,
      shippingCents: row.shipping_cents,
      grossCents: row.gross_cents,
      houseFeeCents: row.house_fee_cents,
      processorCents: row.processor_cents,
      platformNetCents: row.platform_net_cents,
      sellerNetCents: row.seller_net_cents,
      eduVerified: Boolean(row.edu_verified),
      revenueSplitLabel: row.revenue_split_label,
      buyerCountry: row.buyer_country,
      sellerCountry: row.seller_country,
      crossBorderDapRequired: Boolean(row.cross_border_dap_required),
      dapCustomsNotice: row.dap_customs_notice,
      encryptedShippingEnvelope: row.encrypted_shipping_envelope_json ? JSON.parse(row.encrypted_shipping_envelope_json) : null,
      carrierCode: row.carrier_code,
      labelAdapter: row.label_adapter,
      trackingNumber: row.tracking_number,
      carrierStatus: row.carrier_status,
      deliveredAt: row.delivered_at,
      inspectionWindowEndsAt: row.inspection_window_ends_at,
      b2bBolRef: row.b2b_bol_ref,
      b2bReleased30Cents: row.b2b_released_30_cents,
      b2bReleased70Cents: row.b2b_released_70_cents,
      releasedToSellerCents: row.released_to_seller_cents,
      digitalSandboxManifest: row.digital_sandbox_manifest_json ? JSON.parse(row.digital_sandbox_manifest_json) : null,
      escrowState: row.escrow_state,
      stripeConnectCompliance: JSON.parse(row.stripe_connect_meta_json || '{}'),
      auditLog: JSON.parse(row.audit_log_json || '[]'),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  // Mode 1: 2-Tap QR / 6-Digit PIN Local In-Person Pickup Handshake
  verifyLocalPickupHandshake({ orderId = '', pin = '', qrToken = '' } = {}) {
    const row = this.stmts.getOrder.get(String(orderId || '').trim());
    if (!row) return { httpStatus: 404, body: { ok: false, errorCode: 'ERR_ORDER_NOT_FOUND' } };
    if (row.fulfillment_mode !== 'LOCAL_PICKUP_QR_PIN') {
      return { httpStatus: 400, body: { ok: false, errorCode: 'ERR_NOT_LOCAL_PICKUP_ORDER' } };
    }
    if (row.escrow_state === 'RELEASED_LOCAL_PICKUP_VERIFIED') {
      return { httpStatus: 200, body: { ok: true, idempotent: true, order: this._formatOrderRow(row) } };
    }
    const pinHash = crypto.createHash('sha256').update(String(pin || '').trim()).digest('hex');
    const pinMatch =
      row.pickup_pin_sha256 &&
      pinHash.length === row.pickup_pin_sha256.length &&
      crypto.timingSafeEqual(Buffer.from(pinHash), Buffer.from(row.pickup_pin_sha256));

    let qrMatch = true;
    if (qrToken) {
      const qrHash = crypto.createHash('sha256').update(String(qrToken).trim()).digest('hex');
      qrMatch =
        Boolean(row.pickup_qr_token_sha256) &&
        qrHash.length === row.pickup_qr_token_sha256.length &&
        crypto.timingSafeEqual(Buffer.from(qrHash), Buffer.from(row.pickup_qr_token_sha256));
    }

    if (!pinMatch || !qrMatch) {
      return { httpStatus: 403, body: { ok: false, errorCode: 'ERR_INVALID_PICKUP_PIN_OR_QR' } };
    }

    const now = new Date().toISOString();
    const audit = [...JSON.parse(row.audit_log_json || '[]'), { at: now, event: 'LOCAL_PICKUP_2TAP_PIN_QR_VERIFIED_ESCROW_RELEASED', releasedCents: row.seller_net_cents }];
    this.db.prepare(`
      UPDATE v81_orders_escrow
      SET escrow_state = 'RELEASED_LOCAL_PICKUP_VERIFIED',
          delivered_at = ?,
          released_to_seller_cents = seller_net_cents,
          audit_log_json = ?,
          updated_at = ?
      WHERE order_id = ?
    `).run(now, JSON.stringify(audit), now, row.order_id);

    return { httpStatus: 200, body: { ok: true, order: this._formatOrderRow(this.stmts.getOrder.get(row.order_id)) } };
  }

  // Mode 2 Step A: Seller Submits Valid Carrier + Tracking Number (or $0/mo Webhook Label Adapter)
  submitCarrierTracking({ orderId = '', carrier = '', trackingNumber = '', labelAdapter = 'NONE' } = {}) {
    const row = this.stmts.getOrder.get(String(orderId || '').trim());
    if (!row) return { httpStatus: 404, body: { ok: false, errorCode: 'ERR_ORDER_NOT_FOUND' } };
    if (row.fulfillment_mode !== 'CARRIER_DELIVERY_HOLD') {
      return { httpStatus: 400, body: { ok: false, errorCode: 'ERR_NOT_CARRIER_DELIVERY_HOLD_ORDER' } };
    }
    const matchedCarrier = SUPPORTED_CARRIERS.find((c) => c.toLowerCase() === String(carrier || '').trim().toLowerCase());
    if (!matchedCarrier) {
      return { httpStatus: 400, body: { ok: false, errorCode: 'ERR_UNSUPPORTED_CARRIER', supportedCarriers: SUPPORTED_CARRIERS } };
    }
    const cleanTracking = String(trackingNumber || '').trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
    if (cleanTracking.length < 8 || cleanTracking.length > 48) {
      return { httpStatus: 400, body: { ok: false, errorCode: 'ERR_INVALID_TRACKING_NUMBER' } };
    }
    const adapter = WEBHOOK_LABEL_ADAPTERS.includes(String(labelAdapter || 'NONE').toUpperCase())
      ? String(labelAdapter || 'NONE').toUpperCase()
      : 'OPEN_CARRIER_WEBHOOK_0USD';

    const now = new Date().toISOString();
    const audit = [...JSON.parse(row.audit_log_json || '[]'), { at: now, event: 'SELLER_CARRIER_TRACKING_SUBMITTED', carrier: matchedCarrier, trackingNumber: cleanTracking, labelAdapter: adapter }];
    this.db.prepare(`
      UPDATE v81_orders_escrow
      SET carrier_code = ?,
          label_adapter = ?,
          tracking_number = ?,
          carrier_status = 'IN_TRANSIT',
          escrow_state = 'DELIVERY_HOLD_IN_TRANSIT',
          audit_log_json = ?,
          updated_at = ?
      WHERE order_id = ?
    `).run(matchedCarrier, adapter, cleanTracking, JSON.stringify(audit), now, row.order_id);

    return { httpStatus: 200, body: { ok: true, order: this._formatOrderRow(this.stmts.getOrder.get(row.order_id)) } };
  }

  // Mode 2 Step B: Carrier Webhook Updates Tracking Status -> DELIVERED (+ 72-Hour Buyer Inspection Window)
  updateCarrierTrackingStatus({ orderId = '', trackingNumber = '', status = 'IN_TRANSIT' } = {}) {
    const row = this.stmts.getOrder.get(String(orderId || '').trim());
    if (!row) return { httpStatus: 404, body: { ok: false, errorCode: 'ERR_ORDER_NOT_FOUND' } };
    if (!row.tracking_number) {
      return { httpStatus: 409, body: { ok: false, errorCode: 'ERR_NO_TRACKING_SUBMITTED_YET' } };
    }
    if (trackingNumber && String(trackingNumber).trim().toUpperCase() !== row.tracking_number) {
      return { httpStatus: 400, body: { ok: false, errorCode: 'ERR_TRACKING_NUMBER_MISMATCH' } };
    }
    const cleanStatus = String(status || '').trim().toUpperCase();
    if (!['IN_TRANSIT', 'OUT_FOR_DELIVERY', 'CUSTOMS_CLEARANCE_DAP', 'DELIVERED'].includes(cleanStatus)) {
      return { httpStatus: 400, body: { ok: false, errorCode: 'ERR_INVALID_CARRIER_STATUS' } };
    }

    const nowMs = Date.now();
    const now = new Date(nowMs).toISOString();
    const deliveredAt = cleanStatus === 'DELIVERED' ? now : row.delivered_at;
    const inspectionEnds = cleanStatus === 'DELIVERED' ? new Date(nowMs + 72 * 3600 * 1000).toISOString() : row.inspection_window_ends_at;
    const nextEscrowState = cleanStatus === 'DELIVERED' ? 'DELIVERED_72H_BUYER_INSPECTION_WINDOW' : 'DELIVERY_HOLD_IN_TRANSIT';

    const audit = [...JSON.parse(row.audit_log_json || '[]'), { at: now, event: `CARRIER_STATUS_${cleanStatus}`, inspectionWindowHours: cleanStatus === 'DELIVERED' ? 72 : null, inspectionWindowEndsAt: inspectionEnds }];
    this.db.prepare(`
      UPDATE v81_orders_escrow
      SET carrier_status = ?,
          delivered_at = ?,
          inspection_window_ends_at = ?,
          escrow_state = ?,
          audit_log_json = ?,
          updated_at = ?
      WHERE order_id = ?
    `).run(cleanStatus, deliveredAt, inspectionEnds, nextEscrowState, JSON.stringify(audit), now, row.order_id);

    return { httpStatus: 200, body: { ok: true, order: this._formatOrderRow(this.stmts.getOrder.get(row.order_id)) } };
  }

  // Mode 2 Step C: Buyer Clicks [CONFIRM RECEIVED] or 72-Hour Post-DELIVERED Window Elapses -> Release Escrow
  confirmParcelReceivedOrWindowElapsed({ orderId = '', trigger = 'BUYER_CONFIRM_RECEIVED', simulatedNowUtc = null } = {}) {
    const row = this.stmts.getOrder.get(String(orderId || '').trim());
    if (!row) return { httpStatus: 404, body: { ok: false, errorCode: 'ERR_ORDER_NOT_FOUND' } };
    if (row.fulfillment_mode !== 'CARRIER_DELIVERY_HOLD') {
      return { httpStatus: 400, body: { ok: false, errorCode: 'ERR_NOT_CARRIER_DELIVERY_HOLD_ORDER' } };
    }
    if (row.escrow_state === 'RELEASED_DELIVERY_CONFIRMED') {
      return { httpStatus: 200, body: { ok: true, idempotent: true, order: this._formatOrderRow(row) } };
    }
    if (row.carrier_status !== 'DELIVERED') {
      return {
        httpStatus: 409,
        body: {
          ok: false,
          errorCode: 'ERR_CARRIER_NOT_YET_DELIVERED',
          carrierStatus: row.carrier_status,
          message: 'Funds remain locked in DELIVERY_HOLD_ESCROW until carrier tracking reaches DELIVERED.',
        },
      };
    }

    const modeTrigger = String(trigger || 'BUYER_CONFIRM_RECEIVED').toUpperCase();
    if (modeTrigger === 'INSPECTION_72H_ELAPSED') {
      const checkTs = simulatedNowUtc ? Date.parse(simulatedNowUtc) : Date.now();
      const endTs = Date.parse(row.inspection_window_ends_at);
      if (!Number.isFinite(checkTs) || checkTs < endTs) {
        return {
          httpStatus: 409,
          body: {
            ok: false,
            errorCode: 'ERR_72H_INSPECTION_WINDOW_STILL_ACTIVE',
            inspectionWindowEndsAt: row.inspection_window_ends_at,
          },
        };
      }
    }

    const now = new Date().toISOString();
    const audit = [...JSON.parse(row.audit_log_json || '[]'), { at: now, event: 'DELIVERY_HOLD_ESCROW_RELEASED', trigger: modeTrigger, releasedCents: row.seller_net_cents }];
    this.db.prepare(`
      UPDATE v81_orders_escrow
      SET escrow_state = 'RELEASED_DELIVERY_CONFIRMED',
          released_to_seller_cents = seller_net_cents,
          audit_log_json = ?,
          updated_at = ?
      WHERE order_id = ?
    `).run(JSON.stringify(audit), now, row.order_id);

    return { httpStatus: 200, body: { ok: true, order: this._formatOrderRow(this.stmts.getOrder.get(row.order_id)) } };
  }

  // Mode 3 Step A: B2B Wholesale / Milestone 30% Verified Dispatch / Bill-of-Lading Release
  confirmB2bDispatch30({ orderId = '', billOfLadingRef = '', carrier = 'DHL', trackingNumber = '' } = {}) {
    const row = this.stmts.getOrder.get(String(orderId || '').trim());
    if (!row) return { httpStatus: 404, body: { ok: false, errorCode: 'ERR_ORDER_NOT_FOUND' } };
    if (row.fulfillment_mode !== 'B2B_MILESTONE_30_70') {
      return { httpStatus: 400, body: { ok: false, errorCode: 'ERR_NOT_B2B_MILESTONE_ORDER' } };
    }
    if (row.b2b_released_30_cents > 0) {
      return { httpStatus: 200, body: { ok: true, idempotent: true, order: this._formatOrderRow(row) } };
    }
    const bol = String(billOfLadingRef || '').trim();
    if (bol.length < 6) {
      return { httpStatus: 400, body: { ok: false, errorCode: 'ERR_BILL_OF_LADING_REQUIRED' } };
    }
    const tranche30 = Math.floor(row.seller_net_cents * 0.30);
    const matchedCarrier = SUPPORTED_CARRIERS.find((c) => c.toLowerCase() === String(carrier || 'DHL').toLowerCase()) || 'DHL';
    const now = new Date().toISOString();
    const audit = [...JSON.parse(row.audit_log_json || '[]'), { at: now, event: 'B2B_30PCT_DISPATCH_BOL_RELEASED', billOfLadingRef: bol, tranche30Cents: tranche30 }];
    this.db.prepare(`
      UPDATE v81_orders_escrow
      SET b2b_bol_ref = ?,
          carrier_code = ?,
          tracking_number = ?,
          carrier_status = 'IN_TRANSIT_BOL_VERIFIED',
          b2b_released_30_cents = ?,
          released_to_seller_cents = ?,
          escrow_state = 'B2B_30PCT_RELEASED_IN_TRANSIT',
          audit_log_json = ?,
          updated_at = ?
      WHERE order_id = ?
    `).run(bol, matchedCarrier, String(trackingNumber || bol).slice(0, 48), tranche30, tranche30, JSON.stringify(audit), now, row.order_id);

    return { httpStatus: 200, body: { ok: true, order: this._formatOrderRow(this.stmts.getOrder.get(row.order_id)) } };
  }

  // Mode 3 Step B: B2B Wholesale / Milestone 70% Delivery Confirmation Release
  confirmB2bDelivery70({ orderId = '' } = {}) {
    const row = this.stmts.getOrder.get(String(orderId || '').trim());
    if (!row) return { httpStatus: 404, body: { ok: false, errorCode: 'ERR_ORDER_NOT_FOUND' } };
    if (row.fulfillment_mode !== 'B2B_MILESTONE_30_70') {
      return { httpStatus: 400, body: { ok: false, errorCode: 'ERR_NOT_B2B_MILESTONE_ORDER' } };
    }
    if (row.b2b_released_30_cents <= 0) {
      return { httpStatus: 409, body: { ok: false, errorCode: 'ERR_B2B_DISPATCH_30PCT_MUST_PRECEDE_DELIVERY_70PCT' } };
    }
    if (row.escrow_state === 'RELEASED_B2B_100PCT_COMPLETE') {
      return { httpStatus: 200, body: { ok: true, idempotent: true, order: this._formatOrderRow(row) } };
    }
    const tranche70 = row.seller_net_cents - row.b2b_released_30_cents;
    const now = new Date().toISOString();
    const audit = [...JSON.parse(row.audit_log_json || '[]'), { at: now, event: 'B2B_70PCT_DELIVERY_RELEASED', tranche70Cents: tranche70, totalReleasedCents: row.seller_net_cents }];
    this.db.prepare(`
      UPDATE v81_orders_escrow
      SET carrier_status = 'DELIVERED',
          delivered_at = ?,
          b2b_released_70_cents = ?,
          released_to_seller_cents = seller_net_cents,
          escrow_state = 'RELEASED_B2B_100PCT_COMPLETE',
          audit_log_json = ?,
          updated_at = ?
      WHERE order_id = ?
    `).run(now, tranche70, JSON.stringify(audit), now, row.order_id);

    return { httpStatus: 200, body: { ok: true, order: this._formatOrderRow(this.stmts.getOrder.get(row.order_id)) } };
  }

  // Mode 4: Sandboxed Download Verification
  verifyDigitalDownload(orderId, token) {
    const row = this.stmts.getOrder.get(String(orderId || '').trim());
    if (!row) return { httpStatus: 404, body: { ok: false, errorCode: 'ERR_ORDER_NOT_FOUND' } };
    if (row.fulfillment_mode !== 'INSTANT_DIGITAL_EDU' || !row.digital_download_token) {
      return { httpStatus: 400, body: { ok: false, errorCode: 'ERR_NOT_DIGITAL_ORDER' } };
    }
    if (String(token || '') !== row.digital_download_token) {
      return { httpStatus: 403, body: { ok: false, errorCode: 'ERR_INVALID_DOWNLOAD_TOKEN' } };
    }
    return {
      httpStatus: 200,
      body: {
        ok: true,
        orderId: row.order_id,
        skuId: row.sku_id,
        eduVerified: Boolean(row.edu_verified),
        revenueSplitLabel: row.revenue_split_label,
        sandboxManifest: JSON.parse(row.digital_sandbox_manifest_json || '{}'),
      },
    };
  }

  // Floor 10 Global Shipping Radar Telemetry
  getGlobalShippingRadar() {
    const byMode = this.db.prepare(`
      SELECT fulfillment_mode, escrow_state, COUNT(*) AS count, COALESCE(SUM(gross_cents), 0) AS volume_cents
      FROM v81_orders_escrow
      GROUP BY fulfillment_mode, escrow_state
    `).all();
    return {
      ok: true,
      observatoryFloor: 10,
      evtolSkyPadElevationM: MARKETPLACE_TOWER_GEOMETRY.roofEvtolPadY,
      zeroWarehousesOwned: true,
      zeroDeliveryTrucksOwned: true,
      supportedCarriers: SUPPORTED_CARRIERS,
      regionalHubCorridors: REGIONAL_EARTH_HUB_TOWERS,
      feeMatrixSelfTest192: runTrack1FeeMatrixSelfTest(),
      liveEscrowBreakdown: byMode,
      leaseTiersFloor9PrvOnly: LEASE_PLANS,
    };
  }
}
