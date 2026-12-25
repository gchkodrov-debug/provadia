// /v77-hypercity/v81_earth/globe.mjs
// PROVADIA v81 — quadtree WGS84 globe: Web-Mercator z/x/y tiles mapped onto the ellipsoid as relative-to-centre (RTC)
// sphere patches, screen-space-error LOD, frustum + horizon culling, LRU GPU cache, crack-hiding skirts, worker-painted
// stylized PROVADIA textures (land/water/landcover/roads/borders/177-nation labels), animated ocean glints, day/night
// terminator with gold city lights, atmosphere rim and polar ice caps. A PROVADIA Production.
import { geodeticToEcef, surfaceNormal, tileXToLon, tileYToLat, tileSizeMeters, lonLatToTileF, WGS84_A, MERC_MAX_LAT } from './geo.mjs';
import { GLSL_NOISE } from './shading.mjs';

const GRID = 33;

const VERT = /* glsl */`
attribute float aHeight; attribute float aSkirt;
uniform float uExag; uniform float uSkirt; uniform float uStreetBias;
varying vec2 vUv; varying vec3 vN; varying vec3 vW;
void main(){
  float h = max(aHeight, 0.0) * uExag;
  vec3 p = position + normal * (h - aSkirt * uSkirt - uStreetBias);
  vW = (modelMatrix * vec4(p, 1.0)).xyz; vN = normalize(mat3(modelMatrix) * normal); vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;
const FRAG = /* glsl */`
uniform sampler2D uColor; uniform sampler2D uAux; uniform vec3 uV81SunDir; uniform float uV81Time; uniform float uV81Haze; uniform vec3 uV81HazeColor; uniform float uAltitude; uniform float uFade;
varying vec2 vUv; varying vec3 vN; varying vec3 vW;
${GLSL_NOISE}
void main(){
  vec3 base = texture2D(uColor, vUv).rgb; vec4 aux = texture2D(uAux, vUv);
  vec3 N = normalize(vN); vec3 V = normalize(cameraPosition - vW); vec3 L = normalize(uV81SunDir);
  float NdL = dot(N, L); float day = smoothstep(-0.10, 0.20, NdL);
  vec3 col;
  if (aux.r > 0.5) {
    vec2 q = vUv * 220.0; float t = uV81Time;
    float n1 = v81noise(q + vec2(t*0.35, t*0.21)); float n2 = v81noise(q*1.7 - vec2(t*0.27, -t*0.31));
    vec3 tng = normalize(cross(N, vec3(0.0, 1.0, 0.0001))); vec3 btg = cross(N, tng);
    vec3 Nw = normalize(N + (tng * (n1 - 0.5) + btg * (n2 - 0.5)) * 0.22);
    float spec = pow(max(dot(reflect(-L, Nw), V), 0.0), 90.0) * 2.2;
    float fres = pow(clamp(1.0 - max(dot(Nw, V), 0.0), 0.0, 1.0), 4.0);
    col = base * (0.16 + 0.95 * max(NdL, 0.0));
    col = mix(col, vec3(0.55, 0.68, 0.82) * day, fres * 0.45);
    col += vec3(1.0, 0.86, 0.55) * spec * day;
    col += vec3(0.83, 0.69, 0.22) * pow(max(n1 * n2 - 0.42, 0.0), 2.0) * 0.6 * day; // animated gold glints
  } else {
    col = base * (0.10 + 1.0 * max(NdL, 0.0));
    col += vec3(1.0, 0.70, 0.30) * aux.b * (1.0 - day) * 1.25; // gold night lights
  }
  float rim = pow(clamp(1.0 - max(dot(N, V), 0.0), 0.0, 1.0), 3.0) * smoothstep(30000.0, 400000.0, uAltitude);
  col = mix(col, vec3(0.35, 0.60, 1.0) * (0.25 + 0.9 * day), rim * 0.65);
  float dist = length(cameraPosition - vW);
  float f = (1.0 - exp(-uV81Haze * dist)) * (1.0 - smoothstep(60000.0, 200000.0, uAltitude));
  col = mix(col, uV81HazeColor, clamp(f, 0.0, 0.92));
  gl_FragColor = vec4(col, uFade);
}`;

class Node {
  constructor(z, x, y, parent) {
    this.z = z; this.x = x; this.y = y; this.key = z + '/' + x + '/' + y; this.parent = parent; this.children = null;
    this.state = 'empty'; this.mesh = null; this.heights = null; this.lastUsed = 0; this.requestedAt = 0; this.err = 0;
    const lat = tileYToLat(y + 0.5, z), lon = tileXToLon(x + 0.5, z);
    this.center = geodeticToEcef(lat, lon, 0); this.sizeM = tileSizeMeters(z, y);
    let r = 0; for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1], [0.5, 0], [0.5, 1]]) { const p = geodeticToEcef(tileYToLat(y + v, z), tileXToLon(x + u, z), 0); r = Math.max(r, Math.hypot(p[0] - this.center[0], p[1] - this.center[1], p[2] - this.center[2])); }
    this.radius = r + (z < 6 ? 9000 : 3000); this.normal = surfaceNormal(lat, lon);
  }
}

export class Globe {
  constructor({ THREE, U, pool, tier = 'high', onTile = null }) {
    this.THREE = THREE; this.U = U; this.pool = pool; this.tier = tier; this.onTile = onTile;
    this.group = new THREE.Group(); this.group.name = 'V81_GLOBE';
    this.maxZ = 14; this.texSize = tier === 'cheap' ? 256 : 512;
    this.sseThreshold = tier === 'cheap' ? 2.2 : 1.35; this.maxConcurrent = tier === 'cheap' ? 4 : 6; this.maxTiles = tier === 'cheap' ? 170 : 300;
    this.nodes = new Map(); this.roots = []; this.frame = 0; this.inflight = 0; this.queue = [];
    this.uniforms = { uExag: { value: 1 }, uSkirt: { value: 100 }, uStreetBias: { value: 0 }, uAltitude: { value: 1e7 } };
    this.stats = { requested: 0, loaded: 0, failed: 0, evicted: 0, latencySum: 0, latencyMax: 0, visible: 0, live: 0, maxVisibleZ: 0, culledFrustum: 0, culledHorizon: 0, firstReadyMs: null };
    this.t0 = performance.now();
    for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) { const n = this.getNode(2, x, y, null); this.roots.push(n); }
    this.whiteTex = new THREE.DataTexture(new Uint8Array([232, 240, 246, 255]), 1, 1); this.whiteTex.needsUpdate = true;
    this.zeroTex = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); this.zeroTex.needsUpdate = true;
    this.caps = [this.buildCap(1), this.buildCap(-1)];
    this.atmosphere = this.buildAtmosphere();
    this._m = new Array(16); this._v = new THREE.Vector3(); this._sph = new THREE.Sphere(); this._frustum = new THREE.Frustum(); this._pm = new THREE.Matrix4();
  }
  getNode(z, x, y, parent) { const k = z + '/' + x + '/' + y; let n = this.nodes.get(k); if (!n) { n = new Node(z, x, y, parent); this.nodes.set(k, n); } return n; }
  material(color, aux) {
    const THREE = this.THREE;
    return new THREE.ShaderMaterial({ uniforms: { ...this.U, ...this.uniforms, uColor: { value: color }, uAux: { value: aux }, uFade: { value: 1 } }, vertexShader: VERT, fragmentShader: FRAG });
  }
  buildGeometry(node, heights, grid) {
    const THREE = this.THREE; const N = grid; const nV = N * N + 4 * N; const pos = new Float32Array(nV * 3), nrm = new Float32Array(nV * 3), uv = new Float32Array(nV * 2), hh = new Float32Array(nV), sk = new Float32Array(nV);
    const c = node.center; const tmp = [0, 0, 0], nn = [0, 0, 0]; let k = 0;
    const put = (i, j, skirt) => {
      const lat = tileYToLat(node.y + j / (N - 1), node.z), lon = tileXToLon(node.x + i / (N - 1), node.z);
      geodeticToEcef(lat, lon, 0, tmp); surfaceNormal(lat, lon, nn);
      pos[k * 3] = tmp[0] - c[0]; pos[k * 3 + 1] = tmp[1] - c[1]; pos[k * 3 + 2] = tmp[2] - c[2];
      nrm[k * 3] = nn[0]; nrm[k * 3 + 1] = nn[1]; nrm[k * 3 + 2] = nn[2]; uv[k * 2] = i / (N - 1); uv[k * 2 + 1] = j / (N - 1);
      hh[k] = heights ? heights[j * N + i] : 0; sk[k] = skirt; return k++;
    };
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) put(i, j, 0);
    const idx = [];
    for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) { const a = j * N + i, b = a + 1, d = a + N, e = d + 1; idx.push(a, d, b, b, d, e); }
    // skirts along the 4 edges
    const edges = [[(t) => [t, 0]], [(t) => [N - 1, t]], [(t) => [N - 1 - t, N - 1]], [(t) => [0, N - 1 - t]]];
    for (const [fn] of edges) {
      const top = [], bot = [];
      for (let t = 0; t < N; t++) { const [i, j] = fn(t); top.push(j * N + i); bot.push(put(i, j, 1)); }
      for (let t = 0; t < N - 1; t++) idx.push(top[t], bot[t], top[t + 1], top[t + 1], bot[t], bot[t + 1]);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setAttribute('aHeight', new THREE.BufferAttribute(hh, 1)); g.setAttribute('aSkirt', new THREE.BufferAttribute(sk, 1)); g.setIndex(idx);
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), node.radius);
    return g;
  }
  buildCap(sign) {
    const THREE = this.THREE; const lat0 = sign * MERC_MAX_LAT; const center = geodeticToEcef(sign * 90, 0, 0); const segs = 64, rings = 4;
    const pos = [], nrm = [], uv = [], hh = [], sk = [], idx = [];
    const tmp = [0, 0, 0], nn = [0, 0, 0];
    for (let r = 0; r <= rings; r++) for (let s = 0; s <= segs; s++) { const lat = sign * 90 + (lat0 - sign * 90) * r / rings, lon = -180 + 360 * s / segs; geodeticToEcef(lat, lon, 0, tmp); surfaceNormal(lat, lon, nn); pos.push(tmp[0] - center[0], tmp[1] - center[1], tmp[2] - center[2]); nrm.push(...nn); uv.push(0.5, 0.5); hh.push(sign > 0 ? 0 : 2200); sk.push(0); }
    for (let r = 0; r < rings; r++) for (let s = 0; s < segs; s++) { const a = r * (segs + 1) + s, b = a + 1, c = a + segs + 1, d = c + 1; if (sign > 0) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aHeight', new THREE.Float32BufferAttribute(hh, 1)); g.setAttribute('aSkirt', new THREE.Float32BufferAttribute(sk, 1)); g.setIndex(idx);
    const m = new THREE.Mesh(g, this.material(this.whiteTex, this.zeroTex)); m.matrixAutoUpdate = false; m.frustumCulled = false; m.userData.center = center; m.name = sign > 0 ? 'V81_ARCTIC_CAP' : 'V81_ANTARCTIC_CAP';
    this.group.add(m); return m;
  }
  buildAtmosphere() {
    const THREE = this.THREE; const g = new THREE.SphereGeometry(WGS84_A + 70000, 96, 48);
    const m = new THREE.ShaderMaterial({ uniforms: { ...this.U, ...this.uniforms }, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `varying vec3 vN; varying vec3 vW; void main(){ vW = (modelMatrix*vec4(position,1.0)).xyz; vN = normalize(mat3(modelMatrix)*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `uniform vec3 uV81SunDir; uniform float uAltitude; varying vec3 vN; varying vec3 vW; void main(){ vec3 V = normalize(cameraPosition - vW); float rim = pow(clamp(1.0 - abs(dot(normalize(vN), V)), 0.0, 1.0), 2.2); float day = smoothstep(-0.3, 0.4, dot(normalize(vN), normalize(uV81SunDir))); float a = rim * (0.25 + 0.95*day) * smoothstep(50000.0, 600000.0, uAltitude); gl_FragColor = vec4(vec3(0.30, 0.58, 1.0) * a, a); }` });
    const mesh = new THREE.Mesh(g, m); mesh.matrixAutoUpdate = false; mesh.frustumCulled = false; mesh.name = 'V81_ATMOSPHERE'; mesh.userData.center = [0, 0, 0]; this.group.add(mesh); return mesh;
  }
  async load(node) {
    node.state = 'loading'; this.inflight++; this.stats.requested++; node.requestedAt = performance.now();
    try {
      const r = await this.pool.job('globeTile', { z: node.z, x: node.x, y: node.y, texSize: node.z >= 12 ? this.texSize : (this.tier === 'cheap' ? 256 : 384), grid: GRID });
      if (node.state === 'disposed') { r.color.close?.(); r.aux.close?.(); return; }
      const THREE = this.THREE;
      const color = new THREE.Texture(r.color); color.flipY = false; color.generateMipmaps = true; color.minFilter = THREE.LinearMipmapLinearFilter; color.anisotropy = this.tier === 'cheap' ? 1 : 4; color.needsUpdate = true;
      const aux = new THREE.Texture(r.aux); aux.flipY = false; aux.generateMipmaps = false; aux.minFilter = THREE.LinearFilter; aux.needsUpdate = true;
      const mesh = new THREE.Mesh(this.buildGeometry(node, r.heights, r.grid), this.material(color, aux));
      mesh.matrixAutoUpdate = false; mesh.name = 'V81_GLOBE_TILE_' + node.key; mesh.visible = false; mesh.frustumCulled = false;
      node.mesh = mesh; node.heights = r.heights; node.grid = r.grid; node.state = 'ready'; this.group.add(mesh);
      const lat = performance.now() - node.requestedAt; this.stats.loaded++; this.stats.latencySum += lat; this.stats.latencyMax = Math.max(this.stats.latencyMax, lat);
      if (this.stats.firstReadyMs === null) this.stats.firstReadyMs = Math.round(performance.now() - this.t0);
      if (this.onTile) this.onTile(node, r);
    } catch (e) { node.state = 'error'; node.err++; this.stats.failed++; this.lastError = String(e && e.message || e); setTimeout(() => { if (node.state === 'error' && node.err < 3) node.state = 'empty'; }, 4000); }
    finally { this.inflight--; }
  }
  /** Per-frame LOD selection. frame: LocalFrame (render origin); camEcef: [x,y,z]; camera: THREE camera; vpH: viewport height px. */
  update(frame, camEcef, camera, vpH) {
    this.frame++; const THREE = this.THREE; const st = this.stats; st.visible = 0; st.maxVisibleZ = 0; st.culledFrustum = 0; st.culledHorizon = 0;
    this._pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); this._frustum.setFromProjectionMatrix(this._pm);
    const K = vpH / (2 * Math.tan(camera.fov * Math.PI / 360));
    const C = camEcef; const dc2 = C[0] * C[0] + C[1] * C[1] + C[2] * C[2]; const Rocc = 6356752 * 0.998; const vh2 = dc2 / (Rocc * Rocc) - 1;
    const want = [];
    for (const n of this.nodes.values()) if (n.mesh) n.mesh.visible = false;
    const self = this;
    function occluded(n) {
      if (vh2 <= 0) return false;
      const top = [n.center[0] + n.normal[0] * n.radius * 0.5, n.center[1] + n.normal[1] * n.radius * 0.5, n.center[2] + n.normal[2] * n.radius * 0.5];
      const vt = [(top[0] - C[0]) / Rocc, (top[1] - C[1]) / Rocc, (top[2] - C[2]) / Rocc]; const vc = [C[0] / Rocc, C[1] / Rocc, C[2] / Rocc];
      const vtDotVc = -(vt[0] * vc[0] + vt[1] * vc[1] + vt[2] * vc[2]); const vt2 = vt[0] * vt[0] + vt[1] * vt[1] + vt[2] * vt[2];
      return vtDotVc > vh2 && (vtDotVc * vtDotVc / vt2) > vh2 && n.z >= 3;
    }
    function visibleInFrustum(n) { const l = frame.toLocal(n.center[0], n.center[1], n.center[2]); self._sph.center.set(l[0], l[1], l[2]); self._sph.radius = n.radius; return self._frustum.intersectsSphere(self._sph); }
    function sse(n) { const d = Math.max(1, Math.hypot(C[0] - n.center[0], C[1] - n.center[1], C[2] - n.center[2]) - n.radius); return (n.sizeM / self.texSize) / d * K; }
    function show(n) { if (!n.mesh) return; frame.matrixForEcefOrigin(n.center, self._m); n.mesh.matrix.fromArray(self._m); n.mesh.matrixWorldNeedsUpdate = true; n.mesh.visible = true; st.visible++; st.maxVisibleZ = Math.max(st.maxVisibleZ, n.z); }
    function touch(n) { n.lastUsed = self.frame; }
    function visit(n) {
      touch(n);
      if (!visibleInFrustum(n)) { st.culledFrustum++; return true; }
      if (occluded(n)) { st.culledHorizon++; return true; }
      if (n.state === 'empty') want.push([n, sse(n) + 100 / (n.z + 1)]);
      const s = sse(n);
      if (n.z < self.maxZ && s > self.sseThreshold) {
        if (!n.children) n.children = [0, 1, 2, 3].map((i) => self.getNode(n.z + 1, n.x * 2 + (i & 1), n.y * 2 + (i >> 1), n));
        let allReady = true; for (const c of n.children) { touch(c); if (c.state !== 'ready') { allReady = false; if (c.state === 'empty' && visibleInFrustum(c)) want.push([c, sse(c)]); } }
        if (allReady && n.children.every((c) => c.mesh)) { for (const c of n.children) visit(c); return true; }
      }
      if (n.state === 'ready') { show(n); return true; }
      return false;
    }
    for (const r of this.roots) visit(r);
    // caps + atmosphere follow the render frame
    for (const m of [...this.caps, this.atmosphere]) { frame.matrixForEcefOrigin(m.userData.center, this._m); m.matrix.fromArray(this._m); m.matrixWorldNeedsUpdate = true; }
    // schedule loads
    want.sort((a, b) => b[1] - a[1]);
    for (const [n] of want) { if (this.inflight >= this.maxConcurrent) break; if (n.state === 'empty') this.load(n); }
    st.queue = want.length;
    if ((this.frame % 30) === 0) this.evict();
    st.live = 0; for (const n of this.nodes.values()) if (n.state === 'ready') st.live++;
  }
  evict() {
    const ready = [...this.nodes.values()].filter((n) => n.state === 'ready' && n.z > 2);
    if (ready.length + 16 <= this.maxTiles) return;
    ready.sort((a, b) => a.lastUsed - b.lastUsed);
    let excess = ready.length + 16 - this.maxTiles;
    for (const n of ready) {
      if (excess <= 0) break; if (this.frame - n.lastUsed < 45) break;
      if (n.children && n.children.some((c) => c.state === 'ready' || c.state === 'loading')) continue;
      this.disposeNode(n); excess--; this.stats.evicted++;
    }
  }
  disposeNode(n) {
    if (n.mesh) { this.group.remove(n.mesh); n.mesh.geometry.dispose(); const u = n.mesh.material.uniforms; u.uColor.value.dispose(); u.uAux.value.dispose(); n.mesh.material.dispose(); }
    n.mesh = null; n.heights = null; n.state = 'empty'; n.children = null;
  }
  /** Terrain height (m, sea = 0+) from the deepest ready tile containing lat/lon. */
  heightAt(lat, lon) {
    for (let z = this.maxZ; z >= 2; z--) {
      const t = lonLatToTileF(lon, lat, z); const n = this.nodes.get(z + '/' + Math.floor(t.x) + '/' + Math.floor(t.y));
      if (n && n.heights && n.grid > 1) {
        const N = n.grid; const fx = (t.x - Math.floor(t.x)) * (N - 1), fy = (t.y - Math.floor(t.y)) * (N - 1);
        const i = Math.min(N - 2, fx | 0), j = Math.min(N - 2, fy | 0); const ax = fx - i, ay = fy - j; const H = n.heights;
        const val = (H[j * N + i] * (1 - ax) + H[j * N + i + 1] * ax) * (1 - ay) + (H[(j + 1) * N + i] * (1 - ax) + H[(j + 1) * N + i + 1] * ax) * ay;
        if (Number.isFinite(val)) return { h: val, z };
      }
    }
    return { h: 0, z: -1 };
  }
  setAltitude(a) { this.uniforms.uAltitude.value = a; this.uniforms.uSkirt.value = Math.max(20, Math.min(3000, a * 0.02)); this.uniforms.uExag.value = a > 400000 ? 6 : a > 60000 ? 3 : a > 8000 ? 1.6 : 1; }
  statsSnapshot() { const s = this.stats; return { requested: s.requested, loaded: s.loaded, failed: s.failed, evicted: s.evicted, avgLatencyMs: s.loaded ? Math.round(s.latencySum / s.loaded) : null, maxLatencyMs: Math.round(s.latencyMax), visible: s.visible, live: s.live, maxVisibleZ: s.maxVisibleZ, culledFrustum: s.culledFrustum, culledHorizon: s.culledHorizon, queue: s.queue, inflight: this.inflight, firstReadyMs: s.firstReadyMs, cacheLimit: this.maxTiles, texSize: this.texSize, lastError: this.lastError || null }; }
  dispose() { for (const n of this.nodes.values()) this.disposeNode(n); this.nodes.clear(); }
}
export default Globe;
