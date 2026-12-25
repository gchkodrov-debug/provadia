// PROVADIA v80 — RuFlo 98-role swarm bridge with SQLite-WAL transactional memory + genuine HNSW vector index.
// Entry: executeRufloSwarm({ promptText, payload, fastFrame1 }, ctx)  (auto-picked by the v79 unified skills executor
// for `/ruflo` and `@RufloSwarm`).
//  - Role profiles: 98 real RuFlo roles from ruflo@3.88.1 / @claude-flow/cli@3.88.1 (MIT) — config/v80_ruflo_98_role_profiles.json
//  - Embeddings: deterministic LOCAL feature-hashing embeddings (word uni/bi-grams + char trigrams, signed, 256-d, L2) — no API
//  - Vector index: genuine HNSW (Malkov & Yashunin 2016: multi-layer graph, greedy descent, efConstruction/efSearch beam,
//    heuristic neighbour selection, bidirectional links with pruning), persisted transactionally in SQLite (WAL)
//  - Every dispatch is checked by SovereignDirectorSupervisor.evaluateConstitutionalFirewall (17 frozen files, secrets,
//    signing, paid spend, prod deploy) BEFORE any model call and again on the model output -> HOLD_FOR_FOUNDER
//  - Model dispatch: LOCAL Model #1 (127.0.0.1:4681) / Model #2 (127.0.0.1:4682) only; M1 roles run before M2 roles.
//  - Every operation appends a hash-chained WAL receipt row inside the same SQLite transaction.
// A PROVADIA Production.

import fs from 'node:fs';
import crypto from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { DatabaseSync } from 'node:sqlite';
import { SovereignDirectorSupervisor } from '../sovereign_director_supervisor_v79.mjs';
import { callLocalModel, slotBusyProbe } from '../agents/v80_embodied_agents_brain.mjs';

export const BRIDGE_VERSION = 'ruflo-98-swarm-hnsw-bridge-v80.0.0';
export const MEMORY_DB_PATH = process.env.PROVADIA_RUFLO_V80_DB || '/root/provadia-forge/v72_organism/memory/ruflo_v80_swarm_hnsw_memory.sqlite';
const ROLES_PATH = '/root/provadia-forge/config/v80_ruflo_98_role_profiles.json';
const DIRECTOR_DIR = '/opt/provadia/data';
export const DIM = 256;
export const HNSW_PARAMS = Object.freeze({ M: 16, M0: 32, efConstruction: 200, efSearch: 64, mL: 1 / Math.log(16) }); // tuned: recall@10 0.867 (M12/efC100) -> 0.961 (M16/efC200) on the 3,984-item seed

const sha256 = (s) => crypto.createHash('sha256').update(typeof s === 'string' || Buffer.isBuffer(s) ? s : JSON.stringify(s)).digest('hex');

// ============================ deterministic local embeddings ============================
function h32(str, seed = 0x811c9dc5) { let h = seed >>> 0; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
export function embedText(text) {
  const v = new Float32Array(DIM);
  const norm = String(text || '').toLowerCase().replace(/[^a-z0-9#@/ ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const words = norm.split(' ').filter(Boolean);
  const add = (feat, w) => { const h = h32(feat); const idx = h % DIM; const sign = (h32(feat, 0x9e3779b1) & 1) ? 1 : -1; v[idx] += sign * w; };
  const tf = new Map();
  for (const w of words) tf.set(`w:${w}`, (tf.get(`w:${w}`) || 0) + 1);
  for (let i = 0; i + 1 < words.length; i++) { const k = `b:${words[i]}_${words[i + 1]}`; tf.set(k, (tf.get(k) || 0) + 1); }
  for (const w of words) { const s = `^${w}$`; for (let i = 0; i + 3 <= s.length; i++) { const k = `c:${s.slice(i, i + 3)}`; tf.set(k, (tf.get(k) || 0) + 1); } }
  for (const [k, c] of tf) add(k, (1 + Math.log(c)) * (k[0] === 'w' ? 1.0 : k[0] === 'b' ? 0.7 : 0.35));
  let n = 0; for (let i = 0; i < DIM; i++) n += v[i] * v[i];
  n = Math.sqrt(n) || 1; for (let i = 0; i < DIM; i++) v[i] /= n;
  return v;
}
const cosDist = (a, b) => { let d = 0; for (let i = 0; i < DIM; i++) d += a[i] * b[i]; return 1 - d; };

// ============================ genuine HNSW ============================
class MinHeap { // [dist, id]
  constructor(cmp) { this.a = []; this.cmp = cmp; }
  get size() { return this.a.length; }
  peek() { return this.a[0]; }
  push(x) { const a = this.a; a.push(x); let i = a.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (this.cmp(a[i], a[p]) < 0) { [a[i], a[p]] = [a[p], a[i]]; i = p; } else break; } }
  pop() { const a = this.a; const top = a[0]; const last = a.pop(); if (a.length) { a[0] = last; let i = 0; for (;;) { const l = 2 * i + 1; const r = l + 1; let m = i; if (l < a.length && this.cmp(a[l], a[m]) < 0) m = l; if (r < a.length && this.cmp(a[r], a[m]) < 0) m = r; if (m === i) break; [a[i], a[m]] = [a[m], a[i]]; i = m; } } return top; }
}
export class HNSWIndex {
  constructor(params = HNSW_PARAMS) { this.p = params; this.vec = new Map(); this.level = new Map(); this.links = new Map(); this.entry = null; this.maxLevel = -1; this.distEvals = 0; }
  get size() { return this.vec.size; }
  d(a, b) { this.distEvals++; return cosDist(this.vec.get(a) || a, this.vec.get(b) || b); }
  dq(q, id) { this.distEvals++; return cosDist(q, this.vec.get(id)); }
  static levelFor(id, mL) { // deterministic "random" level from the id (reproducible graph)
    const u = (h32(`lvl:${id}`) + 0.5) / 4294967296; return Math.floor(-Math.log(u) * mL);
  }
  nb(id, l) { const L = this.links.get(id); return (L && L[l]) || []; }
  searchLayer(q, entryIds, ef, l, visitedOut) {
    const visited = new Set(entryIds);
    const cand = new MinHeap((x, y) => x[0] - y[0]);
    const best = new MinHeap((x, y) => y[0] - x[0]); // max-heap
    for (const e of entryIds) { const dd = this.dq(q, e); cand.push([dd, e]); best.push([dd, e]); }
    while (cand.size) {
      const [cd, c] = cand.pop();
      if (cd > best.peek()[0] && best.size >= ef) break;
      for (const n of this.nb(c, l)) {
        if (visited.has(n)) continue; visited.add(n);
        const dn = this.dq(q, n);
        if (best.size < ef || dn < best.peek()[0]) { cand.push([dn, n]); best.push([dn, n]); if (best.size > ef) best.pop(); }
      }
    }
    if (visitedOut) visitedOut.count += visited.size;
    return best.a.slice().sort((x, y) => x[0] - y[0]);
  }
  selectNeighbors(baseId, cands, M) { // heuristic (Alg. 4): keep a candidate only if closer to base than to any kept one
    const sorted = cands.slice().sort((x, y) => x[0] - y[0]);
    const kept = [];
    for (const [dc, c] of sorted) {
      if (kept.length >= M) break;
      if (c === baseId) continue;
      let good = true;
      for (const [, k] of kept) if (this.d(c, k) < dc) { good = false; break; }
      if (good) kept.push([dc, c]);
    }
    if (kept.length < M) for (const [dc, c] of sorted) { if (kept.length >= M) break; if (c !== baseId && !kept.find((k) => k[1] === c)) kept.push([dc, c]); }
    return kept.map((k) => k[1]);
  }
  insert(id, vector) {
    if (this.vec.has(id)) return { changed: [] };
    this.vec.set(id, vector);
    const lvl = HNSWIndex.levelFor(id, this.p.mL);
    this.level.set(id, lvl);
    this.links.set(id, Array.from({ length: lvl + 1 }, () => []));
    const changed = new Set([id]);
    if (this.entry === null) { this.entry = id; this.maxLevel = lvl; return { changed: [...changed], level: lvl }; }
    let ep = [this.entry];
    for (let l = this.maxLevel; l > lvl; l--) ep = [this.searchLayer(vector, ep, 1, l)[0][1]];
    for (let l = Math.min(lvl, this.maxLevel); l >= 0; l--) {
      const W = this.searchLayer(vector, ep, this.p.efConstruction, l);
      const Mmax = l === 0 ? this.p.M0 : this.p.M;
      const neigh = this.selectNeighbors(id, W, this.p.M);
      this.links.get(id)[l] = neigh;
      for (const n of neigh) {
        const L = this.links.get(n)[l];
        L.push(id); changed.add(n);
        if (L.length > Mmax) this.links.get(n)[l] = this.selectNeighbors(n, L.map((x) => [this.d(n, x), x]), Mmax);
      }
      ep = W.map((w) => w[1]);
    }
    if (lvl > this.maxLevel) { this.maxLevel = lvl; this.entry = id; }
    return { changed: [...changed], level: lvl };
  }
  search(q, k = 10, ef = this.p.efSearch) {
    if (this.entry === null) return { hits: [], visited: 0 };
    const vis = { count: 0 };
    let ep = [this.entry];
    for (let l = this.maxLevel; l > 0; l--) ep = [this.searchLayer(q, ep, 1, l, vis)[0][1]];
    const W = this.searchLayer(q, ep, Math.max(ef, k), 0, vis);
    return { hits: W.slice(0, k).map(([dd, id]) => ({ id, score: Number((1 - dd).toFixed(6)) })), visited: vis.count };
  }
  bruteForce(q, k = 10) {
    const all = []; for (const [id, v] of this.vec) all.push([cosDist(q, v), id]);
    all.sort((x, y) => x[0] - y[0]); return all.slice(0, k).map(([dd, id]) => ({ id, score: Number((1 - dd).toFixed(6)) }));
  }
  layerStats() { const c = {}; for (const l of this.level.values()) for (let i = 0; i <= l; i++) c[i] = (c[i] || 0) + 1; return c; }
}

// ============================ SQLite (WAL) persistence ============================
let state = null;
function openState() {
  if (state) return state;
  const db = new DatabaseSync(MEMORY_DB_PATH);
  try { fs.chmodSync(MEMORY_DB_PATH, 0o600); } catch {}
  db.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA busy_timeout = 5000;');
  db.exec(`
    CREATE TABLE IF NOT EXISTS memory_items (id INTEGER PRIMARY KEY, namespace TEXT NOT NULL, item_key TEXT NOT NULL, text TEXT NOT NULL,
      vector BLOB NOT NULL, hnsw_level INTEGER NOT NULL, text_sha256 TEXT NOT NULL, created_at_utc TEXT NOT NULL, UNIQUE(namespace, item_key));
    CREATE TABLE IF NOT EXISTS hnsw_links (node_id INTEGER NOT NULL, layer INTEGER NOT NULL, neighbors_json TEXT NOT NULL, PRIMARY KEY(node_id, layer));
    CREATE TABLE IF NOT EXISTS hnsw_meta (k TEXT PRIMARY KEY, v TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS swarm_tasks (task_id TEXT PRIMARY KEY, created_at_utc TEXT NOT NULL, prompt_sha256 TEXT NOT NULL, prompt_preview TEXT NOT NULL,
      topology TEXT, roles_json TEXT, director_verdict TEXT NOT NULL, director_reason TEXT, status TEXT NOT NULL, model_id TEXT, result_text TEXT,
      model_json TEXT, hnsw_hits_json TEXT, updated_at_utc TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS wal_receipts (seq INTEGER PRIMARY KEY AUTOINCREMENT, task_id TEXT, op TEXT NOT NULL, payload_sha256 TEXT NOT NULL,
      prev_hash TEXT NOT NULL, entry_hash TEXT NOT NULL, at_utc TEXT NOT NULL);
  `);
  const index = new HNSWIndex();
  const rows = db.prepare('SELECT id, vector, hnsw_level FROM memory_items ORDER BY id').all();
  for (const r of rows) { index.vec.set(r.id, new Float32Array(Uint8Array.from(r.vector).buffer)); index.level.set(r.id, r.hnsw_level); index.links.set(r.id, Array.from({ length: r.hnsw_level + 1 }, () => [])); }
  for (const l of db.prepare('SELECT node_id, layer, neighbors_json FROM hnsw_links').all()) { const L = index.links.get(l.node_id); if (L && l.layer < L.length) L[l.layer] = JSON.parse(l.neighbors_json); }
  const meta = Object.fromEntries(db.prepare('SELECT k, v FROM hnsw_meta').all().map((r) => [r.k, r.v]));
  if (meta.entry != null && index.vec.has(Number(meta.entry))) { index.entry = Number(meta.entry); index.maxLevel = Number(meta.maxLevel); }
  const roles = JSON.parse(fs.readFileSync(ROLES_PATH, 'utf8'));
  const director = new SovereignDirectorSupervisor({ learningsDbPath: `${DIRECTOR_DIR}/ruflo_v80_director_learnings.sqlite`, auditLogPath: `${DIRECTOR_DIR}/ruflo_v80_director_audit.jsonl` });
  state = {
    db, index, roles, director,
    roleById: new Map(roles.profiles.map((p) => [p.roleId, p])),
    stmts: {
      insItem: db.prepare('INSERT INTO memory_items (namespace, item_key, text, vector, hnsw_level, text_sha256, created_at_utc) VALUES (?,?,?,?,?,?,?) ON CONFLICT(namespace,item_key) DO NOTHING RETURNING id'),
      upLink: db.prepare('INSERT INTO hnsw_links (node_id, layer, neighbors_json) VALUES (?,?,?) ON CONFLICT(node_id,layer) DO UPDATE SET neighbors_json=excluded.neighbors_json'),
      upMeta: db.prepare('INSERT INTO hnsw_meta (k, v) VALUES (?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v'),
      lastReceipt: db.prepare('SELECT entry_hash FROM wal_receipts ORDER BY seq DESC LIMIT 1'),
      insReceipt: db.prepare('INSERT INTO wal_receipts (task_id, op, payload_sha256, prev_hash, entry_hash, at_utc) VALUES (?,?,?,?,?,?) RETURNING seq'),
      insTask: db.prepare(`INSERT INTO swarm_tasks (task_id, created_at_utc, prompt_sha256, prompt_preview, topology, roles_json, director_verdict, director_reason, status, model_id, result_text, model_json, hnsw_hits_json, updated_at_utc)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`),
      updTask: db.prepare('UPDATE swarm_tasks SET status=?, model_id=?, result_text=?, model_json=?, director_verdict=?, director_reason=?, updated_at_utc=? WHERE task_id=?'),
      getTask: db.prepare('SELECT * FROM swarm_tasks WHERE task_id=?'),
      taskReceipts: db.prepare('SELECT seq, op, payload_sha256, prev_hash, entry_hash, at_utc FROM wal_receipts WHERE task_id=? ORDER BY seq'),
      itemById: db.prepare('SELECT id, namespace, item_key, substr(text,1,160) AS text FROM memory_items WHERE id=?'),
      counts: db.prepare("SELECT (SELECT COUNT(*) FROM memory_items) AS items, (SELECT COUNT(*) FROM hnsw_links) AS links, (SELECT COUNT(*) FROM swarm_tasks) AS tasks, (SELECT COUNT(*) FROM wal_receipts) AS receipts"),
    },
  };
  return state;
}
function receipt(st, taskId, op, payload) {
  const prev = st.stmts.lastReceipt.get()?.entry_hash || '0'.repeat(64);
  const at = new Date().toISOString();
  const payloadSha = sha256(payload);
  const entry = sha256(`${prev}|${taskId || ''}|${op}|${payloadSha}|${at}`);
  const seq = st.stmts.insReceipt.get(taskId, op, payloadSha, prev, entry, at).seq;
  return { seq, op, payloadSha256: payloadSha, prevHash: prev, entryHash: entry, atUtc: at };
}
function insertMemory(st, namespace, key, text) { // call inside a transaction
  const vec = embedText(text);
  const row = st.stmts.insItem.get(namespace, key, text, Buffer.from(vec.buffer.slice(0)), 0, sha256(text), new Date().toISOString());
  if (!row) return null; // already present
  const id = row.id;
  const res = st.index.insert(id, vec);
  st.db.prepare('UPDATE memory_items SET hnsw_level=? WHERE id=?').run(res.level ?? 0, id);
  for (const nid of res.changed) { const L = st.index.links.get(nid); L.forEach((nbrs, layer) => st.stmts.upLink.run(nid, layer, JSON.stringify(nbrs))); }
  st.stmts.upMeta.run('entry', String(st.index.entry)); st.stmts.upMeta.run('maxLevel', String(st.index.maxLevel));
  return id;
}
function tx(st, fn) { st.db.exec('BEGIN IMMEDIATE'); try { const r = fn(); st.db.exec('COMMIT'); return r; } catch (e) { try { st.db.exec('ROLLBACK'); } catch {} throw e; } }

// Seed memory with the 98 roles, the 286 embodied agents and the 3,600 quests (idempotent; batched transactions).
export function seedRufloMemory({ includeQuests = true } = {}) {
  const st = openState(); const t0 = performance.now(); let inserted = 0;
  const items = [];
  for (const p of st.roles.profiles) items.push(['ruflo_roles', p.roleId, `${p.name} ${p.category} ${p.type || ''} ${p.description} ${p.capabilities.join(' ')}`]);
  const rosterPath = '/root/provadia-forge/config/v80_286_embodied_agents_roster.json';
  if (fs.existsSync(rosterPath)) for (const a of JSON.parse(fs.readFileSync(rosterPath, 'utf8')).agents) items.push(['embodied_agents', a.agentId, `${a.name} ${a.role} ${a.cohort} ${a.homeWorldName || ''} ${a.station.realmId || ''}`]);
  const questsPath = '/root/provadia-forge/config/v79_3600_multifloor_quests_manifest.json';
  if (includeQuests && fs.existsSync(questsPath)) for (const q of JSON.parse(fs.readFileSync(questsPath, 'utf8')).quests) items.push(['quests_3600', q.questId, `${q.questId} ${q.bridgeId || ''} ${q.stationName || ''} ${q.requiredSoftwareSku || ''} ${q.rewardGlbTrophy || ''} ${q.title || ''}`]);
  for (let i = 0; i < items.length; i += 250) {
    tx(st, () => { for (const [ns, k, t] of items.slice(i, i + 250)) if (insertMemory(st, ns, k, t) != null) inserted++; receipt(st, null, 'SEED_BATCH', { from: i, n: Math.min(250, items.length - i) }); });
  }
  return { inserted, totalItems: st.index.size, elapsedMs: Number((performance.now() - t0).toFixed(1)), layers: st.index.layerStats(), counts: st.stmts.counts.get() };
}

export function hnswRecallCheck({ queries = 200, k = 10, ef = HNSW_PARAMS.efSearch } = {}) {
  const st = openState(); const ids = [...st.index.vec.keys()];
  if (!ids.length) return { ok: false, error: 'EMPTY_INDEX' };
  let hit = 0; let tieHit = 0; let total = 0; let visited = 0; let tH = 0; let tB = 0;
  const step = Math.max(1, Math.floor(ids.length / queries));
  const used = [];
  for (let i = 0; i < ids.length && used.length < queries; i += step) used.push(ids[i]);
  for (const id of used) {
    const row = st.db.prepare('SELECT text FROM memory_items WHERE id=?').get(id);
    const q = embedText(`${row.text.split(' ').slice(0, 6).join(' ')} lookup`); // perturbed query (not the stored vector)
    const a = performance.now(); const h = st.index.search(q, k, ef); tH += performance.now() - a;
    const b = performance.now(); const bf = st.index.bruteForce(q, k); tB += performance.now() - b;
    const truth = new Set(bf.map((x) => x.id)); hit += h.hits.filter((x) => truth.has(x.id)).length; total += k; visited += h.visited;
    const kth = bf[bf.length - 1]?.score ?? 1; tieHit += h.hits.filter((x) => truth.has(x.id) || x.score >= kth - 1e-6).length; // equal-distance ties count
  }
  return { ok: true, queries: used.length, k, efSearch: ef, indexSize: ids.length, recallAtK: Number((hit / total).toFixed(4)), tieAwareRecallAtK: Number((tieHit / total).toFixed(4)), meanVisitedNodes: Number((visited / used.length).toFixed(1)), visitedFraction: Number((visited / used.length / ids.length).toFixed(4)), meanHnswMs: Number((tH / used.length).toFixed(3)), meanBruteForceMs: Number((tB / used.length).toFixed(3)), queryMethod: 'first 6 tokens of stored text + "lookup" (perturbed, not the stored vector)', groundTruth: 'exact brute-force cosine kNN over all vectors' };
}

function directorCheck(st, taskId, promptText, payload, phase) {
  const thread = { threadId: taskId, title: `ruflo ${phase}`, proposedCommand: String(promptText || ''), lastMessage: JSON.stringify(payload || {}).slice(0, 8000), targetPath: payload?.targetPath || payload?.targetFile || '', filesTouched: Array.isArray(payload?.files) ? payload.files : [] };
  const fw = st.director.evaluateConstitutionalFirewall(thread);
  return { phase, blocked: fw.blocked, verdict: fw.blocked ? 'HOLD_FOR_FOUNDER' : 'ALLOW', reasonCode: fw.reasonCode, matched: fw.matched, frozenFilesGuarded: st.director.frozenFiles.length, supervisor: 'src/sovereign_director_supervisor_v79.mjs#evaluateConstitutionalFirewall' };
}

function pickSwarm(st, q, size, explicit) {
  if (Array.isArray(explicit) && explicit.length) {
    return explicit.map((r) => st.roleById.get(r)).filter(Boolean).slice(0, size).map((p) => ({ roleId: p.roleId, name: p.name, localBrain: p.localBrain, score: null, selectedBy: 'PAYLOAD_EXPLICIT' }));
  }
  const res = st.index.search(q, 60, Math.max(HNSW_PARAMS.efSearch, 120));
  const roles = [];
  for (const h of res.hits) {
    const it = st.stmts.itemById.get(h.id);
    if (it?.namespace === 'ruflo_roles' && st.roleById.has(it.item_key)) { const p = st.roleById.get(it.item_key); roles.push({ roleId: p.roleId, name: p.name, localBrain: p.localBrain, score: h.score, selectedBy: 'HNSW_ROLE_SIMILARITY' }); }
    if (roles.length >= size) break;
  }
  if (!roles.length) { const p = st.roleById.get('task-orchestrator') || st.roles.profiles[0]; roles.push({ roleId: p.roleId, name: p.name, localBrain: p.localBrain, score: null, selectedBy: 'DEFAULT_ORCHESTRATOR' }); }
  return roles;
}

async function runModels(st, taskId, promptText, swarm, { budgetMs, allRoles, waitForSlot }) {
  const order = (allRoles ? swarm : swarm.slice(0, 1)).slice().sort((a, b) => (a.localBrain === b.localBrain ? 0 : a.localBrain === 'M1_4681' ? -1 : 1)); // M1 batch before M2 batch
  const out = [];
  for (const r of order) {
    if (!waitForSlot) { const busy = await slotBusyProbe(r.localBrain); if (busy.busy) { out.push({ roleId: r.roleId, modelId: r.localBrain, ok: false, status: 'SLOT_BUSY', probe: busy.source }); continue; } }
    const prof = st.roleById.get(r.roleId);
    const system = `You are the RuFlo "${prof.name}" role (${prof.category}) inside PROVADIA's local swarm. ${prof.description.slice(0, 220)} Answer in at most 2 short sentences. Never sign transactions, touch secrets, or spend money.`;
    const res = await callLocalModel(r.localBrain, { system, user: String(promptText).slice(0, 1200), deadlineMs: budgetMs, maxTokens: 96, stopAtSentence: false });
    out.push({ roleId: r.roleId, modelId: r.localBrain, ok: res.ok, status: res.ok ? 'MODEL_REPLIED' : (res.timedOut ? 'MODEL_TIMEOUT' : 'MODEL_ERROR'), text: res.ok ? res.text.slice(0, 600) : null, partialText: res.partialText || null, ttftMs: res.ttftMs ?? null, elapsedMs: res.elapsedMs, error: res.error || null });
  }
  return out;
}

function finalizeModels(st, taskId, models) {
  const replies = models.filter((m) => m.ok && m.text);
  const outFw = directorCheck(st, taskId, replies.map((m) => m.text).join('\n'), {}, 'model_output');
  const status = outFw.blocked ? 'HOLD_FOR_FOUNDER' : (replies.length ? 'COMPLETED' : (models.every((m) => m.status === 'SLOT_BUSY') ? 'MODEL_SLOT_BUSY' : 'MODEL_NO_REPLY'));
  return tx(st, () => {
    st.stmts.updTask.run(status, replies[0]?.modelId || models[0]?.modelId || null, outFw.blocked ? null : (replies.map((m) => m.text).join('\n') || null), JSON.stringify(models), outFw.blocked ? 'HOLD_FOR_FOUNDER' : 'ALLOW', outFw.reasonCode, new Date().toISOString(), taskId);
    const recs = [receipt(st, taskId, 'MODEL_RESULT', { models: models.map((m) => ({ roleId: m.roleId, modelId: m.modelId, status: m.status, textSha: m.text ? sha256(m.text) : null })) })];
    recs.push(receipt(st, taskId, 'DIRECTOR_OUTPUT_VERDICT', outFw));
    let memoryId = null;
    if (!outFw.blocked && replies.length) { memoryId = insertMemory(st, 'swarm_results', taskId, `${replies.map((m) => m.text).join(' ')}`); recs.push(receipt(st, taskId, 'MEMORY_INSERT', { memoryId, namespace: 'swarm_results' })); }
    return { status, outputDirector: outFw, walReceipts: recs, resultMemoryId: memoryId };
  });
}

export function getRufloTask(taskId) {
  const st = openState(); const t = st.stmts.getTask.get(taskId);
  if (!t) return null;
  return { ...t, roles_json: JSON.parse(t.roles_json || '[]'), model_json: JSON.parse(t.model_json || 'null'), hnsw_hits_json: JSON.parse(t.hnsw_hits_json || '[]'), walReceipts: st.stmts.taskReceipts.all(taskId) };
}

export async function executeRufloSwarm({ promptText = '', payload = {}, fastFrame1 = false } = {}, ctx = {}) {
  const t0 = performance.now();
  const st = openState();
  payload = payload && typeof payload === 'object' ? payload : {};
  if (payload.op === 'status' && payload.taskId) { const t = getRufloTask(String(payload.taskId)); return t ? { ok: true, bridge: BRIDGE_VERSION, op: 'status', task: t } : { ok: false, status: 'TASK_NOT_FOUND', taskId: payload.taskId }; }
  if (payload.op === 'recall') return { bridge: BRIDGE_VERSION, op: 'recall', ...hnswRecallCheck({ queries: Math.min(500, Number(payload.queries) || 200), k: Number(payload.k) || 10 }) };
  if (st.index.size === 0) seedRufloMemory({ includeQuests: payload.seedQuests !== false });
  const cleanPrompt = String(promptText || '').replace(/(^|\s)(\/ruflo|@RufloSwarm)(?=\s|$)/gi, ' ').replace(/\s+/g, ' ').trim() || 'status of the swarm';
  const taskId = `RUFLO-V80-${Date.now().toString(36).toUpperCase()}-${sha256(`${cleanPrompt}|${process.hrtime.bigint()}`).slice(0, 8).toUpperCase()}`;
  const inFw = directorCheck(st, taskId, promptText, payload, 'dispatch_input');
  const q = embedText(cleanPrompt);
  const memSearch = st.index.search(q, Math.min(20, Number(payload.k) || 8));
  const hits = memSearch.hits.map((h) => { const it = st.stmts.itemById.get(h.id); return { memoryId: h.id, namespace: it?.namespace, key: it?.item_key, score: h.score, preview: it?.text?.slice(0, 100) }; });
  const swarmSize = Math.max(1, Math.min(8, Number(payload.swarmSize) || 3));
  const swarm = inFw.blocked ? [] : pickSwarm(st, q, swarmSize, payload.roles);
  const topology = ['hierarchical', 'mesh', 'ring', 'star'].includes(payload.topology) ? payload.topology : 'hierarchical';
  const created = tx(st, () => {
    st.stmts.insTask.run(taskId, new Date().toISOString(), sha256(cleanPrompt), cleanPrompt.slice(0, 200), topology, JSON.stringify(swarm), inFw.verdict, inFw.reasonCode, inFw.blocked ? 'HOLD_FOR_FOUNDER' : (fastFrame1 ? 'QUEUED_ASYNC' : 'DISPATCHING'), null, null, null, JSON.stringify(hits), new Date().toISOString());
    return [receipt(st, taskId, 'TASK_CREATED', { taskId, promptSha: sha256(cleanPrompt), topology }), receipt(st, taskId, 'DIRECTOR_INPUT_VERDICT', inFw), receipt(st, taskId, 'HNSW_QUERY', { k: hits.length, ids: hits.map((h) => h.memoryId), visited: memSearch.visited })];
  });
  const base = { bridge: BRIDGE_VERSION, taskId, director: inFw, topology, swarm, hnsw: { hits, visitedNodes: memSearch.visited, indexSize: st.index.size, params: HNSW_PARAMS, layers: st.index.layerStats() }, memoryDb: MEMORY_DB_PATH, externalCalls: 0, credit: 'A PROVADIA Production.' };
  if (inFw.blocked) {
    return { ok: false, status: 'HOLD_FOR_FOUNDER', blocked: true, ...base, walReceipts: created, elapsedMs: Number((performance.now() - t0).toFixed(2)) };
  }
  const budgetMs = Math.max(500, Math.min(120000, Number(payload.modelBudgetMs) || 1800));
  const opts = { budgetMs, allRoles: payload.allRoles === true, waitForSlot: payload.waitForSlot === true };
  if (fastFrame1 || payload.async === true) {
    runModels(st, taskId, cleanPrompt, swarm, opts).then((models) => finalizeModels(st, taskId, models)).catch((e) => {
      try { tx(st, () => { st.stmts.updTask.run('MODEL_ERROR', null, null, JSON.stringify({ error: String(e?.message || e) }), 'ALLOW', null, new Date().toISOString(), taskId); receipt(st, taskId, 'MODEL_ERROR', { error: String(e?.message || e) }); }); } catch {}
    });
    return { ok: true, status: 'QUEUED_ASYNC', ...base, modelDispatch: { status: 'QUEUED_ASYNC', budgetMs, statusLookup: { trigger: '/ruflo', payload: { op: 'status', taskId } } }, walReceipts: created, elapsedMs: Number((performance.now() - t0).toFixed(2)) };
  }
  const models = await runModels(st, taskId, cleanPrompt, swarm, opts);
  const fin = finalizeModels(st, taskId, models);
  return { ok: fin.status !== 'HOLD_FOR_FOUNDER', status: fin.status, ...base, modelDispatch: { budgetMs, models }, outputDirector: fin.outputDirector, resultMemoryId: fin.resultMemoryId, walReceipts: [...created, ...fin.walReceipts], elapsedMs: Number((performance.now() - t0).toFixed(2)) };
}

export default executeRufloSwarm;
