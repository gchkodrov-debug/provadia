/**
 * NEXUS — Desktop Bridge (server only)
 *
 * Everything in this file runs on the machine NEXUS is being served from. It is
 * the only place in the project that touches `child_process`.
 *
 * THREAT MODEL
 *
 * A route handler that runs shell commands and answers HTTP requests is, by
 * construction, a remote code execution primitive. Any web page the user has
 * open can POST to `http://localhost:3000/api/system/control`. Prompt injection
 * in a news article the assistant summarises could try to talk the model into
 * calling a destructive tool. So the defences cannot rely on the caller being
 * well behaved:
 *
 *  1. `execFile`, never `exec`. No shell is spawned, so shell metacharacters in
 *     any argument are inert data. This single choice removes the entire
 *     injection class.
 *  2. Verbs are an enum with hand-written implementations. There is no code
 *     path that runs a caller-supplied command string.
 *  3. Apps are resolved against a live scan of the machine. Unknown names are
 *     rejected before they reach `open`.
 *  4. Loopback only, and off unless explicitly enabled.
 *  5. AppleScript strings are escaped, and the escaper is the only way to build
 *     one — see `osaString`.
 *
 * Two backends sit behind one set of exports: this file is macOS (AppleScript,
 * `open`, `pbcopy`), and `_bridge-win.ts` is Windows (Start-menu app ids,
 * PowerShell with data passed through environment variables, media keys).
 * Every exported verb dispatches on `process.platform`, so the routes, the
 * launcher and the assistant never need to know which machine they are on.
 *
 * What is deliberately NOT here: shutdown, restart, and `rm`. The reference
 * implementation this borrows from offers shutdown and restart by voice. A
 * misheard word should not be able to destroy unsaved work, and no plausible
 * benefit justifies the failure mode.
 */

import { execFile } from 'node:child_process';
import { readdir, mkdir } from 'node:fs/promises';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';

import { APP_ALIASES, APP_ALIASES_WIN, type ScreenInfo, type ScreenTarget } from '@/config/desktop';
import { isLoopbackHost as isLoopback } from '../_local';
import { BridgeError, TIMEOUT_MS, safeUrl, type DiscoveredApp } from './_bridge-shared';
import {
  winCaptureScreen,
  winDiscoverApps,
  winLaunchApp,
  winListScreens,
  winOpenUrl,
  winOpenUrlInWindow,
  winReadClipboard,
  winWriteClipboard,
} from './_bridge-win';

export { BridgeError, type DiscoveredApp };

const run = promisify(execFile);
const WINDOWS = process.platform === 'win32';

/* ------------------------------------------------------------------ */
/* Gate                                                                */
/* ------------------------------------------------------------------ */

/**
 * Assert the request is allowed to drive the machine.
 *
 * Checks the opt-in flag, the platform, and that the request came from this
 * machine. `Host` is what the browser resolved, so a LAN client hitting
 * `http://192.168.1.5:3000` fails here even though the server is listening.
 */
export const assertBridgeAllowed = (request: Request): void => {
  if (process.env.NEXUS_DESKTOP_BRIDGE !== '1') {
    throw new BridgeError(
      'Desktop bridge is disabled. Set NEXUS_DESKTOP_BRIDGE=1 in .env.local to enable it.',
      503,
    );
  }

  if (process.platform !== 'darwin' && process.platform !== 'win32') {
    throw new BridgeError('Desktop bridge requires macOS or Windows.', 501);
  }

  const host = request.headers.get('host');
  if (!isLoopback(host)) {
    throw new BridgeError('Desktop bridge only answers requests from this machine.', 403);
  }

  /* A cross-origin page can still reach a loopback server. Requiring the
     request to originate from our own origin closes that door: browsers set
     `Origin` on every POST and it cannot be forged by page script. */
  const origin = request.headers.get('origin');
  if (origin) {
    try {
      if (!isLoopback(new URL(origin).host)) {
        throw new BridgeError('Cross-origin desktop control is refused.', 403);
      }
    } catch (err) {
      if (err instanceof BridgeError) throw err;
      throw new BridgeError('Malformed Origin header.', 400);
    }
  }
};

/* ------------------------------------------------------------------ */
/* Primitives                                                          */
/* ------------------------------------------------------------------ */


/**
 * Translate a macOS permission refusal into something the user can act on.
 *
 * These failures are the single most common way the bridge breaks, and macOS
 * reports them terribly — "could not create image from display" is the actual
 * message you get for a missing Screen Recording grant, and error -1743 is what
 * Automation refusal looks like. Both are unactionable as-is.
 *
 * The process that needs the grant is the terminal running `npm run dev`, not
 * the browser, which is the part nobody guesses.
 */
const PERMISSION_HINTS: [RegExp, string][] = [
  [
    /could not create image|screen ?capture|unable to capture/i,
    'macOS is blocking screen capture. Grant Screen Recording to your terminal app in System Settings → Privacy & Security → Screen Recording, then restart the dev server.',
  ],
  [
    /-1743|not (been )?authori[sz]ed|not allowed to send/i,
    'macOS is blocking automation. Grant your terminal app permission for this application in System Settings → Privacy & Security → Automation, then retry.',
  ],
  [
    /-25211|accessibility|assistive/i,
    'macOS is blocking accessibility control. Grant your terminal app Accessibility permission in System Settings → Privacy & Security → Accessibility, then retry.',
  ],
  [
    /-600|isn'?t running|not running/i,
    'That application is not running, so it cannot be controlled.',
  ],
];

const explain = (raw: string): string => {
  for (const [pattern, hint] of PERMISSION_HINTS) if (pattern.test(raw)) return hint;
  return raw;
};

const exec = async (file: string, args: string[]): Promise<string> => {
  try {
    const { stdout } = await run(file, args, { timeout: TIMEOUT_MS, maxBuffer: 1024 * 1024 });
    return stdout.trim();
  } catch (err) {
    const detail = (err as { stderr?: string })?.stderr?.trim();
    const raw = detail || (err as Error).message || `${file} failed`;

    if ((err as { killed?: boolean }).killed) {
      throw new BridgeError(
        `${file} timed out after ${TIMEOUT_MS / 1000}s — it is probably waiting on a dialog.`,
        504,
      );
    }

    throw new BridgeError(explain(raw), 500);
  }
};

/**
 * Escape a value for embedding in an AppleScript string literal.
 *
 * AppleScript has exactly two escapes inside a quoted string: backslash and
 * double quote. Newlines are legal literal characters. Because `osascript` is
 * invoked through `execFile`, the resulting script is passed as one argv entry
 * and is never seen by a shell — so this only has to be correct for
 * AppleScript's own parser, not for `sh` as well.
 */
export const osaString = (value: string): string =>
  `"${value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;

export const osascript = (script: string) => exec('osascript', ['-e', script]);

/** Run a macOS command (no shell) — for the app integrations in `_apps.ts`. */
export const macExec = (file: string, args: string[]) => exec(file, args);

/* ------------------------------------------------------------------ */
/* Application discovery                                               */
/* ------------------------------------------------------------------ */

const APP_DIRECTORIES = [
  '/Applications',
  '/Applications/Utilities',
  '/System/Applications',
  '/System/Applications/Utilities',
  join(homedir(), 'Applications'),
];

let cache: { apps: DiscoveredApp[]; at: number } | null = null;
const CACHE_MS = 60_000;

/**
 * Scan the machine for installed applications.
 *
 * Cached for a minute: this is four directory reads, and the assistant may call
 * it several times in one conversation while resolving a name.
 */
export const discoverApps = async (): Promise<DiscoveredApp[]> => {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.apps;

  if (WINDOWS) {
    const apps = await winDiscoverApps();
    cache = { apps, at: Date.now() };
    return apps;
  }

  const seen = new Map<string, DiscoveredApp>();

  await Promise.all(
    APP_DIRECTORIES.map(async (dir) => {
      let entries: string[];
      try {
        entries = await readdir(dir);
      } catch {
        return; // directory absent on this machine — normal
      }

      for (const entry of entries) {
        if (!entry.endsWith('.app')) continue;
        const name = entry.slice(0, -4);
        const key = name.toLowerCase();
        if (seen.has(key)) continue;
        seen.set(key, { name, key, system: dir.startsWith('/System') });
      }
    }),
  );

  // Finder has no .app in a scanned directory but is always launchable.
  if (!seen.has('finder')) seen.set('finder', { name: 'Finder', key: 'finder', system: true });

  const apps = Array.from(seen.values()).sort((a, b) => {
    if (a.system !== b.system) return a.system ? 1 : -1;
    return a.name.localeCompare(b.name);
  });

  cache = { apps, at: Date.now() };
  return apps;
};

/**
 * Resolve a spoken application name to an installed bundle.
 *
 * Four passes, most confident first. Speech recognition mangles product names
 * constantly ("Vs code", "V S Code", "vscode"), so a strict match would fail
 * far more often than it should — but the fallbacks all resolve *against the
 * live scan*, so an unresolvable name is rejected rather than passed through.
 */
export const resolveApp = async (raw: string): Promise<DiscoveredApp | null> => {
  const query = raw.trim().toLowerCase().replace(/\.app$/, '');
  if (!query) return null;

  const apps = await discoverApps();
  const byKey = new Map(apps.map((a) => [a.key, a]));

  // 1 — Alias table. Windows names its built-ins differently ("File Explorer",
  //     not "Finder"), and lists several candidates per alias, best first.
  const aliases = WINDOWS ? (APP_ALIASES_WIN[query] ?? []) : APP_ALIASES[query] ? [APP_ALIASES[query]] : [];
  for (const alias of aliases) {
    const hit = byKey.get(alias.toLowerCase());
    if (hit) return hit;
  }

  // 2 — Exact name.
  const exact = byKey.get(query);
  if (exact) return exact;

  // 3 — Prefix, then substring. Prefer the shortest match: "Adobe Premiere Pro
  //     2026" and "Premiere" both contain "premiere", and the user said the
  //     short one.
  const starts = apps.filter((a) => a.key.startsWith(query));
  if (starts.length) return starts.sort((a, b) => a.name.length - b.name.length)[0];

  const contains = apps.filter((a) => a.key.includes(query));
  if (contains.length) return contains.sort((a, b) => a.name.length - b.name.length)[0];

  // 4 — Token overlap, for "android studio" vs "Android Studio" style drift and
  //     for partial recall ("adobe premiere").
  const tokens = query.split(/\s+/).filter(Boolean);
  if (tokens.length > 1) {
    const scored = apps
      .map((a) => ({ app: a, score: tokens.filter((t) => a.key.includes(t)).length }))
      .filter((s) => s.score === tokens.length)
      .sort((a, b) => a.app.name.length - b.app.name.length);
    if (scored.length) return scored[0].app;
  }

  return null;
};

/* ------------------------------------------------------------------ */
/* Actions                                                             */
/* ------------------------------------------------------------------ */

export const launchApp = async (app: DiscoveredApp): Promise<void> => {
  if (WINDOWS) return winLaunchApp(app);
  await exec('open', ['-a', app.name]);
};

export const openUrl = async (url: string): Promise<void> => {
  if (WINDOWS) return winOpenUrl(url);
  await exec('open', [safeUrl(url)]);
};

/* ------------------------------------------------------------------ */
/* Displays                                                            */
/* ------------------------------------------------------------------ */

/**
 * Enumerate the attached displays.
 *
 * COORDINATE SYSTEMS — the subtle part
 *
 * `NSScreen` reports frames in Cocoa coordinates: origin at the bottom-left of
 * the primary display, Y increasing upward. AppleScript's `bounds` property —
 * the thing that actually positions a window — uses Carbon coordinates: origin
 * at the TOP-left of the primary display, Y increasing downward.
 *
 * Getting this wrong does not throw; it silently places windows on the wrong
 * display, or off-screen entirely, which is very hard to debug after the fact.
 * So the conversion happens exactly once, here, and everything downstream deals
 * only in Carbon coordinates:
 *
 *     carbonY = primaryTopInCocoa − (cocoaY + height)
 *
 * Verified against `Finder`'s reported desktop bounds, which is the union of
 * all screens in Carbon space.
 *
 * `visibleFrame` is used rather than `frame` so windows do not land under the
 * menu bar or the Dock.
 */
const SCREEN_SCRIPT = `
ObjC.import("AppKit");
var screens = $.NSScreen.screens;
var primary = screens.objectAtIndex(0);
var primaryTop = primary.frame.origin.y + primary.frame.size.height;
var out = [];
for (var i = 0; i < screens.count; i++) {
  var s = screens.objectAtIndex(i);
  var v = s.visibleFrame;
  out.push({
    index: i,
    name: s.localizedName ? ObjC.unwrap(s.localizedName) : ("Display " + (i + 1)),
    x: Math.round(v.origin.x),
    y: Math.round(primaryTop - (v.origin.y + v.size.height)),
    width: Math.round(v.size.width),
    height: Math.round(v.size.height),
    primary: i === 0
  });
}
JSON.stringify(out);
`;

let screenCache: { at: number; screens: ScreenInfo[] } | null = null;
/** Short — displays get plugged and unplugged, and the query is ~120ms. */
const SCREEN_CACHE_MS = 5_000;

export const listScreens = async (): Promise<ScreenInfo[]> => {
  if (screenCache && Date.now() - screenCache.at < SCREEN_CACHE_MS) return screenCache.screens;

  if (WINDOWS) {
    const screens = await winListScreens();
    screenCache = { at: Date.now(), screens };
    return screens;
  }

  const raw = await exec('osascript', ['-l', 'JavaScript', '-e', SCREEN_SCRIPT]);
  let screens: ScreenInfo[];
  try {
    screens = JSON.parse(raw) as ScreenInfo[];
  } catch {
    throw new BridgeError(`Could not read display layout: ${raw.slice(0, 120)}`, 500);
  }
  if (!screens.length) throw new BridgeError('No displays reported.', 500);

  screenCache = { at: Date.now(), screens };
  return screens;
};

/** Resolve a `ScreenTarget` to a concrete display. */
export const pickScreen = async (target: ScreenTarget = 'auto'): Promise<ScreenInfo> => {
  const screens = await listScreens();
  const primary = screens.find((s) => s.primary) ?? screens[0];

  if (typeof target === 'number') {
    const hit = screens[target];
    if (!hit) {
      throw new BridgeError(
        `No display ${target} — this machine has ${screens.length}.`,
        404,
      );
    }
    return hit;
  }

  if (target === 'main') return primary;

  // Largest non-primary display by area — on a three-screen setup "the other
  // one" almost always means the big one, not the iPad running Sidecar.
  const others = screens.filter((s) => !s.primary);
  const biggest = others.sort((a, b) => b.width * b.height - a.width * a.height)[0];

  if (target === 'secondary' && !biggest) {
    throw new BridgeError('Only one display is attached.', 404);
  }
  return biggest ?? primary;
};

/* ------------------------------------------------------------------ */
/* Browser windows                                                     */
/* ------------------------------------------------------------------ */

/**
 * Browsers we can drive precisely, best first.
 *
 * The Chromium family all expose `make new window` plus `URL of active tab`,
 * so they share one script. Safari needs `make new document`. Firefox is not
 * meaningfully scriptable for this and falls back to a CLI `--new-window`,
 * which cannot be positioned — so it is last.
 */
const CHROMIUM = ['Google Chrome', 'Brave Browser', 'Microsoft Edge', 'Vivaldi', 'Arc'];

export const isRunning = async (app: string): Promise<boolean> =>
  (await osascript(`application ${osaString(app)} is running`).catch(() => 'false')) === 'true';

/**
 * Choose which browser to open the window in.
 *
 * Prefers one that is already running — launching a second browser just to show
 * a link is obnoxious, and it fragments the user's session across two apps.
 */
const chooseBrowser = async (preferred?: string): Promise<string> => {
  if (preferred) {
    const app = await resolveApp(preferred);
    if (!app) throw new BridgeError(`No browser named "${preferred}" is installed.`, 404);
    return app.name;
  }

  for (const name of CHROMIUM) {
    if (await isRunning(name)) return name;
  }
  if (await isRunning('Safari')) return 'Safari';

  // Nothing running — fall back to the first Chromium browser installed.
  const apps = await discoverApps();
  const installed = CHROMIUM.find((n) => apps.some((a) => a.key === n.toLowerCase()));
  return installed ?? 'Safari';
};

/**
 * Open a URL in a NEW browser window, placed on a chosen display.
 *
 * Returns what actually happened so the assistant can say "on your LG
 * ultrawide" rather than a generic confirmation.
 */
export const openUrlInWindow = async (
  url: string,
  screenTarget: ScreenTarget = 'auto',
  preferredBrowser?: string,
): Promise<{ browser: string; screen: ScreenInfo; placed: boolean; note?: string }> => {
  if (WINDOWS) return winOpenUrlInWindow(url, await pickScreen(screenTarget), preferredBrowser);

  const safe = safeUrl(url);
  const browser = await chooseBrowser(preferredBrowser);
  const screen = await pickScreen(screenTarget);

  /* Inset from the display edges. A window flush to the bezel looks like it
     failed to position rather than like a deliberate placement, and on the
     primary display it would collide with the Dock. */
  const inset = Math.round(Math.min(screen.width, screen.height) * 0.04);
  const bounds = `{${screen.x + inset}, ${screen.y + inset}, ${
    screen.x + screen.width - inset
  }, ${screen.y + screen.height - inset}}`;

  const chromium = CHROMIUM.includes(browser);

  /* ---- Create the window ----
     WHY THE COMMAND LINE, NOT APPLESCRIPT

     The obvious approach — `make new window` then `set URL of active tab` —
     does not work on current Chrome. The window appears, the URL assignment is
     silently ignored, and you are left on chrome://newtab/. Verified against
     four variants (active tab, tab 1, tab-with-properties, activate-first);
     all four failed identically. `--new-window` on the CLI is the only path
     that reliably lands both a new window and the right URL.

     Safari's `make new document` does honour a URL, but it is driven the same
     way here so both browsers share one positioning path. */
  let before = '';

  if (chromium) {
    before = await osascript(
      `tell application ${osaString(browser)} to get id of every window`,
    ).catch(() => '');
    await exec('open', ['-na', browser, '--args', '--new-window', safe]);
  } else if (browser === 'Safari') {
    /* Safari is the exact inverse of Chrome here. It has no `--new-window` CLI
       flag — passing one yields an empty window, which is what the unified CLI
       path produced — but its AppleScript `make new document with properties
       {URL:…}` genuinely honours the URL, which Chrome's equivalent does not.
       So each browser family gets the creation path that actually works for it. */
    await osascript(`tell application "Safari"
      activate
      make new document with properties {URL:${osaString(safe)}}
    end tell`);
  } else {
    // Unscriptable (Firefox and friends): CLI only, positioned via System Events.
    await exec('open', ['-na', browser, '--args', '--new-window', safe]);
  }

  /* ---- Position it ----
     The new window is NOT necessarily `front window`: immediately after the
     CLI open, Chrome still reports the previously focused window as frontmost,
     so positioning `front window` moves the wrong one — the user's existing
     window jumps to another display while the new one stays put. Diffing
     window ids identifies the right target unambiguously.

     Each AppleScript call is deliberately SHORT and separate. Polling inside a
     single `tell` block with `delay` between attempts loses the connection to
     a browser that is still launching and fails with -609 ("connection is
     invalid") — while having already applied the bounds, so it reported a
     success as an error. Driving the loop from Node keeps every connection
     brief and lets each step fail independently. */
  try {
    if (chromium) {
      const beforeIds = new Set(
        before.split(',').map((v) => v.trim()).filter(Boolean),
      );

      let newId: string | null = null;
      for (let attempt = 0; attempt < 30 && !newId; attempt++) {
        const ids = await osascript(
          `tell application ${osaString(browser)} to get id of every window`,
        ).catch(() => '');
        newId =
          ids
            .split(',')
            .map((v) => v.trim())
            .filter((v) => v && !beforeIds.has(v))[0] ?? null;
        if (!newId) await new Promise((r) => setTimeout(r, 150));
      }

      if (!newId) {
        throw new BridgeError('The new window did not appear in time to be positioned.', 504);
      }

      const place = () =>
        osascript(
          `tell application ${osaString(browser)} to set bounds of window id ${newId} to ${bounds}`,
        );

      /* Applied twice. Chrome cascades a newly created window by ~22px AFTER
         any bounds set during creation, so a single assignment lands the
         window offset from the display we aimed at. The second pass runs once
         it has stopped moving and sticks. */
      await place();
      await new Promise((r) => setTimeout(r, 350));
      await place();

      // Raising and focusing are niceties; neither should fail the placement.
      await osascript(
        `tell application ${osaString(browser)} to set index of window id ${newId} to 1`,
      ).catch(() => '');
      await osascript(`tell application ${osaString(browser)} to activate`).catch(() => '');
    } else {
      // Safari and anything else scriptable: give the window a moment, then
      // position whatever came to the front.
      await new Promise((r) => setTimeout(r, 900));
      await osascript(`tell application ${osaString(browser)}
        activate
        set bounds of front window to ${bounds}
      end tell`);
    }
  } catch (err) {
    /* The page is already open and visible — only PLACEMENT failed (Automation
       permission, a display unplugged mid-flight, a slow window).

       This must not throw. The caller's error path re-opens the URL as a
       fallback, so throwing here would open the page a second time and leave
       the user with two windows. Reporting `placed: false` lets the caller say
       what happened without duplicating the window. */
    return { browser, screen, placed: false, note: (err as Error).message };
  }

  return { browser, screen, placed: true };
};

/** Where screenshots land. Inside the project so the UI can serve them. */
export const SHOT_DIR = join(tmpdir(), 'nexus-captures');

export const captureScreen = async (): Promise<string> => {
  if (WINDOWS) return winCaptureScreen();
  await mkdir(SHOT_DIR, { recursive: true });
  const path = join(SHOT_DIR, `capture-${Date.now()}.png`);
  // -x suppresses the shutter sound; without it every capture is audible in the
  // ambient mix, which breaks the illusion badly.
  await exec('screencapture', ['-x', path]);
  return path;
};

export const readClipboard = () => (WINDOWS ? winReadClipboard() : exec('pbpaste', []));

export const writeClipboard = async (text: string): Promise<void> => {
  if (WINDOWS) return winWriteClipboard(text);
  // pbcopy takes stdin, which execFile cannot supply — so this is the one place
  // that needs a spawned process with a pipe. Still no shell.
  await new Promise<void>((resolve, reject) => {
    const child = execFile('pbcopy', [], { timeout: TIMEOUT_MS }, (err) =>
      err ? reject(new BridgeError(err.message, 500)) : resolve(),
    );
    child.stdin?.end(text);
  });
};

/**
 * Which app is currently playing, if any.
 *
 * Media control has to target something. Rather than guessing, ask the running
 * players directly — `is running` avoids launching an app just to pause it,
 * which is the classic bug in every AppleScript media controller.
 */
export const activePlayer = async (): Promise<'Spotify' | 'Music' | null> => {
  const script = `
    set result to ""
    if application "Spotify" is running then
      tell application "Spotify"
        if player state is playing then set result to "Spotify"
      end tell
    end if
    if result is "" and application "Music" is running then
      tell application "Music"
        if player state is playing then set result to "Music"
      end tell
    end if
    if result is "" then
      if application "Spotify" is running then
        set result to "Spotify"
      else if application "Music" is running then
        set result to "Music"
      end if
    end if
    return result
  `;
  const out = await osascript(script).catch(() => '');
  return out === 'Spotify' || out === 'Music' ? out : null;
};
