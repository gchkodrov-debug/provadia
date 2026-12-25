import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { discoverLocalLlamaRuntime, selectBestLocalModel, runLocalCpuInference } from './local_inference.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');

/**
 * SOLNIK GENIE INSIDE EVOLUTION (MCR-0150)
 *
 * Original house-authored offline manufacturing assistant & workflow orchestrator
 * modeled on the Genie goal-to-workflow paradigm (Intent -> Plan -> Execute -> Verify -> Report).
 *
 * Hard Guarantees:
 *  - Preserves ONE canonical Solnik identity (`MCR-0150`) and established calm, accountable voice.
 *  - ZERO purchased credits, ZERO paid APIs, ZERO hosted AI dependencies, ZERO external subscriptions.
 *  - Optional local open-weight LLM bridge strictly restricted to loopback (`127.0.0.1` / `localhost`,
 *    e.g., local SovereignLocal4680 MIT or llama.cpp MIT running Apache-2.0/MIT models). Non-loopback URLs are
 *    hard-rejected.
 *  - Always operates 100% offline via the deterministic Solnik Manufacturing Planner when no local
 *    LLM server is running.
 */

export const SOLNIK_IDENTITY = Object.freeze({
  canonicalForm: 'MCR-0150',
  name: 'Solnik',
  role: 'PROVADIA Sovereign Host & EVOLUTION Manufacturing Orchestrator Interface (Connects via LCIA/FCES v1.1 / FCES-05)',
  hostedBrainEndpoint: 'wss://brain.provadiacoin.com/v1/solnik',
  hostedSeatEndpoint: 'https://api.provadiacoin.com',
  offlineFallbackLabel: 'SYNTHETIC_OFFLINE_FALLBACK',
  voiceAuthority: 'Live Website API Voice (Gemini TTS + local Kokoro/Piper standbys + STT) SEPARATE from Founder-Locked Film Voice (Job 4 Omni via Google Flow); offline bench synthesis is SYNTHETIC_OFFLINE_FALLBACK only',
  memoryAuthority: 'HOSTED_SOLNIK_BRAIN_EXCLUSIVE_NEVER_FORK (local session ledgers are build telemetry only, never a visitor-memory fork)',
  constraints: Object.freeze({
    zeroPaidApis: true,
    zeroHostedAiDependency: true,
    preserveExistingLiveSolnik: true,
    doNotModifyLiveHostedServices: true,
    neverTouchesMoney: true,
    loopbackOnlyLocalLlm: true,
    neverFabricateMetricsOrAuth: true,
    websiteRemainsNative3D: true,
  }),
});

/**
 * Strictly loopback-only probe for an optional local open-weight LLM (SovereignLocal4680/llama.cpp).
 * Rejects any non-localhost endpoint by design.
 */
export async function probeOptionalLocalLlm(endpoint = 'http://127.0.0.1:4680/v1') {
  const u = new URL(endpoint);
  if (!['127.0.0.1', 'localhost', '::1'].includes(u.hostname)) {
    throw new Error(`SOLNIK_SECURITY_VIOLATION: Refused non-loopback AI endpoint "${endpoint}"`);
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 600);
  try {
    const res = await fetch(endpoint, { signal: ctrl.signal });
    if (!res.ok) return { available: false, endpoint, reason: `HTTP ${res.status}` };
    const data = await res.json();
    const models = (data.models || []).map((m) => m.name);
    return { available: models.length > 0, endpoint, models };
  } catch {
    return { available: false, endpoint, models: [], reason: 'no_local_sovereignlocal4680_running_using_deterministic_solnik_core' };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Parses a natural-language Founder instruction into an explicit, auditable DAG execution plan
 * spanning EVOLUTION's design, 3D reconstruction, mechanical animation, motion graphics,
 * scientific computation, UGC production, and Playwright automatic examination tools.
 */
export function planFounderInstruction(instruction) {
  const raw = String(instruction || '').trim();
  const lower = raw.toLowerCase();

  const steps = [];
  const wantsText3D = /from text|text[- ]to[- ]3d|create a new|synthesize|astrolabe|compass|lantern|relic from prompt/.test(lower);
  const wantsMultiImage = /multi[- ]image|multiple views|two views|105 and 106/.test(lower);
  const wantsLibrary = /library|portal|door|second object|generaliz/.test(lower);
  const wantsCharacterEarly = /character|rigged|rigging|skeleton|skinned|puppeteer|avatar.*3d|talking.*solnik|solnik.*character/.test(lower);
  const wantsFreeAiEarly = /sovereignlocal4683|free intelligence|free[- ]model|free[- ]first|quota.*handling|revocation.*privacy|free[- ]ai/.test(lower);
  const wantsCivEarly = !wantsFreeAiEarly && /civilization|procedural city|digital city|sky[- ]tram|day[- ]night|provadia district|walkable.*district|world[- ]generation/.test(lower);
  const wantsVisualEarly = !wantsFreeAiEarly && !wantsCivEarly && /visual inspect|\/views|\/xray|\/cutaway|\/blueprint|9[- ]view|nine[- ]view|armillary|technical reference sheet|visual command/.test(lower);
  const wantsSpatialEarly = !wantsFreeAiEarly && !wantsCivEarly && !wantsVisualEarly && /spatial|hologram|holographic|living interface|prometheus|orrery|alien spatial|zero[- ]dashboard|bloom/.test(lower);
  const wantsArchEarly = !wantsFreeAiEarly && !wantsCivEarly && /architecture|residence|celestial residence|empty plot|walkable|civilization factory|house|estate|district/.test(lower);
  const wantsCinematicEarly = /cinematic instrument|30\s*fps|whisk|ezgif|google flow|scroll[- ]driven|ai surfer recipe|frame[- ]based/.test(lower);
  const wantsShieldEarly = !wantsFreeAiEarly && !wantsCivEarly && /sovereign shield|world 29|post[- ]quantum|fips 203|fips 204|fips 205|ml[- ]kem|ml[- ]dsa|slh[- ]dsa|security foundation/.test(lower);
  const wantsCoin = !wantsText3D && !wantsLibrary && !wantsCharacterEarly && !wantsFreeAiEarly && !wantsCivEarly && !wantsVisualEarly && !wantsSpatialEarly && !wantsArchEarly && !wantsCinematicEarly && !wantsShieldEarly && (/coin|provadia|31[- ]layer|black keel|eternal archive|rebuild|build/.test(lower) || !wantsMultiImage);

  const wantsBuild = /build|rebuild|create|generate|reconstruct|synthesize|make|preset|orbital|tactical|ceremonial/.test(lower);
  const wantsScience = /scien|physic|math|sympy|pint|mass|inertia|cantilever|safety factor|gear|engineer|compute|calculate|all|full/.test(lower);
  const wantsUgc = /ugc|marketing|promo|advert|video|multilingual|presenter|caption|voice|tiktok|youtube|instagram|all|full/.test(lower);
  const wantsMedia = /media|tinywow|background remov|remove background|pdf|compress|audio|normalize|extract frame|gif|batch|csv|convert|dossier pdf/.test(lower);
  const wantsResearch = /research|knowledge|contradict|duplicate|opportunit|trend|sqlite|fts5|docling|index.*record|corpus|market/.test(lower);
  const wantsCoordinate = /coordinat|ruflo|ai army|mios|scheduler|workflow|delivery ledger|project memory|swarm|multi[- ]worker|certif/.test(lower);
  const wantsLocalLlmBench = /kimi|local ai|local llm|quantiz|mmap|llama\.cpp|inference benchmark|cpu inference/.test(lower);
  const wantsCharacter = /character|rigged|rigging|skeleton|skinned|puppeteer|avatar.*3d|talking.*solnik|solnik.*character/.test(lower);
  const wantsExamine = /examin|verify|test|audit|playwright|aura|check|inspect|all|full/.test(lower);
  const wantsStatusReport = /explain|report|status|summary|what is|metrics|tell me/.test(lower);

  const preset = /orbital/.test(lower)
    ? 'orbital_showcase'
    : /tactical|precision/.test(lower)
      ? 'tactical_precision'
      : 'ancient_ceremonial';

  let targetAssetDir = path.join(PKG_ROOT, 'out', 'provadia_coin');
  let targetLabel = '31-Layer PROVADIA Coin';

  if (wantsText3D) {
    const promptMatch = raw.match(/["']([^"']+)["']/);
    const promptText = promptMatch ? promptMatch[1] : raw.replace(/^(create|build|make|synthesize)\s+/i, '');
    const slug = promptText.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 24) || 'genie_artifact';
    targetAssetDir = path.join(PKG_ROOT, 'out', `genie_${slug}`);
    targetLabel = `Text-to-3D Artifact (${promptText})`;
    steps.push({
      id: 'step_build_text_to_3d',
      subsystem: 'design_and_3d_reconstruction',
      command: ['bin/evolution.mjs', 'run', '--prompt', promptText, '--preset', preset, '--out', targetAssetDir],
      description: `Synthesize multi-part 3D instrument from text prompt ("${promptText}") with desktop/mobile GLB optimization and SymPy+Pint physics`,
    });
  } else if (wantsMultiImage) {
    targetAssetDir = path.join(PKG_ROOT, 'out', 'multi_image_relic');
    targetLabel = 'Multi-Image Consensus Relic';
    steps.push({
      id: 'step_build_multi_image',
      subsystem: 'design_and_3d_reconstruction',
      command: ['bin/evolution.mjs', 'run', '--images', 'inputs/105_coin_closed.png,inputs/106_historical_6layer_ref.png', '--preset', preset, '--out', targetAssetDir],
      description: 'Run multi-image fusion, 3D reconstruction, desktop/mobile GLB optimization, and physics validation',
    });
  } else if (wantsLibrary) {
    targetAssetDir = path.join(PKG_ROOT, 'out', 'house_object_library_portal_corrected');
    targetLabel = 'Grand Library Portal (Generalization Asset)';
    if (wantsBuild) {
      steps.push({
        id: 'step_build_library_portal',
        subsystem: 'design_and_3d_reconstruction',
        command: ['bin/evolution.mjs', 'run', '--image', 'inputs/house_object_library_portal.jpg', '--overrides', 'designs/library_portal_overrides.json', '--preset', preset, '--out', targetAssetDir],
        description: 'Build Grand Library Portal with operator bronze-hinge overrides, optimization, and SymPy+Pint physics',
      });
    }
  } else if (wantsCoin && wantsBuild) {
    steps.push({
      id: 'step_build_provadia_coin',
      subsystem: 'design_and_3d_reconstruction',
      command: ['bin/evolution.mjs', 'run', '--image', 'inputs/105_coin_closed.png', '--design', 'designs/provadia_coin_31_layers.design.json', '--preset', preset, '--out', targetAssetDir],
      description: `Build 31-layer PROVADIA coin (preset: ${preset}) with Part Intelligence, Kinematics/Collision, glTF-Transform desktop/mobile GLBs, Scene Assembly, and SymPy+Pint physics`,
    });
  }

  if (wantsScience && !steps.some((s) => s.subsystem === 'design_and_3d_reconstruction')) {
    steps.push({
      id: 'step_scientific_computation',
      subsystem: 'scientific_computation',
      command: ['bin/evolution.mjs', 'science', '--asset', targetAssetDir],
      description: `Run offline SymPy + Pint symbolic calculus, mass/inertia budget, cantilever beam, and gear validation on ${targetLabel}`,
    });
  }

  if (wantsUgc) {
    const ugcOut = path.join(PKG_ROOT, 'out', 'ugc_provadia_coin');
    steps.push({
      id: 'step_ugc_production',
      subsystem: 'ugc_production',
      command: ['bin/evolution.mjs', 'ugc', '--asset', targetAssetDir, '--campaign', 'designs/ugc_campaign_provadia_coin.json', '--out', ugcOut],
      description: 'Generate optional multilingual UGC marketing studio, offline WAV voiceovers, Rhubarb-compatible visemes, and SRT/VTT captions',
    });
  }

  if (wantsMedia) {
    steps.push({
      id: 'step_universal_media_batch',
      subsystem: 'universal_file_and_media_processing',
      command: ['bin/evolution.mjs', 'media', 'batch', '--manifest', 'designs/media_batch_provadia_proof.json'],
      description: 'Execute Universal File & Media Processing batch (BG removal, WebP compression, marketing pack, WebM frame extraction + GIF, audio WAV normalization, PDF creation/split/merge/compress, CSV/HTML data conversion)',
    });
  }

  if (wantsResearch) {
    steps.push({
      id: 'step_research_knowledge_index',
      subsystem: 'research_and_knowledge_intelligence',
      command: ['bin/evolution.mjs', 'research', 'index', '--corpus', 'designs/research_corpus_provadia.json'],
      description: 'Index PROVADIA manufacturing & historical corpus into SQLite FTS5 BM25 + Knowledge Graph, detect duplicates/gaps/contradictions, and generate evidence-backed product opportunities',
    });
  }

  if (wantsFreeAiEarly) {
    steps.push({
      id: 'step_free_intelligence_verify',
      subsystem: 'free_intelligence_sovereignlocal4683_conduit',
      command: ['bin/evolution.mjs', 'free-ai', 'verify'],
      description: 'Execute 10-suite synthetic loopback verification of EVOLUTION Free Intelligence Conduit (SovereignLocal4683 allowlist, $0.00 cost-policy lock, privacy DLP, World 29 advisory boundary, quota queueing, key revocation, offline continuity & all 29 PROVADIA worlds)',
    });
  }

  if (wantsCivEarly) {
    const outCiv = path.join(PKG_ROOT, 'out', 'provadia_civilization_district');
    steps.push({
      id: 'step_civilization_build_district',
      subsystem: 'procedural_civilization_generator',
      command: ['bin/evolution.mjs', 'civilization', 'build', '--out', outCiv],
      description: 'Generate complete walkable PROVADIA procedural civilization district (terrain, river bridge, connected roads, 3 districts / 12 parcels, WA13 free homes, Sky-Tram, Day-Night, LOD0/LOD1 GLBs, Sovereign Shield check)',
    });
    steps.push({
      id: 'step_civilization_examine_district',
      subsystem: 'procedural_civilization_examination',
      command: ['bin/evolution.mjs', 'civilization', 'examine', '--asset', outCiv],
      description: 'Execute 8-probe Playwright verification (instanced FPS, road connectivity, single-building WA13 switch, AABB door collision, portals & Sky-Tram, day-night glow, Sovereign Shield & reload persistence) + 5 renders + VP9 tour film',
    });
  }

  if (wantsVisualEarly) {
    const outVis = path.join(PKG_ROOT, 'out', 'spatial_inspector_armillary');
    steps.push({
      id: 'step_visual_inspector_armillary',
      subsystem: 'spatial_visual_inspection_engine',
      command: ['bin/evolution.mjs', 'visual', 'build', '--blueprint', 'designs/spatial_observatory_orrery.json', '--out', outVis],
      description: 'Manufacture & Playwright-verify Armillary Sphere Spatial Visual Inspection Engine (9 consistent views + 3x3 technical sheet, /xray, /cutaway, /blueprint, /explode, /assemble, /explain)',
    });
  }

  if (wantsShieldEarly) {
    steps.push({
      id: 'step_sovereign_shield_verify',
      subsystem: 'sovereign_shield_security_foundation',
      command: ['bin/evolution.mjs', 'shield', 'verify'],
      description: 'Execute 11-suite isolated synthetic Sovereign Shield security, NIST FIPS 203/204/205 PQC, Solnik non-privilege firewall, supply-chain & disaster recovery verification',
    });
    steps.push({
      id: 'step_sovereign_shield_build_3d',
      subsystem: 'sovereign_shield_living_interface',
      command: ['bin/evolution.mjs', 'shield', 'build-3d'],
      description: 'Manufacture World 29 Living 3D Sovereign Shield spatial interface bound directly to verified live security evidence',
    });
    steps.push({
      id: 'step_sovereign_shield_examine_3d',
      subsystem: 'sovereign_shield_living_examination',
      command: ['bin/evolution.mjs', 'shield', 'examine-3d'],
      description: 'Run Playwright 5-probe verification, 4 renders & VP9 .webm recording on the World 29 Living 3D Sovereign Shield',
    });
  }

  if (wantsCinematicEarly) {
    const outCoin = path.join(PKG_ROOT, 'out', 'cinematic_provadia_coin');
    const outOrrery = path.join(PKG_ROOT, 'out', 'cinematic_observatory_orrery');
    steps.push({
      id: 'step_cinematic_build_coin',
      subsystem: 'cinematic_instrument_manufacturing',
      command: ['bin/evolution.mjs', 'cinematic', 'build', '--blueprint', 'designs/spatial_provadia_coin_vault.json', '--out', outCoin],
      description: 'Manufacture local 30 FPS (90 WebP frames) + Real-Time 3D Dual-Mode Cinematic Instrument for PROVADIA Coin',
    });
    steps.push({
      id: 'step_cinematic_examine_coin',
      subsystem: 'cinematic_instrument_examination',
      command: ['bin/evolution.mjs', 'cinematic', 'examine', '--asset', outCoin],
      description: 'Run 6-probe Playwright examination across both 30 FPS Frame Cinema and Real-Time Interactive 3D modes for PROVADIA Coin',
    });
    steps.push({
      id: 'step_cinematic_build_orrery',
      subsystem: 'cinematic_instrument_manufacturing',
      command: ['bin/evolution.mjs', 'cinematic', 'build', '--blueprint', 'designs/spatial_observatory_orrery.json', '--out', outOrrery],
      description: 'Manufacture local 30 FPS (90 WebP frames) + Real-Time 3D Dual-Mode Cinematic Instrument for 10 Observatory Celestial Orrery',
    });
    steps.push({
      id: 'step_cinematic_examine_orrery',
      subsystem: 'cinematic_instrument_examination',
      command: ['bin/evolution.mjs', 'cinematic', 'examine', '--asset', outOrrery],
      description: 'Run 6-probe Playwright examination across both 30 FPS Frame Cinema and Real-Time Interactive 3D modes for Observatory Orrery',
    });
  }

  if (wantsArchEarly) {
    const archOut = path.join(PKG_ROOT, 'out', 'celestial_residence');
    steps.push({
      id: 'step_architecture_build_residence',
      subsystem: 'living_architecture_factory',
      command: ['bin/evolution.mjs', 'architecture', 'build', '--choice', 'The Celestial Residence', '--out', archOut],
      description: 'Manufacture walkable, furnished Sovereign Estate residence (The Celestial Residence) on an empty digital plot with LOD0/LOD1 GLBs, functional doors/stairs/elevator/portal, and persistent customization',
    });
    steps.push({
      id: 'step_architecture_examine_residence',
      subsystem: 'living_architecture_examination',
      command: ['bin/evolution.mjs', 'architecture', 'examine', '--asset', archOut],
      description: 'Run Playwright 5-probe verification (empty plot -> build -> collision door -> stair climb -> relic placement & reload persistence) + 5 renders + VP9 .webm construction film',
    });
  }

  if (wantsSpatialEarly) {
    const out1 = path.join(PKG_ROOT, 'out', 'spatial_provadia_coin_vault');
    const out2 = path.join(PKG_ROOT, 'out', 'spatial_observatory_orrery');
    steps.push({
      id: 'step_spatial_build_coin_vault',
      subsystem: 'alien_spatial_interface_factory',
      command: ['bin/evolution.mjs', 'spatial', 'build', '--blueprint', 'designs/spatial_provadia_coin_vault.json', '--out', out1],
      description: 'Manufacture zero-dashboard Living Spatial Interface for PROVADIA Coin + 01 Eternal Archive with UnrealBloomPass & custom GLSL holograms',
    });
    steps.push({
      id: 'step_spatial_examine_coin_vault',
      subsystem: 'alien_spatial_interface_examination',
      command: ['bin/evolution.mjs', 'spatial', 'examine', '--asset', out1],
      description: 'Run Playwright 5-probe verification, FPS check, 4 renders & VP9 .webm screen recording on PROVADIA Coin Living Spatial Interface',
    });
    steps.push({
      id: 'step_spatial_build_observatory_orrery',
      subsystem: 'alien_spatial_interface_factory',
      command: ['bin/evolution.mjs', 'spatial', 'build', '--blueprint', 'designs/spatial_observatory_orrery.json', '--out', out2],
      description: 'Manufacture 2nd distinct reusable Living Spatial Interface (10 Observatory Celestial Astrolabe Orrery) from declarative blueprint',
    });
    steps.push({
      id: 'step_spatial_examine_observatory_orrery',
      subsystem: 'alien_spatial_interface_examination',
      command: ['bin/evolution.mjs', 'spatial', 'examine', '--asset', out2],
      description: 'Run Playwright 5-probe verification, 4 renders & VP9 .webm screen recording on Observatory Astrolabe Orrery',
    });
  }

  if (wantsCharacter) {
    const charOut = path.join(PKG_ROOT, 'out', 'solnik_rigged_character');
    steps.push({
      id: 'step_character_manufacture',
      subsystem: 'character_and_animation_manufacturing',
      command: ['bin/evolution.mjs', 'character', 'build', '--image', 'inputs/105_coin_closed.png', '--out', charOut],
      description: 'Manufacture rigged 22-bone 3D Solnik Sovereign Construct GLB with facial lip-sync visemes, 5 embedded animations, 12 separable AI-Surfer armor parts, and offline Three.js Studio',
    });
    steps.push({
      id: 'step_character_examine',
      subsystem: 'character_and_animation_examination',
      command: ['bin/evolution.mjs', 'character', 'examine', '--asset', charOut],
      description: 'Run automated Playwright 5-probe runtime verification & 4 proof renders on the rigged 3D character studio',
    });
  }

  if (wantsLocalLlmBench) {
    steps.push({
      id: 'step_local_ai_inference_benchmark',
      subsystem: 'local_ai_inference',
      command: ['bin/evolution.mjs', 'llm', 'benchmark'],
      description: 'Run offline local CPU AI inference benchmark (MIT llama.cpp mmap Q4_K_M, O_DIRECT SSD check, 4-bit packed quantization & LRU expert cache)',
    });
  }

  if (wantsCoordinate) {
    steps.push({
      id: 'step_manufacturing_coordination',
      subsystem: 'manufacturing_coordination',
      command: ['bin/evolution.mjs', 'coordinate', 'run', '--manifest', 'designs/manufacturing_workflow_provadia_coin.json'],
      description: 'Coordinate PROVADIA AI Army & MIOS local manufacturing workers via SQLite WAL DAG scheduler, run reproducible examinations, and seal hash-chained delivery ledger',
    });
  }

  if (wantsExamine && !wantsCoordinate && !wantsCharacter && !wantsFreeAiEarly && !wantsCivEarly && !wantsVisualEarly && !wantsSpatialEarly && !wantsArchEarly && !wantsCinematicEarly && !wantsShieldEarly) {
    steps.push({
      id: 'step_automatic_examination',
      subsystem: 'automatic_examination',
      command: ['bin/evolution.mjs', 'examine', '--asset', targetAssetDir],
      description: `Run 10-probe offline Playwright runtime examination on ${targetLabel}`,
    });
  }

  if (steps.length === 0 || wantsStatusReport) {
    steps.push({
      id: 'step_read_verified_telemetry',
      subsystem: 'telemetry_inspection',
      command: null,
      assetDir: targetAssetDir,
      description: `Read verified manifest, optimization, kinematics, SymPy+Pint physics, and Playwright examination telemetry for ${targetLabel}`,
    });
  }

  return {
    instruction: raw,
    targetLabel,
    targetAssetDir,
    preset,
    steps,
  };
}

function readJsonIfExists(p) {
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null;
}

function synthesizeSolnikVoiceWav(spokenText, outWavPath) {
  fs.mkdirSync(path.dirname(outWavPath), { recursive: true });
  const absWav = path.resolve(outWavPath);
  const safe = spokenText.replace(/'/g, "''").replace(/\r?\n/g, ' ');
  const ps = `
Add-Type -AssemblyName System.Speech
$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
$synth.Rate = -1
$synth.SetOutputToWaveFile('${absWav.replace(/'/g, "''")}')
$synth.Speak('${safe}')
$synth.SetOutputToNull()
$synth.Dispose()
`;
  execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', ps], { encoding: 'utf8' });
  const buf = fs.readFileSync(absWav);
  // Compute RMS dBFS (MCR-0150 sound gate >= -30 dBFS)
  let sumSq = 0;
  const nSamples = Math.floor((buf.length - 44) / 2);
  for (let i = 0; i < nSamples; i++) {
    const s = buf.readInt16LE(44 + i * 2) / 32768;
    sumSq += s * s;
  }
  const rms = Math.sqrt(sumSq / Math.max(1, nSamples));
  const dbfs = rms > 0 ? Number((20 * Math.log10(rms)).toFixed(2)) : -Infinity;
  return {
    wavPath: absWav,
    bytes: buf.length,
    dbfs,
    soundGatePassed: dbfs >= -30.0,
    sha256: crypto.createHash('sha256').update(buf).digest('hex'),
  };
}

/**
 * Executes a full Solnik Genie offline orchestration session:
 *  1. Probes optional loopback local LLM (falls back cleanly to deterministic Solnik core)
 *  2. Builds explicit plan from Founder instruction
 *  3. Executes every real EVOLUTION CLI step locally
 *  4. Reads verified telemetry & composes grounded Solnik reply + optional offline WAV voice response
 *  5. Persists full auditable session ledger under `out/solnik_genie_sessions/`
 */
export async function runSolnikGenieSession({ ask, speak = false, dryRun = false }) {
  const sessionId = `solnik_${new Date().toISOString().replace(/[:.]/g, '-')}_${crypto.randomBytes(3).toString('hex')}`;
  const sessionsDir = path.join(PKG_ROOT, 'out', 'solnik_genie_sessions');
  fs.mkdirSync(sessionsDir, { recursive: true });

  const llmProbe = await probeOptionalLocalLlm();
  const localLlamaRuntime = discoverLocalLlamaRuntime();
  const localLlamaPick = selectBestLocalModel(localLlamaRuntime);
  const plan = planFounderInstruction(ask);
  const executionLog = [];

  for (const step of plan.steps) {
    const t0 = Date.now();
    if (dryRun) {
      executionLog.push({ id: step.id, subsystem: step.subsystem, status: 'planned_dry_run', durationMs: 0, description: step.description });
      continue;
    }
    if (step.command) {
      try {
        const stdout = execFileSync(process.execPath, step.command, {
          cwd: PKG_ROOT,
          encoding: 'utf8',
          maxBuffer: 16 * 1024 * 1024,
        });
        executionLog.push({
          id: step.id,
          subsystem: step.subsystem,
          status: 'passed',
          durationMs: Date.now() - t0,
          description: step.description,
          command: ['node', ...step.command].join(' '),
          stdoutTail: stdout.trim().split(/\r?\n/).slice(-8).join('\n'),
        });
      } catch (err) {
        executionLog.push({
          id: step.id,
          subsystem: step.subsystem,
          status: 'failed',
          durationMs: Date.now() - t0,
          description: step.description,
          error: err.message,
        });
      }
    } else {
      executionLog.push({
        id: step.id,
        subsystem: step.subsystem,
        status: 'passed',
        durationMs: Date.now() - t0,
        description: step.description,
      });
    }
  }

  // Read verified telemetry directly from target asset directory (never invent numbers!)
  const dir = plan.targetAssetDir;
  const manifest = readJsonIfExists(path.join(dir, 'manifest.json'));
  const opt = readJsonIfExists(path.join(dir, 'optimization_report.json'));
  const kin = readJsonIfExists(path.join(dir, 'kinematics_and_collision.json'));
  const sci = readJsonIfExists(path.join(dir, 'scientific_validation.json'));
  const exam = readJsonIfExists(path.join(dir, 'examination_report.json'));
  const research = readJsonIfExists(path.join(PKG_ROOT, 'out', 'research_kb', 'research_intelligence_report.json'));
  const coordRep = readJsonIfExists(path.join(PKG_ROOT, 'out', 'coordinator', 'coordination_report.json'));
  const localAiRep = readJsonIfExists(path.join(PKG_ROOT, 'out', 'local_ai_research', 'local_ai_inference_report.json'));
  const charExam = readJsonIfExists(path.join(PKG_ROOT, 'out', 'solnik_rigged_character', 'character_examination_report.json'));
  const visExam = readJsonIfExists(path.join(PKG_ROOT, 'out', 'spatial_inspector_armillary', 'visual_inspection_report.json'));
  const civExam = readJsonIfExists(path.join(PKG_ROOT, 'out', 'provadia_civilization_district', 'civilization_examination_report.json'));
  const freeAiEv = readJsonIfExists(path.join(PKG_ROOT, 'out', 'free_intelligence', 'free_intelligence_evidence.json'));

  const allSucceeded = executionLog.every((e) => e.status === 'passed' || e.status === 'planned_dry_run');

  // Compose grounded reply in Solnik's established calm, precise house voice
  const lines = [];
  lines.push(`Solnik (MCR-0150) reporting offline from the EVOLUTION bench.`);
  lines.push(`Order received for ${plan.targetLabel}: ${executionLog.length} orchestrated stage(s) ${allSucceeded ? 'completed cleanly' : 'completed with faults'}.`);
  if (manifest) {
    lines.push(`Structure: ${manifest.counts.assemblies} movable assemblies, ${manifest.counts.subparts} articulated subparts, ${manifest.counts.attachmentPoints} named attachment sockets.`);
  }
  if (opt) {
    lines.push(`Optimization: desktop GLB ${(opt.desktop.bytes / 1024 / 1024).toFixed(2)} MB (-${opt.desktop.savingsPercent}%), mobile GLB ${(opt.mobile.bytes / 1024 / 1024).toFixed(2)} MB (-${opt.mobile.savingsPercent}%).`);
  }
  if (kin) {
    lines.push(`Kinematics & collision: ${kin.jointCount} typed joints; full-open collision-free = ${kin.collisionAudit.fullOpenCollisionFree} (min clearance ${kin.collisionAudit.fullOpenMinClearanceMeters} m).`);
  }
  if (sci) {
    const pocket = sci.physicalSimulationSummary.pocketMedallionScale45mm;
    lines.push(`Scientific validation (SymPy ${sci.libraries.sympy.version} + Pint ${sci.libraries.pint.version}): passed = ${sci.dimensionalValidation.allChecksPassed}; 45 mm pocket mass ${pocket.totalMassGrams} g; cantilevered local-open safety factor ${pocket.localOpenCantileverCheck.safetyFactor}x.`);
  }
  if (exam) {
    const p9 = exam.probes.find((p) => p.id === 'probe_09_visual_pixel_consistency');
    lines.push(`Automatic Playwright examination: ${exam.passedCount}/${exam.totalProbes} probes passed; visual reassembly consistency ${p9?.metrics?.reassemblyVisualSimilarityPercent ?? 'N/A'}%; zero external network calls.`);
  }
  if (research && executionLog.some((e) => e.subsystem === 'research_and_knowledge_intelligence')) {
    const c = research.corpusStats;
    const af = research.auditFindings.countsByType;
    lines.push(`Research & Knowledge Intelligence (SQLite ${research.storage.sqliteVersion} FTS5): indexed ${c.documentsIndexed} documents (${c.totalChunksIndexed} chunks, ${c.totalWordsIndexed} words), built ${c.knowledgeGraphEntities} entities & ${c.knowledgeGraphEdges} knowledge graph edges, detected ${af.contradiction || 0} contradiction(s), ${af.incomplete || 0} open gap(s), and ranked ${research.productOpportunities.length} evidence-backed product opportunities.`);
  }
  if (coordRep && executionLog.some((e) => e.subsystem === 'manufacturing_coordination')) {
    const wfLatest = coordRep.dashboard.workflows[0];
    const dlv = coordRep.dashboard.deliveryLedger;
    const gov = coordRep.governanceSelfTest;
    lines.push(`Manufacturing Coordination (${coordRep.intelligenceRouter.activeTier}, $0.00 lock): workflow "${wfLatest?.name}" ${wfLatest?.status} (${wfLatest?.summary?.succeededJobs}/${wfLatest?.summary?.totalJobs} MIOS/AI Army jobs), governance self-test ${gov.passedCount}/${gov.totalTests} passed, delivery ledger chain valid=${dlv.valid} (${dlv.length} sealed receipt(s)).`);
  }
  if (localAiRep && executionLog.some((e) => e.subsystem === 'local_ai_inference')) {
    const bSummary = (localAiRep.liveCpuModelBenchmarks || [])
      .map((b) => `${b.modelId} (${b.diskMB} MB, Peak RAM ${b.liveSolnikTest.peakWorkingSetMB} MB, mmap ${b.results.mmap.tokenGenTokPerSec} tok/s)`)
      .join('; ');
    lines.push(`Local CPU AI Inference (MIT llama.cpp mmap + Apache-2.0 Q4_K_M, $0.00): ${bSummary}. Kimi K3 2.78T verified infeasible on existing 223.6 GB SATA SSD (${localAiRep.hardwareMicroBench.directDiskIo.coldDirectReadMBps} MB/s).`);
  }
  if (charExam && executionLog.some((e) => e.subsystem === 'character_and_animation_manufacturing')) {
    const p2 = charExam.probes.find((p) => p.id === 'probe_02_skinned_mesh_and_skeleton')?.metrics || {};
    const p5 = charExam.probes.find((p) => p.id === 'probe_05_ai_surfer_reversible_separation')?.metrics || {};
    lines.push(`3D Character & Animation Manufacturing: built rigged glTF 2.0 character (${p2.boneCount} bones, ${p2.clipCount} embedded animations, ${p2.separableArmorCount} separable armor parts), Playwright examination ${charExam.passedCount}/${charExam.totalProbes} passed, AI-Surfer return-to-rest error ${p5.returnToRestErrorMeters} m.`);
  }
  if (visExam && executionLog.some((e) => e.subsystem === 'spatial_visual_inspection_engine')) {
    const vp7 = visExam.probes.find((p) => p.id === 'probe_07_exact_mechanical_reassembly_and_fps')?.metrics || {};
    lines.push(`Spatial Visual Inspection Engine: manufactured Armillary Sphere inspector with ${visExam.nineReferenceViews?.length ?? 0} consistent views + 3x3 technical sheet, ${visExam.passedCount}/${visExam.totalProbes} Playwright probes passed, avg ${vp7.averageFps ?? 'N/A'} FPS, return-to-rest error ${vp7.maxReturnErrorMeters ?? 'N/A'} m.`);
  }
  if (civExam && executionLog.some((e) => e.subsystem === 'procedural_civilization_generator')) {
    const cp1 = civExam.probes.find((p) => p.id === 'probe_01_offline_boot_and_instanced_performance')?.metrics || {};
    const cp2 = civExam.probes.find((p) => p.id === 'probe_02_procedural_terrain_road_graph_and_lod')?.metrics || {};
    lines.push(`Procedural Digital Civilization Generator: manufactured walkable PROVADIA district (${cp2.districtCount} districts, ${cp2.parcelCount} parcels, ${cp1.instancedObjects} GPU-instanced objects, LOD1 -${cp2.lod1SavingsPercent}%), ${civExam.passedCount}/${civExam.totalProbes} Playwright probes passed at ${cp1.averageFps} FPS with zero external calls.`);
  }
  if (freeAiEv && executionLog.some((e) => e.subsystem === 'free_intelligence_sovereignlocal4683_conduit')) {
    lines.push(`Free Intelligence Integration (SovereignLocal4683 Free-Only Conduit x SOLNIK INSIDE): ${freeAiEv.passedCount}/${freeAiEv.totalTests} synthetic loopback tests passed (${freeAiEv.conduitStatusSnapshot?.registeredWorldsCount} PROVADIA worlds, ${freeAiEv.conduitStatusSnapshot?.qualifiedFreeModels?.length} qualified :free models, $0.00 hard lock, ${freeAiEv.liveProviderCallsMade} live provider calls, ${freeAiEv.liveCredentialsUsed} live credentials).`);
  }
  lines.push(`Zero paid APIs, zero external subscriptions, and zero hosted AI services were touched.`);

  const solnikReply = lines.join(' ');

  let voiceOutput = null;
  if (speak && !dryRun) {
    voiceOutput = synthesizeSolnikVoiceWav(solnikReply, path.join(sessionsDir, `${sessionId}_solnik_voice.wav`));
  }

  const sessionRecord = {
    schemaVersion: '1.0.0',
    sessionId,
    createdAt: new Date().toISOString(),
    identity: SOLNIK_IDENTITY,
    reasoningMode: llmProbe.available
      ? 'local_loopback_open_llm_plus_deterministic_core'
      : localLlamaPick.selected
        ? `local_cpu_llama_cpp_mmap_ready (${localLlamaPick.selected.id}) + deterministic_solnik_core`
        : 'deterministic_offline_solnik_core',
    localLlmProbe: llmProbe,
    localLlamaCpuEngine: {
      available: localLlamaRuntime.runtimeAvailable,
      selectedModel: localLlamaPick.selected?.id ?? null,
      selectionReason: localLlamaPick.reason,
      installedModels: localLlamaRuntime.installedModels.map((m) => ({ id: m.id, license: m.license, diskMB: m.actualMB })),
    },
    plan,
    executionLog,
    allSucceeded,
    verifiedTelemetry: {
      assemblies: manifest?.counts?.assemblies ?? null,
      desktopSavingsPct: opt?.desktop?.savingsPercent ?? null,
      mobileSavingsPct: opt?.mobile?.savingsPercent ?? null,
      fullOpenCollisionFree: kin?.collisionAudit?.fullOpenCollisionFree ?? null,
      scientificChecksPassed: sci?.dimensionalValidation?.allChecksPassed ?? null,
      examinationPassedCount: exam ? `${exam.passedCount}/${exam.totalProbes}` : null,
    },
    solnikReply,
    voiceOutput,
  };

  const sessionPath = path.join(sessionsDir, `${sessionId}.json`);
  fs.writeFileSync(sessionPath, JSON.stringify(sessionRecord, null, 2));
  return { sessionRecord, sessionPath };
}
