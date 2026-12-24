/**
 * NEXUS — Assistant Store
 *
 * Discrete assistant state only. Streaming tokens and speech amplitude live in
 * `liveState` — putting them here would mean a React render per token, which is
 * exactly the mistake Phase 1 was built to avoid.
 *
 * What qualifies as discrete: status transitions, wake state, completed turns,
 * grounding sources, errors. A handful of updates per exchange.
 */

'use client';

import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

import type { AssistantStatus, GroundingSource, Turn } from '@/core/ai/types';
import { live } from './liveState';

/** Turns retained for the transcript rail. History for the model lives in ConversationMemory. */
const MAX_TURNS = 24;

interface AssistantState {
  /** Wake state — the assistant only listens for commands while awake. */
  awake: boolean;
  /** How the current wake was triggered, for the log */
  wakeSource: 'voice' | 'gesture' | 'manual' | null;

  status: AssistantStatus;

  /** Live partial transcript while the user is speaking */
  partial: string;
  /** Streaming response text, updated at a throttled rate for the HUD */
  responseText: string;

  turns: Turn[];
  sources: GroundingSource[];

  /** Actions the model performed this turn, shown as chips */
  lastActions: string[];

  error: string | null;
  /** Set when TTS falls back to the browser synthesiser */
  degradedVoice: boolean;
  /** Speech recognition unavailable in this browser */
  micUnavailable: boolean;
  /** Live web grounding is out of quota — answers come from model knowledge */
  groundingOffline: boolean;

  setAwake: (awake: boolean, source?: 'voice' | 'gesture' | 'manual') => void;
  setStatus: (status: AssistantStatus) => void;
  setPartial: (text: string) => void;
  setResponseText: (text: string) => void;
  setSources: (sources: GroundingSource[]) => void;
  setError: (error: string | null) => void;
  setDegradedVoice: (v: boolean) => void;
  setMicUnavailable: (v: boolean) => void;
  setGroundingOffline: (v: boolean) => void;
  pushAction: (action: string) => void;
  clearActions: () => void;

  beginUserTurn: (text: string) => void;
  beginModelTurn: () => string;
  updateModelTurn: (id: string, text: string) => void;
  finishModelTurn: (id: string, opts?: { interrupted?: boolean }) => void;

  reset: () => void;
}

let turnId = 0;
const nextId = () => `turn-${turnId++}`;

export const useAssistantStore = create<AssistantState>()(
  subscribeWithSelector((set) => ({
    awake: false,
    wakeSource: null,
    status: 'offline',
    partial: '',
    responseText: '',
    turns: [],
    sources: [],
    lastActions: [],
    error: null,
    degradedVoice: false,
    micUnavailable: false,
    groundingOffline: false,

    setAwake: (awake, source) => {
      // Mirror into liveState so shaders can read wake without subscribing.
      if (awake) live.assistant.wakeTrigger = performance.now();
      set({ awake, wakeSource: awake ? (source ?? 'manual') : null });
    },

    setStatus: (status) => {
      live.assistant.status = status;
      set({ status });
    },

    setPartial: (partial) => set({ partial }),
    setResponseText: (responseText) => set({ responseText }),
    setSources: (sources) => set({ sources }),
    setError: (error) => set({ error }),
    setDegradedVoice: (degradedVoice) => set({ degradedVoice }),
    setMicUnavailable: (micUnavailable) => set({ micUnavailable }),
    setGroundingOffline: (groundingOffline) => set({ groundingOffline }),

    pushAction: (action) =>
      set((s) => ({ lastActions: [...s.lastActions.slice(-3), action] })),
    clearActions: () => set({ lastActions: [] }),

    beginUserTurn: (text) =>
      set((s) => ({
        turns: [
          ...s.turns.slice(-(MAX_TURNS - 1)),
          { id: nextId(), role: 'user', text, timestamp: Date.now() },
        ],
        partial: '',
        responseText: '',
        sources: [],
        error: null,
      })),

    beginModelTurn: () => {
      const id = nextId();
      set((s) => ({
        turns: [
          ...s.turns.slice(-(MAX_TURNS - 1)),
          { id, role: 'model', text: '', timestamp: Date.now(), streaming: true },
        ],
      }));
      return id;
    },

    updateModelTurn: (id, text) =>
      set((s) => ({
        turns: s.turns.map((t) => (t.id === id ? { ...t, text } : t)),
        responseText: text,
      })),

    finishModelTurn: (id, opts) =>
      set((s) => ({
        turns: s.turns.map((t) =>
          t.id === id ? { ...t, streaming: false, interrupted: opts?.interrupted } : t,
        ),
      })),

    reset: () =>
      set({
        turns: [],
        partial: '',
        responseText: '',
        sources: [],
        lastActions: [],
        error: null,
      }),
  })),
);
