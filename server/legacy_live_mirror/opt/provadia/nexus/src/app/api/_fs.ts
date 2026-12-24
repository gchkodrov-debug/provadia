/**
 * NEXUS — careful file I/O for everything kept on disk (server only)
 *
 * Settings, keys, memories and reminders are small files rewritten often, and
 * losing one is worse than failing a request. Three rules:
 *
 *  1. Only "the file does not exist" means empty. Any other read failure —
 *     on Windows, a sharing violation while antivirus or the search indexer
 *     has the file open (EBUSY / EPERM / EACCES) — is retried, and if it
 *     persists the request fails. It never falls through to "start from
 *     nothing", which would overwrite the real file on the next save.
 *  2. Writes go to a temporary file that is renamed over the original, so a
 *     crash can't leave half a file. Windows refuses the rename while another
 *     process holds the target open, so the rename is retried too.
 *  3. A file that can't be parsed is set aside as `<name>.corrupt-<time>`
 *     before anything is written in its place, so a hand-edit typo costs a
 *     moment, not the data.
 */

import { copyFile, readFile, rename, unlink, writeFile } from 'node:fs/promises';

const TRANSIENT = new Set(['EBUSY', 'EPERM', 'EACCES', 'EMFILE', 'ENFILE', 'EAGAIN']);
const BACKOFF_MS = [40, 80, 160, 320, 640, 1000];

const code = (err: unknown) => (err as NodeJS.ErrnoException)?.code ?? '';
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

const withRetry = async <T>(fn: () => Promise<T>): Promise<T> => {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn();
    } catch (err) {
      if (!TRANSIENT.has(code(err)) || attempt >= BACKOFF_MS.length) throw err;
      await pause(BACKOFF_MS[attempt]);
    }
  }
};

/** The file's text, or null if it does not exist. Throws on anything else. */
export const readTextIfExists = async (path: string): Promise<string | null> => {
  try {
    return await withRetry(() => readFile(path, 'utf8'));
  } catch (err) {
    if (code(err) === 'ENOENT') return null;
    throw err;
  }
};

/** Replace a file's contents atomically, owner-only where the OS supports it. */
export const writeAtomic = async (path: string, text: string): Promise<void> => {
  const tmp = `${path}.${process.pid}.${Math.random().toString(36).slice(2, 8)}.tmp`;
  await writeFile(tmp, text, { mode: 0o600 });
  try {
    await withRetry(() => rename(tmp, path));
  } catch (err) {
    await unlink(tmp).catch(() => undefined);
    throw err;
  }
};

/** Keep an unparseable file next to the original before it is replaced. */
export const setAsideCorrupt = async (path: string): Promise<string | null> => {
  const aside = `${path}.corrupt-${new Date().toISOString().replace(/[:.]/g, '-')}`;
  try {
    await withRetry(() => copyFile(path, aside));
    return aside;
  } catch {
    return null;
  }
};

/** JSON from disk: null if the file doesn't exist, `{ corrupt: true }` if it doesn't parse. */
export const readJson = async <T>(path: string): Promise<{ value: T } | { corrupt: true } | null> => {
  const text = await readTextIfExists(path);
  if (text === null) return null;
  try {
    // Tolerate a byte-order mark — Notepad adds one.
    return { value: JSON.parse(text.replace(/^﻿/, '')) as T };
  } catch {
    return { corrupt: true };
  }
};
