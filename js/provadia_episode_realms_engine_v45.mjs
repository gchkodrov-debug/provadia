/**
 * PROVADIA v45.0.0 — Shared Episode Realms 3D Engine (EP01–EP05)
 * Hybrid Three.js 3D + AI-Surfer Atmosphere, WASD / Arrow / Click-to-Move / Mobile DPAD,
 * Live FPS HUD, Clickable 3D NPC Companions, Working Portal Bridges to Metropolis/Atlantis/W01–W29/EP01–EP05.
 *
 * Pure Browser + Node-safe ES module (zero UTF-8 BOM, zero secrets, $0.00).
 */

export const EPISODE_PORTALS_CANONICAL = Object.freeze([
  { id: 'ATLANTIS', label: 'Atlantis', href: '/index.html', accent: '#54e8ff' },
  { id: 'W15_CINEMA', label: 'W15 Cinema', href: '/w15_cinema_world.html', accent: '#ecc46a' },
  { id: 'EP01', label: 'EP01 Arch', href: '/the_arch/', accent: '#f59e0b' },
  { id: 'EP02', label: 'EP02 Kingdom', href: '/ep02_animated_kingdom.html', accent: '#f472b6' },
  { id: 'EP03', label: 'EP03 Nebula', href: '/ep03_cosmic_nebula.html', accent: '#a78bfa' },
  { id: 'EP04', label: 'EP04 Origins', href: '/ep04_ancient_origins.html', accent: '#34d399' },
  { id: 'EP05', label: 'EP05 Megacity', href: '/ep05_sky_megacity.html', accent: '#38bdf8' },
]);

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function injectEpisodeRealmStyles() {
  if (typeof document === 'undefined' || document.getElementById('prv-ep-realm-v45-style')) return;
  const st = document.createElement('style');
  st.id = 'prv-ep-realm-v45-style';
  st.textContent = `
    :root {
      --ep-bg: #050814;
      --ep-panel: rgba(8, 14, 28, 0.90);
      --ep-gold: #ecc46a;
      --ep-cyan: #54e8ff;
      --ep-ink: #eef6ff;
      --ep-muted: #9eb6d4;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%; height: 100%; overflow: hidden;
      background: var(--ep-bg); color: var(--ep-ink);
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }
    #epRealmCanvas {
      position: fixed; inset: 0; width: 100vw; height: 100vh; display: block; outline: none;
    }
    .ep-header {
      position: fixed; top: 0; left: 0; right: 0; z-index: 40;
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
      padding: 8px 12px;
      background: linear-gradient(180deg, rgba(5, 8, 20, 0.94), rgba(5, 8, 20, 0.68));
      border-bottom: 1px solid rgba(236, 196, 106, 0.30);
      backdrop-filter: blur(14px);
    }
    .ep-brand { display: flex; flex-direction: column; min-width: 0; }
    .ep-kicker { font-size: 10px; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ep-gold); white-space: nowrap; }
    .ep-title { font-size: 14px; font-weight: 900; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .ep-portals {
      display: flex; align-items: center; gap: 6px;
      overflow-x: auto; -webkit-overflow-scrolling: touch; scrollbar-width: none;
      max-width: 68vw;
    }
    .ep-portals::-webkit-scrollbar { display: none; }
    .ep-link {
      min-height: 44px; min-width: 44px; padding: 8px 12px;
      display: inline-flex; align-items: center; justify-content: center;
      border-radius: 10px; border: 1px solid rgba(84, 232, 255, 0.34);
      background: rgba(12, 22, 42, 0.88); color: #eaf6ff;
      text-decoration: none; font-size: 11.5px; font-weight: 700; white-space: nowrap; flex-shrink: 0;
    }
    .ep-link:hover, .ep-link.is-current { border-color: var(--ep-gold); color: #fff4d6; background: rgba(236, 196, 106, 0.20); }
    .ep-hud-fps {
      position: fixed; top: 68px; left: 10px; z-index: 38;
      padding: 6px 10px; border-radius: 10px;
      background: var(--ep-panel); border: 1px solid rgba(84, 232, 255, 0.32);
      font-family: ui-monospace, Consolas, monospace; font-size: 11px; color: var(--ep-cyan);
      display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
    }
    .ep-btn-sm {
      min-height: 44px; min-width: 44px; padding: 8px 12px;
      border-radius: 10px; border: 1px solid rgba(236, 196, 106, 0.45);
      background: rgba(16, 26, 46, 0.92); color: #fff4d6;
      font-size: 11.5px; font-weight: 700; cursor: pointer;
    }
    .ep-npc-card {
      position: fixed; right: 10px; bottom: 10px; z-index: 42;
      width: min(340px, calc(100vw - 20px));
      padding: 12px 14px; border-radius: 14px;
      background: var(--ep-panel); border: 1px solid rgba(236, 196, 106, 0.45);
      box-shadow: 0 16px 40px rgba(0,0,0,0.65);
      display: flex; flex-direction: column; gap: 8px;
    }
    .ep-npc-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .ep-npc-name { font-size: 13px; font-weight: 800; color: var(--ep-gold); }
    .ep-npc-body { font-size: 12px; line-height: 1.45; color: #dbeeff; max-height: 120px; overflow-y: auto; }
    .ep-npc-actions { display: flex; gap: 6px; flex-wrap: wrap; }
    .ep-dpad {
      position: fixed; left: 10px; bottom: 10px; z-index: 41;
      display: grid; grid-template-columns: repeat(3, 44px); grid-template-rows: repeat(2, 44px); gap: 4px;
    }
    .ep-dpad button {
      width: 44px; height: 44px; border-radius: 10px;
      border: 1px solid rgba(84, 232, 255, 0.42);
      background: rgba(8, 16, 32, 0.90); color: #eef6ff;
      font-size: 15px; font-weight: 800; cursor: pointer; touch-action: none;
    }
    .ep-dpad button:active { background: rgba(84, 232, 255, 0.30); }
    @media (max-width: 640px) {
      .ep-header { flex-wrap: wrap; gap: 6px; padding: 6px 8px; }
      .ep-portals { max-width: 100%; width: 100%; }
      .ep-hud-fps { top: 106px; left: 8px; font-size: 10.5px; }
      .ep-npc-card { bottom: 108px; right: 8px; left: 8px; width: auto; }
      .ep-dpad { left: 8px; bottom: 8px; }
    }
  `;
  document.head.appendChild(st);
}

/**
 * Mounts a full hybrid 3D Episode Realm with WASD + Click-to-Move + Mobile DPAD +
 * Live FPS HUD + Clickable 3D NPC Companions + 3D Portal Bridges + Deterministic stepFrame().
 */
export function mountEpisodeRealmV45(THREE, config = {}) {
  const isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined';
  if (isBrowser) injectEpisodeRealmStyles();

  const realmId = config.realmId || 'EP_REALM';
  const realmTitle = config.title || 'PROVADIA Episode Realm';
  const realmSubtitle = config.subtitle || 'Episode Realm · PROVADIA v45.0.0';
  const skyHex = config.skyHex ?? 0x0b1026;
  const fogHex = config.fogHex ?? 0x0e1630;
  const fogDensity = config.fogDensity ?? 0.0085;
  const groundRadius = config.groundRadius ?? 64;
  const bounds = config.bounds || { minX: -28, maxX: 28, minZ: -28, maxZ: 28 };
  const extraPortals = Array.isArray(config.extraPortals) ? config.extraPortals : [];
  const companions = Array.isArray(config.companions) ? config.companions : [];
  const onBuildWorld = typeof config.onBuildWorld === 'function' ? config.onBuildWorld : null;

  const reducedMotionQuery = isBrowser && window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;

  const state = {
    realmId,
    mounted: false,
    reducedMotion: Boolean(config.reducedMotion ?? reducedMotionQuery),
    simTime: 0,
    fps: 60,
    player: { x: 0, y: 1.75, z: 14, yaw: 0 },
    walkTarget: null,
    activeCompanionIdx: 0,
    dialogStep: 0,
    clicksHandled: 0,
  };

  // --- DOM Chrome (Zero dead-hash links, >=44x44px hitboxes across 320-430px) ---
  let canvas = null;
  let fpsEl = null;
  let npcBodyEl = null;
  let npcNameEl = null;
  let reducedBtn = null;

  if (isBrowser) {
    canvas = document.getElementById('epRealmCanvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'epRealmCanvas';
      canvas.setAttribute('aria-label', realmTitle);
      document.body.appendChild(canvas);
    }

    const allNavLinks = [
      ...EPISODE_PORTALS_CANONICAL,
      ...extraPortals,
    ];

    const header = document.createElement('header');
    header.className = 'ep-header';
    header.innerHTML = `
      <div class="ep-brand">
        <div class="ep-kicker">${esc(realmSubtitle)}</div>
        <div class="ep-title">${esc(realmTitle)}</div>
      </div>
      <nav class="ep-portals" aria-label="Episode and World Portals">
        ${allNavLinks.map((p) => {
          const isCur = p.id === realmId || (p.href && window.location.pathname.endsWith(p.href));
          return `<a class="ep-link${isCur ? ' is-current' : ''}" href="${esc(p.href)}" data-portal-id="${esc(p.id)}">${esc(p.label)}</a>`;
        }).join('')}
      </nav>
    `;
    document.body.appendChild(header);

    const hudBar = document.createElement('div');
    hudBar.className = 'ep-hud-fps';
    hudBar.id = 'ep-fps-hud';
    hudBar.innerHTML = `
      <span id="epFpsReadout">FPS: 60 · POS: (0.0, 14.0)</span>
      <button type="button" class="ep-btn-sm" id="epReducedMotionBtn">${state.reducedMotion ? 'Motion: Reduced' : 'Motion: Full'}</button>
    `;
    document.body.appendChild(hudBar);
    fpsEl = document.getElementById('epFpsReadout');
    reducedBtn = document.getElementById('epReducedMotionBtn');
    reducedBtn.addEventListener('click', () => {
      state.reducedMotion = !state.reducedMotion;
      reducedBtn.textContent = state.reducedMotion ? 'Motion: Reduced' : 'Motion: Full';
    });

    // Mobile DPAD (>=44x44px buttons)
    const dpad = document.createElement('div');
    dpad.className = 'ep-dpad';
    dpad.setAttribute('aria-label', 'Movement Controls');
    dpad.innerHTML = `
      <button type="button" data-dpad="turnL" aria-label="Turn Left">↺</button>
      <button type="button" data-dpad="fwd" aria-label="Move Forward">▲</button>
      <button type="button" data-dpad="turnR" aria-label="Turn Right">↻</button>
      <button type="button" data-dpad="left" aria-label="Strafe Left">◀</button>
      <button type="button" data-dpad="back" aria-label="Move Backward">▼</button>
      <button type="button" data-dpad="right" aria-label="Strafe Right">▶</button>
    `;
    document.body.appendChild(dpad);

    // Companion Dialogue Card
    if (companions.length > 0) {
      const card = document.createElement('aside');
      card.className = 'ep-npc-card';
      card.id = 'epNpcCard';
      card.setAttribute('aria-label', 'Realm Host Companion');
      const host0 = companions[0];
      card.innerHTML = `
        <div class="ep-npc-head">
          <div class="ep-npc-name" id="epNpcName">${esc(host0.name)}</div>
          <button type="button" class="ep-btn-sm" id="epNpcTalkBtn">Speak</button>
        </div>
        <div class="ep-npc-body" id="epNpcBody">${esc(host0.lines?.[0] || host0.role || '')}</div>
        <div class="ep-npc-actions">
          ${companions.map((c, idx) => `<button type="button" class="ep-btn-sm" data-npc-idx="${idx}">${esc(c.shortName || c.name)}</button>`).join('')}
        </div>
      `;
      document.body.appendChild(card);
      npcNameEl = document.getElementById('epNpcName');
      npcBodyEl = document.getElementById('epNpcBody');

      const updateNpcCard = (idx, advanceLine = false) => {
        const c = companions[idx] || companions[0];
        if (!c) return;
        if (state.activeCompanionIdx !== idx) {
          state.activeCompanionIdx = idx;
          state.dialogStep = 0;
        } else if (advanceLine && Array.isArray(c.lines) && c.lines.length) {
          state.dialogStep = (state.dialogStep + 1) % c.lines.length;
        }
        if (npcNameEl) npcNameEl.textContent = c.name;
        if (npcBodyEl) npcBodyEl.textContent = (c.lines && c.lines[state.dialogStep]) || c.role || '';
        state.clicksHandled += 1;
      };

      document.getElementById('epNpcTalkBtn')?.addEventListener('click', () => updateNpcCard(state.activeCompanionIdx, true));
      card.querySelectorAll('[data-npc-idx]').forEach((btn) => {
        btn.addEventListener('click', () => updateNpcCard(Number(btn.getAttribute('data-npc-idx')) || 0, true));
      });
    }
  }

  // --- Three.js Scene Setup ---
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(skyHex);
  scene.fog = new THREE.FogExp2(fogHex, fogDensity);

  const aspect = isBrowser ? (window.innerWidth || 1280) / Math.max(1, window.innerHeight || 720) : 16 / 9;
  const camera = new THREE.PerspectiveCamera(56, aspect, 0.2, 500);
  camera.position.set(state.player.x, state.player.y, state.player.z);

  let renderer = null;
  if (isBrowser && canvas) {
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth || 1280, window.innerHeight || 720);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.1;
    } catch (_) {
      renderer = null;
    }
  }

  const hemi = new THREE.HemisphereLight(config.hemiSkyHex ?? 0xffe6c8, config.hemiGroundHex ?? 0x1a2848, 1.15);
  const dir = new THREE.DirectionalLight(config.sunHex ?? 0xffdfaa, 1.85);
  dir.position.set(22, 36, 18);
  scene.add(hemi, dir);

  // Raycast ground plane for click-to-move
  const walkPlane = new THREE.Mesh(
    new THREE.CircleGeometry(groundRadius, 48),
    new THREE.MeshStandardMaterial({
      color: config.groundHex ?? 0x16243b,
      roughness: 0.78,
      metalness: 0.12,
    }),
  );
  walkPlane.rotation.x = -Math.PI * 0.5;
  walkPlane.name = 'WalkableGround';
  scene.add(walkPlane);

  // AI-Surfer Luminous Starfield / Particle Halo
  const pCount = 260;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i += 1) {
    const a = (i * 2.39996) % (Math.PI * 2);
    const r = 6 + (i % 38) * 1.15;
    pPos[i * 3] = Math.cos(a) * r;
    pPos[i * 3 + 1] = 1.5 + (i % 18) * 1.4;
    pPos[i * 3 + 2] = Math.sin(a) * r;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: config.surferParticleHex ?? 0x7ef2ff,
    size: 0.24,
    transparent: true,
    opacity: 0.78,
  });
  const surferParticles = new THREE.Points(pGeo, pMat);
  scene.add(surferParticles);

  // Build clickable 3D NPC companion beacons + 3D portal arches
  const interactiveMeshes = [];
  const npcAnimGroups = [];

  companions.forEach((c, idx) => {
    const grp = new THREE.Group();
    const pos = c.pos || [-4 + idx * 4, 0, 2];
    grp.position.set(pos[0], pos[1], pos[2]);
    const robe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.38, 1.35, 12),
      new THREE.MeshStandardMaterial({ color: c.robeHex ?? 0x2a3f66, roughness: 0.4, metalness: 0.35 }),
    );
    robe.position.y = 0.68;
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 14, 12),
      new THREE.MeshStandardMaterial({
        color: c.glowHex ?? 0xffdf88,
        emissive: new THREE.Color(c.glowHex ?? 0xffb848),
        emissiveIntensity: 0.85,
      }),
    );
    head.position.y = 1.56;
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.03, 8, 24),
      new THREE.MeshBasicMaterial({ color: c.glowHex ?? 0x54e8ff }),
    );
    halo.rotation.x = Math.PI * 0.5;
    halo.position.y = 1.9;
    const hit = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 2.2, 8), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.y = 1.1;
    hit.userData = { kind: 'NPC', npcIdx: idx };
    grp.add(robe, head, halo, hit);
    scene.add(grp);
    interactiveMeshes.push(hit);
    npcAnimGroups.push({ grp, halo, baseY: pos[1] });
  });

  // 3D Portal Bridges placed along the perimeter
  const portalConfigs = [
    { id: 'ATLANTIS', label: 'Atlantis', href: '/index.html', pos: [0, 0, 22], color: 0x54e8ff },
    { id: 'W15_CINEMA', label: 'W15 Cinema', href: '/w15_cinema_world.html', pos: [-14, 0, 14], color: 0xecc46a },
    ...extraPortals.slice(0, 3).map((ep, i) => ({
      id: ep.id,
      label: ep.label,
      href: ep.href,
      pos: [14, 0, 14 - i * 8],
      color: ep.colorHex ?? 0xa78bfa,
    })),
  ];
  const portalRings = [];
  for (const pc of portalConfigs) {
    const pGrp = new THREE.Group();
    pGrp.position.set(pc.pos[0], pc.pos[1], pc.pos[2]);
    const arch = new THREE.Mesh(
      new THREE.TorusGeometry(1.75, 0.14, 10, 28, Math.PI),
      new THREE.MeshStandardMaterial({ color: pc.color, emissive: new THREE.Color(pc.color), emissiveIntensity: 0.9, metalness: 0.7, roughness: 0.25 }),
    );
    arch.position.y = 0.2;
    const hit = new THREE.Mesh(new THREE.BoxGeometry(3.6, 3.6, 1.2), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.y = 1.8;
    hit.userData = { kind: 'PORTAL', href: pc.href, id: pc.id };
    pGrp.add(arch, hit);
    scene.add(pGrp);
    interactiveMeshes.push(hit);
    portalRings.push(arch);
  }

  // Realm-specific 3D world hook
  let customTick = null;
  if (onBuildWorld) {
    const built = onBuildWorld({ THREE, scene, state });
    if (built && typeof built.tick === 'function') customTick = built.tick;
  }

  // --- Controls: WASD + Arrows + Mobile DPAD + Click-to-Move ---
  const keys = Object.create(null);
  const dpadState = Object.create(null);

  const onKeyDown = (e) => { if (e?.code) keys[e.code] = true; state.walkTarget = null; };
  const onKeyUp = (e) => { if (e?.code) keys[e.code] = false; };

  if (isBrowser) {
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    document.querySelectorAll('[data-dpad]').forEach((btn) => {
      const k = btn.getAttribute('data-dpad');
      const down = (ev) => { ev.preventDefault(); dpadState[k] = true; state.walkTarget = null; };
      const up = () => { dpadState[k] = false; };
      btn.addEventListener('pointerdown', down);
      btn.addEventListener('pointerup', up);
      btn.addEventListener('pointerleave', up);
      btn.addEventListener('pointercancel', up);
    });

    canvas?.addEventListener('click', (ev) => {
      const rect = canvas.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((ev.clientX - rect.left) / rect.width) * 2 - 1,
        -((ev.clientY - rect.top) / rect.height) * 2 + 1,
      );
      const rc = new THREE.Raycaster();
      rc.setFromCamera(ndc, camera);

      const hits = rc.intersectObjects(interactiveMeshes, false);
      if (hits.length > 0) {
        const ud = hits[0].object.userData;
        if (ud.kind === 'NPC') {
          const btn = document.querySelector(`[data-npc-idx="${ud.npcIdx}"]`);
          if (btn) btn.click();
          return;
        }
        if (ud.kind === 'PORTAL' && ud.href) {
          window.location.href = ud.href;
          return;
        }
      }

      const gHits = rc.intersectObject(walkPlane, false);
      if (gHits.length > 0) {
        state.walkTarget = {
          x: clamp(gHits[0].point.x, bounds.minX, bounds.maxX),
          z: clamp(gHits[0].point.z, bounds.minZ, bounds.maxZ),
        };
      }
    });

    window.addEventListener('resize', () => {
      if (!renderer) return;
      const w = window.innerWidth || 1280;
      const h = Math.max(1, window.innerHeight || 720);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
  }

  let framesAccum = 0;
  let fpsTimer = 0;

  function stepFrame(dt = 1 / 60) {
    const safeDt = clamp(Number(dt) || 1 / 60, 0, 0.1);
    state.simTime += safeDt;
    const motion = state.reducedMotion ? 0 : 1;

    // Movement
    let fwd = (keys.KeyW || keys.ArrowUp || dpadState.fwd ? 1 : 0) - (keys.KeyS || keys.ArrowDown || dpadState.back ? 1 : 0);
    let strafe = (keys.KeyD || dpadState.right ? 1 : 0) - (keys.KeyA || dpadState.left ? 1 : 0);
    let turn = (keys.ArrowLeft || dpadState.turnL ? 1 : 0) - (keys.ArrowRight || dpadState.turnR ? 1 : 0);

    state.player.yaw += turn * 1.9 * safeDt;
    if (fwd !== 0 || strafe !== 0) {
      const sp = 7.2 * safeDt;
      const fx = -Math.sin(state.player.yaw);
      const fz = -Math.cos(state.player.yaw);
      const rx = Math.cos(state.player.yaw);
      const rz = -Math.sin(state.player.yaw);
      state.player.x = clamp(state.player.x + (fx * fwd + rx * strafe) * sp, bounds.minX, bounds.maxX);
      state.player.z = clamp(state.player.z + (fz * fwd + rz * strafe) * sp, bounds.minZ, bounds.maxZ);
    } else if (state.walkTarget) {
      const dx = state.walkTarget.x - state.player.x;
      const dz = state.walkTarget.z - state.player.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.25) {
        state.walkTarget = null;
      } else {
        const sp = Math.min(dist, 6.8 * safeDt);
        state.player.x += (dx / dist) * sp;
        state.player.z += (dz / dist) * sp;
        state.player.yaw = Math.atan2(-dx, -dz);
      }
    }

    camera.position.set(state.player.x, state.player.y, state.player.z);
    camera.lookAt(
      state.player.x - Math.sin(state.player.yaw) * 10,
      state.player.y - 0.15,
      state.player.z - Math.cos(state.player.yaw) * 10,
    );

    // Animate particles, NPCs & custom world
    surferParticles.rotation.y += safeDt * 0.04 * motion;
    for (let i = 0; i < npcAnimGroups.length; i += 1) {
      const n = npcAnimGroups[i];
      n.halo.rotation.z = state.simTime * 1.2 * motion;
      n.grp.position.y = n.baseY + Math.sin(state.simTime * 1.8 + i) * 0.08 * motion;
    }
    if (customTick) customTick(state.simTime, safeDt, motion);

    if (renderer) renderer.render(scene, camera);

    framesAccum += 1;
    fpsTimer += safeDt;
    if (fpsTimer >= 0.5) {
      state.fps = Math.round(framesAccum / fpsTimer);
      framesAccum = 0;
      fpsTimer = 0;
      if (fpsEl) {
        fpsEl.textContent = `FPS: ${state.fps} · POS: (${state.player.x.toFixed(1)}, ${state.player.z.toFixed(1)})`;
      }
    }
  }

  let rafId = null;
  if (isBrowser) {
    let last = performance.now();
    const loop = (now) => {
      rafId = requestAnimationFrame(loop);
      const dt = clamp((now - last) / 1000, 0, 0.05);
      last = now;
      stepFrame(dt);
    };
    rafId = requestAnimationFrame(loop);
  }
  state.mounted = true;

  const api = {
    realmId,
    stepFrame,
    getState: () => JSON.parse(JSON.stringify(state)),
    dispose: () => {
      if (rafId && isBrowser) cancelAnimationFrame(rafId);
      if (renderer) renderer.dispose();
    },
  };
  if (isBrowser) window.PROVADIA_EPISODE_REALM_V45 = api;
  return api;
}
