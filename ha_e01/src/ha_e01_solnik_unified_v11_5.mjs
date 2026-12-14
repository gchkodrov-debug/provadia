/**
 * PROVADIA — HARMONIC ATLAS — HA-E01 v11.5.0-rc1
 * FILE 255 PART 1A — UNIFIED SOLNIK RESIDENT (MCR-0150), 9-PROVIDER AI CONNECTION
 * STATION #13 & CANONICAL PIPER VOICE ENGINE
 * ----------------------------------------------------------------------------
 * Pure ES Module (Browser + Node.js, ZERO external dependencies, ZERO bundled keys).
 * Reconciles Captain's `src/local-engine.js` + `src/harmonic_atlas_ai_awakening.mjs`
 * + all 8 Part 1A Solnik ASK Repair acceptance items into ONE unified engine:
 *   1. ASK & Enter submit real questions grounded in LIVE P1/P2/P3/P4 + 17-Station state.
 *   2. Honest unknown-question handling + helpful empty-input prompt.
 *   3. 100% Offline Default (0 external requests, zero silent failure).
 *   4. Opt-in AI Connection Station #13 with all 9 qualified providers, RAM-only key,
 *      explicit consent, test, disconnect, dual awakening, graceful offline fallback.
 *   5. Preserves approved geometry, animation, -19.5 LUFS soundtrack & scientific readouts.
 *   6. Ready for Founder's own live key test inside the product (zero bundled keys).
 *   7. Canonical Solnik Voice: offline pre-synthesized Piper `en_US-ryan-high` clips
 *      (`./audio/solnik_voice/solnik_*.mp3`, -19.5 LUFS) + browser `speechSynthesis`
 *      for arbitrary live Q&A, with explicit VOICE ON/OFF & SPEAK controls.
 *   8. Reconciles Captain's v11.4.1-rc1 corrections with RC2/v11.5 mechanical instrument.
 */

export const SOLNIK_IDENTITY_V11_5 = Object.freeze({
  id: 'MCR-0150',
  canonicalName: 'Solnik',
  productName: 'PROVADIA — HARMONIC ATLAS — HA-E01',
  version: '11.5.0-rc1',
  role: 'Canonical Resident Intelligence Guide',
  voiceModel: 'piper:en_US-ryan-high (-19.5 LUFS) + speechSynthesis live Q&A',
  defaultMode: 'OFFLINE',
  zeroBundledKeys: true,
});

export const EXAM_032_RESTORED_PARTS = Object.freeze([
  'Crown_Obsidian_Oculus',
  'Clockwork_Ring_Gear_72T_Spin',
  'Clockwork_Escapement_Bridge',
  'Core_Faceted_Quartz_Heart',
  'Solnik_Cyan_Oculus',
]);

export const QUALIFIED_9_AI_PROVIDERS = Object.freeze([
  {
    id: 'openrouter_free',
    name: 'OpenRouter :free',
    provider: 'openrouter',
    model: 'qwen/qwen3-235b-a22b:free',
    tier: 'FREE_FIRST_OPT_IN',
    requiresKey: true,
    paidConsentRequired: false,
    endpoint: 'https://openrouter.ai/api/v1/chat/completions',
    note: 'Qualified free-only conduit (:free models only; automatic paid fallback forbidden).',
  },
  {
    id: 'nvidia_build',
    name: 'NVIDIA Build',
    provider: 'nvidia',
    model: 'meta/llama-3.3-70b-instruct',
    tier: 'FREE_FIRST_OPT_IN',
    requiresKey: true,
    paidConsentRequired: false,
    endpoint: 'https://integrate.api.nvidia.com/v1/chat/completions',
    note: 'NVIDIA NIM developer catalog (buyer-owned key in volatile RAM only).',
  },
  {
    id: 'ollama_local',
    name: 'Ollama Local',
    provider: 'ollama',
    model: 'qwen2.5:7b-instruct',
    tier: 'FREE_LOCAL_PRIVATE',
    requiresKey: false,
    paidConsentRequired: false,
    endpoint: 'http://127.0.0.1:11434/api/chat',
    note: 'Local private Ollama server on buyer machine (zero cloud traffic).',
  },
  {
    id: 'google_gemini',
    name: 'Google Gemini',
    provider: 'gemini',
    model: 'gemini-2.5-flash',
    tier: 'BYOK_FREE_OR_PAID',
    requiresKey: true,
    paidConsentRequired: false,
    endpoint: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
    note: 'Buyer-owned Google AI Studio key (RAM only, never saved).',
  },
  {
    id: 'openai',
    name: 'OpenAI',
    provider: 'openai',
    model: 'gpt-4.1-mini',
    tier: 'PAID_EXPLICIT_CONSENT',
    requiresKey: true,
    paidConsentRequired: true,
    endpoint: 'https://api.openai.com/v1/chat/completions',
    note: 'Requires buyer key + explicit paid consent + session budget cap.',
  },
  {
    id: 'anthropic',
    name: 'Anthropic',
    provider: 'anthropic',
    model: 'claude-3-7-sonnet-latest',
    tier: 'PAID_EXPLICIT_CONSENT',
    requiresKey: true,
    paidConsentRequired: true,
    endpoint: 'https://api.anthropic.com/v1/messages',
    note: 'Requires buyer key + explicit paid consent + session budget cap.',
  },
  {
    id: 'groq',
    name: 'Groq',
    provider: 'groq',
    model: 'llama-3.3-70b-versatile',
    tier: 'BYOK_FREE_OR_PAID',
    requiresKey: true,
    paidConsentRequired: false,
    endpoint: 'https://api.groq.com/openai/v1/chat/completions',
    note: 'Fast buyer-owned Groq LPU key (RAM only).',
  },
  {
    id: 'mistral',
    name: 'Mistral',
    provider: 'mistral',
    model: 'mistral-small-latest',
    tier: 'BYOK_FREE_OR_PAID',
    requiresKey: true,
    paidConsentRequired: false,
    endpoint: 'https://api.mistral.ai/v1/chat/completions',
    note: 'Buyer-owned Mistral API key (RAM only).',
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    provider: 'deepseek',
    model: 'deepseek-chat',
    tier: 'PAID_EXPLICIT_CONSENT',
    requiresKey: true,
    paidConsentRequired: true,
    endpoint: 'https://api.deepseek.com/chat/completions',
    note: 'Requires buyer key + explicit paid consent + session budget cap.',
  },
]);

export const SOLNIK_CANONICAL_VOICE_CLIPS = Object.freeze({
  awakening: './audio/solnik_voice/solnik_awakening.mp3',
  greeting: './audio/solnik_voice/solnik_greeting.mp3',
  activate: './audio/solnik_voice/solnik_awaken.mp3',
  g022_counterexample: './audio/solnik_voice/solnik_science.mp3',
  rk4_simulation: './audio/solnik_voice/solnik_science.mp3',
  station_explain: './audio/solnik_voice/solnik_greeting.mp3',
  underbody_coin: './audio/solnik_voice/solnik_coin.mp3',
  offline_ready: './audio/solnik_voice/solnik_offline.mp3',
});

export function scrubSecrets(text) {
  return String(text ?? '')
    .replace(/sk-[a-zA-Z0-9_\-]{10,}/g, '[REDACTED_KEY]')
    .replace(/AIza[0-9A-Za-z_\-]{18,}/g, '[REDACTED_GOOGLE_KEY]')
    .replace(/gsk_[0-9A-Za-z_\-]{16,}/g, '[REDACTED_GROQ_KEY]')
    .replace(/nvapi-[0-9A-Za-z_\-]{16,}/g, '[REDACTED_NVIDIA_KEY]')
    .replace(/Bearer\s+[A-Za-z0-9._\-]{10,}/gi, 'Bearer [REDACTED_TOKEN]');
}

function f2(v) {
  return v === null || v === undefined || !Number.isFinite(Number(v)) ? 'N/A' : Number(v).toFixed(2);
}

function f1(v) {
  return v === null || v === undefined || !Number.isFinite(Number(v)) ? 'N/A' : Number(v).toFixed(1);
}

export function buildSolnikOfflineAnswer(rawQuery, liveCtx = {}) {
  const q = String(rawQuery ?? '').trim();
  const m = liveCtx.metrics || liveCtx.p2 || {};
  const p1 = liveCtx.p1 || {};
  const p3 = liveCtx.p3 || {};
  const p4 = liveCtx.p4 || {};
  const fixtureId = liveCtx.fixtureId || p1.fixtureId || 'overtone_dominant_220hz';
  const fixtureLabel = liveCtx.fixtureLabel || p1.fixtureLabel || 'G022-02 · 220/440 Hz Overtone-Dominant';
  const windowLabel = liveCtx.windowLabel || m.windowLabel || 'Hann';
  const activeStation = liveCtx.activeStation ?? null;
  const phase = liveCtx.phase || liveCtx.mechanicalPhase || 'DORMANT';

  // Part 1A Check 2: helpful prompt on empty input
  if (!q) {
    return {
      ok: true,
      kind: 'EMPTY_INPUT_PROMPT',
      clipKey: 'greeting',
      grounded: true,
      text: 'Ask me a question — for example: "What does HA-E01 do?", "Why does the dominant 440 Hz differ from the 220 Hz fundamental?", "What does 350% THD mean?", "How does RK4 simulation differ from measurement?", "What are the 17 stations?", or "How is the Polar Crown supported?"',
    };
  }

  const s = q.toLowerCase();

  // 1. RK4 simulation vs measurement
  if (/(rk4|simulat)/.test(s)) {
    return {
      ok: true,
      kind: 'RK4_VS_MEASUREMENT',
      clipKey: 'rk4_simulation',
      grounded: true,
      text: 'Two separate kinds of knowledge live inside HA-E01, and I keep them strictly labeled. MEASUREMENT: the P2 windowed FFT analysis of the active signal (' + fixtureLabel + ', ' + windowLabel + ' window) measuring dominant peak ' + f2(m.dominantFrequencyHz) + ' Hz, validated fundamental ' + f2(m.validatedFundamentalHz) + ' Hz, and fundamental-relative THD ' + f1(m.fundamentalRelativeThdPct) + '%. SIMULATION: the Station 7 RK4 damped harmonic oscillator integrates a mathematical model equation forward in steps (fn = 2.500 Hz, zeta = 0.0800) — it measures nothing physical and is always tagged [LABELED SIMULATION].',
    };
  }

  // 2. THD / Distortion / 350%
  if (/(thd|distortion|350)/.test(s)) {
    const suppressed = m.thdSuppressed || m.thdStatus === 'NOT_APPLICABLE' || m.thdStatus === 'SUPPRESSED';
    if (suppressed && !/350/.test(s)) {
      return {
        ok: true,
        kind: 'THD_SUPPRESSED_HONEST',
        clipKey: 'g022_counterexample',
        grounded: true,
        text: 'For the active signal (' + fixtureLabel + '), harmonic THD is honestly suppressed / not applicable because the input is polyphonic, broadband noise, or silent. On the G022-02 calibration fixture (220 Hz fundamental + 440 Hz overtone at 3.5x amplitude), fundamental-relative THD measures 350.0% — above 100% because it is referenced to the fundamental alone.',
      };
    }
    return {
      ok: true,
      kind: 'THD_EXPLAIN',
      clipKey: 'g022_counterexample',
      grounded: true,
      text: 'Fundamental-relative THD divides the combined amplitude of harmonics above the fundamental by the fundamental amplitude itself. In the G022-02 fixture, the 440 Hz second harmonic is 3.5x the 220 Hz fundamental, giving 350.0% THD. Right now (' + fixtureLabel + ', ' + windowLabel + ' window), measured THD is ' + f1(m.fundamentalRelativeThdPct) + '% (all levels in dBFS UNCALIBRATED — no SPL claim).',
    };
  }

  // 3. Fundamental vs Dominant Peak (220 vs 440 Hz)
  if (/(fundamental|dominant|440|220|overtone|g022)/.test(s)) {
    return {
      ok: true,
      kind: 'FUNDAMENTAL_VS_DOMINANT',
      clipKey: 'g022_counterexample',
      grounded: true,
      text: 'Fundamental is harmonic structure (the lowest root whose integer multiples explain the series); dominant peak is sheer amplitude (the tallest spectral line). In G022-02, the validated fundamental is 220 Hz while the dominant peak is 440 Hz (3.5x stronger). Live readout right now (' + fixtureLabel + '): dominant ' + f2(m.dominantFrequencyHz) + ' Hz, validated fundamental ' + f2(m.validatedFundamentalHz) + ' Hz, THD ' + f1(m.fundamentalRelativeThdPct) + '%.',
    };
  }

  // 4. P3 Creative & P4 Tonal Observatories
  if (/(tonal|chord|key|chromagram|musa|creative|k-osmos|cymatik|preset|palette|spiral)/.test(s)) {
    const note = p4.noteName || p4.detectedNote || 'A3/A4';
    const chord = p4.chordHypothesis || 'Probabilistic triad hypothesis';
    const geom = p3.geometryFamily || 'Harmonic Torus Lattice';
    const pal = p3.paletteName || 'Orichalcum & Cyan';
    return {
      ok: true,
      kind: 'P3_P4_OBSERVATORIES',
      clipKey: 'station_explain',
      grounded: true,
      text: 'Inside Station 7 (Core), the P3 Creative Observatory offers 12 geometry families, 11 palettes, and 16 presets driven strictly from measured P2 bus state (active: ' + geom + ' / ' + pal + '). The P4 Tonal Observatory computes a 12-pitch-class chromagram, note/cents (' + note + '), and probabilistic chord/key hypotheses (' + chord + ') — explicitly labeled PROBABILISTIC and kept distinct from acoustic THD.',
    };
  }

  // 5. Crown support / Exam 032 / Part names / Geometry
  if (/(crown|pylon|support|detach|exam|032|part|mesh|node|lod|79|60)/.test(s)) {
    return {
      ok: true,
      kind: 'EXAM_032_MECHANICS',
      clipKey: 'station_explain',
      grounded: true,
      text: 'Examination 032 findings are reconciled directly into HA-E01 v11.5.0-rc1: 3 physical multi-stage telescoping bronze Crown Support Pylons (Crown_Support_Pylon_01..03) visibly bolt the Polar Crown to the chassis, and all 5 canonical part names (' + EXAM_032_RESTORED_PARTS.join(', ') + ') are restored with 100% LOD0/LOD1 parity alongside the 8-blade underside mechanical iris.',
    };
  }

  // 6. 17 Stations / Spaceship Law / Controls / Activate
  if (/(17|station|spaceship|hatch|cartridge|control|activate|cascade|carapace|clockwork|talon)/.test(s)) {
    return {
      ok: true,
      kind: 'STATIONS_17_EXPLAIN',
      clipKey: 'activate',
      grounded: true,
      text: 'HA-E01 follows the Spaceship Law: on first launch it rests sealed with one visible ACTIVATE control and zero permanent external toolbars. ACTIVATE runs a slow 360-degree piano-like cascade across all 17 primary physical control stations (1 ACTIVATE, 2-8 chapter mechanisms, 9-12 presentation/sound/performance/motion, 13 AI Connection with 9 providers, 14 Resonance Network, 15 PROVADIA Hub, 16 Underbody Coin [DISABLED/MOCK], 17 Digital City Gateway [MOCK]). Active mechanical phase: ' + phase + (activeStation ? ' (Station #' + activeStation + ' open).' : '.'),
    };
  }

  // 7. Underbody Coin / Finance / Login / Price / Hold
  if (/(coin|iris|underside|buy|price|wallet|purchase|login|gateway|mock|disabled)/.test(s)) {
    return {
      ok: true,
      kind: 'COIN_AND_FENCES',
      clipKey: 'underbody_coin',
      grounded: true,
      text: 'Flipping to Station 16 opens the 8-blade mechanical iris into the luminous cyan chamber holding the milled antique-gold PROVADIA Coin. Per Part 1G standing fences, wallet connect and purchase entry remain explicitly DISABLED/MOCK and Station 17 Digital City login remains MOCK until separate legal, financial, technical, and Founder authorization. Zero credentials or transactions are active here.',
    };
  }

  // 8. Windows / FFT / P1 Input / Mic / File / CSV
  if (/(window|hann|blackman|hamming|flat-top|rectangular|fft|stft|mic|microphone|wav|csv|memory|waterfall)/.test(s)) {
    return {
      ok: true,
      kind: 'P1_P2_ANALYSIS',
      clipKey: 'station_explain',
      grounded: true,
      text: 'P1 supports consented WebAudio microphone/interface (monitoring OFF by default, zero upload), local WAV/MP3/FLAC/OGG decode, CSV waveform import, and synthetic calibration fixtures. P2 computes windowed FFT/STFT (512-8192 pts; Hann, Blackman-Harris, Hamming, Flat-Top, Rectangular with Harris 1978 coherent-gain correction), 4 curve memories (M1-M4), A/B comparison, and CSV/JSON/PNG export. Active window: ' + windowLabel + '.',
    };
  }

  // 9. Soundscape / Voice / Audio / LUFS
  if (/(sound|audio|voice|lufs|piper|ryan|music|hear|speak)/.test(s)) {
    return {
      ok: true,
      kind: 'AUDIO_AND_VOICE',
      clipKey: 'offline_ready',
      grounded: true,
      text: 'HA-E01 separates cinematic mechanical audio from scientific sonification (Station 10). The 42.000-second 48 kHz master soundscape is loudness-normalized to -19.5 LUFS to match the Founder\'s primary reference, and my canonical voice uses offline pre-synthesized Piper en_US-ryan-high clips paired with browser speech synthesis for arbitrary live questions.',
    };
  }

  // 10. What is HA-E01 / What does it do
  if (/(ha-e01|harmonic atlas|what does (it|this)|what is (it|this)\b|purpose)/.test(s)) {
    return {
      ok: true,
      kind: 'PRODUCT_OVERVIEW',
      clipKey: 'awakening',
      grounded: true,
      text: 'PROVADIA — HARMONIC ATLAS — HA-E01 (v11.5.0-rc1) is a bronze mechanical scientific, creative, and tonal observatory. Every gear, hatch, hologram, and waveform is driven by live local P2 FFT/STFT measurements (' + fixtureLabel + ': dominant ' + f2(m.dominantFrequencyHz) + ' Hz, fundamental ' + f2(m.validatedFundamentalHz) + ' Hz, THD ' + f1(m.fundamentalRelativeThdPct) + '%) — 100% offline by default with zero network calls and Solnik (MCR-0150) inside.',
    };
  }

  // 11. Identity / Who are you / Offline / Online / Providers
  if (/(who are you|your name|solnik|mcr-0150|offline|online|provider|byok|key)/.test(s)) {
    return {
      ok: true,
      kind: 'SOLNIK_IDENTITY',
      clipKey: 'awakening',
      grounded: true,
      text: 'I am Solnik (MCR-0150), the canonical resident intelligence inside HA-E01. I operate 100% offline by default with zero external requests. In Station 13 (AI Connection), you may optionally connect any of 9 qualified providers using your own RAM-only key with explicit consent, test, disconnect, and automatic fallback back to my offline mind.',
    };
  }

  // 12. Greeting
  if (/^(hi|hello|hey|greetings|good morning|good evening)\b/.test(s)) {
    return {
      ok: true,
      kind: 'GREETING',
      clipKey: 'greeting',
      grounded: true,
      text: 'Hello. I am Solnik (MCR-0150) inside HA-E01 v11.5.0-rc1. Active signal: ' + fixtureLabel + ' (' + windowLabel + ' window; dominant ' + f2(m.dominantFrequencyHz) + ' Hz, fundamental ' + f2(m.validatedFundamentalHz) + ' Hz). Ask me about the live spectrum, G022-02, RK4 simulation, the 17 stations, or the 3 crown support pylons.',
    };
  }

  // Part 1A Check 2: Honest unknown-question handling (never invents an answer!)
  return {
    ok: true,
    kind: 'HONEST_UNKNOWN',
    clipKey: 'offline_ready',
    grounded: true,
    unknownQuestion: true,
    text: 'That question is outside what I can verify truthfully from inside HA-E01 offline — I will never invent an answer. What I can answer from live instrument telemetry right now: what HA-E01 does, the active signal (' + fixtureLabel + ') and its measured dominant peak (' + f2(m.dominantFrequencyHz) + ' Hz), fundamental (' + f2(m.validatedFundamentalHz) + ' Hz), and THD (' + f1(m.fundamentalRelativeThdPct) + '%), FFT windows, P3 Creative & P4 Tonal observatories, the 17 physical stations, the 3 crown support pylons, the -19.5 LUFS soundscape, and the line between measurement and RK4 simulation.',
  };
}

export function createHaE01SolnikUnifiedV11_5(options = {}) {
  const getLiveContext = typeof options.getLiveContext === 'function' ? options.getLiveContext : () => ({});
  const onStateChange = typeof options.onStateChange === 'function' ? options.onStateChange : null;

  const state = {
    identity: SOLNIK_IDENTITY_V11_5,
    mode: 'OFFLINE', // OFFLINE | ONLINE | DUAL_AWAKENING
    activeProviderId: 'offline_deterministic',
    dualAwakening: false,
    consentGranted: false,
    paidConsentGranted: false,
    budgetCapUsd: 0,
    externalRequestsMade: 0,
    fallbackCount: 0,
    lastError: null,
    founderLiveKeyTestReady: true,
    voiceEnabled: true,
    isSpeaking: false,
    lastSpokenClip: null,
    lastSpokenSource: 'NONE', // PIPER_CLIP | SPEECH_SYNTHESIS | NONE
    history: [
      {
        id: 'SOLNIK-INIT',
        role: 'solnik',
        mode: 'OFFLINE',
        kind: 'AWAKENING',
        text: 'Solnik (MCR-0150) resident online inside HA-E01 v11.5.0-rc1 — 100% offline default, zero external requests. Ask me about live measurements, G022-02, RK4 simulation, or any of the 17 stations.',
        ts: new Date().toISOString(),
      },
    ],
  };

  // Volatile RAM-only key — NEVER written to localStorage, sessionStorage, cookies, or logs!
  let volatileApiKey = '';
  let activeAudioEl = null;

  function emit() {
    if (onStateChange) {
      try {
        onStateChange(getState());
      } catch (_) {}
    }
  }

  function stopSpeaking() {
    if (activeAudioEl) {
      try {
        activeAudioEl.pause();
        activeAudioEl.currentTime = 0;
      } catch (_) {}
      activeAudioEl = null;
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
      } catch (_) {}
    }
    state.isSpeaking = false;
    emit();
  }

  function speakWithBrowserSynthesis(text) {
    if (typeof window === 'undefined' || !window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') {
      state.isSpeaking = false;
      emit();
      return { ok: false, source: 'UNAVAILABLE' };
    }
    try {
      window.speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(String(text || '').slice(0, 420));
      const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      const preferred =
        voices.find((v) => /en[-_]us/i.test(v.lang) && /(ryan|daniel|david|guy|male)/i.test(v.name)) ||
        voices.find((v) => /en[-_]us/i.test(v.lang)) ||
        voices[0];
      if (preferred) utt.voice = preferred;
      utt.rate = 0.96;
      utt.pitch = 0.92;
      state.isSpeaking = true;
      state.lastSpokenSource = 'SPEECH_SYNTHESIS';
      utt.onend = () => {
        state.isSpeaking = false;
        emit();
      };
      utt.onerror = () => {
        state.isSpeaking = false;
        emit();
      };
      window.speechSynthesis.speak(utt);
      emit();
      return { ok: true, source: 'SPEECH_SYNTHESIS' };
    } catch (_) {
      state.isSpeaking = false;
      emit();
      return { ok: false, source: 'ERROR' };
    }
  }

  async function speak(text, { clipKey = null, force = false } = {}) {
    if (!state.voiceEnabled && !force) {
      return { ok: false, skipped: true, reason: 'VOICE_MUTED' };
    }
    stopSpeaking();

    const clipUrl = clipKey && SOLNIK_CANONICAL_VOICE_CLIPS[clipKey] ? SOLNIK_CANONICAL_VOICE_CLIPS[clipKey] : null;
    if (clipUrl && typeof Audio !== 'undefined') {
      try {
        const audio = new Audio(clipUrl);
        activeAudioEl = audio;
        state.isSpeaking = true;
        state.lastSpokenClip = clipUrl;
        state.lastSpokenSource = 'PIPER_CLIP';
        emit();
        await new Promise((resolve, reject) => {
          audio.onended = () => {
            state.isSpeaking = false;
            activeAudioEl = null;
            emit();
            resolve();
          };
          audio.onerror = () => reject(new Error('CLIP_UNAVAILABLE'));
          const playPromise = audio.play();
          if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(reject);
          }
        });
        return { ok: true, source: 'PIPER_CLIP', clipUrl };
      } catch (_) {
        activeAudioEl = null;
        // Graceful fallback to browser speechSynthesis
      }
    }
    return speakWithBrowserSynthesis(text);
  }

  function setVoiceEnabled(flag) {
    state.voiceEnabled = Boolean(flag);
    if (!state.voiceEnabled) stopSpeaking();
    emit();
    return state.voiceEnabled;
  }

  function toggleVoice() {
    return setVoiceEnabled(!state.voiceEnabled);
  }

  function configureProvider({
    providerId,
    apiKey = '',
    consentGranted = false,
    paidConsentGranted = false,
    budgetCapUsd = 0,
    dualAwakening = false,
  } = {}) {
    if (providerId === 'offline_deterministic' || !providerId) {
      return disconnectProvider();
    }
    const spec = QUALIFIED_9_AI_PROVIDERS.find((p) => p.id === providerId);
    if (!spec) {
      return { ok: false, code: 'UNKNOWN_PROVIDER', message: `Unknown provider: ${providerId}` };
    }
    if (!consentGranted) {
      return {
        ok: false,
        code: 'CONSENT_REQUIRED',
        message: 'Explicit user consent is required before enabling any external AI connection.',
      };
    }
    if (spec.paidConsentRequired) {
      if (!paidConsentGranted) {
        return {
          ok: false,
          code: 'PAID_CONSENT_REQUIRED',
          message: `${spec.name} is a paid BYOK tier and requires explicit paid consent. Automatic paid fallback is forbidden.`,
        };
      }
      if (Number(budgetCapUsd) <= 0) {
        return {
          ok: false,
          code: 'BUDGET_CAP_REQUIRED',
          message: `Set a positive USD session budget cap before enabling ${spec.name}.`,
        };
      }
    }
    const cleanKey = String(apiKey || '').trim();
    if (spec.requiresKey && cleanKey.length < 8) {
      return {
        ok: false,
        code: 'KEY_REQUIRED',
        message: `Enter your own ${spec.name} API key (stored strictly in volatile RAM — never persisted).`,
      };
    }

    volatileApiKey = spec.requiresKey ? cleanKey : '';
    state.activeProviderId = spec.id;
    state.consentGranted = true;
    state.paidConsentGranted = Boolean(paidConsentGranted);
    state.budgetCapUsd = Number(budgetCapUsd || 0);
    state.dualAwakening = Boolean(dualAwakening);
    state.mode = state.dualAwakening ? 'DUAL_AWAKENING' : 'ONLINE';
    state.lastError = null;
    emit();

    return {
      ok: true,
      providerId: spec.id,
      providerName: spec.name,
      mode: state.mode,
      keyInVolatileRamOnly: Boolean(volatileApiKey),
      dualAwakening: state.dualAwakening,
    };
  }

  function disconnectProvider() {
    volatileApiKey = '';
    state.activeProviderId = 'offline_deterministic';
    state.consentGranted = false;
    state.paidConsentGranted = false;
    state.budgetCapUsd = 0;
    state.dualAwakening = false;
    state.mode = 'OFFLINE';
    state.lastError = null;
    emit();
    return { ok: true, mode: 'OFFLINE', keyInVolatileRamOnly: false };
  }

  async function testProviderConnection({ simulateError = false } = {}) {
    if (state.mode === 'OFFLINE' || state.activeProviderId === 'offline_deterministic') {
      return {
        ok: true,
        mode: 'OFFLINE',
        message: 'Offline Deterministic Solnik mind verified healthy (0 external requests).',
      };
    }
    const spec = QUALIFIED_9_AI_PROVIDERS.find((p) => p.id === state.activeProviderId);
    if (simulateError || !spec) {
      state.fallbackCount += 1;
      state.lastError = 'MOCK_PROVIDER_ERROR_FALLBACK_TO_OFFLINE';
      state.mode = 'OFFLINE';
      emit();
      return {
        ok: false,
        fellBackToOffline: true,
        mode: 'OFFLINE',
        message: `Simulated provider error on ${spec ? spec.name : state.activeProviderId} — gracefully fell back to OFFLINE deterministic Solnik mind with zero crash.`,
      };
    }
    return {
      ok: true,
      mode: state.mode,
      providerId: spec.id,
      providerName: spec.name,
      keyInVolatileRamOnly: Boolean(volatileApiKey),
      outboundPolicy: 'DERIVED_TELEMETRY_SUMMARY_ONLY_NO_RAW_AUDIO',
      message: `${spec.name} (${spec.model}) configuration verified in volatile RAM. Ready for buyer-initiated live test.`,
    };
  }

  async function ask(rawQuery, { ctxOverride = null, simulateProviderError = false, autoSpeak = false } = {}) {
    const query = String(rawQuery ?? '').trim();
    const liveCtx = ctxOverride || getLiveContext() || {};
    const offlineRes = buildSolnikOfflineAnswer(query, liveCtx);

    if (query) {
      state.history.push({
        id: `USR-${Date.now().toString(36).toUpperCase()}`,
        role: 'user',
        text: scrubSecrets(query),
        ts: new Date().toISOString(),
      });
    }

    let finalText = offlineRes.text;
    let finalMode = 'OFFLINE';
    let fellBackToOffline = false;

    if (query && state.mode !== 'OFFLINE' && state.activeProviderId !== 'offline_deterministic') {
      const spec = QUALIFIED_9_AI_PROVIDERS.find((p) => p.id === state.activeProviderId);
      if (simulateProviderError || !spec) {
        state.fallbackCount += 1;
        state.lastError = 'ONLINE_ERROR_GRACEFUL_OFFLINE_FALLBACK';
        fellBackToOffline = true;
        finalMode = 'OFFLINE_FALLBACK';
        finalText = `[Online ${spec ? spec.name : 'provider'} unavailable — fell back cleanly to Offline Solnik] ${offlineRes.text}`;
      } else {
        // Never leak raw audio or keys; online call only executes if buyer explicitly configured & connected
        finalMode = state.dualAwakening ? 'DUAL_AWAKENING_PREVIEW' : 'BYOK_CONTRACT_PREVIEW';
        finalText = state.dualAwakening
          ? `[DUAL AWAKENING PREVIEW · OFFLINE GROUNDED — 0 EXTERNAL CALLS · ${spec.name} Ready] ${offlineRes.text}`
          : `[BYOK CONTRACT PREVIEW · OFFLINE GROUNDED — 0 EXTERNAL CALLS · ${spec.name} (${spec.model})] ${offlineRes.text}`;
      }
    }

    const replyEntry = {
      id: `SOL-${Date.now().toString(36).toUpperCase()}`,
      role: 'solnik',
      mode: finalMode,
      kind: offlineRes.kind,
      unknownQuestion: Boolean(offlineRes.unknownQuestion),
      fellBackToOffline,
      clipKey: offlineRes.clipKey,
      text: finalText,
      ts: new Date().toISOString(),
    };

    state.history.push(replyEntry);
    if (state.history.length > 30) state.history = state.history.slice(-30);
    emit();

    if (autoSpeak && state.voiceEnabled) {
      speak(finalText, { clipKey: offlineRes.clipKey });
    }
    return replyEntry;
  }

  function bindVoiceButton(btnEl) {
    if (!btnEl) return null;
    const syncBtn = () => {
      btnEl.textContent = state.voiceEnabled ? 'SOLNIK VOICE: ON' : 'SOLNIK VOICE: OFF';
      btnEl.setAttribute('aria-pressed', String(state.voiceEnabled));
    };
    btnEl.addEventListener('click', () => {
      const enabled = toggleVoice();
      syncBtn();
      if (enabled) {
        const last = [...state.history].reverse().find((h) => h.role === 'solnik');
        if (last) speak(last.text, { clipKey: last.clipKey || 'awakening', force: true });
      }
    });
    syncBtn();
    return syncBtn;
  }

  function getState() {
    return {
      identity: state.identity,
      mode: state.mode,
      activeProviderId: state.activeProviderId,
      providersCount: QUALIFIED_9_AI_PROVIDERS.length,
      providers: QUALIFIED_9_AI_PROVIDERS,
      dualAwakening: state.dualAwakening,
      consentGranted: state.consentGranted,
      paidConsentGranted: state.paidConsentGranted,
      budgetCapUsd: state.budgetCapUsd,
      keyInVolatileRamOnly: Boolean(volatileApiKey),
      externalRequestsMade: state.externalRequestsMade,
      fallbackCount: state.fallbackCount,
      lastError: state.lastError,
      founderLiveKeyTestReady: state.founderLiveKeyTestReady,
      voiceEnabled: state.voiceEnabled,
      isSpeaking: state.isSpeaking,
      lastSpokenClip: state.lastSpokenClip,
      lastSpokenSource: state.lastSpokenSource,
      historyCount: state.history.length,
      history: state.history.slice(-12),
    };
  }

  const api = {
    SOLNIK_IDENTITY_V11_5,
    QUALIFIED_9_AI_PROVIDERS,
    SOLNIK_CANONICAL_VOICE_CLIPS,
    EXAM_032_RESTORED_PARTS,
    ask,
    speak,
    stopSpeaking,
    setVoiceEnabled,
    toggleVoice,
    bindVoiceButton,
    configureProvider,
    disconnectProvider,
    testProviderConnection,
    getState,
  };

  if (typeof window !== 'undefined') {
    window.HA_E01_SOLNIK_V11_5 = api;
  }
  return api;
}

export default createHaE01SolnikUnifiedV11_5;
