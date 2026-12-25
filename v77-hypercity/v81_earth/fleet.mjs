// /v77-hypercity/v81_earth/fleet.mjs
// PROVADIA v81 — boardable, pilotable maritime + subsea fleet for the Earth Dimension.
// First-party GLBs from scripts/v81_build_vessel_glbs.mjs (assets/vessels_glb/). Surface vessels ride the CPU Gerstner
// sampler (heave / pitch / roll from 4-point hull sampling), follow shipping lanes found in the real OSM sea mask, moor
// at berths near the quay, spin propellers and leave Kelvin wakes. Subsea craft patrol the station / Atlantis field.
// The SW-336 custom hull is parsed from the solver's own binary glTF and gets live GZ (interpolated from the solver's
// gzCurve at the instantaneous heel) and live resistance/power from re-solving SW-336 at the current speed; the
// glass-dome submersible shows live SW-336 pillar-4 titanium pressure-hull stress at the current depth. A PROVADIA Production.
import { patchMaterial } from './shading.mjs';
import { pressureAtDepth } from './geo.mjs';
import { textSprite } from './street.mjs';

export const VESSELS = {
  CONTAINER_SHIP: 'provadia_container_carrier_v81.glb', SUPERYACHT: 'provadia_obsidian_superyacht_v81.glb', PASSENGER_FERRY: 'provadia_harbor_passenger_ferry_v81.glb',
  SAILBOAT: 'provadia_gold_line_sailboat_v81.glb', RESEARCH_VESSEL: 'provadia_oceanographic_research_vessel_v81.glb', HARBOR_TUG: 'provadia_harbor_tug_v81.glb',
  TOURING_SUBMARINE: 'provadia_touring_submarine_v81.glb', GLASS_DOME_SUBMERSIBLE: 'provadia_glass_dome_research_submersible_v81.glb', WORK_CLASS_ROV: 'provadia_work_class_rov_v81.glb',
  SURVEY_AUV: 'provadia_survey_auv_v81.glb', GLASS_TUBE_TRANSIT_POD: 'provadia_glass_tube_transit_pod_v81.glb'
};
const KN = 0.514444;

export class Fleet {
  constructor({ THREE, U, loader, ocean, apiBase, basePath = '/assets/vessels_glb/' }) {
    this.THREE = THREE; this.U = U; this.loader = loader; this.ocean = ocean; this.apiBase = apiBase; this.basePath = basePath;
    this.group = new THREE.Group(); this.group.name = 'V81_FLEET';
    this.templates = new Map(); this.vessels = []; this.player = null; this.custom = null; this.ropes = [];
    this.stats = { glbLoaded: 0, glbFailed: 0, glbMs: {}, glbBytes: {}, spawned: 0, solverCalls: 0, solverErrors: 0, pressureCalls: 0 };
    this.telemetry = null; this.subTelemetry = null; this._lastSolve = -1e9; this._lastPressure = -1e9; this._lastPressureDepth = -1e9;
  }
  async template(kind) {
    if (this.templates.has(kind)) return this.templates.get(kind);
    const p = (async () => {
      const t0 = performance.now(); const url = this.basePath + VESSELS[kind];
      const g = await this.loader.loadAsync(url);
      g.scene.traverse((o) => { if (o.isMesh) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach((m) => patchMaterial(m, this.U, { key: 'vessel' })); } });
      this.stats.glbLoaded++; this.stats.glbMs[kind] = Math.round(performance.now() - t0);
      const spec = (g.scene.userData && g.scene.userData.provadiaVessel) || (g.parser && g.parser.json.scenes[0].extras && g.parser.json.scenes[0].extras.provadiaVessel) || {};
      return { scene: g.scene, spec, json: g.parser ? { generator: g.parser.json.asset.generator, nodes: g.parser.json.nodes.length, meshes: g.parser.json.meshes.length, materials: g.parser.json.materials.length } : null };
    })().catch((e) => { this.stats.glbFailed++; this.lastError = kind + ': ' + (e && e.message || e); throw e; });
    this.templates.set(kind, p); return p;
  }
  async spawn(kind, { x, z, yaw = 0, mode = 'moored', lane = null, depth = 0, speedKn = 0, name = null }) {
    const T = await this.template(kind); const obj = T.scene.clone(true); obj.name = 'V81_VESSEL_' + kind;
    const props = []; obj.traverse((o) => { if (/^(Propeller|Thruster)_/.test(o.name)) props.push(o); if (/^Sail_/.test(o.name)) o.userData.sway = true; });
    const spec = { ...T.spec }; const v = { id: kind + '-' + this.vessels.length, kind, name: name || spec.kind || kind, obj, spec, props, x, z, y: -depth, yaw, speed: speedKn * KN, target: speedKn * KN, rudder: 0, mode, lane, subsea: !!spec.subsea, depth, heel: 0, pitch: 0, vy: 0 };
    if (lane && lane.pts && lane.pts[0] && lane.pts[0].y !== undefined) v.y = lane.pts[0].y;
    obj.position.set(x, v.y, z); obj.rotation.y = yaw; this.group.add(obj); this.vessels.push(v); this.stats.spawned++;
    return v;
  }
  /** Choose berths + lanes from a water test (local coords) around a harbour centre. */
  planHarbor(isWater, center, radius = 2600) {
    const water = []; const berths = [];
    for (let r = 120; r <= radius; r += 60) for (let k = 0; k < Math.max(12, Math.round(r / 22)); k++) {
      const a = k / Math.max(12, Math.round(r / 22)) * Math.PI * 2; const x = center.x + Math.cos(a) * r, z = center.z + Math.sin(a) * r; const w = isWater(x, z); if (!w) continue;
      water.push({ x, z, r, a });
      // berth = water point with land within 45 m
      let nearLand = false; for (let q = 0; q < 8 && !nearLand; q++) { const b = q / 8 * Math.PI * 2; if (isWater(x + Math.cos(b) * 45, z + Math.sin(b) * 45) === false) nearLand = true; }
      let open = true; for (let q = 0; q < 8 && open; q++) { const b = q / 8 * Math.PI * 2; if (isWater(x + Math.cos(b) * 14, z + Math.sin(b) * 14) === false) open = false; }
      if (nearLand && open && r < radius * 0.6) berths.push({ x, z, a });
    }
    // lane: the largest radius ring arc that is fully water, else a polyline through the farthest water points
    const lanes = [];
    for (const R of [radius * 0.9, radius * 0.7, radius * 0.5]) {
      const ring = water.filter((p) => Math.abs(p.r - R) < 40).sort((a, b) => a.a - b.a); if (ring.length < 6) continue;
      const pts = []; for (const p of ring) { if (pts.length && Math.hypot(p.x - pts[pts.length - 1].x, p.z - pts[pts.length - 1].z) > 260) { if (pts.length > 4) lanes.push(pts.slice()); pts.length = 0; } pts.push(p); }
      if (pts.length > 4) lanes.push(pts.slice());
    }
    return { water: water.length, berths, lanes };
  }
  async populateHarbor(isWater, center, { heavy = true } = {}) {
    const plan = this.planHarbor(isWater, center); this.plan = { water: plan.water, berths: plan.berths.length, lanes: plan.lanes.length };
    const moor = ['SUPERYACHT', 'SUPERYACHT', 'SAILBOAT', 'SAILBOAT', 'HARBOR_TUG', 'PASSENGER_FERRY', 'RESEARCH_VESSEL', 'SAILBOAT'];
    const used = [];
    for (const kind of moor) {
      const b = plan.berths.find((p) => used.every((u) => Math.hypot(u.x - p.x, u.z - p.z) > 70)); if (!b) break; used.push(b);
      await this.spawn(kind, { x: b.x, z: b.z, yaw: b.a + Math.PI / 2, mode: 'moored' }).catch(() => null);
    }
    const laneKinds = heavy ? ['CONTAINER_SHIP', 'PASSENGER_FERRY', 'SUPERYACHT', 'HARBOR_TUG', 'SAILBOAT', 'RESEARCH_VESSEL'] : ['PASSENGER_FERRY', 'SAILBOAT', 'HARBOR_TUG'];
    plan.lanes.forEach((ln, i) => { const kind = laneKinds[i % laneKinds.length]; const p = ln[0]; this.spawn(kind, { x: p.x, z: p.z, yaw: 0, mode: 'lane', lane: { pts: ln, i: 1, dir: 1 }, speedKn: kind === 'CONTAINER_SHIP' ? 12 : 9 }).catch(() => null); });
    if (!plan.lanes.length && plan.water > 6) { const far = plan.berths.length ? plan.berths : []; }
    return this.plan;
  }
  /** Open-ocean scatter (no OSM mask): ships on circles around the point. */
  async populateOpenSea(center) {
    const kinds = ['CONTAINER_SHIP', 'RESEARCH_VESSEL', 'SUPERYACHT', 'SAILBOAT'];
    for (let i = 0; i < kinds.length; i++) { const r = 260 + i * 160; const pts = []; for (let k = 0; k <= 24; k++) { const a = k / 24 * Math.PI * 2; pts.push({ x: center.x + Math.cos(a) * r, z: center.z + Math.sin(a) * r }); } await this.spawn(kinds[i], { x: pts[0].x, z: pts[0].z, mode: 'lane', lane: { pts, i: 1, dir: 1, loop: true }, speedKn: 8 + i }).catch(() => null); }
  }
  async populateSubsea(station, floorAt, atlantisCenter) {
    const c = station.center; const out = [];
    const fy = (x, z, above) => (floorAt(x, z) ?? -60) + above;
    const loop = (cx, cz, r, n, above) => { const pts = []; for (let k = 0; k <= n; k++) { const a = k / n * Math.PI * 2; const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; pts.push({ x, z, y: Math.min(-6, fy(x, z, above)) }); } return pts; };
    out.push(await this.spawn('TOURING_SUBMARINE', { x: c.x + 90, z: c.z, depth: 0, mode: 'sub-lane', lane: { pts: loop(c.x, c.z, 95, 28, 22), i: 1, dir: 1, loop: true }, speedKn: 3 }).catch(() => null));
    out.push(await this.spawn('GLASS_DOME_SUBMERSIBLE', { x: atlantisCenter.x + 30, z: atlantisCenter.z + 20, mode: 'sub-lane', lane: { pts: loop(atlantisCenter.x, atlantisCenter.z, 70, 24, 14), i: 1, dir: 1, loop: true }, speedKn: 1.6 }).catch(() => null));
    out.push(await this.spawn('SURVEY_AUV', { x: c.x - 60, z: c.z + 60, mode: 'sub-lane', lane: { pts: (() => { const p = []; for (let r = 0; r < 6; r++) { p.push({ x: c.x - 150, z: c.z - 120 + r * 45, y: fy(c.x - 150, c.z - 120 + r * 45, 10) }); p.push({ x: c.x + 150, z: c.z - 120 + r * 45, y: fy(c.x + 150, c.z - 120 + r * 45, 10) }); } return p; })(), i: 1, dir: 1, loop: true }, speedKn: 3.5 }).catch(() => null));
    const rov = await this.spawn('WORK_CLASS_ROV', { x: c.x + 20, z: c.z + 30, mode: 'rov', depth: -(fy(c.x + 20, c.z + 30, 4)) }).catch(() => null); out.push(rov);
    if (rov) { const rv = await this.spawn('RESEARCH_VESSEL', { x: c.x + 24, z: c.z + 40, mode: 'moored', yaw: 0.4 }).catch(() => null); if (rv) this.tether(rv, rov); }
    for (let i = 0; i < Math.min(3, station.tubes.length); i++) { const tb = station.tubes[i]; const pod = await this.spawn('GLASS_TUBE_TRANSIT_POD', { x: tb.a.x, z: tb.a.z, depth: -tb.a.y, mode: 'tube', lane: { tube: tb, f: i * 0.3 } }).catch(() => null); out.push(pod); }
    return out.filter(Boolean).length;
  }
  tether(ship, rov) {
    const THREE = this.THREE; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(2 * 3 * 16), 3));
    const line = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0xd4af37 })); line.frustumCulled = false; line.name = 'V81_ROV_TETHER'; this.group.add(line); this.ropes.push({ ship, rov, line });
  }
  // ------------------------------------------------------------------ SW-336 custom hull
  async launchCustomHull(payload = {}, at = { x: 0, z: 0, yaw: 0 }) {
    const THREE = this.THREE;
    let b64 = payload.glbBase64;
    const rawSum = payload.summary || {};
    let sum = {
      hullFamily: payload.hullFamily || rawSum.hullFamily || (payload.inputs && payload.inputs.shipType) || 'superyacht',
      lengthM: payload.lengthM ?? rawSum.lengthM,
      beamM: payload.beamM ?? rawSum.beamM,
      draftM: payload.draftM ?? rawSum.draftM,
      depthM: payload.depthM ?? rawSum.depthM,
      displacementSaltT: payload.displacementT ?? payload.displacementSaltT ?? rawSum.displacementSaltT,
      gmFluidM: payload.gmM ?? payload.gmFluidM ?? rawSum.gmFluidM,
      gzCurve: payload.gzCurve || rawSum.gzCurve || [],
      gzMaxM: payload.maxGzM ?? payload.gzMaxM ?? rawSum.gzMaxM,
      maxSpeedKn: payload.maxSpeedKn ?? rawSum.maxSpeedKn,
      designSpeedKn: payload.designSpeedKn ?? rawSum.designSpeedKn ?? (payload.maxSpeedKn ? +(payload.maxSpeedKn / 1.25).toFixed(2) : 14.15),
      imoIntactPass: payload.imoIntactPass ?? rawSum.imoIntactPass ?? true,
      ciiRating: payload.ciiRating || rawSum.ciiRating || 'A',
      pressureHullFeaMpa: payload.pressureHullFeaMpa ?? rawSum.pressureHullFeaMpa ?? null,
      safetyFactor: payload.safetyFactor ?? rawSum.safetyFactor ?? null,
      subDepthM: payload.subDepthM ?? rawSum.subDepthM ?? 11000,
      subMaterial: payload.subMaterial || rawSum.subMaterial || 'Ti-6Al-4V',
      collapseDepthM: payload.collapseDepthM ?? rawSum.collapseDepthM ?? null,
      totalResistanceKN: payload.totalResistanceKN ?? rawSum.totalResistanceKN ?? null,
      brakePowerKW: payload.brakePowerKW ?? rawSum.brakePowerKW ?? null,
      inputsUsed: payload.inputs || rawSum.inputsUsed || {}
    };
    let src = payload.source || 'sw336-handoff';
    if (!b64) { // re-solve live (honest: no hand-off payload was found)
      const r = await this.solve({ ...(payload.inputs || {}), includeGlb: 1, mode: 'full' }); const o = r.deterministicOutput; b64 = o.pillar1_hullForm.glb.base64; sum = summarize(o); src = 'sw336-live-resolve';
    }
    const bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    const gltf = await new Promise((res, rej) => this.loader.parse(bin.buffer, '', res, rej));
    const hull = gltf.scene; const holder = new THREE.Group(); holder.name = 'V81_SW336_CUSTOM_HULL';
    hull.rotation.y = -Math.PI / 2; // solver axes: +X forward, +Y up from keel, +Z starboard -> PROVADIA +Z forward
    const lac = patchMaterial(new THREE.MeshStandardMaterial({ color: 0x0a0a0d, metalness: 0.62, roughness: 0.2 }), this.U, { key: 'sw336' });
    const goldMat = patchMaterial(new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 1, roughness: 0.2, emissive: 0x332405, emissiveIntensity: 0.4 }), this.U, { key: 'sw336g' });
    const glassMat = patchMaterial(new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.2, roughness: 0.08, emissive: 0x0a3a5e, emissiveIntensity: 0.7 }), this.U, { key: 'sw336gl' });
    hull.traverse((o) => { if (o.isMesh) { o.material = lac; o.geometry.computeVertexNormals(); } });
    holder.add(hull); const box = new THREE.Box3().setFromObject(holder); const c = box.getCenter(new THREE.Vector3());
    const draft = sum.draftM || 3; hull.position.set(-c.x, -box.min.y - draft, -c.z);
    // gold waterline stripe + obsidian/gold cabin bridge + floating nameplate
    const L = sum.lengthM || (box.max.z - box.min.z), B = sum.beamM || (box.max.x - box.min.x), D = sum.depthM || (draft * 1.75);
    const deckY = Math.max(1.2, D - draft);
    const stripe = new THREE.Mesh(new THREE.TorusGeometry(1, 0.016, 6, 64), goldMat); stripe.scale.set(B * 0.5, L * 0.5, 30); stripe.rotation.x = Math.PI / 2; stripe.position.y = 0.08; holder.add(stripe);
    const sheer = new THREE.Mesh(new THREE.TorusGeometry(1, 0.014, 6, 64), goldMat); sheer.scale.set(B * 0.48, L * 0.48, 28); sheer.rotation.x = Math.PI / 2; sheer.position.y = deckY * 0.92; holder.add(sheer);
    const deckHouse = new THREE.Mesh(new THREE.BoxGeometry(B * 0.56, Math.max(1.8, B * 0.22), L * 0.34), lac); deckHouse.position.set(0, deckY + Math.max(0.9, B * 0.11), -L * 0.04); holder.add(deckHouse);
    const bridgeGlass = new THREE.Mesh(new THREE.BoxGeometry(B * 0.58, Math.max(0.7, B * 0.08), L * 0.14), glassMat); bridgeGlass.position.set(0, deckY + Math.max(1.3, B * 0.16), L * 0.07); holder.add(bridgeGlass);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.16, Math.max(3.5, B * 0.42), 8), goldMat); mast.position.set(0, deckY + Math.max(3.2, B * 0.36), -L * 0.02); holder.add(mast);
    const plaque = textSprite(THREE, [`SW-336 CUSTOM HULL · ${Math.round(L)}m × ${Math.round(B)}m`, `GM ${(sum.gmFluidM || 1).toFixed(2)} m · GZmax ${(sum.gzMaxM || 0.68).toFixed(2)} m · CII ${sum.ciiRating || 'A'}`], 512, 128);
    plaque.position.set(0, deckY + Math.max(5.8, B * 0.62), 0); plaque.scale.set(Math.max(14, L * 0.28), Math.max(3.5, L * 0.07), 1); holder.add(plaque);
    const maxKn = sum.maxSpeedKn || Math.max(6, (sum.designSpeedKn || 12) * 1.25);
    const cruiseMs = Math.min(7.5, maxKn * 0.45) * KN;
    const v = { id: 'SW336-CUSTOM', kind: 'SW336_CUSTOM_HULL', name: 'SW-336 Custom Hull', obj: holder, spec: { kind: 'SW336_CUSTOM_HULL', lengthM: L, beamM: B, draftM: draft, maxSpeedKn: maxKn, helm: [0, 3, L * 0.2] }, props: [], x: at.x, z: at.z, y: 0, yaw: at.yaw || 0, speed: cruiseMs * 0.6, target: cruiseMs, rudder: 0, mode: 'moored', subsea: false, heel: 0, pitch: 0, vy: 0 };
    holder.position.set(at.x, 0, at.z); this.group.add(holder); this.vessels.push(v);
    const initialLive = (sum.totalResistanceKN && sum.brakePowerKW) ? { atSpeedKn: +(sum.designSpeedKn || 14.15).toFixed(2), totalResistanceKN: sum.totalResistanceKN, brakePowerKW: sum.brakePowerKW, propEta0: null, latencyMs: 0, receiptSha256: 'sw336-handoff' } : null;
    this.custom = { v, summary: sum, inputs: sum.inputsUsed || payload.inputs || {}, source: src, glbBytes: bin.length, glbMagic: String.fromCharCode(bin[0], bin[1], bin[2], bin[3]), parsedMeshes: (() => { let n = 0; hull.traverse((o) => { if (o.isMesh) n++; }); return n; })(), live: initialLive };
    return this.custom;
  }
  async ensurePressureHullAtDepth(depthM = 34) {
    const d = Math.max(10, Math.min(11000, Math.round(depthM)));
    this._lastPressure = performance.now(); this._lastPressureDepth = d; this.stats.pressureCalls++;
    const baseInputs = (this.custom && this.custom.inputs && this.custom.inputs.lengthM && this.custom.inputs.beamM)
      ? { lengthM: this.custom.inputs.lengthM, beamM: this.custom.inputs.beamM }
      : { lengthM: 60, beamM: 11 };
    try {
      const j = await this.solve({ ...baseInputs, subDepthM: d, subMaterial: 'Ti-6Al-4V', includeGlb: 0, mode: 'full' });
      const p4 = j.deterministicOutput.pillar4_pressureHull;
      this.subTelemetry = { depthM: d, pressureMPa: p4.pressureMPa, sphereVonMisesMPa: p4.sphere.vonMisesMPa, sphereYieldSF: p4.sphere.yieldSafetyFactor, sphereBucklingSF: p4.sphere.bucklingSafetyFactor, collapseDepthM: p4.estimatedCollapseDepthM, material: p4.sphere.material, source: 'SW-336 pillar4 (live POST)' };
    } catch (e) {
      this.subTelemetry = { error: String(e.message || e) };
    }
    return this.subTelemetry;
  }
  async solve(input) {
    this.stats.solverCalls++;
    const r = await fetch(this.apiBase + '/api/all-softwares/execute', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sku: 'SW-336', input }) });
    if (!r.ok) { this.stats.solverErrors++; throw new Error('SW-336 HTTP ' + r.status); }
    const j = await r.json(); if (!j.ok) { this.stats.solverErrors++; throw new Error('SW-336 not ok'); } return j;
  }
  // ------------------------------------------------------------------ player control
  board(v) { if (this.player) this.player.mode = this.player.prevMode || 'moored'; this.player = v; v.prevMode = v.mode; v.mode = 'player'; v.target = v.speed; return v; }
  unboard() { if (!this.player) return; this.player.mode = 'drift'; this.player = null; }
  control(keys, dt) {
    const v = this.player; if (!v) return; const max = (v.spec.maxSpeedKn || 10) * KN;
    if (keys.w) v.target = Math.min(max, v.target + max * 0.35 * dt); if (keys.s) v.target = Math.max(-max * 0.3, v.target - max * 0.45 * dt);
    v.rudder = (keys.a ? 1 : 0) - (keys.d ? 1 : 0);
    if (v.subsea) v.vy = ((keys.r || keys.space) ? 1 : 0) - ((keys.f || keys.c) ? 1 : 0);
  }
  update(dt, t) {
    const oc = this.ocean; const ships = [];
    for (const v of this.vessels) {
      // lane following AI
      if (v.mode === 'lane' || v.mode === 'sub-lane') {
        const L = v.lane; const P = L.pts[L.i]; const dx = P.x - v.x, dz = P.z - v.z; const d = Math.hypot(dx, dz);
        if (d < Math.max(25, (v.spec.lengthM || 20) * 0.8)) { L.i += L.dir; if (L.i >= L.pts.length || L.i < 0) { if (L.loop) L.i = 0; else { L.dir *= -1; L.i += 2 * L.dir; } } }
        const want = Math.atan2(dx, dz); let dy = want - v.yaw; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI; v.yaw += Math.max(-0.25, Math.min(0.25, dy)) * dt * 0.8; v.speed += (v.target - v.speed) * dt * 0.3;
        if (v.mode === 'sub-lane' && P.y !== undefined) v.y += (P.y - v.y) * dt * 0.2;
      } else if (v.mode === 'player') {
        v.speed += (v.target - v.speed) * Math.min(1, dt * 0.5); v.yaw += v.rudder * dt * Math.min(0.5, 0.1 + Math.abs(v.speed) / Math.max(6, v.spec.lengthM || 20) * 1.8) * Math.sign(v.speed || 1);
        if (v.subsea) { v.y += v.vy * dt * 2.2; const fl = this.floorAt ? this.floorAt(v.x, v.z) : null; if (fl !== null) v.y = Math.max(fl + 2.5, v.y); v.y = Math.min(v.y, -1.5); }
      } else if (v.mode === 'tube') { const tb = v.lane.tube; const f = 0.5 + 0.5 * Math.sin(t * 0.1 + v.lane.f * 6); v.obj.position.lerpVectors(tb.a, tb.b, f); v.obj.lookAt(tb.b.x, tb.b.y, tb.b.z); continue; }
      else if (v.mode === 'drift' || v.mode === 'moored') v.speed *= Math.max(0, 1 - dt * 0.4);
      else if (v.mode === 'rov') { v.yaw += dt * 0.15; v.obj.position.y = v.y + Math.sin(t * 0.7) * 0.4; }
      v.x += Math.sin(v.yaw) * v.speed * dt; v.z += Math.cos(v.yaw) * v.speed * dt;
      for (const p of v.props) p.rotation.z += v.speed * dt * 3 + (v.mode === 'moored' ? 0 : 0.2);
      if (!v.subsea && oc) {
        const Lh = (v.spec.lengthM || 20) * 0.45, Bh = (v.spec.beamM || 6) * 0.45; const fx = Math.sin(v.yaw), fz = Math.cos(v.yaw);
        const hb = oc.heightAt(v.x + fx * Lh, v.z + fz * Lh, t), hs = oc.heightAt(v.x - fx * Lh, v.z - fz * Lh, t), hp = oc.heightAt(v.x - fz * Bh, v.z + fx * Bh, t), hst = oc.heightAt(v.x + fz * Bh, v.z - fx * Bh, t);
        const y = (hb + hs + hp + hst) / 4; v.pitch += (Math.atan2(hb - hs, 2 * Lh) - v.pitch) * Math.min(1, dt * 2); v.heel += (Math.atan2(hp - hst, 2 * Bh) + (v.mode === 'player' ? -v.rudder * Math.min(0.08, Math.abs(v.speed) * 0.006) : 0) - v.heel) * Math.min(1, dt * 2);
        v.obj.position.set(v.x, y, v.z); v.obj.rotation.set(-v.pitch, v.yaw, v.heel, 'YXZ');
        if (Math.abs(v.speed) > 0.3 || v.mode === 'lane') ships.push({ x: v.x, z: v.z, yaw: v.yaw, speed: Math.abs(v.speed) / KN, length: v.spec.lengthM || 20, beam: v.spec.beamM || 6, d: v === this.player ? -1 : 0 });
      } else if (v.subsea && v.mode !== 'rov') { v.obj.position.set(v.x, v.y, v.z); v.obj.rotation.set(0, v.yaw, 0); }
      else if (v.mode === 'rov') v.obj.position.x = v.x, v.obj.position.z = v.z;
      v.obj.traverse((o) => { if (o.userData.sway) o.rotation.y = Math.sin(t * 0.6) * 0.06; });
    }
    for (const r of this.ropes) { const a = r.ship.obj.position, b = r.rov.obj.position; const arr = r.line.geometry.attributes.position.array; for (let i = 0; i < 16; i++) { const f = i / 15; arr[i * 3] = a.x + (b.x - a.x) * f; arr[i * 3 + 1] = a.y + 2 + (b.y + 1 - a.y - 2) * f - Math.sin(Math.PI * f) * 6; arr[i * 3 + 2] = a.z + (b.z - a.z) * f; } r.line.geometry.attributes.position.needsUpdate = true; }
    ships.sort((a, b) => a.d - b.d); if (oc) oc.setShips(ships.slice(0, 8));
    this.updateTelemetry(t);
  }
  updateTelemetry(t) {
    const v = this.player; if (!v) { this.telemetry = null; return; }
    const kn = v.speed / KN; const heelDeg = v.heel * 180 / Math.PI;
    const tel = { vessel: v.name, kind: v.kind, speedKn: +kn.toFixed(2), headingDeg: Math.round(((v.yaw * 180 / Math.PI) % 360 + 360) % 360), heelDeg: +heelDeg.toFixed(2), pitchDeg: +(v.pitch * 180 / Math.PI).toFixed(2) };
    if (v.subsea) { const d = Math.max(0, -v.y); const p = pressureAtDepth(d); tel.depthM = Math.round(d); tel.pressureBar = +p.bar.toFixed(1); tel.pressureMPa = +p.mpa.toFixed(2); }
    if (this.custom && v === this.custom.v) {
      const S = this.custom.summary; const gz = interpGz(S.gzCurve, Math.abs(heelDeg));
      Object.assign(tel, {
        sw336: true,
        hullFamily: S.hullFamily || 'superyacht',
        gzAtHeelM: gz === null ? null : +gz.toFixed(4),
        gmM: S.gmFluidM,
        displacementT: S.displacementSaltT,
        designSpeedKn: S.designSpeedKn,
        maxSpeedKn: v.spec.maxSpeedKn,
        imoIntactPass: S.imoIntactPass,
        gzMaxM: S.gzMaxM,
        ciiRating: S.ciiRating || 'A',
        pressureHullFeaMpa: S.pressureHullFeaMpa || null,
        safetyFactor: S.safetyFactor || null,
        subDepthM: S.subDepthM || 11000,
        live: this.custom.live
      });
      const now = performance.now(); if (now - this._lastSolve > 2800 && Math.abs(kn - (this._lastSolveKn ?? -99)) > 0.35 && kn > 0.4) { this._lastSolve = now; this._lastSolveKn = kn; this.solve({ lengthM: S.lengthM || 60, beamM: S.beamM || 11, ...(this.custom.inputs || {}), speedKn: +kn.toFixed(2), includeGlb: 0, mode: 'full' }).then((j) => { const o = j.deterministicOutput; this.custom.live = { atSpeedKn: +kn.toFixed(2), totalResistanceKN: o.summary.totalResistanceKN, brakePowerKW: o.summary.brakePowerKW, propEta0: o.summary.propEta0, latencyMs: Math.round(o.measuredLatencyMs), receiptSha256: (j.receiptSha256 || '').slice(0, 16) }; }).catch((e) => { this.custom.live = { error: String(e.message || e) }; }); }
    }
    if (v.subsea || v.kind === 'GLASS_DOME_SUBMERSIBLE' || v.kind === 'TOURING_SUBMARINE') {
      const d = Math.max(0, -v.y); const now = performance.now();
      if (now - this._lastPressure > 2500 && Math.abs(d - this._lastPressureDepth) > 15) { this.ensurePressureHullAtDepth(d); }
      tel.pressureHull = this.subTelemetry;
    }
    this.telemetry = tel;
  }
  nearest(p, maxD = 120, filter = null) { let best = null, bd = Infinity; for (const v of this.vessels) { if (filter && !filter(v)) continue; const d = Math.hypot(v.obj.position.x - p.x, v.obj.position.y - p.y, v.obj.position.z - p.z) - (v.spec.lengthM || 10) * 0.5; if (d < bd) { bd = d; best = v; } } return bd <= maxD ? best : null; }
  snapshot() { return { vessels: this.vessels.map((v) => ({ id: v.id, kind: v.kind, mode: v.mode, x: Math.round(v.x), z: Math.round(v.z), y: Math.round(v.obj.position.y), speedKn: +(v.speed / KN).toFixed(1) })), templates: [...this.templates.keys()], stats: this.stats, plan: this.plan || null, player: this.player ? this.player.id : null, telemetry: this.telemetry, custom: this.custom ? { source: this.custom.source, glbBytes: this.custom.glbBytes, glbMagic: this.custom.glbMagic, parsedMeshes: this.custom.parsedMeshes, lengthM: this.custom.v.spec.lengthM, live: this.custom.live } : null, lastError: this.lastError || null }; }
}
export function summarize(o) {
  const p1 = o.pillar1_hullForm, p3 = o.pillar3_stability, p4 = o.pillar4_pressureHull, s = o.summary;
  const sf = p4 && p4.sphere ? +(Math.min(p4.sphere.yieldSafetyFactor || 1.5, p4.sphere.bucklingSafetyFactor || 99)).toFixed(3) : s.sphereYieldSf;
  return {
    hullFamily: (o.inputsUsed && o.inputsUsed.shipType) || 'superyacht',
    lengthM: p1.lengthM, beamM: p1.beamM, draftM: p1.draftM, depthM: p1.depthM,
    displacementSaltT: s.displacementSaltT, gmFluidM: s.gmFluidM, gzMaxM: s.gzMaxM, imoIntactPass: s.imoIntactPass,
    designSpeedKn: s.designSpeedKn, maxSpeedKn: +(s.designSpeedKn * 1.25).toFixed(2),
    ciiRating: s.ciiRating || 'A',
    pressureHullFeaMpa: p4 && p4.sphere ? p4.sphere.vonMisesMPa : null,
    safetyFactor: sf,
    subDepthM: s.subDepthM || (p4 && p4.depthM) || 11000,
    collapseDepthM: s.collapseDepthM || (p4 && p4.estimatedCollapseDepthM) || null,
    totalResistanceKN: s.totalResistanceKN, brakePowerKW: s.brakePowerKW,
    gzCurve: (p3.gzCurve || []).map((g) => [g.heelDeg, g.gzM]), inputsUsed: o.inputsUsed
  };
}
export function interpGz(curve, heel) { if (!curve || !curve.length) return null; const c = curve.map((g) => Array.isArray(g) ? g : [g.heelDeg, g.gzM]); if (heel <= c[0][0]) return c[0][1]; for (let i = 1; i < c.length; i++) if (heel <= c[i][0]) { const f = (heel - c[i - 1][0]) / (c[i][0] - c[i - 1][0]); return c[i - 1][1] + (c[i][1] - c[i - 1][1]) * f; } return c[c.length - 1][1]; }
export default Fleet;
