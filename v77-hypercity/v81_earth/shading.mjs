// /v77-hypercity/v81_earth/shading.mjs
// PROVADIA v81 — shared shading for the Earth Dimension: one uniform block drives every material
// (sun, time, above-water aerial haze, underwater Beer–Lambert absorption + caustics), the sky dome,
// the star field and the night-light / gold-accent palette. Built-in THREE materials are patched through
// onBeforeCompile (fog_fragment replacement) so GLTF assets and procedural meshes share the same optics.
// Caustic pattern and analytic sky are adapted from the first-party G1-02 MANI Environment Rendering Toolkit
// (Drive: MANI_Environment_Rendering_Toolkit_G1_02.zip, src/shaders/EnvShaders.js). A PROVADIA Production.

export const GLSL_NOISE = /* glsl */`
float v81hash(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float v81noise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.0-2.0*f);
  return mix(mix(v81hash(i),v81hash(i+vec2(1,0)),u.x), mix(v81hash(i+vec2(0,1)),v81hash(i+vec2(1,1)),u.x), u.y); }
float v81fbm(vec2 p){ float v=0.0,a=0.5; mat2 r=mat2(0.8,-0.6,0.6,0.8); for(int i=0;i<4;i++){ v+=a*v81noise(p); p=r*p*2.02; a*=0.5; } return v; }
float v81caustic(vec2 p, float t){ // G1-02 dual-cascade refracted caustics
  vec2 a = p*0.85 + vec2(t*0.22,-t*0.17); vec2 b = p*1.15 - vec2(t*0.19,t*0.24);
  float n1 = abs(v81noise(a*3.4)-0.5); float n2 = abs(v81noise(b*3.8+2.3)-0.5);
  return pow(clamp(1.0-(n1+n2)*2.4,0.0,1.0),3.0); }
`;

export function createSharedUniforms(THREE) {
  return {
    uV81Time: { value: 0 },
    uV81SunDir: { value: new THREE.Vector3(0.3, 0.8, 0.2).normalize() },
    uV81SunColor: { value: new THREE.Color(1.0, 0.95, 0.86) },
    uV81Day: { value: 1 },
    uV81Under: { value: 0 },
    uV81CamDepth: { value: 0 },
    uV81Sigma: { value: new THREE.Vector3(0.45, 0.065, 0.028) },
    uV81WaterColor: { value: new THREE.Color(0.02, 0.32, 0.38) },
    uV81Haze: { value: 0.00006 },
    uV81HazeColor: { value: new THREE.Color(0.62, 0.70, 0.78) },
    uV81Caustics: { value: 1 },
    uV81Curv: { value: 1 / (2 * 6371000) }
  };
}

/** Patch a built-in THREE material in place so it uses the Earth-Dimension optics. Idempotent. */
export function patchMaterial(mat, U, opts = {}) {
  if (!mat || mat.userData.v81Patched) return mat;
  mat.userData.v81Patched = true;
  if (mat.transmission > 0) { mat.transmission = 0; mat.transparent = true; mat.opacity = Math.min(mat.opacity ?? 1, 0.32); mat.depthWrite = false; }
  const selfLit = opts.selfLit ? 1 : 0;
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    if (prev) prev(sh, r);
    Object.assign(sh.uniforms, U, { uV81SelfLit: { value: selfLit } });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vV81World;')
      .replace('#include <project_vertex>', '#include <project_vertex>\n vV81World = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vV81World;\nuniform float uV81Time; uniform float uV81Under; uniform vec3 uV81Sigma; uniform vec3 uV81WaterColor; uniform float uV81Haze; uniform vec3 uV81HazeColor; uniform float uV81Caustics; uniform vec3 uV81SunDir; uniform float uV81SelfLit; uniform float uV81CamDepth;\n' + GLSL_NOISE)
      .replace('#include <fog_fragment>', FOG_REPLACEMENT);
  };
  mat.customProgramCacheKey = () => 'v81optics' + selfLit + (opts.key || '');
  mat.needsUpdate = true;
  return mat;
}

export const FOG_REPLACEMENT = /* glsl */`
{
  float v81dist = length(vV81World - cameraPosition);
  if (uV81Under > 0.5) {
    float depthW = max(0.0, -vV81World.y);
    vec3 Tsun = mix(exp(-uV81Sigma * depthW), vec3(1.0), uV81SelfLit);
    vec3 v81fn = normalize(cross(dFdx(vV81World), dFdy(vV81World)));
    float up = abs(v81fn.y);
    float caus = v81caustic(vV81World.xz * 0.18, uV81Time) * uV81Caustics * smoothstep(90.0, 2.0, depthW) * (0.35 + 0.65 * up);
    vec3 lit = gl_FragColor.rgb * Tsun + vec3(0.9, 0.97, 1.0) * caus * Tsun * 0.55;
    vec3 Tview = exp(-uV81Sigma * v81dist * 1.6);
    gl_FragColor.rgb = lit * Tview + uV81WaterColor * (1.0 - Tview);
  } else {
    float f = 1.0 - exp(-uV81Haze * v81dist);
    gl_FragColor.rgb = mix(gl_FragColor.rgb, uV81HazeColor, clamp(f, 0.0, 0.92));
  }
}
`;

/** Sky dome (camera-centred) with analytic sky + sun disc, fading to space with altitude. */
export function createSky(THREE, U) {
  const geo = new THREE.SphereGeometry(1, 48, 24);
  const mat = new THREE.ShaderMaterial({
    uniforms: { ...U, uAlt: { value: 0 } }, side: THREE.BackSide, depthWrite: false, depthTest: false, transparent: true,
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = p.xyww; }`,
    fragmentShader: `varying vec3 vDir; uniform vec3 uV81SunDir; uniform float uV81Day; uniform float uAlt; uniform float uV81Under; uniform vec3 uV81WaterColor;
      void main(){ vec3 d = normalize(vDir); float sunUp = uV81SunDir.y;
        vec3 zen = mix(vec3(0.01,0.015,0.04), vec3(0.10,0.30,0.62), smoothstep(-0.15,0.35,sunUp));
        vec3 hor = mix(vec3(0.05,0.04,0.06), vec3(0.72,0.80,0.88), smoothstep(-0.12,0.3,sunUp));
        hor = mix(hor, vec3(0.95,0.55,0.25), (1.0-abs(sunUp*3.0-0.15))*0.35*step(-0.2,sunUp)*step(sunUp,0.35));
        float up = clamp(d.y*0.85+0.15,0.0,1.0); vec3 col = mix(hor, zen, pow(up,0.62));
        float mu = max(dot(d, normalize(uV81SunDir)),0.0); col += vec3(1.0,0.93,0.8)*(0.22*pow(mu,8.0)+3.0*pow(mu,900.0))*smoothstep(-0.1,0.05,sunUp);
        float space = smoothstep(20000.0, 90000.0, uAlt);
        float a = (1.0 - space) * (d.y > -0.25 ? 1.0 : smoothstep(-0.6,-0.25,d.y));
        if (uV81Under > 0.5) { col = uV81WaterColor * (0.6 + 0.6*clamp(d.y,0.0,1.0)); a = 1.0; }
        gl_FragColor = vec4(col, a); }`
  });
  const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = -100; m.name = 'V81_SKY_DOME'; m.scale.setScalar(1000);
  return m;
}

/** Star field on a camera-centred sphere (deterministic, seeded). */
export function createStars(THREE, n = 2400) {
  const pos = new Float32Array(n * 3); const sz = new Float32Array(n); let s = 1234567;
  const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
  for (let i = 0; i < n; i++) { const u = rnd() * 2 - 1, t = rnd() * Math.PI * 2; const r = Math.sqrt(1 - u * u); pos[i * 3] = r * Math.cos(t); pos[i * 3 + 1] = u; pos[i * 3 + 2] = r * Math.sin(t); sz[i] = 0.6 + Math.pow(rnd(), 6) * 3.2; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aSize', new THREE.BufferAttribute(sz, 1));
  const m = new THREE.ShaderMaterial({ uniforms: { uOpacity: { value: 1 } }, depthWrite: false, depthTest: false, transparent: true,
    vertexShader: `attribute float aSize; void main(){ vec4 p = projectionMatrix * modelViewMatrix * vec4(position*900.0,1.0); gl_Position = p.xyww; gl_PointSize = aSize; }`,
    fragmentShader: `uniform float uOpacity; void main(){ vec2 c = gl_PointCoord-0.5; float a = smoothstep(0.5,0.0,length(c)); gl_FragColor = vec4(vec3(1.0,0.95,0.85), a*uOpacity); }` });
  const p = new THREE.Points(g, m); p.frustumCulled = false; p.renderOrder = -99; p.name = 'V81_STARS'; return p;
}

export const PALETTE = Object.freeze({ obsidian: 0x050505, gold: 0xd4af37, goldBright: 0xf7dc79, ivory: 0xf6f1e7, sapphire: 0x1d4ed8 });
export default { createSharedUniforms, patchMaterial, createSky, createStars, GLSL_NOISE, PALETTE };
