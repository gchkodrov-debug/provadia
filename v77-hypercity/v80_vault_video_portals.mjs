// /v77-hypercity/v80_vault_video_portals.mjs
// PROVADIA v80 — Section 6.2 / 4.7 · Living vault video portals (loader slot 'vaultPortals').
// Places a curated set of 16 magical vault clips — the already-sliced #050505 radial-feathered holo_preview.webm
// skins + f_28.webp posters served from https://api.provadiacoin.com/vault-skins-495/<sku>/ (CORS: ACAO *) — as
// borderless, alpha-feathered video textures on: the Supertall T1 atrium ceiling oculi, the T1 lobby light walls,
// the glass-elevator scenic facade panels, the D07 subsea coral aquarium portals, and the Orbital Habitat Ark
// promenade Earth-view portholes. Every placement lies outside the Section-12 spawn box x∈[-180,180], z∈[-165,160];
// the opening vista is untouched.
// VRAM/decoder budget: posters load lazily (only within POSTER_DIST of the camera); at most MAX_DECODING <video>
// elements decode at once (nearest portals that are inside the camera frustum and within ACTIVE_DIST); anything culled
// or far is paused, and released (src dropped) after RELEASE_S seconds. SwiftShader/turbo tier: 1 decoder, posters only
// beyond 40 m. Each clip is used exactly once; none comes from the quarantined Pool 6 (PC01_* / 82c0bada) drafts —
// see proofs/v80/V80_VAULT_SKINS_496_AUDIT_2026-12-24.json.
// A PROVADIA Production.

export const V80_VAULT_PORTALS_VERSION = '80.0.0-vault-video-portals';
const SPAWN_BOX = { xMin: -180, xMax: 180, zMin: -165, zMax: 160 };
const VAULT_ORIGIN = location.hostname === 'api.provadiacoin.com' ? '' : 'https://api.provadiacoin.com';

// Curated clips: dir = /vault-skins-495/<dir>/ (one per portal, no duplicates). vid/title = manifest catalog labels.
export const V80_PORTAL_CLIPS = Object.freeze([
  // T1 atrium ceiling oculi (World A supertall, lobby ceiling y≈12 m)
  { id: 'OCULUS-1', group: 'atriumOculus', dir: 'SE-12', vid: 'VID-0030', look: 'glowing golden armillary sphere' },
  { id: 'OCULUS-2', group: 'atriumOculus', dir: 'W3-20', vid: 'VID-1062', look: 'golden astrolabe rings' },
  // T1 lobby water-and-gold light walls
  { id: 'LOBBY-1', group: 'lobbyLightWall', dir: 'SE-04', vid: 'VID-1057', look: 'golden filigree fan' },
  { id: 'LOBBY-2', group: 'lobbyLightWall', dir: 'SW-231', vid: 'VID-0187', look: 'winged golden orb' },
  { id: 'LOBBY-3', group: 'lobbyLightWall', dir: 'SW-319', vid: 'VID-0111', look: 'golden tree of life' },
  { id: 'LOBBY-4', group: 'lobbyLightWall', dir: 'SW-287', vid: 'VID-0234', look: 'golden chandelier reliquary' },
  { id: 'LOBBY-5', group: 'lobbyLightWall', dir: 'SW-191', vid: 'VID-0120', look: 'ornate golden automaton' },
  // Glass elevator scenic panels (T1 facade behind the glass shaft, seen from the riding cab)
  { id: 'ELEV-1', group: 'elevatorScenic', dir: 'W3-04', vid: 'VID-0815', look: 'floating sky-island castle with waterfalls' },
  { id: 'ELEV-2', group: 'elevatorScenic', dir: 'SP-08', vid: 'VID-0814', look: 'golden airship' },
  { id: 'ELEV-3', group: 'elevatorScenic', dir: 'OJK-INST-536', vid: 'VID-0241', look: 'golden sailing ship' },
  // D07 subsea coral aquarium portals (B1 −18 m coral tunnel, B2 −48 m submarine dock)
  { id: 'CORAL-1', group: 'coralPortal', dir: 'SW-336', vid: 'VID-0161', look: 'golden geodesic sphere over a teal water chamber' },
  { id: 'CORAL-2', group: 'coralPortal', dir: 'SW-247', vid: 'VID-0738', look: 'dark teal shell relic' },
  // Orbital Habitat Ark promenade Earth-view portholes (station frame)
  { id: 'ORBIT-1', group: 'orbitalEarthView', dir: '_938', vid: 'VID-0118', look: 'armillary sphere in a starfield' },
  { id: 'ORBIT-2', group: 'orbitalEarthView', dir: 'OJK-08', vid: 'VID-1043', look: 'brass telescope among stars' },
  { id: 'ORBIT-3', group: 'orbitalEarthView', dir: 'SW-151', vid: 'VID-0031', look: 'blue-lit orbital machine bay' },
  { id: 'ORBIT-4', group: 'orbitalEarthView', dir: 'OJK-INST-592', vid: 'VID-0288', look: 'golden astrolabe compass' }
]);

function insideSpawnBox(x, z) { return x > SPAWN_BOX.xMin && x < SPAWN_BOX.xMax && z > SPAWN_BOX.zMin && z < SPAWN_BOX.zMax; }

export async function mount(ctx = {}) {
  const THREE = ctx.THREE;
  const { scene, camera } = ctx;
  if (!THREE || !scene || !camera) throw new Error('vaultPortals: missing THREE/scene/camera');
  const t0 = performance.now();
  const turbo = Boolean(window.__v79TurboTier);
  const mobile = window.innerWidth < 760 || /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent || '');
  const MAX_DECODING = turbo ? 1 : (mobile ? 2 : 4);
  const ACTIVE_DIST = turbo ? 40 : 75;
  const POSTER_DIST = turbo ? 160 : 260;
  const RELEASE_S = 3;

  const root = new THREE.Group();
  root.name = 'V80_VAULT_VIDEO_PORTALS';
  scene.add(root);

  const stats = {
    version: V80_VAULT_PORTALS_VERSION, tier: turbo ? 'TURBO_SWIFTSHADER' : (mobile ? 'MOBILE' : 'HIGH'), maxDecoding: MAX_DECODING,
    activeDistM: ACTIVE_DIST, posterDistM: POSTER_DIST, vaultOrigin: VAULT_ORIGIN || '(same origin)', portals: 0, placedInsideSpawnBox: 0,
    postersRequested: 0, postersLoaded: 0, posterErrors: 0, videosCreated: 0, videosReleased: 0, decodingNow: 0, peakDecoding: 0,
    playErrors: 0, videoErrors: 0, orbitalAttached: false, placements: [], errors: []
  };

  const geoCache = {};
  const vert = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }';
  const frag = `
    uniform sampler2D map; uniform float hasMap; uniform float feather; uniform float opacity; uniform vec3 voidColor;
    uniform vec2 uvScale; uniform float time; varying vec2 vUv;
    void main(){
      vec2 p = vUv * 2.0 - 1.0;
      float r = length(p);
      float a = 1.0 - smoothstep(1.0 - feather, 1.0, r);
      vec2 suv = vec2(0.5) + (vUv - vec2(0.5)) * uvScale;
      vec3 c = voidColor;
      if (hasMap > 0.5) c = texture2D(map, suv).rgb;
      else c += vec3(0.035, 0.028, 0.012) * (0.55 + 0.45 * sin(time * 0.8 + r * 7.0));
      c = mix(voidColor, c, a);
      gl_FragColor = vec4(c, a * opacity);
      #include <colorspace_fragment>
    }`;
  const VOID = new THREE.Color(0x050505).convertSRGBToLinear();

  const portals = [];
  function makePortal(clip, shape, size, parent, pos, rotY = 0, rotX = 0) {
    const key = shape === 'circle' ? `c${size[0]}` : `r${size[0]}x${size[1]}`;
    const geo = geoCache[key] || (geoCache[key] = shape === 'circle' ? new THREE.CircleGeometry(size[0], turbo ? 32 : 64) : new THREE.PlaneGeometry(size[0], size[1]));
    const uniforms = {
      map: { value: null }, hasMap: { value: 0 }, feather: { value: 0.32 }, opacity: { value: 1 }, voidColor: { value: VOID },
      uvScale: { value: shape === 'circle' ? new THREE.Vector2(9 / 16, 1) : new THREE.Vector2(1, 1) }, time: { value: 0 }
    };
    const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = 'V80_VAULT_PORTAL_' + clip.id;
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.rotation.set(rotX, rotY, 0, 'YXZ');
    mesh.renderOrder = 2;
    parent.add(mesh);
    mesh.updateWorldMatrix(true, false);
    const wp = mesh.getWorldPosition(new THREE.Vector3());
    const radius = shape === 'circle' ? size[0] : Math.hypot(size[0], size[1]) / 2;
    const p = {
      clip, mesh, mat, uniforms, radius, shape, size, worldPos: wp, sphere: new THREE.Sphere(wp.clone(), radius),
      poster: null, posterState: 'none', video: null, videoTex: null, active: false, inactiveFor: 0, lastDist: Infinity
    };
    const inside = parent === root && insideSpawnBox(wp.x, wp.z);
    if (inside) stats.placedInsideSpawnBox++;
    stats.placements.push({
      id: clip.id, group: clip.group, skinDir: clip.dir, vid: clip.vid, look: clip.look, shape, size,
      world: wp.toArray().map((v) => +v.toFixed(2)), frame: parent === root ? 'scene' : parent.name, insideSpawnBox: inside,
      holoUrl: `${VAULT_ORIGIN}/vault-skins-495/${clip.dir}/holo_preview.webm`
    });
    portals.push(p);
    stats.portals = portals.length;
    return p;
  }
  const byId = Object.fromEntries(V80_PORTAL_CLIPS.map((c) => [c.id, c]));

  // ---- World A: Sapphire Supertall T1 (x 0, z 410; 40 m footprint; lobby 0–12 m) ----
  const T1 = { x: 0, z: 410, hw: 19.5, lobbyH: 12 };
  makePortal(byId['OCULUS-1'], 'circle', [3.0], root, [T1.x - 6, T1.lobbyH - 1.0, T1.z + 2], 0, Math.PI / 2);
  makePortal(byId['OCULUS-2'], 'circle', [3.0], root, [T1.x + 6, T1.lobbyH - 1.0, T1.z + 2], 0, Math.PI / 2);
  const backZ = T1.z + T1.hw - 0.75;
  makePortal(byId['LOBBY-1'], 'rect', [7.6, 4.28], root, [T1.x - 10, 6.2, backZ], Math.PI);
  makePortal(byId['LOBBY-2'], 'rect', [7.6, 4.28], root, [T1.x, 6.2, backZ], Math.PI);
  makePortal(byId['LOBBY-3'], 'rect', [7.6, 4.28], root, [T1.x + 10, 6.2, backZ], Math.PI);
  makePortal(byId['LOBBY-4'], 'rect', [7.6, 4.28], root, [T1.x - T1.hw + 0.75, 6.2, T1.z + 6], Math.PI / 2);
  makePortal(byId['LOBBY-5'], 'rect', [7.6, 4.28], root, [T1.x + T1.hw - 0.75, 6.2, T1.z + 6], -Math.PI / 2);
  // glass elevator shaft at x 13, z 387.4 (in front of the T1 facade at z 390): panels on the facade behind the shaft
  const facadeZ = T1.z - 20 - 0.35;
  makePortal(byId['ELEV-1'], 'rect', [7.2, 4.05], root, [13, 42, facadeZ], Math.PI);
  makePortal(byId['ELEV-2'], 'rect', [7.2, 4.05], root, [13, 112, facadeZ], Math.PI);
  makePortal(byId['ELEV-3'], 'rect', [7.2, 4.05], root, [13, 196, facadeZ], Math.PI);

  // ---- D07 subsea coral aquarium (worldCenter −840, 0, 420; B1 coral tunnel −18 m, B2 submarine dock −48 m) ----
  makePortal(byId['CORAL-1'], 'circle', [3.2], root, [-840 + 9.5, -18 + 3.4, 420], Math.PI / 2);
  makePortal(byId['CORAL-2'], 'circle', [3.2], root, [-840 - 9.5, -48 + 3.4, 420], -Math.PI / 2);

  // ---- Orbital Habitat Ark promenade portholes (attached to the station frame once World B has built it) ----
  const orbitalPending = V80_PORTAL_CLIPS.filter((c) => c.group === 'orbitalEarthView');
  let orbitalTries = 0;
  function tryAttachOrbital() {
    if (stats.orbitalAttached) return true;
    const station = scene.getObjectByName('PROVADIA_ORBITAL_HABITAT_ARK');
    if (!station) return false;
    station.updateWorldMatrix(true, false);
    orbitalPending.forEach((clip, i) => {
      const a = Math.PI / 4 + i * (Math.PI / 2);
      const r = 92.7;
      makePortal(clip, 'circle', [3.0], station, [Math.cos(a) * r, 46.5, Math.sin(a) * r], Math.atan2(Math.cos(a), Math.sin(a)));
    });
    stats.orbitalAttached = true;
    return true;
  }
  tryAttachOrbital();

  // ---- streaming: lazy posters, budgeted video decoders, frustum + distance culling ----
  const texLoader = new THREE.TextureLoader();
  texLoader.setCrossOrigin('anonymous');
  function ensurePoster(p) {
    if (p.posterState !== 'none') return;
    p.posterState = 'loading';
    stats.postersRequested++;
    texLoader.load(`${VAULT_ORIGIN}/vault-skins-495/${p.clip.dir}/frames/f_28.webp`, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.generateMipmaps = false;
      tex.minFilter = THREE.LinearFilter;
      p.poster = tex; p.posterState = 'ready'; stats.postersLoaded++;
      if (!p.active || !p.videoTex) { p.uniforms.map.value = tex; p.uniforms.hasMap.value = 1; }
    }, undefined, () => { p.posterState = 'error'; stats.posterErrors++; });
  }
  function startVideo(p) {
    if (!p.video) {
      const v = document.createElement('video');
      v.crossOrigin = 'anonymous';
      v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
      v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
      v.addEventListener('error', () => { stats.videoErrors++; });
      v.src = `${VAULT_ORIGIN}/vault-skins-495/${p.clip.dir}/holo_preview.webm`;
      const vt = new THREE.VideoTexture(v);
      vt.colorSpace = THREE.SRGBColorSpace;
      vt.generateMipmaps = false;
      vt.minFilter = THREE.LinearFilter;
      p.video = v; p.videoTex = vt; stats.videosCreated++;
      v.addEventListener('playing', () => { if (p.active) { p.uniforms.map.value = vt; p.uniforms.hasMap.value = 1; } }, { once: false });
    }
    p.active = true; p.inactiveFor = 0;
    const pr = p.video.play();
    if (pr && pr.catch) pr.catch(() => { stats.playErrors++; });
  }
  function pauseVideo(p) {
    if (!p.video) { p.active = false; return; }
    if (p.active) { try { p.video.pause(); } catch (_) {} }
    p.active = false;
    if (p.poster) p.uniforms.map.value = p.poster; else { p.uniforms.map.value = null; p.uniforms.hasMap.value = 0; }
  }
  function releaseVideo(p) {
    if (!p.video) return;
    try { p.video.pause(); p.video.removeAttribute('src'); p.video.load(); } catch (_) {}
    if (p.videoTex) p.videoTex.dispose();
    p.video = null; p.videoTex = null; stats.videosReleased++;
  }

  const frustum = new THREE.Frustum();
  const projView = new THREE.Matrix4();
  const camPos = new THREE.Vector3();
  let acc = 0, tAll = 0;
  function schedule(dt) {
    camera.updateMatrixWorld();
    projView.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    frustum.setFromProjectionMatrix(projView);
    camera.getWorldPosition(camPos);
    const candidates = [];
    for (const p of portals) {
      p.mesh.getWorldPosition(p.worldPos);
      p.sphere.center.copy(p.worldPos);
      const d = p.worldPos.distanceTo(camPos);
      p.lastDist = d;
      if (d < POSTER_DIST) ensurePoster(p);
      const visible = frustum.intersectsSphere(p.sphere);
      p.mesh.visible = d < POSTER_DIST * 1.6;
      if (visible && d < ACTIVE_DIST + p.radius) candidates.push(p);
    }
    candidates.sort((a, b) => a.lastDist - b.lastDist);
    const chosen = new Set(candidates.slice(0, MAX_DECODING));
    let decoding = 0;
    for (const p of portals) {
      if (chosen.has(p)) { if (!p.active) startVideo(p); decoding++; }
      else {
        if (p.active) pauseVideo(p);
        if (p.video) { p.inactiveFor += dt; if (p.inactiveFor > RELEASE_S) releaseVideo(p); }
      }
    }
    stats.decodingNow = decoding;
    stats.peakDecoding = Math.max(stats.peakDecoding, decoding);
  }

  function update(dt) {
    if (!(dt > 0)) dt = 1 / 60;
    tAll += dt; acc += dt;
    if (!stats.orbitalAttached && orbitalTries < 120 && acc >= 0.25) { orbitalTries++; tryAttachOrbital(); }
    if (acc >= 0.25) { const step = acc; acc = 0; try { schedule(step); } catch (e) { if (stats.errors.length < 5) stats.errors.push(String(e && e.message || e)); } }
    for (const p of portals) if (!p.uniforms.hasMap.value && p.mesh.visible) p.uniforms.time.value = tAll;
  }

  function dispose() {
    for (const p of portals) { releaseVideo(p); if (p.poster) p.poster.dispose(); p.mat.dispose(); p.mesh.removeFromParent(); }
    Object.values(geoCache).forEach((g) => g.dispose());
    scene.remove(root);
  }

  // Camera presets for proofs / guided tours (read-only camera override; release() restores normal control).
  const shots = {
    lobby() { window.__v79CameraOverride = { pos: [0, 4.2, 396], look: [0, 7.0, 428], showPlayer: false }; return true; },
    oculus() { window.__v79CameraOverride = { pos: [0, 1.8, 398], look: [0, 11, 414], showPlayer: false }; return true; },
    elevator() { window.__v79CameraOverride = { pos: [13, 44, 380], look: [13, 42, 390], showPlayer: false }; return true; },
    coral() { window.__v79CameraOverride = { pos: [-840 + 1, -18 + 3.0, 420 + 2], look: [-840 + 9.5, -18 + 3.4, 420], showPlayer: false }; return true; },
    release() { window.__v79CameraOverride = null; return true; }
  };

  const api = {
    version: V80_VAULT_PORTALS_VERSION, clips: V80_PORTAL_CLIPS, shots, update, dispose,
    portals: () => portals.map((p) => ({ id: p.clip.id, dir: p.clip.dir, active: p.active, poster: p.posterState, dist: +p.lastDist.toFixed(1),
      video: p.video ? { paused: p.video.paused, readyState: p.video.readyState, currentTime: +p.video.currentTime.toFixed(2), videoWidth: p.video.videoWidth } : null, showing: p.uniforms.map.value === p.videoTex && p.videoTex ? 'video' : (p.uniforms.hasMap.value ? 'poster' : 'void-shimmer') })),
    stats() { return { ...stats, mountMs: stats.mountMs, placements: stats.placements.slice() }; }
  };
  stats.mountMs = Math.round(performance.now() - t0);
  if (ctx.v80) ctx.v80.vaultPortals = api;
  return api;
}

export default mount;
