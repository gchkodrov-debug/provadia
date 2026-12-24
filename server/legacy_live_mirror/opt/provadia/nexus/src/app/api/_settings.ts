/**
 * NEXUS — Settings storage (server only)
 *
 * Where the setup screen's answers are kept, and how they reach the routes.
 *
 *   .nexus/settings.json   cities, watchlists, feeds — not secret
 *   .env.local             API keys and private URLs — secret
 *
 * Both are git-ignored. Settings are re-read when the file changes (mtime),
 * so a save takes effect on the very next request. Secrets are also written
 * straight into `process.env`, which every route reads per request, so a new
 * key works without restarting the server.
 *
 * Every write goes through validation: settings through `sanitizeSettings`,
 * secrets through an allowlist of variable names and a character check that
 * makes it impossible to smuggle a second variable, or a shell expansion,
 * into `.env.local`.
 */

import { mkdir, stat } from 'node:fs/promises';

import { readJson, readTextIfExists, setAsideCorrupt, writeAtomic } from './_fs';
import { join } from 'node:path';

import {
  DEFAULT_SETTINGS,
  SECRET_KEYS,
  sanitizeSettings,
  type HostPlatform,
  type NexusSettings,
  type SecretKey,
  type SecretMap,
} from '@/config/settings';

const ROOT = process.cwd();
const SETTINGS_DIR = join(ROOT, '.nexus');
const SETTINGS_FILE = join(SETTINGS_DIR, 'settings.json');
const ENV_FILE = join(ROOT, '.env.local');

/* ------------------------------------------------------------------ */
/* Settings                                                            */
/* ------------------------------------------------------------------ */

let memo: { mtime: number; value: NexusSettings; exists: boolean } | null = null;
/** The settings file exists but doesn't parse — set it aside before the next save. */
let corrupt = false;

/**
 * Current settings, plus a revision that changes whenever they do. Routes put
 * the revision in their cache keys, so a save is never masked by a cached
 * answer computed under the old settings.
 */
export const getSettings = async (): Promise<{ settings: NexusSettings; rev: string; exists: boolean }> => {
  let mtime = 0;
  try {
    mtime = (await stat(SETTINGS_FILE)).mtimeMs;
  } catch {
    memo = { mtime: 0, value: DEFAULT_SETTINGS, exists: false };
    return { settings: DEFAULT_SETTINGS, rev: '0', exists: false };
  }

  if (!memo || memo.mtime !== mtime) {
    // A hand-edited file with a typo must not take NEXUS down: it reads as the
    // defaults, and the next save sets the broken file aside before writing.
    // A file that is merely locked for a moment (Windows) is retried, and a
    // persistent failure is an error — never silently "defaults".
    const got = await readJson<unknown>(SETTINGS_FILE);
    memo = { mtime, value: got && 'value' in got ? sanitizeSettings(got.value) : DEFAULT_SETTINGS, exists: true };
    if (got && 'corrupt' in got) corrupt = true;
  }
  return { settings: memo.value, rev: String(Math.round(mtime)), exists: memo.exists };
};

/** Merge a partial update over the current settings, validate, and save. */
export const saveSettings = async (patch: unknown): Promise<NexusSettings> => {
  const { settings } = await getSettings();
  const merged = sanitizeSettings(deepMerge(settings, patch), settings);
  await mkdir(SETTINGS_DIR, { recursive: true });
  if (corrupt) {
    await setAsideCorrupt(SETTINGS_FILE);
    corrupt = false;
  }
  // Write-then-rename: a crash mid-write can never leave a truncated file.
  await writeAtomic(SETTINGS_FILE, `${JSON.stringify(merged, null, 2)}\n`);
  memo = null;
  return merged;
};

const deepMerge = (base: unknown, patch: unknown): unknown => {
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) return patch === undefined ? base : patch;
  if (!base || typeof base !== 'object' || Array.isArray(base)) return patch;
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [k, v] of Object.entries(patch as Record<string, unknown>)) {
    // Arrays replace rather than merge: a watchlist edit is the whole list.
    out[k] = deepMerge((base as Record<string, unknown>)[k], v);
  }
  return out;
};

/* ------------------------------------------------------------------ */
/* Secrets                                                             */
/* ------------------------------------------------------------------ */

export const secretStatus = (): SecretMap => {
  const out = {} as SecretMap;
  for (const key of SECRET_KEYS) {
    const value = process.env[key] ?? '';
    out[key] = {
      set: value.length > 0,
      // A flag ("1") or a model name is not secret and is more useful whole.
      hint: !value
        ? ''
        : key === 'NEXUS_DESKTOP_BRIDGE' || key === 'GEMINI_MODEL' || key === 'GEMINI_TTS_MODEL'
          ? value
          : `••••${value.slice(-4)}`,
    };
  }
  return out;
};

export class SecretError extends Error {}

/**
 * Characters a secret may contain. Covers every real API key, token and ICS
 * URL; excludes exactly the characters that could break out of a dotenv line
 * or trigger variable expansion: quotes, backslash, `$`, backtick, whitespace
 * and control characters.
 */
const SAFE_VALUE = /^[A-Za-z0-9_\-.:/?=&%+~@,#!*()[\]{}|;<>^]*$/;

const validateSecret = (key: string, value: unknown): string => {
  if (!(SECRET_KEYS as readonly string[]).includes(key)) {
    throw new SecretError(`${key} is not a setting NEXUS manages.`);
  }
  if (typeof value !== 'string') throw new SecretError(`${key} must be text.`);
  const v = value.trim();
  if (v.length > 2048) throw new SecretError(`${key} is too long.`);
  if (!SAFE_VALUE.test(v)) {
    throw new SecretError(`${key} contains characters that are not valid in a key or URL (spaces, quotes, $ or backslashes).`);
  }
  if (key === 'CALENDAR_ICS_URL' && v && !/^(https?|webcal):\/\//i.test(v)) {
    throw new SecretError('The calendar address should start with https:// or webcal://.');
  }
  if (key === 'NEXUS_DESKTOP_BRIDGE' && v && v !== '1' && v !== '0') {
    throw new SecretError('NEXUS_DESKTOP_BRIDGE is either 1 (on) or 0 (off).');
  }
  // Calendar apps hand out webcal:// links; the fetcher wants https.
  return key === 'CALENDAR_ICS_URL' ? v.replace(/^webcal:\/\//i, 'https://') : v;
};

/**
 * Write secrets into `.env.local` and the running process.
 *
 * Existing lines for the same variable are replaced in place, so comments and
 * ordering survive; new ones are appended. An empty value removes the line.
 */
export const saveSecrets = async (input: Record<string, unknown>): Promise<void> => {
  const updates = new Map<SecretKey, string>();
  for (const [key, value] of Object.entries(input)) {
    updates.set(key as SecretKey, validateSecret(key, value));
  }
  if (!updates.size) return;

  // Only a missing file starts fresh. If .env.local exists but can't be read
  // right now, saving must fail — rewriting it from scratch would drop every
  // other key in it.
  const existing = await readTextIfExists(ENV_FILE);
  const text = existing ?? '# NEXUS — local configuration. Written by the setup screen; never commit this file.\n';
  // Keep the file's own line endings (a file edited in Notepad may use CRLF).
  const eol = /\r\n/.test(text) ? '\r\n' : '\n';

  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/);
  const pending = new Map(updates);
  const out: string[] = [];

  for (const line of lines) {
    const m = /^\s*(?:export\s+)?([A-Z0-9_]+)\s*=/.exec(line);
    if (m && pending.has(m[1] as SecretKey)) {
      const key = m[1] as SecretKey;
      const value = pending.get(key)!;
      pending.delete(key);
      if (value) out.push(`${key}="${value}"`);
      continue; // empty value: drop the line
    }
    out.push(line);
  }
  while (out.length && out[out.length - 1] === '') out.pop();
  for (const [key, value] of pending) if (value) out.push(`${key}="${value}"`);

  await writeAtomic(ENV_FILE, `${out.join(eol)}${eol}`);

  for (const [key, value] of updates) {
    if (value) process.env[key] = value;
    else delete process.env[key];
  }
};

/* ------------------------------------------------------------------ */
/* Environment                                                         */
/* ------------------------------------------------------------------ */

export const hostPlatform = (): HostPlatform =>
  process.platform === 'darwin' || process.platform === 'win32' || process.platform === 'linux'
    ? process.platform
    : 'other';

/**
 * Whether this server can persist settings at all. A hosted deployment
 * (Vercel and friends) has a read-only filesystem and is configured through
 * its dashboard's environment variables instead.
 */
export const canPersist = () => !process.env.VERCEL && !process.env.NETLIFY && !process.env.AWS_LAMBDA_FUNCTION_NAME;
