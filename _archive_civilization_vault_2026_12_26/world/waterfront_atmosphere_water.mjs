/**
 * PROVADIA Guardian Corrections 049 — Atlantis Waterfront District v8.1
 * Lead Lighting, Atmosphere, Water & Environmental Animation Module
 *
 * Exports:
 *   createWaterfrontAtmosphereAndWater(THREE, scene, renderer)
 *
 * v8.1 Visual Upgrades:
 *   - Parallax-free 420m BackSide GLSL Sky Dome (camera-centered) so Sun, Crescent Moon,
 *     and water specular columns align accurately across every camera preset.
 *   - Distinct Eastern peach-gold SUNRISE sun disk & cool lavender-rose dawn sky vs.
 *     Western golden-amber SUNSET with softened (-30%) red cast preserving crisp stone,
 *     roof tile, and striped awning readability.
 *   - Non-collinear 5-wave + 2D procedural hash FBM noise Water GLSL shader eliminating
 *     venetian-blind stripe banding, with moon-aligned Night specular shimmer and
 *     localized quay/canal/bridge/pier exp(-dist) amber lantern reflection pockets.
 *   - Warm amber-honey clamped window ignition (0.75..1.15) with procedural dark-mullion
 *     emissiveMap mask so close-up windows show crisp timber mullions instead of flat white.
 *   - Clean 1024x1024 PCFSoftShadowMap directional shadows enabled on sun/moon light for
 *     real foundation shadows at SUNRISE, DAYLIGHT, SUNSET, and NIGHT (<= 10 dynamic lights).
 */

const VALID_MODES = ['SUNRISE', 'DAYLIGHT', 'SUNSET', 'NIGHT'];
const SMOKE_POOL_SIZE = 90;
const MIST_POOL_SIZE = 48;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / Math.max(edge1 - edge0, 1e-5), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}

/**
 * Generates a crisp 256x256 grayscale emissive mask matching paintWindowDayGlass
 * mullions & outer timber sash so lit windows glow warm honey-amber ONLY inside
 * the glass panes while frames & mullions stay sharp dark timber up close.
 */
function createWindowMullionEmissiveMap(THREE) {
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') {
    return null;
  }
  const s = 256;
  const canvas = document.createElement('canvas');
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Warm interior vignette (brightest in middle panes, gently softer at sash corners)
  const rad = ctx.createRadialGradient(s * 0.5, s * 0.52, s * 0.08, s * 0.5, s * 0.5, s * 0.64);
  rad.addColorStop(0.0, '#ffffff');
  rad.addColorStop(0.55, '#e8e8e8');
  rad.addColorStop(1.0, '#a6a6a6');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, s, s);

  // Subtle curtain/interior depth gradient near top of pane
  const topShade = ctx.createLinearGradient(0, 0, 0, s * 0.32);
  topShade.addColorStop(0.0, 'rgba(30,30,30,0.42)');
  topShade.addColorStop(1.0, 'rgba(30,30,30,0.0)');
  ctx.fillStyle = topShade;
  ctx.fillRect(0, 0, s, s * 0.32);

  // Fine leaded-glass 4x4 sub-grid (darkened lead lines)
  ctx.strokeStyle = '#242424';
  ctx.lineWidth = Math.max(3, Math.round(s * 0.016));
  for (let i = 1; i < 4; i++) {
    const p = (s / 4) * i;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, s);
    ctx.moveTo(0, p);
    ctx.lineTo(s, p);
    ctx.stroke();
  }

  // Primary dark timber outer sash frame & bold central cross mullions (zero glow)
  const frameW = Math.round(s * 0.072);
  const mullionW = Math.round(s * 0.048);
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, s, frameW);
  ctx.fillRect(0, s - frameW, s, frameW);
  ctx.fillRect(0, 0, frameW, s);
  ctx.fillRect(s - frameW, 0, frameW, s);
  ctx.fillRect(Math.round((s - mullionW) * 0.5), 0, mullionW, s);
  ctx.fillRect(0, Math.round((s - mullionW) * 0.5), s, mullionW);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function createTimePresets(THREE) {
  const normVec = (x, y, z) => new THREE.Vector3(x, y, z).normalize();

  return {
    SUNRISE: {
      label: 'Cool Periwinkle-Rose Eastern Sunrise',
      duskFactor: 0.36,
      exposure: 1.04,
      // Unmistakably distinct dawn palette: cool periwinkle-lavender zenith -> soft lilac-blue mid -> pastel rose-peach horizon
      skyZenith: new THREE.Color('#2b529e'),
      skyMid: new THREE.Color('#7088c8'),
      skyHorizon: new THREE.Color('#f4bea4'),
      horizonGlow: new THREE.Color('#ffe2be'),
      cloudColor: new THREE.Color('#ffe4d4'),
      cloudShadow: new THREE.Color('#6f7ea8'),
      fogColor: new THREE.Color('#c8d4e6'),
      fogDensity: 0.0020,
      // Clear Eastern-Central golden-rose sun disk framed in open sky gap above central aqueduct valley (unoccluded by hills or HUD!)
      sunDir: normVec(-0.14, 0.165, -0.976),
      sunColor: new THREE.Color('#ffe2b4'),
      sunDiscColor: new THREE.Color('#fff7dc'),
      sunIntensity: 2.70,
      sunVisibility: 1.0,
      sunElevationDeg: 9.5,
      sunAzimuthDeg: 351.8,
      moonDir: normVec(-0.55, 0.35, 0.76),
      moonColor: new THREE.Color('#cfe4ff'),
      moonVisibility: 0.0,
      starVisibility: 0.06,
      hemiSky: new THREE.Color('#9ec4ee'),
      hemiGround: new THREE.Color('#68584e'),
      hemiIntensity: 1.08,
      // Cool lavender-blue morning bounce keeping plaster & stone fresh and distinct from Sunset
      fillDir: normVec(-0.35, 0.44, 0.83),
      fillColor: new THREE.Color('#92c0f0'),
      fillIntensity: 0.68,
      lanternPointIntensity: 0.52,
      lanternPointColor: new THREE.Color('#ffbe70'),
      lanternPointDistance: 24,
      lanternEmissive: 0.62,
      waterDeep: new THREE.Color('#12446c'),
      waterShallow: new THREE.Color('#2c829a'),
      waterSpecColor: new THREE.Color('#ffe4b8'),
      waterSpecStrength: 1.32,
      warmReflection: 0.22,
      waterFoamColor: new THREE.Color('#f2ece6'),
      waterfallTint: new THREE.Color('#84deee'),
      waterfallFoam: new THREE.Color('#f6f8ff'),
      waterfallOpacity: 0.84,
      mistColor: new THREE.Color('#e6eef8'),
      mistOpacity: 0.32,
      smokeColor: new THREE.Color('#e4e8f0'),
      smokeOpacity: 0.30,
      lighthouseStrength: 0.28,
      lighthouseColor: new THREE.Color('#ffe0a4'),
    },

    DAYLIGHT: {
      label: 'Mediterranean Atlantean Daylight',
      duskFactor: 0.0,
      exposure: 1.04,
      skyZenith: new THREE.Color('#1c62a8'),
      skyMid: new THREE.Color('#4fa3de'),
      skyHorizon: new THREE.Color('#9ee0f5'),
      horizonGlow: new THREE.Color('#e0f6ff'),
      cloudColor: new THREE.Color('#ffffff'),
      cloudShadow: new THREE.Color('#9bc5e3'),
      fogColor: new THREE.Color('#9edcf2'),
      fogDensity: 0.0019,
      // High bright warm sun slightly seaward so front facades & arches gleam with crisp shadows
      sunDir: normVec(0.42, 0.78, 0.46),
      sunColor: new THREE.Color('#fff6de'),
      sunDiscColor: new THREE.Color('#fffef2'),
      sunIntensity: 3.05,
      sunVisibility: 1.0,
      sunElevationDeg: 51.3,
      sunAzimuthDeg: 132.0,
      moonDir: normVec(-0.4, -0.5, -0.7),
      moonColor: new THREE.Color('#d4ecff'),
      moonVisibility: 0.0,
      starVisibility: 0.0,
      hemiSky: new THREE.Color('#a4dcff'),
      hemiGround: new THREE.Color('#6e6250'),
      hemiIntensity: 1.24,
      fillDir: normVec(-0.55, 0.45, -0.70),
      fillColor: new THREE.Color('#8ecbf2'),
      fillIntensity: 0.56,
      lanternPointIntensity: 0.0,
      lanternPointColor: new THREE.Color('#ffaa44'),
      lanternPointDistance: 24,
      lanternEmissive: 0.0,
      waterDeep: new THREE.Color('#094a75'),
      waterShallow: new THREE.Color('#1ea3b5'),
      waterSpecColor: new THREE.Color('#fff9e6'),
      waterSpecStrength: 1.35,
      warmReflection: 0.0,
      waterFoamColor: new THREE.Color('#eefcff'),
      waterfallTint: new THREE.Color('#5ad4ec'),
      waterfallFoam: new THREE.Color('#f4feff'),
      waterfallOpacity: 0.85,
      mistColor: new THREE.Color('#eafaff'),
      mistOpacity: 0.34,
      smokeColor: new THREE.Color('#e2e7eb'),
      smokeOpacity: 0.28,
      lighthouseStrength: 0.05,
      lighthouseColor: new THREE.Color('#fff4d4'),
    },

    SUNSET: {
      label: 'Golden-Amber Violet Sunset',
      duskFactor: 0.78,
      exposure: 1.05,
      skyZenith: new THREE.Color('#1a2248'),
      skyMid: new THREE.Color('#743e68'),
      skyHorizon: new THREE.Color('#ff8246'),
      horizonGlow: new THREE.Color('#ffb05c'),
      cloudColor: new THREE.Color('#ffa86c'),
      cloudShadow: new THREE.Color('#4a2d54'),
      // Softened (~30% less red cast) atmospheric haze so stone, tiles & awnings keep true color
      fogColor: new THREE.Color('#a87880'),
      fogDensity: 0.0023,
      // Low Western sun on upper-left horizon behind West Quay & Sea-Gate
      sunDir: normVec(-0.82, 0.145, -0.554),
      // Warm golden-amber sunlight (30% softened from harsh red-orange)
      sunColor: new THREE.Color('#ffae70'),
      sunDiscColor: new THREE.Color('#ffe8b4'),
      sunIntensity: 2.60,
      sunVisibility: 1.0,
      sunElevationDeg: 8.3,
      sunAzimuthDeg: 304.0,
      moonDir: normVec(0.55, 0.25, -0.79),
      moonColor: new THREE.Color('#cfe4ff'),
      moonVisibility: 0.06,
      starVisibility: 0.22,
      hemiSky: new THREE.Color('#8c74a8'),
      hemiGround: new THREE.Color('#56443f'),
      hemiIntensity: 0.94,
      // Balanced cool-twilight harbor bounce so facades & awnings stay crisp and dimensional
      fillDir: normVec(0.35, 0.42, 0.84),
      fillColor: new THREE.Color('#8ea4cf'),
      fillIntensity: 0.64,
      lanternPointIntensity: 2.15,
      lanternPointColor: new THREE.Color('#ff9d42'),
      lanternPointDistance: 34,
      lanternEmissive: 1.85,
      waterDeep: new THREE.Color('#132242'),
      waterShallow: new THREE.Color('#2a4066'),
      waterSpecColor: new THREE.Color('#ffaa5c'),
      waterSpecStrength: 1.85,
      warmReflection: 0.82,
      waterFoamColor: new THREE.Color('#ffd0b2'),
      waterfallTint: new THREE.Color('#7299c4'),
      waterfallFoam: new THREE.Color('#ffd8be'),
      waterfallOpacity: 0.82,
      mistColor: new THREE.Color('#ebb8a8'),
      mistOpacity: 0.34,
      smokeColor: new THREE.Color('#d4b2aa'),
      smokeOpacity: 0.32,
      lighthouseStrength: 0.86,
      lighthouseColor: new THREE.Color('#ffd484'),
    },

    NIGHT: {
      label: 'Sapphire Moonlit Harbor Night',
      duskFactor: 1.0,
      exposure: 1.08,
      skyZenith: new THREE.Color('#060d1f'),
      skyMid: new THREE.Color('#0a1630'),
      skyHorizon: new THREE.Color('#10203e'),
      horizonGlow: new THREE.Color('#224472'),
      cloudColor: new THREE.Color('#2a4b78'),
      cloudShadow: new THREE.Color('#081024'),
      fogColor: new THREE.Color('#0d1b36'),
      fogDensity: 0.0028,
      // Parallax-free silver-cyan crescent moon framed cleanly 100% UNCLIPPED below top HUD bar in HARBOR_OVERVIEW
      sunDir: normVec(-0.42, 0.088, -0.903),
      sunColor: new THREE.Color('#86bcf0'),
      sunDiscColor: new THREE.Color('#dff4ff'),
      sunIntensity: 1.12,
      sunVisibility: 0.0,
      sunElevationDeg: -22.0,
      sunAzimuthDeg: 335.0,
      moonDir: normVec(-0.42, 0.088, -0.903),
      moonColor: new THREE.Color('#c8ecff'),
      moonVisibility: 1.0,
      starVisibility: 1.0,
      hemiSky: new THREE.Color('#2d508a'),
      hemiGround: new THREE.Color('#302218'),
      hemiIntensity: 0.62,
      // Gentle cool-blue moonlight bounce from harbor side so masonry reads cleanly
      fillDir: normVec(0.24, 0.42, 0.87),
      fillColor: new THREE.Color('#42689c'),
      fillIntensity: 0.42,
      // Rich warm street/quay lantern pooling on cobblestones
      lanternPointIntensity: 3.65,
      lanternPointColor: new THREE.Color('#ff9d3b'),
      lanternPointDistance: 38,
      lanternEmissive: 2.35,
      waterDeep: new THREE.Color('#050e20'),
      waterShallow: new THREE.Color('#0d243f'),
      waterSpecColor: new THREE.Color('#a4d4f5'),
      waterSpecStrength: 1.05,
      warmReflection: 0.62,
      waterFoamColor: new THREE.Color('#5a8bb8'),
      waterfallTint: new THREE.Color('#2a6d94'),
      waterfallFoam: new THREE.Color('#9ad7f5'),
      waterfallOpacity: 0.78,
      mistColor: new THREE.Color('#6fa6cc'),
      mistOpacity: 0.30,
      smokeColor: new THREE.Color('#5b7394'),
      smokeOpacity: 0.28,
      lighthouseStrength: 1.0,
      lighthouseColor: new THREE.Color('#ffe19c'),
    },
  };
}

// ============================================================================
// 1. CUSTOM GLSL SKY DOME (Camera-Centered / Zero Parallax)
// ============================================================================

const SKY_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldDir;

  void main() {
    // Center sky dome on cameraPosition so Sun, Crescent Moon & water specular
    // reflections align with zero parallax from every camera viewpoint!
    vWorldDir = normalize(position);
    vec4 worldPos = vec4(position + cameraPosition, 1.0);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const SKY_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uZenithColor;
  uniform vec3 uMidColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uHorizonGlow;
  uniform vec3 uCloudColor;
  uniform vec3 uCloudShadow;
  uniform vec3 uSunDir;
  uniform vec3 uSunDiscColor;
  uniform float uSunVisibility;
  uniform vec3 uMoonDir;
  uniform vec3 uMoonColor;
  uniform float uMoonVisibility;
  uniform float uStarVisibility;
  uniform float uTime;

  varying vec3 vWorldDir;

  float hash31(vec3 p) {
    p = fract(p * vec3(443.8975, 397.2973, 491.1871));
    p += dot(p, p.yxz + 19.19);
    return fract((p.x + p.y) * p.z);
  }

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float valueNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbmClouds(vec2 p) {
    float v = 0.0;
    float a = 0.52;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      v += a * valueNoise(p);
      p = rot * p * 2.05 + vec2(13.1, 7.7);
      a *= 0.50;
    }
    return v;
  }

  float starLayer(vec3 dir, float scale, float threshold) {
    vec3 p = dir * scale;
    vec3 cell = floor(p);
    vec3 f = fract(p) - 0.5;
    float rnd = hash31(cell);
    if (rnd < threshold) {
      return 0.0;
    }
    vec3 offset = vec3(
      hash31(cell + vec3(1.7, 3.1, 5.3)),
      hash31(cell + vec3(7.3, 2.9, 1.1)),
      hash31(cell + vec3(4.1, 8.7, 6.2))
    ) - 0.5;
    float d = length(f - offset * 0.55);
    float core = smoothstep(0.18, 0.01, d);
    float twinkle = 0.68 + 0.32 * sin(uTime * (1.8 + rnd * 3.5) + rnd * 62.8318);
    float brightness = (rnd - threshold) / (1.0 - threshold);
    return core * twinkle * (0.45 + 0.85 * brightness);
  }

  void main() {
    vec3 dir = normalize(vWorldDir);
    float h = clamp(dir.y, 0.0, 1.0);

    // 3-stop smooth atmospheric gradient tuned so cool upper-sky zenith/mid hues show clearly in harbor elevation
    float midFactor = smoothstep(0.0, 0.14, h);
    float zenithFactor = smoothstep(0.09, 0.38, h);
    vec3 col = mix(uHorizonColor, uMidColor, midFactor);
    col = mix(col, uZenithColor, zenithFactor);

    // Subtle below-horizon water-mist continuity
    if (dir.y < 0.0) {
      col = mix(uHorizonColor, uZenithColor * 0.45, smoothstep(0.0, -0.35, dir.y));
    }

    // Warm/cool directional horizon glow belt
    vec3 keyDir = normalize(mix(uMoonDir, uSunDir, step(0.1, uSunVisibility)));
    float keyDot = max(dot(dir, keyDir), 0.0001);
    float horizonBand = exp(-abs(dir.y) * 5.0);
    float azimuthGlow = pow(keyDot, 3.2) * horizonBand;
    col = mix(col, uHorizonGlow, clamp(azimuthGlow * 0.62 + horizonBand * 0.14, 0.0, 0.74));

    // Soft drifting high-altitude clouds
    if (dir.y > 0.02) {
      vec2 cloudUv = dir.xz / (dir.y + 0.16) * 0.85 + vec2(uTime * 0.0085, -uTime * 0.0042);
      float c = fbmClouds(cloudUv);
      float cloudMask = smoothstep(0.50, 0.80, c) * smoothstep(0.02, 0.18, dir.y) * (1.0 - smoothstep(0.75, 1.0, dir.y) * 0.35);
      float litEdge = pow(keyDot, 4.0) * 0.65 + smoothstep(0.55, 0.85, c) * 0.35;
      vec3 cCol = mix(uCloudShadow, uCloudColor, clamp(litEdge, 0.0, 1.0));
      col = mix(col, cCol, cloudMask * 0.46);
    }

    // Clear glowing Sun disc + warm atmospheric corona
    if (uSunVisibility > 0.01) {
      float sDot = max(dot(dir, normalize(uSunDir)), 0.0001);
      float wideHalo = pow(sDot, 10.0) * 0.42;
      float innerHalo = pow(sDot, 90.0) * 0.92;
      // Distinct, unmistakable solar disc (~3.4 deg apparent diameter)
      float disc = smoothstep(0.9972, 0.9989, sDot);
      col += uHorizonGlow * wideHalo * uSunVisibility;
      col += uSunDiscColor * (innerHalo + disc * 2.35) * uSunVisibility;
    }

    // Crisp Silver-Cyan Crescent Moon + soft lunar halo
    if (uMoonVisibility > 0.01) {
      vec3 mDir = normalize(uMoonDir);
      vec3 upRef = abs(mDir.y) > 0.95 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
      vec3 mRight = normalize(cross(upRef, mDir));
      vec3 mUp = normalize(cross(mDir, mRight));

      float mDot = dot(dir, mDir);
      if (mDot > 0.0) {
        vec3 delta = dir - mDir * mDot;
        float mx = dot(delta, mRight);
        float my = dot(delta, mUp);
        float r = length(vec2(mx, my));
        float rCut = length(vec2(mx - 0.016, my - 0.0085));

        float outerDisc = smoothstep(0.037, 0.032, r);
        float cutMask = smoothstep(0.030, 0.035, rCut);
        float crescent = outerDisc * cutMask;
        float earthshine = outerDisc * (1.0 - cutMask) * 0.14;
        float mDotSafe = max(mDot, 0.0001);
        float lunarHalo = pow(mDotSafe, 44.0) * 0.42 + pow(mDotSafe, 220.0) * 0.68;

        col += uMoonColor * (lunarHalo + earthshine + crescent * 2.15) * uMoonVisibility;
      }
    }

    // Twinkling multi-scale procedural starfield
    if (uStarVisibility > 0.01 && dir.y > 0.02) {
      float horizonFade = smoothstep(0.03, 0.30, dir.y);
      float s1 = starLayer(dir, 95.0, 0.968);
      float s2 = starLayer(dir + vec3(0.31, 0.17, 0.53), 175.0, 0.978) * 0.7;
      float stars = (s1 + s2) * horizonFade * uStarVisibility;
      vec3 starTint = mix(vec3(0.78, 0.90, 1.0), vec3(1.0, 0.93, 0.80), hash31(floor(dir * 95.0)));
      col += starTint * stars * 1.15;
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

// ============================================================================
// 2. CUSTOM GLSL ANIMATED HARBOR & CANAL WATER SHADER (Non-Collinear + FBM)
// ============================================================================

const WATER_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;

  varying vec3 vWorldPos;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);

    // Calm water inside Grand Canal & sheltered quays, livelier out in open harbor
    float inCanalOrQuay = (1.0 - smoothstep(8.0, 26.0, abs(worldPos.x))) *
                          (1.0 - smoothstep(14.0, 42.0, worldPos.z));
    float ampScale = mix(1.0, 0.38, inCanalOrQuay);

    // Non-collinear gentle vertex swells
    float w1 = sin(dot(worldPos.xz, vec2(0.16, 0.04)) + uTime * 1.25) * 0.036;
    float w2 = sin(dot(worldPos.xz, vec2(-0.07, 0.19)) - uTime * 1.55) * 0.030;
    float w3 = sin(dot(worldPos.xz, vec2(-0.15, -0.14)) + uTime * 1.95) * 0.018;
    worldPos.y += (w1 + w2 + w3) * ampScale;

    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const WATER_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uWaterDeep;
  uniform vec3 uWaterShallow;
  uniform vec3 uSkyZenith;
  uniform vec3 uSkyHorizon;
  uniform vec3 uSunDir;
  uniform vec3 uMoonDir;
  uniform float uIsNight;
  uniform vec3 uSpecColor;
  uniform float uSpecStrength;
  uniform float uWarmReflection;
  uniform vec3 uFoamColor;
  uniform vec3 uFogColor;
  uniform float uFogDensity;

  varying vec3 vWorldPos;

  // 2D procedural hash & smooth value noise for isotropic ripple breakup
  float hash21(vec2 p) {
    p = fract(p * vec2(234.34, 435.345));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float waterFbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.76, 0.65, -0.65, 0.76);
    for (int i = 0; i < 3; i++) {
      v += a * vnoise(p);
      p = rot * p * 2.07 + vec2(17.3, 9.1);
      a *= 0.5;
    }
    return v;
  }

  // 5 non-collinear wave directions + 2D hash-noise phase warp & gradient perturbation
  // (eliminates regular venetian-blind sine-stripe banding across the entire harbor!)
  vec3 computeWaveNormal(vec2 p, float t, out float fbmSample) {
    // Domain-warp coordinates slightly with drifting 2D FBM so no straight wave trains persist
    float nA = waterFbm(p * 0.16 + vec2(t * 0.19, -t * 0.14));
    float nB = waterFbm(p * 0.37 + vec2(-t * 0.24, t * 0.21) + vec2(4.7, 8.3));
    fbmSample = nA * 0.55 + nB * 0.45;

    float phaseWarp = (nA - 0.5) * 2.6 + (nB - 0.5) * 1.4;
    float dhdx = 0.0;
    float dhdz = 0.0;

    // 5 non-collinear directions spread around the compass at irrational frequencies
    vec2 d1 = vec2(0.982, 0.189);
    float p1 = dot(p, d1) * 0.29 + t * 1.25 + phaseWarp * 0.65;
    float c1 = cos(p1) * 0.29 * 0.032;
    dhdx += c1 * d1.x;
    dhdz += c1 * d1.y;

    vec2 d2 = vec2(0.130, 0.991);
    float p2 = dot(p, d2) * 0.47 - t * 1.52 + phaseWarp * 0.80;
    float c2 = cos(p2) * 0.47 * 0.026;
    dhdx += c2 * d2.x;
    dhdz += c2 * d2.y;

    vec2 d3 = vec2(-0.891, 0.454);
    float p3 = dot(p, d3) * 0.79 + t * 1.94 - phaseWarp * 0.70;
    float c3 = cos(p3) * 0.79 * 0.017;
    dhdx += c3 * d3.x;
    dhdz += c3 * d3.y;

    vec2 d4 = vec2(-0.719, -0.695);
    float p4 = dot(p, d4) * 1.31 - t * 2.38 + phaseWarp * 0.90;
    float c4 = cos(p4) * 1.31 * 0.010;
    dhdx += c4 * d4.x;
    dhdz += c4 * d4.y;

    vec2 d5 = vec2(0.454, -0.891);
    float p5 = dot(p, d5) * 2.07 + t * 2.91 - phaseWarp * 0.85;
    float c5 = cos(p5) * 2.07 * 0.0055;
    dhdx += c5 * d5.x;
    dhdz += c5 * d5.y;

    // Isotropic 2D procedural hash-noise micro-ripple normal perturbation
    float eps = 0.42;
    vec2 np = p * 0.68 + vec2(t * 0.35, -t * 0.28);
    float nx1 = vnoise(np + vec2(eps, 0.0)) - vnoise(np - vec2(eps, 0.0));
    float nz1 = vnoise(np + vec2(0.0, eps)) - vnoise(np - vec2(0.0, eps));
    vec2 np2 = p * 1.45 + vec2(-t * 0.48, t * 0.41) + vec2(11.2, 5.9);
    float nx2 = vnoise(np2 + vec2(eps, 0.0)) - vnoise(np2 - vec2(eps, 0.0));
    float nz2 = vnoise(np2 + vec2(0.0, eps)) - vnoise(np2 - vec2(0.0, eps));

    dhdx += nx1 * 0.095 + nx2 * 0.055;
    dhdz += nz1 * 0.095 + nz2 * 0.055;

    return normalize(vec3(-dhdx, 1.0, -dhdz));
  }

  // Localized shoreline / dock lantern reflection pocket using tight exp(-dist) falloff
  float lanternPocket(vec2 wp, vec2 anchor, vec2 viewDirXZ, vec2 rippleOffset, float radius) {
    vec2 d = (wp + rippleOffset) - anchor;
    float along = dot(d, viewDirXZ);
    vec2 perp = d - viewDirXZ * along;
    float alongScale = along > 0.0 ? 0.82 : 1.65;
    float dist = length(vec2(length(perp) * 1.85, along * alongScale));
    return exp(-dist / (radius * 0.56));
  }

  void main() {
    vec2 wp = vWorldPos.xz;
    float fbmVal = 0.5;
    vec3 N = computeWaveNormal(wp, uTime, fbmVal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec2 viewXZ = normalize(vec2(V.x, V.z) + vec2(0.0001));

    // Rich turquoise in Grand Canal & sheltered harbor, deeper navy further offshore
    float canalMask = (1.0 - smoothstep(6.0, 22.0, abs(wp.x))) *
                      smoothstep(-70.0, -52.0, wp.y) *
                      (1.0 - smoothstep(10.0, 32.0, wp.y));
    float harborShelf = (1.0 - smoothstep(32.0, 95.0, abs(wp.x))) *
                        smoothstep(-68.0, -40.0, wp.y) *
                        (1.0 - smoothstep(22.0, 92.0, wp.y));
    float shallowMix = clamp(canalMask * 0.85 + harborShelf * 0.45, 0.0, 1.0);
    vec3 waterBase = mix(uWaterDeep, uWaterShallow, shallowMix);

    // Subtle organic FBM surface variation (no periodic striping)
    waterBase *= 0.93 + 0.14 * fbmVal;

    // Fresnel sky reflection
    float ndotv = clamp(dot(N, V), 0.0, 1.0);
    float fresnel = 0.06 + 0.94 * pow(max(1.0 - ndotv, 0.0001), 3.6);
    vec3 R = reflect(-V, N);
    vec3 skyRefl = mix(uSkyHorizon, uSkyZenith, pow(clamp(R.y, 0.0001, 1.0), 0.62));

    vec3 col = mix(waterBase, skyRefl, clamp(fresnel * 0.84, 0.08, 0.90));

    // Specular reflection aligned directly to uMoonDir at NIGHT or uSunDir otherwise (clamped so Night canal never clips icy white!)
    vec3 L = normalize(mix(uSunDir, uMoonDir, uIsNight));
    vec3 H = normalize(L + V);
    float ndoth = max(dot(N, H), 0.0001);
    float rdotl = max(dot(normalize(R), L), 0.0001);
    float sparkleMask = 0.55 + 0.90 * smoothstep(0.32, 0.78, fbmVal);
    float tightSparkle = (pow(ndoth, 240.0) * 1.45 + pow(rdotl, 140.0) * 1.15) * sparkleMask;
    float softColumn = (pow(ndoth, 36.0) * 0.24 + pow(rdotl, 22.0) * 0.20) * (0.72 + 0.28 * fbmVal);
    float specSum = (tightSparkle * mix(1.0, 0.42, uIsNight) + softColumn * mix(1.0, 0.48, uIsNight)) * uSpecStrength;
    col += uSpecColor * min(specSum, mix(1.45, 0.46, uIsNight));

    // Localized warm amber/gold lantern reflections strictly at quay/canal/bridge/pier pockets
    // (exp(-dist) falloff around actual harbor light sources — zero full-plane stripes!)
    if (uWarmReflection > 0.01) {
      vec2 ripple = N.xz * 4.2 + (vec2(fbmVal, 1.0 - fbmVal) - 0.5) * 1.8;
      float pockets = 0.0;

      // Grand Canal bridge & bank lantern pockets
      pockets += lanternPocket(wp, vec2(-8.5, -24.0), viewXZ, ripple, 5.2) * 0.95;
      pockets += lanternPocket(wp, vec2(8.5, -24.0), viewXZ, ripple, 5.2) * 0.95;
      pockets += lanternPocket(wp, vec2(-8.5, -8.0), viewXZ, ripple, 4.8) * 0.85;
      pockets += lanternPocket(wp, vec2(8.5, -8.0), viewXZ, ripple, 4.8) * 0.85;
      pockets += lanternPocket(wp, vec2(-8.5, 4.5), viewXZ, ripple, 5.5) * 1.05;
      pockets += lanternPocket(wp, vec2(8.5, 4.5), viewXZ, ripple, 5.5) * 1.05;
      pockets += lanternPocket(wp, vec2(-8.5, 16.5), viewXZ, ripple, 5.8) * 1.00;
      pockets += lanternPocket(wp, vec2(8.5, 16.5), viewXZ, ripple, 5.8) * 1.00;

      // West & East Quay harborfront lantern/tavern/guildhall pockets
      pockets += lanternPocket(wp, vec2(-22.0, 18.8), viewXZ, ripple, 7.2) * 0.95;
      pockets += lanternPocket(wp, vec2(-38.0, 18.8), viewXZ, ripple, 6.4) * 0.80;
      pockets += lanternPocket(wp, vec2(24.0, 18.8), viewXZ, ripple, 7.4) * 1.00;
      pockets += lanternPocket(wp, vec2(42.0, 18.8), viewXZ, ripple, 6.4) * 0.80;

      // East Ferry Pier & Lighthouse headland pockets
      pockets += lanternPocket(wp, vec2(20.0, 32.0), viewXZ, ripple, 7.8) * 1.05;
      pockets += lanternPocket(wp, vec2(28.0, 36.0), viewXZ, ripple, 6.2) * 0.85;
      pockets += lanternPocket(wp, vec2(-50.0, 28.0), viewXZ, ripple, 6.8) * 0.85;

      // Organic shimmer modulation from FBM + normal glint (no periodic diagonal sine!)
      float shimmer = (0.45 + 0.75 * smoothstep(0.28, 0.82, fbmVal + abs(N.x + N.z) * 1.4));
      float warmAmt = clamp(pockets, 0.0, 0.95) * shimmer * uWarmReflection;

      vec3 amberOuter = vec3(0.96, 0.46, 0.12);
      vec3 honeyCore = vec3(1.0, 0.80, 0.36);
      vec3 warmCol = mix(amberOuter, honeyCore, clamp(warmAmt * 0.55, 0.0, 1.0));
      col += warmCol * warmAmt * (0.34 + 0.46 * fresnel);
    }

    // Subtle animated shoreline & quay wall foam shimmer driven by 2D FBM noise
    float fNoise = waterFbm(wp * 0.48 + vec2(uTime * 0.32, -uTime * 0.26));

    // Canal quay edges (|x| ~ 9, z in -58..18)
    float dCanalWall = abs(abs(wp.x) - 9.1);
    float foamCanal = (1.0 - smoothstep(0.0, 1.35, dCanalWall)) *
                      smoothstep(-60.0, -56.0, wp.y) *
                      (1.0 - smoothstep(16.5, 19.5, wp.y));

    // Main Harbor Seawall (z ~ 18, |x| in 9..63)
    float dSeawall = abs(wp.y - 18.1);
    float foamSeawall = (1.0 - smoothstep(0.0, 1.65, dSeawall)) *
                        smoothstep(8.2, 10.5, abs(wp.x)) *
                        (1.0 - smoothstep(61.0, 64.5, abs(wp.x)));

    // East Ferry Pier perimeter (x in 14..26, z in 18..42)
    vec2 pierD = abs(wp - vec2(20.0, 30.0)) - vec2(6.0, 12.0);
    float pierEdge = abs(length(max(pierD, vec2(0.0))) + min(max(pierD.x, pierD.y), 0.0));
    float foamPier = 1.0 - smoothstep(0.0, 1.4, pierEdge);

    // Lighthouse rocky headland shoreline
    float lhDist = abs(length(wp - vec2(-52.0, 28.0)) - 9.2);
    float foamLighthouse = 1.0 - smoothstep(0.0, 2.1, lhDist);

    // Waterfall / northern canal basin churn (z ~ -58..-75)
    float foamNorth = exp(-abs(wp.y + 57.5) * 0.25) * (1.0 - smoothstep(4.0, 11.0, abs(wp.x)));

    float shoreline = clamp(foamCanal + foamSeawall + foamPier * 0.85 + foamLighthouse * 0.9 + foamNorth * 0.9, 0.0, 1.0);
    float animatedFoam = shoreline * smoothstep(0.28, 0.76, fNoise + shoreline * 0.30);
    col = mix(col, uFoamColor, clamp(animatedFoam * 0.70, 0.0, 0.80));

    // Exponential squared atmospheric fog for seamless horizon blend
    float dist = length(cameraPosition - vWorldPos);
    float fogArg = dist * uFogDensity;
    float fogFactor = 1.0 - exp(-(fogArg * fogArg));
    col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));

    gl_FragColor = vec4(col, 0.96);
  }
`;

// ============================================================================
// 3. CUSTOM GLSL WATERFALL RIBBON SHADER
// ============================================================================

const WATERFALL_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const WATERFALL_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uSpeed;
  uniform float uSeed;
  uniform vec3 uTintColor;
  uniform vec3 uFoamColor;
  uniform float uOpacity;

  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    // Scroll vertically downward (vUv.y = 1 at top crest, 0 at bottom splash)
    float yScroll1 = vUv.y * 5.2 + uTime * uSpeed + uSeed;
    float yScroll2 = vUv.y * 9.5 + uTime * (uSpeed * 1.55) - uSeed * 1.7;

    float streak1 = 0.5 + 0.5 * sin(vUv.x * 26.0 + sin(yScroll1 * 1.3) * 1.2) * cos(yScroll1 * 2.8);
    float streak2 = 0.5 + 0.5 * sin(vUv.x * 48.0 - cos(yScroll2 * 1.7) * 0.9) * sin(yScroll2 * 3.6);
    float streaks = clamp(streak1 * 0.62 + streak2 * 0.55, 0.0, 1.0);

    // Bright frothy crest at top and churning foam near terrace/canal splash
    float topCrest = smoothstep(0.86, 1.0, vUv.y);
    float midD = (vUv.y - 0.41) * 9.5;
    float midSplash = exp(-(midD * midD)) * 0.65;
    float baseSplash = smoothstep(0.18, 0.0, vUv.y);
    float foamMask = clamp(streaks * 0.72 + topCrest * 0.85 + midSplash + baseSplash * 0.9, 0.0, 1.0);

    // Soft side edge feathering so waterfall ribbons never look like sharp planes
    float edgeMask = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);

    vec3 V = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(max(1.0 - abs(dot(normalize(vWorldNormal), V)), 0.0001), 2.2);

    vec3 col = mix(uTintColor, uFoamColor, clamp(foamMask + fresnel * 0.32, 0.0, 1.0));
    float alpha = edgeMask * (0.42 + 0.58 * foamMask) * uOpacity;

    gl_FragColor = vec4(col, alpha);
  }
`;

// ============================================================================
// 4. SOFT RADIAL PUFF PARTICLE SHADER (Used for Waterfall Mist & Chimney Smoke)
// ============================================================================

const SOFT_PUFF_VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;

  varying float vAlpha;

  void main() {
    vAlpha = aAlpha;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    float dist = max(-mvPosition.z, 1.0);
    gl_PointSize = clamp(aSize * (340.0 / dist), 2.0, 110.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const SOFT_PUFF_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;

  varying float vAlpha;

  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float r = length(c);
    if (r > 0.5) discard;
    float soft = pow(max(1.0 - smoothstep(0.0, 0.5, r), 0.0001), 1.85);
    float alpha = soft * vAlpha * uOpacity;
    if (alpha < 0.004) discard;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

// ============================================================================
// 5. VOLUMETRIC LIGHTHOUSE BEAM SHADER
// ============================================================================

const BEAM_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const BEAM_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  uniform float uTime;

  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    // Cone geometry UV.y = 1 at apex (lantern), 0 at far open mouth
    float along = clamp(vUv.y, 0.0001, 1.0);
    float axialFade = pow(along, 1.65) * smoothstep(0.0, 0.14, along);

    // Smooth volumetric edge falloff (brightest through center of cone)
    vec3 V = normalize(cameraPosition - vWorldPos);
    float edgeSoft = pow(max(abs(dot(normalize(vWorldNormal), V)), 0.0001), 1.75);

    // Subtle drifting sea-mist shimmer inside beam
    float mist = 0.86 + 0.14 * sin(vUv.y * 14.0 - uTime * 2.2 + vUv.x * 6.28318);

    float alpha = axialFade * edgeSoft * mist * uIntensity * 0.44;
    if (alpha < 0.003) discard;

    // Brighter warm core near apex, softer golden halo further out
    vec3 col = mix(uColor, vec3(1.0, 0.98, 0.88), (along * along * along) * 0.55);
    gl_FragColor = vec4(col, alpha);
  }
`;

// ============================================================================
// HELPER BUILDERS
// ============================================================================

function createCurvedWaterfallGeometry(THREE, width, height, outwardArc) {
  const geom = new THREE.PlaneGeometry(width, height, 10, 20);
  const pos = geom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const t = (y + height * 0.5) / height;
    const arcZ = (1.0 - t * t) * outwardArc;
    const crownZ = Math.cos((x / (width * 0.5)) * Math.PI * 0.45) * 0.22;
    pos.setZ(i, arcZ + crownZ);
  }
  geom.computeVertexNormals();
  return geom;
}

function buildWaterfalls(THREE) {
  const group = new THREE.Group();
  group.name = 'Waterfront_Aqueduct_Waterfalls';

  const waterfallXs = [-28, 0, 28];
  const waterfallMaterials = [];
  const splashRingMeshes = [];

  const mainGeom = createCurvedWaterfallGeometry(THREE, 4.4, 18.2, 1.35);
  const veilGeom = createCurvedWaterfallGeometry(THREE, 3.6, 17.8, 1.65);
  const crestGeom = new THREE.CylinderGeometry(0.45, 0.52, 4.5, 10);
  crestGeom.rotateZ(Math.PI * 0.5);

  const splashRingGeom = new THREE.RingGeometry(0.8, 3.2, 24);
  splashRingGeom.rotateX(-Math.PI * 0.5);

  const crestMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#eefcff'),
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
  });

  const splashMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#e6faff'),
    transparent: true,
    opacity: 0.46,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  waterfallXs.forEach((wx, idx) => {
    const wfGroup = new THREE.Group();
    wfGroup.name = `Waterfall_Niche_${idx + 1}`;
    wfGroup.position.set(wx, 0.0, -75.0);

    const mainMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uSpeed: { value: 2.15 + idx * 0.12 },
        uSeed: { value: idx * 2.37 },
        uTintColor: { value: new THREE.Color('#5ad4ec') },
        uFoamColor: { value: new THREE.Color('#f4feff') },
        uOpacity: { value: 0.85 },
      },
      vertexShader: WATERFALL_VERTEX_SHADER,
      fragmentShader: WATERFALL_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const veilMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uSpeed: { value: 3.05 + idx * 0.16 },
        uSeed: { value: idx * 3.91 + 1.4 },
        uTintColor: { value: new THREE.Color('#9ce8f5') },
        uFoamColor: { value: new THREE.Color('#ffffff') },
        uOpacity: { value: 0.58 },
      },
      vertexShader: WATERFALL_VERTEX_SHADER,
      fragmentShader: WATERFALL_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    waterfallMaterials.push(mainMat, veilMat);

    const mainRibbon = new THREE.Mesh(mainGeom, mainMat);
    mainRibbon.position.set(0, 9.1, 0.0);
    wfGroup.add(mainRibbon);

    const veilRibbon = new THREE.Mesh(veilGeom, veilMat);
    veilRibbon.position.set(0, 9.0, 0.28);
    wfGroup.add(veilRibbon);

    const crest = new THREE.Mesh(crestGeom, crestMat);
    crest.position.set(0, 18.05, 0.18);
    wfGroup.add(crest);

    const upperSplash = new THREE.Mesh(splashRingGeom, splashMat);
    upperSplash.position.set(0, 7.48, 1.15);
    wfGroup.add(upperSplash);
    splashRingMeshes.push({ mesh: upperSplash, phase: idx * 1.9 });

    const lowerSplash = new THREE.Mesh(splashRingGeom, splashMat);
    lowerSplash.position.set(0, 0.14, 1.45);
    lowerSplash.scale.set(1.15, 1.0, 1.15);
    wfGroup.add(lowerSplash);
    splashRingMeshes.push({ mesh: lowerSplash, phase: idx * 1.9 + 1.1 });

    group.add(wfGroup);
  });

  // Pooled mist particles rising at all 3 waterfall bases (1 single draw call)
  const mistPositions = new Float32Array(MIST_POOL_SIZE * 3);
  const mistSizes = new Float32Array(MIST_POOL_SIZE);
  const mistAlphas = new Float32Array(MIST_POOL_SIZE);
  const mistParticles = [];

  for (let i = 0; i < MIST_POOL_SIZE; i++) {
    const wfIdx = i % 3;
    const isLower = i % 4 === 0;
    const seed = (i * 1.6180339) % 1.0;
    const life = 2.6 + seed * 1.8;
    const p = {
      wfX: waterfallXs[wfIdx],
      baseY: isLower ? 0.6 : 7.55,
      baseZ: isLower ? -73.4 : -73.7,
      age: ((i * 0.37) % 1.0) * life,
      life,
      x: 0,
      y: 0,
      z: 0,
      vx: (seed - 0.5) * 1.6,
      vy: 1.35 + (i % 5) * 0.22,
      vz: 0.65 + seed * 0.85,
      sizeStart: 3.4 + (i % 3) * 0.8,
      sizeEnd: 8.5 + (i % 4) * 1.2,
      phase: i * 1.37,
    };
    const frac = p.age / p.life;
    p.x = p.wfX + (seed - 0.5) * 3.6 + p.vx * p.age;
    p.y = p.baseY + p.vy * p.age;
    p.z = p.baseZ + p.vz * p.age;
    mistParticles.push(p);

    mistPositions[i * 3] = p.x;
    mistPositions[i * 3 + 1] = p.y;
    mistPositions[i * 3 + 2] = p.z;
    mistSizes[i] = p.sizeStart + (p.sizeEnd - p.sizeStart) * frac;
    mistAlphas[i] = Math.sin(frac * Math.PI);
  }

  const mistGeom = new THREE.BufferGeometry();
  mistGeom.setAttribute('position', new THREE.BufferAttribute(mistPositions, 3));
  mistGeom.setAttribute('aSize', new THREE.BufferAttribute(mistSizes, 1));
  mistGeom.setAttribute('aAlpha', new THREE.BufferAttribute(mistAlphas, 1));

  const mistMat = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color('#eafaff') },
      uOpacity: { value: 0.34 },
    },
    vertexShader: SOFT_PUFF_VERTEX_SHADER,
    fragmentShader: SOFT_PUFF_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
  });

  const mistPoints = new THREE.Points(mistGeom, mistMat);
  mistPoints.name = 'Waterfall_Mist_Plumes';
  mistPoints.frustumCulled = false;
  group.add(mistPoints);

  return {
    group,
    waterfallMaterials,
    crestMat,
    splashMat,
    splashRingMeshes,
    mistGeom,
    mistMat,
    mistParticles,
    mistPositions,
    mistSizes,
    mistAlphas,
  };
}

function buildLighthouseBeacon(THREE) {
  const lighthouseGroup = new THREE.Group();
  lighthouseGroup.name = 'Waterfront_Lighthouse_Volumetric_Beacon';
  lighthouseGroup.position.set(-52, 24.5, 28);

  const beaconPivot = new THREE.Group();
  beaconPivot.name = 'Waterfront_Beacon_Beam_Pivot';
  beaconPivot.rotation.y = 1.72; // Sweeps dramatically across harbor mouth & quays
  lighthouseGroup.add(beaconPivot);

  const beamMat = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color('#ffe19c') },
      uIntensity: { value: 0.06 },
      uTime: { value: 0 },
    },
    vertexShader: BEAM_VERTEX_SHADER,
    fragmentShader: BEAM_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });

  const primaryLen = 86;
  const primaryConeGeom = new THREE.ConeGeometry(13.5, primaryLen, 28, 1, true);
  primaryConeGeom.translate(0, -primaryLen * 0.5, 0);
  primaryConeGeom.rotateX(-Math.PI * 0.5);

  const primaryBeam = new THREE.Mesh(primaryConeGeom, beamMat);
  primaryBeam.rotation.x = 0.13;
  primaryBeam.frustumCulled = false;
  beaconPivot.add(primaryBeam);

  const secondaryLen = 56;
  const secondaryConeGeom = new THREE.ConeGeometry(9.0, secondaryLen, 24, 1, true);
  secondaryConeGeom.translate(0, -secondaryLen * 0.5, 0);
  secondaryConeGeom.rotateX(Math.PI * 0.5);

  const secondaryBeam = new THREE.Mesh(secondaryConeGeom, beamMat);
  secondaryBeam.rotation.x = -0.11;
  secondaryBeam.frustumCulled = false;
  beaconPivot.add(secondaryBeam);

  const coreMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#fff4d0'),
    transparent: true,
    opacity: 0.25,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const coreSphere = new THREE.Mesh(new THREE.SphereGeometry(1.35, 16, 12), coreMat);
  lighthouseGroup.add(coreSphere);

  const haloMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#ffcf78'),
    transparent: true,
    opacity: 0.12,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const haloSphere = new THREE.Mesh(new THREE.SphereGeometry(3.2, 16, 12), haloMat);
  lighthouseGroup.add(haloSphere);

  return {
    lighthouseGroup,
    beaconPivot,
    beamMat,
    coreMat,
    haloMat,
  };
}

function buildChimneySmokeSystem(THREE) {
  const positions = new Float32Array(SMOKE_POOL_SIZE * 3);
  const sizes = new Float32Array(SMOKE_POOL_SIZE);
  const alphas = new Float32Array(SMOKE_POOL_SIZE);
  const particles = [];

  for (let i = 0; i < SMOKE_POOL_SIZE; i++) {
    positions[i * 3] = 0;
    positions[i * 3 + 1] = -200;
    positions[i * 3 + 2] = 0;
    sizes[i] = 0.0;
    alphas[i] = 0.0;
    particles.push({
      active: false,
      age: 0,
      life: 4.5,
      x: 0,
      y: -200,
      z: 0,
      vx: 0,
      vy: 1.0,
      vz: 0,
      sizeStart: 1.2,
      sizeEnd: 4.4,
      phase: i * 1.713,
    });
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geom.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geom.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color('#e2e7eb') },
      uOpacity: { value: 0.30 },
    },
    vertexShader: SOFT_PUFF_VERTEX_SHADER,
    fragmentShader: SOFT_PUFF_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
  });

  const points = new THREE.Points(geom, mat);
  points.name = 'Waterfront_Chimney_Smoke_Pool';
  points.frustumCulled = false;

  return {
    points,
    geom,
    mat,
    positions,
    sizes,
    alphas,
    particles,
    spawnCursor: 0,
    chimneyCursor: 0,
    spawnAccum: 0,
    prewarmed: false,
  };
}

// ============================================================================
// MAIN EXPORT
// ============================================================================

export function createWaterfrontAtmosphereAndWater(THREE, scene, renderer) {
  const rootGroup = new THREE.Group();
  rootGroup.name = 'Waterfront_Atmosphere_And_Water';

  const presets = createTimePresets(THREE);
  const windowMullionEmissiveMap = createWindowMullionEmissiveMap(THREE);
  let currentMode = 'DAYLIGHT';
  let lastHooks = null;
  let lastLitWindowsCount = 0;
  let lastLitLanternsCount = 0;
  let lastElapsedSec = 0;

  // v39.0.2: Persist shadow tier & active city fog cap across setTimeOfDay()
  let shadowTierEnabled = true;
  let activeCityId = 'CITY_01_ATLANTIS';

  // Enable clean soft shadow rendering on renderer for real building/foundation shadows
  if (renderer && renderer.shadowMap) {
    renderer.shadowMap.enabled = shadowTierEnabled;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  // Temp colors to avoid per-frame allocations
  const tmpColor = new THREE.Color();
  const honeyTargetColor = new THREE.Color(0xe68c26);
  // Saturated warm amber-honey palette (prevents desaturating to flat white under ACES)
  const defaultWarmPalette = [0xe89028, 0xf0a236, 0xdc7e22, 0xf2b042];

  // --------------------------------------------------------------------------
  // 1. SKY DOME (BackSide sphere radius 420, camera-centered / zero parallax)
  // --------------------------------------------------------------------------
  const skyUniforms = {
    uZenithColor: { value: presets.DAYLIGHT.skyZenith.clone() },
    uMidColor: { value: presets.DAYLIGHT.skyMid.clone() },
    uHorizonColor: { value: presets.DAYLIGHT.skyHorizon.clone() },
    uHorizonGlow: { value: presets.DAYLIGHT.horizonGlow.clone() },
    uCloudColor: { value: presets.DAYLIGHT.cloudColor.clone() },
    uCloudShadow: { value: presets.DAYLIGHT.cloudShadow.clone() },
    uSunDir: { value: presets.DAYLIGHT.sunDir.clone() },
    uSunDiscColor: { value: presets.DAYLIGHT.sunDiscColor.clone() },
    uSunVisibility: { value: presets.DAYLIGHT.sunVisibility },
    uMoonDir: { value: presets.DAYLIGHT.moonDir.clone() },
    uMoonColor: { value: presets.DAYLIGHT.moonColor.clone() },
    uMoonVisibility: { value: presets.DAYLIGHT.moonVisibility },
    uStarVisibility: { value: presets.DAYLIGHT.starVisibility },
    uTime: { value: 0 },
  };

  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    vertexShader: SKY_VERTEX_SHADER,
    fragmentShader: SKY_FRAGMENT_SHADER,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });

  const skyMesh = new THREE.Mesh(new THREE.SphereGeometry(1800, 48, 32), skyMat);
  skyMesh.name = 'Waterfront_Sky_Dome';
  skyMesh.frustumCulled = false;
  skyMesh.renderOrder = -10;
  rootGroup.add(skyMesh);

  // --------------------------------------------------------------------------
  // 2. ANIMATED HARBOR & GRAND CANAL WATER (420x420, 64x64 at y = 0.0)
  // --------------------------------------------------------------------------
  const waterUniforms = {
    uTime: { value: 0 },
    uWaterDeep: { value: presets.DAYLIGHT.waterDeep.clone() },
    uWaterShallow: { value: presets.DAYLIGHT.waterShallow.clone() },
    uSkyZenith: { value: presets.DAYLIGHT.skyZenith.clone() },
    uSkyHorizon: { value: presets.DAYLIGHT.skyHorizon.clone() },
    uSunDir: { value: presets.DAYLIGHT.sunDir.clone() },
    uMoonDir: { value: presets.DAYLIGHT.moonDir.clone() },
    uIsNight: { value: 0.0 },
    uSpecColor: { value: presets.DAYLIGHT.waterSpecColor.clone() },
    uSpecStrength: { value: presets.DAYLIGHT.waterSpecStrength },
    uWarmReflection: { value: presets.DAYLIGHT.warmReflection },
    uFoamColor: { value: presets.DAYLIGHT.waterFoamColor.clone() },
    uFogColor: { value: presets.DAYLIGHT.fogColor.clone() },
    uFogDensity: { value: presets.DAYLIGHT.fogDensity },
  };

  const waterGeom = new THREE.PlaneGeometry(2400, 2400, 128, 128);
  waterGeom.rotateX(-Math.PI * 0.5);

  const waterMat = new THREE.ShaderMaterial({
    uniforms: waterUniforms,
    vertexShader: WATER_VERTEX_SHADER,
    fragmentShader: WATER_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: true,
  });

  const waterMesh = new THREE.Mesh(waterGeom, waterMat);
  waterMesh.name = 'Waterfront_Harbor_Water';
  waterMesh.position.set(0, 0.0, 0);
  waterMesh.frustumCulled = false;
  rootGroup.add(waterMesh);

  // --------------------------------------------------------------------------
  // 3. LIGHTING RIG (STRICT <= 10 DYNAMIC LIGHTS: 1 Hemi + 2 Dir + 6 Point = 9)
  // --------------------------------------------------------------------------
  const lightsGroup = new THREE.Group();
  lightsGroup.name = 'Waterfront_Lighting_Rig';
  rootGroup.add(lightsGroup);

  // Light #1: Hemisphere ambient sky/ground bounce
  const hemiLight = new THREE.HemisphereLight(
    presets.DAYLIGHT.hemiSky.getHex(),
    presets.DAYLIGHT.hemiGround.getHex(),
    presets.DAYLIGHT.hemiIntensity
  );
  hemiLight.position.set(0, 80, 0);
  lightsGroup.add(hemiLight);

  // Light #2: Primary Sun/Moon shadow-casting directional light (fast 512x512 shadow map; toggleable for low-tier GPUs)
  const sunMoonLight = new THREE.DirectionalLight(
    presets.DAYLIGHT.sunColor.getHex(),
    presets.DAYLIGHT.sunIntensity
  );
  sunMoonLight.castShadow = shadowTierEnabled;
  if (sunMoonLight.shadow) {
    sunMoonLight.shadow.mapSize.width = 512;
    sunMoonLight.shadow.mapSize.height = 512;
    sunMoonLight.shadow.camera.near = 10;
    sunMoonLight.shadow.camera.far = 260;
    sunMoonLight.shadow.camera.left = -76;
    sunMoonLight.shadow.camera.right = 76;
    sunMoonLight.shadow.camera.top = 76;
    sunMoonLight.shadow.camera.bottom = -76;
    sunMoonLight.shadow.bias = -0.0007;
    if ('normalBias' in sunMoonLight.shadow) {
      sunMoonLight.shadow.normalBias = 0.045;
    }
    if (typeof sunMoonLight.shadow.camera.updateProjectionMatrix === 'function') {
      sunMoonLight.shadow.camera.updateProjectionMatrix();
    }
  }
  lightsGroup.add(sunMoonLight);
  lightsGroup.add(sunMoonLight.target);
  sunMoonLight.target.position.set(0, 4, -18);

  // Light #3: Secondary atmospheric bounce/fill directional light (no shadows)
  const fillLight = new THREE.DirectionalLight(
    presets.DAYLIGHT.fillColor.getHex(),
    presets.DAYLIGHT.fillIntensity
  );
  fillLight.castShadow = false;
  lightsGroup.add(fillLight);

  // Lights #4..#9: 6 Pooled Warm Harbor Lantern PointLights (positioned for warm ground pools)
  const lanternPoolSpecs = [
    { name: 'PointLight_WestQuay_Tavern', pos: [-22, 5.2, 7], phase: 0.4 },
    { name: 'PointLight_WestQuay_Canal', pos: [-16, 5.2, -22], phase: 1.7 },
    { name: 'PointLight_EastQuay_Guildhall', pos: [22, 5.6, 6], phase: 2.9 },
    { name: 'PointLight_EastQuay_Market', pos: [18, 5.2, -22], phase: 4.1 },
    { name: 'PointLight_EastPier_Ferry', pos: [20, 4.8, 28], phase: 5.3 },
    { name: 'PointLight_UpperTerrace_Plaza', pos: [0, 10.6, -54], phase: 6.2 },
  ];

  const pooledLanternLights = lanternPoolSpecs.map((spec) => {
    const pt = new THREE.PointLight(0xff9d3b, 0.0, 36, 1.55);
    pt.name = spec.name;
    pt.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
    pt.castShadow = false;
    lightsGroup.add(pt);
    return { light: pt, baseIntensity: 0.0, phase: spec.phase };
  });

  // --------------------------------------------------------------------------
  // 4. 3 CASCADING AQUEDUCT WATERFALLS + MIST PLUMES
  // --------------------------------------------------------------------------
  const waterfalls = buildWaterfalls(THREE);
  rootGroup.add(waterfalls.group);

  // --------------------------------------------------------------------------
  // 5. VOLUMETRIC ROTATING LIGHTHOUSE BEACON AT (-52, 24.5, +28)
  // --------------------------------------------------------------------------
  const lighthouse = buildLighthouseBeacon(THREE);
  rootGroup.add(lighthouse.lighthouseGroup);

  // --------------------------------------------------------------------------
  // 6. CHIMNEY SMOKE POOLED PARTICLE SYSTEM (~90 particles)
  // --------------------------------------------------------------------------
  const smoke = buildChimneySmokeSystem(THREE);
  rootGroup.add(smoke.points);

  // Attach rootGroup to scene if provided
  if (scene && typeof scene.add === 'function') {
    scene.add(rootGroup);
  }

  // --------------------------------------------------------------------------
  // INTERNAL HELPERS FOR WINDOW & LANTERN UPDATES
  // --------------------------------------------------------------------------

  function updateWindowsAndLanterns(elapsedSec, hooks) {
    const preset = presets[currentMode];
    const duskFactor = preset.duskFactor;

    // Eclipse-Village progressive window lighting (clamped warm amber-honey 0.75..1.15
    // with dark-mullion emissiveMap so close-up windows keep crisp dark mullions!)
    const windowEntries = hooks && Array.isArray(hooks.windowEntries) ? hooks.windowEntries : null;
    let litWindows = 0;
    if (windowEntries) {
      for (let i = 0; i < windowEntries.length; i++) {
        const entry = windowEntries[i];
        if (!entry) continue;
        const mat = entry.material || (entry.mesh && entry.mesh.material);
        if (!mat || !mat.emissive) continue;

        if (!mat.userData) mat.userData = {};
        if (mat.color && !mat.userData._atmoBaseColor) {
          mat.userData._atmoBaseColor = mat.color.clone();
        }
        if (windowMullionEmissiveMap && !mat.userData._atmoMullionBound) {
          mat.emissiveMap = windowMullionEmissiveMap;
          mat.needsUpdate = true;
          mat.userData._atmoMullionBound = true;
        }

        const threshold =
          typeof entry.triggerThreshold === 'number'
            ? clamp(entry.triggerThreshold, 0.02, 0.96)
            : ((i * 0.6180339) % 0.9) + 0.05;

        const litAmt =
          duskFactor <= 0.01
            ? 0.0
            : smoothstep(threshold - 0.12, threshold + 0.07, duskFactor);

        if (litAmt > 0.01) {
          litWindows++;
          const warmHex =
            typeof entry.warmColorHex === 'number'
              ? entry.warmColorHex
              : typeof entry.warmColorHex === 'string'
                ? entry.warmColorHex
                : defaultWarmPalette[i % defaultWarmPalette.length];

          const phase = i * 1.937 + threshold * 11.3;
          // Gentle organic fireplace-like flicker
          const flicker =
            0.91 +
            0.055 * Math.sin(elapsedSec * 2.6 + phase) +
            0.035 * Math.sin(elapsedSec * 6.1 + phase * 1.7);

          // Blend slightly toward rich honey-amber so pale hexes never clip to flat white
          tmpColor.set(warmHex).lerp(honeyTargetColor, 0.35);
          mat.emissive.copy(tmpColor);

          // Clamped in warm amber-honey range (0.75..1.15 at full ignition)
          const targetEmissive = clamp((0.75 + 0.34 * duskFactor) * flicker, 0.75, 1.15);
          mat.emissiveIntensity = litAmt * targetEmissive;

          if (mat.color && mat.userData._atmoBaseColor) {
            mat.color.copy(mat.userData._atmoBaseColor).lerp(tmpColor, litAmt * 0.22);
          }
        } else {
          mat.emissive.setHex(0x000000);
          mat.emissiveIntensity = 0.0;
          if (mat.color && mat.userData._atmoBaseColor) {
            mat.color.copy(mat.userData._atmoBaseColor);
          }
        }
      }
    }
    lastLitWindowsCount = litWindows;

    // Street / quay / bridge / pier lantern ignition
    const lanternEntries = hooks && Array.isArray(hooks.lanternEntries) ? hooks.lanternEntries : null;
    let litLanterns = 0;
    const baseLanternEmissive = preset.lanternEmissive;

    if (lanternEntries) {
      for (let i = 0; i < lanternEntries.length; i++) {
        const entry = lanternEntries[i];
        if (!entry) continue;
        const mat = entry.material || (entry.bulbMesh && entry.bulbMesh.material);
        if (!mat) continue;

        if (!mat.userData) mat.userData = {};
        if (mat.color && !mat.userData._atmoBaseColor) {
          mat.userData._atmoBaseColor = mat.color.clone();
        }

        if (baseLanternEmissive > 0.01) {
          litLanterns++;
          const phase = i * 2.17;
          const shimmer =
            0.92 +
            0.05 * Math.sin(elapsedSec * 3.8 + phase) +
            0.03 * Math.cos(elapsedSec * 7.4 + phase * 1.3);

          tmpColor.setHex(currentMode === 'SUNRISE' ? 0xffbc62 : 0xffa438);
          if (mat.emissive) {
            mat.emissive.copy(tmpColor);
            mat.emissiveIntensity = baseLanternEmissive * shimmer;
          }
          if (mat.color) {
            mat.color.setHex(0xffd98a);
          }
        } else {
          if (mat.emissive) {
            mat.emissive.setHex(0x000000);
            mat.emissiveIntensity = 0.0;
          }
          if (mat.color && mat.userData._atmoBaseColor) {
            mat.color.copy(mat.userData._atmoBaseColor);
          }
        }
      }
    }
    lastLitLanternsCount = litLanterns;
  }

  function spawnSmokePuff(particle, chimney, initialAgeFraction) {
    const pos = chimney && chimney.pos ? chimney.pos : chimney;
    if (!pos || typeof pos.x !== 'number') return;

    const r1 = Math.sin(particle.phase * 12.9898) * 43758.5453;
    const rand1 = r1 - Math.floor(r1);
    const r2 = Math.sin((particle.phase + 3.1) * 78.233) * 43758.5453;
    const rand2 = r2 - Math.floor(r2);

    particle.active = true;
    particle.life = 4.2 + rand1 * 2.6;
    particle.age = (initialAgeFraction || 0) * particle.life;
    particle.vx = 0.45 + rand1 * 0.55;
    particle.vy = 1.05 + rand2 * 0.65;
    particle.vz = 0.25 + (rand2 - 0.5) * 0.45;
    particle.sizeStart = 1.15 + rand1 * 0.45;
    particle.sizeEnd = 4.4 + rand2 * 1.8;

    const jitterX = (rand1 - 0.5) * 0.35;
    const jitterZ = (rand2 - 0.5) * 0.35;
    particle.x = pos.x + jitterX + particle.vx * particle.age;
    particle.y = pos.y + 0.35 + particle.vy * particle.age;
    particle.z = pos.z + jitterZ + particle.vz * particle.age;
  }

  function updateChimneySmoke(dt, elapsedSec, chimneyEntries) {
    if (!chimneyEntries || chimneyEntries.length === 0) return;

    if (!smoke.prewarmed) {
      smoke.prewarmed = true;
      const initialCount = Math.min(SMOKE_POOL_SIZE, Math.max(chimneyEntries.length * 5, 56));
      for (let i = 0; i < initialCount; i++) {
        const ch = chimneyEntries[i % chimneyEntries.length];
        const ageFrac = ((i * 0.29) % 0.88) + 0.04;
        spawnSmokePuff(smoke.particles[i], ch, ageFrac);
      }
      smoke.spawnCursor = initialCount % SMOKE_POOL_SIZE;
    }

    const spawnRate = Math.min(22, Math.max(9, chimneyEntries.length * 1.4));
    smoke.spawnAccum += dt * spawnRate;
    while (smoke.spawnAccum >= 1.0) {
      smoke.spawnAccum -= 1.0;
      const p = smoke.particles[smoke.spawnCursor];
      const ch = chimneyEntries[smoke.chimneyCursor % chimneyEntries.length];
      smoke.spawnCursor = (smoke.spawnCursor + 1) % SMOKE_POOL_SIZE;
      smoke.chimneyCursor = (smoke.chimneyCursor + 1) % chimneyEntries.length;
      spawnSmokePuff(p, ch, 0.0);
    }

    for (let i = 0; i < SMOKE_POOL_SIZE; i++) {
      const p = smoke.particles[i];
      if (!p.active) {
        smoke.alphas[i] = 0.0;
        continue;
      }
      p.age += dt;
      if (p.age >= p.life) {
        p.active = false;
        smoke.alphas[i] = 0.0;
        smoke.positions[i * 3 + 1] = -200;
        continue;
      }

      const frac = p.age / p.life;
      const curl = Math.sin(elapsedSec * 1.1 + p.phase + frac * 3.2) * 0.32;
      p.x += (p.vx + curl) * dt;
      p.y += p.vy * (1.0 - frac * 0.25) * dt;
      p.z += (p.vz + Math.cos(elapsedSec * 0.9 + p.phase) * 0.22) * dt;

      smoke.positions[i * 3] = p.x;
      smoke.positions[i * 3 + 1] = p.y;
      smoke.positions[i * 3 + 2] = p.z;
      smoke.sizes[i] = p.sizeStart + (p.sizeEnd - p.sizeStart) * frac;

      const fadeIn = smoothstep(0.0, 0.16, frac);
      const fadeOut = 1.0 - smoothstep(0.32, 1.0, frac);
      smoke.alphas[i] = fadeIn * fadeOut;
    }

    smoke.geom.attributes.position.needsUpdate = true;
    smoke.geom.attributes.aSize.needsUpdate = true;
    smoke.geom.attributes.aAlpha.needsUpdate = true;
  }

  function updateWaterfallsAndMist(dt, elapsedSec) {
    for (let i = 0; i < waterfalls.waterfallMaterials.length; i++) {
      waterfalls.waterfallMaterials[i].uniforms.uTime.value = elapsedSec;
    }

    for (let i = 0; i < waterfalls.splashRingMeshes.length; i++) {
      const item = waterfalls.splashRingMeshes[i];
      const pulse = 0.92 + 0.14 * Math.sin(elapsedSec * 3.4 + item.phase);
      item.mesh.scale.set(pulse, 1.0, pulse);
    }

    const parts = waterfalls.mistParticles;
    for (let i = 0; i < MIST_POOL_SIZE; i++) {
      const p = parts[i];
      p.age += dt;
      if (p.age >= p.life) {
        p.age -= p.life;
        const jitter = Math.sin(elapsedSec * 1.7 + p.phase) * 1.85;
        p.x = p.wfX + jitter;
        p.y = p.baseY;
        p.z = p.baseZ + Math.cos(elapsedSec * 1.3 + p.phase) * 0.7;
      } else {
        p.x += (p.vx + Math.sin(elapsedSec * 1.5 + p.phase) * 0.45) * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
      }

      const frac = clamp(p.age / p.life, 0.0, 1.0);
      waterfalls.mistPositions[i * 3] = p.x;
      waterfalls.mistPositions[i * 3 + 1] = p.y;
      waterfalls.mistPositions[i * 3 + 2] = p.z;
      waterfalls.mistSizes[i] = p.sizeStart + (p.sizeEnd - p.sizeStart) * frac;
      waterfalls.mistAlphas[i] = smoothstep(0.0, 0.22, frac) * (1.0 - smoothstep(0.45, 1.0, frac));
    }

    waterfalls.mistGeom.attributes.position.needsUpdate = true;
    waterfalls.mistGeom.attributes.aSize.needsUpdate = true;
    waterfalls.mistGeom.attributes.aAlpha.needsUpdate = true;
  }

  function updateBanners(elapsedSec, bannerEntries) {
    if (!bannerEntries || bannerEntries.length === 0) return;
    for (let i = 0; i < bannerEntries.length; i++) {
      const entry = bannerEntries[i];
      if (!entry || !entry.mesh) continue;
      const mesh = entry.mesh;
      const baseRotZ = typeof entry.baseRotZ === 'number' ? entry.baseRotZ : 0;
      const phase = typeof entry.phase === 'number' ? entry.phase : i * 1.31;

      if (!mesh.userData) mesh.userData = {};
      if (typeof mesh.userData._atmoBaseRotX !== 'number') {
        mesh.userData._atmoBaseRotX = mesh.rotation.x;
      }

      const gust = 0.85 + 0.25 * Math.sin(elapsedSec * 0.55 + phase * 0.3);
      const swayZ =
        (Math.sin(elapsedSec * 2.15 + phase) * 0.095 +
          Math.sin(elapsedSec * 4.45 + phase * 1.7) * 0.032) *
        gust;
      const swayX = Math.cos(elapsedSec * 1.85 + phase * 1.2) * 0.045 * gust;

      mesh.rotation.z = baseRotZ + swayZ;
      mesh.rotation.x = mesh.userData._atmoBaseRotX + swayX;
    }
  }

  // --------------------------------------------------------------------------
  // PUBLIC API: setTimeOfDay
  // --------------------------------------------------------------------------
  function setTimeOfDay(mode) {
    const normalized = String(mode || 'DAYLIGHT').trim().toUpperCase();
    currentMode = VALID_MODES.includes(normalized) ? normalized : 'DAYLIGHT';
    const p = presets[currentMode];

    // Sky Dome uniforms
    skyUniforms.uZenithColor.value.copy(p.skyZenith);
    skyUniforms.uMidColor.value.copy(p.skyMid);
    skyUniforms.uHorizonColor.value.copy(p.skyHorizon);
    skyUniforms.uHorizonGlow.value.copy(p.horizonGlow);
    skyUniforms.uCloudColor.value.copy(p.cloudColor);
    skyUniforms.uCloudShadow.value.copy(p.cloudShadow);
    skyUniforms.uSunDir.value.copy(p.sunDir);
    skyUniforms.uSunDiscColor.value.copy(p.sunDiscColor);
    skyUniforms.uSunVisibility.value = p.sunVisibility;
    skyUniforms.uMoonDir.value.copy(p.moonDir);
    skyUniforms.uMoonColor.value.copy(p.moonColor);
    skyUniforms.uMoonVisibility.value = p.moonVisibility;
    skyUniforms.uStarVisibility.value = p.starVisibility;

    // Scene Fog & Background
    if (scene) {
      if (scene.fog && scene.fog.isFogExp2) {
        scene.fog.color.copy(p.fogColor);
        const fogCap = activeCityId === 'CITY_02_AURELIA' ? 0.00058 : 0.00065;
        scene.fog.density = Math.min(p.fogDensity, fogCap);
      } else {
        scene.fog = new THREE.FogExp2(p.fogColor.getHex(), p.fogDensity);
      }
      if (scene.background && scene.background.isColor) {
        scene.background.copy(p.skyHorizon);
      } else {
        scene.background = p.skyHorizon.clone();
      }
    }

    // Renderer tone mapping exposure & shadows
    if (renderer) {
      if ('toneMappingExposure' in renderer) {
        renderer.toneMappingExposure = p.exposure;
      }
      if (renderer.shadowMap) {
        renderer.shadowMap.enabled = shadowTierEnabled;
      }
    }

    // Directional & Hemisphere Lights (preserving low golden-hour elevation for real foundation shadows)
    hemiLight.color.copy(p.hemiSky);
    hemiLight.groundColor.copy(p.hemiGround);
    hemiLight.intensity = p.hemiIntensity;

    sunMoonLight.color.copy(p.sunColor);
    sunMoonLight.intensity = p.sunIntensity;
    sunMoonLight.position.copy(p.sunDir).multiplyScalar(125);
    sunMoonLight.position.y = Math.max(sunMoonLight.position.y, 18);
    sunMoonLight.castShadow = shadowTierEnabled;

    fillLight.color.copy(p.fillColor);
    fillLight.intensity = p.fillIntensity;
    fillLight.position.copy(p.fillDir).multiplyScalar(110);

    // 6 Pooled Warm PointLights
    for (let i = 0; i < pooledLanternLights.length; i++) {
      const entry = pooledLanternLights[i];
      entry.baseIntensity = p.lanternPointIntensity;
      entry.light.color.copy(p.lanternPointColor);
      entry.light.distance = p.lanternPointDistance;
      entry.light.intensity = p.lanternPointIntensity;
      entry.light.visible = p.lanternPointIntensity > 0.001;
    }

    // Water shader uniforms (explicit moon direction alignment at NIGHT)
    waterUniforms.uWaterDeep.value.copy(p.waterDeep);
    waterUniforms.uWaterShallow.value.copy(p.waterShallow);
    waterUniforms.uSkyZenith.value.copy(p.skyZenith);
    waterUniforms.uSkyHorizon.value.copy(p.skyHorizon);
    waterUniforms.uSunDir.value.copy(p.sunDir);
    waterUniforms.uMoonDir.value.copy(p.moonDir);
    waterUniforms.uIsNight.value = currentMode === 'NIGHT' ? 1.0 : 0.0;
    waterUniforms.uSpecColor.value.copy(p.waterSpecColor);
    waterUniforms.uSpecStrength.value = p.waterSpecStrength;
    waterUniforms.uWarmReflection.value = p.warmReflection;
    waterUniforms.uFoamColor.value.copy(p.waterFoamColor);
    waterUniforms.uFogColor.value.copy(p.fogColor);
    waterUniforms.uFogDensity.value = p.fogDensity;

    // Waterfalls & Mist colors
    for (let i = 0; i < waterfalls.waterfallMaterials.length; i++) {
      const mat = waterfalls.waterfallMaterials[i];
      mat.uniforms.uTintColor.value.copy(p.waterfallTint);
      mat.uniforms.uFoamColor.value.copy(p.waterfallFoam);
      mat.uniforms.uOpacity.value = i % 2 === 0 ? p.waterfallOpacity : p.waterfallOpacity * 0.68;
    }
    waterfalls.crestMat.color.copy(p.waterfallFoam);
    waterfalls.splashMat.color.copy(p.waterfallFoam);
    waterfalls.mistMat.uniforms.uColor.value.copy(p.mistColor);
    waterfalls.mistMat.uniforms.uOpacity.value = p.mistOpacity;

    // Chimney Smoke tint
    smoke.mat.uniforms.uColor.value.copy(p.smokeColor);
    smoke.mat.uniforms.uOpacity.value = p.smokeOpacity;

    // Lighthouse volumetric beam
    lighthouse.beamMat.uniforms.uColor.value.copy(p.lighthouseColor);
    lighthouse.beamMat.uniforms.uIntensity.value = p.lighthouseStrength;
    lighthouse.coreMat.color.copy(p.lighthouseColor);
    lighthouse.coreMat.opacity = clamp(0.18 + p.lighthouseStrength * 0.78, 0.15, 0.95);
    lighthouse.haloMat.color.copy(p.lighthouseColor);
    lighthouse.haloMat.opacity = clamp(0.06 + p.lighthouseStrength * 0.36, 0.05, 0.45);
    lighthouse.lighthouseGroup.visible = true;

    // Immediately sync windows & lanterns if hooks were already provided
    if (lastHooks) {
      updateWindowsAndLanterns(lastElapsedSec, lastHooks);
    }

    return currentMode;
  }

  function getTimeOfDay() {
    return currentMode;
  }

  function getLightingSummary() {
    const p = presets[currentMode];
    const activePointLights = pooledLanternLights.filter((e) => e.baseIntensity > 0.001).length;
    return {
      timeOfDay: currentMode,
      label: p.label,
      duskFactor: p.duskFactor,
      exposure: p.exposure,
      fogColor: '#' + p.fogColor.getHexString(),
      fogDensity: p.fogDensity,
      skyColors: {
        zenith: '#' + p.skyZenith.getHexString(),
        mid: '#' + p.skyMid.getHexString(),
        horizon: '#' + p.skyHorizon.getHexString(),
      },
      sunElevationDeg: p.sunElevationDeg,
      sunAzimuthDeg: p.sunAzimuthDeg,
      sunIntensity: p.sunIntensity,
      moonVisibility: p.moonVisibility,
      starVisibility: p.starVisibility,
      warmReflectionStrength: p.warmReflection,
      lighthouseIntensity: p.lighthouseStrength,
      shadowsEnabled: Boolean(sunMoonLight.castShadow),
      shadowMapSize: sunMoonLight.shadow ? sunMoonLight.shadow.mapSize.width : 0,
      activeDynamicLights: 3 + activePointLights,
      totalDynamicLights: 3 + pooledLanternLights.length, // 9 total (strictly <= 10)
      litWindowsCount: lastLitWindowsCount,
      litLanternsCount: lastLitLanternsCount,
      waterfallsCount: 3,
      smokePoolSize: SMOKE_POOL_SIZE,
    };
  }

  function update(dt, elapsedSec, hooks) {
    const safeDt = clamp(Number(dt) || 0, 0, 0.1);
    const t = typeof elapsedSec === 'number' && Number.isFinite(elapsedSec) ? elapsedSec : lastElapsedSec + safeDt;
    lastElapsedSec = t;
    if (hooks) {
      lastHooks = hooks;
    }

    // Advance sky, water & lighthouse shader time
    skyUniforms.uTime.value = t;
    waterUniforms.uTime.value = t;
    lighthouse.beamMat.uniforms.uTime.value = t;

    // Smooth majestic lighthouse beacon sweep (~13s per full revolution)
    lighthouse.beaconPivot.rotation.y = (lighthouse.beaconPivot.rotation.y + safeDt * 0.48) % (Math.PI * 2);

    // Subtle organic lantern flame breathing on pooled warm PointLights
    for (let i = 0; i < pooledLanternLights.length; i++) {
      const entry = pooledLanternLights[i];
      if (entry.baseIntensity > 0.001) {
        const pulse =
          0.94 +
          0.04 * Math.sin(t * 3.1 + entry.phase) +
          0.02 * Math.cos(t * 6.7 + entry.phase * 1.4);
        entry.light.intensity = entry.baseIntensity * pulse;
      }
    }

    // Waterfalls + rising mist
    updateWaterfallsAndMist(safeDt, t);

    // Environmental hooks from architecture module
    const activeHooks = hooks || lastHooks;
    if (activeHooks) {
      updateWindowsAndLanterns(t, activeHooks);
      updateBanners(t, activeHooks.bannerEntries);
      updateChimneySmoke(safeDt, t, activeHooks.chimneyEntries);
    }
  }

  function setCityAtmosphereMode(cityId) {
    activeCityId = cityId || 'CITY_01_ATLANTIS';
    const isAtlantis = cityId !== 'CITY_02_AURELIA';
    waterfalls.group.visible = isAtlantis;
    if (scene.fog) {
      const p = presets[currentMode] || presets.DAYLIGHT;
      scene.fog.density = isAtlantis ? Math.min(p.fogDensity, 0.00058) : Math.min(p.fogDensity, 0.00065);
      if (!isAtlantis) {
        scene.fog.color.set(currentMode === 'NIGHT' ? '#0e1d36' : '#c8d8e8');
      } else {
        scene.fog.color.copy(p.fogColor);
      }
    }
  }

  function setShadowTier(enabled) {
    shadowTierEnabled = Boolean(enabled);
    sunMoonLight.castShadow = Boolean(enabled);
    if (renderer && renderer.shadowMap) {
      renderer.shadowMap.enabled = Boolean(enabled);
      renderer.shadowMap.needsUpdate = true;
    }
  }

  // Initialize immediately to DAYLIGHT so scene is ready before first update()
  setTimeOfDay('DAYLIGHT');

  return {
    rootGroup,
    setTimeOfDay,
    getTimeOfDay,
    setCityAtmosphereMode,
    setShadowTier,
    getLightingSummary,
    update,
  };
}
