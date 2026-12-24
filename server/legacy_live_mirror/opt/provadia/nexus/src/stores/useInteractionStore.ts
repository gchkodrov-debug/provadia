/**
 * NEXUS — Interaction Store
 *
 * Discrete interaction state for the card carousel. Changes here are caused by
 * user intent (a gesture, a click) — never by the render loop, so React updates
 * stay rare and cheap.
 */

'use client';

import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

import { MODULES, type ModuleId } from '@/config/modules';

/** Mutually exclusive per-card visual state. Each has a distinct animation. */
export type CardState =
  | 'idle'
  | 'hovered'
  | 'selected'
  | 'expanded'
  | 'focused'
  | 'dragging';

interface InteractionState {
  /** Index of the card at the front of the orbit */
  focusIndex: number;
  /** Accumulated target rotation in "slots" — the carousel springs toward this */
  targetSlot: number;

  hoveredId: ModuleId | null;
  selectedId: ModuleId | null;
  expandedId: ModuleId | null;
  draggingId: ModuleId | null;

  /** Palm-hold freeze */
  frozen: boolean;

  /** Cards currently under physics simulation after being thrown */

  rotate: (direction: -1 | 1) => void;
  snapTo: (index: number) => void;

  setHovered: (id: ModuleId | null) => void;
  select: (id: ModuleId | null) => void;
  expand: (id: ModuleId) => void;
  collapse: () => void;
  toggleExpand: (id: ModuleId) => void;

  beginDrag: (id: ModuleId) => void;
  endDrag: () => void;

  setFrozen: (v: boolean) => void;


  /** Resolve the state of a single card — the renderer's single question. */
  stateOf: (id: ModuleId, index: number) => CardState;
}

const count = MODULES.length;

/** Positive modulo — JS `%` keeps the sign of the dividend. */
const mod = (n: number, m: number) => ((n % m) + m) % m;

export const useInteractionStore = create<InteractionState>()(
  subscribeWithSelector((set, get) => ({
    focusIndex: 0,
    targetSlot: 0,

    hoveredId: null,
    selectedId: null,
    expandedId: null,
    draggingId: null,
    frozen: false,

    rotate: (direction) => {
      const { targetSlot, expandedId, selectedId } = get();
      // Rotating while a card is open collapses it — one gesture, one intent.
      const next = targetSlot + direction;
      set({
        targetSlot: next,
        focusIndex: mod(Math.round(next), count),
        expandedId: null,
        selectedId: expandedId ? null : selectedId,
      });
    },

    snapTo: (index) => {
      const target = mod(index, count);
      const current = get().targetSlot;
      // Choose the representation of `target` closest to the current slot so the
      // carousel always takes the short way round rather than unwinding.
      const currentIndex = mod(Math.round(current), count);
      let delta = target - currentIndex;
      if (delta > count / 2) delta -= count;
      if (delta < -count / 2) delta += count;
      set({ targetSlot: current + delta, focusIndex: target });
    },

    setHovered: (hoveredId) => set({ hoveredId }),

    select: (selectedId) => set({ selectedId }),

    expand: (expandedId) => set({ expandedId, selectedId: expandedId }),

    collapse: () => set({ expandedId: null }),

    toggleExpand: (id) =>
      set((s) => (s.expandedId === id ? { expandedId: null } : { expandedId: id, selectedId: id })),

    beginDrag: (draggingId) => set({ draggingId, selectedId: draggingId, expandedId: null }),

    endDrag: () => set({ draggingId: null }),

    setFrozen: (frozen) => set({ frozen }),

    stateOf: (id, index) => {
      const s = get();
      if (s.draggingId === id) return 'dragging';
      if (s.expandedId === id) return 'expanded';
      if (s.selectedId === id) return 'selected';
      if (s.hoveredId === id) return 'hovered';
      if (s.focusIndex === index) return 'focused';
      return 'idle';
    },
  })),
);
