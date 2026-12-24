'use client';

/**
 * NEXUS — Environment Store (Phase 4)
 *
 * Discrete world state only: which world we are in, which we are heading to,
 * and why. The actual morph runs per-frame in `EnvironmentDirector` against
 * `liveState` — putting an eased 40-field struct in React would be a render per
 * frame for the entire scene.
 */

import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

import {
  DEFAULT_ENVIRONMENT,
  ENVIRONMENTS,
  MODULE_WORLDS,
  type EnvironmentId,
} from '@/config/environments';
import type { ModuleId } from '@/config/modules';

export type MorphReason = 'user' | 'module' | 'boot' | 'assistant';

interface EnvironmentState {
  /** World we are morphing away from. */
  from: EnvironmentId;
  /** World we are morphing toward. Equals `from` when settled. */
  to: EnvironmentId;
  /** 0..1 — driven by the director, mirrored here at low frequency for the HUD. */
  progress: number;
  reason: MorphReason;

  /**
   * The world the user explicitly chose.
   *
   * Modules temporarily override the world; closing one returns here rather
   * than to whatever the last module happened to be. Without this the
   * environment ratchets and the user loses their chosen room.
   */
  anchor: EnvironmentId;

  /** True while a morph is in flight — used to suppress re-entrant switches. */
  morphing: boolean;

  setWorld: (id: EnvironmentId, reason?: MorphReason) => void;
  /** Apply (or release) a module's world binding. */
  applyModuleWorld: (id: ModuleId | null) => void;
  setProgress: (p: number) => void;
  finishMorph: () => void;
}

export const useEnvironmentStore = create<EnvironmentState>()(
  subscribeWithSelector((set, get) => ({
    from: DEFAULT_ENVIRONMENT,
    to: DEFAULT_ENVIRONMENT,
    progress: 1,
    reason: 'boot',
    anchor: DEFAULT_ENVIRONMENT,
    morphing: false,

    setWorld: (id, reason = 'user') => {
      const state = get();
      if (!ENVIRONMENTS[id]) return;
      if (state.to === id) return;

      set({
        // Start from wherever the morph currently *is*, not from the last
        // target — interrupting a transition mid-flight must not snap.
        from: state.morphing ? state.from : state.to,
        to: id,
        progress: 0,
        morphing: true,
        reason,
        ...(reason === 'user' || reason === 'assistant' ? { anchor: id } : {}),
      });
    },

    applyModuleWorld: (moduleId) => {
      const state = get();
      const target = moduleId ? (MODULE_WORLDS[moduleId] ?? state.anchor) : state.anchor;
      if (target === state.to) return;
      get().setWorld(target, 'module');
    },

    setProgress: (progress) => set({ progress }),

    finishMorph: () => set((s) => ({ from: s.to, progress: 1, morphing: false })),
  })),
);
