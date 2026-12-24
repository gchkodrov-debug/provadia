/**
 * Posture Recognizer
 *
 * Classifies the static shape of the hand (open / fist / point / pinch / palm)
 * and emits `palm:hold` / `palm:release` — the freeze gesture.
 *
 * "Palm held still" is deliberately demanding: the hand must be open, facing
 * the camera, and near-stationary for a sustained window. Freezing the world is
 * a heavy action and should never fire by accident.
 */

import { EMA } from '../filters';
import type {
  Handedness,
  HandPosture,
  HandState,
  Recognizer,
  RecognizerContext,
} from '../types';

const EXTENDED = 0.58;
const CURLED = 0.34;

const PALM_HOLD_TIME = 0.55; // seconds of stillness required
const PALM_MAX_SPEED = 0.14; // normalised units/sec
const PALM_MIN_FACING = 0.12;

interface PalmTrack {
  stillFor: number;
  holding: boolean;
}

export class PostureRecognizer implements Recognizer {
  readonly id = 'posture';

  private palm = new Map<Handedness, PalmTrack>();
  private confidence = new Map<Handedness, EMA>();

  private track(hand: Handedness): PalmTrack {
    let t = this.palm.get(hand);
    if (!t) {
      t = { stillFor: 0, holding: false };
      this.palm.set(hand, t);
    }
    return t;
  }

  private ema(hand: Handedness): EMA {
    let e = this.confidence.get(hand);
    if (!e) {
      e = new EMA(0.25);
      this.confidence.set(hand, e);
    }
    return e;
  }

  update(hand: HandState, ctx: RecognizerContext): void {
    const { index, middle, ring, pinky, thumb } = hand.fingers;
    const longFingers = [index, middle, ring, pinky];

    const extendedCount = longFingers.filter((f) => f > EXTENDED).length;
    const curledCount = longFingers.filter((f) => f < CURLED).length;

    const speed = Math.hypot(hand.velocity.x, hand.velocity.y);
    const track = this.track(hand.handedness);

    let posture: HandPosture = 'unknown';
    let raw = 0.4;

    if (hand.isPinching) {
      posture = 'pinch';
      raw = 0.92;
    } else if (extendedCount === 4 && thumb > 0.42) {
      posture = 'open';
      raw = 0.72 + 0.07 * extendedCount * 0.25;
    } else if (curledCount === 4 && thumb < 0.5) {
      posture = 'fist';
      raw = 0.9;
    } else if (index > EXTENDED && middle < CURLED && ring < CURLED && pinky < CURLED) {
      posture = 'point';
      raw = 0.88;
    } else if (extendedCount >= 3) {
      posture = 'open';
      raw = 0.6;
    }

    /* ---- Palm freeze state machine ---- */
    const palmCandidate =
      posture === 'open' && hand.facing > PALM_MIN_FACING && speed < PALM_MAX_SPEED;

    if (palmCandidate) {
      track.stillFor += ctx.dt;
      if (track.stillFor >= PALM_HOLD_TIME && !track.holding) {
        track.holding = true;
        ctx.emit({ type: 'palm:hold', hand: hand.handedness, confidence: 0.95 });
      }
    } else {
      // Small grace so a micro-tremor doesn't drop the freeze instantly.
      track.stillFor = Math.max(0, track.stillFor - ctx.dt * 2.4);
      if (track.holding && track.stillFor <= 0) {
        track.holding = false;
        ctx.emit({ type: 'palm:release', hand: hand.handedness, confidence: 0.9 });
      }
    }

    if (track.holding) {
      posture = 'palm';
      raw = 0.97;
    }

    hand.posture = posture;
    hand.postureConfidence = this.ema(hand.handedness).push(raw);
  }

  reset(hand: Handedness): void {
    const track = this.palm.get(hand);
    if (track?.holding) {
      // Losing tracking must not leave the world frozen forever.
      track.holding = false;
    }
    this.palm.delete(hand);
    this.confidence.get(hand)?.reset();
  }

  isHolding(hand: Handedness): boolean {
    return this.palm.get(hand)?.holding ?? false;
  }

  get anyHolding(): boolean {
    for (const t of this.palm.values()) if (t.holding) return true;
    return false;
  }
}
