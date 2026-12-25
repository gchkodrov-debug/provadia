// /v77-hypercity/v81_earth/street.mjs
// PROVADIA v81 — street-level city layer for the Earth Dimension. Turns worker-built z14 geodata into stylized,
// animated PROVADIA architecture: regional procedural facades (European stone, Asian towers, North-American skyline,
// polar stations, LatAm, Africa/Middle-East, Oceania) in #050505 obsidian + 24k gold, day/night lit windows that
// switch on and off, draped roads with gold lane lines, bridges with piers, terrain, park trees, moving vehicles on real
// road polylines, G-A1-06 kinetic rooftops (240 Hz engine core), remodel parcels, and Track-2 moderated billboards /
// storefronts bound to the live commerce inventory. A PROVADIA Production.
import { REGION_STYLES, REGION_IDS, tileXToLon, tileYToLat, lonLatToTileF } from './geo.mjs';
import { GLSL_NOISE, FOG_REPLACEMENT, patchMaterial } from './shading.mjs';

const OPTICS_DECL = /* glsl */`
varying vec3 vV81World; uniform float uV81Time; uniform float uV81Under; uniform vec3 uV81Sigma; uniform vec3 uV81WaterColor; uniform float uV81Haze; uniform vec3 uV81HazeColor; uniform float uV81Caustics; uniform vec3 uV81SunDir; uniform float uV81SelfLit; uniform float uV81Day; uniform float uV81CamDepth;
${GLSL_NOISE}`;
export { OPTICS_DECL };

const BUILDING_VERT = /* glsl */`
attribute vec4 aFac; attribute vec3 color; varying vec4 vFac; varying vec3 vCol; varying vec3 vN; varying vec3 vV81World;
void main(){ vFac = aFac; vCol = color; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vV81World = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const BUILDING_FRAG = /* glsl */`
uniform vec4 uStyle; uniform vec4 uStyle2; uniform vec3 uRoofTint;
varying vec4 vFac; varying vec3 vCol; varying vec3 vN;
${OPTICS_DECL}
float h1(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
void main(){
  vec3 N = normalize(vN); vec3 L = normalize(uV81SunDir); vec3 V = normalize(cameraPosition - vV81World);
  float ndl = max(dot(N, L), 0.0); float day = uV81Day; float night = 1.0 - day;
  vec3 amb = mix(vec3(0.05, 0.055, 0.08), vec3(0.38, 0.40, 0.44), day);
  vec3 sunC = vec3(1.0, 0.93, 0.82) * day;
  vec3 gold = vec3(0.83, 0.69, 0.22);
  vec3 col;
  if (vFac.y < 0.0) {
    float edge = 0.0;
    col = vCol * (amb + sunC * ndl * 1.05);
    float tall = step(60.0, vFac.z);
    col = mix(col, gold * (0.35 + ndl), tall * 0.25);
  } else {
    float floorH = uStyle.x, winW = uStyle.y, sp = uStyle.z, glass = uStyle.w; float arch = uStyle2.x; float trim = uStyle2.y;
    float H = vFac.z; float y = vFac.y; float u = vFac.x; float seed = vFac.w;
    float fl = floor(y / floorH); float fy = fract(y / floorH);
    float ci = floor(u / sp); float fx = fract(u / sp);
    float ww = clamp(winW / sp, 0.1, 0.95);
    float inX = step(abs(fx - 0.5), ww * 0.5); float inY = step(0.22, fy) * step(fy, 0.86);
    float win = inX * inY;
    if (arch > 0.5 && arch < 1.5) { vec2 q = vec2((fx - 0.5) / (ww * 0.5), (fy - 0.72) / 0.14); win *= (fy > 0.72) ? step(length(q), 1.0) : 1.0; }
    if (arch > 1.5) { vec2 q = vec2((fx - 0.5) / (ww * 0.5), (fy - 0.55) / 0.3); win = step(length(q), 1.0); }
    float ground = step(fl, 0.0);
    float shop = ground * step(0.06, fy) * step(fy, 0.8) * step(abs(fx - 0.5), 0.46);
    win = max(win * (1.0 - ground), shop);
    win *= step(y, H - 1.0) * step(0.6, y);
    float fins = (trim > 1.5) ? step(fract(u / (sp * 2.0)), 0.05) : 0.0;
    float cornice = step(H - 1.1, y) * step(y, H - 0.35);
    float band = ground * step(0.86, fy) * step(fy, 0.97);
    float n = v81noise(vec2(u * 0.7, y * 0.9) + seed);
    vec3 wall = vCol * (0.9 + 0.2 * n);
    vec3 lit = wall * (amb + sunC * ndl * 1.1);
    // glass: sky reflection by day, warm interiors by night; windows switch on/off (37 s cadence per window)
    vec3 R = reflect(-V, N);
    vec3 sky = mix(vec3(0.05, 0.06, 0.09), mix(vec3(0.55, 0.65, 0.78), vec3(0.16, 0.32, 0.62), clamp(R.y, 0.0, 1.0)), day);
    float fres = 0.25 + 0.75 * pow(1.0 - max(dot(N, V), 0.0), 3.0);
    float onT = floor(uV81Time / 37.0 + seed * 0.013);
    float isOn = step(0.42 + 0.25 * day, h1(vec3(ci + seed, fl, onT)));
    vec3 interior = mix(vec3(1.0, 0.78, 0.45), vec3(0.85, 0.92, 1.0), step(0.7, h1(vec3(ci, fl + seed, 3.0)))) * (0.6 + 0.6 * h1(vec3(ci, fl, seed)));
    vec3 glassC = mix(vec3(0.02, 0.025, 0.03), sky, fres * (0.5 + glass * 0.5)) + interior * isOn * (night * 1.25 + 0.06) + sunC * pow(max(dot(R, L), 0.0), 60.0) * glass;
    if (shop > 0.5) glassC += vec3(1.0, 0.8, 0.45) * (0.25 + night * 0.9);
    col = mix(lit, glassC, win);
    col = mix(col, gold * (0.45 + ndl * 0.9 + night * 0.35), max(max(fins, cornice), band) * (1.0 - win));
    col += gold * 0.6 * night * step(H - 0.6, y) * step(30.0, H); // crown light line
  }
  gl_FragColor = vec4(col, 1.0);
  ${FOG_REPLACEMENT}
}`;
const ROAD_VERT = /* glsl */`
attribute vec2 aCls; varying vec2 vUvR; varying vec2 vCls; varying vec3 vV81World;
void main(){ vUvR = uv; vCls = aCls; vec4 w = modelMatrix * vec4(position, 1.0); vV81World = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const ROAD_FRAG = /* glsl */`
varying vec2 vUvR; varying vec2 vCls;
${OPTICS_DECL}
void main(){
  float u = vUvR.x, v = vUvR.y; float cls = vCls.x; float w = vCls.y;
  float day = uV81Day; vec3 gold = vec3(0.83, 0.69, 0.22);
  float n = v81noise(vec2(u * 0.8, v * 4.0)) * 0.5 + v81noise(vec2(u * 3.1, v * 9.0)) * 0.5;
  vec3 asphalt = vec3(0.035, 0.035, 0.04) * (0.8 + 0.4 * n);
  vec3 col = asphalt;
  if (cls >= 9.5 && cls < 10.5) { // rail
    col = vec3(0.16, 0.14, 0.12) * (0.8 + 0.4 * n);
    float sleeper = step(fract(u / 0.65), 0.35) * step(abs(v), 0.55);
    col = mix(col, vec3(0.20, 0.15, 0.10), sleeper);
    col = mix(col, gold * 1.1, step(abs(abs(v) - 0.36), 0.05));
  } else if (cls >= 8.5) { col = vec3(0.55, 0.50, 0.42) * (0.85 + 0.3 * n); }
  else {
    float edge = step(0.86, abs(v)) * step(abs(v), 0.93) * step(6.0, w);
    float center = step(abs(v), 0.035) * step(6.5, w) * (cls < 1.5 ? 1.0 : step(fract(u / 12.0), 0.55));
    float lane = (cls < 2.5 && w > 14.0) ? step(abs(abs(v) - 0.5), 0.025) * step(fract(u / 9.0), 0.5) : 0.0;
    float zebra = 0.0;
    col = mix(col, gold * (0.8 + 0.4 * (1.0 - day)), max(edge, center));
    col = mix(col, vec3(0.85, 0.84, 0.78), lane);
  }
  float lightK = 0.25 + 0.75 * max(uV81SunDir.y, 0.0);
  col *= mix(0.55, 1.0, day) * (0.5 + lightK);
  gl_FragColor = vec4(col, 1.0);
  ${FOG_REPLACEMENT}
}`;

function styleUniforms(THREE, s) { return { uStyle: { value: new THREE.Vector4(s.floorH, s.winW, s.winSpacing, s.glass) }, uStyle2: { value: new THREE.Vector4(s.arch, s.trim, 0, 0) }, uRoofTint: { value: new THREE.Color(s.roof[0], s.roof[1], s.roof[2]) } }; }

export class StreetLayer {
  constructor({ THREE, U, pool, tier, frame, apis, onBuilt }) {
    this.THREE = THREE; this.U = U; this.pool = pool; this.tier = tier; this.frame = frame; this.apis = apis || {}; this.onBuilt = onBuilt;
    this.group = new THREE.Group(); this.group.name = 'V81_STREET_LAYER';
    this.tiles = new Map(); this.loading = new Set(); this.radius = tier === 'cheap' ? 1 : 2; this.center = null;
    this.stats = { requested: 0, built: 0, failed: 0, buildings: 0, parts: 0, roads: 0, bridges: 0, trees: 0, latencySum: 0, latencyMax: 0, sources: {}, workerMsSum: 0 };
    this.matCache = new Map();
    this.roadMat = new THREE.ShaderMaterial({ uniforms: { ...U }, vertexShader: ROAD_VERT, fragmentShader: ROAD_FRAG, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    this.pierMat = patchMaterial(new THREE.MeshStandardMaterial({ color: 0x15161a, metalness: 0.4, roughness: 0.5 }), U);
    this.inlandWaterMat = patchMaterial(new THREE.MeshStandardMaterial({ color: 0x0b4a63, metalness: 0.6, roughness: 0.08, transparent: true, opacity: 0.92 }), U);
    this.treeMats = [patchMaterial(new THREE.MeshLambertMaterial({ color: 0x1f5a2c }), U), patchMaterial(new THREE.MeshLambertMaterial({ color: 0xc9a23a }), U), patchMaterial(new THREE.MeshLambertMaterial({ color: 0x2e6b3a }), U)];
    this.trunkMat = patchMaterial(new THREE.MeshLambertMaterial({ color: 0x3a2a1a }), U);
    this.treeGeo = new THREE.ConeGeometry(2.6, 7.5, 7); this.treeGeo.translate(0, 6.2, 0); this.trunkGeo = new THREE.CylinderGeometry(0.25, 0.35, 2.6, 5); this.trunkGeo.translate(0, 1.3, 0);
    this.maskCanvas = document.createElement('canvas'); this.maskCanvas.width = this.maskCanvas.height = 4; this.maskTex = new THREE.CanvasTexture(this.maskCanvas); this.maskTex.flipY = false;
    this.maskRect = new THREE.Vector4(0, 0, 1, 1);
    this.vehicles = null; this.mechs = []; this.civic = []; this.parcels = []; this.billboards = []; this.storefronts = [];
  }
  buildingMaterial(regionId) {
    if (this.matCache.has(regionId)) return this.matCache.get(regionId);
    const THREE = this.THREE; const s = REGION_STYLES[regionId] || REGION_STYLES.EU_STONE;
    const m = new THREE.ShaderMaterial({ uniforms: { ...this.U, ...styleUniforms(THREE, s) }, vertexShader: BUILDING_VERT, fragmentShader: BUILDING_FRAG });
    m.extensions = { derivatives: true }; this.matCache.set(regionId, m); return m;
  }
  setCenterTile(cx, cy) { this.center = { x: cx, y: cy }; }
  /** Request z14 tiles around the given lat/lon within radius; returns number of new requests. */
  ensureAround(lat, lon, region, detailCenter = 1) {
    const t = lonLatToTileF(lon, lat, 14); const cx = Math.floor(t.x), cy = Math.floor(t.y); this.setCenterTile(cx, cy); let n = 0;
    const want = [];
    for (let dy = -this.radius; dy <= this.radius; dy++) for (let dx = -this.radius; dx <= this.radius; dx++) want.push([cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy))]);
    want.sort((a, b) => a[2] - b[2]);
    for (const [x, y, ring] of want) {
      const key = '14/' + x + '/' + y; if (this.tiles.has(key) || this.loading.has(key)) continue;
      this.loading.add(key); n++; this.stats.requested++; const t0 = performance.now();
      const detail = ring === 0 ? detailCenter : (this.tier === 'cheap' ? 0 : 1); const skipSmall = ring === 0 ? 0 : (this.tier === 'cheap' ? 90 : 30);
      this.pool.job('streetTile', { z: 14, x, y, frame: { lat: this.frame.lat, lon: this.frame.lon, h: this.frame.h }, region, texSize: this.tier === 'cheap' ? (ring === 0 ? 1024 : 512) : 1024, detail, skipSmall })
        .then((r) => { this.loading.delete(key); const lat = performance.now() - t0; this.stats.latencySum += lat; this.stats.latencyMax = Math.max(this.stats.latencyMax, lat); this.stats.workerMsSum += r.ms; this.build(key, r, ring); })
        .catch((e) => { this.loading.delete(key); this.stats.failed++; this.lastError = String(e && e.message || e); });
    }
    return n;
  }
  build(key, r, ring) {
    const THREE = this.THREE; const g = new THREE.Group(); g.name = 'V81_STREET_TILE_' + key;
    // terrain
    const gt = new THREE.BufferGeometry(); gt.setAttribute('position', new THREE.BufferAttribute(r.terrain.pos, 3)); gt.setAttribute('uv', new THREE.BufferAttribute(r.terrain.uv, 2)); gt.setIndex(new THREE.BufferAttribute(r.terrain.idx, 1)); gt.computeVertexNormals(); gt.computeBoundingSphere();
    const gtex = new THREE.Texture(r.ground); gtex.flipY = false; gtex.needsUpdate = true; gtex.anisotropy = this.tier === 'cheap' ? 1 : 4; gtex.colorSpace = THREE.SRGBColorSpace;
    const terrain = new THREE.Mesh(gt, patchMaterial(new THREE.MeshLambertMaterial({ map: gtex }), this.U, { key: 'terrain' })); terrain.name = 'terrain'; terrain.receiveShadow = false; g.add(terrain);
    // roads
    if (r.roads.idx.length) {
      const gr = new THREE.BufferGeometry(); gr.setAttribute('position', new THREE.BufferAttribute(r.roads.pos, 3)); gr.setAttribute('uv', new THREE.BufferAttribute(r.roads.uv, 2)); gr.setAttribute('aCls', new THREE.BufferAttribute(r.roads.cls, 2)); gr.setIndex(new THREE.BufferAttribute(r.roads.idx, 1)); gr.computeBoundingSphere();
      const rm = new THREE.Mesh(gr, this.roadMat); rm.name = 'roads'; g.add(rm);
    }
    // bridge piers
    if (r.roads.piers.length) {
      const n = r.roads.piers.length / 5; const pg = new THREE.BoxGeometry(1, 1, 1); pg.translate(0, 0.5, 0); const im = new THREE.InstancedMesh(pg, this.pierMat, n); const m4 = new THREE.Matrix4();
      for (let i = 0; i < n; i++) { const o = i * 5; m4.makeScale(Math.max(1.2, r.roads.piers[o + 4] * 0.35), Math.max(0.5, r.roads.piers[o + 3]), 1.6); m4.setPosition(r.roads.piers[o], r.roads.piers[o + 1], r.roads.piers[o + 2]); im.setMatrixAt(i, m4); }
      im.name = 'bridge_piers'; g.add(im);
    }
    // buildings
    if (r.buildings.idx.length) {
      const gb = new THREE.BufferGeometry(); gb.setAttribute('position', new THREE.BufferAttribute(r.buildings.pos, 3)); gb.setAttribute('normal', new THREE.BufferAttribute(r.buildings.nrm, 3)); gb.setAttribute('aFac', new THREE.BufferAttribute(r.buildings.fac, 4)); gb.setAttribute('color', new THREE.BufferAttribute(r.buildings.col, 3)); gb.setIndex(new THREE.BufferAttribute(r.buildings.idx, 1)); gb.computeBoundingSphere();
      const bm = new THREE.Mesh(gb, this.buildingMaterial(r.region)); bm.name = 'buildings'; g.add(bm);
    }
    // inland water
    if (r.inlandWater.idx.length) { const gw = new THREE.BufferGeometry(); gw.setAttribute('position', new THREE.BufferAttribute(r.inlandWater.pos, 3)); gw.setIndex(new THREE.BufferAttribute(r.inlandWater.idx, 1)); gw.computeVertexNormals(); const wm = new THREE.Mesh(gw, this.inlandWaterMat); wm.name = 'inland_water'; g.add(wm); }
    // trees
    const nt = r.trees.length / 5;
    if (nt) {
      const counts = [0, 0, 0]; for (let i = 0; i < nt; i++) counts[r.trees[i * 5 + 4] | 0]++;
      const ims = counts.map((c, k) => c ? new THREE.InstancedMesh(this.treeGeo, this.treeMats[k], c) : null); const trunks = new THREE.InstancedMesh(this.trunkGeo, this.trunkMat, nt);
      const idx = [0, 0, 0]; const m4 = new THREE.Matrix4();
      for (let i = 0; i < nt; i++) { const o = i * 5; const s = r.trees[o + 3]; m4.makeScale(s, s, s); m4.setPosition(r.trees[o], r.trees[o + 1], r.trees[o + 2]); const k = r.trees[o + 4] | 0; ims[k].setMatrixAt(idx[k]++, m4); trunks.setMatrixAt(i, m4); }
      ims.forEach((im) => { if (im) { im.name = 'trees'; im.computeBoundingSphere(); g.add(im); } }); trunks.computeBoundingSphere(); g.add(trunks);
    }
    this.group.add(g);
    const tile = { key, x: r.x, y: r.y, ring, group: g, terrain: r.terrain, corners: r.corners, meta: r.buildings.meta, vehLines: r.vehLines, pois: r.pois, waterMask: r.waterMask, source: r.source, region: r.region, counts: { buildings: r.buildings.count, parts: r.buildings.parts, roads: r.roads.count, bridges: r.roads.bridges, trees: nt, seaWater: r.seaWaterPolys }, ms: r.ms };
    this.tiles.set(key, tile);
    const st = this.stats; st.built++; st.buildings += r.buildings.count; st.parts += r.buildings.parts; st.roads += r.roads.count; st.bridges += r.roads.bridges; st.trees += nt; st.sources[r.source] = (st.sources[r.source] || 0) + 1;
    this.rebuildMask();
    if (this.onBuilt) this.onBuilt(tile);
  }
  rebuildMask() {
    const ts = [...this.tiles.values()]; if (!ts.length) return;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const t of ts) { x0 = Math.min(x0, t.x); x1 = Math.max(x1, t.x); y0 = Math.min(y0, t.y); y1 = Math.max(y1, t.y); }
    const nx = x1 - x0 + 1, ny = y1 - y0 + 1; const S = 256; const cv = this.maskCanvas; cv.width = nx * S; cv.height = ny * S; const g = cv.getContext('2d');
    g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, cv.height);
    for (const t of ts) if (t.waterMask) g.drawImage(t.waterMask, (t.x - x0) * S, (t.y - y0) * S, S, S);
    const nw = ts.find((t) => t.x === x0 && t.y === y0) || ts[0]; const se = ts.find((t) => t.x === x1 && t.y === y1) || ts[0];
    // rect from tile-corner local coords (NW of x0/y0, SE of x1/y1)
    const NW = this.frame.geoToLocal(tileYToLat(y0, 14), tileXToLon(x0, 14), 0); const SE = this.frame.geoToLocal(tileYToLat(y1 + 1, 14), tileXToLon(x1 + 1, 14), 0);
    this.maskRect.set(NW[0], NW[2], SE[0] - NW[0], SE[2] - NW[2]);
    this.maskTex.dispose(); this.maskTex = new this.THREE.CanvasTexture(cv); this.maskTex.flipY = false; this.maskTex.needsUpdate = true; this.maskVersion = (this.maskVersion || 0) + 1;
    this._maskData = g.getImageData(0, 0, cv.width, cv.height).data; this._maskW = cv.width; this._maskH = cv.height;
  }
  /** Water test in local coords from the composited mask; null when outside the street region. */
  isWater(x, z) {
    if (!this._maskData) return null; const R = this.maskRect; const u = (x - R.x) / R.z, v = (z - R.y) / R.w; if (u < 0 || v < 0 || u >= 1 || v >= 1) return null;
    const i = ((v * this._maskH) | 0) * this._maskW + ((u * this._maskW) | 0); return this._maskData[i * 4] > 127;
  }
  tileAt(x, z) { for (const t of this.tiles.values()) { const a = t.corners[0], c = t.corners[2]; if (x >= Math.min(a[0], c[0]) && x <= Math.max(a[0], c[0]) && z >= Math.min(a[2], c[2]) && z <= Math.max(a[2], c[2])) return t; } return null; }
  groundAt(x, z) {
    const t = this.tileAt(x, z); if (!t) return null; const a = t.corners[0], c = t.corners[2];
    const u = (x - a[0]) / (c[0] - a[0]), v = (z - a[2]) / (c[2] - a[2]); const G = t.terrain.grid; const fx = Math.min(G - 0.001, Math.max(0, u * G)), fy = Math.min(G - 0.001, Math.max(0, v * G)); const i = fx | 0, j = fy | 0; const ax = fx - i, ay = fy - j; const P = t.terrain.pos; const at = (ii, jj) => P[(jj * (G + 1) + ii) * 3 + 1];
    return (at(i, j) * (1 - ax) + at(i + 1, j) * ax) * (1 - ay) + (at(i, j + 1) * (1 - ax) + at(i + 1, j + 1) * ax) * ay;
  }
  /** Buildings (meta) near a point. */
  buildingsNear(x, z, r) { const out = []; for (const t of this.tiles.values()) { const m = t.meta; for (let i = 0; i < m.length; i += 8) { const d = Math.hypot(m[i] - x, m[i + 2] - z); if (d < r + m[i + 4]) out.push({ x: m[i], y: m[i + 1], z: m[i + 2], h: m[i + 3], radius: m[i + 4], area: m[i + 5], cls: m[i + 6], seed: m[i + 7], d }); } } return out.sort((a, b) => a.d - b.d); }
  allVehLines() { const out = []; for (const t of this.tiles.values()) out.push(...t.vehLines); return out; }
  // ------------------------------------------------------------------ moving vehicles (instanced)
  spawnVehicles(count) {
    const THREE = this.THREE; const lines = this.allVehLines().filter((l) => l.pts.length >= 6); if (!lines.length) return 0;
    if (this.vehicles) { this.group.remove(this.vehicles.body, this.vehicles.lights); }
    const body = new THREE.BoxGeometry(1.9, 0.75, 4.4); body.translate(0, 0.65, 0); const cab = new THREE.BoxGeometry(1.7, 0.6, 2.2); cab.translate(0, 1.3, -0.2);
    const merged = mergeGeos(THREE, [body, cab]);
    const lightsGeo = mergeGeos(THREE, [boxAt(THREE, 0.5, 0.18, 0.06, -0.6, 0.75, 2.22, [1, 0.95, 0.8]), boxAt(THREE, 0.5, 0.18, 0.06, 0.6, 0.75, 2.22, [1, 0.95, 0.8]), boxAt(THREE, 0.5, 0.16, 0.06, -0.6, 0.8, -2.22, [1, 0.08, 0.05]), boxAt(THREE, 0.5, 0.16, 0.06, 0.6, 0.8, -2.22, [1, 0.08, 0.05])], true);
    const mat = patchMaterial(new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.7, roughness: 0.25 }), this.U, { key: 'car' });
    const lmat = patchMaterial(new THREE.MeshBasicMaterial({ vertexColors: true }), this.U, { selfLit: true, key: 'carl' });
    const bm = new THREE.InstancedMesh(merged, mat, count); const lm = new THREE.InstancedMesh(lightsGeo, lmat, count);
    const palette = [0x050505, 0xd4af37, 0xf6f1e7, 0x1d4ed8, 0x0d0f16, 0xb8860b, 0x7a1f1f]; const c = new THREE.Color();
    const cars = [];
    for (let i = 0; i < count; i++) { const L = lines[(i * 7919) % lines.length]; const len = polyLen(L.pts); cars.push({ L, len, s: ((i * 37.7) % 1) * len, v: (L.cls <= 2 ? 22 : L.cls <= 4 ? 14 : 9) * (0.75 + ((i * 13) % 10) / 20), dir: (i % 2) ? 1 : -1 }); c.setHex(palette[i % palette.length]); bm.setColorAt(i, c); }
    bm.name = 'V81_CARS'; lm.name = 'V81_CAR_LIGHTS'; bm.frustumCulled = false; lm.frustumCulled = false; this.group.add(bm, lm);
    this.vehicles = { body: bm, lights: lm, cars, lines, m4: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(), p: new THREE.Vector3(), s: new THREE.Vector3(1, 1, 1) };
    return count;
  }
  updateVehicles(dt) {
    const V = this.vehicles; if (!V) return;
    for (let i = 0; i < V.cars.length; i++) {
      const car = V.cars[i]; car.s += car.v * dt * car.dir;
      if (car.s > car.len || car.s < 0) { const L = V.lines[(Math.random() * V.lines.length) | 0]; car.L = L; car.len = polyLen(L.pts); car.dir = Math.random() < 0.5 ? 1 : -1; car.s = car.dir > 0 ? 0 : car.len; }
      const r = samplePoly(car.L.pts, car.s); const lane = (car.L.width || 8) * 0.22 * car.dir;
      V.p.set(r.x + r.nz * lane, r.y, r.z - r.nx * lane); const yaw = Math.atan2(r.dx, r.dz) + (car.dir < 0 ? Math.PI : 0);
      V.e.set(0, yaw, 0); V.q.setFromEuler(V.e); V.m4.compose(V.p, V.q, V.s); V.body.setMatrixAt(i, V.m4); V.lights.setMatrixAt(i, V.m4);
    }
    V.body.instanceMatrix.needsUpdate = true; V.lights.instanceMatrix.needsUpdate = true;
  }
  // ------------------------------------------------------------------ G-A1-06 kinetic rooftops
  async buildKineticRooftops(maxN, near) {
    const THREE = this.THREE; let core;
    try { core = await import('../v80_kinetic_engine_core.mjs'); } catch (e) { this.kineticError = e.message; return 0; }
    const cand = this.buildingsNear(near.x, near.z, 900).filter((b) => b.h > 25 && b.radius > 8).sort((a, b) => b.h - a.h).slice(0, maxN);
    const gold = patchMaterial(new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 1, roughness: 0.22, emissive: 0x4a3608, emissiveIntensity: 0.6 }), this.U, { key: 'kgold' });
    const obs = patchMaterial(new THREE.MeshStandardMaterial({ color: 0x0b0c10, metalness: 0.7, roughness: 0.2 }), this.U, { key: 'kobs' });
    const glow = patchMaterial(new THREE.MeshBasicMaterial({ color: 0xf7dc79 }), this.U, { selfLit: true, key: 'kglow' });
    for (const b of cand) {
      const grp = new THREE.Group(); grp.position.set(b.x, b.y + b.h + 0.05, b.z); grp.name = 'V81_KINETIC_ROOFTOP'; const r = Math.min(b.radius * 0.6, 16);
      const parts = []; const nP = 8;
      for (let i = 0; i < nP; i++) {
        const a = (i / nP) * Math.PI * 2; const pivot = new THREE.Group(); pivot.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); pivot.rotation.y = -a;
        const w = 2 * Math.PI * r / nP * 0.86; const petal = new THREE.Mesh(new THREE.BoxGeometry(r * 0.95, 0.35, w), i % 2 ? gold : obs); petal.position.set(-r * 0.47, 0.2, 0); pivot.add(petal);
        const inner = new THREE.Group(); inner.add(pivot); grp.add(inner);
        parts.push({ obj: pivot, axis: [0, 0, 1], angle: -1.35, window: [0.05 + i * 0.04, 0.6 + i * 0.04], arc: 0.6 });
      }
      const spire = new THREE.Mesh(new THREE.ConeGeometry(r * 0.22, r * 1.6, 8), gold); spire.position.y = -r * 0.75; grp.add(spire);
      parts.push({ obj: spire, offset: [0, r * 1.55, 0], window: [0.2, 0.85] });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.55, 0.25, 8, 40), glow); ring.rotation.x = Math.PI / 2; ring.position.y = 0.6; grp.add(ring);
      parts.push({ obj: ring, offset: [0, r * 1.1, 0], angle: Math.PI, axis: [0, 0, 1], window: [0.35, 1.0], scale: 1.6 });
      this.group.add(grp);
      const rig = new core.KineticRig(parts); const mech = new core.KineticMechanism({ id: 'V81-ROOF-' + (b.seed | 0), rig, onStage: (s) => { this.lastKineticStage = s; } });
      this.mechs.push({ mech, grp, b, label: `Kinetic Rooftop · ${Math.round(b.h)} m tower` });
    }
    this.kineticCore = core; return this.mechs.length;
  }
  toggleNearestMech(p) { let best = null, bd = Infinity; for (const m of this.mechs) { const d = Math.hypot(m.b.x - p.x, m.b.z - p.z); if (d < bd) { bd = d; best = m; } } if (!best || bd > 1500) return null; const s = best.mech.toggle(); return { id: best.mech.id, label: best.label, distanceM: Math.round(bd), state: s }; }
  updateMechs(dt) { for (const m of this.mechs) m.mech.step(dt); }
  // ------------------------------------------------------------------ civic layer: remodel parcels, Track-2 billboards & storefronts
  async buildCivic(spawn, { spaces = [] } = {}) {
    const THREE = this.THREE;
    // parcels: open ground near spawn (no building within radius+6, not water)
    const pads = []; const tries = []; for (let r = 40; r < 420 && pads.length < 3; r += 18) for (let k = 0; k < 12 && pads.length < 3; k++) {
      const a = k / 12 * Math.PI * 2 + r * 0.01; const x = spawn.x + Math.cos(a) * r, z = spawn.z + Math.sin(a) * r; tries.push(1);
      if (this.isWater(x, z)) continue; const bs = this.buildingsNear(x, z, 16); if (bs.length) continue; if (pads.some((p) => Math.hypot(p.x - x, p.z - z) < 45)) continue;
      const y = this.groundAt(x, z); if (y === null) continue; pads.push({ x, y, z });
    }
    const padMat = patchMaterial(new THREE.MeshBasicMaterial({ color: 0xd4af37, transparent: true, opacity: 0.85 }), this.U, { selfLit: true, key: 'pad' });
    pads.forEach((p, i) => {
      const grp = new THREE.Group(); grp.position.set(p.x, p.y + 0.25, p.z); grp.name = 'V81_REMODEL_PARCEL_' + (i + 1);
      const edge = new THREE.Mesh(new THREE.RingGeometry(9.2, 10, 4, 1), padMat); edge.rotation.x = -Math.PI / 2; edge.rotation.z = Math.PI / 4; grp.add(edge);
      const label = textSprite(THREE, ['REMODEL PARCEL ' + (i + 1), 'AI + MANUAL STUDIO · [R]'], 512, 128); label.position.y = 6; label.scale.set(14, 3.5, 1); grp.add(label);
      this.group.add(grp); this.parcels.push({ ...p, grp, parcelId: `USEE-PLOT-R1C${i + 1}`, index: i + 1 });
    });
    // billboards on the 4 tallest buildings near spawn, bound to live Track-2 ad slots
    const ads = spaces.filter((s) => s.kind === 'ad_slot').slice(0, 4); const stores = spaces.filter((s) => s.kind === 'store' && /LEASE|SALE|OPEN/.test(s.status)).slice(0, 3);
    const towers = this.buildingsNear(spawn.x, spawn.z, 500).filter((b) => b.h > 18).sort((a, b) => a.d - b.d).slice(0, Math.max(1, ads.length));
    towers.forEach((b, i) => {
      const slot = ads[i]; if (!slot) return;
      const tex = billboardTexture(THREE, slot); const m = new THREE.Mesh(new THREE.PlaneGeometry(24, 12), patchMaterial(new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, transparent: true }), this.U, { selfLit: true, key: 'bb' }));
      const yaw = Math.atan2(spawn.x - b.x, spawn.z - b.z); m.position.set(b.x, b.y + b.h + 8, b.z); m.rotation.y = yaw; m.name = 'V81_TRACK2_BILLBOARD'; m.userData.v81Click = { kind: 'billboard', spaceId: slot.spaceId, title: slot.title };
      const frame = new THREE.Mesh(new THREE.BoxGeometry(25, 13, 0.4), padMat); frame.position.copy(m.position); frame.rotation.y = yaw; frame.translateZ(-0.3); frame.name = 'V81_BILLBOARD_FRAME';
      this.group.add(frame, m); this.billboards.push({ mesh: m, slot, building: b });
    });
    // storefronts at ground floors near spawn
    const shopsB = this.buildingsNear(spawn.x, spawn.z, 220).filter((b) => b.h > 6).slice(0, stores.length);
    shopsB.forEach((b, i) => {
      const s = stores[i]; const tex = billboardTexture(THREE, s, true); const yaw = Math.atan2(spawn.x - b.x, spawn.z - b.z);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(9, 4.5), patchMaterial(new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide }), this.U, { selfLit: true, key: 'sf' }));
      m.position.set(b.x + Math.sin(yaw) * (b.radius + 0.6), b.y + 3, b.z + Math.cos(yaw) * (b.radius + 0.6)); m.rotation.y = yaw; m.name = 'V81_TRACK2_STOREFRONT'; m.userData.v81Click = { kind: 'storefront', spaceId: s.spaceId, title: s.title };
      this.group.add(m); this.storefronts.push({ mesh: m, space: s, building: b });
    });
    return { parcels: this.parcels.length, billboards: this.billboards.length, storefronts: this.storefronts.length, parcelTries: tries.length };
  }
  clickables() { return [...this.billboards.map((b) => b.mesh), ...this.storefronts.map((s) => s.mesh), ...this.parcels.map((p) => p.grp)]; }
  update(dt) { this.updateVehicles(dt); this.updateMechs(dt); }
  snapshot() { const s = this.stats; return { requested: s.requested, built: s.built, failed: s.failed, loading: this.loading.size, buildings: s.buildings, buildingParts: s.parts, roads: s.roads, bridges: s.bridges, trees: s.trees, sources: s.sources, avgLatencyMs: s.built ? Math.round(s.latencySum / s.built) : null, maxLatencyMs: Math.round(s.latencyMax), avgWorkerMs: s.built ? Math.round(s.workerMsSum / s.built) : null, vehicles: this.vehicles ? this.vehicles.cars.length : 0, vehicleLines: this.vehicles ? this.vehicles.lines.length : 0, kineticRooftops: this.mechs.length, kineticStages: this.mechs.map((m) => m.mech.stage), parcels: this.parcels.length, billboards: this.billboards.length, storefronts: this.storefronts.length, radius: this.radius, lastError: this.lastError || null }; }
  dispose() { this.group.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material.map) o.material.map.dispose(); }); this.tiles.clear(); }
}

// ------------------------------------------------------------------ helpers
function polyLen(p) { let L = 0; for (let i = 3; i < p.length; i += 3) L += Math.hypot(p[i] - p[i - 3], p[i + 2] - p[i - 1]); return L; }
function samplePoly(p, s) {
  let acc = 0; for (let i = 3; i < p.length; i += 3) {
    const dx = p[i] - p[i - 3], dz = p[i + 2] - p[i - 1]; const l = Math.hypot(dx, dz) || 1e-6;
    if (acc + l >= s || i === p.length - 3) { const f = Math.min(1, Math.max(0, (s - acc) / l)); return { x: p[i - 3] + dx * f, y: p[i - 2] + (p[i + 1] - p[i - 2]) * f, z: p[i - 1] + dz * f, dx: dx / l, dz: dz / l, nx: dx / l, nz: dz / l }; }
    acc += l;
  }
  return { x: p[0], y: p[1], z: p[2], dx: 0, dz: 1, nx: 0, nz: 1 };
}
export { polyLen, samplePoly };
function boxAt(THREE, w, h, d, x, y, z, color) { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); if (color) { const n = g.attributes.position.count; const c = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.set(color, i * 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); } return g; }
export function mergeGeos(THREE, geos, withColor = false) {
  let nV = 0, nI = 0; for (const g of geos) { nV += g.attributes.position.count; nI += g.index ? g.index.count : g.attributes.position.count; }
  const pos = new Float32Array(nV * 3), nrm = new Float32Array(nV * 3), col = withColor ? new Float32Array(nV * 3) : null; const idx = new Uint32Array(nI); let ov = 0, oi = 0;
  for (const g of geos) { const n = g.attributes.position.count; pos.set(g.attributes.position.array, ov * 3); if (g.attributes.normal) nrm.set(g.attributes.normal.array, ov * 3); if (col && g.attributes.color) col.set(g.attributes.color.array, ov * 3); const ix = g.index ? g.index.array : [...Array(n).keys()]; for (let i = 0; i < ix.length; i++) idx[oi + i] = ix[i] + ov; ov += n; oi += ix.length; g.dispose(); }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); if (col) out.setAttribute('color', new THREE.BufferAttribute(col, 3)); out.setIndex(new THREE.BufferAttribute(idx, 1)); out.computeBoundingSphere(); return out;
}
export function textSprite(THREE, lines, w = 512, h = 128, color = '#f7dc79') {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d');
  g.fillStyle = 'rgba(5,5,5,0.78)'; roundRect(g, 2, 2, w - 4, h - 4, 18); g.fill(); g.strokeStyle = '#d4af37'; g.lineWidth = 4; g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((t, i) => { g.font = `${i === 0 ? 700 : 500} ${Math.round(h / (lines.length + 1.2))}px sans-serif`; g.fillStyle = i === 0 ? color : '#f6f1e7'; g.fillText(t, w / 2, h * (i + 1) / (lines.length + 1)); });
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })); return sp;
}
function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function billboardTexture(THREE, s, store = false) {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const g = cv.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 1024, 512); grd.addColorStop(0, '#050505'); grd.addColorStop(1, '#13110a'); g.fillStyle = grd; g.fillRect(0, 0, 1024, 512);
  g.strokeStyle = '#d4af37'; g.lineWidth = 14; g.strokeRect(10, 10, 1004, 492);
  g.fillStyle = '#f7dc79'; g.font = '700 54px sans-serif'; g.textAlign = 'center'; g.fillText(store ? 'STOREFRONT · TRACK 2' : 'HOLOGRAM BILLBOARD · TRACK 2', 512, 92);
  g.fillStyle = '#f6f1e7'; g.font = '600 38px sans-serif'; wrap(g, String(s.title || s.spaceId), 512, 170, 940, 46);
  g.fillStyle = '#d4af37'; g.font = '700 46px sans-serif'; g.fillText(String(s.plaque || s.status || ''), 512, 330);
  g.fillStyle = '#c9c2b0'; g.font = '500 28px sans-serif'; g.fillText('PROVADIA Coin · Chain 777111 only · pre-payment moderation', 512, 400);
  g.fillText(`${s.spaceId} · live status ${s.status}`, 512, 446);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function wrap(g, text, x, y, maxW, lh) { const words = text.split(' '); let line = ''; let yy = y; for (const w of words) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { g.fillText(line, x, yy); line = w; yy += lh; } else line = t; } if (line) g.fillText(line, x, yy); }
export { REGION_IDS };
export default StreetLayer;
