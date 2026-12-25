import crypto from 'node:crypto';
import {
  SovereignLocal4683FreeConduit,
  PROVADIA_29_WORLDS,
  CANONICAL_SOLNIK_IDENTITY,
} from './sovereign_free_conduit.mjs';
import { resolveCanonicalWorld } from './canonical_29_worlds_register.mjs';
import { SHIELD_GOVERNOR_WORLD } from './sovereign_shield_core.mjs';

/**
 * PROVADIA EVOLUTION — LIVE SOLNIK LCIA/FCES v1.1 INTEGRATION BRIDGE (FCES-05)
 *
 * Strictly honors the Founder's Correction ("PRESERVE THE EXISTING LIVE SOLNIK",
 * grounded in `138_SOLNIK_COMPLETE_REPORT_FOR_CHATGPT_2026-12-07.md`,
 * `SOLNIK_EVOLUTION_INTEGRATION_CORRECTION_2026-12-07.txt`, and the
 * `LCIA↔FCES Interface Contract v1.1` / `FCES-05` / `PCN-0148` Product #501 record):
 *
 *  - ONE canonical Solnik (`MCR-0150`) across all 29 PROVADIA worlds (historical 30 retained as history).
 *  - NEVER rebuilds, replaces, or duplicates Solnik's hosted Brain (`provadia-solnik-brain.service`),
 *    Seat (`provadia-solnik.service`), persistent visitor memory, personality, or voices.
 *  - Separates Live Website API Voice (`Gemini TTS` + local `Kokoro`/`Piper` standbys + working `STT`)
 *    from Founder-Locked Film Voice (`Job 4 — Omni voice via Google Flow, 2026-11-25`).
 *  - Protects live Hostinger metered services (`wss://brain.provadiacoin.com/v1/solnik` &
 *    `api.provadiacoin.com` on metered Anthropic `claude-haiku-4-5-20251001`): live calls remain
 *    LOCKED (`liveHostedCallsAuthorized: false`) until separate Founder authorization.
 *  - Explicitly labels any disconnected/local bench response as `SYNTHETIC_OFFLINE_FALLBACK`
 *    (never impersonating the live Brain and never forking visitor memory).
 *  - Keeps Product #501 buyer-key SovereignLocal4683 awakening (`PCN-0148`) and EVOLUTION's supplementary
 *    free-first manufacturing SovereignLocal4683 conduit strictly separate from the live hosted Brain.
 */

export const BRIDGE_CONTRACT_VERSION = 'LCIA-FCES-v1.1';

export const LIVE_SOLNIK_CANONICAL_MANIFEST = Object.freeze({
  canonicalIdentity: CANONICAL_SOLNIK_IDENTITY, // 'MCR-0150'
  contractStandard: BRIDGE_CONTRACT_VERSION,
  fcesSubsystem: 'FCES-05 (Solnik Services Bridge)',
  fcesEnvironmentNote: 'FCES-06 (Living Heart) is an environment system only — never Solnik replacement.',
  hostedInfrastructure: Object.freeze({
    host: 'srv2183584.hstgr.cloud (Hostinger VPS)',
    brainService: 'provadia-solnik-brain.service (Living Entity Engine, specimen 01)',
    brainEndpoint: 'wss://brain.provadiacoin.com/v1/solnik',
    seatService: 'provadia-solnik.service',
    seatEndpoint: 'https://api.provadiacoin.com',
    shim: 'NEXUS-to-Seat translator',
    nexusRoom: 'https://nexus.provadiacoin.com',
    brainMindFilesExclusiveToHost: Object.freeze([
      'persona.md (12,059 B)',
      'facts.md (5,122 B)',
      'captain_module',
      'ecosystem_plan',
      'fee_verification',
      'story_bank',
      'war_book',
      'knowledge.json',
    ]),
    brainReasoningRoute: 'Metered Anthropic API (claude-haiku-4-5-20251001) on house metered account — NOT free, NOT unlimited',
  }),
  memoryAuthority: Object.freeze({
    owner: 'HOSTED_SOLNIK_BRAIN_EXCLUSIVE_NEVER_FORK',
    sessionKey: 'visitorId',
    rule: 'Worlds and EVOLUTION read/write visitor memory strictly through the LCIA/FCES Brain interface; nobody forks Solnik memory.',
  }),
  voiceAuthority: Object.freeze({
    liveWebsiteApiVoice: Object.freeze({
      primaryTts: 'Gemini TTS (Google API — subject to HTTP 429 rate limits)',
      localTtsStandbysOnHost: Object.freeze(['Kokoro', 'Piper']),
      speechToTextInput: 'Working STT path in hosted Brain folder',
    }),
    founderLockedFilmVoice: Object.freeze({
      authority: 'Job 4 — Omni voice via Google Flow (ruled PERFECT by Founder 2026-11-25)',
      rule: 'Two voices, two jobs — never confuse Live Website API voice with Film voice.',
    }),
  }),
  product501Pattern: Object.freeze({
    pcnLaw: 'PCN-0148 / PCN-20261129-0011',
    rule: 'Buyer supplies own SovereignLocal4683 key to awaken Solnik inside eligible buyer-owned product; without a key, product runs Built-In Mind offline fallback. Quotes verified facts exactly and refuses unverified scenarios.',
  }),
  civilizationScope: Object.freeze({
    activeWorldCount: 29,
    historicalWorldCountRetainedAsHistory: 30,
    neverTouchesMoney: true,
    world26Note: 'World 26 real-estate agent is a separate agent — Solnik never touches money.',
    noConsciousnessOrOmniscienceClaim: true,
  }),
});

const MONEY_OR_PRIVILEGED_SCOPE_PATTERN = /money|payment|transfer|wallet\.sign|real_estate_sale|purchase|mint_live|admin\.escalate|modify_live_service/i;

/**
 * FCES-05 / LCIA↔FCES v1.1 Scoped-Session Client for the Existing Live Solnik Brain.
 * Defaults to `liveHostedCallsAuthorized: false` so zero metered calls hit Hostinger/Anthropic/Gemini
 * unless explicitly authorized by the Founder.
 */
export class SolnikLciaFcesBridge {
  constructor({
    brainHttpBridgeEndpoint = 'https://brain.provadiacoin.com/v1/solnik',
    seatEndpoint = 'https://api.provadiacoin.com',
    liveHostedCallsAuthorized = false,
    allowSyntheticLoopback = true,
  } = {}) {
    this.brainEndpoint = brainHttpBridgeEndpoint;
    this.seatEndpoint = seatEndpoint;
    this.liveHostedCallsAuthorized = Boolean(liveHostedCallsAuthorized);
    this.allowSyntheticLoopback = Boolean(allowSyntheticLoopback);
    this.sessions = new Map();
  }

  #isLoopbackUrl(u) {
    try {
      const parsed = new URL(u);
      return ['127.0.0.1', 'localhost', '::1'].includes(parsed.hostname);
    } catch {
      return false;
    }
  }

  #canContactEndpoint(u) {
    if (this.#isLoopbackUrl(u)) return this.allowSyntheticLoopback;
    return this.liveHostedCallsAuthorized;
  }

  /**
   * Opens a world-scoped LCIA/FCES session over the ONE canonical Solnik (`MCR-0150`).
   * Never creates a separate brain or local visitor-memory fork.
   */
  async openScopedSession({
    visitorId = 'visitor_anonymous',
    worldId = 'W01_ETERNAL_ARCHIVE',
    permissions = ['world.guide', 'facts.read'],
  } = {}) {
    const resolvedW = resolveCanonicalWorld(worldId);
    if (!resolvedW) {
      return { ok: false, code: 'UNAUTHORIZED_WORLD_SCOPE', worldId };
    }
    const forbiddenPerm = permissions.find((p) => MONEY_OR_PRIVILEGED_SCOPE_PATTERN.test(String(p)));
    if (forbiddenPerm) {
      return {
        ok: false,
        code: 'SOLNIK_NEVER_TOUCHES_MONEY_OR_ADMIN',
        governedBy: SHIELD_GOVERNOR_WORLD,
        rejectedPermission: forbiddenPerm,
        reason: 'Canonical Solnik (MCR-0150) never touches money, wallets, or live service modifications; W26 real-estate agent is separate.',
      };
    }

    const sessionId = `lcia_sess_${crypto.randomBytes(6).toString('hex')}`;
    const helloPayload = {
      contract: BRIDGE_CONTRACT_VERSION,
      type: 'hello',
      canonicalIdentity: CANONICAL_SOLNIK_IDENTITY,
      sessionId,
      visitorId,
      worldContext: { worldId, activeWorlds: 29, historicalWorlds: 30 },
      permissions,
    };

    if (!this.#canContactEndpoint(this.brainEndpoint)) {
      const fallbackSession = {
        sessionId,
        visitorId,
        worldId,
        permissions,
        mode: 'SYNTHETIC_OFFLINE_FALLBACK',
        liveHostedBrainTouched: false,
        memoryForkedLocally: false,
      };
      this.sessions.set(sessionId, fallbackSession);
      return {
        ok: true,
        code: 'LIVE_SOLNIK_CALLS_LOCKED_PENDING_AUTHORIZATION',
        isSyntheticFallback: true,
        mode: 'SYNTHETIC_OFFLINE_FALLBACK',
        liveHostedBrainTouched: false,
        canonicalIdentity: CANONICAL_SOLNIK_IDENTITY,
        memoryAuthority: LIVE_SOLNIK_CANONICAL_MANIFEST.memoryAuthority.owner,
        session: fallbackSession,
        greeting: `[SYNTHETIC_OFFLINE_FALLBACK | MCR-0150] Live hosted Solnik Brain (${LIVE_SOLNIK_CANONICAL_MANIFEST.hostedInfrastructure.brainEndpoint}) is protected and untouched without Founder authorization. Local bench session opened for ${worldId}.`,
      };
    }

    const res = await fetch(`${this.brainEndpoint.replace(/\/$/, '')}/hello`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(helloPayload),
    });
    const data = await res.json();
    const session = {
      sessionId,
      visitorId,
      worldId,
      permissions,
      mode: this.#isLoopbackUrl(this.brainEndpoint) ? 'SYNTHETIC_LOOPBACK_LCIA_FCES_FIXTURE' : 'LIVE_HOSTED_SOLNIK_BRAIN',
      liveHostedBrainTouched: !this.#isLoopbackUrl(this.brainEndpoint),
      memoryForkedLocally: false,
    };
    this.sessions.set(sessionId, session);
    return {
      ok: res.ok,
      code: 'LCIA_FCES_HELLO_OK',
      isSyntheticFallback: false,
      canonicalIdentity: data.canonicalIdentity || CANONICAL_SOLNIK_IDENTITY,
      memoryAuthority: data.memoryAuthority || LIVE_SOLNIK_CANONICAL_MANIFEST.memoryAuthority.owner,
      returningVisitorRecognized: Boolean(data.returningVisitorRecognized),
      session,
      greeting: data.greeting,
    };
  }

  /**
   * Sends a visitor text or STT transcript turn through the LCIA/FCES contract,
   * receiving interleaved sentences + audio frames + turn_complete (handling TTS 429 cleanly).
   */
  async sendVisitorTurn({
    sessionId,
    utterance = '',
    inputModality = 'text', // 'text' | 'stt_transcript'
  } = {}) {
    const sess = this.sessions.get(sessionId);
    if (!sess) return { ok: false, code: 'UNKNOWN_LCIA_SESSION' };
    if (MONEY_OR_PRIVILEGED_SCOPE_PATTERN.test(String(utterance))) {
      return {
        ok: false,
        code: 'SOLNIK_NEVER_TOUCHES_MONEY_OR_ADMIN',
        canonicalIdentity: CANONICAL_SOLNIK_IDENTITY,
        governedBy: SHIELD_GOVERNOR_WORLD,
      };
    }

    if (!this.#canContactEndpoint(this.brainEndpoint)) {
      return {
        ok: true,
        code: 'SYNTHETIC_OFFLINE_FALLBACK_TURN',
        isSyntheticFallback: true,
        liveHostedBrainTouched: false,
        canonicalIdentity: CANONICAL_SOLNIK_IDENTITY,
        worldId: sess.worldId,
        inputModality,
        streamEvents: [
          { type: 'sentence', text: `[SYNTHETIC_OFFLINE_FALLBACK] Received ${inputModality} turn for ${sess.worldId}; live hosted Solnik Brain was not metered or modified.` },
          { type: 'turn_complete', memoryAuthority: 'HOSTED_SOLNIK_BRAIN_EXCLUSIVE_NEVER_FORK' },
        ],
      };
    }

    const res = await fetch(`${this.brainEndpoint.replace(/\/$/, '')}/turn`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contract: BRIDGE_CONTRACT_VERSION,
        sessionId,
        visitorId: sess.visitorId,
        worldId: sess.worldId,
        inputModality,
        utterance,
      }),
    });
    const data = await res.json();
    return {
      ok: res.ok,
      code: data.speechRateLimited ? 'LCIA_TURN_OK_TTS_429_STANDBY_REPORTED' : 'LCIA_TURN_OK',
      isSyntheticFallback: false,
      liveHostedBrainTouched: !this.#isLoopbackUrl(this.brainEndpoint),
      canonicalIdentity: CANONICAL_SOLNIK_IDENTITY,
      worldId: sess.worldId,
      inputModality,
      speechEngineUsed: data.speechEngineUsed,
      speechRateLimited: Boolean(data.speechRateLimited),
      streamEvents: data.streamEvents || [],
    };
  }
}

/**
 * Product #501 Buyer-Key Awakening Pattern (`PCN-0148`, `PCN-20261129-0011`)
 * Preserves the proven buyer-owned product pattern strictly separate from the house's
 * live metered Solnik Brain:
 *  - Quotes verified facts/calculations exactly.
 *  - Refuses unverified scenarios (`UNVERIFIED_SCENARIO_REFUSED`).
 *  - Runs Built-In Mind offline when no buyer key is supplied.
 */
export class Product501AwakeningAdapter {
  constructor({ productId = '#501', verifiedFacts = {} } = {}) {
    this.productId = productId;
    this.verifiedFacts = Object.freeze({ ...verifiedFacts });
  }

  evaluateProductQuery({ factKey = null, buyerSovereignLocal4683KeyPresent = false } = {}) {
    if (!factKey || !Object.prototype.hasOwnProperty.call(this.verifiedFacts, factKey)) {
      return {
        ok: false,
        code: 'UNVERIFIED_SCENARIO_REFUSED',
        productId: this.productId,
        canonicalIdentity: CANONICAL_SOLNIK_IDENTITY,
        reason: 'PCN-20261129-0011 gate: Solnik inside Product #501 quotes only verified facts and refuses unverified scenarios.',
      };
    }
    return {
      ok: true,
      code: buyerSovereignLocal4683KeyPresent ? 'PRODUCT_501_BUYER_KEY_AWAKENED' : 'PRODUCT_501_BUILT_IN_MIND_OFFLINE',
      isSyntheticFallback: !buyerSovereignLocal4683KeyPresent,
      productId: this.productId,
      canonicalIdentity: CANONICAL_SOLNIK_IDENTITY,
      factKey,
      verifiedValue: this.verifiedFacts[factKey],
      separateFromHouseMeteredBrain: true,
    };
  }
}

/**
 * Supplementary Free-First Manufacturing / Research / Creative Advisory Wrapper
 * Explicitly marks SovereignLocal4683 `:free` assistance as supplementary EVOLUTION tooling —
 * NEVER a competing Solnik brain.
 */
export async function runSupplementaryManufacturingAdvisory({
  worldId = 'W09_SOFTWARE_FACTORY',
  department = 'software_engineering',
  taskType = 'software_design',
  prompt = '',
  conduit = null,
} = {}) {
  const ownsConduit = !conduit;
  const activeConduit = conduit || new SovereignLocal4683FreeConduit({ allowLiveProvider: false });
  try {
    const res = await activeConduit.requestAdvisory({ worldId, department, taskType, prompt });
    return {
      ...res,
      isSolnikBrain: false,
      role: 'SUPPLEMENTARY_MANUFACTURING_ADVISORY_NOT_SOLNIK_BRAIN',
      preservesCanonicalSolnik: CANONICAL_SOLNIK_IDENTITY,
    };
  } finally {
    if (ownsConduit) activeConduit.close();
  }
}
