/**
 * Swipe Recognizer
 *
 * Emits `swipe:left` / `swipe:right` — rotates the carousel.
 *
 * Design notes:
 *  - Velocity is measured over a short window rather than frame-to-frame, so a
 *    single noisy sample cannot trigger a rotation.
 *  - A swipe requires *dominantly horizontal* motion; vertical drift is rejected
 *    so reaching for a card never rotates the carousel.
 *  - A pinching hand cannot swipe: dragging a card across the view is not a
 *    swipe. This one rule removes almost all false positives in practice.
 *  - After firing, the recognizer latches until the hand slows down, then waits
 *    out a cooldown. Prevents one physical wave firing three rotations.
 */

import { RingBuffer } from '../filters';
import type { Handedness, HandState, Recognizer, RecognizerContext } from '../types';

const WINDOW = 0.14; // seconds of history used for velocity
const TRIGGER_SPEED = 0.85; // normalised units/sec
const RELEASE_SPEED = 0.3;
const MIN_TRAVEL = 0.12; // normalised units covered within the window
/* Reaching for a card is a diagonal; a slide is flat. 2.4:1 rejects the
   reach, which was the commonest way the ring turned when nobody asked. */
const AXIS_RATIO = 2.4; // |dx| must exceed |dy| by this factor
const COOLDOWN = 0.5;

interface Sample {
  x: number;
  y: number;
  t: number;
}

interface SwipeTrack {
  history: RingBuffer<Sample>;
  latched: boolean;
  cooldownUntil: number;
}

export class SwipeRecognizer implements Recognizer {
  readonly id = 'swipe';

  private tracks = new Map<Handedness, SwipeTrack>();

  private track(hand: Handedness): SwipeTrack {
    let t = this.tracks.get(hand);
    if (!t) {
      t = { history: new RingBuffer<Sample>(14), latched: false, cooldownUntil: 0 };
      this.tracks.set(hand, t);
    }
    return t;
  }

  update(hand: HandState, ctx: RecognizerContext): void {
    const track = this.track(hand.handedness);

    // Use the palm rather than a fingertip: it is the most stable landmark.
    track.history.push({ x: hand.palm.x, y: hand.palm.y, t: ctx.time });

    // A grabbing hand is dragging, not swiping.
    if (hand.isPinching || hand.posture === 'fist') {
      track.latched = false;
      return;
    }

    const samples = track.history.toArray();
    if (samples.length < 4) return;

    const last = samples[samples.length - 1];

    // Find the oldest sample still inside the velocity window.
    let oldest = samples[0];
    for (let i = samples.length - 1; i >= 0; i--) {
      if (last.t - samples[i].t >= WINDOW) {
        oldest = samples[i];
        break;
      }
      oldest = samples[i];
    }

    const dt = last.t - oldest.t;
    if (dt < 1e-3) return;

    const dx = last.x - oldest.x;
    const dy = last.y - oldest.y;
    const vx = dx / dt;

    const speed = Math.abs(vx);

    // Un-latch once the hand has settled — this is the return stroke.
    if (track.latched) {
      if (speed < RELEASE_SPEED) track.latched = false;
      return;
    }

    if (ctx.time < track.cooldownUntil) return;
    if (speed < TRIGGER_SPEED) return;
    if (Math.abs(dx) < MIN_TRAVEL) return;
    if (Math.abs(dx) < Math.abs(dy) * AXIS_RATIO) return;

    // Landmarks are in image space; the preview is mirrored for a selfie view,
    // so moving your hand physically right decreases x. Flip to intent space.
    const direction: 'swipe:left' | 'swipe:right' = dx > 0 ? 'swipe:left' : 'swipe:right';

    const confidence = Math.min(1, 0.55 + (speed - TRIGGER_SPEED) / 1.8 + Math.abs(dx));

    ctx.emit({
      type: direction,
      hand: hand.handedness,
      confidence,
      magnitude: speed,
    });

    track.latched = true;
    track.cooldownUntil = ctx.time + COOLDOWN;
    track.history.clear();
  }

  reset(hand: Handedness): void {
    this.tracks.delete(hand);
  }
}
