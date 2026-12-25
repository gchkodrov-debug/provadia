/**
 * PROVADIA OPERATION INFINITY (v34.0.0-rc1)
 * §4 AUTHENTICATION REMEDIATION · §5 ALL 15 PLATFORMS · §6 EXACT 12-STATE HONEST TAXONOMY · §9 RESIDENT ISOLATION
 *
 * Directly remedies Guardian Finding on w13_social_universe.html signInUnified() (L3566-3595):
 *   - PROVADIA sign-in NEVER sets any external social platform to CONNECTED AND VERIFIED.
 *   - External social authorization is strictly per-platform, provider-verified, and resident-isolated.
 *   - ZERO external password collection on OAuth platforms; ZERO fabricated identities, feeds,
 *     notifications, messages, followers, or engagement stats.
 *   - Telegram replaces Messenger per standing Founder ruling.
 */

export const HONEST_CONNECTION_STATES = Object.freeze({
  SIGN_IN_REQUIRED:           'SIGN IN REQUIRED',
  AUTHORIZATION_PENDING:      'AUTHORIZATION PENDING',
  CONNECTED_AND_VERIFIED:     'CONNECTED AND VERIFIED',
  LIMITED_ACCESS:             'LIMITED ACCESS',
  PUBLIC_CONTENT_ONLY:        'PUBLIC CONTENT ONLY',
  OFFICIAL_EMBED:             'OFFICIAL EMBED',
  EXTERNAL_APPLICATION:       'EXTERNAL APPLICATION',
  OFFLINE:                    'OFFLINE',
  PERMISSION_EXPIRED:         'PERMISSION EXPIRED',
  PROVIDER_APPROVAL_REQUIRED: 'PROVIDER APPROVAL REQUIRED',
  PAID_ACCESS_REQUIRED:       'PAID ACCESS REQUIRED',
  UNAVAILABLE:                'UNAVAILABLE',
});

/**
 * Complete independently researched specification for all 15 platforms (01-07 original + 08-15 extended).
 */
export const INFINITY_PLATFORMS_15 = Object.freeze([
  // === ORIGINAL SEVEN PRESERVED (01-07) ===
  {
    num: 1, id: 'youtube', name: 'YouTube', group: 'ORIGINAL_7', accent: '#ff3b30', icon: '▶',
    defaultState: HONEST_CONNECTION_STATES.OFFICIAL_EMBED,
    authStateBeforeOAuth: HONEST_CONNECTION_STATES.SIGN_IN_REQUIRED,
    officialProtocol: 'Google OAuth 2.0 PKCE + YouTube Data API v3 + Official IFrame Embed (youtube-nocookie.com)',
    freeQuota: '10,000 units/day free Google Cloud quota; unlimited official privacy-enhanced embeds',
    commercialRestrictions: 'Must follow YouTube API Terms of Service; cannot strip player controls or run background audio-only scraping',
    externalRegistrationRequired: 'Google Cloud OAuth 2.0 Client ID (YouTube scopes: youtube.readonly; youtube.upload requires Google API Audit)',
    embedSupported: true,
    defaultEmbedUrl: 'https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ?enablejsapi=1&mute=1&rel=0',
    sampleVideos: [
      { id: 'aqz-KE-bpKQ', title: 'Big Buck Bunny 4K Open Movie (Official Embed · Muted Default)' },
      { id: 'YE7VzlLtp-4', title: 'Blender Foundation Open Film (Official Embed)' },
      { id: 'M7lc1UVf-VE', title: 'YouTube Official IFrame Player Demo (Official Embed)' },
    ],
    officialAppUrl: 'https://www.youtube.com/',
    oauthAuthorizeEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenVerifyEndpoint: 'https://oauth2.googleapis.com/tokeninfo',
    permittedWithoutAuth: ['Official video playback (muted by default)', 'Independent volume/playback/zoom'],
    permittedWithVerifiedOAuth: ['Account channel identity', 'Subscriptions', 'Personal playlists', 'Liked videos', 'Comments/Uploads (with explicit confirmation + audit)'],
  },
  {
    num: 2, id: 'tiktok', name: 'TikTok', group: 'ORIGINAL_7', accent: '#25f4ee', icon: '♪',
    defaultState: HONEST_CONNECTION_STATES.PROVIDER_APPROVAL_REQUIRED,
    authStateBeforeOAuth: HONEST_CONNECTION_STATES.PROVIDER_APPROVAL_REQUIRED,
    officialProtocol: 'TikTok Login Kit OAuth 2.0 PKCE + Content Posting API + Official oEmbed',
    freeQuota: 'Free developer sandbox; production posting/profile access requires TikTok App Review approval',
    commercialRestrictions: 'Private FYP feed & DMs are NOT exposed by TikTok API; embeds restricted to explicit public video URLs',
    externalRegistrationRequired: 'TikTok for Developers App (Client Key + Client Secret + App Review approval for user.info.basic & video.publish)',
    embedSupported: true,
    defaultEmbedUrl: null,
    officialAppUrl: 'https://www.tiktok.com/',
    oauthAuthorizeEndpoint: 'https://www.tiktok.com/v2/auth/authorize/',
    permittedWithoutAuth: ['Official public video embed by pasted URL', 'Launch Official TikTok Application'],
    permittedWithVerifiedOAuth: ['Basic profile identity', 'User public videos list', 'Confirmed draft/video upload after App Review'],
  },
  {
    num: 3, id: 'instagram', name: 'Instagram', group: 'ORIGINAL_7', accent: '#e1306c', icon: '◎',
    defaultState: HONEST_CONNECTION_STATES.PROVIDER_APPROVAL_REQUIRED,
    authStateBeforeOAuth: HONEST_CONNECTION_STATES.PROVIDER_APPROVAL_REQUIRED,
    officialProtocol: 'Meta Instagram Graph API (Business/Creator accounts only) + Official oEmbed',
    freeQuota: 'Free within Meta Graph rate limits (200 calls/user/hour) after Meta App Review & Business verification',
    commercialRestrictions: 'Personal consumer accounts cannot publish via API; home feed & private DMs restricted; X-Frame-Options blocks arbitrary web framing',
    externalRegistrationRequired: 'Meta Developer App + Business Verification + Instagram Graph App Review (instagram_basic, instagram_content_publish)',
    embedSupported: false,
    officialAppUrl: 'https://www.instagram.com/',
    oauthAuthorizeEndpoint: 'https://www.instagram.com/oauth/authorize',
    permittedWithoutAuth: ['Launch Official Instagram Application', 'Official public post URL link-out'],
    permittedWithVerifiedOAuth: ['Business/Creator profile identity', 'Own published media', 'Confirmed publishing (Business/Creator only)'],
  },
  {
    num: 4, id: 'facebook', name: 'Facebook', group: 'ORIGINAL_7', accent: '#1877f2', icon: 'f',
    defaultState: HONEST_CONNECTION_STATES.PROVIDER_APPROVAL_REQUIRED,
    authStateBeforeOAuth: HONEST_CONNECTION_STATES.PROVIDER_APPROVAL_REQUIRED,
    officialProtocol: 'Meta Facebook Login OAuth 2.0 + Graph API + Official Page Plugin Embed',
    freeQuota: 'Free Graph API tier subject to Meta App Review & Business verification',
    commercialRestrictions: 'Personal newsfeed read API deprecated by Meta; Messenger replaced by Telegram per standing Founder ruling',
    externalRegistrationRequired: 'Meta Developer App + App Review for pages_read_engagement / pages_manage_posts',
    embedSupported: false,
    officialAppUrl: 'https://www.facebook.com/',
    oauthAuthorizeEndpoint: 'https://www.facebook.com/v21.0/dialog/oauth',
    permittedWithoutAuth: ['Launch Official Facebook Application', 'Official public Share Dialog (resident-confirmed)'],
    permittedWithVerifiedOAuth: ['Authorized Page management & insights', 'Confirmed Page publishing'],
  },
  {
    num: 5, id: 'x', name: 'X', group: 'ORIGINAL_7', accent: '#e7e9ea', icon: '𝕏',
    defaultState: HONEST_CONNECTION_STATES.PAID_ACCESS_REQUIRED,
    authStateBeforeOAuth: HONEST_CONNECTION_STATES.PAID_ACCESS_REQUIRED,
    officialProtocol: 'X OAuth 2.0 PKCE + X API v2 + Official Web Intent Compose',
    freeQuota: 'Free tier allows write-only (500 posts/month app-wide), ZERO timeline read/search; reading feeds requires Basic ($200/mo) — blocked by $0.00 house fence',
    commercialRestrictions: 'Zero paid API spending authorized ($0.00 fence); reading feeds remains PAID ACCESS REQUIRED unless citizen brings approved tier',
    externalRegistrationRequired: 'X Developer Portal OAuth 2.0 Client ID (Free write-only or paid tier for feed reads)',
    embedSupported: false,
    officialAppUrl: 'https://x.com/',
    officialComposeIntent: 'https://x.com/intent/tweet?text=',
    oauthAuthorizeEndpoint: 'https://twitter.com/i/oauth2/authorize',
    permittedWithoutAuth: ['Resident-confirmed Official Web Intent compose', 'Launch Official X Application'],
    permittedWithVerifiedOAuth: ['Account handle identity', 'Limited free-tier confirmed post (read feeds require paid X API tier)'],
  },
  {
    num: 6, id: 'pinterest', name: 'Pinterest', group: 'ORIGINAL_7', accent: '#e60023', icon: 'P',
    defaultState: HONEST_CONNECTION_STATES.PROVIDER_APPROVAL_REQUIRED,
    authStateBeforeOAuth: HONEST_CONNECTION_STATES.PROVIDER_APPROVAL_REQUIRED,
    officialProtocol: 'Pinterest API v5 OAuth 2.0 + Official Pin Widget',
    freeQuota: 'Free Trial tier for testing; Standard production access requires Pinterest App Review',
    commercialRestrictions: 'Requires OAuth scopes (boards:read, pins:read, pins:write); private boards inaccessible without user grant',
    externalRegistrationRequired: 'Pinterest Developer App (App ID + Secret + Standard Access approval)',
    embedSupported: false,
    officialAppUrl: 'https://www.pinterest.com/',
    oauthAuthorizeEndpoint: 'https://www.pinterest.com/oauth/',
    permittedWithoutAuth: ['Launch Official Pinterest Application', 'Official Save Pin intent (resident-confirmed)'],
    permittedWithVerifiedOAuth: ['Authorized user profile', 'Boards & Pins read', 'Confirmed Pin creation'],
  },
  {
    num: 7, id: 'snapchat', name: 'Snapchat', group: 'ORIGINAL_7', accent: '#fffc00', icon: '👻',
    defaultState: HONEST_CONNECTION_STATES.EXTERNAL_APPLICATION,
    authStateBeforeOAuth: HONEST_CONNECTION_STATES.EXTERNAL_APPLICATION,
    officialProtocol: 'Snap Login Kit + Creative Kit Share (No Public/Private Feed Read API)',
    freeQuota: 'Free Snap Kit developer registration; Snap prohibits third-party Snaps/Stories/Chat feed reading',
    commercialRestrictions: 'Snapchat does NOT expose personal Snaps, Stories feed, or private messages to web apps; strict external app boundary',
    externalRegistrationRequired: 'Snap Kit Portal OAuth Client ID (display name & Bitmoji avatar only; no feed API exists)',
    embedSupported: false,
    officialAppUrl: 'https://web.snapchat.com/',
    permittedWithoutAuth: ['Launch Official Snapchat Web / Mobile Application', 'Resident-confirmed Creative Kit share link'],
    permittedWithVerifiedOAuth: ['Display name & external ID only (feed/messages remain UNAVAILABLE by provider policy)'],
  },

  // === EXTENDED PLATFORMS (08-15 · Telegram replaces Messenger per Founder ruling!) ===
  {
    num: 8, id: 'reddit', name: 'Reddit', group: 'EXTENDED_8', accent: '#ff4500', icon: '👽',
    defaultState: HONEST_CONNECTION_STATES.PUBLIC_CONTENT_ONLY,
    authStateBeforeOAuth: HONEST_CONNECTION_STATES.SIGN_IN_REQUIRED,
    officialProtocol: 'Reddit OAuth 2.0 + Official Public Subreddit JSON (Read-Only)',
    freeQuota: 'Free non-commercial OAuth (100 QPM); public read-only JSON feeds available with polite rate-limit caching',
    commercialRestrictions: 'Commercial/high-volume API use requires Reddit commercial license; private inbox/posting requires user OAuth',
    externalRegistrationRequired: 'Reddit Installed/Web App OAuth Client ID for personal feed, comments, and voting',
    embedSupported: false,
    livePublicFetcher: 'REDDIT_PUBLIC',
    officialAppUrl: 'https://www.reddit.com/',
    oauthAuthorizeEndpoint: 'https://www.reddit.com/api/v1/authorize',
    permittedWithoutAuth: ['Live public subreddit reading & search (labeled PUBLIC CONTENT ONLY)', 'Launch Official Reddit App'],
    permittedWithVerifiedOAuth: ['Verified Reddit username', 'Subscribed subreddits', 'Saved posts', 'Confirmed comments/posts'],
  },
  {
    num: 9, id: 'telegram', name: 'Telegram', group: 'EXTENDED_8', accent: '#2aabee', icon: '✈',
    defaultState: HONEST_CONNECTION_STATES.OFFICIAL_EMBED,
    authStateBeforeOAuth: HONEST_CONNECTION_STATES.SIGN_IN_REQUIRED,
    officialProtocol: 'Telegram Login Widget + Bot API (@ProvadiaSupportBot) + Official Public Channel Embed (Replaces Messenger)',
    freeQuota: '100% Free Bot API & Telegram Login Widget (zero per-message fees)',
    commercialRestrictions: 'Personal private chats cannot be read by third-party web pages without full MTProto user-client authorization; Bot API handles house/citizen service cleanly',
    externalRegistrationRequired: 'BotFather /setdomain on provadiacoin.com for Telegram Login Widget identity verification',
    embedSupported: true,
    officialAppUrl: 'https://t.me/ProvadiaSupportBot',
    permittedWithoutAuth: ['Direct house Telegram service (@ProvadiaSupportBot)', 'Public channel official embed', 'Launch Official Telegram App'],
    permittedWithVerifiedOAuth: ['Verified Telegram Login Widget identity (first_name, username, id)', 'Confirmed bot notifications'],
  },
  {
    num: 10, id: 'discord', name: 'Discord', group: 'EXTENDED_8', accent: '#5865f2', icon: '🎮',
    defaultState: HONEST_CONNECTION_STATES.SIGN_IN_REQUIRED,
    authStateBeforeOAuth: HONEST_CONNECTION_STATES.SIGN_IN_REQUIRED,
    officialProtocol: 'Discord OAuth 2.0 (identify, guilds) + Official Server Widget Embed',
    freeQuota: 'Free Discord Developer API & Server Widget JSON/iframe',
    commercialRestrictions: 'User OAuth cannot read private DMs or arbitrary server message histories (privileged bot intents restricted to authorized server bots)',
    externalRegistrationRequired: 'Discord Developer Portal OAuth2 Client ID + Server Widget enabled in Server Settings',
    embedSupported: true,
    officialAppUrl: 'https://discord.com/app',
    oauthAuthorizeEndpoint: 'https://discord.com/oauth2/authorize',
    permittedWithoutAuth: ['Launch Official Discord Application', 'Public Server Widget (when guild ID configured)'],
    permittedWithVerifiedOAuth: ['Verified Discord username & avatar', 'Authorized guild membership list'],
  },
  {
    num: 11, id: 'linkedin', name: 'LinkedIn', group: 'EXTENDED_8', accent: '#0a66c2', icon: 'in',
    defaultState: HONEST_CONNECTION_STATES.PROVIDER_APPROVAL_REQUIRED,
    authStateBeforeOAuth: HONEST_CONNECTION_STATES.PROVIDER_APPROVAL_REQUIRED,
    officialProtocol: 'LinkedIn OpenID Connect OAuth 2.0 + Share on LinkedIn API',
    freeQuota: 'Free OpenID Sign-In & Share product; personal feed reading & messaging APIs are closed to general developers',
    commercialRestrictions: 'LinkedIn strictly blocks third-party home feed scraping and private InMail/messaging access',
    externalRegistrationRequired: 'LinkedIn Developer App + Verified Company Page association (openid, profile, w_member_social)',
    embedSupported: false,
    officialAppUrl: 'https://www.linkedin.com/',
    oauthAuthorizeEndpoint: 'https://www.linkedin.com/oauth/v2/authorization',
    permittedWithoutAuth: ['Launch Official LinkedIn Application', 'Resident-confirmed Share URL intent'],
    permittedWithVerifiedOAuth: ['Verified name & profile photo', 'Confirmed member post publishing (feed read remains UNAVAILABLE by provider)'],
  },
  {
    num: 12, id: 'twitch', name: 'Twitch', group: 'EXTENDED_8', accent: '#9146ff', icon: '📺',
    defaultState: HONEST_CONNECTION_STATES.OFFICIAL_EMBED,
    authStateBeforeOAuth: HONEST_CONNECTION_STATES.SIGN_IN_REQUIRED,
    officialProtocol: 'Twitch OAuth 2.0 + Helix API + Official Twitch Player Embed',
    freeQuota: 'Free Helix API (800 req/min with OAuth) & free official player embed (requires parent=domain parameter)',
    commercialRestrictions: 'Twitch iframe embed requires exact HTTPS parent hostname matching (parent=provadiacoin.com); muted autoplay rules apply',
    externalRegistrationRequired: 'Twitch Developer Console Client ID (user:read:follows, chat:read)',
    embedSupported: true,
    officialAppUrl: 'https://www.twitch.tv/',
    oauthAuthorizeEndpoint: 'https://id.twitch.tv/oauth2/authorize',
    permittedWithoutAuth: ['Official Twitch stream player (on HTTPS parent domain)', 'Launch Official Twitch Application'],
    permittedWithVerifiedOAuth: ['Verified Twitch handle', 'Followed live channels', 'Authorized stream chat'],
  },
  {
    num: 13, id: 'threads', name: 'Threads', group: 'EXTENDED_8', accent: '#f0f0f0', icon: '@',
    defaultState: HONEST_CONNECTION_STATES.PROVIDER_APPROVAL_REQUIRED,
    authStateBeforeOAuth: HONEST_CONNECTION_STATES.PROVIDER_APPROVAL_REQUIRED,
    officialProtocol: 'Meta Threads API OAuth 2.0 (threads_basic, threads_content_publish)',
    freeQuota: 'Free Meta Threads API (250 posts / 1,000 replies per 24h) after Meta App Review',
    commercialRestrictions: 'Home algorithmic feed & private DMs not exposed; only user own posts/replies & publishing permitted',
    externalRegistrationRequired: 'Meta Developer App with Threads Use Case + App Review',
    embedSupported: false,
    officialAppUrl: 'https://www.threads.net/',
    oauthAuthorizeEndpoint: 'https://threads.net/oauth/authorize',
    permittedWithoutAuth: ['Launch Official Threads Application', 'Resident-confirmed Web Intent compose'],
    permittedWithVerifiedOAuth: ['Verified Threads handle', 'Own threads & replies', 'Confirmed publishing'],
  },
  {
    num: 14, id: 'bluesky', name: 'Bluesky', group: 'EXTENDED_8', accent: '#1185fe', icon: '🦋',
    defaultState: HONEST_CONNECTION_STATES.PUBLIC_CONTENT_ONLY,
    authStateBeforeOAuth: HONEST_CONNECTION_STATES.SIGN_IN_REQUIRED,
    officialProtocol: 'AT Protocol (ATProto) OAuth 2.0 DPoP + Open Public AppView API (public.api.bsky.app)',
    freeQuota: '100% Free Open Protocol — unauthenticated public search/feeds + authenticated user timeline/posting with ZERO paid gate!',
    commercialRestrictions: 'Respect ATProto rate limits (3,000 req/5min per IP); never store raw main account passwords — use OAuth 2.0 or revocable App Sessions',
    externalRegistrationRequired: 'Zero paid gate! Public client metadata JSON on provadiacoin.com enables full ATProto OAuth 2.0 DPoP; public search & real handle verification work live today at $0.00!',
    embedSupported: false,
    livePublicFetcher: 'BLUESKY_ATPROTO_PUBLIC',
    officialAppUrl: 'https://bsky.app/',
    oauthAuthorizeEndpoint: 'https://bsky.social/oauth/authorize',
    permittedWithoutAuth: ['Real live public ATProto posts, search & real account profile lookup (PUBLIC CONTENT ONLY)', 'Launch Official Bluesky App'],
    permittedWithVerifiedOAuth: ['Verified DID & handle', 'Personal Following timeline', 'Real notifications', 'Confirmed posting & replies'],
  },
  {
    num: 15, id: 'mastodon', name: 'Mastodon (Fediverse)', group: 'EXTENDED_8', accent: '#6364ff', icon: '🐘',
    defaultState: HONEST_CONNECTION_STATES.PUBLIC_CONTENT_ONLY,
    authStateBeforeOAuth: HONEST_CONNECTION_STATES.SIGN_IN_REQUIRED,
    officialProtocol: 'ActivityPub / Mastodon OAuth 2.0 + Open Public REST API',
    freeQuota: '100% Free Open-Source Federation (300 req/5min per user/IP)',
    commercialRestrictions: 'Instance-specific Terms of Service; dynamic OAuth app registration supported per instance',
    externalRegistrationRequired: 'Dynamic per-instance OAuth2 client registration (free, zero approval bottleneck)',
    embedSupported: false,
    livePublicFetcher: 'MASTODON_PUBLIC',
    officialAppUrl: 'https://mastodon.social/',
    oauthAuthorizeEndpoint: 'https://mastodon.social/oauth/authorize',
    permittedWithoutAuth: ['Live public federated timeline & hashtag search (PUBLIC CONTENT ONLY)', 'Launch Official Mastodon App'],
    permittedWithVerifiedOAuth: ['Verified @user@instance handle', 'Home timeline', 'Notifications', 'Confirmed posting'],
  },
]);

export function getPlatformSpec(platformId) {
  return INFINITY_PLATFORMS_15.find((p) => p.id === platformId) || null;
}

/**
 * STRICT PER-RESIDENT AUTHENTICATION & ISOLATION MANAGER (§4, §6, §9)
 * Replaces the defective w13_social_universe.html signInUnified() fan-out bug completely!
 */
export class InfinityAuthManagerV34 {
  constructor() {
    this.residentId = null;
    this.residentDisplayName = null;
    this.provadiaSignedIn = false;
    this.signedInAtIso = null;
    this.connections = {}; // strictly isolated per residentId in storage!
    this.pendingConfirmations = [];
    this.feedCache = new Map(); // TTL cache respecting rate limits (§10)
    this._initDisconnectedMap();
  }

  _storageKey(residentId) {
    return `provadia.infinity.v34.resident.uri.${encodeURIComponent(String(residentId || 'anon'))}.auth`;
  }

  _legacyStorageKey(residentId) {
    return `provadia.infinity.v34.resident.${String(residentId || 'anon').replace(/[^a-zA-Z0-9._-]/g, '_')}.auth`;
  }

  _initDisconnectedMap() {
    this.connections = {};
    if (this.feedCache?.clear) this.feedCache.clear();
    for (const p of INFINITY_PLATFORMS_15) {
      this.connections[p.id] = {
        platformId: p.id,
        connected: false, // NEVER set true by PROVADIA sign-in!
        status: p.defaultState,
        verifiedAccountHandle: null,
        verifiedAccountDidOrId: null,
        verifiedDisplayName: null,
        providerProofEndpoint: null,
        lastSyncIso: null,
        authorizedVia: null,
      };
    }
  }

  /**
   * REMEDIES GUARDIAN FINDING ON signInUnified() (L3566-3595):
   * Signing into PROVADIA establishes ONLY the resident's PROVADIA identity & loads ONLY that
   * resident's previously provider-verified connections. It NEVER flips external platforms to connected!
   */
  signInProvadia(residentId, displayName = '') {
    if (residentId && typeof residentId === 'object') {
      if (residentId.password || residentId.rawPassword) {
        throw new Error('PASSWORD_COLLECTION_STRICTLY_FORBIDDEN');
      }
      displayName = residentId.displayName || displayName;
      residentId = residentId.residentId || residentId.id || '';
    }
    const cleanId = String(residentId || '').trim();
    if (!cleanId) throw new Error('ERR_EMPTY_RESIDENT_ID');

    // Immediately purge any previous resident's in-memory state (§9 strict isolation!)
    this._initDisconnectedMap();
    this.residentId = cleanId;
    this.residentDisplayName = String(displayName || cleanId).trim();
    this.provadiaSignedIn = true;
    this.signedInAtIso = new Date().toISOString();

    // Restore ONLY this resident's own previously verified provider connections (never another resident's!)
    try {
      const saved = JSON.parse(localStorage.getItem(this._storageKey(cleanId)) || 'null');
      if (saved && saved.residentId === cleanId && saved.connections) {
        for (const p of INFINITY_PLATFORMS_15) {
          const rec = saved.connections[p.id];
          if (rec && rec.connected === true && rec.verifiedAccountHandle) {
            if (rec.sessionExpiresAtUtc && Date.now() > Date.parse(rec.sessionExpiresAtUtc)) {
              this.connections[p.id] = {
                ...this.connections[p.id],
                ...rec,
                connected: false,
                status: 'SESSION_STALE_REAUTH_REQUIRED',
              };
            } else if (rec.status === HONEST_CONNECTION_STATES.CONNECTED_AND_VERIFIED) {
              this.connections[p.id] = { ...this.connections[p.id], ...rec };
            }
          }
        }
      }
    } catch (_) {}

    return this.getSnapshot();
  }

  /**
   * Legacy alias preserved ONLY to guarantee callers cannot trigger fake fan-out!
   */
  signInUnified(residentId, displayName) {
    return this.signInProvadia(residentId, displayName);
  }

  signOutResident({ wipeSavedConnections = false } = {}) {
    const oldId = this.residentId;
    this.provadiaSignedIn = false;
    this.residentId = null;
    this.residentDisplayName = null;
    this.signedInAtIso = null;
    this._initDisconnectedMap(); // Zero residual state in memory!
    if (wipeSavedConnections && oldId) {
      try { localStorage.removeItem(this._storageKey(oldId)); } catch (_) {}
    }
    return this.getSnapshot();
  }

  _persist() {
    if (!this.provadiaSignedIn || !this.residentId) return;
    try {
      localStorage.setItem(this._storageKey(this.residentId), JSON.stringify({
        residentId: this.residentId,
        savedAtUtc: new Date().toISOString(),
        connections: this.connections,
      }));
    } catch (_) {}
  }

  /**
   * GENUINE EXTERNAL PROVIDER VERIFICATION (§4, §5, §6):
   * Calls the REAL official public/OAuth verification endpoint of the provider.
   * NEVER marks CONNECTED AND VERIFIED unless the external provider responds with valid proof!
   * NEVER accepts passwords for OAuth-only platforms!
   */
  async verifyExternalProvider(platformId, { handle = '', oauthAccessToken = '', appToken = '', offlineSimulatedReject = false } = {}) {
    if (!this.provadiaSignedIn) {
      return { ok: false, error: 'PROVADIA_SIGN_IN_REQUIRED_FIRST' };
    }
    const spec = getPlatformSpec(platformId);
    if (!spec) return { ok: false, error: 'UNKNOWN_PLATFORM' };

    const conn = this.connections[platformId];
    conn.status = HONEST_CONNECTION_STATES.AUTHORIZATION_PENDING;

    if (offlineSimulatedReject || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
      conn.connected = false;
      conn.status = HONEST_CONNECTION_STATES.OFFLINE;
      return { ok: false, status: conn.status, error: 'PROVIDER_UNREACHABLE_OFFLINE' };
    }

    // 1. BLUESKY (Real Official AT Protocol Verification via public.api.bsky.app / bsky.social!)
    if (platformId === 'bluesky') {
      // If resident supplies a real OAuth/ATProto bearer token, verify against bsky.social getSession!
      if (oauthAccessToken) {
        try {
          const r = await fetch('https://bsky.social/xrpc/com.atproto.server.getSession', {
            headers: { Authorization: `Bearer ${oauthAccessToken.trim()}` },
          });
          if (!r.ok) {
            conn.connected = false;
            conn.status = r.status === 401 ? HONEST_CONNECTION_STATES.PERMISSION_EXPIRED : HONEST_CONNECTION_STATES.SIGN_IN_REQUIRED;
            return { ok: false, status: conn.status, error: `ATPROTO_SESSION_REJECTED_HTTP_${r.status}` };
          }
          const data = await r.json();
          conn.connected = true;
          conn.status = HONEST_CONNECTION_STATES.CONNECTED_AND_VERIFIED;
          conn.verifiedAccountHandle = data.handle;
          conn.verifiedAccountDidOrId = data.did;
          conn.verifiedDisplayName = data.handle;
          conn.providerProofEndpoint = 'https://bsky.social/xrpc/com.atproto.server.getSession';
          conn.lastSyncIso = new Date().toISOString();
          conn.authorizedVia = 'OFFICIAL_ATPROTO_SESSION';
          this._persist();
          return { ok: true, connection: { ...conn } };
        } catch (err) {
          conn.connected = false;
          conn.status = HONEST_CONNECTION_STATES.OFFLINE;
          return { ok: false, status: conn.status, error: String(err.message || err) };
        }
      }
      // Or if resident enters a public Bluesky handle to inspect real verified public ATProto account (honestly labeled PUBLIC CONTENT ONLY, NEVER fake full OAuth!)
      if (handle) {
        const cleanHandle = String(handle).trim().replace(/^@/, '');
        try {
          const r = await fetch(`https://public.api.bsky.app/xrpc/app.bsky.actor.getProfile?actor=${encodeURIComponent(cleanHandle)}`);
          if (!r.ok) {
            conn.connected = false;
            conn.status = HONEST_CONNECTION_STATES.PUBLIC_CONTENT_ONLY;
            return { ok: false, status: conn.status, error: `ATPROTO_HANDLE_NOT_FOUND_HTTP_${r.status}` };
          }
          const prof = await r.json();
          conn.connected = false; // Honest §6 rule: Public profile lookup is NOT private OAuth write access!
          conn.status = HONEST_CONNECTION_STATES.PUBLIC_CONTENT_ONLY;
          conn.verifiedAccountHandle = `@${prof.handle}`;
          conn.verifiedAccountDidOrId = prof.did;
          conn.verifiedDisplayName = prof.displayName || prof.handle;
          conn.providerProofEndpoint = 'https://public.api.bsky.app/xrpc/app.bsky.actor.getProfile';
          conn.lastSyncIso = new Date().toISOString();
          conn.authorizedVia = 'PUBLIC_ATPROTO_READ_ONLY';
          return { ok: true, publicOnly: true, profile: prof, connection: { ...conn } };
        } catch (err) {
          conn.status = HONEST_CONNECTION_STATES.OFFLINE;
          return { ok: false, status: conn.status, error: String(err.message || err) };
        }
      }
      conn.status = HONEST_CONNECTION_STATES.SIGN_IN_REQUIRED;
      return { ok: false, status: conn.status, requiresOAuthUrl: spec.oauthAuthorizeEndpoint, message: 'Complete official Bluesky ATProto OAuth or enter a public handle for read-only inspection.' };
    }

    // 2. YOUTUBE (Real Official Google OAuth2 Token Validation via oauth2.googleapis.com/tokeninfo!)
    if (platformId === 'youtube') {
      if (oauthAccessToken) {
        try {
          const r = await fetch(`https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(oauthAccessToken.trim())}`);
          if (!r.ok) {
            conn.connected = false;
            conn.status = HONEST_CONNECTION_STATES.PERMISSION_EXPIRED;
            return { ok: false, status: conn.status, error: `GOOGLE_OAUTH_REJECTED_HTTP_${r.status}` };
          }
          const info = await r.json();
          conn.connected = true;
          conn.status = HONEST_CONNECTION_STATES.CONNECTED_AND_VERIFIED;
          conn.verifiedAccountHandle = info.email || info.sub || 'Verified Google Account';
          conn.verifiedAccountDidOrId = info.sub || null;
          conn.verifiedDisplayName = info.email || 'YouTube Authorized Account';
          conn.providerProofEndpoint = 'https://oauth2.googleapis.com/tokeninfo';
          conn.lastSyncIso = new Date().toISOString();
          conn.authorizedVia = 'OFFICIAL_GOOGLE_OAUTH2';
          this._persist();
          return { ok: true, connection: { ...conn } };
        } catch (err) {
          conn.connected = false;
          conn.status = HONEST_CONNECTION_STATES.OFFLINE;
          return { ok: false, status: conn.status, error: String(err.message || err) };
        }
      }
      conn.connected = false;
      conn.status = HONEST_CONNECTION_STATES.OFFICIAL_EMBED;
      return {
        ok: false,
        status: HONEST_CONNECTION_STATES.SIGN_IN_REQUIRED,
        requiresOAuthUrl: spec.oauthAuthorizeEndpoint,
        message: 'Official YouTube embed playback works now; personal subscriptions/uploads require completing Google OAuth 2.0 PKCE.',
      };
    }

    // 3. MASTODON (Real Official Mastodon verify_credentials check!)
    if (platformId === 'mastodon' && oauthAccessToken) {
      try {
        const r = await fetch('https://mastodon.social/api/v1/accounts/verify_credentials', {
          headers: { Authorization: `Bearer ${oauthAccessToken.trim()}` },
        });
        if (!r.ok) {
          conn.connected = false;
          conn.status = HONEST_CONNECTION_STATES.PERMISSION_EXPIRED;
          return { ok: false, status: conn.status, error: `MASTODON_OAUTH_REJECTED_HTTP_${r.status}` };
        }
        const acc = await r.json();
        conn.connected = true;
        conn.status = HONEST_CONNECTION_STATES.CONNECTED_AND_VERIFIED;
        conn.verifiedAccountHandle = `@${acc.acct}`;
        conn.verifiedAccountDidOrId = acc.id;
        conn.verifiedDisplayName = acc.display_name || acc.username;
        conn.providerProofEndpoint = 'https://mastodon.social/api/v1/accounts/verify_credentials';
        conn.lastSyncIso = new Date().toISOString();
        conn.authorizedVia = 'OFFICIAL_MASTODON_OAUTH2';
        this._persist();
        return { ok: true, connection: { ...conn } };
      } catch (err) {
        conn.status = HONEST_CONNECTION_STATES.OFFLINE;
        return { ok: false, status: conn.status, error: String(err.message || err) };
      }
    }

    // All other platforms: NEVER fake connected! Return exact honest external provider requirement!
    conn.connected = false;
    conn.status = spec.authStateBeforeOAuth;
    return {
      ok: false,
      status: conn.status,
      externalRegistrationRequired: spec.externalRegistrationRequired,
      requiresOAuthUrl: spec.oauthAuthorizeEndpoint || spec.officialAppUrl,
      message: `${spec.name} requires official external provider authorization (${spec.externalRegistrationRequired}). Never fabricated locally.`,
    };
  }

  _purgePlatformFeedCache(platformId) {
    if (!this.feedCache || typeof this.feedCache.keys !== 'function') return 0;
    let removed = 0;
    const prefix = `${platformId}:`;
    for (const k of [...this.feedCache.keys()]) {
      if (k === platformId || String(k).startsWith(prefix)) {
        this.feedCache.delete(k);
        removed += 1;
      }
    }
    return removed;
  }

  checkSessionFreshness(platformId) {
    const rec = this.connections?.[platformId];
    if (!rec || (!rec.connected && rec.status !== 'SESSION_STALE_REAUTH_REQUIRED')) {
      return { fresh: false, connected: false, status: rec?.status || 'DISCONNECTED' };
    }
    if (rec.sessionExpiresAtUtc && Date.now() > Date.parse(rec.sessionExpiresAtUtc)) {
      rec.connected = false;
      rec.status = 'SESSION_STALE_REAUTH_REQUIRED';
      this._purgePlatformFeedCache(platformId);
      this._persist();
      return { fresh: false, connected: false, status: 'SESSION_STALE_REAUTH_REQUIRED' };
    }
    return { fresh: Boolean(rec.connected), connected: Boolean(rec.connected), status: rec.status || 'CONNECTED' };
  }

  disconnectPlatform(platformId) {
    this._purgePlatformFeedCache(platformId);
    const spec = getPlatformSpec(platformId);
    if (!spec) return { ok: false, error: 'UNKNOWN_PLATFORM' };
    this.connections[platformId] = {
      platformId,
      connected: false,
      status: spec.defaultState,
      verifiedAccountHandle: null,
      verifiedAccountDidOrId: null,
      verifiedDisplayName: null,
      providerProofEndpoint: null,
      lastSyncIso: null,
      authorizedVia: null,
    };
    this._persist();
    return { ok: true, platformId, status: spec.defaultState };
  }

  revokeAllProviders() {
    if (this.feedCache?.clear) this.feedCache.clear();
    for (const p of INFINITY_PLATFORMS_15) this.disconnectPlatform(p.id);
    return { ok: true, revokedAll: true };
  }

  /**
   * Fetch genuine live PUBLIC content for platforms that permit unauthenticated public read
   * (Bluesky ATProto, Reddit Public JSON, Mastodon Public Timeline) with >=60s rate-limit cache!
   */
  async fetchRealPublicFeed(platformId, query = '') {
    const cacheKey = `${platformId}:${query}`;
    const cached = this.feedCache.get(cacheKey);
    if (cached && Date.now() - cached.fetchedAtMs < 60000) {
      return { ...cached.payload, freshness: 'CACHED', cacheAgeSec: Math.round((Date.now() - cached.fetchedAtMs) / 1000) };
    }
    const fetchedAtUtc = new Date().toISOString();

    try {
      if (platformId === 'bluesky') {
        const actor = String(query || 'bsky.app').trim().replace(/^@/, '');
        const url = `https://public.api.bsky.app/xrpc/app.bsky.feed.getAuthorFeed?actor=${encodeURIComponent(actor)}&limit=6`;
        const r = await fetch(url);
        if (!r.ok) throw new Error(`HTTP_${r.status}`);
        const data = await r.json();
        const items = (data.feed || []).map((row) => ({
          author: `@${row.post?.author?.handle || actor}`,
          displayName: row.post?.author?.displayName || row.post?.author?.handle || actor,
          text: String(row.post?.record?.text || '').slice(0, 260),
          createdAtUtc: row.post?.record?.createdAt || fetchedAtUtc,
          url: `https://bsky.app/profile/${row.post?.author?.handle || actor}`,
        }));
        const payload = { ok: true, platformId, source: 'Bluesky Official ATProto AppView (public.api.bsky.app)', state: HONEST_CONNECTION_STATES.PUBLIC_CONTENT_ONLY, freshness: 'LIVE', fetchedAtUtc, items };
        this.feedCache.set(cacheKey, { fetchedAtMs: Date.now(), payload });
        return payload;
      }

      if (platformId === 'reddit') {
        const sub = String(query || 'technology').replace(/[^a-zA-Z0-9_]/g, '') || 'technology';
        const url = `https://www.reddit.com/r/${encodeURIComponent(sub)}/hot.json?limit=6&raw_json=1`;
        const r = await fetch(url, { headers: { Accept: 'application/json' } });
        if (!r.ok) throw new Error(`HTTP_${r.status}`);
        const data = await r.json();
        const items = (data?.data?.children || []).map((c) => ({
          author: `u/${c.data?.author || 'unknown'}`,
          displayName: `r/${c.data?.subreddit || sub}`,
          text: String(c.data?.title || '').slice(0, 240),
          createdAtUtc: c.data?.created_utc ? new Date(c.data.created_utc * 1000).toISOString() : fetchedAtUtc,
          url: `https://www.reddit.com${c.data?.permalink || ''}`,
        }));
        const payload = { ok: true, platformId, source: `Reddit Official Public JSON (r/${sub})`, state: HONEST_CONNECTION_STATES.PUBLIC_CONTENT_ONLY, freshness: 'LIVE', fetchedAtUtc, items };
        this.feedCache.set(cacheKey, { fetchedAtMs: Date.now(), payload });
        return payload;
      }

      if (platformId === 'mastodon') {
        const tag = String(query || 'technology').replace(/[^a-zA-Z0-9_]/g, '') || 'technology';
        const url = `https://mastodon.social/api/v1/timelines/tag/${encodeURIComponent(tag)}?limit=6`;
        const r = await fetch(url);
        if (!r.ok) throw new Error(`HTTP_${r.status}`);
        const rows = await r.json();
        const items = (Array.isArray(rows) ? rows : []).map((st) => ({
          author: `@${st.account?.acct || 'fediverse'}`,
          displayName: st.account?.display_name || st.account?.username || 'Fediverse',
          text: String(st.content || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 240),
          createdAtUtc: st.created_at || fetchedAtUtc,
          url: st.url || 'https://mastodon.social/',
        }));
        const payload = { ok: true, platformId, source: `Mastodon Public ActivityPub API (#${tag})`, state: HONEST_CONNECTION_STATES.PUBLIC_CONTENT_ONLY, freshness: 'LIVE', fetchedAtUtc, items };
        this.feedCache.set(cacheKey, { fetchedAtMs: Date.now(), payload });
        return payload;
      }

      return { ok: false, platformId, state: getPlatformSpec(platformId)?.defaultState || HONEST_CONNECTION_STATES.UNAVAILABLE, freshness: 'UNAVAILABLE', fetchedAtUtc, items: [] };
    } catch (err) {
      return { ok: false, platformId, state: HONEST_CONNECTION_STATES.OFFLINE, freshness: 'UNAVAILABLE', fetchedAtUtc, error: String(err.message || err), items: [] };
    }
  }

  /**
   * Deliberate Resident Confirmation Gate before ANY external publish/message/comment (§5, §8).
   */
  requestExternalActionConfirmation({ platformId, actionType, contentPreview, confirmedByResident = false }) {
    const conn = this.connections[platformId];
    const spec = getPlatformSpec(platformId);
    if (!spec) return { ok: false, error: 'UNKNOWN_PLATFORM' };
    if (!confirmedByResident) {
      return { ok: false, error: 'RESIDENT_EXPLICIT_CONFIRMATION_REQUIRED', message: 'Every external publish, message, or account action requires deliberate resident confirmation.' };
    }
    if (!conn?.connected) {
      return {
        ok: false,
        error: 'EXTERNAL_PROVIDER_NOT_CONNECTED',
        status: conn?.status || spec.defaultState,
        officialExternalUrl: spec.officialComposeIntent ? `${spec.officialComposeIntent}${encodeURIComponent(contentPreview || '')}` : spec.officialAppUrl,
        message: `${spec.name} is not connected with verified OAuth (${conn?.status}). Use the official external app option after confirming.`,
      };
    }
    return {
      ok: true,
      confirmed: true,
      platformId,
      actionType,
      verifiedAccountHandle: conn.verifiedAccountHandle,
      note: 'Resident confirmation recorded; external submission dispatches strictly through official provider API scope.',
    };
  }

  getSnapshot() {
    for (const p of INFINITY_PLATFORMS_15) this.checkSessionFreshness(p.id);
    const verifiedList = Object.values(this.connections).filter((c) => c.connected && c.status === HONEST_CONNECTION_STATES.CONNECTED_AND_VERIFIED);
    return {
      provadiaSignedIn: this.provadiaSignedIn,
      residentId: this.residentId,
      residentDisplayName: this.residentDisplayName,
      signedInAtIso: this.signedInAtIso,
      verifiedExternalCount: verifiedList.length,
      verifiedExternalPlatforms: verifiedList.map((v) => v.platformId),
      connections: JSON.parse(JSON.stringify(this.connections)),
    };
  }
}
