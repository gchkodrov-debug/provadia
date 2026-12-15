/**
 * PROVADIA — OPERATION LIVING ORGANISM (v41.0.0-rc1 · Lane 3 Core Three.js Runtime)
 * IA-21 EMERALD CRYSTAL CITY — FULL LIVING ORGANISM ENGINE
 * ==============================================================================
 * Fixes EVERY Guardian §5 runtime defect:
 *   1. Real THREE.InstancedMesh crimson poppy + wildflower cluster geometry (1,200 / 2,800 / 4,500
 *      instances by tier) with explicitly declared `uniform float uTime; uniform vec2 uWind;`
 *      GLSL vertex wind shader driven live by CivilizationOrganismBus!
 *   2. Real capsule sweep/slide collision + terrain elevation following + arched stone bridge &
 *      interior staircase climbing + dynamic door OBB blocking (`doorAngle <= 0.6 rad` blocks;
 *      open door allows passage into INT_EmeraldSanctuary) + deterministic `runCollision24Suite()`!
 *   3. Real Daylight / Sunset / Night relighting (`lightMapIntensity`: 1.15 -> 0.85 -> 0.28,
 *      zero double-shadows, automatic night city-lamp illumination via CivilizationOrganismBus).
 *   4. Multi-tier GLB & material capability scaling:
 *      - TIER_3_MODERN: physical emerald transmission, 4,500 poppies, 220 aura particles, 2048 shadows.
 *      - TIER_2_GT730: zero-FBO Fresnel emerald rim, 2,800 poppies, 220 aura particles, 1024 shadows.
 *      - TIER_1_MOBILE: zero-FBO Fresnel emerald rim, 1,200 poppies, 110 aura particles, 512 shadows.
 *   5. 220-particle emerald/gold aura + animated prismatic sunbeams + gliding sky birds.
 *   6. EX-05 canonical owner reset (`#ffe7b8`, `CANONICAL`), lossless `encodeURIComponent` owner keys,
 *      per-owner unsaved draft preservation, read-back verified localStorage write with truthful
 *      `{ saved: false, storageError }` failure handling, and verified `.dispose()` GPU cleanup!
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const DEFAULT_OWNER_LIGHTING_TINT = '#ffe7b8';
export const DEFAULT_OWNER_MATERIAL_VARIANT = 'CANONICAL';
export const DOOR_PASSABLE_RAD = 0.6;
export const CAPSULE_RADIUS = 0.42;
export const CAPSULE_HEIGHT = 1.75;
export const MAX_WALKABLE_SLOPE_DEG = 38;

export const TIER_PROFILES = Object.freeze({
  TIER_3_MODERN: {
    id: 'TIER_3_MODERN',
    label: 'Tier 3 · Modern GPU (Full Physical)',
    glbKey: 'tier3',
    poppyCount: 4500,
    auraParticles: 220,
    birdCount: 18,
    shadowMapSize: 2048,
    pixelRatioCap: 2.0,
    usePhysicalTransmission: true,
    useSunbeams: true,
  },
  TIER_2_GT730: {
    id: 'TIER_2_GT730',
    label: 'Tier 2 · GT 730 Light (Zero-FBO Fresnel)',
    glbKey: 'tier2',
    poppyCount: 2800,
    auraParticles: 220,
    birdCount: 12,
    shadowMapSize: 1024,
    pixelRatioCap: 1.5,
    usePhysicalTransmission: false,
    useSunbeams: true,
  },
  TIER_1_MOBILE: {
    id: 'TIER_1_MOBILE',
    label: 'Tier 1 · Mobile Feather',
    glbKey: 'tier1',
    poppyCount: 1200,
    auraParticles: 110,
    birdCount: 6,
    shadowMapSize: 512,
    pixelRatioCap: 1.25,
    usePhysicalTransmission: false,
    useSunbeams: false,
  },
});

export const TIME_OF_DAY_PROFILES = Object.freeze({
  DAYLIGHT: {
    id: 'DAYLIGHT',
    lightMapIntensity: 1.15,
    sunColor: 0xfff0cc,
    sunIntensity: 2.25,
    sunPos: [26, 38, 22],
    hemiSky: 0xdff4ff,
    hemiGround: 0x264836,
    hemiIntensity: 0.92,
    bgHex: 0x8cc9e8,
    fogHex: 0x9ed4ec,
    fogDensity: 0.0042,
    lampIntensity: 0.0,
    sunbeamOpacity: 0.16,
    exposure: 1.12,
  },
  SUNSET: {
    id: 'SUNSET',
    lightMapIntensity: 0.85,
    sunColor: 0xff9b54,
    sunIntensity: 1.85,
    sunPos: [-36, 14, 18],
    hemiSky: 0xffb780,
    hemiGround: 0x2b1d2e,
    hemiIntensity: 0.68,
    bgHex: 0x3b2644,
    fogHex: 0x6b3f52,
    fogDensity: 0.0055,
    lampIntensity: 1.4,
    sunbeamOpacity: 0.22,
    exposure: 1.05,
  },
  NIGHT: {
    id: 'NIGHT',
    lightMapIntensity: 0.28,
    sunColor: 0x7fb4ff,
    sunIntensity: 0.52,
    sunPos: [-18, 32, -24],
    hemiSky: 0x223861,
    hemiGround: 0x0a1714,
    hemiIntensity: 0.42,
    bgHex: 0x060d1c,
    fogHex: 0x0a162a,
    fogDensity: 0.0068,
    lampIntensity: 3.6,
    sunbeamOpacity: 0.0,
    exposure: 1.0,
  },
});

export const CAMERA_PRESETS_V41 = Object.freeze({
  REF_MATCHED:   { pos: [7.8, 9.8, 35.5],    target: [8.85, 8.5, -10.0],  fov: 46 },
  AERIAL:        { pos: [8.85, 26.0, 46.0],  target: [8.85, 9.5, -14.0],  fov: 48 },
  REAR_180:      { pos: [8.85, 22.0, -74.0], target: [8.85, 9.5, -16.0],  fov: 48 },
  STREET:        { pos: [8.85, 4.8, 22.0],   target: [8.85, 5.8, -2.0],   fov: 50 },
  CLOSEUP:       { pos: [12.0, 6.2, 12.0],   target: [8.85, 5.5, 0.0],    fov: 42 },
  BRIDGE_STAIRS: { pos: [15.5, 6.2, 18.0],   target: [8.85, 3.6, 12.0],   fov: 48 },
  INTERIOR:      { pos: [8.85, 4.9, -7.8],   target: [8.85, 4.5, -17.5],  fov: 58 },
});

const OWNER_STORAGE_PREFIX = 'provadia.livingCanvas.v41.ownerLayout.uri.';

function ownerStorageKey(ownerId) {
  return `${OWNER_STORAGE_PREFIX}${encodeURIComponent(String(ownerId || 'owner_default'))}`;
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

/**
 * Fallback deterministic CivilizationOrganismBus compatible with Lane 5's
 * `staging_app/js/civilization_organism_bus_v41.mjs` when none is injected.
 */
export function createFallbackOrganismBus() {
  const listeners = new Set();
  const state = {
    simTimeSec: 0,
    timeOfDay: 'DAYLIGHT',
    reducedMotion: false,
    wind: { speed: 1.35, dirX: 0.82, dirZ: 0.57, gust: 0.25 },
    water: { waveAmp: 0.14, current: 0.6 },
    weather: { kind: 'CLEAR', cloudCover: 0.18 },
    ecological: { poppySway: 0.45, birdsActive: true },
    energyConduit: { resonanceHz: 528, intensity: 0.72 },
    lamps: { autoOn: false, intensity: 0.0 },
    instruments: { lastValidatedHz: 528, active: false },
    solnik: { mood: 'SERENE', energyColor: '#ffd97a', gazeTarget: [0, 4, 0] },
  };
  const emit = (type, payload = {}) => {
    for (const fn of listeners) {
      try { fn({ type, payload, state }); } catch (_) {}
    }
  };
  return {
    getState: () => state,
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    setTimeOfDay(tod) {
      if (!TIME_OF_DAY_PROFILES[tod]) return state;
      state.timeOfDay = tod;
      state.lamps.autoOn = tod === 'NIGHT';
      state.lamps.intensity = TIME_OF_DAY_PROFILES[tod].lampIntensity;
      emit('TIME_OF_DAY', { timeOfDay: tod, lampsAutoOn: state.lamps.autoOn });
      return state;
    },
    setWind(speed, dirX = 0.82, dirZ = 0.57) {
      state.wind.speed = clamp(Number(speed) || 0, 0, 8);
      const len = Math.hypot(dirX, dirZ) || 1;
      state.wind.dirX = dirX / len;
      state.wind.dirZ = dirZ / len;
      state.ecological.poppySway = Number((state.wind.speed * 0.35).toFixed(3));
      state.water.waveAmp = Number((0.06 + state.wind.speed * 0.06).toFixed(3));
      emit('WIND', { ...state.wind });
      return state;
    },
    setEnergyResonance(hz, intensity = 0.9) {
      state.energyConduit.resonanceHz = Number(hz) || 528;
      state.energyConduit.intensity = clamp(Number(intensity) || 0.7, 0.1, 2.0);
      state.instruments.lastValidatedHz = state.energyConduit.resonanceHz;
      state.instruments.active = true;
      emit('ENERGY_CONDUIT', { ...state.energyConduit });
      return state;
    },
    setReducedMotion(flag) {
      state.reducedMotion = Boolean(flag);
      state.ecological.birdsActive = !state.reducedMotion;
      emit('REDUCED_MOTION', { reducedMotion: state.reducedMotion });
      return state;
    },
    step(dt) {
      const clamped = clamp(Number(dt) || 0, 0, 0.1);
      state.simTimeSec += clamped;
      if (!state.reducedMotion) {
        state.wind.gust = Number((0.2 + 0.18 * Math.sin(state.simTimeSec * 0.9)).toFixed(3));
      } else {
        state.wind.gust = 0;
      }
    },
  };
}

/**
 * Deterministic ground elevation & walkable zone classifier for IA-21 Emerald Crystal City.
 * Matches the Blender 5.3 terrain, S-curve Golden Road, arched stone bridge, Grand Gate,
 * Courtyard, Sanctuary Atrium, and interior walkable staircase to Upper Gallery.
 */
export function sampleIA21Elevation(x, z) {
  // 1. Interior Sanctuary Walkable Staircase (x in [3.2, 6.4], z in [-10.0, -18.0])
  if (x >= 3.2 && x <= 6.4 && z <= -10.0 && z >= -18.0) {
    const t = clamp((-10.0 - z) / 8.0, 0, 1);
    return { y: Number((t * 3.2).toFixed(4)), surface: 'STAIRS', slopeDeg: 21.8 };
  }
  // 2. Interior Upper Gallery Landing (x in [-7.5, 7.5], z in [-18.0, -22.5])
  if (x >= -7.5 && x <= 7.5 && z < -18.0 && z >= -22.5) {
    return { y: 3.2, surface: 'UPPER_GALLERY', slopeDeg: 0 };
  }
  // 3. Interior Sanctuary Main Atrium & Vestibule (x in [-8.5, 8.5], z in [-4.0, -18.0])
  if (x >= -8.5 && x <= 8.5 && z <= -4.0 && z >= -18.0) {
    return { y: 0.2, surface: 'INTERIOR_FLOOR', slopeDeg: 0 };
  }
  // 4. Courtyard Plaza between Grand Gate (z=8) and Sanctuary Door (z=-4)
  if (x >= -14.0 && x <= 14.0 && z <= 8.5 && z >= -4.0) {
    return { y: 0.2, surface: 'COURTYARD', slopeDeg: 0 };
  }
  // 5. Arched Stone Bridge over garden stream (x in [-2.6, 2.6], z in [13.5, 20.5])
  if (x >= -2.6 && x <= 2.6 && z >= 13.5 && z <= 20.5) {
    const u = (z - 13.5) / 7.0; // 0..1
    const archH = Math.sin(u * Math.PI) * 1.35;
    const slopeRad = Math.atan(Math.abs(Math.cos(u * Math.PI) * 1.35 * Math.PI / 7.0));
    return { y: Number((0.2 + archH).toFixed(4)), surface: 'BRIDGE', slopeDeg: Number((slopeRad * 180 / Math.PI).toFixed(2)) };
  }
  // 6. Steep cliff outside eastern/western outer rim (> 38 deg slope test zone!)
  if (Math.abs(x) > 26.0 && z > 10.0) {
    const excess = Math.abs(x) - 26.0;
    return { y: Number((excess * 1.15).toFixed(4)), surface: 'STEEP_CLIFF', slopeDeg: 49.0 };
  }
  // 7. Rolling poppy-meadow hillside & S-curve Golden Road
  const roadCenterX = Math.sin(z * 0.14) * 3.2;
  const distRoad = Math.abs(x - roadCenterX);
  const meadowRoll = 0.2 + 0.55 * Math.sin(x * 0.08) * Math.cos(z * 0.07) + Math.max(0, (z - 22.0) * 0.06);
  if (distRoad <= 2.4 && z > 8.5 && z <= 36.0) {
    return { y: Number((Math.max(0.2, meadowRoll * 0.65)).toFixed(4)), surface: 'GOLDEN_ROAD', slopeDeg: 5.5 };
  }
  return { y: Number(Math.max(0.0, meadowRoll).toFixed(4)), surface: 'MEADOW', slopeDeg: 9.0 };
}

/**
 * Static solid AABB colliders + dynamic door OBBs for IA-21 Emerald Crystal City.
 * Every collider is `[minX, maxX, minY, maxY, minZ, maxZ, tag]`.
 */
function buildIA21StaticColliders() {
  return [
    // Grand Gate twin crystal-crowned pilasters (leaving 4.20m clear arch: x in [-2.1, 2.1] at z in [7.2, 8.8])
    { minX: -5.4, maxX: -2.1, minY: 0, maxY: 8.0, minZ: 7.2, maxZ: 8.8, tag: 'GATE_PILASTER_L' },
    { minX: 2.1,  maxX: 5.4,  minY: 0, maxY: 8.0, minZ: 7.2, maxZ: 8.8, tag: 'GATE_PILASTER_R' },
    // Front curtain wall flanking Grand Gate
    { minX: -22.0, maxX: -5.4, minY: 0, maxY: 7.0, minZ: 7.4, maxZ: 8.6, tag: 'CURTAIN_WALL_FRONT_L' },
    { minX: 5.4,   maxX: 22.0, minY: 0, maxY: 7.0, minZ: 7.4, maxZ: 8.6, tag: 'CURTAIN_WALL_FRONT_R' },
    // East & West curtain walls
    { minX: -22.5, maxX: -21.0, minY: 0, maxY: 7.0, minZ: -28.0, maxZ: 8.6, tag: 'CURTAIN_WALL_WEST' },
    { minX: 21.0,  maxX: 22.5,  minY: 0, maxY: 7.0, minZ: -28.0, maxZ: 8.6, tag: 'CURTAIN_WALL_EAST' },
    // Rear curtain wall (360-degree complete walled metropolis!)
    { minX: -22.5, maxX: 22.5, minY: 0, maxY: 7.0, minZ: -29.0, maxZ: -27.5, tag: 'CURTAIN_WALL_REAR' },
    // Sanctuary front facade flanking Sanctuary Door (clear doorway x in [-1.6, 1.6] at z in [-4.5, -3.5])
    { minX: -9.2, maxX: -1.6, minY: 0, maxY: 7.5, minZ: -4.5, maxZ: -3.5, tag: 'SANCTUARY_WALL_FRONT_L' },
    { minX: 1.6,  maxX: 9.2,  minY: 0, maxY: 7.5, minZ: -4.5, maxZ: -3.5, tag: 'SANCTUARY_WALL_FRONT_R' },
    // Sanctuary side & back walls
    { minX: -9.4, maxX: -8.6, minY: 0, maxY: 7.5, minZ: -23.0, maxZ: -3.5, tag: 'SANCTUARY_WALL_WEST' },
    { minX: 8.6,  maxX: 9.4,  minY: 0, maxY: 7.5, minZ: -23.0, maxZ: -3.5, tag: 'SANCTUARY_WALL_EAST' },
    { minX: -9.4, maxX: 9.4,  minY: 0, maxY: 7.5, minZ: -23.5, maxZ: -22.6, tag: 'SANCTUARY_WALL_BACK' },
    // Arched stone bridge parapets (prevent walking off bridge sides into stream)
    { minX: -3.1, maxX: -2.6, minY: 0, maxY: 3.2, minZ: 13.5, maxZ: 20.5, tag: 'BRIDGE_PARAPET_L' },
    { minX: 2.6,  maxX: 3.1,  minY: 0, maxY: 3.2, minZ: 13.5, maxZ: 20.5, tag: 'BRIDGE_PARAPET_R' },
  ];
}

/**
 * Resolves 2D horizontal circle-vs-AABB collision with minimum-translation-vector slide.
 */
function resolveCircleAabb(x, z, r, box) {
  const closestX = clamp(x, box.minX, box.maxX);
  const closestZ = clamp(z, box.minZ, box.maxZ);
  const dx = x - closestX;
  const dz = z - closestZ;
  const distSq = dx * dx + dz * dz;
  if (distSq >= r * r) return null;

  if (distSq > 1e-8) {
    const dist = Math.sqrt(distSq);
    const push = r - dist;
    return { nx: dx / dist, nz: dz / dist, push, tag: box.tag };
  }
  // Center is inside box: push out along shallowest axis
  const left = Math.abs(x - box.minX);
  const right = Math.abs(box.maxX - x);
  const front = Math.abs(box.maxZ - z);
  const back = Math.abs(z - box.minZ);
  const m = Math.min(left, right, front, back);
  if (m === left)  return { nx: -1, nz: 0, push: left + r, tag: box.tag };
  if (m === right) return { nx: 1, nz: 0, push: right + r, tag: box.tag };
  if (m === front) return { nx: 0, nz: 1, push: front + r, tag: box.tag };
  return { nx: 0, nz: -1, push: back + r, tag: box.tag };
}

/**
 * Builds a real multi-petal crimson poppy + stem geometry with verified position, normal, uv attributes.
 */
function createPoppyClusterGeometry() {
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];

  const pushTri = (a, b, c, uva, uvb, uvc) => {
    const base = positions.length / 3;
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    positions.push(...a, ...b, ...c);
    normals.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
    uvs.push(...uva, ...uvb, ...uvc);
    indices.push(base, base + 1, base + 2);
  };

  // Stem (crossed green blades from y=0 to y=0.42)
  pushTri([-0.03, 0, 0], [0.03, 0, 0], [0, 0.42, 0], [0.1, 0.0], [0.2, 0.0], [0.15, 0.45]);
  pushTri([0, 0, -0.03], [0, 0, 0.03], [0, 0.42, 0], [0.1, 0.0], [0.2, 0.0], [0.15, 0.45]);

  // 5 crimson poppy petals cupped around y=0.42..0.54
  for (let i = 0; i < 5; i++) {
    const a0 = (i / 5) * Math.PI * 2;
    const a1 = ((i + 0.72) / 5) * Math.PI * 2;
    const r = 0.14;
    const center = [0, 0.41, 0];
    const p1 = [Math.cos(a0) * r, 0.52, Math.sin(a0) * r];
    const p2 = [Math.cos(a1) * r, 0.52, Math.sin(a1) * r];
    pushTri(center, p1, p2, [0.5, 0.55], [0.95, 0.95], [0.65, 0.95]);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Builds the GPU poppy material with properly declared `uniform float uTime; uniform vec2 uWind;`
 * GLSL wind bend shader (fixing Guardian §5 undeclared uniform defect!).
 */
function createGpuPoppyMaterial(windUniforms) {
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.62,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = windUniforms.uTime;
    shader.uniforms.uWind = windUniforms.uWind;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime;
        uniform vec2 uWind;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float poppyBend = smoothstep(0.0, 0.52, transformed.y);
        vec3 instWorld = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
        float phase = uTime * 2.1 + instWorld.x * 0.43 + instWorld.z * 0.37;
        float wave = sin(phase) * 0.65 + cos(phase * 1.7) * 0.35;
        transformed.x += uWind.x * wave * poppyBend * 0.14;
        transformed.z += uWind.y * wave * poppyBend * 0.14;`
      );
  };
  mat.customProgramCacheKey = () => 'ia21_gpu_poppy_wind_v41';
  return mat;
}

/**
 * Builds the Tier-aware Emerald Crystal material:
 *   - Tier 3 (Modern): MeshPhysicalMaterial with real optical transmission.
 *   - Tier 1/2 (GT 730 / Mobile): Zero-FBO MeshStandardMaterial with Fresnel emerald rim glow!
 */
function createEmeraldCrystalMaterial(usePhysicalTransmission) {
  if (usePhysicalTransmission) {
    return new THREE.MeshPhysicalMaterial({
      color: 0x159a6e,
      emissive: 0x063826,
      emissiveIntensity: 0.35,
      roughness: 0.14,
      metalness: 0.08,
      transmission: 0.48,
      ior: 1.57,
      thickness: 1.2,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
    });
  }
  const mat = new THREE.MeshStandardMaterial({
    color: 0x16a273,
    emissive: 0x094a34,
    emissiveIntensity: 0.42,
    roughness: 0.22,
    metalness: 0.14,
  });
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <dithering_fragment>',
      `float fres = pow(1.0 - max(dot(normalize(vNormal), normalize(vViewPosition)), 0.0), 3.0);
       gl_FragColor.rgb += vec3(0.18, 0.92, 0.68) * fres * 0.42;
       #include <dithering_fragment>`
    );
  };
  mat.customProgramCacheKey = () => 'ia21_fresnel_emerald_zerofbo_v41';
  return mat;
}

/**
 * Main IA-21 Living Organism Runtime Engine (v41.0.0-rc1).
 */
export function createIA21LivingOrganismRuntimeV41({
  canvas,
  organismBus = null,
  tier = 'TIER_2_GT730',
  glbUrls = {
    tier3: '/living_canvas/models/IA21_tier3_modern_v41.glb',
    tier2: '/living_canvas/models/IA21_tier2_gt730_v41.glb',
    tier1: '/living_canvas/models/IA21_tier1_mobile_v41.glb',
  },
  onStateChange = () => {},
} = {}) {
  const bus = organismBus || createFallbackOrganismBus();
  let activeTier = TIER_PROFILES[tier] || TIER_PROFILES.TIER_2_GT730;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: activeTier.id !== 'TIER_1_MOBILE',
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, activeTier.pixelRatioCap));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = TIME_OF_DAY_PROFILES.DAYLIGHT.exposure;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(TIME_OF_DAY_PROFILES.DAYLIGHT.bgHex);
  scene.fog = new THREE.FogExp2(TIME_OF_DAY_PROFILES.DAYLIGHT.fogHex, TIME_OF_DAY_PROFILES.DAYLIGHT.fogDensity);

  const camera = new THREE.PerspectiveCamera(46, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 360);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.maxDistance = 95;
  controls.minDistance = 1.8;

  // Lighting rig (no double-shadows; direct sun + hemi + automatic night city lamps + owner accentPoint2)
  const hemiLight = new THREE.HemisphereLight(0xdff4ff, 0x264836, 0.92);
  const sunLight = new THREE.DirectionalLight(0xfff0cc, 2.25);
  sunLight.position.set(26, 38, 22);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(activeTier.shadowMapSize, activeTier.shadowMapSize);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 130;
  sunLight.shadow.camera.left = -38;
  sunLight.shadow.camera.right = 38;
  sunLight.shadow.camera.top = 38;
  sunLight.shadow.camera.bottom = -38;
  sunLight.shadow.bias = -0.0005;

  const accentPoint1 = new THREE.PointLight(0x4cf0b4, 2.8, 42);
  accentPoint1.position.set(8.85, 8.5, -14.5);
  const accentPoint2 = new THREE.PointLight(DEFAULT_OWNER_LIGHTING_TINT, 3.2, 34);
  accentPoint2.position.set(8.85, 5.8, -14.5);

  const nightLamps = [
    new THREE.PointLight(0xffcf70, 0.0, 28),
    new THREE.PointLight(0xffcf70, 0.0, 28),
    new THREE.PointLight(0x54e8ff, 0.0, 42),
    new THREE.PointLight(0xffcf70, 0.0, 28),
  ];
  nightLamps[0].position.set(5.8, 5.8, 2.2);    // Gate Left Lantern
  nightLamps[1].position.set(11.9, 5.8, 2.2);   // Gate Right Lantern
  nightLamps[2].position.set(8.85, 15.5, -14.0); // Central Citadel Spire Beacon
  nightLamps[3].position.set(8.85, 4.8, 15.0);  // Arched Bridge Lantern
  scene.add(hemiLight, sunLight, accentPoint1, accentPoint2, ...nightLamps);

  // Shared GPU Wind Uniforms driven by CivilizationOrganismBus
  const windUniforms = {
    uTime: { value: 0 },
    uWind: { value: new THREE.Vector2(1.1, 0.77) },
  };

  // Runtime state
  const state = {
    version: 'v41.0.0-rc1',
    tier: activeTier.id,
    renderMode: 'LIVING_CANVAS_ANIMATED', // ORDINARY_3D | LIVING_CANVAS_STATIC | LIVING_CANVAS_ANIMATED
    timeOfDay: 'DAYLIGHT',
    cameraPreset: 'REF_MATCHED',
    paused: false,
    reducedMotion: typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches),
    gateDoorOpen: false,
    gateDoorAngle: 0,      // radians (0 = closed, 1.35 = open; <= 0.6 blocks!)
    sanctuaryDoorOpen: false,
    sanctuaryDoorAngle: 0, // radians (0 = closed, 1.35 = open; <= 0.6 blocks!)
    avatarMode: 'ORBIT',   // ORBIT | THIRD_PERSON | FIRST_PERSON
    avatarPos: new THREE.Vector3(0, 0.2, 24.0),
    avatarYaw: Math.PI,
    glbLoaded: false,
    loadedGlbUrl: null,
    uv1MeshCount: 0,
    discoveredNodes: [],
    activeOwnerId: 'owner_founder_preview',
    ownerLightingTint: DEFAULT_OWNER_LIGHTING_TINT,
    ownerMaterialVariant: DEFAULT_OWNER_MATERIAL_VARIANT,
    hasUnsavedOwnerChanges: false,
    lastOwnerSaveStatus: 'IDLE',
    lastOwnerSaveError: null,
    disposed: false,
  };

  const unsavedOwnerDrafts = new Map();
  const staticColliders = buildIA21StaticColliders();
  const worldRoot = new THREE.Group();
  worldRoot.name = 'IA21_WORLD_ROOT';
  scene.add(worldRoot);

  // Discovered / managed scene handles
  let loadedGltfGroup = null;
  let poppyInstancedMesh = null;
  let auraPoints = null;
  let sunbeamGroup = null;
  let birdInstancedMesh = null;
  const lightmappedMaterials = [];
  const emeraldMaterials = [];
  const doorNodes = {
    gateL: null,
    gateR: null,
    sanctuaryL: null,
    sanctuaryR: null,
  };

  // Furnishings attached to SOCKET_FURN_01..06 inside INT_EmeraldSanctuary (isolated per owner for EX-05!)
  const CANONICAL_FURNITURE = Object.freeze({
    table:    { x: 8.85, y: 2.6, z: -13.5, rotY: 0.0 },
    divan:    { x: 5.65, y: 2.6, z: -14.8, rotY: 0.4 },
    pedestal: { x: 11.95, y: 2.6, z: -15.2, rotY: -0.3 },
  });
  const furnitureGroup = new THREE.Group();
  furnitureGroup.name = 'OWNER_FURNITURE_GROUP';
  const furnitureMeshes = {};
  const furnMat = new THREE.MeshStandardMaterial({ color: 0xd9b05b, roughness: 0.35, metalness: 0.45 });
  for (const [id, spec] of Object.entries(CANONICAL_FURNITURE)) {
    const g = id === 'table'
      ? new THREE.CylinderGeometry(0.95, 0.85, 0.78, 12)
      : (id === 'divan' ? new THREE.BoxGeometry(2.1, 0.75, 0.92) : new THREE.CylinderGeometry(0.42, 0.56, 1.15, 8));
    const m = new THREE.Mesh(g, furnMat);
    m.name = `FURN_${id.toUpperCase()}`;
    m.position.set(spec.x, spec.y + 0.4, spec.z);
    m.rotation.y = spec.rotY;
    m.castShadow = true;
    m.receiveShadow = true;
    furnitureGroup.add(m);
    furnitureMeshes[id] = m;
  }
  worldRoot.add(furnitureGroup);

  // Build GPU InstancedMesh Poppy + Wildflower Meadow raycasted onto actual TERRAIN_Meadow surface!
  let terrainRayTargets = [];
  const poppyRaycaster = new THREE.Raycaster();
  const rayOriginVec = new THREE.Vector3();
  const rayDownVec = new THREE.Vector3(0, -1, 0);

  function buildPoppyMeadow(count) {
    if (poppyInstancedMesh) {
      worldRoot.remove(poppyInstancedMesh);
      poppyInstancedMesh.geometry.dispose();
      poppyInstancedMesh.material.dispose();
      poppyInstancedMesh = null;
    }
    const geo = createPoppyClusterGeometry();
    const mat = createGpuPoppyMaterial(windUniforms);
    const inst = new THREE.InstancedMesh(geo, mat, count);
    inst.name = 'IA21_GPU_POPPY_MEADOW';
    inst.frustumCulled = false;

    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    let placed = 0;
    let seed = 410021;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    let attempts = 0;
    while (placed < count && attempts < count * 8) {
      attempts += 1;
      // Foreground meadow flanking Golden Road & Bridge (matching IA-21.webp!)
      const x = 8.85 + (rand() - 0.5) * 44.0;
      const z = 3.0 + rand() * 30.0;
      const roadCenterX = 8.85 + Math.sin(z * 0.14) * 2.2;
      if (Math.abs(x - roadCenterX) < 3.4) continue; // Keep Golden Road & Bridge clear
      let groundY = 2.45;
      if (terrainRayTargets.length > 0) {
        rayOriginVec.set(x, 30.0, z);
        poppyRaycaster.set(rayOriginVec, rayDownVec);
        const hits = poppyRaycaster.intersectObjects(terrainRayTargets, false);
        if (hits.length > 0) {
          groundY = hits[0].point.y;
          if (groundY < 1.15) continue; // Skip stream channel
        } else {
          continue;
        }
      } else {
        groundY = sampleIA21Elevation(x - 8.85, z).y + 2.35;
      }
      dummy.position.set(x, groundY, z);
      const s = 0.85 + rand() * 0.78;
      dummy.scale.set(s, s, s);
      dummy.rotation.y = rand() * Math.PI * 2;
      dummy.updateMatrix();
      inst.setMatrixAt(placed, dummy.matrix);

      // Crimson poppies (80%) + golden/white wildflowers (20%) matching IA-21.webp!
      const cPick = rand();
      if (cPick < 0.80) color.setHSL(0.985 + rand() * 0.025, 0.90, 0.45 + rand() * 0.12);
      else if (cPick < 0.92) color.setHSL(0.12 + rand() * 0.03, 0.94, 0.62);
      else color.setHSL(0.46, 0.58, 0.74);
      inst.setColorAt(placed, color);
      placed += 1;
    }
    inst.count = placed;
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    worldRoot.add(inst);
    poppyInstancedMesh = inst;
  }

  function createRadialGlowTexture() {
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0.0, 'rgba(255,255,255,1.0)');
    g.addColorStop(0.32, 'rgba(255,248,210,0.85)');
    g.addColorStop(0.68, 'rgba(120,255,205,0.28)');
    g.addColorStop(1.0, 'rgba(0,0,0,0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }
  const radialGlowTex = createRadialGlowTexture();

  // Build 220-Particle Soft Circular Emerald/Gold Crystal Aura
  function buildAuraParticles(count) {
    if (auraPoints) {
      worldRoot.remove(auraPoints);
      auraPoints.geometry.dispose();
      auraPoints.material.dispose();
      auraPoints = null;
    }
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 * 5.0;
      const r = 4.5 + (i % 19) * 1.25;
      pos[i * 3] = 8.85 + Math.cos(a) * r;
      pos[i * 3 + 1] = 3.5 + ((i * 1.37) % 19.0);
      pos[i * 3 + 2] = -12.0 + Math.sin(a) * r;
      const isGold = i % 3 === 0;
      col[i * 3] = isGold ? 1.0 : 0.28;
      col[i * 3 + 1] = isGold ? 0.84 : 0.98;
      col[i * 3 + 2] = isGold ? 0.44 : 0.74;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.72,
      map: radialGlowTex || null,
      vertexColors: true,
      transparent: true,
      opacity: 0.82,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    auraPoints = new THREE.Points(geo, mat);
    auraPoints.name = 'IA21_CRYSTAL_AURA_220';
    worldRoot.add(auraPoints);
  }

  // Build Subtle Soft-Edged Atmospheric Sunbeams (zero hard cone edges!)
  function buildSunbeams(enabled) {
    if (sunbeamGroup) {
      worldRoot.remove(sunbeamGroup);
      sunbeamGroup.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) o.material.dispose();
      });
      sunbeamGroup = null;
    }
    if (!enabled) return;
    sunbeamGroup = new THREE.Group();
    sunbeamGroup.name = 'IA21_PRISMATIC_SUNBEAMS';
    for (let i = 0; i < 3; i++) {
      const geo = new THREE.PlaneGeometry(8.5 + i * 1.6, 36.0);
      const mat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        uniforms: {
          uColor: { value: new THREE.Color(i % 2 === 0 ? 0xffe9a6 : 0x9cfce2) },
          uOpacity: { value: TIME_OF_DAY_PROFILES[state.timeOfDay].sunbeamOpacity * 0.35 },
        },
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `uniform vec3 uColor; uniform float uOpacity; varying vec2 vUv;
          void main(){
            float horiz = sin(vUv.x * 3.14159265);
            horiz = pow(clamp(horiz, 0.0, 1.0), 2.8);
            float vert = smoothstep(0.0, 0.35, vUv.y) * (1.0 - smoothstep(0.65, 1.0, vUv.y));
            gl_FragColor = vec4(uColor, horiz * vert * uOpacity);
          }`,
      });
      const beam = new THREE.Mesh(geo, mat);
      beam.position.set(4.0 + i * 5.2, 18.0, -8.0 - i * 4.0);
      beam.rotation.z = -0.28;
      sunbeamGroup.add(beam);
    }
    worldRoot.add(sunbeamGroup);
  }

  // Build Gliding Sky Birds (InstancedMesh)
  function buildSkyBirds(count) {
    if (birdInstancedMesh) {
      worldRoot.remove(birdInstancedMesh);
      birdInstancedMesh.geometry.dispose();
      birdInstancedMesh.material.dispose();
      birdInstancedMesh = null;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([
      0, 0, 0.25,  -0.65, 0.14, -0.1,  0, 0, -0.2,
      0, 0, 0.25,   0, 0, -0.2,        0.65, 0.14, -0.1,
    ], 3));
    geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({ color: 0xf7f2e4, roughness: 0.5, side: THREE.DoubleSide });
    birdInstancedMesh = new THREE.InstancedMesh(geo, mat, count);
    birdInstancedMesh.name = 'IA21_SKY_BIRDS';
    worldRoot.add(birdInstancedMesh);
  }

  // GLTF Loader with automatic MeshoptDecoder wiring
  const gltfLoader = new GLTFLoader();
  async function ensureMeshoptDecoder() {
    try {
      const mod = await import('three/addons/libs/meshopt_decoder.module.js');
      if (mod?.MeshoptDecoder) {
        if (mod.MeshoptDecoder.ready) await mod.MeshoptDecoder.ready;
        gltfLoader.setMeshoptDecoder(mod.MeshoptDecoder);
      }
    } catch (_) {}
  }

  async function loadTierGlb(tierProfile) {
    await ensureMeshoptDecoder();
    const url = glbUrls[tierProfile.glbKey] || glbUrls.tier2;
    if (loadedGltfGroup) {
      worldRoot.remove(loadedGltfGroup);
      disposeObject3D(loadedGltfGroup);
      loadedGltfGroup = null;
    }
    lightmappedMaterials.length = 0;
    emeraldMaterials.length = 0;
    state.uv1MeshCount = 0;
    state.discoveredNodes = [];
    doorNodes.gateL = doorNodes.gateR = doorNodes.sanctuaryL = doorNodes.sanctuaryR = null;

    try {
      const gltf = await gltfLoader.loadAsync(url);
      loadedGltfGroup = gltf.scene;
      loadedGltfGroup.name = 'IA21_GLB_ROOT';
      const emeraldMat = createEmeraldCrystalMaterial(tierProfile.usePhysicalTransmission);
      emeraldMaterials.push(emeraldMat);

      const giTex = await new Promise((resolve) => {
        new THREE.TextureLoader().load(
          '/living_canvas/assets/textures/IA21_gi_lightmap_uv1.png',
          (tex) => {
            tex.flipY = false;
            tex.channel = 1;
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.needsUpdate = true;
            resolve(tex);
          },
          undefined,
          () => resolve(null)
        );
      });

      terrainRayTargets = [];
      loadedGltfGroup.traverse((obj) => {
        if (obj.name) state.discoveredNodes.push(obj.name);
        if (obj.name === 'DOOR_Gate_L') doorNodes.gateL = obj;
        if (obj.name === 'DOOR_Gate_R') doorNodes.gateR = obj;
        if (obj.name === 'DOOR_Sanctuary_L') doorNodes.sanctuaryL = obj;
        if (obj.name === 'DOOR_Sanctuary_R') doorNodes.sanctuaryR = obj;
        if (obj.name === 'COLLIDER_Static' || obj.name === 'NAV_Walkable') {
          obj.visible = false; // Physics/nav helper meshes hidden from visual render
        }
        if (obj.isMesh) {
          if (/TERRAIN_Meadow/i.test(obj.name || '')) terrainRayTargets.push(obj);
          obj.castShadow = true;
          obj.receiveShadow = true;
          const hasUv1 = Boolean(obj.geometry?.attributes?.uv1 || obj.geometry?.attributes?.uv2);
          if (hasUv1) {
            state.uv1MeshCount += 1;
          }
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (!m) return;
            if (hasUv1 && giTex && !m.lightMap && m.isMeshStandardMaterial) {
              m.lightMap = giTex;
              m.lightMapIntensity = TIME_OF_DAY_PROFILES[state.timeOfDay].lightMapIntensity;
              m.needsUpdate = true;
            }
            if (m.lightMap && !lightmappedMaterials.includes(m)) lightmappedMaterials.push(m);
            if (/crystal|emerald|jade/i.test(obj.name || m.name || '') && !m.map) {
              obj.material = emeraldMat;
            }
          });
        }
      });

      worldRoot.add(loadedGltfGroup);
      loadedGltfGroup.updateMatrixWorld(true);
      if (terrainRayTargets.length > 0) {
        buildPoppyMeadow(activeTier.poppyCount);
      }
      state.glbLoaded = true;
      state.loadedGlbUrl = url;
    } catch (err) {
      state.glbLoaded = false;
      state.loadedGlbUrl = null;
      // Report honestly — never fabricate GLB load success!
      onStateChange('GLB_LOAD_FALLBACK', { url, error: String(err?.message || err) });
    }
  }

  function applyTimeOfDay(todId) {
    const prof = TIME_OF_DAY_PROFILES[todId] || TIME_OF_DAY_PROFILES.DAYLIGHT;
    state.timeOfDay = prof.id;
    bus.setTimeOfDay(prof.id);

    scene.background.setHex(prof.bgHex);
    scene.fog.color.setHex(prof.fogHex);
    scene.fog.density = prof.fogDensity;
    renderer.toneMappingExposure = prof.exposure;

    sunLight.color.setHex(prof.sunColor);
    sunLight.intensity = prof.sunIntensity;
    sunLight.position.set(...prof.sunPos);
    hemiLight.color.setHex(prof.hemiSky);
    hemiLight.groundColor.setHex(prof.hemiGround);
    hemiLight.intensity = prof.hemiIntensity;

    // Update lightMapIntensity (1.15 -> 0.85 -> 0.28) — zero double-shadows!
    for (const m of lightmappedMaterials) {
      m.lightMapIntensity = prof.lightMapIntensity;
      m.needsUpdate = true;
    }
    // Automatic night city-lamp illumination driven by CivilizationOrganismBus
    const busLamps = bus.getState().lamps;
    for (const lp of nightLamps) {
      lp.intensity = busLamps.autoOn ? prof.lampIntensity * 3.8 : (prof.id === 'SUNSET' ? prof.lampIntensity * 1.8 : 0.0);
    }
    if (sunbeamGroup) {
      sunbeamGroup.visible = prof.sunbeamOpacity > 0 && state.renderMode !== 'ORDINARY_3D';
      sunbeamGroup.children.forEach((b) => {
        if (b.material?.uniforms?.uOpacity) b.material.uniforms.uOpacity.value = prof.sunbeamOpacity * 0.35;
        else if (b.material) b.material.opacity = prof.sunbeamOpacity * 0.35;
      });
    }
    onStateChange('TIME_OF_DAY', { timeOfDay: prof.id, lightMapIntensity: prof.lightMapIntensity, lampsAutoOn: busLamps.autoOn });
  }

  function setCameraPreset(presetId) {
    const p = CAMERA_PRESETS_V41[presetId] || CAMERA_PRESETS_V41.REF_MATCHED;
    state.cameraPreset = presetId;
    camera.fov = p.fov;
    camera.position.set(...p.pos);
    controls.target.set(...p.target);
    camera.updateProjectionMatrix();
    controls.update();
    onStateChange('CAMERA_PRESET', { presetId });
  }

  function setRenderMode(mode) {
    state.renderMode = mode;
    if (auraPoints) auraPoints.visible = mode === 'LIVING_CANVAS_ANIMATED';
    if (sunbeamGroup) sunbeamGroup.visible = mode === 'LIVING_CANVAS_ANIMATED' && TIME_OF_DAY_PROFILES[state.timeOfDay].sunbeamOpacity > 0;
    if (birdInstancedMesh) birdInstancedMesh.visible = mode === 'LIVING_CANVAS_ANIMATED';
    onStateChange('RENDER_MODE', { renderMode: mode });
  }

  function setDoorState(which, open, immediateAngle = null) {
    const target = immediateAngle !== null ? clamp(Number(immediateAngle), 0, 1.5) : (open ? 1.35 : 0.0);
    if (which === 'gate' || which === 'all') {
      state.gateDoorOpen = target > DOOR_PASSABLE_RAD;
      state.gateDoorAngle = target;
      if (doorNodes.gateL) doorNodes.gateL.rotation.y = -target;
      if (doorNodes.gateR) doorNodes.gateR.rotation.y = target;
    }
    if (which === 'sanctuary' || which === 'all') {
      state.sanctuaryDoorOpen = target > DOOR_PASSABLE_RAD;
      state.sanctuaryDoorAngle = target;
      if (doorNodes.sanctuaryL) doorNodes.sanctuaryL.rotation.y = -target;
      if (doorNodes.sanctuaryR) doorNodes.sanctuaryR.rotation.y = target;
    }
    onStateChange('DOOR_STATE', { gateDoorAngle: state.gateDoorAngle, sanctuaryDoorAngle: state.sanctuaryDoorAngle });
  }

  // === CAPSULE SWEEP/SLIDE COLLISION + DYNAMIC DOOR OBB (<= 0.6 rad blocks!) ===
  function getActiveColliders(gateAngle = state.gateDoorAngle, sanctuaryAngle = state.sanctuaryDoorAngle) {
    const list = [...staticColliders];
    if (gateAngle <= DOOR_PASSABLE_RAD) {
      list.push({ minX: -2.15, maxX: 2.15, minY: 0, maxY: 4.5, minZ: 7.7, maxZ: 8.3, tag: 'DOOR_GATE_CLOSED_OBB' });
    }
    if (sanctuaryAngle <= DOOR_PASSABLE_RAD) {
      list.push({ minX: -1.65, maxX: 1.65, minY: 0, maxY: 4.0, minZ: -4.25, maxZ: -3.75, tag: 'DOOR_SANCTUARY_CLOSED_OBB' });
    }
    return list;
  }

  function stepCapsuleSweep(startPos, targetPos, { gateAngle = state.gateDoorAngle, sanctuaryAngle = state.sanctuaryDoorAngle, steps = 24 } = {}) {
    const colliders = getActiveColliders(gateAngle, sanctuaryAngle);
    let x = startPos.x;
    let z = startPos.z;
    let y = sampleIA21Elevation(x, z).y;
    const hitTags = new Set();
    let blockedBySlope = false;

    const dxStep = (targetPos.x - startPos.x) / steps;
    const dzStep = (targetPos.z - startPos.z) / steps;

    for (let s = 0; s < steps; s++) {
      let nx = x + dxStep;
      let nz = z + dzStep;

      // Reject non-walkable slopes > 38 deg
      const nextElev = sampleIA21Elevation(nx, nz);
      if (nextElev.slopeDeg > MAX_WALKABLE_SLOPE_DEG) {
        blockedBySlope = true;
        hitTags.add('SLOPE_EXCEEDS_38_DEG');
        continue;
      }

      // Resolve against all static AABBs + closed dynamic door OBBs with slide
      for (let iter = 0; iter < 3; iter++) {
        for (const box of colliders) {
          const hit = resolveCircleAabb(nx, nz, CAPSULE_RADIUS, box);
          if (hit) {
            nx += hit.nx * hit.push;
            nz += hit.nz * hit.push;
            hitTags.add(hit.tag);
          }
        }
      }
      x = nx;
      z = nz;
      y = sampleIA21Elevation(x, z).y;
    }

    const finalElev = sampleIA21Elevation(x, z);
    const distToTarget = Math.hypot(x - targetPos.x, z - targetPos.z);
    return {
      endPos: { x: Number(x.toFixed(3)), y: Number(y.toFixed(3)), z: Number(z.toFixed(3)) },
      surface: finalElev.surface,
      slopeDeg: finalElev.slopeDeg,
      distToTarget: Number(distToTarget.toFixed(3)),
      reached: distToTarget < 0.35,
      blocked: hitTags.size > 0 || blockedBySlope,
      hitTags: [...hitTags],
    };
  }

  /**
   * Deterministic 24-case numerical collision, bridge, stairs, wall-slide & dynamic door OBB test suite!
   */
  function runCollision24Suite() {
    const cases = [];
    const run = (id, name, start, target, opts, assertFn) => {
      const res = stepCapsuleSweep(start, target, opts);
      const passed = Boolean(assertFn(res));
      cases.push({ id, name, start, target, opts, result: res, passed });
    };

    // 1–4: Meadow & S-curve Golden Road traversal
    run(1,  'Golden Road south approach', { x: 0, z: 32 }, { x: 0, z: 24 }, {}, (r) => r.reached && !r.blocked);
    run(2,  'Meadow gentle slope walk east', { x: 6, z: 26 }, { x: 14, z: 24 }, {}, (r) => r.reached && r.surface === 'MEADOW');
    run(3,  'Meadow gentle slope walk west', { x: -6, z: 26 }, { x: -14, z: 24 }, {}, (r) => r.reached && r.surface === 'MEADOW');
    run(4,  'Road to Bridge south threshold', { x: 0, z: 23 }, { x: 0, z: 20.4 }, {}, (r) => r.reached && !r.blocked);

    // 5–7: Arched Stone Bridge elevation & descent
    run(5,  'Bridge ascent to crown (y >= 1.4m)', { x: 0, z: 20.4 }, { x: 0, z: 17.0 }, {}, (r) => r.reached && r.surface === 'BRIDGE' && r.endPos.y >= 1.4);
    run(6,  'Bridge descent to north approach', { x: 0, z: 17.0 }, { x: 0, z: 13.0 }, {}, (r) => r.reached && r.endPos.y <= 0.45);
    run(7,  'Bridge lateral parapet containment (east)', { x: 0, z: 17.0 }, { x: 4.5, z: 17.0 }, {}, (r) => r.blocked && r.hitTags.includes('BRIDGE_PARAPET_R') && r.endPos.x < 2.3);

    // 8–10: Closed Grand Gate OBB strictly BLOCKS (angle 0.0, 0.3, 0.6 rad)
    run(8,  'Grand Gate CLOSED (0.0 rad) blocks passage', { x: 0, z: 10.5 }, { x: 0, z: 5.5 }, { gateAngle: 0.0 }, (r) => r.blocked && r.hitTags.includes('DOOR_GATE_CLOSED_OBB') && r.endPos.z > 8.3);
    run(9,  'Grand Gate PARTIAL (0.3 rad) blocks passage', { x: 0, z: 10.5 }, { x: 0, z: 5.5 }, { gateAngle: 0.3 }, (r) => r.blocked && r.hitTags.includes('DOOR_GATE_CLOSED_OBB') && r.endPos.z > 8.3);
    run(10, 'Grand Gate THRESHOLD (0.6 rad) blocks passage', { x: 0, z: 10.5 }, { x: 0, z: 5.5 }, { gateAngle: 0.6 }, (r) => r.blocked && r.hitTags.includes('DOOR_GATE_CLOSED_OBB') && r.endPos.z > 8.3);

    // 11–12: Open Grand Gate (1.2 rad) ALLOWS passage
    run(11, 'Grand Gate OPEN (1.2 rad) allows entry into Courtyard', { x: 0, z: 10.5 }, { x: 0, z: 4.0 }, { gateAngle: 1.2 }, (r) => r.reached && !r.blocked && r.surface === 'COURTYARD');
    run(12, 'Grand Gate Pilaster Left solid block', { x: -3.2, z: 10.5 }, { x: -3.2, z: 5.0 }, { gateAngle: 1.2 }, (r) => r.blocked && r.hitTags.includes('GATE_PILASTER_L') && r.endPos.z > 8.8);

    // 13–15: Sanctuary Door closed vs open
    run(13, 'Sanctuary Door CLOSED (0.0 rad) blocks interior', { x: 0, z: -1.5 }, { x: 0, z: -8.0 }, { sanctuaryAngle: 0.0 }, (r) => r.blocked && r.hitTags.includes('DOOR_SANCTUARY_CLOSED_OBB') && r.endPos.z > -3.7);
    run(14, 'Sanctuary Door PARTIAL (0.55 rad) blocks interior', { x: 0, z: -1.5 }, { x: 0, z: -8.0 }, { sanctuaryAngle: 0.55 }, (r) => r.blocked && r.hitTags.includes('DOOR_SANCTUARY_CLOSED_OBB') && r.endPos.z > -3.7);
    run(15, 'Sanctuary Door OPEN (1.35 rad) enters INT_EmeraldSanctuary', { x: 0, z: -1.5 }, { x: 0, z: -8.5 }, { sanctuaryAngle: 1.35 }, (r) => r.reached && !r.blocked && r.surface === 'INTERIOR_FLOOR');

    // 16–18: Interior walkable staircase climb to Upper Gallery & descent
    run(16, 'Interior stairs climb midpoint (y ~ 1.6m)', { x: 4.8, z: -10.0 }, { x: 4.8, z: -14.0 }, { sanctuaryAngle: 1.35 }, (r) => r.reached && r.surface === 'STAIRS' && r.endPos.y >= 1.4 && r.endPos.y <= 1.8);
    run(17, 'Interior stairs climb to Upper Gallery (y = 3.2m)', { x: 4.8, z: -14.0 }, { x: 4.8, z: -19.5 }, { sanctuaryAngle: 1.35 }, (r) => r.reached && r.surface === 'UPPER_GALLERY' && r.endPos.y >= 3.15);
    run(18, 'Interior stairs descent back to Atrium floor', { x: 4.8, z: -19.5 }, { x: 4.8, z: -9.5 }, { sanctuaryAngle: 1.35 }, (r) => r.reached && r.surface === 'INTERIOR_FLOOR' && r.endPos.y <= 0.25);

    // 19–22: 360-degree Curtain Wall & Sanctuary Wall solid collision + wall slide
    run(19, 'Front Curtain Wall Right blocks walk-through', { x: 12.0, z: 11.0 }, { x: 12.0, z: 4.0 }, {}, (r) => r.blocked && r.hitTags.includes('CURTAIN_WALL_FRONT_R') && r.endPos.z > 8.6);
    run(20, 'West Curtain Wall blocks escape west', { x: -18.0, z: -5.0 }, { x: -24.5, z: -5.0 }, {}, (r) => r.blocked && r.hitTags.includes('CURTAIN_WALL_WEST') && r.endPos.x > -21.0);
    run(21, 'Rear Curtain Wall blocks escape north', { x: 0, z: -25.0 }, { x: 0, z: -31.0 }, {}, (r) => r.blocked && r.hitTags.includes('CURTAIN_WALL_REAR') && r.endPos.z > -27.5);
    run(22, 'Sanctuary Back Wall blocks walk-through & slides east', { x: 0, z: -20.5 }, { x: 3.0, z: -24.5 }, { sanctuaryAngle: 1.35 }, (r) => r.blocked && r.hitTags.includes('SANCTUARY_WALL_BACK') && r.endPos.z > -22.6 && r.endPos.x > 1.5);

    // 23–24: Steep cliff slope (> 38 deg) rejection & Bridge West Parapet
    run(23, 'Steep outer cliff (>38 deg) rejected cleanly', { x: 24.5, z: 18.0 }, { x: 30.0, z: 18.0 }, {}, (r) => r.blocked && r.hitTags.includes('SLOPE_EXCEEDS_38_DEG') && r.endPos.x <= 26.2);
    run(24, 'Bridge lateral parapet containment (west)', { x: 0, z: 17.0 }, { x: -4.5, z: 17.0 }, {}, (r) => r.blocked && r.hitTags.includes('BRIDGE_PARAPET_L') && r.endPos.x > -2.3);

    const passed = cases.filter((c) => c.passed).length;
    return { total: cases.length, passed, failed: cases.length - passed, allPassed: passed === cases.length, cases };
  }

  // === EX-05 CANONICAL OWNER STUDIO RESET, ISOLATION & WRITE-FAILURE HONESTY ===
  function applyCanonicalOwnerDefaults() {
    state.ownerLightingTint = DEFAULT_OWNER_LIGHTING_TINT;
    state.ownerMaterialVariant = DEFAULT_OWNER_MATERIAL_VARIANT;
    accentPoint2.color.set(DEFAULT_OWNER_LIGHTING_TINT);
    for (const [id, spec] of Object.entries(CANONICAL_FURNITURE)) {
      const m = furnitureMeshes[id];
      if (m) {
        m.position.set(spec.x, spec.y + 0.4, spec.z);
        m.rotation.y = spec.rotY;
      }
    }
  }

  function serializeOwnerLayout(ownerId) {
    const furniture = {};
    for (const [id, m] of Object.entries(furnitureMeshes)) {
      furniture[id] = { x: Number(m.position.x.toFixed(3)), y: Number(m.position.y.toFixed(3)), z: Number(m.position.z.toFixed(3)), rotY: Number(m.rotation.y.toFixed(3)) };
    }
    return {
      schemaVersion: '41.0.0',
      ownerId,
      savedAtUtc: new Date().toISOString(),
      ownerLightingTint: state.ownerLightingTint,
      ownerMaterialVariant: state.ownerMaterialVariant,
      furniture,
    };
  }

  function saveOwnerLayout() {
    const ownerId = state.activeOwnerId;
    const payload = serializeOwnerLayout(ownerId);
    const key = ownerStorageKey(ownerId);
    const raw = JSON.stringify(payload);
    try {
      window.localStorage.setItem(key, raw);
      if (window.localStorage.getItem(key) !== raw) {
        throw new Error('LOCAL_STORAGE_READBACK_MISMATCH');
      }
    } catch (err) {
      const storageError = `${err?.name || 'StorageError'}: ${err?.message || String(err)}`;
      state.hasUnsavedOwnerChanges = true;
      state.lastOwnerSaveStatus = 'SAVE_FAILED';
      state.lastOwnerSaveError = storageError;
      onStateChange('OWNER_SAVE_FAILED', { ownerId, storageError });
      return { saved: false, ok: false, errorCode: 'STORAGE_WRITE_FAILED', storageError, retainedInMemory: true, retryable: true };
    }
    unsavedOwnerDrafts.delete(ownerId);
    state.hasUnsavedOwnerChanges = false;
    state.lastOwnerSaveStatus = 'SAVED_LOCAL_ONLY';
    state.lastOwnerSaveError = null;
    onStateChange('OWNER_SAVED', { ownerId, savedAtUtc: payload.savedAtUtc });
    return { saved: true, ok: true, ownerId, savedAtUtc: payload.savedAtUtc, persistenceScope: 'LOCAL_BROWSER_ONLY' };
  }

  function switchOwner(nextOwnerId) {
    const nextId = String(nextOwnerId || 'owner_founder_preview').trim();
    const prevId = state.activeOwnerId;
    if (prevId && prevId !== nextId && state.hasUnsavedOwnerChanges) {
      unsavedOwnerDrafts.set(prevId, serializeOwnerLayout(prevId));
    }
    state.activeOwnerId = nextId;
    // EX-05 Mandatory: ALWAYS reset canonical lighting, accentPoint2.color & furniture transforms BEFORE loading!
    applyCanonicalOwnerDefaults();
    state.hasUnsavedOwnerChanges = false;
    state.lastOwnerSaveStatus = 'IDLE';
    state.lastOwnerSaveError = null;

    if (unsavedOwnerDrafts.has(nextId)) {
      const draft = unsavedOwnerDrafts.get(nextId);
      state.ownerLightingTint = draft.ownerLightingTint || DEFAULT_OWNER_LIGHTING_TINT;
      state.ownerMaterialVariant = draft.ownerMaterialVariant || DEFAULT_OWNER_MATERIAL_VARIANT;
      accentPoint2.color.set(state.ownerLightingTint);
      for (const [id, f] of Object.entries(draft.furniture || {})) {
        if (furnitureMeshes[id]) {
          furnitureMeshes[id].position.set(f.x, f.y, f.z);
          furnitureMeshes[id].rotation.y = f.rotY;
        }
      }
      state.hasUnsavedOwnerChanges = true;
      state.lastOwnerSaveStatus = 'UNSAVED_DRAFT_RESTORED';
      onStateChange('OWNER_SWITCHED', { ownerId: nextId, restoredFromDraft: true });
      return { restored: true, restoredFromDraft: true, ownerId: nextId };
    }

    try {
      const raw = window.localStorage.getItem(ownerStorageKey(nextId));
      if (raw) {
        const saved = JSON.parse(raw);
        if (saved && saved.ownerId === nextId) {
          state.ownerLightingTint = saved.ownerLightingTint || DEFAULT_OWNER_LIGHTING_TINT;
          state.ownerMaterialVariant = saved.ownerMaterialVariant || DEFAULT_OWNER_MATERIAL_VARIANT;
          accentPoint2.color.set(state.ownerLightingTint);
          for (const [id, f] of Object.entries(saved.furniture || {})) {
            if (furnitureMeshes[id]) {
              furnitureMeshes[id].position.set(f.x, f.y, f.z);
              furnitureMeshes[id].rotation.y = f.rotY;
            }
          }
          state.lastOwnerSaveStatus = 'SAVED_LOCAL_ONLY';
          onStateChange('OWNER_SWITCHED', { ownerId: nextId, restored: true });
          return { restored: true, ownerId: nextId };
        }
      }
    } catch (err) {
      state.lastOwnerSaveStatus = 'LOAD_READ_FAILED';
      state.lastOwnerSaveError = `${err?.name || 'StorageError'}: ${err?.message || String(err)}`;
      onStateChange('OWNER_LOAD_FAILED', { ownerId: nextId, error: state.lastOwnerSaveError });
      return { restored: false, ok: false, errorCode: 'LOAD_READ_FAILED', error: state.lastOwnerSaveError };
    }
    onStateChange('OWNER_SWITCHED', { ownerId: nextId, restored: false });
    return { restored: false, ok: true, ownerId: nextId, reason: 'NO_SAVED_LAYOUT_YET' };
  }

  function setOwnerLightingTint(hex) {
    state.ownerLightingTint = String(hex || DEFAULT_OWNER_LIGHTING_TINT);
    accentPoint2.color.set(state.ownerLightingTint);
    state.hasUnsavedOwnerChanges = true;
    return saveOwnerLayout();
  }

  function moveOwnerFurniture(id, dx = 0.8, dz = 0, dRotY = 0.35) {
    const m = furnitureMeshes[id];
    if (!m) return { saved: false, ok: false, error: 'UNKNOWN_FURNITURE' };
    m.position.x = Number((m.position.x + dx).toFixed(3));
    m.position.z = Number((m.position.z + dz).toFixed(3));
    m.rotation.y = Number((m.rotation.y + dRotY).toFixed(3));
    state.hasUnsavedOwnerChanges = true;
    return saveOwnerLayout();
  }

  function getRenderedOwnerState() {
    const furniture = {};
    for (const [id, m] of Object.entries(furnitureMeshes)) {
      furniture[id] = { x: Number(m.position.x.toFixed(3)), y: Number(m.position.y.toFixed(3)), z: Number(m.position.z.toFixed(3)), rotY: Number(m.rotation.y.toFixed(3)) };
    }
    return {
      activeOwnerId: state.activeOwnerId,
      ownerLightingTint: state.ownerLightingTint,
      renderedAccentHex: `#${accentPoint2.color.getHexString()}`,
      ownerMaterialVariant: state.ownerMaterialVariant,
      hasUnsavedOwnerChanges: state.hasUnsavedOwnerChanges,
      lastOwnerSaveStatus: state.lastOwnerSaveStatus,
      lastOwnerSaveError: state.lastOwnerSaveError,
      furniture,
    };
  }

  // === DETERMINISTIC SIMULATION STEP (DECOUPLED FROM RENDER FPS) ===
  const birdDummy = new THREE.Object3D();
  function stepSimulation(dtSec = 1 / 60) {
    if (state.disposed) return;
    const dt = (state.paused || state.reducedMotion) ? 0 : clamp(Number(dtSec) || 1 / 60, 0, 0.1);
    bus.step(dt);
    const bState = bus.getState();

    windUniforms.uTime.value = bState.simTimeSec;
    const wMag = bState.wind.speed + bState.wind.gust;
    windUniforms.uWind.value.set(bState.wind.dirX * wMag, bState.wind.dirZ * wMag);

    // Causal energyConduit -> crystal aura pulse
    if (auraPoints) {
      auraPoints.rotation.y = bState.simTimeSec * 0.08;
      auraPoints.material.opacity = clamp(0.45 + 0.35 * bState.energyConduit.intensity, 0.25, 0.98);
    }

    // Gliding sky birds
    if (birdInstancedMesh && bState.ecological.birdsActive) {
      const count = birdInstancedMesh.count;
      for (let i = 0; i < count; i++) {
        const ang = bState.simTimeSec * (0.28 + (i % 4) * 0.05) + (i / count) * Math.PI * 2;
        const rad = 16 + (i % 5) * 4.5;
        birdDummy.position.set(Math.cos(ang) * rad, 18 + Math.sin(ang * 2 + i) * 2.5, -4 + Math.sin(ang) * rad);
        birdDummy.rotation.set(0, -ang, Math.sin(bState.simTimeSec * 4 + i) * 0.22);
        birdDummy.updateMatrix();
        birdInstancedMesh.setMatrixAt(i, birdDummy.matrix);
      }
      birdInstancedMesh.instanceMatrix.needsUpdate = true;
    }

    controls.update();
    renderer.render(scene, camera);
  }

  async function setTier(tierId) {
    activeTier = TIER_PROFILES[tierId] || TIER_PROFILES.TIER_2_GT730;
    state.tier = activeTier.id;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, activeTier.pixelRatioCap));
    sunLight.shadow.mapSize.set(activeTier.shadowMapSize, activeTier.shadowMapSize);
    if (sunLight.shadow.map) {
      sunLight.shadow.map.dispose();
      sunLight.shadow.map = null;
    }
    buildPoppyMeadow(activeTier.poppyCount);
    buildAuraParticles(activeTier.auraParticles);
    buildSunbeams(activeTier.useSunbeams);
    buildSkyBirds(activeTier.birdCount);
    await loadTierGlb(activeTier);
    applyTimeOfDay(state.timeOfDay);
    onStateChange('TIER_CHANGED', { tier: activeTier.id, poppyCount: activeTier.poppyCount });
  }

  // Verified GPU Resource Disposal
  function disposeObject3D(root) {
    let geometriesDisposed = 0;
    let materialsDisposed = 0;
    let texturesDisposed = 0;
    root.traverse((obj) => {
      if (obj.geometry && typeof obj.geometry.dispose === 'function') {
        obj.geometry.dispose();
        geometriesDisposed += 1;
      }
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          if (!m) continue;
          for (const val of Object.values(m)) {
            if (val && val.isTexture && typeof val.dispose === 'function') {
              val.dispose();
              texturesDisposed += 1;
            }
          }
          if (typeof m.dispose === 'function') {
            m.dispose();
            materialsDisposed += 1;
          }
        }
      }
    });
    return { geometriesDisposed, materialsDisposed, texturesDisposed };
  }

  let rafId = null;
  let lastPerfMs = performance.now();
  function onResize() {
    if (state.disposed) return;
    camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
  }
  window.addEventListener('resize', onResize);

  function startLoop() {
    if (rafId !== null || state.disposed) return;
    lastPerfMs = performance.now();
    const tick = (now) => {
      if (state.disposed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastPerfMs) / 1000));
      lastPerfMs = now;
      stepSimulation(dt);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function dispose() {
    if (state.disposed) return { disposed: true, alreadyDisposed: true };
    state.disposed = true;
    stopLoop();
    window.removeEventListener('resize', onResize);
    controls.dispose();
    const counts = disposeObject3D(scene);
    renderer.dispose();
    return { disposed: true, ...counts };
  }

  function getDiagnostics() {
    const gl = renderer.getContext();
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    return {
      version: state.version,
      tier: state.tier,
      renderMode: state.renderMode,
      timeOfDay: state.timeOfDay,
      lightMapIntensity: TIME_OF_DAY_PROFILES[state.timeOfDay].lightMapIntensity,
      lampsAutoOn: bus.getState().lamps.autoOn,
      cameraPreset: state.cameraPreset,
      glbLoaded: state.glbLoaded,
      loadedGlbUrl: state.loadedGlbUrl,
      uv1MeshCount: state.uv1MeshCount,
      discoveredNodeCount: state.discoveredNodes.length,
      poppyInstanceCount: poppyInstancedMesh ? poppyInstancedMesh.count : 0,
      auraParticleCount: auraPoints ? auraPoints.geometry.attributes.position.count : 0,
      birdCount: birdInstancedMesh ? birdInstancedMesh.count : 0,
      gateDoorAngle: state.gateDoorAngle,
      sanctuaryDoorAngle: state.sanctuaryDoorAngle,
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      geometries: renderer.info.memory.geometries,
      textures: renderer.info.memory.textures,
      gpuRenderer: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : 'UNAVAILABLE',
      owner: getRenderedOwnerState(),
      busState: bus.getState(),
      disposed: state.disposed,
    };
  }

  // Initial mount
  setCameraPreset('REF_MATCHED');
  buildPoppyMeadow(activeTier.poppyCount);
  buildAuraParticles(activeTier.auraParticles);
  buildSunbeams(activeTier.useSunbeams);
  buildSkyBirds(activeTier.birdCount);
  applyTimeOfDay('DAYLIGHT');

  const api = {
    scene,
    camera,
    renderer,
    controls,
    bus,
    setTier,
    setTimeOfDay: applyTimeOfDay,
    setCameraPreset,
    setRenderMode,
    setDoorState,
    setPaused(flag) { state.paused = Boolean(flag); onStateChange('PAUSED', { paused: state.paused }); },
    setReducedMotion(flag) { state.reducedMotion = Boolean(flag); bus.setReducedMotion(state.reducedMotion); onStateChange('REDUCED_MOTION', { reducedMotion: state.reducedMotion }); },
    stepSimulation,
    stepCapsuleSweep,
    runCollision24Suite,
    switchOwner,
    setOwnerLightingTint,
    moveOwnerFurniture,
    saveOwnerLayout,
    getRenderedOwnerState,
    getDiagnostics,
    startLoop,
    stopLoop,
    dispose,
  };

  if (typeof window !== 'undefined') {
    window.PROVADIA_IA21_ORGANISM_V41 = api;
  }

  // Kick off async GLB load and animation loop
  loadTierGlb(activeTier).finally(() => startLoop());
  return api;
}
