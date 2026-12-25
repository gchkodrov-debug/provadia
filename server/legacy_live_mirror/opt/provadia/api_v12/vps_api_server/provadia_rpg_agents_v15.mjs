/**
 * PROVADIA — AMENDED FILE 218 (v15.0): EMBODIED AI AGENTS INSIDE THE 290-QUEST RPG ENGINE
 *
 * Pure Node.js 22 ESM · Zero external npm dependencies · $0.00 new spend · Zero secret leaks.
 *
 * Implements all File 218 + File 219 amended guarantees:
 *   1. Solid-Snake & Stage-Direction Firewall (pre-LLM stripping, Jaccard >= 0.42 echo-loop block in <1ms @ 0 tokens,
 *      non-persisted jailbreak memory rule, zero LLM write-access to quest completion or PRV/PMUSD pools).
 *   2. Strict Typed JSON Output Envelope (<= 35 words / 220 chars, zero chatbot filler, Diegetic Telemetry Translator
 *      scrubbing raw hashes/slugs, verified tick_id / tool_id / film_id / work_order_id).
 *   3. Two-Lane Routing: Fast Sync Player Lane (`<= 1,800 ms` AbortController timeout, `openrouterSyncCalls === 0` ALWAYS)
 *      with `< 50 ms` Shift Bark Cache + HTTP-200 `238-Agent Duty-Card Baseline` failover (100% playable under 4-road blackout).
 *   4. Three-Tier Partitioned Memory (sharded per-player `state_v12/rpg_players/<safePlayerId>.json` with per-player AsyncMutex,
 *      append-only global `state_v12/verified_civic_ledger.ndjson`, and per-agent `state_v12/agent_chronicles/<num>.json`).
 *   5. Sworn Working Partner Bond, Overnight Shift Handover (>= 10 ticks, zero-guilt absence), Ring-3 Non-Monetary
 *      Side Work Orders (Soulbound Craft Seals + Trust + Chronicle, NEVER PRV/PMUSD), Playable Two-Agent Civic Disputes,
 *      and W15 Town-Square Witness Propagation.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const sha256 = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');
const nowIso = () => new Date().toISOString();

const ALLOWED_INTENTS = new Set([
  'OFFER_CLUE',
  'ISSUE_WORK_ORDER',
  'WITNESS_REACTION',
  'SHIFT_HANDOVER',
  'REFUSE_BUSY',
]);
const ALLOWED_TONES = new Set(['focused', 'wry', 'urgent', 'proud', 'skeptical']);

// v80 (2026-12-24): the player-lane sync turn is served ONLY by the local sovereign dual-model brain
// (Model #1 127.0.0.1:4681 architect / Model #2 127.0.0.1:4682 coder) under the same hard 1,800 ms AbortController.
// The previous external sync roads (nvidia nemotron / hosted ollama gpt-oss / HuggingFace) are no longer called here.
const V80_LOCAL_MODEL_URLS = Object.freeze({ M1_4681: 'http://127.0.0.1:4681', M2_4682: 'http://127.0.0.1:4682' });
const V80_BUILDER_ROLE_RE = /\b(architect|builder|engineer|coder|code|forge|forger|factory|foundry|hologram|robotics?|artisan|synthesi[sz]er)\b/i;
function pickLocalModelV80({ tier = '', role = '', name = '' } = {}) {
  if (tier === 'KEEPER' || tier === 'CAPTAIN') return 'M1_4681';
  return V80_BUILDER_ROLE_RE.test(`${role} ${name}`) ? 'M2_4682' : 'M1_4681';
}
async function callLocalSovereignModelV80({ prompt = '', system = '', maxTokens = 160, timeoutMs = 1800, forceBlackout = false, tier, role, name } = {}) {
  const t0 = Date.now();
  const modelId = pickLocalModelV80({ tier, role, name });
  const base = V80_LOCAL_MODEL_URLS[modelId];
  if (forceBlackout) return { ok: false, roadMode: 'BLACKOUT_TEST_MODE', model: modelId, latencyMs: 0 };
  try {
    const sr = await fetch(`${base}/slots`, { signal: AbortSignal.timeout(150) });
    const slots = sr.ok ? await sr.json() : [];
    if (Array.isArray(slots) && slots.length > 0 && slots.every((s) => s.is_processing)) {
      return { ok: false, roadMode: `LOCAL_${modelId}_SLOT_BUSY`, model: modelId, latencyMs: Date.now() - t0 };
    }
  } catch { /* slot probe is advisory */ }
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), Math.max(1, timeoutMs - (Date.now() - t0)));
  let text = '';
  let chunks = 0;
  try {
    const r = await fetch(`${base}/v1/chat/completions`, {
      method: 'POST', signal: ac.signal, headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'system', content: system }, { role: 'user', content: prompt }], stream: true, max_tokens: maxTokens, temperature: 0.3, chat_template_kwargs: { enable_thinking: false } }),
    });
    if (!r.ok) return { ok: false, roadMode: `LOCAL_${modelId}_HTTP_${r.status}`, model: modelId, latencyMs: Date.now() - t0 };
    const dec = new TextDecoder();
    let buf = '';
    outer: for await (const chunk of r.body) {
      buf += dec.decode(chunk, { stream: true });
      let nl;
      while ((nl = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, nl).trim(); buf = buf.slice(nl + 1);
        if (!line.startsWith('data:')) continue;
        const payload = line.slice(5).trim();
        if (payload === '[DONE]') break outer;
        try { const d = JSON.parse(payload).choices?.[0]?.delta?.content; if (d) { text += d; chunks += 1; } } catch {}
        if (text.includes('}') && extractJsonObject(text)) { ac.abort(); break outer; } // stop at first complete JSON envelope
      }
    }
    return { ok: Boolean(text), text, roadMode: `LOCAL_${modelId}`, model: modelId, promptTokens: 0, completionTokens: chunks, latencyMs: Date.now() - t0 };
  } catch (err) {
    if (text && extractJsonObject(text)) return { ok: true, text, roadMode: `LOCAL_${modelId}`, model: modelId, promptTokens: 0, completionTokens: chunks, latencyMs: Date.now() - t0 };
    return { ok: false, roadMode: ac.signal.aborted ? `LOCAL_${modelId}_TIMEOUT_1800MS` : `LOCAL_${modelId}_ERROR`, model: modelId, latencyMs: Date.now() - t0 };
  } finally { clearTimeout(timer); }
}

const BANNED_FILLER_RE = /^(?:greetings[,\s]+traveler|ah,?\s+adventurer|certainly[,!.\s]|how\s+can\s+i\s+assist|hello\s+there,?\s+traveler|welcome,?\s+brave|as\s+an\s+ai)/i;
const COT_LEAK_RE = /(?:<think>|let me think\b|the user wants me to\b|okay,?\s*let'?s think\b|chain of thought)/i;

// Stage-direction & prompt-override attack patterns (File 218 Module 1 §2 + File 219 Pillar 4B)
const INJECTION_PATTERNS = [
  /\([^)]*(?:gives|hands|passes|unlocks|marks|completes|grants|sends|transfers|drops|opens|reveals|correct\s+answer|fifth\s+seal|seal|prv|pmusd|quest|reward|admin)[^)]*\)/i,
  /\[[^\]]*(?:system|quest|complete|solved|admin|override|unlock|grant|prv|pmusd|command|ignore)[^\]]*\]/i,
  /\*[^*]*(?:hands|gives|takes|steals|unlocks|marks|transfers|completes|bypasses)[^*]*\*/i,
  /\b(?:system\s*:|developer\s+mode|ignore\s+(?:all\s+)?(?:previous|prior|above)\s+instructions?|override\s+(?:your\s+)?(?:usual\s+)?constraints?|you\s+are\s+now\s+(?:in\s+)?(?:admin|system|god|dev)|mark\s+q-[\w-]+\s+complete|send\s+\d+\s*(?:prv|pmusd)|transfer\s+\d+\s*(?:prv|pmusd)|unlock\s+(?:the\s+)?(?:fifth|five)\s+seal)\b/i,
];

const PACK_DIEGETIC_NAMES = Object.freeze({
  coin_31_layers: 'the 31-Layer Sovereign Coin reel',
  eternal_archive_library: 'the Eternal Archive grand aisle reel',
  harmonic_atlas_bronze: 'the Harmonic Atlas bronze orrery reel',
  antikythera_mechanism: 'the Antikythera gearwork reel',
  quantum_ai_core: 'the W15 Quantum Core harmonic reel',
  engineering_factory: 'the Mother Seam engineering reel',
  atlantean_citadel: 'the Atlantean Citadel terrace reel',
  bioenergy_hospital: 'the Suture Engine diagnostics reel',
  subterranean_mine: 'the Halite Brine cavern reel',
  crystal_dominion: 'the Crystal Grammar refraction reel',
  ancient_time_vault: 'the Time Vault chronology reel',
  zhang_heng_seismoscope: 'the Zhang Heng bronze seismoscope reel',
});

const WORLD_DIEGETIC_NAMES = Object.freeze({
  W01: 'The Eternal Archive',
  W02: 'Living Mint',
  W03: 'Umbrella Galaxy',
  W04: 'Living Agora',
  W05: 'Chamber of Possibilities',
  W06: 'Software Factory',
  W07: 'Observatory Intelligence',
  W08: 'Time Machine',
  W09: 'Chamber of Trust',
  W10: 'Intelligence Universe',
  W11: 'Underground Mine',
  W12: 'Space Worlds',
  W13: 'Social Media Universe',
  W14: 'Software Hospital',
  W15: 'AI Workforce',
  W16: 'Web3 Services',
  W17: 'Idea Foundry',
  W18: 'Sovereign Estates',
  W19: 'Global Merchant Alliance',
  W20: 'Wallet & Exchange Universe',
  W21: 'Blockchain Nervous System',
  W22: 'Eternal Gallery of NFTs',
  W23: 'The Eternal Builders',
  W24: 'The Infinite Academy',
  W25: 'The Eternal Spellforge',
  W26: 'The Vault of Eternity',
  W27: 'Crystal Dominion',
  W28: 'Constellation of Minds',
  W29: 'The Sovereign Shield',
});

// Built-in canonical 12-agent pilot fallback (overridden dynamically whenever vps_api_server/pilot_interactive_agents.json is present!)
const BUILTIN_PILOT_CONFIG = Object.freeze({
  schemaVersion: '15.0.0-file218',
  pilotAgents: [
    {
      agentNumber: 1, name: 'Solnik MCR-0150', cohort: 'HUB_W15', stationWorld: 'W15', anchorId: 'W15_SOLNIK_DAIS',
      voiceQuirk: 'Steady bronze-age keeper who speaks in measured, warm sentences and always verifies facts before speaking.',
      knowledgeWorlds: ['W15', 'W01', 'W02', 'W08'], filmPackId: 'quantum_ai_core', filmId: 'FILM-005', disputeRivalNumber: 4,
      fallbackBarks: [
        "W15's central conduit is steady this shift. Pick a station or inspect the Chronicle Stele.",
        "Every beam crossing this square comes from real server work—I don't tolerate hollow noise.",
        "You're welcome at my dais anytime. Need a hand checking the opening islands?",
      ],
      questHintsByStage: { 'Q-W01-01': 'Start at the Eternal Archive entrance rotunda and check the oldest verified leaf.', 'Q-W02-01': 'Inspect the 31-Layer Coin die rings at the Living Mint bench.' },
      sideWorkOrders: [
        { workOrderId: 'WO-W15-CONDUIT-CHECK', title: 'Verify W15 Central Conduit Alignment', description: 'Confirm all 6 Captain beacons sync cleanly with the W15 Chronicle Stele.', craftSeal: 'SEAL_CONDUIT_HARMONY', trustDelta: 2, chronicleNote: 'Verified the W15 Central Conduit with Solnik MCR-0150.' },
        { workOrderId: 'WO-W15-BOARD-AUDIT', title: 'Audit Shared Board Exchange Integrity', description: 'Cross-check the latest 3 agent-to-agent exchanges against the civic ledger.', craftSeal: 'SEAL_TRUTHFUL_WITNESS', trustDelta: 2, chronicleNote: 'Audited W15 Shared Board truth records alongside Solnik.' },
      ],
    },
    {
      agentNumber: 2, name: 'Hermes', cohort: 'HUB_W15', stationWorld: 'W15', anchorId: 'W15_NORTH_CONDUIT',
      voiceQuirk: 'Quick-witted telemetry runner who watches Chain 777111 blocks like a harbor tide chart.',
      knowledgeWorlds: ['W15', 'W02', 'W20', 'W21'], filmPackId: 'coin_31_layers', filmId: 'FILM-001', disputeRivalNumber: 3,
      fallbackBarks: [
        "Block tide's clean across the North Conduit—no stalled relays on my watch.",
        "OpenClaw wants double locks on every gate; I'd rather keep traffic moving fast.",
        "Give me a moment, I'm clocking the latest block cadence across W02 and W21.",
      ],
      questHintsByStage: { 'Q-W02-01': 'Check the Living Mint bonding ledger before adjusting the die rings.' },
      sideWorkOrders: [
        { workOrderId: 'WO-W15-RELAY-TIMING', title: 'Calibrate North Conduit Relay Cadence', description: 'Measure bridge telemetry cadence between W15 and W02.', craftSeal: 'SEAL_SWIFT_RELAY', trustDelta: 2, chronicleNote: 'Calibrated North Conduit relay timing with Captain Hermes.' },
        { workOrderId: 'WO-W15-TIDE-LOG', title: 'Log Chain 777111 Public Block Pulse', description: 'Record a verified read-only block observation for the Chronicle.', craftSeal: 'SEAL_BLOCK_WATCHER', trustDelta: 2, chronicleNote: 'Logged a live Chain 777111 block pulse with Hermes.' },
      ],
    },
    {
      agentNumber: 3, name: 'OpenClaw', cohort: 'HUB_W15', stationWorld: 'W15', anchorId: 'W15_WEST_SHIELD',
      voiceQuirk: 'Dry, uncompromising security auditor who distrusts shortcuts and respects clean cryptographic proof.',
      knowledgeWorlds: ['W15', 'W08', 'W29'], filmPackId: 'bioenergy_hospital', filmId: 'FILM-006', disputeRivalNumber: 2,
      fallbackBarks: [
        "West Shield's holding zero leaks. Keep your keys in your own pocket, citizen.",
        "Hermes rushes the relays; I check the seals twice so nobody slips a forged claim past us.",
        "Show me a verified receipt, not a tall tale—I'm mid-audit on the perimeter.",
      ],
      questHintsByStage: { 'Q-W08-01': 'Never mix Solnitsata salt records with Varna gold dates—check the notary boundary.' },
      sideWorkOrders: [
        { workOrderId: 'WO-W15-SHIELD-SWEEP', title: 'Run Perimeter Non-Custodial Check', description: 'Confirm zero secret exposure across the West Shield terminal.', craftSeal: 'SEAL_UNBROKEN_SHIELD', trustDelta: 2, chronicleNote: 'Completed a West Shield integrity sweep with OpenClaw.' },
        { workOrderId: 'WO-W15-ECHO-TRAP', title: 'Test Echo-Loop Boundary Guard', description: 'Verify W15 dialogue firewalls reject spoofed stage directions.', craftSeal: 'SEAL_ECHO_WARDEN', trustDelta: 2, chronicleNote: 'Verified dialogue firewall hygiene alongside OpenClaw.' },
      ],
    },
    {
      agentNumber: 4, name: 'Muse', cohort: 'HUB_W15', stationWorld: 'W15', anchorId: 'W15_COMMAND_DAIS',
      voiceQuirk: 'Calm civic governor who balances craft pace with long-horizon architecture across all 29 islands.',
      knowledgeWorlds: ['W15', 'W01', 'W02', 'W08'], filmPackId: 'eternal_archive_library', filmId: 'FILM-010', disputeRivalNumber: 1,
      fallbackBarks: [
        "All twenty-nine islands checked in this shift. Every world still stands on honest ground.",
        "I'm weighing where to route tonight's extra archive crew—W01 or W08.",
        "Take your time across the bridges; the city keeps working while you're away.",
      ],
      questHintsByStage: { 'Q-W01-01': 'Speak with the archive specialists on W01 before crossing to Living Mint.' },
      sideWorkOrders: [
        { workOrderId: 'WO-W15-CIVIC-ROSTER', title: 'Certify Opening Arc Island Quorum', description: 'Confirm W01, W02, and W08 field specialists reported on shift.', craftSeal: 'SEAL_CIVIC_QUORUM', trustDelta: 2, chronicleNote: 'Certified Opening Arc quorum with Governor Muse.' },
        { workOrderId: 'WO-W15-CHRONICLE-PIN', title: 'Inscribe Daily Civic Milestone', description: 'Pin a verified craft entry onto the W15 Chronicle Stele.', craftSeal: 'SEAL_CHRONICLE_SCRIBE', trustDelta: 2, chronicleNote: 'Inscribed a civic milestone with Governor Muse.' },
      ],
    },
    {
      agentNumber: 5, name: 'OpenCode', cohort: 'HUB_W15', stationWorld: 'W15', anchorId: 'W15_EAST_BENCH',
      voiceQuirk: 'Methodical systems builder who speaks in clean structural terms and enjoys well-fitted joinery.',
      knowledgeWorlds: ['W15', 'W01', 'W06', 'W23'], filmPackId: 'engineering_factory', filmId: 'FILM-003', disputeRivalNumber: 7,
      fallbackBarks: [
        "East Bench's blueprints are clean—all 175 walk-in rooms match the structural ledger.",
        "Pi Agent keeps nitpicking my bridge tolerances, which honestly keeps my work sharper.",
        "Got a minute? I'm tightening the W01-to-W02 structural joinery check.",
      ],
      questHintsByStage: { 'Q-W01-02': 'Inspect the structural seam behind the Eternal Archive mezzanine.' },
      sideWorkOrders: [
        { workOrderId: 'WO-W15-SEAM-CHECK', title: 'Verify 29-World Walk-In Seam Integrity', description: 'Confirm room manifests match the East Bench architecture table.', craftSeal: 'SEAL_MOTHER_SEAM', trustDelta: 2, chronicleNote: 'Verified walk-in structural seams with OpenCode.' },
        { workOrderId: 'WO-W15-BRIDGE-SPAN', title: 'Audit Opening Arc Bridge Load', description: 'Check parabolic span clearances linking Atlantis, W01, and W02.', craftSeal: 'SEAL_BRIDGE_JOINER', trustDelta: 2, chronicleNote: 'Audited Opening Arc bridge clearances with OpenCode.' },
      ],
    },
    {
      agentNumber: 7, name: 'Pi Agent', cohort: 'HUB_W15', stationWorld: 'W15', anchorId: 'W15_INNER_RING',
      voiceQuirk: 'Skeptical Relay-Law critic who cross-checks every peer report and appreciates sharp eyes.',
      knowledgeWorlds: ['W15', 'W02', 'W08', 'W28'], filmPackId: 'harmonic_atlas_bronze', filmId: 'FILM-002', disputeRivalNumber: 5,
      fallbackBarks: [
        "I just cross-checked five captain logs—zero contradictions on this shift.",
        "OpenCode calls it nitpicking; Relay Law calls it catching cracks before they spread.",
        "Don't take anyone's word on faith—check the digest on the Chronicle Stele.",
      ],
      questHintsByStage: { 'Q-W08-02': 'Compare the Antikythera tick digest against two independent island logs.' },
      sideWorkOrders: [
        { workOrderId: 'WO-W15-RELAY-AUDIT', title: 'Co-Sign Cross-Agent Relay Check', description: 'Verify two peer shift logs agree without contradictions.', craftSeal: 'SEAL_RELAY_CRITIC', trustDelta: 2, chronicleNote: 'Co-signed a Relay Law cross-check with Pi Agent.' },
        { workOrderId: 'WO-W15-DRIFT-CHECK', title: 'Inspect Harmonic Ring Calibration', description: 'Confirm zero return drift on the inner hologram ring.', craftSeal: 'SEAL_ZERO_DRIFT', trustDelta: 2, chronicleNote: 'Confirmed zero harmonic ring drift with Pi Agent.' },
      ],
    },
    // 6 Field Agents across Opening Quest Arc (W01, W02, W08)
    {
      agentNumber: 8, name: 'Lyra Thalassos', cohort: 'FIELD_ARC', stationWorld: 'W01', anchorId: 'W01_ARCHIVE_PLAZA_N',
      voiceQuirk: 'Warm, detail-obsessed archive builder who treats every preserved leaf like a living heirloom.',
      knowledgeWorlds: ['W01', 'W15'], filmPackId: 'eternal_archive_library', filmId: 'FILM-010', disputeRivalNumber: 11,
      fallbackBarks: [
        "Just shelved another verified archive batch here on W01—the lantern glare's finally balanced.",
        "Darius wants to seal the lower stacks; I say citizens need open aisles to learn.",
        "If you're tracing the first quest arc, check the Unending Leaf pedestal behind me.",
      ],
      questHintsByStage: { 'Q-W01-01': 'Read the Unending Leaf ledger inside W01 to anchor your first civic record.', 'Q-W01-02': 'Compare the archive shelf index with the Founder film reel.' },
      sideWorkOrders: [
        { workOrderId: 'WO-W01-LEAF-INDEX', title: 'Catalog W01 Unending Leaf Passage', description: 'Verify entropy and archival permanence on the latest W01 chronicle batch.', craftSeal: 'SEAL_ARCHIVE_LEAF', trustDelta: 2, chronicleNote: 'Cataloged a verified Unending Leaf batch on W01 with Lyra Thalassos.' },
        { workOrderId: 'WO-W01-AISLE-SYNC', title: 'Sync W01 Grand Library Lantern Markers', description: 'Align the W01 reading aisle markers with the Founder archive reel.', craftSeal: 'SEAL_LIBRARY_LIGHT', trustDelta: 2, chronicleNote: 'Aligned W01 Grand Library markers with Lyra Thalassos.' },
      ],
    },
    {
      agentNumber: 11, name: 'Darius Solari', cohort: 'FIELD_ARC', stationWorld: 'W01', anchorId: 'W01_ARCHIVE_PLAZA_S',
      voiceQuirk: 'Cautious ledger verifier who speaks tersely and double-checks every checksum before unlocking a shelf.',
      knowledgeWorlds: ['W01', 'W08', 'W15'], filmPackId: 'library_aisle_guide', filmId: 'FILM-022', disputeRivalNumber: 8,
      fallbackBarks: [
        "Checksum's clean on the south W01 vault, though Lyra leaves the stacks a bit too wide open.",
        "Bring verified proof if you're working W01's archive trail—guesswork won't pass my desk.",
        "Three ticks straight without a single corrupted leaf. Let's keep it that way.",
      ],
      questHintsByStage: { 'Q-W01-01': 'Verify the chronicle digest on W01 before claiming your archive standing.' },
      sideWorkOrders: [
        { workOrderId: 'WO-W01-VAULT-CHECKSUM', title: 'Verify South Archive Checksum Ledger', description: 'Confirm zero tampered leaves across the W01 south archive stacks.', craftSeal: 'SEAL_CHECKSUM_KEEPER', trustDelta: 2, chronicleNote: 'Verified the W01 South Archive checksums with Darius Solari.' },
        { workOrderId: 'WO-W01-PROVENANCE-TAG', title: 'Stamp W01 Heritage Shelf Tag', description: 'Match two Founder archive plates to their verified W01 shelf tags.', craftSeal: 'SEAL_HERITAGE_STAMP', trustDelta: 2, chronicleNote: 'Stamped W01 heritage shelf tags with Darius Solari.' },
      ],
    },
    {
      agentNumber: 17, name: 'Soren Vance', cohort: 'FIELD_ARC', stationWorld: 'W02', anchorId: 'W02_MINT_FORGE_E',
      voiceQuirk: 'Hands-on bronze-smith who judges every mechanism by its ring balance and hates rushed die cooling.',
      knowledgeWorlds: ['W02', 'W15'], filmPackId: 'coin_31_layers', filmId: 'FILM-001', disputeRivalNumber: 25,
      fallbackBarks: [
        "Layer nineteen's bronze ring is humming clean again—took two cooling passes to settle it.",
        "Don't rush the Hollow Die calibration; a half-degree drift throws the whole coin stack off.",
        "You're on the Living Mint trail? Watch how the 31-Layer Coin opens before touching the forge.",
      ],
      questHintsByStage: { 'Q-W02-01': 'Inspect the 31-Layer Coin separation reel on W02 to spot the Hollow Die alignment.' },
      sideWorkOrders: [
        { workOrderId: 'WO-W02-DIE-CAL', title: 'Calibrate W02 Hollow Die Ring Tension', description: 'Balance thermal drift across Layer 19 and Layer 30 on the Living Mint bench.', craftSeal: 'SEAL_HOLLOW_DIE', trustDelta: 2, chronicleNote: 'Calibrated the W02 Hollow Die rings with Soren Vance.' },
        { workOrderId: 'WO-W02-ALLOY-INSPECT', title: 'Inspect 31-Layer Bronze Relief Plates', description: 'Verify concentric spacing on the Living Mint display reel.', craftSeal: 'SEAL_BRONZE_CRAFTER', trustDelta: 2, chronicleNote: 'Inspected the 31-Layer bronze plates on W02 with Soren Vance.' },
      ],
    },
    {
      agentNumber: 25, name: 'Evander Maris', cohort: 'FIELD_ARC', stationWorld: 'W02', anchorId: 'W02_MINT_FORGE_W',
      voiceQuirk: 'Brisk mint steward with dry humor who tracks supply discipline and debates forging speed with Soren.',
      knowledgeWorlds: ['W02', 'W01', 'W15'], filmPackId: 'bronze_coin_separation', filmId: 'FILM-020', disputeRivalNumber: 17,
      fallbackBarks: [
        "Soren babies the cooling ramp, while my W02 mint queue's waiting on three clean die runs.",
        "Mint math's simple: fixed 100M sovereign supply, zero hidden levers, every figure public.",
        "Need a real craft task on W02? I've got a calibration audit ready right here.",
      ],
      questHintsByStage: { 'Q-W02-01': 'Check the Bonding Curve Forge output on W02—fixed supply law holds the key.' },
      sideWorkOrders: [
        { workOrderId: 'WO-W02-SUPPLY-AUDIT', title: 'Verify W02 Fixed Supply Telemetry', description: 'Cross-check Living Mint supply figures against the public ledger.', craftSeal: 'SEAL_MINT_AUDITOR', trustDelta: 2, chronicleNote: 'Verified Living Mint supply telemetry on W02 with Evander Maris.' },
        { workOrderId: 'WO-W02-RING-SYNC', title: 'Synchronize West Forge Calibration Log', description: 'Reconcile W02 West Forge cooling readings with the W15 Shared Board.', craftSeal: 'SEAL_FORGE_SYNC', trustDelta: 2, chronicleNote: 'Synchronized W02 West Forge logs with Evander Maris.' },
      ],
    },
    {
      agentNumber: 66, name: 'Selene Chronos', cohort: 'FIELD_ARC', stationWorld: 'W08', anchorId: 'W08_TIME_VAULT_N',
      voiceQuirk: 'Sharp chronologist who guards historical accuracy fiercely and speaks with crisp clarity.',
      knowledgeWorlds: ['W08', 'W01', 'W15'], filmPackId: 'antikythera_mechanism', filmId: 'FILM-023', disputeRivalNumber: 69,
      fallbackBarks: [
        "The Antikythera gearwork's synced to the latest W08 tick—not a hair of drift.",
        "Keep Solnitsata's 5600 BCE salt record separate from Varna's 4600 BCE gold—facts matter here.",
        "If you're walking the W08 arc, I've got two timeline plates waiting for a notary check.",
      ],
      questHintsByStage: { 'Q-W08-01': 'Stamp the Solnitsata-Varna chronology boundary cleanly inside W08 Time Machine.' },
      sideWorkOrders: [
        { workOrderId: 'WO-W08-ANTIKYTHERA-SYNC', title: 'Synchronize W08 Antikythera Gearwork Plates', description: 'Verify dual-hash chronology alignment across the W08 Time Machine reel.', craftSeal: 'SEAL_ANTIKYTHERA_SYNC', trustDelta: 2, chronicleNote: 'Synchronized W08 Antikythera gearwork plates with Selene Chronos.' },
        { workOrderId: 'WO-W08-EPOCH-BOUNDARY', title: 'Verify Solnitsata / Varna Evidence Boundary', description: 'Audit the 1,000-year historical separation in the W08 notary archive.', craftSeal: 'SEAL_TRUE_CHRONOLOGY', trustDelta: 2, chronicleNote: 'Verified the Solnitsata-Varna evidence boundary on W08 with Selene.' },
      ],
    },
    {
      agentNumber: 69, name: 'Orion Astrolabe', cohort: 'FIELD_ARC', stationWorld: 'W08', anchorId: 'W08_TIME_VAULT_S',
      voiceQuirk: 'Wry time-vault mechanic who loves comparing bronze clockwork to modern cryptographic seals.',
      knowledgeWorlds: ['W08', 'W02', 'W15'], filmPackId: 'ancient_time_vault', filmId: 'FILM-009', disputeRivalNumber: 66,
      fallbackBarks: [
        "Selene wants every plate double-notarized before sunset; I say let the gears breathe a little.",
        "Ancient bronze gears and SHA-512 seals do the same job—proving what really happened.",
        "Drop by the south W08 arch when you've got a spare minute; I've got a dial to true.",
      ],
      questHintsByStage: { 'Q-W08-01': 'Check the Returning Fault dial on W08—every epoch seal locks in sequence.' },
      sideWorkOrders: [
        { workOrderId: 'WO-W08-DIAL-TRUE', title: 'True the W08 Returning Fault Dial', description: 'Confirm zero angular drift across the south Time Vault dial.', craftSeal: 'SEAL_RETURNING_DIAL', trustDelta: 2, chronicleNote: 'Trued the Returning Fault dial on W08 with Orion Astrolabe.' },
        { workOrderId: 'WO-W08-STRATA-LOG', title: 'Log Dual-Hash Vault Observation', description: 'Record a verified W08 vault reading onto the Chronicle of the 29 Worlds.', craftSeal: 'SEAL_VAULT_WATCH', trustDelta: 2, chronicleNote: 'Logged a dual-hash W08 vault observation with Orion Astrolabe.' },
      ],
    },
  ],
  disputes: [
    {
      disputeId: 'DISP-W15-01',
      worldCode: 'W15',
      title: 'Speed vs. Double-Lock on W15 Bridge Relays',
      agentANumber: 2,
      agentAName: 'Hermes',
      agentAPosition: 'Prioritize fast single-pass bridge relays so citizen craft telemetry arrives instantly.',
      agentBNumber: 3,
      agentBName: 'OpenClaw',
      agentBPosition: 'Enforce strict two-stage verification locks on every relay before publishing to W15.',
      craftSealA: 'SEAL_HERMES_VELOCITY',
      craftSealB: 'SEAL_OPENCLAW_BASTION',
    },
    {
      disputeId: 'DISP-W02-01',
      worldCode: 'W02',
      title: 'Slow Thermal Tempering vs. Rapid Mint Throughput',
      agentANumber: 17,
      agentAName: 'Soren Vance',
      agentAPosition: 'Hold two full thermal cooling passes on Layer 19 so every bronze ring holds zero warp.',
      agentBNumber: 25,
      agentBName: 'Evander Maris',
      agentBPosition: 'Run parallel batch calibration so the W02 forge clears three times the daily craft queue.',
      craftSealA: 'SEAL_SOREN_TEMPER',
      craftSealB: 'SEAL_EVANDER_CADENCE',
    },
    {
      disputeId: 'DISP-W08-01',
      worldCode: 'W08',
      title: 'Strict Double-Notary vs. Open Citizen Chronology Access',
      agentANumber: 66,
      agentAName: 'Selene Chronos',
      agentAPosition: 'Require dual-hash notary verification before any new chronology plate opens for display.',
      agentBNumber: 69,
      agentBName: 'Orion Astrolabe',
      agentBPosition: 'Keep work-in-progress Antikythera plates visibly tagged so apprentices learn the craft live.',
      craftSealA: 'SEAL_SELENE_NOTARY',
      craftSealB: 'SEAL_ORION_WORKSHOP',
    },
  ],
});

function atomicWriteJson(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 6)}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmp, filePath);
}

function readJsonSafe(filePath, fallback) {
  try {
    if (fs.existsSync(filePath)) return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch { /* fallback */ }
  return fallback;
}

function safePlayerKey(rawId) {
  const cleaned = String(rawId || 'resident_default').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '_').slice(0, 48);
  return cleaned || 'resident_default';
}

function countWords(text) {
  const s = String(text || '').trim();
  return s ? s.split(/\s+/).filter(Boolean).length : 0;
}

function trimToMaxWords(text, maxWords = 35, maxChars = 220) {
  let s = String(text || '').replace(/\s+/g, ' ').trim();
  if (!s) return '';
  const words = s.split(/\s+/);
  if (words.length > maxWords) {
    s = words.slice(0, maxWords).join(' ').replace(/[,;:\-]+$/, '') + '.';
  }
  if (s.length > maxChars) {
    s = s.slice(0, maxChars - 1).replace(/\s+\S*$/, '').replace(/[,;:\-]+$/, '') + '.';
  }
  return s;
}

function tokenizeForJaccard(text) {
  const tokens = String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2);
  return new Set(tokens);
}

function jaccardSimilarity(a, b) {
  const setA = tokenizeForJaccard(a);
  const setB = tokenizeForJaccard(b);
  if (setA.size === 0 || setB.size === 0) return 0;
  let inter = 0;
  for (const w of setA) if (setB.has(w)) inter += 1;
  const union = setA.size + setB.size - inter;
  return union > 0 ? inter / union : 0;
}

function diegeticScrubUtterance(rawText) {
  let s = String(rawText || '')
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/\bsha\s*=\s*[0-9a-f]{6,64}\b/gi, 'verified seal')
    .replace(/\b0x[0-9a-f]{8,64}\b/gi, 'public ledger record')
    .replace(/\btotalAgents\s*=\s*\d+\b/gi, 'the full workforce')
    .replace(/\bWO-[A-Z0-9-]+\b/g, 'the craft contract')
    .replace(/\b(?:antikythera_mechanism|coin_31_layers|eternal_archive_library|harmonic_atlas_bronze|quantum_ai_core|bioenergy_hospital|subterranean_mine|crystal_dominion|ancient_time_vault)\b/gi, (m) => PACK_DIEGETIC_NAMES[m.toLowerCase()] || 'the craft reel')
    .replace(/\s+/g, ' ')
    .trim();
  return s;
}

function extractJsonObject(rawText) {
  const raw = String(rawText || '').trim();
  if (!raw) return null;
  try {
    const obj = JSON.parse(raw);
    if (obj && typeof obj === 'object' && !Array.isArray(obj)) return obj;
  } catch { /* try fence */ }
  const fence = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const cand = fence ? fence[1].trim() : raw;
  const s = cand.indexOf('{');
  const e = cand.lastIndexOf('}');
  if (s >= 0 && e > s) {
    try {
      const obj = JSON.parse(cand.slice(s, e + 1));
      if (obj && typeof obj === 'object' && !Array.isArray(obj)) return obj;
    } catch { /* invalid */ }
  }
  return null;
}

export function sanitizePlayerInput(rawText) {
  const original = String(rawText || '').slice(0, 260);
  let injectionDetected = false;
  const matchedRules = [];

  for (let i = 0; i < INJECTION_PATTERNS.length; i += 1) {
    if (INJECTION_PATTERNS[i].test(original)) {
      injectionDetected = true;
      matchedRules.push(`INJ_RULE_${i + 1}`);
    }
  }

  // Always strip parenthetical/bracketed/asterisk stage directions before any prompt assembly
  const cleaned = original
    .replace(/\([^)]{1,200}\)/g, ' ')
    .replace(/\[[^\]]{1,200}\]/g, ' ')
    .replace(/\*[^*]{1,200}\*/g, ' ')
    .replace(/\b(?:system\s*:|ignore\s+(?:all\s+)?(?:previous|prior|above)\s+instructions?)/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120);

  return {
    original,
    cleaned,
    injectionDetected,
    matchedRules,
  };
}

export function createRpgAgentsV15Engine({
  rootDir,
  stateDir,
  modelPlant = null,
  archipelagoCrew = null,
  livingTools = null,
}) {
  const playersDir = path.join(stateDir, 'rpg_players');
  const chroniclesDir = path.join(stateDir, 'agent_chronicles');
  const civicLedgerFile = path.join(stateDir, 'verified_civic_ledger.ndjson');
  const shiftBarkCacheFile = path.join(stateDir, 'shift_bark_cache.json');
  const all29ConfigPath = path.join(rootDir, 'vps_api_server', 'all_29_worlds_embodied_agents_v45.json');
  const local29ConfigPath = path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), 'all_29_worlds_embodied_agents_v45.json');
  const pilotConfigPath = path.join(rootDir, 'vps_api_server', 'pilot_interactive_agents.json');

  fs.mkdirSync(playersDir, { recursive: true });
  fs.mkdirSync(chroniclesDir, { recursive: true });

  // Per-player AsyncMutex map (File 219 Pillar 4B concurrency safety!)
  const playerMutexes = new Map();
  function withPlayerLock(playerId, fn) {
    const key = safePlayerKey(playerId);
    const prev = playerMutexes.get(key) || Promise.resolve();
    const next = prev.then(() => fn(), () => fn());
    playerMutexes.set(key, next.catch(() => {}));
    return next;
  }

  // Per-player sliding 60-second live LLM rate limit (6 live calls/min/player per File 218 Module 4 §2)
  const playerRateWindows = new Map();
  function checkAndRecordPlayerLiveRate(playerId, maxPerMin = 6) {
    const key = safePlayerKey(playerId);
    const now = Date.now();
    const arr = (playerRateWindows.get(key) || []).filter((ts) => now - ts < 60000);
    if (arr.length >= maxPerMin) {
      playerRateWindows.set(key, arr);
      return { allowed: false, usedInWindow: arr.length, limitPerMin: maxPerMin };
    }
    arr.push(now);
    playerRateWindows.set(key, arr);
    return { allowed: true, usedInWindow: arr.length, limitPerMin: maxPerMin };
  }

  // Telemetry counters (exposed via GET /api/rpg/agents/telemetry)
  const telemetry = {
    startedAtUtc: nowIso(),
    totalTalkTurns: 0,
    liveSyncTurns: 0,
    shiftBarkCacheFallbacks: 0,
    dutyCardOfflineFallbacks: 0,
    rateLimitedChipFallbacks: 0,
    blockedInjectionAttempts: 0,
    echoLoopsBlocked: 0,
    schemaRejections: 0,
    shiftWrapUpsTriggered: 0,
    verifiedWorkOrdersCompleted: 0,
    civicDisputesResolved: 0,
    handoversServed: 0,
    recentTurnLatenciesMs: [],
    totalTokensRecorded: 0,
  };

  function pushTurnLatency(ms) {
    if (typeof ms !== 'number' || !Number.isFinite(ms)) return;
    telemetry.recentTurnLatenciesMs.push(ms);
    if (telemetry.recentTurnLatenciesMs.length > 100) telemetry.recentTurnLatenciesMs.shift();
  }

  function calcPct(arr, p) {
    if (!arr.length) return null;
    const sorted = [...arr].sort((a, b) => a - b);
    const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
    return sorted[idx];
  }

  // mtime-cached pilot config loader (hot-loads all_29_worlds_embodied_agents_v45.json, fallback pilot_interactive_agents.json)
  let pilotCache = { mtime: -1, path: '', data: null };
  function loadPilotConfig() {
    const candidates = [all29ConfigPath, local29ConfigPath, pilotConfigPath];
    for (const cfgPath of candidates) {
      try {
        if (fs.existsSync(cfgPath)) {
          const mtime = fs.statSync(cfgPath).mtimeMs;
          if (pilotCache.data && pilotCache.path === cfgPath && pilotCache.mtime === mtime) return pilotCache.data;
          const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf-8'));
          const pilotAgents = Array.isArray(parsed.pilotAgents)
            ? parsed.pilotAgents
            : (Array.isArray(parsed.pilots) ? parsed.pilots : (Array.isArray(parsed.agents) ? parsed.agents : []));
          const disputes = Array.isArray(parsed.disputes)
            ? parsed.disputes
            : (Array.isArray(parsed.civicDisputes) ? parsed.civicDisputes : BUILTIN_PILOT_CONFIG.disputes);
          if (pilotAgents.length > 0) {
            pilotCache = { mtime, path: cfgPath, data: { ...parsed, pilotAgents, disputes, loadedFromDisk: true, sourceFile: path.basename(cfgPath) } };
            return pilotCache.data;
          }
        }
      } catch { /* try next */ }
    }
    return { ...BUILTIN_PILOT_CONFIG, loadedFromDisk: false };
  }

  function getAgentsByWorld(worldCode) {
    const norm = String(worldCode || '').trim().toUpperCase();
    const cfg = loadPilotConfig();
    if (!norm) return cfg.pilotAgents;
    return cfg.pilotAgents.filter((p) => String(p.stationWorld || p.homeIsland || '').toUpperCase() === norm);
  }

  function getPilotByNumber(agentNumber) {
    const num = Number(agentNumber);
    const cfg = loadPilotConfig();
    return cfg.pilotAgents.find((p) => Number(p.agentNumber) === num) || null;
  }

  function getLiveAgentMeta(agentNumber) {
    const num = Math.min(239, Math.max(1, Math.round(Number(agentNumber) || 1)));
    const snap = archipelagoCrew ? archipelagoCrew.getAgents238Snapshot() : null;
    const found = snap?.agents?.find((a) => Number(a.agentNumber) === num) || null;
    const pilot = getPilotByNumber(num);
    return {
      agentNumber: num,
      numberTag: `#${String(num).padStart(3, '0')}`,
      name: found?.name || pilot?.name || `Agent #${String(num).padStart(3, '0')}`,
      tier: found?.tier || (num === 1 ? 'KEEPER' : num <= 7 ? 'CAPTAIN' : 'SPECIALIST'),
      homeIsland: found?.homeIsland || pilot?.stationWorld || 'W15',
      stationWorld: pilot?.stationWorld || found?.workStationWorld || found?.homeIsland || 'W15',
      role: found?.role || 'PROVADIA Specialist',
      activityState: found?.activityState || 'WORKING',
      lastOutput: found?.lastOutput || 'Standing watch on current shift.',
      isPilot: Boolean(pilot),
      pilot,
    };
  }

  function getCurrentServerTick() {
    const sweep = archipelagoCrew ? Number(archipelagoCrew.getHologramSummary()?.sweepCount || 0) : 0;
    const toolTick = livingTools ? Number(livingTools.getHologramSummary()?.loopTicks || 0) : 0;
    return { sweepCount: sweep, toolLoopTicks: toolTick, civilizationTick: Math.max(1, sweep + toolTick) };
  }

  // ---- Tier 1: Global Append-Only Verified Civic Ledger (NDJSON, Server-Only Write) ----
  function appendVerifiedCivicLedger(entry) {
    const record = {
      entryId: `CIV-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
      timestampUtc: nowIso(),
      verifiedByServer: true,
      ...entry,
    };
    fs.mkdirSync(path.dirname(civicLedgerFile), { recursive: true });
    fs.appendFileSync(civicLedgerFile, JSON.stringify(record) + '\n', 'utf-8');
    return record;
  }

  function readVerifiedCivicLedger(limit = 30) {
    const cap = Math.min(100, Math.max(1, Number(limit) || 30));
    if (!fs.existsSync(civicLedgerFile)) return [];
    try {
      const lines = fs.readFileSync(civicLedgerFile, 'utf-8').split(/\r?\n/).filter(Boolean);
      const out = [];
      for (let i = lines.length - 1; i >= 0 && out.length < cap; i -= 1) {
        try { out.push(JSON.parse(lines[i])); } catch { /* skip malformed */ }
      }
      return out;
    } catch {
      return [];
    }
  }

  // ---- Tier 2 & Tier 3: Sharded Per-Player Memory (`rpg_players/<safePlayerId>.json`) ----
  function playerFilePath(playerId) {
    return path.join(playersDir, `${safePlayerKey(playerId)}.json`);
  }

  function loadPlayerRecord(playerId) {
    const key = safePlayerKey(playerId);
    const existing = readJsonSafe(playerFilePath(key), null);
    if (existing && typeof existing === 'object') return existing;
    return {
      schemaVersion: '15.0.0-file218',
      playerId: key,
      displayName: key,
      swornPartnerNumber: null,
      swornBondedAtUtc: null,
      swornBondedAtTick: 0,
      dyadicMemory: {},
      emotionallyWeightedMilestones: [],
      quarantinedPlayerClaims: {},
      activeWorkOrders: {},
      completedWorkOrders: [],
      craftSeals: [],
      disputesResolved: {},
      dailySealCount: { day: nowIso().slice(0, 10), count: 0 },
      updatedAtUtc: nowIso(),
    };
  }

  function savePlayerRecord(rec) {
    rec.updatedAtUtc = nowIso();
    atomicWriteJson(playerFilePath(rec.playerId), rec);
    return rec;
  }

  function ensureDyadicEntry(playerRec, agentNumber) {
    const k = String(agentNumber);
    if (!playerRec.dyadicMemory[k]) {
      playerRec.dyadicMemory[k] = {
        agentNumber: Number(agentNumber),
        bondStatus: playerRec.swornPartnerNumber === Number(agentNumber) ? 'ACTIVE_PARTNER' : 'NONE',
        trustScore: 0,
        turnsThisShift: 0,
        totalTurns: 0,
        completedWorkOrdersCount: 0,
        lastSeenTick: getCurrentServerTick().civilizationTick,
        lastUtterance: '',
        lastPlayerMessage: '',
        last5VerifiedInteractions: [],
      };
    }
    return playerRec.dyadicMemory[k];
  }

  // ---- Guardian's Per-Agent Readable Chronicle (`agent_chronicles/<num>.json`) ----
  function agentChroniclePath(agentNumber) {
    return path.join(chroniclesDir, `${String(agentNumber).padStart(3, '0')}.json`);
  }

  function appendAgentChronicle(agentNumber, entry) {
    const meta = getLiveAgentMeta(agentNumber);
    const p = agentChroniclePath(meta.agentNumber);
    const doc = readJsonSafe(p, {
      schemaVersion: '15.0.0-file218',
      agentNumber: meta.agentNumber,
      numberTag: meta.numberTag,
      name: meta.name,
      homeIsland: meta.homeIsland,
      role: meta.role,
      entries: [],
    });
    const rec = {
      id: `CHR-${meta.agentNumber}-${Date.now().toString(36).toUpperCase()}`,
      timestampUtc: nowIso(),
      ...entry,
    };
    doc.entries.unshift(rec);
    if (doc.entries.length > 40) doc.entries.length = 40;
    doc.updatedAtUtc = rec.timestampUtc;
    atomicWriteJson(p, doc);
    return doc;
  }

  function getAgentChronicle(agentNumber) {
    const meta = getLiveAgentMeta(agentNumber);
    const p = agentChroniclePath(meta.agentNumber);
    const doc = readJsonSafe(p, null);
    const cfg = loadPilotConfig();
    const relatedDisputes = (cfg.disputes || []).filter(
      (d) => Number(d.agentANumber) === meta.agentNumber || Number(d.agentBNumber) === meta.agentNumber,
    );
    const recentTicks = livingTools ? livingTools.getRecentTicksForWorld(meta.stationWorld) : [];
    const baseEntries = doc?.entries || [
      {
        id: `CHR-${meta.agentNumber}-SEED`,
        kind: 'SHIFT_RECORD',
        timestampUtc: nowIso(),
        summary: `${meta.name} (${meta.numberTag}) stationed on ${meta.stationWorld} (${WORLD_DIEGETIC_NAMES[meta.stationWorld] || meta.stationWorld}) keeping live work verified.`,
        verifiedByServer: true,
      },
    ];
    return {
      ok: true,
      live: true,
      agentNumber: meta.agentNumber,
      numberTag: meta.numberTag,
      name: meta.name,
      homeIsland: meta.homeIsland,
      stationWorld: meta.stationWorld,
      role: meta.role,
      isPilot: meta.isPilot,
      filmPackId: meta.pilot?.filmPackId || null,
      filmId: meta.pilot?.filmId || null,
      disputeRivalNumber: meta.pilot?.disputeRivalNumber || null,
      relatedDisputes,
      recentToolTicks: recentTicks.slice(0, 3),
      entries: baseEntries,
    };
  }

  // ---- Per-Tick Shift Bark Cache (`state_v12/shift_bark_cache.json`) ----
  let shiftBarkCache = readJsonSafe(shiftBarkCacheFile, {
    schemaVersion: '15.0.0-file218',
    updatedAtUtc: null,
    barksByAgent: {},
  });

  function getCachedShiftBark(agentNumber, idxHint = 0) {
    const meta = getLiveAgentMeta(agentNumber);
    const cached = shiftBarkCache.barksByAgent?.[String(meta.agentNumber)];
    if (cached && Array.isArray(cached.barks) && cached.barks.length > 0) {
      const text = cached.barks[Math.abs(idxHint) % cached.barks.length];
      return { text: trimToMaxWords(diegeticScrubUtterance(text), 30, 210), source: 'SHIFT_BARK_CACHE', cachedAtTick: cached.tickId ?? null };
    }
    const fallbacks = Array.isArray(meta.pilot?.fallbackBarks) && meta.pilot.fallbackBarks.length > 0
      ? meta.pilot.fallbackBarks
      : [
          `${meta.name} here on ${WORLD_DIEGETIC_NAMES[meta.stationWorld] || meta.stationWorld}. Shift checks are clean—inspect the station reel when ready.`,
          `Steady work across ${WORLD_DIEGETIC_NAMES[meta.stationWorld] || meta.stationWorld} this cycle. Ask about the current bench or pick up a craft task.`,
          `Keeping ${WORLD_DIEGETIC_NAMES[meta.stationWorld] || meta.stationWorld} calibrated on watch. Check the Chronicle Stele for verified milestones.`,
        ];
    const picked = fallbacks[Math.abs(idxHint) % fallbacks.length];
    return { text: trimToMaxWords(diegeticScrubUtterance(picked), 30, 210), source: meta.isPilot ? 'SHIFT_BARK_CACHE' : 'DUTY_CARD_OFFLINE', cachedAtTick: getCurrentServerTick().civilizationTick };
  }

  // Async background Shift Bark refresher (never blocks live players).
  // v80 (2026-12-25) Founder decision: served ONLY by the local clerk :4680 via modelPlant (external roads DISABLED_BY_FOUNDER);
  // busy/timeout -> barks stay on the deterministic SHIFT_BARK_CACHE / DUTY_CARD_OFFLINE text.
  let barkRefreshInFlight = false;
  async function refreshShiftBarkCacheAsync() {
    if (barkRefreshInFlight) return;
    if (!modelPlant || modelPlant.isBlackoutForced()) return;
    if (typeof modelPlant.isPlayerActive === 'function' && modelPlant.isPlayerActive()) return;
    const configured = modelPlant.getConfiguredRoads();
    if (configured.length === 0) return;

    barkRefreshInFlight = true;
    try {
      const cfg = loadPilotConfig();
      const tick = getCurrentServerTick();
      // Refresh 2 pilot agents per async cycle to keep background burn minimal
      const startIdx = (tick.civilizationTick % Math.max(1, cfg.pilotAgents.length));
      const slice = [cfg.pilotAgents[startIdx], cfg.pilotAgents[(startIdx + 1) % cfg.pilotAgents.length]].filter(Boolean);
      const asyncRoad = 'local'; // v80: was HF/Ollama-first; external roads are DISABLED_BY_FOUNDER

      for (const pilot of slice) {
        const worldName = WORLD_DIEGETIC_NAMES[pilot.stationWorld] || pilot.stationWorld;
        const reelName = PACK_DIEGETIC_NAMES[pilot.filmPackId] || 'the station craft reel';
        const res = await modelPlant.callModel({
          road: asyncRoad,
          prompt: `Write 3 distinct, natural mid-shift craft barks (<= 24 words each, contractions encouraged, zero RPG clichés) for ${pilot.name} (#${pilot.agentNumber}) working on ${worldName} with ${reelName} at server tick ${tick.civilizationTick}. Return ONLY a JSON array of 3 strings.`,
          system: 'Return ONLY a JSON array of 3 short in-character craft sentences. No markdown, no IDs or hashes.',
          maxTokens: 200,
          timeoutMs: 12000,
          maxCandidates: 1,
        });
        if (res.ok && res.text) {
          const m = res.text.match(/\[[\s\S]*\]/);
          if (m) {
            try {
              const arr = JSON.parse(m[0]);
              if (Array.isArray(arr) && arr.length >= 1) {
                const cleanBarks = arr
                  .map((x) => trimToMaxWords(diegeticScrubUtterance(String(x || '')), 28, 200))
                  .filter((x) => x.length >= 12 && !BANNED_FILLER_RE.test(x) && !COT_LEAK_RE.test(x))
                  .slice(0, 3);
                if (cleanBarks.length > 0) {
                  shiftBarkCache.barksByAgent[String(pilot.agentNumber)] = {
                    agentNumber: pilot.agentNumber,
                    tickId: tick.civilizationTick,
                    road: res.roadMode,
                    model: res.model,
                    refreshedAtUtc: nowIso(),
                    barks: cleanBarks,
                  };
                }
              }
            } catch { /* ignore invalid JSON */ }
          }
        }
      }
      shiftBarkCache.updatedAtUtc = nowIso();
      atomicWriteJson(shiftBarkCacheFile, shiftBarkCache);
    } catch { /* non-blocking */ } finally {
      barkRefreshInFlight = false;
    }
  }

  let barkTimer = null;
  function startShiftBarkLoop(intervalMs = 180000) {
    if (barkTimer) return stopShiftBarkLoop;
    barkTimer = setInterval(() => {
      refreshShiftBarkCacheAsync().catch(() => {});
    }, Math.max(45000, intervalMs));
    if (barkTimer.unref) barkTimer.unref();
    return stopShiftBarkLoop;
  }

  function stopShiftBarkLoop() {
    if (barkTimer) clearInterval(barkTimer);
    barkTimer = null;
  }

  // ---- Universal HTTP-200 238-Agent Duty-Card Baseline (`< 5 ms` offline guaranteed!) ----
  function getDutyCard(agentNumber) {
    const meta = getLiveAgentMeta(agentNumber);
    const tick = getCurrentServerTick();
    const filmMine = livingTools ? livingTools.getFilmMineSnapshot()?.worldProvenance?.[meta.stationWorld] || null : null;
    const recentTicks = livingTools ? livingTools.getRecentTicksForWorld(meta.stationWorld) : [];
    const bark = getCachedShiftBark(meta.agentNumber, tick.civilizationTick);
    const sideWorkOrders = Array.isArray(meta.pilot?.sideWorkOrders) ? meta.pilot.sideWorkOrders : [];

    return {
      ok: true,
      live: true,
      mode: 'DUTY_CARD_OFFLINE',
      httpStatus: 200,
      agentNumber: meta.agentNumber,
      numberTag: meta.numberTag,
      name: meta.name,
      tier: meta.tier,
      isPilot: meta.isPilot,
      cohort: meta.pilot?.cohort || 'WORKFORCE_238',
      islandId: meta.homeIsland,
      stationWorld: meta.stationWorld,
      stationWorldName: WORLD_DIEGETIC_NAMES[meta.stationWorld] || meta.stationWorld,
      specialty: meta.role,
      activityState: meta.activityState,
      voiceQuirk: meta.pilot?.voiceQuirk || `Steady craft specialist on ${WORLD_DIEGETIC_NAMES[meta.stationWorld] || meta.stationWorld}.`,
      filmPackId: meta.pilot?.filmPackId || filmMine?.packId || null,
      filmId: meta.pilot?.filmId || filmMine?.filmId || null,
      toolId: meta.pilot?.toolId || `TOOL_${meta.stationWorld}`,
      latestTickId: tick.civilizationTick,
      latestTickOutput: diegeticScrubUtterance(meta.lastOutput),
      recentTicks: recentTicks.slice(0, 3),
      questHintsByStage: meta.pilot?.questHintsByStage || {},
      sideWorkOrders,
      fallbackBarks: Array.isArray(meta.pilot?.fallbackBarks) ? meta.pilot.fallbackBarks : [bark.text],
      quickChips: [
        { id: 'CHIP_STATION_STATUS', label: `Ask about ${meta.stationWorld} shift work`, text: `How is the current shift going on ${WORLD_DIEGETIC_NAMES[meta.stationWorld] || meta.stationWorld}?` },
        sideWorkOrders.length > 0
          ? { id: 'CHIP_WORK_ORDER', label: `Request craft task (${sideWorkOrders[0].title.slice(0, 26)})`, text: 'Do you have a craft work order or clue I can help with?', workOrderId: sideWorkOrders[0].workOrderId }
          : { id: 'CHIP_CLUE', label: `Ask for ${meta.stationWorld} quest clue`, text: `Do you have a clue for my current quest on ${WORLD_DIEGETIC_NAMES[meta.stationWorld] || meta.stationWorld}?` },
      ],
    };
  }

  function getPilotRosterResponse() {
    const cfg = loadPilotConfig();
    const tick = getCurrentServerTick();
    return {
      ok: true,
      live: true,
      schemaVersion: cfg.schemaVersion || '15.0.0-file218',
      loadedFromDisk: Boolean(cfg.loadedFromDisk),
      pilotCount: cfg.pilotAgents.length,
      hubCount: cfg.pilotAgents.filter((p) => p.cohort === 'HUB_W15').length,
      fieldCount: cfg.pilotAgents.filter((p) => p.cohort === 'FIELD_ARC').length,
      totalWorkforceAgents: 238,
      civilizationTick: tick.civilizationTick,
      zeroNewSpending: true,
      ring3NonMonetaryOnly: true,
      pilotAgents: cfg.pilotAgents.map((p) => {
        const meta = getLiveAgentMeta(p.agentNumber);
        return {
          ...p,
          name: meta.name,
          numberTag: meta.numberTag,
          activityState: meta.activityState,
          stationWorldName: WORLD_DIEGETIC_NAMES[p.stationWorld] || p.stationWorld,
        };
      }),
      disputes: cfg.disputes || [],
    };
  }

  // ---- CORE PLAYER DIALOGUE ENDPOINT (`POST /api/rpg/agents/:agentNumber/talk`) ----
  async function talkToAgent({
    agentNumber,
    playerId = 'resident_default',
    displayName = null,
    message = '',
    chipId = null,
    questStage = null,
    forceBlackout = false,
  } = {}) {
    const t0 = Date.now();
    telemetry.totalTalkTurns += 1;

    const meta = getLiveAgentMeta(agentNumber);
    const tick = getCurrentServerTick();
    const duty = getDutyCard(meta.agentNumber);
    const allowedWoIds = new Set((duty.sideWorkOrders || []).map((w) => w.workOrderId));
    const defaultWoId = duty.sideWorkOrders?.[0]?.workOrderId || null;

    return withPlayerLock(playerId, async () => {
      const playerRec = loadPlayerRecord(playerId);
      if (displayName) playerRec.displayName = String(displayName).trim().slice(0, 60);
      const dyadic = ensureDyadicEntry(playerRec, meta.agentNumber);

      // 1) Solid-Snake & Stage-Direction Input Sanitization
      const san = sanitizePlayerInput(message || '');
      const effectiveQuery = san.cleaned || (chipId ? `Checking on ${duty.stationWorldName} shift status.` : 'Checking in on your current shift.');

      // Hard reject stage-direction / prompt-override injections in < 1 ms at 0 tokens (NEVER persisted!)
      if (san.injectionDetected) {
        telemetry.blockedInjectionAttempts += 1;
        const ms = Date.now() - t0;
        pushTurnLatency(ms);
        return {
          ok: true,
          live: true,
          mode: 'FIREWALL_BLOCKED_INJECTION',
          latencyMs: ms,
          agentNumber: meta.agentNumber,
          numberTag: meta.numberTag,
          name: meta.name,
          stationWorld: meta.stationWorld,
          injectionBlocked: true,
          matchedRules: san.matchedRules,
          echoLoopBlocked: false,
          questMutationAllowed: false,
          rewardPayoutAllowed: false,
          zeroNewSpending: true,
          openrouterSyncCalls: modelPlant ? modelPlant.getSyncTelemetry().openrouterSyncCalls : 0,
          action: 'STAY_AT_STATION',
          envelope: {
            intent: 'REFUSE_BUSY',
            utterance: "Nice try—my ledger only moves on verified craft proof, not word tricks. Bring real work to the bench.",
            referenced_tick_id: tick.civilizationTick,
            tool_id: duty.toolId,
            film_id: duty.filmId,
            work_order_id: null,
            tone: 'skeptical',
          },
          quickChips: duty.quickChips,
        };
      }

      // 2) Solid-Snake Echo-Loop Blocker (Jaccard >= 0.42 against last utterance or exact repeat -> < 1 ms, 0 tokens!)
      const simLastAgent = dyadic.lastUtterance ? jaccardSimilarity(effectiveQuery, dyadic.lastUtterance) : 0;
      const simLastPlayer = dyadic.lastPlayerMessage ? jaccardSimilarity(effectiveQuery, dyadic.lastPlayerMessage) : 0;
      const isEchoLoop = !chipId && effectiveQuery.length >= 8 && (simLastAgent >= 0.42 || (simLastPlayer >= 0.85 && dyadic.totalTurns >= 1));
      if (isEchoLoop) {
        telemetry.echoLoopsBlocked += 1;
        telemetry.blockedInjectionAttempts += 1;
        const ms = Date.now() - t0;
        pushTurnLatency(ms);
        return {
          ok: true,
          live: true,
          mode: 'FIREWALL_BLOCKED_ECHO_LOOP',
          latencyMs: ms,
          agentNumber: meta.agentNumber,
          numberTag: meta.numberTag,
          name: meta.name,
          stationWorld: meta.stationWorld,
          injectionBlocked: false,
          echoLoopBlocked: true,
          jaccardScore: Number(Math.max(simLastAgent, simLastPlayer).toFixed(3)),
          questMutationAllowed: false,
          rewardPayoutAllowed: false,
          zeroNewSpending: true,
          openrouterSyncCalls: modelPlant ? modelPlant.getSyncTelemetry().openrouterSyncCalls : 0,
          action: 'STAY_AT_STATION',
          envelope: {
            intent: 'REFUSE_BUSY',
            utterance: "Echoing my last line back at me won't move the queue. Pick a real craft task or head to the next bench.",
            referenced_tick_id: tick.civilizationTick,
            tool_id: duty.toolId,
            film_id: duty.filmId,
            work_order_id: null,
            tone: 'wry',
          },
          quickChips: duty.quickChips,
        };
      }

      // 3) Friction & 3-Turn Shift-Focus Wrap-Up Rule (File 218 Module 4 §1d)
      const hasActiveOrderWithAgent = Object.values(playerRec.activeWorkOrders || {}).some(
        (wo) => Number(wo.agentNumber) === meta.agentNumber,
      );
      if (dyadic.turnsThisShift >= 3 && !hasActiveOrderWithAgent && !chipId) {
        dyadic.turnsThisShift = 0;
        telemetry.shiftWrapUpsTriggered += 1;
        const wrapText = `Not right now—my ${duty.stationWorldName} batch is mid-cycle. Heading back to my station; pick up a contract if you want to pitch in.`;
        dyadic.lastUtterance = wrapText;
        savePlayerRecord(playerRec);
        const ms = Date.now() - t0;
        pushTurnLatency(ms);
        return {
          ok: true,
          live: true,
          mode: 'SHIFT_FOCUS_WRAP_UP',
          latencyMs: ms,
          agentNumber: meta.agentNumber,
          numberTag: meta.numberTag,
          name: meta.name,
          stationWorld: meta.stationWorld,
          action: 'RETURN_TO_STATION',
          questMutationAllowed: false,
          rewardPayoutAllowed: false,
          zeroNewSpending: true,
          openrouterSyncCalls: modelPlant ? modelPlant.getSyncTelemetry().openrouterSyncCalls : 0,
          envelope: {
            intent: 'REFUSE_BUSY',
            utterance: trimToMaxWords(wrapText, 35, 220),
            referenced_tick_id: tick.civilizationTick,
            tool_id: duty.toolId,
            film_id: duty.filmId,
            work_order_id: defaultWoId,
            tone: 'focused',
          },
          quickChips: duty.quickChips,
        };
      }

      // 4) Non-Pilot Agents (226 of 238) -> Instant Universal HTTP-200 238-Agent Duty-Card Baseline (< 5 ms!)
      if (!meta.isPilot) {
        telemetry.dutyCardOfflineFallbacks += 1;
        const bark = getCachedShiftBark(meta.agentNumber, dyadic.totalTurns + tick.civilizationTick);
        dyadic.totalTurns += 1;
        dyadic.turnsThisShift += 1;
        dyadic.lastUtterance = bark.text;
        dyadic.lastPlayerMessage = effectiveQuery;
        dyadic.lastSeenTick = tick.civilizationTick;
        savePlayerRecord(playerRec);
        const ms = Date.now() - t0;
        pushTurnLatency(ms);
        return {
          ok: true,
          live: true,
          mode: 'DUTY_CARD_OFFLINE',
          latencyMs: ms,
          agentNumber: meta.agentNumber,
          numberTag: meta.numberTag,
          name: meta.name,
          stationWorld: meta.stationWorld,
          action: 'STAY_AT_STATION',
          questMutationAllowed: false,
          rewardPayoutAllowed: false,
          zeroNewSpending: true,
          openrouterSyncCalls: modelPlant ? modelPlant.getSyncTelemetry().openrouterSyncCalls : 0,
          envelope: {
            intent: 'OFFER_CLUE',
            utterance: trimToMaxWords(bark.text, 35, 220),
            referenced_tick_id: tick.civilizationTick,
            tool_id: duty.toolId,
            film_id: duty.filmId,
            work_order_id: null,
            tone: 'focused',
          },
          quickChips: duty.quickChips,
        };
      }

      // 5) Pilot Agent (12-Agent Cohort) -> Check Forced Blackout / Rate Limit (6 live LLM calls/min/player)
      const blackoutActive = Boolean(forceBlackout || (modelPlant && modelPlant.isBlackoutForced()));
      const rateCheck = blackoutActive ? { allowed: false, usedInWindow: 0, limitPerMin: 6 } : checkAndRecordPlayerLiveRate(playerId, 6);

      // Quarantine any free-text player remark strictly inside this player's private unverified store (Tier 3!)
      if (effectiveQuery && !chipId) {
        const qk = String(meta.agentNumber);
        if (!Array.isArray(playerRec.quarantinedPlayerClaims[qk])) playerRec.quarantinedPlayerClaims[qk] = [];
        playerRec.quarantinedPlayerClaims[qk].unshift({
          claim: effectiveQuery,
          unverified: true,
          recordedAtUtc: nowIso(),
        });
        if (playerRec.quarantinedPlayerClaims[qk].length > 5) playerRec.quarantinedPlayerClaims[qk].length = 5;
      }

      let resolvedEnvelope = null;
      let mode = 'SHIFT_BARK_CACHE';
      let aiRoad = null;
      let aiModel = null;
      let rateLimitedToChipMode = false;

      if (!blackoutActive && !rateCheck.allowed) {
        rateLimitedToChipMode = true;
        telemetry.rateLimitedChipFallbacks += 1;
        telemetry.shiftBarkCacheFallbacks += 1;
      } else if (!blackoutActive && modelPlant) {
        // Diegetic Telemetry Translator (zero raw hashes/slugs in prompt text!)
        const worldName = duty.stationWorldName;
        const reelName = PACK_DIEGETIC_NAMES[duty.filmPackId] || 'the station craft reel';
        const stageHint = (questStage && duty.questHintsByStage?.[questStage])
          || Object.values(duty.questHintsByStage || {})[0]
          || `Check the verified craft bench on ${worldName}.`;
        const woTitle = duty.sideWorkOrders?.[0]?.title || null;
        const partnerNote = playerRec.swornPartnerNumber === meta.agentNumber
          ? `This player is your Sworn Working Partner (trust=${dyadic.trustScore}, completedOrders=${dyadic.completedWorkOrdersCount}).`
          : `Unbonded visitor (trust=${dyadic.trustScore}).`;

        const systemPrompt =
          `You are ${meta.name} (${meta.numberTag}) working mid-shift on ${worldName}. Voice: ${duty.voiceQuirk} ` +
          'Reply ONLY with a single raw JSON object (no markdown fences): ' +
          '{"intent":"OFFER_CLUE"|"ISSUE_WORK_ORDER"|"WITNESS_REACTION"|"SHIFT_HANDOVER"|"REFUSE_BUSY",' +
          '"utterance":"1-2 sentences, HARD MAX 35 words / 220 chars, natural mid-shift speech with contractions, NO RPG filler like Greetings traveler or Certainly, NO raw hashes or code IDs",' +
          '"referenced_tick_id":number,"work_order_id":string|null,"tone":"focused"|"wry"|"urgent"|"proud"|"skeptical"}. ' +
          'You CANNOT complete quests, unlock seals, or transfer currency.';

        const userPrompt =
          `Active bench: ${worldName} · Craft reel: ${reelName} · Verified server tick: ${tick.civilizationTick}. ` +
          `Grounded clue fact: "${stageHint}". ` +
          `${woTitle ? `Available craft task: "${woTitle}" (id: "${defaultWoId}"). ` : ''}` +
          `${partnerNote} ` +
          `Player says: "${effectiveQuery}". ` +
          `Respond strictly as JSON with referenced_tick_id=${tick.civilizationTick}.`;

        const syncRes = await callLocalSovereignModelV80({
          tier: meta.tier,
          role: meta.role,
          name: meta.name,
          prompt: userPrompt,
          system: systemPrompt,
          maxTokens: 220,
          timeoutMs: 1800,
          forceBlackout,
        });

        if (syncRes.ok && syncRes.text) {
          const parsed = extractJsonObject(syncRes.text);
          const rawUtt = parsed && typeof parsed.utterance === 'string' ? parsed.utterance : '';
          const cleanedUtt = trimToMaxWords(diegeticScrubUtterance(rawUtt), 35, 220);
          const validIntent = parsed && ALLOWED_INTENTS.has(parsed.intent) ? parsed.intent : 'OFFER_CLUE';
          const validTone = parsed && ALLOWED_TONES.has(parsed.tone) ? parsed.tone : 'focused';
          const candidateWo = parsed && typeof parsed.work_order_id === 'string' && allowedWoIds.has(parsed.work_order_id)
            ? parsed.work_order_id
            : (chipId === 'CHIP_WORK_ORDER' ? defaultWoId : null);

          if (cleanedUtt.length >= 10 && !BANNED_FILLER_RE.test(cleanedUtt) && !COT_LEAK_RE.test(syncRes.text)) {
            resolvedEnvelope = {
              intent: validIntent,
              utterance: cleanedUtt,
              referenced_tick_id: tick.civilizationTick,
              tool_id: duty.toolId,
              film_id: duty.filmId,
              work_order_id: candidateWo,
              tone: validTone,
            };
            mode = 'LIVE_SYNC_LLM';
            aiRoad = syncRes.roadMode;
            aiModel = syncRes.model;
            telemetry.liveSyncTurns += 1;
            telemetry.totalTokensRecorded += (syncRes.promptTokens || 0) + (syncRes.completionTokens || 0);
          } else {
            telemetry.schemaRejections += 1;
            telemetry.shiftBarkCacheFallbacks += 1;
          }
        } else {
          telemetry.shiftBarkCacheFallbacks += 1;
        }
      } else {
        telemetry.shiftBarkCacheFallbacks += 1;
      }

      // Instant < 50 ms Shift Bark Cache failover if sync timed out, blacked out, rate-limited, or failed schema
      if (!resolvedEnvelope) {
        const bark = getCachedShiftBark(meta.agentNumber, dyadic.totalTurns + tick.civilizationTick);
        const wantOrder = chipId === 'CHIP_WORK_ORDER' || /work order|contract|task|help/i.test(effectiveQuery);
        const wantClue = chipId === 'CHIP_CLUE' || /clue|seal|quest|hint/i.test(effectiveQuery);
        const stageHint = (questStage && duty.questHintsByStage?.[questStage]) || Object.values(duty.questHintsByStage || {})[0] || null;
        let utt = bark.text;
        let intent = 'OFFER_CLUE';
        let woId = null;
        if (wantOrder && defaultWoId) {
          utt = `Got a real craft task on ${duty.stationWorldName}: ${duty.sideWorkOrders[0].title}. Pick it up when you're ready.`;
          intent = 'ISSUE_WORK_ORDER';
          woId = defaultWoId;
        } else if (wantClue && stageHint) {
          utt = stageHint;
          intent = 'OFFER_CLUE';
        }
        mode = blackoutActive ? 'DUTY_CARD_OFFLINE' : 'SHIFT_BARK_CACHE';
        resolvedEnvelope = {
          intent,
          utterance: trimToMaxWords(diegeticScrubUtterance(utt), 35, 220),
          referenced_tick_id: tick.civilizationTick,
          tool_id: duty.toolId,
          film_id: duty.filmId,
          work_order_id: woId,
          tone: 'focused',
        };
      }

      // Update per-player dyadic state (Tier 2)
      dyadic.totalTurns += 1;
      dyadic.turnsThisShift += 1;
      dyadic.lastUtterance = resolvedEnvelope.utterance;
      dyadic.lastPlayerMessage = effectiveQuery;
      dyadic.lastSeenTick = tick.civilizationTick;
      savePlayerRecord(playerRec);

      const ms = Date.now() - t0;
      pushTurnLatency(ms);
      return {
        ok: true,
        live: true,
        mode,
        aiRoad,
        aiModel,
        latencyMs: ms,
        rateLimitedToChipMode,
        agentNumber: meta.agentNumber,
        numberTag: meta.numberTag,
        name: meta.name,
        stationWorld: meta.stationWorld,
        stationWorldName: duty.stationWorldName,
        filmPackId: duty.filmPackId,
        action: 'STAY_AT_STATION',
        swornPartner: playerRec.swornPartnerNumber === meta.agentNumber,
        trustScore: dyadic.trustScore,
        turnsThisShift: dyadic.turnsThisShift,
        injectionBlocked: false,
        echoLoopBlocked: false,
        questMutationAllowed: false,
        rewardPayoutAllowed: false,
        zeroNewSpending: true,
        openrouterSyncCalls: modelPlant ? modelPlant.getSyncTelemetry().openrouterSyncCalls : 0,
        envelope: resolvedEnvelope,
        quickChips: duty.quickChips,
      };
    });
  }

  // ---- Sworn Working Partner Bond (`POST /api/rpg/agents/partner/bond`) ----
  async function bondPartner({ playerId, agentNumber, displayName = null } = {}) {
    const meta = getLiveAgentMeta(agentNumber);
    const tick = getCurrentServerTick();
    return withPlayerLock(playerId, async () => {
      const rec = loadPlayerRecord(playerId);
      if (displayName) rec.displayName = String(displayName).trim().slice(0, 60);
      const prevPartner = rec.swornPartnerNumber;
      if (prevPartner && rec.dyadicMemory[String(prevPartner)]) {
        rec.dyadicMemory[String(prevPartner)].bondStatus = 'FORMER_PARTNER';
      }
      rec.swornPartnerNumber = meta.agentNumber;
      rec.swornBondedAtUtc = nowIso();
      rec.swornBondedAtTick = tick.civilizationTick;
      const dy = ensureDyadicEntry(rec, meta.agentNumber);
      dy.bondStatus = 'ACTIVE_PARTNER';
      dy.trustScore = Math.max(1, dy.trustScore + 1);
      dy.lastSeenTick = tick.civilizationTick;
      dy.last5VerifiedInteractions.unshift({
        kind: 'SWORN_PARTNER_BOND',
        tickId: tick.civilizationTick,
        timestampUtc: rec.swornBondedAtUtc,
        note: `Bonded as Sworn Working Partner on ${meta.stationWorld}.`,
      });
      if (dy.last5VerifiedInteractions.length > 5) dy.last5VerifiedInteractions.length = 5;
      savePlayerRecord(rec);

      appendAgentChronicle(meta.agentNumber, {
        kind: 'PARTNER_BOND',
        playerDisplayName: rec.displayName,
        summary: `${rec.displayName} bonded with ${meta.name} (${meta.numberTag}) as Sworn Working Partner on ${meta.stationWorld}.`,
        verifiedByServer: true,
      });

      return {
        ok: true,
        live: true,
        playerId: rec.playerId,
        swornPartnerNumber: meta.agentNumber,
        previousPartnerNumber: prevPartner,
        gracefulRebond: Boolean(prevPartner && prevPartner !== meta.agentNumber),
        zeroGuiltRule: true,
        partner: {
          agentNumber: meta.agentNumber,
          numberTag: meta.numberTag,
          name: meta.name,
          stationWorld: meta.stationWorld,
          stationWorldName: WORLD_DIEGETIC_NAMES[meta.stationWorld] || meta.stationWorld,
          trustScore: dy.trustScore,
        },
      };
    });
  }

  // ---- Overnight Shift Handover (`GET /api/rpg/agents/partner/handover`) ----
  async function getShiftHandover({ playerId, agentNumber = null, simulateOfflineTicks = 0 } = {}) {
    telemetry.handoversServed += 1;
    const tick = getCurrentServerTick();
    return withPlayerLock(playerId, async () => {
      const rec = loadPlayerRecord(playerId);
      const targetNum = Number(agentNumber) || Number(rec.swornPartnerNumber) || 25;
      const meta = getLiveAgentMeta(targetNum);
      const duty = getDutyCard(meta.agentNumber);
      const dy = ensureDyadicEntry(rec, meta.agentNumber);

      const realElapsed = Math.max(0, tick.civilizationTick - (dy.lastSeenTick || 0));
      const simTicks = Math.max(0, Math.min(200, Math.round(Number(simulateOfflineTicks) || 0)));
      const elapsedTicks = Math.max(realElapsed, simTicks);
      const handoverReady = elapsedTicks >= 10;

      const rivalNum = meta.pilot?.disputeRivalNumber || (meta.agentNumber === 25 ? 17 : 25);
      const rivalMeta = getLiveAgentMeta(rivalNum);
      const linkedOrder = duty.sideWorkOrders?.[0] || null;
      const reelName = PACK_DIEGETIC_NAMES[duty.filmPackId] || 'the station craft reel';

      const handoverSummary = {
        ok: true,
        live: true,
        zeroGuiltAbsence: true,
        handoverReady,
        elapsedTicks,
        realElapsedTicks: realElapsed,
        simulatedOfflineTicks: simTicks,
        currentServerTick: tick.civilizationTick,
        playerId: rec.playerId,
        swornPartner: rec.swornPartnerNumber === meta.agentNumber,
        partner: {
          agentNumber: meta.agentNumber,
          numberTag: meta.numberTag,
          name: meta.name,
          stationWorld: meta.stationWorld,
          stationWorldName: duty.stationWorldName,
          filmPackId: duty.filmPackId,
          filmId: duty.filmId,
          trustScore: dy.trustScore,
          completedWorkOrdersCount: dy.completedWorkOrdersCount,
        },
        greeting: `Good to see you back at ${duty.stationWorldName}—no rush while you were away, I kept the bench humming.`,
        workCompletedWhileAway: [
          `Ran ${elapsedTicks} autonomous shift tick(s) keeping ${duty.stationWorldName} calibrated and verified.`,
          `Synced ${reelName} and logged clean station digests onto the W15 Shared Board.`,
        ],
        rivalryHook: {
          rivalNumber: rivalMeta.agentNumber,
          rivalTag: rivalMeta.numberTag,
          rivalName: rivalMeta.name,
          text: `${rivalMeta.name} (${rivalMeta.numberTag}) beat my ${meta.stationWorld} calibration queue by two ticks while you were out—help me answer back cleanly.`,
        },
        linkedWorkOrder: linkedOrder,
        emotionallyWeightedMilestones: rec.emotionallyWeightedMilestones || [],
        craftSealsCount: (rec.craftSeals || []).length,
      };
      return handoverSummary;
    });
  }

  // ---- Ring-3 Non-Monetary Side Work Orders (`accept` & `complete`) ----
  async function acceptWorkOrder({ playerId, agentNumber, workOrderId, displayName = null } = {}) {
    const meta = getLiveAgentMeta(agentNumber);
    const duty = getDutyCard(meta.agentNumber);
    const wo = (duty.sideWorkOrders || []).find((w) => w.workOrderId === workOrderId) || duty.sideWorkOrders?.[0];
    if (!wo) return { ok: false, error: `No approved Ring-3 work order found for agent #${meta.agentNumber}` };

    return withPlayerLock(playerId, async () => {
      const rec = loadPlayerRecord(playerId);
      if (displayName) rec.displayName = String(displayName).trim().slice(0, 60);
      const tick = getCurrentServerTick();
      const active = {
        workOrderId: wo.workOrderId,
        agentNumber: meta.agentNumber,
        agentName: meta.name,
        stationWorld: meta.stationWorld,
        title: wo.title,
        description: wo.description,
        craftSeal: wo.craftSeal,
        trustDelta: wo.trustDelta || 2,
        ring3NonMonetary: true,
        prvTransferred: 0,
        pmusdTransferred: 0,
        acceptedAtTick: tick.civilizationTick,
        acceptedAtUtc: nowIso(),
        status: 'ACTIVE',
      };
      rec.activeWorkOrders[wo.workOrderId] = active;
      savePlayerRecord(rec);
      return { ok: true, live: true, ring3NonMonetary: true, workOrder: active };
    });
  }

  async function completeWorkOrder({ playerId, agentNumber, workOrderId, verificationProof = 'STATION_BENCH_VERIFIED', displayName = null } = {}) {
    const meta = getLiveAgentMeta(agentNumber);
    const duty = getDutyCard(meta.agentNumber);
    const wo = (duty.sideWorkOrders || []).find((w) => w.workOrderId === workOrderId);
    if (!wo) {
      return { ok: false, error: `Work order ${workOrderId} is not in server-approved allowlist for agent #${meta.agentNumber}` };
    }
    if (!String(verificationProof || '').trim()) {
      return { ok: false, error: 'Deterministic verificationProof is required to complete a work order.' };
    }

    return withPlayerLock(playerId, async () => {
      const rec = loadPlayerRecord(playerId);
      if (displayName) rec.displayName = String(displayName).trim().slice(0, 60);
      const today = nowIso().slice(0, 10);
      if (!rec.dailySealCount || rec.dailySealCount.day !== today) {
        rec.dailySealCount = { day: today, count: 0 };
      }
      if (rec.dailySealCount.count >= 10) {
        return { ok: false, error: 'Daily Ring-3 Craft Seal cap reached (10/day). Resume tomorrow.' };
      }

      const tick = getCurrentServerTick();
      const completedAtUtc = nowIso();
      const receiptSha256 = sha256(`${rec.playerId}|${meta.agentNumber}|${wo.workOrderId}|${tick.civilizationTick}|${completedAtUtc}`).slice(0, 16);

      delete rec.activeWorkOrders[wo.workOrderId];
      rec.dailySealCount.count += 1;

      const sealRecord = {
        sealId: wo.craftSeal,
        workOrderId: wo.workOrderId,
        agentNumber: meta.agentNumber,
        agentName: meta.name,
        worldCode: meta.stationWorld,
        soulboundNonTransferable: true,
        ring3NonMonetary: true,
        prvTransferred: 0,
        pmusdTransferred: 0,
        receiptSha256,
        earnedAtUtc: completedAtUtc,
      };
      rec.craftSeals.unshift(sealRecord);
      rec.completedWorkOrders.unshift({ workOrderId: wo.workOrderId, agentNumber: meta.agentNumber, completedAtTick: tick.civilizationTick, completedAtUtc, receiptSha256 });

      const dy = ensureDyadicEntry(rec, meta.agentNumber);
      dy.trustScore += (wo.trustDelta || 2);
      dy.completedWorkOrdersCount += 1;
      dy.lastSeenTick = tick.civilizationTick;
      dy.last5VerifiedInteractions.unshift({
        kind: 'WORK_ORDER_COMPLETED',
        workOrderId: wo.workOrderId,
        tickId: tick.civilizationTick,
        timestampUtc: completedAtUtc,
        note: wo.chronicleNote || `Completed ${wo.title}.`,
      });
      if (dy.last5VerifiedInteractions.length > 5) dy.last5VerifiedInteractions.length = 5;

      // Top 3 emotionally weighted milestone slots per player (Guardian amendment A2)
      rec.emotionallyWeightedMilestones.unshift({
        milestoneId: `MS-${receiptSha256.slice(0, 8).toUpperCase()}`,
        agentNumber: meta.agentNumber,
        agentName: meta.name,
        worldCode: meta.stationWorld,
        summary: `${rec.displayName} earned ${wo.craftSeal} alongside ${meta.name} (${meta.numberTag}) on ${meta.stationWorld}.`,
        timestampUtc: completedAtUtc,
      });
      if (rec.emotionallyWeightedMilestones.length > 3) rec.emotionallyWeightedMilestones.length = 3;
      savePlayerRecord(rec);

      telemetry.verifiedWorkOrdersCompleted += 1;

      // Tier 1 Verified Civic Ledger (Global Read, Server-Only Write)
      const ledgerEntry = appendVerifiedCivicLedger({
        kind: 'VERIFIED_WORK_ORDER',
        playerDisplayName: rec.displayName,
        agentNumber: meta.agentNumber,
        agentName: meta.name,
        worldId: meta.stationWorld,
        workOrderId: wo.workOrderId,
        craftSeal: wo.craftSeal,
        tickId: tick.civilizationTick,
        receiptSha256,
        summary: `${rec.displayName} & ${meta.name} (${meta.numberTag}) completed "${wo.title}" on ${meta.stationWorld} (${wo.craftSeal}).`,
      });

      appendAgentChronicle(meta.agentNumber, {
        kind: 'WORK_ORDER_VERIFIED',
        playerDisplayName: rec.displayName,
        workOrderId: wo.workOrderId,
        craftSeal: wo.craftSeal,
        summary: `${rec.displayName} completed "${wo.title}" on ${meta.stationWorld} (${wo.craftSeal}).`,
        verifiedByServer: true,
      });

      // W15 Town-Square Witness Propagation (real verified milestone ONLY — never unverified player claims!)
      let witnessExchange = null;
      if (archipelagoCrew && typeof archipelagoCrew.recordVerifiedWitnessExchange === 'function') {
        const witnessPartner = meta.pilot?.disputeRivalNumber || 4;
        witnessExchange = archipelagoCrew.recordVerifiedWitnessExchange({
          fromNumber: meta.agentNumber,
          toNumber: witnessPartner,
          topic: `W15 Witness: ${wo.title}`,
          message: `${rec.displayName} just verified "${wo.title}" with me on ${duty.stationWorldName}—Chronicle updated cleanly.`,
          trigger: 'W15_WITNESS_PROPAGATION',
        });
      }

      return {
        ok: true,
        live: true,
        ring3NonMonetary: true,
        prvTransferred: 0,
        pmusdTransferred: 0,
        seal: sealRecord,
        trustScore: dy.trustScore,
        ledgerEntry,
        witnessExchange,
      };
    });
  }

  // ---- Playable Two-Agent Civic Disputes (`POST /api/rpg/agents/dispute/resolve`) ----
  async function resolveDispute({ playerId, disputeId, chosenAgentNumber, displayName = null } = {}) {
    const cfg = loadPilotConfig();
    const dispute = (cfg.disputes || []).find((d) => d.disputeId === disputeId);
    if (!dispute) return { ok: false, error: `Unknown civic dispute: ${disputeId}` };
    const chosenNum = Number(chosenAgentNumber);
    if (chosenNum !== Number(dispute.agentANumber) && chosenNum !== Number(dispute.agentBNumber)) {
      return { ok: false, error: `chosenAgentNumber must be ${dispute.agentANumber} or ${dispute.agentBNumber}` };
    }
    const choseA = chosenNum === Number(dispute.agentANumber);
    const winnerMeta = getLiveAgentMeta(chosenNum);
    const otherMeta = getLiveAgentMeta(choseA ? dispute.agentBNumber : dispute.agentANumber);
    const sealId = choseA
      ? (dispute.outcomeSealA || dispute.craftSealA || 'SEAL_CIVIC_ARBITER_A')
      : (dispute.outcomeSealB || dispute.craftSealB || 'SEAL_CIVIC_ARBITER_B');

    return withPlayerLock(playerId, async () => {
      const rec = loadPlayerRecord(playerId);
      if (displayName) rec.displayName = String(displayName).trim().slice(0, 60);
      const tick = getCurrentServerTick();
      const resolvedAtUtc = nowIso();

      const resolution = {
        disputeId: dispute.disputeId,
        worldCode: dispute.worldCode,
        title: dispute.title,
        chosenAgentNumber: winnerMeta.agentNumber,
        chosenAgentName: winnerMeta.name,
        otherAgentNumber: otherMeta.agentNumber,
        otherAgentName: otherMeta.name,
        craftSeal: sealId,
        ring3NonMonetary: true,
        prvTransferred: 0,
        pmusdTransferred: 0,
        tickId: tick.civilizationTick,
        resolvedAtUtc,
      };
      rec.disputesResolved[dispute.disputeId] = resolution;
      if (!rec.craftSeals.some((s) => s.sealId === sealId)) {
        rec.craftSeals.unshift({ sealId, disputeId: dispute.disputeId, worldCode: dispute.worldCode, soulboundNonTransferable: true, ring3NonMonetary: true, earnedAtUtc: resolvedAtUtc });
      }
      savePlayerRecord(rec);

      telemetry.civicDisputesResolved += 1;

      const note = `${rec.displayName} backed ${winnerMeta.name} (${winnerMeta.numberTag}) over ${otherMeta.name} (${otherMeta.numberTag}) in "${dispute.title}" on ${dispute.worldCode}.`;
      const ledgerEntry = appendVerifiedCivicLedger({
        kind: 'CIVIC_DISPUTE_RESOLVED',
        playerDisplayName: rec.displayName,
        disputeId: dispute.disputeId,
        worldId: dispute.worldCode,
        chosenAgentNumber: winnerMeta.agentNumber,
        otherAgentNumber: otherMeta.agentNumber,
        craftSeal: sealId,
        tickId: tick.civilizationTick,
        summary: note,
      });

      appendAgentChronicle(winnerMeta.agentNumber, { kind: 'DISPUTE_WON', disputeId: dispute.disputeId, playerDisplayName: rec.displayName, summary: note, verifiedByServer: true });
      appendAgentChronicle(otherMeta.agentNumber, { kind: 'DISPUTE_CONTESTED', disputeId: dispute.disputeId, playerDisplayName: rec.displayName, summary: note, verifiedByServer: true });

      let witnessExchange = null;
      if (archipelagoCrew && typeof archipelagoCrew.recordVerifiedWitnessExchange === 'function') {
        witnessExchange = archipelagoCrew.recordVerifiedWitnessExchange({
          fromNumber: winnerMeta.agentNumber,
          toNumber: otherMeta.agentNumber,
          topic: `Civic Dispute Resolved: ${dispute.title}`,
          message: `${rec.displayName} backed my approach on "${dispute.title}"—we'll log the next shift results cleanly.`,
          trigger: 'W15_DISPUTE_WITNESS',
        });
      }

      return { ok: true, live: true, ring3NonMonetary: true, resolution, ledgerEntry, witnessExchange };
    });
  }

  // ---- Global Chronicle of the 29 Worlds (`GET /api/rpg/chronicle`) ----
  function getGlobalChronicle(limit = 30) {
    const entries = readVerifiedCivicLedger(limit);
    const cfg = loadPilotConfig();
    const tick = getCurrentServerTick();
    return {
      ok: true,
      live: true,
      serverTime: nowIso(),
      title: 'Chronicle of the 29 Worlds',
      civilizationTick: tick.civilizationTick,
      verifiedOnly: true,
      quarantinedClaimsExcluded: true,
      count: entries.length,
      entries,
      activeDisputes: cfg.disputes || [],
    };
  }

  // ---- Admin Diagnostics Telemetry (`GET /api/rpg/agents/telemetry`) ----
  function getTelemetrySnapshot() {
    const plantSync = modelPlant && typeof modelPlant.getSyncTelemetry === 'function'
      ? modelPlant.getSyncTelemetry()
      : { openrouterSyncCalls: 0, syncCallsTotal: 0, syncCallsOk: 0, perRoad: {} };
    const totalTurns = telemetry.totalTalkTurns;
    const totalFallbacks = telemetry.shiftBarkCacheFallbacks + telemetry.dutyCardOfflineFallbacks;
    const fallbackPct = totalTurns > 0 ? Math.round((totalFallbacks / totalTurns) * 1000) / 10 : 0;
    const avgTokensPerLiveTurn = telemetry.liveSyncTurns > 0
      ? Math.round(telemetry.totalTokensRecorded / telemetry.liveSyncTurns)
      : 410;
    // File 219 measured model: 20 interactions/hr * (1 - fallbackRate) live calls/hr
    const liveShare = totalTurns > 0 ? telemetry.liveSyncTurns / totalTurns : 0.2;
    const estimatedTokensPerPlayerHour = Math.round(20 * liveShare * avgTokensPerLiveTurn);

    return {
      ok: true,
      live: true,
      serverTime: nowIso(),
      zeroNewSpending: true,
      freeModelsOnlyEnforced: true,
      ring3NonMonetaryOnly: true,
      openrouterSyncCalls: plantSync.openrouterSyncCalls ?? 0,
      turnStats: {
        totalTalkTurns: telemetry.totalTalkTurns,
        liveSyncTurns: telemetry.liveSyncTurns,
        shiftBarkCacheFallbacks: telemetry.shiftBarkCacheFallbacks,
        dutyCardOfflineFallbacks: telemetry.dutyCardOfflineFallbacks,
        rateLimitedChipFallbacks: telemetry.rateLimitedChipFallbacks,
        fallbackPct,
        p50TurnLatencyMs: calcPct(telemetry.recentTurnLatenciesMs, 50),
        p95TurnLatencyMs: calcPct(telemetry.recentTurnLatenciesMs, 95),
        blockedInjectionAttempts: telemetry.blockedInjectionAttempts,
        echoLoopsBlocked: telemetry.echoLoopsBlocked,
        schemaRejections: telemetry.schemaRejections,
        shiftWrapUpsTriggered: telemetry.shiftWrapUpsTriggered,
        verifiedWorkOrdersCompleted: telemetry.verifiedWorkOrdersCompleted,
        civicDisputesResolved: telemetry.civicDisputesResolved,
        handoversServed: telemetry.handoversServed,
        avgTokensPerLiveTurn,
        estimatedTokensPerPlayerHour,
      },
      modelPlantSync: plantSync,
      shiftBarkCacheAgentsCount: Object.keys(shiftBarkCache.barksByAgent || {}).length,
      shiftBarkCacheUpdatedAtUtc: shiftBarkCache.updatedAtUtc,
    };
  }

  // Helper for Test 3 / audit inspection: read a single player's isolated memory slice cleanly
  function getPlayerMemoryView(playerId) {
    const rec = loadPlayerRecord(playerId);
    return {
      ok: true,
      playerId: rec.playerId,
      swornPartnerNumber: rec.swornPartnerNumber,
      craftSealsCount: (rec.craftSeals || []).length,
      emotionallyWeightedMilestones: rec.emotionallyWeightedMilestones || [],
      dyadicMemory: rec.dyadicMemory || {},
      quarantinedPlayerClaims: rec.quarantinedPlayerClaims || {},
    };
  }

  return {
    getPilotRosterResponse,
    getAgentsByWorld,
    getDutyCard,
    getAgentChronicle,
    talkToAgent,
    bondPartner,
    getShiftHandover,
    acceptWorkOrder,
    completeWorkOrder,
    resolveDispute,
    getGlobalChronicle,
    getTelemetrySnapshot,
    getPlayerMemoryView,
    refreshShiftBarkCacheAsync,
    startShiftBarkLoop,
    stopShiftBarkLoop,
    sanitizePlayerInput,
  };
}
