// /v77-hypercity/v81_earth/life.mjs
// PROVADIA v81 — deep-ocean realm content: GPU-instanced animated marine life (fish schools, dolphins, manta rays,
// whales, bioluminescent jellyfish, abyssal/hadal fauna), kelp forests and coral gardens, hydrothermal vents with
// black-smoker plumes and tube worms, the PROVADIA subsea station (observation domes, glass transit tubes with moving
// pods, docking bay / moon-pool) and the 49 local Atlantis .glb subsea monuments (lazy, distance-ordered loading
// with gold proxy obelisks). All animation runs in vertex shaders; the CPU only moves school centres. A PROVADIA Production.
import { GLSL_NOISE, FOG_REPLACEMENT, patchMaterial } from './shading.mjs';
import { OPTICS_DECL } from './street.mjs';

export const ATLANTIS_GLBS = ['00_LIVING_HEART_MONUMENT', 'ATLANTIS_AERIAL_STARBARK', 'ATLANTIS_ARCHED_BRIDGE', 'ATLANTIS_ARTICULATED_CITIZEN', 'ATLANTIS_CANAL_GONDOLA', 'ATLANTIS_CARDINAL_GATE', 'ATLANTIS_CRYSTAL_OBELISK', 'ATLANTIS_FORTRESS_BASTION_ARC', 'ATLANTIS_GARDEN_TERRACE', 'ATLANTIS_SENTINEL_TOWER', 'ATLANTIS_SOLNITSATA_HERITAGE_GATEWAY', 'ATLANTIS_UNDERGROUND_CHAMBER', 'ATL_UPGRADE_W01_HELIX_ARCHIVE', 'ATL_UPGRADE_W07_OBSERVATORY_ASTROLABE', 'ATL_UPGRADE_W14_SUTURE_CATHEDRAL', 'ATL_UPGRADE_W25_SPELLFORGE_ORRERY', 'CITY_INHABITANT_AVATAR', 'CITY_SKYWAY_TRANSIT_POD', 'CITY_SKY_TRAFFIC_SHUTTLE', 'HA_E01_Exhibition_Specimen_HOLD',
  ...Array.from({ length: 29 }, (_, i) => null)].filter(Boolean).concat(['INST_01_ETERNAL_ARCHIVE', 'INST_02_LIVING_MINT', 'INST_03_UMBRELLA_GALAXY', 'INST_04_LIVING_AGORA', 'INST_05_CHAMBER_OF_POSSIBILITIES', 'INST_06_SOFTWARE_FACTORY', 'INST_07_OBSERVATORY_INTELLIGENCE', 'INST_08_TIME_MACHINE', 'INST_09_CHAMBER_OF_TRUST', 'INST_10_INTELLIGENCE_UNIVERSE', 'INST_11_UNDERGROUND_MINE', 'INST_12_SPACE_WORLDS', 'INST_13_SOCIAL_MEDIA_UNIVERSE', 'INST_14_SOFTWARE_HOSPITAL', 'INST_15_AI_WORKFORCE', 'INST_16_WEB3_SERVICES', 'INST_17_IDEA_FOUNDRY', 'INST_18_SOVEREIGN_ESTATES', 'INST_19_GLOBAL_MERCHANT_ALLIANCE', 'INST_20_WALLET_EXCHANGE_DEFI', 'INST_21_BLOCKCHAIN_NERVOUS_SYSTEM', 'INST_22_ETERNAL_GALLERY_NFTS', 'INST_23_ETERNAL_BUILDERS', 'INST_24_INFINITE_ACADEMY', 'INST_25_ETERNAL_SPELLFORGE', 'INST_26_VAULT_OF_ETERNITY', 'INST_27_CRYSTAL_DOMINION', 'INST_28_CONSTELLATION_OF_MINDS', 'INST_29_SOVEREIGN_SHIELD']);

// ------------------------------------------------------------------ procedural creature geometries (+Z forward)
function bodyLathe(THREE, len, rad, seg = 10, shape = (t) => Math.sin(Math.PI * Math.pow(t, 0.8))) {
  const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new THREE.Vector2(Math.max(0.001, rad * shape(t)), (t - 0.5) * len)); }
  const g = new THREE.LatheGeometry(pts, seg); g.rotateX(Math.PI / 2); return g;
}
function finTri(THREE, a, b, c) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...b], 3)); g.computeVertexNormals(); return g; }
function merge(THREE, geos) {
  const parts = geos.map((g) => g.index ? g.toNonIndexed() : g); let n = 0; for (const g of parts) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3), nrm = new Float32Array(n * 3); let o = 0; for (const g of parts) { if (!g.attributes.normal) g.computeVertexNormals(); pos.set(g.attributes.position.array, o * 3); nrm.set(g.attributes.normal.array, o * 3); o += g.attributes.position.count; }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); return out;
}
function fishGeo(THREE, L) { return merge(THREE, [bodyLathe(THREE, L, L * 0.16, 8), finTri(THREE, [0, 0, -L * 0.45], [0, L * 0.22, -L * 0.72], [0, -L * 0.22, -L * 0.72]), finTri(THREE, [0, L * 0.12, 0.05 * L], [0, L * 0.28, -L * 0.12], [0, L * 0.1, -L * 0.2])]); }
function dolphinGeo(THREE) { const L = 2.6; return merge(THREE, [bodyLathe(THREE, L, 0.3, 12, (t) => Math.pow(Math.sin(Math.PI * Math.pow(t, 0.7)), 0.8)), finTri(THREE, [0, 0.2, 0.1], [0, 0.62, -0.25], [0, 0.22, -0.4]), finTri(THREE, [0, 0, -1.2], [0.45, 0, -1.5], [-0.45, 0, -1.5]), finTri(THREE, [0.18, -0.1, 0.4], [0.6, -0.25, 0.05], [0.2, -0.12, 0.05]), finTri(THREE, [-0.18, -0.1, 0.4], [-0.6, -0.25, 0.05], [-0.2, -0.12, 0.05])]); }
function whaleGeo(THREE) { const L = 16; return merge(THREE, [bodyLathe(THREE, L, 1.9, 14, (t) => Math.pow(Math.sin(Math.PI * Math.pow(t, 0.55)), 0.75)), finTri(THREE, [0, 0, -7.6], [3.2, 0.2, -8.8], [0, 0, -8.2]), finTri(THREE, [0, 0, -7.6], [-3.2, 0.2, -8.8], [0, 0, -8.2]), finTri(THREE, [1.4, -0.6, 3.0], [4.6, -1.2, 0.8], [1.5, -0.7, 1.4]), finTri(THREE, [-1.4, -0.6, 3.0], [-4.6, -1.2, 0.8], [-1.5, -0.7, 1.4])]); }
function mantaGeo(THREE) { const w = 4.5; const g = new THREE.BufferGeometry(); const v = [0, 0.15, 1.6, w / 2, 0, -0.2, 0, 0, -1.2, 0, 0.15, 1.6, 0, 0, -1.2, -w / 2, 0, -0.2, 0, -0.05, 1.6, 0, 0, -1.2, w / 2, 0, -0.2, 0, -0.05, 1.6, -w / 2, 0, -0.2, 0, 0, -1.2]; g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return merge(THREE, [g, finTri(THREE, [0, 0, -1.2], [0.04, 0, -3.4], [-0.04, 0, -3.4])]); }
function jellyGeo(THREE) { const bell = new THREE.SphereGeometry(0.5, 12, 6, 0, Math.PI * 2, 0, Math.PI * 0.5); const parts = [bell]; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const t = new THREE.CylinderGeometry(0.015, 0.005, 1.6, 3); t.translate(Math.cos(a) * 0.3, -0.8, Math.sin(a) * 0.3); parts.push(t); } return merge(THREE, parts); }

const CREATURE_VERT = /* glsl */`
attribute vec4 aSeed; // x phase, y radius, z speed, w school index
uniform vec4 uCenters[8]; uniform float uV81Time; uniform float uSway; uniform float uSwim; uniform float uFlap; uniform float uScale; uniform float uPulse;
varying vec3 vN; varying vec3 vV81World; varying float vGlow;
void main(){
  vec4 C = uCenters[int(aSeed.w)];
  float ang = uV81Time * aSeed.z / max(2.0, aSeed.y) + aSeed.x * 6.2831;
  vec3 off = vec3(cos(ang) * aSeed.y, sin(aSeed.x * 17.0 + uV81Time * 0.4) * C.w * 0.18 + (fract(aSeed.x * 7.3) - 0.5) * C.w * 0.35, sin(ang) * aSeed.y);
  vec3 fwd = normalize(vec3(-sin(ang), 0.0, cos(ang))); if (aSeed.z < 0.0) fwd = -fwd;
  vec3 right = normalize(cross(vec3(0.0,1.0,0.0), fwd)); vec3 up = cross(fwd, right);
  vec3 p = position * uScale * (0.8 + 0.4 * fract(aSeed.x * 13.1));
  float bodyT = p.z;
  p.x += sin(uV81Time * uSwim + aSeed.x * 40.0 + bodyT * 3.0) * uSway * smoothstep(0.2, -1.0, bodyT / max(0.1, uScale));
  p.y += sin(uV81Time * uFlap + aSeed.x * 20.0) * abs(p.x) * 0.35 * step(0.001, uFlap);
  float pulse = 1.0 + uPulse * 0.18 * sin(uV81Time * 2.2 + aSeed.x * 30.0); p *= vec3(pulse, 1.0/pulse, pulse);
  vec3 world = C.xyz + off + right * p.x + up * p.y + fwd * p.z;
  vN = normalize(right * normal.x + up * normal.y + fwd * normal.z); vV81World = world; vGlow = fract(aSeed.x * 91.7);
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
}`;
const CREATURE_FRAG = /* glsl */`
uniform vec3 uColA; uniform vec3 uColB; uniform float uEmissive;
varying vec3 vN; varying float vGlow;
${OPTICS_DECL}
void main(){ vec3 N = normalize(vN); float l = max(dot(N, normalize(uV81SunDir)), 0.0) * 0.8 + 0.35;
  vec3 c = mix(uColA, uColB, clamp(N.y * 0.5 + 0.5, 0.0, 1.0)) * l;
  c += uColB * uEmissive * (0.6 + 0.4 * vGlow);
  gl_FragColor = vec4(c, 1.0);
  float selfLit = uEmissive;
  ${FOG_REPLACEMENT.replace('uV81SelfLit', 'max(uV81SelfLit, selfLit)')}
  gl_FragColor.rgb += uColB * uEmissive * 0.9;
}`;

export class MarineLife {
  constructor({ THREE, U, tier }) {
    this.THREE = THREE; this.U = U; this.tier = tier; this.group = new THREE.Group(); this.group.name = 'V81_MARINE_LIFE';
    const k = tier === 'cheap' ? 0.45 : 1;
    this.species = [
      this.makeSpecies('fishSchools', fishGeo(THREE, 0.42), Math.round(900 * k), 4, { sway: 0.06, swim: 9, scale: 1, colA: [0.85, 0.7, 0.25], colB: [0.75, 0.85, 0.95], radius: [4, 18], speed: [2.5, 4] }),
      this.makeSpecies('reefFish', fishGeo(THREE, 0.3), Math.round(500 * k), 2, { sway: 0.05, swim: 10, scale: 1, colA: [0.95, 0.45, 0.1], colB: [0.1, 0.6, 0.9], radius: [2, 9], speed: [1.5, 3] }),
      this.makeSpecies('dolphins', dolphinGeo(THREE), 10, 1, { sway: 0.25, swim: 3, scale: 1, colA: [0.25, 0.3, 0.36], colB: [0.75, 0.78, 0.8], radius: [10, 26], speed: [6, 9] }),
      this.makeSpecies('mantaRays', mantaGeo(THREE), 6, 1, { sway: 0.0, swim: 1, flap: 1.6, scale: 1, colA: [0.06, 0.06, 0.08], colB: [0.85, 0.85, 0.82], radius: [12, 30], speed: [2, 3] }),
      this.makeSpecies('whales', whaleGeo(THREE), 3, 1, { sway: 0.5, swim: 0.8, scale: 1, colA: [0.12, 0.15, 0.2], colB: [0.45, 0.5, 0.55], radius: [40, 70], speed: [2, 3] }),
      this.makeSpecies('bioluminescentJellies', jellyGeo(THREE), Math.round(140 * k), 2, { sway: 0.0, swim: 1, pulse: 1, scale: 1.2, colA: [0.1, 0.2, 0.3], colB: [0.25, 0.85, 1.0], emissive: 1, radius: [3, 25], speed: [0.2, 0.5] }),
      this.makeSpecies('abyssalFauna', fishGeo(THREE, 0.5), Math.round(160 * k), 2, { sway: 0.04, swim: 4, scale: 1, colA: [0.08, 0.06, 0.08], colB: [0.95, 0.35, 0.65], emissive: 0.6, radius: [3, 16], speed: [0.6, 1.4] })
    ];
    this.kelp = null; this.coral = null; this.vents = null; this.station = null; this.atlantis = null;
    this.lastSpawn = null;
  }
  makeSpecies(id, geo, count, schools, o) {
    const THREE = this.THREE; const ig = new THREE.InstancedBufferGeometry(); ig.index = geo.index; ig.attributes.position = geo.attributes.position; ig.attributes.normal = geo.attributes.normal; ig.instanceCount = count;
    const seed = new Float32Array(count * 4); let s = id.length * 977 + 13; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < count; i++) { seed[i * 4] = rnd(); seed[i * 4 + 1] = o.radius[0] + rnd() * (o.radius[1] - o.radius[0]); seed[i * 4 + 2] = (o.speed[0] + rnd() * (o.speed[1] - o.speed[0])) * (rnd() < 0.15 ? -1 : 1); seed[i * 4 + 3] = i % schools; }
    ig.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seed, 4));
    const centers = Array.from({ length: 8 }, () => new THREE.Vector4(0, -1e5, 0, 6));
    const mat = new THREE.ShaderMaterial({ uniforms: { ...this.U, uCenters: { value: centers }, uSway: { value: o.sway || 0 }, uSwim: { value: o.swim || 1 }, uFlap: { value: o.flap || 0 }, uScale: { value: o.scale || 1 }, uPulse: { value: o.pulse || 0 }, uColA: { value: new THREE.Color(...o.colA) }, uColB: { value: new THREE.Color(...o.colB) }, uEmissive: { value: o.emissive || 0 } }, vertexShader: CREATURE_VERT, fragmentShader: CREATURE_FRAG, side: THREE.DoubleSide });
    const m = new THREE.Mesh(ig, mat); m.frustumCulled = false; m.name = 'V81_INSTANCED_' + id; m.visible = false; this.group.add(m);
    return { id, mesh: m, centers, schools, count };
  }
  /** Re-seat school centres around the camera according to depth zone and the local seafloor. */
  respawn(cam, depth, floorY) {
    const bottom = floorY ?? -11000; const nearFloor = (y) => Math.max(bottom + 6, y);
    const zone = depth < 200 ? 0 : depth < 1000 ? 1 : depth < 4000 ? 2 : 3;
    const put = (sp, i, x, y, z, r) => sp.centers[i].set(x, y, z, r);
    const ring = (i, r) => [cam.x + Math.cos(i * 2.1 + 0.7) * r, cam.z + Math.sin(i * 2.1 + 0.7) * r];
    for (const sp of this.species) sp.mesh.visible = false;
    const S = Object.fromEntries(this.species.map((s) => [s.id, s]));
    if (zone === 0) {
      for (let i = 0; i < 4; i++) { const [x, z] = ring(i, 28 + i * 14); put(S.fishSchools, i, x, nearFloor(cam.y - 4 + (i - 1.5) * 5), z, 8); } S.fishSchools.mesh.visible = true;
      const shallowFloor = bottom > -70; if (shallowFloor) { for (let i = 0; i < 2; i++) { const [x, z] = ring(i + 5, 18 + i * 10); put(S.reefFish, i, x, bottom + 3 + i * 2, z, 4); } S.reefFish.mesh.visible = true; }
      if (cam.y > -80) { put(S.dolphins, 0, cam.x + 30, Math.min(-3, cam.y + 2), cam.z - 25, 4); S.dolphins.mesh.visible = true; }
      { const [x, z] = ring(3, 45); put(S.mantaRays, 0, x, nearFloor(cam.y - 8), z, 4); S.mantaRays.mesh.visible = true; }
      if (cam.y > -260) { put(S.whales, 0, cam.x - 60, Math.min(-12, nearFloor(cam.y - 10)), cam.z + 70, 6); S.whales.mesh.visible = true; }
    } else if (zone === 1) {
      for (let i = 0; i < 2; i++) { const [x, z] = ring(i, 25); put(S.bioluminescentJellies, i, x, nearFloor(cam.y + (i ? 6 : -6)), z, 12); } S.bioluminescentJellies.mesh.visible = true;
      for (let i = 0; i < 2; i++) { const [x, z] = ring(i + 2, 35); put(S.fishSchools, i, x, nearFloor(cam.y - 5), z, 8); } for (let i = 2; i < 4; i++) put(S.fishSchools, i, 0, -1e5, 0, 1); S.fishSchools.mesh.visible = true;
      if (depth < 700) { put(S.whales, 0, cam.x - 70, nearFloor(cam.y - 15), cam.z + 60, 6); S.whales.mesh.visible = true; }
    } else {
      for (let i = 0; i < 2; i++) { const [x, z] = ring(i, 22); put(S.bioluminescentJellies, i, x, nearFloor(cam.y + (i ? 5 : -5)), z, 10); } S.bioluminescentJellies.mesh.visible = true;
      for (let i = 0; i < 2; i++) { const [x, z] = ring(i + 3, 18); put(S.abyssalFauna, i, x, nearFloor(cam.y - 6), z, 6); } S.abyssalFauna.mesh.visible = true;
    }
    this.lastSpawn = { x: cam.x, y: cam.y, z: cam.z, zone };
    this.visibleSpecies = this.species.filter((s) => s.mesh.visible).map((s) => s.id);
  }
  setVisible(v) { this.group.visible = v; }
  // ------------------------------------------------------------------ kelp + coral (instanced) on the seafloor
  buildFlora(floorAt, center) {
    const THREE = this.THREE; if (this.kelp) { this.group.remove(this.kelp, this.coral); }
    const kelpGeo = new THREE.PlaneGeometry(0.7, 1, 1, 10); kelpGeo.translate(0, 0.5, 0);
    const pts = []; const cpts = []; let s = 7;
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < (this.tier === 'cheap' ? 500 : 1400); i++) { const x = center.x + (rnd() - 0.5) * 600, z = center.z + (rnd() - 0.5) * 600; const y = floorAt(x, z); if (y === null) continue; if (y > -42 && y < -4) pts.push([x, y, z, 6 + rnd() * Math.min(22, -y - 1.5), rnd()]); if (y > -65 && y < -2 && rnd() < 0.5) cpts.push([x, y, z, 0.6 + rnd() * 2.2, rnd()]); }
    const ig = new THREE.InstancedBufferGeometry(); ig.index = kelpGeo.index; ig.attributes.position = kelpGeo.attributes.position; ig.attributes.uv = kelpGeo.attributes.uv; ig.instanceCount = pts.length;
    const off = new Float32Array(pts.length * 4), ph = new Float32Array(pts.length); pts.forEach((p, i) => { off.set([p[0], p[1], p[2], p[3]], i * 4); ph[i] = p[4]; });
    ig.setAttribute('aOff', new THREE.InstancedBufferAttribute(off, 4)); ig.setAttribute('aPh', new THREE.InstancedBufferAttribute(ph, 1));
    const kmat = new THREE.ShaderMaterial({ uniforms: { ...this.U }, side: THREE.DoubleSide,
      vertexShader: `attribute vec4 aOff; attribute float aPh; uniform float uV81Time; varying vec3 vV81World; varying float vT;
        void main(){ float h = aOff.w; vec3 p = position; p.y *= h; float t = uV81Time*0.7 + aPh*20.0; vec3 w = vec3(aOff.xyz) + vec3(p.x*cos(aPh*6.28) + sin(t + p.y*0.25)*p.y*0.06*1.0, p.y, p.x*sin(aPh*6.28) + cos(t*0.8 + p.y*0.2)*p.y*0.05); vT = position.y; vV81World = w; gl_Position = projectionMatrix*viewMatrix*vec4(w,1.0); }`,
      fragmentShader: `${OPTICS_DECL} varying float vT; void main(){ vec3 c = mix(vec3(0.16,0.22,0.05), vec3(0.72,0.6,0.16), vT); gl_FragColor = vec4(c*(0.5+0.5*uV81Day),1.0); ${FOG_REPLACEMENT} }` });
    this.kelp = new THREE.Mesh(ig, kmat); this.kelp.frustumCulled = false; this.kelp.name = 'V81_KELP_FOREST'; this.group.add(this.kelp);
    const cg = new THREE.IcosahedronGeometry(1, 0); const cmats = [0xd4af37, 0xe8607a, 0x2fc4b2, 0xf08a24].map((c) => patchMaterial(new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, metalness: 0.2, flatShading: true }), this.U, { key: 'coral' }));
    const coralGroup = new THREE.Group(); coralGroup.name = 'V81_CORAL_GARDEN'; const per = [[], [], [], []]; cpts.forEach((p) => per[(p[4] * 4) | 0].push(p));
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); per.forEach((arr, k) => { if (!arr.length) return; const im = new THREE.InstancedMesh(cg, cmats[k], arr.length); arr.forEach((p, i) => { e.set(p[4] * 3, p[4] * 7, 0); q.setFromEuler(e); m4.compose(new THREE.Vector3(p[0], p[1] + p[3] * 0.4, p[2]), q, new THREE.Vector3(p[3], p[3] * (0.6 + p[4]), p[3])); im.setMatrixAt(i, m4); }); coralGroup.add(im); });
    this.coral = coralGroup; this.group.add(coralGroup);
    return { kelp: pts.length, coral: cpts.length };
  }
  // ------------------------------------------------------------------ hydrothermal vents
  buildVents(floorAt, center) {
    const THREE = this.THREE; if (this.vents) this.group.remove(this.vents);
    const grp = new THREE.Group(); grp.name = 'V81_HYDROTHERMAL_VENTS'; const rock = patchMaterial(new THREE.MeshStandardMaterial({ color: 0x241c18, roughness: 1, flatShading: true }), this.U, { key: 'vent' });
    const glow = patchMaterial(new THREE.MeshBasicMaterial({ color: 0xff7a1a }), this.U, { selfLit: true, key: 'ventglow' }); const worm = patchMaterial(new THREE.MeshStandardMaterial({ color: 0xd9363e, roughness: 0.5 }), this.U, { key: 'worm' });
    const plumes = [];
    for (let i = 0; i < 6; i++) {
      const x = center.x + Math.cos(i * 1.7) * (30 + i * 12), z = center.z + Math.sin(i * 1.7) * (30 + i * 12); const y = floorAt(x, z) ?? -2000;
      const h = 6 + (i * 3) % 9; const chim = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 1.6, h, 7, 4), rock); chim.position.set(x, y + h / 2, z); grp.add(chim);
      const g2 = new THREE.Mesh(new THREE.SphereGeometry(0.7, 8, 6), glow); g2.position.set(x, y + h, z); grp.add(g2);
      for (let k = 0; k < 10; k++) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.2 + (k % 3) * 0.4, 5), worm); w.position.set(x + Math.cos(k) * 2.2, y + 0.6, z + Math.sin(k) * 2.2); grp.add(w); }
      plumes.push([x, y + h, z]);
    }
    const n = 120 * plumes.length; const pos = new Float32Array(n * 3), ph = new Float32Array(n); for (let i = 0; i < n; i++) { const p = plumes[i % plumes.length]; pos.set(p, i * 3); ph[i] = (i * 0.618) % 1; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aPh', new THREE.BufferAttribute(ph, 1));
    const pm = new THREE.ShaderMaterial({ uniforms: { uV81Time: this.U.uV81Time }, transparent: true, depthWrite: false,
      vertexShader: `attribute float aPh; uniform float uV81Time; varying float vA; void main(){ float t = fract(uV81Time*0.08 + aPh); vec3 p = position + vec3(sin(aPh*50.0+uV81Time)*t*4.0, t*40.0, cos(aPh*37.0+uV81Time)*t*4.0); vA = 1.0 - t; vec4 mv = modelViewMatrix*vec4(p,1.0); gl_Position = projectionMatrix*mv; gl_PointSize = (6.0 + t*30.0) * (30.0/max(3.0,-mv.z)); }`,
      fragmentShader: `varying float vA; void main(){ float a = smoothstep(0.5,0.0,length(gl_PointCoord-0.5))*vA*0.55; gl_FragColor = vec4(vec3(0.05,0.045,0.04), a); }` });
    const plume = new THREE.Points(g, pm); plume.frustumCulled = false; grp.add(plume);
    this.vents = grp; this.group.add(grp); return plumes.length;
  }
  // ------------------------------------------------------------------ PROVADIA subsea station
  buildStation(floorAt, center) {
    const THREE = this.THREE; if (this.station) this.group.remove(this.station.group);
    const grp = new THREE.Group(); grp.name = 'V81_SUBSEA_STATION';
    const y0 = floorAt(center.x, center.z) ?? -40;
    const glass = patchMaterial(new THREE.MeshStandardMaterial({ color: 0x9fd8ff, metalness: 0.1, roughness: 0.05, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide }), this.U, { key: 'stglass' });
    const gold = patchMaterial(new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 1, roughness: 0.25 }), this.U, { key: 'stgold' });
    const obs = patchMaterial(new THREE.MeshStandardMaterial({ color: 0x0b0c10, metalness: 0.6, roughness: 0.35 }), this.U, { key: 'stobs' });
    const lamp = patchMaterial(new THREE.MeshBasicMaterial({ color: 0xffe2a0 }), this.U, { selfLit: true, key: 'stlamp' });
    const domes = [{ x: 0, z: 0, r: 16, name: 'CENTRAL HUB' }, { x: 60, z: 10, r: 9, name: 'OBSERVATION DOME A' }, { x: -50, z: 35, r: 9, name: 'OBSERVATION DOME B' }, { x: 10, z: -62, r: 10, name: 'RESEARCH LAB' }];
    const domeWorld = [];
    for (const d of domes) {
      const x = center.x + d.x, z = center.z + d.z; const y = floorAt(x, z) ?? y0;
      const base = new THREE.Mesh(new THREE.CylinderGeometry(d.r + 1.5, d.r + 2.5, 3, 32), obs); base.position.set(x, y + 1.5, z); grp.add(base);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(d.r, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), glass); dome.position.set(x, y + 3, z); grp.add(dome);
      for (let k = 0; k < 8; k++) { const rib = new THREE.Mesh(new THREE.TorusGeometry(d.r, 0.18, 6, 32, Math.PI), gold); rib.position.set(x, y + 3, z); rib.rotation.y = k / 8 * Math.PI; grp.add(rib); }
      const ring = new THREE.Mesh(new THREE.TorusGeometry(d.r + 0.2, 0.3, 8, 48), gold); ring.rotation.x = Math.PI / 2; ring.position.set(x, y + 3, z); grp.add(ring);
      const core = new THREE.Mesh(new THREE.CylinderGeometry(d.r * 0.25, d.r * 0.3, d.r * 0.6, 16), lamp); core.position.set(x, y + 3 + d.r * 0.3, z); grp.add(core);
      domeWorld.push({ x, y: y + 3, z, r: d.r, name: d.name });
    }
    // glass tubes between hub and domes + transit pods
    const tubes = [];
    for (let i = 1; i < domeWorld.length; i++) {
      const a = domeWorld[0], b = domeWorld[i]; const dir = new THREE.Vector3(b.x - a.x, b.y - a.y, b.z - a.z); const len = dir.length();
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, len, 20, 1, true), glass); tube.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 + 1.2, (a.z + b.z) / 2); tube.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()); grp.add(tube);
      for (let k = 0; k <= 6; k++) { const hoop = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.12, 6, 24), gold); hoop.position.lerpVectors(new THREE.Vector3(a.x, a.y + 1.2, a.z), new THREE.Vector3(b.x, b.y + 1.2, b.z), k / 6); hoop.quaternion.copy(tube.quaternion); hoop.rotateX(Math.PI / 2); grp.add(hoop); }
      tubes.push({ a: new THREE.Vector3(a.x, a.y + 1.2, a.z), b: new THREE.Vector3(b.x, b.y + 1.2, b.z), len });
    }
    // docking bay / moon pool
    const bx = center.x - 30, bz = center.z - 40; const by = floorAt(bx, bz) ?? y0;
    const bay = new THREE.Group(); bay.position.set(bx, by, bz); bay.name = 'V81_DOCKING_BAY';
    const deck = new THREE.Mesh(new THREE.BoxGeometry(34, 2, 18), obs); deck.position.y = 1; bay.add(deck);
    for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 10, 8), gold); post.position.set(sx * 15, 6, -7 + k * 4.6); bay.add(post); const l = new THREE.Mesh(new THREE.SphereGeometry(0.6, 8, 6), lamp); l.position.set(sx * 15, 11.2, -7 + k * 4.6); bay.add(l); }
    const arch = new THREE.Mesh(new THREE.TorusGeometry(11, 0.5, 8, 40, Math.PI), gold); arch.position.set(0, 2, 9); bay.add(arch);
    grp.add(bay);
    this.group.add(grp);
    this.station = { group: grp, domes: domeWorld, tubes, bay: { x: bx, y: by + 6, z: bz }, center: { x: center.x, y: y0, z: center.z } };
    return this.station;
  }
  // ------------------------------------------------------------------ 49 Atlantis subsea monuments
  buildAtlantisField(floorAt, center, loader, maxLoaded) {
    const THREE = this.THREE; if (this.atlantis) this.group.remove(this.atlantis.group);
    const grp = new THREE.Group(); grp.name = 'V81_ATLANTIS_MONUMENT_FIELD';
    const proxyMat = patchMaterial(new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 1, roughness: 0.3, emissive: 0x3a2a05, emissiveIntensity: 0.8 }), this.U, { key: 'atlproxy' });
    const slots = ATLANTIS_GLBS.map((name, i) => {
      const ring = i === 0 ? 0 : 1 + Math.floor((i - 1) / 12); const k = i === 0 ? 0 : (i - 1) % 12; const a = k / 12 * Math.PI * 2 + ring * 0.26; const r = ring * 58;
      const x = center.x + Math.cos(a) * r, z = center.z + Math.sin(a) * r; const y = floorAt(x, z) ?? -40;
      const proxy = new THREE.Mesh(new THREE.ConeGeometry(2.2, 12, 4), proxyMat); proxy.position.set(x, y + 6, z); proxy.name = 'V81_ATLANTIS_PROXY_' + name; grp.add(proxy);
      return { name, url: `/models/atlantis/${name}.glb`, x, y, z, yaw: -a + Math.PI / 2, size: i === 0 ? 42 : (ring === 1 ? 30 : 26), state: 'proxy', proxy, obj: null, ms: null, bytes: null };
    });
    this.group.add(grp);
    this.atlantis = { group: grp, slots, loader, maxLoaded, loaded: 0, failed: 0, inflight: 0, center };
    return slots.length;
  }
  updateAtlantis(cam, active) {
    const A = this.atlantis; if (!A || !active) return;
    if (A.inflight >= 2) return;
    const cand = A.slots.filter((s) => s.state === 'proxy').map((s) => ({ s, d: Math.hypot(s.x - cam.x, s.y - cam.y, s.z - cam.z) })).filter((o) => o.d < 900).sort((a, b) => a.d - b.d);
    if (!cand.length || A.loaded >= A.maxLoaded) return;
    this._loadAtlantisSlot(cand[0].s);
  }
  _loadAtlantisSlot(slot) {
    const A = this.atlantis; if (!A || !slot || slot.state !== 'proxy') return Promise.resolve(false);
    slot.state = 'loading'; A.inflight++; const t0 = performance.now();
    return A.loader.loadAsync(slot.url).then((gltf) => {
      const THREE = this.THREE; const obj = gltf.scene; const box = new THREE.Box3().setFromObject(obj); const size = box.getSize(new THREE.Vector3()); const s = slot.size / Math.max(size.x, size.y, size.z, 0.001);
      obj.scale.setScalar(s); const c = box.getCenter(new THREE.Vector3()); obj.position.set(slot.x - c.x * s, slot.y - box.min.y * s, slot.z - c.z * s); obj.rotation.y = slot.yaw;
      obj.traverse((o) => { if (o.isMesh) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach((m) => patchMaterial(m, this.U, { key: 'atl' })); o.frustumCulled = true; } });
      obj.name = 'V81_ATLANTIS_' + slot.name; A.group.add(obj); slot.obj = obj; slot.state = 'loaded'; slot.proxy.visible = false; slot.ms = Math.round(performance.now() - t0); A.loaded++;
      return true;
    }).catch((e) => { slot.state = 'failed'; slot.error = String(e && e.message || e).slice(0, 120); A.failed++; return false; }).finally(() => { A.inflight--; });
  }
  async preloadNearestAtlantis(cam, count = 4) {
    const A = this.atlantis; if (!A) return 0;
    const cand = A.slots.filter((s) => s.state === 'proxy').map((s) => ({ s, d: Math.hypot(s.x - cam.x, s.y - cam.y, s.z - cam.z) })).sort((a, b) => a.d - b.d).slice(0, Math.min(count, A.maxLoaded));
    await Promise.all(cand.map((o) => this._loadAtlantisSlot(o.s)));
    return A.loaded;
  }
  update(dt, cam, station) {
    if (this.station) {
      const t = this.U.uV81Time.value; // move transit pods
      if (this.podObjs) this.podObjs.forEach((p, i) => { const tb = this.station.tubes[i % this.station.tubes.length]; const f = 0.5 + 0.5 * Math.sin(t * 0.12 + i * 1.3); p.position.lerpVectors(tb.a, tb.b, f); p.lookAt(tb.b); });
    }
  }
  snapshot() { const A = this.atlantis; return { species: this.species.map((s) => ({ id: s.id, instances: s.count, visible: s.mesh.visible })), instancesTotal: this.species.reduce((a, s) => a + s.count, 0), visibleSpecies: this.visibleSpecies || [], kelp: this.kelp ? this.kelp.geometry.instanceCount : 0, coralClusters: this.coral ? this.coral.children.reduce((a, c) => a + c.count, 0) : 0, vents: !!this.vents, station: this.station ? { domes: this.station.domes.length, tubes: this.station.tubes.length } : null, atlantis: A ? { slots: A.slots.length, loaded: A.loaded, failed: A.failed, inflight: A.inflight, maxLoaded: A.maxLoaded, loadedNames: A.slots.filter((s) => s.state === 'loaded').map((s) => ({ name: s.name, ms: s.ms })), errors: A.slots.filter((s) => s.state === 'failed').map((s) => s.name + ': ' + s.error) } : null }; }
}
export default MarineLife;
