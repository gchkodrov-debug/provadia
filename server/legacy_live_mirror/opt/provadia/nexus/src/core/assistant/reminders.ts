/**
 * NEXUS — Reminders
 *
 * NEXUS's own reminders, on every platform: "remind me to call the bank at
 * four" is stored here and fired by NEXUS itself — spoken aloud, shown on
 * screen and sent as a system notification — rather than handed to an app that
 * exists only on macOS. Repeating reminders reschedule themselves.
 *
 * They fire while NEXUS is open. That is the point of Assistant mode: light
 * enough to leave running all day.
 */

export type Repeat = 'daily' | 'weekdays' | 'weekly' | null;

export interface Reminder {
  id: string;
  text: string;
  /** ISO 8601 with offset — when it is next due. */
  due: string;
  repeat: Repeat;
  createdAt: number;
  /** When it last fired (epoch ms), for the "missed while closed" check. */
  firedAt?: number;
  done?: boolean;
}

export const MAX_REMINDERS = 200;

/** The next occurrence after `from` for a repeating reminder. */
export const nextOccurrence = (due: Date, repeat: Repeat, from = new Date()): Date | null => {
  if (!repeat) return null;
  const next = new Date(due);
  const step = () => {
    if (repeat === 'weekly') next.setDate(next.getDate() + 7);
    else next.setDate(next.getDate() + 1);
    if (repeat === 'weekdays') {
      while (next.getDay() === 0 || next.getDay() === 6) next.setDate(next.getDate() + 1);
    }
  };
  step();
  while (next <= from) step();
  return next;
};

/** "in 5 minutes", "today at 4:00 PM", "Tue at 9:00 AM" — for speech and the list. */
export const describeDue = (due: Date, now = new Date()): string => {
  const ms = due.getTime() - now.getTime();
  const time = due.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  if (ms < 0) return `overdue since ${time}`;
  if (ms < 60 * 60_000) return `in ${Math.max(1, Math.round(ms / 60_000))} minutes`;
  const sameDay = due.toDateString() === now.toDateString();
  if (sameDay) return `today at ${time}`;
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  if (due.toDateString() === tomorrow.toDateString()) return `tomorrow at ${time}`;
  return `${due.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })} at ${time}`;
};

const NUMBER_WORDS: Record<string, number> = {
  a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, forty: 40, 'forty-five': 45, fifty: 50, sixty: 60, ninety: 90,
};

/**
 * Minutes from now, when what was said is relative: "in 10 minutes",
 * "in two hours", "in an hour and a half", "in half an hour", "in 1 hr 20 min".
 * Null for anything else ("at 4", "tomorrow morning"). Models — small local
 * ones especially — get date arithmetic wrong; the words don't.
 */
export const relativeMinutes = (said: string): number | null => {
  const t = said.toLowerCase();
  if (/\bin\s+(a\s+)?half\s+(an\s+)?hour\b/.test(t)) return 30;
  const m = /\bin\s+(\d+(?:\.\d+)?|[a-z-]+)\s*(minutes?|mins?|m\b|hours?|hrs?|h\b)(?:\s*(?:and\s+)?(?:(a\s+half)|(\d+)\s*(?:minutes?|mins?|m\b)))?/.exec(t);
  if (!m) return null;
  const n = /^\d/.test(m[1]) ? Number(m[1]) : NUMBER_WORDS[m[1]];
  if (!n || !Number.isFinite(n)) return null;
  const hours = /^h/.test(m[2]);
  let minutes = hours ? n * 60 : n;
  if (m[3]) minutes += hours ? 30 : 0;
  if (m[4]) minutes += Number(m[4]);
  return minutes > 0 && minutes <= 7 * 24 * 60 ? Math.round(minutes) : null;
};
