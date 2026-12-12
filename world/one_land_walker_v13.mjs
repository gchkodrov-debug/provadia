/**
 * PROVADIA — FILE 203: ONE LAND ON-FOOT WALK CONTROLLER (v13.0.0-rc1)
 * "Walking IS the Travel · No Buttons, No Menus"
 *
 * Seamless first-person eye-level (2.05m) on-foot walking across Atlantis Waterfront,
 * up & across every arched ocean bridge and Avatar sky-bridge, and straight into all
 * 29 world islands (W01–W29) + Aurelia & Solnitsata without clicking a single button.
 *
 * Pure ES Module (Browser + Node headless safe):
 *  - Export: createOneLandWalkerV13(THREE, camera, controls, archipelago, opts)
 *  - Exposes window.PROVADIA_ONE_LAND with full interactive & cinema-grade 4K walk API:
 *      startWalkMode, exitWalkMode, isWalking, getPlayerPose, setPlayerPose,
 *      setWalkPathProgress(routeIds, u, options), getCurrentZone, getVisitedIslands,
 *      getBridgesCrossedCount, getIslandsCount, getBridgesCount, getArchipelago,
 *      update, dispose
 */

const EYE_HEIGHT = 2.05;
const WALK_SPEED = 6.2;
const SPRINT_SPEED = 11.0;
const KEY_TURN_SPEED = 1.65;
const DRAG_SENSITIVITY = 0.0042;
const MIN_PITCH = -0.82;
const MAX_PITCH = 0.92;
const SANCTUARY_PROMPT_RADIUS = 10.0;
const SURFER_TOOL_PROMPT_RADIUS = 12.0;
const DEFAULT_START_POS = { x: 18.0, y: 2.4, z: 32.0 };

function clamp(v, lo, hi) {
  return v < lo ? lo : (v > hi ? hi : v);
}

function wrapAngle(a) {
  let r = a;
  while (r > Math.PI) r -= Math.PI * 2;
  while (r < -Math.PI) r += Math.PI * 2;
  return r;
}

function lerpAngle(a, b, t) {
  const diff = wrapAngle(b - a);
  return a + diff * clamp(t, 0, 1);
}

function normalizeZoneInfo(surface, archipelago, x, z) {
  if (!surface) {
    return {
      zoneType: 'OCEAN',
      zoneId: 'OCEAN',
      worldCode: null,
      worldName: 'Provadia Ocean',
      instrument: '',
      bridgeId: null,
    };
  }
  const zoneType = String(surface.zoneType || surface.type || (surface.bridgeId ? 'BRIDGE' : 'ISLAND')).toUpperCase();
  const worldCode = surface.worldCode || surface.code || (zoneType === 'MAIN_CITY' ? 'MAIN_CITY_ATLANTIS' : null);
  const zoneId = surface.zoneId || surface.id || surface.bridgeId || worldCode || zoneType;
  let worldName = surface.worldName || surface.name || '';
  let instrument = surface.instrument || surface.motif || surface.portraitMotif || '';

  if ((!worldName || !instrument) && archipelago && Array.isArray(archipelago.islands)) {
    const match = archipelago.islands.find(
      (isl) => (worldCode && (isl.worldCode === worldCode || isl.code === worldCode || isl.id === worldCode))
        || (zoneId && (isl.id === zoneId || isl.worldCode === zoneId)),
    );
    if (match) {
      worldName = worldName || match.name || match.canonicalName || match.worldName || worldCode || '';
      instrument = instrument || match.instrument || match.portraitMotif || match.motif || '';
    }
  }
  if (!worldName && (zoneId === 'MAIN_CITY_ATLANTIS' || worldCode === 'MAIN_CITY_ATLANTIS')) {
    worldName = 'Atlantis Waterfront';
    instrument = instrument || 'The Living Heart';
  }
  return {
    zoneType,
    zoneId,
    worldCode: worldCode || (zoneType === 'MAIN_CITY' ? 'MAIN_CITY_ATLANTIS' : null),
    worldName: worldName || zoneId,
    instrument,
    bridgeId: surface.bridgeId || (zoneType === 'BRIDGE' ? zoneId : null),
    bridgeName: surface.bridgeName || surface.label || '',
    toWorldCode: surface.toWorldCode || surface.to || null,
    fromWorldCode: surface.fromWorldCode || surface.from || null,
  };
}

function isSurfaceWalkable(s) {
  if (!s || typeof s !== 'object') return false;
  if (s.walkable === false || s.onSurface === false) return false;
  return Number.isFinite(s.y);
}

function getIslandAnchorPos(island) {
  if (!island) return null;
  if (island.archwayPos && Number.isFinite(island.archwayPos.x)) return island.archwayPos;
  if (island.portalPos && Number.isFinite(island.portalPos.x)) return island.portalPos;
  if (island.sanctuaryPos && Number.isFinite(island.sanctuaryPos.x)) return island.sanctuaryPos;
  if (island.monumentPos && Number.isFinite(island.monumentPos.x)) return island.monumentPos;
  if (island.pos && Number.isFinite(island.pos.x)) return island.pos;
  if (island.center && Number.isFinite(island.center.x)) return island.center;
  if (Number.isFinite(island.x) && Number.isFinite(island.z)) {
    return { x: island.x, y: Number.isFinite(island.y) ? island.y : 2.4, z: island.z };
  }
  return null;
}

function getIslandInstrumentPos(island) {
  if (!island) return null;
  if (island.instrumentPos && Number.isFinite(island.instrumentPos.x)) return island.instrumentPos;
  if (island.monumentPos && Number.isFinite(island.monumentPos.x)) return island.monumentPos;
  if (island.pos && Number.isFinite(island.pos.x)) return island.pos;
  if (island.center && Number.isFinite(island.center.x)) return island.center;
  if (Number.isFinite(island.x) && Number.isFinite(island.z)) {
    return { x: island.x, y: Number.isFinite(island.y) ? island.y : 2.4, z: island.z };
  }
  return null;
}

export function createOneLandWalkerV13(THREE, camera, controls, archipelago, opts = {}) {
  const hasDom = typeof document !== 'undefined' && typeof window !== 'undefined';
  const onEnterIsland = typeof opts.onEnterIsland === 'function' ? opts.onEnterIsland : null;
  const onEnterHouse = typeof opts.onEnterHouse === 'function' ? opts.onEnterHouse : null;
  const onOpenSurferTool = typeof opts.onOpenSurferTool === 'function' ? opts.onOpenSurferTool : null;
  const onTalkFieldAgent = typeof opts.onTalkFieldAgent === 'function' ? opts.onTalkFieldAgent : null;
  const onWalkModeChange = typeof opts.onWalkModeChange === 'function' ? opts.onWalkModeChange : null;
  const getCitizenId = typeof opts.getCitizenId === 'function'
    ? opts.getCitizenId
    : () => opts.citizenId || (hasDom && window.__PROVADIA_CITIZEN_ID__) || 'CITIZEN_WALKER';

  // ---- Walker state ----
  const state = {
    walking: false,
    hudHidden: false,
    silentToast: false,
    hidePrompts: false,
    x: DEFAULT_START_POS.x,
    y: DEFAULT_START_POS.y,
    z: DEFAULT_START_POS.z,
    yaw: -0.95, // facing North-East toward Grand Bridge #1 & W02
    pitch: 0.02,
    speed: 0,
    stepDist: 0,
    bobOffset: 0,
    swayOffset: 0,
    currentZone: {
      zoneType: 'MAIN_CITY',
      zoneId: 'MAIN_CITY_ATLANTIS',
      worldCode: 'MAIN_CITY_ATLANTIS',
      worldName: 'Atlantis Waterfront',
      instrument: 'The Living Heart',
      bridgeId: null,
    },
    visitedIslands: [],
    visitedSet: new Set(),
    crossedBridgeIds: new Set(),
    bridgesCrossedCount: 0,
    nearSanctuary: null,
    nearLivingInstrument: null,
    nearFieldAgent: null,
    activePromptText: '',
    savedCameraPos: null,
    savedControlsTarget: null,
    savedControlsEnabled: true,
    lastRouteKey: null,
    lastRouteU: null,
  };

  // Input state
  const keys = Object.create(null);
  let pointerDragging = false;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let toastTimer = null;

  // Cached arc-length routes for instant 1,008-frame 4K scrubbing
  const routeCache = new Map();

  // ---- Subtle Zero-Button Floating DOM Elements (#one-land-crest & #one-land-house-prompt) ----
  let crestEl = null;
  let housePromptEl = null;

  function ensureDomOverlays() {
    if (!hasDom || !document.body) return;
    crestEl = document.getElementById('one-land-crest');
    if (!crestEl) {
      crestEl = document.createElement('div');
      crestEl.id = 'one-land-crest';
      crestEl.setAttribute('aria-live', 'polite');
      Object.assign(crestEl.style, {
        position: 'fixed',
        top: '28px',
        left: '50%',
        transform: 'translateX(-50%) translateY(-8px)',
        padding: '10px 24px',
        borderRadius: '999px',
        background: 'linear-gradient(180deg, rgba(10,16,26,0.78), rgba(14,22,34,0.68))',
        border: '1px solid rgba(240,201,117,0.52)',
        boxShadow: '0 8px 32px rgba(0,0,0,0.42), inset 0 0 18px rgba(84,236,255,0.14)',
        color: '#f7e5bc',
        fontFamily: 'Georgia, "Times New Roman", serif',
        fontSize: '13px',
        letterSpacing: '0.16em',
        textTransform: 'uppercase',
        textAlign: 'center',
        pointerEvents: 'none',
        userSelect: 'none',
        opacity: '0',
        transition: 'opacity 0.65s ease, transform 0.65s ease',
        zIndex: '48',
        whiteSpace: 'nowrap',
        maxWidth: '92vw',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      });
      document.body.appendChild(crestEl);
    }

    housePromptEl = document.getElementById('one-land-house-prompt');
    if (!housePromptEl) {
      housePromptEl = document.createElement('div');
      housePromptEl.id = 'one-land-house-prompt';
      Object.assign(housePromptEl.style, {
        position: 'fixed',
        bottom: '26px',
        left: '50%',
        transform: 'translateX(-50%)',
        padding: '8px 18px',
        borderRadius: '999px',
        background: 'rgba(8,14,22,0.72)',
        border: '1px solid rgba(84,236,255,0.45)',
        color: '#d8f6ff',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '12px',
        letterSpacing: '0.08em',
        pointerEvents: 'none',
        userSelect: 'none',
        opacity: '0',
        transition: 'opacity 0.35s ease',
        zIndex: '47',
      });
      document.body.appendChild(housePromptEl);
    }
  }

  function showCrestToast(title, subtitle) {
    if (!hasDom || state.silentToast) return;
    ensureDomOverlays();
    if (!crestEl) return;
    crestEl.textContent = subtitle ? `${title} — ${subtitle}` : title;
    crestEl.style.opacity = '1';
    crestEl.style.transform = 'translateX(-50%) translateY(0)';
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      if (crestEl) {
        crestEl.style.opacity = '0';
        crestEl.style.transform = 'translateX(-50%) translateY(-8px)';
      }
    }, 3600);
  }

  function hideCrestToast() {
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
    if (crestEl) {
      crestEl.style.opacity = '0';
      crestEl.style.transform = 'translateX(-50%) translateY(-8px)';
    }
  }

  function resolveMinedInstrumentName(island) {
    if (!island) return '';
    const wCode = String(island.worldCode || island.code || island.id || '').toUpperCase();
    if (wCode && archipelago && archipelago.filmMedallionsGroup && Array.isArray(archipelago.filmMedallionsGroup.children)) {
      const med = archipelago.filmMedallionsGroup.children.find(
        (c) => c && c.userData && c.userData.worldCode === wCode && typeof c.userData.minedInstrument === 'string' && c.userData.minedInstrument.trim(),
      );
      if (med) return med.userData.minedInstrument.trim();
    }
    const raw = island.minedInstrument || island.instrumentName || island.instrument || island.portraitMotif || island.motif || '';
    return typeof raw === 'string' ? raw.trim() : '';
  }

  function updateHousePrompt(sanctuaryIsland, instrumentIsland, fieldAgent = null) {
    state.nearSanctuary = sanctuaryIsland || null;
    state.nearLivingInstrument = instrumentIsland || null;
    state.nearFieldAgent = fieldAgent || null;
    let promptText = '';
    if ((fieldAgent || instrumentIsland || sanctuaryIsland) && state.walking && !state.hidePrompts) {
      if (fieldAgent) {
        const tag = fieldAgent.numberTag || `#${String(fieldAgent.agentNumber || 0).padStart(3, '0')}`;
        const worldTag = fieldAgent.stationWorld ? ` (${fieldAgent.stationWorld})` : '';
        const extraHints = instrumentIsland
          ? ' · Press T for Living Tool · Press E for houses'
          : (sanctuaryIsland ? ' · Press E for houses' : '');
        promptText = `Press F to speak with ${tag} ${fieldAgent.name}${worldTag}${extraHints}`;
      } else if (instrumentIsland) {
        const label = instrumentIsland.name || instrumentIsland.canonicalName || instrumentIsland.worldCode || 'World';
        const instName = resolveMinedInstrumentName(instrumentIsland);
        promptText = instName
          ? `Press T to open ${label} — ${instName} Surfer Living Tool · Press E to enter houses`
          : `Press T to open ${label} Surfer Living Tool · Press E to enter houses`;
      } else {
        const label = sanctuaryIsland.name || sanctuaryIsland.canonicalName || sanctuaryIsland.worldCode || 'World';
        promptText = `Press E to step inside ${label} houses`;
      }
    }
    state.activePromptText = promptText;
    if (!hasDom) return;
    ensureDomOverlays();
    if (!housePromptEl) return;
    if (promptText) {
      housePromptEl.textContent = promptText;
      housePromptEl.style.opacity = '1';
    } else {
      housePromptEl.style.opacity = '0';
    }
  }

  // ---- Fire-and-forget persistent walk checkpoint (ZERO blocking!) ----
  function postWalkCheckpoint(zoneInfo) {
    if (typeof fetch !== 'function') return;
    try {
      const payload = {
        citizenId: getCitizenId(),
        worldCode: zoneInfo.worldCode || zoneInfo.zoneId,
        zoneId: zoneInfo.zoneId,
        zoneType: zoneInfo.zoneType,
        visitedIslands: state.visitedIslands.slice(),
        bridgesCrossedCount: state.bridgesCrossedCount,
        position: {
          x: Math.round(state.x * 100) / 100,
          y: Math.round(state.y * 100) / 100,
          z: Math.round(state.z * 100) / 100,
        },
        timestampUtc: new Date().toISOString(),
      };
      fetch('/api/one-land/walk-checkpoint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true,
      }).catch(() => {});
    } catch (_) {
      // Never block or throw during walking
    }
  }

  // ---- Surface querying & bridge railing adhesion ----
  function querySurface(x, z) {
    if (archipelago && typeof archipelago.getWalkSurface === 'function') {
      try {
        return archipelago.getWalkSurface(x, z);
      } catch (_) {
        return null;
      }
    }
    // Fallback flat Atlantis quay if archipelago not attached
    if (Math.abs(x) <= 54 && Math.abs(z) <= 54) {
      return { walkable: true, y: 2.2, zoneType: 'MAIN_CITY', zoneId: 'MAIN_CITY_ATLANTIS', worldCode: 'MAIN_CITY_ATLANTIS', worldName: 'Atlantis Waterfront' };
    }
    return null;
  }

  function findSlideTarget(curX, curZ, dx, dz) {
    const direct = querySurface(curX + dx, curZ + dz);
    if (isSurfaceWalkable(direct)) {
      return { x: curX + dx, z: curZ + dz, surface: direct };
    }
    const stepLen = Math.hypot(dx, dz);
    if (stepLen < 1e-6) return null;
    const baseAngle = Math.atan2(dz, dx);
    const ux = dx / stepLen;
    const uz = dz / stepLen;

    // Glide cleanly along bridge railings / cliff rims using angled deflection probes
    const offsetsDeg = [15, -15, 30, -30, 45, -45, 60, -60, 72, -72, 82, -82];
    const scales = [0.95, 0.55];
    let best = null;
    let bestScore = -Infinity;

    for (let si = 0; si < scales.length; si += 1) {
      const dist = stepLen * scales[si];
      for (let oi = 0; oi < offsetsDeg.length; oi += 1) {
        const rad = baseAngle + (offsetsDeg[oi] * Math.PI) / 180;
        const tx = curX + Math.cos(rad) * dist;
        const tz = curZ + Math.sin(rad) * dist;
        const surf = querySurface(tx, tz);
        if (isSurfaceWalkable(surf)) {
          const score = (Math.cos(rad) * ux + Math.sin(rad) * uz) * scales[si];
          if (score > bestScore && score > 0.05) {
            bestScore = score;
            best = { x: tx, z: tz, surface: surf };
          }
        }
      }
      if (best) return best;
    }

    // Axis-aligned fallback
    const sx = querySurface(curX + dx, curZ);
    if (isSurfaceWalkable(sx)) return { x: curX + dx, z: curZ, surface: sx };
    const sz = querySurface(curX, curZ + dz);
    if (isSurfaceWalkable(sz)) return { x: curX, z: curZ + dz, surface: sz };

    return null;
  }

  // ---- Zone transitions & island/bridge arrival tracking ----
  function recordZoneTransition(surface, fireCheckpoint = true) {
    if (!surface) return;
    const info = normalizeZoneInfo(surface, archipelago, state.x, state.z);
    const prev = state.currentZone;
    const changed = !prev || prev.zoneId !== info.zoneId || prev.zoneType !== info.zoneType;
    state.currentZone = info;

    // Track islands & Main City in visitedIslands in arrival order
    const visitCode = (info.zoneType === 'MAIN_CITY')
      ? 'MAIN_CITY_ATLANTIS'
      : (info.zoneType === 'ISLAND' ? (info.worldCode || info.zoneId) : null);

    let newlyVisited = false;
    if (visitCode && !state.visitedSet.has(visitCode)) {
      state.visitedSet.add(visitCode);
      state.visitedIslands.push(visitCode);
      newlyVisited = true;
    }

    if (info.zoneType === 'BRIDGE' && info.bridgeId && !state.crossedBridgeIds.has(info.bridgeId)) {
      state.crossedBridgeIds.add(info.bridgeId);
      state.bridgesCrossedCount += 1;
    }

    if (changed) {
      if (info.zoneType === 'ISLAND') {
        const prefix = info.worldCode ? `ENTERING ${info.worldCode} · ` : 'ENTERING ';
        const nameUpper = String(info.worldName || info.zoneId).toUpperCase();
        const title = nameUpper.includes('ISLAND') ? `${prefix}${nameUpper}` : `${prefix}${nameUpper} ISLAND`;
        showCrestToast(title, info.instrument ? info.instrument.toUpperCase() : '');

        if (onEnterIsland) {
          const islObj = (archipelago && Array.isArray(archipelago.islands))
            ? archipelago.islands.find((i) => i.worldCode === info.worldCode || i.id === info.zoneId || i.code === info.worldCode)
            : null;
          try {
            onEnterIsland(islObj || info);
          } catch (_) { /* keep walking smooth */ }
        }
        if (fireCheckpoint) postWalkCheckpoint(info);
      } else if (info.zoneType === 'MAIN_CITY') {
        if (prev && prev.zoneType !== 'MAIN_CITY') {
          showCrestToast('RETURNING TO ATLANTIS WATERFRONT', 'MAIN CITY HARBOR');
          if (fireCheckpoint) postWalkCheckpoint(info);
        } else if (newlyVisited && fireCheckpoint) {
          postWalkCheckpoint(info);
        }
      } else if (info.zoneType === 'BRIDGE') {
        const bTitle = info.bridgeName ? `CROSSING ${info.bridgeName.toUpperCase()}` : 'CROSSING ARCHIPELAGO BRIDGE';
        const bSub = info.toWorldCode ? `TOWARD ${info.toWorldCode}` : '';
        showCrestToast(bTitle, bSub);
        if (fireCheckpoint) postWalkCheckpoint(info);
      }
    }
  }

  // ---- Sanctuary archway (< 10m) & Living Instrument Surfer Tool (< 12m) proximity check ----
  function checkSanctuaryProximity() {
    if (!archipelago || !Array.isArray(archipelago.islands)) {
      updateHousePrompt(null, null);
      return;
    }
    let nearestSanctuary = null;
    let bestSanctuaryDist = SANCTUARY_PROMPT_RADIUS;
    let nearestInstrument = null;
    let bestInstrumentDist = SURFER_TOOL_PROMPT_RADIUS;

    for (let i = 0; i < archipelago.islands.length; i += 1) {
      const isl = archipelago.islands[i];
      const code = String(isl.worldCode || isl.code || isl.id || '');
      if (!code || code === 'MAIN_CITY_ATLANTIS') continue;

      const anchor = getIslandAnchorPos(isl);
      if (anchor) {
        const d = Math.hypot(state.x - anchor.x, state.z - anchor.z);
        if (d < bestSanctuaryDist) {
          bestSanctuaryDist = d;
          nearestSanctuary = isl;
        }
      }

      if (/^W\d{2}$/.test(code)) {
        const instPos = getIslandInstrumentPos(isl);
        if (instPos) {
          const di = Math.hypot(state.x - instPos.x, state.z - instPos.z);
          if (di < bestInstrumentDist) {
            bestInstrumentDist = di;
            nearestInstrument = isl;
          }
        }
      }
    }

    let nearestFieldAgent = null;
    if (archipelago.fieldAgents && typeof archipelago.fieldAgents.getNearestFieldAgent === 'function') {
      try {
        nearestFieldAgent = archipelago.fieldAgents.getNearestFieldAgent(state.x, state.z, 6.5);
      } catch (_) {
        nearestFieldAgent = null;
      }
    }
    updateHousePrompt(nearestSanctuary || nearestInstrument, nearestInstrument, nearestFieldAgent);
  }

  function openNearbyFieldAgent() {
    const target = state.nearFieldAgent;
    if (!target || !Number.isFinite(target.agentNumber)) return false;
    if (onTalkFieldAgent) {
      try { onTalkFieldAgent(target.agentNumber, target); return true; } catch (_) {}
    }
    if (hasDom && window.PROVADIA_AGENT_HUD_V15 && typeof window.PROVADIA_AGENT_HUD_V15.open === 'function') {
      try {
        window.PROVADIA_AGENT_HUD_V15.open(target.agentNumber);
        return true;
      } catch (_) {}
    }
    return false;
  }

  function openNearbySurferTool() {
    const target = state.nearLivingInstrument;
    if (!target) return false;
    const wCode = String(target.worldCode || target.code || target.id || '').toUpperCase();
    if (!/^W\d{2}$/.test(wCode)) return false;
    if (onOpenSurferTool) {
      try { onOpenSurferTool(wCode, target); return true; } catch (_) {}
    }
    if (hasDom && window.PROVADIA_SURFER_V14 && typeof window.PROVADIA_SURFER_V14.open === 'function') {
      try {
        window.PROVADIA_SURFER_V14.open(wCode);
        return true;
      } catch (_) {}
    }
    return false;
  }

  // ---- Apply camera transform cleanly ----
  function syncCameraToWalker() {
    if (!camera) return;
    const eyeY = state.y + EYE_HEIGHT + state.bobOffset;
    const rightX = Math.cos(state.yaw);
    const rightZ = -Math.sin(state.yaw);
    camera.position.set(
      state.x + rightX * state.swayOffset,
      eyeY,
      state.z + rightZ * state.swayOffset,
    );
    camera.rotation.order = 'YXZ';
    camera.rotation.set(state.pitch, state.yaw, 0);
    camera.updateMatrixWorld();
  }

  // ---- Route builder & arc-length sampler for setWalkPathProgress(routeIds, u) ----
  function buildFallbackRoute(routeIds) {
    const pts = [];
    const lookupNode = (id) => {
      if (id === 'MAIN_CITY_ATLANTIS') return { x: 18.0, y: 2.4, z: 32.0, zoneType: 'MAIN_CITY', zoneId: 'MAIN_CITY_ATLANTIS', worldCode: 'MAIN_CITY_ATLANTIS', worldName: 'Atlantis Waterfront' };
      if (archipelago && Array.isArray(archipelago.islands)) {
        const found = archipelago.islands.find((i) => i.worldCode === id || i.code === id || i.id === id);
        if (found) {
          const c = found.pos || found.center || found;
          return { x: c.x || 0, y: c.y || found.deckY || 4.0, z: c.z || 0, zoneType: 'ISLAND', zoneId: found.id || id, worldCode: found.worldCode || id, worldName: found.name || id };
        }
      }
      return null;
    };
    const nodes = routeIds.map(lookupNode).filter(Boolean);
    for (let i = 0; i < nodes.length - 1; i += 1) {
      const a = nodes[i];
      const b = nodes[i + 1];
      const steps = 40;
      for (let s = 0; s < steps; s += 1) {
        const f = s / steps;
        const x = a.x + (b.x - a.x) * f;
        const z = a.z + (b.z - a.z) * f;
        const surf = querySurface(x, z);
        const y = isSurfaceWalkable(surf) ? surf.y : (a.y + (b.y - a.y) * f + Math.sin(f * Math.PI) * 3.5);
        pts.push({
          x,
          y,
          z,
          zoneType: surf?.zoneType || (f > 0.2 && f < 0.8 ? 'BRIDGE' : a.zoneType),
          zoneId: surf?.zoneId || (f > 0.2 && f < 0.8 ? `BRIDGE_${a.worldCode}_${b.worldCode}` : a.zoneId),
          worldCode: surf?.worldCode || (f < 0.5 ? a.worldCode : b.worldCode),
          worldName: surf?.worldName || (f < 0.5 ? a.worldName : b.worldName),
        });
      }
    }
    if (nodes.length > 0) pts.push(nodes[nodes.length - 1]);
    return pts;
  }

  function getArcLengthRoute(routeIds) {
    const ids = Array.isArray(routeIds) && routeIds.length > 0 ? routeIds : ['MAIN_CITY_ATLANTIS', 'W02', 'W15'];
    const key = ids.join('->');
    if (routeCache.has(key)) return routeCache.get(key);

    let raw = null;
    if (archipelago && typeof archipelago.getWalkRoute === 'function') {
      try {
        raw = archipelago.getWalkRoute(ids);
      } catch (_) {
        raw = null;
      }
    }
    if (!Array.isArray(raw) || raw.length < 2) {
      raw = buildFallbackRoute(ids);
    }
    if (!Array.isArray(raw) || raw.length < 2) {
      return null;
    }

    const cumDist = [0];
    let total = 0;
    for (let i = 1; i < raw.length; i += 1) {
      const a = raw[i - 1];
      const b = raw[i];
      total += Math.hypot(b.x - a.x, (b.y - a.y) * 0.5, b.z - a.z);
      cumDist.push(total);
    }

    const entry = { key, ids, points: raw, cumDist, totalLength: Math.max(total, 0.001) };
    routeCache.set(key, entry);
    return entry;
  }

  function sampleRouteAtDist(route, dist) {
    const d = clamp(dist, 0, route.totalLength);
    const { points, cumDist } = route;
    let lo = 0;
    let hi = cumDist.length - 1;
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1;
      if (cumDist[mid] <= d) lo = mid;
      else hi = mid;
    }
    const segLen = Math.max(cumDist[hi] - cumDist[lo], 1e-6);
    const t = clamp((d - cumDist[lo]) / segLen, 0, 1);
    const p0 = points[lo];
    const p1 = points[hi];
    const x = p0.x + (p1.x - p0.x) * t;
    const z = p0.z + (p1.z - p0.z) * t;
    const yInterp = p0.y + (p1.y - p0.y) * t;
    const surf = querySurface(x, z);
    const y = isSurfaceWalkable(surf) ? surf.y : yInterp;
    const metaPoint = t < 0.5 ? p0 : p1;
    return {
      x,
      y,
      z,
      dist: d,
      surface: isSurfaceWalkable(surf)
        ? surf
        : {
          walkable: true,
          y,
          zoneType: metaPoint.zoneType || 'BRIDGE',
          zoneId: metaPoint.zoneId || metaPoint.worldCode || 'PATH',
          worldCode: metaPoint.worldCode || null,
          worldName: metaPoint.worldName || metaPoint.worldCode || '',
          bridgeId: metaPoint.bridgeId || (metaPoint.zoneType === 'BRIDGE' ? metaPoint.zoneId : null),
          bridgeName: metaPoint.bridgeName || '',
        },
      lookAhead: metaPoint.lookAhead || null,
    };
  }

  // ---- Public API methods ----
  function startWalkMode(options = {}) {
    const hideHud = options.hideHud !== undefined ? Boolean(options.hideHud) : true;
    state.silentToast = Boolean(options.silentToast || options.hideToast);
    state.hidePrompts = Boolean(options.hidePrompts || options.hideToast);

    if (!state.walking && camera) {
      state.savedCameraPos = { x: camera.position.x, y: camera.position.y, z: camera.position.z };
      if (controls) {
        state.savedControlsEnabled = controls.enabled !== false;
        if (controls.target) {
          state.savedControlsTarget = { x: controls.target.x, y: controls.target.y, z: controls.target.z };
        }
      }
    }

    state.walking = true;
    state.hudHidden = hideHud;
    if (controls) controls.enabled = false;

    if (hasDom && document.body) {
      ensureDomOverlays();
      if (hideHud) document.body.classList.add('one-land-walking');
      else document.body.classList.remove('one-land-walking');
    }

    const startPos = options.startPos || DEFAULT_START_POS;
    const sx = Number.isFinite(startPos.x) ? startPos.x : DEFAULT_START_POS.x;
    const sz = Number.isFinite(startPos.z) ? startPos.z : DEFAULT_START_POS.z;
    let surf = querySurface(sx, sz);
    if (isSurfaceWalkable(surf)) {
      state.x = sx;
      state.z = sz;
      state.y = surf.y;
    } else {
      const defSurf = querySurface(DEFAULT_START_POS.x, DEFAULT_START_POS.z);
      state.x = DEFAULT_START_POS.x;
      state.z = DEFAULT_START_POS.z;
      state.y = isSurfaceWalkable(defSurf) ? defSurf.y : DEFAULT_START_POS.y;
      surf = defSurf || { walkable: true, y: state.y, zoneType: 'MAIN_CITY', zoneId: 'MAIN_CITY_ATLANTIS', worldCode: 'MAIN_CITY_ATLANTIS', worldName: 'Atlantis Waterfront' };
    }

    if (Number.isFinite(options.yaw)) state.yaw = options.yaw;
    else {
      // Face Grand Bridge #1 toward live W02 Living Mint Island (South-East Harbor -> W02 at ~78, 82)
      const w02 = (archipelago && Array.isArray(archipelago.islands))
        ? archipelago.islands.find((i) => i.worldCode === 'W02' || i.id === 'W02' || i.code === 'W02')
        : null;
      const tx = w02 ? (w02.pos?.x ?? w02.center?.x ?? w02.x ?? 78.0) : 78.0;
      const tz = w02 ? (w02.pos?.z ?? w02.center?.z ?? w02.z ?? 82.0) : 82.0;
      state.yaw = Math.atan2(-(tx - state.x), -(tz - state.z));
    }
    state.pitch = Number.isFinite(options.pitch) ? clamp(options.pitch, MIN_PITCH, MAX_PITCH) : 0.03;
    state.bobOffset = 0;
    state.swayOffset = 0;
    state.speed = 0;

    recordZoneTransition(surf, options.fireCheckpoint !== false);
    checkSanctuaryProximity();
    syncCameraToWalker();

    if (onWalkModeChange) {
      try { onWalkModeChange(true); } catch (_) {}
    }
    return getPlayerPose();
  }

  function exitWalkMode() {
    if (!state.walking && !state.hudHidden) return;
    state.walking = false;
    state.hudHidden = false;
    pointerDragging = false;
    for (const k of Object.keys(keys)) keys[k] = false;

    if (hasDom && document.body) {
      document.body.classList.remove('one-land-walking');
    }
    hideCrestToast();
    updateHousePrompt(null);

    if (controls) {
      if (controls.target && camera) {
        const fx = -Math.sin(state.yaw);
        const fz = -Math.cos(state.yaw);
        controls.target.set(state.x + fx * 12, state.y + 1.8, state.z + fz * 12);
      }
      controls.enabled = state.savedControlsEnabled !== false;
      if (typeof controls.update === 'function') controls.update();
    }

    if (onWalkModeChange) {
      try { onWalkModeChange(false); } catch (_) {}
    }
  }

  function toggleHudChrome() {
    if (!hasDom || !document.body) return;
    state.hudHidden = !state.hudHidden;
    if (state.hudHidden) document.body.classList.add('one-land-walking');
    else document.body.classList.remove('one-land-walking');
  }

  function isWalking() {
    return state.walking;
  }

  function getPlayerPose() {
    return {
      x: state.x,
      y: state.y,
      z: state.z,
      eyeY: state.y + EYE_HEIGHT + state.bobOffset,
      yaw: state.yaw,
      pitch: state.pitch,
      speed: state.speed,
      stepDist: state.stepDist,
      bobOffset: state.bobOffset,
      walking: state.walking,
      hudHidden: state.hudHidden,
    };
  }

  function setPlayerPose(pose = {}) {
    if (Number.isFinite(pose.x)) state.x = pose.x;
    if (Number.isFinite(pose.z)) state.z = pose.z;
    const surf = querySurface(state.x, state.z);
    if (pose.snapToSurface !== false && isSurfaceWalkable(surf)) {
      state.y = surf.y;
    } else if (Number.isFinite(pose.y)) {
      state.y = pose.y;
    }
    if (Number.isFinite(pose.yaw)) state.yaw = pose.yaw;
    if (Number.isFinite(pose.pitch)) state.pitch = clamp(pose.pitch, MIN_PITCH, MAX_PITCH);
    if (Number.isFinite(pose.bobOffset)) state.bobOffset = pose.bobOffset;
    if (isSurfaceWalkable(surf)) {
      recordZoneTransition(surf, pose.fireCheckpoint !== false);
    }
    checkSanctuaryProximity();
    syncCameraToWalker();
    return getPlayerPose();
  }

  function setWalkPathProgress(routeIds, u, options = {}) {
    const route = getArcLengthRoute(routeIds);
    if (!route) return getPlayerPose();

    const clampedU = clamp(Number.isFinite(u) ? u : 0, 0, 1);
    const fireCheckpoint = options.fireCheckpoint !== false;
    if (options.silentToast !== undefined) state.silentToast = Boolean(options.silentToast);
    if (options.hidePrompts !== undefined) state.hidePrompts = Boolean(options.hidePrompts);

    // If scrubbing forward along the same route across large jumps, sweep intermediate samples
    // so every crossed bridge & island is faithfully registered in visitedIslands!
    if (state.lastRouteKey === route.key && state.lastRouteU !== null && clampedU > state.lastRouteU + 0.04) {
      const sweepSteps = Math.min(24, Math.ceil((clampedU - state.lastRouteU) / 0.03));
      for (let s = 1; s < sweepSteps; s += 1) {
        const midU = state.lastRouteU + ((clampedU - state.lastRouteU) * s) / sweepSteps;
        const midSample = sampleRouteAtDist(route, midU * route.totalLength);
        state.x = midSample.x;
        state.y = midSample.y;
        state.z = midSample.z;
        recordZoneTransition(midSample.surface, fireCheckpoint);
      }
    }
    state.lastRouteKey = route.key;
    state.lastRouteU = clampedU;

    const dist = clampedU * route.totalLength;
    const cur = sampleRouteAtDist(route, dist);
    const aheadDist = Math.min(route.totalLength, dist + 9.5);
    const behindDist = Math.max(0, dist - 2.0);
    const ahead = sampleRouteAtDist(route, aheadDist);
    const behind = sampleRouteAtDist(route, behindDist);

    state.x = cur.x;
    state.y = cur.y;
    state.z = cur.z;
    state.stepDist = dist;

    // Subtle natural footstep head-bob (supports bobScale or stepBob boolean/number; 0 at exact endpoints)
    let bobScale = 1.0;
    if (Number.isFinite(options.bobScale)) bobScale = options.bobScale;
    else if (typeof options.stepBob === 'boolean') bobScale = options.stepBob ? 1.0 : 0.0;
    else if (Number.isFinite(options.stepBob)) bobScale = options.stepBob;
    const edgeFade = Math.min(1, dist / 2.0) * Math.min(1, (route.totalLength - dist) / 2.0);
    state.bobOffset = Math.sin(dist * 1.45) * 0.055 * bobScale * edgeFade;
    state.swayOffset = Math.cos(dist * 0.725) * 0.016 * bobScale * edgeFade;

    const yawOff = Number.isFinite(options.yawOffsetRad)
      ? options.yawOffsetRad
      : (Number.isFinite(options.yawOffset) ? options.yawOffset : 0);
    const pitchOff = Number.isFinite(options.pitchOffset) ? options.pitchOffset : 0;

    if (options.lookAt && Number.isFinite(options.lookAt.x) && Number.isFinite(options.lookAt.z)) {
      const dx = options.lookAt.x - state.x;
      const dy = (Number.isFinite(options.lookAt.y) ? options.lookAt.y : state.y + EYE_HEIGHT) - (state.y + EYE_HEIGHT);
      const dz = options.lookAt.z - state.z;
      state.yaw = Math.atan2(-dx, -dz) + yawOff;
      const computedPitch = Math.atan2(dy, Math.max(0.001, Math.hypot(dx, dz))) + pitchOff;
      state.pitch = clamp(Number.isFinite(options.pitchRad) ? options.pitchRad : computedPitch, MIN_PITCH, MAX_PITCH);
    } else {
      const lookDx = (aheadDist > dist + 0.2 ? ahead.x - cur.x : cur.x - behind.x);
      const lookDy = (aheadDist > dist + 0.2 ? ahead.y - cur.y : cur.y - behind.y);
      const lookDz = (aheadDist > dist + 0.2 ? ahead.z - cur.z : cur.z - behind.z);
      const horiz = Math.max(0.001, Math.hypot(lookDx, lookDz));
      let baseYaw = Math.atan2(-lookDx, -lookDz);
      let basePitch = clamp(Math.atan2(lookDy * 0.72 + 0.35, Math.max(4.5, horiz)), -0.35, 0.35);

      // Honor explicit scenic lookAhead only when it points >1m horizontally ahead of the walker
      // (avoids degenerate zero-length lookAhead at the final u=1.0 waypoint).
      if (cur.lookAhead && Number.isFinite(cur.lookAhead.x) && Number.isFinite(cur.lookAhead.z)
        && (clampedU >= 0.88 || aheadDist <= dist + 0.25)) {
        const laDx = cur.lookAhead.x - state.x;
        const laDz = cur.lookAhead.z - state.z;
        const laHoriz = Math.hypot(laDx, laDz);
        if (laHoriz > 1.0) {
          const rawLaY = Number.isFinite(cur.lookAhead.y) ? cur.lookAhead.y : state.y;
          const targetEyeY = rawLaY <= state.y + 1.0 ? (rawLaY + EYE_HEIGHT + 0.35) : (rawLaY + 0.35);
          const laDy = targetEyeY - (state.y + EYE_HEIGHT);
          const laYaw = Math.atan2(-laDx, -laDz);
          const laPitch = clamp(Math.atan2(laDy, laHoriz), -0.08, 0.32);
          const blend = aheadDist <= dist + 0.25 ? 1.0 : clamp((clampedU - 0.88) / 0.12, 0, 1);
          baseYaw = lerpAngle(baseYaw, laYaw, blend);
          basePitch = basePitch + (laPitch - basePitch) * blend;
        }
      }

      state.yaw = baseYaw + yawOff;
      state.pitch = clamp(
        Number.isFinite(options.pitchRad) ? options.pitchRad : (basePitch + pitchOff),
        MIN_PITCH,
        MAX_PITCH,
      );
    }

    recordZoneTransition(cur.surface, fireCheckpoint);
    checkSanctuaryProximity();
    syncCameraToWalker();

    return {
      x: state.x,
      y: state.y,
      z: state.z,
      eyeY: state.y + EYE_HEIGHT + state.bobOffset,
      yaw: state.yaw,
      pitch: state.pitch,
      u: clampedU,
      totalLength: route.totalLength,
      distTraveled: dist,
      zoneId: state.currentZone.zoneId,
      zoneType: state.currentZone.zoneType,
      worldCode: state.currentZone.worldCode,
      worldName: state.currentZone.worldName,
      currentZone: Object.assign({}, state.currentZone),
      visitedIslands: state.visitedIslands.slice(),
      bridgesCrossedCount: state.bridgesCrossedCount,
    };
  }

  function update(dt) {
    if (!state.walking) return;
    const clampedDt = clamp(Number.isFinite(dt) ? dt : 0.016, 0, 0.08);

    // Yaw turning via Q / E (when E is not right next to a sanctuary doorway)
    let turn = 0;
    if (keys.KeyQ) turn += 1;
    if (keys.KeyE && !state.nearSanctuary) turn -= 1;
    if (turn !== 0) {
      state.yaw = wrapAngle(state.yaw + turn * KEY_TURN_SPEED * clampedDt);
    }

    // Horizontal movement input (WASD + Arrow keys)
    let moveForward = 0;
    let moveRight = 0;
    if (keys.KeyW || keys.ArrowUp) moveForward += 1;
    if (keys.KeyS || keys.ArrowDown) moveForward -= 1;
    if (keys.KeyD || keys.ArrowRight) moveRight += 1;
    if (keys.KeyA || keys.ArrowLeft) moveRight -= 1;

    const inputLen = Math.hypot(moveForward, moveRight);
    if (inputLen > 0) {
      moveForward /= inputLen;
      moveRight /= inputLen;
      const targetSpeed = (keys.ShiftLeft || keys.ShiftRight) ? SPRINT_SPEED : WALK_SPEED;
      const fx = -Math.sin(state.yaw);
      const fz = -Math.cos(state.yaw);
      const rx = Math.cos(state.yaw);
      const rz = -Math.sin(state.yaw);
      const dx = (fx * moveForward + rx * moveRight) * targetSpeed * clampedDt;
      const dz = (fz * moveForward + rz * moveRight) * targetSpeed * clampedDt;

      const moved = findSlideTarget(state.x, state.z, dx, dz);
      if (moved) {
        const actualDist = Math.hypot(moved.x - state.x, moved.z - state.z);
        state.x = moved.x;
        state.z = moved.z;
        const smoothFactor = clamp(clampedDt * 14, 0, 1);
        state.y += (moved.surface.y - state.y) * smoothFactor;
        state.stepDist += actualDist;
        state.speed = clampedDt > 1e-5 ? actualDist / clampedDt : 0;
        const bobAmp = clamp(state.speed / WALK_SPEED, 0, 1.15);
        state.bobOffset = Math.sin(state.stepDist * 1.45) * 0.055 * bobAmp;
        state.swayOffset = Math.cos(state.stepDist * 0.725) * 0.016 * bobAmp;
        recordZoneTransition(moved.surface, true);
        checkSanctuaryProximity();
      } else {
        state.speed = 0;
        state.bobOffset *= Math.max(0, 1 - clampedDt * 10);
        state.swayOffset *= Math.max(0, 1 - clampedDt * 10);
      }
    } else {
      state.speed = 0;
      state.bobOffset *= Math.max(0, 1 - clampedDt * 10);
      state.swayOffset *= Math.max(0, 1 - clampedDt * 10);
    }

    syncCameraToWalker();
  }

  // ---- Input event listeners (safe in browser, skipped in Node) ----
  function isTypingInField(ev) {
    const t = ev && ev.target;
    if (!t || !t.tagName) return false;
    const tag = t.tagName.toUpperCase();
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || t.isContentEditable;
  }

  function onKeyDown(ev) {
    if (!state.walking || isTypingInField(ev)) return;
    const code = ev.code;
    keys[code] = true;

    if (code === 'Escape') {
      ev.preventDefault();
      exitWalkMode();
      return;
    }
    if (code === 'KeyM') {
      ev.preventDefault();
      toggleHudChrome();
      return;
    }
    if (code === 'KeyF' && state.nearFieldAgent) {
      ev.preventDefault();
      openNearbyFieldAgent();
      return;
    }
    if (code === 'KeyT' && state.nearLivingInstrument) {
      ev.preventDefault();
      openNearbySurferTool();
      return;
    }
    if (code === 'KeyE' && (state.nearSanctuary || state.nearLivingInstrument)) {
      ev.preventDefault();
      const target = state.nearSanctuary || state.nearLivingInstrument;
      const wCode = target.worldCode || target.code || target.id;
      if (onEnterHouse && wCode) {
        exitWalkMode();
        try { onEnterHouse(wCode, target); } catch (_) {}
      }
      return;
    }
    if (code === 'ArrowUp' || code === 'ArrowDown' || code === 'ArrowLeft' || code === 'ArrowRight' || code === 'Space') {
      ev.preventDefault();
    }
  }

  function onKeyUp(ev) {
    if (!ev || !ev.code) return;
    keys[ev.code] = false;
  }

  function onPointerDown(ev) {
    if (!state.walking) return;
    if (ev.target && ev.target.tagName && ev.target.tagName.toUpperCase() !== 'CANVAS') return;
    pointerDragging = true;
    lastPointerX = ev.clientX;
    lastPointerY = ev.clientY;
  }

  function onPointerMove(ev) {
    if (!state.walking || !pointerDragging) return;
    const dx = ev.clientX - lastPointerX;
    const dy = ev.clientY - lastPointerY;
    lastPointerX = ev.clientX;
    lastPointerY = ev.clientY;
    state.yaw = wrapAngle(state.yaw - dx * DRAG_SENSITIVITY);
    state.pitch = clamp(state.pitch - dy * DRAG_SENSITIVITY, MIN_PITCH, MAX_PITCH);
    syncCameraToWalker();
  }

  function onPointerUp() {
    pointerDragging = false;
  }

  if (hasDom) {
    window.addEventListener('keydown', onKeyDown, { passive: false });
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('blur', onPointerUp);
  }

  function dispose() {
    exitWalkMode();
    if (hasDom) {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('blur', onPointerUp);
    }
    routeCache.clear();
  }

  function getCurrentZone() {
    return Object.assign({}, state.currentZone);
  }

  function getVisitedIslands() {
    return state.visitedIslands.slice();
  }

  function getBridgesCrossedCount() {
    return state.bridgesCrossedCount;
  }

  function getIslandsCount() {
    if (!archipelago || !Array.isArray(archipelago.islands)) return 0;
    const worldIslands = archipelago.islands.filter((i) => /^W\d{2}$/.test(String(i.worldCode || i.code || i.id || '')));
    return worldIslands.length > 0 ? worldIslands.length : archipelago.islands.length;
  }

  function getBridgesCount() {
    return (archipelago && Array.isArray(archipelago.bridges)) ? archipelago.bridges.length : 0;
  }

  function getArchipelago() {
    return archipelago;
  }

  const api = {
    startWalkMode,
    exitWalkMode,
    toggleHudChrome,
    isWalking,
    getPlayerPose,
    setPlayerPose,
    setWalkPathProgress,
    getCurrentZone,
    getVisitedIslands,
    getBridgesCrossedCount,
    getIslandsCount,
    getBridgesCount,
    getArchipelago,
    getNearLivingInstrument: () => state.nearLivingInstrument,
    getNearFieldAgent: () => state.nearFieldAgent,
    getActivePromptText: () => state.activePromptText,
    openNearbySurferTool,
    openNearbyFieldAgent,
    update,
    dispose,
  };

  if (hasDom) {
    window.PROVADIA_ONE_LAND = api;
  }

  return api;
}
