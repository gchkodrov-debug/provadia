'use client';

/**
 * NEXUS — Scene Graph Root
 *
 * Assembles the room. Read top to bottom this is the whole world:
 *
 *   lighting  →  atmosphere  →  floor  →  the ring (cards)  →  the human  →  reticle
 *
 * Everything is budgeted from the active QualityProfile. Nothing here queries
 * device capability directly — the profile is the only dial.
 */

import { Suspense, useRef } from 'react';
import { Environment, Preload } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';

import type { QualityProfile } from '@/config/quality';
import { damp } from '@/core/animation/Spring';
import { live } from '@/stores/liveState';

import { CameraRig } from './CameraRig';
import { Carousel } from './cards/Carousel';
import { DustField } from './environment/DustField';
import { GroundPlane } from './environment/GroundPlane';
import { LightBeams } from './environment/LightBeams';
import { VolumetricFog } from './environment/VolumetricFog';
import { WeatherEffects } from './environment/WeatherEffects';
import { EnvironmentDirector } from './environment/EnvironmentDirector';
import { EmbodimentSystem } from './embodiment/EmbodimentSystem';
import { HandSystem } from './embodiment/HandSystem';
import { FocusReticle } from './interaction/FocusReticle';
import { HandReticle } from './interaction/HandReticle';
import { InputBridge } from './interaction/InputBridge';
import { AssistantBridge } from './ai/AssistantBridge';
import { AssistantPresence } from './ai/AssistantPresence';
import { HolographicText } from './ai/HolographicText';
import { WakeWave } from './ai/WakeWave';
import { RoomLighting } from './environment/RoomLighting';

interface SceneRootProps {
  profile: QualityProfile;
  reducedMotion: boolean;
}

/**
 * Image-based lighting whose contribution tracks the active world.
 *
 * Glossy rooms (observatory, ocean) reflect hard; heavy ones (command, fog)
 * barely at all. Driving `environmentIntensity` on the scene rather than
 * swapping HDRIs keeps a single texture in memory and lets the change ease.
 */
function EnvironmentMap() {
  const scene = useThree((s) => s.scene);
  const current = useRef(1);

  useFrame((_, delta) => {
    current.current = damp(current.current, live.env.envIntensity, 2, Math.min(delta, 0.05));
    // The reflections dim with the room while the interface is a body.
    scene.environmentIntensity = current.current * (1 - live.embodiment.dim * 0.5);
  });

  return <Environment files="/textures/env-void.jpg" environmentIntensity={1} />;
}

export function SceneRoot({ profile, reducedMotion }: SceneRootProps) {
  return (
    <>
      {/* Phase 4: the director owns scene fog and background so both can morph
          continuously between worlds. Declaring them here would fight it. */}
      <EnvironmentDirector />

      <InputBridge />
      <AssistantBridge />
      <CameraRig enabled={!reducedMotion} intensity={reducedMotion ? 0 : 1} />

      <RoomLighting profile={profile} />

      {/* Image-based lighting drives every reflection on the glass. Without an
          environment map the cards read as flat plastic no matter the shader. */}
      <Suspense fallback={null}>
        <EnvironmentMap />
      </Suspense>

      {/* ---- Atmosphere ---- */}
      <VolumetricFog layers={profile.fogLayers} />
      <LightBeams count={profile.beamCount} />
      <DustField count={profile.dustCount} size={1.05} />

      {/* Real conditions at the user's coordinates drive the room: rain and
          snow fall, fog thickens, the sun tracks the actual time of day, and
          storms produce lightning. */}
      <WeatherEffects profile={profile} />

      {/* ---- Ground ---- */}
      <GroundPlane />

      {/* ---- The ring ----
          No physics simulation. Cards are spring-driven and always belong to a
          slot: they slide when you swipe, follow your hand when held, and glide
          back when released. Rapier used to run here purely so a released card
          could tumble to the floor — an effect that cost a WASM download, a
          solver step per frame, and the card you were reading. */}
      <Carousel profile={profile} />

      {/* ---- The human (Phase 7) ----
          Mounted always, visible only while the interface is transforming or
          embodied. Owns no clock: it reads `live.embodiment`. */}
      <EmbodimentSystem profile={profile} />
      {/* The figure's hand: rises to present a panel, lets it go, lowers away. */}
      <HandSystem />

      {/* ---- Assistant (Phase 2) ----
          The wave sweeps through the room with depth testing on, so the cards
          occlude it as it passes. Presence and text render on top of
          everything — they represent the conversation, not the environment. */}
      <WakeWave />
      <AssistantPresence />
      <HolographicText profile={profile} />

      {/* ---- The user ---- */}
      <FocusReticle />
      <HandReticle profile={profile} />

      <Preload all />
    </>
  );
}
