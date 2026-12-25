/**
 * Pure deterministic rest-transform pose evaluator shared by Node verification
 * and the offline Three.js + GSAP browser viewer.
 *
 * Contract:
 *  - Every pose is computed strictly from `restTransform` + `progress` in [0..1]
 *    and optional `localOpen` `{ layerId, localProgress }`.
 *  - Forward scrub, reverse scrub, and direct seek to the same `progress` produce
 *    bit-for-bit identical transforms.
 *  - At `progress === 0` and `localProgress === 0`, error vs `restTransform` is 0.0.
 *  - When `localOpen.layerId` is active, ALL other layers have exact zero local delta.
 */

export function clamp01(v) {
  return v <= 0 ? 0 : (v >= 1 ? 1 : v);
}

export function easePower2InOut(t) {
  const x = clamp01(t);
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

export function easePower3InOut(t) {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function slerpQuat(q0, q1, t) {
  const u = clamp01(t);
  let [x0, y0, z0, w0] = q0;
  let [x1, y1, z1, w1] = q1;
  let dot = x0 * x1 + y0 * y1 + z0 * z1 + w0 * w1;
  if (dot < 0) {
    dot = -dot;
    x1 = -x1; y1 = -y1; z1 = -z1; w1 = -w1;
  }
  if (dot > 0.9995) {
    const rx = x0 + u * (x1 - x0);
    const ry = y0 + u * (y1 - y0);
    const rz = z0 + u * (z1 - z0);
    const rw = w0 + u * (w1 - w0);
    const len = Math.hypot(rx, ry, rz, rw) || 1;
    return [rx / len, ry / len, rz / len, rw / len];
  }
  const theta0 = Math.acos(Math.min(1, Math.max(-1, dot)));
  const sinT0 = Math.sin(theta0);
  const theta = theta0 * u;
  const s0 = Math.cos(theta) - (dot * Math.sin(theta)) / sinT0;
  const s1 = Math.sin(theta) / sinT0;
  return [s0 * x0 + s1 * x1, s0 * y0 + s1 * y1, s0 * z0 + s1 * z1, s0 * w0 + s1 * w1];
}

export function mulQuat(a, b) {
  const [ax, ay, az, aw] = a;
  const [bx, by, bz, bw] = b;
  return [
    aw * bx + ax * bw + ay * bz - az * by,
    aw * by - ax * bz + ay * bw + az * bx,
    aw * bz + ax * by - ay * bx + az * bw,
    aw * bw - ax * bx - ay * by - az * bz,
  ];
}

export function axisYQuat(angleRad) {
  const h = angleRad * 0.5;
  return [0, Math.sin(h), 0, Math.cos(h)];
}

/**
 * Evaluates all layer and subpart poses purely from restTransform.
 */
export function evaluateMotionState(motionJson, {
  progress = 0,
  localOpenLayerId = null,
  localOpenProgress = 0,
  accordionStrength = 1.0,
} = {}) {
  const p = clamp01(progress);
  const lp = clamp01(localOpenProgress);
  const poses = new Map();

  for (const track of motionJson.tracks) {
    const restT = track.restTransform.translation;
    const restQ = track.restTransform.rotationQuaternion;
    const restS = track.restTransform.scale || [1, 1, 1];

    const ws = track.wholeSeparation;
    const span = Math.max(1e-5, ws.progressEnd - ws.progressStart);
    const rawLocalP = clamp01((p - ws.progressStart) / span);
    const easedP = easePower2InOut(rawLocalP);

    const openT = ws.openTransform.translation;
    const openQ = ws.openTransform.rotationQuaternion;

    // Living accordion breathing wave: vanishes smoothly to exact 0 at p=0 and p=1
    const env = Math.sin(Math.PI * p);
    const waveY = ws.accordionWave
      ? Math.sin(p * Math.PI * 4.0 + ws.accordionWave.phaseRad) * ws.accordionWave.amplitudeMeters * env * accordionStrength
      : 0;

    let tx = restT[0] + (openT[0] - restT[0]) * easedP;
    let ty = restT[1] + (openT[1] - restT[1]) * easedP + waveY;
    let tz = restT[2] + (openT[2] - restT[2]) * easedP;
    let quat = slerpQuat(restQ, openQ, easedP);

    // Single-layer local opening: ONLY the selected layer moves; neighbors stay 100% stationary!
    const isLocallyOpen = Boolean(localOpenLayerId && track.nodeId === localOpenLayerId && lp > 0);
    const localEase = isLocallyOpen ? easePower3InOut(lp) : 0;
    if (isLocallyOpen) {
      tz += (track.localOpen.localSlideZ || 0) * localEase;
      ty += (track.localOpen.localLiftY || 0) * localEase;
      if (track.localOpen.localTwistYRad) {
        quat = mulQuat(quat, axisYQuat(track.localOpen.localTwistYRad * localEase));
      }
    }

    poses.set(track.nodeId, {
      translation: [tx, ty, tz],
      rotationQuaternion: quat,
      scale: [...restS],
      isLocallyOpen,
      separationFactor: easedP,
    });

    // Evaluate articulated subparts belonging to this parent layer
    for (const sp of track.subpartTracks || []) {
      const wStart = sp.activateWindow?.start ?? 0.3;
      const wEnd = sp.activateWindow?.end ?? 0.95;
      const globalSubP = easePower2InOut(clamp01((p - wStart) / Math.max(1e-5, wEnd - wStart)));
      // Subparts actuate during full separation OR when this layer is locally opened
      const subP = Math.max(globalSubP, localEase);
      const spRestT = sp.restTransform.translation;
      const spRestQ = sp.restTransform.rotationQuaternion;
      const d = sp.openDelta;
      poses.set(sp.nodeId, {
        translation: [
          spRestT[0] + d.translation[0] * subP,
          spRestT[1] + d.translation[1] * subP,
          spRestT[2] + d.translation[2] * subP,
        ],
        rotationQuaternion: slerpQuat(spRestQ, d.rotationQuaternion, subP),
        scale: [
          1 + ((d.scale?.[0] ?? 1) - 1) * subP,
          1 + ((d.scale?.[1] ?? 1) - 1) * subP,
          1 + ((d.scale?.[2] ?? 1) - 1) * subP,
        ],
      });
    }
  }

  return poses;
}
