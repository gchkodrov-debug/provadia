'use client';

/**
 * NEXUS — User Preferences
 *
 * Valtio rather than Zustand here, deliberately.
 *
 * Preferences are a small, deeply-nested, mutable settings object that many
 * unrelated components read a single leaf of. Valtio's proxy gives us
 * fine-grained subscriptions for free — a component that reads only
 * `prefs.audio.volume` does not re-render when `prefs.hud.visible` changes,
 * without writing a single selector.
 *
 * (Zustand remains the right tool for the system and interaction stores, which
 * are flat, action-driven and benefit from explicit reducers.)
 */

import { proxy, subscribe } from 'valtio';

export interface Preferences {
  app: {
    /**
     * IMMERSIVE — the full spatial environment: the ring, the worlds, the
     *             human form. Needs a GPU and a few hundred megabytes.
     * ASSISTANT — NEXUS as a personal assistant and nothing else: voice,
     *             conversation, briefings, reminders, app control, in a quiet
     *             2-D panel with no 3-D engine loaded at all. Light enough to
     *             leave open all day.
     */
    mode: 'immersive' | 'assistant';
    /**
     * How hard the renderer may work.
     *  MAX       — 60 fps always.
     *  BALANCED  — 60 fps while anything moves, easing to 30 and then 20 fps
     *              when the room is still.
     *  SAVER     — 30 fps while active, 12 fps when still, lowest quality tier.
     */
    power: 'max' | 'balanced' | 'saver';
  };
  hud: {
    visible: boolean;
    indexOpen: boolean;
  };
  audio: {
    volume: number;
    /**
     * STUDIO  — Gemini TTS. Markedly better voice, but the API is
     *           request/response with a measured ~3.4s floor per sentence.
     * INSTANT — the browser's built-in synthesiser. Lower fidelity, but it
     *           starts speaking in ~150ms, which is what makes an exchange
     *           feel like a conversation rather than a transaction.
     *
     * Surfaced to the user because there is no objectively right answer here:
     * it is a fidelity-versus-latency trade and it depends on the task.
     */
    voiceMode: 'studio' | 'instant';
    /** The ambient sound bed. Never plays in Assistant mode or on the Saver profile. */
    ambient: boolean;
  };
  motion: {
    /**
     * Ambient life, off by default.
     *
     * The environment used to breathe constantly: every card drifting on its
     * own noise stream, the camera floating on a second. That reads beautifully
     * in a flythrough and badly in use — objects you are trying to read or grab
     * should not be moving under you, and the two noise fields compounded into
     * apparent drift that no input had asked for.
     *
     * So idle motion is now opt-in and everything that remains is *caused*:
     * the ring turns when you slide, cards lift when you reach for them, the
     * camera pushes in when the assistant takes you somewhere.
     */
    cardFloat: boolean;
    /** User override for camera drift, independent of the OS setting. */
    cameraDrift: boolean;
  };
  quality: {
    /** null = adaptive */
    override: null | 'ultra' | 'high' | 'balanced' | 'efficient';
  };
  browser: {
    /**
     * Open links in a dedicated window rather than a tab. On by default.
     *
     * NEXUS occupies a screen of its own. Dropping a reference page into a
     * background tab of the window it was requested from means you have to go
     * and find it, which defeats the point of asking.
     */
    newWindow: boolean;
    /** Which display those windows land on. 'auto' prefers a second screen. */
    screen: 'auto' | 'secondary' | 'main';
  };
}

/* Bumped to v2 when ambient motion became opt-out.
   `load()` merges stored values over defaults, so anyone with a v1 blob would
   have kept `cameraDrift: true` and silently never received the new stable
   default. A new key is the honest migration: the changed default is the whole
   point of the change. */
const STORAGE_KEY = 'nexus.preferences.v2';

const defaults: Preferences = {
  app: { mode: 'immersive', power: 'balanced' },
  hud: { visible: true, indexOpen: false },
  audio: { volume: 0.55, voiceMode: 'instant', ambient: true },
  motion: { cardFloat: false, cameraDrift: false },
  quality: { override: null },
  browser: { newWindow: true, screen: 'auto' },
};

const load = (): Preferences => {
  if (typeof window === 'undefined') return structuredClone(defaults);
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaults);
    const parsed = JSON.parse(raw) as Partial<Preferences>;
    return {
      app: { ...defaults.app, ...parsed.app },
      hud: { ...defaults.hud, ...parsed.hud },
      audio: { ...defaults.audio, ...parsed.audio },
      motion: { ...defaults.motion, ...parsed.motion },
      quality: { ...defaults.quality, ...parsed.quality },
      browser: { ...defaults.browser, ...parsed.browser },
    };
  } catch {
    return structuredClone(defaults);
  }
};

export const preferences = proxy<Preferences>(load());

/** Persist, debounced — settings changes are user-paced, not frame-paced. */
if (typeof window !== 'undefined') {
  let timer = 0;
  subscribe(preferences, () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
      } catch {
        /* private mode / quota — preferences simply do not persist */
      }
    }, 400);
  });
}

export const toggleHud = () => {
  preferences.hud.visible = !preferences.hud.visible;
};

export const toggleModuleIndex = () => {
  preferences.hud.indexOpen = !preferences.hud.indexOpen;
};

export const toggleVoiceMode = () => {
  preferences.audio.voiceMode = preferences.audio.voiceMode === 'studio' ? 'instant' : 'studio';
};
