/**
 * NEXUS — explicit personal commands, understood without a model
 *
 * "Remember that I prefer tea." "Remind me in ten minutes to stretch."
 * These are unambiguous, and the answer is the same whichever brain is in
 * use — but a small local model will sometimes chat about them instead of
 * acting (measured: qwen3.5:2b called `remember` for 1 request in 5). So the
 * clear-cut forms are handled here, instantly, on every engine. Anything not
 * clearly one of these — "remember when we went to Goa?", "remind me at
 * four" — goes to the model as before.
 */

import { APP_ALIASES, APP_ALIASES_WIN } from '@/config/desktop';

import { relativeMinutes } from './reminders';

export type QuickCommand =
  | { kind: 'remember'; text: string }
  | { kind: 'remind'; text: string; inMinutes: number };

const tidy = (s: string) =>
  s
    .trim()
    .replace(/^[,:;-]\s*/, '')
    .replace(/[.!\s]+$/, '')
    .trim();

/** "in 10 minutes", "in an hour and a half", "in 1 hr 20 min" — the phrase itself, to cut out of the task. */
const RELATIVE =
  /\bin\s+(?:(?:a\s+)?half\s+(?:an\s+)?hour|(?:\d+(?:\.\d+)?|[a-z-]+)\s*(?:minutes?|mins?|m\b|hours?|hrs?|h\b)(?:\s*(?:and\s+)?(?:a\s+half|\d+\s*(?:minutes?|mins?|m\b)))?)/i;

export const matchQuickCommand = (said: string): QuickCommand | null => {
  const s = said.trim().replace(/^(?:hey\s+)?nexus[,\s]+/i, '').replace(/^please\s+/i, '');

  // Remember — only the explicit forms: "remember that …", "remember: …",
  // "remember I/my …", "don't forget that …".
  const rem = /^(?:remember|don'?t forget|do not forget)(?:\s+that\s+|\s*:\s*|\s+(?=(?:i|i'm|i am|my|mine)\b))(.+)$/i.exec(s);
  if (rem) {
    const text = tidy(rem[1]);
    if (text.length >= 3 && !/\?$/.test(said.trim())) return { kind: 'remember', text: text[0].toUpperCase() + text.slice(1) };
  }

  // Remind — only relative times, which need no clock reading by anyone.
  if (/^remind me\b/i.test(s)) {
    const minutes = relativeMinutes(s);
    if (minutes !== null) {
      const task = tidy(
        s
          .replace(/^remind me\b/i, '')
          .replace(RELATIVE, ' ')
          .replace(/\s{2,}/g, ' ')
          .replace(/^\s*(?:to|that|about)\s+/i, '')
          .replace(/\s+(?:to|that|about)\s*$/i, ''),
      );
      if (task.length >= 2) return { kind: 'remind', text: task[0].toUpperCase() + task.slice(1), inMinutes: minutes };
    }
  }
  return null;
};

/**
 * "Open WhatsApp." "Launch Steam." "Start Spotify."
 *
 * Returns the installed app's exact name, or null. Measured with qwen3.5:9b
 * on Windows: "open WhatsApp" called no tool and replied "I'm opening
 * WhatsApp" in 1 of 3 tries, and opened WhatsApp Web in the other 2; "open
 * File Explorer" was refused 2 of 3 times. So when the words name an
 * installed app outright — its own name, or an alias that resolves to one —
 * it is launched here. Anything else ("open YouTube", "open Word on the big
 * screen", a NEXUS module, a routine) goes to the model as before.
 */
export const matchLaunchCommand = (
  said: string,
  apps: readonly { name: string }[],
  windows: boolean,
  /** Names that mean something else to NEXUS: modules, routines. */
  reserved: ReadonlySet<string>,
): string | null => {
  const s = said.trim().replace(/^(?:hey\s+)?nexus[,\s]+/i, '').replace(/^(?:please|can you|could you)\s+/i, '');
  const m = /^(?:open|launch|start|run|fire up|bring up)\s+(?:up\s+)?(?:the\s+|my\s+)?(.+?)(?:\s+app(?:lication)?)?(?:\s+for me)?(?:,?\s+please)?[.!?\s]*$/i.exec(s);
  if (!m) return null;
  const target = m[1].trim().toLowerCase();
  if (!target || reserved.has(target)) return null;

  const byName = new Map(apps.map((a) => [a.name.toLowerCase(), a.name]));
  const exact = byName.get(target);
  if (exact) return exact;

  const aliases = windows ? (APP_ALIASES_WIN[target] ?? []) : APP_ALIASES[target] ? [APP_ALIASES[target]] : [];
  for (const alias of aliases) {
    const hit = byName.get(alias.toLowerCase());
    if (hit) return hit;
  }
  return null;
};
