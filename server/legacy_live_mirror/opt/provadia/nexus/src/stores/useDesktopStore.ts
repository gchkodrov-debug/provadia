'use client';

/**
 * NEXUS — Desktop Store
 *
 * Tracks whether the local bridge is available and what is installed on the
 * machine.
 *
 * The app list matters more than it looks. Without it the model guesses at app
 * names — it will confidently call `launch_application("Visual Studio Code")`
 * on a machine that only has Cursor, get a 404, apologise, and try again. Giving
 * it the real inventory turns a two-round failure into a one-round success, and
 * lets it say "you don't have Slack installed" instead of "I couldn't open
 * Slack".
 */

import { create } from 'zustand';

export type BridgeStatus = 'unknown' | 'checking' | 'ready' | 'disabled' | 'error';

export interface DesktopApp {
  name: string;
  system: boolean;
}

interface DesktopState {
  status: BridgeStatus;
  apps: DesktopApp[];
  /** `darwin` or `win32`, once the bridge has answered. */
  platform: string | null;
  /** Why the bridge is unavailable, when it is. */
  reason: string | null;
  probe: () => Promise<void>;
}

export const useDesktopStore = create<DesktopState>((set, get) => ({
  status: 'unknown',
  apps: [],
  platform: null,
  reason: null,

  probe: async () => {
    if (get().status === 'checking') return;
    set({ status: 'checking' });

    try {
      const res = await fetch('/api/system/apps', { cache: 'no-store' });
      const json = (await res.json()) as {
        ok: boolean;
        apps?: DesktopApp[];
        platform?: string;
        error?: string;
      };

      if (json.ok && json.apps) {
        set({ status: 'ready', apps: json.apps, platform: json.platform ?? null, reason: null });
        return;
      }

      // 503 is the deliberate "not switched on" case, not a fault.
      set({
        status: res.status === 503 ? 'disabled' : 'error',
        apps: [],
        reason: json.error ?? `Bridge returned ${res.status}`,
      });
    } catch (err) {
      set({ status: 'error', apps: [], reason: (err as Error).message });
    }
  },
}));

/**
 * The app inventory, trimmed for the model's context window.
 *
 * User applications only, and capped: a machine with 200 apps would otherwise
 * spend a thousand tokens listing font utilities. System apps are omitted
 * because the model can already assume Mail, Safari, Notes and friends exist on
 * every Mac.
 */
export const INVENTORY_LIMIT = 60;

export const appInventory = (apps: DesktopApp[], limit = INVENTORY_LIMIT): string[] =>
  apps
    .filter((a) => !a.system)
    .slice(0, limit)
    .map((a) => a.name);

/**
 * How many user apps `appInventory` left out. The model must know the list is
 * partial: told "anything not listed is not installed", it refused Spotify and
 * WhatsApp on a PC whose 61st app alphabetically was "Recovery Drive".
 */
export const appInventoryOverflow = (apps: DesktopApp[], limit = INVENTORY_LIMIT): number =>
  Math.max(0, apps.filter((a) => !a.system).length - limit);
