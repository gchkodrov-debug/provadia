/**
 * NEXUS — The Hand
 *
 * A left hand and forearm, defined as a signed-distance field and baked to
 * beads exactly as the bust is. It exists for one gesture: when the figure is
 * asked about something, the hand rises from below the frame with the panel
 * floating above its open palm, holds it for a beat, lets it go, and lowers
 * away. The panel stays.
 *
 * AUTHORED AS DATA
 *
 * Fingers are chains of three tapered capsules from a knuckle base, with a
 * slight natural curl baked into the rest pose. The same data that emits the
 * SDF also emits the pose code: each knuckle is a hinge the vertex shader can
 * rotate about, masked by which finger a bead belongs to and how far along
 * it sits. So one `uCurl` cups the whole hand around a held panel and opens
 * it again — a rigid rotation per segment, which, like the jaw, cannot open
 * gaps in the surface it moves.
 *
 * Local space: origin at the wrist, +Y toward the fingertips, +Z out of the
 * palm, +X toward the thumb. Real human scale, like the bust; the forearm
 * runs a long way down −Y so its far end is never in frame.
 */

import { FIGURE } from './humanoid';

type V3 = [number, number, number];

export const HAND = {
  /** World metres per local unit. A touch under the figure's own scale. */
  scale: FIGURE.scale * 0.9,
  /** Beads to spread over the surface — dense enough to match the bust. */
  beads: 20000,
} as const;

/** Baked positions are packed into [-HAND_PACK_RANGE, +HAND_PACK_RANGE]. */
export const HAND_PACK_RANGE = 0.5;

/** Bounding volume the bake seeds, local units. */
export const HAND_SEED_BOUNDS = {
  min: [-0.09, -0.49, -0.07] as V3,
  max: [0.14, 0.21, 0.08] as V3,
};

/** Where a held panel floats, hand-local: above the centre of the open palm. */
export const HAND_ANCHOR_LOCAL: V3 = [0.0, 0.1, 0.15];

/** Choreography, seconds. */
export const HAND_TIMING = {
  /** Rising into view, panel materialising above the palm. */
  rise: 1.1,
  /** Holding the panel up. */
  hold: 0.9,
  /** Fingers open; the panel lifts away to its place. */
  release: 0.45,
  /** Lowering out of frame. */
  withdraw: 1.2,
} as const;

/* ------------------------------------------------------------------ */
/* Anatomy                                                             */
/* ------------------------------------------------------------------ */

interface Finger {
  /** Knuckle, where the finger leaves the palm. */
  base: V3;
  /** Sideways lean, radians; positive toward the thumb. */
  splay: number;
  lengths: [number, number, number];
  radii: [number, number, number];
  /** Rest curl per joint, radians — a relaxed hand is never flat. */
  rest: [number, number, number];
  /** Additional curl per joint at full `uCurl`. */
  curl: [number, number, number];
}

const FINGERS: Finger[] = [
  { base: [0.030, 0.100, 0.002], splay: 0.06, lengths: [0.038, 0.024, 0.020], radii: [0.0088, 0.008, 0.0072], rest: [0.10, 0.18, 0.12], curl: [0.55, 0.8, 0.5] },
  { base: [0.010, 0.106, 0.002], splay: 0.0, lengths: [0.042, 0.026, 0.021], radii: [0.009, 0.0082, 0.0074], rest: [0.10, 0.18, 0.12], curl: [0.6, 0.85, 0.5] },
  { base: [-0.010, 0.102, 0.002], splay: -0.05, lengths: [0.038, 0.024, 0.020], radii: [0.0085, 0.0078, 0.007], rest: [0.12, 0.2, 0.14], curl: [0.62, 0.85, 0.5] },
  { base: [-0.030, 0.092, 0.001], splay: -0.12, lengths: [0.030, 0.019, 0.016], radii: [0.0075, 0.0068, 0.006], rest: [0.14, 0.22, 0.16], curl: [0.65, 0.85, 0.5] },
];

/** The thumb: explicit segment directions, curving toward the fingers. */
const THUMB = {
  base: [0.040, 0.026, 0.008] as V3,
  dirs: [
    [0.70, 0.62, 0.35],
    [0.50, 0.80, 0.33],
    [0.36, 0.88, 0.30],
  ] as V3[],
  lengths: [0.046, 0.032, 0.027],
  radii: [0.0135, 0.0115, 0.0098],
};

const norm = (v: V3): V3 => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
const add = (a: V3, b: V3, s = 1): V3 => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];

/** Joint positions of a finger in the rest pose: base, then each segment end. */
const chain = (f: Finger): V3[] => {
  const pts: V3[] = [f.base];
  let cum = 0;
  let p = f.base;
  for (let k = 0; k < 3; k++) {
    cum += f.rest[k];
    const dir = norm([Math.sin(f.splay), Math.cos(f.splay) * Math.cos(cum), Math.sin(cum)]);
    p = add(p, dir, f.lengths[k]);
    pts.push(p);
  }
  return pts;
};

const thumbChain = (): V3[] => {
  const pts: V3[] = [THUMB.base];
  let p = THUMB.base;
  for (let k = 0; k < 3; k++) {
    p = add(p, norm(THUMB.dirs[k]), THUMB.lengths[k]);
    pts.push(p);
  }
  return pts;
};

const g = (n: number) => (Number.isInteger(n) ? `${n}.0` : n.toFixed(5));
const v3 = (v: V3) => `vec3(${g(v[0])}, ${g(v[1])}, ${g(v[2])})`;

/* ------------------------------------------------------------------ */
/* The field — bake only                                               */
/* ------------------------------------------------------------------ */

const emitSDF = (): string => {
  const lines: string[] = [];
  for (const f of FINGERS) {
    const pts = chain(f);
    lines.push(`    d = smin(d, sdSphere(p - ${v3(f.base)}, 0.0115), 0.012);`);
    for (let k = 0; k < 3; k++) {
      const r1 = f.radii[k];
      const r2 = k < 2 ? f.radii[k + 1] : f.radii[k] * 0.9;
      lines.push(`    d = smin(d, sdRoundCone(p, ${v3(pts[k])}, ${v3(pts[k + 1])}, ${g(r1)}, ${g(r2)}), 0.004);`);
    }
  }
  const tp = thumbChain();
  for (let k = 0; k < 3; k++) {
    const r1 = THUMB.radii[k];
    const r2 = k < 2 ? THUMB.radii[k + 1] : THUMB.radii[k] * 0.9;
    lines.push(`    d = smin(d, sdRoundCone(p, ${v3(tp[k])}, ${v3(tp[k + 1])}, ${g(r1)}, ${g(r2)}), ${k === 0 ? '0.016' : '0.005'});`);
  }
  return lines.join('\n');
};

export const HAND_SDF_CHUNK = /* glsl */ `
  float smin(float a, float b, float k) {
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
  }
  float sdEllipsoid(vec3 p, vec3 r) {
    float k0 = length(p / r);
    float k1 = length(p / (r * r));
    return k0 * (k0 - 1.0) / max(k1, 1e-6);
  }
  float sdSphere(vec3 p, float r) { return length(p) - r; }
  float sdRoundBox(vec3 p, vec3 b, float r) {
    vec3 q = abs(p) - b;
    return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
  }
  /* A capsule whose radius changes end to end. */
  float sdRoundCone(vec3 p, vec3 a, vec3 b, float r1, float r2) {
    vec3 ba = b - a;
    float l2 = dot(ba, ba);
    float rr = r1 - r2;
    float a2 = l2 - rr * rr;
    float il2 = 1.0 / l2;
    vec3 pa = p - a;
    float y = dot(pa, ba);
    float z = y - l2;
    vec3 xv = pa * l2 - ba * y;
    float x2 = dot(xv, xv);
    float y2 = y * y * l2;
    float z2 = z * z * l2;
    float k = sign(rr) * rr * rr * x2;
    if (sign(z) * a2 * z2 > k) return sqrt(x2 + z2) * il2 - r2;
    if (sign(y) * a2 * y2 < k) return sqrt(x2 + y2) * il2 - r1;
    return (sqrt(x2 * a2 * il2) + y * rr) * il2 - r1;
  }

  float handSDF(vec3 p) {
    // Palm: a rounded slab, thicker at the heel.
    float d = sdRoundBox(p - vec3(0.0, 0.052, 0.0), vec3(0.034, 0.046, 0.006), 0.013);
    // Thenar (thumb side) and hypothenar (outer edge) masses.
    d = smin(d, sdEllipsoid(p - vec3(0.036, 0.040, 0.004), vec3(0.022, 0.030, 0.015)), 0.014);
    d = smin(d, sdEllipsoid(p - vec3(-0.032, 0.048, 0.003), vec3(0.014, 0.036, 0.013)), 0.014);
    // Knuckles and fingers, then the thumb.
${emitSDF()}
    // Wrist and forearm, thickening toward an elbow that is never in frame.
    d = smin(d, sdRoundCone(p, vec3(0.0, 0.0, 0.0), vec3(0.0, -0.44, 0.004), 0.031, 0.046), 0.022);
    return d;
  }

  vec3 handNormal(vec3 p) {
    const vec2 e = vec2(0.0012, -0.0012);
    return normalize(
        e.xyy * handSDF(p + e.xyy)
      + e.yyx * handSDF(p + e.yyx)
      + e.yxy * handSDF(p + e.yxy)
      + e.xxx * handSDF(p + e.xxx));
  }
`;

/* ------------------------------------------------------------------ */
/* The pose — vertex shader                                            */
/* ------------------------------------------------------------------ */

const emitPose = (): { pos: string; nrm: string } => {
  const pos: string[] = [];
  const nrm: string[] = [];
  FINGERS.forEach((f, i) => {
    const pts = chain(f);
    const band = `band${i}`;
    pos.push(`    {`);
    pos.push(`      float ${band} = fingerBand(p0, ${g(f.base[0])}, ${g(f.base[1])}, ${g(Math.sin(f.splay))});`);
    nrm.push(`    {`);
    nrm.push(`      float ${band} = fingerBand(p0, ${g(f.base[0])}, ${g(f.base[1])}, ${g(Math.sin(f.splay))});`);
    // Tip joint first, base last: each hinge is where it was in the rest pose.
    for (let k = 2; k >= 0; k--) {
      const h = pts[k];
      const mask = `smoothstep(${g(h[1] - 0.005)}, ${g(h[1] + 0.005)}, p0.y) * ${band}`;
      pos.push(`      p = hingeX(p, vec2(${g(h[1])}, ${g(h[2])}), curl * ${g(f.curl[k])} * (${mask}));`);
      nrm.push(`      n = rotXn(n, curl * ${g(f.curl[k])} * (${mask}));`);
    }
    pos.push(`    }`);
    nrm.push(`    }`);
  });
  return { pos: pos.join('\n'), nrm: nrm.join('\n') };
};

const POSE = emitPose();
const TB = THUMB.base;

export const HAND_POSE_CHUNK = /* glsl */ `
  uniform float uCurl;

  vec3 hingeX(vec3 p, vec2 h, float a) {
    vec2 q = p.yz - h;
    float c = cos(a), s = sin(a);
    p.yz = h + vec2(q.x * c - q.y * s, q.x * s + q.y * c);
    return p;
  }
  vec3 rotXn(vec3 n, float a) {
    float c = cos(a), s = sin(a);
    return vec3(n.x, n.y * c - n.z * s, n.y * s + n.z * c);
  }
  vec3 hingeZ(vec3 p, vec2 h, float a) {
    vec2 q = p.xy - h;
    float c = cos(a), s = sin(a);
    p.xy = h + vec2(q.x * c - q.y * s, q.x * s + q.y * c);
    return p;
  }
  vec3 rotZn(vec3 n, float a) {
    float c = cos(a), s = sin(a);
    return vec3(n.x * c - n.y * s, n.x * s + n.y * c, n.z);
  }
  /* Which finger a rest-pose point belongs to: a band around the finger's
     centre line, which leans with its splay, from just below the knuckle. */
  float fingerBand(vec3 p0, float bx, float by, float lean) {
    float cx = bx + lean * max(0.0, p0.y - by);
    return (1.0 - smoothstep(0.010, 0.017, abs(p0.x - cx))) * smoothstep(by - 0.012, by + 0.004, p0.y);
  }
  float thumbMask(vec3 p0) {
    return smoothstep(0.040, 0.052, p0.x) * smoothstep(0.012, 0.030, p0.y);
  }

  vec3 handPose(vec3 p, float curl) {
    vec3 p0 = p;
${POSE.pos}
    float t = thumbMask(p0) * curl;
    p = hingeZ(p, vec2(${g(TB[0])}, ${g(TB[1])}), -0.35 * t);
    p = hingeX(p, vec2(${g(TB[1])}, ${g(TB[2])}), 0.30 * t);
    return p;
  }

  vec3 handPoseNormal(vec3 n, vec3 p0, float curl) {
${POSE.nrm}
    float t = thumbMask(p0) * curl;
    n = rotZn(n, -0.35 * t);
    n = rotXn(n, 0.30 * t);
    return n;
  }
`;
