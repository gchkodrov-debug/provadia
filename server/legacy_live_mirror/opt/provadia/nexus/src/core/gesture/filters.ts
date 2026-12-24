/**
 * NEXUS — Signal Conditioning
 *
 * Raw MediaPipe landmarks are noisy at rest and laggy in motion. A naive
 * low-pass fixes the jitter but makes fast gestures feel like moving through
 * syrup.
 *
 * The One Euro filter solves exactly this: it adapts its cutoff frequency to
 * the observed speed of the signal — heavy smoothing when still, almost none
 * when moving fast. It is the single most important reason the hand tracking
 * in NEXUS feels "locked on" rather than "webcam-ish".
 *
 * Casiez, Roussel & Vogel (CHI 2012).
 */

class LowPassFilter {
  private y: number | null = null;
  private s: number | null = null;

  filter(value: number, alpha: number): number {
    this.s = this.s === null ? value : alpha * value + (1 - alpha) * this.s;
    this.y = value;
    return this.s;
  }

  get lastRaw(): number | null {
    return this.y;
  }

  get lastFiltered(): number | null {
    return this.s;
  }

  reset() {
    this.y = null;
    this.s = null;
  }
}

export interface OneEuroOptions {
  /** Minimum cutoff frequency (Hz). Lower = smoother when still. */
  minCutoff?: number;
  /** Speed coefficient. Higher = less lag when moving fast. */
  beta?: number;
  /** Cutoff for the derivative estimate. */
  dCutoff?: number;
}

export class OneEuroFilter {
  private minCutoff: number;
  private beta: number;
  private dCutoff: number;

  private x = new LowPassFilter();
  private dx = new LowPassFilter();
  private lastTime: number | null = null;

  constructor({ minCutoff = 1.2, beta = 0.02, dCutoff = 1.0 }: OneEuroOptions = {}) {
    this.minCutoff = minCutoff;
    this.beta = beta;
    this.dCutoff = dCutoff;
  }

  private static alpha(cutoff: number, dt: number): number {
    const tau = 1 / (2 * Math.PI * cutoff);
    return 1 / (1 + tau / dt);
  }

  filter(value: number, timestamp: number): number {
    if (this.lastTime === null) {
      this.lastTime = timestamp;
      return this.x.filter(value, 1);
    }

    const dt = Math.max(1e-4, Math.min(0.25, timestamp - this.lastTime));
    this.lastTime = timestamp;

    const prev = this.x.lastRaw;
    const rawDerivative = prev === null ? 0 : (value - prev) / dt;
    const derivative = this.dx.filter(rawDerivative, OneEuroFilter.alpha(this.dCutoff, dt));

    // The adaptive step: cutoff rises with speed, so lag collapses on fast moves.
    const cutoff = this.minCutoff + this.beta * Math.abs(derivative);
    return this.x.filter(value, OneEuroFilter.alpha(cutoff, dt));
  }

  reset() {
    this.x.reset();
    this.dx.reset();
    this.lastTime = null;
  }
}

/** One Euro applied to a 3D point. */
export class OneEuroVec3 {
  private fx: OneEuroFilter;
  private fy: OneEuroFilter;
  private fz: OneEuroFilter;

  constructor(options?: OneEuroOptions) {
    this.fx = new OneEuroFilter(options);
    this.fy = new OneEuroFilter(options);
    this.fz = new OneEuroFilter(options);
  }

  filter(
    x: number,
    y: number,
    z: number,
    t: number,
    out: { x: number; y: number; z: number },
  ) {
    out.x = this.fx.filter(x, t);
    out.y = this.fy.filter(y, t);
    out.z = this.fz.filter(z, t);
    return out;
  }

  reset() {
    this.fx.reset();
    this.fy.reset();
    this.fz.reset();
  }
}

/** A full 21-landmark skeleton filter. */
export class LandmarkFilter {
  private filters: OneEuroVec3[] = [];

  constructor(count = 21, options: OneEuroOptions = { minCutoff: 1.7, beta: 0.035, dCutoff: 1.2 }) {
    for (let i = 0; i < count; i++) this.filters.push(new OneEuroVec3(options));
  }

  filter(
    landmarks: ReadonlyArray<{ x: number; y: number; z: number }>,
    t: number,
    out: { x: number; y: number; z: number }[],
  ) {
    for (let i = 0; i < landmarks.length && i < this.filters.length; i++) {
      this.filters[i].filter(landmarks[i].x, landmarks[i].y, landmarks[i].z, t, out[i]);
    }
    return out;
  }

  reset() {
    for (const f of this.filters) f.reset();
  }
}

/**
 * Schmitt trigger — a threshold with hysteresis.
 * Prevents a pinch from flickering on/off when the aperture hovers exactly at
 * the boundary. Enter and exit thresholds are deliberately different.
 */
export class HysteresisGate {
  private state = false;
  private stableSince = 0;

  constructor(
    private readonly enterBelow: number,
    private readonly exitAbove: number,
    /** Minimum seconds a candidate state must hold before it is accepted. */
    private readonly dwell = 0,
  ) {}

  update(value: number, time: number): boolean {
    const candidate = this.state ? value < this.exitAbove : value < this.enterBelow;

    if (candidate !== this.state) {
      if (this.stableSince === 0) this.stableSince = time;
      if (time - this.stableSince >= this.dwell) {
        this.state = candidate;
        this.stableSince = 0;
      }
    } else {
      this.stableSince = 0;
    }

    return this.state;
  }

  get value() {
    return this.state;
  }

  reset() {
    this.state = false;
    this.stableSince = 0;
  }
}

/** Fixed-size ring buffer of samples — used for velocity and path analysis. */
export class RingBuffer<T> {
  private items: T[] = [];

  constructor(private readonly capacity: number) {}

  push(item: T) {
    this.items.push(item);
    if (this.items.length > this.capacity) this.items.shift();
    return this;
  }

  get length() {
    return this.items.length;
  }

  get isFull() {
    return this.items.length >= this.capacity;
  }

  at(i: number): T | undefined {
    return this.items[i];
  }

  get first(): T | undefined {
    return this.items[0];
  }

  get last(): T | undefined {
    return this.items[this.items.length - 1];
  }

  toArray(): readonly T[] {
    return this.items;
  }

  clear() {
    this.items.length = 0;
  }
}

/** Exponential moving average for scalar confidence/metric channels. */
export class EMA {
  private value: number | null = null;

  constructor(private readonly alpha = 0.2) {}

  push(v: number): number {
    this.value = this.value === null ? v : this.alpha * v + (1 - this.alpha) * this.value;
    return this.value;
  }

  get current(): number {
    return this.value ?? 0;
  }

  reset() {
    this.value = null;
  }
}
