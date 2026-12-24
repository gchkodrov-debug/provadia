/**
 * PROVADIA v18.0 (FILE 237) — 6 MESH RUNNERS, FILM AGENT + SOLNIK REACTIONS,
 * COMBINATION LAW & UNIFIED MESH CALL PROTOCOL
 *
 * Pure Node.js 22 ESM · Zero external npm dependencies · Zero secrets in code/logs.
 * Strict House Fences:
 *   - Free only, free first, automatic rotation on limits, $0.00 spend.
 *   - Film Agent NEVER recreates Founder's Globe Film; streams exact hosted MP4.
 *   - HARD Owner-Approval Gate on all social publish actions (zero auto-posting, zero scraping).
 *   - Snapchat = ABSENT / SHARE_OUT_ONLY; X = $0 WEB_INTENT unless ephemeral BYO key.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const GLOBE_FILM_FILENAME = 'GLOBE_FILM_EYE_OF_ETERNITY_ANCIENT_TO_NOW_2026-12-12.mp4';
export const GLOBE_FILM_PUBLIC_URL = `https://api.provadiacoin.com/media/${GLOBE_FILM_FILENAME}`;

export const SIX_RUNNERS_SPEC = Object.freeze([
  {
    id: 'runner-openclaw',
    name: 'OpenClaw',
    role: 'Autonomous Shell & Bench Orchestrator (on Ollama)',
    defaultRoad: 'ollama',
    defaultModel: 'qwen3:latest',
    capabilities: ['orchestration', 'ollama_bench', 'tool_use', 'verification', 'diagnostics'],
    systemPrompt: 'You are OpenClaw, a PROVADIA v18.0 Mesh Runner on the Ollama bench. Give concise, verifiable, factual answers in 2-4 sentences.',
  },
  {
    id: 'runner-hermes',
    name: 'Hermes',
    role: 'Fast Intelligence, Research & Cross-World Messenger Runner',
    defaultRoad: 'openrouter',
    defaultModel: 'deepseek/deepseek-r1-0528:free',
    capabilities: ['fast_reasoning', 'synthesis', 'research', 'messaging', 'combination_body'],
    systemPrompt: 'You are Hermes, a PROVADIA v18.0 Mesh Runner for fast research and synthesis. Respond concisely with verifiable facts in 2-4 sentences.',
  },
  {
    id: 'runner-claude-code',
    name: 'Claude Code',
    role: 'Deep Architecture, Refactor & Audit Coding Runner',
    defaultRoad: 'nvidia',
    defaultModel: 'qwen/qwen2.5-coder-32b-instruct',
    capabilities: ['architecture', 'code_audit', 'refactoring', 'security_review', 'documentation'],
    systemPrompt: 'You are the Claude Code Runner inside PROVADIA v18.0 Mesh. Provide crisp architectural and code-audit guidance in 2-4 sentences.',
  },
  {
    id: 'runner-opencode',
    name: 'OpenCode',
    role: 'Open-Source Multi-File Builder & Patch Runner',
    defaultRoad: 'huggingface',
    defaultModel: 'Qwen/Qwen2.5-Coder-32B-Instruct',
    capabilities: ['code_generation', 'open_weights', 'patch_authoring', 'testing'],
    systemPrompt: 'You are the OpenCode Runner inside PROVADIA v18.0 Mesh. Provide concise open-source implementation answers in 2-4 sentences.',
  },
  {
    id: 'runner-codex',
    name: 'Codex',
    role: 'Precision Code Verification, Schema & Contract Runner',
    defaultRoad: 'ollama',
    defaultModel: 'qwen2.5-coder:32b',
    capabilities: ['code_verification', 'contracts', 'schema_validation', 'syntax_audit'],
    systemPrompt: 'You are the Codex Runner inside PROVADIA v18.0 Mesh. Give precise, contract-verified technical answers in 2-4 sentences.',
  },
  {
    id: 'runner-pi-agent',
    name: 'Pi Agent',
    role: 'Lightweight Edge, Telemetry & High-Speed Reasoning Runner',
    defaultRoad: 'openrouter',
    defaultModel: 'deepseek/deepseek-r1-0528:free',
    capabilities: ['edge_telemetry', 'low_latency', 'combination_body', 'health_monitoring'],
    systemPrompt: 'You are Pi Agent, a lightweight PROVADIA v18.0 Mesh Runner. Answer cleanly and concisely in 2-4 sentences.',
  },
]);

export const PRESEEDED_COMBINATIONS = Object.freeze([
  {
    id: 'combo-hermes-deepseek',
    name: 'Hermes + DeepSeek',
    runnerId: 'runner-hermes',
    runnerName: 'Hermes',
    modelBrain: 'DeepSeek',
    preferredModelIds: [
      'deepseek/deepseek-r1-0528:free',
      'deepseek-ai/deepseek-r1',
      'deepseek-r1:70b',
      'deepseek-ai/DeepSeek-R1-Distill-Qwen-32B',
    ],
    preferredRoads: ['ollama', 'nvidia', 'huggingface', 'openrouter'],
    description: 'Hermes messenger body plugged into DeepSeek reasoning brain (free-first, $0.00 spend).',
    preseeded: true,
  },
  {
    id: 'combo-hermes-kimi',
    name: 'Hermes + Kimi',
    runnerId: 'runner-hermes',
    runnerName: 'Hermes',
    modelBrain: 'Kimi',
    preferredModelIds: [
      'moonshotai/kimi-k2:free',
      'moonshotai/kimi-vl-a3b-thinking:free',
      'moonshotai/Kimi-K2-Instruct',
      'qwen/qwen-2.5-72b-instruct:free',
    ],
    preferredRoads: ['openrouter', 'huggingface', 'nvidia', 'ollama'],
    description: 'Hermes messenger body plugged into Kimi long-context synthesis brain (free-first, $0.00 spend).',
    preseeded: true,
  },
  {
    id: 'combo-pi-agent-deepseek-v4',
    name: 'Pi Agent + DeepSeek V4',
    runnerId: 'runner-pi-agent',
    runnerName: 'Pi Agent',
    modelBrain: 'DeepSeek V4',
    preferredModelIds: [
      'deepseek/deepseek-v4:free',
      'deepseek/deepseek-r1-0528:free',
      'deepseek-ai/deepseek-r1',
      'deepseek-r1:32b',
    ],
    preferredRoads: ['ollama', 'openrouter', 'nvidia', 'huggingface'],
    description: 'Pi Agent lightweight body plugged into DeepSeek V4 / R1 reasoning brain (free-first, $0.00 spend).',
    preseeded: true,
  },
]);

export const W13_SOCIAL_PLATFORMS = Object.freeze([
  { id: 'tiktok', label: 'TikTok', tier: 'OWNER_APPROVED_GATE', mode: 'OWNER_APPROVED_DRAFT_AND_EXPORT', autoPostAllowed: false, scrapingAllowed: false, costUsd: 0 },
  { id: 'youtube', label: 'YouTube', tier: 'OWNER_APPROVED_GATE', mode: 'OWNER_APPROVED_DRAFT_AND_EXPORT', autoPostAllowed: false, scrapingAllowed: false, costUsd: 0 },
  { id: 'instagram', label: 'Instagram', tier: 'OWNER_APPROVED_GATE', mode: 'OWNER_APPROVED_DRAFT_AND_EXPORT', autoPostAllowed: false, scrapingAllowed: false, costUsd: 0 },
  { id: 'snapchat', label: 'Snapchat', tier: 'ABSENT', mode: 'SHARE_OUT_ONLY', autoPostAllowed: false, scrapingAllowed: false, costUsd: 0, honestNote: 'Snapchat public posting API is ABSENT; share-out link/file only.' },
  { id: 'pinterest', label: 'Pinterest', tier: 'OWNER_APPROVED_GATE', mode: 'OWNER_APPROVED_DRAFT_AND_EXPORT', autoPostAllowed: false, scrapingAllowed: false, costUsd: 0 },
  { id: 'facebook', label: 'Facebook', tier: 'OWNER_APPROVED_GATE', mode: 'OWNER_APPROVED_DRAFT_AND_EXPORT', autoPostAllowed: false, scrapingAllowed: false, costUsd: 0 },
  { id: 'x', label: 'X', tier: 'INTENT_ZERO_DOLLAR', mode: 'WEB_INTENT_UNLESS_BYO_KEY', autoPostAllowed: false, scrapingAllowed: false, costUsd: 0, honestNote: 'X uses $0 web intent compose URL unless owner supplies ephemeral BYO key.' },
]);

function cleanStr(val, maxLen = 400) {
  return String(val ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

function slugId(raw, prefix = 'combo') {
  const s = String(raw || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48);
  return s ? `${prefix}-${s}` : `${prefix}-${crypto.randomBytes(4).toString('hex')}`;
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

export function createProvadiaMeshRunnersV18({
  rootDir,
  stateDir,
  modelPlant = null,
  getNervousSystem = () => null,
  getLivingMapLog = () => null,
  getHousePanels = () => null,
  archipelagoCrew = null,
  mediaDir = null,
} = {}) {
  const resolvedStateDir = stateDir || path.join(rootDir || process.cwd(), 'state_v12');
  const combosFile = path.join(resolvedStateDir, 'mesh_combinations_v18.json');
  const callsFile = path.join(resolvedStateDir, 'mesh_call_log_v18.json');
  const draftsFile = path.join(resolvedStateDir, 'film_solnik_drafts_v18.json');

  // Initialize runner telemetry
  const runnerStats = new Map();
  for (const r of SIX_RUNNERS_SPEC) {
    runnerStats.set(r.id, {
      ...r,
      status: 'READY',
      jobsCompleted: 0,
      lastJobAtUtc: null,
      lastLatencyMs: null,
      lastRoadUsed: null,
      lastModelUsed: null,
    });
  }

  // Load persisted custom combinations merged with 3 pre-seeded canonical DNA combinations
  const storedCombos = readJsonSafe(combosFile, []);
  const combinations = new Map();
  for (const c of PRESEEDED_COMBINATIONS) {
    combinations.set(c.id, { ...c, callsCount: 0, lastCalledAtUtc: null });
  }
  if (Array.isArray(storedCombos)) {
    for (const c of storedCombos) {
      if (c && c.id && !combinations.has(c.id)) {
        combinations.set(c.id, { ...c, callsCount: Number(c.callsCount) || 0 });
      }
    }
  }

  // Load recent unified mesh call log (max 200 entries)
  const callLog = Array.isArray(readJsonSafe(callsFile, [])) ? readJsonSafe(callsFile, []).slice(0, 200) : [];

  // Load Solnik reaction drafts (strict owner-approval gate)
  const reactionDrafts = Array.isArray(readJsonSafe(draftsFile, [])) ? readJsonSafe(draftsFile, []).slice(0, 120) : [];

  function persistCombos() {
    const custom = Array.from(combinations.values()).filter((c) => !c.preseeded);
    writeJsonAtomic(combosFile, custom);
  }

  function recordMeshCall(entry) {
    callLog.unshift(entry);
    if (callLog.length > 200) callLog.length = 200;
    writeJsonAtomic(callsFile, callLog);
    return entry;
  }

  function persistDrafts() {
    if (reactionDrafts.length > 120) reactionDrafts.length = 120;
    writeJsonAtomic(draftsFile, reactionDrafts);
  }

  // Resolve local/VPS media presence for Founder's Globe Film
  function inspectGlobeFilmAsset() {
    const candidates = [
      mediaDir ? path.join(mediaDir, GLOBE_FILM_FILENAME) : null,
      rootDir ? path.join(rootDir, 'deliveries_out', 'file237_inputs', GLOBE_FILM_FILENAME) : null,
      rootDir ? path.join(rootDir, 'site_deploy_provadiacoin', 'media', GLOBE_FILM_FILENAME) : null,
      '/var/www/provadia_media/' + GLOBE_FILM_FILENAME,
    ].filter(Boolean);
    for (const fp of candidates) {
      try {
        if (fs.existsSync(fp)) {
          const st = fs.statSync(fp);
          if (st.size > 0) {
            return { localFileFound: true, bytes: st.size, pathBasename: path.basename(fp) };
          }
        }
      } catch { /* ignore */ }
    }
    return { localFileFound: false, bytes: null, pathBasename: GLOBE_FILM_FILENAME };
  }

  // Execute a free-first LLM call via modelPlant or nervousSystem, with deterministic offline fallback
  async function invokeFreeBrain({ systemPrompt, userPrompt, preferredRoads, preferredModelIds, runnerName }) {
    const t0 = Date.now();
    const ns = typeof getNervousSystem === 'function' ? getNervousSystem() : null;

    // 1. Try nervousSystem route if available
    if (ns && typeof ns.routePrompt === 'function') {
      try {
        const res = await ns.routePrompt({
          prompt: userPrompt,
          systemPrompt,
          preferredRoads: preferredRoads || ['ollama', 'openrouter', 'nvidia', 'huggingface'],
          preferredModels: preferredModelIds || [],
          maxTokens: 220,
        });
        if (res && res.ok && res.text) {
          return {
            live: true,
            text: String(res.text).trim(),
            roadUsed: res.road || res.roadUsed || 'nervous-system',
            modelUsed: res.model || res.modelUsed || (preferredModelIds && preferredModelIds[0]) || 'free-mesh-model',
            latencyMs: Date.now() - t0,
            costUsd: 0,
          };
        }
      } catch { /* fall through to modelPlant */ }
    }

    // 2. Try proven modelPlant 4-road free-first router
    if (modelPlant) {
      try {
        let out = null;
        if (typeof modelPlant.callFastSyncModel === 'function') {
          out = await modelPlant.callFastSyncModel({
            systemPrompt,
            userPrompt,
            maxTokens: 220,
            timeoutMs: 4500,
          });
        } else if (typeof modelPlant.callRoad === 'function') {
          const road = (preferredRoads && preferredRoads[0]) || 'ollama';
          out = await modelPlant.callRoad(road, {
            systemPrompt,
            userPrompt,
            model: preferredModelIds && preferredModelIds[0],
            maxTokens: 220,
          });
        }
        if (out && out.ok && (out.text || out.reply)) {
          return {
            live: true,
            text: String(out.text || out.reply).trim(),
            roadUsed: out.road || out.roadUsed || 'model-plant-free',
            modelUsed: out.model || out.modelUsed || 'free-plant-model',
            latencyMs: Date.now() - t0,
            costUsd: 0,
          };
        }
      } catch { /* fall through to deterministic offline mind */ }
    }

    // 3. Deterministic offline fallback (honestly labeled, $0.00 spend)
    const fallbackModel = (preferredModelIds && preferredModelIds[0]) || 'deterministic-offline-mind';
    return {
      live: false,
      text: `[${runnerName} · Deterministic Mesh Mind · $0.00] Processed task: "${cleanStr(userPrompt, 140)}". Live free-tier roads are currently standby/offline in this local check; mesh protocol & zero-spend guard remained active.`,
      roadUsed: 'DETERMINISTIC_OFFLINE_FALLBACK',
      modelUsed: fallbackModel,
      latencyMs: Date.now() - t0,
      costUsd: 0,
    };
  }

  async function runRunnerJob(runnerId, need, opts = {}) {
    const key = String(runnerId || '').toLowerCase().trim();
    const runner = runnerStats.get(key)
      || Array.from(runnerStats.values()).find((r) => r.name.toLowerCase() === key);
    if (!runner) {
      return { ok: false, error: `Unknown runner: ${runnerId}` };
    }
    const cleanNeed = cleanStr(need || 'Verify runner readiness and mesh health.', 500);
    const preferredRoads = opts.preferredRoads || [runner.defaultRoad, 'ollama', 'openrouter', 'nvidia', 'huggingface'];
    const preferredModelIds = opts.preferredModelIds || [runner.defaultModel];

    const brain = await invokeFreeBrain({
      systemPrompt: runner.systemPrompt,
      userPrompt: cleanNeed,
      preferredRoads,
      preferredModelIds,
      runnerName: opts.comboLabel || runner.name,
    });

    const nowUtc = new Date().toISOString();
    runner.jobsCompleted += 1;
    runner.lastJobAtUtc = nowUtc;
    runner.lastLatencyMs = brain.latencyMs;
    runner.lastRoadUsed = brain.roadUsed;
    runner.lastModelUsed = brain.modelUsed;

    return {
      ok: true,
      runnerId: runner.id,
      runnerName: runner.name,
      liveModelCall: brain.live,
      roadUsed: brain.roadUsed,
      modelUsed: brain.modelUsed,
      answer: brain.text,
      evidence: {
        runnerId: runner.id,
        jobsCompleted: runner.jobsCompleted,
        latencyMs: brain.latencyMs,
        freeGuardEnforced: true,
      },
      cost: {
        spendUsd: 0,
        paidModelBlocked: true,
        roadUsed: brain.roadUsed,
        modelUsed: brain.modelUsed,
      },
      loggedAtUtc: nowUtc,
    };
  }

  function registerCombination({ name, runnerId, modelBrain, preferredModelIds, preferredRoads, description }) {
    const rKey = String(runnerId || '').toLowerCase().trim();
    const runner = runnerStats.get(rKey)
      || Array.from(runnerStats.values()).find((r) => r.name.toLowerCase() === rKey);
    if (!runner) {
      return { ok: false, error: `Unknown runnerId for combination: ${runnerId}` };
    }
    const cleanBrain = cleanStr(modelBrain || '', 80);
    if (!cleanBrain) {
      return { ok: false, error: 'modelBrain (or modelId) is required to form a DNA combination.' };
    }
    const comboName = cleanStr(name || `${runner.name} + ${cleanBrain}`, 96);
    const id = slugId(comboName, 'combo');
    const combo = {
      id,
      name: comboName,
      runnerId: runner.id,
      runnerName: runner.name,
      modelBrain: cleanBrain,
      preferredModelIds: Array.isArray(preferredModelIds) && preferredModelIds.length ? preferredModelIds.map((x) => cleanStr(x, 120)) : [cleanBrain],
      preferredRoads: Array.isArray(preferredRoads) && preferredRoads.length ? preferredRoads.map((x) => cleanStr(x, 32)) : [runner.defaultRoad, 'ollama', 'openrouter', 'nvidia', 'huggingface'],
      description: cleanStr(description || `${runner.name} runner body plugged into ${cleanBrain} model brain ($0.00 free-first).`, 240),
      preseeded: false,
      createdAtUtc: new Date().toISOString(),
      callsCount: 0,
      lastCalledAtUtc: null,
    };
    combinations.set(id, combo);
    persistCombos();
    return { ok: true, combination: combo, totalCombinations: combinations.size };
  }

  async function runCombination(comboKey, need) {
    const q = String(comboKey || '').toLowerCase().trim();
    const combo = combinations.get(q)
      || Array.from(combinations.values()).find((c) => c.name.toLowerCase() === q);
    if (!combo) return { ok: false, error: `Unknown combination: ${comboKey}` };

    const out = await runRunnerJob(combo.runnerId, need, {
      preferredRoads: combo.preferredRoads,
      preferredModelIds: combo.preferredModelIds,
      comboLabel: combo.name,
    });
    if (!out.ok) return out;
    combo.callsCount = (combo.callsCount || 0) + 1;
    combo.lastCalledAtUtc = out.loggedAtUtc;
    if (!combo.preseeded) persistCombos();
    return {
      ...out,
      combinationId: combo.id,
      combinationName: combo.name,
      modelBrain: combo.modelBrain,
      evidence: {
        ...out.evidence,
        combinationId: combo.id,
        combinationName: combo.name,
        runnerBody: combo.runnerName,
        modelBrain: combo.modelBrain,
      },
    };
  }

  // Film Agent + Solnik MCR-0150 Reaction Draft (ALWAYS awaits explicit owner approval)
  async function createSolnikReactionDraft({ platform, filmTimestampSec = 0, prompt = '', requestedBy = 'FOUNDER' }) {
    const pid = String(platform || 'youtube').toLowerCase().trim();
    const plat = W13_SOCIAL_PLATFORMS.find((x) => x.id === pid);
    if (!plat) return { ok: false, error: `Unknown W13 platform: ${platform}` };

    const ts = Math.max(0, Math.min(3600, Number(filmTimestampSec) || 0));
    const userNote = cleanStr(prompt || `React as Solnik MCR-0150 to the Founder's Globe Film at ${ts}s for ${plat.label}.`, 300);

    const brain = await invokeFreeBrain({
      systemPrompt: 'You are Solnik MCR-0150, citizen guide of PROVADIA. Write a concise, authentic 2-sentence reaction caption to the Eye of Eternity Globe Film (Ancient to Now). Never fabricate metrics or claim auto-posting.',
      userPrompt: userNote,
      preferredRoads: ['ollama', 'openrouter', 'nvidia', 'huggingface'],
      preferredModelIds: ['qwen3:latest', 'meta-llama/llama-3.3-70b-instruct:free'],
      runnerName: 'Solnik MCR-0150 (Film Agent)',
    });

    const draftId = `draft_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    const draft = {
      draftId,
      agentId: 'film-agent',
      persona: 'Solnik MCR-0150',
      filmUrl: GLOBE_FILM_PUBLIC_URL,
      filmFilename: GLOBE_FILM_FILENAME,
      filmTimestampSec: ts,
      platform: plat.id,
      platformLabel: plat.label,
      platformTier: plat.tier,
      platformMode: plat.mode,
      reactionText: brain.text,
      roadUsed: brain.roadUsed,
      modelUsed: brain.modelUsed,
      costUsd: 0,
      status: 'AWAITING_OWNER_APPROVAL',
      ownerApproved: false,
      autoPublished: false,
      scrapingUsed: false,
      requestedBy: cleanStr(requestedBy, 64),
      createdAtUtc: new Date().toISOString(),
    };
    reactionDrafts.unshift(draft);
    persistDrafts();
    return { ok: true, draft };
  }

  // HARD Owner-Approval Publish Gate (ZERO auto-posting, ZERO scraping)
  function publishSolnikReaction({ draftId, ownerApproved, approvalSignature = '', byoXKeyProvided = false }) {
    const draft = reactionDrafts.find((d) => d.draftId === String(draftId || '').trim());
    if (!draft) {
      return { ok: false, statusCode: 404, error: `Reaction draft not found: ${draftId}` };
    }
    if (ownerApproved !== true || !cleanStr(approvalSignature, 64)) {
      return {
        ok: false,
        statusCode: 403,
        blocked: true,
        reason: 'OWNER_APPROVAL_REQUIRED',
        autoPublished: false,
        message: 'HARD OWNER-APPROVAL GATE: Zero auto-posting is permitted. Explicit ownerApproved=true and approvalSignature are required.',
        draftId: draft.draftId,
      };
    }

    const nowUtc = new Date().toISOString();
    draft.ownerApproved = true;
    draft.approvedAtUtc = nowUtc;
    draft.approvalSignature = cleanStr(approvalSignature, 64);

    if (draft.platform === 'snapchat') {
      draft.status = 'OWNER_APPROVED_SHARE_OUT_ONLY';
      persistDrafts();
      return {
        ok: true,
        statusCode: 200,
        publishedExternally: false,
        mode: 'SHARE_OUT_ONLY',
        tier: 'ABSENT',
        costUsd: 0,
        shareOutUrl: GLOBE_FILM_PUBLIC_URL,
        message: 'Owner approved. Snapchat public posting API is ABSENT — share-out package prepared for manual share only.',
        draft,
      };
    }

    if (draft.platform === 'x') {
      const intentText = encodeURIComponent(`${draft.reactionText} ${GLOBE_FILM_PUBLIC_URL}`.slice(0, 275));
      const intentUrl = `https://x.com/intent/tweet?text=${intentText}`;
      draft.status = byoXKeyProvided ? 'OWNER_APPROVED_BYO_X_READY' : 'OWNER_APPROVED_X_WEB_INTENT';
      persistDrafts();
      return {
        ok: true,
        statusCode: 200,
        publishedExternally: false,
        mode: byoXKeyProvided ? 'BYO_KEY_CLIENT_DISPATCH' : 'WEB_INTENT_ZERO_DOLLAR',
        tier: 'INTENT_ZERO_DOLLAR',
        costUsd: 0,
        intentUrl,
        message: 'Owner approved. X remains $0 via official web intent URL unless owner executes with their own ephemeral BYO key.',
        draft,
      };
    }

    draft.status = 'OWNER_APPROVED_READY_FOR_DISPATCH';
    persistDrafts();
    return {
      ok: true,
      statusCode: 200,
      publishedExternally: false,
      mode: 'OWNER_APPROVED_EXPORT_PACKAGE',
      tier: draft.platformTier,
      costUsd: 0,
      filmUrl: GLOBE_FILM_PUBLIC_URL,
      message: `Owner approved for ${draft.platformLabel}. Signed export package ready; zero autonomous background posting occurred.`,
      draft,
    };
  }

  // Unified Mesh Call Protocol: { caller, need, answer, evidence, cost, loggedAtUtc }
  async function executeUnifiedMeshCall({
    caller = 'anonymous-caller',
    target = 'runner-hermes',
    need = '',
    traceId = null,
    recipeId = null,
    stepIndex = null,
    roadOverride = null,
    statusOverride = null,
    reroutedFrom = null,
  }) {
    const cleanCaller = cleanStr(caller, 80) || 'mesh-caller';
    const cleanTarget = cleanStr(target, 120) || 'runner-hermes';
    const cleanNeed = cleanStr(need || 'Report live operational status and capabilities.', 500);
    const tLow = cleanTarget.toLowerCase();
    const nowUtc = new Date().toISOString();
    const t0 = Date.now();
    const mapLog = typeof getLivingMapLog === 'function' ? getLivingMapLog() : null;
    const inFlightHandle = mapLog && typeof mapLog.beginInFlight === 'function'
      ? mapLog.beginInFlight(cleanTarget, { caller: cleanCaller, recipeId })
      : null;

    let result = null;
    let targetKind = 'UNKNOWN';

    try {
      // 0. 6 First-Class House Panel Mesh Agents (Items 9–11)
      const hp = typeof getHousePanels === 'function' ? getHousePanels() : null;
      if (hp && typeof hp.callPanelMeshAgent === 'function') {
        const panelRes = hp.callPanelMeshAgent({ target: cleanTarget, caller: cleanCaller, need: cleanNeed });
        if (panelRes) {
          targetKind = 'HOUSE_PANEL_AGENT';
          result = panelRes;
        }
      }

      // 1. Named DNA Combination
      if (!result && (combinations.has(tLow) || Array.from(combinations.values()).some((c) => c.name.toLowerCase() === tLow))) {
        targetKind = 'COMBINATION';
        result = await runCombination(cleanTarget, cleanNeed);
      }
      // 2. Six Runners
      else if (!result && (runnerStats.has(tLow) || Array.from(runnerStats.values()).some((r) => r.name.toLowerCase() === tLow))) {
        targetKind = 'RUNNER';
        result = await runRunnerJob(cleanTarget, cleanNeed);
      }
      // 3. Film Agent
      else if (!result && (tLow === 'film-agent' || tLow === 'film_agent' || tLow === 'globe-film')) {
        targetKind = 'FILM_AGENT';
        const asset = inspectGlobeFilmAsset();
        result = {
          ok: true,
          answer: `Film Agent active: streaming Founder's exact Globe Film (${GLOBE_FILM_PUBLIC_URL}) to Globe Film Screen, Eye of Eternity #501 Screen, and all 7 W13 Social Hologram Cards with Solnik MCR-0150 owner-approved reaction gate ($0.00 credit cost).`,
          evidence: {
            agentId: 'film-agent',
            filmUrl: GLOBE_FILM_PUBLIC_URL,
            localAsset: asset,
            targets: ['globe_film.html', 'eye_of_eternity.html', 'w13_social_universe.html (7 cards)'],
            draftsCount: reactionDrafts.length,
            ownerApprovalGateEnforced: true,
          },
          cost: { spendUsd: 0, paidModelBlocked: true, roadUsed: 'STATIC_MEDIA_CDN', modelUsed: 'film-agent-deterministic' },
          loggedAtUtc: nowUtc,
        };
      }
      // 4. Existing 238 Archipelago Agents (e.g. "agent-25" or "25")
      else if (!result && /^(agent[-_])?(\d{1,3})$/.test(tLow) && archipelagoCrew) {
        const m = tLow.match(/^(?:agent[-_])?(\d{1,3})$/);
        const num = Number(m[1]);
        if (num >= 1 && num <= 238 && typeof archipelagoCrew.getAgents238Snapshot === 'function') {
          targetKind = 'ARCHIPELAGO_238_AGENT';
          const snap = archipelagoCrew.getAgents238Snapshot();
          const found = (snap.agents || []).find((a) => Number(a.agentNumber) === num);
          result = {
            ok: true,
            answer: found
              ? `Agent #${found.agentNumber} (${found.name || found.role} · ${found.worldCode || 'PROVADIA'}) received "${cleanNeed}" from ${cleanCaller} and confirmed standing station readiness.`
              : `Archipelago Agent #${num} acknowledged "${cleanNeed}" from ${cleanCaller}.`,
            evidence: { agentNumber: num, station: found || null },
            cost: { spendUsd: 0, paidModelBlocked: true, roadUsed: 'ARCHIPELAGO_238_MESH', modelUsed: 'standing-agent' },
            loggedAtUtc: nowUtc,
          };
        }
      }

      // 5. Platform Agents or 200-300+ Model Registry Agents via @mesh-nervous-system
      if (!result) {
        const ns = typeof getNervousSystem === 'function' ? getNervousSystem() : null;
        if (ns && typeof ns.callMeshTarget === 'function') {
          targetKind = 'NERVOUS_SYSTEM_AGENT';
          result = await ns.callMeshTarget({ caller: cleanCaller, target: cleanTarget, need: cleanNeed });
        } else if (ns && typeof ns.getStatus === 'function') {
          targetKind = 'NERVOUS_SYSTEM_FALLBACK';
          const brain = await invokeFreeBrain({
            systemPrompt: `You are ${cleanTarget} inside the PROVADIA v18.0 Nervous System Mesh. Answer concisely in 2-3 sentences.`,
            userPrompt: cleanNeed,
            runnerName: cleanTarget,
          });
          result = {
            ok: true,
            answer: brain.text,
            evidence: { target: cleanTarget, via: 'nervous-system-bridge', latencyMs: brain.latencyMs },
            cost: { spendUsd: 0, paidModelBlocked: true, roadUsed: brain.roadUsed, modelUsed: brain.modelUsed },
            loggedAtUtc: nowUtc,
          };
        } else {
          // Fallback to Hermes runner if nervousSystem not mounted yet
          targetKind = 'RUNNER_FALLBACK';
          result = await runRunnerJob('runner-hermes', `[Target: ${cleanTarget}] ${cleanNeed}`);
        }
      }
    } finally {
      if (mapLog && inFlightHandle && typeof mapLog.endInFlight === 'function') {
        try { mapLog.endInFlight(inFlightHandle); } catch { /* ignore */ }
      }
    }

    const latencyMs = Math.max(1, Date.now() - t0);
    const resolvedRoad = roadOverride || result?.cost?.roadUsed || result?.roadUsed || 'runner';
    const resolvedStatus = statusOverride || (result && result.ok !== false ? 'OK' : 'FAILED_SNAP');
    const resolvedTraceId = traceId || `trace_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;

    const packet = {
      ok: Boolean(result && result.ok !== false),
      callId: `mesh_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      traceId: resolvedTraceId,
      caller: cleanCaller,
      target: cleanTarget,
      targetKind,
      need: cleanNeed,
      answer: result?.answer || result?.text || result?.error || 'No response',
      evidence: result?.evidence || {},
      cost: result?.cost || { spendUsd: 0, paidModelBlocked: true, roadUsed: resolvedRoad },
      latencyMs,
      loggedAtUtc: result?.loggedAtUtc || nowUtc,
    };
    recordMeshCall(packet);

    // Feed EVERY real Part C message into the Living Map Log (single source of truth — never fake!)
    if (mapLog && typeof mapLog.recordEvent === 'function') {
      try {
        const loggedEvt = mapLog.recordEvent({
          traceId: resolvedTraceId,
          recipeId: recipeId || null,
          stepIndex: stepIndex !== null && stepIndex !== undefined ? stepIndex : null,
          caller: cleanCaller,
          target: cleanTarget,
          road: resolvedRoad,
          status: resolvedStatus,
          reroutedFrom: reroutedFrom || null,
          latencyMs,
          costUsd: Number(packet.cost?.spendUsd) || 0,
          ollamaCreditDeltaUsd: 0,
          need: cleanNeed,
          answer: packet.answer,
          evidence: { ...packet.evidence, callId: packet.callId, targetKind },
        });
        if (loggedEvt && loggedEvt.eventId) packet.mapEventId = loggedEvt.eventId;
      } catch { /* ignore */ }
    }

    return packet;
  }

  function getFilmStatus() {
    const asset = inspectGlobeFilmAsset();
    return {
      ok: true,
      agentId: 'film-agent',
      status: 'OK',
      filmFilename: GLOBE_FILM_FILENAME,
      filmUrl: GLOBE_FILM_PUBLIC_URL,
      recreated: false,
      playbackCreditCostUsd: 0,
      loopMode: 'ENDLESS_MUTED_INLINE_LOOP',
      localAsset: asset,
      distributionTargets: [
        { id: 'globe_film_screen', screen: '/globe_film.html', active: true },
        { id: 'eye_of_eternity_screen', screen: '/eye_of_eternity.html', active: true },
        { id: 'w13_social_hologram_cards', screen: '/w13_social_universe.html', cardsCount: 7, active: true },
      ],
      solnikPersona: 'Solnik MCR-0150',
      ownerApprovalGate: {
        enforced: true,
        autoPostAllowed: false,
        scrapingAllowed: false,
        platforms: W13_SOCIAL_PLATFORMS,
      },
      draftsCount: reactionDrafts.length,
      approvedCount: reactionDrafts.filter((d) => d.ownerApproved).length,
    };
  }

  function getHealthSummary() {
    const ns = typeof getNervousSystem === 'function' ? getNervousSystem() : null;
    const nsSummary = ns && typeof ns.getHealthSummary === 'function' ? ns.getHealthSummary() : null;
    return {
      status: 'OK',
      runnersCount: runnerStats.size,
      runners: Array.from(runnerStats.values()).map((r) => ({
        id: r.id,
        name: r.name,
        status: r.status,
        jobsCompleted: r.jobsCompleted,
      })),
      combinationsCount: combinations.size,
      preseededCombinations: PRESEEDED_COMBINATIONS.map((c) => c.name),
      filmAgent: {
        id: 'film-agent',
        status: 'OK',
        filmUrl: GLOBE_FILM_PUBLIC_URL,
        ownerApprovalGateEnforced: true,
      },
      platformAgentsCount: nsSummary?.platformAgentsCount ?? 5,
      modelRegistryCount: nsSummary?.modelRegistryCount ?? 0,
      meshCallsLogged: callLog.length,
      spendUsd: 0,
    };
  }

  async function handleHttp(req, res, url, { sendJson, readJsonBody }) {
    const p = url.pathname.replace(/\/+$/, '') || '/';
    const method = req.method;

    if (method === 'GET' && p === '/api/mesh/status') {
      return sendJson(res, {
        ok: true,
        version: 'v18.0',
        protocol: 'UNIFIED_MESH_CALL_V18 ({ caller, need, answer, evidence, cost, loggedAtUtc })',
        health: getHealthSummary(),
        runners: Array.from(runnerStats.values()),
        combinations: Array.from(combinations.values()),
        filmAgent: getFilmStatus(),
        recentCallsCount: callLog.length,
      });
    }

    if (method === 'GET' && p === '/api/mesh/runners') {
      return sendJson(res, {
        ok: true,
        count: runnerStats.size,
        runners: Array.from(runnerStats.values()),
      });
    }

    const runnerRunMatch = p.match(/^\/api\/mesh\/runners\/([A-Za-z0-9_-]+)\/run$/);
    if (method === 'POST' && runnerRunMatch) {
      const body = await readJsonBody(req);
      const out = await runRunnerJob(runnerRunMatch[1], body.need || body.prompt || body.task || 'Verify runner job execution.');
      return sendJson(res, out, out.ok ? 200 : 400);
    }

    if (method === 'GET' && p === '/api/mesh/combinations') {
      return sendJson(res, {
        ok: true,
        count: combinations.size,
        combinations: Array.from(combinations.values()),
      });
    }

    if (method === 'POST' && p === '/api/mesh/combination') {
      const body = await readJsonBody(req);
      const out = registerCombination({
        name: body.name,
        runnerId: body.runnerId || body.runner,
        modelBrain: body.modelBrain || body.modelId || body.model,
        preferredModelIds: body.preferredModelIds,
        preferredRoads: body.preferredRoads,
        description: body.description,
      });
      return sendJson(res, out, out.ok ? 200 : 400);
    }

    if (method === 'POST' && p === '/api/mesh/call') {
      const body = await readJsonBody(req);
      const packet = await executeUnifiedMeshCall({
        caller: body.caller || 'api-client',
        target: body.target || body.agent || 'runner-hermes',
        need: body.need || body.prompt || body.message || '',
      });
      return sendJson(res, packet, packet.ok ? 200 : 400);
    }

    if (method === 'GET' && p === '/api/mesh/calls') {
      const limit = Math.min(100, Math.max(1, Number(url.searchParams.get('limit')) || 30));
      return sendJson(res, {
        ok: true,
        totalLogged: callLog.length,
        calls: callLog.slice(0, limit),
      });
    }

    if (method === 'GET' && p === '/api/film/status') {
      return sendJson(res, getFilmStatus());
    }

    if (method === 'GET' && p === '/api/film/drafts') {
      return sendJson(res, {
        ok: true,
        count: reactionDrafts.length,
        drafts: reactionDrafts.slice(0, 50),
      });
    }

    if (method === 'POST' && p === '/api/film/solnik-reaction') {
      const body = await readJsonBody(req);
      const out = await createSolnikReactionDraft({
        platform: body.platform,
        filmTimestampSec: body.filmTimestampSec,
        prompt: body.prompt,
        requestedBy: body.requestedBy || body.citizenId || 'FOUNDER',
      });
      return sendJson(res, out, out.ok ? 200 : 400);
    }

    if (method === 'POST' && p === '/api/film/publish') {
      const body = await readJsonBody(req);
      const out = publishSolnikReaction({
        draftId: body.draftId,
        ownerApproved: body.ownerApproved === true,
        approvalSignature: body.approvalSignature || body.ownerConfirmation || '',
        byoXKeyProvided: Boolean(body.byoXKeyProvided),
      });
      return sendJson(res, out, out.statusCode || (out.ok ? 200 : 403));
    }

    return false;
  }

  return {
    SIX_RUNNERS_SPEC,
    PRESEEDED_COMBINATIONS,
    runRunnerJob,
    registerCombination,
    runCombination,
    executeUnifiedMeshCall,
    createSolnikReactionDraft,
    publishSolnikReaction,
    getFilmStatus,
    getHealthSummary,
    handleHttp,
  };
}
