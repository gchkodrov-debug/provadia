'use client';

/**
 * Layered volumetric fog.
 *
 * Camera-facing billboards at staggered depths, each carrying animated fbm
 * density. The parallax between layers as the camera drifts is what produces
 * the sensation of volume — a single plane would read as a flat texture.
 *
 * Layers are sorted back-to-front and never write depth, so they composite
 * additively without sorting artefacts.
 */

import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

import { FogMaterialImpl, type FogMaterialType } from '@/core/rendering/materials/FogMaterial';
import { live } from '@/stores/liveState';
import { fogNoise } from '@/core/animation/noise';

interface VolumetricFogProps {
  layers: number;
  opacity?: number;
}

interface Layer {
  z: number;
  y: number;
  x: number;
  scale: number;
  seed: number;
  density: number;
  rotation: number;
  driftSpeed: number;
}

export function VolumetricFog({ layers, opacity = 1 }: VolumetricFogProps) {
  const groupRef = useRef<THREE.Group>(null);
  const materialRefs = useRef<(FogMaterialType | null)[]>([]);
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);

  const config = useMemo<Layer[]>(() => {
    const out: Layer[] = [];
    for (let i = 0; i < layers; i++) {
      const t = i / Math.max(1, layers - 1);
      // Distribute non-linearly: more layers near the camera where parallax reads.
      const depth = 6 + Math.pow(t, 1.35) * 46;
      out.push({
        z: -depth,
        y: -3.5 + Math.sin(i * 2.4) * 5.5,
        x: Math.cos(i * 1.7) * 9,
        scale: 26 + depth * 1.5,
        seed: i * 13.7,
        // Distant layers are denser — that's what closes off the horizon.
        density: 0.16 + t * 0.42,
        rotation: (i * 0.7) % (Math.PI * 2),
        driftSpeed: 0.02 + (i % 3) * 0.012,
      });
    }
    return out;
  }, [layers]);

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;

    // Embodiment: the air thins as the room is compressed into the core.
    const thin = 1 - live.embodiment.collapse * 0.5;

    for (let i = 0; i < materialRefs.current.length; i++) {
      const mat = materialRefs.current[i];
      if (mat) {
        mat.uTime = time;
        mat.uFreeze = THREE.MathUtils.damp(mat.uFreeze, live.freezeAmount, 4, delta);
        // Real conditions thicken or thin the room's air.
        // World density × weather. Both are multipliers on the layer's own
        // authored value, so a foggy day in the Fog Chamber compounds.
        mat.uDensity = THREE.MathUtils.damp(
          mat.uDensity,
          config[i].density * live.env.fogDensity * live.weather.fog * thin,
          1.2,
          delta,
        );

        const cA = mat.uniforms.uColorA.value as THREE.Color;
        const cB = mat.uniforms.uColorB.value as THREE.Color;
        cA.setRGB(live.env.fogA.r, live.env.fogA.g, live.env.fogA.b);
        cB.setRGB(live.env.fogB.r, live.env.fogB.g, live.env.fogB.b);
      }

      // Slow lateral drift per layer so the fog never sits still.
      const mesh = meshRefs.current[i];
      const cfg = config[i];
      if (mesh && cfg) {
        const n = fogNoise.noise2D(time * cfg.driftSpeed, i * 4.1);
        mesh.position.x = cfg.x + n * 7;
        mesh.position.y = cfg.y + fogNoise.noise2D(i * 2.3, time * cfg.driftSpeed * 0.7) * 2.4;
        mesh.rotation.z = cfg.rotation + n * 0.16;
      }
    }
  });

  return (
    <group ref={groupRef} renderOrder={1}>
      {config.map((layer, i) => (
        <mesh
          key={i}
          ref={(el) => {
            meshRefs.current[i] = el;
          }}
          position={[layer.x, layer.y, layer.z]}
          rotation={[0, 0, layer.rotation]}
          frustumCulled={false}
        >
          <planeGeometry args={[layer.scale, layer.scale * 0.72, 1, 1]} />
          <fogMaterialImpl
            ref={(el: FogMaterialType | null) => {
              materialRefs.current[i] = el;
            }}
            key={FogMaterialImpl.key}
            uDensity={layer.density}
            uSeed={layer.seed}
            uOpacity={opacity}
            uScale={0.035 + (i % 4) * 0.012}
            uColorA={new THREE.Color('#0a1730')}
            uColorB={new THREE.Color('#2a6ab5')}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}
