import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Node bridge for EVOLUTION Research & Knowledge Intelligence Department
 * (`src/research_intelligence.py` — SQLite FTS5 BM25 + TF-IDF + Knowledge Graph).
 */
export function runResearchTool(rawArgs) {
  const pyScript = path.join(__dirname, 'research_intelligence.py');
  const stdout = execFileSync('python', [pyScript, ...rawArgs], {
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  });
  return JSON.parse(stdout);
}
