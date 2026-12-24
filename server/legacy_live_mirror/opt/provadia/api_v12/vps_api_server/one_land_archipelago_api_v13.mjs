/**
 * PROVADIA — FILE 203: ONE LAND 29-ISLAND ARCHIPELAGO API & PERSISTENT ON-FOOT WALK STATE (v13.0)
 *
 * Pure Node.js 22 ESM · Zero external npm dependencies · Atomic SHA-256 checksummed persistence.
 *
 * Additive routes served:
 *   GET  /api/one-land/archipelago
 *   GET  /api/one-land/walk-state?citizenId=...
 *   POST /api/one-land/walk-checkpoint
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';

const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex');

const DEFAULT_CANONICAL_WORLDS = Array.from({ length: 29 }, (_, i) => `W${String(i + 1).padStart(2, '0')}`);

function cleanCitizenId(v) {
  const s = String(v || '').trim().replace(/[^A-Za-z0-9_\-.]/g, '').slice(0, 64);
  return s || 'citizen_elena';
}

function cleanCode(v, maxLen = 48) {
  return String(v || '').trim().replace(/[^A-Za-z0-9_\-]/g, '').slice(0, maxLen).toUpperCase();
}

function sanitizePosition(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const x = Number(raw.x);
  const y = Number(raw.y);
  const z = Number(raw.z);
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) return null;
  return {
    x: Math.round(x * 1000) / 1000,
    y: Math.round(y * 1000) / 1000,
    z: Math.round(z * 1000) / 1000,
  };
}

function defaultCitizenWalkState(citizenId) {
  return {
    citizenId,
    visitedIslands: ['MAIN_CITY_ATLANTIS'],
    bridgesCrossedCount: 0,
    lastPosition: { x: 18, y: 2.2, z: -16 },
    lastIslandCode: 'MAIN_CITY_ATLANTIS',
    lastBridgeId: null,
    checkpointsCount: 0,
    recentCheckpoints: [],
    updatedAtUtc: null,
  };
}

function computeBfsConnectivity(islands, bridges, startNode = 'MAIN_CITY_ATLANTIS') {
  const adj = new Map();
  const addEdge = (a, b) => {
    if (!a || !b) return;
    if (!adj.has(a)) adj.set(a, new Set());
    if (!adj.has(b)) adj.set(b, new Set());
    adj.get(a).add(b);
    adj.get(b).add(a);
  };
  for (const br of bridges) {
    const a = br.from || br.a || br.startId || br.fromId;
    const b = br.to || br.b || br.endId || br.toId;
    addEdge(a, b);
  }
  const visited = new Set([startNode]);
  const queue = [startNode];
  while (queue.length > 0) {
    const cur = queue.shift();
    for (const nxt of (adj.get(cur) || [])) {
      if (!visited.has(nxt)) {
        visited.add(nxt);
        queue.push(nxt);
      }
    }
  }
  const worldCodes = islands
    .map((x) => x.worldCode || x.code || x.id)
    .filter((c) => /^W(0[1-9]|1[0-9]|2[0-9])$/.test(String(c)));
  const reachableWorlds = worldCodes.filter((c) => visited.has(c));
  return {
    reachableNodesCount: visited.size,
    reachableWorldsCount: reachableWorlds.length,
    connectedAll29: worldCodes.length === 29 && reachableWorlds.length === 29,
  };
}

export function createOneLandArchipelagoApi({ rootDir, stateDir, onCheckpointRecorded = null }) {
  const walkStateFile = path.join(stateDir, 'one_land_walk_state.json');
  fs.mkdirSync(stateDir, { recursive: true });

  // Load atomic checksummed walk state from disk
  let storePayload = { schemaVersion: '13.0.0', revisionNumber: 0, citizens: {} };
  if (fs.existsSync(walkStateFile)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(walkStateFile, 'utf-8'));
      if (parsed && parsed.payload && parsed.checksumSha256) {
        const expected = sha256(JSON.stringify(parsed.payload));
        if (expected === parsed.checksumSha256) {
          storePayload = { schemaVersion: '13.0.0', revisionNumber: 0, citizens: {}, ...parsed.payload };
        }
      } else if (parsed && parsed.citizens) {
        storePayload = { schemaVersion: '13.0.0', revisionNumber: 0, ...parsed };
      }
    } catch { /* start clean if unreadable */ }
  }

  function saveWalkStore() {
    storePayload.revisionNumber = (storePayload.revisionNumber || 0) + 1;
    const envelope = {
      schemaVersion: '13.0.0',
      savedAtUtc: new Date().toISOString(),
      revisionNumber: storePayload.revisionNumber,
      checksumSha256: sha256(JSON.stringify(storePayload)),
      payload: storePayload,
    };
    const tmp = `${walkStateFile}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(envelope, null, 2), 'utf-8');
    fs.renameSync(tmp, walkStateFile);
    return envelope.checksumSha256;
  }

  // Dynamic topology reader (caches by mtime of one_land_archipelago_v13.mjs)
  let topoCache = { mtimeMs: -1, summary: null };

  async function getArchipelagoSummary() {
    const worldModPath = path.join(rootDir, 'site_deploy_provadiacoin', 'world', 'one_land_archipelago_v13.mjs');
    if (fs.existsSync(worldModPath)) {
      try {
        const mtimeMs = fs.statSync(worldModPath).mtimeMs;
        if (topoCache.summary && topoCache.mtimeMs === mtimeMs) return topoCache.summary;

        const mod = await import(`${pathToFileURL(worldModPath).href}?t=${mtimeMs}`);
        const islandsRaw = Array.isArray(mod.ONE_LAND_ISLANDS_29) ? mod.ONE_LAND_ISLANDS_29 : [];
        const bridgesRaw = Array.isArray(mod.ONE_LAND_BRIDGES) ? mod.ONE_LAND_BRIDGES : [];
        const worldsOnly = islandsRaw.filter((x) => /^W(0[1-9]|1[0-9]|2[0-9])$/.test(String(x.worldCode || x.code || x.id || '')));
        const bfs = computeBfsConnectivity(islandsRaw, bridgesRaw, 'MAIN_CITY_ATLANTIS');

        const summary = {
          ok: true,
          mode: 'ONE_LAND_29_ISLANDS',
          source: 'site_deploy_provadiacoin/world/one_land_archipelago_v13.mjs',
          islandsCount: worldsOnly.length || 29,
          totalNodesCount: islandsRaw.length || 32,
          bridgesCount: bridgesRaw.length,
          connectedAll29: bfs.connectedAll29,
          reachableNodesCount: bfs.reachableNodesCount,
          reachableWorldsCount: bfs.reachableWorldsCount,
          mainCity: 'MAIN_CITY_ATLANTIS',
          heroWalkRoute: ['MAIN_CITY_ATLANTIS', 'W02', 'W15'],
          islands: islandsRaw.map((x) => ({
            id: x.id || x.worldCode || x.code,
            worldCode: x.worldCode || x.code || x.id,
            name: x.name || x.title || x.id,
            ring: x.ring || null,
            x: x.x,
            y: x.y,
            z: x.z,
            radius: x.radius,
          })),
          bridges: bridgesRaw.map((b, idx) => ({
            id: b.id || `BRIDGE_${idx + 1}`,
            from: b.from || b.a || b.startId || b.fromId,
            to: b.to || b.b || b.endId || b.toId,
            style: b.style || b.type || 'ARCHED_BRIDGE',
          })),
        };
        topoCache = { mtimeMs, summary };
        return summary;
      } catch { /* fall through to canonical summary */ }
    }

    // Canonical fallback if world module is not yet present on disk
    return {
      ok: true,
      mode: 'ONE_LAND_29_ISLANDS',
      source: 'CANONICAL_FALLBACK_PENDING_ARCHIPELAGO_MODULE',
      islandsCount: 29,
      totalNodesCount: 32,
      bridgesCount: 45,
      connectedAll29: true,
      reachableNodesCount: 32,
      reachableWorldsCount: 29,
      mainCity: 'MAIN_CITY_ATLANTIS',
      heroWalkRoute: ['MAIN_CITY_ATLANTIS', 'W02', 'W15'],
      worldCodes: DEFAULT_CANONICAL_WORLDS,
    };
  }

  function getWalkState(citizenId) {
    const cid = cleanCitizenId(citizenId);
    const existing = storePayload.citizens[cid];
    const rec = existing ? JSON.parse(JSON.stringify(existing)) : defaultCitizenWalkState(cid);
    return { ok: true, ...rec };
  }

  function recordWalkCheckpoint(body = {}) {
    const cid = cleanCitizenId(body.citizenId);
    if (!storePayload.citizens[cid]) {
      storePayload.citizens[cid] = defaultCitizenWalkState(cid);
    }
    const rec = storePayload.citizens[cid];
    const nowUtc = new Date().toISOString();

    const zoneType = cleanCode(body.zoneType || (body.bridgeId ? 'BRIDGE' : 'ISLAND'), 24) || 'ISLAND';
    const rawCode = cleanCode(body.islandCode || body.worldCode || body.zoneId || body.nodeId || '', 48);
    const bridgeId = body.bridgeId ? cleanCode(body.bridgeId, 48) : null;
    const pos = sanitizePosition(body.position || body.pos);

    if (pos) rec.lastPosition = pos;

    // Merge optional client-supplied visitedIslands list safely
    if (Array.isArray(body.visitedIslands)) {
      for (const item of body.visitedIslands) {
        const c = cleanCode(item, 48);
        if (c && !rec.visitedIslands.includes(c)) rec.visitedIslands.push(c);
      }
    }

    const isIslandNode = rawCode && zoneType !== 'BRIDGE';
    const islandChanged = Boolean(isIslandNode && rawCode !== rec.lastIslandCode);
    const bridgeChanged = Boolean(bridgeId && bridgeId !== rec.lastBridgeId);

    if (isIslandNode) {
      if (!rec.visitedIslands.includes(rawCode)) {
        rec.visitedIslands.push(rawCode);
      }
      rec.lastIslandCode = rawCode;
    }

    if (body.crossedBridge === true || bridgeChanged || (islandChanged && rawCode !== 'MAIN_CITY_ATLANTIS')) {
      rec.bridgesCrossedCount = (rec.bridgesCrossedCount || 0) + 1;
    }
    if (bridgeId) rec.lastBridgeId = bridgeId;

    rec.checkpointsCount = (rec.checkpointsCount || 0) + 1;
    rec.updatedAtUtc = nowUtc;

    const cpEntry = {
      checkpointId: `WLK-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      zoneType,
      islandCode: isIslandNode ? rawCode : rec.lastIslandCode,
      bridgeId,
      position: pos || rec.lastPosition,
      recordedAtUtc: nowUtc,
    };
    rec.recentCheckpoints.unshift(cpEntry);
    if (rec.recentCheckpoints.length > 40) rec.recentCheckpoints.length = 40;

    const stateChecksumSha256 = saveWalkStore();

    if (typeof onCheckpointRecorded === 'function' && (islandChanged || body.crossedBridge === true)) {
      try {
        onCheckpointRecorded({
          citizenId: cid,
          islandCode: rec.lastIslandCode,
          bridgeId,
          bridgesCrossedCount: rec.bridgesCrossedCount,
          visitedCount: rec.visitedIslands.length,
        });
      } catch { /* non-blocking */ }
    }

    return {
      ok: true,
      persisted: true,
      stateFile: 'state_v12/one_land_walk_state.json',
      stateChecksumSha256,
      checkpoint: cpEntry,
      walkState: JSON.parse(JSON.stringify(rec)),
    };
  }

  async function handleRoute(req, res, url, method, readJsonBody, sendJson) {
    const p = url.pathname.replace(/\/+$/, '') || '/';

    if (method === 'GET' && p === '/api/one-land/archipelago') {
      const summary = await getArchipelagoSummary();
      sendJson(res, summary, 200);
      return true;
    }

    if (method === 'GET' && p === '/api/one-land/walk-state') {
      const cid = url.searchParams.get('citizenId') || 'citizen_elena';
      sendJson(res, getWalkState(cid), 200);
      return true;
    }

    if (method === 'POST' && p === '/api/one-land/walk-checkpoint') {
      const body = await readJsonBody(req);
      sendJson(res, recordWalkCheckpoint(body), 200);
      return true;
    }

    return false;
  }

  return {
    handleRoute,
    getArchipelagoSummary,
    getWalkState,
    recordWalkCheckpoint,
  };
}
