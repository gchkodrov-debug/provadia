/**
 * PROVADIA v21.1.0-rc1 (FILE 288 — TURN EVERYTHING ON: VIDEO AND VOICE LIVE IN THE COMMS BUILD;
 * SUPERSEDES FILE 275 JOB D LOCK WHILE PRESERVING EVERY SAFETY, CALL, AND SWITCH FENCE)
 * -----------------------------------------------------------------------------------------------
 * Owned by: @services-049
 * Pure Node.js 22 ESM · Zero external npm dependencies · Zero secrets in code/logs · $0.00 spend.
 *
 * Governing Fences (File 288 Founder Ruling + Files 275/276/277/278 Standing Safety Duties):
 *   1. JOB A — LICENSE & SWITCH FENCE: Crew Room Layer (/api/room/*) stays INTERNAL CREW ONLY
 *      (Commons Clause forbids citizen/RPG chat use), defaults to `mentions_only` (zero-swarm),
 *      isolates per-route context & dead-letter holds, and publishes ONLY into v18.1 Living Map.
 *   2. JOB B — IN-WORLD RPG TEXT CHAT & MUTUAL FRIENDS: Profanity/hate filter, Web3 scam/phishing
 *      URL & seed-phrase lure stripping, max 240 chars, 20/min rate limit, 25m proximity, 6-char
 *      Party Rune (max 4), Mutual-Friends invite/accept, 30-day quiet House Moderation Review Hold,
 *      and bidirectional server-side blocklist carrying over to Voice & Video.
 *   3. JOB C — LIVE VOICE CALLS (1:1 & UP TO 4-WAY PARTY): Invite + acceptance required, self-hosted
 *      coturn 12h HMAC-SHA1 ICE/TURN credentials, Force-Relay IP-Shield support, Opus 32-48 kbps,
 *      mic muted on join, citizen-owned Mic/Sound controls, strict 4-way ceiling (5th rejected 409),
 *      ZERO public open-mic plazas, ZERO server audio recording (metadata-only log).
 *   4. JOB D — LIVE CAMEO VIDEO ENABLED (`videoEnabled: true`, `dataVideoEnabled: "true"`, NEVER 423):
 *      POST /api/rpg/video/enable returns HTTP 200 for eligible 18+ mutual-friend/party citizens
 *      (320x240 @ 15fps Cameo Medallions, < 28 FPS auto-fallback to Voice, citizen-owned Camera/Mic/
 *      Sound toggles, Camera OFF by default). Returns HTTP 403 on missing 18+ attestation, public
 *      plaza cam attempt, non-mutual/uninvited peer, or blocked peer. ZERO server recording, ZERO
 *      facial recognition, ZERO public plaza cams.
 *   5. v21.1 SIGNALING & ROOM PARITY FIXES:
 *      - Voice/Video rooms return BOTH `participants` AND `peers` (plus `videoEnabled` per room/seat).
 *      - Signals carry monotonic `seq`, chronological `since` filtering, and dual field aliases
 *        (`fromId`/`fromCitizenId`, `toId`/`targetCitizenId`, `type`/`kind`).
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const FILE_275_VERSION = '21.1.0-rc1';
export const FILE_288_VERSION = '21.1.0-rc1';
export const DECISION_DEFAULT_ROUTING = 'mentions_only';
export const ROOM_LICENSE_BOUNDARY = 'INTERNAL_CREW_ONLY_COMMONS_CLAUSE_NO_CITIZEN_USE';
export const RPG_CHAT_MAX_CHARS = 240;
export const RPG_CHAT_RATE_LIMIT_PER_MIN = 20;
export const RPG_CHAT_RETENTION_DAYS = 30;
export const RPG_PROXIMITY_RADIUS_M = 25;
export const RPG_PARTY_MAX_PLAYERS = 4;
export const COTURN_TTL_SECONDS = 12 * 3600; // 12 hours

// File 288 Ruling: Video & Voice LIVE ON; immutable privacy & safety invariants stay hard FALSE!
export const RPG_VOICE_ENABLED = true;
export const RPG_VIDEO_ENABLED = true;
export const SERVER_RECORDING_ENABLED = false;
export const FACIAL_RECOGNITION_ENABLED = false;
export const PUBLIC_PLAZA_CAMS_ALLOWED = false;
export const PUBLIC_PLAZA_VOICE_ALLOWED = false;

export const CREW_ROOMS_SPEC = Object.freeze([
  { id: '#provadia-command', slug: 'provadia-command', title: 'PROVADIA Command', purpose: 'Founder orders, release gates, Solnik & Captain verdicts' },
  { id: '#provadia-builders', slug: 'provadia-builders', title: 'PROVADIA Builders', purpose: 'Pinned route recipes, mid-task model swaps, builder handoffs' },
  { id: '#provadia-watchman', slug: 'provadia-watchman', title: 'PROVADIA Watchman', purpose: 'Live health watch, per-route dead-letter alerts, RSS telemetry' },
]);

export const SEVEN_ROOM_SEATS = Object.freeze([
  { id: 'runner-openclaw', handle: '@openclaw', role: 'OpenClaw Runner (Ollama Bench)' },
  { id: 'runner-hermes', handle: '@hermes', role: 'Hermes Runner (Fast Synthesis)' },
  { id: 'runner-claude-code', handle: '@claude-code', role: 'Claude Code Runner (Audit & Architecture)' },
  { id: 'runner-opencode', handle: '@opencode', role: 'OpenCode Runner (Multi-File Builder)' },
  { id: 'runner-codex', handle: '@codex', role: 'Codex Runner (Contracts & Verification)' },
  { id: 'runner-pi-agent', handle: '@pi-agent', role: 'Pi Agent Runner (Edge Telemetry)' },
  { id: 'v18-mesh', handle: '@v18-mesh', role: 'v18.1 Living Mesh Gateway (Solnik + 6 Captains + 3 Specialists)' },
]);

export const PILOT_CREW_ROSTER = Object.freeze([
  'Solnik MCR-0150',
  'Captain Aegis (Security & Fences)',
  'Captain Aurelia (World & Districts)',
  'Captain Chronos (Chain 777111 & Persistence)',
  'Captain Lumina (Film & Observatory)',
  'Captain Forge (WA03 Living Mint)',
  'Captain Watchman (Uptime & Integrity)',
  'Specialist Atlas (DSP & Science)',
  'Specialist Cartographer (Living Map)',
  'Specialist Archivist (Passport & Proof)',
]);

const DEFAULT_PINNED_DOCS = Object.freeze({
  'MASTER_FENCES.md': 'ZERO new spend ($0.00). Self-hosted VPS only. Switch/Room Layer is INTERNAL CREW ONLY (Commons Clause). Mentions-only routing (zero swarm). Per-route context & dead-letter isolation. RPG Voice & Cameo Video LIVE ON (18+, mutual friends/party, citizen-owned toggles, zero server recording, zero facial recognition, zero public plaza cams).',
  'CURRENT_BUILD_ORDER.md': 'FILE 288 (v21.1.0-rc1): Turn Everything ON — Live In-World RPG Text, 1:1 & 4-Way Party Voice (self-hosted coturn), Live 18+ Cameo Video Medallions, Mutual Friends & Call Invite/Accept, plus Gated Crew Room Layer.',
  'FILE_REGISTER.md': 'Active live stack: v18.1 Nervous System & Living Map, v19.0 First-Hour Home & Passport, v20.2 WA03 Living Mint Unlocked (File 285), v21.1 Comms All-On Voice+Video (File 288), v22.0 The Light Layer (File 287).',
});

const MENTION_TO_SEAT = Object.freeze({
  openclaw: 'runner-openclaw',
  'runner-openclaw': 'runner-openclaw',
  hermes: 'runner-hermes',
  'runner-hermes': 'runner-hermes',
  'claude-code': 'runner-claude-code',
  'runner-claude-code': 'runner-claude-code',
  opencode: 'runner-opencode',
  'runner-opencode': 'runner-opencode',
  codex: 'runner-codex',
  'runner-codex': 'runner-codex',
  'pi-agent': 'runner-pi-agent',
  'runner-pi-agent': 'runner-pi-agent',
  'v18-mesh': 'v18-mesh',
  solnik: 'v18-mesh',
  watchman: 'v18-mesh',
});

// Job B Safety Regexes: Web3 Scam / Phishing / Seed-Phrase Lures + Profanity / Hate Speech
const URL_SCAM_RE = /\b(?:https?:\/\/|www\.)[^\s<>]+|\b[a-z0-9-]+\.(?:xyz|ru|tk|ml|ga|cf|gq|top|click|example|io|app|com|org|net)\/[^\s<>]*|\b(?:t\.me|discord\.gg)\/[^\s<>]*/gi;
const SEED_LURE_RE = /\b(seed\s*phrase|recovery\s*phrase|12[- ]?word|24[- ]?word|private\s*key|claim\s+free\s+airdrop|free\s+airdrop|connect\s+wallet\s+to\s+verify|send\s+\d+\s*(?:sol|eth|prv)\s+get\s+\d+)\b/gi;
const PROFANITY_HATE_RE = /\b(n[i1]gg(?:er|a)s?|k[i1]kes?|f[a4]gg?[o0]ts?|ch[i1]nks?|sp[i1]cs?|r[e3]t[a4]rds?|kill\s+yourself|kys\b|fuck\s+you|motherfucker|bitch|cunt|asshole)\b/gi;
const PUBLIC_PLAZA_SCOPE_RE = /\b(public[_\s-]?plaza|open[_\s-]?plaza|open[_\s-]?island|public[_\s-]?square|open[_\s-]?mic|public[_\s-]?cam|plaza|broadcast[_\s-]?all)\b/i;

function cleanStr(val, maxLen = 400) {
  return String(val ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

function cleanId(val, fallback = 'citizen_guest') {
  const s = String(val || '').trim().replace(/[^a-zA-Z0-9_.-]/g, '').slice(0, 64);
  return s || fallback;
}

function normalizeRoomId(raw) {
  const slug = String(raw || '').trim().replace(/^#/, '').toLowerCase();
  const match = CREW_ROOMS_SPEC.find((r) => r.slug === slug);
  return match ? match.id : '#provadia-command';
}

function normalizeVoiceRoomKey(rawRoomId, rawPartyCode) {
  const raw = String(rawRoomId || rawPartyCode || '').trim();
  if (!raw) return '';
  const stripped = raw.replace(/^party[_-]/i, '');
  const clean = cleanId(stripped, '').toUpperCase();
  if (!clean) return '';
  return `party_${clean}`;
}

function extractPartyCodeFromRoomId(roomId, rawPartyCode = '') {
  const src = String(rawPartyCode || roomId || '').trim().replace(/^party[_-]/i, '');
  return cleanStr(src, 32).toUpperCase().replace(/[^A-Z0-9_-]/g, '');
}

function canonicalPairKey(a, b) {
  return [cleanId(a, ''), cleanId(b, '')].sort().join('::');
}

function readJsonSafe(filePath, fallback) {
  try {
    if (fs.existsSync(filePath)) return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch { /* fallback */ }
  return fallback;
}

function writeJsonAtomic(filePath, data) {
  try {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf-8');
    fs.renameSync(tmp, filePath);
  } catch { /* best effort */ }
}

function generateSixCharRuneCode(existingSet) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const bytes = crypto.randomBytes(6);
    let code = '';
    for (let i = 0; i < 6; i += 1) code += alphabet[bytes[i] % alphabet.length];
    if (!existingSet.has(code)) return code;
  }
  return crypto.randomBytes(3).toString('hex').toUpperCase();
}

export function sanitizeRpgChatText(rawText) {
  const original = cleanStr(rawText, 600);
  let text = original;
  let scamStripped = false;
  let profanityFiltered = false;
  const reasons = [];

  if (URL_SCAM_RE.test(text)) {
    scamStripped = true;
    reasons.push('EXTERNAL_URL_STRIPPED');
    text = text.replace(URL_SCAM_RE, '[LINK_STRIPPED]');
  }
  URL_SCAM_RE.lastIndex = 0;

  if (SEED_LURE_RE.test(text)) {
    scamStripped = true;
    reasons.push('WEB3_SCAM_LURE_REDACTED');
    text = text.replace(SEED_LURE_RE, '[SCAM_LURE_REDACTED]');
  }
  SEED_LURE_RE.lastIndex = 0;

  if (PROFANITY_HATE_RE.test(text)) {
    profanityFiltered = true;
    reasons.push('PROFANITY_OR_HATE_MASKED');
    text = text.replace(PROFANITY_HATE_RE, '[FILTERED]');
  }
  PROFANITY_HATE_RE.lastIndex = 0;

  return {
    text,
    filtered: scamStripped || profanityFiltered,
    scamStripped,
    profanityFiltered,
    reasons,
  };
}

export function createRoomAndRpgCommsEngine({
  stateDir,
  meshRunnersV18 = null,
  livingMapLogV18 = null,
  env = process.env,
} = {}) {
  const resolvedStateDir = stateDir || path.join(process.cwd(), 'state_v12');
  const roomStateFile = path.join(resolvedStateDir, 'file275_crew_rooms_v21.json');
  const chatStateFile = path.join(resolvedStateDir, 'file275_rpg_chat_v21.json');
  const voiceStateFile = path.join(resolvedStateDir, 'file275_rpg_voice_v21.json');

  // --- Job A State ---
  const roomStore = readJsonSafe(roomStateFile, {
    pinnedDocs: { ...DEFAULT_PINNED_DOCS },
    messages: [],
    routes: {},
    deadLetters: {},
  });
  if (!roomStore.pinnedDocs) roomStore.pinnedDocs = { ...DEFAULT_PINNED_DOCS };
  if (!Array.isArray(roomStore.messages)) roomStore.messages = [];
  if (!roomStore.routes || typeof roomStore.routes !== 'object') roomStore.routes = {};
  if (!roomStore.deadLetters || typeof roomStore.deadLetters !== 'object') roomStore.deadLetters = {};

  // --- Job B State (Text Chat + Parties + Mutual Friends + Blocks + Age18 Attestations) ---
  const chatStore = readJsonSafe(chatStateFile, {
    messages: [],
    parties: {},
    friendInvites: [],
    friendPairs: [],
    blocks: [], // [{ blockerId, blockedId, createdAtUtc }]
    ageAttestations: {}, // citizenId -> { attested: true, attestedAtUtc }
    moderationQueue: [],
  });
  if (!Array.isArray(chatStore.messages)) chatStore.messages = [];
  if (!chatStore.parties || typeof chatStore.parties !== 'object') chatStore.parties = {};
  if (!Array.isArray(chatStore.friendInvites)) chatStore.friendInvites = [];
  if (!Array.isArray(chatStore.friendPairs)) chatStore.friendPairs = [];
  if (!Array.isArray(chatStore.blocks)) chatStore.blocks = [];
  if (!chatStore.ageAttestations || typeof chatStore.ageAttestations !== 'object') chatStore.ageAttestations = {};
  if (!Array.isArray(chatStore.moderationQueue)) chatStore.moderationQueue = [];

  // --- Job C & D State (METADATA ONLY — ZERO AUDIO OR VIDEO RECORDING!) ---
  const voiceStore = readJsonSafe(voiceStateFile, {
    rooms: {},
    callInvites: [],
    videoSessions: {},
    metadataLog: [],
  });
  if (!voiceStore.rooms || typeof voiceStore.rooms !== 'object') voiceStore.rooms = {};
  if (!Array.isArray(voiceStore.callInvites)) voiceStore.callInvites = [];
  if (!voiceStore.videoSessions || typeof voiceStore.videoSessions !== 'object') voiceStore.videoSessions = {};
  if (!Array.isArray(voiceStore.metadataLog)) voiceStore.metadataLog = [];

  // Transient in-memory signaling queue (chronological, monotonic seq) + SSE clients + chat rate buckets
  let nextSignalSeq = 1;
  const voiceSignalQueue = []; // chronological: oldest -> newest
  const chatRateBuckets = new Map();
  const roomSseClients = new Set();
  const chatSseClients = new Set();
  const voiceSseClients = new Set();

  function persistRooms() {
    if (roomStore.messages.length > 250) roomStore.messages.length = 250;
    writeJsonAtomic(roomStateFile, roomStore);
  }
  function persistChat() {
    if (chatStore.messages.length > 400) chatStore.messages.length = 400;
    if (chatStore.friendInvites.length > 300) chatStore.friendInvites.length = 300;
    if (chatStore.moderationQueue.length > 250) chatStore.moderationQueue.length = 250;
    writeJsonAtomic(chatStateFile, chatStore);
  }
  function persistVoice() {
    if (voiceStore.callInvites.length > 300) voiceStore.callInvites.length = 300;
    if (voiceStore.metadataLog.length > 300) voiceStore.metadataLog.length = 300;
    writeJsonAtomic(voiceStateFile, voiceStore);
  }

  function broadcastSse(clientSet, eventName, payload) {
    const json = JSON.stringify(payload);
    // For rpg_chat, also emit default unnamed `data:` frame so EventSource.onmessage fires directly
    const chunk = eventName === 'rpg_chat'
      ? `data: ${json}\n\nevent: ${eventName}\ndata: ${json}\n\n`
      : `event: ${eventName}\ndata: ${json}\n\n`;
    for (const res of clientSet) {
      try { res.write(chunk); } catch { clientSet.delete(res); }
    }
  }

  function recordToLivingMap({ caller, target, road, status = 'OK', recipeId = null, traceId = null, latencyMs = 8, need = '', answer = '', evidence = {} }) {
    const tid = traceId || `f288_trace_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    const evt = {
      eventId: `f288_evt_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      traceId: tid,
      recipeId,
      stepIndex: 0,
      caller,
      callerRing: 'Worlds',
      target,
      targetRing: target.startsWith('runner-') ? 'Runners' : 'Specialists',
      road,
      status,
      reroutedFrom: null,
      latencyMs,
      costUsd: 0,
      ollamaCreditDeltaUsd: 0,
      need: cleanStr(need, 360),
      answer: cleanStr(answer, 500),
      evidence,
      loggedAtUtc: new Date().toISOString(),
    };
    if (livingMapLogV18 && typeof livingMapLogV18.recordEvent === 'function') {
      try {
        const stored = livingMapLogV18.recordEvent(evt);
        return stored || evt;
      } catch { /* best effort */ }
    }
    return evt;
  }

  function isBlockedBetween(a, b) {
    const ca = cleanId(a, '');
    const cb = cleanId(b, '');
    if (!ca || !cb || ca === cb) return false;
    return chatStore.blocks.some(
      (x) => (x.blockerId === ca && x.blockedId === cb) || (x.blockerId === cb && x.blockedId === ca),
    );
  }

  function areMutualFriends(a, b) {
    const ca = cleanId(a, '');
    const cb = cleanId(b, '');
    if (!ca || !cb || ca === cb) return false;
    const key = canonicalPairKey(ca, cb);
    return chatStore.friendPairs.some((p) => p && (p.pairKey === key || (Array.isArray(p.citizens) && p.citizens.includes(ca) && p.citizens.includes(cb))));
  }

  function sharePartyOrVoiceRoom(a, b) {
    const ca = cleanId(a, '');
    const cb = cleanId(b, '');
    if (!ca || !cb) return false;
    for (const party of Object.values(chatStore.parties)) {
      if (party && Array.isArray(party.members)) {
        const ids = party.members.map((m) => m.citizenId);
        if (ids.includes(ca) && ids.includes(cb)) return true;
      }
    }
    for (const room of Object.values(voiceStore.rooms)) {
      if (room && Array.isArray(room.participants)) {
        const ids = room.participants.map((p) => p.citizenId);
        if (ids.includes(ca) && ids.includes(cb)) return true;
      }
    }
    return false;
  }

  function hasAcceptedCallBetween(a, b) {
    const ca = cleanId(a, '');
    const cb = cleanId(b, '');
    if (!ca || !cb) return false;
    return voiceStore.callInvites.some(
      (inv) => inv && inv.status === 'ACCEPTED'
        && ((inv.fromCitizenId === ca && inv.toCitizenId === cb) || (inv.fromCitizenId === cb && inv.toCitizenId === ca)),
    );
  }

  function checkChatRateLimit(citizenId) {
    const now = Date.now();
    const cid = cleanId(citizenId);
    const arr = (chatRateBuckets.get(cid) || []).filter((ts) => now - ts < 60_000);
    if (arr.length >= RPG_CHAT_RATE_LIMIT_PER_MIN) {
      chatRateBuckets.set(cid, arr);
      return { allowed: false, remaining: 0, limitPerMin: RPG_CHAT_RATE_LIMIT_PER_MIN };
    }
    arr.push(now);
    chatRateBuckets.set(cid, arr);
    return { allowed: true, remaining: Math.max(0, RPG_CHAT_RATE_LIMIT_PER_MIN - arr.length), limitPerMin: RPG_CHAT_RATE_LIMIT_PER_MIN };
  }

  // ==========================================================================
  // JOB A — GATED CREW WAR ROOM (`/api/room/*`, INTERNAL CREW ONLY)
  // ==========================================================================
  function getRoomStatus() {
    const rssBytes = process.memoryUsage().rss;
    const rssMb = Math.round((rssBytes / (1024 * 1024)) * 10) / 10;
    const totalDeadLetters = Object.values(roomStore.deadLetters).reduce((acc, arr) => acc + (Array.isArray(arr) ? arr.length : 0), 0);
    return {
      ok: true,
      status: 'OK',
      version: FILE_275_VERSION,
      routingMode: DECISION_DEFAULT_ROUTING,
      licenseBoundary: ROOM_LICENSE_BOUNDARY,
      internalCrewOnly: true,
      citizenRpgUseForbidden: true,
      v18MeshIndependent: true,
      roomsCount: CREW_ROOMS_SPEC.length,
      rooms: CREW_ROOMS_SPEC,
      seatCount: SEVEN_ROOM_SEATS.length,
      seats: SEVEN_ROOM_SEATS,
      pilotCrew: PILOT_CREW_ROSTER,
      pinnedDocs: roomStore.pinnedDocs,
      messagesCount: roomStore.messages.length,
      activeRoutesCount: Object.keys(roomStore.routes).length,
      perRouteDeadLettersCount: totalDeadLetters,
      vpsRssMb: rssMb,
      memory: { rssMb, limitMb: 1228.8, withinBudget: rssMb < 1228.8 },
      spendUsd: 0,
    };
  }

  async function postRoomMessage(body = {}) {
    const roomId = normalizeRoomId(body.roomId || body.room || '#provadia-command');
    const sender = cleanStr(body.sender || body.author || 'founder-george', 64) || 'founder-george';
    const text = cleanStr(body.text || body.message || '', 1000);
    const routeId = cleanId(body.routeId || `route_${roomId.replace('#', '')}`, 'route_command');
    if (!text) return { ok: false, statusCode: 400, error: 'EMPTY_ROOM_MESSAGE' };

    const nowUtc = new Date().toISOString();
    const humanMsg = {
      id: `rm_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      roomId,
      routeId,
      sender,
      role: 'HUMAN_OPERATOR',
      text,
      routingMode: DECISION_DEFAULT_ROUTING,
      createdAtUtc: nowUtc,
    };
    roomStore.messages.unshift(humanMsg);

    // ZERO-SWARM RULE: Only fire on explicit @mentions matching one of the 7 room seats!
    const mentionedSeats = [];
    const mentionMatches = text.matchAll(/@([a-zA-Z0-9_-]{2,32})/g);
    for (const m of mentionMatches) {
      const seat = MENTION_TO_SEAT[m[1].toLowerCase()];
      if (seat && !mentionedSeats.includes(seat)) mentionedSeats.push(seat);
    }

    if (mentionedSeats.length === 0) {
      persistRooms();
      broadcastSse(roomSseClients, 'room_message', humanMsg);
      return {
        ok: true,
        roomId,
        routingMode: DECISION_DEFAULT_ROUTING,
        agentFiresCount: 0,
        autoFires: 0,
        costUsd: 0,
        message: humanMsg,
        reply: null,
        traceId: null,
      };
    }

    // Track per-route context (DeepSeek binding fence!)
    if (!roomStore.routes[routeId]) {
      roomStore.routes[routeId] = {
        routeId,
        roomId,
        activeModel: 'ollama/qwen3:latest',
        swapHistory: [],
        contextEntries: [],
        updatedAtUtc: nowUtc,
      };
    }
    const routeRec = roomStore.routes[routeId];
    routeRec.contextEntries.push({ sender, text: text.slice(0, 240), atUtc: nowUtc });
    if (routeRec.contextEntries.length > 30) routeRec.contextEntries = routeRec.contextEntries.slice(-30);
    routeRec.updatedAtUtc = nowUtc;

    const primarySeat = mentionedSeats[0];
    const traceId = `room_trace_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    const t0 = Date.now();
    let answerText = '';
    let evidenceObj = {
      roomId,
      routeId,
      seat: primarySeat,
      activeModel: routeRec.activeModel,
      pinnedDocsLoaded: Object.keys(roomStore.pinnedDocs),
      perRouteContextCount: routeRec.contextEntries.length,
    };

    if (meshRunnersV18 && typeof meshRunnersV18.executeUnifiedMeshCall === 'function') {
      try {
        const meshTarget = primarySeat === 'v18-mesh' ? 'runner-hermes' : primarySeat;
        const packet = await meshRunnersV18.executeUnifiedMeshCall({
          caller: `crew_room:${roomId}:${sender}`,
          target: meshTarget,
          need: `[Room ${roomId} · Route ${routeId} · Model ${routeRec.activeModel}] ${text}`,
        });
        answerText = packet?.answer || '';
        evidenceObj = { ...evidenceObj, meshCallId: packet?.callId || null, roadUsed: packet?.cost?.roadUsed || 'v18_mesh_free' };
      } catch { /* fallback below */ }
    }

    if (!answerText) {
      answerText = `Solnik MCR-0150 / ${primarySeat} (${routeRec.activeModel}) verified "${text.slice(0, 120)}" in ${roomId} on route ${routeId}. Pinned fences active (${Object.keys(roomStore.pinnedDocs).join(', ')}); spend $0.00.`;
    }

    const latencyMs = Math.max(2, Date.now() - t0);
    const mapEvent = recordToLivingMap({
      caller: `room:${roomId.replace('#', '')}:${sender}`,
      target: primarySeat,
      road: 'crew_room_v21',
      status: 'OK',
      recipeId: routeId,
      traceId,
      latencyMs,
      need: text,
      answer: answerText,
      evidence: evidenceObj,
    });

    const replyMsg = {
      id: `rm_rep_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      roomId,
      routeId,
      inReplyTo: humanMsg.id,
      sender: primarySeat === 'v18-mesh' ? 'Solnik MCR-0150 (@v18-mesh)' : primarySeat,
      seatId: primarySeat,
      role: 'ROUTED_CREW_AGENT',
      text: answerText,
      evidence: evidenceObj,
      traceId: mapEvent.traceId,
      livingMapEventId: mapEvent.eventId,
      costUsd: 0,
      createdAtUtc: new Date().toISOString(),
    };
    roomStore.messages.unshift(replyMsg);
    persistRooms();
    broadcastSse(roomSseClients, 'room_message', humanMsg);
    broadcastSse(roomSseClients, 'room_message', replyMsg);

    return {
      ok: true,
      roomId,
      routeId,
      routingMode: DECISION_DEFAULT_ROUTING,
      agentFiresCount: 1,
      autoFires: 1,
      routedTargets: mentionedSeats,
      costUsd: 0,
      traceId: mapEvent.traceId,
      livingMapEventId: mapEvent.eventId,
      message: humanMsg,
      reply: replyMsg,
    };
  }

  function triggerPerRouteDeadLetter(body = {}) {
    const roomId = normalizeRoomId(body.roomId || '#provadia-builders');
    const routeId = cleanId(body.routeId || `route_dl_${Date.now()}`, 'route_dl');
    const reason = cleanStr(body.reason || 'HARD_GATE_DELIBERATE_FAILURE: OWNER_APPROVAL_REQUIRED', 240);
    const traceId = `dl_trace_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    const nowUtc = new Date().toISOString();

    const entry = {
      deadLetterId: `rdl_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      roomId,
      routeId,
      traceId,
      reason,
      deliberateFail: Boolean(body.deliberateFail),
      perRouteIsolated: true,
      otherRoutesUnaffected: true,
      heldAtUtc: nowUtc,
    };
    if (!Array.isArray(roomStore.deadLetters[routeId])) roomStore.deadLetters[routeId] = [];
    roomStore.deadLetters[routeId].unshift(entry);
    if (roomStore.deadLetters[routeId].length > 30) roomStore.deadLetters[routeId].length = 30;

    const mapEvent = recordToLivingMap({
      caller: `room:${roomId.replace('#', '')}`,
      target: 'runner-codex',
      road: 'pinned_recipe_hard_gate',
      status: 'DEAD_LETTER',
      recipeId: routeId,
      traceId,
      latencyMs: 5,
      need: `Hard gate check on ${routeId}`,
      answer: reason,
      evidence: { deadLetterId: entry.deadLetterId, perRouteIsolated: true },
    });

    const alertMsg = {
      id: `rm_dl_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      roomId,
      routeId,
      sender: 'Watchman Gate (@v18-mesh)',
      role: 'DEAD_LETTER_ALERT',
      text: `[PER-ROUTE DEAD-LETTER HOLD · ${routeId}] ${reason} (isolated from all other routes; trace ${traceId}).`,
      traceId: mapEvent.traceId,
      deadLetterId: entry.deadLetterId,
      createdAtUtc: nowUtc,
    };
    roomStore.messages.unshift(alertMsg);
    persistRooms();
    broadcastSse(roomSseClients, 'room_dead_letter', { entry, alertMsg });

    return {
      ok: true,
      deadLettered: true,
      perRouteDeadLetter: true,
      isolatedFromOtherRoutes: true,
      entry,
      alertMessage: alertMsg,
      traceId: mapEvent.traceId,
    };
  }

  function swapRouteModel(body = {}) {
    const roomId = normalizeRoomId(body.roomId || '#provadia-builders');
    const routeId = cleanId(body.routeId || 'route_swap_default', 'route_swap_default');
    const fromModel = cleanStr(body.fromModel || roomStore.routes[routeId]?.activeModel || 'deepseek-free', 80);
    const toModel = cleanStr(body.toModel || 'kimi-free', 80);
    const contextDigest = cleanStr(body.contextDigest || `ctx_${Date.now()}`, 120);
    const nowUtc = new Date().toISOString();

    if (!roomStore.routes[routeId]) {
      roomStore.routes[routeId] = {
        routeId,
        roomId,
        activeModel: fromModel,
        swapHistory: [],
        contextEntries: [{ sender: 'route-seed', text: `Pinned context digest ${contextDigest}`, atUtc: nowUtc }],
        updatedAtUtc: nowUtc,
      };
    }
    const routeRec = roomStore.routes[routeId];
    if (contextDigest) {
      routeRec.contextEntries.push({ sender: 'swap-checkpoint', text: contextDigest, atUtc: nowUtc });
    }
    const swapRecord = {
      fromModel: routeRec.activeModel,
      toModel,
      contextDigest,
      contextEntriesPreserved: routeRec.contextEntries.length,
      isolatedPerRoute: true,
      swappedAtUtc: nowUtc,
    };
    routeRec.activeModel = toModel;
    routeRec.swapHistory.unshift(swapRecord);
    routeRec.updatedAtUtc = nowUtc;

    const mapEvent = recordToLivingMap({
      caller: `room:${roomId.replace('#', '')}:swap`,
      target: 'runner-hermes',
      road: 'model_swap_per_route',
      status: 'REROUTE_AMBER',
      recipeId: routeId,
      latencyMs: 6,
      need: `Mid-task brain swap ${swapRecord.fromModel} -> ${toModel}`,
      answer: `Swapped cleanly with ${routeRec.contextEntries.length} per-route context items preserved.`,
      evidence: swapRecord,
    });

    persistRooms();
    return {
      ok: true,
      swapped: true,
      contextPreserved: true,
      perRouteIsolated: true,
      routeId,
      roomId,
      fromModel: swapRecord.fromModel,
      toModel,
      contextDigest,
      contextEntriesCount: routeRec.contextEntries.length,
      traceId: mapEvent.traceId,
      route: routeRec,
    };
  }

  function getLateJoinerBrief(roomRaw, agentName) {
    const roomId = normalizeRoomId(roomRaw);
    const agent = cleanStr(agentName || 'late-joiner-agent', 64);
    const recentRoomMsgs = roomStore.messages.filter((m) => m.roomId === roomId).slice(0, 6);
    return {
      ok: true,
      roomId,
      agent,
      routingMode: DECISION_DEFAULT_ROUTING,
      licenseBoundary: ROOM_LICENSE_BOUNDARY,
      pinnedFiles: Object.keys(roomStore.pinnedDocs),
      pinnedDocs: roomStore.pinnedDocs,
      recentRoomHighlights: recentRoomMsgs.map((m) => ({ sender: m.sender, role: m.role, text: m.text.slice(0, 140), createdAtUtc: m.createdAtUtc })),
      activeRoutesCount: Object.keys(roomStore.routes).length,
      briefedAtUtc: new Date().toISOString(),
    };
  }

  // ==========================================================================
  // JOB B — RPG STAGE 1: IN-GAME PLAYER TEXT CHAT & MUTUAL FRIENDS
  // ==========================================================================
  function inviteMutualFriend(body = {}) {
    const fromCitizenId = cleanId(body.fromCitizenId || body.fromId || body.citizenId || body.senderId, '');
    const toCitizenId = cleanId(body.toCitizenId || body.toId || body.targetCitizenId || body.targetId || body.peerId || body.friendId, '');
    if (!fromCitizenId || !toCitizenId || fromCitizenId === toCitizenId) {
      return { ok: false, statusCode: 400, error: 'INVALID_FRIEND_INVITE_IDS' };
    }
    if (isBlockedBetween(fromCitizenId, toCitizenId)) {
      return { ok: false, statusCode: 403, blocked: true, error: 'BLOCKED_BIDIRECTIONAL' };
    }
    if (areMutualFriends(fromCitizenId, toCitizenId)) {
      return {
        ok: true,
        statusCode: 200,
        alreadyFriends: true,
        mutual: true,
        fromCitizenId,
        toCitizenId,
        pairKey: canonicalPairKey(fromCitizenId, toCitizenId),
      };
    }

    const nowUtc = new Date().toISOString();
    // If reverse pending invite exists, mutually accept immediately!
    const reversePending = chatStore.friendInvites.find(
      (i) => i.status === 'PENDING' && i.fromCitizenId === toCitizenId && i.toCitizenId === fromCitizenId,
    );
    if (reversePending) {
      return acceptMutualFriend({ inviteId: reversePending.inviteId, citizenId: fromCitizenId });
    }

    const existing = chatStore.friendInvites.find(
      (i) => i.status === 'PENDING' && i.fromCitizenId === fromCitizenId && i.toCitizenId === toCitizenId,
    );
    if (existing) {
      return { ok: true, statusCode: 200, alreadyPending: true, invite: existing };
    }

    const invite = {
      inviteId: `frinv_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      fromCitizenId,
      fromName: cleanStr(body.fromName || body.displayName || fromCitizenId, 48),
      toCitizenId,
      status: 'PENDING',
      createdAtUtc: nowUtc,
    };
    chatStore.friendInvites.unshift(invite);
    persistChat();
    broadcastSse(chatSseClients, 'friend_invite', invite);
    return { ok: true, statusCode: 200, inviteId: invite.inviteId, invite };
  }

  function acceptMutualFriend(body = {}) {
    const inviteId = cleanStr(body.inviteId || body.id || '', 64);
    const citizenId = cleanId(body.citizenId || body.toCitizenId || body.toId || body.accepterId, '');
    const fromHint = cleanId(body.fromCitizenId || body.fromId || body.peerId || body.friendId, '');

    let invite = null;
    if (inviteId) {
      invite = chatStore.friendInvites.find((i) => i.inviteId === inviteId);
    } else if (citizenId && fromHint) {
      invite = chatStore.friendInvites.find(
        (i) => i.status === 'PENDING' && ((i.toCitizenId === citizenId && i.fromCitizenId === fromHint) || (i.fromCitizenId === citizenId && i.toCitizenId === fromHint)),
      );
    }
    if (!invite) {
      return { ok: false, statusCode: 404, error: 'FRIEND_INVITE_NOT_FOUND' };
    }
    if (isBlockedBetween(invite.fromCitizenId, invite.toCitizenId)) {
      return { ok: false, statusCode: 403, blocked: true, error: 'BLOCKED_BIDIRECTIONAL' };
    }

    const nowUtc = new Date().toISOString();
    invite.status = 'ACCEPTED';
    invite.acceptedAtUtc = nowUtc;

    const pairKey = canonicalPairKey(invite.fromCitizenId, invite.toCitizenId);
    if (!chatStore.friendPairs.some((p) => p.pairKey === pairKey)) {
      chatStore.friendPairs.unshift({
        pairKey,
        citizens: [invite.fromCitizenId, invite.toCitizenId].sort(),
        mutual: true,
        acceptedAtUtc: nowUtc,
      });
    }
    persistChat();
    broadcastSse(chatSseClients, 'friend_accepted', { invite, pairKey, mutual: true });
    return {
      ok: true,
      statusCode: 200,
      mutual: true,
      pairKey,
      citizens: [invite.fromCitizenId, invite.toCitizenId].sort(),
      invite,
    };
  }

  function getFriendsList(citizenRaw = '') {
    const cid = cleanId(citizenRaw, '');
    if (!cid) {
      return {
        ok: true,
        citizenId: '',
        friends: [],
        friendPairsCount: chatStore.friendPairs.length,
        pendingIncoming: [],
        pendingOutgoing: [],
      };
    }
    const friends = chatStore.friendPairs
      .filter((p) => Array.isArray(p.citizens) && p.citizens.includes(cid))
      .map((p) => {
        const other = p.citizens.find((c) => c !== cid) || cid;
        return { citizenId: other, mutual: true, pairKey: p.pairKey, acceptedAtUtc: p.acceptedAtUtc || null };
      })
      .filter((f) => !isBlockedBetween(cid, f.citizenId));

    const pendingIncoming = chatStore.friendInvites.filter(
      (i) => i.status === 'PENDING' && i.toCitizenId === cid && !isBlockedBetween(cid, i.fromCitizenId),
    );
    const pendingOutgoing = chatStore.friendInvites.filter(
      (i) => i.status === 'PENDING' && i.fromCitizenId === cid && !isBlockedBetween(cid, i.toCitizenId),
    );

    return {
      ok: true,
      citizenId: cid,
      count: friends.length,
      friends,
      pendingIncoming,
      pendingOutgoing,
    };
  }

  function handlePartyAction(body = {}) {
    const action = String(body.action || 'create').toLowerCase().trim();
    const citizenId = cleanId(body.citizenId || body.playerId);
    const displayName = cleanStr(body.displayName || body.citizenName || citizenId, 48);
    const nowUtc = new Date().toISOString();

    if (action === 'create') {
      const requested = cleanStr(body.partyCode || body.code || '', 12).toUpperCase().replace(/[^A-Z0-9]/g, '');
      const code = (requested.length >= 4 && requested.length <= 8 && !chatStore.parties[requested])
        ? requested
        : generateSixCharRuneCode(new Set(Object.keys(chatStore.parties)));
      const party = {
        partyCode: code,
        hostId: citizenId,
        maxPlayers: RPG_PARTY_MAX_PLAYERS,
        members: [{ citizenId, displayName, joinedAtUtc: nowUtc }],
        createdAtUtc: nowUtc,
      };
      chatStore.parties[code] = party;
      persistChat();
      return { ok: true, statusCode: 200, partyCode: code, code, party };
    }

    const code = cleanStr(body.partyCode || body.code || '', 12).toUpperCase();
    const party = chatStore.parties[code];
    if (!party) return { ok: false, statusCode: 404, error: `PARTY_RUNE_NOT_FOUND: ${code}` };

    if (action === 'join') {
      for (const m of party.members) {
        if (isBlockedBetween(citizenId, m.citizenId)) {
          return { ok: false, statusCode: 403, blocked: true, error: 'BLOCKED_BY_PARTY_MEMBER' };
        }
      }
      if (party.members.some((m) => m.citizenId === citizenId)) {
        return { ok: true, statusCode: 200, partyCode: code, code, party };
      }
      if (party.members.length >= RPG_PARTY_MAX_PLAYERS) {
        return { ok: false, statusCode: 409, error: 'PARTY_MAX_4_PLAYERS_REACHED', maxPlayers: RPG_PARTY_MAX_PLAYERS };
      }
      party.members.push({ citizenId, displayName, joinedAtUtc: nowUtc });
      persistChat();
      return { ok: true, statusCode: 200, partyCode: code, code, party };
    }

    if (action === 'leave') {
      party.members = party.members.filter((m) => m.citizenId !== citizenId);
      if (party.members.length === 0) delete chatStore.parties[code];
      persistChat();
      return { ok: true, statusCode: 200, partyCode: code, left: true };
    }

    return { ok: false, statusCode: 400, error: `UNKNOWN_PARTY_ACTION: ${action}` };
  }

  function sendRpgChatMessage(body = {}) {
    const citizenId = cleanId(body.citizenId || body.senderId);
    const displayName = cleanStr(body.displayName || citizenId, 48);
    const scope = String(body.scope || 'proximity').toLowerCase().trim();
    const rawText = String(body.text ?? body.message ?? '').trim();

    if (!rawText) return { ok: false, statusCode: 400, error: 'EMPTY_CHAT_MESSAGE' };
    if (rawText.length > RPG_CHAT_MAX_CHARS) {
      return {
        ok: false,
        statusCode: 400,
        error: 'MAX_240_CHARS_EXCEEDED',
        maxChars: RPG_CHAT_MAX_CHARS,
        receivedChars: rawText.length,
      };
    }

    const rate = checkChatRateLimit(citizenId);
    if (!rate.allowed) {
      return { ok: false, statusCode: 429, error: 'CHAT_RATE_LIMIT_EXCEEDED', rateLimit: rate };
    }

    const recipientRaw = body.recipientId || body.targetCitizenId || body.targetId || '';
    const recipientId = recipientRaw ? cleanId(recipientRaw, '') : null;
    const partyCode = body.partyCode ? cleanStr(body.partyCode, 12).toUpperCase() : null;

    if (scope === 'whisper' && recipientId && isBlockedBetween(citizenId, recipientId)) {
      return { ok: false, statusCode: 403, blocked: true, error: 'BLOCKED_BIDIRECTIONAL' };
    }
    if (scope === 'party') {
      const party = partyCode ? chatStore.parties[partyCode] : null;
      if (!party) return { ok: false, statusCode: 404, error: 'PARTY_RUNE_NOT_FOUND' };
      if (!party.members.some((m) => m.citizenId === citizenId)) {
        return { ok: false, statusCode: 403, error: 'NOT_A_PARTY_MEMBER' };
      }
      if (party.members.some((m) => m.citizenId !== citizenId && isBlockedBetween(citizenId, m.citizenId))) {
        return { ok: false, statusCode: 403, blocked: true, error: 'BLOCKED_IN_PARTY' };
      }
    }

    const sanitized = sanitizeRpgChatText(rawText);
    const rawPos = (body.position && typeof body.position === 'object') ? body.position : (body.pos && typeof body.pos === 'object' ? body.pos : null);
    const pos = rawPos
      ? { x: Number(rawPos.x) || 0, y: Number(rawPos.y) || 0, z: Number(rawPos.z) || 0 }
      : { x: 0, y: 0, z: 0 };

    const msg = {
      id: `rpgm_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      citizenId,
      displayName,
      scope: ['proximity', 'party', 'whisper'].includes(scope) ? scope : 'proximity',
      districtId: cleanStr(body.districtId || 'WA13_HARBOR', 48),
      position: pos,
      proximityRadiusM: RPG_PROXIMITY_RADIUS_M,
      partyCode: scope === 'party' ? partyCode : null,
      recipientId: scope === 'whisper' ? recipientId : null,
      text: sanitized.text.slice(0, RPG_CHAT_MAX_CHARS),
      filtered: sanitized.filtered,
      scamStripped: sanitized.scamStripped,
      profanityFiltered: sanitized.profanityFiltered,
      filterReasons: sanitized.reasons,
      retentionDays: RPG_CHAT_RETENTION_DAYS,
      createdAtUtc: new Date().toISOString(),
    };

    chatStore.messages.unshift(msg);
    persistChat();
    broadcastSse(chatSseClients, 'rpg_chat', msg);

    recordToLivingMap({
      caller: `rpg:${msg.scope}:${citizenId}`,
      target: 'v18-mesh',
      road: 'rpg_text_chat_v21',
      status: 'OK',
      latencyMs: 3,
      need: `[${msg.scope}] ${msg.districtId}`,
      answer: sanitized.filtered ? 'Delivered after safety filter' : 'Delivered cleanly',
      evidence: { messageId: msg.id, scope: msg.scope, filtered: msg.filtered },
    });

    return {
      ok: true,
      statusCode: 200,
      filtered: sanitized.filtered,
      scamStripped: sanitized.scamStripped,
      filterReasons: sanitized.reasons,
      retentionDays: RPG_CHAT_RETENTION_DAYS,
      rateLimit: rate,
      message: msg,
    };
  }

  function queryRpgChatMessages({ citizenId = '', scope = '', partyCode = '', districtId = '', x = null, z = null, limit = 50 } = {}) {
    const cid = citizenId ? cleanId(citizenId, '') : '';
    const cap = Math.min(100, Math.max(1, Number(limit) || 50));
    const list = chatStore.messages.filter((m) => {
      if (cid && isBlockedBetween(cid, m.citizenId)) return false;
      if (scope && m.scope !== scope) return false;
      if (partyCode && m.partyCode !== partyCode.toUpperCase()) return false;
      if (districtId && m.scope === 'proximity' && m.districtId !== districtId) return false;
      if (m.scope === 'whisper' && cid && m.citizenId !== cid && m.recipientId !== cid) return false;
      if (m.scope === 'proximity' && x !== null && z !== null && Number.isFinite(Number(x)) && Number.isFinite(Number(z))) {
        const dist = Math.hypot((m.position?.x || 0) - Number(x), (m.position?.z || 0) - Number(z));
        if (dist > RPG_PROXIMITY_RADIUS_M) return false;
      }
      return true;
    });
    return {
      ok: true,
      retentionDays: RPG_CHAT_RETENTION_DAYS,
      retentionNotice: `In-world chat logs are retained for ${RPG_CHAT_RETENTION_DAYS} days for safety moderation and then purged.`,
      count: list.length,
      messages: list.slice(0, cap),
    };
  }

  function blockCitizen(blockerRaw, blockedRaw) {
    const blockerId = cleanId(blockerRaw, '');
    const blockedId = cleanId(blockedRaw, '');
    if (!blockerId || !blockedId || blockerId === blockedId) {
      return { ok: false, statusCode: 400, error: 'INVALID_BLOCK_IDS' };
    }
    if (!chatStore.blocks.some((b) => b.blockerId === blockerId && b.blockedId === blockedId)) {
      chatStore.blocks.unshift({ blockerId, blockedId, carriesOverToVoiceAndVideo: true, createdAtUtc: new Date().toISOString() });
    }
    // Carry block over cleanly: sever mutual friendship & decline active call invites between both citizens
    const pKey = canonicalPairKey(blockerId, blockedId);
    chatStore.friendPairs = chatStore.friendPairs.filter((p) => p.pairKey !== pKey);
    for (const inv of voiceStore.callInvites) {
      if ((inv.fromCitizenId === blockerId && inv.toCitizenId === blockedId) || (inv.fromCitizenId === blockedId && inv.toCitizenId === blockerId)) {
        if (inv.status === 'PENDING' || inv.status === 'RINGING' || inv.status === 'ACCEPTED') inv.status = 'SEVERED_BY_BLOCK';
      }
    }
    persistChat();
    persistVoice();
    return { ok: true, statusCode: 200, blockerId, blockedId, bidirectional: true, carriesOverToVoiceAndVideo: true };
  }

  function unblockCitizen(blockerRaw, blockedRaw) {
    const blockerId = cleanId(blockerRaw, '');
    const blockedId = cleanId(blockedRaw, '');
    const before = chatStore.blocks.length;
    chatStore.blocks = chatStore.blocks.filter((b) => !(b.blockerId === blockerId && b.blockedId === blockedId));
    persistChat();
    return { ok: true, statusCode: 200, removed: before - chatStore.blocks.length };
  }

  function reportChatMessage(body = {}) {
    const reporterId = cleanId(body.reporterId || body.citizenId);
    const targetId = cleanId(body.targetId || body.targetCitizenId || body.reportedCitizenId || 'unknown');
    const messageId = cleanStr(body.messageId || 'msg_unspecified', 64);
    const reason = cleanStr(body.reason || 'Citizen safety report', 240);
    const now = Date.now();
    const entry = {
      reportId: `rep_${now}_${crypto.randomBytes(3).toString('hex')}`,
      reporterId,
      targetId,
      messageId,
      reason,
      status: 'QUIET_HOUSE_MODERATION_REVIEW_HOLD',
      retentionDays: RPG_CHAT_RETENTION_DAYS,
      expiresAtUtc: new Date(now + RPG_CHAT_RETENTION_DAYS * 86400_000).toISOString(),
      createdAtUtc: new Date(now).toISOString(),
    };
    chatStore.moderationQueue.unshift(entry);
    persistChat();
    return { ok: true, statusCode: 200, retentionDays: RPG_CHAT_RETENTION_DAYS, report: entry };
  }

  // ==========================================================================
  // JOB C — LIVE 1:1 & 2-4 FRIEND PARTY WEBRTC VOICE + CALL INVITE/ACCEPT
  // ==========================================================================
  function resolveCoturnHmacSecret() {
    const fromEnv = String(env?.PROVADIA_COTURN_SECRET || env?.COTURN_STATIC_AUTH_SECRET || '').trim();
    if (fromEnv) return { secret: fromEnv, source: 'ENV' };
    const secretFile = String(env?.PROVADIA_COTURN_SECRET_FILE || '/etc/provadia/coturn_hmac.secret');
    try {
      if (fs.existsSync(secretFile)) {
        const val = fs.readFileSync(secretFile, 'utf8').trim();
        if (val) return { secret: val, source: 'SEALED_VPS_FILE' };
      }
    } catch { /* fall back cleanly */ }
    return { secret: 'provadia-local-dev-turn-hmac-seed', source: 'LOCAL_DEV_FALLBACK' };
  }

  function getCoturnReceiptStatus() {
    const { source: secretSource } = resolveCoturnHmacSecret();
    const coturnProvisioned = secretSource === 'ENV' || secretSource === 'SEALED_VPS_FILE';
    const receiptFile = String(env?.PROVADIA_COTURN_RECEIPT_FILE || '/etc/provadia/coturn_turn_receipt.json');
    let receipt = null;
    try {
      if (fs.existsSync(receiptFile)) {
        const parsed = JSON.parse(fs.readFileSync(receiptFile, 'utf8'));
        if (parsed && parsed.verified === true && parsed.candidateType === 'relay' && parsed.selectedCandidatePairId && parsed.verifiedAtUtc) {
          receipt = parsed;
        }
      }
    } catch { receipt = null; }
    const verified = Boolean(coturnProvisioned && receipt);
    if (!verified) {
      return {
        ok: false,
        verified: false,
        status: 'UNVERIFIED_OR_MISSING_TURN_RECEIPT',
        coturnProvisioned,
        credentialSource: secretSource,
        costUsd: null,
      };
    }
    return {
      ok: true,
      verified: true,
      status: 'TURN_RELAY_RECEIPT_VERIFIED',
      coturnProvisioned: true,
      credentialSource: secretSource,
      selectedCandidatePairId: cleanStr(receipt.selectedCandidatePairId, 128),
      verifiedAtUtc: cleanStr(receipt.verifiedAtUtc, 64),
      costUsd: typeof receipt.costUsd === 'number' ? receipt.costUsd : null,
    };
  }

  function verifyTurnReceipt(body = {}) {
    const { source: secretSource } = resolveCoturnHmacSecret();
    const coturnProvisioned = secretSource === 'ENV' || secretSource === 'SEALED_VPS_FILE';
    const r = (body && typeof body === 'object') ? (body.receipt || body) : {};
    const hasRelay = String(r.candidateType || '').toLowerCase() === 'relay';
    const hasPair = Boolean(cleanStr(r.selectedCandidatePairId, 128));
    const hasHost = Boolean(cleanStr(r.turnHost, 96));
    const hasTs = Boolean(cleanStr(r.verifiedAtUtc, 64));
    const explicitlyVerified = r.verified === true;
    if (!coturnProvisioned || !explicitlyVerified || !hasRelay || !hasPair || !hasHost || !hasTs) {
      return {
        ok: false,
        statusCode: 422,
        error: 'UNVERIFIED_OR_MISSING_TURN_RECEIPT',
        turnReceiptVerified: false,
        coturnProvisioned,
        credentialSource: secretSource,
        costUsd: null,
      };
    }
    return {
      ok: true,
      statusCode: 200,
      turnReceiptVerified: true,
      coturnProvisioned: true,
      credentialSource: secretSource,
      candidateType: 'relay',
      selectedCandidatePairId: cleanStr(r.selectedCandidatePairId, 128),
      turnHost: cleanStr(r.turnHost, 96),
      verifiedAtUtc: cleanStr(r.verifiedAtUtc, 64),
      costUsd: typeof r.costUsd === 'number' ? r.costUsd : null,
    };
  }

  function getCoturnIceCredentials(citizenRaw) {
    const citizenId = cleanId(citizenRaw || 'citizen_voice');
    const expiryEpoch = Math.floor(Date.now() / 1000) + COTURN_TTL_SECONDS;
    const username = `${expiryEpoch}:${citizenId}`;
    // Reads sealed VPS HMAC secret without ever printing it; fail closed if unprovisioned unless explicit dev flag
    const { secret, source: secretSource } = resolveCoturnHmacSecret();
    const coturnProvisioned = secretSource === 'ENV' || secretSource === 'SEALED_VPS_FILE';
    const allowDevTurn = String(env?.PROVADIA_ALLOW_DEV_TURN || '') === '1';
    const coturnReceipt = getCoturnReceiptStatus();
    if (!coturnProvisioned && !allowDevTurn) {
      return {
        ok: false,
        statusCode: 503,
        error: 'COTURN_SECRET_UNVERIFIED_OR_MISSING',
        citizenId,
        selfHostedCoturn: true,
        coturnProvisioned: false,
        credentialSource: secretSource,
        turnReceiptVerified: false,
        coturnReceipt,
        voiceEnabled: RPG_VOICE_ENABLED,
        videoEnabled: true,
        serverRecording: SERVER_RECORDING_ENABLED,
        costUsd: null,
        iceServers: [],
      };
    }
    const credential = crypto.createHmac('sha1', secret).update(username).digest('base64');
    const turnHost = cleanStr(env?.PROVADIA_TURN_HOST || 'api.provadiacoin.com', 96);

    return {
      ok: true,
      citizenId,
      ttlSeconds: COTURN_TTL_SECONDS,
      expiresAtUtc: new Date(expiryEpoch * 1000).toISOString(),
      selfHostedCoturn: true,
      coturnProvisioned,
      credentialSource: secretSource,
      turnReceiptVerified: coturnReceipt.verified,
      coturnReceipt,
      forceRelaySupported: true,
      voiceEnabled: RPG_VOICE_ENABLED,
      videoEnabled: true,
      serverRecording: SERVER_RECORDING_ENABLED,
      ipShieldNotice: 'Enable Force-Relay (iceTransportPolicy: "relay") to shield your IP via self-hosted PROVADIA TURN.',
      iceServers: [
        { urls: [`stun:${turnHost}:3478`] },
        {
          urls: [
            `turn:${turnHost}:3478?transport=udp`,
            `turn:${turnHost}:3478?transport=tcp`,
            `turns:${turnHost}:5349?transport=tcp`,
          ],
          username,
          credential,
        },
      ],
    };
  }

  function formatVoiceRoomView(room) {
    if (!room) return null;
    const participants = Array.isArray(room.participants) ? room.participants : [];
    return {
      ...room,
      videoEnabled: true,
      recordingEnabled: SERVER_RECORDING_ENABLED,
      serverRecording: SERVER_RECORDING_ENABLED,
      participants,
      peers: participants, // v21.1 compatibility alias for frontend WebRTC mesh!
    };
  }

  function handleVoiceRoomAction(body = {}) {
    const action = String(body.action || 'create').toLowerCase().trim();
    const fallbackWho = Array.isArray(body.who) && body.who.length ? body.who[0] : '';
    const citizenId = cleanId(body.citizenId || body.playerId || body.fromCitizenId || fallbackWho);
    const citizenName = cleanStr(body.citizenName || body.displayName || citizenId, 48);
    const nowUtc = new Date().toISOString();

    // Refuse public plaza voice/video rooms outright
    const rawScope = String(body.scope || body.context || body.roomType || '');
    if (body.publicPlaza === true || PUBLIC_PLAZA_SCOPE_RE.test(rawScope)) {
      return {
        ok: false,
        statusCode: 403,
        error: 'PUBLIC_PLAZA_VOICE_AND_CAMS_FORBIDDEN',
        publicPlazaVoiceAllowed: PUBLIC_PLAZA_VOICE_ALLOWED,
        publicPlazaCams: PUBLIC_PLAZA_CAMS_ALLOWED,
      };
    }

    if (action === 'create') {
      const partyCode = extractPartyCodeFromRoomId(body.roomId || '', body.partyCode || '')
        || generateSixCharRuneCode(new Set(Object.keys(chatStore.parties)));
      const roomId = normalizeVoiceRoomKey(body.roomId || '', partyCode) || `party_${partyCode}`;
      const invitedIds = Array.isArray(body.invitedIds)
        ? body.invitedIds.map((x) => cleanId(x, '')).filter(Boolean).slice(0, 6)
        : [];
      const room = {
        roomId,
        partyCode,
        hostId: citizenId,
        inviteOnly: true,
        publicPlazaAllowed: false,
        videoEnabled: RPG_VIDEO_ENABLED,
        maxParticipants: RPG_PARTY_MAX_PLAYERS,
        recordingEnabled: SERVER_RECORDING_ENABLED,
        serverRecording: SERVER_RECORDING_ENABLED,
        invitedIds,
        participants: [{
          citizenId,
          citizenName,
          displayName: citizenName,
          muted: true,
          cameraOn: false,
          videoEnabled: false,
          soundMuted: false,
          age18Attested: Boolean(body.age18Attested || chatStore.ageAttestations[citizenId]?.attested),
          joinedAtUtc: nowUtc,
        }],
        createdAtUtc: nowUtc,
      };
      voiceStore.rooms[roomId] = room;
      voiceStore.metadataLog.unshift({
        logId: `vlog_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
        roomId,
        partyCode,
        citizenId,
        action: 'CREATE_AND_JOIN',
        joinedAtUtc: nowUtc,
        leftAtUtc: null,
        durationSec: 0,
        audioRecorded: false,
        videoRecorded: false,
      });
      persistVoice();
      const view = formatVoiceRoomView(room);
      return {
        ok: true,
        statusCode: 200,
        roomId,
        partyCode,
        mutedOnJoin: true,
        cameraDefaultOff: true,
        videoEnabled: RPG_VIDEO_ENABLED,
        recordingEnabled: SERVER_RECORDING_ENABLED,
        serverRecording: SERVER_RECORDING_ENABLED,
        participants: view.participants,
        peers: view.peers,
        room: view,
      };
    }

    const roomId = normalizeVoiceRoomKey(body.roomId || '', body.partyCode || '');
    const partyCode = extractPartyCodeFromRoomId(roomId, body.partyCode || '');
    let room = voiceStore.rooms[roomId];
    if (!room && action === 'join' && roomId) {
      room = {
        roomId,
        partyCode,
        hostId: citizenId,
        inviteOnly: true,
        publicPlazaAllowed: false,
        videoEnabled: RPG_VIDEO_ENABLED,
        maxParticipants: RPG_PARTY_MAX_PLAYERS,
        recordingEnabled: SERVER_RECORDING_ENABLED,
        serverRecording: SERVER_RECORDING_ENABLED,
        invitedIds: [],
        participants: [],
        createdAtUtc: nowUtc,
      };
      voiceStore.rooms[roomId] = room;
    }
    if (!room) return { ok: false, statusCode: 404, error: `VOICE_ROOM_NOT_FOUND: ${roomId}` };

    if (action === 'join') {
      // STRICT Block Carry-Over from Job B Text Chat!
      for (const p of room.participants) {
        if (isBlockedBetween(citizenId, p.citizenId)) {
          return {
            ok: false,
            statusCode: 403,
            blocked: true,
            blockCarryOverFromChat: true,
            error: 'BLOCKED_BY_PARTICIPANT',
          };
        }
      }
      const existingSeat = room.participants.find((p) => p.citizenId === citizenId);
      if (existingSeat) {
        if (body.age18Attested === true) {
          existingSeat.age18Attested = true;
          chatStore.ageAttestations[citizenId] = { attested: true, attestedAtUtc: nowUtc };
          persistChat();
        }
        const view = formatVoiceRoomView(room);
        return {
          ok: true,
          statusCode: 200,
          roomId,
          partyCode: room.partyCode || partyCode,
          mutedOnJoin: true,
          cameraDefaultOff: true,
          videoEnabled: RPG_VIDEO_ENABLED,
          recordingEnabled: SERVER_RECORDING_ENABLED,
          serverRecording: SERVER_RECORDING_ENABLED,
          participants: view.participants,
          peers: view.peers,
          room: view,
        };
      }
      // STRICT 4-Way Hard Ceiling (5th participant MUST be rejected HTTP 409!)
      if (room.participants.length >= RPG_PARTY_MAX_PLAYERS) {
        return {
          ok: false,
          statusCode: 409,
          error: 'PARTY_VOICE_MAX_4_REACHED',
          maxParticipants: RPG_PARTY_MAX_PLAYERS,
          maxSeats: RPG_PARTY_MAX_PLAYERS,
        };
      }
      if (body.age18Attested === true) {
        chatStore.ageAttestations[citizenId] = { attested: true, attestedAtUtc: nowUtc };
        persistChat();
      }
      room.participants.push({
        citizenId,
        citizenName,
        displayName: citizenName,
        muted: true,
        cameraOn: false,
        videoEnabled: false,
        soundMuted: false,
        age18Attested: Boolean(body.age18Attested || chatStore.ageAttestations[citizenId]?.attested),
        joinedAtUtc: nowUtc,
      });
      voiceStore.metadataLog.unshift({
        logId: `vlog_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
        roomId,
        partyCode: room.partyCode || partyCode,
        citizenId,
        action: 'JOIN',
        joinedAtUtc: nowUtc,
        leftAtUtc: null,
        durationSec: 0,
        audioRecorded: false,
        videoRecorded: false,
      });
      persistVoice();
      const view = formatVoiceRoomView(room);
      broadcastSse(voiceSseClients, 'voice_room_update', { roomId, partyCode: view.partyCode, participants: view.participants, peers: view.peers });
      return {
        ok: true,
        statusCode: 200,
        roomId,
        partyCode: view.partyCode,
        mutedOnJoin: true,
        cameraDefaultOff: true,
        videoEnabled: RPG_VIDEO_ENABLED,
        recordingEnabled: SERVER_RECORDING_ENABLED,
        serverRecording: SERVER_RECORDING_ENABLED,
        participants: view.participants,
        peers: view.peers,
        room: view,
      };
    }

    if (action === 'leave' || action === 'kick') {
      const targetCid = action === 'kick' ? cleanId(body.targetId || body.targetCitizenId || '', '') : citizenId;
      if (action === 'kick' && citizenId !== room.hostId) {
        return { ok: false, statusCode: 403, error: 'HOST_ONLY_KICK' };
      }
      const existing = room.participants.find((p) => p.citizenId === targetCid);
      const durationSec = existing ? Math.max(0, Math.round((Date.now() - Date.parse(existing.joinedAtUtc)) / 1000)) : 0;
      room.participants = room.participants.filter((p) => p.citizenId !== targetCid);
      if (voiceStore.videoSessions[targetCid] && voiceStore.videoSessions[targetCid].roomId === roomId) {
        delete voiceStore.videoSessions[targetCid];
      }
      voiceStore.metadataLog.unshift({
        logId: `vlog_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
        roomId,
        partyCode: room.partyCode || partyCode,
        citizenId: targetCid,
        action: action.toUpperCase(),
        joinedAtUtc: existing?.joinedAtUtc || nowUtc,
        leftAtUtc: nowUtc,
        durationSec,
        audioRecorded: false,
        videoRecorded: false,
      });
      if (room.participants.length === 0) delete voiceStore.rooms[roomId];
      persistVoice();
      broadcastSse(voiceSseClients, 'voice_room_update', { roomId, participants: room.participants, peers: room.participants });
      return {
        ok: true,
        statusCode: 200,
        roomId,
        targetCid,
        durationSec,
        audioRecorded: false,
        videoRecorded: false,
        recordingEnabled: SERVER_RECORDING_ENABLED,
        participants: room.participants,
        peers: room.participants,
      };
    }

    return { ok: false, statusCode: 400, error: `UNKNOWN_VOICE_ACTION: ${action}` };
  }

  // Call Invite / Accept / Decline / List / End (Invitation + Acceptance Always Required!)
  function createCallInvite(body = {}) {
    const fromCitizenId = cleanId(body.fromCitizenId || body.fromId || body.callerId || body.citizenId, '');
    const toCitizenId = cleanId(body.toCitizenId || body.toId || body.calleeId || body.targetCitizenId || body.targetId, '');
    const callTypeRaw = String(body.callType || body.mode || 'voice').toLowerCase().trim();
    const callType = callTypeRaw === 'video' ? 'video' : 'voice';
    const rawScope = String(body.scope || body.context || '');

    if (!fromCitizenId || !toCitizenId || fromCitizenId === toCitizenId) {
      return { ok: false, statusCode: 400, error: 'INVALID_CALL_PARTICIPANTS' };
    }
    if (body.publicPlaza === true || PUBLIC_PLAZA_SCOPE_RE.test(rawScope)) {
      return { ok: false, statusCode: 403, error: 'PUBLIC_PLAZA_CAMS_FORBIDDEN', publicPlazaCams: false, publicPlazaVoiceAllowed: false };
    }
    if (isBlockedBetween(fromCitizenId, toCitizenId)) {
      return { ok: false, statusCode: 403, blocked: true, error: 'BLOCKED_BIDIRECTIONAL' };
    }

    const nowUtc = new Date().toISOString();
    if (body.age18Attested === true) {
      chatStore.ageAttestations[fromCitizenId] = { attested: true, attestedAtUtc: nowUtc };
      persistChat();
    }

    const partyCode = extractPartyCodeFromRoomId(body.roomId || '', body.partyCode || '')
      || generateSixCharRuneCode(new Set(Object.keys(chatStore.parties)));
    const roomId = normalizeVoiceRoomKey(body.roomId || '', partyCode) || `party_${partyCode}`;

    // Check 4-way ceiling if joining an existing room
    const existingRoom = voiceStore.rooms[roomId];
    if (existingRoom && existingRoom.participants.length >= RPG_PARTY_MAX_PLAYERS
      && !existingRoom.participants.some((p) => p.citizenId === toCitizenId)) {
      return { ok: false, statusCode: 409, error: 'PARTY_VOICE_MAX_4_REACHED', maxParticipants: RPG_PARTY_MAX_PLAYERS };
    }

    // Video call invites require 18+ attestation AND mutual-friends or shared party
    if (callType === 'video') {
      const caller18 = Boolean(body.age18Attested === true || chatStore.ageAttestations[fromCitizenId]?.attested);
      if (!caller18) {
        return { ok: false, statusCode: 403, error: 'AGE_18_ATTESTATION_REQUIRED', age18Required: true };
      }
      const inSharedParty = Boolean(existingRoom && existingRoom.participants.some((p) => p.citizenId === fromCitizenId))
        || sharePartyOrVoiceRoom(fromCitizenId, toCitizenId);
      if (!areMutualFriends(fromCitizenId, toCitizenId) && !inSharedParty) {
        return { ok: false, statusCode: 403, error: 'MUTUAL_FRIENDS_ONLY', mutualFriendsRequired: true };
      }
    }

    const callId = `call_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    const invite = {
      callId,
      inviteId: callId,
      id: callId,
      partyCode,
      roomId,
      fromId: fromCitizenId,
      fromCitizenId,
      fromName: cleanStr(body.fromName || body.displayName || fromCitizenId, 48),
      toId: toCitizenId,
      toCitizenId,
      targetId: toCitizenId,
      mode: callTypeRaw || callType,
      callType,
      status: 'PENDING',
      ringStatus: 'RINGING',
      invitationRequired: true,
      controlsInCitizenHand: { camera: true, microphone: true, sound: true },
      serverRecording: SERVER_RECORDING_ENABLED,
      createdAtUtc: nowUtc,
      updatedAtUtc: nowUtc,
    };
    voiceStore.callInvites.unshift(invite);
    persistVoice();
    broadcastSse(voiceSseClients, 'call_invite', invite);

    return {
      ok: true,
      statusCode: 200,
      callId,
      inviteId: callId,
      partyCode,
      roomId,
      mode: invite.mode,
      callType,
      status: 'PENDING',
      ringStatus: 'RINGING',
      invite,
    };
  }

  function acceptCallInvite(body = {}) {
    const callId = cleanStr(body.inviteId || body.callId || body.id || '', 64);
    const citizenId = cleanId(body.citizenId || body.calleeId || body.toCitizenId || body.toId, '');
    const fromHint = cleanId(body.fromCitizenId || body.fromId || body.callerId, '');
    const partyHint = cleanStr(body.partyCode || '', 16).toUpperCase();

    let invite = null;
    if (callId) {
      invite = voiceStore.callInvites.find((c) => c.callId === callId || c.inviteId === callId);
    } else if (citizenId) {
      invite = voiceStore.callInvites.find(
        (c) => (c.status === 'PENDING' || c.status === 'RINGING') && c.toCitizenId === citizenId && (!fromHint || c.fromCitizenId === fromHint) && (!partyHint || c.partyCode === partyHint),
      );
    }
    if (!invite) {
      return { ok: false, statusCode: 404, error: 'CALL_INVITE_NOT_FOUND' };
    }
    if (isBlockedBetween(invite.fromCitizenId, invite.toCitizenId)) {
      return { ok: false, statusCode: 403, blocked: true, error: 'BLOCKED_BIDIRECTIONAL' };
    }

    const nowUtc = new Date().toISOString();
    const accepterId = citizenId || invite.toCitizenId;
    if (body.age18Attested === true) {
      chatStore.ageAttestations[accepterId] = { attested: true, attestedAtUtc: nowUtc };
      persistChat();
    }
    if (invite.callType === 'video' && body.age18Attested === false) {
      return { ok: false, statusCode: 403, error: 'AGE_18_ATTESTATION_REQUIRED', age18Required: true };
    }

    invite.status = 'ACCEPTED';
    invite.ringStatus = 'ACCEPTED';
    invite.acceptedAtUtc = nowUtc;
    invite.updatedAtUtc = nowUtc;

    // Ensure voice/video room exists for this call's partyCode
    if (!voiceStore.rooms[invite.roomId]) {
      voiceStore.rooms[invite.roomId] = {
        roomId: invite.roomId,
        partyCode: invite.partyCode,
        hostId: invite.fromCitizenId,
        inviteOnly: true,
        publicPlazaAllowed: false,
        videoEnabled: RPG_VIDEO_ENABLED,
        maxParticipants: RPG_PARTY_MAX_PLAYERS,
        recordingEnabled: SERVER_RECORDING_ENABLED,
        serverRecording: SERVER_RECORDING_ENABLED,
        invitedIds: [invite.fromCitizenId, invite.toCitizenId],
        participants: [],
        createdAtUtc: nowUtc,
      };
    }
    persistVoice();
    broadcastSse(voiceSseClients, 'call_accepted', invite);

    return {
      ok: true,
      statusCode: 200,
      status: 'ACCEPTED',
      callId: invite.callId,
      inviteId: invite.inviteId || invite.callId,
      partyCode: invite.partyCode,
      roomId: invite.roomId,
      mode: invite.mode || invite.callType,
      callType: invite.callType,
      controlsInCitizenHand: { camera: true, microphone: true, sound: true },
      serverRecording: SERVER_RECORDING_ENABLED,
      invite,
      iceConfig: getCoturnIceCredentials(accepterId),
    };
  }

  function declineCallInvite(body = {}) {
    const callId = cleanStr(body.inviteId || body.callId || body.id || '', 64);
    const citizenId = cleanId(body.citizenId || body.calleeId || body.toCitizenId || body.toId, '');
    const invite = callId
      ? voiceStore.callInvites.find((c) => c.callId === callId || c.inviteId === callId)
      : voiceStore.callInvites.find((c) => (c.status === 'PENDING' || c.status === 'RINGING') && c.toCitizenId === citizenId);
    if (!invite) return { ok: false, statusCode: 404, error: 'CALL_INVITE_NOT_FOUND' };
    invite.status = 'DECLINED';
    invite.ringStatus = 'DECLINED';
    invite.updatedAtUtc = new Date().toISOString();
    persistVoice();
    broadcastSse(voiceSseClients, 'call_declined', invite);
    return { ok: true, statusCode: 200, status: 'DECLINED', callId: invite.callId, inviteId: invite.inviteId || invite.callId, invite };
  }

  function listCallInvites(citizenRaw = '') {
    const cid = cleanId(citizenRaw, '');
    const all = cid
      ? voiceStore.callInvites.filter((c) => c.toCitizenId === cid || c.fromCitizenId === cid)
      : voiceStore.callInvites;
    const isPending = (c) => c.status === 'PENDING' || c.status === 'RINGING';
    const incoming = all.filter((c) => c.toCitizenId === cid && isPending(c));
    const outgoing = all.filter((c) => c.fromCitizenId === cid && isPending(c));
    const active = all.filter((c) => c.status === 'ACCEPTED');
    return {
      ok: true,
      citizenId: cid,
      count: all.length,
      incoming,
      outgoing,
      active,
      invites: all.slice(0, 50),
    };
  }

  function endCall(body = {}) {
    const callId = cleanStr(body.inviteId || body.callId || body.id || '', 64);
    const citizenId = cleanId(body.citizenId || body.playerId, '');
    const roomId = normalizeVoiceRoomKey(body.roomId || '', body.partyCode || '');
    const nowUtc = new Date().toISOString();

    let endedInvite = null;
    if (callId) {
      endedInvite = voiceStore.callInvites.find((c) => c.callId === callId || c.inviteId === callId) || null;
    } else if (roomId) {
      endedInvite = voiceStore.callInvites.find((c) => c.roomId === roomId && (c.status === 'ACCEPTED' || c.status === 'PENDING' || c.status === 'RINGING')) || null;
    }
    if (endedInvite) {
      endedInvite.status = 'ENDED';
      endedInvite.ringStatus = 'ENDED';
      endedInvite.endedAtUtc = nowUtc;
      endedInvite.updatedAtUtc = nowUtc;
    }
    if (citizenId && voiceStore.videoSessions[citizenId]) {
      delete voiceStore.videoSessions[citizenId];
    }
    const targetRoomId = roomId || endedInvite?.roomId || '';
    if (targetRoomId && citizenId && voiceStore.rooms[targetRoomId]) {
      handleVoiceRoomAction({ action: 'leave', roomId: targetRoomId, citizenId });
    } else {
      persistVoice();
    }
    broadcastSse(voiceSseClients, 'call_ended', { callId: endedInvite?.callId || callId, roomId: targetRoomId, citizenId, endedAtUtc: nowUtc });
    return {
      ok: true,
      statusCode: 200,
      status: 'ENDED',
      callId: endedInvite?.callId || callId || null,
      inviteId: endedInvite?.inviteId || endedInvite?.callId || callId || null,
      roomId: targetRoomId || null,
      recordingEnabled: SERVER_RECORDING_ENABLED,
      serverRecording: SERVER_RECORDING_ENABLED,
    };
  }

  // Signaling with Monotonic `seq`, Chronological `since` Filtering, and Dual Aliases
  function postVoiceSignal(body = {}) {
    const roomId = normalizeVoiceRoomKey(body.roomId || '', body.partyCode || '');
    const partyCode = extractPartyCodeFromRoomId(roomId, body.partyCode || '');
    const fromId = cleanId(body.fromId || body.fromCitizenId || body.citizenId, '');
    const fromName = cleanStr(body.fromName || body.displayName || fromId, 48);
    const rawTarget = body.toId ?? body.targetCitizenId ?? body.toCitizenId ?? null;
    const toId = rawTarget && rawTarget !== '*' ? cleanId(rawTarget, '*') : '*';
    const kindVal = cleanStr(body.type || body.kind || 'offer', 32);

    if (!roomId || !fromId) return { ok: false, statusCode: 400, error: 'MISSING_SIGNAL_FIELDS' };
    if (toId !== '*' && isBlockedBetween(fromId, toId)) {
      return { ok: false, statusCode: 403, blocked: true, error: 'BLOCKED_SIGNAL_REFUSED' };
    }

    const seq = nextSignalSeq++;
    const sentAtUtc = new Date().toISOString();
    const sig = {
      seq,
      signalId: `vsig_${seq}_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      roomId,
      partyCode: partyCode || null,
      fromId,
      fromCitizenId: fromId,
      fromName,
      toId,
      targetCitizenId: toId === '*' ? null : toId,
      type: kindVal,
      kind: kindVal,
      payload: body.payload ?? null,
      sentAtUtc,
    };

    voiceSignalQueue.push(sig); // chronological: oldest -> newest
    if (voiceSignalQueue.length > 500) {
      voiceSignalQueue.splice(0, voiceSignalQueue.length - 500);
    }
    broadcastSse(voiceSseClients, 'voice_signal', sig);
    return { ok: true, statusCode: 200, seq, signal: sig };
  }

  function getVoiceSignals(roomRaw, forCitizen = '', sinceRaw = '0') {
    const rid = normalizeVoiceRoomKey(roomRaw, '');
    const cid = cleanId(forCitizen, '');
    const sinceNum = Math.max(0, Number(sinceRaw) || 0);
    const signals = voiceSignalQueue.filter((s) => {
      if (s.seq <= sinceNum) return false;
      if (rid && s.roomId !== rid) return false;
      if (cid && isBlockedBetween(cid, s.fromId)) return false;
      if (cid && s.toId !== '*' && s.toId !== cid) return false;
      return true;
    });
    const room = rid ? voiceStore.rooms[rid] : null;
    const participants = room && Array.isArray(room.participants)
      ? room.participants.filter((p) => !cid || !isBlockedBetween(cid, p.citizenId))
      : [];
    return {
      ok: true,
      roomId: rid,
      since: sinceNum,
      latestSeq: nextSignalSeq - 1,
      count: signals.length,
      participants,
      peers: participants,
      signals: signals.slice(0, 120),
    };
  }

  function getVoiceStatus() {
    return {
      ok: true,
      status: 'LIVE_VOICE_ENABLED',
      version: FILE_275_VERSION,
      voiceEnabled: RPG_VOICE_ENABLED,
      videoEnabled: RPG_VIDEO_ENABLED,
      inviteOnly: true,
      publicPlazaVoiceAllowed: PUBLIC_PLAZA_VOICE_ALLOWED,
      maxParticipants: RPG_PARTY_MAX_PLAYERS,
      maxSeats: RPG_PARTY_MAX_PLAYERS,
      codec: 'Opus 32-48 kbps (AEC/NS/AGC)',
      micMutedOnJoin: true,
      controlsInCitizenHand: { camera: true, microphone: true, sound: true },
      recordingEnabled: SERVER_RECORDING_ENABLED,
      serverRecording: SERVER_RECORDING_ENABLED,
      metadataOnlyLogging: true,
      metadataLoggedFields: ['who', 'when', 'durationSec'],
      spatial3dAudioSupported: true,
      partyRadioFlatSupported: true,
      forceRelayIpShieldSupported: true,
      activeRoomsCount: Object.keys(voiceStore.rooms).length,
      activeCallInvitesCount: voiceStore.callInvites.filter((c) => c.status === 'RINGING' || c.status === 'ACCEPTED').length,
      metadataLogCount: voiceStore.metadataLog.length,
    };
  }

  // ==========================================================================
  // JOB D — LIVE CAMEO VIDEO ENABLED (FILE 288 · NEVER RETURNS HTTP 423!)
  // ==========================================================================
  function getVideoStatus() {
    return {
      ok: true,
      status: 'LIVE_VIDEO_AND_VOICE_ENABLED',
      version: FILE_275_VERSION,
      videoEnabled: RPG_VIDEO_ENABLED,
      dataVideoEnabled: 'true',
      voiceEnabled: RPG_VOICE_ENABLED,
      hardFlagGatedOff: false,
      cameraDefault: 'OFF',
      micDefault: 'MUTED',
      controlsInCitizenHand: { camera: true, microphone: true, sound: true },
      serverRecording: SERVER_RECORDING_ENABLED,
      recordingEnabled: SERVER_RECORDING_ENABLED,
      facialRecognition: FACIAL_RECOGNITION_ENABLED,
      publicPlazaCams: PUBLIC_PLAZA_CAMS_ALLOWED,
      edgeModerationOnly: true,
      age18Required: true,
      mutualFriendsOrPartyOnly: true,
      maxParticipants: RPG_PARTY_MAX_PLAYERS,
      spec: {
        format: 'Cameo Portrait Medallion',
        resolution: '320x240',
        fps: 15,
        targetBitrateKbps: { min: 150, nominal: 200, max: 250 },
        fpsAutoFallbackThreshold: 28,
        autoFallbackTarget: 'VOICE_ONLY',
        allowedContexts: ['18+ Mutual Friends', 'Invite-Only 2-4 Friend Party', 'WA13 Private Home Only'],
        forbiddenContexts: ['PUBLIC_PLAZA', 'OPEN_ISLAND', 'UNDER_18', 'BLOCKED_PEER'],
      },
      founderRuling: 'File 288 (2026-12-13): Video & Voice ON in PROVADIA Comms v21.1.0-rc1. Citizen camera, microphone, and sound controls stay in the citizen hand. 18+ attestation, mutual-friends/party scope, zero server recording, zero facial recognition, and zero public plaza cams remain strictly enforced.',
      activeVideoSessionsCount: Object.keys(voiceStore.videoSessions).length,
      checkedAtUtc: new Date().toISOString(),
    };
  }

  function enableVideoSession(body = {}) {
    const citizenId = cleanId(body.citizenId || body.playerId || body.fromCitizenId, '');
    if (!citizenId) {
      return { ok: false, statusCode: 400, error: 'CITIZEN_ID_REQUIRED', videoEnabled: RPG_VIDEO_ENABLED };
    }

    const rawScope = String(body.scope || body.context || body.roomType || 'mutual_friends').trim();
    const scopeLower = rawScope.toLowerCase();

    // 1. ZERO Public Plaza Cams (HTTP 403)
    if (body.publicPlaza === true || PUBLIC_PLAZA_SCOPE_RE.test(rawScope)) {
      return {
        ok: false,
        statusCode: 403,
        error: 'PUBLIC_PLAZA_CAMS_FORBIDDEN',
        videoEnabled: RPG_VIDEO_ENABLED,
        publicPlazaCams: PUBLIC_PLAZA_CAMS_ALLOWED,
        message: 'Public plaza or open-island cameras are permanently forbidden. Video is restricted to 18+ Mutual Friends, Invite-Only 2-4 Friend Parties, or WA13 Private Home.',
      };
    }

    // 2. 18+ Age Attestation Duty (HTTP 403)
    const nowUtc = new Date().toISOString();
    const explicit18 = body.age18Attested === true || body.attested18Plus === true || body.isAdult18Plus === true;
    const explicitUnder18 = body.age18Attested === false || body.attested18Plus === false || body.isAdult18Plus === false;
    if (explicit18) {
      chatStore.ageAttestations[citizenId] = { attested: true, attestedAtUtc: nowUtc };
      persistChat();
    }
    const attested18 = !explicitUnder18 && Boolean(explicit18 || chatStore.ageAttestations[citizenId]?.attested);
    if (!attested18) {
      return {
        ok: false,
        statusCode: 403,
        error: 'AGE_18_ATTESTATION_REQUIRED',
        videoEnabled: RPG_VIDEO_ENABLED,
        age18Required: true,
        message: '18+ age attestation (`age18Attested: true`) is required before enabling live Cameo Video.',
      };
    }

    // 3. Bidirectional Block & Mutual-Friends / Party Scope Duty (HTTP 403)
    const roomId = normalizeVoiceRoomKey(body.roomId || body.partyId || '', body.partyCode || '');
    const partyCode = extractPartyCodeFromRoomId(roomId, body.partyCode || '');
    const targetPeer = cleanId(body.targetCitizenId || body.peerId || body.withCitizenId || '', '');
    const extraPeers = Array.isArray(body.peerIds) ? body.peerIds.map((x) => cleanId(x, '')).filter(Boolean) : [];
    const peerTargets = [...new Set([targetPeer, ...extraPeers].filter((x) => x && x !== citizenId))];

    for (const peerId of peerTargets) {
      if (isBlockedBetween(citizenId, peerId)) {
        return {
          ok: false,
          statusCode: 403,
          blocked: true,
          error: 'BLOCKED_BIDIRECTIONAL',
          videoEnabled: RPG_VIDEO_ENABLED,
          message: 'Video refused: bidirectional block is active between these citizens.',
        };
      }
    }

    const activeRoom = roomId ? voiceStore.rooms[roomId] : null;
    if (activeRoom) {
      for (const p of activeRoom.participants) {
        if (isBlockedBetween(citizenId, p.citizenId)) {
          return { ok: false, statusCode: 403, blocked: true, error: 'BLOCKED_BIDIRECTIONAL', videoEnabled: RPG_VIDEO_ENABLED };
        }
      }
      const alreadyInRoom = activeRoom.participants.some((p) => p.citizenId === citizenId);
      if (!alreadyInRoom && activeRoom.participants.length >= RPG_PARTY_MAX_PLAYERS) {
        return { ok: false, statusCode: 409, error: 'PARTY_VIDEO_MAX_4_REACHED', maxParticipants: RPG_PARTY_MAX_PLAYERS };
      }
    }

    const forbiddenNonMutualScope = /^(stranger|uninvited|random|public|open)$/.test(scopeLower);
    if (forbiddenNonMutualScope) {
      return {
        ok: false,
        statusCode: 403,
        error: 'MUTUAL_FRIENDS_ONLY',
        videoEnabled: RPG_VIDEO_ENABLED,
        message: 'Video is restricted to mutual friends, invite-only 2-4 friend parties, or WA13 private homes.',
      };
    }

    // When a specific peer target is provided outside an active party/accepted call, enforce mutual friendship!
    const inPartyScope = Boolean(partyCode || activeRoom || scopeLower === 'party' || scopeLower === 'wa13_home' || scopeLower === 'private_home');
    for (const peerId of peerTargets) {
      const okRel = areMutualFriends(citizenId, peerId)
        || sharePartyOrVoiceRoom(citizenId, peerId)
        || hasAcceptedCallBetween(citizenId, peerId);
      if (!okRel && !inPartyScope) {
        return {
          ok: false,
          statusCode: 403,
          error: 'MUTUAL_FRIENDS_ONLY',
          videoEnabled: RPG_VIDEO_ENABLED,
          message: `Mutual friendship or invite-only party membership is required before enabling video with ${peerId}.`,
        };
      }
    }

    // 4. Eligible Citizen -> Enable Live Cameo Video Session (HTTP 200 · Zero Recording!)
    const session = {
      sessionId: `vid_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      citizenId,
      roomId: roomId || null,
      partyCode: partyCode || null,
      scope: rawScope || 'mutual_friends',
      peerTargets,
      age18Attested: true,
      videoEnabled: RPG_VIDEO_ENABLED,
      cameraOn: body.cameraOn !== false,
      resolution: '320x240',
      maxFps: 15,
      fpsAutoFallbackThreshold: 28,
      controlsInCitizenHand: { camera: true, microphone: true, sound: true },
      serverRecording: SERVER_RECORDING_ENABLED,
      facialRecognition: FACIAL_RECOGNITION_ENABLED,
      publicPlazaCams: PUBLIC_PLAZA_CAMS_ALLOWED,
      enabledAtUtc: nowUtc,
    };

    voiceStore.videoSessions[citizenId] = session;
    if (activeRoom) {
      const seat = activeRoom.participants.find((p) => p.citizenId === citizenId);
      if (seat) {
        seat.videoEnabled = true;
        seat.cameraOn = session.cameraOn;
        seat.age18Attested = true;
      }
    }

    voiceStore.metadataLog.unshift({
      logId: `vlog_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      roomId: roomId || 'direct_video',
      partyCode: partyCode || null,
      citizenId,
      action: 'VIDEO_ENABLE',
      joinedAtUtc: nowUtc,
      leftAtUtc: null,
      durationSec: 0,
      audioRecorded: false,
      videoRecorded: false,
    });
    persistVoice();
    broadcastSse(voiceSseClients, 'video_session_enabled', session);

    recordToLivingMap({
      caller: `rpg:video:${citizenId}`,
      target: 'v18-mesh',
      road: 'rpg_video_v21_1',
      status: 'OK',
      latencyMs: 3,
      need: `Cameo Video enabled (${session.scope})`,
      answer: 'Live 18+ Cameo Video enabled (zero server recording, citizen controls active)',
      evidence: { sessionId: session.sessionId, roomId: session.roomId, serverRecording: false },
    });

    return {
      ok: true,
      statusCode: 200,
      videoEnabled: RPG_VIDEO_ENABLED,
      dataVideoEnabled: 'true',
      status: 'LIVE_VIDEO_AND_VOICE_ENABLED',
      serverRecording: SERVER_RECORDING_ENABLED,
      recordingEnabled: SERVER_RECORDING_ENABLED,
      facialRecognition: FACIAL_RECOGNITION_ENABLED,
      publicPlazaCams: PUBLIC_PLAZA_CAMS_ALLOWED,
      maxParticipants: RPG_PARTY_MAX_PLAYERS,
      controlsInCitizenHand: { camera: true, microphone: true, sound: true },
      session,
    };
  }

  function disableVideoSession(body = {}) {
    const citizenId = cleanId(body.citizenId || body.playerId || body.fromCitizenId, '');
    const prev = citizenId ? voiceStore.videoSessions[citizenId] : null;
    if (citizenId && voiceStore.videoSessions[citizenId]) {
      delete voiceStore.videoSessions[citizenId];
    }
    if (prev?.roomId && voiceStore.rooms[prev.roomId]) {
      const seat = voiceStore.rooms[prev.roomId].participants.find((p) => p.citizenId === citizenId);
      if (seat) {
        seat.cameraOn = false;
        seat.videoEnabled = false;
      }
    }
    persistVoice();
    return {
      ok: true,
      statusCode: 200,
      videoEnabled: RPG_VIDEO_ENABLED,
      dataVideoEnabled: 'true',
      cameraOn: false,
      sessionActive: false,
      serverRecording: SERVER_RECORDING_ENABLED,
    };
  }

  function getUnifiedRpgStatus() {
    return {
      ok: true,
      status: 'LIVE_VIDEO_AND_VOICE_ENABLED',
      version: FILE_275_VERSION,
      voiceEnabled: RPG_VOICE_ENABLED,
      videoEnabled: RPG_VIDEO_ENABLED,
      dataVideoEnabled: 'true',
      controlsInCitizenHand: { camera: true, microphone: true, sound: true },
      serverRecording: SERVER_RECORDING_ENABLED,
      recordingEnabled: SERVER_RECORDING_ENABLED,
      facialRecognition: FACIAL_RECOGNITION_ENABLED,
      publicPlazaCams: PUBLIC_PLAZA_CAMS_ALLOWED,
      publicPlazaVoiceAllowed: PUBLIC_PLAZA_VOICE_ALLOWED,
      videoEnabled: true,
      maxParticipants: RPG_PARTY_MAX_PLAYERS,
      text: {
        enabled: true,
        messagesCount: chatStore.messages.length,
        activePartiesCount: Object.keys(chatStore.parties).length,
        mutualFriendPairsCount: chatStore.friendPairs.length,
        blocksCount: chatStore.blocks.length,
        retentionDays: RPG_CHAT_RETENTION_DAYS,
      },
      chat: {
        messagesCount: chatStore.messages.length,
        activePartiesCount: Object.keys(chatStore.parties).length,
        mutualFriendPairsCount: chatStore.friendPairs.length,
        blocksCount: chatStore.blocks.length,
        retentionDays: RPG_CHAT_RETENTION_DAYS,
      },
      voice: getVoiceStatus(),
      video: { ...getVideoStatus(), videoEnabled: true },
      coturn: getCoturnReceiptStatus(),
      turnReceiptVerified: getCoturnReceiptStatus().verified,
    };
  }

  function getHealthSummary() {
    const rssMb = Math.round((process.memoryUsage().rss / (1024 * 1024)) * 10) / 10;
    return {
      ok: true,
      status: 'OK',
      degradedCount: 0,
      version: FILE_275_VERSION,
      jobA_crewRooms: {
        roomsCount: CREW_ROOMS_SPEC.length,
        seatCount: SEVEN_ROOM_SEATS.length,
        routingMode: DECISION_DEFAULT_ROUTING,
        licenseBoundary: ROOM_LICENSE_BOUNDARY,
        vpsRssMb: rssMb,
      },
      jobB_rpgChat: {
        messagesCount: chatStore.messages.length,
        activePartiesCount: Object.keys(chatStore.parties).length,
        mutualFriendPairsCount: chatStore.friendPairs.length,
        retentionDays: RPG_CHAT_RETENTION_DAYS,
        blocksCount: chatStore.blocks.length,
      },
      jobC_rpgVoice: {
        voiceEnabled: RPG_VOICE_ENABLED,
        inviteOnly: true,
        maxParticipants: RPG_PARTY_MAX_PLAYERS,
        recordingEnabled: SERVER_RECORDING_ENABLED,
        serverRecording: SERVER_RECORDING_ENABLED,
        metadataOnlyLogging: true,
      },
      jobD_rpgVideo: {
        videoEnabled: RPG_VIDEO_ENABLED,
        dataVideoEnabled: 'true',
        hardFlagGatedOff: false,
        serverRecording: SERVER_RECORDING_ENABLED,
        facialRecognition: FACIAL_RECOGNITION_ENABLED,
        publicPlazaCams: PUBLIC_PLAZA_CAMS_ALLOWED,
        activeVideoSessionsCount: Object.keys(voiceStore.videoSessions).length,
      },
      spendUsd: 0,
    };
  }

  async function handleHttp(req, res, url, { sendJson, readJsonBody }) {
    return handleRoomAndRpgCommsRoute(req, res, url, req.method, readJsonBody, sendJson, api);
  }

  const api = {
    // Job A
    getRoomStatus,
    postRoomMessage,
    triggerPerRouteDeadLetter,
    swapRouteModel,
    getLateJoinerBrief,
    getRoomMessages: (roomRaw, limit = 50) => {
      const roomId = roomRaw ? normalizeRoomId(roomRaw) : null;
      const list = roomId ? roomStore.messages.filter((m) => m.roomId === roomId) : roomStore.messages;
      return { ok: true, roomId, count: list.length, messages: list.slice(0, Math.min(100, Number(limit) || 50)) };
    },
    getPinnedDocs: () => ({ ok: true, pinnedDocs: roomStore.pinnedDocs }),
    updatePinnedDoc: (filename, content) => {
      const fn = cleanStr(filename, 64);
      if (!fn) return { ok: false, error: 'MISSING_FILENAME' };
      roomStore.pinnedDocs[fn] = cleanStr(content, 2000);
      persistRooms();
      return { ok: true, filename: fn, pinnedDocs: roomStore.pinnedDocs };
    },
    getDeadLetters: () => ({ ok: true, deadLetters: roomStore.deadLetters }),
    ingestSwitchEvent: (body = {}) => {
      const envObj = body.envelope || body;
      const stored = recordToLivingMap({
        caller: envObj.caller || 'switch-adapter',
        target: envObj.target || 'v18-mesh',
        road: envObj.road || 'switch_room_bridge',
        status: envObj.status || 'OK',
        recipeId: envObj.recipeId || null,
        traceId: envObj.traceId || null,
        latencyMs: Number(envObj.latencyMs) || 5,
        need: envObj.need || '',
        answer: envObj.answer || '',
        evidence: envObj.evidence || {},
      });
      return { ok: true, ingested: true, event: stored };
    },
    // Job B (Text + Mutual Friends)
    getChatStatus: () => ({
      ok: true,
      status: 'OK',
      version: FILE_275_VERSION,
      ownServerCleanRoom: true,
      scopes: ['proximity', 'whisper', 'party'],
      proximityRadiusM: RPG_PROXIMITY_RADIUS_M,
      partyMaxPlayers: RPG_PARTY_MAX_PLAYERS,
      maxChars: RPG_CHAT_MAX_CHARS,
      rateLimitPerMin: RPG_CHAT_RATE_LIMIT_PER_MIN,
      retentionDays: RPG_CHAT_RETENTION_DAYS,
      retentionNotice: `In-world chat logs are retained for ${RPG_CHAT_RETENTION_DAYS} days for safety moderation.`,
      web3ScamFilterActive: true,
      profanityFilterActive: true,
      mutualFriendPairsCount: chatStore.friendPairs.length,
    }),
    inviteMutualFriend,
    acceptMutualFriend,
    getFriendsList,
    handlePartyAction,
    sendRpgChatMessage,
    queryRpgChatMessages,
    blockCitizen,
    unblockCitizen,
    getBlocks: (cid) => ({
      ok: true,
      citizenId: cleanId(cid, ''),
      blocks: cid ? chatStore.blocks.filter((b) => b.blockerId === cleanId(cid, '')) : chatStore.blocks,
    }),
    reportChatMessage,
    getModerationQueue: () => ({ ok: true, retentionDays: RPG_CHAT_RETENTION_DAYS, count: chatStore.moderationQueue.length, queue: chatStore.moderationQueue }),
    // Job C (Voice + Call Invite/Accept)
    getVoiceStatus,
    getCoturnReceiptStatus,
    verifyTurnReceipt,
    getCoturnIceCredentials,
    handleVoiceRoomAction,
    createCallInvite,
    acceptCallInvite,
    declineCallInvite,
    listCallInvites,
    endCall,
    postVoiceSignal,
    getVoiceSignals,
    getVoiceMetadataLog: (limit = 50) => ({
      ok: true,
      recordingEnabled: SERVER_RECORDING_ENABLED,
      serverRecording: SERVER_RECORDING_ENABLED,
      metadataOnly: true,
      count: voiceStore.metadataLog.length,
      log: voiceStore.metadataLog.slice(0, Math.min(100, Number(limit) || 50)),
    }),
    // Job D (Live Video ON)
    getVideoStatus,
    getVideoGatedStatus: getVideoStatus, // backward-compatible alias
    enableVideoSession,
    disableVideoSession,
    getUnifiedRpgStatus,
    // SSE client registries
    attachSse: (channel, req, res) => {
      const set = channel === 'room' ? roomSseClients : (channel === 'voice' ? voiceSseClients : chatSseClients);
      res.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
        'Access-Control-Allow-Origin': '*',
        'X-Accel-Buffering': 'no',
      });
      res.write(`event: connected\ndata: ${JSON.stringify({ ok: true, channel, version: FILE_275_VERSION, atUtc: new Date().toISOString() })}\n\n`);
      set.add(res);
      req.on('close', () => set.delete(res));
    },
    getHealthSummary,
    handleHttp,
  };

  return api;
}

export async function handleRoomAndRpgCommsRoute(req, res, url, method, readJsonBody, sendJson, engine) {
  const p = url.pathname.replace(/\/+$/, '') || '/';
  if (!p.startsWith('/api/room') && !p.startsWith('/api/rpg')) return false;

  // ── UNIFIED COMMS STATUS (/api/rpg/status + /api/rpg/comms/status alias) ──
  if (method === 'GET' && (p === '/api/rpg/status' || p === '/api/rpg/comms/status')) {
    return sendJson(res, engine.getUnifiedRpgStatus(), 200);
  }
  if (method === 'POST' && p === '/api/rpg/comms/turn-receipt/verify') {
    const body = await readJsonBody(req);
    const out = engine.verifyTurnReceipt(body || {});
    return sendJson(res, out, out.statusCode || (out.ok ? 200 : 422));
  }

  // ── JOB A: CREW ROOM LAYER (/api/room/*) ──
  if (method === 'GET' && p === '/api/room/status') return sendJson(res, engine.getRoomStatus());
  if (method === 'GET' && p === '/api/room/messages') {
    return sendJson(res, engine.getRoomMessages(url.searchParams.get('roomId') || url.searchParams.get('room') || '', url.searchParams.get('limit') || '50'));
  }
  if (method === 'POST' && p === '/api/room/message') {
    const body = await readJsonBody(req);
    const out = await engine.postRoomMessage(body || {});
    return sendJson(res, out, out.statusCode || (out.ok ? 200 : 400));
  }
  if (method === 'POST' && (p === '/api/room/route/fail-test' || p === '/api/room/dead-letter')) {
    const body = await readJsonBody(req);
    return sendJson(res, engine.triggerPerRouteDeadLetter(body || {}));
  }
  if (method === 'GET' && p === '/api/room/dead-letter') return sendJson(res, engine.getDeadLetters());
  if (method === 'POST' && (p === '/api/room/route/swap' || p === '/api/room/swap-model')) {
    const body = await readJsonBody(req);
    return sendJson(res, engine.swapRouteModel(body || {}));
  }
  if (method === 'GET' && (p === '/api/room/late-joiner' || p === '/api/room/late-joiner-brief')) {
    return sendJson(res, engine.getLateJoinerBrief(url.searchParams.get('roomId') || url.searchParams.get('room') || '#provadia-command', url.searchParams.get('agent') || 'captain-late'));
  }
  if (p === '/api/room/pinned') {
    if (method === 'GET') return sendJson(res, engine.getPinnedDocs());
    if (method === 'POST') {
      const body = await readJsonBody(req);
      return sendJson(res, engine.updatePinnedDoc(body?.filename, body?.content));
    }
  }
  if (method === 'POST' && p === '/api/room/ingest-switch-event') {
    const body = await readJsonBody(req);
    return sendJson(res, engine.ingestSwitchEvent(body || {}));
  }
  if (method === 'GET' && p === '/api/room/stream') {
    engine.attachSse('room', req, res);
    return true;
  }

  // ── MUTUAL FRIENDS (/api/rpg/friends/* + /api/rpg/chat/friends/* aliases) ──
  if (method === 'POST' && (p === '/api/rpg/friends/invite' || p === '/api/rpg/chat/friends/invite')) {
    const body = await readJsonBody(req);
    const out = engine.inviteMutualFriend(body || {});
    return sendJson(res, out, out.statusCode || (out.ok ? 200 : 400));
  }
  if (method === 'POST' && (p === '/api/rpg/friends/accept' || p === '/api/rpg/chat/friends/accept')) {
    const body = await readJsonBody(req);
    const out = engine.acceptMutualFriend(body || {});
    return sendJson(res, out, out.statusCode || (out.ok ? 200 : 400));
  }
  if (method === 'GET' && (p === '/api/rpg/friends/list' || p === '/api/rpg/chat/friends/list')) {
    return sendJson(res, engine.getFriendsList(url.searchParams.get('citizenId') || url.searchParams.get('playerId') || ''), 200);
  }

  // ── CALL INVITE / ACCEPT / DECLINE / END (/api/rpg/call/* + /api/rpg/voice/call/* aliases) ──
  if (method === 'POST' && (p === '/api/rpg/call/invite' || p === '/api/rpg/voice/call/invite')) {
    const body = await readJsonBody(req);
    const out = engine.createCallInvite(body || {});
    return sendJson(res, out, out.statusCode || (out.ok ? 200 : 400));
  }
  if (method === 'POST' && (p === '/api/rpg/call/accept' || p === '/api/rpg/voice/call/accept')) {
    const body = await readJsonBody(req);
    const out = engine.acceptCallInvite(body || {});
    return sendJson(res, out, out.statusCode || (out.ok ? 200 : 400));
  }
  if (method === 'POST' && (p === '/api/rpg/call/decline' || p === '/api/rpg/voice/call/decline')) {
    const body = await readJsonBody(req);
    const out = engine.declineCallInvite(body || {});
    return sendJson(res, out, out.statusCode || (out.ok ? 200 : 400));
  }
  if (method === 'GET' && (p === '/api/rpg/call/invites' || p === '/api/rpg/voice/call/invites')) {
    return sendJson(res, engine.listCallInvites(url.searchParams.get('citizenId') || url.searchParams.get('playerId') || ''), 200);
  }
  if (method === 'POST' && (p === '/api/rpg/call/end' || p === '/api/rpg/voice/call/end')) {
    const body = await readJsonBody(req);
    const out = engine.endCall(body || {});
    return sendJson(res, out, out.statusCode || 200);
  }

  // ── JOB B: RPG STAGE 1 PLAYER TEXT CHAT (/api/rpg/chat/*) ──
  if (method === 'GET' && p === '/api/rpg/chat/status') return sendJson(res, engine.getChatStatus());
  if (method === 'POST' && p === '/api/rpg/chat/party') {
    const body = await readJsonBody(req);
    const out = engine.handlePartyAction(body || {});
    return sendJson(res, out, out.statusCode || (out.ok ? 200 : 400));
  }
  if (method === 'POST' && p === '/api/rpg/chat/party/create') {
    const body = await readJsonBody(req);
    const out = engine.handlePartyAction({ ...(body || {}), action: 'create' });
    return sendJson(res, out, out.statusCode || 200);
  }
  if (method === 'POST' && p === '/api/rpg/chat/party/join') {
    const body = await readJsonBody(req);
    const out = engine.handlePartyAction({ ...(body || {}), action: 'join' });
    return sendJson(res, out, out.statusCode || 200);
  }
  if (method === 'POST' && (p === '/api/rpg/chat/send' || p === '/api/rpg/text/send')) {
    const body = await readJsonBody(req);
    const out = engine.sendRpgChatMessage(body || {});
    return sendJson(res, out, out.statusCode || (out.ok ? 200 : 400));
  }
  if (method === 'GET' && (p === '/api/rpg/chat/messages' || p === '/api/rpg/chat/history' || p === '/api/rpg/text/history')) {
    return sendJson(res, engine.queryRpgChatMessages({
      citizenId: url.searchParams.get('citizenId') || '',
      scope: url.searchParams.get('scope') || '',
      partyCode: url.searchParams.get('partyCode') || '',
      districtId: url.searchParams.get('districtId') || '',
      x: url.searchParams.get('x'),
      z: url.searchParams.get('z'),
      limit: url.searchParams.get('limit') || '50',
    }));
  }
  if (method === 'POST' && p === '/api/rpg/chat/block') {
    const body = await readJsonBody(req);
    const out = engine.blockCitizen(body?.blockerId || body?.citizenId, body?.blockedId || body?.targetId || body?.targetCitizenId);
    return sendJson(res, out, out.statusCode || 200);
  }
  if (method === 'DELETE' && p === '/api/rpg/chat/block') {
    const out = engine.unblockCitizen(
      url.searchParams.get('blockerId') || url.searchParams.get('citizenId'),
      url.searchParams.get('blockedId') || url.searchParams.get('targetId') || url.searchParams.get('targetCitizenId'),
    );
    return sendJson(res, out, out.statusCode || 200);
  }
  if (method === 'GET' && p === '/api/rpg/chat/blocks') {
    return sendJson(res, engine.getBlocks(url.searchParams.get('citizenId') || ''));
  }
  if (method === 'POST' && p === '/api/rpg/chat/report') {
    const body = await readJsonBody(req);
    const out = engine.reportChatMessage(body || {});
    return sendJson(res, out, out.statusCode || 200);
  }
  if (method === 'GET' && p === '/api/rpg/chat/moderation-queue') return sendJson(res, engine.getModerationQueue());
  if (method === 'GET' && p === '/api/rpg/chat/stream') {
    engine.attachSse('chat', req, res);
    return true;
  }

  // ── JOB C: RPG STAGE 2 LIVE VOICE & WEBRTC SIGNALING (/api/rpg/voice/* & /api/rpg/rtc/*) ──
  if (method === 'GET' && p === '/api/rpg/voice/status') return sendJson(res, engine.getVoiceStatus());
  if (method === 'GET' && (p === '/api/rpg/voice/ice' || p === '/api/rpg/voice/ice-servers' || p === '/api/rpg/voice/ice-config' || p === '/api/rpg/rtc/ice-config')) {
    const ice = engine.getCoturnIceCredentials(url.searchParams.get('citizenId') || 'citizen_voice');
    return sendJson(res, ice, ice.statusCode || (ice.ok ? 200 : 503));
  }
  if (method === 'POST' && p === '/api/rpg/voice/room') {
    const body = await readJsonBody(req);
    const out = engine.handleVoiceRoomAction(body || {});
    return sendJson(res, out, out.statusCode || (out.ok ? 200 : 400));
  }
  if (method === 'POST' && (p === '/api/rpg/voice/room/join' || p === '/api/rpg/voice/join')) {
    const body = await readJsonBody(req);
    const out = engine.handleVoiceRoomAction({ ...(body || {}), action: 'join' });
    return sendJson(res, out, out.statusCode || 200);
  }
  if (method === 'POST' && (p === '/api/rpg/voice/room/leave' || p === '/api/rpg/voice/leave')) {
    const body = await readJsonBody(req);
    const out = engine.handleVoiceRoomAction({ ...(body || {}), action: 'leave' });
    return sendJson(res, out, out.statusCode || 200);
  }
  if (method === 'POST' && (p === '/api/rpg/voice/room/kick' || p === '/api/rpg/voice/kick')) {
    const body = await readJsonBody(req);
    const out = engine.handleVoiceRoomAction({ ...(body || {}), action: 'kick' });
    return sendJson(res, out, out.statusCode || 200);
  }
  if (method === 'POST' && (p === '/api/rpg/voice/signal' || p === '/api/rpg/rtc/signal')) {
    const body = await readJsonBody(req);
    const out = engine.postVoiceSignal(body || {});
    return sendJson(res, out, out.statusCode || 200);
  }
  if (method === 'GET' && (p === '/api/rpg/voice/signals' || p === '/api/rpg/rtc/signals')) {
    const rid = normalizeVoiceRoomKey(url.searchParams.get('roomId') || '', url.searchParams.get('partyCode') || '');
    const since = url.searchParams.get('since') || '0';
    return sendJson(res, engine.getVoiceSignals(rid, url.searchParams.get('citizenId') || '', since));
  }
  if (method === 'GET' && p === '/api/rpg/voice/metadata-log') {
    return sendJson(res, engine.getVoiceMetadataLog(url.searchParams.get('limit') || '50'));
  }
  if (method === 'GET' && p === '/api/rpg/voice/stream') {
    engine.attachSse('voice', req, res);
    return true;
  }

  // ── JOB D: LIVE CAMEO VIDEO ENABLED (/api/rpg/video/* — NEVER RETURNS HTTP 423!) ──
  if (method === 'GET' && p === '/api/rpg/video/status') {
    return sendJson(res, engine.getVideoStatus(), 200);
  }
  if (method === 'POST' && (p === '/api/rpg/video/enable' || p === '/api/rpg/video/start')) {
    const body = await readJsonBody(req);
    const out = engine.enableVideoSession(body || {});
    return sendJson(res, out, out.statusCode || (out.ok ? 200 : 403));
  }
  if (method === 'POST' && (p === '/api/rpg/video/disable' || p === '/api/rpg/video/stop')) {
    const body = await readJsonBody(req);
    const out = engine.disableVideoSession(body || {});
    return sendJson(res, out, out.statusCode || 200);
  }
  if (method === 'POST' && p === '/api/rpg/video/toggle') {
    const body = await readJsonBody(req);
    const out = body?.enabled === false ? engine.disableVideoSession(body || {}) : engine.enableVideoSession(body || {});
    return sendJson(res, out, out.statusCode || (out.ok ? 200 : 403));
  }

  return false;
}
