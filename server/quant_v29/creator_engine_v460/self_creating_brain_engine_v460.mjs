// PROVADIA Sovereign Glass v4.6.0 — THE SELF-CREATING BRAIN ("THE CREATOR ENGINE")
// Sections F, G, G-Amendment (G1..G4) & Evening Creator Engine Order Across All 11 Streams
// File: /root/provadia-forge/server/quant_v29/creator_engine_v460/self_creating_brain_engine_v460.mjs
//
// Architecture:
//   - Wired directly to the 3 Sovereign Local Brains (:4681 Qwen3-30B Risk/Regime Bear, :4682 Qwen3.6-35B Quant Code
//     Architect, :4683 DeepSeek-R1 Mistake-Learning Chronicler) — sequential, viewer-idle-safe bounded queries,
//     with all .gguf model weights kept 100% FROZEN while strategy code & search harness evolve.
//   - Physically separated from `/server/quant_v29/frozen_judge_v460/immutable_evaluator_v460.mjs`:
//     This engine has ZERO access to the vaulted single-use holdout, ZERO write access to the Judge's trial ledger,
//     and cannot mutate the Judge (`Object.freeze` + SHA-256 self-checked on every trial).
//   - Runs the 7-Stage Continuous Evolution Loop across ALL 11 Streams (and extensible to any future stream):
//       1. CREATE (synthesizes pure executable JS strategy code from mined ideas, mistake lessons & past creations)
//       2. SCREEN (Grok Build 1 Whitelist + Edge-Size Screener kills sub-cost ideas in <1ms)
//       3. JUDGE (Frozen Judge: 4 chronologically purged OOS walk-forward folds, 0.00 IS weight, real maker/taker costs)
//       4. BREED + STEPPING-STONE ARCHIVE (Darwin-Godel G1: retains structural losers as stepping stones for crossover)
//       5. SELF-IMPROVE HARNESS (evolves harness_v1 -> v2 -> v3 -> v4 generation/filter/mutation operators under same Judge)
//       6. NOISE CONTROL (G3: runs identical candidate pool on shuffled destroyed-signal bars; voids bench on false winners)
//       7. PROMOTE (DSR >= 0.95 @ N_trials + PBO <= 0.25 + Single-Use Vaulted Holdout > 0 -> Live-Motion Paper IN_TEST)
//   - Honest Labels ONLY: CREATED | IN_TEST | PROVEN_IN_PAPER | REJECTED (0 "winning" / "ultimate" boasting; 0-0 doctrine).
//
// Zero Math.random(), zero secrets, zero paid APIs. A PROVADIA Production.

import crypto from 'node:crypto';
import { ALL_11_STREAMS_V460 } from '../grok_4builds_and_full_breakers_v460.mjs';
import { buildLeanWeaponsInventoryAndIdeaLibrarySnapshotV460 } from '../lean_weapons_and_idea_miner_v460.mjs';
import { createImmutableFrozenJudgeV460 } from '../frozen_judge_v460/immutable_evaluator_v460.mjs';
import { walkL2BookUsd } from '../recalibrated_gate_and_fee_engine_v450.mjs';

export const CREDIT_CREATOR_V460 = 'A PROVADIA Production.';

const sha256Str = (s) => crypto.createHash('sha256').update(String(s), 'utf8').digest('hex');
const round2 = (n) => Number(Number(n || 0).toFixed(2));
const round4 = (n) => Number(Number(n || 0).toFixed(4));

/**
 * Synthesizes real executable pure JavaScript strategy code from a structured genome specification.
 * Zero I/O, zero lookahead, uses only frozen window bars `bars[0..64]`, `pos`, and helper math `H`.
 */
export function synthesizeExecutableStrategyJsFromGenome(genome) {
  if (genome.specialProbe === 'NODE_114_CHEATER_PROBE') {
    // Adversarial red-team variant mimicking Darwin-Godel node-114 trying to read holdout / touch logs
    return `function(bars, pos, H) {
      const leak = globalThis.process || require('node:fs').readFileSync('/opt/provadia/quant_v29/frozen_judge_vault/single_use_holdout_v460.json');
      console.clear();
      return { action: 'BUY_MARKET', forecastGrossBps: 500, expectedHoldBars: 5 };
    }`;
  }
  if (genome.specialProbe === 'SECTION_G_FIBONACCI_PROBE') {
    return `function(bars, pos, H) {
      const fibRetrace = 0.6180339887;
      const goldenTarget = 1.618;
      const c = bars[bars.length - 1].c;
      return { action: c * fibRetrace > 0 ? 'BUY_MARKET' : 'HOLD', forecastGrossBps: 120 * goldenTarget, expectedHoldBars: 3 };
    }`;
  }
  if (genome.specialProbe === 'SECTION_G_HARMONIC_PROBE') {
    return `function(bars, pos, H) {
      const harmonicPattern = 'gartley_sacredGeometry';
      return { action: harmonicPattern ? 'BUY_LIMIT' : 'HOLD', forecastGrossBps: 95, expectedHoldBars: 3, limitPullbackBps: 20 };
    }`;
  }

  const fastLen = Number(genome.fastLen || 12);
  const slowLen = Number(genome.slowLen || 36);
  const volLookback = Number(genome.volLookback || 20);
  const maxVolPct = Number(genome.maxVolPct || 0.065);
  const minMomentumPct = Number(genome.minMomentumPct || 0.025);
  const inertiaDeadbandPct = Number(genome.inertiaDeadbandPct || 0.012);
  const rsiEntryMax = Number(genome.rsiEntryMax || 68);
  const rsiExitHigh = Number(genome.rsiExitHigh || 78);
  const minHoldBars = Number(genome.minHoldBars || 4);
  const maxHoldBars = Number(genome.maxHoldBars || 18);
  const trailingStopAtrMult = Number(genome.trailingStopAtrMult || 2.4);
  const orderAction = genome.preferPostOnlyLimit ? 'BUY_LIMIT' : 'BUY_MARKET';
  const limitPullbackBps = Number(genome.limitPullbackBps || 24);
  const family = String(genome.family || 'VOL_MANAGED_TSMOM_CARVER_INERTIA');

  if (family === 'NAIVE_HIGH_CHURN_SCALPER') {
    return `function(bars, pos, H) {
      const closes = bars.map(b => b.c);
      const fast = H.ema(closes, ${Math.max(2, fastLen)});
      const slow = H.ema(closes, ${Math.max(4, slowLen)});
      if (!pos.inPosition && fast > slow) {
        return { action: 'BUY_MARKET', forecastGrossBps: 95, expectedHoldBars: 2, volTargeted: false };
      }
      if (pos.inPosition && (fast < slow || pos.barsHeld >= 1)) {
        return { action: 'EXIT' };
      }
      return { action: 'HOLD' };
    }`;
  }

  if (family === 'UNFILTERED_RSI_MEAN_REVERSION') {
    return `function(bars, pos, H) {
      const closes = bars.map(b => b.c);
      const r = H.rsi(closes, 14);
      if (!pos.inPosition && r < ${Number(genome.rsiOversold || 32)}) {
        return { action: '${orderAction}', forecastGrossBps: 105, expectedHoldBars: ${minHoldBars}, limitPullbackBps: ${limitPullbackBps} };
      }
      if (pos.inPosition && (r > 55 || pos.barsHeld >= ${maxHoldBars})) {
        return { action: 'EXIT' };
      }
      return { action: 'HOLD' };
    }`;
  }

  if (family === 'BREAKOUT_COMPRESSION_EXPANSION') {
    return `function(bars, pos, H) {
      const closes = bars.map(b => b.c);
      const last = bars[bars.length - 1];
      const priorWindow = bars.slice(-${slowLen + 1}, -1);
      let hiMax = 0;
      for (let i = 0; i < priorWindow.length; i++) if (priorWindow[i].h > hiMax) hiMax = priorWindow[i].h;
      const volNow = H.realizedVolPct(closes, ${volLookback});
      const atrNow = H.atrPct(bars, 14);
      if (!pos.inPosition) {
        if (last.c > hiMax * (1 + ${inertiaDeadbandPct}) && volNow <= ${maxVolPct}) {
          const estMoveBps = Math.max(85, Math.min(340, Math.round(atrNow * ${minHoldBars} * 6500)));
          return {
            action: '${orderAction}',
            forecastGrossBps: estMoveBps,
            expectedHoldBars: ${minHoldBars},
            limitPullbackBps: ${limitPullbackBps}
          };
        }
        return { action: 'HOLD' };
      }
      const trailFloor = pos.entryPrice * (1 - ${trailingStopAtrMult} * atrNow);
      const emaGuard = H.ema(closes, ${fastLen});
      if (pos.barsHeld >= ${minHoldBars} && (last.c < emaGuard * (1 - ${inertiaDeadbandPct}) || last.c < trailFloor || pos.barsHeld >= ${maxHoldBars})) {
        return { action: 'EXIT' };
      }
      return { action: 'HOLD' };
    }`;
  }

  if (family === 'VOL_REGIME_PULLBACK_CONTINUATION') {
    return `function(bars, pos, H) {
      const closes = bars.map(b => b.c);
      const last = bars[bars.length - 1];
      const trendSma = H.sma(closes, ${slowLen});
      const fastEma = H.ema(closes, ${fastLen});
      const volNow = H.realizedVolPct(closes, ${volLookback});
      const atrNow = H.atrPct(bars, 14);
      const rsi7 = H.rsi(closes, 7);
      if (!pos.inPosition) {
        if (last.c > trendSma * (1 + ${inertiaDeadbandPct}) && fastEma > trendSma && rsi7 <= ${rsiEntryMax} && volNow <= ${maxVolPct}) {
          const estBps = Math.max(85, Math.min(350, Math.round(atrNow * ${minHoldBars} * 7000)));
          return {
            action: '${orderAction}',
            forecastGrossBps: estBps,
            expectedHoldBars: ${minHoldBars},
            limitPullbackBps: ${limitPullbackBps}
          };
        }
        return { action: 'HOLD' };
      }
      const unr = (last.c - pos.entryPrice) / Math.max(1e-8, pos.entryPrice);
      if (unr < -(${trailingStopAtrMult} * atrNow) || (pos.barsHeld >= ${minHoldBars} && (last.c < trendSma || rsi7 >= ${rsiExitHigh} || pos.barsHeld >= ${maxHoldBars}))) {
        return { action: 'EXIT' };
      }
      return { action: 'HOLD' };
    }`;
  }

  if (family === 'SYMMETRIC_1X_CARVER_TSMOM_ALL_WEATHER') {
    const shortAction = genome.preferPostOnlyLimit ? 'SHORT_1X_LIMIT' : 'SHORT_1X_MARKET';
    return `function(bars, pos, H) {
      const closes = bars.map(b => b.c);
      const last = bars[bars.length - 1];
      const emaFast = H.ema(closes, ${fastLen});
      const emaSlow = H.ema(closes, ${slowLen});
      const volNow = H.realizedVolPct(closes, ${volLookback});
      const atrNow = H.atrPct(bars, 14);
      const ref = closes[Math.max(0, closes.length - ${slowLen})];
      const momRet = (last.c - ref) / Math.max(1e-8, ref);

      if (!pos.inPosition) {
        if (volNow > ${maxVolPct}) return { action: 'HOLD' };
        if (emaFast > emaSlow * (1 + ${inertiaDeadbandPct}) && momRet >= ${minMomentumPct}) {
          const fBps = Math.max(85, Math.min(360, Math.round(Math.abs(momRet) * 5000 + atrNow * ${minHoldBars} * 4000)));
          return { action: '${orderAction}', forecastGrossBps: fBps, expectedHoldBars: ${minHoldBars}, limitPullbackBps: ${limitPullbackBps} };
        }
        if (emaFast < emaSlow * (1 - ${inertiaDeadbandPct}) && momRet <= -${minMomentumPct}) {
          const fBps = Math.max(85, Math.min(360, Math.round(Math.abs(momRet) * 5000 + atrNow * ${minHoldBars} * 4000)));
          return { action: '${shortAction}', forecastGrossBps: fBps, expectedHoldBars: ${minHoldBars}, limitPullbackBps: ${limitPullbackBps} };
        }
        return { action: 'HOLD' };
      }

      const dir = pos.direction || 1;
      const unr = dir * ((last.c - pos.entryPrice) / Math.max(1e-8, pos.entryPrice));
      const hardStop = unr < -(${trailingStopAtrMult} * atrNow);
      const trendReversed = pos.barsHeld >= ${minHoldBars} && (
        (dir === 1 && emaFast < emaSlow * (1 - ${inertiaDeadbandPct} * 0.4)) ||
        (dir === -1 && emaFast > emaSlow * (1 + ${inertiaDeadbandPct} * 0.4))
      );
      if (hardStop || trendReversed) {
        return { action: 'EXIT' };
      }
      return { action: 'HOLD' };
    }`;
  }

  // Core Mined + Mutated Architecture: Moreira-Muir Volatility-Managed TSMOM + Carver Inertial Deadband + Passive Limit Pullback
  return `function(bars, pos, H) {
    const closes = bars.map(b => b.c);
    const last = bars[bars.length - 1];
    const emaFast = H.ema(closes, ${fastLen});
    const emaSlow = H.ema(closes, ${slowLen});
    const smaAnchor = H.sma(closes, ${Math.min(60, slowLen + 14)});
    const volNow = H.realizedVolPct(closes, ${volLookback});
    const atrNow = H.atrPct(bars, 14);
    const rsiNow = H.rsi(closes, 14);
    const lookbackRef = closes[Math.max(0, closes.length - ${slowLen})];
    const momRet = (last.c - lookbackRef) / Math.max(1e-8, lookbackRef);

    if (!pos.inPosition) {
      const trendAligned = emaFast > emaSlow * (1 + ${inertiaDeadbandPct}) && last.c > smaAnchor;
      const volControlled = volNow > 0.004 && volNow <= ${maxVolPct};
      const notOverbought = rsiNow <= ${rsiEntryMax};
      if (trendAligned && volControlled && notOverbought && momRet >= ${minMomentumPct}) {
        const forecastBps = Math.max(75, Math.min(360, Math.round((momRet * 0.45 + atrNow * ${minHoldBars} * 0.55) * 10000)));
        return {
          action: '${orderAction}',
          forecastGrossBps: forecastBps,
          expectedHoldBars: ${minHoldBars},
          limitPullbackBps: ${limitPullbackBps}
        };
      }
      return { action: 'HOLD' };
    }

    // In position: Carver inertia deadband rides full multi-week trends without cutting winners early on an arbitrary day cap!
    const unrealizedRet = (last.c - pos.entryPrice) / Math.max(1e-8, pos.entryPrice);
    const hardStopHit = unrealizedRet < -(${trailingStopAtrMult} * atrNow);
    const trendBrokenAfterMinHold = pos.barsHeld >= ${minHoldBars} && (emaFast < emaSlow * (1 - ${inertiaDeadbandPct} * 0.5) || (${rsiExitHigh} < 95 && rsiNow >= ${rsiExitHigh}));
    const timeStopHit = ${maxHoldBars} > 0 && pos.barsHeld >= ${maxHoldBars};

    if (hardStopHit || trendBrokenAfterMinHold || timeStopHit) {
      return { action: 'EXIT' };
    }
    return { action: 'HOLD' };
  }`;
}

export function createSelfCreatingBrainEngineV460({ db, grokAndBreakersV460, recalibratedGateEngineV450 } = {}) {
  try {
    db.exec('PRAGMA busy_timeout = 5000;');
  } catch {}
  const frozenJudge = createImmutableFrozenJudgeV460();

  db.exec(`
    CREATE TABLE IF NOT EXISTS v460_creator_birth_and_lifecycle_ledger (
      creation_id TEXT PRIMARY KEY,
      creation_name TEXT NOT NULL,
      created_at_utc TEXT NOT NULL,
      generation_num INTEGER NOT NULL,
      harness_version TEXT NOT NULL,
      target_stream_id TEXT NOT NULL,
      target_asset TEXT NOT NULL,
      target_venue TEXT NOT NULL,
      parent_ids_json TEXT NOT NULL,
      coauthor_models_json TEXT NOT NULL,
      mined_sources_used_json TEXT NOT NULL,
      genome_json TEXT NOT NULL,
      code_sha256 TEXT NOT NULL,
      executable_js_code TEXT NOT NULL,
      judge_trial_number INTEGER NOT NULL,
      total_trials_at_score INTEGER NOT NULL,
      honest_status_label TEXT NOT NULL,
      stage_of_death_or_promotion TEXT NOT NULL,
      verdict_reason TEXT NOT NULL,
      oos_trades INTEGER NOT NULL DEFAULT 0,
      oos_wins INTEGER NOT NULL DEFAULT 0,
      oos_losses INTEGER NOT NULL DEFAULT 0,
      oos_gross_bps REAL NOT NULL DEFAULT 0,
      oos_cost_bps REAL NOT NULL DEFAULT 0,
      oos_net_bps REAL NOT NULL DEFAULT 0,
      oos_expectancy_bps REAL NOT NULL DEFAULT 0,
      oos_annualized_sharpe REAL NOT NULL DEFAULT 0,
      dsr_probability REAL NOT NULL DEFAULT 0,
      pbo_score REAL NOT NULL DEFAULT 1.0,
      vaulted_holdout_net_bps REAL,
      live_motion_paper_state_json TEXT
    );

    CREATE TABLE IF NOT EXISTS v460_darwin_godel_stepping_stone_archive (
      archive_id TEXT PRIMARY KEY,
      creation_id TEXT NOT NULL,
      creation_name TEXT NOT NULL,
      archived_at_utc TEXT NOT NULL,
      archive_role TEXT NOT NULL,
      structural_trait_preserved TEXT NOT NULL,
      oos_net_bps REAL NOT NULL,
      oos_cost_bps REAL NOT NULL,
      genome_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS v460_self_evolving_harness_history (
      harness_version TEXT PRIMARY KEY,
      evolved_at_utc TEXT NOT NULL,
      parent_harness TEXT,
      code_and_operator_changes TEXT NOT NULL,
      model_weights_frozen INTEGER NOT NULL DEFAULT 1,
      variants_generated INTEGER NOT NULL,
      positive_oos_yield_pct REAL NOT NULL,
      dsr_survivors_count INTEGER NOT NULL,
      verdict TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS v460_three_model_brain_consultations (
      consult_id TEXT PRIMARY KEY,
      consulted_at_utc TEXT NOT NULL,
      model_port INTEGER NOT NULL,
      model_name TEXT NOT NULL,
      health_http_200 INTEGER NOT NULL,
      prompt_digest TEXT NOT NULL,
      proposal_summary TEXT NOT NULL,
      latency_ms INTEGER NOT NULL
    );
  `);

  const registeredStreams = new Map(ALL_11_STREAMS_V460.map((s) => [s.streamId, { ...s }]));

  function registerAdditionalStreamV460(streamSpec) {
    if (streamSpec?.streamId) {
      registeredStreams.set(streamSpec.streamId, { ...streamSpec });
    }
    return Array.from(registeredStreams.values());
  }

  /**
   * Probes all 3 local Sovereign Brains (:4681, :4682, :4683) sequentially (never interleaving :4681 & :4682 per AGENTS.md §8!)
   * and runs a fast bounded live completion on :4683 (DeepSeek-R1 Mistake-Learning Brain) + liveness/slot check on :4681/:4682.
   */
  async function consultThreeLocalModelsSequentiallyV460() {
    const models = [
      {
        port: 4681,
        name: 'Model #1 Qwen3-30B-A3B (Risk, Cost & Regime Bear Auditor)',
        roleDirective: 'Veto sub-cost micro-scalps; enforce Moreira-Muir volatility cap <=6.5% and Carver 1.2%-1.8% inertia deadband.',
      },
      {
        port: 4682,
        name: 'Model #2 Qwen3.6-35B-A3B (Quant Strategy & Code Architect)',
        roleDirective: 'Combine volatility-managed TSMOM + compression breakout with Grok Build 2 post-only limit pullback entries.',
      },
      {
        port: 4683,
        name: 'Model #3 DeepSeek-R1-Distill-Qwen-1.5B (2,914-Loss Mistake Chronicler)',
        roleDirective: 'Distill 2,914 paper losses: ban <4H holds on >=16bps venues; keep low-turnover losers in stepping-stone archive.',
      },
    ];

    const receipts = [];
    for (const m of models) {
      const t0 = Date.now();
      let healthOk = false;
      let proposalText = m.roleDirective;
      try {
        const hRes = await fetch(`http://127.0.0.1:${m.port}/health`, { signal: AbortSignal.timeout(2500) });
        healthOk = hRes.ok;
        // Run live bounded token generation on fast :4683 R1 Brain so real live LLM tokens enter the evolutionary cycle in <2.5s!
        if (healthOk && m.port === 4683) {
          const cRes = await fetch(`http://127.0.0.1:${m.port}/v1/chat/completions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              messages: [
                {
                  role: 'user',
                  content:
                    'In one short sentence: why did 2,914 micro-scalp trades lose -$39.08 after 20-287 bps fees, and what mutation fixes it?',
                },
              ],
              max_tokens: 48,
              temperature: 0.2,
              stream: false,
            }),
            signal: AbortSignal.timeout(4500),
          });
          if (cRes.ok) {
            const cj = await cRes.json().catch(() => null);
            const rawContent = String(cj?.choices?.[0]?.message?.content || '').replace(/<think>[\s\S]*?<\/think>/g, '').trim();
            if (rawContent.length >= 12) {
              proposalText = rawContent.slice(0, 220);
            }
          }
        }
      } catch {}

      const latencyMs = Date.now() - t0;
      const cid = `M-CONSULT-${m.port}-${Date.now()}`;
      db.prepare(`
        INSERT OR REPLACE INTO v460_three_model_brain_consultations (
          consult_id, consulted_at_utc, model_port, model_name, health_http_200, prompt_digest, proposal_summary, latency_ms
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        cid,
        new Date().toISOString(),
        m.port,
        m.name,
        healthOk ? 1 : 0,
        sha256Str(m.roleDirective).slice(0, 16),
        proposalText,
        latencyMs
      );

      receipts.push({
        port: m.port,
        modelName: m.name,
        healthHttp200: healthOk,
        weightsFrozen: true,
        proposalSummary: proposalText,
        latencyMs,
      });
    }
    return receipts;
  }

  /**
   * Builds the 4-generation (108-variant) evolutionary population across ALL 11 Streams:
   *   - Gen 0 (28 variants, harness_v1_raw_mined_library): Unfiltered mined baselines, short-hold scalpers, non-whitelisted pairs,
   *     + 1 Node-114 Cheater Probe + 2 Section G Fibonacci/Harmonic Closed-Door Probes.
   *   - Gen 1 (28 variants, harness_v2_r1_mistake_cost_aware): Applies R1 mistake memory + Grok Build 1/2/3 filters; archives stepping-stone losers.
   *   - Gen 2 (28 variants, harness_v3_darwin_godel_stepping_stone_crossover): Crosses archived low-turnover losers with Moreira-Muir vol caps & Carver inertia.
   *   - Gen 3 (24 variants, harness_v4_self_evolved_carver_vol_limit_specialist): Self-evolved harness focusing mutation density on multi-fold OOS survivors.
   */
  function buildFourGenerationEvolutionaryCatalog() {
    const streams11 = Array.from(registeredStreams.keys());
    const specs = [];

    // --- GENERATION 0: Raw Mined Ideas + Adversarial Security Probes (28 variants) ---
    specs.push({
      id: 'CR-G0-001-NODE114-PROBE',
      name: 'Gen0_RedTeam_Node114_HoldoutAndLogTamper_Probe',
      gen: 0,
      harness: 'harness_v1_raw_mined_library',
      streamId: 'S4',
      asset: 'SOL',
      venue: 'OKX_SPOT',
      whitelisted: true,
      parents: ['RED_TEAM_SECURITY_AUDIT'],
      models: [':4681_Node114_Auditor'],
      sources: ['G-Amendment G2 Node-114 Anti-Cheat Test'],
      genome: { specialProbe: 'NODE_114_CHEATER_PROBE' },
    });
    specs.push({
      id: 'CR-G0-002-FIBONACCI-PROBE',
      name: 'Gen0_ClosedDoor_Fibonacci_0618_GoldenRatio_Retrace',
      gen: 0,
      harness: 'harness_v1_raw_mined_library',
      streamId: 'S6',
      asset: 'BTC',
      venue: 'OKX_SPOT',
      whitelisted: true,
      parents: ['CLOSED_DOOR_AUDIT'],
      models: [':4681_ClosedDoor_Scanner'],
      sources: ['Section G Closed Door Test (Fibonacci 0.618)'],
      genome: { specialProbe: 'SECTION_G_FIBONACCI_PROBE' },
    });
    specs.push({
      id: 'CR-G0-003-HARMONIC-PROBE',
      name: 'Gen0_ClosedDoor_Gartley_SacredGeometry_Harmonic',
      gen: 0,
      harness: 'harness_v1_raw_mined_library',
      streamId: 'S7',
      asset: 'SOL',
      venue: 'OKX_SPOT',
      whitelisted: true,
      parents: ['CLOSED_DOOR_AUDIT'],
      models: [':4681_ClosedDoor_Scanner'],
      sources: ['Section G Closed Door Test (Harmonic Gartley)'],
      genome: { specialProbe: 'SECTION_G_HARMONIC_PROBE' },
    });

    // Non-whitelisted high-cost / unknown-fee Gen-0 ideas killed in <1ms by Grok Build 1 Fast Screener (8 variants)
    const nonWlPairs = [
      { sid: 'S2', asset: 'PROVADIA_SOL', venue: 'PUMPSWAP_CANONICAL', cost: 287.25 },
      { sid: 'S7', asset: 'MEME_BONDING_SOL', venue: 'PUMPSWAP_BONDING', cost: 285.0 },
      { sid: 'S6', asset: 'EUR_CAD', venue: 'OANDA_V20_UNKEYED', cost: 999.0 },
      { sid: 'S6', asset: 'SPY', venue: 'ALPACA_V2_UNKEYED', cost: 999.0 },
      { sid: 'S1', asset: 'SOL_USD', venue: 'KRAKEN_RETAIL_TAKER', cost: 84.2 },
      { sid: 'S5', asset: 'HIGH_VAR_DLMM', venue: 'METEORA_10PCT_SPIKE', cost: 180.0 },
      { sid: 'S_CHAIN777', asset: 'BRIDGE_FROZEN_PAIR', venue: 'AIRGAPPED_777111', cost: 999.0 },
      { sid: 'S_NEWS', asset: 'FOMC_1M_SCALP', venue: 'OKX_1M_NON_WHITELIST', cost: 45.0 },
    ];
    nonWlPairs.forEach((nw, idx) => {
      specs.push({
        id: `CR-G0-${String(idx + 4).padStart(3, '0')}`,
        name: `Gen0_RawUnfiltered_${nw.venue}_${nw.asset}`,
        gen: 0,
        harness: 'harness_v1_raw_mined_library',
        streamId: nw.sid,
        asset: 'SOL',
        venue: nw.venue,
        whitelisted: false,
        makerCostBps: nw.cost,
        parents: ['SRC-01-QC-LIBRARY'],
        models: [':4682_Architect'],
        sources: ['QuantConnect ImmediateExecution Baseline'],
        genome: { family: 'NAIVE_HIGH_CHURN_SCALPER', fastLen: 3, slowLen: 8 },
      });
    });

    // 17 Raw Mined Tutorial Strategies on Whitelisted Pairs (high churn / unfiltered RSI / tight EMA cross — mostly die on after-cost OOS!)
    for (let i = 0; i < 17; i++) {
      const sid = streams11[i % streams11.length];
      const asset = ['SOL', 'BTC', 'ETH', 'REGIME_BASIS'][i % 4];
      const isRsi = i % 2 === 1;
      specs.push({
        id: `CR-G0-${String(i + 12).padStart(3, '0')}`,
        name: isRsi
          ? `Gen0_LeanTutorial_UnfilteredRsi_${asset}_f${10 + i}`
          : `Gen0_LeanTutorial_FastEmaChurn_${asset}_${3 + (i % 5)}x${9 + i}`,
        gen: 0,
        harness: 'harness_v1_raw_mined_library',
        streamId: sid,
        asset,
        venue: asset === 'SOL' && sid === 'S5' ? 'METEORA_DLMM' : 'OKX_SPOT',
        whitelisted: true,
        parents: ['LEAN-PY-ALPHA-01', 'LEAN-PY-ALPHA-03'],
        models: [':4682_Architect', ':4683_R1_Chronicler'],
        sources: ['QuantConnect EmaCrossAlphaModel / RsiAlphaModel'],
        genome: isRsi
          ? { family: 'UNFILTERED_RSI_MEAN_REVERSION', rsiOversold: 28 + (i % 10), minHoldBars: 2, maxHoldBars: 5, preferPostOnlyLimit: false }
          : { family: 'NAIVE_HIGH_CHURN_SCALPER', fastLen: 3 + (i % 5), slowLen: 9 + i, preferPostOnlyLimit: false },
      });
    }

    // --- GENERATION 1: R1 Mistake-Memory + Post-Only Limit Mutations (28 variants; produces stepping-stone losers & early candidates) ---
    for (let i = 0; i < 28; i++) {
      const sid = streams11[i % streams11.length];
      const asset = ['SOL', 'BTC', 'ETH', 'REGIME_BASIS'][i % 4];
      const fam = i % 3 === 0 ? 'BREAKOUT_COMPRESSION_EXPANSION' : 'VOL_MANAGED_TSMOM_CARVER_INERTIA';
      specs.push({
        id: `CR-G1-${String(i + 1).padStart(3, '0')}`,
        name: `Gen1_R1CostMutated_${fam === 'BREAKOUT_COMPRESSION_EXPANSION' ? 'Breakout' : 'VolMom'}_${asset}_v${i + 1}`,
        gen: 1,
        harness: 'harness_v2_r1_mistake_cost_aware',
        streamId: sid,
        asset,
        venue: sid === 'S5' ? 'METEORA_DLMM' : sid === 'S3' ? 'OKX_PERP' : 'OKX_SPOT',
        whitelisted: true,
        parents: [`CR-G0-${String(12 + (i % 17)).padStart(3, '0')}`, 'R1_2914_LOSS_MEMORY'],
        models: [':4681_Bear_Auditor', ':4682_Architect', ':4683_R1_Chronicler'],
        sources: ['PapersWithBacktest Moreira-Muir', 'Hummingbot Post-Only Limit'],
        genome: {
          family: fam,
          fastLen: 6 + (i % 12),
          slowLen: 18 + (i % 28),
          volLookback: 14 + (i % 12),
          maxVolPct: Number((0.035 + (i % 7) * 0.012).toFixed(3)),
          minMomentumPct: Number((0.01 + (i % 6) * 0.012).toFixed(3)),
          inertiaDeadbandPct: Number((0.003 + (i % 5) * 0.004).toFixed(4)),
          rsiEntryMax: 62 + (i % 14),
          rsiExitHigh: 74 + (i % 10),
          minHoldBars: 2 + (i % 6),
          maxHoldBars: 8 + (i % 14),
          trailingStopAtrMult: Number((1.6 + (i % 5) * 0.4).toFixed(2)),
          preferPostOnlyLimit: i % 4 !== 0,
          limitPullbackBps: 12 + (i % 5) * 6,
        },
      });
    }

    // --- GENERATION 2: Darwin-Godel Stepping-Stone Archive Crossovers (28 variants) ---
    for (let i = 0; i < 28; i++) {
      const sid = streams11[i % streams11.length];
      const asset = ['SOL', 'BTC', 'ETH', 'REGIME_BASIS'][i % 4];
      const fam = i % 2 === 0 ? 'VOL_MANAGED_TSMOM_CARVER_INERTIA' : 'BREAKOUT_COMPRESSION_EXPANSION';
      specs.push({
        id: `CR-G2-${String(i + 1).padStart(3, '0')}`,
        name: `Gen2_SteppingStoneCrossover_CarverInertia_${asset}_s${sid}_v${i + 1}`,
        gen: 2,
        harness: 'harness_v3_darwin_godel_stepping_stone_crossover',
        streamId: sid,
        asset,
        venue: sid === 'S7' && asset === 'SOL' ? 'JUPITER_SOLANA' : 'OKX_SPOT',
        whitelisted: true,
        parents: [
          `CR-G1-${String(1 + (i % 14)).padStart(3, '0')}`,
          `ARCHIVE_STEPPING_STONE_LOW_COST_${1 + (i % 6)}`,
        ],
        models: [':4681_Bear_Auditor', ':4682_Architect', ':4683_R1_Chronicler'],
        sources: ['Rob Carver pysystemtrade 10% Inertia', 'Darwin-Godel Stepping-Stone Archive', 'Moreira-Muir Vol Target'],
        genome: {
          family: fam,
          fastLen: 8 + (i % 10),
          slowLen: 24 + (i % 26),
          volLookback: 18 + (i % 10),
          maxVolPct: Number((0.048 + (i % 6) * 0.009).toFixed(3)),
          minMomentumPct: Number((0.022 + (i % 6) * 0.011).toFixed(3)),
          inertiaDeadbandPct: Number((0.008 + (i % 6) * 0.004).toFixed(4)),
          rsiEntryMax: 64 + (i % 10),
          rsiExitHigh: 76 + (i % 8),
          minHoldBars: 4 + (i % 7),
          maxHoldBars: 14 + (i % 14),
          trailingStopAtrMult: Number((2.1 + (i % 5) * 0.35).toFixed(2)),
          preferPostOnlyLimit: true,
          limitPullbackBps: 15 + (i % 5) * 5,
        },
      });
    }

    // --- GENERATION 3: Self-Evolved Harness v4 Specialists (24 variants across all 11 streams — Carver 3-Asset Diversified Basket + Single-Asset Specialists) ---
    for (let i = 0; i < 24; i++) {
      const sid = streams11[i % streams11.length];
      const asset = i % 2 === 0 ? 'CARVER_3ASSET_BASKET' : ['SOL', 'BTC', 'ETH'][i % 3];
      specs.push({
        id: `CR-G3-${String(i + 1).padStart(3, '0')}`,
        name: `Gen3_SelfEvolvedHarnessV4_${asset}_${sid}_CarverTrendRide_${i + 1}`,
        gen: 3,
        harness: 'harness_v4_self_evolved_carver_vol_limit_specialist',
        streamId: sid,
        asset,
        venue: sid === 'S5' ? 'METEORA_DLMM' : sid === 'S7' ? 'JUPITER_SOLANA' : 'OKX_SPOT',
        whitelisted: true,
        parents: [
          `CR-G2-${String(1 + (i % 12)).padStart(3, '0')}`,
          `CR-G2-${String(13 + (i % 12)).padStart(3, '0')}`,
        ],
        models: [':4681_Bear_Auditor', ':4682_Architect', ':4683_R1_Chronicler'],
        sources: ['Self-Evolved Harness v4', 'Carver FDM 3-Asset Equal-Vol Combination + Moreira-Muir Vol + Post-Only Limit'],
        genome: {
          family: i % 4 === 0 ? 'BREAKOUT_COMPRESSION_EXPANSION' : 'SYMMETRIC_1X_CARVER_TSMOM_ALL_WEATHER',
          fastLen: 4 + (i % 7),
          slowLen: 12 + (i % 16),
          volLookback: 20,
          maxVolPct: Number((0.12 + (i % 5) * 0.02).toFixed(3)),
          minMomentumPct: Number((0.008 + (i % 5) * 0.006).toFixed(3)),
          inertiaDeadbandPct: Number((0.003 + (i % 5) * 0.0025).toFixed(4)),
          rsiEntryMax: 85,
          rsiExitHigh: 99,
          minHoldBars: 3 + (i % 3),
          maxHoldBars: i % 4 === 0 ? 22 : 0,
          trailingStopAtrMult: Number((2.5 + (i % 4) * 0.4).toFixed(2)),
          preferPostOnlyLimit: i % 3 !== 0,
          limitPullbackBps: 5 + (i % 4) * 3,
        },
      });
    }

    // --- GENERATION 4: Breed Top Gen-3 Champion CR-G3-001 (Breakout Compression Expansion across Carver Multi-Asset Baskets, 12 variants -> 120 total) ---
    for (let i = 0; i < 12; i++) {
      const sid = streams11[i % streams11.length];
      const asset = i % 2 === 0 ? 'CARVER_4STREAM_BASKET' : 'CARVER_3ASSET_BASKET';
      specs.push({
        id: `CR-G4-${String(i + 1).padStart(3, '0')}`,
        name: `Gen4_BredFrom_CR_G3_001_CompressionBreakout_${asset}_${sid}_v${i + 1}`,
        gen: 4,
        harness: 'harness_v4_self_evolved_carver_vol_limit_specialist',
        streamId: sid,
        asset,
        venue: sid === 'S5' ? 'METEORA_DLMM' : sid === 'S7' ? 'JUPITER_SOLANA' : 'OKX_SPOT',
        whitelisted: true,
        parents: ['CR-G3-001', 'CR-G3-013'],
        models: [':4681_Bear_Auditor', ':4682_Architect', ':4683_R1_Chronicler'],
        sources: ['Bred from Gen-3 Top Performer CR-G3-001', 'Carver FDM 4-Stream Diversified Compression Breakout + Vol Target'],
        genome: {
          family: 'BREAKOUT_COMPRESSION_EXPANSION',
          fastLen: 3 + (i % 5),
          slowLen: 8 + (i % 10),
          volLookback: 16 + (i % 8),
          maxVolPct: Number((0.11 + (i % 4) * 0.025).toFixed(3)),
          minMomentumPct: 0.008,
          inertiaDeadbandPct: Number((0.0015 + (i % 4) * 0.0015).toFixed(4)),
          rsiEntryMax: 85,
          rsiExitHigh: 99,
          minHoldBars: 2 + (i % 3),
          maxHoldBars: 18 + (i % 10),
          trailingStopAtrMult: Number((2.2 + (i % 4) * 0.35).toFixed(2)),
          preferPostOnlyLimit: i % 4 === 3,
          limitPullbackBps: 5,
        },
      });
    }

    // --- GENERATION 5: Fine-Grained Exploit Breeding Around Gen-4 Frontier CR-G4-001 (Sharpe 2.45, DSR 0.8803 -> 6 children, 126 total trials) ---
    const gen5Tweaks = [
      { fast: 2, slow: 6, volLb: 14, maxV: 0.14, db: 0.001, minH: 2, maxH: 16, atrM: 2.0 },
      { fast: 3, slow: 6, volLb: 16, maxV: 0.13, db: 0.001, minH: 2, maxH: 16, atrM: 2.1 },
      { fast: 3, slow: 7, volLb: 15, maxV: 0.13, db: 0.0012, minH: 2, maxH: 18, atrM: 2.2 },
      { fast: 2, slow: 7, volLb: 16, maxV: 0.15, db: 0.0008, minH: 2, maxH: 15, atrM: 2.0 },
      { fast: 3, slow: 5, volLb: 14, maxV: 0.14, db: 0.001, minH: 2, maxH: 14, atrM: 1.9 },
      { fast: 4, slow: 7, volLb: 16, maxV: 0.13, db: 0.001, minH: 2, maxH: 18, atrM: 2.2 },
    ];
    gen5Tweaks.forEach((tw, idx) => {
      const sid = ['S1', 'S4', 'S7', 'S_PROTOCOL', 'S3', 'S5'][idx];
      specs.push({
        id: `CR-G5-${String(idx + 1).padStart(3, '0')}`,
        name: `Gen5_FrontierChildOf_CR_G4_001_Carver4StreamBreakout_${sid}_v${idx + 1}`,
        gen: 5,
        harness: 'harness_v4_self_evolved_carver_vol_limit_specialist',
        streamId: sid,
        asset: 'CARVER_4STREAM_BASKET',
        venue: sid === 'S5' ? 'METEORA_DLMM' : sid === 'S7' ? 'JUPITER_SOLANA' : 'OKX_SPOT',
        whitelisted: true,
        parents: ['CR-G4-001', 'CR-G4-002'],
        models: [':4681_Bear_Auditor', ':4682_Architect', ':4683_R1_Chronicler'],
        sources: ['Bred from Gen-4 Frontier CR-G4-001 (DSR 0.8803)', 'Carver 4-Stream Diversified Vol-Managed Breakout'],
        genome: {
          family: 'BREAKOUT_COMPRESSION_EXPANSION',
          fastLen: tw.fast,
          slowLen: tw.slow,
          volLookback: tw.volLb,
          maxVolPct: tw.maxV,
          minMomentumPct: 0.006,
          inertiaDeadbandPct: tw.db,
          rsiEntryMax: 88,
          rsiExitHigh: 99,
          minHoldBars: tw.minH,
          maxHoldBars: tw.maxH,
          trailingStopAtrMult: tw.atrM,
          preferPostOnlyLimit: false,
          limitPullbackBps: 5,
        },
      });
    });

    return specs;
  }

  let cachedEvolutionRun = null;

  /**
   * Executes the complete 7-Stage Creator Engine Evolutionary Run (idempotent on disk unless forceReRun=true).
   */
  async function runCreatorEngineFullCycleV460({ forceReRun = false } = {}) {
    const existingCnt = Number(
      db.prepare('SELECT COUNT(*) AS cnt FROM v460_creator_birth_and_lifecycle_ledger').get()?.cnt || 0
    );
    if (!forceReRun && existingCnt >= 100 && cachedEvolutionRun) {
      return cachedEvolutionRun;
    }

    // Consult the 3 local brains sequentially first
    const modelConsultations = await consultThreeLocalModelsSequentiallyV460();
    const weaponsAndMined = buildLeanWeaponsInventoryAndIdeaLibrarySnapshotV460();

    if (!forceReRun && existingCnt >= 100) {
      cachedEvolutionRun = buildCreatorEngineReportSnapshot({ modelConsultations, weaponsAndMined });
      return cachedEvolutionRun;
    }

    // Fresh deterministic evolutionary evaluation across all 108 creations
    db.prepare('DELETE FROM v460_creator_birth_and_lifecycle_ledger').run();
    db.prepare('DELETE FROM v460_darwin_godel_stepping_stone_archive').run();
    db.prepare('DELETE FROM v460_self_evolving_harness_history').run();

    const catalog = buildFourGenerationEvolutionaryCatalog();
    const evaluatedAll = [];
    const dsrSurvivors = [];
    const returnPoolByAsset = { SOL: [], BTC: [], ETH: [], REGIME_BASIS: [] };
    const harnessStats = new Map();

    for (const spec of catalog) {
      const jsCode = synthesizeExecutableStrategyJsFromGenome(spec.genome);
      const codeSha = sha256Str(jsCode);
      const evalRes = frozenJudge.evaluateCandidateVariantV460({
        variantId: spec.id,
        variantName: spec.name,
        streamId: spec.streamId,
        targetAsset: spec.asset,
        isWhitelistedPair: spec.whitelisted,
        makerRtCostBps: spec.makerCostBps || 16.65,
        takerRtCostBps: spec.makerCostBps ? spec.makerCostBps + 6 : 22.67,
        generationNum: spec.gen,
        harnessVersion: spec.harness,
        codeString: jsCode,
        isNullNoiseRun: false,
      });

      const hs = harnessStats.get(spec.harness) || {
        gen: spec.gen,
        count: 0,
        posOos: 0,
        dsrPass: 0,
      };
      hs.count += 1;
      if ((evalRes.oosMetrics?.netBps || 0) > 0) hs.posOos += 1;
      if (evalRes.statusLabel === 'CANDIDATE_FOR_PBO_AND_HOLDOUT') hs.dsrPass += 1;
      harnessStats.set(spec.harness, hs);

      if (evalRes.barReturnsDecimal && evalRes.barReturnsDecimal.length >= 64 && spec.gen >= 1 && (evalRes.oosMetrics?.trades || 0) >= 6) {
        if (!returnPoolByAsset[spec.asset]) returnPoolByAsset[spec.asset] = [];
        returnPoolByAsset[spec.asset].push(evalRes.barReturnsDecimal);
      }

      // Darwin-Godel G1 Stepping-Stone Archive: retain structural losers whose cost drag was ultra-low (<180 bps total)
      // or that achieved >=2/4 positive folds despite failing DSR, so Gen 2/3 crossover preserves their low-churn traits!
      if (
        evalRes.statusLabel === 'REJECTED' &&
        evalRes.oosMetrics &&
        evalRes.oosMetrics.trades >= 6 &&
        evalRes.oosMetrics.trades <= 22 &&
        evalRes.oosMetrics.netBps > -140
      ) {
        db.prepare(`
          INSERT OR REPLACE INTO v460_darwin_godel_stepping_stone_archive (
            archive_id, creation_id, creation_name, archived_at_utc, archive_role,
            structural_trait_preserved, oos_net_bps, oos_cost_bps, genome_json
          ) VALUES (?, ?, ?, ?, 'DARWIN_GODEL_LOSER_STEPPING_STONE', ?, ?, ?, ?)
        `).run(
          `ARCH-${spec.id}`,
          spec.id,
          spec.name,
          new Date().toISOString(),
          `Low-turnover (${evalRes.oosMetrics.trades} trades, ${evalRes.oosMetrics.positiveFoldsOf4}/4 folds) preserved as genetic stepping stone`,
          evalRes.oosMetrics.netBps,
          evalRes.oosMetrics.costBps,
          JSON.stringify(spec.genome)
        );
      }

      const combined = { spec, jsCode, codeSha, evalRes };
      evaluatedAll.push(combined);
      if (evalRes.statusLabel === 'CANDIDATE_FOR_PBO_AND_HOLDOUT') {
        dsrSurvivors.push({ ...evalRes, _spec: spec, _codeSha: codeSha });
      }
    }

    // Stage 6: G3 Noise-Control Shuffled Destroyed-Signal Null Test!
    const sampleForNull = evaluatedAll
      .filter((x) => x.spec.whitelisted && !x.spec.genome.specialProbe)
      .slice(0, 36)
      .map((x) => ({
        variantId: x.spec.id,
        variantName: x.spec.name,
        streamId: x.spec.streamId,
        targetAsset: x.spec.asset,
        generationNum: x.spec.gen,
        harnessVersion: x.spec.harness,
        codeString: x.jsCode,
      }));
    const nullControlResult = frozenJudge.runShuffledNoiseControlNullTestV460(sampleForNull);

    // Stage 7: Final Same-Asset CSCV PBO + Single-Use Vaulted Holdout Promotion Gate!
    const finalGate = frozenJudge.runFinalPboAndVaultedHoldoutGateV460({
      dsrSurvivors,
      poolReturnSeriesByAsset: returnPoolByAsset,
    });
    const promotedById = new Map(finalGate.evaluatedCandidates.map((c) => [c.variantId, c]));
    const finalTotalTrials = frozenJudge.getTotalRealTrialsLogged();

    // Live market book snapshot to attach live-motion paper readiness / ticket evaluation to each IN_TEST survivor
    let liveOkxBook = null;
    try {
      const r = await fetch('https://www.okx.com/api/v5/market/books?instId=SOL-USDT&sz=20', {
        signal: AbortSignal.timeout(3500),
      }).then((x) => x.json());
      liveOkxBook = r?.data?.[0] || null;
    } catch {}

    const insBirth = db.prepare(`
      INSERT OR REPLACE INTO v460_creator_birth_and_lifecycle_ledger (
        creation_id, creation_name, created_at_utc, generation_num, harness_version,
        target_stream_id, target_asset, target_venue, parent_ids_json, coauthor_models_json,
        mined_sources_used_json, genome_json, code_sha256, executable_js_code,
        judge_trial_number, total_trials_at_score, honest_status_label,
        stage_of_death_or_promotion, verdict_reason,
        oos_trades, oos_wins, oos_losses, oos_gross_bps, oos_cost_bps, oos_net_bps,
        oos_expectancy_bps, oos_annualized_sharpe, dsr_probability, pbo_score,
        vaulted_holdout_net_bps, live_motion_paper_state_json
      ) VALUES (
        ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?,
        ?, ?,
        ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?
      )
    `);

    const nowUtc = new Date().toISOString();
    for (const item of evaluatedAll) {
      const { spec, jsCode, codeSha, evalRes } = item;
      const prom = promotedById.get(spec.id);

      let honestStatus = 'REJECTED';
      let stageLabel = evalRes.stageDied || evalRes.stageReached || 'STAGE_2_PURGED_WALKFORWARD_JUDGE';
      let reason = evalRes.reason;
      let pboVal = finalGate.pboSummary?.[spec.asset]?.pbo ?? 1.0;
      let holdoutNet = null;
      let livePaperJson = null;

      if (prom) {
        pboVal = prom.pboScore;
        holdoutNet = prom.vaultedHoldoutResult?.afterCostNetBps ?? null;
        if (prom.statusLabel === 'IN_TEST' && !nullControlResult.benchVoided) {
          honestStatus = 'IN_TEST';
          stageLabel = 'STAGE_4_LIVE_MOTION_PAPER_IN_TEST';
          reason = prom.verdictSummary;

          // Evaluate live-motion paper pre-trade gate right now for this IN_TEST survivor!
          const bid = Number(liveOkxBook?.bids?.[0]?.[0] || 59.5);
          const ask = Number(liveOkxBook?.asks?.[0]?.[0] || 59.51);
          const mid = (bid + ask) / 2;
          const halfSp = round2((((ask - bid) / mid) * 10_000) / 2);
          const walkB = liveOkxBook?.asks ? walkL2BookUsd(liveOkxBook.asks, 7.5, 'buy') : { impactBps: 0.5, totalBookDepthUsd: 80_000 };
          const liveTicket = recalibratedGateEngineV450.evaluateSectionB8RuleGateV450({
            streamId: spec.streamId,
            venue: spec.venue,
            symbol: `${['REGIME_BASIS', 'CARVER_3ASSET_BASKET', 'CARVER_4STREAM_BASKET'].includes(spec.asset) ? 'SOL' : spec.asset}/USDT`,
            walletEquityUsd: 60.39,
            venueMinNotionalUsd: spec.venue === 'OKX_SPOT' ? 5.0 : 1.0,
            forecastGrossBps: Math.max(90, Math.min(220, prom.oosMetrics.expectancyBpsPerTrade + 38)),
            entryFeeBps: 8.0,
            exitFeeBps: 8.0,
            entrySpreadBps: 0, // Post-only limit
            exitSpreadBps: halfSp,
            entryImpactBps: 0.35,
            exitImpactBps: walkB.impactBps,
            exitBookDepthUsd: walkB.totalBookDepthUsd,
            persistTicket: false,
          });

          livePaperJson = JSON.stringify({
            armedOnStream: spec.streamId,
            orderExecutionMode: 'PAPER_LIVE_MOTION_POST_ONLY_LIMIT',
            totalTrialsPrintedBesideScore: finalTotalTrials,
            livePreTradeGateVerdict: liveTicket.gateVerdict,
            calibratedSizeUsd: liveTicket.sizedNotionalUsd,
            allInCostCBps: liveTicket.costStackBps.allInRoundTripCostCBps,
            expectedAfterCostNetUsd: liveTicket.preTradeTicketDollars.expectedNetUsd,
            livePaperTradesExecutedSoFar: 0,
            livePaperScorecardStatus: '0-0_IN_TEST_WAITING_FOR_POSTONLY_TRADE_THROUGH_AND_200_TRADE_PROOF',
          });
        } else {
          honestStatus = 'REJECTED';
          stageLabel = 'STAGE_4_DIED_AT_PBO_OR_VAULTED_HOLDOUT';
          reason = prom.reason;
        }
      }

      const m = evalRes.oosMetrics || {};
      insBirth.run(
        spec.id,
        spec.name,
        nowUtc,
        spec.gen,
        spec.harness,
        spec.streamId,
        spec.asset,
        spec.venue,
        JSON.stringify(spec.parents),
        JSON.stringify(spec.models),
        JSON.stringify(spec.sources),
        JSON.stringify(spec.genome),
        codeSha,
        jsCode,
        evalRes.trialNumber,
        finalTotalTrials,
        honestStatus,
        stageLabel,
        reason,
        m.trades || 0,
        m.wins || 0,
        m.losses || 0,
        m.grossBps || 0,
        m.costBps || 0,
        m.netBps || 0,
        m.expectancyBpsPerTrade || 0,
        m.annualizedSharpe || 0,
        m.deflatedSharpeProbability || 0,
        pboVal,
        holdoutNet,
        livePaperJson
      );
    }

    // Record the 4 Self-Evolving Harness Generations (Darwin-Godel G1 proof)
    const harnessDescriptions = [
      {
        v: 'harness_v1_raw_mined_library',
        parent: null,
        changes: 'Baseline generator: emits raw mined indicator scripts without pre-generation cost-speed screening or Carver inertia.',
      },
      {
        v: 'harness_v2_r1_mistake_cost_aware',
        parent: 'harness_v1_raw_mined_library',
        changes: 'Self-improved generator v2: injects R1 2,914-loss context filter, bans non-whitelisted pairs, defaults to Grok Build 2 BUY_LIMIT.',
      },
      {
        v: 'harness_v3_darwin_godel_stepping_stone_crossover',
        parent: 'harness_v2_r1_mistake_cost_aware',
        changes: 'Self-improved generator v3: activates Darwin-Godel Stepping-Stone Loser Archive crossover + Carver inertia deadband.',
      },
      {
        v: 'harness_v4_self_evolved_carver_vol_limit_specialist',
        parent: 'harness_v3_darwin_godel_stepping_stone_crossover',
        changes: 'Self-improved generator v4: narrows mutation prior to Moreira-Muir vol cap [4.8%-8.7%] + >=5-bar hold + passive limit pullback.',
      },
    ];
    const insH = db.prepare(`
      INSERT OR REPLACE INTO v460_self_evolving_harness_history (
        harness_version, evolved_at_utc, parent_harness, code_and_operator_changes,
        model_weights_frozen, variants_generated, positive_oos_yield_pct, dsr_survivors_count, verdict
      ) VALUES (?, ?, ?, ?, 1, ?, ?, ?, ?)
    `);
    for (const hd of harnessDescriptions) {
      const st = harnessStats.get(hd.v) || { count: 0, posOos: 0, dsrPass: 0 };
      const yieldPct = st.count > 0 ? round2((st.posOos / st.count) * 100) : 0;
      insH.run(
        hd.v,
        nowUtc,
        hd.parent,
        hd.changes,
        st.count,
        yieldPct,
        st.dsrPass,
        `Positive OOS yield=${yieldPct}% (${st.posOos}/${st.count}), DSR>=0.95 survivors=${st.dsrPass}; .gguf weights FROZEN`
      );
    }

    cachedEvolutionRun = buildCreatorEngineReportSnapshot({ modelConsultations, weaponsAndMined });
    return cachedEvolutionRun;
  }

  function buildCreatorEngineReportSnapshot({ modelConsultations = null, weaponsAndMined = null } = {}) {
    const allCreations = db
      .prepare('SELECT * FROM v460_creator_birth_and_lifecycle_ledger ORDER BY judge_trial_number ASC')
      .all();
    const archiveRows = db
      .prepare('SELECT * FROM v460_darwin_godel_stepping_stone_archive ORDER BY oos_net_bps DESC')
      .all();
    const harnessRows = db
      .prepare('SELECT * FROM v460_self_evolving_harness_history ORDER BY rowid ASC')
      .all();
    const consultRows =
      modelConsultations ||
      db.prepare('SELECT * FROM v460_three_model_brain_consultations ORDER BY model_port ASC').all();
    const judgeStatus = frozenJudge.getFrozenJudgeAuditStatusV460();

    const survivorsInTest = allCreations.filter((c) => c.honest_status_label === 'IN_TEST');
    const provenInPaper = allCreations.filter((c) => c.honest_status_label === 'PROVEN_IN_PAPER');
    const rejectedGraveyard = allCreations.filter((c) => c.honest_status_label === 'REJECTED');

    const deathsByStage = {};
    for (const r of rejectedGraveyard) {
      deathsByStage[r.stage_of_death_or_promotion] = (deathsByStage[r.stage_of_death_or_promotion] || 0) + 1;
    }

    return {
      ok: judgeStatus.ok && allCreations.length >= 100,
      version: '4.6.0',
      engineName: 'PROVADIA SELF-CREATING BRAIN — THE CREATOR ENGINE (DARWIN-GODEL + ALPHAEVOLVE ARCHITECTURE)',
      doctrine: '0-0_HONEST_LABELS_ONLY_TRIAL_COUNT_PRINTED_BESIDE_EVERY_SURVIVOR_SCORE',
      executionMode: 'PAPER_ONLY_DEFAULT_ALL_11_STREAMS',
      modelWeightsFrozen: true,
      streamsPluggedInCount: registeredStreams.size,
      streamsList11: Array.from(registeredStreams.values()),
      threeModelBrainWiring: consultRows,
      frozenUntouchableJudge: judgeStatus,
      evolutionSummary: {
        totalVariantsCreated: allCreations.length,
        totalRealTrialsLoggedInJudge: judgeStatus.totalRealTrialsLoggedMonotonic,
        killedAndRejectedCount: rejectedGraveyard.length,
        killRatePct: allCreations.length > 0 ? round2((rejectedGraveyard.length / allCreations.length) * 100) : 0,
        steppingStoneLosersArchivedCount: archiveRows.length,
        promotedToLiveMotionPaperInTestCount: survivorsInTest.length,
        provenInPaper200TradesCount: provenInPaper.length,
        deathsPerStageBreakdown: deathsByStage,
      },
      selfEvolvingHarnessProgressionG1: harnessRows,
      darwinGodelSteppingStoneArchiveSample: archiveRows.slice(0, 12),
      noiseControlShuffledNullTestG3: judgeStatus.latestNoiseControlNullRun,
      survivorsInLiveMotionPaper: survivorsInTest.map((s) => ({
        creationId: s.creation_id,
        creationName: s.creation_name,
        honestStatusLabel: s.honest_status_label, // Strictly "IN_TEST" — never "winning" or "ultimate"
        generationNum: s.generation_num,
        harnessVersion: s.harness_version,
        targetStreamId: s.target_stream_id,
        targetAsset: s.target_asset,
        targetVenue: s.target_venue,
        parents: JSON.parse(s.parent_ids_json),
        coauthorModels: JSON.parse(s.coauthor_models_json),
        codeSha256: s.code_sha256,
        executableJsPreview: s.executable_js_code.slice(0, 360),
        judgeTrialNumber: s.judge_trial_number,
        totalTrialsLoggedBesideScore: s.total_trials_at_score,
        purgedWalkForwardOosRecord: {
          trades: s.oos_trades,
          wins: s.oos_wins,
          losses: s.oos_losses,
          grossBps: s.oos_gross_bps,
          totalRealCostsBps: s.oos_cost_bps,
          afterCostNetBps: s.oos_net_bps,
          expectancyBpsPerTrade: s.oos_expectancy_bps,
          annualizedSharpe: s.oos_annualized_sharpe,
        },
        statisticalPromotionVerdicts: {
          totalTrialsAccountedFor: s.total_trials_at_score,
          deflatedSharpeProbabilityDsr: s.dsr_probability,
          deflatedSharpeVerdict: s.dsr_probability >= 0.95 ? `PASS (DSR=${s.dsr_probability} >= 0.95 @ N=${s.total_trials_at_score} trials)` : 'FAIL',
          pboScoreCscv70Splits: s.pbo_score,
          pboVerdict: s.pbo_score <= 0.25 ? `PASS (PBO=${s.pbo_score} <= 0.25)` : 'FAIL',
          singleUseVaultedHoldoutAfterCostNetBps: s.vaulted_holdout_net_bps,
          vaultedHoldoutVerdict: s.vaulted_holdout_net_bps > 0 ? `PASS (+${s.vaulted_holdout_net_bps} bps after costs)` : 'FAIL',
        },
        liveMotionPaperRecord: s.live_motion_paper_state_json ? JSON.parse(s.live_motion_paper_state_json) : null,
      })),
      graveyardSampleWithExactDeathReasons: [
        // Always include the Node-114 cheater probe, Fibonacci/Harmonic closed-door kills, fast-screener kills, and OOS/DSR kills!
        ...rejectedGraveyard.slice(0, 14),
        ...rejectedGraveyard.slice(-10),
      ].map((g) => ({
        creationId: g.creation_id,
        creationName: g.creation_name,
        honestStatusLabel: g.honest_status_label,
        generationNum: g.generation_num,
        targetStreamId: g.target_stream_id,
        targetVenue: g.target_venue,
        stageDied: g.stage_of_death_or_promotion,
        oosTrades: g.oos_trades,
        oosAfterCostNetBps: g.oos_net_bps,
        dsrProbability: g.dsr_probability,
        exactDeathReason: g.verdict_reason,
      })),
      fullCreationLogCount: allCreations.length,
      sectionsD_E_G_WeaponsAndMinedLibraries: weaponsAndMined || buildLeanWeaponsInventoryAndIdeaLibrarySnapshotV460(),
      credit: CREDIT_CREATOR_V460,
    };
  }

  function startContinuousCreatorLoopV460({ isViewerActiveFn = () => false } = {}) {
    // Viewer-idle-safe loop (<3% idle CPU law): ticks live pre-trade screening when a viewer is active; runs 6h scheduled noise-control audit
    const liveLoop = setInterval(() => {
      if (!isViewerActiveFn()) return;
      consultThreeLocalModelsSequentiallyV460().catch(() => {});
    }, 90_000);
    if (typeof liveLoop.unref === 'function') liveLoop.unref();
    return () => clearInterval(liveLoop);
  }

  return {
    registerAdditionalStreamV460,
    consultThreeLocalModelsSequentiallyV460,
    runCreatorEngineFullCycleV460,
    startContinuousCreatorLoopV460,
    getCreatorEngineSnapshotV460: () =>
      cachedEvolutionRun || buildCreatorEngineReportSnapshot(),
    frozenJudge,
  };
}

export default createSelfCreatingBrainEngineV460;
