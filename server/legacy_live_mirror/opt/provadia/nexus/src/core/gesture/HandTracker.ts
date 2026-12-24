/**
 * NEXUS — Hand Tracker
 *
 * Owns the camera stream and the MediaPipe HandLandmarker lifecycle, and drives
 * the GestureEngine. Everything here is lazily imported so the WASM bundle and
 * the model (~7MB) never touch the initial page load.
 *
 * Detection runs on `requestVideoFrameCallback` when available so we infer
 * exactly once per *camera* frame rather than once per render frame — on a
 * 120Hz display against a 30fps webcam that is a 4x saving for free.
 */

import { GestureEngine } from './GestureEngine';
import type { Handedness } from './types';

export type TrackerStatus =
  | 'idle'
  | 'requesting-camera'
  | 'loading-model'
  | 'running'
  | 'denied'
  | 'error'
  | 'unsupported';

export interface TrackerCallbacks {
  onStatus?: (status: TrackerStatus, detail?: string) => void;
  onFrame?: (latency: number) => void;
}

const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

/**
 * WASM location.
 *
 * Served from our own origin by `scripts/sync-mediapipe.mjs`, which copies the
 * binaries out of the *installed* package on postinstall/prebuild.
 *
 * This used to be a hardcoded CDN URL pinned to a version. `package.json`
 * declared a caret range, npm resolved a newer version, and the pinned URL
 * started returning 404 — the loader threw and hand tracking silently never
 * started. Serving the installed artefact makes that class of drift impossible.
 *
 * The CDN remains as a fallback for the case where the sync script has not run.
 */
const WASM_LOCAL = '/mediapipe/wasm';
const WASM_FALLBACK = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm';

export class HandTracker {
  readonly engine: GestureEngine;

  private video: HTMLVideoElement | null = null;
  private stream: MediaStream | null = null;
  // Typed loosely: the module is dynamically imported to keep it out of the bundle.
  private landmarker: { detectForVideo: (v: HTMLVideoElement, ts: number) => unknown; close?: () => void } | null =
    null;

  private rafHandle = 0;
  private vfcHandle = 0;
  private running = false;
  private lastVideoTime = -1;
  private disposed = false;

  private _status: TrackerStatus = 'idle';

  constructor(private readonly callbacks: TrackerCallbacks = {}, engine?: GestureEngine) {
    this.engine = engine ?? new GestureEngine();
  }

  get status() {
    return this._status;
  }

  private setStatus(status: TrackerStatus, detail?: string) {
    if (this._status === status) return;
    this._status = status;
    this.callbacks.onStatus?.(status, detail);
  }

  static isSupported(): boolean {
    return (
      typeof navigator !== 'undefined' &&
      !!navigator.mediaDevices?.getUserMedia &&
      typeof WebAssembly === 'object'
    );
  }

  async start(): Promise<boolean> {
    if (this.running || this.disposed) return this.running;

    if (!HandTracker.isSupported()) {
      this.setStatus('unsupported', 'Camera or WebAssembly unavailable');
      return false;
    }

    /* ---- 1. Camera ---- */
    this.setStatus('requesting-camera');
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30, max: 60 },
          facingMode: 'user',
        },
        audio: false,
      });
    } catch (err) {
      const name = (err as DOMException)?.name;
      if (name === 'NotAllowedError' || name === 'SecurityError') {
        this.setStatus('denied', 'Camera permission denied');
      } else if (name === 'NotFoundError' || name === 'OverconstrainedError') {
        this.setStatus('error', 'No camera found on this device');
      } else if (name === 'NotReadableError') {
        // Overwhelmingly the most common real-world failure: another app holds
        // the camera. Worth naming explicitly — it is trivially fixable.
        this.setStatus('error', 'Camera is in use by another application');
      } else {
        this.setStatus('error', (err as Error)?.message ?? 'Camera unavailable');
      }
      return false;
    }

    if (this.disposed) {
      this.stopStream();
      return false;
    }

    /* ---- 2. Video element (offscreen, never painted) ---- */
    const video = document.createElement('video');
    video.autoplay = true;
    video.muted = true;
    video.playsInline = true;
    video.srcObject = this.stream;
    // Parked off-screen at real dimensions rather than collapsed to 1x1.
    // A zero-area or fully transparent element can be skipped by the
    // compositor on some platforms, which starves detectForVideo of frames —
    // the pipeline reports "running" while never producing a landmark.
    video.style.cssText =
      'position:fixed;top:0;left:0;width:320px;height:240px;' +
      'transform:translate(-100vw,-100vh);pointer-events:none;z-index:-1;';
    document.body.appendChild(video);
    this.video = video;

    await new Promise<void>((resolve) => {
      if (video.readyState >= 2) return resolve();
      video.onloadeddata = () => resolve();
    });
    await video.play().catch(() => undefined);

    /* ---- 3. Model ---- */
    this.setStatus('loading-model');
    try {
      const vision = await import('@mediapipe/tasks-vision');

      // Prefer the locally-served WASM; fall back to the CDN if the sync script
      // has not run. Each failure is reported so a broken install is diagnosable
      // rather than presenting as a silent "no signal".
      let fileset: Awaited<ReturnType<typeof vision.FilesetResolver.forVisionTasks>> | null = null;
      const wasmErrors: string[] = [];

      for (const root of [WASM_LOCAL, WASM_FALLBACK]) {
        try {
          fileset = await vision.FilesetResolver.forVisionTasks(root);
          break;
        } catch (err) {
          wasmErrors.push(`${root}: ${(err as Error)?.message ?? 'failed'}`);
        }
      }

      if (!fileset) {
        throw new Error(`WASM unavailable — ${wasmErrors.join(' | ')}`);
      }

      const create = async (delegate: 'GPU' | 'CPU') =>
        vision.HandLandmarker.createFromOptions(fileset!, {
          baseOptions: { modelAssetPath: MODEL_URL, delegate },
          runningMode: 'VIDEO',
          numHands: 2,
          minHandDetectionConfidence: 0.5,
          minHandPresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });

      try {
        this.landmarker = (await create('GPU')) as never;
      } catch (gpuErr) {
        // Some drivers reject the GPU delegate — CPU still hits 30fps at 720p.
        try {
          this.landmarker = (await create('CPU')) as never;
        } catch (cpuErr) {
          throw new Error(
            `Landmarker failed. GPU: ${(gpuErr as Error)?.message}. CPU: ${(cpuErr as Error)?.message}`,
          );
        }
      }
    } catch (err) {
      this.setStatus('error', (err as Error)?.message ?? 'Model failed to load');
      this.stopStream();
      return false;
    }

    if (this.disposed) {
      this.stopStream();
      return false;
    }

    this.running = true;
    this.setStatus('running');
    this.scheduleNext();
    return true;
  }

  private scheduleNext() {
    if (!this.running || !this.video) return;

    // Prefer per-camera-frame scheduling; fall back to rAF.
    if (typeof this.video.requestVideoFrameCallback === 'function') {
      this.vfcHandle = this.video.requestVideoFrameCallback(() => this.tick());
    } else {
      this.rafHandle = requestAnimationFrame(() => this.tick());
    }
  }

  private tick() {
    if (!this.running || !this.video || !this.landmarker) return;

    const video = this.video;

    // Skip if the decoder has not produced a new frame.
    if (video.currentTime !== this.lastVideoTime && video.readyState >= 2) {
      this.lastVideoTime = video.currentTime;

      const t0 = performance.now();
      try {
        const result = this.landmarker.detectForVideo(video, t0) as {
          landmarks?: Array<Array<{ x: number; y: number; z: number }>>;
          handedness?: Array<Array<{ categoryName?: string; score?: number }>>;
          handednesses?: Array<Array<{ categoryName?: string; score?: number }>>;
        };
        const latency = performance.now() - t0;

        const groups = result?.landmarks ?? [];
        const handednessGroups = result?.handedness ?? result?.handednesses ?? [];

        const detections = groups.map((landmarks, i) => {
          const meta = handednessGroups[i]?.[0];
          // MediaPipe reports handedness from the camera's point of view; the
          // preview is mirrored, so flip it back to the user's perspective.
          const reported = meta?.categoryName === 'Left' ? 'Left' : 'Right';
          const handedness: Handedness = reported === 'Left' ? 'Right' : 'Left';
          return { landmarks, handedness, score: meta?.score ?? 0.9 };
        });

        this.engine.update(detections, t0 / 1000, latency);
        this.callbacks.onFrame?.(latency);
      } catch {
        // A dropped frame is not fatal — keep the loop alive.
      }
    }

    this.scheduleNext();
  }

  private stopStream() {
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;

    if (this.video) {
      this.video.srcObject = null;
      this.video.remove();
      this.video = null;
    }
  }

  stop() {
    this.running = false;

    if (this.rafHandle) cancelAnimationFrame(this.rafHandle);
    if (this.vfcHandle && this.video?.cancelVideoFrameCallback) {
      this.video.cancelVideoFrameCallback(this.vfcHandle);
    }
    this.rafHandle = 0;
    this.vfcHandle = 0;
    this.lastVideoTime = -1;

    this.stopStream();
    this.engine.clear();
    this.setStatus('idle');
  }

  dispose() {
    this.disposed = true;
    this.stop();
    try {
      this.landmarker?.close?.();
    } catch {
      /* noop */
    }
    this.landmarker = null;
    this.engine.dispose();
  }
}
