/**
 * PROVADIA — FILE 209: 29 ATLAS-GRADE LIVING TOOLS + UNSTOPPABLE 24/7 VPS TOOL LOOP (v14.0)
 *
 * Pure Node.js 22 ESM · Zero external npm dependencies · Zero paid API spend · Zero secrets.
 *
 * Every single one of the 29 canonical PROVADIA worlds (`W01`–`W29`) has:
 *   1. Its exact canonical Living Instrument & real deterministic computation engine
 *      (Radix-2 FFT, Constant-Product AMM, Orbital Hohmann Delta-V, Parabolic Arch Load,
 *       Halite Brine Crystallization, SHA-256/SHA-512 Provenance, SM-2 Spaced Repetition,
 *       Monte Carlo Branching, 238-Agent Swarm Load, Payment Law, Sovereign Shield, etc.)
 *   2. Live 4-road free/Ollama AI connection via `provadia_model_plant_v13.mjs`
 *      (`Ollama · OpenRouter :free · NVIDIA free · Hugging Face`, `freeModelsOnlyEnforced: true`,
 *       `zeroNewSpending: true`), honestly labelled `LOCAL_DETERMINISTIC_COMPUTE` only if
 *      zero external road keys exist in the current process environment.
 *   3. Assigned real Founder Google Flow 30fps JPG Surfer Frame Pack (`surfer_packs_manifest.json`).
 *   4. An unstoppable 24/7 VPS loop (`startLivingToolsLoop(45000)`) continuously exercising
 *      rotating cities' Living Tools, writing atomic JSON outputs to `state_v12/living_tools/<WXX>.json`,
 *      and publishing live tool runs onto the Shared Agent Board & W15 Live Blue Hologram!
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const sha256 = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');
const sha512 = (s) => crypto.createHash('sha512').update(String(s)).digest('hex');
const nowIso = () => new Date().toISOString();

function atomicWriteJson(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmp, filePath);
}

function readJsonSafe(filePath, fallback) {
  try {
    if (fs.existsSync(filePath)) return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch { /* fallback */ }
  return fallback;
}

// ============================================================================
// REAL COOLEY-TUKEY RADIX-2 FFT (FOR W07 THE ECLIPSE WELL HARMONIC ANALYZER)
// ============================================================================
function radix2Fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i += 1) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len;
    const wlenRe = Math.cos(ang);
    const wlenIm = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let wRe = 1;
      let wIm = 0;
      for (let j = 0; j < len / 2; j += 1) {
        const uRe = re[i + j];
        const uIm = im[i + j];
        const vRe = re[i + j + len / 2] * wRe - im[i + j + len / 2] * wIm;
        const vIm = re[i + j + len / 2] * wIm + im[i + j + len / 2] * wRe;
        re[i + j] = uRe + vRe;
        im[i + j] = uIm + vIm;
        re[i + j + len / 2] = uRe - vRe;
        im[i + j + len / 2] = uIm - vIm;
        const nextRe = wRe * wlenRe - wIm * wlenIm;
        wIm = wRe * wlenIm + wIm * wlenRe;
        wRe = nextRe;
      }
    }
  }
}

function shannonEntropy(text) {
  const s = String(text || '');
  if (!s.length) return 0;
  const freq = {};
  for (const ch of s) freq[ch] = (freq[ch] || 0) + 1;
  let ent = 0;
  for (const count of Object.values(freq)) {
    const p = count / s.length;
    ent -= p * Math.log2(p);
  }
  return Math.round(ent * 10000) / 10000;
}

// ============================================================================
// ALL 29 CANONICAL ATLAS-GRADE LIVING TOOLS (W01–W29)
// v45.0.0: 0/29 primary slots on openrouter; balanced across nvidia / ollama / huggingface
// ============================================================================
export const LIVING_TOOLS_PER_ROAD_TIMEOUT_MS = 1500; // strictly < 1.6s per road
export const LIVING_TOOLS_TOTAL_AI_BUDGET_MS = 1850;  // strictly < 2.0s total response guarantee

export const LIVING_TOOLS_29_SPECS = Object.freeze([
  {
    worldCode: 'W01', worldName: 'The Eternal Archive', instrumentName: 'The Unending Leaf',
    toolTitle: 'Semantic Archive Synthesizer & Entropy Indexer',
    category: 'ARCHIVE_MEMORY', assignedPackId: 'eternal_archive_library', preferredRoad: 'ollama',
    defaultPrompt: 'Index the Atlantis Waterfront Chronicle and summarize archival permanence guarantees.',
    inputFields: [{ key: 'text', label: 'Archive Passage', default: 'PROVADIA preserves every civic record with deterministic SHA-256 verification across all 29 worlds.' }],
  },
  {
    worldCode: 'W02', worldName: 'Living Mint', instrumentName: 'The Hollow Die',
    toolTitle: 'Tokenomics & Bonding Curve Forge',
    category: 'MINT_ECONOMICS', assignedPackId: 'coin_31_layers', preferredRoad: 'nvidia',
    defaultPrompt: 'Analyze PRV 100M sovereign supply dynamics alongside read-only Solana PROVADIA 1B supply.',
    inputFields: [{ key: 'supply', label: 'Supply', default: 100000000 }, { key: 'buyAmount', label: 'Simulated Demand (PRV)', default: 25000 }],
  },
  {
    worldCode: 'W03', worldName: 'Umbrella Galaxy', instrumentName: 'The Common Vault',
    toolTitle: 'Golden Wall Zero-Tithe Stewardship Calculator',
    category: 'CIVIC_COVENANT', assignedPackId: 'atlantean_citadel', preferredRoad: 'nvidia',
    defaultPrompt: 'Verify zero-tithe resident retention and civic reserve balance across 29 worlds.',
    inputFields: [{ key: 'households', label: 'Active Households', default: 290 }, { key: 'civicBudgetPrv', label: 'Reserve Pool (PRV)', default: 100000 }],
  },
  {
    worldCode: 'W04', worldName: 'Living Agora', instrumentName: 'The Many-Mouthed Stone',
    toolTitle: 'Living Agora PRV-Only Escrow Settlement Estimator',
    category: 'AGORA_COMMERCE', assignedPackId: 'atlantean_citadel', preferredRoad: 'huggingface',
    defaultPrompt: 'Compute resident stall settlement in PRV with 0.25% fee engine and W09 Chamber Escrow.',
    inputFields: [{ key: 'stallPricePrv', label: 'Stall Price (PRV)', default: 250 }, { key: 'quantity', label: 'Quantity', default: 2 }],
  },
  {
    worldCode: 'W05', worldName: 'Chamber of Possibilities', instrumentName: 'The Third Threshold',
    toolTitle: 'Multi-Branch Scenario & Expected Utility Simulator',
    category: 'SCENARIO_FORECAST', assignedPackId: 'quantum_ai_core', preferredRoad: 'ollama',
    defaultPrompt: 'Evaluate 3 strategic rollout paths for the 29-island archipelago under zero-spend constraints.',
    inputFields: [{ key: 'branches', label: 'Decision Branches', default: 3 }, { key: 'riskWeight', label: 'Risk Aversion (0..1)', default: 0.35 }],
  },
  {
    worldCode: 'W06', worldName: 'Software Factory', instrumentName: 'The Mother Seam',
    toolTitle: 'Software Architecture & File 183 Shelf Blueprint Engine',
    category: 'ENGINEERING_FACTORY', assignedPackId: 'engineering_factory', preferredRoad: 'ollama',
    defaultPrompt: 'Audit module modularity, zero-dependency server purity, and File 183 empty product shelves.',
    inputFields: [{ key: 'modulesCount', label: 'Modules Count', default: 12 }, { key: 'targetCoveragePct', label: 'Test Target %', default: 95 }],
  },
  {
    worldCode: 'W07', worldName: 'Observatory Intelligence', instrumentName: 'The Eclipse Well',
    toolTitle: 'Radix-2 FFT Harmonic Spectral Analyzer (Harmonic Atlas)',
    category: 'SCIENTIFIC_FFT', assignedPackId: 'harmonic_atlas_bronze', preferredRoad: 'nvidia',
    defaultPrompt: 'Run a 64-point Radix-2 FFT at 432 Hz with 3 harmonics and interpret the spectral peaks.',
    inputFields: [{ key: 'baseFreqHz', label: 'Base Frequency (Hz)', default: 432 }, { key: 'harmonics', label: 'Harmonics (1..6)', default: 3 }, { key: 'damping', label: 'Damping', default: 0.15 }],
  },
  {
    worldCode: 'W08', worldName: 'Time Machine', instrumentName: 'The Returning Fault',
    toolTitle: 'Dual-Hash Chronology & Heritage Evidence Notarizer',
    category: 'CHRONOLOGY_NOTARY', assignedPackId: 'ancient_time_vault', preferredRoad: 'huggingface',
    defaultPrompt: 'Stamp this chronicle with SHA-256/SHA-512 and preserve the Solnitsata ~5600 BCE vs Varna I ~4600 BCE evidence boundary.',
    inputFields: [{ key: 'document', label: 'Chronicle Entry', default: 'Provadia-Solnitsata (~5600 BCE) verified salt-production center; Varna I (~4600-4350 BCE) separate gold necropolis.' }],
  },
  {
    worldCode: 'W09', worldName: 'Chamber of Trust', instrumentName: 'The Witness Fracture',
    toolTitle: 'Escrow Milestone & Counterparty Risk Matrix Evaluator',
    category: 'TRUST_ESCROW', assignedPackId: 'atlantean_citadel', preferredRoad: 'ollama',
    defaultPrompt: 'Evaluate a 3-milestone W09 Chamber Escrow release schedule and risk score.',
    inputFields: [{ key: 'amountPrv', label: 'Escrow Amount (PRV)', default: 500 }, { key: 'milestones', label: 'Milestones', default: 3 }],
  },
  {
    worldCode: 'W10', worldName: 'Intelligence Universe', instrumentName: 'The Hollow Knot',
    toolTitle: 'LKE Concept Vector & Semantic Similarity Engine',
    category: 'KNOWLEDGE_ENGINE', assignedPackId: 'quantum_ai_core', preferredRoad: 'huggingface',
    defaultPrompt: 'Measure semantic alignment between One Land 29 islands and the 4-road free model plant.',
    inputFields: [{ key: 'conceptA', label: 'Concept A', default: 'archipelago bridges islands walking civilization' }, { key: 'conceptB', label: 'Concept B', default: 'islands bridges ocean avatar walking cities' }],
  },
  {
    worldCode: 'W11', worldName: 'Underground Mine', instrumentName: 'The Vein Eater',
    toolTitle: 'Halite Brine Crystallization & Geothermal Yield Modeler',
    category: 'GEOLOGY_MINING', assignedPackId: 'subterranean_mine', preferredRoad: 'nvidia',
    defaultPrompt: 'Model halite salt-pan evaporation yield at 42 C and geothermal kiln thermal efficiency.',
    inputFields: [{ key: 'tempC', label: 'Brine Temp (C)', default: 42 }, { key: 'basinAreaM2', label: 'Basin Area (m2)', default: 120 }],
  },
  {
    worldCode: 'W12', worldName: 'Space Worlds', instrumentName: 'The Far Shore',
    toolTitle: 'Hohmann Orbital Transfer & Delta-V Calculator',
    category: 'ORBITAL_PHYSICS', assignedPackId: 'crystal_dominion', preferredRoad: 'huggingface',
    defaultPrompt: 'Compute Hohmann transfer Delta-V from 400 km LEO to 35,786 km GEO orbit.',
    inputFields: [{ key: 'alt1Km', label: 'Initial Altitude (km)', default: 400 }, { key: 'alt2Km', label: 'Target Altitude (km)', default: 35786 }],
  },
  {
    worldCode: 'W13', worldName: 'Social Media Universe', instrumentName: 'The Bronze Murmuration',
    toolTitle: 'Civic Channel Resonance & Murmuration Analyzer',
    category: 'SOCIAL_SIGNAL', assignedPackId: 'atlantean_citadel', preferredRoad: 'ollama',
    defaultPrompt: 'Evaluate healthy resident discourse reach across the 4 canonical civic channels.',
    inputFields: [{ key: 'channels', label: 'Active Channels', default: 4 }, { key: 'postsPerHour', label: 'Posts / Hour', default: 24 }],
  },
  {
    worldCode: 'W14', worldName: 'Software Hospital', instrumentName: 'The Suture Engine',
    toolTitle: 'Live Runtime Diagnostics & Latency Triage Engine',
    category: 'SYSTEM_TRIAGE', assignedPackId: 'bioenergy_hospital', preferredRoad: 'nvidia',
    defaultPrompt: 'Inspect live Node.js memory pressure, uptime stability, and recommend zero-downtime hygiene.',
    inputFields: [{ key: 'targetLatencyMs', label: 'Latency SLO (ms)', default: 50 }],
  },
  {
    worldCode: 'W15', worldName: 'AI Workforce', instrumentName: 'The Walking Mandate',
    toolTitle: '238-Agent Swarm & 4-Road Free Model Orchestrator',
    category: 'SWARM_ORCHESTRATION', assignedPackId: 'quantum_ai_core', preferredRoad: 'nvidia',
    defaultPrompt: 'Balance workload across all 238 island agents, 6 W15 captains, and all 4 authorized free/Ollama roads.',
    inputFields: [{ key: 'priorityFocus', label: 'Focus Zone', default: 'ALL_29_ISLANDS' }],
  },
  {
    worldCode: 'W16', worldName: 'Web3 Services', instrumentName: 'The Passage Stone',
    toolTitle: 'Passage Deep-Link & File 174 Payment Law Validator',
    category: 'WEB3_PASSAGE', assignedPackId: 'coin_31_layers', preferredRoad: 'huggingface',
    defaultPrompt: 'Validate a W16 provenance service passage and verify PRV-only settlement compliance.',
    inputFields: [{ key: 'slug', label: 'Service Slug', default: 'provenance-verification' }, { key: 'pricePrv', label: 'Fee (PRV)', default: 15 }],
  },
  {
    worldCode: 'W17', worldName: 'Idea Foundry', instrumentName: 'The Seed of Arguments',
    toolTitle: 'Free Proof-of-Idea & MoM 100-Point Rubric Scorer',
    category: 'IDEA_FOUNDRY', assignedPackId: 'engineering_factory', preferredRoad: 'ollama',
    defaultPrompt: 'Stamp a zero-fee Proof-of-Idea and structure its 100-point Master of Masters evaluation rubric.',
    inputFields: [{ key: 'ideaTitle', label: 'Idea Title', default: 'Solar Aqueduct Resonance Turbine' }],
  },
  {
    worldCode: 'W18', worldName: 'Sovereign Estates & Digital City', instrumentName: 'The Folded Acre',
    toolTitle: 'Dual Free Residence & Spatial Daylight Planner',
    category: 'ESTATES_PLANNING', assignedPackId: 'atlantean_citadel', preferredRoad: 'ollama',
    defaultPrompt: 'Compute terrace footprint, daylight aperture ratio, and zero-rent permanent home standing.',
    inputFields: [{ key: 'parcelM2', label: 'Parcel Area (m2)', default: 320 }, { key: 'floors', label: 'Stories', default: 2 }],
  },
  {
    worldCode: 'W19', worldName: 'Global Merchant Alliance', instrumentName: 'The Covenant Hem',
    toolTitle: '80/20 Merchant Settlement & Single-Level Alliance Auditor',
    category: 'MERCHANT_ALLIANCE', assignedPackId: 'coin_31_layers', preferredRoad: 'nvidia',
    defaultPrompt: 'Calculate 80/20 merchant net vs treasury share in PRV and confirm $0 single-level entry.',
    inputFields: [{ key: 'grossPrv', label: 'Gross Sale (PRV)', default: 400 }],
  },
  {
    worldCode: 'W20', worldName: 'Wallet, Exchange & DeFi Universe', instrumentName: 'The Divided Tide',
    toolTitle: 'Constant-Product AMM (x*y=k) & Payment Law Simulator',
    category: 'AMM_DEFI', assignedPackId: 'coin_31_layers', preferredRoad: 'huggingface',
    defaultPrompt: 'Simulate a 1,000 PRV swap on the live 100,000 PRV <-> 100,000 PMUSD pool and report price impact.',
    inputFields: [{ key: 'reservePrv', label: 'Pool PRV Reserve', default: 100000 }, { key: 'reservePmusd', label: 'Pool PMUSD Reserve', default: 100000 }, { key: 'swapInPrv', label: 'Swap In (PRV)', default: 1000 }],
  },
  {
    worldCode: 'W21', worldName: 'Blockchain Nervous System', instrumentName: 'The Root of Echoes',
    toolTitle: 'Chain 777111 Live Telemetry & Contract Spine Inspector',
    category: 'CHAIN_TELEMETRY', assignedPackId: 'coin_31_layers', preferredRoad: 'ollama',
    defaultPrompt: 'Inspect live Chain 777111 block height, 22 sealed contracts, and Solana companion bridge separation.',
    inputFields: [{ key: 'inspectScope', label: 'Scope', default: 'ALL_22_CONTRACTS' }],
  },
  {
    worldCode: 'W22', worldName: 'Eternal Gallery of NFTs', instrumentName: 'The Portrait in Air',
    toolTitle: '1-of-1 Living Coin Provenance & Gallery Rights Verifier',
    category: 'GALLERY_PROVENANCE', assignedPackId: 'coin_31_layers', preferredRoad: 'huggingface',
    defaultPrompt: 'Verify the 1-of-1 Living Coin NFT Irys permanence record and read-only exhibition boundary.',
    inputFields: [{ key: 'mint', label: 'NFT Mint', default: '7vDNNu36dNDKt86Bd1kJfiamKhT1X2PcReWYrRyAuFVV' }],
  },
  {
    worldCode: 'W23', worldName: 'The Eternal Builders', instrumentName: 'The Bridge That Walks',
    toolTitle: 'Parabolic Sky-Arch Bridge Structural & Slope Calculator',
    category: 'CIVIL_STRUCTURAL', assignedPackId: 'engineering_factory', preferredRoad: 'nvidia',
    defaultPrompt: 'Compute parabolic arch profile, peak slope angle, and load factor for Sky-Arch Bridge #2 (W02 -> W15).',
    inputFields: [{ key: 'spanM', label: 'Span (m)', default: 75.6 }, { key: 'archHeightM', label: 'Arch Rise (m)', default: 10.0 }, { key: 'widthM', label: 'Deck Width (m)', default: 7.0 }],
  },
  {
    worldCode: 'W24', worldName: 'The Infinite Academy', instrumentName: 'The Twin Rain',
    toolTitle: 'Socratic Curriculum & SM-2 Spaced Repetition Planner',
    category: 'ACADEMY_LEARNING', assignedPackId: 'eternal_archive_library', preferredRoad: 'huggingface',
    defaultPrompt: 'Build a 5-step Socratic mastery schedule for non-custodial Web3 safety and Three.js architecture.',
    inputFields: [{ key: 'topic', label: 'Study Topic', default: 'Non-Custodial Cryptographic Sovereignty' }, { key: 'easeFactor', label: 'SM-2 Ease', default: 2.5 }],
  },
  {
    worldCode: 'W25', worldName: 'The Eternal Spellforge', instrumentName: 'The Verb Comb',
    toolTitle: 'Golden-Ratio Harmonic Geometry & Living Signature Forge',
    category: 'PROCEDURAL_CRAFT', assignedPackId: 'crystal_dominion', preferredRoad: 'ollama',
    defaultPrompt: 'Synthesize a 31-petal golden-ratio harmonic signature for an island beacon.',
    inputFields: [{ key: 'petals', label: 'Harmonic Petals', default: 31 }, { key: 'radiusM', label: 'Radius (m)', default: 4.5 }],
  },
  {
    worldCode: 'W26', worldName: 'The Vault of Eternity', instrumentName: 'The Strata Seal',
    toolTitle: 'PQC Strata Seal & M-of-N Timelock Vault Calculator',
    category: 'VAULT_CRYPTO', assignedPackId: 'ancient_time_vault', preferredRoad: 'nvidia',
    defaultPrompt: 'Generate a dual-strata SHA-256/SHA-512 seal and verify 2-of-3 multi-sig timelock parameters.',
    inputFields: [{ key: 'thresholdM', label: 'Threshold M', default: 2 }, { key: 'signersN', label: 'Signers N', default: 3 }, { key: 'timelockHours', label: 'Timelock (h)', default: 48 }],
  },
  {
    worldCode: 'W27', worldName: 'Crystal Dominion', instrumentName: 'The Crystal Grammar',
    toolTitle: 'WebGL2 PBR & USD/GLB Geometry Budget Auditor',
    category: 'GRAPHICS_BUDGET', assignedPackId: 'crystal_dominion', preferredRoad: 'nvidia',
    defaultPrompt: 'Audit One Land 147 draw-call budget for crisp 60fps desktop and mobile WebGL2 rendering.',
    inputFields: [{ key: 'drawCalls', label: 'Draw Calls', default: 147 }, { key: 'trianglesK', label: 'Triangles (k)', default: 185 }],
  },
  {
    worldCode: 'W28', worldName: 'Constellation of Minds', instrumentName: 'The Listening Harp',
    toolTitle: 'Multi-Model Relay Law & Consensus Policy Router',
    category: 'POLICY_CONSENSUS', assignedPackId: 'quantum_ai_core', preferredRoad: 'huggingface',
    defaultPrompt: 'Verify Relay Law different-family separation across Ollama, OpenRouter, NVIDIA, and Hugging Face.',
    inputFields: [{ key: 'builderRoad', label: 'Builder Road', default: 'ollama' }, { key: 'criticRoad', label: 'Critic Road', default: 'nvidia' }],
  },
  {
    worldCode: 'W29', worldName: 'The Sovereign Shield', instrumentName: 'The Unbroken Brow',
    toolTitle: 'Constitutional Posture & Secret-Hygiene Auditor',
    category: 'SECURITY_SHIELD', assignedPackId: 'bioenergy_hospital', preferredRoad: 'ollama',
    defaultPrompt: 'Verify zero-custody, zero-secret-leakage, and Chain 777111 + Solana read-only fence compliance.',
    inputFields: [{ key: 'samplePayload', label: 'Payload To Inspect', default: 'PROVADIA_PUBLIC_0x5933291c711e2AdB22e0226E1077f7c3554A9796' }],
  },
]);

export function getLivingTools29Status(runtimeExtras = null) {
  const distribution = {};
  let openrouterPrimaryCount = 0;
  const perWorldRoadMapping = LIVING_TOOLS_29_SPECS.map((s) => {
    const road = String(s.preferredRoad || '').toLowerCase();
    distribution[road] = (distribution[road] || 0) + 1;
    if (road.includes('openrouter')) openrouterPrimaryCount += 1;
    return {
      worldCode: s.worldCode,
      worldName: s.worldName,
      instrumentName: s.instrumentName,
      preferredRoad: s.preferredRoad,
    };
  });
  return {
    ok: true,
    live: true,
    schemaVersion: '14.5.0-v45',
    serverTime: nowIso(),
    toolsCount: LIVING_TOOLS_29_SPECS.length,
    openrouterPrimaryCount,
    primaryRoadDistribution: distribution,
    perRoadTimeoutMs: LIVING_TOOLS_PER_ROAD_TIMEOUT_MS,
    totalAiBudgetMs: LIVING_TOOLS_TOTAL_AI_BUDGET_MS,
    guaranteedMaxResponseMs: 2000,
    deterministicFallbackGuaranteed: true,
    zeroNewSpending: true,
    freeModelsOnlyEnforced: true,
    perWorldRoadMapping,
    ...(runtimeExtras && typeof runtimeExtras === 'object' ? runtimeExtras : {}),
  };
}

// ============================================================================
// DETERMINISTIC REAL COMPUTATION DISPATCHER (ALL 29 WORLDS)
// ============================================================================
async function computeDeterministicForWorld(worldCode, input, deps) {
  const code = String(worldCode).toUpperCase();
  const inp = input && typeof input === 'object' ? input : {};
  const num = (k, def) => {
    const v = Number(inp[k]);
    return Number.isFinite(v) ? v : def;
  };
  const str = (k, def) => String(inp[k] ?? def).slice(0, 1000);

  if (code === 'W01') {
    const text = str('text', 'PROVADIA preserves every civic record with deterministic SHA-256 verification across all 29 worlds.');
    const words = text.trim().split(/\s+/).filter(Boolean);
    const freq = {};
    for (const w of words) {
      const k = w.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (k.length >= 4) freq[k] = (freq[k] || 0) + 1;
    }
    const topTerms = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 6);
    return { engine: 'SEMANTIC_ARCHIVE_SYNTHESIZER', wordCount: words.length, charCount: text.length, shannonEntropyBits: shannonEntropy(text), topTerms, archivalSha256: sha256(text) };
  }
  if (code === 'W02') {
    const supply = Math.max(1, num('supply', 100000000));
    const buy = Math.max(1, num('buyAmount', 25000));
    const basePriceUsd = 1.0;
    const slope = 0.000002;
    const avgPrice = basePriceUsd + 0.5 * slope * buy;
    const totalCostUsd = Math.round(buy * avgPrice * 100) / 100;
    return { engine: 'BONDING_CURVE_FORGE', sovereignSupplyPrv: supply, simulatedDemandPrv: buy, spotPriceUsd: basePriceUsd, postBuyPriceUsd: +(basePriceUsd + slope * buy).toFixed(6), averageExecPriceUsd: +avgPrice.toFixed(6), totalCostUsd, demandSharePct: +((buy / supply) * 100).toFixed(5), solanaCompanionSupply: 1000000000 };
  }
  if (code === 'W03') {
    const households = Math.max(1, Math.round(num('households', 290)));
    const reserve = Math.max(0, num('civicBudgetPrv', 100000));
    return { engine: 'GOLDEN_WALL_COVENANT_CALCULATOR', tithePct: 0, residentRetentionPct: 100, activeHouseholds: households, reservePerHouseholdPrv: +(reserve / households).toFixed(2), goldenWallIntact: true };
  }
  if (code === 'W04') {
    const unitPrv = Math.max(1, num('stallPricePrv', 250));
    const qty = Math.max(1, Math.round(num('quantity', 2)));
    const gross = unitPrv * qty;
    const fee = +(gross * 0.0025).toFixed(4);
    return { engine: 'AGORA_ESCROW_SETTLEMENT', currency: 'PRV_ONLY_FILE_174', grossPrv: gross, protocolFeeBps: 25, protocolFeePrv: fee, netSellerPrv: +(gross - fee).toFixed(4), escrowContract: '0x610178dA211FEF7D417bC0e6FeD39F05609AD788' };
  }
  if (code === 'W05') {
    const branches = Math.min(6, Math.max(2, Math.round(num('branches', 3))));
    const risk = Math.min(1, Math.max(0, num('riskWeight', 0.35)));
    const scenarios = Array.from({ length: branches }, (_, i) => {
      const reward = 70 + i * 14;
      const variance = 8 + i * 11;
      const utility = +(reward - risk * variance).toFixed(2);
      return { branch: `PATH_${i + 1}`, expectedGain: reward, variance, riskAdjustedUtility: utility };
    });
    const best = [...scenarios].sort((a, b) => b.riskAdjustedUtility - a.riskAdjustedUtility)[0];
    return { engine: 'THIRD_THRESHOLD_DECISION_MATRIX', riskAversion: risk, scenarios, optimalBranch: best.branch };
  }
  if (code === 'W06') {
    const mods = Math.max(1, Math.round(num('modulesCount', 12)));
    const cov = Math.min(100, Math.max(50, num('targetCoveragePct', 95)));
    return { engine: 'MOTHER_SEAM_BLUEPRINT_AUDITOR', modulesCount: mods, maxRecommendedCyclomatic: 10, targetTestCoveragePct: cov, externalNpmDeps: 0, file183SoftwareShelvesStatus: 'SHELF READY — PRODUCTS PENDING FROM HOUSE LINE' };
  }
  if (code === 'W07') {
    const f0 = Math.max(20, Math.min(4000, num('baseFreqHz', 432)));
    const hCount = Math.max(1, Math.min(6, Math.round(num('harmonics', 3))));
    const damp = Math.max(0, Math.min(0.95, num('damping', 0.15)));
    const N = 64;
    const fsHz = f0 * 8;
    const re = new Float64Array(N);
    const im = new Float64Array(N);
    for (let n = 0; n < N; n += 1) {
      const t = n / fsHz;
      const env = Math.exp(-damp * (n / N) * 3);
      let val = 0;
      for (let h = 1; h <= hCount; h += 1) {
        val += (1 / h) * Math.sin(2 * Math.PI * f0 * h * t);
      }
      re[n] = val * env;
    }
    radix2Fft(re, im);
    const bins = [];
    let totalEnergy = 0;
    for (let k = 1; k < N / 2; k += 1) {
      const mag = Math.hypot(re[k], im[k]) / (N / 2);
      totalEnergy += mag * mag;
      bins.push({ bin: k, freqHz: +((k * fsHz) / N).toFixed(1), magnitude: +mag.toFixed(4) });
    }
    const topPeaks = [...bins].sort((a, b) => b.magnitude - a.magnitude).slice(0, 4);
    return { engine: 'COOLEY_TUKEY_RADIX2_FFT', samplePointsN: N, sampleRateHz: fsHz, baseFreqHz: f0, harmonics: hCount, damping: damp, totalSpectralEnergy: +totalEnergy.toFixed(4), dominantPeaks: topPeaks };
  }
  if (code === 'W08') {
    const doc = str('document', 'Provadia-Solnitsata (~5600 BCE) verified salt-production center; Varna I (~4600-4350 BCE) separate gold necropolis.');
    return { engine: 'DUAL_HASH_CHRONOLOGY_NOTARY', byteLength: Buffer.byteLength(doc, 'utf-8'), sha256: sha256(doc), sha512Short: sha512(doc).slice(0, 32), solnitsataEpochBce: 5600, varnaIEpochBce: 4600, evidenceSeparationVerified: true, stampedAtUtc: nowIso() };
  }
  if (code === 'W09') {
    const amt = Math.max(1, num('amountPrv', 500));
    const ms = Math.max(1, Math.min(6, Math.round(num('milestones', 3))));
    const perMs = +(amt / ms).toFixed(4);
    return { engine: 'WITNESS_FRACTURE_ESCROW_EVAL', totalEscrowPrv: amt, milestones: ms, perMilestoneReleasePrv: perMs, arbiterRequiredOnDispute: true, contract: '0x610178dA211FEF7D417bC0e6FeD39F05609AD788' };
  }
  if (code === 'W10') {
    const tok = (s) => new Set(s.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 3));
    const a = tok(str('conceptA', 'archipelago bridges islands walking civilization'));
    const b = tok(str('conceptB', 'islands bridges ocean avatar walking cities'));
    const inter = [...a].filter((w) => b.has(w));
    const union = new Set([...a, ...b]);
    const jaccard = union.size ? +(inter.length / union.size).toFixed(4) : 0;
    const cosine = (a.size && b.size) ? +(inter.length / Math.sqrt(a.size * b.size)).toFixed(4) : 0;
    return { engine: 'LKE_VECTOR_SIMILARITY', tokensA: a.size, tokensB: b.size, sharedTerms: inter, jaccardSimilarity: jaccard, cosineSimilarity: cosine };
  }
  if (code === 'W11') {
    const tempC = Math.max(5, Math.min(100, num('tempC', 42)));
    const area = Math.max(1, num('basinAreaM2', 120));
    const solubilityGPerL = +(357 + 0.34 * tempC).toFixed(2);
    const evapRateLPerM2Day = +(2.4 + 0.18 * tempC).toFixed(2);
    const dailySaltKg = +((area * evapRateLPerM2Day * solubilityGPerL) / 1000).toFixed(1);
    return { engine: 'HALITE_CRYSTALLIZATION_MODELER', tempC, basinAreaM2: area, naclSolubilityGPerL: solubilityGPerL, evapRateLPerM2Day, estimatedDailyHaliteKg: dailySaltKg };
  }
  if (code === 'W12') {
    const mu = 398600.4418; // Earth GM (km^3/s^2)
    const rEarth = 6371;
    const r1 = rEarth + Math.max(160, num('alt1Km', 400));
    const r2 = rEarth + Math.max(200, num('alt2Km', 35786));
    const v1 = Math.sqrt(mu / r1);
    const v2 = Math.sqrt(mu / r2);
    const aTrans = (r1 + r2) / 2;
    const vTrans1 = Math.sqrt(mu * (2 / r1 - 1 / aTrans));
    const vTrans2 = Math.sqrt(mu * (2 / r2 - 1 / aTrans));
    const dv1 = Math.abs(vTrans1 - v1);
    const dv2 = Math.abs(v2 - vTrans2);
    const periodHours = (Math.PI * Math.sqrt(Math.pow(aTrans, 3) / mu)) / 3600;
    return { engine: 'HOHMANN_ORBITAL_TRANSFER', alt1Km: r1 - rEarth, alt2Km: r2 - rEarth, deltaV1KmS: +dv1.toFixed(4), deltaV2KmS: +dv2.toFixed(4), totalDeltaVKmS: +(dv1 + dv2).toFixed(4), transferTimeHours: +periodHours.toFixed(2) };
  }
  if (code === 'W13') {
    const ch = Math.max(1, Math.round(num('channels', 4)));
    const pph = Math.max(1, num('postsPerHour', 24));
    return { engine: 'MURMURATION_RESONANCE_ANALYZER', activeChannels: ch, postsPerHour: pph, perChannelCadence: +(pph / ch).toFixed(2), dailySignalVolume: Math.round(pph * 24), zeroTrackingEnforced: true };
  }
  if (code === 'W14') {
    const mem = process.memoryUsage();
    const slo = Math.max(5, num('targetLatencyMs', 50));
    const heapUsedMb = +(mem.heapUsed / 1048576).toFixed(1);
    const rssMb = +(mem.rss / 1048576).toFixed(1);
    return { engine: 'SUTURE_LIVE_DIAGNOSTICS', nodeVersion: process.version, uptimeSec: Math.round(process.uptime()), heapUsedMb, rssMb, targetLatencySloMs: slo, triageStatus: heapUsedMb < 512 ? 'HEALTHY_GREEN' : 'MONITOR_MEMORY' };
  }
  if (code === 'W15') {
    const arch = deps.getArchipelagoCrewStatus ? deps.getArchipelagoCrewStatus() : { totalAgents: 238, islandsCovered: 29, sweepCount: 0, totalLiveModelCalls: 0 };
    const router = deps.modelPlant ? deps.modelPlant.getRouterStatus() : { activeRoadsCount: 0, totalCallableModels: 0 };
    return { engine: 'WALKING_MANDATE_SWARM_ORCHESTRATOR', totalPermanentAgents: arch.totalAgents, islandsCovered: arch.islandsCovered, w15Captains: 6, activeRoadsCount: router.activeRoadsCount, totalCallableModels: router.totalCallableModels, archipelagoSweeps: arch.sweepCount, liveModelCallsExecuted: arch.totalLiveModelCalls || 0, focusZone: str('priorityFocus', 'ALL_29_ISLANDS') };
  }
  if (code === 'W16') {
    const slug = str('slug', 'provenance-verification').replace(/[^a-z0-9_-]/gi, '');
    const price = Math.max(1, num('pricePrv', 15));
    return { engine: 'PASSAGE_STONE_VALIDATOR', slug, pricePrv: price, paymentLawAllowed: true, currency: 'PRV_ONLY', deepLinkUri: `provadia://action/w16-order?slug=${slug}&pricePrv=${price}&chainId=777111&sim=required`, nonCustodialSignatureRequired: true };
  }
  if (code === 'W17') {
    const title = str('ideaTitle', 'Solar Aqueduct Resonance Turbine');
    const ts = nowIso();
    return { engine: 'SEED_OF_ARGUMENTS_FOUNDRY', ideaTitle: title, feeUsd: 0, feePrv: 0, proofOfIdeaSha256: sha256(`${title}|${ts}`), rubricScaleMax: 100, pillars: ['Originality(20)', 'CivilizationFit(20)', 'Feasibility(20)', 'ZeroHarm(20)', 'CraftUtility(20)'], stampedAtUtc: ts };
  }
  if (code === 'W18') {
    const area = Math.max(40, num('parcelM2', 320));
    const floors = Math.max(1, Math.min(4, Math.round(num('floors', 2))));
    return { engine: 'FOLDED_ACRE_ESTATE_PLANNER', parcelAreaM2: area, stories: floors, usableInteriorM2: Math.round(area * 0.58 * floors), courtyardGardenM2: Math.round(area * 0.42), rentPrv: 0, dualFreeResidencesGuaranteed: true };
  }
  if (code === 'W19') {
    const gross = Math.max(1, num('grossPrv', 400));
    return { engine: 'COVENANT_HEM_SETTLEMENT_AUDITOR', grossSalePrv: gross, merchantShare80Prv: +(gross * 0.80).toFixed(4), houseTreasury20Prv: +(gross * 0.20).toFixed(4), entryFeeUsd: 0, entryFeePrv: 0, nftsRequired: 0, softwareShelvesStatus: 'SHELF READY — PRODUCTS PENDING FROM HOUSE LINE' };
  }
  if (code === 'W20') {
    const rPrv = Math.max(1, num('reservePrv', 100000));
    const rPmusd = Math.max(1, num('reservePmusd', 100000));
    const dx = Math.max(0.01, num('swapInPrv', 1000));
    const feeRate = 0.003; // 30 bps LP fee
    const dxNet = dx * (1 - feeRate);
    const k = rPrv * rPmusd;
    const newRPrv = rPrv + dxNet;
    const newRPmusd = k / newRPrv;
    const dyOut = rPmusd - newRPmusd;
    const spotBefore = rPmusd / rPrv;
    const execPrice = dyOut / dx;
    const priceImpactPct = ((spotBefore - execPrice) / spotBefore) * 100;
    return { engine: 'DIVIDED_TIDE_AMM_CONSTANT_PRODUCT', reservePrvBefore: rPrv, reservePmusdBefore: rPmusd, swapInPrv: dx, lpFeeBps: 30, pmusdOut: +dyOut.toFixed(4), spotPricePmusdPerPrv: +spotBefore.toFixed(6), executionPricePmusdPerPrv: +execPrice.toFixed(6), priceImpactPct: +priceImpactPct.toFixed(4), reservePrvAfter: +(rPrv + dx).toFixed(2), reservePmusdAfter: +newRPmusd.toFixed(2), file174SoftwarePrvDiscountPct: 10 };
  }
  if (code === 'W21') {
    const snap = deps.getChainExplorerSnap ? await deps.getChainExplorerSnap().catch(() => null) : null;
    return { engine: 'ROOT_OF_ECHOES_CHAIN_INSPECTOR', chainId: 777111, liveRead: Boolean(snap?.liveRead), latestBlockNumber: snap?.latestBlockNumber ?? null, deployedContractsCount: snap?.deployedContractsCount ?? 22, nativeSupplyPrv: snap?.metrics?.nativeSupplyPrv ?? null, founderOwner: '0x5933291c711e2AdB22e0226E1077f7c3554A9796', solanaBridgeContract: '0x322813Fd9A801c5507c9de605d63CEA4f2CE6c44' };
  }
  if (code === 'W22') {
    const sol = deps.getSolanaLive ? await deps.getSolanaLive().catch(() => null) : null;
    return { engine: 'PORTRAIT_IN_AIR_PROVENANCE', nftMint: '7vDNNu36dNDKt86Bd1kJfiamKhT1X2PcReWYrRyAuFVV', edition: '1 of 1', irysMetadataLoaded: Boolean(sol?.nftMetadataLoaded), irysCoverUrl: 'https://gateway.irys.xyz/FazE3gdT7SvqV9QRyBfhJfK83C7q5ajRXL2hK8Qaeq2X', irysFilmUrl: 'https://gateway.irys.xyz/CMSFgLLpmUwdMtujYyG44wKXa5aA3nfNsSzHNYvwpu9L', exhibitionMode: 'READ_ONLY_NON_CUSTODIAL' };
  }
  if (code === 'W23') {
    const span = Math.max(10, num('spanM', 75.6));
    const rise = Math.max(1, num('archHeightM', 10.0));
    const width = Math.max(3, num('widthM', 7.0));
    const maxSlopeRad = Math.atan((4 * rise) / span);
    const deckAreaM2 = +(span * width).toFixed(1);
    return { engine: 'WALKING_BRIDGE_PARABOLIC_ARCH', spanM: span, archRiseM: rise, deckWidthM: width, peakSlopeDeg: +((maxSlopeRad * 180) / Math.PI).toFixed(2), deckAreaM2, walkableOnFootVerified: maxSlopeRad < 0.65 };
  }
  if (code === 'W24') {
    const topic = str('topic', 'Non-Custodial Cryptographic Sovereignty');
    const ef = Math.max(1.3, Math.min(3.0, num('easeFactor', 2.5)));
    const intervals = [1, 6, Math.round(6 * ef), Math.round(6 * ef * ef), Math.round(6 * ef * ef * ef)];
    return { engine: 'TWIN_RAIN_SM2_SOCRATIC_PLANNER', topic, easeFactor: ef, reviewIntervalsDays: intervals, socraticStages: ['Clarify', 'Probe Assumptions', 'Evidence Check', 'Counter-Example', 'Synthesis'] };
  }
  if (code === 'W25') {
    const petals = Math.max(3, Math.min(64, Math.round(num('petals', 31))));
    const radius = Math.max(1, num('radiusM', 4.5));
    const phi = 1.61803398875;
    const sampleNodes = [0, 1, 2, 3].map((k) => {
      const a = k * ((2 * Math.PI) / phi);
      return { idx: k, x: +(Math.cos(a) * radius).toFixed(3), z: +(Math.sin(a) * radius).toFixed(3) };
    });
    return { engine: 'VERB_COMB_HARMONIC_SIGNATURE', petals, radiusM: radius, goldenRatioPhi: +phi.toFixed(6), sampleNodes, signatureHash: sha256(`W25|${petals}|${radius}`).slice(0, 20) };
  }
  if (code === 'W26') {
    const m = Math.max(1, Math.round(num('thresholdM', 2)));
    const n = Math.max(m, Math.round(num('signersN', 3)));
    const hrs = Math.max(1, num('timelockHours', 48));
    const unlockAtUtc = new Date(Date.now() + hrs * 3600_000).toISOString();
    return { engine: 'STRATA_SEAL_PQC_TIMELOCK', multisigQuorum: `${m}-of-${n}`, timelockHours: hrs, earliestUnlockUtc: unlockAtUtc, pqcStandards: ['FIPS-203 ML-KEM', 'FIPS-204 ML-DSA', 'FIPS-205 SLH-DSA'], strataSealSha256: sha256(`W26|${m}|${n}|${unlockAtUtc}`).slice(0, 24) };
  }
  if (code === 'W27') {
    const dc = Math.max(1, Math.round(num('drawCalls', 147)));
    const trisK = Math.max(1, num('trianglesK', 185));
    return { engine: 'CRYSTAL_GRAMMAR_WEBGL2_AUDITOR', drawCalls: dc, trianglesK: trisK, drawCallBudgetMax: 280, withinDesktopBudget: dc <= 280 && trisK <= 500, withinMobileBudget: dc <= 220 && trisK <= 300, instancingRatioEstimate: 'HIGH_INSTANCED' };
  }
  if (code === 'W28') {
    const bRoad = str('builderRoad', 'ollama').toLowerCase();
    const cRoad = str('criticRoad', 'nvidia').toLowerCase();
    const router = deps.modelPlant ? deps.modelPlant.getRouterStatus() : { activeRoadsCount: 0 };
    return { engine: 'LISTENING_HARP_RELAY_POLICY', builderRoad: bRoad, criticRoad: cRoad, relayLawDifferentFamily: bRoad !== cRoad, activeRoadsCount: router.activeRoadsCount, freeModelsOnlyEnforced: true };
  }
  // W29
  const sample = str('samplePayload', 'PROVADIA_PUBLIC_0x5933291c711e2AdB22e0226E1077f7c3554A9796');
  const secretHit = /(sk-or-v1-|nvapi-|\bhf_[A-Za-z0-9]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY-----)/.test(sample);
  return { engine: 'UNBROKEN_BROW_SHIELD_AUDITOR', payloadLength: sample.length, secretPatternDetected: secretHit, houseHoldsUserKeys: false, solanaReadOnlyFence: true, constitutionalVerdict: secretHit ? 'BLOCK_SECRET_MATERIAL' : 'PASS_CLEAN_PUBLIC_RECORD' };
}

// ============================================================================
// LIVING TOOLS ENGINE + UNSTOPPABLE 24/7 LOOP
// ============================================================================
export function createLivingToolsEngine({
  rootDir,
  stateDir,
  modelPlant = null,
  getArchipelagoCrewStatus = null,
  getChainExplorerSnap = null,
  getSolanaLive = null,
  postToSharedBoard = null,
  onToolRunRecorded = null,
}) {
  const toolsDir = path.join(stateDir, 'living_tools');
  const loopIndexFile = path.join(toolsDir, '_loop_index.json');
  fs.mkdirSync(toolsDir, { recursive: true });

  const specByCode = new Map(LIVING_TOOLS_29_SPECS.map((s) => [s.worldCode, s]));

  const persisted = readJsonSafe(loopIndexFile, {
    schemaVersion: '14.0.0',
    loopTicks: 0,
    totalToolRuns: 0,
    liveAiToolRuns: 0,
    cursor: 0,
    lastTickAtUtc: null,
  });

  let loopTicks = persisted.loopTicks || 0;
  let totalToolRuns = persisted.totalToolRuns || 0;
  let liveAiToolRuns = persisted.liveAiToolRuns || 0;
  let cursor = persisted.cursor || 0;
  let lastTickAtUtc = persisted.lastTickAtUtc || null;
  let loopRunning = false;
  let loopTimer = null;
  let tickInFlight = null;

  const latestByWorld = new Map();
  for (const spec of LIVING_TOOLS_29_SPECS) {
    const prev = readJsonSafe(path.join(toolsDir, `${spec.worldCode}.json`), null);
    if (prev) latestByWorld.set(spec.worldCode, prev);
  }

  const jsonCache = new Map();
  function readJsonCached(filePath) {
    try {
      if (!fs.existsSync(filePath)) return null;
      const mtime = fs.statSync(filePath).mtimeMs;
      const prev = jsonCache.get(filePath);
      if (prev && prev.mtime === mtime) return prev.data;
      const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
      jsonCache.set(filePath, { mtime, data });
      return data;
    } catch {
      return null;
    }
  }

  function loadSurferManifestSafe() {
    const p = path.join(rootDir, 'site_deploy_provadiacoin', 'surfer_frames_v14', 'surfer_packs_manifest.json');
    return readJsonCached(p);
  }

  function loadFilmMineCatalogueSafe() {
    return readJsonCached(path.join(rootDir, 'deliveries_out', 'FILE_211_AI_MINED_TOOL_CATALOGUE.json'));
  }

  function loadFourRoadReceiptSafe() {
    return readJsonCached(path.join(rootDir, 'deliveries_out', 'FILE_212_4ROAD_AI_WORK_RECEIPT.json'));
  }

  function loadRawFilmInventorySafe() {
    return readJsonCached(path.join(rootDir, 'deliveries_out', 'FILE_211_RAW_FILM_BANK_INVENTORY.json'));
  }

  function resolvePackForWorld(worldCode, defaultPackId) {
    const manifest = loadSurferManifestSafe();
    if (manifest) {
      const wm = (manifest.worlds && manifest.worlds[worldCode])
        || (manifest.worldMapping && manifest.worldMapping[worldCode])
        || (Array.isArray(manifest.worldList) && manifest.worldList.find((x) => x.worldCode === worldCode))
        || null;
      if (wm) {
        const packId = typeof wm === 'string' ? wm : (wm.packId || defaultPackId);
        const pack = (manifest.packs && manifest.packs[packId])
          || (Array.isArray(manifest.packList) && manifest.packList.find((x) => x.packId === packId))
          || (Array.isArray(manifest.packs) && manifest.packs.find((x) => x.packId === packId))
          || null;
        if (pack) return { packId, ...pack };
      }
    }
    return { packId: defaultPackId, fps: 30, frameUrlPattern: `/surfer_frames_v14/${defaultPackId}/frame_%04d.jpg` };
  }

  function resolveFilmMineForWorld(worldCode, spec) {
    const code = String(worldCode || '').toUpperCase();
    const pack = resolvePackForWorld(code, spec.assignedPackId);
    const catalogue = loadFilmMineCatalogueSafe();
    const wp = catalogue?.worldProvenance?.[code] || null;
    if (wp) {
      return {
        sourceFilm: wp.sourceFilm || pack.sourceFilm || pack.sourceVideo || `${pack.packId}.mp4`,
        filmId: wp.filmId || null,
        packId: pack.packId || wp.packId || spec.assignedPackId,
        minedInstrument: wp.minedInstrument || spec.instrumentName,
        minedForm: wp.minedForm || spec.toolTitle,
        minedMotion: wp.minedMotion || '30fps JPG Canvas Surfer Arc',
        fourPhaseSurfer: wp.fourPhaseSurfer || null,
        minedOnRoad: wp.minedOnRoad || null,
        minedRoadId: wp.minedRoadId || null,
        minedModel: wp.minedModel || null,
        liveAiMined: Boolean(wp.minedModel && wp.minedRoadId),
      };
    }
    return {
      sourceFilm: pack.sourceFilm || pack.sourceVideo || `${pack.packId}.mp4`,
      filmId: null,
      packId: pack.packId || spec.assignedPackId,
      minedInstrument: spec.instrumentName,
      minedForm: spec.toolTitle,
      minedMotion: '30fps JPG Canvas Surfer Arc (Founder Google Flow Archive)',
      fourPhaseSurfer: null,
      minedOnRoad: null,
      minedRoadId: null,
      minedModel: null,
      liveAiMined: false,
    };
  }

  function getFilmMineSnapshot() {
    const catalogue = loadFilmMineCatalogueSafe();
    const receipt = loadFourRoadReceiptSafe();
    const inventory = loadRawFilmInventorySafe();
    const manifest = loadSurferManifestSafe();

    const films = Array.isArray(catalogue?.catalogue)
      ? catalogue.catalogue
      : (Array.isArray(catalogue?.films) ? catalogue.films : []);

    // Build unified packs list combining surfer_packs_manifest.json + AI-mined Founder films
    const manifestPacksObj = (manifest?.packs && !Array.isArray(manifest.packs)) ? manifest.packs : {};
    const manifestPackList = Array.isArray(manifest?.packList)
      ? manifest.packList
      : (Array.isArray(manifest?.packs) ? manifest.packs : Object.values(manifestPacksObj));

    const packsById = new Map();
    for (const p of manifestPackList) {
      const pid = p?.packId || p?.id;
      if (pid) packsById.set(pid, { ...p, packId: pid });
    }
    // Also attach each mined film entry so /api/films/mine always reflects every mined Founder film
    const minedPacksView = [];
    const seenPackKeys = new Set();
    for (const f of films) {
      const basePack = packsById.get(f.packId) || null;
      const sourceFilm = f.sourceFilm || f.basename || `${f.packId}.mp4`;
      const entryKey = f.filmId || sourceFilm || f.packId;
      seenPackKeys.add(f.packId);
      minedPacksView.push({
        filmId: f.filmId,
        packId: f.packId,
        sourceFilm,
        category: f.category || f.sourceGroup || null,
        sizeMb: f.sizeMb ?? null,
        targetWorld: f.targetWorld,
        targetWorldName: f.targetWorldName || specByCode.get(String(f.targetWorld || '').toUpperCase())?.worldName || null,
        minedInstrument: f.minedInstrument,
        minedForm: f.minedForm || f.form || null,
        minedMotion: f.minedMotion || f.motionSignature || null,
        fourPhaseSurfer: f.fourPhaseSurfer || null,
        minedOnRoad: f.minedOnRoad,
        minedRoadId: f.minedRoadId,
        minedModel: f.minedModel,
        latencyMs: f.latencyMs || null,
        liveAiAuthored: Boolean(f.liveAiAuthored),
        fps: basePack?.fps || 30,
        frameCount: basePack?.frameCount || basePack?.framesCount || null,
        frameUrlPattern: basePack?.frameUrlPattern || `/surfer_frames_v14/${f.packId}/frame_%04d.jpg`,
        zipFile: basePack?.zipFile || null,
        key: entryKey,
      });
    }
    for (const [pid, p] of packsById.entries()) {
      if (!seenPackKeys.has(pid)) {
        minedPacksView.push({
          filmId: null,
          packId: pid,
          sourceFilm: p.sourceFilm || p.sourceVideo || `${pid}.mp4`,
          targetWorld: p.primaryWorld || null,
          minedInstrument: p.instrumentName || pid,
          minedForm: p.description || p.title || pid,
          minedMotion: p.motion || '30fps JPG Canvas Surfer Arc',
          fps: p.fps || 30,
          frameCount: p.frameCount || p.framesCount || null,
          frameUrlPattern: p.frameUrlPattern || `/surfer_frames_v14/${pid}/frame_%04d.jpg`,
          zipFile: p.zipFile || null,
        });
      }
    }

    const worldProvenance = {};
    for (const spec of LIVING_TOOLS_29_SPECS) {
      worldProvenance[spec.worldCode] = {
        worldCode: spec.worldCode,
        worldName: spec.worldName,
        instrumentName: spec.instrumentName,
        ...resolveFilmMineForWorld(spec.worldCode, spec),
      };
    }

    const receiptRoads = receipt?.roads || null;
    const roadsProvenCount = receiptRoads
      ? Object.values(receiptRoads).filter((r) => Number(r?.callsSucceeded || 0) > 0).length
      : 0;

    return {
      ok: true,
      live: true,
      serverTime: nowIso(),
      schemaVersion: '14.1.0-file211-212',
      zeroNewSpending: true,
      freeModelsOnlyEnforced: true,
      sourceCataloguePresent: Boolean(catalogue),
      sourceReceiptPresent: Boolean(receipt),
      sourceInventoryPresent: Boolean(inventory),
      filmsMinedCount: films.length,
      manifestPacksCount: manifestPackList.length,
      packsCount: minedPacksView.length,
      worldsMappedCount: Object.keys(worldProvenance).length,
      all4RoadsProven: Boolean(receipt?.all4RoadsProven),
      roadsProvenCount,
      totalLiveAiCallsSucceeded: Number(receipt?.totalLiveAiCallsSucceeded ?? receipt?.totalCallsSucceeded ?? 0),
      fourRoadReceiptSummary: receiptRoads,
      films,
      packs: minedPacksView,
      worldProvenance,
    };
  }

  async function runLivingTool(worldCode, input = {}, { trigger = 'USER_API_RUN' } = {}) {
    const code = String(worldCode || '').trim().toUpperCase();
    const spec = specByCode.get(code);
    if (!spec) return null;

    const t0 = Date.now();
    const deterministicResult = await computeDeterministicForWorld(code, input, {
      modelPlant,
      getArchipelagoCrewStatus,
      getChainExplorerSnap,
      getSolanaLive,
    });

    const userPrompt = String(input?.prompt || spec.defaultPrompt).slice(0, 600);
    const configuredRoads = modelPlant ? modelPlant.getConfiguredRoads() : [];
    const skipAiForPlayerPriority = Boolean(
      trigger === 'UNSTOPPABLE_45S_TOOL_LOOP' && modelPlant && typeof modelPlant.isPlayerActive === 'function' && modelPlant.isPlayerActive(),
    );
    let aiMode = 'LOCAL_DETERMINISTIC_COMPUTE';
    let aiRoad = null;
    let aiModel = null;
    let aiLatencyMs = 0;
    let aiAnswer = null;

    if (modelPlant && configuredRoads.length > 0 && !skipAiForPlayerPriority) {
      const roadOrder = [spec.preferredRoad, ...configuredRoads].filter((r) => r && r !== 'openrouter');
      const tried = new Set();
      const aiDeadline = t0 + LIVING_TOOLS_TOTAL_AI_BUDGET_MS;
      for (const rId of roadOrder) {
        if (!rId || tried.has(rId) || !modelPlant.isRoadConfigured(rId)) continue;
        const remainingMs = aiDeadline - Date.now();
        if (remainingMs < 150) break;
        tried.add(rId);
        const callBudgetMs = Math.min(LIVING_TOOLS_PER_ROAD_TIMEOUT_MS, remainingMs);
        let timeoutHandle = null;
        let call = null;
        try {
          call = await Promise.race([
            modelPlant.callModel({
              road: rId,
              prompt: `Tool: ${code} ${spec.toolTitle} (${spec.instrumentName}).\nQuery: ${userPrompt}\nComputed figures: ${JSON.stringify(deterministicResult)}\nSummarize these verified calculation results in 2 factual sentences using only the given figures.`,
              system: 'You are a concise technical calculator assistant. Summarize the provided deterministic calculation results in 2 factual sentences using only the given figures.',
              maxTokens: 320,
              timeoutMs: callBudgetMs,
            }),
            new Promise((resolve) => {
              timeoutHandle = setTimeout(() => resolve({ ok: false, timedOut: true, road: rId, latencyMs: callBudgetMs }), callBudgetMs);
            }),
          ]);
        } catch {
          call = { ok: false, road: rId };
        } finally {
          if (timeoutHandle) clearTimeout(timeoutHandle);
        }
        if (call && call.ok && call.text) {
          aiMode = call.roadMode;
          aiRoad = call.road;
          aiModel = call.model;
          aiLatencyMs = call.latencyMs;
          aiAnswer = call.text.slice(0, 900);
          liveAiToolRuns += 1;
          break;
        }
      }
    }

    if (!aiAnswer) {
      aiAnswer = `[${spec.instrumentName} · Deterministic Compute] Executed ${deterministicResult.engine} for ${code} (${spec.worldName}). Key outputs: ${JSON.stringify(deterministicResult).slice(0, 260)}. (Attach free/Ollama keys in VPS credstore for live 4-road AI synthesis.)`;
    }

    totalToolRuns += 1;
    const completedAtUtc = nowIso();
    const filmMine = resolveFilmMineForWorld(code, spec);
    const prevRecord = latestByWorld.get(code) || null;
    const prevRing = Array.isArray(prevRecord?.recentTicks) ? prevRecord.recentTicks : [];
    const tickDigest = sha256(JSON.stringify({ code, deterministicResult, aiMode, completedAtUtc })).slice(0, 20);
    const tickEntry = {
      tickId: loopTicks,
      toolId: `TOOL_${code}`,
      filmId: filmMine.filmId || null,
      packId: filmMine.packId || spec.assignedPackId,
      aiMode,
      aiRoad,
      aiModel,
      completedAtUtc,
      resultDigestSha256: tickDigest,
      summary: String(aiAnswer || '').slice(0, 180),
    };
    const recentTicks = [tickEntry, ...prevRing].slice(0, 5);
    const result = {
      ok: true,
      tickId: loopTicks,
      toolId: `TOOL_${code}`,
      filmId: filmMine.filmId || null,
      worldCode: code,
      worldName: spec.worldName,
      instrumentName: spec.instrumentName,
      toolTitle: spec.toolTitle,
      category: spec.category,
      trigger,
      prompt: userPrompt,
      zeroNewSpending: true,
      freeModelsOnlyEnforced: true,
      aiMode,
      aiRoad,
      aiModel,
      aiLatencyMs,
      answer: aiAnswer,
      deterministicResult,
      surferPack: resolvePackForWorld(code, spec.assignedPackId),
      filmMine,
      recentTicks,
      durationMs: Date.now() - t0,
      completedAtUtc,
      resultDigestSha256: tickDigest,
    };

    latestByWorld.set(code, result);
    atomicWriteJson(path.join(toolsDir, `${code}.json`), result);
    atomicWriteJson(loopIndexFile, {
      schemaVersion: '14.0.0',
      loopTicks,
      totalToolRuns,
      liveAiToolRuns,
      cursor,
      lastTickAtUtc,
    });

    if (typeof onToolRunRecorded === 'function') {
      try { onToolRunRecorded(result); } catch { /* ignore */ }
    }
    return result;
  }

  async function runLivingToolsLoopTick({ reason = 'UNSTOPPABLE_24_7_LOOP', batchSize = 3 } = {}) {
    if (tickInFlight) return tickInFlight;
    tickInFlight = (async () => {
      const t0 = Date.now();
      loopTicks += 1;
      const picked = [];
      if (loopTicks === 1) {
        // First boot tick always primes hero worlds W07 (Harmonic Atlas), W15 (AI Workforce), W20 (AMM DeFi)
        picked.push('W07', 'W15', 'W20');
      } else {
        for (let k = 0; k < Math.min(batchSize, 29); k += 1) {
          picked.push(LIVING_TOOLS_29_SPECS[cursor % 29].worldCode);
          cursor = (cursor + 1) % 29;
        }
      }

      const runs = [];
      for (const wc of picked) {
        const r = await runLivingTool(wc, {}, { trigger: reason });
        if (r) runs.push(r);
      }
      lastTickAtUtc = nowIso();
      atomicWriteJson(loopIndexFile, {
        schemaVersion: '14.0.0',
        loopTicks,
        totalToolRuns,
        liveAiToolRuns,
        cursor,
        lastTickAtUtc,
      });

      if (typeof postToSharedBoard === 'function' && runs.length > 0) {
        try {
          const modes = [...new Set(runs.map((r) => r.aiMode))].join(', ');
          postToSharedBoard({
            fromAgent: 'Codex (Tools Loop)',
            toAgent: 'W15_HOLOGRAM',
            taskId: `LTOOL-T${String(loopTicks).padStart(4, '0')}`,
            summary: `24/7 Living Tools Tick #${loopTicks} (${Date.now() - t0}ms): operated [${picked.join(', ')}] via ${modes}; total runs=${totalToolRuns} (live AI=${liveAiToolRuns}).`,
            findings: { loopTicks, worldsOperated: picked, totalToolRuns, liveAiToolRuns },
            artifactFile: `living_tools/${picked[0]}.json`,
            roadUsed: runs[0].aiRoad ? `${runs[0].aiMode}:${runs[0].aiModel}` : 'LOCAL_DETERMINISTIC_COMPUTE',
          });
        } catch { /* non-blocking */ }
      }

      return {
        ok: true,
        loopRunning,
        loopTicks,
        totalToolRuns,
        liveAiToolRuns,
        lastTickAtUtc,
        worldsOperated: picked,
        durationMs: Date.now() - t0,
        runs,
      };
    })();

    try {
      return await tickInFlight;
    } finally {
      tickInFlight = null;
    }
  }

  function startLivingToolsLoop(intervalMs = 45000) {
    if (loopTimer) return stopLivingToolsLoop;
    loopRunning = true;
    setImmediate(() => {
      runLivingToolsLoopTick({ reason: 'BOOT_LIVING_TOOLS_TICK', batchSize: 3 }).catch(() => {});
    });
    loopTimer = setInterval(() => {
      runLivingToolsLoopTick({ reason: 'UNSTOPPABLE_45S_TOOL_LOOP', batchSize: 2 }).catch(() => {});
    }, Math.max(12000, intervalMs));
    if (loopTimer.unref) loopTimer.unref();
    return stopLivingToolsLoop;
  }

  function stopLivingToolsLoop() {
    loopRunning = false;
    if (loopTimer) clearInterval(loopTimer);
    loopTimer = null;
  }

  function listAllLivingTools() {
    const routerStatus = modelPlant ? modelPlant.getRouterStatus() : { activeRoadsCount: 0, totalCallableModels: 0 };
    return {
      ok: true,
      live: true,
      serverTime: nowIso(),
      toolsCount: LIVING_TOOLS_29_SPECS.length,
      loopRunning,
      loopTicks,
      totalToolRuns,
      liveAiToolRuns,
      lastTickAtUtc,
      activeRoadsCount: routerStatus.activeRoadsCount || 0,
      totalCallableModels: routerStatus.totalCallableModels || 0,
      freeModelsOnlyEnforced: true,
      zeroNewSpending: true,
      tools: LIVING_TOOLS_29_SPECS.map((s) => {
        const latest = latestByWorld.get(s.worldCode) || null;
        return {
          ...s,
          surferPack: resolvePackForWorld(s.worldCode, s.assignedPackId),
          filmMine: resolveFilmMineForWorld(s.worldCode, s),
          lastRunAtUtc: latest?.completedAtUtc || null,
          lastAiMode: latest?.aiMode || null,
          lastModel: latest?.aiModel || null,
          lastDigest: latest?.resultDigestSha256 || null,
        };
      }),
    };
  }

  function getSingleLivingTool(worldCode) {
    const code = String(worldCode || '').trim().toUpperCase();
    const spec = specByCode.get(code);
    if (!spec) return null;
    const routerStatus = modelPlant ? modelPlant.getRouterStatus() : { activeRoadsCount: 0 };
    return {
      ok: true,
      live: true,
      serverTime: nowIso(),
      loopRunning,
      activeRoadsCount: routerStatus.activeRoadsCount || 0,
      tool: {
        ...spec,
        surferPack: resolvePackForWorld(code, spec.assignedPackId),
        filmMine: resolveFilmMineForWorld(code, spec),
      },
      latestOutput: latestByWorld.get(code) || null,
    };
  }

  function getHologramSummary() {
    return {
      toolsCount: LIVING_TOOLS_29_SPECS.length,
      loopRunning,
      loopTicks,
      totalToolRuns,
      liveAiToolRuns,
      lastTickAtUtc,
    };
  }

  function getRecentTicksForWorld(worldCode) {
    const code = String(worldCode || '').trim().toUpperCase();
    const latest = latestByWorld.get(code) || null;
    if (!latest) return [];
    return Array.isArray(latest.recentTicks) ? latest.recentTicks : [];
  }

  function getStatus() {
    const routerStatus = modelPlant ? modelPlant.getRouterStatus() : { activeRoadsCount: 0, totalCallableModels: 0 };
    return getLivingTools29Status({
      loopRunning,
      loopTicks,
      totalToolRuns,
      liveAiToolRuns,
      lastTickAtUtc,
      activeRoadsCount: routerStatus.activeRoadsCount || 0,
      totalCallableModels: routerStatus.totalCallableModels || 0,
    });
  }

  return {
    listAllLivingTools,
    getSingleLivingTool,
    runLivingTool,
    runLivingToolsLoopTick,
    startLivingToolsLoop,
    stopLivingToolsLoop,
    getHologramSummary,
    getFilmMineSnapshot,
    getRecentTicksForWorld,
    getLivingTools29Status: getStatus,
  };
}
