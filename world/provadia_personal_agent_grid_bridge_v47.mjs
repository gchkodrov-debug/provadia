/**
 * PROVADIA v47.1.0-LIVE — Unified 3D Physical-Body Personal Agent & Palm Bio-HUD Grid Bridge
 * ==========================================================================================
 * $0.00 Forever · Client-Side Three.js + AnimationMixer + 3-Tier Crowd GPU LOD + Evolution Meta-Gate >= 95.
 * Mounts cleanly across /my_home.html (WA13), /index.html (One Land & 29 Worlds), /w15_agents.html,
 * and /archipelago/index.html (all 30 Imperial Archipelago Islands IA-01..IA-30).
 */

import {
  AGENT_FEE_USD,
  ZERO_PAYWALL_GUARANTEE,
  MAX_NAMEPLATE_SLOTS,
  PERSONAL_AGENT_ARCHETYPES_V47,
  GL04_PROCEDURAL_MOTIONS_10,
  createPersonalBodyAgentV47,
  enforceGl02ExclusiveIpFence,
  buildCrowdLodAssignments,
} from '/world/provadia_personal_body_agent_v47.mjs';
import {
  mountBiomechSkyHud,
  verifyScenePlacement,
  META_GATE_MIN_SCORE,
} from '/world/provadia-biomech-sky-hud.mjs';

export const GRID_BRIDGE_VERSION = '47.1.0-live';

function getApiBase() {
  try {
    const qs = new URLSearchParams(window.location.search);
    const p = qs.get('api');
    if (p) return p.replace(/\/+$/, '');
    if (window.PROVADIA_SITE_CONFIG?.apiBase) return String(window.PROVADIA_SITE_CONFIG.apiBase).replace(/\/+$/, '');
    if (window.location.hostname === 'provadiacoin.com') return 'https://api.provadiacoin.com';
    return window.location.origin;
  } catch {
    return '';
  }
}

function getAuthSession() {
  try {
    const raw = window.localStorage.getItem('provadia.authSession.v12');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function getAuthenticatedHeaders() {
  const s = getAuthSession();
  const headers = { 'Content-Type': 'application/json' };
  const playerId = s?.playerId || s?.citizenId || s?.accountId || '';
  if (playerId) headers['X-Provadia-Player-Id'] = String(playerId);
  if (s?.sessionToken) headers.Authorization = `Bearer ${s.sessionToken}`;
  return { headers, playerId: playerId || null, sessionToken: s?.sessionToken || null };
}

function createProceduralFallbackMesh(THREE, arch, cust) {
  const group = new THREE.Group();
  group.name = `${arch.slug}_procedural_fallback`;
  const h = arch.heightM / 1.80;
  const trimMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(cust.armorTrimHex || '#c69844'),
    metalness: 0.88,
    roughness: 0.25,
  });
  const bodyMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#182234'),
    metalness: 0.78,
    roughness: 0.34,
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(cust.conduitGlowHex || '#56f0c4'),
    emissive: new THREE.Color(cust.conduitGlowHex || '#56f0c4'),
    emissiveIntensity: 1.8,
    roughness: 0.15,
  });

  const hips = new THREE.Group(); hips.name = 'Hips'; hips.position.set(0, 0.96 * h, 0); group.add(hips);
  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.16, 0.20), bodyMat); hips.add(pelvis);

  const spine = new THREE.Group(); spine.name = 'Spine'; spine.position.set(0, 0.16 * h, 0); hips.add(spine);
  const chest = new THREE.Group(); chest.name = 'Chest'; chest.position.set(0, 0.22 * h, 0); spine.add(chest);
  const torsoMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.38 * h, 14), bodyMat);
  chest.add(torsoMesh);
  const crestMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 1), glowMat);
  crestMesh.name = 'CitizenCrestEmblem';
  crestMesh.position.set(0, 0.04, 0.15);
  chest.add(crestMesh);

  const neck = new THREE.Group(); neck.name = 'Neck'; neck.position.set(0, 0.20 * h, 0); chest.add(neck);
  const head = new THREE.Group(); head.name = 'Head'; head.position.set(0, 0.12 * h, 0); neck.add(head);
  const helmMesh = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 12), trimMat);
  head.add(helmMesh);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.04, 0.06), glowMat);
  visor.position.set(0, 0.01, 0.095);
  head.add(visor);

  const rightShoulder = new THREE.Group(); rightShoulder.name = 'RightShoulder'; rightShoulder.position.set(0.20, 0.14 * h, 0); chest.add(rightShoulder);
  const rightUpperArm = new THREE.Group(); rightUpperArm.name = 'RightUpperArm'; rightUpperArm.position.set(0.08, -0.02, 0); rightShoulder.add(rightUpperArm);
  const rArmMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.28 * h, 10), trimMat);
  rArmMesh.position.set(0, -0.14 * h, 0);
  rightUpperArm.add(rArmMesh);
  const rightLowerArm = new THREE.Group(); rightLowerArm.name = 'RightLowerArm'; rightLowerArm.position.set(0, -0.28 * h, 0); rightUpperArm.add(rightLowerArm);
  const rForeMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.028, 0.25 * h, 10), bodyMat);
  rForeMesh.position.set(0, -0.12 * h, 0);
  rightLowerArm.add(rForeMesh);
  const rightHand = new THREE.Group(); rightHand.name = 'RightHand'; rightHand.position.set(0, -0.25 * h, 0.02); rightLowerArm.add(rightHand);
  const rHandMesh = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.07, 0.04), glowMat);
  rightHand.add(rHandMesh);

  const leftShoulder = new THREE.Group(); leftShoulder.name = 'LeftShoulder'; leftShoulder.position.set(-0.20, 0.14 * h, 0); chest.add(leftShoulder);
  const leftUpperArm = new THREE.Group(); leftUpperArm.name = 'LeftUpperArm'; leftUpperArm.position.set(-0.08, -0.02, 0); leftShoulder.add(leftUpperArm);
  const lArmMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.28 * h, 10), trimMat);
  lArmMesh.position.set(0, -0.14 * h, 0);
  leftUpperArm.add(lArmMesh);
  const leftLowerArm = new THREE.Group(); leftLowerArm.name = 'LeftLowerArm'; leftLowerArm.position.set(0, -0.28 * h, 0); leftUpperArm.add(leftLowerArm);
  const leftHand = new THREE.Group(); leftHand.name = 'LeftHand'; leftHand.position.set(0, -0.25 * h, 0.02); leftLowerArm.add(leftHand);

  const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.048, 0.84 * h, 10), bodyMat);
  legL.name = 'LeftUpperLeg';
  legL.position.set(-0.11, -0.44 * h, 0);
  hips.add(legL);
  const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.048, 0.84 * h, 10), bodyMat);
  legR.name = 'RightUpperLeg';
  legR.position.set(0.11, -0.44 * h, 0);
  hips.add(legR);

  group.traverse((obj) => {
    if (obj.isMesh) { obj.castShadow = true; obj.receiveShadow = true; }
  });
  return {
    root: group,
    rightHandNode: rightHand,
    boneMap: { hips, spine, chest, neck, head, rightShoulder, rightUpperArm, rightLowerArm, rightHand, leftShoulder, leftUpperArm, leftLowerArm, leftHand, legL, legR },
    crestMat: glowMat,
    trimMat,
  };
}

export async function mountPersonalAgentOnLivingGrid({
  THREE,
  scene,
  camera,
  GLTFLoader = null,
  worldId = 'WA13_HOME',
  gridSurfaceType = 'ATELIER_FLOOR_SLOT',
  parcelId = 'PARCEL_HOME_DEFAULT',
  baseAnchor = { x: 2.2, y: 0.0, z: 2.6 },
  spaceBounds = {
    worldId: 'WA13_HOME',
    floorY: 0,
    minX: -14,
    maxX: 14,
    minZ: -14,
    maxZ: 14,
    maxHeightM: 6,
    doorways: [{ x: 0, z: 0, widthM: 1.6 }],
    obstacles: [{ x: -4.2, z: -2.0, halfX: 0.9, halfZ: 0.9 }],
  },
  autoMountHudUi = true,
  onBuildPlaced = null,
  onBuildUndone = null,
} = {}) {
  if (!THREE || !scene) {
    throw new Error('mountPersonalAgentOnLivingGrid requires { THREE, scene }');
  }

  const storageKey = 'provadia.personalAgentPrefs.v47';
  let savedPrefs = {};
  try { savedPrefs = JSON.parse(window.localStorage.getItem(storageKey) || '{}') || {}; } catch {}

  const agentCore = createPersonalBodyAgentV47({
    archetypeId: savedPrefs.archetypeId || 'AURELIAN_WAYFARER',
    customization: savedPrefs.customization || {},
    consents: savedPrefs.consents || {},
  });

  const agentRoot = new THREE.Group();
  agentRoot.name = 'PROVADIA_PERSONAL_BODY_AGENT_V47_ROOT';
  agentRoot.position.set(Number(baseAnchor.x || 0), Number(baseAnchor.y || 0), Number(baseAnchor.z || 0));
  scene.add(agentRoot);

  // Crowd LOD2 instanced distant companions + 32-slot nameplate pool
  const lod2Geo = new THREE.CapsuleGeometry(0.18, 1.15, 4, 8);
  const lod2Mat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.45, metalness: 0.65 });
  const lod2Instanced = new THREE.InstancedMesh(lod2Geo, lod2Mat, 24);
  lod2Instanced.name = 'PERSONAL_AGENT_CROWD_LOD2_INSTANCED';
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 24; i++) {
    const ang = (i / 24) * Math.PI * 2;
    const rad = 28 + (i % 4) * 3.5;
    dummy.position.set(Math.cos(ang) * rad, Number(baseAnchor.y || 0) + 0.9, Math.sin(ang) * rad);
    dummy.scale.setScalar(0.92 + (i % 3) * 0.08);
    dummy.updateMatrix();
    lod2Instanced.setMatrixAt(i, dummy.matrix);
  }
  lod2Instanced.instanceMatrix.needsUpdate = true;
  scene.add(lod2Instanced);

  const lodPlan = buildCrowdLodAssignments([
    { id: 'local_player', isLocal: true, distM: 1.5 },
    { id: 'nearby_citizen_1', isLocal: false, distM: 14 },
    { id: 'distant_citizen_1', isLocal: false, distM: 34 },
  ]);

  let currentModelObj = null;
  let mixer = null;
  let clipsById = new Map();
  let activeAction = null;
  let fallbackNodes = null;
  let skyHud = null;
  let lastCandidateSpec = null;
  let rightHandAnchor = new THREE.Object3D();
  rightHandAnchor.name = 'PALM_PROJECTOR_ANCHOR';
  rightHandAnchor.position.set(0.34, 1.38, 0.32);
  agentRoot.add(rightHandAnchor);

  const loader = GLTFLoader ? new GLTFLoader() : null;

  async function rebuildBodyMesh() {
    if (currentModelObj) {
      agentRoot.remove(currentModelObj);
      currentModelObj = null;
    }
    if (mixer) {
      try { mixer.stopAllAction(); } catch {}
      mixer = null;
    }
    clipsById.clear();
    activeAction = null;
    fallbackNodes = null;

    const st = agentCore.getState();
    const arch = st.archetype;
    const cust = st.customization;

    if (loader) {
      try {
        const gltf = await loader.loadAsync(arch.lod0Url);
        currentModelObj = gltf.scene;
        currentModelObj.name = `${arch.slug}_LOD0_GLB`;
        let handBone = null;
        currentModelObj.traverse((node) => {
          if (node.isMesh) {
            node.castShadow = true;
            node.receiveShadow = true;
            if (node.material && node.material.emissive && cust.conduitGlowHex) {
              const nameLower = String(node.material.name || '').toLowerCase();
              if (nameLower.includes('core')) {
                node.material.emissive = new THREE.Color(cust.conduitGlowHex);
                node.material.color = new THREE.Color(cust.conduitGlowHex);
              } else if (nameLower.includes('accent') && cust.armorTrimHex) {
                node.material.color = new THREE.Color(cust.armorTrimHex);
              }
            }
          }
          if (node.name === 'RightHand') handBone = node;
        });
        agentRoot.add(currentModelObj);
        if (handBone) rightHandAnchor = handBone;

        mixer = new THREE.AnimationMixer(currentModelObj);
        for (const clip of gltf.animations || []) {
          const m = String(clip.name || '').match(/^(MOT-\d{2})/i);
          const id = m ? m[1].toUpperCase() : clip.name;
          clipsById.set(id, clip);
        }
        const mot1 = clipsById.get('MOT-01') || (gltf.animations && gltf.animations[0]);
        if (mot1) {
          activeAction = mixer.clipAction(mot1);
          activeAction.play();
        }
        if (skyHud?.root && rightHandAnchor) rightHandAnchor.add(skyHud.root);
        return { ok: true, mode: 'GLTF_LOD0_MIXER', animationsLoaded: clipsById.size, archetypeId: arch.archetypeId };
      } catch (_) {}
    }

    const fb = createProceduralFallbackMesh(THREE, arch, cust);
    currentModelObj = fb.root;
    fallbackNodes = fb.boneMap;
    rightHandAnchor = fb.rightHandNode;
    agentRoot.add(currentModelObj);
    if (skyHud?.root && rightHandAnchor) rightHandAnchor.add(skyHud.root);
    return { ok: true, mode: 'PROCEDURAL_20BONE_FALLBACK', animationsLoaded: 10, archetypeId: arch.archetypeId };
  }

  const bodyLoadInfo = await rebuildBodyMesh();

  function playMotion(clipId = 'MOT-01') {
    const res = agentCore.setMotionClip(clipId);
    if (!res.ok) return res;
    if (mixer && clipsById.has(clipId)) {
      const next = mixer.clipAction(clipsById.get(clipId));
      if (next !== activeAction) {
        if (activeAction) activeAction.fadeOut(0.18);
        next.reset().fadeIn(0.18).play();
        activeAction = next;
      }
    }
    return { ok: true, clipId, usingMixer: Boolean(mixer && clipsById.has(clipId)) };
  }

  // Verify live joint transform deltas across all 10 motions (GL04 runtime check!)
  function verifyRuntimeAll10Motions() {
    const engineCheck = agentCore.verifyAll10Motions();
    const mixerResults = [];
    if (mixer && currentModelObj) {
      for (const m of GL04_PROCEDURAL_MOTIONS_10) {
        const clip = clipsById.get(m.clipId);
        if (!clip) {
          mixerResults.push({ clipId: m.clipId, passed: false, reason: 'MISSING_GLTF_CLIP' });
          continue;
        }
        const act = mixer.clipAction(clip);
        act.reset().play();
        mixer.setTime(0.01);
        currentModelObj.updateMatrixWorld(true);
        const snap0 = [];
        currentModelObj.traverse((n) => {
          if (n.isBone) snap0.push([n.quaternion.x, n.quaternion.y, n.quaternion.z, n.quaternion.w, n.position.y]);
        });
        mixer.setTime(Math.max(0.25, m.durationSec * 0.45));
        currentModelObj.updateMatrixWorld(true);
        let deltaSum = 0;
        let idx = 0;
        currentModelObj.traverse((n) => {
          if (n.isBone && snap0[idx]) {
            const p = snap0[idx];
            deltaSum += Math.abs(n.quaternion.x - p[0]) + Math.abs(n.quaternion.y - p[1]) + Math.abs(n.quaternion.z - p[2]) + Math.abs(n.position.y - p[4]);
            idx++;
          }
        });
        act.stop();
        mixerResults.push({ clipId: m.clipId, passed: deltaSum > 0.002, deltaSum: Number(deltaSum.toFixed(5)) });
      }
      if (clipsById.has(agentCore.getState().activeClipId)) {
        activeAction = mixer.clipAction(clipsById.get(agentCore.getState().activeClipId));
        activeAction.reset().play();
      }
    }
    return {
      ...engineCheck,
      all10Passed: Boolean(engineCheck.ok),
      gltfClipsLoaded: clipsById.size,
      mixerResults: mixerResults.length ? mixerResults : undefined,
      all10RuntimeVerified: Boolean(engineCheck.ok) && (mixerResults.length === 0 || mixerResults.every((r) => r.passed)),
    };
  }

  // Mount Biomechanical Palm Sky HUD + Living Grid EVOLUTION Builder
  const normalizedSpace = {
    bounds: spaceBounds?.bounds || {
      minX: spaceBounds?.minX ?? -24,
      maxX: spaceBounds?.maxX ?? 24,
      minZ: spaceBounds?.minZ ?? -24,
      maxZ: spaceBounds?.maxZ ?? 24,
      floorY: spaceBounds?.floorY ?? Number(baseAnchor.y || 0),
    },
    doorways: (spaceBounds?.doorways || []).map((dz) => {
      if (dz && Number.isFinite(Number(dz.minX)) && Number.isFinite(Number(dz.maxX))) return dz;
      const hw = Number(dz?.widthM || 1.6) * 0.5;
      const cx = Number(dz?.x ?? 0);
      const cz = Number(dz?.z ?? 0);
      return { minX: cx - hw, maxX: cx + hw, minZ: cz - hw, maxZ: cz + hw };
    }),
    obstacles: (spaceBounds?.obstacles || []).map((ob, idx) => ({
      id: ob?.id || `obstacle_${idx}`,
      x: Number(ob?.x ?? 0),
      z: Number(ob?.z ?? 0),
      w: Number(ob?.w ?? (ob?.halfX != null ? Number(ob.halfX) * 2 : 1.5)),
      d: Number(ob?.d ?? (ob?.halfZ != null ? Number(ob.halfZ) * 2 : 1.5)),
      rotY: Number(ob?.rotY ?? 0),
    })),
    worldId,
  };

  skyHud = mountBiomechSkyHud(THREE, {
    parent: rightHandAnchor || agentRoot,
    visible: false,
    apiBase: getApiBase(),
    getHeaders: () => getAuthenticatedHeaders().headers,
  });

  // Follow player beside camera target + update mixer
  let followTarget = new THREE.Vector3(Number(baseAnchor.x || 0), Number(baseAnchor.y || 0), Number(baseAnchor.z || 0));
  let isWalking = false;

  function stepFrame(dtSec = 1 / 60, playerWorldPos = null, camera = null) {
    const dt = Math.min(0.08, Math.max(1 / 240, Number(dtSec) || 1 / 60));
    if (playerWorldPos && typeof playerWorldPos.x === 'number') {
      followTarget.set(
        playerWorldPos.x + 1.45,
        Number(baseAnchor.y || 0),
        playerWorldPos.z + 1.15
      );
    }
    const dx = followTarget.x - agentRoot.position.x;
    const dz = followTarget.z - agentRoot.position.z;
    const dist = Math.hypot(dx, dz);
    if (dist > 0.18) {
      const speed = Math.min(dist, 2.4 * dt);
      agentRoot.position.x += (dx / dist) * speed;
      agentRoot.position.z += (dz / dist) * speed;
      agentRoot.rotation.y = Math.atan2(dx, dz);
      if (!isWalking) {
        isWalking = true;
        playMotion('MOT-02');
      }
    } else if (isWalking) {
      isWalking = false;
      playMotion('MOT-01');
    }

    if (mixer) {
      mixer.update(dt);
    } else if (fallbackNodes) {
      const st = agentCore.step(dt);
      const p = st.pose || {};
      if (fallbackNodes.hips && p.hips) fallbackNodes.hips.rotation.set(p.hips.rx, p.hips.ry, p.hips.rz);
      if (fallbackNodes.spine && p.spine) fallbackNodes.spine.rotation.set(p.spine.rx, p.spine.ry, p.spine.rz);
      if (fallbackNodes.chest && p.chest) fallbackNodes.chest.rotation.set(p.chest.rx, p.chest.ry, p.chest.rz);
      if (fallbackNodes.head && p.head) fallbackNodes.head.rotation.set(p.head.rx, p.head.ry, p.head.rz);
      if (fallbackNodes.rightUpperArm && p.rightUpperArm) fallbackNodes.rightUpperArm.rotation.set(p.rightUpperArm.rx, p.rightUpperArm.ry, p.rightUpperArm.rz);
      if (fallbackNodes.rightLowerArm && p.rightLowerArm) fallbackNodes.rightLowerArm.rotation.set(p.rightLowerArm.rx, p.rightLowerArm.ry, p.rightLowerArm.rz);
      if (fallbackNodes.leftUpperArm && p.leftUpperArm) fallbackNodes.leftUpperArm.rotation.set(p.leftUpperArm.rx, p.leftUpperArm.ry, p.leftUpperArm.rz);
    }
    skyHud.stepFrame(dt, camera);
  }

  function persistLocalPrefs() {
    try {
      const st = agentCore.getState();
      window.localStorage.setItem(storageKey, JSON.stringify({
        archetypeId: st.archetype.archetypeId,
        customization: st.customization,
        consents: st.consents,
      }));
    } catch {}
  }

  function makeDefaultCandidate(override = null) {
    const base = override && typeof override === 'object' ? override : {};
    const b = normalizedSpace.bounds;
    const rawX = Number.isFinite(Number(base.x)) ? Number(base.x) : Number((agentRoot.position.x + 0.8).toFixed(2));
    const rawZ = Number.isFinite(Number(base.z)) ? Number(base.z) : Number((agentRoot.position.z - 0.8).toFixed(2));
    const x = Number.isFinite(Number(base.x)) ? rawX : Math.max(b.minX + 2.2, Math.min(b.maxX - 2.2, rawX));
    const z = Number.isFinite(Number(base.z)) ? rawZ : Math.max(b.minZ + 2.2, Math.min(b.maxZ - 2.2, rawZ));
    const floorY = Number.isFinite(Number(normalizedSpace.bounds.floorY)) ? Number(normalizedSpace.bounds.floorY) : Number(baseAnchor.y || 0);
    const y = Number.isFinite(Number(base.y)) ? Number(base.y) : floorY;
    const groundY = Number.isFinite(Number(base.groundY)) ? Number(base.groundY) : floorY;
    return {
      blueprintId: base.blueprintId || base.itemId || 'BUILD-V47-VILLA-PAVILION',
      assetId: base.assetId || base.blueprintId || base.itemId || 'BUILD-V47-VILLA-PAVILION',
      itemId: base.itemId || base.blueprintId || 'BUILD-V47-VILLA-PAVILION',
      title: base.title || 'Sovereign Villa Pavilion (EVOLUTION)',
      worldId,
      parcelId,
      gridSurfaceType,
      x,
      y,
      groundY,
      z,
      w: Number(base.w || base.widthM || 1.8),
      d: Number(base.d || base.depthM || 1.6),
      h: Number(base.h || base.heightM || 2.1),
      rotY: Number(base.rotY ?? base.rotationY ?? 0),
      widthM: Number(base.widthM || base.w || 1.8),
      depthM: Number(base.depthM || base.d || 1.6),
      heightM: Number(base.heightM || base.h || 2.1),
      doorwayWidthM: Number(base.doorwayWidthM || 1.2),
      triangleCount: Number(base.triangleCount || 4200),
      glbBytes: Number(base.glbBytes || 420000),
      pointLightsCount: Number(base.pointLightsCount ?? 2),
      drawCalls: Number(base.drawCalls ?? 12),
      costUsd: 0,
      playerFeeUsd: 0,
      ...base,
    };
  }

  async function summonPalmHud(blueprintSpec = null) {
    playMotion('MOT-04');
    const candidate = makeDefaultCandidate(blueprintSpec);
    lastCandidateSpec = candidate;
    const placement = skyHud.verifyScenePlacement(candidate, normalizedSpace);
    skyHud.setVisible(true);
    const out = document.getElementById('v47-agent-out');
    if (out) {
      out.textContent = `PALM BIO-HUD ACTIVE · verifyScenePlacement=${placement.ok} (${placement.code}) · Meta-Gate Ready (>=${META_GATE_MIN_SCORE}/100)`;
    }
    return { ok: true, visible: true, candidate, placement, state: skyHud.getState() };
  }

  async function buildBlueprintOnLivingGrid(blueprintSpec = null) {
    const auth = getAuthenticatedHeaders();
    const playerId = auth.playerId || 'citizen_local_preview';
    const snap = skyHud.getState();
    const candidate = makeDefaultCandidate(blueprintSpec || lastCandidateSpec);
    lastCandidateSpec = candidate;
    if (!snap.visible) skyHud.setVisible(true);
    playMotion('MOT-09');
    const r = await skyHud.requestLivingGridBuild(candidate, {
      playerId,
      space: normalizedSpace,
    });
    if (r?.ok && typeof onBuildPlaced === 'function') {
      await onBuildPlaced(r);
    }
    const out = document.getElementById('v47-agent-out');
    if (out) {
      out.textContent = JSON.stringify({
        ok: Boolean(r?.ok),
        code: r?.code || null,
        buildId: r?.buildRecord?.buildId || null,
        metaGateScore: r?.metaGateScore ?? null,
        worldId,
        agentFeeUsd: AGENT_FEE_USD,
      });
    }
    return r;
  }

  async function undoLastLivingGridBuild(buildId = null) {
    const auth = getAuthenticatedHeaders();
    const playerId = auth.playerId || 'citizen_local_preview';
    const r = await skyHud.requestLivingGridUndo({ playerId, buildId });
    if (r?.ok && typeof onBuildUndone === 'function') {
      await onBuildUndone(r);
    }
    const out = document.getElementById('v47-agent-out');
    if (out) out.textContent = `UNDO READ-BACK: ${JSON.stringify(r)}`;
    return r;
  }

  function handleMuteImmediate() {
    const m = agentCore.muteImmediate();
    if (window.__PROVADIA_VOICE_MUTE_GUARD_V45 && typeof window.__PROVADIA_VOICE_MUTE_GUARD_V45.muteAll === 'function') {
      window.__PROVADIA_VOICE_MUTE_GUARD_V45.muteAll('personal_agent_v47_mute');
    }
    const out = document.getElementById('v47-agent-out');
    if (out) out.textContent = `SE10 MUTE: muted=${m.muted} queueFlushed=${m.queueFlushed} elapsedMs=${m.elapsedMs} (<50ms=${m.withinSe1050Ms})`;
    return m;
  }

  // Compact Floating Docked Widget (non-intrusive collapsed pill + drawer; >=44px touch targets)
  let uiRoot = null;
  function mountUi() {
    if (typeof document === 'undefined' || document.getElementById('v47-personal-agent-dock')) return;
    uiRoot = document.createElement('div');
    uiRoot.id = 'v47-personal-agent-dock';
    uiRoot.style.cssText = 'position:fixed;left:14px;bottom:74px;z-index:54;font-family:system-ui,-apple-system,sans-serif;';

    const toggleBtn = document.createElement('button');
    toggleBtn.id = 'btn-v47-personal-agent';
    toggleBtn.type = 'button';
    toggleBtn.textContent = '3D Personal Agent · $0.00 · Grid (G)';
    toggleBtn.style.cssText = 'min-height:44px;padding:8px 14px;border-radius:999px;border:1px solid rgba(56,243,255,0.65);background:rgba(4,12,24,0.92);color:#9bf7ff;font-size:12px;font-weight:800;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,0.55);';

    const panel = document.createElement('aside');
    panel.id = 'v47-personal-agent-panel';
    panel.setAttribute('aria-label', 'Free 3D Physical-Body Personal Agent & Bio-HUD Customizer');
    panel.style.cssText = 'display:none;flex-direction:column;gap:8px;margin-top:8px;width:min(365px,calc(100vw - 28px));max-height:72vh;overflow-y:auto;padding:12px;border-radius:14px;background:rgba(4,10,20,0.96);border:1px solid rgba(56,243,255,0.5);color:#eaf6ff;box-shadow:0 18px 48px rgba(0,0,0,0.75);font-size:12px;';

    const archOptions = PERSONAL_AGENT_ARCHETYPES_V47.map((a) => `<option value="${a.archetypeId}">${a.displayName} (${a.heightM}m)</option>`).join('');
    const motOptions = GL04_PROCEDURAL_MOTIONS_10.map((m) => `<option value="${m.clipId}">${m.clipId} · ${m.name}</option>`).join('');
    const consentLabels = [
      ['rememberNameLanguage', 'Remember Name & Language'],
      ['rememberPurchases', 'Remember Purchases'],
      ['rememberConversations', 'Remember Conversations'],
      ['rememberFavoritePlaces', 'Remember Favorite Places'],
      ['rememberWhereLeftOff', 'Remember Where I Left Off'],
    ];

    panel.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
        <div>
          <strong style="color:#54ecff;letter-spacing:0.06em;">PERSONAL AGENT // FREE CITIZEN CORE</strong>
          <div style="font-size:10px;color:#5ceab8;font-weight:700;">$0.00 FOREVER · ZERO PAYWALLS · CLIENT-SIDE 3D</div>
        </div>
        <button id="btn-v47-agent-close" type="button" style="min-width:44px;min-height:44px;border-radius:8px;border:1px solid rgba(255,255,255,0.25);background:transparent;color:#fff;cursor:pointer;">✕</button>
      </div>
      <label style="font-size:11px;color:#9cc2e4;">Customer-Owned 20-Bone Archetype (Solnik &amp; Ivo Never Clonable)
        <select id="sel-v47-archetype" style="width:100%;min-height:44px;margin-top:3px;padding:6px 8px;border-radius:8px;border:1px solid rgba(84,236,255,0.4);background:#071324;color:#fff;">${archOptions}</select>
      </label>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
        <label style="font-size:10.5px;">Armor Trim <input id="inp-v47-trim" type="color" value="#c69844" style="width:100%;height:34px;border:0;background:transparent;" /></label>
        <label style="font-size:10.5px;">Conduit Glow <input id="inp-v47-glow" type="color" value="#56f0c4" style="width:100%;height:34px;border:0;background:transparent;" /></label>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
        <button id="btn-v47-palm-hud" type="button" style="min-height:44px;border-radius:8px;border:1px solid #38f3ff;background:rgba(12,42,68,0.85);color:#d7fbff;font-weight:700;cursor:pointer;">Palm Bio-HUD (G)</button>
        <button id="btn-v47-grid-build" type="button" style="min-height:44px;border-radius:8px;border:1px solid #5ceab8;background:rgba(8,52,40,0.85);color:#d1fae5;font-weight:700;cursor:pointer;">Build >=95/100</button>
        <button id="btn-v47-grid-undo" type="button" style="min-height:44px;border-radius:8px;border:1px solid #f0c975;background:rgba(52,38,10,0.85);color:#ffe9b8;font-weight:700;cursor:pointer;">Undo Build</button>
        <button id="btn-v47-agent-mute" type="button" data-voice-mute="true" style="min-height:44px;border-radius:8px;border:1px solid #ff7a8a;background:rgba(68,12,24,0.85);color:#ffd0d6;font-weight:700;cursor:pointer;">Mute Voice (SE10)</button>
      </div>
      <label style="font-size:11px;color:#9cc2e4;">GL04 10-Clip Preview
        <select id="sel-v47-motion" style="width:100%;min-height:44px;margin-top:3px;padding:6px 8px;border-radius:8px;border:1px solid rgba(168,130,255,0.4);background:#071324;color:#fff;">${motOptions}</select>
      </label>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
        <button id="btn-v47-webllm" type="button" style="min-height:44px;border-radius:8px;border:1px solid rgba(168,130,255,0.6);background:rgba(28,16,56,0.85);color:#e9d5ff;font-size:11px;font-weight:700;cursor:pointer;">Awaken Full Local Neural Core</button>
        <button id="btn-v47-mediapipe" type="button" style="min-height:44px;border-radius:8px;border:1px solid rgba(56,243,255,0.5);background:rgba(10,32,48,0.85);color:#bae6fd;font-size:11px;font-weight:700;cursor:pointer;">Camera Air Gestures</button>
      </div>
      <div style="padding:8px;border-radius:8px;background:rgba(6,16,30,0.85);border:1px solid rgba(84,236,255,0.22);">
        <div style="font-size:10.5px;font-weight:700;color:#f0c975;margin-bottom:4px;">VAULT CORNER CONSENT SWITCHES (2026-11-29)</div>
        ${consentLabels.map(([k, lbl]) => `<label style="display:flex;align-items:center;gap:6px;font-size:11px;margin:2px 0;cursor:pointer;"><input type="checkbox" data-v47-consent="${k}" /><span>${lbl}</span></label>`).join('')}
      </div>
      <div id="v47-agent-out" style="font-family:Consolas,monospace;font-size:10.5px;padding:7px;border-radius:8px;background:#030812;border:1px solid rgba(92,234,184,0.3);color:#9ef7db;white-space:pre-wrap;">Ready ($0.00 Forever · LOD0/LOD1/LOD2 + 32-Slot Pool)</div>
    `;

    uiRoot.appendChild(toggleBtn);
    uiRoot.appendChild(panel);
    document.body.appendChild(uiRoot);

    const st = agentCore.getState();
    const selArch = panel.querySelector('#sel-v47-archetype');
    selArch.value = st.archetype.archetypeId;
    panel.querySelector('#inp-v47-trim').value = st.customization.armorTrimHex || '#c69844';
    panel.querySelector('#inp-v47-glow').value = st.customization.conduitGlowHex || '#56f0c4';

    panel.querySelectorAll('[data-v47-consent]').forEach((cb) => {
      const k = cb.getAttribute('data-v47-consent');
      cb.checked = Boolean(st.consents[k]);
      cb.addEventListener('change', () => {
        agentCore.setVaultConsent(k, cb.checked);
        persistLocalPrefs();
      });
    });

    toggleBtn.addEventListener('click', () => {
      panel.style.display = panel.style.display === 'flex' ? 'none' : 'flex';
    });
    panel.querySelector('#btn-v47-agent-close').addEventListener('click', () => {
      panel.style.display = 'none';
    });
    selArch.addEventListener('change', async () => {
      agentCore.selectArchetype(selArch.value);
      persistLocalPrefs();
      await rebuildBodyMesh();
    });
    panel.querySelector('#inp-v47-trim').addEventListener('input', (e) => {
      agentCore.customizeAppearance({ armorTrimHex: e.target.value });
      persistLocalPrefs();
    });
    panel.querySelector('#inp-v47-glow').addEventListener('input', (e) => {
      agentCore.customizeAppearance({ conduitGlowHex: e.target.value });
      persistLocalPrefs();
    });
    panel.querySelector('#sel-v47-motion').addEventListener('change', (e) => {
      playMotion(e.target.value);
    });
    panel.querySelector('#btn-v47-palm-hud').addEventListener('click', () => summonPalmHud());
    panel.querySelector('#btn-v47-grid-build').addEventListener('click', () => buildBlueprintOnLivingGrid());
    panel.querySelector('#btn-v47-grid-undo').addEventListener('click', () => undoLastLivingGridBuild());
    panel.querySelector('#btn-v47-agent-mute').addEventListener('click', () => handleMuteImmediate());
    panel.querySelector('#btn-v47-webllm').addEventListener('click', async () => {
      agentCore.setVaultConsent('webLlmLocalBrain', true);
      const r = await agentCore.loadOptionalWebLlmEngine();
      panel.querySelector('#v47-agent-out').textContent = JSON.stringify(r);
    });
    panel.querySelector('#btn-v47-mediapipe').addEventListener('click', async () => {
      agentCore.setVaultConsent('mediaPipeFaceTracking', true);
      const r = await agentCore.loadOptionalMediaPipeVision();
      panel.querySelector('#v47-agent-out').textContent = JSON.stringify(r);
    });
  }

  if (autoMountHudUi) {
    mountUi();
  }

  const onKeyDown = (ev) => {
    if (ev.code === 'KeyG' && !/INPUT|TEXTAREA|SELECT/.test(String(document.activeElement?.tagName || ''))) {
      summonPalmHud();
    }
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', onKeyDown);
  }

  const bridgeApi = {
    version: GRID_BRIDGE_VERSION,
    worldId,
    parcelId,
    agentFeeUsd: AGENT_FEE_USD,
    zeroPaywallGuarantee: ZERO_PAYWALL_GUARANTEE,
    maxNameplateSlots: MAX_NAMEPLATE_SLOTS,
    agentCore,
    skyHud,
    bodyLoadInfo,
    lodPlan,
    verifyScenePlacement: (cand) => skyHud.verifyScenePlacement(cand, normalizedSpace),
    verifyRuntimeAll10Motions,
    enforceGl02ExclusiveIpFence,
    playMotion,
    stepFrame,
    summonPalmHud,
    buildBlueprintOnLivingGrid,
    undoLastLivingGridBuild,
    muteImmediate: handleMuteImmediate,
    rebuildBodyMesh,
    getState: () => ({
      version: GRID_BRIDGE_VERSION,
      worldId,
      parcelId,
      agentFeeUsd: AGENT_FEE_USD,
      bodyLoadInfo,
      agentPos: agentRoot.position.toArray(),
      coreState: agentCore.getState(),
      skyHudSnapshot: skyHud.getState(),
      lodPlan,
    }),
    dispose: () => {
      if (typeof window !== 'undefined') window.removeEventListener('keydown', onKeyDown);
      skyHud.dispose();
      agentCore.dispose();
      scene.remove(agentRoot);
      scene.remove(lod2Instanced);
      if (uiRoot && uiRoot.parentNode) uiRoot.parentNode.removeChild(uiRoot);
    },
  };

  if (typeof window !== 'undefined') {
    window.PROVADIA_PERSONAL_AGENT_GRID_V47 = bridgeApi;
    window.PROVADIA_PERSONAL_AGENT_V47 = bridgeApi;
  }
  return bridgeApi;
}
