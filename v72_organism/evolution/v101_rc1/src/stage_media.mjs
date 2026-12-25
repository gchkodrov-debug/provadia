import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { runDesktopMobileOptimization } from './gltf_optimizer.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Unified Node bridge for EVOLUTION Universal File & Media Processing Department:
 *  - Delegates document/PDF, image, bg-removal, compression, audio, video-frame & batch jobs
 *    to local Python (`src/media_processor.py` — Pillow + OpenCV + pypdf).
 *  - Delegates 3D GLB optimization (`glb-optimize`) directly to our MIT `@gltf-transform` module.
 */
export async function runMediaTool(rawArgs) {
  const op = rawArgs[0];
  if (op === 'glb-optimize') {
    let glbPath = null;
    let outDir = null;
    for (let i = 1; i < rawArgs.length; i++) {
      if (rawArgs[i] === '--glb') glbPath = rawArgs[++i];
      else if (rawArgs[i] === '--out') outDir = rawArgs[++i];
    }
    if (!glbPath || !outDir) throw new Error('glb-optimize requires --glb <path> --out <dir>');
    fs.mkdirSync(path.resolve(outDir), { recursive: true });
    return await runDesktopMobileOptimization({ modelGlbPath: path.resolve(glbPath), outDir: path.resolve(outDir) });
  }

  const pyScript = path.join(__dirname, 'media_processor.py');
  const stdout = execFileSync('python', [pyScript, ...rawArgs], {
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  });
  return JSON.parse(stdout);
}
