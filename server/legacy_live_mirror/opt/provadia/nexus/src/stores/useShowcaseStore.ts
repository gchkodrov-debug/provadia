/**
 * NEXUS — Showcase Store
 *
 * What a scripted moment has staged on screen: names across the top, the line
 * they converge into, panels beside the scene. One stage at a time; a new one
 * replaces the old. Discrete state only — the stage's own timeline runs on
 * timers inside the component.
 */

'use client';

import { create } from 'zustand';

import type { ShowcaseSpec } from '@/core/ai/scripted';

interface ShowcaseState {
  spec: ShowcaseSpec | null;
  /** Increments per presentation so an identical spec still restarts the stage. */
  key: number;
  /** Bumped when something asks the resolved line to flare — an "open" landing. */
  pulse: number;

  present: (spec: ShowcaseSpec) => void;
  flare: () => void;
  dismiss: () => void;
}

export const useShowcaseStore = create<ShowcaseState>()((set) => ({
  spec: null,
  key: 0,
  pulse: 0,

  present: (spec) => set((s) => ({ spec, key: s.key + 1 })),
  flare: () => set((s) => (s.spec ? { pulse: s.pulse + 1 } : {})),
  dismiss: () => set((s) => (s.spec ? { spec: null } : {})),
}));
