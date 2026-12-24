/**
 * NEXUS — Embodiment Store
 *
 * Discrete transformation state for React consumers: the HUD overlay, the
 * interaction lock, the assistant's voice cues, and the information panels
 * the figure presents beside itself.
 *
 * The continuous envelopes (dissolve, journey, presence …) live in
 * `live.embodiment` and are written by the controller every frame — putting
 * them here would mean a React render per frame for the whole HUD.
 */

'use client';

import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

import type { ModuleId } from '@/config/modules';
import type { EmbodimentForm, EmbodimentPhase } from '@/core/embodiment/types';

export interface InfoPanel {
  id: number;
  module: ModuleId;
  openedAt: number;
}

/** Panels visible at once. Two is a conversation; three is a dashboard. */
const MAX_PANELS = 2;

interface EmbodimentState {
  phase: EmbodimentPhase;
  /** The form the user most recently asked for. */
  form: EmbodimentForm;
  /** True from the command being detected until the ring is fully restored. */
  active: boolean;
  /** Modules currently presented beside the figure, newest first. */
  panels: InfoPanel[];

  setPhase: (phase: EmbodimentPhase) => void;
  showPanel: (module: ModuleId) => void;
  dismissPanel: (id: number) => void;
  clearPanels: () => void;
}

let panelId = 0;

export const useEmbodimentStore = create<EmbodimentState>()(
  subscribeWithSelector((set) => ({
    phase: 'NEXUS_NORMAL',
    form: 'spatial',
    active: false,
    panels: [],

    setPhase: (phase) =>
      set((s) => ({
        phase,
        active: phase !== 'NEXUS_NORMAL',
        form: phase === 'NEXUS_NORMAL' || phase === 'NEXUS_RETURNING' ? 'spatial' : 'human',
        // The panels belong to the figure; they leave with it.
        panels: phase === 'NEXUS_NORMAL' || phase === 'NEXUS_RETURNING' ? [] : s.panels,
      })),

    showPanel: (module) =>
      set((s) => {
        const existing = s.panels.find((p) => p.module === module);
        // Asking again about a module already shown brings it to the front
        // and restarts its life, rather than duplicating it.
        const others = s.panels.filter((p) => p.module !== module);
        const panel: InfoPanel = existing
          ? { ...existing, openedAt: Date.now() }
          : { id: panelId++, module, openedAt: Date.now() };
        return { panels: [panel, ...others].slice(0, MAX_PANELS) };
      }),

    dismissPanel: (id) => set((s) => ({ panels: s.panels.filter((p) => p.id !== id) })),

    clearPanels: () => set({ panels: [] }),
  })),
);
