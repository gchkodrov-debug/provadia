'use client';

/**
 * Camera Rig — "the camera should feel like it is floating"
 *
 * Three superimposed motions, deliberately at different frequencies so the
 * result never reads as a loop:
 *
 *   1. BREATH   very slow vertical rise/fall — the operator is alive
 *   2. DRIFT    low-frequency noise on all axes — the operator is not on rails
 *   3. PARALLAX a gentle lean toward wherever the hand/pointer is
 *
 * Everything is smoothed with exponential damping rather than lerp so it is
 * frame-rate independent, and amplitudes are tiny — the moment camera motion
 * becomes *noticeable*, it becomes nauseating. This should be felt, not seen.
 */

import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';

import { driftNoise } from '@/core/animation/noise';
import { LOOK_TARGET } from '@/core/embodiment/humanoid';
import { live } from '@/stores/liveState';
import { spatial } from '@/config/design-tokens';
import { damp } from '@/core/animation/Spring';

const BASE = new THREE.Vector3(...spatial.camera.position);

/** Amplitudes in metres / radians. Small on purpose. */
const AMP = {
  breathY: 0.085,
  driftX: 0.34,
  driftY: 0.2,
  driftZ: 0.26,
  parallaxX: 0.42,
  parallaxY: 0.28,
  rollZ: 0.012,
  lookX: 0.055,
  lookY: 0.04,
};

interface CameraRigProps {
  enabled?: boolean;
  /** Scales all motion — dialled down for reduced-motion users. */
  intensity?: number;
}

export function CameraRig({ enabled = true, intensity = 1 }: CameraRigProps) {
  const { camera } = useThree();

  const target = useRef(new THREE.Vector3());
  const current = useRef(new THREE.Vector3().copy(BASE));
  const lookTarget = useRef(new THREE.Vector3(0, 0.2, -1));
  const lookCurrent = useRef(new THREE.Vector3(0, 0.2, -1));
  const roll = useRef(0);
  /** Eased two-hand zoom, in metres of dolly. */
  const zoom = useRef(0);

  useFrame((state, delta) => {
    if (!enabled) return;

    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.1);

    // Freeze does not stop the camera — it slows it. A dead-still camera feels
    // like a crash; a slowed one feels like held breath.
    const timeScale = 1 - live.freezeAmount * 0.86;
    const st = t * timeScale;

    /* ---- 1. Breath + 2. Drift ----
       Both gated on `live.motion.cameraDrift`, which is off by default.

       Handheld float is the right instinct for a flythrough and the wrong one
       for an instrument you are reading. Compounded with the per-card float it
       produced constant relative motion between the eye and the thing being
       read, which is precisely the condition that makes text tiring and makes
       a reach-and-grab feel unpredictable. What remains when this is off is
       entirely *caused* motion: cursor parallax, the two-hand zoom, world
       morphs, and the cinematic push below. */
    const amb = live.motion.cameraDrift;
    const breath = amb > 0.001 ? Math.sin(st * 0.28) * AMP.breathY * amb : 0;
    const dx = amb > 0.001 ? driftNoise.fbm2D(st * 0.045, 0, 2) * AMP.driftX * amb : 0;
    const dy = amb > 0.001 ? driftNoise.fbm2D(0, st * 0.038 + 11.3, 2) * AMP.driftY * amb : 0;
    const dz = amb > 0.001 ? driftNoise.fbm2D(st * 0.033 + 41.7, 7.1, 2) * AMP.driftZ * amb : 0;

    /* ---- Transition choreography (Phase 4) ----
       During a world morph the camera pulls back and arcs, then settles. This
       is the single strongest cue that the *room* changed rather than the
       lighting: parallax against the new geometry as it arrives.

       The curve is deliberately asymmetric — a fast retreat as the old world
       dissolves, a slow return as the new one resolves. */
    const morph = live.env.transition;
    const dolly = morph * 1.9;
    const arc = morph * 0.42;

    /* ---- Two-hand zoom ----
       Held between frames so releasing your hands leaves the camera where you
       put it rather than snapping home. */
    zoom.current = damp(zoom.current, live.gestures.zoom, 3.2, dt);

    /* ---- 3. Parallax ---- */
    // The camera leans *away* from the cursor slightly, which reveals more of
    // the card the user is reaching toward — subtle but genuinely helpful.
    const cursorX = live.cursor.active ? live.cursor.sx : 0;
    const cursorY = live.cursor.active ? live.cursor.sy : 0;

    const px = -cursorX * AMP.parallaxX;
    const py = cursorY * AMP.parallaxY;

    /* ---- Cinematic push ----
       The camera closes on the card the assistant is presenting.

       It moves *forward along the view axis* rather than translating toward the
       card's world position, because the ring is simultaneously rotating that
       card to the front. Chasing its live position would fight the carousel and
       produce a curved, seasick path; pushing down the axis the card is
       arriving on lets the two motions compose into a single clean approach.

       The push peaks during APPROACH and releases through SETTLE, which the
       envelope already encodes — so this is just `active` shaped by a curve
       that keeps the camera from lunging on the very first frame. */
    const cine = live.cinematic.active;
    const push = cine * cine * (3 - 2 * cine); // smoothstep — no hard start
    const cinePush = push * 1.15;
    const cineRise = push * 0.12;

    /* ---- Embodiment framing ----
       The figure is a bust at conversational distance: the camera eases a
       metre forward and the look target settles on the face. Driven by
       `dim`, which rises with the command and holds while human, so the
       reframe happens once, early, and never fights the transformation. The
       parallax lean is halved so the face stays where you left it. */
    const emb = live.embodiment;
    const frame = emb.dim;
    const embPush = frame * 1.0 + emb.core * 0.2;
    const lean = 1 - frame * 0.5;

    target.current.set(
      BASE.x + (dx + px * lean) * intensity + Math.sin(arc) * dolly,
      BASE.y + (breath + dy + py * lean) * intensity + morph * 0.55 + cineRise + frame * 0.02,
      BASE.z + dz * intensity + dolly + zoom.current - cinePush - embPush,
    );

    /* Damp toward the target — this is what converts jittery noise into float.
       A cinematic tightens the response: ambient motion wants a loose, floaty
       follow, but a directed move wants to look intentional, so the lambda
       rises with the envelope. */
    const lambda = 1.6 + cine * 2.6 + frame * 0.5;
    current.current.x = damp(current.current.x, target.current.x, lambda, dt);
    current.current.y = damp(current.current.y, target.current.y, lambda, dt);
    current.current.z = damp(current.current.z, target.current.z, lambda, dt);

    camera.position.copy(current.current);

    /* ---- Look target ---- */
    // Aim slightly past the front card so the orbit sits naturally in frame.
    const lookY =
      spatial.orbitHeight +
      cursorY * AMP.lookY * lean +
      (amb > 0.001 ? driftNoise.noise2D(st * 0.037, 8.8) * 0.05 * amb : 0);
    lookTarget.current.set(
      cursorX * AMP.lookX * lean + (amb > 0.001 ? driftNoise.noise2D(st * 0.04, 3.3) * 0.06 * amb : 0),
      lookY + (LOOK_TARGET[1] - spatial.orbitHeight) * frame,
      -spatial.orbitRadius + (LOOK_TARGET[2] + spatial.orbitRadius) * frame,
    );

    lookCurrent.current.x = damp(lookCurrent.current.x, lookTarget.current.x, 2.2, dt);
    lookCurrent.current.y = damp(lookCurrent.current.y, lookTarget.current.y, 2.2, dt);
    lookCurrent.current.z = damp(lookCurrent.current.z, lookTarget.current.z, 2.2, dt);

    camera.lookAt(lookCurrent.current);

    /* ---- Roll ---- */
    // A whisper of roll. This is the single detail that most sells "handheld".
    const targetRoll =
      (amb > 0.001 ? driftNoise.noise2D(st * 0.031 + 21.4, 0) * AMP.rollZ * amb : 0) * intensity -
      cursorX * 0.008 * lean +
      // A whisper of bank through the transition arc.
      arc * 0.09 +
      live.gestures.twist * 0.12;
    roll.current = damp(roll.current, targetRoll, 1.4, dt);
    camera.rotation.z += roll.current;
  });

  return null;
}
