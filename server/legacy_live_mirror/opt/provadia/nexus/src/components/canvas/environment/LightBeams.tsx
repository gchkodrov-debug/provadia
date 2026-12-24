'use client';

/**
 * Moving light shafts.
 *
 * Tapered cones with an additive, view-dependent material, slowly sweeping and
 * pulsing. They give the room a ceiling it doesn't have and a sense of scale
 * nothing else provides.
 *
 * Each beam owns an independent, irrational-period orbit so the ensemble never
 * visibly repeats.
 */

import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

import { BeamMaterialImpl, type BeamMaterialType } from '@/core/rendering/materials/BeamMaterial';
import { live } from '@/stores/liveState';
import { driftNoise } from '@/core/animation/noise';

interface LightBeamsProps {
  count: number;
  intensity?: number;
}

interface BeamConfig {
  radius: number;
  phase: number;
  speed: number;
  height: number;
  topRadius: number;
  bottomRadius: number;
  tilt: number;
  seed: number;
  color: THREE.Color;
  intensity: number;
}

const COLORS = ['#9ec9ff', '#7fb4ff', '#bfe4ff', '#6aa8f5', '#a9d8ff'];

export function LightBeams({ count, intensity = 1 }: LightBeamsProps) {
  const groupRefs = useRef<(THREE.Group | null)[]>([]);
  const materialRefs = useRef<(BeamMaterialType | null)[]>([]);

  const beams = useMemo<BeamConfig[]>(() => {
    const out: BeamConfig[] = [];
    for (let i = 0; i < count; i++) {
      const t = i / count;
      out.push({
        radius: 7 + (i % 3) * 4.5,
        phase: t * Math.PI * 2 + i * 0.37,
        // Irrational-ish speed ratios prevent the pattern from ever looping.
        speed: 0.021 + (i % 4) * 0.0083,
        height: 17 + (i % 3) * 5,
        topRadius: 0.16 + (i % 2) * 0.14,
        bottomRadius: 1.9 + (i % 3) * 0.9,
        tilt: 0.1 + (i % 4) * 0.055,
        seed: i * 3.77,
        color: new THREE.Color(COLORS[i % COLORS.length]),
        intensity: 0.28 + ((i * 37) % 10) / 22,
      });
    }
    return out;
  }, [count]);

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;
    const freeze = live.freezeAmount;
    const slow = 1 - freeze * 0.92;

    /* Embodiment: the shafts converge on the centre and fade as the room
       compresses, then return partway to light the figure. */
    const emb = live.embodiment;
    const converge = emb.collapse * (1 - emb.presence);

    for (let i = 0; i < beams.length; i++) {
      const cfg = beams[i];
      const group = groupRefs.current[i];
      const mat = materialRefs.current[i];

      if (mat) {
        mat.uTime = time;
        mat.uFreeze = THREE.MathUtils.damp(mat.uFreeze, freeze, 4, delta);
        // Slow breathing of intensity — the room's light is never constant.
        const breathe = 0.72 + 0.28 * Math.sin(time * 0.19 + cfg.seed);
        const env = live.env;

        // Density fades surplus beams out rather than unmounting them, so a
        // world change never pops a shaft in or out of existence.
        const budget = env.beamDensity * beams.length;
        const presence = Math.max(0, Math.min(1, budget - i));

        mat.uIntensity =
          cfg.intensity *
          intensity *
          breathe *
          env.beamIntensity *
          presence *
          (1 - converge * 0.85) *
          // Around the standing figure a shaft cuts straight across the face.
          (1 - emb.presence * 0.7);
        const c = mat.uniforms.uColor.value as THREE.Color;
        c.setRGB(env.beamColor.r, env.beamColor.g, env.beamColor.b);
      }

      if (group) {
        const env = live.env;
        const angle = cfg.phase + time * cfg.speed * env.beamSpeed * slow * Math.PI * 2;
        const radius = cfg.radius * env.beamSpread * (1 - converge * 0.8);
        group.position.x = Math.cos(angle) * radius;
        group.position.z = Math.sin(angle) * radius;

        // Independent wobble so beams never move in lockstep.
        const wobble = driftNoise.noise2D(time * 0.05, cfg.seed);
        group.rotation.z = cfg.tilt * Math.cos(angle) + wobble * 0.07;
        group.rotation.x = cfg.tilt * Math.sin(angle) + wobble * 0.05;
      }
    }
  });

  return (
    <group renderOrder={3}>
      {beams.map((beam, i) => (
        <group
          key={i}
          ref={(el) => {
            groupRefs.current[i] = el;
          }}
          position={[Math.cos(beam.phase) * beam.radius, 0, Math.sin(beam.phase) * beam.radius]}
        >
          {/* Cone origin is its centre; lift so the apex sits near the ceiling. */}
          <mesh position={[0, beam.height * 0.5 - 3, 0]} frustumCulled={false}>
            <cylinderGeometry
              args={[beam.topRadius, beam.bottomRadius, beam.height, 22, 1, true]}
            />
            <beamMaterialImpl
              ref={(el: BeamMaterialType | null) => {
                materialRefs.current[i] = el;
              }}
              key={BeamMaterialImpl.key}
              uColor={beam.color}
              uSeed={beam.seed}
              uIntensity={beam.intensity * intensity}
              transparent
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
