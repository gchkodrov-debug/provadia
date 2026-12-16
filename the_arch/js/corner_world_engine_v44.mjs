/**
 * PROVADIA v44.0.0-sandbox — IVO: CROSSING SHOT COMPOSITING & CORNER WORLD ENGINE v44
 * Author: @arch-interiors (Crossing Shot Compositing & World Engine v44 Lead)
 *
 * Pure Browser + Node-safe ES Module ($0.00, zero external deps, zero edits to v42/v43/Solnik/live).
 * Supports:
 *   - 5 validated world-changing actions:
 *       DRY_ROUTE_EAST_FLAGSTONES | DRY_ROUTE_WEST_ARCADE | LIGHT_CORNER_LANTERN |
 *       EXTINGUISH_CORNER_LANTERN | CANNOT_COMPLETE_ROUTE_BLOCKED
 *   - Strict obstacle collision across PARKED_SIDE, BLOCKING_ROUTE_EAST,
 *     BLOCKING_ROUTE_WEST, and BLOCKING_ARCH_CHOKEPOINT
 *   - Strict keepHousesDark invariant (house_north & house_west stay lit === false)
 *   - < 0.82 spell/lantern commit gate & epoch revocation (zero mutations on cancel)
 *   - Matched 50mm live-action Crossing Shot compositing light-wrap & wet-stone contact shadow rig.
 */

export const CORNER_WORLD_V44_SCHEMA_VERSION = '44.0.0-sandbox';

export const ALLOWED_WORLD_ACTIONS_V44 = Object.freeze([
  'DRY_ROUTE_EAST_FLAGSTONES',
  'DRY_ROUTE_WEST_ARCADE',
  'LIGHT_CORNER_LANTERN',
  'EXTINGUISH_CORNER_LANTERN',
  'CANNOT_COMPLETE_ROUTE_BLOCKED',
]);

export const CART_POSITIONS_V44 = Object.freeze({
  PARKED_SIDE: Object.freeze({ id: 'PARKED_SIDE', x: -5.8, y: 0.0, z: 4.6, halfX: 0.85, halfZ: 1.25 }),
  BLOCKING_ROUTE_EAST: Object.freeze({ id: 'BLOCKING_ROUTE_EAST', x: 3.2, y: 0.0, z: -1.8, halfX: 1.05, halfZ: 1.35 }),
  BLOCKING_ROUTE_WEST: Object.freeze({ id: 'BLOCKING_ROUTE_WEST', x: -3.4, y: 0.0, z: -1.6, halfX: 1.05, halfZ: 1.35 }),
  BLOCKING_ARCH_CHOKEPOINT: Object.freeze({ id: 'BLOCKING_ARCH_CHOKEPOINT', x: 0.0, y: 0.0, z: -7.6, halfX: 2.6, halfZ: 1.1 }),
});

export const CORNER_LANDMARKS_V44 = Object.freeze({
  THE_ARCH: Object.freeze({ id: 'THE_ARCH', label: 'The Ring Threshold Arch', x: 0.0, y: 0.0, z: -9.2, clearWidthM: 3.6, clearHeightM: 4.8 }),
  IVO_SPAWN: Object.freeze({ id: 'IVO_SPAWN', x: 0.0, y: 0.0, z: 5.2, yawRad: Math.PI }),
  NORA_THRESHOLD: Object.freeze({ id: 'NORA_THRESHOLD', x: 0.0, y: 0.0, z: -8.8, yawRad: 0.0 }),
});

export const ROUTES_V44 = Object.freeze([
  Object.freeze({
    id: 'route_east_flagstones',
    actionId: 'DRY_ROUTE_EAST_FLAGSTONES',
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
    actionId: 'DRY_ROUTE_WEST_ARCADE',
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

export const PUDDLES_V44 = Object.freeze([
  Object.freeze({ id: 'puddle_center_square', x: 0.0, z: 0.4, radiusM: 2.1, initialWetness: 0.96 }),
  Object.freeze({ id: 'puddle_east_gutter', x: 3.2, z: -0.6, radiusM: 1.65, initialWetness: 0.94 }),
  Object.freeze({ id: 'puddle_west_curb', x: -3.4, z: -0.5, radiusM: 1.55, initialWetness: 0.90 }),
  Object.freeze({ id: 'puddle_arch_apron', x: 0.0, z: -7.0, radiusM: 1.80, initialWetness: 0.92 }),
]);

export const HOUSES_V44 = Object.freeze([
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

export const LANTERN_V44 = Object.freeze({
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
  contactShadowBias: -0.00035,
  commitProgressGate: 0.82,
});

/**
 * Matched 50mm full-frame (36x24mm) live-action Crossing Shot lens & compositing profile.
 * Vertical FOV = 2 * atan(24 / (2 * 50)) = 26.9915 deg.
 */
export const CROSSING_SHOT_50MM_PROFILE = Object.freeze({
  focalLengthMm: 50.0,
  sensorWidthMm: 36.0,
  sensorHeightMm: 24.0,
  verticalFovDeg: 26.9915,
  horizontalFovDeg: 39.5978,
  apertureFStop: 2.2,
  focusDistanceM: 3.4,
  cameraPosition: Object.freeze([0.35, 1.56, 8.6]),
  cameraTarget: Object.freeze([0.0, 1.48, 5.2]),
  lightWrap: Object.freeze({
    skyRimWrapColorHex: '#6d94c8',
    skyRimWrapStrength: 0.24,
    lanternWarmWrapColorHex: '#ffbe6b',
    lanternWarmWrapStrengthLit: 0.34,
    lanternWarmWrapStrengthUnlit: 0.0,
    edgeFeatherPx: 3.5,
    shoulderSpecularClamp: 1.18,
  }),
  wetStoneContactShadow: Object.freeze({
    contactShadowOpacity: 0.78,
    contactShadowRadiusM: 0.56,
    shadowMapBias: -0.00035,
    normalBias: 0.018,
    wetRoughnessFloor: 0.06,
    dryRoughnessCeiling: 0.78,
    wetSpecularReflectionBoost: 1.42,
    drySpecularReflectionBoost: 1.0,
  }),
});

function clamp(v, lo, hi) {
  return v < lo ? lo : (v > hi ? hi : v);
}

export function computeSurfaceRoughnessFromWetness(wetness) {
  const w = clamp(Number(wetness) || 0, 0, 1);
  return Number((0.78 - w * 0.72).toFixed(4));
}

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

export function createCornerWorldEngineV44(opts = {}) {
  const reducedMotion = Boolean(opts.reducedMotion);
  const state = {
    schemaVersion: CORNER_WORLD_V44_SCHEMA_VERSION,
    reducedMotion,
    tickCount: 0,
    simTimeSec: 0,
    obstacle: { ...CART_POSITIONS_V44.PARKED_SIDE, id: 'obstacle_street_cart', placementKey: 'PARKED_SIDE' },
    puddles: PUDDLES_V44.map((p) => ({
      id: p.id,
      x: p.x,
      z: p.z,
      radiusM: p.radiusM,
      wetness: p.initialWetness,
      roughness: computeSurfaceRoughnessFromWetness(p.initialWetness),
      isDry: false,
    })),
    houses: HOUSES_V44.map((h) => ({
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
      ...LANTERN_V44,
      lit: false,
      intensity: 0.0,
    },
    actionEpoch: {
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
      const preset = CART_POSITIONS_V44[placementKeyOrCoords];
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
    return ROUTES_V44.map((route) => {
      const blocked = isRouteBlockedByObstacle(route, box);
      const routePuddles = state.puddles.filter((p) => route.puddleIds.includes(p.id));
      const allDry = routePuddles.every((p) => p.isDry);
      return {
        routeId: route.id,
        actionId: route.actionId,
        label: route.label,
        priority: route.priority,
        blocked,
        allDry,
        puddleIds: [...route.puddleIds],
        waypoints: route.waypoints.map((w) => ({ ...w })),
      };
    });
  }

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
      };
    }
    house.lit = Boolean(shouldLight);
    house.windowEmissiveIntensity = house.lit ? 1.2 : 0.0;
    house.interiorLightIntensity = house.lit ? 2.0 : 0.0;
    return { ok: true, houseId, lit: house.lit };
  }

  function beginActionEpoch(epochId) {
    const ep = Number(epochId);
    if (!Number.isInteger(ep) || ep <= state.actionEpoch.activeEpoch) {
      return { ok: false, errorCode: 'ERR_INVALID_OR_STALE_EPOCH', activeEpoch: state.actionEpoch.activeEpoch };
    }
    state.actionEpoch.activeEpoch = ep;
    recordMutation('ACTION_EPOCH_BEGIN', { epoch: ep });
    return { ok: true, epoch: ep };
  }

  function revokeActionEpoch(epochId, reason = 'INTERRUPTED_BEFORE_82_PERCENT') {
    const ep = Number(epochId);
    if (!state.actionEpoch.revokedEpochs.includes(ep)) {
      state.actionEpoch.revokedEpochs.push(ep);
    }
    recordMutation('ACTION_EPOCH_REVOKED', { epoch: ep, reason });
    return { ok: true, revokedEpoch: ep, reason };
  }

  function _enforceDarkHouses() {
    for (const h of state.houses) {
      h.keepDarkLocked = true;
      h.lit = false;
      h.windowEmissiveIntensity = 0.0;
      h.interiorLightIntensity = 0.0;
    }
  }

  /**
   * Unified v44 validated world-action executor for unscripted local LLM & playable controls.
   */
  function executeWorldAction({
    action,
    epoch = null,
    progress = 1.0,
    keepHousesDark = true,
  } = {}) {
    const act = String(action || '').toUpperCase();
    if (!ALLOWED_WORLD_ACTIONS_V44.includes(act)) {
      return {
        ok: false,
        action: act,
        errorCode: 'ERR_UNSUPPORTED_WORLD_ACTION',
        mutated: false,
        housesDarkInvariantHeld: state.houses.every((h) => h.lit === false),
      };
    }

    // Epoch & < 0.82 commit gate (when epoch is supplied or progress < 0.82)
    if (epoch !== null) {
      const ep = Number(epoch);
      if (state.actionEpoch.revokedEpochs.includes(ep)) {
        return {
          ok: false,
          action: act,
          errorCode: 'ERR_EPOCH_REVOKED',
          mutated: false,
          housesDarkInvariantHeld: state.houses.every((h) => h.lit === false),
        };
      }
      if (ep !== state.actionEpoch.activeEpoch) {
        return {
          ok: false,
          action: act,
          errorCode: 'ERR_STALE_EPOCH',
          mutated: false,
          housesDarkInvariantHeld: state.houses.every((h) => h.lit === false),
        };
      }
    }

    if (act !== 'CANNOT_COMPLETE_ROUTE_BLOCKED' && (!Number.isFinite(Number(progress)) || Number(progress) < LANTERN_V44.commitProgressGate)) {
      return {
        ok: false,
        action: act,
        errorCode: 'ERR_ACTION_BELOW_82_COMMIT_GATE',
        requiredProgress: LANTERN_V44.commitProgressGate,
        actualProgress: Number(progress),
        mutated: false,
        housesDarkInvariantHeld: state.houses.every((h) => h.lit === false),
      };
    }

    if (keepHousesDark) _enforceDarkHouses();

    const routes = evaluateRoutes();
    const blockedRouteIds = routes.filter((r) => r.blocked).map((r) => r.routeId);

    if (act === 'CANNOT_COMPLETE_ROUTE_BLOCKED') {
      const receipt = {
        ok: true,
        action: act,
        mutated: false,
        blockedRouteIds,
        chosenRouteId: null,
        driedPuddleIds: [],
        housesDarkInvariantHeld: state.houses.every((h) => h.lit === false),
      };
      state.lastActionReceipt = receipt;
      recordMutation('ACTION_HONEST_REFUSAL', receipt);
      return receipt;
    }

    if (act === 'DRY_ROUTE_EAST_FLAGSTONES' || act === 'DRY_ROUTE_WEST_ARCADE') {
      const targetRoute = routes.find((r) => r.actionId === act);
      if (!targetRoute || targetRoute.blocked) {
        const receipt = {
          ok: false,
          action: act,
          errorCode: 'CANNOT_COMPLETE_ROUTE_BLOCKED',
          mutated: false,
          blockedRouteIds,
          chosenRouteId: null,
          driedPuddleIds: [],
          housesDarkInvariantHeld: state.houses.every((h) => h.lit === false),
        };
        state.lastActionReceipt = receipt;
        recordMutation('DRY_ROUTE_BLOCKED', receipt);
        return receipt;
      }

      const driedPuddleIds = [];
      for (const p of state.puddles) {
        if (targetRoute.puddleIds.includes(p.id)) {
          p.wetness = 0.04;
          p.roughness = computeSurfaceRoughnessFromWetness(p.wetness);
          p.isDry = true;
          driedPuddleIds.push(p.id);
        }
      }
      state.activeDryRouteId = targetRoute.routeId;
      if (epoch !== null) state.actionEpoch.lastCommittedEpoch = Number(epoch);
      const receipt = {
        ok: true,
        action: act,
        mutated: true,
        chosenRouteId: targetRoute.routeId,
        blockedRouteIds,
        driedPuddleIds,
        stillWetPuddleIds: state.puddles.filter((p) => !p.isDry).map((p) => p.id),
        housesDarkInvariantHeld: state.houses.every((h) => h.lit === false && h.windowEmissiveIntensity === 0),
        destinationLandmark: CORNER_LANDMARKS_V44.THE_ARCH.id,
      };
      state.lastActionReceipt = receipt;
      recordMutation('DRY_ROUTE_COMMITTED', receipt);
      return receipt;
    }

    if (act === 'LIGHT_CORNER_LANTERN') {
      state.lantern.lit = true;
      state.lantern.intensity = state.lantern.maxIntensity;
      if (epoch !== null) state.actionEpoch.lastCommittedEpoch = Number(epoch);
      const receipt = {
        ok: true,
        action: act,
        mutated: true,
        lanternLit: true,
        lanternIntensity: state.lantern.intensity,
        housesDarkInvariantHeld: state.houses.every((h) => h.lit === false && h.windowEmissiveIntensity === 0),
      };
      state.lastActionReceipt = receipt;
      recordMutation('LANTERN_LIT', receipt);
      return receipt;
    }

    if (act === 'EXTINGUISH_CORNER_LANTERN') {
      state.lantern.lit = false;
      state.lantern.intensity = 0.0;
      if (epoch !== null) state.actionEpoch.lastCommittedEpoch = Number(epoch);
      const receipt = {
        ok: true,
        action: act,
        mutated: true,
        lanternLit: false,
        lanternIntensity: 0.0,
        housesDarkInvariantHeld: state.houses.every((h) => h.lit === false && h.windowEmissiveIntensity === 0),
      };
      state.lastActionReceipt = receipt;
      recordMutation('LANTERN_EXTINGUISHED', receipt);
      return receipt;
    }

    return { ok: false, errorCode: 'ERR_UNREACHABLE' };
  }

  /**
   * Convenience planner for natural-language requests: picks the first unblocked route
   * or fails closed with CANNOT_COMPLETE_ROUTE_BLOCKED.
   */
  function planAndApplyBestDryWay({ epoch = null, progress = 1.0, keepHousesDark = true } = {}) {
    const routes = evaluateRoutes();
    const open = routes.find((r) => !r.blocked);
    if (!open) {
      return executeWorldAction({ action: 'CANNOT_COMPLETE_ROUTE_BLOCKED', epoch, progress, keepHousesDark });
    }
    return executeWorldAction({ action: open.actionId, epoch, progress, keepHousesDark });
  }

  function stepLighting(dtSec = 1 / 60) {
    state.tickCount += 1;
    state.simTimeSec += dtSec;
    if (state.lantern.lit) {
      if (state.reducedMotion) {
        state.lantern.intensity = state.lantern.maxIntensity;
      } else {
        const flicker = 1.0 + 0.042 * Math.sin(state.simTimeSec * 7.1) + 0.024 * Math.sin(state.simTimeSec * 12.7);
        state.lantern.intensity = Number((state.lantern.maxIntensity * flicker).toFixed(4));
      }
    } else {
      state.lantern.intensity = 0.0;
    }
    return getCrossingShotCompositingRig50mm();
  }

  function getCrossingShotCompositingRig50mm() {
    const wetCount = state.puddles.filter((p) => !p.isDry).length;
    const avgRoughness = Number(
      (state.puddles.reduce((acc, p) => acc + p.roughness, 0) / Math.max(1, state.puddles.length)).toFixed(4)
    );
    return {
      schemaVersion: state.schemaVersion,
      simTimeSec: Number(state.simTimeSec.toFixed(3)),
      camera50mm: {
        focalLengthMm: CROSSING_SHOT_50MM_PROFILE.focalLengthMm,
        sensorWidthMm: CROSSING_SHOT_50MM_PROFILE.sensorWidthMm,
        sensorHeightMm: CROSSING_SHOT_50MM_PROFILE.sensorHeightMm,
        verticalFovDeg: CROSSING_SHOT_50MM_PROFILE.verticalFovDeg,
        horizontalFovDeg: CROSSING_SHOT_50MM_PROFILE.horizontalFovDeg,
        apertureFStop: CROSSING_SHOT_50MM_PROFILE.apertureFStop,
        focusDistanceM: CROSSING_SHOT_50MM_PROFILE.focusDistanceM,
        position: [...CROSSING_SHOT_50MM_PROFILE.cameraPosition],
        target: [...CROSSING_SHOT_50MM_PROFILE.cameraTarget],
      },
      lightWrap: {
        skyRimWrapColorHex: CROSSING_SHOT_50MM_PROFILE.lightWrap.skyRimWrapColorHex,
        skyRimWrapStrength: CROSSING_SHOT_50MM_PROFILE.lightWrap.skyRimWrapStrength,
        lanternWarmWrapColorHex: CROSSING_SHOT_50MM_PROFILE.lightWrap.lanternWarmWrapColorHex,
        lanternWarmWrapStrength: state.lantern.lit
          ? CROSSING_SHOT_50MM_PROFILE.lightWrap.lanternWarmWrapStrengthLit
          : CROSSING_SHOT_50MM_PROFILE.lightWrap.lanternWarmWrapStrengthUnlit,
        edgeFeatherPx: CROSSING_SHOT_50MM_PROFILE.lightWrap.edgeFeatherPx,
        shoulderSpecularClamp: CROSSING_SHOT_50MM_PROFILE.lightWrap.shoulderSpecularClamp,
      },
      wetStoneContactShadow: {
        ...CROSSING_SHOT_50MM_PROFILE.wetStoneContactShadow,
        activeWetPuddleCount: wetCount,
        averageSurfaceRoughness: avgRoughness,
        specularReflectionBoost: wetCount > 0
          ? CROSSING_SHOT_50MM_PROFILE.wetStoneContactShadow.wetSpecularReflectionBoost
          : CROSSING_SHOT_50MM_PROFILE.wetStoneContactShadow.drySpecularReflectionBoost,
      },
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
    };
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

  function resetWorld() {
    state.tickCount = 0;
    state.simTimeSec = 0;
    state.obstacle = { ...CART_POSITIONS_V44.PARKED_SIDE, id: 'obstacle_street_cart', placementKey: 'PARKED_SIDE' };
    for (let i = 0; i < state.puddles.length; i++) {
      const def = PUDDLES_V44[i];
      state.puddles[i].wetness = def.initialWetness;
      state.puddles[i].roughness = computeSurfaceRoughnessFromWetness(def.initialWetness);
      state.puddles[i].isDry = false;
    }
    _enforceDarkHouses();
    state.lantern.lit = false;
    state.lantern.intensity = 0.0;
    state.actionEpoch.activeEpoch = 0;
    state.actionEpoch.lastCommittedEpoch = null;
    state.actionEpoch.revokedEpochs = [];
    state.activeDryRouteId = null;
    state.lastActionReceipt = null;
    state.mutationLog = [];
    return getCrossingShotCompositingRig50mm();
  }

  return {
    setObstaclePlacement,
    evaluateRoutes,
    setHouseLit,
    beginActionEpoch,
    revokeActionEpoch,
    executeWorldAction,
    planAndApplyBestDryWay,
    stepLighting,
    getCrossingShotCompositingRig50mm,
    getLightingAndCompositingState: getCrossingShotCompositingRig50mm,
    validateWorldInvariants,
    resetWorld,
    getMutationLog: () => state.mutationLog.map((m) => ({ ...m })),
  };
}
