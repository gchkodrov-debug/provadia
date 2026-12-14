/**
 * PROVADIA — UNIVERSAL LIVING ANIMATION ENGINE (v1.0.0 · Proven First on HA-E01 v11.4.0-rc2)
 * Reusable, state-driven, interruptible & reversible mechanism controller designed to serve
 * all 29 PROVADIA worlds, starting with HA-E01 (Bronze Mechanical Sphere).
 *
 * Connects:
 *   1. Mass-spring-damper weighted mechanical articulation (interruptible & reversible at any instant)
 *   2. Exact tooth-ratio coupled involute gear train kinematics
 *   3. Physically supported telescoping crown pylons & rotary cam-lock latches
 *   4. Dynamic internal chamber & crystalline illumination curves
 *   5. Authoritative scientific measurements (G022-02 FFT dominant/fundamental/RMS — zero fictional data)
 *   6. Synchronized mechanical foley event triggers (strictly separate from optional scientific sonification)
 *   7. Canonical SOLNIK INSIDE real-time state telemetry
 */

export const LIVING_STATES = Object.freeze({
  SEALED_DORMANT: { id: 'SEALED_DORMANT', label: 'I · SEALED DORMANT', targetP: 0.00 },
  LATCH_RELEASE: { id: 'LATCH_RELEASE', label: 'II · CAM-LOCK RELEASE', targetP: 0.16 },
  CASCADING_AWAKEN: { id: 'CASCADING_AWAKEN', label: 'III · CASCADING ARTICULATION', targetP: 0.44 },
  MECHANICAL_SETTLE: { id: 'MECHANICAL_SETTLE', label: 'IV · PYLON & GEAR SETTLE', targetP: 0.62 },
  HARMONIC_ACTIVE: { id: 'HARMONIC_ACTIVE', label: 'V · CRYSTALLINE HARMONIC ACTIVE', targetP: 0.78 },
  INSPECT_ASSEMBLY: { id: 'INSPECT_ASSEMBLY', label: 'VI · DIRECT ASSEMBLY INSPECTION', targetP: 0.70 },
  REASSEMBLING: { id: 'REASSEMBLING', label: 'VII · DETERMINISTIC REASSEMBLY', targetP: 1.00 },
});

export const HA_E01_COUPLED_GEAR_RATIOS = Object.freeze({
  Clockwork_Sun_Gear_36T_Spin: 1.0,
  Clockwork_Planet_Gear_01_Spin: -36.0 / 22.0,
  Clockwork_Planet_Gear_02_Spin: -36.0 / 22.0,
  Clockwork_Planet_Gear_03_Spin: -36.0 / 22.0,
  Clockwork_Planet_Gear_04_Spin: -36.0 / 22.0,
  Clockwork_Planet_Gear_05_Spin: -36.0 / 22.0,
  Clockwork_Planet_Gear_06_Spin: -36.0 / 22.0,
  Clockwork_Ring_Gear_96T_Spin: -36.0 / 96.0,
  Clockwork_Deep_Wheel_54T_Spin: 36.0 / 54.0,
  Clockwork_MicroTrain_Steel_Spin: 36.0 / 16.0,
  Clockwork_MicroTrain_Brass_Spin: -36.0 / 10.0,
});

export function smoothstep(edge0, edge1, x) {
  const t = Math.max(0.0, Math.min(1.0, (x - edge0) / Math.max(1e-9, edge1 - edge0)));
  return t * t * (3.0 - 2.0 * t);
}

export function dampedSettle(edge0, edge1, x, overshoot = 0.032) {
  if (x <= edge0) return 0.0;
  const u = Math.min(1.0, (x - edge0) / Math.max(1e-9, edge1 - edge0));
  const base = u * u * (3.0 - 2.0 * u);
  const settle = overshoot * Math.sin(u * Math.PI * 2.0) * Math.exp(-3.6 * u) * u;
  return Math.max(0.0, Math.min(1.04, base + settle));
}

export class ProvadiaLivingAnimationEngine {
  constructor({ worldId = 'HA-E01', stiffness = 20.0, damping = 8.2, onEvent = null } = {}) {
    this.worldId = worldId;
    this.stiffness = stiffness;
    this.damping = damping;
    this.onEvent = typeof onEvent === 'function' ? onEvent : () => {};
    this.stateId = 'SEALED_DORMANT';
    this.p = 0.0;
    this.targetP = 0.0;
    this.velP = 0.0;
    this.clockSec = 0.0;
    this.gearDriveRad = 0.0;
    this.lastMilestones = { latch: false, cascade: false, pylonLock: false, crystal: false, locked: true };
    this.science = { dominantHz: 220.0, fundamentalHz: 220.0, rms: 0.44, thdPct: 0.0, f1: 2.0, f2: 4.0, a1: 0.56, a2: 0.24 };
  }

  transitionTo(stateId, customTargetP = null) {
    const st = LIVING_STATES[stateId] || LIVING_STATES.HARMONIC_ACTIVE;
    this.stateId = st.id;
    this.targetP = customTargetP !== null ? Math.max(0, Math.min(1, customTargetP)) : st.targetP;
    this.onEvent({ type: 'STATE_TRANSITION', stateId: this.stateId, targetP: this.targetP });
  }

  setTargetProgress(p) {
    const clamped = Math.max(0.0, Math.min(1.0, p));
    this.targetP = clamped;
    this.stateId = this._inferState(clamped);
  }

  updateScienceTelemetry({ dominantHz = 220, fundamentalHz = 220, rms = 0.44, thdPct = 0, f1 = 2.0, f2 = 4.0, a1 = 0.56, a2 = 0.24 }) {
    this.science = { dominantHz, fundamentalHz, rms, thdPct, f1, f2, a1, a2 };
  }

  _inferState(p) {
    if (p < 0.06) return 'SEALED_DORMANT';
    if (p < 0.20) return 'LATCH_RELEASE';
    if (p < 0.52) return 'CASCADING_AWAKEN';
    if (p < 0.68) return 'MECHANICAL_SETTLE';
    if (p < 0.86) return 'HARMONIC_ACTIVE';
    return 'REASSEMBLING';
  }

  /**
   * Advances weighted mass-spring-damper integration (fully interruptible & reversible!)
   * and emits synchronized mechanical foley events when kinematic thresholds are crossed.
   */
  step(dt, { reducedMotion = false } = {}) {
    const h = Math.min(0.04, Math.max(0.001, dt));
    this.clockSec += h;

    if (reducedMotion) {
      this.p = this.targetP;
      this.velP = 0.0;
    } else {
      const accel = this.stiffness * (this.targetP - this.p) - this.damping * this.velP;
      this.velP += accel * h;
      this.p = Math.max(0.0, Math.min(1.0, this.p + this.velP * h));
    }

    const pose = this.evaluatePose(this.p, this.clockSec, true);

    // Emit crisp discrete foley triggers synchronized to real mechanical crossings
    const m = this.lastMilestones;
    if (!m.latch && pose.latch > 0.35) { m.latch = true; m.locked = false; this.onEvent({ type: 'LATCH_CLICK', p: this.p }); }
    if (m.latch && pose.latch < 0.15) { m.latch = false; }
    if (!m.cascade && pose.s2 > 0.15) { m.cascade = true; this.onEvent({ type: 'CARAPACE_GLIDE', p: this.p }); }
    if (m.cascade && pose.s2 < 0.05) { m.cascade = false; }
    if (!m.pylonLock && pose.s3 > 0.72) { m.pylonLock = true; this.onEvent({ type: 'PYLON_LOCK', p: this.p }); }
    if (m.pylonLock && pose.s3 < 0.40) { m.pylonLock = false; }
    if (!m.crystal && pose.fieldVis > 0.45) { m.crystal = true; this.onEvent({ type: 'CRYSTAL_IGNITE', p: this.p }); }
    if (m.crystal && pose.fieldVis < 0.20) { m.crystal = false; }
    if (!m.locked && this.p < 0.03 && Math.abs(this.velP) < 0.15) { m.locked = true; this.onEvent({ type: 'SEAL_LOCK', p: this.p }); }

    // Integrate coupled involute gear drive from actual measured science frequency!
    const omegaDrive = (0.68 + Math.min(1.2, (this.science.dominantHz || 220) / 440.0) * 0.28) * (0.15 + 0.85 * smoothstep(0.05, 0.45, pose.openness));
    this.gearDriveRad += omegaDrive * h;
    pose.driveRad = this.gearDriveRad;
    return pose;
  }

  /**
   * Pure deterministic pose evaluator mirroring Blender apply_living_pose(p, t_sec) 1:1!
   */
  evaluatePose(p, tSec, useIntegratedGear = false) {
    const openEnv = dampedSettle(0.12, 0.58, p, 0.034);
    const closeEnv = 1.0 - smoothstep(0.86, 0.995, p);
    const o = Math.max(0.0, Math.min(1.04, openEnv * closeEnv));

    const latch = smoothstep(0.06, 0.16, p) * (1.0 - smoothstep(0.92, 0.995, p));
    const s1 = dampedSettle(0.04, 0.34, o, 0.025);
    const s2 = dampedSettle(0.14, 0.82, o, 0.036);
    const s3 = dampedSettle(0.36, 0.96, o, 0.022);
    const fieldVis = smoothstep(0.30, 0.82, o);

    const crownY = 1.24 + 0.18 * s1 + 0.38 * s3;
    const totalExt = Math.max(0.0, (crownY - 0.48) - 0.42);
    const pylonStage2Y = 0.22 + totalExt * 0.50;
    const pylonStage3Y = 0.20 + totalExt * 0.50;

    const driveRad = useIntegratedGear
      ? this.gearDriveRad
      : tSec * 0.72 * (0.15 + 0.85 * smoothstep(0.05, 0.45, o));

    return {
      worldId: this.worldId,
      stateId: this._inferState(p),
      stateLabel: (LIVING_STATES[this._inferState(p)] || LIVING_STATES.HARMONIC_ACTIVE).label,
      p, tSec, openness: o, latch, s1, s2, s3, fieldVis,
      crownY, pylonStage2Y, pylonStage3Y, driveRad,
      internalAmberIntensity: 0.25 + 2.85 * (0.35 * latch + 0.65 * s2),
      coreCyanIntensity: 0.65 + 2.75 * fieldVis,
      rootYawRad: Math.sin(p * Math.PI * 2.0) * 0.20,
      gearRatios: HA_E01_COUPLED_GEAR_RATIOS,
    };
  }
}
