/**
 * NEXUS — Personal-assistant commands
 *
 * The tools that make NEXUS a personal assistant rather than a room you talk
 * to: what it remembers, the people you message, reminders it fires itself, a
 * daily briefing, routines, and doing specific things inside apps — sending a
 * WhatsApp message, playing a particular song.
 *
 * Kept apart from the CommandRouter (which drives the spatial interface); the
 * router hands anything it does not recognise to `executeAssistantCommand`.
 */

import { turnUtterance } from './turn';
import { getAudioEngine } from '@/core/audio/AudioEngine';
import { describeContact, relevantFacts } from '@/core/assistant/recall';
import { describeDue, relativeMinutes } from '@/core/assistant/reminders';
import { BRIEFING_INSTRUCTION, collectBriefing } from '@/core/assistant/briefing';
import type { ControlResult } from '@/config/desktop';
import { live } from '@/stores/liveState';
import { preferences } from '@/stores/preferences';
import { useAssistantDataStore } from '@/stores/useAssistantDataStore';
import { useAssistantStore } from '@/stores/useAssistantStore';
import { usePendingStore, type PendingAction } from '@/stores/usePendingStore';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { useSystemStore } from '@/stores/useSystemStore';
import type { CommandResult } from './types';

const fail = (summary: string, extra: Record<string, unknown> = {}): CommandResult => ({
  summary,
  ok: false,
  data: { ok: false, error: summary, ...extra },
});

const ok = (summary: string, data: Record<string, unknown> = {}): CommandResult => ({
  summary,
  ok: true,
  data: { ok: true, ...data },
});

const bridge = async (path: string, body: Record<string, unknown>): Promise<ControlResult & Record<string, unknown>> => {
  try {
    const res = await fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    const json = (await res.json().catch(() => null)) as (ControlResult & Record<string, unknown>) | null;
    if (json && typeof json.ok === 'boolean') return json;
    return { ok: false, summary: `Desktop bridge returned ${res.status}` };
  } catch (err) {
    return { ok: false, summary: (err as Error).message || 'Desktop bridge unreachable' };
  }
};

const log = (channel: string, message: string, level: 'info' | 'ok' | 'warn' | 'gesture' = 'gesture') =>
  useSystemStore.getState().pushLog(channel, message.slice(0, 64), level);

/** Send a staged message for real — from the Send button or a confirmed tool call. */
/** "Deep_Work", "deep-work" and "deep work" are the same routine. */
const routineKey = (name: string) =>
  name
    .toLowerCase()
    .replace(/\broutine\b/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

export const executePending = async (p: PendingAction): Promise<CommandResult> => {
  usePendingStore.getState().clear();
  const r = await bridge('/api/system/message', { app: p.app, to: p.to, text: p.text, mode: 'send' });
  log('DESKTOP', `${r.state === 'sent' ? 'SENT' : 'DRAFT'} · ${p.app.toUpperCase()} · ${p.recipient}`, r.ok ? 'ok' : 'warn');
  if (r.ok) {
    getAudioEngine().play('select');
    useAssistantStore.getState().pushAction(r.summary);
  }
  return r.ok ? ok(r.summary, { state: r.state }) : fail(r.summary);
};

const sameMessage = (p: PendingAction, app: string, to: string, text: string) =>
  p.app === app && p.to.toLowerCase() === to.toLowerCase() && p.text.trim() === text.trim();

export const executeAssistantCommand = async (
  name: string,
  args: Record<string, unknown>,
): Promise<CommandResult | null> => {
  const data = useAssistantDataStore.getState();

  switch (name) {
    /* ---------------- Recall ---------------- */
    case 'remember': {
      const fact = String(args.fact ?? '').trim();
      if (!fact) return fail('Nothing to remember.');
      const r = await data.remember(fact, args.pinned === true);
      if (!r.ok) return fail(r.error ?? 'Could not remember that.');
      log('MEMORY', `REMEMBERED · ${fact}`, 'ok');
      return ok(`Remembered: ${fact}`, { note: 'Acknowledge in a few words — do not repeat the fact back at length.' });
    }

    case 'forget': {
      const query = String(args.query ?? '').trim();
      if (!query) return fail('Forget what?');
      const r = await data.forget({ query });
      if (!r.ok) return fail(r.error ?? 'Could not forget that.');
      return r.removed?.length
        ? ok(`Forgot ${r.removed.length} thing${r.removed.length > 1 ? 's' : ''}`, { removed: r.removed })
        : fail(`I had nothing saved about "${query}".`);
    }

    case 'save_contact': {
      const nameArg = String(args.name ?? '').trim();
      if (!nameArg) return fail('A contact needs a name.');
      const aliases = Array.isArray(args.aliases) ? (args.aliases as unknown[]).map(String) : undefined;
      const r = await data.saveContact({
        name: nameArg,
        phone: typeof args.phone === 'string' ? args.phone : undefined,
        email: typeof args.email === 'string' ? args.email : undefined,
        aliases,
      });
      if (!r.ok) return fail(r.error ?? 'Could not save the contact.');
      log('MEMORY', `CONTACT · ${nameArg}`, 'ok');
      return ok(`Saved ${nameArg} to contacts`);
    }

    /* ---------------- Reminders ---------------- */
    case 'set_reminder': {
      const text = String(args.text ?? '').trim();
      // Relative times are computed here, not by the model: "in N minutes" from
      // the tool's in_minutes, or from the user's own words — which win over a
      // model's clock arithmetic (small local models are often hours out).
      const said = relativeMinutes(turnUtterance());
      const inMinutes = Number(args.in_minutes);
      const relative = said ?? (Number.isFinite(inMinutes) && inMinutes > 0 ? inMinutes : null);
      const when = relative !== null ? new Date(Date.now() + relative * 60_000) : new Date(String(args.due ?? '').trim());
      if (!text || Number.isNaN(when.getTime())) return fail('A reminder needs what and when — a time, or minutes from now.');
      if (when.getTime() < Date.now() - 60_000) return fail(`That time (${when.toLocaleString()}) has already passed.`);
      const repeat = ['daily', 'weekdays', 'weekly'].includes(String(args.repeat)) ? (args.repeat as 'daily') : null;
      const r = await data.addReminder({ text, due: when.toISOString(), repeat });
      if (!r.ok) return fail(r.error ?? 'Could not set the reminder.');
      // Ask once for system notifications; harmless if already decided.
      if (typeof Notification !== 'undefined' && Notification.permission === 'default') void Notification.requestPermission();
      const human = describeDue(when);
      log('REMIND', `SET · ${text} · ${human}`, 'ok');
      return ok(`Reminder set ${human}: ${text}`, { when: human, repeat });
    }

    case 'list_reminders': {
      const list = data.reminders.slice(0, 12).map((r) => ({
        text: r.text,
        when: describeDue(new Date(r.due)),
        repeat: r.repeat ?? undefined,
      }));
      return ok(list.length ? `${list.length} reminders` : 'No reminders', { reminders: list });
    }

    case 'cancel_reminder': {
      const query = String(args.query ?? '').trim();
      if (!query) return fail('Cancel which reminder?');
      const r = await data.cancelReminder({ query });
      return r.cancelled ? ok(`Cancelled: ${r.cancelled}`) : fail(`No reminder matches "${query}".`);
    }

    /* ---------------- Briefing ---------------- */
    case 'daily_briefing': {
      const sections = useSettingsStore.getState().settings.assistant.briefingSections;
      log('COGNITION', 'BRIEFING · collecting', 'info');
      const collected = await collectBriefing(sections);
      try {
        window.localStorage.setItem('nexus.briefing.last', new Date().toDateString());
      } catch {
        /* private mode */
      }
      return ok('Briefing collected', { briefing: collected, instruction: BRIEFING_INSTRUCTION });
    }

    /* ---------------- Messaging ---------------- */
    case 'send_message': {
      const app = args.app === 'imessage' ? 'imessage' : 'whatsapp';
      const to = String(args.to ?? '').trim();
      const text = String(args.text ?? '').trim();
      if (!to || !text) return fail('send_message needs who it goes to and what it says.');

      const pending = usePendingStore.getState().live();
      if (args.confirmed === true) {
        // Only a staged message, confirmed in a LATER user turn, is sent.
        if (pending && sameMessage(pending, app, to, text) && usePendingStore.getState().userTurns > pending.stagedTurn) {
          return executePending(pending);
        }
        return fail('That message has not been confirmed by the user yet. Stage it (without confirmed) and ask first.');
      }

      const r = await bridge('/api/system/message', { app, to, text, mode: 'resolve' });
      if (!r.ok) {
        return fail(r.summary, Array.isArray(r.ambiguous) ? { ambiguous: r.ambiguous } : {});
      }
      const staged = usePendingStore.getState().stage({
        kind: 'message',
        app,
        to,
        text,
        recipient: String(r.recipient ?? to),
      });
      getAudioEngine().play('hover');
      log('DESKTOP', `STAGED · ${app.toUpperCase()} · ${staged.recipient}`, 'info');
      return ok(`Ready to send to ${staged.recipient}`, {
        needs_confirmation: true,
        recipient: staged.recipient,
        note: 'NOT SENT YET. It is shown on screen. Read it back in one short sentence and ask "Send it?". Only after the user says yes, call send_message again with the same app, to and text and confirmed: true.',
      });
    }

    /* ---------------- Music ---------------- */
    case 'play_music': {
      const query = String(args.query ?? '').trim();
      if (!query) return fail('What should I play?');
      const r = await bridge('/api/system/music', {
        query,
        kind: typeof args.kind === 'string' ? args.kind : 'any',
        app: typeof args.app === 'string' ? args.app : 'spotify',
      });
      log('DESKTOP', `MUSIC · ${r.summary}`, r.ok ? 'ok' : 'warn');
      if (r.ok) live.pulse.strength = 0.4;
      return r.ok ? ok(r.summary, { playing: r.title }) : fail(r.summary);
    }

    /* ---------------- Routines ---------------- */
    case 'save_routine': {
      const rname = String(args.name ?? '').trim();
      const steps = Array.isArray(args.steps) ? (args.steps as unknown[]).map(String).map((s) => s.trim()).filter(Boolean) : [];
      if (!rname || !steps.length) return fail('A routine needs a name and at least one step.');
      const current = useSettingsStore.getState().settings.routines.filter((r) => routineKey(r.name) !== routineKey(rname));
      const res = await useSettingsStore.getState().save({
        settings: { routines: [...current, { id: `r-${Date.now().toString(36)}`, name: rname, steps }] },
      });
      if (!res.ok) return fail(res.error ?? 'Could not save the routine.');
      log('ROUTINE', `SAVED · ${rname} · ${steps.length} steps`, 'ok');
      return ok(`Saved the ${rname} routine`, { steps });
    }

    case 'run_routine': {
      const rname = routineKey(String(args.name ?? ''));
      const routines = useSettingsStore.getState().settings.routines;
      const routine =
        routines.find((r) => routineKey(r.name) === rname) ??
        (rname ? routines.find((r) => routineKey(r.name).includes(rname) || rname.includes(routineKey(r.name))) : undefined);
      if (!routine) {
        return fail(`No routine called "${args.name}". Known: ${routines.map((r) => r.name).join(', ') || 'none yet'}.`);
      }
      log('ROUTINE', `RUN · ${routine.name}`, 'gesture');
      return ok(`Running ${routine.name}`, {
        steps: routine.steps,
        note: 'Carry out each step now, in order, with your tools — several calls at once is fine. Then confirm in one short sentence. Messages in a routine still need confirmation.',
      });
    }

    case 'delete_routine': {
      const rname = routineKey(String(args.name ?? ''));
      const routines = useSettingsStore.getState().settings.routines;
      const keep = routines.filter((r) => routineKey(r.name) !== rname);
      if (keep.length === routines.length) return fail(`No routine called "${args.name}".`);
      await useSettingsStore.getState().save({ settings: { routines: keep } });
      return ok(`Deleted the ${args.name} routine`);
    }

    /* ---------------- Mode ---------------- */
    case 'set_app_mode': {
      const mode = args.mode === 'assistant' ? 'assistant' : 'immersive';
      preferences.app.mode = mode;
      log('SYSTEM', `MODE · ${mode.toUpperCase()}`, 'ok');
      return ok(mode === 'assistant' ? 'Switched to Assistant mode' : 'Switched to Immersive mode');
    }

    default:
      return null;
  }
};

/* ------------------------------------------------------------------ */
/* Context for the model                                               */
/* ------------------------------------------------------------------ */

/** The personal-assistant part of the per-turn context. Numbers never included. */
export const assistantContext = (utterance: string) => {
  const d = useAssistantDataStore.getState();
  const s = useSettingsStore.getState().settings;
  const pending = usePendingStore.getState().live();
  const now = new Date();
  return {
    facts: relevantFacts(d.facts, utterance).map((f) => f.text),
    contacts: d.contacts.slice(0, 40).map(describeContact),
    reminders: d.reminders.slice(0, 6).map((r) => `${r.text} — ${describeDue(new Date(r.due), now)}${r.repeat ? ` (${r.repeat})` : ''}`),
    routines: s.routines.map((r) => r.name),
    pending: pending ? `A ${pending.app} message to ${pending.recipient} is staged, waiting for the user's yes: "${pending.text}"` : undefined,
    appMode: preferences.app.mode,
  };
};
