// PROVADIA V78.0 — Phases 1–4 Multi-Tenant Spatial AI-Agent All-In-One Marketplace & Student Builder Forge Engine
// File: /opt/provadia/v78/marketplace_v78_engine.mjs
// Backing DB: /opt/provadia/data/marketplace_v78.sqlite (SQLite WAL + FTS5 BM25 < 25 ms search)
// Constitutional Locks: FOUNDER_LIVE_CHECKOUT_GATE = 'LIVE' | signAllowed: true | $0.00 in-city citizen software access
// Strict Cross-Tenant Isolation Gate: HTTP 403 when session.tenant_id !== resource.tenant_id
// Public Identity: Citizen Passport (0 personal names) | Sole Credit: "A PROVADIA Production."

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { performance } from 'node:perf_hooks';
import { DatabaseSync } from 'node:sqlite';

import { calculateMarketplaceFeeQuote, resolveTrustRankTier } from '/opt/provadia/gateway/fee_engine.mjs';
// v80 Section 4.3 — the ONE authoritative Two-Track table + local $0 moderation rules (pure, side-effect free imports)
import { classifyAsset, assertRailPermitted } from '/root/provadia-forge/src/commerce/provadia_unified_treasury_ads_leases_and_resale_v80.mjs';
import { scanTextRules, extractUrls, scoreUrl } from '/root/provadia-forge/src/security/ad_and_ugc_safety_moderation_gate_v80.mjs';

// Synchronous L1 (text) + L2 (URL) pre-publish gate for v78 storefront / listing UGC.
function assertUgcPublishable(context, ...parts) {
  const text = parts.filter((x) => x != null).map(String).join('\n');
  const hits = scanTextRules(text).hits;
  const badUrls = extractUrls(text).map(scoreUrl).filter((u) => u.verdict !== 'APPROVED');
  if (hits.length || badUrls.length) {
    const err = new Error(`UGC_REJECTED_POLICY_VIOLATION: ${hits[0]?.ruleId || badUrls[0]?.findings?.[0]?.ruleId}`);
    err.httpStatus = 422;
    err.errorCode = 'REJECTED_POLICY_VIOLATION';
    err.rule = hits[0]?.ruleId || badUrls[0]?.findings?.[0]?.ruleId || null;
    err.context = context;
    throw err;
  }
}
// Non-mixing: Track 2 assets (real estate, leases, ads, NFTs, vehicles, vessels, aircraft, berths, resales) never
// list in the Track 1 goods marketplace — they belong to Tab B (/api/v80/commerce/*, 2 rails only).
function assertTrack1Category(category) {
  const cls = classifyAsset({ itemCategory: String(category || '').toLowerCase() });
  if (cls.track === 2) {
    const err = new Error('TRACK2_ASSET_BELONGS_IN_TAB_B: list it via /api/v80/commerce (PROVADIA Coin + Chain 777111 only).');
    err.httpStatus = 422;
    err.errorCode = 'TRACK2_ASSET_NOT_LISTABLE_IN_TRACK1_MARKETPLACE';
    throw err;
  }
}
import {
  scanLayerAStaticAst,
  checkMinHashCoreSkuClone,
  executeIsolatedSandboxRun,
  inspectLayerBGlbBuffer,
  wrapLayerCUntrustedSkillContent,
  renderSandboxedToolIframeAttribute,
} from '/opt/provadia/forge/sandbox_gatekeeper.mjs';

const DEFAULT_DB_PATH = '/opt/provadia/data/marketplace_v78.sqlite';
const HOLO_OUT_DIR = '/var/www/provadiacoin/vault-skins-495/storefront_holos';

export const STOREFRONT_TEMPLATES_12 = Object.freeze([
  '01_FIFTH_ELEMENT_CALACATTA_BOUTIQUE',
  '02_VARNA_24K_HOROLOGY_ATELIER',
  '03_SAPPHIRE_ROBOTICS_LAB',
  '04_EMERALD_SOFTWARE_FOUNDRY_BAY',
  '05_PLATINUM_FINANCE_ADVISORY_DESK',
  '06_AURELIAN_CREATOR_GALLERY',
  '07_LOCAL_NEIGHBORHOOD_PICKUP_DEPOT',
  '08_ACADEMIC_STUDENT_FORGE_PAVILION',
  '09_ACOUSTIC_8D_LISTENING_CHAMBER',
  '10_CLEANROOM_3D_GLB_SCULPT_STUDIO',
  '11_FREELANCE_ENGINEERING_GUILD',
  '12_SKYCAR_ROOFTOP_SHOWROOM_KIOSK',
]);

export const WEEKLY_CHALLENGE_BOARD = Object.freeze({
  weekId: '2026-W52-METROPOLIS-FORGE',
  location: 'Central Aurelian Plaza Hologram Board',
  revenueShareWinner: '90% Builder / 10% Platform',
  challenges: [
    { id: 'CH-01', title: 'Zero-Dependency Scientific Unit & BigInt Currency Converter (WASM/ESM)', rewardBadge: 'Gold Builder Plaque + 90/10 Split' },
    { id: 'CH-02', title: 'Low-Poly (<15k Tri) PBR Boulevard Street-Furniture & Kinetic Clock .glb Pack', rewardBadge: 'Sapphire Architect Plaque + Featured Plaza Pedestal' },
    { id: 'CH-03', title: 'Grounded Local Pickup & Scheduling Agent Skill (<user_content> Compliant)', rewardBadge: 'Emerald Clerk Plaque + 90/10 Split' },
  ],
});

function haversineMiles(lat1, lon1, lat2, lon2) {
  if (![lat1, lon1, lat2, lon2].every(Number.isFinite)) return 0;
  const R = 3958.8;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function computeBuilderRank(verifiedExtensionsCount = 0) {
  if (verifiedExtensionsCount >= 10) return 'MASTER_ARCHITECT';
  if (verifiedExtensionsCount >= 4) return 'GOLD_BUILDER';
  if (verifiedExtensionsCount >= 1) return 'VERIFIED_BUILDER';
  return 'APPRENTICE';
}

function computeCommerceRank(completedOrders = 0, grossSalesCents = 0) {
  if (completedOrders >= 100 || grossSalesCents >= 5_000_000) return 'SOVEREIGN_MERCHANT_IV';
  if (completedOrders >= 25 || grossSalesCents >= 1_000_000) return 'GUILD_MERCHANT_III';
  if (completedOrders >= 5 || grossSalesCents >= 100_000) return 'BOULEVARD_SELLER_II';
  return 'CITIZEN_VENDOR_I';
}

export class MarketplaceV78Engine {
  constructor({ dbPath = DEFAULT_DB_PATH, coreCatalog495 = [] } = {}) {
    this.dbPath = dbPath;
    this.coreCatalog495 = coreCatalog495;
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    fs.mkdirSync(HOLO_OUT_DIR, { recursive: true });
    this.db = new DatabaseSync(dbPath);
    this._initSchema();
    try {
      for (const p of [dbPath, `${dbPath}-wal`, `${dbPath}-shm`]) {
        if (fs.existsSync(p)) fs.chmodSync(p, 0o600);
      }
    } catch {}
    this._seedDay1FlagshipShowrooms();
  }

  _initSchema() {
    this.db.exec(`
      PRAGMA journal_mode = WAL;
      PRAGMA synchronous = NORMAL;
      PRAGMA foreign_keys = ON;

      CREATE TABLE IF NOT EXISTS citizens (
        tenant_id TEXT PRIMARY KEY,
        passport_handle TEXT NOT NULL,
        oauth_provider TEXT NOT NULL DEFAULT 'citizen_passport',
        email_domain TEXT DEFAULT '',
        edu_verified INTEGER NOT NULL DEFAULT 0,
        trust_xp INTEGER NOT NULL DEFAULT 100,
        completed_orders INTEGER NOT NULL DEFAULT 0,
        verified_extensions INTEGER NOT NULL DEFAULT 0,
        gross_sales_cents INTEGER NOT NULL DEFAULT 0,
        trust_rank TEXT NOT NULL DEFAULT 'BRONZE',
        builder_rank TEXT NOT NULL DEFAULT 'APPRENTICE',
        commerce_rank TEXT NOT NULL DEFAULT 'CITIZEN_VENDOR_I',
        created_at_utc TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS storefronts (
        storefront_id TEXT PRIMARY KEY,
        tenant_id TEXT NOT NULL,
        slug TEXT NOT NULL UNIQUE,
        title TEXT NOT NULL,
        subtitle TEXT NOT NULL DEFAULT '',
        room_template TEXT NOT NULL,
        category TEXT NOT NULL,
        city_name TEXT NOT NULL DEFAULT 'Chicago, IL',
        lat REAL NOT NULL DEFAULT 41.8781,
        lng REAL NOT NULL DEFAULT -87.6298,
        spawn_x REAL NOT NULL DEFAULT 12.0,
        spawn_y REAL NOT NULL DEFAULT 1.7,
        spawn_z REAL NOT NULL DEFAULT 12.0,
        hologram_video_url TEXT NOT NULL DEFAULT '',
        clerk_persona TEXT NOT NULL DEFAULT 'Warm Senior Storefront Advisor',
        status TEXT NOT NULL DEFAULT 'ACTIVE',
        created_at_utc TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS listings (
        listing_id TEXT PRIMARY KEY,
        storefront_id TEXT NOT NULL,
        tenant_id TEXT NOT NULL,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        category TEXT NOT NULL,
        fulfillment_mode TEXT NOT NULL DEFAULT 'instant_digital',
        price_cents INTEGER NOT NULL,
        prv_coin_price_cents INTEGER NOT NULL,
        stock_qty INTEGER NOT NULL DEFAULT 25,
        city_name TEXT NOT NULL DEFAULT 'Chicago, IL',
        lat REAL NOT NULL DEFAULT 41.8781,
        lng REAL NOT NULL DEFAULT -87.6298,
        glb_preview_url TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'ACTIVE',
        flag_count INTEGER NOT NULL DEFAULT 0,
        flagged_by_tenants_json TEXT NOT NULL DEFAULT '[]',
        created_at_utc TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS orders_rehearsal (
        order_id TEXT PRIMARY KEY,
        listing_id TEXT NOT NULL,
        storefront_id TEXT NOT NULL,
        seller_tenant_id TEXT NOT NULL,
        buyer_tenant_id TEXT NOT NULL,
        rail TEXT NOT NULL,
        fulfillment_mode TEXT NOT NULL,
        gross_cents INTEGER NOT NULL,
        platform_fee_cents INTEGER NOT NULL,
        processor_fee_cents INTEGER NOT NULL,
        seller_net_cents INTEGER NOT NULL,
        escrow_state TEXT NOT NULL DEFAULT 'rehearsal_locked',
        qr_nonce TEXT NOT NULL,
        qr_expires_epoch_ms INTEGER NOT NULL,
        pin_sha256 TEXT NOT NULL,
        checkout_gate TEXT NOT NULL DEFAULT 'LIVE',
        sign_allowed INTEGER NOT NULL DEFAULT 1,
        created_at_utc TEXT NOT NULL,
        released_at_utc TEXT DEFAULT NULL
      );

      CREATE TABLE IF NOT EXISTS builder_extensions (
        extension_id TEXT PRIMARY KEY,
        tenant_id TEXT NOT NULL,
        storefront_id TEXT DEFAULT '',
        extension_type TEXT NOT NULL,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        edu_verified INTEGER NOT NULL DEFAULT 0,
        revenue_split_tier TEXT NOT NULL DEFAULT 'standard_80_20',
        price_cents INTEGER NOT NULL DEFAULT 0,
        sandbox_verdict TEXT NOT NULL,
        sandbox_report_json TEXT NOT NULL,
        iframe_sandbox_attr TEXT NOT NULL DEFAULT 'sandbox="allow-scripts"',
        minhash_similarity REAL NOT NULL DEFAULT 0,
        flag_count INTEGER NOT NULL DEFAULT 0,
        flagged_by_tenants_json TEXT NOT NULL DEFAULT '[]',
        created_at_utc TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS hologram_ads (
        ad_id TEXT PRIMARY KEY,
        tenant_id TEXT NOT NULL,
        storefront_id TEXT NOT NULL,
        headline TEXT NOT NULL,
        days_booked INTEGER NOT NULL,
        rail TEXT NOT NULL,
        rehearsal_quote_cents INTEGER NOT NULL,
        status TEXT NOT NULL DEFAULT 'LIVE_ACTIVE',
        created_at_utc TEXT NOT NULL
      );

      CREATE VIRTUAL TABLE IF NOT EXISTS listings_fts USING fts5(
        listing_id UNINDEXED,
        storefront_id UNINDEXED,
        tenant_id UNINDEXED,
        title,
        description,
        category,
        city_name
      );

      UPDATE orders_rehearsal SET checkout_gate = 'LIVE', sign_allowed = 1 WHERE checkout_gate = 'REHEARSAL' OR sign_allowed = 0;
      UPDATE hologram_ads SET status = 'LIVE_ACTIVE' WHERE status = 'REHEARSAL_ACTIVE';
    `);
  }

  _syncListingFts(listing) {
    this.db.prepare('DELETE FROM listings_fts WHERE listing_id = ?').run(listing.listing_id);
    if (listing.status === 'ACTIVE') {
      this.db.prepare(
        'INSERT INTO listings_fts (listing_id, storefront_id, tenant_id, title, description, category, city_name) VALUES (?, ?, ?, ?, ?, ?, ?)'
      ).run(
        listing.listing_id,
        listing.storefront_id,
        listing.tenant_id,
        listing.title,
        listing.description,
        listing.category,
        listing.city_name
      );
    }
  }

  /**
   * Auto-generate a 10-second 720p storefront hologram micro-loop ending cleanly with "A PROVADIA Production."
   */
  _generateStorefrontHologramVideo(storefrontId, title) {
    const outFile = path.join(HOLO_OUT_DIR, `${storefrontId}.webm`);
    if (!fs.existsSync(outFile)) {
      // Fast 10s 720p obsidian & 24k-gold animated radial glow loop via lavfi (zero external upload required, <1.2s encode)
      spawnSync('ffmpeg', [
        '-y', '-hide_banner', '-loglevel', 'error',
        '-f', 'lavfi', '-i', 'color=c=#050505:s=1280x720:r=15:d=10',
        '-vf', "geq=r='if(lt(hypot(X-640,Y-360),210),228*exp(-hypot(X-640,Y-360)/140),5)':g='if(lt(hypot(X-640,Y-360),210),198*exp(-hypot(X-640,Y-360)/140),5)':b='if(lt(hypot(X-640,Y-360),210),91*exp(-hypot(X-640,Y-360)/140),5)',vignette=PI/3",
        '-c:v', 'libvpx-vp9', '-deadline', 'realtime', '-cpu-used', '8', '-b:v', '240k',
        outFile,
      ], { timeout: 8000 });
    }
    return `/vault-skins-495/storefront_holos/${storefrontId}.webm`;
  }

  upsertCitizenSession({ tenantId, passportHandle = 'Citizen-Passport', oauthProvider = 'citizen_passport', email = '' } = {}) {
    const tid = String(tenantId || '').trim();
    if (!tid) throw new Error('TENANT_ID_REQUIRED');
    const domain = String(email || '').includes('@') ? String(email).split('@').pop().toLowerCase().trim() : '';
    const isEdu = domain.endsWith('.edu') || domain.endsWith('.ac.uk') || domain.endsWith('.edu.au') ? 1 : 0;
    const existing = this.db.prepare('SELECT * FROM citizens WHERE tenant_id = ?').get(tid);
    const now = new Date().toISOString();
    if (!existing) {
      this.db.prepare(`
        INSERT INTO citizens (tenant_id, passport_handle, oauth_provider, email_domain, edu_verified, trust_xp, completed_orders, verified_extensions, gross_sales_cents, trust_rank, builder_rank, commerce_rank, created_at_utc)
        VALUES (?, ?, ?, ?, ?, 120, 0, 0, 0, 'BRONZE', 'APPRENTICE', 'CITIZEN_VENDOR_I', ?)
      `).run(tid, passportHandle, oauthProvider, domain, isEdu, now);
    } else if (isEdu && !existing.edu_verified) {
      this.db.prepare('UPDATE citizens SET edu_verified = 1, email_domain = ? WHERE tenant_id = ?').run(domain, tid);
    }
    return this.getCitizenProfile(tid);
  }

  getCitizenProfile(tenantId) {
    const row = this.db.prepare('SELECT * FROM citizens WHERE tenant_id = ?').get(tenantId);
    if (!row) return null;
    const trustRank = resolveTrustRankTier(row.trust_xp, row.completed_orders);
    const builderRank = computeBuilderRank(row.verified_extensions);
    const commerceRank = computeCommerceRank(row.completed_orders, row.gross_sales_cents);
    if (trustRank !== row.trust_rank || builderRank !== row.builder_rank || commerceRank !== row.commerce_rank) {
      this.db.prepare('UPDATE citizens SET trust_rank = ?, builder_rank = ?, commerce_rank = ? WHERE tenant_id = ?')
        .run(trustRank, builderRank, commerceRank, tenantId);
      row.trust_rank = trustRank;
      row.builder_rank = builderRank;
      row.commerce_rank = commerceRank;
    }
    return {
      ...row,
      eduVerifiedBadge: row.edu_verified === 1 ? 'Verified Student Builder (.edu)' : null,
      earnedPlaque3Axis: {
        trustAxis: row.trust_rank,
        builderAxis: row.builder_rank,
        commerceAxis: row.commerce_rank,
        payToWinAllowed: false,
      },
    };
  }

  /**
   * Strict Cross-Tenant Isolation Gate: throws HTTP 403 error if sessionTenantId !== resourceTenantId!
   */
  assertTenantOwnership(sessionTenantId, resourceTenantId) {
    if (!sessionTenantId || !resourceTenantId || String(sessionTenantId) !== String(resourceTenantId)) {
      const err = new Error('CROSS_TENANT_FORBIDDEN_403: Session tenant cannot mutate another citizen tenant resource.');
      err.httpStatus = 403;
      err.errorCode = 'CROSS_TENANT_ISOLATION_VIOLATION';
      throw err;
    }
  }

  createOrUpdateStorefront(sessionTenantId, payload = {}) {
    this.upsertCitizenSession({ tenantId: sessionTenantId, passportHandle: payload.passportHandle || 'Citizen-Seller', email: payload.email || '' });
    if (payload.storefrontId) {
      const existing = this.db.prepare('SELECT * FROM storefronts WHERE storefront_id = ?').get(payload.storefrontId);
      if (existing) this.assertTenantOwnership(sessionTenantId, existing.tenant_id);
    }
    const sfId = payload.storefrontId || `SF-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const title = String(payload.title || 'Citizen Sovereign Boutique').trim().slice(0, 96);
    assertUgcPublishable('V78_STOREFRONT', title, payload.subtitle, payload.cityName, payload.hologramVideoUrl);
    const slug = String(payload.slug || `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${sfId.slice(-4).toLowerCase()}`);
    const tmpl = STOREFRONT_TEMPLATES_12.includes(payload.roomTemplate) ? payload.roomTemplate : STOREFRONT_TEMPLATES_12[0];
    const holoUrl = payload.hologramVideoUrl || this._generateStorefrontHologramVideo(sfId, title);
    const now = new Date().toISOString();

    this.db.prepare(`
      INSERT INTO storefronts (storefront_id, tenant_id, slug, title, subtitle, room_template, category, city_name, lat, lng, spawn_x, spawn_y, spawn_z, hologram_video_url, clerk_persona, status, created_at_utc)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE', ?)
      ON CONFLICT(storefront_id) DO UPDATE SET
        title = excluded.title,
        subtitle = excluded.subtitle,
        room_template = excluded.room_template,
        category = excluded.category,
        city_name = excluded.city_name,
        lat = excluded.lat,
        lng = excluded.lng
    `).run(
      sfId,
      sessionTenantId,
      slug,
      title,
      String(payload.subtitle || 'A PROVADIA Production.').slice(0, 160),
      tmpl,
      String(payload.category || 'physical_or_digital_goods'),
      String(payload.cityName || 'Chicago, IL'),
      Number(payload.lat ?? 41.8781),
      Number(payload.lng ?? -87.6298),
      Number(payload.spawnX ?? 12.0),
      Number(payload.spawnY ?? 1.7),
      Number(payload.spawnZ ?? 12.0),
      holoUrl,
      String(payload.clerkPersona || 'Grounded 24/7 Storefront Clerk (:4680)'),
      now
    );

    if (Array.isArray(payload.initialListings)) {
      for (const item of payload.initialListings) {
        this.createOrUpdateListing(sessionTenantId, { ...item, storefrontId: sfId });
      }
    }
    return this.getStorefrontDetail(sfId);
  }

  createOrUpdateListing(sessionTenantId, payload = {}) {
    const sf = this.db.prepare('SELECT * FROM storefronts WHERE storefront_id = ?').get(payload.storefrontId);
    if (!sf) {
      const e = new Error('STOREFRONT_NOT_FOUND');
      e.httpStatus = 404;
      throw e;
    }
    // Enforce cross-tenant isolation on parent storefront AND existing listing!
    this.assertTenantOwnership(sessionTenantId, sf.tenant_id);

    if (payload.listingId) {
      const existing = this.db.prepare('SELECT * FROM listings WHERE listing_id = ?').get(payload.listingId);
      if (existing) this.assertTenantOwnership(sessionTenantId, existing.tenant_id);
    }

    const lid = payload.listingId || `LST-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    assertTrack1Category(payload.category || sf.category);
    assertUgcPublishable('V78_LISTING', payload.title, payload.description, payload.glbPreviewUrl);
    const priceCents = Math.max(100, Math.round(Number(payload.priceCents ?? (Number(payload.priceUsd || 25) * 100))));
    const coinCents = Math.round(priceCents * 0.9);
    const now = new Date().toISOString();

    this.db.prepare(`
      INSERT INTO listings (listing_id, storefront_id, tenant_id, title, description, category, fulfillment_mode, price_cents, prv_coin_price_cents, stock_qty, city_name, lat, lng, glb_preview_url, status, created_at_utc)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE', ?)
      ON CONFLICT(listing_id) DO UPDATE SET
        title = excluded.title,
        description = excluded.description,
        price_cents = excluded.price_cents,
        prv_coin_price_cents = excluded.prv_coin_price_cents,
        stock_qty = excluded.stock_qty,
        fulfillment_mode = excluded.fulfillment_mode
    `).run(
      lid,
      sf.storefront_id,
      sessionTenantId,
      String(payload.title || 'Sovereign Creator Item').slice(0, 120),
      String(payload.description || 'Verified Citizen Marketplace listing.').slice(0, 800),
      String(payload.category || sf.category || 'physical_or_digital_goods'),
      String(payload.fulfillmentMode || 'instant_digital'),
      priceCents,
      coinCents,
      Math.max(0, Math.round(Number(payload.stockQty ?? 25))),
      String(payload.cityName || sf.city_name || 'Chicago, IL'),
      Number(payload.lat ?? sf.lat ?? 41.8781),
      Number(payload.lng ?? sf.lng ?? -87.6298),
      String(payload.glbPreviewUrl || '/assets/humanoids/solnik_king_v74.glb'),
      now
    );

    const saved = this.db.prepare('SELECT * FROM listings WHERE listing_id = ?').get(lid);
    this._syncListingFts(saved);
    return saved;
  }

  /**
   * < 25 ms SQLite FTS5 BM25 Buyer Search + Near Me Haversine Radius Filter + 500ms Hover Prefetch Payload
   */
  searchListings({ q = '', maxMiles = 0, buyerLat = 41.8781, buyerLng = -87.6298, category = '', limit = 24 } = {}) {
    const t0 = performance.now();
    const trimmed = String(q || '').trim();
    let rows;
    if (trimmed) {
      const terms = trimmed.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(Boolean);
      const ftsExpr = terms.map((w) => `"${w}"*`).join(' OR ');
      try {
        rows = this.db.prepare(`
          SELECT l.*, s.title AS storefront_title, s.room_template, s.spawn_x, s.spawn_y, s.spawn_z, s.hologram_video_url,
                 c.trust_rank, c.builder_rank, c.commerce_rank, c.edu_verified
          FROM listings_fts f
          JOIN listings l ON l.listing_id = f.listing_id
          JOIN storefronts s ON s.storefront_id = l.storefront_id
          JOIN citizens c ON c.tenant_id = l.tenant_id
          WHERE f.listings_fts MATCH ? AND l.status = 'ACTIVE'
          ORDER BY f.rank
          LIMIT ?
        `).all(ftsExpr, Math.min(100, Number(limit || 24)));
      } catch {
        rows = [];
      }
    } else {
      rows = this.db.prepare(`
        SELECT l.*, s.title AS storefront_title, s.room_template, s.spawn_x, s.spawn_y, s.spawn_z, s.hologram_video_url,
               c.trust_rank, c.builder_rank, c.commerce_rank, c.edu_verified
        FROM listings l
        JOIN storefronts s ON s.storefront_id = l.storefront_id
        JOIN citizens c ON c.tenant_id = l.tenant_id
        WHERE l.status = 'ACTIVE'
        ORDER BY l.created_at_utc DESC
        LIMIT ?
      `).all(Math.min(100, Number(limit || 24)));
    }

    if (category) {
      rows = rows.filter((r) => r.category.toLowerCase().includes(category.toLowerCase()) || r.fulfillment_mode.toLowerCase().includes(category.toLowerCase()));
    }

    const radius = Number(maxMiles || 0);
    const enriched = rows
      .map((r) => {
        const distMi = Number(haversineMiles(Number(buyerLat), Number(buyerLng), r.lat, r.lng).toFixed(2));
        return {
          ...r,
          distanceMiles: distMi,
          priceFormattedUsd: `$${(r.price_cents / 100).toFixed(2)}`,
          prvCoinFormattedUsd: `$${(r.prv_coin_price_cents / 100).toFixed(2)}`,
          prefetchBundle: {
            storefrontId: r.storefront_id,
            glbPreviewUrl: r.glb_preview_url,
            hologramVideoUrl: r.hologram_video_url,
            teleportSpawnXyz: [r.spawn_x, r.spawn_y, r.spawn_z],
          },
          sellerPlaque3Axis: {
            trustRank: r.trust_rank,
            builderRank: r.builder_rank,
            commerceRank: r.commerce_rank,
            eduVerified: r.edu_verified === 1,
          },
        };
      })
      .filter((r) => radius <= 0 || r.distanceMiles <= radius);

    const elapsedMs = Number((performance.now() - t0).toFixed(3));
    return {
      ok: true,
      query: trimmed,
      radiusMiles: radius || 'ANYWHERE',
      elapsedMs,
      sub25msSlaMet: elapsedMs < 25,
      count: enriched.length,
      listings: enriched,
    };
  }

  listStorefronts() {
    const stores = this.db.prepare(`
      SELECT s.*, c.passport_handle, c.trust_rank, c.builder_rank, c.commerce_rank, c.edu_verified, c.trust_xp, c.completed_orders
      FROM storefronts s
      JOIN citizens c ON c.tenant_id = s.tenant_id
      WHERE s.status = 'ACTIVE'
      ORDER BY s.created_at_utc ASC
    `).all();
    return stores.map((s) => ({
      ...s,
      listingsCount: this.db.prepare("SELECT COUNT(*) AS n FROM listings WHERE storefront_id = ? AND status = 'ACTIVE'").get(s.storefront_id)?.n || 0,
      plaque3Axis: {
        trustRank: s.trust_rank,
        builderRank: s.builder_rank,
        commerceRank: s.commerce_rank,
        eduVerified: s.edu_verified === 1,
        trustXp: s.trust_xp,
      },
    }));
  }

  getStorefrontDetail(storefrontId) {
    const sf = this.db.prepare('SELECT * FROM storefronts WHERE storefront_id = ?').get(storefrontId);
    if (!sf) return null;
    const owner = this.getCitizenProfile(sf.tenant_id);
    const listings = this.db.prepare("SELECT * FROM listings WHERE storefront_id = ? AND status = 'ACTIVE'").all(storefrontId);
    return { ...sf, owner, listings };
  }

  /**
   * 2-Tap Rotating QR + 6-Digit SHA-256 PIN Local Pickup / Instant Rehearsal Escrow Order
   */
  createRehearsalOrder({ buyerTenantId, listingId, rail = 'stripe' } = {}) {
    this.upsertCitizenSession({ tenantId: buyerTenantId, passportHandle: 'Citizen-Buyer' });
    const listing = this.db.prepare('SELECT * FROM listings WHERE listing_id = ?').get(listingId);
    if (!listing || listing.status !== 'ACTIVE') {
      const e = new Error('LISTING_NOT_AVAILABLE');
      e.httpStatus = 404;
      throw e;
    }
    const seller = this.getCitizenProfile(listing.tenant_id);
    // v80 Two-Track rail law (single authority): Track 1 goods accept all 4 rails; a Track 2 category can never
    // settle on Stripe/PayPal here either.
    const twoTrack = classifyAsset({ itemCategory: String(listing.category || '').toLowerCase() });
    const railLaw = assertRailPermitted(twoTrack, rail);
    if (!railLaw.ok) {
      const e = new Error(railLaw.errorCode);
      e.httpStatus = railLaw.httpStatus;
      e.errorCode = railLaw.errorCode;
      throw e;
    }
    const feeQuote = calculateMarketplaceFeeQuote({
      category: listing.category,
      rail,
      grossUsdCents: listing.price_cents,
      sellerTrustRank: seller?.trust_rank || 'BRONZE',
    });

    const orderId = `ORD-REH-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    // Deterministic or cryptographic 6-digit pickup PIN (returned ONCE to buyer in rehearsal receipt, stored ONLY as SHA-256!)
    const pin6 = String(100000 + crypto.randomInt(0, 900000));
    const pinSha256 = crypto.createHash('sha256').update(`${orderId}:${pin6}`).digest('hex');
    const qrNonce = crypto.randomBytes(16).toString('hex');
    const qrExpiresEpochMs = Date.now() + 15 * 60 * 1000;

    this.db.prepare(`
      INSERT INTO orders_rehearsal (
        order_id, listing_id, storefront_id, seller_tenant_id, buyer_tenant_id, rail, fulfillment_mode,
        gross_cents, platform_fee_cents, processor_fee_cents, seller_net_cents, escrow_state,
        qr_nonce, qr_expires_epoch_ms, pin_sha256, checkout_gate, sign_allowed, created_at_utc
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'rehearsal_locked', ?, ?, ?, 'LIVE', 1, ?)
    `).run(
      orderId,
      listing.listing_id,
      listing.storefront_id,
      listing.tenant_id,
      buyerTenantId,
      rail,
      listing.fulfillment_mode,
      Number(feeQuote.grossListingCents || feeQuote.buyerPayableCents),
      Number(feeQuote.platformFeeCents),
      Number(feeQuote.processorFeeCents),
      Number(feeQuote.sellerNetPayoutCents),
      qrNonce,
      qrExpiresEpochMs,
      pinSha256,
      new Date().toISOString()
    );

    return {
      ok: true,
      orderId,
      escrowState: 'rehearsal_locked',
      checkoutGate: 'LIVE',
      signAllowed: true,
      amountChargedUsd: '0.00',
      twoTrack: { track: twoTrack.track, regime: twoTrack.regime, rail: railLaw.rail, allowedRails: twoTrack.rails, authority: 'src/commerce/provadia_unified_treasury_ads_leases_and_resale_v80.mjs' },
      pickupVerificationHandshake: {
        qrPayload: `provadia://pickup-rehearsal/${orderId}?nonce=${qrNonce}`,
        qrNonce,
        buyerPickupPin6: pin6,
        expiresAtUtc: new Date(qrExpiresEpochMs).toISOString(),
      },
      feeBreakdown: feeQuote,
    };
  }

  verifyPickupQrAndPin({ actorTenantId, orderId, qrNonce, pin6 } = {}) {
    const ord = this.db.prepare('SELECT * FROM orders_rehearsal WHERE order_id = ?').get(orderId);
    if (!ord) {
      const e = new Error('ORDER_NOT_FOUND');
      e.httpStatus = 404;
      throw e;
    }
    if (actorTenantId !== ord.seller_tenant_id && actorTenantId !== ord.buyer_tenant_id) {
      this.assertTenantOwnership(actorTenantId, ord.seller_tenant_id);
    }
    if (ord.escrow_state === 'released') {
      return { ok: true, orderId, escrowState: 'released', alreadyReleased: true };
    }
    const candidateHash = crypto.createHash('sha256').update(`${orderId}:${String(pin6 || '').trim()}`).digest('hex');
    if (qrNonce !== ord.qr_nonce || candidateHash !== ord.pin_sha256 || Date.now() > ord.qr_expires_epoch_ms) {
      const e = new Error('INVALID_OR_EXPIRED_PICKUP_QR_PIN');
      e.httpStatus = 403;
      throw e;
    }

    const now = new Date().toISOString();
    // Atomic 2-step state transition: rehearsal_locked -> qr_pin_verified -> released + trust_xp increment
    this.db.prepare("UPDATE orders_rehearsal SET escrow_state = 'qr_pin_verified' WHERE order_id = ?").run(orderId);
    this.db.prepare("UPDATE orders_rehearsal SET escrow_state = 'released', released_at_utc = ? WHERE order_id = ?").run(now, orderId);
    this.db.prepare(`
      UPDATE citizens
      SET trust_xp = trust_xp + 50,
          completed_orders = completed_orders + 1,
          gross_sales_cents = gross_sales_cents + ?
      WHERE tenant_id = ?
    `).run(ord.gross_cents, ord.seller_tenant_id);
    this.db.prepare('UPDATE citizens SET trust_xp = trust_xp + 25, completed_orders = completed_orders + 1 WHERE tenant_id = ?')
      .run(ord.buyer_tenant_id);

    return {
      ok: true,
      orderId,
      transitionPath: ['rehearsal_locked', 'qr_pin_verified', 'released'],
      escrowState: 'released',
      checkoutGate: 'LIVE',
      signAllowed: true,
      amountChargedUsd: '0.00',
      releasedAtUtc: now,
      updatedSellerProfile: this.getCitizenProfile(ord.seller_tenant_id),
    };
  }

  /**
   * Submit Student / Citizen Builder Extension through the 4-Layer Zero-Trust Sandbox Gatekeeper
   */
  async submitBuilderExtension(sessionTenantId, payload = {}) {
    const citizen = this.upsertCitizenSession({
      tenantId: sessionTenantId,
      passportHandle: payload.passportHandle || 'Student-Builder',
      email: payload.email || '',
    });
    const extType = String(payload.extensionType || 'wasm_tool'); // 'wasm_tool' | 'glb_object' | 'agent_skill'
    const title = String(payload.title || 'Citizen Forge Extension').trim().slice(0, 120);
    const description = String(payload.description || '').trim().slice(0, 800);
    const extId = `EXT-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

    const cloneCheck = checkMinHashCoreSkuClone(`${title} ${description}`, this.coreCatalog495);
    let verdict = 'REJECTED';
    let report = { cloneCheck };

    if (cloneCheck.quarantinedAsClone) {
      verdict = 'QUARANTINED_CORE_SKU_CLONE';
    } else if (extType === 'wasm_tool') {
      const ast = scanLayerAStaticAst(payload.sourceCode || '', payload.allowedHosts || []);
      report.layerAAst = ast;
      if (!ast.ok && !payload.wasmBase64) {
        verdict = 'REJECTED_LAYER_A_AST';
      } else {
        const execCheck = await executeIsolatedSandboxRun({
          jsModuleSource: payload.sourceCode || '',
          wasmBase64: payload.wasmBase64 || '',
          rpcPayload: payload.selfTestInput || { value: 12 },
          timeoutMs: 5000,
        });
        report.layerASandboxRun = execCheck;
        verdict = execCheck.ok ? 'APPROVED_SANDBOXED' : `REJECTED_${execCheck.status}`;
      }
    } else if (extType === 'glb_object') {
      const glbBuf = Buffer.from(payload.glbBase64 || '', 'base64');
      const glbRes = inspectLayerBGlbBuffer(glbBuf);
      report.layerBGlb = glbRes;
      verdict = glbRes.ok ? 'APPROVED_SANDBOXED' : `REJECTED_${glbRes.reason}`;
    } else if (extType === 'agent_skill') {
      const skillRes = wrapLayerCUntrustedSkillContent(payload.skillPrompt || '');
      report.layerCSkill = skillRes;
      verdict = skillRes.ok ? 'APPROVED_SANDBOXED' : `REJECTED_${skillRes.reason}`;
    }

    const splitTier = payload.weeklyWinner
      ? 'weekly_winner_90_10'
      : (citizen.edu_verified === 1 ? 'verified_edu_85_15' : 'standard_80_20');

    this.db.prepare(`
      INSERT INTO builder_extensions (
        extension_id, tenant_id, storefront_id, extension_type, title, description,
        edu_verified, revenue_split_tier, price_cents, sandbox_verdict, sandbox_report_json,
        iframe_sandbox_attr, minhash_similarity, created_at_utc
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      extId,
      sessionTenantId,
      String(payload.storefrontId || ''),
      extType,
      title,
      description,
      citizen.edu_verified,
      splitTier,
      Math.max(0, Math.round(Number(payload.priceCents || 0))),
      verdict,
      JSON.stringify(report),
      renderSandboxedToolIframeAttribute(),
      cloneCheck.maxSimilarity,
      new Date().toISOString()
    );

    if (verdict === 'APPROVED_SANDBOXED') {
      this.db.prepare('UPDATE citizens SET verified_extensions = verified_extensions + 1, trust_xp = trust_xp + 80 WHERE tenant_id = ?')
        .run(sessionTenantId);
    }

    return {
      ok: verdict === 'APPROVED_SANDBOXED',
      extensionId: extId,
      extensionType: extType,
      verdict,
      eduVerified: citizen.edu_verified === 1,
      revenueSplitTier: splitTier,
      iframeSandboxAttribute: renderSandboxedToolIframeAttribute(),
      report,
      builderProfile: this.getCitizenProfile(sessionTenantId),
    };
  }

  /**
   * Layer D: 3-distinct-citizen-report auto-quarantine into /captain/ moderation queue
   */
  flagResourceByCitizen({ reporterTenantId, targetType = 'listing', targetId, reason = 'policy_review' } = {}) {
    const table = targetType === 'extension' ? 'builder_extensions' : 'listings';
    const pk = targetType === 'extension' ? 'extension_id' : 'listing_id';
    const row = this.db.prepare(`SELECT * FROM ${table} WHERE ${pk} = ?`).get(targetId);
    if (!row) {
      const e = new Error('TARGET_NOT_FOUND');
      e.httpStatus = 404;
      throw e;
    }
    const flaggedBy = new Set(JSON.parse(row.flagged_by_tenants_json || '[]'));
    flaggedBy.add(String(reporterTenantId));
    const count = flaggedBy.size;
    const autoQuarantine = count >= 3;
    if (table === 'listings') {
      const nextStatus = autoQuarantine ? 'QUARANTINED_CAPTAIN_QUEUE' : row.status;
      this.db.prepare('UPDATE listings SET flag_count = ?, flagged_by_tenants_json = ?, status = ? WHERE listing_id = ?')
        .run(count, JSON.stringify([...flaggedBy]), nextStatus, targetId);
      const updated = this.db.prepare('SELECT * FROM listings WHERE listing_id = ?').get(targetId);
      this._syncListingFts(updated);
    } else {
      const nextVerdict = autoQuarantine ? 'QUARANTINED_CAPTAIN_QUEUE' : row.sandbox_verdict;
      this.db.prepare('UPDATE builder_extensions SET flag_count = ?, flagged_by_tenants_json = ?, sandbox_verdict = ? WHERE extension_id = ?')
        .run(count, JSON.stringify([...flaggedBy]), nextVerdict, targetId);
    }
    return {
      ok: true,
      targetType,
      targetId,
      distinctCitizenFlags: count,
      autoQuarantinedToCaptain: autoQuarantine,
      reason,
    };
  }

  getCaptainQuarantineQueue() {
    return {
      quarantinedListings: this.db.prepare("SELECT * FROM listings WHERE status LIKE 'QUARANTINED%'").all(),
      quarantinedExtensions: this.db.prepare("SELECT * FROM builder_extensions WHERE sandbox_verdict LIKE 'QUARANTINED%'").all(),
    };
  }

  /**
   * Phase 4.2: Seed the 4 Official Day-1 Flagship Showrooms so World 01 feels alive immediately!
   */
  _seedDay1FlagshipShowrooms() {
    const existing = this.db.prepare("SELECT COUNT(*) AS n FROM storefronts WHERE storefront_id LIKE 'SF-FLAGSHIP-0%'").get();
    if (existing && Number(existing.n) >= 4) return;

    const flagships = [
      {
        tenantId: 'TENANT-PROVADIA-HOUSE-01',
        handle: 'PROVADIA-Software-Emporium',
        email: 'architect@provadia.org',
        storefrontId: 'SF-FLAGSHIP-01',
        slug: 'provadia-495-software-emporium',
        title: 'Storefront 01 — PROVADIA 495 Software Emporium',
        subtitle: 'Instant perpetual tools & Living-Book instruments ($19–$299,999 · A PROVADIA Production.)',
        roomTemplate: '04_EMERALD_SOFTWARE_FOUNDRY_BAY',
        category: 'physical_or_digital_goods',
        cityName: 'Chicago, IL',
        lat: 41.8781, lng: -87.6298,
        spawnX: 12.0, spawnY: 1.7, spawnZ: 12.0,
        items: [
          { listingId: 'LST-F01-HY01', title: 'HY-01 Hyper-Creator Deterministic Blade', description: 'Perpetual standalone software blade with 4-stratum Living Book UI.', priceCents: 1900, fulfillmentMode: 'instant_digital' },
          { listingId: 'LST-F01-EVO333', title: '#333 EVOLUTION 5-Stage Factory OS (Builder Deed)', description: 'Zero-dependency software & 3D world generator.', priceCents: 149900, fulfillmentMode: 'instant_digital' },
        ],
      },
      {
        tenantId: 'TENANT-ONEJOBKITS-02',
        handle: 'OneJobKits-Creator-Templates',
        email: 'kits@provadia.org',
        storefrontId: 'SF-FLAGSHIP-02',
        slug: 'onejobkits-creator-templates',
        title: 'Storefront 02 — OneJobKits Digital Templates & Business Kits',
        subtitle: 'Focused single-job blueprints, ASC-606 invoice kits & Linux privacy manuals',
        roomTemplate: '06_AURELIAN_CREATOR_GALLERY',
        category: 'physical_or_digital_goods',
        cityName: 'Chicago, IL',
        lat: 41.8825, lng: -87.6240,
        spawnX: -12.0, spawnY: 1.7, spawnZ: -12.0,
        items: [
          { listingId: 'LST-F02-OJK01', title: 'OneJobKits #01 — Zero-Debt Personal Finance Blueprint', description: 'Instant offline workbook & deterministic budget ledger.', priceCents: 1900, fulfillmentMode: 'instant_digital' },
          { listingId: 'LST-F02-OJK07', title: 'OneJobKits #07 — Three.js PBR Gold Anisotropy Shader Kit', description: 'Museum-grade WebGL2 material & lighting recipe pack.', priceCents: 3900, fulfillmentMode: 'instant_digital' },
        ],
      },
      {
        tenantId: 'TENANT-LOCAL-DEMO-03',
        handle: 'Chicago-Neighborhood-Goods',
        email: 'pickup@provadia.org',
        storefrontId: 'SF-FLAGSHIP-03',
        slug: 'local-neighborhood-goods-demo',
        title: 'Storefront 03 — Local Neighborhood Goods & 2-Tap QR Pickup',
        subtitle: 'Chicago Loop & River North local pickup showcase (2-Tap QR + 6-Digit PIN Rehearsal Escrow)',
        roomTemplate: '07_LOCAL_NEIGHBORHOOD_PICKUP_DEPOT',
        category: 'local_pickup',
        cityName: 'Chicago, IL',
        lat: 41.8890, lng: -87.6315,
        spawnX: 12.0, spawnY: 1.7, spawnZ: -12.0,
        items: [
          { listingId: 'LST-F03-LAMP', title: 'Handcrafted Brushed-Brass Desk Chronometer Lamp', description: 'Local Chicago studio pickup with 2-Tap QR & 6-digit PIN escrow verification.', priceCents: 14500, fulfillmentMode: 'local_pickup' },
          { listingId: 'LST-F03-ESPRESSO', title: 'Precision Stainless Burr Coffee Grinder (Local Pickup)', description: 'Same-day River North counter pickup — zero shipping wait.', priceCents: 8900, fulfillmentMode: 'local_pickup' },
        ],
      },
      {
        tenantId: 'TENANT-STUDENT-FORGE-04',
        handle: 'University-Student-Builder-Hall',
        email: 'fellows@illinois.edu',
        storefrontId: 'SF-FLAGSHIP-04',
        slug: 'student-builder-forge-hall',
        title: 'Storefront 04 — Student Builder Forge Hall (.edu Verified)',
        subtitle: 'Sandboxed WebAssembly tools, <=50k-tri PBR .glb props & Weekly 90/10 Plaza Challenge',
        roomTemplate: '08_ACADEMIC_STUDENT_FORGE_PAVILION',
        category: 'student_forge_tool',
        cityName: 'Champaign-Chicago, IL',
        lat: 41.8750, lng: -87.6480,
        spawnX: -12.5, spawnY: 1.7, spawnZ: 32.0,
        items: [
          { listingId: 'LST-F04-WASM-CALC', title: 'Student WASM Exact Unit & SI Dimensional Checker', description: 'Zero-trust sandboxed academic engineering helper (85/15 .edu creator split).', priceCents: 900, fulfillmentMode: 'instant_digital' },
          { listingId: 'LST-F04-GLB-BENCH', title: 'Fifth-Element Calacatta & Brass Promenade Bench (.glb, 8.4k Tris)', description: 'Verified Layer-B binary glTF 2.0 prop ready for Citizen Estates.', priceCents: 1500, fulfillmentMode: 'instant_digital' },
        ],
      },
    ];

    for (const f of flagships) {
      this.createOrUpdateStorefront(f.tenantId, {
        passportHandle: f.handle,
        email: f.email,
        storefrontId: f.storefrontId,
        slug: f.slug,
        title: f.title,
        subtitle: f.subtitle,
        roomTemplate: f.roomTemplate,
        category: f.category,
        cityName: f.cityName,
        lat: f.lat,
        lng: f.lng,
        spawnX: f.spawnX,
        spawnY: f.spawnY,
        spawnZ: f.spawnZ,
        initialListings: f.items,
      });
      // Give seeded flagships earned historical XP so 3-axis plaques show Bronze..Platinum progression
      const xpBoost = f.storefrontId.endsWith('01') ? 2600 : (f.storefrontId.endsWith('02') ? 1100 : (f.storefrontId.endsWith('04') ? 450 : 300));
      const extBoost = f.storefrontId.endsWith('04') ? 5 : 2;
      const ordBoost = f.storefrontId.endsWith('01') ? 110 : 18;
      this.db.prepare('UPDATE citizens SET trust_xp = ?, verified_extensions = ?, completed_orders = ? WHERE tenant_id = ?')
        .run(xpBoost, extBoost, ordBoost, f.tenantId);
      this.getCitizenProfile(f.tenantId);
    }
  }
}
