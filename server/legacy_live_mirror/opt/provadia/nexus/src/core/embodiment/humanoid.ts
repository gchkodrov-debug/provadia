/**
 * NEXUS — The Figure
 *
 * A human bust — head, neck, shoulders — defined as a signed-distance field.
 *
 * The field is used exactly once: `figureBake.ts` evaluates it on the GPU to
 * find hundreds of thousands of points on its surface, `figureSelect.ts`
 * spreads a subset of them evenly, and from then on the figure is just a
 * static set of positions and normals. Nothing projects onto the surface per
 * frame, so the form is perfectly still and costs nothing to hold.
 *
 * SMOOTH ON PURPOSE
 *
 * An earlier version modelled ears, a carved lip line and deep eye sockets.
 * Every one of those is a crease, and a crease collects surface points: the
 * ears read as bulges off the side of the head and the socket rims as bright
 * arcs. The brief is a synthetic intelligence, not a likeness, so the face is
 * now a handful of broad, heavily blended forms — brow, cheekbones, nose,
 * soft lips, a shallow socket — and no ears at all. It reads as a head from
 * any angle and has nothing that sticks out.
 *
 * Authored at real human scale (a head ~0.23 m tall) with the face toward +Z,
 * then placed and scaled into the room by two uniforms.
 */

import { spatial } from '@/config/design-tokens';

type V3 = [number, number, number];

export const FIGURE = {
  /** World metres per local unit. 6.4 makes the head ~1.5 m tall: at the
   *  embodied camera distance (~3.6 m) the bust fills the frame top to
   *  bottom, the way a portrait does. */
  scale: 6.4,
  /** World position of the head centre (local origin). Above eye level so
   *  the face sits in the upper two-thirds and the chest runs off the bottom
   *  of the frame. */
  origin: [0, 0.62, -4.6] as V3,
  /** Kept for the floor: the figure stands over this z. */
  z: -4.6,
  feetY: spatial.floorY,
} as const;

const toWorld = (local: V3): V3 => [
  FIGURE.origin[0] + local[0] * FIGURE.scale,
  FIGURE.origin[1] + local[1] * FIGURE.scale,
  FIGURE.origin[2] + local[2] * FIGURE.scale,
];

/** Head centre. The spatial voice speaks from here. */
export const HEAD_POSITION: V3 = toWorld([0, 0, 0]);
/** The energy core — base of the neck, so the head forms above it. */
export const CORE_POSITION: V3 = toWorld([0, -0.14, -0.01]);
/** The two faint points of the eyes, local space — just inside the sockets. */
export const EYES_LOCAL: [V3, V3] = [
  [-0.03, 0.018, 0.076],
  [0.03, 0.018, 0.076],
];
/** Where the camera looks while the figure is the interface — the face. */
export const LOOK_TARGET: V3 = toWorld([0, -0.05, 0]);

/** Bounding volume the bake draws its first seeds from, local units. */
export const SEED_BOUNDS = {
  min: [-0.26, -0.46, -0.17] as V3,
  max: [0.26, 0.15, 0.17] as V3,
};

/** Baked positions are packed into [-PACK_RANGE, +PACK_RANGE] per axis. */
export const PACK_RANGE = 0.5;

/**
 * The field. Bake-only: included by the bake shader and nowhere else.
 *
 * `bustNormal` is a tetrahedral finite difference — four evaluations rather
 * than six, and symmetric enough that the normals show no directional bias
 * in the lighting.
 */
export const SDF_CHUNK = /* glsl */ `
  float smin(float a, float b, float k) {
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
  }
  float smax(float a, float b, float k) { return -smin(-a, -b, k); }

  float sdEllipsoid(vec3 p, vec3 r) {
    float k0 = length(p / r);
    float k1 = length(p / (r * r));
    return k0 * (k0 - 1.0) / max(k1, 1e-6);
  }
  float sdSphere(vec3 p, float r) { return length(p) - r; }
  float sdCapsule(vec3 p, vec3 a, vec3 b, float r) {
    vec3 pa = p - a, ba = b - a;
    float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
    return length(pa - ba * h) - r;
  }

  /* Local space: origin at the head centre, +Y up, face toward +Z, metres. */
  float bustSDF(vec3 p) {
    vec3 m = vec3(abs(p.x), p.y, p.z); // mirrored features

    // Cranium — one smooth egg.
    float d = sdEllipsoid(p - vec3(0.0, 0.016, -0.014), vec3(0.075, 0.096, 0.091));
    // Face mass, forward and lower. A tight blend: a smooth-min fillet pushes
    // outward by about a quarter of k, and a wide one raised a ridge along
    // the temples that showed as bumps on the outline.
    d = smin(d, sdEllipsoid(p - vec3(0.0, -0.024, 0.020), vec3(0.062, 0.084, 0.076)), 0.026);
    // Jaw and chin, broadly blended so the jawline is a curve rather than an edge.
    d = smin(d, sdEllipsoid(p - vec3(0.0, -0.076, 0.024), vec3(0.054, 0.044, 0.054)), 0.036);
    d = smin(d, sdSphere(p - vec3(0.0, -0.097, 0.054), 0.022), 0.026);
    // Cheekbones — forward of the face's edge, so they shape the face rather
    // than pushing its outline out into jowls.
    d = smin(d, sdEllipsoid(m - vec3(0.040, -0.014, 0.060), vec3(0.018, 0.015, 0.018)), 0.034);
    // No brow primitive. Both versions tried added an artifact: a straight
    // brow stood proud at its ends (nubs at the temples, a bump on a turned
    // silhouette), and one wrapped around the forehead drew a band across it
    // like a headband. The upper edge of the shallow socket carve below makes
    // a gentle brow line on its own.
    // Nose — bridge and tip only, close to the face. No nostrils: they are creases.
    d = smin(d, sdCapsule(p, vec3(0.0, 0.020, 0.082), vec3(0.0, -0.022, 0.095), 0.0085), 0.018);
    d = smin(d, sdSphere(p - vec3(0.0, -0.027, 0.095), 0.011), 0.016);
    // Eye sockets — shallow, with a wide blend so there is no rim.
    d = smax(d, -sdEllipsoid(m - vec3(0.030, 0.017, 0.087), vec3(0.018, 0.011, 0.012)), 0.020);
    // Lips — a soft swelling, no parting line.
    d = smin(d, sdEllipsoid(p - vec3(0.0, -0.058, 0.082), vec3(0.020, 0.008, 0.010)), 0.014);
    // Neck — as broad as a real one. A thin neck is what makes a bust a mannequin.
    d = smin(d, sdCapsule(p, vec3(0.0, -0.085, -0.016), vec3(0.0, -0.250, -0.022), 0.050), 0.036);
    // Trapezius, sloping to the shoulders.
    d = smin(d, sdEllipsoid(p - vec3(0.0, -0.262, -0.024), vec3(0.155, 0.065, 0.085)), 0.050);
    // Shoulders.
    d = smin(d, sdEllipsoid(m - vec3(0.150, -0.310, -0.018), vec3(0.085, 0.070, 0.080)), 0.050);
    // Upper chest.
    d = smin(d, sdEllipsoid(p - vec3(0.0, -0.345, 0.0), vec3(0.160, 0.100, 0.090)), 0.050);
    return d;
  }

  vec3 bustNormal(vec3 p) {
    const vec2 e = vec2(0.0012, -0.0012);
    return normalize(
        e.xyy * bustSDF(p + e.xyy)
      + e.yyx * bustSDF(p + e.yyx)
      + e.yxy * bustSDF(p + e.yxy)
      + e.xxx * bustSDF(p + e.xxx));
  }
`;

/**
 * The living pose — shared by every layer that draws the figure.
 *
 * Applied to the *local* baked point: the head yaws and pitches about the
 * base of the skull, blended in over the neck so the shoulders stay put, and
 * the chest breathes. Rigid rotation keeps the surface intact; nothing here
 * displaces points relative to their neighbours, so no gaps can open.
 */
export const POSE_CHUNK = /* glsl */ `
  uniform float uScale;
  uniform vec3  uBustOrigin;
  uniform float uHeadYaw;
  uniform float uHeadPitch;
  uniform float uBreath;
  uniform float uAlive;
  uniform float uMouth;

  /* The jaw. Below the lip line and in front of the neck, the lower face
     hinges open about a line through the ears. A rotation rather than a
     drop, so the chin swings further than the lower lip — as a jaw does —
     and, like the head turn, a rigid motion that cannot open gaps in the
     surface it moves. The lips part along the line itself. */
  float jawMask(vec3 p) {
    float belowLip  = 1.0 - smoothstep(-0.066, -0.055, p.y);
    float aboveNeck = smoothstep(-0.135, -0.108, p.y);
    float front     = smoothstep(0.024, 0.048, p.z);
    float centre    = 1.0 - smoothstep(0.040, 0.072, abs(p.x));
    return belowLip * aboveNeck * front * centre;
  }

  vec3 jaw(vec3 p) {
    float m = jawMask(p) * uMouth;
    if (m <= 0.0) return p;
    vec2 hinge = vec2(-0.040, -0.015);
    float a = m * 0.20;
    vec2 q = p.yz - hinge;
    float c = cos(a), s = sin(a);
    p.yz = hinge + vec2(q.x * c - q.y * s, q.x * s + q.y * c);
    return p;
  }

  vec3 bustPose(vec3 p) {
    if (uAlive < 0.001) return p;
    p = jaw(p);
    float w = smoothstep(-0.20, -0.09, p.y) * uAlive;
    vec3 pivot = vec3(0.0, -0.11, -0.01);
    vec3 q = p - pivot;
    float yaw = uHeadYaw * w, pitch = uHeadPitch * w;
    float cy = cos(yaw), sy = sin(yaw);
    q = vec3(q.x * cy + q.z * sy, q.y, -q.x * sy + q.z * cy);
    float cx = cos(pitch), sx = sin(pitch);
    q = vec3(q.x, q.y * cx - q.z * sx, q.y * sx + q.z * cx);
    p = pivot + q;
    // Breath: the chest rises and comes forward a few millimetres.
    float chest = smoothstep(-0.16, -0.30, p.y) * uAlive;
    p.z += uBreath * 0.003 * chest;
    p.y += uBreath * 0.0012 * chest;
    return p;
  }

  vec3 bustPoseNormal(vec3 n, vec3 p) {
    if (uAlive < 0.001) return n;
    float w = smoothstep(-0.20, -0.09, p.y) * uAlive;
    float yaw = uHeadYaw * w, pitch = uHeadPitch * w;
    float cy = cos(yaw), sy = sin(yaw);
    n = vec3(n.x * cy + n.z * sy, n.y, -n.x * sy + n.z * cy);
    float cx = cos(pitch), sx = sin(pitch);
    n = vec3(n.x, n.y * cx - n.z * sx, n.y * sx + n.z * cx);
    return n;
  }

  vec3 bustToWorld(vec3 local) { return uBustOrigin + local * uScale; }
`;

export interface PoseUniforms {
  uScale: { value: number };
  uBustOrigin: { value: { x: number; y: number; z: number } };
  uHeadYaw: { value: number };
  uHeadPitch: { value: number };
  uBreath: { value: number };
  uAlive: { value: number };
  uMouth: { value: number };
}

export const createPoseUniforms = (): PoseUniforms => ({
  uScale: { value: FIGURE.scale },
  uBustOrigin: { value: { x: FIGURE.origin[0], y: FIGURE.origin[1], z: FIGURE.origin[2] } },
  uHeadYaw: { value: 0 },
  uHeadPitch: { value: 0 },
  uBreath: { value: 0 },
  uAlive: { value: 0 },
  uMouth: { value: 0 },
});

export const applyPose = (
  u: PoseUniforms,
  pose: { breath: number; headYaw: number; headPitch: number; mouth: number },
  alive: number,
) => {
  u.uBreath.value = pose.breath;
  u.uHeadYaw.value = pose.headYaw;
  u.uHeadPitch.value = pose.headPitch;
  u.uMouth.value = pose.mouth;
  u.uAlive.value = alive;
};
