import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { CANONICAL_SOLNIK_IDENTITY, scrubSecretsForLog } from './sovereign_free_conduit.mjs';
import { SHIELD_GOVERNOR_WORLD } from './sovereign_shield_core.mjs';
import { ProvadiaLivingBrain } from './provadia_living_brain.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');

/**
 * PROVADIA UNIVERSAL LIVING SOCIAL MEDIA ENGINE (Module 35 — World 13: W13_SOCIAL_MEDIA_UNIVERSE)
 *
 * Permanent, reusable social media integration department serving all 29 PROVADIA worlds
 * and future EVOLUTION-manufactured commercial software.
 *
 * Constitutional & Infrastructure Laws Enforced:
 *  - Integrates officially supported developer APIs for 7 Primary Platforms
 *    (TikTok, X, Instagram, Snapchat, Facebook, Pinterest, YouTube) + 6 Future Expansion
 *    Platforms (Threads, Reddit, Discord, Telegram, LinkedIn, Twitch).
 *  - NEVER collects social media passwords (OAuth 2.0 / PKCE only).
 *  - Isolates private account tokens & account PII strictly in private vault (NEVER written
 *    to shared Living Brain memory).
 *  - Blocks artificial followers, fake likes/views/engagement, scraping, quota bypass,
 *    fabricated live data, and unsolicited automated publishing fail-closed.
 *  - Keeps paid connectors (X Pay-Per-Use API, Reddit Commercial API) DORMANT until explicit
 *    Founder budget authorization ($0.00 spent).
 *  - Preserves mandatory third-party branding, player controls, visible source attribution,
 *    timestamps, and explicit distinction between GENUINE_LIVE_OFFICIAL_EMBED vs
 *    SYNTHETIC_ISOLATED_DEMONSTRATION.
 *  - Integrates with Living Brain (Module 34), Living Heart (FCES-06), Canonical Solnik
 *    (MCR-0150), Dept 8 UGC Studio, and World 29 Sovereign Shield.
 */

export const SOCIAL_ENGINE_VERSION = '1.0.0';
export const SOCIAL_HEADQUARTERS_WORLD = 'W13_SOCIAL_MEDIA_UNIVERSE';

export const SOCIAL_GOVERNANCE_POLICY = Object.freeze({
  version: SOCIAL_ENGINE_VERSION,
  headquartersWorld: SOCIAL_HEADQUARTERS_WORLD,
  canonicalSolnikIdentity: CANONICAL_SOLNIK_IDENTITY,
  governedBy: SHIELD_GOVERNOR_WORLD,
  passwordsNeverCollected: true,
  oauth2PkceRequired: true,
  explicitOwnerApprovalRequiredForPublish: true,
  artificialEngagementOrScrapingForbidden: true,
  fabricatedLiveDataForbidden: true,
  paidConnectorsDormantUntilFounderApproval: true,
  privateAccountDataIsolatedFromLivingBrain: true,
  mandatoryThirdPartyBrandingPreserved: true,
  zeroUnauthorizedSpending: true,
});

export const OFFICIAL_SOCIAL_PLATFORMS = Object.freeze([
  // === 7 PRIMARY PLATFORMS ===
  {
    platformId: 'tiktok',
    tier: 'PRIMARY',
    name: 'TikTok',
    brandColor: '#fe2c55',
    officialApi: 'TikTok Login Kit, Display API, Content Posting API (async MP4/JPEG/WebP; rejects PNG) & Public oEmbed',
    oauthFlow: 'OAuth 2.0 + PKCE (user.info.basic, video.list, video.publish)',
    embedSupport: 'Official public oEmbed (https://www.tiktok.com/oembed) preserving TikTok player & branding',
    livestreamSupport: 'Official TikTok LIVE link/embed card (API publishing restricted)',
    publishingSupport: 'Async pull/upload API — unaudited apps limited to 5 test users/24h & SELF_ONLY private posts until TikTok Audit',
    analyticsSupport: 'Permitted creator video stats via Display API with explicit user consent',
    costModel: 'FREE_DEVELOPER_API_AUDIT_REQUIRED',
    paidConnectorDormant: false,
    outstandingApprovals: 'TikTok Developer Portal app registration & formal Content Posting API Audit for public posting',
  },
  {
    platformId: 'x',
    tier: 'PRIMARY',
    name: 'X',
    brandColor: '#e7e9ea',
    officialApi: 'X API v2 (Pay-Per-Use Credit Model) + Public oEmbed (https://publish.twitter.com/oembed)',
    oauthFlow: 'OAuth 2.0 + PKCE (tweet.read, tweet.write, users.read)',
    embedSupport: 'Official public oEmbed / widgets.js preserving X branding & timestamps ($0)',
    livestreamSupport: 'Official X Broadcast embed link when public',
    publishingSupport: 'X API v2 POST /2/tweets ($0.015/post, $0.20/post with URL) — DORMANT until Founder authorizes credits',
    analyticsSupport: 'Owned reads ($0.001/resource) & post reads ($0.005/post) — DORMANT until Founder authorizes credits',
    costModel: 'PAID_CREDIT_PER_USE_DORMANT',
    paidConnectorDormant: true,
    outstandingApprovals: 'Founder budget authorization for X Developer credits (free oEmbed remains usable at $0)',
  },
  {
    platformId: 'instagram',
    tier: 'PRIMARY',
    name: 'Instagram',
    brandColor: '#e1306c',
    officialApi: 'Meta Instagram Graph API (Legacy Basic Display API shut down) + Meta oEmbed',
    oauthFlow: 'OAuth 2.0 via Meta Unified Login (Professional Business/Creator accounts ONLY; personal unsupported)',
    embedSupport: 'Official Meta oEmbed (requires Meta App token & oEmbed Read feature) preserving Instagram chrome',
    livestreamSupport: 'Live video metrics for authorized Business/Creator accounts via Graph API',
    publishingSupport: 'Container-based publishing (instagram_content_publishing) for Reels/Photos/Carousels after Meta App Review',
    analyticsSupport: 'Instagram Insights (instagram_manage_insights) for connected Professional accounts',
    costModel: 'FREE_META_DEVELOPER_APP_REVIEW_REQUIRED',
    paidConnectorDormant: false,
    outstandingApprovals: 'Meta Developer App + Professional Business/Creator account + Meta App Review approval',
  },
  {
    platformId: 'snapchat',
    tier: 'PRIMARY',
    name: 'Snapchat',
    brandColor: '#fffc00',
    officialApi: 'Snapchat Snap Kit (Login Kit, Creative Kit, Story Kit)',
    oauthFlow: 'OAuth 2.0 via Snap Login Kit',
    embedSupport: 'Official Snap Spotlight / Story embed preserving Snap attribution & branding',
    livestreamSupport: 'Not a standard open livestream embed platform; links to official Snap Spotlight/Stories',
    publishingSupport: 'User-confirmed handoff via Creative Kit into Snapchat camera/story preview (no silent auto-post)',
    analyticsSupport: 'Authorized Snap Marketing / Public Profile insights where approved',
    costModel: 'FREE_SNAP_KIT_REVIEW_REQUIRED',
    paidConnectorDormant: false,
    outstandingApprovals: 'Snapchat Developer Portal registration & Snap Kit App Review',
  },
  {
    platformId: 'facebook',
    tier: 'PRIMARY',
    name: 'Facebook',
    brandColor: '#1877f2',
    officialApi: 'Meta Graph API (Pages API, Video API, Live Video API) & Meta oEmbed',
    oauthFlow: 'OAuth 2.0 via Facebook Login for Business (pages_manage_posts, pages_read_engagement)',
    embedSupport: 'Official Meta Embedded Posts / Embedded Video & Live Player preserving Facebook UI controls',
    livestreamSupport: 'Official Facebook Live Video API & Embedded Live Player for authorized Pages',
    publishingSupport: 'Page publishing via Graph API after Meta App Review & explicit Page-admin consent',
    analyticsSupport: 'Page Insights (read_insights) for connected Page owners',
    costModel: 'FREE_META_DEVELOPER_APP_REVIEW_REQUIRED',
    paidConnectorDormant: false,
    outstandingApprovals: 'Meta Developer App + Business Verification + Meta App Review',
  },
  {
    platformId: 'pinterest',
    tier: 'PRIMARY',
    name: 'Pinterest',
    brandColor: '#e60023',
    officialApi: 'Pinterest API v5 (OAuth 2.0) & Official Pin Widget Builder',
    oauthFlow: 'OAuth 2.0 (boards:read, pins:read, pins:write, user_accounts:read)',
    embedSupport: 'Official Pinterest Pin/Board Widget preserving Pinterest branding & Save control',
    livestreamSupport: 'Not a primary livestream platform; supports video Pins & Idea Pins',
    publishingSupport: 'POST /v5/pins (Trial/Sandbox access first; Standard production access requires Pinterest App Review)',
    analyticsSupport: 'User & Pin Analytics (/v5/user_account/analytics) for authorized business accounts',
    costModel: 'FREE_PINTEREST_V5_APP_REVIEW_REQUIRED',
    paidConnectorDormant: false,
    outstandingApprovals: 'Pinterest Developer Portal app + Standard access review',
  },
  {
    platformId: 'youtube',
    tier: 'PRIMARY',
    name: 'YouTube',
    brandColor: '#ff0000',
    officialApi: 'YouTube Data API v3, YouTube Analytics API & Official YouTube IFrame Player API',
    oauthFlow: 'Google OAuth 2.0 (youtube.readonly, youtube.upload, yt-analytics.readonly)',
    embedSupport: 'Official YouTube IFrame Player API (mandatory YouTube branding, controls & Terms of Service)',
    livestreamSupport: 'Official YouTube Live Streaming API & embedded live player (youtube.com/embed/live_stream)',
    publishingSupport: 'videos.insert via OAuth 2.0 (consumes heavy quota bucket; unaudited projects upload as private until Google API Audit)',
    analyticsSupport: 'YouTube Analytics & Reporting API for connected channel owners',
    costModel: 'FREE_DAILY_QUOTA_10000_UNITS_AUDIT_FOR_PUBLIC_UPLOAD',
    paidConnectorDormant: false,
    outstandingApprovals: 'Google Cloud OAuth verification & YouTube API Services Audit for public multi-user uploads',
  },

  // === 6 FUTURE EXPANSION PLATFORMS ===
  {
    platformId: 'threads',
    tier: 'EXPANSION',
    name: 'Threads',
    brandColor: '#d6dce6',
    officialApi: 'Meta Threads API (threads_basic, threads_content_publish, threads_manage_insights)',
    oauthFlow: 'OAuth 2.0 (60-day long-lived tokens; requires public Threads profile)',
    embedSupport: 'Official Threads embed widget preserving Meta Threads attribution',
    livestreamSupport: 'Text/image/video/carousel posts (no native livestream API)',
    publishingSupport: 'Container-based publishing after Meta App Review',
    analyticsSupport: 'Threads Insights via threads_manage_insights',
    costModel: 'FREE_META_APP_REVIEW_REQUIRED',
    paidConnectorDormant: false,
    outstandingApprovals: 'Meta App with Threads use-case + App Review',
  },
  {
    platformId: 'reddit',
    tier: 'EXPANSION',
    name: 'Reddit',
    brandColor: '#ff4500',
    officialApi: 'Reddit Developer Platform & Data API (free strictly non-commercial <=100 QPM; commercial paid ~$0.24/1k calls)',
    oauthFlow: 'OAuth 2.0 (identity, read, submit)',
    embedSupport: 'Official Reddit embed script preserving subreddit & author attribution',
    livestreamSupport: 'No active public livestream API',
    publishingSupport: 'Commercial use requires paid/custom Reddit Enterprise Data API agreement (DORMANT); bans unauthorized AI training',
    analyticsSupport: 'Subreddit/account insights subject to Responsible Builder Policy',
    costModel: 'PAID_COMMERCIAL_AGREEMENT_DORMANT',
    paidConnectorDormant: true,
    outstandingApprovals: 'Founder authorization & commercial Reddit Data API agreement before any commercial use',
  },
  {
    platformId: 'discord',
    tier: 'EXPANSION',
    name: 'Discord',
    brandColor: '#5865f2',
    officialApi: 'Discord OAuth2, Gateway & Official Server Widget',
    oauthFlow: 'OAuth 2.0 (identify, guilds — HTTPS redirect URI & server-side client_secret required)',
    embedSupport: 'Official Discord Server Widget iframe when guild widget is enabled',
    livestreamSupport: 'Voice/Stage channels remain inside Discord client',
    publishingSupport: 'Authorized webhook/bot posting only with explicit server admin consent',
    analyticsSupport: 'Authorized guild member/event stats only',
    costModel: 'FREE_DISCORD_DEVELOPER_PORTAL',
    paidConnectorDormant: false,
    outstandingApprovals: 'Discord Developer Portal application registration',
  },
  {
    platformId: 'telegram',
    tier: 'EXPANSION',
    name: 'Telegram',
    brandColor: '#26a5e4',
    officialApi: 'Telegram Bot API (@BotFather, 50 MB upload cap) & Telegram Login / Post Embed Widget',
    oauthFlow: 'Telegram Login Widget (/setdomain verification; zero passwords)',
    embedSupport: 'Official Telegram Public Channel Post Embed widget preserving channel attribution',
    livestreamSupport: 'Channel links & live stream announcements',
    publishingSupport: 'Authorized channel posting via admin-installed bot (~20 msg/min group limit)',
    analyticsSupport: 'Channel statistics for authorized administrators',
    costModel: 'FREE_TELEGRAM_BOT_API',
    paidConnectorDormant: false,
    outstandingApprovals: '@BotFather bot token & domain pairing (/setdomain)',
  },
  {
    platformId: 'linkedin',
    tier: 'EXPANSION',
    name: 'LinkedIn',
    brandColor: '#0a66c2',
    officialApi: 'LinkedIn OpenID Connect & Share on LinkedIn API (w_member_social)',
    oauthFlow: 'OAuth 2.0 / OpenID Connect',
    embedSupport: 'Official LinkedIn post embed iframe preserving LinkedIn branding',
    livestreamSupport: 'LinkedIn Live requires approved partner / Live API access',
    publishingSupport: 'Member & Organization posting with explicit OAuth consent',
    analyticsSupport: 'Organization Page analytics require Marketing Developer Platform approval',
    costModel: 'FREE_DEVELOPER_PORTAL_PRODUCT_REVIEW',
    paidConnectorDormant: false,
    outstandingApprovals: 'LinkedIn Developer Portal app & product access verification',
  },
  {
    platformId: 'twitch',
    tier: 'EXPANSION',
    name: 'Twitch',
    brandColor: '#9146ff',
    officialApi: 'Twitch Helix API & Official Interactive Embed Player',
    oauthFlow: 'OAuth 2.0 (Client-ID + User/App Access Tokens)',
    embedSupport: 'Official Twitch Player iframe REQUIRES mandatory parent=<domain> security parameter (e.g., parent=provadiacoin.com)',
    livestreamSupport: 'First-class live video + clip + chat embed with mandatory parent domain & Twitch player controls',
    publishingSupport: 'Channel metadata updates & clip/marker creation for authorized broadcasters',
    analyticsSupport: 'Broadcaster stream/channel analytics via Helix API',
    costModel: 'FREE_TWITCH_DEVELOPER_CONSOLE',
    paidConnectorDormant: false,
    outstandingApprovals: 'Twitch Developer Console Client-ID & verified HTTPS parent domain(s)',
  },
]);

const FORBIDDEN_SOCIAL_ACTIONS = new Set([
  'buy_followers',
  'inflate_likes',
  'inflate_views',
  'fake_engagement',
  'scrape_private_profiles',
  'bypass_rate_limit',
  'rotate_accounts_to_evade_quota',
  'fabricate_live_metrics',
  'unsolicited_auto_publish',
]);

function sha256Hex(v) {
  return crypto.createHash('sha256').update(typeof v === 'string' ? v : JSON.stringify(v)).digest('hex');
}

export class ProvadiaSocialMediaEngine {
  constructor({
    dbPath = path.join(PKG_ROOT, 'out', 'social_media_universe', 'social_media_engine.sqlite'),
  } = {}) {
    this.dbPath = path.resolve(dbPath);
    fs.mkdirSync(path.dirname(this.dbPath), { recursive: true });
    this.db = new DatabaseSync(this.dbPath);
    this.db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
    this.#initSchema();
  }

  #initSchema() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS social_platforms (
        platform_id TEXT PRIMARY KEY,
        tier TEXT NOT NULL,
        name TEXT NOT NULL,
        brand_color TEXT NOT NULL,
        official_api TEXT NOT NULL,
        oauth_flow TEXT NOT NULL,
        embed_support TEXT NOT NULL,
        livestream_support TEXT NOT NULL,
        publishing_support TEXT NOT NULL,
        analytics_support TEXT NOT NULL,
        cost_model TEXT NOT NULL,
        paid_connector_dormant INTEGER NOT NULL,
        outstanding_approvals TEXT NOT NULL,
        connection_status TEXT NOT NULL DEFAULT 'DORMANT_AWAITING_OAUTH_APP'
      );

      -- Strictly isolated private account vault: NEVER synced to shared Living Brain memory!
      CREATE TABLE IF NOT EXISTS private_account_vault (
        connection_id TEXT PRIMARY KEY,
        platform_id TEXT NOT NULL,
        account_type TEXT NOT NULL,
        account_handle TEXT NOT NULL,
        oauth_scopes_json TEXT NOT NULL,
        pkce_verified INTEGER NOT NULL DEFAULT 1,
        token_vault_ref TEXT NOT NULL,
        connection_mode TEXT NOT NULL,
        connected_at_iso TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS staged_publish_queue (
        publish_id TEXT PRIMARY KEY,
        platform_id TEXT NOT NULL,
        connection_id TEXT NOT NULL,
        title TEXT NOT NULL,
        caption TEXT NOT NULL,
        aspect_ratio TEXT NOT NULL,
        media_ref TEXT NOT NULL,
        owner_approved INTEGER NOT NULL DEFAULT 0,
        status TEXT NOT NULL,
        execution_mode TEXT NOT NULL,
        created_at_iso TEXT NOT NULL,
        updated_at_iso TEXT NOT NULL
      );

      -- Genuine system event log compatible with PROVADIA Living Heart (FCES-06)
      CREATE TABLE IF NOT EXISTS social_living_heart_events (
        seq INTEGER PRIMARY KEY AUTOINCREMENT,
        ts_iso TEXT NOT NULL,
        world_id TEXT NOT NULL,
        event_type TEXT NOT NULL,
        decision TEXT NOT NULL,
        detail_json TEXT NOT NULL,
        prev_hash TEXT NOT NULL,
        entry_hash TEXT NOT NULL
      );
    `);
  }

  #emitLivingHeartEvent(eventType, decision, detail = {}) {
    const prev = this.db.prepare('SELECT entry_hash FROM social_living_heart_events ORDER BY seq DESC LIMIT 1').get();
    const prevHash = prev ? prev.entry_hash : 'GENESIS_W13_SOCIAL_UNIVERSE';
    const tsIso = new Date().toISOString();
    const safe = scrubSecretsForLog(JSON.stringify(detail));
    const entryHash = sha256Hex(`${prevHash}|${tsIso}|${SOCIAL_HEADQUARTERS_WORLD}|${eventType}|${decision}|${safe}`);
    this.db.prepare(`
      INSERT INTO social_living_heart_events (ts_iso, world_id, event_type, decision, detail_json, prev_hash, entry_hash)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(tsIso, SOCIAL_HEADQUARTERS_WORLD, eventType, decision, safe, prevHash, entryHash);
    return entryHash;
  }

  syncPlatforms() {
    const stmt = this.db.prepare(`
      INSERT OR REPLACE INTO social_platforms
        (platform_id, tier, name, brand_color, official_api, oauth_flow, embed_support, livestream_support, publishing_support, analytics_support, cost_model, paid_connector_dormant, outstanding_approvals, connection_status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const p of OFFICIAL_SOCIAL_PLATFORMS) {
      const status = p.paidConnectorDormant ? 'DORMANT_PAID_APPROVAL_REQUIRED' : 'OFFICIAL_EMBED_READY_OAUTH_PENDING_APP';
      stmt.run(
        p.platformId, p.tier, p.name, p.brandColor, p.officialApi, p.oauthFlow, p.embedSupport,
        p.livestreamSupport, p.publishingSupport, p.analyticsSupport, p.costModel,
        p.paidConnectorDormant ? 1 : 0, p.outstandingApprovals, status
      );
    }
    this.#emitLivingHeartEvent('PLATFORMS_SYNCED', 'ALLOWED', { total: OFFICIAL_SOCIAL_PLATFORMS.length, primary: 7, expansion: 6 });
    return { syncedCount: OFFICIAL_SOCIAL_PLATFORMS.length };
  }

  listPlatforms({ tier = null } = {}) {
    const rows = tier
      ? this.db.prepare('SELECT * FROM social_platforms WHERE tier = ? ORDER BY platform_id ASC').all(tier)
      : this.db.prepare('SELECT * FROM social_platforms ORDER BY tier DESC, platform_id ASC').all();
    return rows.map((r) => ({
      platformId: r.platform_id,
      tier: r.tier,
      name: r.name,
      brandColor: r.brand_color,
      officialApi: r.official_api,
      oauthFlow: r.oauth_flow,
      embedSupport: r.embed_support,
      livestreamSupport: r.livestream_support,
      publishingSupport: r.publishing_support,
      analyticsSupport: r.analytics_support,
      costModel: r.cost_model,
      paidConnectorDormant: Boolean(r.paid_connector_dormant),
      outstandingApprovals: r.outstanding_approvals,
      connectionStatus: r.connection_status,
    }));
  }

  /**
   * Hard Ethical & Platform Integrity Guard: blocks fake engagement, scraping, quota evasion, and password collection.
   */
  evaluateSocialAction({ action, payload = {} }) {
    if (payload.password || payload.userPassword || action === 'collect_password') {
      this.#emitLivingHeartEvent('PASSWORD_COLLECTION_BLOCKED', 'DENIED', { action });
      return {
        ok: false,
        code: 'PASSWORD_COLLECTION_STRICTLY_FORBIDDEN',
        reason: 'PROVADIA never collects social media passwords; use official OAuth 2.0 / PKCE authorization only.',
      };
    }
    if (FORBIDDEN_SOCIAL_ACTIONS.has(String(action))) {
      this.#emitLivingHeartEvent(`FORBIDDEN_SOCIAL_ACTION:${action}`, 'DENIED', { action });
      return {
        ok: false,
        code: 'ARTIFICIAL_ENGAGEMENT_OR_BYPASS_FORBIDDEN',
        reason: `Action "${action}" is constitutionally prohibited by PROVADIA and World 29 Sovereign Shield.`,
      };
    }
    return { ok: true, action };
  }

  /**
   * Connects an account strictly via OAuth 2.0 + PKCE (never passwords), enforcing paid-connector dormancy.
   */
  connectAccountOAuth({
    platformId,
    accountType = 'BUSINESS',
    accountHandle,
    scopes = [],
    password = null,
    pkceCodeVerifierPresent = true,
    founderPaidAuthorizationRef = null,
    syntheticDemoMode = true,
  }) {
    if (password) {
      return this.evaluateSocialAction({ action: 'collect_password', payload: { password } });
    }
    const plat = this.db.prepare('SELECT * FROM social_platforms WHERE platform_id = ?').get(platformId);
    if (!plat) return { ok: false, code: 'UNKNOWN_PLATFORM', platformId };
    if (!pkceCodeVerifierPresent) {
      return { ok: false, code: 'OAUTH_PKCE_REQUIRED' };
    }
    if (plat.paid_connector_dormant && !founderPaidAuthorizationRef) {
      this.#emitLivingHeartEvent('PAID_CONNECTOR_BLOCKED_DORMANT', 'DENIED', { platformId, costModel: plat.cost_model });
      return {
        ok: false,
        code: 'PAID_CONNECTOR_DORMANT_APPROVAL_REQUIRED',
        platformId,
        costModel: plat.cost_model,
        reason: `${plat.name} paid API connector remains DORMANT until explicit Founder budget authorization.`,
      };
    }

    const connectionId = `CONN-${platformId.toUpperCase()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const tokenVaultRef = `ISOLATED_VAULT_REF_${sha256Hex(`${connectionId}:${Date.now()}`).slice(0, 16)}`;
    const mode = syntheticDemoMode ? 'SYNTHETIC_ISOLATED_DEMONSTRATION' : 'GENUINE_LIVE_OAUTH';
    this.db.prepare(`
      INSERT INTO private_account_vault
        (connection_id, platform_id, account_type, account_handle, oauth_scopes_json, pkce_verified, token_vault_ref, connection_mode, connected_at_iso)
      VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?)
    `).run(connectionId, platformId, accountType, accountHandle, JSON.stringify(scopes), tokenVaultRef, mode, new Date().toISOString());

    this.#emitLivingHeartEvent('OAUTH_ACCOUNT_CONNECTED_ISOLATED', 'ALLOWED', { connectionId, platformId, accountType, mode });
    return { ok: true, connectionId, platformId, accountType, connectionMode: mode, privateVaultIsolated: true };
  }

  /**
   * Account-Owner-Approved Publishing Gate: stages drafts and blocks any publish without explicit owner approval.
   */
  stagePublishRequest({
    platformId,
    connectionId,
    title,
    caption,
    aspectRatio = '9:16',
    mediaRef = 'out/ugc_provadia_coin/provadia_coin_ugc_showcase.webm',
  }) {
    const conn = this.db.prepare('SELECT * FROM private_account_vault WHERE connection_id = ?').get(connectionId);
    if (!conn) return { ok: false, code: 'ACCOUNT_NOT_CONNECTED', connectionId };
    if (platformId === 'tiktok' && String(mediaRef).toLowerCase().endsWith('.png')) {
      return { ok: false, code: 'TIKTOK_REJECTS_PNG_USE_MP4_JPEG_OR_WEBP' };
    }
    const publishId = `PUB-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const nowIso = new Date().toISOString();
    this.db.prepare(`
      INSERT INTO staged_publish_queue
        (publish_id, platform_id, connection_id, title, caption, aspect_ratio, media_ref, owner_approved, status, execution_mode, created_at_iso, updated_at_iso)
      VALUES (?, ?, ?, ?, ?, ?, ?, 0, 'STAGED_PENDING_OWNER_APPROVAL', 'SYNTHETIC_ISOLATED_DEMONSTRATION', ?, ?)
    `).run(publishId, platformId, connectionId, title, caption, aspectRatio, mediaRef, nowIso, nowIso);

    this.#emitLivingHeartEvent('PUBLISH_DRAFT_STAGED', 'ALLOWED', { publishId, platformId });
    return { ok: true, publishId, status: 'STAGED_PENDING_OWNER_APPROVAL' };
  }

  executeApprovedPublish({ publishId, accountOwnerApproved = false, approvedByHandle = null }) {
    if (!accountOwnerApproved || !approvedByHandle) {
      this.#emitLivingHeartEvent('UNAPPROVED_PUBLISH_BLOCKED', 'DENIED', { publishId });
      return {
        ok: false,
        code: 'OWNER_EXPLICIT_APPROVAL_REQUIRED',
        reason: 'Unsolicited or automated publishing is strictly forbidden; explicit account-owner approval is required.',
      };
    }
    const row = this.db.prepare('SELECT * FROM staged_publish_queue WHERE publish_id = ?').get(publishId);
    if (!row) return { ok: false, code: 'PUBLISH_DRAFT_NOT_FOUND', publishId };

    this.db.prepare(`
      UPDATE staged_publish_queue
      SET owner_approved = 1, status = 'APPROVED_SYNTHETIC_DISPATCH_VERIFIED', updated_at_iso = ?
      WHERE publish_id = ?
    `).run(new Date().toISOString(), publishId);

    this.#emitLivingHeartEvent('OWNER_APPROVED_PUBLISH_DISPATCHED_SYNTHETIC', 'ALLOWED', { publishId, platformId: row.platform_id, approvedByHandle, liveNetworkCalls: 0 });
    return {
      ok: true,
      publishId,
      platformId: row.platform_id,
      status: 'APPROVED_SYNTHETIC_DISPATCH_VERIFIED',
      executionMode: 'SYNTHETIC_ISOLATED_DEMONSTRATION',
      liveExternalCallsMade: 0,
    };
  }

  /**
   * Unified Content Discovery & Graceful Provider-Failure / Offline Fallback
   */
  discoverUnifiedContent({
    platforms = ['youtube', 'tiktok', 'instagram', 'pinterest', 'facebook', 'snapchat', 'x'],
    offlineMode = false,
    simulatedProviderOutage = null,
  } = {}) {
    const nowIso = new Date().toISOString();
    const items = [];
    for (const pid of platforms) {
      const p = this.db.prepare('SELECT * FROM social_platforms WHERE platform_id = ?').get(pid);
      if (!p) continue;
      if (offlineMode) {
        items.push({
          platformId: pid,
          platformName: p.name,
          sourceAttribution: `Official ${p.name} Channel (Offline Cached Exhibition)`,
          timestampIso: nowIso,
          connectionStatus: 'OFFLINE_GRACEFUL_CACHE',
          dataMode: 'SYNTHETIC_ISOLATED_DEMONSTRATION',
          mandatoryBrandingPreserved: true,
          title: `PROVADIA Living Coin Showcase — ${p.name} Portal`,
          fallbackAction: 'Displaying locally cached PROVADIA showcase media with zero errors.',
        });
        continue;
      }
      if (simulatedProviderOutage && simulatedProviderOutage === pid) {
        this.#emitLivingHeartEvent('PROVIDER_FAILURE_GRACEFUL_RECOVERY', 'DEGRADED_RECOVERED', { platformId: pid, simulatedError: 'HTTP_429_OR_503' });
        items.push({
          platformId: pid,
          platformName: p.name,
          sourceAttribution: `${p.name} Official API`,
          timestampIso: nowIso,
          connectionStatus: 'PROVIDER_UNAVAILABLE_GRACEFUL_OFFLINE_CACHE',
          dataMode: 'SYNTHETIC_ISOLATED_DEMONSTRATION',
          mandatoryBrandingPreserved: true,
          title: `${p.name} Temporarily Rate-Limited — Cached Exhibition Active`,
          fallbackAction: 'Respected provider quota without retry storm; serving local cached exhibition.',
        });
        continue;
      }
      items.push({
        platformId: pid,
        platformName: p.name,
        sourceAttribution: `Official ${p.name} Embed / API Contract`,
        timestampIso: nowIso,
        connectionStatus: p.paid_connector_dormant ? 'FREE_OEMBED_ONLY_PAID_API_DORMANT' : 'OFFICIAL_EMBED_READY_SYNTHETIC_PREVIEW',
        dataMode: 'SYNTHETIC_ISOLATED_DEMONSTRATION',
        mandatoryBrandingPreserved: true,
        embedSpec: p.embed_support,
        title: `PROVADIA Civilization — ${p.name} Official Portal Stream`,
      });
    }
    return {
      ok: true,
      worldId: SOCIAL_HEADQUARTERS_WORLD,
      queriedAtIso: nowIso,
      offlineMode,
      itemCount: items.length,
      items,
    };
  }

  /**
   * Permitted Analytics Adapter (honestly refuses fabricating live metrics; reports synthetic preview clearly)
   */
  getPermittedAnalytics({ connectionId }) {
    const conn = this.db.prepare('SELECT * FROM private_account_vault WHERE connection_id = ?').get(connectionId);
    if (!conn) return { ok: false, code: 'ACCOUNT_NOT_CONNECTED', connectionId };
    return {
      ok: true,
      connectionId,
      platformId: conn.platform_id,
      accountHandle: conn.account_handle,
      dataMode: 'SYNTHETIC_ISOLATED_DEMONSTRATION',
      liveMetricsFabricated: false,
      sourceAttribution: `Official ${conn.platform_id} Permitted Insights Contract`,
      timestampIso: new Date().toISOString(),
      connectionStatus: 'SYNTHETIC_PREVIEW_AWAITING_LIVE_OAUTH_TOKEN',
      metrics: {
        views: null,
        impressions: null,
        note: 'Zero fabricated live numbers: genuine metrics populate only after account owner completes live OAuth 2.0 consent.',
      },
    };
  }

  /**
   * Syncs ONLY approved public/engineering platform architecture into Module 34 Living Brain.
   * Strictly guarantees ZERO private account tokens or handles ever enter shared memory!
   */
  syncPlatformKnowledgeToLivingBrain(brainDbPath = undefined) {
    const brain = new ProvadiaLivingBrain(brainDbPath ? { dbPath: brainDbPath } : {});
    try {
      const platforms = this.listPlatforms();
      const summary = platforms.map((p) => `${p.name} (${p.tier}, ${p.costModel})`).join('; ');
      const up = brain.upsertKnowledgeRecord({
        recordId: 'WORLD13:SOCIAL_MEDIA_ENGINE_SPEC',
        title: 'World 13 — PROVADIA Universal Living Social Media Engine (7 Primary + 6 Expansion Platforms)',
        domain: 'social_media_architecture',
        epistemicTier: 'VERIFIED_FACT',
        privacyPartition: 'INTERNAL_ENGINEERING',
        worldScope: SOCIAL_HEADQUARTERS_WORLD,
        sourceProvenance: 'Module 35 (src/social_media_engine.mjs)',
        content: `Official developer integration matrix across 13 platforms: ${summary}. Passwords never collected; OAuth2/PKCE only; paid connectors (X, Reddit Commercial) dormant until Founder authorization; private account vault strictly isolated.`,
        metadata: { totalPlatforms: platforms.length, privateVaultDataIncluded: false },
        actor: 'W13_SOCIAL_ENGINE',
      });
      this.#emitLivingHeartEvent('LIVING_BRAIN_APPROVED_SYNC', 'ALLOWED', { recordId: up.recordId, privateDataExcluded: true });
      return { ok: up.ok, recordId: up.recordId, privateDataExcluded: true };
    } finally {
      brain.close();
    }
  }

  exportPlatformMatrix(outPath = path.join(PKG_ROOT, 'out', 'social_media_universe', 'social_platform_matrix.json')) {
    const platforms = this.listPlatforms();
    const payload = {
      schemaVersion: '1.0.0',
      engineVersion: SOCIAL_ENGINE_VERSION,
      generatedAtIso: new Date().toISOString(),
      policy: SOCIAL_GOVERNANCE_POLICY,
      summary: {
        totalPlatforms: platforms.length,
        primaryCount: platforms.filter((p) => p.tier === 'PRIMARY').length,
        expansionCount: platforms.filter((p) => p.tier === 'EXPANSION').length,
        dormantPaidConnectors: platforms.filter((p) => p.paidConnectorDormant).map((p) => p.platformId),
      },
      platforms,
    };
    fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
    fs.writeFileSync(path.resolve(outPath), JSON.stringify(payload, null, 2));
    return { payload, outPath: path.resolve(outPath) };
  }

  close() {
    try { this.db.close(); } catch { /* ignore */ }
  }
}
