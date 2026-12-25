/**
 * PROVADIA — FILES 205 & 207: 4-ROAD FREE-FIRST & OLLAMA HOSTED MODEL PLANT (v13.0)
 *
 * Pure Node.js 22 ESM · Zero external npm dependencies · Zero secrets in code or logs.
 *
 * Authorized Roads ONLY (zero paid API spend):
 *   1. Ollama Hosted / Local (`OLLAMA_API_KEY` — purchased Ollama credit · https://ollama.com/api/tags & /api/chat)
 *   2. OpenRouter (`OPENROUTER_API_KEY` — STRICT `:free` / $0-pricing hard guard!)
 *   3. NVIDIA Build (`NVIDIA_API_KEY` — free NIM catalog & tools · skips HTTP 410 retired models)
 *   4. Hugging Face (`HF_TOKEN` — house Inference Router https://router.huggingface.co/v1/chat/completions)
 *
 * v80 (2026-12-25) FOUNDER DECISION: all 4 external roads above are DISABLED_BY_FOUNDER via the hard constant
 * `EXTERNAL_LLM_ROADS_DISABLED = true` (provadia_local_sovereign_llm_v80.mjs). Every callModel / callFastSyncModel is now
 * served by LOCAL models only (clerk :4680 primary, Model #1 :4681 / Model #2 :4682 for heavy), with honest
 * LOCAL_SLOT_BUSY / LOCAL_TIMEOUT status. The external-road code below is kept (never deleted) but unreachable.
 */

import {
  EXTERNAL_LLM_ROADS_DISABLED,
  EXTERNAL_LLM_ROADS_STATUS,
  callLocalLlmV80,
  getLocalLlmGuardStatus,
  isExternalLlmUrl,
  LOCAL_LLM_ENDPOINTS,
} from './provadia_local_sovereign_llm_v80.mjs';

export { EXTERNAL_LLM_ROADS_DISABLED };

const CATALOG_TTL_MS = 15 * 60 * 1000;
const REASONING_RE = /(deepseek-r1|qwq|reasoning|thinking|nemotron.*ultra|\bo1\b|\bo3\b|r1-distill)/i;

const NVIDIA_RETIRED_DEFAULT = [
  'nvidia/nemotron-4-340b-instruct',
  'meta/llama3-70b-instruct',
  'google/gemma-2-27b-it',
  'mistralai/mixtral-8x22b-instruct-v0.1',
];

const SEED_CATALOGS = Object.freeze({
  ollama: [
    'qwen3:latest', 'qwen2.5:72b', 'qwen2.5-coder:32b', 'llama3.3:70b', 'llama3.2:latest',
    'deepseek-r1:70b', 'deepseek-r1:32b', 'gemma3:27b', 'mistral-small3.1:24b', 'phi4:14b',
  ],
  openrouter: [
    'meta-llama/llama-3.3-70b-instruct:free',
    'qwen/qwen-2.5-72b-instruct:free',
    'google/gemma-3-27b-it:free',
    'mistralai/mistral-small-3.1-24b-instruct:free',
    'deepseek/deepseek-r1-0528:free',
  ],
  nvidia: [
    'meta/llama-3.3-70b-instruct',
    'qwen/qwen2.5-72b-instruct',
    'qwen/qwen2.5-coder-32b-instruct',
    'nvidia/llama-3.1-nemotron-ultra-253b-v1',
    'deepseek-ai/deepseek-r1',
    'mistralai/mistral-large-2-instruct',
  ],
  huggingface: [
    'Qwen/Qwen2.5-72B-Instruct',
    'meta-llama/Llama-3.3-70B-Instruct',
    'deepseek-ai/DeepSeek-R1-Distill-Qwen-32B',
    'Qwen/Qwen2.5-Coder-32B-Instruct',
    'mistralai/Mistral-Small-24B-Instruct-2501',
    'google/gemma-2-27b-it',
  ],
});

const ROAD_TOOLS = Object.freeze({
  ollama: ['chat', 'code', 'reasoning', 'vision', 'embeddings', 'tool_calling'],
  openrouter: ['chat', 'code', 'reasoning', 'free_tier_routing'],
  nvidia: ['chat', 'code', 'vision', 'reasoning', 'embeddings', 'nim_inference'],
  huggingface: ['chat', 'code', 'reasoning', 'open_weights_router'],
});

const ROAD_MODE_LABEL = Object.freeze({
  ollama: 'OLLAMA_HOSTED',
  openrouter: 'OPENROUTER_FREE',
  nvidia: 'NVIDIA_FREE',
  huggingface: 'HUGGINGFACE_ROUTER',
});

function utcDay() {
  return new Date().toISOString().slice(0, 10);
}

async function fetchJsonTimeout(url, options = {}, timeoutMs = 9000) {
  if (EXTERNAL_LLM_ROADS_DISABLED && isExternalLlmUrl(url)) {
    return { ok: false, status: 0, json: null, text: '', blocked: EXTERNAL_LLM_ROADS_STATUS };
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: ctrl.signal });
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch { /* non-json */ }
    return { ok: res.ok, status: res.status, json, text };
  } finally {
    clearTimeout(timer);
  }
}

export function createProvadiaModelPlant({ env = process.env } = {}) {
  const retiredNvidia = new Set(NVIDIA_RETIRED_DEFAULT);
  const openRouterFreeSet = new Set(SEED_CATALOGS.openrouter);
  const openRouterDailyLimit = Number(env.OPENROUTER_DAILY_FREE_LIMIT) || 50;
  let openRouterDay = utcDay();
  let openRouterUsedToday = 0;

  const catalogs = {
    ollama: { models: [...SEED_CATALOGS.ollama], source: 'SEED_PENDING_REFRESH', lastRefreshUtc: null, error: null },
    openrouter: { models: [...SEED_CATALOGS.openrouter], source: 'SEED_PENDING_REFRESH', lastRefreshUtc: null, error: null },
    nvidia: { models: [...SEED_CATALOGS.nvidia], source: 'SEED_PENDING_REFRESH', lastRefreshUtc: null, error: null },
    huggingface: { models: [...SEED_CATALOGS.huggingface], source: 'SEED_PENDING_REFRESH', lastRefreshUtc: null, error: null },
  };

  const liveHealth = {
    ollama: { lastProbeOk: null, lastProbeAtUtc: null, lastModel: null, lastLatencyMs: null, callsOk: 0, callsFailed: 0, recentLatenciesMs: [], totalTokens: 0 },
    openrouter: { lastProbeOk: null, lastProbeAtUtc: null, lastModel: null, lastLatencyMs: null, callsOk: 0, callsFailed: 0, recentLatenciesMs: [], totalTokens: 0 },
    nvidia: { lastProbeOk: null, lastProbeAtUtc: null, lastModel: null, lastLatencyMs: null, callsOk: 0, callsFailed: 0, recentLatenciesMs: [], totalTokens: 0 },
    huggingface: { lastProbeOk: null, lastProbeAtUtc: null, lastModel: null, lastLatencyMs: null, callsOk: 0, callsFailed: 0, recentLatenciesMs: [], totalTokens: 0 },
    local: { lastProbeOk: null, lastProbeAtUtc: null, lastModel: null, lastLatencyMs: null, callsOk: 0, callsFailed: 0, recentLatenciesMs: [], totalTokens: 0 },
  };
  if (EXTERNAL_LLM_ROADS_DISABLED) {
    for (const r of ['ollama', 'openrouter', 'nvidia', 'huggingface']) {
      catalogs[r] = { models: [], source: EXTERNAL_LLM_ROADS_STATUS, lastRefreshUtc: null, error: null };
    }
  }
  catalogs.local = { models: Object.values(LOCAL_LLM_ENDPOINTS).map((e) => e.label), source: 'LOCAL_SOVEREIGN_127_0_0_1', lastRefreshUtc: null, error: null };

  // v80: route any callModel through the local sovereign models (clerk :4680 primary).
  async function callLocalViaPlant({ road = null, prompt = '', system, maxTokens = 160, timeoutMs = 12000, forceBlackout = false } = {}) {
    const r = String(road || '').toLowerCase();
    const heavy = r === 'm1' || r === 'm2' || r === 'heavy';
    const out = await callLocalLlmV80({
      prompt,
      system,
      maxTokens,
      timeoutMs,
      heavy,
      road: r,
      requestedRoad: road || null,
      forceBlackout: isBlackoutForced(forceBlackout),
    });
    const h = liveHealth.local;
    h.lastProbeAtUtc = new Date().toISOString();
    h.lastModel = out.model;
    h.lastLatencyMs = out.latencyMs;
    if (out.ok) {
      h.callsOk += 1;
      h.lastProbeOk = true;
      pushRolling(h.recentLatenciesMs, out.latencyMs);
      if (typeof out.usage?.total_tokens === 'number') h.totalTokens += out.usage.total_tokens;
    } else {
      h.callsFailed += 1;
    }
    return out;
  }

  // Phase 0 (File 218/219): Active-Player Load Governor + Sync Lane Telemetry
  let lastPlayerActivityMs = 0;
  const syncTelemetry = {
    openrouterSyncCalls: 0,
    syncCallsTotal: 0,
    syncCallsOk: 0,
    syncCallsFailed: 0,
    syncTimeouts: 0,
    blackoutFastFails: 0,
    recentSyncLatenciesMs: [],
    totalPromptTokens: 0,
    totalCompletionTokens: 0,
  };

  function pushRolling(arr, val, cap = 50) {
    if (typeof val !== 'number' || !Number.isFinite(val)) return;
    arr.push(val);
    if (arr.length > cap) arr.shift();
  }

  function calcPercentile(arr, p) {
    if (!arr || !arr.length) return null;
    const sorted = [...arr].sort((a, b) => a - b);
    const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
    return sorted[idx];
  }

  function markPlayerActivity() {
    lastPlayerActivityMs = Date.now();
  }

  function isPlayerActive(windowMs = 60000) {
    return lastPlayerActivityMs > 0 && (Date.now() - lastPlayerActivityMs) < windowMs;
  }

  function isBlackoutForced(explicitFlag = false) {
    return Boolean(explicitFlag || String(env.PROVADIA_FORCE_BLACKOUT_TEST || '').trim() === '1');
  }

  let lastCatalogRefreshMs = 0;
  let refreshInFlight = null;

  function readKey(roadId) {
    if (EXTERNAL_LLM_ROADS_DISABLED) return ''; // v80: external road keys are never read (DISABLED_BY_FOUNDER)
    if (roadId === 'ollama') return (env.OLLAMA_API_KEY || '').trim();
    if (roadId === 'openrouter') return (env.OPENROUTER_API_KEY || '').trim();
    if (roadId === 'nvidia') return (env.NVIDIA_API_KEY || env.NVIDIA_BUILD_API_KEY || env.NGC_API_KEY || '').trim();
    if (roadId === 'huggingface') return (env.HF_TOKEN || env.HUGGINGFACE_API_KEY || env.HUGGINGFACEHUB_API_TOKEN || '').trim();
    return '';
  }

  function isRoadConfigured(roadId) {
    if (roadId === 'local') return true;
    if (EXTERNAL_LLM_ROADS_DISABLED) return false;
    return readKey(roadId).length > 4;
  }

  function getConfiguredRoads() {
    if (EXTERNAL_LLM_ROADS_DISABLED) return ['local'];
    return ['ollama', 'openrouter', 'nvidia', 'huggingface'].filter((r) => isRoadConfigured(r));
  }

  function normalizeRoad(r) {
    const k = String(r || '').trim().toLowerCase().replace(/[\s-]+/g, '_');
    if (k === 'ollama' || k === 'ollama_hosted' || k === 'ollama_local') return 'ollama';
    if (k === 'openrouter' || k === 'open_router' || k === 'or') return 'openrouter';
    if (k === 'nvidia' || k === 'nvidia_build' || k === 'nim' || k === 'ngc') return 'nvidia';
    if (k === 'huggingface' || k === 'hugging_face' || k === 'hf') return 'huggingface';
    if (k === 'local' || k === 'clerk' || k === 'm1' || k === 'm2' || k === 'heavy' || k === 'sovereign') return 'local';
    return null;
  }

  async function refreshOllamaCatalog() {
    const key = readKey('ollama');
    const found = new Set();
    let source = null;
    let lastErr = null;

    // 1) Hosted ollama.com catalog (100+ hosted Ollama models)
    try {
      const headers = { Accept: 'application/json' };
      if (key) headers.Authorization = `Bearer ${key}`;
      const r = await fetchJsonTimeout('https://ollama.com/api/tags', { headers }, 8000);
      if (r.ok && Array.isArray(r.json?.models) && r.json.models.length > 0) {
        for (const m of r.json.models) {
          const id = m?.model || m?.name;
          if (id) found.add(String(id));
        }
        source = 'LIVE_OLLAMA_COM_API_TAGS';
      } else {
        lastErr = `HTTP_${r.status}`;
      }
    } catch (err) {
      lastErr = String(err.message || err).slice(0, 80);
    }

    // 2) Optional local Ollama daemon if present
    const localBase = (env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434').replace(/\/+$/, '');
    try {
      const rl = await fetchJsonTimeout(`${localBase}/api/tags`, {}, 1500);
      if (rl.ok && Array.isArray(rl.json?.models)) {
        for (const m of rl.json.models) {
          const id = m?.model || m?.name;
          if (id) found.add(String(id));
        }
        source = source ? `${source}+LOCAL_OLLAMA` : 'LOCAL_OLLAMA';
      }
    } catch { /* local ollama optional */ }

    if (found.size > 0) {
      catalogs.ollama = { models: Array.from(found), source, lastRefreshUtc: new Date().toISOString(), error: null };
    } else {
      catalogs.ollama = {
        models: [...SEED_CATALOGS.ollama],
        source: 'SEED_FALLBACK_UPSTREAM_UNAVAILABLE',
        lastRefreshUtc: new Date().toISOString(),
        error: lastErr,
      };
    }
  }

  async function refreshOpenRouterCatalog() {
    try {
      const headers = { Accept: 'application/json' };
      const key = readKey('openrouter');
      if (key) headers.Authorization = `Bearer ${key}`;
      const r = await fetchJsonTimeout('https://openrouter.ai/api/v1/models', { headers }, 9000);
      if (r.ok && Array.isArray(r.json?.data)) {
        const freeModels = [];
        for (const m of r.json.data) {
          const id = String(m?.id || '');
          if (!id) continue;
          const pPrompt = Number(m?.pricing?.prompt);
          const pComp = Number(m?.pricing?.completion);
          const isZeroPrice = Number.isFinite(pPrompt) && Number.isFinite(pComp) && pPrompt === 0 && pComp === 0;
          if (id.endsWith(':free') || isZeroPrice) {
            freeModels.push(id);
            openRouterFreeSet.add(id);
          }
        }
        if (freeModels.length > 0) {
          catalogs.openrouter = {
            models: freeModels,
            source: 'LIVE_OPENROUTER_FREE_FILTERED',
            lastRefreshUtc: new Date().toISOString(),
            error: null,
          };
          return;
        }
      }
      throw new Error(`HTTP_${r.status}`);
    } catch (err) {
      catalogs.openrouter = {
        models: [...SEED_CATALOGS.openrouter],
        source: 'SEED_FALLBACK_FREE_ONLY',
        lastRefreshUtc: new Date().toISOString(),
        error: String(err.message || err).slice(0, 80),
      };
    }
  }

  async function refreshNvidiaCatalog() {
    try {
      const headers = { Accept: 'application/json' };
      const key = readKey('nvidia');
      if (key) headers.Authorization = `Bearer ${key}`;
      const r = await fetchJsonTimeout('https://integrate.api.nvidia.com/v1/models', { headers }, 9000);
      if (r.ok && Array.isArray(r.json?.data)) {
        const activeModels = r.json.data
          .map((m) => String(m?.id || ''))
          .filter((id) => id && !retiredNvidia.has(id));
        if (activeModels.length > 0) {
          catalogs.nvidia = {
            models: activeModels,
            source: 'LIVE_NVIDIA_BUILD_NIM_CATALOG',
            lastRefreshUtc: new Date().toISOString(),
            error: null,
          };
          return;
        }
      }
      throw new Error(`HTTP_${r.status}`);
    } catch (err) {
      catalogs.nvidia = {
        models: SEED_CATALOGS.nvidia.filter((m) => !retiredNvidia.has(m)),
        source: 'SEED_FALLBACK_NVIDIA_FREE',
        lastRefreshUtc: new Date().toISOString(),
        error: String(err.message || err).slice(0, 80),
      };
    }
  }

  async function refreshHuggingFaceCatalog() {
    try {
      const headers = { Accept: 'application/json' };
      const key = readKey('huggingface');
      if (key) headers.Authorization = `Bearer ${key}`;
      const r = await fetchJsonTimeout('https://router.huggingface.co/v1/models', { headers }, 8000);
      if (r.ok && Array.isArray(r.json?.data) && r.json.data.length > 0) {
        const ids = r.json.data.map((m) => String(m?.id || '')).filter(Boolean);
        if (ids.length > 0) {
          catalogs.huggingface = {
            models: ids,
            source: 'LIVE_HF_INFERENCE_ROUTER',
            lastRefreshUtc: new Date().toISOString(),
            error: null,
          };
          return;
        }
      }
      throw new Error(`HTTP_${r.status}`);
    } catch (err) {
      catalogs.huggingface = {
        models: [...SEED_CATALOGS.huggingface],
        source: 'SEED_HOUSE_OPEN_WEIGHTS',
        lastRefreshUtc: new Date().toISOString(),
        error: String(err.message || err).slice(0, 80),
      };
    }
  }

  async function refreshCatalogs({ force = false } = {}) {
    if (EXTERNAL_LLM_ROADS_DISABLED) {
      lastCatalogRefreshMs = Date.now();
      return getRouterStatus(); // v80: no external catalog fetches
    }
    const now = Date.now();
    if (!force && lastCatalogRefreshMs > 0 && now - lastCatalogRefreshMs < CATALOG_TTL_MS) {
      return getRouterStatus();
    }
    if (refreshInFlight) return refreshInFlight;
    refreshInFlight = (async () => {
      await Promise.allSettled([
        refreshOllamaCatalog(),
        refreshOpenRouterCatalog(),
        refreshNvidiaCatalog(),
        refreshHuggingFaceCatalog(),
      ]);
      lastCatalogRefreshMs = Date.now();
      return getRouterStatus();
    })();
    try {
      return await refreshInFlight;
    } finally {
      refreshInFlight = null;
    }
  }

  function pickCandidateModels(roadId, explicitModel = null) {
    const list = catalogs[roadId]?.models || SEED_CATALOGS[roadId] || [];
    const out = [];
    const add = (m) => {
      if (m && !out.includes(m)) out.push(m);
    };
    if (explicitModel && String(explicitModel).trim()) add(String(explicitModel).trim());

    if (roadId === 'openrouter') {
      const preferredPrefixes = [
        'meta-llama/llama-3.3-70b-instruct:free',
        'google/gemma-3-27b-it:free',
        'qwen/qwen3-next-80b-a3b-instruct:free',
        'qwen/qwen-2.5-72b-instruct:free',
        'mistralai/mistral-small-3.1-24b-instruct:free',
        'nvidia/nemotron',
        'meta-llama/',
        'google/gemma',
        'qwen/',
        'mistralai/',
      ];
      for (const pref of preferredPrefixes) {
        const hit = list.find((m) => (m === pref || m.startsWith(pref)) && assertOpenRouterFree(m));
        if (hit) add(hit);
      }
      for (const m of list) {
        if (out.length >= 6) break;
        if (assertOpenRouterFree(m)) add(m);
      }
      for (const s of SEED_CATALOGS.openrouter) add(s);
      return out.slice(0, 6);
    }

    if (roadId === 'ollama') {
      const preferredPrefixes = [
        'gpt-oss:20b',
        'mistral-large-4',
        'glm-5.3-flash',
        'minimax-m3',
        'deepseek-v4.1-flash',
        'qwen3',
        'llama3.3',
        'qwen2.5',
        'gemma3',
        'llama3.2',
      ];
      for (const pref of preferredPrefixes) {
        const hit = list.find((m) => m === pref || m.startsWith(pref));
        if (hit) add(hit);
      }
      for (const m of list) {
        if (out.length >= 6) break;
        if (!/embed/i.test(m)) add(m);
      }
      for (const s of SEED_CATALOGS.ollama) add(s);
      return out.slice(0, 6);
    }

    if (roadId === 'nvidia') {
      const isNvidiaChatModel = (m) => {
        if (!m || retiredNvidia.has(m)) return false;
        if (/(starcoder|embed|rerank|parse|guard|whisper|flux|sdxl|clip|vila|cosmos|deplot|paligemma|neva|bge|e5-|retriever)/i.test(m)) return false;
        return /(instruct|chat|deepseek-r1|nemotron)/i.test(m) && /(llama|qwen|mistral|gemma|nemotron|deepseek)/i.test(m);
      };
      const preferredExact = [
        'nvidia/nemotron-3.5-bolt-e4b',
        'meta/llama-3.3-70b-instruct',
        'meta/llama-3.1-8b-instruct',
        'qwen/qwen2.5-7b-instruct',
        'mistralai/mistral-large-2-instruct',
        'nvidia/llama-3.1-nemotron-70b-instruct',
        'qwen/qwen2.5-coder-32b-instruct',
      ];
      for (const p of preferredExact) {
        if (list.includes(p) && isNvidiaChatModel(p)) add(p);
      }
      for (const m of list) {
        if (out.length >= 6) break;
        if (isNvidiaChatModel(m)) add(m);
      }
      for (const p of preferredExact) {
        if (!retiredNvidia.has(p)) add(p);
      }
      return out.slice(0, 6);
    }

    if (roadId === 'huggingface') {
      const preferred = [
        'Qwen/Qwen2.5-72B-Instruct',
        'meta-llama/Llama-3.3-70B-Instruct',
        'mistralai/Mistral-Small-24B-Instruct-2501',
        'Qwen/Qwen2.5-Coder-32B-Instruct',
      ];
      for (const p of preferred) if (list.includes(p)) add(p);
      for (const m of list) {
        if (out.length >= 6) break;
        if (/(instruct|chat)/i.test(m)) add(m);
      }
      for (const p of preferred) add(p);
      return out.slice(0, 6);
    }

    return list.slice(0, 4);
  }

  function pickDefaultModel(roadId) {
    return pickCandidateModels(roadId)[0] || SEED_CATALOGS[roadId]?.[0] || '';
  }

  function assertOpenRouterFree(modelId) {
    const s = String(modelId || '').trim();
    if (s.endsWith(':free') || openRouterFreeSet.has(s)) return true;
    return false;
  }

  function sanitizeFinalModelText(raw) {
    if (!raw) return '';
    let s = String(raw).replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
    if (!s) return '';
    // Reject raw internal chain-of-thought leaks or generic safety refusals so caller falls back cleanly
    if (/^(?:let me think\b|the user wants me to\b|okay,?\s*let'?s think\b|hmm,?\s*let me\b|wait,?\s*let me think\b)/i.test(s)) return '';
    if (/^(?:i'?m sorry,?\s*(?:but\s+)?i can(?:not|'t)|i cannot fulfill|as an ai(?: language model)?,?\s*i can(?:not|'t))/i.test(s)) return '';
    return s;
  }

  async function callModel({
    road = null,
    model = null,
    prompt = '',
    system = 'You are a PROVADIA W15 AI City autonomous agent. Be concise and factual. Never invent numbers.',
    maxTokens = 160,
    timeoutMs = 18000,
    maxCandidates = 3,
    forceBlackout = false,
  } = {}) {
    const t0 = Date.now();
    if (isBlackoutForced(forceBlackout)) {
      return {
        ok: false,
        road: null,
        roadMode: 'BLACKOUT_TEST_MODE',
        error: 'FORCED_BLACKOUT_TEST',
        latencyMs: 0,
      };
    }
    if (EXTERNAL_LLM_ROADS_DISABLED) {
      return callLocalViaPlant({ road, prompt, system, maxTokens, timeoutMs, forceBlackout });
    }
    const today = utcDay();
    if (today !== openRouterDay) {
      openRouterDay = today;
      openRouterUsedToday = 0;
    }

    let roadId = road ? normalizeRoad(road) : null;
    if (!roadId) {
      const active = getConfiguredRoads();
      roadId = active[0] || null;
    }
    if (!roadId) {
      return {
        ok: false,
        road: null,
        roadMode: 'LOCAL_DETERMINISTIC_VERIFIER',
        error: 'NO_AUTHORIZED_ROAD_KEY_CONFIGURED',
        latencyMs: Date.now() - t0,
      };
    }

    const key = readKey(roadId);
    if (!key) {
      return {
        ok: false,
        road: roadId,
        roadMode: 'AWAITING_ENV_KEY',
        error: `ROAD_${roadId.toUpperCase()}_NOT_CONFIGURED_IN_ENV`,
        latencyMs: Date.now() - t0,
      };
    }

    // Explicit non-free model on OpenRouter is strictly refused immediately
    if (roadId === 'openrouter' && model && !assertOpenRouterFree(model)) {
      return {
        ok: false,
        road: 'openrouter',
        roadMode: 'BLOCKED_NON_FREE_MODEL',
        model: String(model).trim(),
        error: `HARD_GUARD_REFUSED_NON_FREE_OPENROUTER_MODEL: ${model} (only :free or $0 models permitted)`,
        latencyMs: Date.now() - t0,
      };
    }

    if (roadId === 'openrouter' && openRouterUsedToday >= openRouterDailyLimit) {
      return {
        ok: false,
        road: 'openrouter',
        roadMode: 'OPENROUTER_DAILY_CAP_REACHED',
        model: pickDefaultModel('openrouter'),
        error: `OpenRouter daily free cap reached (${openRouterUsedToday}/${openRouterDailyLimit})`,
        latencyMs: Date.now() - t0,
      };
    }

    const candLimit = Math.max(1, Math.min(3, Number(maxCandidates) || 3));
    const candidates = model
      ? [String(model).trim(), ...pickCandidateModels(roadId).filter((c) => c !== String(model).trim())].slice(0, candLimit)
      : pickCandidateModels(roadId).slice(0, candLimit);

    const messages = [
      { role: 'system', content: String(system) },
      { role: 'user', content: String(prompt) },
    ];

    let lastFailure = { ok: false, road: roadId, roadMode: ROAD_MODE_LABEL[roadId], model: candidates[0], error: 'NO_CANDIDATE_MODELS', latencyMs: 0 };

    for (const chosenModel of candidates) {
      if (roadId === 'openrouter' && !assertOpenRouterFree(chosenModel)) continue;
      if (roadId === 'nvidia' && retiredNvidia.has(chosenModel)) continue;

      const baseTokens = Number(maxTokens) || 160;
      const effMaxTokens = roadId === 'nvidia' && REASONING_RE.test(chosenModel)
        ? Math.max(800, baseTokens)
        : roadId === 'openrouter'
          ? Math.max(320, Math.min(1024, baseTokens))
          : roadId === 'ollama'
            ? Math.max(320, Math.min(1024, baseTokens))
            : Math.max(64, Math.min(1024, baseTokens));

      const attemptStart = Date.now();
      try {
        if (roadId === 'ollama') {
          const endpoint = env.OLLAMA_API_URL || 'https://ollama.com/api/chat';
          const res = await fetchJsonTimeout(endpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${key}`,
            },
            body: JSON.stringify({
              model: chosenModel,
              stream: false,
              think: false,
              messages,
              options: { num_predict: effMaxTokens, temperature: 0.25 },
            }),
          }, timeoutMs);

          const latencyMs = Date.now() - attemptStart;
          // Extract ONLY clean final answer content (never raw internal chain-of-thought `message.thinking`)
          const rawContent = res.json?.message?.content
            || res.json?.choices?.[0]?.message?.content
            || res.json?.response
            || '';
          const text = sanitizeFinalModelText(rawContent);
          if (res.ok && text) {
            liveHealth.ollama.callsOk += 1;
            liveHealth.ollama.lastProbeOk = true;
            liveHealth.ollama.lastProbeAtUtc = new Date().toISOString();
            liveHealth.ollama.lastModel = chosenModel;
            liveHealth.ollama.lastLatencyMs = latencyMs;
            pushRolling(liveHealth.ollama.recentLatenciesMs, latencyMs);
            const pTok = res.json?.prompt_eval_count ?? null;
            const cTok = res.json?.eval_count ?? null;
            if (typeof pTok === 'number') liveHealth.ollama.totalTokens += pTok;
            if (typeof cTok === 'number') liveHealth.ollama.totalTokens += cTok;
            return {
              ok: true,
              road: 'ollama',
              roadMode: ROAD_MODE_LABEL.ollama,
              model: chosenModel,
              text,
              latencyMs,
              usage: { promptTokens: pTok, completionTokens: cTok },
            };
          }
          lastFailure = { ok: false, road: 'ollama', roadMode: ROAD_MODE_LABEL.ollama, model: chosenModel, status: res.status, error: res.json?.error || `EMPTY_OR_COT_ONLY_HTTP_${res.status}`, latencyMs };
          continue;
        }

        // OpenAI-compatible chat/completions roads: OpenRouter, NVIDIA Build, Hugging Face
        const endpointMap = {
          openrouter: 'https://openrouter.ai/api/v1/chat/completions',
          nvidia: 'https://integrate.api.nvidia.com/v1/chat/completions',
          huggingface: 'https://router.huggingface.co/v1/chat/completions',
        };
        const headers = {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${key}`,
        };
        if (roadId === 'openrouter') {
          headers['HTTP-Referer'] = 'https://provadiacoin.com';
          headers['X-Title'] = 'PROVADIA W15 Agents City';
        }

        const res = await fetchJsonTimeout(endpointMap[roadId], {
          method: 'POST',
          headers,
          body: JSON.stringify({
            model: chosenModel,
            messages,
            max_tokens: effMaxTokens,
            temperature: 0.25,
          }),
        }, timeoutMs);

        const latencyMs = Date.now() - attemptStart;
        if (roadId === 'nvidia' && (res.status === 410 || res.status === 404)) {
          retiredNvidia.add(chosenModel);
        }

        const msgObj = res.json?.choices?.[0]?.message || {};
        // Extract ONLY clean final answer content (never raw chain-of-thought reasoning fields)
        const text = sanitizeFinalModelText(
          msgObj.content
          || res.json?.choices?.[0]?.text
          || '',
        );
        if (res.ok && text) {
          if (roadId === 'openrouter') openRouterUsedToday += 1;
          liveHealth[roadId].callsOk += 1;
          liveHealth[roadId].lastProbeOk = true;
          liveHealth[roadId].lastProbeAtUtc = new Date().toISOString();
          liveHealth[roadId].lastModel = chosenModel;
          liveHealth[roadId].lastLatencyMs = latencyMs;
          pushRolling(liveHealth[roadId].recentLatenciesMs, latencyMs);
          const u = res.json?.usage || null;
          if (u && typeof u.total_tokens === 'number') liveHealth[roadId].totalTokens += u.total_tokens;
          return {
            ok: true,
            road: roadId,
            roadMode: ROAD_MODE_LABEL[roadId],
            model: chosenModel,
            text,
            latencyMs,
            usage: u,
          };
        }

        lastFailure = {
          ok: false,
          road: roadId,
          roadMode: ROAD_MODE_LABEL[roadId],
          model: chosenModel,
          status: res.status,
          error: typeof res.json?.error === 'string' ? res.json.error : (res.json?.error?.message || `EMPTY_OR_HTTP_${res.status}`),
          latencyMs,
        };
      } catch (err) {
        lastFailure = {
          ok: false,
          road: roadId,
          roadMode: ROAD_MODE_LABEL[roadId],
          model: chosenModel,
          error: String(err.message || err).slice(0, 160),
          latencyMs: Date.now() - attemptStart,
        };
      }
    }

    liveHealth[roadId].callsFailed += 1;
    return lastFailure;
  }

  /**
   * File 218/219 Phase 0 — Dedicated Fast Synchronous Player Lane:
   * - Pins fast non-reasoning models FIRST: `nvidia/nemotron-3.5-bolt-e4b` (~1064ms) & `ollama/gpt-oss:20b` (~860ms)
   * - STRICTLY excludes `openrouter` (`openrouterSyncCalls` is ALWAYS 0!)
   * - Enforces hard wall-clock AbortController timeout (`<= 1,800 ms`) so total player turn clears `<= 2,000 ms`
   * - Supports `PROVADIA_FORCE_BLACKOUT_TEST=1` / `forceBlackout: true` for `< 50 ms` Test 2 verification
   */
  async function callFastSyncModel({
    prompt = '',
    system = 'Reply with compact valid JSON only.',
    maxTokens = 240,
    timeoutMs = 1800,
    forceBlackout = false,
  } = {}) {
    const t0 = Date.now();
    markPlayerActivity();
    syncTelemetry.syncCallsTotal += 1;

    const hardBudgetMs = Math.max(250, Math.min(1800, Number(timeoutMs) || 1800));
    if (isBlackoutForced(forceBlackout)) {
      syncTelemetry.blackoutFastFails += 1;
      syncTelemetry.syncCallsFailed += 1;
      return {
        ok: false,
        road: null,
        roadMode: 'BLACKOUT_TEST_MODE',
        model: null,
        error: 'FORCED_BLACKOUT_TEST',
        latencyMs: Date.now() - t0,
        openrouterSyncCalls: syncTelemetry.openrouterSyncCalls,
      };
    }

    if (EXTERNAL_LLM_ROADS_DISABLED) {
      // v80: live player lane -> local clerk :4680 under the same hard <= 1,800 ms budget; honest status on busy/timeout.
      const res = await callLocalViaPlant({ road: 'clerk', prompt, system, maxTokens: Math.min(280, Math.max(64, Number(maxTokens) || 240)), timeoutMs: hardBudgetMs });
      const totalMs = Date.now() - t0;
      if (res.ok && res.text) {
        syncTelemetry.syncCallsOk += 1;
        pushRolling(syncTelemetry.recentSyncLatenciesMs, totalMs);
        const pTok = res.usage?.prompt_tokens ?? Math.ceil((prompt.length + system.length) / 4);
        const cTok = res.usage?.completion_tokens ?? Math.ceil(res.text.length / 4);
        syncTelemetry.totalPromptTokens += pTok;
        syncTelemetry.totalCompletionTokens += cTok;
        return { ...res, totalSyncLatencyMs: totalMs, promptTokens: pTok, completionTokens: cTok, openrouterSyncCalls: 0 };
      }
      if (res.status === 'LOCAL_TIMEOUT') syncTelemetry.syncTimeouts += 1;
      syncTelemetry.syncCallsFailed += 1;
      return { ...res, openrouterSyncCalls: 0 };
    }

    // Strict non-OpenRouter fast sync roster (never adds openrouter!)
    const fastSyncPlan = [
      { road: 'nvidia', model: 'nvidia/nemotron-3.5-bolt-e4b' },
      { road: 'ollama', model: 'gpt-oss:20b' },
      { road: 'huggingface', model: 'Qwen/Qwen2.5-72B-Instruct' },
    ].filter((entry) => entry.road !== 'openrouter' && isRoadConfigured(entry.road));

    if (fastSyncPlan.length === 0) {
      syncTelemetry.syncCallsFailed += 1;
      return {
        ok: false,
        road: null,
        roadMode: 'NO_SYNC_ROADS_CONFIGURED',
        model: null,
        error: 'NO_SYNC_ROADS_CONFIGURED',
        latencyMs: Date.now() - t0,
        openrouterSyncCalls: syncTelemetry.openrouterSyncCalls,
      };
    }

    // Sort dynamically by rolling p50 latency (fastest healthy road first; keep nvidia/ollama prioritized when unmeasured)
    fastSyncPlan.sort((a, b) => {
      const p50A = calcPercentile(liveHealth[a.road]?.recentLatenciesMs, 50) ?? (a.road === 'ollama' ? 900 : a.road === 'nvidia' ? 1050 : 3200);
      const p50B = calcPercentile(liveHealth[b.road]?.recentLatenciesMs, 50) ?? (b.road === 'ollama' ? 900 : b.road === 'nvidia' ? 1050 : 3200);
      return p50A - p50B;
    });

    const deadline = t0 + hardBudgetMs;
    let lastErr = 'SYNC_TIMEOUT_EXCEEDED';

    for (const plan of fastSyncPlan) {
      const remaining = deadline - Date.now();
      if (remaining < 220) {
        syncTelemetry.syncTimeouts += 1;
        break;
      }
      const res = await callModel({
        road: plan.road,
        model: plan.model,
        prompt,
        system,
        maxTokens: Math.min(280, Math.max(64, Number(maxTokens) || 240)),
        timeoutMs: remaining,
        maxCandidates: 1,
        forceBlackout,
      });
      if (res.ok && res.text) {
        const totalMs = Date.now() - t0;
        syncTelemetry.syncCallsOk += 1;
        pushRolling(syncTelemetry.recentSyncLatenciesMs, totalMs);
        const pTok = res.usage?.prompt_tokens ?? res.usage?.promptTokens ?? Math.ceil((prompt.length + system.length) / 4);
        const cTok = res.usage?.completion_tokens ?? res.usage?.completionTokens ?? Math.ceil(res.text.length / 4);
        syncTelemetry.totalPromptTokens += pTok;
        syncTelemetry.totalCompletionTokens += cTok;
        return {
          ...res,
          totalSyncLatencyMs: totalMs,
          promptTokens: pTok,
          completionTokens: cTok,
          openrouterSyncCalls: syncTelemetry.openrouterSyncCalls,
        };
      }
      lastErr = res.error || 'SYNC_ROAD_FAILED';
      if (/abort|timeout/i.test(String(lastErr))) syncTelemetry.syncTimeouts += 1;
    }

    syncTelemetry.syncCallsFailed += 1;
    return {
      ok: false,
      road: null,
      roadMode: 'SYNC_FAST_FAILOVER',
      model: null,
      error: lastErr,
      latencyMs: Date.now() - t0,
      openrouterSyncCalls: syncTelemetry.openrouterSyncCalls,
    };
  }

  function getSyncTelemetry() {
    const perRoad = {};
    for (const rId of ['local', 'ollama', 'nvidia', 'huggingface', 'openrouter']) {
      const h = liveHealth[rId];
      const total = h.callsOk + h.callsFailed;
      perRoad[rId] = {
        configured: isRoadConfigured(rId),
        status: rId === 'local' ? 'LOCAL_SOVEREIGN' : (EXTERNAL_LLM_ROADS_DISABLED ? EXTERNAL_LLM_ROADS_STATUS : 'EXTERNAL'),
        syncEligible: rId === 'local' || (!EXTERNAL_LLM_ROADS_DISABLED && rId !== 'openrouter'),
        callsOk: h.callsOk,
        callsFailed: h.callsFailed,
        successPct: total > 0 ? Math.round((h.callsOk / total) * 1000) / 10 : null,
        p50LatencyMs: calcPercentile(h.recentLatenciesMs, 50),
        p95LatencyMs: calcPercentile(h.recentLatenciesMs, 95),
        lastLatencyMs: h.lastLatencyMs,
        lastModel: h.lastModel,
        totalTokens: h.totalTokens,
      };
    }
    return {
      openrouterSyncCalls: syncTelemetry.openrouterSyncCalls,
      syncCallsTotal: syncTelemetry.syncCallsTotal,
      syncCallsOk: syncTelemetry.syncCallsOk,
      syncCallsFailed: syncTelemetry.syncCallsFailed,
      syncTimeouts: syncTelemetry.syncTimeouts,
      blackoutFastFails: syncTelemetry.blackoutFastFails,
      syncP50LatencyMs: calcPercentile(syncTelemetry.recentSyncLatenciesMs, 50),
      syncP95LatencyMs: calcPercentile(syncTelemetry.recentSyncLatenciesMs, 95),
      totalPromptTokens: syncTelemetry.totalPromptTokens,
      totalCompletionTokens: syncTelemetry.totalCompletionTokens,
      playerActiveRecently: isPlayerActive(),
      perRoad,
    };
  }

  async function probeAllConfiguredRoads() {
    if (EXTERNAL_LLM_ROADS_DISABLED) {
      // v80: probe local llama-server liveness via GET /health only (never a full completion as a health check).
      const results = {};
      let passedCount = 0;
      await Promise.all(Object.entries(LOCAL_LLM_ENDPOINTS).map(async ([id, ep]) => {
        const t = Date.now();
        try {
          const r = await fetch(`${ep.base}/health`, { signal: AbortSignal.timeout(3000) });
          const ok = r.ok;
          if (ok) passedCount += 1;
          results[id] = { configured: true, probed: true, ok, status: ok ? 'LOCAL_HEALTH_OK' : `LOCAL_HTTP_${r.status}`, model: ep.label, latencyMs: Date.now() - t };
        } catch (err) {
          results[id] = { configured: true, probed: true, ok: false, status: 'LOCAL_UNREACHABLE', model: ep.label, latencyMs: Date.now() - t };
        }
      }));
      for (const r of ['ollama', 'openrouter', 'nvidia', 'huggingface']) {
        results[r] = { configured: false, probed: false, ok: false, status: EXTERNAL_LLM_ROADS_STATUS };
      }
      return {
        ok: true,
        zeroNewSpending: true,
        externalLlmRoadsDisabled: true,
        probedAtUtc: new Date().toISOString(),
        probedCount: Object.keys(LOCAL_LLM_ENDPOINTS).length,
        passedCount,
        results,
        routerStatus: getRouterStatus(),
      };
    }
    await refreshCatalogs();
    const roadsOrder = ['ollama', 'openrouter', 'nvidia', 'huggingface'];
    const results = {};
    let probedCount = 0;
    let passedCount = 0;

    await Promise.all(
      roadsOrder.map(async (rId) => {
        if (!isRoadConfigured(rId)) {
          results[rId] = {
            configured: false,
            probed: false,
            ok: false,
            status: 'AWAITING_ENV_KEY',
          };
          return;
        }
        probedCount += 1;
        const r = await callModel({
          road: rId,
          prompt: 'Confirm PROVADIA W15 model road readiness in 8 words or fewer.',
          system: 'Reply concisely in one short factual sentence.',
          maxTokens: 320,
          timeoutMs: 18000,
        });
        if (r.ok) passedCount += 1;
        results[rId] = {
          configured: true,
          probed: true,
          ok: r.ok,
          roadMode: r.roadMode,
          model: r.model,
          latencyMs: r.latencyMs,
          preview: r.text ? r.text.slice(0, 140) : null,
          error: r.error || null,
        };
      }),
    );

    return {
      ok: true,
      zeroNewSpending: true,
      freeModelsOnlyEnforced: true,
      probedAtUtc: new Date().toISOString(),
      probedCount,
      passedCount,
      results,
      routerStatus: getRouterStatus(),
    };
  }

  function getRouterStatus() {
    const roadDefs = [
      { id: 'ollama', label: 'Ollama Hosted & Local (100+ models)', endpoint: env.OLLAMA_API_URL || 'https://ollama.com/api/chat', envVar: 'OLLAMA_API_KEY' },
      { id: 'openrouter', label: 'OpenRouter (:free ONLY hard guard)', endpoint: 'https://openrouter.ai/api/v1/chat/completions', envVar: 'OPENROUTER_API_KEY' },
      { id: 'nvidia', label: 'NVIDIA Build Free NIM & Tools', endpoint: 'https://integrate.api.nvidia.com/v1/chat/completions', envVar: 'NVIDIA_API_KEY' },
      { id: 'huggingface', label: 'Hugging Face House Inference Router', endpoint: 'https://router.huggingface.co/v1/chat/completions', envVar: 'HF_TOKEN' },
    ];

    const roadsObj = {};
    const roadsList = [];
    let activeRoadsCount = 0;
    let totalCallableModels = 0;

    if (EXTERNAL_LLM_ROADS_DISABLED) {
      for (const def of roadDefs) {
        const entry = {
          roadId: def.id,
          label: def.label,
          configured: false,
          active: false,
          enabled: false,
          status: EXTERNAL_LLM_ROADS_STATUS,
          envVar: def.envVar,
          endpoint: null,
          roadMode: EXTERNAL_LLM_ROADS_STATUS,
          modelCount: 0,
          defaultModel: null,
          sampleModels: [],
          tools: [],
          catalogSource: EXTERNAL_LLM_ROADS_STATUS,
          lastCatalogRefreshUtc: null,
          lastProbeOk: null,
          lastProbeAtUtc: null,
          lastLatencyMs: null,
          callsOk: 0,
          callsFailed: 0,
        };
        roadsObj[def.id] = entry;
        roadsList.push(entry);
      }
      const h = liveHealth.local;
      const localEntry = {
        roadId: 'local',
        label: 'LOCAL SOVEREIGN — clerk :4680 primary · Model #1 :4681 · Model #2 :4682',
        configured: true,
        active: true,
        enabled: true,
        status: 'LIVE_LOCAL',
        envVar: null,
        endpoint: 'http://127.0.0.1:4680/v1/chat/completions',
        roadMode: 'LOCAL_CLERK_4680',
        modelCount: catalogs.local.models.length,
        defaultModel: LOCAL_LLM_ENDPOINTS.CLERK_4680.label,
        sampleModels: catalogs.local.models,
        tools: ['chat'],
        catalogSource: catalogs.local.source,
        lastCatalogRefreshUtc: null,
        lastProbeOk: h.lastProbeOk,
        lastProbeAtUtc: h.lastProbeAtUtc,
        lastLatencyMs: h.lastLatencyMs,
        callsOk: h.callsOk,
        callsFailed: h.callsFailed,
      };
      roadsObj.local = localEntry;
      roadsList.unshift(localEntry);
      return {
        ok: true,
        freeModelsOnlyEnforced: true,
        zeroNewSpending: true,
        externalLlmRoadsDisabled: true,
        externalRoadsStatus: EXTERNAL_LLM_ROADS_STATUS,
        activeRoadsCount: 1,
        configuredRoadsCount: 1,
        activeExternalRoadsCount: 0,
        totalCallableModels: catalogs.local.models.length,
        lastCatalogRefreshUtc: lastCatalogRefreshMs ? new Date(lastCatalogRefreshMs).toISOString() : null,
        fallbackMode: 'LOCAL_DETERMINISTIC_FILE218_FALLBACK',
        localSovereign: getLocalLlmGuardStatus(),
        roads: roadsObj,
        roadsList,
      };
    }

    for (const def of roadDefs) {
      const configured = isRoadConfigured(def.id);
      const cat = catalogs[def.id];
      const h = liveHealth[def.id];
      const active = configured && (h.lastProbeOk !== false);
      if (configured) activeRoadsCount += 1;
      totalCallableModels += cat.models.length;

      const entry = {
        roadId: def.id,
        label: def.label,
        configured,
        active,
        envVar: def.envVar,
        endpoint: def.endpoint,
        roadMode: configured ? ROAD_MODE_LABEL[def.id] : 'AWAITING_ENV_KEY',
        modelCount: cat.models.length,
        defaultModel: pickDefaultModel(def.id),
        sampleModels: cat.models.slice(0, 12),
        tools: ROAD_TOOLS[def.id],
        catalogSource: cat.source,
        lastCatalogRefreshUtc: cat.lastRefreshUtc,
        lastProbeOk: h.lastProbeOk,
        lastProbeAtUtc: h.lastProbeAtUtc,
        lastLatencyMs: h.lastLatencyMs,
        callsOk: h.callsOk,
        callsFailed: h.callsFailed,
        ...(def.id === 'openrouter' ? { dailyFreeLimit: openRouterDailyLimit, dailyFreeUsed: openRouterUsedToday } : {}),
      };
      roadsObj[def.id] = entry;
      roadsList.push(entry);
    }

    return {
      ok: true,
      freeModelsOnlyEnforced: true,
      zeroNewSpending: true,
      activeRoadsCount,
      configuredRoadsCount: activeRoadsCount,
      totalCallableModels,
      lastCatalogRefreshUtc: lastCatalogRefreshMs ? new Date(lastCatalogRefreshMs).toISOString() : null,
      fallbackMode: 'LOCAL_DETERMINISTIC_VERIFIER',
      roads: roadsObj,
      roadsList,
    };
  }

  return {
    refreshCatalogs,
    getRouterStatus,
    callModel,
    callFastSyncModel,
    getSyncTelemetry,
    markPlayerActivity,
    isPlayerActive,
    isBlackoutForced,
    probeAllConfiguredRoads,
    isRoadConfigured,
    getConfiguredRoads,
    pickDefaultModel,
  };
}
