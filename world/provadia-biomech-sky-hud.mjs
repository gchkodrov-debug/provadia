/**
 * PROVADIA v47.1.0-LIVE — Palm-Projected Bio-Hologram Sky HUD & Living Grid Build Bridge
 * Pure Browser + Node-safe Three.js ES module (UTF-8 NO-BOM, $0.00 forever, zero <video>, zero paid APIs).
 *
 * Features:
 *   - Palm-projected Bio-Hologram Sky HUD:
 *       "PERSONAL AGENT // FREE CITIZEN CORE"
 *       "LIVING GRID VERIFIED // >=95/100"
 *   - 3D Wireframe "EVOLUTION" Blueprint Projection (articulated wireframe citadel + orbital scan ring)
 *   - Deterministic verifyScenePlacement() (bounds, rotated OBB obstacle collision, doorway clearance, grounding)
 *   - Fail-closed Meta-Gate >= 95/100 integration with:
 *       POST /api/v47/living-grid/build
 *       POST /api/v47/living-grid/undo
 */

export const AGENT_FEE_USD = 0;
export const META_GATE_MIN_SCORE = 95;
export const HUD_TITLE_LINE = 'PERSONAL AGENT // FREE CITIZEN CORE';
export const HUD_VERIFIED_PREFIX = 'LIVING GRID VERIFIED';
export const BLUEPRINT_CODENAME = 'EVOLUTION';

function clamp(v, lo, hi) {
  const n = Number(v);
  if (!Number.isFinite(n)) return lo;
  return Math.max(lo, Math.min(hi, n));
}

export function rotatedHalfExtents(w, d, rotY = 0) {
  const c = Math.abs(Math.cos(rotY));
  const s = Math.abs(Math.sin(rotY));
  return {
    hw: (w * c + d * s) * 0.5,
    hd: (w * s + d * c) * 0.5,
  };
}

/**
 * Deterministic 3D scene placement verification (zero fake ok:true).
 * Checks finite transforms, buildable bounds, doorway clearance, obstacle OBB separation, and floor grounding.
 */
export function verifyScenePlacement(candidate, space = {}) {
  const checks = [];
  if (!candidate || typeof candidate !== 'object') {
    return { ok: false, score: 0, code: 'INVALID_CANDIDATE', checks: [{ id: 'CANDIDATE', ok: false }] };
  }

  const x = Number(candidate.x);
  const y = Number(candidate.y ?? 0);
  const z = Number(candidate.z);
  const rotY = Number(candidate.rotY ?? 0);
  const w = Number(candidate.w ?? 1.5);
  const d = Number(candidate.d ?? 1.5);
  const h = Number(candidate.h ?? 2.0);

  const finiteOk = [x, y, z, rotY, w, d, h].every(Number.isFinite) && w > 0.05 && d > 0.05 && h > 0.05;
  checks.push({ id: 'FINITE_TRANSFORM', ok: finiteOk });
  if (!finiteOk) {
    return { ok: false, score: 0, code: 'NON_FINITE_OR_ZERO_EXTENTS', checks };
  }

  const bounds = space.bounds || { minX: -24, maxX: 24, minZ: -24, maxZ: 24, floorY: 0 };
  const { hw, hd } = rotatedHalfExtents(w, d, rotY);
  const minX = x - hw;
  const maxX = x + hw;
  const minZ = z - hd;
  const maxZ = z + hd;

  const inBounds = minX >= bounds.minX && maxX <= bounds.maxX && minZ >= bounds.minZ && maxZ <= bounds.maxZ;
  checks.push({ id: 'IN_BOUNDS', ok: inBounds });

  const floorY = Number.isFinite(bounds.floorY) ? bounds.floorY : 0;
  const grounded = Math.abs(y - floorY) <= 0.15;
  checks.push({ id: 'GROUNDED_DATUM', ok: grounded, deltaY: Number((y - floorY).toFixed(4)) });

  let doorwayClear = true;
  const doorways = Array.isArray(space.doorways) ? space.doorways : [];
  for (const dz of doorways) {
    const blocks = !(maxX <= dz.minX || minX >= dz.maxX || maxZ <= dz.minZ || minZ >= dz.maxZ);
    if (blocks) {
      doorwayClear = false;
      break;
    }
  }
  checks.push({ id: 'DOORWAY_CLEARANCE', ok: doorwayClear });

  let obstacleClear = true;
  let collidedId = null;
  const obstacles = Array.isArray(space.obstacles) ? space.obstacles : [];
  for (const ob of obstacles) {
    if (ob.id && ob.id === candidate.id) continue;
    const oExt = rotatedHalfExtents(Number(ob.w || 1), Number(ob.d || 1), Number(ob.rotY || 0));
    const overlap = !(
      maxX <= Number(ob.x) - oExt.hw + 0.04 ||
      minX >= Number(ob.x) + oExt.hw - 0.04 ||
      maxZ <= Number(ob.z) - oExt.hd + 0.04 ||
      minZ >= Number(ob.z) + oExt.hd - 0.04
    );
    if (overlap) {
      obstacleClear = false;
      collidedId = ob.id || 'OBSTACLE';
      break;
    }
  }
  checks.push({ id: 'OBSTACLE_CLEARANCE', ok: obstacleClear, collidedId });

  const passedCount = checks.filter((c) => c.ok).length;
  const score = Math.round((passedCount / checks.length) * 100);
  const ok = inBounds && grounded && doorwayClear && obstacleClear;
  const code = !inBounds
    ? 'OUT_OF_BOUNDS'
    : !grounded
      ? 'FLOATING_OR_SUNKEN'
      : !doorwayClear
        ? 'BLOCKS_DOORWAY'
        : !obstacleClear
          ? 'COLLIDES_WITH_OBSTACLE'
          : 'PLACEMENT_VERIFIED';

  return {
    ok,
    score,
    code,
    footprint: { minX, maxX, minZ, maxZ, y },
    checks,
  };
}

function buildHudTexture(THREE, state) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;

  function redraw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, 'rgba(6, 16, 34, 0.90)');
    grad.addColorStop(1, 'rgba(14, 10, 38, 0.86)');
    ctx.fillStyle = grad;
    ctx.fillRect(6, 6, canvas.width - 12, canvas.height - 12);

    ctx.strokeStyle = state.lastMetaGateScore >= META_GATE_MIN_SCORE ? '#4cf0b4' : '#54e8ff';
    ctx.lineWidth = 3;
    ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);

    ctx.font = 'bold 26px Consolas, monospace';
    ctx.fillStyle = '#54e8ff';
    ctx.fillText(HUD_TITLE_LINE, 28, 54);

    const badgeText = state.lastMetaGateScore !== null
      ? `${HUD_VERIFIED_PREFIX} // ${state.lastMetaGateScore}/100`
      : `${HUD_VERIFIED_PREFIX} // >=${META_GATE_MIN_SCORE}/100`;
    ctx.font = 'bold 28px Consolas, monospace';
    ctx.fillStyle = state.lastMetaGateScore !== null && state.lastMetaGateScore < META_GATE_MIN_SCORE ? '#fb7185' : '#4cf0b4';
    ctx.fillText(badgeText, 28, 106);

    ctx.font = 'bold 20px Consolas, monospace';
    ctx.fillStyle = '#ecc46a';
    ctx.fillText(`BLUEPRINT: ${BLUEPRINT_CODENAME} · AGENT FEE: $0.00 · BUILT: ${state.committedBuilds.length}`, 28, 156);

    ctx.font = '18px Consolas, monospace';
    ctx.fillStyle = '#dbeeff';
    ctx.fillText(`STATUS: ${state.statusLabel} · OPENROUTER SYNC: 0`, 28, 206);
    tex.needsUpdate = true;
  }

  redraw();
  return { texture: tex, redraw, canvas };
}

/**
 * Mounts the palm-projected Bio-Hologram Sky HUD + 3D Wireframe EVOLUTION Blueprint.
 */
export function mountBiomechSkyHud(THREE, opts = {}) {
  const apiBase = String(opts.apiBase || '').replace(/\/+$/, '');
  const fetchImpl = opts.fetchImpl || (typeof fetch === 'function' ? fetch.bind(globalThis) : null);
  const getHeaders = typeof opts.getHeaders === 'function' ? opts.getHeaders : null;
  const reducedMotion = Boolean(opts.reducedMotion);

  const state = {
    agentFeeUsd: AGENT_FEE_USD,
    openrouterSyncCalls: 0,
    blueprintCodename: BLUEPRINT_CODENAME,
    visible: opts.visible !== false,
    reducedMotion,
    simTime: 0,
    statusLabel: 'STANDBY_READY',
    lastMetaGateScore: null,
    lastPlacementCheck: null,
    committedBuilds: [],
    undoHistory: [],
  };

  // --- 3D Hierarchy ---
  const root = new THREE.Group();
  root.name = 'PROVADIA_BIOMECH_SKY_HUD_V47';
  root.visible = state.visible;

  const disposables = { geometries: [], materials: [], textures: [] };
  const trackGeo = (g) => { disposables.geometries.push(g); return g; };
  const trackMat = (m) => { disposables.materials.push(m); return m; };

  // 1. Palm Projection Cone (cyan-violet beam)
  const coneGeo = trackGeo(new THREE.ConeGeometry(0.95, 1.45, 24, 1, true));
  const coneMat = trackMat(new THREE.MeshBasicMaterial({
    color: 0x54e8ff,
    transparent: true,
    opacity: 0.16,
    side: THREE.DoubleSide,
    depthWrite: false,
  }));
  const projCone = new THREE.Mesh(coneGeo, coneMat);
  projCone.rotation.x = Math.PI;
  projCone.position.y = 0.72;
  root.add(projCone);

  // 2. 3D Wireframe EVOLUTION Blueprint Projection
  const evolutionGroup = new THREE.Group();
  evolutionGroup.name = 'EVOLUTION_Wireframe_Blueprint';
  evolutionGroup.position.set(0, 1.42, 0);

  const wireMat = trackMat(new THREE.LineBasicMaterial({ color: 0x54e8ff, transparent: true, opacity: 0.92 }));
  const goldWireMat = trackMat(new THREE.LineBasicMaterial({ color: 0xecc46a, transparent: true, opacity: 0.88 }));

  const towerBaseGeo = trackGeo(new THREE.CylinderGeometry(0.32, 0.44, 0.55, 6));
  const towerSpireGeo = trackGeo(new THREE.ConeGeometry(0.32, 0.52, 6));
  const towerBaseEdges = trackGeo(new THREE.EdgesGeometry(towerBaseGeo));
  const towerSpireEdges = trackGeo(new THREE.EdgesGeometry(towerSpireGeo));

  const wireBase = new THREE.LineSegments(towerBaseEdges, wireMat);
  wireBase.position.y = 0.28;
  const wireSpire = new THREE.LineSegments(towerSpireEdges, goldWireMat);
  wireSpire.position.y = 0.82;

  const scanRingGeo = trackGeo(new THREE.TorusGeometry(0.56, 0.014, 8, 36));
  const scanRingMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x4cf0b4, transparent: true, opacity: 0.85 }));
  const scanRing = new THREE.Mesh(scanRingGeo, scanRingMat);
  scanRing.rotation.x = Math.PI * 0.5;
  scanRing.position.y = 0.42;

  evolutionGroup.add(wireBase, wireSpire, scanRing);
  root.add(evolutionGroup);

  // 3. Sky HUD Plate ("PERSONAL AGENT // FREE CITIZEN CORE" + "LIVING GRID VERIFIED // >=95/100")
  const hudTexObj = buildHudTexture(THREE, state);
  if (hudTexObj?.texture) disposables.textures.push(hudTexObj.texture);

  const plateGeo = trackGeo(new THREE.PlaneGeometry(2.1, 0.7));
  const plateMat = trackMat(new THREE.MeshBasicMaterial({
    color: 0xffffff,
    map: hudTexObj ? hudTexObj.texture : null,
    transparent: true,
    opacity: 0.94,
    side: THREE.DoubleSide,
  }));
  const hudPlate = new THREE.Mesh(plateGeo, plateMat);
  hudPlate.name = 'BioHologram_SkyHUD_Plate';
  hudPlate.position.set(0, 2.55, 0);
  root.add(hudPlate);

  if (opts.parent && typeof opts.parent.add === 'function') {
    opts.parent.add(root);
  }

  function refreshHud() {
    if (hudTexObj) hudTexObj.redraw();
  }

  /**
   * Fail-closed Living Grid Build request:
   *   1) Runs deterministic verifyScenePlacement() first.
   *   2) Calls POST /api/v47/living-grid/build.
   *   3) Rejects any response with !res.ok or metaGateScore < 95.
   */
  async function requestLivingGridBuild(blueprintSpec, { playerId, space = {} } = {}) {
    if (!playerId || typeof playerId !== 'string') {
      state.statusLabel = 'ERR_PLAYER_ID_REQUIRED';
      refreshHud();
      return { ok: false, code: 'PLAYER_ID_REQUIRED' };
    }
    const placement = verifyScenePlacement(blueprintSpec, space);
    state.lastPlacementCheck = placement;
    if (!placement.ok) {
      state.statusLabel = `PLACEMENT_BLOCKED:${placement.code}`;
      refreshHud();
      return { ok: false, code: 'PLACEMENT_BLOCKED', placement };
    }
    if (!fetchImpl) {
      state.statusLabel = 'ERR_FETCH_UNAVAILABLE';
      refreshHud();
      return { ok: false, code: 'FETCH_UNAVAILABLE' };
    }

    state.statusLabel = 'VERIFYING_META_GATE';
    refreshHud();

    try {
      const extraHeaders = {};
      if (getHeaders) {
        for (const [k, v] of Object.entries(getHeaders() || {})) {
          const lk = String(k).toLowerCase();
          if (lk !== 'content-type' && lk !== 'x-provadia-player-id') extraHeaders[k] = v;
        }
      }
      const res = await fetchImpl(`${apiBase}/api/v47/living-grid/build`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...extraHeaders, 'X-Provadia-Player-Id': playerId },
        body: JSON.stringify({
          playerId,
          blueprintCodename: BLUEPRINT_CODENAME,
          blueprintSpec,
          placementProof: placement,
          minMetaGateScore: META_GATE_MIN_SCORE,
        }),
      });
      const data = res ? await res.json().catch(() => null) : null;
      const score = Number(data?.metaGateScore);

      if (!res || !res.ok || !data || data.ok !== true || !Number.isFinite(score) || score < META_GATE_MIN_SCORE) {
        state.lastMetaGateScore = Number.isFinite(score) ? score : 0;
        state.statusLabel = Number.isFinite(score) && score < META_GATE_MIN_SCORE
          ? `REJECTED_META_GATE_${score}`
          : 'BUILD_REJECTED_BY_SERVER';
        refreshHud();
        return {
          ok: false,
          code: Number.isFinite(score) && score < META_GATE_MIN_SCORE ? 'META_GATE_BELOW_95' : 'BUILD_REJECTED',
          metaGateScore: Number.isFinite(score) ? score : null,
          serverResponse: data,
        };
      }

      const buildRecord = {
        buildId: String(data.buildId || `bld_${Date.now().toString(36)}`),
        playerId,
        blueprintSpec: JSON.parse(JSON.stringify(blueprintSpec)),
        metaGateScore: score,
        committedAtUtc: data.committedAtUtc || new Date().toISOString(),
      };
      state.committedBuilds.push(buildRecord);
      state.lastMetaGateScore = score;
      state.statusLabel = `VERIFIED_COMMIT_${buildRecord.buildId}`;
      refreshHud();
      return { ok: true, code: 'LIVING_GRID_VERIFIED', buildRecord, metaGateScore: score };
    } catch (err) {
      state.statusLabel = 'BUILD_NETWORK_ERROR';
      refreshHud();
      return { ok: false, code: 'BUILD_NETWORK_ERROR', detail: String(err?.message || err) };
    }
  }

  /**
   * Fail-closed Living Grid Undo request:
   * Calls POST /api/v47/living-grid/undo and pops local committed build ONLY on verified server ACK.
   */
  async function requestLivingGridUndo({ playerId, buildId = null } = {}) {
    if (!playerId || typeof playerId !== 'string') {
      return { ok: false, code: 'PLAYER_ID_REQUIRED' };
    }
    const targetId = buildId || (state.committedBuilds.length ? state.committedBuilds[state.committedBuilds.length - 1].buildId : null);
    if (!targetId) {
      return { ok: false, code: 'NOTHING_TO_UNDO' };
    }
    if (!fetchImpl) {
      return { ok: false, code: 'FETCH_UNAVAILABLE' };
    }

    try {
      const extraHeaders = {};
      if (getHeaders) {
        for (const [k, v] of Object.entries(getHeaders() || {})) {
          const lk = String(k).toLowerCase();
          if (lk !== 'content-type' && lk !== 'x-provadia-player-id') extraHeaders[k] = v;
        }
      }
      const res = await fetchImpl(`${apiBase}/api/v47/living-grid/undo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...extraHeaders, 'X-Provadia-Player-Id': playerId },
        body: JSON.stringify({ playerId, buildId: targetId }),
      });
      const data = res ? await res.json().catch(() => null) : null;
      if (!res || !res.ok || !data || data.ok !== true || data.undone !== true) {
        state.statusLabel = 'UNDO_REJECTED_BY_SERVER';
        refreshHud();
        return { ok: false, code: 'UNDO_REJECTED', serverResponse: data };
      }

      const idx = state.committedBuilds.findIndex((b) => b.buildId === targetId);
      if (idx >= 0) {
        const [removed] = state.committedBuilds.splice(idx, 1);
        state.undoHistory.push(removed);
      }
      state.statusLabel = `UNDONE_${targetId}`;
      refreshHud();
      return { ok: true, code: 'LIVING_GRID_UNDONE', undoneBuildId: targetId, remainingBuilds: state.committedBuilds.length };
    } catch (err) {
      state.statusLabel = 'UNDO_NETWORK_ERROR';
      refreshHud();
      return { ok: false, code: 'UNDO_NETWORK_ERROR', detail: String(err?.message || err) };
    }
  }

  function stepFrame(dt = 1 / 60, camera = null) {
    const safeDt = clamp(dt, 0, 0.1);
    state.simTime += safeDt;
    if (!state.reducedMotion) {
      evolutionGroup.rotation.y += safeDt * 0.55;
      scanRing.position.y = 0.45 + Math.sin(state.simTime * 2.2) * 0.34;
    }
    if (camera && typeof hudPlate.lookAt === 'function' && camera.position) {
      hudPlate.lookAt(camera.position);
    }
  }

  function setReducedMotion(flag) {
    state.reducedMotion = Boolean(flag);
    return state.reducedMotion;
  }

  function setVisible(flag) {
    state.visible = Boolean(flag);
    root.visible = state.visible;
    return state.visible;
  }

  function dispose() {
    if (root.parent) root.parent.remove(root);
    disposables.geometries.forEach((g) => g?.dispose?.());
    disposables.materials.forEach((m) => m?.dispose?.());
    disposables.textures.forEach((t) => t?.dispose?.());
    return {
      disposed: true,
      geometries: disposables.geometries.length,
      materials: disposables.materials.length,
      textures: disposables.textures.length,
    };
  }

  return {
    root,
    evolutionGroup,
    hudPlate,
    verifyScenePlacement,
    requestLivingGridBuild,
    requestLivingGridUndo,
    stepFrame,
    setReducedMotion,
    setVisible,
    getState: () => JSON.parse(JSON.stringify(state)),
    dispose,
  };
}

export default {
  AGENT_FEE_USD,
  META_GATE_MIN_SCORE,
  HUD_TITLE_LINE,
  HUD_VERIFIED_PREFIX,
  BLUEPRINT_CODENAME,
  rotatedHalfExtents,
  verifyScenePlacement,
  mountBiomechSkyHud,
};
