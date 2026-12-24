/**
 * Calendar — ICS feed.
 *
 * ICS was chosen over Google Calendar OAuth deliberately: every major calendar
 * (Google, Apple, Outlook, Fastmail, Proton) publishes one, it needs no consent
 * screen, no client secret and no token refresh, and it works for calendars the
 * user does not own. Set CALENDAR_ICS_URL in .env.local.
 *
 * When unset the module reports `unconfigured` with the exact steps — it does
 * NOT invent meetings.
 *
 * The parser handles the parts of RFC 5545 that real calendars actually emit:
 * line folding, DATE vs DATE-TIME, TZID parameters, escaped text, and RRULE for
 * the common daily/weekly/monthly repeats.
 */

import type { CalendarData, CalendarEvent } from '@/core/data/types';
import { cached, fail, fetchText, ok, unconfigured } from '../_lib';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const SOURCE = 'ICS feed';
const SETUP_HINT =
  'Add CALENDAR_ICS_URL to .env.local. In Google Calendar: Settings → your calendar → "Secret address in iCal format".';

/** RFC 5545 folds long lines with CRLF + a single leading space or tab. */
const unfold = (raw: string): string[] =>
  raw.replace(/\r\n/g, '\n').replace(/\n[ \t]/g, '').split('\n');

const unescapeText = (v: string) =>
  v
    .replace(/\\n/gi, ' ')
    .replace(/\\,/g, ',')
    .replace(/\\;/g, ';')
    .replace(/\\\\/g, '\\')
    .trim();

/** Parse an ICS date; returns [Date, isAllDay]. */
const parseDate = (value: string, params: string): [Date | null, boolean] => {
  const clean = value.trim();

  // DATE form: 20260808
  if (/^\d{8}$/.test(clean)) {
    const y = +clean.slice(0, 4);
    const m = +clean.slice(4, 6) - 1;
    const d = +clean.slice(6, 8);
    return [new Date(y, m, d), true];
  }

  // DATE-TIME form: 20260808T143000Z or ...T143000
  const match = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z)?$/.exec(clean);
  if (!match) return [null, false];

  const [, y, mo, d, h, mi, s, utc] = match;
  const isUtc = utc === 'Z' || /TZID=UTC/i.test(params);

  const date = isUtc
    ? new Date(Date.UTC(+y, +mo - 1, +d, +h, +mi, +s))
    : // Floating and TZID times are interpreted in the server's zone. Exact
      // cross-timezone handling would need a full tz database; for a personal
      // calendar this is correct in the overwhelmingly common case.
      new Date(+y, +mo - 1, +d, +h, +mi, +s);

  return [date, false];
};

interface RawEvent {
  uid: string;
  summary: string;
  location: string;
  description: string;
  start: Date;
  end: Date;
  allDay: boolean;
  rrule: string;
}

const parseIcs = (text: string): RawEvent[] => {
  const lines = unfold(text);
  const events: RawEvent[] = [];

  let current: Partial<RawEvent> | null = null;

  for (const line of lines) {
    if (line.startsWith('BEGIN:VEVENT')) {
      current = { uid: '', summary: '', location: '', description: '', rrule: '' };
      continue;
    }
    if (line.startsWith('END:VEVENT')) {
      if (current?.start && current.summary) {
        events.push({
          uid: current.uid || `${current.summary}-${current.start.getTime()}`,
          summary: current.summary,
          location: current.location ?? '',
          description: current.description ?? '',
          start: current.start,
          end: current.end ?? new Date(current.start.getTime() + 3_600_000),
          allDay: current.allDay ?? false,
          rrule: current.rrule ?? '',
        });
      }
      current = null;
      continue;
    }
    if (!current) continue;

    const colon = line.indexOf(':');
    if (colon < 0) continue;

    const left = line.slice(0, colon);
    const value = line.slice(colon + 1);
    const [name, ...paramParts] = left.split(';');
    const params = paramParts.join(';');

    switch (name.toUpperCase()) {
      case 'UID':
        current.uid = value.trim();
        break;
      case 'SUMMARY':
        current.summary = unescapeText(value);
        break;
      case 'LOCATION':
        current.location = unescapeText(value);
        break;
      case 'DESCRIPTION':
        current.description = unescapeText(value).slice(0, 260);
        break;
      case 'RRULE':
        current.rrule = value.trim();
        break;
      case 'DTSTART': {
        const [date, allDay] = parseDate(value, params);
        if (date) {
          current.start = date;
          current.allDay = allDay;
        }
        break;
      }
      case 'DTEND': {
        const [date] = parseDate(value, params);
        if (date) current.end = date;
        break;
      }
    }
  }

  return events;
};

/**
 * Expand simple recurrences into the visible window.
 *
 * Full RRULE is a large specification; this covers DAILY/WEEKLY/MONTHLY/YEARLY
 * with INTERVAL and BYDAY, which is what personal calendars overwhelmingly use.
 * Anything more exotic falls back to its first occurrence rather than being
 * dropped or guessed at.
 */
const expand = (event: RawEvent, from: number, to: number): RawEvent[] => {
  if (!event.rrule) return [event];

  const rule = Object.fromEntries(
    event.rrule.split(';').map((p) => {
      const [k, v] = p.split('=');
      return [k.toUpperCase(), v ?? ''];
    }),
  ) as Record<string, string>;

  const freq = rule.FREQ;
  if (!freq) return [event];

  const interval = Math.max(1, Number(rule.INTERVAL ?? 1));
  const until = rule.UNTIL ? parseDate(rule.UNTIL, '')[0]?.getTime() ?? to : to;
  const count = rule.COUNT ? Number(rule.COUNT) : Infinity;

  const byDay = (rule.BYDAY ?? '')
    .split(',')
    .map((d) => ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'].indexOf(d.slice(-2)))
    .filter((d) => d >= 0);

  const duration = event.end.getTime() - event.start.getTime();
  const out: RawEvent[] = [];

  const cursor = new Date(event.start);
  let emitted = 0;
  let guard = 0;

  while (cursor.getTime() <= Math.min(until, to) && emitted < count && guard++ < 800) {
    if (cursor.getTime() >= from) {
      const matchesDay = !byDay.length || byDay.includes(cursor.getDay());
      if (matchesDay) {
        out.push({
          ...event,
          uid: `${event.uid}-${cursor.getTime()}`,
          start: new Date(cursor),
          end: new Date(cursor.getTime() + duration),
        });
        emitted++;
      }
    }

    switch (freq) {
      case 'DAILY':
        cursor.setDate(cursor.getDate() + interval);
        break;
      case 'WEEKLY':
        cursor.setDate(cursor.getDate() + (byDay.length ? 1 : 7 * interval));
        break;
      case 'MONTHLY':
        cursor.setMonth(cursor.getMonth() + interval);
        break;
      case 'YEARLY':
        cursor.setFullYear(cursor.getFullYear() + interval);
        break;
      default:
        return out.length ? out : [event];
    }
  }

  return out.length ? out : [event];
};

export async function GET() {
  const url = process.env.CALENDAR_ICS_URL;
  if (!url) return unconfigured(SOURCE, SETUP_HINT);

  try {
    const data = await cached<CalendarData>(`calendar:${url.slice(-24)}`, 600, async () => {
      const text = await fetchText(url, { timeoutMs: 11000 });
      if (!text.includes('BEGIN:VCALENDAR')) throw new Error('Response is not an ICS calendar');

      const now = Date.now();
      const windowStart = now - 6 * 3_600_000;
      const windowEnd = now + 30 * 86_400_000;

      const expanded = parseIcs(text).flatMap((e) => expand(e, windowStart, windowEnd));

      const events: CalendarEvent[] = expanded
        .filter((e) => e.end.getTime() >= windowStart && e.start.getTime() <= windowEnd)
        .sort((a, b) => a.start.getTime() - b.start.getTime())
        .slice(0, 60)
        .map((e) => ({
          id: e.uid,
          title: e.summary,
          start: e.start.toISOString(),
          end: e.end.toISOString(),
          allDay: e.allDay,
          location: e.location || undefined,
          description: e.description || undefined,
          minutesAway: Math.round((e.start.getTime() - now) / 60000),
        }));

      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(startOfDay.getTime() + 86_400_000);

      const today = events.filter((e) => {
        const t = new Date(e.start).getTime();
        return t >= startOfDay.getTime() && t < endOfDay.getTime();
      });

      const busyMinutes = today
        .filter((e) => !e.allDay)
        .reduce(
          (sum, e) => sum + (new Date(e.end).getTime() - new Date(e.start).getTime()) / 60000,
          0,
        );

      // "Free" is measured against a waking day, not 24 hours — otherwise every
      // calendar reads as 90% free and the number means nothing.
      const wakingMinutes = 16 * 60;

      return {
        events,
        today,
        next: events.find((e) => e.minutesAway >= 0) ?? null,
        busyMinutesToday: Math.round(busyMinutes),
        freeMinutesToday: Math.max(0, Math.round(wakingMinutes - busyMinutes)),
      } satisfies CalendarData;
    });

    return ok(data, SOURCE);
  } catch (err) {
    return fail((err as Error).message, SOURCE);
  }
}
