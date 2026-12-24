#!/usr/bin/env node
/**
 * `npm run nexus` — run NEXUS the light way.
 *
 * `npm run dev` is for working on NEXUS: it compiles on demand, watches every
 * file and keeps source maps and both module graphs in memory — about 2 GB
 * for the server alone. Day-to-day use needs none of that. This builds once
 * (again only when something under src/, public/ or the config has changed
 * since the last build) and starts the production server, which uses roughly
 * a twentieth of the memory.
 *
 *   npm run nexus             → http://127.0.0.1:3000
 *   PORT=3100 npm run nexus   → another port
 *
 * Stop `npm run dev` first if it's running from this folder: both use .next/.
 */

import { spawn } from 'node:child_process';
import { readdirSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// fileURLToPath, not URL.pathname: that gives "/C:/…" on Windows and "%20"
// for every space in a folder name.
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const port = process.env.PORT || '3000';
// Run Next.js with this same Node — no npm/npx shims, no shell, on any OS.
const nextBin = createRequire(join(root, 'package.json')).resolve('next/dist/bin/next');

const mtime = (p) => {
  try {
    return statSync(p).mtimeMs;
  } catch {
    return 0;
  }
};

/** Newest modification time under a directory. */
const newest = (dir) => {
  let latest = mtime(dir);
  let entries = [];
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return latest;
  }
  for (const e of entries) {
    if (e.name.startsWith('.') || e.name === 'node_modules') continue;
    const p = join(dir, e.name);
    latest = Math.max(latest, e.isDirectory() ? newest(p) : mtime(p));
  }
  return latest;
};

const node = (args, env = {}) =>
  new Promise((resolve, reject) => {
    const child = spawn(process.execPath, args, { cwd: root, stdio: 'inherit', env: { ...process.env, ...env } });
    child.on('exit', (code, signal) =>
      code === 0 || signal === 'SIGINT' || signal === 'SIGTERM' ? resolve() : reject(new Error(`${args.slice(0, 2).join(' ')} exited with ${code}`)),
    );
    child.on('error', reject);
  });

const built = mtime(join(root, '.next', 'BUILD_ID'));
const changed = Math.max(
  newest(join(root, 'src')),
  // Next serves only what was in public/ at build time — including public/local.
  newest(join(root, 'public')),
  ...['next.config.ts', 'package.json', 'package-lock.json', 'tsconfig.json', 'postcss.config.mjs'].map((f) => mtime(join(root, f))),
);

try {
  if (!built || changed > built) {
    console.log(built ? '\n  NEXUS changed since the last build — rebuilding…\n' : '\n  First run — building NEXUS (about a minute)…\n');
    await node([join(root, 'scripts', 'sync-mediapipe.mjs')]);
    await node([nextBin, 'build'], { NEXT_TELEMETRY_DISABLED: '1' });
  } else {
    console.log('\n  Build is current.');
  }
  console.log(`\n  NEXUS → http://127.0.0.1:${port}\n`);
  await node([nextBin, 'start', '-H', '127.0.0.1', '-p', port], { NEXT_TELEMETRY_DISABLED: '1' });
} catch (err) {
  console.error(`\n  ${err.message}\n`);
  process.exit(1);
}
