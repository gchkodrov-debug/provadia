/**
 * Depth Recognizer — Push / Pull
 *
 * Emits `pull` (hand toward camera → expand card) and `push` (hand away →
 * collapse card).
 *
 * A single webcam has no true depth, so we use apparent hand size as the proxy:
 * the hand subtends a larger angle as it approaches. This is noisy, so:
 *  - `spread` is heavily smoothed upstream by the One Euro filter,
 *  - we require a sustained *relative* change (a ratio, not an absolute delta),
 *    which makes it independent of hand size and starting distance,
 *  - lateral motion vetoes the gesture, since sweeping across the frame also
 *    changes apparent size slightly.
 */

import { RingBuffer } from '../filters';
import type { Handedness, HandState, Recognizer, RecognizerContext } from '../types';

const WINDOW = 0.34;
const RATIO_THRESHOLD = 0.28; // 28% apparent size change — a whole-hand move
const MAX_LATERAL = 0.3; // normalised units/sec of sideways drift allowed
const COOLDOWN = 0.9;
const MIN_AGE = 0.9; // ignore the first moments after acquisition

interface Sample {
  s: number;
  t: number;
}

interface DepthTrack {
  history: RingBuffer<Sample>;
  cooldownUntil: number;
}

export class DepthRecognizer implements Recognizer {
  readonly id = 'depth';

  private tracks = new Map<Handedness, DepthTrack>();

  private track(hand: Handedness): DepthTrack {
    let t = this.tracks.get(hand);
    if (!t) {
      t = { history: new RingBuffer<Sample>(26), cooldownUntil: 0 };
      this.tracks.set(hand, t);
    }
    return t;
  }

  update(hand: HandState, ctx: RecognizerContext): void {
    const track = this.track(hand.handedness);
    track.history.push({ s: hand.spread, t: ctx.time });

    if (hand.age < MIN_AGE) return;

    const samples = track.history.toArray();
    if (samples.length < 6) return;

    const last = samples[samples.length - 1];

    let oldest = samples[0];
    for (let i = samples.length - 1; i >= 0; i--) {
      oldest = samples[i];
      if (last.t - samples[i].t >= WINDOW) break;
    }

    const dt = last.t - oldest.t;
    if (dt < WINDOW * 0.7) return;

    // Expose a continuous depth velocity for analogue effects (glow, parallax).
    hand.depthVelocity = oldest.s > 1e-5 ? (last.s - oldest.s) / oldest.s / dt : 0;

    if (ctx.time < track.cooldownUntil) return;

    // A pinching hand is deciding about a card, not reaching through it.
    if (hand.isPinching) return;

    const lateral = Math.hypot(hand.velocity.x, hand.velocity.y);
    if (lateral > MAX_LATERAL) return;

    if (oldest.s < 1e-5) return;
    const ratio = (last.s - oldest.s) / oldest.s;

    if (Math.abs(ratio) < RATIO_THRESHOLD) return;

    const confidence = Math.min(1, 0.58 + (Math.abs(ratio) - RATIO_THRESHOLD) * 2.1);

    ctx.emit({
      type: ratio > 0 ? 'pull' : 'push',
      hand: hand.handedness,
      confidence,
      magnitude: Math.abs(ratio),
    });

    track.cooldownUntil = ctx.time + COOLDOWN;
    track.history.clear();
  }

  reset(hand: Handedness): void {
    this.tracks.delete(hand);
  }
}
