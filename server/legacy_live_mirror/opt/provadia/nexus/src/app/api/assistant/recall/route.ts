/**
 * /api/assistant/recall — what NEXUS remembers, and the contact book.
 *
 * GET   facts and contacts (this machine only — it is personal data)
 * POST  { op, ... }
 *   remember        { text, pinned? }
 *   forget          { id } | { query }   — removes matching facts
 *   pin             { id, pinned }
 *   contact.save    { name, phone?, email?, aliases? }   — upsert by name
 *   contact.remove  { id }
 *   resolve         { name }  → { matches: [{ id, name, hasPhone, hasEmail }] }
 *
 * Phone numbers and e-mail addresses are returned to the page on this machine
 * (the setup screen edits them) but never reach the model — see recall.ts.
 */

import {
  EMPTY_RECALL,
  MAX_CONTACTS,
  MAX_FACTS,
  findContacts,
  isStorableFact,
  normalisePhone,
  type Contact,
  type RecallData,
} from '@/core/assistant/recall';
import { assertLocalRequest, LocalOnlyError } from '../../_local';
import { newId, readStore, updateStore } from '../../_store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const FILE = 'recall.json';

const fail = (message: string, status = 400) => Response.json({ ok: false, error: message }, { status });

export async function GET(request: Request) {
  try {
    assertLocalRequest(request, 'Recall');
    return Response.json({ ok: true, ...(await readStore<RecallData>(FILE, EMPTY_RECALL)) });
  } catch (err) {
    return fail((err as Error).message, err instanceof LocalOnlyError ? err.status : 500);
  }
}

type Body = {
  op?: string;
  text?: string;
  id?: string;
  query?: string;
  pinned?: boolean;
  name?: string;
  phone?: string;
  email?: string;
  aliases?: string[];
};

export async function POST(request: Request) {
  try {
    assertLocalRequest(request, 'Recall');
    const b = (await request.json().catch(() => ({}))) as Body;

    switch (b.op) {
      case 'remember': {
        const text = (b.text ?? '').trim();
        if (!isStorableFact(text)) {
          return fail('That looks like a secret or is the wrong length — NEXUS does not store passwords, keys or card numbers.');
        }
        const data = await updateStore<RecallData>(FILE, EMPTY_RECALL, (cur) => {
          // The same fact twice is one fact.
          if (cur.facts.some((f) => f.text.toLowerCase() === text.toLowerCase())) return { next: cur };
          const facts = [{ id: newId(), text, createdAt: Date.now(), pinned: !!b.pinned }, ...cur.facts].slice(0, MAX_FACTS);
          return { next: { ...cur, facts } };
        });
        return Response.json({ ok: true, ...(data as RecallData) });
      }

      case 'forget': {
        let removed: string[] = [];
        const data = await updateStore<RecallData>(FILE, EMPTY_RECALL, (cur) => {
          const q = (b.query ?? '').trim().toLowerCase();
          const keep = cur.facts.filter((f) => {
            const hit = b.id ? f.id === b.id : q.length > 1 && f.text.toLowerCase().includes(q);
            if (hit) removed.push(f.text);
            return !hit;
          });
          return { next: { ...cur, facts: keep } };
        });
        return Response.json({ ok: true, removed, ...(data as RecallData) });
      }

      case 'pin': {
        const data = await updateStore<RecallData>(FILE, EMPTY_RECALL, (cur) => ({
          next: { ...cur, facts: cur.facts.map((f) => (f.id === b.id ? { ...f, pinned: !!b.pinned } : f)) },
        }));
        return Response.json({ ok: true, ...(data as RecallData) });
      }

      case 'contact.save': {
        const name = (b.name ?? '').trim().slice(0, 80);
        if (!name) return fail('A contact needs a name.');
        const phone = b.phone ? normalisePhone(b.phone) : undefined;
        if (b.phone && !phone) return fail(`"${b.phone}" is not a phone number. Include the country code, e.g. +91 98765 43210.`);
        const email = b.email?.trim();
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail(`"${email}" is not an e-mail address.`);
        const aliases = (b.aliases ?? []).map((a) => String(a).trim()).filter(Boolean).slice(0, 6);

        const data = await updateStore<RecallData>(FILE, EMPTY_RECALL, (cur) => {
          const existing = cur.contacts.find((c) => c.name.toLowerCase() === name.toLowerCase());
          const contact: Contact = {
            id: existing?.id ?? newId(),
            name,
            phone: phone ?? existing?.phone,
            email: email || existing?.email,
            aliases: aliases.length ? aliases : existing?.aliases,
          };
          const others = cur.contacts.filter((c) => c.id !== contact.id);
          return { next: { ...cur, contacts: [contact, ...others].slice(0, MAX_CONTACTS) } };
        });
        return Response.json({ ok: true, ...(data as RecallData) });
      }

      case 'contact.remove': {
        const data = await updateStore<RecallData>(FILE, EMPTY_RECALL, (cur) => ({
          next: { ...cur, contacts: cur.contacts.filter((c) => c.id !== b.id) },
        }));
        return Response.json({ ok: true, ...(data as RecallData) });
      }

      case 'resolve': {
        const { contacts } = await readStore<RecallData>(FILE, EMPTY_RECALL);
        const matches = findContacts(contacts, b.name ?? '').map((c) => ({
          id: c.id,
          name: c.name,
          hasPhone: !!c.phone,
          hasEmail: !!c.email,
        }));
        return Response.json({ ok: true, matches });
      }

      default:
        return fail(`Unknown operation: ${String(b.op)}`);
    }
  } catch (err) {
    return fail((err as Error).message, err instanceof LocalOnlyError ? err.status : 500);
  }
}
