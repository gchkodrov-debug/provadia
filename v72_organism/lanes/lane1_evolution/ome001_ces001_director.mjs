// PROVADIA v72 — Lane 1: OME-001 Omniforge Choreography Compiler & CES-001 Scene Director
// Features:
//   - .omniforge.json 240-frame 30fps 7-stage PROVADIA Living Signature choreography timeline compiler
//     (PRESENT -> AWAKEN -> SEPARATE -> REVEAL -> EXPLAIN -> DEMONSTRATE -> REASSEMBLE)
//   - Barry-Goldman Centripetal Catmull-Rom (alpha=0.5) 3D camera spline & Quaternion SLERP
//   - CES-001 hierarchical scene-graph TRS world-matrix compiler & deterministic SHA-256 Merkle digest
// A PROVADIA Production.

import crypto from 'node:crypto';

export const OMNIFORGE_TOTAL_FRAMES = 240;
export const OMNIFORGE_FPS = 30;
export const OMNIFORGE_DURATION_SEC = OMNIFORGE_TOTAL_FRAMES / OMNIFORGE_FPS;

export const PROVADIA_LIVING_SIGNATURE_7_STAGES = Object.freeze([
  'PRESENT',
  'AWAKEN',
  'SEPARATE',
  'REVEAL',
  'EXPLAIN',
  'DEMONSTRATE',
  'REASSEMBLE',
]);

const DEFAULT_STAGE_WINDOWS = Object.freeze([
  { index: 0, name: 'PRESENT', startFrame: 0, endFrame: 30, intent: 'Obsidian #050505 arrival & silhouette rim ignition' },
  { index: 1, name: 'AWAKEN', startFrame: 30, endFrame: 60, intent: '24k #D4AF37 gold vein pulse & subsystem power-up' },
  { index: 2, name: 'SEPARATE', startFrame: 60, endFrame: 96, intent: 'Precision radial & axial exploded-view separation' },
  { index: 3, name: 'REVEAL', startFrame: 96, endFrame: 132, intent: 'Sweeping orbital reveal of internal sovereign core' },
  { index: 4, name: 'EXPLAIN', startFrame: 132, endFrame: 168, intent: 'Macro telemetry lock & optical/kinematic callouts' },
  { index: 5, name: 'DEMONSTRATE', startFrame: 168, endFrame: 208, intent: 'Full-load kinematic actuation & caustic wave flow' },
  { index: 6, name: 'REASSEMBLE', startFrame: 208, endFrame: 240, intent: 'C2 smooth snap-back reassembly to loop-ready hero frame' },
]);

function normalizeNumber(x, precision = 1e9) {
  const n = Number(x);
  if (!Number.isFinite(n)) throw new TypeError(`Expected finite number, got ${x}`);
  const r = Math.round(n * precision) / precision;
  return Object.is(r, -0) ? 0 : r;
}

function canonicalSerialize(val) {
  if (val === null || val === undefined) return 'null';
  if (typeof val === 'number') return JSON.stringify(normalizeNumber(val, 1e9));
  if (Array.isArray(val)) return `[${val.map(canonicalSerialize).join(',')}]`;
  if (typeof val === 'object') {
    const keys = Object.keys(val).sort();
    return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalSerialize(val[k])}`).join(',')}}`;
  }
  return JSON.stringify(val);
}

export function sha256Canonical(val) {
  const payload = typeof val === 'string' ? val : canonicalSerialize(val);
  return crypto.createHash('sha256').update(payload).digest('hex');
}

export function toVec3(v) {
  if (Array.isArray(v)) return { x: Number(v[0]), y: Number(v[1]), z: Number(v[2]) };
  return { x: Number(v.x), y: Number(v.y), z: Number(v.z) };
}

export function toQuat(q) {
  if (Array.isArray(q)) {
    return normalizeQuaternion({ x: Number(q[0]), y: Number(q[1]), z: Number(q[2]), w: Number(q[3]) });
  }
  return normalizeQuaternion({ x: Number(q.x), y: Number(q.y), z: Number(q.z), w: Number(q.w) });
}

export function normalizeQuaternion(q) {
  const norm = Math.hypot(q.x, q.y, q.z, q.w);
  if (norm < 1e-15) {
    return { x: 0, y: 0, z: 0, w: 1 };
  }
  return {
    x: q.x / norm,
    y: q.y / norm,
    z: q.z / norm,
    w: q.w / norm,
  };
}

export function quaternionNorm(q) {
  return Math.hypot(q.x, q.y, q.z, q.w);
}

/**
 * Compute exact unit camera orientation quaternion looking from `eye` toward `target` with `upHint`
 * using Shepperd's numerically stable SO(3) -> S^3 extraction.
 */
export function lookAtQuaternion(rawEye, rawTarget, rawUp = { x: 0, y: 1, z: 0 }) {
  const eye = toVec3(rawEye);
  const target = toVec3(rawTarget);
  const upHint = toVec3(rawUp);

  // Camera local +Z points backward from target to eye (OpenGL/WebGL right-handed camera convention)
  let bx = eye.x - target.x;
  let by = eye.y - target.y;
  let bz = eye.z - target.z;
  let bLen = Math.hypot(bx, by, bz);
  if (bLen < 1e-12) {
    bx = 0;
    by = 0;
    bz = 1;
    bLen = 1;
  }
  bx /= bLen;
  by /= bLen;
  bz /= bLen;

  // Right vector r = normalize(upHint x b)
  let rx = upHint.y * bz - upHint.z * by;
  let ry = upHint.z * bx - upHint.x * bz;
  let rz = upHint.x * by - upHint.y * bx;
  let rLen = Math.hypot(rx, ry, rz);
  if (rLen < 1e-9) {
    // Fallback up vector if view direction is collinear with upHint
    const altUp = Math.abs(by) < 0.9 ? { x: 0, y: 1, z: 0 } : { x: 0, y: 0, z: 1 };
    rx = altUp.y * bz - altUp.z * by;
    ry = altUp.z * bx - altUp.x * bz;
    rz = altUp.x * by - altUp.y * bx;
    rLen = Math.hypot(rx, ry, rz);
  }
  rx /= rLen;
  ry /= rLen;
  rz /= rLen;

  // True orthonormal up u = b x r
  const ux = by * rz - bz * ry;
  const uy = bz * rx - bx * rz;
  const uz = bx * ry - by * rx;

  // 3x3 rotation matrix columns: [r | u | b]
  const m00 = rx; const m01 = ux; const m02 = bx;
  const m10 = ry; const m11 = uy; const m12 = by;
  const m20 = rz; const m21 = uz; const m22 = bz;

  const trace = m00 + m11 + m22;
  let qx; let qy; let qz; let qw;

  if (trace > 0) {
    const s = 2 * Math.sqrt(trace + 1.0);
    qw = 0.25 * s;
    qx = (m21 - m12) / s;
    qy = (m02 - m20) / s;
    qz = (m10 - m01) / s;
  } else if (m00 > m11 && m00 > m22) {
    const s = 2 * Math.sqrt(1.0 + m00 - m11 - m22);
    qw = (m21 - m12) / s;
    qx = 0.25 * s;
    qy = (m01 + m10) / s;
    qz = (m02 + m20) / s;
  } else if (m11 > m22) {
    const s = 2 * Math.sqrt(1.0 + m11 - m00 - m22);
    qw = (m02 - m20) / s;
    qx = (m01 + m10) / s;
    qy = 0.25 * s;
    qz = (m12 + m21) / s;
  } else {
    const s = 2 * Math.sqrt(1.0 + m22 - m00 - m11);
    qw = (m10 - m01) / s;
    qx = (m02 + m20) / s;
    qy = (m12 + m21) / s;
    qz = 0.25 * s;
  }

  return normalizeQuaternion({ x: qx, y: qy, z: qz, w: qw });
}

/**
 * Exact Spherical Linear Interpolation (SLERP) on unit quaternions S^3 with shortest-arc selection.
 */
export function slerpQuaternion(rawQ0, rawQ1, t) {
  const u = Math.max(0, Math.min(1, Number(t)));
  const q0 = toQuat(rawQ0);
  let q1 = toQuat(rawQ1);

  let dot = q0.x * q1.x + q0.y * q1.y + q0.z * q1.z + q0.w * q1.w;
  if (dot < 0) {
    dot = -dot;
    q1 = { x: -q1.x, y: -q1.y, z: -q1.z, w: -q1.w };
  }

  dot = Math.min(1, dot);

  let rx; let ry; let rz; let rw;
  if (dot > 0.999995) {
    // High-precision linear fallback when angle -> 0
    rx = q0.x + u * (q1.x - q0.x);
    ry = q0.y + u * (q1.y - q0.y);
    rz = q0.z + u * (q1.z - q0.z);
    rw = q0.w + u * (q1.w - q0.w);
  } else {
    const theta0 = Math.acos(dot);
    const theta = theta0 * u;
    const sinTheta0 = Math.sin(theta0);
    const w0 = Math.sin(theta0 - theta) / sinTheta0;
    const w1 = Math.sin(theta) / sinTheta0;
    rx = w0 * q0.x + w1 * q1.x;
    ry = w0 * q0.y + w1 * q1.y;
    rz = w0 * q0.z + w1 * q1.z;
    rw = w0 * q0.w + w1 * q1.w;
  }

  return normalizeQuaternion({ x: rx, y: ry, z: rz, w: rw });
}

function lerpVec3(a, b, w) {
  return {
    x: a.x + (b.x - a.x) * w,
    y: a.y + (b.y - a.y) * w,
    z: a.z + (b.z - a.z) * w,
  };
}

/**
 * Barry-Goldman Pyramidal Centripetal Catmull-Rom 3D Spline Evaluator (alpha = 0.5).
 * Guaranteed cusp-free and self-intersection-free within each segment, interpolating P1 at u=0 and P2 at u=1.
 */
export function evaluateCentripetalCatmullRom(rawP0, rawP1, rawP2, rawP3, rawU, alpha = 0.5) {
  const p0 = toVec3(rawP0);
  const p1 = toVec3(rawP1);
  const p2 = toVec3(rawP2);
  const p3 = toVec3(rawP3);
  const u = Math.max(0, Math.min(1, Number(rawU)));

  const knotDelta = (a, b) => {
    const d = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
    return Math.max(1e-4, Math.pow(d, alpha));
  };

  const t0 = 0;
  const t1 = t0 + knotDelta(p0, p1);
  const t2 = t1 + knotDelta(p1, p2);
  const t3 = t2 + knotDelta(p2, p3);

  if (u <= 0) return { ...p1 };
  if (u >= 1) return { ...p2 };

  const t = t1 + u * (t2 - t1);

  const a1 = lerpVec3(p0, p1, (t - t0) / (t1 - t0));
  const a2 = lerpVec3(p1, p2, (t - t1) / (t2 - t1));
  const a3 = lerpVec3(p2, p3, (t - t2) / (t3 - t2));

  const b1 = lerpVec3(a1, a2, (t - t0) / (t2 - t0));
  const b2 = lerpVec3(a2, a3, (t - t1) / (t3 - t1));

  return lerpVec3(b1, b2, (t - t1) / (t2 - t1));
}

function smootherStepQuintic(t) {
  const x = Math.max(0, Math.min(1, t));
  return x * x * x * (x * (x * 6 - 15) + 10);
}

function defaultCameraKeyframes(radius = 22, elevation = 8) {
  const rawWaypoints = [
    { frame: 0, stage: 'PRESENT', pos: [0, elevation * 0.85, radius * 1.25], target: [0, 1.5, 0], fovDeg: 40 },
    { frame: 30, stage: 'AWAKEN', pos: [radius * 0.28, elevation * 0.95, radius * 1.05], target: [0, 2.0, 0], fovDeg: 38 },
    { frame: 60, stage: 'SEPARATE', pos: [radius * 0.72, elevation * 1.15, radius * 0.82], target: [0, 2.4, 0], fovDeg: 42 },
    { frame: 96, stage: 'REVEAL', pos: [radius * 1.05, elevation * 1.35, radius * 0.12], target: [0, 2.8, 0], fovDeg: 44 },
    { frame: 132, stage: 'EXPLAIN', pos: [radius * 0.58, elevation * 0.9, -radius * 0.62], target: [0, 2.2, 0], fovDeg: 34 },
    { frame: 168, stage: 'DEMONSTRATE', pos: [-radius * 0.68, elevation * 1.1, -radius * 0.52], target: [0, 2.5, 0], fovDeg: 41 },
    { frame: 208, stage: 'REASSEMBLE', pos: [-radius * 0.54, elevation * 1.0, radius * 0.88], target: [0, 1.9, 0], fovDeg: 39 },
    { frame: 240, stage: 'REASSEMBLE', pos: [0, elevation * 0.85, radius * 1.25], target: [0, 1.5, 0], fovDeg: 40 },
  ];

  const keyframes = [];
  for (let i = 0; i < rawWaypoints.length; i++) {
    const wp = rawWaypoints[i];
    const position = toVec3(wp.pos);
    const target = toVec3(wp.target);
    let rotation = lookAtQuaternion(position, target, { x: 0, y: 1, z: 0 });
    if (i > 0) {
      const prev = keyframes[i - 1].rotation;
      const dot = prev.x * rotation.x + prev.y * rotation.y + prev.z * rotation.z + prev.w * rotation.w;
      if (dot < 0) {
        rotation = { x: -rotation.x, y: -rotation.y, z: -rotation.z, w: -rotation.w };
      }
    }
    keyframes.push({
      frame: wp.frame,
      stage: wp.stage,
      position,
      target,
      rotation,
      fovDeg: wp.fovDeg,
    });
  }
  return keyframes;
}

/**
 * OME-001 Compiler: Builds a complete 240-frame 30fps 7-stage PROVADIA Living Signature `.omniforge.json` timeline.
 */
export function compileOmniforgeTimeline(spec = {}) {
  const projectId = String(spec.projectId || 'OME-SHOWROOM-001').trim();
  const title = String(spec.title || 'Obsidian Gold 7-Stage Sovereign Product Choreography').trim();
  const orbitRadius = Number.isFinite(spec.orbitRadius) && spec.orbitRadius > 0 ? spec.orbitRadius : 22;
  const orbitElevation = Number.isFinite(spec.orbitElevation) ? spec.orbitElevation : 8;

  const stages = DEFAULT_STAGE_WINDOWS.map((s) => ({
    ...s,
    durationFrames: s.endFrame - s.startFrame,
    startSec: normalizeNumber(s.startFrame / OMNIFORGE_FPS, 1e6),
    endSec: normalizeNumber(s.endFrame / OMNIFORGE_FPS, 1e6),
  }));

  let cameraKeyframes;
  if (Array.isArray(spec.cameraKeyframes) && spec.cameraKeyframes.length >= 2) {
    cameraKeyframes = spec.cameraKeyframes
      .slice()
      .sort((a, b) => Number(a.frame) - Number(b.frame))
      .map((kf) => {
        const position = toVec3(kf.position);
        const target = kf.target ? toVec3(kf.target) : { x: 0, y: 0, z: 0 };
        const rotation = kf.rotation ? toQuat(kf.rotation) : lookAtQuaternion(position, target);
        return {
          frame: Number(kf.frame),
          stage: String(kf.stage || 'PRESENT'),
          position,
          target,
          rotation,
          fovDeg: Number.isFinite(kf.fovDeg) ? Number(kf.fovDeg) : 40,
        };
      });
  } else {
    cameraKeyframes = defaultCameraKeyframes(orbitRadius, orbitElevation);
  }

  const skins = [
    { id: 'SKIN_01_OBSIDIAN_VAULT', backgroundHex: '#050505', primaryAccentHex: '#D4AF37', exposureEv: 1.0 },
    { id: 'SKIN_02_CHRONO_WIREFRAME', backgroundHex: '#050505', primaryAccentHex: '#D4AF37', exposureEv: 1.15 },
    { id: 'SKIN_03_ABYSSAL_CAUSTIC', backgroundHex: '#050505', primaryAccentHex: '#D4AF37', exposureEv: 0.95 },
  ];

  const timelineCore = {
    schema: 'OME-001.omniforge.v1',
    fileExtension: '.omniforge.json',
    projectId,
    title,
    fps: OMNIFORGE_FPS,
    totalFrames: OMNIFORGE_TOTAL_FRAMES,
    durationSec: OMNIFORGE_DURATION_SEC,
    choreographer: 'PROVADIA_LIVING_SIGNATURE_7STAGE',
    stageOrder: [...PROVADIA_LIVING_SIGNATURE_7_STAGES],
    palette: { background: '#050505', gold: '#D4AF37' },
    skins,
    stages,
    cameraKeyframes,
    credit: 'A PROVADIA Production.',
  };

  return {
    ...timelineCore,
    timelineDigest: sha256Canonical(timelineCore),
  };
}

export function serializeOmniforgeJson(timeline) {
  return JSON.stringify(timeline, null, 2);
}

function buildViewMatrixFromQuatAndPos(q, pos) {
  // Rotation matrix R from unit camera quaternion q (camera-to-world); view matrix uses R^T and -R^T * pos
  const xx = q.x * q.x;
  const yy = q.y * q.y;
  const zz = q.z * q.z;
  const xy = q.x * q.y;
  const xz = q.x * q.z;
  const yz = q.y * q.z;
  const wx = q.w * q.x;
  const wy = q.w * q.y;
  const wz = q.w * q.z;

  // World-from-camera columns
  const r00 = 1 - 2 * (yy + zz);
  const r10 = 2 * (xy + wz);
  const r20 = 2 * (xz - wy);

  const r01 = 2 * (xy - wz);
  const r11 = 1 - 2 * (xx + zz);
  const r21 = 2 * (yz + wx);

  const r02 = 2 * (xz + wy);
  const r12 = 2 * (yz - wx);
  const r22 = 1 - 2 * (xx + yy);

  // R^T * (-pos)
  const tx = -(r00 * pos.x + r10 * pos.y + r20 * pos.z);
  const ty = -(r01 * pos.x + r11 * pos.y + r21 * pos.z);
  const tz = -(r02 * pos.x + r12 * pos.y + r22 * pos.z);

  // Column-major 4x4 view matrix
  return [
    r00, r01, r02, 0,
    r10, r11, r12, 0,
    r20, r21, r22, 0,
    tx, ty, tz, 1,
  ];
}

function computeChoreographyScalars(frame, stages) {
  // Stage lookup: frame 240 maps cleanly to final stage REASSEMBLE at progress 1.0
  let activeStage = stages[stages.length - 1];
  for (let i = 0; i < stages.length; i++) {
    const s = stages[i];
    if (frame >= s.startFrame && (frame < s.endFrame || i === stages.length - 1)) {
      activeStage = s;
      break;
    }
  }
  const span = Math.max(1, activeStage.endFrame - activeStage.startFrame);
  const stageProgress = Math.max(0, Math.min(1, (frame - activeStage.startFrame) / span));

  // Explosion envelope: 0 during PRESENT/AWAKEN, rises 0->1 in SEPARATE (60..96),
  // holds 1.0 across REVEAL/EXPLAIN/DEMONSTRATE (96..208), smoothly returns 1->0 in REASSEMBLE (208..240)
  let explosionFactor = 0;
  if (frame < 60) {
    explosionFactor = 0;
  } else if (frame <= 96) {
    explosionFactor = smootherStepQuintic((frame - 60) / 36);
  } else if (frame < 208) {
    explosionFactor = 1.0;
  } else {
    explosionFactor = 1.0 - smootherStepQuintic((frame - 208) / 32);
  }

  // Kinematic demonstration phase (continuous smooth angular travel peaking during DEMONSTRATE)
  const actuationPhase = frame <= 168
    ? smootherStepQuintic(Math.max(0, (frame - 30) / 138)) * Math.PI
    : Math.PI + smootherStepQuintic(Math.min(1, (frame - 168) / 40)) * (3 * Math.PI);

  const rimGoldIntensity = frame < 30
    ? 0.35 + 0.45 * smootherStepQuintic(frame / 30)
    : 0.8 + 0.2 * Math.sin((frame / OMNIFORGE_TOTAL_FRAMES) * Math.PI * 2);

  return {
    activeStage,
    stageProgress,
    explosionFactor,
    actuationPhase,
    rimGoldIntensity,
  };
}

/**
 * Evaluate exact 3D camera spline shot, unit SLERP quaternion orientation, and stage choreography at `frame`.
 */
export function evaluateShotAtFrame(timeline, rawFrame) {
  if (!timeline || !Array.isArray(timeline.cameraKeyframes) || timeline.cameraKeyframes.length < 2) {
    throw new TypeError('evaluateShotAtFrame requires a valid compiled omniforge timeline');
  }
  const totalFrames = timeline.totalFrames ?? OMNIFORGE_TOTAL_FRAMES;
  const fps = timeline.fps ?? OMNIFORGE_FPS;
  const frame = Math.max(0, Math.min(totalFrames, Number(rawFrame)));
  const kfs = timeline.cameraKeyframes;
  const n = kfs.length;

  // Locate active keyframe interval [idx, idx + 1]
  let segIdx = n - 2;
  for (let i = 0; i < n - 1; i++) {
    if (frame >= kfs[i].frame && frame <= kfs[i + 1].frame) {
      segIdx = i;
      break;
    }
  }
  if (frame < kfs[0].frame) segIdx = 0;

  const k1 = kfs[segIdx];
  const k2 = kfs[segIdx + 1];
  const segSpan = Math.max(1e-9, k2.frame - k1.frame);
  const localU = Math.max(0, Math.min(1, (frame - k1.frame) / segSpan));

  // Boundary phantom control points for Centripetal Catmull-Rom
  const isClosedLoop =
    Math.hypot(
      kfs[0].position.x - kfs[n - 1].position.x,
      kfs[0].position.y - kfs[n - 1].position.y,
      kfs[0].position.z - kfs[n - 1].position.z
    ) < 1e-6;

  const k0Pos = segIdx > 0
    ? kfs[segIdx - 1].position
    : isClosedLoop
      ? kfs[n - 2].position
      : {
          x: 2 * k1.position.x - k2.position.x,
          y: 2 * k1.position.y - k2.position.y,
          z: 2 * k1.position.z - k2.position.z,
        };

  const k3Pos = segIdx + 2 < n
    ? kfs[segIdx + 2].position
    : isClosedLoop
      ? kfs[1].position
      : {
          x: 2 * k2.position.x - k1.position.x,
          y: 2 * k2.position.y - k1.position.y,
          z: 2 * k2.position.z - k1.position.z,
        };

  const k0Target = segIdx > 0
    ? kfs[segIdx - 1].target
    : {
        x: 2 * k1.target.x - k2.target.x,
        y: 2 * k1.target.y - k2.target.y,
        z: 2 * k1.target.z - k2.target.z,
      };
  const k3Target = segIdx + 2 < n
    ? kfs[segIdx + 2].target
    : {
        x: 2 * k2.target.x - k1.target.x,
        y: 2 * k2.target.y - k1.target.y,
        z: 2 * k2.target.z - k1.target.z,
      };

  const position = evaluateCentripetalCatmullRom(k0Pos, k1.position, k2.position, k3Pos, localU, 0.5);
  const target = evaluateCentripetalCatmullRom(k0Target, k1.target, k2.target, k3Target, localU, 0.5);

  // Tangential camera velocity (units/sec) via central micro-step along segment
  const du = 1e-4;
  const uMinus = Math.max(0, localU - du);
  const uPlus = Math.min(1, localU + du);
  const pMinus = evaluateCentripetalCatmullRom(k0Pos, k1.position, k2.position, k3Pos, uMinus, 0.5);
  const pPlus = evaluateCentripetalCatmullRom(k0Pos, k1.position, k2.position, k3Pos, uPlus, 0.5);
  const dtSec = ((uPlus - uMinus) * segSpan) / fps;
  const velocity = dtSec > 1e-12
    ? {
        x: (pPlus.x - pMinus.x) / dtSec,
        y: (pPlus.y - pMinus.y) / dtSec,
        z: (pPlus.z - pMinus.z) / dtSec,
      }
    : { x: 0, y: 0, z: 0 };

  const rotation = slerpQuaternion(k1.rotation, k2.rotation, localU);
  const qNorm = quaternionNorm(rotation);
  const fovDeg = k1.fovDeg + (k2.fovDeg - k1.fovDeg) * smootherStepQuintic(localU);

  const choreo = computeChoreographyScalars(frame, timeline.stages || DEFAULT_STAGE_WINDOWS);
  const viewMatrix = buildViewMatrixFromQuatAndPos(rotation, position);

  return {
    frame,
    timeSec: frame / fps,
    stageIndex: choreo.activeStage.index,
    stage: choreo.activeStage.name,
    stageProgress: choreo.stageProgress,
    position,
    target,
    velocity,
    rotation,
    quaternion: rotation,
    rotationArray: [rotation.x, rotation.y, rotation.z, rotation.w],
    quaternionNorm: qNorm,
    fovDeg,
    explosionFactor: choreo.explosionFactor,
    actuationPhase: choreo.actuationPhase,
    rimGoldIntensity: choreo.rimGoldIntensity,
    viewMatrix,
  };
}

// ============================================================================
// CES-001 Hierarchical Scene-Graph Compiler & Deterministic SHA-256 Serializer
// ============================================================================

export function composeTRS4x4(rawTranslation = [0, 0, 0], rawRotation = [0, 0, 0, 1], rawScale = [1, 1, 1]) {
  const t = toVec3(rawTranslation);
  const q = toQuat(rawRotation);
  const s = toVec3(rawScale);

  const xx = q.x * q.x;
  const yy = q.y * q.y;
  const zz = q.z * q.z;
  const xy = q.x * q.y;
  const xz = q.x * q.z;
  const yz = q.y * q.z;
  const wx = q.w * q.x;
  const wy = q.w * q.y;
  const wz = q.w * q.z;

  // Column-major 4x4 TRS matrix
  return [
    (1 - 2 * (yy + zz)) * s.x,
    2 * (xy + wz) * s.x,
    2 * (xz - wy) * s.x,
    0,
    2 * (xy - wz) * s.y,
    (1 - 2 * (xx + zz)) * s.y,
    2 * (yz + wx) * s.y,
    0,
    2 * (xz + wy) * s.z,
    2 * (yz - wx) * s.z,
    (1 - 2 * (xx + yy)) * s.z,
    0,
    t.x,
    t.y,
    t.z,
    1,
  ].map((v) => normalizeNumber(v, 1e9));
}

export function multiplyMat4(a, b) {
  const out = new Array(16).fill(0);
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 4; row++) {
      let sum = 0;
      for (let k = 0; k < 4; k++) {
        sum += a[k * 4 + row] * b[col * 4 + k];
      }
      out[col * 4 + row] = normalizeNumber(sum, 1e9);
    }
  }
  return out;
}

const IDENTITY_MAT4 = Object.freeze([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);

function buildCesNodeRecursive(rawNode, parentId, parentWorldMat, depth, stats) {
  const id = String(rawNode.id || `CES_NODE_${stats.count}`);
  const name = String(rawNode.name || id);
  const kind = String(rawNode.kind || 'GROUP').toUpperCase();

  const t = rawNode.translation ? toVec3(rawNode.translation) : { x: 0, y: 0, z: 0 };
  const r = rawNode.rotation ? toQuat(rawNode.rotation) : { x: 0, y: 0, z: 0, w: 1 };
  const s = rawNode.scale ? toVec3(rawNode.scale) : { x: 1, y: 1, z: 1 };

  const transform = {
    translation: [normalizeNumber(t.x), normalizeNumber(t.y), normalizeNumber(t.z)],
    rotation: [normalizeNumber(r.x), normalizeNumber(r.y), normalizeNumber(r.z), normalizeNumber(r.w)],
    scale: [normalizeNumber(s.x), normalizeNumber(s.y), normalizeNumber(s.z)],
  };

  const localMatrix = composeTRS4x4(transform.translation, transform.rotation, transform.scale);
  const worldMatrix = multiplyMat4(parentWorldMat, localMatrix);

  stats.count++;
  if (depth > stats.maxDepth) stats.maxDepth = depth;

  const flatSlotIndex = stats.flatNodes.length;
  stats.flatNodes.push(null);

  const rawChildren = Array.isArray(rawNode.children) ? rawNode.children : [];
  const compiledChildren = rawChildren.map((child) =>
    buildCesNodeRecursive(child, id, worldMatrix, depth + 1, stats)
  );

  // Canonical payload for Merkle nodeDigest (deterministic regardless of input key order)
  const digestPayload = {
    schema: 'CES-001.node.v1',
    id,
    name,
    kind,
    parentId,
    transform,
    localMatrix,
    worldMatrix,
    geometryRef: rawNode.geometryRef ? String(rawNode.geometryRef) : null,
    material: rawNode.material || null,
    tags: Array.isArray(rawNode.tags) ? [...rawNode.tags].map(String).sort() : [],
    childDigests: compiledChildren.map((c) => c.nodeDigest),
  };

  const nodeDigest = sha256Canonical(digestPayload);

  const compiledNode = {
    id,
    name,
    kind,
    parentId,
    depth,
    transform,
    localMatrix,
    worldMatrix,
    geometryRef: digestPayload.geometryRef,
    material: rawNode.material ? JSON.parse(canonicalSerialize(rawNode.material)) : null,
    tags: digestPayload.tags,
    nodeDigest,
    children: compiledChildren,
  };

  stats.flatNodes[flatSlotIndex] = {
    id,
    name,
    kind,
    parentId,
    depth,
    worldTranslation: [worldMatrix[12], worldMatrix[13], worldMatrix[14]],
    childCount: compiledChildren.length,
    nodeDigest,
  };

  return compiledNode;
}

/**
 * CES-001 Hierarchical Scene-Graph Serializer with Bottom-Up Deterministic SHA-256 Merkle Node Digest.
 */
export function serializeCesSceneGraph(rootSpec = {}) {
  const defaultRoot = {
    id: 'CES-ROOT-VAULT',
    name: 'Obsidian Sovereign Showroom Root',
    kind: 'SCENE_ROOT',
    translation: [0, 0, 0],
    rotation: [0, 0, 0, 1],
    scale: [1, 1, 1],
    children: [
      {
        id: 'CES-CATHEDRAL-DOME',
        name: 'Gothic Ribbed Dome Enclosure',
        kind: 'MESH',
        translation: [0, 12, 0],
        geometryRef: 'G-A1-01',
        material: { albedoHex: '#050505', trimHex: '#D4AF37', metallic: 0.9, roughness: 0.2 },
        children: [
          {
            id: 'CES-GEAR-CORE',
            name: 'Involute Planetary escapement',
            kind: 'KINEMATIC_JOINT',
            translation: [0, -8, 0],
            geometryRef: 'G-A1-06',
            material: { albedoHex: '#D4AF37', metallic: 0.96, roughness: 0.14 },
          },
        ],
      },
      {
        id: 'CES-WATER-BASIN',
        name: 'SACW-v2 Caustic Reflecting Pool',
        kind: 'WATER_SURFACE',
        translation: [0, 0, 0],
        geometryRef: 'SACW-V2',
        material: { ior: 1.333, absorptionHex: '#050505' },
      },
    ],
  };

  const effectiveRoot = rootSpec && rootSpec.id ? rootSpec : defaultRoot;
  const stats = { count: 0, maxDepth: 0, flatNodes: [] };
  const compiledRoot = buildCesNodeRecursive(effectiveRoot, null, IDENTITY_MAT4, 0, stats);

  const envelope = {
    schema: 'CES-001.v1',
    rootDigest: compiledRoot.nodeDigest,
    nodeCount: stats.count,
    maxDepth: stats.maxDepth,
    root: compiledRoot,
    flatNodes: stats.flatNodes,
    credit: 'A PROVADIA Production.',
  };

  return {
    ...envelope,
    canonicalJson: canonicalSerialize(envelope),
  };
}

export default {
  OMNIFORGE_TOTAL_FRAMES,
  OMNIFORGE_FPS,
  OMNIFORGE_DURATION_SEC,
  PROVADIA_LIVING_SIGNATURE_7_STAGES,
  normalizeQuaternion,
  quaternionNorm,
  lookAtQuaternion,
  slerpQuaternion,
  evaluateCentripetalCatmullRom,
  compileOmniforgeTimeline,
  serializeOmniforgeJson,
  evaluateShotAtFrame,
  composeTRS4x4,
  multiplyMat4,
  serializeCesSceneGraph,
};
