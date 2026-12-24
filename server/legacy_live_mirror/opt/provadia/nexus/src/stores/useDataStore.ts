'use client';

/**
 * NEXUS — Module Data Store (Phase 3)
 *
 * One envelope per module, plus the fetch/poll machinery.
 *
 * Two deliberate policies:
 *
 *  1. FETCH ON DEMAND, NOT ON BOOT. Ten modules × five upstreams on page load
 *     would be rude to every provider and slow to first paint. A module's data
 *     is requested the first time it becomes focused or expanded, then kept
 *     warm while it stays in view.
 *
 *  2. POLL ONLY WHAT IS VISIBLE. A live football score is worth re-fetching
 *     every ninety seconds; the same request for a module facing away from the
 *     user is pure waste. Polling follows attention.
 */

import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

import type { ModuleId } from '@/config/modules';
import { REFRESH_INTERVAL } from '@/config/sources';
import type { DataEnvelope, DataStatus } from '@/core/data/types';

type Envelope = DataEnvelope<unknown>;

const blank = (): Envelope => ({
  status: 'idle',
  data: null,
  source: '',
  fetchedAt: 0,
});

/** Modules served by an HTTP route. `system`, `music` and `ai` are local. */
const REMOTE: Partial<Record<ModuleId, string>> = {
  weather: 'weather',
  stocks: 'stocks',
  projects: 'projects',
  sports: 'sports',
  news: 'news',
  calendar: 'calendar',
  instagram: 'instagram',
};

interface DataState {
  modules: Record<string, Envelope>;
  /** Coordinates from geolocation, once granted. */
  coords: { latitude: number; longitude: number } | null;

  get: (id: ModuleId) => Envelope;
  set: (id: ModuleId, patch: Partial<Envelope>) => void;
  setCoords: (lat: number, lon: number) => void;

  /** Fetch now if stale. Returns immediately when data is still fresh. */
  refresh: (id: ModuleId, force?: boolean) => Promise<void>;
}

/** In-flight guards, outside React so concurrent callers coalesce. */
const inFlight = new Map<string, Promise<void>>();

export const useDataStore = create<DataState>()(
  subscribeWithSelector((set, get) => ({
    modules: {},
    coords: null,

    get: (id) => get().modules[id] ?? blank(),

    set: (id, patch) =>
      set((s) => ({
        modules: { ...s.modules, [id]: { ...(s.modules[id] ?? blank()), ...patch } },
      })),

    setCoords: (latitude, longitude) => set({ coords: { latitude, longitude } }),

    refresh: async (id, force = false) => {
      const route = REMOTE[id];
      if (!route) return;

      const existing = get().modules[id] ?? blank();
      const ttl = (REFRESH_INTERVAL[id as keyof typeof REFRESH_INTERVAL] ?? 300) * 1000;

      if (!force && existing.status === 'ready' && Date.now() - existing.fetchedAt < ttl) return;
      // `unconfigured` is a stable answer, not a transient failure. Re-asking
      // every interval would spam the log with the same setup hint forever.
      if (!force && existing.status === 'unconfigured') return;

      const pending = inFlight.get(id);
      if (pending) return pending;

      const run = (async () => {
        get().set(id, { status: existing.data ? 'ready' : 'loading' });

        try {
          const coords = get().coords;
          const query =
            id === 'weather' && coords
              ? `?lat=${coords.latitude.toFixed(4)}&lon=${coords.longitude.toFixed(4)}`
              : '';

          const res = await fetch(`/api/data/${route}${query}`, { cache: 'no-store' });
          const body = (await res.json()) as Envelope;

          get().set(id, {
            status: (body.status ?? 'error') as DataStatus,
            data: body.data ?? null,
            source: body.source ?? '',
            fetchedAt: body.fetchedAt ?? Date.now(),
            error: body.error,
            setupHint: body.setupHint,
          });
        } catch (err) {
          get().set(id, {
            status: 'error',
            error: (err as Error).message,
            fetchedAt: Date.now(),
          });
        } finally {
          inFlight.delete(id);
        }
      })();

      inFlight.set(id, run);
      return run;
    },
  })),
);

/* ------------------------------------------------------------------ */
/* Geolocation                                                         */
/* ------------------------------------------------------------------ */

/**
 * Ask once, never block.
 *
 * Weather renders against the configured default immediately and upgrades to
 * real coordinates if and when permission is granted — the module is never
 * gated behind a permission dialog.
 */
export const requestLocation = () => {
  if (typeof navigator === 'undefined' || !navigator.geolocation) return;

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      useDataStore.getState().setCoords(pos.coords.latitude, pos.coords.longitude);
      void useDataStore.getState().refresh('weather', true);
    },
    () => {
      /* denied — the default location stands */
    },
    { enableHighAccuracy: false, timeout: 8000, maximumAge: 600_000 },
  );
};
