/**
 * Circle Recognizer — RESERVED FOR PHASE 3 (AI invocation)
 *
 * Emits `circle`. Nothing consumes it yet beyond the HUD readout and a
 * confirmation tone; the detector is fully implemented so the AI module can
 * simply subscribe later.
 *
 * Method: accumulate signed angular displacement of the pointing fingertip
 * about the running centroid of its recent path. A full loop is ~2π of
 * *consistently signed* rotation. Radius bounds reject both tiny tremors and
 * broad arm sweeps.
 */

import { RingBuffer } from '../filters';
import type { Handedness, HandState, Recognizer, RecognizerContext } from '../types';

const MIN_RADIUS = 0.035;
const MAX_RADIUS = 0.3;
const REQUIRED_ANGLE = Math.PI * 1.75; // slightly under a full turn feels better
const MAX_DURATION = 2.4;
const COOLDOWN = 1.1;
const MIN_SAMPLES = 12;

interface Sample {
  x: number;
  y: number;
  t: number;
}

interface CircleTrack {
  history: RingBuffer<Sample>;
  accumulated: number;
  lastAngle: number | null;
  startedAt: number;
  cooldownUntil: number;
}

export class CircleRecognizer implements Recognizer {
  readonly id = 'circle';

  private tracks = new Map<Handedness, CircleTrack>();

  private track(hand: Handedness): CircleTrack {
    let t = this.tracks.get(hand);
    if (!t) {
      t = {
        history: new RingBuffer<Sample>(60),
        accumulated: 0,
        lastAngle: null,
        startedAt: 0,
        cooldownUntil: 0,
      };
      this.tracks.set(hand, t);
    }
    return t;
  }

  private restart(track: CircleTrack, time: number) {
    track.history.clear();
    track.accumulated = 0;
    track.lastAngle = null;
    track.startedAt = time;
  }

  update(hand: HandState, ctx: RecognizerContext): void {
    const track = this.track(hand.handedness);

    // Circling is drawn with a pointing finger — anything else resets.
    if (hand.posture !== 'point') {
      if (track.history.length) this.restart(track, ctx.time);
      return;
    }

    if (ctx.time < track.cooldownUntil) return;

    const tip = hand.landmarks[8]; // index fingertip
    if (!track.history.length) track.startedAt = ctx.time;
    track.history.push({ x: tip.x, y: tip.y, t: ctx.time });

    const samples = track.history.toArray();
    if (samples.length < MIN_SAMPLES) return;

    // Drop stale samples — a slow scribble should not accumulate forever.
    if (ctx.time - track.startedAt > MAX_DURATION) {
      this.restart(track, ctx.time);
      return;
    }

    // Centroid of the current path.
    let cx = 0;
    let cy = 0;
    for (const s of samples) {
      cx += s.x;
      cy += s.y;
    }
    cx /= samples.length;
    cy /= samples.length;

    // Mean radius, with bounds to reject tremor and full-arm sweeps.
    let radius = 0;
    for (const s of samples) radius += Math.hypot(s.x - cx, s.y - cy);
    radius /= samples.length;

    if (radius < MIN_RADIUS || radius > MAX_RADIUS) {
      track.accumulated *= 0.9;
      return;
    }

    const angle = Math.atan2(tip.y - cy, tip.x - cx);

    if (track.lastAngle !== null) {
      let delta = angle - track.lastAngle;
      // Unwrap across the ±π seam.
      if (delta > Math.PI) delta -= Math.PI * 2;
      if (delta < -Math.PI) delta += Math.PI * 2;

      // Reject teleports (tracking glitch) and require consistent direction.
      if (Math.abs(delta) < 1.0) {
        if (track.accumulated !== 0 && Math.sign(delta) !== Math.sign(track.accumulated)) {
          // Reversal — decay rather than hard reset so wobble is tolerated.
          track.accumulated += delta * 1.6;
        } else {
          track.accumulated += delta;
        }
      }
    }

    track.lastAngle = angle;

    if (Math.abs(track.accumulated) >= REQUIRED_ANGLE) {
      ctx.emit({
        type: 'circle',
        hand: hand.handedness,
        confidence: Math.min(1, 0.7 + (Math.abs(track.accumulated) - REQUIRED_ANGLE) / 4),
        magnitude: Math.sign(track.accumulated),
      });
      track.cooldownUntil = ctx.time + COOLDOWN;
      this.restart(track, ctx.time);
    }
  }

  reset(hand: Handedness): void {
    this.tracks.delete(hand);
  }
}
