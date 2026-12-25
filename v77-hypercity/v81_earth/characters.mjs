// /v77-hypercity/v81_earth/characters.mjs
// PROVADIA v81 — embodied citizens on real streets: the player avatar (the_arch ivo_cyborg_master_v44.glb, 23-bone rig,
// idle/walk clips) and FC-021 / CLASS_07 companions + roster agents (models/personal_agents_v47 archetypes) cloned with
// SkeletonUtils exactly like the v80 rigged-character loader, named from the live 286-agent roster API.
// Agents walk the sidewalks of real OSM road polylines; two companions follow the citizen. A PROVADIA Production.
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { patchMaterial } from './shading.mjs';
import { samplePoly, polyLen, textSprite } from './street.mjs';

const IVO = '/the_arch/assets/models/ivo_cyborg_master_v44.glb';
const FC = ['aurelian_wayfarer', 'astral_navigator', 'obsidian_archivist', 'sovereign_artisan'];
const fcUrl = (n) => `/models/personal_agents_v47/${n}_lod1.glb`;
const FALLBACK_ROSTER = [
  { name: 'Aurelian Wayfarer', agentId: 'FC-021-01', cohort: 'FC021_COMPANION' },
  { name: 'Astral Navigator', agentId: 'FC-021-02', cohort: 'FC021_COMPANION' },
  { name: 'Sovereign Envoy', agentId: 'W15-01', cohort: 'W15_WORKFORCE' },
  { name: 'Obsidian Archivist', agentId: 'LWIN-01', cohort: 'LWIN_CLASS_07' },
  { name: 'Sovereign Artisan', agentId: 'W15-02', cohort: 'W15_WORKFORCE' },
  { name: 'Citadel Navigator', agentId: 'LWIN-02', cohort: 'LWIN_CLASS_07' }
];

export class Characters {
  constructor({ THREE, U, loader, apiBase, tier }) {
    this.THREE = THREE; this.U = U; this.loader = loader; this.apiBase = apiBase; this.tier = tier;
    this.group = new THREE.Group(); this.group.name = 'V81_CHARACTERS'; this.templates = new Map(); this.avatar = null; this.agents = []; this.roster = null;
    this.stats = { avatarLoaded: false, avatarMs: null, agentTemplates: 0, agents: 0, rosterAgents: 0, rosterSha256: null, morphToggles: 0, morphStage: 'PRESENT', errors: [] };
    this.labels = []; this.morphMech = null; this.morphFx = [];
  }
  async tpl(url) {
    if (this.templates.has(url)) return this.templates.get(url);
    const p = this.loader.loadAsync(url).then((g) => { g.scene.traverse((o) => { if (o.isMesh) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach((m) => patchMaterial(m, this.U, { key: 'char' })); o.frustumCulled = false; } }); return g; });
    this.templates.set(url, p); return p;
  }
  body(g, height) {
    const THREE = this.THREE; const obj = SkeletonUtils.clone(g.scene); const box = new THREE.Box3().setFromObject(obj); const h = box.max.y - box.min.y || 1; const s = height / h; obj.scale.setScalar(s); obj.position.y = -box.min.y * s;
    const holder = new THREE.Group(); holder.add(obj); const mixer = new THREE.AnimationMixer(obj); const pick = (names) => { for (const n of names) { const c = g.animations.find((a) => a.name === n); if (c) return c; } return g.animations[0] || null; };
    const idle = pick(['idle_breathe', 'MOT-01_IDLE_BREATHING_CALM']), walk = pick(['street_walk_cycle', 'MOT-02_LOCO_WALK_CYCLE']);
    const actions = { idle: idle && mixer.clipAction(idle), walk: walk && mixer.clipAction(walk) }; if (actions.idle) actions.idle.play();
    return { holder, obj, mixer, actions, cur: actions.idle };
  }
  setAnim(b, moving, rate = 1) { const next = moving ? b.actions.walk : b.actions.idle; if (!next || b.cur === next) { if (next && moving) next.timeScale = rate; return; } next.reset().fadeIn(0.25).play(); if (b.cur) b.cur.fadeOut(0.25); b.cur = next; if (moving) next.timeScale = rate; }
  async loadAvatar() {
    const t0 = performance.now();
    try { const g = await this.tpl(IVO); const b = this.body(g, 1.85); b.holder.name = 'V81_CITIZEN_AVATAR'; this.group.add(b.holder); this.avatar = b; this.stats.avatarLoaded = true; this.stats.avatarMs = Math.round(performance.now() - t0); return b; }
    catch (e) { this.stats.errors.push('avatar: ' + e.message); const THREE = this.THREE; const cap = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 1.1, 6, 12), patchMaterial(new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 1, roughness: 0.3 }), this.U)); cap.position.y = 0.9; const holder = new THREE.Group(); holder.add(cap); this.group.add(holder); this.avatar = { holder, obj: cap, mixer: null, actions: {}, cur: null }; return this.avatar; }
  }
  async loadRoster() {
    try { const r = await fetch(this.apiBase + '/api/rpg/agents/roster'); const j = await r.json(); this.roster = j; this.stats.rosterAgents = (j.agents || []).length; this.stats.rosterSha256 = j.rosterSha256 || null; }
    catch (e) { this.stats.errors.push('roster: ' + e.message); this.roster = { agents: [] }; }
    return this.roster;
  }
  /** Spawn n agents walking sidewalks of the given vehicle polylines near `near`. */
  async spawnAgents(n, lines, near) {
    const THREE = this.THREE; if (!this.roster) await this.loadRoster();
    const ros = (this.roster.agents && this.roster.agents.length) ? this.roster.agents : FALLBACK_ROSTER;
    const companions = ros.filter((a) => /FC021|FC-021|FLAGSHIP/i.test((a.cohort || '') + ' ' + (a.agentId || '')));
    const w15Lwin = ros.filter((a) => !companions.includes(a) && /W15|LWIN|CLASS_07/i.test((a.cohort || '') + ' ' + (a.role || '') + ' ' + (a.agentId || '')));
    const others = ros.filter((a) => !companions.includes(a) && !w15Lwin.includes(a));
    const pick = [...companions.slice(0, 2), ...w15Lwin.slice(0, 4), ...others.filter((_, i) => i % 19 === 0)].slice(0, n);
    const sorted = lines.map((l) => ({ l, d: Math.hypot(l.pts[0] - near.x, l.pts[2] - near.z) })).sort((a, b) => a.d - b.d).slice(0, 24).map((o) => o.l);
    for (let i = 0; i < n; i++) {
      const url = fcUrl(FC[i % FC.length]); let g; try { g = await this.tpl(url); } catch (e) { this.stats.errors.push('fc: ' + e.message); continue; }
      const b = this.body(g, 1.74 + (i % 3) * 0.05);
      const fallbackMeta = FALLBACK_ROSTER[i % FALLBACK_ROSTER.length];
      const meta = pick[i] || fallbackMeta;
      const cohortTag = /FC021|FC-021|FLAGSHIP/i.test((meta.cohort || '') + (meta.agentId || '')) ? 'FC-021'
        : /W15/i.test((meta.cohort || '') + (meta.agentId || '')) ? 'W15'
        : /LWIN|CLASS_07/i.test((meta.cohort || '') + (meta.agentId || '')) ? 'LWIN · CLASS_07'
        : (i < 2 ? 'FC-021' : (i % 2 === 0 ? 'W15' : 'LWIN'));
      const badge = textSprite(THREE, [String(meta.name || fallbackMeta.name).slice(0, 24), `${cohortTag} · EMBODIED AI`], 384, 96);
      badge.position.set(0, 2.12, 0); badge.scale.set(1.65, 0.42, 1); b.holder.add(badge);
      const companion = i < 2; const L = sorted[i % Math.max(1, sorted.length)] || null;
      const ag = { b, meta, cohortTag, companion, L, len: L ? polyLen(L.pts) : 0, s: L ? (i * 31.7) % Math.max(1, polyLen(L.pts)) : 0, dir: i % 2 ? 1 : -1, speed: 1.2 + (i % 4) * 0.12, side: (i % 2 ? 1 : -1) };
      b.holder.name = 'V81_AGENT_' + (meta.agentId || i); this.group.add(b.holder); this.agents.push(ag);
    }
    this.stats.agents = this.agents.length; this.stats.agentTemplates = [...this.templates.keys()].length;
    return this.agents.length;
  }
  async toggleMorph() {
    const THREE = this.THREE;
    if (!this.morphMech) {
      let core;
      try { core = await import('../v80_kinetic_engine_core.mjs'); } catch (e) { this.stats.errors.push('morph-core: ' + e.message); return null; }
      const targets = [this.avatar, ...this.agents.filter((a) => a.companion).map((a) => a.b)].filter(Boolean);
      if (!targets.length) return null;
      const gold = patchMaterial(new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 1, roughness: 0.18, emissive: 0x4a3608, emissiveIntensity: 0.7 }), this.U, { key: 'mgold' });
      const sap = patchMaterial(new THREE.MeshStandardMaterial({ color: 0x1d4ed8, metalness: 0.35, roughness: 0.08, emissive: 0x1238a8, emissiveIntensity: 0.95 }), this.U, { selfLit: true, key: 'msap' });
      const parts = [];
      this.morphFx = targets.map((t) => {
        const fx = new THREE.Group(); fx.name = 'V81_SOVEREIGN_MORPH_HALO'; fx.visible = false;
        const heart = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 1), sap); heart.position.set(0, 1.35, 0); fx.add(heart);
        const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.025, 8, 40), gold); ring1.position.set(0, 1.35, 0); ring1.rotation.x = Math.PI / 3; fx.add(ring1);
        const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.02, 8, 48), gold); ring2.position.set(0, 1.35, 0); ring2.rotation.y = Math.PI / 4; fx.add(ring2);
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const pl = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.32, 0.04), gold);
          pl.position.set(Math.cos(a) * 0.25, 1.15, Math.sin(a) * 0.25); pl.rotation.y = -a; fx.add(pl);
          parts.push({ obj: pl, offset: [Math.cos(a) * 0.65, 0.35 + (i % 2) * 0.2, Math.sin(a) * 0.65], axis: [0, 1, 0], angle: Math.PI, window: [0.05 + i * 0.04, 0.72 + i * 0.03], arc: 0.3 });
        }
        parts.push({ obj: t.obj, offset: [0, 0.55, 0], axis: [0, 1, 0], angle: Math.PI * 2, window: [0.1, 0.9] });
        parts.push({ obj: fx, offset: [0, 0.55, 0], window: [0.1, 0.9] });
        t.holder.add(fx);
        return { fx, heart, ring1, ring2 };
      });
      const rig = new core.KineticRig(parts);
      this.morphMech = new core.KineticMechanism({
        id: 'V81-SOVEREIGN-KINETIC-MORPH',
        rig,
        onStage: (s) => { this.stats.morphStage = s; }
      });
    }
    this.morphFx.forEach((f) => { f.fx.visible = true; });
    const state = this.morphMech.toggle();
    this.stats.morphToggles++;
    this.stats.morphStage = state.stage || this.morphMech.stage;
    return { id: this.morphMech.id, stage: this.stats.morphStage, closing: this.morphMech.closing, state };
  }
  update(dt, player) {
    if (this.morphMech) {
      this.morphMech.step(dt);
      const open = this.morphMech.t > 0;
      const t = this.U.uV81Time.value;
      for (const f of this.morphFx) {
        f.fx.visible = open;
        if (open) { f.heart.rotation.y = t * 2.4; f.ring1.rotation.z = t * 1.3; f.ring2.rotation.x = -t * 1.1; }
      }
    }
    if (this.avatar && this.avatar.mixer) this.avatar.mixer.update(dt);
    for (let i = 0; i < this.agents.length; i++) {
      const a = this.agents[i]; const h = a.b.holder;
      if (a.companion && player) {
        const tx = player.x + (i === 0 ? -1.6 : 1.6) - Math.sin(player.yaw) * 1.8, tz = player.z - Math.cos(player.yaw) * 1.8; const dx = tx - h.position.x, dz = tz - h.position.z; const d = Math.hypot(dx, dz);
        if (d > 25) { h.position.set(tx, player.y, tz); } else if (d > 0.4) { const sp = Math.min(5.5, d * 1.6); h.position.x += dx / d * sp * dt; h.position.z += dz / d * sp * dt; h.rotation.y = Math.atan2(dx, dz); this.setAnim(a.b, true, sp / 1.4); } else { h.rotation.y = player.yaw; this.setAnim(a.b, false); }
        h.position.y = player.groundAt ? (player.groundAt(h.position.x, h.position.z) ?? player.y) : player.y;
      } else if (a.L) {
        a.s += a.speed * dt * a.dir; if (a.s > a.len || a.s < 0) { a.dir *= -1; a.s = Math.max(0, Math.min(a.len, a.s)); }
        const r = samplePoly(a.L.pts, a.s); const off = (a.L.width || 8) * 0.5 + 2.2; h.position.set(r.x + r.nz * off * a.side, r.y - 0.08, r.z - r.nx * off * a.side); h.rotation.y = Math.atan2(r.dx, r.dz) + (a.dir < 0 ? Math.PI : 0); this.setAnim(a.b, true, a.speed / 1.4);
      }
      if (a.b.mixer) a.b.mixer.update(dt);
    }
  }
  snapshot() { return { ...this.stats, agentNames: this.agents.map((a) => a.meta.name).slice(0, 12), cohorts: [...new Set(this.agents.map((a) => a.cohortTag))], companions: this.agents.filter((a) => a.companion).map((a) => a.meta.name) }; }
}
export default Characters;
