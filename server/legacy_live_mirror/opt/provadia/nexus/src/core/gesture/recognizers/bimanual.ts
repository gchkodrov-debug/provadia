/**
 * Bimanual Recognizer — two-hand interactions (Phase 4)
 *
 * Emits `zoom:start` / `zoom:end` / `twohand:group` / `twohand:split`, and
 * publishes continuous `zoom` and `twist` channels the camera and carousel read
 * every frame.
 *
 * The interaction model is the one everybody already knows from touchscreens,
 * lifted into the air:
 *
 *   both hands pinched, moving apart   → zoom in / spread the ring
 *   both hands pinched, moving together→ zoom out / group the ring
 *   both hands pinched, rotating       → twist the carousel
 *
 * Two design decisions matter here:
 *
 *  1. ENGAGEMENT REQUIRES BOTH PINCHES. Using raw hand distance would mean the
 *     camera lurched every time the user happened to have both hands in frame.
 *     Requiring a deliberate double-pinch makes the mode explicit and makes
 *     accidental activation essentially impossible.
 *
 *  2. MEASUREMENTS ARE RELATIVE TO THE ENGAGEMENT MOMENT. We snapshot the span
 *     and angle when the second pinch lands, and report deltas against that
 *     reference. Absolute distance would make the gesture depend on where the
 *     user's hands happened to start, which is unusable.
 */

import type { Handedness, HandState, Recognizer, RecognizerContext } from '../types';

/** Below this, hand-tracking noise dominates and the ratio is meaningless. */
const MIN_SPAN = 0.06;
/** Ratio change required before a discrete group/split fires. */
const DISCRETE_RATIO = 0.55;
const COOLDOWN = 0.9;

export interface BimanualState {
  /** Both hands pinched */
  engaged: boolean;
  /** Metres of camera dolly. Negative pulls the world closer. */
  zoom: number;
  /** Radians of two-hand rotation since engagement. */
  twist: number;
  /** Live span between pinch points, normalised to the engagement span. */
  spanRatio: number;
}

export class BimanualRecognizer implements Recognizer {
  readonly id = 'bimanual';

  /** Shared, mutable — read every frame by the camera and carousel. */
  readonly state: BimanualState = { engaged: false, zoom: 0, twist: 0, spanRatio: 1 };

  private hands = new Map<Handedness, HandState>();
  private frameStamp = -1;

  private referenceSpan = 0;
  private referenceAngle = 0;
  private zoomAtEngage = 0;
  private cooldownUntil = 0;
  private firedDiscrete = false;

  /**
   * Recognizers are invoked once per hand, so this accumulates hands for the
   * current frame and only evaluates once both have been seen.
   */
  update(hand: HandState, ctx: RecognizerContext): void {
    if (ctx.time !== this.frameStamp) {
      this.frameStamp = ctx.time;
      this.hands.clear();
    }
    this.hands.set(hand.handedness, hand);

    if (this.hands.size < 2) {
      // Only one hand this frame — release if we were engaged.
      if (this.state.engaged) this.disengage(ctx);
      return;
    }

    const left = this.hands.get('Left');
    const right = this.hands.get('Right');
    if (!left || !right) return;

    const bothPinching = left.isPinching && right.isPinching;

    if (!bothPinching) {
      if (this.state.engaged) this.disengage(ctx);
      return;
    }

    /* ---- Geometry between the two pinch points ---- */
    const dx = right.pinchPoint.x - left.pinchPoint.x;
    const dy = right.pinchPoint.y - left.pinchPoint.y;
    const span = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);

    if (span < MIN_SPAN) return;

    /* ---- Engage ---- */
    if (!this.state.engaged) {
      this.state.engaged = true;
      this.referenceSpan = span;
      this.referenceAngle = angle;
      this.zoomAtEngage = this.state.zoom;
      this.firedDiscrete = false;

      ctx.emit({ type: 'zoom:start', hand: 'Right', confidence: 0.95 });
      return;
    }

    /* ---- Continuous channels ---- */
    const ratio = span / Math.max(MIN_SPAN, this.referenceSpan);
    this.state.spanRatio = ratio;

    // Log scale: pulling apart and pushing together feel symmetric, which a
    // linear ratio does not — halving and doubling should travel equal distance.
    const zoomTarget = this.zoomAtEngage - Math.log2(ratio) * 3.4;
    this.state.zoom = Math.max(-4.5, Math.min(5.5, zoomTarget));

    let twist = angle - this.referenceAngle;
    if (twist > Math.PI) twist -= Math.PI * 2;
    if (twist < -Math.PI) twist += Math.PI * 2;
    this.state.twist = twist;

    /* ---- Discrete group / split ---- */
    if (!this.firedDiscrete && ctx.time > this.cooldownUntil) {
      if (ratio > 1 + DISCRETE_RATIO) {
        this.firedDiscrete = true;
        this.cooldownUntil = ctx.time + COOLDOWN;
        ctx.emit({
          type: 'twohand:split',
          hand: 'Right',
          confidence: Math.min(1, 0.6 + (ratio - 1.55) * 0.5),
          magnitude: ratio,
        });
      } else if (ratio < 1 - DISCRETE_RATIO * 0.55) {
        this.firedDiscrete = true;
        this.cooldownUntil = ctx.time + COOLDOWN;
        ctx.emit({
          type: 'twohand:group',
          hand: 'Right',
          confidence: Math.min(1, 0.6 + (0.7 - ratio) * 0.9),
          magnitude: ratio,
        });
      }
    }
  }

  private disengage(ctx: RecognizerContext) {
    this.state.engaged = false;
    this.state.twist = 0;
    this.state.spanRatio = 1;
    this.firedDiscrete = false;
    // `zoom` deliberately persists: releasing your hands should leave the view
    // where you put it, not spring back.
    ctx.emit({ type: 'zoom:end', hand: 'Right', confidence: 0.9 });
  }

  reset(handedness: Handedness): void {
    this.hands.delete(handedness);
    if (this.state.engaged) {
      this.state.engaged = false;
      this.state.twist = 0;
      this.state.spanRatio = 1;
    }
  }

  /** Slowly return the view home when the user stops interacting. */
  decay(dt: number) {
    if (this.state.engaged) return;
    this.state.zoom *= Math.exp(-dt * 0.25);
    if (Math.abs(this.state.zoom) < 0.01) this.state.zoom = 0;
  }
}
