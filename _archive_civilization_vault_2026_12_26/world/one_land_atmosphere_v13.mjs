/**
 * PROVADIA File 203 — ONE LAND v13.0
 * Avatar Pandora Waterfalls, Volumetric Cloud Sea, Bioluminescent Spores,
 * Soaring Sky-Manta Flocks & Zero-Menu Pure Walking Mode CSS
 *
 * Exports:
 *   buildOneLandAtmosphereV13(THREE, islands, bridges)
 *     -> { group, update(dt, t, timeOfDay), stats, dispose }
 *   injectOneLandWalkingStyles()
 *
 * Performance:
 *   Entire archipelago atmospheric layer (cascading waterfalls across floating islands,
 *   ocean splashdown rings, 180 sea-spray mist plumes, 84 volumetric drifting cloud banks,
 *   420 sunlit bioluminescent spores along bridge decks, and 36 flapping Sky-Mantas)
 *   renders in only 6 WebGL draw calls total!
 */

const STYLE_ELEMENT_ID = 'one-land-walking-styles-v13';

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function createPrng(seed) {
  let s = seed >>> 0;
  return function rand() {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function extractPos(node) {
  if (!node || typeof node !== 'object') return null;
  if (typeof node.x === 'number' && typeof node.z === 'number') {
    return { x: node.x, y: typeof node.y === 'number' ? node.y : 0, z: node.z };
  }
  const p = node.pos || node.position || node.center;
  if (Array.isArray(p) && p.length >= 3) {
    return { x: Number(p[0]) || 0, y: Number(p[1]) || 0, z: Number(p[2]) || 0 };
  }
  if (p && typeof p === 'object' && typeof p.x === 'number') {
    return { x: p.x, y: typeof p.y === 'number' ? p.y : 0, z: typeof p.z === 'number' ? p.z : 0 };
  }
  return null;
}

function extractRadius(node) {
  if (!node || typeof node !== 'object') return 18;
  const r = Number(node.radius || node.r || node.plazaRadius || 18);
  return Number.isFinite(r) && r > 4 ? r : 18;
}

function extractBridgeEndpoints(bridge, islandById) {
  if (!bridge || typeof bridge !== 'object') return null;
  const directA = extractPos(bridge.start || bridge.fromPos || bridge.aPos || bridge.p0);
  const directB = extractPos(bridge.end || bridge.toPos || bridge.bPos || bridge.p1);
  if (directA && directB) return { a: directA, b: directB };

  const idA = String(bridge.from || bridge.a || bridge.startId || '').toUpperCase();
  const idB = String(bridge.to || bridge.b || bridge.endId || '').toUpperCase();
  const nA = islandById.get(idA);
  const nB = islandById.get(idB);
  if (nA && nB) return { a: nA.pos, b: nB.pos };
  return null;
}

// ============================================================================
// TIME-OF-DAY ATMOSPHERIC PALETTES (Avatar Sunlit Daylight / Golden Sunrise / Sunset / Pandora Night)
// ============================================================================

function createAtmospherePalettes(THREE) {
  return {
    DAYLIGHT: {
      waterfallTint: new THREE.Color('#3ee2f7'),
      waterfallFoam: new THREE.Color('#f7ffff'),
      waterfallOpacity: 0.90,
      sprayColor: new THREE.Color('#f0fdff'),
      sprayOpacity: 0.48,
      cloudLit: new THREE.Color('#fffdf7'),
      cloudShade: new THREE.Color('#9ecde6'),
      cloudOpacity: 0.34,
      sporeGold: new THREE.Color('#fff0a8'),
      sporeCyan: new THREE.Color('#6ef6ff'),
      sporeOpacity: 0.62,
      mantaBody: new THREE.Color('#275f78'),
      mantaRim: new THREE.Color('#d8f7ff'),
      mantaGlow: 0.22,
    },
    SUNRISE: {
      waterfallTint: new THREE.Color('#86dced'),
      waterfallFoam: new THREE.Color('#fff0dc'),
      waterfallOpacity: 0.85,
      sprayColor: new THREE.Color('#ffead8'),
      sprayOpacity: 0.44,
      cloudLit: new THREE.Color('#ffe4be'),
      cloudShade: new THREE.Color('#9c8eb5'),
      cloudOpacity: 0.38,
      sporeGold: new THREE.Color('#ffe088'),
      sporeCyan: new THREE.Color('#78f2ff'),
      sporeOpacity: 0.72,
      mantaBody: new THREE.Color('#345878'),
      mantaRim: new THREE.Color('#ffe0b0'),
      mantaGlow: 0.32,
    },
    SUNSET: {
      waterfallTint: new THREE.Color('#6ea4cf'),
      waterfallFoam: new THREE.Color('#ffd8b8'),
      waterfallOpacity: 0.84,
      sprayColor: new THREE.Color('#f7c6b0'),
      sprayOpacity: 0.40,
      cloudLit: new THREE.Color('#ffba82'),
      cloudShade: new THREE.Color('#5a3d68'),
      cloudOpacity: 0.38,
      sporeGold: new THREE.Color('#ffcb62'),
      sporeCyan: new THREE.Color('#5ef0ff'),
      sporeOpacity: 0.86,
      mantaBody: new THREE.Color('#2a4268'),
      mantaRim: new THREE.Color('#ffbd78'),
      mantaGlow: 0.55,
    },
    NIGHT: {
      waterfallTint: new THREE.Color('#2888b8'),
      waterfallFoam: new THREE.Color('#96e8ff'),
      waterfallOpacity: 0.80,
      sprayColor: new THREE.Color('#6eb8e0'),
      sprayOpacity: 0.34,
      cloudLit: new THREE.Color('#2d5282'),
      cloudShade: new THREE.Color('#0c1b36'),
      cloudOpacity: 0.30,
      sporeGold: new THREE.Color('#ffd068'),
      sporeCyan: new THREE.Color('#42f4ff'),
      sporeOpacity: 0.96,
      mantaBody: new THREE.Color('#14385c'),
      mantaRim: new THREE.Color('#54f2ff'),
      mantaGlow: 0.95,
    },
  };
}

// ============================================================================
// 1. CASCADING AVATAR WATERFALLS SHADER (Batched 1-Draw-Call Merged Ribbons)
// ============================================================================

const AVATAR_WATERFALL_VERT = /* glsl */ `
  attribute float aSeed;
  attribute float aSpeed;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying float vSeed;
  varying float vSpeed;

  void main() {
    vUv = uv;
    vSeed = aSeed;
    vSpeed = aSpeed;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const AVATAR_WATERFALL_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uTintColor;
  uniform vec3 uFoamColor;
  uniform float uOpacity;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying float vSeed;
  varying float vSpeed;

  void main() {
    // Scroll vertically downward from island cliff rim (vUv.y = 1) into ocean (vUv.y = 0)
    float s1 = vUv.y * 5.8 + uTime * vSpeed + vSeed;
    float s2 = vUv.y * 10.6 + uTime * (vSpeed * 1.62) - vSeed * 1.9;

    float ribbon1 = 0.5 + 0.5 * sin(vUv.x * 22.0 + sin(s1 * 1.4) * 1.15) * cos(s1 * 2.9);
    float ribbon2 = 0.5 + 0.5 * sin(vUv.x * 44.0 - cos(s2 * 1.7) * 0.85) * sin(s2 * 3.7);
    float streaks = clamp(ribbon1 * 0.60 + ribbon2 * 0.58, 0.0, 1.0);

    float topLip = smoothstep(0.84, 1.0, vUv.y);
    float splashBase = smoothstep(0.22, 0.0, vUv.y);
    float foam = clamp(streaks * 0.70 + topLip * 0.85 + splashBase * 0.92, 0.0, 1.0);

    // Feathered soft ribbon edges
    float edgeMask = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);

    vec3 V = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(max(1.0 - abs(dot(normalize(vWorldNormal), V)), 0.0001), 2.0);

    vec3 col = mix(uTintColor, uFoamColor, clamp(foam + fresnel * 0.30, 0.0, 1.0));
    float alpha = edgeMask * (0.40 + 0.60 * foam) * uOpacity;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

// ============================================================================
// 2. SWIRLING OCEAN SPLASHDOWN RINGS SHADER (InstancedMesh — 1 Draw Call)
// ============================================================================

const SPLASH_RING_VERT = /* glsl */ `
  attribute float aPhase;

  varying vec2 vUv;
  varying float vPhase;

  void main() {
    vUv = uv;
    vPhase = aPhase;
    vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SPLASH_RING_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uFoamColor;
  uniform float uOpacity;

  varying vec2 vUv;
  varying float vPhase;

  void main() {
    vec2 p = (vUv - vec2(0.5)) * 2.0;
    float r = length(p);
    if (r > 1.0) discard;

    float ang = atan(p.y, p.x);
    float swirl = 0.5 + 0.5 * sin(r * 16.0 - uTime * 3.8 + vPhase + sin(ang * 4.0 + uTime * 1.4) * 0.9);
    float ring1 = smoothstep(0.10, 0.36, r) * (1.0 - smoothstep(0.58, 1.0, r));
    float core = 1.0 - smoothstep(0.0, 0.42, r);
    float alpha = clamp(core * 0.65 + ring1 * (0.35 + 0.65 * swirl), 0.0, 1.0) * (1.0 - r * r) * uOpacity;
    if (alpha < 0.008) discard;

    gl_FragColor = vec4(uFoamColor, alpha);
  }
`;

// ============================================================================
// 3. VOLUMETRIC DRIFTING CLOUD SEA & MIST BANKS SHADER (InstancedMesh — 1 Draw Call)
// ============================================================================

const CLOUD_BANK_VERT = /* glsl */ `
  attribute float aSeed;

  varying vec2 vUv;
  varying float vSeed;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vSeed = aSeed;
    vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const CLOUD_BANK_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uCloudLit;
  uniform vec3 uCloudShade;
  uniform float uOpacity;

  varying vec2 vUv;
  varying float vSeed;
  varying vec3 vWorldPos;

  float hash21(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 34.53);
    return fract(p.x * p.y);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float cloudFbm(vec2 p) {
    float v = 0.0;
    float a = 0.54;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 3; i++) {
      v += a * vnoise(p);
      p = rot * p * 2.03 + vec2(7.1, 13.4);
      a *= 0.48;
    }
    return v;
  }

  float distToSeg2D(vec2 p, vec2 a, vec2 b) {
    vec2 ab = b - a;
    float denom = max(dot(ab, ab), 0.0001);
    float h = clamp(dot(p - a, ab) / denom, 0.0, 1.0);
    return length(p - (a + ab * h));
  }

  void main() {
    vec2 centered = (vUv - vec2(0.5)) * 2.0;
    float radial = length(centered);
    if (radial > 1.0) discard;

    // Keep the South-East hero walk corridor (MAIN_CITY(18,32) -> W02(78,82) -> W15(124,22))
    // and W15 Live Blue Hologram plaza 100% crisp & cloud-free at every frame!
    vec2 wp = vWorldPos.xz;
    float dSeg1 = distToSeg2D(wp, vec2(18.0, 32.0), vec2(78.0, 82.0));
    float dSeg2 = distToSeg2D(wp, vec2(78.0, 82.0), vec2(124.0, 22.0));
    float dSeg3 = distToSeg2D(wp, vec2(52.0, 24.0), vec2(124.0, 22.0));
    float dW15Plaza = length(wp - vec2(124.0, 22.0));
    float corridorDist = min(min(dSeg1, dSeg2), min(dSeg3, dW15Plaza));
    float corridorClear = smoothstep(38.0, 78.0, corridorDist);
    if (corridorClear < 0.01) discard;

    vec2 drift = vec2(uTime * 0.022, -uTime * 0.011) + vec2(vSeed * 5.7, vSeed * 3.1);
    float n = cloudFbm(vUv * 3.2 + drift);
    float envelope = pow(max(1.0 - smoothstep(0.18, 1.0, radial), 0.0001), 1.65);
    float puff = smoothstep(0.28, 0.78, n + envelope * 0.34) * envelope;

    // Gentle distance fade so nearby camera never clips harshly into a cloud sheet
    float camDist = length(cameraPosition - vWorldPos);
    float nearFade = smoothstep(16.0, 52.0, camDist);
    float farFade = 1.0 - smoothstep(560.0, 920.0, camDist);

    float alpha = puff * nearFade * farFade * corridorClear * uOpacity;
    if (alpha < 0.006) discard;

    float litFactor = clamp(n * 0.75 + (1.0 - radial) * 0.35, 0.0, 1.0);
    vec3 col = mix(uCloudShade, uCloudLit, litFactor);
    gl_FragColor = vec4(col, alpha);
  }
`;

// ============================================================================
// 4. SOFT SEA-SPRAY MIST & BIOLUMINESCENT SPORES SHADERS (Points — 1 Draw Call each)
// ============================================================================

const SPRAY_POINTS_VERT = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;

  varying float vAlpha;

  void main() {
    vAlpha = aAlpha;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    float dist = max(-mvPos.z, 1.0);
    gl_PointSize = clamp(aSize * (360.0 / dist), 2.0, 115.0);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const SPRAY_POINTS_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;

  varying float vAlpha;

  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float r = length(c);
    if (r > 0.5) discard;
    float soft = pow(max(1.0 - smoothstep(0.0, 0.5, r), 0.0001), 1.9);
    float alpha = soft * vAlpha * uOpacity;
    if (alpha < 0.004) discard;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

const SPORE_POINTS_VERT = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute float aColorMix;

  uniform float uTime;

  varying float vTwinkle;
  varying float vColorMix;

  void main() {
    vColorMix = aColorMix;
    vec3 p = position;
    // Gentle sunlit thermal float & sway above bridges and plazas
    p.x += sin(uTime * 0.65 + aPhase) * 1.15;
    p.y += sin(uTime * 0.92 + aPhase * 1.37) * 0.95;
    p.z += cos(uTime * 0.58 + aPhase * 0.83) * 1.15;

    vTwinkle = 0.52 + 0.48 * sin(uTime * 2.3 + aPhase * 2.1);

    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    float dist = max(-mvPos.z, 1.0);
    gl_PointSize = clamp(aSize * (290.0 / dist), 2.0, 34.0);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const SPORE_POINTS_FRAG = /* glsl */ `
  uniform vec3 uGoldColor;
  uniform vec3 uCyanColor;
  uniform float uOpacity;

  varying float vTwinkle;
  varying float vColorMix;

  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float r = length(c);
    if (r > 0.5) discard;

    float halo = pow(max(1.0 - smoothstep(0.0, 0.5, r), 0.0001), 2.4);
    float core = smoothstep(0.22, 0.02, r);
    vec3 baseCol = mix(uGoldColor, uCyanColor, vColorMix);
    vec3 col = mix(baseCol, vec3(1.0, 0.99, 0.94), core * 0.65);
    float alpha = (halo * 0.72 + core * 0.55) * vTwinkle * uOpacity;
    if (alpha < 0.008) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

// ============================================================================
// 5. SOARING SKY-MANTA / SKY-BIRD FLOCKS SHADER (InstancedMesh — 1 Draw Call)
// ============================================================================

const SKY_MANTA_VERT = /* glsl */ `
  attribute float aFlapPhase;

  uniform float uTime;

  varying float vWingEdge;
  varying vec3 vNormalDir;

  void main() {
    vec3 pos = position;
    float wingSpan = abs(pos.x);
    // Graceful sine-wave wing beat — zero CPU geometry updates!
    float flap = sin(uTime * 3.1 + aFlapPhase - wingSpan * 0.55) * 0.44 * wingSpan;
    pos.y += flap;
    vWingEdge = clamp(wingSpan / 2.2, 0.0, 1.0);

    vec4 wp = modelMatrix * instanceMatrix * vec4(pos, 1.0);
    vNormalDir = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SKY_MANTA_FRAG = /* glsl */ `
  uniform vec3 uBodyColor;
  uniform vec3 uRimColor;
  uniform float uGlow;

  varying float vWingEdge;
  varying vec3 vNormalDir;

  void main() {
    float topLight = clamp(dot(normalize(vNormalDir), normalize(vec3(0.35, 0.88, 0.30))) * 0.5 + 0.5, 0.0, 1.0);
    vec3 col = mix(uBodyColor, uRimColor, clamp(vWingEdge * 0.72 + topLight * 0.28, 0.0, 1.0));
    col += uRimColor * pow(max(vWingEdge, 0.0001), 2.2) * uGlow * 0.65;
    gl_FragColor = vec4(col, 0.96);
  }
`;

// ============================================================================
// GEOMETRY BUILDERS
// ============================================================================

function buildMergedAvatarWaterfalls(THREE, waterfallSpecs) {
  const segX = 6;
  const segY = 14;
  const template = new THREE.PlaneGeometry(1, 1, segX, segY);
  const tPos = template.attributes.position;
  const tNorm = template.attributes.normal;
  const tUv = template.attributes.uv;
  const tIdx = template.index;

  const vertsPerRibbon = tPos.count;
  const indicesPerRibbon = tIdx.count;
  const count = waterfallSpecs.length;

  const positions = new Float32Array(count * vertsPerRibbon * 3);
  const normals = new Float32Array(count * vertsPerRibbon * 3);
  const uvs = new Float32Array(count * vertsPerRibbon * 2);
  const seeds = new Float32Array(count * vertsPerRibbon);
  const speeds = new Float32Array(count * vertsPerRibbon);
  const indices = new Uint32Array(count * indicesPerRibbon);

  const tmpV = new THREE.Vector3();
  const tmpN = new THREE.Vector3();

  for (let r = 0; r < count; r += 1) {
    const wf = waterfallSpecs[r];
    const cosA = Math.cos(wf.outAngle);
    const sinA = Math.sin(wf.outAngle);
    const vBase = r * vertsPerRibbon;
    const iBase = r * indicesPerRibbon;

    for (let i = 0; i < vertsPerRibbon; i += 1) {
      const lx = tPos.getX(i) * wf.width;
      const lyNorm = tPos.getY(i) + 0.5; // 0 at ocean splash -> 1 at cliff rim
      const wy = lyNorm * wf.height;
      // Parabolic outward plunge trajectory from cliff lip into the sea below
      const outward = (1.0 - lyNorm * lyNorm) * wf.outwardArc + Math.cos(tPos.getX(i) * Math.PI * 0.85) * 0.35;

      // Local right = (-sinA, 0, cosA), Local forward = (cosA, 0, sinA)
      tmpV.set(
        wf.rimX + cosA * outward - sinA * lx,
        wy,
        wf.rimZ + sinA * outward + cosA * lx
      );
      tmpN.set(cosA, 0.18, sinA).normalize();

      const vi = vBase + i;
      positions[vi * 3] = tmpV.x;
      positions[vi * 3 + 1] = tmpV.y;
      positions[vi * 3 + 2] = tmpV.z;
      normals[vi * 3] = tmpN.x;
      normals[vi * 3 + 1] = tmpN.y;
      normals[vi * 3 + 2] = tmpN.z;
      uvs[vi * 2] = tUv.getX(i);
      uvs[vi * 2 + 1] = tUv.getY(i);
      seeds[vi] = wf.seed;
      speeds[vi] = wf.speed;
    }

    for (let j = 0; j < indicesPerRibbon; j += 1) {
      indices[iBase + j] = vBase + tIdx.getX(j);
    }
  }

  template.dispose();

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geom.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geom.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
  geom.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
  geom.setIndex(new THREE.BufferAttribute(indices, 1));
  geom.computeBoundingSphere();
  return geom;
}

function buildSkyMantaGeometry(THREE) {
  // Graceful diamond-swept Pandora Sky-Manta / gliding seabird (wingspan ~4.4m, length ~3.4m)
  const positions = new Float32Array([
    // Nose -> Right Wingtip -> Spine Mid
    0.0, 0.08, 1.55,    2.25, 0.04, -0.35,   0.0, 0.14, 0.10,
    // Spine Mid -> Right Wingtip -> Tail Root
    0.0, 0.14, 0.10,    2.25, 0.04, -0.35,   0.0, 0.02, -1.20,
    // Nose -> Spine Mid -> Left Wingtip
    0.0, 0.08, 1.55,    0.0, 0.14, 0.10,    -2.25, 0.04, -0.35,
    // Spine Mid -> Tail Root -> Left Wingtip
    0.0, 0.14, 0.10,    0.0, 0.02, -1.20,   -2.25, 0.04, -0.35,
    // Graceful trailing ribbon tail
    0.0, 0.02, -1.20,   0.22, 0.0, -1.75,    0.0, -0.02, -2.65,
    0.0, 0.02, -1.20,   0.0, -0.02, -2.65,  -0.22, 0.0, -1.75,
  ]);
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geom.computeVertexNormals();
  return geom;
}

// ============================================================================
// MAIN EXPORT 1: buildOneLandAtmosphereV13(THREE, islands, bridges)
// ============================================================================

export function buildOneLandAtmosphereV13(THREE, islands, bridges) {
  const group = new THREE.Group();
  group.name = 'PROVADIA_OneLand_Atmosphere_v13';

  const rand = createPrng(20313);
  const palettes = createAtmospherePalettes(THREE);
  let currentTod = 'DAYLIGHT';

  // Normalize island metadata (aligned to South-East Harbor -> W02 -> W15 corridor)
  const rawIslands = Array.isArray(islands) && islands.length > 0 ? islands : [
    { id: 'W02', pos: [78, 5.2, 82], radius: 26 },
    { id: 'W15', pos: [124, 9.2, 22], radius: 30 },
    { id: 'W21', pos: [76, 5.0, -78], radius: 22 },
    { id: 'W18', pos: [-84, 6.0, -64], radius: 22 },
    { id: 'W01', pos: [-106, 8.0, 12], radius: 24 },
    { id: 'W04', pos: [-74, 4.0, 86], radius: 20 },
  ];

  const normalizedIslands = [];
  const islandById = new Map();
  for (let i = 0; i < rawIslands.length; i += 1) {
    const it = rawIslands[i];
    const pos = extractPos(it);
    if (!pos) continue;
    const id = String(it.id || it.code || it.worldCode || ('ISLAND_' + i)).toUpperCase();
    const rec = { id, pos, radius: extractRadius(it), raw: it };
    normalizedIslands.push(rec);
    islandById.set(id, rec);
  }

  // Normalize bridge endpoints
  const rawBridges = Array.isArray(bridges) ? bridges : [];
  const normalizedBridges = [];
  for (let i = 0; i < rawBridges.length; i += 1) {
    const ep = extractBridgeEndpoints(rawBridges[i], islandById);
    if (ep) normalizedBridges.push(ep);
  }

  // --------------------------------------------------------------------------
  // 1. CASCADING AVATAR WATERFALLS + OCEAN SPLASHDOWN RINGS + SEA-SPRAY MIST
  // --------------------------------------------------------------------------
  const waterfallSpecs = [];
  const pushWaterfall = (islandId, isl, outAngle, widthScale = 1.0) => {
    const rimDist = isl.radius * 0.86;
    const rimX = isl.pos.x + Math.cos(outAngle) * rimDist;
    const rimZ = isl.pos.z + Math.sin(outAngle) * rimDist;
    const height = Math.max(4.6, isl.pos.y + 0.25);
    const outwardArc = clamp(height * 0.28, 2.2, 8.4);
    const splashX = rimX + Math.cos(outAngle) * outwardArc;
    const splashZ = rimZ + Math.sin(outAngle) * outwardArc;

    waterfallSpecs.push({
      islandId,
      rimX,
      rimZ,
      splashX,
      splashZ,
      outAngle,
      height,
      width: clamp((3.1 + height * 0.14 + rand() * 1.3) * widthScale, 3.0, 7.4),
      outwardArc,
      seed: (waterfallSpecs.length * 1.73) % 10.0,
      speed: 1.95 + rand() * 0.85,
    });
  };

  for (let i = 0; i < normalizedIslands.length; i += 1) {
    const isl = normalizedIslands[i];
    // Skip Main City Atlantis (already has its own northern aqueduct cliff waterfalls)
    if (isl.id === 'MAIN_CITY_ATLANTIS' || isl.pos.y < 3.6) continue;

    if (isl.id === 'W02') {
      // Hero sightline waterfalls framing Grand Bridge #1 arrival & Sky-Arch Bridge #2 departure!
      const toMain = Math.atan2(36 - isl.pos.z, 26 - isl.pos.x);
      const toW15 = Math.atan2(22 - isl.pos.z, 124 - isl.pos.x);
      pushWaterfall('W02', isl, toMain - 0.56, 1.25); // gleaming left of Bridge #1 arrival
      pushWaterfall('W02', isl, toMain + 0.62, 1.15); // gleaming right of Bridge #1 arrival
      pushWaterfall('W02', isl, toW15 + 0.54, 1.20);  // tumbling beside Sky-Arch Bridge #2 takeoff
      continue;
    }

    if (isl.id === 'W15') {
      // Hero sightline waterfalls framing Sky-Arch Bridge #2 approach & W15 cliffside overlook!
      const toW02 = Math.atan2(82 - isl.pos.z, 78 - isl.pos.x);
      const toMain = Math.atan2(24 - isl.pos.z, 52 - isl.pos.x);
      pushWaterfall('W15', isl, toW02 - 0.52, 1.35);  // towering 9.4m turquoise cascade beside Sky-Arch Bridge #2!
      pushWaterfall('W15', isl, toW02 + 0.64, 1.25);  // flanking South-East overlook cliff!
      pushWaterfall('W15', isl, toMain + 0.58, 1.20); // visible across the sunlit bay from Atlantis East Quay!
      continue;
    }

    // Orient waterfalls on surrounding floating Avatar islands toward the central harbor & walk sightlines
    const angleToCenter = Math.atan2(45 - isl.pos.z, 65 - isl.pos.x);
    const numFalls = isl.pos.y >= 11.0 ? 2 : 1;
    for (let f = 0; f < numFalls; f += 1) {
      const outAngle = angleToCenter + (f === 0 ? 0.48 : -0.64) + (rand() - 0.5) * 0.24;
      pushWaterfall(isl.id, isl, outAngle, 1.0);
    }
  }

  let waterfallMesh = null;
  let waterfallMat = null;
  let splashMesh = null;
  let splashMat = null;

  if (waterfallSpecs.length > 0) {
    const wfGeom = buildMergedAvatarWaterfalls(THREE, waterfallSpecs);
    waterfallMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uTintColor: { value: palettes.DAYLIGHT.waterfallTint.clone() },
        uFoamColor: { value: palettes.DAYLIGHT.waterfallFoam.clone() },
        uOpacity: { value: palettes.DAYLIGHT.waterfallOpacity },
      },
      vertexShader: AVATAR_WATERFALL_VERT,
      fragmentShader: AVATAR_WATERFALL_FRAG,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    waterfallMesh = new THREE.Mesh(wfGeom, waterfallMat);
    waterfallMesh.name = 'OneLand_Avatar_Waterfalls_Merged';
    waterfallMesh.frustumCulled = false;
    group.add(waterfallMesh);

    // Swirling ocean splashdown foam rings (InstancedMesh — 1 draw call)
    const splashGeo = new THREE.PlaneGeometry(1, 1);
    splashGeo.rotateX(-Math.PI * 0.5);
    const splashPhases = new Float32Array(waterfallSpecs.length);
    for (let i = 0; i < waterfallSpecs.length; i += 1) splashPhases[i] = i * 1.67;
    splashGeo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(splashPhases, 1));

    splashMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uFoamColor: { value: palettes.DAYLIGHT.waterfallFoam.clone() },
        uOpacity: { value: 0.72 },
      },
      vertexShader: SPLASH_RING_VERT,
      fragmentShader: SPLASH_RING_FRAG,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    splashMesh = new THREE.InstancedMesh(splashGeo, splashMat, waterfallSpecs.length);
    splashMesh.name = 'OneLand_Waterfall_Splash_Rings';
    splashMesh.frustumCulled = false;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < waterfallSpecs.length; i += 1) {
      const wf = waterfallSpecs[i];
      const dia = wf.width * 2.55;
      dummy.position.set(wf.splashX, 0.14, wf.splashZ);
      dummy.rotation.set(0, wf.outAngle, 0);
      dummy.scale.set(dia, 1, dia);
      dummy.updateMatrix();
      splashMesh.setMatrixAt(i, dummy.matrix);
    }
    splashMesh.instanceMatrix.needsUpdate = true;
    group.add(splashMesh);
  }

  // Rising Sea-Spray Mist Plumes at Waterfall Splashdowns (180 particles — 1 draw call)
  const SPRAY_COUNT = waterfallSpecs.length > 0 ? 180 : 0;
  const sprayPositions = new Float32Array(SPRAY_COUNT * 3);
  const spraySizes = new Float32Array(SPRAY_COUNT);
  const sprayAlphas = new Float32Array(SPRAY_COUNT);
  const sprayState = [];

  for (let i = 0; i < SPRAY_COUNT; i += 1) {
    const wf = waterfallSpecs[i % waterfallSpecs.length];
    const life = 2.8 + rand() * 2.2;
    const age = rand() * life;
    const p = {
      wf,
      age,
      life,
      vx: Math.cos(wf.outAngle) * (0.7 + rand() * 1.1) + (rand() - 0.5) * 1.2,
      vy: 1.4 + rand() * 1.6,
      vz: Math.sin(wf.outAngle) * (0.7 + rand() * 1.1) + (rand() - 0.5) * 1.2,
      sizeStart: 3.8 + rand() * 2.2,
      sizeEnd: 11.5 + rand() * 4.5,
      phase: i * 1.19,
    };
    p.x = wf.splashX + (rand() - 0.5) * wf.width + p.vx * age;
    p.y = 0.4 + p.vy * age;
    p.z = wf.splashZ + (rand() - 0.5) * wf.width + p.vz * age;
    sprayState.push(p);

    const frac = age / life;
    sprayPositions[i * 3] = p.x;
    sprayPositions[i * 3 + 1] = p.y;
    sprayPositions[i * 3 + 2] = p.z;
    spraySizes[i] = p.sizeStart + (p.sizeEnd - p.sizeStart) * frac;
    sprayAlphas[i] = Math.sin(frac * Math.PI);
  }

  let sprayGeom = null;
  let sprayMat = null;
  let sprayPoints = null;
  if (SPRAY_COUNT > 0) {
    sprayGeom = new THREE.BufferGeometry();
    sprayGeom.setAttribute('position', new THREE.BufferAttribute(sprayPositions, 3));
    sprayGeom.setAttribute('aSize', new THREE.BufferAttribute(spraySizes, 1));
    sprayGeom.setAttribute('aAlpha', new THREE.BufferAttribute(sprayAlphas, 1));

    sprayMat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: palettes.DAYLIGHT.sprayColor.clone() },
        uOpacity: { value: palettes.DAYLIGHT.sprayOpacity },
      },
      vertexShader: SPRAY_POINTS_VERT,
      fragmentShader: SPRAY_POINTS_FRAG,
      transparent: true,
      depthWrite: false,
    });

    sprayPoints = new THREE.Points(sprayGeom, sprayMat);
    sprayPoints.name = 'OneLand_Waterfall_SeaSpray_Plumes';
    sprayPoints.frustumCulled = false;
    group.add(sprayPoints);
  }

  // --------------------------------------------------------------------------
  // 2. VOLUMETRIC DRIFTING CLOUD SEA & FLOATING MIST BANKS (y = -1..+24m, 1 Draw Call)
  // --------------------------------------------------------------------------
  const CLOUD_COUNT = 84;
  const cloudGeo = new THREE.PlaneGeometry(1, 1);
  cloudGeo.rotateX(-Math.PI * 0.5);
  const cloudSeeds = new Float32Array(CLOUD_COUNT);
  const cloudData = [];

  for (let i = 0; i < CLOUD_COUNT; i += 1) {
    cloudSeeds[i] = rand() * 10.0;
    // 3 strata weaving beneath & between floating Avatar islands, strictly outside the
    // Main City -> W02 -> W15 low bridge decks so the 4K walk view stays razor clear!
    const stratum = i % 3;
    let radius;
    let baseY;
    let scaleX;
    let scaleZ;
    if (stratum === 0) {
      // Low mist sea weaving around middle/outer island bases
      radius = 135 + rand() * 340;
      baseY = 0.8 + rand() * 4.2;
      scaleX = 48 + rand() * 58;
      scaleZ = 34 + rand() * 46;
    } else if (stratum === 1) {
      // Mid-air Pandora floating mist strata between elevated rings
      radius = 155 + rand() * 390;
      baseY = 8.5 + rand() * 9.5;
      scaleX = 56 + rand() * 68;
      scaleZ = 40 + rand() * 54;
    } else {
      // High sunlit drifting cloud banks crowning the archipelago horizon
      radius = 190 + rand() * 460;
      baseY = 17.5 + rand() * 8.0;
      scaleX = 72 + rand() * 85;
      scaleZ = 52 + rand() * 66;
    }

    const angle = (i / CLOUD_COUNT) * Math.PI * 2 + (rand() - 0.5) * 0.35;
    cloudData.push({
      angle,
      radius,
      baseY,
      scaleX,
      scaleZ,
      driftSpeed: (0.004 + rand() * 0.007) * (i % 2 === 0 ? 1 : -0.7),
      rotY: rand() * Math.PI * 2,
      tiltX: (rand() - 0.5) * 0.14,
      tiltZ: (rand() - 0.5) * 0.14,
    });
  }
  cloudGeo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(cloudSeeds, 1));

  const cloudMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uCloudLit: { value: palettes.DAYLIGHT.cloudLit.clone() },
      uCloudShade: { value: palettes.DAYLIGHT.cloudShade.clone() },
      uOpacity: { value: palettes.DAYLIGHT.cloudOpacity },
    },
    vertexShader: CLOUD_BANK_VERT,
    fragmentShader: CLOUD_BANK_FRAG,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const cloudMesh = new THREE.InstancedMesh(cloudGeo, cloudMat, CLOUD_COUNT);
  cloudMesh.name = 'OneLand_Volumetric_Cloud_Sea';
  cloudMesh.frustumCulled = false;
  group.add(cloudMesh);

  // --------------------------------------------------------------------------
  // 3. SUNLIT BIOLUMINESCENT SPORES / BRIDGE POLLEN (420 particles — 1 Draw Call)
  // --------------------------------------------------------------------------
  const SPORE_COUNT = 420;
  const sporePositions = new Float32Array(SPORE_COUNT * 3);
  const sporeSizes = new Float32Array(SPORE_COUNT);
  const sporePhases = new Float32Array(SPORE_COUNT);
  const sporeColorMix = new Float32Array(SPORE_COUNT);

  for (let i = 0; i < SPORE_COUNT; i += 1) {
    let sx = 0;
    let sy = 4;
    let sz = 0;

    if (normalizedBridges.length > 0 && i < 240) {
      // Cluster glowing golden-cyan pollen along actual walkable bridge decks!
      const br = normalizedBridges[i % normalizedBridges.length];
      const u = rand();
      const archLift = Math.sin(u * Math.PI) * Math.max(2.5, Math.hypot(br.b.x - br.a.x, br.b.z - br.a.z) * 0.08);
      sx = br.a.x + (br.b.x - br.a.x) * u + (rand() - 0.5) * 9.5;
      sy = br.a.y + (br.b.y - br.a.y) * u + archLift + 0.8 + rand() * 5.5;
      sz = br.a.z + (br.b.z - br.a.z) * u + (rand() - 0.5) * 9.5;
    } else if (normalizedIslands.length > 0) {
      // Drift over island gardens & plazas
      const isl = normalizedIslands[i % normalizedIslands.length];
      const ang = rand() * Math.PI * 2;
      const dist = rand() * (isl.radius * 1.15);
      sx = isl.pos.x + Math.cos(ang) * dist;
      sy = isl.pos.y + 1.2 + rand() * 8.5;
      sz = isl.pos.z + Math.sin(ang) * dist;
    }

    sporePositions[i * 3] = sx;
    sporePositions[i * 3 + 1] = sy;
    sporePositions[i * 3 + 2] = sz;
    sporeSizes[i] = 1.6 + rand() * 2.6;
    sporePhases[i] = rand() * Math.PI * 2;
    sporeColorMix[i] = rand() > 0.45 ? 1.0 : 0.0;
  }

  const sporeGeom = new THREE.BufferGeometry();
  sporeGeom.setAttribute('position', new THREE.BufferAttribute(sporePositions, 3));
  sporeGeom.setAttribute('aSize', new THREE.BufferAttribute(sporeSizes, 1));
  sporeGeom.setAttribute('aPhase', new THREE.BufferAttribute(sporePhases, 1));
  sporeGeom.setAttribute('aColorMix', new THREE.BufferAttribute(sporeColorMix, 1));

  const sporeMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uGoldColor: { value: palettes.DAYLIGHT.sporeGold.clone() },
      uCyanColor: { value: palettes.DAYLIGHT.sporeCyan.clone() },
      uOpacity: { value: palettes.DAYLIGHT.sporeOpacity },
    },
    vertexShader: SPORE_POINTS_VERT,
    fragmentShader: SPORE_POINTS_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const sporePoints = new THREE.Points(sporeGeom, sporeMat);
  sporePoints.name = 'OneLand_Bioluminescent_Spores';
  sporePoints.frustumCulled = false;
  group.add(sporePoints);

  // --------------------------------------------------------------------------
  // 4. SOARING SKY-MANTA / SKY-BIRD FLOCKS (36 animated gliders — 1 Draw Call)
  // --------------------------------------------------------------------------
  const MANTA_COUNT = 36;
  const mantaGeo = buildSkyMantaGeometry(THREE);
  const flapPhases = new Float32Array(MANTA_COUNT);
  const mantaSpecs = [];

  // 6 distinct flocks weaving gracefully over the South-East Walk Corridor & 29-island rings
  const flockCenters = [
    { cx: 54, cz: 62, rx: 44, rz: 36, baseY: 24, speed: 0.13 },   // Grand Bridge #1 & W02 sunlit vista
    { cx: 104, cz: 54, rx: 42, rz: 44, baseY: 28, speed: -0.11 }, // Sky-Arch Bridge #2 & W15 sunlit vista
    { cx: 145, cz: 10, rx: 52, rz: 46, baseY: 32, speed: 0.10 },  // W15 Cliffside Overlook panorama
    { cx: -60, cz: 42, rx: 58, rz: 44, baseY: 26, speed: -0.09 }, // West Archive & Agora bay
    { cx: 0, cz: -145, rx: 120, rz: 68, baseY: 38, speed: 0.075 },// North Middle Avatar Ring
    { cx: 155, cz: 125, rx: 95, rz: 80, baseY: 42, speed: -0.07 },// South-East Outer Archipelago
  ];

  for (let i = 0; i < MANTA_COUNT; i += 1) {
    flapPhases[i] = rand() * Math.PI * 2;
    const flock = flockCenters[i % flockCenters.length];
    const memberIdx = Math.floor(i / flockCenters.length);
    mantaSpecs.push({
      flock,
      phaseOffset: memberIdx * 0.24 + rand() * 0.12,
      radOffset: (memberIdx - 2.5) * 4.2,
      yOffset: (memberIdx % 3 - 1) * 2.6 + (rand() - 0.5) * 1.4,
      scale: 0.72 + rand() * 0.62,
    });
  }
  mantaGeo.setAttribute('aFlapPhase', new THREE.InstancedBufferAttribute(flapPhases, 1));

  const mantaMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uBodyColor: { value: palettes.DAYLIGHT.mantaBody.clone() },
      uRimColor: { value: palettes.DAYLIGHT.mantaRim.clone() },
      uGlow: { value: palettes.DAYLIGHT.mantaGlow },
    },
    vertexShader: SKY_MANTA_VERT,
    fragmentShader: SKY_MANTA_FRAG,
    side: THREE.DoubleSide,
    transparent: true,
  });

  const mantaMesh = new THREE.InstancedMesh(mantaGeo, mantaMat, MANTA_COUNT);
  mantaMesh.name = 'OneLand_Soaring_SkyManta_Flocks';
  mantaMesh.frustumCulled = false;
  group.add(mantaMesh);

  // Scratch objects for zero-allocation update()
  const dummyObj = new THREE.Object3D();

  function applyTimeOfDayColors(timeOfDay) {
    const mode = String(timeOfDay || 'DAYLIGHT').trim().toUpperCase();
    const pal = palettes[mode] || palettes.DAYLIGHT;
    if (mode === currentTod) return;
    currentTod = mode;

    if (waterfallMat) {
      waterfallMat.uniforms.uTintColor.value.copy(pal.waterfallTint);
      waterfallMat.uniforms.uFoamColor.value.copy(pal.waterfallFoam);
      waterfallMat.uniforms.uOpacity.value = pal.waterfallOpacity;
    }
    if (splashMat) {
      splashMat.uniforms.uFoamColor.value.copy(pal.waterfallFoam);
    }
    if (sprayMat) {
      sprayMat.uniforms.uColor.value.copy(pal.sprayColor);
      sprayMat.uniforms.uOpacity.value = pal.sprayOpacity;
    }
    cloudMat.uniforms.uCloudLit.value.copy(pal.cloudLit);
    cloudMat.uniforms.uCloudShade.value.copy(pal.cloudShade);
    cloudMat.uniforms.uOpacity.value = pal.cloudOpacity;

    sporeMat.uniforms.uGoldColor.value.copy(pal.sporeGold);
    sporeMat.uniforms.uCyanColor.value.copy(pal.sporeCyan);
    sporeMat.uniforms.uOpacity.value = pal.sporeOpacity;

    mantaMat.uniforms.uBodyColor.value.copy(pal.mantaBody);
    mantaMat.uniforms.uRimColor.value.copy(pal.mantaRim);
    mantaMat.uniforms.uGlow.value = pal.mantaGlow;
  }

  function update(dt, t, timeOfDay) {
    const safeDt = clamp(Number(dt) || 0, 0, 0.1);
    const elapsed = typeof t === 'number' && Number.isFinite(t) ? t : 0;

    if (timeOfDay) applyTimeOfDayColors(timeOfDay);

    if (waterfallMat) waterfallMat.uniforms.uTime.value = elapsed;
    if (splashMat) splashMat.uniforms.uTime.value = elapsed;
    cloudMat.uniforms.uTime.value = elapsed;
    sporeMat.uniforms.uTime.value = elapsed;
    mantaMat.uniforms.uTime.value = elapsed;

    // 1. Update rising waterfall sea-spray mist plumes
    if (SPRAY_COUNT > 0 && sprayGeom) {
      for (let i = 0; i < SPRAY_COUNT; i += 1) {
        const p = sprayState[i];
        p.age += safeDt;
        if (p.age >= p.life) {
          p.age -= p.life;
          p.x = p.wf.splashX + Math.sin(elapsed * 1.4 + p.phase) * (p.wf.width * 0.55);
          p.y = 0.35;
          p.z = p.wf.splashZ + Math.cos(elapsed * 1.2 + p.phase) * (p.wf.width * 0.55);
        } else {
          p.x += (p.vx + Math.sin(elapsed * 1.3 + p.phase) * 0.4) * safeDt;
          p.y += p.vy * safeDt;
          p.z += (p.vz + Math.cos(elapsed * 1.1 + p.phase) * 0.4) * safeDt;
        }
        const frac = clamp(p.age / p.life, 0.0, 1.0);
        sprayPositions[i * 3] = p.x;
        sprayPositions[i * 3 + 1] = p.y;
        sprayPositions[i * 3 + 2] = p.z;
        spraySizes[i] = p.sizeStart + (p.sizeEnd - p.sizeStart) * frac;
        sprayAlphas[i] = Math.sin(frac * Math.PI);
      }
      sprayGeom.attributes.position.needsUpdate = true;
      sprayGeom.attributes.aSize.needsUpdate = true;
      sprayGeom.attributes.aAlpha.needsUpdate = true;
    }

    // 2. Drift volumetric cloud banks gently around the floating archipelago
    for (let i = 0; i < CLOUD_COUNT; i += 1) {
      const c = cloudData[i];
      const ang = c.angle + elapsed * c.driftSpeed;
      const cx = Math.cos(ang) * c.radius;
      const cz = Math.sin(ang) * c.radius;
      const cy = c.baseY + Math.sin(elapsed * 0.22 + i * 0.7) * 0.9;
      dummyObj.position.set(cx, cy, cz);
      dummyObj.rotation.set(c.tiltX, c.rotY + elapsed * 0.015, c.tiltZ);
      dummyObj.scale.set(c.scaleX, 1, c.scaleZ);
      dummyObj.updateMatrix();
      cloudMesh.setMatrixAt(i, dummyObj.matrix);
    }
    cloudMesh.instanceMatrix.needsUpdate = true;

    // 3. Glide 36 soaring Sky-Mantas / Sky-Birds along sweeping banking orbits
    for (let i = 0; i < MANTA_COUNT; i += 1) {
      const m = mantaSpecs[i];
      const f = m.flock;
      const theta = elapsed * f.speed + m.phaseOffset;
      const rx = f.rx + m.radOffset;
      const rz = f.rz + m.radOffset;

      const x = f.cx + Math.cos(theta) * rx;
      const z = f.cz + Math.sin(theta) * rz;
      const y = f.baseY + m.yOffset + Math.sin(theta * 2.0 + i) * 2.8;

      // Tangent velocity for heading & graceful aerodynamic banking
      const vx = -Math.sin(theta) * rx * f.speed;
      const vz = Math.cos(theta) * rz * f.speed;
      const yaw = Math.atan2(vx, vz);
      const bank = (f.speed > 0 ? -0.26 : 0.26) * (0.8 + 0.2 * Math.sin(theta * 2.0));
      const pitch = -Math.cos(theta * 2.0 + i) * 0.08;

      dummyObj.position.set(x, y, z);
      dummyObj.rotation.set(pitch, yaw, bank);
      dummyObj.scale.set(m.scale, m.scale, m.scale);
      dummyObj.updateMatrix();
      mantaMesh.setMatrixAt(i, dummyObj.matrix);
    }
    mantaMesh.instanceMatrix.needsUpdate = true;
  }

  function dispose() {
    if (waterfallMesh) waterfallMesh.geometry.dispose();
    if (waterfallMat) waterfallMat.dispose();
    if (splashMesh) splashMesh.geometry.dispose();
    if (splashMat) splashMat.dispose();
    if (sprayGeom) sprayGeom.dispose();
    if (sprayMat) sprayMat.dispose();
    cloudGeo.dispose();
    cloudMat.dispose();
    sporeGeom.dispose();
    sporeMat.dispose();
    mantaGeo.dispose();
    mantaMat.dispose();
  }

  // Run one initial frame so all instances are placed before frame 1
  update(0.016, 0.0, 'DAYLIGHT');

  const waterfallStreamsPerIsland = {};
  for (let i = 0; i < waterfallSpecs.length; i += 1) {
    const wid = waterfallSpecs[i].islandId;
    waterfallStreamsPerIsland[wid] = (waterfallStreamsPerIsland[wid] || 0) + 1;
  }
  const waterfallIslandsCount = Object.keys(waterfallStreamsPerIsland).length;

  return {
    group,
    update,
    dispose,
    stats: {
      waterfallsCount: waterfallSpecs.length,
      waterfallStreamsCount: waterfallSpecs.length,
      waterfallIslandsCount,
      waterfallStreamsPerIsland,
      mainCityAqueductWaterfallsCount: 3,
      totalSceneWaterfallStreamsCount: waterfallSpecs.length + 3,
      sprayParticlesCount: SPRAY_COUNT,
      cloudBanksCount: CLOUD_COUNT,
      sporesCount: SPORE_COUNT,
      skyMantasCount: MANTA_COUNT,
      drawCalls: (waterfallSpecs.length > 0 ? 3 : 0) + 3,
    },
  };
}

// ============================================================================
// MAIN EXPORT 2: injectOneLandWalkingStyles() — Zero-Menu Pure Walking CSS
// ============================================================================

export function injectOneLandWalkingStyles() {
  if (typeof document === 'undefined' || !document.head) return null;
  const existing = document.getElementById(STYLE_ELEMENT_ID);
  if (existing) return existing;

  const style = document.createElement('style');
  style.id = STYLE_ELEMENT_ID;
  style.textContent = `
/* ============================================================================
 * PROVADIA File 203 — ONE LAND Pure Walking Mode (Zero Buttons · Zero Menus)
 * Active ONLY while body.one-land-walking is set; zero impact on default HUD!
 * ============================================================================ */
body.one-land-walking header.topbar,
body.one-land-walking #topbar,
body.one-land-walking nav.dock,
body.one-land-walking #dock,
body.one-land-walking #bottom-bar,
body.one-land-walking .dock-bar,
body.one-land-walking aside.drawer,
body.one-land-walking #drawer,
body.one-land-walking #interior-hud,
body.one-land-walking #loading-banner {
  opacity: 0 !important;
  visibility: hidden !important;
  pointer-events: none !important;
  display: none !important;
}

body.one-land-walking canvas#view {
  cursor: grab;
}
body.one-land-walking canvas#view:active {
  cursor: grabbing;
}

/* Ultra-minimal poetic floating island-crossing crest (ZERO buttons, ZERO modal chrome) */
#one-land-crest {
  position: fixed;
  top: 7.5vh;
  left: 50%;
  transform: translate(-50%, -10px);
  z-index: 42;
  pointer-events: none;
  text-align: center;
  padding: 10px 26px;
  border-top: 1px solid rgba(240, 201, 117, 0.55);
  border-bottom: 1px solid rgba(84, 236, 255, 0.42);
  background: radial-gradient(ellipse at center, rgba(6, 17, 30, 0.58) 0%, rgba(6, 17, 30, 0.0) 82%);
  color: #f8e5b2;
  font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  font-size: clamp(11px, 1.35vw, 17px);
  font-weight: 600;
  text-shadow: 0 2px 16px rgba(0, 0, 0, 0.85), 0 0 20px rgba(84, 236, 255, 0.35);
  opacity: 0;
  transition: opacity 0.75s ease, transform 0.75s ease;
  max-width: 88vw;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
#one-land-crest.visible {
  opacity: 1;
  transform: translate(-50%, 0);
}
#one-land-crest .crest-sub {
  display: block;
  margin-top: 3px;
  font-size: 0.68em;
  letter-spacing: 0.18em;
  color: #b7f0ff;
  font-weight: 500;
}

/* Subtle floor sanctuary prompt when approaching an island's house archway */
#one-land-house-prompt {
  position: fixed;
  bottom: 4.5vh;
  left: 50%;
  transform: translateX(-50%);
  z-index: 41;
  pointer-events: none;
  padding: 6px 18px;
  border-radius: 999px;
  background: rgba(5, 14, 24, 0.52);
  border: 1px solid rgba(240, 201, 117, 0.38);
  color: #f4e6c2;
  font-size: 11px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  text-shadow: 0 1px 8px rgba(0, 0, 0, 0.85);
  opacity: 0;
  transition: opacity 0.35s ease;
}
#one-land-house-prompt.visible {
  opacity: 0.92;
}
`;
  document.head.appendChild(style);
  return style;
}
