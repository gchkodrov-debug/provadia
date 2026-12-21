// PROVADIA v72.0.0 — Section 11.1: Sovereign 6-Platform Official OAuth 2.0 MCP Command Wall
// $0.00 Hardware | $0.00 Monthly Fees | 0 Paid Third-Party APIs | 100% Official Developer OAuth 2.0
// Platforms: YouTube, TikTok, Instagram, Facebook, Threads, X
// Protects @PROVADIAChronicles live videos | FOUNDER_LIVE_PUBLISHING_GATE = 'REHEARSAL'
// Bound to 80 60-Second Broadcast Diamond Commercials (#1-#80) & 247 240-Frame 30fps Living Showroom Previews (#1-#247)
// Sole Credit: "A PROVADIA Production." | Anonymous "Citizen Passport" Public UI (0 personal names)

import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

export const FOUNDER_LIVE_PUBLISHING_GATE = 'REHEARSAL';
export const SOLE_PRODUCTION_CREDIT = 'A PROVADIA Production.';
export const PUBLIC_IDENTITY_BADGE = 'Citizen Passport';
export const PROTECTED_FLAGSHIP_CHANNEL = '@PROVADIAChronicles';
export const HARDWARE_SPEND_CENTS = 0n;
export const MONTHLY_FEE_CENTS = 0n;
export const PAID_THIRD_PARTY_API_COUNT = 0;

export const SIX_OFFICIAL_PLATFORMS = Object.freeze({
  YOUTUBE: Object.freeze({
    id: 'YOUTUBE',
    label: 'YouTube (Official Data & Analytics API v3)',
    oauthAuthorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    oauthTokenUrl: 'https://oauth2.googleapis.com/token',
    publishEndpoint: 'https://www.googleapis.com/upload/youtube/v3/videos',
    analyticsEndpoint: 'https://youtubeanalytics.googleapis.com/v2/reports',
    pkceMethod: 'S256',
    officialFreeTier: true,
    monthlyFeeCents: '0',
    scopes: Object.freeze([
      'https://www.googleapis.com/auth/youtube.upload',
      'https://www.googleapis.com/auth/youtube.readonly',
      'https://www.googleapis.com/auth/yt-analytics.readonly',
    ]),
    protectedChannelHandle: PROTECTED_FLAGSHIP_CHANNEL,
    allowMutateExistingLiveVideos: false,
    primeLocalHours: Object.freeze([9, 13, 18, 21]),
  }),
  TIKTOK: Object.freeze({
    id: 'TIKTOK',
    label: 'TikTok (Official Content Posting & Display API v2)',
    oauthAuthorizeUrl: 'https://www.tiktok.com/v2/auth/authorize/',
    oauthTokenUrl: 'https://open.tiktokapis.com/v2/oauth/token/',
    publishEndpoint: 'https://open.tiktokapis.com/v2/post/publish/video/init/',
    analyticsEndpoint: 'https://open.tiktokapis.com/v2/video/query/',
    pkceMethod: 'S256',
    officialFreeTier: true,
    monthlyFeeCents: '0',
    scopes: Object.freeze(['user.info.basic', 'user.info.stats', 'video.upload', 'video.publish']),
    protectedChannelHandle: PROTECTED_FLAGSHIP_CHANNEL,
    allowMutateExistingLiveVideos: false,
    primeLocalHours: Object.freeze([11, 16, 19, 22]),
  }),
  INSTAGRAM: Object.freeze({
    id: 'INSTAGRAM',
    label: 'Instagram (Official Meta Graph Reels & Insights API)',
    oauthAuthorizeUrl: 'https://www.facebook.com/v21.0/dialog/oauth',
    oauthTokenUrl: 'https://graph.facebook.com/v21.0/oauth/access_token',
    publishEndpoint: 'https://graph.facebook.com/v21.0/me/media_publish',
    analyticsEndpoint: 'https://graph.facebook.com/v21.0/me/insights',
    pkceMethod: 'S256',
    officialFreeTier: true,
    monthlyFeeCents: '0',
    scopes: Object.freeze(['instagram_basic', 'instagram_content_publish', 'instagram_manage_insights']),
    protectedChannelHandle: PROTECTED_FLAGSHIP_CHANNEL,
    allowMutateExistingLiveVideos: false,
    primeLocalHours: Object.freeze([8, 12, 17, 20]),
  }),
  FACEBOOK: Object.freeze({
    id: 'FACEBOOK',
    label: 'Facebook (Official Meta Graph Video & Reels API)',
    oauthAuthorizeUrl: 'https://www.facebook.com/v21.0/dialog/oauth',
    oauthTokenUrl: 'https://graph.facebook.com/v21.0/oauth/access_token',
    publishEndpoint: 'https://graph.facebook.com/v21.0/me/video_reels',
    analyticsEndpoint: 'https://graph.facebook.com/v21.0/me/video_insights',
    pkceMethod: 'S256',
    officialFreeTier: true,
    monthlyFeeCents: '0',
    scopes: Object.freeze(['pages_show_list', 'pages_read_engagement', 'pages_manage_posts']),
    protectedChannelHandle: PROTECTED_FLAGSHIP_CHANNEL,
    allowMutateExistingLiveVideos: false,
    primeLocalHours: Object.freeze([9, 13, 16, 19]),
  }),
  THREADS: Object.freeze({
    id: 'THREADS',
    label: 'Threads (Official Meta Threads Publishing & Insights API)',
    oauthAuthorizeUrl: 'https://threads.net/oauth/authorize',
    oauthTokenUrl: 'https://graph.threads.net/oauth/access_token',
    publishEndpoint: 'https://graph.threads.net/v1.0/me/threads_publish',
    analyticsEndpoint: 'https://graph.threads.net/v1.0/me/threads_insights',
    pkceMethod: 'S256',
    officialFreeTier: true,
    monthlyFeeCents: '0',
    scopes: Object.freeze(['threads_basic', 'threads_content_publish', 'threads_manage_insights']),
    protectedChannelHandle: PROTECTED_FLAGSHIP_CHANNEL,
    allowMutateExistingLiveVideos: false,
    primeLocalHours: Object.freeze([8, 12, 18, 21]),
  }),
  X: Object.freeze({
    id: 'X',
    label: 'X (Official X API v2 OAuth 2.0 PKCE Media & Posts)',
    oauthAuthorizeUrl: 'https://twitter.com/i/oauth2/authorize',
    oauthTokenUrl: 'https://api.x.com/2/oauth2/token',
    publishEndpoint: 'https://api.x.com/2/tweets',
    analyticsEndpoint: 'https://api.x.com/2/tweets/counts/recent',
    pkceMethod: 'S256',
    officialFreeTier: true,
    monthlyFeeCents: '0',
    scopes: Object.freeze(['tweet.read', 'tweet.write', 'users.read', 'offline.access']),
    protectedChannelHandle: PROTECTED_FLAGSHIP_CHANNEL,
    allowMutateExistingLiveVideos: false,
    primeLocalHours: Object.freeze([8, 12, 17, 20]),
  }),
});

export const PLATFORM_IDS = Object.freeze(Object.keys(SIX_OFFICIAL_PLATFORMS));

const PERSONAL_NAME_GUARD_REGEX = /\b(?:Founder\s+[A-Z][a-z]{2,}|by\s+George\b|George\s+Chkodrov)\b/i;

function sha256Hex(input) {
  return crypto.createHash('sha256').update(String(input)).digest('hex');
}

function base64UrlEncode(buf) {
  return Buffer.from(buf)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

/**
 * Generates an RFC 7636 OAuth 2.0 PKCE S256 challenge & authorization URL for any of the 6 official platforms.
 */
export function buildOfficialOAuthPkceSession({
  platform,
  clientId,
  redirectUri,
  citizenPassportId = 'CP-0001-SOVEREIGN',
  deterministicSeed = null,
}) {
  const pid = String(platform || '').toUpperCase();
  const spec = SIX_OFFICIAL_PLATFORMS[pid];
  if (!spec) {
    throw new Error(`UNSUPPORTED_PLATFORM: ${platform}. Must be one of ${PLATFORM_IDS.join(', ')}`);
  }
  if (!clientId || !redirectUri) {
    throw new Error('OFFICIAL_OAUTH_CLIENT_ID_AND_REDIRECT_REQUIRED');
  }
  if (PERSONAL_NAME_GUARD_REGEX.test(citizenPassportId)) {
    throw new Error('CITIZEN_PASSPORT_ANONYMITY_VIOLATION: personal names forbidden on public UI/OAuth state');
  }

  const verifierBytes = deterministicSeed
    ? crypto.createHash('sha256').update(`PKCE_VERIFIER:${deterministicSeed}:${pid}`).digest()
    : crypto.randomBytes(32);
  const codeVerifier = base64UrlEncode(verifierBytes);
  const codeChallenge = base64UrlEncode(crypto.createHash('sha256').update(codeVerifier).digest());
  const state = base64UrlEncode(
    crypto
      .createHash('sha256')
      .update(`STATE:${pid}:${citizenPassportId}:${deterministicSeed || Date.now()}`)
      .digest()
      .subarray(0, 18)
  );

  const url = new URL(spec.oauthAuthorizeUrl);
  const paramKey = pid === 'TIKTOK' ? 'client_key' : 'client_id';
  url.searchParams.set(paramKey, String(clientId));
  url.searchParams.set('redirect_uri', String(redirectUri));
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', spec.scopes.join(pid === 'TIKTOK' || pid === 'INSTAGRAM' || pid === 'FACEBOOK' || pid === 'THREADS' ? ',' : ' '));
  url.searchParams.set('state', state);
  url.searchParams.set('code_challenge', codeChallenge);
  url.searchParams.set('code_challenge_method', 'S256');

  return {
    platform: pid,
    officialFreeTier: true,
    hardwareCostCents: '0',
    monthlyFeeCents: '0',
    citizenPassportId,
    pkceMethod: 'S256',
    state,
    codeVerifier,
    codeChallenge,
    authorizationUrl: url.toString(),
  };
}

/**
 * Builds the deterministic 80 Broadcast Diamond Commercials (#1-#80) & 247 240-Frame 30fps Living Showroom Previews catalog.
 */
export function buildApprovedMediaLibrary(repoRoot = new URL('../..', import.meta.url).pathname.replace(/\/$/, '')) {
  let softwares = [];
  const swPath = path.join(repoRoot, 'v72_organism/catalog/softwares_221_registry.json');
  if (fs.existsSync(swPath)) {
    try {
      softwares = JSON.parse(fs.readFileSync(swPath, 'utf8')).softwares || [];
    } catch {
      softwares = [];
    }
  }

  const commercials80 = [];
  for (let c = 1; c <= 80; c += 1) {
    const suiteNum = c <= 79 ? 142 + c : 221;
    const sw = softwares.find((s) => s.softwareId === suiteNum);
    const title = sw
      ? `60s Broadcast Diamond Commercial #${c} — ${sw.title}`
      : `60s Broadcast Diamond Commercial #${c} — Sovereign Suite #${suiteNum}`;
    const assetId = `COMMERCIAL-${String(c).padStart(2, '0')}`;
    const contentSha256 = sha256Hex(`PROVADIA_DIAMOND_COMMERCIAL_V72:${assetId}:SUITE_${suiteNum}:${SOLE_PRODUCTION_CREDIT}`);
    commercials80.push({
      assetId,
      kind: 'DIAMOND_COMMERCIAL_60S',
      commercialNumber: c,
      softwareId: suiteNum,
      durationSec: 60,
      fps: 30,
      title,
      credit: SOLE_PRODUCTION_CREDIT,
      publicIdentity: PUBLIC_IDENTITY_BADGE,
      contentSha256,
    });
  }

  const showroomPreviews247 = [];
  for (let s = 1; s <= 247; s += 1) {
    const mappedSuite = 143 + ((s - 1) % 79);
    const assetId = `SHOWROOM-240F-${String(s).padStart(3, '0')}`;
    const packDir = `v72_organism/surfer_packs_247/skin_${String(s).padStart(3, '0')}`;
    const contentSha256 = sha256Hex(`PROVADIA_240F_SHOWROOM_PREVIEW_V72:${assetId}:${packDir}:${SOLE_PRODUCTION_CREDIT}`);
    showroomPreviews247.push({
      assetId,
      kind: 'LIVING_SHOWROOM_240F_30FPS',
      skinNumber: s,
      softwareId: mappedSuite,
      frames: 240,
      fps: 30,
      durationSec: 8,
      packDir,
      title: `240-Frame 30fps Living Showroom Preview #${s} (Suite #${mappedSuite})`,
      credit: SOLE_PRODUCTION_CREDIT,
      publicIdentity: PUBLIC_IDENTITY_BADGE,
      contentSha256,
    });
  }

  return {
    commercials80,
    showroomPreviews247,
    counts: {
      diamondCommercials: commercials80.length,
      showroomPreviews247: showroomPreviews247.length,
      totalApprovedAssets: commercials80.length + showroomPreviews247.length,
    },
  };
}

/**
 * Computes exact local hour (0..23) in an IANA timezone using standard Intl.DateTimeFormat (0 external deps).
 */
export function getLocalHourInTimeZone(utcEpochMs, timeZone = 'America/Chicago') {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour12: false,
    hour: '2-digit',
  });
  const parts = fmt.formatToParts(new Date(utcEpochMs));
  const hrPart = parts.find((p) => p.type === 'hour');
  const hr = Number(hrPart ? hrPart.value : 0);
  return hr === 24 ? 0 : hr;
}

/**
 * Finds the next prime-time publishing slot in the target IANA timezone without collision.
 */
export function computeNextTimezonePrimeSlot({
  platform,
  timeZone = 'America/Chicago',
  fromEpochMs = Date.now(),
  existingSlotsSet = new Set(),
}) {
  const pid = String(platform || '').toUpperCase();
  const spec = SIX_OFFICIAL_PLATFORMS[pid];
  if (!spec) throw new Error(`UNSUPPORTED_PLATFORM: ${platform}`);

  // Step in 15-minute increments up to 14 days ahead to find the next unoccupied prime local hour
  const baseQuarter = Math.ceil(fromEpochMs / (15 * 60 * 1000)) * (15 * 60 * 1000);
  for (let step = 1; step <= 14 * 96; step += 1) {
    const candidateMs = baseQuarter + step * 15 * 60 * 1000;
    const localHour = getLocalHourInTimeZone(candidateMs, timeZone);
    const utcMinutes = new Date(candidateMs).getUTCMinutes();
    if (spec.primeLocalHours.includes(localHour) && utcMinutes === 0) {
      const slotKey = `${pid}:${candidateMs}`;
      if (!existingSlotsSet.has(slotKey)) {
        return {
          scheduledAtUtc: new Date(candidateMs).toISOString(),
          scheduledEpochMs: candidateMs,
          timeZone,
          localPrimeHour: localHour,
        };
      }
    }
  }
  const fallbackMs = baseQuarter + 3600 * 1000;
  return {
    scheduledAtUtc: new Date(fallbackMs).toISOString(),
    scheduledEpochMs: fallbackMs,
    timeZone,
    localPrimeHour: getLocalHourInTimeZone(fallbackMs, timeZone),
  };
}

/**
 * Sovereign 6-Platform Command Wall Engine.
 * Uses exact BigInt integer arithmetic for all views, velocities, yields, and follower deltas (0 float drift).
 */
export class Sovereign6PlatformCommandWall {
  constructor({
    repoRoot = new URL('../..', import.meta.url).pathname.replace(/\/$/, ''),
    publishingGate = FOUNDER_LIVE_PUBLISHING_GATE,
  } = {}) {
    this.repoRoot = repoRoot;
    this.publishingGate = publishingGate;
    this.library = buildApprovedMediaLibrary(repoRoot);
    this.assetById = new Map();
    for (const c of this.library.commercials80) this.assetById.set(c.assetId, c);
    for (const s of this.library.showroomPreviews247) this.assetById.set(s.assetId, s);

    // Anti-double-post immutable ledger: key = `${platform}::${accountId}::${contentSha256}`
    this.dedupClipLedger = new Map();
    this.occupiedSlots = new Set();
    this.scheduledQueue = [];
    this.publishedRehearsalLog = [];

    // Per-platform exact BigInt telemetry counters
    this.platformStats = new Map();
    for (const pid of PLATFORM_IDS) {
      this.platformStats.set(pid, {
        platform: pid,
        label: SIX_OFFICIAL_PLATFORMS[pid].label,
        protectedChannel: PROTECTED_FLAGSHIP_CHANNEL,
        oauthConnectedAccounts: 1n,
        views30d: 0n,
        postsQueued: 0n,
        postsPublished: 0n,
        lastMinuteViewsRing60s: new Array(60).fill(0n),
        followersTotal: 0n,
        followersGrowth30d: 0n,
        w19AffiliateViews30d: 0n,
        w19AffiliatePosts: 0n,
        w19RehearsedConversions: 0n,
        watchdogStatus: 'HEALTHY_0_OF_3',
        watchdogPaused: false,
      });
    }

    this.watchdogRef = null;
    this.w19SchedulerRef = null;
  }

  attachWatchdog(watchdog) {
    this.watchdogRef = watchdog;
    return this;
  }

  attachW19Scheduler(w19Scheduler) {
    this.w19SchedulerRef = w19Scheduler;
    return this;
  }

  /**
   * Protects @PROVADIAChronicles live published videos against deletion, mutation, or overwrite.
   */
  enforceProtectedChannelGuard({ action = 'SCHEDULE_NEW', targetHandle = PROTECTED_FLAGSHIP_CHANNEL, targetExistingLiveVideo = false } = {}) {
    const upperAction = String(action).toUpperCase();
    if (
      targetExistingLiveVideo === true ||
      upperAction.includes('DELETE') ||
      upperAction.includes('OVERWRITE') ||
      upperAction.includes('MUTATE_LIVE')
    ) {
      throw new Error(
        `PROTECTED_CHANNEL_IMMUTABILITY_LOCK: destructive or overwrite action "${action}" on ${targetHandle} is permanently blocked`
      );
    }
    return { ok: true, protectedChannel: targetHandle, liveVideosUntouched: true };
  }

  /**
   * Record exact BigInt view/follower telemetry for a platform (supports 60-second velocity ring buffer).
   */
  ingestTelemetrySample({
    platform,
    viewsDelta = 0n,
    lastMinuteBucketIdx = 0,
    lastMinuteBucketViews = null,
    followersTotal = null,
    followersGrowth30dDelta = 0n,
    isW19Affiliate = false,
    rehearsedConversionsDelta = 0n,
  }) {
    const pid = String(platform || '').toUpperCase();
    const st = this.platformStats.get(pid);
    if (!st) throw new Error(`UNSUPPORTED_PLATFORM: ${platform}`);

    const vDelta = BigInt(viewsDelta);
    if (vDelta < 0n) throw new Error('NEGATIVE_VIEWS_DELTA_FORBIDDEN');
    st.views30d += vDelta;

    const bucket = Math.abs(Number(lastMinuteBucketIdx)) % 60;
    if (lastMinuteBucketViews !== null && lastMinuteBucketViews !== undefined) {
      st.lastMinuteViewsRing60s[bucket] = BigInt(lastMinuteBucketViews);
    } else if (vDelta > 0n) {
      st.lastMinuteViewsRing60s[bucket] += vDelta;
    }

    if (followersTotal !== null && followersTotal !== undefined) {
      st.followersTotal = BigInt(followersTotal);
    }
    st.followersGrowth30d += BigInt(followersGrowth30dDelta);

    if (isW19Affiliate) {
      st.w19AffiliateViews30d += vDelta;
      st.w19RehearsedConversions += BigInt(rehearsedConversionsDelta);
    }
    return this.getPlatformSnapshot(pid);
  }

  /**
   * Schedule an approved 60s Diamond Commercial (#1-#80) or 240-frame Showroom Preview (#1-#247)
   * with strict anti-double-post SHA-256 deduplication, sole credit, Citizen Passport anonymity,
   * Watchdog 3-strike pause check, and FOUNDER_LIVE_PUBLISHING_GATE = REHEARSAL enforcement.
   */
  scheduleApprovedPost({
    platform,
    accountId = 'OFFICIAL-CHANNEL-PRIMARY',
    citizenPassportId = 'CP-0001-FOUNDER-DESK',
    assetId,
    caption = '',
    timeZone = 'America/Chicago',
    fromEpochMs = Date.now(),
    w19ReferralCode = null,
    action = 'SCHEDULE_NEW',
    targetExistingLiveVideo = false,
  }) {
    const pid = String(platform || '').toUpperCase();
    const st = this.platformStats.get(pid);
    if (!st) throw new Error(`UNSUPPORTED_PLATFORM: ${platform}`);

    // 1. Protect @PROVADIAChronicles existing live videos
    this.enforceProtectedChannelGuard({ action, targetExistingLiveVideo });

    // 2. Check Watchdog 3-Strike Auto-Pause state
    if (this.watchdogRef && this.watchdogRef.isAccountPaused(pid, accountId)) {
      const diag = this.watchdogRef.getAccountStatus(pid, accountId);
      throw new Error(`WATCHDOG_3_STRIKE_AUTO_PAUSED: ${pid}/${accountId} paused — ${diag.plainEnglishFix}`);
    }
    if (st.watchdogPaused) {
      throw new Error(`WATCHDOG_3_STRIKE_AUTO_PAUSED: ${pid}/${accountId} queue is paused`);
    }

    // 3. Verify asset belongs to approved 80 Commercials or 247 240-frame Showroom Previews
    const asset = this.assetById.get(String(assetId));
    if (!asset) {
      throw new Error(
        `UNAPPROVED_MEDIA_ASSET: ${assetId}. Must be COMMERCIAL-01..80 or SHOWROOM-240F-001..247`
      );
    }

    // 4. Enforce Citizen Passport anonymous public UI (zero personal names) & sole production credit
    if (PERSONAL_NAME_GUARD_REGEX.test(caption) || PERSONAL_NAME_GUARD_REGEX.test(citizenPassportId)) {
      throw new Error('CITIZEN_PASSPORT_ANONYMITY_VIOLATION: personal names are forbidden in public captions/handles');
    }

    const stampedCaption = caption.includes(SOLE_PRODUCTION_CREDIT)
      ? caption.trim()
      : `${caption ? `${caption.trim()} — ` : ''}${SOLE_PRODUCTION_CREDIT}${w19ReferralCode ? ` [${w19ReferralCode}]` : ''}`;

    // 5. Anti-Double-Post SHA-256 Deduplication Lock (never double-post identical clips on a platform account!)
    const dedupKey = `${pid}::${accountId}::${asset.contentSha256}`;
    if (this.dedupClipLedger.has(dedupKey)) {
      const prev = this.dedupClipLedger.get(dedupKey);
      throw new Error(
        `DUPLICATE_CLIP_BLOCKED: asset ${asset.assetId} (sha256=${asset.contentSha256.slice(0, 12)}) already scheduled/posted on ${pid}/${accountId} as ${prev.scheduleId}`
      );
    }

    // 6. Compute Time-Zone-Aware Prime Publishing Slot
    const slot = computeNextTimezonePrimeSlot({
      platform: pid,
      timeZone,
      fromEpochMs,
      existingSlotsSet: this.occupiedSlots,
    });
    this.occupiedSlots.add(`${pid}:${slot.scheduledEpochMs}`);

    // 7. Enforce FOUNDER_LIVE_PUBLISHING_GATE = REHEARSAL (0 external unapproved social writes)
    const gateMode = this.publishingGate;
    const liveDispatched = false; // Rehearsal lock strictly prevents unapproved live social mutations
    const scheduleId = `SCHED-${pid}-${String(this.scheduledQueue.length + 1).padStart(4, '0')}`;
    const receiptSha256 = sha256Hex(
      JSON.stringify({
        scheduleId,
        pid,
        accountId,
        citizenPassportId,
        assetId: asset.assetId,
        contentSha256: asset.contentSha256,
        scheduledAtUtc: slot.scheduledAtUtc,
        gateMode,
      })
    );

    const entry = {
      ok: true,
      scheduleId,
      platform: pid,
      accountId,
      citizenPassportId,
      publicIdentity: PUBLIC_IDENTITY_BADGE,
      assetId: asset.assetId,
      assetKind: asset.kind,
      softwareId: asset.softwareId,
      contentSha256: asset.contentSha256,
      caption: stampedCaption,
      credit: SOLE_PRODUCTION_CREDIT,
      w19ReferralCode,
      timeZone: slot.timeZone,
      localPrimeHour: slot.localPrimeHour,
      scheduledAtUtc: slot.scheduledAtUtc,
      publishingGate: gateMode,
      liveExternalApiCalled: liveDispatched,
      status: gateMode === 'REHEARSAL' ? 'QUEUED_REHEARSAL_VALIDATED' : 'QUEUED_READY',
      hardwareCostCents: '0',
      monthlyFeeCents: '0',
      receiptSha256,
    };

    this.dedupClipLedger.set(dedupKey, entry);
    this.scheduledQueue.push(entry);
    st.postsQueued += 1n;
    if (w19ReferralCode) {
      st.w19AffiliatePosts += 1n;
    }
    return entry;
  }

  /**
   * Transitions a queued item to REHEARSAL_PUBLISHED for telemetry yield rollup testing while keeping liveExternalApiCalled=false.
   */
  executeRehearsalPublishTick(scheduleId) {
    const idx = this.scheduledQueue.findIndex((item) => item.scheduleId === scheduleId);
    if (idx < 0) throw new Error(`UNKNOWN_SCHEDULE_ID: ${scheduleId}`);
    const item = this.scheduledQueue[idx];
    if (item.status === 'REHEARSAL_PUBLISHED') return item;

    const st = this.platformStats.get(item.platform);
    if (st.postsQueued > 0n) st.postsQueued -= 1n;
    st.postsPublished += 1n;
    item.status = 'REHEARSAL_PUBLISHED';
    item.rehearsedPublishedAtUtc = new Date().toISOString();
    item.liveExternalApiCalled = false;
    this.publishedRehearsalLog.push(item);
    return item;
  }

  /**
   * Auto-schedule a batch folder/slice of Commercials (#1-#80) & 240f Showrooms across all 6 platforms with zero overlap.
   */
  autoScheduleFolderBatch({
    timeZone = 'America/Chicago',
    perPlatformCount = 2,
    fromEpochMs = Date.now(),
  } = {}) {
    const scheduled = [];
    let commCursor = 0;
    let showCursor = 0;

    for (const pid of PLATFORM_IDS) {
      for (let i = 0; i < perPlatformCount; i += 1) {
        const useCommercial = i % 2 === 0;
        const asset = useCommercial
          ? this.library.commercials80[commCursor++ % this.library.commercials80.length]
          : this.library.showroomPreviews247[showCursor++ % this.library.showroomPreviews247.length];

        // Skip if already used on this platform
        const dedupKey = `${pid}::OFFICIAL-CHANNEL-PRIMARY::${asset.contentSha256}`;
        if (this.dedupClipLedger.has(dedupKey)) continue;

        const res = this.scheduleApprovedPost({
          platform: pid,
          accountId: 'OFFICIAL-CHANNEL-PRIMARY',
          citizenPassportId: 'CP-0001-COMMAND-WALL',
          assetId: asset.assetId,
          caption: `${asset.title} | Official Sovereign Release`,
          timeZone,
          fromEpochMs,
        });
        scheduled.push(res);
      }
    }
    return { ok: true, scheduledCount: scheduled.length, scheduled };
  }

  getPlatformSnapshot(platform) {
    const pid = String(platform || '').toUpperCase();
    const st = this.platformStats.get(pid);
    if (!st) throw new Error(`UNSUPPORTED_PLATFORM: ${platform}`);

    const lastMinuteVelocity = st.lastMinuteViewsRing60s.reduce((acc, v) => acc + v, 0n);
    const denom = st.postsPublished > 0n ? st.postsPublished : 1n;
    const avgViewsPerPostInt = st.postsPublished > 0n ? st.views30d / denom : 0n;
    // Fixed-point 2-decimal yield (views * 100n / postsPublished) -> formatted exact string, 0 floats!
    const scaled100 = st.postsPublished > 0n ? (st.views30d * 100n) / denom : 0n;
    const avgYieldFixed2 = `${(scaled100 / 100n).toString()}.${String(scaled100 % 100n).padStart(2, '0')}`;

    let watchdogBadge = st.watchdogStatus;
    let watchdogPaused = st.watchdogPaused;
    if (this.watchdogRef) {
      const wd = this.watchdogRef.getPlatformAggregateStatus(pid);
      watchdogBadge = wd.badge;
      watchdogPaused = wd.anyPaused;
    }

    return {
      platform: pid,
      label: st.label,
      protectedChannel: st.protectedChannel,
      oauthMode: 'OFFICIAL_DEVELOPER_OAUTH2_PKCE_S256',
      views30d: st.views30d.toString(),
      postsQueued: st.postsQueued.toString(),
      postsPublished: st.postsPublished.toString(),
      avgViewsPerPostYield: avgViewsPerPostInt.toString(),
      avgViewsPerPostYieldFixed2: avgYieldFixed2,
      lastMinuteVelocity: lastMinuteVelocity.toString(),
      followersTotal: st.followersTotal.toString(),
      followersGrowth30d: st.followersGrowth30d.toString(),
      w19AffiliateViews30d: st.w19AffiliateViews30d.toString(),
      w19AffiliatePosts: st.w19AffiliatePosts.toString(),
      w19RehearsedConversions: st.w19RehearsedConversions.toString(),
      watchdogBadge,
      watchdogPaused,
      hardwareCostUsd: '0.00',
      monthlyFeeUsd: '0.00',
    };
  }

  getCommandWallSnapshot() {
    const platforms = PLATFORM_IDS.map((pid) => this.getPlatformSnapshot(pid));

    let totalViews30d = 0n;
    let totalQueued = 0n;
    let totalPublished = 0n;
    let totalVelocity = 0n;
    let totalFollowers = 0n;
    let totalFollowersGrowth30d = 0n;
    let totalW19Views = 0n;
    let totalW19Posts = 0n;
    let totalW19Conversions = 0n;

    for (const p of platforms) {
      totalViews30d += BigInt(p.views30d);
      totalQueued += BigInt(p.postsQueued);
      totalPublished += BigInt(p.postsPublished);
      totalVelocity += BigInt(p.lastMinuteVelocity);
      totalFollowers += BigInt(p.followersTotal);
      totalFollowersGrowth30d += BigInt(p.followersGrowth30d);
      totalW19Views += BigInt(p.w19AffiliateViews30d);
      totalW19Posts += BigInt(p.w19AffiliatePosts);
      totalW19Conversions += BigInt(p.w19RehearsedConversions);
    }

    const avgScaled100 = totalPublished > 0n ? (totalViews30d * 100n) / totalPublished : 0n;
    const globalAvgYieldFixed2 = `${(avgScaled100 / 100n).toString()}.${String(avgScaled100 % 100n).padStart(2, '0')}`;

    return {
      ok: true,
      module: 'SECTION_11_1_SOVEREIGN_6PLATFORM_MCP_COMMAND_WALL',
      version: '72.0.0',
      credit: SOLE_PRODUCTION_CREDIT,
      publicIdentity: PUBLIC_IDENTITY_BADGE,
      publishingGate: this.publishingGate,
      protectedChannel: PROTECTED_FLAGSHIP_CHANNEL,
      zeroCostCompliance: {
        hardwareCostUsd: '0.00',
        monthlyFeeUsd: '0.00',
        paidThirdPartyApis: 0,
        officialDeveloperOAuthOnly: true,
        phoneRacks: 0,
        simCards: 0,
        paidProxies: 0,
      },
      approvedLibraryCounts: this.library.counts,
      totals: {
        platformsCount: 6,
        views30d: totalViews30d.toString(),
        postsQueued: totalQueued.toString(),
        postsPublished: totalPublished.toString(),
        avgViewsPerPostYieldFixed2: globalAvgYieldFixed2,
        lastMinuteVelocity: totalVelocity.toString(),
        followersTotal: totalFollowers.toString(),
        followersGrowth30d: totalFollowersGrowth30d.toString(),
        w19AffiliateViews30d: totalW19Views.toString(),
        w19AffiliatePosts: totalW19Posts.toString(),
        w19RehearsedConversions: totalW19Conversions.toString(),
        uniqueDedupedClipsLocked: this.dedupClipLedger.size,
      },
      platforms,
      recentQueue: this.scheduledQueue.slice(-12),
    };
  }

  /**
   * Handle Model Context Protocol (MCP) JSON-RPC 2.0 tool requests directly from provadia-model-agentd.
   */
  handleMcpRequest(rpcReq = {}) {
    const id = rpcReq.id ?? 1;
    const method = String(rpcReq.method || '');
    const params = rpcReq.params || {};

    try {
      if (method === 'tools/list') {
        return {
          jsonrpc: '2.0',
          id,
          result: {
            tools: [
              { name: 'command_wall.get_snapshot', description: 'Return exact BigInt 6-platform live Command Wall telemetry' },
              { name: 'command_wall.oauth_pkce_session', description: 'Build official OAuth 2.0 PKCE S256 session URL ($0 free tier)' },
              { name: 'command_wall.schedule_post', description: 'Schedule approved Commercial #1-#80 or 240f Showroom #1-#247 in REHEARSAL mode' },
              { name: 'command_wall.auto_schedule_batch', description: 'Timezone-aware zero-overlap batch schedule across all 6 platforms' },
              { name: 'command_wall.ingest_telemetry', description: 'Ingest exact BigInt view/velocity/follower sample' },
            ],
          },
        };
      }

      if (method === 'tools/call') {
        const toolName = String(params.name || '');
        const args = params.arguments || {};
        let out;
        if (toolName === 'command_wall.get_snapshot') {
          out = this.getCommandWallSnapshot();
        } else if (toolName === 'command_wall.oauth_pkce_session') {
          out = buildOfficialOAuthPkceSession(args);
        } else if (toolName === 'command_wall.schedule_post') {
          out = this.scheduleApprovedPost(args);
        } else if (toolName === 'command_wall.auto_schedule_batch') {
          out = this.autoScheduleFolderBatch(args);
        } else if (toolName === 'command_wall.ingest_telemetry') {
          out = this.ingestTelemetrySample(args);
        } else {
          throw new Error(`UNKNOWN_MCP_TOOL: ${toolName}`);
        }
        return { jsonrpc: '2.0', id, result: out };
      }

      throw new Error(`UNSUPPORTED_JSONRPC_METHOD: ${method}`);
    } catch (err) {
      return {
        jsonrpc: '2.0',
        id,
        error: { code: -32000, message: err.message },
      };
    }
  }
}

/**
 * Starts the local HTTP MCP + REST + Obsidian/24K-Gold HTML Command Wall server.
 */
export function createCommandWallHttpServer(wall = new Sovereign6PlatformCommandWall()) {
  const htmlPathRoot = path.join(wall.repoRoot, 'command_wall_6platform.html');
  const htmlPathDist = path.join(wall.repoRoot, 'v72_organism/distribution/command_wall_6platform.html');

  return http.createServer((req, res) => {
    const url = new URL(req.url || '/', 'http://127.0.0.1');

    if (req.method === 'GET' && url.pathname === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: true, gate: wall.publishingGate, platforms: 6, costUsd: '0.00' }));
      return;
    }

    if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/command_wall_6platform.html')) {
      const target = fs.existsSync(htmlPathRoot) ? htmlPathRoot : htmlPathDist;
      const html = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : '<h1>Command Wall Ready</h1>';
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(html);
      return;
    }

    if (req.method === 'GET' && url.pathname === '/api/v72/command-wall/state') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(wall.getCommandWallSnapshot()));
      return;
    }

    if (req.method === 'POST' && (url.pathname === '/mcp' || url.pathname === '/api/v72/command-wall/schedule')) {
      let body = '';
      req.on('data', (chunk) => {
        body += chunk;
        if (body.length > 1024 * 1024) req.destroy();
      });
      req.on('end', () => {
        try {
          const parsed = JSON.parse(body || '{}');
          const out =
            url.pathname === '/mcp'
              ? wall.handleMcpRequest(parsed)
              : wall.scheduleApprovedPost(parsed);
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify(out));
        } catch (err) {
          res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ ok: false, error: err.message }));
        }
      });
      return;
    }

    res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: false, error: 'NOT_FOUND' }));
  });
}
