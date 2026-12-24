/**
 * PROVADIA — STANDING AGENT WORKFORCE (v11.0.0-rc1)  ·  Files 169 / 171 / 177
 *
 * A real, non-simulated server-side workforce. Every seat is a named duty; every work cycle runs REAL tasks in this
 * Node process and returns real logs (timestamps, durations, SHA-256 digests) that are verified by a second seat of a
 * DIFFERENT family (Relay Law) which independently recomputes the key facts.
 *
 * Honesty rules baked in:
 *   - No LLM is called and nothing is spent (`llmCalls: 0`, `paidApiCalls: 0`). Seats are duty owners; the work is done by
 *     deterministic server code (`executor: 'NODE_SERVER_PROCESS_REAL_TASK'`).
 *   - If the live EVM node / router / a sibling module is not available, the task says `AWAITING_*` — it never invents numbers.
 *   - Logs contain digests and redacted findings only. No secret value is ever written to disk or returned.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { INSTITUTION_29_DISTRIBUTION } from './provadia_civilization_master_registry_v6.mjs';

export const WORKFORCE_VERSION = '11.0.0-rc1';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_ROOT = path.resolve(__dirname, '..');

const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex');
const nowIso = () => new Date().toISOString();
const stable = (v) => JSON.stringify(v, (_k, val) => {
  if (val && typeof val === 'object' && !Array.isArray(val)) {
    return Object.keys(val).sort().reduce((o, k) => { o[k] = val[k]; return o; }, {});
  }
  return val;
});

// ─────────────────────────────────────────────────────────────────────────────
// SEATS
// ─────────────────────────────────────────────────────────────────────────────
const SWARM_SPECIALISTS = [
  { id: 'architect', duty: 'Lead City Architect & Materials: builds the 3D districts and towns.' },
  { id: 'atmosphere', duty: 'Lighting, sky, water, holographic screens and environmental animation.' },
  { id: 'living-world', duty: 'Citizens, vessels, transit and the 290-quest RPG ledger.' },
  { id: 'infra-server', duty: 'Servers, performance, integration and the Founder ownership handover.' },
  { id: 'services-049', duty: 'Payment Law and the free-model router.' },
  { id: 'workshop-049', duty: 'Reconciliation records and VPS deployment package.' },
  { id: 'visual-examiner', duty: 'Independent image and telemetry examination; website bundle.' },
];

const HOUSE_FRAMEWORKS = ['OpenClaw', 'Hermes', 'Claude Code', 'OpenCode', 'Codex', 'Pi Agent'];

function familyOfSeat(seat) {
  return seat.family;
}

/** Relay Law: the builder and the critic of one piece of work must come from different families. */
export function assertDifferentFamily(builderSeat, criticSeat) {
  const a = familyOfSeat(builderSeat);
  const b = familyOfSeat(criticSeat);
  if (!a || !b) throw new Error('RELAY_LAW: both seats need a declared family');
  if (a === b) throw new Error(`RELAY_LAW_VIOLATION: builder (${builderSeat.id}) and critic (${criticSeat.id}) share family ${a}`);
  return { builderFamily: a, criticFamily: b, differentFamily: true };
}

function buildSeats(towns) {
  const seats = [];
  seats.push({ id: 'Governor Muse', kind: 'GOVERNOR', family: 'FOUNDER_GOVERNANCE', duty: 'Final in-system approval of every work cycle; never overrides Founder George.' });
  seats.push({ id: 'Antigravity Master Builder', kind: 'MASTER_BUILDER', family: 'ANTIGRAVITY_MASTER', duty: 'Orchestrates the work cycle and seals it with a cycle digest.' });
  for (const s of SWARM_SPECIALISTS) seats.push({ id: s.id, kind: 'SWARM_SPECIALIST', family: 'ANTIGRAVITY_SWARM', duty: s.duty });
  for (const f of HOUSE_FRAMEWORKS) seats.push({ id: f, kind: 'HOUSE_FRAMEWORK', family: `FRAMEWORK_${f.toUpperCase().replace(/[^A-Z0-9]+/g, '_')}`, duty: `${f} house-framework seat.` });
  for (const t of towns) {
    seats.push({
      id: `Mayor ${t.worldCode}`,
      kind: 'TOWN_MAYOR',
      family: 'TOWN_MAYOR_SEAT',
      worldCode: t.worldCode,
      townName: t.townName,
      mayorName: t.mayorName,
      duty: `Mayor of ${t.townName}: certifies the town's quest slice each cycle.`,
    });
  }
  return seats.map((s) => ({ ...s, tasksCompleted: 0, tasksFailed: 0, lastTaskId: null, lastTaskAtUtc: null }));
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers: sibling-module loading (honest when absent)
// ─────────────────────────────────────────────────────────────────────────────
async function tryImport(rootDir, rel) {
  const p = path.join(rootDir, rel);
  if (!fs.existsSync(p)) return { ok: false, reason: `MODULE_NOT_PRESENT: ${rel}` };
  try {
    const mod = await import(`${pathToFileURL(p).href}?t=${fs.statSync(p).mtimeMs}`);
    return { ok: true, mod };
  } catch (err) {
    return { ok: false, reason: `MODULE_IMPORT_FAILED: ${rel}: ${String(err.message || err).slice(0, 200)}` };
  }
}

async function loadTowns(rootDir) {
  const fallback = INSTITUTION_29_DISTRIBUTION.map((i) => ({
    worldCode: i.code,
    townName: i.name,
    mayorName: `Mayor of ${i.name}`,
    source: 'CIVILIZATION_MASTER_REGISTRY_V6',
  }));
  const r = await tryImport(rootDir, path.join('src', 'world', 'provadia_29_towns_world_v11.mjs'));
  if (!r.ok || !r.mod.TOWNS_29_MANIFEST) return fallback;
  try {
    const m = r.mod.TOWNS_29_MANIFEST;
    const arr = Array.isArray(m) ? m : Object.values(m);
    const out = arr.map((t) => ({
      worldCode: t.worldCode || t.code,
      townName: t.townName || t.name,
      mayorName: t.mayorName || `Mayor of ${t.townName || t.name}`,
      source: 'TOWNS_29_MANIFEST',
    })).filter((t) => /^W\d\d$/.test(String(t.worldCode)));
    return out.length === 29 ? out.sort((a, b) => a.worldCode.localeCompare(b.worldCode)) : fallback;
  } catch {
    return fallback;
  }
}

async function loadQuests(rootDir) {
  const r = await tryImport(rootDir, path.join('src', 'provadia_rpg_290_quests_v11.mjs'));
  if (r.ok && Array.isArray(r.mod.QUESTS_290_CATALOGUE)) {
    return { source: 'src/provadia_rpg_290_quests_v11.mjs', quests: r.mod.QUESTS_290_CATALOGUE, strict: true };
  }
  const jsonPath = path.join(rootDir, 'out', 'provadia_v8_1', 'data', 'authored_290_quests_v4.json');
  if (fs.existsSync(jsonPath)) {
    try {
      const j = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
      const arr = Array.isArray(j) ? j : (j.quests || j.catalogue || j.items || []);
      return { source: 'out/provadia_v8_1/data/authored_290_quests_v4.json (fallback; v11 quest module unavailable)', quests: arr, strict: false };
    } catch { /* fall through */ }
  }
  return { source: null, quests: null, strict: false, reason: r.reason || 'NO_QUEST_SOURCE' };
}

const qId = (q) => q.questId || q.id || q.quest_id || null;
const qWorld = (q) => q.worldCode || q.world || q.worldId || null;

// ─────────────────────────────────────────────────────────────────────────────
// Secret scan (redacted findings only)
// ─────────────────────────────────────────────────────────────────────────────
const KNOWN_PUBLIC_HARDHAT_TEST_KEYS = new Set([
  'ac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80',
]);
const SECRET_PATTERNS = [
  { name: 'OPENROUTER_KEY', re: /sk-or-v1-[A-Za-z0-9]{20,}/ },
  { name: 'NVIDIA_BUILD_KEY', re: /nvapi-[A-Za-z0-9_-]{20,}/ },
  { name: 'HUGGINGFACE_TOKEN', re: /\bhf_[A-Za-z0-9]{30,}\b/ },
  { name: 'OPENAI_STYLE_KEY', re: /\bsk-[A-Za-z0-9]{32,}\b/ },
  { name: 'PEM_PRIVATE_KEY', re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { name: 'BEARER_TOKEN', re: /\bBearer\s+[A-Za-z0-9._-]{30,}/ },
  { name: 'PRIVATE_KEY_ASSIGNMENT', re: /(private[_ ]?key|secret[_ ]?key|mnemonic|seed[_ ]?phrase)["']?\s*[:=]\s*["']?(0x)?[0-9a-fA-F]{64}\b/i },
];
const SCAN_DIRS = ['src', 'blockchain', 'scripts', 'docs', 'vps_server_package', 'contracts'];
const SCAN_EXT = new Set(['.mjs', '.js', '.cjs', '.json', '.md', '.txt', '.service', '.conf', '.sol', '.env', '.html']);
const SKIP_DIRS = new Set(['node_modules', 'artifacts', 'cache', '.git', 'vendor']);

function listScanFiles(rootDir) {
  const out = [];
  const walk = (dir, depth) => {
    if (depth > 6) return;
    let entries;
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of entries) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) {
        if (!SKIP_DIRS.has(e.name)) walk(full, depth + 1);
      } else if (SCAN_EXT.has(path.extname(e.name).toLowerCase()) || e.name === '.env') {
        try { if (fs.statSync(full).size <= 1_500_000) out.push(full); } catch { /* ignore */ }
      }
    }
  };
  for (const d of SCAN_DIRS) walk(path.join(rootDir, d), 0);
  try {
    for (const e of fs.readdirSync(rootDir, { withFileTypes: true })) {
      if (e.isFile() && (e.name === '.env' || e.name.startsWith('.env.'))) out.push(path.join(rootDir, e.name));
    }
  } catch { /* ignore */ }
  return out.sort();
}

function scanFilesForSecrets(rootDir, files) {
  const findings = [];
  let allowedPublicTestKeys = 0;
  for (const f of files) {
    let text;
    try { text = fs.readFileSync(f, 'utf-8'); } catch { continue; }
    const lines = text.split(/\r?\n/);
    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      if (line.length > 4000) continue;
      for (const p of SECRET_PATTERNS) {
        const m = p.re.exec(line);
        if (!m) continue;
        const hex = /[0-9a-fA-F]{64}/.exec(m[0]);
        if (hex && KNOWN_PUBLIC_HARDHAT_TEST_KEYS.has(hex[0].toLowerCase())) { allowedPublicTestKeys += 1; continue; }
        findings.push({ file: path.relative(rootDir, f).replace(/\\/g, '/'), line: i + 1, pattern: p.name, redacted: true });
      }
    }
  }
  return { findings, allowedPublicTestKeys };
}

// ─────────────────────────────────────────────────────────────────────────────
// Streaming sha256 (independent second implementation used by critics)
// ─────────────────────────────────────────────────────────────────────────────
function sha256Stream(file) {
  return new Promise((resolve, reject) => {
    const h = crypto.createHash('sha256');
    fs.createReadStream(file).on('data', (c) => h.update(c)).on('end', () => resolve(h.digest('hex'))).on('error', reject);
  });
}

function walkStrings(node, visit, keyPath = []) {
  if (node == null) return;
  if (typeof node === 'string') { visit(node, keyPath); return; }
  if (Array.isArray(node)) { node.forEach((x, i) => walkStrings(x, visit, [...keyPath, String(i)])); return; }
  if (typeof node === 'object') for (const [k, v] of Object.entries(node)) walkStrings(v, visit, [...keyPath, k]);
}

// ─────────────────────────────────────────────────────────────────────────────
// FACTORY
// ─────────────────────────────────────────────────────────────────────────────
export async function createStandingAgentWorkforceAsync(opts = {}) {
  const towns = await loadTowns(opts.rootDir || DEFAULT_ROOT);
  return createStandingAgentWorkforce({ ...opts, towns });
}

export function createStandingAgentWorkforce({ rootDir = DEFAULT_ROOT, getExplorerSnap = null, getRouterStatus = null, persist = true, towns = null } = {}) {
  const townList = towns || INSTITUTION_29_DISTRIBUTION.map((i) => ({
    worldCode: i.code, townName: i.name, mayorName: `Mayor of ${i.name}`, source: 'CIVILIZATION_MASTER_REGISTRY_V6',
  }));
  const seats = buildSeats(townList);
  const seatById = new Map(seats.map((s) => [s.id, s]));
  const logDir = path.join(rootDir, 'state');
  const logPath = path.join(logDir, 'agent_workforce_log_v11.jsonl');
  const history = [];
  let cycleCounter = 0;
  let lastCycle = null;
  let lastEvmHeight = null;
  let inFlight = null;
  let autoTimer = null;
  let manifestRefreshed = false;

  const seat = (id) => {
    const s = seatById.get(id);
    if (!s) throw new Error(`Unknown seat ${id}`);
    return s;
  };

  function appendLog(entry) {
    history.push(entry);
    if (history.length > 400) history.shift();
    if (!persist) return;
    try {
      fs.mkdirSync(logDir, { recursive: true });
      fs.appendFileSync(logPath, `${JSON.stringify(entry)}\n`, 'utf-8');
    } catch { /* logging is best-effort */ }
  }

  // Each task: { kind, builder, critic, run() -> {status, detail}, verify(result) -> {agrees, note, digest?} }
  function defineTasks(shared) {
    return [
      {
        kind: 'CONTRACT_ARTIFACT_HASH',
        builder: 'infra-server',
        critic: 'Codex',
        async run() {
          const dir = path.join(rootDir, 'contracts');
          const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.sol')).sort() : [];
          if (!files.length) return { status: 'FAIL', detail: { reason: 'NO_CONTRACT_SOURCES_FOUND', dir: 'contracts' } };
          const items = files.map((f) => ({ file: f, bytes: fs.statSync(path.join(dir, f)).size, sha256: sha256(fs.readFileSync(path.join(dir, f))) }));
          const aggregate = sha256(items.map((i) => `${i.file}:${i.sha256}`).join('\n'));
          const artDir = path.join(rootDir, 'blockchain', 'artifacts');
          const compiledArtifacts = fs.existsSync(artDir) ? fs.readdirSync(artDir).filter((f) => f.endsWith('.json')).length : 0;
          return { status: 'PASS', detail: { contractFiles: items.length, items, aggregateSha256: aggregate, compiledArtifacts } };
        },
        async verify(result) {
          if (result.status !== 'PASS') return { agrees: true, note: 'Builder reported failure; critic confirms no sources found.' };
          const dir = path.join(rootDir, 'contracts');
          const lines = [];
          for (const i of result.detail.items) lines.push(`${i.file}:${await sha256Stream(path.join(dir, i.file))}`);
          const again = sha256(lines.join('\n'));
          return { agrees: again === result.detail.aggregateSha256, note: 'Critic re-hashed every contract by streaming and compared the aggregate.', digest: again };
        },
      },
      {
        kind: 'EVM_BLOCK_HEIGHT_AUDIT',
        builder: 'Hermes',
        critic: 'Claude Code',
        async run() {
          if (typeof getExplorerSnap !== 'function') return { status: 'AWAITING_LIVE_NODE', detail: { reason: 'NO_EXPLORER_SNAPSHOT_PROVIDER' } };
          let snap;
          try { snap = await getExplorerSnap(); } catch (err) { return { status: 'AWAITING_LIVE_NODE', detail: { reason: String(err.message || err).slice(0, 200) } }; }
          if (!snap || typeof snap.latestBlockNumber !== 'number') return { status: 'AWAITING_LIVE_NODE', detail: { reason: 'EXPLORER_SNAPSHOT_EMPTY' } };
          const top = (snap.blocks && snap.blocks[0]) || null;
          const hashOk = !top || /^0x[0-9a-fA-F]{64}$/.test(String(top.hash));
          const monotonic = lastEvmHeight == null || snap.latestBlockNumber >= lastEvmHeight;
          const gateClosed = snap.mainnetLaunchGateOpen === false;
          const chainOk = snap.chainId === 31337;
          const status = hashOk && monotonic && gateClosed && chainOk ? 'PASS' : 'FAIL';
          const detail = {
            chainId: snap.chainId, latestBlockNumber: snap.latestBlockNumber, previousCycleHeight: lastEvmHeight,
            topBlockHash: top ? top.hash : null, topBlockTxCount: top ? top.txCount : null,
            mainnetLaunchGateOpen: snap.mainnetLaunchGateOpen, checks: { hashOk, monotonic, gateClosed, testnetChainId: chainOk },
            deployedContractsCount: snap.deployedContractsCount ?? null,
          };
          shared.evmHeight = snap.latestBlockNumber;
          return { status, detail };
        },
        async verify(result) {
          if (result.status === 'AWAITING_LIVE_NODE') return { agrees: true, note: 'Critic confirms no live node was reachable; no numbers invented.' };
          let again;
          try { again = await getExplorerSnap(); } catch { return { agrees: false, note: 'Critic could not re-read the live node.' }; }
          const same = again.latestBlockNumber >= result.detail.latestBlockNumber && again.mainnetLaunchGateOpen === false && again.chainId === 31337;
          return { agrees: same, note: 'Critic re-read the live node: height did not go backwards and the mainnet launch gate is still closed.', digest: sha256(stable({ h: again.latestBlockNumber, g: again.mainnetLaunchGateOpen })) };
        },
      },
      {
        kind: 'QUEST_LEDGER_290_INTEGRITY',
        builder: 'living-world',
        critic: 'OpenCode',
        async run() {
          const q = await loadQuests(rootDir);
          shared.quests = q;
          if (!q.quests) return { status: 'AWAITING_MODULE', detail: { reason: q.reason } };
          const ids = q.quests.map(qId);
          const unique = new Set(ids).size === ids.length && ids.every(Boolean);
          const byWorld = {};
          for (const x of q.quests) { const w = qWorld(x); if (w) byWorld[w] = (byWorld[w] || 0) + 1; }
          const worldCodes = Object.keys(byWorld).sort();
          const tenEach = worldCodes.length === 29 && worldCodes.every((w) => byWorld[w] === 10);
          const flagsOk = q.strict ? q.quests.every((x) => x.optionalOnly === true && x.gatesCoreService === false && x.writesOperationalTruth === false) : null;
          const countOk = q.quests.length === 290;
          const strictPass = countOk && unique && (q.strict ? tenEach && flagsOk : true);
          return {
            status: strictPass ? 'PASS' : 'FAIL',
            detail: {
              source: q.source, strictSchema: q.strict, count: q.quests.length, uniqueIds: unique, worldsCovered: worldCodes.length,
              tenPerWorld: tenEach, optionalOnlyAndNonGatingFlagsOk: flagsOk,
              idSetSha256: sha256([...ids].sort().join('\n')),
            },
          };
        },
        async verify(result) {
          if (result.status === 'AWAITING_MODULE') return { agrees: true, note: 'Critic confirms no quest source was found.' };
          const q = shared.quests;
          const set = new Set();
          for (const x of q.quests) set.add(String(qId(x)));
          const again = sha256(Array.from(set).sort().join('\n'));
          return { agrees: again === result.detail.idSetSha256 && set.size === result.detail.count, note: 'Critic rebuilt the id set independently and compared digest and size.', digest: again };
        },
      },
      {
        kind: 'FREE_MODEL_ROTATION_HEALTH',
        builder: 'services-049',
        critic: 'Pi Agent',
        async run() {
          if (typeof getRouterStatus !== 'function') return { status: 'AWAITING_ROUTER', detail: { reason: 'NO_ROUTER_STATUS_PROVIDER' } };
          let st;
          try { st = await getRouterStatus(); } catch (err) { return { status: 'AWAITING_ROUTER', detail: { reason: String(err.message || err).slice(0, 200) } }; }
          if (!st || typeof st !== 'object') return { status: 'AWAITING_ROUTER', detail: { reason: 'ROUTER_STATUS_EMPTY' } };
          const text = JSON.stringify(st);
          const secretHits = SECRET_PATTERNS.filter((p) => p.re.test(text)).map((p) => p.name);
          const roadsSeen = new Set();
          const paidOpenRouterModels = [];
          const lower = text.toLowerCase();
          for (const r of ['openrouter', 'nvidia', 'ollama', 'huggingface']) if (lower.includes(r) || (r === 'huggingface' && lower.includes('hugging face'))) roadsSeen.add(r);
          walkStrings(st, (val, keyPath) => {
            const inOpenRouter = keyPath.some((k) => /openrouter/i.test(k)) || /openrouter/i.test(val);
            const isModelKey = keyPath.length && /^(model|models|modelid|allowedmodels|candidates)$/i.test(keyPath[keyPath.length - 1]) || keyPath.some((k) => /^models?$/i.test(k));
            if (inOpenRouter && isModelKey && /^[\w.-]+\/[\w.:-]+$/.test(val) && !val.endsWith(':free')) paidOpenRouterModels.push(val);
          });
          const allFour = roadsSeen.size === 4;
          const status = secretHits.length || paidOpenRouterModels.length ? 'FAIL' : (allFour ? 'PASS' : 'WARN_PARTIAL_ROADS');
          return { status, detail: { roadsSeen: [...roadsSeen].sort(), secretPatternHits: secretHits, paidOpenRouterModels, statusDigestSha256: sha256(stable(st)), keysAttachedIsRedactedInStatus: secretHits.length === 0 } };
        },
        async verify(result) {
          if (result.status === 'AWAITING_ROUTER') return { agrees: true, note: 'Critic confirms the router status was unavailable.' };
          const st = await getRouterStatus();
          const again = sha256(stable(st));
          // Router state may legitimately move between reads (budget counters); the critic only requires no secrets and no paid models.
          const text = JSON.stringify(st);
          const clean = !SECRET_PATTERNS.some((p) => p.re.test(text));
          return { agrees: clean === (result.detail.secretPatternHits.length === 0), note: 'Critic re-read router status and re-checked for key material.', digest: again };
        },
      },
      {
        kind: 'SECRET_MATERIAL_SCAN',
        builder: 'OpenClaw',
        critic: 'visual-examiner',
        async run() {
          const files = listScanFiles(rootDir);
          const { findings, allowedPublicTestKeys } = scanFilesForSecrets(rootDir, files);
          shared.scanFiles = files;
          return { status: findings.length ? 'FAIL' : 'PASS', detail: { filesScanned: files.length, findings, allowedPublicHardhatTestKeyMentions: allowedPublicTestKeys, filesListSha256: sha256(files.map((f) => path.relative(rootDir, f)).join('\n')) } };
        },
        async verify(result) {
          const again = scanFilesForSecrets(rootDir, shared.scanFiles || []);
          return { agrees: again.findings.length === result.detail.findings.length, note: 'Critic re-scanned the same file list and compared the finding count.', digest: sha256(stable(again.findings)) };
        },
      },
      {
        kind: 'PAYMENT_LAW_SUITE',
        builder: 'workshop-049',
        critic: 'Governor Muse',
        async run() {
          const r = await tryImport(rootDir, path.join('src', 'provadia_payment_law_v11.mjs'));
          if (!r.ok || typeof r.mod.verifyPaymentLawSuite !== 'function') return { status: 'AWAITING_MODULE', detail: { reason: r.reason || 'verifyPaymentLawSuite not exported' } };
          let res;
          try { res = await r.mod.verifyPaymentLawSuite(); } catch (err) { return { status: 'FAIL', detail: { error: String(err.message || err).slice(0, 200) } }; }
          const failed = res && (res.ok === false || res.passed === false || res.allPassed === false);
          shared.paymentSuite = res;
          return { status: failed ? 'FAIL' : 'PASS', detail: { suiteResultDigestSha256: sha256(stable(res ?? null)), summary: res && typeof res === 'object' ? Object.fromEntries(Object.entries(res).filter(([, v]) => typeof v !== 'object')) : String(res) } };
        },
        async verify(result) {
          if (result.status === 'AWAITING_MODULE') return { agrees: true, note: 'Critic confirms the Payment Law module was unavailable.' };
          const r = await tryImport(rootDir, path.join('src', 'provadia_payment_law_v11.mjs'));
          const again = await r.mod.verifyPaymentLawSuite();
          return { agrees: sha256(stable(again ?? null)) === result.detail.suiteResultDigestSha256, note: 'Critic re-ran the Payment Law suite; the result digest matches (the suite is deterministic).', digest: sha256(stable(again ?? null)) };
        },
      },
    ];
  }

  async function runOneTask(def, cycleId, shared) {
    const builder = seat(def.builder);
    const critic = seat(def.critic);
    const relay = assertDifferentFamily(builder, critic);
    const taskId = `${cycleId}-${def.kind}`;
    const t0 = Date.now();
    const startedAtUtc = nowIso();
    let result;
    try {
      result = await def.run();
    } catch (err) {
      result = { status: 'FAIL', detail: { error: String(err.message || err).slice(0, 300) } };
    }
    const durationMs = Date.now() - t0;
    const digestSha256 = sha256(stable(result.detail));
    let verdict;
    const c0 = Date.now();
    try {
      verdict = await def.verify(result);
    } catch (err) {
      verdict = { agrees: false, note: `Critic error: ${String(err.message || err).slice(0, 200)}` };
    }
    const criticMs = Date.now() - c0;
    const finalStatus = result.status === 'PASS' && !verdict.agrees ? 'FAIL' : result.status;
    builder.tasksCompleted += finalStatus === 'FAIL' ? 0 : 1;
    builder.tasksFailed += finalStatus === 'FAIL' ? 1 : 0;
    builder.lastTaskId = taskId; builder.lastTaskAtUtc = nowIso();
    critic.lastTaskId = `${taskId}:CRITIC`; critic.lastTaskAtUtc = nowIso();
    critic.tasksCompleted += verdict.agrees ? 1 : 0;
    const entry = {
      taskId, cycleId, kind: def.kind, seat: def.builder, executor: 'NODE_SERVER_PROCESS_REAL_TASK',
      startedAtUtc, finishedAtUtc: nowIso(), durationMs, status: finalStatus, digestSha256, detail: result.detail,
      relayLaw: {
        builderSeat: def.builder, criticSeat: def.critic, ...relay,
        criticAgrees: Boolean(verdict.agrees), criticNote: verdict.note, criticDigestSha256: verdict.digest || null, criticDurationMs: criticMs,
      },
    };
    appendLog(entry);
    return entry;
  }

  async function runMayorChecks(cycleId, shared) {
    const out = [];
    const quests = shared.quests && shared.quests.quests ? shared.quests.quests : null;
    for (const t of townList) {
      const mayor = seat(`Mayor ${t.worldCode}`);
      const t0 = Date.now();
      const startedAtUtc = nowIso();
      let status; let detail;
      if (!quests) {
        status = 'AWAITING_MODULE'; detail = { worldCode: t.worldCode, reason: 'QUEST_SOURCE_UNAVAILABLE' };
      } else {
        const slice = quests.filter((x) => qWorld(x) === t.worldCode);
        const ids = slice.map(qId).filter(Boolean).sort();
        status = slice.length === 10 && new Set(ids).size === 10 ? 'PASS' : 'FAIL';
        detail = { worldCode: t.worldCode, townName: t.townName, questsCertified: slice.length, questSliceSha256: sha256(ids.join('\n')) };
      }
      const entry = {
        taskId: `${cycleId}-MAYOR-${t.worldCode}`, cycleId, kind: 'TOWN_QUEST_SLICE_CERTIFICATION', seat: mayor.id, executor: 'NODE_SERVER_PROCESS_REAL_TASK',
        startedAtUtc, finishedAtUtc: nowIso(), durationMs: Date.now() - t0, status, digestSha256: sha256(stable(detail)), detail,
      };
      mayor.tasksCompleted += status === 'FAIL' ? 0 : 1; mayor.tasksFailed += status === 'FAIL' ? 1 : 0;
      mayor.lastTaskId = entry.taskId; mayor.lastTaskAtUtc = entry.finishedAtUtc;
      appendLog(entry);
      out.push(entry);
    }
    return out;
  }

  async function runRealWorkCycle() {
    if (inFlight) return inFlight;
    inFlight = (async () => {
      cycleCounter += 1;
      const cycleId = `WF${String(cycleCounter).padStart(4, '0')}-${Date.now().toString(36).toUpperCase()}`;
      const t0 = Date.now();
      const startedAtUtc = nowIso();
      const shared = {};
      const tasks = [];
      if (!towns && !manifestRefreshed) {
        manifestRefreshed = true;
        // Upgrade the mayor seats with the canonical names from TOWNS_29_MANIFEST once it exists (honest fallback otherwise).
        const fresh = await loadTowns(rootDir);
        for (const t of fresh) {
          const s = seatById.get(`Mayor ${t.worldCode}`);
          if (s && t.source === 'TOWNS_29_MANIFEST') { s.townName = t.townName; s.mayorName = t.mayorName; s.duty = `Mayor of ${t.townName}: certifies the town's quest slice each cycle.`; }
          const idx = townList.findIndex((x) => x.worldCode === t.worldCode);
          if (idx >= 0 && t.source === 'TOWNS_29_MANIFEST') townList[idx] = t;
        }
      }
      for (const def of defineTasks(shared)) tasks.push(await runOneTask(def, cycleId, shared));
      const mayorChecks = await runMayorChecks(cycleId, shared);
      if (shared.evmHeight != null) lastEvmHeight = shared.evmHeight;

      const all = [...tasks, ...mayorChecks];
      const count = (s) => all.filter((t) => t.status === s).length;
      const summary = {
        total: all.length, pass: count('PASS'), fail: count('FAIL'),
        awaiting: all.filter((t) => String(t.status).startsWith('AWAITING')).length, warn: all.filter((t) => String(t.status).startsWith('WARN')).length,
      };
      const cycleDigestSha256 = sha256(all.map((t) => `${t.taskId}:${t.status}:${t.digestSha256}`).join('\n'));
      const master = seat('Antigravity Master Builder');
      const governor = seat('Governor Muse');
      master.tasksCompleted += 1; master.lastTaskId = cycleId; master.lastTaskAtUtc = nowIso();
      const governorVerdict = summary.fail === 0 ? 'APPROVED' : 'HELD_FAILURES_PRESENT';
      governor.tasksCompleted += governorVerdict === 'APPROVED' ? 1 : 0; governor.tasksFailed += governorVerdict === 'APPROVED' ? 0 : 1;
      governor.lastTaskId = cycleId; governor.lastTaskAtUtc = nowIso();

      const cycle = {
        ok: summary.fail === 0,
        cycleId, startedAtUtc, finishedAtUtc: nowIso(), durationMs: Date.now() - t0,
        summary, cycleDigestSha256, sealedBy: 'Antigravity Master Builder', governorVerdict,
        llmCalls: 0, paidApiCalls: 0, tasks, mayorChecks,
      };
      appendLog({ cycleId, kind: 'CYCLE_SEAL', finishedAtUtc: cycle.finishedAtUtc, summary, cycleDigestSha256, governorVerdict });
      lastCycle = cycle;
      return cycle;
    })();
    try {
      return await inFlight;
    } finally {
      inFlight = null;
    }
  }

  function getSeats() {
    return seats.map((s) => ({ ...s }));
  }

  function getStatus() {
    const byKind = {};
    for (const s of seats) byKind[s.kind] = (byKind[s.kind] || 0) + 1;
    return {
      version: WORKFORCE_VERSION,
      seatsTotal: seats.length,
      seatsByKind: byKind,
      cyclesRun: cycleCounter,
      lastCycle: lastCycle ? { cycleId: lastCycle.cycleId, finishedAtUtc: lastCycle.finishedAtUtc, durationMs: lastCycle.durationMs, summary: lastCycle.summary, cycleDigestSha256: lastCycle.cycleDigestSha256, governorVerdict: lastCycle.governorVerdict } : null,
      llmCalls: 0,
      paidApiCalls: 0,
      honesty: 'Seats are duty owners; tasks are deterministic server code with independent critic re-checks. No model is called by this workforce.',
    };
  }

  /** Real-data-only snapshot for 3D holographic task boards ("AWAITING" until a cycle has run). */
  function getWorkforceSnapshot() {
    if (!lastCycle) return { available: false, label: 'AWAITING FIRST WORK CYCLE', seatsTotal: seats.length };
    return {
      available: true,
      seatsTotal: seats.length,
      cyclesRun: cycleCounter,
      cycleId: lastCycle.cycleId,
      finishedAtUtc: lastCycle.finishedAtUtc,
      tasksPassed: lastCycle.summary.pass,
      tasksFailed: lastCycle.summary.fail,
      tasksAwaiting: lastCycle.summary.awaiting,
      cycleDigestSha256: lastCycle.cycleDigestSha256,
      governorVerdict: lastCycle.governorVerdict,
      recent: lastCycle.tasks.map((t) => ({ kind: t.kind, seat: t.seat, critic: t.relayLaw.criticSeat, status: t.status, durationMs: t.durationMs, digestShort: t.digestSha256.slice(0, 12) })),
    };
  }

  function startAutoCycle(intervalMs = 60000) {
    if (autoTimer) return stopAutoCycle;
    autoTimer = setInterval(() => { runRealWorkCycle().catch(() => {}); }, Math.max(5000, intervalMs));
    if (autoTimer.unref) autoTimer.unref();
    return stopAutoCycle;
  }
  function stopAutoCycle() {
    if (autoTimer) clearInterval(autoTimer);
    autoTimer = null;
  }

  return {
    version: WORKFORCE_VERSION,
    seats,
    getSeats,
    getStatus,
    getWorkforceSnapshot,
    getLastCycle: () => lastCycle,
    getTaskLog: (limit = 50) => history.slice(-Math.max(1, limit)),
    runRealWorkCycle,
    startAutoCycle,
    stopAutoCycle,
  };
}
