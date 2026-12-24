/**
 * PROVADIA v50.1.0-LIVE — UNIFIED AUTONOMOUS EMPIRE & YOUTUBE FLAGSHIP API MOUNT
 * ==============================================================================
 * Mounts /api/v50/* and /api/autonomy/* into provadia_civilization_api_server_v12.mjs:
 *   - GET  /api/v50/status
 *   - GET  /api/autonomy/watchdog/status        (and POST /api/autonomy/watchdog/run)
 *   - POST /api/autonomy/support/message        (7 channels, 8 languages, Iron-Salt firewall)
 *   - GET  /api/autonomy/support/tickets
 *   - POST /api/autonomy/support/firewall-audit (10-vector adversarial prompt-injection audit)
 *   - GET  /api/autonomy/youtube/registry
 *   - POST /api/autonomy/youtube/queue          (5-Engine official OAuth2 queue)
 *   - POST /api/autonomy/youtube/comments-sync  (commentThreads -> Channel #3 concierge)
 *   - GET  /api/autonomy/social-channels
 *   - GET  /api/autonomy/social-outbox          (and POST /api/autonomy/social-outbox/queue)
 *   - GET  /api/autonomy/founder-approvals
 *   - POST /api/autonomy/founder-approvals/propose
 *   - POST /api/autonomy/founder-approvals/decide (requires Ed25519 OR Muse HMAC)
 *   - GET  /api/autonomy/executive-digest       (5-Bullet Daily Executive Pulse)
 *   - GET  /api/autonomy/muse-bridge/contract   (Captain Muse v50.1.0 runtime contract)
 *   - POST /api/autonomy/muse-bridge            (HMAC-SHA256 verified Captain Muse sync)
 */

export const V50_MOUNT_VERSION = '50.1.0-live';

export async function handleV50AutonomyRoutes(req, res, url, method, ctx) {
  const p = url.pathname.replace(/\/+$/, '') || '/';
  const {
    readJsonBody,
    sendJson,
    ironSalt,
    watchdog,
    founderApprovals,
    supportConcierge,
    youtubeSocial,
  } = ctx;

  if (method === 'GET' && (p === '/api/v50/status' || p === '/api/autonomy/status')) {
    const wd = watchdog.getStatus();
    const sup = supportConcierge.getSummary();
    const yt = youtubeSocial.getStatus();
    const fa = founderApprovals.listApprovals({ status: 'PENDING_FOUNDER_APPROVAL' });
    return sendJson(res, {
      ok: true,
      releaseId: 'PROVADIA_V50_1_0_LIVE',
      version: V50_MOUNT_VERSION,
      primaryVideoFlagshipId: 'youtube',
      overallHealth: wd.overallHealth,
      supportChannelsCount: 7,
      supportLanguagesCount: 8,
      socialChannelsCount: yt.channelsCount,
      seoPlaylistsCount: yt.seoPlaylistsCount,
      bladeWalkthroughsCount: yt.bladeWalkthroughsCount,
      standaloneWalkthroughsCount: yt.standaloneWalkthroughsCount,
      pendingFounderApprovalsCount: fa.pendingCount,
      watchdogTotals: wd.totals,
      supportTotals: sup.totals,
      ironSalt: ironSalt.getStatus(),
      houseCloudAiSpendUsd: 0,
    });
  }

  if (method === 'GET' && p === '/api/autonomy/watchdog/status') {
    return sendJson(res, watchdog.getStatus());
  }

  if (method === 'POST' && p === '/api/autonomy/watchdog/run') {
    const body = await readJsonBody(req).catch(() => ({}));
    const out = await watchdog.runCycle({
      simulateDrift: Boolean(body?.simulateDrift),
      reason: String(body?.reason || 'manual_api_trigger').slice(0, 64),
    });
    return sendJson(res, out);
  }

  if (method === 'POST' && p === '/api/autonomy/support/message') {
    const body = await readJsonBody(req);
    const out = supportConcierge.handleMessage(body || {});
    return sendJson(res, out, 200);
  }

  if (method === 'GET' && p === '/api/autonomy/support/tickets') {
    return sendJson(res, supportConcierge.getSummary());
  }

  if (method === 'POST' && p === '/api/autonomy/support/firewall-audit') {
    const body = await readJsonBody(req).catch(() => ({}));
    const out = supportConcierge.runAdversarialAudit(body?.vectors);
    return sendJson(res, out, out.ok ? 200 : 500);
  }

  if (method === 'GET' && p === '/api/autonomy/youtube/registry') {
    return sendJson(res, { ok: true, version: V50_MOUNT_VERSION, ...youtubeSocial.getYoutubeRegistry() });
  }

  if (method === 'POST' && p === '/api/autonomy/youtube/queue') {
    const body = await readJsonBody(req);
    const out = youtubeSocial.queueYouTubeJob(body || {});
    return sendJson(res, out, out.statusCode || (out.ok ? 200 : 400));
  }

  if (method === 'POST' && p === '/api/autonomy/youtube/comments-sync') {
    const body = await readJsonBody(req);
    const out = youtubeSocial.syncYouTubeComments(body?.comments || []);
    return sendJson(res, out, 200);
  }

  if (method === 'GET' && p === '/api/autonomy/social-channels') {
    return sendJson(res, { ok: true, version: V50_MOUNT_VERSION, ...youtubeSocial.getChannelsConfig() });
  }

  if (method === 'GET' && p === '/api/autonomy/social-outbox') {
    return sendJson(res, youtubeSocial.getStatus());
  }

  if (method === 'POST' && p === '/api/autonomy/social-outbox/queue') {
    const body = await readJsonBody(req);
    const out = youtubeSocial.queueSocialCampaign(body || {});
    return sendJson(res, out, out.statusCode || (out.ok ? 200 : 400));
  }

  if (method === 'GET' && p === '/api/autonomy/founder-approvals') {
    const status = url.searchParams.get('status') || 'ALL';
    return sendJson(res, founderApprovals.listApprovals({ status }));
  }

  if (method === 'POST' && p === '/api/autonomy/founder-approvals/propose') {
    const body = await readJsonBody(req);
    const item = founderApprovals.proposeApproval(body || {});
    return sendJson(res, { ok: true, approval: item }, 200);
  }

  if (method === 'POST' && p === '/api/autonomy/founder-approvals/decide') {
    const body = await readJsonBody(req);
    const rawBody = JSON.stringify(body || {});
    const out = founderApprovals.decideApproval({
      approvalId: body?.approvalId,
      action: body?.action,
      editedNote: body?.editedNote,
      editedPayload: body?.editedPayload,
      headers: req.headers || {},
      rawBody,
      body: body || {},
    });
    return sendJson(res, out, out.statusCode || (out.ok ? 200 : 401));
  }

  if (method === 'GET' && p === '/api/autonomy/executive-digest') {
    return sendJson(res, founderApprovals.getExecutiveDigest());
  }

  if (method === 'GET' && p === '/api/autonomy/muse-bridge/contract') {
    return sendJson(res, {
      ok: true,
      version: V50_MOUNT_VERSION,
      protocol: 'HMAC-SHA256 (x-muse-signature + x-muse-timestamp <= 300s)',
      zeroTrustRules: [
        'Captain Muse operates Tier-1/Tier-2 concierge and official API publishing outside the financial perimeter.',
        'Never issue refunds, sign wallets, move treasury PRV/SOL, or mutate live pricing autonomously.',
        'Tier-3 actions route strictly to /api/autonomy/founder-approvals/propose (1-Tap Founder Approval).',
        'Anti-ban law: Official APIs/OAuth2 only across all 10 social channels (#1 YouTube).',
      ],
      endpoints: [
        'GET  /api/autonomy/watchdog/status',
        'POST /api/autonomy/support/message',
        'POST /api/autonomy/youtube/comments-sync',
        'POST /api/autonomy/social-outbox/queue',
        'GET  /api/autonomy/founder-approvals',
        'POST /api/autonomy/founder-approvals/decide',
        'POST /api/autonomy/muse-bridge',
      ],
    });
  }

  if (method === 'POST' && p === '/api/autonomy/muse-bridge') {
    const body = await readJsonBody(req);
    const rawBody = JSON.stringify(body || {});
    const auth = founderApprovals.verifyMuseHmacHeaders(req.headers || {}, rawBody);
    if (!auth.ok) {
      return sendJson(res, {
        ok: false,
        code: 'FAIL_CLOSED_MUSE_HMAC_REQUIRED',
        reason: auth.reason,
        message: 'Captain Muse bridge requires valid HMAC-SHA256 x-muse-signature & fresh x-muse-timestamp.',
      }, 401);
    }

    const op = String(body?.op || 'HEARTBEAT_SYNC').toUpperCase();
    if (op === 'SUPPORT_REPLY_DISPATCH') {
      const r = supportConcierge.handleMessage({
        channel: body.channel || 'telegram',
        language: body.language || '',
        message: body.message || '',
        senderLabel: body.senderLabel || 'captain_muse_relay',
        externalThreadId: body.externalThreadId || null,
      });
      return sendJson(res, { ok: true, op, authMethod: auth.method, result: r }, 200);
    }
    if (op === 'FOUNDER_DECISION_RELAY') {
      const r = founderApprovals.decideApproval({
        approvalId: body.approvalId,
        action: body.action,
        editedNote: body.editedNote,
        headers: req.headers || {},
        rawBody,
        body,
      });
      return sendJson(res, r, r.statusCode || 200);
    }
    return sendJson(res, {
      ok: true,
      op,
      version: V50_MOUNT_VERSION,
      authMethod: auth.method,
      timestampUtc: auth.timestampUtc,
      watchdogHealth: watchdog.getStatus().overallHealth,
      pendingFounderApprovalsCount: founderApprovals.listApprovals({ status: 'PENDING_FOUNDER_APPROVAL' }).pendingCount,
    }, 200);
  }

  return false;
}
