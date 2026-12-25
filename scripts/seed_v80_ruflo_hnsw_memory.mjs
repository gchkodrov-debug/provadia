#!/usr/bin/env node
// PROVADIA v80 — seed the RuFlo bridge SQLite/HNSW memory (98 roles + 286 agents + 3,600 quests) and print recall.
// Usage: node scripts/seed_v80_ruflo_hnsw_memory.mjs
import { seedRufloMemory, hnswRecallCheck, MEMORY_DB_PATH } from '../src/orchestration/ruflo_98_swarm_and_hnsw_bridge_v80.mjs';
const seed = seedRufloMemory({ includeQuests: true });
const recall = hnswRecallCheck({ queries: 300, k: 10 });
console.log(JSON.stringify({ memoryDb: MEMORY_DB_PATH, seed, recall }, null, 2));
