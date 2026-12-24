/**
 * NEXUS — System Store
 *
 * Boot orchestration, runtime diagnostics, quality negotiation and the system
 * log. This is low-frequency state: nothing here updates per frame except FPS,
 * which is deliberately throttled to ~4Hz before it reaches React.
 */

'use client';

import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

import type { Capabilities } from '@/core/rendering/capabilities';
import type { TrackerStatus } from '@/core/gesture/HandTracker';
import { negotiateInitialTier, QUALITY_PROFILES, stepTier, type QualityTier } from '@/config/quality';

export type BootPhase = 'idle' | 'probing' | 'calibrating' | 'ready' | 'unsupported';

export type LogLevel = 'info' | 'ok' | 'warn' | 'gesture';

export interface LogEntry {
  id: number;
  time: string;
  channel: string;
  message: string;
  level: LogLevel;
}

interface SystemState {
  /* Boot */
  phase: BootPhase;
  bootProgress: number;
  setPhase: (phase: BootPhase) => void;
  setBootProgress: (p: number) => void;

  /* Capabilities */
  capabilities: Capabilities | null;
  setCapabilities: (c: Capabilities) => void;

  /* Quality */
  tier: QualityTier;
  autoQuality: boolean;
  setTier: (t: QualityTier) => void;
  demote: () => void;
  promote: () => void;
  setAutoQuality: (v: boolean) => void;

  /* Diagnostics */
  fps: number;
  frameTime: number;
  drawCalls: number;
  triangles: number;
  setPerf: (p: { fps: number; frameTime: number; drawCalls?: number; triangles?: number }) => void;

  /* Hand tracking */
  trackerStatus: TrackerStatus;
  trackerDetail: string;
  handsVisible: number;
  inferenceMs: number;
  setTrackerStatus: (s: TrackerStatus, detail?: string) => void;
  setTrackingTelemetry: (hands: number, inferenceMs: number) => void;

  /* Input mode */
  inputMode: 'gesture' | 'pointer';
  setInputMode: (m: 'gesture' | 'pointer') => void;

  /* Audio */
  audioEnabled: boolean;
  setAudioEnabled: (v: boolean) => void;

  /* Log */
  log: LogEntry[];
  pushLog: (channel: string, message: string, level?: LogLevel) => void;
  clearLog: () => void;
}

const MAX_LOG = 7;
let logId = 0;

const stamp = (): string => {
  const d = new Date();
  return [d.getHours(), d.getMinutes(), d.getSeconds()]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
};

export const useSystemStore = create<SystemState>()(
  subscribeWithSelector((set, get) => ({
    phase: 'idle',
    bootProgress: 0,
    setPhase: (phase) => set({ phase }),
    setBootProgress: (bootProgress) => set({ bootProgress }),

    capabilities: null,
    setCapabilities: (capabilities) => set({ capabilities }),

    tier: 'high',
    autoQuality: true,
    setTier: (tier) => set({ tier }),

    demote: () => {
      const { tier, autoQuality } = get();
      if (!autoQuality) return;
      const next = stepTier(tier, -1);
      if (next === tier) return;
      set({ tier: next });
      get().pushLog('RENDER', `Quality → ${QUALITY_PROFILES[next].label}`, 'warn');
    },

    promote: () => {
      const { tier, autoQuality } = get();
      if (!autoQuality) return;
      const next = stepTier(tier, 1);
      if (next === tier) return;
      set({ tier: next });
      get().pushLog('RENDER', `Quality → ${QUALITY_PROFILES[next].label}`, 'ok');
    },

    setAutoQuality: (autoQuality) => set({ autoQuality }),

    fps: 60,
    frameTime: 16.7,
    drawCalls: 0,
    triangles: 0,
    setPerf: ({ fps, frameTime, drawCalls, triangles }) =>
      set((s) => ({
        fps,
        frameTime,
        drawCalls: drawCalls ?? s.drawCalls,
        triangles: triangles ?? s.triangles,
      })),

    trackerStatus: 'idle',
    trackerDetail: '',
    handsVisible: 0,
    inferenceMs: 0,
    setTrackerStatus: (trackerStatus, trackerDetail = '') =>
      set({ trackerStatus, trackerDetail }),
    setTrackingTelemetry: (handsVisible, inferenceMs) => set({ handsVisible, inferenceMs }),

    inputMode: 'pointer',
    setInputMode: (inputMode) => set({ inputMode }),

    audioEnabled: false,
    setAudioEnabled: (audioEnabled) => set({ audioEnabled }),

    log: [],
    pushLog: (channel, message, level = 'info') =>
      set((s) => ({
        log: [
          ...s.log.slice(-(MAX_LOG - 1)),
          { id: logId++, time: stamp(), channel, message, level },
        ],
      })),
    clearLog: () => set({ log: [] }),
  })),
);

/** Called once on mount, after the capability probe. */
export const initialiseSystem = () => {
  const store = useSystemStore.getState();
  store.setTier(negotiateInitialTier());
};

export const selectProfile = (s: SystemState) => QUALITY_PROFILES[s.tier];
