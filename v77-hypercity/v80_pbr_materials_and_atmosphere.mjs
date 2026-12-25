// /v77-hypercity/v80_pbr_materials_and_atmosphere.mjs
// PROVADIA v80.0 — WORLD A · G1-04-style PBR material library (12 MeshPhysicalMaterial presets) +
// G-A1-03 golden-hour atmosphere, applied NON-DESTRUCTIVELY:
//   • scene.background / scene.environment / scene.fog are NOT replaced (Section 12 spawn vista unchanged).
//   • The G-A1-03 Hillaire sky shader (assets/vault_pbr/g_a1_03/shaders/01_*.glsl, staged byte-identical
//     from Drive pack G-A1-03 Pack01) is rendered ONCE into a PMREM cube that is assigned as envMap only on
//     v80 materials.  The G-A1-03 aerial-perspective shader (02_*.glsl) is injected (onBeforeCompile) only
//     into v80 materials, with the wa01_golden_hour_sanctuary_v2 preset.
//   • Procedural maps are deterministic (seeded mulberry32 value-noise → DataTexture), no network needed.
//   • G-A1-03 512² texture sets (mosaic_wet, sandstone_carved, marble_white normal) are used when served;
//     otherwise the procedural equivalent is used and stats() says so.
//   • SwiftShader / low-end (window.__v79TurboTier): 256² maps, transmission 0, anisotropy 0, analytic sky.
// A PROVADIA Production.

export const V80_PBR_VERSION = '80.0.0-world-a-pbr-g104-ga103';
const ASSET_BASE = '/assets/vault_pbr/g_a1_03';
// G-A1-03 Pack01 (first-party PROVADIA commission, Founder-owned) is staged under assets/vault_pbr/g_a1_03/.
// window.__v80DisableGA103 = true forces the procedural / built-in equivalents (used for A/B checks).
function ga103Enabled() {
  return !window.__v80DisableGA103;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* Tileable value noise on an integer lattice of period P (seeded). */
function makeNoise(seed, period) {
  const rng = mulberry32(seed);
  const P = period;
  const lat = new Float32Array(P * P);
  for (let i = 0; i < lat.length; i++) lat[i] = rng();
  const fade = (t) => t * t * (3 - 2 * t);
  return function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi;
    const x0 = ((xi % P) + P) % P, y0 = ((yi % P) + P) % P;
    const x1 = (x0 + 1) % P, y1 = (y0 + 1) % P;
    const a = lat[y0 * P + x0], b = lat[y0 * P + x1], c = lat[y1 * P + x0], d = lat[y1 * P + x1];
    const u = fade(xf), v = fade(yf);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}
function fbm(noise, x, y, oct, basePeriodScale = 1) {
  let s = 0, amp = 0.5, f = basePeriodScale, norm = 0;
  for (let o = 0; o < oct; o++) { s += amp * noise(x * f, y * f); norm += amp; amp *= 0.5; f *= 2; }
  return s / norm;
}

/* Build an RGBA DataTexture from a per-pixel function returning [r,g,b] in 0..1 (or a scalar). */
function dataTex(THREE, size, fn, { srgb = false, repeat = 1 } = {}) {
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const v = fn(x / size, y / size, x, y);
      const i = (y * size + x) * 4;
      if (typeof v === 'number') { const c = Math.max(0, Math.min(255, v * 255)); data[i] = data[i + 1] = data[i + 2] = c; }
      else { data[i] = Math.max(0, Math.min(255, v[0] * 255)); data[i + 1] = Math.max(0, Math.min(255, v[1] * 255)); data[i + 2] = Math.max(0, Math.min(255, v[2] * 255)); }
      data[i + 3] = 255;
    }
  }
  const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

/* Height field (Float32) -> tangent-space normal map DataTexture (tileable central differences). */
function normalFromHeight(THREE, size, heightFn, strength) {
  const h = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) h[y * size + x] = heightFn(x / size, y / size, x, y);
  const at = (x, y) => h[((y + size) % size) * size + ((x + size) % size)];
  return dataTex(THREE, size, (u, v, x, y) => {
    const dx = (at(x + 1, y) - at(x - 1, y)) * strength;
    const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
    const nx = -dx, ny = -dy, nz = 1;
    const l = Math.hypot(nx, ny, nz);
    return [nx / l * 0.5 + 0.5, ny / l * 0.5 + 0.5, nz / l * 0.5 + 0.5];
  });
}

async function fetchText(url) {
  const r = await fetch(url, { cache: 'force-cache' });
  if (!r.ok) throw new Error(url + ' ' + r.status);
  return r.text();
}

function loadTex(THREE, loader, url, srgb) {
  return new Promise((resolve) => {
    loader.load(url, (t) => {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      if (srgb) t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      resolve(t);
    }, undefined, () => resolve(null));
  });
}

export async function mount(ctx) {
  const { THREE, renderer, scene } = ctx;
  const t0 = performance.now();
  const turbo = Boolean(window.__v79TurboTier);
  const S = turbo ? 256 : 512;
  const tier = turbo ? 'TURBO_SWIFTSHADER' : 'HIGH';
  const notes = [];
  const GA = ga103Enabled();
  if (!GA) notes.push('G-A1-03 Pack01 disabled by window.__v80DisableGA103: procedural maps + built-in analytic sky/aerial equivalents');
  const timings = {};
  const mark = (k) => { timings[k] = Math.round(performance.now() - t0); };

  /* ---------- Reflector + RectAreaLight addons (vendored three@0.187.0) ---------- */
  let Reflector = null;
  try {
    ({ Reflector } = await import('three/addons/objects/Reflector.js'));
    if (ctx.v80) ctx.v80.Reflector = Reflector;
  } catch (e) { notes.push('Reflector import failed: ' + e.message); }
  let rectAreaReady = false;
  try {
    const { RectAreaLightUniformsLib } = await import('three/addons/lights/RectAreaLightUniformsLib.js');
    RectAreaLightUniformsLib.init();
    rectAreaReady = true;
  } catch (e) { notes.push('RectAreaLightUniformsLib import failed: ' + e.message); }

  mark('addons');
  /* ---------- G-A1-03 preset + shader library (staged) ---------- */
  let preset = {
    id: 'wa01_golden_hour_sanctuary_v2', sunElevationDeg: 13.5, sunAzimuthDeg: 11.0, sunIntensity: 4.1,
    turbidity: 2.35, rayleighScale: 1.05, ozoneScale: 1.25, aerialDensityScale: 1.15, mistDensity: 0.052,
    godRayAnisotropyG: 0.76, bounceIntensity: 1.55, exposureEV: 0.12
  };
  let presetSource = 'inline-fallback-copy-of-wa01_golden_hour_sanctuary_v2';
  let skyGlsl = null, aerialGlsl = null;
  if (GA) try {
    const pj = JSON.parse(await fetchText(`${ASSET_BASE}/presets/g_a1_03_lighting_weather_presets.json`));
    const p = (pj.presets || []).find((x) => x.id === 'wa01_golden_hour_sanctuary_v2');
    if (p) { preset = p; presetSource = 'assets/vault_pbr/g_a1_03/presets (G-A1-03 Pack01)'; }
  } catch (e) { notes.push('G-A1-03 presets not served; using inline copy'); }
  if (GA) try {
    [skyGlsl, aerialGlsl] = await Promise.all([
      fetchText(`${ASSET_BASE}/shaders/01_sky_atmosphere_hillaire.glsl`),
      fetchText(`${ASSET_BASE}/shaders/02_atmospheric_perspective_aerial.glsl`)
    ]);
  } catch (e) { notes.push('G-A1-03 GLSL not served; using built-in analytic equivalents'); }

  mark('fetchPresetGlsl');
  const el = THREE.MathUtils.degToRad(preset.sunElevationDeg);
  const az = THREE.MathUtils.degToRad(preset.sunAzimuthDeg);
  // Match the boulevard's existing key light direction family (sun from +x,+z quadrant, low golden hour)
  const sunDir = new THREE.Vector3(Math.sin(az + 0.62) * Math.cos(el), Math.sin(el), Math.cos(az + 0.62) * Math.cos(el)).normalize();

  /* ---------- G-A1-03 golden-hour environment (PMREM, v80 materials only) ---------- */
  let envMap = null, envSource = 'none';
  try {
    const skyScene = new THREE.Scene();
    const useHillaire = Boolean(skyGlsl) && !turbo;
    if (skyGlsl && !useHillaire) {
      const i0 = skyGlsl.indexOf('vec3 ga103EvaluateAnalyticSkyGT730');
      if (i0 > 0) skyGlsl = skyGlsl.slice(i0); // same G-A1-03 function, without the unused ray-march code (CPU compile cost)
    }
    const frag = `
      precision highp float;
      varying vec3 vDir;
      uniform vec3 uSunDir; uniform float uTurb; uniform float uRay; uniform float uOz; uniform float uSunI; uniform float uG;
      ${skyGlsl || ''}
      vec3 v80AnalyticSky(vec3 d, vec3 s) {
        float z = clamp(d.y, -0.15, 1.0);
        vec3 zen = vec3(0.10, 0.20, 0.46); vec3 hor = vec3(1.0, 0.62, 0.30);
        vec3 sky = mix(zen, hor, pow(1.0 - max(z, 0.0), 3.4));
        float c = max(dot(d, s), 0.0);
        sky += vec3(1.0, 0.82, 0.55) * (pow(c, 8.0) * 0.35 + pow(c, 256.0) * 6.0);
        return sky;
      }
      void main() {
        vec3 d = normalize(vDir);
        vec3 col;
        ${skyGlsl ? (useHillaire
          ? 'col = ga103EvaluatePhysicalSky(d, uSunDir, vec3(uSunI * 5.2), vec3(0.0,-1.0,0.0), vec3(0.0), vec3(0.32,0.26,0.18), 2.0, uTurb, uRay, uOz, uG, 1.0, 24) * 14.0;'
          : 'col = ga103EvaluateAnalyticSkyGT730(d, uSunDir, vec3(1.0,0.86,0.62) * uSunI, vec3(0.0,-1.0,0.0), vec3(0.0), uTurb);')
          : 'col = v80AnalyticSky(d, uSunDir);'}
        float c = max(dot(d, uSunDir), 0.0);
        col += vec3(1.0, 0.85, 0.6) * pow(c, 900.0) * 12.0;               // sun disc for crisp highlights
        col *= 0.72;
        if (d.y < 0.0) col = mix(col, vec3(0.30, 0.24, 0.17) * 0.9, smoothstep(0.0, -0.25, d.y)); // warm ground bounce
        gl_FragColor = vec4(max(col, vec3(0.0)), 1.0);
      }`;
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false,
      uniforms: {
        uSunDir: { value: sunDir }, uTurb: { value: preset.turbidity }, uRay: { value: preset.rayleighScale },
        uOz: { value: preset.ozoneScale }, uSunI: { value: preset.sunIntensity }, uG: { value: preset.godRayAnisotropyG }
      },
      vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: frag
    });
    skyScene.add(new THREE.Mesh(new THREE.SphereGeometry(50, 48, 24), skyMat));
    // Warm architectural bounce cards so metals pick up interior-like highlights
    const cardMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.9, 1.3) });
    const card = new THREE.Mesh(new THREE.PlaneGeometry(30, 6), cardMat);
    card.position.set(-30, 18, -20); card.lookAt(0, 0, 0); skyScene.add(card);
    const card2 = card.clone(); card2.position.set(25, 26, 30); card2.lookAt(0, 0, 0); skyScene.add(card2);
    const pmrem = new THREE.PMREMGenerator(renderer);
    envMap = pmrem.fromScene(skyScene, 0, 0.1, 100, { size: turbo ? 128 : 256 }).texture;
    pmrem.dispose();
    skyMat.dispose();
    envSource = skyGlsl ? (useHillaire ? 'G-A1-03 01_sky_atmosphere_hillaire.glsl ga103EvaluatePhysicalSky (24 steps)' : 'G-A1-03 01_sky_atmosphere_hillaire.glsl ga103EvaluateAnalyticSkyGT730 (turbo)') : 'built-in analytic golden-hour sky (G-A1-03 GLSL not served)';
  } catch (e) {
    notes.push('env PMREM failed: ' + e.message);
  }

  mark('envPmrem');
  /* ---------- G-A1-03 aerial perspective injection (v80 materials only) ---------- */
  const atmoUniforms = {
    uV80SunDir: { value: sunDir.clone() },
    uV80SunRad: { value: new THREE.Vector3(1.0, 0.84, 0.62).multiplyScalar(preset.sunIntensity * 0.42) },
    uV80SkyAmb: { value: new THREE.Vector3(0.62, 0.58, 0.52) },
    uV80Aerial: { value: preset.aerialDensityScale * 0.55 },
    uV80FloorY: { value: 0.0 },
    uV80G: { value: preset.godRayAnisotropyG }
  };
  const aerialLib = aerialGlsl || `
    struct AerialPerspectiveResult { vec3 inScattering; vec3 transmittance; };
    AerialPerspectiveResult ga103EvaluateAerialPerspective(vec3 c, vec3 p, vec3 s, vec3 sr, vec3 md, vec3 mr, vec3 amb, float k, float hk, float fy, float g) {
      vec3 dl = p - c; float d = max(0.0, length(dl) - 2.5) * k; vec3 tr = exp(-vec3(0.00145,0.00285,0.0056) * d * 0.45 - vec3(0.0021,0.00195,0.00175) * d * 0.6);
      AerialPerspectiveResult r; r.transmittance = tr; r.inScattering = (sr * 0.2 + amb * 0.62) * (1.0 - tr); return r; }
    vec3 ga103ApplyAerialPerspective(vec3 c, AerialPerspectiveResult ap) { return c * ap.transmittance + ap.inScattering; }`;
  let aerialInjected = 0;
  function applyAtmosphere(mat) {
    if (!mat || mat.userData.__v80Atmo) return mat;
    mat.userData.__v80Atmo = true;
    const prev = mat.onBeforeCompile;
    mat.onBeforeCompile = (shader, r) => {
      if (prev) prev.call(mat, shader, r);
      Object.assign(shader.uniforms, atmoUniforms);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vV80World;')
        .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvV80World = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>
          varying vec3 vV80World;
          uniform vec3 uV80SunDir; uniform vec3 uV80SunRad; uniform vec3 uV80SkyAmb; uniform float uV80Aerial; uniform float uV80FloorY; uniform float uV80G;
          ${aerialLib}`)
        .replace('#include <fog_fragment>', `{
            AerialPerspectiveResult v80ap = ga103EvaluateAerialPerspective(cameraPosition, vV80World, uV80SunDir, uV80SunRad,
              vec3(0.0,-1.0,0.0), vec3(0.0), uV80SkyAmb, uV80Aerial, 0.035, uV80FloorY, uV80G);
            gl_FragColor.rgb = ga103ApplyAerialPerspective(gl_FragColor.rgb, v80ap);
          }
          #include <fog_fragment>`);
    };
    const prevKey = mat.customProgramCacheKey ? mat.customProgramCacheKey.bind(mat) : null;
    mat.customProgramCacheKey = () => (prevKey ? prevKey() : '') + '|v80atmo';
    aerialInjected++;
    return mat;
  }

  /* ---------- Procedural deterministic maps ---------- */
  const N1 = makeNoise(80001, 64), N2 = makeNoise(80002, 64), N3 = makeNoise(80003, 32), N4 = makeNoise(80004, 128);
  const tex = {};
  const marble = (u, v, veinFreq, warp) => {
    const w = fbm(N1, u * 8, v * 8, 5) * warp;
    const s = Math.sin((u * veinFreq + v * veinFreq * 0.55 + w) * Math.PI * 2);
    return 1 - Math.pow(Math.abs(s), 0.18); // 1 on the vein, 0 elsewhere
  };
  // Calacatta gold: warm white + bold gold/grey veins
  tex.calacattaMap = dataTex(THREE, S, (u, v) => {
    const vein = marble(u, v, 2, 3.2), fine = marble(u * 2 + 0.3, v * 2, 3, 2.1) * 0.45;
    const cloud = fbm(N2, u * 6, v * 6, 4) * 0.06;
    const base = [0.95 - cloud, 0.93 - cloud, 0.89 - cloud];
    const gold = [0.78, 0.6, 0.3], grey = [0.55, 0.54, 0.53];
    const g = Math.min(1, vein * 0.95), f = Math.min(1, fine);
    return [base[0] * (1 - g) * (1 - f * 0.4) + gold[0] * g + grey[0] * f * 0.4 * (1 - g),
            base[1] * (1 - g) * (1 - f * 0.4) + gold[1] * g + grey[1] * f * 0.4 * (1 - g),
            base[2] * (1 - g) * (1 - f * 0.4) + gold[2] * g + grey[2] * f * 0.4 * (1 - g)];
  }, { srgb: true });
  tex.calacattaRough = dataTex(THREE, S, (u, v) => 0.12 + marble(u, v, 2, 3.2) * 0.18 + fbm(N3, u * 16, v * 16, 3) * 0.08);
  // Black veined obsidian marble
  tex.obsidianMap = dataTex(THREE, S, (u, v) => {
    const vein = marble(u + 0.17, v, 2, 3.6), fine = marble(u * 3, v * 3 + 0.2, 2, 2.4) * 0.35;
    const base = 0.025 + fbm(N2, u * 5, v * 5, 4) * 0.035;
    const goldV = Math.min(1, vein * 0.8);
    return [base + goldV * 0.72 + fine * 0.5, base + goldV * 0.56 + fine * 0.5, base + goldV * 0.3 + fine * 0.52];
  }, { srgb: true });
  tex.obsidianRough = dataTex(THREE, S, (u, v) => 0.05 + fbm(N3, u * 12, v * 12, 3) * 0.06 + marble(u + 0.17, v, 2, 3.6) * 0.1);
  // Honed travertine: banded beige with pits
  const travPit = (u, v) => { const f = fbm(N4, u * 64, v * 22, 2); return f > 0.74 ? (f - 0.74) / 0.26 : 0; };
  const travH = (u, v) => {
    const band = Math.sin((v * 9 + fbm(N1, u * 3, v * 3, 3) * 1.2) * Math.PI * 2) * 0.5 + 0.5;
    return band * 0.06 - travPit(u, v) * 0.8;
  };
  tex.travertineMap = dataTex(THREE, S, (u, v) => {
    const band = Math.sin((v * 9 + fbm(N1, u * 3, v * 3, 3) * 1.2) * Math.PI * 2) * 0.5 + 0.5;
    const n = fbm(N2, u * 10, v * 4, 4) * 0.07;
    const b = 0.86 + band * 0.025 - n - travPit(u, v) * 0.14;
    return [b * 0.99, b * 0.9, b * 0.76];
  }, { srgb: true });
  tex.travertineNormal = normalFromHeight(THREE, S, (u, v) => travH(u, v), 2.2);
  // Brushed metal streaks (shared by brushed gold / titanium)
  const brushedH = (u, v) => fbm(N4, u * 2, v * 96, 3) * 0.8 + fbm(N3, u * 4, v * 220, 2) * 0.2;
  tex.brushedRough = dataTex(THREE, S, (u, v) => 0.22 + brushedH(u, v) * 0.22);
  tex.brushedNormal = normalFromHeight(THREE, S, brushedH, 1.4);
  tex.polishedRough = dataTex(THREE, S, (u, v) => 0.06 + fbm(N3, u * 8, v * 8, 4) * 0.08);
  tex.microNormal = normalFromHeight(THREE, S, (u, v) => fbm(N3, u * 32, v * 32, 2) * 0.25, 0.6);
  // Titanium-obsidian hull plating: panel seams + rivets
  const hullH = (u, v) => {
    const px = (u * 4) % 1, py = (v * 6) % 1;
    const seam = Math.min(px, 1 - px, py, 1 - py) < 0.012 ? -1 : 0;
    const rivet = (Math.hypot(px - 0.06, py - 0.08) < 0.012 || Math.hypot(px - 0.94, py - 0.08) < 0.012) ? 0.6 : 0;
    return seam + rivet + fbm(N2, u * 30, v * 30, 2) * 0.05;
  };
  tex.hullNormal = normalFromHeight(THREE, S, hullH, 3.0);
  tex.hullRough = dataTex(THREE, S, (u, v) => 0.26 + fbm(N1, u * 8, v * 8, 3) * 0.14 + (hullH(u, v) < -0.5 ? 0.3 : 0));
  // Warm walnut grain
  tex.walnutMap = dataTex(THREE, S, (u, v) => {
    const ring = Math.sin((u * 26 + fbm(N1, u * 2, v * 9, 4) * 5.5) * Math.PI) * 0.5 + 0.5;
    const pore = fbm(N4, u * 40, v * 160, 2) * 0.18;
    const k = 0.55 + ring * 0.35 - pore;
    return [0.36 * k + 0.05, 0.2 * k + 0.02, 0.11 * k + 0.01];
  }, { srgb: true });
  tex.walnutNormal = normalFromHeight(THREE, S, (u, v) => fbm(N4, u * 40, v * 160, 2), 1.2);
  // Lacquer orange-peel micro
  tex.lacquerNormal = normalFromHeight(THREE, S, (u, v) => fbm(N3, u * 18, v * 18, 3) * 0.2, 0.5);

  mark('proceduralMaps');
  // placeholder maps for G-A1-03 slots (procedural mosaic + a neutral ORM: R=ao 1, G=roughness, B=metal 0)
  tex.travertineRoughPh = dataTex(THREE, 64, () => [1, 0.8, 0]);
  const MG = 28, jr = mulberry32(80777), jit = new Float32Array(MG * MG * 2);
  for (let i = 0; i < jit.length; i++) jit[i] = 0.15 + jr() * 0.7;
  const tess = (u, v) => {
    const gx = u * MG, gy = v * MG, ix = Math.floor(gx), iy = Math.floor(gy);
    let d1 = 9, d2 = 9, cx = 0, cy = 0;
    for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
      const X = ix + ox, Y = iy + oy, wx = ((X % MG) + MG) % MG, wy = ((Y % MG) + MG) % MG;
      const px = X + jit[(wy * MG + wx) * 2], py = Y + jit[(wy * MG + wx) * 2 + 1];
      const d = Math.hypot(gx - px, gy - py);
      if (d < d1) { d2 = d1; d1 = d; cx = px / MG; cy = py / MG; } else if (d < d2) d2 = d;
    }
    return { edge: d2 - d1, cx, cy };
  };
  const mosaicH = (u, v) => { const t = tess(u, v); return t.edge < 0.09 ? 0 : 0.55 + Math.min(0.3, t.edge); };
  tex.mosaicMap = dataTex(THREE, S, (u, v) => {
    const t = tess(u, v);
    if (t.edge < 0.09) return [0.16, 0.14, 0.12];
    const dx = Math.abs(((t.cx + 0.5) % 1) - 0.5), dy = Math.abs(((t.cy + 0.5) % 1) - 0.5);
    const ring = Math.floor(Math.max(dx, dy) * 2 * 7 + Math.hypot(dx, dy) * 3);
    const pal = [[0.88, 0.83, 0.72], [0.14, 0.25, 0.47], [0.74, 0.52, 0.2], [0.62, 0.27, 0.15], [0.88, 0.83, 0.72], [0.8, 0.62, 0.28]];
    const c = pal[ring % pal.length]; const k = 0.9 + ((t.cx * 997 + t.cy * 571) % 1) * 0.18;
    return [c[0] * k, c[1] * k, c[2] * k];
  }, { srgb: true });
  tex.mosaicNormal = normalFromHeight(THREE, S, mosaicH, 1.5);
  /* ---------- G-A1-03 shared texture sets (optional, 512²) ---------- */
  const tl = new THREE.TextureLoader();
  const ga = {};
  const gaSets = !GA ? [] : turbo ? ['mosaic_wet', 'sandstone_carved'] : ['mosaic_wet', 'sandstone_carved', 'marble_white'];
  // Placeholders keep the shader program identical (same map slots) so the PNGs can be swapped in later
  // without a recompile; loading is non-blocking.
  const gaLoaded = [];
  const gaPending = gaSets.map(async (n) => {
    const [albedo, normal, orm] = await Promise.all([
      loadTex(THREE, tl, `${ASSET_BASE}/textures/${n}_albedo.png`, true),
      loadTex(THREE, tl, `${ASSET_BASE}/textures/${n}_normal.png`, false),
      turbo ? Promise.resolve(null) : loadTex(THREE, tl, `${ASSET_BASE}/textures/${n}_orm.png`, false)
    ]);
    if (albedo && normal) { ga[n] = { albedo, normal, orm }; gaLoaded.push(n); onGaLoaded(n); }
  });
  const gaUsed = gaLoaded;
  mark('gA103Textures');

  /* ---------- 12 MeshPhysicalMaterial presets ---------- */
  const envI = turbo ? 1.25 : 1.0;
  const M = {};
  // SwiftShader/low-end: strip the expensive physical lobes so the whole library compiles to a handful of
  // shader programs (CPU shader compiles are the dominant cost there).
  const TURBO_STRIP = ['clearcoat', 'clearcoatRoughness', 'clearcoatNormalMap', 'clearcoatNormalScale', 'anisotropy', 'anisotropyRotation', 'iridescence', 'iridescenceIOR', 'sheen', 'transmission', 'thickness', 'attenuationColor', 'attenuationDistance'];
  const turboClean = (p) => { if (!turbo) return p; const q = { ...p }; TURBO_STRIP.forEach((k) => delete q[k]); return q; };
  const phys = (name, p) => {
    const m = new THREE.MeshPhysicalMaterial({ envMap, envMapIntensity: envI, ...turboClean(p) });
    m.name = 'V80_' + name;
    m.userData.v80Preset = name;
    M[name] = m;
    return m;
  };
  phys('polishedGold', { color: 0xffc356, metalness: 1, roughness: 0.14, roughnessMap: tex.polishedRough, normalMap: tex.microNormal, normalScale: new THREE.Vector2(0.15, 0.15), clearcoat: turbo ? 0 : 0.35, clearcoatRoughness: 0.05, envMapIntensity: envI * 1.15 });
  phys('brushedGold', { color: 0xe8b64c, metalness: 1, roughness: 0.34, roughnessMap: tex.brushedRough, normalMap: tex.brushedNormal, normalScale: new THREE.Vector2(0.35, 0.35), anisotropy: turbo ? 0 : 0.65, anisotropyRotation: Math.PI / 2 });
  phys('calacattaMarble', { map: tex.calacattaMap, roughness: 0.2, roughnessMap: tex.calacattaRough, metalness: 0, clearcoat: 0.7, clearcoatRoughness: 0.06, normalMap: tex.microNormal, normalScale: new THREE.Vector2(0.25, 0.25) });
  phys('obsidianMarble', { map: tex.obsidianMap, color: 0xffffff, roughness: 0.16, roughnessMap: tex.obsidianRough, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, specularIntensity: turbo ? 0.4 : 1, envMapIntensity: envI * (turbo ? 0.4 : 1.0) });
  phys('travertine', { map: tex.travertineMap, normalMap: tex.travertineNormal, normalScale: new THREE.Vector2(0.6, 0.6), roughness: 0.62, metalness: 0 });
  phys('carvedSandstone', { map: tex.travertineMap, color: 0xe7c497, normalMap: tex.travertineNormal, roughnessMap: turbo ? null : tex.travertineRoughPh, aoMap: turbo ? null : tex.travertineRoughPh, roughness: 0.85, metalness: 0 });
  phys('titaniumObsidianHull', { color: 0x1c1f26, metalness: 0.92, roughness: 0.32, roughnessMap: tex.hullRough, normalMap: tex.hullNormal, normalScale: new THREE.Vector2(0.8, 0.8), clearcoat: turbo ? 0 : 0.45, clearcoatRoughness: 0.12 });
  phys('sapphireGlass', turbo
    ? { color: 0x8ab8ff, metalness: 0.25, roughness: 0.04, transmission: 0, transparent: true, opacity: 0.34, ior: 1.52, envMapIntensity: envI * 1.6, depthWrite: false }
    : { color: 0xb9d6ff, metalness: 0, roughness: 0.03, transmission: 0.92, ior: 1.52, thickness: 0.5, attenuationColor: new THREE.Color(0x2f6fe0), attenuationDistance: 2.4, specularIntensity: 1, envMapIntensity: envI * 1.4, transparent: false });
  phys('lacquer', { color: 0x3b0c12, metalness: 0, roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.03, clearcoatNormalMap: tex.lacquerNormal, clearcoatNormalScale: new THREE.Vector2(0.15, 0.15) });
  phys('wetMosaic', { map: tex.mosaicMap, normalMap: tex.mosaicNormal, roughnessMap: turbo ? null : tex.travertineRoughPh, aoMap: turbo ? null : tex.travertineRoughPh, roughness: 0.35, metalness: 0, clearcoat: 0.85, clearcoatRoughness: 0.05 });
  phys('walnut', { map: tex.walnutMap, normalMap: tex.walnutNormal, normalScale: new THREE.Vector2(0.3, 0.3), roughness: 0.46, metalness: 0, clearcoat: turbo ? 0.1 : 0.35, clearcoatRoughness: 0.2 });
  phys('brushedTitanium', { color: 0xb9bec7, metalness: 1, roughness: 0.3, roughnessMap: tex.brushedRough, normalMap: tex.brushedNormal, normalScale: new THREE.Vector2(0.3, 0.3), anisotropy: turbo ? 0 : 0.6, anisotropyRotation: Math.PI / 2 });

  Object.values(M).forEach((m) => applyAtmosphere(m));
  const variantsOf = [];
  function onGaLoaded(n) {
    const set = ga[n];
    const targets = n === 'mosaic_wet' ? 'wetMosaic' : n === 'sandstone_carved' ? 'carvedSandstone' : 'calacattaMarble';
    const apply = (m) => {
      const rep = m.map ? m.map.repeat.clone() : new THREE.Vector2(1, 1);
      const cl = (t) => { const c = t.clone(); c.repeat.copy(rep); c.needsUpdate = true; return c; };
      if (n === 'marble_white') { m.normalMap = cl(set.normal); }
      else {
        m.map = cl(set.albedo); m.normalMap = cl(set.normal);
        if (set.orm && m.roughnessMap) { m.roughnessMap = cl(set.orm); m.aoMap = cl(set.orm); }
        if (n === 'carvedSandstone' || n === 'sandstone_carved') m.color.set(0xffffff);
      }
    };
    apply(M[targets]);
    variantsOf.forEach((m) => { if (m.userData.variantOf === targets) apply(m); });
  }

  /* Clone helper (shares maps, keeps env + atmosphere) with optional UV repeat */
  function variant(name, overrides = {}, repeat = null) {
    const base = M[name];
    if (!base) throw new Error('unknown v80 material ' + name);
    const m = base.clone();
    Object.assign(m, turboClean(overrides));
    m.userData = { ...base.userData, __v80Atmo: false, variantOf: name };
    m.onBeforeCompile = () => {};
    applyAtmosphere(m);
    variantsOf.push(m);
    if (repeat) {
      ['map', 'normalMap', 'roughnessMap', 'aoMap', 'clearcoatNormalMap'].forEach((k) => {
        if (m[k]) { m[k] = m[k].clone(); m[k].repeat.set(repeat[0], repeat[1]); m[k].needsUpdate = true; }
      });
    }
    return m;
  }

  const api = {
    version: V80_PBR_VERSION,
    tier,
    turbo,
    envMap,
    sunDir,
    preset,
    Reflector,
    rectAreaReady,
    materials: M,
    get: (n) => M[n],
    variant,
    applyAtmosphere,
    list: () => Object.keys(M),
    update() {},
    dispose() { Object.values(M).forEach((m) => m.dispose()); Object.values(tex).forEach((t) => t.dispose()); if (envMap) envMap.dispose(); },
    stats() {
      return {
        version: V80_PBR_VERSION,
        tier,
        materialCount: Object.keys(M).length,
        materials: Object.values(M).map((m) => ({
          name: m.name, type: m.type, metalness: m.metalness, roughness: m.roughness,
          transmission: m.transmission, ior: m.ior, thickness: m.thickness, clearcoat: m.clearcoat, anisotropy: m.anisotropy,
          maps: ['map', 'normalMap', 'roughnessMap', 'aoMap', 'clearcoatNormalMap'].filter((k) => m[k]).map((k) => k + ':' + (m[k].isDataTexture ? 'procedural' + m[k].image.width : 'G-A1-03_png'))
        })),
        proceduralMapResolution: S,
        proceduralMapCount: Object.keys(tex).length,
        gA103Requested: GA,
        gA103Policy: 'G-A1-03 Pack01 is first-party (Founder-owned); staged under assets/vault_pbr/g_a1_03 (LICENSE.md not copied); procedural equivalents only if the folder is absent or __v80DisableGA103',
        gA103TextureSetsUsed: gaUsed,
        gA103Preset: preset.id,
        gA103PresetSource: presetSource,
        envSource,
        aerialPerspective: aerialGlsl ? 'G-A1-03 02_atmospheric_perspective_aerial.glsl (v80 materials only)' : 'built-in equivalent',
        aerialInjectedMaterials: aerialInjected,
        sceneBackgroundReplaced: false,
        sceneEnvironmentReplaced: false,
        reflectorAvailable: Boolean(Reflector),
        rectAreaLightReady: rectAreaReady,
        mountMs: Math.round(mountMs),
        timings,
        notes
      };
    }
  };
  const mountMs = performance.now() - t0;
  if (ctx.v80) ctx.v80.pbr = api;
  return api;
}

export default mount;
