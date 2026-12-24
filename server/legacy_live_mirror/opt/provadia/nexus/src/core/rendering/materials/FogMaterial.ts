/**
 * NEXUS — Volumetric Fog Material
 *
 * Real volumetric raymarching is far too expensive for a 60fps budget on
 * integrated GPUs. This fakes it convincingly with camera-facing billboards
 * carrying animated fbm density, stacked in depth. Because each layer is
 * additive and soft-edged, the parallax between layers reads as genuine volume.
 *
 * A depth-fade against the scene depth buffer prevents the hard intersection
 * lines that give billboard fog away.
 */

import * as THREE from 'three';
import { shaderMaterial } from '@react-three/drei';
import { extend, type ThreeElement } from '@react-three/fiber';

import { NOISE_CHUNK, SHAPING_CHUNK } from '../shaders/common';

const vertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying float vViewDepth;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;

    vec4 mvPosition = viewMatrix * worldPos;
    vViewDepth = -mvPosition.z;

    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragment = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uDensity;
  uniform float uScale;
  uniform float uSeed;
  uniform float uOpacity;
  uniform float uFreeze;
  uniform vec2 uResolution;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying float vViewDepth;

  ${NOISE_CHUNK}
  ${SHAPING_CHUNK}

  void main() {
    float t = uTime * mix(1.0, 0.08, uFreeze);

    // Radial falloff so each billboard has no visible border.
    vec2 centered = vUv - 0.5;
    float radial = 1.0 - smoothstep(0.12, 0.5, length(centered));
    if (radial <= 0.001) discard;

    // Two fbm layers scrolling at different rates and directions: the
    // interference between them is what stops the fog reading as a texture.
    vec3 p = vec3(vWorldPos.xy * uScale, uSeed);
    float d1 = fbm(p + vec3(t * 0.014, t * 0.008, t * 0.02), 4);
    float d2 = fbm(p * 1.9 + vec3(-t * 0.021, t * 0.012, uSeed * 2.0), 3);

    float density = d1 * 0.65 + d2 * 0.35;
    // Push toward the mid-tones: fog with blown-out highlights looks like smoke.
    density = smoothstep(0.32, 0.86, density);

    // Vertical gradient — heavier low in the room, thinning toward the ceiling.
    float height = smoothstep(-9.0, 7.0, vWorldPos.y);
    density *= mix(1.15, 0.42, height);

    float alpha = density * radial * uDensity;

    // Distance fade — near planes must not wash out the camera.
    alpha *= smoothstep(1.5, 7.0, vViewDepth);
    alpha *= 1.0 - smoothstep(38.0, 72.0, vViewDepth);

    vec3 color = mix(uColorA, uColorB, saturate1(density * 1.3 + height * 0.25));

    // Dither: 8-bit additive gradients band badly against near-black.
    float dither = (ign(gl_FragCoord.xy) - 0.5) * 0.014;

    gl_FragColor = vec4(color, saturate1(alpha * uOpacity + dither));

    #include <colorspace_fragment>
  }
`;

export const FogMaterialImpl = shaderMaterial(
  {
    uTime: 0,
    uColorA: new THREE.Color('#0a1a38'),
    uColorB: new THREE.Color('#2c6dbb'),
    uDensity: 0.5,
    uScale: 0.055,
    uSeed: 0,
    uOpacity: 1,
    uFreeze: 0,
    uResolution: new THREE.Vector2(1, 1),
  },
  vertex,
  fragment,
  (material) => {
    if (!material) return;
    material.transparent = true;
    material.depthWrite = false;
    material.blending = THREE.AdditiveBlending;
    material.side = THREE.DoubleSide;
  },
);

extend({ FogMaterialImpl });

export type FogMaterialType = THREE.ShaderMaterial & {
  uTime: number;
  uDensity: number;
  uOpacity: number;
  uFreeze: number;
  uSeed: number;
};

declare module '@react-three/fiber' {
  interface ThreeElements {
    fogMaterialImpl: ThreeElement<typeof FogMaterialImpl>;
  }
}
