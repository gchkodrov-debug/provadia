/**
 * NEXUS — Desktop bridge, Windows backend (server only)
 *
 * The same verbs as the macOS backend, done the Windows way. The safety rules
 * are identical and, if anything, stricter:
 *
 *  1. `execFile`/`spawn` with argument arrays, never a shell. `cmd.exe` is
 *     never invoked, so `&`, `|`, `^` and `%` in any value are inert.
 *  2. PowerShell scripts are FIXED strings in this file. Anything that varies
 *     — a URL, clipboard text, an app name, a file path — is passed through an
 *     environment variable (`$env:NEXUS_ARG_*`) and read as data. Nothing
 *     caller-supplied is ever spliced into script text, so there is no
 *     escaping to get wrong.
 *  3. Apps are launched by the AppUserModelID the Start menu itself reports,
 *     via `explorer.exe shell:AppsFolder\<id>` — the path Windows uses to start
 *     Start-menu entries, for desktop and Store apps alike.
 *
 * Everything that runs a process goes through `runner`, which tests replace to
 * check the exact arguments and to feed canned output to the parsers.
 */

import { execFile, spawn } from 'node:child_process';
import { access, mkdir, readdir, writeFile } from 'node:fs/promises';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';

import type { ControlRequest, ControlResult, ScreenInfo } from '@/config/desktop';
import { BridgeError, TIMEOUT_MS, safeUrl, type DiscoveredApp } from './_bridge-shared';

/* ------------------------------------------------------------------ */
/* Process runner — injectable                                         */
/* ------------------------------------------------------------------ */

export interface WinRunner {
  /** Run to completion; resolve stdout. `env` is merged over process.env. */
  exec: (file: string, args: string[], env?: Record<string, string>, timeoutMs?: number) => Promise<string>;
  /** Start and forget — for apps and browsers, which outlive the request. */
  spawnDetached: (file: string, args: string[]) => void;
  exists: (path: string) => Promise<boolean>;
}

const defaultRunner: WinRunner = {
  exec: (file, args, env, timeoutMs = TIMEOUT_MS) =>
    new Promise((resolve, reject) => {
      execFile(
        file,
        args,
        {
          timeout: timeoutMs,
          maxBuffer: 4 * 1024 * 1024,
          windowsHide: true,
          env: env ? { ...process.env, ...env } : process.env,
        },
        (err, stdout, stderr) => {
          if (err) {
            if ((err as { killed?: boolean }).killed) {
              reject(new BridgeError(`${file} timed out after ${Math.round(timeoutMs / 1000)}s.`, 504));
            } else {
              reject(new BridgeError((stderr || err.message || `${file} failed`).toString().trim().slice(0, 300), 500));
            }
            return;
          }
          resolve(stdout.toString().trim());
        },
      );
    }),
  spawnDetached: (file, args) => {
    const child = spawn(file, args, { detached: true, stdio: 'ignore', windowsHide: false });
    child.on('error', () => {
      /* reported by the caller's own checks; never crash the server */
    });
    child.unref();
  },
  exists: async (path) => {
    try {
      await access(path);
      return true;
    } catch {
      return false;
    }
  },
};

let runner: WinRunner = defaultRunner;

/** Test hook: replace the process runner. Returns a restore function. */
export const __setWinRunner = (r: WinRunner) => {
  const previous = runner;
  runner = r;
  return () => {
    runner = previous;
  };
};

/**
 * Run a fixed PowerShell script. `args` become `$env:NEXUS_ARG_<KEY>`; the
 * script reads them as data. UTF-8 output so app names with accents survive.
 */
export const powershell = (script: string, args: Record<string, string> = {}, timeoutMs?: number) => {
  const env: Record<string, string> = {};
  for (const [k, v] of Object.entries(args)) env[`NEXUS_ARG_${k.toUpperCase()}`] = v;
  return runner.exec(
    'powershell.exe',
    [
      '-NoProfile',
      '-NonInteractive',
      '-ExecutionPolicy',
      'Bypass',
      '-Command',
      `[Console]::OutputEncoding = [System.Text.Encoding]::UTF8; ${script}`,
    ],
    env,
    timeoutMs,
  );
};

/* ------------------------------------------------------------------ */
/* Native helpers — compiled per call, C# 5 for Windows PowerShell 5.1  */
/* ------------------------------------------------------------------ */

/**
 * Windows that belong to someone else can't simply be focused: a background
 * process asking for the foreground gets a flashing taskbar button instead,
 * while AppActivate reports success. Anything that then presses a key would
 * press it in whatever window really is in front. So every key NEXUS sends to
 * an app is preceded by Focus(), which tries the polite way, then attaching to
 * the foreground thread's input, then the Alt-key unlock — and reports
 * whether the window is *actually* in front. If it isn't, nothing is pressed.
 *
 * Keys are real virtual-key events (keybd_event), not SendKeys characters:
 * SendKeys([char]179) means "play/pause" only on layouts where ³ has no key.
 * On a German keyboard it types ³.
 */
export const NATIVE_CS = `Add-Type -TypeDefinition @'
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;
using System.Text.RegularExpressions;

namespace NexusWin {
  public static class Native {
    [DllImport("user32.dll")] public static extern void keybd_event(byte vk, byte scan, uint flags, UIntPtr extra);
    [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
    [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
    [DllImport("user32.dll")] public static extern bool BringWindowToTop(IntPtr h);
    [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int cmd);
    [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr h);
    [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
    [DllImport("user32.dll")] public static extern IntPtr GetWindow(IntPtr h, uint cmd);
    [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
    [DllImport("kernel32.dll")] public static extern uint GetCurrentThreadId();
    [DllImport("user32.dll")] public static extern bool AttachThreadInput(uint attach, uint to, bool on);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern int GetWindowText(IntPtr h, StringBuilder text, int max);
    [DllImport("user32.dll")] public static extern int GetWindowTextLength(IntPtr h);
    [DllImport("user32.dll")] public static extern bool MoveWindow(IntPtr h, int x, int y, int w, int ht, bool repaint);
    [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
    public delegate bool EnumProc(IntPtr h, IntPtr l);
    [DllImport("user32.dll")] public static extern bool EnumWindows(EnumProc cb, IntPtr l);

    public static string Title(IntPtr h) {
      int n = GetWindowTextLength(h);
      if (n <= 0) return "";
      StringBuilder sb = new StringBuilder(n + 1);
      GetWindowText(h, sb, sb.Capacity);
      return sb.ToString();
    }

    static bool IsAppWindow(IntPtr h) {
      return IsWindowVisible(h) && GetWindow(h, 4) == IntPtr.Zero && GetWindowTextLength(h) > 0;
    }

    /* Visible top-level app windows whose title matches the pattern. */
    public static IntPtr[] Find(string pattern) {
      Regex re = new Regex(pattern, RegexOptions.IgnoreCase);
      List<IntPtr> found = new List<IntPtr>();
      EnumWindows(delegate (IntPtr h, IntPtr l) {
        if (IsAppWindow(h) && re.IsMatch(Title(h))) found.Add(h);
        return true;
      }, IntPtr.Zero);
      return found.ToArray();
    }

    /* Visible top-level app windows of processes with this image name (no .exe). */
    public static IntPtr[] OfProcess(string name) {
      List<IntPtr> found = new List<IntPtr>();
      Dictionary<uint, string> names = new Dictionary<uint, string>();
      EnumWindows(delegate (IntPtr h, IntPtr l) {
        if (!IsAppWindow(h)) return true;
        uint pid;
        GetWindowThreadProcessId(h, out pid);
        string n;
        if (!names.TryGetValue(pid, out n)) {
          try { n = System.Diagnostics.Process.GetProcessById((int)pid).ProcessName; } catch { n = ""; }
          names[pid] = n;
        }
        if (string.Equals(n, name, StringComparison.OrdinalIgnoreCase)) found.Add(h);
        return true;
      }, IntPtr.Zero);
      return found.ToArray();
    }

    public static void Key(byte vk, bool extended) {
      uint f = extended ? 1u : 0u;
      keybd_event(vk, 0, f, UIntPtr.Zero);
      keybd_event(vk, 0, f | 2u, UIntPtr.Zero);
    }

    /* A modifier chord, e.g. Ctrl+V. */
    public static void Chord(byte modifier, byte vk) {
      keybd_event(modifier, 0, 0, UIntPtr.Zero);
      keybd_event(vk, 0, 0, UIntPtr.Zero);
      keybd_event(vk, 0, 2, UIntPtr.Zero);
      keybd_event(modifier, 0, 2, UIntPtr.Zero);
    }

    /* Bring a window to the front. True only if it really is in front. */
    public static bool Focus(IntPtr h) {
      if (IsIconic(h)) ShowWindow(h, 9);
      if (GetForegroundWindow() == h) return true;
      SetForegroundWindow(h);
      if (GetForegroundWindow() == h) return true;
      uint pid;
      uint fgThread = GetWindowThreadProcessId(GetForegroundWindow(), out pid);
      uint me = GetCurrentThreadId();
      if (fgThread != 0 && fgThread != me) {
        AttachThreadInput(me, fgThread, true);
        BringWindowToTop(h);
        SetForegroundWindow(h);
        AttachThreadInput(me, fgThread, false);
      }
      if (GetForegroundWindow() == h) return true;
      keybd_event(0x12, 0, 0, UIntPtr.Zero);
      SetForegroundWindow(h);
      keybd_event(0x12, 0, 2, UIntPtr.Zero);
      System.Threading.Thread.Sleep(150);
      return GetForegroundWindow() == h;
    }
  }
}
'@`;

/**
 * The default playback device through Core Audio — an exact level and a real
 * mute state, where volume keys only step by 2% and mute only toggles.
 */
export const AUDIO_CS = `Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;

namespace NexusWin {
  [Guid("5CDF2C82-841E-4546-9722-0CF74078229A"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
  interface IAudioEndpointVolume {
    int f(); int g(); int h(); int i();
    int SetMasterVolumeLevelScalar(float level, Guid context);
    int j();
    int GetMasterVolumeLevelScalar(out float level);
    int k(); int l(); int m(); int n();
    int SetMute([MarshalAs(UnmanagedType.Bool)] bool mute, Guid context);
    int GetMute(out bool mute);
  }
  [Guid("D666063F-1587-4E43-81F1-B948E807363F"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
  interface IMMDevice {
    int Activate(ref Guid id, int clsCtx, int activationParams, out IAudioEndpointVolume aev);
  }
  [Guid("A95664D2-9614-4F35-A746-DE8DB63617E6"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
  interface IMMDeviceEnumerator {
    int f();
    int GetDefaultAudioEndpoint(int dataFlow, int role, out IMMDevice endpoint);
  }
  [ComImport, Guid("BCDE0395-E52F-467C-8E3D-C4579291692E")] class MMDeviceEnumeratorComObject { }

  public static class Audio {
    static IAudioEndpointVolume Endpoint() {
      IMMDeviceEnumerator enumerator = (IMMDeviceEnumerator)(new MMDeviceEnumeratorComObject());
      IMMDevice device = null;
      Marshal.ThrowExceptionForHR(enumerator.GetDefaultAudioEndpoint(0, 1, out device));
      IAudioEndpointVolume volume = null;
      Guid id = typeof(IAudioEndpointVolume).GUID;
      Marshal.ThrowExceptionForHR(device.Activate(ref id, 23, 0, out volume));
      return volume;
    }
    public static float Volume {
      get { float v = -1; Marshal.ThrowExceptionForHR(Endpoint().GetMasterVolumeLevelScalar(out v)); return v; }
      set { Marshal.ThrowExceptionForHR(Endpoint().SetMasterVolumeLevelScalar(value, Guid.Empty)); }
    }
    public static bool Mute {
      get { bool m; Marshal.ThrowExceptionForHR(Endpoint().GetMute(out m)); return m; }
      set { Marshal.ThrowExceptionForHR(Endpoint().SetMute(value, Guid.Empty)); }
    }
  }
}
'@`;

/* ------------------------------------------------------------------ */
/* Applications                                                        */
/* ------------------------------------------------------------------ */

/** Windows' own apps — listed after the user's, and left out of the model's inventory. */
const BUILT_IN = new Set(
  [
    'settings', 'calculator', 'notepad', 'file explorer', 'paint', 'snipping tool', 'command prompt',
    'windows powershell', 'windows powershell ise', 'task manager', 'control panel', 'photos', 'clock',
    'camera', 'mail', 'calendar', 'microsoft store', 'terminal', 'windows terminal', 'media player',
    'sticky notes', 'weather', 'tips', 'get help', 'feedback hub', 'xbox', 'phone link', 'run',
    'registry editor', 'character map', 'remote desktop connection', 'windows security', 'magnifier',
    'narrator', 'on-screen keyboard', 'quick assist', 'sound recorder', 'voice recorder', 'maps',
    'microsoft edge', 'copilot', 'microsoft clipchamp', 'solitaire & casual games', 'news', 'outlook (new)',
    // Windows Tools: the MMC consoles have generated AppIDs, so only their names give them away.
    'windows tools', 'computer management', 'event viewer', 'task scheduler', 'performance monitor',
    'resource monitor', 'local security policy', 'services', 'component services', 'print management',
    'system configuration', 'system information', 'disk cleanup', 'recovery drive', 'steps recorder',
    'defragment and optimize drives', 'windows memory diagnostic', 'iscsi initiator', 'game bar',
    'odbc data sources (32-bit)', 'odbc data sources (64-bit)', 'live captions', 'voice access',
    'windows media player legacy', 'windows defender firewall with advanced security',
  ],
);

/**
 * AppIDs of Windows' own programs: System32 and SysWOW64 (by known-folder id),
 * and `Microsoft.Windows.*` entries. Left uncounted, these filled the model's
 * 60-app inventory ahead of the user's own apps.
 */
const SYSTEM_APP_ID =
  /^(windows\.|MicrosoftWindows\.|Microsoft\.Windows\.|\{1AC14E77-02E7-4E5D-B744-2EB1AE5198B7\}\\|\{D65231B0-B2F1-4857-A4CE-A8E7C6EA7D27\}\\)/i;

/** Start-menu entries that are not apps. */
const NOT_AN_APP = /uninstall|read ?me|help|documentation|website|license|release notes|manual|support center|\.url$/i;

interface StartApp {
  Name?: string;
  AppID?: string;
}

/** Parse `Get-StartApps | ConvertTo-Json` — a single app comes back as an object, not an array. */
export const parseStartApps = (json: string): DiscoveredApp[] => {
  if (!json.trim()) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    return [];
  }
  const list = (Array.isArray(parsed) ? parsed : [parsed]) as StartApp[];
  const seen = new Map<string, DiscoveredApp>();
  for (const item of list) {
    const name = item?.Name?.trim();
    const id = item?.AppID?.trim();
    // A web link pinned in the Start menu ("Steam Support Center") is not an app.
    if (!name || !id || NOT_AN_APP.test(name) || /[\r\n]/.test(id) || /^https?:/i.test(id)) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.set(key, {
      name,
      key,
      launchId: id,
      system: BUILT_IN.has(key) || SYSTEM_APP_ID.test(id),
    });
  }
  return [...seen.values()];
};

/** Fallback when `Get-StartApps` is unavailable: walk the Start-menu shortcut folders. */
const scanShortcuts = async (): Promise<DiscoveredApp[]> => {
  const roots = [
    process.env.ProgramData && join(process.env.ProgramData, 'Microsoft', 'Windows', 'Start Menu', 'Programs'),
    process.env.APPDATA && join(process.env.APPDATA, 'Microsoft', 'Windows', 'Start Menu', 'Programs'),
  ].filter((r): r is string => !!r);

  const found = new Map<string, DiscoveredApp>();
  const walk = async (dir: string, depth: number) => {
    let entries: import('node:fs').Dirent[];
    try {
      entries = await readdir(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      const path = join(dir, e.name);
      if (e.isDirectory() && depth < 3) await walk(path, depth + 1);
      else if (e.isFile() && e.name.toLowerCase().endsWith('.lnk')) {
        const name = e.name.slice(0, -4);
        const key = name.toLowerCase();
        if (NOT_AN_APP.test(name) || found.has(key)) continue;
        found.set(key, { name, key, launchId: path, system: BUILT_IN.has(key) });
      }
    }
  };
  for (const r of roots) await walk(r, 0);
  return [...found.values()];
};

export const winDiscoverApps = async (): Promise<DiscoveredApp[]> => {
  let apps: DiscoveredApp[] = [];
  try {
    apps = parseStartApps(await powershell('Get-StartApps | Select-Object Name, AppID | ConvertTo-Json -Compress'));
  } catch {
    /* older or trimmed Windows: fall back to the shortcut folders */
  }
  if (!apps.length) apps = await scanShortcuts();

  // File Explorer is always there, Start menu or not.
  if (!apps.some((a) => a.key === 'file explorer')) {
    apps.push({ name: 'File Explorer', key: 'file explorer', system: true, launchId: 'explorer.exe' });
  }

  return apps.sort((a, b) => (a.system !== b.system ? (a.system ? 1 : -1) : a.name.localeCompare(b.name)));
};

export const winLaunchApp = async (app: DiscoveredApp): Promise<void> => {
  const id = app.launchId;
  if (!id) throw new BridgeError(`Don't know how to start ${app.name}.`, 500);
  if (id === 'explorer.exe') {
    runner.spawnDetached('explorer.exe', []);
  } else if (/\.lnk$/i.test(id)) {
    // Opening a shortcut through Explorer starts its target, with its arguments.
    runner.spawnDetached('explorer.exe', [id]);
  } else {
    runner.spawnDetached('explorer.exe', [`shell:AppsFolder\\${id}`]);
  }
};

/* ------------------------------------------------------------------ */
/* Web                                                                 */
/* ------------------------------------------------------------------ */

/**
 * Hand an app-protocol link (whatsapp:, spotify:) to whatever app registered
 * it — through Explorer, never a shell. Only schemes on this list pass.
 */
const PROTOCOLS = /^(whatsapp|spotify):/i;
export const winOpenProtocol = (url: string) => {
  if (!PROTOCOLS.test(url) || /[\r\n"]/.test(url)) throw new BridgeError('Unsupported app link.');
  runner.spawnDetached('explorer.exe', [url]);
};

/**
 * Open an app link and, if asked, press Enter in the app it opens — the whole
 * sequence in one script so nothing else can run in between:
 *
 *   1. note whether a matching window already existed (warm or cold start)
 *   2. open the link
 *   3. wait for a window whose title matches
 *   4. let the app settle — longer from a cold start
 *   5. bring it to the front, and confirm it is in front
 *   6. press Enter only if it still is, a quarter-second later
 *
 * Answers: sent · focused (draft, in front) · notfront · nowindow.
 */
export const WIN_OPEN_AND_PRESS = `${NATIVE_CS}
$ErrorActionPreference = 'Stop'
$pattern = $env:NEXUS_ARG_PATTERN
$send = $env:NEXUS_ARG_SEND -eq '1'
$existed = [NexusWin.Native]::Find($pattern).Length -gt 0
Start-Process -FilePath $env:NEXUS_ARG_LINK
$deadline = (Get-Date).AddMilliseconds([int]$env:NEXUS_ARG_WAIT)
$h = [IntPtr]::Zero
while ((Get-Date) -lt $deadline) {
  $found = [NexusWin.Native]::Find($pattern)
  if ($found.Length -gt 0) { $h = $found[0]; break }
  Start-Sleep -Milliseconds 250
}
if ($h -eq [IntPtr]::Zero) { 'nowindow'; exit 0 }
if ($existed) { Start-Sleep -Milliseconds ([int]$env:NEXUS_ARG_SETTLE_WARM) } else { Start-Sleep -Milliseconds ([int]$env:NEXUS_ARG_SETTLE_COLD) }
if (-not [NexusWin.Native]::Focus($h)) { 'notfront'; exit 0 }
$paste = $env:NEXUS_ARG_PASTE
if ($paste) {
  # Too long for a link: paste it into the chat, then put the clipboard back.
  $saved = $null
  try { $saved = Get-Clipboard -Raw } catch { $saved = $null }
  Set-Clipboard -Value $paste
  Start-Sleep -Milliseconds 150
  if ([NexusWin.Native]::GetForegroundWindow() -ne $h) {
    if ($saved) { Set-Clipboard -Value $saved }
    'notfront'; exit 0
  }
  [NexusWin.Native]::Chord(0x11, 0x56)
  Start-Sleep -Milliseconds 500
  if ($saved) { Set-Clipboard -Value $saved }
}
if (-not $send) { 'focused'; exit 0 }
Start-Sleep -Milliseconds 250
if ([NexusWin.Native]::GetForegroundWindow() -ne $h) { 'notfront'; exit 0 }
[NexusWin.Native]::Key(0x0D, $false)
'sent'`;

export type OpenAndPress = 'sent' | 'focused' | 'notfront' | 'nowindow';

/** WhatsApp's window: "WhatsApp", "WhatsApp Beta", or "(3) WhatsApp" with unread messages — never a browser tab. */
export const WHATSAPP_TITLE = '^(\\(\\d+\\)\\s*)?WhatsApp( Beta)?$';

export const winOpenAndPress = async (opts: {
  link: string;
  titlePattern: string;
  send: boolean;
  /** Text to paste after the window is in front — for messages too long for the link itself. */
  paste?: string;
  waitMs?: number;
  settleWarmMs?: number;
  settleColdMs?: number;
}): Promise<OpenAndPress> => {
  if (!PROTOCOLS.test(opts.link) || /[\r\n"]/.test(opts.link)) throw new BridgeError('Unsupported app link.');
  const wait = opts.waitMs ?? 12_000;
  const warm = opts.settleWarmMs ?? 2_500;
  const cold = opts.settleColdMs ?? 4_000;
  const out = (
    await powershell(
      WIN_OPEN_AND_PRESS,
      {
        link: opts.link,
        pattern: opts.titlePattern,
        send: opts.send ? '1' : '0',
        paste: opts.paste ?? '',
        wait: String(wait),
        settle_warm: String(warm),
        settle_cold: String(cold),
      },
      wait + cold + 8_000,
    )
  )
    .trim()
    .split(/\r?\n/)
    .pop();
  return out === 'sent' || out === 'focused' || out === 'notfront' || out === 'nowindow' ? out : 'notfront';
};

/**
 * Wait until a process's main window title matches `want` — Spotify's window
 * is titled "Artist - Song" while a song plays. Returns the last title seen
 * ('' if there was no window), matched or not.
 */
export const WIN_WAIT_TITLE = `$ErrorActionPreference = 'Stop'
$deadline = (Get-Date).AddMilliseconds([int]$env:NEXUS_ARG_WAIT)
$t = ''
do {
  $p = Get-Process -Name $env:NEXUS_ARG_NAME -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowTitle } | Select-Object -First 1
  if ($p) { $t = $p.MainWindowTitle; if ($t -match $env:NEXUS_ARG_WANT) { break } }
  Start-Sleep -Milliseconds 300
} while ((Get-Date) -lt $deadline)
$t`;

export const winWaitForTitle = async (processName: string, wantPattern: string, waitMs: number): Promise<string> =>
  (
    await powershell(WIN_WAIT_TITLE, { name: processName, want: wantPattern, wait: String(waitMs) }, waitMs + 6_000).catch(
      () => '',
    )
  ).trim();

/** Is a process with this image name (e.g. "Spotify.exe") running? */
export const winIsRunning = (exe: string) => isRunning(exe);

/** Open in the default browser, the way a clicked link would. */
export const winOpenUrl = async (url: string): Promise<void> => {
  runner.spawnDetached('rundll32.exe', ['url.dll,FileProtocolHandler', safeUrl(url)]);
};

interface BrowserDef {
  name: string;
  exe: string;
  paths: (string | undefined)[];
  chromium: boolean;
}

const pf = process.env.ProgramFiles;
const pf86 = process.env['ProgramFiles(x86)'];
const local = process.env.LOCALAPPDATA;
const j = (...parts: (string | undefined)[]) => (parts.every(Boolean) ? join(...(parts as string[])) : undefined);

export const WIN_BROWSERS: BrowserDef[] = [
  {
    name: 'Google Chrome',
    exe: 'chrome.exe',
    chromium: true,
    paths: [j(pf, 'Google', 'Chrome', 'Application', 'chrome.exe'), j(pf86, 'Google', 'Chrome', 'Application', 'chrome.exe'), j(local, 'Google', 'Chrome', 'Application', 'chrome.exe')],
  },
  {
    name: 'Microsoft Edge',
    exe: 'msedge.exe',
    chromium: true,
    paths: [j(pf86, 'Microsoft', 'Edge', 'Application', 'msedge.exe'), j(pf, 'Microsoft', 'Edge', 'Application', 'msedge.exe')],
  },
  {
    name: 'Brave',
    exe: 'brave.exe',
    chromium: true,
    paths: [j(pf, 'BraveSoftware', 'Brave-Browser', 'Application', 'brave.exe'), j(local, 'BraveSoftware', 'Brave-Browser', 'Application', 'brave.exe')],
  },
  {
    name: 'Firefox',
    exe: 'firefox.exe',
    chromium: false,
    paths: [j(pf, 'Mozilla Firefox', 'firefox.exe'), j(pf86, 'Mozilla Firefox', 'firefox.exe')],
  },
];

const installedPath = async (b: BrowserDef): Promise<string | null> => {
  for (const p of b.paths) if (p && (await runner.exists(p))) return p;
  return null;
};

const isRunning = async (exe: string): Promise<boolean> => {
  const out = await runner.exec('tasklist.exe', ['/FI', `IMAGENAME eq ${exe}`, '/NH', '/FO', 'CSV']).catch(() => '');
  return out.toLowerCase().includes(exe.toLowerCase());
};

/** Prefer the named browser, then one already running, then the first installed. */
const chooseBrowser = async (preferred?: string): Promise<{ def: BrowserDef; path: string } | null> => {
  const candidates: { def: BrowserDef; path: string }[] = [];
  for (const def of WIN_BROWSERS) {
    const path = await installedPath(def);
    if (path) candidates.push({ def, path });
  }
  if (!candidates.length) return null;

  if (preferred) {
    const q = preferred.toLowerCase();
    const hit = candidates.find((c) => c.def.name.toLowerCase().includes(q) || q.includes(c.def.name.toLowerCase().split(' ').pop()!));
    if (hit) return hit;
  }
  for (const c of candidates) if (c.def.chromium && (await isRunning(c.def.exe))) return c;
  return candidates[0];
};

/* ------------------------------------------------------------------ */
/* Displays                                                            */
/* ------------------------------------------------------------------ */

const SCREENS_SCRIPT = `Add-Type -AssemblyName System.Windows.Forms
$i = 0
$list = foreach ($s in [System.Windows.Forms.Screen]::AllScreens) {
  $w = $s.WorkingArea
  [pscustomobject]@{ index = $i; name = ('Display ' + ($i + 1)); x = $w.X; y = $w.Y; width = $w.Width; height = $w.Height; primary = $s.Primary }
  $i++
}
ConvertTo-Json -Compress -InputObject @($list)`;

export const parseScreens = (json: string): ScreenInfo[] => {
  const parsed = JSON.parse(json) as unknown;
  const list = (Array.isArray(parsed) ? parsed : [parsed]) as ScreenInfo[];
  return list
    .filter((s) => s && Number.isFinite(s.width) && s.width > 0)
    .map((s, i) => ({
      index: i,
      name: s.primary ? `${s.name} (main)` : s.name,
      x: s.x,
      y: s.y,
      width: s.width,
      height: s.height,
      primary: !!s.primary,
    }));
};

export const winListScreens = async (): Promise<ScreenInfo[]> => {
  const raw = await powershell(SCREENS_SCRIPT);
  let screens: ScreenInfo[];
  try {
    screens = parseScreens(raw);
  } catch {
    throw new BridgeError(`Could not read display layout: ${raw.slice(0, 120)}`, 500);
  }
  if (!screens.length) throw new BridgeError('No displays reported.', 500);
  return screens;
};

/** Handles of a browser's current windows, so the one about to open can be told apart. */
export const WIN_SNAPSHOT = `${NATIVE_CS}
$ErrorActionPreference = 'Stop'
([NexusWin.Native]::OfProcess($env:NEXUS_ARG_PROCESS) | ForEach-Object { [string]$_ }) -join ','`;

/** Wait for a window of the process that wasn't in the snapshot, then move it onto the screen and bring it forward. */
export const WIN_PLACE = `${NATIVE_CS}
$ErrorActionPreference = 'Stop'
$before = @{}
foreach ($t in ($env:NEXUS_ARG_BEFORE -split ',')) { if ($t) { $before[$t] = $true } }
$deadline = (Get-Date).AddMilliseconds([int]$env:NEXUS_ARG_WAIT)
$h = [IntPtr]::Zero
while ($h -eq [IntPtr]::Zero -and (Get-Date) -lt $deadline) {
  foreach ($w in [NexusWin.Native]::OfProcess($env:NEXUS_ARG_PROCESS)) {
    if (-not $before.ContainsKey([string]$w)) { $h = $w; break }
  }
  if ($h -eq [IntPtr]::Zero) { Start-Sleep -Milliseconds 200 }
}
if ($h -eq [IntPtr]::Zero) { 'nowindow'; exit 0 }
Start-Sleep -Milliseconds 250
[NexusWin.Native]::ShowWindow($h, 9) | Out-Null
[NexusWin.Native]::MoveWindow($h, [int]$env:NEXUS_ARG_X, [int]$env:NEXUS_ARG_Y, [int]$env:NEXUS_ARG_W, [int]$env:NEXUS_ARG_H, $true) | Out-Null
[NexusWin.Native]::Focus($h) | Out-Null
'placed'`;

/**
 * A URL in a NEW browser window on a chosen display.
 *
 * Chromium reads --window-position/--window-size only when it starts a new
 * browser process; with the browser already running — the usual case — the
 * flags are ignored and the window opens wherever Chrome likes. So the
 * window is placed afterwards: snapshot the browser's windows, open the new
 * one, find it by elimination, move it. That works for Firefox too. The flags
 * stay, for a cold start, where they avoid a visible jump.
 */
export const winOpenUrlInWindow = async (
  url: string,
  screen: ScreenInfo,
  preferredBrowser?: string,
): Promise<{ browser: string; screen: ScreenInfo; placed: boolean; note?: string }> => {
  const safe = safeUrl(url);
  const choice = await chooseBrowser(preferredBrowser);
  if (!choice) {
    await winOpenUrl(safe);
    return { browser: 'default browser', screen, placed: false, note: 'no Chrome, Edge, Brave or Firefox found' };
  }

  const processName = choice.def.exe.replace(/\.exe$/i, '');
  const inset = Math.round(Math.min(screen.width, screen.height) * 0.04);
  const rect = { x: screen.x + inset, y: screen.y + inset, w: screen.width - inset * 2, h: screen.height - inset * 2 };
  const before = await powershell(WIN_SNAPSHOT, { process: processName }).catch(() => null);

  runner.spawnDetached(
    choice.path,
    choice.def.chromium
      ? ['--new-window', `--window-position=${rect.x},${rect.y}`, `--window-size=${rect.w},${rect.h}`, safe]
      : ['-new-window', safe],
  );

  if (before === null) return { browser: choice.def.name, screen, placed: false, note: 'could not read window positions' };
  const placed = await powershell(
    WIN_PLACE,
    { process: processName, before: before.trim(), wait: '8000', x: String(rect.x), y: String(rect.y), w: String(rect.w), h: String(rect.h) },
    20_000,
  ).catch(() => '');
  return placed.trim().endsWith('placed')
    ? { browser: choice.def.name, screen, placed: true }
    : { browser: choice.def.name, screen, placed: false, note: 'the new window did not appear in time to be placed' };
};

/* ------------------------------------------------------------------ */
/* Capture & clipboard                                                 */
/* ------------------------------------------------------------------ */

export { CAPTURE_SCRIPT as WIN_CAPTURE };
export const WIN_SHOT_DIR = join(tmpdir(), 'nexus-captures');

/* DPI-aware first: otherwise, at 125% or 150% scaling, Windows reports the
   desktop in scaled units and only the top-left part of it is captured. */
const CAPTURE_SCRIPT = `${NATIVE_CS}
[NexusWin.Native]::SetProcessDPIAware() | Out-Null
Add-Type -AssemblyName System.Windows.Forms, System.Drawing
$b = [System.Windows.Forms.SystemInformation]::VirtualScreen
$bmp = New-Object System.Drawing.Bitmap $b.Width, $b.Height
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.CopyFromScreen($b.Left, $b.Top, 0, 0, $bmp.Size)
$bmp.Save($env:NEXUS_ARG_PATH, [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose()`;

export const winCaptureScreen = async (): Promise<string> => {
  await mkdir(WIN_SHOT_DIR, { recursive: true });
  const path = join(WIN_SHOT_DIR, `capture-${Date.now()}.png`);
  await powershell(CAPTURE_SCRIPT, { path });
  return path;
};

export const winReadClipboard = () => powershell('Get-Clipboard -Raw');

export const winWriteClipboard = async (text: string): Promise<void> => {
  await powershell('Set-Clipboard -Value $env:NEXUS_ARG_TEXT', { text });
};

/* ------------------------------------------------------------------ */
/* Control verbs                                                       */
/* ------------------------------------------------------------------ */

/**
 * Media and volume through the system's virtual media keys. They go to
 * whatever Windows considers the current media session — Spotify, a YouTube
 * tab, Media Player — exactly as the keyboard's own keys would.
 */
const KEY = { mute: 173, volumeDown: 174, volumeUp: 175, next: 176, previous: 177, playPause: 179 } as const;

export const WIN_KEY = `${NATIVE_CS}
$ErrorActionPreference = 'Stop'
$vk = [byte][int]$env:NEXUS_ARG_CODE
$n = [int]$env:NEXUS_ARG_TIMES
for ($i = 0; $i -lt $n; $i++) { [NexusWin.Native]::Key($vk, $true); Start-Sleep -Milliseconds 12 }`;

/** Press a media or volume key — a real virtual-key event, whatever the keyboard layout. */
const pressKey = (code: number, times = 1) =>
  powershell(WIN_KEY, { code: String(code), times: String(Math.max(1, Math.min(60, Math.round(times)))) });

export const WIN_AUDIO = `${AUDIO_CS}
$ErrorActionPreference = 'Stop'
switch ($env:NEXUS_ARG_OP) {
  'set'    { [NexusWin.Audio]::Mute = $false; [NexusWin.Audio]::Volume = [float]([int]$env:NEXUS_ARG_LEVEL / 100.0) }
  'up'     { [NexusWin.Audio]::Mute = $false; [NexusWin.Audio]::Volume = [float][Math]::Min(1.0, [NexusWin.Audio]::Volume + 0.1) }
  'down'   { [NexusWin.Audio]::Volume = [float][Math]::Max(0.0, [NexusWin.Audio]::Volume - 0.1) }
  'mute'   { [NexusWin.Audio]::Mute = $true }
  'unmute' { [NexusWin.Audio]::Mute = $false }
}
'{0}|{1}' -f [int][Math]::Round([NexusWin.Audio]::Volume * 100), [NexusWin.Audio]::Mute`;

/** Exact volume through Core Audio. Returns the level and mute state after the change. */
const audio = async (op: 'set' | 'up' | 'down' | 'mute' | 'unmute', level = 0): Promise<{ level: number; muted: boolean }> => {
  let out: string;
  try {
    out = await powershell(WIN_AUDIO, { op, level: String(level) });
  } catch (err) {
    const msg = (err as Error).message;
    if (/80070490|element not found|no audio/i.test(msg)) throw new BridgeError('No sound output device is connected.', 404);
    throw err;
  }
  const [lv, muted] = out.trim().split(/\r?\n/).pop()!.split('|');
  return { level: Number.parseInt(lv, 10), muted: /true/i.test(muted ?? '') };
};

const HIDE_OTHERS_SCRIPT = `Add-Type -Namespace NexusWin -Name Fg -MemberDefinition '[DllImport("user32.dll")] public static extern System.IntPtr GetForegroundWindow(); [DllImport("user32.dll")] public static extern bool ShowWindow(System.IntPtr h, int c);'
$fg = [NexusWin.Fg]::GetForegroundWindow()
(New-Object -ComObject Shell.Application).MinimizeAll()
Start-Sleep -Milliseconds 400
[NexusWin.Fg]::ShowWindow($fg, 9) | Out-Null`;

const SLEEP_DISPLAY_SCRIPT = `Add-Type -Namespace NexusWin -Name Mon -MemberDefinition '[DllImport("user32.dll")] public static extern bool PostMessage(int hWnd, int msg, int wParam, int lParam);'
[NexusWin.Mon]::PostMessage(0xffff, 0x0112, 0xF170, 2) | Out-Null`;

/** Close an app's windows the way clicking × would — unsaved-work prompts still appear. Never killed. */
/* Description and Product read the executable's version info, which throws
   for elevated processes — each process is checked on its own, so one
   inaccessible process can't abort the search. */
export const QUIT_SCRIPT = `$n = [System.Management.Automation.WildcardPattern]::Escape($env:NEXUS_ARG_NAME)
$c = $env:NEXUS_ARG_COMPACT
$count = 0
foreach ($p in (Get-Process | Where-Object { $_.MainWindowHandle -ne 0 })) {
  $match = $false
  try {
    $match = ($p.ProcessName -ieq $c) -or ($p.MainWindowTitle -like ('*' + $n + '*'))
    if (-not $match) { $match = ($p.Description -ieq $env:NEXUS_ARG_NAME) -or ($p.Product -ieq $env:NEXUS_ARG_NAME) }
  } catch { $match = $false }
  if ($match -and $p.CloseMainWindow()) { $count++ }
}
$count`;

/** Notes and reminders: plain text files in Documents, opened in Notepad. */
const notesDir = () => join(process.env.USERPROFILE || homedir(), 'Documents', 'NEXUS Notes');

const safeFileName = (s: string) =>
  s.replace(/[<>:"/\\|?*\x00-\x1f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60) || 'Note';

const saveNote = async (title: string, body: string) => {
  const dir = notesDir();
  await mkdir(dir, { recursive: true });
  const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ').replace(':', '.');
  const path = join(dir, `${safeFileName(title)} — ${stamp}.txt`);
  await writeFile(path, `${title}\r\n\r\n${body.replace(/\r?\n/g, '\r\n')}\r\n`, 'utf8');
  runner.spawnDetached('notepad.exe', [path]);
  return path;
};

export const winControl = async (
  body: ControlRequest,
  resolveAppName: (name: string) => Promise<DiscoveredApp | null>,
): Promise<ControlResult> => {
  switch (body.action) {
    case 'media.playpause':
      await pressKey(KEY.playPause);
      return { ok: true, summary: 'Toggled playback' };
    case 'media.next':
      await pressKey(KEY.next);
      return { ok: true, summary: 'Skipped ahead' };
    case 'media.previous':
      await pressKey(KEY.previous);
      return { ok: true, summary: 'Went back' };

    case 'volume.set': {
      if (typeof body.level !== 'number') throw new BridgeError('volume.set needs a level.');
      const level = Math.max(0, Math.min(100, Math.round(body.level)));
      const now = await audio('set', level);
      return { ok: true, summary: `Volume ${now.level}%`, value: String(now.level) };
    }
    case 'volume.up': {
      const now = await audio('up');
      return { ok: true, summary: `Volume ${now.level}%`, value: String(now.level) };
    }
    case 'volume.down': {
      const now = await audio('down');
      return { ok: true, summary: `Volume ${now.level}%`, value: String(now.level) };
    }
    case 'volume.mute':
      await audio('mute');
      return { ok: true, summary: 'Muted' };
    case 'volume.unmute': {
      const now = await audio('unmute');
      return { ok: true, summary: `Unmuted — volume ${now.level}%`, value: String(now.level) };
    }

    case 'screen.capture': {
      const path = await winCaptureScreen();
      return { ok: true, summary: 'Screen captured', value: path };
    }
    case 'clipboard.read': {
      const text = await winReadClipboard();
      return { ok: true, summary: text ? `Clipboard holds ${text.length} characters` : 'Clipboard is empty', value: text };
    }
    case 'clipboard.write': {
      if (!body.text) throw new BridgeError('clipboard.write needs text.');
      await winWriteClipboard(body.text);
      return { ok: true, summary: 'Copied to clipboard', value: body.text };
    }

    case 'focus.hideOthers':
      await powershell(HIDE_OTHERS_SCRIPT);
      return { ok: true, summary: 'Minimised everything else' };

    case 'focus.quitApp': {
      if (!body.app) throw new BridgeError('focus.quitApp needs an app.');
      const app = await resolveAppName(body.app);
      const name = app?.name ?? body.app;
      const closed = Number.parseInt(
        await powershell(QUIT_SCRIPT, { name, compact: name.replace(/\s+/g, '') }),
        10,
      );
      if (!closed) throw new BridgeError(`${name} doesn't have an open window to close.`, 404);
      return { ok: true, summary: `Closed ${name}`, value: name };
    }

    case 'focus.lockScreen':
      await runner.exec('rundll32.exe', ['user32.dll,LockWorkStation']);
      return { ok: true, summary: 'Screen locked' };

    case 'focus.sleepDisplay':
      await powershell(SLEEP_DISPLAY_SCRIPT);
      return { ok: true, summary: 'Display asleep' };

    case 'focus.doNotDisturb':
      throw new BridgeError(
        'Windows has no scriptable Do Not Disturb. Turn it on from the notification bell in the taskbar.',
        501,
      );

    case 'note.create': {
      const text = body.text?.trim();
      if (!text) throw new BridgeError('note.create needs text.');
      const title = body.title?.trim() || text.split('\n')[0].slice(0, 60);
      const path = await saveNote(title, text);
      return { ok: true, summary: `Note saved: ${title}`, value: path };
    }

    case 'reminder.create': {
      const title = (body.title || body.text || '').trim();
      if (!title) throw new BridgeError('reminder.create needs a title.');
      const when = body.due ? new Date(body.due) : null;
      const due = when && !Number.isNaN(when.getTime()) ? when.toLocaleString() : null;
      const path = await saveNote(`Reminder — ${title}`, `${title}${due ? `\r\nDue: ${due}` : ''}`);
      return {
        ok: true,
        summary: `Saved as a note${due ? ` for ${due}` : ''} — Windows has no scriptable reminders app`,
        value: path,
      };
    }
  }
};
