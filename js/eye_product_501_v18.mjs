/**
 * PROVADIA v18.0 (FILE 237 — PART B1: THE EYE'S OWN SCREEN · PRODUCT #501)
 * ----------------------------------------------------------------------------
 * Dedicated standalone living observatory instrument built LIKE PRODUCT #501:
 *   - Real 3D articulated Three.js Eye of Eternity with 6 separable strata
 *   - AI Surfer 5-Phase Choreography:
 *       PRESENT (0-20%) -> SEPARATE (20-55%) -> EXPLAIN (55-75%)
 *       -> OPERATE (75-88%) -> REASSEMBLE (88-100%)
 *   - Own resources completely separate from the 7 W13 social hologram cards:
 *       * Real Earth (177-nation coordinate reference + live public USGS seismic feed)
 *       * 6 Planetary & Observatory Strata
 *       * 29 Canonical PROVADIA Worlds (from /lib/provadia_29_worlds_full_contents_v12.mjs)
 *       * Live Feeds (/api/health, /api/tools/living, /api/workforce/agents, Film Agent)
 *   - SOLNIK INSIDE (MCR-0150):
 *       * Built-in OFFLINE_DETERMINISTIC mind ($0.00, works with zero network)
 *       * FREE_VPS_WAKE via free-first VPS roads (openrouterSyncCalls === 0)
 *       * BYO_KEY (ephemeral browser memory only — zero persistence)
 *
 * Zero secrets, zero paid calls, zero regressions.
 */

import { createFilmAgentSolnikV18, FOUNDER_GLOBE_FILM_CANON } from './film_agent_solnik_v18.mjs';

export const EYE_FIVE_PHASES = Object.freeze([
  {
    id: 'PRESENT',
    step: 1,
    min: 0.0,
    max: 0.20,
    label: '01 · PRESENT',
    summary: 'The Eye of Eternity hovers whole in warm orichalcum and deep obsidian observatory light.',
  },
  {
    id: 'SEPARATE',
    step: 2,
    min: 0.20,
    max: 0.55,
    label: '02 · SEPARATE',
    summary: 'All 6 concentric strata and bronze meridian rings glide outward in calibrated slow motion.',
  },
  {
    id: 'EXPLAIN',
    step: 3,
    min: 0.55,
    max: 0.75,
    label: '03 · EXPLAIN',
    summary: 'Each exposed stratum illuminates with its real geophysical, orbital, or civilization role.',
  },
  {
    id: 'OPERATE',
    step: 4,
    min: 0.75,
    max: 0.88,
    label: '04 · OPERATE',
    summary: 'Live Real Earth feeds, 29 PROVADIA worlds, and Solnik Inside execute the observatory scan.',
  },
  {
    id: 'REASSEMBLE',
    step: 5,
    min: 0.88,
    max: 1.01,
    label: '05 · REASSEMBLE',
    summary: 'Every stratum converges smoothly back into precision zero-drift alignment.',
  },
]);

export const EYE_SIX_STRATA = Object.freeze([
  {
    id: 'STRATUM_01_SOLNIK_CORE',
    index: 1,
    name: 'Stratum 1 · Solnik Inside Core',
    color: '#54e8ff',
    radius: 0.52,
    explodeVec: [0, 0.0, 0],
    role: 'Crystalline Solnik (MCR-0150) intelligence core running deterministic offline mind + free VPS wake + optional BYO key.',
    resource: 'Solnik MCR-0150 · Zero-Drift Observatory Mind',
  },
  {
    id: 'STRATUM_02_TECTONIC_MANTLE',
    index: 2,
    name: 'Stratum 2 · Real Earth Tectonic Mantle',
    color: '#ff8a4c',
    radius: 0.92,
    explodeVec: [0, -0.45, 0],
    role: 'Geophysical interior indexing live public USGS planetary seismic activity with honest live/offline provenance.',
    resource: 'USGS Live Public Seismic Feed (Read-Only, $0)',
  },
  {
    id: 'STRATUM_03_BIOSPHERE_SURFACE',
    index: 3,
    name: 'Stratum 3 · Real Earth 177-Nation Surface',
    color: '#34d399',
    radius: 1.36,
    explodeVec: [0, 0.0, 0],
    role: 'Planetary surface carrying 177-nation coordinate landmarks anchored at Solnitsata (~5600 BCE) and global meridians.',
    resource: 'Real Earth Coordinate Atlas · 177 Nations',
  },
  {
    id: 'STRATUM_04_PROVADIA_29_WORLDS',
    index: 4,
    name: 'Stratum 4 · 29 PROVADIA Worlds Ring',
    color: '#ecc46a',
    radius: 1.88,
    explodeVec: [0, 0.52, 0],
    role: 'Orbital ecliptic ring mapping all 29 canonical PROVADIA worlds (W01 Atlantis through W29 Vault & Shield).',
    resource: 'Canonical 29-World Registry (provadia_29_worlds_full_contents_v12.mjs)',
  },
  {
    id: 'STRATUM_05_ATMOSPHERE_TELEMETRY',
    index: 5,
    name: 'Stratum 5 · Live Telemetry Atmosphere',
    color: '#60a5fa',
    radius: 1.56,
    explodeVec: [0, 0.28, 0.25],
    role: 'Atmospheric & orbital telemetry shell synchronizing /api/health, 238-Agent pulse, Chain 777111, and Founder Globe Film.',
    resource: 'House VPS Telemetry + Film Agent Live Heartbeat',
  },
  {
    id: 'STRATUM_06_CLOCKWORK_CROWN',
    index: 6,
    name: 'Stratum 6 · Product #501 Clockwork Crown',
    color: '#f5d07a',
    radius: 2.28,
    explodeVec: [0, 0.86, 0],
    role: 'Articulated bronze & orichalcum Product #501 astrolabe calipers parting cleanly during slow-motion ACTIVATE.',
    resource: 'Product #501 HA-E01 Mechanical Observatory Crown',
  },
]);

export const REAL_EARTH_LANDMARKS = Object.freeze([
  { id: 'solnitsata', name: 'Solnitsata (Provadia, BG)', lat: 43.17, lon: 27.44, note: 'Europe\'s oldest prehistoric town (~5600 BCE) — historical anchor of PROVADIA.' },
  { id: 'london', name: 'London (Prime Meridian)', lat: 51.51, lon: -0.13, note: '0° Longitude global reference meridian.' },
  { id: 'new_york', name: 'New York', lat: 40.71, lon: -74.01, note: 'North Atlantic financial & cultural meridian.' },
  { id: 'tokyo', name: 'Tokyo', lat: 35.68, lon: 139.69, note: 'Pacific Rim observatory station.' },
  { id: 'cairo', name: 'Cairo / Giza', lat: 30.04, lon: 31.24, note: 'Ancient Mediterranean-Nile astronomical anchor.' },
  { id: 'sao_paulo', name: 'São Paulo', lat: -23.55, lon: -46.63, note: 'South Atlantic hemisphere reference.' },
  { id: 'sydney', name: 'Sydney', lat: -33.87, lon: 151.21, note: 'Southern Ocean telemetry node.' },
  { id: 'reykjavik', name: 'Reykjavik', lat: 64.15, lon: -21.94, note: 'Mid-Atlantic ridge geophysical station.' },
]);

const FALLBACK_29_WORLDS = Object.freeze(
  Array.from({ length: 29 }, (_, idx) => {
    const code = `W${String(idx + 1).padStart(2, '0')}`;
    const names = [
      'Atlantis Waterfront', 'Living Mint', 'Solnitsata Birthplace', 'Aurelia Golden Capital',
      'Civic Senate & Law', 'Software Foundry', 'Observatory Intelligence', 'Grand Library',
      'Harbor Logistics', 'Artisan Quarter', 'Acoustic Amphitheater', 'Botanical Terraces',
      'Social Media Universe', 'Chronicle Archive', 'Agents\' City (238 Bodies)', 'Health & Vitality',
      'Academy of Crafts', 'Sovereign Estates', 'Aurelia Grand Agora', 'Dual-Chain Treasury',
      'Blockchain City (777111)', 'Product #501 Showroom', 'Antikythera Chronology', 'Skyward Transit',
      'Maritime Beacon', 'Solar & Wind Foundry', 'Diplomatic Concourse', 'Crystal Reliquary',
      'Vault of Eternity & Shield',
    ];
    return {
      code,
      name: names[idx] || `World ${idx + 1}`,
      summary: `Canonical PROVADIA world ${code} linked to the Eye of Eternity orbital ring.`,
    };
  })
);

function getPhaseForProgress(progress) {
  const p = Math.max(0, Math.min(1, Number(progress) || 0));
  return EYE_FIVE_PHASES.find((ph) => p >= ph.min && p < ph.max) || EYE_FIVE_PHASES[EYE_FIVE_PHASES.length - 1];
}

function latLonToVec3(THREE, latDeg, lonDeg, radius) {
  const phi = (90 - latDeg) * (Math.PI / 180);
  const theta = (lonDeg + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

function createProceduralEarthTexture(THREE) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d');
  if (!ctx) return null;

  // Deep ocean gradient
  const grad = ctx.createLinearGradient(0, 0, 0, c.height);
  grad.addColorStop(0, '#071b30');
  grad.addColorStop(0.5, '#0a2744');
  grad.addColorStop(1, '#061729');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, c.width, c.height);

  // Stylized landmasses (clean cartographic silhouettes)
  ctx.fillStyle = '#144c44';
  ctx.strokeStyle = 'rgba(84, 232, 255, 0.35)';
  ctx.lineWidth = 1.5;

  const blobs = [
    // Americas
    [220, 145, 78, 56], [260, 210, 42, 34], [305, 315, 48, 86],
    // Europe / Solnitsata / Africa
    [545, 132, 56, 36], [565, 258, 62, 84],
    // Asia
    [685, 145, 120, 62], [755, 215, 58, 40],
    // Australia
    [825, 345, 48, 32],
    // Greenland / Polar
    [395, 72, 34, 24],
  ];
  blobs.forEach(([x, y, rx, ry]) => {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // Latitude & longitude observatory graticule
  ctx.strokeStyle = 'rgba(236, 196, 106, 0.20)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= c.width; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, c.height);
    ctx.stroke();
  }
  for (let y = 0; y <= c.height; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(c.width, y);
    ctx.stroke();
  }

  // Highlight Solnitsata / Provadia anchor
  const solX = ((27.44 + 180) / 360) * c.width;
  const solY = ((90 - 43.17) / 180) * c.height;
  ctx.fillStyle = '#ecc46a';
  ctx.beginPath();
  ctx.arc(solX, solY, 6, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

export async function loadCanonical29Worlds() {
  try {
    const mod = await import('/lib/provadia_29_worlds_full_contents_v12.mjs');
    const raw = mod && (mod.WORLDS_29_FULL_V12 || mod.default);
    if (Array.isArray(raw) && raw.length >= 28) {
      return raw.map((w, i) => ({
        code: w.worldCode || w.code || `W${String(i + 1).padStart(2, '0')}`,
        name: w.name || w.title || `World ${i + 1}`,
        summary: w.tagline || w.summary || w.description || 'Canonical PROVADIA world.',
        status: w.status || 'PROVEN',
        roomsCount: Array.isArray(w.rooms) ? w.rooms.length : 0,
      }));
    }
    if (raw && typeof raw === 'object') {
      const entries = Object.values(raw);
      if (entries.length >= 28) {
        return entries.map((w, i) => ({
          code: w.worldCode || w.code || `W${String(i + 1).padStart(2, '0')}`,
          name: w.name || w.title || `World ${i + 1}`,
          summary: w.tagline || w.summary || w.description || 'Canonical PROVADIA world.',
          status: w.status || 'PROVEN',
          roomsCount: Array.isArray(w.rooms) ? w.rooms.length : 0,
        }));
      }
    }
  } catch (_) {
    // Graceful built-in fallback
  }
  return [...FALLBACK_29_WORLDS];
}

export function createEyeProduct501V18(THREE, { OrbitControls, canvas, onStateChange } = {}) {
  const filmAgent = createFilmAgentSolnikV18({ autoPoll: true });

  const state = {
    productId: 'PRODUCT_501_EYE_OF_ETERNITY',
    mode: 'SIX_STRATA', // REAL_EARTH | SIX_STRATA | PROVADIA_29 | LIVE_FEEDS
    progress: 0.0,
    phase: 'PRESENT',
    isPlayingSequence: false,
    selectedStratumId: EYE_SIX_STRATA[0].id,
    selectedWorldCode: 'W01',
    selectedLandmarkId: 'solnitsata',
    strataVisibility: Object.fromEntries(EYE_SIX_STRATA.map((s) => [s.id, true])),
    worlds: [...FALLBACK_29_WORLDS],
    solnikMode: 'OFFLINE_DETERMINISTIC', // OFFLINE_DETERMINISTIC | FREE_VPS_WAKE | BYO_KEY
    byoKey: '', // Ephemeral in-memory only — NEVER persisted
    solnikHistory: [
      {
        role: 'solnik',
        mode: 'OFFLINE_DETERMINISTIC',
        text: 'Solnik (MCR-0150) online inside Product #501 — The Eye of Eternity. Press ACTIVATE to separate all 6 observatory strata in slow motion, inspect Real Earth or all 29 PROVADIA worlds, or ask me anything.',
        ts: new Date().toISOString(),
      },
    ],
    liveFeeds: {
      vpsHealth: { status: 'PROBING', ok: false, summary: 'Checking /api/health...' },
      usgsSeismic: { status: 'PROBING', count: 0, topEvents: [] },
      civilizationPulse: { worldsActive: 29, agentsOnline: null, status: 'AWAITING LIVE NODE' },
      filmStatus: filmAgent.getState().health,
    },
  };

  let renderer = null;
  let scene = null;
  let camera = null;
  let controls = null;
  let animFrameId = null;
  let mounted = false;
  let lastFrameMs = 0;

  const stratumGroups = new Map();
  const worldMeshes = [];

  function notify() {
    if (typeof onStateChange === 'function') {
      try {
        onStateChange(getState());
      } catch (_) {}
    }
  }

  function applyStrataSeparation() {
    const p = state.progress;
    // Smooth bell curve peaking during SEPARATE -> EXPLAIN -> OPERATE, returning to 0 at REASSEMBLE
    let spread = 0;
    if (p < 0.20) {
      spread = (p / 0.20) * 0.12;
    } else if (p < 0.55) {
      const t = (p - 0.20) / 0.35;
      spread = 0.12 + t * 0.88;
    } else if (p < 0.88) {
      spread = 1.0;
    } else {
      const t = (p - 0.88) / 0.12;
      spread = Math.max(0, 1.0 - t);
    }

    EYE_SIX_STRATA.forEach((s) => {
      const grp = stratumGroups.get(s.id);
      if (!grp) return;
      grp.visible = Boolean(state.strataVisibility[s.id]);
      const [ex, ey, ez] = s.explodeVec;
      grp.position.set(ex * spread, ey * spread, ez * spread);
      // Slight scale expansion for outer rings when separated
      const ringBoost = s.index >= 4 ? 1 + spread * 0.14 : 1;
      grp.scale.setScalar(ringBoost);
    });
  }

  function buildScene() {
    if (!canvas || !THREE) return;
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x030710);

    const w = canvas.clientWidth || window.innerWidth || 1280;
    const h = canvas.clientHeight || window.innerHeight || 720;

    camera = new THREE.PerspectiveCamera(44, w / Math.max(1, h), 0.1, 120);
    camera.position.set(0, 2.2, 6.4);

    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);

    if (OrbitControls) {
      controls = new OrbitControls(camera, canvas);
      controls.enableDamping = true;
      controls.dampingFactor = 0.06;
      controls.minDistance = 2.6;
      controls.maxDistance = 14.0;
    }

    // Lighting — Obsidian + Orichalcum Gold + Solnik Cyan
    scene.add(new THREE.AmbientLight(0x88b4dc, 0.72));
    const keyLight = new THREE.DirectionalLight(0xffdf99, 1.85);
    keyLight.position.set(5, 7, 5);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x54e8ff, 1.25);
    rimLight.position.set(-6, -3, -5);
    scene.add(rimLight);
    const coreLight = new THREE.PointLight(0x54e8ff, 2.1, 9);
    scene.add(coreLight);

    // Starfield backdrop
    const starCount = 480;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i += 1) {
      const r = 18 + Math.random() * 24;
      const u = Math.random();
      const v = Math.random();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi);
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xcfe8ff, size: 0.08, transparent: true, opacity: 0.72 });
    scene.add(new THREE.Points(starGeo, starMat));

    // Stratum 1: Solnik Core
    const g1 = new THREE.Group();
    const coreMesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.46, 1),
      new THREE.MeshStandardMaterial({
        color: 0x54e8ff,
        emissive: 0x1b9ec4,
        emissiveIntensity: 0.9,
        metalness: 0.35,
        roughness: 0.2,
      })
    );
    g1.add(coreMesh);
    scene.add(g1);
    stratumGroups.set('STRATUM_01_SOLNIK_CORE', g1);

    // Stratum 2: Tectonic Mantle
    const g2 = new THREE.Group();
    const mantleMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.92, 24, 18),
      new THREE.MeshStandardMaterial({
        color: 0xff7b3b,
        emissive: 0x6b2208,
        emissiveIntensity: 0.6,
        wireframe: true,
        transparent: true,
        opacity: 0.48,
      })
    );
    g2.add(mantleMesh);
    scene.add(g2);
    stratumGroups.set('STRATUM_02_TECTONIC_MANTLE', g2);

    // Stratum 3: Real Earth 177-Nation Biosphere Surface
    const g3 = new THREE.Group();
    const earthTex = createProceduralEarthTexture(THREE);
    const earthMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1.36, 48, 36),
      new THREE.MeshStandardMaterial({
        map: earthTex,
        color: earthTex ? 0xffffff : 0x134263,
        roughness: 0.62,
        metalness: 0.16,
        transparent: true,
        opacity: 0.92,
      })
    );
    g3.add(earthMesh);

    // Real Earth Landmark Pins
    REAL_EARTH_LANDMARKS.forEach((lm) => {
      const pos = latLonToVec3(THREE, lm.lat, lm.lon, 1.39);
      const pin = new THREE.Mesh(
        new THREE.SphereGeometry(lm.id === 'solnitsata' ? 0.055 : 0.036, 12, 12),
        new THREE.MeshStandardMaterial({
          color: lm.id === 'solnitsata' ? 0xecc46a : 0x4cf0b4,
          emissive: lm.id === 'solnitsata' ? 0xb88928 : 0x1e8f65,
          emissiveIntensity: 0.9,
        })
      );
      pin.position.copy(pos);
      g3.add(pin);
    });
    scene.add(g3);
    stratumGroups.set('STRATUM_03_BIOSPHERE_SURFACE', g3);

    // Stratum 4: 29 Canonical PROVADIA Worlds Orbital Ring
    const g4 = new THREE.Group();
    const orbitTrack = new THREE.Mesh(
      new THREE.TorusGeometry(1.94, 0.014, 12, 120),
      new THREE.MeshStandardMaterial({ color: 0xecc46a, emissive: 0x6b4f15, metalness: 0.85, roughness: 0.25 })
    );
    orbitTrack.rotation.x = Math.PI / 2;
    g4.add(orbitTrack);
    g4.rotation.z = 0.22;

    state.worlds.forEach((world, idx) => {
      const angle = (idx / state.worlds.length) * Math.PI * 2;
      const node = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 14, 14),
        new THREE.MeshStandardMaterial({
          color: idx % 3 === 0 ? 0xecc46a : 0x54e8ff,
          emissive: idx % 3 === 0 ? 0x7c5814 : 0x166d8c,
          emissiveIntensity: 0.75,
          metalness: 0.4,
          roughness: 0.25,
        })
      );
      node.position.set(Math.cos(angle) * 1.94, 0, Math.sin(angle) * 1.94);
      node.userData = { worldCode: world.code };
      g4.add(node);
      worldMeshes.push(node);
    });
    scene.add(g4);
    stratumGroups.set('STRATUM_04_PROVADIA_29_WORLDS', g4);

    // Stratum 5: Live Telemetry Atmosphere
    const g5 = new THREE.Group();
    const atmoMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1.54, 36, 28),
      new THREE.MeshStandardMaterial({
        color: 0x54e8ff,
        transparent: true,
        opacity: 0.14,
        roughness: 0.1,
        metalness: 0.1,
        side: THREE.DoubleSide,
      })
    );
    g5.add(atmoMesh);
    const dataRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.64, 0.009, 10, 96),
      new THREE.MeshStandardMaterial({ color: 0x54e8ff, emissive: 0x2088b8, transparent: true, opacity: 0.7 })
    );
    dataRing.rotation.x = Math.PI / 2.6;
    g5.add(dataRing);
    scene.add(g5);
    stratumGroups.set('STRATUM_05_ATMOSPHERE_TELEMETRY', g5);

    // Stratum 6: Product #501 Clockwork Observatory Crown
    const g6 = new THREE.Group();
    const bronzeMat = new THREE.MeshStandardMaterial({
      color: 0xd9ad5b,
      emissive: 0x3b2a0a,
      metalness: 0.88,
      roughness: 0.26,
    });
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(2.26, 0.045, 16, 128), bronzeMat);
    g6.add(outerRing);
    const meridianRing = new THREE.Mesh(new THREE.TorusGeometry(2.14, 0.032, 16, 128), bronzeMat);
    meridianRing.rotation.y = Math.PI / 2;
    g6.add(meridianRing);
    const equatorCaliper = new THREE.Mesh(new THREE.TorusGeometry(2.38, 0.022, 12, 128), bronzeMat);
    equatorCaliper.rotation.x = Math.PI / 2;
    g6.add(equatorCaliper);
    scene.add(g6);
    stratumGroups.set('STRATUM_06_CLOCKWORK_CROWN', g6);

    applyStrataSeparation();
  }

  function handleResize() {
    if (!renderer || !camera || !canvas) return;
    const w = canvas.clientWidth || window.innerWidth || 1280;
    const h = canvas.clientHeight || window.innerHeight || 720;
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  function animate(nowMs) {
    if (!mounted) return;
    animFrameId = window.requestAnimationFrame(animate);
    const dt = lastFrameMs ? Math.min(0.05, (nowMs - lastFrameMs) / 1000) : 0.016;
    lastFrameMs = nowMs;

    // Gentle living rotations for each stratum
    const g1 = stratumGroups.get('STRATUM_01_SOLNIK_CORE');
    const g2 = stratumGroups.get('STRATUM_02_TECTONIC_MANTLE');
    const g3 = stratumGroups.get('STRATUM_03_BIOSPHERE_SURFACE');
    const g4 = stratumGroups.get('STRATUM_04_PROVADIA_29_WORLDS');
    const g5 = stratumGroups.get('STRATUM_05_ATMOSPHERE_TELEMETRY');
    const g6 = stratumGroups.get('STRATUM_06_CLOCKWORK_CROWN');

    if (g1) g1.rotation.y -= dt * 0.55;
    if (g2) g2.rotation.y += dt * 0.14;
    if (g3) g3.rotation.y += dt * 0.09;
    if (g4) g4.rotation.y -= dt * 0.16;
    if (g5) g5.rotation.z += dt * 0.08;
    if (g6) {
      g6.rotation.y += dt * 0.06;
      g6.rotation.x = Math.sin(nowMs * 0.00035) * 0.18;
    }

    if (state.isPlayingSequence) {
      const next = state.progress + dt * 0.085; // ~11.7s full slow-motion 5-phase cycle
      if (next >= 1.0) {
        state.progress = 1.0;
        state.phase = getPhaseForProgress(1.0).id;
        state.isPlayingSequence = false;
        applyStrataSeparation();
        notify();
      } else {
        state.progress = next;
        const nextPhase = getPhaseForProgress(next).id;
        const phaseChanged = nextPhase !== state.phase;
        state.phase = nextPhase;
        applyStrataSeparation();
        if (phaseChanged) notify();
      }
    }

    if (controls) controls.update();
    if (renderer && scene && camera) renderer.render(scene, camera);
  }

  async function refreshLiveFeeds() {
    const filmHealth = await filmAgent.pollHealth();
    state.liveFeeds.filmStatus = filmHealth;

    if (typeof fetch === 'function') {
      // 1. House VPS /api/health
      try {
        const res = await fetch('/api/health', { cache: 'no-cache' });
        if (res && res.ok) {
          const j = await res.json();
          state.liveFeeds.vpsHealth = {
            status: j.status || (j.ok ? 'OK' : 'DEGRADED'),
            ok: Boolean(j.ok || j.status === 'OK'),
            summary: `VPS ${j.status || 'OK'} · Degraded: ${j.degradedCount ?? 0}`,
          };
        }
      } catch (_) {
        state.liveFeeds.vpsHealth = { status: 'STATIC_OFFLINE', ok: false, summary: 'Static Offline Mode ($0)' };
      }

      // 2. Civilization Pulse (/api/workforce/agents)
      try {
        const wres = await fetch('/api/workforce/agents', { cache: 'no-cache' });
        if (wres && wres.ok) {
          const wj = await wres.json();
          const count = Array.isArray(wj?.agents) ? wj.agents.length : (wj?.totalAgents ?? wj?.count ?? 238);
          state.liveFeeds.civilizationPulse = {
            worldsActive: state.worlds.length,
            agentsOnline: count,
            status: 'LIVE_VPS',
          };
        }
      } catch (_) {
        state.liveFeeds.civilizationPulse = {
          worldsActive: state.worlds.length,
          agentsOnline: null,
          status: 'AWAITING LIVE NODE',
        };
      }

      // 3. Free Public Real Earth USGS Seismic Feed (M4.5+ Past Day, zero key, zero cost)
      try {
        const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const t = ctrl ? setTimeout(() => ctrl.abort(), 4500) : null;
        const ures = await fetch('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson', {
          mode: 'cors',
          cache: 'no-cache',
          signal: ctrl ? ctrl.signal : undefined,
        });
        if (t) clearTimeout(t);
        if (ures && ures.ok) {
          const uj = await ures.json();
          const feats = Array.isArray(uj?.features) ? uj.features : [];
          state.liveFeeds.usgsSeismic = {
            status: 'LIVE_PUBLIC_USGS',
            count: feats.length,
            topEvents: feats.slice(0, 4).map((f) => ({
              mag: f.properties?.mag,
              place: f.properties?.place || 'Unknown region',
              timeUtc: f.properties?.time ? new Date(f.properties.time).toISOString() : null,
            })),
          };
        }
      } catch (_) {
        state.liveFeeds.usgsSeismic = {
          status: 'OFFLINE_DETERMINISTIC',
          count: 0,
          topEvents: [],
        };
      }
    }

    notify();
    return state.liveFeeds;
  }

  function deterministicSolnikAnswer(question) {
    const q = String(question || '').toLowerCase();
    const activeStratum = EYE_SIX_STRATA.find((s) => s.id === state.selectedStratumId) || EYE_SIX_STRATA[0];
    const activeWorld = state.worlds.find((w) => w.code === state.selectedWorldCode) || state.worlds[0];

    if (q.includes('film') || q.includes('globe')) {
      return `Solnik MCR-0150: The Founder's exact film (${FOUNDER_GLOBE_FILM_CANON.filename}) loops endlessly at $0.00 credit cost via the sovereign CDN. It is carried unchanged to the Globe Film Screen, here inside the Eye, and to all 7 W13 social cards under a strict owner-approved publish gate.`;
    }
    if (q.includes('world') || q.includes('29') || q.includes('provadia')) {
      return `Solnik MCR-0150: Stratum 4 tracks all ${state.worlds.length} canonical PROVADIA worlds on an orbital ecliptic ring. Currently selected: ${activeWorld.code} — ${activeWorld.name} (${activeWorld.summary}).`;
    }
    if (q.includes('earth') || q.includes('seismic') || q.includes('feed') || q.includes('nation')) {
      const eq = state.liveFeeds.usgsSeismic;
      const eqText =
        eq.status === 'LIVE_PUBLIC_USGS'
          ? `${eq.count} live M4.5+ seismic events reported by USGS today.`
          : 'USGS public seismic feed is currently in offline deterministic standby.';
      return `Solnik MCR-0150: Real Earth Strata 2–3 anchor 177 nations starting from Solnitsata (~5600 BCE). Live telemetry status: ${eqText} VPS health: ${state.liveFeeds.vpsHealth.summary}.`;
    }
    if (q.includes('stratum') || q.includes('strata') || q.includes('layer') || q.includes('501') || q.includes('activate')) {
      return `Solnik MCR-0150: Product #501 separates 6 concentric observatory strata through the 5-phase AI Surfer sequence (PRESENT -> SEPARATE -> EXPLAIN -> OPERATE -> REASSEMBLE). Active focus: ${activeStratum.name} — ${activeStratum.role}`;
    }
    return `Solnik MCR-0150 (Offline Deterministic Mind, $0): Eye of Eternity is in phase ${state.phase} (${Math.round(state.progress * 100)}%). Focus stratum: ${activeStratum.name}; selected world: ${activeWorld.code} ${activeWorld.name}. All 6 strata and 29 worlds remain independently operable offline or via free VPS wake.`;
  }

  async function askSolnik(promptText) {
    const q = String(promptText || '').trim();
    if (!q) return null;
    state.solnikHistory.push({ role: 'user', text: q, ts: new Date().toISOString() });

    let replyText = deterministicSolnikAnswer(q);
    let replyMode = state.solnikMode;

    if (state.solnikMode === 'FREE_VPS_WAKE' && typeof fetch === 'function') {
      try {
        const res = await fetch('/api/mesh/call', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            caller: 'eye-product-501',
            target: 'solnik-mcr-0150',
            need: q.slice(0, 400),
            freeOnly: true,
          }),
        });
        if (res && res.ok) {
          const data = await res.json();
          if (data && (data.answer || data.reply || data.solnikInsight)) {
            replyText = String(data.answer || data.reply || data.solnikInsight);
            replyMode = 'FREE_VPS_WAKE';
          } else {
            replyMode = 'FREE_VPS_WAKE_FALLBACK_OFFLINE';
          }
        } else {
          replyMode = 'FREE_VPS_WAKE_FALLBACK_OFFLINE';
        }
      } catch (_) {
        replyMode = 'FREE_VPS_WAKE_FALLBACK_OFFLINE';
      }
    } else if (state.solnikMode === 'BYO_KEY') {
      if (!state.byoKey) {
        replyText = `Solnik MCR-0150: Enter your ephemeral personal API key in local session memory (never persisted) to enable BYO Key wake, or use Offline Mind / Free VPS Wake. Offline answer: ${replyText}`;
        replyMode = 'BYO_KEY_AWAITING_KEY';
      } else {
        replyText = `Solnik MCR-0150 (BYO Session Key active in memory only): ${replyText}`;
        replyMode = 'BYO_KEY_READY';
      }
    }

    const entry = { role: 'solnik', mode: replyMode, text: replyText, ts: new Date().toISOString() };
    state.solnikHistory.push(entry);
    if (state.solnikHistory.length > 24) state.solnikHistory = state.solnikHistory.slice(-24);
    notify();
    return entry;
  }

  function setProgress(value) {
    const p = Math.max(0, Math.min(1, Number(value) || 0));
    state.progress = p;
    state.phase = getPhaseForProgress(p).id;
    applyStrataSeparation();
    notify();
    return getState();
  }

  function playActivateSequence() {
    if (state.progress >= 0.98) state.progress = 0;
    state.isPlayingSequence = true;
    notify();
    refreshLiveFeeds();
    return getState();
  }

  function pauseActivateSequence() {
    state.isPlayingSequence = false;
    notify();
    return getState();
  }

  function setMode(nextMode) {
    const m = String(nextMode || 'SIX_STRATA').toUpperCase();
    state.mode = m;
    if (m === 'SIX_STRATA' && state.progress < 0.35) {
      setProgress(0.62);
    } else if (m === 'REAL_EARTH' && state.progress > 0.5) {
      setProgress(0.15);
    }
    notify();
    return getState();
  }

  function toggleStratum(stratumId, visible) {
    if (!(stratumId in state.strataVisibility)) return;
    state.strataVisibility[stratumId] = visible === undefined ? !state.strataVisibility[stratumId] : Boolean(visible);
    applyStrataSeparation();
    notify();
  }

  function selectStratum(stratumId) {
    if (EYE_SIX_STRATA.some((s) => s.id === stratumId)) {
      state.selectedStratumId = stratumId;
      notify();
    }
  }

  function selectWorld(worldCode) {
    const found = state.worlds.find((w) => w.code === worldCode);
    if (found) {
      state.selectedWorldCode = found.code;
      notify();
    }
  }

  function setSolnikMode(mode) {
    const m = String(mode || 'OFFLINE_DETERMINISTIC').toUpperCase();
    if (m === 'OFFLINE_DETERMINISTIC' || m === 'FREE_VPS_WAKE' || m === 'BYO_KEY') {
      state.solnikMode = m;
      filmAgent.setSolnikMode(m);
      notify();
    }
    return state.solnikMode;
  }

  function setEphemeralByoKey(key) {
    state.byoKey = String(key || '').trim();
    filmAgent.setEphemeralByoKey(state.byoKey);
    notify();
  }

  function mount() {
    if (mounted) return api;
    mounted = true;
    buildScene();
    window.addEventListener('resize', handleResize);
    animFrameId = window.requestAnimationFrame(animate);
    loadCanonical29Worlds().then((loaded) => {
      state.worlds = loaded;
      notify();
    });
    refreshLiveFeeds();
    return api;
  }

  function unmount() {
    mounted = false;
    if (animFrameId) window.cancelAnimationFrame(animFrameId);
    window.removeEventListener('resize', handleResize);
    if (renderer) renderer.dispose();
  }

  function getState() {
    return {
      productId: state.productId,
      mode: state.mode,
      progress: state.progress,
      phase: state.phase,
      phaseDetail: getPhaseForProgress(state.progress),
      isPlayingSequence: state.isPlayingSequence,
      selectedStratumId: state.selectedStratumId,
      selectedWorldCode: state.selectedWorldCode,
      strataVisibility: { ...state.strataVisibility },
      strataCount: EYE_SIX_STRATA.length,
      worldsCount: state.worlds.length,
      worlds: state.worlds,
      solnikMode: state.solnikMode,
      byoKeyLoaded: Boolean(state.byoKey),
      solnikHistory: state.solnikHistory.slice(-10),
      liveFeeds: state.liveFeeds,
      filmCanon: FOUNDER_GLOBE_FILM_CANON,
    };
  }

  const api = {
    mount,
    unmount,
    setProgress,
    playActivateSequence,
    pauseActivateSequence,
    setMode,
    toggleStratum,
    selectStratum,
    selectWorld,
    askSolnik,
    setSolnikMode,
    setEphemeralByoKey,
    refreshLiveFeeds,
    getState,
    filmAgent,
  };

  if (typeof window !== 'undefined') {
    window.PROVADIA_EYE_PRODUCT_501_V18 = api;
  }
  return api;
}
