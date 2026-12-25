/**
 * PROVADIA v18.1 (FILE 237 ADDENDUM — PART C2 LAYER 2):
 * REAL MESSAGE LOG ENGINE FOR THE LIVING MAP ("THE NOODLE RULING")
 *
 * Pure Node.js 22 ESM · Zero external npm dependencies · Zero secrets · Zero fake animations.
 *
 * Single source of truth event store (`stateDir/living_map_events_v18.json`, ring buffer <= 500
 * real events) fed ONLY by real Part C mesh messages — dark & still when idle!
 *
 * Computes live:
 *   (a) 4 concentric rings (`Platforms` · `Runners` · `Specialists` · `Worlds`)
 *   (b) Live queue / backpressure depth per agent (`beginInFlight` / `endInFlight`)
 *   (c) Loop detector (`> 3` back-and-forth calls between two agents on the same `traceId`)
 *   (d) DeepSeek Routing Caution (`> 6` distinct agents on one `traceId`)
 *   (e) Live cost totals (`$0.00` free roads vs prepaid Ollama credit touched)
 *   (f) Replay traces & individual clickable receipts
 *
 * Mounted HTTP routes via `handleHttp(req, res, url, { sendJson, readJsonBody })`:
 *   - GET /api/mesh/map/events
 *   - GET /api/mesh/map/receipt/:eventId
 *   - GET /api/mesh/map/traces
 *   - GET /api/mesh/map/replay/:traceId
 *   - GET /api/mesh/map/topology
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_STATE_DIR = path.resolve(__dirname, '..', 'data_v18');

export const LIVING_MAP_LOG_VERSION = '18.1.0';
export const MAX_RING_BUFFER_EVENTS = 500;
export const LOOP_DETECTOR_THRESHOLD = 3; // > 3 back-and-forth calls between two agents on same traceId
export const DEEPSEEK_CAUTION_DISTINCT_AGENTS = 6; // > 6 distinct agents on one traceId
export const ACTIVE_NOODLE_WINDOW_MS = 120 * 1000; // recent real events window for live canvas glow

export const VALID_EVENT_STATUSES = Object.freeze([
  'OK',
  'FAILED_SNAP',
  'REROUTE_AMBER',
  'DEAD_LETTER',
]);

export const CONCENTRIC_RINGS = Object.freeze([
  Object.freeze({ id: 'Platforms', index: 0, radiusNorm: 0.24, label: 'Ring 1 · Platforms (5 Key Agents + Direct Roads)', color: '#38d9f5' }),
  Object.freeze({ id: 'Runners', index: 1, radiusNorm: 0.48, label: 'Ring 2 · Runners (6 Bodies + Combinations)', color: '#e7b857' }),
  Object.freeze({ id: 'Specialists', index: 2, radiusNorm: 0.72, label: 'Ring 3 · Specialists (Film, Solnik, Telegram, Support, Models)', color: '#a78bfa' }),
  Object.freeze({ id: 'Worlds', index: 3, radiusNorm: 0.94, label: 'Ring 4 · Worlds (W01–W29, Chain 777111, Home Hub, 7 Cards)', color: '#34d399' }),
]);

// Canonical baseline nodes anchored on the 4 concentric rings (dark & still until real events arrive)
export const CANONICAL_TOPOLOGY_NODES = Object.freeze([
  // Ring 1: Platforms
  { id: 'AGENT_PLATFORM_GITHUB', label: 'GitHub Librarian', ring: 'Platforms', kind: 'platform_agent' },
  { id: 'AGENT_PLATFORM_OLLAMA', label: 'Ollama Bench', ring: 'Platforms', kind: 'platform_agent' },
  { id: 'AGENT_PLATFORM_OPENROUTER', label: 'OpenRouter :free', ring: 'Platforms', kind: 'platform_agent' },
  { id: 'AGENT_PLATFORM_HUGGINGFACE', label: 'Hugging Face', ring: 'Platforms', kind: 'platform_agent' },
  { id: 'AGENT_PLATFORM_NVIDIA', label: 'NVIDIA NIM', ring: 'Platforms', kind: 'platform_agent' },
  // Ring 2: Runners
  { id: 'runner-openclaw', label: 'OpenClaw', ring: 'Runners', kind: 'runner' },
  { id: 'runner-hermes', label: 'Hermes', ring: 'Runners', kind: 'runner' },
  { id: 'runner-claude-code', label: 'Claude Code', ring: 'Runners', kind: 'runner' },
  { id: 'runner-opencode', label: 'OpenCode', ring: 'Runners', kind: 'runner' },
  { id: 'runner-codex', label: 'Codex', ring: 'Runners', kind: 'runner' },
  { id: 'runner-pi-agent', label: 'Pi Agent', ring: 'Runners', kind: 'runner' },
  { id: 'combo-hermes-deepseek', label: 'Hermes + DeepSeek', ring: 'Runners', kind: 'combination' },
  { id: 'combo-hermes-kimi', label: 'Hermes + Kimi', ring: 'Runners', kind: 'combination' },
  { id: 'combo-pi-agent-deepseek-v4', label: 'Pi Agent + DeepSeek V4', ring: 'Runners', kind: 'combination' },
  // Ring 3: Specialists
  { id: 'film-agent', label: 'Film Agent', ring: 'Specialists', kind: 'specialist' },
  { id: 'solnik-mcr-0150', label: 'Solnik MCR-0150', ring: 'Specialists', kind: 'specialist' },
  { id: 'clip-formatter', label: 'Clip Formatter', ring: 'Specialists', kind: 'specialist' },
  { id: 'owner-approval-gate', label: 'Owner-Approval Gate', ring: 'Specialists', kind: 'gate' },
  { id: 'entitlement-check', label: 'Entitlement Check', ring: 'Specialists', kind: 'specialist' },
  { id: 'telegram-bot-agent', label: 'Telegram @ProvadiaSupportBot', ring: 'Specialists', kind: 'panel_agent' },
  { id: 'support-seat-agent', label: 'Support Seat (5m)', ring: 'Specialists', kind: 'panel_agent' },
  // Ring 4: Worlds & Destinations
  { id: 'W13_SOCIAL_UNIVERSE', label: 'W13 · 7 Social Cards', ring: 'Worlds', kind: 'world' },
  { id: 'W15_AGENTS_CITY', label: 'W15 · Agents City', ring: 'Worlds', kind: 'world' },
  { id: 'W21_CHAIN_777111', label: 'Chain 777111 Receipt', ring: 'Worlds', kind: 'world' },
  { id: 'HOME_HUB', label: 'MY PROVADIA Home Hub', ring: 'Worlds', kind: 'world' },
  { id: 'FILM_BANK', label: 'Founder Film Bank', ring: 'Worlds', kind: 'world' },
  { id: 'EYE_OF_ETERNITY', label: 'Eye of Eternity #501', ring: 'Worlds', kind: 'world' },
]);

const CANONICAL_NODE_RING_MAP = new Map(CANONICAL_TOPOLOGY_NODES.map((n) => [n.id.toLowerCase(), n.ring]));

const nowIso = () => new Date().toISOString();

function scrubSecrets(text) {
  return String(text || '').replace(
    /(sk-or-v1-[a-zA-Z0-9_-]{10,}|nvapi-[a-zA-Z0-9_-]{10,}|hf_[a-zA-Z0-9_-]{10,}|ghp_[a-zA-Z0-9_-]{10,}|github_pat_[a-zA-Z0-9_-]{10,}|sk-[a-zA-Z0-9_-]{16,})/g,
    '[REDACTED_SECRET]',
  );
}

function sanitizeValue(val, depth = 0) {
  if (val === null || val === undefined) return val;
  if (typeof val === 'string') return scrubSecrets(val).slice(0, 1200);
  if (typeof val === 'number' || typeof val === 'boolean') return val;
  if (depth >= 4) return '[TRUNCATED]';
  if (Array.isArray(val)) return val.slice(0, 32).map((x) => sanitizeValue(x, depth + 1));
  if (typeof val === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(val).slice(0, 40)) {
      if (/(api_?key|token|secret|password|authorization|private_?key|seed)/i.test(k)) {
        out[k] = '[REDACTED]';
      } else {
        out[k] = sanitizeValue(v, depth + 1);
      }
    }
    return out;
  }
  return String(val);
}

export function classifyAgentRing(agentId, explicitRing = null) {
  if (explicitRing && ['Platforms', 'Runners', 'Specialists', 'Worlds'].includes(explicitRing)) {
    return explicitRing;
  }
  const s = String(agentId || '').trim();
  if (!s) return 'Specialists';
  const low = s.toLowerCase();
  if (CANONICAL_NODE_RING_MAP.has(low)) return CANONICAL_NODE_RING_MAP.get(low);
  if (low.startsWith('agent_platform_') || /^(github|ollama|openrouter|huggingface|hf|nvidia|nim|direct_road_)/.test(low)) {
    return 'Platforms';
  }
  if (low.startsWith('runner-') || low.startsWith('combo-') || /(openclaw|hermes|claude-code|opencode|codex|pi-agent)/.test(low)) {
    return 'Runners';
  }
  if (/^(w\d{1,2}\b|world[-_]|city_|chain|home_hub|film_bank|eye_of_eternity|provadia_world|social_card)/.test(low)) {
    return 'Worlds';
  }
  if (low.startsWith('model:')) return 'Specialists';
  return 'Specialists';
}

function normalizeStatus(status) {
  const s = String(status || 'OK').trim().toUpperCase();
  if (VALID_EVENT_STATUSES.includes(s)) return s;
  if (s === 'FAILED' || s === 'ERROR' || s === 'SNAP') return 'FAILED_SNAP';
  if (s === 'REROUTE' || s === 'REROUTED' || s === 'FALLBACK') return 'REROUTE_AMBER';
  if (s === 'DEAD' || s === 'DLQ' || s === 'HOLD') return 'DEAD_LETTER';
  return 'OK';
}

function writeJsonAtomic(filePath, obj) {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  const tmp = `${filePath}.tmp.${process.pid}.${Date.now()}`;
  fs.writeFileSync(tmp, JSON.stringify(obj, null, 2), 'utf-8');
  fs.renameSync(tmp, filePath);
}

// ============================================================================
// MAIN FACTORY: createLivingMapLogV18
// ============================================================================
export function createLivingMapLogV18({ stateDir = DEFAULT_STATE_DIR, maxEvents = MAX_RING_BUFFER_EVENTS } = {}) {
  const resolvedStateDir = stateDir || DEFAULT_STATE_DIR;
  const storePath = path.join(resolvedStateDir, 'living_map_events_v18.json');
  const ringCap = Math.max(50, Math.min(2000, Number(maxEvents) || MAX_RING_BUFFER_EVENTS));

  // Ring buffer of real Part C events (oldest -> newest)
  let events = [];
  // Live in-flight queue/backpressure tracking
  const inFlightTokens = new Map(); // token -> { agentId, startedAtMs, traceId, recipeId }
  const inFlightByAgent = new Map(); // agentId -> count

  function loadFromDisk() {
    try {
      if (fs.existsSync(storePath)) {
        const raw = JSON.parse(fs.readFileSync(storePath, 'utf-8'));
        if (Array.isArray(raw?.events)) {
          events = raw.events.slice(-ringCap);
        }
      }
    } catch {
      events = [];
    }
  }

  function persistToDisk() {
    try {
      writeJsonAtomic(storePath, {
        schemaVersion: LIVING_MAP_LOG_VERSION,
        savedAtUtc: nowIso(),
        maxEvents: ringCap,
        eventCount: events.length,
        events,
      });
    } catch { /* non-fatal if filesystem is read-only */ }
  }

  loadFromDisk();

  // ── In-Flight Queue / Backpressure Tracking ──────────────────────────────
  function beginInFlight(agentId, meta = {}) {
    const cleanAgent = String(agentId || 'unknown').trim() || 'unknown';
    const token = `inflight_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    const startedAtMs = Date.now();
    inFlightTokens.set(token, {
      agentId: cleanAgent,
      startedAtMs,
      traceId: meta.traceId || null,
      recipeId: meta.recipeId || null,
    });
    inFlightByAgent.set(cleanAgent, (inFlightByAgent.get(cleanAgent) || 0) + 1);
    return { token, agentId: cleanAgent, startedAtMs };
  }

  function endInFlight(handleOrToken) {
    const token = typeof handleOrToken === 'string' ? handleOrToken : handleOrToken?.token;
    if (token && inFlightTokens.has(token)) {
      const rec = inFlightTokens.get(token);
      inFlightTokens.delete(token);
      const next = Math.max(0, (inFlightByAgent.get(rec.agentId) || 1) - 1);
      if (next === 0) inFlightByAgent.delete(rec.agentId);
      else inFlightByAgent.set(rec.agentId, next);
      return Math.max(0, Date.now() - rec.startedAtMs);
    }
    // Fallback if caller passed bare agentId
    if (typeof handleOrToken === 'string' && inFlightByAgent.has(handleOrToken)) {
      const next = Math.max(0, (inFlightByAgent.get(handleOrToken) || 1) - 1);
      if (next === 0) inFlightByAgent.delete(handleOrToken);
      else inFlightByAgent.set(handleOrToken, next);
    }
    return 0;
  }

  function getBackpressureSnapshot() {
    const byAgent = {};
    let totalInFlight = 0;
    let maxDepth = 0;
    const backpressureAgents = [];
    for (const [agentId, depth] of inFlightByAgent.entries()) {
      byAgent[agentId] = depth;
      totalInFlight += depth;
      if (depth > maxDepth) maxDepth = depth;
      if (depth >= 3) backpressureAgents.push({ agentId, depth });
    }
    return { totalInFlight, maxDepth, byAgent, backpressureAgents };
  }

  // ── Record Real Event (Single Source of Truth) ───────────────────────────
  function recordEvent(input = {}) {
    const caller = String(input.caller || 'MESH_CALLER').trim().slice(0, 96);
    const target = String(input.target || 'UNKNOWN_TARGET').trim().slice(0, 96);
    const eventId = String(input.eventId || `evt_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`);
    const traceId = String(input.traceId || `trace_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`);
    const costUsd = Number.isFinite(Number(input.costUsd)) ? Math.max(0, Number(input.costUsd)) : 0;
    const ollamaCreditDeltaUsd = Number.isFinite(Number(input.ollamaCreditDeltaUsd))
      ? Math.max(0, Number(input.ollamaCreditDeltaUsd))
      : 0;

    const evt = {
      eventId,
      traceId,
      recipeId: input.recipeId ? String(input.recipeId).trim().slice(0, 96) : null,
      stepIndex: Number.isFinite(Number(input.stepIndex)) ? Number(input.stepIndex) : 0,
      caller,
      callerRing: classifyAgentRing(caller, input.callerRing),
      target,
      targetRing: classifyAgentRing(target, input.targetRing),
      road: input.road ? String(input.road).trim().slice(0, 64) : 'mesh_local',
      status: normalizeStatus(input.status),
      reroutedFrom: input.reroutedFrom ? String(input.reroutedFrom).trim().slice(0, 96) : null,
      latencyMs: Number.isFinite(Number(input.latencyMs)) ? Math.max(0, Math.round(Number(input.latencyMs))) : 0,
      costUsd: Math.round(costUsd * 1000000) / 1000000,
      ollamaCreditDeltaUsd: Math.round(ollamaCreditDeltaUsd * 1000000) / 1000000,
      need: scrubSecrets(input.need || '').slice(0, 400),
      answer: scrubSecrets(input.answer || '').slice(0, 600),
      evidence: sanitizeValue(input.evidence ?? null),
      loggedAtUtc: input.loggedAtUtc || nowIso(),
    };

    events.push(evt);
    if (events.length > ringCap) {
      events = events.slice(-ringCap);
    }
    persistToDisk();
    return evt;
  }

  // ── Trace Analysis: Loop Detector (> 3) & DeepSeek Routing Caution (> 6) ─
  function analyzeTrace(traceEvents) {
    const distinctAgents = new Set();
    const pairCounts = new Map(); // canonical sorted "A<->B" -> count
    let totalLatencyMs = 0;
    let totalCostUsd = 0;
    let totalOllamaCreditDeltaUsd = 0;
    let hasFailedSnap = false;
    let hasRerouteAmber = false;
    let hasDeadLetter = false;

    for (const ev of traceEvents) {
      distinctAgents.add(ev.caller);
      distinctAgents.add(ev.target);
      totalLatencyMs += ev.latencyMs || 0;
      totalCostUsd += ev.costUsd || 0;
      totalOllamaCreditDeltaUsd += ev.ollamaCreditDeltaUsd || 0;
      if (ev.status === 'FAILED_SNAP') hasFailedSnap = true;
      if (ev.status === 'REROUTE_AMBER') hasRerouteAmber = true;
      if (ev.status === 'DEAD_LETTER') hasDeadLetter = true;

      if (ev.caller !== ev.target) {
        const pairKey = [ev.caller, ev.target].sort().join(' <-> ');
        pairCounts.set(pairKey, (pairCounts.get(pairKey) || 0) + 1);
      }
    }

    const loops = [];
    for (const [pair, count] of pairCounts.entries()) {
      if (count > LOOP_DETECTOR_THRESHOLD) {
        loops.push({ pair, count, threshold: LOOP_DETECTOR_THRESHOLD });
      }
    }

    const distinctAgentCount = distinctAgents.size;
    const deepseekRoutingCaution = distinctAgentCount > DEEPSEEK_CAUTION_DISTINCT_AGENTS;

    return {
      distinctAgentCount,
      distinctAgents: Array.from(distinctAgents),
      loopDetected: loops.length > 0,
      loops,
      deepseekRoutingCaution,
      deepseekCautionThreshold: DEEPSEEK_CAUTION_DISTINCT_AGENTS,
      totalLatencyMs,
      totalCostUsd: Math.round(totalCostUsd * 1000000) / 1000000,
      totalOllamaCreditDeltaUsd: Math.round(totalOllamaCreditDeltaUsd * 1000000) / 1000000,
      hasFailedSnap,
      hasRerouteAmber,
      hasDeadLetter,
    };
  }

  function computeCostSummary() {
    let freeRoadCallCount = 0;
    let ollamaCreditCallCount = 0;
    let totalCostUsd = 0;
    let ollamaCreditDeltaTotalUsd = 0;
    const byRoad = {};

    for (const ev of events) {
      const road = ev.road || 'mesh_local';
      if (!byRoad[road]) {
        byRoad[road] = { calls: 0, costUsd: 0, ollamaCreditDeltaUsd: 0, ok: 0, failedSnap: 0, rerouteAmber: 0, deadLetter: 0 };
      }
      byRoad[road].calls += 1;
      byRoad[road].costUsd = Math.round((byRoad[road].costUsd + (ev.costUsd || 0)) * 1000000) / 1000000;
      byRoad[road].ollamaCreditDeltaUsd = Math.round((byRoad[road].ollamaCreditDeltaUsd + (ev.ollamaCreditDeltaUsd || 0)) * 1000000) / 1000000;
      if (ev.status === 'OK') byRoad[road].ok += 1;
      else if (ev.status === 'FAILED_SNAP') byRoad[road].failedSnap += 1;
      else if (ev.status === 'REROUTE_AMBER') byRoad[road].rerouteAmber += 1;
      else if (ev.status === 'DEAD_LETTER') byRoad[road].deadLetter += 1;

      totalCostUsd += ev.costUsd || 0;
      ollamaCreditDeltaTotalUsd += ev.ollamaCreditDeltaUsd || 0;
      if ((ev.ollamaCreditDeltaUsd || 0) > 0) ollamaCreditCallCount += 1;
      else freeRoadCallCount += 1;
    }

    return {
      freeRoadCostUsd: 0,
      freeRoadCallCount,
      ollamaCreditCallCount,
      ollamaCreditDeltaTotalUsd: Math.round(ollamaCreditDeltaTotalUsd * 1000000) / 1000000,
      totalCostUsd: Math.round(totalCostUsd * 1000000) / 1000000,
      byRoad,
    };
  }

  // ── Query Methods ────────────────────────────────────────────────────────
  function getEvents({ limit = 100, since = null, traceId = null, recipeId = null, status = null, agent = null } = {}) {
    let list = events;
    if (since) {
      const sinceMs = new Date(since).getTime();
      if (Number.isFinite(sinceMs)) {
        list = list.filter((e) => new Date(e.loggedAtUtc).getTime() > sinceMs);
      }
    }
    if (traceId) list = list.filter((e) => e.traceId === traceId);
    if (recipeId) list = list.filter((e) => e.recipeId === recipeId);
    if (status) list = list.filter((e) => e.status === normalizeStatus(status));
    if (agent) {
      const aLow = String(agent).toLowerCase();
      list = list.filter((e) => e.caller.toLowerCase() === aLow || e.target.toLowerCase() === aLow);
    }
    const maxN = Math.max(1, Math.min(ringCap, Number(limit) || 100));
    const slice = list.slice(-maxN).reverse(); // newest first for UI feed
    return {
      ok: true,
      version: LIVING_MAP_LOG_VERSION,
      realMessagesOnly: true,
      totalStored: events.length,
      maxRingBuffer: ringCap,
      returnedCount: slice.length,
      events: slice,
    };
  }

  function getReceipt(eventId) {
    const id = String(eventId || '').trim();
    const found = events.find((e) => e.eventId === id);
    if (!found) {
      return { ok: false, error: 'RECEIPT_NOT_FOUND', eventId: id };
    }
    const siblings = events.filter((e) => e.traceId === found.traceId);
    const traceAnalysis = analyzeTrace(siblings);
    return {
      ok: true,
      receipt: found,
      traceSummary: {
        traceId: found.traceId,
        recipeId: found.recipeId,
        stepCount: siblings.length,
        ...traceAnalysis,
      },
    };
  }

  function getTraces({ limit = 40 } = {}) {
    const byTrace = new Map();
    for (const ev of events) {
      if (!byTrace.has(ev.traceId)) byTrace.set(ev.traceId, []);
      byTrace.get(ev.traceId).push(ev);
    }
    const traces = [];
    for (const [traceId, list] of byTrace.entries()) {
      const ordered = [...list].sort((a, b) => (a.stepIndex - b.stepIndex) || a.loggedAtUtc.localeCompare(b.loggedAtUtc));
      const analysis = analyzeTrace(ordered);
      traces.push({
        traceId,
        recipeId: ordered.find((e) => e.recipeId)?.recipeId || null,
        stepCount: ordered.length,
        startedAtUtc: ordered[0]?.loggedAtUtc || null,
        endedAtUtc: ordered[ordered.length - 1]?.loggedAtUtc || null,
        finalStatus: ordered[ordered.length - 1]?.status || 'OK',
        firstCaller: ordered[0]?.caller || null,
        lastTarget: ordered[ordered.length - 1]?.target || null,
        ...analysis,
      });
    }
    traces.sort((a, b) => String(b.endedAtUtc || '').localeCompare(String(a.endedAtUtc || '')));
    const maxN = Math.max(1, Math.min(200, Number(limit) || 40));
    return {
      ok: true,
      version: LIVING_MAP_LOG_VERSION,
      totalTraces: traces.length,
      loopAlertsCount: traces.filter((t) => t.loopDetected).length,
      deepseekCautionCount: traces.filter((t) => t.deepseekRoutingCaution).length,
      traces: traces.slice(0, maxN),
    };
  }

  function getReplay(traceId) {
    const id = String(traceId || '').trim();
    const list = events
      .filter((e) => e.traceId === id)
      .sort((a, b) => (a.stepIndex - b.stepIndex) || a.loggedAtUtc.localeCompare(b.loggedAtUtc));
    if (list.length === 0) {
      return { ok: false, error: 'TRACE_NOT_FOUND', traceId: id };
    }
    const analysis = analyzeTrace(list);
    return {
      ok: true,
      traceId: id,
      recipeId: list.find((e) => e.recipeId)?.recipeId || null,
      stepCount: list.length,
      startedAtUtc: list[0].loggedAtUtc,
      endedAtUtc: list[list.length - 1].loggedAtUtc,
      ...analysis,
      steps: list,
    };
  }

  function getTopology() {
    const now = Date.now();
    const backpressure = getBackpressureSnapshot();
    const tracesReport = getTraces({ limit: 100 });
    const costs = computeCostSummary();

    // Build dynamic node map from canonical nodes + any real caller/target observed in events
    const nodeMap = new Map();
    for (const n of CANONICAL_TOPOLOGY_NODES) {
      nodeMap.set(n.id, {
        ...n,
        inFlightDepth: backpressure.byAgent[n.id] || 0,
        callsOut: 0,
        callsIn: 0,
        failedCount: 0,
        rerouteCount: 0,
        deadLetterCount: 0,
        lastActiveUtc: null,
        activeRecently: false,
      });
    }

    const ensureNode = (id, ring) => {
      if (!nodeMap.has(id)) {
        nodeMap.set(id, {
          id,
          label: id,
          ring: classifyAgentRing(id, ring),
          kind: id.startsWith('model:') ? 'model_agent' : 'dynamic_agent',
          inFlightDepth: backpressure.byAgent[id] || 0,
          callsOut: 0,
          callsIn: 0,
          failedCount: 0,
          rerouteCount: 0,
          deadLetterCount: 0,
          lastActiveUtc: null,
          activeRecently: false,
        });
      }
      return nodeMap.get(id);
    };

    const recentNoodles = [];
    for (const ev of events) {
      const evMs = new Date(ev.loggedAtUtc).getTime();
      const isRecent = Number.isFinite(evMs) && (now - evMs) <= ACTIVE_NOODLE_WINDOW_MS;
      const cNode = ensureNode(ev.caller, ev.callerRing);
      const tNode = ensureNode(ev.target, ev.targetRing);
      cNode.callsOut += 1;
      tNode.callsIn += 1;
      if (ev.status === 'FAILED_SNAP') tNode.failedCount += 1;
      if (ev.status === 'REROUTE_AMBER') tNode.rerouteCount += 1;
      if (ev.status === 'DEAD_LETTER') tNode.deadLetterCount += 1;
      cNode.lastActiveUtc = ev.loggedAtUtc;
      tNode.lastActiveUtc = ev.loggedAtUtc;
      if (isRecent) {
        cNode.activeRecently = true;
        tNode.activeRecently = true;
        recentNoodles.push({
          eventId: ev.eventId,
          traceId: ev.traceId,
          recipeId: ev.recipeId,
          stepIndex: ev.stepIndex,
          caller: ev.caller,
          callerRing: ev.callerRing,
          target: ev.target,
          targetRing: ev.targetRing,
          road: ev.road,
          status: ev.status,
          reroutedFrom: ev.reroutedFrom,
          latencyMs: ev.latencyMs,
          costUsd: ev.costUsd,
          ollamaCreditDeltaUsd: ev.ollamaCreditDeltaUsd,
          loggedAtUtc: ev.loggedAtUtc,
        });
      }
    }

    const nodes = Array.from(nodeMap.values());
    const ringCounts = { Platforms: 0, Runners: 0, Specialists: 0, Worlds: 0 };
    for (const n of nodes) {
      ringCounts[n.ring] = (ringCounts[n.ring] || 0) + 1;
    }

    const idle = recentNoodles.length === 0 && backpressure.totalInFlight === 0;
    const loopAlerts = tracesReport.traces.filter((t) => t.loopDetected);
    const deepseekCautionTraces = tracesReport.traces.filter((t) => t.deepseekRoutingCaution);

    return {
      ok: true,
      version: LIVING_MAP_LOG_VERSION,
      generatedAtUtc: nowIso(),
      realMessagesOnly: true,
      darkAndStillWhenIdle: true,
      idle,
      rings: CONCENTRIC_RINGS,
      ringCounts,
      nodeCount: nodes.length,
      nodes,
      activeNoodlesWindowSec: ACTIVE_NOODLE_WINDOW_MS / 1000,
      activeNoodlesCount: recentNoodles.length,
      activeNoodles: recentNoodles.slice(-80),
      backpressure,
      guards: {
        loopDetectorThreshold: LOOP_DETECTOR_THRESHOLD,
        activeLoopsCount: loopAlerts.length,
        loopAlerts: loopAlerts.slice(0, 15),
        deepseekCautionThreshold: DEEPSEEK_CAUTION_DISTINCT_AGENTS,
        deepseekCautionCount: deepseekCautionTraces.length,
        deepseekCautionTraces: deepseekCautionTraces.slice(0, 15),
      },
      costs,
      totalStoredEvents: events.length,
      totalTraces: tracesReport.totalTraces,
    };
  }

  function getHealthSummary() {
    const tracesReport = getTraces({ limit: 100 });
    const costs = computeCostSummary();
    const backpressure = getBackpressureSnapshot();
    const deadLetterCount = events.filter((e) => e.status === 'DEAD_LETTER').length;
    return {
      status: 'OK',
      version: LIVING_MAP_LOG_VERSION,
      realMessagesOnly: true,
      eventCount: events.length,
      maxRingBuffer: ringCap,
      traceCount: tracesReport.totalTraces,
      inFlightTotal: backpressure.totalInFlight,
      activeLoopsCount: tracesReport.loopAlertsCount,
      deepseekCautionCount: tracesReport.deepseekCautionCount,
      deadLetterCount,
      freeRoadCostUsd: costs.freeRoadCostUsd,
      ollamaCreditDeltaTotalUsd: costs.ollamaCreditDeltaTotalUsd,
    };
  }

  // ── Drop-in HTTP Handler for @infra-server ───────────────────────────────
  async function handleHttp(req, res, url, { sendJson }) {
    const method = req.method || 'GET';
    const p = url.pathname.replace(/\/+$/, '') || '/';

    if (method === 'GET' && p === '/api/mesh/map/events') {
      sendJson(res, getEvents({
        limit: Number(url.searchParams.get('limit')) || 100,
        since: url.searchParams.get('since') || null,
        traceId: url.searchParams.get('traceId') || null,
        recipeId: url.searchParams.get('recipeId') || null,
        status: url.searchParams.get('status') || null,
        agent: url.searchParams.get('agent') || null,
      }));
      return true;
    }

    if (method === 'GET' && p.startsWith('/api/mesh/map/receipt/')) {
      const eventId = decodeURIComponent(p.slice('/api/mesh/map/receipt/'.length));
      const out = getReceipt(eventId);
      sendJson(res, out, out.ok ? 200 : 404);
      return true;
    }

    if (method === 'GET' && p === '/api/mesh/map/traces') {
      sendJson(res, getTraces({ limit: Number(url.searchParams.get('limit')) || 40 }));
      return true;
    }

    if (method === 'GET' && p.startsWith('/api/mesh/map/replay/')) {
      const traceId = decodeURIComponent(p.slice('/api/mesh/map/replay/'.length));
      const out = getReplay(traceId);
      sendJson(res, out, out.ok ? 200 : 404);
      return true;
    }

    if (method === 'GET' && p === '/api/mesh/map/topology') {
      sendJson(res, getTopology());
      return true;
    }

    return false;
  }

  return {
    version: LIVING_MAP_LOG_VERSION,
    storePath,
    classifyAgentRing,
    recordEvent,
    beginInFlight,
    endInFlight,
    getBackpressureSnapshot,
    getEvents,
    getReceipt,
    getTraces,
    getReplay,
    getTopology,
    getHealthSummary,
    handleHttp,
  };
}
