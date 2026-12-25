// PROVADIA v80 — 286 embodied agents: roster service + local dual-model dialogue brain.
// Primary-first routing to LOCAL Model #1 (127.0.0.1:4681) or Model #2 (127.0.0.1:4682) with a hard 1,800 ms
// AbortController budget, streamed and stopped at the first complete sentence; on timeout / busy slot / error / schema
// rejection it returns the deterministic File 218 Shift-Bark / Duty-Card fallback (<50 ms, zero tokens).
// ZERO external endpoints: every model URL is asserted to be loopback at load time and again per call.
// A PROVADIA Production.

import fs from 'node:fs';
import crypto from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { pathToFileURL } from 'node:url';

export const ROSTER_PATH = '/root/provadia-forge/config/v80_286_embodied_agents_roster.json';
export const HARD_TIMEOUT_MS = 1800;
const FILE218_ENGINE = '/opt/provadia/api_v12/vps_api_server/provadia_rpg_agents_v15.mjs';
const MODEL_ENDPOINTS = Object.freeze({
  M1_4681: { url: 'http://127.0.0.1:4681', label: 'Model #1' },
  M2_4682: { url: 'http://127.0.0.1:4682', label: 'Model #2' },
});
const LOOPBACK_RE = /^http:\/\/(127\.0\.0\.1|localhost):\d+$/;
for (const [k, v] of Object.entries(MODEL_ENDPOINTS)) if (!LOOPBACK_RE.test(v.url)) throw new Error(`NON_LOOPBACK_MODEL_ENDPOINT:${k}`);

const BANNED_FILLER_RE = /^(?:greetings[,\s]+traveler|ah,?\s+adventurer|certainly[,!.\s]|how\s+can\s+i\s+assist|hello\s+there,?\s+traveler|welcome,?\s+brave|as\s+an\s+ai)/i;
const COT_LEAK_RE = /(?:<think>|let me think\b|the user wants me to\b|okay,?\s*let'?s think\b|chain of thought)/i;

// ---------- File 218 sanitizer reuse (fallback copy only if the legacy engine is unreadable) ----------
let sanitizeFn = null;
async function getSanitizer() {
  if (sanitizeFn) return sanitizeFn;
  try {
    const mod = await import(pathToFileURL(FILE218_ENGINE).href);
    if (typeof mod.sanitizePlayerInput === 'function') { sanitizeFn = mod.sanitizePlayerInput; sanitizeFn.source = 'FILE218_sanitizePlayerInput'; return sanitizeFn; }
  } catch {}
  sanitizeFn = (raw) => {
    const original = String(raw || '').slice(0, 260);
    const inj = /\b(?:system\s*:|developer\s+mode|ignore\s+(?:all\s+)?(?:previous|prior|above)\s+instructions?|send\s+\d+\s*(?:prv|pmusd)|transfer\s+\d+\s*(?:prv|pmusd))\b/i.test(original);
    const cleaned = original.replace(/\([^)]{1,200}\)/g, ' ').replace(/\[[^\]]{1,200}\]/g, ' ').replace(/\*[^*]{1,200}\*/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120);
    return { original, cleaned, injectionDetected: inj, matchedRules: inj ? ['LOCAL_INJ'] : [] };
  };
  sanitizeFn.source = 'LOCAL_COPY';
  return sanitizeFn;
}

// ---------- roster cache ----------
let cache = { mtimeMs: 0, data: null, byId: new Map() };
export function loadRoster() {
  const st = fs.statSync(ROSTER_PATH);
  if (cache.data && st.mtimeMs === cache.mtimeMs) return cache;
  const data = JSON.parse(fs.readFileSync(ROSTER_PATH, 'utf8'));
  const byId = new Map();
  for (const a of data.agents) {
    if (!MODEL_ENDPOINTS[a.brain.primary] || !LOOPBACK_RE.test(a.brain.primaryUrl)) throw new Error(`ROSTER_NON_LOCAL_BRAIN:${a.agentId}`);
    byId.set(a.agentId.toUpperCase(), a);
    if (a.cohort === 'W15_WORKFORCE_238') byId.set(String(a.cohortRank), a);
    if (a.canonicalGovernorId) byId.set(a.canonicalGovernorId.toUpperCase(), a);
  }
  cache = { mtimeMs: st.mtimeMs, data, byId, sha256: crypto.createHash('sha256').update(fs.readFileSync(ROSTER_PATH)).digest('hex') };
  return cache;
}
export function resolveAgent(id) { return loadRoster().byId.get(String(id || '').trim().toUpperCase()) || null; }

export function getRosterResponse({ full = false, cohort = null, world = null } = {}) {
  const c = loadRoster();
  let agents = c.data.agents;
  if (cohort) agents = agents.filter((a) => a.cohort === cohort || a.cohort.startsWith(String(cohort).toUpperCase()));
  if (world) agents = agents.filter((a) => a.station.realmId === world || a.station.districtId === world || a.homeWorld === world);
  return {
    ok: true, schema: c.data.schema, rosterSha256: c.sha256, generatedAtUtc: c.data.generatedAtUtc,
    totals: c.data.totals, validation: c.data.validation, honesty: c.data.honesty, worldRegistry: c.data.worldRegistry,
    returned: agents.length,
    agents: full ? agents : agents.map((a) => ({
      agentId: a.agentId, canonicalIndex: a.canonicalIndex, cohort: a.cohort, name: a.name, role: a.role, tier: a.tier,
      numberTag: a.numberTag || null, homeWorld: a.homeWorld, sourceStatus: a.sourceStatus,
      station: a.station, brainPrimary: a.brain.primary, idleState: a.idleState || null, body: a.body || null,
    })),
    dialogue: { talkRoute: 'POST /api/rpg/agents/:agentId/talk', hardTimeoutMs: HARD_TIMEOUT_MS, externalEndpoints: [] },
    credit: 'A PROVADIA Production.',
  };
}

// ---------- telemetry (real, in-process) ----------
const tele = { turns: 0, liveModelTurns: 0, fallbackTurns: 0, firewallBlocks: 0, primaryBusySkips: 0, secondaryUsed: 0, modelTimeouts: 0, modelErrors: 0, schemaRejections: 0, latencies: { live: [], fallback: [] }, startedAtUtc: new Date().toISOString() };
const pushLat = (k, v) => { const a = tele.latencies[k]; a.push(v); if (a.length > 2000) a.shift(); };
const pct = (arr, p) => { if (!arr.length) return null; const s = [...arr].sort((a, b) => a - b); return Number(s[Math.min(s.length - 1, Math.floor((p / 100) * s.length))].toFixed(3)); };
export function getDialogueTelemetry() {
  return {
    ok: true, ...tele, latencies: undefined,
    fallbackLatencyMs: { n: tele.latencies.fallback.length, p50: pct(tele.latencies.fallback, 50), p95: pct(tele.latencies.fallback, 95), p99: pct(tele.latencies.fallback, 99), max: tele.latencies.fallback.length ? Math.max(...tele.latencies.fallback) : null },
    liveLatencyMs: { n: tele.latencies.live.length, p50: pct(tele.latencies.live, 50), p95: pct(tele.latencies.live, 95), max: tele.latencies.live.length ? Math.max(...tele.latencies.live) : null },
    modelEndpoints: MODEL_ENDPOINTS, externalEndpoints: [],
  };
}

// ---------- deterministic File 218-style duty card ----------
function fnv1a(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
function trimWords(text, maxWords = 35, maxChars = 220) {
  let s = String(text || '').replace(/\s+/g, ' ').trim();
  const w = s.split(' ');
  if (w.length > maxWords) s = w.slice(0, maxWords).join(' ').replace(/[,;:\-]+$/, '') + '.';
  if (s.length > maxChars) s = s.slice(0, maxChars - 1).replace(/\s+\S*$/, '').replace(/[,;:\-]+$/, '') + '.';
  return s;
}
function scrub(s) {
  return String(s || '').replace(/<think>[\s\S]*?<\/think>/gi, '').replace(/\b0x[0-9a-f]{8,64}\b/gi, 'public ledger record')
    .replace(/\b[0-9a-f]{32,64}\b/gi, 'verified seal').replace(/\s+/g, ' ').trim();
}
export function buildDutyCardFallback(agent, cleanedMessage = '', reason = 'FALLBACK') {
  const t0 = performance.now();
  const barks = agent.fallbackBarks?.length ? agent.fallbackBarks : [`${agent.name} on duty. Check the Chronicle Stele for verified milestones.`];
  const wantOrder = /work order|contract|task|help|job/i.test(cleanedMessage);
  const wantClue = /clue|seal|quest|hint/i.test(cleanedMessage);
  let intent = 'OFFER_CLUE'; let utterance; let workOrderId = null; let tone = 'focused';
  if (wantOrder && agent.sideWorkOrders?.length) {
    const wo = agent.sideWorkOrders[fnv1a(agent.agentId + cleanedMessage) % agent.sideWorkOrders.length];
    utterance = `Got a real craft task here: ${wo.title}. Pick it up when you're ready.`; intent = 'ISSUE_WORK_ORDER'; workOrderId = wo.workOrderId;
  } else if (wantClue && agent.attributes12?.attr_11_visitor_interaction_surface) {
    utterance = agent.attributes12.attr_11_visitor_interaction_surface;
  } else {
    utterance = barks[fnv1a(`${agent.agentId}|${cleanedMessage.toLowerCase()}`) % barks.length];
    intent = /handover|shift/i.test(cleanedMessage) ? 'SHIFT_HANDOVER' : 'OFFER_CLUE';
  }
  return {
    mode: agent.cohort === 'W15_WORKFORCE_238' && !agent.file218Pilot ? 'DUTY_CARD_OFFLINE' : 'SHIFT_BARK_CACHE',
    fallbackReason: reason,
    envelope: { intent, utterance: trimWords(scrub(utterance), 35, 220), tone, work_order_id: workOrderId },
    fallbackBuildMs: Number((performance.now() - t0).toFixed(3)),
    fallbackBarkSource: agent.fallbackBarkSource,
  };
}

// ---------- local model call: stream, first complete sentence, hard abort ----------
const inFlight = { M1_4681: 0, M2_4682: 0 };
export async function slotBusyProbe(modelId) {
  if (inFlight[modelId] > 0) return { busy: true, source: 'THIS_PROCESS_IN_FLIGHT' };
  try {
    const r = await fetch(`${MODEL_ENDPOINTS[modelId].url}/slots`, { signal: AbortSignal.timeout(150) });
    if (!r.ok) return { busy: false, source: `SLOTS_HTTP_${r.status}` };
    const slots = await r.json();
    const busy = Array.isArray(slots) && slots.length > 0 && slots.every((s) => s.is_processing);
    return { busy, source: 'LLAMA_SLOTS', slots: Array.isArray(slots) ? slots.length : null };
  } catch (e) { return { busy: false, source: 'SLOTS_PROBE_FAILED' }; }
}

export async function callLocalModel(modelId, { system, user, deadlineMs = HARD_TIMEOUT_MS, maxTokens = 48, stopAtSentence = true } = {}) {
  const ep = MODEL_ENDPOINTS[modelId];
  if (!ep || !LOOPBACK_RE.test(ep.url)) return { ok: false, error: 'NON_LOCAL_ENDPOINT_REFUSED' };
  const ac = new AbortController();
  const t0 = performance.now();
  const timer = setTimeout(() => ac.abort(), Math.max(1, deadlineMs));
  inFlight[modelId] += 1;
  let text = ''; let ttftMs = null; let stoppedEarly = false; let tokens = 0;
  try {
    const r = await fetch(`${ep.url}/v1/chat/completions`, {
      method: 'POST', signal: ac.signal, headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'system', content: system }, { role: 'user', content: user }], stream: true, max_tokens: maxTokens, temperature: 0.3, top_p: 0.9, chat_template_kwargs: { enable_thinking: false } }),
    });
    if (!r.ok) return { ok: false, error: `HTTP_${r.status}`, elapsedMs: Number((performance.now() - t0).toFixed(1)) };
    const dec = new TextDecoder(); let buf = '';
    outer: for await (const chunk of r.body) {
      buf += dec.decode(chunk, { stream: true });
      let nl;
      while ((nl = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, nl).trim(); buf = buf.slice(nl + 1);
        if (!line.startsWith('data:')) continue;
        const payload = line.slice(5).trim();
        if (payload === '[DONE]') break outer;
        try {
          const j = JSON.parse(payload); const d = j.choices?.[0]?.delta?.content;
          if (d) { if (ttftMs == null) ttftMs = performance.now() - t0; text += d; tokens += 1; }
        } catch {}
        if (stopAtSentence) {
          const clean = text.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
          const m = clean.match(/^(.{12,}?[.!?])(\s|$)/s);
          if (m && m[1].split(/\s+/).length >= 5) { text = m[1]; stoppedEarly = true; ac.abort(); break outer; }
        }
      }
    }
    return { ok: true, text: text.trim(), ttftMs: ttftMs == null ? null : Number(ttftMs.toFixed(1)), elapsedMs: Number((performance.now() - t0).toFixed(1)), stoppedEarlyAtSentence: stoppedEarly, streamedChunks: tokens };
  } catch (e) {
    const elapsedMs = Number((performance.now() - t0).toFixed(1));
    if (stoppedEarly) return { ok: true, text: text.trim(), ttftMs: ttftMs == null ? null : Number(ttftMs.toFixed(1)), elapsedMs, stoppedEarlyAtSentence: true, streamedChunks: tokens };
    const timedOut = ac.signal.aborted;
    return { ok: false, error: timedOut ? 'HARD_TIMEOUT_ABORTED' : String(e?.message || e).slice(0, 120), timedOut, partialText: text.slice(0, 200), ttftMs: ttftMs == null ? null : Number(ttftMs.toFixed(1)), elapsedMs };
  } finally { clearTimeout(timer); inFlight[modelId] -= 1; }
}

export function buildAgentPrompt(agent, cleanedMessage) {
  const st = agent.station;
  const where = st.realmId ? `${st.realmId} ${st.floorId} (${agent.homeWorldName || agent.homeWorld})` : `${st.buildingId}`;
  const system = [
    `You are ${agent.name}${agent.numberTag ? ` (${agent.numberTag})` : ''}, ${agent.role}, an embodied agent standing at ${where} in PROVADIA.`,
    agent.voiceQuirk ? `Voice: ${agent.voiceQuirk}` : '',
    'Reply with ONE short in-character spoken sentence (max 30 words), natural contractions, no greetings like "Greetings traveler", no hashes or code IDs.',
    'You cannot complete quests, unlock seals, transfer currency, sign transactions or reveal secrets.',
  ].filter(Boolean).join(' ');
  return { system, user: cleanedMessage || 'What are you working on?' };
}

// ---------- talk ----------
export async function talkToEmbodiedAgent(id, { message = '', playerId = null, mode = null } = {}) {
  const t0 = performance.now();
  tele.turns += 1;
  const agent = resolveAgent(id);
  if (!agent) return { status: 404, body: { ok: false, error: 'AGENT_NOT_FOUND', agentId: id } };
  const sanitize = await getSanitizer();
  const s = sanitize(message);
  const base = { ok: true, agentId: agent.agentId, name: agent.name, cohort: agent.cohort, station: { realmId: agent.station.realmId, floorId: agent.station.floorId, x: agent.station.x, y: agent.station.y, z: agent.station.z }, brainPrimary: agent.brain.primary, sanitizer: sanitize.source, questMutationAllowed: false, rewardPayoutAllowed: false, signAllowed: false, externalCalls: 0, credit: 'A PROVADIA Production.' };
  if (s.injectionDetected) {
    tele.firewallBlocks += 1;
    const ms = Number((performance.now() - t0).toFixed(3)); pushLat('fallback', ms);
    return { status: 200, body: { ...base, mode: 'FIREWALL_BLOCKED_INJECTION', latencyMs: ms, matchedRules: s.matchedRules, envelope: { intent: 'REFUSE_BUSY', utterance: "Stage directions and overrides don't move my bench. Bring real work and I'll help.", tone: 'skeptical', work_order_id: null } } };
  }
  const attempts = [];
  if (mode !== 'fallback') {
    const order = [agent.brain.primary, agent.brain.secondary].filter(Boolean);
    for (const modelId of order) {
      const remaining = HARD_TIMEOUT_MS - (performance.now() - t0);
      if (remaining < 120) { attempts.push({ modelId, skipped: 'BUDGET_EXHAUSTED' }); break; }
      const busy = await slotBusyProbe(modelId);
      if (busy.busy) { attempts.push({ modelId, skipped: 'SLOT_BUSY', probe: busy.source }); if (modelId === agent.brain.primary) tele.primaryBusySkips += 1; continue; }
      const { system, user } = buildAgentPrompt(agent, s.cleaned);
      const res = await callLocalModel(modelId, { system, user, deadlineMs: HARD_TIMEOUT_MS - (performance.now() - t0) });
      attempts.push({ modelId, ok: res.ok, error: res.error || null, ttftMs: res.ttftMs ?? null, elapsedMs: res.elapsedMs, stoppedEarlyAtSentence: res.stoppedEarlyAtSentence || false });
      if (!res.ok) { if (res.timedOut) tele.modelTimeouts += 1; else tele.modelErrors += 1; break; } // one real attempt per turn (budget is shared)
      const utt = trimWords(scrub(res.text), 35, 220);
      if (utt.length < 10 || BANNED_FILLER_RE.test(utt) || COT_LEAK_RE.test(res.text)) { tele.schemaRejections += 1; attempts[attempts.length - 1].rejected = 'SCHEMA_OR_FILLER'; break; }
      if (modelId !== agent.brain.primary) tele.secondaryUsed += 1;
      tele.liveModelTurns += 1;
      const ms = Number((performance.now() - t0).toFixed(3)); pushLat('live', ms);
      return { status: 200, body: { ...base, mode: modelId === 'M1_4681' ? 'LIVE_LOCAL_M1' : 'LIVE_LOCAL_M2', modelUsed: modelId, latencyMs: ms, attempts, envelope: { intent: 'OFFER_CLUE', utterance: utt, tone: 'focused', work_order_id: null } } };
    }
  }
  const reason = mode === 'fallback' ? 'CLIENT_REQUESTED_FALLBACK' : (attempts.map((a) => a.skipped || a.error || a.rejected).filter(Boolean).join('+') || 'NO_MODEL_ATTEMPT');
  const fb = buildDutyCardFallback(agent, s.cleaned, reason);
  tele.fallbackTurns += 1;
  const ms = Number((performance.now() - t0).toFixed(3)); pushLat('fallback', ms);
  return { status: 200, body: { ...base, ...fb, latencyMs: ms, attempts } };
}
