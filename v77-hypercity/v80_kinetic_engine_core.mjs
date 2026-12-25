// /v77-hypercity/v80_kinetic_engine_core.mjs
// PROVADIA v80 — Living Signature kinetic engine core (pure logic: no THREE, no DOM).
// Runs unchanged in the browser (imported by v80_kinetic_living_signature.mjs) and in Node
// (scripts/v80_kinetic_engine_unit_test.mjs). Reuses the G-A1-06 Magical Mechanical Architecture
// Laboratory v1.0.0 contract (assets/g_a1_06): 240 Hz fixed step, Seven-Stage Horological Awakening
// (0 PRESENT -> 1 AWAKEN -> 2 SEPARATE -> 3 REVEAL -> 4 EXPLAIN -> 5 DEMONSTRATE -> 6 REASSEMBLE),
// the same ceremony timing table, quintic smoothstep 6t^5 - 15t^4 + 10t^3, swept-capsule substeps
// <= 0.080 m, zero-slip passenger carry and the safe recovery pose resolver.
// "The Artifact Becomes the Architecture."  A PROVADIA Production.

export const KINETIC_CORE_VERSION = '80.0.0-kinetic-core';
export const FIXED_STEP_HZ = 240;
export const FIXED_DT = 1 / FIXED_STEP_HZ;
export const MAX_SUBSTEP_M = 0.08;
export const SEVEN_STAGES = Object.freeze(['PRESENT', 'AWAKEN', 'SEPARATE', 'REVEAL', 'EXPLAIN', 'DEMONSTRATE', 'REASSEMBLE']);

// Ceremony timing — identical values to the recovered G-A1-06 v1.0.0 DEFAULT_CEREMONY_TIMING.
export const CEREMONY_TIMING = Object.freeze({ awakenEndS: 2.5, separateEndS: 4.9, revealEndS: 5.8, explainEndS: 6.5, reassembleDurationS: 7.0 });

export const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
/** Hermite quintic smoothstep: 6t^5 - 15t^4 + 10t^3 (C2 continuous, zero velocity and acceleration at both ends). */
export function quintic(x) { const t = clamp01(x); return t * t * t * (t * (t * 6 - 15) + 10); }

// ---------------------------------------------------------------------------------------------
// Minimal quaternion helpers on plain arrays [x, y, z, w]
// ---------------------------------------------------------------------------------------------
export function quatFromAxisAngle(ax, ay, az, angle) {
  const len = Math.hypot(ax, ay, az) || 1; const h = angle / 2; const s = Math.sin(h) / len;
  return [ax * s, ay * s, az * s, Math.cos(h)];
}
export function quatMul(a, b) {
  return [
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]
  ];
}

function readTransform(o) {
  return {
    p: [o.position.x, o.position.y, o.position.z],
    q: [o.quaternion.x, o.quaternion.y, o.quaternion.z, o.quaternion.w],
    s: [o.scale.x, o.scale.y, o.scale.z]
  };
}
function writeTransform(o, p, q, s) {
  o.position.x = p[0]; o.position.y = p[1]; o.position.z = p[2];
  o.quaternion.x = q[0]; o.quaternion.y = q[1]; o.quaternion.z = q[2]; o.quaternion.w = q[3];
  if (s) { o.scale.x = s[0]; o.scale.y = s[1]; o.scale.z = s[2]; }
  if (o.quaternion._onChangeCallback) o.quaternion._onChangeCallback();
  if (o.matrixAutoUpdate === false && typeof o.updateMatrix === 'function') o.updateMatrix();
}

/**
 * Part-level transform error vs the stored rest transform (meters for position, quaternion L-inf
 * distance accounting for q / -q equivalence, scale L-inf).
 */
export function transformError(o, rest) {
  const t = readTransform(o);
  let ep = 0, eq = 0, es = 0;
  for (let i = 0; i < 3; i++) ep = Math.max(ep, Math.abs(t.p[i] - rest.p[i]));
  let eqA = 0, eqB = 0;
  for (let i = 0; i < 4; i++) { eqA = Math.max(eqA, Math.abs(t.q[i] - rest.q[i])); eqB = Math.max(eqB, Math.abs(t.q[i] + rest.q[i])); }
  eq = Math.min(eqA, eqB);
  for (let i = 0; i < 3; i++) es = Math.max(es, Math.abs(t.s[i] - rest.s[i]));
  return { positionM: ep, quaternion: eq, scale: es };
}

// ---------------------------------------------------------------------------------------------
// KineticRig: hierarchical part separation with stored rest transforms.
// part spec: { obj, offset:[dx,dy,dz] (parent space, m), axis:[x,y,z], angle (rad), scale:k,
//              window:[a,b] (0..1 sub-range of openness), arc: lift (m) for quintic arc paths }
// ---------------------------------------------------------------------------------------------
export class KineticRig {
  constructor(parts = []) { this.parts = []; for (const p of parts) this.add(p); this.lastOpenness = 0; }
  add(spec) {
    const rest = readTransform(spec.obj);
    this.parts.push({
      obj: spec.obj,
      rest,
      offset: spec.offset || [0, 0, 0],
      axis: spec.axis || [0, 1, 0],
      angle: spec.angle || 0,
      scale: spec.scale ?? 1,
      window: spec.window || [0, 1],
      arc: spec.arc || 0
    });
    return this;
  }
  /** Re-capture rest transforms (e.g. after an animation mixer was paused on a new frame). */
  recaptureRest() { for (const p of this.parts) p.rest = readTransform(p.obj); }
  /** Apply the pose for a raw openness u in [0,1]; easing is quintic within each part window. */
  apply(u) {
    this.lastOpenness = u;
    for (const p of this.parts) {
      const [a, b] = p.window; const e = quintic((u - a) / Math.max(1e-9, b - a));
      const r = p.rest;
      const lift = p.arc * Math.sin(Math.PI * e); // quintic arc: rises then lands on target
      const pos = [r.p[0] + p.offset[0] * e, r.p[1] + p.offset[1] * e + lift, r.p[2] + p.offset[2] * e];
      const q = p.angle ? quatMul(r.q, quatFromAxisAngle(p.axis[0], p.axis[1], p.axis[2], p.angle * e)) : r.q.slice();
      const k = 1 + (p.scale - 1) * e;
      writeTransform(p.obj, pos, q, [r.s[0] * k, r.s[1] * k, r.s[2] * k]);
    }
  }
  /** Exact rest-pose restoration: copies the stored rest transform bit-for-bit (error exactly 0). */
  snapToRest() { for (const p of this.parts) writeTransform(p.obj, p.rest.p.slice(), p.rest.q.slice(), p.rest.s.slice()); this.lastOpenness = 0; }
  maxError() {
    let m = { positionM: 0, quaternion: 0, scale: 0 };
    for (const p of this.parts) { const e = transformError(p.obj, p.rest); m = { positionM: Math.max(m.positionM, e.positionM), quaternion: Math.max(m.quaternion, e.quaternion), scale: Math.max(m.scale, e.scale) }; }
    return m;
  }
}

// ---------------------------------------------------------------------------------------------
// KineticMechanism: deterministic 240 Hz fixed-step Seven-Stage FSM with anti-pinch interlock.
// ---------------------------------------------------------------------------------------------
export class KineticMechanism {
  /**
   * @param {object} o
   * @param {string} o.id
   * @param {KineticRig} o.rig
   * @param {(m:KineticMechanism)=>boolean} [o.closingVolumeOccupied] evaluated EVERY closing tick
   * @param {(stage:string, m:KineticMechanism)=>void} [o.onStage]
   * @param {object} [o.timing]
   */
  constructor({ id, rig, closingVolumeOccupied = null, onStage = null, timing = CEREMONY_TIMING, reducedMotion = false }) {
    this.id = id; this.rig = rig || new KineticRig(); this.timing = { ...CEREMONY_TIMING, ...timing };
    this.closingVolumeOccupied = closingVolumeOccupied; this.onStage = onStage;
    this.t = 0; this.acc = 0; this.tick = 0; this.active = false; this.closing = false;
    this.reducedMotion = reducedMotion; this.stage = 'PRESENT';
    this.cycles = 0; this.pinchAborts = 0; this.lastPinchTick = -1; this.lastSnapError = null; this.lastPreSnapResidual = null;
  }
  get openness() {
    const { awakenEndS, explainEndS } = this.timing;
    if (this.t <= 0) return 0; if (this.t >= explainEndS) return 1;
    return quintic((this.t - awakenEndS) / (explainEndS - awakenEndS));
  }
  /** Raw (pre-easing) progress driving the rig, so part windows apply their own quintic. */
  get progress() {
    const { awakenEndS, explainEndS } = this.timing;
    return clamp01((this.t - awakenEndS) / (explainEndS - awakenEndS));
  }
  get stageIndex() { return SEVEN_STAGES.indexOf(this.stage); }
  computeStage() {
    const { awakenEndS, separateEndS, revealEndS, explainEndS } = this.timing;
    if (this.closing) return 'REASSEMBLE';
    if (this.t <= 0) return 'PRESENT';
    if (this.t < awakenEndS) return 'AWAKEN';
    if (this.t < separateEndS) return 'SEPARATE';
    if (this.t < revealEndS) return 'REVEAL';
    if (this.t < explainEndS) return 'EXPLAIN';
    return 'DEMONSTRATE';
  }
  open() { this.active = true; this.closing = false; if (this.reducedMotion) { this.t = this.timing.explainEndS; this._sync(); } return this.state(); }
  close() {
    if (this.t <= 0) return this.state();
    if (this.closingVolumeOccupied && this.closingVolumeOccupied(this)) { this.pinchAborts++; this.lastPinchTick = this.tick; return { ...this.state(), refused: 'ANTI_PINCH_OCCUPIED' }; }
    this.closing = true; this.active = true;
    if (this.reducedMotion) this._finishClose(); else this._sync();
    return this.state();
  }
  toggle() { return (this.t > 0 && !this.closing) ? this.close() : this.open(); }
  setReducedMotion(v) { this.reducedMotion = !!v; }
  /** Advance by wall dt with a 240 Hz accumulator (bounded to 0.25 s per call to avoid spiral). */
  step(dt) {
    if (!(dt >= 0)) dt = 0;
    if (this.reducedMotion) { if (this.closing) this._tryReducedClose(); return this.state(); }
    this.acc += Math.min(dt, 0.25);
    const { explainEndS, reassembleDurationS } = this.timing;
    const closeRate = explainEndS / reassembleDurationS;
    while (this.acc >= FIXED_DT - 1e-12) {
      this.acc -= FIXED_DT; this.tick++;
      if (this.closing) {
        // Single-tick anti-pinch: if the closing volume is occupied on THIS tick, abort and auto-reopen.
        if (this.closingVolumeOccupied && this.closingVolumeOccupied(this)) {
          this.closing = false; this.active = true; this.pinchAborts++; this.lastPinchTick = this.tick;
          this._sync(); continue;
        }
        this.t = Math.max(0, this.t - FIXED_DT * closeRate);
        if (this.t <= 1e-12) { this._finishClose(); continue; }
      } else if (this.active) {
        this.t = Math.min(explainEndS, this.t + FIXED_DT);
      }
      this._sync();
    }
    return this.state();
  }
  _tryReducedClose() {
    if (this.closingVolumeOccupied && this.closingVolumeOccupied(this)) { this.closing = false; this.pinchAborts++; this.lastPinchTick = this.tick; this.t = this.timing.explainEndS; this._sync(); return; }
    this._finishClose();
  }
  _finishClose() {
    // Residual of the analytic pose at openness 0 BEFORE the exact snap (honest measure of formula drift).
    this.rig.apply(0);
    this.lastPreSnapResidual = this.rig.maxError();
    this.t = 0; this.active = false; this.closing = false;
    this.rig.snapToRest();
    this.lastSnapError = this.rig.maxError();
    this.cycles++;
    this._setStage('PRESENT');
  }
  _sync() {
    this.rig.apply(this.progress);
    this._setStage(this.computeStage());
  }
  _setStage(s) { if (s !== this.stage) { this.stage = s; if (this.onStage) { try { this.onStage(s, this); } catch (_) {} } } }
  state() {
    return { id: this.id, stage: this.stage, stageIndex: this.stageIndex, openness: +this.openness.toFixed(6), t: +this.t.toFixed(6), tick: this.tick, closing: this.closing, active: this.active, cycles: this.cycles, pinchAborts: this.pinchAborts };
  }
}

// ---------------------------------------------------------------------------------------------
// Collision & occupancy safety (reuses the G-A1-06 v1.0.0 semantics on axis-aligned boxes)
// box: {minX,maxX,minY,maxY,minZ,maxZ}
// ---------------------------------------------------------------------------------------------
export const VISITOR_CAPSULE = Object.freeze({ radiusM: 0.4, heightM: 1.75 });

export function capsuleHitsBox(x, y, z, box, cap = VISITOR_CAPSULE) {
  const r = cap.radiusM;
  if (y + cap.heightM < box.minY || y > box.maxY) return false;
  const cx = Math.max(box.minX, Math.min(x, box.maxX)); const cz = Math.max(box.minZ, Math.min(z, box.maxZ));
  return (x - cx) * (x - cx) + (z - cz) * (z - cz) <= r * r;
}
/** True if a capsule at (x,y,z) occupies any of the boxes. */
export function occupies(pos, boxes, cap = VISITOR_CAPSULE) { for (const b of boxes) if (capsuleHitsBox(pos.x, pos.y, pos.z, b, cap)) return true; return false; }

/**
 * Swept capsule move: substeps of <= 0.080 m; stops at the last safe substep (no tunnelling).
 * Returns { x, y, z, blocked, substeps, maxSubstepM }.
 */
export function sweepCapsule(from, to, boxes, cap = VISITOR_CAPSULE, maxSub = MAX_SUBSTEP_M) {
  const dx = to.x - from.x, dy = to.y - from.y, dz = to.z - from.z;
  const dist = Math.hypot(dx, dy, dz);
  const n = Math.max(1, Math.ceil(dist / maxSub));
  let last = { x: from.x, y: from.y, z: from.z };
  for (let i = 1; i <= n; i++) {
    const f = i / n; const p = { x: from.x + dx * f, y: from.y + dy * f, z: from.z + dz * f };
    if (occupies(p, boxes, cap)) return { ...last, blocked: true, substeps: n, maxSubstepM: dist / n };
    last = p;
  }
  return { ...last, blocked: false, substeps: n, maxSubstepM: dist / n };
}

/** Bridge / platform walkway barriers stay solid until the span openness reaches 0.98. */
export const BARRIER_OPENNESS = 0.98;
export function barrierActive(openness) { return !(openness >= BARRIER_OPENNESS); }

/** Zero-slip passenger carry: a visitor standing on the deck AABB receives the exact deck delta. */
export function carryOnDeck(visitor, deckBox, delta, tolY = 0.35) {
  const on = visitor.x >= deckBox.minX - 0.15 && visitor.x <= deckBox.maxX + 0.15 && visitor.z >= deckBox.minZ - 0.15 && visitor.z <= deckBox.maxZ + 0.15 && Math.abs(visitor.y - deckBox.maxY) <= tolY;
  if (!on) return { ...visitor, carried: false };
  return { x: visitor.x + delta.dx, y: visitor.y + delta.dy, z: visitor.z + delta.dz, carried: true };
}

/** Anti-entrapment on reload: never hydrate inside a closed envelope, sealed sanctum or over an abyss. */
export function resolveSafeRecoveryPose(saved, { openness = 0, envelopes = [], sealedInterior = null, isOverAbyss = null, safePose }) {
  if (!saved || !Number.isFinite(saved.x) || !Number.isFinite(saved.y) || !Number.isFinite(saved.z)) return { safe: false, relocated: true, reason: 'CORRUPT_OR_MISSING_POSE_RESET_TO_SAFE', pose: { ...safePose } };
  if (openness < 0.99 && occupies(saved, envelopes)) return { safe: false, relocated: true, reason: 'TRAPPED_IN_CLOSED_MECHANISM_ENVELOPE_RELOCATED', pose: { ...safePose } };
  if (openness < 0.99 && sealedInterior && occupies(saved, [sealedInterior])) return { safe: false, relocated: true, reason: 'SEALED_INTERIOR_ANTI_ENTRAPMENT_EVACUATED', pose: { ...safePose } };
  if (openness < 0.99 && typeof isOverAbyss === 'function' && isOverAbyss(saved.x, saved.z)) return { safe: false, relocated: true, reason: 'RETRACTED_SPAN_ABYSS_EVACUATED', pose: { ...safePose } };
  return { safe: true, relocated: false, reason: 'POSE_VERIFIED_SAFE', pose: { x: saved.x, y: saved.y, z: saved.z } };
}

// ---------------------------------------------------------------------------------------------
// Presentation mode: project profiles for ?present=<projectId>
// ---------------------------------------------------------------------------------------------
export const PRESENT_PROFILES = Object.freeze({
  ARCHITECTURE: { label: 'Architecture', sku: 'SW-201', className: 'building' },
  AEROSPACE: { label: 'Aerospace', sku: 'SW-224', className: 'vehicle' },
  AUTOMOTIVE_RAIL: { label: 'Automotive / Rail', sku: 'SW-210', className: 'vehicle' },
  SOFTWARE_CS: { label: 'Software / Computer Science', sku: 'SW-300', className: 'hyperObject' },
  NAVAL_SUBMERSIBLE: { label: 'Naval / Submersible', sku: 'SW-336', className: 'vehicle' }
});
/** Parse ?present=<projectId>; projectId may be a profile key or "<PROFILE>:<free id>". Read-only. */
export function parsePresentParam(search) {
  let qs; try { qs = new URLSearchParams(search || ''); } catch (_) { return null; }
  const raw = (qs.get('present') || '').trim(); if (!raw) return null;
  const clean = raw.replace(/[^A-Za-z0-9_:\-]/g, '').slice(0, 80);
  const [head, ...rest] = clean.split(':');
  const key = head.toUpperCase().replace(/-/g, '_');
  const profileKey = PRESENT_PROFILES[key] ? key : (/^SW[-_]?336/i.test(head) ? 'NAVAL_SUBMERSIBLE' : 'ARCHITECTURE');
  return { projectId: clean, profileKey, profile: PRESENT_PROFILES[profileKey], subject: rest.join(':') || null, readOnly: true };
}
export function buildPresentLink(origin, projectId) {
  const base = (origin || 'https://provadiacoin.com').replace(/\/$/, '');
  return base + '/v77-hypercity/?present=' + encodeURIComponent(String(projectId || 'ARCHITECTURE').replace(/[^A-Za-z0-9_:\-]/g, '').slice(0, 80));
}

// Deterministic zero-gravity accordion breathing (counter-clockwise, driven by the integer tick).
export function breathing(tick, periodTicks = 240 * 8) {
  const ph = (tick % periodTicks) / periodTicks; const s = 0.5 - 0.5 * Math.cos(2 * Math.PI * ph);
  return { spread: quintic(s), yawRad: 2 * Math.PI * ((tick % (periodTicks * 6)) / (periodTicks * 6)) };
}
