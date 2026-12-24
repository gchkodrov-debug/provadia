'use client';

/**
 * NEXUS — Assistant data
 *
 * The browser's copy of what NEXUS keeps for its person: remembered facts,
 * contacts, and reminders. The server (`/api/assistant/*`) is the source of
 * truth; every action here round-trips and adopts the server's answer.
 *
 * Also holds the reminders currently firing — the ones on screen waiting for
 * Done or Snooze.
 */

import { create } from 'zustand';

import type { Contact, Fact } from '@/core/assistant/recall';
import type { Reminder, Repeat } from '@/core/assistant/reminders';

interface Result {
  ok: boolean;
  error?: string;
  removed?: string[];
  cancelled?: string;
}

interface AssistantDataState {
  loaded: boolean;
  facts: Fact[];
  contacts: Contact[];
  reminders: Reminder[];
  /** Reminders that have gone off and are showing on screen. */
  firing: Reminder[];

  load: () => Promise<void>;
  remember: (text: string, pinned?: boolean) => Promise<Result>;
  forget: (by: { id?: string; query?: string }) => Promise<Result>;
  pin: (id: string, pinned: boolean) => Promise<Result>;
  saveContact: (c: { name: string; phone?: string; email?: string; aliases?: string[] }) => Promise<Result>;
  removeContact: (id: string) => Promise<Result>;
  addReminder: (r: { text: string; due: string; repeat?: Repeat }) => Promise<Result>;
  cancelReminder: (by: { id?: string; query?: string }) => Promise<Result>;
  markFired: (id: string) => Promise<void>;
  snooze: (id: string, minutes: number) => Promise<void>;
  showFiring: (r: Reminder) => void;
  dismissFiring: (id: string) => void;
}

const post = async (path: string, body: Record<string, unknown>) => {
  const res = await fetch(path, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  return (await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }))) as Record<string, unknown>;
};

export const useAssistantDataStore = create<AssistantDataState>((set, get) => {
  const recall = async (body: Record<string, unknown>): Promise<Result> => {
    const j = await post('/api/assistant/recall', body).catch((e: Error) => ({ ok: false, error: e.message }) as Record<string, unknown>);
    if (j.ok) set({ facts: (j.facts as Fact[]) ?? get().facts, contacts: (j.contacts as Contact[]) ?? get().contacts });
    return { ok: !!j.ok, error: j.error as string | undefined, removed: j.removed as string[] | undefined };
  };
  const reminders = async (body: Record<string, unknown>): Promise<Result> => {
    const j = await post('/api/assistant/reminders', body).catch((e: Error) => ({ ok: false, error: e.message }) as Record<string, unknown>);
    if (j.ok) set({ reminders: (j.reminders as Reminder[]) ?? get().reminders });
    return { ok: !!j.ok, error: j.error as string | undefined, cancelled: j.cancelled as string | undefined };
  };

  return {
    loaded: false,
    facts: [],
    contacts: [],
    reminders: [],
    firing: [],

    load: async () => {
      try {
        const [r, m] = await Promise.all([
          fetch('/api/assistant/recall', { cache: 'no-store' }).then((x) => x.json()),
          fetch('/api/assistant/reminders', { cache: 'no-store' }).then((x) => x.json()),
        ]);
        set({
          facts: r.ok ? r.facts : [],
          contacts: r.ok ? r.contacts : [],
          reminders: m.ok ? m.reminders : [],
          loaded: true,
        });
      } catch {
        set({ loaded: true });
      }
    },

    remember: (text, pinned) => recall({ op: 'remember', text, pinned }),
    forget: (by) => recall({ op: 'forget', ...by }),
    pin: (id, pinned) => recall({ op: 'pin', id, pinned }),
    saveContact: (c) => recall({ op: 'contact.save', ...c }),
    removeContact: (id) => recall({ op: 'contact.remove', id }),

    addReminder: (r) => reminders({ op: 'add', ...r }),
    cancelReminder: (by) => reminders({ op: 'cancel', ...by }),
    markFired: async (id) => {
      await reminders({ op: 'fired', id });
    },
    snooze: async (id, minutes) => {
      await reminders({ op: 'snooze', id, minutes });
      get().dismissFiring(id);
    },
    showFiring: (r) => set((s) => ({ firing: [r, ...s.firing.filter((x) => x.id !== r.id)].slice(0, 4) })),
    dismissFiring: (id) => set((s) => ({ firing: s.firing.filter((x) => x.id !== id) })),
  };
});
