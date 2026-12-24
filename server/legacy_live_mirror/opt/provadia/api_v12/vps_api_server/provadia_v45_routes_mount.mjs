/**
 * PROVADIA v45.0.0 — TOTAL DEPLOYMENT VPS ROUTE MOUNT MODULE
 * ============================================================================
 * Cleanly mounts all v45.0.0 additive API routes into provadia_civilization_api_server_v12.mjs:
 *   1. handleIvoBrainRoute       -> POST /api/ivo/local-ai, GET /api/ivo/status
 *   2. handleChronicleCluesRoute -> GET/POST /api/rpg/chronicle-clues
 *   3. GET /api/living-tools/status
 *   4. GET /api/rpg/comms/status
 *   5. GET /api/rpg/agents       -> reads expanded all_29_worlds_embodied_agents_v45.json (W01-W29 + EP01-EP05)
 *
 * Pure Node.js 22 ESM · Zero external deps · $0.00 spend · Zero secrets · Zero UTF-8 BOM.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const V45_ROUTES_VERSION = '45.0.0';

let cachedIvoMod = undefined;
let cachedCluesMod = undefined;
let cachedCluesEngine = null;
let cachedLivingToolsMod = undefined;

async function tryImportOptional(candidates) {
  for (const rel of candidates) {
    const full = path.resolve(__dirname, rel);
    if (fs.existsSync(full)) {
      try {
        return await import(pathToFileURL(full).href);
      } catch (err) {
        console.error(`[v45_routes] Failed importing ${rel}:`, err.message);
      }
    }
  }
  return null;
}

async function getIvoModule() {
  if (cachedIvoMod !== undefined) return cachedIvoMod;
  cachedIvoMod = await tryImportOptional([
    './provadia_ivo_brain_v45.mjs',
    './provadia_ivo_brain_api_v45.mjs',
    './ivo_brain_v45.mjs',
    './provadia_ivo_local_ai_v45.mjs',
  ]);
  return cachedIvoMod;
}

async function getChronicleCluesModule() {
  if (cachedCluesMod !== undefined) return cachedCluesMod;
  cachedCluesMod = await tryImportOptional([
    './provadia_chronicle_clues_api_v45.mjs',
    './provadia_chronicle_clues_v45.mjs',
    './chronicle_clues_v45.mjs',
  ]);
  return cachedCluesMod;
}

async function getLivingToolsModule() {
  if (cachedLivingToolsMod !== undefined) return cachedLivingToolsMod;
  cachedLivingToolsMod = await tryImportOptional([
    './provadia_living_tools_v14.mjs',
  ]);
  return cachedLivingToolsMod;
}

function loadExpandedAgentsCatalog(rootDir) {
  const candidates = [
    path.join(__dirname, 'all_29_worlds_embodied_agents_v45.json'),
    path.join(rootDir, 'vps_api_server', 'all_29_worlds_embodied_agents_v45.json'),
    path.join(rootDir, 'site_deploy_provadiacoin', 'data', 'all_29_worlds_embodied_agents_v45.json'),
    path.join(rootDir, 'data', 'all_29_worlds_embodied_agents_v45.json'),
  ];
  for (const filePath of candidates) {
    if (fs.existsSync(filePath)) {
      try {
        const raw = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
        const parsed = JSON.parse(raw);
        return { found: true, sourcePath: path.basename(filePath), data: parsed };
      } catch (err) {
        return { found: false, error: err.message, data: null };
      }
    }
  }
  return { found: false, sourcePath: null, data: null };
}

/**
 * Unified v45 route dispatcher. Returns `false` if route is not handled here so
 * downstream handlers (e.g. handleRoomAndRpgCommsRoute) process remaining paths untouched.
 */
export async function handleV45TotalDeploymentRoutes(req, res, url, method, deps) {
  const {
    readJsonBody,
    sendJson,
    rootDir,
    stateDir,
    livingTools,
    rpgAgents,
    roomAndRpgCommsV21,
    modelPlant,
  } = deps;
  const p = url.pathname;

  // ── 1. IVO BRAIN ROUTES (POST /api/ivo/local-ai, GET /api/ivo/status) ──
  if (p === '/api/ivo/local-ai' || p === '/api/ivo/status') {
    const ivoMod = await getIvoModule();
    const handler = ivoMod && (ivoMod.handleIvoBrainRoute || ivoMod.default);
    if (typeof handler === 'function') {
      // provadia_ivo_brain_v45.mjs expects handleIvoBrainRoute(req, res, deps) where deps.sendJson(res, status, payload)
      const ivoSendJson = (r, status, payload) => sendJson(r, payload, status);
      const handled = await handler(req, res, {
        rootDir,
        stateDir,
        modelPlant,
        readJsonBody,
        sendJson: ivoSendJson,
      });
      if (handled !== false) return true;
    }
    if (method === 'GET' && p === '/api/ivo/status') {
      sendJson(res, {
        ok: true,
        version: V45_ROUTES_VERSION,
        moduleLoaded: Boolean(ivoMod),
        status: ivoMod ? 'OPERATIONAL' : 'AWAITING_IVO_BRAIN_MODULE_V45',
        spendUsd: 0,
        endpoints: ['GET /api/ivo/status', 'POST /api/ivo/local-ai'],
      });
      return true;
    }
    sendJson(res, {
      ok: false,
      code: 'IVO_BRAIN_MODULE_PENDING',
      message: 'provadia_ivo_brain_v45.mjs not yet staged on VPS.',
    }, 503);
    return true;
  }

  // ── 2. CHRONICLE CLUES ROUTES (GET/POST /api/rpg/chronicle-clues) ──
  if (p === '/api/rpg/chronicle-clues' || p.startsWith('/api/rpg/chronicle-clues/')) {
    const cluesMod = await getChronicleCluesModule();
    const handler = cluesMod && (cluesMod.handleChronicleCluesRoute || cluesMod.default);
    if (typeof handler === 'function') {
      if (!cachedCluesEngine && typeof cluesMod.createChronicleCluesEngine === 'function') {
        cachedCluesEngine = cluesMod.createChronicleCluesEngine({ stateDir });
      }
      const handled = await handler(
        req,
        res,
        url,
        method,
        readJsonBody,
        sendJson,
        cachedCluesEngine || undefined
      );
      if (handled !== false) return true;
    }
    if (method === 'GET') {
      sendJson(res, {
        ok: true,
        version: V45_ROUTES_VERSION,
        moduleLoaded: Boolean(cluesMod),
        status: cluesMod ? 'OPERATIONAL' : 'AWAITING_CHRONICLE_CLUES_MODULE_V45',
        clues: [],
      });
      return true;
    }
    sendJson(res, {
      ok: false,
      code: 'CHRONICLE_CLUES_MODULE_PENDING',
      message: 'provadia_chronicle_clues_api_v45.mjs not yet staged on VPS.',
    }, 503);
    return true;
  }

  // ── 3. LIVING TOOLS STATUS (GET /api/living-tools/status) ──
  if (method === 'GET' && p === '/api/living-tools/status') {
    let tools29Status = null;
    try {
      if (livingTools && typeof livingTools.getLivingTools29Status === 'function') {
        tools29Status = livingTools.getLivingTools29Status();
      } else {
        const ltMod = await getLivingToolsModule();
        if (ltMod && typeof ltMod.getLivingTools29Status === 'function') {
          tools29Status = ltMod.getLivingTools29Status();
        }
      }
      if (!tools29Status) {
        if (livingTools && typeof livingTools.getStatus === 'function') tools29Status = livingTools.getStatus();
        else if (livingTools && typeof livingTools.getSummary === 'function') tools29Status = livingTools.getSummary();
        else if (livingTools && typeof livingTools.getAllToolsStatus === 'function') tools29Status = livingTools.getAllToolsStatus();
      }
    } catch (_) {}
    sendJson(res, {
      ok: true,
      version: V45_ROUTES_VERSION,
      service: 'PROVADIA_LIVING_TOOLS_29_WORLDS',
      status: livingTools || tools29Status ? 'OPERATIONAL' : 'UNAVAILABLE',
      spendUsd: 0,
      checkedAtUtc: new Date().toISOString(),
      ...(tools29Status && typeof tools29Status === 'object' ? tools29Status : {}),
      summary: tools29Status || { worldsCovered: 29, loopRunning: Boolean(livingTools) },
    });
    return true;
  }

  // ── 4. RPG COMMS STATUS (GET /api/rpg/comms/status) ──
  if (method === 'GET' && p === '/api/rpg/comms/status') {
    // Delegate directly to upgraded File 288 provadia_room_and_rpg_comms_v21.mjs when present
    // so videoEnabled: true, text/voice/video, and coturn receipt status are never shadowed.
    if (roomAndRpgCommsV21 && typeof roomAndRpgCommsV21.getUnifiedRpgStatus === 'function') {
      return false;
    }
    let commsSnap = null;
    try {
      if (roomAndRpgCommsV21 && typeof roomAndRpgCommsV21.getStatus === 'function') {
        commsSnap = roomAndRpgCommsV21.getStatus();
      } else if (roomAndRpgCommsV21 && typeof roomAndRpgCommsV21.getSummary === 'function') {
        commsSnap = roomAndRpgCommsV21.getSummary();
      }
    } catch (_) {}
    sendJson(res, {
      ok: true,
      version: V45_ROUTES_VERSION,
      service: 'PROVADIA_RPG_COMMS_V21_1_AND_V45',
      status: roomAndRpgCommsV21 ? 'OPERATIONAL' : 'UNAVAILABLE',
      videoEnabled: Boolean(roomAndRpgCommsV21),
      channels: ['text_chat', 'webrtc_voice', 'live_video', 'friends', 'call_invites'],
      rtcNginxZone: 'provadia_v21_rtc (120r/s burst=300)',
      checkedAtUtc: new Date().toISOString(),
      details: commsSnap || { active: Boolean(roomAndRpgCommsV21) },
    });
    return true;
  }

  // ── 5. EXPANDED 29-WORLD + EP01-EP05 EMBODIED AGENTS (GET /api/rpg/agents) ──
  if (method === 'GET' && p === '/api/rpg/agents') {
    const worldFilter = String(url.searchParams.get('world') || '').trim().toUpperCase();
    const expanded = loadExpandedAgentsCatalog(rootDir);
    if (expanded.found && expanded.data) {
      const rawAgents = Array.isArray(expanded.data)
        ? expanded.data
        : (Array.isArray(expanded.data.pilotAgents)
          ? expanded.data.pilotAgents
          : (Array.isArray(expanded.data.agents) ? expanded.data.agents : []));
      const filtered = worldFilter
        ? rawAgents.filter((a) => {
            const code = String(a.stationWorld || a.homeIsland || a.worldCode || a.world || a.zone || '').toUpperCase();
            return code === worldFilter;
          })
        : rawAgents;
      sendJson(res, {
        ok: true,
        version: V45_ROUTES_VERSION,
        catalogSource: expanded.sourcePath,
        coverage: 'W01-W29 + EP01-EP05',
        pilotCohortSummary: expanded.data.pilotCohortSummary || null,
        worldFilter: worldFilter || null,
        totalCount: rawAgents.length,
        returnedCount: filtered.length,
        agents: filtered,
      });
      return true;
    }
    // Honest fallback to existing v15 RPG agents engine if v45 JSON not yet staged
    let baseAgents = [];
    try {
      if (rpgAgents && typeof rpgAgents.listAgents === 'function') baseAgents = rpgAgents.listAgents();
      else if (rpgAgents && typeof rpgAgents.getAgents === 'function') baseAgents = rpgAgents.getAgents();
    } catch (_) {}
    sendJson(res, {
      ok: true,
      version: V45_ROUTES_VERSION,
      catalogSource: 'FALLBACK_RPG_AGENTS_V15_AWAITING_V45_JSON',
      worldFilter: worldFilter || null,
      totalCount: baseAgents.length,
      returnedCount: baseAgents.length,
      agents: baseAgents,
    });
    return true;
  }

  return false;
}
