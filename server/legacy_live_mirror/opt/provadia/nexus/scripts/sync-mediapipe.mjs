/**
 * Copy the MediaPipe vision WASM out of node_modules and into /public.
 *
 * WHY THIS EXISTS
 *
 * The tracker previously loaded its WASM from a hardcoded CDN URL pinned to a
 * specific version. `package.json` declared `^0.10.22`, so npm resolved 0.10.35
 * — and the hardcoded CDN path 404'd. The loader threw, hand tracking silently
 * never started, and the UI just said "NO SIGNAL".
 *
 * Bumping the constant would fix it until the next `npm install` moved the
 * resolved version again. Serving the WASM that ships with the *installed*
 * package makes version drift structurally impossible, and has three other
 * benefits: no third-party runtime dependency, it works offline, and it loads
 * from the same origin so it is not blocked by strict CSP.
 *
 * Runs on postinstall and prebuild.
 */

import { cp, mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = join(root, 'node_modules/@mediapipe/tasks-vision/wasm');
const destination = join(root, 'public/mediapipe/wasm');

const exists = async (path) => {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
};

if (!(await exists(source))) {
  console.warn('[nexus] MediaPipe wasm not found — hand tracking will fall back to the CDN.');
  process.exit(0);
}

const version = JSON.parse(
  await readFile(join(root, 'node_modules/@mediapipe/tasks-vision/package.json'), 'utf8'),
).version;

// Already in place? Leave the files alone: rewriting them on every build
// churns public/ (which triggers rebuilds) and, on Windows, fails while a
// running server has them open.
const marker = join(destination, '.version');
const current = await readFile(marker, 'utf8').catch(() => '');
if (current.trim() === version) {
  console.log(`[nexus] MediaPipe wasm ${version} already in public/mediapipe/wasm`);
  process.exit(0);
}

await rm(destination, { recursive: true, force: true });
await mkdir(destination, { recursive: true });
await cp(source, destination, { recursive: true });
await writeFile(marker, `${version}\n`);

console.log(`[nexus] MediaPipe wasm ${version} → public/mediapipe/wasm`);
