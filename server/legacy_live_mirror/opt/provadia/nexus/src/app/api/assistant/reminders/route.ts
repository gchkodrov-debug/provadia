/**
 * /api/assistant/reminders — NEXUS's own reminders.
 *
 * GET   all reminders not yet done, soonest first
 * POST  { op, ... }
 *   add     { text, due (ISO 8601), repeat? }
 *   fired   { id }        — a one-off is marked done; a repeating one moves on
 *   snooze  { id, minutes }
 *   cancel  { id } | { query }
 *
 * The page on this machine decides when a reminder is due and fires it; this
 * route only stores. That keeps the server free of timers and lets a reminder
 * missed while NEXUS was closed fire the moment it opens again.
 */

import { MAX_REMINDERS, nextOccurrence, type Reminder, type Repeat } from '@/core/assistant/reminders';
import { assertLocalRequest, LocalOnlyError } from '../../_local';
import { newId, readStore, updateStore } from '../../_store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const FILE = 'reminders.json';
type Store = { reminders: Reminder[] };
const EMPTY: Store = { reminders: [] };

const fail = (message: string, status = 400) => Response.json({ ok: false, error: message }, { status });
const active = (s: Store) =>
  s.reminders.filter((r) => !r.done).sort((a, b) => Date.parse(a.due) - Date.parse(b.due));

export async function GET(request: Request) {
  try {
    assertLocalRequest(request, 'Reminders');
    return Response.json({ ok: true, reminders: active(await readStore(FILE, EMPTY)) });
  } catch (err) {
    return fail((err as Error).message, err instanceof LocalOnlyError ? err.status : 500);
  }
}

export async function POST(request: Request) {
  try {
    assertLocalRequest(request, 'Reminders');
    const b = (await request.json().catch(() => ({}))) as {
      op?: string;
      id?: string;
      query?: string;
      text?: string;
      due?: string;
      repeat?: Repeat;
      minutes?: number;
    };

    let note = '';
    const next = (await updateStore<Store>(FILE, EMPTY, (cur) => {
      const list = [...cur.reminders];
      switch (b.op) {
        case 'add': {
          const text = (b.text ?? '').trim().slice(0, 240);
          const due = new Date(b.due ?? '');
          if (!text) throw new Error('A reminder needs something to remind you of.');
          if (Number.isNaN(due.getTime())) throw new Error(`Unreadable time: ${b.due}`);
          const repeat: Repeat = b.repeat === 'daily' || b.repeat === 'weekdays' || b.repeat === 'weekly' ? b.repeat : null;
          list.unshift({ id: newId(), text, due: due.toISOString(), repeat, createdAt: Date.now() });
          break;
        }
        case 'fired': {
          const r = list.find((x) => x.id === b.id);
          if (r) {
            r.firedAt = Date.now();
            const following = nextOccurrence(new Date(r.due), r.repeat);
            if (following) r.due = following.toISOString();
            else r.done = true;
          }
          break;
        }
        case 'snooze': {
          const r = list.find((x) => x.id === b.id);
          if (r) {
            r.due = new Date(Date.now() + Math.max(1, Math.min(24 * 60, b.minutes ?? 10)) * 60_000).toISOString();
            r.done = false;
          }
          break;
        }
        case 'cancel': {
          const q = (b.query ?? '').trim().toLowerCase();
          for (const r of list) {
            if (r.done) continue;
            if ((b.id && r.id === b.id) || (!b.id && q.length > 1 && r.text.toLowerCase().includes(q))) {
              r.done = true;
              note = note ? `${note}; ${r.text}` : r.text;
            }
          }
          break;
        }
        default:
          throw new Error(`Unknown operation: ${String(b.op)}`);
      }
      // Keep the file bounded: drop the oldest finished reminders first.
      const pending = list.filter((r) => !r.done);
      const finished = list.filter((r) => r.done).slice(0, Math.max(0, MAX_REMINDERS - pending.length));
      return { next: { reminders: [...pending, ...finished] } };
    })) as Store;

    return Response.json({ ok: true, cancelled: note || undefined, reminders: active(next) });
  } catch (err) {
    return fail((err as Error).message, err instanceof LocalOnlyError ? err.status : 400);
  }
}
