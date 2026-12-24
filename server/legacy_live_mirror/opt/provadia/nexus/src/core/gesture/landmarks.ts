/**
 * NEXUS — Hand Landmark Topology & Geometry
 *
 * MediaPipe emits 21 landmarks per hand. Everything the gesture engine knows
 * about anatomy lives here, so recognizers stay pure feature-consumers.
 *
 *        8   12  16  20      <- fingertips
 *        |   |   |   |
 *        7  11  15  19
 *        |   |   |   |
 *    4   6  10  14  18
 *    |   |   |   |   |
 *    3   5---9--13--17       <- MCP knuckle row
 *    |  /            /
 *    2 /            /
 *    |/            /
 *    1------------0          <- wrist
 */

import type { Vec3 } from './types';

export const LM = {
  WRIST: 0,
  THUMB_CMC: 1,
  THUMB_MCP: 2,
  THUMB_IP: 3,
  THUMB_TIP: 4,
  INDEX_MCP: 5,
  INDEX_PIP: 6,
  INDEX_DIP: 7,
  INDEX_TIP: 8,
  MIDDLE_MCP: 9,
  MIDDLE_PIP: 10,
  MIDDLE_DIP: 11,
  MIDDLE_TIP: 12,
  RING_MCP: 13,
  RING_PIP: 14,
  RING_DIP: 15,
  RING_TIP: 16,
  PINKY_MCP: 17,
  PINKY_PIP: 18,
  PINKY_DIP: 19,
  PINKY_TIP: 20,
} as const;

/** Bone pairs for drawing the skeletal overlay. */
export const HAND_CONNECTIONS: ReadonlyArray<readonly [number, number]> = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

/** The four non-thumb fingers described as (mcp, pip, tip). */
export const FINGER_CHAINS = {
  index: [LM.INDEX_MCP, LM.INDEX_PIP, LM.INDEX_TIP],
  middle: [LM.MIDDLE_MCP, LM.MIDDLE_PIP, LM.MIDDLE_TIP],
  ring: [LM.RING_MCP, LM.RING_PIP, LM.RING_TIP],
  pinky: [LM.PINKY_MCP, LM.PINKY_PIP, LM.PINKY_TIP],
} as const;

/* ------------------------------------------------------------------ */
/* Geometry helpers — all allocation-free where it matters             */
/* ------------------------------------------------------------------ */

export const dist2D = (a: Vec3, b: Vec3): number => Math.hypot(a.x - b.x, a.y - b.y);

export const dist3D = (a: Vec3, b: Vec3): number =>
  Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

/**
 * Scale-invariant reference length for this hand: wrist -> middle MCP.
 * Every distance metric is divided by this so gestures work at any distance
 * from the camera and for any hand size.
 */
export const handScale = (lms: Vec3[]): number =>
  Math.max(1e-4, dist2D(lms[LM.WRIST], lms[LM.MIDDLE_MCP]));

/** Palm centroid — average of wrist and the four MCP knuckles. */
export const palmCenter = (lms: Vec3[], out: Vec3 = { x: 0, y: 0, z: 0 }): Vec3 => {
  const ids = [LM.WRIST, LM.INDEX_MCP, LM.MIDDLE_MCP, LM.RING_MCP, LM.PINKY_MCP];
  let x = 0, y = 0, z = 0;
  for (const i of ids) {
    x += lms[i].x;
    y += lms[i].y;
    z += lms[i].z;
  }
  out.x = x / ids.length;
  out.y = y / ids.length;
  out.z = z / ids.length;
  return out;
};

/**
 * Apparent hand size — our monocular depth proxy. Uses the palm diagonal plus
 * the knuckle span so it stays stable whether the hand is open or fisted.
 */
export const handSpread = (lms: Vec3[]): number => {
  const diag = dist2D(lms[LM.WRIST], lms[LM.MIDDLE_MCP]);
  const span = dist2D(lms[LM.INDEX_MCP], lms[LM.PINKY_MCP]);
  return diag * 0.62 + span * 0.38;
};

/**
 * Finger extension, 0 (fully curled) .. 1 (fully straight).
 * Measured as tip-to-MCP distance relative to the summed bone lengths, which is
 * far more robust than joint angles when the hand is foreshortened.
 */
export const fingerExtension = (
  lms: Vec3[],
  mcp: number,
  pip: number,
  tip: number,
  scale: number,
): number => {
  const reach = dist2D(lms[mcp], lms[tip]) / scale;
  const bone = (dist2D(lms[mcp], lms[pip]) + dist2D(lms[pip], lms[tip])) / scale;
  if (bone < 1e-4) return 0;
  // Straight finger => reach ≈ bone. Curled => reach << bone.
  return clamp01((reach / bone - 0.55) / 0.42);
};

/** The thumb needs its own metric — it opposes rather than curls. */
export const thumbExtension = (lms: Vec3[], scale: number): number => {
  const spread = dist2D(lms[LM.THUMB_TIP], lms[LM.PINKY_MCP]) / scale;
  return clamp01((spread - 0.9) / 0.85);
};

/**
 * Pinch aperture: thumb tip to index tip, normalised by hand scale.
 * ~0.25 when touching, ~1.6 when wide open.
 */
export const pinchAperture = (lms: Vec3[], scale: number): number =>
  dist3D(lms[LM.THUMB_TIP], lms[LM.INDEX_TIP]) / scale;

/**
 * Palm facing: z-component of the palm normal via cross product of
 * (indexMCP - wrist) x (pinkyMCP - wrist). Positive => facing the camera.
 * Sign is flipped for the left hand so both hands report the same convention.
 */
export const palmFacing = (lms: Vec3[], isLeft: boolean): number => {
  const w = lms[LM.WRIST];
  const a = lms[LM.INDEX_MCP];
  const b = lms[LM.PINKY_MCP];

  const ax = a.x - w.x, ay = a.y - w.y;
  const bx = b.x - w.x, by = b.y - w.y;

  const cross = ax * by - ay * bx;
  const norm = Math.hypot(ax, ay) * Math.hypot(bx, by);
  if (norm < 1e-6) return 0;

  const z = cross / norm;
  return isLeft ? -z : z;
};

export const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

/** Smootherstep — zero 1st and 2nd derivatives at both ends. */
export const smootherstep = (edge0: number, edge1: number, x: number): number => {
  const t = clamp01((x - edge0) / (edge1 - edge0 || 1e-6));
  return t * t * t * (t * (t * 6 - 15) + 10);
};
