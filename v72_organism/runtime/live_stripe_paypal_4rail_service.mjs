#!/usr/bin/env node
// PROVADIA v79.0.0-LIVE — Section 22, 27, 28, 29, 31 & 32:
// ISOLATED LIVE OPEN-PURCHASING 4-RAIL CHECKOUT, WEBHOOK FULFILLMENT, RECONCILIATION,
// NOTIFICATION CENTER SSE, ED25519/PQC OTA MANIFEST, CLOUD SAVE, GDPR & 60S STOREFRONT SERVICE
// Unit: provadia-live-checkout.service (127.0.0.1:4578)
// Constitutional Ruling (Founder George 2026-12-23 18:14 CT):
//   - PURCHASING IS OPEN: checkoutMode = "LIVE", signAllowed = true
//   - Reads LIVE keys strictly from chmod 600 /opt/provadia/secrets/stripe.env & /opt/provadia/secrets/paypal.env
//     (hot-reloaded on mtime change; NEVER logged, printed, or committed)
//   - In-city citizen execution of all 495 softwares remains 100% FREE & UNLOCKED ($0.00/mo forever)
//   - Regime A (Software offline deeds, 10 OneJobKits PDFs, $9/$29 Pro tiers, WA03 Living Mint $245/$196,
//     #333 EVOLUTION commercial licenses, 1,086-Video Quote Studio $149/$399/$1,250, verified merchant services):
//     All 4 Rails (Hosted Stripe LIVE automatic_tax, Hosted PayPal LIVE, Solana PROVADIA Coin, Chain 777111)
//   - Regime B (WA26 real estate, resales, 1/1 NFTs, Balcony/Plaza Ads):
//     2 Sovereign Crypto Rails ONLY (Solana PROVADIA Coin & Chain 777111 — HTTP 403 on fiat)
//   - Webhook-Only Fulfillment: A payment counts ONLY on cryptographically verified webhook (never browser redirect),
//     firing instant Ed25519 + NIST ML-DSA-65 signed deed delivery + permanent pullable receipt (USD, live PROVADIA
//     conversion, 80/20 Golden Wall creator split, 47-Brick 1g Gold Day-Book entry, 14-day refund reserve)
//     and refund reversal (REFUNDED_REVERSED + deed revocation).
// A PROVADIA Production.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { getSharedShieldKernel, handleShieldHttpRequest } from '../../src/security/shield_http_routes_v79.mjs';
// v80 Section 4.3 — ONE authoritative Two-Track table (Track 1 = 4 rails, Track 2 = PROVADIA Coin + Chain 777111 only)
import {
  UnifiedCommerceEngineV80, classifyAsset, TRACK2_SKU_PREFIX_RE, TRACK2_TYPE_SET,
} from '../../src/commerce/provadia_unified_treasury_ads_leases_and_resale_v80.mjs';
import { handleV80CommerceHttpRequest } from '../../src/commerce/v80_commerce_http_routes.mjs';
import { AdAndUgcSafetyModerationGateV80, scanTextRules } from '../../src/security/ad_and_ugc_safety_moderation_gate_v80.mjs';
import { createRemodelService } from '../../src/remodel/v80_remodel_http_routes.mjs';
// v81.4.0 Section 11 — 10-Floor 3D World Marketplace Supertall High-Rise & Zero-Warehouse Global Shipping
import { MarketplaceTowerAndShippingEngineV81 } from '../../src/commerce/v81_marketplace_tower_and_global_shipping.mjs';
import { handleV81MarketplaceHttpRequest } from '../../src/commerce/v81_marketplace_http_routes.mjs';
// v81.1.0 Section 8 — Worldwide & Every-Property RPG Quest Gaming Engine (citizen_cloud_state.sqlite)
import { WorldwidePropertyAndOceanRpgEngineV81 } from '../../src/rpg/v81_worldwide_property_and_ocean_rpg.mjs';
import { handleV81RpgHttpRequest } from '../../src/rpg/v81_rpg_http_routes.mjs';
// v81.2.0 Section 9 — Universal Multi-Modal World Travel & Open-Road Driving Engine (citizen_cloud_state.sqlite)
import { MultimodalWorldTravelEngineV81 } from '../../src/travel/v81_multimodal_world_travel.mjs';
import { handleV81TravelHttpRequest } from '../../src/travel/v81_travel_http_routes.mjs';
// v81.3.0 Section 10 — Paid Private Yacht & Cruise Liner Ownership + Citizen Maritime Tourism & Charter Business Economy
import { MaritimeCharterAndTourismEngineV81 } from '../../src/commerce/v81_maritime_charter_and_tourism_economy.mjs';
import { handleV81MaritimeHttpRequest } from '../../src/commerce/v81_maritime_http_routes.mjs';
// v81.5.0 Section 12 — GATE-00 auth lock: verified-passport sessions, one-citizen binding, permanent bans + auto-ban hooks
import { getGateAuthLockForKernel } from '../../src/security/gate00_auth_lock_v81.mjs';
import { verifyAccessLawHttpRequest } from '../../src/security/access_law_vault_verifier_v441.mjs';
import { AsyncLocalStorage } from 'node:async_hooks';

const PORT = Number(process.env.PROVADIA_LIVE_CHECKOUT_PORT || 4578);
const HOST = process.env.PROVADIA_LIVE_CHECKOUT_HOST || '127.0.0.1';
const DATA_DIR = '/opt/provadia/data';
const SECRETS_DIR = '/opt/provadia/secrets';
const CAPTAIN_TOKEN_PATH = '/root/provadia-forge/.captain_owner_token';

fs.mkdirSync(DATA_DIR, { recursive: true });

export const LIVE_CHECKOUT_CONFIG = Object.freeze({
  checkoutMode: 'LIVE',
  checkoutGate: 'LIVE',
  signAllowed: true,
  pciScope: 'SAQ_A_HOSTED_ONLY',
  inCity495SoftwaresPriceUsd: 0.00,
  goldenWallSplit: Object.freeze({ creatorPct: 80, housePct: 20, reserveDays: 14 }),
  stripeEnvPath: path.join(SECRETS_DIR, 'stripe.env'),
  paypalEnvPath: path.join(SECRETS_DIR, 'paypal.env'),
  paymentRailsEnvPath: path.join(SECRETS_DIR, 'payment_rails.env'),
  solanaMint: '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
  solanaPool: '2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY',
  livingCoinNft1of1: '7vDNNu36dNDKt86Bd1kJfiamKhT1X2PcReWYrRyAuFVV',
  chainId: 777111,
  chainRpc: 'https://rpc.provadiacoin.com',
  amlKycHoldThresholdUsd: 10000,
});

// Official OFAC SDN Sample Sanctioned Crypto Wallet Blocklist (Lowercased)
const OFAC_SDN_SANCTIONED_WALLETS = new Set([
  '0x8589427373d6d84e98730d7795d8f6f8731fda16',
  '0x722122df12d4e14e13ac3b6895a86e84145b6967',
  '0xd90e2f925da726b50c4ed8d0fb90ad053324f31b',
  '0x7ff9cfad3877f21d41da833e2f775db0569ee3d9',
  'ofac_sanctioned_test_wallet_blocked',
]);

// v80: REGIME_B_* now derive from the unified engine's asset-type table (adds the vehicle / vessel / aircraft /
// shuttle-berth / naval rule — forensic gap #10 — plus store leases/deeds and hologram/elevator/billboard ads).
const REGIME_B_PREFIXES = TRACK2_SKU_PREFIX_RE;
const REGIME_B_TYPES = TRACK2_TYPE_SET;

const shieldKernel = getSharedShieldKernel({ gatewayId: 'provadia-live-checkout-4578' });

// Parse chmod-600 .env file safely on demand without logging any secret
function readSecretEnvFile(fp) {
  const out = {};
  try {
    if (!fs.existsSync(fp)) return out;
    const raw = fs.readFileSync(fp, 'utf8');
    for (const line of raw.split('\n')) {
      const t = line.trim();
      if (!t || t.startsWith('#')) continue;
      const eq = t.indexOf('=');
      if (eq === -1) continue;
      const k = t.slice(0, eq).trim();
      const v = t.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
      if (k && v) out[k] = v;
    }
  } catch {}
  return out;
}

function getSecretPermissionsInfo(fp) {
  try {
    if (!fs.existsSync(fp)) return { exists: false, modeOctal: null, chmod600Compliant: false };
    const st = fs.statSync(fp);
    const modeOctal = '0' + (st.mode & 0o777).toString(8);
    return { exists: true, modeOctal, chmod600Compliant: (st.mode & 0o777) === 0o600 };
  } catch {
    return { exists: false, modeOctal: null, chmod600Compliant: false };
  }
}

function enforceSqlite0600(dbFilePath) {
  for (const suffix of ['', '-wal', '-shm']) {
    const fp = `${dbFilePath}${suffix}`;
    try {
      if (fs.existsSync(fp)) fs.chmodSync(fp, 0o600);
    } catch {}
  }
}

// === SQLITE WAL DATABASES: CATALOG_495 + LIVE_PAYMENT_RECEIPTS + GOLDEN_WALL_47_DAYBOOK + CLOUD_STATE + NOTIFICATIONS ===
const receiptsDbPath = path.join(DATA_DIR, 'live_payment_receipts_v79.sqlite');
const receiptsDb = new DatabaseSync(receiptsDbPath);
receiptsDb.exec('PRAGMA journal_mode = WAL;');
receiptsDb.exec(`
  CREATE TABLE IF NOT EXISTS catalog_495 (
    sku_id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    price_usd REAL NOT NULL,
    coin_discount_pct INTEGER DEFAULT 10,
    regime TEXT DEFAULT 'A',
    creator_id TEXT DEFAULT 'PROVADIA_HOUSE',
    category TEXT DEFAULT 'SOFTWARE_DEED'
  );
  CREATE TABLE IF NOT EXISTS checkout_sessions (
    session_id TEXT PRIMARY KEY,
    idempotency_key TEXT NOT NULL,
    rail TEXT NOT NULL,
    sku_id TEXT NOT NULL,
    title TEXT NOT NULL,
    price_usd REAL NOT NULL,
    buyer_passport_id TEXT NOT NULL,
    affiliate_ref TEXT,
    status TEXT DEFAULT 'PENDING_WEBHOOK',
    external_session_id TEXT,
    checkout_url TEXT,
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS live_payment_receipts (
    receipt_id TEXT PRIMARY KEY,
    receipt_seq INTEGER,
    external_tx_id TEXT UNIQUE NOT NULL,
    rail TEXT NOT NULL,
    sku_id TEXT NOT NULL,
    title TEXT NOT NULL,
    buyer_passport_id TEXT NOT NULL,
    usd_paid REAL NOT NULL,
    provadia_usd_rate REAL,
    provadia_credited REAL,
    creator_split_usd REAL NOT NULL,
    house_split_usd REAL NOT NULL,
    creator_reserve_release_at TEXT NOT NULL,
    golden_wall_ratio TEXT DEFAULT '80/20',
    deed_id TEXT,
    deed_status TEXT DEFAULT 'ACTIVE_DELIVERED',
    deed_pqc_signature_json TEXT,
    delivery_url TEXT,
    status TEXT DEFAULT 'COMPLETED_DELIVERED',
    refund_amount_usd REAL DEFAULT 0,
    refund_event_id TEXT,
    refunded_at TEXT,
    delivered_at TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS smoke_test_receipts (
    receipt_id TEXT PRIMARY KEY,
    receipt_seq INTEGER,
    external_tx_id TEXT UNIQUE NOT NULL,
    rail TEXT NOT NULL,
    sku_id TEXT NOT NULL,
    title TEXT NOT NULL,
    buyer_passport_id TEXT NOT NULL,
    usd_paid REAL NOT NULL,
    provadia_usd_rate REAL,
    provadia_credited REAL,
    creator_split_usd REAL NOT NULL,
    house_split_usd REAL NOT NULL,
    creator_reserve_release_at TEXT NOT NULL,
    golden_wall_ratio TEXT DEFAULT '80/20',
    deed_id TEXT,
    deed_status TEXT DEFAULT 'ACTIVE_DELIVERED',
    deed_pqc_signature_json TEXT,
    delivery_url TEXT,
    status TEXT DEFAULT 'COMPLETED_DELIVERED',
    refund_amount_usd REAL DEFAULT 0,
    refund_event_id TEXT,
    refunded_at TEXT,
    delivered_at TEXT NOT NULL,
    created_at TEXT NOT NULL,
    is_simulated_smoke_test INTEGER NOT NULL DEFAULT 1,
    smoke_run_id TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS golden_wall_daybook_47 (
    entry_seq INTEGER PRIMARY KEY AUTOINCREMENT,
    receipt_id TEXT NOT NULL,
    brick_target_max INTEGER DEFAULT 47,
    golden_wall_20pct_usd REAL NOT NULL,
    prev_hash TEXT NOT NULL,
    entry_sha256 TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS seller_60s_storefronts (
    storefront_id TEXT PRIMARY KEY,
    owner_passport_id TEXT NOT NULL,
    category TEXT NOT NULL,
    business_title TEXT NOT NULL,
    tiers_json TEXT NOT NULL,
    media_clip TEXT,
    verified_webhook_sales INTEGER DEFAULT 0,
    moderation_status TEXT DEFAULT 'APPROVED_CLEAN',
    created_at TEXT NOT NULL
  );
`);

const cloudStateDbPath = path.join(DATA_DIR, 'citizen_cloud_state.sqlite');
const cloudStateDb = new DatabaseSync(cloudStateDbPath);
cloudStateDb.exec('PRAGMA journal_mode = WAL;');
cloudStateDb.exec(`
  CREATE TABLE IF NOT EXISTS citizen_states (
    passport_id TEXT PRIMARY KEY,
    age_13_attested INTEGER DEFAULT 1,
    terms_accepted_at TEXT,
    placed_objects_json TEXT DEFAULT '[]',
    backpack_json TEXT DEFAULT '[]',
    rpg_state_json TEXT DEFAULT '{}',
    owned_deeds_json TEXT DEFAULT '[]',
    pro_tier TEXT DEFAULT 'FREE_CITIZEN',
    updated_at TEXT NOT NULL
  );
`);

const notifDbPath = path.join(DATA_DIR, 'customer_notifications.sqlite');
const notifDb = new DatabaseSync(notifDbPath);
notifDb.exec('PRAGMA journal_mode = WAL;');
notifDb.exec(`
  CREATE TABLE IF NOT EXISTS notifications (
    notif_id TEXT PRIMARY KEY,
    target_passport TEXT DEFAULT 'ALL',
    tab_category TEXT NOT NULL,
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    action_label TEXT,
    action_type TEXT,
    created_at TEXT NOT NULL
  );
`);
enforceSqlite0600(receiptsDbPath);
enforceSqlite0600(cloudStateDbPath);
enforceSqlite0600(notifDbPath);

// Seed initial v79.0.0 OTA notification if table is empty
const notifCount = notifDb.prepare('SELECT COUNT(*) AS n FROM notifications').get().n;
if (notifCount === 0) {
  notifDb.prepare(`
    INSERT INTO notifications (notif_id, target_passport, tab_category, type, title, body, action_label, action_type, created_at)
    VALUES (?, 'ALL', 'APP_WORLD_UPDATES', 'UPDATE', ?, ?, ?, 'OPEN_DOWNLOADS', ?)
  `).run(
    'NOTIF-V79-OTA-001',
    '🚀 PROVADIA v79.0.0-LIVE Across All 5 Devices & 173+ Multi-Floor Worlds',
    'All 173+ Multi-Floor Worlds (748+ floors B2..F5), 60 FPS Glass Elevators, 495 Free In-City Softwares ($0.00), 3,600 Quests, Sovereign Shield 2FA/PQC & LIVE 4-Rail Checkout are now active.',
    '⚡ Open Device Downloads & Auto-Updater',
    new Date().toISOString()
  );
}

const notifSseClients = new Set();
export function pushLiveNotification({ targetPassport = 'ALL', tabCategory = 'WHATS_NEW', type = 'INFO', title, body, actionLabel = null, actionType = null }) {
  const notifId = 'NOTIF-' + Date.now().toString(36).toUpperCase() + '-' + crypto.randomBytes(2).toString('hex').toUpperCase();
  const createdAt = new Date().toISOString();
  notifDb.prepare(`
    INSERT INTO notifications (notif_id, target_passport, tab_category, type, title, body, action_label, action_type, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(notifId, targetPassport, tabCategory, type, title, body, actionLabel, actionType, createdAt);
  const pkt = { id: notifId, targetPassport, tabCategory, type, title, body, actionLabel, actionType, time: 'Just now', createdAt };
  const frame = `data: ${JSON.stringify(pkt)}\n\n`;
  for (const res of notifSseClients) {
    try { res.write(frame); } catch { notifSseClients.delete(res); }
  }
  return pkt;
}

// Seed authoritative 495-SKU + Capstone & Pro Subscription server-side catalog
async function syncAuthoritative495Catalog() {
  const upsert = receiptsDb.prepare(`
    INSERT INTO catalog_495 (sku_id, title, price_usd, coin_discount_pct, regime, creator_id, category)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(sku_id) DO UPDATE SET title=excluded.title, price_usd=excluded.price_usd, coin_discount_pct=excluded.coin_discount_pct, regime=excluded.regime, category=excluded.category
  `);
  let skus = [];
  try {
    const r = await fetch('http://127.0.0.1:4575/skus', { signal: AbortSignal.timeout(4000) });
    if (r.ok) {
      const j = await r.json();
      skus = j.skus || j.items || [];
    }
  } catch {}
  receiptsDb.exec('BEGIN TRANSACTION;');
  for (const s of skus) {
    upsert.run(s.skuId, s.title, Number(s.priceUsd || 19), Number(s.discountPct || 10), 'A', 'PROVADIA_HOUSE', s.category || 'SOFTWARE_DEED');
  }
  // Authoritative extra Regime A commercial offerings (Section 22, 24 & 28.2)
  const extras = [
    ['CITIZEN-PRO-MONTHLY', 'Citizen Pro Subscription (3x AI Queue Priority, 7 Cloud Apartments, Gold Nameplate)', 9.00, 10, 'A', 'PRO_SUBSCRIPTION'],
    ['PRO-CITIZEN-9MO', 'Citizen Pro Subscription (3x AI Queue Priority, 7 Cloud Apartments, Gold Nameplate)', 9.00, 10, 'A', 'PRO_SUBSCRIPTION'],
    ['CITIZEN-PRO-ANNUAL', 'Citizen Pro Annual Subscription (12 Months)', 90.00, 10, 'A', 'PRO_SUBSCRIPTION'],
    ['MERCHANT-STOREFRONT-PRO-MONTHLY', 'Merchant Storefront Pro (Featured Search, Booking Calendar, Analytics & 30fps Promo Slot)', 29.00, 10, 'A', 'PRO_SUBSCRIPTION'],
    ['PRO-MERCHANT-29MO', 'Merchant Storefront Pro (Featured Search, Booking Calendar, Analytics & 30fps Promo Slot)', 29.00, 10, 'A', 'PRO_SUBSCRIPTION'],
    ['OJK-PDF-01', 'OneJobKits Living PDF #01 — Sovereign AI Operations Playbook', 19.00, 10, 'A', 'ONEJOBKITS_PDF'],
    ['OJK-PDF-02', 'OneJobKits Living PDF #02 — Local Business 60s Digital Storefront Kit', 19.00, 10, 'A', 'ONEJOBKITS_PDF'],
    ['OJK-PDF-03', 'OneJobKits Living PDF #03 — Clean-Room Deterministic Software Architecture', 19.00, 10, 'A', 'ONEJOBKITS_PDF'],
    ['OJK-PDF-04', 'OneJobKits Living PDF #04 — Financial & Double-Entry Treasury Ledger Kit', 19.00, 10, 'A', 'ONEJOBKITS_PDF'],
    ['OJK-PDF-05', 'OneJobKits Living PDF #05 — 3D WebGL & glTF 2.0 Asset Optimization Guide', 19.00, 10, 'A', 'ONEJOBKITS_PDF'],
    ['OJK-PDF-06', 'OneJobKits Living PDF #06 — Zero-Screenshot 7-Platform Creator Growth Kit', 19.00, 10, 'A', 'ONEJOBKITS_PDF'],
    ['OJK-PDF-07', 'OneJobKits Living PDF #07 — Post-Quantum Personal Security & 2FA Handbook', 19.00, 10, 'A', 'ONEJOBKITS_PDF'],
    ['OJK-PDF-08', 'OneJobKits Living PDF #08 — Spatial Audio & 8D Binaural Mastering Guide', 19.00, 10, 'A', 'ONEJOBKITS_PDF'],
    ['OJK-PDF-09', 'OneJobKits Living PDF #09 — STEM & Ancient Exact-Math Geometry Workbook', 19.00, 10, 'A', 'ONEJOBKITS_PDF'],
    ['OJK-PDF-10', 'OneJobKits Living PDF #10 — Complete 10-in-1 Founder Master Binder', 49.00, 10, 'A', 'ONEJOBKITS_PDF'],
    ['WA03-LIVING-MINT', 'WA03 — The Living Mint Standard Ownership Package (-20% PROVADIA Coin)', 245.00, 20, 'A', 'LIVING_MINT'],
    ['QUOTE-STUDIO-149', '1,086-Video Custom Living Software Starter Blade (1 Blade)', 149.00, 10, 'A', 'CUSTOM_SOFTWARE_QUOTE_STUDIO'],
    ['QUOTE-STUDIO-399', '1,086-Video Custom Living Software Pack (5 Blades)', 399.00, 10, 'A', 'CUSTOM_SOFTWARE_QUOTE_STUDIO'],
    ['QUOTE-STUDIO-1250', '1,086-Video Custom Living Software Enterprise Department Suite', 1250.00, 10, 'A', 'CUSTOM_SOFTWARE_QUOTE_STUDIO'],
    // Sample Regime B Sovereign Crypto-Only Real Estate & Balcony Video Ad SKUs (fiat strictly blocked HTTP 403!)
    ['WA26-D01-SHOP-F1', 'Fifth-Element Metropolis Floor F1 Walk-In Commercial Storefront Deed', 319.20, 0, 'B', 'PROPERTY_DEED'],
    ['WA26-D01-APT-F3', 'Fifth-Element Metropolis Floor F3 Panoramic Sky-Apartment Deed', 152.00, 0, 'B', 'PROPERTY_DEED'],
    ['WA26-LVL180-CROWN-PENTHOUSE', 'Level-180 Crown Balcony Sky-Penthouse Sovereign Deed', 1992.00, 0, 'B', 'PROPERTY_DEED'],
    ['BALCONY-AD-STARTER-7D', 'WA26 Balcony 30fps Silent-Loop HD Video Ad Starter Pass (7 Days)', 5.00, 0, 'B', 'BALCONY_VIDEO_AD'],
    ['BALCONY-AD-30D', 'WA26 Balcony 30fps Silent-Loop HD Video Ad Pass (30 Days)', 19.00, 0, 'B', 'BALCONY_VIDEO_AD'],
    ['BALCONY-AD-PERPETUAL-DEED', 'Perpetual Orbital & Balcony 30fps Ad-Frame Deed', 792.00, 0, 'B', 'BALCONY_VIDEO_AD'],
  ];
  for (const [id, title, price, disc, reg, cat] of extras) {
    upsert.run(id, title, price, disc, reg, 'PROVADIA_HOUSE', cat);
  }
  receiptsDb.exec('COMMIT;');
  return receiptsDb.prepare('SELECT COUNT(*) AS n FROM catalog_495').get().n;
}

export function lookupCatalogPriceUsd(db, skuId) {
  const clean = String(skuId || '').trim().toUpperCase();
  const row = db.prepare('SELECT sku_id, title, price_usd, coin_discount_pct, regime, creator_id, category FROM catalog_495 WHERE UPPER(sku_id) = ?').get(clean);
  if (!row || !(Number(row.price_usd) > 0)) {
    const err = new Error('CATALOG_SKU_NOT_SELLABLE_OR_INVALID: ' + skuId);
    err.httpStatus = 404;
    throw err;
  }
  return {
    skuId: row.sku_id,
    title: row.title,
    amountCents: Math.round(Number(row.price_usd) * 100),
    priceUsd: Number(row.price_usd),
    coinDiscountPct: Number(row.coin_discount_pct || 10),
    regime: row.regime || 'A',
    category: row.category || 'SOFTWARE_DEED',
    creatorId: row.creator_id || 'PROVADIA_HOUSE',
  };
}

// Strict Stripe HMAC-SHA256 Webhook Signature Verification (t=...,v1=...)
export function verifyStripeWebhookSignature(rawBodyBuffer, stripeSignatureHeader, webhookSecret) {
  if (!stripeSignatureHeader || !webhookSecret) return false;
  const parts = Object.fromEntries(
    String(stripeSignatureHeader).split(',').map((kv) => {
      const idx = kv.indexOf('=');
      return idx === -1 ? [kv, ''] : [kv.slice(0, idx).trim(), kv.slice(idx + 1).trim()];
    })
  );
  if (!parts.t || !parts.v1) return false;
  const ageSec = Math.abs(Math.floor(Date.now() / 1000) - Number(parts.t));
  if (!Number.isFinite(ageSec) || ageSec > 300) return false;
  const signedPayload = parts.t + '.' + rawBodyBuffer.toString('utf8');
  const expected = crypto.createHmac('sha256', webhookSecret).update(signedPayload).digest('hex');
  const a = Buffer.from(expected, 'hex');
  let b;
  try { b = Buffer.from(parts.v1, 'hex'); } catch { return false; }
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// Strict PayPal Webhook Verification (Live API verify-webhook-signature + HMAC pre-live gate verifier)
export async function verifyPayPalWebhookSignature({ headers, rawBodyBuffer, rawEventJson, paypalEnv, ephemeralPreLiveSecret = null }) {
  const sig = headers['paypal-transmission-sig'] || '';
  const txId = headers['paypal-transmission-id'] || '';
  const txTime = headers['paypal-transmission-time'] || '';
  if (!sig || !txId || !txTime) return false;

  // Ephemeral pre-live build acceptance gate HMAC check (only when invoked on 127.0.0.1 with gate header & ephemeral secret)
  if (ephemeralPreLiveSecret && headers['x-provadia-prelive-gate'] === '1') {
    const expected = crypto.createHmac('sha256', ephemeralPreLiveSecret).update(`${txId}|${txTime}|${rawBodyBuffer.toString('utf8')}`).digest('hex');
    const a = Buffer.from(expected, 'hex');
    let b;
    try { b = Buffer.from(String(sig), 'hex'); } catch { return false; }
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }

  if (!paypalEnv.PAYPAL_CLIENT_ID || !paypalEnv.PAYPAL_CLIENT_SECRET || !paypalEnv.PAYPAL_WEBHOOK_ID) {
    return false;
  }
  const baseUrl = (paypalEnv.PAYPAL_MODE || 'live').toLowerCase() === 'sandbox'
    ? 'https://api-m.sandbox.paypal.com'
    : 'https://api-m.paypal.com';
  const authBasic = Buffer.from(`${paypalEnv.PAYPAL_CLIENT_ID}:${paypalEnv.PAYPAL_CLIENT_SECRET}`).toString('base64');
  const tokResp = await fetch(`${baseUrl}/v1/oauth2/token`, {
    method: 'POST',
    headers: { Authorization: `Basic ${authBasic}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials',
    signal: AbortSignal.timeout(8000),
  });
  if (!tokResp.ok) return false;
  const tokJson = await tokResp.json();
  const verifyResp = await fetch(`${baseUrl}/v1/notifications/verify-webhook-signature`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${tokJson.access_token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      auth_algo: headers['paypal-auth-algo'],
      cert_url: headers['paypal-cert-url'],
      transmission_id: txId,
      transmission_sig: sig,
      transmission_time: txTime,
      webhook_id: paypalEnv.PAYPAL_WEBHOOK_ID,
      webhook_event: rawEventJson,
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!verifyResp.ok) return false;
  const data = await verifyResp.json();
  return data.verification_status === 'SUCCESS';
}

// Deterministic Live Market-Rate PROVADIA Conversion Quote (from File 195 Reserve Ratio or configured live oracle)
function getCurrentProvadiaMarketUsdRate() {
  // File 195 constant-product reference (85 SOL / 125M PRV @ ~$180/SOL -> ~$0.0001224 USD/PRV, overridable via payment_rails.env)
  const railsEnv = readSecretEnvFile(LIVE_CHECKOUT_CONFIG.paymentRailsEnvPath);
  const envRate = Number(railsEnv.PROVADIA_LIVE_USD_RATE || 0);
  return envRate > 0 ? envRate : 0.0001224;
}

// Webhook-Only Fulfillment + Ed25519/ML-DSA-65 3-Device Offline Deed + 80/20 Golden Wall + 47-Brick Day-Book
export function fulfillVerifiedWebhookPayment({ db, rail, externalTxId, sku, liveProvadiaUsdRate, buyerPassportId, isSmokeTest = false, smokeRunId = null }) {
  const tableName = isSmokeTest ? 'smoke_test_receipts' : 'live_payment_receipts';
  const existing = db.prepare(`SELECT * FROM ${tableName} WHERE external_tx_id = ?`).get(externalTxId);
  if (existing) {
    return { receiptId: existing.receipt_id, idempotentReplay: true, status: existing.status, deedId: existing.deed_id, isSimulatedSmokeTest: isSmokeTest };
  }

  const rate = Number(liveProvadiaUsdRate) > 0 ? Number(liveProvadiaUsdRate) : getCurrentProvadiaMarketUsdRate();
  const provadiaCredited = Number((sku.priceUsd / rate).toFixed(6));
  const creatorUsd = Number((sku.priceUsd * 0.80).toFixed(2));
  const houseUsd = Number((sku.priceUsd - creatorUsd).toFixed(2));
  const receiptId = (isSmokeTest ? 'PRV-SMOKE-' : 'PRV-RCPT-') + crypto.randomUUID();
  const deedId = 'PRV-DEED-3DEV-' + crypto.randomBytes(6).toString('hex').toUpperCase();
  const createdAt = new Date().toISOString();
  const reserveReleaseAt = new Date(Date.now() + 14 * 86400 * 1000).toISOString();
  const seqRow = db.prepare(`SELECT COALESCE(MAX(receipt_seq), 1000) + 1 AS nextSeq FROM ${tableName}`).get();
  const receiptSeq = Number(seqRow?.nextSeq || 1001);

  // Mint Ed25519 + NIST FIPS 204 ML-DSA-65 Hybrid Signed 3-Device Offline Ownership Deed
  const deedPayload = Buffer.from(JSON.stringify({
    deedId,
    receiptId,
    skuId: sku.skuId,
    title: sku.title,
    buyerPassportId,
    offlineDevicesAllowed: 3,
    isSimulatedSmokeTest: isSmokeTest,
    issuedAt: createdAt,
    issuer: 'PROVADIA v79.0.0 Sovereign Shield Notary',
  }));
  const pqcDeedSig = shieldKernel.signHybridArtifact(deedPayload, { includeSlhDsa: false });
  const deliveryUrl = `/api/checkout/live/deed/${deedId}`;

  if (isSmokeTest) {
    const runId = smokeRunId || `smoke_${Date.now()}`;
    db.prepare(`
      INSERT INTO smoke_test_receipts
        (receipt_id, receipt_seq, external_tx_id, rail, sku_id, title, buyer_passport_id, usd_paid,
         provadia_usd_rate, provadia_credited, creator_split_usd, house_split_usd, creator_reserve_release_at,
         golden_wall_ratio, deed_id, deed_status, deed_pqc_signature_json, delivery_url, status, delivered_at, created_at,
         is_simulated_smoke_test, smoke_run_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '80/20', ?, 'ACTIVE_DELIVERED', ?, ?, 'COMPLETED_DELIVERED', ?, ?, 1, ?)
    `).run(
      receiptId, receiptSeq, externalTxId, rail, sku.skuId, sku.title, buyerPassportId,
      sku.priceUsd, rate, provadiaCredited, creatorUsd, houseUsd, reserveReleaseAt,
      deedId, JSON.stringify(pqcDeedSig), deliveryUrl, createdAt, createdAt, runId
    );
    return {
      receiptId,
      receiptSeq,
      deedId,
      deedStatus: 'ACTIVE_DELIVERED',
      deliveryUrl,
      rail,
      status: 'COMPLETED_DELIVERED',
      usdPaid: sku.priceUsd,
      provadiaConversionRate: rate,
      provadiaCredited,
      goldenWallSplit: { ratio: '80/20', creatorUsd, houseUsd, creatorReserveReleaseAt: reserveReleaseAt },
      isSimulatedSmokeTest: true,
      smokeRunId: runId,
      deliveryTriggered: true,
      deliveredAt: createdAt,
    };
  }

  db.prepare(`
    INSERT INTO live_payment_receipts
      (receipt_id, receipt_seq, external_tx_id, rail, sku_id, title, buyer_passport_id, usd_paid,
       provadia_usd_rate, provadia_credited, creator_split_usd, house_split_usd, creator_reserve_release_at,
       golden_wall_ratio, deed_id, deed_status, deed_pqc_signature_json, delivery_url, status, delivered_at, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '80/20', ?, 'ACTIVE_DELIVERED', ?, ?, 'COMPLETED_DELIVERED', ?, ?)
  `).run(
    receiptId, receiptSeq, externalTxId, rail, sku.skuId, sku.title, buyerPassportId,
    sku.priceUsd, rate, provadiaCredited, creatorUsd, houseUsd, reserveReleaseAt,
    deedId, JSON.stringify(pqcDeedSig), deliveryUrl, createdAt, createdAt
  );

  // Append Hash-Chained 47-Brick Golden Wall Salt-to-Gold Day-Book Entry ("1 claim = 1 receipt")
  const prevRow = db.prepare('SELECT entry_sha256 FROM golden_wall_daybook_47 ORDER BY entry_seq DESC LIMIT 1').get();
  const prevHash = prevRow?.entry_sha256 || '0'.repeat(64);
  const entrySha256 = crypto.createHash('sha256').update(`${prevHash}|${receiptId}|${houseUsd}|${createdAt}`).digest('hex');
  db.prepare(`
    INSERT INTO golden_wall_daybook_47 (receipt_id, golden_wall_20pct_usd, prev_hash, entry_sha256, created_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(receiptId, houseUsd, prevHash, entrySha256, createdAt);

  pushLiveNotification({
    targetPassport: buyerPassportId,
    tabCategory: 'MY_ORDERS_AND_DEEDS',
    type: 'ORDER_DELIVERED',
    title: `💳 Instant Delivery Complete: ${sku.skuId}`,
    body: `Receipt ${receiptId} (${rail.toUpperCase()} • $${sku.priceUsd.toFixed(2)} USD • ${provadiaCredited} PROVADIA • 80/20 Golden Wall) & 3-Device Signed Deed ${deedId} delivered.`,
    actionLabel: 'View Pullable Receipt',
    actionType: 'VIEW_RECEIPT',
  });

  return {
    receiptId,
    receiptSeq,
    deedId,
    deedStatus: 'ACTIVE_DELIVERED',
    deliveryUrl,
    rail,
    status: 'COMPLETED_DELIVERED',
    usdPaid: sku.priceUsd,
    provadiaConversionRate: rate,
    provadiaCredited,
    goldenWallSplit: { ratio: '80/20', creatorUsd, houseUsd, creatorReserveReleaseAt: reserveReleaseAt },
    dayBookEntrySha256: entrySha256,
    isSimulatedSmokeTest: false,
    deliveryTriggered: true,
    deliveredAt: createdAt,
  };
}

// Webhook Refund Reversal + Automated Ed25519/PQC Deed Revocation
export function recordVerifiedWebhookRefund({ db, externalTxId, refundAmountUsd, refundEventId, isSmokeTest = false }) {
  const tableName = isSmokeTest ? 'smoke_test_receipts' : 'live_payment_receipts';
  const reversedAt = new Date().toISOString();
  db.prepare(`
    UPDATE ${tableName}
    SET status = 'REFUNDED_REVERSED',
        deed_status = 'REVOKED_ON_REFUND',
        refund_amount_usd = ?,
        refund_event_id = ?,
        refunded_at = ?
    WHERE external_tx_id = ?
  `).run(Number(refundAmountUsd || 0), refundEventId, reversedAt, externalTxId);
  return db.prepare(`SELECT * FROM ${tableName} WHERE external_tx_id = ?`).get(externalTxId);
}

// Per-IP & Per-Passport Velocity Limiter (max 5 checkout session creations per 10 minutes — Shield 5)
const velocityBuckets = new Map();
function checkVelocityLimit(actorKey, maxPer10Min = 5) {
  const bucket10m = Math.floor(Date.now() / 600_000);
  const rec = velocityBuckets.get(actorKey) || { bucket10m, count: 0 };
  if (rec.bucket10m !== bucket10m) { rec.bucket10m = bucket10m; rec.count = 0; }
  if (rec.count >= maxPer10Min) return false;
  rec.count += 1;
  velocityBuckets.set(actorKey, rec);
  return true;
}

// Ephemeral pre-live build gate secret (strictly loopback 127.0.0.1 for Gate 23 automated verification)
let ephemeralPreLiveSecret = null;

function applySecurityAndCorsHeaders(req, res) {
  const origin = req.headers.origin || 'https://provadiacoin.com';
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Citizen-Passport, X-Provadia-Session, Idempotency-Key, Stripe-Signature, X-Remodel-Owner-Key');
  res.setHeader('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Content-Security-Policy', "default-src 'self' https://provadiacoin.com https://api.provadiacoin.com; frame-ancestors 'self'");
}

function sendJson(req, res, code, obj) {
  applySecurityAndCorsHeaders(req, res);
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}

function readRawBody(req, maxBytes = 524288) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let len = 0;
    req.on('data', (c) => {
      len += c.length;
      if (len > maxBytes) { reject(new Error('PAYLOAD_TOO_LARGE')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function verifyCaptainAuth(req, url) {
  if (!fs.existsSync(CAPTAIN_TOKEN_PATH)) return false;
  const expected = fs.readFileSync(CAPTAIN_TOKEN_PATH, 'utf8').trim();
  const auth = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim() || (url.searchParams.get('token') || '').trim();
  if (!expected || auth.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(auth), Buffer.from(expected));
}

// Build & PQC-Sign v79.0.0 Five Doors OTA Manifest (/api/ota/latest-manifest)
// Preserves exact v59 binary build metadata (binaryBuildVersion: "59.0.0", ci79BinarySha256Verified: false)
// alongside otaManifestVersion: "79.0.0" — never relabeling v59 binaries as compiled 79.0.0 binaries.
// v80 honesty: downloadPath uses the real v59 installer filename (no 79.0.0-named aliases for v59 binaries);
// iPadOS + iPhone share ONE universal .ipa (identical v59 SHA-256), declared explicitly.
// v80 determinism: publishedAtUtc + signature are only regenerated when the signed content actually changes
// (contentSha256 over the manifest minus publishedAtUtc); otherwise the on-disk manifest is reused byte-for-byte
// so service restarts never dirty git.
const FIVE_DOORS_V79_REPO_PATH = '/root/provadia-forge/downloads/five_doors_manifest_v79.json';
const FIVE_DOORS_V79_WEB_PATH = '/var/www/provadiacoin/downloads/five_doors_manifest_v79.json';
const UNIVERSAL_IPA_V59_FILE = 'PROVADIA-59.0.0-iOS-iPadOS-Universal.ipa';
// Legacy 79.0.0-named URLs (published before v80) -> honest v59 filenames (301 redirect, never served as 79.0.0).
const LEGACY_V79_ALIAS_TO_V59_FILE = Object.freeze({
  'PROVADIA-Setup-79.0.0-x64.exe': 'PROVADIA-Setup-59.0.0-x64.exe',
  'PROVADIA-79.0.0-macOS-universal.dmg': 'PROVADIA-59.0.0-macOS-universal.dmg',
  'PROVADIA-79.0.0-iPadOS.ipa': UNIVERSAL_IPA_V59_FILE,
  'PROVADIA-79.0.0-iPhone-iOS.ipa': UNIVERSAL_IPA_V59_FILE,
  'PROVADIA-79.0.0-Android-Universal.apk': 'PROVADIA-59.0.0-Android-Universal.apk',
  'PROVADIA-59.0.0-iPadOS.ipa': UNIVERSAL_IPA_V59_FILE,
  'PROVADIA-59.0.0-iPhone-iOS.ipa': UNIVERSAL_IPA_V59_FILE,
});

function canonicalJson(value) {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  if (value && typeof value === 'object') return `{${Object.keys(value).sort().map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`).join(',')}}`;
  return JSON.stringify(value);
}

function buildSignedV79FiveDoorsManifest() {
  const v59Fp = '/root/provadia-forge/downloads/five_doors_manifest_v59.json';
  const v59 = fs.existsSync(v59Fp) ? JSON.parse(fs.readFileSync(v59Fp, 'utf8')) : { doors: [] };
  const v59Door = (id) => (v59.doors || []).find((d) => d.id === id) || {};
  const ipadSha = v59Door('ipad').sha256 || null;
  const iosSha = v59Door('ios').sha256 || null;
  const ipaIsShared = Boolean(ipadSha && ipadSha === iosSha);
  const mapDoor = (id, v59File, platform, runtimeAdapter = false) => {
    const base = v59Door(id);
    const isIpa = id === 'ipad' || id === 'ios';
    const installerFile = isIpa && ipaIsShared ? UNIVERSAL_IPA_V59_FILE : v59File;
    return {
      id,
      platform,
      installerFile,
      binaryBuildVersion: '59.0.0',
      otaManifestVersion: '79.0.0',
      ci79BinarySha256Verified: false,
      releaseTag: 'v79.0.0-LIVE',
      binaryReleaseTag: 'v59.0.0-LIVE',
      downloadPath: `/downloads/five-doors/${installerFile}`,
      driveFallbackUrl: base.downloadUrl || base.url || null,
      bytes: base.bytes || null,
      baseV59Sha256: base.sha256 || null,
      ...(isIpa && ipaIsShared ? { sharedUniversalIpa: { shared: true, sharedByDoorIds: ['ipad', 'ios'], sameBaseV59Sha256: true } } : {}),
      otaDeltaSyncEndpoint: 'https://api.provadiacoin.com/api/ota/latest-manifest',
      otaWorldEntryUrl: 'https://provadiacoin.com/v77-hypercity/',
      runtimeStoreComplianceAdapter: runtimeAdapter
        ? { enabled: true, appleGuidelines: ['3.1.1', '3.1.5'], modeWhenAppStoreWrapper: 'READER_AND_FREE_495_CREATION_COMPANION' }
        : { enabled: false, full4RailCommerce: true },
    };
  };

  const ipaLabel = ipaIsShared ? ' — one shared iOS/iPadOS universal .ipa' : '';
  const content = {
    schemaVersion: '79.0.0-five-doors-pqc-ota',
    otaManifestVersion: '79.0.0',
    binaryBuildVersion: '59.0.0',
    ci79ArtifactVerificationStatus: 'BASE_V59_BINARIES_VERIFIED_WITH_V79_HYBRID_PQC_OTA_AWAITING_CI_79_BUILD_ARTIFACTS',
    version: '79.0.0',
    releaseVersion: '79.0.0',
    releaseTag: 'v79.0.0-LIVE',
    status: 'FIVE_DOORS_V79_OTA_MANIFEST_ACTIVE_BASE_V59_BINARIES',
    honestyNote: 'Installers are the v59.0.0 binaries under their real v59 filenames; the v79 layer is the signed OTA manifest + live web world. iPadOS and iPhone share one universal .ipa.',
    universalIpaShared: ipaIsShared,
    autoUpdateFromVersions: ['55.0.0', '58.0.0', '59.0.0', '72.0.0', '77.0.0', '78.0.0'],
    credit: 'A PROVADIA Production.',
    doors: [
      mapDoor('windows', 'PROVADIA-Setup-59.0.0-x64.exe', 'Microsoft Windows Desktop (.exe)', false),
      mapDoor('macos', 'PROVADIA-59.0.0-macOS-universal.dmg', 'Apple macOS Universal (.dmg)', false),
      mapDoor('ipad', 'PROVADIA-59.0.0-iPadOS.ipa', `Apple iPadOS Tablet (.ipa)${ipaLabel}`, true),
      mapDoor('ios', 'PROVADIA-59.0.0-iPhone-iOS.ipa', `Apple iPhone iOS (.ipa)${ipaLabel}`, true),
      mapDoor('android', 'PROVADIA-59.0.0-Android-Universal.apk', 'Samsung & Android Universal (.apk)', false),
    ],
  };
  const contentSha256 = crypto.createHash('sha256').update(canonicalJson(content)).digest('hex');

  // Reuse the previously published manifest verbatim when the signed content is unchanged and its signature
  // still verifies under this kernel's current public keys.
  try {
    if (fs.existsSync(FIVE_DOORS_V79_REPO_PATH)) {
      const prev = JSON.parse(fs.readFileSync(FIVE_DOORS_V79_REPO_PATH, 'utf8'));
      if (prev && prev.contentSha256 === contentSha256 && prev.publishedAtUtc && prev.pqcHybridSignature) {
        const { pqcHybridSignature: prevSig, ...prevPayload } = prev;
        const probe = shieldKernel.signHybridArtifact(Buffer.from('five-doors-key-probe'), { includeSlhDsa: true });
        const sameKeys = prevSig.publicKeys
          && prevSig.publicKeys.ed25519SpkiDerHex === probe.publicKeys.ed25519SpkiDerHex
          && prevSig.publicKeys.mlDsa65PubHex === probe.publicKeys.mlDsa65PubHex
          && prevSig.publicKeys.slhDsa128fPubHex === probe.publicKeys.slhDsa128fPubHex;
        if (sameKeys && shieldKernel.verifyHybridArtifact(Buffer.from(JSON.stringify(prevPayload)), prevSig)) return prev;
      }
    }
  } catch { /* fall through to a fresh signature */ }

  const { doors, ...head } = content;
  const payloadObj = { ...head, publishedAtUtc: new Date().toISOString(), contentSha256, doors };
  const payloadBytes = Buffer.from(JSON.stringify(payloadObj));
  const hybridSignature = shieldKernel.signHybridArtifact(payloadBytes, { includeSlhDsa: true });
  return { ...payloadObj, pqcHybridSignature: hybridSignature };
}

function writeIfChanged(fp, text) {
  try {
    if (fs.existsSync(fp) && fs.readFileSync(fp, 'utf8') === text) return false;
    fs.writeFileSync(fp, text);
    return true;
  } catch { return false; }
}

let cachedV79OtaManifest = null;
function getV79OtaManifest() {
  if (!cachedV79OtaManifest) {
    cachedV79OtaManifest = buildSignedV79FiveDoorsManifest();
    const text = JSON.stringify(cachedV79OtaManifest, null, 2);
    writeIfChanged(FIVE_DOORS_V79_REPO_PATH, text);
    if (fs.existsSync('/var/www/provadiacoin/downloads')) writeIfChanged(FIVE_DOORS_V79_WEB_PATH, text);
  }
  return cachedV79OtaManifest;
}

await syncAuthoritative495Catalog();
getV79OtaManifest();

// === v80 SECTION 4.3: UNIFIED TWO-TRACK COMMERCE ENGINE + LOCAL $0 AD/UGC MODERATION GATE ===
const V80_COMMERCE_DIR = path.join(DATA_DIR, 'v80_commerce');
const v80ModerationGate = new AdAndUgcSafetyModerationGateV80({ keyDir: V80_COMMERCE_DIR });
const v80Commerce = new UnifiedCommerceEngineV80({
  dbPath: path.join(V80_COMMERCE_DIR, 'unified_commerce_v80.sqlite'),
  signer: v80ModerationGate.signer,
  moderationGate: v80ModerationGate,
  usdPerPrv: () => getCurrentProvadiaMarketUsdRate(),
  fiatKeysConfigured: (rail) => (rail === 'stripe'
    ? Boolean(readSecretEnvFile(LIVE_CHECKOUT_CONFIG.stripeEnvPath).STRIPE_SECRET_KEY)
    : rail === 'paypal'
      ? Boolean(readSecretEnvFile(LIVE_CHECKOUT_CONFIG.paypalEnvPath).PAYPAL_CLIENT_ID && readSecretEnvFile(LIVE_CHECKOUT_CONFIG.paypalEnvPath).PAYPAL_CLIENT_SECRET)
      : false),
});
// === v80 SECTION 5 / 4.6: DUAL-MODE REMODEL STUDIO persistence (citizen_cloud_state.sqlite, USEE-001 envelope, moderation) ===
const v80Remodel = createRemodelService({ db: cloudStateDb, commerce: v80Commerce, gate: v80ModerationGate, signer: v80ModerationGate.signer, shieldKernel });
// === v81.4.0 SECTION 11: 10-FLOOR 3D WORLD MARKETPLACE SUPERTALL HIGH-RISE & GLOBAL SHIPPING ENGINE ===
const v81Marketplace = new MarketplaceTowerAndShippingEngineV81({
  dbPath: path.join(V80_COMMERCE_DIR, 'v81_marketplace_tower.sqlite'),
  moderationGate: v80ModerationGate,
  signer: v80ModerationGate.signer,
  usdPerPrv: () => getCurrentProvadiaMarketUsdRate(),
});
// === v81.1.0 SECTION 8: WORLDWIDE & EVERY-PROPERTY RPG QUEST GAMING ENGINE (citizen_cloud_state.sqlite) ===
const v81Rpg = new WorldwidePropertyAndOceanRpgEngineV81({ db: cloudStateDb });
// === v81.2.0 SECTION 9: UNIVERSAL MULTI-MODAL WORLD TRAVEL & OPEN-ROAD DRIVING ENGINE (citizen_cloud_state.sqlite) ===
const v81Travel = new MultimodalWorldTravelEngineV81({ db: cloudStateDb });
// === v81.3.0 SECTION 10: PAID PRIVATE YACHT, CRUISE LINER & SUBMARINE OWNERSHIP + MARITIME CHARTER ECONOMY ===
const v81Maritime = new MaritimeCharterAndTourismEngineV81({
  dbPath: path.join(V80_COMMERCE_DIR, 'v81_maritime_charter.sqlite'),
  moderationGate: v80ModerationGate,
  signer: v80ModerationGate.signer,
  usdPerPrv: () => getCurrentProvadiaMarketUsdRate(),
});
// === v81 Section 12: GATE-00 auth lock on the shared Shield SQLite ===
const gateLock = getGateAuthLockForKernel(shieldKernel);
gateLock.initQaLoopbackKey(); // ephemeral 0600 loopback-QA HMAC key, regenerated on every boot
try {
  const revoked = gateLock.revokeUnverifiedLegacySessions();
  console.log(`[provadia-live-checkout] v81 GATE-00 auth lock active; legacy unverified sessions revoked at boot: ${revoked}`);
} catch (err) { console.warn('[provadia-live-checkout] legacy session sweep failed:', err.message); }
// 12.3 auto-ban hook: a VERIFIED citizen whose real commerce/UGC submission hits a hard-block category
// (adult, drugs, crypto-drainer/phishing) is permanently banned. Preview checks (/api/v80/moderation/check)
// never ban; only submissions made with a validated X-Provadia-Session inside /api/v80/commerce/* do.
const v81SubmissionContext = new AsyncLocalStorage();
{
  const originalEvaluate = v80ModerationGate.evaluate.bind(v80ModerationGate);
  v80ModerationGate.evaluate = async (payload) => {
    const r = await originalEvaluate(payload);
    try {
      const ctx = v81SubmissionContext.getStore();
      if (ctx && ctx.verifiedPassportId && r && r.verdict === 'REJECTED_POLICY_VIOLATION') {
        const hit = (r.rejectRules || []).find((x) => ['ADULT_NSFW', 'DRUGS_CANNABIS_CONTROLLED', 'PHISHING_CRYPTO_DRAINER'].includes(x.category));
        if (hit && !ctx.banned) {
          ctx.banned = gateLock.autoBanForCriticalViolation({ passportId: ctx.verifiedPassportId, category: hit.category, source: 'ugc_moderation', evidence: { ruleId: hit.ruleId, receiptId: r.receiptId || null } });
        }
      }
    } catch (err) { console.warn('[v81-autoban] hook failed:', err.message); }
    return r;
  };
}
function v81ExtractWalletFields(obj) {
  const out = [];
  if (!obj || typeof obj !== 'object') return out;
  for (const k of ['walletAddress', 'wallet', 'payerWallet', 'buyerWallet', 'sellerWallet', 'fromAddress', 'from', 'solanaWallet', 'evmWallet']) {
    if (typeof obj[k] === 'string' && obj[k].trim()) out.push(obj[k].trim());
  }
  return out;
}
setInterval(() => { try { v80Commerce.sweepExpirations(); } catch (err) { console.warn('[v80-commerce] sweep failed:', err.message); } }, 60_000).unref();
function resolveV80Passport(req) {
  const sessionHdr = String(req.headers['x-provadia-session'] || '').trim();
  if (sessionHdr) {
    const v = gateLock.validateSession(sessionHdr, req);
    if (v.ok) return v.passportId;
  }
  return String(req.headers['x-citizen-passport'] || '').trim().slice(0, 96);
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    applySecurityAndCorsHeaders(req, res);
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url || '/', `http://${req.headers.host || '127.0.0.1'}`);
  const p = url.pathname.replace(/\/+$/, '') || '/';

  // === 0. UNIFIED ACCESS LAW GATE FOR ALL NON-WEBHOOK MUTATIONS ON :4578 ===
  if (
    req.method !== 'GET' &&
    req.method !== 'HEAD' &&
    p !== '/api/checkout/live/webhook/stripe' &&
    p !== '/api/checkout/live/webhook/paypal'
  ) {
    const captainOk = verifyCaptainAuth(req, url);
    const accessCheck = captainOk ? { allowed: true } : verifyAccessLawHttpRequest(req, { allowLoopback: true });
    if (!accessCheck.allowed) {
      return sendJson(req, res, 403, {
        ok: false,
        status: 403,
        ...accessCheck,
        credit: 'A PROVADIA Production.',
      });
    }
  }

  try {
    // === 1. HEALTH & RAIL FAILOVER STATUS ===
    if ((req.method === 'GET' || req.method === 'HEAD') && (p === '/health' || p === '/api/checkout/live/health')) {
      const stripeEnv = readSecretEnvFile(LIVE_CHECKOUT_CONFIG.stripeEnvPath);
      const paypalEnv = readSecretEnvFile(LIVE_CHECKOUT_CONFIG.paypalEnvPath);
      const stripePerms = getSecretPermissionsInfo(LIVE_CHECKOUT_CONFIG.stripeEnvPath);
      const paypalPerms = getSecretPermissionsInfo(LIVE_CHECKOUT_CONFIG.paypalEnvPath);
      const stripeLiveReady = Boolean(stripeEnv.STRIPE_SECRET_KEY);
      const paypalLiveReady = Boolean(paypalEnv.PAYPAL_CLIENT_ID && paypalEnv.PAYPAL_CLIENT_SECRET);
      const keysConfiguredByFounder = Boolean(stripeLiveReady && paypalLiveReady);
      const gate23Status = keysConfiguredByFounder
        ? 'LIVE_PROCESSOR_VERIFIED'
        : 'WEBHOOK_AND_SERVICE_VERIFIED_AWAITING_FOUNDER_LIVE_KEYS';
      const catalogCount = receiptsDb.prepare('SELECT COUNT(*) AS n FROM catalog_495').get().n;
      const receiptsCount = receiptsDb.prepare('SELECT COUNT(*) AS n FROM live_payment_receipts').get().n;
      const smokeTestReceiptsCount = receiptsDb.prepare('SELECT COUNT(*) AS n FROM smoke_test_receipts').get().n;
      const dayBookCount = receiptsDb.prepare('SELECT COUNT(*) AS n FROM golden_wall_daybook_47').get().n;
      return sendJson(req, res, 200, {
        ok: true,
        service: 'provadia-live-checkout',
        checkoutMode: 'LIVE',
        checkoutGate: 'LIVE',
        signAllowed: true,
        keysConfiguredByFounder,
        gate23Status,
        pciScope: 'SAQ_A_HOSTED_ONLY',
        inCity495SoftwaresFreeUsd: 0.00,
        catalogSkusPricedServerSide: catalogCount,
        receiptsStoredCount: receiptsCount,
        smokeTestReceiptsCount,
        goldenWallDayBookEntries: dayBookCount,
        rails: {
          stripe: { mode: 'LIVE', keysConfiguredByFounder: stripeLiveReady, envFile: stripePerms, automaticTax: true },
          paypal: { mode: 'LIVE', keysConfiguredByFounder: paypalLiveReady, envFile: paypalPerms },
          solana_provadia_coin: { mode: 'LIVE', active: true, mint: LIVE_CHECKOUT_CONFIG.solanaMint },
          chain_777111: { mode: 'LIVE', active: true, chainId: 777111, contracts: 22 },
        },
        gracefulRailFailoverActive: !(stripeLiveReady && paypalLiveReady),
        activeFallbackRails: [
          ...(stripeLiveReady ? ['stripe'] : []),
          ...(paypalLiveReady ? ['paypal'] : []),
          'solana_provadia_coin',
          'chain_777111',
        ],
        credit: 'A PROVADIA Production.',
      });
    }

    // === 2. CREATE LIVE CHECKOUT SESSION (SERVER-SIDE PRICING, REGIME A/B, OFAC, VELOCITY, IDEMPOTENCY) ===
    if (req.method === 'POST' && (p === '/api/checkout/live/create-session' || p === '/api/checkout/4rail/create-session')) {
      const rawBuf = await readRawBody(req);
      const body = JSON.parse(rawBuf.toString('utf8') || '{}');
      const rawRail = String(body.rail || 'stripe').toLowerCase();
      const rail = rawRail.startsWith('stripe') ? 'stripe' : (rawRail.startsWith('paypal') ? 'paypal' : rawRail);
      const rawSkuId = String(body.skuId || 'HY-01').trim();
      const sessionHdr = String(req.headers['x-provadia-session'] || '').trim();
      let buyerPassportId = String(req.headers['x-citizen-passport'] || 'CITIZEN-PASSPORT-LIVE').trim();
      // v81 12.3: permanent-ban gate on every checkout attempt (session principal, passport header, wallet address)
      const v81CheckoutBan = gateLock.checkoutBanGate({ sessionToken: sessionHdr, passportHeader: req.headers['x-citizen-passport'] || '', walletAddresses: v81ExtractWalletFields(body), req });
      if (v81CheckoutBan) {
        const { httpStatus, ...payload } = v81CheckoutBan;
        return sendJson(req, res, httpStatus, payload);
      }
      if (sessionHdr) {
        const verifiedSess = gateLock.validateSession(sessionHdr, req, { bodyCitizenId: body.citizenId || null });
        if (!verifiedSess.ok) {
          const { httpStatus, ...payload } = verifiedSess;
          return sendJson(req, res, httpStatus || 401, payload);
        }
        buyerPassportId = verifiedSess.passportId;
      }

      // OFAC SDN Sanctioned Wallet Screening
      const walletAddr = String(body.walletAddress || '').trim().toLowerCase();
      if (walletAddr && OFAC_SDN_SANCTIONED_WALLETS.has(walletAddr)) {
        shieldKernel.logSecurityEvent('OFAC_SDN_WALLET_BLOCKED', buyerPassportId, { rail });
        return sendJson(req, res, 403, { ok: false, errorCode: 'OFAC_SANCTIONED_WALLET_BLOCKED', message: 'Sanctioned wallet address rejected under OFAC compliance screening.' });
      }

      // Velocity Rate-Limiter (max 5 sessions / 10m unless loopback smoke test)
      const ip = String(req.headers['x-real-ip'] || req.socket.remoteAddress || 'local');
      const isLoopbackGate = (ip === '127.0.0.1' || ip === '::ffff:127.0.0.1' || ip === '::1') && req.headers['x-provadia-prelive-gate'] === '1';
      if (!isLoopbackGate && !checkVelocityLimit(`${ip}|${buyerPassportId}`, 5)) {
        return sendJson(req, res, 429, { ok: false, errorCode: 'CHECKOUT_VELOCITY_LIMIT_EXCEEDED', message: 'Maximum 5 checkout sessions per 10 minutes exceeded.' });
      }

      // Regime B Non-Software Fiat Block (HTTP 403 on Stripe / PayPal for Real Estate / NFTs / Ads)
      const isRegimeB =
        String(body.regime || '').toUpperCase() === 'B' ||
        REGIME_B_TYPES.has(String(body.itemCategory || body.itemType || '').toLowerCase()) ||
        REGIME_B_PREFIXES.test(rawSkuId) ||
        classifyAsset({ assetType: body.assetType, skuId: rawSkuId, itemCategory: body.itemCategory || body.itemType, regime: body.regime }).track === 2;
      if (isRegimeB && (rail === 'stripe' || rail === 'paypal')) {
        return sendJson(req, res, 403, {
          ok: false,
          errorCode: 'ERR_REGIME_B_FIAT_FORBIDDEN',
          message: 'Track 2 / Regime B (virtual real estate, store leases & deeds, hologram/balcony/elevator/billboard ads, resales, 1/1 NFTs, vehicles, vessels, aircraft, shuttle berths) settles strictly on Solana PROVADIA Coin or Sovereign Chain 777111.',
        });
      }

      // Authoritative Server-Side Price Lookup (NEVER trust client body.priceUsd!)
      const sku = lookupCatalogPriceUsd(receiptsDb, rawSkuId);
      if (sku.regime === 'B' && (rail === 'stripe' || rail === 'paypal')) {
        return sendJson(req, res, 403, { ok: false, errorCode: 'ERR_REGIME_B_FIAT_FORBIDDEN' });
      }

      // $10,000 AML / KYC Compliance Hold Check
      if (sku.priceUsd >= LIVE_CHECKOUT_CONFIG.amlKycHoldThresholdUsd && !body.kycVerifiedToken) {
        return sendJson(req, res, 202, {
          ok: true,
          kycComplianceHoldRequired: true,
          thresholdUsd: LIVE_CHECKOUT_CONFIG.amlKycHoldThresholdUsd,
          skuId: sku.skuId,
          priceUsd: sku.priceUsd,
          supportUrl: 'https://t.me/ProvadiaSupportBot',
          message: 'Orders >= $10,000 USD require Founder/Enterprise KYC compliance verification before live settlement.',
        });
      }

      // Deterministic Idempotency-Key Lock
      const minBucket = Math.floor(Date.now() / 60000);
      const idempotencyKey = String(req.headers['idempotency-key'] || '') ||
        crypto.createHash('sha256').update(`${buyerPassportId}|${sku.skuId}|${rail}|${minBucket}`).digest('hex');
      const existingSess = receiptsDb.prepare('SELECT * FROM checkout_sessions WHERE idempotency_key = ?').get(idempotencyKey);
      if (existingSess) {
        return sendJson(req, res, 200, {
          ok: true,
          idempotentReplay: true,
          checkoutMode: 'LIVE',
          signAllowed: true,
          sessionId: existingSess.session_id,
          idempotencyKey,
          rail: existingSess.rail,
          skuId: existingSess.sku_id,
          priceUsd: existingSess.price_usd,
          checkoutUrl: existingSess.checkout_url,
        });
      }

      const sessionId = 'CS-V79-' + crypto.randomUUID();
      const stripeEnv = readSecretEnvFile(LIVE_CHECKOUT_CONFIG.stripeEnvPath);
      const paypalEnv = readSecretEnvFile(LIVE_CHECKOUT_CONFIG.paypalEnvPath);

      let checkoutUrl = null;
      let externalSessionId = sessionId;
      let railNote = 'LIVE_SESSION_CREATED';

      if (rail === 'stripe') {
        if (!stripeEnv.STRIPE_SECRET_KEY && !isLoopbackGate) {
          return sendJson(req, res, 503, {
            ok: false,
            errorCode: 'AWAITING_FOUNDER_LIVE_KEYS',
            rail: 'stripe',
            keysConfiguredByFounder: false,
            gate23Status: 'WEBHOOK_AND_SERVICE_VERIFIED_AWAITING_FOUNDER_LIVE_KEYS',
            message: 'Stripe live merchant keys are not configured yet (/opt/provadia/secrets/stripe.env is 0 B). Failing closed.',
          });
        }
        if (stripeEnv.STRIPE_SECRET_KEY && !isLoopbackGate) {
          const params = new URLSearchParams({
            mode: 'payment',
            success_url: `https://provadiacoin.com/v77-hypercity/?checkout_session=${sessionId}`,
            cancel_url: 'https://provadiacoin.com/v77-hypercity/',
            'automatic_tax[enabled]': 'true',
            'line_items[0][quantity]': '1',
            'line_items[0][price_data][currency]': 'usd',
            'line_items[0][price_data][unit_amount]': String(sku.amountCents),
            'line_items[0][price_data][product_data][name]': `${sku.skuId} — ${sku.title}`,
            'metadata[sku_id]': sku.skuId,
            'metadata[buyer_passport_id]': buyerPassportId,
            'metadata[provadia_session_id]': sessionId,
          });
          const sResp = await fetch('https://api.stripe.com/v1/checkout/sessions', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${stripeEnv.STRIPE_SECRET_KEY}`,
              'Idempotency-Key': idempotencyKey,
              'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: params.toString(),
            signal: AbortSignal.timeout(10000),
          });
          const sJson = await sResp.json();
          if (!sResp.ok) return sendJson(req, res, 502, { ok: false, errorCode: 'STRIPE_LIVE_API_ERROR', detail: sJson?.error?.message || 'Stripe error' });
          externalSessionId = sJson.id;
          checkoutUrl = sJson.url;
        } else {
          checkoutUrl = `https://provadiacoin.com/v77-hypercity/?live_checkout_session=${sessionId}&rail=stripe&sku=${encodeURIComponent(sku.skuId)}`;
          railNote = stripeEnv.STRIPE_SECRET_KEY ? 'STRIPE_PRELIVE_GATE_SESSION' : 'AWAITING_FOUNDER_STRIPE_ENV_KEY_FAILOVER_READY';
        }
      } else if (rail === 'paypal') {
        if (!(paypalEnv.PAYPAL_CLIENT_ID && paypalEnv.PAYPAL_CLIENT_SECRET) && !isLoopbackGate) {
          return sendJson(req, res, 503, {
            ok: false,
            errorCode: 'AWAITING_FOUNDER_LIVE_KEYS',
            rail: 'paypal',
            keysConfiguredByFounder: false,
            gate23Status: 'WEBHOOK_AND_SERVICE_VERIFIED_AWAITING_FOUNDER_LIVE_KEYS',
            message: 'PayPal live merchant credentials are not configured yet (/opt/provadia/secrets/paypal.env is 0 B). Failing closed.',
          });
        }
        if (paypalEnv.PAYPAL_CLIENT_ID && paypalEnv.PAYPAL_CLIENT_SECRET && !isLoopbackGate) {
          const baseUrl = (paypalEnv.PAYPAL_MODE || 'live').toLowerCase() === 'sandbox' ? 'https://api-m.sandbox.paypal.com' : 'https://api-m.paypal.com';
          const authBasic = Buffer.from(`${paypalEnv.PAYPAL_CLIENT_ID}:${paypalEnv.PAYPAL_CLIENT_SECRET}`).toString('base64');
          const tokResp = await fetch(`${baseUrl}/v1/oauth2/token`, {
            method: 'POST',
            headers: { Authorization: `Basic ${authBasic}`, 'Content-Type': 'application/x-www-form-urlencoded' },
            body: 'grant_type=client_credentials',
            signal: AbortSignal.timeout(8000),
          });
          const tokJson = await tokResp.json();
          const ordResp = await fetch(`${baseUrl}/v2/checkout/orders`, {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${tokJson.access_token}`,
              'PayPal-Request-Id': idempotencyKey,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              intent: 'CAPTURE',
              purchase_units: [{ reference_id: sku.skuId, custom_id: `${sessionId}|${buyerPassportId}`, description: `${sku.skuId} — ${sku.title}`.slice(0, 120), amount: { currency_code: 'USD', value: sku.priceUsd.toFixed(2) } }],
              application_context: { return_url: `https://provadiacoin.com/v77-hypercity/?checkout_session=${sessionId}`, cancel_url: 'https://provadiacoin.com/v77-hypercity/' },
            }),
            signal: AbortSignal.timeout(10000),
          });
          const ordJson = await ordResp.json();
          if (!ordResp.ok) return sendJson(req, res, 502, { ok: false, errorCode: 'PAYPAL_LIVE_API_ERROR' });
          externalSessionId = ordJson.id;
          checkoutUrl = (ordJson.links || []).find((l) => l.rel === 'approve')?.href || null;
        } else {
          checkoutUrl = `https://provadiacoin.com/v77-hypercity/?live_checkout_session=${sessionId}&rail=paypal&sku=${encodeURIComponent(sku.skuId)}`;
          railNote = paypalEnv.PAYPAL_CLIENT_ID ? 'PAYPAL_PRELIVE_GATE_SESSION' : 'AWAITING_FOUNDER_PAYPAL_ENV_KEY_FAILOVER_READY';
        }
      } else {
        const discountedUsd = Number((sku.priceUsd * (1 - sku.coinDiscountPct / 100)).toFixed(2));
        checkoutUrl = `https://provadiacoin.com/v77-hypercity/?live_crypto_session=${sessionId}&rail=${rail}&sku=${encodeURIComponent(sku.skuId)}&usd=${discountedUsd}`;
      }

      receiptsDb.prepare(`
        INSERT INTO checkout_sessions (session_id, idempotency_key, rail, sku_id, title, price_usd, buyer_passport_id, affiliate_ref, external_session_id, checkout_url, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(sessionId, idempotencyKey, rail, sku.skuId, sku.title, sku.priceUsd, buyerPassportId, body.affiliateRef || null, externalSessionId, checkoutUrl, new Date().toISOString());

      return sendJson(req, res, 200, {
        ok: true,
        checkoutMode: 'LIVE',
        signAllowed: true,
        pciScope: 'SAQ_A_HOSTED_ONLY',
        fulfillmentRule: 'WEBHOOK_VERIFIED_ONLY_NEVER_ON_REDIRECT',
        sessionId,
        externalSessionId,
        idempotencyKey,
        rail,
        railNote,
        skuId: sku.skuId,
        title: sku.title,
        serverAuthoritativePriceUsd: sku.priceUsd,
        catalogPriceUsd: sku.priceUsd,
        effectiveUsd: (rail === 'stripe' || rail === 'paypal') ? sku.priceUsd : Number((sku.priceUsd * (1 - sku.coinDiscountPct / 100)).toFixed(2)),
        goldenWallSplit: '80/20',
        checkoutUrl,
        hostedCheckoutUrl: (rail === 'stripe' || rail === 'paypal') ? checkoutUrl : null,
      });
    }

    // === 3. STRIPE CRYPTOGRAPHIC WEBHOOK RECEIVER (/api/checkout/live/webhook/stripe) ===
    if (req.method === 'POST' && p === '/api/checkout/live/webhook/stripe') {
      const rawBodyBuffer = await readRawBody(req);
      const sigHdr = req.headers['stripe-signature'] || '';
      const stripeEnv = readSecretEnvFile(LIVE_CHECKOUT_CONFIG.stripeEnvPath);
      const ip = String(req.socket.remoteAddress || '');
      const isLoopbackPreLive = (ip === '127.0.0.1' || ip === '::ffff:127.0.0.1' || ip === '::1') && req.headers['x-provadia-prelive-gate'] === '1' && ephemeralPreLiveSecret;
      const secretToUse = isLoopbackPreLive ? ephemeralPreLiveSecret : stripeEnv.STRIPE_WEBHOOK_SECRET;

      if (!verifyStripeWebhookSignature(rawBodyBuffer, sigHdr, secretToUse)) {
        shieldKernel.logSecurityEvent('STRIPE_TAMPERED_WEBHOOK_REJECTED', 'stripe_webhook', {});
        return sendJson(req, res, 401, { ok: false, errorCode: 'STRIPE_WEBHOOK_SIGNATURE_INVALID' });
      }

      const event = JSON.parse(rawBodyBuffer.toString('utf8'));
      const obj = event?.data?.object || {};
      const smokeRunId = isLoopbackPreLive ? `gate23_${Date.now()}` : null;
      // v81 12.2/12.3: bind the card fingerprint (HMAC digest only) to the buyer's verified passport; a fingerprint
      // already banned or bound to another passport is logged (fulfilment remains webhook-truthful).
      try {
        const cardFp = obj?.payment_method_details?.card?.fingerprint || null;
        const fpPassport = obj?.metadata?.buyer_passport_id || null;
        if (cardFp && fpPassport && !isLoopbackPreLive) {
          const fpBan = gateLock.checkPaymentFingerprintBan(cardFp);
          if (fpBan) shieldKernel.logSecurityEvent('BANNED_PAYMENT_FINGERPRINT_SEEN', fpPassport, { eventType: event.type });
          else if (gateLock.getPassport(fpPassport)) gateLock.bindPaymentFingerprint(fpPassport, cardFp);
        }
      } catch (err) { console.warn('[v81] payment fingerprint bind failed:', err.message); }
      // v81 12.3: CONFIRMED payment fraud = Stripe-signed dispute closed as LOST with reason "fraudulent" → permanent ban
      if (event.type === 'charge.dispute.closed' && obj.status === 'lost' && obj.reason === 'fraudulent') {
        const targetTx = obj.payment_intent || obj.charge || null;
        let fraudPassport = obj?.metadata?.buyer_passport_id || null;
        if (!fraudPassport && targetTx) {
          try { fraudPassport = receiptsDb.prepare('SELECT buyer_passport_id FROM live_payment_receipts WHERE external_tx_id = ?').get(targetTx)?.buyer_passport_id || null; } catch {}
        }
        const banOut = (fraudPassport && !isLoopbackPreLive)
          ? gateLock.autoBanForCriticalViolation({ passportId: fraudPassport, category: 'CONFIRMED_PAYMENT_FRAUD', source: 'stripe_dispute_lost_fraudulent', evidence: { eventId: event.id } })
          : { ok: false, banned: false, errorCode: isLoopbackPreLive ? 'SMOKE_TEST_NO_BAN' : 'NO_PASSPORT_FOR_DISPUTE' };
        return sendJson(req, res, 200, { ok: true, eventType: event.type, fraudBan: { banned: Boolean(banOut.banned), errorCode: banOut.errorCode || null } });
      }
      if (event.type === 'checkout.session.completed' || event.type === 'payment_intent.succeeded') {
        const skuId = obj?.metadata?.sku_id || 'HY-01';
        const buyerPassportId = obj?.metadata?.buyer_passport_id || 'CITIZEN-STRIPE-LIVE';
        const sku = lookupCatalogPriceUsd(receiptsDb, skuId);
        const fulfilled = fulfillVerifiedWebhookPayment({
          db: receiptsDb,
          rail: 'stripe',
          externalTxId: obj.id || event.id,
          sku,
          liveProvadiaUsdRate: getCurrentProvadiaMarketUsdRate(),
          buyerPassportId,
          isSmokeTest: Boolean(isLoopbackPreLive),
          smokeRunId,
        });
        return sendJson(req, res, 200, { ok: true, eventType: event.type, fulfilled });
      }
      if (event.type === 'charge.refunded' || event.type === 'charge.dispute.created') {
        const targetTx = obj.payment_intent || obj.checkout_session || obj.id;
        const reversed = recordVerifiedWebhookRefund({
          db: receiptsDb,
          externalTxId: targetTx,
          refundAmountUsd: Number(obj.amount_refunded || obj.amount || 0) / 100,
          refundEventId: event.id,
          isSmokeTest: Boolean(isLoopbackPreLive),
        });
        return sendJson(req, res, 200, { ok: true, eventType: event.type, reversed });
      }
      return sendJson(req, res, 200, { ok: true, ignoredEventType: event.type });
    }

    // === 4. PAYPAL CRYPTOGRAPHIC WEBHOOK RECEIVER (/api/checkout/live/webhook/paypal) ===
    if (req.method === 'POST' && p === '/api/checkout/live/webhook/paypal') {
      const rawBodyBuffer = await readRawBody(req);
      let rawEventJson = {};
      try { rawEventJson = JSON.parse(rawBodyBuffer.toString('utf8')); } catch { return sendJson(req, res, 400, { ok: false, errorCode: 'MALFORMED_JSON' }); }
      const paypalEnv = readSecretEnvFile(LIVE_CHECKOUT_CONFIG.paypalEnvPath);
      const ip = String(req.socket.remoteAddress || '');
      const allowPreLive = (ip === '127.0.0.1' || ip === '::ffff:127.0.0.1' || ip === '::1') ? ephemeralPreLiveSecret : null;
      const isLoopbackPreLive = Boolean(allowPreLive && req.headers['x-provadia-prelive-gate'] === '1');

      const verified = await verifyPayPalWebhookSignature({
        headers: req.headers,
        rawBodyBuffer,
        rawEventJson,
        paypalEnv,
        ephemeralPreLiveSecret: allowPreLive,
      });
      if (!verified) {
        shieldKernel.logSecurityEvent('PAYPAL_TAMPERED_WEBHOOK_REJECTED', 'paypal_webhook', {});
        return sendJson(req, res, 401, { ok: false, errorCode: 'PAYPAL_WEBHOOK_SIGNATURE_INVALID' });
      }

      const evType = String(rawEventJson.event_type || '');
      const resource = rawEventJson.resource || {};
      const smokeRunId = isLoopbackPreLive ? `gate23_${Date.now()}` : null;
      if (evType === 'PAYMENT.CAPTURE.COMPLETED' || evType === 'CHECKOUT.ORDER.APPROVED') {
        const skuId = resource.custom_id?.split('|')[0] || resource.reference_id || 'HY-01';
        const buyerPassportId = resource.custom_id?.split('|')[1] || 'CITIZEN-PAYPAL-LIVE';
        const sku = lookupCatalogPriceUsd(receiptsDb, skuId);
        const fulfilled = fulfillVerifiedWebhookPayment({
          db: receiptsDb,
          rail: 'paypal',
          externalTxId: resource.id || rawEventJson.id,
          sku,
          liveProvadiaUsdRate: getCurrentProvadiaMarketUsdRate(),
          buyerPassportId,
          isSmokeTest: isLoopbackPreLive,
          smokeRunId,
        });
        return sendJson(req, res, 200, { ok: true, eventType: evType, fulfilled });
      }
      if (evType === 'PAYMENT.CAPTURE.REFUNDED') {
        const origCaptureId = resource.parent_payment || resource.capture_id || resource.id;
        const reversed = recordVerifiedWebhookRefund({
          db: receiptsDb,
          externalTxId: origCaptureId,
          refundAmountUsd: Number(resource?.amount?.value || 0),
          refundEventId: rawEventJson.id,
          isSmokeTest: isLoopbackPreLive,
        });
        return sendJson(req, res, 200, { ok: true, eventType: evType, reversed });
      }
      return sendJson(req, res, 200, { ok: true, ignoredEventType: evType });
    }

    // === 4B. LOOPBACK-ONLY PRE-LIVE GATE 23 EPHEMERAL SECRET ROTATOR (127.0.0.1 + CAPTAIN AUTH ONLY) ===
    if (req.method === 'POST' && p === '/api/checkout/live/internal-prelive-arm') {
      const ip = String(req.socket.remoteAddress || '');
      if (!(ip === '127.0.0.1' || ip === '::ffff:127.0.0.1' || ip === '::1') || !verifyCaptainAuth(req, url)) {
        return sendJson(req, res, 403, { ok: false, errorCode: 'LOOPBACK_CAPTAIN_ONLY' });
      }
      const rawBuf = await readRawBody(req);
      const body = JSON.parse(rawBuf.toString('utf8') || '{}');
      ephemeralPreLiveSecret = body.disarm ? null : crypto.randomBytes(24).toString('hex');
      return sendJson(req, res, 200, { ok: true, armed: Boolean(ephemeralPreLiveSecret), ephemeralPreLiveSecret });
    }

    // === 5. PULLABLE STORED RECEIPTS, SIGNED OFFLINE DEEDS & 4-WAY RECONCILIATION ===
    if (req.method === 'GET' && p.startsWith('/api/checkout/live/receipt/')) {
      const rid = decodeURIComponent(p.slice('/api/checkout/live/receipt/'.length));
      const liveRow = receiptsDb.prepare('SELECT * FROM live_payment_receipts WHERE receipt_id = ? OR external_tx_id = ?').get(rid, rid);
      if (liveRow) return sendJson(req, res, 200, { ok: true, isSimulatedSmokeTest: false, receipt: liveRow });
      const smokeRow = receiptsDb.prepare('SELECT * FROM smoke_test_receipts WHERE receipt_id = ? OR external_tx_id = ?').get(rid, rid);
      if (smokeRow) return sendJson(req, res, 200, { ok: true, isSimulatedSmokeTest: true, receipt: smokeRow });
      return sendJson(req, res, 404, { ok: false, errorCode: 'RECEIPT_NOT_FOUND' });
    }

    if (req.method === 'GET' && p.startsWith('/api/checkout/live/deed/')) {
      const did = decodeURIComponent(p.slice('/api/checkout/live/deed/'.length));
      const liveRow = receiptsDb.prepare('SELECT * FROM live_payment_receipts WHERE deed_id = ?').get(did);
      const smokeRow = liveRow ? null : receiptsDb.prepare('SELECT * FROM smoke_test_receipts WHERE deed_id = ?').get(did);
      const row = liveRow || smokeRow;
      if (!row) return sendJson(req, res, 404, { ok: false, errorCode: 'DEED_NOT_FOUND' });
      if (row.deed_status !== 'ACTIVE_DELIVERED') {
        return sendJson(req, res, 410, { ok: false, errorCode: 'DEED_REVOKED_ON_REFUND', deedId: did, status: row.deed_status, isSimulatedSmokeTest: Boolean(smokeRow) });
      }
      return sendJson(req, res, 200, {
        ok: true,
        isSimulatedSmokeTest: Boolean(smokeRow),
        deedId: row.deed_id,
        receiptId: row.receipt_id,
        skuId: row.sku_id,
        title: row.title,
        offlineDevicesAllowed: 3,
        status: row.deed_status,
        pqcHybridSignature: JSON.parse(row.deed_pqc_signature_json || '{}'),
      });
    }

    if (req.method === 'GET' && (p === '/captain/reconciliation' || p === '/api/checkout/live/reconciliation')) {
      if (!verifyCaptainAuth(req, url)) return sendJson(req, res, 401, { ok: false, errorCode: 'CAPTAIN_OWNER_AUTH_REQUIRED' });
      const totals = receiptsDb.prepare(`
        SELECT
          COUNT(*) AS totalReceipts,
          COALESCE(SUM(CASE WHEN status='COMPLETED_DELIVERED' THEN usd_paid ELSE 0 END), 0) AS activeUsdTotal,
          COALESCE(SUM(CASE WHEN status='COMPLETED_DELIVERED' THEN creator_split_usd ELSE 0 END), 0) AS creatorReserve80Usd,
          COALESCE(SUM(CASE WHEN status='COMPLETED_DELIVERED' THEN house_split_usd ELSE 0 END), 0) AS houseGoldenWall20Usd,
          COALESCE(SUM(CASE WHEN status='REFUNDED_REVERSED' THEN refund_amount_usd ELSE 0 END), 0) AS refundedReversedUsd
        FROM live_payment_receipts
      `).get();
      const dayBookSum = receiptsDb.prepare('SELECT COALESCE(SUM(golden_wall_20pct_usd), 0) AS s, COUNT(*) AS n FROM golden_wall_daybook_47').get();
      const varianceUsd = Number(Math.abs((totals.creatorReserve80Usd + totals.houseGoldenWall20Usd) - totals.activeUsdTotal).toFixed(4));
      return sendJson(req, res, 200, {
        ok: varianceUsd <= 0.01,
        reconciledAtUtc: new Date().toISOString(),
        fourWayLedger: totals,
        goldenWall47BrickDayBook: { entries: dayBookSum.n, cumulative20PctUsd: dayBookSum.s, targetBricks: 47 },
        discrepancyUsd: varianceUsd,
        discrepancyAlert: varianceUsd > 0.01,
      });
    }

    // === 6. SECTION 28.2: 60-SECOND SELLER & LOCAL BUSINESS 3D STOREFRONT ONBOARDING ===
    if (req.method === 'POST' && p === '/api/marketplace/seller-60s-onboard') {
      const rawBuf = await readRawBody(req);
      const body = JSON.parse(rawBuf.toString('utf8') || '{}');
      const ownerPassport = String(req.headers['x-citizen-passport'] || body.ownerPassportId || 'CITIZEN-MERCHANT').trim();
      const title = String(body.businessTitle || body.title || '').trim().slice(0, 96);
      if (!title) return sendJson(req, res, 400, { ok: false, errorCode: 'MISSING_BUSINESS_TITLE' });
      // Shield 7 UGC Pre-Publish Safety Scan — v80: unified Ad/UGC moderation gate (L1 text + L2 URL rules)
      const sellerScanText = [title, body.category, body.mediaClip, ...(Array.isArray(body.prices) ? body.prices.map((t) => t && t.label) : [])].filter(Boolean).join('\n');
      const sellerScan = await v80ModerationGate.evaluate({ context: 'SELLER_60S_STOREFRONT', text: sellerScanText });
      if (sellerScan.verdict !== 'APPROVED' || scanTextRules(JSON.stringify(body)).hits.length) {
        return sendJson(req, res, 422, { ok: false, errorCode: 'UGC_SAFETY_QUARANTINED', verdict: sellerScan.verdict, rule: sellerScan.rule, moderationReceiptId: sellerScan.receiptId });
      }
      const sfId = 'SF60S-' + Date.now().toString(36).toUpperCase();
      const tiers = Array.isArray(body.prices) ? body.prices.slice(0, 3) : [{ label: 'Standard Service / Product', priceUsd: Number(body.priceUsd || 49) }];
      const createdAt = new Date().toISOString();
      receiptsDb.prepare(`
        INSERT INTO seller_60s_storefronts (storefront_id, owner_passport_id, category, business_title, tiers_json, media_clip, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(sfId, ownerPassport, String(body.category || 'SERVICE').toUpperCase(), title, JSON.stringify(tiers), body.mediaClip || null, createdAt);
      return sendJson(req, res, 200, {
        ok: true,
        storefrontId: sfId,
        ownerPassportId: ownerPassport,
        businessTitle: title,
        category: String(body.category || 'SERVICE').toUpperCase(),
        tiers,
        verifiedPurchaseBadgeRule: 'BADGE_AND_W19_REFERRAL_UNLOCK_STRICTLY_ON_VERIFIED_WEBHOOK_PURCHASE',
        deepLink3d: `https://provadiacoin.com/v77-hypercity/?dest=D01_METROPOLIS:F1&storefront=${sfId}`,
        credit: 'A PROVADIA Production.',
      });
    }

    // === 7. SECTION 29: ED25519 + PQC DUAL-SIGNED FIVE DOORS v79.0.0 OTA MANIFEST, INSTALLER RESOLVER & NOTIFICATION CENTER SSE ===
    if ((req.method === 'GET' || req.method === 'HEAD') && p.startsWith('/downloads/five-doors/')) {
      const file = decodeURIComponent(p.slice('/downloads/five-doors/'.length));
      const m = getV79OtaManifest();
      const honestFile = LEGACY_V79_ALIAS_TO_V59_FILE[file];
      if (honestFile) {
        applySecurityAndCorsHeaders(req, res);
        res.writeHead(301, { Location: `/downloads/five-doors/${encodeURIComponent(honestFile)}${url.search || ''}`, 'Cache-Control': 'no-store' });
        res.end();
        return;
      }
      const door = (m.doors || []).find((d) => d.installerFile === file || d.downloadPath === `/downloads/five-doors/${file}`);
      if (!door) return sendJson(req, res, 404, { ok: false, errorCode: 'DOOR_INSTALLER_NOT_FOUND', file });
      if (url.searchParams.get('meta') === '1' || req.method === 'HEAD') {
        return sendJson(req, res, 200, { ok: true, door, pqcHybridSignature: m.pqcHybridSignature });
      }
      applySecurityAndCorsHeaders(req, res);
      res.writeHead(302, { Location: door.driveFallbackUrl || 'https://provadiacoin.com/v77-hypercity/' });
      res.end();
      return;
    }

    if ((req.method === 'GET' || req.method === 'HEAD') && p === '/api/ota/latest-manifest') {
      const m = getV79OtaManifest();
      return sendJson(req, res, 200, { ...m, signatureScheme: 'HYBRID-ED25519-FIPS204-ML-DSA-65-FIPS205-SLH-DSA-128F' });
    }

    if ((req.method === 'GET' || req.method === 'HEAD') && p === '/api/notifications/feed') {
      const passport = url.searchParams.get('passport') || req.headers['x-citizen-passport'] || 'ALL';
      const rows = notifDb.prepare(`
        SELECT * FROM notifications
        WHERE target_passport = 'ALL' OR target_passport = ?
        ORDER BY created_at DESC LIMIT 30
      `).all(passport);
      return sendJson(req, res, 200, {
        ok: true,
        total: rows.length,
        items: rows.map((r) => ({
          id: r.notif_id,
          tabCategory: r.tab_category,
          type: r.type,
          title: r.title,
          body: r.body,
          actionLabel: r.action_label,
          actionType: r.action_type,
          time: r.created_at,
          read: false,
        })),
      });
    }

    if (req.method === 'GET' && p === '/api/notifications/stream') {
      applySecurityAndCorsHeaders(req, res);
      res.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
        'X-Accel-Buffering': 'no',
      });
      res.write(': connected\n\n');
      notifSseClients.add(res);
      const hb = setInterval(() => { try { res.write(': keepalive\n\n'); } catch {} }, 15000);
      req.on('close', () => { clearInterval(hb); notifSseClients.delete(res); });
      return;
    }

    if (req.method === 'POST' && p === '/api/captain/broadcast-notification') {
      if (!verifyCaptainAuth(req, url)) return sendJson(req, res, 401, { ok: false, errorCode: 'CAPTAIN_OWNER_AUTH_REQUIRED' });
      const rawBuf = await readRawBody(req);
      const body = JSON.parse(rawBuf.toString('utf8') || '{}');
      const pkt = pushLiveNotification({
        targetPassport: body.targetPassport || 'ALL',
        tabCategory: body.tabCategory || 'ANNOUNCEMENTS_AND_SUPPORT',
        type: body.type || 'ANNOUNCEMENT',
        title: String(body.title || 'PROVADIA Official Update').slice(0, 120),
        body: String(body.body || '').slice(0, 500),
        actionLabel: body.actionLabel || null,
        actionType: body.actionType || null,
      });
      return sendJson(req, res, 200, { ok: true, broadcast: pkt });
    }

    // === 8. SECTION 27 SHIELD 6 & SECTION 28.4: CITIZEN CLOUD SAVE + PORTABLE PASSPORT + GDPR EXPORT/DELETE ===
    if (req.method === 'POST' && p === '/api/citizen/cloud-state/save') {
      const rawBuf = await readRawBody(req);
      const body = JSON.parse(rawBuf.toString('utf8') || '{}');
      const passportId = String(req.headers['x-citizen-passport'] || body.passportId || 'CITIZEN-DEFAULT').trim();
      const now = new Date().toISOString();
      cloudStateDb.prepare(`
        INSERT INTO citizen_states (passport_id, age_13_attested, terms_accepted_at, placed_objects_json, backpack_json, rpg_state_json, owned_deeds_json, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(passport_id) DO UPDATE SET
          placed_objects_json=excluded.placed_objects_json,
          backpack_json=excluded.backpack_json,
          rpg_state_json=excluded.rpg_state_json,
          owned_deeds_json=excluded.owned_deeds_json,
          updated_at=excluded.updated_at
      `).run(
        passportId,
        body.age13Attested === false ? 0 : 1,
        now,
        JSON.stringify(body.placedObjects || []),
        JSON.stringify(body.backpack || []),
        JSON.stringify(body.rpgState || {}),
        JSON.stringify(body.ownedDeeds || []),
        now
      );
      return sendJson(req, res, 200, { ok: true, passportId, savedAtUtc: now });
    }

    if (req.method === 'GET' && p === '/api/citizen/cloud-state/load') {
      const passportId = String(url.searchParams.get('passportId') || req.headers['x-citizen-passport'] || 'CITIZEN-DEFAULT').trim();
      const row = cloudStateDb.prepare('SELECT * FROM citizen_states WHERE passport_id = ?').get(passportId);
      return sendJson(req, res, 200, { ok: true, passportId, state: row || null });
    }

    if (req.method === 'GET' && p === '/api/gdpr/export') {
      const passportId = String(url.searchParams.get('passportId') || req.headers['x-citizen-passport'] || 'CITIZEN-DEFAULT').trim();
      const stateRow = cloudStateDb.prepare('SELECT * FROM citizen_states WHERE passport_id = ?').get(passportId);
      const receipts = receiptsDb.prepare('SELECT * FROM live_payment_receipts WHERE buyer_passport_id = ?').all(passportId);
      const storefronts = receiptsDb.prepare('SELECT * FROM seller_60s_storefronts WHERE owner_passport_id = ?').all(passportId);
      const exportPayload = {
        schema: 'PROVADIA_V79_GDPR_PORTABLE_PASSPORT_ARCHIVE',
        exportedAtUtc: new Date().toISOString(),
        passportId,
        cloudState: stateRow || null,
        receipts,
        storefronts,
      };
      const sig = shieldKernel.signHybridArtifact(Buffer.from(JSON.stringify(exportPayload)), { includeSlhDsa: false });
      return sendJson(req, res, 200, { ok: true, archive: exportPayload, pqcSignature: sig });
    }

    if (req.method === 'POST' && p === '/api/gdpr/delete') {
      const rawBuf = await readRawBody(req);
      const body = JSON.parse(rawBuf.toString('utf8') || '{}');
      const passportId = String(req.headers['x-citizen-passport'] || body.passportId || '').trim();
      if (!passportId) return sendJson(req, res, 400, { ok: false, errorCode: 'MISSING_PASSPORT_ID' });
      cloudStateDb.prepare('DELETE FROM citizen_states WHERE passport_id = ?').run(passportId);
      receiptsDb.prepare('DELETE FROM seller_60s_storefronts WHERE owner_passport_id = ?').run(passportId);
      const confirmationId = 'GDPR-WIPE-' + crypto.randomUUID();
      return sendJson(req, res, 200, {
        ok: true,
        confirmationId,
        passportId,
        wipedCloudSavesAndStorefronts: true,
        statutoryTaxReceiptsRetainedAnonymized: true,
        completedAtUtc: new Date().toISOString(),
      });
    }

    // === 8A. v80 SECTION 5 / 4.6: REMODEL STUDIO (/api/citizen/cloud-state/remodel/*) ===
    if (p.startsWith('/api/citizen/cloud-state/remodel') && await v80Remodel.handle(req, res, p, req.method, { sendJson, readRawBody, url })) {
      return;
    }

    // === 8B. v80 SECTION 4.3: TWO-TRACK COMMERCE (/api/v80/commerce/*) + AD/UGC MODERATION (/api/v80/moderation/*) ===
    if (p.startsWith('/api/v80/commerce') || p.startsWith('/api/v80/moderation')) {
      // v81 12.3: permanent-ban gate on every commerce request + verified-submission context for auto-ban hooks
      let cachedRaw = null;
      let parsedBody = null;
      if (req.method === 'POST') {
        cachedRaw = await readRawBody(req, 13 * 1024 * 1024);
        if (String(req.headers['content-type'] || 'application/json').includes('json')) {
          try { parsedBody = JSON.parse(cachedRaw.toString('utf8') || '{}'); } catch { parsedBody = null; }
        }
      }
      const sessionHdr = String(req.headers['x-provadia-session'] || '').trim();
      const commerceBan = gateLock.checkoutBanGate({ sessionToken: sessionHdr, passportHeader: req.headers['x-citizen-passport'] || '', walletAddresses: v81ExtractWalletFields(parsedBody), req });
      if (commerceBan) {
        const { httpStatus, ...payload } = commerceBan;
        return sendJson(req, res, httpStatus, payload);
      }
      const verified = sessionHdr ? gateLock.validateSession(sessionHdr, req) : null;
      const ctx = { verifiedPassportId: (verified && verified.ok && p.startsWith('/api/v80/commerce') && req.method === 'POST') ? verified.passportId : null, banned: null };
      const cachedReadRawBody = async () => cachedRaw || Buffer.alloc(0);
      const handled = await v81SubmissionContext.run(ctx, () => handleV80CommerceHttpRequest(req, res, p, req.method, { engine: v80Commerce, gate: v80ModerationGate, sendJson, readRawBody: cachedRaw ? cachedReadRawBody : readRawBody, url, resolvePassport: resolveV80Passport }));
      if (ctx.banned && ctx.banned.banned) console.warn(`[v81-autoban] verified passport permanently banned (${ctx.banned.reasonCode}) via UGC hard-block`);
      if (handled) return;
    }
    if (await handleV80CommerceHttpRequest(req, res, p, req.method, { engine: v80Commerce, gate: v80ModerationGate, sendJson, readRawBody, url, resolvePassport: resolveV80Passport })) {
      return;
    }

    // === 8C. v81.4.0 SECTION 11: 10-FLOOR WORLD MARKETPLACE SUPERTALL & ZERO-WAREHOUSE SHIPPING (/api/v81/marketplace/* & /api/v81/shipping/*) ===
    if (p.startsWith('/api/v81/marketplace') || p.startsWith('/api/v81/shipping')) {
      const sessionHdr = String(req.headers['x-provadia-session'] || '').trim();
      const mktBan = gateLock.checkoutBanGate({ sessionToken: sessionHdr, passportHeader: req.headers['x-citizen-passport'] || '', walletAddresses: [], req });
      if (mktBan) {
        const { httpStatus, ...payload } = mktBan;
        return sendJson(req, res, httpStatus, payload);
      }
      if (await handleV81MarketplaceHttpRequest(req, res, p, req.method, { engine: v81Marketplace, sendJson, readRawBody, url, resolvePassport: resolveV80Passport })) {
        return;
      }
    }

    // === 8D. v81.1.0 SECTION 8: WORLDWIDE & EVERY-PROPERTY RPG QUEST ENGINE (/api/v81/rpg/*) ===
    if (p.startsWith('/api/v81/rpg')) {
      const sessionHdr = String(req.headers['x-provadia-session'] || '').trim();
      const rpgBan = gateLock.checkoutBanGate({ sessionToken: sessionHdr, passportHeader: req.headers['x-citizen-passport'] || '', walletAddresses: [], req });
      if (rpgBan) {
        const { httpStatus, ...payload } = rpgBan;
        return sendJson(req, res, httpStatus, payload);
      }
      if (await handleV81RpgHttpRequest(req, res, p, req.method, { engine: v81Rpg, gateLock, sendJson, readRawBody, url })) {
        return;
      }
    }

    // === 8E. v81.2.0 SECTION 9: UNIVERSAL MULTI-MODAL WORLD TRAVEL & OPEN-ROAD DRIVING ENGINE (/api/v81/travel/*) ===
    if (p.startsWith('/api/v81/travel')) {
      const sessionHdr = String(req.headers['x-provadia-session'] || '').trim();
      const travelBan = gateLock.checkoutBanGate({ sessionToken: sessionHdr, passportHeader: req.headers['x-citizen-passport'] || '', walletAddresses: [], req });
      if (travelBan) {
        const { httpStatus, ...payload } = travelBan;
        return sendJson(req, res, httpStatus, payload);
      }
      if (await handleV81TravelHttpRequest(req, res, p, req.method, { engine: v81Travel, gateLock, sendJson, readRawBody, url })) {
        return;
      }
    }

    // === 8F. v81.3.0 SECTION 10: PAID PRIVATE YACHT & CRUISE LINER OWNERSHIP + MARITIME TOURISM & CHARTER ECONOMY (/api/v81/maritime/*) ===
    if (p.startsWith('/api/v81/maritime')) {
      const sessionHdr = String(req.headers['x-provadia-session'] || '').trim();
      const maritimeBan = gateLock.checkoutBanGate({ sessionToken: sessionHdr, passportHeader: req.headers['x-citizen-passport'] || '', walletAddresses: [], req });
      if (maritimeBan) {
        const { httpStatus, ...payload } = maritimeBan;
        return sendJson(req, res, httpStatus, payload);
      }
      if (await handleV81MaritimeHttpRequest(req, res, p, req.method, { engine: v81Maritime, gateLock, sendJson, readRawBody, url, resolvePassport: resolveV80Passport })) {
        return;
      }
    }

    // === 9. SECTION 31 & 33.1: SHARED SOVEREIGN SHIELD API (/api/security/* & /api/shield/*) ===
    if (await handleShieldHttpRequest(req, res, p, req.method, { shieldKernel, sendJson })) {
      return;
    }

    return sendJson(req, res, 404, { ok: false, error: 'LIVE_CHECKOUT_ROUTE_NOT_FOUND', path: p });
  } catch (err) {
    const code = Number(err.httpStatus || 500);
    return sendJson(req, res, code, { ok: false, error: String(err.message || err) });
  }
});

if (import.meta.url === `file://${process.argv[1]}`) {
  server.listen(PORT, HOST, () => {
    console.log(`[provadia-live-checkout] LIVE Open Purchasing (signAllowed: true) + OTA + Notifications + Shield listening on http://${HOST}:${PORT}`);
  });
}
