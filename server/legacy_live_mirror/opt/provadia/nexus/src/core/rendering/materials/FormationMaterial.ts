/**
 * NEXUS — Particle Formation Material
 *
 * One buffer, one draw call, three keyframes per particle:
 *
 *   0  ON THE CARD     card-local position × that card's live world matrix
 *   1  IN THE CORE     a jittered offset from the core, swirling
 *   2  ON THE FIGURE   a baked, evenly spaced point on the bust's surface
 *
 * The CPU uploads the keyframes once and then advances a single float,
 * `uJourney` (0..3). Stage 1→2 lands the SCAFFOLD (one particle in seven,
 * swept top to bottom) and stage 2→3 lands the FILL. Stagger, quintic easing,
 * the vortex into the core, the outward burst before landing and the lighting
 * all happen here. Because position is a pure function of `uJourney`,
 * running the clock backward is the reverse transformation for free.
 *
 * SOLID, NOT GLOWING
 *
 * The figure is drawn as opaque, depth-tested beads. Additive blending made a
 * cloud of dots read as a ghost — overlaps summed toward white, the silhouette
 * (where the most dots overlap) became a bright rim, and the back of the head
 * showed through the face. Opaque beads with depth let the front of the head
 * genuinely hide the back, keep every dot its own colour, and read as a
 * surface. Fades use stochastic transparency: each particle is wholly present
 * or absent, so "fading in" looks like dots arriving rather than a haze.
 *
 * Dot size is in world units, derived from the Poisson spacing of the baked
 * points, so neighbouring dots touch at every quality tier and every screen
 * resolution.
 */

import * as THREE from 'three';

import { MODULE_COUNT } from '@/config/modules';
import { POSE_CHUNK, createPoseUniforms, type PoseUniforms } from '@/core/embodiment/humanoid';
import { NOISE_CHUNK } from '../shaders/common';

const vertex = /* glsl */ `
  #define CARD_COUNT ${MODULE_COUNT}

  uniform float uTime;
  uniform float uJourney;
  uniform float uPixelRatio;
  uniform float uPointScale;  // drawing-buffer px per world metre at 1 m
  uniform float uDotWorld;    // figure dot diameter, world metres
  uniform float uLevel;
  uniform vec3  uCore;
  uniform mat4  uCardMatrix[CARD_COUNT];
  uniform vec3  uColorShadow;
  uniform vec3  uColorBase;
  uniform vec3  uColorLit;
  uniform vec3  uColorGlow;
  uniform vec3  uColorHot;
  uniform vec3  uColorAccent;

  attribute vec3  aSource;
  attribute float aCard;
  attribute vec3  aCoreOff;
  attribute vec3  aFigure;
  attribute vec3  aNormal;
  attribute float aLayer;
  attribute vec3  aDelay;
  attribute float aSeed;
  attribute float aKind;
  attribute vec3  aColor;

  varying vec3  vColor;
  varying float vGlow;
  varying float vAlpha;
  varying float vSeed;
  varying float vDepthCenter;
  varying float vDepthFront;

  ${NOISE_CHUNK}
  ${POSE_CHUNK}

  float quint(float t) { return t * t * t * (t * (t * 6.0 - 15.0) + 10.0); }

  float stage(float j, float base, float delay) {
    float span = max(1.0 - delay, 0.08);
    return quint(clamp((j - base - delay) / span, 0.0, 1.0));
  }

  vec3 rotY(vec3 v, float a) {
    float c = cos(a), s = sin(a);
    return vec3(v.x * c + v.z * s, v.y, -v.x * s + v.z * c);
  }

  vec3 turbulence(vec3 p, float k) {
    return vec3(
      noise3(p * k + vec3(0.0, uTime * 0.35, 0.0)),
      noise3(p * k + vec3(5.2, uTime * 0.31, 1.3)),
      noise3(p * k + vec3(9.1, 2.7, uTime * 0.29))
    ) - 0.5;
  }

  void main() {
    /* ---- Keyframe 0: the card ---- */
    int card = clamp(int(aCard + 0.5), 0, CARD_COUNT - 1);
    vec3 src = aCard < 0.0 ? aSource : (uCardMatrix[card] * vec4(aSource, 1.0)).xyz;

    /* ---- Keyframe 1: the core ---- */
    float spin = uTime * (0.9 + aSeed * 1.4);
    vec3 coreP = uCore + rotY(aCoreOff, spin);

    /* ---- Keyframe 2: the figure ---- */
    vec3 local = bustPose(aFigure);
    vec3 N = normalize(bustPoseNormal(aNormal, aFigure));

    /* Below the collarbone the surface breaks up into spray — the one place
       the figure admits it is made of particles. */
    float breakup = smoothstep(-0.30, -0.40, aFigure.y);
    if (breakup > 0.0) {
      vec3 h = hash33(aFigure * 91.7 + aSeed) - 0.5;
      local += h * breakup * 0.12 + vec3(0.0, -breakup * 0.06, 0.0);
    }
    vec3 figure = bustToWorld(local);

    /* ---- Stagger: crown first, chest last ---- */
    float sweep = clamp((0.13 - aFigure.y) / 0.56, 0.0, 1.0);
    float base = aLayer < 0.5 ? 1.0 : 2.0;
    float sA = stage(uJourney, 0.0, aDelay.x);
    float sB = stage(uJourney, base, sweep * 0.62 + aDelay.y * 0.14);

    /* ---- A: pulled off the card and down a vortex into the core ---- */
    vec3 p = mix(src, coreP, sA);
    float funnel = sA * (1.0 - sA);
    p = uCore + rotY(p - uCore, funnel * 3.6);
    p += turbulence(src, 0.9) * funnel * 1.4;

    /* ---- B: released from the core, bursts outward, then lands ----
       The burst is what makes the figure look assembled from every direction
       rather than extruded from a point. Its amplitude is exactly zero at
       both ends, so a landed particle sits precisely on its baked point. */
    if (sB > 0.0) {
      vec3 burst = normalize(aFigure + vec3(0.0, 0.05, 0.0001)) * (1.2 + aSeed * 2.2);
      float arc = sin(sB * 3.14159);
      p = mix(coreP, figure, sB) + burst * arc * arc * 0.55;
      p += turbulence(figure, 1.4) * arc * 0.6;
    }

    /* ---- Ambient streams: from the room into the figure, forever ---- */
    float streamAlpha = 1.0;
    bool stream = aKind > 3.5;
    if (stream && uAlive > 0.001) {
      float f = fract(uTime * 0.09 + aSeed * 7.0);
      vec3 far = uCore + normalize(aCoreOff) * (3.5 + aSeed * 4.5)
               + vec3(0.0, (aSeed - 0.3) * 3.5, 0.0);
      p = mix(p, mix(far, figure, quint(f)), uAlive);
      streamAlpha = mix(1.0, sin(f * 3.14159) * 0.45, uAlive);
    }

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float depth = max(-mv.z, 0.3);

    /* ---- Lighting ----
       Wrapped diffuse so the shadow side stays a saturated blue rather than
       falling to black, a lighter blue where the key lands, and a soft glow
       only on the surfaces facing it squarely — brow, cheekbone, bridge of
       the nose — which is where the bloom picks up. No rim term: a bright
       silhouette is exactly what made the figure look like an outline. */
    vec3 L = normalize(vec3(-0.5, 0.45, 0.75));
    float nl = dot(N, L);
    float diff = max(nl, 0.0);
    float wrap = clamp((nl + 0.4) / 1.4, 0.0, 1.0);
    float highlight = pow(diff, 5.0);

    vec3 fc = mix(uColorShadow, uColorBase, wrap);
    fc = mix(fc, uColorLit, diff * diff * 0.8);

    /* Accent: a sparse sprinkling, denser on the figure's right, and a solid
       pool across the right shoulder. */
    float side = smoothstep(0.0, 0.12, aFigure.x);
    float sprinkle = step(fract(aSeed * 7.31 + 0.13), mix(0.01, 0.035, side));
    float shoulder = smoothstep(-0.20, -0.29, aFigure.y) * smoothstep(0.03, 0.13, aFigure.x);
    float accent = max(sprinkle, step(fract(aSeed * 3.77 + 0.61), shoulder * 0.9));
    fc = mix(fc, uColorAccent, accent);
    fc += uColorGlow * highlight * 0.35 * (1.0 - accent);
    // Streams are light arriving, not pieces of the surface: a pale glint.
    if (stream) fc = mix(uColorLit, uColorGlow, 0.55);

    /* The mouth. While it speaks, the seam between the lips lights — a thin
       line that brightens and widens a little with the voice. The jaw's
       motion is the human half of the effect; this is the mechanical half.
       Kept to the seam itself: a bar across the mouth reads as tape. */
    float lipLine = (1.0 - smoothstep(0.001, 0.0035, abs(aFigure.y + 0.058)))
                  * smoothstep(0.066, 0.082, aFigure.z)
                  * (1.0 - smoothstep(0.008 + uMouth * 0.004, 0.016 + uMouth * 0.004, abs(aFigure.x)));
    float mouthLight = lipLine * uMouth * uAlive;
    fc = mix(fc, uColorGlow, mouthLight * 0.5);

    /* ---- Size ---- */
    float flight = max(sin(sA * 3.14159), sin(sB * 3.14159));
    float atCore = sA * (1.0 - step(0.001, sB));

    float cardSize = aKind < 0.5 ? 3.0 : aKind < 1.5 ? 1.55 : aKind < 2.5 ? 1.9 : aKind < 3.5 ? 2.1 : 1.7;
    /* Opaque beads have no additive falloff to hide their size, so card-phase
       particles are drawn at roughly half the size the glowing version used:
       sparks, not discs. */
    float cardPx = cardSize * 0.55 * (1.0 + flight * 0.9) * mix(1.0, 0.4, atCore) * uPixelRatio * (10.0 / depth);
    float figurePx = uDotWorld * uPointScale / depth
                   * (1.0 + flight * 0.4)
                   * (stream ? 0.55 : 1.0)
                   * (1.0 + uLevel * 0.12 * uAlive);
    // Capped so a particle bursting past the lens never becomes a bokeh disc.
    gl_PointSize = clamp(mix(cardPx, figurePx, sB), 1.0, 22.0);

    /* Sphere impostor depth. Each bead writes the depth of a sphere, not a
       flat disc, so overlapping beads meet along curved seams instead of the
       nearer disc laying flat over its neighbour. That is what lets beads
       overlap enough to leave no gap while each still reads as its own dot.
       The radius comes from the drawn size, so it matches what is on screen. */
    float radiusView = gl_PointSize * 0.5 * depth / uPointScale;
    vec4 front = projectionMatrix * vec4(mv.xy, mv.z + radiusView, 1.0);
    vDepthCenter = gl_Position.z / gl_Position.w;
    vDepthFront = front.z / front.w;

    /* ---- Brightness ---- */
    float cardGlow = 0.55 + flight * 0.8 + atCore * 1.6;
    float figureGlow = 1.0 + flight * 0.5 + highlight * (1.0 - accent) * 0.5 + uLevel * 0.2 * uAlive
                     + mouthLight * 0.35;
    vGlow = mix(cardGlow, figureGlow, sB);

    /* ---- Presence (stochastic) ---- */
    float glass = aKind < 0.5 ? 0.42 : 1.0;
    float departed = smoothstep(0.0, 0.05, sA);
    /* Parked in the core, only a sparse sparkle of particles stays drawn: the
       core billboard carries the light, and a hundred thousand opaque beads
       stacked in one place would read as a solid white ball. */
    vAlpha = mix(glass, 1.0, sB) * streamAlpha * departed * mix(1.0, 0.05, atCore);
    // Cards behind the user send particles straight past the camera; inside
    // two metres they would fill the frame as soft discs.
    vAlpha *= smoothstep(0.7, 1.9, depth);

    vec3 color = mix(aColor, fc, sB);
    vColor = mix(color, uColorGlow, atCore * 0.6);
    vSeed = aSeed;
  }
`;

const fragment = /* glsl */ `
  precision highp float;

  varying vec3  vColor;
  varying float vGlow;
  varying float vAlpha;
  varying float vSeed;
  varying float vDepthCenter;
  varying float vDepthFront;

  void main() {
    if (vAlpha < 0.004) discard;

    vec2 uv = gl_PointCoord - 0.5;
    float r2 = dot(uv, uv) * 4.0;
    if (r2 > 1.0) discard;

    // Stochastic transparency: the whole particle is either here or not.
    if (fract(vSeed * 91.37 + 0.27) > vAlpha) discard;

    // Height of the sphere at this pixel: 1 at the centre, 0 at the rim.
    float h = sqrt(1.0 - r2);
    gl_FragDepth = mix(vDepthCenter, vDepthFront, h) * 0.5 + 0.5;

    // Shaded by that height. Where two beads meet the visible seam sits
    // part-way down both spheres, so every dot keeps a soft darker outline;
    // a small highlight at each crown makes them read as round dots rather
    // than as cells.
    float bead = mix(0.45, 1.0, smoothstep(0.5, 1.0, h)) + pow(h, 10.0) * 0.18;

    gl_FragColor = vec4(vColor * vGlow * bead, 1.0);
    #include <colorspace_fragment>
  }
`;

export interface FormationUniforms extends PoseUniforms {
  uTime: { value: number };
  uJourney: { value: number };
  uPixelRatio: { value: number };
  uPointScale: { value: number };
  uDotWorld: { value: number };
  uLevel: { value: number };
  uCore: { value: THREE.Vector3 };
  uCardMatrix: { value: THREE.Matrix4[] };
  uColorShadow: { value: THREE.Color };
  uColorBase: { value: THREE.Color };
  uColorLit: { value: THREE.Color };
  uColorGlow: { value: THREE.Color };
  uColorHot: { value: THREE.Color };
  uColorAccent: { value: THREE.Color };
}

export const createFormationMaterial = (core: [number, number, number]) => {
  const uniforms: FormationUniforms = {
    ...createPoseUniforms(),
    uTime: { value: 0 },
    uJourney: { value: 0 },
    uPixelRatio: { value: 1 },
    uPointScale: { value: 1000 },
    uDotWorld: { value: 0.011 },
    uLevel: { value: 0 },
    uCore: { value: new THREE.Vector3(...core) },
    uCardMatrix: { value: Array.from({ length: MODULE_COUNT }, () => new THREE.Matrix4()) },
    /* Blue is the identity: a deep blue in shadow, the reference's saturated
       electric blue as the body, a lighter blue where the key lands and a
       pale glow only at the strongest highlights. Magenta stays a sprinkle
       and one shoulder. */
    uColorShadow: { value: new THREE.Color('#1a2fa8') },
    uColorBase: { value: new THREE.Color('#2f5cf2') },
    uColorLit: { value: new THREE.Color('#4f9dff') },
    uColorGlow: { value: new THREE.Color('#9fd6ff') },
    uColorHot: { value: new THREE.Color('#eef8ff') },
    uColorAccent: { value: new THREE.Color('#f0336f') },
  };

  const material = new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: uniforms as unknown as Record<string, THREE.IUniform>,
    transparent: false,
    depthWrite: true,
    depthTest: true,
    blending: THREE.NormalBlending,
    toneMapped: false,
  });

  return { material, uniforms };
};
