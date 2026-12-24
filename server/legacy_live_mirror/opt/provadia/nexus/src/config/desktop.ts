/**
 * NEXUS — Desktop Bridge Configuration
 *
 * NEXUS runs in a browser, and a browser cannot launch Spotify. What it can do
 * is talk to a Next.js route handler running on the same Mac — so the desktop
 * capabilities live behind a local API that shells out on our behalf.
 *
 * That makes this the single most security-sensitive surface in the project. A
 * route that executes shell commands, reachable from a web page, is a remote
 * code execution primitive. The mitigations are structural rather than
 * advisory:
 *
 *  1. NOTHING IS INTERPOLATED INTO A SHELL. Every invocation goes through
 *     `execFile` with an argument array. There is no shell, so there is no
 *     quoting to get wrong and no `;` / `&&` / backtick injection to defend
 *     against.
 *  2. ACTIONS ARE AN ENUM, NOT A STRING. The model cannot compose a command —
 *     it selects one of the verbs below, and each verb has a hand-written
 *     implementation. "Run this shell command" is not expressible.
 *  3. APPLICATIONS ARE RESOLVED AGAINST A LIVE SCAN of the machine's own
 *     /Applications directories. An app that isn't installed cannot be named.
 *  4. THE ROUTE REFUSES NON-LOOPBACK CALLERS and stays off entirely unless
 *     NEXUS_DESKTOP_BRIDGE=1 is set.
 *
 * The shared types live here because the client, the AI tool schema and the
 * route all need to agree on them. The implementation is server-only and lives
 * in `src/app/api/system/_bridge.ts`.
 */

/* ------------------------------------------------------------------ */
/* Control verbs                                                       */
/* ------------------------------------------------------------------ */

/**
 * The complete set of things NEXUS can do to the machine.
 *
 * Deliberately finite. Adding a capability means writing an implementation,
 * which means thinking about it — exactly the friction this list exists to
 * create.
 */
export const CONTROL_ACTIONS = [
  /* --- Media --- */
  'media.playpause',
  'media.next',
  'media.previous',
  'volume.set',
  'volume.up',
  'volume.down',
  'volume.mute',
  'volume.unmute',

  /* --- Capture --- */
  'screen.capture',
  'clipboard.read',
  'clipboard.write',

  /* --- Focus & windows --- */
  'focus.hideOthers',
  'focus.quitApp',
  'focus.lockScreen',
  'focus.sleepDisplay',
  'focus.doNotDisturb',

  /* --- Notes & reminders --- */
  'note.create',
  'reminder.create',
] as const;

export type ControlAction = (typeof CONTROL_ACTIONS)[number];

export interface ControlRequest {
  action: ControlAction;
  /** Volume level 0–100, for `volume.set`. */
  level?: number;
  /** Application name, for `focus.quitApp`. */
  app?: string;
  /** Body text, for clipboard/note/reminder writes. */
  text?: string;
  /** Title, for notes and reminders. */
  title?: string;
  /** ISO 8601 due date, for reminders. */
  due?: string;
  /** Toggle target, for `focus.doNotDisturb`. */
  enabled?: boolean;
}

export interface ControlResult {
  ok: boolean;
  /** One line, written to be spoken aloud as much as logged. */
  summary: string;
  /** Present when the action produced something — clipboard text, a file path. */
  value?: string;
}

/* ------------------------------------------------------------------ */
/* Displays and window placement                                       */
/* ------------------------------------------------------------------ */

/**
 * Where a newly opened browser window should land.
 *
 *  'auto'      — the largest non-primary display, falling back to primary.
 *                This is the default because NEXUS itself occupies a screen:
 *                opening a reference window on top of the thing you asked from
 *                defeats the point.
 *  'secondary' — same as auto, but fails loudly if there is only one display
 *                rather than silently using it.
 *  'main'      — the primary display.
 *  number      — an explicit index from `listScreens()`.
 */
export type ScreenTarget = 'auto' | 'secondary' | 'main' | number;

export interface ScreenInfo {
  index: number;
  /** Display name as macOS reports it, e.g. "LG ULTRAWIDE". */
  name: string;
  /** Carbon/AppleScript coordinates: origin top-left of the primary display. */
  x: number;
  y: number;
  width: number;
  height: number;
  primary: boolean;
}

export interface LaunchOptions {
  /** Open a dedicated window rather than a tab in an existing one. */
  newWindow?: boolean;
  /** Which display to place that window on. */
  screen?: ScreenTarget;
  /** Force a specific browser; otherwise the best running one is chosen. */
  browser?: string;
}

/**
 * Resolve a spoken screen reference.
 *
 * Speech gives us "the big screen" / "my ultrawide" / "the laptop", not an
 * index, so this maps intent onto the enumerated displays. Returns `null` when
 * the phrase names no screen, which the caller treats as "not a screen
 * instruction" rather than "screen zero".
 */
export const parseScreenTarget = (raw: string | undefined): ScreenTarget | null => {
  if (raw === undefined || raw === null) return null;
  if (typeof raw === 'number') return raw;

  const k = String(raw).trim().toLowerCase();
  if (!k) return null;
  if (/^\d+$/.test(k)) return Number(k);

  if (/(built[- ]?in|laptop|macbook|internal|this screen|main|primary)/.test(k)) return 'main';
  if (/(second|other|external|big|large|wide|ultrawide|monitor|tv|display 2|sidecar|ipad)/.test(k)) {
    return 'secondary';
  }
  if (/(auto|anywhere|wherever)/.test(k)) return 'auto';
  return null;
};

/* ------------------------------------------------------------------ */
/* Application aliases                                                 */
/* ------------------------------------------------------------------ */

/**
 * Spoken names → bundle names.
 *
 * Discovery finds "Google Chrome.app"; nobody says "open Google Chrome dot
 * app". These are the shortcuts people actually use out loud. Resolution falls
 * back to fuzzy matching against the live scan, so this map only needs to carry
 * cases where the spoken form is genuinely different from the file name.
 */
/**
 * The same spoken names, for Windows. Several candidates per alias, best first
 * — Windows 10 and 11 name some built-ins differently ("Windows Terminal" vs
 * "Terminal"), and Office apps appear as "Word", not "Microsoft Word".
 */
export const APP_ALIASES_WIN: Record<string, string[]> = {
  finder: ['File Explorer'],
  explorer: ['File Explorer'],
  files: ['File Explorer'],
  'file explorer': ['File Explorer'],
  browser: ['Microsoft Edge', 'Google Chrome'],
  edge: ['Microsoft Edge'],
  chrome: ['Google Chrome'],
  firefox: ['Firefox', 'Mozilla Firefox'],
  brave: ['Brave'],
  code: ['Visual Studio Code', 'Cursor'],
  vscode: ['Visual Studio Code'],
  vs: ['Visual Studio Code'],
  terminal: ['Terminal', 'Windows Terminal', 'Windows PowerShell', 'Command Prompt'],
  powershell: ['Windows PowerShell', 'PowerShell 7 (x64)', 'PowerShell'],
  cmd: ['Command Prompt'],
  'command prompt': ['Command Prompt'],
  settings: ['Settings'],
  preferences: ['Settings'],
  'control panel': ['Control Panel'],
  activity: ['Task Manager'],
  'activity monitor': ['Task Manager'],
  'task manager': ['Task Manager'],
  calculator: ['Calculator'],
  notes: ['Sticky Notes', 'OneNote', 'Notepad'],
  notepad: ['Notepad'],
  photos: ['Photos'],
  preview: ['Photos'],
  music: ['Media Player', 'Spotify'],
  spotify: ['Spotify'],
  mail: ['Outlook (new)', 'Outlook', 'Mail'],
  email: ['Outlook (new)', 'Outlook', 'Mail'],
  outlook: ['Outlook', 'Outlook (new)'],
  calendar: ['Calendar', 'Outlook (new)', 'Outlook'],
  word: ['Word'],
  excel: ['Excel'],
  powerpoint: ['PowerPoint'],
  onenote: ['OneNote'],
  teams: ['Microsoft Teams', 'Teams'],
  whatsapp: ['WhatsApp'],
  slack: ['Slack'],
  discord: ['Discord'],
  zoom: ['Zoom Workplace', 'Zoom'],
  paint: ['Paint'],
  'snipping tool': ['Snipping Tool'],
  screenshot: ['Snipping Tool'],
  store: ['Microsoft Store'],
  'app store': ['Microsoft Store'],
  docker: ['Docker Desktop'],
  figma: ['Figma'],
  notion: ['Notion'],
  obsidian: ['Obsidian'],
  postman: ['Postman'],
  chatgpt: ['ChatGPT'],
  claude: ['Claude'],
};

export const APP_ALIASES: Record<string, string> = {
  chrome: 'Google Chrome',
  browser: 'Safari',
  code: 'Visual Studio Code',
  vscode: 'Visual Studio Code',
  vs: 'Visual Studio Code',
  terminal: 'Terminal',
  iterm: 'iTerm',
  xcode: 'Xcode',
  music: 'Music',
  spotify: 'Spotify',
  mail: 'Mail',
  email: 'Mail',
  calendar: 'Calendar',
  notes: 'Notes',
  reminders: 'Reminders',
  messages: 'Messages',
  imessage: 'Messages',
  whatsapp: 'WhatsApp',
  slack: 'Slack',
  discord: 'Discord',
  zoom: 'zoom.us',
  photos: 'Photos',
  preview: 'Preview',
  finder: 'Finder',
  settings: 'System Settings',
  preferences: 'System Settings',
  'system settings': 'System Settings',
  'system preferences': 'System Settings',
  activity: 'Activity Monitor',
  'activity monitor': 'Activity Monitor',
  calculator: 'Calculator',
  docker: 'Docker',
  figma: 'Figma',
  notion: 'Notion',
  obsidian: 'Obsidian',
  postman: 'Postman',
  chatgpt: 'ChatGPT',
  claude: 'Claude',
  gemini: 'Gemini',
  word: 'Microsoft Word',
  excel: 'Microsoft Excel',
  outlook: 'Microsoft Outlook',
  onenote: 'Microsoft OneNote',
  premiere: 'Adobe Premiere Pro 2026',
  'after effects': 'Adobe After Effects 2026',
  photoshop: 'Adobe Photoshop 2026',
  'final cut': 'Final Cut Pro',
  android: 'Android Studio',
  'android studio': 'Android Studio',
};

/* ------------------------------------------------------------------ */
/* Website shortcuts                                                   */
/* ------------------------------------------------------------------ */

/**
 * Spoken site names → URLs.
 *
 * The reference Jarvis hardcoded `open youtube` / `open google` as separate
 * branches. A map scales better and lets the model pass anything not listed
 * here as a bare domain, which `resolveSite` promotes to https.
 */
export const SITE_SHORTCUTS: Record<string, string> = {
  youtube: 'https://www.youtube.com',
  google: 'https://www.google.com',
  gmail: 'https://mail.google.com',
  github: 'https://github.com',
  stackoverflow: 'https://stackoverflow.com',
  'stack overflow': 'https://stackoverflow.com',
  wikipedia: 'https://www.wikipedia.org',
  reddit: 'https://www.reddit.com',
  twitter: 'https://x.com',
  x: 'https://x.com',
  linkedin: 'https://www.linkedin.com',
  instagram: 'https://www.instagram.com',
  netflix: 'https://www.netflix.com',
  spotify: 'https://open.spotify.com',
  amazon: 'https://www.amazon.in',
  maps: 'https://maps.google.com',
  drive: 'https://drive.google.com',
  calendar: 'https://calendar.google.com',
  chatgpt: 'https://chat.openai.com',
  claude: 'https://claude.ai',
  vercel: 'https://vercel.com/dashboard',
  figma: 'https://figma.com',
  notion: 'https://notion.so',
  hackernews: 'https://news.ycombinator.com',
  'hacker news': 'https://news.ycombinator.com',
};

/* ------------------------------------------------------------------ */
/* Personal destinations                                               */
/* ------------------------------------------------------------------ */

/**
 * "My" destinations — places that belong to the user specifically.
 *
 * These are templates, not URLs. `{ig}` and `{gh}` are substituted at call time
 * from whatever the live feeds report, so nothing here hardcodes an identity:
 * the Instagram handle comes from the account the current access token
 * actually authorises, and the GitHub user from `sources.ts`. Swap the token
 * and "open my reels" follows it without a code change.
 *
 * This matters more than it looks. Hardcoding a profile URL would silently
 * point at the wrong account the moment the token was regenerated for a
 * different one — and it would keep working, which is the worst kind of wrong.
 */
export const PERSONAL_TEMPLATES: Record<string, string> = {
  'my instagram': 'https://www.instagram.com/{ig}/',
  'my profile': 'https://www.instagram.com/{ig}/',
  'my reels': 'https://www.instagram.com/{ig}/reels/',
  'my posts': 'https://www.instagram.com/{ig}/',
  'my tagged': 'https://www.instagram.com/{ig}/tagged/',
  'my saved': 'https://www.instagram.com/{ig}/saved/',
  'my insights': 'https://www.instagram.com/{ig}/insights/',
  'instagram insights': 'https://www.instagram.com/{ig}/insights/',
  'creator studio': 'https://business.facebook.com/latest/content',
  'meta suite': 'https://business.facebook.com/latest/home',
  'my github': 'https://github.com/{gh}',
  'my repos': 'https://github.com/{gh}?tab=repositories',
};

export interface IdentityContext {
  /** Instagram handle, without the @. */
  instagram?: string;
  /** GitHub account name. */
  github?: string;
}

/** Normalise a spoken phrase for lookup: strip verbs, punctuation, the @. */
const normalise = (raw: string): string =>
  raw
    .trim()
    .toLowerCase()
    .replace(/^(please\s+)?(open|go to|visit|launch|show( me)?|pull up|take me to)\s+/, '')
    .replace(/\bmy own\b/, 'my')
    .replace(/[?.!,]+$/, '')
    .replace(/\s+/g, ' ');

/**
 * Resolve a personal destination, or null if the phrase is not one.
 *
 * Returns null rather than a fallback so the caller can fall through to the
 * general site resolver — "my reels" is personal, "reels" alone is not.
 */
export const resolvePersonalSite = (raw: string, ctx: IdentityContext): string | null => {
  const key = normalise(raw);

  let template = PERSONAL_TEMPLATES[key];

  /* Accept the handle spoken directly too: saying your own username, with or
     without the @, lands on the same place as "my profile". */
  if (!template && ctx.instagram) {
    const handle = ctx.instagram.toLowerCase();
    const bare = key.replace(/^@/, '');
    if (bare === handle || bare === `${handle} profile`) {
      template = 'https://www.instagram.com/{ig}/';
    } else if (bare === `${handle} reels` || bare === `${handle} on instagram`) {
      template = bare.endsWith('reels')
        ? 'https://www.instagram.com/{ig}/reels/'
        : 'https://www.instagram.com/{ig}/';
    }
  }

  if (!template) return null;

  // A template that needs an identity we do not have is not a match — better to
  // fall through to a web search than to open instagram.com/undefined/.
  if (template.includes('{ig}') && !ctx.instagram) return null;
  if (template.includes('{gh}') && !ctx.github) return null;

  return template
    .replace('{ig}', encodeURIComponent(ctx.instagram ?? ''))
    .replace('{gh}', encodeURIComponent(ctx.github ?? ''));
};

/**
 * Turn a spoken site reference into a URL.
 *
 * Accepts a shortcut key, a bare domain, or a full URL. Anything that isn't
 * recognisably a domain becomes a Google search, which is almost always what
 * the user meant when they said "open the thing about X".
 */
export const resolveSite = (raw: string): string => {
  const query = raw.trim();
  if (!query) return SITE_SHORTCUTS.google;

  const key = query.toLowerCase().replace(/^(open|go to|visit|launch)\s+/, '');

  if (SITE_SHORTCUTS[key]) return SITE_SHORTCUTS[key];
  if (/^https?:\/\//i.test(query)) return query;
  // Looks like a domain — "vercel.com", "news.bbc.co.uk"
  if (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(key)) return `https://${key}`;

  return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
};
