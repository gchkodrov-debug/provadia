'use client';

/**
 * NEXUS — Post Processing
 *
 * Bloom is doing the heavy lifting: every additive holographic surface in the
 * scene is authored assuming it will bleed. Without bloom the frames look
 * scratchy; with it they look like light.
 *
 * Effects are ordered deliberately:
 *   Bloom → DOF → Chromatic Aberration → Vignette → Noise
 * i.e. emission first, then optics, then the lens, then the sensor. Reordering
 * these produces subtly wrong results (e.g. aberration on un-bloomed edges).
 *
 * The entire stack is skipped on low tiers rather than degraded — a bad bloom
 * looks worse than none.
 *
 * ---------------------------------------------------------------------------
 * WHY THE EFFECTS ARE CONSTRUCTED BY HAND
 *
 * The declarative wrappers (<Bloom/>, <Vignette/> …) memoise their constructor
 * args with `useMemo(..., [JSON.stringify(props)])`. Under React 19 `ref` is an
 * ordinary prop, so attaching a ref to one of those wrappers makes the library
 * stringify the live effect instance on every render — and effect instances
 * hold Three.js objects with parent/child cycles. That throws
 * "Converting circular structure to JSON" and kills the frame.
 *
 * Phase 2 needs a live handle on the bloom (the room brightens when the
 * assistant wakes, and pulses with its voice), so effects are instantiated
 * directly and mounted as primitives — EffectComposer collects them exactly the
 * same way. This also removes a JSON.stringify of every effect's props from
 * every render, which is a real saving on a 60fps budget.
 * ---------------------------------------------------------------------------
 */

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { EffectComposer } from '@react-three/postprocessing';
import {
  BlendFunction,
  BloomEffect,
  ChromaticAberrationEffect,
  DepthOfFieldEffect,
  KernelSize,
  NoiseEffect,
  VignetteEffect,
} from 'postprocessing';

import { CinematicGradeEffect } from '@/core/rendering/materials/CinematicGrade';
import type { QualityProfile } from '@/config/quality';
import { live } from '@/stores/liveState';
import { damp } from '@/core/animation/Spring';

/** Baseline look. Wake and speech modulate around these. */
const BASE_BLOOM_INTENSITY = 1.08;
const BASE_BLOOM_THRESHOLD = 0.68;
const BASE_ABERRATION = 0.00042;

interface PostFXProps {
  profile: QualityProfile;
}

export function PostFX({ profile }: PostFXProps) {
  const camera = useThree((s) => s.camera);
  const viewportHeight = useThree((s) => s.size.height);

  const aberrationOffset = useRef(new THREE.Vector2(BASE_ABERRATION, BASE_ABERRATION));

  /* ---- Effect instances ----
     Rebuilt only when the quality tier changes, never per render. */
  const { bloom, dof, aberration, vignette, grade, effects } = useMemo(() => {
    const bloomEffect = profile.bloom
      ? new BloomEffect({
          intensity: BASE_BLOOM_INTENSITY,
          // High threshold on purpose: the card faces carry real typography,
          // and a low threshold blooms text into illegible mush. Only genuine
          // emitters — frames, beams, the reticle — should bleed.
          luminanceThreshold: BASE_BLOOM_THRESHOLD,
          luminanceSmoothing: 0.2,
          mipmapBlur: true,
          levels: profile.bloomLevels,
          kernelSize: KernelSize.LARGE,
          radius: 0.72,
        })
      : null;

    const dofEffect = profile.depthOfField
      ? new DepthOfFieldEffect(camera, {
          focusDistance: 0.031,
          focalLength: 0.052,
          bokehScale: 2.6,
          height: Math.min(700, viewportHeight),
        })
      : null;

    const aberrationEffect = profile.chromaticAberration
      ? new ChromaticAberrationEffect({
          offset: new THREE.Vector2(BASE_ABERRATION, BASE_ABERRATION),
          radialModulation: true,
          modulationOffset: 0.42,
        })
      : null;

    const vignetteEffect = profile.vignette
      ? new VignetteEffect({ offset: 0.24, darkness: 0.82 })
      : null;

    const noiseEffect = profile.noise
      ? new NoiseEffect({ blendFunction: BlendFunction.SOFT_LIGHT, premultiply: true })
      : null;

    if (noiseEffect) noiseEffect.blendMode.opacity.value = 0.075;

    /* The grade is not gated on a quality flag. It is the cheapest pass in the
       chain — one texture read plus eight taps — and it carries more of the
       look than anything else here. Dropping bloom on a weak GPU and keeping
       the grade still looks like NEXUS; the reverse does not. */
    const gradeEffect = new CinematicGradeEffect();

    return {
      bloom: bloomEffect,
      dof: dofEffect,
      aberration: aberrationEffect,
      vignette: vignetteEffect,
      grade: gradeEffect,
      /* Order is the optical path: emission, then the lens, then the film.
         The grade sits after bloom (so it can tint what bloomed) but before
         vignette and grain (which belong to the print, not the exposure). */
      effects: [
        bloomEffect,
        dofEffect,
        gradeEffect,
        aberrationEffect,
        vignetteEffect,
        noiseEffect,
      ].filter((e): e is NonNullable<typeof e> => e !== null),
    };
    // viewportHeight is intentionally not a dependency: rebuilding the whole
    // chain on every resize frame is far worse than a slightly stale bokeh
    // buffer, which is imperceptible.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile, camera]);

  /* ---- Release GPU resources on tier change / unmount ---- */
  useEffect(
    () => () => {
      for (const effect of effects) effect.dispose();
    },
    [effects],
  );

  /* ---- Per-frame modulation ---- */
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const pulse = live.pulse.strength;
    const wake = live.assistant.wake;
    const level = live.assistant.level;
    const emb = live.embodiment;

    /* Chromatic aberration reacts to gesture pulses — a physical "kick" that
       makes confirmations feel like they have force behind them. */
    if (aberration) {
      // World aberration × gesture pulse. The director spikes `env.aberration`
      // at the midpoint of a morph, so the lens genuinely stresses as the room
      // changes underneath it.
      const target = BASE_ABERRATION * live.env.aberration + pulse * 0.0026 + emb.core * 0.0012;
      aberrationOffset.current.x = damp(aberrationOffset.current.x, target, 9, dt);
      aberrationOffset.current.y = damp(aberrationOffset.current.y, target * 0.72, 9, dt);
      aberration.offset.copy(aberrationOffset.current);
    }

    /* Wake glow.
       "The entire interface glows." Rather than brightening ten materials, we
       lift bloom intensity and lower its threshold: every emissive surface
       already in the scene starts blooming harder at once. Speech amplitude
       modulates it further, so the room pulses with the voice. */
    if (bloom) {
      // Base is now the active world's, not a constant — a studio blooms far
      // less than a fog chamber, and the director flares it at the crossover.
      bloom.intensity = damp(
        bloom.intensity,
        live.env.bloom + wake * 0.5 + level * wake * 0.42 + emb.core * 0.3,
        6,
        dt,
      );

      const lum = bloom.luminanceMaterial;
      if (lum) {
        lum.threshold = damp(
          lum.threshold,
          live.env.bloomThreshold - wake * 0.14 - emb.core * 0.08,
          6,
          dt,
        );
      }
    }

    if (vignette) {
      /* The vignette falls off along an ellipse in UV space. Around the ring
         that funnels the eye to the front card; around a bust that fills the
         frame it crops the head and shoulders into a black oval. It eases
         most of the way out while the interface is a figure. */
      vignette.darkness = damp(vignette.darkness, live.env.vignette * (1 - emb.dim * 0.45), 4, dt);
    }

    /* Grade follows the world, and reacts to the assistant.
       Waking warms the highlights and widens the split — the room does not just
       get brighter, it changes temperature, which is a far stronger signal that
       something has come alive. */
    grade.split = damp(grade.split, live.env.split + wake * 0.06, 5, dt);
    grade.halation = damp(grade.halation, live.env.halation + wake * 0.3 + level * 0.25, 6, dt);
    grade.contrast = damp(grade.contrast, live.env.contrast, 5, dt);
    grade.temperature = damp(grade.temperature, live.env.warmth + wake * 0.08, 5, dt);
    grade.saturation = damp(grade.saturation, 1.14 + pulse * 0.1, 7, dt);

    /* Cinematic lens response.
       A presentation stresses the optics: halation blooms as the camera closes
       and the frame darkens at the edges, funnelling attention to the centre
       where the card is arriving. Both release with the envelope, so the lens
       relaxes as the move settles. */
    /* Depth of field is focused for the ring, ~3.7 m out. The figure's face
       sits nearer than that and was rendering as soft, smeared dots. The
       bokeh is released while embodied so every dot stays crisp. */
    if (dof) dof.bokehScale = damp(dof.bokehScale, 2.6 * (1 - emb.dim), 4, dt);

    const cine = live.cinematic.active;
    if (cine > 0.001) {
      grade.halation += cine * 0.55;
      if (vignette) vignette.darkness += cine * 0.15;
    }

    /* Embodiment.
       The whole frame is pulled down while the interface transforms — the
       room dims so the light that remains is the light the transformation
       makes. The core halates hard; the standing figure, gently. */
    /* Exposure comes most of the way back once the figure stands: the room's
       lights stay down (RoomLighting), but the figure itself must not be
       graded darker than the reference blue it is authored at. Halation stays
       low while embodied — it is warm-biased, and a dense blue figure picks
       up an orange fringe from it. */
    grade.exposure = damp(
      grade.exposure,
      1 - emb.dim * 0.3 * (1 - emb.presence * 0.8) + emb.core * 0.08,
      4,
      dt,
    );
    if (emb.active) {
      grade.halation += emb.core * 0.45 + emb.presence * 0.04;
    }
  });

  if (!profile.postprocessing || !effects.length) return null;

  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      {/* Order here is render order. Primitives keep the instances under our
          control while EffectComposer still collects them normally. */}
      {effects.map((effect, i) => (
        <primitive key={i} object={effect} />
      ))}
    </EffectComposer>
  );
}
