// /v77-hypercity/v80_starport_shuttle_and_orbital_city.mjs
// PROVADIA v80 — WORLD B: Orbital Starport, Sovereign Passenger Space Shuttle & PROVADIA ORBITAL HABITAT ARK.
// • Obsidian-marble + gold Starport launch pad, boarding gantry & glass boarding bridge beside the 420 km/h maglev
//   Orbital Starport station (x≈7000, z≈905..1150 — far outside the spawn box)
// • Docked first-party GLB shuttle: exterior + walkable passenger cabin + flight deck with live Aerospace flagship
//   solver telemetry (SW-224 ascent Δv / orbital periods, SW-222 Hohmann transfer, SW-225 life support)
// • "BOARD & LAUNCH TO ORBITAL SPACE CITY": real-time ascent through the cloud deck into orbit, docking in the hangar;
//   instant return flight
// • PROVADIA ORBITAL HABITAT ARK (peaceful, 0 weapons) in a far region of the same scene (y = +26 km): rotating
//   3-ring residential habitat wheel, glass command spire, solar-gold collector wings, docked shuttles, glowing planet +
//   starfield; walkable hangar, 360° sapphire observation promenade, botanical sky-garden atrium, aerospace telemetry
//   rotunda (real solver calls), furnished sky-apartments & commercial bays (travertine/obsidian, cove light, Reflector
//   mirror when vendored) with Regime-B 2-rail Orbital Ownership Deed.
// A PROVADIA Production.
import {
  initCore, getCore, tick, addZone, addInteractable, enterZone, releaseControl, startRide, setCinematic,
  setDeedContext, setSkip, setTelemetry, loadGLB, cloneGLB, findNodes, vehicleExtras, runSolver, fmt, openRegimeBDeed,
  canvasTexture, fbm, hash, mat, getEnvMap, marbleTex
} from './v80_world_b_walk_drive_ride_core.mjs';

const SHUTTLE_GLB = '/assets/vehicles_glb/provadia_sovereign_passenger_space_shuttle_v80.glb';
export const V80_ORBITAL_LAYOUT = Object.freeze({ pad: [7000, 2.0, 1110], orbitOrigin: [0, 26000, 0], planetRadius: 20000, orbitAltitude: 1300, stationOrbitKmForSolvers: 420, parkingOrbitKmForSolvers: 300 });

export async function mount(ctx) {
  const THREE = ctx.THREE; const { scene, camera, renderer } = ctx;
  const core = initCore(ctx); const turbo = core.turbo;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const disposables = []; const stats = { built: false, glb: false, solverCalls: 0, launches: 0, returns: 0, errors: [] };
  const PAD = V(...V80_ORBITAL_LAYOUT.pad); const ORB = V(...V80_ORBITAL_LAYOUT.orbitOrigin);
  const R_PLANET = V80_ORBITAL_LAYOUT.planetRadius, ALT = V80_ORBITAL_LAYOUT.orbitAltitude;
  const gold = mat('gold'), brushedGold = mat('brushedGold'), marble = mat('marble'), obsidian = mat('obsidian'), glass = mat('glass'), travertine = mat('travertine'), walnut = mat('walnut'), titanium = mat('titanium');
  const env = getEnvMap();
  const sapphire = new THREE.MeshPhysicalMaterial({ color: 0x9cc8ff, transparent: true, opacity: 0.16, roughness: 0.02, metalness: 0, clearcoat: 1, ior: 1.77, side: THREE.DoubleSide, depthWrite: false, envMap: env });
  const emissive = (hex, k = 2) => new THREE.MeshStandardMaterial({ color: 0x111111, emissive: hex, emissiveIntensity: k, roughness: 0.6 });
  const warmCove = emissive(0xffc27a, 2.2), coolLine = emissive(0x66e6ff, 1.6), white = emissive(0xfff6e6, 1.4);

  // ===================================================================== STARPORT (city region)
  const port = new THREE.Group(); port.name = 'V80_PROVADIA_ORBITAL_STARPORT'; scene.add(port);
  {
    const padMat = new THREE.MeshStandardMaterial({ map: canvasTexture('v80-padtop', 1024, (g, s) => {
      g.drawImage(marbleTex('obsidian', '#101116', '#b08d48').image, 0, 0, s, s);
      g.strokeStyle = '#e9b949'; g.lineWidth = 10; for (const r of [0.46, 0.36, 0.2]) { g.beginPath(); g.arc(s / 2, s / 2, s * r, 0, Math.PI * 2); g.stroke(); }
      g.lineWidth = 4; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; g.beginPath(); g.moveTo(s / 2 + Math.cos(a) * s * 0.2, s / 2 + Math.sin(a) * s * 0.2); g.lineTo(s / 2 + Math.cos(a) * s * 0.46, s / 2 + Math.sin(a) * s * 0.46); g.stroke(); }
      g.fillStyle = '#e9b949'; g.font = 'bold 64px Georgia, serif'; g.textAlign = 'center'; g.fillText('PROVADIA', s / 2, s / 2 - 10); g.font = '34px Georgia, serif'; g.fillText('SOVEREIGN STARPORT · PAD 01', s / 2, s / 2 + 40);
    }), roughness: 0.22, metalness: 0.15, envMap: env, envMapIntensity: 0.8 });
    const padTop = new THREE.Mesh(new THREE.CylinderGeometry(34, 36, 2.0, 64), [new THREE.MeshStandardMaterial({ map: marbleTex('obsidian', '#101116', '#b08d48'), roughness: 0.25, metalness: 0.1, envMap: env }), padMat, padMat]);
    padTop.position.set(PAD.x, 1.0, PAD.z); port.add(padTop);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(35.2, 0.35, 8, 96), gold); ring.rotation.x = Math.PI / 2; ring.position.set(PAD.x, 2.0, PAD.z); port.add(ring);
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(14, 0.5, 18), marble); ramp.position.set(PAD.x, 1.0, PAD.z - 42); ramp.rotation.x = -Math.atan2(2, 18); port.add(ramp);
    // plaza between station and pad
    const plaza = new THREE.Mesh(new THREE.PlaneGeometry(170, 200), new THREE.MeshStandardMaterial({ map: marbleTex('calacatta', '#f3efe7', '#8f8577'), roughness: 0.3, envMap: env, envMapIntensity: 0.5 }));
    plaza.material.map = plaza.material.map.clone(); plaza.material.map.repeat.set(10, 12); plaza.material.map.needsUpdate = true;
    plaza.rotation.x = -Math.PI / 2; plaza.position.set(PAD.x, 0.01, 975); port.add(plaza);
    // boarding gantry tower + glass bridge to the shuttle hatch (+X side)
    const tower = new THREE.Group(); tower.position.set(PAD.x + 23, 0, PAD.z + 9.4);
    const core1 = new THREE.Mesh(new THREE.BoxGeometry(6, 44, 6), obsidian); core1.position.y = 22; tower.add(core1);
    for (let y = 2; y < 44; y += 4) { const band = new THREE.Mesh(new THREE.BoxGeometry(6.3, 0.25, 6.3), gold); band.position.y = y; tower.add(band); }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const edge = new THREE.Mesh(new THREE.BoxGeometry(0.35, 44, 0.35), gold); edge.position.set(sx * 3.1, 22, sz * 3.1); tower.add(edge); }
    const lift = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3, 2.6), glass); lift.position.set(-3.4, 6.7, 0); tower.add(lift);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.7, 16, 12), emissive(0xff3b30, 3)); beacon.position.y = 45; tower.add(beacon);
    port.add(tower);
    const bridgeLen = 23 - 3.2 - 3; const bridge = new THREE.Group(); bridge.position.set(PAD.x + 3.2 + bridgeLen / 2, 5.2, PAD.z + 9.4);
    const bFloor = new THREE.Mesh(new THREE.BoxGeometry(bridgeLen, 0.2, 2.6), travertine); bFloor.position.y = -0.1; bridge.add(bFloor);
    const bTube = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, bridgeLen, 24, 1, true, Math.PI, Math.PI), glass); bTube.rotation.z = Math.PI / 2; bTube.position.y = 0.05; bridge.add(bTube);
    for (let i = 0; i <= 6; i++) { const rib = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.06, 6, 20, Math.PI), gold); rib.rotation.y = Math.PI / 2; rib.position.set(-bridgeLen / 2 + i * bridgeLen / 6, 0.05, 0); bridge.add(rib); }
    port.add(bridge);
    // terminal hall: sweeping marble roof on gold columns + glass facade
    const hall = new THREE.Group(); hall.position.set(PAD.x - 58, 0, 1010);
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(40, 40, 70, 48, 1, true, -0.9, 1.8), marble); roof.rotation.z = Math.PI / 2; roof.position.y = -14; roof.material = marble; hall.add(roof);
    const facade = new THREE.Mesh(new THREE.BoxGeometry(70, 16, 0.3), glass); facade.position.set(0, 8, 28); hall.add(facade);
    for (let i = -3; i <= 3; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 22, 16), i % 2 ? marble : gold); c.position.set(i * 10, 11, 29); hall.add(c); }
    const sTex = canvasTexture('v80-starport-sign', 1024, (g, s) => { g.fillStyle = '#07090f'; g.fillRect(0, 0, s, s); g.fillStyle = '#f5c85b'; g.textAlign = 'center'; g.font = 'bold 110px Georgia, serif'; g.fillText('PROVADIA', s / 2, s * 0.42); g.font = '64px Georgia, serif'; g.fillStyle = '#f4efe2'; g.fillText('ORBITAL STARPORT', s / 2, s * 0.56); });
    sTex.repeat.set(1, 0.34); sTex.offset.set(0, 0.36);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(40, 6.5), new THREE.MeshStandardMaterial({ map: sTex, emissive: 0xffffff, emissiveMap: sTex, emissiveIntensity: 0.6 })); sign.position.set(0, 19.5, 29.6); hall.add(sign);
    port.add(hall);
  }
  // cloud deck (visible only during ascent)
  const clouds = new THREE.Group(); clouds.name = 'V80_ASCENT_CLOUD_DECK'; clouds.visible = false; scene.add(clouds);
  {
    const ct = canvasTexture('v80-clouds', 256, (g, s) => { const img = g.createImageData(s, s); for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const n = fbm(x / 24, y / 24, 4); const a = Math.max(0, Math.min(1, (n - 0.42) * 3.2)); const o = (y * s + x) * 4; img.data[o] = 255; img.data[o + 1] = 250; img.data[o + 2] = 244; img.data[o + 3] = a * 255; } g.putImageData(img, 0, 0); }, { repeat: [6, 6] });
    for (const [y, op] of [[920, 0.9], [1010, 0.95], [1110, 0.8]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), new THREE.MeshBasicMaterial({ map: ct, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.rotation.x = -Math.PI / 2; m.position.set(PAD.x, y, PAD.z); clouds.add(m); }
  }

  // ===================================================================== ORBITAL HABITAT ARK (far region)
  const orbit = new THREE.Group(); orbit.name = 'V80_PROVADIA_ORBITAL_HABITAT_ARK_REGION'; orbit.visible = false; orbit.position.copy(ORB); scene.add(orbit);
  const station = new THREE.Group(); station.name = 'PROVADIA_ORBITAL_HABITAT_ARK'; orbit.add(station);
  const hullTex = canvasTexture('v80-hull', 512, (g, s) => { g.drawImage(marbleTex('obsidian', '#101116', '#b08d48').image, 0, 0, s, s); g.strokeStyle = 'rgba(233,185,73,0.9)'; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(0, i * s / 8); g.lineTo(s, i * s / 8); g.stroke(); } for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * s / 4, 0); g.lineTo(i * s / 4, s); g.stroke(); } });
  const hullMat = new THREE.MeshStandardMaterial({ map: hullTex, roughness: 0.3, metalness: 0.35, envMap: env, envMapIntensity: 1.0 });
  hullTex.repeat.set(16, 6);
  // --- hub exterior (lathe segments; hangar door gap on +X; promenade glass band)
  const lathe = (pts, seg = 64, phiStart = 0, phiLen = Math.PI * 2) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), turbo ? Math.max(24, seg / 2) : seg, phiStart, phiLen);
  {
    const lower = new THREE.Mesh(lathe([[0, -150], [40, -146], [70, -132], [88, -116], [92, -100], [92, -4]]), hullMat); station.add(lower);
    const gapHalf = 0.4; // radians around +X (phi = pi/2)
    const band = new THREE.Mesh(lathe([[92, -4], [92, 32]], 64, Math.PI / 2 + gapHalf, Math.PI * 2 - gapHalf * 2), hullMat); station.add(band);
    const upper = new THREE.Mesh(lathe([[92, 32], [92, 38.5]]), hullMat); station.add(upper);
    const upper2 = new THREE.Mesh(lathe([[92, 54.6], [92, 66], [80, 70]]), hullMat); station.add(upper2);
    for (const y of [-100, -60, -20, 32, 38.4, 56]) { const r = new THREE.Mesh(new THREE.TorusGeometry(92.3, 0.5, 6, 128), gold); r.rotation.x = Math.PI / 2; r.position.y = y; station.add(r); }
    // hangar door frame (gold) + light strips
    const doorFrame = new THREE.Mesh(new THREE.TorusGeometry(1, 1, 1, 1), gold); doorFrame.visible = false;
    for (const yy of [-4, 32]) { const b = new THREE.Mesh(new THREE.BoxGeometry(3, 1.2, 76), gold); b.position.set(88, yy, 0); station.add(b); }
    for (const zz of [-37, 37]) { const b = new THREE.Mesh(new THREE.BoxGeometry(3, 37, 1.2), gold); b.position.set(88, 14, zz); station.add(b); }
    const doorGlow = new THREE.Mesh(new THREE.PlaneGeometry(72, 0.6), coolLine); doorGlow.position.set(89.6, -2.5, 0); doorGlow.rotation.y = Math.PI / 2; station.add(doorGlow);
  }
  // --- habitat rings (rotating), spokes, spire, dome, solar wings
  const rings = [];
  {
    const winTex = canvasTexture('v80-ringwin', 512, (g, s) => { g.fillStyle = '#d9dce2'; g.fillRect(0, 0, s, s); g.fillStyle = '#1a1c22'; g.fillRect(0, s * 0.44, s, s * 0.12); for (let i = 0; i < 32; i++) { g.fillStyle = hash(i, 3) > 0.25 ? '#ffd58a' : '#3a3d48'; g.fillRect(i * s / 32 + 2, s * 0.455, s / 32 - 4, s * 0.09); } g.fillStyle = '#c9a050'; g.fillRect(0, s * 0.2, s, 4); g.fillRect(0, s * 0.8, s, 4); });
    winTex.repeat.set(60, 1);
    const ringMat = new THREE.MeshStandardMaterial({ map: winTex, emissive: 0xffffff, emissiveMap: winTex, emissiveIntensity: 0.18, roughness: 0.35, metalness: 0.5, envMap: env });
    for (const [R, r, y, w] of [[330, 20, -8, 0.0], [470, 26, 0, 0.0], [610, 22, 10, 0.0]]) {
      const grp = new THREE.Group(); grp.position.y = y;
      const tor = new THREE.Mesh(new THREE.TorusGeometry(R, r, turbo ? 12 : 20, turbo ? 128 : 256), ringMat); tor.rotation.x = Math.PI / 2; grp.add(tor);
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const sp = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, R - 92, 12), titanium); sp.rotation.z = Math.PI / 2; sp.position.set(Math.cos(a) * (R + 92) / 2, 0, Math.sin(a) * (R + 92) / 2); sp.rotation.y = -a; grp.add(sp); }
      const trim = new THREE.Mesh(new THREE.TorusGeometry(R, r + 0.6, 4, turbo ? 128 : 256, Math.PI * 2), gold); trim.rotation.x = Math.PI / 2; trim.scale.set(1, 1, 0.04); grp.add(trim);
      station.add(grp); rings.push({ grp, omega: Math.sqrt(9.81 / R) }); // 1 g spin rate (rad/s) at the rim
    }
    const domeG = new THREE.SphereGeometry(86, turbo ? 32 : 64, 24, 0, Math.PI * 2, 0, Math.PI / 2); const dome = new THREE.Mesh(domeG, sapphire); dome.position.y = 70; station.add(dome);
    for (let i = 0; i < 12; i++) { const rib = new THREE.Mesh(new THREE.TorusGeometry(86.2, 0.35, 6, 48, Math.PI), gold); rib.rotation.y = i / 12 * Math.PI; rib.position.y = 70; station.add(rib); }
    for (const [yy, rr] of [[70 + 86 * Math.sin(0.5), 86 * Math.cos(0.5)], [70 + 86 * Math.sin(1.0), 86 * Math.cos(1.0)]]) { const p = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.35, 6, 96), gold); p.rotation.x = Math.PI / 2; p.position.y = yy; station.add(p); }
    const spire = new THREE.Mesh(lathe([[26, 0], [22, 120], [14, 380], [8, 560], [2, 640], [0, 660]], 32), new THREE.MeshPhysicalMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0.2, clearcoat: 1, envMap: env, side: THREE.DoubleSide, depthWrite: false })); spire.position.y = 150; station.add(spire);
    const spireCore = new THREE.Mesh(lathe([[6, 0], [5, 300], [2, 600], [0, 650]], 16), gold); spireCore.position.y = 150; station.add(spireCore);
    for (let i = 0; i < 18; i++) { const y = 160 + i * 30; const r = 26 - (22 * i) / 18; const band = new THREE.Mesh(new THREE.TorusGeometry(Math.max(2, r * (1 - i * 0.02)), 0.4, 6, 32), i % 3 ? gold : coolLine); band.rotation.x = Math.PI / 2; band.position.y = y; station.add(band); }
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(4, 16, 12), emissive(0xfff1c4, 4)); beacon.position.y = 812; station.add(beacon);
    // solar-gold collector wings
    const solarTex = canvasTexture('v80-solar', 256, (g, s) => { g.fillStyle = '#c99a3c'; g.fillRect(0, 0, s, s); g.strokeStyle = '#4a3511'; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * s / 8, 0); g.lineTo(i * s / 8, s); g.stroke(); g.beginPath(); g.moveTo(0, i * s / 8); g.lineTo(s, i * s / 8); g.stroke(); } });
    solarTex.repeat.set(4, 2);
    const solarMat = new THREE.MeshStandardMaterial({ map: solarTex, metalness: 1, roughness: 0.25, envMap: env, side: THREE.DoubleSide, emissive: 0x3a2400, emissiveIntensity: 0.25 });
    for (const s of [1, -1]) {
      const truss = new THREE.Mesh(new THREE.BoxGeometry(6, 6, 1500), titanium); truss.position.set(0, 330, s * 780); station.add(truss);
      for (let i = 0; i < 6; i++) { const panel = new THREE.Mesh(new THREE.BoxGeometry(260, 1.2, 190), solarMat); panel.position.set(s * 0 + (i % 2 ? 140 : -140), 330, s * (180 + Math.floor(i / 2) * 230 + 100)); station.add(panel); }
    }
  }
  // --- docked shuttles (outside arms) + planet + stars + sun
  let planetReady = Promise.resolve();
  const planet = new THREE.Group(); planet.name = 'V80_GLOWING_PLANET_BELOW'; planet.position.set(0, -(R_PLANET + ALT), 0); planet.rotation.set(Math.PI / 2, 0, 0.6); orbit.add(planet); // equator (not the pole) beneath the Ark
  {
    const pTexP = (async () => {
      const w = 1024, h = w / 2; const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); const img = g.createImageData(w, h);
      for (let y = 0; y < h; y++) {
        if (y % 64 === 63) await new Promise((r) => setTimeout(r, 0));
        const lat = (y / h - 0.5) * Math.PI;
        for (let x = 0; x < w; x++) {
          const lon = (x / w) * Math.PI * 2; const nx = Math.cos(lat) * Math.cos(lon), nz = Math.cos(lat) * Math.sin(lon), ny = Math.sin(lat);
          const e = fbm(nx * 2.2 + 7 + nz * 0.7, ny * 2.2 + nz * 2.0 + 3, 5);
          const ice = Math.abs(lat) > 1.25; let r, gg, b;
          if (ice) { r = 236; gg = 242; b = 248; } else if (e > 0.57) { const k = (e - 0.57) * 4; r = 52 + k * 70; gg = 104 + k * 40 - (e > 0.7 ? 30 : 0); b = 50 + k * 20; if (Math.abs(lat) < 0.3 && e > 0.6 && e < 0.63) { r += 50; gg += 25; } } else if (e > 0.54) { r = 40; gg = 120; b = 150; } else { const k = e / 0.54; r = 6 + k * 14; gg = 34 + k * 56; b = 92 + k * 92; }
          const o = (y * w + x) * 4; img.data[o] = r; img.data[o + 1] = gg; img.data[o + 2] = b; img.data[o + 3] = 255;
        }
      }
      g.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
    })();
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(R_PLANET, turbo ? 96 : 160, turbo ? 64 : 120), new THREE.MeshStandardMaterial({ color: 0x2a5a8a, roughness: 0.85, metalness: 0, emissive: 0x0a1630, emissiveIntensity: 0.25 }));
    planet.add(sphere);
    pTexP.then((t) => { sphere.material.map = t; sphere.material.emissiveMap = t; sphere.material.emissive.set(0xffffff); sphere.material.emissiveIntensity = 0.42; sphere.material.color.set(0xffffff); sphere.material.needsUpdate = true; stats.planetTexture = true; });
    planetReady = pTexP;
    const cTex = canvasTexture('v80-planetclouds', 512, (g, s) => { const img = g.createImageData(s, s); for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const n = fbm(x / 35 + 11, y / 18 + 5, 4); const a = Math.max(0, Math.min(1, (n - 0.5) * 3.0)); const o = (y * s + x) * 4; img.data[o] = img.data[o + 1] = img.data[o + 2] = 255; img.data[o + 3] = a * 235; } g.putImageData(img, 0, 0); }, { repeat: [1, 1] });
    const cloudSphere = new THREE.Mesh(new THREE.SphereGeometry(R_PLANET + 60, turbo ? 96 : 160, turbo ? 64 : 120), new THREE.MeshStandardMaterial({ map: cTex, transparent: true, depthWrite: false, roughness: 1 })); cloudSphere.name = 'PLANET_CLOUDS'; planet.add(cloudSphere);
    const atm = new THREE.Mesh(new THREE.SphereGeometry(R_PLANET * 1.035, 96, 64), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending,
      uniforms: { c: { value: new THREE.Color(0x4fa8ff) } },
      vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
      fragmentShader: 'uniform vec3 c; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(vN, vV)), 3.0); gl_FragColor = vec4(c * f * 1.6, f); }'
    }));
    planet.add(atm);
  }
  {
    const n = turbo ? 2500 : 6000; const pos = new Float32Array(n * 3); const col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const u = hash(i, 1) * 2 - 1, th = hash(i, 2) * Math.PI * 2; const r = 28000; const s = Math.sqrt(1 - u * u); pos[i * 3] = r * s * Math.cos(th); pos[i * 3 + 1] = Math.abs(r * u) * 0.9 + 400; pos[i * 3 + 2] = r * s * Math.sin(th); const k = 0.6 + hash(i, 3) * 0.4; col[i * 3] = k; col[i * 3 + 1] = k; col[i * 3 + 2] = k * (0.9 + hash(i, 4) * 0.2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const stars = new THREE.Points(g, new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true, fog: false, depthWrite: false })); stars.name = 'V80_STARFIELD'; orbit.add(stars);
    const sun = new THREE.Mesh(new THREE.SphereGeometry(500, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff4d6, fog: false })); sun.position.set(-14000, 7000, -22000); orbit.add(sun);
  }

  let RoundedBox = null; try { RoundedBox = (await import('three/addons/geometries/RoundedBoxGeometry.js')).RoundedBoxGeometry; } catch (_) { RoundedBox = null; }
  // ===================================================================== INTERIORS (station-local coordinates)
  const interiors = new THREE.Group(); interiors.name = 'V80_ARK_WALKABLE_INTERIORS'; station.add(interiors);
  const floorMat = (key, base, vein, rep) => { const t = marbleTex(key, base, vein).clone(); t.repeat.set(rep, rep); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.18, metalness: 0.1, envMap: env, envMapIntensity: 0.9 }); };
  const obsFloor = floorMat('obsidian', '#101116', '#b08d48', 6), calFloor = floorMat('calacatta', '#f3efe7', '#8f8577', 5), travFloor = floorMat('travertine', '#d8c9ac', '#a8946f', 4);
  const disc = (r, y, m, inner = 0) => { const g = inner ? new THREE.RingGeometry(inner, r, 96, 1) : new THREE.CircleGeometry(r, 96); g.rotateX(-Math.PI / 2); const ms = new THREE.Mesh(g, m); ms.position.y = y; interiors.add(ms); return ms; };
  const wallCyl = (r, y0, y1, m, phiStart = 0, phiLen = Math.PI * 2) => { const g = new THREE.CylinderGeometry(r, r, y1 - y0, turbo ? 48 : 96, 1, true, phiStart, phiLen); const ms = new THREE.Mesh(g, m); ms.position.y = (y0 + y1) / 2; ms.material.side = THREE.DoubleSide; interiors.add(ms); return ms; };
  const ceilingMat = new THREE.MeshStandardMaterial({ color: 0xece4d6, roughness: 0.7, side: THREE.DoubleSide, emissive: 0xfff1dc, emissiveIntensity: 0.32 });
  // ---- HANGAR (y 0..28)
  const hangarFloorTex = canvasTexture('v80-hangarfloor', 1024, (g, s) => { g.drawImage(marbleTex('obsidian', '#101116', '#b08d48').image, 0, 0, s, s); g.strokeStyle = '#e9b949'; g.lineWidth = 8; g.beginPath(); g.arc(s * 0.62, s * 0.38, s * 0.13, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.arc(s * 0.62, s * 0.62, s * 0.13, 0, Math.PI * 2); g.stroke(); g.lineWidth = 3; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(s * 0.8 + i * 10, s * 0.5 - 60); g.lineTo(s * 0.8 + i * 10, s * 0.5 + 60); g.stroke(); } g.fillStyle = '#e9b949'; g.font = 'bold 40px Georgia, serif'; g.fillText('BAY 01', s * 0.57, s * 0.25); g.fillText('BAY 02', s * 0.57, s * 0.8); });
  disc(86, 0.02, new THREE.MeshStandardMaterial({ map: hangarFloorTex, roughness: 0.2, metalness: 0.12, envMap: env }));
  const hangarWallMat = new THREE.MeshStandardMaterial({ map: hullTex, roughness: 0.4, metalness: 0.3, envMap: env });
  wallCyl(86, 0, 28, hangarWallMat, Math.PI / 2 + 0.44, Math.PI * 2 - 0.88);
  disc(86, 28, ceilingMat).rotation.x = Math.PI;
  for (const r of [30, 55, 78]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.35, 6, 96), white); t.rotation.x = Math.PI / 2; t.position.y = 27.5; interiors.add(t); }
  for (let i = 0; i < 16; i++) { const a = Math.PI / 2 + 0.5 + (i / 15) * (Math.PI * 2 - 1.0); const rib = new THREE.Mesh(new THREE.BoxGeometry(0.6, 28, 0.6), gold); rib.position.set(Math.sin(a) * 85.4, 14, Math.cos(a) * 85.4); interiors.add(rib); }
  const hangarSign = canvasTexture('v80-hangar-sign', 1024, (g, s) => { g.fillStyle = '#07090f'; g.fillRect(0, 0, s, s); g.fillStyle = '#f5c85b'; g.textAlign = 'center'; g.font = 'bold 96px Georgia, serif'; g.fillText('PROVADIA ORBITAL HABITAT ARK', s / 2, s * 0.45); g.font = '54px Georgia, serif'; g.fillStyle = '#bfefff'; g.fillText('CENTRAL SHUTTLE HANGAR · PEACEFUL CIVIL ORBIT', s / 2, s * 0.58); });
  hangarSign.repeat.set(1, 0.32); hangarSign.offset.set(0, 0.34);
  { const s = new THREE.Mesh(new THREE.PlaneGeometry(60, 6.6), new THREE.MeshStandardMaterial({ map: hangarSign, emissive: 0xffffff, emissiveMap: hangarSign, emissiveIntensity: 0.7 })); s.position.set(-85, 18, 0); s.rotation.y = Math.PI / 2; interiors.add(s); }
  // ---- OBSERVATION PROMENADE: 360° balcony ring OUTSIDE the hub (r 92..122, y 40..54) — sapphire glass floor & leaning
  //      outer wall so the planet below is visible; marble walkway hugging the hub wall.
  disc(100, 40, calFloor, 92);
  { const g = new THREE.RingGeometry(100, 122, 128, 1); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, sapphire); m.position.y = 39.98; interiors.add(m); }
  { const g = new THREE.RingGeometry(92, 122.4, 128, 1); g.rotateX(Math.PI / 2); const m = new THREE.Mesh(g, sapphire); m.position.y = 54.6; interiors.add(m); }
  { const g = new THREE.CylinderGeometry(118, 122.4, 14.6, turbo ? 64 : 128, 1, true); const m = new THREE.Mesh(g, sapphire); m.position.y = 47.3; interiors.add(m); }
  for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; const mul = new THREE.Mesh(new THREE.BoxGeometry(0.3, 14.8, 0.3), gold); mul.position.set(Math.cos(a) * 120.2, 47.3, Math.sin(a) * 120.2); mul.lookAt(0, 47.3, 0); mul.rotateX(0.29); interiors.add(mul); const rib = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.25, 30), gold); rib.position.set(Math.cos(a) * 107, 54.5, Math.sin(a) * 107); rib.lookAt(0, 54.5, 0); interiors.add(rib); const fr = rib.clone(); fr.position.y = 40.05; fr.scale.set(1, 1, 0.75); fr.position.set(Math.cos(a) * 111, 40.05, Math.sin(a) * 111); interiors.add(fr); }
  for (const r of [100, 122]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.18, 6, 160), gold); t.rotation.x = Math.PI / 2; t.position.y = 40.08; interiors.add(t); }
  { const t = new THREE.Mesh(new THREE.TorusGeometry(119.5, 0.22, 6, 160), gold); t.rotation.x = Math.PI / 2; t.position.y = 54.4; interiors.add(t); }
  wallCyl(92.2, 38.5, 54.6, new THREE.MeshStandardMaterial({ map: (() => { const t = marbleTex('calacatta', '#f3efe7', '#8f8577').clone(); t.repeat.set(24, 1); t.needsUpdate = true; return t; })(), roughness: 0.3, envMap: env, side: THREE.DoubleSide }));
  { const t = new THREE.Mesh(new THREE.TorusGeometry(92.6, 0.2, 6, 160), warmCove); t.rotation.x = Math.PI / 2; t.position.y = 54.0; interiors.add(t); const t2 = t.clone(); t2.position.y = 40.15; interiors.add(t2); }
  { const bg = new THREE.BoxGeometry(3.2, 0.45, 0.9); const benches = new THREE.InstancedMesh(bg, walnut, 24); const m4 = new THREE.Matrix4(); const q = new THREE.Quaternion(); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2 + 0.1; q.setFromAxisAngle(V(0, 1, 0), -a + Math.PI / 2); m4.compose(V(Math.cos(a) * 96, 40.45, Math.sin(a) * 96), q, V(1, 1, 1)); benches.setMatrixAt(i, m4); } interiors.add(benches); }
  { const potG = new THREE.CylinderGeometry(1.6, 1.3, 1.1, 20); const leafG = new THREE.IcosahedronGeometry(2.2, 1); leafG.translate(0, 3.0, 0); const trunkG = new THREE.CylinderGeometry(0.18, 0.25, 2.2, 6); trunkG.translate(0, 1.6, 0);
    const n = 16; const pots = new THREE.InstancedMesh(potG, gold, n), lv = new THREE.InstancedMesh(leafG, new THREE.MeshStandardMaterial({ color: 0x3f8f3a, roughness: 0.8 }), n), tr = new THREE.InstancedMesh(trunkG, new THREE.MeshStandardMaterial({ color: 0x5a3b22 }), n); const m4 = new THREE.Matrix4();
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + 0.3; m4.makeTranslation(Math.cos(a) * 96.5, 40.55, Math.sin(a) * 96.5); pots.setMatrixAt(i, m4); lv.setMatrixAt(i, m4); tr.setMatrixAt(i, m4); } interiors.add(pots, lv, tr);
  }
  // ---- BOTANICAL SKY-GARDEN ATRIUM (y 70, under the sapphire dome)
  const lawn = canvasTexture('v80-lawn', 256, (g, s) => { const img = g.createImageData(s, s); for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const n = fbm(x / 6, y / 6, 3) * 40 + hash(x, y) * 20; const o = (y * s + x) * 4; img.data[o] = 50 + n * 0.4; img.data[o + 1] = 110 + n; img.data[o + 2] = 46; img.data[o + 3] = 255; } g.putImageData(img, 0, 0); }, { repeat: [24, 24] });
  disc(86, 70, new THREE.MeshStandardMaterial({ map: lawn, roughness: 0.95 }));
  { const p = new THREE.RingGeometry(18, 24, 96, 1); p.rotateX(-Math.PI / 2); const m = new THREE.Mesh(p, travFloor); m.position.y = 70.03; interiors.add(m); }
  for (let i = 0; i < 4; i++) { const pg = new THREE.PlaneGeometry(5, 62); pg.rotateX(-Math.PI / 2); const m = new THREE.Mesh(pg, travFloor); m.position.set(Math.cos(i * Math.PI / 2) * 55, 70.03, Math.sin(i * Math.PI / 2) * 55); m.rotation.y = -i * Math.PI / 2 + Math.PI / 2; interiors.add(m); }
  { const basin = new THREE.Mesh(lathe([[0, 0], [14, 0], [14.5, 0.9], [13.6, 1.0], [13.2, 0.4], [0, 0.4]], 64), gold); basin.position.y = 70; interiors.add(basin); const water = new THREE.Mesh(new THREE.CircleGeometry(13.3, 64), new THREE.MeshPhysicalMaterial({ color: 0x2a7fb0, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.85, clearcoat: 1, envMap: env })); water.rotation.x = -Math.PI / 2; water.position.y = 70.75; interiors.add(water); const col = new THREE.Mesh(lathe([[1.6, 0], [1.0, 2], [0.8, 6], [2.8, 6.6], [0, 7]], 32), gold); col.position.y = 70.4; interiors.add(col); }
  {
    const trunkG = new THREE.CylinderGeometry(0.35, 0.6, 7, 8); trunkG.translate(0, 3.5, 0); const leafG = new THREE.IcosahedronGeometry(3.6, 1); leafG.translate(0, 8.8, 0);
    const n = turbo ? 28 : 46; const trunks = new THREE.InstancedMesh(trunkG, new THREE.MeshStandardMaterial({ color: 0x5a3b22, roughness: 0.9 }), n); const leaves = new THREE.InstancedMesh(leafG, new THREE.MeshStandardMaterial({ color: 0x3f8f3a, roughness: 0.8 }), n);
    const m4 = new THREE.Matrix4(); const q = new THREE.Quaternion(); const col = new THREE.Color();
    for (let i = 0; i < n; i++) { const a = hash(i, 9) * Math.PI * 2; const r = 30 + hash(i, 8) * 48; const s = 0.7 + hash(i, 7) * 0.7; if (Math.abs(Math.cos(a) * r) < 5 || Math.abs(Math.sin(a) * r) < 5) continue; q.setFromAxisAngle(V(0, 1, 0), a); m4.compose(V(Math.cos(a) * r, 70, Math.sin(a) * r), q, V(s, s, s)); trunks.setMatrixAt(i, m4); leaves.setMatrixAt(i, m4); leaves.setColorAt(i, col.setHSL(0.27 + hash(i, 6) * 0.1, 0.5, 0.3 + hash(i, 5) * 0.15)); }
    interiors.add(trunks, leaves);
    const flowerG = new THREE.SphereGeometry(0.5, 6, 4); const flowers = new THREE.InstancedMesh(flowerG, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }), 220);
    for (let i = 0; i < 220; i++) { const a = hash(i, 19) * Math.PI * 2; const r = 25 + hash(i, 18) * 58; m4.makeTranslation(Math.cos(a) * r, 70.3, Math.sin(a) * r); flowers.setMatrixAt(i, m4); flowers.setColorAt(i, col.setHSL(hash(i, 17) > 0.5 ? 0.95 : 0.12, 0.8, 0.6)); }
    interiors.add(flowers);
  }
  // ---- AEROSPACE TELEMETRY ROTUNDA (y -40..-26, r 60)
  disc(60, -40, obsFloor);
  wallCyl(60, -40, -26, new THREE.MeshStandardMaterial({ map: marbleTex('obsidian', '#101116', '#b08d48'), roughness: 0.25, envMap: env, side: THREE.DoubleSide }));
  disc(60, -25.6, ceilingMat).rotation.x = Math.PI;
  for (const r of [12, 24, 44]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.12, 6, 96), gold); t.rotation.x = Math.PI / 2; t.position.y = -39.95; interiors.add(t); }
  const holo = new THREE.Group(); holo.position.y = -32; interiors.add(holo);
  holo.add(new THREE.Mesh(new THREE.SphereGeometry(3.6, 32, 24), new THREE.MeshBasicMaterial({ color: 0x35c8ff, wireframe: true, transparent: true, opacity: 0.55 })));
  holo.add(new THREE.Mesh(new THREE.SphereGeometry(3.4, 32, 24), new THREE.MeshBasicMaterial({ color: 0x0b3d91, transparent: true, opacity: 0.5 })));
  for (const [r, tilt] of [[5.5, 0.4], [7.2, -0.25], [9.5, 0.9]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.04, 6, 96), new THREE.MeshBasicMaterial({ color: 0xf5c85b })); t.rotation.x = Math.PI / 2 + tilt; holo.add(t); }
  const holoBase = new THREE.Mesh(lathe([[5, 0], [5, 0.6], [3.5, 1.4], [0, 1.4]], 48), gold); holoBase.position.y = -40; interiors.add(holoBase);
  const rotundaScreens = [];
  for (let i = 0; i < 4; i++) {
    const c = document.createElement('canvas'); c.width = 640; c.height = 360; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(16, 9), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
    const a = Math.PI * 0.25 + i * Math.PI / 2; scr.position.set(Math.cos(a) * 58.6, -32.5, Math.sin(a) * 58.6); scr.lookAt(0, -32.5, 0); interiors.add(scr);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(16.8, 9.8, 0.3), gold); frame.position.copy(scr.position).multiplyScalar(1.004); frame.lookAt(0, -32.5, 0); interiors.add(frame);
    rotundaScreens.push({ c, t, scr });
  }
  // ---- SKY-APARTMENTS & COMMERCIAL BAYS (y -80, plate x[-40,40] z[-60,26])
  const AY = -80;
  { const g = new THREE.PlaneGeometry(80, 86); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, obsFloor); m.position.set(0, AY, -17); interiors.add(m); const c = new THREE.Mesh(g, ceilingMat); c.rotation.x = Math.PI; c.position.set(0, AY + 4.2, -17); interiors.add(c); }
  const travWall = new THREE.MeshStandardMaterial({ map: (() => { const t = marbleTex('travertine', '#d8c9ac', '#a8946f').clone(); t.repeat.set(3, 1); t.needsUpdate = true; return t; })(), roughness: 0.55, side: THREE.DoubleSide });
  const wall = (x0, z0, x1, z1, h = 4.2, m = travWall) => { const len = Math.hypot(x1 - x0, z1 - z0); const w = new THREE.Mesh(new THREE.BoxGeometry(len, h, 0.25), m); w.position.set((x0 + x1) / 2, AY + h / 2, (z0 + z1) / 2); w.rotation.y = -Math.atan2(z1 - z0, x1 - x0); interiors.add(w); return w; };
  // apartment A (x -38..-2, z 2..24) and B (x 2..38) with big space windows at z=24
  wall(-40, 3, -24, 3); wall(-18, 3, 18, 3); wall(24, 3, 40, 3); wall(0, 3, 0, 24.2); wall(-40, 3, -40, 24.2); wall(40, 3, 40, 24.2);
  for (const s of [-1, 1]) { const win = new THREE.Mesh(new THREE.PlaneGeometry(36, 3.9), sapphire); win.position.set(s * 20, AY + 2.1, 24.2); interiors.add(win); const sill = new THREE.Mesh(new THREE.BoxGeometry(36, 0.15, 0.6), gold); sill.position.set(s * 20, AY + 0.1, 24.0); interiors.add(sill); for (let k = 0; k <= 6; k++) { const mu = new THREE.Mesh(new THREE.BoxGeometry(0.12, 4.2, 0.12), gold); mu.position.set(s * (2 + k * 6), AY + 2.1, 24.2); interiors.add(mu); } }
  // corridor cove light + commercial bays (glass storefronts at z=-4)
  for (const s of [-1, 1]) { const cv = new THREE.Mesh(new THREE.BoxGeometry(80, 0.08, 0.2), warmCove); cv.position.set(0, AY + 4.05, s * 2.7); interiors.add(cv); }
  const bayNames = ['ORBITAL ATELIER · BAY 01', 'SKY-GARDEN CAFÉ · BAY 02', 'STARLIGHT GALLERY · BAY 03'];
  for (let i = 0; i < 3; i++) {
    const x = -26 + i * 26; const front = new THREE.Mesh(new THREE.PlaneGeometry(22, 4.0), glass); front.position.set(x, AY + 2, -4); interiors.add(front);
    wall(x - 12, -4, x - 12, -24); const backW = wall(x - 12, -24, x + 12, -24);
    const st = canvasTexture('v80-bay-' + i, 512, (g, s) => { g.fillStyle = '#07090f'; g.fillRect(0, 0, s, s); g.fillStyle = '#f5c85b'; g.textAlign = 'center'; g.font = 'bold 40px Georgia, serif'; g.fillText(bayNames[i], s / 2, s / 2 + 12); });
    st.repeat.set(1, 0.2); st.offset.set(0, 0.42);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(14, 1.1), new THREE.MeshStandardMaterial({ map: st, emissive: 0xffffff, emissiveMap: st, emissiveIntensity: 0.6 })); sg.position.set(x, AY + 3.55, -3.9); sg.rotation.y = Math.PI; interiors.add(sg);
    const counter = new THREE.Mesh(new THREE.BoxGeometry(8, 1.05, 1.2), walnut); counter.position.set(x, AY + 0.53, -18); interiors.add(counter); const top = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.08, 1.4), travertine); top.position.set(x, AY + 1.08, -18); interiors.add(top);
    void backW;
  }
  wall(-40, -4, -40, -24); wall(40, -4, 40, -24);
  // furnishing (apartment A detailed; B mirrored lighter)
  const leather = new THREE.MeshStandardMaterial({ color: 0x5a2b14, roughness: 0.55 });
  const ivory = new THREE.MeshStandardMaterial({ color: 0xe6dccb, roughness: 0.6 });
  const rbox = (w, h, d, m, x, y, z, ry = 0) => { const b = new THREE.Mesh(RoundedBox ? new RoundedBox(w, h, d, 3, Math.min(0.12, Math.min(w, h, d) * 0.3)) : new THREE.BoxGeometry(w, h, d), m); b.position.set(x, AY + y, z); b.rotation.y = ry; interiors.add(b); return b; };
  for (const s of [-1, 1]) {
    const cx = s * 20;
    // sofa (L), coffee table, rug, armchair
    rbox(6.2, 0.5, 2.0, s < 0 ? leather : ivory, cx - s * 2, 0.45, 14); rbox(6.2, 1.1, 0.5, s < 0 ? leather : ivory, cx - s * 2, 0.95, 13.1);
    rbox(2.2, 0.5, 4.2, s < 0 ? leather : ivory, cx - s * 4.9, 0.45, 16.0);
    rbox(3.4, 0.08, 1.8, travertine, cx - s * 2, 0.62, 17.2); rbox(0.1, 0.55, 0.1, gold, cx - s * 2 - 1.4, 0.3, 17.2); rbox(0.1, 0.55, 0.1, gold, cx - s * 2 + 1.4, 0.3, 17.2);
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(9, 6.5), new THREE.MeshStandardMaterial({ map: canvasTexture('v80-rug', 256, (g, z) => { g.fillStyle = '#5a1420'; g.fillRect(0, 0, z, z); g.strokeStyle = '#e9b949'; g.lineWidth = 6; g.strokeRect(14, 14, z - 28, z - 28); g.lineWidth = 2; g.strokeRect(30, 30, z - 60, z - 60); }), roughness: 0.95 })); rug.rotation.x = -Math.PI / 2; rug.position.set(cx - s * 2, AY + 0.02, 16); interiors.add(rug);
    // bed with headboard + nightstands + pendant
    rbox(5, 0.7, 6, ivory, cx + s * 11, 0.35, 8); rbox(5.2, 2.2, 0.35, s < 0 ? leather : walnut, cx + s * 11, 1.1, 4.9); rbox(5.1, 0.25, 2.2, new THREE.MeshStandardMaterial({ color: 0x8a6a3a, roughness: 0.7 }), cx + s * 11, 0.8, 10.4);
    for (const q of [-1, 1]) { rbox(1, 0.7, 1, walnut, cx + s * 11 + q * 3.3, 0.35, 5.6); const pend = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), warmCove); pend.position.set(cx + s * 11 + q * 3.3, AY + 2.6, 5.6); interiors.add(pend); }
    // kitchen island
    rbox(5, 1.0, 1.8, walnut, cx + s * 4, 0.5, 6.5); rbox(5.3, 0.1, 2.0, travertine, cx + s * 4, 1.05, 6.5);
    for (let k = -1; k <= 1; k++) { const pend = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.5, 16, 1, true), gold); pend.position.set(cx + s * 4 + k * 1.6, AY + 2.9, 6.5); interiors.add(pend); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), warmCove); bulb.position.set(cx + s * 4 + k * 1.6, AY + 2.65, 6.5); interiors.add(bulb); }
    // warm cove light around the ceiling
    for (const [x0, z0, x1, z1] of [[cx - 17.5, 3.4, cx + 17.5, 3.4], [cx - 17.5, 23.6, cx + 17.5, 23.6]]) { const cv = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 0.1, 0.18), warmCove); cv.position.set((x0 + x1) / 2, AY + 4.0, z0); interiors.add(cv); }
    // art panel + plant
    const art = canvasTexture('v80-art-' + s, 512, (g, z) => { const grd = g.createLinearGradient(0, 0, z, z); grd.addColorStop(0, '#0b0d14'); grd.addColorStop(1, '#2a2116'); g.fillStyle = grd; g.fillRect(0, 0, z, z); g.strokeStyle = '#e9b949'; g.lineWidth = 3; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(z * (0.3 + hash(i, s) * 0.4), z * (0.3 + hash(s, i) * 0.4), 20 + i * 14, 0, Math.PI * (0.6 + hash(i, i) * 1.2)); g.stroke(); } });
    const artM = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.6), new THREE.MeshStandardMaterial({ map: art, roughness: 0.4 })); artM.position.set(cx - s * 2, AY + 2.4, 3.2); interiors.add(artM);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.38, 0.9, 16), gold); pot.position.set(cx - s * 16, AY + 0.45, 21.5); interiors.add(pot); const leafy = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1, 1), new THREE.MeshStandardMaterial({ color: 0x3f8f3a, roughness: 0.8 })); leafy.position.set(cx - s * 16, AY + 1.9, 21.5); interiors.add(leafy);
  }
  // deed plaque in apartment A
  { const pt = canvasTexture('v80-deed-plaque', 512, (g, s) => { g.fillStyle = '#0b0d14'; g.fillRect(0, 0, s, s); g.strokeStyle = '#e9b949'; g.lineWidth = 10; g.strokeRect(12, 12, s - 24, s - 24); g.fillStyle = '#e9b949'; g.textAlign = 'center'; g.font = 'bold 40px Georgia, serif'; g.fillText('ORBITAL SKY-APARTMENT A', s / 2, 150); g.font = '30px Georgia, serif'; g.fillStyle = '#f4efe2'; g.fillText('OWNERSHIP DEED · REGIME B', s / 2, 230); g.fillText('PROVADIA COIN · CHAIN 777111', s / 2, 290); g.fillStyle = '#7ef29d'; g.fillText('0 FIAT RAILS', s / 2, 360); });
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshStandardMaterial({ map: pt, emissive: 0xffffff, emissiveMap: pt, emissiveIntensity: 0.45 })); pl.position.set(-38.85, AY + 1.8, 9); pl.rotation.y = Math.PI / 2; interiors.add(pl); }
  // Reflector mirror (World A vendored three/addons/objects/Reflector.js) — graceful fallback
  let mirrorInfo = { reflector: false, reason: 'pending' };
  (async () => {
    try {
      let Reflector = window.__v80Apis?.Reflector || null;
      if (!Reflector) Reflector = (await import('three/addons/objects/Reflector.js')).Reflector;
      const sz = turbo ? 256 : 1024;
      const m = new Reflector(new THREE.PlaneGeometry(3.2, 3.6), { textureWidth: sz, textureHeight: sz, color: 0xc9c4b8, clipBias: 0.003 });
      m.position.set(-24.6, AY + 2.0, 3.16); m.name = 'V80_APARTMENT_REFLECTOR_MIRROR'; interiors.add(m);
      const fr = new THREE.Mesh(new THREE.BoxGeometry(3.5, 3.9, 0.1), gold); fr.position.set(-24.6, AY + 2.0, 3.1); interiors.add(fr);
      mirrorInfo = { reflector: true, textureSize: sz };
    } catch (err) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.6), new THREE.MeshStandardMaterial({ color: 0xdfe3e8, metalness: 1, roughness: 0.02, envMap: env })); m.position.set(-24.6, AY + 2.0, 3.16); interiors.add(m);
      mirrorInfo = { reflector: false, reason: String(err && err.message || err).slice(0, 120), fallback: 'env-mapped polished mirror' };
    }
  })();
  // glass elevator core (z = -55) through all decks
  const ELEV = { x: 0, z: -55 };
  { const tubeG = new THREE.CylinderGeometry(3, 3, 160, 32, 1, true); const tube = new THREE.Mesh(tubeG, glass); tube.position.set(ELEV.x, -5, ELEV.z); interiors.add(tube); for (const y of [-80, -40, 0, 40, 70]) { const r = new THREE.Mesh(new THREE.TorusGeometry(3.05, 0.12, 6, 32), gold); r.rotation.x = Math.PI / 2; r.position.set(ELEV.x, y + 0.1, ELEV.z); interiors.add(r); const r2 = r.clone(); r2.position.y = y + 3.4; interiors.add(r2); } }
  { const door = new THREE.Mesh(new THREE.PlaneGeometry(4, 6), glass); door.position.set(0, 43, -92.0); interiors.add(door); const fr = new THREE.Mesh(new THREE.BoxGeometry(4.6, 6.4, 0.3), gold); fr.position.set(0, 43, -92.25); interiors.add(fr); }

  // ===================================================================== ZONES (station-local frame)
  const S = station; // static frame (rings rotate separately)
  addZone({ id: 'arkHangar', label: 'ARK · CENTRAL SHUTTLE HANGAR', frame: S, speed: 5, rects: [{ x0: -80, z0: -60, x1: 80, z1: 60, y: 0.02 }], spawn: { x: 20, z: 10, yaw: -Math.PI / 2 } });
  addZone({ id: 'arkPromenade', label: 'ARK · 360° SAPPHIRE OBSERVATION PROMENADE', frame: S, speed: 4, rects: [{ cx: 0, cz: 0, r0: 93.2, r1: 117, y: 40 }], spawn: { x: 0, z: 100, yaw: 0, pitch: -0.3 } });
  addZone({ id: 'arkAtrium', label: 'ARK · BOTANICAL SKY-GARDEN ATRIUM', frame: S, speed: 4, rects: [{ x0: -80, z0: -80, x1: 80, z1: 80, y: 70 }], spawn: { x: 0, z: -48, yaw: 0, pitch: 0.05 } });
  addZone({ id: 'arkRotunda', label: 'ARK · AEROSPACE TELEMETRY ROTUNDA', frame: S, speed: 4, rects: [{ x0: -56, z0: -58, x1: 56, z1: 56, y: -40 }], spawn: { x: 0, z: -50, yaw: 0, pitch: 0.02 } });
  addZone({ id: 'arkApartments', label: 'ARK · SKY-APARTMENTS & COMMERCIAL BAYS', frame: S, speed: 3.4, rects: [{ x0: -39.5, z0: -60, x1: 39.5, z1: -4.3, y: AY }, { x0: -39.5, z0: -4.3, x1: 39.5, z1: 2.7, y: AY }, { x0: -23.8, z0: 2.7, x1: -18.2, z1: 3.4, y: AY }, { x0: -39.5, z0: 3.4, x1: -0.3, z1: 23.8, y: AY }, { x0: 18.2, z0: 2.7, x1: 23.8, z1: 3.4, y: AY }, { x0: 0.3, z0: 3.4, x1: 39.5, z1: 23.8, y: AY }], spawn: { x: -21, z: 8, yaw: 0 } });
  const deckOf = { arkHangar: 0, arkPromenade: 40, arkAtrium: 70, arkRotunda: -40, arkApartments: AY };
  const deckMenu = buildDeckMenu();
  for (const [zid, y] of Object.entries(deckOf)) {
    addInteractable({ id: 'elev-' + zid, zone: zid, label: 'GLASS ELEVATOR · CHOOSE DECK', radius: 6, getWorldPos: (o) => (zid === 'arkPromenade' ? o.set(0, y, -94) : o.set(ELEV.x, y, ELEV.z)).applyMatrix4(S.matrixWorld), action: () => deckMenu.open() });
  }
  function buildDeckMenu() {
    const m = document.createElement('div'); m.id = 'v80-ark-deck-menu';
    m.style.cssText = 'display:none;position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:9930;background:rgba(6,10,18,.95);border:1.5px solid #f5c85b;border-radius:14px;padding:12px;color:#f6f1e7;font:12px system-ui;min-width:280px';
    m.innerHTML = '<b style="color:#f5c85b">ARK GLASS ELEVATOR</b><div data-l style="display:grid;gap:6px;margin-top:8px"></div>';
    document.body.appendChild(m);
    const list = m.querySelector('[data-l]');
    const decks = [['arkAtrium', '+70 · BOTANICAL SKY-GARDEN ATRIUM'], ['arkPromenade', '+40 · 360° OBSERVATION PROMENADE'], ['arkHangar', '0 · CENTRAL SHUTTLE HANGAR'], ['arkRotunda', '-40 · AEROSPACE TELEMETRY ROTUNDA'], ['arkApartments', '-80 · SKY-APARTMENTS & COMMERCIAL BAYS']];
    for (const [id, lab] of decks) { const b = document.createElement('button'); b.type = 'button'; b.textContent = lab; b.style.cssText = 'background:#0d1424;color:#f6f1e7;border:1px solid rgba(245,200,91,.45);border-radius:8px;padding:7px;cursor:pointer;text-align:left'; b.onclick = () => { m.style.display = 'none'; gotoDeck(id); }; list.appendChild(b); }
    const x = document.createElement('button'); x.type = 'button'; x.textContent = 'CLOSE'; x.style.cssText = 'margin-top:8px;background:#172136;color:#f6f1e7;border:1px solid #f5c85b;border-radius:8px;padding:5px 10px;cursor:pointer'; x.onclick = () => (m.style.display = 'none'); m.appendChild(x);
    return { open: () => (m.style.display = 'block'), el: m };
  }
  function gotoDeck(id) {
    const spawnAtElev = id === 'arkApartments' ? { x: 0, z: -50, yaw: 0 } : id === 'arkPromenade' ? { x: 0, z: -95, yaw: Math.PI, pitch: -0.25 } : { x: ELEV.x + 5, z: ELEV.z + 5, yaw: 0 };
    enterZone(id, spawnAtElev); setDeedContext(id === 'arkApartments' ? DEEDS.apartmentA : null); updateFlightButtons();
  }
  const DEEDS = {
    apartmentA: { skuId: 'WA26-ORBITAL-SKYAPT-A', title: 'PROVADIA Orbital Sky-Apartment A — Orbital Ownership Deed', assetType: 'WA26_REAL_ESTATE' },
    bay01: { skuId: 'WA26-ORBITAL-BAY-01', title: 'PROVADIA Orbital Commercial Bay 01 — Ownership Deed', assetType: 'WA26_REAL_ESTATE' },
    shuttle: { skuId: 'VEH-SHUTTLE-SOVEREIGN-01', title: 'PROVADIA Sovereign Passenger Space Shuttle — Spacecraft Deed', assetType: 'VEHICLE_SPACECRAFT', serverItemType: 'aircraft' }
  };
  addInteractable({ id: 'deedA', zone: 'arkApartments', label: 'ORBITAL OWNERSHIP DEED · COIN / CHAIN 777111', radius: 3.5, getWorldPos: (o) => o.set(-38.6, AY + 1.0, 9).applyMatrix4(S.matrixWorld), action: () => openRegimeBDeed(DEEDS.apartmentA) });
  addInteractable({ id: 'deedBay', zone: 'arkApartments', label: 'COMMERCIAL BAY DEED · COIN / CHAIN 777111', radius: 4, getWorldPos: (o) => o.set(-26, AY + 1.0, -6).applyMatrix4(S.matrixWorld), action: () => openRegimeBDeed(DEEDS.bay01) });

  // ===================================================================== SHUTTLES
  let shuttle = null; const parked = [];
  const flight = { phase: 'docked-starport', t: 0, saved: null, path: null };
  const loadShuttle = (async () => {
    try {
      const gl = await loadGLB(SHUTTLE_GLB);
      const o = cloneGLB(gl); o.name = 'V80_SOVEREIGN_PASSENGER_SPACE_SHUTTLE'; scene.add(o);
      shuttle = { obj: o, pv: vehicleExtras(o), bells: findNodes(o, /^PropulsionBell_/), screens: findNodes(o, /^FlightDeckScreen_/), plumes: [] };
      o.position.copy(PAD); o.rotation.set(0, 0, 0);
      // propulsion plumes (additive cones) — hidden until launch
      const plumeMat = new THREE.MeshBasicMaterial({ color: 0xffb36b, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
      for (const b of shuttle.bells) { const big = !/OMS/.test(b.name); const cone = new THREE.Mesh(new THREE.ConeGeometry(big ? 0.95 : 0.3, big ? 14 : 4, 20, 1, true), plumeMat); cone.position.y = -(big ? 2.3 : 0.7) - (big ? 7 : 2); cone.rotation.x = Math.PI; b.add(cone); shuttle.plumes.push(cone); }
      shuttle.plumeMat = plumeMat;
      shuttle.throat = []; o.traverse((m) => { if (m.isMesh && /Throat/.test(m.material?.name || '')) { m.material = m.material.clone(); shuttle.throat.push(m.material); } });
      // live telemetry canvases on the three flight-deck screens
      shuttle.canvases = shuttle.screens.map((sc) => { const c = document.createElement('canvas'); c.width = 512; c.height = 288; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; sc.traverse((m) => { if (m.isMesh) m.material = new THREE.MeshBasicMaterial({ color: 0x02040a }); }); const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.55), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); pl.rotation.y = Math.PI; pl.position.z = -0.013; sc.add(pl); return { c, t, name: sc.name }; });
      // two docked shuttles at the Ark (hangar bay 02 + exterior docking arm)
      for (const [p, ry] of [[V(24, 0.02, -22), -Math.PI / 2], [V(150, -60, 140), -Math.PI / 2 + 0.4]]) { const d = cloneGLB(gl); d.position.copy(p); d.rotation.y = ry; station.add(d); parked.push(d); }
      { const arm = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 120, 16), titanium); arm.position.set(120, -60, 110); arm.rotation.z = Math.PI / 2; arm.rotation.y = -0.75; station.add(arm); }
      setupShuttleZones();
      stats.glb = true;
    } catch (err) { stats.errors.push('shuttle glb: ' + String(err && err.message || err)); }
    stats.built = true;
  })();

  // starport zones -------------------------------------------------------
  addZone({ id: 'starportPlaza', label: 'ORBITAL STARPORT PLAZA', frame: null, speed: 4.5, rects: [{ x0: 6915, z0: 878, x1: 7085, z1: 1060, y: 0.01 }, { x0: 6993, z0: 1060, x1: 7007, z1: 1078, yFn: (x, z) => Math.max(0, Math.min(2, (z - 1060) / 18 * 2)) }, { x0: PAD.x - 30, z0: 1078, x1: PAD.x + 30, z1: PAD.z + 28, y: 2.0 }], spawn: { x: 7000, z: 1000, yaw: 0 } });
  addZone({ id: 'gantryBridge', label: 'BOARDING GANTRY · GLASS BRIDGE', frame: null, speed: 2.6, rects: [{ x0: PAD.x + 3.4, z0: PAD.z + 8.5, x1: PAD.x + 20.5, z1: PAD.z + 10.3, y: 5.22 }], spawn: { x: PAD.x + 19.5, z: PAD.z + 9.4, yaw: -Math.PI / 2 } });
  addInteractable({ id: 'gantryUp', zone: 'starportPlaza', label: 'RIDE GANTRY LIFT · BOARDING BRIDGE', radius: 6, getWorldPos: (o) => o.set(PAD.x + 19.6, 2, PAD.z + 9.4), action: () => enterZone('gantryBridge', { x: PAD.x + 19.5, z: PAD.z + 9.4, yaw: -Math.PI / 2 }) });
  addInteractable({ id: 'gantryDown', zone: 'gantryBridge', label: 'RIDE GANTRY LIFT DOWN · STARPORT PLAZA', radius: 2.2, getWorldPos: (o) => o.set(PAD.x + 20, 5.2, PAD.z + 9.4), action: () => enterZone('starportPlaza', { x: PAD.x + 18, z: PAD.z + 2, yaw: Math.PI }) });
  addInteractable({ id: 'platformToPlaza', zone: 'starportPlatform', label: 'ESCALATOR DOWN · ORBITAL STARPORT PLAZA', radius: 5, getWorldPos: (o) => o.set(7026, 14.8, 900), action: () => enterZone('starportPlaza', { x: 7022, z: 885, yaw: 0 }) });
  addInteractable({ id: 'plazaToPlatform', zone: 'starportPlaza', label: 'ESCALATOR UP · 420 km/h MAGLEV PLATFORM', radius: 6, getWorldPos: (o) => o.set(7026, 0, 882), action: () => enterZone('starportPlatform', { x: 7022, z: 900, yaw: Math.PI / 2 }) });

  function setupShuttleZones() {
    const pv = shuttle.pv; const fy = pv.floorY || 3.22;
    addZone({ id: 'shuttleCabin', label: 'SOVEREIGN SHUTTLE · PASSENGER CABIN & FLIGHT DECK', frame: shuttle.obj, speed: 2.4, eye: 1.62, rects: [{ x0: -0.5, z0: -10.6, x1: 0.5, z1: 10.2, y: fy }, { x0: -0.5, z0: 8.7, x1: 2.4, z1: 10.1, y: fy }, { x0: -0.55, z0: 10.1, x1: 0.55, z1: 10.9, y: fy }, { x0: -1.45, z0: 10.9, x1: 1.45, z1: 12.4, y: fy }], spawn: { x: 1.8, z: 9.4, yaw: -Math.PI / 2 } });
    addInteractable({ id: 'boardShuttle', zone: 'gantryBridge', label: 'BOARD SOVEREIGN PASSENGER SHUTTLE', radius: 3, getWorldPos: (o) => o.set(PAD.x + 4.2, 5.2, PAD.z + 9.4), enabled: () => flight.phase === 'docked-starport', action: () => { enterZone('shuttleCabin', { x: 1.8, z: 9.4, yaw: -Math.PI / 2 }); setDeedContext(DEEDS.shuttle); updateFlightButtons(); } });
    addInteractable({ id: 'cmdSeat', zone: 'shuttleCabin', label: 'TAKE COMMANDER SEAT · FLIGHT DECK', radius: 1.6, getWorldPos: (o) => { shuttle.obj.updateWorldMatrix(true, false); return o.set(0.78, fy + 0.4, 12.0).applyMatrix4(shuttle.obj.matrixWorld); }, action: () => sitCommander() });
    addInteractable({ id: 'exitShuttle', zone: 'shuttleCabin', label: 'EXIT SHUTTLE', radius: 2.0, getWorldPos: (o) => { shuttle.obj.updateWorldMatrix(true, false); return o.set(2.0, fy + 1, 9.4).applyMatrix4(shuttle.obj.matrixWorld); }, enabled: () => flight.phase === 'docked-starport' || flight.phase === 'docked-ark', action: () => { if (flight.phase === 'docked-ark') enterZone('arkHangar', { x: 20, z: 32, yaw: -Math.PI / 2 }); else enterZone('gantryBridge', { x: PAD.x + 6, z: PAD.z + 9.4, yaw: Math.PI / 2 }); setDeedContext(null); setTelemetry(null); updateFlightButtons(); } });
    addInteractable({ id: 'boardAtArk', zone: 'arkHangar', label: 'BOARD SHUTTLE · RETURN FLIGHT TO STARPORT', radius: 8, getWorldPos: (o) => { shuttle.obj.updateWorldMatrix(true, false); return o.set(3.5, 0.5, 9.4).applyMatrix4(shuttle.obj.matrixWorld); }, enabled: () => flight.phase === 'docked-ark', action: () => returnFlight() });
  }
  function sitCommander() {
    startRide({ frame: shuttle.obj, seatLocal: V(0.78, 3.4, 12.1), yawLocal: 0, eye: 0.98, label: 'SOVEREIGN SHUTTLE · COMMANDER SEAT', standLabel: flight.phase.startsWith('docked') ? 'STAND UP' : null, onStand: () => enterZone('shuttleCabin', { x: 0, z: 11.4, yaw: Math.PI }), hud: () => flightHud(), camFn: flight.phase === 'ascent' || flight.phase === 'approach' ? chaseCam : null });
    updateFlightButtons();
  }

  // live aerospace solver telemetry (real API) ----------------------------
  const tele = { sw224: null, sw222: null, sw225: null, sw223: null, aero400: null, pending: false };
  async function fetchAerospace() {
    if (tele.pending || (tele.sw224 && tele.sw222 && tele.sw225)) return; tele.pending = true;
    const crew = 58; // 56 passengers + 2 flight crew aboard the Sovereign shuttle
    const [a, b, c, d, e] = await Promise.all([
      runSolver('SW-224', { orbit1Km: V80_ORBITAL_LAYOUT.parkingOrbitKmForSolvers, orbit2Km: V80_ORBITAL_LAYOUT.stationOrbitKmForSolvers, payloadKg: 9000 }),
      runSolver('SW-222', { orbit1Km: V80_ORBITAL_LAYOUT.parkingOrbitKmForSolvers, orbit2Km: V80_ORBITAL_LAYOUT.stationOrbitKmForSolvers, ispSec: 320, wetMassKg: 48000 }),
      runSolver('SW-225', { orbit1Km: V80_ORBITAL_LAYOUT.parkingOrbitKmForSolvers, orbit2Km: 1950, crew, surfaceStayDays: 0, eclssRecoveryPct: 93 }),
      runSolver('SW-223', { orbit1Km: V80_ORBITAL_LAYOUT.parkingOrbitKmForSolvers, orbit2Km: 1050 }),
      runSolver('BUNDLE-SUITE-AERO-400', { workloadUnits: 4000, scaleMultiplier: 100 })
    ]);
    tele.sw224 = a; tele.sw222 = b; tele.sw225 = c; tele.sw223 = d; tele.aero400 = e; stats.solverCalls += 5; tele.pending = false;
    drawRotunda(); drawFlightDeck();
  }
  const o_ = (r) => (r && r.ok ? r.output : null);
  function solverRows(r, keys) { const o = o_(r); if (!o) return [[r ? (r.error || 'offline') : 'solving…', '']]; return keys.map(([k, lab, d, unit]) => [lab, `${fmt(o[k], d)} ${unit || ''}`]); }
  function drawPanel(c, title, sub, rows, accent = '#f5c85b') {
    const g = c.getContext('2d'); const W = c.width, H = c.height;
    g.fillStyle = '#04070d'; g.fillRect(0, 0, W, H); g.strokeStyle = accent; g.lineWidth = 4; g.strokeRect(5, 5, W - 10, H - 10);
    g.fillStyle = accent; g.font = `bold ${Math.round(H * 0.075)}px Georgia, serif`; g.fillText(title, 18, H * 0.13);
    g.fillStyle = '#7ef29d'; g.font = `${Math.round(H * 0.045)}px ui-monospace, monospace`; g.fillText(sub, 18, H * 0.21);
    g.font = `${Math.round(H * 0.058)}px ui-monospace, monospace`;
    rows.slice(0, 9).forEach(([a, b], i) => { g.fillStyle = '#bfefff'; g.fillText(a, 18, H * (0.31 + i * 0.075)); g.fillStyle = '#ffffff'; g.textAlign = 'right'; g.fillText(b, W - 18, H * (0.31 + i * 0.075)); g.textAlign = 'left'; });
  }
  function drawRotunda() {
    const defs = [
      ['SW-222 · HOHMANN 300→420 km', tele.sw222, [['totalDeltaVMs', 'total Δv', 1, 'm/s'], ['burn1DeltaVMs', 'burn 1', 1, 'm/s'], ['burn2DeltaVMs', 'burn 2', 1, 'm/s'], ['transferTimeMin', 'transfer', 1, 'min'], ['orbitalPeriod2Min', 'station period', 2, 'min'], ['propellantMassKg', 'propellant', 0, 'kg']]],
      ['SW-224 · ASCENT & 2-STAGE', tele.sw224, [['ascentDeltaVMs', 'ascent Δv', 0, 'm/s'], ['totalMissionDeltaVMs', 'mission Δv', 0, 'm/s'], ['grossLiftoffMassKg', 'GLOW', 0, 'kg'], ['payloadFractionPct', 'payload frac', 2, '%'], ['parkingOrbitPeriodMin', 'parking period', 2, 'min'], ['targetOrbitPeriodMin', 'target period', 2, 'min']]],
      ['SW-225 · LIFE SUPPORT (58 aboard)', tele.sw225, [['lifeSupportGrossKg', 'life support gross', 0, 'kg'], ['eclssRecoveredKg', 'ECLSS recovered', 0, 'kg'], ['co2ScrubbedKg', 'CO₂ scrubbed', 0, 'kg'], ['resupplyMassKg', 'resupply', 0, 'kg'], ['sortieDurationDays', 'sortie', 1, 'days']]],
      ['SW-223 · HOHMANN vs BI-ELLIPTIC', tele.sw223, [['hohmannDeltaVMs', 'Hohmann Δv', 1, 'm/s'], ['biEllipticDeltaVMs', 'bi-elliptic Δv', 1, 'm/s'], ['edelbaumSpiralDeltaVMs', 'Edelbaum spiral', 1, 'm/s'], ['spiralBurnDurationHours', 'spiral burn', 1, 'h']]]
    ];
    rotundaScreens.forEach((s, i) => { const [t, r, k] = defs[i]; const o = o_(r); drawPanel(s.c, t, o ? `${o.domainAlgorithm} · ${fmt(o.measuredLatencyMs, 2)} ms` : 'live solver', solverRows(r, k), i % 2 ? '#00e5ff' : '#f5c85b'); s.t.needsUpdate = true; });
  }
  function drawFlightDeck() {
    if (!shuttle?.canvases) return;
    for (const cv of shuttle.canvases) {
      if (/_L$/.test(cv.name)) drawPanel(cv.c, 'ASCENT · SW-224', o_(tele.sw224)?.domainAlgorithm || 'solving…', solverRows(tele.sw224, [['ascentDeltaVMs', 'ascent Δv', 0, 'm/s'], ['orbitRaiseDeltaVMs', 'orbit raise', 1, 'm/s'], ['totalMissionDeltaVMs', 'total Δv', 0, 'm/s'], ['targetOrbitPeriodMin', 'orbit period', 2, 'min'], ['liftoffThrustRequiredKn', 'liftoff thrust', 0, 'kN']]));
      else if (/_R$/.test(cv.name)) drawPanel(cv.c, 'LIFE SUPPORT · SW-225', o_(tele.sw225)?.domainAlgorithm || 'solving…', solverRows(tele.sw225, [['lifeSupportGrossKg', 'gross', 0, 'kg'], ['eclssRecoveredKg', 'ECLSS rec.', 0, 'kg'], ['co2ScrubbedKg', 'CO₂ scrub', 0, 'kg'], ['resupplyMassKg', 'resupply', 0, 'kg']]), '#00e5ff');
      else drawPanel(cv.c, 'FLIGHT · ' + flight.phase.toUpperCase(), 'in-world kinematics (measured each frame)', [['altitude (scene)', fmt(flight.alt || 0, 0) + ' m'], ['speed (scene)', fmt(flight.speed || 0, 0) + ' m/s'], ['Hohmann Δv SW-222', o_(tele.sw222) ? fmt(o_(tele.sw222).totalDeltaVMs, 1) + ' m/s' : '…'], ['station period', o_(tele.sw222) ? fmt(o_(tele.sw222).orbitalPeriod2Min, 2) + ' min' : '…'], ['souls aboard', '58']], '#7ef29d');
      cv.t.needsUpdate = true;
    }
  }
  function flightHud() {
    const a = o_(tele.sw224), b = o_(tele.sw222), c = o_(tele.sw225);
    return `<b style="color:#f5c85b">SOVEREIGN SHUTTLE · ${flight.phase.toUpperCase()}</b><br>alt(scene) ${fmt(flight.alt || 0, 0)} m · v ${fmt(flight.speed || 0, 0)} m/s<br>` +
      (a ? `SW-224 ascent Δv ${fmt(a.ascentDeltaVMs, 0)} m/s · mission Δv ${fmt(a.totalMissionDeltaVMs, 0)} m/s · period ${fmt(a.targetOrbitPeriodMin, 2)} min<br>` : 'SW-224 solving…<br>') +
      (b ? `SW-222 Hohmann 300→420 km Δv ${fmt(b.totalDeltaVMs, 1)} m/s · ${fmt(b.transferTimeMin, 1)} min<br>` : '') +
      (c ? `SW-225 life support ${fmt(c.lifeSupportGrossKg, 0)} kg · CO₂ ${fmt(c.co2ScrubbedKg, 0)} kg (58 aboard)` : '');
  }

  // ===================================================================== FLIGHT: launch / ascent / orbit / dock / return
  const flightUi = (() => {
    const b = document.createElement('button'); b.id = 'v80-launch-btn'; b.type = 'button';
    b.style.cssText = 'display:none;position:fixed;right:12px;bottom:150px;z-index:61;background:linear-gradient(135deg,#f5c85b,#b8862a);color:#07090f;border:0;border-radius:12px;padding:10px 14px;font:800 12px system-ui;letter-spacing:.04em;box-shadow:0 10px 28px rgba(0,0,0,.55);cursor:pointer;max-width:min(320px,80vw)';
    document.body.appendChild(b);
    const veil = document.createElement('div'); veil.id = 'v80-flight-veil'; veil.style.cssText = 'position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:58;transition:opacity .5s'; document.body.appendChild(veil);
    return { b, veil };
  })();
  function updateFlightButtons() {
    const z = getCore().activeZone?.id; const inPort = ['starportPlaza', 'gantryBridge', 'starportPlatform'].includes(z) || (z === 'shuttleCabin' && flight.phase === 'docked-starport') || (getCore().ride && flight.phase === 'docked-starport' && getCore().ride.frame === shuttle?.obj);
    const inArk = z && z.startsWith('ark') || (z === 'shuttleCabin' && flight.phase === 'docked-ark');
    if (inPort && flight.phase === 'docked-starport') { flightUi.b.style.display = 'block'; flightUi.b.textContent = 'BOARD & LAUNCH TO ORBITAL SPACE CITY'; flightUi.b.onclick = () => launch(); }
    else if (inArk && flight.phase === 'docked-ark') { flightUi.b.style.display = 'block'; flightUi.b.textContent = 'RETURN FLIGHT TO STARPORT (INSTANT)'; flightUi.b.onclick = () => returnFlight(); }
    else flightUi.b.style.display = 'none';
  }
  const chaseCam = (eye) => {
    const o = shuttle.obj; o.updateWorldMatrix(true, false);
    const fwd = V(0, 0, 1).transformDirection(o.matrixWorld), up = V(0, 1, 0).transformDirection(o.matrixWorld);
    const pos = o.position.clone().addScaledVector(fwd, -62).addScaledVector(up, 16).add(V(22, 0, 0));
    return { pos: pos.toArray(), look: o.position.clone().addScaledVector(fwd, 10).toArray(), showPlayer: false };
  };
  function saveEnv() { if (!flight.saved) flight.saved = { bg: scene.background, fog: scene.fog, far: camera.far, near: camera.near, fogDensity: scene.fog?.density, fogColor: scene.fog?.color?.clone() }; }
  function restoreEnv() {
    const s = flight.saved; if (!s) return;
    scene.background = s.bg; scene.fog = s.fog; if (scene.fog && s.fogDensity !== undefined) { scene.fog.density = s.fogDensity; scene.fog.color.copy(s.fogColor); }
    camera.far = s.far; camera.near = s.near; camera.updateProjectionMatrix(); flight.saved = null;
    for (const [o, v] of hiddenTop) o.visible = v; hiddenTop.length = 0;
    orbit.visible = false; clouds.visible = false;
  }
  const hiddenTop = [];
  function enterOrbitEnv() {
    saveEnv(); scene.background = new THREE.Color(0x01020a); scene.fog = null;
    camera.far = 34000; camera.near = 0.3; camera.updateProjectionMatrix();
    hiddenTop.length = 0;
    for (const ch of scene.children) { if (ch === orbit || ch.isLight || ch === shuttle?.obj || ch.isCamera) continue; let hasLight = false; ch.traverse((d) => { if (d.isLight) hasLight = true; }); if (hasLight) continue; hiddenTop.push([ch, ch.visible]); ch.visible = false; }
    orbit.visible = true; clouds.visible = false;
  }
  function setEngines(k) {
    if (!shuttle) return; shuttle.plumeMat.opacity = Math.min(0.85, k * 0.85); for (const p of shuttle.plumes) p.scale.set(1, 0.4 + k * 0.9 + Math.sin(performance.now() * 0.03) * 0.05 * k, 1);
    for (const m of shuttle.throat) m.emissiveIntensity = 2 + k * 10;
  }
  function launch() {
    if (!shuttle || !flight.phase.startsWith('docked-starport')) return false;
    stats.launches++; fetchAerospace();
    flight.phase = 'ascent'; flight.t = 0; saveEnv(); clouds.visible = true; setSkip(null); setDeedContext(null);
    shuttle.obj.position.copy(PAD); shuttle.obj.rotation.set(0, 0, 0); flight.prev = shuttle.obj.position.clone();
    sitCommander(); updateFlightButtons();
    return true;
  }
  const skyBlue = new THREE.Color(0x7ba4c9), space = new THREE.Color(0x02030a);
  function updateFlight(dt) {
    if (!shuttle) return;
    const o = shuttle.obj;
    if (flight.phase === 'ascent') {
      flight.t += dt; const t = flight.t;
      // kinematics: hover (0-4 s) → pitch-up climb (4-12 s) → boost through the cloud deck (12-17 s)
      const alt = t < 4 ? 6 * smooth01(t / 4) : t < 12 ? 6 + 300 * Math.pow((t - 4) / 8, 2) : 306 + 180 * (t - 12) + 60 * (t - 12) * (t - 12);
      const pitch = t < 4 ? 0 : Math.min(1.15, (t - 4) / 8 * 1.15);
      o.position.set(PAD.x, PAD.y + alt, PAD.z + (t > 4 ? 40 * Math.pow((t - 4) / 8, 2) * 3 : 0));
      o.rotation.set(-pitch, 0, 0);
      setEngines(t < 4 ? 0.35 + t * 0.1 : 1);
      const k = Math.min(1, Math.max(0, (alt - 300) / 900));
      if (!(scene.background && scene.background.isColor)) scene.background = new THREE.Color();
      scene.background.copy(skyBlue).lerp(space, k);
      if (scene.fog && flight.saved?.fogDensity !== undefined) scene.fog.density = flight.saved.fogDensity * (1 - k);
      if (camera.far < 3000) { camera.far = 3000; camera.updateProjectionMatrix(); }
      if (alt > 980 && alt < 1150) flightUi.veil.style.opacity = String(Math.min(0.92, (alt - 980) / 120));
      if (alt >= 1150) { beginApproach(); }
    } else if (flight.phase === 'approach') {
      flight.t += dt; const u = Math.min(1, flight.t / flight.dur); const e = 1 - Math.pow(1 - u, 2.2);
      const p = flight.path.getPointAt(e); const ahead = flight.path.getPointAt(Math.min(1, e + 0.01));
      o.position.copy(p).add(ORB); const dir = ahead.clone().sub(p);
      if (dir.lengthSq() > 1e-6) { const yaw = Math.atan2(dir.x, dir.z); const pitch = Math.atan2(dir.y, Math.hypot(dir.x, dir.z)); o.rotation.set(-pitch * (1 - u), yaw, 0, 'YXZ'); }
      setEngines(Math.max(0.15, 1 - u * 1.2));
      if (flight.t > 0.6) flightUi.veil.style.opacity = '0';
      if (u >= 1) dockAtArk();
    }
    // kinematics telemetry (measured from the frame-to-frame motion)
    if (flight.prev) { const d = o.position.distanceTo(flight.prev); flight.speed = dt > 0 ? d / dt : 0; flight.prev.copy(o.position); }
    flight.alt = flight.phase === 'approach' || flight.phase === 'docked-ark' ? R_PLANET + ALT - R_PLANET + (o.position.y - ORB.y) : o.position.y - PAD.y;
  }
  function smooth01(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  function beginApproach() {
    enterOrbitEnv(); flight.phase = 'approach'; flight.t = 0; flight.dur = 16;
    const pts = [V(2900, -320, 1400), V(1600, -140, 700), V(520, -10, 160), V(170, 6, 6), V(24, 0.6, 22)];
    flight.path = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    shuttle.obj.position.copy(pts[0]).add(ORB); flight.prev = shuttle.obj.position.clone();
    getCore().ride && (getCore().ride.camFn = chaseCam);
  }
  function dockAtArk() {
    flight.phase = 'docked-ark'; setEngines(0);
    const o = shuttle.obj; o.position.copy(ORB).add(V(24, 0.02, 22)); o.rotation.set(0, -Math.PI / 2, 0);
    enterZone('arkHangar', { x: 20, z: 34, yaw: -Math.PI / 2 + 0.5 }); updateFlightButtons(); drawFlightDeck();
  }
  function returnFlight() {
    if (!shuttle) return false; stats.returns++;
    flightUi.veil.style.background = '#000'; flightUi.veil.style.opacity = '1';
    setTimeout(() => {
      restoreEnv(); setEngines(0);
      shuttle.obj.position.copy(PAD); shuttle.obj.rotation.set(0, 0, 0); flight.phase = 'docked-starport'; flight.prev = null;
      enterZone('gantryBridge', { x: PAD.x + 6, z: PAD.z + 9.4, yaw: Math.PI / 2 }); updateFlightButtons();
      setTimeout(() => { flightUi.veil.style.opacity = '0'; setTimeout(() => (flightUi.veil.style.background = '#fff'), 600); }, 150);
    }, 380);
    return true;
  }
  // if the player walks/teleports into orbit zones without flying (debug), make sure env is right
  function ensureEnvForZone() {
    const z = getCore().activeZone?.id; const inArk = !!(z && z.startsWith('ark')) || flight.phase === 'docked-ark' && (z === 'shuttleCabin' || (getCore().ride && getCore().ride.frame === shuttle?.obj));
    if (inArk && !orbit.visible) enterOrbitEnv();
    if (!inArk && orbit.visible && flight.phase !== 'approach' && getCore().mode !== 'cinematic') { restoreEnv(); if (flight.phase === 'docked-ark') { /* left the ark by other means */ } }
  }

  // ===================================================================== API + debug teleports / screenshots
  const api = {
    layout: V80_ORBITAL_LAYOUT, ready: () => stats.built, loadShuttle,
    goto(name) {
      setSkip(null); setTelemetry(null);
      const T = window.__v80Apis?.transit; T?.hidePip?.();
      if (name === 'starport') { enterZone('starportPlaza', { x: 7000, z: 1010, yaw: 0, pitch: 0.12 }); updateFlightButtons(); return true; }
      if (name === 'gantry') { enterZone('gantryBridge', { x: PAD.x + 17, z: PAD.z + 9.4, yaw: -Math.PI / 2 }); updateFlightButtons(); return true; }
      if (name === 'cabin') { if (flight.phase !== 'docked-starport') returnFlight(); enterZone('shuttleCabin', { x: 0, z: -8, yaw: 0 }); setDeedContext(DEEDS.shuttle); updateFlightButtons(); return true; }
      if (name === 'flightDeck') { enterZone('shuttleCabin', { x: 0, z: 10.9, yaw: 0, pitch: -0.05 }); fetchAerospace(); drawFlightDeck(); updateFlightButtons(); return true; }
      const deck = { hangar: 'arkHangar', promenade: 'arkPromenade', atrium: 'arkAtrium', rotunda: 'arkRotunda', apartment: 'arkApartments' }[name];
      if (deck) { if (flight.phase === 'docked-starport' && shuttle) { flight.phase = 'docked-ark'; shuttle.obj.position.copy(ORB).add(V(24, 0.02, 22)); shuttle.obj.rotation.set(0, -Math.PI / 2, 0); } enterOrbitEnv(); gotoDeck(deck); fetchAerospace(); return true; }
      return false;
    },
    launch, returnFlight, flightState: () => ({ phase: flight.phase, t: +flight.t.toFixed(2), alt: Math.round(flight.alt || 0), speed: Math.round(flight.speed || 0) }),
    openDeed: (k = 'apartmentA') => openRegimeBDeed(DEEDS[k]), DEEDS,
    telemetry: () => ({ sw224: o_(tele.sw224), sw222: o_(tele.sw222), sw225: o_(tele.sw225), sw223: o_(tele.sw223), aero400: o_(tele.aero400) }), fetchAerospace,
    mirror: () => mirrorInfo,
    shot(name) { return shots[name] ? shots[name]() : false; }
  };
  const shots = {
    async v80_07() { // shuttle on pad + boarding gantry; flight-deck inset with live solver screens
      await fetchAerospace(); drawFlightDeck(); if (flight.phase !== 'docked-starport') returnFlight();
      restoreEnv(); shuttle.obj.position.copy(PAD); shuttle.obj.rotation.set(0, 0, 0); shuttle.obj.updateWorldMatrix(true, true);
      setCinematic([PAD.x - 34, 8.0, PAD.z + 42], [PAD.x + 3, 5.8, PAD.z + 1], {});
      const e = V(0.0, 4.95, 11.9).applyMatrix4(shuttle.obj.matrixWorld); const l = V(0, 4.65, 13.45).applyMatrix4(shuttle.obj.matrixWorld);
      window.__v80Apis?.transit?.pip?.({ pos: e.toArray(), look: l.toArray(), fov: 66 }, 'LIVE · FLIGHT DECK · SW-224 / SW-222 / SW-225');
      return true;
    },
    v80_07_cockpit() { api.goto('flightDeck'); return true; },
    async v80_08() { // colossal exterior in orbit
      api.goto('hangar'); await planetReady; for (const r of rings) r.grp.rotation.y = 0.5; window.__v80Apis?.transit?.hidePip?.(); enterOrbitEnv();
      if (shuttle) { const p = flight.path ? null : null; void p; const pts = [V(560, 40, 300), V(380, 20, 150)]; shuttle.obj.position.copy(ORB).add(pts[0]); shuttle.obj.lookAt(ORB.clone().add(pts[1])); setEngines(0.6); }
      setCinematic([ORB.x + 860, ORB.y + 210, ORB.z + 980], [ORB.x - 20, ORB.y + 40, ORB.z - 40], {});
      return true;
    },
    async v80_09() { // promenade looking out at the planet + atrium inset
      api.goto('promenade'); await planetReady; for (const r of rings) r.grp.rotation.y = 0; enterZone('arkPromenade', { x: 90, z: 52, yaw: 1.3, pitch: -0.34 });
      setTimeout(() => { station.updateWorldMatrix(true, true); const e = V(0, 71.7, -60).applyMatrix4(station.matrixWorld); const l = V(0, 74, 10).applyMatrix4(station.matrixWorld); window.__v80Apis?.transit?.pip?.({ pos: e.toArray(), look: l.toArray(), fov: 74 }, 'LIVE · BOTANICAL SKY-GARDEN ATRIUM'); }, 50);
      return true;
    },
    async v80_10() { // furnished apartment + 2-rail deed
      api.goto('apartment'); await planetReady; window.__v80Apis?.transit?.hidePip?.(); enterZone('arkApartments', { x: -2.5, z: 4.6, yaw: -1.0, pitch: -0.07 }); setDeedContext(DEEDS.apartmentA);
      return openRegimeBDeed(DEEDS.apartmentA);
    }
  };
  window.__v80Apis = window.__v80Apis || {}; window.__v80Apis.orbital = api;

  // ===================================================================== frame
  let slow = 0;
  function update(dt) {
    dt = Math.min(dt, 0.05);
    if (orbit.visible) { for (const r of rings) r.grp.rotation.y += r.omega * dt * 0.25; holo.rotation.y += dt * 0.3; const cl = planet.getObjectByName('PLANET_CLOUDS'); if (cl) cl.rotation.y += dt * 0.002; }
    updateFlight(dt);
    if (++slow % 20 === 0) { ensureEnvForZone(); updateFlightButtons(); const z = getCore().activeZone?.id; if (z === 'shuttleCabin' || z === 'arkRotunda' || flight.phase !== 'docked-starport') { fetchAerospace(); if (slow % 40 === 0) drawFlightDeck(); } if (getCore().mode === 'idle' && orbit.visible) restoreEnv(); }
    port.visible = clouds.visible || camera.position.distanceTo(PAD) < (turbo ? 700 : 1600);
    if (shuttle && !orbit.visible && flight.phase === 'docked-starport') shuttle.obj.visible = port.visible;
    tick(dt);
  }
  function dispose() { restoreEnv(); scene.remove(port, clouds, orbit); if (shuttle) scene.remove(shuttle.obj); flightUi.b.remove(); flightUi.veil.remove(); deckMenu.el.remove(); delete window.__v80Apis.orbital; for (const g of disposables) g.dispose?.(); }
  function statsFn() { return { module: 'v80_starport_shuttle_and_orbital_city', built: stats.built, shuttleGlb: stats.glb, flight: api.flightState(), launches: stats.launches, returns: stats.returns, solverCalls: stats.solverCalls, telemetryOk: { sw224: !!o_(tele.sw224), sw222: !!o_(tele.sw222), sw225: !!o_(tele.sw225), sw223: !!o_(tele.sw223) }, mirror: mirrorInfo, rings: rings.length, weapons: 0, errors: stats.errors.concat(getCore().errors) }; }
  return { update, dispose, stats: statsFn, api };
}
export default mount;
