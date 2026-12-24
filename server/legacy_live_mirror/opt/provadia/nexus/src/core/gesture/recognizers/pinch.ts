/**
 * Pinch Recognizer
 *
 * Emits `pinch:start` / `pinch:end`. A tap selects a card; a held pinch opens
 * it. A pinch never moves a card.
 *
 * The aperture signal is already normalised by hand scale upstream, so these
 * thresholds hold at any distance from the camera. Hysteresis + dwell prevent
 * the "flickering grab" that ruins most webcam hand UIs.
 */

import { HysteresisGate } from '../filters';
import type { Handedness, HandState, Recognizer, RecognizerContext } from '../types';

const ENTER_BELOW = 0.42; // aperture must drop under this to engage
const EXIT_ABOVE = 0.62; // ...and rise above this to release
/* A relaxed hand brings thumb and index close for a frame at a time; a pinch
   is thumb and index *held* together. 80 ms filters the former without any
   perceptible delay on the latter. */
const ENTER_DWELL = 0.08;

export class PinchRecognizer implements Recognizer {
  readonly id = 'pinch';

  private gates = new Map<Handedness, HysteresisGate>();
  private engagedAt = new Map<Handedness, number>();

  private gate(hand: Handedness): HysteresisGate {
    let g = this.gates.get(hand);
    if (!g) {
      g = new HysteresisGate(ENTER_BELOW, EXIT_ABOVE, ENTER_DWELL);
      this.gates.set(hand, g);
    }
    return g;
  }

  update(hand: HandState, ctx: RecognizerContext): void {
    const gate = this.gate(hand.handedness);
    const was = gate.value;
    const now = gate.update(hand.pinchAperture, ctx.time);

    // Write the debounced result back so consumers share one source of truth.
    hand.isPinching = now;

    if (now === was) return;

    if (now) {
      this.engagedAt.set(hand.handedness, ctx.time);
      ctx.emit({
        type: 'pinch:start',
        hand: hand.handedness,
        // Deeper pinch => higher confidence.
        confidence: Math.min(1, (ENTER_BELOW - hand.pinchAperture) / ENTER_BELOW + 0.62),
      });
    } else {
      const held = ctx.time - (this.engagedAt.get(hand.handedness) ?? ctx.time);
      ctx.emit({
        type: 'pinch:end',
        hand: hand.handedness,
        confidence: 0.9,
        magnitude: held,
      });
      this.engagedAt.delete(hand.handedness);
    }
  }

  reset(hand: Handedness): void {
    this.gates.get(hand)?.reset();
    this.engagedAt.delete(hand);
  }
}
