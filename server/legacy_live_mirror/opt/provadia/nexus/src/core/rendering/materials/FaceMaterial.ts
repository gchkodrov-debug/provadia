/**
 * NEXUS — Card Face Material
 *
 * The card's content texture, with one addition over a plain unlit map: it can
 * disintegrate.
 *
 * `uDissolve` erodes the face through a noise field biased toward the edges,
 * so the corners go first and the title last, with a hot rim at the boundary
 * between what is still glass and what has already become light. The particle
 * system samples its sources from this same texture and departs on the same
 * curve, so where the face is eroding is where the particles are leaving.
 *
 * Everything else about it matches the MeshBasicMaterial it replaces:
 * unlit, not tone-mapped, normal blending, no depth write.
 */

import * as THREE from 'three';
import { shaderMaterial } from '@react-three/drei';
import { extend, type ThreeElement } from '@react-three/fiber';

import { NOISE_CHUNK } from '../shaders/common';

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragment = /* glsl */ `
  precision highp float;

  uniform sampler2D uMap;
  uniform float uDissolve;
  uniform float uOpacity;
  uniform float uSeed;
  uniform vec3  uHot;

  varying vec2 vUv;

  ${NOISE_CHUNK}

  void main() {
    vec4 tex = texture2D(uMap, vUv);

    if (uDissolve > 0.001) {
      vec2 c = vUv - 0.5;
      // 1 at the centre, 0 at the corners: the edges erode first.
      float centrality = 1.0 - clamp(length(c) * 1.55, 0.0, 1.0);
      float n = noise3(vec3(vUv * 6.0, uSeed)) * 0.55
              + noise3(vec3(vUv * 28.0, uSeed + 3.0)) * 0.2
              + centrality * 0.25;

      float edge = uDissolve * 1.12 - 0.06;
      if (n < edge) discard;

      // Hot rim just ahead of the erosion front.
      float rim = 1.0 - smoothstep(0.0, 0.035, n - edge);
      tex.rgb += uHot * rim * 0.7;
      tex.a = max(tex.a, rim * 0.5);
    }

    gl_FragColor = vec4(tex.rgb, tex.a * uOpacity);
    #include <colorspace_fragment>
  }
`;

export const FaceMaterialImpl = shaderMaterial(
  {
    uMap: null as THREE.Texture | null,
    uDissolve: 0,
    uOpacity: 1,
    uSeed: 0,
    // Cool, not warm: a warm-white erosion front blooms into something that
    // reads as molten, and the transformation is light, not heat.
    uHot: new THREE.Color('#9fd6ff'),
  },
  vertex,
  fragment,
  (material) => {
    if (!material) return;
    material.transparent = true;
    material.depthWrite = false;
    material.blending = THREE.NormalBlending;
    material.toneMapped = false;
  },
);

extend({ FaceMaterialImpl });

export type FaceMaterialType = THREE.ShaderMaterial & {
  uMap: THREE.Texture | null;
  uDissolve: number;
  uOpacity: number;
  uSeed: number;
};

declare module '@react-three/fiber' {
  interface ThreeElements {
    faceMaterialImpl: ThreeElement<typeof FaceMaterialImpl>;
  }
}
