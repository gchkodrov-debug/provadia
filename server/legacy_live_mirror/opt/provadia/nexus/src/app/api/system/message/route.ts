/**
 * POST /api/system/message — send (or draft) a message in WhatsApp or iMessage.
 *
 * { app: 'whatsapp' | 'imessage', to: name-or-number, text, mode: 'resolve' | 'draft' | 'send' }
 *
 * `resolve` only works out who is meant and answers with the name and a
 * masked number — the confirmation step shows that before anything leaves.
 * Nothing is sent without an explicit `send` from a confirmation the user gave.
 */

import { assertBridgeAllowed, BridgeError } from '../_bridge';
import { describeResolved, resolveContact, sendMessage, type MessageApp } from '../_apps';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
// Sending waits for the app to open the chat.
export const maxDuration = 30;

export async function POST(request: Request) {
  try {
    assertBridgeAllowed(request);
    const b = (await request.json().catch(() => ({}))) as {
      app?: string;
      to?: string;
      text?: string;
      mode?: 'resolve' | 'draft' | 'send';
    };
    const app: MessageApp = b.app === 'imessage' ? 'imessage' : 'whatsapp';
    const to = (b.to ?? '').trim();
    if (!to) throw new BridgeError('Who should the message go to?');

    const found = await resolveContact(to);
    if (found.candidates) {
      return Response.json({
        ok: false,
        ambiguous: found.candidates,
        summary: `More than one person matches "${to}": ${found.candidates.join(', ')}. Which one?`,
      });
    }
    if (!found.contact) return Response.json({ ok: false, summary: found.error }, { status: 404 });

    if (b.mode === 'resolve' || !b.mode) {
      return Response.json({
        ok: true,
        state: 'resolved',
        recipient: describeResolved(found.contact),
        name: found.contact.name,
        summary: `Ready to message ${describeResolved(found.contact)}`,
      });
    }

    const result = await sendMessage(app, found.contact, b.text ?? '', b.mode === 'send');
    return Response.json({ ...result, recipient: describeResolved(found.contact) });
  } catch (err) {
    const status = err instanceof BridgeError ? err.status : 500;
    return Response.json({ ok: false, summary: (err as Error).message }, { status });
  }
}
