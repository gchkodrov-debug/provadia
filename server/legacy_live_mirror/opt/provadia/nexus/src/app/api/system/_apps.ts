/**
 * NEXUS — App integrations (server only)
 *
 * Beyond "open an app": doing a specific thing inside one.
 *
 *   MESSAGING  WhatsApp (macOS, Windows) and iMessage (macOS).
 *   MUSIC      Spotify (macOS, Windows), Apple Music library (macOS),
 *              YouTube (anywhere, in the browser).
 *
 * WhatsApp has no API for a personal account. What it does have is its own
 * link — `whatsapp://send?phone=…&text=…` — which opens that chat with the
 * message already typed. NEXUS uses exactly that, and "send" then presses
 * Return in WhatsApp — only after confirming WhatsApp really is the frontmost
 * window, so a slow launch can never send a keystroke into something else.
 * If anything about that is uncertain, it stops at the draft and says so.
 *
 * Spotify's desktop app can play any Spotify link (macOS: its AppleScript
 * `play track`; Windows: the `spotify:` link plus the play key), but it cannot
 * search. Searching needs the free Spotify Web API — a Client ID and Secret
 * from developer.spotify.com, entered in Setup → Music. Without them NEXUS
 * opens Spotify's own search for the words instead.
 *
 * Contacts are resolved here, on this machine: NEXUS's own contact book
 * first, then (macOS) the Contacts app. The number never goes to the model.
 */

import { EMPTY_RECALL, findContacts, normalisePhone, type RecallData } from '@/core/assistant/recall';
import { readStore } from '../_store';
import { BridgeError } from './_bridge-shared';
import { discoverApps, isRunning, macExec, openUrl, osaString, osascript } from './_bridge';
import { WHATSAPP_TITLE, winIsRunning, winOpenAndPress, winOpenProtocol, winWaitForTitle } from './_bridge-win';
import {
  describeItem,
  MOOD,
  spotifyConnectPlay,
  spotifySearch,
  spotifyTopTrack,
  type MusicKind,
  type SpotifyItem,
} from './_spotify';

export { spotifySearch, type MusicKind } from './_spotify';

const WINDOWS = process.platform === 'win32';
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Installed under its own name or a variant of it — "WhatsApp" also covers "WhatsApp Beta". */
const installed = async (name: string) => {
  const n = name.toLowerCase();
  return (await discoverApps()).some((a) => a.key === n || a.key.startsWith(`${n} `));
};

/* ------------------------------------------------------------------ */
/* Contacts                                                            */
/* ------------------------------------------------------------------ */

export interface ResolvedContact {
  name: string;
  phone: string;
  source: 'nexus' | 'contacts-app' | 'number';
}

const maskPhone = (p: string) => `${p.slice(0, Math.min(4, p.length - 4))}••••${p.slice(-3)}`;

/**
 * macOS Contacts lookup — asked only when NEXUS's own book has no match.
 * Talking to Contacts launches it; if it wasn't open before, it's closed again.
 */
const macContacts = async (query: string): Promise<{ name: string; phone: string }[]> => {
  const wasOpen = await isRunning('Contacts');
  const out = await osascript(`set q to ${osaString(query)}
set out to ""
tell application "Contacts"
  repeat with p in (every person whose name contains q)
    repeat with ph in phones of p
      set out to out & (name of p) & tab & (value of ph) & linefeed
    end repeat
  end repeat
end tell
return out`).catch(() => '');
  if (!wasOpen) await osascript('tell application "Contacts" to quit').catch(() => undefined);
  return out
    .split('\n')
    .map((l) => l.split('\t'))
    .filter((p) => p.length === 2)
    .map(([name, raw]) => ({ name: name.trim(), phone: normalisePhone(raw) ?? '' }))
    .filter((c) => c.phone);
};

/**
 * Who "to" means. A phone number is taken as given; a name is looked up. More
 * than one person by that name is an ambiguity the caller must resolve, never
 * a guess.
 */
export const resolveContact = async (
  to: string,
): Promise<{ contact?: ResolvedContact; candidates?: string[]; error?: string }> => {
  const asNumber = /\d{6,}/.test(to.replace(/\D/g, '')) && !/[a-z]{2,}/i.test(to) ? normalisePhone(to) : null;
  if (asNumber) return { contact: { name: asNumber, phone: asNumber, source: 'number' } };

  const { contacts } = await readStore<RecallData>('recall.json', EMPTY_RECALL);
  const mine = findContacts(contacts, to).filter((c) => c.phone);
  if (mine.length === 1) return { contact: { name: mine[0].name, phone: mine[0].phone!, source: 'nexus' } };
  if (mine.length > 1) return { candidates: mine.map((c) => c.name) };

  if (process.platform === 'darwin') {
    const found = await macContacts(to);
    const people = [...new Set(found.map((f) => f.name))];
    if (people.length === 1) return { contact: { name: people[0], phone: found[0].phone, source: 'contacts-app' } };
    if (people.length > 1) return { candidates: people.slice(0, 6) };
  }

  return {
    error: `I don't have a number for ${to}. Tell me "${to}'s number is …" or add them in Setup → Assistant → Contacts.`,
  };
};

export const describeResolved = (c: ResolvedContact) =>
  c.source === 'number' ? maskPhone(c.phone) : `${c.name} (${maskPhone(c.phone)})`;

/* ------------------------------------------------------------------ */
/* Messaging                                                           */
/* ------------------------------------------------------------------ */

export type MessageApp = 'whatsapp' | 'imessage';

export interface MessageResult {
  ok: boolean;
  /** 'sent' — delivered to the app's send; 'draft' — typed and waiting for the user. */
  state: 'sent' | 'draft';
  summary: string;
}

/** Strict RFC 3986 encoding — encodeURIComponent leaves ! ' ( ) * as they are. */
const enc = (s: string) => encodeURIComponent(s).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);

const waLink = (phone: string, text?: string) =>
  `whatsapp://send?phone=${enc(phone.replace(/^\+/, ''))}${text ? `&text=${enc(text)}` : ''}`;

/**
 * Longest link Windows is trusted to hand to WhatsApp intact. Past it — a long
 * message, or a short one in a script where each letter becomes nine
 * characters (%E0%A4%85) — the chat is opened empty and the text pasted.
 */
const WIN_LINK_MAX = 1500;

const frontmostMac = () =>
  osascript('tell application "System Events" to get name of first process whose frontmost is true').catch(() => '');

export const sendMessage = async (
  app: MessageApp,
  contact: ResolvedContact,
  text: string,
  send: boolean,
): Promise<MessageResult> => {
  if (!text.trim()) throw new BridgeError('There is no message to send.');
  if (text.length > 2000) throw new BridgeError('That message is too long to send this way.');
  const who = contact.source === 'number' ? contact.phone : contact.name;

  /* ---- iMessage (macOS) ---- */
  if (app === 'imessage') {
    if (process.platform !== 'darwin') throw new BridgeError('iMessage is only available on a Mac.', 501);
    if (!send) {
      await macExec('open', [`sms:${contact.phone}&body=${encodeURIComponent(text)}`]);
      return { ok: true, state: 'draft', summary: `Drafted an iMessage to ${who}` };
    }
    await osascript(`tell application "Messages"
  set svc to 1st account whose service type = iMessage
  send ${osaString(text)} to participant ${osaString(contact.phone)} of svc
end tell`);
    return { ok: true, state: 'sent', summary: `Sent an iMessage to ${who}` };
  }

  /* ---- WhatsApp ---- */
  const hasApp = await installed('whatsapp');
  if (!hasApp) {
    // WhatsApp Web can take a draft but cannot be sent from here.
    await openUrl(`https://wa.me/${contact.phone.replace(/^\+/, '')}?text=${encodeURIComponent(text)}`);
    return { ok: true, state: 'draft', summary: `WhatsApp isn't installed — opened the chat with ${who} in WhatsApp Web. Press Enter there to send.` };
  }

  if (WINDOWS) {
    // One script opens the chat, waits for WhatsApp's window, brings it to the
    // front and — only if it really is in front — presses Enter.
    const full = waLink(contact.phone, text);
    const viaPaste = full.length > WIN_LINK_MAX;
    const r = await winOpenAndPress({
      link: viaPaste ? waLink(contact.phone) : full,
      paste: viaPaste ? text : undefined,
      titlePattern: WHATSAPP_TITLE,
      send,
    });
    switch (r) {
      case 'sent':
        return { ok: true, state: 'sent', summary: `Sent on WhatsApp to ${who}` };
      case 'focused':
        return { ok: true, state: 'draft', summary: `Opened WhatsApp with the message to ${who} typed` };
      case 'notfront':
        return {
          ok: true,
          state: 'draft',
          summary: send
            ? `The message to ${who} is typed in WhatsApp, but Windows kept WhatsApp behind another window, so I didn't press Enter — press it there to send`
            : `Opened WhatsApp with the message to ${who} typed`,
        };
      case 'nowindow':
        return {
          ok: false,
          state: 'draft',
          summary: `WhatsApp didn't open a window in time. Check WhatsApp — the message to ${who} may be typed and waiting`,
        };
    }
  }

  // macOS
  const wasRunning = await isRunning('WhatsApp');
  await macExec('open', [waLink(contact.phone, text)]);
  if (!send) return { ok: true, state: 'draft', summary: `Opened WhatsApp with the message to ${who} typed` };

  // Give the chat time to open and the text to land; longer from a cold start.
  await sleep(wasRunning ? 2200 : 5200);
  await osascript('tell application "WhatsApp" to activate').catch(() => '');
  await sleep(450);
  if ((await frontmostMac()).trim() !== 'WhatsApp') {
    return { ok: true, state: 'draft', summary: `The message to ${who} is typed in WhatsApp — press Return to send` };
  }
  try {
    await osascript('tell application "System Events" to tell process "WhatsApp" to key code 36');
  } catch (err) {
    return {
      ok: true,
      state: 'draft',
      summary: `The message to ${who} is typed in WhatsApp, but I couldn't press Return: ${(err as Error).message}`,
    };
  }
  return { ok: true, state: 'sent', summary: `Sent on WhatsApp to ${who}` };
};

/* ------------------------------------------------------------------ */
/* Music                                                               */
/* ------------------------------------------------------------------ */

export type MusicApp = 'spotify' | 'apple_music' | 'youtube';

export interface MusicResult {
  ok: boolean;
  summary: string;
  /** What is playing, for the spoken confirmation. */
  title?: string;
}

/** Start Spotify on macOS if needed and wait until it can take commands. */
const ensureSpotifyMac = async () => {
  if (await isRunning('Spotify')) return;
  await macExec('open', ['-a', 'Spotify']);
  for (let i = 0; i < 20 && !(await isRunning('Spotify')); i++) await sleep(400);
  await sleep(1800);
};

/** A regex matching a window title that shows this track: "Artist - Song". */
const titleShows = (track: SpotifyItem) => {
  // The leading words of the name are enough, and avoid "(feat. …)" / "- Remastered" differences.
  const lead = track.name.split(/\s[-(\[]/)[0].trim();
  const name = (lead || track.name.trim()).slice(0, 40);
  return name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

/**
 * Windows, no account: open a track link — the desktop app plays a track link
 * by itself — and watch the window title to report honestly whether it
 * started. The system play key is never pressed: after opening a link it
 * resumes whatever played last, not what was asked for.
 */
const playTrackLinkWindows = async (track: SpotifyItem, note?: string): Promise<MusicResult> => {
  winOpenProtocol(track.uri);
  const want = titleShows(track);
  const title = await winWaitForTitle('Spotify', want, 9_000);
  const what = describeItem(track);
  if (title && new RegExp(want, 'i').test(title)) {
    return { ok: true, summary: `Playing ${what} on Spotify${note ? ` — ${note}` : ''}`, title: what };
  }
  return {
    ok: true,
    summary: `Opened ${what} in Spotify. If it hasn't started, press play on it there`,
    title: what,
  };
};

export const playMusic = async (query: string, kind: MusicKind, app: MusicApp): Promise<MusicResult> => {
  const q = query.trim();
  if (!q) throw new BridgeError('What should I play?');

  if (app === 'youtube') {
    await openUrl(`https://music.youtube.com/search?q=${encodeURIComponent(q)}`);
    return { ok: true, summary: `Opened YouTube Music for ${q}` };
  }

  if (app === 'apple_music') {
    if (process.platform !== 'darwin') throw new BridgeError('Apple Music control is available on a Mac.', 501);
    const out = await osascript(`tell application "Music"
  set found to (search library playlist 1 for ${osaString(q)})
  if found is {} then return ""
  play item 1 of found
  return (name of item 1 of found) & " — " & (artist of item 1 of found)
end tell`);
    if (!out) throw new BridgeError(`Nothing in your Apple Music library matches "${q}".`, 404);
    return { ok: true, summary: `Playing ${out}`, title: out };
  }

  /* ---- Spotify ---- */
  const hasApp = await installed('spotify');
  const item = await spotifySearch(q, kind);

  // Connected account (Premium): Spotify itself starts exactly this, on this
  // computer — or, with no Spotify app here, on the account's active device.
  if (item) {
    const played = await spotifyConnectPlay(item, {
      installed: hasApp,
      running: hasApp && (WINDOWS ? await winIsRunning('Spotify.exe') : await isRunning('Spotify')),
      start: async () => {
        if (WINDOWS) winOpenProtocol('spotify:');
        else await macExec('open', ['-a', 'Spotify']);
      },
    });
    if (played.state === 'played') {
      const what = describeItem(item);
      return { ok: true, summary: `Playing ${what} on ${played.device}`, title: what };
    }
  }

  if (!hasApp) {
    await openUrl(`https://open.spotify.com/search/${encodeURIComponent(q)}`);
    return { ok: true, summary: `Spotify isn't installed — opened a search for ${q} on the Spotify website` };
  }

  if (!item) {
    const link = `spotify:search:${encodeURIComponent(q)}`;
    if (WINDOWS) winOpenProtocol(link);
    else await macExec('open', [link]);
    const keys = !process.env.SPOTIFY_CLIENT_ID;
    return {
      ok: true,
      summary: keys
        ? `Opened Spotify's search for ${q}. Add Spotify keys in Setup → Music and I'll play it directly.`
        : `Spotify has nothing for ${q} — opened its search instead`,
    };
  }

  if (WINDOWS) {
    if (item.kind === 'track') return playTrackLinkWindows(item);

    if (item.kind === 'artist') {
      const top = await spotifyTopTrack(item.name);
      if (top) return playTrackLinkWindows(top, `${item.name}'s most popular song`);
    }

    // A mood ("some lo-fi") is about the sound, not one particular playlist:
    // a matching track starts at once, and Spotify carries on with similar music.
    if (MOOD.test(q.toLowerCase())) {
      const track = await spotifySearch(q, 'track');
      if (track) return playTrackLinkWindows(track);
    }

    // An album or playlist asked for by name: open it rather than play the
    // wrong thing.
    winOpenProtocol(item.uri);
    const what = describeItem(item);
    return {
      ok: true,
      summary: `Opened ${what} in Spotify — press play to start it. Connect your Spotify account in Setup → Music and I'll start albums and playlists myself`,
      title: what,
    };
  }

  await ensureSpotifyMac();
  await osascript(`tell application "Spotify" to play track ${osaString(item.uri)}`);
  const what = describeItem(item);
  return { ok: true, summary: `Playing ${what} on Spotify`, title: what };
};
