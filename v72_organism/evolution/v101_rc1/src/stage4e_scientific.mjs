import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Node bridge invoking the local Python SymPy + Pint scientific computation engine.
 */
export function runScientificValidation(outDir) {
  const scriptPath = path.join(__dirname, 'scientific_engine.py');
  const stdout = execFileSync('python', [scriptPath, '--asset', path.resolve(outDir)], {
    encoding: 'utf8',
    maxBuffer: 8 * 1024 * 1024,
  });
  return JSON.parse(stdout);
}
