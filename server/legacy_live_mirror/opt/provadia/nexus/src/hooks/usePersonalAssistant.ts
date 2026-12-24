'use client';

/**
 * NEXUS — Personal-assistant clocks
 *
 * Two things that happen without being asked:
 *
 *  REMINDERS  Checked every fifteen seconds. A due reminder is spoken, shown
 *             on screen with Done / Snooze, and sent as a system notification
 *             (if allowed). One that came due while NEXUS was closed fires the
 *             moment it opens, marked as missed.
 *
 *  BRIEFING   Once a day, at or after the time set in Setup → Assistant, the
 *             daily briefing — but only when NEXUS is not in the middle of a
 *             conversation, and never twice in a day.
 */

import { useEffect, useRef } from 'react';

import { getAudioEngine } from '@/core/audio/AudioEngine';
import type { Reminder } from '@/core/assistant/reminders';
import { useAssistantDataStore } from '@/stores/useAssistantDataStore';
import { useAssistantStore } from '@/stores/useAssistantStore';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { useSystemStore } from '@/stores/useSystemStore';

const REMINDER_TICK_MS = 5_000;
/** Re-read reminders from disk — another tab, window or the setup screen may have changed them. */
const RESYNC_MS = 2 * 60_000;
const BRIEFING_TICK_MS = 60_000;
/** Older than this when NEXUS opens, a reminder is reported as missed. */
const MISSED_AFTER_MS = 5 * 60_000;

interface Handles {
  say: (text: string) => void;
  submit: (text: string) => Promise<void> | void;
}

/**
 * With NEXUS open in more than one tab, only the first to see a reminder
 * announces it. Tabs share localStorage, so the first to write the claim wins;
 * claims older than a day are swept.
 */
const CLAIM_PREFIX = 'nexus.reminder.claimed.';
const claim = (key: string): boolean => {
  try {
    const k = CLAIM_PREFIX + key;
    if (window.localStorage.getItem(k)) return false;
    window.localStorage.setItem(k, String(Date.now()));
    return true;
  } catch {
    return true; // storage unavailable: this tab is the only one that can know
  }
};
const sweepClaims = () => {
  try {
    const cutoff = Date.now() - 24 * 60 * 60_000;
    for (let i = window.localStorage.length - 1; i >= 0; i--) {
      const k = window.localStorage.key(i);
      if (k?.startsWith(CLAIM_PREFIX) && Number(window.localStorage.getItem(k)) < cutoff) window.localStorage.removeItem(k);
    }
  } catch {
    /* private mode */
  }
};

export function usePersonalAssistant(enabled: boolean, handles: Handles) {
  const ref = useRef(handles);
  ref.current = handles;

  /* ---- Reminders ---- */
  useEffect(() => {
    if (!enabled) return;
    /** Ids fired this session — the server write may lag a tick behind. */
    const fired = new Set<string>();

    const fire = (r: Reminder, missed: boolean) => {
      const data = useAssistantDataStore.getState();
      data.showFiring(r);
      void data.markFired(r.id);
      getAudioEngine().play('acquire');
      ref.current.say(missed ? `You missed a reminder: ${r.text}.` : `Reminder: ${r.text}.`);
      useSystemStore.getState().pushLog('REMIND', `${missed ? 'MISSED' : 'DUE'} · ${r.text}`.slice(0, 64), 'warn');

      const notify = useSettingsStore.getState().settings.assistant.notify;
      if (notify && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        try {
          new Notification('NEXUS', { body: r.text, tag: `nexus-${r.id}`, silent: false });
        } catch {
          /* some browsers only allow notifications from a service worker */
        }
      }
    };

    const tick = () => {
      const now = Date.now();
      for (const r of useAssistantDataStore.getState().reminders) {
        if (r.done || fired.has(`${r.id}@${r.due}`)) continue;
        const due = Date.parse(r.due);
        if (due > now) continue;
        fired.add(`${r.id}@${r.due}`);
        if (claim(`${r.id}@${r.due}`)) fire(r, now - due > MISSED_AFTER_MS);
      }
    };

    const resync = () => {
      if (document.visibilityState === 'visible') void useAssistantDataStore.getState().load();
    };

    sweepClaims();
    tick();
    const t = window.setInterval(tick, REMINDER_TICK_MS);
    const r = window.setInterval(resync, RESYNC_MS);
    window.addEventListener('focus', resync);
    document.addEventListener('visibilitychange', resync);
    return () => {
      window.clearInterval(t);
      window.clearInterval(r);
      window.removeEventListener('focus', resync);
      document.removeEventListener('visibilitychange', resync);
    };
  }, [enabled]);

  /* ---- Daily briefing ---- */
  useEffect(() => {
    if (!enabled) return;
    const tick = () => {
      const { briefingTime } = useSettingsStore.getState().settings.assistant;
      if (!briefingTime) return;
      const [h, m] = briefingTime.split(':').map(Number);
      const now = new Date();
      const at = new Date(now);
      at.setHours(h, m, 0, 0);
      if (now < at) return;
      // Not after midday-plus: a briefing at 9 p.m. is no longer a morning briefing.
      if (now.getTime() - at.getTime() > 6 * 60 * 60_000) return;

      let last = '';
      try {
        last = window.localStorage.getItem('nexus.briefing.last') ?? '';
      } catch {
        /* private mode */
      }
      if (last === now.toDateString()) return;

      const status = useAssistantStore.getState().status;
      if (status === 'thinking' || status === 'streaming' || status === 'speaking') return;

      try {
        window.localStorage.setItem('nexus.briefing.last', now.toDateString());
      } catch {
        /* private mode */
      }
      useSystemStore.getState().pushLog('COGNITION', 'BRIEFING · scheduled', 'info');
      void ref.current.submit('Give me my daily briefing.');
    };
    // First check a little after entering, once data has had a moment to load.
    const first = window.setTimeout(tick, 8000);
    const t = window.setInterval(tick, BRIEFING_TICK_MS);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(t);
    };
  }, [enabled]);
}
