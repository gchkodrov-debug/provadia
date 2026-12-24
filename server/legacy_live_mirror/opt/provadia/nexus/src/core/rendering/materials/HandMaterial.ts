/**
 * NEXUS — Hand Material
 *
 * The figure's beads, for the hand: the same opaque sphere impostors, the
 * same blue ramp under the same key, so the hand and the bust read as one
 * body. What differs is the pose — finger curl from `HAND_POSE_CHUNK` — and
 * a placement that comes from the object's matrix rather than uniforms, so
 * the rig on the CPU can move the whole hand as one rigid thing.
 *
 * While the hand is materialising (`uAlive` below 1) the beads are drawn
 * stochastically and a little hotter, so it sparkles into being rather than
 * fading in like a ghost.
 */

import * as THREE from 'three';

import { HAND_POSE_CHUNK } from '@/core/embodiment/hand';

const vertex = /* glsl */ `
  uniform float uPointScale;
  uniform float uDotWorld;
  uniform float uAlive;
  uniform vec3  uColorShadow;
  uniform vec3  uColorBase;
  uniform vec3  uColorLit;
  uniform vec3  uColorGlow;
  uniform vec3  uColorAccent;

  attribute vec3  aNormal;
  attribute float aSeed;

  varying vec3  vColor;
  varying float vGlow;
  varying float vAlpha;
  varying float vSeed;
  varying float vDepthCenter;
  varying float vDepthFront;

  ${HAND_POSE_CHUNK}

  void main() {
    vec3 p = handPose(position, uCurl);
    vec3 n = handPoseNormal(aNormal, position, uCurl);

    vec4 world = modelMatrix * vec4(p, 1.0);
    // Uniform scale only, so the model matrix rotates normals correctly.
    vec3 N = normalize(mat3(modelMatrix) * n);

    vec4 mv = viewMatrix * world;
    gl_Position = projectionMatrix * mv;
    float depth = max(-mv.z, 0.3);

    // The figure's lighting, verbatim: wrapped diffuse, a lighter blue where
    // the key lands, a glow only where the surface faces it squarely.
    vec3 L = normalize(vec3(-0.5, 0.45, 0.75));
    float nl = dot(N, L);
    float diff = max(nl, 0.0);
    float wrap = clamp((nl + 0.4) / 1.4, 0.0, 1.0);
    float highlight = pow(diff, 5.0);

    vec3 fc = mix(uColorShadow, uColorBase, wrap);
    fc = mix(fc, uColorLit, diff * diff * 0.8);
    float sprinkle = step(fract(aSeed * 7.31 + 0.13), 0.02);
    fc = mix(fc, uColorAccent, sprinkle);
    fc += uColorGlow * highlight * 0.35 * (1.0 - sprinkle);

    gl_PointSize = clamp(uDotWorld * uPointScale / depth, 1.0, 22.0);

    float radiusView = gl_PointSize * 0.5 * depth / uPointScale;
    vec4 front = projectionMatrix * vec4(mv.xy, mv.z + radiusView, 1.0);
    vDepthCenter = gl_Position.z / gl_Position.w;
    vDepthFront = front.z / front.w;

    vGlow = 1.0 + highlight * 0.5 + (1.0 - uAlive) * 0.8;
    vAlpha = uAlive * smoothstep(0.7, 1.9, depth);
    vColor = fc;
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
    if (fract(vSeed * 91.37 + 0.27) > vAlpha) discard;

    float h = sqrt(1.0 - r2);
    gl_FragDepth = mix(vDepthCenter, vDepthFront, h) * 0.5 + 0.5;
    float bead = mix(0.45, 1.0, smoothstep(0.5, 1.0, h)) + pow(h, 10.0) * 0.18;

    gl_FragColor = vec4(vColor * vGlow * bead, 1.0);
    #include <colorspace_fragment>
  }
`;

export interface HandUniforms {
  uPointScale: { value: number };
  uDotWorld: { value: number };
  uAlive: { value: number };
  uCurl: { value: number };
  uColorShadow: { value: THREE.Color };
  uColorBase: { value: THREE.Color };
  uColorLit: { value: THREE.Color };
  uColorGlow: { value: THREE.Color };
  uColorAccent: { value: THREE.Color };
}

export const createHandMaterial = () => {
  const uniforms: HandUniforms = {
    uPointScale: { value: 1000 },
    uDotWorld: { value: 0.011 },
    uAlive: { value: 0 },
    uCurl: { value: 0 },
    uColorShadow: { value: new THREE.Color('#1a2fa8') },
    uColorBase: { value: new THREE.Color('#2f5cf2') },
    uColorLit: { value: new THREE.Color('#4f9dff') },
    uColorGlow: { value: new THREE.Color('#9fd6ff') },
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
