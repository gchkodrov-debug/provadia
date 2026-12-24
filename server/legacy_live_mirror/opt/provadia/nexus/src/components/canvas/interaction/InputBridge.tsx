'use client';

/**
 * NEXUS — Input Bridge
 *
 * A single frame-synced pass that conditions raw input into the smoothed
 * signals the rest of the scene consumes.
 *
 * This exists so that every consumer of `live.cursor.sx` sees the *same* value
 * in the same frame. If each component smoothed independently, the reticle, the
 * hover raycast and the dragged card would each lag by a slightly different
 * amount — and that inconsistency is exactly what makes hand UIs feel unglued.
 */

import { useFrame } from '@react-three/fiber';

import { live } from '@/stores/liveState';
import { preferences } from '@/stores/preferences';
import { cinematicEnvelope, stepCinematic } from '@/core/scene/cinematic';
import { stepEmbodiment } from '@/core/embodiment/timeline';
import { damp } from '@/core/animation/Spring';

/** Higher = tighter tracking, lower = more float. Tuned by feel. */
const CURSOR_LAMBDA = 13;
const FREEZE_LAMBDA = 3.2;

export function InputBridge() {
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);

    live.elapsed = state.clock.elapsedTime;

    /* ---- Cursor smoothing ----
       Hand input is already One-Euro filtered upstream; this second, gentler
       stage adds the small amount of *intentional* lag that makes the reticle
       feel like it has mass rather than being nailed to your fingertip. */
    live.cursor.sx = damp(live.cursor.sx, live.cursor.x, CURSOR_LAMBDA, dt);
    live.cursor.sy = damp(live.cursor.sy, live.cursor.y, CURSOR_LAMBDA, dt);

    /* ---- Freeze easing ----
       Freeze is a hard boolean but must never look like one. */
    live.freezeAmount = damp(live.freezeAmount, live.frozen ? 1 : 0, FREEZE_LAMBDA, dt);

    /* ---- Pulse decay ----
       One-shot gesture confirmations ripple outward and die.  */
    if (live.pulse.strength > 0.001) {
      live.pulse.strength *= Math.exp(-dt * 3.4);
      if (live.pulse.strength < 0.01) live.pulse.strength = 0;
    }

    /* ---- Ambient motion authority ----
       Mirrored from preferences once per frame so the ~14 consumers read a
       plain number rather than each touching a Valtio proxy. Ramped rather
       than assigned: toggling ambient motion should settle the scene over
       about a second, not stop it dead mid-drift. */
    const motion = preferences.motion;
    live.motion.cardFloat = damp(live.motion.cardFloat, motion.cardFloat ? 1 : 0, 2.4, dt);
    live.motion.cameraDrift = damp(live.motion.cameraDrift, motion.cameraDrift ? 1 : 0, 2.4, dt);

    /* ---- Cinematic clock ----
       Advanced here, in the same pass as everything else it drives, so the
       camera and the cards can never read a `progress` from different frames. */
    stepCinematic(dt);
    live.cinematic.active = cinematicEnvelope();

    /* ---- Embodiment clock ----
       Same reasoning, larger stakes: a dozen systems participate in the
       transformation and every one of them must see the same envelope. */
    stepEmbodiment(dt);
  });

  return null;
}
