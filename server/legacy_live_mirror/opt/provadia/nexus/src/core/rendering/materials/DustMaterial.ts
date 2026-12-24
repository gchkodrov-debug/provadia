/**
 * NEXUS — Volumetric Dust Material
 *
 * Thousands of suspended motes drifting through the room. All motion happens on
 * the GPU: the CPU uploads static attributes once and then only advances a
 * single `uTime` uniform per frame. Zero per-particle CPU cost.
 *
 * Particles are advected through a curl-like field, wrapped inside a bounded
 * volume so the field is effectively infinite, and lit by a fake "beam" term
 * that brightens motes near the moving light shafts.
 */

import * as THREE from 'three';
import { shaderMaterial } from '@react-three/drei';
import { extend, type ThreeElement } from '@react-three/fiber';

import { NOISE_CHUNK, SHAPING_CHUNK } from '../shaders/common';

const vertex = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform vec3 uBounds;
  uniform float uFreeze;
  uniform vec3 uFocus;
  uniform float uGather;      // embodiment: 0 free .. 1 drawn to the core
  uniform vec3  uGatherPos;
  uniform float uOrbit;       // embodiment: motes circle the figure

  attribute float aSeed;
  attribute float aScale;
  attribute float aSpeed;

  varying float vAlpha;
  varying float vSeed;
  varying float vGlow;

  ${NOISE_CHUNK}
  ${SHAPING_CHUNK}

  void main() {
    vec3 pos = position;

    // Freeze slows time rather than stopping it — the room still breathes.
    float t = uTime * mix(1.0, 0.06, uFreeze);

    // --- Advection ---------------------------------------------------
    // Two decorrelated noise samples approximate a divergence-free flow,
    // which reads as convection rather than uniform drift.
    float n1 = noise3(pos * 0.06 + vec3(0.0, t * 0.03 * aSpeed, aSeed * 3.1));
    float n2 = noise3(pos * 0.09 + vec3(aSeed * 7.7, t * 0.04 * aSpeed, 0.0));

    pos.x += (n1 - 0.5) * 5.5;
    pos.z += (n2 - 0.5) * 5.5;
    // Gentle, permanent updraft — the room has thermals.
    pos.y += mod(t * 0.055 * aSpeed + aSeed * 40.0, uBounds.y * 2.0);

    // --- Infinite volume ---------------------------------------------
    // Wrap into a torus of space so the field never runs out.
    pos = mod(pos + uBounds, uBounds * 2.0) - uBounds;

    // --- Embodiment: the room's air is drawn into the core -----------
    // Staggered per mote so the collapse reads as a tide, not a snap.
    float pull = 0.0;
    if (uGather > 0.001) {
      pull = clamp((uGather - aSeed * 0.45) / 0.55, 0.0, 1.0);
      pull = pull * pull * (3.0 - 2.0 * pull);
      pos += (uGatherPos - pos) * pull * 0.94;
    }
    if (uOrbit > 0.001) {
      vec3 off = pos - uGatherPos;
      float ang = t * 0.07 * uOrbit;
      float c = cos(ang), s = sin(ang);
      off = vec3(off.x * c + off.z * s, off.y, -off.x * s + off.z * c);
      pos = uGatherPos + off;
    }

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);

    // --- Size ---------------------------------------------------------
    float dist = -mvPosition.z;
    float size = uSize * aScale * uPixelRatio * (1.0 - pull * 0.5);
    gl_PointSize = size * (12.0 / max(dist, 0.6));
    gl_Position = projectionMatrix * mvPosition;

    // --- Shading ------------------------------------------------------
    // Fade motes that are very close (they'd smear across the lens) and very
    // far (they belong to the fog, not the foreground).
    float near = smoothstep(1.2, 4.0, dist);
    float far = 1.0 - smoothstep(uBounds.z * 0.75, uBounds.z * 1.9, dist);
    vAlpha = near * far;

    // Twinkle: each mote has its own slow, seeded flicker.
    float twinkle = 0.55 + 0.45 * sin(t * (0.7 + aSeed * 1.4) + aSeed * 62.8);
    vAlpha *= twinkle;

    // Gathered motes are many in a small volume; thin them so the core does
    // not white out under additive blending.
    vAlpha *= 1.0 - pull * 0.55;

    // Motes near the focal ring catch more light — implies volumetric shafts.
    float d = length(pos.xz - uFocus.xz);
    vGlow = smoothstep(9.0, 2.5, d) * 0.8 + 0.2 + pull * 0.8;

    vSeed = aSeed;
  }
`;

const fragment = /* glsl */ `
  precision highp float;

  uniform vec3 uColorCore;
  uniform vec3 uColorEdge;
  uniform float uOpacity;

  varying float vAlpha;
  varying float vSeed;
  varying float vGlow;

  void main() {
    // Soft round sprite generated procedurally — no texture fetch.
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    // Tight core + wide halo reads as an out-of-focus point light.
    float core = smoothstep(0.5, 0.0, d);
    float halo = smoothstep(0.5, 0.18, d);
    float alpha = core * 0.35 + pow(halo, 3.0) * 0.85;

    vec3 color = mix(uColorEdge, uColorCore, pow(halo, 2.0));
    color *= vGlow;

    // A small minority of motes are noticeably brighter — visual rhythm.
    float hot = step(0.93, fract(vSeed * 13.7));
    color += hot * uColorCore * 0.6;

    gl_FragColor = vec4(color, alpha * vAlpha * uOpacity);

    #include <colorspace_fragment>
  }
`;

export const DustMaterialImpl = shaderMaterial(
  {
    uTime: 0,
    uSize: 1.0,
    uPixelRatio: 1,
    uBounds: new THREE.Vector3(26, 14, 26),
    uColorCore: new THREE.Color('#dceeff'),
    uColorEdge: new THREE.Color('#3d7fd6'),
    uOpacity: 1,
    uFreeze: 0,
    uFocus: new THREE.Vector3(0, 0, 0),
    uGather: 0,
    uGatherPos: new THREE.Vector3(0, 0, 0),
    uOrbit: 0,
  },
  vertex,
  fragment,
  (material) => {
    if (!material) return;
    material.transparent = true;
    material.depthWrite = false;
    material.blending = THREE.AdditiveBlending;
  },
);

extend({ DustMaterialImpl });

export type DustMaterialType = THREE.ShaderMaterial & {
  uTime: number;
  uSize: number;
  uPixelRatio: number;
  uOpacity: number;
  uFreeze: number;
  uFocus: THREE.Vector3;
  uBounds: THREE.Vector3;
  uGather: number;
  uGatherPos: THREE.Vector3;
  uOrbit: number;
};

declare module '@react-three/fiber' {
  interface ThreeElements {
    dustMaterialImpl: ThreeElement<typeof DustMaterialImpl>;
  }
}
