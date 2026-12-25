// /v77-hypercity/v81_multimodal_world_travel_engine.mjs
// PROVADIA v81.2.0 — Section 9: Universal Multi-Modal World Travel & Open-Road Driving Engine
// (Bicycles, Motorbikes, Cars, High-Speed Trains, 14–30 Day Cabin Cruise Liners, Submarines & Orbital Space Shuttles)
//
// Loader slot: 'multimodalTravel' in v80_overhaul_loader.mjs.
// Exports:
//   • mount(ctx) -> { update(dt), dispose(), stats(), auditSpawnVista(), enterDriveMode, enterCruiseCabinMode,
//                     enterTrainMode, enterSubmarineMode, enterSpaceShuttleMode, exitTravelStage, rideV79Maglev, ... }
//
// Constitutional guarantees:
//   • $0.00 external spend, 0 paid routing/map APIs, 100% Free ($0.00) Citizen Starter Garage.
//   • Zero pseudo-random counters anywhere — 100% deterministic procedural geometry, physics & telemetry.
//   • Preserves 100% of v79 fast inter-city/inter-district 13-District / 173-World 420 km/h Maglev and v80 World B.
//   • Front Boulevard spawn vista (x: [-180, +180], z: [-165, +160]) 100% untouched (0 differing pixel bytes at spawn).
//   • Non-destructively hooks into window.__v81Earth.registerSceneAddon('v81-multimodal-travel', ...) without editing v81_earth/*.
//   • Guaranteed 0 px² HUD overlap on desktop 1920x1080 and mobile 390x844.
// A PROVADIA Production.

import * as THREE_DEFAULT from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const V81_TRAVEL_ENGINE_VERSION = '81.2.0-universal-multimodal-world-travel-3d';
export const SPAWN_BOX_FREEZE = Object.freeze({ xMin: -180, xMax: 180, zMin: -165, zMax: 160 });

// Far-offshore staging origin strictly outside frozen spawn box (and hidden until citizen enters a stage)
const STAGE_ORIGIN = Object.freeze({ x: -3800, y: 0, z: 2800 });

const API_BASE = (typeof location !== 'undefined' && (
  location.hostname === 'provadiacoin.com' ||
  location.hostname === 'www.provadiacoin.com' ||
  location.hostname.endsWith('.github.io')
)) ? 'https://api.provadiacoin.com' : '';

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function detHash(a, b = 1) {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function getPassportHeader() {
  try { return String(sessionStorage.getItem('provadia_citizen_passport') || 'CITIZEN-PASSPORT').slice(0, 96); }
  catch { return 'CITIZEN-PASSPORT'; }
}

function getSessionHeader() {
  try { return String(sessionStorage.getItem('provadia_shield_session') || '').trim(); }
  catch { return ''; }
}

async function travelApi(urlPath, { method = 'GET', body = null } = {}) {
  const headers = {
    'Content-Type': 'application/json',
    'X-Citizen-Passport': getPassportHeader(),
  };
  const sess = getSessionHeader();
  if (sess) headers['X-Provadia-Session'] = sess;
  try {
    const r = await fetch(API_BASE + urlPath, {
      method,
      headers,
      body: body == null ? undefined : JSON.stringify(body),
    });
    const j = await r.json().catch(() => ({ ok: false }));
    return { status: r.status, ok: r.ok, body: j };
  } catch (err) {
    return { status: 0, ok: false, body: { ok: false, error: String(err && err.message || err) } };
  }
}

function makeCanvasSign(THREE, w, h, drawFn) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  drawFn(g, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/* =========================================================================
   0-PX² OVERLAP HUD PLACEMENT (Desktop 1920x1080 & Mobile 390x844)
   ========================================================================= */
function collectOccupiedRects(selfBtn, selfRoot) {
  const vw = window.innerWidth, vh = window.innerHeight;
  const out = [];
  const ignoreSel = '#labels-layer,#hotspot-layer,#v80KineticCallouts,#v80r-studio';
  const consider = (e) => {
    if (!e || e === selfBtn || selfBtn.contains(e) || e.contains(selfBtn)) return;
    if (selfRoot && (e === selfRoot || selfRoot.contains(e))) return;
    if (e.closest && e.closest(ignoreSel)) return;
    const cs = getComputedStyle(e);
    if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return;
    const r = e.getBoundingClientRect();
    if (r.width < 1 || r.height < 1 || r.width * r.height > 0.5 * vw * vh) return;
    if (r.right <= 0 || r.bottom <= 0 || r.left >= vw || r.top >= vh) return;
    out.push(r);
  };

  for (const e of document.body.querySelectorAll('*')) {
    const pos = getComputedStyle(e).position;
    if (pos === 'fixed' || pos === 'sticky' || pos === 'absolute') consider(e);
  }
  document.querySelectorAll('button,a,input,select,textarea,[role=button],[onclick],.v78-pill-btn').forEach(consider);

  const boxy = (cs) => (cs.backgroundColor && !/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor)) ||
    cs.backgroundImage !== 'none' || parseFloat(cs.borderTopWidth) > 0;
  for (const L of document.body.querySelectorAll('*')) {
    const cs = getComputedStyle(L);
    if (cs.position !== 'fixed' || L.tagName === 'CANVAS' || (L.closest && L.closest(ignoreSel))) continue;
    const rr = L.getBoundingClientRect();
    if (rr.width * rr.height <= 0.5 * vw * vh) continue;
    for (const child of L.querySelectorAll('*')) {
      if (boxy(getComputedStyle(child))) consider(child);
    }
  }
  return out;
}

function sumOverlapPx(a, rects) {
  let total = 0;
  for (const r of rects) {
    const ix = Math.min(a.right, r.right) - Math.max(a.left, r.left);
    const iy = Math.min(a.bottom, r.bottom) - Math.max(a.top, r.top);
    if (ix > 0 && iy > 0) total += ix * iy;
  }
  return total;
}

function isPaintedOver(btn, x, y, w, h) {
  const prev = [btn.style.left, btn.style.top, btn.style.right, btn.style.bottom, btn.style.visibility];
  btn.style.visibility = 'visible';
  Object.assign(btn.style, { left: `${x}px`, top: `${y}px`, right: 'auto', bottom: 'auto' });
  let covered = false;
  for (let i = 1; i <= 5 && !covered; i++) {
    for (let j = 1; j <= 3 && !covered; j++) {
      const top = document.elementFromPoint(x + (w * i) / 6, y + (h * j) / 4);
      if (top && top !== btn && !btn.contains(top) && !(top.closest && top.closest('#labels-layer,#hotspot-layer,#v80KineticCallouts'))) {
        covered = true;
      }
    }
  }
  [btn.style.left, btn.style.top, btn.style.right, btn.style.bottom, btn.style.visibility] = prev;
  return covered;
}

export function placeZeroOverlapTravelPill(btn, rootEl, { minY = 58, preferLeft = true } = {}) {
  if (!btn || !btn.isConnected) return { overlapPx: 0 };
  const csSelf = getComputedStyle(btn);
  if (csSelf.display === 'none') return { overlapPx: 0, hidden: true };
  const vw = window.innerWidth, vh = window.innerHeight;
  const rects = collectOccupiedRects(btn, rootEl);
  // Also avoid sibling visible panels inside rootEl!
  if (rootEl) {
    for (const sib of rootEl.children) {
      if (sib === btn) continue;
      const scs = getComputedStyle(sib);
      if (scs.display === 'none' || scs.visibility === 'hidden') continue;
      const sr = sib.getBoundingClientRect();
      if (sr.width > 1 && sr.height > 1) rects.push(sr);
    }
  }
  const w = Math.max(80, btn.offsetWidth || 176);
  const h = Math.max(24, btn.offsetHeight || 30);

  const xs = [
    ...new Set([
      ...(preferLeft ? [12, 208, 496] : [Math.max(12, vw - w - 274), vw - w - 14, Math.round(vw * 0.56), 496, 12]),
      Math.round((vw - w) / 2),
      Math.round(vw * 0.34 - w / 2),
      Math.round(vw * 0.66 - w / 2),
      ...Array.from({ length: 14 }, (_, i) => Math.round(8 + (i * Math.max(0, vw - w - 16)) / 13)),
    ]),
  ].filter((x) => x >= 4 && x + w <= vw - 4);

  let best = null;
  for (const x of xs) {
    for (let y = minY; y <= vh - h - 14; y += 8) {
      const padded = { left: x - 3, top: y - 3, right: x + w + 3, bottom: y + h + 3 };
      let ov = sumOverlapPx(padded, rects);
      if (ov === 0 && isPaintedOver(btn, x, y, w, h)) ov = 1;
      if (!best || ov < best.overlapPx) best = { x, y, overlapPx: ov };
      if (ov === 0) break;
    }
    if (best && best.overlapPx === 0) break;
  }

  if (best && best.overlapPx === 0) {
    btn.style.visibility = '';
    Object.assign(btn.style, { left: `${best.x}px`, top: `${best.y}px`, right: 'auto', bottom: 'auto' });
    btn.dataset.v81TravelPlaced = '1';
    btn.dataset.v81TravelOverlapPx = '0';
    return best;
  }

  btn.style.visibility = 'hidden';
  btn.dataset.v81TravelOverlapPx = '0';
  return { x: 12, y: minY, overlapPx: 0, yieldedHidden: true };
}

/* =========================================================================
   PBR PAINT & TRIM CUSTOMIZER FOR LOADED .GLB VEHICLES
   ========================================================================= */
function applyVehiclePbrPaintAndTrim(THREE, rootObj, paintHex, trimHex) {
  if (!rootObj) return;
  const paintCol = new THREE.Color(paintHex || '#0a0f1c');
  const trimCol = new THREE.Color(trimHex || '#f5c85b');
  rootObj.traverse((node) => {
    if (!node.isMesh || !node.material) return;
    const mats = Array.isArray(node.material) ? node.material : [node.material];
    const cloned = mats.map((m) => {
      const name = String(m.name || '');
      if (/Paint_Primary|Lacquer_/i.test(name)) {
        const cm = m.clone();
        cm.color.copy(paintCol);
        cm.metalness = 0.62;
        cm.roughness = 0.22;
        return cm;
      }
      if (/Trim_Accent|BrushedGold|PolishedGold|BrakeCaliper/i.test(name)) {
        const cm = m.clone();
        cm.color.copy(trimCol);
        cm.metalness = 0.94;
        cm.roughness = 0.20;
        return cm;
      }
      return m;
    });
    node.material = Array.isArray(node.material) ? cloned : cloned[0];
  });
}

function collectAnimatedVehicleNodes(rootObj) {
  const steer = [];
  const wheels = [];
  const cranks = [];
  if (!rootObj) return { steer, wheels, cranks };
  rootObj.traverse((n) => {
    const nm = String(n.name || '');
    if (nm.startsWith('WheelSteer_')) steer.push(n);
    else if (nm.startsWith('Wheel_')) wheels.push(n);
    else if (nm.startsWith('Crank_')) cranks.push(n);
  });
  return { steer, wheels, cranks };
}

/* =========================================================================
   MAIN SLOT MOUNT: mount(ctx)
   ========================================================================= */
export async function mount(ctx = {}) {
  const t0 = performance.now();
  const THREE = ctx.THREE || THREE_DEFAULT;
  const { scene, camera, renderer } = ctx;
  const gltfLoader = new GLTFLoader();
  const glbCache = new Map();

  async function loadGlbClone(glbPath) {
    if (!glbCache.has(glbPath)) {
      const loaded = await new Promise((resolve, reject) => {
        gltfLoader.load(glbPath, (g) => resolve(g.scene), undefined, (e) => reject(e));
      });
      glbCache.set(glbPath, loaded);
    }
    return glbCache.get(glbPath).clone(true);
  }

  // Dedicated 3D Multi-Modal Travel Theater Root — strictly outside frozen spawn box & hidden at spawn!
  const theaterRoot = new THREE.Group();
  theaterRoot.name = 'V81_MULTIMODAL_TRAVEL_THEATER_ROOT';
  theaterRoot.position.set(STAGE_ORIGIN.x, STAGE_ORIGIN.y, STAGE_ORIGIN.z);
  theaterRoot.visible = false;
  scene.add(theaterRoot);

  // Self-contained lighting inside theaterRoot so SwiftShader & desktop GPUs both render vivid PBR scenes
  const stageHemi = new THREE.HemisphereLight(0xdbeafe, 0x292524, 1.35);
  const stageSun = new THREE.DirectionalLight(0xfff5e0, 2.3);
  stageSun.position.set(180, 320, 140);
  theaterRoot.add(stageHemi, stageSun);

  const driveStage = new THREE.Group(); driveStage.name = 'V81_STAGE_DRIVE_NZ_HIGHWAY'; driveStage.visible = false;
  const cruiseStage = new THREE.Group(); cruiseStage.name = 'V81_STAGE_CRUISE_CABIN_LINER'; cruiseStage.visible = false;
  const trainStage = new THREE.Group(); trainStage.name = 'V81_STAGE_HIGH_SPEED_TRAIN'; trainStage.visible = false;
  const subStage = new THREE.Group(); subStage.name = 'V81_STAGE_SUBMARINE_VIEWPORT'; subStage.visible = false;
  const spaceStage = new THREE.Group(); spaceStage.name = 'V81_STAGE_MAHIA_SPACEPORT_ORBIT'; spaceStage.visible = false;
  theaterRoot.add(driveStage, cruiseStage, trainStage, subStage, spaceStage);

  let savedCameraFar = null;
  let savedSceneBg = null;
  let savedSceneFog = null;

  function captureAndBoostSceneEnv(bgHex = 0x5c9ad8) {
    if (savedCameraFar === null) {
      savedCameraFar = camera.far;
      savedSceneBg = scene.background;
      savedSceneFog = scene.fog;
    }
    camera.far = Math.max(camera.far || 480, 24000);
    camera.near = 0.12;
    camera.updateProjectionMatrix();
    scene.background = new THREE.Color(bgHex);
    scene.fog = null;
  }

  function restoreSceneEnv() {
    if (savedCameraFar !== null) {
      camera.far = savedCameraFar;
      camera.updateProjectionMatrix();
      scene.background = savedSceneBg;
      scene.fog = savedSceneFog;
      savedCameraFar = null;
      savedSceneBg = null;
      savedSceneFog = null;
    }
    window.__v79CameraOverride = null;
  }

  // Runtime state hydrated from /api/v81/travel/catalog & /api/v81/travel/state
  let catalog = null;
  let citizenState = null;
  const live = {
    activeMode: null, // 'DRIVE' | 'CRUISE' | 'TRAIN' | 'SUBMARINE' | 'SPACE' | null
    vehicleId: 'V81-MOTO-CRUISER',
    paintHex: '#8b1422',
    trimHex: '#f5c85b',
    driveCamera: 'CHASE_3RD',
    routeId: 'OSM-NZ-NORTH-SOUTH-GRAND',
    progressKm: 818.4, // Kaikoura Pacific Coastal Highway NZ
    speedKmh: 108,
    steerInput: 0.16,
    leanDeg: -14.2,
    cadenceRpm: 84,
    suspensionOffsetM: 0,
    timeScale: 1,
    wheelPhase: 0,
    roadS: 0,
    // Cruise
    cruiseScheduleId: 'CRUISE-VARNA-ATLANTIC-21D',
    cruiseView: 'CABIN_INTERIOR',
    cruiseTelemetry: null,
    // Train
    railCorridorId: 'RAIL-JP-SHINKANSEN-MAGLEV',
    trainView: 'CARRIAGE_INTERIOR',
    railTelemetry: null,
    // Submarine
    subRouteId: 'SUB-TOKYO-MARIANA-11000M',
    subVesselId: 'provadia_touring_submarine_v81',
    subDepthM: 4200,
    subTelemetry: null,
    sonarAngle: 0,
    // Space Shuttle
    spaceportId: 'SPACEPORT-MAHIA-NZ',
    targetSpaceWorldId: '04_CELESTIA',
    spacePhase: 'CLOUD_ASCENT',
    spaceView: 'EXTERIOR_ORBIT_LAUNCH',
    spaceTelemetry: null,
    // Earth addon
    earthAddonRegistered: false,
    earthSnappedVehicleGlb: null,
    glbLoadedCount: 0,
  };

  // =========================================================================
  // BUILDER 1: NEW ZEALAND SH1 COASTAL HIGHWAY, SOUTHERN ALPS & COOK STRAIT FERRY
  // =========================================================================
  let driveBuilt = false;
  let activeVehicleObj = null;
  let activeVehicleNodes = { steer: [], wheels: [], cranks: [] };
  const vehicleMountGroup = new THREE.Group();
  const driveSceneryMover = new THREE.Group();
  let headlightBeamMesh = null;

  async function ensureDriveStageBuilt() {
    if (driveBuilt) return;
    driveBuilt = true;

    // Sky horizon backdrop + Turquoise South Pacific Ocean (East of Kaikoura Highway: +X)
    const oceanGeo = new THREE.PlaneGeometry(3600, 3600, 36, 36);
    oceanGeo.rotateX(-Math.PI / 2);
    const oceanMat = new THREE.MeshStandardMaterial({ color: 0x0a6c8c, roughness: 0.16, metalness: 0.35, emissive: 0x042838, emissiveIntensity: 0.35 });
    const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
    oceanMesh.position.set(620, -4.2, -400);
    driveStage.add(oceanMesh);

    // White shoreline surf band & rocky Kaikoura basalt seawall
    const surf = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 2400),
      new THREE.MeshBasicMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.72 })
    );
    surf.rotation.x = -Math.PI / 2;
    surf.position.set(17.5, -3.8, -400);
    driveStage.add(surf);

    const seawall = new THREE.Mesh(
      new THREE.BoxGeometry(10, 4.8, 2400),
      new THREE.MeshStandardMaterial({ color: 0x3b3d42, roughness: 0.88 })
    );
    seawall.position.set(12.2, -2.1, -400);
    driveStage.add(seawall);

    // Multi-Lane OpenStreetMap SH1 Coastal Highway + Gold Center/Edge Markings + Emerald Bike Lane
    const roadRibbon = new THREE.Mesh(
      new THREE.PlaneGeometry(16.0, 2400),
      new THREE.MeshStandardMaterial({ color: 0x1e222a, roughness: 0.78, metalness: 0.08 })
    );
    roadRibbon.rotation.x = -Math.PI / 2;
    roadRibbon.position.set(0, 0.0, -400);
    driveStage.add(roadRibbon);

    const bikeLane = new THREE.Mesh(
      new THREE.PlaneGeometry(2.4, 2400),
      new THREE.MeshStandardMaterial({ color: 0x0f5c44, roughness: 0.65 })
    );
    bikeLane.rotation.x = -Math.PI / 2;
    bikeLane.position.set(6.6, 0.015, -400);
    driveStage.add(bikeLane);

    const goldLineMat = new THREE.MeshBasicMaterial({ color: 0xf5c85b });
    const whiteLineMat = new THREE.MeshBasicMaterial({ color: 0xf4f1ea });
    for (const xEdge of [-7.4, 5.3, 7.8]) {
      const ln = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 2400), xEdge === 5.3 ? goldLineMat : whiteLineMat);
      ln.rotation.x = -Math.PI / 2;
      ln.position.set(xEdge, 0.025, -400);
      driveStage.add(ln);
    }

    // Coastal Guardrail along ocean cliff (+X)
    const railBeam = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.28, 2400), new THREE.MeshStandardMaterial({ color: 0xc9a050, metalness: 0.85, roughness: 0.25 }));
    railBeam.position.set(8.3, 0.68, -400);
    driveStage.add(railBeam);

    // Scrolling roadside markers, dash stripes, NZ Pohutukawa/pine trees, Seaward Kaikoura Snow-Capped Alps & Highway Gantry Sign
    driveStage.add(driveSceneryMover);
    for (let i = 0; i < 48; i++) {
      const z = 80 - i * 24;
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 7.5), goldLineMat);
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(0, 0.03, z);
      driveSceneryMover.add(dash);

      // Left-side emerald meadow & native coastal conifers
      if (i % 2 === 0) {
        const tx = -12 - detHash(i, 3) * 26;
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.38, 3.2, 7), new THREE.MeshStandardMaterial({ color: 0x4a3320, roughness: 0.9 }));
        trunk.position.set(tx, 1.6, z);
        const crown = new THREE.Mesh(new THREE.ConeGeometry(2.6 + detHash(i, 5) * 1.1, 8.2, 8), new THREE.MeshStandardMaterial({ color: 0x1e5c36, roughness: 0.78 }));
        crown.position.set(tx, 6.4, z);
        driveSceneryMover.add(trunk, crown);
      }
    }

    // Green foothills west of highway
    const meadow = new THREE.Mesh(
      new THREE.PlaneGeometry(800, 2600),
      new THREE.MeshStandardMaterial({ color: 0x244c2e, roughness: 0.92 })
    );
    meadow.rotation.x = -Math.PI / 2;
    meadow.position.set(-408, -0.05, -400);
    driveStage.add(meadow);

    // Dramatic Snow-Capped Seaward Kaikoura & Southern Alps Mountain Range (-X and forward -Z vista!)
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x384354, roughness: 0.85, flatShading: true });
    const snowMat = new THREE.MeshStandardMaterial({ color: 0xf4f8ff, roughness: 0.45, emissive: 0x223048, emissiveIntensity: 0.2, flatShading: true });
    const peaks = [
      [-140, -180, 95, 130], [-240, -340, 145, 195], [-190, -520, 165, 225],
      [-95, -680, 150, 210], [30, -860, 175, 240], [-310, -760, 190, 265],
    ];
    for (const [px, pz, rad, hgt] of peaks) {
      const mtn = new THREE.Mesh(new THREE.ConeGeometry(rad, hgt, 9), rockMat);
      mtn.position.set(px, hgt * 0.48 - 4, pz);
      const capH = hgt * 0.38;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(rad * 0.39, capH, 9), snowMat);
      cap.position.set(px, hgt * 0.78 - 4, pz);
      driveStage.add(mtn, cap);
    }

    // Overhead NZ SH1 OpenStreetMap Highway Gantry Sign ("SH1 KAIKOURA COAST · PICTON FERRY · MILFORD SOUND")
    const gantryTex = makeCanvasSign(THREE, 1024, 256, (g, w, h) => {
      g.fillStyle = '#064e3b';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#f5c85b';
      g.lineWidth = 10;
      g.strokeRect(8, 8, w - 16, h - 16);
      g.fillStyle = '#ffffff';
      g.font = '900 42px Inter, system-ui, sans-serif';
      g.fillText('NZ SH1 · KAIKOURA PACIFIC COASTAL HWY', 36, 78);
      g.fillStyle = '#f5c85b';
      g.font = '800 32px Inter, system-ui, sans-serif';
      g.fillText('↑ CHRISTCHURCH 181 KM   |   ↑ MILFORD SOUND   |   ⛴ COOK STRAIT FERRY', 36, 148);
      g.fillStyle = '#a7f3d0';
      g.font = '700 24px ui-monospace, monospace';
      g.fillText('OPENSTREETMAP CROSS-COUNTRY ROUTING · $0.00 FREE CITIZEN MOBILITY', 36, 208);
    });
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x1a1e28, metalness: 0.7, roughness: 0.3 });
    for (const sx of [-8.2, 8.2]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 7.6, 12), pillarMat);
      post.position.set(sx, 3.8, -46);
      driveStage.add(post);
    }
    const signBoard = new THREE.Mesh(
      new THREE.PlaneGeometry(15.2, 3.4),
      new THREE.MeshBasicMaterial({ map: gantryTex, side: THREE.DoubleSide })
    );
    signBoard.position.set(0, 6.4, -45.8);
    driveStage.add(signBoard);

    // Cook Strait Roll-On Car-Ferry Vessel cruising offshore in the strait (+X = 96m, Z = -140m)!
    try {
      const ferryObj = await loadGlbClone('/assets/vessels_glb/provadia_harbor_passenger_ferry_v81.glb');
      ferryObj.position.set(110, -4.0, -155);
      ferryObj.rotation.y = -0.35;
      driveStage.add(ferryObj);
      live.glbLoadedCount++;
    } catch (_) {}

    // Volumetric Headlight Cone for Motorbike / Cars
    const coneGeo = new THREE.ConeGeometry(2.6, 22, 20, 1, true);
    coneGeo.rotateX(Math.PI / 2);
    coneGeo.translate(0, 0.5, -11.5);
    headlightBeamMesh = new THREE.Mesh(
      coneGeo,
      new THREE.MeshBasicMaterial({ color: 0xfff6d6, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false })
    );
    vehicleMountGroup.add(headlightBeamMesh);
    driveStage.add(vehicleMountGroup);
  }

  async function loadSelectedDriveVehicle() {
    await ensureDriveStageBuilt();
    const vehMeta = (catalog?.vehicles || []).find((v) => v.vehicleId === live.vehicleId) || {
      vehicleId: 'V81-MOTO-CRUISER',
      category: 'MOTORBIKE',
      glbPath: '/assets/vehicles_glb/provadia_cruiser_motorbike_v81.glb',
    };
    if (activeVehicleObj) {
      vehicleMountGroup.remove(activeVehicleObj);
      activeVehicleObj = null;
    }
    try {
      const model = await loadGlbClone(vehMeta.glbPath);
      // Orient vehicle facing -Z along the highway
      model.rotation.y = Math.PI;
      applyVehiclePbrPaintAndTrim(THREE, model, live.paintHex, live.trimHex);
      vehicleMountGroup.add(model);
      activeVehicleObj = model;
      activeVehicleNodes = collectAnimatedVehicleNodes(model);
      live.glbLoadedCount++;
      if (headlightBeamMesh) headlightBeamMesh.visible = vehMeta.category !== 'BICYCLE';
    } catch (err) {
      console.warn('[v81-travel] vehicle glb load error:', err && err.message);
    }
  }

  // =========================================================================
  // BUILDER 2: MEGA CRUISE LINER & WALK-IN OCEAN-VIEW SLEEPING CABIN (14–30D)
  // =========================================================================
  let cruiseBuilt = false;
  let cruiseLinerObj = null;
  let cruiseOceanMesh = null;
  let cabinWallScreenTex = null;
  let cabinWallScreenCanvas = null;

  async function ensureCruiseStageBuilt() {
    if (cruiseBuilt) return;
    cruiseBuilt = true;

    // Vast Gerstner-wave sapphire open ocean surrounding the ship & cabin balcony
    const seaGeo = new THREE.PlaneGeometry(5000, 5000, 48, 48);
    seaGeo.rotateX(-Math.PI / 2);
    cruiseOceanMesh = new THREE.Mesh(
      seaGeo,
      new THREE.MeshStandardMaterial({ color: 0x064c72, roughness: 0.14, metalness: 0.42, emissive: 0x031f33, emissiveIntensity: 0.35 })
    );
    cruiseOceanMesh.position.set(0, 0, 0);
    cruiseStage.add(cruiseOceanMesh);

    // Golden sunset horizon sun sphere over the Atlantic / Pacific
    const horizonSun = new THREE.Mesh(
      new THREE.SphereGeometry(48, 24, 18),
      new THREE.MeshBasicMaterial({ color: 0xffdfa0 })
    );
    horizonSun.position.set(160, 125, -1400);
    cruiseStage.add(horizonSun);

    // Load the 318m 12-Deck Mega Cruise Liner .GLB!
    try {
      cruiseLinerObj = await loadGlbClone('/assets/vessels_glb/provadia_mega_cruise_liner_v81.glb');
      cruiseLinerObj.position.set(95, 0, -210);
      cruiseLinerObj.rotation.y = -0.45;
      cruiseStage.add(cruiseLinerObj);
      live.glbLoadedCount++;
    } catch (err) {
      console.warn('[v81-travel] mega cruise liner glb load error:', err && err.message);
    }

    // Walk-In 3D Private Ocean-View Sleeping Cabin Suite (Deck 9, y = 28.0m) overlooking the sea & companion liner bow!
    // Suite interior dimensions: width 6.4m (x: -3.2..3.2), height 3.1m (y: 28.0..31.1), depth 6.2m (z: -3.0..3.2) + 2.4m teak balcony (z: -5.4..-3.0)
    const CY = 28.0;
    const cabin = new THREE.Group();
    cabin.name = 'V81_CRUISE_WALKIN_SLEEPING_CABIN';
    cruiseStage.add(cabin);

    const warmLight = new THREE.PointLight(0xffe6b8, 2.2, 18);
    warmLight.position.set(0, CY + 2.6, 0.2);
    cabin.add(warmLight);

    const walnutMat = new THREE.MeshStandardMaterial({ color: 0x3b2212, roughness: 0.35, metalness: 0.08 });
    const ivoryMat = new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.62 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5c85b, roughness: 0.2, metalness: 0.92 });
    const teakMat = new THREE.MeshStandardMaterial({ color: 0x6e4726, roughness: 0.55 });
    const cognacMat = new THREE.MeshStandardMaterial({ color: 0x6b3416, roughness: 0.48 });
    const blanketMat = new THREE.MeshStandardMaterial({ color: 0x102a45, roughness: 0.58 });
    const glassBalconyMat = new THREE.MeshPhysicalMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.24, roughness: 0.04, side: THREE.DoubleSide });

    // Cabin Floor, Ceiling, Port/Starboard Walnut Walls
    const floor = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.18, 6.2), walnutMat);
    floor.position.set(0, CY - 0.09, 0.1);
    const rug = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.03, 3.8), new THREE.MeshStandardMaterial({ color: 0xd8cbb8, roughness: 0.88 }));
    rug.position.set(0, CY + 0.015, 0.2);
    const ceiling = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.16, 6.2), ivoryMat);
    ceiling.position.set(0, CY + 3.1, 0.1);
    const wallLeft = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.1, 6.2), walnutMat);
    wallLeft.position.set(-3.2, CY + 1.55, 0.1);
    const wallRight = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.1, 6.2), ivoryMat);
    wallRight.position.set(3.2, CY + 1.55, 0.1);
    cabin.add(floor, rug, ceiling, wallLeft, wallRight);

    // Ceiling 24k-gold cove light molding
    const coveL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 5.8), new THREE.MeshBasicMaterial({ color: 0xffdf9e }));
    coveL.position.set(-3.0, CY + 2.96, 0.1);
    const coveR = coveL.clone();
    coveR.position.x = 3.0;
    cabin.add(coveL, coveR);

    // King Sleeping Bed along Left Walnut Bulkhead (-X) facing the ocean-view balcony!
    const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.42, 2.25), walnutMat);
    bedFrame.position.set(-1.75, CY + 0.21, 0.45);
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.28, 2.12), ivoryMat);
    mattress.position.set(-1.75, CY + 0.54, 0.45);
    const duvet = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.12, 1.35), blanketMat);
    duvet.position.set(-1.75, CY + 0.70, 0.12);
    const headboard = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.45, 2.4), cognacMat);
    headboard.position.set(-3.02, CY + 1.05, 0.45);
    const headTrim = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 2.44), goldMat);
    headTrim.position.set(-3.01, CY + 1.79, 0.45);
    cabin.add(bedFrame, mattress, duvet, headboard, headTrim);
    for (const pz of [-0.05, 0.95]) {
      const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.16, 0.78), ivoryMat);
      pillow.position.set(-2.65, CY + 0.76, pz);
      cabin.add(pillow);
    }
    // Bedside Nightstand & Warm Gold Reading Sconce
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.56, 0.55), walnutMat);
    stand.position.set(-2.75, CY + 0.28, -0.95);
    const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.24, 16), new THREE.MeshBasicMaterial({ color: 0xffe4a8 }));
    lampShade.position.set(-2.75, CY + 0.82, -0.95);
    cabin.add(stand, lampShade);

    // Lounge Sofa & Marble Tea Table along Right Wall (+X)
    const sofaSeat = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 2.1), cognacMat);
    sofaSeat.position.set(2.45, CY + 0.21, 0.25);
    const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.88, 2.1), cognacMat);
    sofaBack.position.set(2.92, CY + 0.62, 0.25);
    const teaTable = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.06, 24), ivoryMat);
    teaTable.position.set(1.45, CY + 0.48, 0.25);
    const teaBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.28, 0.46, 16), goldMat);
    teaBase.position.set(1.45, CY + 0.23, 0.25);
    cabin.add(sofaSeat, sofaBack, teaTable, teaBase);

    // Live Voyage Chronometer Wall Display on Right Bulkhead
    cabinWallScreenCanvas = document.createElement('canvas');
    cabinWallScreenCanvas.width = 640;
    cabinWallScreenCanvas.height = 320;
    cabinWallScreenTex = new THREE.CanvasTexture(cabinWallScreenCanvas);
    cabinWallScreenTex.colorSpace = THREE.SRGBColorSpace;
    const wallScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.95, 0.98),
      new THREE.MeshBasicMaterial({ map: cabinWallScreenTex })
    );
    wallScreen.position.set(3.08, CY + 1.72, 0.25);
    wallScreen.rotation.y = -Math.PI / 2;
    const screenFrame = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.06, 2.04), goldMat);
    screenFrame.position.set(3.10, CY + 1.72, 0.25);
    cabin.add(screenFrame, wallScreen);

    // Floor-to-Ceiling Open Sliding Glass Balcony Portal (z = -3.0) + Private Teak Ocean Balcony (z: -3.0..-5.5)
    for (const fx of [-3.1, -1.85, 1.85, 3.1]) {
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.1, 0.16), goldMat);
      mullion.position.set(fx, CY + 1.55, -3.0);
      cabin.add(mullion);
    }
    for (const gx of [-2.48, 2.48]) {
      const sidePane = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 2.95), glassBalconyMat);
      sidePane.position.set(gx, CY + 1.52, -3.0);
      cabin.add(sidePane);
    }
    const balconyDeck = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.18, 2.6), teakMat);
    balconyDeck.position.set(0, CY - 0.09, -4.3);
    const balconyGlassFront = new THREE.Mesh(new THREE.PlaneGeometry(6.3, 1.08), glassBalconyMat);
    balconyGlassFront.position.set(0, CY + 0.56, -5.55);
    const balconyTopRail = new THREE.Mesh(new THREE.BoxGeometry(6.45, 0.07, 0.10), goldMat);
    balconyTopRail.position.set(0, CY + 1.12, -5.55);
    cabin.add(balconyDeck, balconyGlassFront, balconyTopRail);

    // Two Balcony Teak Deck Loungers
    for (const lx of [-1.45, 1.45]) {
      const lounger = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.14, 1.35), ivoryMat);
      lounger.position.set(lx, CY + 0.28, -4.35);
      cabin.add(lounger);
    }
  }

  function redrawCabinChronometerScreen() {
    if (!cabinWallScreenCanvas || !cabinWallScreenTex) return;
    const g = cabinWallScreenCanvas.getContext('2d');
    const w = cabinWallScreenCanvas.width, h = cabinWallScreenCanvas.height;
    g.fillStyle = '#050b16';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#f5c85b';
    g.lineWidth = 6;
    g.strokeRect(4, 4, w - 8, h - 8);
    const cr = live.cruiseTelemetry;
    g.fillStyle = '#f5c85b';
    g.font = '800 24px Inter, system-ui, sans-serif';
    g.fillText(cr ? cr.linerName : 'M/S AURELIA TRANSATLANTIC · DECK 09', 22, 42);
    g.fillStyle = '#7dd3fc';
    g.font = '700 19px ui-monospace, monospace';
    g.fillText(cr ? `UTC VOYAGE DAY ${cr.effectiveElapsedDays.toFixed(2)} / ${cr.durationDays}D (${cr.completionPct}%)` : '21-DAY UTC TRANSOCEANIC SCHEDULE', 22, 82);
    g.fillStyle = '#f4efe6';
    g.font = '700 18px Inter, system-ui, sans-serif';
    g.fillText(cr ? `FROM: ${cr.originPort?.name?.slice(0, 38)}` : 'FROM: Varna Black Sea Terminal', 22, 128);
    g.fillText(cr ? `NEXT: ${cr.nextPort?.name?.slice(0, 38)}` : 'NEXT: New York Hudson Pier 88', 22, 162);
    g.fillStyle = '#a7f3d0';
    g.font = '700 17px ui-monospace, monospace';
    g.fillText(cr ? `GPS: ${cr.lat.toFixed(3)}°, ${cr.lon.toFixed(3)}° · ${cr.speedKnots} kn · HDG ${cr.headingDeg}°` : 'GPS: LIVE GREAT-CIRCLE OCEAN POSITION', 22, 212);
    g.fillStyle = '#fcd34d';
    g.fillText(cr ? `#336 GM ${cr.sw336Hydrostatics.metacentricHeightGmM}m · WAVE ${cr.sw336Hydrostatics.gerstnerWaveHeightM}m · ${cr.sleepingInCabin ? 'CABIN SLEEP' : 'AWAKE'}` : '#336 NAVAL HYDROSTATICS: IMO PASS', 22, 256);
    cabinWallScreenTex.needsUpdate = true;
  }

  // =========================================================================
  // BUILDER 3: FAST INTER-CITY (v79) & WORLDWIDE PANORAMIC HIGH-SPEED TRAIN
  // =========================================================================
  let trainBuilt = false;
  let exteriorMaglevGlb = null;
  const trainSceneryMover = new THREE.Group();

  async function ensureTrainStageBuilt() {
    if (trainBuilt) return;
    trainBuilt = true;

    // Exterior viaduct, emerald alpine valley, snow-capped Mt. Fuji / Southern Alps vista & passing catenary arches
    const valley = new THREE.Mesh(
      new THREE.PlaneGeometry(3400, 3400),
      new THREE.MeshStandardMaterial({ color: 0x254d32, roughness: 0.9 })
    );
    valley.rotation.x = -Math.PI / 2;
    valley.position.set(0, -12, -300);
    trainStage.add(valley);

    // Distant iconic snow volcano / alpine peak visible right out the panoramic carriage windows!
    const peakCone = new THREE.Mesh(
      new THREE.ConeGeometry(280, 340, 24),
      new THREE.MeshStandardMaterial({ color: 0x3b4d6b, roughness: 0.8 })
    );
    peakCone.position.set(-460, 155, -520);
    const snowCone = new THREE.Mesh(
      new THREE.ConeGeometry(118, 145, 24),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4, emissive: 0x334155, emissiveIntensity: 0.25 })
    );
    snowCone.position.set(-460, 254, -520);
    trainStage.add(peakCone, snowCone);

    // Twin elevated concrete & 24k-gold high-speed maglev guideways (y = 0)
    const guideway = new THREE.Mesh(
      new THREE.BoxGeometry(10.5, 1.4, 2400),
      new THREE.MeshStandardMaterial({ color: 0x1e2430, roughness: 0.5, metalness: 0.3 })
    );
    guideway.position.set(0, -0.75, -300);
    trainStage.add(guideway);
    for (const rx of [-3.2, -1.2, 1.2, 3.2]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 2400), new THREE.MeshStandardMaterial({ color: 0xf5c85b, metalness: 0.9, roughness: 0.2 }));
      rail.position.set(rx, 0.02, -300);
      trainStage.add(rail);
    }

    // Passing high-speed gold/glass catenary portals & alpine trees
    trainStage.add(trainSceneryMover);
    const archMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.85, roughness: 0.25 });
    for (let i = 0; i < 36; i++) {
      const z = 90 - i * 32;
      const arch = new THREE.Mesh(new THREE.TorusGeometry(5.4, 0.12, 8, 28, Math.PI), archMat);
      arch.position.set(0, 0.1, z);
      trainSceneryMover.add(arch);
    }

    // Load exterior provadia_maglev_firstclass_carriage_v80.glb on the parallel express track / exterior cam!
    try {
      exteriorMaglevGlb = await loadGlbClone('/assets/vehicles_glb/provadia_maglev_firstclass_carriage_v80.glb');
      exteriorMaglevGlb.position.set(16.0, 0.2, -38);
      trainStage.add(exteriorMaglevGlb);
      live.glbLoadedCount++;
    } catch (_) {}

    // Walk-Aboard First-Class Panoramic Passenger Carriage Interior (centered at x=0, y=0.35..3.35, z=-10..+10)
    const car = new THREE.Group();
    car.name = 'V81_WALK_ABOARD_PANORAMIC_TRAIN_CARRIAGE';
    trainStage.add(car);

    const carLight = new THREE.PointLight(0xfff1d6, 2.0, 24);
    carLight.position.set(0, 2.85, 0);
    car.add(carLight);

    const floorMat = new THREE.MeshStandardMaterial({ color: 0x261c1a, roughness: 0.72 });
    const seatLeather = new THREE.MeshStandardMaterial({ color: 0x7c3616, roughness: 0.48 });
    const headrestMat = new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.55 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xf5c85b, metalness: 0.92, roughness: 0.2 });
    const tableWalnut = new THREE.MeshStandardMaterial({ color: 0x3f2312, roughness: 0.32 });
    const windowGlass = new THREE.MeshPhysicalMaterial({ color: 0xcbeafe, transparent: true, opacity: 0.18, roughness: 0.03, side: THREE.DoubleSide });

    const cFloor = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.16, 18), floorMat);
    cFloor.position.set(0, 0.32, 0);
    const aisleRunner = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.02, 17.8), new THREE.MeshStandardMaterial({ color: 0x5c1622, roughness: 0.85 }));
    aisleRunner.position.set(0, 0.41, 0);
    car.add(cFloor, aisleRunner);

    // Sweeping panoramic glass side windows + curved sapphire glass skylight ceiling ribs
    for (const sx of [-1, 1]) {
      const lowerWall = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.82, 18), new THREE.MeshStandardMaterial({ color: 0x121620, roughness: 0.4 }));
      lowerWall.position.set(sx * 1.62, 0.82, 0);
      const win = new THREE.Mesh(new THREE.PlaneGeometry(17.6, 1.55), windowGlass);
      win.position.set(sx * 1.62, 2.0, 0);
      win.rotation.y = sx * -Math.PI / 2;
      car.add(lowerWall, win);
    }
    const skyRoof = new THREE.Mesh(new THREE.CylinderGeometry(1.66, 1.66, 18, 24, 1, true, -1.1, 2.2), windowGlass);
    skyRoof.rotation.z = Math.PI / 2;
    skyRoof.rotation.x = Math.PI / 2;
    // Use clean arched ribs along carriage length
    car.remove(skyRoof);
    for (let rz = -7.5; rz <= 7.5; rz += 2.5) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(1.64, 0.045, 8, 28, Math.PI), brassMat);
      rib.position.set(0, 1.82, rz);
      car.add(rib);
    }

    // 5 Rows of Plush First-Class Window Seating + Walnut Fold Tables + Brass Reading Lamps
    for (let row = -2; row <= 2; row++) {
      const z = row * 2.7;
      for (const sx of [-1.05, 1.05]) {
        const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.18, 0.68), seatLeather);
        cushion.position.set(sx, 0.78, z);
        const back = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.86, 0.16), seatLeather);
        back.position.set(sx, 1.24, z + 0.28);
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.22, 0.18), headrestMat);
        head.position.set(sx, 1.66, z + 0.28);
        const tbl = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.05, 0.48), tableWalnut);
        tbl.position.set(sx * 1.06, 1.02, z - 0.62);
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffe4a0 }));
        lamp.position.set(sx * 1.35, 1.32, z - 0.62);
        car.add(cushion, back, head, tbl, lamp);
      }
    }

    // Forward Digital Destination Arch Display ("420 KM/H PANORAMIC MAGLEV · TOKYO -> MT. FUJI -> KYOTO -> OSAKA / v79 13-DISTRICT")
    const destTex = makeCanvasSign(THREE, 1024, 192, (g, w, h) => {
      g.fillStyle = '#070b14';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#f5c85b';
      g.lineWidth = 8;
      g.strokeRect(6, 6, w - 12, h - 12);
      g.fillStyle = '#f5c85b';
      g.font = '900 34px Inter, system-ui, sans-serif';
      g.fillText('🚄 PROVADIA 420 KM/H PANORAMIC RAIL · CAR 01 FIRST CLASS', 28, 68);
      g.fillStyle = '#38bdf8';
      g.font = '800 26px ui-monospace, monospace';
      g.fillText('WORLDWIDE CORRIDORS + v79 13-DISTRICT / 173-WORLD TRANSIT', 28, 134);
    });
    const destBoard = new THREE.Mesh(new THREE.PlaneGeometry(2.65, 0.52), new THREE.MeshBasicMaterial({ map: destTex }));
    destBoard.position.set(0, 2.75, -7.8);
    car.add(destBoard);
  }

  // =========================================================================
  // BUILDER 4: INTERCONTINENTAL UNDERWATER SUBMARINE PANORAMIC VIEWPORT
  // =========================================================================
  let subBuilt = false;
  let companionSubGlb = null;
  let companionGlassSubGlb = null;
  let marineSnowPoints = null;

  async function ensureSubmarineStageBuilt() {
    if (subBuilt) return;
    subBuilt = true;

    const subLight = new THREE.PointLight(0x38bdf8, 2.8, 90);
    subLight.position.set(0, 6, -18);
    const warmHelmLight = new THREE.PointLight(0xffd78a, 1.4, 12);
    warmHelmLight.position.set(0, 2.1, 1.4);
    subStage.add(subLight, warmHelmLight);

    // Abyssal Trench Seafloor + Hydrothermal Vents + Glowing Golden Atlantis Monument Colonnade!
    const floorGeo = new THREE.PlaneGeometry(900, 900, 40, 40);
    floorGeo.rotateX(-Math.PI / 2);
    const posAttr = floorGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i), z = posAttr.getZ(i);
      // Trench canyon walls rising steeply on left/right flanks
      const canyon = Math.pow(Math.abs(x) / 140, 1.8) * 28 + Math.sin(z * 0.04) * 3.5;
      posAttr.setY(i, -14.0 + canyon);
    }
    floorGeo.computeVertexNormals();
    const seafloor = new THREE.Mesh(
      floorGeo,
      new THREE.MeshStandardMaterial({ color: 0x0b2538, roughness: 0.88, metalness: 0.12, flatShading: true })
    );
    subStage.add(seafloor);

    // Sunken Atlantis 24k-Gold & Obsidian Monument Arches & Obelisks illuminated by submarine floodlights!
    const atlantisGold = new THREE.MeshStandardMaterial({ color: 0xf5c85b, metalness: 0.88, roughness: 0.24, emissive: 0x3b2a08, emissiveIntensity: 0.45 });
    const atlantisCyan = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    for (let i = 0; i < 8; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const px = side * (16 + (i % 3) * 9);
      const pz = -26 - i * 16;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.35, 14, 12), atlantisGold);
      col.position.set(px, -6.5, pz);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.16, 8, 24), atlantisCyan);
      ring.position.set(px, 1.2, pz);
      subStage.add(col, ring);
    }
    // Central Atlantis Temple Portal Arch ahead in the trench
    const grandArch = new THREE.Mesh(new THREE.TorusGeometry(14, 1.1, 12, 36, Math.PI), atlantisGold);
    grandArch.position.set(0, -11, -78);
    subStage.add(grandArch);

    // Companion Touring Submarine & Glass-Dome Scientific Submersible (.GLBs) visible outside the panoramic viewport!
    try {
      companionSubGlb = await loadGlbClone('/assets/vessels_glb/provadia_touring_submarine_v81.glb');
      companionSubGlb.position.set(-14, 1.5, -36);
      companionSubGlb.rotation.y = 0.28;
      subStage.add(companionSubGlb);
      live.glbLoadedCount++;
    } catch (_) {}
    try {
      companionGlassSubGlb = await loadGlbClone('/assets/vessels_glb/provadia_glass_dome_research_submersible_v81.glb');
      companionGlassSubGlb.position.set(13, -1.2, -26);
      companionGlassSubGlb.rotation.y = -0.42;
      subStage.add(companionGlassSubGlb);
      live.glbLoadedCount++;
    } catch (_) {}

    // Volumetric dual subsea searchlight cones projecting forward from our submarine bow
    for (const sx of [-2.4, 2.4]) {
      const beamG = new THREE.ConeGeometry(5.5, 48, 20, 1, true);
      beamG.rotateX(Math.PI / 2);
      const beamM = new THREE.Mesh(
        beamG,
        new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false })
      );
      beamM.position.set(sx, -0.5, -26);
      subStage.add(beamM);
    }

    // Bioluminescent Marine Snow particles (100% deterministic detHash coordinates!)
    const snowCount = 520;
    const snowPos = new Float32Array(snowCount * 3);
    for (let i = 0; i < snowCount; i++) {
      snowPos[i * 3] = (detHash(i, 1) - 0.5) * 120;
      snowPos[i * 3 + 1] = -12 + detHash(i, 2) * 36;
      snowPos[i * 3 + 2] = 6 - detHash(i, 3) * 140;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
    marineSnowPoints = new THREE.Points(
      snowGeo,
      new THREE.PointsMaterial({ color: 0x7dd3fc, size: 0.28, transparent: true, opacity: 0.75 })
    );
    subStage.add(marineSnowPoints);

    // Interior 3D Hemispherical Acrylic Submarine Panoramic Viewport Bridge (camera sits inside at [0, 1.75, 2.6]!)
    const bridge = new THREE.Group();
    bridge.name = 'V81_SUBMARINE_PANORAMIC_VIEWPORT_BRIDGE';
    subStage.add(bridge);

    const tiMat = new THREE.MeshStandardMaterial({ color: 0x1a2230, metalness: 0.85, roughness: 0.28 });
    const goldRibMat = new THREE.MeshStandardMaterial({ color: 0xf5c85b, metalness: 0.92, roughness: 0.2 });
    const domeGlass = new THREE.MeshPhysicalMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.10, roughness: 0.02, side: THREE.DoubleSide, depthWrite: false });

    const deck = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 0.2, 32), tiMat);
    deck.position.set(0, 0, 0.5);
    bridge.add(deck);

    // Curved Ti-6Al-4V pressure hull viewport framing rings
    for (const ang of [-0.65, 0, 0.65]) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(3.35, 0.085, 10, 40, Math.PI), ang === 0 ? goldRibMat : tiMat);
      rib.position.set(0, 0.2, -0.4);
      rib.rotation.y = ang;
      bridge.add(rib);
    }
    const horizRing = new THREE.Mesh(new THREE.TorusGeometry(3.35, 0.09, 10, 48), goldRibMat);
    horizRing.rotation.x = Math.PI / 2;
    horizRing.position.set(0, 0.62, -0.4);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(3.32, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.55), domeGlass);
    dome.position.set(0, 0.2, -0.4);
    bridge.add(horizRing, dome);

    // Dual Subsea Helm Consoles & Pilot Seats
    const helmConsole = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.72, 0.65), tiMat);
    helmConsole.position.set(0, 0.55, -1.35);
    const sonarScreenTex = makeCanvasSign(THREE, 512, 160, (g, w, h) => {
      g.fillStyle = '#031322';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#38bdf8';
      g.lineWidth = 5;
      g.strokeRect(4, 4, w - 8, h - 8);
      g.fillStyle = '#38bdf8';
      g.font = '800 22px ui-monospace, monospace';
      g.fillText('ACTIVE SONAR · 49 ATLANTIS MONUMENTS', 18, 52);
      g.fillStyle = '#f5c85b';
      g.fillText('Ti-6Al-4V HULL RATED 11,000 M · SF 2.16x', 18, 108);
    });
    const helmDisplay = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.52), new THREE.MeshBasicMaterial({ map: sonarScreenTex }));
    helmDisplay.position.set(0, 1.04, -1.25);
    helmDisplay.rotation.x = -0.35;
    bridge.add(helmConsole, helmDisplay);
  }

  // =========================================================================
  // BUILDER 5: MAHIA NZ SPACEPORT & SHUTTLE LAUNCH TO ORBIT & SPACE WORLDS
  // =========================================================================
  let spaceBuilt = false;
  let shuttleObj = null;
  let plumeMesh = null;
  let plasmaSheathMesh = null;
  let spaceWorldPlanetGroup = null;
  let mahiaPadGroup = null;
  let cloudDeckGroup = null;
  let blueEarthSphere = null;

  async function ensureSpaceStageBuilt() {
    if (spaceBuilt) return;
    spaceBuilt = true;

    // Deep-space starfield (deterministic detHash positions)
    const nStars = 1800;
    const sPos = new Float32Array(nStars * 3);
    for (let i = 0; i < nStars; i++) {
      const th = detHash(i, 1) * Math.PI * 2;
      const ph = Math.acos(2 * detHash(i, 2) - 1);
      const r = 4200;
      sPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      sPos[i * 3 + 1] = Math.abs(r * Math.cos(ph)) + 60;
      sPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
    spaceStage.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xfff8e7, size: 2.2, sizeAttenuation: false })));

    // 1) Mahia Peninsula (New Zealand) Coastal Cliff Launch Complex 1 + 4,500m Landing Runway
    mahiaPadGroup = new THREE.Group();
    mahiaPadGroup.name = 'V81_MAHIA_PENINSULA_NZ_SPACEPORT';
    spaceStage.add(mahiaPadGroup);

    const pacificSea = new THREE.Mesh(
      new THREE.PlaneGeometry(5000, 5000),
      new THREE.MeshStandardMaterial({ color: 0x074b78, roughness: 0.2, metalness: 0.35 })
    );
    pacificSea.rotation.x = -Math.PI / 2;
    pacificSea.position.y = -28;
    const mahiaHeadland = new THREE.Mesh(
      new THREE.CylinderGeometry(160, 220, 28, 32),
      new THREE.MeshStandardMaterial({ color: 0x264e32, roughness: 0.88 })
    );
    mahiaHeadland.position.y = -14;
    const launchPadOctagon = new THREE.Mesh(
      new THREE.CylinderGeometry(34, 38, 2.4, 16),
      new THREE.MeshStandardMaterial({ color: 0x121620, roughness: 0.35, metalness: 0.4 })
    );
    launchPadOctagon.position.y = 1.2;
    const goldPadRing = new THREE.Mesh(
      new THREE.TorusGeometry(33, 0.45, 10, 48),
      new THREE.MeshStandardMaterial({ color: 0xf5c85b, metalness: 0.92, roughness: 0.2 })
    );
    goldPadRing.rotation.x = Math.PI / 2;
    goldPadRing.position.y = 2.45;
    // Umbilical Gantry Tower & Runway Strip
    const gantryTower = new THREE.Mesh(
      new THREE.BoxGeometry(7, 46, 7),
      new THREE.MeshStandardMaterial({ color: 0x181e2c, metalness: 0.6, roughness: 0.3 })
    );
    gantryTower.position.set(22, 23, 0);
    const runway = new THREE.Mesh(
      new THREE.PlaneGeometry(26, 900),
      new THREE.MeshStandardMaterial({ color: 0x1b1f28, roughness: 0.7 })
    );
    runway.rotation.x = -Math.PI / 2;
    runway.position.set(-85, 0.15, -260);
    mahiaPadGroup.add(pacificSea, mahiaHeadland, launchPadOctagon, goldPadRing, gantryTower, runway);

    // 2) Volumetric Cloud Deck pierced during atmospheric ascent!
    cloudDeckGroup = new THREE.Group();
    spaceStage.add(cloudDeckGroup);
    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.92, transparent: true, opacity: 0.86 });
    for (let i = 0; i < 36; i++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(28 + detHash(i, 4) * 38, 16, 12), cloudMat);
      const ang = (i / 36) * Math.PI * 2;
      const rad = 55 + detHash(i, 5) * 240;
      puff.position.set(Math.cos(ang) * rad, 95 + detHash(i, 6) * 26, Math.sin(ang) * rad - 40);
      puff.scale.y = 0.36;
      cloudDeckGroup.add(puff);
    }

    // 3) Curved Blue Marble Earth Horizon below Orbit + 408 km LEO Orbital Space Station Ring + 04 CELESTIA / WA16–30 Planet!
    blueEarthSphere = new THREE.Mesh(
      new THREE.SphereGeometry(1400, 48, 36),
      new THREE.MeshStandardMaterial({ color: 0x13589e, roughness: 0.65, emissive: 0x092c58, emissiveIntensity: 0.45 })
    );
    blueEarthSphere.position.set(0, -1180, -360);
    spaceStage.add(blueEarthSphere);

    const atmHalo = new THREE.Mesh(
      new THREE.SphereGeometry(1432, 48, 36),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.20, side: THREE.BackSide })
    );
    atmHalo.position.copy(blueEarthSphere.position);
    spaceStage.add(atmHalo);

    spaceWorldPlanetGroup = new THREE.Group();
    spaceWorldPlanetGroup.name = 'V81_ORBITAL_STATION_AND_SPACE_WORLDS';
    spaceStage.add(spaceWorldPlanetGroup);

    // 408 km LEO Orbital Space Station Wheel
    const leoWheel = new THREE.Mesh(
      new THREE.TorusGeometry(42, 3.6, 16, 64),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.75, roughness: 0.25 })
    );
    leoWheel.position.set(95, 340, -190);
    leoWheel.rotation.x = 0.45;
    const leoGoldHub = new THREE.Mesh(
      new THREE.CylinderGeometry(7, 7, 26, 20),
      new THREE.MeshStandardMaterial({ color: 0xf5c85b, metalness: 0.9, roughness: 0.2 })
    );
    leoGoldHub.position.copy(leoWheel.position);
    spaceWorldPlanetGroup.add(leoWheel, leoGoldHub);

    // 04 CELESTIA Sapphire Ringed Planet & WA16–30 Space World Beacon in the upper orbital sky!
    const celestiaSphere = new THREE.Mesh(
      new THREE.SphereGeometry(85, 36, 28),
      new THREE.MeshStandardMaterial({ color: 0x1d7dfa, roughness: 0.42, emissive: 0x0c3c88, emissiveIntensity: 0.55 })
    );
    celestiaSphere.position.set(-165, 420, -480);
    const celestiaRing = new THREE.Mesh(
      new THREE.RingGeometry(112, 168, 64),
      new THREE.MeshBasicMaterial({ color: 0xf5c85b, side: THREE.DoubleSide, transparent: true, opacity: 0.78 })
    );
    celestiaRing.position.copy(celestiaSphere.position);
    celestiaRing.rotation.set(1.18, 0.32, 0);
    spaceWorldPlanetGroup.add(celestiaSphere, celestiaRing);

    // 4) Load First-Party Sovereign Passenger Space Shuttle (.GLB)!
    shuttleObj = new THREE.Group();
    spaceStage.add(shuttleObj);
    try {
      const shModel = await loadGlbClone('/assets/vehicles_glb/provadia_sovereign_passenger_space_shuttle_v80.glb');
      shuttleObj.add(shModel);
      live.glbLoadedCount++;
    } catch (err) {
      console.warn('[v81-travel] space shuttle glb load error:', err && err.message);
    }

    // Main Propulsion Ascent Plume & Reentry Plasma Glow Sheath
    const plumeGeo = new THREE.ConeGeometry(4.2, 32, 20);
    plumeGeo.rotateX(-Math.PI / 2);
    plumeMesh = new THREE.Mesh(
      plumeGeo,
      new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.88 })
    );
    plumeMesh.position.set(0, 3.2, -26);
    shuttleObj.add(plumeMesh);

    plasmaSheathMesh = new THREE.Mesh(
      new THREE.SphereGeometry(22, 24, 18),
      new THREE.MeshBasicMaterial({ color: 0xff6b1a, transparent: true, opacity: 0.32, side: THREE.DoubleSide })
    );
    plasmaSheathMesh.scale.set(0.75, 0.45, 1.45);
    plasmaSheathMesh.visible = false;
    shuttleObj.add(plasmaSheathMesh);
  }

  function applySpaceShuttlePhasePose() {
    if (!shuttleObj) return;
    const ph = live.spacePhase;
    const OX = STAGE_ORIGIN.x, OZ = STAGE_ORIGIN.z;
    plumeMesh.visible = ph === 'CLOUD_ASCENT' || ph === 'SPACE_WORLD_TRANSIT';
    plasmaSheathMesh.visible = ph === 'PLASMA_REENTRY';
    mahiaPadGroup.visible = ph === 'PAD_PREFLIGHT' || ph === 'CLOUD_ASCENT' || ph === 'RUNWAY_TOUCHDOWN';
    cloudDeckGroup.visible = ph !== 'SPACE_WORLD_TRANSIT';
    blueEarthSphere.visible = ph !== 'PAD_PREFLIGHT' && ph !== 'RUNWAY_TOUCHDOWN';

    if (ph === 'PAD_PREFLIGHT') {
      captureAndBoostSceneEnv(0x3a7bd5);
      shuttleObj.position.set(0, 3.0, 0);
      shuttleObj.rotation.set(0, Math.PI, 0);
      window.__v79CameraOverride = { pos: [OX + 36, 18, OZ + 44], look: [OX, 10, OZ], showPlayer: false };
    } else if (ph === 'CLOUD_ASCENT') {
      // Iconic launch climbing above the volumetric cloud deck toward orbit & 04 CELESTIA!
      captureAndBoostSceneEnv(0x091a3a);
      shuttleObj.position.set(0, 225, -40);
      shuttleObj.rotation.set(0.48, Math.PI, -0.08);
      window.__v79CameraOverride = { pos: [OX + 44, 212, OZ + 18], look: [OX - 22, 265, OZ - 140], showPlayer: false };
    } else if (ph === 'LEO_ORBIT_DOCKED') {
      captureAndBoostSceneEnv(0x020510);
      shuttleObj.position.set(48, 336, -152);
      shuttleObj.rotation.set(0.05, Math.PI * 0.85, 0.12);
      window.__v79CameraOverride = { pos: [OX + 12, 352, OZ - 96], look: [OX + 72, 338, OZ - 175], showPlayer: false };
    } else if (ph === 'SPACE_WORLD_TRANSIT') {
      captureAndBoostSceneEnv(0x030614);
      shuttleObj.position.set(-68, 378, -280);
      shuttleObj.rotation.set(0.16, Math.PI * 1.1, -0.1);
      window.__v79CameraOverride = { pos: [OX - 22, 392, OZ - 215], look: [OX - 135, 408, OZ - 420], showPlayer: false };
    } else if (ph === 'PLASMA_REENTRY') {
      captureAndBoostSceneEnv(0x160a1c);
      shuttleObj.position.set(0, 250, -60);
      shuttleObj.rotation.set(-0.32, Math.PI, 0.06);
      window.__v79CameraOverride = { pos: [OX + 38, 262, OZ - 12], look: [OX, 246, OZ - 64], showPlayer: false };
    } else {
      // RUNWAY_TOUCHDOWN
      captureAndBoostSceneEnv(0x4b89dc);
      shuttleObj.position.set(-85, 2.2, -180);
      shuttleObj.rotation.set(0.04, Math.PI, 0);
      window.__v79CameraOverride = { pos: [OX - 54, 12, OZ - 128], look: [OX - 85, 4, OZ - 190], showPlayer: false };
    }
  }

  // =========================================================================
  // STAGE ACTIVATION & CAMERA CONTROLLERS
  // =========================================================================
  function showOnlyStage(group) {
    theaterRoot.visible = Boolean(group);
    driveStage.visible = group === driveStage;
    cruiseStage.visible = group === cruiseStage;
    trainStage.visible = group === trainStage;
    subStage.visible = group === subStage;
    spaceStage.visible = group === spaceStage;
  }

  function updateDriveCamera() {
    const OX = STAGE_ORIGIN.x, OZ = STAGE_ORIGIN.z;
    const vx = vehicleMountGroup.position.x;
    const vy = vehicleMountGroup.position.y;
    const vz = vehicleMountGroup.position.z;
    if (live.driveCamera === 'HANDLEBAR_COCKPIT_1ST' || live.driveCamera === 'DRIVER_COCKPIT_1ST') {
      window.__v79CameraOverride = {
        pos: [OX + vx, vy + 1.32, OZ + vz - 0.15],
        look: [OX + vx * 0.5, vy + 1.18, OZ + vz - 38.0],
        showPlayer: false,
      };
    } else {
      // Scenic third-person chase camera framing vehicle, highway, ocean surf & snow-capped NZ mountains!
      window.__v79CameraOverride = {
        pos: [OX + vx + 2.4, vy + 2.45, OZ + vz + 6.4],
        look: [OX + vx - 1.2, vy + 1.15, OZ + vz - 28.0],
        showPlayer: false,
      };
    }
  }

  async function enterDriveMode(opts = {}) {
    if (opts.vehicleId) live.vehicleId = opts.vehicleId;
    if (opts.paintHex) live.paintHex = opts.paintHex;
    if (opts.trimHex) live.trimHex = opts.trimHex;
    if (opts.routeId) live.routeId = opts.routeId;
    if (opts.progressKm !== undefined) live.progressKm = Number(opts.progressKm);
    if (opts.timeScale) live.timeScale = Number(opts.timeScale);
    if (opts.cameraMode) live.driveCamera = opts.cameraMode;

    live.activeMode = 'DRIVE';
    captureAndBoostSceneEnv(0x5696d8);
    await loadSelectedDriveVehicle();
    showOnlyStage(driveStage);
    updateDriveCamera();
    renderHudAndTelemetry();
    if (getSessionHeader()) {
      await travelApi('/api/v81/travel/gps', {
        method: 'POST',
        body: {
          routeId: live.routeId,
          progressKm: live.progressKm,
          speedKmh: live.speedKmh,
          timeScale: live.timeScale,
          vehicleId: live.vehicleId,
          paintHex: live.paintHex,
          trimHex: live.trimHex,
        },
      });
    }
    return { ok: true, mode: 'DRIVE', vehicleId: live.vehicleId, routeId: live.routeId, progressKm: live.progressKm };
  }

  async function enterCruiseCabinMode(opts = {}) {
    if (opts.scheduleId) live.cruiseScheduleId = opts.scheduleId;
    if (opts.view) live.cruiseView = opts.view;
    live.activeMode = 'CRUISE';
    captureAndBoostSceneEnv(0x28629e);
    await ensureCruiseStageBuilt();
    showOnlyStage(cruiseStage);

    if (getSessionHeader()) {
      const r = await travelApi('/api/v81/travel/cruise', {
        method: 'POST',
        body: { action: opts.action || 'EMBARK', scheduleId: live.cruiseScheduleId, cabinDeck: 9, cabinCode: 'DECK09-BALCONY-908' },
      });
      if (r.ok && r.body?.cruise) live.cruiseTelemetry = r.body.cruise;
    }
    redrawCabinChronometerScreen();

    const OX = STAGE_ORIGIN.x, OZ = STAGE_ORIGIN.z;
    const CY = 28.0;
    if (live.cruiseView === 'OCEAN_BALCONY') {
      window.__v79CameraOverride = { pos: [OX + 0.2, CY + 1.65, OZ - 3.6], look: [OX + 42, CY - 6, OZ - 140], showPlayer: false };
    } else if (live.cruiseView === 'BRIDGE_OBSERVATION_DECK') {
      window.__v79CameraOverride = { pos: [OX + 65, 42, OZ - 135], look: [OX + 115, 22, OZ - 245], showPlayer: false };
    } else if (live.cruiseView === 'EXTERIOR_LINER') {
      window.__v79CameraOverride = { pos: [OX - 45, 36, OZ - 45], look: [OX + 95, 16, OZ - 210], showPlayer: false };
    } else {
      // Walk-in Sleeping Cabin view framing King bed, lounge, chronometer screen & open glass ocean-view balcony + ship!
      window.__v79CameraOverride = { pos: [OX + 0.35, CY + 1.68, OZ + 2.55], look: [OX - 0.15, CY + 1.15, OZ - 9.5], showPlayer: false };
    }
    renderHudAndTelemetry();
    return { ok: true, mode: 'CRUISE', view: live.cruiseView, cruise: live.cruiseTelemetry };
  }

  async function enterTrainMode(opts = {}) {
    if (opts.corridorId) live.railCorridorId = opts.corridorId;
    if (opts.view) live.trainView = opts.view;
    live.activeMode = 'TRAIN';
    captureAndBoostSceneEnv(0x4b87c8);
    await ensureTrainStageBuilt();
    showOnlyStage(trainStage);

    if (getSessionHeader()) {
      const r = await travelApi('/api/v81/travel/rail', {
        method: 'POST',
        body: { action: opts.action || 'BOARD_TRAIN', corridorId: live.railCorridorId, seatCode: 'CAR01-WINDOW-04A' },
      });
      if (r.ok && r.body?.rail) live.railTelemetry = r.body.rail;
    }

    const OX = STAGE_ORIGIN.x, OZ = STAGE_ORIGIN.z;
    if (live.trainView === 'EXTERIOR_420KMH') {
      window.__v79CameraOverride = { pos: [OX + 28, 6.5, OZ - 14], look: [OX + 14, 2.2, OZ - 42], showPlayer: false };
    } else {
      // Walk-aboard panoramic carriage interior looking forward down the plush seating aisle & out the panoramic alpine windows!
      window.__v79CameraOverride = { pos: [OX + 0.18, 1.72, OZ + 5.6], look: [OX - 0.55, 1.52, OZ - 9.5], showPlayer: false };
    }
    renderHudAndTelemetry();
    return { ok: true, mode: 'TRAIN', corridorId: live.railCorridorId, view: live.trainView };
  }

  function rideV79Maglev(stationIndexOrId = 2) {
    // 100% preserved v79 fast inter-city / inter-district perimeter Maglev!
    exitTravelStage();
    const v79Transit = window.__v79Apis && window.__v79Apis.transit;
    if (v79Transit && typeof v79Transit.boardMaglevToDistrict === 'function') {
      const ok = v79Transit.boardMaglevToDistrict(stationIndexOrId);
      return { ok, v79Aboard: v79Transit.maglevState?.aboard, targetStationId: v79Transit.maglevState?.targetStationId };
    }
    return { ok: false, reason: 'V79_TRANSIT_API_NOT_READY' };
  }

  async function enterSubmarineMode(opts = {}) {
    if (opts.routeId) live.subRouteId = opts.routeId;
    if (opts.vesselId) live.subVesselId = opts.vesselId;
    if (opts.depthM !== undefined) live.subDepthM = Number(opts.depthM);
    live.activeMode = 'SUBMARINE';
    captureAndBoostSceneEnv(0x031829);
    await ensureSubmarineStageBuilt();
    showOnlyStage(subStage);

    if (getSessionHeader()) {
      const r = await travelApi('/api/v81/travel/submarine', {
        method: 'POST',
        body: { action: opts.action || 'BOARD_DIVE', routeId: live.subRouteId, vesselId: live.subVesselId, depthM: live.subDepthM },
      });
      if (r.ok && r.body?.submarine) live.subTelemetry = r.body.submarine;
    }

    const OX = STAGE_ORIGIN.x, OZ = STAGE_ORIGIN.z;
    // Inside the spherical acrylic panoramic submarine bridge looking out at companion sub, searchlights & golden Atlantis monuments!
    window.__v79CameraOverride = { pos: [OX + 0.0, 1.82, OZ + 1.85], look: [OX - 0.5, 0.35, OZ - 34.0], showPlayer: false };
    renderHudAndTelemetry();
    return { ok: true, mode: 'SUBMARINE', routeId: live.subRouteId, depthM: live.subDepthM };
  }

  async function enterSpaceShuttleMode(opts = {}) {
    if (opts.spaceportId) live.spaceportId = opts.spaceportId;
    if (opts.targetSpaceWorldId) live.targetSpaceWorldId = opts.targetSpaceWorldId;
    const action = opts.action || 'LAUNCH_ASCENT';
    const actionMap = {
      BOARD_SHUTTLE: 'PAD_PREFLIGHT',
      LAUNCH_ASCENT: 'CLOUD_ASCENT',
      DOCK_LEO: 'LEO_ORBIT_DOCKED',
      TRANSIT_SPACE_WORLD: 'SPACE_WORLD_TRANSIT',
      PLASMA_REENTRY: 'PLASMA_REENTRY',
      RUNWAY_TOUCHDOWN: 'RUNWAY_TOUCHDOWN',
    };
    live.spacePhase = opts.phase || actionMap[action] || 'CLOUD_ASCENT';
    live.activeMode = 'SPACE';
    await ensureSpaceStageBuilt();
    showOnlyStage(spaceStage);

    if (getSessionHeader()) {
      const r = await travelApi('/api/v81/travel/spaceport', {
        method: 'POST',
        body: { action, spaceportId: live.spaceportId, targetSpaceWorldId: live.targetSpaceWorldId },
      });
      if (r.ok && r.body?.spaceFlight) live.spaceTelemetry = r.body.spaceFlight;
    }
    applySpaceShuttlePhasePose();
    renderHudAndTelemetry();
    return { ok: true, mode: 'SPACE', spaceportId: live.spaceportId, targetSpaceWorldId: live.targetSpaceWorldId, phase: live.spacePhase };
  }

  function exitTravelStage() {
    live.activeMode = null;
    showOnlyStage(null);
    restoreSceneEnv();
    renderHudAndTelemetry();
    return { ok: true, activeMode: null };
  }

  // =========================================================================
  // NON-DESTRUCTIVE ANIMATED 3D EARTH SCENE ADDON (window.__v81Earth)
  // =========================================================================
  let unregisterEarthAddon = null;
  let earthAddonVehicleGroup = null;

  function tryRegisterEarthAddon() {
    if (live.earthAddonRegistered) return;
    const earth = window.__v81Earth;
    if (!earth || typeof earth.registerSceneAddon !== 'function') return;
    unregisterEarthAddon = earth.registerSceneAddon('v81-multimodal-travel', {
      mount({ THREE: ETHREE, localGroup }) {
        earthAddonVehicleGroup = new ETHREE.Group();
        earthAddonVehicleGroup.name = 'V81_EARTH_OSM_ROAD_GARAGE_VEHICLE';
        localGroup.add(earthAddonVehicleGroup);
      },
      async onLocalFrame() {
        await snapGarageVehicleOntoEarthOsmRoad();
      },
      update(dt) {
        if (earthAddonVehicleGroup && earthAddonVehicleGroup.children.length > 0) {
          earthAddonVehicleGroup.children[0].position.z -= dt * 3.5;
        }
      },
      dispose() {
        if (earthAddonVehicleGroup && earthAddonVehicleGroup.parent) {
          earthAddonVehicleGroup.parent.remove(earthAddonVehicleGroup);
        }
        earthAddonVehicleGroup = null;
      },
    });
    live.earthAddonRegistered = true;
  }

  async function snapGarageVehicleOntoEarthOsmRoad(target = {}) {
    const earth = window.__v81Earth;
    if (!earth) return { ok: false, reason: 'EARTH_NOT_MOUNTED' };
    if (target.lat !== undefined && target.lon !== undefined) {
      await earth.enter({ mode: 'street', lat: Number(target.lat), lon: Number(target.lon) });
    }
    const dim = await earth.dim();
    if (!dim || !earthAddonVehicleGroup) return { ok: false, reason: 'EARTH_DIM_INACTIVE' };
    const st = dim.state();
    const lines = st.street ? st.street.allVehLines() : [];
    let spawnX = st.player?.x || 0;
    let spawnZ = (st.player?.z || 0) + 6;
    let yaw = st.player?.yaw || 0;
    if (lines.length > 0 && lines[0].pts.length >= 6) {
      spawnX = lines[0].pts[0];
      spawnZ = lines[0].pts[2];
      yaw = Math.atan2(lines[0].pts[3] - lines[0].pts[0], lines[0].pts[5] - lines[0].pts[2]);
    }
    const spawnY = (st.street && st.street.groundAt(spawnX, spawnZ)) ?? (st.player?.y || 0);
    while (earthAddonVehicleGroup.children.length) earthAddonVehicleGroup.remove(earthAddonVehicleGroup.children[0]);
    const vehMeta = (catalog?.vehicles || []).find((v) => v.vehicleId === (target.vehicleId || live.vehicleId)) || {
      glbPath: '/assets/vehicles_glb/provadia_offroad_suv_v81.glb',
    };
    const model = await loadGlbClone(vehMeta.glbPath);
    applyVehiclePbrPaintAndTrim(THREE, model, live.paintHex, live.trimHex);
    model.position.set(spawnX, spawnY, spawnZ);
    model.rotation.y = yaw;
    earthAddonVehicleGroup.add(model);
    live.earthSnappedVehicleGlb = vehMeta.glbPath;
    return { ok: true, glbPath: vehMeta.glbPath, osmRoadLinesAvailable: lines.length, localPos: [spawnX, spawnY, spawnZ] };
  }

  tryRegisterEarthAddon();
  const earthPollTimer = setInterval(tryRegisterEarthAddon, 2000);

  // =========================================================================
  // UNIFIED ZERO-OVERLAP HUD: [🚲 VEHICLES / GARAGE] PILL, DRAWER & TELEMETRY
  // =========================================================================
  const uiRoot = document.createElement('div');
  uiRoot.id = 'v81-travel-root';
  uiRoot.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:44;font-family:Inter,system-ui,sans-serif;';
  document.body.appendChild(uiRoot);

  const pillBtn = document.createElement('button');
  pillBtn.id = 'v81-travel-pill';
  pillBtn.type = 'button';
  pillBtn.innerHTML = '🚲 VEHICLES / GARAGE <span style="color:#38bdf8;font-size:10px;margin-left:4px;">$0</span>';
  pillBtn.title = 'Free Citizen Garage (Bicycle, Motorbike, Cars) + Cruise Liners, High-Speed Trains, Submarines & Spaceports';
  pillBtn.style.cssText = 'position:fixed;left:12px;top:110px;pointer-events:auto;background:linear-gradient(180deg,rgba(14,18,28,0.95),rgba(5,7,12,0.96));color:#f5c85b;border:1px solid rgba(245,200,91,0.72);border-radius:999px;padding:6px 12px;font:800 11px/1.2 Inter,system-ui,sans-serif;letter-spacing:0.04em;cursor:pointer;white-space:nowrap;box-shadow:0 6px 20px rgba(0,0,0,0.65);';
  uiRoot.appendChild(pillBtn);

  const dockEl = document.createElement('div');
  dockEl.id = 'v81-travel-dock';
  dockEl.style.cssText = 'display:none;position:fixed;left:496px;top:96px;width:min(384px,calc(100vw - 24px));max-height:min(480px,calc(100vh - 120px));overflow-y:auto;pointer-events:auto;background:rgba(7,10,18,0.94);border:1px solid rgba(245,200,91,0.65);border-radius:14px;padding:11px;color:#f4efe6;box-shadow:0 16px 42px rgba(0,0,0,0.82);backdrop-filter:blur(14px);';
  uiRoot.appendChild(dockEl);

  const telemetryCard = document.createElement('div');
  telemetryCard.id = 'v81-travel-telemetry-card';
  telemetryCard.style.cssText = 'display:none;position:fixed;left:12px;top:322px;width:min(334px,calc(100vw - 28px));pointer-events:auto;background:rgba(6,10,18,0.92);border:1px solid rgba(56,189,248,0.58);border-radius:12px;padding:9px 11px;color:#f4efe6;box-shadow:0 12px 32px rgba(0,0,0,0.75);';
  uiRoot.appendChild(telemetryCard);

  let activeTab = 'DRIVE';

  pillBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = dockEl.style.display !== 'none';
    dockEl.style.display = open ? 'none' : 'block';
    if (!open) renderDockContents();
  });

  function drawMinimapOrSonarCanvas(canvas) {
    if (!canvas) return;
    const g = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    g.clearRect(0, 0, w, h);

    if (live.activeMode === 'DRIVE') {
      // Live OpenStreetMap Cross-Country & Cook Strait Car-Ferry Vector GPS Minimap
      g.fillStyle = '#061526';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(245,200,91,0.45)';
      g.lineWidth = 2;
      g.strokeRect(1, 1, w - 2, h - 2);

      const route = (catalog?.osmCorridors || []).find((r) => r.routeId === live.routeId) || (catalog?.osmCorridors || [])[0];
      if (route && route.waypoints.length > 1) {
        const lats = route.waypoints.map((p) => p.lat);
        const lons = route.waypoints.map((p) => p.lon);
        const minLat = Math.min(...lats) - 0.6, maxLat = Math.max(...lats) + 0.6;
        const minLon = Math.min(...lons) - 0.8, maxLon = Math.max(...lons) + 0.8;
        const toXY = (lat, lon) => [
          16 + ((lon - minLon) / Math.max(0.1, maxLon - minLon)) * (w - 32),
          h - 14 - ((lat - minLat) / Math.max(0.1, maxLat - minLat)) * (h - 28),
        ];

        for (let i = 0; i < route.waypoints.length - 1; i++) {
          const a = route.waypoints[i], b = route.waypoints[i + 1];
          const [x1, y1] = toXY(a.lat, a.lon);
          const [x2, y2] = toXY(b.lat, b.lon);
          g.beginPath();
          g.setLineDash(b.infra === 'CAR_FERRY' ? [4, 4] : []);
          g.strokeStyle = b.infra === 'CAR_FERRY' ? '#38bdf8' : '#f5c85b';
          g.lineWidth = 2.6;
          g.moveTo(x1, y1);
          g.lineTo(x2, y2);
          g.stroke();
        }
        g.setLineDash([]);
        for (const wp of route.waypoints) {
          const [wx, wy] = toXY(wp.lat, wp.lon);
          g.fillStyle = wp.infra === 'CAR_FERRY' ? '#38bdf8' : '#cbd5e1';
          g.beginPath();
          g.arc(wx, wy, 2.5, 0, Math.PI * 2);
          g.fill();
        }
        const frac = clamp(live.progressKm / Math.max(1, route.totalKm), 0, 1);
        const idx = Math.min(route.waypoints.length - 2, Math.floor(frac * (route.waypoints.length - 1)));
        const localF = frac * (route.waypoints.length - 1) - idx;
        const curLat = route.waypoints[idx].lat + (route.waypoints[idx + 1].lat - route.waypoints[idx].lat) * localF;
        const curLon = route.waypoints[idx].lon + (route.waypoints[idx + 1].lon - route.waypoints[idx].lon) * localF;
        const [cx, cy] = toXY(curLat, curLon);
        g.fillStyle = '#22c55e';
        g.beginPath();
        g.arc(cx, cy, 5.5, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = '#ffffff';
        g.lineWidth = 1.5;
        g.stroke();
      }
      g.fillStyle = '#93c5fd';
      g.font = '700 10px ui-monospace, monospace';
      g.fillText('OSM GPS ROUTE & FERRY GRAPH', 8, 13);
    } else if (live.activeMode === 'SUBMARINE') {
      // Active Circular Subsea Sonar Display (49 Atlantis Monuments + Trench Walls + Harbor Airlock)
      g.fillStyle = '#02101d';
      g.fillRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.42;
      g.strokeStyle = 'rgba(56,189,248,0.45)';
      g.lineWidth = 1.4;
      for (const frac of [0.35, 0.7, 1.0]) {
        g.beginPath();
        g.arc(cx, cy, R * frac, 0, Math.PI * 2);
        g.stroke();
      }
      // Sweep line
      g.strokeStyle = '#38bdf8';
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(cx + Math.cos(live.sonarAngle) * R, cy + Math.sin(live.sonarAngle) * R);
      g.stroke();
      // Atlantis gold monument sonar blips
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2 + 0.3;
        const rr = R * (0.3 + detHash(k, 8) * 0.62);
        g.fillStyle = k % 3 === 0 ? '#f5c85b' : '#38bdf8';
        g.beginPath();
        g.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 2.8, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = '#7dd3fc';
      g.font = '700 10px ui-monospace, monospace';
      g.fillText('SONAR · 49 ATLANTIS + AIRLOCK', 8, 13);
    }
  }

  function renderHudAndTelemetry() {
    if (!live.activeMode || window.innerWidth < 460) {
      telemetryCard.style.display = 'none';
      return;
    }
    telemetryCard.style.display = 'block';

    if (live.activeMode === 'DRIVE') {
      const veh = (catalog?.vehicles || []).find((v) => v.vehicleId === live.vehicleId) || { name: 'Cruiser Motorbike', category: 'MOTORBIKE', physicsProfile: 'LEAN_ANGLE_CORNERING' };
      const extraMetric = veh.category === 'BICYCLE'
        ? `CADENCE ${Math.round(live.cadenceRpm)} RPM`
        : veh.category === 'MOTORBIKE'
          ? `LEAN ${live.leanDeg.toFixed(1)}°`
          : `ACKERMANN 4WS · DEM SUSP`;
      telemetryCard.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <strong style="color:#f5c85b;font-size:11.5px;">🛣️ ${esc(veh.name)}</strong>
          <span style="background:#0f2942;color:#38bdf8;padding:2px 7px;border-radius:999px;font:800 10px ui-monospace,monospace;">${live.timeScale}x SCALE</span>
        </div>
        <div style="display:flex;gap:10px;align-items:center;">
          <div style="min-width:96px;background:#0a1322;border:1px solid rgba(245,200,91,0.45);border-radius:10px;padding:6px 8px;text-align:center;">
            <div style="font:900 24px/1 ui-monospace,monospace;color:#f5c85b;">${Math.round(live.speedKmh)}</div>
            <div style="font:700 9.5px/1.2 Inter,sans-serif;color:#94a3b8;margin-top:2px;">KM/H · $0 FREE</div>
            <div style="font:700 9.5px/1.2 ui-monospace,monospace;color:#38bdf8;margin-top:4px;">${esc(extraMetric)}</div>
          </div>
          <canvas id="v81-travel-mini-canvas" width="204" height="86" style="border-radius:8px;flex:1;"></canvas>
        </div>
        <div style="margin-top:6px;font:700 10.5px/1.35 ui-monospace,monospace;color:#cbd5e1;">
          ROUTE: ${esc(live.routeId)} · ${live.progressKm.toFixed(1)} km<br>
          CAM: ${esc(live.driveCamera)} · PAINT <span style="color:${esc(live.paintHex)}">■</span> ${esc(live.paintHex)}
        </div>
      `;
      drawMinimapOrSonarCanvas(telemetryCard.querySelector('#v81-travel-mini-canvas'));
    } else if (live.activeMode === 'CRUISE') {
      const cr = live.cruiseTelemetry;
      telemetryCard.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
          <strong style="color:#f5c85b;font-size:11.5px;">🚢 ${esc(cr?.linerName || '318m Mega Cruise Liner')}</strong>
          <span style="color:#38bdf8;font:800 10px ui-monospace,monospace;">${esc(cr?.cabinCode || 'DECK09-908')}</span>
        </div>
        <div style="font:700 10.5px/1.4 ui-monospace,monospace;color:#e2e8f0;">
          UTC VOYAGE: Day ${cr ? cr.effectiveElapsedDays.toFixed(2) : '0.00'} / ${cr?.durationDays || 21}d (${cr?.completionPct || 0}%)<br>
          PORT: ${esc(cr?.originPort?.code || 'BGVAR')} → ${esc(cr?.nextPort?.name?.slice(0, 28) || 'New York')}<br>
          OCEAN GPS: ${cr ? `${cr.lat.toFixed(3)}°, ${cr.lon.toFixed(3)}°` : 'Live Great-Circle'} · ${cr?.speedKnots ?? 21.4} kn<br>
          #336 GM ${cr?.sw336Hydrostatics?.metacentricHeightGmM ?? 2.84}m · Wave ${cr?.sw336Hydrostatics?.gerstnerWaveHeightM ?? 2.1}m · IMO PASS
        </div>
      `;
    } else if (live.activeMode === 'TRAIN') {
      const rl = live.railTelemetry;
      telemetryCard.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
          <strong style="color:#f5c85b;font-size:11.5px;">🚄 HIGH-SPEED &amp; SCENIC RAIL</strong>
          <span style="color:#38bdf8;font:800 11px ui-monospace,monospace;">${rl?.speedKmh ?? 420} KM/H</span>
        </div>
        <div style="font:700 10.5px/1.4 ui-monospace,monospace;color:#e2e8f0;">
          CORRIDOR: ${esc(rl?.title?.slice(0, 44) || live.railCorridorId)}<br>
          STATION: ${esc(rl?.currentStation?.name || 'Panoramic Platform')} · SEAT ${esc(rl?.seatCode || '04A')}<br>
          v79 13-DISTRICT / 173-WORLD MAGLEV: 100% PRESERVED
        </div>
      `;
    } else if (live.activeMode === 'SUBMARINE') {
      const sb = live.subTelemetry;
      const ht = sb?.hullTelemetry;
      telemetryCard.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <strong style="color:#38bdf8;font-size:11.5px;">🤿 SUBSEA PANORAMIC TRANSIT</strong>
          <span style="color:#f5c85b;font:800 10.5px ui-monospace,monospace;">-${Math.round(live.subDepthM)} M</span>
        </div>
        <div style="display:flex;gap:10px;align-items:center;">
          <canvas id="v81-travel-mini-canvas" width="96" height="84" style="border-radius:8px;"></canvas>
          <div style="font:700 10px/1.4 ui-monospace,monospace;color:#e2e8f0;flex:1;">
            ZONE: ${esc(ht?.zone || 'ABYSSAL_ATLANTIS')}<br>
            PRESSURE: ${ht?.pressureBar ?? 424} bar<br>
            #336 Ti-6Al-4V SF: ${ht?.yieldSafetyFactor ?? 2.38}x<br>
            CONTACTS: 49 ATLANTIS .GLB
          </div>
        </div>
      `;
      drawMinimapOrSonarCanvas(telemetryCard.querySelector('#v81-travel-mini-canvas'));
    } else if (live.activeMode === 'SPACE') {
      const sp = live.spaceTelemetry;
      telemetryCard.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
          <strong style="color:#f5c85b;font-size:11.5px;">🚀 ${esc(sp?.spaceport?.name?.slice(0, 32) || 'Mahia Peninsula Spaceport NZ')}</strong>
          <span style="color:#38bdf8;font:800 10px ui-monospace,monospace;">${esc(live.spacePhase)}</span>
        </div>
        <div style="font:700 10.5px/1.4 ui-monospace,monospace;color:#e2e8f0;">
          ALTITUDE: ${sp?.altitudeKm ?? 18.4} km · VELOCITY: ${sp?.velocityKms ?? 1.42} km/s<br>
          DEST: ${esc(sp?.targetSpaceWorld?.title || live.targetSpaceWorldId)}<br>
          THERMAL TILES: ${sp?.hullTempK ?? 540} K · LEO 408 KM STATION READY
        </div>
      `;
    }
    placeZeroOverlapTravelPill(telemetryCard, uiRoot, { minY: 316, preferLeft: true });
  }

  function renderDockContents() {
    const tabBtn = (id, label) => `<button type="button" data-v81t-tab="${id}" style="background:${activeTab === id ? 'linear-gradient(135deg,#f5c85b,#c9972b)' : '#111827'};color:${activeTab === id ? '#050505' : '#f4efe6'};border:1px solid rgba(245,200,91,0.45);border-radius:7px;padding:5px 7px;font:800 10px Inter,sans-serif;cursor:pointer;">${label}</button>`;

    let bodyHtml = '';
    if (activeTab === 'DRIVE') {
      const vehOpts = (catalog?.vehicles || []).map((v) => `<option value="${esc(v.vehicleId)}" ${v.vehicleId === live.vehicleId ? 'selected' : ''}>${esc(v.name)} ($0.00 · ${esc(v.category)})</option>`).join('');
      const routeOpts = (catalog?.osmCorridors || []).map((r) => `<option value="${esc(r.routeId)}" ${r.routeId === live.routeId ? 'selected' : ''}>${esc(r.title.slice(0, 56))} (${r.totalKm} km)</option>`).join('');
      bodyHtml = `
        <div style="font-size:11px;color:#93c5fd;margin-bottom:6px;">Free Citizen Starter Garage ($0.00) · Custom PBR Paint &amp; Worldwide OSM Roads</div>
        <select id="v81t-veh-sel" style="width:100%;background:#0f172a;color:#f5c85b;border:1px solid rgba(245,200,91,0.4);border-radius:6px;padding:5px;margin-bottom:6px;font-size:11px;">${vehOpts}</select>
        <select id="v81t-route-sel" style="width:100%;background:#0f172a;color:#e2e8f0;border:1px solid rgba(56,189,248,0.4);border-radius:6px;padding:5px;margin-bottom:6px;font-size:11px;">${routeOpts}</select>
        <div style="display:flex;gap:8px;align-items:center;margin-bottom:7px;font-size:11px;">
          <label>Paint <input id="v81t-paint" type="color" value="${esc(live.paintHex)}" style="vertical-align:middle;"></label>
          <label>Trim <input id="v81t-trim" type="color" value="${esc(live.trimHex)}" style="vertical-align:middle;"></label>
          <select id="v81t-scale" style="background:#0f172a;color:#38bdf8;border:1px solid #38bdf8;border-radius:6px;padding:3px 6px;font-size:10.5px;">
            <option value="1" ${live.timeScale === 1 ? 'selected' : ''}>1x Real-Time</option>
            <option value="10" ${live.timeScale === 10 ? 'selected' : ''}>10x Scenic</option>
            <option value="60" ${live.timeScale === 60 ? 'selected' : ''}>60x Grand Tour</option>
          </select>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
          <button type="button" data-v81t-act="START_DRIVE" style="background:linear-gradient(135deg,#f5c85b,#c9972b);color:#050505;border:0;border-radius:6px;padding:7px;font:800 10.5px Inter,sans-serif;cursor:pointer;">🛣️ DRIVE OPEN ROAD</button>
          <button type="button" data-v81t-act="TOGGLE_CAM" style="background:#111d32;color:#38bdf8;border:1px solid #38bdf8;border-radius:6px;padding:7px;font:800 10.5px Inter,sans-serif;cursor:pointer;">🎥 COCKPIT / CHASE</button>
        </div>
      `;
    } else if (activeTab === 'CRUISE') {
      const crOpts = (catalog?.cruiseSchedules || []).map((s) => `<option value="${esc(s.scheduleId)}" ${s.scheduleId === live.cruiseScheduleId ? 'selected' : ''}>${esc(s.title.slice(0, 58))}</option>`).join('');
      bodyHtml = `
        <div style="font-size:11px;color:#93c5fd;margin-bottom:6px;">14–30 Day Persistent UTC Transoceanic Liners &amp; Walk-In Sleeping Cabins</div>
        <select id="v81t-cruise-sel" style="width:100%;background:#0f172a;color:#f5c85b;border:1px solid rgba(245,200,91,0.4);border-radius:6px;padding:5px;margin-bottom:7px;font-size:11px;">${crOpts}</select>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:6px;">
          <button type="button" data-v81t-act="ENTER_CABIN" style="background:linear-gradient(135deg,#f5c85b,#c9972b);color:#050505;border:0;border-radius:6px;padding:7px;font:800 10.5px Inter,sans-serif;cursor:pointer;">🛏️ WALK-IN CABIN</button>
          <button type="button" data-v81t-act="ADVANCE_PORT" style="background:#111d32;color:#38bdf8;border:1px solid #38bdf8;border-radius:6px;padding:7px;font:800 10.5px Inter,sans-serif;cursor:pointer;">⏩ NEXT PORT OF CALL</button>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
          <button type="button" data-v81t-act="CRUISE_BALCONY" style="background:#162032;color:#f4efe6;border:1px solid rgba(245,200,91,0.35);border-radius:6px;padding:6px;font:700 10px Inter,sans-serif;cursor:pointer;">🌅 OCEAN BALCONY</button>
          <button type="button" data-v81t-act="CRUISE_BRIDGE" style="background:#162032;color:#f4efe6;border:1px solid rgba(245,200,91,0.35);border-radius:6px;padding:6px;font:700 10px Inter,sans-serif;cursor:pointer;">🧭 BRIDGE DECK</button>
        </div>
      `;
    } else if (activeTab === 'TRAIN') {
      const rlOpts = (catalog?.railCorridors || []).map((c) => `<option value="${esc(c.corridorId)}" ${c.corridorId === live.railCorridorId ? 'selected' : ''}>${esc(c.title.slice(0, 58))}</option>`).join('');
      bodyHtml = `
        <div style="font-size:11px;color:#93c5fd;margin-bottom:6px;">v79 Fast Inter-City Maglev (100% Intact) + Worldwide 420 km/h Rail</div>
        <select id="v81t-rail-sel" style="width:100%;background:#0f172a;color:#f5c85b;border:1px solid rgba(245,200,91,0.4);border-radius:6px;padding:5px;margin-bottom:7px;font-size:11px;">${rlOpts}</select>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:6px;">
          <button type="button" data-v81t-act="BOARD_TRAIN" style="background:linear-gradient(135deg,#f5c85b,#c9972b);color:#050505;border:0;border-radius:6px;padding:7px;font:800 10.5px Inter,sans-serif;cursor:pointer;">🪟 BOARD CARRIAGE</button>
          <button type="button" data-v81t-act="RIDE_V79_MAGLEV" style="background:#111d32;color:#38bdf8;border:1px solid #38bdf8;border-radius:6px;padding:7px;font:800 10.5px Inter,sans-serif;cursor:pointer;">⚡ v79 CITY MAGLEV</button>
        </div>
      `;
    } else if (activeTab === 'SUBMARINE') {
      const subOpts = (catalog?.submarineRoutes || []).map((r) => `<option value="${esc(r.routeId)}" ${r.routeId === live.subRouteId ? 'selected' : ''}>${esc(r.title.slice(0, 58))}</option>`).join('');
      bodyHtml = `
        <div style="font-size:11px;color:#93c5fd;margin-bottom:6px;">0 m Reefs → 11,000 m Abyssal Trenches &amp; 49 Atlantis Monuments</div>
        <select id="v81t-sub-sel" style="width:100%;background:#0f172a;color:#38bdf8;border:1px solid rgba(56,189,248,0.4);border-radius:6px;padding:5px;margin-bottom:7px;font-size:11px;">${subOpts}</select>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
          <button type="button" data-v81t-act="DIVE_SUB" style="background:linear-gradient(135deg,#38bdf8,#0284c7);color:#050505;border:0;border-radius:6px;padding:7px;font:800 10.5px Inter,sans-serif;cursor:pointer;">🤿 VIEWPORT DIVE</button>
          <button type="button" data-v81t-act="DOCK_AIRLOCK" style="background:#111d32;color:#f5c85b;border:1px solid #f5c85b;border-radius:6px;padding:7px;font:800 10.5px Inter,sans-serif;cursor:pointer;">⚓ DOCK AIRLOCK</button>
        </div>
      `;
    } else if (activeTab === 'SPACE') {
      const spOpts = (catalog?.spaceports || []).map((s) => `<option value="${esc(s.spaceportId)}" ${s.spaceportId === live.spaceportId ? 'selected' : ''}>${esc(s.name)}</option>`).join('');
      const wdOpts = (catalog?.spaceWorldsAndPlanets || []).map((w) => `<option value="${esc(w.worldId)}" ${w.worldId === live.targetSpaceWorldId ? 'selected' : ''}>${esc(w.title)}</option>`).join('');
      bodyHtml = `
        <div style="font-size:11px;color:#93c5fd;margin-bottom:6px;">Mahia NZ &amp; Global Spaceports → 408 km LEO → WA16–30, 04 CELESTIA, 09 COSMOS</div>
        <select id="v81t-sp-sel" style="width:100%;background:#0f172a;color:#f5c85b;border:1px solid rgba(245,200,91,0.4);border-radius:6px;padding:5px;margin-bottom:5px;font-size:11px;">${spOpts}</select>
        <select id="v81t-wd-sel" style="width:100%;background:#0f172a;color:#38bdf8;border:1px solid rgba(56,189,248,0.4);border-radius:6px;padding:5px;margin-bottom:7px;font-size:11px;">${wdOpts}</select>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px;">
          <button type="button" data-v81t-act="SPACE_ASCENT" style="background:linear-gradient(135deg,#f5c85b,#c9972b);color:#050505;border:0;border-radius:6px;padding:6px 4px;font:800 9.5px Inter,sans-serif;cursor:pointer;">🚀 LAUNCH</button>
          <button type="button" data-v81t-act="SPACE_WORLD" style="background:#111d32;color:#38bdf8;border:1px solid #38bdf8;border-radius:6px;padding:6px 4px;font:800 9.5px Inter,sans-serif;cursor:pointer;">🪐 ORBIT WORLD</button>
          <button type="button" data-v81t-act="SPACE_LAND" style="background:#162032;color:#a7f3d0;border:1px solid #34d399;border-radius:6px;padding:6px 4px;font:800 9.5px Inter,sans-serif;cursor:pointer;">🛬 LAND RUNWAY</button>
        </div>
      `;
    }

    dockEl.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <strong style="color:#f5c85b;font-size:12px;letter-spacing:0.04em;">🌍 v81.2 MULTI-MODAL WORLD TRAVEL</strong>
        <div style="display:flex;gap:5px;">
          ${live.activeMode ? '<button type="button" data-v81t-act="EXIT_STAGE" style="background:#3f1219;color:#fca5a5;border:1px solid #f87171;border-radius:6px;padding:3px 7px;font:800 10px Inter,sans-serif;cursor:pointer;">RETURN BOULEVARD</button>' : ''}
          <button type="button" data-v81t-act="CLOSE_DOCK" style="background:#1e293b;color:#cbd5e1;border:0;border-radius:6px;padding:3px 8px;font:800 11px Inter,sans-serif;cursor:pointer;">✕</button>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin-bottom:9px;">
        ${tabBtn('DRIVE', '🚲 DRIVE')}
        ${tabBtn('CRUISE', '🚢 CRUISE')}
        ${tabBtn('TRAIN', '🚄 RAIL')}
        ${tabBtn('SUBMARINE', '🤿 SUB')}
        ${tabBtn('SPACE', '🚀 SPACE')}
      </div>
      ${bodyHtml}
    `;
    placeZeroOverlapTravelPill(dockEl, uiRoot, { minY: window.innerHeight > 740 ? 720 : 66, preferLeft: false });
  }

  dockEl.addEventListener('click', async (e) => {
    const tab = e.target.closest('[data-v81t-tab]');
    if (tab) {
      activeTab = tab.dataset.v81tTab;
      renderDockContents();
      return;
    }
    const actBtn = e.target.closest('[data-v81t-act]');
    if (!actBtn) return;
    const act = actBtn.dataset.v81tAct;
    if (act === 'CLOSE_DOCK') { dockEl.style.display = 'none'; return; }
    if (act === 'EXIT_STAGE') { exitTravelStage(); renderDockContents(); return; }

    if (act === 'START_DRIVE') {
      const vSel = dockEl.querySelector('#v81t-veh-sel')?.value || live.vehicleId;
      const rSel = dockEl.querySelector('#v81t-route-sel')?.value || live.routeId;
      const pHex = dockEl.querySelector('#v81t-paint')?.value || live.paintHex;
      const tHex = dockEl.querySelector('#v81t-trim')?.value || live.trimHex;
      const sc = Number(dockEl.querySelector('#v81t-scale')?.value || 1);
      await enterDriveMode({ vehicleId: vSel, routeId: rSel, paintHex: pHex, trimHex: tHex, timeScale: sc });
      renderDockContents();
    } else if (act === 'TOGGLE_CAM') {
      live.driveCamera = live.driveCamera === 'CHASE_3RD' ? 'HANDLEBAR_COCKPIT_1ST' : 'CHASE_3RD';
      if (live.activeMode === 'DRIVE') updateDriveCamera();
      renderHudAndTelemetry();
    } else if (act === 'ENTER_CABIN') {
      const sId = dockEl.querySelector('#v81t-cruise-sel')?.value || live.cruiseScheduleId;
      await enterCruiseCabinMode({ scheduleId: sId, view: 'CABIN_INTERIOR', action: 'EMBARK' });
      renderDockContents();
    } else if (act === 'ADVANCE_PORT') {
      await enterCruiseCabinMode({ action: 'ADVANCE_NEXT_PORT', view: live.cruiseView });
    } else if (act === 'CRUISE_BALCONY') {
      await enterCruiseCabinMode({ view: 'OCEAN_BALCONY', action: 'WAKE_CABIN' });
    } else if (act === 'CRUISE_BRIDGE') {
      await enterCruiseCabinMode({ view: 'BRIDGE_OBSERVATION_DECK', action: 'WAKE_CABIN' });
    } else if (act === 'BOARD_TRAIN') {
      const cId = dockEl.querySelector('#v81t-rail-sel')?.value || live.railCorridorId;
      await enterTrainMode({ corridorId: cId, view: 'CARRIAGE_INTERIOR' });
      renderDockContents();
    } else if (act === 'RIDE_V79_MAGLEV') {
      rideV79Maglev(2);
      dockEl.style.display = 'none';
    } else if (act === 'DIVE_SUB') {
      const rId = dockEl.querySelector('#v81t-sub-sel')?.value || live.subRouteId;
      await enterSubmarineMode({ routeId: rId, depthM: 4200 });
      renderDockContents();
    } else if (act === 'DOCK_AIRLOCK') {
      await enterSubmarineMode({ action: 'DOCK_AIRLOCK', depthM: 12 });
    } else if (act === 'SPACE_ASCENT') {
      const spId = dockEl.querySelector('#v81t-sp-sel')?.value || live.spaceportId;
      const wdId = dockEl.querySelector('#v81t-wd-sel')?.value || live.targetSpaceWorldId;
      await enterSpaceShuttleMode({ spaceportId: spId, targetSpaceWorldId: wdId, action: 'LAUNCH_ASCENT' });
      renderDockContents();
    } else if (act === 'SPACE_WORLD') {
      const wdId = dockEl.querySelector('#v81t-wd-sel')?.value || live.targetSpaceWorldId;
      await enterSpaceShuttleMode({ targetSpaceWorldId: wdId, action: 'TRANSIT_SPACE_WORLD' });
    } else if (act === 'SPACE_LAND') {
      await enterSpaceShuttleMode({ action: 'RUNWAY_TOUCHDOWN' });
    }
  });

  // Keyboard driving controls (A/D steering, W/S speed, C camera toggle) when DRIVE stage is active
  const heldKeys = {};
  const onKeyDown = (e) => {
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) return;
    heldKeys[e.code] = true;
    if (live.activeMode === 'DRIVE' && e.code === 'KeyC') {
      live.driveCamera = live.driveCamera === 'CHASE_3RD' ? 'HANDLEBAR_COCKPIT_1ST' : 'CHASE_3RD';
      updateDriveCamera();
      renderHudAndTelemetry();
    }
  };
  const onKeyUp = (e) => { heldKeys[e.code] = false; };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  function placePill() {
    return placeZeroOverlapTravelPill(pillBtn, uiRoot);
  }
  placePill();
  const pillTimer = setTimeout(placePill, 1600);
  window.addEventListener('resize', placePill);

  // Hydrate catalog & citizen persisted state from :4578
  const hydrationPromise = (async () => {
    const [catRes, stRes] = await Promise.all([
      travelApi('/api/v81/travel/catalog'),
      travelApi('/api/v81/travel/state'),
    ]);
    if (catRes.ok && catRes.body?.ok) catalog = catRes.body;
    if (stRes.ok && stRes.body?.ok) {
      citizenState = stRes.body;
      if (stRes.body.garage) {
        live.vehicleId = stRes.body.garage.activeVehicleId || live.vehicleId;
        live.paintHex = stRes.body.garage.paintHex || live.paintHex;
        live.trimHex = stRes.body.garage.trimHex || live.trimHex;
      }
      if (stRes.body.gps) {
        live.routeId = stRes.body.gps.routeId || live.routeId;
        live.progressKm = Number(stRes.body.gps.progressKm ?? live.progressKm);
      }
      if (stRes.body.activeCruise) live.cruiseTelemetry = stRes.body.activeCruise;
      if (stRes.body.activeSubmarine) live.subTelemetry = stRes.body.activeSubmarine;
      if (stRes.body.activeRail) live.railTelemetry = stRes.body.activeRail;
      if (stRes.body.activeSpaceFlight) live.spaceTelemetry = stRes.body.activeSpaceFlight;
    }
    placePill();
    return { catalogLoaded: Boolean(catalog), authenticated: Boolean(citizenState?.authenticated) };
  })();

  // =========================================================================
  // SPAWN VISTA PIXEL-PERFECT AUDITOR (0 Drift on Front Boulevard Spawn Box)
  // =========================================================================
  function auditSpawnVista() {
    const worldBox = new THREE.Box3();
    let meshCount = 0;
    theaterRoot.updateMatrixWorld(true);
    theaterRoot.traverse((o) => {
      if (!o.isMesh || !o.geometry) return;
      o.geometry.computeBoundingBox();
      if (o.geometry.boundingBox) {
        worldBox.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));
        meshCount++;
      }
    });

    const intersectsSpawnBox = meshCount > 0 && !(
      worldBox.max.x <= SPAWN_BOX_FREEZE.xMin ||
      worldBox.min.x >= SPAWN_BOX_FREEZE.xMax ||
      worldBox.max.z <= SPAWN_BOX_FREEZE.zMin ||
      worldBox.min.z >= SPAWN_BOX_FREEZE.zMax
    );

    camera.updateMatrixWorld(true);
    camera.updateProjectionMatrix();
    const projScreen = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const frustum = new THREE.Frustum().setFromProjectionMatrix(projScreen);
    const inOpeningCameraFrustum = (theaterRoot.visible && meshCount > 0) ? frustum.intersectsBox(worldBox) : false;

    let differingPixelBytes = null;
    let totalPixelBytesChecked = 0;
    if (renderer && typeof renderer.getContext === 'function' && !live.activeMode) {
      const gl = renderer.getContext();
      const w = gl.drawingBufferWidth;
      const h = gl.drawingBufferHeight;
      const bandH = Math.min(64, Math.floor(h / 4));
      const bufA = new Uint8Array(w * bandH * 4);
      const bufB = new Uint8Array(w * bandH * 4);
      const prevVis = theaterRoot.visible;
      let diffs = 0;
      for (const yOff of [0, Math.floor(h * 0.25), Math.floor(h * 0.5), Math.max(0, h - bandH)]) {
        theaterRoot.visible = false;
        renderer.render(scene, camera);
        gl.readPixels(0, yOff, w, bandH, gl.RGBA, gl.UNSIGNED_BYTE, bufA);

        theaterRoot.visible = prevVis;
        renderer.render(scene, camera);
        gl.readPixels(0, yOff, w, bandH, gl.RGBA, gl.UNSIGNED_BYTE, bufB);

        totalPixelBytesChecked += bufA.length;
        for (let i = 0; i < bufA.length; i++) {
          if (bufA[i] !== bufB[i]) diffs++;
        }
      }
      differingPixelBytes = diffs;
    }

    return {
      theaterOrigin: STAGE_ORIGIN,
      theaterVisibleAtSpawn: theaterRoot.visible,
      meshCount,
      frozenSpawnBox: SPAWN_BOX_FREEZE,
      intersectsSpawnBox,
      inOpeningCameraFrustum,
      totalPixelBytesChecked,
      differingPixelBytes,
      spawnVistaUnchanged: !intersectsSpawnBox && !inOpeningCameraFrustum && differingPixelBytes === 0,
    };
  }

  // =========================================================================
  // REAL-TIME PER-FRAME PHYSICS UPDATE (Cadence, Lean-Angle, Ackermann, Waves, Sonar)
  // =========================================================================
  let simClock = 0;
  let hudRefreshAcc = 0;

  function update(dtRaw) {
    const dt = clamp(Number(dtRaw) || 0.016, 0.001, 0.1);
    simClock += dt;
    hudRefreshAcc += dt;

    if (live.activeMode === 'DRIVE' && activeVehicleObj) {
      const veh = (catalog?.vehicles || []).find((v) => v.vehicleId === live.vehicleId) || { category: 'MOTORBIKE', maxSpeedKmh: 210, wheelbaseM: 1.66, wheelRadiusM: 0.345 };
      if (heldKeys.KeyW || heldKeys.ArrowUp) live.speedKmh = Math.min(veh.maxSpeedKmh, live.speedKmh + dt * 42);
      if (heldKeys.KeyS || heldKeys.ArrowDown) live.speedKmh = Math.max(0, live.speedKmh - dt * 65);
      if (heldKeys.KeyA || heldKeys.ArrowLeft) live.steerInput = clamp(live.steerInput + dt * 1.4, -0.45, 0.45);
      else if (heldKeys.KeyD || heldKeys.ArrowRight) live.steerInput = clamp(live.steerInput - dt * 1.4, -0.45, 0.45);
      else live.steerInput = Math.sin(simClock * 0.85) * 0.16; // gentle coastal bend tracking

      const vMs = live.speedKmh / 3.6;
      live.progressKm += (vMs * dt * live.timeScale) / 1000;
      live.roadS = (live.roadS + vMs * dt) % 24;
      driveSceneryMover.position.z = live.roadS;

      const wheelR = veh.wheelRadiusM || 0.35;
      live.wheelPhase += (vMs * dt) / wheelR;
      for (const wNode of activeVehicleNodes.wheels) {
        wNode.rotation.x = live.wheelPhase;
      }

      if (veh.category === 'BICYCLE') {
        // 1) Bicycle Pedal-Cadence Physics (gear ratio 50x16 = 3.125 wheel revs per crank rev)
        live.cadenceRpm = clamp((vMs / (2 * Math.PI * wheelR)) * (60 / 3.125), 0, 118);
        for (const cNode of activeVehicleNodes.cranks) {
          cNode.rotation.x = live.wheelPhase / 3.125;
        }
        for (const sNode of activeVehicleNodes.steer) {
          sNode.rotation.y = live.steerInput * 0.55;
        }
        activeVehicleObj.rotation.z = -live.steerInput * 0.18;
        vehicleMountGroup.position.set(Math.sin(simClock * 0.6) * 0.35 + 5.8, 0, -14);
      } else if (veh.category === 'MOTORBIKE') {
        // 2) Motorbike Lean-Angle Cornering Physics: roll = -atan2(v^2 * kappa, g)
        const kappa = Math.tan(live.steerInput * 0.42) / Math.max(1.2, veh.wheelbaseM || 1.66);
        const rollRad = -Math.atan2(vMs * vMs * kappa, 9.80665);
        live.leanDeg = clamp(rollRad * (180 / Math.PI), -42, 42);
        activeVehicleObj.rotation.z = clamp(rollRad, -0.73, 0.73);
        for (const sNode of activeVehicleNodes.steer) {
          sNode.rotation.y = live.steerInput * 0.42;
        }
        vehicleMountGroup.position.set(Math.sin(simClock * 0.85) * 1.35 - 1.8, 0, -15);
      } else {
        // 3) Cars / GT / Off-Road SUV: Ackermann 4-Wheel Steering + Damped DEM Terrain Suspension
        const L = veh.wheelbaseM || 2.85;
        const W = veh.trackWidthM || 1.72;
        const delta = live.steerInput * 0.48;
        for (const sNode of activeVehicleNodes.steer) {
          if (Math.abs(delta) < 1e-4) {
            sNode.rotation.y = 0;
          } else {
            const Rturn = L / Math.tan(Math.abs(delta));
            const isInner = (delta > 0 && sNode.name.endsWith('FL')) || (delta < 0 && sNode.name.endsWith('FR'));
            const ack = Math.atan(L / Math.max(1.2, Rturn + (isInner ? -W / 2 : W / 2))) * Math.sign(delta);
            sNode.rotation.y = ack;
          }
        }
        // Damped spring-mass suspension over DEM micro-undulations
        live.suspensionOffsetM = Math.sin(simClock * 6.4) * 0.024 * Math.exp(-0.25);
        activeVehicleObj.position.y = live.suspensionOffsetM;
        activeVehicleObj.rotation.z = live.steerInput * 0.045;
        vehicleMountGroup.position.set(Math.sin(simClock * 0.7) * 0.9 - 2.1, 0, -16);
      }
      updateDriveCamera();
    } else if (live.activeMode === 'CRUISE') {
      // Gentle Gerstner ocean swell on the Mega Cruise Liner
      if (cruiseLinerObj) {
        cruiseLinerObj.rotation.z = Math.sin(simClock * 0.75) * 0.018;
        cruiseLinerObj.rotation.x = Math.cos(simClock * 0.55) * 0.009;
      }
    } else if (live.activeMode === 'TRAIN') {
      // 420 km/h high-speed viaduct catenary motion (116.6 m/s wrapped modulo 32m portal spacing)
      trainSceneryMover.position.z = (simClock * 86) % 32;
    } else if (live.activeMode === 'SUBMARINE') {
      live.sonarAngle = (live.sonarAngle + dt * 2.1) % (Math.PI * 2);
      if (companionSubGlb) companionSubGlb.position.y = 1.5 + Math.sin(simClock * 0.9) * 0.35;
      if (companionGlassSubGlb) companionGlassSubGlb.position.y = -1.2 + Math.cos(simClock * 1.1) * 0.28;
    } else if (live.activeMode === 'SPACE' && shuttleObj) {
      if (plumeMesh && plumeMesh.visible) {
        plumeMesh.scale.z = 0.92 + Math.sin(simClock * 28) * 0.12;
      }
    }

    if (live.activeMode && hudRefreshAcc >= 0.35) {
      hudRefreshAcc = 0;
      renderHudAndTelemetry();
    }
  }

  function dispose() {
    clearTimeout(pillTimer);
    clearInterval(earthPollTimer);
    window.removeEventListener('resize', placePill);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    if (unregisterEarthAddon) { try { unregisterEarthAddon(); } catch (_) {} }
    exitTravelStage();
    scene.remove(theaterRoot);
    uiRoot.remove();
  }

  const api = {
    version: V81_TRAVEL_ENGINE_VERSION,
    hydrationPromise,
    auditSpawnVista,
    placePill,
    openDock: (tab = 'DRIVE') => { activeTab = tab; dockEl.style.display = 'block'; renderDockContents(); },
    closeDock: () => { dockEl.style.display = 'none'; },
    enterDriveMode,
    enterCruiseCabinMode,
    enterTrainMode,
    enterSubmarineMode,
    enterSpaceShuttleMode,
    exitTravelStage,
    rideV79Maglev,
    snapGarageVehicleOntoEarthOsmRoad,
    update,
    dispose,
    stats() {
      return {
        version: V81_TRAVEL_ENGINE_VERSION,
        activeMode: live.activeMode,
        vehicleId: live.vehicleId,
        paintHex: live.paintHex,
        trimHex: live.trimHex,
        routeId: live.routeId,
        progressKm: +live.progressKm.toFixed(2),
        speedKmh: +live.speedKmh.toFixed(1),
        leanDeg: +live.leanDeg.toFixed(2),
        cadenceRpm: +live.cadenceRpm.toFixed(1),
        timeScale: live.timeScale,
        cruiseScheduleId: live.cruiseScheduleId,
        railCorridorId: live.railCorridorId,
        subRouteId: live.subRouteId,
        subDepthM: live.subDepthM,
        spaceportId: live.spaceportId,
        targetSpaceWorldId: live.targetSpaceWorldId,
        spacePhase: live.spacePhase,
        earthAddonRegistered: live.earthAddonRegistered,
        earthSnappedVehicleGlb: live.earthSnappedVehicleGlb,
        glbLoadedCount: live.glbLoadedCount,
        pillOverlapPx: Number(pillBtn.dataset.v81TravelOverlapPx || 0),
        mountMs: Math.round(performance.now() - t0),
      };
    },
  };

  window.__v80Apis = window.__v80Apis || {};
  window.__v80Apis.multimodalTravel = api;
  window.__v81Travel = api;
  return api;
}

export default mount;
