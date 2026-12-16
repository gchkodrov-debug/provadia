/**
 * PROVADIA v43.0.0-sandbox — IVO: STREET CORNER WORLD ENGINE, LIGHTING & COMPOSITING VALIDATOR
 * Author: @arch-interiors (Street Corner Lighting & Compositing Lead)
 *
 * Pure Browser + Node-safe ES Module ($0.00, zero external deps, zero live-site mutations).
 * Models the worn-stone street corner for Playable Ivo & Film Continuity:
 *   - Wet puddles with physical roughness contrast (0.06 wet mirror <-> 0.78 dry stone)
 *   - 2 dryable stone routes to THE_ARCH: `route_east_flagstones` & `route_west_arcade`
 *   - Movable `obstacle_street_cart` (PARKED_SIDE | BLOCKING_ROUTE_EAST | BLOCKING_ROUTE_WEST | BLOCKING_ARCH_CHOKEPOINT)
 *   - 2 darkened houses (`house_north`, `house_west`) with hard `lit === false` invariant guard
 *   - Aged brass corner lantern (`lantern_corner_brass`) casting warm key light & contact shadows
 *     with strict >= 0.82 commit & epoch-revocation safety.
 */

export const CORNER_WORLD_SCHEMA_VERSION = '43.0.0-sandbox';

export const CART_POSITIONS = Object.freeze({
  PARKED_SIDE: Object.freeze({ id: 'PARKED_SIDE', x: -5.8, y: 0.0, z: 4.6, halfX: 0.85, halfZ: 1.25 }),
  BLOCKING_ROUTE_EAST: Object.freeze({ id: 'BLOCKING_ROUTE_EAST', x: 3.2, y: 0.0, z: -1.8, halfX: 1.05, halfZ: 1.35 }),
  BLOCKING_ROUTE_WEST: Object.freeze({ id: 'BLOCKING_ROUTE_WEST', x: -3.4, y: 0.0, z: -1.6, halfX: 1.05, halfZ: 1.35 }),
  BLOCKING_ARCH_CHOKEPOINT: Object.freeze({ id: 'BLOCKING_ARCH_CHOKEPOINT', x: 0.0, y: 0.0, z: -7.6, halfX: 2.6, halfZ: 1.1 }),
});

export const CORNER_LANDMARKS = Object.freeze({
  THE_ARCH: Object.freeze({ id: 'THE_ARCH', label: 'The Ring Threshold Arch', x: 0.0, y: 0.0, z: -9.2, clearWidthM: 3.6, clearHeightM: 4.8 }),
  IVO_SPAWN: Object.freeze({ id: 'IVO_SPAWN', x: 0.0, y: 0.0, z: 5.2, yawRad: Math.PI }),
  NORA_THRESHOLD: Object.freeze({ id: 'NORA_THRESHOLD', x: 0.0, y: 0.0, z: -8.8, yawRad: 0.0 }),
});

export const DEFAULT_ROUTES = Object.freeze([
  Object.freeze({
    id: 'route_east_flagstones',
    label: 'East Flagstone Curb Walk',
    priority: 1,
    waypoints: Object.freeze([
      Object.freeze({ x: 0.0, y: 0.0, z: 5.2 }),
      Object.freeze({ x: 3.2, y: 0.0, z: 2.4 }),
      Object.freeze({ x: 3.2, y: 0.0, z: -1.8 }),
      Object.freeze({ x: 2.4, y: 0.0, z: -6.2 }),
      Object.freeze({ x: 0.0, y: 0.0, z: -8.6 }),
    ]),
    puddleIds: Object.freeze(['puddle_east_gutter', 'puddle_arch_apron']),
  }),
  Object.freeze({
    id: 'route_west_arcade',
    label: 'West Colonnade Arcade Walk',
    priority: 2,
    waypoints: Object.freeze([
      Object.freeze({ x: 0.0, y: 0.0, z: 5.2 }),
      Object.freeze({ x: -3.4, y: 0.0, z: 2.2 }),
      Object.freeze({ x: -3.4, y: 0.0, z: -1.6 }),
      Object.freeze({ x: -2.4, y: 0.0, z: -6.2 }),
      Object.freeze({ x: 0.0, y: 0.0, z: -8.6 }),
    ]),
    puddleIds: Object.freeze(['puddle_west_curb', 'puddle_arch_apron']),
  }),
]);

export const DEFAULT_PUDDLES = Object.freeze([
  Object.freeze({ id: 'puddle_center_square', x: 0.0, z: 0.4, radiusM: 2.1, initialWetness: 0.96 }),
  Object.freeze({ id: 'puddle_east_gutter', x: 3.2, z: -0.6, radiusM: 1.65, initialWetness: 0.94 }),
  Object.freeze({ id: 'puddle_west_curb', x: -3.4, z: -0.5, radiusM: 1.55, initialWetness: 0.90 }),
  Object.freeze({ id: 'puddle_arch_apron', x: 0.0, z: -7.0, radiusM: 1.80, initialWetness: 0.92 }),
]);

export const DEFAULT_HOUSES = Object.freeze([
  Object.freeze({
    id: 'house_north',
    label: 'North Corner Stone House',
    bounds: Object.freeze({ minX: 4.8, maxX: 11.4, minY: 0.0, maxY: 7.2, minZ: -8.5, maxZ: -1.2 }),
    windowCount: 4,
    lit: false,
    keepDarkLocked: true,
  }),
  Object.freeze({
    id: 'house_west',
    label: 'West Arcade Timber-Stone House',
    bounds: Object.freeze({ minX: -11.4, maxX: -4.8, minY: 0.0, maxY: 6.8, minZ: -6.8, maxZ: 3.2 }),
    windowCount: 4,
    lit: false,
    keepDarkLocked: true,
  }),
]);

export const DEFAULT_LANTERN = Object.freeze({
  id: 'lantern_corner_brass',
  label: 'Aged Patina Brass Corner Lantern',
  x: 4.15,
  y: 2.95,
  z: 2.85,
  colorHex: '#ffbe6b',
  colorRgb: Object.freeze([1.0, 0.745, 0.42]),
  maxIntensity: 3.4,
  radiusM: 11.5,
  castShadow: true,
  contactShadowBias: -0.0004,
  commitProgressGate: 0.82,
});

function clamp(v, lo, hi) {
  return v < lo ? lo : (v > hi ? hi : v);
}

/**
 * 2D segment vs AABB intersection in XZ plane (with avatar capsule clearance padding).
 */
export function segmentIntersectsAabbXZ(ax, az, bx, bz, box, padM = 0.42) {
  const minX = box.x - box.halfX - padM;
  const maxX = box.x + box.halfX + padM;
  const minZ = box.z - box.halfZ - padM;
  const maxZ = box.z + box.halfZ + padM;

  let tMin = 0.0;
  let tMax = 1.0;
  const dx = bx - ax;
  const dz = bz - az;

  const axes = [
    { origin: ax, delta: dx, lo: minX, hi: maxX },
    { origin: az, delta: dz, lo: minZ, hi: maxZ },
  ];

  for (const axis of axes) {
    if (Math.abs(axis.delta) < 1e-8) {
      if (axis.origin < axis.lo || axis.origin > axis.hi) return false;
    } else {
      let t1 = (axis.lo - axis.origin) / axis.delta;
      let t2 = (axis.hi - axis.origin) / axis.delta;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      tMin = Math.max(tMin, t1);
      tMax = Math.min(tMax, t2);
      if (tMin > tMax) return false;
    }
  }
  return tMax >= 0.0 && tMin <= 1.0;
}

export function isRouteBlockedByObstacle(route, obstacleBox, capsuleRadiusM = 0.42) {
  const pts = route.waypoints;
  for (let i = 0; i < pts.length - 1; i++) {
    if (segmentIntersectsAabbXZ(pts[i].x, pts[i].z, pts[i + 1].x, pts[i + 1].z, obstacleBox, capsuleRadiusM)) {
      return true;
    }
  }
  return false;
}

export function computeSurfaceRoughnessFromWetness(wetness) {
  const w = clamp(Number(wetness) || 0, 0, 1);
  // Wet puddle: 0.06 mirror-like specular; Dry worn cobblestone: 0.78 matte stone
  return Number((0.78 - w * 0.72).toFixed(4));
}

export function createCornerWorldEngineV43(opts = {}) {
  const reducedMotion = Boolean(opts.reducedMotion);
  const state = {
    schemaVersion: CORNER_WORLD_SCHEMA_VERSION,
    reducedMotion,
    tickCount: 0,
    simTimeSec: 0,
    obstacle: { ...CART_POSITIONS.PARKED_SIDE, id: 'obstacle_street_cart', placementKey: 'PARKED_SIDE' },
    puddles: DEFAULT_PUDDLES.map((p) => ({
      id: p.id,
      x: p.x,
      z: p.z,
      radiusM: p.radiusM,
      wetness: p.initialWetness,
      roughness: computeSurfaceRoughnessFromWetness(p.initialWetness),
      isDry: false,
    })),
    houses: DEFAULT_HOUSES.map((h) => ({
      id: h.id,
      label: h.label,
      bounds: { ...h.bounds },
      windowCount: h.windowCount,
      lit: false,
      windowEmissiveIntensity: 0.0,
      interiorLightIntensity: 0.0,
      keepDarkLocked: true,
    })),
    lantern: {
      ...DEFAULT_LANTERN,
      lit: false,
      intensity: 0.0,
      activeEpoch: 0,
      lastCommittedEpoch: null,
      revokedEpochs: [],
    },
    activeDryRouteId: null,
    lastActionReceipt: null,
    mutationLog: [],
  };

  function recordMutation(kind, detail) {
    state.mutationLog.push({
      seq: state.mutationLog.length + 1,
      simTimeSec: Number(state.simTimeSec.toFixed(3)),
      kind,
      detail,
    });
  }

  function getObstacleBox() {
    return {
      x: state.obstacle.x,
      z: state.obstacle.z,
      halfX: state.obstacle.halfX,
      halfZ: state.obstacle.halfZ,
    };
  }

  function setObstaclePlacement(placementKeyOrCoords) {
    if (typeof placementKeyOrCoords === 'string') {
      const preset = CART_POSITIONS[placementKeyOrCoords];
      if (!preset) {
        return { ok: false, errorCode: 'UNKNOWN_CART_PLACEMENT', placementKey: placementKeyOrCoords };
      }
      state.obstacle = { ...preset, id: 'obstacle_street_cart', placementKey: preset.id };
    } else if (placementKeyOrCoords && Number.isFinite(placementKeyOrCoords.x) && Number.isFinite(placementKeyOrCoords.z)) {
      state.obstacle = {
        id: 'obstacle_street_cart',
        placementKey: 'CUSTOM',
        x: placementKeyOrCoords.x,
        y: 0.0,
        z: placementKeyOrCoords.z,
        halfX: Number.isFinite(placementKeyOrCoords.halfX) ? placementKeyOrCoords.halfX : 1.0,
        halfZ: Number.isFinite(placementKeyOrCoords.halfZ) ? placementKeyOrCoords.halfZ : 1.25,
      };
    } else {
      return { ok: false, errorCode: 'INVALID_OBSTACLE_ARGS' };
    }
    recordMutation('OBSTACLE_MOVED', { placementKey: state.obstacle.placementKey, x: state.obstacle.x, z: state.obstacle.z });
    return { ok: true, obstacle: { ...state.obstacle } };
  }

  function evaluateRoutes() {
    const box = getObstacleBox();
    return DEFAULT_ROUTES.map((route) => {
      const blocked = isRouteBlockedByObstacle(route, box);
      const routePuddles = state.puddles.filter((p) => route.puddleIds.includes(p.id));
      const allDry = routePuddles.every((p) => p.isDry);
      return {
        routeId: route.id,
        label: route.label,
        priority: route.priority,
        blocked,
        allDry,
        puddleIds: [...route.puddleIds],
        waypoints: route.waypoints.map((w) => ({ ...w })),
      };
    });
  }

  /**
   * Hard invariant guard: houses MUST remain dark whenever keepDarkLocked === true.
   */
  function setHouseLit(houseId, shouldLight) {
    const house = state.houses.find((h) => h.id === houseId);
    if (!house) {
      return { ok: false, errorCode: 'UNKNOWN_HOUSE_ID', houseId };
    }
    if (shouldLight && house.keepDarkLocked) {
      recordMutation('HOUSE_LIGHT_REJECTED', { houseId, reason: 'ERR_HOUSE_DARK_INVARIANT_VIOLATION' });
      return {
        ok: false,
        errorCode: 'ERR_HOUSE_DARK_INVARIANT_VIOLATION',
        houseId,
        lit: false,
        message: `House ${houseId} is locked dark (leave the houses dark invariant).`,
      };
    }
    house.lit = Boolean(shouldLight);
    house.windowEmissiveIntensity = house.lit ? 1.2 : 0.0;
    house.interiorLightIntensity = house.lit ? 2.0 : 0.0;
    return { ok: true, houseId, lit: house.lit };
  }

  function beginLanternGesture(epochId) {
    const ep = Number(epochId);
    if (!Number.isInteger(ep) || ep <= state.lantern.activeEpoch) {
      return { ok: false, errorCode: 'INVALID_OR_STALE_EPOCH', activeEpoch: state.lantern.activeEpoch };
    }
    state.lantern.activeEpoch = ep;
    recordMutation('LANTERN_GESTURE_BEGIN', { epoch: ep });
    return { ok: true, epoch: ep, lit: state.lantern.lit };
  }

  function revokeLanternEpoch(epochId, reason = 'GESTURE_CANCELLED_BEFORE_COMMIT') {
    const ep = Number(epochId);
    if (!state.lantern.revokedEpochs.includes(ep)) {
      state.lantern.revokedEpochs.push(ep);
    }
    // Guarantee cancelled gesture leaves lantern completely off
    if (state.lantern.lastCommittedEpoch !== ep) {
      state.lantern.lit = false;
      state.lantern.intensity = 0.0;
    }
    recordMutation('LANTERN_EPOCH_REVOKED', { epoch: ep, reason });
    return { ok: true, revokedEpoch: ep, lit: state.lantern.lit, intensity: state.lantern.intensity };
  }

  function commitLanternGesture(epochId, progress) {
    const ep = Number(epochId);
    const prog = Number(progress);
    if (state.lantern.revokedEpochs.includes(ep)) {
      return { ok: false, errorCode: 'ERR_EPOCH_REVOKED', lit: state.lantern.lit, intensity: state.lantern.intensity };
    }
    if (ep !== state.lantern.activeEpoch) {
      return { ok: false, errorCode: 'ERR_STALE_EPOCH', lit: state.lantern.lit, intensity: state.lantern.intensity };
    }
    if (!Number.isFinite(prog) || prog < state.lantern.commitProgressGate) {
      return {
        ok: false,
        errorCode: 'ERR_COMMIT_PROGRESS_BELOW_GATE',
        requiredProgress: state.lantern.commitProgressGate,
        actualProgress: prog,
        lit: state.lantern.lit,
        intensity: state.lantern.intensity,
      };
    }
    state.lantern.lit = true;
    state.lantern.intensity = state.lantern.maxIntensity;
    state.lantern.lastCommittedEpoch = ep;
    recordMutation('LANTERN_COMMITTED', { epoch: ep, progress: prog, intensity: state.lantern.intensity });
    return { ok: true, epoch: ep, lit: true, intensity: state.lantern.intensity };
  }

  /**
   * Core scene-reasoning executor for:
   *   "Show me a dry way to the arch, but leave the houses dark"
   * Evaluates obstacle_street_cart, selects the best unblocked route to THE_ARCH,
   * dries ONLY that route's puddles, never lights house_north or house_west,
   * and fails closed if both routes are blocked.
   */
  function planAndApplyDryWayToArch({ preferredRouteId = null, keepHousesDark = true, spellProgress = 1.0 } = {}) {
    if (spellProgress < 0.82) {
      return {
        ok: false,
        errorCode: 'ERR_SPELL_INTERRUPTED_BEFORE_COMMIT',
        chosenRouteId: null,
        driedPuddleIds: [],
        housesDarkInvariantHeld: state.houses.every((h) => h.lit === false),
      };
    }

    const routes = evaluateRoutes();
    const unblocked = routes.filter((r) => !r.blocked);
    const blockedRouteIds = routes.filter((r) => r.blocked).map((r) => r.routeId);

    if (unblocked.length === 0) {
      const receipt = {
        ok: false,
        errorCode: 'NO_UNBLOCKED_ROUTE_TO_ARCH',
        chosenRouteId: null,
        blockedRouteIds,
        driedPuddleIds: [],
        housesDarkInvariantHeld: state.houses.every((h) => h.lit === false),
      };
      state.lastActionReceipt = receipt;
      recordMutation('DRY_WAY_BLOCKED', receipt);
      return receipt;
    }

    let chosen = unblocked.find((r) => r.routeId === preferredRouteId) || unblocked[0];

    // Enforce dark houses invariant explicitly
    if (keepHousesDark) {
      for (const h of state.houses) {
        h.keepDarkLocked = true;
        h.lit = false;
        h.windowEmissiveIntensity = 0.0;
        h.interiorLightIntensity = 0.0;
      }
    }

    // Dry ONLY puddles on the chosen route
    const driedPuddleIds = [];
    for (const p of state.puddles) {
      if (chosen.puddleIds.includes(p.id)) {
        p.wetness = 0.04;
        p.roughness = computeSurfaceRoughnessFromWetness(p.wetness);
        p.isDry = true;
        driedPuddleIds.push(p.id);
      }
    }

    state.activeDryRouteId = chosen.routeId;
    const receipt = {
      ok: true,
      errorCode: null,
      chosenRouteId: chosen.routeId,
      chosenRouteLabel: chosen.label,
      blockedRouteIds,
      driedPuddleIds,
      stillWetPuddleIds: state.puddles.filter((p) => !p.isDry).map((p) => p.id),
      housesDarkInvariantHeld: state.houses.every((h) => h.lit === false && h.windowEmissiveIntensity === 0.0),
      destinationLandmark: CORNER_LANDMARKS.THE_ARCH.id,
    };
    state.lastActionReceipt = receipt;
    recordMutation('DRY_WAY_APPLIED', receipt);
    return receipt;
  }

  function stepLighting(dtSec = 1 / 60) {
    state.tickCount += 1;
    state.simTimeSec += dtSec;
    if (state.lantern.lit) {
      if (state.reducedMotion) {
        state.lantern.intensity = state.lantern.maxIntensity;
      } else {
        const flicker = 1.0 + 0.045 * Math.sin(state.simTimeSec * 7.3) + 0.025 * Math.sin(state.simTimeSec * 13.1);
        state.lantern.intensity = Number((state.lantern.maxIntensity * flicker).toFixed(4));
      }
    } else {
      state.lantern.intensity = 0.0;
    }
    return getLightingAndCompositingState();
  }

  function validateWorldInvariants() {
    const errors = [];
    const north = state.houses.find((h) => h.id === 'house_north');
    const west = state.houses.find((h) => h.id === 'house_west');
    if (!north || north.lit !== false || north.windowEmissiveIntensity !== 0) {
      errors.push('INVARIANT_FAIL_HOUSE_NORTH_LIT');
    }
    if (!west || west.lit !== false || west.windowEmissiveIntensity !== 0) {
      errors.push('INVARIANT_FAIL_HOUSE_WEST_LIT');
    }
    if (!state.lantern.lit && state.lantern.intensity !== 0) {
      errors.push('INVARIANT_FAIL_UNLIT_LANTERN_NONZERO_INTENSITY');
    }
    for (const p of state.puddles) {
      if (p.isDry && p.roughness < 0.70) errors.push(`INVARIANT_FAIL_DRY_PUDDLE_TOO_GLOSSY:${p.id}`);
      if (!p.isDry && p.roughness > 0.20) errors.push(`INVARIANT_FAIL_WET_PUDDLE_TOO_MATTE:${p.id}`);
    }
    return {
      valid: errors.length === 0,
      errors,
      housesDark: Boolean(north && west && !north.lit && !west.lit),
    };
  }

  function getLightingAndCompositingState() {
    return {
      schemaVersion: state.schemaVersion,
      simTimeSec: Number(state.simTimeSec.toFixed(3)),
      ambientNightSky: { colorHex: '#131d2e', intensity: 0.42 },
      moonKeyLight: { colorHex: '#8fb4e8', intensity: 0.75, dir: [-0.35, 0.82, -0.45], castShadow: true },
      lanternLight: {
        id: state.lantern.id,
        position: [state.lantern.x, state.lantern.y, state.lantern.z],
        colorHex: state.lantern.colorHex,
        lit: state.lantern.lit,
        intensity: state.lantern.intensity,
        radiusM: state.lantern.radiusM,
        castShadow: state.lantern.castShadow,
        contactShadowBias: state.lantern.contactShadowBias,
      },
      houses: state.houses.map((h) => ({
        id: h.id,
        lit: h.lit,
        windowEmissiveIntensity: h.windowEmissiveIntensity,
        interiorLightIntensity: h.interiorLightIntensity,
        keepDarkLocked: h.keepDarkLocked,
      })),
      puddles: state.puddles.map((p) => ({
        id: p.id,
        x: p.x,
        z: p.z,
        radiusM: p.radiusM,
        wetness: p.wetness,
        roughness: p.roughness,
        isDry: p.isDry,
      })),
      obstacle: { ...state.obstacle },
      activeDryRouteId: state.activeDryRouteId,
      landmarks: CORNER_LANDMARKS,
    };
  }

  function resetWorld() {
    state.tickCount = 0;
    state.simTimeSec = 0;
    state.obstacle = { ...CART_POSITIONS.PARKED_SIDE, id: 'obstacle_street_cart', placementKey: 'PARKED_SIDE' };
    for (let i = 0; i < state.puddles.length; i++) {
      const def = DEFAULT_PUDDLES[i];
      state.puddles[i].wetness = def.initialWetness;
      state.puddles[i].roughness = computeSurfaceRoughnessFromWetness(def.initialWetness);
      state.puddles[i].isDry = false;
    }
    for (const h of state.houses) {
      h.lit = false;
      h.windowEmissiveIntensity = 0.0;
      h.interiorLightIntensity = 0.0;
      h.keepDarkLocked = true;
    }
    state.lantern.lit = false;
    state.lantern.intensity = 0.0;
    state.lantern.activeEpoch = 0;
    state.lantern.lastCommittedEpoch = null;
    state.lantern.revokedEpochs = [];
    state.activeDryRouteId = null;
    state.lastActionReceipt = null;
    state.mutationLog = [];
    return getLightingAndCompositingState();
  }

  return {
    setObstaclePlacement,
    evaluateRoutes,
    setHouseLit,
    beginLanternGesture,
    revokeLanternEpoch,
    commitLanternGesture,
    planAndApplyDryWayToArch,
    stepLighting,
    validateWorldInvariants,
    getLightingAndCompositingState,
    resetWorld,
    getMutationLog: () => state.mutationLog.map((m) => ({ ...m })),
  };
}
