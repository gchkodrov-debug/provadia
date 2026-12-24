/**
 * POST /api/system/control — drive the machine.
 *
 * One route, one switch, one hand-written implementation per verb. The switch
 * is exhaustive over `ControlAction`, so adding a verb to the enum without
 * implementing it is a type error rather than a runtime 400.
 */

import type { ControlAction, ControlRequest, ControlResult } from '@/config/desktop';
import { CONTROL_ACTIONS } from '@/config/desktop';
import { winControl } from '../_bridge-win';
import {
  activePlayer,
  assertBridgeAllowed,
  BridgeError,
  captureScreen,
  osaString,
  osascript,
  readClipboard,
  resolveApp,
  writeClipboard,
} from '../_bridge';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const isAction = (v: unknown): v is ControlAction =>
  typeof v === 'string' && (CONTROL_ACTIONS as readonly string[]).includes(v);

/** Current output volume, 0–100. */
const getVolume = async (): Promise<number> => {
  const out = await osascript('output volume of (get volume settings)');
  const n = Number.parseInt(out, 10);
  return Number.isFinite(n) ? n : 0;
};

const setVolume = async (level: number): Promise<number> => {
  const clamped = Math.max(0, Math.min(100, Math.round(level)));
  // Setting a volume also unmutes — otherwise "volume 50" appears to do nothing
  // on a muted machine, which reads as a broken command.
  await osascript(`set volume output volume ${clamped} without output muted`);
  return clamped;
};

/**
 * Media transport.
 *
 * Targets whichever player is actually running. Falling back to a System Events
 * key code would work too, but it sends the keystroke to the frontmost app —
 * which types into whatever the user has focused if no player is listening.
 */
const transport = async (verb: 'playpause' | 'next track' | 'previous track') => {
  const player = await activePlayer();
  if (!player) throw new BridgeError('No media player is running.', 404);
  await osascript(`tell application ${osaString(player)} to ${verb}`);
  return player;
};

/** Now-playing line, best effort — used to make the spoken confirmation useful. */
const nowPlaying = async (player: string): Promise<string> => {
  const script = `tell application ${osaString(player)}
    if player state is playing then
      return (name of current track) & " — " & (artist of current track)
    end if
    return ""
  end tell`;
  return osascript(script).catch(() => '');
};

const handle = async (body: ControlRequest): Promise<ControlResult> => {
  switch (body.action) {
    /* ---------------- Media ---------------- */
    case 'media.playpause': {
      const player = await transport('playpause');
      const track = await nowPlaying(player);
      return { ok: true, summary: track ? `Playing ${track}` : `Toggled ${player}`, value: track };
    }

    case 'media.next': {
      const player = await transport('next track');
      return { ok: true, summary: `Skipped ahead in ${player}`, value: await nowPlaying(player) };
    }

    case 'media.previous': {
      const player = await transport('previous track');
      return { ok: true, summary: `Went back in ${player}`, value: await nowPlaying(player) };
    }

    case 'volume.set': {
      if (typeof body.level !== 'number') throw new BridgeError('volume.set needs a level.');
      const level = await setVolume(body.level);
      return { ok: true, summary: `Volume ${level}%`, value: String(level) };
    }

    case 'volume.up': {
      const level = await setVolume((await getVolume()) + 10);
      return { ok: true, summary: `Volume ${level}%`, value: String(level) };
    }

    case 'volume.down': {
      const level = await setVolume((await getVolume()) - 10);
      return { ok: true, summary: `Volume ${level}%`, value: String(level) };
    }

    case 'volume.mute':
      await osascript('set volume with output muted');
      return { ok: true, summary: 'Muted' };

    case 'volume.unmute':
      await osascript('set volume without output muted');
      return { ok: true, summary: 'Unmuted' };

    /* ---------------- Capture ---------------- */
    case 'screen.capture': {
      const path = await captureScreen();
      return { ok: true, summary: 'Screen captured', value: path };
    }

    case 'clipboard.read': {
      const text = await readClipboard();
      return {
        ok: true,
        summary: text ? `Clipboard holds ${text.length} characters` : 'Clipboard is empty',
        value: text,
      };
    }

    case 'clipboard.write': {
      if (!body.text) throw new BridgeError('clipboard.write needs text.');
      await writeClipboard(body.text);
      return { ok: true, summary: 'Copied to clipboard', value: body.text };
    }

    /* ---------------- Focus & windows ---------------- */
    case 'focus.hideOthers':
      // Finder is excluded because hiding it does nothing useful and AppleScript
      // errors on some macOS versions when asked.
      await osascript(
        'tell application "System Events" to set visible of (every process whose visible is true and frontmost is false and name is not "Finder") to false',
      );
      return { ok: true, summary: 'Hid background applications' };

    case 'focus.quitApp': {
      if (!body.app) throw new BridgeError('focus.quitApp needs an app.');
      const app = await resolveApp(body.app);
      if (!app) throw new BridgeError(`No application named "${body.app}" is installed.`, 404);
      // `quit` is graceful: unsaved-changes dialogs still appear. Never `kill`.
      await osascript(`tell application ${osaString(app.name)} to quit`);
      return { ok: true, summary: `Quit ${app.name}`, value: app.name };
    }

    case 'focus.lockScreen':
      await osascript(
        'tell application "System Events" to keystroke "q" using {control down, command down}',
      );
      return { ok: true, summary: 'Screen locked' };

    case 'focus.sleepDisplay':
      await osascript('tell application "System Events" to sleep');
      return { ok: true, summary: 'Display asleep' };

    case 'focus.doNotDisturb': {
      /* Modern macOS has no scriptable Focus API. The Shortcuts route is the
         only supported path, and it requires a shortcut the user has created.
         Rather than silently doing nothing, the failure explains the fix. */
      const name = body.enabled === false ? 'Turn Off Do Not Disturb' : 'Turn On Do Not Disturb';
      try {
        await osascript(`tell application "Shortcuts Events" to run shortcut ${osaString(name)}`);
        return { ok: true, summary: `Do Not Disturb ${body.enabled === false ? 'off' : 'on'}` };
      } catch {
        throw new BridgeError(
          `Create a Shortcut named "${name}" that sets Focus, then try again — macOS has no other scriptable Focus control.`,
          501,
        );
      }
    }

    /* ---------------- Notes & reminders ---------------- */
    case 'note.create': {
      const text = body.text?.trim();
      if (!text) throw new BridgeError('note.create needs text.');
      const title = body.title?.trim() || text.split('\n')[0].slice(0, 60);
      // Notes renders the body as HTML, so the title becomes a real heading and
      // newlines survive as line breaks instead of collapsing.
      const html = `<div><h1>${escapeHtml(title)}</h1></div><div>${escapeHtml(text).replace(/\n/g, '<br>')}</div>`;
      await osascript(
        `tell application "Notes" to make new note at folder "Notes" of account "iCloud" with properties {body:${osaString(html)}}`,
      ).catch(async () =>
        // Not every machine has an iCloud account — fall back to the default folder.
        osascript(`tell application "Notes" to make new note with properties {body:${osaString(html)}}`),
      );
      return { ok: true, summary: `Note saved: ${title}`, value: title };
    }

    case 'reminder.create': {
      const title = (body.title || body.text || '').trim();
      if (!title) throw new BridgeError('reminder.create needs a title.');

      if (body.due) {
        const when = new Date(body.due);
        if (Number.isNaN(when.getTime())) throw new BridgeError(`Unparseable due date: ${body.due}`);

        /* AppleScript date literals are locale-dependent — "3/4/2026" is March
           in one region and April in another, and `date "..."` parsing fails
           outright under some locales. Mutating a `current date` component by
           component sidesteps the parser entirely and is locale-proof. */
        await osascript(`set theDate to (current date)
          set year of theDate to ${when.getFullYear()}
          set month of theDate to ${when.getMonth() + 1}
          set day of theDate to ${when.getDate()}
          set hours of theDate to ${when.getHours()}
          set minutes of theDate to ${when.getMinutes()}
          set seconds of theDate to 0
          tell application "Reminders" to make new reminder with properties {name:${osaString(title)}, due date:theDate}`);

        return { ok: true, summary: `Reminder set: ${title}`, value: when.toISOString() };
      }

      const properties = [`name:${osaString(title)}`];
      if (body.text && body.text !== title) properties.push(`body:${osaString(body.text)}`);

      await osascript(
        `tell application "Reminders" to make new reminder with properties {${properties.join(', ')}}`,
      );
      return { ok: true, summary: `Reminder created: ${title}`, value: title };
    }
  }
};

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export async function POST(request: Request) {
  try {
    assertBridgeAllowed(request);

    const body = (await request.json().catch(() => ({}))) as ControlRequest;
    if (!isAction(body.action)) {
      throw new BridgeError(`Unknown action: ${String(body.action)}`);
    }

    // Windows has its own implementation of every verb; see _bridge-win.ts.
    return Response.json(process.platform === 'win32' ? await winControl(body, resolveApp) : await handle(body));
  } catch (err) {
    const status = err instanceof BridgeError ? err.status : 500;
    return Response.json({ ok: false, summary: (err as Error).message }, { status });
  }
}
