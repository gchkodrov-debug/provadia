'use client';

/**
 * NEXUS — Room Lighting
 *
 * The room has no walls and no visible fixtures, so lighting has to do the work
 * of describing space entirely on its own.
 *
 * Rig:
 *   KEY      cool white from high front-left — models the glass edges
 *   FILL     deep blue from the opposite side — keeps shadows from going dead
 *   RIM      bright cyan from behind/below — separates cards from the fog
 *   ORBIT    two slow-moving point lights that sweep the ring, so cards
 *            brighten and dim as light passes over them
 *   AMBIENT  barely there; the environment map supplies most of the base
 *
 * Nothing casts shadows: with volumetric fog and additive holograms, shadow
 * maps cost a lot and contribute almost nothing.
 */

import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

import type { QualityProfile } from '@/config/quality';
import { hex } from '@/config/design-tokens';
import { live } from '@/stores/liveState';

interface RoomLightingProps {
  profile: QualityProfile;
}

export function RoomLighting({ profile }: RoomLightingProps) {
  const orbitA = useRef<THREE.PointLight>(null);
  const orbitB = useRef<THREE.PointLight>(null);
  const rim = useRef<THREE.SpotLight>(null);
  const key = useRef<THREE.DirectionalLight>(null);
  const fill = useRef<THREE.DirectionalLight>(null);
  const ambient = useRef<THREE.AmbientLight>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime * (1 - live.freezeAmount * 0.9);

    /* Embodiment: the room's own light steps back so the figure — which
       carries its own point light — is what illuminates the space. */
    const dim = live.embodiment.dim;
    const k = 1 - dim * 0.62;

    // Two counter-rotating sweeps at incommensurate rates: the ring is never
    // lit the same way twice.
    if (orbitA.current) {
      const a = t * 0.11;
      orbitA.current.position.set(Math.cos(a) * 8.5, 3.4 + Math.sin(t * 0.17) * 1.2, Math.sin(a) * 8.5);
      orbitA.current.intensity = (26 + Math.sin(t * 0.29) * 8) * k;
    }

    if (orbitB.current) {
      const b = -t * 0.083 + Math.PI;
      orbitB.current.position.set(Math.cos(b) * 10.5, -1.6 + Math.cos(t * 0.13) * 1.4, Math.sin(b) * 10.5);
      orbitB.current.intensity = (18 + Math.cos(t * 0.21) * 6) * k;
    }

    const env = live.env;

    if (rim.current) {
      rim.current.intensity = (env.rimIntensity + Math.sin(t * 0.19) * 10) * (1 - dim * 0.45);
      rim.current.color.setRGB(env.rimColor.r, env.rimColor.g, env.rimColor.b);
    }

    /* ---- World-driven three-point rig ----
       The key light physically swings to its new azimuth and elevation during
       a morph, so shadows and specular highlights sweep across the cards. That
       sweep is most of what sells the change of room. */
    if (key.current) {
      const r = 9;
      key.current.position.set(
        Math.cos(env.keyAzimuth) * Math.cos(env.keyElevation) * r,
        Math.sin(env.keyElevation) * r,
        Math.sin(env.keyAzimuth) * Math.cos(env.keyElevation) * r,
      );
      key.current.intensity = env.keyIntensity * k;
      key.current.color.setRGB(env.keyColor.r, env.keyColor.g, env.keyColor.b);
    }

    if (fill.current) {
      fill.current.intensity = env.fillIntensity * k;
      fill.current.color.setRGB(env.fillColor.r, env.fillColor.g, env.fillColor.b);
    }

    if (ambient.current) {
      ambient.current.intensity = env.ambientIntensity * k;
      ambient.current.color.setRGB(env.ambientColor.r, env.ambientColor.g, env.ambientColor.b);
    }
  });

  return (
    <>
      {/* Base — the environment map does most of the ambient work. */}
      <ambientLight ref={ambient} intensity={0.16} color="#3a6ea8" />
      <hemisphereLight args={['#4d8fd6', '#050a14', 0.42]} />

      {/* KEY — position, intensity and colour all driven by the active world */}
      <directionalLight ref={key} position={[-5.5, 7.5, 4.5]} intensity={1.35} />

      {/* FILL */}
      <directionalLight ref={fill} position={[6.5, -2.5, 3.5]} intensity={0.42} />

      {/* RIM — from behind the ring, pointing back at the user. This is what
          gives every card a bright leading edge against the fog. */}
      <spotLight
        ref={rim}
        position={[0, 4.2, -14]}
        angle={0.85}
        penumbra={1}
        distance={40}
        intensity={42}
        color={new THREE.Color(hex.fluxBright)}
        target-position={[0, 0, 0]}
      />

      {/* ORBIT sweeps */}
      <pointLight ref={orbitA} intensity={26} distance={26} decay={1.7} color={new THREE.Color(hex.holoBright)} />
      <pointLight ref={orbitB} intensity={18} distance={30} decay={1.7} color={new THREE.Color(hex.fluxPrimary)} />

      {/* Under-light — a faint upward wash that grounds the ring in the floor. */}
      {profile.tier !== 'efficient' && (
        <pointLight
          position={[0, -2.2, 0]}
          intensity={9}
          distance={18}
          decay={2}
          color={new THREE.Color(hex.holoMid)}
        />
      )}
    </>
  );
}
