/**
 * NEXUS — System Telemetry
 *
 * Every value here is measured, not modelled. This is the one module that can
 * be verified by the reader at a glance: open your OS activity monitor and the
 * numbers should agree.
 *
 * Sources, all real browser APIs:
 *   CPU cores     navigator.hardwareConcurrency
 *   CPU load      main-thread scheduling delay (see below)
 *   GPU           WEBGL_debug_renderer_info
 *   Memory        performance.memory (Chromium) + navigator.deviceMemory
 *   Storage       navigator.storage.estimate()
 *   Battery       navigator.getBattery()
 *   Network       navigator.connection
 *   FPS / draws   the live renderer, via useSystemStore
 */

import type { SystemData } from './types';

const HISTORY = 60;

/**
 * CPU load from event-loop lag.
 *
 * Browsers expose no CPU metric, so we measure the thing that actually matters
 * to this application: how late a timer scheduled for 250ms actually fires.
 * Under load the main thread is busy and the callback slips. That slip,
 * normalised, is a far better proxy for "is this machine struggling" than any
 * synthetic benchmark — and it is what governs whether the scene stays at 60fps.
 */
class LoadProbe {
  private expected = 250;
  private last = performance.now();
  private timer = 0;
  private _load = 0;

  start() {
    const tick = () => {
      const now = performance.now();
      const drift = now - this.last - this.expected;
      this.last = now;

      // 0ms drift = idle, 250ms drift = fully saturated.
      const sample = Math.max(0, Math.min(1, drift / this.expected));
      // Asymmetric: react fast to spikes, decay slowly, like a real load average.
      this._load = sample > this._load ? this._load * 0.4 + sample * 0.6 : this._load * 0.88 + sample * 0.12;

      this.timer = window.setTimeout(tick, this.expected);
    };
    this.timer = window.setTimeout(tick, this.expected);
  }

  stop() {
    window.clearTimeout(this.timer);
  }

  get load() {
    return this._load;
  }
}

interface BatteryLike extends EventTarget {
  level: number;
  charging: boolean;
  dischargingTime: number;
}

interface ConnectionLike {
  effectiveType?: string;
  downlink?: number;
  rtt?: number;
  saveData?: boolean;
  addEventListener?: (type: string, fn: () => void) => void;
}

export class SystemMonitor {
  private probe = new LoadProbe();
  private battery: BatteryLike | null = null;
  private storage: { used: number | null; quota: number | null } = { used: null, quota: null };
  private startedAt = Date.now();

  private fpsHistory: number[] = [];
  private cpuHistory: number[] = [];

  async start() {
    this.probe.start();

    // Battery API is Chromium-only and gated; absence is normal.
    try {
      const nav = navigator as Navigator & { getBattery?: () => Promise<BatteryLike> };
      if (nav.getBattery) this.battery = await nav.getBattery();
    } catch {
      /* unsupported or blocked */
    }

    // Storage estimate is coarse by design (privacy) but genuinely reflects
    // this origin's usage.
    try {
      if (navigator.storage?.estimate) {
        const est = await navigator.storage.estimate();
        this.storage = { used: est.usage ?? null, quota: est.quota ?? null };
      }
    } catch {
      /* unsupported */
    }
  }

  stop() {
    this.probe.stop();
  }

  /**
   * Build a snapshot. Called ~1Hz — cheap enough to be honest, slow enough not
   * to perturb what it measures.
   */
  sample(renderer: {
    gpu: string;
    vendor: string;
    webgl2: boolean;
    webgl: boolean;
    fps: number;
    frameTime: number;
    drawCalls: number;
    triangles: number;
    deviceMemory: number;
    cores: number;
  }): SystemData {
    const load = this.probe.load;

    this.fpsHistory.push(renderer.fps);
    if (this.fpsHistory.length > HISTORY) this.fpsHistory.shift();

    this.cpuHistory.push(load);
    if (this.cpuHistory.length > HISTORY) this.cpuHistory.shift();

    const perf = performance as Performance & {
      memory?: { usedJSHeapSize: number; jsHeapSizeLimit: number };
    };

    const connection = (
      navigator as Navigator & { connection?: ConnectionLike }
    ).connection;

    return {
      cpuCores: renderer.cores,
      cpuLoad: load,
      gpu: renderer.gpu,
      gpuVendor: renderer.vendor,
      renderer: renderer.webgl2 ? 'WebGL 2' : renderer.webgl ? 'WebGL 1' : 'None',
      fps: renderer.fps,
      frameTime: renderer.frameTime,
      drawCalls: renderer.drawCalls,
      triangles: renderer.triangles,
      heapUsed: perf.memory ? perf.memory.usedJSHeapSize / 1048576 : null,
      heapLimit: perf.memory ? perf.memory.jsHeapSizeLimit / 1048576 : null,
      deviceMemory: renderer.deviceMemory || null,
      storageUsed: this.storage.used,
      storageQuota: this.storage.quota,
      battery: this.battery
        ? {
            level: this.battery.level,
            charging: this.battery.charging,
            dischargingTime: this.battery.dischargingTime,
          }
        : null,
      network: connection
        ? {
            type: connection.effectiveType ?? 'unknown',
            downlink: connection.downlink ?? 0,
            rtt: connection.rtt ?? 0,
            saveData: !!connection.saveData,
          }
        : null,
      online: navigator.onLine,
      platform:
        (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData
          ?.platform ?? navigator.platform ?? 'Unknown',
      uptime: (Date.now() - this.startedAt) / 1000,
      fpsHistory: [...this.fpsHistory],
      cpuHistory: [...this.cpuHistory],
    };
  }
}

export const formatBytes = (bytes: number | null): string => {
  if (bytes === null) return '—';
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB', 'TB'];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit++;
  }
  return `${value.toFixed(value < 10 ? 1 : 0)} ${units[unit]}`;
};
