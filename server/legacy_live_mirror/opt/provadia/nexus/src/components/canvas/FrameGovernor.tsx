'use client';

/**
 * NEXUS — Frame Governor
 *
 * Decides how often the scene is drawn.
 *
 * The renderer used to run flat out: sixty full frames a second, bloom, depth
 * of field and all, whether or not anything on screen was changing. Measured
 * idle on an M-series MacBook at Retina resolution, that was 141% of a CPU
 * core between the GPU process and the page — for a room in which nothing
 * moved. Since ambient drift is off by default, the commonest state of NEXUS
 * is precisely that: still.
 *
 * So the canvas runs with `frameloop="never"` and this component advances it
 * by hand, at a rate chosen every frame from what is actually happening:
 *
 *   ACTIVE    60 fps  — input in the last few seconds, the hand being tracked,
 *                       the ring turning, the assistant speaking, a
 *                       transformation or a presentation in flight
 *   SETTLED   30 fps  — nothing caused, only the room's own slow life (fog,
 *                       dust, the shimmer of the glass)
 *   IDLE      20 fps  — no input for a minute
 *
 * Any input snaps straight back to 60 on the very next frame, so the drop is
 * never felt — only measured. The "saver" power profile halves all three, and
 * "max" pins 60.
 *
 * While throttled, `live.render.throttled` is set so the adaptive-quality
 * monitor does not read a deliberate 30 fps as a struggling device.
 */

import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';

import { live } from '@/stores/liveState';
import { preferences } from '@/stores/preferences';

/** Seconds after the last input that still count as active. */
const ACTIVE_WINDOW = 4;
/** Seconds without input before settling becomes idle. */
const IDLE_AFTER = 60;

const RATES = {
  max: { active: 60, settled: 60, idle: 60 },
  balanced: { active: 60, settled: 30, idle: 20 },
  saver: { active: 30, settled: 15, idle: 12 },
} as const;

/** Is anything happening that needs full motion? */
const busy = (): boolean => {
  const status = live.assistant.status;
  return (
    live.cursor.source === 'hand' ||
    live.draggingIndex !== null ||
    Math.abs(live.carouselVelocity) > 0.002 ||
    live.pulse.strength > 0.01 ||
    live.cinematic.active > 0.001 ||
    live.env.transition > 0.001 ||
    live.gestures.bimanual ||
    status === 'thinking' ||
    status === 'streaming' ||
    status === 'speaking' ||
    live.assistant.level > 0.01 ||
    (live.embodiment.active && live.embodiment.phase !== 'NEXUS_HUMANOID_ACTIVE') ||
    live.embodiment.hand.reveal > 0.001 ||
    live.motion.cardFloat > 0.01 ||
    live.motion.cameraDrift > 0.01
  );
};

export function FrameGovernor() {
  const advance = useThree((s) => s.advance);
  const clock = useThree((s) => s.clock);

  useEffect(() => {
    /* With frameloop "never", R3F takes the timestamp handed to advance() as
       its clock — in the clock's units, seconds — and derives every useFrame
       delta from it. Passing rAF milliseconds made each delta a thousand
       times too large. The clock carries on from where it stands. */
    const base = performance.now() / 1000 - clock.elapsedTime;
    const seconds = (ms: number) => ms / 1000 - base;

    let lastInput = performance.now();
    let raf = 0;
    let timer = 0;
    let lastFrame = 0;

    /* Below 60 fps the loop doesn't wake every vsync just to skip it: it
       sleeps until the next frame is due. Input wakes it at once. */
    const kick = () => {
      if (timer) {
        window.clearTimeout(timer);
        timer = 0;
      }
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const touch = () => {
      lastInput = performance.now();
      kick();
    };
    const events = ['pointermove', 'pointerdown', 'wheel', 'keydown', 'touchstart'] as const;
    for (const e of events) window.addEventListener(e, touch, { passive: true });

    function loop(now: number) {
      raf = 0;
      const rates = RATES[preferences.app.power] ?? RATES.balanced;
      const sinceInput = (now - lastInput) / 1000;
      const fps =
        sinceInput < ACTIVE_WINDOW || busy() ? rates.active : sinceInput < IDLE_AFTER ? rates.settled : rates.idle;

      live.render.targetFps = fps;
      live.render.throttled = fps < 60;

      const interval = 1000 / fps;
      // A small tolerance so a 60 Hz display does not skip frames at "60".
      if (now - lastFrame >= interval - 2) {
        lastFrame = now;
        advance(seconds(now));
      }

      if (fps >= 60) {
        raf = requestAnimationFrame(loop);
        return;
      }
      // Wake a little early and let the frame callback land on the vsync.
      const wait = lastFrame + interval - performance.now() - 8;
      if (wait <= 4) raf = requestAnimationFrame(loop);
      else
        timer = window.setTimeout(() => {
          timer = 0;
          raf = requestAnimationFrame(loop);
        }, wait);
    }
    raf = requestAnimationFrame(loop);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      if (timer) window.clearTimeout(timer);
      for (const e of events) window.removeEventListener(e, touch);
    };
  }, [advance, clock]);

  return null;
}
