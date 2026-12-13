/**
 * PROVADIA — FILE 275 (v21.0.0-rc1)
 * JOB B — RPG STAGE 1: IN-GAME PLAYER TEXT CHAT & 3D OVERHEAD SPEECH BUBBLES (SLICE-RPG-COMM-01)
 *
 * 100% PROVADIA OWN BUILD — Zero Discord/Telegram, Zero Switch Commons Clause overlap,
 * Zero external npm/CDN dependencies — Pure ES Module (Browser + Node safe).
 *
 * Capabilities & Safety Fences:
 * - Authenticated citizens only (existing PROVADIA Passport/citizen identity; rejects anonymous sends).
 * - 3 In-District Scopes:
 *     (a) WHISPER   : 1-on-1 mutual-invite Friend Whisper DM
 *     (b) PARTY     : 2-4 player Party Rune channel (6-char uppercase code, hard 4-player cap)
 *     (c) PROXIMITY : 25m Local Island Proximity spatial chat with 3D overhead speech bubbles
 * - Safety from Line 1 (Client Preview + Server Sync):
 *     * Profanity / hate filter
 *     * Web3 scam & phishing link stripping (external URLs, fake airdrops, seed-phrase lures)
 *     * Sliding-window rate limiter & hard 240-character limit
 *     * 1-click Mute / Server-Side Bidirectional Block (carries over to Job C Voice & Job D Video)
 *     * 1-click Report to 30-day quiet House Moderation Review Hold
 *     * Explicit 30-day log-retention notice printed in HUD & state
 * - Real-time VPS SSE/HTTP transport + BroadcastChannel multi-tab sync + graceful offline degradation.
 */

export const RPG_TEXT_CHAT_VERSION = '21.0.0-rc1';
export const MAX_CHAT_CHARS = 240;
export const PROXIMITY_RADIUS_M = 25.0;
export const MAX_PARTY_SIZE = 4;
export const MIN_PARTY_SIZE = 2;
export const LOG_RETENTION_DAYS = 30;
export const RETENTION_POLICY_NOTICE =
  'District chat logs are retained for 30 days for safety & House Moderation review, then automatically purged.';

export const CHAT_SCOPES = Object.freeze({
  PROXIMITY: 'PROXIMITY',
  PARTY: 'PARTY',
  WHISPER: 'WHISPER',
});

export const SHARED_COMMS_BLOCK_CHANNEL = 'provadia_rpg_comms_blocks_v21';
export const SHARED_COMMS_CHAT_CHANNEL = 'provadia_rpg_text_chat_v21';

// Deterministic profanity / hate-slur patterns (word-boundary matched, zero external deps)
const PROFANITY_PATTERNS = Object.freeze([
  /\b(f+u+c+k+|sh+i+t+|b+i+t+c+h+|a+s+s+h+o+l+e+|c+u+n+t+|sl+u+t+)\w*\b/gi,
  /\b(k+i+k+e+|n+i+g+g+[ae]r*|f+a+g+g*o*t+|r+e+t+a+r+d+)\w*\b/gi,
  /\b(kill\s+yourself|kys)\b/gi,
]);

// Deterministic Web3 scam, phishing URL, and seed-phrase lure detectors
const EXTERNAL_URL_RE = /\b((?:https?:\/\/|www\.)[^\s<>"{}|\\^`[\]]+|(?:t\.me|discord\.gg|bit\.ly|tinyurl\.com|linktr\.ee)\/[^\s]+|\b[a-z0-9-]+\.(?:xyz|top|click|gq|tk|ml|cf|ru|io|app|org|net|com)\/[^\s]*)/gi;

const WEB3_SCAM_LURE_PATTERNS = Object.freeze([
  { code: 'SEED_PHRASE_LURE', re: /\b(seed\s*phrase|recovery\s*phrase|12\s*words|24\s*words|private\s*key|mnemonic|secret\s*key)\b/i },
  { code: 'FAKE_AIRDROP_LURE', re: /\b(free\s*airdrop|claim\s*airdrop|claim\s*free\s*(?:prv|sol|eth|tokens?)|double\s*your\s*(?:prv|sol|coins?)|instant\s*giveaway)\b/i },
  { code: 'WALLET_DRAIN_LURE', re: /\b(validate\s*wallet|sync\s*wallet|connect\s*to\s*claim|dm\s*for\s*airdrop|send\s*\d+\s*(?:prv|sol|eth)\s*get)\b/i },
]);

const RUNE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Ambiguity-free 32-char rune alphabet

export function generatePartyRuneCode(seedNum = null) {
  let code = '';
  let state = Number.isFinite(seedNum) ? (Math.abs(Math.floor(seedNum)) || 777111) : 0;
  for (let i = 0; i < 6; i += 1) {
    let idx;
    if (Number.isFinite(seedNum)) {
      state = (state * 1664525 + 1013904223) >>> 0;
      idx = state % RUNE_ALPHABET.length;
    } else {
      idx = Math.floor(Math.random() * RUNE_ALPHABET.length);
    }
    code += RUNE_ALPHABET[idx];
  }
  return code;
}

export function isValidPartyRuneCode(code) {
  return /^[A-Z0-9]{6}$/.test(String(code || '').trim().toUpperCase());
}

/**
 * 3D Euclidean distance in meters between two citizen positions ({x, y, z}).
 */
export function distanceMeters3D(posA, posB) {
  if (!posA || !posB) return Infinity;
  const dx = (Number(posA.x) || 0) - (Number(posB.x) || 0);
  const dy = (Number(posA.y) || 0) - (Number(posB.y) || 0);
  const dz = (Number(posA.z) || 0) - (Number(posB.z) || 0);
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

/**
 * Client-side & server-parity sanitizer:
 * - Enforces MAX_CHAT_CHARS (240)
 * - Strips external URLs & phishing links ([link stripped])
 * - Flags Web3 seed-phrase / fake airdrop / wallet-drain lures (blocks hard lures!)
 * - Redacts profanity / hate speech
 */
export function sanitizeChatMessage(rawText) {
  const original = String(rawText ?? '').replace(/[\r\n\t]+/g, ' ').trim();
  const truncated = original.length > MAX_CHAT_CHARS;
  let cleanText = truncated ? original.slice(0, MAX_CHAT_CHARS) : original;

  const strippedLinks = [];
  cleanText = cleanText.replace(EXTERNAL_URL_RE, (match) => {
    strippedLinks.push(match);
    return '[external link stripped]';
  });

  const scamReasons = [];
  for (const rule of WEB3_SCAM_LURE_PATTERNS) {
    if (rule.re.test(original)) {
      scamReasons.push(rule.code);
    }
  }

  let profanityHits = 0;
  for (const re of PROFANITY_PATTERNS) {
    cleanText = cleanText.replace(re, (m) => {
      profanityHits += 1;
      return '*'.repeat(Math.min(6, Math.max(3, m.length)));
    });
  }

  const hardBlocked = scamReasons.length > 0;
  let previewWarning = null;
  if (hardBlocked) {
    previewWarning = `Blocked by Web3 Safety Shield (${scamReasons.join(', ')}): never share seed phrases or airdrop links.`;
  } else if (strippedLinks.length > 0) {
    previewWarning = `${strippedLinks.length} external link(s) stripped by Web3 Safety Shield.`;
  } else if (profanityHits > 0) {
    previewWarning = 'Language filtered by District Safety Shield.';
  } else if (truncated) {
    previewWarning = `Message trimmed to ${MAX_CHAT_CHARS} characters.`;
  }

  return {
    originalText: original,
    cleanText: hardBlocked ? '' : cleanText.trim(),
    truncated,
    strippedLinks,
    scamReasons,
    profanityHits,
    blocked: hardBlocked,
    previewWarning,
  };
}

/**
 * Creates the In-World RPG Text Chat Engine (Job B — SLICE-RPG-COMM-01).
 */
export function createRpgTextChatEngine(opts = {}) {
  const isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined';
  const apiBase = String(opts.apiBase || 'https://api.provadiacoin.com').replace(/\/+$/, '');
  const offlineOnly = Boolean(opts.offlineOnly);
  const rateWindowMs = Math.max(2000, Number(opts.rateWindowMs) || 10000);
  const maxMsgsPerWindow = Math.max(2, Number(opts.maxMsgsPerWindow) || 6);
  const bubbleDurationMs = Math.max(2500, Number(opts.bubbleDurationMs) || 6500);

  let selfCitizen = opts.citizen
    ? {
        id: String(opts.citizen.id || ''),
        name: String(opts.citizen.name || 'Citizen'),
        authenticated: Boolean(opts.citizen.authenticated && opts.citizen.id),
        pos: {
          x: Number(opts.citizen.pos?.x) || 0,
          y: Number(opts.citizen.pos?.y) || 0,
          z: Number(opts.citizen.pos?.z) || 0,
        },
      }
    : { id: '', name: 'Guest', authenticated: false, pos: { x: 0, y: 0, z: 0 } };

  let activeScope = CHAT_SCOPES.PROXIMITY;
  let connectionState = offlineOnly ? 'OFFLINE_DEGRADED' : 'LOCAL_LOOPBACK';
  let eventSource = null;

  const mutedIds = new Set();
  const blockedIds = new Set(); // Severed BOTH directions + carried over to Voice/Video
  const blockedByRemoteIds = new Set();
  const pendingFriendInvitesOut = new Set();
  const pendingFriendInvitesIn = new Set();
  const mutualFriends = new Set(Array.isArray(opts.initialFriends) ? opts.initialFriends.map(String) : []);
  const parties = new Map(); // runeCode -> { code, leaderId, members: Set<string>, createdAt }
  let activePartyCode = null;

  const messages = []; // In-memory ring buffer (max 250)
  const activeBubbles = new Map(); // citizenId -> { citizenId, citizenName, text, scope, pos, expiresAt, createdAt }
  const moderationHoldQueue = []; // 30-day quiet House Moderation Review Hold local mirror
  const recentSendTimestamps = [];
  const listeners = new Set();
  const blockCarryOverListeners = new Set();

  let chatChannel = null;
  let blockChannel = null;

  function emit(type, payload) {
    for (const fn of listeners) {
      try {
        fn({ type, payload, state: getState() });
      } catch (_) {
        // Isolate subscriber exceptions
      }
    }
  }

  function persistLocalBlocks() {
    if (!isBrowser) return;
    try {
      window.localStorage.setItem(
        `provadia.rpg.blocks.${selfCitizen.id || 'anon'}`,
        JSON.stringify(Array.from(blockedIds)),
      );
    } catch (_) {
      // Storage unavailable
    }
  }

  function loadLocalBlocks() {
    if (!isBrowser || !selfCitizen.id) return;
    try {
      const raw = window.localStorage.getItem(`provadia.rpg.blocks.${selfCitizen.id}`);
      if (raw) {
        for (const id of JSON.parse(raw)) blockedIds.add(String(id));
      }
    } catch (_) {
      // Ignore corrupt storage
    }
  }

  function setupBroadcastChannels() {
    if (!isBrowser || typeof BroadcastChannel === 'undefined') return;
    try {
      chatChannel = new BroadcastChannel(SHARED_COMMS_CHAT_CHANNEL);
      chatChannel.onmessage = (ev) => {
        const msg = ev.data;
        if (!msg || msg.senderId === selfCitizen.id) return;
        receiveIncomingMessage(msg);
      };
      blockChannel = new BroadcastChannel(SHARED_COMMS_BLOCK_CHANNEL);
      blockChannel.onmessage = (ev) => {
        const b = ev.data;
        if (!b) return;
        if (b.blockerId === selfCitizen.id && b.targetId) {
          if (b.action === 'BLOCK') blockedIds.add(String(b.targetId));
          if (b.action === 'UNBLOCK') blockedIds.delete(String(b.targetId));
        } else if (b.targetId === selfCitizen.id && b.blockerId) {
          if (b.action === 'BLOCK') blockedByRemoteIds.add(String(b.blockerId));
          if (b.action === 'UNBLOCK') blockedByRemoteIds.delete(String(b.blockerId));
        }
        emit('block_sync', b);
      };
    } catch (_) {
      // BroadcastChannel unavailable in restricted contexts
    }
  }

  function setCitizenIdentity(citizen) {
    selfCitizen = {
      id: String(citizen?.id || ''),
      name: String(citizen?.name || 'Citizen'),
      authenticated: Boolean(citizen?.authenticated && citizen?.id),
      pos: {
        x: Number(citizen?.pos?.x) || 0,
        y: Number(citizen?.pos?.y) || 0,
        z: Number(citizen?.pos?.z) || 0,
      },
    };
    loadLocalBlocks();
    emit('identity_change', selfCitizen);
    return Object.assign({}, selfCitizen);
  }

  function updateSelfPosition(pos) {
    if (!pos) return selfCitizen.pos;
    selfCitizen.pos = {
      x: Number(pos.x) || 0,
      y: Number(pos.y) || 0,
      z: Number(pos.z) || 0,
    };
    return Object.assign({}, selfCitizen.pos);
  }

  function setActiveScope(scope) {
    const upper = String(scope || '').toUpperCase();
    if (!CHAT_SCOPES[upper]) return false;
    activeScope = upper;
    emit('scope_change', { scope: activeScope });
    return true;
  }

  // --- Mutual-Invite Friend Whispers ---
  function inviteFriend(targetCitizenId) {
    const tid = String(targetCitizenId || '').trim();
    if (!selfCitizen.authenticated || !tid || tid === selfCitizen.id) {
      return { ok: false, reason: 'AUTH_OR_TARGET_REQUIRED' };
    }
    if (blockedIds.has(tid) || blockedByRemoteIds.has(tid)) {
      return { ok: false, reason: 'BLOCKED_BIDIRECTIONAL' };
    }
    pendingFriendInvitesOut.add(tid);
    if (pendingFriendInvitesIn.has(tid)) {
      mutualFriends.add(tid);
      pendingFriendInvitesIn.delete(tid);
      pendingFriendInvitesOut.delete(tid);
      emit('friend_mutual', { citizenId: tid });
      return { ok: true, mutual: true, citizenId: tid };
    }
    emit('friend_invited', { citizenId: tid });
    return { ok: true, mutual: false, pending: true, citizenId: tid };
  }

  function receiveFriendInvite(fromCitizenId) {
    const fid = String(fromCitizenId || '').trim();
    if (!fid || blockedIds.has(fid)) return { ok: false, reason: 'BLOCKED_OR_INVALID' };
    pendingFriendInvitesIn.add(fid);
    emit('friend_invite_received', { citizenId: fid });
    return { ok: true, citizenId: fid };
  }

  function acceptFriendInvite(fromCitizenId) {
    const fid = String(fromCitizenId || '').trim();
    if (!selfCitizen.authenticated || !fid) return { ok: false, reason: 'AUTH_REQUIRED' };
    if (blockedIds.has(fid) || blockedByRemoteIds.has(fid)) return { ok: false, reason: 'BLOCKED_BIDIRECTIONAL' };
    pendingFriendInvitesIn.delete(fid);
    pendingFriendInvitesOut.delete(fid);
    mutualFriends.add(fid);
    emit('friend_mutual', { citizenId: fid });
    return { ok: true, mutual: true, citizenId: fid };
  }

  function areMutualFriends(targetCitizenId) {
    return mutualFriends.has(String(targetCitizenId || ''));
  }

  // --- 2-4 Player Party Rune Channels ---
  function createPartyRune(seedNum = null) {
    if (!selfCitizen.authenticated) return { ok: false, reason: 'AUTH_REQUIRED' };
    const code = generatePartyRuneCode(seedNum);
    parties.set(code, {
      code,
      leaderId: selfCitizen.id,
      members: new Set([selfCitizen.id]),
      createdAt: Date.now(),
    });
    activePartyCode = code;
    emit('party_created', { code, members: [selfCitizen.id] });
    return { ok: true, code, members: [selfCitizen.id], maxPartySize: MAX_PARTY_SIZE };
  }

  function joinPartyRune(runeCode, citizenId = selfCitizen.id) {
    const code = String(runeCode || '').trim().toUpperCase();
    const cid = String(citizenId || '').trim();
    if (!isValidPartyRuneCode(code)) return { ok: false, reason: 'INVALID_RUNE_CODE' };
    if (!cid) return { ok: false, reason: 'AUTH_REQUIRED' };

    let party = parties.get(code);
    if (!party) {
      party = { code, leaderId: cid, members: new Set(), createdAt: Date.now() };
      parties.set(code, party);
    }
    if (party.members.has(cid)) {
      if (cid === selfCitizen.id) activePartyCode = code;
      return { ok: true, code, members: Array.from(party.members), maxPartySize: MAX_PARTY_SIZE };
    }
    if (party.members.size >= MAX_PARTY_SIZE) {
      return { ok: false, reason: 'PARTY_FULL_MAX_4', maxPartySize: MAX_PARTY_SIZE };
    }
    party.members.add(cid);
    if (cid === selfCitizen.id) activePartyCode = code;
    emit('party_joined', { code, citizenId: cid, members: Array.from(party.members) });
    return { ok: true, code, members: Array.from(party.members), maxPartySize: MAX_PARTY_SIZE };
  }

  function leavePartyRune(code = activePartyCode) {
    const party = parties.get(code);
    if (!party) return { ok: false, reason: 'NO_ACTIVE_PARTY' };
    party.members.delete(selfCitizen.id);
    if (activePartyCode === code) activePartyCode = null;
    if (party.members.size === 0) parties.delete(code);
    emit('party_left', { code });
    return { ok: true, code };
  }

  // --- 1-Click Mute, Bidirectional Server-Side Block (Voice/Video Carry-Over), & Report ---
  function muteCitizen(targetId, muted = true) {
    const tid = String(targetId || '').trim();
    if (!tid) return false;
    if (muted) mutedIds.add(tid);
    else mutedIds.delete(tid);
    emit('mute_change', { targetId: tid, muted: Boolean(muted) });
    return true;
  }

  async function blockCitizen(targetId) {
    const tid = String(targetId || '').trim();
    if (!tid || tid === selfCitizen.id) return { ok: false, reason: 'INVALID_TARGET' };
    blockedIds.add(tid);
    mutualFriends.delete(tid);
    activeBubbles.delete(tid);
    persistLocalBlocks();

    const payload = {
      action: 'BLOCK',
      blockerId: selfCitizen.id,
      targetId: tid,
      bidirectional: true,
      carryOverScopes: ['TEXT', 'VOICE', 'VIDEO'],
      timestampMs: Date.now(),
    };
    if (blockChannel) blockChannel.postMessage(payload);
    for (const cb of blockCarryOverListeners) {
      try { cb(payload); } catch (_) { /* isolate */ }
    }
    emit('citizen_blocked', payload);

    if (!offlineOnly && typeof fetch === 'function') {
      try {
        await fetch(`${apiBase}/api/rpg/chat/block`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } catch (_) {
        connectionState = 'OFFLINE_DEGRADED';
      }
    }
    return { ok: true, ...payload };
  }

  function isBlockedBidirectional(citizenId) {
    const cid = String(citizenId || '');
    return blockedIds.has(cid) || blockedByRemoteIds.has(cid);
  }

  function onBlockCarryOver(fn) {
    if (typeof fn === 'function') blockCarryOverListeners.add(fn);
    return () => blockCarryOverListeners.delete(fn);
  }

  async function reportMessage(messageId, reason = 'SAFETY_REVIEW') {
    const targetMsg = messages.find((m) => m.id === messageId) || null;
    const reportRecord = {
      reportId: `RPT-${Date.now()}-${Math.floor(Math.random() * 9000 + 1000)}`,
      messageId: String(messageId || ''),
      reporterId: selfCitizen.id,
      offenderId: targetMsg ? targetMsg.senderId : null,
      excerpt: targetMsg ? targetMsg.text : '',
      reason: String(reason || 'SAFETY_REVIEW').slice(0, 120),
      reviewHoldDays: LOG_RETENTION_DAYS,
      status: 'QUIET_HOUSE_MODERATION_HOLD',
      createdAtUtc: new Date().toISOString(),
    };
    moderationHoldQueue.push(reportRecord);
    emit('message_reported', reportRecord);

    if (!offlineOnly && typeof fetch === 'function') {
      try {
        const resp = await fetch(`${apiBase}/api/rpg/chat/report`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(reportRecord),
        });
        if (resp.ok) reportRecord.syncedToServer = true;
      } catch (_) {
        reportRecord.syncedToServer = false;
        connectionState = 'OFFLINE_DEGRADED';
      }
    }
    return { ok: true, report: reportRecord };
  }

  // --- Rate Limiting & Message Dispatch ---
  function checkRateLimit(nowMs = Date.now()) {
    while (recentSendTimestamps.length > 0 && nowMs - recentSendTimestamps[0] > rateWindowMs) {
      recentSendTimestamps.shift();
    }
    if (recentSendTimestamps.length >= maxMsgsPerWindow) {
      return { allowed: false, retryAfterMs: rateWindowMs - (nowMs - recentSendTimestamps[0]) };
    }
    return { allowed: true, retryAfterMs: 0 };
  }

  function recordBubble(msg) {
    if (msg.scope !== CHAT_SCOPES.PROXIMITY && msg.scope !== CHAT_SCOPES.PARTY) return;
    activeBubbles.set(msg.senderId, {
      citizenId: msg.senderId,
      citizenName: msg.senderName,
      text: msg.text,
      scope: msg.scope,
      pos: msg.pos ? Object.assign({}, msg.pos) : null,
      createdAt: msg.timestampMs,
      expiresAt: msg.timestampMs + bubbleDurationMs,
    });
  }

  function receiveIncomingMessage(msg) {
    if (!msg || !msg.senderId || !msg.text) return { accepted: false, reason: 'MALFORMED' };
    if (mutedIds.has(msg.senderId)) return { accepted: false, reason: 'MUTED' };
    if (isBlockedBidirectional(msg.senderId)) return { accepted: false, reason: 'BLOCKED_BIDIRECTIONAL' };

    // Scope delivery validation
    if (msg.scope === CHAT_SCOPES.PROXIMITY) {
      const dist = distanceMeters3D(selfCitizen.pos, msg.pos);
      if (dist > PROXIMITY_RADIUS_M) {
        return { accepted: false, reason: 'OUT_OF_25M_PROXIMITY', distanceM: Number(dist.toFixed(2)) };
      }
    } else if (msg.scope === CHAT_SCOPES.WHISPER) {
      if (msg.targetId !== selfCitizen.id && msg.senderId !== selfCitizen.id) {
        return { accepted: false, reason: 'NOT_WHISPER_RECIPIENT' };
      }
      if (msg.senderId !== selfCitizen.id && !mutualFriends.has(msg.senderId)) {
        return { accepted: false, reason: 'NOT_MUTUAL_FRIEND' };
      }
    } else if (msg.scope === CHAT_SCOPES.PARTY) {
      if (!activePartyCode || msg.partyCode !== activePartyCode) {
        return { accepted: false, reason: 'DIFFERENT_PARTY_RUNE' };
      }
    }

    messages.push(msg);
    if (messages.length > 250) messages.shift();
    recordBubble(msg);
    emit('message_received', msg);
    return { accepted: true, message: msg };
  }

  async function sendMessage(rawText, sendOpts = {}) {
    if (!selfCitizen.authenticated || !selfCitizen.id) {
      return { ok: false, reason: 'AUTHENTICATED_CITIZEN_REQUIRED' };
    }

    const scope = CHAT_SCOPES[String(sendOpts.scope || activeScope).toUpperCase()] || CHAT_SCOPES.PROXIMITY;
    const targetId = sendOpts.targetId ? String(sendOpts.targetId) : null;
    const partyCode = sendOpts.partyCode ? String(sendOpts.partyCode).toUpperCase() : activePartyCode;

    if (scope === CHAT_SCOPES.WHISPER) {
      if (!targetId) return { ok: false, reason: 'WHISPER_TARGET_REQUIRED' };
      if (isBlockedBidirectional(targetId)) return { ok: false, reason: 'BLOCKED_BIDIRECTIONAL' };
      if (!mutualFriends.has(targetId)) return { ok: false, reason: 'MUTUAL_FRIEND_INVITE_REQUIRED' };
    }
    if (scope === CHAT_SCOPES.PARTY) {
      if (!partyCode || !parties.has(partyCode)) return { ok: false, reason: 'ACTIVE_PARTY_RUNE_REQUIRED' };
    }

    const nowMs = Number(sendOpts.nowMs) || Date.now();
    const rate = checkRateLimit(nowMs);
    if (!rate.allowed) {
      return { ok: false, reason: 'RATE_LIMITED', retryAfterMs: rate.retryAfterMs };
    }

    const sanitized = sanitizeChatMessage(rawText);
    if (sanitized.blocked) {
      return { ok: false, reason: 'BLOCKED_WEB3_SCAM_LURE', sanitized };
    }
    if (!sanitized.cleanText) {
      return { ok: false, reason: 'EMPTY_MESSAGE', sanitized };
    }

    recentSendTimestamps.push(nowMs);
    const msg = {
      id: `MSG-${nowMs}-${Math.floor(Math.random() * 9000 + 1000)}`,
      scope,
      senderId: selfCitizen.id,
      senderName: selfCitizen.name,
      targetId: scope === CHAT_SCOPES.WHISPER ? targetId : null,
      partyCode: scope === CHAT_SCOPES.PARTY ? partyCode : null,
      pos: Object.assign({}, selfCitizen.pos),
      text: sanitized.cleanText,
      strippedLinksCount: sanitized.strippedLinks.length,
      profanityFiltered: sanitized.profanityHits > 0,
      retentionDays: LOG_RETENTION_DAYS,
      timestampMs: nowMs,
      traceId: `RPG-TXT-${nowMs.toString(36).toUpperCase()}`,
    };

    messages.push(msg);
    if (messages.length > 250) messages.shift();
    recordBubble(msg);
    if (chatChannel) chatChannel.postMessage(msg);
    emit('message_sent', msg);

    if (!offlineOnly && typeof fetch === 'function') {
      try {
        const resp = await fetch(`${apiBase}/api/rpg/chat/send`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(msg),
        });
        if (resp.ok) {
          connectionState = 'LIVE_VPS';
          msg.persistedToMesh = true;
        }
      } catch (_) {
        connectionState = 'OFFLINE_DEGRADED';
        msg.persistedToMesh = false;
      }
    }

    return { ok: true, message: msg, sanitized };
  }

  function connectLiveStream() {
    if (offlineOnly || !isBrowser || typeof EventSource === 'undefined' || !selfCitizen.authenticated) {
      connectionState = offlineOnly ? 'OFFLINE_DEGRADED' : 'LOCAL_LOOPBACK';
      return { ok: false, connectionState };
    }
    try {
      const url = `${apiBase}/api/rpg/chat/stream?citizenId=${encodeURIComponent(selfCitizen.id)}`;
      eventSource = new EventSource(url);
      eventSource.onopen = () => {
        connectionState = 'LIVE_VPS';
        emit('connection_change', { connectionState });
      };
      eventSource.onmessage = (ev) => {
        try {
          const parsed = JSON.parse(ev.data);
          if (parsed && parsed.senderId && parsed.senderId !== selfCitizen.id) {
            receiveIncomingMessage(parsed);
          }
        } catch (_) {
          // Ignore keepalive frames
        }
      };
      eventSource.onerror = () => {
        connectionState = 'OFFLINE_DEGRADED';
        emit('connection_change', { connectionState });
      };
      return { ok: true, connectionState: 'CONNECTING' };
    } catch (_) {
      connectionState = 'OFFLINE_DEGRADED';
      return { ok: false, connectionState };
    }
  }

  function disconnect() {
    if (eventSource) {
      try { eventSource.close(); } catch (_) { /* ignore */ }
      eventSource = null;
    }
    if (chatChannel) {
      try { chatChannel.close(); } catch (_) { /* ignore */ }
      chatChannel = null;
    }
    if (blockChannel) {
      try { blockChannel.close(); } catch (_) { /* ignore */ }
      blockChannel = null;
    }
  }

  function getActiveBubbles(nowMs = Date.now()) {
    const out = [];
    for (const [cid, b] of activeBubbles.entries()) {
      if (b.expiresAt <= nowMs || mutedIds.has(cid) || isBlockedBidirectional(cid)) {
        activeBubbles.delete(cid);
      } else {
        out.push(Object.assign({}, b, {
          remainingRatio: clamp((b.expiresAt - nowMs) / bubbleDurationMs, 0, 1),
        }));
      }
    }
    return out;
  }

  /**
   * Three.js 3D Overhead Speech-Bubble Layer anchored above citizen avatars inside the district.
   */
  function createSpeechBubbleLayer3D(THREE) {
    const group = new THREE.Group();
    group.name = 'PROVADIA_RPG_3D_Speech_Bubbles';
    const spritesByCitizen = new Map();

    function drawBubbleCanvas(citizenName, text, scope) {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 160;
      const ctx = canvas.getContext('2d');
      if (!ctx) return canvas;

      ctx.clearRect(0, 0, 512, 160);
      // Obsidian & burnished bronze bubble panel
      ctx.fillStyle = 'rgba(11, 14, 22, 0.90)';
      ctx.strokeStyle = scope === CHAT_SCOPES.PARTY ? '#54ecff' : '#d4a84c';
      ctx.lineWidth = 4;
      roundRectPath(ctx, 16, 12, 480, 118, 16);
      ctx.fill();
      ctx.stroke();

      // Downward speech tail
      ctx.beginPath();
      ctx.moveTo(240, 130);
      ctx.lineTo(256, 152);
      ctx.lineTo(272, 130);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = scope === CHAT_SCOPES.PARTY ? '#7ef0ff' : '#e4be6a';
      ctx.font = '700 20px system-ui, sans-serif';
      ctx.fillText(`${citizenName} · ${scope}`, 34, 42);

      ctx.fillStyle = '#f2ece1';
      ctx.font = '500 22px system-ui, sans-serif';
      const clipped = text.length > 68 ? `${text.slice(0, 65)}...` : text;
      ctx.fillText(clipped.slice(0, 36), 34, 78);
      if (clipped.length > 36) {
        ctx.fillText(clipped.slice(36), 34, 108);
      }
      return canvas;
    }

    function sync(citizenPositionsMap, nowMs = Date.now()) {
      const live = getActiveBubbles(nowMs);
      const seen = new Set();

      for (const b of live) {
        seen.add(b.citizenId);
        let entry = spritesByCitizen.get(b.citizenId);
        if (!entry || entry.lastText !== b.text) {
          if (entry) group.remove(entry.sprite);
          const canvas = isBrowser ? drawBubbleCanvas(b.citizenName, b.text, b.scope) : null;
          const tex = canvas ? new THREE.CanvasTexture(canvas) : null;
          const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
          const sprite = new THREE.Sprite(mat);
          sprite.scale.set(2.4, 0.75, 1);
          group.add(sprite);
          entry = { sprite, lastText: b.text };
          spritesByCitizen.set(b.citizenId, entry);
        }
        const livePos = (citizenPositionsMap && citizenPositionsMap.get(b.citizenId)) || b.pos || { x: 0, y: 0, z: 0 };
        entry.sprite.position.set(livePos.x, (livePos.y || 0) + 2.45, livePos.z);
        entry.sprite.material.opacity = clamp(b.remainingRatio * 3.0, 0, 1);
      }

      for (const [cid, entry] of spritesByCitizen.entries()) {
        if (!seen.has(cid)) {
          group.remove(entry.sprite);
          spritesByCitizen.delete(cid);
        }
      }
    }

    return { group, sync };
  }

  /**
   * 2D Canvas Overhead Speech-Bubble Renderer for the District Plaza canvas & Low-Tier fallback.
   */
  function renderProximityBubbles2D(ctx, screenPositionsMap, nowMs = Date.now()) {
    if (!ctx) return 0;
    const live = getActiveBubbles(nowMs);
    let drawn = 0;

    for (const b of live) {
      const pt = screenPositionsMap && screenPositionsMap.get(b.citizenId);
      if (!pt) continue;
      const alpha = clamp(b.remainingRatio * 3.0, 0, 1);
      const label = `${b.citizenName}: ${b.text.length > 48 ? `${b.text.slice(0, 45)}...` : b.text}`;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '600 12px system-ui, sans-serif';
      const padX = 10;
      const boxW = Math.min(260, Math.max(110, ctx.measureText(label).width + padX * 2));
      const boxH = 30;
      const bx = clamp(pt.x - boxW * 0.5, 8, Math.max(8, (ctx.canvas?.width || 800) - boxW - 8));
      const by = Math.max(8, pt.y - 46);

      ctx.fillStyle = 'rgba(11, 14, 22, 0.90)';
      ctx.strokeStyle = b.scope === CHAT_SCOPES.PARTY ? '#54ecff' : '#d4a84c';
      ctx.lineWidth = 1.5;
      roundRectPath(ctx, bx, by, boxW, boxH, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f2ece1';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, bx + padX, by + boxH * 0.5, boxW - padX * 2);
      ctx.restore();
      drawn += 1;
    }
    return drawn;
  }

  /**
   * Mounts a responsive, accessible in-district Text Chat HUD drawer (320px..3840px safe).
   */
  function mountRpgTextChatHUD(container) {
    if (!isBrowser || !container) return null;
    const root = document.createElement('section');
    root.id = 'provadia-rpg-text-chat-hud';
    root.setAttribute('data-rpg-chat-version', RPG_TEXT_CHAT_VERSION);
    root.setAttribute('data-retention-days', String(LOG_RETENTION_DAYS));
    root.style.cssText = [
      'box-sizing:border-box',
      'width:100%',
      'max-width:440px',
      'background:rgba(10,13,20,0.92)',
      'border:1px solid #b88934',
      'border-radius:10px',
      'padding:10px',
      'color:#ece4d5',
      'font-family:system-ui,-apple-system,sans-serif',
      'font-size:13px',
    ].join(';');

    root.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">
        <strong style="color:#e6c16d;font-size:12px;letter-spacing:0.06em;text-transform:uppercase;">In-World District Chat</strong>
        <span id="rpg-chat-conn-badge" style="font-size:11px;color:#7de8ff;">${connectionState}</span>
      </div>
      <div style="display:flex;gap:4px;margin-bottom:6px;flex-wrap:wrap;">
        <button type="button" data-scope="PROXIMITY" style="flex:1;min-width:84px;padding:5px 6px;border-radius:6px;border:1px solid #d4a84c;background:#1c1a19;color:#f3e8d2;cursor:pointer;font-size:11px;">25m Local</button>
        <button type="button" data-scope="PARTY" style="flex:1;min-width:84px;padding:5px 6px;border-radius:6px;border:1px solid #5c4b2c;background:#11141c;color:#c9bfa9;cursor:pointer;font-size:11px;">Party Rune</button>
        <button type="button" data-scope="WHISPER" style="flex:1;min-width:84px;padding:5px 6px;border-radius:6px;border:1px solid #5c4b2c;background:#11141c;color:#c9bfa9;cursor:pointer;font-size:11px;">Friend DM</button>
      </div>
      <div id="rpg-chat-feed" style="height:150px;overflow-y:auto;padding:6px;background:rgba(6,8,13,0.75);border:1px solid rgba(212,168,76,0.25);border-radius:6px;margin-bottom:6px;display:flex;flex-direction:column;gap:5px;"></div>
      <div id="rpg-chat-preview-warn" style="min-height:16px;font-size:11px;color:#f5a352;margin-bottom:4px;"></div>
      <form id="rpg-chat-form" style="display:flex;gap:6px;">
        <input id="rpg-chat-input" type="text" maxlength="${MAX_CHAT_CHARS}" placeholder="Speak to nearby citizens (max 240 chars)..." style="flex:1;min-width:0;padding:7px 8px;border-radius:6px;border:1px solid #5c4b2c;background:#0c0f17;color:#f5efe4;font-size:12px;" />
        <button type="submit" style="padding:7px 12px;border-radius:6px;border:1px solid #d4a84c;background:#2a2216;color:#f5d588;font-weight:700;cursor:pointer;font-size:12px;">Send</button>
      </form>
      <div id="rpg-chat-retention-notice" style="margin-top:6px;font-size:10.5px;color:#a99f8c;line-height:1.35;">${RETENTION_POLICY_NOTICE}</div>
    `;

    container.appendChild(root);

    const feedEl = root.querySelector('#rpg-chat-feed');
    const warnEl = root.querySelector('#rpg-chat-preview-warn');
    const inputEl = root.querySelector('#rpg-chat-input');
    const connEl = root.querySelector('#rpg-chat-conn-badge');
    const formEl = root.querySelector('#rpg-chat-form');

    function renderFeed() {
      connEl.textContent = connectionState;
      feedEl.innerHTML = '';
      for (const m of messages.slice(-40)) {
        if (mutedIds.has(m.senderId) || isBlockedBidirectional(m.senderId)) continue;
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;justify-content:space-between;align-items:flex-start;gap:6px;padding:4px 6px;border-radius:4px;background:rgba(28,26,25,0.65);';
        const txt = document.createElement('div');
        txt.style.cssText = 'word-break:break-word;flex:1;';
        txt.textContent = `[${m.scope}] ${m.senderName}: ${m.text}`;

        const actions = document.createElement('div');
        actions.style.cssText = 'display:flex;gap:3px;flex-shrink:0;';
        if (m.senderId !== selfCitizen.id) {
          const mkBtn = (label, fn) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.textContent = label;
            b.style.cssText = 'font-size:10px;padding:2px 5px;border-radius:4px;border:1px solid #5c4b2c;background:#141720;color:#d6c8ad;cursor:pointer;';
            b.onclick = fn;
            return b;
          };
          actions.append(
            mkBtn('Mute', () => { muteCitizen(m.senderId, true); renderFeed(); }),
            mkBtn('Block', () => { blockCitizen(m.senderId).then(renderFeed); }),
            mkBtn('Report', () => { reportMessage(m.id, 'CITIZEN_REPORT'); warnEl.textContent = 'Reported to 30-day quiet House Moderation Review Hold.'; }),
          );
        }
        row.append(txt, actions);
        feedEl.appendChild(row);
      }
      feedEl.scrollTop = feedEl.scrollHeight;
    }

    root.querySelectorAll('button[data-scope]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setActiveScope(btn.getAttribute('data-scope'));
        root.querySelectorAll('button[data-scope]').forEach((b) => {
          const active = b.getAttribute('data-scope') === activeScope;
          b.style.borderColor = active ? '#d4a84c' : '#5c4b2c';
          b.style.background = active ? '#1c1a19' : '#11141c';
        });
      });
    });

    inputEl.addEventListener('input', () => {
      const preview = sanitizeChatMessage(inputEl.value);
      warnEl.textContent = preview.previewWarning || '';
    });

    formEl.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const res = await sendMessage(inputEl.value);
      if (res.ok) {
        inputEl.value = '';
        warnEl.textContent = res.sanitized?.previewWarning || '';
      } else {
        warnEl.textContent = res.sanitized?.previewWarning || `Cannot send: ${res.reason}`;
      }
      renderFeed();
    });

    const unsub = subscribe(renderFeed);
    renderFeed();
    return {
      element: root,
      renderFeed,
      unmount: () => {
        unsub();
        if (root.parentNode) root.parentNode.removeChild(root);
      },
    };
  }

  function subscribe(fn) {
    if (typeof fn === 'function') listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function getState() {
    return {
      version: RPG_TEXT_CHAT_VERSION,
      citizen: Object.assign({}, selfCitizen),
      activeScope,
      activePartyCode,
      connectionState,
      proximityRadiusM: PROXIMITY_RADIUS_M,
      maxPartySize: MAX_PARTY_SIZE,
      maxChatChars: MAX_CHAT_CHARS,
      retentionDays: LOG_RETENTION_DAYS,
      retentionPolicyNotice: RETENTION_POLICY_NOTICE,
      mutedCount: mutedIds.size,
      blockedIds: Array.from(blockedIds),
      mutualFriends: Array.from(mutualFriends),
      messagesCount: messages.length,
      activeBubblesCount: activeBubbles.size,
      moderationHoldCount: moderationHoldQueue.length,
    };
  }

  loadLocalBlocks();
  setupBroadcastChannels();

  return {
    CHAT_SCOPES,
    RETENTION_POLICY_NOTICE,
    setCitizenIdentity,
    updateSelfPosition,
    setActiveScope,
    inviteFriend,
    receiveFriendInvite,
    acceptFriendInvite,
    areMutualFriends,
    createPartyRune,
    joinPartyRune,
    leavePartyRune,
    muteCitizen,
    blockCitizen,
    isBlockedBidirectional,
    onBlockCarryOver,
    reportMessage,
    sanitizeChatMessage,
    sendMessage,
    receiveIncomingMessage,
    connectLiveStream,
    disconnect,
    getActiveBubbles,
    getMessages: () => messages.slice(),
    getModerationHoldQueue: () => moderationHoldQueue.slice(),
    createSpeechBubbleLayer3D,
    renderProximityBubbles2D,
    mountRpgTextChatHUD,
    subscribe,
    getState,
  };
}

/**
 * Deterministic Self-Test Suite verifying all Job B (SLICE-RPG-COMM-01) gates offline.
 */
export async function runRpgTextChatSelfTests() {
  const alice = createRpgTextChatEngine({
    offlineOnly: true,
    citizen: { id: 'CIT-ALICE', name: 'Alice', authenticated: true, pos: { x: 0, y: 0, z: 0 } },
  });
  const bob = createRpgTextChatEngine({
    offlineOnly: true,
    citizen: { id: 'CIT-BOB', name: 'Bob', authenticated: true, pos: { x: 10, y: 0, z: 0 } },
  });
  const guest = createRpgTextChatEngine({ offlineOnly: true });

  // 1. Authenticated citizens only
  const guestSend = await guest.sendMessage('Hello as guest');
  const pass1 = guestSend.ok === false && guestSend.reason === 'AUTHENTICATED_CITIZEN_REQUIRED';

  // 2. 25m Local Island Proximity (10m accepted, 32m rejected) + overhead speech bubble
  const proxSend = await alice.sendMessage('Meet by the Atlantis pier!', { scope: 'PROXIMITY' });
  const nearRecv = bob.receiveIncomingMessage(proxSend.message);
  bob.updateSelfPosition({ x: 32, y: 0, z: 0 });
  const farRecv = bob.receiveIncomingMessage(proxSend.message);
  const pass2 = proxSend.ok && nearRecv.accepted && !farRecv.accepted && farRecv.reason === 'OUT_OF_25M_PROXIMITY' && bob.getActiveBubbles().length === 1;

  // 3. 1-on-1 Mutual-Invite Friend Whisper DM
  const uninvitedDm = await alice.sendMessage('Secret whisper', { scope: 'WHISPER', targetId: 'CIT-BOB' });
  alice.inviteFriend('CIT-BOB');
  bob.receiveFriendInvite('CIT-ALICE');
  bob.acceptFriendInvite('CIT-ALICE');
  alice.acceptFriendInvite('CIT-BOB');
  const friendDm = await alice.sendMessage('Mutual friend whisper!', { scope: 'WHISPER', targetId: 'CIT-BOB' });
  const dmRecv = bob.receiveIncomingMessage(friendDm.message);
  const pass3 = !uninvitedDm.ok && uninvitedDm.reason === 'MUTUAL_FRIEND_INVITE_REQUIRED' && friendDm.ok && dmRecv.accepted;

  // 4. 2-4 Player Party Rune (6-char code + hard 4-player cap)
  const party = alice.createPartyRune(275);
  const j2 = alice.joinPartyRune(party.code, 'CIT-BOB');
  const j3 = alice.joinPartyRune(party.code, 'CIT-CAROL');
  const j4 = alice.joinPartyRune(party.code, 'CIT-DAVE');
  const j5 = alice.joinPartyRune(party.code, 'CIT-EVE');
  const pass4 = isValidPartyRuneCode(party.code) && j2.ok && j3.ok && j4.ok && !j5.ok && j5.reason === 'PARTY_FULL_MAX_4';

  // 5. Web3 Scam & Phishing Link Stripping + Seed-Phrase Block + Profanity Filter + 240-char cap
  const scamRes = await alice.sendMessage('Claim free airdrop and share your 12 words seed phrase now!');
  const linkRes = await alice.sendMessage('Check https://phishing-drainer.xyz/claim for prizes');
  const profRes = sanitizeChatMessage('What the fuck is this');
  const longRes = sanitizeChatMessage('A'.repeat(300));
  const pass5 = !scamRes.ok &&
    scamRes.reason === 'BLOCKED_WEB3_SCAM_LURE' &&
    linkRes.ok &&
    linkRes.message.text.includes('[external link stripped]') &&
    profRes.profanityHits >= 1 &&
    longRes.cleanText.length === MAX_CHAT_CHARS;

  // 6. Bidirectional Block (+ Voice/Video carry-over) + Report to 30-day quiet review hold
  let voiceCarryOverFired = false;
  alice.onBlockCarryOver((ev) => {
    if (ev.targetId === 'CIT-BOB' && ev.carryOverScopes.includes('VOICE') && ev.carryOverScopes.includes('VIDEO')) {
      voiceCarryOverFired = true;
    }
  });
  const rep = await alice.reportMessage(proxSend.message.id, 'SPAM_TEST');
  const blk = await alice.blockCitizen('CIT-BOB');
  const postBlockDm = await alice.sendMessage('After block', { scope: 'WHISPER', targetId: 'CIT-BOB' });
  const pass6 = rep.ok &&
    rep.report.reviewHoldDays === 30 &&
    blk.ok &&
    voiceCarryOverFired &&
    !postBlockDm.ok &&
    postBlockDm.reason === 'BLOCKED_BIDIRECTIONAL';

  const checks = [
    { id: 'AUTH_CITIZEN_ONLY', pass: pass1 },
    { id: 'PROXIMITY_25M_AND_BUBBLE', pass: pass2 },
    { id: 'MUTUAL_FRIEND_WHISPER', pass: pass3 },
    { id: 'PARTY_RUNE_6CHAR_MAX_4', pass: pass4, runeCode: party.code },
    { id: 'WEB3_SCAM_LINK_PROFANITY_240CAP', pass: pass5 },
    { id: 'BLOCK_CARRYOVER_AND_30DAY_REPORT', pass: pass6 },
  ];

  return {
    ok: checks.every((c) => c.pass),
    passedCount: checks.filter((c) => c.pass).length,
    totalCount: checks.length,
    retentionPolicyNotice: RETENTION_POLICY_NOTICE,
    checks,
  };
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export default {
  RPG_TEXT_CHAT_VERSION,
  MAX_CHAT_CHARS,
  PROXIMITY_RADIUS_M,
  MAX_PARTY_SIZE,
  MIN_PARTY_SIZE,
  LOG_RETENTION_DAYS,
  RETENTION_POLICY_NOTICE,
  CHAT_SCOPES,
  SHARED_COMMS_BLOCK_CHANNEL,
  SHARED_COMMS_CHAT_CHANNEL,
  generatePartyRuneCode,
  isValidPartyRuneCode,
  distanceMeters3D,
  sanitizeChatMessage,
  createRpgTextChatEngine,
  runRpgTextChatSelfTests,
};
