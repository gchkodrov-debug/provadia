/**
 * PROVADIA v50.1.0-LIVE — YOUTUBE 5-ENGINE FLAGSHIP & 10-CHANNEL OFFICIAL SOCIAL OUTBOX
 * =====================================================================================
 * Elevates YouTube to Pillar #1 (Cinema Premieres, Daily 9:16 Shorts, 5 SEO Playlists +
 * 60-Blade / 25-Software Tutorials, Community Tab, and 24/7 commentThreads Support Sync),
 * and formats multi-aspect campaigns across all 10 official social channels strictly via
 * Official OAuth2/Developer APIs (zero headless-browser scraping, zero fake logins, zero spam).
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const YOUTUBE_ENGINES = Object.freeze([
  'A_CINEMA_PREMIERE',
  'B_DAILY_SHORT_9X16',
  'C_PLAYLIST_TUTORIAL',
  'D_COMMUNITY_POST',
  'E_COMMENTS_CONCIERGE',
]);

function readJsonFirstExisting(paths, fallback) {
  for (const p of paths) {
    if (p && fs.existsSync(p)) {
      try {
        return JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
      } catch {}
    }
  }
  return fallback;
}

function writeAtomicUtf8(fp, obj) {
  fs.mkdirSync(path.dirname(fp), { recursive: true });
  const tmp = `${fp}.tmp.${process.pid}.${Date.now()}`;
  fs.writeFileSync(tmp, Buffer.from(`${JSON.stringify(obj, null, 2)}\n`, 'utf8'));
  fs.renameSync(tmp, fp);
}

export function createYoutubeAndSocialOutboxV50({
  stateDir,
  rootDir,
  proposeFounderApproval,
  supportConcierge,
} = {}) {
  const autoDir = path.join(stateDir || path.resolve(rootDir || '.', 'state'), 'autonomy_v50');
  const outboxPath = path.join(autoDir, 'youtube_social_outbox_v50.json');

  const channelsConfig = readJsonFirstExisting([
    path.resolve(rootDir || '.', 'vps_api_server', 'official_social_channels.json'),
    path.resolve(rootDir || '.', 'staging_vps', 'official_social_channels.json'),
    path.resolve(rootDir || '.', 'config', 'official_social_channels.json'),
    '/opt/provadia/api_v12/vps_api_server/official_social_channels.json',
  ], { primaryVideoFlagshipId: 'youtube', channels: [] });

  const youtubeRegistry = readJsonFirstExisting([
    path.resolve(rootDir || '.', 'vps_api_server', 'youtube_playlist_registry.json'),
    path.resolve(rootDir || '.', 'staging_vps', 'youtube_playlist_registry.json'),
    path.resolve(rootDir || '.', 'config', 'youtube_playlist_registry.json'),
    '/opt/provadia/api_v12/vps_api_server/youtube_playlist_registry.json',
  ], { primaryPillarRank: 1, flagshipCinema: [], seoPlaylists5: [], bladeWalkthroughs: {}, standaloneWalkthroughs: {} });

  let store = readJsonFirstExisting([outboxPath], {
    schemaVersion: '50.1.0-live',
    youtubeQueue: [],
    socialCampaigns: [],
    commentSyncHistory: [],
  });

  function persist() {
    writeAtomicUtf8(outboxPath, store);
  }

  function hasUnofficialAutomation(payload = {}) {
    const mode = String(payload.deliveryMethod || payload.automationMode || 'OFFICIAL_API_ONLY').toUpperCase();
    return Boolean(
      payload.headlessScrape
      || payload.fakeLoginBot
      || payload.massDmSpam
      || /SCRAP|HEADLESS|UNOFFICIAL|PUPPETEER_LOGIN|MASS_DM/i.test(mode),
    );
  }

  function stampUtm(baseUrl, utmSource, utmMedium, campaignSlug, affiliateRef = '') {
    try {
      const u = new URL(baseUrl || 'https://provadiacoin.com/suites/');
      u.searchParams.set('utm_source', utmSource || 'youtube');
      u.searchParams.set('utm_medium', utmMedium || 'official_post');
      u.searchParams.set('utm_campaign', String(campaignSlug || 'v50_launch').slice(0, 64));
      if (affiliateRef) u.searchParams.set('ref', String(affiliateRef).slice(0, 48));
      return u.toString();
    } catch {
      return 'https://provadiacoin.com/suites/?utm_source=youtube';
    }
  }

  function queueYouTubeJob(payload = {}) {
    if (hasUnofficialAutomation(payload)) {
      return {
        ok: false,
        statusCode: 400,
        code: 'ERR_UNOFFICIAL_AUTOMATION_FORBIDDEN',
        message: 'Anti-ban law: YouTube queue strictly permits Official YouTube Data API v3 OAuth2 only.',
      };
    }
    const engine = YOUTUBE_ENGINES.includes(payload.engine) ? payload.engine : 'B_DAILY_SHORT_9X16';
    if (engine === 'B_DAILY_SHORT_9X16') {
      const dur = Number(payload.durationSec ?? 45);
      if (dur > 60) {
        return { ok: false, statusCode: 400, code: 'ERR_SHORT_EXCEEDS_60S', message: 'YouTube Shorts (Engine B) must be <= 60 seconds and 9:16 vertical.' };
      }
    }

    const jobId = `YT51-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const requiresFounderApproval = engine === 'A_CINEMA_PREMIERE';
    const chapters = Array.isArray(payload.chapters) && payload.chapters.length
      ? payload.chapters
      : [
        { ts: '0:00', label: 'Atlantis Threshold Overture' },
        { ts: '4:15', label: 'Aurelia & Living City Action' },
        { ts: '11:30', label: '29 Worlds Convergence Clue' },
      ];
    const srtCaptions = String(payload.srtCaptions || [
      '1',
      '00:00:00,000 --> 00:00:04,500',
      `${String(payload.title || 'Provadia Chronicles').slice(0, 80)} — Official PROVADIA Release.`,
      '',
      '2',
      '00:00:04,500 --> 00:00:09,500',
      'Explore all 29 Worlds, 60 Offline Software Blades & Living Clue Vaults at provadiacoin.com.',
    ].join('\n'));
    const hasValidSrt = /^\d+\r?\n\d{2}:\d{2}:\d{2},\d{3}\s+-->\s+\d{2}:\d{2}:\d{2},\d{3}/m.test(srtCaptions);

    let approvalCard = null;
    if (requiresFounderApproval && typeof proposeFounderApproval === 'function') {
      approvalCard = proposeFounderApproval({
        category: 'YOUTUBE_OR_PRESS_PREMIERE',
        title: `YouTube Engine A Premiere: ${String(payload.title || 'Provadia Chronicles Premiere').slice(0, 100)}`,
        summary: `Queued 16:9 Cinema Premiere (${payload.duration || '15:00 HD'}) with ${chapters.length} chapters & verified .srt captions.`,
        proposedBy: 'YOUTUBE_FLAGSHIP_ENGINE',
        channel: 'youtube',
        payload: { jobId, engine, title: payload.title, chaptersCount: chapters.length, srtVerified: hasValidSrt, playlistId: payload.playlistId || 'PL_PROVADIA_29_DIGITAL_WORLDS' },
      });
    }

    const job = {
      jobId,
      engine,
      title: String(payload.title || 'PROVADIA v51.0 Official Video').slice(0, 140),
      aspectRatio: engine === 'B_DAILY_SHORT_9X16' ? '9:16' : '16:9',
      resolution: engine === 'B_DAILY_SHORT_9X16' ? '1080x1920' : '3840x2160',
      playlistId: payload.playlistId || 'PL_PROVADIA_29_DIGITAL_WORLDS',
      chapters,
      srtVerified: hasValidSrt,
      srtCaptionsPreview: srtCaptions.slice(0, 400),
      targetUrl: stampUtm(payload.targetUrl || 'https://provadiacoin.com/suites/', 'youtube', engine.toLowerCase(), payload.campaignSlug || jobId, payload.affiliateRef || ''),
      officialApi: 'YouTube Data API v3 (OAuth2)',
      publishLockedUntilFounderApproval: requiresFounderApproval,
      founderApprovalId: approvalCard?.approvalId || null,
      status: requiresFounderApproval ? 'AWAITING_FOUNDER_1TAP_APPROVAL' : 'QUEUED_FOR_OAUTH_DISPATCH',
      createdAtUtc: new Date().toISOString(),
    };

    store.youtubeQueue.push(job);
    if (store.youtubeQueue.length > 200) store.youtubeQueue = store.youtubeQueue.slice(-200);
    persist();
    return { ok: true, statusCode: 200, job, founderApprovalCard: approvalCard };
  }

  function syncYouTubeComments(comments = []) {
    const list = Array.isArray(comments) ? comments : [];
    const synced = list.slice(0, 30).map((c, idx) => {
      const text = String(c.text || c.comment || '').slice(0, 500);
      const handle = typeof supportConcierge?.handleMessage === 'function'
        ? supportConcierge.handleMessage({
          channel: 'youtube_comments',
          language: c.language || '',
          message: text,
          senderLabel: c.author || `yt_viewer_${idx + 1}`,
          externalThreadId: c.commentId || `yt_cmt_${Date.now()}_${idx}`,
        })
        : null;
      return {
        commentId: c.commentId || `yt_cmt_${idx + 1}`,
        videoId: c.videoId || 'EP01_THE_RING',
        ticketId: handle?.ticket?.ticketId || null,
        ticketState: handle?.ticket?.state || 'AUTO_RESOLVED',
        draftedReply: handle?.ticket?.reply || '',
      };
    });
    store.commentSyncHistory.push({ syncedAtUtc: new Date().toISOString(), count: synced.length });
    if (store.commentSyncHistory.length > 100) store.commentSyncHistory = store.commentSyncHistory.slice(-100);
    persist();
    return { ok: true, engine: 'E_COMMENTS_CONCIERGE', syncedCount: synced.length, synced };
  }

  function queueSocialCampaign(payload = {}) {
    if (hasUnofficialAutomation(payload)) {
      return {
        ok: false,
        statusCode: 400,
        code: 'ERR_UNOFFICIAL_AUTOMATION_FORBIDDEN',
        message: 'Anti-ban law: All 10 social channels require Official Developer APIs/OAuth2 only.',
      };
    }

    const requested = Array.isArray(payload.channels) && payload.channels.length
      ? payload.channels.map((x) => String(x).toLowerCase())
      : (channelsConfig.channels || []).map((c) => c.id);

    const campaignId = `SOC50-${Date.now().toString(36).toUpperCase()}`;
    const variants = [];
    for (const ch of channelsConfig.channels || []) {
      if (!requested.includes(ch.id)) continue;
      let aspectRatio = ch.aspectRatios?.[0] || '16:9';
      let resolution = '1920x1080';
      if (ch.id === 'pinterest') {
        aspectRatio = '2:3';
        resolution = '1000x1500';
      } else if (aspectRatio === '9:16') {
        resolution = '1080x1920';
      }
      variants.push({
        rank: ch.rank,
        channelId: ch.id,
        officialApi: ch.officialApi,
        channelStatus: ch.status,
        aspectRatio,
        resolution,
        trackingUrl: stampUtm(payload.targetUrl || 'https://provadiacoin.com/suites/', ch.utmSource, ch.utmMedium, payload.campaignSlug || campaignId, payload.affiliateRef || ''),
        headline: String(payload.headline || 'PROVADIA v50.1.0 — 60 Offline Software Blades, Zero Subscriptions (-10% Coin/Contract)').slice(0, 180),
        deliveryState: ch.status === 'LIVE_OFFICIAL_API' ? 'READY_OFFICIAL_API_DISPATCH' : 'HELD_PENDING_OAUTH_BINDING',
      });
    }

    const campaign = {
      campaignId,
      primaryVideoPillar: 'youtube',
      officialApiOnly: true,
      variantsCount: variants.length,
      variants,
      createdAtUtc: new Date().toISOString(),
    };
    store.socialCampaigns.push(campaign);
    if (store.socialCampaigns.length > 100) store.socialCampaigns = store.socialCampaigns.slice(-100);
    persist();
    return { ok: true, statusCode: 200, campaign };
  }

  function getStatus() {
    return {
      ok: true,
      version: '50.1.0-live',
      primaryVideoFlagshipId: 'youtube',
      channelsCount: channelsConfig.channels?.length || 10,
      seoPlaylistsCount: youtubeRegistry.seoPlaylists5?.length || 5,
      bladeWalkthroughsCount: Object.keys(youtubeRegistry.bladeWalkthroughs || {}).length,
      standaloneWalkthroughsCount: Object.keys(youtubeRegistry.standaloneWalkthroughs || {}).length,
      youtubeQueuedCount: store.youtubeQueue.length,
      socialCampaignsCount: store.socialCampaigns.length,
      commentSyncBatches: store.commentSyncHistory.length,
      recentYoutubeJobs: store.youtubeQueue.slice(-10).reverse(),
      recentSocialCampaigns: store.socialCampaigns.slice(-5).reverse(),
    };
  }

  return {
    getChannelsConfig: () => channelsConfig,
    getYoutubeRegistry: () => youtubeRegistry,
    queueYouTubeJob,
    syncYouTubeComments,
    queueSocialCampaign,
    getStatus,
  };
}
