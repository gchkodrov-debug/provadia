'use client';

/**
 * NEXUS — Settings Store
 *
 * The browser's copy of what the setup screen edits. Loaded once at boot from
 * `/api/settings`; every save goes back through the same route, which returns
 * the authoritative result — the store never assumes a write succeeded.
 *
 * Secrets are write-only from here. The store holds their *status* (set or
 * not, last four characters) and never a value.
 */

import { create } from 'zustand';

import type { ModuleId } from '@/config/modules';
import {
  DEFAULT_SETTINGS,
  type HostPlatform,
  type NexusSettings,
  type SecretKey,
  type SecretMap,
} from '@/config/settings';
import { useDataStore } from './useDataStore';
import { useDesktopStore } from './useDesktopStore';

type DeepPartial<T> = { [K in keyof T]?: T[K] extends (infer U)[] ? U[] : T[K] extends object ? DeepPartial<T[K]> : T[K] };

export interface TestResult {
  ok: boolean;
  message: string;
  detail?: unknown;
}

interface SettingsState {
  loaded: boolean;
  settings: NexusSettings;
  secrets: SecretMap | null;
  platform: HostPlatform;
  /** False on a hosted deployment, or when the page is not on this machine. */
  writable: boolean;
  /** No settings file existed when NEXUS loaded. */
  firstRun: boolean;
  /** The setup screen is open, and how. */
  open: false | 'wizard' | 'settings';
  /** Section to show when opened as settings. */
  section: string | null;

  load: () => Promise<void>;
  save: (patch: { settings?: DeepPartial<NexusSettings>; secrets?: Partial<Record<SecretKey, string>> }) => Promise<{ ok: boolean; error?: string }>;
  test: (kind: string, payload?: { value?: string; extra?: string; symbols?: string[] }) => Promise<TestResult>;
  openSetup: (mode: 'wizard' | 'settings', section?: string) => void;
  closeSetup: () => void;
}

/** Which modules a change to each settings branch affects. */
const AFFECTS: Record<string, ModuleId[]> = {
  markets: ['stocks'],
  location: ['weather'],
  units: ['weather'],
  news: ['news'],
  sports: ['sports'],
  projects: ['projects'],
};
const SECRET_AFFECTS: Partial<Record<SecretKey, ModuleId[]>> = {
  CALENDAR_ICS_URL: ['calendar'],
  INSTAGRAM_ACCESS_TOKEN: ['instagram'],
  INSTAGRAM_USER_ID: ['instagram'],
  GITHUB_TOKEN: ['projects'],
};

const applySnapshot = (json: Record<string, unknown>) => ({
  settings: (json.settings as NexusSettings) ?? DEFAULT_SETTINGS,
  secrets: (json.secrets as SecretMap | null) ?? null,
  platform: (json.platform as HostPlatform) ?? 'other',
  writable: !!json.writable,
});

export const useSettingsStore = create<SettingsState>((set, get) => ({
  loaded: false,
  settings: DEFAULT_SETTINGS,
  secrets: null,
  platform: 'other',
  writable: false,
  firstRun: false,
  open: false,
  section: null,

  load: async () => {
    try {
      const res = await fetch('/api/settings', { cache: 'no-store' });
      const json = (await res.json()) as Record<string, unknown>;
      set({ ...applySnapshot(json), firstRun: !!json.firstRun, loaded: true });
    } catch {
      // No settings API (static export, network fault): NEXUS still runs on defaults.
      set({ loaded: true });
    }
  },

  save: async (patch) => {
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const json = (await res.json()) as Record<string, unknown>;
      if (!json.ok) return { ok: false, error: String(json.error ?? `Save failed (${res.status})`) };
      set(applySnapshot(json));

      /* Re-fetch only what the change touched. */
      const touched = new Set<ModuleId>();
      for (const branch of Object.keys(patch.settings ?? {})) AFFECTS[branch]?.forEach((m) => touched.add(m));
      for (const key of Object.keys(patch.secrets ?? {}) as SecretKey[]) SECRET_AFFECTS[key]?.forEach((m) => touched.add(m));
      for (const id of touched) void useDataStore.getState().refresh(id, true);
      if (patch.secrets && 'NEXUS_DESKTOP_BRIDGE' in patch.secrets) void useDesktopStore.getState().probe();

      return { ok: true };
    } catch (err) {
      return { ok: false, error: (err as Error).message };
    }
  },

  test: async (kind, payload = {}) => {
    try {
      const res = await fetch('/api/settings/test', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ kind, ...payload }),
      });
      return (await res.json()) as TestResult;
    } catch (err) {
      return { ok: false, message: (err as Error).message };
    }
  },

  openSetup: (mode, section) => set({ open: mode, section: section ?? null }),
  closeSetup: () => set({ open: false, section: null }),
}));

/** The GitHub handle that "my repos" and "my github" point at. */
export const githubUser = () => useSettingsStore.getState().settings.projects.githubUser;
