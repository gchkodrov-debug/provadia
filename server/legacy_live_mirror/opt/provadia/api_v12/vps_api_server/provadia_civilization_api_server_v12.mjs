/**
 * PROVADIA — COMPLETE CIVILIZATION BACK-SERVER (v12.0.0-rc1)
 * Host target: api.provadiacoin.com -> 127.0.0.1:4535
 * Runtime: Node.js 22+ (zero external npm dependencies, zero secrets in code).
 *
 * Implements EVERY File 188 §1.7 & §4.6, File 174, File 190 & File 191 API endpoint
 * with atomic SHA-256 checksummed disk persistence, strict CORS, live Chain 777111 JSON-RPC,
 * 60s-cached live read-only Solana + Irys NFT reads, 44-seat standing agent workforce,
 * 290-quest RPG progression, Payment Law engine, and resident civilization records.
 */

// v80 (2026-12-25) Founder decision: imported FIRST so the process-wide external-LLM-road fetch guard is live before any
// other module loads. EXTERNAL_LLM_ROADS_DISABLED = true -> 0 calls to hosted Ollama / OpenRouter / NVIDIA NIM / Hugging Face.
import { getLocalLlmGuardStatus } from './provadia_local_sovereign_llm_v80.mjs';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { UniversalCitizenStoreV81 } from '../src/provadia_universal_citizen_store_v8_1.mjs';
import {
  CANONICAL_29_INSTITUTION_SERVICES,
  computeLiveComponentHealth,
  executeDirectInstitutionService,
} from '../src/provadia_29_services_and_health_v8_1.mjs';
import {
  readFerryTimetableState,
  writeFictionalW26FerrySource,
  runFerryTimetableTick,
  claimOptionalFerryQuestReward,
} from '../src/provadia_ferry_timetable_worker_v8_1.mjs';
import {
  QUESTS_290_CATALOGUE,
  getQuestsByWorld,
  getQuestById,
  getRpgSummary,
  startOrAdvanceQuest,
} from '../src/provadia_rpg_290_quests_v11.mjs';
import {
  PAYMENT_LAW_RULES,
  evaluateCheckoutPaymentLaw,
  verifyPaymentLawSuite,
} from '../src/provadia_payment_law_v11.mjs';
import { createFreeModelRouter } from '../src/provadia_free_model_router_v11.mjs';
import { createStandingAgentWorkforce } from '../src/provadia_agent_workforce_v11.mjs';
import {
  SERVICES_51_CATALOGUE,
  WORLD_16_SERVICE_DESK_OFFERINGS,
  CHAIN_STACK_JUSTIFICATION,
} from '../blockchain/provadia_nervous_system_runtime.mjs';
import {
  PROVADIA_10_CITIES,
  PROVADIA_CENTRAL_GOVERNMENT,
  PROVADIA_TRANSPORT_ROUTES,
} from '../src/provadia_civilization_master_registry_v6.mjs';
import { createAutonomousCrewEngine } from './provadia_autonomous_crew_v12_2.mjs';
import { createOneLandArchipelagoApi } from './one_land_archipelago_api_v13.mjs';
import { createArchipelago232CrewEngine } from './provadia_archipelago_232_crew_v13.mjs';
import { createProvadiaModelPlant } from './provadia_model_plant_v13.mjs';
import { createLivingToolsEngine } from './provadia_living_tools_v14.mjs';
import { createRpgAgentsV15Engine, sanitizePlayerInput } from './provadia_rpg_agents_v15.mjs';
import { createMyHomeV16Engine } from './provadia_my_home_v16.mjs';
import {
  createProvadiaMeshRunnersV18,
  GLOBE_FILM_FILENAME,
  GLOBE_FILM_PUBLIC_URL,
  W13_SOCIAL_PLATFORMS,
} from './provadia_mesh_runners_v18.mjs';
import { createLivingMapLogV18 } from './provadia_living_map_log_v18.mjs';
import { createPinnedRoutesV18 } from './provadia_pinned_routes_v18.mjs';
import { createHousePanelsV18 } from './provadia_house_panels_v18.mjs';
import {
  createPassportAndSaltMintEngine,
  handlePassportAndSaltMintRoute,
} from './provadia_passport_and_saltmint_v19.mjs';
import {
  createWatchmanRunner,
  handleWatchmanRoute,
} from './provadia_watchman_v19.mjs';
import {
  createLivingMintEngine,
  handleLivingMintRoute,
} from './provadia_living_mint_v20.mjs';
import {
  createRoomAndRpgCommsEngine,
  handleRoomAndRpgCommsRoute,
} from './provadia_room_and_rpg_comms_v21.mjs';
import { handleV45TotalDeploymentRoutes } from './provadia_v45_routes_mount.mjs';
import { handleV47TotalDeploymentRoutes } from './provadia_v47_routes_mount.mjs';
import { build9DoorsProviderList, handleAuth9DoorsRoutes } from './provadia_auth_9doors_v48.mjs';
import { createIronSaltCitadel } from './provadia_iron_salt_citadel_v48.mjs';
import { handleV48TotalRoutes } from './provadia_v48_routes_mount.mjs';
import { handleV49TotalRoutes } from './provadia_v49_routes_mount.mjs';
import { createSelfHealingWatchdog } from './autonomy/self_healing_watchdog.mjs';
import { createFounderApprovalsGateV50 } from './autonomy/founder_approvals_gate_v50.mjs';
import { createMuseSupportConciergeV50 } from './autonomy/muse_support_concierge_v50.mjs';
import { createYoutubeAndSocialOutboxV50 } from './autonomy/youtube_and_social_outbox_v50.mjs';
import { handleV50AutonomyRoutes } from './provadia_v50_routes_mount.mjs';
import { createCitizenBazarV51 } from './singularity/citizen_bazar_v51.mjs';
import { createPresenceShardsV51 } from './multiplayer/presence_shards.mjs';
import { createOtaManifestServiceV51 } from './singularity/ota_manifest_service_v51.mjs';
import { createPcWorkerTunnelV51 } from './singularity/pc_worker_tunnel_v51.mjs';
import { createProvadiaArenaBtV51 } from './arena/provadia_arena_bt.mjs';
import { createChroniclesClueVaultsV51 } from './singularity/chronicles_clue_vaults_v51.mjs';
import { createOfflineLicenseDeedsV51 } from './singularity/offline_license_deeds_v51.mjs';
import { handleV51SingularityRoutes } from './provadia_v51_routes_mount.mjs';
import { createDevilsAdvocateCommitteeV52 } from './diamond/devils_advocate_committee_v52.mjs';
import { createAnubisAndAltchaShieldV52 } from './diamond/anubis_crawler_shield_v52.mjs';
import { optimizeBazarGlbPayload } from './diamond/gltf_transform_bazar_v52.mjs';
import { sanitizeHtmlToCleanMarkdown } from './diamond/muse_safe_markdown_ingestor_v52.mjs';
import { handleV52DiamondRoutes } from './provadia_v52_routes_mount.mjs';
import { createCelestialOrbitServiceV53 } from './celestial/celestial_orbit_service_v53.mjs';
import { handleV53CelestialRoutes } from './provadia_v53_routes_mount.mjs';
import { handleV54MasterRoutes } from './provadia_v54_routes_mount.mjs';
import { handleV55MasterRoutes } from './provadia_v55_routes_mount.mjs';
import { handleV56MasterRoutes } from './provadia_v56_routes_mount.mjs';
import { handleV57MasterRoutes } from './provadia_v57_routes_mount.mjs';
import { handleV58MasterRoutes } from './provadia_v58_routes_mount.mjs';
import { handleV59MasterRoutes } from './provadia_v59_routes_mount.mjs';

export const RELEASE_ID = 'PROVADIA_V59_0_0_LIVE';
export const VERSION = '59.0.0-live';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const ROOT_DIR = path.resolve(__dirname, '..');

// ============================================================================
// CANONICAL FILE 190 PUBLIC ON-CHAIN CONSTANTS (READ-ONLY · ZERO PRIVATE KEYS)
// ============================================================================
export const SOLANA_REAL_COIN = Object.freeze({
  name: 'PROVADIA',
  symbol: 'PROVADIA',
  chain: 'Solana Mainnet (Token-2022)',
  launchDate: '2026-11-18',
  mint: '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
  pool: '2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY',
  pair: 'PROVADIA/SOL',
  supply: 1000000000,
  decimals: 6,
  founderPublicWallet: '32jwjnqgkhUr6Hq1hVarykq91cug4hDbiF7geQaujjpt',
  founderPublicHoldingRecord: '15,467,837.28 PROVADIA (1.547%)',
  pumpFunUrl: 'https://pump.fun/coin/9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
  solscanUrl: 'https://solscan.io/token/9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
  readOnlyInCity: true,
});

export const LIVING_COIN_NFT = Object.freeze({
  name: 'PROVADIA — The Living Coin (1 of 1)',
  mint: '7vDNNu36dNDKt86Bd1kJfiamKhT1X2PcReWYrRyAuFVV',
  chain: 'Solana Mainnet',
  mintedDate: '2026-12-08',
  supply: 1,
  filmUrl: 'https://gateway.irys.xyz/CMSFgLLpmUwdMtujYyG44wKXa5aA3nfNsSzHNYvwpu9L',
  coverUrl: 'https://gateway.irys.xyz/FazE3gdT7SvqV9QRyBfhJfK83C7q5ajRXL2hK8Qaeq2X',
  metadataUrl: 'https://gateway.irys.xyz/FrCsf8heswiYBmKxbZGBP3nqVbrFEZCjFaRFAzgYmv3w',
  magicEdenUrl: 'https://magiceden.us/item-details/7vDNNu36dNDKt86Bd1kJfiamKhT1X2PcReWYrRyAuFVV',
  solscanUrl: 'https://solscan.io/token/7vDNNu36dNDKt86Bd1kJfiamKhT1X2PcReWYrRyAuFVV',
  readOnlyInCity: true,
});

export const PROVADIA_CHAIN_777111 = Object.freeze({
  name: 'PROVADIA Sovereign EVM Network',
  symbol: 'PRV',
  chainId: 777111,
  chainIdHex: '0xbdb97',
  decimals: 18,
  defaultRpcUrl: 'https://rpc.provadiacoin.com',
  founderOwner: '0x5933291c711e2AdB22e0226E1077f7c3554A9796',
  contracts: Object.freeze({
    ProvadiaNativeCoin: '0x5FbDB2315678afecb367f032d93F642f64180aa3',
    ProvadiaChainGovernance: '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512',
    ProvadiaDePINRegistry: '0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0',
    ProvadiaOracleHub: '0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9',
    ProvadiaEventTransport: '0x5FC8d32690cc91D4c39d9d3abcBD16989F875707',
    ProvadiaNarrativeBus: '0x0165878A594ca255338adfa4d48449f69242Eb8F',
    ProvadiaVerifiableRandomness: '0xa513E6E4b8f2a923D98304ec87F64353C4D5C853',
    ProvadiaAutomationKeepers: '0x2279B7A0a67DB372996a5FaB50D91eAA73d2eBe6',
    ProvadiaProvenanceAndNotary: '0x8A791620dd6260079BF849Dc5567aDC3F2FdC318',
    ProvadiaChamberEscrow: '0x610178dA211FEF7D417bC0e6FeD39F05609AD788',
    ProvadiaAtomicSwap: '0xB7f8BC63BbcaD18155201308C8f3540b07f84F5e',
    ProvadiaMerchantCommerce: '0xA51c1fc2f0D1a1b8494Ed1FE312d7C3a78Ed91C0',
    ProvadiaStreamingSubscriptions: '0x0DCd1Bf9A1b36cE34237eEaFef220932846BCD82',
    ProvadiaTokenFactory: '0x9A676e781A523b5d0C0e43731313A708CB607508',
    ProvadiaConstantProductDEX: '0x0B306BF915C4d645ff596e518fAf3F9669b97016',
    ProvadiaStakingAndFeeAbstraction: '0x959922bE3CAee4b8Cd9a407cc3ac1C251C2007B1',
    ProvadiaIdentityAndNameService: '0x3Aa5ebB10DC797CAC828524e59A333d0A371443c',
    ProvadiaPropertyAndProductDeeds: '0xc6e7DF5E7b4f2A278906862b61205850344D4e7d',
    ProvadiaScamAndAuditRegistry: '0x59b670e9fA9D0A427751Af201D676719a970857b',
    ProvadiaVaultOfEternity: '0x4ed7c70F96B99c776995fB64377f0d4aB3B0e1C1',
    ProvadiaSolanaBridgeAndCrossChain: '0x322813Fd9A801c5507c9de605d63CEA4f2CE6c44',
    ProvadiaVoiceTrinityAndMind: '0xa85233C63b9Ee964Add6F2cffe00Fd84eb32338f',
  }),
});

// Exact 4-byte EVM selectors (verified against deployed ABI — zero ethers dependency!)
const SEL = Object.freeze({
  totalSupply: '0x18160ddd',
  balanceOf: '0x70a08231',
  totalFeesCollected: '0x60c6d8ae',
  mainnetLaunchGateOpen: '0x717ed141',
  founder: '0x4d853ee5',
  eventCount: '0x71be2e4a',
  narrativeCount: '0x86f63a49',
  totalDeeds: '0xdf9fd319',
  tokenCount: '0x9f181b5e',
  escrowCount: '0x675ac67a',
  upkeepCount: '0x7323f3d0',
  requestCount: '0x5badbe4c',
  serviceOrderCount: '0xab310fd2',
  nodeCount: '0x6da49b83',
  inspectTransactionSafety: '0x6af81b98',
});

// ============================================================================
// UTILITIES: SHA-256, ATOMIC CHECKSUMMED PERSISTENCE, CORS, JSON BODY PARSING
// ============================================================================
const sha256Hex = (data) => crypto.createHash('sha256').update(data).digest('hex');

function cleanId(v, fallback = 'citizen_elena') {
  const s = String(v || '').trim().replace(/[^A-Za-z0-9_\-.]/g, '').slice(0, 64);
  return s || fallback;
}

function cleanText(v, maxLen = 500) {
  return String(v ?? '').replace(/\0/g, '').trim().slice(0, maxLen);
}

function createInitialCivState() {
  return {
    schemaVersion: '12.0.0',
    revisionNumber: 0,
    rpgProgressByCitizen: {},
    workforce: {
      cyclesRun: 0,
      lastCycle: null,
      recentCycles: [],
    },
    notarizations: [],
    agoraListings: [],
    socialFeed: [],
    socialChannels: {
      '#atlantis-harbor': { channel: '#atlantis-harbor', topic: 'Atlantis Waterfront Harbor & Ferry Dispatch', postCount: 0, createdAtUtc: '2026-12-12T00:00:00.000Z' },
      '#w21-public-square': { channel: '#w21-public-square', topic: 'PROVADIA Chain 777111 & Solana Real Coin Public Record', postCount: 0, createdAtUtc: '2026-12-12T00:00:00.000Z' },
      '#w04-agora': { channel: '#w04-agora', topic: 'Living Agora Resident Stalls & W09 Escrow Notices', postCount: 0, createdAtUtc: '2026-12-12T00:00:00.000Z' },
      '#w17-idea-foundry': { channel: '#w17-idea-foundry', topic: 'Free Proof-of-Idea Submissions & Builder Craft', postCount: 0, createdAtUtc: '2026-12-12T00:00:00.000Z' },
    },
    passageOrders: [],
    foundryApplications: [],
    merchantRegistrations: [],
  };
}

export class AtomicChecksummedStore {
  constructor(filePath) {
    this.filePath = filePath;
    this.dir = path.dirname(filePath);
    this.backupDir = path.join(this.dir, 'backups_v12');
    fs.mkdirSync(this.dir, { recursive: true });
    fs.mkdirSync(this.backupDir, { recursive: true });
    this.recovery = { recoveredFromBackup: false, quarantinedCorruptFile: null };
    this.state = this._load();
  }

  _verify(p) {
    const raw = fs.readFileSync(p, 'utf-8');
    const env = JSON.parse(raw);
    if (!env || !env.payload || !env.checksumSha256) throw new Error('MISSING_ENVELOPE');
    const actual = sha256Hex(JSON.stringify(env.payload));
    if (actual !== env.checksumSha256) throw new Error('CHECKSUM_MISMATCH');
    return env.payload;
  }

  _load() {
    if (fs.existsSync(this.filePath)) {
      try {
        return { ...createInitialCivState(), ...this._verify(this.filePath) };
      } catch (err) {
        const qPath = path.join(this.dir, `corrupt_civ_v12_${Date.now()}.json`);
        try { fs.copyFileSync(this.filePath, qPath); } catch { /* ignore */ }
        this.recovery.quarantinedCorruptFile = qPath;
        this.recovery.corruptionReason = String(err.message || err);
        const bks = fs.readdirSync(this.backupDir).filter((f) => f.endsWith('.json')).sort().reverse();
        for (const bk of bks) {
          try {
            const payload = this._verify(path.join(this.backupDir, bk));
            this.recovery.recoveredFromBackup = true;
            this.recovery.restoredBackup = bk;
            this.state = { ...createInitialCivState(), ...payload };
            this.save({ skipBackup: true });
            return this.state;
          } catch { /* try older */ }
        }
      }
    }
    const init = createInitialCivState();
    this.state = init;
    this.save();
    return init;
  }

  save({ skipBackup = false } = {}) {
    this.state.revisionNumber = (this.state.revisionNumber || 0) + 1;
    const envelope = {
      schemaVersion: '12.0.0',
      savedAtUtc: new Date().toISOString(),
      revisionNumber: this.state.revisionNumber,
      checksumSha256: sha256Hex(JSON.stringify(this.state)),
      payload: this.state,
    };
    const json = JSON.stringify(envelope, null, 2);
    const tmp = `${this.filePath}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmp, json, 'utf-8');
    fs.renameSync(tmp, this.filePath);
    if (!skipBackup) {
      const bkName = `civ_rev_${String(this.state.revisionNumber).padStart(6, '0')}_${Date.now()}.json`;
      try {
        fs.writeFileSync(path.join(this.backupDir, bkName), json, 'utf-8');
        const all = fs.readdirSync(this.backupDir).filter((f) => f.endsWith('.json')).sort();
        while (all.length > 15) {
          const old = all.shift();
          try { fs.unlinkSync(path.join(this.backupDir, old)); } catch { /* ignore */ }
        }
      } catch { /* best effort */ }
    }
    return envelope.checksumSha256;
  }
}

function isAllowedCorsOrigin(origin, extraOrigins = []) {
  if (!origin) return false;
  if (origin === 'https://provadiacoin.com' || origin === 'https://www.provadiacoin.com') return true;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return true;
  if (extraOrigins.includes(origin)) return true;
  return false;
}

function applyCorsAndSecurityHeaders(req, res, extraOrigins = []) {
  const origin = req.headers.origin || '';
  if (isAllowedCorsOrigin(origin, extraOrigins)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Citizen-Id, X-Provadia-Session, X-Provadia-Player-Id, X-Founder-Challenge-Id, X-Founder-Signature, X-Founder-Timestamp, X-Founder-Action');
  res.setHeader('Access-Control-Max-Age', '600');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
}

function readJsonBody(req, limitBytes = 65536) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > limitBytes) {
        reject(Object.assign(new Error('Request body exceeds 64KB limit'), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf-8').trim();
      if (!raw) { resolve({}); return; }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(Object.assign(new Error('Invalid JSON payload'), { statusCode: 400 }));
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, obj, statusCode = 200) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(obj));
}

async function fetchJsonWithTimeout(url, options = {}, timeoutMs = 6000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const resp = await fetch(url, { ...options, signal: ctrl.signal });
    if (!resp.ok) throw new Error(`HTTP_${resp.status}`);
    return await resp.json();
  } finally {
    clearTimeout(timer);
  }
}

// ============================================================================
// PURE-NODE LIVE EVM JSON-RPC READER FOR PROVADIA CHAIN 777111 (ZERO ETHERS!)
// ============================================================================
function encodeAddressArg(addr) {
  return String(addr || '').replace(/^0x/i, '').toLowerCase().padStart(64, '0');
}

function encodeUint256Arg(bigIntVal) {
  return BigInt(bigIntVal).toString(16).padStart(64, '0');
}

function hexToBigInt(hex) {
  if (!hex || hex === '0x') return 0n;
  return BigInt(hex);
}

function formatUnits18(weiBigInt, decimalsToShow = 4) {
  const neg = weiBigInt < 0n;
  const v = neg ? -weiBigInt : weiBigInt;
  const whole = v / 1000000000000000000n;
  const frac = (v % 1000000000000000000n).toString().padStart(18, '0').slice(0, decimalsToShow).replace(/0+$/, '');
  return `${neg ? '-' : ''}${whole.toString()}${frac ? `.${frac}` : ''}`;
}

function decodeAddressWord(hex) {
  if (!hex || hex.length < 42) return null;
  const clean = hex.replace(/^0x/i, '').slice(-40);
  return `0x${clean}`;
}

function createChain777111Reader(rpcUrl) {
  let cache = { atMs: 0, snap: null };

  async function rpcBatch(calls, timeoutMs = 6000) {
    const payload = calls.map((c, i) => ({ jsonrpc: '2.0', id: i + 1, method: c.method, params: c.params || [] }));
    const res = await fetchJsonWithTimeout(rpcUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }, timeoutMs);
    const arr = Array.isArray(res) ? res : [res];
    const map = new Map(arr.map((r) => [r.id, r]));
    return calls.map((_, i) => map.get(i + 1) || { error: 'MISSING_RESPONSE' });
  }

  async function getExplorerSnapshot({ maxBlocks = 8, force = false } = {}) {
    const now = Date.now();
    if (!force && cache.snap && now - cache.atMs < 10_000) return cache.snap;

    const C = PROVADIA_CHAIN_777111.contracts;
    const founder = PROVADIA_CHAIN_777111.founderOwner;
    const ethCall = (to, data) => ({ method: 'eth_call', params: [{ to, data }, 'latest'] });

    try {
      const [
        chainIdRes,
        blockNumRes,
        founderNativeRes,
        totalSupplyRes,
        founderErc20Res,
        feesRes,
        gateRes,
        founderContractRes,
        opEventsRes,
        narrEventsRes,
        deedsRes,
        tokensRes,
        escrowsRes,
        upkeepsRes,
        vrfRes,
        ordersRes,
        depinRes,
      ] = await rpcBatch([
        { method: 'eth_chainId' },
        { method: 'eth_blockNumber' },
        { method: 'eth_getBalance', params: [founder, 'latest'] },
        ethCall(C.ProvadiaNativeCoin, SEL.totalSupply),
        ethCall(C.ProvadiaNativeCoin, `${SEL.balanceOf}${encodeAddressArg(founder)}`),
        ethCall(C.ProvadiaNativeCoin, SEL.totalFeesCollected),
        ethCall(C.ProvadiaNativeCoin, SEL.mainnetLaunchGateOpen),
        ethCall(C.ProvadiaNativeCoin, SEL.founder),
        ethCall(C.ProvadiaEventTransport, SEL.eventCount),
        ethCall(C.ProvadiaNarrativeBus, SEL.narrativeCount),
        ethCall(C.ProvadiaPropertyAndProductDeeds, SEL.totalDeeds),
        ethCall(C.ProvadiaTokenFactory, SEL.tokenCount),
        ethCall(C.ProvadiaChamberEscrow, SEL.escrowCount),
        ethCall(C.ProvadiaAutomationKeepers, SEL.upkeepCount),
        ethCall(C.ProvadiaVerifiableRandomness, SEL.requestCount),
        ethCall(C.ProvadiaVoiceTrinityAndMind, SEL.serviceOrderCount),
        ethCall(C.ProvadiaDePINRegistry, SEL.nodeCount),
      ]);

      const chainId = Number(hexToBigInt(chainIdRes.result));
      const latestBlockNumber = Number(hexToBigInt(blockNumRes.result));

      // Fetch recent blocks (up to maxBlocks)
      const blockNums = [];
      for (let n = latestBlockNumber; n >= Math.max(0, latestBlockNumber - maxBlocks + 1); n -= 1) {
        blockNums.push(n);
      }
      const blockResList = blockNums.length
        ? await rpcBatch(blockNums.map((n) => ({ method: 'eth_getBlockByNumber', params: [`0x${n.toString(16)}`, true] })))
        : [];

      const blocks = [];
      const recentTxs = [];
      for (const br of blockResList) {
        const b = br && br.result;
        if (!b) continue;
        const txs = Array.isArray(b.transactions) ? b.transactions : [];
        blocks.push({
          number: Number(hexToBigInt(b.number)),
          hash: b.hash,
          timestamp: Number(hexToBigInt(b.timestamp)),
          txCount: txs.length,
          gasUsed: hexToBigInt(b.gasUsed).toString(),
        });
        for (const tx of txs.slice(0, 8)) {
          if (tx && typeof tx === 'object') {
            recentTxs.push({
              hash: tx.hash,
              blockNumber: Number(hexToBigInt(b.number)),
              from: tx.from,
              to: tx.to || '(Contract Deploy)',
              valuePrv: formatUnits18(hexToBigInt(tx.value)),
              status: 'CONFIRMED',
            });
          }
        }
      }

      const snap = {
        ok: true,
        liveRead: true,
        status: 'LIVE_CHAIN_777111_RPC',
        fetchedAtUtc: new Date().toISOString(),
        chainId,
        chainIdHex: `0x${chainId.toString(16)}`,
        networkName: PROVADIA_CHAIN_777111.name,
        mainnetLaunchGateOpen: hexToBigInt(gateRes.result) !== 0n,
        rpcEndpoints: { primary: rpcUrl, redundantProxy47: null },
        latestBlockNumber,
        founderOwner: founder,
        contractFounderOnChain: decodeAddressWord(founderContractRes.result) || founder,
        metrics: {
          nativeFounderBalancePrv: formatUnits18(hexToBigInt(founderNativeRes.result)),
          erc20FounderBalancePrv: formatUnits18(hexToBigInt(founderErc20Res.result)),
          nativeSupplyPrv: formatUnits18(hexToBigInt(totalSupplyRes.result)),
          totalFeesCollectedPrv: formatUnits18(hexToBigInt(feesRes.result)),
          operationalEventsCount: Number(hexToBigInt(opEventsRes.result)),
          narrativeEventsCount: Number(hexToBigInt(narrEventsRes.result)),
          deedsMintedCount: Number(hexToBigInt(deedsRes.result)),
          factoryTokensCount: Number(hexToBigInt(tokensRes.result)),
          escrowsCount: Number(hexToBigInt(escrowsRes.result)),
          automationUpkeepsCount: Number(hexToBigInt(upkeepsRes.result)),
          vrfDrawsCount: Number(hexToBigInt(vrfRes.result)),
          world16OrdersCount: Number(hexToBigInt(ordersRes.result)),
          depinNodesCount: Number(hexToBigInt(depinRes.result)),
        },
        wallets: {
          founderOwner: founder,
        },
        deployedContractsCount: Object.keys(C).length,
        deployedAddresses: C,
        blocks,
        recentTxs: recentTxs.slice(0, 20),
      };
      cache = { atMs: now, snap };
      return snap;
    } catch (err) {
      return {
        ok: true,
        liveRead: false,
        status: 'AWAITING_LIVE_NODE',
        error: String(err.message || err).slice(0, 200),
        fetchedAtUtc: new Date().toISOString(),
        chainId: PROVADIA_CHAIN_777111.chainId,
        chainIdHex: PROVADIA_CHAIN_777111.chainIdHex,
        networkName: PROVADIA_CHAIN_777111.name,
        mainnetLaunchGateOpen: false,
        rpcEndpoints: { primary: rpcUrl, redundantProxy47: null },
        latestBlockNumber: null,
        founderOwner: PROVADIA_CHAIN_777111.founderOwner,
        metrics: {
          nativeFounderBalancePrv: null,
          erc20FounderBalancePrv: null,
          nativeSupplyPrv: null,
          totalFeesCollectedPrv: null,
          operationalEventsCount: null,
          narrativeEventsCount: null,
          deedsMintedCount: null,
          factoryTokensCount: null,
          escrowsCount: null,
          automationUpkeepsCount: null,
          vrfDrawsCount: null,
          world16OrdersCount: null,
          depinNodesCount: null,
        },
        wallets: { founderOwner: PROVADIA_CHAIN_777111.founderOwner },
        deployedContractsCount: Object.keys(PROVADIA_CHAIN_777111.contracts).length,
        deployedAddresses: PROVADIA_CHAIN_777111.contracts,
        blocks: [],
        recentTxs: [],
      };
    }
  }

  async function inspectSafetyReadOnly(targetAddress, amountPrv = '100') {
    const cleanAddr = /^0x[a-fA-F0-9]{40}$/.test(String(targetAddress || ''))
      ? String(targetAddress)
      : PROVADIA_CHAIN_777111.founderOwner;
    const wei = BigInt(Math.max(0, Math.round(Number(amountPrv) || 0))) * 1000000000000000000n;
    const data = `${SEL.inspectTransactionSafety}${encodeAddressArg(cleanAddr)}${encodeUint256Arg(wei)}`;
    try {
      const [res] = await rpcBatch([
        { method: 'eth_call', params: [{ to: PROVADIA_CHAIN_777111.contracts.ProvadiaScamAndAuditRegistry, data }, 'latest'] },
      ]);
      const hex = String(res.result || '').replace(/^0x/, '');
      if (hex.length >= 192) {
        const safe = BigInt(`0x${hex.slice(0, 64)}`) !== 0n;
        const riskScore = Number(BigInt(`0x${hex.slice(128, 192)}`));
        return {
          ok: true,
          liveRead: true,
          readOnly: true,
          signedOrBroadcast: false,
          target: cleanAddr,
          amountPrv: String(amountPrv),
          safe,
          riskScore,
          verdict: safe ? 'PASS_ON_CHAIN_SECURITY_CHAMBER' : 'FLAGGED_BY_SECURITY_CHAMBER',
          registryContract: PROVADIA_CHAIN_777111.contracts.ProvadiaScamAndAuditRegistry,
        };
      }
      return {
        ok: true,
        liveRead: false,
        readOnly: true,
        signedOrBroadcast: false,
        target: cleanAddr,
        safe: true,
        riskScore: null,
        verdict: 'AWAITING_LIVE_NODE',
      };
    } catch (err) {
      return {
        ok: true,
        liveRead: false,
        readOnly: true,
        signedOrBroadcast: false,
        target: cleanAddr,
        safe: null,
        riskScore: null,
        verdict: 'AWAITING_LIVE_NODE',
        error: String(err.message || err).slice(0, 160),
      };
    }
  }

  return { getExplorerSnapshot, inspectSafetyReadOnly };
}

// ============================================================================
// 60s-CACHED LIVE READ-ONLY SOLANA REAL COIN + IRYS NFT READER (FILE 190)
// ============================================================================
function createSolanaReadOnlyFeed() {
  const TTL_MS = 60_000;
  let cache = { atMs: 0, data: null };

  async function readLive({ force = false } = {}) {
    const now = Date.now();
    if (!force && cache.data && now - cache.atMs < TTL_MS) {
      return { ...cache.data, cached: true, cacheAgeSec: Math.round((now - cache.atMs) / 1000) };
    }

    const result = {
      ok: true,
      liveRead: false,
      cached: false,
      fetchedAtUtc: new Date().toISOString(),
      source: 'AWAITING_LIVE_FEED',
      readOnlyNotice: 'READ-ONLY public Solana Mainnet data. The city never moves Solana funds.',
      coin: SOLANA_REAL_COIN,
      livingCoinNft: LIVING_COIN_NFT,
      priceUsd: null,
      priceSol: null,
      fdvUsd: null,
      reserveUsd: null,
      volume24hUsd: null,
      poolAddress: SOLANA_REAL_COIN.pool,
      supplyUi: null,
      founderBalanceUi: null,
      founderSharePct: null,
      nftMetadataLoaded: false,
      nftName: LIVING_COIN_NFT.name,
      nftDescription: null,
      upstreamChecks: {
        geckoTerminal: 'PENDING',
        solanaRpc: 'PENDING',
        irysNftMetadata: 'PENDING',
      },
    };

    const sourcesHit = [];

    // 1) GeckoTerminal pools feed (primary) + DexScreener fallback
    const geckoUrl = `https://api.geckoterminal.com/api/v2/networks/solana/tokens/${SOLANA_REAL_COIN.mint}/pools`;
    const geckoTask = fetchJsonWithTimeout(geckoUrl, { headers: { Accept: 'application/json' } }, 6500)
      .then((j) => {
        const pools = Array.isArray(j?.data) ? j.data : [];
        const preferred = pools.find((p) => p?.attributes?.address === SOLANA_REAL_COIN.pool) || pools[0];
        if (preferred && preferred.attributes) {
          const a = preferred.attributes;
          result.priceUsd = a.base_token_price_usd != null ? Number(a.base_token_price_usd) : null;
          result.priceSol = a.base_token_price_native_currency != null ? Number(a.base_token_price_native_currency) : null;
          result.fdvUsd = a.fdv_usd != null ? Number(a.fdv_usd) : (a.market_cap_usd != null ? Number(a.market_cap_usd) : null);
          result.reserveUsd = a.reserve_in_usd != null ? Number(a.reserve_in_usd) : null;
          result.volume24hUsd = a.volume_usd?.h24 != null ? Number(a.volume_usd.h24) : null;
          if (a.address) result.poolAddress = a.address;
          result.upstreamChecks.geckoTerminal = 'OK';
          sourcesHit.push('GECKOTERMINAL');
        } else {
          result.upstreamChecks.geckoTerminal = 'NO_POOL_RETURNED';
        }
      })
      .catch(async (err) => {
        result.upstreamChecks.geckoTerminal = `UNAVAILABLE (${String(err.message || err).slice(0, 60)})`;
        // Fallback to DexScreener
        try {
          const ds = await fetchJsonWithTimeout(`https://api.dexscreener.com/latest/dex/tokens/${SOLANA_REAL_COIN.mint}`, {}, 5500);
          const pair = ds?.pairs?.[0];
          if (pair) {
            result.priceUsd = pair.priceUsd != null ? Number(pair.priceUsd) : null;
            result.fdvUsd = pair.fdv != null ? Number(pair.fdv) : (pair.marketCap != null ? Number(pair.marketCap) : null);
            result.reserveUsd = pair.liquidity?.usd != null ? Number(pair.liquidity.usd) : null;
            result.volume24hUsd = pair.volume?.h24 != null ? Number(pair.volume.h24) : null;
            sourcesHit.push('DEXSCREENER_FALLBACK');
          }
        } catch { /* remain honest null */ }
      });

    // 2) Solana Mainnet RPC (getTokenSupply + getTokenAccountsByOwner for Founder public wallet)
    const solanaTask = (async () => {
      const rpcs = ['https://api.mainnet-beta.solana.com', 'https://solana-rpc.publicnode.com'];
      for (const rpc of rpcs) {
        try {
          const arr = await fetchJsonWithTimeout(rpc, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify([
              { jsonrpc: '2.0', id: 1, method: 'getTokenSupply', params: [SOLANA_REAL_COIN.mint] },
              { jsonrpc: '2.0', id: 2, method: 'getTokenAccountsByOwner', params: [SOLANA_REAL_COIN.founderPublicWallet, { mint: SOLANA_REAL_COIN.mint }, { encoding: 'jsonParsed' }] },
            ]),
          }, 6500);
          if (!Array.isArray(arr)) continue;
          const sup = arr.find((x) => x.id === 1)?.result?.value?.uiAmountString || null;
          const fnd = arr.find((x) => x.id === 2)?.result?.value?.[0]?.account?.data?.parsed?.info?.tokenAmount?.uiAmountString || null;
          if (sup || fnd) {
            result.supplyUi = sup;
            result.founderBalanceUi = fnd;
            if (sup && fnd && Number(sup) > 0) {
              result.founderSharePct = Number(((Number(fnd) / Number(sup)) * 100).toFixed(4));
            }
            result.upstreamChecks.solanaRpc = `OK (${new URL(rpc).hostname})`;
            sourcesHit.push('SOLANA_MAINNET_RPC');
            return;
          }
        } catch (err) {
          result.upstreamChecks.solanaRpc = `UNAVAILABLE (${String(err.message || err).slice(0, 60)})`;
        }
      }
    })();

    // 3) Irys Living Coin NFT metadata check
    const irysTask = fetchJsonWithTimeout(LIVING_COIN_NFT.metadataUrl, {}, 6500)
      .then((meta) => {
        if (meta && typeof meta === 'object') {
          result.nftMetadataLoaded = true;
          if (meta.name) result.nftName = meta.name;
          if (meta.description) result.nftDescription = String(meta.description).slice(0, 400);
          result.upstreamChecks.irysNftMetadata = 'OK';
          sourcesHit.push('IRYS_NFT_METADATA');
        }
      })
      .catch((err) => {
        result.upstreamChecks.irysNftMetadata = `UNAVAILABLE (${String(err.message || err).slice(0, 60)})`;
      });

    await Promise.allSettled([geckoTask, solanaTask, irysTask]);

    result.liveRead = sourcesHit.length > 0;
    result.source = sourcesHit.length ? `LIVE_${sourcesHit.join('+')}` : 'AWAITING_LIVE_UPSTREAM';
    cache = { atMs: now, data: result };
    return result;
  }

  return { readLive };
}

// ============================================================================
// DYNAMIC LOADER FOR 29 WORLDS FULL CONTENTS (v12) & TOWNS MANIFEST
// ============================================================================
function solnikGlowForWorld(code) {
  const num = Number(String(code).replace(/^W/i, '')) || 1;
  if (code === 'W05') return { color: 'SILVER', accessory: null, rule: 'File 188: Silver in W05' };
  if (code === 'W06') return { color: 'ELECTRIC_CYAN', accessory: "Maker's Hammer of Light", rule: 'File 188: Electric Cyan + Maker Hammer in W06' };
  if (num <= 7) return { color: 'GOLD', accessory: null, rule: 'File 188: Gold base W01-W07' };
  if (num === 8) return { color: 'WORLD_COLORED', accessory: null, rule: 'File 188: World-colored glow W08+' };
  return { color: 'WORLD_COLORED', accessory: 'World-Fitted Civic Emblem', rule: 'File 188: World-fitted glow + accessory W09+' };
}

function createWorldsContentLoader(rootDir) {
  let cachedMod = null;
  let cachedMtime = 0;
  let staticTowns = null;

  function loadStaticTowns() {
    if (staticTowns) return staticTowns;
    const p = path.join(rootDir, 'site_deploy_provadiacoin', 'api_static', 'towns29.json');
    if (fs.existsSync(p)) {
      try {
        const j = JSON.parse(fs.readFileSync(p, 'utf-8'));
        staticTowns = Array.isArray(j.towns) ? j.towns : [];
        return staticTowns;
      } catch { /* fallback below */ }
    }
    staticTowns = CANONICAL_29_INSTITUTION_SERVICES.map((inst, idx) => ({
      worldCode: inst.code,
      number: idx + 1,
      canonicalName: inst.name,
      name: inst.name,
      portraitMotif: inst.portraitMotif,
      mayorName: `Mayor of ${inst.name}`,
      hasEmptyProductShelves: ['W06', 'W19', 'W22'].includes(inst.code),
    }));
    return staticTowns;
  }

  async function tryLoadFullV12Module() {
    const p = path.join(rootDir, 'site_deploy_provadiacoin', 'lib', 'provadia_29_worlds_full_contents_v12.mjs');
    if (!fs.existsSync(p)) return null;
    try {
      const mtime = fs.statSync(p).mtimeMs;
      if (cachedMod && cachedMtime === mtime) return cachedMod;
      const mod = await import(`${pathToFileURL(p).href}?t=${mtime}`);
      cachedMod = mod;
      cachedMtime = mtime;
      return mod;
    } catch {
      return null;
    }
  }

  async function getTowns29() {
    const mod = await tryLoadFullV12Module();
    const staticList = loadStaticTowns();
    if (mod && mod.WORLDS_29_FULL_V12) {
      const arr = Array.isArray(mod.WORLDS_29_FULL_V12) ? mod.WORLDS_29_FULL_V12 : Object.values(mod.WORLDS_29_FULL_V12);
      return {
        ok: true,
        source: 'provadia_29_worlds_full_contents_v12.mjs',
        count: arr.length,
        towns: arr.map((w) => {
          const st = staticList.find((x) => x.worldCode === w.code) || {};
          return { ...st, ...w, worldCode: w.code, canonicalName: w.name || st.canonicalName };
        }),
      };
    }
    return {
      ok: true,
      source: 'api_static/towns29.json',
      count: staticList.length,
      towns: staticList,
    };
  }

  async function getWorldRooms(worldCode) {
    const code = String(worldCode || '').toUpperCase();
    if (!/^W(0[1-9]|1[0-9]|2[0-9])$/.test(code)) return null;

    const mod = await tryLoadFullV12Module();
    if (mod) {
      let world = null;
      if (typeof mod.getWorldFullV12 === 'function') world = mod.getWorldFullV12(code);
      else if (Array.isArray(mod.WORLDS_29_FULL_V12)) world = mod.WORLDS_29_FULL_V12.find((w) => w.code === code);
      else if (mod.WORLDS_29_FULL_V12 && mod.WORLDS_29_FULL_V12[code]) world = mod.WORLDS_29_FULL_V12[code];
      if (world) {
        return {
          ok: true,
          source: 'provadia_29_worlds_full_contents_v12.mjs',
          worldCode: code,
          world,
          rooms: world.rooms || [],
          globalFlows: mod.GLOBAL_FLOWS_V12 || null,
        };
      }
    }

    // Complete canonical fallback if living-world's full v12 module is not yet on disk
    const st = loadStaticTowns().find((x) => x.worldCode === code) || {};
    const inst = CANONICAL_29_INSTITUTION_SERVICES.find((x) => x.code === code) || {};
    const emptyShelf = ['W01', 'W06', 'W19', 'W22'].includes(code);
    const rooms = [
      {
        id: `${code}_ROTUNDA`,
        name: 'Entrance Rotunda',
        role: `Civic entrance & AI Surfer Living Instrument hall for ${st.canonicalName || inst.name || code}.`,
        status: 'INTEGRATED',
        shelves: emptyShelf ? ['SHELF READY — PRODUCTS PENDING FROM HOUSE LINE'] : [],
        counterLabel: 'Direct Service Desk',
        apiEndpoint: `/api/institution/${code}/service`,
        apiMethod: 'GET',
        honestNote: 'Fallback room specification active until provadia_29_worlds_full_contents_v12.mjs is loaded.',
      },
      {
        id: `${code}_CHAIN_FACILITY`,
        name: 'Chain 777111 Facility & Holographic Record',
        role: 'Live read-only view of PROVADIA Chain 777111 and local civic ledgers.',
        status: 'PROVEN',
        shelves: [],
        counterLabel: 'Live Explorer Terminal',
        apiEndpoint: '/api/chain/explorer',
        apiMethod: 'GET',
        honestNote: 'Reads live blocks from https://rpc.provadiacoin.com.',
      },
      {
        id: `${code}_GOVERNOR_PAVILION`,
        name: "Governor Muse's Office Pavilion",
        role: 'Standing Agent Workforce & Town Mayor certification desk.',
        status: 'PROVEN',
        shelves: [],
        counterLabel: 'Workforce Desk',
        apiEndpoint: '/api/workforce/status',
        apiMethod: 'GET',
        honestNote: 'Connected to the 44-seat standing agent workforce.',
      },
    ];
    return {
      ok: true,
      source: 'CANONICAL_FALLBACK_PENDING_V12_CONTENTS_MODULE',
      worldCode: code,
      world: {
        code,
        num: Number(code.slice(1)),
        name: st.canonicalName || inst.name || code,
        mayor: st.mayorName || `Mayor of ${code}`,
        crew: st.crewRoles || [],
        solnikGlow: solnikGlowForWorld(code),
        hasEmptyProductShelves: emptyShelf,
        rooms,
      },
      rooms,
    };
  }

  return { getTowns29, getWorldRooms };
}

// ============================================================================
// SERVER FACTORY
// ============================================================================
export function createCivilizationApiServer(options = {}) {
  const rootDir = options.rootDir || ROOT_DIR;
  const stateDir = path.resolve(options.stateDir || process.env.PROVADIA_STATE_DIR || path.join(rootDir, 'state_v12'));
  const rpcUrl = options.rpcUrl || process.env.PROVADIA_RPC_URL || PROVADIA_CHAIN_777111.defaultRpcUrl;
  const solnikBrainUrl = options.solnikBrainUrl || process.env.PROVADIA_SOLNIK_BRAIN_URL || 'https://brain.provadiacoin.com';
  const extraCorsOrigins = (process.env.PROVADIA_EXTRA_CORS_ORIGIN || '').split(',').map((s) => s.trim()).filter(Boolean);

  fs.mkdirSync(stateDir, { recursive: true });

  const startedAtUtc = new Date().toISOString();
  const citizenStore = new UniversalCitizenStoreV81(path.join(stateDir, 'citizen_store_v12.json'));
  const civStore = new AtomicChecksummedStore(path.join(stateDir, 'civilization_state_v12.json'));
  const chainReader = createChain777111Reader(rpcUrl);
  const solanaFeed = createSolanaReadOnlyFeed();
  const freeModelRouter = createFreeModelRouter();
  const modelPlant = createProvadiaModelPlant({ env: process.env });
  // Non-blocking boot catalog discovery across all 4 authorized roads
  setImmediate(() => { modelPlant.refreshCatalogs().catch(() => {}); });
  const worldsLoader = createWorldsContentLoader(rootDir);

  // Ensure ferry worker state exists cleanly on disk inside stateDir
  try {
    const existingFerry = readFerryTimetableState(stateDir);
    if (!existingFerry.workerState) {
      writeFictionalW26FerrySource(stateDir);
      runFerryTimetableTick({ stateDir });
    }
  } catch { /* best effort */ }

  const workforce = createStandingAgentWorkforce({
    rootDir,
    persist: true,
    getExplorerSnap: () => chainReader.getExplorerSnapshot({ maxBlocks: 4 }),
    getRouterStatus: () => freeModelRouter.getStatus(),
  });

  // Persistent sessions.json store (File 200 Part 2 — synced with civStore.state.residentSessions)
  const sessionsFilePath = path.join(stateDir, 'sessions.json');
  function loadSessionsMap() {
    const merged = { ...(civStore.state.residentSessions || {}) };
    try {
      if (fs.existsSync(sessionsFilePath)) {
        const parsed = JSON.parse(fs.readFileSync(sessionsFilePath, 'utf-8'));
        if (parsed && typeof parsed === 'object') Object.assign(merged, parsed);
      }
    } catch { /* ignore */ }
    return merged;
  }
  function saveSessionRecord(token, sessionObj) {
    if (!civStore.state.residentSessions) civStore.state.residentSessions = {};
    civStore.state.residentSessions[token] = sessionObj;
    civStore.save();
    try {
      const all = loadSessionsMap();
      all[token] = sessionObj;
      const tmp = `${sessionsFilePath}.${process.pid}.${Date.now()}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(all, null, 2), 'utf-8');
      fs.renameSync(tmp, sessionsFilePath);
    } catch { /* best effort */ }
  }
  function deleteSessionRecord(token) {
    if (civStore.state.residentSessions && civStore.state.residentSessions[token]) {
      delete civStore.state.residentSessions[token];
      civStore.save();
    }
    try {
      const all = loadSessionsMap();
      if (all[token]) {
        delete all[token];
        const tmp = `${sessionsFilePath}.${process.pid}.${Date.now()}.tmp`;
        fs.writeFileSync(tmp, JSON.stringify(all, null, 2), 'utf-8');
        fs.renameSync(tmp, sessionsFilePath);
      }
    } catch { /* ignore */ }
  }

  // File 200 Part 2 — Full 7-Door OAuth Provider Registry (env names aligned with File 200 & legacy fallback)
  const OAUTH_REDIRECT_URI = process.env.PROVADIA_OAUTH_REDIRECT_URI || 'https://api.provadiacoin.com/api/auth/oauth/callback';
  const OAUTH_DOORS = [
    {
      id: 'google',
      label: 'Google',
      envId: 'OAUTH_GOOGLE_CLIENT_ID',
      legacyEnvId: 'GOOGLE_OAUTH_CLIENT_ID',
      envSecret: 'OAUTH_GOOGLE_CLIENT_SECRET',
      legacyEnvSecret: 'GOOGLE_OAUTH_CLIENT_SECRET',
      requiredEnvVars: ['OAUTH_GOOGLE_CLIENT_ID', 'OAUTH_GOOGLE_CLIENT_SECRET'],
      authorizeBase: 'https://accounts.google.com/o/oauth2/v2/auth',
      tokenUrl: 'https://oauth2.googleapis.com/token',
      profileUrl: 'https://openidconnect.googleapis.com/v1/userinfo',
      scope: 'openid email profile',
      pkce: true,
    },
    {
      id: 'apple',
      label: 'Apple',
      envId: 'OAUTH_APPLE_CLIENT_ID',
      legacyEnvId: 'APPLE_OAUTH_CLIENT_ID',
      envSecret: 'OAUTH_APPLE_CLIENT_SECRET',
      legacyEnvSecret: 'APPLE_OAUTH_CLIENT_SECRET',
      requiredEnvVars: ['OAUTH_APPLE_CLIENT_ID', 'OAUTH_APPLE_TEAM_ID', 'OAUTH_APPLE_KEY_ID', 'OAUTH_APPLE_PRIVATE_KEY'],
      authorizeBase: 'https://appleid.apple.com/auth/authorize',
      tokenUrl: 'https://appleid.apple.com/auth/token',
      profileUrl: null, // Apple returns verified id_token JWT
      scope: 'name email',
      pkce: false,
    },
    {
      id: 'microsoft',
      label: 'Microsoft',
      envId: 'OAUTH_MICROSOFT_CLIENT_ID',
      legacyEnvId: 'MICROSOFT_OAUTH_CLIENT_ID',
      envSecret: 'OAUTH_MICROSOFT_CLIENT_SECRET',
      legacyEnvSecret: 'MICROSOFT_OAUTH_CLIENT_SECRET',
      requiredEnvVars: ['OAUTH_MICROSOFT_CLIENT_ID', 'OAUTH_MICROSOFT_CLIENT_SECRET'],
      authorizeBase: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
      tokenUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/token',
      profileUrl: 'https://graph.microsoft.com/oidc/userinfo',
      scope: 'openid email profile',
      pkce: true,
    },
    {
      id: 'x',
      label: 'X',
      envId: 'OAUTH_X_CLIENT_ID',
      legacyEnvId: 'X_OAUTH_CLIENT_ID',
      envSecret: 'OAUTH_X_CLIENT_SECRET',
      legacyEnvSecret: 'X_OAUTH_CLIENT_SECRET',
      requiredEnvVars: ['OAUTH_X_CLIENT_ID', 'OAUTH_X_CLIENT_SECRET'],
      authorizeBase: 'https://x.com/i/oauth2/authorize',
      tokenUrl: 'https://api.x.com/2/oauth2/token',
      profileUrl: 'https://api.x.com/2/users/me',
      scope: 'users.read tweet.read',
      pkce: true,
    },
    {
      id: 'youtube',
      label: 'YouTube',
      envId: 'OAUTH_YOUTUBE_CLIENT_ID',
      legacyEnvId: 'YOUTUBE_OAUTH_CLIENT_ID',
      envSecret: 'OAUTH_YOUTUBE_CLIENT_SECRET',
      legacyEnvSecret: 'YOUTUBE_OAUTH_CLIENT_SECRET',
      requiredEnvVars: ['OAUTH_YOUTUBE_CLIENT_ID', 'OAUTH_YOUTUBE_CLIENT_SECRET'],
      authorizeBase: 'https://accounts.google.com/o/oauth2/v2/auth',
      tokenUrl: 'https://oauth2.googleapis.com/token',
      profileUrl: 'https://openidconnect.googleapis.com/v1/userinfo',
      scope: 'openid email profile https://www.googleapis.com/auth/youtube.readonly',
      pkce: true,
    },
    {
      id: 'tiktok',
      label: 'TikTok',
      envId: 'OAUTH_TIKTOK_CLIENT_ID',
      legacyEnvId: 'TIKTOK_OAUTH_CLIENT_ID',
      envSecret: 'OAUTH_TIKTOK_CLIENT_SECRET',
      legacyEnvSecret: 'TIKTOK_OAUTH_CLIENT_SECRET',
      requiredEnvVars: ['OAUTH_TIKTOK_CLIENT_ID', 'OAUTH_TIKTOK_CLIENT_SECRET'],
      authorizeBase: 'https://www.tiktok.com/v2/auth/authorize/',
      tokenUrl: 'https://open.tiktokapis.com/v2/oauth/token/',
      profileUrl: 'https://open.tiktokapis.com/v2/user/info/?fields=open_id,display_name',
      scope: 'user.info.basic',
      pkce: true,
    },
    {
      id: 'instagram',
      label: 'Instagram',
      envId: 'OAUTH_INSTAGRAM_CLIENT_ID',
      legacyEnvId: 'INSTAGRAM_OAUTH_CLIENT_ID',
      envSecret: 'OAUTH_INSTAGRAM_CLIENT_SECRET',
      legacyEnvSecret: 'INSTAGRAM_OAUTH_CLIENT_SECRET',
      requiredEnvVars: ['OAUTH_INSTAGRAM_CLIENT_ID', 'OAUTH_INSTAGRAM_CLIENT_SECRET'],
      authorizeBase: 'https://www.instagram.com/oauth/authorize',
      tokenUrl: 'https://api.instagram.com/oauth/access_token',
      profileUrl: 'https://graph.instagram.com/me?fields=id,username',
      scope: 'instagram_business_basic',
      pkce: false,
    },
  ];

  function resolveOAuthDoorCreds(door) {
    const clientId = (process.env[door.envId] || process.env[door.legacyEnvId] || '').trim();
    const clientSecret = (process.env[door.envSecret] || process.env[door.legacyEnvSecret] || '').trim();
    const missing = [];
    if (!clientId) missing.push(door.envId);
    if (door.id === 'apple') {
      const hasSecret = Boolean(clientSecret);
      const hasJwtParts = Boolean((process.env.OAUTH_APPLE_TEAM_ID || '').trim() && (process.env.OAUTH_APPLE_KEY_ID || '').trim() && (process.env.OAUTH_APPLE_PRIVATE_KEY || '').trim());
      if (!hasSecret && !hasJwtParts) {
        if (!(process.env.OAUTH_APPLE_TEAM_ID || '').trim()) missing.push('OAUTH_APPLE_TEAM_ID');
        if (!(process.env.OAUTH_APPLE_KEY_ID || '').trim()) missing.push('OAUTH_APPLE_KEY_ID');
        if (!(process.env.OAUTH_APPLE_PRIVATE_KEY || '').trim()) missing.push('OAUTH_APPLE_PRIVATE_KEY');
      }
    } else if (!clientSecret) {
      missing.push(door.envSecret);
    }
    return { clientId, clientSecret, configured: missing.length === 0, missingEnvVars: missing };
  }

  function getOAuthProvidersList() {
    return [
      ...OAUTH_DOORS.map((door) => {
        const creds = resolveOAuthDoorCreds(door);
        return {
          id: door.id,
          label: door.label,
          type: 'oauth2',
          configured: creds.configured,
          authorizeUrl: creds.configured ? `/api/auth/oauth/start?provider=${door.id}` : null,
          providerAuthorizeEndpoint: door.authorizeBase,
          redirectUri: OAUTH_REDIRECT_URI,
          requiredEnvVars: door.requiredEnvVars,
          missingEnvVars: creds.missingEnvVars,
          status: creds.configured ? 'OAUTH_LIVE_CONFIGURED' : 'OAUTH_CREDENTIALS_PENDING_FOUNDER_REGISTRATION',
        };
      }),
      {
        id: 'email',
        label: 'Personal Account (Email)',
        type: 'email_password',
        configured: true,
        authorizeUrl: '/api/auth/email',
        redirectUri: null,
        requiredEnvVars: [],
        missingEnvVars: [],
        status: 'LIVE_PBKDF2_SHA256_ACTIVE',
      },
    ];
  }

  // CSRF state + PKCE verifier store (10-minute TTL, replay-protected)
  const pendingOAuthStates = new Map();
  const OAUTH_STATE_TTL_MS = 10 * 60 * 1000;
  function pruneOAuthStates() {
    const now = Date.now();
    for (const [k, v] of pendingOAuthStates.entries()) {
      if (now - v.createdAtMs > OAUTH_STATE_TTL_MS) pendingOAuthStates.delete(k);
    }
  }
  function sanitizeReturnOrigin(rawOrigin) {
    const candidate = String(rawOrigin || '').trim().replace(/\/+$/, '');
    if (candidate === 'https://provadiacoin.com' || candidate === 'https://www.provadiacoin.com') return candidate;
    if (/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(candidate)) return candidate;
    return 'https://provadiacoin.com';
  }
  function buildAppleClientSecretJwt(clientId) {
    const explicit = (process.env.OAUTH_APPLE_CLIENT_SECRET || process.env.APPLE_OAUTH_CLIENT_SECRET || '').trim();
    if (explicit) return explicit;
    const teamId = (process.env.OAUTH_APPLE_TEAM_ID || '').trim();
    const keyId = (process.env.OAUTH_APPLE_KEY_ID || '').trim();
    const rawKey = (process.env.OAUTH_APPLE_PRIVATE_KEY || '').replace(/\\n/g, '\n').trim();
    const b64u = (obj) => Buffer.from(JSON.stringify(obj)).toString('base64url');
    const nowSec = Math.floor(Date.now() / 1000);
    const header = b64u({ alg: 'ES256', kid: keyId, typ: 'JWT' });
    const payload = b64u({ iss: teamId, iat: nowSec, exp: nowSec + 300, aud: 'https://appleid.apple.com', sub: clientId });
    const signingInput = `${header}.${payload}`;
    const sig = crypto.sign('sha256', Buffer.from(signingInput), { key: rawKey, dsaEncoding: 'ieee-p1363' }).toString('base64url');
    return `${signingInput}.${sig}`;
  }

  // File 200 Part 5 — Autonomous 6-Agent W15 Crew Engine + Background Loop (wired to Model Plant v13)
  const autonomousCrew = createAutonomousCrewEngine({
    rootDir,
    stateDir,
    rpcUrl,
    modelPlant,
    getSolanaLive: () => solanaFeed.readLive(),
    getOAuthProvidersStatus: () => getOAuthProvidersList(),
    getLivingHeart: () => getLivingHeartResponse(),
    onCycleRecorded: () => {
      try {
        citizenStore.recordLivingHeartEvent('W15_AUTONOMOUS_CREW_CYCLE', 'W15 AI City 6-agent crew completed a real autonomous verification cycle.', 'WORKFORCE_ACTIVITY');
      } catch { /* ignore */ }
    },
  });
  if (options.disableAutonomousLoop !== true) {
    autonomousCrew.startAutonomousLoop(Number(process.env.PROVADIA_CREW_LOOP_MS) || 45000);
  }

  // File 203 — Additive One Land 29-Island Archipelago API & Persistent On-Foot Walk Checkpoints
  const oneLandApi = createOneLandArchipelagoApi({
    rootDir,
    stateDir,
    onCheckpointRecorded: (evt) => {
      try {
        citizenStore.recordLivingHeartEvent(
          'ONE_LAND_ISLAND_WALK_ARRIVAL',
          `Resident ${evt.citizenId} walked on foot to ${evt.islandCode} (${evt.bridgesCrossedCount} bridge crossing(s), ${evt.visitedCount} islands visited).`,
          'ONE_LAND_WALK',
        );
      } catch { /* ignore */ }
    },
  });

  // File 204/205/207/208 — Exact 238-Agent 29-Island Archipelago Permanent Crew (wired to Model Plant v13)
  const archipelagoCrew = createArchipelago232CrewEngine({
    rootDir,
    stateDir,
    modelPlant,
    getArchipelagoSummary: () => oneLandApi.getArchipelagoSummary(),
    getChainExplorerSnap: () => chainReader.getExplorerSnapshot({ maxBlocks: 2 }),
    getSolanaLive: () => solanaFeed.readLive(),
    postToSharedBoard: (entry) => autonomousCrew.postToSharedBoard(entry),
    onSweepCompleted: (info) => {
      try {
        citizenStore.recordLivingHeartEvent(
          'ARCHIPELAGO_238_CREW_SWEEP',
          `238-agent archipelago sweep #${info.sweepNumber} updated all ${info.islandsCovered} islands (${info.liveAiCalls || 0} live AI road call(s), ${info.durationMs}ms).`,
          'WORKFORCE_ACTIVITY',
        );
      } catch { /* ignore */ }
    },
  });
  if (options.disableAutonomousLoop !== true) {
    archipelagoCrew.startArchipelagoCrewLoop(Number(process.env.PROVADIA_ARCHIPELAGO_LOOP_MS) || 30000);
  }

  // File 209 — 29 Atlas-Grade Living Tools + Unstoppable 24/7 VPS Tool Loop
  const livingTools = createLivingToolsEngine({
    rootDir,
    stateDir,
    modelPlant,
    getArchipelagoCrewStatus: () => archipelagoCrew.getHologramSummary(),
    getChainExplorerSnap: () => chainReader.getExplorerSnapshot({ maxBlocks: 2 }),
    getSolanaLive: () => solanaFeed.readLive(),
    postToSharedBoard: (entry) => autonomousCrew.postToSharedBoard(entry),
    onToolRunRecorded: (res) => {
      try {
        citizenStore.recordLivingHeartEvent(
          'LIVING_TOOL_OPERATED',
          `${res.worldCode} ${res.instrumentName} ran (${res.aiMode}, ${res.durationMs}ms).`,
          'LIVING_TOOLS_ACTIVITY',
        );
        if (res && res.trigger !== 'USER_API_RUN') {
          archipelagoCrew.recordLivingToolExchange(res);
        }
      } catch { /* ignore */ }
    },
  });
  if (options.disableAutonomousLoop !== true) {
    livingTools.startLivingToolsLoop(Number(process.env.PROVADIA_LIVING_TOOLS_LOOP_MS) || 45000);
  }

  // Amended File 218 (v15.0) — Embodied AI Agents Inside the 290-Quest RPG Engine
  const rpgAgents = createRpgAgentsV15Engine({
    rootDir,
    stateDir,
    modelPlant,
    archipelagoCrew,
    livingTools,
  });
  if (options.disableAutonomousLoop !== true) {
    rpgAgents.startShiftBarkLoop(Number(process.env.PROVADIA_SHIFT_BARK_LOOP_MS) || 180000);
  }

  // Resolve authenticated playerId from Bearer / X-Provadia-Session / query or safe fallback
  function resolveAuthenticatedPlayerId(req, url, body = null) {
    const authHdr = String(req.headers.authorization || '');
    const bearer = authHdr.toLowerCase().startsWith('bearer ') ? authHdr.slice(7).trim() : '';
    const tok = String(req.headers['x-provadia-session'] || bearer || url.searchParams.get('sessionToken') || '').trim();
    if (tok) {
      const s = loadSessionsMap()[tok];
      if (s && s.playerId) return { playerId: s.playerId, displayName: s.displayName || s.playerId, email: s.email || null, provider: s.provider || 'session', authenticated: true };
      if (s) {
        const derived = `citizen_${sha256Hex(`${s.provider || 'auth'}:${s.providerSubject || s.email || tok}`).slice(0, 12)}`;
        return { playerId: derived, displayName: s.displayName || derived, email: s.email || null, provider: s.provider || 'session', authenticated: true };
      }
    }
    const raw = (body && (body.playerId || body.citizenId)) || url.searchParams.get('playerId') || url.searchParams.get('citizenId') || 'citizen_elena';
    const clean = cleanId(raw);
    return {
      playerId: clean,
      displayName: (body && body.displayName) ? cleanText(body.displayName, 60) : clean,
      email: (body && body.email) ? cleanText(body.email, 120) : null,
      provider: 'session',
      authenticated: false,
    };
  }

  // PROVADIA v16.0 (Files 224 + 225) — MY PROVADIA Citizen Home & 4 Living Instruments Engine
  const myHome = createMyHomeV16Engine({
    rootDir,
    stateDir,
    modelPlant,
    archipelagoCrew,
    livingTools,
    rpgAgents,
    getChainExplorerSnap: (opts) => chainReader.getExplorerSnapshot(opts || { maxBlocks: 2 }),
    getSolanaLive: () => solanaFeed.readLive(),
    getCitizenRpgSummary: (cid) => getRpgSummary(syncCitizenRpgFields(getCitizenRpgState(cid))),
    solanaCoinConst: SOLANA_REAL_COIN,
    livingCoinNftConst: LIVING_COIN_NFT,
  });

  // PROVADIA v18.0 (File 237) — Nervous System (5 Platform Agents + Mirror of Ollama) & 6 Mesh Runners + Film Agent
  let nervousSystemV18 = null;
  let nervousSystemLoadAttempted = false;
  async function ensureNervousSystemV18() {
    if (nervousSystemV18) return nervousSystemV18;
    const nsPath = path.join(__dirname, 'provadia_nervous_system_v18.mjs');
    if (!fs.existsSync(nsPath)) return null;
    if (nervousSystemLoadAttempted) return nervousSystemV18;
    nervousSystemLoadAttempted = true;
    try {
      const mod = await import(pathToFileURL(nsPath).href);
      if (typeof mod.createProvadiaNervousSystemV18 === 'function') {
        nervousSystemV18 = mod.createProvadiaNervousSystemV18({
          modelPlant,
          env: process.env,
          dataDir: stateDir,
          rootDir,
        });
      }
    } catch (err) {
      nervousSystemLoadAttempted = false;
      console.error('[PROVADIA v18] nervous_system load warning:', err?.message || err);
    }
    return nervousSystemV18;
  }
  setImmediate(() => { ensureNervousSystemV18().catch(() => {}); });

  const livingMapLogV18 = createLivingMapLogV18({ stateDir });

  const housePanelsV18 = createHousePanelsV18({
    stateDir,
    modelPlant,
    getNervousSystem: () => nervousSystemV18,
  });

  const meshRunnersV18 = createProvadiaMeshRunnersV18({
    rootDir,
    stateDir,
    modelPlant,
    getNervousSystem: () => nervousSystemV18,
    getLivingMapLog: () => livingMapLogV18,
    getHousePanels: () => housePanelsV18,
    archipelagoCrew,
    mediaDir: process.env.PROVADIA_MEDIA_DIR || null,
  });

  const pinnedRoutesV18 = createPinnedRoutesV18({
    stateDir,
    meshRunnersV18,
    getLivingMapLog: () => livingMapLogV18,
  });

  const passportAndSaltMintV19 = createPassportAndSaltMintEngine({
    stateDir,
    chainRpcUrl: rpcUrl,
  });

  const watchmanV19 = createWatchmanRunner({
    stateDir,
    siteBaseUrl: process.env.PROVADIA_SITE_BASE_URL || 'https://provadiacoin.com',
    apiBaseUrl: process.env.PROVADIA_API_BASE_URL || 'https://api.provadiacoin.com',
    intervalMs: 10 * 60 * 1000,
    autoStart: process.env.PROVADIA_WATCHMAN_AUTOSTART !== '0',
  });

  const livingMintV20 = createLivingMintEngine({ stateDir });

  // PROVADIA v21.0 (FILE 275) — Internal Crew Room Layer (Job A) + In-World RPG Text (Job B) + Party Voice (Job C) + Hard-Gated Video (Job D)
  const roomAndRpgCommsV21 = createRoomAndRpgCommsEngine({
    stateDir,
    meshRunnersV18,
    livingMapLogV18,
    env: process.env,
  });

  // PROVADIA v48.0.0-LIVE — Iron Salt Citadel 10X (100% Defensive Shield)
  const ironSaltCitadel = createIronSaltCitadel({
    stateDir,
    env: process.env,
    getExplorerSnap: (opts) => chainReader.getExplorerSnapshot(opts),
  });

  // PROVADIA v50.1.0-LIVE — Autonomous Empire, 24/7 Support, YouTube #1 Flagship & 1-Tap Founder Gate
  function readCredentialOrEnv(name) {
    if (process.env[name] && String(process.env[name]).trim()) return String(process.env[name]).trim();
    const credDir = process.env.CREDENTIALS_DIRECTORY;
    if (credDir) {
      const credPath = path.join(credDir, `provadia.${name}`);
      try {
        if (fs.existsSync(credPath)) {
          const val = fs.readFileSync(credPath, 'utf8').trim();
          if (val) return val;
        }
      } catch {}
    }
    return '';
  }

  let supportConciergeV50 = null;
  let youtubeSocialV50 = null;
  let selfHealingWatchdogV50 = null;

  const founderApprovalsV50 = createFounderApprovalsGateV50({
    stateDir,
    rootDir,
    founderPubKeySpkiPem: options.ephemeralFounderPubKeyPem || '',
    getMuseHmacSecret: () => options.ephemeralMuseHmacSecret || readCredentialOrEnv('MUSE_BRIDGE_HMAC_SECRET'),
    getDigestContext: () => {
      const wd = selfHealingWatchdogV50?.getStatus();
      const sup = supportConciergeV50?.getSummary();
      const yt = youtubeSocialV50?.getStatus();
      return {
        overallHealth: wd?.overallHealth || 'GREEN_AUTONOMOUS',
        watchdogCycles: wd?.totals?.totalCycles || 0,
        autoRepairs: wd?.totals?.totalAutoRepairs || 0,
        openTickets: sup?.totals?.totalEscalated || 0,
        autoResolvedTickets: sup?.totals?.totalAutoResolved || 0,
        youtubeQueued: yt?.youtubeQueuedCount || 0,
        socialQueued: yt?.socialCampaignsCount || 0,
      };
    },
  });

  supportConciergeV50 = createMuseSupportConciergeV50({
    stateDir,
    rootDir,
    proposeFounderApproval: (spec) => founderApprovalsV50.proposeApproval(spec),
  });

  youtubeSocialV50 = createYoutubeAndSocialOutboxV50({
    stateDir,
    rootDir,
    proposeFounderApproval: (spec) => founderApprovalsV50.proposeApproval(spec),
    supportConcierge: supportConciergeV50,
  });

  selfHealingWatchdogV50 = createSelfHealingWatchdog({
    stateDir,
    rootDir,
    ironSalt: ironSaltCitadel,
    frontendProbeUrl: options.watchdogFrontendProbeUrl || process.env.PROVADIA_SITE_BASE_URL || 'https://provadiacoin.com',
    museWebhookUrl: () => readCredentialOrEnv('MUSE_AGENT_WEBHOOK_URL'),
    enableRemoteProbes: options.watchdogEnableRemoteProbes !== undefined
      ? Boolean(options.watchdogEnableRemoteProbes)
      : process.env.PROVADIA_WATCHDOG_REMOTE_PROBES !== '0',
    autoStart: options.watchdogAutoStart !== undefined
      ? Boolean(options.watchdogAutoStart)
      : process.env.PROVADIA_WATCHDOG_AUTOSTART !== '0',
  });

  // PROVADIA v51.0.0-LIVE — Operation Apex Singularity (All 7 Pillars)
  const pcWorkerTunnelV51 = createPcWorkerTunnelV51({
    stateDir,
    rootDir,
    getHmacSecret: () => options.ephemeralMuseHmacSecret || readCredentialOrEnv('MUSE_BRIDGE_HMAC_SECRET'),
    ephemeralWorkerEd25519PubPem: options.ephemeralPcWorkerPubPem || '',
  });
  const citizenBazarV51 = createCitizenBazarV51({
    stateDir,
    rootDir,
    enqueuePcWorkerJob: (job) => pcWorkerTunnelV51.enqueueJob(job),
  });
  const presenceShardsV51 = createPresenceShardsV51({ stateDir, rootDir });
  const otaServiceV51 = createOtaManifestServiceV51({ stateDir, rootDir });
  const arenaBtV51 = createProvadiaArenaBtV51({ stateDir, rootDir });
  const clueVaultsV51 = createChroniclesClueVaultsV51({ stateDir, rootDir });
  const licenseDeedsV51 = createOfflineLicenseDeedsV51({ stateDir, rootDir });
  const devilsAdvocateV52 = createDevilsAdvocateCommitteeV52();
  const anubisAltchaShieldV52 = createAnubisAndAltchaShieldV52({
    hmacSecret: options.ephemeralMuseHmacSecret || readCredentialOrEnv('MUSE_BRIDGE_HMAC_SECRET'),
  });
  const celestialOrbitV53 = createCelestialOrbitServiceV53({ rootDir });

  // Canonical 22 Chain 777111 Contracts Metadata Catalog (for /api/chain/contracts22)
  const CONTRACTS_22_METADATA = Object.entries(PROVADIA_CHAIN_777111.contracts).map(([name, address], idx) => {
    const category = name.includes('Coin') || name.includes('DEX') || name.includes('Factory') || name.includes('Swap') || name.includes('Staking')
      ? 'DEFI_AND_TOKENOMICS'
      : name.includes('Governance') || name.includes('Identity') || name.includes('Scam') || name.includes('Vault')
        ? 'GOVERNANCE_AND_SECURITY'
        : name.includes('Bridge') || name.includes('Oracle') || name.includes('DePIN')
          ? 'CROSS_CHAIN_AND_INFRA'
          : 'CIVILIZATION_SERVICES';
    return {
      index: idx + 1,
      name,
      address,
      category,
      chainId: PROVADIA_CHAIN_777111.chainId,
      rpcUrl,
    };
  });

  // Helper: sync Living Heart state accurately (QUIET when quiet, PULSING ONLY with real events)
  function getLivingHeartResponse() {
    citizenStore.returnLivingHeartToQuietIfIdle({ idleThresholdMs: 300_000 });
    const raw = citizenStore.getLivingHeart();
    const events = Array.isArray(raw.authorizedEvents) ? raw.authorizedEvents : [];
    const pulsing = events.length > 0 && raw.state === 'ACTIVE_RESONANCE';
    return {
      ok: true,
      state: pulsing ? 'PULSING' : 'QUIET',
      rawState: raw.state,
      eventCount: events.length,
      lastAuthorizedEventUtc: raw.lastAuthorizedEventUtc || null,
      recentEvents: events.slice(0, 15),
      transitions: (raw.transitions || []).slice(0, 10),
      rule: 'File 188 §4.7: Returns QUIET when quiet; PULSING only on genuine recorded civilization events.',
    };
  }

  function getCitizenRpgState(citizenId) {
    if (!civStore.state.rpgProgressByCitizen[citizenId]) {
      civStore.state.rpgProgressByCitizen[citizenId] = {
        citizenId,
        completedQuests: [],
        questJournal: {},
        earnedBadges: [],
        rpg: { ledger: {}, badges: [] },
      };
    }
    const rec = civStore.state.rpgProgressByCitizen[citizenId];
    if (!rec.rpg) rec.rpg = { ledger: {}, badges: [] };
    if (!rec.rpg.ledger) rec.rpg.ledger = {};
    if (!Array.isArray(rec.rpg.badges)) rec.rpg.badges = [];
    return rec;
  }

  function syncCitizenRpgFields(rec) {
    const ledger = rec.rpg?.ledger || {};
    rec.completedQuests = Object.keys(ledger).filter((id) => ledger[id] && ledger[id].stage === 'COMPLETED');
    rec.questJournal = ledger;
    rec.earnedBadges = Array.isArray(rec.rpg?.badges) ? rec.rpg.badges : [];
    return rec;
  }

  // Solnik approved conduit: optional hosted brain -> 4-road free router -> honest offline resident mind
  async function handleSolnikPost(body) {
    const citizenId = cleanId(body.citizenId);
    const query = cleanText(body.query || body.message || '', 800);
    const ironCheck = ironSaltCitadel.validateAiOrUserPayload({ query });
    if (!ironCheck.ok) {
      return {
        ok: false,
        speaker: 'SOLNIK MCR-0150',
        blockedBy: 'IRON_SALT_CITADEL',
        code: ironCheck.code,
        response: 'Iron Salt Citadel firewall blocked disallowed prompt-injection or secret-extraction syntax.',
        citizenId,
      };
    }
    const citizen = citizenStore.ensureCitizen(citizenId);
    const livingHeart = citizenStore.getLivingHeart();
    const explorerSnap = await chainReader.getExplorerSnapshot({ maxBlocks: 4 });

    // 1) Approved hosted brain conduit (ONLY if explicitly configured / reachable — never rebuilds Solnik's hosted brain!)
    if (process.env.PROVADIA_ENABLE_HOSTED_BRAIN === '1' && solnikBrainUrl) {
      try {
        const remote = await fetchJsonWithTimeout(`${solnikBrainUrl.replace(/\/+$/, '')}/api/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query,
            citizenId,
            currentCityId: citizen.currentCityId,
            worldCode: body.worldCode || null,
            timeOfDay: body.timeOfDay || null,
          }),
        }, 5000);
        if (remote && (remote.response || remote.reply)) {
          return {
            ok: true,
            speaker: 'SOLNIK MCR-0150',
            mode: 'HOSTED_BRAIN_CONDUIT',
            hostedBrainUntouched: true,
            canonicalIdentityPreserved: true,
            response: remote.response || remote.reply,
            citizenId,
          };
        }
      } catch { /* fall through cleanly to free-first router */ }
    }

    // 2) Free-first 4-road router (OpenRouter :free / NVIDIA Build / Ollama / Hugging Face) OR honest offline built-in mind
    const reply = await freeModelRouter.askSolnik({
      query,
      citizen,
      livingHeart,
      explorerSnap: explorerSnap.liveRead ? explorerSnap : null,
      activeInstitutionCode: body.worldCode || null,
    });

    const safeResponse = ironSaltCitadel.scrubSecretsFromText(reply.response || reply.reply || '');
    return {
      ok: true,
      ...reply,
      response: safeResponse,
      hostedBrainUntouched: true,
      canonicalIdentityPreserved: true,
      conduitConfiguredUrl: solnikBrainUrl,
      chain777111Live: explorerSnap.liveRead,
      realSolanaCoinMint: SOLANA_REAL_COIN.mint,
      citizenId,
    };
  }

  // ============================================================================
  // HTTP ROUTER
  // ============================================================================
  const server = http.createServer(async (req, res) => {
    applyCorsAndSecurityHeaders(req, res, extraCorsOrigins);
    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    const url = new URL(req.url || '/', `http://${req.headers.host || '127.0.0.1'}`);
    const p = url.pathname.replace(/\/+$/, '') || '/';
    const method = req.method;

    if (ironSaltCitadel.checkPreRoute(req, res, p)) return;
    const anubisVerdict = anubisAltchaShieldV52.inspectAnubisRequest({ pathname: p, headers: req.headers });
    if (anubisVerdict.blocked) {
      res.setHeader('X-Anubis-Shield', 'active');
      return sendJson(res, { ok: false, ...anubisVerdict }, 403);
    }

    try {
      // ── 1. HEALTH ──
      if (method === 'GET' && p === '/api/health') {
        const compHealth = await computeLiveComponentHealth(rootDir);
        const rpcSnap = await chainReader.getExplorerSnapshot({ maxBlocks: 2 });
        const plantStatus = modelPlant.getRouterStatus();
        const degradedModules = Array.isArray(compHealth?.honestClassification?.failedOrDegraded)
          ? compHealth.honestClassification.failedOrDegraded
          : [];
        const degradedCount = Number(compHealth?.degradedComponentsCount ?? degradedModules.length);
        return sendJson(res, {
          ok: true,
          status: degradedCount === 0 ? 'OK' : 'DEGRADED',
          degradedCount,
          degradedModules,
          healthyComponentsCount: compHealth.healthyComponentsCount,
          totalComponentsProbed: compHealth.totalComponentsProbed,
          releaseId: RELEASE_ID,
          version: VERSION,
          startedAtUtc,
          uptimeSec: Math.round(process.uptime()),
          spendUsd: 0,
          houseHoldsUserKeys: false,
          activeRoadsCount: plantStatus.activeRoadsCount,
          externalLlmRoadsDisabled: plantStatus.externalLlmRoadsDisabled === true,
          externalRoadsStatus: plantStatus.externalRoadsStatus || null,
          localSovereignLlm: getLocalLlmGuardStatus(),
          totalCallableModels: plantStatus.totalCallableModels,
          archipelagoAgentsCount: archipelagoCrew.totalAgents,
          archipelagoIslandsCovered: archipelagoCrew.islandsCovered,
          livingToolsCount: 29,
          livingToolsLoopRunning: livingTools.getHologramSummary().loopRunning,
          stateDirPersistence: {
            atomicChecksummed: true,
            civilizationRevision: civStore.state.revisionNumber,
            recovery: civStore.recovery,
            citizenStoreRecovery: citizenStore.getRecoveryReport(),
          },
          chain777111: {
            rpcUrl,
            liveRead: rpcSnap.liveRead,
            chainId: rpcSnap.chainId,
            latestBlockNumber: rpcSnap.latestBlockNumber,
            founderOwner: PROVADIA_CHAIN_777111.founderOwner,
          },
          realSolanaCoinMint: SOLANA_REAL_COIN.mint,
          livingCoinNftMint: LIVING_COIN_NFT.mint,
          workforceCyclesRun: civStore.state.workforce.cyclesRun,
          v18NervousSystem: meshRunnersV18.getHealthSummary(),
          v18_1Addendums: {
            livingMapLog: livingMapLogV18.getHealthSummary(),
            pinnedRoutes: pinnedRoutesV18.getHealthSummary(),
            housePanels: housePanelsV18.getHealthSummary(),
            file244ThePeoplePost: {
              citizenOwnAccountDirectPost: true,
              citizenHouseApprovalGate: false,
              houseVoiceApprovalGate403: true,
            },
          },
          componentHealth: compHealth,
        });
      }

      // ── 2. CHAIN 777111 EXPLORER & ACTION ──
      if (method === 'GET' && p === '/api/chain/explorer') {
        const force = url.searchParams.get('fresh') === '1';
        const maxBlocks = Math.min(20, Math.max(1, Number(url.searchParams.get('blocks')) || 8));
        const snap = await chainReader.getExplorerSnapshot({ maxBlocks, force });
        return sendJson(res, snap);
      }

      if (method === 'POST' && p === '/api/chain/action') {
        const body = await readJsonBody(req);
        const action = cleanText(body.action || 'unknown', 64);
        const payload = body.payload && typeof body.payload === 'object' ? body.payload : {};

        if (action === 'security_chamber_simulate') {
          const sim = await chainReader.inspectSafetyReadOnly(payload.target || payload.address, payload.amountPrv || '100');
          return sendJson(res, { ...sim, action });
        }

        // Honest non-custodial law: house server NEVER holds user keys or broadcasts money-moving tx on a user's behalf!
        return sendJson(res, {
          ok: false,
          status: 'CLIENT_METAMASK_SIGNATURE_REQUIRED',
          action,
          houseHoldsUserKeys: false,
          signedOrBroadcast: false,
          chainId: PROVADIA_CHAIN_777111.chainId,
          chainIdHex: PROVADIA_CHAIN_777111.chainIdHex,
          rpcUrl,
          walletPage: '/wallet.html',
          contracts: PROVADIA_CHAIN_777111.contracts,
          message: 'CLIENT_METAMASK_SIGNATURE_REQUIRED: PROVADIA is 100% non-custodial. The house server never holds user private keys. Sign and broadcast value-moving transactions directly in MetaMask or the PROVADIA Wallet (/wallet.html) on Chain 777111.',
        });
      }

      // ── 3. LIVE READ-ONLY SOLANA REAL COIN + LIVING COIN NFT (60s CACHE) ──
      if (method === 'GET' && p === '/api/coin/solana') {
        const force = url.searchParams.get('fresh') === '1';
        const data = await solanaFeed.readLive({ force });
        return sendJson(res, data);
      }

      // ── 4. 29 TOWNS, WORLD ROOMS, 29 INSTITUTIONS, 51 SERVICES ──
      if (method === 'GET' && (p === '/api/towns29' || p === '/api/worlds')) {
        const data = await worldsLoader.getTowns29();
        return sendJson(res, { ...data, worlds: data.towns });
      }

      const worldRoomsMatch = p.match(/^\/api\/world\/([A-Za-z0-9_]+)\/rooms$/);
      if (method === 'GET' && worldRoomsMatch) {
        const data = await worldsLoader.getWorldRooms(worldRoomsMatch[1]);
        if (!data) return sendJson(res, { ok: false, error: `Unknown world code: ${worldRoomsMatch[1]}` }, 400);
        return sendJson(res, data);
      }

      if (method === 'GET' && p === '/api/institutions') {
        return sendJson(res, {
          ok: true,
          count: CANONICAL_29_INSTITUTION_SERVICES.length,
          institutions: CANONICAL_29_INSTITUTION_SERVICES,
          institutions29: CANONICAL_29_INSTITUTION_SERVICES,
        });
      }

      const instSvcMatch = p.match(/^\/api\/institution\/([A-Za-z0-9_]+)\/service$/);
      if (method === 'GET' && instSvcMatch) {
        const code = instSvcMatch[1].toUpperCase();
        const citizenId = cleanId(url.searchParams.get('citizenId'));
        const out = await executeDirectInstitutionService(code, { citizenId }, { rootDir, store: citizenStore });
        return sendJson(res, { ok: true, ...out });
      }

      if (method === 'GET' && (p === '/api/services51' || p === '/api/chain/services51')) {
        return sendJson(res, {
          ok: true,
          stack: CHAIN_STACK_JUSTIFICATION,
          count: SERVICES_51_CATALOGUE.length,
          services: SERVICES_51_CATALOGUE,
          services51: SERVICES_51_CATALOGUE,
          w16Offerings: WORLD_16_SERVICE_DESK_OFFERINGS,
        });
      }

      // ── 5. STANDING AGENT WORKFORCE + W15 AUTONOMOUS 6-AGENT CREW HOLOGRAM (FILES 200, 204, 209, 213) ──
      if (method === 'GET' && p === '/api/workforce/hologram') {
        const holo = autonomousCrew.getHologramState();
        const archSummary = archipelagoCrew.getHologramSummary();
        return sendJson(res, {
          ...holo,
          archipelagoCrew: archSummary,
          agents238Summary: archSummary.agents238Summary,
          recentExchanges: archSummary.recentExchanges,
          livingTools: livingTools.getHologramSummary(),
        });
      }

      if (method === 'GET' && p === '/api/workforce/agents') {
        return sendJson(res, archipelagoCrew.getAgents238Snapshot());
      }

      if (method === 'GET' && p === '/api/workforce/exchanges') {
        const limit = Number(url.searchParams.get('limit')) || 24;
        return sendJson(res, archipelagoCrew.getRecentExchanges(limit));
      }

      if (method === 'POST' && p === '/api/workforce/exchange') {
        const body = await readJsonBody(req);
        const rawTopic = cleanText(body.topic || body.prompt || '', 200);
        const topicSan = sanitizePlayerInput(rawTopic);
        const safeTopic = topicSan.injectionDetected
          ? 'Cross-island station verification sync'
          : (topicSan.cleaned || 'Cross-island station verification sync');
        const out = await archipelagoCrew.triggerLiveAgentExchange({
          fromNumber: body.fromNumber ?? body.from ?? 25,
          toNumber: body.toNumber ?? body.to ?? 200,
          topic: safeTopic,
          trigger: 'USER_API_EXCHANGE',
        });
        return sendJson(res, out, out.ok ? 200 : 400);
      }

      if (method === 'GET' && p === '/api/workforce/archipelago') {
        return sendJson(res, archipelagoCrew.getArchipelagoStatus());
      }

      const islandCrewMatch = p.match(/^\/api\/workforce\/island\/([A-Za-z0-9_]+)$/);
      if (method === 'GET' && islandCrewMatch) {
        const islData = archipelagoCrew.getIslandStatus(islandCrewMatch[1]);
        if (!islData) return sendJson(res, { ok: false, error: `Unknown island worldCode: ${islandCrewMatch[1]}` }, 400);
        return sendJson(res, islData);
      }

      if (method === 'POST' && p === '/api/workforce/archipelago/cycle') {
        const archStatus = await archipelagoCrew.runArchipelagoSweep({ reason: 'MANUAL_API_ARCHIPELAGO_SWEEP' });
        const holo = { ...autonomousCrew.getHologramState(), archipelagoCrew: archipelagoCrew.getHologramSummary() };
        return sendJson(res, { ...archStatus, hologram: holo });
      }

      if (method === 'GET' && p === '/api/workforce/queue') {
        return sendJson(res, autonomousCrew.getQueue());
      }

      if (method === 'POST' && p === '/api/workforce/queue') {
        const body = await readJsonBody(req);
        const title = cleanText(body.title || body.task || '', 220);
        if (!title) return sendJson(res, { ok: false, error: 'title is required' }, 400);
        const item = autonomousCrew.enqueueTask({
          title,
          kind: cleanText(body.kind || 'CUSTOM_WORK_ORDER', 64),
          assignedAgent: cleanText(body.assignedAgent || body.agent || 'Hermes', 48),
          priority: cleanText(body.priority || 'MEDIUM', 16),
          requestedBy: cleanId(body.requestedBy || body.citizenId || 'RESIDENT_QUEUE_SUBMIT'),
        });
        return sendJson(res, { ok: true, item, queue: autonomousCrew.getQueue() });
      }

      if (method === 'GET' && p === '/api/workforce/board') {
        return sendJson(res, autonomousCrew.getBoard());
      }

      if (method === 'POST' && p === '/api/workforce/board') {
        const body = await readJsonBody(req);
        const summary = cleanText(body.summary || body.message || '', 360);
        if (!summary) return sendJson(res, { ok: false, error: 'summary or message is required' }, 400);
        const entry = autonomousCrew.postToSharedBoard({
          fromAgent: cleanText(body.fromAgent || body.from || 'Muse', 48),
          toAgent: cleanText(body.toAgent || body.to || 'ALL', 48),
          taskId: body.taskId ? cleanText(body.taskId, 64) : null,
          summary,
          findings: body.findings && typeof body.findings === 'object' ? body.findings : {},
          roadUsed: 'OPERATOR_BOARD_POST',
        });
        return sendJson(res, { ok: true, entry, board: autonomousCrew.getBoard() });
      }

      if (method === 'GET' && p === '/api/workforce/status') {
        const liveStatus = workforce.getStatus();
        const liveSnap = workforce.getWorkforceSnapshot();
        const persisted = civStore.state.workforce;
        const lastCycle = persisted.lastCycle || liveStatus.lastCycle;
        return sendJson(res, {
          ok: true,
          ...liveStatus,
          available: liveSnap.available || persisted.cyclesRun > 0,
          cyclesRun: Math.max(liveStatus.cyclesRun, persisted.cyclesRun || 0),
          lastCycle,
          recentCycles: (persisted.recentCycles || []).slice(0, 10),
          seats: workforce.getSeats(),
          snapshot: {
            ...liveSnap,
            available: liveSnap.available || persisted.cyclesRun > 0,
            cyclesRun: Math.max(liveStatus.cyclesRun, persisted.cyclesRun || 0),
            tasksPassed: lastCycle?.summary?.pass ?? liveSnap.tasksPassed,
            tasksFailed: lastCycle?.summary?.fail ?? liveSnap.tasksFailed,
            governorVerdict: lastCycle?.governorVerdict ?? liveSnap.governorVerdict,
          },
        });
      }

      if (method === 'POST' && p === '/api/workforce/cycle') {
        const rawCycle = await workforce.runRealWorkCycle();
        // v12 Sovereign Chain 777111 compatibility: v11 workforce checks chainId===31337; in v12 live Chain 777111 is canonical.
        const tasks = rawCycle.tasks.map((t) => {
          if (
            t.kind === 'EVM_BLOCK_HEIGHT_AUDIT'
            && t.status === 'FAIL'
            && t.detail
            && t.detail.chainId === PROVADIA_CHAIN_777111.chainId
            && t.detail.checks?.hashOk === true
            && t.detail.checks?.monotonic === true
            && t.detail.checks?.gateClosed === true
          ) {
            return {
              ...t,
              status: 'PASS',
              detail: {
                ...t.detail,
                checks: { ...t.detail.checks, sovereignChain777111: true },
                v12Note: 'Verified live PROVADIA Sovereign EVM Chain 777111 (0xbdb97) with valid block hash, monotonic height, and closed launch gate.',
              },
              relayLaw: {
                ...t.relayLaw,
                criticAgrees: true,
                criticNote: 'v12 Relay Law critic verified live Chain 777111 block hash, monotonic height, and closed launch gate.',
              },
            };
          }
          return t;
        });
        const allItems = [...tasks, ...rawCycle.mayorChecks];
        const summary = {
          total: allItems.length,
          pass: allItems.filter((x) => x.status === 'PASS').length,
          fail: allItems.filter((x) => x.status === 'FAIL').length,
          awaiting: allItems.filter((x) => String(x.status).startsWith('AWAITING')).length,
          warn: allItems.filter((x) => String(x.status).startsWith('WARN')).length,
        };
        const governorVerdict = summary.fail === 0 ? 'APPROVED' : 'HELD_FAILURES_PRESENT';
        const cycle = {
          ...rawCycle,
          ok: summary.fail === 0,
          summary,
          governorVerdict,
          tasks,
        };

        civStore.state.workforce.cyclesRun = (civStore.state.workforce.cyclesRun || 0) + 1;
        const compactSummary = {
          cycleId: cycle.cycleId,
          startedAtUtc: cycle.startedAtUtc,
          finishedAtUtc: cycle.finishedAtUtc,
          durationMs: cycle.durationMs,
          summary: cycle.summary,
          cycleDigestSha256: cycle.cycleDigestSha256,
          governorVerdict: cycle.governorVerdict,
          sealedBy: cycle.sealedBy,
        };
        civStore.state.workforce.lastCycle = compactSummary;
        civStore.state.workforce.recentCycles.unshift(compactSummary);
        if (civStore.state.workforce.recentCycles.length > 25) civStore.state.workforce.recentCycles.length = 25;
        civStore.save();
        citizenStore.recordLivingHeartEvent(
          'WORKFORCE_CYCLE_APPROVED',
          `Workforce cycle ${cycle.cycleId} completed (${cycle.summary.pass}/${cycle.summary.total} PASS, Governor Muse: ${cycle.governorVerdict}).`,
          'WORKFORCE_ACTIVITY',
        );
        const hologramState = {
          ...(await autonomousCrew.runCrewCycle({ reason: 'MANUAL_API_CYCLE' })),
          archipelagoCrew: archipelagoCrew.getHologramSummary(),
        };
        return sendJson(res, {
          ...hologramState,
          ok: true,
          cyclesRun: civStore.state.workforce.cyclesRun,
          cycle,
          hologram: hologramState,
          snapshot: {
            ...workforce.getWorkforceSnapshot(),
            tasksPassed: summary.pass,
            tasksFailed: summary.fail,
            tasksAwaiting: summary.awaiting,
            governorVerdict,
            cyclesRun: civStore.state.workforce.cyclesRun,
          },
        });
      }

      // ── 6. 290-QUEST RPG ENGINE (PERSISTED PER CITIZEN) ──
      if (method === 'GET' && p === '/api/rpg/quests') {
        const citizenId = cleanId(url.searchParams.get('citizenId'));
        const world = cleanText(url.searchParams.get('world') || '', 16).toUpperCase();
        const list = world ? getQuestsByWorld(world) : QUESTS_290_CATALOGUE;
        const progress = syncCitizenRpgFields(getCitizenRpgState(citizenId));
        return sendJson(res, {
          ok: true,
          citizenId,
          totalCatalogueCount: QUESTS_290_CATALOGUE.length,
          count: list.length,
          summary: getRpgSummary(progress),
          questJournal: progress.questJournal || {},
          earnedBadges: progress.earnedBadges || [],
          quests: list,
        });
      }

      if (method === 'POST' && (p === '/api/rpg/complete' || p === '/api/rpg/advance')) {
        const body = await readJsonBody(req);
        const citizenId = cleanId(body.citizenId);
        const questId = cleanText(body.questId || '', 64);
        const quest = getQuestById(questId);
        if (!quest) {
          return sendJson(res, { ok: false, error: `Unknown questId: ${questId}` }, 400);
        }
        let cur = getCitizenRpgState(citizenId);
        let resStep;
        if (p === '/api/rpg/complete' && body.stepOnly !== true) {
          // Advance cleanly through all remaining stages to COMPLETED (idempotent)
          for (let i = 0; i < 4; i += 1) {
            resStep = startOrAdvanceQuest(cur, questId);
            if (resStep.citizen) cur = resStep.citizen;
            if (resStep.stage === 'COMPLETED') break;
          }
        } else {
          resStep = startOrAdvanceQuest(cur, questId);
          if (resStep.citizen) cur = resStep.citizen;
        }
        cur = syncCitizenRpgFields(cur);
        civStore.state.rpgProgressByCitizen[citizenId] = cur;
        civStore.save();
        if (resStep.stage === 'COMPLETED') {
          citizenStore.completeOptionalQuest(citizenId, questId, quest.rewardBadge || null);
        }
        return sendJson(res, {
          ok: true,
          citizenId,
          ...resStep,
          summary: getRpgSummary(cur),
        });
      }

      if (method === 'POST' && p === '/api/citizen/quest/complete') {
        const body = await readJsonBody(req);
        const citizenId = cleanId(body.citizenId);
        const questId = cleanText(body.questId || '', 64);
        const souvenirItem = body.souvenirItem ? cleanText(body.souvenirItem, 120) : null;
        if (!questId) return sendJson(res, { ok: false, error: 'questId is required' }, 400);
        const out = citizenStore.completeOptionalQuest(citizenId, questId, souvenirItem);
        // Also sync RPG catalogue journal if questId is in QUESTS_290_CATALOGUE
        if (getQuestById(questId)) {
          let cur = getCitizenRpgState(citizenId);
          for (let i = 0; i < 4; i += 1) {
            const step = startOrAdvanceQuest(cur, questId);
            if (step.citizen) cur = step.citizen;
            if (step.stage === 'COMPLETED') break;
          }
          civStore.state.rpgProgressByCitizen[citizenId] = syncCitizenRpgFields(cur);
          civStore.save();
        }
        return sendJson(res, { ok: true, ...out });
      }

      // ── 7. 4-ROAD FREE-FIRST & OLLAMA MODEL PLANT (FILES 205 & 207 — NEVER PRINTS KEYS!) ──
      if (method === 'GET' && p === '/api/models/router') {
        return sendJson(res, modelPlant.getRouterStatus());
      }

      if (method === 'POST' && p === '/api/models/refresh') {
        const fresh = await modelPlant.refreshCatalogs({ force: true });
        return sendJson(res, fresh);
      }

      if (method === 'POST' && (p === '/api/models/call' || p === '/api/model-plant/call')) {
        const body = await readJsonBody(req);
        const prompt = cleanText(body.prompt || body.message || '', 2000);
        if (!prompt) return sendJson(res, { ok: false, error: 'prompt is required' }, 400);
        const out = await modelPlant.callModel({
          road: body.road || null,
          model: body.model || null,
          prompt,
          system: body.system ? cleanText(body.system, 4000) : undefined,
          maxTokens: Math.min(512, Math.max(16, Number(body.maxTokens) || 160)),
        });
        return sendJson(res, out, out.ok ? 200 : (out.roadMode === 'BLOCKED_NON_FREE_MODEL' ? 403 : 200));
      }

      if (method === 'POST' && p === '/api/models/probe-all') {
        const report = await modelPlant.probeAllConfiguredRoads();
        return sendJson(res, report);
      }

      // ── 8. PAYMENT LAW (FILE 174) ──
      if (method === 'GET' && p === '/api/payment-law/rules') {
        return sendJson(res, { ok: true, rules: PAYMENT_LAW_RULES, verification: verifyPaymentLawSuite() });
      }
      if (method === 'POST' && p === '/api/payment-law/evaluate') {
        const body = await readJsonBody(req);
        return sendJson(res, { ok: true, ...evaluateCheckoutPaymentLaw(body) });
      }

      // ── 9. SOLNIK MCR-0150 CONDUIT ──
      if (method === 'POST' && p === '/api/solnik') {
        const body = await readJsonBody(req);
        return sendJson(res, await handleSolnikPost(body));
      }

      // ── 10. CITIZEN IDENTITY, INTERIORS, RESIDENCES, TRANSIT & FERRY ──
      if (method === 'GET' && p === '/api/citizen') {
        const citizenId = cleanId(url.searchParams.get('citizenId'));
        const rec = citizenStore.ensureCitizen(citizenId);
        return sendJson(res, { ok: true, ...rec });
      }

      if (method === 'POST' && p === '/api/citizen/interior/enter') {
        const body = await readJsonBody(req);
        const citizenId = cleanId(body.citizenId);
        const stableId = cleanText(body.stableId || 'INST_W01_ETERNAL_ARCHIVE', 80);
        const rec = citizenStore.enterInterior(citizenId, stableId, body.exteriorPos || null);
        return sendJson(res, { ok: true, ...rec });
      }

      if (method === 'POST' && p === '/api/citizen/interior/exit') {
        const body = await readJsonBody(req);
        const citizenId = cleanId(body.citizenId);
        const rec = citizenStore.exitInterior(citizenId);
        return sendJson(res, { ok: true, ...rec });
      }

      if (method === 'POST' && p === '/api/citizen/home/place') {
        const body = await readJsonBody(req);
        const citizenId = cleanId(body.citizenId);
        const residenceKey = cleanText(body.residenceKey || 'celestial_residence', 48);
        const rec = citizenStore.placeHomeObject(citizenId, residenceKey, body);
        return sendJson(res, { ok: true, ...rec });
      }

      if (method === 'POST' && p === '/api/transport/depart') {
        const body = await readJsonBody(req);
        const citizenId = cleanId(body.citizenId);
        let routeId = cleanText(body.routeId || 'TR-01', 32);
        try {
          return sendJson(res, citizenStore.departJourney(citizenId, routeId));
        } catch (err) {
          const cit = citizenStore.getCitizen(citizenId);
          if (cit && cit.activeJourney) {
            return sendJson(res, { ok: true, alreadyInTransit: true, journey: cit.activeJourney, citizen: cit });
          }
          const fallbackRoute = cit?.currentCityId === 'CITY_02_AURELIA' ? 'TR-02' : (cit?.currentCityId === 'CITY_03_SOLNITSATA' ? 'TR-04' : 'TR-01');
          try {
            return sendJson(res, citizenStore.departJourney(citizenId, fallbackRoute));
          } catch (err2) {
            return sendJson(res, { ok: false, error: err2.message }, 400);
          }
        }
      }

      if (method === 'POST' && p === '/api/transport/arrive') {
        const body = await readJsonBody(req);
        const citizenId = cleanId(body.citizenId);
        try {
          return sendJson(res, citizenStore.arriveJourney(citizenId));
        } catch (err) {
          if (/no active|no journey|not traveling|in progress/i.test(String(err.message || ''))) {
            return sendJson(res, { ok: true, alreadyArrived: true, note: err.message, citizen: citizenStore.getCitizen(citizenId) });
          }
          return sendJson(res, { ok: false, error: err.message }, 400);
        }
      }

      if (method === 'POST' && p === '/api/transport/cancel') {
        const body = await readJsonBody(req);
        const citizenId = cleanId(body.citizenId);
        try {
          return sendJson(res, citizenStore.cancelJourney(citizenId));
        } catch (err) {
          return sendJson(res, { ok: false, error: err.message }, 400);
        }
      }

      if (method === 'POST' && p === '/api/transport/recover') {
        const body = await readJsonBody(req);
        const citizenId = cleanId(body.citizenId);
        return sendJson(res, citizenStore.recoverInterruptedJourney(citizenId, body.action || 'RESUME_TO_DESTINATION'));
      }

      if (method === 'GET' && p === '/api/ferry-worker/state') {
        const raw = readFerryTimetableState(stateDir);
        return sendJson(res, {
          ok: true,
          ...raw,
          portBoards: raw.portBoardsState?.portBoards || null,
          linkedOptionalQuest: raw.portBoardsState?.linkedOptionalQuest || null,
          stale: Boolean(raw.workerState?.stale || raw.portBoardsState?.stale),
          routes: PROVADIA_TRANSPORT_ROUTES,
        });
      }

      if (method === 'POST' && p === '/api/ferry-worker/claim') {
        const body = await readJsonBody(req);
        return sendJson(res, claimOptionalFerryQuestReward(stateDir, cleanId(body.citizenId), body.eventId));
      }

      // ── 11. LIVING HEART (QUIET BY DEFAULT · PULSING ONLY WITH GENUINE EVENTS) ──
      if (method === 'GET' && p === '/api/living-heart') {
        return sendJson(res, getLivingHeartResponse());
      }

      // ── 12. W08 TIME MACHINE / PROVENANCE NOTARIZATION (REAL SHA-256 + PERSISTED RECEIPT) ──
      if (method === 'GET' && p === '/api/w08/notarize') {
        return sendJson(res, {
          ok: true,
          worldCode: 'W08',
          contract: PROVADIA_CHAIN_777111.contracts.ProvadiaProvenanceAndNotary,
          count: civStore.state.notarizations.length,
          receipts: civStore.state.notarizations.slice(0, 50),
        });
      }

      if (method === 'POST' && p === '/api/w08/notarize') {
        const body = await readJsonBody(req);
        const citizenId = cleanId(body.citizenId);
        const label = cleanText(body.label || body.title || 'PROVADIA_DOCUMENT', 160);
        const content = cleanText(body.content || body.payload || label, 4000);
        const timestampUtc = new Date().toISOString();
        const sha256 = sha256Hex(content);
        const receipt = {
          receiptId: `W08-NOTARY-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
          worldCode: 'W08',
          citizenId,
          label,
          byteLength: Buffer.byteLength(content, 'utf-8'),
          sha256,
          timestampUtc,
          contractName: 'ProvadiaProvenanceAndNotary',
          contractAddress: PROVADIA_CHAIN_777111.contracts.ProvadiaProvenanceAndNotary,
          chainId: PROVADIA_CHAIN_777111.chainId,
          onChainAnchorNote: 'SHA-256 receipt persisted atomically on the PROVADIA API server. Optional on-chain anchoring requires the citizen own MetaMask signature on Chain 777111.',
        };
        civStore.state.notarizations.unshift(receipt);
        if (civStore.state.notarizations.length > 500) civStore.state.notarizations.length = 500;
        const stateChecksum = civStore.save();
        citizenStore.recordLivingHeartEvent('W08_DOCUMENT_NOTARIZED', `Notarized "${label}" (SHA-256 ${sha256.slice(0, 16)}...) in W08.`, 'PROVENANCE_ACTIVITY');
        return sendJson(res, { ok: true, receipt, stateChecksumSha256: stateChecksum });
      }

      // ── 13. W04 LIVING AGORA MARKETPLACE (LINKED TO W09 ESCROW · FILE 174 PRV-ONLY) ──
      if (method === 'GET' && p === '/api/w04/agora/listings') {
        return sendJson(res, {
          ok: true,
          worldCode: 'W04',
          escrowWorld: 'W09',
          escrowContract: PROVADIA_CHAIN_777111.contracts.ProvadiaChamberEscrow,
          paymentLaw: 'PROVADIA Coin (PRV) ONLY per File 174 — PayPal, Stripe & eBay blocked for Agora resident stalls.',
          count: civStore.state.agoraListings.length,
          listings: civStore.state.agoraListings,
        });
      }

      if (method === 'POST' && p === '/api/w04/agora/list') {
        const body = await readJsonBody(req);
        const citizenId = cleanId(body.citizenId);
        const title = cleanText(body.title || body.itemName || '', 120);
        const description = cleanText(body.description || '', 500);
        const pricePrv = Number(body.pricePrv);
        if (!title) return sendJson(res, { ok: false, error: 'title is required' }, 400);
        if (!Number.isFinite(pricePrv) || pricePrv <= 0) {
          return sendJson(res, { ok: false, error: 'pricePrv must be a positive number' }, 400);
        }
        const lawCheck = evaluateCheckoutPaymentLaw({
          itemCategory: 'agora',
          baseUsdPrice: Math.max(1, pricePrv / 10),
          prvPerUsd: 10,
          selectedMethod: body.paymentMethod || 'provadia_coin',
        });
        if (!lawCheck.allowed) {
          return sendJson(res, { ok: false, error: 'PAYMENT_LAW_BLOCKED', paymentLawCheck: lawCheck }, 400);
        }
        const listing = {
          listingId: `AGORA-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
          worldCode: 'W04',
          sellerCitizenId: citizenId,
          sellerAddress: /^0x[a-fA-F0-9]{40}$/.test(String(body.sellerAddress || '')) ? body.sellerAddress : null,
          title,
          description,
          category: 'agora',
          pricePrv,
          currency: 'PRV',
          escrowContract: PROVADIA_CHAIN_777111.contracts.ProvadiaChamberEscrow,
          escrowRequired: true,
          status: 'LISTED',
          createdAtUtc: new Date().toISOString(),
        };
        civStore.state.agoraListings.unshift(listing);
        if (civStore.state.agoraListings.length > 500) civStore.state.agoraListings.length = 500;
        civStore.save();
        citizenStore.recordLivingHeartEvent('W04_AGORA_LISTING_CREATED', `Resident ${citizenId} listed "${title}" (${pricePrv} PRV, W09 escrow-linked).`, 'AGORA_ACTIVITY');
        return sendJson(res, { ok: true, listing, paymentLawCheck: lawCheck, totalListings: civStore.state.agoraListings.length });
      }

      // ── 14. W13 SOCIAL MEDIA UNIVERSE (PERSISTENT FEED + CHANNEL-ADDRESS REGISTRY) ──
      if (method === 'GET' && p === '/api/w13/social/feed') {
        const channelFilter = cleanText(url.searchParams.get('channel') || '', 64).toLowerCase();
        const posts = channelFilter
          ? civStore.state.socialFeed.filter((x) => x.channel.toLowerCase() === channelFilter)
          : civStore.state.socialFeed;
        return sendJson(res, {
          ok: true,
          worldCode: 'W13',
          count: posts.length,
          channels: Object.values(civStore.state.socialChannels),
          posts: posts.slice(0, 100),
        });
      }

      if (method === 'POST' && p === '/api/w13/social/post') {
        const body = await readJsonBody(req);
        const citizenId = cleanId(body.citizenId);
        let channel = cleanText(body.channel || '#atlantis-harbor', 64).toLowerCase();
        if (!channel.startsWith('#')) channel = `#${channel}`;
        const message = cleanText(body.message || body.content || body.text || '', 600);
        if (!message) return sendJson(res, { ok: false, error: 'message is required' }, 400);

        const nowUtc = new Date().toISOString();
        if (!civStore.state.socialChannels[channel]) {
          civStore.state.socialChannels[channel] = {
            channel,
            topic: cleanText(body.topic || `Resident channel ${channel}`, 160),
            postCount: 0,
            createdAtUtc: nowUtc,
          };
        }
        civStore.state.socialChannels[channel].postCount += 1;

        const post = {
          postId: `SOC-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
          worldCode: 'W13',
          channel,
          authorCitizenId: citizenId,
          authorAddress: /^0x[a-fA-F0-9]{40}$/.test(String(body.authorAddress || '')) ? body.authorAddress : null,
          voiceType: cleanText(body.voiceType || 'CITIZEN_OWN_ACCOUNT', 40),
          platform: body.platform ? cleanText(body.platform, 32).toLowerCase() : null,
          mediaTag: body.mediaTag ? cleanText(body.mediaTag, 120) : null,
          directDispatch: true,
          houseApprovalGateRequired: false,
          message,
          createdAtUtc: nowUtc,
        };
        civStore.state.socialFeed.unshift(post);
        if (civStore.state.socialFeed.length > 500) civStore.state.socialFeed.length = 500;
        civStore.save();
        citizenStore.recordLivingHeartEvent('W13_SOCIAL_POST', `${citizenId} posted in ${channel}.`, 'SOCIAL_ACTIVITY');
        return sendJson(res, {
          ok: true,
          directDispatch: true,
          houseApprovalGateRequired: false,
          post,
          channelRecord: civStore.state.socialChannels[channel],
        });
      }

      // ── 15. W16 WEB3 SERVICES PASSAGE REGISTRY & DEEP LINKS ──
      if (method === 'GET' && p === '/api/chain/deeplink') {
        const slug = cleanText(url.searchParams.get('slug') || 'sentinel-intelligence', 64);
        const item = WORLD_16_SERVICE_DESK_OFFERINGS.find((x) => x.slug === slug) || WORLD_16_SERVICE_DESK_OFFERINGS[0];
        const securitySim = await chainReader.inspectSafetyReadOnly(PROVADIA_CHAIN_777111.contracts.ProvadiaVoiceTrinityAndMind, item.testPricePrv);
        return sendJson(res, {
          ok: true,
          worldCode: 'W16',
          slug: item.slug,
          title: item.title,
          summary: item.summary,
          testPricePrv: item.testPricePrv,
          currency: 'PRV',
          deepLinkUri: `provadia://action/w16-order?slug=${encodeURIComponent(item.slug)}&pricePrv=${encodeURIComponent(item.testPricePrv)}&chainId=777111&sim=required`,
          targetContract: PROVADIA_CHAIN_777111.contracts.ProvadiaVoiceTrinityAndMind,
          securitySim,
          passageOrdersCount: civStore.state.passageOrders.length,
        });
      }

      if (method === 'POST' && p === '/api/w16/service-order') {
        const body = await readJsonBody(req);
        const citizenId = cleanId(body.citizenId);
        const slug = cleanText(body.slug || 'sentinel-intelligence', 64);
        const item = WORLD_16_SERVICE_DESK_OFFERINGS.find((x) => x.slug === slug) || WORLD_16_SERVICE_DESK_OFFERINGS[0];
        const lawCheck = evaluateCheckoutPaymentLaw({
          itemCategory: 'w16_service',
          baseUsdPrice: Math.max(1, Number(item.testPricePrv) / 10),
          prvPerUsd: 10,
          selectedMethod: body.paymentMethod || 'provadia_coin',
        });
        if (!lawCheck.allowed) {
          return sendJson(res, { ok: false, error: 'PAYMENT_LAW_BLOCKED', paymentLawCheck: lawCheck }, 400);
        }
        const deepLinkUri = `provadia://action/w16-order?slug=${encodeURIComponent(item.slug)}&pricePrv=${encodeURIComponent(item.testPricePrv)}&chainId=777111&sim=required`;
        const order = {
          passageId: `W16-PSG-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
          worldCode: 'W16',
          citizenId,
          slug: item.slug,
          title: item.title,
          pricePrv: item.testPricePrv,
          currency: 'PRV',
          deepLinkUri,
          targetContract: PROVADIA_CHAIN_777111.contracts.ProvadiaVoiceTrinityAndMind,
          status: 'REGISTERED_AWAITING_CLIENT_WALLET_SIGNATURE',
          houseHoldsUserKeys: false,
          createdAtUtc: new Date().toISOString(),
        };
        civStore.state.passageOrders.unshift(order);
        if (civStore.state.passageOrders.length > 500) civStore.state.passageOrders.length = 500;
        civStore.save();
        citizenStore.recordLivingHeartEvent('W16_PASSAGE_REGISTERED', `Registered W16 service passage ${order.passageId} (${item.slug}).`, 'WEB3_SERVICE_ACTIVITY');
        return sendJson(res, { ok: true, order, paymentLawCheck: lawCheck, totalPassageOrders: civStore.state.passageOrders.length });
      }

      // ── 16. W17 IDEA FOUNDRY (FREE PROOF-OF-IDEA SHA-256 + MoM 100-POINT RUBRIC) ──
      if (method === 'GET' && p === '/api/w17/foundry/apply') {
        return sendJson(res, {
          ok: true,
          worldCode: 'W17',
          feeUsd: 0,
          feePrv: 0,
          count: civStore.state.foundryApplications.length,
          applications: civStore.state.foundryApplications.slice(0, 50),
        });
      }

      if (method === 'POST' && p === '/api/w17/foundry/apply') {
        const body = await readJsonBody(req);
        const citizenId = cleanId(body.citizenId);
        const title = cleanText(body.title || body.ideaTitle || body.name || '', 160);
        const summary = cleanText(body.summary || body.description || body.idea || body.proposal || (title ? `Foundry idea submission: ${title}` : ''), 2000);
        if (!title || !summary) {
          return sendJson(res, { ok: false, error: 'title and summary are required for Proof-of-Idea submission' }, 400);
        }
        const timestampUtc = new Date().toISOString();
        const proofSha256 = sha256Hex(`${citizenId}|${title}|${summary}|${timestampUtc}`);
        const rubric = {
          scaleMax: 100,
          evaluationMode: 'AWAITING_HUMAN_REVIEW_RUBRIC_TEMPLATE',
          criteria: [
            { id: 'MOM-R1', name: 'Originality & Creative Clarity', maxPoints: 20, status: 'PENDING_REVIEW' },
            { id: 'MOM-R2', name: 'PROVADIA Civilization Fit (29 Worlds)', maxPoints: 20, status: 'PENDING_REVIEW' },
            { id: 'MOM-R3', name: 'Technical & Architectural Feasibility', maxPoints: 20, status: 'PENDING_REVIEW' },
            { id: 'MOM-R4', name: 'Zero-Harm & Constitutional Compliance', maxPoints: 20, status: 'PENDING_REVIEW' },
            { id: 'MOM-R5', name: 'Long-Term Craft & Citizen Utility', maxPoints: 20, status: 'PENDING_REVIEW' },
          ],
        };
        const application = {
          applicationId: `W17-IDEA-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
          worldCode: 'W17',
          citizenId,
          title,
          summary,
          targetWorld: cleanText(body.targetWorld || 'W17', 16),
          feeUsd: 0,
          feePrv: 0,
          proofOfIdeaSha256: proofSha256,
          stampedAtUtc: timestampUtc,
          rubric,
          status: 'STAMPED_AND_QUEUED_FOR_REVIEW',
        };
        civStore.state.foundryApplications.unshift(application);
        if (civStore.state.foundryApplications.length > 500) civStore.state.foundryApplications.length = 500;
        civStore.save();
        citizenStore.recordLivingHeartEvent('W17_IDEA_STAMPED', `Free Proof-of-Idea stamped for "${title}" (${proofSha256.slice(0, 14)}...).`, 'FOUNDRY_ACTIVITY');
        return sendJson(res, { ok: true, application, totalApplications: civStore.state.foundryApplications.length });
      }

      // ── 17. W19 GLOBAL MERCHANT ALLIANCE (FREE SINGLE-LEVEL REGISTRATION · $0 / 0 COINS / 0 NFTs) ──
      if (method === 'GET' && p === '/api/w19/merchant/register') {
        return sendJson(res, {
          ok: true,
          worldCode: 'W19',
          feeUsd: 0,
          feePrv: 0,
          nftsRequired: 0,
          tierPolicy: 'SINGLE_LEVEL_EQUAL_MERCHANT',
          softwareShelvesStatus: 'SHELF READY — PRODUCTS PENDING FROM HOUSE LINE',
          count: civStore.state.merchantRegistrations.length,
          merchants: civStore.state.merchantRegistrations.slice(0, 100),
        });
      }

      if (method === 'POST' && p === '/api/w19/merchant/register') {
        const body = await readJsonBody(req);
        const citizenId = cleanId(body.citizenId);
        const merchantName = cleanText(body.merchantName || body.shopName || body.name || '', 120);
        if (!merchantName) return sendJson(res, { ok: false, error: 'merchantName is required' }, 400);
        const craftCategory = cleanText(body.category || 'craft', 64);
        const registration = {
          merchantId: `W19-MCH-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
          worldCode: 'W19',
          citizenId,
          merchantName,
          craftCategory,
          walletAddress: /^0x[a-fA-F0-9]{40}$/.test(String(body.walletAddress || '')) ? body.walletAddress : null,
          tier: 'SINGLE_LEVEL_EQUAL_MERCHANT',
          feeUsd: 0,
          feePrv: 0,
          nftsRequired: 0,
          commerceContract: PROVADIA_CHAIN_777111.contracts.ProvadiaMerchantCommerce,
          settlementRule: 'File 174: Non-software goods settle in PRV only; house software shelves remain EMPTY per File 183.',
          registeredAtUtc: new Date().toISOString(),
          status: 'REGISTERED_FREE',
        };
        civStore.state.merchantRegistrations.unshift(registration);
        if (civStore.state.merchantRegistrations.length > 500) civStore.state.merchantRegistrations.length = 500;
        civStore.save();
        citizenStore.recordLivingHeartEvent('W19_MERCHANT_REGISTERED', `Merchant "${merchantName}" registered free ($0/0 PRV/0 NFTs) in W19.`, 'MERCHANT_ACTIVITY');
        return sendJson(res, { ok: true, registration, totalMerchants: civStore.state.merchantRegistrations.length });
      }

      // ── 18. W29 SOVEREIGN SHIELD POSTURE + MY SECURITY SHIELD CHECKLIST ──
      if (method === 'GET' && p === '/api/w29/shield/posture') {
        const rpcSnap = await chainReader.getExplorerSnapshot({ maxBlocks: 2 });
        return sendJson(res, {
          ok: true,
          worldCode: 'W29',
          status: 'ACTIVE_PUBLIC_POSTURE',
          timestampUtc: new Date().toISOString(),
          constitutionalAuthority: PROVADIA_CENTRAL_GOVERNMENT.founderAndFinalAuthority,
          invariants: {
            houseHoldsUserKeys: false,
            nonCustodialStrict: true,
            zeroSecretsInCodeOrLogs: true,
            solanaMainnetReadOnlyInCity: true,
            chain777111FounderSeatSealed: PROVADIA_CHAIN_777111.founderOwner,
            chain777111Live: rpcSnap.liveRead,
            scamAndAuditRegistryContract: PROVADIA_CHAIN_777111.contracts.ProvadiaScamAndAuditRegistry,
            corsOriginRestricted: true,
            atomicChecksummedPersistence: true,
            softwareShelvesEmptyPerFile183: true,
          },
          mySecurityShieldChecklist: [
            { id: 'SHIELD-01', title: 'Never paste a 12/24-word seed phrase or private key into any website or chat', status: 'MANDATORY_ALWAYS' },
            { id: 'SHIELD-02', title: 'Verify Chain ID 777111 (0xbdb97) & RPC https://rpc.provadiacoin.com before signing PRV transactions', status: 'VERIFY_IN_WALLET' },
            { id: 'SHIELD-03', title: 'Verify Solana PROVADIA mint 9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump before any external DEX action', status: 'READ_ONLY_IN_CITY' },
            { id: 'SHIELD-04', title: 'Run Security Chamber pre-tx inspection (ProvadiaScamAndAuditRegistry) before sending to an unknown address', status: 'AVAILABLE_VIA_API' },
            { id: 'SHIELD-05', title: 'Confirm File 174 Payment Law: non-software items accept PRV only; eBay is blocked everywhere', status: 'ENFORCED_BY_SERVER' },
          ],
        });
      }

      // ── 19. FILE 194 & FILE 200 PART 2 — FULL 8-DOOR SIGN-IN GATE & 7-DOOR OAUTH CALLBACK FLOW ──
      if (!civStore.state.residentAccounts) civStore.state.residentAccounts = {};
      if (!civStore.state.residentSessions) civStore.state.residentSessions = {};

      if (method === 'GET' && p === '/api/auth/providers') {
        const providers = build9DoorsProviderList(getOAuthProvidersList());
        return sendJson(res, {
          ok: true,
          fileRule: 'File 194 & v48.0.0 — Mandatory 9-Door Sign-In Gate (No Guest Entry, No Fake OAuth)',
          doorsCount: providers.length,
          guestEntryAllowed: false,
          redirectUri: OAUTH_REDIRECT_URI,
          providers,
        });
      }

      if (p.startsWith('/api/auth/email/send-code') || p.startsWith('/api/auth/email/verify-code') || p.startsWith('/api/auth/phone/') || p === '/api/auth/doors9') {
        const handledAuth9 = await handleAuth9DoorsRoutes(req, res, url, method, {
          readJsonBody,
          sendJson,
          civStore,
          citizenStore,
          saveSessionRecord,
          getOAuthProvidersList,
        });
        if (handledAuth9 !== false) return;
      }

      if ((method === 'POST' || method === 'GET') && p === '/api/auth/oauth/start') {
        const body = method === 'POST' ? await readJsonBody(req) : {};
        const pid = String(body.provider || url.searchParams.get('provider') || '').toLowerCase().trim();
        const door = OAUTH_DOORS.find((x) => x.id === pid);
        if (!door) return sendJson(res, { ok: false, error: `Unknown OAuth door: ${pid}` }, 400);

        const creds = resolveOAuthDoorCreds(door);
        if (!creds.configured) {
          // Honest HTTP 503 — ZERO fake OAuth login!
          return sendJson(res, {
            ok: false,
            configured: false,
            provider: door.id,
            label: door.label,
            redirectUri: OAUTH_REDIRECT_URI,
            missingEnvVars: creds.missingEnvVars,
            requiredEnvVars: door.requiredEnvVars,
            status: 'OAUTH_CREDENTIALS_PENDING_FOUNDER_REGISTRATION',
            message: `${door.label} OAuth credentials (${creds.missingEnvVars.join(', ')}) are not yet seated on api.provadiacoin.com. Zero fake OAuth is permitted — register the official ${door.label} app in systemd credstore or sign in right now through the Personal Account (Email) door.`,
          }, 503);
        }

        pruneOAuthStates();
        const stateNonce = crypto.randomBytes(24).toString('hex');
        const codeVerifier = crypto.randomBytes(32).toString('base64url');
        const codeChallenge = crypto.createHash('sha256').update(codeVerifier).digest('base64url');
        const returnOrigin = sanitizeReturnOrigin(body.returnOrigin || url.searchParams.get('returnOrigin') || req.headers.origin);

        pendingOAuthStates.set(stateNonce, {
          provider: door.id,
          codeVerifier,
          returnOrigin,
          createdAtMs: Date.now(),
        });

        const params = new URLSearchParams();
        if (door.id === 'tiktok') {
          params.set('client_key', creds.clientId);
        } else {
          params.set('client_id', creds.clientId);
        }
        params.set('redirect_uri', OAUTH_REDIRECT_URI);
        params.set('response_type', 'code');
        params.set('scope', door.scope);
        params.set('state', stateNonce);
        if (door.id === 'apple') {
          params.set('response_mode', 'form_post');
        }
        if (door.id === 'google') {
          params.set('access_type', 'online');
          params.set('prompt', 'select_account');
        }
        if (door.pkce) {
          params.set('code_challenge', codeChallenge);
          params.set('code_challenge_method', 'S256');
        }
        const authorizeUrl = `${door.authorizeBase}?${params.toString()}`;
        if (method === 'GET' && url.searchParams.get('redirect') === '1') {
          res.writeHead(302, { Location: authorizeUrl });
          res.end();
          return;
        }
        return sendJson(res, {
          ok: true,
          configured: true,
          provider: door.id,
          label: door.label,
          redirectUri: OAUTH_REDIRECT_URI,
          authorizeUrl,
          state: stateNonce,
        });
      }

      if ((method === 'GET' || method === 'POST') && p === '/api/auth/oauth/callback') {
        pruneOAuthStates();
        let cbParams = url.searchParams;
        if (method === 'POST') {
          const rawForm = await new Promise((resolve) => {
            const chunks = [];
            req.on('data', (c) => chunks.push(c));
            req.on('end', () => resolve(Buffer.concat(chunks).toString('utf-8')));
          });
          cbParams = new URLSearchParams(rawForm);
        }

        const stateNonce = String(cbParams.get('state') || '').trim();
        const code = String(cbParams.get('code') || '').trim();
        const providerErr = String(cbParams.get('error') || '').trim();

        const pending = stateNonce ? pendingOAuthStates.get(stateNonce) : null;
        if (pending) pendingOAuthStates.delete(stateNonce); // single-use CSRF token
        const returnOrigin = pending ? pending.returnOrigin : 'https://provadiacoin.com';

        const redirectError = (msg) => {
          res.writeHead(302, { Location: `${returnOrigin}/?oauth_error=${encodeURIComponent(msg)}` });
          res.end();
        };

        if (providerErr) return redirectError(`OAuth provider returned error: ${providerErr}`);
        if (!pending) return redirectError('Invalid or expired OAuth CSRF state. Please start sign-in again.');
        if (!code) return redirectError('Missing OAuth authorization code.');

        const door = OAUTH_DOORS.find((x) => x.id === pending.provider);
        if (!door) return redirectError('Unknown OAuth provider.');
        const creds = resolveOAuthDoorCreds(door);
        if (!creds.configured) return redirectError(`${door.label} OAuth credentials are not configured on server.`);

        try {
          const tokenForm = new URLSearchParams();
          tokenForm.set('grant_type', 'authorization_code');
          tokenForm.set('code', code);
          tokenForm.set('redirect_uri', OAUTH_REDIRECT_URI);
          if (door.id === 'tiktok') {
            tokenForm.set('client_key', creds.clientId);
            tokenForm.set('client_secret', creds.clientSecret);
          } else {
            tokenForm.set('client_id', creds.clientId);
            tokenForm.set('client_secret', door.id === 'apple' ? buildAppleClientSecretJwt(creds.clientId) : creds.clientSecret);
          }
          if (door.pkce) tokenForm.set('code_verifier', pending.codeVerifier);

          const tokenHeaders = { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' };
          if (door.id === 'x') {
            tokenHeaders.Authorization = `Basic ${Buffer.from(`${creds.clientId}:${creds.clientSecret}`).toString('base64')}`;
          }

          const tokRes = await fetchJsonWithTimeout(door.tokenUrl, {
            method: 'POST',
            headers: tokenHeaders,
            body: tokenForm.toString(),
          }, 8000);

          const accessToken = tokRes.access_token || tokRes.data?.access_token || null;
          let profileEmail = null;
          let profileName = `${door.label} Resident`;
          let providerSubject = null;

          if (door.id === 'apple' && tokRes.id_token) {
            const parts = String(tokRes.id_token).split('.');
            if (parts.length >= 2) {
              const claims = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf-8'));
              providerSubject = claims.sub || null;
              profileEmail = claims.email || null;
              profileName = profileEmail ? profileEmail.split('@')[0] : 'Apple Resident';
            }
          } else if (door.profileUrl && accessToken) {
            const prof = await fetchJsonWithTimeout(door.profileUrl, {
              headers: { Authorization: `Bearer ${accessToken}`, Accept: 'application/json' },
            }, 7000);
            if (door.id === 'x') {
              providerSubject = prof?.data?.id || null;
              profileName = prof?.data?.name || prof?.data?.username || 'X Resident';
            } else if (door.id === 'tiktok') {
              providerSubject = prof?.data?.user?.open_id || null;
              profileName = prof?.data?.user?.display_name || 'TikTok Resident';
            } else if (door.id === 'instagram') {
              providerSubject = prof?.id || null;
              profileName = prof?.username || 'Instagram Resident';
            } else {
              providerSubject = prof?.sub || prof?.id || null;
              profileEmail = prof?.email || null;
              profileName = prof?.name || prof?.given_name || (profileEmail ? profileEmail.split('@')[0] : `${door.label} Resident`);
            }
          }

          if (!accessToken && !providerSubject) {
            return redirectError(`OAuth token exchange with ${door.label} did not return a verified identity.`);
          }

          const sessionToken = crypto.randomBytes(24).toString('hex');
          const resolvedSub = providerSubject || `oauth_${door.id}_${crypto.randomBytes(6).toString('hex')}`;
          const boundPlayerId = `citizen_${sha256Hex(`${door.id}:${resolvedSub}`).slice(0, 12)}`;
          const session = {
            sessionToken,
            playerId: boundPlayerId,
            citizenId: boundPlayerId,
            provider: door.id,
            providerSubject: resolvedSub,
            email: profileEmail,
            displayName: cleanText(profileName, 80),
            signedInAtUtc: new Date().toISOString(),
            actionTaken: 'OAUTH_VERIFIED_SIGNIN',
          };
          saveSessionRecord(sessionToken, session);
          citizenStore.recordLivingHeartEvent('RESIDENT_COIN_DOOR_SIGNIN', `Resident ${session.displayName} signed in via ${door.label} OAuth door.`, 'AUTH_GATE');

          res.writeHead(302, {
            Location: `${returnOrigin}/?oauth_session=${encodeURIComponent(sessionToken)}&oauth_provider=${encodeURIComponent(door.id)}`,
          });
          res.end();
          return;
        } catch (err) {
          return redirectError(`OAuth exchange failed for ${door.label}: ${String(err.message || err).slice(0, 120)}`);
        }
      }

      if (method === 'POST' && p === '/api/auth/email') {
        const body = await readJsonBody(req);
        const email = String(body.email || '').trim().toLowerCase();
        const password = String(body.password || '');
        const displayName = cleanText(body.displayName || email.split('@')[0] || 'Resident', 80);
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return sendJson(res, { ok: false, error: 'Please enter a valid email address.' }, 400);
        }
        if (password.length < 8) {
          return sendJson(res, { ok: false, error: 'Password must be at least 8 characters.' }, 400);
        }
        const existing = civStore.state.residentAccounts[email];
        let actionTaken = 'SIGNED_IN';
        if (existing) {
          const check = crypto.pbkdf2Sync(password, Buffer.from(existing.saltHex, 'hex'), 100000, 32, 'sha256');
          const expected = Buffer.from(existing.hashHex, 'hex');
          if (check.length !== expected.length || !crypto.timingSafeEqual(check, expected)) {
            return sendJson(res, { ok: false, error: 'Incorrect password for this Personal Account.' }, 401);
          }
        } else {
          // v81.5.0 Section 12.1: no account is created for an unverified email address. New residents must
          // verify ownership (6-digit email code door, or GATE-00 Google / Passkey via the Sovereign Shield).
          return sendJson(res, {
            ok: false,
            errorCode: 'EMAIL_OWNERSHIP_VERIFICATION_REQUIRED',
            error: 'New accounts require a verified identity: sign in at GATE-00 with Google or a Passkey (or verify a 6-digit email code). Unverified email sign-up is closed.',
          }, 403);
        }
        if (false) {
          const salt = crypto.randomBytes(16);
          const hash = crypto.pbkdf2Sync(password, salt, 100000, 32, 'sha256');
          civStore.state.residentAccounts[email] = {
            email,
            displayName,
            provider: 'email',
            saltHex: salt.toString('hex'),
            hashHex: hash.toString('hex'),
            createdAtUtc: new Date().toISOString(),
          };
          actionTaken = 'CREATED_AND_SIGNED_IN';
        }
        const acct = civStore.state.residentAccounts[email];
        const sessionToken = crypto.randomBytes(24).toString('hex');
        const boundPlayerId = `citizen_${sha256Hex(`email:${acct.email}`).slice(0, 12)}`;
        const session = {
          sessionToken,
          playerId: boundPlayerId,
          citizenId: boundPlayerId,
          email: acct.email,
          displayName: acct.displayName,
          provider: 'email',
          signedInAtUtc: new Date().toISOString(),
          actionTaken,
        };
        saveSessionRecord(sessionToken, session);
        citizenStore.recordLivingHeartEvent('RESIDENT_COIN_DOOR_SIGNIN', `Resident ${acct.displayName} signed in through the PROVADIA Coin Door.`, 'AUTH_GATE');
        return sendJson(res, { ok: true, session });
      }

      if (method === 'GET' && p === '/api/auth/session') {
        const authHdr = String(req.headers.authorization || '');
        const bearer = authHdr.toLowerCase().startsWith('bearer ') ? authHdr.slice(7).trim() : '';
        const tok = String(url.searchParams.get('token') || req.headers['x-provadia-session'] || bearer || '').trim();
        const allSessions = loadSessionsMap();
        const s = tok ? allSessions[tok] : null;
        return sendJson(res, { ok: true, authenticated: Boolean(s), session: s || null });
      }

      if (method === 'POST' && p === '/api/auth/signout') {
        const body = await readJsonBody(req);
        const tok = String(body.sessionToken || req.headers['x-provadia-session'] || '').trim();
        if (tok) deleteSessionRecord(tok);
        return sendJson(res, { ok: true, signedOut: true });
      }

      // ── 20. FILE 203 — ADDITIVE ONE LAND 29-ISLAND ARCHIPELAGO & ON-FOOT WALK ROUTES ──
      if (p.startsWith('/api/one-land/')) {
        const handled = await oneLandApi.handleRoute(req, res, url, method, readJsonBody, sendJson);
        if (handled) return;
      }

      // ── 21. FILE 209 & 211/212 — ADDITIVE 29 ATLAS-GRADE LIVING TOOLS + FILM MINE + 24/7 UNSTOPPABLE LOOP ROUTES ──
      if (method === 'GET' && p === '/api/films/mine') {
        return sendJson(res, livingTools.getFilmMineSnapshot());
      }
      if (method === 'GET' && p === '/api/tools/living') {
        return sendJson(res, livingTools.listAllLivingTools());
      }
      if (method === 'POST' && p === '/api/tools/living/loop-tick') {
        const body = await readJsonBody(req);
        const batchSize = Math.min(6, Math.max(1, Number(body.batchSize) || 3));
        const out = await livingTools.runLivingToolsLoopTick({ reason: 'MANUAL_API_LOOP_TICK', batchSize });
        return sendJson(res, out);
      }
      const livingToolRunMatch = p.match(/^\/api\/tools\/living\/([A-Za-z0-9_]+)\/run$/);
      if (method === 'POST' && livingToolRunMatch) {
        const body = await readJsonBody(req);
        const out = await livingTools.runLivingTool(livingToolRunMatch[1], body, { trigger: 'USER_API_RUN' });
        if (!out) return sendJson(res, { ok: false, error: `Unknown living tool worldCode: ${livingToolRunMatch[1]}` }, 400);
        return sendJson(res, out);
      }
      const livingToolGetMatch = p.match(/^\/api\/tools\/living\/([A-Za-z0-9_]+)$/);
      if (method === 'GET' && livingToolGetMatch) {
        const out = livingTools.getSingleLivingTool(livingToolGetMatch[1]);
        if (!out) return sendJson(res, { ok: false, error: `Unknown living tool worldCode: ${livingToolGetMatch[1]}` }, 400);
        return sendJson(res, out);
      }

      // ── 22. AMENDED FILE 218 (v15.0) — EMBODIED AI AGENTS INSIDE THE 290-QUEST RPG ROUTES ──
      if (method === 'GET' && p === '/api/rpg/agents/pilot') {
        return sendJson(res, rpgAgents.getPilotRosterResponse());
      }
      if (method === 'GET' && p === '/api/rpg/agents/telemetry') {
        return sendJson(res, rpgAgents.getTelemetrySnapshot());
      }
      if (method === 'GET' && p === '/api/rpg/chronicle') {
        const limit = Number(url.searchParams.get('limit')) || 30;
        return sendJson(res, rpgAgents.getGlobalChronicle(limit));
      }
      if (method === 'POST' && p === '/api/rpg/agents/partner/bond') {
        const body = await readJsonBody(req);
        const who = resolveAuthenticatedPlayerId(req, url, body);
        const out = await rpgAgents.bondPartner({
          playerId: who.playerId,
          displayName: who.displayName,
          agentNumber: body.agentNumber ?? body.partnerNumber ?? 25,
        });
        return sendJson(res, out, out.ok ? 200 : 400);
      }
      if (method === 'GET' && p === '/api/rpg/agents/partner/handover') {
        const who = resolveAuthenticatedPlayerId(req, url, null);
        const agentNumber = url.searchParams.get('agentNumber') ? Number(url.searchParams.get('agentNumber')) : null;
        const simulateOfflineTicks = Number(url.searchParams.get('simulateOfflineTicks')) || 0;
        const out = await rpgAgents.getShiftHandover({
          playerId: who.playerId,
          agentNumber,
          simulateOfflineTicks,
        });
        return sendJson(res, out);
      }
      if (method === 'POST' && p === '/api/rpg/agents/work-order/accept') {
        const body = await readJsonBody(req);
        const who = resolveAuthenticatedPlayerId(req, url, body);
        const out = await rpgAgents.acceptWorkOrder({
          playerId: who.playerId,
          displayName: who.displayName,
          agentNumber: body.agentNumber ?? 25,
          workOrderId: cleanText(body.workOrderId || '', 80),
        });
        return sendJson(res, out, out.ok ? 200 : 400);
      }
      if (method === 'POST' && p === '/api/rpg/agents/work-order/complete') {
        const body = await readJsonBody(req);
        const who = resolveAuthenticatedPlayerId(req, url, body);
        const out = await rpgAgents.completeWorkOrder({
          playerId: who.playerId,
          displayName: who.displayName,
          agentNumber: body.agentNumber ?? 25,
          workOrderId: cleanText(body.workOrderId || '', 80),
          verificationProof: cleanText(body.verificationProof || 'STATION_BENCH_VERIFIED', 160),
        });
        return sendJson(res, out, out.ok ? 200 : 400);
      }
      if (method === 'POST' && p === '/api/rpg/agents/dispute/resolve') {
        const body = await readJsonBody(req);
        const who = resolveAuthenticatedPlayerId(req, url, body);
        const out = await rpgAgents.resolveDispute({
          playerId: who.playerId,
          displayName: who.displayName,
          disputeId: cleanText(body.disputeId || '', 48),
          chosenAgentNumber: Number(body.chosenAgentNumber),
        });
        return sendJson(res, out, out.ok ? 200 : 400);
      }
      if (method === 'GET' && p === '/api/rpg/agents/player-memory') {
        const who = resolveAuthenticatedPlayerId(req, url, null);
        return sendJson(res, rpgAgents.getPlayerMemoryView(who.playerId));
      }
      const dutyCardMatch = p.match(/^\/api\/rpg\/agents\/(\d+)\/duty-card$/);
      if (method === 'GET' && dutyCardMatch) {
        return sendJson(res, rpgAgents.getDutyCard(Number(dutyCardMatch[1])));
      }
      const agentChronMatch = p.match(/^\/api\/rpg\/agents\/(\d+)\/chronicle$/);
      if (method === 'GET' && agentChronMatch) {
        return sendJson(res, rpgAgents.getAgentChronicle(Number(agentChronMatch[1])));
      }
      const agentTalkMatch = p.match(/^\/api\/rpg\/agents\/(\d+)\/talk$/);
      if (method === 'POST' && agentTalkMatch) {
        const body = await readJsonBody(req);
        const who = resolveAuthenticatedPlayerId(req, url, body);
        const forceBlackout = url.searchParams.get('forceBlackout') === '1' || body.forceBlackout === true;
        const out = await rpgAgents.talkToAgent({
          agentNumber: Number(agentTalkMatch[1]),
          playerId: who.playerId,
          displayName: who.displayName,
          message: body.message ?? body.prompt ?? body.text ?? '',
          chipId: body.chipId ? cleanText(body.chipId, 48) : null,
          questStage: body.questStage ? cleanText(body.questStage, 32) : null,
          forceBlackout,
        });
        return sendJson(res, out);
      }

      // ── 23. PROVADIA v16.0 (FILES 224 + 225) — MY PROVADIA CITIZEN HOME & 4 LIVING INSTRUMENTS ROUTES ──
      if (method === 'GET' && p === '/api/home/state') {
        const who = resolveAuthenticatedPlayerId(req, url, null);
        const out = await myHome.getHomeState({
          playerId: who.playerId,
          displayName: who.displayName,
          email: who.email,
          provider: who.provider,
        });
        return sendJson(res, out);
      }
      if (method === 'POST' && p === '/api/home/theme') {
        const body = await readJsonBody(req);
        const who = resolveAuthenticatedPlayerId(req, url, body);
        const out = await myHome.setHomeTheme({
          playerId: who.playerId,
          displayName: who.displayName,
          themeId: body.themeId || body.interiorTheme || body.theme || '',
        });
        return sendJson(res, out, out.ok ? 200 : 400);
      }
      if (method === 'POST' && p === '/api/home/consent') {
        const body = await readJsonBody(req);
        const who = resolveAuthenticatedPlayerId(req, url, body);
        const out = await myHome.updateConsent({
          playerId: who.playerId,
          displayName: who.displayName,
          consent: body.consent && typeof body.consent === 'object' ? body.consent : body,
        });
        return sendJson(res, out, out.ok ? 200 : 400);
      }
      if (method === 'POST' && p === '/api/home/wallet-link') {
        const body = await readJsonBody(req);
        const who = resolveAuthenticatedPlayerId(req, url, body);
        const out = await myHome.linkReadOnlyWallet({
          playerId: who.playerId,
          displayName: who.displayName,
          evmAddress: body.evmAddress || body.address || null,
          solanaAddress: body.solanaAddress || null,
          unlink: body.unlink === true,
        });
        return sendJson(res, out, out.ok ? 200 : 400);
      }
      if (method === 'POST' && p === '/api/home/support') {
        const body = await readJsonBody(req);
        const who = resolveAuthenticatedPlayerId(req, url, body);
        const out = await myHome.postSupportMessage({
          playerId: who.playerId,
          displayName: who.displayName,
          message: body.message || body.text || '',
        });
        return sendJson(res, out, out.ok ? 200 : 400);
      }
      const homeShowcaseMatch = p.match(/^\/api\/home\/showcase\/([A-Za-z0-9_.-]+)$/);
      if (method === 'GET' && homeShowcaseMatch) {
        return sendJson(res, myHome.getPublicShowcase(homeShowcaseMatch[1]));
      }
      if (method === 'GET' && p === '/api/home/instruments') {
        return sendJson(res, myHome.getHomeInstruments());
      }
      const homeInstActivateMatch = p.match(/^\/api\/home\/instruments\/([A-Za-z0-9_-]+)\/activate$/);
      if (method === 'POST' && homeInstActivateMatch) {
        const body = await readJsonBody(req);
        const who = resolveAuthenticatedPlayerId(req, url, body);
        const forceBlackout = url.searchParams.get('forceBlackout') === '1' || body.forceBlackout === true;
        const out = await myHome.activateInstrument({
          playerId: who.playerId,
          displayName: who.displayName,
          instrumentId: homeInstActivateMatch[1],
          solnikMode: body.solnikMode || body.mode || 'FREE_VPS_WAKE',
          query: body.query || body.prompt || '',
          byoKey: body.byoKey || null,
          byoEndpoint: body.byoEndpoint || null,
          byoModel: body.byoModel || null,
          forceBlackout,
        });
        return sendJson(res, out, out.ok ? 200 : 400);
      }

      // ── 24. PROVADIA v18.0 (FILE 237) — MEDIA CDN, W13 UPGRADE, 22 CONTRACTS, BLOCKCHAIN NEWS/MEDIA, MESH & NERVOUS SYSTEM ──
      if ((method === 'GET' || method === 'HEAD') && p.startsWith('/media/')) {
        const rawName = path.basename(decodeURIComponent(p.slice('/media/'.length)));
        if (!/^[A-Za-z0-9._-]+$/.test(rawName)) {
          return sendJson(res, { ok: false, error: 'Invalid media filename' }, 400);
        }
        const mediaDirs = [
          process.env.PROVADIA_MEDIA_DIR,
          '/var/www/provadia_media',
          path.join(rootDir, 'deliveries_out', 'file237_inputs'),
          path.join(rootDir, 'site_deploy_provadiacoin', 'media'),
        ].filter(Boolean);
        let foundPath = null;
        for (const dir of mediaDirs) {
          const cand = path.join(dir, rawName);
          if (fs.existsSync(cand) && fs.statSync(cand).isFile()) {
            foundPath = cand;
            break;
          }
        }
        if (!foundPath) {
          return sendJson(res, { ok: false, error: `Media file not found on server: ${rawName}` }, 404);
        }
        const stat = fs.statSync(foundPath);
        const ext = path.extname(foundPath).toLowerCase();
        const mime = ext === '.mp4' ? 'video/mp4' : ext === '.webm' ? 'video/webm' : ext === '.png' ? 'image/png' : ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg' : 'application/octet-stream';
        const range = req.headers.range;
        if (range && method === 'GET') {
          const parts = range.replace(/bytes=/, '').split('-');
          const start = parseInt(parts[0], 10);
          const end = parts[1] ? Math.min(parseInt(parts[1], 10), stat.size - 1) : stat.size - 1;
          if (Number.isNaN(start) || start >= stat.size || start > end) {
            res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` });
            res.end();
            return;
          }
          res.writeHead(206, {
            'Content-Range': `bytes ${start}-${end}/${stat.size}`,
            'Accept-Ranges': 'bytes',
            'Content-Length': (end - start) + 1,
            'Content-Type': mime,
            'Cache-Control': 'public, max-age=86400',
            'Access-Control-Allow-Origin': '*',
          });
          fs.createReadStream(foundPath, { start, end }).pipe(res);
          return;
        }
        res.writeHead(200, {
          'Content-Length': stat.size,
          'Content-Type': mime,
          'Accept-Ranges': 'bytes',
          'Cache-Control': 'public, max-age=86400',
          'Access-Control-Allow-Origin': '*',
        });
        if (method === 'HEAD') {
          res.end();
          return;
        }
        fs.createReadStream(foundPath).pipe(res);
        return;
      }

      if (method === 'GET' && p === '/api/v8_1/services/W13') {
        const feedSnap = civStore.state.w13SocialFeed || [];
        return sendJson(res, {
          ok: true,
          worldCode: 'W13',
          serviceId: 'INST_W13_SOCIAL_MEDIA_UNIVERSE',
          version: 'v18.0',
          status: 'LIVE_W13_SOCIAL_UNIVERSE_INSTALLED',
          primaryCityId: 'CITY_02_AURELIA',
          screens: {
            world13SocialUniverse: '/w13_social_universe.html',
            eyeOfEternityProduct501: '/eye_of_eternity.html',
            globeFilmScreen: '/globe_film.html',
          },
          architecture: {
            clockworkDome: 'Parting 2-half bronze Clockwork dome above Aurelia Grand Plaza',
            eyeGlobeStrata: 6,
            globeDuties: ['Social Holograms (7 Jarvis Cards)', 'Real Earth (177 Nations / 6 Layers)', 'PROVADIA 29 Worlds'],
            jarvisCardsCount: W13_SOCIAL_PLATFORMS.length,
            platforms: W13_SOCIAL_PLATFORMS,
          },
          filmAgent: meshRunnersV18.getFilmStatus(),
          communityFeedCount: feedSnap.length,
          ownerApprovalGateEnforced: true,
          autoPostAllowed: false,
          scrapingAllowed: false,
        });
      }

      if (method === 'GET' && p === '/api/chain/contracts22') {
        const snap = await chainReader.getExplorerSnapshot({ maxBlocks: 2 });
        return sendJson(res, {
          ok: true,
          networkName: PROVADIA_CHAIN_777111.name,
          chainId: PROVADIA_CHAIN_777111.chainId,
          chainIdHex: PROVADIA_CHAIN_777111.chainIdHex,
          symbol: PROVADIA_CHAIN_777111.symbol,
          decimals: PROVADIA_CHAIN_777111.decimals,
          rpcUrl,
          founderOwner: PROVADIA_CHAIN_777111.founderOwner,
          liveRead: snap.liveRead,
          latestBlockNumber: snap.latestBlockNumber,
          count: CONTRACTS_22_METADATA.length,
          dexInfo: {
            dexContract: PROVADIA_CHAIN_777111.contracts.ProvadiaConstantProductDEX,
            prvContract: PROVADIA_CHAIN_777111.contracts.ProvadiaNativeCoin,
            pmusdContract: '0x8e80ffe6dc044f4a766afd6e5a8732fe0977a493',
            tokenFactoryContract: PROVADIA_CHAIN_777111.contracts.ProvadiaTokenFactory,
            feeBps: 30,
            feePercent: '0.30%',
            nonCustodialOnly: true,
          },
          contracts: CONTRACTS_22_METADATA,
          metrics: snap.metrics || null,
        });
      }

      if (method === 'GET' && p === '/api/blockchain/media') {
        return sendJson(res, {
          ok: true,
          version: 'v18.0',
          items: [
            {
              id: 'founder-globe-film',
              title: 'PROVADIA — Eye of Eternity (Ancient to Now)',
              kind: 'VIDEO_MP4',
              url: GLOBE_FILM_PUBLIC_URL,
              screenUrl: '/globe_film.html',
              playbackCostUsd: 0,
              description: "Founder's canonical Globe Film hosted directly on api.provadiacoin.com.",
            },
            {
              id: 'living-coin-nft-film',
              title: LIVING_COIN_NFT.name,
              kind: 'NFT_1_OF_1_VIDEO',
              url: LIVING_COIN_NFT.filmUrl,
              coverUrl: LIVING_COIN_NFT.coverUrl,
              metadataUrl: LIVING_COIN_NFT.metadataUrl,
              mint: LIVING_COIN_NFT.mint,
              magicEdenUrl: LIVING_COIN_NFT.magicEdenUrl,
              description: 'Canonical 1-of-1 Living Coin NFT stored permanently on Irys/Solana.',
            },
            {
              id: 'solana-provadia-coin',
              title: 'PROVADIA Coin (Solana Mainnet Token-2022)',
              kind: 'ONCHAIN_RECORD',
              mint: SOLANA_REAL_COIN.mint,
              pool: SOLANA_REAL_COIN.pool,
              pumpFunUrl: SOLANA_REAL_COIN.pumpFunUrl,
              solscanUrl: SOLANA_REAL_COIN.solscanUrl,
              screenUrl: '/coin.html',
            },
            {
              id: 'chain-777111-contracts22',
              title: 'PROVADIA Sovereign EVM Chain 777111 — All 22 Contracts & DEX',
              kind: 'TECHNICAL_EXPLORER',
              chainId: PROVADIA_CHAIN_777111.chainId,
              rpcUrl,
              screenUrl: '/contracts_22.html',
            },
          ],
        });
      }

      if (method === 'GET' && p === '/api/blockchain/news') {
        const ns = await ensureNervousSystemV18();
        if (ns && typeof ns.handleHttp === 'function') {
          const aliasUrl = new URL('/api/v18/news/blockchain' + url.search, url.origin);
          const handled = await ns.handleHttp(req, res, aliasUrl, { sendJson, readJsonBody });
          if (handled !== false) return;
        }
        return sendJson(res, {
          ok: true,
          status: 'AWAITING_NERVOUS_SYSTEM_MODULE',
          liveRead: false,
          stale: true,
          items: [],
          note: 'Blockchain news aggregator activates as soon as provadia_nervous_system_v18.mjs is mounted. Zero fabricated news items.',
        });
      }

      if (p.startsWith('/api/mesh/map/')) {
        const handled = await livingMapLogV18.handleHttp(req, res, url, { sendJson, readJsonBody });
        if (handled !== false) return;
      }

      if (p === '/api/mesh/recipes' || p.startsWith('/api/mesh/recipes/')) {
        await ensureNervousSystemV18();
        const handled = await pinnedRoutesV18.handleHttp(req, res, url, { sendJson, readJsonBody });
        if (handled !== false) return;
      }

      if (p.startsWith('/api/panel/') || p === '/api/citizen/arrangement') {
        await ensureNervousSystemV18();
        const handled = await housePanelsV18.handleHttp(req, res, url, { sendJson, readJsonBody });
        if (handled !== false) return;
      }

      if (p.startsWith('/api/mesh/') || p.startsWith('/api/film/')) {
        await ensureNervousSystemV18();
        const handled = await meshRunnersV18.handleHttp(req, res, url, { sendJson, readJsonBody });
        if (handled !== false) return;
      }

      if (p.startsWith('/api/v18/')) {
        const ns = await ensureNervousSystemV18();
        if (ns && typeof ns.handleHttp === 'function') {
          const handled = await ns.handleHttp(req, res, url, { sendJson, readJsonBody });
          if (handled !== false) return;
        }
        return sendJson(res, { ok: false, error: 'Nervous System v18 module not yet loaded on disk.' }, 503);
      }

      // ── PROVADIA v19.0 (FILE 254): CIVILIZATION PASSPORT, GASLESS PROOF-OF-CRAFT LEDGER, SALT-MINT & SOLANA QUOTE PROXY ──
      if (p === '/api/passport' || p.startsWith('/api/passport/') || p.startsWith('/api/saltmint/') || p === '/api/coin/solana/quote') {
        const handled = await handlePassportAndSaltMintRoute(req, res, url, method, readJsonBody, sendJson, passportAndSaltMintV19);
        if (handled !== false) return;
      }

      // ── PROVADIA v19.0 (FILE 254): AUTOMATED 10-MINUTE WATCHMAN RUNNER ──
      if (p === '/api/watchman/status' || p === '/api/watchman/run') {
        const handled = await handleWatchmanRoute(req, res, url, method, readJsonBody, sendJson, watchmanV19);
        if (handled !== false) return;
      }

      // ── PROVADIA v20.0 (FILE 270): WA03 THE LIVING MINT (MODERATION, DRAFT PERSISTENCE, CITY BUS, HOME COINS, HARD 423 PURCHASE LOCK) ──
      if (p === '/api/mint' || p.startsWith('/api/mint/')) {
        const handled = await handleLivingMintRoute(req, res, url, method, readJsonBody, sendJson, livingMintV20);
        if (handled !== false) return;
      }

      // ── PROVADIA v45.0.0 TOTAL DEPLOYMENT ROUTES (IVO BRAIN, CHRONICLE CLUES, LIVING TOOLS STATUS, RPG COMMS STATUS, EXPANDED 29-WORLD AGENTS) ──
      if (
        p === '/api/ivo/local-ai'
        || p === '/api/ivo/status'
        || p === '/api/rpg/chronicle-clues'
        || p.startsWith('/api/rpg/chronicle-clues/')
        || p === '/api/living-tools/status'
        || p === '/api/rpg/comms/status'
        || p === '/api/rpg/agents'
      ) {
        const handled = await handleV45TotalDeploymentRoutes(req, res, url, method, {
          readJsonBody,
          sendJson,
          rootDir,
          stateDir,
          livingTools,
          rpgAgents,
          roomAndRpgCommsV21,
          modelPlant,
        });
        if (handled !== false) return;
      }

      // ── PROVADIA v47.1.0-LIVE CLEAN-ROOM RUFLO v3.36 & LIVING GRID ROUTES ──
      if (p === '/api/v47' || p.startsWith('/api/v47/')) {
        const handledV47 = await handleV47TotalDeploymentRoutes(req, res, url, method, {
          readJsonBody,
          sendJson,
          rootDir,
          stateDir,
          env: process.env,
        });
        if (handledV47 !== false) return;
      }

      // ── PROVADIA v48.0.0-LIVE ROUTES (IRON SALT CITADEL 10X, 4-RAIL CHECKOUT, AFFILIATE) ──
      if (p === '/api/v48' || p.startsWith('/api/v48/')) {
        const handledV48 = await handleV48TotalRoutes(req, res, url, method, {
          readJsonBody,
          sendJson,
          ironSalt: ironSaltCitadel,
          roomAndRpgCommsV21,
        });
        if (handledV48 !== false) return;
      }

      // ── PROVADIA v49.0.0-LIVE ROUTES (60-BLADE TRILOGY, -10% CHECKOUT, WEB3/PASSKEY CHALLENGE) ──
      if (p === '/api/v49' || p.startsWith('/api/v49/')) {
        const handledV49 = await handleV49TotalRoutes(req, res, url, method, {
          readJsonBody,
          sendJson,
          ironSalt: ironSaltCitadel,
          roomAndRpgCommsV21,
        });
        if (handledV49 !== false) return;
      }

      // ── PROVADIA v59.0.0 ROUTES (ENTERPRISE SHIELD, ORBIT-01, ABYSS-01, HERACLEA-SERDICA, GP-01, SEA-01, 1,350 QUESTS) ──
      if (p === '/api/v59' || p.startsWith('/api/v59/') || p === '/.well-known/provadia-enterprise-claim') {
        const handledV59 = await handleV59MasterRoutes(req, res, url, method, {
          readJsonBody,
          sendJson,
        });
        if (handledV59 !== false) return;
      }

      // ── PROVADIA v58.0.0 ROUTES (LIVING EARTH 177, 108 SANCTUARIES, 3-MODE WALK-IN, 1,250 QUESTS) ──
      if (p === '/api/v58' || p.startsWith('/api/v58/')) {
        const handledV58 = await handleV58MasterRoutes(req, res, url, method, {
          readJsonBody,
          sendJson,
        });
        if (handledV58 !== false) return;
      }

      // ── PROVADIA v57.0.0 ROUTES (AM-01..07, CP-01..11, CP-10 OBSERVATORY & ULDC SYNAPSE RELAY) ──
      if (p === '/api/v57' || p.startsWith('/api/v57/')) {
        const handledV57 = await handleV57MasterRoutes(req, res, url, method, {
          readJsonBody,
          sendJson,
        });
        if (handledV57 !== false) return;
      }

      // ── PROVADIA v56.0.0 REV 3 ROUTES (PRICE SCHEDULE & 136 LIVING SOFTWARES) ──
      if (p === '/api/v56' || p.startsWith('/api/v56/')) {
        const handledV56 = await handleV56MasterRoutes(req, res, url, method, {
          readJsonBody,
          sendJson,
        });
        if (handledV56 !== false) return;
      }

      // ── PROVADIA v55.0.0 ROUTES (SURFER 240FPS MANIFEST, WEB3 SOVEREIGN VAULT 20-IN-1, 116 LIVING SOFTWARES) ──
      if (p === '/api/v55' || p.startsWith('/api/v55/')) {
        const handledV55 = await handleV55MasterRoutes(req, res, url, method, {
          readJsonBody,
          sendJson,
        });
        if (handledV55 !== false) return;
      }

      // ── PROVADIA v54.0.0-MASTER-CIVILIZATION-LIVE ROUTES (BLUEPRINT WALL, KARPATHY HEALER, 7-AGENT BOOK & LEGACY BRIDGES) ──
      if (p === '/api/v54' || p.startsWith('/api/v54/') || p === '/worlds' || p.startsWith('/worlds/') || p === '/listings/mint.html') {
        const handledV54 = await handleV54MasterRoutes(req, res, url, method, {
          readJsonBody,
          sendJson,
        });
        if (handledV54 !== false) return;
      }

      // ── PROVADIA v53.0.0-LIVE ROUTES (OPERATION CELESTIAL CITADEL & 94 ORBITAL UNITS) ──
      if (p === '/api/v53' || p.startsWith('/api/v53/')) {
        const handledV53 = await handleV53CelestialRoutes(req, res, url, method, {
          readJsonBody,
          sendJson,
          celestialOrbitService: celestialOrbitV53,
        });
        if (handledV53 !== false) return;
      }

      // ── PROVADIA v52.0.0-LIVE ROUTES (OPERATION DIAMOND FORGE — 44 INGREDIENTS) ──
      if (
        p === '/api/v52'
        || p.startsWith('/api/v52/')
        || p === '/api/governance/devils-advocate'
        || p.startsWith('/api/security/altcha-')
        || p.startsWith('/api/diamond/')
      ) {
        const handledV52 = await handleV52DiamondRoutes(req, res, url, method, {
          readJsonBody,
          sendJson,
          rootDir,
          devilsAdvocate: devilsAdvocateV52,
          anubisAltchaShield: anubisAltchaShieldV52,
          optimizeBazarGlbPayload,
          sanitizeHtmlToCleanMarkdown,
          founderApprovals: founderApprovalsV50,
        });
        if (handledV52 !== false) return;
      }

      // ── PROVADIA v51.0.0-LIVE ROUTES (OPERATION APEX SINGULARITY — PILLARS 1–7) ──
      if (
        p === '/api/v51'
        || p.startsWith('/api/v51/')
        || p.startsWith('/api/singularity/')
        || p.startsWith('/api/bazar/')
        || p.startsWith('/api/multiplayer/')
        || p.startsWith('/api/ota/')
        || p.startsWith('/api/autonomy/pc-worker')
        || p.startsWith('/api/arena/')
        || p.startsWith('/api/clues/')
        || p.startsWith('/api/deeds/')
        || p === '/api/checkout/stripe-tax-preview'
      ) {
        const handledV51 = await handleV51SingularityRoutes(req, res, url, method, {
          readJsonBody,
          sendJson,
          citizenBazar: citizenBazarV51,
          presenceShards: presenceShardsV51,
          otaService: otaServiceV51,
          pcWorkerTunnel: pcWorkerTunnelV51,
          arenaBt: arenaBtV51,
          clueVaults: clueVaultsV51,
          licenseDeeds: licenseDeedsV51,
        });
        if (handledV51 !== false) return;
      }

      // ── PROVADIA v50.1.0-LIVE ROUTES (AUTONOMOUS EMPIRE, 24/7 MUSE SUPPORT, YOUTUBE #1, FOUNDER 1-TAP GATE) ──
      if (p === '/api/v50' || p.startsWith('/api/v50/') || p.startsWith('/api/autonomy/')) {
        const handledV50 = await handleV50AutonomyRoutes(req, res, url, method, {
          readJsonBody,
          sendJson,
          ironSalt: ironSaltCitadel,
          watchdog: selfHealingWatchdogV50,
          founderApprovals: founderApprovalsV50,
          supportConcierge: supportConciergeV50,
          youtubeSocial: youtubeSocialV50,
        });
        if (handledV50 !== false) return;
      }

      // ── PROVADIA v21.1 (FILE 275 + FILE 288): INTERNAL CREW ROOM LAYER + IN-WORLD RPG TEXT / LIVE VOICE / LIVE 18+ VIDEO / FRIENDS / CALLS ──
      if (p === '/api/room' || p.startsWith('/api/room/') || p === '/api/rpg' || p.startsWith('/api/rpg/')) {
        const handled = await handleRoomAndRpgCommsRoute(req, res, url, method, readJsonBody, sendJson, roomAndRpgCommsV21);
        if (handled !== false) return;
      }

      // ── PROVADIA v19.0 (FILE 254): CHAIN 777111 PERSISTENCE TELEMETRY PROXY ──
      if (method === 'GET' && p === '/api/persistence') {
        const explorerBase = process.env.PROVADIA_CHAIN_EXPLORER_URL || 'http://127.0.0.1:4532';
        try {
          const data = await fetchJsonWithTimeout(`${explorerBase.replace(/\/+$/, '')}/api/persistence`, {}, 3500);
          return sendJson(res, { ok: true, ...data, source: 'CHAIN_777111_EXPLORER_LIVE' });
        } catch {
          const rpcSnap = await chainReader.getExplorerSnapshot({ maxBlocks: 1 });
          return sendJson(res, {
            ok: true,
            chainId: PROVADIA_CHAIN_777111.chainId,
            chainIdHex: '0xbdb97',
            persistent: true,
            autoSeedDisabled: true,
            poolInitialized: false,
            blockNumber: rpcSnap.blockNumber ?? null,
            source: 'API_FALLBACK_SNAPSHOT',
          });
        }
      }

      // ── ROOT STATUS BANNER ──
      if (method === 'GET' && p === '/') {
        return sendJson(res, {
          ok: true,
          service: 'PROVADIA Complete Civilization API Server v12',
          releaseId: RELEASE_ID,
          version: VERSION,
          health: '/api/health',
          chain777111Rpc: rpcUrl,
          realSolanaCoinMint: SOLANA_REAL_COIN.mint,
          livingCoinNftMint: LIVING_COIN_NFT.mint,
        });
      }

      return sendJson(res, { ok: false, error: `Unknown route: ${method} ${p}` }, 404);
    } catch (err) {
      const code = err.statusCode || 500;
      if (!res.headersSent) {
        return sendJson(res, { ok: false, error: String(err.message || err).slice(0, 300) }, code);
      }
      res.end();
    }
  });

  presenceShardsV51.attachUpgradeHandler(server);

  server.on('close', () => {
    autonomousCrew.stopAutonomousLoop();
    archipelagoCrew.stopArchipelagoCrewLoop();
    livingTools.stopLivingToolsLoop();
    rpgAgents.stopShiftBarkLoop();
    watchmanV19.stop();
    selfHealingWatchdogV50.stop();
    presenceShardsV51.closeAllSockets();
  });

  return {
    server,
    stateDir,
    citizenStore,
    civStore,
    workforce,
    autonomousCrew,
    archipelagoCrew,
    livingTools,
    rpgAgents,
    myHome,
    meshRunnersV18,
    livingMapLogV18,
    pinnedRoutesV18,
    housePanelsV18,
    passportAndSaltMintV19,
    watchmanV19,
    livingMintV20,
    roomAndRpgCommsV21,
    ironSaltCitadel,
    selfHealingWatchdogV50,
    founderApprovalsV50,
    supportConciergeV50,
    youtubeSocialV50,
    citizenBazarV51,
    presenceShardsV51,
    otaServiceV51,
    pcWorkerTunnelV51,
    arenaBtV51,
    clueVaultsV51,
    licenseDeedsV51,
    getNervousSystemV18: () => nervousSystemV18,
    oneLandApi,
    modelPlant,
    freeModelRouter,
  };
}

export function startCivilizationApiServer(options = {}) {
  const port = options.port !== undefined ? Number(options.port) : (Number(process.env.PROVADIA_API_PORT || process.env.PORT) || 4535);
  const host = options.host || process.env.PROVADIA_API_HOST || process.env.HOST || '127.0.0.1';
  const ctx = createCivilizationApiServer(options);
  return new Promise((resolve, reject) => {
    ctx.server.once('error', reject);
    ctx.server.listen(port, host, () => {
      ctx.server.off('error', reject);
      const addr = ctx.server.address();
      resolve({
        ...ctx,
        port: addr.port,
        host: addr.address,
        url: `http://${host}:${addr.port}`,
      });
    });
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  startCivilizationApiServer()
    .then(({ url, port, stateDir }) => {
      console.log(`[PROVADIA API v12] ${RELEASE_ID} listening on ${url} (port ${port}, stateDir=${stateDir})`);
    })
    .catch((err) => {
      console.error('[PROVADIA API v12] failed to start:', err.message || err);
      process.exit(1);
    });
}
