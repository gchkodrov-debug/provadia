/**
 * NEXUS — Human Transformation Controller
 *
 * One clock, one direction flag, one set of envelopes. Every system that
 * participates in the transformation — the cards, the dust, the beams, the
 * floor, the camera, the post chain, the particles, the body — reads from
 * `live.embodiment` and derives its own behaviour from these numbers. No
 * subsystem owns a timer of its own, so nothing can drift out of sync.
 *
 * THE FORWARD TIMELINE (seconds)
 *
 *   0.0 → 1.0   COMMAND DETECTED    the room dims and holds; interactions lock
 *   1.0 → 3.6   COLLAPSING          cards disintegrate, pulled into the core
 *   3.6 → 4.6   PARTICLE CORE       everything is a single bright point
 *   4.6 → 6.4   SKELETON FORMING    the core releases the digital skeleton
 *   6.4 → 8.4   HUMANOID FORMING    the silhouette fills; the eyes ignite
 *   8.4 →       HUMANOID ACTIVE     the human is the interface
 *
 * THE REVERSE IS THE SAME CLOCK RUN BACKWARD
 *
 * "Return to spatial mode" does not play a second, hand-authored sequence.
 * It reverses the master clock at 1.7× speed, so the body breaks back into
 * particles, the particles return to the core, and the core scatters back
 * onto the cards — which re-form because their dissolve envelope is simply
 * running down. This is what guarantees the two transformations are exact
 * mirrors, and it means an interruption mid-way ("actually, come back") just
 * flips the direction from wherever the clock currently is.
 *
 * `journey` is the master continuous variable the particles read:
 *   0 = on the cards · 1 = in the core · 2 = on the skeleton · 3 = on the body
 * It is piecewise-linear in time with a hold at 1, and every per-particle
 * easing and stagger is applied in the shader from this one number.
 */

import { getAudioEngine } from '@/core/audio/AudioEngine';
import { cancelCinematic } from '@/core/scene/cinematic';
import { damp } from '@/core/animation/Spring';
import { live } from '@/stores/liveState';
import { useEmbodimentStore } from '@/stores/useEmbodimentStore';
import { useInteractionStore } from '@/stores/useInteractionStore';
import { useSystemStore } from '@/stores/useSystemStore';

import type { EmbodimentForm, EmbodimentPhase } from './types';

/** Phase boundaries on the forward clock, seconds. */
export const TIMELINE = {
  detectEnd: 1.3,
  dissolveEnd: 4.7,
  coreEnd: 6.0,
  skeletonEnd: 8.3,
  bodyEnd: 10.9,
} as const;

export const FORWARD_DURATION = TIMELINE.bodyEnd;
/** The return runs faster: the user asked for their interface back. */
export const REVERSE_SPEED = 1.7;

let elapsed = 0;
let direction: 1 | -1 = 1;
let running = false;
let phase: EmbodimentPhase = 'NEXUS_NORMAL';
let lastElapsed = 0;

/**
 * Registered by the particle system. Called at the instant a forward
 * transformation begins from the ring, so the particle buffers can be built
 * from the cards *as they are right now* — live data, current positions.
 */
let preparer: (() => void) | null = null;

export const registerEmbodimentPreparer = (fn: () => void): (() => void) => {
  preparer = fn;
  return () => {
    if (preparer === fn) preparer = null;
  };
};

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const setPhase = (next: EmbodimentPhase) => {
  if (next === phase) return;
  phase = next;
  live.embodiment.phase = next;
  useEmbodimentStore.getState().setPhase(next);
};

const phaseAt = (t: number): EmbodimentPhase => {
  if (t < TIMELINE.detectEnd) return 'NEXUS_COMMAND_DETECTED';
  if (t < TIMELINE.dissolveEnd) return 'NEXUS_COLLAPSING';
  if (t < TIMELINE.coreEnd) return 'NEXUS_PARTICLE_CORE';
  if (t < TIMELINE.skeletonEnd) return 'NEXUS_SKELETON_FORMING';
  if (t < TIMELINE.bodyEnd) return 'NEXUS_HUMANOID_FORMING';
  return 'NEXUS_HUMANOID_ACTIVE';
};

const journeyAt = (t: number): number => {
  const T = TIMELINE;
  if (t <= T.detectEnd) return 0;
  if (t <= T.dissolveEnd) return (t - T.detectEnd) / (T.dissolveEnd - T.detectEnd);
  if (t <= T.coreEnd) return 1;
  if (t <= T.skeletonEnd) return 1 + (t - T.coreEnd) / (T.skeletonEnd - T.coreEnd);
  if (t <= T.bodyEnd) return 2 + (t - T.skeletonEnd) / (T.bodyEnd - T.skeletonEnd);
  return 3;
};

export const embodimentPhase = () => phase;
export const isEmbodimentRunning = () => running;
export const embodimentForm = (): EmbodimentForm =>
  phase === 'NEXUS_NORMAL' || phase === 'NEXUS_RETURNING' ? 'spatial' : 'human';

export interface BeginResult {
  started: boolean;
  /** Why not, when it did not start. */
  reason?: 'already-human' | 'already-spatial';
}

/**
 * Ask for a form.
 *
 * Idempotent in the useful way: asking for the form you are already in, or
 * already heading toward, is a no-op that reports why. Asking for the other
 * form mid-transformation reverses from the current point rather than
 * snapping — the clock simply changes direction.
 */
export const beginEmbodiment = (form: EmbodimentForm): BeginResult => {
  const audio = getAudioEngine();
  const log = useSystemStore.getState().pushLog;

  if (form === 'human') {
    if (phase === 'NEXUS_HUMANOID_ACTIVE' || (running && direction === 1)) {
      return { started: false, reason: 'already-human' };
    }

    if (phase === 'NEXUS_NORMAL') {
      /* Leave the ring cleanly. A card that is open, held or being presented
         must not be stranded in that state for the next five seconds. */
      cancelCinematic();
      const interaction = useInteractionStore.getState();
      if (interaction.expandedId) interaction.collapse();
      if (interaction.draggingId) interaction.endDrag();
      interaction.select(null);
      interaction.setHovered(null);
      live.draggingIndex = null;

      preparer?.();
      elapsed = 0;
      lastElapsed = 0;
    }

    direction = 1;
    running = true;
    live.embodiment.active = true;
    live.embodiment.direction = 1;
    setPhase(phaseAt(elapsed));

    audio.play('transform');
    audio.duck(0.28, 5.5);
    live.pulse.strength = 1;
    log('FORM', 'TRANSFORMATION INITIATED', 'gesture');
    return { started: true };
  }

  /* ---- spatial ---- */
  if (phase === 'NEXUS_NORMAL' || (running && direction === -1)) {
    return { started: false, reason: 'already-spatial' };
  }

  direction = -1;
  running = true;
  live.embodiment.direction = -1;
  setPhase('NEXUS_RETURNING');

  audio.play('disperse');
  live.pulse.strength = 0.8;
  log('FORM', 'RETURNING TO SPATIAL MODE', 'gesture');
  return { started: true };
};

/** Advance the clock and publish every envelope. Once per frame, from InputBridge. */
export const stepEmbodiment = (dt: number) => {
  const e = live.embodiment;
  const audio = getAudioEngine();
  const log = useSystemStore.getState().pushLog;

  if (running) {
    elapsed += dt * direction * (direction === 1 ? 1 : REVERSE_SPEED);

    if (direction === 1) {
      if (elapsed >= FORWARD_DURATION) {
        elapsed = FORWARD_DURATION;
        running = false;
        setPhase('NEXUS_HUMANOID_ACTIVE');
        audio.play('embody');
        live.pulse.strength = 0.9;
        log('FORM', 'HUMAN FORM ACTIVE', 'ok');
      } else {
        setPhase(phaseAt(elapsed));

        /* Beat markers, forward only. */
        if (lastElapsed < TIMELINE.dissolveEnd && elapsed >= TIMELINE.dissolveEnd) {
          audio.play('coalesce');
          live.pulse.strength = 0.7;
          log('FORM', 'CORE STABLE', 'info');
        }
        if (lastElapsed < TIMELINE.coreEnd && elapsed >= TIMELINE.coreEnd) {
          audio.play('acquire');
          log('FORM', 'SKELETON · head → feet', 'info');
        }
        if (lastElapsed < TIMELINE.skeletonEnd && elapsed >= TIMELINE.skeletonEnd) {
          audio.play('hover');
          log('FORM', 'SILHOUETTE RESOLVING', 'info');
        }
      }
    } else if (elapsed <= 0) {
      elapsed = 0;
      running = false;
      e.active = false;
      setPhase('NEXUS_NORMAL');
      audio.play('resume');
      log('FORM', 'SPATIAL MODE RESTORED', 'ok');
    }
    lastElapsed = elapsed;
  }

  /* ---- Envelopes ----
     Derived from `elapsed` whether or not the clock is running, so a parked
     clock (fully human, or fully spatial) still publishes a coherent state. */
  const t = elapsed;
  const T = TIMELINE;

  e.dim = smoothstep(0, T.detectEnd, t);
  e.journey = journeyAt(t);
  e.dissolve = Math.min(1, Math.max(0, e.journey));
  e.collapse = smoothstep(2.2, 4.4, t);

  // The core ignites as the cards arrive, peaks while everything is compressed,
  // then settles to a heartbeat once the body has taken the energy.
  const coreUp = smoothstep(2.3, T.coreEnd - 0.4, t);
  const coreDown = 1 - smoothstep(T.coreEnd, T.skeletonEnd + 0.4, t) * 0.8;
  e.core = coreUp * coreDown;

  e.skeleton = Math.min(1, Math.max(0, (t - T.coreEnd) / (T.skeletonEnd - T.coreEnd)));
  e.body = Math.min(1, Math.max(0, (t - T.skeletonEnd) / (T.bodyEnd - T.skeletonEnd)));
  e.eyes = smoothstep(T.bodyEnd - 0.7, T.bodyEnd, t);

  // Presence — "alive" — eases in as the body completes and eases out the
  // moment the return begins, so idle motion never fights the reverse flight.
  const alive = t >= T.bodyEnd - 0.3 && direction === 1 ? 1 : 0;
  e.presence = damp(e.presence, alive, 2.4, dt);
};
