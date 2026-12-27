/**
 * PROVADIA v80 — LOCAL SOVEREIGN LLM ROUTER + EXTERNAL-ROAD HARD GUARD (2026-12-25)
 *
 * Founder decision (2026-12-25): ALL agent conversations of the legacy API (:4535) are served by LOCAL models only.
 *   - Primary fast path : clerk router 127.0.0.1:4680 (llama-server, provadia-v72-nano, OpenAI-compatible)
 *   - Heavier answers   : Model #1 127.0.0.1:4681 (architect) / Model #2 127.0.0.1:4682 (coder)
 *   - Busy / slow       : honest LOCAL_SLOT_BUSY / LOCAL_TIMEOUT status -> caller uses its deterministic File 218 text.
 *
 * The 4 former external roads (hosted Ollama, OpenRouter, NVIDIA NIM, Hugging Face router) are switched OFF by the hard
 * constant below. Importing this module also installs a process-wide fetch guard that refuses any request to those
 * hosts, so no legacy code path (old files are kept, never deleted) can reach them.
 *
 * Zero secrets: this module never reads or logs any key; it only talks to 127.0.0.1.
 */

import fs from 'node:fs';

export const EXTERNAL_LLM_ROADS_DISABLED = true; // Founder decision 2026-12-25 — hard OFF. Do not flip without Founder GO.
export const EXTERNAL_LLM_ROADS_STATUS = 'DISABLED_BY_FOUNDER';
export const EXTERNAL_LLM_ROAD_IDS = Object.freeze(['ollama', 'openrouter', 'nvidia', 'huggingface']);

// Hosts of the former external LLM roads (hosted Ollama, OpenRouter, NVIDIA NIM/NVCF, Hugging Face router/inference/hub).
const EXTERNAL_LLM_HOST_RE = /(^|\.)(ollama\.com|openrouter\.ai|integrate\.api\.nvidia\.com|api\.nvcf\.nvidia\.com|build\.nvidia\.com|huggingface\.co|hf\.co)$/i;

export const LOCAL_LLM_ENDPOINTS = Object.freeze({
  CLERK_4680: { base: 'http://127.0.0.1:4680', label: 'provadia-v72-nano (clerk router)' },
  M1_4681: { base: 'http://127.0.0.1:4681', label: 'Model #1 Qwen3-30B-A3B (architect)' },
  M2_4682: { base: 'http://127.0.0.1:4682', label: 'Model #2 Qwen3.6-35B-A3B (coder)' },
});

const MAX_CONCURRENT_LOCAL_CALLS = 2;
// CPU-only host: after a LOCAL_TIMEOUT, back off so legacy background loops cannot pile onto a busy clerk.
const TIMEOUT_COOLDOWN_MS = 30000;
const cooldownUntilByEndpoint = { CLERK_4680: 0, M1_4681: 0, M2_4682: 0 };
const BUILDER_ROLE_RE = /\b(architect|builder|engineer|coder|code|forge|forger|factory|foundry|hologram|robotics?|artisan|synthesi[sz]er)\b/i;

const guardState = {
  installedAtUtc: null,
  blockedExternalFetches: 0,
  blockedByRoad: { ollama: 0, openrouter: 0, nvidia: 0, huggingface: 0 },
  lastBlockedAtUtc: null,
  localCallsTotal: 0,
  localCallsOk: 0,
  localSlotBusy: 0,
  localTimeouts: 0,
  localErrors: 0,
  localCooldownFastFails: 0,
  inFlight: 0,
  byEndpoint: { CLERK_4680: 0, M1_4681: 0, M2_4682: 0 },
  lastLocalOkAtUtc: null,
  lastLocalStatus: null,
};

function hostOf(url) {
  try {
    const s = typeof url === 'string' ? url : (url && typeof url === 'object' && 'url' in url ? url.url : String(url));
    return new URL(s).hostname.toLowerCase();
  } catch {
    return '';
  }
}

function roadOfHost(host) {
  if (/ollama\.com$/.test(host)) return 'ollama';
  if (/openrouter\.ai$/.test(host)) return 'openrouter';
  if (/nvidia\.com$/.test(host)) return 'nvidia';
  return 'huggingface';
}

export function isExternalLlmUrl(url) {
  const h = hostOf(url);
  return Boolean(h) && EXTERNAL_LLM_HOST_RE.test(h);
}

let lastBlockLogMs = 0;
export function installExternalLlmFetchGuard() {
  if (globalThis.__provadiaExternalLlmGuardV80) return;
  const origFetch = globalThis.fetch;
  if (typeof origFetch !== 'function') return;
  globalThis.fetch = async function provadiaGuardedFetchV80(input, init) {
    if (EXTERNAL_LLM_ROADS_DISABLED && isExternalLlmUrl(input)) {
      const road = roadOfHost(hostOf(input));
      guardState.blockedExternalFetches += 1;
      guardState.blockedByRoad[road] = (guardState.blockedByRoad[road] || 0) + 1;
      guardState.lastBlockedAtUtc = new Date().toISOString();
      if (Date.now() - lastBlockLogMs > 600000) { // rate-limited, no host/URL/key in log line
        lastBlockLogMs = Date.now();
        console.warn(`[V80_EXTERNAL_LLM_GUARD] refused in-process attempt road=${road.toUpperCase()} status=${EXTERNAL_LLM_ROADS_STATUS} totalRefused=${guardState.blockedExternalFetches}`);
      }
      throw new Error(`EXTERNAL_LLM_ROAD_${EXTERNAL_LLM_ROADS_STATUS}`);
    }
    return origFetch(input, init);
  };
  globalThis.__provadiaExternalLlmGuardV80 = true;
  guardState.installedAtUtc = new Date().toISOString();
}

// Side effect on import: the guard is live as soon as any module imports this file.
installExternalLlmFetchGuard();

export function pickLocalEndpoint({ heavy = false, road = '', role = '', name = '', tier = '' } = {}) {
  const r = String(road || '').toLowerCase();
  if (r === 'm1' || r === 'm1_4681' || r === 'model1') return 'M1_4681';
  if (r === 'm2' || r === 'm2_4682' || r === 'model2') return 'M2_4682';
  if (!heavy) return 'CLERK_4680';
  if (tier === 'KEEPER' || tier === 'CAPTAIN') return 'M1_4681';
  return BUILDER_ROLE_RE.test(`${role} ${name}`) ? 'M2_4682' : 'M1_4681';
}

async function slotsBusy(base) {
  try {
    const r = await fetch(`${base}/slots`, { signal: AbortSignal.timeout(300) });
    if (!r.ok) return false;
    const slots = await r.json();
    return Array.isArray(slots) && slots.length > 0 && slots.every((s) => s.is_processing);
  } catch {
    return false; // slot probe is advisory
  }
}

function cleanText(raw) {
  let s = String(raw || '').replace(/<think>[\s\S]*?<\/think>/gi, '').replace(/<\/?think>/gi, '').trim();
  if (/^(?:let me think\b|the user wants me to\b|okay,?\s*let'?s think\b)/i.test(s)) return '';
  return s;
}

/**
 * Call a LOCAL model. Never throws. Returns { ok, text, road:'local', roadMode, status, model, endpoint, latencyMs, usage, error }.
 * status ∈ LOCAL_OK | LOCAL_SLOT_BUSY | LOCAL_TIMEOUT | LOCAL_ERROR | BLACKOUT_TEST_MODE
 */
function isLiveBrowserViewerActiveWithin45s() {
  try {
    const raw = fs.readFileSync('/opt/provadia/runtime_state/live_sse_viewer_state.json', 'utf8');
    const st = JSON.parse(raw);
    if (Number(st?.activeSseClients || 0) > 0) return true;
    if (st?.isViewerActiveNow && Number(st?.expireAfterMs || 0) > Date.now()) return true;
    return false;
  } catch {
    return false;
  }
}

export async function callLocalLlmV80({
  prompt = '',
  system = 'You are a PROVADIA agent. Be concise and factual. Never invent numbers.',
  messages = null,
  maxTokens = 160,
  timeoutMs = 12000,
  heavy = false,
  road = '',
  role = '',
  name = '',
  tier = '',
  requestedRoad = null,
  forceBlackout = false,
  interactiveUser = false,
} = {}) {
  const t0 = Date.now();
  const endpointId = pickLocalEndpoint({ heavy, road, role, name, tier });
  const ep = LOCAL_LLM_ENDPOINTS[endpointId];
  const base = {
    road: 'local',
    model: ep.label,
    endpoint: endpointId,
    requestedRoad: requestedRoad || null,
    externalRoadsStatus: EXTERNAL_LLM_ROADS_STATUS,
    spendUsd: 0,
  };
  guardState.localCallsTotal += 1;
  const finish = (out) => {
    guardState.lastLocalStatus = out.status;
    return { ...base, ...out, latencyMs: Date.now() - t0 };
  };
  if (forceBlackout) return finish({ ok: false, status: 'BLACKOUT_TEST_MODE', roadMode: 'BLACKOUT_TEST_MODE', error: 'FORCED_BLACKOUT_TEST' });

  // Hostinger Fair-Use Idle Sleep (<3% VPS CPU): pause background non-interactive LLM ticks when 0 SSE viewers >45s
  if (!interactiveUser && !isLiveBrowserViewerActiveWithin45s()) {
    guardState.localSlotBusy += 1;
    return finish({ ok: false, status: 'LOCAL_SLOT_BUSY', roadMode: `LOCAL_${endpointId}_IDLE_SLEEP_ZERO_VIEWERS`, error: 'IDLE_SLEEP_ZERO_VIEWERS' });
  }

  if (Date.now() < cooldownUntilByEndpoint[endpointId]) {
    guardState.localCooldownFastFails += 1;
    return finish({ ok: false, status: 'LOCAL_SLOT_BUSY', roadMode: `LOCAL_${endpointId}_COOLDOWN_AFTER_TIMEOUT`, error: 'LOCAL_SLOT_BUSY_COOLDOWN', retryAfterMs: cooldownUntilByEndpoint[endpointId] - Date.now() });
  }
  if (guardState.inFlight >= MAX_CONCURRENT_LOCAL_CALLS || await slotsBusy(ep.base)) {
    guardState.localSlotBusy += 1;
    return finish({ ok: false, status: 'LOCAL_SLOT_BUSY', roadMode: `LOCAL_${endpointId}_SLOT_BUSY`, error: 'LOCAL_SLOT_BUSY' });
  }

  const budget = Math.max(250, Number(timeoutMs) || 12000) - (Date.now() - t0);
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), Math.max(100, budget));
  guardState.inFlight += 1;
  guardState.byEndpoint[endpointId] += 1;
  try {
    let msgs = Array.isArray(messages) && messages.length
      ? messages
      : [{ role: 'system', content: String(system || '') }, { role: 'user', content: String(prompt || '') }];
    let maxTok = Math.max(16, Math.min(512, Number(maxTokens) || 160));
    if (endpointId === 'CLERK_4680') {
      // Clerk runs -np 8 over -c 8192 => 1,024-token context per slot. Keep prompt + completion inside it.
      maxTok = Math.min(maxTok, 256);
      const charBudget = (1024 - maxTok - 64) * 3;
      const sysIdx = msgs.findIndex((m) => m.role === 'system');
      const lastUser = msgs.length - 1;
      const userText = String(msgs[lastUser]?.content || '').slice(0, Math.floor(charBudget * 0.45));
      const sysText = sysIdx >= 0 ? String(msgs[sysIdx].content || '').slice(0, charBudget - userText.length) : '';
      msgs = [
        ...(sysIdx >= 0 ? [{ role: 'system', content: sysText }] : []),
        { role: msgs[lastUser]?.role || 'user', content: userText },
      ];
    }
    const r = await fetch(`${ep.base}/v1/chat/completions`, {
      method: 'POST',
      signal: ac.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: msgs,
        stream: false,
        max_tokens: maxTok,
        temperature: 0.3,
        chat_template_kwargs: { enable_thinking: false },
      }),
    });
    if (!r.ok) {
      guardState.localErrors += 1;
      return finish({ ok: false, status: 'LOCAL_ERROR', roadMode: `LOCAL_${endpointId}_HTTP_${r.status}`, error: `LOCAL_HTTP_${r.status}` });
    }
    const j = await r.json();
    const text = cleanText(j?.choices?.[0]?.message?.content || '');
    if (!text) {
      guardState.localErrors += 1;
      return finish({ ok: false, status: 'LOCAL_ERROR', roadMode: `LOCAL_${endpointId}_EMPTY`, error: 'LOCAL_EMPTY_COMPLETION' });
    }
    guardState.localCallsOk += 1;
    guardState.lastLocalOkAtUtc = new Date().toISOString();
    const u = j?.usage || {};
    return finish({
      ok: true,
      status: 'LOCAL_OK',
      roadMode: `LOCAL_${endpointId}`,
      text,
      usage: { prompt_tokens: u.prompt_tokens ?? null, completion_tokens: u.completion_tokens ?? null, total_tokens: u.total_tokens ?? null },
    });
  } catch (err) {
    if (ac.signal.aborted) {
      guardState.localTimeouts += 1;
      cooldownUntilByEndpoint[endpointId] = Date.now() + TIMEOUT_COOLDOWN_MS;
      return finish({ ok: false, status: 'LOCAL_TIMEOUT', roadMode: `LOCAL_${endpointId}_TIMEOUT_${Math.round(budget)}MS`, error: 'LOCAL_TIMEOUT' });
    }
    guardState.localErrors += 1;
    return finish({ ok: false, status: 'LOCAL_ERROR', roadMode: `LOCAL_${endpointId}_ERROR`, error: String(err?.message || err).slice(0, 120) });
  } finally {
    clearTimeout(timer);
    guardState.inFlight -= 1;
  }
}

export function getLocalLlmGuardStatus() {
  return {
    externalLlmRoadsDisabled: EXTERNAL_LLM_ROADS_DISABLED,
    externalRoadsStatus: EXTERNAL_LLM_ROADS_STATUS,
    externalRoads: Object.fromEntries(EXTERNAL_LLM_ROAD_IDS.map((r) => [r, EXTERNAL_LLM_ROADS_STATUS])),
    fetchGuardInstalled: Boolean(globalThis.__provadiaExternalLlmGuardV80),
    fetchGuardInstalledAtUtc: guardState.installedAtUtc,
    refusedExternalFetches: guardState.blockedExternalFetches,
    refusedByRoad: { ...guardState.blockedByRoad },
    lastRefusedAtUtc: guardState.lastBlockedAtUtc,
    localEndpoints: Object.fromEntries(Object.entries(LOCAL_LLM_ENDPOINTS).map(([k, v]) => [k, { base: v.base, label: v.label }])),
    primaryLocalEndpoint: 'CLERK_4680',
    maxConcurrentLocalCalls: MAX_CONCURRENT_LOCAL_CALLS,
    localCallsTotal: guardState.localCallsTotal,
    localCallsOk: guardState.localCallsOk,
    localSlotBusy: guardState.localSlotBusy,
    localTimeouts: guardState.localTimeouts,
    localErrors: guardState.localErrors,
    localCooldownFastFails: guardState.localCooldownFastFails,
    timeoutCooldownMs: TIMEOUT_COOLDOWN_MS,
    cooldownUntilUtc: Object.fromEntries(Object.entries(cooldownUntilByEndpoint).map(([k, v]) => [k, v > Date.now() ? new Date(v).toISOString() : null])),
    localInFlight: guardState.inFlight,
    localCallsByEndpoint: { ...guardState.byEndpoint },
    lastLocalOkAtUtc: guardState.lastLocalOkAtUtc,
    lastLocalStatus: guardState.lastLocalStatus,
  };
}
