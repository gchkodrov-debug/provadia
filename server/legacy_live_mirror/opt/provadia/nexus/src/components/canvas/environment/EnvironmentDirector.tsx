'use client';

/**
 * NEXUS — Environment Director
 *
 * Owns the world morph. Runs once per frame, interpolates every environment
 * parameter from `from` toward `to`, and publishes the result into
 * `live.env` where every atmospheric system reads it.
 *
 * Three details make the transition read as choreography rather than a fade:
 *
 *  1. NON-UNIFORM EASING. Light and colour move on a different curve to
 *     density and geometry. Lighting leads slightly; fog and ground follow.
 *     A single shared `t` looks synthetic — real rooms do not change all their
 *     properties at the same rate.
 *
 *  2. A MIDPOINT EVENT. `transition` peaks at t=0.5, which the shockwave, the
 *     bloom kick and the audio sting all key off. The world is at its most
 *     unstable exactly halfway between two states, which is where the drama
 *     belongs.
 *
 *  3. COLOURS LERP IN LINEAR SPACE via THREE.Color, not as hex strings. Mixing
 *     sRGB hex directly muddies through grey; linear interpolation keeps the
 *     saturated midpoint that makes a blue→cyan morph feel electric.
 */

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';

import {
  ENVIRONMENTS,
  MODULE_GROUND,
  MORPH_DURATION,
  type EnvironmentPreset,
} from '@/config/environments';
import { getAudioEngine } from '@/core/audio/AudioEngine';
import { live, registerColorFactory } from '@/stores/liveState';
import { useEnvironmentStore } from '@/stores/useEnvironmentStore';
import { useInteractionStore } from '@/stores/useInteractionStore';
import { useSystemStore } from '@/stores/useSystemStore';

/** Ease used for atmosphere: slow in, fast middle, slow out. */
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** Light leads — reaches its target before the geometry does. */
const easeLead = (t: number) => 1 - Math.pow(1 - t, 2.2);
/** Density trails — hangs back, then catches up. */
const easeTrail = (t: number) => t * t * (3 - 2 * t) * (0.35 + 0.65 * t);

export function EnvironmentDirector() {
  const { scene } = useThree();
  const elapsed = useRef(0);
  const lastTo = useRef<string>('');
  const stungAt = useRef(-1);

  /* Scratch colours — one set, reused every frame. */
  const scratch = useMemo(
    () => ({
      a: new THREE.Color(),
      b: new THREE.Color(),
      fogExp: new THREE.Color(),
      background: new THREE.Color(),
    }),
    [],
  );

  /** Cache one THREE.Color per preset field so no allocation happens per frame. */
  const palette = useMemo(() => {
    const cache = new Map<string, THREE.Color>();
    const get = (hex: string) => {
      let c = cache.get(hex);
      if (!c) {
        c = new THREE.Color(hex);
        cache.set(hex, c);
      }
      return c;
    };
    // Warm the cache with every colour in every preset.
    for (const preset of Object.values(ENVIRONMENTS)) {
      [
        preset.background,
        preset.fog.colorA,
        preset.fog.colorB,
        preset.fog.expColor,
        preset.ground.color,
        preset.ground.glow,
        preset.dust.core,
        preset.dust.edge,
        preset.beams.color,
        preset.light.keyColor,
        preset.light.fillColor,
        preset.light.rimColor,
        preset.light.ambientColor,
        preset.cardTint,
      ].forEach(get);
    }
    return get;
  }, []);

  /* Give liveState a real THREE.Color factory now that we are on the client. */
  useEffect(() => {
    registerColorFactory((hex) => new THREE.Color(hex) as unknown as never);
  }, []);

  /* Scene fog + background are three objects, not uniforms — held here. */
  const sceneFog = useMemo(() => new THREE.FogExp2('#050a14', 0.026), []);
  useEffect(() => {
    scene.fog = sceneFog;
    scene.background = new THREE.Color('#04040c');
    return () => {
      scene.fog = null;
    };
  }, [scene, sceneFog]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const store = useEnvironmentStore.getState();
    const from = ENVIRONMENTS[store.from];
    const to = ENVIRONMENTS[store.to];

    /* ---- Advance the morph clock ---- */
    if (store.to !== lastTo.current) {
      lastTo.current = store.to;
      elapsed.current = 0;
      stungAt.current = -1;
    }

    if (store.morphing) {
      elapsed.current += dt;
      if (elapsed.current >= MORPH_DURATION) {
        store.finishMorph();
        elapsed.current = MORPH_DURATION;
      }
    }

    const raw = store.morphing ? Math.min(1, elapsed.current / MORPH_DURATION) : 1;
    const t = easeInOut(raw);
    const tLead = easeLead(raw);
    const tTrail = easeTrail(raw);

    live.env.morph = raw;

    /* ---- Midpoint event ----
       Peaks at the halfway point and decays to nothing at both ends. */
    const transition = store.morphing ? Math.sin(raw * Math.PI) : 0;
    live.env.transition = transition;

    // One sting per transition, fired as the world crosses over.
    if (store.morphing && raw > 0.42 && stungAt.current < 0) {
      stungAt.current = raw;
      getAudioEngine().play('expand');
      live.pulse.strength = 1;
    }

    /* ---- Interpolate ---- */
    const env = live.env;
    const mix = (a: number, b: number, k: number) => a + (b - a) * k;

    // Fog — trails, so the air is last to settle.
    env.fogDensity = mix(from.fog.density, to.fog.density, tTrail);
    env.fogExp = mix(from.fog.exp, to.fog.exp, tTrail);
    lerpInto(env.fogA, palette(from.fog.colorA), palette(to.fog.colorA), t, scratch);
    lerpInto(env.fogB, palette(from.fog.colorB), palette(to.fog.colorB), t, scratch);
    lerpInto(env.fogExpColor, palette(from.fog.expColor), palette(to.fog.expColor), t, scratch);

    // Ground — the two styles crossfade; blend is the raw morph so the
    // dissolve is symmetric.
    const moduleGround = MODULE_GROUND[useInteractionStore.getState().expandedId ?? ('' as never)];
    env.groundStyleA = from.ground.style;
    env.groundStyleB = moduleGround ?? to.ground.style;
    env.groundBlend = moduleGround && !store.morphing ? 1 : t;
    env.groundOpacity = mix(from.ground.opacity, to.ground.opacity, t);
    env.groundFade = mix(from.ground.fade, to.ground.fade, t);
    env.groundSpeed = mix(from.ground.speed, to.ground.speed, t);
    lerpInto(env.groundColor, palette(from.ground.color), palette(to.ground.color), t, scratch);
    lerpInto(env.groundGlow, palette(from.ground.glow), palette(to.ground.glow), t, scratch);

    // Dust — density trails, colour leads.
    env.dustDensity = mix(from.dust.density, to.dust.density, tTrail);
    env.dustSize = mix(from.dust.size, to.dust.size, t);
    env.dustOpacity = mix(from.dust.opacity, to.dust.opacity, tTrail);
    lerpInto(env.dustCore, palette(from.dust.core), palette(to.dust.core), tLead, scratch);
    lerpInto(env.dustEdge, palette(from.dust.edge), palette(to.dust.edge), tLead, scratch);

    // Beams
    env.beamDensity = mix(from.beams.density, to.beams.density, tTrail);
    env.beamIntensity = mix(from.beams.intensity, to.beams.intensity, t);
    env.beamSpread = mix(from.beams.spread, to.beams.spread, t);
    env.beamSpeed = mix(from.beams.speed, to.beams.speed, t);
    lerpInto(env.beamColor, palette(from.beams.color), palette(to.beams.color), tLead, scratch);

    // Light — leads everything. The room brightens into its new mood first.
    env.keyIntensity = mix(from.light.key, to.light.key, tLead);
    env.fillIntensity = mix(from.light.fill, to.light.fill, tLead);
    env.rimIntensity = mix(from.light.rim, to.light.rim, tLead);
    env.ambientIntensity = mix(from.light.ambient, to.light.ambient, tLead);
    env.keyElevation = mix(from.light.elevation, to.light.elevation, t);
    env.keyAzimuth = mix(from.light.azimuth, to.light.azimuth, t);
    lerpInto(env.keyColor, palette(from.light.keyColor), palette(to.light.keyColor), tLead, scratch);
    lerpInto(env.fillColor, palette(from.light.fillColor), palette(to.light.fillColor), tLead, scratch);
    lerpInto(env.rimColor, palette(from.light.rimColor), palette(to.light.rimColor), tLead, scratch);
    lerpInto(
      env.ambientColor,
      palette(from.light.ambientColor),
      palette(to.light.ambientColor),
      tLead,
      scratch,
    );

    // Post — bloom gets an extra kick at the midpoint so the crossover flares.
    env.bloom = mix(from.post.bloom, to.post.bloom, t) + transition * 0.55;
    env.bloomThreshold = mix(from.post.threshold, to.post.threshold, t) - transition * 0.12;
    env.vignette = mix(from.post.vignette, to.post.vignette, t);
    env.aberration = mix(from.post.aberration, to.post.aberration, t) + transition * 1.8;

    /* Grade. `split` and `halation` spike at the crossover so the room briefly
       over-separates and blooms — the optical equivalent of a cut, which is
       what makes a world change read as an event rather than a fade. */
    env.warmth = mix(from.post.warmth, to.post.warmth, t);
    env.split = mix(from.post.split, to.post.split, t) + transition * 0.22;
    env.halation = mix(from.post.halation, to.post.halation, t) + transition * 0.5;
    env.contrast = mix(from.post.contrast, to.post.contrast, t) + transition * 0.1;

    env.envIntensity = mix(from.envIntensity, to.envIntensity, t);
    lerpInto(env.cardTint, palette(from.cardTint), palette(to.cardTint), t, scratch);
    lerpInto(env.background, palette(from.background), palette(to.background), t, scratch);

    /* ---- Apply to scene-level objects ---- */
    // Weather still modulates fog on top of the world's own density.
    sceneFog.density = env.fogExp * live.weather.fog;
    sceneFog.color.setRGB(env.fogExpColor.r, env.fogExpColor.g, env.fogExpColor.b);

    if (scene.background instanceof THREE.Color) {
      scene.background.setRGB(env.background.r, env.background.g, env.background.b);
    }
  });

  /* ---- Mirror progress into React at a readable rate, for the HUD ---- */
  useEffect(() => {
    const id = window.setInterval(() => {
      const store = useEnvironmentStore.getState();
      if (store.morphing) store.setProgress(live.env.morph);
    }, 100);
    return () => window.clearInterval(id);
  }, []);

  /* ---- Log world changes ---- */
  useEffect(
    () =>
      useEnvironmentStore.subscribe(
        (s) => s.to,
        (to, prev) => {
          if (to === prev) return;
          useSystemStore
            .getState()
            .pushLog('WORLD', `${ENVIRONMENTS[to].label}`, 'ok');
        },
      ),
    [],
  );

  return null;
}

/**
 * Lerp two cached colours into a live target.
 *
 * `lerpColors` on the scratch avoids mutating the palette cache, which is
 * shared and must stay pristine.
 */
function lerpInto(
  target: { r: number; g: number; b: number },
  a: THREE.Color,
  b: THREE.Color,
  t: number,
  scratch: { a: THREE.Color },
) {
  scratch.a.copy(a).lerp(b, t);
  target.r = scratch.a.r;
  target.g = scratch.a.g;
  target.b = scratch.a.b;
}

export type { EnvironmentPreset };
