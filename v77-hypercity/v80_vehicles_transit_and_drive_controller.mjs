// /v77-hypercity/v80_vehicles_transit_and_drive_controller.mjs
// PROVADIA v80 — WORLD B: Vehicles, Transit & Unified Walk/Drive/Ride controller.
// • GP-01 v80 Sovereign Grand Prix circuit (PBR racing asphalt w/ normal+roughness maps, rubbered racing line,
//   beveled red-white-gold apex kerbs, glass-and-brass barriers, start gantry, paddock pavilion, grandstand)
// • Overhead refractive-glass 420 km/h maglev viaduct tube on marble-gold pylons (GP-01 Paddock ⇄ Orbital Starport)
// • Articulated panoramic city shuttle bus on a scheduled 6-stop loop (Grand Boulevard N, District 13, Orbital Starport,
//   GP-01 Paddock, W15 Agents' Plaza, High-Rise Plaza) — walk the aisle, sit, ride, exit
// • Drivable first-party GLB cars (GT coupe, limousine sedan, GP-01 open-wheel): bicycle-model steering/throttle physics,
//   spinning/steering wheel nodes, cockpit ↔ 360° chase camera; AI GP-01 cars lap the racing line
// • Live telemetry from the real Automotive/Rail flagship solvers (SW-235 maglev, SW-231 EV) via POST /api/all-softwares/execute
// • Vehicle deed previews → Regime B 2-rail only (PROVADIA Coin / Chain 777111)
// Everything sits far outside the Section-12 spawn box (x∈[-180,180], z∈[-165,160]); spawn vista untouched.
// Peaceful civilian vehicles only. A PROVADIA Production.
import {
  initCore, getCore, tick, addZone, addInteractable, enterZone, releaseControl, startDrive, endDrive, startRide,
  setCinematic, clearCinematic, setDeedContext, setSkip, setTelemetry, setHudMode, loadGLB, cloneGLB, findNodes, vehicleExtras,
  runSolver, fmt, openRegimeBDeed, canvasTexture, normalTextureFromHeight, fbm, hash, mat, getEnvMap, playerWorld
} from './v80_world_b_walk_drive_ride_core.mjs';

const GLB = '/assets/vehicles_glb/';
const FILES = {
  gt: 'provadia_aurelian_gt_coupe_v80.glb', sedan: 'provadia_sovereign_luxury_sedan_v80.glb', gp01: 'provadia_gp01_open_wheel_race_car_v80.glb',
  bus: 'provadia_articulated_panoramic_city_bus_v80.glb', maglev: 'provadia_maglev_firstclass_carriage_v80.glb'
};
export const V80_WORLD_B_LAYOUT = Object.freeze({
  spawnBox: { x: [-180, 180], z: [-165, 160] },
  circuitCenter: [0, 0, 1160], paddock: { x: [-220, 220], z: [884, 978] },
  maglev: { z: 905, y: 13.8, stations: { GP01_PADDOCK: 0, ORBITAL_STARPORT: 7000 } },
  starport: { pad: [7000, 0, 1100] }
});

export async function mount(ctx) {
  const THREE = ctx.THREE; const { scene, camera, renderer } = ctx;
  const core = initCore(ctx);
  const turbo = core.turbo;
  const root = new THREE.Group(); root.name = 'V80_WORLD_B_TRANSIT_QUARTER'; scene.add(root);
  const cullables = []; // {obj, center:Vector3, radius}
  const T0 = performance.now();
  const stats = { timings: {}, meshes: 0, glbLoaded: 0, glbErrors: [], aiCars: 0, solverCalls: 0, built: false };
  const disposables = [];
  const addCull = (obj, center, radius, extra = 0) => { cullables.push({ obj, center: center.clone(), radius, extra }); };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  stats.timings.init = Math.round(performance.now() - T0); getEnvMap(); stats.timings.env = Math.round(performance.now() - T0);
  // ---------------------------------------------------------------- materials & textures
  const asphaltMap = canvasTexture('v80-asphalt', 256, (g, s) => {
    const img = g.createImageData(s, s);
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
      const n = fbm(x / 3, y / 3, 2) * 0.5 + hash(x, y) * 0.5; const agg = hash(x * 3.1, y * 1.7) > 0.965 ? 40 : 0;
      const v = 34 + n * 30 + agg; const o = (y * s + x) * 4; img.data[o] = v; img.data[o + 1] = v; img.data[o + 2] = v + 4; img.data[o + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  }, { repeat: [4, 2] });
  const asphaltNormal = normalTextureFromHeight('v80-asphalt-n', 128, (x, y) => fbm(x * 20, y * 20, 2) * 0.6 + hash(Math.floor(x * 256), Math.floor(y * 256)) * 0.4, 3.0);
  asphaltNormal.repeat.set(8, 4);
  const asphaltRough = canvasTexture('v80-asphalt-r', 128, (g, s) => {
    const img = g.createImageData(s, s);
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const v = 205 + fbm(x / 5, y / 5, 2) * 50; const o = (y * s + x) * 4; img.data[o] = v; img.data[o + 1] = v; img.data[o + 2] = v; img.data[o + 3] = 255; }
    g.putImageData(img, 0, 0);
  }, { srgb: false, repeat: [8, 4] });
  const asphaltMat = new THREE.MeshStandardMaterial({ map: asphaltMap, normalMap: asphaltNormal, normalScale: new THREE.Vector2(0.7, 0.7), roughnessMap: asphaltRough, roughness: 1.0, metalness: 0.0, color: 0x9c9ca2 });
  const roadMat = new THREE.MeshStandardMaterial({ map: asphaltMap, normalMap: asphaltNormal, roughnessMap: asphaltRough, roughness: 1.0, color: 0x9a9aa0 });
  const lineTex = canvasTexture('v80-racingline', 64, (g, s) => { const grd = g.createLinearGradient(0, 0, s, 0); grd.addColorStop(0, 'rgba(0,0,0,0)'); grd.addColorStop(0.3, 'rgba(0,0,0,0.75)'); grd.addColorStop(0.7, 'rgba(0,0,0,0.75)'); grd.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = grd; g.fillRect(0, 0, s, s); }, { srgb: true });
  const racingLineMat = new THREE.MeshStandardMaterial({ map: lineTex, transparent: true, color: 0x111111, roughness: 0.55, metalness: 0.0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const kerbTex = canvasTexture('v80-kerb', 256, (g, s) => {
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f4f1ea' : '#c8102e'; g.fillRect(0, (i * s) / 8, s, s / 8); }
    g.fillStyle = '#e9b949'; for (let i = 0; i < 8; i++) g.fillRect(0, (i * s) / 8, s, 5);
  }, { repeat: [1, 1] });
  const kerbMat = new THREE.MeshStandardMaterial({ map: kerbTex, roughness: 0.45, metalness: 0.1, envMap: getEnvMap() });
  const edgeLineMat = new THREE.MeshStandardMaterial({ color: 0xf2efe6, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  const runoffMat = new THREE.MeshStandardMaterial({ map: asphaltMap, color: 0x8c8a86, roughness: 0.95 });
  const grassTex = canvasTexture('v80-grass', 256, (g, s) => {
    const img = g.createImageData(s, s);
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const stripe = ((Math.floor(x / 64)) % 2) ? 10 : -6; const n = fbm(x / 8, y / 8, 2) * 26 + hash(x, y) * 14; const o = (y * s + x) * 4; img.data[o] = 58 + n * 0.5 + stripe; img.data[o + 1] = 104 + n + stripe; img.data[o + 2] = 44 + n * 0.3; img.data[o + 3] = 255; }
    g.putImageData(img, 0, 0);
  }, { repeat: [1, 1] });
  stats.timings.ownTex = Math.round(performance.now() - T0);
  const _tm = (n, f) => { const t = performance.now(); const r = f(); stats.timings['mat_' + n] = Math.round(performance.now() - t); return r; };
  const goldMat = _tm('gold', () => mat('gold')), brushedGold = _tm('bgold', () => mat('brushedGold')), marbleMat = _tm('marble', () => mat('marble')), obsidianMat = _tm('obsidian', () => mat('obsidian')), glassMat = _tm('glass', () => mat('glass'));
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xc9a050, metalness: 1, roughness: 0.3, envMap: getEnvMap() });
  const barrierGlass = new THREE.MeshPhysicalMaterial({ color: 0xd8f3ff, transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false, envMap: getEnvMap() });
  const viaductGlass = new THREE.MeshPhysicalMaterial({ color: 0xb8e4ff, transparent: true, opacity: 0.24, roughness: 0.03, metalness: 0.0, ior: 1.52, clearcoat: 1, clearcoatRoughness: 0.02, iridescence: turbo ? 0 : 0.35, iridescenceIOR: 1.3, side: THREE.DoubleSide, depthWrite: false, envMap: getEnvMap(), envMapIntensity: 1.4 });

  stats.timings.tex = Math.round(performance.now() - T0);
  // ---------------------------------------------------------------- ribbon helpers
  function sampleLoop(points, n, closed = true) {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => V(p[0], 0, p[1])), closed, 'centripetal');
    const P = curve.getSpacedPoints(n); if (closed) P.pop();
    const N = P.length; const T = [], L = [], S = [0], H = [];
    for (let i = 0; i < N; i++) {
      const a = P[closed ? (i - 1 + N) % N : Math.max(0, i - 1)], b = P[closed ? (i + 1) % N : Math.min(N - 1, i + 1)];
      const t = b.clone().sub(a).setY(0).normalize(); T.push(t); L.push(V(t.z, 0, -t.x)); H.push(Math.atan2(t.x, t.z));
      if (i > 0) S.push(S[i - 1] + P[i].distanceTo(P[i - 1]));
    }
    const total = S[N - 1] + (closed ? P[N - 1].distanceTo(P[0]) : 0);
    const K = new Array(N).fill(0);
    for (let i = 0; i < N; i++) {
      const i0 = closed ? (i - 2 + N) % N : Math.max(0, i - 2), i1 = closed ? (i + 2) % N : Math.min(N - 1, i + 2);
      let dh = H[i1] - H[i0]; while (dh > Math.PI) dh -= 2 * Math.PI; while (dh < -Math.PI) dh += 2 * Math.PI;
      const ds = closed ? ((S[i1] - S[i0] + total) % total) || 1 : (S[i1] - S[i0]) || 1; K[i] = dh / ds;
    }
    return { curve, P, T, L, S, K, N, total, closed };
  }
  // strip between lateral offsets (functions of i) with heights
  function strip(trk, offA, offB, yA, yB, material, { i0 = 0, i1 = null, vScale = 0.1, uvAcross = [0, 1], name = '' } = {}) {
    const N = trk.N; const end = i1 === null ? (trk.closed ? N : N - 1) : i1;
    const pos = [], uv = [], idx = [];
    for (let k = i0; k <= end; k++) {
      const i = k % N; const p = trk.P[i], l = trk.L[i];
      const oa = typeof offA === 'function' ? offA(i) : offA, ob = typeof offB === 'function' ? offB(i) : offB;
      const ya = typeof yA === 'function' ? yA(i) : yA, yb = typeof yB === 'function' ? yB(i) : yB;
      pos.push(p.x + l.x * oa, ya, p.z + l.z * oa, p.x + l.x * ob, yb, p.z + l.z * ob);
      const sv = (k >= N ? trk.total + trk.S[i] : trk.S[i]) * vScale; uv.push(uvAcross[0], sv, uvAcross[1], sv);
      if (k > i0) { const a = (k - i0 - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    g.computeVertexNormals();
    // ensure up-facing normals for horizontal strips
    const nrm = g.attributes.normal; let up = 0; for (let i = 0; i < nrm.count; i++) up += nrm.getY(i);
    if (up < 0 && Math.abs(yA - yB || 0) < 0.5) { g.setIndex(idx.map((v, j) => idx[j - (j % 3) + [0, 2, 1][j % 3]])); g.computeVertexNormals(); }
    const m = new THREE.Mesh(g, material); m.name = name; m.receiveShadow = true; stats.meshes++; disposables.push(g);
    return m;
  }
  function chunked(trk, chunk, builder) { // build per-chunk meshes for frustum/distance culling
    const N = trk.N; const out = [];
    for (let i0 = 0; i0 < (trk.closed ? N : N - 1); i0 += chunk) { const i1 = Math.min(i0 + chunk, trk.closed ? N : N - 1); out.push(...builder(i0, i1)); }
    return out;
  }

  // ---------------------------------------------------------------- ground
  const ground = new THREE.Group(); ground.name = 'V80_QUARTER_GROUND'; root.add(ground);
  function groundRect(x0, x1, z0, z1, matl, y = -0.03) {
    const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, 1, 1); g.rotateX(-Math.PI / 2);
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (x1 - x0) / 24, uv.getY(i) * (z1 - z0) / 24);
    const m = new THREE.Mesh(g, matl); m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); m.receiveShadow = true; ground.add(m); disposables.push(g); stats.meshes++;
    return m;
  }
  const lawnMat = new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.95, color: 0xb9bfae });
  groundRect(-800, 1000, 760, 1500, lawnMat);
  groundRect(1000, 7600, -400, 1500, lawnMat);
  const plazaMat = new THREE.MeshStandardMaterial({ map: canvasTexture('v80-plaza', 256, (g, s) => { g.fillStyle = '#e9e2d4'; g.fillRect(0, 0, s, s); g.strokeStyle = 'rgba(176,141,72,0.85)'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * s / 4, 0); g.lineTo(i * s / 4, s); g.stroke(); g.beginPath(); g.moveTo(0, i * s / 4); g.lineTo(s, i * s / 4); g.stroke(); } const img = g.getImageData(0, 0, s, s); for (let i = 0; i < img.data.length; i += 4) { const n = (hash(i, i * 0.37) - 0.5) * 10; img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n; } g.putImageData(img, 0, 0); }), roughness: 0.4, metalness: 0.05, envMap: getEnvMap(), envMapIntensity: 0.5 });
  groundRect(-230, 230, 884, 962, plazaMat, -0.005);
  groundRect(-230, 230, 962, 979, asphaltMat, 0.0);

  stats.timings.ground = Math.round(performance.now() - T0);
  // ---------------------------------------------------------------- GP-01 v80 circuit
  const CIRCUIT_PTS = [[-300, 985], [0, 985], [300, 985], [385, 1012], [420, 1085], [362, 1160], [420, 1240], [405, 1330], [300, 1352], [120, 1318], [0, 1300], [-200, 1340], [-262, 1300], [-322, 1332], [-405, 1252], [-412, 1100], [-362, 1010]];
  const trk = sampleLoop(CIRCUIT_PTS, 1400, true);
  // smoothed curvature -> racing line offset
  const ks = trk.K.map((_, i) => { let s = 0, w = 0; for (let j = -22; j <= 22; j++) { const kk = trk.K[(i + j + trk.N) % trk.N]; const ww = Math.exp(-(j * j) / 160); s += kk * ww; w += ww; } return s / w; });
  const HALF = 7.0;
  const lineOff = ks.map((k) => Math.max(-1, Math.min(1, k * 70)) * 4.6);
  const circuit = new THREE.Group(); circuit.name = 'V80_GP01_SOVEREIGN_GRAND_PRIX_CIRCUIT'; root.add(circuit);
  chunked(trk, 140, (i0, i1) => {
    const ms = [
      strip(trk, -HALF, HALF, 0.02, 0.02, asphaltMat, { i0, i1, vScale: 1 / 14, name: 'GP01_RACING_ASPHALT' }),
      strip(trk, (i) => lineOff[i] - 1.7, (i) => lineOff[i] + 1.7, 0.035, 0.035, racingLineMat, { i0, i1, vScale: 1 / 20, name: 'GP01_RUBBERED_RACING_LINE' }),
      strip(trk, HALF - 0.35, HALF - 0.15, 0.03, 0.03, edgeLineMat, { i0, i1 }), strip(trk, -HALF + 0.15, -HALF + 0.35, 0.03, 0.03, edgeLineMat, { i0, i1 }),
      strip(trk, HALF, 12.5, 0.01, 0.01, runoffMat, { i0, i1 }), strip(trk, -12.5, -HALF, 0.01, 0.01, runoffMat, { i0, i1 })
    ];
    const c = trk.P[Math.floor((i0 + i1) / 2) % trk.N];
    const grp = new THREE.Group(); ms.forEach((m) => grp.add(m)); circuit.add(grp); addCull(grp, c, 260);
    return ms;
  });
  stats.timings.asphalt = Math.round(performance.now() - T0);
  // beveled apex kerbs where corner radius < 160 m (inside & outside)
  {
    let i = 0; const N = trk.N;
    while (i < N) {
      if (Math.abs(ks[i]) > 1 / 160) {
        let j = i; while (j < N + i && Math.abs(ks[j % N]) > 1 / 160) j++;
        const i0 = Math.max(0, i - 6), i1 = Math.min(j + 6, N + N - 1);
        for (const side of [1, -1]) {
          const o0 = side * HALF, o1 = side * (HALF + 0.55), o2 = side * (HALF + 1.5);
          const a = strip(trk, o0, o1, 0.03, 0.1, kerbMat, { i0, i1, vScale: 1 / 6, uvAcross: [0, 0.5], name: 'GP01_APEX_KERB_BEVEL' });
          const b = strip(trk, o1, o2, 0.1, 0.035, kerbMat, { i0, i1, vScale: 1 / 6, uvAcross: [0.5, 1], name: 'GP01_APEX_KERB_BEVEL' });
          const grp = new THREE.Group(); grp.add(a, b); circuit.add(grp); addCull(grp, trk.P[Math.floor((i0 + i1) / 2) % N], 200);
        }
        i = j + 1;
      } else i++;
    }
  }
  stats.timings.kerbs = Math.round(performance.now() - T0);
  // glass-and-brass barriers (both sides) — gap on the paddock side of the main straight
  const pitGap = (i) => { const p = trk.P[i]; return p.z < 1000 && p.x > -230 && p.x < 230; };
  {
    const N = trk.N; const BAR = 15.0;
    for (const side of [1, -1]) {
      chunked(trk, 140, (i0, i1) => {
        const segs = []; let s0 = null;
        for (let k = i0; k <= i1; k++) { const skip = side > 0 && pitGap(k % N); if (!skip && s0 === null) s0 = k; if ((skip || k === i1) && s0 !== null) { if (k - s0 > 1) segs.push([s0, skip ? k - 1 : k]); s0 = null; } }
        const grp = new THREE.Group();
        for (const [a, b] of segs) {
          const gpan = strip(trk, side * BAR, side * BAR, 0.15, 1.35, barrierGlass, { i0: a, i1: b, vScale: 0.1, name: 'GP01_GLASS_BARRIER' });
          gpan.material.side = THREE.DoubleSide; grp.add(gpan);
          const railPts = []; for (let k = a; k <= b; k += 2) { const p = trk.P[k % N], l = trk.L[k % N]; railPts.push(V(p.x + l.x * side * BAR, 1.38, p.z + l.z * side * BAR)); }
          if (railPts.length > 1) { const rc = new THREE.CatmullRomCurve3(railPts); const tg = new THREE.TubeGeometry(rc, railPts.length * 2, 0.06, 6, false); grp.add(new THREE.Mesh(tg, brassMat)); disposables.push(tg); const bg = new THREE.TubeGeometry(rc, railPts.length * 2, 0.045, 6, false); const bm = new THREE.Mesh(bg, brassMat); bm.position.y = -1.25; grp.add(bm); disposables.push(bg); }
          const postG = new THREE.CylinderGeometry(0.05, 0.06, 1.4, 8); disposables.push(postG);
          const cnt = Math.ceil((b - a) / 3); const inst = new THREE.InstancedMesh(postG, brassMat, cnt); const mtx = new THREE.Matrix4(); let c = 0;
          for (let k = a; k <= b && c < cnt; k += 3) { const p = trk.P[k % N], l = trk.L[k % N]; mtx.makeTranslation(p.x + l.x * side * BAR, 0.7, p.z + l.z * side * BAR); inst.setMatrixAt(c++, mtx); }
          inst.count = c; inst.computeBoundingSphere(); grp.add(inst);
        }
        circuit.add(grp); addCull(grp, trk.P[Math.floor((i0 + i1) / 2) % N], 260);
        return [];
      });
    }
  }
  stats.timings.barriers = Math.round(performance.now() - T0);
  // start/finish line + grid boxes + marble-gold start gantry
  {
    const startIdx = trk.P.reduce((bi, p, i) => (Math.abs(p.x) + Math.abs(p.z - 985) < Math.abs(trk.P[bi].x) + Math.abs(trk.P[bi].z - 985) ? i : bi), 0);
    const chk = canvasTexture('v80-chequer', 128, (g, s) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 2; x++) { g.fillStyle = (x + y) % 2 ? '#f4f1ea' : '#111'; g.fillRect(x * s / 2, y * s / 8, s / 2, s / 8); } });
    const sl = new THREE.Mesh(new THREE.PlaneGeometry(1.6, HALF * 2), new THREE.MeshStandardMaterial({ map: chk, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -3 }));
    sl.rotation.x = -Math.PI / 2; sl.position.copy(trk.P[startIdx]).setY(0.04); sl.rotation.z = Math.atan2(trk.T[startIdx].x, trk.T[startIdx].z) + Math.PI / 2; circuit.add(sl);
    const gantry = new THREE.Group(); gantry.name = 'GP01_MARBLE_GOLD_START_GANTRY';
    const colG = new THREE.LatheGeometry([V(1.3, 0, 0), V(1.25, 0.6, 0), V(0.95, 0.9, 0), V(0.9, 9.5, 0), V(1.2, 10, 0), V(1.25, 10.6, 0), V(0.0, 10.6, 0)].map((v) => new THREE.Vector2(v.x, v.y)), 24);
    for (const s of [1, -1]) { const c = new THREE.Mesh(colG, marbleMat); c.position.set(0, 0, s * (HALF + 3)); gantry.add(c); const cap = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.12, 8, 24), goldMat); cap.rotation.x = Math.PI / 2; cap.position.set(0, 9.6, s * (HALF + 3)); gantry.add(cap); }
    const beam = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.2, HALF * 2 + 8), obsidianMat); beam.position.y = 11.6; gantry.add(beam);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.16, HALF * 2 + 8.2), goldMat); trim.position.y = 10.5; gantry.add(trim); const trim2 = trim.clone(); trim2.position.y = 12.7; gantry.add(trim2);
    const signTex = canvasTexture('v80-gp-sign', 1024, (g, s) => { g.fillStyle = '#07090f'; g.fillRect(0, 0, s, s); g.fillStyle = '#f5c85b'; g.font = 'bold 150px Georgia, serif'; g.textAlign = 'center'; g.fillText('PROVADIA GP-01', s / 2, s * 0.42); g.font = '64px Georgia, serif'; g.fillStyle = '#f4efe2'; g.fillText('SOVEREIGN GRAND PRIX · v80', s / 2, s * 0.6); g.fillStyle = '#c8102e'; g.fillRect(s * 0.1, s * 0.7, s * 0.8, 10); });
    signTex.repeat.set(1, 0.32); signTex.offset.set(0, 0.36);
    for (const s of [1, -1]) { const sign = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2 + 6, 1.8), new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.55, roughness: 0.4 })); sign.position.set(s * 0.72, 11.6, 0); sign.rotation.y = s * Math.PI / 2; gantry.add(sign); }
    gantry.position.copy(trk.P[startIdx]); gantry.rotation.y = Math.atan2(trk.T[startIdx].x, trk.T[startIdx].z) - Math.PI / 2 + Math.PI / 2; gantry.rotation.y = Math.atan2(trk.L[startIdx].x, trk.L[startIdx].z) + Math.PI / 2;
    circuit.add(gantry); addCull(gantry, gantry.position, 40);
  }
  // paddock pavilion (obsidian marble + gold fins + glass) and grandstand (inside of main straight)
  {
    const pav = new THREE.Group(); pav.name = 'GP01_PADDOCK_PAVILION';
    const base = new THREE.Mesh(new THREE.BoxGeometry(360, 0.6, 26), marbleMat); base.position.set(0, 0.3, 948); pav.add(base);
    const body = new THREE.Mesh(new THREE.BoxGeometry(340, 7.5, 18), obsidianMat); body.position.set(0, 4.35, 945); pav.add(body);
    const upper = new THREE.Mesh(new THREE.BoxGeometry(320, 6, 20), glassMat); upper.position.set(0, 11.1, 946); pav.add(upper);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(350, 0.8, 30), marbleMat); roof.position.set(0, 14.5, 948); pav.add(roof);
    const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(352, 0.25, 30.4), goldMat); roofTrim.position.set(0, 14.0, 948); pav.add(roofTrim);
    const finG = new THREE.BoxGeometry(0.16, 13.5, 0.7); const fins = new THREE.InstancedMesh(finG, brushedGold, 58); const m4 = new THREE.Matrix4();
    for (let i = 0; i < 58; i++) { m4.makeTranslation(-171 + i * 6, 7.3, 956.4); fins.setMatrixAt(i, m4); } fins.computeBoundingSphere(); pav.add(fins);
    // garage openings (lit bays)
    const bayMat = new THREE.MeshStandardMaterial({ color: 0x1c1d22, emissive: 0xffe2a8, emissiveIntensity: 0.35, roughness: 0.5 });
    for (let i = 0; i < 12; i++) { const bay = new THREE.Mesh(new THREE.PlaneGeometry(18, 5.2), bayMat); bay.position.set(-154 + i * 28, 3.2, 954.02); pav.add(bay); }
    const pitWall = new THREE.Mesh(new THREE.BoxGeometry(420, 1.1, 0.8), marbleMat); pitWall.position.set(0, 0.55, 977.6); pav.add(pitWall);
    const pitTrim = new THREE.Mesh(new THREE.BoxGeometry(420, 0.12, 0.9), goldMat); pitTrim.position.set(0, 1.12, 977.6); pav.add(pitTrim);
    // pit-wall gap for cars at x∈[-30,30]
    pitWall.scale.x = 1; pitWall.geometry = new THREE.BoxGeometry(420, 1.1, 0.8);
    circuit.add(pav); addCull(pav, V(0, 5, 948), 220);
    // grandstand: stepped extrusion + gold-framed glass canopy
    const shape = new THREE.Shape(); shape.moveTo(0, 0); for (let i = 0; i < 9; i++) { shape.lineTo(i * 1.6, i * 0.9 + 0.9); shape.lineTo((i + 1) * 1.6, i * 0.9 + 0.9); } shape.lineTo(9 * 1.6, 0); shape.lineTo(0, 0);
    const sg = new THREE.ExtrudeGeometry(shape, { depth: 240, bevelEnabled: false }); sg.rotateY(-Math.PI / 2); sg.translate(120, 0, 0);
    const stand = new THREE.Mesh(sg, marbleMat); stand.position.set(0, 0, 1004); pav.add(stand);
    const seatRows = new THREE.InstancedMesh(new THREE.BoxGeometry(238, 0.35, 0.5), new THREE.MeshStandardMaterial({ color: 0x7a0f1c, roughness: 0.6 }), 9);
    for (let i = 0; i < 9; i++) { m4.makeTranslation(0, i * 0.9 + 1.08, 1004 + i * 1.6 + 0.9); seatRows.setMatrixAt(i, m4); } seatRows.computeBoundingSphere(); pav.add(seatRows);
    const canopy = new THREE.Mesh(new THREE.CylinderGeometry(14, 14, 244, 32, 1, true, -0.2, 1.4), glassMat); canopy.rotation.z = Math.PI / 2; canopy.position.set(0, 6, 1013); pav.add(canopy);
    const ribG = new THREE.TorusGeometry(14, 0.12, 6, 28, 1.4); const ribs = new THREE.InstancedMesh(ribG, goldMat, 13);
    for (let i = 0; i < 13; i++) { const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2, -0.2)); m4.compose(V(-120 + i * 20, 6, 1013), q, V(1, 1, 1)); ribs.setMatrixAt(i, m4); } ribs.computeBoundingSphere(); pav.add(ribs);
  }

  stats.timings.pavilion = Math.round(performance.now() - T0);
  // ---------------------------------------------------------------- 420 km/h maglev glass viaduct (z=905, y=13.8)
  const MZ = 905, MY = 13.8, MX0 = 0, MX1 = 7000;
  const viaduct = new THREE.Group(); viaduct.name = 'V80_420KMH_REFRACTIVE_GLASS_MAGLEV_VIADUCT'; root.add(viaduct);
  {
    const colProfile = [[1.15, 0], [1.1, 0.5], [0.85, 0.75], [0.8, 3], [0.74, 9.8], [0.95, 10.4], [1.4, 11.0], [1.45, 11.6], [0, 11.6]].map(([r, y]) => new THREE.Vector2(r, y));
    const colG = new THREE.LatheGeometry(colProfile, turbo ? 10 : 18); disposables.push(colG);
    const capG = new THREE.TorusGeometry(1.05, 0.16, 8, turbo ? 12 : 24); capG.rotateX(Math.PI / 2); capG.translate(0, 10.2, 0); disposables.push(capG);
    const cradleG = new THREE.BoxGeometry(1.6, 0.9, 6.4); cradleG.translate(0, 12.15, 0); disposables.push(cradleG);
    const armG = new THREE.TorusGeometry(3.45, 0.14, 6, 24, Math.PI); armG.rotateY(Math.PI / 2); armG.rotateX(Math.PI); armG.translate(0, MY + 1.9, 0); disposables.push(armG);
    const tubeR = 3.3, tubeY = MY + 1.9;
    for (let cx = -100; cx < MX1 + 100; cx += 500) {
      const x0 = cx, x1 = Math.min(cx + 500, MX1 + 100);
      const chunk = new THREE.Group();
      const pylons = []; for (let x = Math.ceil(x0 / 50) * 50; x < x1; x += 50) { if (Math.abs(x - MX0) < 30 || Math.abs(x - MX1) < 30) continue; pylons.push(x); }
      const mk = (g, m) => { const im = new THREE.InstancedMesh(g, m, Math.max(1, pylons.length)); const m4 = new THREE.Matrix4(); pylons.forEach((x, i) => { m4.makeTranslation(x, 0, MZ); im.setMatrixAt(i, m4); }); im.count = pylons.length; im.computeBoundingSphere(); im.castShadow = !turbo; return im; };
      if (pylons.length) { chunk.add(mk(colG, marbleMat), mk(capG, goldMat), mk(cradleG, obsidianMat), mk(armG, goldMat)); }
      // guideway beam + gold rails
      const beam = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 1.2, 1.7), obsidianMat); beam.position.set((x0 + x1) / 2, MY - 0.6, MZ); chunk.add(beam);
      for (const s of [1, -1]) { const rail = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 0.16, 0.14), goldMat); rail.position.set((x0 + x1) / 2, MY + 0.02, MZ + s * 0.72); chunk.add(rail); }
      // refractive glass tube (skip inside station halls)
      const tx0 = Math.max(x0, MX0 + 32), tx1 = Math.min(x1, MX1 - 32);
      if (tx1 > tx0) {
        const tg = new THREE.CylinderGeometry(tubeR, tubeR, tx1 - tx0, turbo ? 20 : 40, 1, true); tg.rotateZ(Math.PI / 2); disposables.push(tg);
        const tube = new THREE.Mesh(tg, viaductGlass); tube.position.set((tx0 + tx1) / 2, tubeY, MZ); tube.renderOrder = 2; chunk.add(tube);
        const ribG = new THREE.TorusGeometry(tubeR + 0.04, 0.07, 6, turbo ? 16 : 32); ribG.rotateY(Math.PI / 2); disposables.push(ribG);
        const n = Math.floor((tx1 - tx0) / 25); const ribs = new THREE.InstancedMesh(ribG, goldMat, Math.max(1, n)); const m4 = new THREE.Matrix4();
        for (let i = 0; i < n; i++) { m4.makeTranslation(tx0 + 12.5 + i * 25, tubeY, MZ); ribs.setMatrixAt(i, m4); } ribs.count = n; ribs.computeBoundingSphere(); chunk.add(ribs);
      }
      viaduct.add(chunk); addCull(chunk, V((x0 + x1) / 2, 8, MZ), 280);
    }
    // stations
    const station = (x, name, sub) => {
      const g = new THREE.Group(); g.name = 'V80_MAGLEV_STATION_' + name.replace(/\W+/g, '_');
      const plat = new THREE.Mesh(new THREE.BoxGeometry(64, 1.0, 6.2), marbleMat); plat.position.set(x, MY + 0.52, MZ - 5.2); g.add(plat);
      const plat2 = plat.clone(); plat2.position.z = MZ + 5.2; g.add(plat2);
      const edge = new THREE.Mesh(new THREE.BoxGeometry(64, 0.06, 0.25), goldMat); edge.position.set(x, MY + 1.04, MZ - 2.2); g.add(edge); const edge2 = edge.clone(); edge2.position.z = MZ + 2.2; g.add(edge2);
      const colG2 = new THREE.CylinderGeometry(0.32, 0.38, MY + 9, 16); disposables.push(colG2);
      for (let i = -3; i <= 3; i++) for (const s of [1, -1]) { const c = new THREE.Mesh(colG2, i % 2 ? goldMat : marbleMat); c.position.set(x + i * 10, (MY + 9) / 2, MZ + s * 8.6); g.add(c); }
      const roof = new THREE.Mesh(new THREE.CylinderGeometry(11, 11, 70, 32, 1, true, -1.15, 2.3), glassMat); roof.rotation.z = Math.PI / 2; roof.rotation.x = 0; roof.position.set(x, MY + 2, MZ); g.add(roof);
      const roofRim = new THREE.Mesh(new THREE.BoxGeometry(70, 0.5, 0.5), goldMat); for (const s of [1, -1]) { const r = roofRim.clone(); r.position.set(x, MY + 2 + 11 * Math.cos(1.15), MZ + s * 11 * Math.sin(1.15)); g.add(r); }
      const stair = new THREE.Mesh(new THREE.BoxGeometry(4, 0.6, 26), marbleMat); stair.position.set(x + 26, MY / 2, MZ - 18); stair.rotation.x = Math.atan2(MY, 26); g.add(stair);
      const tower = new THREE.Mesh(new THREE.BoxGeometry(6, MY + 2, 6), obsidianMat); tower.position.set(x + 26, (MY + 2) / 2, MZ - 34); g.add(tower);
      const sTex = canvasTexture('v80-st-' + name, 512, (c, s) => { c.fillStyle = '#07090f'; c.fillRect(0, 0, s, s); c.fillStyle = '#f5c85b'; c.textAlign = 'center'; c.font = 'bold 54px Georgia, serif'; c.fillText(name, s / 2, s * 0.42); c.font = '32px Georgia, serif'; c.fillStyle = '#bfefff'; c.fillText(sub, s / 2, s * 0.58); });
      sTex.repeat.set(1, 0.36); sTex.offset.set(0, 0.32);
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(14, 5), new THREE.MeshStandardMaterial({ map: sTex, emissive: 0xffffff, emissiveMap: sTex, emissiveIntensity: 0.6 })); sign.position.set(x, MY + 6.5, MZ - 8.3); sign.rotation.y = Math.PI; g.add(sign);
      const sign2 = sign.clone(); sign2.position.z = MZ + 8.3; sign2.rotation.y = 0; g.add(sign2);
      viaduct.add(g); addCull(g, V(x, MY, MZ), 90);
      return g;
    };
    station(MX0, 'GP-01 PADDOCK', '420 km/h MAGLEV · PLATFORM 1');
    station(MX1, 'ORBITAL STARPORT', '420 km/h MAGLEV · PLATFORM 1');
  }

  stats.timings.viaduct = Math.round(performance.now() - T0);
  // ---------------------------------------------------------------- bus route (closed loop) + road + stops
  const BUS_STOPS = [
    { id: 'GRAND_BOULEVARD', name: 'Grand Boulevard North Terminal', at: [0, 240] },
    { id: 'DISTRICT_13', name: 'District 13 · Wall Street East Gate', at: [450, -140] },
    { id: 'ORBITAL_STARPORT', name: 'Orbital Starport', at: [6960, 870] },
    { id: 'GP01_PADDOCK', name: 'GP-01 Paddock', at: [60, 874] },
    { id: 'W15_AGENTS_PLAZA', name: "W15 Agents' Plaza", at: [-600, 430] },
    { id: 'HIGH_RISE_PLAZA', name: 'High-Rise Plaza', at: [-470, -190] }
  ];
  const ROUTE = [[0, 240], [300, 232], [450, -140], [700, -230], [1300, -110], [3500, 600], [6500, 860], [6960, 870], [7120, 880], [7000, 866], [3500, 868], [60, 874], [-160, 840], [-205, 760], [-232, 560], [-600, 430], [-640, 50], [-470, -190], [-330, 172]];
  const route = sampleLoop(ROUTE, 4400, true);
  const ROAD_HALF = 4.6;
  const roads = new THREE.Group(); roads.name = 'V80_PANORAMIC_BUS_ROUTE'; root.add(roads);
  chunked(route, 120, (i0, i1) => {
    const grp = new THREE.Group();
    grp.add(strip(route, -ROAD_HALF, ROAD_HALF, 0.025, 0.025, roadMat, { i0, i1, vScale: 1 / 12, name: 'BUS_ROUTE_ASPHALT' }));
    grp.add(strip(route, -0.12, 0.12, 0.035, 0.035, new THREE.MeshStandardMaterial({ color: 0xe9b949, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -1 }), { i0, i1 }));
    for (const s of [1, -1]) grp.add(strip(route, s * ROAD_HALF, s * (ROAD_HALF + 0.35), 0.12, 0.12, marbleMat, { i0, i1 }));
    roads.add(grp); addCull(grp, route.P[Math.floor((i0 + i1) / 2) % route.N], 360);
    return [];
  });
  const stopIndex = (xz) => { let bi = 0, bd = Infinity; route.P.forEach((p, i) => { const d = (p.x - xz[0]) ** 2 + (p.z - xz[1]) ** 2; if (d < bd) { bd = d; bi = i; } }); return bi; };
  BUS_STOPS.forEach((st) => { st.idx = stopIndex(st.at); st.s = route.S[st.idx]; const p = route.P[st.idx], l = route.L[st.idx]; st.right = V(-l.x, 0, -l.z); st.pad = p.clone().addScaledVector(st.right, ROAD_HALF + 4.2); st.heading = Math.atan2(route.T[st.idx].x, route.T[st.idx].z); });
  BUS_STOPS.sort((a, b) => a.s - b.s);
  const stopGroup = new THREE.Group(); stopGroup.name = 'V80_BUS_STOP_SHELTERS'; root.add(stopGroup);
  for (const st of BUS_STOPS) {
    const g = new THREE.Group(); g.position.copy(st.pad); g.rotation.y = st.heading;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.2, 16), marbleMat); slab.position.y = 0.1; g.add(slab);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.12, 12), glassMat); roof.position.set(0, 3.2, 0); g.add(roof);
    const roofRim = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.18, 12.2), goldMat); roofRim.position.set(0, 3.08, 0); roofRim.scale.set(1, 1, 1); g.add(roofRim);
    for (const zz of [-5.6, 0, 5.6]) for (const xx of [-1.9, 1.9]) { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.0, 10), goldMat); post.position.set(xx, 1.6, zz); g.add(post); }
    const bench = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.45, 7), mat('walnut')); bench.position.set(1.4, 0.42, 0); g.add(bench);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.4, 11.6), glassMat); back.position.set(2.15, 1.5, 0); g.add(back);
    const tex = canvasTexture('v80-stop-' + st.id, 512, (c, s) => { c.fillStyle = '#07090f'; c.fillRect(0, 0, s, s); c.strokeStyle = '#f5c85b'; c.lineWidth = 8; c.strokeRect(10, 10, s - 20, s - 20); c.fillStyle = '#f5c85b'; c.textAlign = 'center'; c.font = 'bold 44px Georgia, serif'; c.fillText('PROVADIA SHUTTLE', s / 2, 120); c.fillStyle = '#f4efe2'; c.font = 'bold 38px Georgia, serif'; wrapText(c, st.name, s / 2, 220, s - 60, 46); c.fillStyle = '#7ef29d'; c.font = '30px monospace'; c.fillText('LIVE SCHEDULE · FREE $0', s / 2, 430); });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.55 })); sign.position.set(-1.9, 2.4, 6.6); sign.rotation.y = -Math.PI / 2; g.add(sign);
    const sign2 = sign.clone(); sign2.rotation.y = Math.PI / 2; sign2.position.x = -1.86; g.add(sign2);
    stopGroup.add(g); addCull(g, st.pad, 40);
  }
  function wrapText(c, text, x, y, maxW, lh) { const words = text.split(' '); let line = ''; for (const w of words) { const t = line ? line + ' ' + w : w; if (c.measureText(t).width > maxW && line) { c.fillText(line, x, y); line = w; y += lh; } else line = t; } c.fillText(line, x, y); }

  stats.timings.busroute = Math.round(performance.now() - T0);
  // ---------------------------------------------------------------- walk zones (world frame)
  const quarterRects = [{ x0: -220, z0: 884, x1: 220, z1: 979, y: 0 }];
  for (const st of BUS_STOPS) quarterRects.push({ x0: st.pad.x - 9, z0: st.pad.z - 9, x1: st.pad.x + 9, z1: st.pad.z + 9, y: 0.2 });
  addZone({ id: 'quarter', label: 'GP-01 PADDOCK · TRANSIT QUARTER', rects: quarterRects, spawn: { x: -20, z: 962, yaw: Math.PI / 2 }, speed: 4.2, frame: null });
  for (const [x, nm] of [[MX0, 'paddockPlatform'], [MX1, 'starportPlatform']]) {
    addZone({ id: nm, label: x === MX0 ? 'MAGLEV PLATFORM · GP-01 PADDOCK' : 'MAGLEV PLATFORM · ORBITAL STARPORT', rects: [{ x0: x - 31, z0: MZ - 8.2, x1: x + 31, z1: MZ - 2.25, y: MY + 1.02 }], spawn: { x: x + 20, z: MZ - 5, yaw: -Math.PI / 2 }, frame: null });
  }
  addInteractable({ id: 'escUpPaddock', zone: 'quarter', label: 'ESCALATOR UP · 420 km/h MAGLEV PLATFORM', radius: 7, getWorldPos: (o) => o.set(MX0 + 26, 0, MZ - 30 > 884 ? MZ - 30 : 890), action: () => enterZone('paddockPlatform', { x: MX0 + 24, z: MZ - 5, yaw: -Math.PI / 2 }) });
  addInteractable({ id: 'escDownPaddock', zone: 'paddockPlatform', label: 'ESCALATOR DOWN · GP-01 PADDOCK PLAZA', radius: 4, getWorldPos: (o) => o.set(MX0 + 28, MY + 1, MZ - 5), action: () => enterZone('quarter', { x: MX0 + 26, z: 893, yaw: Math.PI }) });

  stats.timings.zones = Math.round(performance.now() - T0);
  // ---------------------------------------------------------------- vehicles (GLB, async)
  const cars = []; const aiCars = []; let bus = null; let maglev = null;
  const deeds = {
    gt: { skuId: 'VEH-GT-AURELIAN-01', title: 'PROVADIA Aurelian GT Coupe — Vehicle Ownership Deed', assetType: 'VEHICLE_GT_COUPE', serverItemType: 'vehicle' },
    sedan: { skuId: 'VEH-SEDAN-SOVEREIGN-01', title: 'PROVADIA Sovereign Limousine Sedan — Vehicle Ownership Deed', assetType: 'VEHICLE_LUXURY_SEDAN', serverItemType: 'vehicle' },
    gp01: { skuId: 'VEH-GP01-OPENWHEEL-01', title: 'PROVADIA GP-01 Open-Wheel Race Car — Vehicle Ownership Deed', assetType: 'VEHICLE_GP01_RACE_CAR', serverItemType: 'vehicle' },
    bus: { skuId: 'VEH-BUS-PANORAMIC-01', title: 'PROVADIA Panoramic City Shuttle Bus — Fleet Deed', assetType: 'VEHICLE_CITY_BUS', serverItemType: 'vehicle' },
    maglev: { skuId: 'VEH-MAGLEV-FIRSTCLASS-01', title: 'PROVADIA 420 Maglev First-Class Carriage — Rail Asset Deed', assetType: 'VEHICLE_MAGLEV_CARRIAGE', serverItemType: 'vehicle' }
  };

  function rigWheels(obj) {
    const steer = findNodes(obj, /^WheelSteer_/); const spin = findNodes(obj, /^Wheel_/);
    return { steer, spin, front: steer.filter((n) => n.userData && n.userData.steer) };
  }
  function spinWheels(rig, ang, steerAng = 0) {
    for (const w of rig.spin) { const s = (w.userData && w.userData.spinSign) || 1; w.rotation.x = ang * s; }
    for (const n of rig.front) n.rotation.y = (n.userData.baseYaw || 0) + steerAng;
  }

  // drivable car: bicycle model ---------------------------------------
  const SPECS = {
    gt: { label: 'AURELIAN GT COUPE', vmax: 88, accel: 8.5, brake: 12, grip: 11.5, L: 2.76, steerMax: 0.6, chase: [7.2, 2.1], drag: 0.00042 },
    sedan: { label: 'SOVEREIGN LIMOUSINE', vmax: 74, accel: 6.2, brake: 10, grip: 9, L: 3.17, steerMax: 0.55, chase: [8.2, 2.4], drag: 0.0005 },
    gp01: { label: 'GP-01 OPEN-WHEEL', vmax: 95, accel: 14, brake: 34, grip: 34, L: 3.6, steerMax: 0.42, chase: [6.0, 1.7], drag: 0.0003 }
  };
  function nearestTrack(p, hint) { let bi = hint ?? 0, bd = Infinity; const N = trk.N; const range = hint === undefined || hint === null ? N : 60; for (let k = -range; k <= range; k++) { const i = ((hint ?? 0) + k + N * 4) % N; const q = trk.P[i]; const d = (q.x - p.x) ** 2 + (q.z - p.z) ** 2; if (d < bd) { bd = d; bi = i; } if (range === N && k === range) break; } return bi; }
  function makeDrivable(kind, obj, pos, yaw) {
    const sp = SPECS[kind]; const rig = rigWheels(obj); const pv = vehicleExtras(obj);
    const c = { kind, obj, rig, sp, label: sp.label, x: pos.x, z: pos.z, yaw, v: 0, steer: 0, spin: 0, a: 0, hint: null, camPos: null, wheelR: pv.wheelRadiusM || 0.36, eye: pv.driverEye || [0.38, 1.08, 0] };
    obj.position.set(c.x, 0, c.z); obj.rotation.y = yaw;
    c.update = (dt, inp = {}) => {
      inp = { throttle: 0, brake: 0, steer: 0, handbrake: false, ...inp };
      const target = inp.steer * sp.steerMax / (1 + Math.abs(c.v) / 28);
      c.steer += Math.max(-2.4 * dt, Math.min(2.4 * dt, target - c.steer));
      let a = 0;
      if (inp.throttle) a += sp.accel * (1 - Math.max(0, c.v) / sp.vmax);
      if (inp.brake) { if (c.v > 0.5) a -= sp.brake; else a -= 4.0 * (c.v > -9 ? 1 : 0); }
      if (inp.handbrake) a -= Math.sign(c.v) * sp.brake * 0.8;
      a -= sp.drag * c.v * Math.abs(c.v) + 0.12 * Math.sign(c.v);
      // off-track surface drag
      c.hint = nearestTrack({ x: c.x, z: c.z }, c.hint);
      const q = trk.P[c.hint], l = trk.L[c.hint]; const lat = (c.x - q.x) * l.x + (c.z - q.z) * l.z;
      const inPaddock = c.x > -225 && c.x < 225 && c.z > 925 && c.z < 980;
      if (Math.abs(lat) > HALF + 1.5 && !inPaddock) a -= 3.0 * Math.sign(c.v);
      const vPrev = c.v; c.v += a * dt; if (vPrev > 0 && c.v < 0 && !inp.brake) c.v = 0; if (Math.abs(c.v) < 0.05 && !inp.throttle && !inp.brake) c.v = 0;
      c.a = (c.v - vPrev) / Math.max(dt, 1e-3);
      let yr = c.v / sp.L * Math.tan(c.steer); const latA = Math.abs(c.v * yr); const grip = sp.grip * (inp.handbrake ? 0.6 : 1);
      if (latA > grip) yr *= grip / latA;
      c.yaw += yr * dt;
      let nx = c.x + Math.sin(c.yaw) * c.v * dt, nz = c.z + Math.cos(c.yaw) * c.v * dt;
      // barriers: keep inside the circuit corridor or paddock
      const h2 = nearestTrack({ x: nx, z: nz }, c.hint); const q2 = trk.P[h2], l2 = trk.L[h2]; const lat2 = (nx - q2.x) * l2.x + (nz - q2.z) * l2.z;
      const pad2 = nx > -225 && nx < 225 && nz > 925 && nz < 980;
      if (!pad2 && Math.abs(lat2) > 14.2) { const ex = Math.abs(lat2) - 14.2; nx -= l2.x * Math.sign(lat2) * ex; nz -= l2.z * Math.sign(lat2) * ex; c.v *= 0.55; }
      c.x = nx; c.z = nz; c.spin += c.v / c.wheelR * dt; c.yawRate = yr;
      obj.position.set(c.x, 0, c.z); obj.rotation.set(0, c.yaw, 0);
      const body = obj.getObjectByName('Body'); if (body) { body.rotation.z = THREE.MathUtils.clamp(-yr * c.v * 0.0035, -0.05, 0.05); body.rotation.x = THREE.MathUtils.clamp(-c.a * 0.0028, -0.035, 0.035); }
      spinWheels(rig, c.spin, c.steer);
    };
    c.cameraTargets = (d) => {
      const fwd = V(Math.sin(c.yaw), 0, Math.cos(c.yaw)); const base = V(c.x, 0, c.z);
      obj.updateWorldMatrix(true, true);
      const eye = V(c.eye[0], c.eye[1], c.eye[2]).applyMatrix4(obj.matrixWorld);
      const cockpit = { pos: eye.toArray(), look: eye.clone().addScaledVector(fwd, 12).add(V(0, -0.6, 0)).toArray() };
      const oy = c.yaw + Math.PI + (d.orbitYaw || 0); const op = d.orbitPitch ?? 0.18; const dist = sp.chase[0];
      const want = base.clone().add(V(Math.sin(oy) * Math.cos(op) * dist, sp.chase[1] + Math.sin(op) * dist * 0.6, Math.cos(oy) * Math.cos(op) * dist));
      if (!c.camPos) c.camPos = want.clone(); c.camPos.lerp(want, 0.18);
      return { cockpit, chase: { pos: c.camPos.toArray(), look: base.clone().add(V(0, 0.8, 0)).addScaledVector(fwd, 2.0).toArray() }, seatWorld: eye.clone().add(V(0, -1.1, 0)).toArray() };
    };
    c.canExit = () => Math.abs(c.v) < 2.5;
    c.exit = () => {
      endDrive(); setDeedContext(null); setTelemetry(null);
      const side = V(Math.cos(c.yaw), 0, -Math.sin(c.yaw)); const px = c.x + side.x * 2.2, pz = c.z + side.z * 2.2;
      enterZone('quarter', { x: px, z: pz, yaw: c.yaw });
    };
    c.hud = () => `<b style="color:#f5c85b">${sp.label}</b> · ${core.drive?.cam === 'cockpit' ? 'COCKPIT' : '360° CHASE'}<br>SPEED <b style="font-size:16px;color:#fff">${fmt(Math.abs(c.v) * 3.6, 0)}</b> km/h · ${c.v < -0.1 ? 'R' : 'D'}<br>ACCEL ${fmt(c.a / 9.81, 2)} g · STEER ${fmt(c.steer * 57.3, 1)}° · YAW ${fmt((c.yawRate || 0) * 57.3, 1)}°/s<br>${evLine(kind, c)}`;
    cars.push(c);
    addInteractable({ id: 'drive-' + kind, zone: 'quarter', label: `DRIVE ${sp.label}`, radius: 3.6, getWorldPos: (o) => o.set(c.x, 0, c.z), enabled: () => !core.drive, action: () => { core.drive = null; startDrive(c, { cam: 'chase' }); setDeedContext(deeds[kind]); } });
    return c;
  }
  // live EV road-load telemetry from SW-231 (real solver, bucketed by speed)
  const evState = {};
  function evLine(kind, c) {
    const kmh = Math.max(5, Math.min(400, Math.round(Math.abs(c.v) * 3.6 / 10) * 10 || 5));
    const key = kind + ':' + kmh; const st = evState[key];
    if (!st) { evState[key] = { pending: true }; const mass = kind === 'gp01' ? 800 : kind === 'gt' ? 1850 : 2450; runSolver('SW-231', { packKwh: kind === 'gp01' ? 60 : kind === 'gt' ? 95 : 110, speedKmh: kmh, massKg: mass, cd: kind === 'gp01' ? 0.7 : kind === 'gt' ? 0.29 : 0.26, frontalAreaM2: kind === 'gp01' ? 1.5 : 2.1 }).then((r) => { evState[key] = r; stats.solverCalls++; }); return 'SW-231 solving…'; }
    if (st.pending) return 'SW-231 solving…';
    if (!st.ok) return `SW-231 offline (${st.error || 'n/a'})`;
    const o = st.output; return `SW-231 @${kmh} km/h · drag ${fmt(o.aeroDragN, 0)} N · ${fmt(o.batteryPowerKw, 1)} kW · ${fmt(o.consumptionWhPerKm, 0)} Wh/km · range ${fmt(o.estimatedRangeKm, 0)} km`;
  }

  // AI GP-01 racers on the racing line --------------------------------
  const rl = { P: [], S: [0], H: [], v: [] };
  {
    const N = trk.N;
    for (let i = 0; i < N; i++) { const p = trk.P[i], l = trk.L[i]; rl.P.push(V(p.x + l.x * lineOff[i], 0, p.z + l.z * lineOff[i])); }
    for (let i = 1; i < N; i++) rl.S.push(rl.S[i - 1] + rl.P[i].distanceTo(rl.P[i - 1]));
    rl.total = rl.S[N - 1] + rl.P[N - 1].distanceTo(rl.P[0]);
    for (let i = 0; i < N; i++) { const a = rl.P[(i - 1 + N) % N], b = rl.P[(i + 1) % N]; rl.H.push(Math.atan2(b.x - a.x, b.z - a.z)); }
    const vmax = rl.H.map((_, i) => { const k = Math.abs(ks[i]) + 1e-5; return Math.min(86, Math.sqrt(30 / k)); });
    const v = vmax.slice();
    for (let pass = 0; pass < 3; pass++) {
      for (let i = N - 1; i >= 0; i--) { const j = (i + 1) % N; const ds = (rl.S[j] - rl.S[i] + rl.total) % rl.total || 1; v[i] = Math.min(v[i], Math.sqrt(v[j] * v[j] + 2 * 28 * ds)); }
      for (let i = 0; i < N; i++) { const j = (i - 1 + N) % N; const ds = (rl.S[i] - rl.S[j] + rl.total) % rl.total || 1; v[i] = Math.min(v[i], Math.sqrt(v[j] * v[j] + 2 * 9.5 * ds)); }
    }
    rl.v = v;
  }
  const rlIndexAt = (s) => { s = ((s % rl.total) + rl.total) % rl.total; let lo = 0, hi = rl.S.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (rl.S[m] <= s) lo = m; else hi = m - 1; } return lo; };
  function rlPose(s, lateral = 0) {
    const i = rlIndexAt(s); const j = (i + 1) % rl.P.length; const s0 = rl.S[i], s1 = j === 0 ? rl.total : rl.S[j]; const f = (((s % rl.total) + rl.total) % rl.total - s0) / Math.max(1e-3, s1 - s0);
    const p = rl.P[i].clone().lerp(rl.P[j], f); const l = trk.L[i]; p.x += l.x * lateral; p.z += l.z * lateral;
    let h = rl.H[i] + (((rl.H[j] - rl.H[i] + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * f;
    return { p, h, v: rl.v[i] + (rl.v[j] - rl.v[i]) * f, k: ks[i] };
  }

  stats.timings.ai = Math.round(performance.now() - T0);
  // bus ---------------------------------------------------------------
  function routeIndexAt(s) { s = ((s % route.total) + route.total) % route.total; let lo = 0, hi = route.N - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (route.S[m] <= s) lo = m; else hi = m - 1; } return lo; }
  function routePoint(s) { const tot = route.total; s = ((s % tot) + tot) % tot; const i = routeIndexAt(s); const j = (i + 1) % route.N; const s1 = j === 0 ? tot : route.S[j]; const f = (s - route.S[i]) / Math.max(1e-3, s1 - route.S[i]); return route.P[i].clone().lerp(route.P[j], f); }

  // load everything in background so mount() returns fast
  const loadAll = (async () => {
    const want = Object.entries(FILES);
    const loaded = {};
    await Promise.all(want.map(async ([k, f]) => { try { loaded[k] = await loadGLB(GLB + f); stats.glbLoaded++; } catch (err) { stats.glbErrors.push(k + ': ' + String(err && err.message || err)); } }));
    // parked drivable cars in the paddock test-drive bay
    if (loaded.gt) { const o = cloneGLB(loaded.gt); o.name = 'V80_DRIVABLE_AURELIAN_GT'; root.add(o); makeDrivable('gt', o, V(-48, 0, 968), Math.PI / 2); }
    if (loaded.sedan) { const o = cloneGLB(loaded.sedan); o.name = 'V80_DRIVABLE_SOVEREIGN_SEDAN'; root.add(o); makeDrivable('sedan', o, V(-30, 0, 966), Math.PI / 2); }
    if (loaded.gp01) {
      const o = cloneGLB(loaded.gp01); o.name = 'V80_DRIVABLE_GP01'; root.add(o); makeDrivable('gp01', o, V(-12, 0, 970), Math.PI / 2);
      const liveries = [0xf5c85b, 0xc8102e, 0xf4f1ea, 0x0b3d91];
      for (let i = 0; i < 4; i++) {
        const a = cloneGLB(loaded.gp01); a.name = 'V80_AI_GP01_' + i;
        if (i > 0) a.traverse((m) => { if (m.isMesh && /Lacquer_ObsidianBlack/.test(m.material?.name || '')) { m.material = m.material.clone(); m.material.color.setHex(liveries[i]); } });
        root.add(a); aiCars.push({ obj: a, rig: rigWheels(a), s: 40 + i * 28, lat: (i % 2 ? 1.2 : -0.8), scale: 0.93 + i * 0.022, spin: 0 });
      }
      stats.aiCars = aiCars.length;
    }
    if (loaded.bus) {
      const o = cloneGLB(loaded.bus); o.name = 'V80_PANORAMIC_CITY_SHUTTLE_BUS'; root.add(o);
      const front = o.getObjectByName('BusFront'), rear = o.getObjectByName('BusRear'), bel = o.getObjectByName('BusBellows');
      // detach sections so each can be posed independently in world space
      for (const n of [front, rear, bel]) { if (n) { o.remove(n); root.add(n); } }
      const pv = vehicleExtras(o);
      bus = { obj: o, front, rear, bel, pv, s: BUS_STOPS[3].s - 30, v: 0, state: 'drive', dwell: 0, stopI: 3, spin: 0, timeScale: 1, rigF: rigWheels(front), rigR: rigWheels(rear) };
      setupBusZone();
    }
    if (loaded.maglev) {
      const o = cloneGLB(loaded.maglev); o.name = 'V80_420KMH_MAGLEV_FIRSTCLASS'; root.add(o);
      maglev = { obj: o, x: MX0, dir: 1, v: 0, state: 'dwell', dwell: 18, at: 'GP01_PADDOCK', timeScale: 1, solver: null, bucket: 0, screen: o.getObjectByName('TelemetryScreen') };
      setupMaglev();
    }
    stats.built = true;
  })();

  function setupBusZone() {
    const pv = bus.pv; const fy = pv.floorY || 0.36;
    addZone({
      id: 'bus', label: 'PANORAMIC SHUTTLE BUS · AISLE', frame: bus.front, speed: 2.2, eye: 1.6,
      rects: [{ x0: -0.36, z0: -6.4, x1: 0.36, z1: 11.0, y: fy }, { x0: -1.15, z0: 10.55, x1: 0.36, z1: 11.75, y: fy }, { x0: -1.15, z0: 5.0, x1: 0.36, z1: 6.2, y: fy }, { x0: -1.15, z0: -4.4, x1: 0.36, z1: -3.2, y: fy }],
      spawn: { x: -0.6, z: 11.1, yaw: Math.PI }
    });
    // board at any stop while dwelling
    addInteractable({
      id: 'busBoard', zone: 'quarter', label: 'BOARD THE PANORAMIC SHUTTLE BUS', radius: 9,
      getWorldPos: (o) => { bus.front.updateWorldMatrix(true, false); return o.set(-1.4, 0, 11.1).applyMatrix4(bus.front.matrixWorld); },
      enabled: () => bus.state === 'dwell',
      action: () => { enterZone('bus', { x: -0.7, z: 11.0, yaw: Math.PI }); setDeedContext(deeds.bus); busSkipButton(); }
    });
    // sit in any seat (front seats in front frame, rear seats in rear frame)
    const seatList = [...(pv.seatsFront || []).map((s) => ({ s, frame: 'front' })), ...(pv.seatsRear || []).map((s) => ({ s, frame: 'rear' }))];
    addInteractable({
      id: 'busSit', zone: 'bus', label: 'SIT DOWN (PANORAMIC SEAT)', radius: 1.6,
      getWorldPos: (o) => { const near = nearestSeat(); const fr = near.frame === 'front' ? bus.front : bus.rear; fr.updateWorldMatrix(true, false); return o.set(near.s[0], near.s[1], near.s[2]).applyMatrix4(fr.matrixWorld); },
      action: () => { const near = nearestSeat(); sitInBus(near); }
    });
    function nearestSeat() { const L = getCore().local; let best = seatList[0], bd = Infinity; for (const it of seatList) { const z = it.frame === 'rear' ? it.s[2] - 0.0 : it.s[2]; const d = (it.s[0] - L.x) ** 2 + (z - L.z) ** 2; if (d < bd) { bd = d; best = it; } } return best; }
    addInteractable({
      id: 'busExit', zone: 'bus', label: 'EXIT BUS', radius: 2.2,
      getWorldPos: (o) => { bus.front.updateWorldMatrix(true, false); const L = getCore().local; const dz = [11.15, 5.6, -3.8].reduce((b, z) => (Math.abs(z - L.z) < Math.abs(b - L.z) ? z : b), 11.15); return o.set(-0.9, 0.4, dz).applyMatrix4(bus.front.matrixWorld); },
      enabled: () => bus.state === 'dwell',
      action: () => { const st = BUS_STOPS[bus.stopI]; setSkip(null); setDeedContext(null); setTelemetry(null); enterZone('quarter', { x: st.pad.x, z: st.pad.z, yaw: st.heading + Math.PI / 2 }); }
    });
    bus.nearestSeat = nearestSeat;
  }
  function sitInBus(seat) {
    const fr = seat.frame === 'front' ? bus.front : bus.rear;
    startRide({
      frame: fr, seatLocal: new THREE.Vector3(seat.s[0], seat.s[1] + 0.05, seat.s[2] - 0.05), yawLocal: 0, eye: 0.82, label: 'PANORAMIC SHUTTLE BUS',
      standLabel: 'STAND UP (WALK THE AISLE)', onStand: () => { enterZone('bus', { x: 0, z: seat.frame === 'front' ? seat.s[2] : Math.max(-6.2, seat.s[2]), yaw: Math.PI / 2 * (seat.s[0] > 0 ? -1 : 1) }); busSkipButton(); },
      hud: () => busHud()
    });
    busSkipButton();
  }
  function busSkipButton() { setSkip('>> NEXT STOP (TIME-LAPSE x12)', () => { if (bus) bus.timeScale = 12; }); }
  function busHud() {
    const next = BUS_STOPS[(bus.stopI + (bus.state === 'dwell' ? 1 : 0)) % BUS_STOPS.length];
    const dist = ((next.s - bus.s) % route.total + route.total) % route.total;
    return `<b style="color:#f5c85b">PROVADIA PANORAMIC SHUTTLE</b> · ${bus.state === 'dwell' ? 'DOORS OPEN' : 'IN SERVICE'}${bus.timeScale > 1 ? ' · TIME-LAPSE ×' + bus.timeScale : ''}<br>NOW: ${bus.state === 'dwell' ? BUS_STOPS[bus.stopI].name : '—'}<br>NEXT STOP: <b>${next.name}</b><br>${fmt(dist / 1000, 2)} km · ${fmt(bus.v * 3.6, 0)} km/h · ETA ${fmt(bus.v > 1 ? dist / bus.v / 60 : dist / 16 / 60, 1)} min<br><span style="color:#94a3b8">STOPS: ${BUS_STOPS.map((s) => s.name.split(' ')[0]).join(' · ')}</span>`;
  }
  function updateBus(dt) {
    if (!bus) return;
    const ts = bus.timeScale; const dtt = dt * ts;
    if (bus.state === 'dwell') {
      bus.dwell -= dt; if (bus.dwell <= 0) { bus.state = 'drive'; bus.stopI = (bus.stopI + 1) % BUS_STOPS.length; }
    } else {
      const target = BUS_STOPS[bus.stopI];
      const dist = ((target.s - bus.s) % route.total + route.total) % route.total;
      const cruise = dist > 1500 ? 24 : 15;
      const vStop = Math.sqrt(2 * 1.3 * Math.max(0, dist - 1));
      const vt = Math.min(cruise, vStop);
      bus.v += Math.max(-1.6 * dtt, Math.min(1.2 * dtt, vt - bus.v));
      const ds = Math.min(dist, Math.max(0, bus.v) * dtt); bus.s = (bus.s + ds) % route.total;
      if (dist < 0.6 && bus.v < 1.0) { bus.v = 0; bus.state = 'dwell'; bus.dwell = 12; bus.timeScale = 1; }
    }
    // pose: front axle (z=9.9) and mid axle (z=2.2) on the path; rear axle (z=-5.2) trails
    const pF = routePoint(bus.s), pM = routePoint(bus.s - 7.7);
    const hF = Math.atan2(pF.x - pM.x, pF.z - pM.z);
    const fwd = V(Math.sin(hF), 0, Math.cos(hF));
    const joint = pM.clone().addScaledVector(fwd, -2.2);
    bus.front.position.copy(joint); bus.front.rotation.set(0, hF, 0);
    const pR = routePoint(bus.s - 7.7 - 2.2 - 5.2);
    const hR = Math.atan2(joint.x - pR.x, joint.z - pR.z);
    bus.rear.position.copy(joint); bus.rear.rotation.set(0, hR, 0);
    if (bus.bel) { bus.bel.position.copy(joint); let dh = hF - hR; while (dh > Math.PI) dh -= 2 * Math.PI; while (dh < -Math.PI) dh += 2 * Math.PI; bus.bel.rotation.set(0, hR + dh / 2, 0); }
    const pA = routePoint(bus.s + 6); const hA = Math.atan2(pA.x - pF.x, pA.z - pF.z); let st = hA - hF; while (st > Math.PI) st -= 2 * Math.PI; while (st < -Math.PI) st += 2 * Math.PI;
    bus.spin += bus.v * dtt / 0.5;
    spinWheels(bus.rigF, bus.spin, THREE.MathUtils.clamp(st * 1.6, -0.5, 0.5)); spinWheels(bus.rigR, bus.spin, 0);
  }

  // maglev --------------------------------------------------------------
  const MAG_ACC = 2.0, MAG_VMAX = 420 / 3.6; // accelMs2 2.0 = SW-235 schema max; 420 km/h top speed
  function setupMaglev() {
    const pv = vehicleExtras(maglev.obj); const fy = pv.floorY || 1.02;
    addZone({ id: 'maglev', label: '420 km/h MAGLEV · FIRST-CLASS LOUNGE', frame: maglev.obj, speed: 2.4, eye: 1.62, rects: [{ x0: -0.46, z0: -7.7, x1: 0.46, z1: 7.7, y: fy }, { x0: -1.4, z0: -8.0, x1: 1.4, z1: -7.0, y: fy }], spawn: { x: 0, z: -7.3, yaw: 0 } });
    addInteractable({
      id: 'magBoard', label: 'BOARD 420 km/h MAGLEV · FIRST CLASS', radius: 6,
      getWorldPos: (o) => o.set(maglev.x, MY + 1.0, MZ - 3.0), enabled: () => maglev.state === 'dwell' && (getCore().activeZone?.id === 'paddockPlatform' || getCore().activeZone?.id === 'starportPlatform'),
      action: () => { enterZone('maglev', { x: 0, z: -7.2, yaw: 0 }); setDeedContext(deeds.maglev); magSkip(); }
    });
    const seats = pv.seats || [];
    addInteractable({
      id: 'magSit', zone: 'maglev', label: 'TAKE FIRST-CLASS ARMCHAIR', radius: 1.4,
      getWorldPos: (o) => { const s = nearestMagSeat(seats); maglev.obj.updateWorldMatrix(true, false); return o.set(s[0], s[1], s[2]).applyMatrix4(maglev.obj.matrixWorld); },
      action: () => { const s = nearestMagSeat(seats); startRide({ frame: maglev.obj, seatLocal: new THREE.Vector3(s[0], s[1], s[2]), yawLocal: s[3], eye: 0.86, label: '420 km/h MAGLEV FIRST CLASS', standLabel: 'STAND UP', onStand: () => { enterZone('maglev', { x: 0, z: s[2], yaw: s[3] }); magSkip(); }, hud: () => magHud() }); magSkip(); }
    });
    addInteractable({
      id: 'magExit', zone: 'maglev', label: 'EXIT TO PLATFORM', radius: 2.0,
      getWorldPos: (o) => { maglev.obj.updateWorldMatrix(true, false); return o.set(0, 1.5, -7.4).applyMatrix4(maglev.obj.matrixWorld); }, enabled: () => maglev.state === 'dwell',
      action: () => { setSkip(null); setDeedContext(null); setTelemetry(null); enterZone(maglev.at === 'GP01_PADDOCK' ? 'paddockPlatform' : 'starportPlatform', { x: maglev.x + 2, z: MZ - 4.5, yaw: Math.PI }); }
    });
    // live telemetry screen in the lounge
    if (maglev.screen) {
      const c = document.createElement('canvas'); c.width = 512; c.height = 232; maglev.screenCanvas = c;
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; maglev.screenTex = t;
      maglev.screen.traverse((m) => { if (m.isMesh) m.material = new THREE.MeshBasicMaterial({ color: 0x02040a }); }); const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.49), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); pl.position.set(0, 3.02, 0.013); maglev.screen.add(pl);
    }
  }
  function nearestMagSeat(seats) { const L = getCore().local; let b = seats[0], bd = Infinity; for (const s of seats) { const d = (s[0] - L.x) ** 2 + (s[2] - L.z) ** 2; if (d < bd) { bd = d; b = s; } } return b; }
  function magSkip() { setSkip('>> TIME-LAPSE x6 TO NEXT STATION', () => { if (maglev) maglev.timeScale = 6; }); }
  function magTelemetryFetch() {
    const kmh = Math.max(50, Math.min(650, Math.round((maglev.v * 3.6) / 20) * 20 || 50));
    if (kmh === maglev.bucket && maglev.solver) return;
    maglev.bucket = kmh;
    runSolver('SW-235', { packKwh: 135, speedKmh: kmh, routeKm: 7, accelMs2: MAG_ACC, sections: 1, sectionMassT: 60, seats: 32 }).then((r) => { stats.solverCalls++; if (r.ok) maglev.solver = r; else maglev.solverErr = r.error; });
  }
  function magHud() {
    const o = maglev.solver?.output; const dest = maglev.dir > 0 ? 'ORBITAL STARPORT' : 'GP-01 PADDOCK';
    const remain = maglev.dir > 0 ? MX1 - maglev.x : maglev.x - MX0;
    return `<b style="color:#f5c85b">420 km/h GLASS-VIADUCT MAGLEV</b>${maglev.timeScale > 1 ? ' · TIME-LAPSE ×' + maglev.timeScale : ''}<br>SPEED <b style="font-size:17px;color:#fff">${fmt(maglev.v * 3.6, 0)}</b> km/h · ${fmt(maglev.acc || 0, 2)} m/s²<br>${maglev.state === 'dwell' ? 'AT ' + (maglev.at === 'GP01_PADDOCK' ? 'GP-01 PADDOCK' : 'ORBITAL STARPORT') + ' · DOORS OPEN' : 'NEXT: ' + dest + ' · ' + fmt(remain / 1000, 2) + ' km'}<br>` +
      (o ? `<span style="color:#7ef29d">SW-235 ${o.domainAlgorithm}</span><br>@${maglev.solver.input.speedKmh} km/h: drag ${fmt(o.aeroDragKn, 1)} kN · aero ${fmt(o.aeroPowerMw, 2)} MW · traction ${fmt(o.totalTractionPowerMw, 2)} MW · levitation ${fmt(o.levitationSharePct, 1)}% · min curve R ${fmt(o.minCurveRadiusKm, 2)} km · ${fmt(o.energyPerSeatKwh, 2)} kWh/seat · hover reserve ${fmt(o.hoverReserveMin, 1)} min · ${fmt(o.measuredLatencyMs, 2)} ms`
        : `<span style="color:#fca5a5">SW-235 ${maglev.solverErr ? 'offline: ' + maglev.solverErr : 'solving…'}</span>`);
  }
  function drawMagScreen() {
    const c = maglev.screenCanvas; if (!c) return; const g = c.getContext('2d'); const o = maglev.solver?.output;
    g.fillStyle = '#04070d'; g.fillRect(0, 0, 512, 232); g.strokeStyle = '#f5c85b'; g.lineWidth = 3; g.strokeRect(4, 4, 504, 224);
    g.fillStyle = '#f5c85b'; g.font = 'bold 20px Georgia, serif'; g.fillText('PROVADIA 420 · LIVE TELEMETRY', 16, 32);
    g.fillStyle = '#ffffff'; g.font = 'bold 64px ui-monospace, monospace'; g.fillText(String(Math.round(maglev.v * 3.6)).padStart(3, ' '), 16, 110); g.font = '22px ui-monospace, monospace'; g.fillText('km/h', 150, 110);
    g.fillStyle = '#bfefff'; g.font = '16px ui-monospace, monospace';
    const dest = maglev.dir > 0 ? 'ORBITAL STARPORT' : 'GP-01 PADDOCK'; g.fillText((maglev.state === 'dwell' ? 'DOORS OPEN' : 'NEXT ' + dest), 250, 70);
    if (o) { g.fillText(`drag ${fmt(o.aeroDragKn, 1)} kN`, 250, 96); g.fillText(`traction ${fmt(o.totalTractionPowerMw, 2)} MW`, 250, 118); g.fillText(`levitation ${fmt(o.levitationSharePct, 1)} %`, 250, 140); g.fillText(`${fmt(o.energyPerSeatKwh, 2)} kWh / seat`, 250, 162); g.fillStyle = '#7ef29d'; g.font = '12px ui-monospace, monospace'; g.fillText(`SW-235 · ${o.domainAlgorithm} · @${maglev.solver.input.speedKmh} km/h`, 16, 210); }
    else { g.fillStyle = '#fca5a5'; g.fillText('SW-235 solving…', 250, 100); }
    const prog = maglev.dir > 0 ? (maglev.x - MX0) / (MX1 - MX0) : (MX1 - maglev.x) / (MX1 - MX0);
    g.fillStyle = '#1b2435'; g.fillRect(16, 130, 220, 10); g.fillStyle = '#00e5ff'; g.fillRect(16, 130, 220 * Math.max(0, Math.min(1, prog)), 10);
    maglev.screenTex.needsUpdate = true;
  }
  let magScreenT = 0;
  function updateMaglev(dt) {
    if (!maglev) return;
    const dtt = dt * maglev.timeScale;
    if (maglev.state === 'dwell') {
      maglev.v = 0; maglev.acc = 0; maglev.dwell -= dt;
      if (maglev.dwell <= 0) { maglev.state = 'run'; }
    } else {
      const remain = maglev.dir > 0 ? MX1 - maglev.x : maglev.x - MX0;
      const vBrake = Math.sqrt(2 * MAG_ACC * Math.max(0, remain - 0.3));
      const vPrev = maglev.v;
      if (maglev.v < Math.min(MAG_VMAX, vBrake)) maglev.v = Math.min(MAG_VMAX, maglev.v + MAG_ACC * dtt, vBrake + 0.01);
      else maglev.v = Math.max(0, Math.min(maglev.v, vBrake));
      maglev.acc = (maglev.v - vPrev) / Math.max(1e-4, dtt);
      const step = Math.min(remain, maglev.v * dtt); maglev.x += maglev.dir * step;
      if (remain - step <= 0.35) { maglev.x = maglev.dir > 0 ? MX1 : MX0; maglev.v = 0; maglev.state = 'dwell'; maglev.dwell = 22; maglev.at = maglev.dir > 0 ? 'ORBITAL_STARPORT' : 'GP01_PADDOCK'; maglev.dir *= -1; maglev.timeScale = 1; }
    }
    maglev.obj.position.set(maglev.x, MY, MZ); maglev.obj.rotation.set(0, maglev.dir > 0 ? Math.PI / 2 : -Math.PI / 2, 0);
    const z = getCore().activeZone?.id; const aboard = z === 'maglev' || getCore().ride?.frame === maglev.obj;
    if (aboard || Math.abs(camera.position.x - maglev.x) < 400) magTelemetryFetch();
    magScreenT -= dt; if (magScreenT <= 0 && maglev.screenCanvas && (aboard || camera.position.distanceTo(maglev.obj.position) < 120)) { magScreenT = 0.25; drawMagScreen(); }
    if (aboard && !getCore().ride) setTelemetry(magHud());
  }

  // AI racers -------------------------------------------------------------
  function updateAI(dt) {
    for (const a of aiCars) {
      const pose = rlPose(a.s, a.lat); const v = pose.v * a.scale;
      a.s += v * dt; a.spin += v / 0.36 * dt;
      a.obj.position.copy(pose.p); a.obj.rotation.set(0, pose.h, 0);
      spinWheels(a.rig, a.spin, THREE.MathUtils.clamp(Math.atan(3.6 * pose.k) * 1.4, -0.35, 0.35));
      a.v = v;
    }
  }

  // ---------------------------------------------------------------- launcher pill (collapsed, inside v79 dock)
  function buildLauncher() {
    if (document.getElementById('v80-worldb-launcher')) return;
    const dock = document.getElementById('v79-topright-pill-dock'); if (!dock) return;
    const pill = document.createElement('div'); pill.id = 'v80-worldb-launcher';
    if (!document.getElementById('v80-worldb-launcher-css')) { // v80 Phase F: compact phone mode — label fits the 2-column dock cell
      const st = document.createElement('style'); st.id = 'v80-worldb-launcher-css';
      st.textContent = '@media (max-width:600px){#v79-topright-pill-dock>#v80-worldb-launcher{white-space:normal!important;text-overflow:clip!important}#v80-worldb-launcher [data-t] strong{font-size:8.5px!important;letter-spacing:.01em!important;white-space:normal;line-height:1.25}}';
      document.head.appendChild(st);
    }
    pill.style.cssText = 'pointer-events:auto;width:100%;background:rgba(7,11,20,0.92);border:1px solid rgba(0,229,255,0.5);border-radius:12px;padding:6px 10px;color:#f6f1e7;font:11.5px/1.4 system-ui,sans-serif;backdrop-filter:blur(16px)';
    pill.innerHTML = `<div data-t style="display:flex;justify-content:space-between;cursor:pointer;gap:6px"><strong style="color:#00e5ff;font-size:11px;letter-spacing:.05em">DRIVE · BUS · MAGLEV · ORBIT [+]</strong></div>
      <div data-b style="display:none;margin-top:6px;display:none;grid-template-columns:1fr 1fr;gap:5px"></div>`;
    dock.appendChild(pill);
    const body = pill.querySelector('[data-b]');
    pill.querySelector('[data-t]').onclick = () => { body.style.display = body.style.display === 'grid' ? 'none' : 'grid'; };
    const btn = (label, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.style.cssText = 'background:#0d1424;color:#f6f1e7;border:1px solid rgba(245,200,91,.45);border-radius:6px;padding:5px;font-size:10.5px;cursor:pointer'; b.onclick = () => { body.style.display = 'none'; fn(); }; body.appendChild(b); };
    btn('GP-01 PADDOCK · DRIVE', () => api.goto('paddock'));
    btn('BUS STOP · BOULEVARD N', () => api.goto('busStop'));
    btn('MAGLEV PLATFORM', () => api.goto('maglevPlatform'));
    btn('ORBITAL STARPORT', () => (window.__v80Apis?.orbital?.goto ? window.__v80Apis.orbital.goto('starport') : api.goto('starportPlatform')));
  }
  setTimeout(buildLauncher, 600);
  getCore().onHome = () => { setSkip(null); setDeedContext(null); setTelemetry(null); endDrive(); releaseControl({ x: 0, y: 0, z: 18 }); };

  // ---------------------------------------------------------------- distance culling (cheap, every 8 frames)
  let cullTick = 0; const cullDist = turbo ? 520 : 1100;
  function cull() {
    const cp = camera.position;
    for (const c of cullables) c.obj.visible = cp.distanceTo(c.center) - c.radius < cullDist;
    const far = (o) => o && cp.distanceTo(o.position) > (turbo ? 420 : 900);
    for (const c of cars) c.obj.visible = !far(c.obj);
    for (const a of aiCars) a.obj.visible = !far(a.obj);
    if (bus) { const vis = !far(bus.front); bus.front.visible = bus.rear.visible = vis; if (bus.bel) bus.bel.visible = vis; }
    if (maglev) maglev.obj.visible = cp.distanceTo(maglev.obj.position) < (turbo ? 480 : 1500);
  }

  // ---------------------------------------------------------------- PiP live interior camera (on demand → DOM canvas)
  let pip = null;
  function renderPip(spec, label) {
    const w = 480, h = 270;
    if (!pip) {
      const rt = new THREE.WebGLRenderTarget(w, h, { samples: 0 }); const c = document.createElement('canvas'); c.width = w; c.height = h;
      c.id = 'v80-worldb-pip'; c.style.cssText = 'position:fixed;left:14px;top:112px;width:min(34vw,480px);border:2px solid #f5c85b;border-radius:12px;box-shadow:0 12px 32px rgba(0,0,0,.6);z-index:61;background:#000';
      const lab = document.createElement('div'); lab.id = 'v80-worldb-pip-label'; lab.style.cssText = 'position:fixed;left:22px;top:118px;z-index:62;color:#f5c85b;font:700 11px system-ui;letter-spacing:.06em;background:rgba(6,10,18,.75);padding:2px 7px;border-radius:6px';
      document.body.appendChild(c); document.body.appendChild(lab);
      pip = { rt, c, lab, cam: new THREE.PerspectiveCamera(70, w / h, 0.05, 2000), buf: new Uint8Array(w * h * 4) };
    }
    pip.lab.textContent = label || 'LIVE INTERIOR CAM';
    pip.cam.position.fromArray(spec.pos); pip.cam.lookAt(V(...spec.look)); pip.cam.fov = spec.fov || 70; pip.cam.updateProjectionMatrix(); pip.cam.updateMatrixWorld();
    const prevT = renderer.getRenderTarget(); const prevPR = renderer.getPixelRatio();
    renderer.setRenderTarget(pip.rt); renderer.render(scene, pip.cam); renderer.readRenderTargetPixels(pip.rt, 0, 0, w, h, pip.buf); renderer.setRenderTarget(prevT); void prevPR;
    const g = pip.c.getContext('2d'); const img = g.createImageData(w, h);
    for (let y = 0; y < h; y++) img.data.set(pip.buf.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4);
    g.putImageData(img, 0, 0); pip.c.style.display = 'block'; pip.lab.style.display = 'block';
  }
  function hidePip() { if (pip) { pip.c.style.display = 'none'; pip.lab.style.display = 'none'; } }

  // ---------------------------------------------------------------- public API (+ debug teleports for screenshots)
  const api = {
    layout: V80_WORLD_B_LAYOUT, ready: () => stats.built, loadAll,
    goto(name) {
      setSkip(null); setTelemetry(null); setDeedContext(null); endDrive(); hidePip();
      if (name === 'paddock') return enterZone('quarter', { x: -20, z: 960, yaw: Math.PI * 0.5 });
      if (name === 'busStop') { const st = BUS_STOPS.find((s) => s.id === 'GRAND_BOULEVARD'); return enterZone('quarter', { x: st.pad.x, z: st.pad.z, yaw: st.heading + Math.PI / 2 }); }
      if (name === 'maglevPlatform') return enterZone('paddockPlatform', { x: MX0 + 18, z: MZ - 5, yaw: -Math.PI / 2 });
      if (name === 'starportPlatform') return enterZone('starportPlatform', { x: MX1 - 18, z: MZ - 5, yaw: Math.PI / 2 });
      return false;
    },
    drive(kind = 'gt', cam = 'chase') { const c = cars.find((k) => k.kind === kind); if (!c) return false; endDrive(); startDrive(c, { cam }); setDeedContext(deeds[kind]); return true; },
    boardBus(sit = false) { if (!bus) return false; enterZone('bus', { x: 0, z: 9.5, yaw: Math.PI }); setDeedContext(deeds.bus); busSkipButton(); if (sit) sitInBus(bus.nearestSeat()); return true; },
    boardMaglev(sit = false) { if (!maglev) return false; enterZone('maglev', { x: 0, z: -7.0, yaw: 0 }); setDeedContext(deeds.maglev); magSkip(); return true; },
    openDeed(kind) { return openRegimeBDeed(deeds[kind]); },
    deeds, BUS_STOPS: BUS_STOPS.map((s) => ({ id: s.id, name: s.name, pad: s.pad.toArray(), sMeters: Math.round(s.s) })),
    state: () => ({ mode: getCore().mode, zone: getCore().activeZone?.id || null, bus: bus ? { s: Math.round(bus.s), v: +bus.v.toFixed(2), state: bus.state, stop: BUS_STOPS[bus.stopI]?.id } : null, maglev: maglev ? { x: Math.round(maglev.x), kmh: Math.round(maglev.v * 3.6), state: maglev.state } : null, ai: aiCars.map((a) => Math.round((a.v || 0) * 3.6)) }),
    // place the maglev at a given cruise condition (for screenshots/tests)
    setMaglev(x, kmh, dir = 1) { if (!maglev) return; maglev.x = x; maglev.v = kmh / 3.6; maglev.dir = dir; maglev.state = kmh > 0 ? 'run' : 'dwell'; maglev.dwell = 30; },
    setBusAtStop(id) { if (!bus) return; const i = BUS_STOPS.findIndex((s) => s.id === id); if (i < 0) return; bus.stopI = i; bus.s = BUS_STOPS[i].s; bus.v = 0; bus.state = 'dwell'; bus.dwell = 600; updateBus(0.001); },
    placeAI(sList) { aiCars.forEach((a, i) => { if (sList[i] !== undefined) a.s = sList[i]; }); updateAI(0.0001); },
    shot(name) { return shots[name] ? shots[name]() : false; },
    pip: renderPip, hidePip, cinematic: setCinematic, clearCinematic,
    trackPose: (s, lat) => { const r = rlPose(s, lat); return { p: r.p.toArray(), h: r.h }; }, circuitLength: () => Math.round(rl.total), routeLength: () => Math.round(route.total),
    pauseSim: (b) => { simPaused = !!b; },
    // Section-12 check: how many World B meshes (scene nodes named V80_* that World B owns + its vehicles) intersect the
    // CURRENT camera frustum within camera.far, and the nearest one. Run at spawn to prove the vista is untouched.
    spawnCheck() {
      camera.updateMatrixWorld(); const fr = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
      const roots = scene.children.filter((o) => /^(V80_WORLD_B|V80_PROVADIA_ORBITAL|V80_ASCENT|V80_SOVEREIGN|V80_PANORAMIC|V80_420|V80_DRIVABLE|V80_AI_GP01|BusFront|BusRear|BusBellows)/.test(o.name) || o === root);
      let inFrustum = 0, total = 0, nearest = Infinity; const box = new THREE.Box3(); const c = new THREE.Vector3(); const insideBox = [];
      const visibleChain = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
      for (const r of roots) r.traverse((o) => { if (!o.isMesh && !o.isInstancedMesh && !o.isPoints) return; total++; if (!visibleChain(o)) return; box.setFromObject(o); if (box.isEmpty()) return; const d = box.distanceToPoint(camera.position); if (box.min.x < 180 && box.max.x > -180 && box.min.z < 160 && box.max.z > -165 && box.min.y < 50) { const pa = o.geometry?.attributes?.position; let hit = !pa; if (pa && !o.isInstancedMesh) { const v = new THREE.Vector3(); for (let i = 0; i < pa.count && !hit; i++) { v.fromBufferAttribute(pa, i).applyMatrix4(o.matrixWorld); if (v.x > -180 && v.x < 180 && v.z > -165 && v.z < 160) hit = true; } } else if (o.isInstancedMesh) hit = true; if (hit) insideBox.push(o.name || o.parent?.name || '?'); } if (d < camera.far && fr.intersectsBox(box)) { inFrustum++; nearest = Math.min(nearest, d); } });
      return { cameraPos: camera.position.toArray().map((v) => +v.toFixed(2)), cameraFar: camera.far, worldBMeshesTotal: total, worldBMeshesInFrustumWithinFar: inFrustum, nearestInFrustumM: isFinite(nearest) ? Math.round(nearest) : null, worldBMeshesWithVerticesInsideSpawnBox: insideBox.length, insideBoxNames: insideBox.slice(0, 10) };
    }
  };
  let simPaused = false;
  const shots = {
    v80_04() { // drivable luxury car + GP-01 racecars on the main straight
      hidePip(); endDrive(); simPaused = true;
      api.placeAI([rlSAt(-34), rlSAt(-50), rlSAt(-68), rlSAt(-92)]);
      const gt = cars.find((c) => c.kind === 'gt'); const sd = cars.find((c) => c.kind === 'sedan'); const gp = cars.find((c) => c.kind === 'gp01');
      if (gt) { gt.x = -3.5; gt.z = 987.5; gt.yaw = Math.PI * 0.86; gt.v = 0; gt.update(0.0001); }
      if (sd) { sd.x = -22; sd.z = 970.5; sd.yaw = Math.PI * 0.35; sd.v = 0; sd.update(0.0001); }
      if (gp) { gp.x = -13; gp.z = 978.6; gp.yaw = Math.PI * 0.5; gp.v = 0; gp.update(0.0001); }
      setCinematic([7.5, 2.4, 993.5], [-16, 0.5, 981.5], {});
      return true;
    },
    v80_04_drive() { simPaused = false; return api.drive('gt', 'chase'); },
    v80_05() { // bus exterior at the paddock stop + live aisle camera inset
      simPaused = true; api.setBusAtStop('GP01_PADDOCK'); bus.front.updateWorldMatrix(true, true);
      const p = V(-8.5, 3.4, 25.5).applyMatrix4(bus.front.matrixWorld); const look = V(0, 1.4, 3).applyMatrix4(bus.front.matrixWorld);
      setCinematic(p.toArray(), look.toArray(), {});
      const e = V(0.1, 1.62, 10.2).applyMatrix4(bus.front.matrixWorld); const l = V(0.0, 1.35, -4).applyMatrix4(bus.front.matrixWorld);
      renderPip({ pos: e.toArray(), look: l.toArray(), fov: 74 }, 'LIVE · WALK-IN AISLE CAM (BUS INTERIOR)');
      return true;
    },
    v80_05_aisle() { simPaused = true; api.setBusAtStop('GP01_PADDOCK'); hidePip(); enterZone('bus', { x: 0, z: 10.0, yaw: Math.PI, pitch: -0.12 }); return true; },
    v80_06() { // maglev at speed inside glass viaduct + first-class cabin inset
      simPaused = true; api.setMaglev(1480, 420, 1); updateMaglev(0.0001); maglev.obj.updateWorldMatrix(true, true);
      setCinematic([1462, 19.5, 921], [1492, 15.4, 905], {});
      const e = V(0.55, 2.55, -7.2).applyMatrix4(maglev.obj.matrixWorld); const l = V(-0.2, 2.0, 6).applyMatrix4(maglev.obj.matrixWorld);
      renderPip({ pos: e.toArray(), look: l.toArray(), fov: 76 }, 'LIVE · FIRST-CLASS LOUNGE CAM · 420 km/h');
      return true;
    },
    v80_06_cabin() { simPaused = true; api.setMaglev(2400, 420, 1); updateMaglev(0.0001); hidePip(); enterZone('maglev', { x: 0, z: -7.3, yaw: 0, pitch: -0.08 }); setTelemetry(magHud()); return true; }
  };
  function rlSAt(x) { let bi = 0, bd = Infinity; rl.P.forEach((p, i) => { const d = Math.abs(p.x - x) + Math.abs(p.z - 985) * 3; if (d < bd && p.z < 1000) { bd = d; bi = i; } }); return rl.S[bi]; }
  window.__v80Apis = window.__v80Apis || {}; window.__v80Apis.transit = api;

  // ---------------------------------------------------------------- frame
  function update(dt) {
    dt = Math.min(dt, 0.05);
    if (!simPaused) { updateAI(dt); updateBus(dt); updateMaglev(dt); }
    else if (maglev) { maglev.obj.position.set(maglev.x, MY, MZ); }
    if (++cullTick % 8 === 0) cull();
    tick(dt);
  }
  function dispose() {
    scene.remove(root); for (const g of disposables) g.dispose?.();
    for (const n of [bus?.front, bus?.rear, bus?.bel]) if (n) n.parent?.remove(n);
    delete window.__v80Apis.transit;
  }
  function statsFn() {
    return { module: 'v80_vehicles_transit_and_drive_controller', built: stats.built, glbLoaded: stats.glbLoaded, glbErrors: stats.glbErrors, meshes: stats.meshes, cars: cars.length, aiCars: aiCars.length, bus: !!bus, maglev: !!maglev, solverCalls: stats.solverCalls, solverLog: getCore().solverLog.slice(-10), deedButtons: getCore().deedButtons.slice(-10), timings: stats.timings, circuitLengthM: Math.round(rl.total), busRouteLengthM: Math.round(route.total), turbo, errors: getCore().errors };
  }
  return { update, dispose, stats: statsFn, api };
}
export default mount;
