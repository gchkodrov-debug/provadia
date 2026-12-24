'use client';

/**
 * Suspended particulate — the thing that makes the void read as *air* rather
 * than empty space. Without it the room has no scale and no life.
 *
 * One BufferGeometry, one draw call, all motion on the GPU.
 */

import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

import { DustMaterialImpl, type DustMaterialType } from '@/core/rendering/materials/DustMaterial';
import { CORE_POSITION } from '@/core/embodiment/humanoid';
import { live } from '@/stores/liveState';

interface DustFieldProps {
  count: number;
  bounds?: [number, number, number];
  size?: number;
  opacity?: number;
}

export function DustField({
  count,
  bounds = [26, 13, 26],
  size = 1,
  opacity = 1,
}: DustFieldProps) {
  const materialRef = useRef<DustMaterialType>(null);

  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const scales = new Float32Array(count);
    const speeds = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Distribute in a cylinder rather than a box: the room is round, and it
      // keeps density visually even as the camera turns.
      const r = Math.sqrt(Math.random()) * bounds[0];
      const theta = Math.random() * Math.PI * 2;

      positions[i * 3] = Math.cos(theta) * r;
      positions[i * 3 + 1] = (Math.random() * 2 - 1) * bounds[1];
      positions[i * 3 + 2] = Math.sin(theta) * r;

      seeds[i] = Math.random();
      // Heavy tail: most motes are tiny, a few catch the light.
      scales[i] = 0.35 + Math.pow(Math.random(), 3.2) * 2.2;
      speeds[i] = 0.45 + Math.random() * 1.3;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));

    // Frustum culling must be disabled: vertices move in the shader, so the
    // CPU-side bounding sphere is a lie.
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), bounds[0] * 2);

    return geo;
  }, [count, bounds]);

  useFrame((state, delta) => {
    const mat = materialRef.current;
    if (!mat) return;
    mat.uTime = state.clock.elapsedTime;
    mat.uPixelRatio = Math.min(state.viewport.dpr ?? 1, 2);
    mat.uFreeze = THREE.MathUtils.damp(mat.uFreeze, live.freezeAmount, 4, delta);
    // World × weather. Density is expressed as opacity + size rather than by
    // reallocating the buffer, so a world change never causes a hitch.
    const env = live.env;
    mat.uOpacity = THREE.MathUtils.damp(
      mat.uOpacity,
      opacity * env.dustOpacity * env.dustDensity * live.weather.haze,
      1.2,
      delta,
    );
    mat.uSize = THREE.MathUtils.damp(mat.uSize, size * env.dustSize, 1.2, delta);

    const core = mat.uniforms.uColorCore.value as THREE.Color;
    const edge = mat.uniforms.uColorEdge.value as THREE.Color;
    core.setRGB(env.dustCore.r, env.dustCore.g, env.dustCore.b);
    edge.setRGB(env.dustEdge.r, env.dustEdge.g, env.dustEdge.b);

    /* ---- Embodiment ----
       As the interface collapses the air goes with it, into the core. Once
       the figure stands, the motes are released most of the way back and
       circle it slowly instead — the room orbiting its new centre. */
    const emb = live.embodiment;
    const gather = emb.collapse * (1 - emb.presence * 0.72);
    mat.uGather = THREE.MathUtils.damp(mat.uGather, gather, 2.5, delta);
    mat.uOrbit = THREE.MathUtils.damp(mat.uOrbit, emb.presence, 2, delta);
  });

  return (
    <points geometry={geometry} frustumCulled={false} renderOrder={2}>
      <dustMaterialImpl
        ref={materialRef}
        key={DustMaterialImpl.key}
        uSize={size}
        uOpacity={opacity}
        uBounds={new THREE.Vector3(...bounds)}
        uGatherPos={new THREE.Vector3(...CORE_POSITION)}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
