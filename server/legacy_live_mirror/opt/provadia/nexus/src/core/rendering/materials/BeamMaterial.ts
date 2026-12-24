/**
 * NEXUS — Light Shaft Material
 *
 * Volumetric beams sweeping through the room. Rendered as tapered cones with an
 * inverted-normal, additive, depth-write-off material so they read as light in
 * air rather than solid geometry.
 *
 * The key detail is the view-angle falloff: a real shaft is brightest when you
 * look along it and nearly vanishes edge-on. Without that term, cones look like
 * plastic. With it, they look like light.
 */

import * as THREE from 'three';
import { shaderMaterial } from '@react-three/drei';
import { extend, type ThreeElement } from '@react-three/fiber';

import { NOISE_CHUNK, SHAPING_CHUNK } from '../shaders/common';

const vertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vViewDir;
  varying float vHeight;

  void main() {
    vUv = uv;
    // uv.y runs 0 at the apex to 1 at the base of the cone.
    vHeight = uv.y;

    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const fragment = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform vec3 uColor;
  uniform float uIntensity;
  uniform float uSeed;
  uniform float uFreeze;
  uniform float uOpacity;

  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vViewDir;
  varying float vHeight;

  ${NOISE_CHUNK}
  ${SHAPING_CHUNK}

  void main() {
    float t = uTime * mix(1.0, 0.1, uFreeze);

    // --- Longitudinal falloff ----------------------------------------
    // Bright at the emitter, dissolving into the fog further down.
    float along = 1.0 - vHeight;
    float falloff = pow(along, 2.2);

    // Soft the apex so the cone tip does not appear as a hot point.
    falloff *= smoothstep(0.0, 0.06, vHeight);

    // --- View-angle falloff -------------------------------------------
    // Grazing angles are dim; looking down the shaft is bright.
    float facing = abs(dot(normalize(vNormalW), normalize(vViewDir)));
    // max(): a base that rounds below zero makes pow NaN, and one NaN pixel
    // spreads through the bloom pyramid across the whole frame.
    float edge = pow(max(1.0 - facing, 0.0), 1.6);

    // --- Volumetric striation -----------------------------------------
    // Dust in the beam: slow-scrolling noise along the shaft axis.
    float striation = fbm(vec3(vUv * vec2(5.0, 2.2), uSeed + t * 0.09), 3);
    striation = 0.62 + 0.38 * striation;

    // A faint travelling pulse gives each beam a sense of energy flow.
    float pulse = 0.85 + 0.15 * sin(vHeight * 9.0 - t * 0.9 + uSeed * 6.28);

    float alpha = falloff * edge * striation * pulse * uIntensity;

    // Colour shifts cooler toward the far end — atmospheric scattering.
    vec3 color = mix(uColor, uColor * vec3(0.55, 0.78, 1.25), vHeight);

    float dither = (ign(gl_FragCoord.xy) - 0.5) * 0.012;

    gl_FragColor = vec4(color, saturate1(alpha * uOpacity + dither));

    #include <colorspace_fragment>
  }
`;

export const BeamMaterialImpl = shaderMaterial(
  {
    uTime: 0,
    uColor: new THREE.Color('#8fc4ff'),
    uIntensity: 0.5,
    uSeed: 0,
    uFreeze: 0,
    uOpacity: 1,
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

extend({ BeamMaterialImpl });

export type BeamMaterialType = THREE.ShaderMaterial & {
  uTime: number;
  uIntensity: number;
  uFreeze: number;
  uOpacity: number;
};

declare module '@react-three/fiber' {
  interface ThreeElements {
    beamMaterialImpl: ThreeElement<typeof BeamMaterialImpl>;
  }
}
