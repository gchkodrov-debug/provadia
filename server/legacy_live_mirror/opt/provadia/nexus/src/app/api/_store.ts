/**
 * NEXUS — Local JSON stores (server only)
 *
 * Small, personal, append-mostly data — what NEXUS remembers about you, your
 * contacts, your reminders — kept as JSON files in `.nexus/` beside the
 * settings. Git-ignored; written with owner-only permissions; written
 * atomically so a crash mid-write can never leave a truncated file.
 *
 * One process, one writer: every write for a given file is chained onto the
 * previous one, so two requests arriving together cannot interleave a
 * read-modify-write and lose an update.
 */

import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

import { readJson, setAsideCorrupt, writeAtomic } from './_fs';

const DIR = join(process.cwd(), '.nexus');

const queues = new Map<string, Promise<unknown>>();

/**
 * A store's contents. A missing file is the fallback; an unreadable one is an
 * error (see _fs.ts) — reads must never quietly turn real data into "empty".
 * A file that won't parse reads as the fallback; the next write sets it aside first.
 */
export const readStore = async <T>(name: string, fallback: T): Promise<T> => {
  const got = await readJson<T>(join(DIR, name));
  return got && 'value' in got ? got.value : fallback;
};

/** Read, transform and write one store, serialised against other writers of it. */
export const updateStore = async <T, R = T>(
  name: string,
  fallback: T,
  fn: (current: T) => { next: T; result?: R },
): Promise<R | T> => {
  const previous = queues.get(name) ?? Promise.resolve();
  const run = previous
    .catch(() => undefined)
    .then(async () => {
      const file = join(DIR, name);
      const got = await readJson<T>(file);
      if (got && 'corrupt' in got) await setAsideCorrupt(file);
      const current = got && 'value' in got ? got.value : fallback;
      const { next, result } = fn(current);
      await mkdir(DIR, { recursive: true });
      await writeAtomic(file, `${JSON.stringify(next, null, 2)}\n`);
      return result === undefined ? next : result;
    });
  queues.set(name, run);
  return run as Promise<R | T>;
};

export const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
