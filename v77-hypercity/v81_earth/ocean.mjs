// /v77-hypercity/v81_earth/ocean.mjs
// PROVADIA v81 — living surface ocean + underwater optics for the Earth Dimension.
//  • Surface: camera-following radial grid with G1-02 dispersion-coupled spectral Gerstner waves (ω = √(g k)),
//    SACW-v2 Jacobian crest foam, exact-Schlick Fresnel analytic-sky reflection + sun glint, Beer–Lambert transmitted
//    colour by local depth, shoreline foam from the OSM water mask, Kelvin-wedge ship wakes (19.47°) + prop wash,
//    Earth-curvature drop so the sea meets real coastlines; clipped to OSM/Overture sea polygons (mask) or open ocean.
//  • Underwater: Snell's-window underside, Beer–Lambert absorption + caustics (shared optics uniforms), god-ray shafts,
//    marine snow and bioluminescent sparks, DEM bathymetry seafloor (Terrarium/ETOPO1) with procedural detail.
// Wave math adapted from the first-party G1-02 MANI toolkit (EnvShaders.buildTurquoiseWaterShaders) and the repo's
// SACW-v2 lane (v72_organism/lanes/lane1_evolution/ga1_01_10_pbr_kinematics.mjs). A PROVADIA Production.
import { GLSL_NOISE, patchMaterial } from './shading.mjs';

const WAVES = [ // G1-02 six-wave set: [rotation of wind dir (cos,sin), steepness, wavelength]
  [1, 0, 0.14, 12.5], [0.94, 0.34, 0.11, 7.2], [0.88, -0.47, 0.09, 4.1], [0.76, 0.64, 0.07, 2.5], [0.97, -0.24, 0.05, 1.55], [0.65, 0.75, 0.04, 0.95]
];
const MAX_SHIPS = 8;

const OCEAN_VERT = /* glsl */`
uniform vec2 uCam; uniform float uWaveAmp; uniform float uWaveScale; uniform vec2 uWind; uniform float uV81Time; uniform float uV81Curv;
varying vec3 vW; varying vec3 vN; varying float vCrest; varying float vJac; varying float vFade;
vec3 gw(vec2 p, vec2 d, float st, float wl, float amp, inout vec3 T, inout vec3 B){
  float k = 6.2831853 / wl; float c = sqrt(9.81 / k); float f = k * (dot(d, p) - c * uV81Time); float a = (st / k) * amp; float s = sin(f), co = cos(f);
  T += vec3(-d.x*d.x*(st*amp*s), d.x*(st*amp*co), -d.x*d.y*(st*amp*s)); B += vec3(-d.x*d.y*(st*amp*s), d.y*(st*amp*co), -d.y*d.y*(st*amp*s));
  return vec3(d.x*(a*co), a*s, d.y*(a*co)); }
void main(){
  vec2 wp = position.xz + uCam; float r = length(position.xz);
  float fade = exp(-r / (900.0 * uWaveScale)); vFade = fade; float amp = uWaveAmp * fade;
  vec3 T = vec3(1.0,0.0,0.0), B = vec3(0.0,0.0,1.0); vec3 disp = vec3(0.0);
  vec2 w0 = normalize(uWind + vec2(0.001));
  ${WAVES.map(([c, s, st, wl], i) => `{ vec2 d = vec2(w0.x*${c.toFixed(3)} - w0.y*${s.toFixed(3)}, w0.x*${s.toFixed(3)} + w0.y*${c.toFixed(3)}); disp += gw(wp, d, ${st}, ${wl} * uWaveScale, amp, T, B); }`).join('\n  ')}
  vec3 world = vec3(wp.x + disp.x, disp.y - dot(wp, wp) * uV81Curv, wp.y + disp.z);
  vW = world; vN = normalize(cross(B, T)); vCrest = clamp(disp.y / max(0.05, uWaveAmp * uWaveScale * 0.9), 0.0, 1.0); vJac = T.x * B.z - B.x * T.z;
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
}`;
const OCEAN_FRAG = /* glsl */`
uniform sampler2D uMask; uniform vec4 uMaskRect; uniform float uOutsideWater; uniform vec2 uMaskTexel; uniform float uDepth; uniform vec2 uWind;
uniform vec3 uV81SunDir; uniform float uV81Day; uniform float uV81Time; uniform float uV81Under; uniform vec3 uV81Sigma; uniform vec3 uV81WaterColor; uniform float uV81Haze; uniform vec3 uV81HazeColor;
uniform vec4 uShips[${MAX_SHIPS}]; uniform vec4 uShipDim[${MAX_SHIPS}];
varying vec3 vW; varying vec3 vN; varying float vCrest; varying float vJac; varying float vFade;
${GLSL_NOISE}
float maskAt(vec2 xz){ vec2 uv = (xz - uMaskRect.xy) / uMaskRect.zw; if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) return uOutsideWater; return texture2D(uMask, uv).r; }
vec3 skyCol(vec3 R, vec3 L){ float sunUp = L.y; vec3 zen = mix(vec3(0.01,0.015,0.04), vec3(0.10,0.30,0.62), smoothstep(-0.15,0.35,sunUp)); vec3 hor = mix(vec3(0.05,0.04,0.06), vec3(0.72,0.80,0.88), smoothstep(-0.12,0.3,sunUp));
  float up = clamp(R.y*0.85+0.15,0.0,1.0); vec3 c = mix(hor, zen, pow(up,0.62)); float mu = max(dot(R, L),0.0); c += vec3(1.0,0.93,0.8)*0.22*pow(mu,8.0)*step(-0.1,sunUp); return c; }
void main(){
  float m = maskAt(vW.xz); if (m < 0.5) discard;
  vec3 L = normalize(uV81SunDir); vec3 V = normalize(cameraPosition - vW); float dist = length(cameraPosition - vW);
  vec2 adv = normalize(uWind + vec2(0.001)) * uV81Time * 0.55;
  float df = exp(-dist * 0.012); float e = 0.09; vec2 pc = vW.xz * 0.9 - adv;
  float hC = v81fbm(pc), hX = v81fbm(pc + vec2(e, 0.0)), hZ = v81fbm(pc + vec2(0.0, e));
  vec3 N = normalize(vN + vec3((hC - hX) * 1.8 * df, 0.0, (hC - hZ) * 1.8 * df) * 0.6);
  // foam: Jacobian crests + shoreline + wakes
  float foam = clamp((0.42 - vJac) / 0.42, 0.0, 1.0) * vFade * 0.8;
  float edge = 0.0; for (int i = 0; i < 4; i++) { vec2 o = vec2(i == 0 ? 1.0 : i == 1 ? -1.0 : 0.0, i == 2 ? 1.0 : i == 3 ? -1.0 : 0.0) * uMaskRect.zw * uMaskTexel * 3.0; edge += 1.0 - maskAt(vW.xz + o); }
  foam += clamp(edge * 0.5, 0.0, 1.0) * smoothstep(0.35, 0.75, v81fbm(vW.xz * 0.35 + adv * 0.4)) * 1.3;
  for (int i = 0; i < ${MAX_SHIPS}; i++) {
    vec4 s = uShips[i]; vec4 dm = uShipDim[i]; if (dm.z < 0.5) continue;
    vec2 d = vW.xz - s.xy; vec2 fw = vec2(sin(s.z), cos(s.z)); float along = dot(d, fw); float lat = dot(d, vec2(fw.y, -fw.x)); float behind = -along - dm.x * 0.5;
    float spd = clamp(s.w / 10.0, 0.0, 1.5); float Lw = dm.x * 7.0 * (0.4 + spd);
    if (behind > -dm.x * 0.6 && behind < Lw) {
      float arm = abs(abs(lat) - max(0.0, behind) * 0.354 - dm.y * 0.5);
      float wedge = smoothstep(3.0 + behind * 0.05, 0.0, arm) * (1.0 - behind / Lw);
      float wash = smoothstep(dm.y * 0.7, 0.0, abs(lat)) * (1.0 - behind / Lw) * step(0.0, behind);
      float bow = smoothstep(dm.y * 0.9, dm.y * 0.4, abs(lat)) * smoothstep(dm.x * 0.6, dm.x * 0.45, abs(along)) * step(dm.x * 0.3, along);
      foam += (wedge * 0.9 + wash * 1.2 + bow * 0.8) * spd * (0.55 + 0.45 * v81noise(vW.xz * 0.8 + uV81Time));
    }
  }
  foam = clamp(foam, 0.0, 1.0);
  vec3 col;
  if (uV81Under > 0.5) {
    // looking up through the surface: Snell's window (critical angle 48.6 deg) vs total internal reflection
    vec3 Nd = -N; float cosT = dot(V, Nd); float inside = smoothstep(0.62, 0.70, cosT);
    vec3 sky = skyCol(refract(-V, Nd, 1.333), L) * 1.25;
    col = mix(uV81WaterColor * 0.8, sky, inside);
    col += vec3(1.0, 0.95, 0.85) * pow(max(dot(refract(-V, Nd, 1.333), L), 0.0), 64.0) * inside * uV81Day;
    vec3 Tv = exp(-uV81Sigma * dist * 1.6); col = col * Tv + uV81WaterColor * (1.0 - Tv);
    col = mix(col, vec3(0.9), foam * 0.5 * inside);
  } else {
    float cosI = clamp(dot(N, V), 0.0, 1.0); float F = 0.02 + 0.98 * pow(1.0 - cosI, 5.0);
    vec3 R = reflect(-V, N); R.y = abs(R.y); vec3 refl = skyCol(R, L);
    refl += vec3(0.83, 0.69, 0.22) * 0.18 * (1.0 - uV81Day) * pow(1.0 - max(R.y, 0.0), 4.0); // gold city-glow at night
    float path = uDepth / max(0.18, cosI); vec3 T = exp(-uV81Sigma * path * 0.35);
    vec3 scatter = vec3(0.02, 0.36, 0.42) * (0.35 + 0.65 * max(L.y, 0.06)); vec3 deep = vec3(0.004, 0.03, 0.08);
    vec3 below = mix(deep, scatter, 0.35) * (1.0 - T) + vec3(0.12, 0.55, 0.52) * T * (0.3 + 0.7 * max(L.y, 0.05));
    below += vec3(0.08, 0.6, 0.55) * pow(clamp(dot(V, -normalize(L + N * 0.55)), 0.0, 1.0), 3.0) * vCrest * 0.4 * uV81Day;
    col = mix(below, refl, clamp(F, 0.02, 0.92));
    float NdH = max(dot(N, normalize(L + V)), 0.0); col += vec3(1.0, 0.92, 0.75) * pow(NdH, 320.0) * 3.0 * uV81Day;
    col = mix(col, vec3(0.92, 0.95, 0.96) * (0.45 + 0.55 * max(L.y, 0.1)), foam * 0.85);
    float f = 1.0 - exp(-uV81Haze * dist); col = mix(col, uV81HazeColor, clamp(f, 0.0, 0.92));
  }
  gl_FragColor = vec4(col, 1.0);
}`;

export class Ocean {
  constructor({ THREE, U, tier }) {
    this.THREE = THREE; this.U = U; this.tier = tier;
    this.group = new THREE.Group(); this.group.name = 'V81_OCEAN';
    const segs = tier === 'cheap' ? 72 : 128, rings = tier === 'cheap' ? 56 : 90; const pos = []; const idx = [];
    pos.push(0, 0, 0);
    for (let r = 1; r <= rings; r++) { const rad = 0.8 * Math.pow(1.115, r) - 0.6; for (let s = 0; s < segs; s++) { const a = s / segs * Math.PI * 2; pos.push(Math.cos(a) * rad, 0, Math.sin(a) * rad); } }
    for (let s = 0; s < segs; s++) idx.push(0, 1 + ((s + 1) % segs), 1 + s);
    for (let r = 1; r < rings; r++) for (let s = 0; s < segs; s++) { const a = 1 + (r - 1) * segs + s, b = 1 + (r - 1) * segs + ((s + 1) % segs), c = a + segs, d = b + segs; idx.push(a, b, c, b, d, c); }
    this.maxRadius = 0.8 * Math.pow(1.115, rings) - 0.6;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e7);
    this.uniforms = {
      uCam: { value: new THREE.Vector2() }, uWaveAmp: { value: 0.6 }, uWaveScale: { value: 4.0 }, uWind: { value: new THREE.Vector2(0.8, 0.6) },
      uMask: { value: null }, uMaskRect: { value: new THREE.Vector4(0, 0, 1, 1) }, uOutsideWater: { value: 1 }, uMaskTexel: { value: new THREE.Vector2(1 / 256, 1 / 256) }, uDepth: { value: 40 },
      uShips: { value: Array.from({ length: MAX_SHIPS }, () => new THREE.Vector4()) }, uShipDim: { value: Array.from({ length: MAX_SHIPS }, () => new THREE.Vector4()) }
    };
    this.material = new THREE.ShaderMaterial({ uniforms: { ...U, ...this.uniforms }, vertexShader: OCEAN_VERT, fragmentShader: OCEAN_FRAG, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(g, this.material); this.mesh.frustumCulled = false; this.mesh.name = 'V81_GERSTNER_OCEAN'; this.mesh.renderOrder = 2; this.group.add(this.mesh);
    this.godRays = this.buildGodRays(); this.snow = this.buildSnow(); this.seafloor = null; this.fineFloor = null;
    this.waveCount = WAVES.length;
  }
  setMask(tex, rect, texW) { this.uniforms.uMask.value = tex; this.uniforms.uMaskRect.value.copy(rect); this.uniforms.uMaskTexel.value.set(1 / Math.max(1, texW), 1 / Math.max(1, texW)); }
  setSea({ amp, scale, outsideWater, depth }) { if (amp !== undefined) this.uniforms.uWaveAmp.value = amp; if (scale !== undefined) this.uniforms.uWaveScale.value = scale; if (outsideWater !== undefined) this.uniforms.uOutsideWater.value = outsideWater ? 1 : 0; if (depth !== undefined) this.uniforms.uDepth.value = depth; }
  /** CPU Gerstner height (same spectrum as the shader) for buoyancy and the dive transition. */
  heightAt(x, z, t) {
    const amp = this.uniforms.uWaveAmp.value, sc = this.uniforms.uWaveScale.value, w = this.uniforms.uWind.value; const wl0 = Math.hypot(w.x, w.y) || 1; const w0x = w.x / wl0, w0y = w.y / wl0;
    let y = 0;
    for (const [c, s, st, wl] of WAVES) { const dx = w0x * c - w0y * s, dz = w0x * s + w0y * c; const L = wl * sc; const k = 2 * Math.PI / L; const cc = Math.sqrt(9.81 / k); const f = k * (dx * x + dz * z - cc * t); y += (st / k) * amp * Math.sin(f); }
    return y - (x * x + z * z) * this.U.uV81Curv.value;
  }
  setShips(list) { const S = this.uniforms.uShips.value, D = this.uniforms.uShipDim.value; for (let i = 0; i < MAX_SHIPS; i++) { const v = list[i]; if (v) { S[i].set(v.x, v.z, v.yaw, v.speed); D[i].set(v.length, v.beam, 1, 0); } else D[i].set(0, 0, 0, 0); } }
  buildGodRays() {
    const THREE = this.THREE; const grp = new THREE.Group(); grp.name = 'V81_GOD_RAYS';
    const mat = new THREE.ShaderMaterial({ uniforms: { uV81Time: this.U.uV81Time, uI: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: `varying float vY; varying vec2 vUv; void main(){ vY = position.y; vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `uniform float uI; uniform float uV81Time; varying float vY; varying vec2 vUv; void main(){ float a = smoothstep(-90.0, 0.0, vY) * (0.5 + 0.5*sin(vUv.x*40.0 + uV81Time*0.6)) * uI; gl_FragColor = vec4(vec3(0.75,0.92,1.0)*a*0.16, a*0.16); }` });
    for (let i = 0; i < 14; i++) { const g = new THREE.CylinderGeometry(3 + (i % 3) * 2, 0.6, 90, 10, 1, true); g.translate(0, -45, 0); const m = new THREE.Mesh(g, mat); m.userData.ang = i / 14 * Math.PI * 2; m.userData.r = 12 + (i * 7) % 40; m.rotation.z = 0.12; grp.add(m); }
    grp.visible = false; this.group.add(grp); this.godMat = mat; return grp;
  }
  buildSnow() {
    const THREE = this.THREE; const n = this.tier === 'cheap' ? 900 : 2200; const pos = new Float32Array(n * 3); const ph = new Float32Array(n); let s = 99;
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < n; i++) { pos[i * 3] = (rnd() - 0.5) * 80; pos[i * 3 + 1] = (rnd() - 0.5) * 50; pos[i * 3 + 2] = (rnd() - 0.5) * 80; ph[i] = rnd(); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aPh', new THREE.BufferAttribute(ph, 1));
    const mat = new THREE.ShaderMaterial({ uniforms: { uV81Time: this.U.uV81Time, uCamP: { value: new THREE.Vector3() }, uBio: { value: 0 }, uI: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute float aPh; uniform float uV81Time; uniform vec3 uCamP; uniform float uBio; varying float vA; varying float vB;
        void main(){ vec3 p = position; p.y -= mod(uV81Time*0.25 + aPh*50.0, 50.0); p = mod(p - uCamP + vec3(40.0,25.0,40.0), vec3(80.0,50.0,80.0)) - vec3(40.0,25.0,40.0) + uCamP;
          vB = uBio * step(0.82, aPh) * (0.5 + 0.5*sin(uV81Time*(2.0+aPh*5.0) + aPh*40.0)); vA = 1.0;
          vec4 mv = modelViewMatrix*vec4(p,1.0); gl_Position = projectionMatrix*mv; gl_PointSize = (vB > 0.05 ? 5.0 : 2.0) * (40.0 / max(4.0, -mv.z)); }`,
      fragmentShader: `uniform float uI; varying float vA; varying float vB; void main(){ vec2 c = gl_PointCoord-0.5; float a = smoothstep(0.5,0.0,length(c)); vec3 col = mix(vec3(0.75,0.8,0.75)*0.5, vec3(0.2,0.9,1.0)*2.0, step(0.05, vB)); gl_FragColor = vec4(col*a*uI*(0.35+vB), a*uI); }` });
    const p = new THREE.Points(g, mat); p.frustumCulled = false; p.visible = false; p.name = 'V81_MARINE_SNOW_BIOLUMINESCENCE'; this.group.add(p); this.snowMat = mat; return p;
  }
  /** Build the dive seafloor from a worker bathymetry patch (+ high-res procedural detail near the centre). */
  buildSeafloor(patch) {
    const THREE = this.THREE; if (this.seafloor) { this.group.remove(this.seafloor); this.seafloor.geometry.dispose(); }
    const n = patch.n; const g = new THREE.BufferGeometry(); const pos = patch.pos; const col = new Float32Array(pos.length); const idx = [];
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    for (let k = 0; k < pos.length / 3; k++) { const d = -pos[k * 3 + 1]; const sand = d < 200 ? [0.62, 0.56, 0.42] : d < 3000 ? [0.30, 0.30, 0.30] : [0.18, 0.17, 0.2]; col.set(sand, k * 3); }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
    const mat = patchMaterial(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0.0 }), this.U, { key: 'seafloor' });
    this.seafloor = new THREE.Mesh(g, mat); this.seafloor.name = 'V81_BATHYMETRY_SEAFLOOR'; this.group.add(this.seafloor); this.patch = patch;
    this.buildFineFloor();
    return this.seafloor;
  }
  /** Bilinear bathymetry height (local y) from the coarse patch. */
  floorAt(x, z) {
    const p = this.patch; if (!p) return null; const n = p.n, H = p.halfSize; const u = (x + H) / (2 * H) * n, v = (z + H) / (2 * H) * n; if (u < 0 || v < 0 || u >= n || v >= n) return null;
    const i = u | 0, j = v | 0, ax = u - i, ay = v - j; const P = p.pos; const at = (ii, jj) => P[(jj * (n + 1) + ii) * 3 + 1];
    let h = (at(i, j) * (1 - ax) + at(i + 1, j) * ax) * (1 - ay) + (at(i, j + 1) * (1 - ax) + at(i + 1, j + 1) * ax) * ay;
    return h + this.detail(x, z);
  }
  detail(x, z) { return (Math.sin(x * 0.045) * Math.cos(z * 0.038) * 1.6 + Math.sin(x * 0.13 + z * 0.09) * 0.6 + Math.sin(z * 0.21 - x * 0.05) * 0.35); }
  buildFineFloor() {
    const THREE = this.THREE; if (this.fineFloor) { this.group.remove(this.fineFloor); this.fineFloor.geometry.dispose(); }
    const N = this.tier === 'cheap' ? 96 : 160, half = 700; const pos = new Float32Array((N + 1) * (N + 1) * 3); const col = new Float32Array(pos.length); const idx = [];
    const savedPatchDetail = this.detail; 
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
      const x = -half + 2 * half * i / N, z = -half + 2 * half * j / N; const y = this.floorAt(x, z) ?? -50; const k = j * (N + 1) + i; pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z;
      const d = -y; const n = Math.sin(x * 0.3) * Math.sin(z * 0.27) * 0.5 + 0.5; const base = d < 200 ? [0.70, 0.62, 0.45] : d < 3000 ? [0.34, 0.33, 0.32] : [0.2, 0.19, 0.22]; col.set([base[0] * (0.85 + 0.3 * n), base[1] * (0.85 + 0.3 * n), base[2] * (0.85 + 0.3 * n)], k * 3);
    }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
    // lift slightly above the coarse mesh so the fine detail wins the depth test
    g.translate(0, 0.4, 0);
    const mat = patchMaterial(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), this.U, { key: 'finefloor' });
    this.fineFloor = new THREE.Mesh(g, mat); this.fineFloor.name = 'V81_SEAFLOOR_DETAIL'; this.group.add(this.fineFloor); this.detail = savedPatchDetail;
  }
  update(dt, cam, { underwater, depth, day }) {
    this.uniforms.uCam.value.set(cam.x, cam.z);
    this.godRays.visible = underwater && depth < 160; this.snow.visible = underwater;
    if (this.godRays.visible) { this.godMat.uniforms.uI.value = Math.max(0, 1 - depth / 160) * Math.max(0.15, day); this.godRays.children.forEach((m, i) => { const a = m.userData.ang + this.U.uV81Time.value * 0.02; m.position.set(cam.x + Math.cos(a) * m.userData.r, -0.5 - (cam.x * cam.x + cam.z * cam.z) * this.U.uV81Curv.value, cam.z + Math.sin(a) * m.userData.r); m.rotation.z = 0.1 + Math.sin(this.U.uV81Time.value * 0.3 + i) * 0.05; }); }
    if (this.snow.visible) { this.snowMat.uniforms.uCamP.value.set(cam.x, cam.y, cam.z); this.snowMat.uniforms.uI.value = 1; this.snowMat.uniforms.uBio.value = Math.min(1, Math.max(0, (depth - 400) / 800)); }
  }
  snapshot() { return { waves: this.waveCount, maxRadiusM: Math.round(this.maxRadius), amp: this.uniforms.uWaveAmp.value, wavelengthScale: this.uniforms.uWaveScale.value, outsideWater: this.uniforms.uOutsideWater.value, seafloor: !!this.seafloor, seafloorMin: this.patch ? Math.round(this.patch.min) : null, seafloorMax: this.patch ? Math.round(this.patch.max) : null }; }
}
export default Ocean;
