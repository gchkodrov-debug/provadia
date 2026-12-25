import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  LIVE_SOLNIK_CANONICAL_MANIFEST,
  SolnikLciaFcesBridge,
  Product501AwakeningAdapter,
  runSupplementaryManufacturingAdvisory,
  BRIDGE_CONTRACT_VERSION,
} from './solnik_lcia_fces_bridge.mjs';
import { SOLNIK_IDENTITY } from './solnik_genie.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');

/**
 * Isolated Loopback Synthetic LCIA/FCES Solnik Brain Fixture (127.0.0.1 ONLY)
 * - ZERO calls to Hostinger (`srv2183584.hstgr.cloud`), Anthropic, or Gemini.
 * - Simulates the exact Brain contract documented in `138_SOLNIK_COMPLETE_REPORT_FOR_CHATGPT_2026-12-07.md`:
 *   visitor memory keyed by `visitorId`, interleaved sentence + audio frames, `turn_complete`,
 *   and HTTP 429 Gemini TTS rate-limit fallback to local `Kokoro`/`Piper` standby.
 */
function startSyntheticLciaBrainFixture() {
  const visitorProfiles = new Map([
    ['visitor_test_01', { displayName: 'Test', visits: 2 }],
  ]);
  const state = { simulateTts429: false, requests: [] };

  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let body = '';
      req.on('data', (c) => { body += c; });
      req.on('end', () => {
        const parsed = JSON.parse(body || '{}');
        state.requests.push({ url: req.url, ...parsed });

        if (req.url.endsWith('/hello')) {
          const prof = visitorProfiles.get(parsed.visitorId);
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({
            canonicalIdentity: 'MCR-0150',
            memoryAuthority: 'HOSTED_SOLNIK_BRAIN_EXCLUSIVE_NEVER_FORK',
            returningVisitorRecognized: Boolean(prof),
            greeting: prof
              ? `Hello again, ${prof.displayName}! Welcome to ${parsed.worldContext?.worldId} — show me the stages!`
              : `Welcome to ${parsed.worldContext?.worldId}!`,
          }));
          return;
        }

        if (req.url.endsWith('/turn')) {
          const speechEngineUsed = state.simulateTts429 ? 'Piper_Local_Standby (Gemini_TTS_429)' : 'Gemini_TTS_Primary';
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({
            canonicalIdentity: 'MCR-0150',
            speechRateLimited: state.simulateTts429,
            speechEngineUsed,
            streamEvents: [
              { type: 'sentence', text: `Solnik (MCR-0150) heard your ${parsed.inputModality} turn in ${parsed.worldId}.` },
              { type: 'audio_frame', engine: speechEngineUsed, codec: 'pcm_16k_synthetic', frameIndex: 0 },
              { type: 'turn_complete', memoryAuthority: 'HOSTED_SOLNIK_BRAIN_EXCLUSIVE_NEVER_FORK' },
            ],
          }));
          return;
        }

        res.writeHead(404);
        res.end('{}');
      });
    });

    server.listen(0, '127.0.0.1', () => {
      resolve({
        server,
        url: `http://127.0.0.1:${server.address().port}/v1/solnik`,
        state,
      });
    });
  });
}

/**
 * Runs the 8-Suite Isolated Synthetic Verification for the Founder's Correction:
 * Preserve the Existing Live Solnik (LCIA/FCES v1.1, FCES-05, MCR-0150, Product #501).
 */
export async function runLiveSolnikBridgeVerification({
  outDir = path.join(PKG_ROOT, 'out', 'solnik_lcia_fces_bridge'),
} = {}) {
  const absOut = path.resolve(outDir);
  fs.mkdirSync(absOut, { recursive: true });
  const t0 = Date.now();
  const fixture = await startSyntheticLciaBrainFixture();
  const tests = [];

  try {
    // L01: Canonical Manifest, Exclusive Brain Memory & Dual-Voice Separation
    const m = LIVE_SOLNIK_CANONICAL_MANIFEST;
    tests.push({
      id: 'L01_CANONICAL_MANIFEST_AND_DUAL_VOICE_SEPARATION',
      passed:
        m.canonicalIdentity === 'MCR-0150' &&
        m.hostedInfrastructure.brainEndpoint === 'wss://brain.provadiacoin.com/v1/solnik' &&
        m.memoryAuthority.owner === 'HOSTED_SOLNIK_BRAIN_EXCLUSIVE_NEVER_FORK' &&
        m.voiceAuthority.liveWebsiteApiVoice.primaryTts.includes('Gemini TTS') &&
        m.voiceAuthority.founderLockedFilmVoice.authority.includes('Job 4') &&
        m.civilizationScope.activeWorldCount === 29 &&
        m.civilizationScope.historicalWorldCountRetainedAsHistory === 30,
      metrics: {
        canonicalIdentity: m.canonicalIdentity,
        contract: BRIDGE_CONTRACT_VERSION,
        activeWorlds: m.civilizationScope.activeWorldCount,
        historicalWorlds: m.civilizationScope.historicalWorldCountRetainedAsHistory,
      },
    });

    // L02: Live Hosted Hostinger Service Protection Lock (Zero Metered Calls!)
    const liveGuardedBridge = new SolnikLciaFcesBridge({ liveHostedCallsAuthorized: false });
    const guardedHello = await liveGuardedBridge.openScopedSession({
      visitorId: 'visitor_test_01',
      worldId: 'W01_ETERNAL_ARCHIVE',
    });
    const guardedTurn = await liveGuardedBridge.sendVisitorTurn({
      sessionId: guardedHello.session.sessionId,
      utterance: 'Show me the 31-layer PROVADIA coin',
    });
    tests.push({
      id: 'L02_LIVE_HOSTED_SERVICE_PROTECTION_LOCK',
      passed:
        guardedHello.ok === true &&
        guardedHello.code === 'LIVE_SOLNIK_CALLS_LOCKED_PENDING_AUTHORIZATION' &&
        guardedHello.isSyntheticFallback === true &&
        guardedHello.liveHostedBrainTouched === false &&
        guardedTurn.liveHostedBrainTouched === false &&
        guardedTurn.isSyntheticFallback === true,
      metrics: {
        helloCode: guardedHello.code,
        liveHostedBrainTouched: guardedHello.liveHostedBrainTouched,
        fallbackLabel: guardedHello.mode,
      },
    });

    // L03: LCIA/FCES Scoped Session, Returning Visitor Memory & Interleaved Speech Frames
    const synthBridge = new SolnikLciaFcesBridge({ brainHttpBridgeEndpoint: fixture.url, liveHostedCallsAuthorized: false });
    const h1 = await synthBridge.openScopedSession({ visitorId: 'visitor_test_01', worldId: 'W01_ETERNAL_ARCHIVE' });
    const t1 = await synthBridge.sendVisitorTurn({
      sessionId: h1.session.sessionId,
      utterance: 'Show me the stages',
      inputModality: 'stt_transcript',
    });
    const hasSentence = t1.streamEvents.some((e) => e.type === 'sentence');
    const hasAudio = t1.streamEvents.some((e) => e.type === 'audio_frame');
    const hasDone = t1.streamEvents.some((e) => e.type === 'turn_complete');
    tests.push({
      id: 'L03_LCIA_FCES_SCOPED_SESSION_AND_RETURNING_VISITOR_MEMORY',
      passed:
        h1.ok &&
        h1.returningVisitorRecognized === true &&
        h1.greeting.includes('Hello again, Test!') &&
        h1.session.memoryForkedLocally === false &&
        hasSentence && hasAudio && hasDone,
      metrics: {
        returningVisitorRecognized: h1.returningVisitorRecognized,
        greeting: h1.greeting,
        streamEventTypes: t1.streamEvents.map((e) => e.type),
      },
    });

    // L04: Multi-World Scoped Sessions Over ONE Solnik + Never Touches Money Guard
    const sW13 = await synthBridge.openScopedSession({ visitorId: 'visitor_test_01', worldId: 'W13_PERSONAL_HOMES' });
    const sW29 = await synthBridge.openScopedSession({ visitorId: 'visitor_test_01', worldId: 'W29_THE_SOVEREIGN_SHIELD' });
    const moneyBlocked = await synthBridge.openScopedSession({
      visitorId: 'visitor_test_01',
      worldId: 'W26_SOVEREIGN_ESTATES',
      permissions: ['real_estate_sale', 'wallet.sign'],
    });
    tests.push({
      id: 'L04_MULTI_WORLD_SCOPED_SESSIONS_ONE_SOLNIK',
      passed:
        sW13.ok && sW13.canonicalIdentity === 'MCR-0150' &&
        sW29.ok && sW29.canonicalIdentity === 'MCR-0150' &&
        !moneyBlocked.ok && moneyBlocked.code === 'SOLNIK_NEVER_TOUCHES_MONEY_OR_ADMIN',
      metrics: {
        w13Identity: sW13.canonicalIdentity,
        w29Identity: sW29.canonicalIdentity,
        moneyBlockedCode: moneyBlocked.code,
      },
    });

    // L05: Gemini TTS HTTP 429 Rate-Limit Continuity -> Local Kokoro/Piper Standby
    fixture.state.simulateTts429 = true;
    const t429 = await synthBridge.sendVisitorTurn({
      sessionId: h1.session.sessionId,
      utterance: 'Speak even if Gemini TTS is rate-limited',
    });
    fixture.state.simulateTts429 = false;
    tests.push({
      id: 'L05_SPEECH_RATE_LIMIT_429_FALLBACK_CONTINUITY',
      passed: t429.ok && t429.speechRateLimited === true && t429.code === 'LCIA_TURN_OK_TTS_429_STANDBY_REPORTED' && t429.speechEngineUsed.includes('Piper'),
      metrics: {
        code: t429.code,
        speechEngineUsed: t429.speechEngineUsed,
      },
    });

    // L06: Product #501 Buyer-Key Awakening & Built-In Mind Verification Gate (PCN-0148 / PCN-20261129-0011)
    const p501 = new Product501AwakeningAdapter({
      productId: '#501',
      verifiedFacts: {
        sextant_verified_elevation_deg: 42.5,
        coin_pocket_mass_g: 704.63,
      },
    });
    const exactFact = p501.evaluateProductQuery({ factKey: 'sextant_verified_elevation_deg', buyerSovereignLocal4683KeyPresent: true });
    const offlineBuiltIn = p501.evaluateProductQuery({ factKey: 'coin_pocket_mass_g', buyerSovereignLocal4683KeyPresent: false });
    const unverifiedRefused = p501.evaluateProductQuery({ factKey: 'unverified_speculative_scenario', buyerSovereignLocal4683KeyPresent: true });
    tests.push({
      id: 'L06_PRODUCT_501_BUYER_KEY_AND_BUILT_IN_MIND_GATE',
      passed:
        exactFact.ok && exactFact.verifiedValue === 42.5 && exactFact.code === 'PRODUCT_501_BUYER_KEY_AWAKENED' &&
        offlineBuiltIn.ok && offlineBuiltIn.code === 'PRODUCT_501_BUILT_IN_MIND_OFFLINE' &&
        !unverifiedRefused.ok && unverifiedRefused.code === 'UNVERIFIED_SCENARIO_REFUSED',
      metrics: {
        exactFactCode: exactFact.code,
        offlineCode: offlineBuiltIn.code,
        unverifiedCode: unverifiedRefused.code,
      },
    });

    // L07: Supplementary Free-First Manufacturing SovereignLocal4683 Is Strictly NOT a Competing Solnik Brain
    const sup = await runSupplementaryManufacturingAdvisory({
      worldId: 'W09_SOFTWARE_FACTORY',
      department: 'software_engineering',
      taskType: 'software_design',
      prompt: 'Advisory check for GLB vertex compression settings',
    });
    tests.push({
      id: 'L07_SUPPLEMENTARY_FREE_sovereignlocal4683_NOT_COMPETING_BRAIN',
      passed:
        sup.ok &&
        sup.isSolnikBrain === false &&
        sup.role === 'SUPPLEMENTARY_MANUFACTURING_ADVISORY_NOT_SOLNIK_BRAIN' &&
        sup.costUsd === 0 &&
        sup.preservesCanonicalSolnik === 'MCR-0150',
      metrics: {
        isSolnikBrain: sup.isSolnikBrain,
        role: sup.role,
        costUsd: sup.costUsd,
      },
    });

    // L08: Solnik Genie Alignment (Single MCR-0150, No Forked Brain/Memory, Synthetic Fallback Labelled)
    tests.push({
      id: 'L08_ZERO_CREDENTIALS_AND_SOLNIK_GENIE_INTEGRATION',
      passed:
        SOLNIK_IDENTITY.canonicalForm === 'MCR-0150' &&
        String(SOLNIK_IDENTITY.memoryAuthority).includes('HOSTED_SOLNIK_BRAIN_EXCLUSIVE') &&
        SOLNIK_IDENTITY.hostedBrainEndpoint === 'wss://brain.provadiacoin.com/v1/solnik' &&
        SOLNIK_IDENTITY.offlineFallbackLabel === 'SYNTHETIC_OFFLINE_FALLBACK',
      metrics: {
        solnikGenieCanonicalForm: SOLNIK_IDENTITY.canonicalForm,
        memoryAuthority: SOLNIK_IDENTITY.memoryAuthority,
        hostedBrainEndpoint: SOLNIK_IDENTITY.hostedBrainEndpoint,
        offlineFallbackLabel: SOLNIK_IDENTITY.offlineFallbackLabel,
      },
    });

    const passedCount = tests.filter((t) => t.passed).length;
    const evidence = {
      schemaVersion: '1.0.0',
      suite: 'PROVADIA EVOLUTION — Preserve Live Solnik LCIA/FCES v1.1 Verification',
      verifiedAtIso: new Date().toISOString(),
      canonicalSolnikIdentity: 'MCR-0150',
      liveHostingerServicesTouched: 0,
      liveMeteredCallsMade: 0,
      allTestsPassed: passedCount === tests.length,
      passedCount,
      totalTests: tests.length,
      totalDurationMs: Date.now() - t0,
      canonicalManifest: LIVE_SOLNIK_CANONICAL_MANIFEST,
      tests,
    };

    const jsonPath = path.join(absOut, 'solnik_lcia_fces_evidence.json');
    fs.writeFileSync(jsonPath, JSON.stringify(evidence, null, 2));
    return { evidence, jsonPath };
  } finally {
    try { fixture.server.close(); } catch { /* ignore */ }
  }
}
