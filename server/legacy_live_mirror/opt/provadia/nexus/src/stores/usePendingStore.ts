'use client';

/**
 * NEXUS — Pending confirmations
 *
 * Some actions speak for the person in the world — sending a message is the
 * first. Those never happen on the model's say-so alone. The first request
 * STAGES the action: it is shown on screen, exactly, with who it goes to, and
 * NEXUS asks. It runs only on a clear yes — the Send button, or the person
 * saying "yes" / "send it" in a later turn.
 *
 * "A later turn" is enforced, not hoped for: a staged action records which
 * user turn it was staged in, and a confirmation arriving in that same turn —
 * a model calling stage-then-confirm back to back, or text injected into a
 * web page it read — is refused.
 */

import { create } from 'zustand';

export interface PendingMessage {
  kind: 'message';
  app: 'whatsapp' | 'imessage';
  to: string;
  /** Name and masked number, as resolved on this machine. */
  recipient: string;
  text: string;
}

export type PendingAction = PendingMessage & {
  id: number;
  stagedAt: number;
  /** Count of user turns when it was staged. */
  stagedTurn: number;
};

/** A staged action is forgotten after this long. */
export const PENDING_TTL_MS = 2 * 60_000;

interface PendingState {
  pending: PendingAction | null;
  /** Ticks per user turn, so a confirmation can be shown to come from a new one. */
  userTurns: number;
  stage: (action: PendingMessage) => PendingAction;
  clear: () => void;
  noteUserTurn: () => void;
  /** The staged action if it is still live, else null. */
  live: () => PendingAction | null;
}

let seq = 0;

export const usePendingStore = create<PendingState>((set, get) => ({
  pending: null,
  userTurns: 0,
  stage: (action) => {
    const staged: PendingAction = { ...action, id: ++seq, stagedAt: Date.now(), stagedTurn: get().userTurns };
    set({ pending: staged });
    return staged;
  },
  clear: () => set({ pending: null }),
  noteUserTurn: () => set((s) => ({ userTurns: s.userTurns + 1 })),
  live: () => {
    const p = get().pending;
    if (p && Date.now() - p.stagedAt > PENDING_TTL_MS) {
      set({ pending: null });
      return null;
    }
    return p;
  },
}));
