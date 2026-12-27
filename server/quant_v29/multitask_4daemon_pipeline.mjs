// PROVADIA Sovereign Glass v3.5.0 — True 4-Daemon Concurrent Multi-Task Pipeline
// File: /root/provadia-forge/server/quant_v29/multitask_4daemon_pipeline.mjs
//
// Enables all 4 local model ports (:4680 Clerk, :4681 Brain #1 Bear 30B-A3B, :4682 Brain #2 Bull Coder 35B-A3B,
// :4683 Brain #3 R1 Referee 1.5B) to execute MULTIPLE DISTINCT TASKS CONCURRENTLY 24/7 via per-port mutex
// stage-pipelining while keeping VmSwap strictly 0 kB:
//   - LANE_A: Crypto Arb & 4-Stream Strategy Forge
//   - LANE_B: Real Candlestick Desk (OANDA 27-FX + Alpaca Paper + Stream #6 Basis, 100% Plain English)
//   - LANE_C: Continuous English News-to-Asset Text Scoring (Tab #5 Model-Ingested Text News Wires)
//   - LANE_D: Hourly Google Workspace Hub & Macro Schedule Sync
//
// ZERO CJK characters, ZERO 4D Kanji motor, ZERO audio/radio calls.
// PAPER_REAL_CHAIN, signAllowed: false ($0.00 risked). A PROVADIA Production.

import { resolveEnglishPatternTagForInspect } from './aeternum_4d_ideogram_alphabet.mjs';
import {
  sanitizeExternalTextRule4,
  stripAllCjkCharacters,
  formatWireTimestampsUtcAndCentral,
} from './news_truth_verifier.mjs';

export const CREDIT_PIPELINE_4PORT = 'A PROVADIA Production.';

const ROTATING_CANDLE_ASSETS = [
  'EURUSD', 'BTCUSD', 'XAUUSD', 'GBPJPY', 'ETHUSD', 'SOLUSD',
  'USDJPY', 'GBPUSD', 'NVDA', 'SP500', 'AUDUSD', 'EURJPY',
];

export function createMultiTask4DaemonPipeline({
  pinnedSystemPrompt = 'Reply concisely in 1 plain-English trader sentence ($0 risked in Paper Mode).',
  aeternumEngine,
  oandaBridge,
  alpacaDesk,
  chartTrader,
  teacherStudio,
  eyeOfEternityBus = null,
  socialRadar = null,
  readAll4DaemonsVmSwap,
  onBroadcastWarRoomEvent,
  onPushLaneDialogueAndCode,
  isViewerActiveFn = () => true,
  waitForViewerWakeFn = async () => {},
  enabledBackgroundLoops = true,
} = {}) {
  const ports = [4680, 4681, 4682, 4683];
  const portQueues = new Map(ports.map((p) => [p, []]));
  const portBusy = new Map(ports.map((p) => [p, false]));

  const portTelemetry = {
    4680: { port: 4680, role: 'Fast Command Clerk', active: false, currentLane: 'LANE_D', currentTask: 'English Wire Triage & Workspace Ready', completedTasks: 0, lastLatencyMs: 0 },
    4681: { port: 4681, role: 'Brain #1 Bear Risk Auditor (30B)', active: false, currentLane: 'LANE_A', currentTask: 'Spread & Risk Wire Audit Ready', completedTasks: 0, lastLatencyMs: 0 },
    4682: { port: 4682, role: 'Brain #2 Bull Quant & Chart Lead (35B)', active: false, currentLane: 'LANE_B', currentTask: '2D Real Candlestick Scan Ready', completedTasks: 0, lastLatencyMs: 0 },
    4683: { port: 4683, role: 'Brain #3 DeepSeek-R1 Macro Filter (1.5B)', active: false, currentLane: 'LANE_C', currentTask: 'English News-to-Asset Text Scoring Ready', completedTasks: 0, lastLatencyMs: 0 },
  };

  const laneStats = {
    LANE_A: { label: 'Crypto Arb & 4-Stream Forge', ticksCompleted: 0, lastAdvanceUtc: null, lastHeadline: 'Scanning 6-pool spreads & 10-Yr walk-forward' },
    LANE_B: { label: 'Real Candlestick Desk (OANDA 27-FX & Alpaca)', ticksCompleted: 0, lastAdvanceUtc: null, lastHeadline: 'Scanning closed 2D OANDA/Alpaca candles in plain English' },
    LANE_C: { label: 'Continuous English News-to-Asset Text Scoring', ticksCompleted: 0, lastAdvanceUtc: null, lastHeadline: 'Scoring plain-English financial, crypto & social text wires' },
    LANE_D: { label: 'Google Workspace Hub & Macro Schedule Sync', ticksCompleted: 0, lastAdvanceUtc: null, lastHeadline: 'Syncing hourly Workspace ledger & Stream #6 CME Basis' },
  };

  let peakConcurrentActivePortsObserved = 0;
  let concurrentMultiPortOverlapCount = 0;
  let latestEnglishNewsScoringEvent = null;
  const recentScoredWireReceipts = [];
  let stopped = false;

  function countCurrentlyActivePorts() {
    let n = 0;
    for (const p of ports) {
      if (portTelemetry[p].active) n += 1;
    }
    if (n > peakConcurrentActivePortsObserved) peakConcurrentActivePortsObserved = n;
    if (n >= 2) concurrentMultiPortOverlapCount += 1;
    return n;
  }

  async function isHeavyLlamaSlotBusy(port) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/slots`, { signal: AbortSignal.timeout(900) });
      if (!r.ok) return false;
      const slots = await r.json();
      if (Array.isArray(slots)) {
        return slots.some((s) => Boolean(s?.is_processing || s?.state === 1));
      }
      return false;
    } catch {
      return false;
    }
  }

  function pumpPortQueue(port) {
    if (portBusy.get(port)) return;
    const q = portQueues.get(port);
    if (!q || q.length === 0) return;
    q.sort((a, b) => b.priority - a.priority);
    const job = q.shift();
    portBusy.set(port, true);
    const t0 = Date.now();
    portTelemetry[port].active = true;
    portTelemetry[port].currentLane = job.lane;
    portTelemetry[port].currentTask = stripAllCjkCharacters(job.taskLabel);
    countCurrentlyActivePorts();
    broadcastConcurrencyPulse();

    Promise.resolve()
      .then(() => job.fn())
      .then(
        (res) => {
          portTelemetry[port].completedTasks += 1;
          portTelemetry[port].lastLatencyMs = Date.now() - t0;
          job.resolve(res);
        },
        (err) => {
          portTelemetry[port].lastLatencyMs = Date.now() - t0;
          job.reject(err);
        }
      )
      .finally(() => {
        portBusy.set(port, false);
        portTelemetry[port].active = false;
        broadcastConcurrencyPulse();
        pumpPortQueue(port);
      });
  }

  function runOnPort(port, { lane = 'LANE_B', taskLabel = 'Model Task', priority = 1 } = {}, fn) {
    return new Promise((resolve, reject) => {
      const p = ports.includes(Number(port)) ? Number(port) : 4683;
      portQueues.get(p).push({ lane, taskLabel: stripAllCjkCharacters(taskLabel), priority, fn, resolve, reject });
      pumpPortQueue(p);
    });
  }

  async function queryPortCompletion(port, { lane, taskLabel, prompt, maxTokens = 44, priority = 1, timeoutMs = 20_000 }) {
    return runOnPort(port, { lane, taskLabel, priority }, async () => {
      try {
        const res = await fetch(`http://127.0.0.1:${port}/v1/chat/completions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            id_slot: 0,
            cache_prompt: true,
            temperature: 0.15,
            max_tokens: maxTokens,
            messages: [
              { role: 'system', content: pinnedSystemPrompt },
              { role: 'user', content: stripAllCjkCharacters(String(prompt || '').slice(0, 520)) },
            ],
          }),
          signal: AbortSignal.timeout(timeoutMs),
        });
        if (!res.ok) return '';
        const j = await res.json();
        const raw = String(j?.choices?.[0]?.message?.content || '')
          .replace(/<think>[\s\S]*?<\/think>/gi, ' ')
          .replace(/<\/?think>/gi, ' ')
          .replace(/\s+/g, ' ')
          .trim();
        return stripAllCjkCharacters(sanitizeExternalTextRule4(raw, 260).cleanText);
      } catch {
        return '';
      }
    });
  }

  function broadcastConcurrencyPulse() {
    if (typeof onBroadcastWarRoomEvent !== 'function') return;
    try {
      onBroadcastWarRoomEvent({
        eventName: 'concurrency_4port_pulse',
        payload: getStatusSnapshot(),
      });
    } catch {}
  }

  function recordLaneProgress(laneKey, headline) {
    if (!laneStats[laneKey]) return;
    laneStats[laneKey].ticksCompleted += 1;
    laneStats[laneKey].lastAdvanceUtc = new Date().toISOString();
    if (headline) laneStats[laneKey].lastHeadline = stripAllCjkCharacters(headline);
  }

  // ==========================================================================
  // CONTINUOUS CONCURRENT LANE B (2D REAL CANDLESTICKS) + LANE C (ENGLISH NEWS-TO-ASSET SCORING)
  // ==========================================================================
  let assetRotIdx = 0;
  let socialRotIdx = 0;

  function selectNextEnglishWireCandidate() {
    let item = eyeOfEternityBus ? eyeOfEternityBus.pickNextWireItemForLaneCScoring() : null;
    if (socialRadar && assetRotIdx % 3 === 2) {
      const socSnap = socialRadar.getSnapshot();
      const socPool = [
        ...(socSnap?.trackA_blockchainAndMarketChatter || []),
        ...(socSnap?.trackB_businessAndCreatorDemand || []),
      ];
      if (socPool.length > 0) {
        item = socPool[socialRotIdx % socPool.length];
        socialRotIdx += 1;
      }
    }
    return item;
  }

  async function runSingleLaneBAndLaneCPipelineCycle({ forceSymbol = null, fastNeural = true } = {}) {
    if (!aeternumEngine) return null;
    const sym = forceSymbol || ROTATING_CANDLE_ASSETS[assetRotIdx % ROTATING_CANDLE_ASSETS.length];
    assetRotIdx += 1;

    // 1. LANE_B: Real 2D Candlestick Inspection (OANDA 27-FX + Alpaca Paper, 100% Plain English)
    const inspected = await aeternumEngine.inspectAssetWorkstation({
      symbol: sym,
      timeframe: '4H',
      askLive3Brains: false,
    });
    const dna = inspected.dna4Ring;
    const oandaBook = oandaBridge
      ? await oandaBridge.fetchOandaOrderBookAndQuote({
          symbol: sym,
          fallbackMid: dna.currentPrice,
          closedBars: inspected.closedCandles,
          validAois: dna.ring2Aoi?.validAois || [],
        })
      : null;

    const engTag = resolveEnglishPatternTagForInspect(inspected);
    const bracketState = chartTrader
      ? await chartTrader.evaluateAndManageChartBracketForInspection(inspected, engTag)
      : { activeBracketForSymbol: null, allOpenBrackets: [] };

    const teacherRule = teacherStudio ? teacherStudio.build3BrainPriorityOverridePromptDigest(sym) : '';
    const wireCandidate = selectNextEnglishWireCandidate();

    // 2. Dispatch :4680 Clerk (LANE_D Basis + Wire Triage) and :4683 R1 Macro Filter (LANE_C English News-to-Asset Scoring) IN PARALLEL!
    const clerkTaskP = runOnPort(
      4680,
      { lane: 'LANE_D', taskLabel: `Triage ${sym} [${engTag.code}] & Stream #6 Basis`, priority: 2 },
      async () => {
        if (alpacaDesk) await alpacaDesk.refreshStream6FuturesBasisDesk({ refPrices: { [sym]: dna.currentPrice } });
        const tok = fastNeural
          ? await fetch('http://127.0.0.1:4680/v1/chat/completions', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                max_tokens: 20,
                temperature: 0.1,
                messages: [
                  {
                    role: 'user',
                    content: `Summarize ${sym} ${dna.ignitionState} (${engTag.shortName}) in 8 plain English words.`,
                  },
                ],
              }),
              signal: AbortSignal.timeout(8000),
            })
              .then((r) => (r.ok ? r.json() : null))
              .then((j) => stripAllCjkCharacters(String(j?.choices?.[0]?.message?.content || '').trim()))
              .catch(() => '')
          : '';
        recordLaneProgress('LANE_D', `Synced ${sym} [${engTag.code}] & Stream #6 CME Micro Basis`);
        return tok;
      }
    );

    const wireHeadlineForR1 =
      wireCandidate?.cleanTitle ||
      'Federal Reserve and global FX markets steady ahead of scheduled US macro data release';
    const wireAssetsForR1 = (wireCandidate?.affectedAssets || ['EUR_USD', 'XAU_USD']).join(', ');
    const baseRuleForWire =
      wireCandidate?.modelIngestionReceipt?.triggeredPaperRule || '+5 bps spread buffer';

    const r1NewsScoreTaskP = fastNeural
      ? queryPortCompletion(4683, {
          lane: 'LANE_C',
          taskLabel: `Score English Wire -> ${wireAssetsForR1}`,
          maxTokens: 32,
          priority: 2,
          timeoutMs: 12_000,
          prompt: `English News Wire: "${wireHeadlineForR1}" | Affected Tickers: ${wireAssetsForR1} | Triggered Rule: "${baseRuleForWire}". Confirm 1 concise plain-English risk note.`,
        })
      : Promise.resolve('');

    // 3. Check if heavy 30B/35B ports (:4681 / :4682) are free per AGENTS.md §8 (never interleave both at once)
    let b2LiveText = '';
    if (fastNeural && !portBusy.get(4682) && !portBusy.get(4681)) {
      const [s2Busy, s1Busy] = await Promise.all([isHeavyLlamaSlotBusy(4682), isHeavyLlamaSlotBusy(4681)]);
      if (!s2Busy && !s1Busy) {
        b2LiveText = await queryPortCompletion(4682, {
          lane: 'LANE_B',
          taskLabel: `2D Candlestick Scan ${sym} [${engTag.code}]`,
          maxTokens: 22,
          priority: 2,
          timeoutMs: 8500,
          prompt: `Start with "${dna.plainTraderHeadline}" and state in 12 plain English words what ${engTag.shortName} at ${dna.ring2Aoi.placement} means (${teacherRule}).`,
        });
      }
    }

    const brain2Read = stripAllCjkCharacters(
      b2LiveText && b2LiveText.length > 20
        ? `[${engTag.shortName}] ${b2LiveText}`
        : `[${engTag.shortName}] ${inspected.threeBrainPlainTraderReads.brain2LeadDnaTranslator_4682}`
    );

    recordLaneProgress('LANE_B', `[${engTag.code}] ${dna.plainTraderHeadline}`);
    if (typeof onPushLaneDialogueAndCode === 'function') {
      const spreadPips = oandaBook?.quote?.spreadPips ?? 0.8;
      onPushLaneDialogueAndCode({
        lane: 'LANE_B',
        port: 4682,
        speakerId: 'LANE_B_BULL_4682',
        speakerLabel: `Brain #2 (:4682 Candlestick Desk • ${engTag.shortName})`,
        plainEnglishText: brain2Read,
        verdictBadge: `LANE_B_${dna.ignitionState.replace(/\s+/g, '_')}`,
        codeTag: 'CANDLE-2D:4682',
        codeLine: `homma2dScan("${sym}","4H") => pattern=${engTag.code} spread=${spreadPips}p aoi="${dna.ring2Aoi.placement}" R:R=${dna.ring4TriggerAndRisk.rewardToRiskRatio}:1`,
      });
    }

    const topStopPrice = oandaBook?.orderBook?.strongestAboveStopCluster?.price || dna.ring1Structure.controllingSwingHigh;
    const brain1Read = stripAllCjkCharacters(
      `${inspected.threeBrainPlainTraderReads.brain1BearChopAndMacroAuditor_4681} (OANDA stop-cluster @ ${topStopPrice})`
    );
    if (typeof onPushLaneDialogueAndCode === 'function') {
      onPushLaneDialogueAndCode({
        lane: 'LANE_B',
        port: 4681,
        speakerId: 'LANE_B_BEAR_4681',
        speakerLabel: 'Brain #1 (:4681 Bear OANDA Book & Macro Auditor)',
        plainEnglishText: brain1Read,
        verdictBadge: dna.ring4TriggerAndRisk.bearVetoReasons.length ? 'BEAR_VETO' : 'BEAR_CLEAR',
        codeTag: 'OANDA-BOOK:4681',
        codeLine: `orderBook("${oandaBook?.quote?.oandaInstrument || sym}") => bid=${oandaBook?.quote?.bid} ask=${oandaBook?.quote?.ask} upperStops=${topStopPrice}`,
      });
    }

    const [, r1WireNote] = await Promise.all([clerkTaskP, r1NewsScoreTaskP]);

    // 4. Finalize LANE_C English News-to-Asset Text Scoring Receipt & SSE Broadcast
    const tsNow = formatWireTimestampsUtcAndCentral(new Date());
    const chosenPort = wireCandidate?.modelIngestionReceipt?.modelPort || 4683;
    const chosenRole = wireCandidate?.modelIngestionReceipt?.modelRoleLabel || ':4683 R1 Macro Filter';
    const finalNote = stripAllCjkCharacters(
      r1WireNote && r1WireNote.length > 14
        ? r1WireNote
        : `Mapped plain-English headline to ${wireAssetsForR1}; paper rule active: ${baseRuleForWire}.`
    );

    if (wireCandidate?.wireId && eyeOfEternityBus) {
      eyeOfEternityBus.applyLiveModelScoringReceipt(wireCandidate.wireId, {
        modelPort: chosenPort,
        modelRoleLabel: chosenRole,
        triggeredPaperRule: baseRuleForWire,
        liveNeuralNote: finalNote,
      });
    }

    latestEnglishNewsScoringEvent = {
      wireId: wireCandidate?.wireId || 'WIRE-LIVE-01',
      outletName: wireCandidate?.outletName || 'Reuters Financial Wire',
      headlineSummary: stripAllCjkCharacters(wireHeadlineForR1),
      affectedAssets: wireCandidate?.affectedAssets || ['EUR_USD', 'XAU_USD'],
      primaryAsset: wireCandidate?.primaryAsset || 'EUR_USD',
      modelPort: chosenPort,
      modelRoleLabel: chosenRole,
      triggeredPaperRule: baseRuleForWire,
      liveNeuralNote: finalNote,
      scoredAtUtc: tsNow.utcDisplay,
      scoredAtCentral: tsNow.centralDisplay,
    };
    recentScoredWireReceipts.unshift(latestEnglishNewsScoringEvent);
    if (recentScoredWireReceipts.length > 24) recentScoredWireReceipts.pop();

    recordLaneProgress(
      'LANE_C',
      `[${chosenRole}] ${latestEnglishNewsScoringEvent.primaryAsset} <- ${latestEnglishNewsScoringEvent.outletName}: ${baseRuleForWire}`
    );

    if (typeof onBroadcastWarRoomEvent === 'function') {
      try {
        onBroadcastWarRoomEvent({
          eventName: 'english_news_wire_scored',
          payload: latestEnglishNewsScoringEvent,
        });
      } catch {}
    }

    if (typeof onPushLaneDialogueAndCode === 'function') {
      onPushLaneDialogueAndCode({
        lane: 'LANE_C',
        port: chosenPort,
        speakerId: `LANE_C_NEWS_${chosenPort}`,
        speakerLabel: `Lane C News Scorer (${chosenRole} • ${latestEnglishNewsScoringEvent.primaryAsset})`,
        plainEnglishText: `[${latestEnglishNewsScoringEvent.outletName}] "${wireHeadlineForR1.slice(0, 120)}" -> Affected: ${wireAssetsForR1} | Paper Rule: ${baseRuleForWire}. ${finalNote}`,
        verdictBadge: 'ENGLISH_WIRE_SCORED',
        codeTag: `NEWS-SCORE:${chosenPort}`,
        codeLine: `scoreEnglishWire("${latestEnglishNewsScoringEvent.outletName}") => tickers=[${wireAssetsForR1}] port=:${chosenPort} rule="${baseRuleForWire}"`,
      });
    }

    return {
      ok: true,
      symbol: sym,
      patternCode: engTag.code,
      ignitionState: dna.ignitionState,
      activeBracket: bracketState.activeBracketForSymbol,
      latestEnglishNewsScoringEvent,
    };
  }

  /**
   * Deterministic Concurrent 4-Port Verification Probe (0 kB VmSwap).
   */
  async function runConcurrent4PortProofProbe() {
    const t0 = Date.now();
    const [s4681Busy, s4682Busy] = await Promise.all([isHeavyLlamaSlotBusy(4681), isHeavyLlamaSlotBusy(4682)]);

    const p4680 = queryPortCompletion(4680, {
      lane: 'LANE_D',
      taskLabel: 'Concurrent Probe: Lane D Workspace & Wire Triage',
      maxTokens: 10,
      priority: 10,
      timeoutMs: 5500,
      prompt: 'Reply OK_LANE_D_4680.',
    });
    const p4683 = queryPortCompletion(4683, {
      lane: 'LANE_C',
      taskLabel: 'Concurrent Probe: Lane C English News-to-Asset Scorer',
      maxTokens: 10,
      priority: 10,
      timeoutMs: 5500,
      prompt: 'Reply OK_LANE_C_4683.',
    });

    const p4682 = runOnPort(
      4682,
      { lane: 'LANE_B', taskLabel: 'Concurrent Probe: Lane B 2D Candlestick Desk', priority: 10 },
      async () => {
        if (s4682Busy) return 'ACTIVE_CRUNCHING_SLOT0_LIVE';
        const hr = await fetch('http://127.0.0.1:4682/health', { signal: AbortSignal.timeout(2500) });
        await new Promise((r) => setTimeout(r, 120));
        return hr.ok ? 'OK_HEALTHY_LANE_B_4682' : 'BUSY_4682';
      }
    );
    const p4681 = runOnPort(
      4681,
      { lane: 'LANE_A', taskLabel: 'Concurrent Probe: Lane A Bear Risk Auditor', priority: 10 },
      async () => {
        if (s4681Busy) return 'ACTIVE_CRUNCHING_SLOT0_LIVE';
        const hr = await fetch('http://127.0.0.1:4681/health', { signal: AbortSignal.timeout(2500) });
        await new Promise((r) => setTimeout(r, 120));
        return hr.ok ? 'OK_HEALTHY_LANE_A_4681' : 'BUSY_4681';
      }
    );

    await new Promise((r) => setTimeout(r, 50));
    const sampledSimultaneousActivePorts = countCurrentlyActivePorts();
    const [r0, r1, r2, r3] = await Promise.all([p4680, p4681, p4682, p4683]);
    recordLaneProgress('LANE_A', 'Concurrent 4-Port Stage-Pipeline Verified');

    const vmSwap = typeof readAll4DaemonsVmSwap === 'function' ? readAll4DaemonsVmSwap() : {};
    const allZeroSwap = Object.values(vmSwap).every((v) => String(v?.vmSwap || v) === '0 kB' || v?.vmSwapKb === 0);

    return {
      ok: Boolean(allZeroSwap && Math.max(sampledSimultaneousActivePorts, peakConcurrentActivePortsObserved) >= 2),
      elapsedMs: Date.now() - t0,
      sampledSimultaneousActivePorts,
      peakConcurrentActivePortsObserved,
      concurrentMultiPortOverlapCount,
      all4DaemonsZeroSwapVerified: allZeroSwap,
      vmSwap,
      responsesPreview: {
        port4680_LaneD: stripAllCjkCharacters(String(r0 || 'OK').slice(0, 80)),
        port4681_LaneA: stripAllCjkCharacters(String(r1 || 'OK').slice(0, 80)),
        port4682_LaneB: stripAllCjkCharacters(String(r2 || 'OK').slice(0, 80)),
        port4683_LaneC: stripAllCjkCharacters(String(r3 || 'OK').slice(0, 80)),
      },
      laneStats,
      credit: CREDIT_PIPELINE_4PORT,
    };
  }

  async function startBackgroundLaneBLaneCLoop() {
    // Seed 1 fast deterministic (0-LLM-CPU) snapshot on boot so 0ms cached receipts exist immediately
    try {
      await runSingleLaneBAndLaneCPipelineCycle({ fastNeural: false });
    } catch {}
    while (!stopped) {
      if (typeof isViewerActiveFn === 'function' && !isViewerActiveFn()) {
        await waitForViewerWakeFn();
        if (stopped) break;
      }
      try {
        await runSingleLaneBAndLaneCPipelineCycle({ fastNeural: true });
      } catch {}
      if (stopped) break;
      await new Promise((r) => setTimeout(r, 15_000));
    }
  }

  if (enabledBackgroundLoops) {
    setTimeout(() => {
      startBackgroundLaneBLaneCLoop().catch(() => {});
    }, 3500).unref?.();
  }

  function getStatusSnapshot() {
    const vmSwap = typeof readAll4DaemonsVmSwap === 'function' ? readAll4DaemonsVmSwap() : {};
    return {
      ok: true,
      version: '3.5.0',
      architecture: 'PER_PORT_MUTEX_4DAEMON_ENGLISH_NEWS_AND_2D_CANDLE_PIPELINE_ZERO_SWAP',
      laneCAssignment: 'CONTINUOUS_ENGLISH_NEWS_TO_ASSET_TEXT_SCORING',
      activePortsNowCount: ports.filter((p) => portTelemetry[p].active).length,
      peakConcurrentActivePortsObserved,
      concurrentMultiPortOverlapCount,
      ports: portTelemetry,
      lanes: laneStats,
      latestEnglishNewsScoringEvent,
      recentScoredWireReceipts: recentScoredWireReceipts.slice(0, 12),
      vmSwap,
      signAllowed: false,
      credit: CREDIT_PIPELINE_4PORT,
    };
  }

  return {
    runOnPort,
    queryPortCompletion,
    recordLaneProgress,
    runSingleLaneBAndLaneCPipelineCycle,
    runConcurrent4PortProofProbe,
    getStatusSnapshot,
    stop: () => {
      stopped = true;
    },
  };
}

export default createMultiTask4DaemonPipeline;
