/**
 * NEXUS — Spring Integrators
 *
 * Frame-rate independent damped-harmonic springs used everywhere motion happens
 * inside the render loop. React Spring drives declarative state transitions;
 * these drive continuous, per-frame values (carousel rotation, hand-follow lag,
 * momentum) where allocating a React update every frame would be wasteful.
 *
 * Integrated with a fixed sub-step so behaviour is identical at 30fps and 144fps
 * and cannot explode when the tab is backgrounded.
 */

import type { SpringConfig } from '@/config/design-tokens';

const FIXED_STEP = 1 / 120;
const MAX_STEPS = 8;

export class Spring {
  value: number;
  target: number;
  velocity = 0;

  private tension: number;
  private friction: number;
  private mass: number;
  private accumulator = 0;

  constructor(initial = 0, config: SpringConfig = { tension: 170, friction: 26, mass: 1 }) {
    this.value = initial;
    this.target = initial;
    this.tension = config.tension;
    this.friction = config.friction;
    this.mass = config.mass;
  }

  setConfig(config: Partial<SpringConfig>) {
    if (config.tension !== undefined) this.tension = config.tension;
    if (config.friction !== undefined) this.friction = config.friction;
    if (config.mass !== undefined) this.mass = config.mass;
    return this;
  }

  set(target: number) {
    this.target = target;
    return this;
  }

  /** Teleport — no motion. Used on boot and on hard resets. */
  reset(value: number) {
    this.value = value;
    this.target = value;
    this.velocity = 0;
    this.accumulator = 0;
    return this;
  }

  /** Inject momentum directly (e.g. a flick, a throw). */
  impulse(v: number) {
    this.velocity += v;
    return this;
  }

  update(dt: number): number {
    // Clamp catastrophic dt (tab restore, breakpoint) before it reaches physics.
    this.accumulator += Math.min(dt, 0.25);
    let steps = 0;

    while (this.accumulator >= FIXED_STEP && steps < MAX_STEPS) {
      const displacement = this.value - this.target;
      const springForce = -this.tension * displacement;
      const dampingForce = -this.friction * this.velocity;
      const acceleration = (springForce + dampingForce) / this.mass;

      this.velocity += acceleration * FIXED_STEP;
      this.value += this.velocity * FIXED_STEP;

      this.accumulator -= FIXED_STEP;
      steps++;
    }

    if (steps >= MAX_STEPS) this.accumulator = 0;
    return this.value;
  }

  get isSettled(): boolean {
    return Math.abs(this.velocity) < 0.001 && Math.abs(this.value - this.target) < 0.001;
  }
}

/** Three independent springs sharing one config — for positions and rotations. */
export class Spring3 {
  readonly x: Spring;
  readonly y: Spring;
  readonly z: Spring;

  constructor(initial: [number, number, number] = [0, 0, 0], config?: SpringConfig) {
    this.x = new Spring(initial[0], config);
    this.y = new Spring(initial[1], config);
    this.z = new Spring(initial[2], config);
  }

  setConfig(config: Partial<SpringConfig>) {
    this.x.setConfig(config);
    this.y.setConfig(config);
    this.z.setConfig(config);
    return this;
  }

  set(x: number, y: number, z: number) {
    this.x.set(x);
    this.y.set(y);
    this.z.set(z);
    return this;
  }

  reset(x: number, y: number, z: number) {
    this.x.reset(x);
    this.y.reset(y);
    this.z.reset(z);
    return this;
  }

  impulse(x: number, y: number, z: number) {
    this.x.impulse(x);
    this.y.impulse(y);
    this.z.impulse(z);
    return this;
  }

  update(dt: number) {
    this.x.update(dt);
    this.y.update(dt);
    this.z.update(dt);
    return this;
  }

  /** Write into any object with x/y/z (Vector3, Euler, ...) without allocating. */
  applyTo(target: { x: number; y: number; z: number }) {
    target.x = this.x.value;
    target.y = this.y.value;
    target.z = this.z.value;
    return target;
  }

  get isSettled() {
    return this.x.isSettled && this.y.isSettled && this.z.isSettled;
  }

  get speed() {
    const { x, y, z } = this;
    return Math.hypot(x.velocity, y.velocity, z.velocity);
  }
}

/**
 * Critically-damped smoothing toward a target — the classic game-dev
 * `SmoothDamp`. Used where a spring's overshoot would be wrong (camera framing,
 * confidence meters) but linear lerping would feel robotic.
 */
export const smoothDamp = (
  current: number,
  target: number,
  velocityRef: { v: number },
  smoothTime: number,
  dt: number,
  maxSpeed = Infinity,
): number => {
  const omega = 2 / Math.max(0.0001, smoothTime);
  const x = omega * Math.min(dt, 0.1);
  const exp = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);

  let change = current - target;
  const maxChange = maxSpeed * smoothTime;
  change = Math.max(-maxChange, Math.min(maxChange, change));

  const temp = (velocityRef.v + omega * change) * Math.min(dt, 0.1);
  velocityRef.v = (velocityRef.v - omega * temp) * exp;

  return target + (change + temp) * exp;
};

/** Frame-rate independent exponential interpolation. */
export const damp = (current: number, target: number, lambda: number, dt: number): number =>
  target + (current - target) * Math.exp(-lambda * Math.min(dt, 0.1));

export const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Shortest signed angular delta — keeps carousel rotation from unwinding. */
export const shortestAngle = (from: number, to: number): number => {
  const TAU = Math.PI * 2;
  let d = (to - from) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
};
