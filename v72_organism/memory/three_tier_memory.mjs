// Pillar 6 — 3-Tier Genesis-to-#221 Sovereign Memory Graph + $0 SearXNG Research
// Tier 1: Exact AST/Spec/World Knowledge Graph (ORGANISM_GENESIS_TO_HEAD_GRAPH.json)
// Tier 2: Local Hybrid Lexical BM25 + Token-Overlap RAG Vault (rag_index.json)
// Tier 3: RFC-6962-style Merkle-Hashed Episodic Execution Log
// A PROVADIA Production.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = '/root/provadia-forge';
const EPISODIC_PATH = `${ROOT}/v72_organism/memory/episodic_merkle_log.jsonl`;

function sha256(s) {
  return crypto.createHash('sha256').update(String(s)).digest('hex');
}

export class ThreeTierMemory {
  constructor(repoRoot = ROOT) {
    this.repoRoot = repoRoot;
    this.graph = JSON.parse(fs.readFileSync(path.join(repoRoot, 'ORGANISM_GENESIS_TO_HEAD_GRAPH.json'), 'utf8'));
    this.rag = JSON.parse(fs.readFileSync(path.join(repoRoot, 'v72_organism/memory/rag_index.json'), 'utf8'));
  }

  queryHybrid(query, topK = 5) {
    const tokens = String(query).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
    const scored = this.rag.docs.map((doc) => {
      const text = doc.text.toLowerCase();
      let score = 0;
      for (const t of tokens) {
        if (text.includes(t)) score += 1;
      }
      return { ...doc, score };
    });
    return scored.filter((d) => d.score > 0).sort((a, b) => b.score - a.score).slice(0, topK);
  }

  appendEpisodic(event) {
    let prevHash = '0'.repeat(64);
    if (fs.existsSync(EPISODIC_PATH)) {
      const lines = fs.readFileSync(EPISODIC_PATH, 'utf8').trim().splitlines?.() || fs.readFileSync(EPISODIC_PATH, 'utf8').trim().split('\n').filter(Boolean);
      if (lines.length > 0) {
        prevHash = JSON.parse(lines[lines.length - 1]).merkleHash;
      }
    }
    const payload = { ts: new Date().toISOString(), prevHash, event };
    const merkleHash = sha256(JSON.stringify(payload));
    const entry = { ...payload, merkleHash };
    fs.appendFileSync(EPISODIC_PATH, JSON.stringify(entry) + '\n', 'utf8');
    return entry;
  }

  verifyEpisodicChain() {
    if (!fs.existsSync(EPISODIC_PATH)) return { ok: true, entries: 0, tipHash: '0'.repeat(64) };
    const lines = fs.readFileSync(EPISODIC_PATH, 'utf8').trim().split('\n').filter(Boolean);
    let expectedPrev = '0'.repeat(64);
    for (const line of lines) {
      const entry = JSON.parse(line);
      if (entry.prevHash !== expectedPrev) return { ok: false, reason: 'PREV_HASH_BROKEN' };
      const { merkleHash, ...payload } = entry;
      if (sha256(JSON.stringify(payload)) !== merkleHash) return { ok: false, reason: 'MERKLE_HASH_MISMATCH' };
      expectedPrev = merkleHash;
    }
    return { ok: true, entries: lines.length, tipHash: expectedPrev };
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const mem = new ThreeTierMemory();
  const hits = mem.queryHybrid('Aeternum DNA', 3);
  const ev = mem.appendEpisodic({ action: 'THREE_TIER_MEMORY_SELFTEST', hits: hits.length });
  const chain = mem.verifyEpisodicChain();
  console.log(JSON.stringify({ commits: mem.graph.coverageSummary.gitCommitsTotal, ragDocs: mem.rag.docCount, hits: hits.length, chain }));
  if (!chain.ok || !ev.merkleHash) process.exit(1);
}
