/**
 * PROVADIA v29.0 — REUSABLE THREE-LAYER LIVING WORLD 3D ENGINE (FILE 305 PARTS 8, 9 & 10)
 *
 * Implements the Founder's exact 3-Layer + Product #501 Living Signature standard for every world:
 *   - LAYER 1: Monumental 3D Entrance Portal Archway + 5-Phase AI Surfer Threshold
 *              (PRESENT -> SEPARATE -> EXPLAIN -> OPERATE -> REASSEMBLE) + 1-click Return to Atlantis Waterfront
 *   - LAYER 2: Bespoke Walkable Three.js r174 3D World (full MSAA, soft shadows, capped DPR<=2, 0 Light Layer FEATHER UI,
 *              4 Time-of-Day presets, WASD/Arrows/Click-to-Walk + Orbit inspection, articulated Living Signature centerpiece,
 *              clickable architectural chambers/monoliths/stations, embodied Mayor & animated citizens)
 *   - LAYER 3: Working Non-Custodial Functionality + Embodied SOLNIK INSIDE (File 188 Glow Law + Build 2 offline mind
 *              `solnik_offline_mind_v26.mjs` with exact honest face label + free-first VPS `/api/solnik` wake +
 *              optional volatile RAM-only buyer key, never over controls, 0 email leaks, 0 secrets, $0.00 spend).
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { askSolnikOffline, HONEST_OFFLINE_LABEL } from '/js/solnik_offline_mind_v26.mjs';

export function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function makePlaqueTexture(title, subtitle, accentHex = '#54ecff', bgHex = '#06111e') {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 192;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, cv.width - 16, cv.height - 16);
  ctx.fillStyle = accentHex;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(title || ''), 256, 78, 464);
  ctx.fillStyle = '#e8f5ff';
  ctx.font = '600 18px system-ui, sans-serif';
  ctx.fillText(String(subtitle || ''), 256, 128, 464);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSunsetSkyTexture(topHex = '#101d38', midHex = '#3a2c44', horizonHex = '#d98a4e') {
  const cv = document.createElement('canvas');
  cv.width = 64;
  cv.height = 512;
  const ctx = cv.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.0, topHex);
  g.addColorStop(0.38, midHex);
  g.addColorStop(0.62, horizonHex);
  g.addColorStop(0.74, '#f0b86e');
  g.addColorStop(1.0, '#122236');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 512);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createLivingWorld3D({
  canvas,
  worldCode,
  worldName,
  instrumentName,
  portalInscription,
  palette = {},
  solnikGlowHex = '#54ecff',
  solnikAccessory = 'Keeper Staff',
  mayorName = 'Civic Mayor',
  stations = [],
  customCenterpiece = null,
  onSelectStation = () => {},
  onSelectSolnik = () => {},
  onSelectPortal = () => {},
} = {}) {
  const pal = {
    sky: palette.sky || 0x06101c,
    fog: palette.fog || 0x071320,
    floor: palette.floor || 0x101c2c,
    stone: palette.stone || 0x263447,
    bronze: palette.bronze || 0x9c7b42,
    gold: palette.gold || 0xe6c16b,
    accent: palette.accent || 0x54ecff,
    secondary: palette.secondary || 0xf0c975,
  };

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(canvas.clientWidth || window.innerWidth, canvas.clientHeight || window.innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(pal.sky);
  scene.fog = new THREE.FogExp2(pal.fog, 0.0055);

  // Luminous Atlantis Sunset Sky Dome + Surrounding Ocean Moat (matches W15 Craftsmanship Bar!)
  const skyDomeMat = new THREE.MeshBasicMaterial({ map: makeSunsetSkyTexture('#0c1c36', '#2e2948', '#cf7d46'), side: THREE.BackSide, depthWrite: false, fog: false });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(175, 32, 24), skyDomeMat);
  scene.add(skyDome);

  const seaMat = new THREE.MeshStandardMaterial({ color: 0x15354f, roughness: 0.22, metalness: 0.65, emissive: 0x0a1e30, emissiveIntensity: 0.35 });
  const seaPlane = new THREE.Mesh(new THREE.CylinderGeometry(165, 165, 0.4, 48), seaMat);
  seaPlane.position.y = -1.65;
  scene.add(seaPlane);

  const camera = new THREE.PerspectiveCamera(46, (canvas.clientWidth || window.innerWidth) / Math.max(1, canvas.clientHeight || window.innerHeight), 0.2, 320);
  // Elevated heroic 3/4 amphitheater angle showing Centerpiece + Monolith Ring + Solnik + Mayor + Portal Arch unobstructed!
  camera.position.set(17.5, 16.5, 22.8);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.maxPolarAngle = Math.PI * 0.485;
  controls.minDistance = 6;
  controls.maxDistance = 68;
  controls.target.set(0, 4.4, 0);

  // Lighting (Atlantis Golden-Hour Sunset default + 4 Time-of-Day presets)
  const hemi = new THREE.HemisphereLight(0xffe6c4, 0x243448, 1.45);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffdca3, 2.65);
  sun.position.set(26, 36, 22);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 110;
  sun.shadow.camera.left = -38;
  sun.shadow.camera.right = 38;
  sun.shadow.camera.top = 38;
  sun.shadow.camera.bottom = -38;
  scene.add(sun);
  const fillLight = new THREE.DirectionalLight(0x88ccff, 1.05);
  fillLight.position.set(-24, 18, -18);
  scene.add(fillLight);
  const rimLight = new THREE.PointLight(pal.accent, 2.8, 65, 1.3);
  rimLight.position.set(0, 12, 0);
  scene.add(rimLight);
  const goldLight = new THREE.PointLight(pal.gold, 2.4, 54, 1.4);
  goldLight.position.set(-14, 10, 14);
  scene.add(goldLight);

  const clickables = [];
  const animatedRings = [];
  const walkers = [];

  // Shared PBR Materials
  const floorMat = new THREE.MeshStandardMaterial({ color: pal.floor, roughness: 0.48, metalness: 0.24 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: pal.stone, roughness: 0.62, metalness: 0.18 });
  const bronzeMat = new THREE.MeshStandardMaterial({ color: pal.bronze, roughness: 0.34, metalness: 0.82 });
  const goldMat = new THREE.MeshStandardMaterial({ color: pal.gold, roughness: 0.24, metalness: 0.9 });
  const accentMat = new THREE.MeshStandardMaterial({ color: pal.accent, emissive: pal.accent, emissiveIntensity: 0.72, roughness: 0.2, metalness: 0.4 });
  const secondaryMat = new THREE.MeshStandardMaterial({ color: pal.secondary, emissive: pal.secondary, emissiveIntensity: 0.48, roughness: 0.28, metalness: 0.65 });

  // Rotunda Base Platform & Concentric Architectural Plaza
  const basePlaza = new THREE.Mesh(new THREE.CylinderGeometry(31, 33, 1.4, 48), floorMat);
  basePlaza.position.y = -0.7;
  basePlaza.receiveShadow = true;
  scene.add(basePlaza);

  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(18.5, 0.22, 12, 72), goldMat);
  innerRing.rotation.x = Math.PI / 2;
  innerRing.position.y = 0.08;
  scene.add(innerRing);

  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(27.5, 0.28, 12, 84), accentMat);
  outerRing.rotation.x = Math.PI / 2;
  outerRing.position.y = 0.08;
  scene.add(outerRing);

  // 12 Peripheral Fluted Architectural Columns + Architrave
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    if (Math.abs(Math.sin(a) - 1) < 0.16 && Math.abs(Math.cos(a)) < 0.35) continue; // Keep South Entrance clear
    const cx = Math.cos(a) * 26.5;
    const cz = Math.sin(a) * 26.5;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.78, 11.5, 16), stoneMat);
    col.position.set(cx, 5.75, cz);
    col.castShadow = true;
    col.receiveShadow = true;
    scene.add(col);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.55, 1.9), bronzeMat);
    cap.position.set(cx, 11.65, cz);
    scene.add(cap);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), i % 2 === 0 ? accentMat : secondaryMat);
    orb.position.set(cx, 12.25, cz);
    scene.add(orb);
  }

  // LAYER 1: MONUMENTAL SOUTH ENTRANCE PORTAL ARCHWAY (z = +26.8, clean sightlines)
  const portalGroup = new THREE.Group();
  portalGroup.position.set(0, 0, 26.8);
  const pLeft = new THREE.Mesh(new THREE.BoxGeometry(1.5, 8.2, 1.6), bronzeMat);
  pLeft.position.set(-4.6, 4.1, 0);
  pLeft.castShadow = true;
  portalGroup.add(pLeft);
  const pRight = pLeft.clone();
  pRight.position.x = 4.6;
  portalGroup.add(pRight);
  const pLintel = new THREE.Mesh(new THREE.BoxGeometry(11.6, 1.15, 1.9), bronzeMat);
  pLintel.position.set(0, 8.55, 0);
  pLintel.castShadow = true;
  portalGroup.add(pLintel);
  const pRing = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.16, 14, 48), accentMat);
  pRing.position.set(0, 4.4, 0);
  portalGroup.add(pRing);
  animatedRings.push({ mesh: pRing, axis: 'z', speed: 0.42 });

  const plaqueTex = makePlaqueTexture(portalInscription || `${worldCode} · ${worldName}`, 'LAYER 1 ENTRANCE PORTAL · CLICK TO RETURN TO ATLANTIS', `#${new THREE.Color(pal.gold).getHexString()}`);
  const plaque = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 2.2), new THREE.MeshBasicMaterial({ map: plaqueTex, side: THREE.DoubleSide }));
  plaque.position.set(0, 10.1, 0);
  portalGroup.add(plaque);
  const portalHit = new THREE.Mesh(new THREE.BoxGeometry(10.5, 11.5, 3.0), new THREE.MeshBasicMaterial({ visible: false }));
  portalHit.position.set(0, 5.8, 0);
  portalHit.userData = { kind: 'portal', label: `${worldCode} Entrance Portal` };
  portalGroup.add(portalHit);
  clickables.push(portalHit);
  scene.add(portalGroup);

  // LAYER 2 CENTERPIECE: ARTICULATED LIVING SIGNATURE INSTRUMENT (Surfer 5-Phase Responsive!)
  const centerGroup = new THREE.Group();
  centerGroup.position.set(0, 0, 0);
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 5.0, 1.5, 32), stoneMat);
  plinth.position.y = 0.75;
  plinth.receiveShadow = true;
  centerGroup.add(plinth);
  const plinthRim = new THREE.Mesh(new THREE.TorusGeometry(4.35, 0.14, 12, 48), goldMat);
  plinthRim.rotation.x = Math.PI / 2;
  plinthRim.position.y = 1.52;
  centerGroup.add(plinthRim);

  const instrumentGroup = new THREE.Group();
  instrumentGroup.position.y = 4.9;
  if (typeof customCenterpiece === 'function') {
    customCenterpiece({ THREE, group: instrumentGroup, animatedRings, bronzeMat, goldMat, accentMat, secondaryMat, stoneMat });
  } else {
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(1.55, 1), accentMat);
    instrumentGroup.add(core);
    animatedRings.push({ mesh: core, axis: 'y', speed: 0.6 });
    const g1 = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.14, 14, 56), goldMat);
    instrumentGroup.add(g1);
    animatedRings.push({ mesh: g1, axis: 'x', speed: 0.55 });
    const g2 = new THREE.Mesh(new THREE.TorusGeometry(3.35, 0.11, 14, 56), bronzeMat);
    instrumentGroup.add(g2);
    animatedRings.push({ mesh: g2, axis: 'y', speed: -0.38 });
    const g3 = new THREE.Mesh(new THREE.TorusGeometry(4.0, 0.09, 12, 56), secondaryMat);
    instrumentGroup.add(g3);
    animatedRings.push({ mesh: g3, axis: 'z', speed: 0.31 });
  }
  centerGroup.add(instrumentGroup);
  scene.add(centerGroup);

  // LAYER 2 STATIONS / MONOLITHS / CHAMBERS AROUND THE ROTUNDA
  const stationMeshes = [];
  const count = Math.max(1, stations.length);
  const radius = count >= 16 ? 18.8 : 16.2;
  stations.forEach((st, idx) => {
    // Spread in an arc leaving South portal gap clear
    const startAngle = -Math.PI * 0.88;
    const span = Math.PI * 1.76;
    const angle = count === 1 ? -Math.PI / 2 : startAngle + (idx / Math.max(1, count - 1)) * span;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.lookAt(0, 0, 0);

    const h = st.tall ? 5.8 : (count >= 16 ? 4.4 : 4.8);
    const w = count >= 16 ? 1.55 : 2.35;
    const pedestal = new THREE.Mesh(new THREE.BoxGeometry(w + 0.55, 0.7, 1.45), stoneMat);
    pedestal.position.y = 0.35;
    pedestal.receiveShadow = true;
    g.add(pedestal);

    const steleMat = st.status === 'HOLD'
      ? new THREE.MeshStandardMaterial({ color: 0x4c2d34, roughness: 0.45, metalness: 0.6 })
      : (idx % 2 === 0 ? bronzeMat : stoneMat);
    const stele = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.9), steleMat);
    stele.position.y = 0.7 + h / 2;
    stele.castShadow = true;
    g.add(stele);

    const crownOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), st.status === 'HOLD' ? secondaryMat : accentMat);
    crownOrb.position.y = 0.7 + h + 0.55;
    g.add(crownOrb);
    animatedRings.push({ mesh: crownOrb, axis: 'y', speed: 0.9 + (idx % 3) * 0.25 });

    const stTex = makePlaqueTexture(st.shortLabel || st.title || st.id, st.subtitle || st.status || 'LIVE', st.accentHex || (st.status === 'HOLD' ? '#ffbe5c' : '#54ecff'));
    const stPlaque = new THREE.Mesh(new THREE.PlaneGeometry(Math.max(1.5, w * 1.15), 0.78), new THREE.MeshBasicMaterial({ map: stTex, side: THREE.DoubleSide }));
    stPlaque.position.set(0, 0.7 + h * 0.62, 0.52);
    g.add(stPlaque);

    const hit = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, h + 1.4, 1.8), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.y = (h + 1.4) / 2;
    hit.userData = { kind: 'station', station: st, index: idx };
    g.add(hit);
    clickables.push(hit);

    scene.add(g);
    stationMeshes.push({ group: g, baseY: 0, station: st, orb: crownOrb });
  });

  // LAYER 3 EMBODIED SOLNIK INSIDE (File 188 Glow Law + Product #501 Recognizable Presence)
  const solnikColor = new THREE.Color(solnikGlowHex);
  const solnikMat = new THREE.MeshStandardMaterial({ color: solnikColor, emissive: solnikColor, emissiveIntensity: 0.85, roughness: 0.2, metalness: 0.55 });
  const solnikGroup = new THREE.Group();
  solnikGroup.position.set(5.4, 0, 9.8);
  const solBase = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.35, 0.28, 24), goldMat);
  solBase.position.y = 0.14;
  solnikGroup.add(solBase);
  const solAura = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.07, 10, 36), solnikMat);
  solAura.rotation.x = Math.PI / 2;
  solAura.position.y = 0.34;
  solnikGroup.add(solAura);
  const solBody = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.58, 1.65, 16), bronzeMat);
  solBody.position.y = 1.25;
  solBody.castShadow = true;
  solnikGroup.add(solBody);
  const solHead = new THREE.Mesh(new THREE.SphereGeometry(0.36, 18, 18), solnikMat);
  solHead.position.y = 2.42;
  solnikGroup.add(solHead);
  const solStaff = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.5, 10), goldMat);
  solStaff.position.set(0.68, 1.5, 0);
  solnikGroup.add(solStaff);
  const solStaffTip = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), solnikMat);
  solStaffTip.position.set(0.68, 2.82, 0);
  solnikGroup.add(solStaffTip);
  animatedRings.push({ mesh: solStaffTip, axis: 'y', speed: 1.4 });

  const solPlaque = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.86), new THREE.MeshBasicMaterial({ map: makePlaqueTexture('SOLNIK MCR-0150', `${solnikAccessory} · CLICK TO ASK`, solnikGlowHex), side: THREE.DoubleSide }));
  solPlaque.position.set(0, 3.45, 0);
  solnikGroup.add(solPlaque);
  const solHit = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3.8, 2.2), new THREE.MeshBasicMaterial({ visible: false }));
  solHit.position.y = 1.9;
  solHit.userData = { kind: 'solnik' };
  solnikGroup.add(solHit);
  clickables.push(solHit);
  scene.add(solnikGroup);

  // Embodied Mayor + 8 Animated Citizens walking smooth circular promenades
  const mayorGroup = new THREE.Group();
  mayorGroup.position.set(-5.4, 0, 9.8);
  const mBody = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.54, 1.6, 14), stoneMat);
  mBody.position.y = 0.85;
  mayorGroup.add(mBody);
  const mHead = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 14), goldMat);
  mHead.position.y = 1.95;
  mayorGroup.add(mHead);
  const mPlaque = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.78), new THREE.MeshBasicMaterial({ map: makePlaqueTexture(mayorName, `${worldCode} Civic Steward`, '#f0c975'), side: THREE.DoubleSide }));
  mPlaque.position.set(0, 2.95, 0);
  mayorGroup.add(mPlaque);
  scene.add(mayorGroup);

  for (let i = 0; i < 8; i++) {
    const cg = new THREE.Group();
    const cb = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 1.25, 10), i % 2 === 0 ? bronzeMat : stoneMat);
    cb.position.y = 0.65;
    cg.add(cb);
    const ch = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), i % 2 === 0 ? secondaryMat : accentMat);
    ch.position.y = 1.48;
    cg.add(ch);
    const rWalk = 10.4 + (i % 3) * 1.8;
    const speed = (i % 2 === 0 ? 1 : -1) * (0.14 + (i % 4) * 0.03);
    const phase = (i / 8) * Math.PI * 2;
    scene.add(cg);
    walkers.push({ mesh: cg, radius: rWalk, speed, phase });
  }

  // Starfield / Celestial Canopy
  const starGeo = new THREE.BufferGeometry();
  const starPos = new Float32Array(450 * 3);
  for (let i = 0; i < 450; i++) {
    const th = (i * 2.39996) % (Math.PI * 2);
    const rad = 52 + (i % 40) * 1.4;
    starPos[i * 3] = Math.cos(th) * rad;
    starPos[i * 3 + 1] = 16 + (i % 32) * 1.6;
    starPos[i * 3 + 2] = Math.sin(th) * rad;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: pal.gold, size: 0.42, transparent: true, opacity: 0.78 })));

  // Raycaster for 3D clicking
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downPos = { x: 0, y: 0 };
  canvas.addEventListener('pointerdown', (e) => { downPos = { x: e.clientX, y: e.clientY }; });
  canvas.addEventListener('pointerup', (e) => {
    if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 8) return;
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(clickables, false);
    if (!hits.length) return;
    const d = hits[0].object.userData;
    if (d.kind === 'station') onSelectStation(d.station, d.index);
    else if (d.kind === 'solnik') onSelectSolnik();
    else if (d.kind === 'portal') onSelectPortal();
  });

  // WASD / Arrow locomotion
  const keys = new Set();
  window.addEventListener('keydown', (e) => {
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
    keys.add(e.key.toLowerCase());
  });
  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));

  // Surfer 5-Phase Choreography state
  let surferPhase = 'PRESENT';
  let separateLift = 0;

  function setSurferPhase(phase) {
    surferPhase = String(phase || 'PRESENT').toUpperCase();
    if (surferPhase === 'PRESENT' || surferPhase === 'REASSEMBLE') {
      camera.position.set(17.5, 16.5, 22.8);
      controls.target.set(0, 4.4, 0);
    } else if (surferPhase === 'SEPARATE') {
      camera.position.set(-16.5, 16.0, 21.5);
      controls.target.set(0, 5.8, 0);
    } else if (surferPhase === 'EXPLAIN') {
      camera.position.set(10.5, 6.2, 16.5);
      controls.target.set(5.4, 2.0, 9.8);
    } else if (surferPhase === 'OPERATE') {
      camera.position.set(-14, 11.5, 21);
      controls.target.set(0, 4.5, -2);
    }
  }

  function setTimeOfDay(tod) {
    const t = String(tod || 'SUNSET').toUpperCase();
    if (t === 'DAYLIGHT') {
      skyDomeMat.map = makeSunsetSkyTexture('#1e4f8c', '#4f8dc2', '#c8e4f5');
      skyDomeMat.needsUpdate = true;
      scene.fog.color.setHex(0x2d5a82);
      sun.color.setHex(0xfff8e6);
      sun.intensity = 2.8;
      hemi.intensity = 1.65;
    } else if (t === 'SUNRISE') {
      skyDomeMat.map = makeSunsetSkyTexture('#1a1b3d', '#6e3b5c', '#f5a86b');
      skyDomeMat.needsUpdate = true;
      scene.fog.color.setHex(0x2c2038);
      sun.color.setHex(0xffc285);
      sun.intensity = 2.4;
      hemi.intensity = 1.3;
    } else if (t === 'NIGHT') {
      skyDomeMat.map = makeSunsetSkyTexture('#03060f', '#0a1428', '#172947');
      skyDomeMat.needsUpdate = true;
      scene.fog.color.setHex(0x050a14);
      sun.color.setHex(0x7eb6f2);
      sun.intensity = 1.1;
      hemi.intensity = 0.85;
    } else {
      skyDomeMat.map = makeSunsetSkyTexture('#0c1c36', '#2e2948', '#cf7d46');
      skyDomeMat.needsUpdate = true;
      scene.fog.color.setHex(pal.fog);
      sun.color.setHex(0xffdca3);
      sun.intensity = 2.65;
      hemi.intensity = 1.45;
    }
  }

  function setCameraPreset(preset) {
    if (preset === 'PORTAL') { camera.position.set(11.5, 9.5, 39.5); controls.target.set(0, 5.2, 22.0); }
    else if (preset === 'CENTERPIECE') { camera.position.set(9.5, 8.5, 14.5); controls.target.set(0, 4.9, 0); }
    else if (preset === 'SOLNIK') { camera.position.set(9.2, 4.5, 15.8); controls.target.set(5.4, 2.1, 9.8); }
    else { camera.position.set(17.5, 16.5, 22.8); controls.target.set(0, 4.4, 0); }
  }

  function handleResize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = Math.max(1, canvas.clientHeight || window.innerHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  window.addEventListener('resize', handleResize);

  const clock = new THREE.Clock();
  let rafId = 0;
  function animate() {
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;

    const targetLift = surferPhase === 'SEPARATE' ? 1.8 : (surferPhase === 'OPERATE' ? 0.8 : 0);
    separateLift += (targetLift - separateLift) * Math.min(1, dt * 4.5);
    instrumentGroup.position.y = 4.9 + separateLift + Math.sin(t * 1.4) * 0.16;

    for (const r of animatedRings) {
      r.mesh.rotation[r.axis] += r.speed * dt;
    }
    for (const sm of stationMeshes) {
      sm.group.position.y = sm.baseY + separateLift * 0.45;
    }
    for (const w of walkers) {
      const a = w.phase + t * w.speed;
      w.mesh.position.set(Math.cos(a) * w.radius, 0, Math.sin(a) * w.radius);
      w.mesh.rotation.y = -a;
    }

    // Billboard plaques gently toward camera
    solPlaque.lookAt(camera.position);
    mPlaque.lookAt(camera.position);

    // WASD movement
    if (keys.size) {
      const fwd = new THREE.Vector3();
      camera.getWorldDirection(fwd);
      fwd.y = 0;
      if (fwd.lengthSq() > 0.001) fwd.normalize();
      const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
      const mv = new THREE.Vector3();
      if (keys.has('w') || keys.has('arrowup')) mv.add(fwd);
      if (keys.has('s') || keys.has('arrowdown')) mv.sub(fwd);
      if (keys.has('d') || keys.has('arrowright')) mv.add(right);
      if (keys.has('a') || keys.has('arrowleft')) mv.sub(right);
      if (mv.lengthSq() > 0) {
        mv.normalize().multiplyScalar(dt * 12);
        camera.position.add(mv);
        controls.target.add(mv);
      }
    }

    controls.update();
    renderer.render(scene, camera);
  }
  animate();

  return {
    worldCode,
    worldName,
    instrumentName,
    stationsCount: stations.length,
    setSurferPhase,
    setTimeOfDay,
    setCameraPreset,
    getStats: () => ({
      worldCode,
      stationsCount: stations.length,
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      surferPhase,
    }),
    dispose: () => { cancelAnimationFrame(rafId); renderer.dispose(); },
  };
}

export async function askWorldSolnik({ worldCode, worldName, worldContextSummary, query, byokKey = '' }) {
  const q = String(query || '').trim() || `Explain ${worldCode} (${worldName}) and what works live here.`;
  const t0 = performance.now();
  // Always compute instant deterministic offline baseline first (Build 2 House Law!)
  const offlineRes = askSolnikOffline(q, {});
  const offlineMs = (performance.now() - t0).toFixed(2);
  let replyText = `[${HONEST_OFFLINE_LABEL} · ${offlineMs}ms · $0.00]\n${worldCode} (${worldName}): ${worldContextSummary}\n\nSolnik Deterministic Answer: ${offlineRes.explanation}`;
  let mode = 'OFFLINE_DETERMINISTIC';

  // Free-first live VPS wake ONLY when online & not suppressed
  if (typeof navigator === 'undefined' || navigator.onLine !== false) {
    try {
      const ctrl = new AbortController();
      const tm = setTimeout(() => ctrl.abort(), 3500);
      const r = await fetch('https://api.provadiacoin.com/api/solnik', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          citizenId: 'citizen_world_visitor',
          query: `[World ${worldCode} · ${worldName}] ${q}`,
          worldCode,
          freeOnly: true,
          hasUserByokKey: Boolean(byokKey),
        }),
        signal: ctrl.signal,
      });
      clearTimeout(tm);
      if (r.ok) {
        const j = await r.json().catch(() => null);
        if (j && j.response) {
          replyText = `[FREE-FIRST VPS SOLNIK · $0.00]\n${j.response}\n\n[Offline Grounding: ${HONEST_OFFLINE_LABEL}]`;
          mode = 'VPS_FREE_ROTATION';
        }
      }
    } catch { /* seamless deterministic offline answer stays */ }
  }
  return { ok: true, mode, honestFace: HONEST_OFFLINE_LABEL, reply: replyText, spendUsd: 0 };
}
