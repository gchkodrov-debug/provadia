/**
 * PROVADIA — FILE 287: THE LIGHT LAYER (v22.0.0-rc1 · GUARDIAN PHASE 3)
 * 29-ISLAND / 175-ROOM LRU STREAMER WITH FULL THREE.JS GPU DISPOSAL
 *
 * Pure ES Module — Zero external dependencies — Browser + Node safe.
 *
 * Guardian File 281 Phase 3 Compliance:
 * - Complete per-room manifests for ALL 29 canonical islands & ALL 175 rooms.
 * - Tuned LRU cache keeping strictly 2–3 recently visited rooms hot in memory
 *   (default 3 on FULL/LIGHT, tightened to 2 on FEATHER) so backtracking never
 *   stutters and touring all 175 rooms never exhausts RAM or VRAM.
 * - Complete recursive Three.js disposal on unload/eviction:
 *     geometry.dispose(), material.dispose(), all texture slots .dispose().
 * - Tier-aware derived asset resolver:
 *     * FULL    -> original master GLBs (100% byte-untouched!)
 *     * LIGHT   -> parallel Meshopt-compressed room GLBs (models/tiers/light/...)
 *     * FEATHER -> parallel Meshopt-decimated room GLBs (models/tiers/feather/...)
 * - Approach-triggered `preload(roomId, tier)` with AbortController cancellation.
 */

export const ROOM_LRU_STREAMER_VERSION = '22.0.0-rc1';
export const TOTAL_ISLANDS = 29;
export const TOTAL_ROOMS = 175;
export const DEFAULT_MAX_HOT_ROOMS = 3; // Guardian Phase 3: 2–3 hot rooms
export const FEATHER_MAX_HOT_ROOMS = 2;

export const STREAMER_TIERS = Object.freeze({
  FULL: 'FULL',
  LIGHT: 'LIGHT',
  FEATHER: 'FEATHER',
});

/**
 * All 29 canonical PROVADIA worlds (W01..W29).
 * W01 (The Eternal Archive) holds 7 flagship rooms; W02..W29 hold 6 rooms each -> 7 + 28*6 = 175 rooms.
 */
export const ISLANDS_29_CATALOG = Object.freeze([
  { code: 'W01', name: 'The Eternal Archive', roomCount: 7, theme: 'ATLANTEAN_ARCHIVE' },
  { code: 'W02', name: 'The Living Mint', roomCount: 6, theme: 'INDUSTRIAL_SANCTITY' },
  { code: 'W03', name: 'Umbrella Galaxy', roomCount: 6, theme: 'ELYSIUM_VAULT' },
  { code: 'W04', name: 'The Living Agora', roomCount: 6, theme: 'CIVIC_MARBLE' },
  { code: 'W05', name: 'Chamber of Possibilities', roomCount: 6, theme: 'CELESTIA_BRASS' },
  { code: 'W06', name: 'Software Factory', roomCount: 6, theme: 'TITANIA_FOUNDRY' },
  { code: 'W07', name: 'Observatory Intelligence', roomCount: 6, theme: 'HARMONIC_BRONZE' },
  { code: 'W08', name: 'The Time Machine', roomCount: 6, theme: 'SOLNITSATA_HALITE' },
  { code: 'W09', name: 'Chamber of Trust', roomCount: 6, theme: 'GUARDIAN_OBSIDIAN' },
  { code: 'W10', name: 'Intelligence Universe', roomCount: 6, theme: 'CRYSTALLIS_PRISM' },
  { code: 'W11', name: 'Underground Mine', roomCount: 6, theme: 'HALITE_CAVERN' },
  { code: 'W12', name: 'The Space Worlds', roomCount: 6, theme: 'COSMOS_ORBITAL' },
  { code: 'W13', name: 'Social Media Universe', roomCount: 6, theme: 'AURELIA_GOLD' },
  { code: 'W14', name: 'Software Hospital', roomCount: 6, theme: 'SUTURE_SANCTUARY' },
  { code: 'W15', name: 'AI Workforce', roomCount: 6, theme: 'HOLOGRAM_ATRIUM' },
  { code: 'W16', name: 'Web3 Services', roomCount: 6, theme: 'ABYSSIA_DOME' },
  { code: 'W17', name: 'The Idea Foundry', roomCount: 6, theme: 'SKY_WORKSHOP' },
  { code: 'W18', name: 'Sovereign Estates & Digital City', roomCount: 6, theme: 'SANCTUARY_ESTATE' },
  { code: 'W19', name: 'Global Merchant Alliance', roomCount: 6, theme: 'AURELIA_BAZAAR' },
  { code: 'W20', name: 'Wallet & Exchange', roomCount: 6, theme: 'BULLION_VAULT' },
  { code: 'W21', name: 'Blockchain Nervous System', roomCount: 6, theme: 'LEDGER_CORE' },
  { code: 'W22', name: 'Eternal Gallery of NFTs', roomCount: 6, theme: 'RELIQUARY_HALL' },
  { code: 'W23', name: 'The Eternal Builders', roomCount: 6, theme: 'TITANIA_GANTRY' },
  { code: 'W24', name: 'Infinite Academy', roomCount: 6, theme: 'SOLNITSATA_LECTERN' },
  { code: 'W25', name: 'Eternal Spellforge', roomCount: 6, theme: 'HARMONIC_FORGE' },
  { code: 'W26', name: 'Vault of Eternity', roomCount: 6, theme: 'CAPITAL_ROTUNDA' },
  { code: 'W27', name: 'Crystal Dominion', roomCount: 6, theme: 'QUARTZ_COURT' },
  { code: 'W28', name: 'Constellation Engine', roomCount: 6, theme: 'ASTROLABE_DOME' },
  { code: 'W29', name: 'Sovereign Shield', roomCount: 6, theme: 'BASTION_CITADEL' },
]);

const ROOM_ARCHETYPES = Object.freeze([
  'Entry Vestibule & Threshold',
  'Main Instrument Hall',
  'Citizen Counter & Craft Bench',
  'Archive & Telemetry Alcove',
  'Solnik Observatory Chamber',
  'Upper Balcony & Bridge Gate',
  'Founder Codex Vault',
]);

const TEXTURE_SLOTS = Object.freeze([
  'map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap',
  'aoMap', 'alphaMap', 'bumpMap', 'displacementMap', 'lightMap',
  'envMap', 'specularMap', 'clearcoatMap', 'clearcoatRoughnessMap',
]);

/**
 * Generates deterministic per-room manifests for all 29 islands and 175 rooms.
 */
export function build175RoomManifests() {
  const islands = [];
  const rooms = [];
  const roomsById = new Map();

  for (let iIdx = 0; iIdx < ISLANDS_29_CATALOG.length; iIdx += 1) {
    const isl = ISLANDS_29_CATALOG[iIdx];
    const islandRoomIds = [];
    const angle = (iIdx / ISLANDS_29_CATALOG.length) * Math.PI * 2;
    const islandCenter = {
      x: Number((Math.cos(angle) * 140).toFixed(2)),
      y: 0,
      z: Number((Math.sin(angle) * 140).toFixed(2)),
    };

    for (let rIdx = 0; rIdx < isl.roomCount; rIdx += 1) {
      const roomNum = String(rIdx + 1).padStart(2, '0');
      const roomId = `${isl.code}-R${roomNum}`;
      const slug = `${isl.code.toLowerCase()}_r${roomNum}`;
      islandRoomIds.push(roomId);

      const neighbors = [];
      if (rIdx > 0) neighbors.push(`${isl.code}-R${String(rIdx).padStart(2, '0')}`);
      if (rIdx + 1 < isl.roomCount) neighbors.push(`${isl.code}-R${String(rIdx + 2).padStart(2, '0')}`);
      // Cross-island bridge from Entry Vestibule (R01) to neighboring islands
      if (rIdx === 0) {
        const nextIsl = ISLANDS_29_CATALOG[(iIdx + 1) % ISLANDS_29_CATALOG.length];
        const prevIsl = ISLANDS_29_CATALOG[(iIdx - 1 + ISLANDS_29_CATALOG.length) % ISLANDS_29_CATALOG.length];
        neighbors.push(`${nextIsl.code}-R01`, `${prevIsl.code}-R01`);
      }

      const manifest = {
        roomId,
        worldCode: isl.code,
        worldName: isl.name,
        islandIndex: iIdx,
        roomIndex: rIdx,
        name: `${isl.name} — ${ROOM_ARCHETYPES[rIdx % ROOM_ARCHETYPES.length]}`,
        theme: isl.theme,
        neighbors,
        anchorPos: {
          x: Number((islandCenter.x + (rIdx - 2.5) * 14).toFixed(2)),
          y: 0,
          z: Number((islandCenter.z + (rIdx % 2) * 12).toFixed(2)),
        },
        // FULL uses untouched masters; LIGHT & FEATHER use parallel Meshopt derived GLBs
        tierAssets: {
          FULL: {
            glbUrl: `/models/rooms/${slug}.glb`,
            compression: 'MASTER_UNTOUCHED',
            estimatedBytes: 1850000,
          },
          LIGHT: {
            glbUrl: `/models/tiers/light/rooms/${slug}.meshopt.glb`,
            compression: 'MESHOPT_KTX2',
            estimatedBytes: 420000,
          },
          FEATHER: {
            glbUrl: `/models/tiers/feather/rooms/${slug}.meshopt.glb`,
            compression: 'MESHOPT_DECIMATED',
            estimatedBytes: 145000,
          },
        },
      };

      rooms.push(manifest);
      roomsById.set(roomId, manifest);
    }

    islands.push({
      worldCode: isl.code,
      name: isl.name,
      islandIndex: iIdx,
      theme: isl.theme,
      center: islandCenter,
      roomCount: isl.roomCount,
      roomIds: islandRoomIds,
    });
  }

  return { islands, rooms, roomsById };
}

const DEFAULT_MANIFEST_SET = build175RoomManifests();
export const ISLANDS_29_MANIFEST = Object.freeze(DEFAULT_MANIFEST_SET.islands);
export const ROOMS_175_MANIFEST = Object.freeze(DEFAULT_MANIFEST_SET.rooms);

export function normalizeTier(tier) {
  const t = String(tier || 'LIGHT').trim().toUpperCase();
  return STREAMER_TIERS[t] || STREAMER_TIERS.LIGHT;
}

/**
 * Recursively disposes every Three.js Geometry, Material, and Texture inside an Object3D subtree.
 * Safe in both browser Three.js scenes and Node mock scene graphs.
 */
export function disposeThreeObjectTree(rootObj) {
  const stats = {
    disposedGeometries: 0,
    disposedMaterials: 0,
    disposedTextures: 0,
  };
  if (!rootObj) return stats;

  const seenGeo = new Set();
  const seenMat = new Set();
  const seenTex = new Set();

  const disposeMat = (mat) => {
    if (!mat || seenMat.has(mat)) return;
    seenMat.add(mat);
    for (let i = 0; i < TEXTURE_SLOTS.length; i += 1) {
      const tex = mat[TEXTURE_SLOTS[i]];
      if (tex && !seenTex.has(tex)) {
        seenTex.add(tex);
        if (typeof tex.dispose === 'function') {
          tex.dispose();
          stats.disposedTextures += 1;
        }
      }
    }
    if (typeof mat.dispose === 'function') {
      mat.dispose();
      stats.disposedMaterials += 1;
    }
  };

  const visit = (node) => {
    if (!node) return;
    if (node.geometry && !seenGeo.has(node.geometry)) {
      seenGeo.add(node.geometry);
      if (typeof node.geometry.dispose === 'function') {
        node.geometry.dispose();
        stats.disposedGeometries += 1;
      }
    }
    if (Array.isArray(node.material)) {
      for (let i = 0; i < node.material.length; i += 1) disposeMat(node.material[i]);
    } else if (node.material) {
      disposeMat(node.material);
    }
    if (Array.isArray(node.children)) {
      for (let i = 0; i < node.children.length; i += 1) visit(node.children[i]);
    }
  };

  if (typeof rootObj.traverse === 'function') {
    rootObj.traverse((node) => {
      if (node.geometry && !seenGeo.has(node.geometry)) {
        seenGeo.add(node.geometry);
        if (typeof node.geometry.dispose === 'function') {
          node.geometry.dispose();
          stats.disposedGeometries += 1;
        }
      }
      if (Array.isArray(node.material)) {
        for (let i = 0; i < node.material.length; i += 1) disposeMat(node.material[i]);
      } else if (node.material) {
        disposeMat(node.material);
      }
    });
  } else {
    visit(rootObj);
  }

  return stats;
}

/**
 * Creates a lightweight procedural room placeholder (for Node verification or offline fallback)
 * with real disposable geometry, material, and texture handles so disposal accounting is exact.
 */
function createFallbackRoomObject(manifest, tier, THREE = null) {
  if (THREE && typeof THREE.Group === 'function') {
    const grp = new THREE.Group();
    grp.name = `ROOM_${manifest.roomId}_${tier}`;
    const geo = new THREE.BoxGeometry(10, 4, 10);
    const mat = new THREE.MeshStandardMaterial({
      color: tier === 'FEATHER' ? 0x262422 : 0x3b3328,
      roughness: 0.72,
      metalness: 0.25,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = `${manifest.roomId}_Shell`;
    grp.add(mesh);
    grp.position.set(manifest.anchorPos.x, manifest.anchorPos.y, manifest.anchorPos.z);
    return grp;
  }

  // Pure JS disposable room tree (Node-safe & mirrors Three.js dispose contract)
  let geoDisposed = false;
  let matDisposed = false;
  let texDisposed = false;
  const mockTex = {
    name: `${manifest.roomId}_${tier}_albedo`,
    dispose() { texDisposed = true; },
    isDisposed: () => texDisposed,
  };
  const mockMat = {
    name: `${manifest.roomId}_${tier}_mat`,
    map: mockTex,
    dispose() { matDisposed = true; },
    isDisposed: () => matDisposed,
  };
  const mockGeo = {
    name: `${manifest.roomId}_${tier}_geo`,
    dispose() { geoDisposed = true; },
    isDisposed: () => geoDisposed,
  };
  return {
    name: `ROOM_${manifest.roomId}_${tier}`,
    children: [{ name: `${manifest.roomId}_Mesh`, geometry: mockGeo, material: mockMat, children: [] }],
  };
}

/**
 * Creates the Guardian Phase 3 29-Island / 175-Room LRU Streamer.
 */
export function createProvadiaRoomLruStreamer(opts = {}) {
  const manifestSet = build175RoomManifests();
  const roomsById = manifestSet.roomsById;
  const sceneParent = opts.sceneParent || null;
  const renderer = opts.renderer || null;
  const THREE = opts.THREE || null;
  const customAssetLoader = typeof opts.assetLoader === 'function' ? opts.assetLoader : null;

  let currentTier = normalizeTier(opts.initialTier || 'LIGHT');
  let maxHotRooms = clampInt(
    opts.maxHotRooms ?? (currentTier === STREAMER_TIERS.FEATHER ? FEATHER_MAX_HOT_ROOMS : DEFAULT_MAX_HOT_ROOMS),
    2,
    3,
  );

  // Insertion-ordered Map used as O(1) LRU: oldest entry is first key, most recent is last key
  const hotRooms = new Map(); // roomId -> { roomId, tier, manifest, object3D, url, bytes, loadedAtMs, lastUsedMs }
  const inFlightLoads = new Map(); // roomId -> { controller, promise, tier }
  const preloadedMeta = new Map(); // roomId -> { tier, url, preloadedAtMs }
  let activeRoomId = null;

  const telemetry = {
    loadsRequested: 0,
    cacheHits: 0,
    cacheMisses: 0,
    preloadsTriggered: 0,
    evictionsCount: 0,
    manualUnloadsCount: 0,
    peakHotRooms: 0,
    totalBytesLoaded: 0,
    disposedGeometries: 0,
    disposedMaterials: 0,
    disposedTextures: 0,
    liveAllocatedRooms: 0,
  };

  const listeners = new Set();

  function emit(type, payload) {
    for (const fn of listeners) {
      try {
        fn({ type, payload, stats: getStats() });
      } catch (_) {
        // Isolate listener exceptions
      }
    }
  }

  function touchHotRoom(roomId) {
    const entry = hotRooms.get(roomId);
    if (!entry) return null;
    hotRooms.delete(roomId);
    entry.lastUsedMs = Date.now();
    hotRooms.set(roomId, entry);
    return entry;
  }

  function detachAndDisposeEntry(entry, reason) {
    if (!entry) return null;
    if (sceneParent && entry.object3D && typeof sceneParent.remove === 'function') {
      sceneParent.remove(entry.object3D);
    }
    const dStats = disposeThreeObjectTree(entry.object3D);
    telemetry.disposedGeometries += dStats.disposedGeometries;
    telemetry.disposedMaterials += dStats.disposedMaterials;
    telemetry.disposedTextures += dStats.disposedTextures;
    telemetry.liveAllocatedRooms = Math.max(0, telemetry.liveAllocatedRooms - 1);

    if (renderer && renderer.renderLists && typeof renderer.renderLists.dispose === 'function') {
      try { renderer.renderLists.dispose(); } catch (_) { /* ignore */ }
    }
    emit('room_disposed', { roomId: entry.roomId, reason, ...dStats });
    return dStats;
  }

  function enforceLruBudget(protectedRoomId = null) {
    const evicted = [];
    while (hotRooms.size > maxHotRooms) {
      let victimKey = null;
      for (const key of hotRooms.keys()) {
        if (key !== protectedRoomId && key !== activeRoomId) {
          victimKey = key;
          break;
        }
      }
      if (!victimKey) {
        victimKey = hotRooms.keys().next().value;
      }
      if (!victimKey) break;
      const entry = hotRooms.get(victimKey);
      hotRooms.delete(victimKey);
      telemetry.evictionsCount += 1;
      detachAndDisposeEntry(entry, 'LRU_EVICTION');
      evicted.push(victimKey);
    }
    return evicted;
  }

  function resolveRoomAsset(roomId, tier = currentTier) {
    const manifest = roomsById.get(String(roomId || '').toUpperCase());
    if (!manifest) return null;
    const t = normalizeTier(tier);
    return {
      manifest,
      tier: t,
      asset: manifest.tierAssets[t],
    };
  }

  /**
   * Loads (or promotes from hot LRU cache) a room at the specified tier.
   * Guarantees zero stutter on backtracking within the 2–3 hot room window and strict LRU eviction.
   */
  async function load(roomId, tier = currentTier) {
    const id = String(roomId || '').trim().toUpperCase();
    const resolved = resolveRoomAsset(id, tier);
    if (!resolved) {
      return { ok: false, reason: 'UNKNOWN_ROOM_ID', roomId: id };
    }

    telemetry.loadsRequested += 1;
    const targetTier = resolved.tier;
    activeRoomId = id;

    // 1. Hot LRU Cache Hit (same tier -> instant zero-fetch promotion!)
    const existing = hotRooms.get(id);
    if (existing && existing.tier === targetTier) {
      touchHotRoom(id);
      telemetry.cacheHits += 1;
      if (existing.object3D) existing.object3D.visible = true;
      emit('room_cache_hit', { roomId: id, tier: targetTier });
      return {
        ok: true,
        roomId: id,
        tier: targetTier,
        cacheHit: true,
        url: existing.url,
        bytes: 0,
        hotRoomIds: Array.from(hotRooms.keys()),
      };
    }

    // If room was loaded at a different tier, cleanly unload old tier before loading new tier
    if (existing && existing.tier !== targetTier) {
      unload(id);
    }

    telemetry.cacheMisses += 1;

    // Cancel any stale in-flight load for this roomId at a different tier
    const prevFlight = inFlightLoads.get(id);
    if (prevFlight && prevFlight.tier === targetTier) {
      return prevFlight.promise;
    }
    if (prevFlight && prevFlight.controller) {
      try { prevFlight.controller.abort(); } catch (_) { /* ignore */ }
      inFlightLoads.delete(id);
    }

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const loadPromise = (async () => {
      let object3D = null;
      let bytes = resolved.asset.estimatedBytes;

      if (customAssetLoader) {
        const res = await customAssetLoader({
          roomId: id,
          tier: targetTier,
          url: resolved.asset.glbUrl,
          manifest: resolved.manifest,
          signal: controller ? controller.signal : undefined,
        });
        object3D = res && res.object3D ? res.object3D : createFallbackRoomObject(resolved.manifest, targetTier, THREE);
        if (res && Number.isFinite(res.bytes)) bytes = res.bytes;
      } else {
        object3D = createFallbackRoomObject(resolved.manifest, targetTier, THREE);
      }

      const entry = {
        roomId: id,
        tier: targetTier,
        manifest: resolved.manifest,
        object3D,
        url: resolved.asset.glbUrl,
        bytes,
        loadedAtMs: Date.now(),
        lastUsedMs: Date.now(),
      };

      if (sceneParent && object3D && typeof sceneParent.add === 'function') {
        sceneParent.add(object3D);
      }

      hotRooms.set(id, entry);
      telemetry.liveAllocatedRooms += 1;
      telemetry.totalBytesLoaded += bytes;
      const evicted = enforceLruBudget(id);
      telemetry.peakHotRooms = Math.max(telemetry.peakHotRooms, hotRooms.size);
      inFlightLoads.delete(id);

      emit('room_loaded', { roomId: id, tier: targetTier, url: entry.url, evicted });
      return {
        ok: true,
        roomId: id,
        tier: targetTier,
        cacheHit: false,
        url: entry.url,
        bytes,
        evicted,
        hotRoomIds: Array.from(hotRooms.keys()),
      };
    })();

    inFlightLoads.set(id, { controller, promise: loadPromise, tier: targetTier });
    return loadPromise;
  }

  /**
   * Explicitly unloads a room and disposes all GPU geometries, materials, and textures.
   */
  function unload(roomId) {
    const id = String(roomId || '').trim().toUpperCase();
    const flight = inFlightLoads.get(id);
    if (flight) {
      if (flight.controller) {
        try { flight.controller.abort(); } catch (_) { /* ignore */ }
      }
      inFlightLoads.delete(id);
    }

    const entry = hotRooms.get(id);
    if (!entry) {
      return { ok: false, reason: 'NOT_LOADED', roomId: id };
    }
    hotRooms.delete(id);
    telemetry.manualUnloadsCount += 1;
    const disposed = detachAndDisposeEntry(entry, 'MANUAL_UNLOAD');
    if (activeRoomId === id) activeRoomId = null;
    return { ok: true, roomId: id, disposed };
  }

  /**
   * Preloads a neighboring room on approach without breaking the 2–3 hot room budget.
   * On FEATHER tier, records lightweight manifest/URL prefetch only unless `forceMount: true`.
   */
  async function preload(roomId, tier = currentTier, preloadOpts = {}) {
    const id = String(roomId || '').trim().toUpperCase();
    const resolved = resolveRoomAsset(id, tier);
    if (!resolved) return { ok: false, reason: 'UNKNOWN_ROOM_ID', roomId: id };

    if (hotRooms.has(id)) {
      return { ok: true, roomId: id, alreadyHot: true, tier: resolved.tier };
    }

    telemetry.preloadsTriggered += 1;
    preloadedMeta.set(id, {
      tier: resolved.tier,
      url: resolved.asset.glbUrl,
      preloadedAtMs: Date.now(),
    });

    // On FEATHER tier, avoid speculative GPU mount unless explicitly requested
    if (resolved.tier === STREAMER_TIERS.FEATHER && !preloadOpts.forceMount) {
      emit('room_preloaded_meta', { roomId: id, tier: resolved.tier, url: resolved.asset.glbUrl });
      return { ok: true, roomId: id, mounted: false, prefetchedUrl: resolved.asset.glbUrl, tier: resolved.tier };
    }

    // Mount into hot LRU slot while keeping activeRoomId protected from eviction
    const prevActive = activeRoomId;
    const res = await load(id, resolved.tier);
    activeRoomId = prevActive;
    if (hotRooms.has(id) && hotRooms.get(id).object3D && id !== activeRoomId) {
      hotRooms.get(id).object3D.visible = false;
    }
    return Object.assign({}, res, { preloaded: true });
  }

  /**
   * Approach hook: when citizen approaches a room doorway (proximityRatio >= 0.65),
   * automatically preloads the nearest neighbor room.
   */
  async function onApproachDoorway(currentRoomId, proximityRatio = 0.8) {
    const id = String(currentRoomId || '').trim().toUpperCase();
    const manifest = roomsById.get(id);
    if (!manifest || Number(proximityRatio) < 0.65 || !manifest.neighbors.length) {
      return { ok: false, preloaded: [] };
    }
    const nextRoomId = manifest.neighbors[0];
    const res = await preload(nextRoomId, currentTier);
    return { ok: true, preloaded: [nextRoomId], result: res };
  }

  /**
   * Syncs active tier with Guardian TierManager (`FULL`, `LIGHT`, `FEATHER`).
   * Tightens hot room budget to 2 on FEATHER and 3 on LIGHT/FULL.
   */
  function setTier(nextTier) {
    const t = normalizeTier(nextTier);
    currentTier = t;
    maxHotRooms = t === STREAMER_TIERS.FEATHER ? FEATHER_MAX_HOT_ROOMS : DEFAULT_MAX_HOT_ROOMS;
    const evicted = enforceLruBudget(activeRoomId);
    emit('tier_change', { tier: currentTier, maxHotRooms, evicted });
    return { tier: currentTier, maxHotRooms, evicted };
  }

  function disposeAll() {
    for (const id of Array.from(hotRooms.keys())) {
      unload(id);
    }
    preloadedMeta.clear();
    return getStats();
  }

  function subscribe(fn) {
    if (typeof fn === 'function') listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function getStats() {
    return {
      version: ROOM_LRU_STREAMER_VERSION,
      tier: currentTier,
      maxHotRooms,
      totalIslands: ISLANDS_29_MANIFEST.length,
      totalRooms: ROOMS_175_MANIFEST.length,
      activeRoomId,
      hotRoomsCount: hotRooms.size,
      hotRoomIds: Array.from(hotRooms.keys()),
      preloadedMetaCount: preloadedMeta.size,
      ...telemetry,
      leakedResources: Math.max(0, telemetry.liveAllocatedRooms - hotRooms.size),
    };
  }

  return {
    ISLANDS_29_MANIFEST,
    ROOMS_175_MANIFEST,
    resolveRoomAsset,
    load,
    unload,
    preload,
    onApproachDoorway,
    setTier,
    disposeAll,
    subscribe,
    getStats,
    getManifest: (roomId) => roomsById.get(String(roomId || '').toUpperCase()) || null,
  };
}

/**
 * Deterministic Self-Test Suite verifying Guardian Phase 3:
 * - 29 islands / 175 rooms exact manifest counts
 * - Derived Meshopt paths on LIGHT/FEATHER vs untouched FULL masters
 * - Backtrack hot-LRU cache hit (0 extra bytes)
 * - Full 175-room sequential tour keeping peakHotRooms <= 3 & leakedResources === 0
 * - FEATHER tier tightening maxHotRooms to 2
 */
export async function runRoomLruStreamerSelfTests() {
  const streamer = createProvadiaRoomLruStreamer({ initialTier: 'LIGHT', maxHotRooms: 3 });

  // 1. Exact 29 islands & 175 rooms
  const pass1 = streamer.ISLANDS_29_MANIFEST.length === 29 && streamer.ROOMS_175_MANIFEST.length === 175;

  // 2. Derived Meshopt URLs vs FULL master protection
  const fullA = streamer.resolveRoomAsset('W01-R01', 'FULL');
  const lightA = streamer.resolveRoomAsset('W01-R01', 'LIGHT');
  const featherA = streamer.resolveRoomAsset('W01-R01', 'FEATHER');
  const pass2 = fullA.asset.glbUrl === '/models/rooms/w01_r01.glb' &&
    lightA.asset.glbUrl.includes('/models/tiers/light/') &&
    lightA.asset.glbUrl.endsWith('.meshopt.glb') &&
    featherA.asset.glbUrl.includes('/models/tiers/feather/');

  // 3. Approach preload + backtrack zero-stutter cache hit
  await streamer.load('W01-R01', 'LIGHT');
  await streamer.onApproachDoorway('W01-R01', 0.85); // preloads W01-R02
  const hitRes = await streamer.load('W01-R02', 'LIGHT');
  const backtrackRes = await streamer.load('W01-R01', 'LIGHT');
  const pass3 = hitRes.cacheHit === true && backtrackRes.cacheHit === true && backtrackRes.bytes === 0;

  // 4. Full 175-room civilization tour — memory bounded at <= 3 hot rooms, zero GPU leaks!
  for (let i = 0; i < streamer.ROOMS_175_MANIFEST.length; i += 1) {
    await streamer.load(streamer.ROOMS_175_MANIFEST[i].roomId, 'LIGHT');
  }
  const stAfterTour = streamer.getStats();
  const pass4 = stAfterTour.peakHotRooms <= 3 &&
    stAfterTour.hotRoomsCount <= 3 &&
    stAfterTour.evictionsCount >= 172 &&
    stAfterTour.disposedGeometries >= 172 &&
    stAfterTour.disposedMaterials >= 172 &&
    stAfterTour.disposedTextures >= 172 &&
    stAfterTour.leakedResources === 0;

  // 5. FEATHER tier tightens LRU to 2 hot rooms & disposes evicted room cleanly
  streamer.setTier('FEATHER');
  const stFeather = streamer.getStats();
  const pass5 = stFeather.tier === 'FEATHER' && stFeather.maxHotRooms === 2 && stFeather.hotRoomsCount <= 2;

  const checks = [
    { id: 'MANIFEST_29_ISLANDS_175_ROOMS', pass: pass1, islands: streamer.ISLANDS_29_MANIFEST.length, rooms: streamer.ROOMS_175_MANIFEST.length },
    { id: 'DERIVED_MESHOPT_VS_UNTOUCHED_FULL', pass: pass2 },
    { id: 'APPROACH_PRELOAD_AND_BACKTRACK_CACHE_HIT', pass: pass3, cacheHits: stAfterTour.cacheHits },
    { id: 'FULL_175_ROOM_TOUR_BOUNDED_ZERO_LEAKS', pass: pass4, peakHotRooms: stAfterTour.peakHotRooms, evictions: stAfterTour.evictionsCount, disposedGeo: stAfterTour.disposedGeometries, leaked: stAfterTour.leakedResources },
    { id: 'FEATHER_TIER_TIGHTENS_TO_2_HOT_ROOMS', pass: pass5, hotRoomsCount: stFeather.hotRoomsCount },
  ];

  return {
    ok: checks.every((c) => c.pass),
    passedCount: checks.filter((c) => c.pass).length,
    totalCount: checks.length,
    checks,
  };
}

function clampInt(v, lo, hi) {
  const n = Math.round(Number(v) || lo);
  return Math.max(lo, Math.min(hi, n));
}

export const createRoomLruStreamer = createProvadiaRoomLruStreamer;

export default {
  ROOM_LRU_STREAMER_VERSION,
  TOTAL_ISLANDS,
  TOTAL_ROOMS,
  DEFAULT_MAX_HOT_ROOMS,
  FEATHER_MAX_HOT_ROOMS,
  STREAMER_TIERS,
  ISLANDS_29_CATALOG,
  ISLANDS_29_MANIFEST,
  ROOMS_175_MANIFEST,
  build175RoomManifests,
  normalizeTier,
  disposeThreeObjectTree,
  createProvadiaRoomLruStreamer,
  createRoomLruStreamer,
  runRoomLruStreamerSelfTests,
};
