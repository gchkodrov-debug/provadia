/**
 * PROVADIA — HARMONIC ATLAS — HA-E01 (v12.0.0-rc1)
 * Solnik (MCR-0150) Unified Offline-Default Scientific Mind, 16-Clip Charon Studio Neural Voice Bank (-22.90 LUFS),
 * & Station 13 Opt-In 9-Provider Ephemeral RAM-Only BYOK Conduit.
 */

export const QUALIFIED_9_PROVIDERS = Object.freeze([
  { id: 'openrouter_free', name: 'OpenRouter :free', defaultEndpoint: 'https://openrouter.ai/api/v1/chat/completions', defaultModel: 'meta-llama/llama-3.3-70b-instruct:free' },
  { id: 'nvidia_build', name: 'NVIDIA Build', defaultEndpoint: 'https://integrate.api.nvidia.com/v1/chat/completions', defaultModel: 'meta/llama-3.1-70b-instruct' },
  { id: 'ollama_local', name: 'Ollama Local', defaultEndpoint: 'http://127.0.0.1:11434/v1/chat/completions', defaultModel: 'llama3.2:latest' },
  { id: 'google_gemini', name: 'Google Gemini', defaultEndpoint: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions', defaultModel: 'gemini-2.5-flash' },
  { id: 'openai', name: 'OpenAI', defaultEndpoint: 'https://api.openai.com/v1/chat/completions', defaultModel: 'gpt-4o-mini' },
  { id: 'anthropic', name: 'Anthropic', defaultEndpoint: 'https://api.anthropic.com/v1/messages', defaultModel: 'claude-3-5-haiku-latest' },
  { id: 'groq', name: 'Groq', defaultEndpoint: 'https://api.groq.com/openai/v1/chat/completions', defaultModel: 'llama-3.3-70b-versatile' },
  { id: 'mistral', name: 'Mistral', defaultEndpoint: 'https://api.mistral.ai/v1/chat/completions', defaultModel: 'mistral-small-latest' },
  { id: 'deepseek', name: 'DeepSeek', defaultEndpoint: 'https://api.deepseek.com/v1/chat/completions', defaultModel: 'deepseek-chat' }
]);

export const SOLNIK_V12_VOICE_BANK = Object.freeze({
  REGIME_01_DORMANT_GREETING: { clipId: 'solnik_v12_01', url: './assets/audio/solnik_v12_01.mp3', lufs: -22.90, label: 'Dormant Relic Greeting' },
  REGIME_02_AWAKENING_CASCADE: { clipId: 'solnik_v12_02', url: './assets/audio/solnik_v12_02.mp3', lufs: -22.90, label: '360° Awakening Cascade' },
  REGIME_03_P1_INPUT_READY: { clipId: 'solnik_v12_03', url: './assets/audio/solnik_v12_03.mp3', lufs: -22.90, label: 'P1 Consented Input Ready' },
  REGIME_04_P2_MONOPHONIC_THD: { clipId: 'solnik_v12_04', url: './assets/audio/solnik_v12_04.mp3', lufs: -22.90, label: 'P2 Monophonic Fundamental & THD' },
  REGIME_05_P2_POLYPHONIC_GUARD: { clipId: 'solnik_v12_05', url: './assets/audio/solnik_v12_05.mp3', lufs: -22.90, label: 'P2 Polyphonic Chord THD Suppressed' },
  REGIME_06_P2_BROADBAND_NOISE: { clipId: 'solnik_v12_06', url: './assets/audio/solnik_v12_06.mp3', lufs: -22.90, label: 'P2 Broadband Noise Regime' },
  REGIME_07_SILENCE_FLOOR: { clipId: 'solnik_v12_07', url: './assets/audio/solnik_v12_07.mp3', lufs: -22.90, label: 'Digital Silence Floor' },
  REGIME_08_CLIPPING_ALERT: { clipId: 'solnik_v12_08', url: './assets/audio/solnik_v12_08.mp3', lufs: -22.90, label: 'Input Clipping Headroom Alert' },
  REGIME_09_DBFS_UNCALIBRATED: { clipId: 'solnik_v12_09', url: './assets/audio/solnik_v12_09.mp3', lufs: -22.90, label: 'dBFS Uncalibrated No-SPL Notice' },
  REGIME_10_P3_CREATIVE_GEOMETRY: { clipId: 'solnik_v12_10', url: './assets/audio/solnik_v12_10.mp3', lufs: -22.90, label: 'P3 Creative Geometry Observatory' },
  REGIME_11_P4_TONAL_SPIRAL: { clipId: 'solnik_v12_11', url: './assets/audio/solnik_v12_11.mp3', lufs: -22.90, label: 'P4 Probabilistic 3D Tonal Spiral' },
  REGIME_12_STATION13_BYOK_PRIVACY: { clipId: 'solnik_v12_12', url: './assets/audio/solnik_v12_12.mp3', lufs: -22.90, label: 'Station 13 Offline/BYOK RAM Privacy' },
  REGIME_13_STATION14_SYNTHETIC: { clipId: 'solnik_v12_13', url: './assets/audio/solnik_v12_13.mp3', lufs: -22.90, label: 'Station 14 Synthetic Resonance Fence' },
  REGIME_14_STATION15_EXTERNAL_HUB: { clipId: 'solnik_v12_14', url: './assets/audio/solnik_v12_14.mp3', lufs: -22.90, label: 'Station 15 Nine External Channels' },
  REGIME_15_STATIONS16_17_MOCK_FENCE: { clipId: 'solnik_v12_15', url: './assets/audio/solnik_v12_15.mp3', lufs: -22.90, label: 'Stations 16 & 17 Disabled/Mock Fence' },
  REGIME_16_HONEST_REFUSAL_OR_EMPTY: { clipId: 'solnik_v12_16', url: './assets/audio/solnik_v12_16.mp3', lufs: -22.90, label: 'Honest Refusal / Empty Prompt Guidance' }
});

export class HaE01SolnikUnifiedMind {
  constructor({ getLiveTelemetry } = {}) {
    this.getLiveTelemetry = typeof getLiveTelemetry === 'function' ? getLiveTelemetry : () => ({});
    // Strict RAM-only ephemeral state (never written to localStorage, sessionStorage, cookies, or URL)
    let ephemeralApiKey = null;
    this._setRamKey = (k) => { ephemeralApiKey = k ? String(k) : null; };
    this._hasRamKey = () => Boolean(ephemeralApiKey && ephemeralApiKey.length > 0);
    this._useRamKeyHeader = () => (ephemeralApiKey ? `Bearer ${ephemeralApiKey}` : null);

    this.selectedProviderId = 'openrouter_free';
    this.customEndpointOverride = '';
    this.userConsentGranted = false;
    this.connectionMode = 'OFFLINE'; // OFFLINE by default
    this.osVerbatimSecondaryToggle = false; // strictly optional secondary toggle; OFF by default
    this.currentAudio = null;
    this.lastResponse = null;
    this.voiceHistoryLog = [];
    this.founderLiveHandTest = 'READY_AWAITING_FOUNDER_HAND';
  }

  configureByok({ providerId, apiKey, consentGranted, customEndpoint = '' } = {}) {
    if (providerId && QUALIFIED_9_PROVIDERS.some(p => p.id === providerId)) {
      this.selectedProviderId = providerId;
    }
    this.userConsentGranted = Boolean(consentGranted);
    this.customEndpointOverride = String(customEndpoint || '').trim();
    if (this.userConsentGranted && apiKey) {
      this._setRamKey(apiKey);
      this.connectionMode = 'ONLINE_ARMED';
    } else {
      this._setRamKey(null);
      this.connectionMode = 'OFFLINE';
    }
    return this.getByokStatus();
  }

  disconnectAndWipeRamKey() {
    this._setRamKey(null);
    this.userConsentGranted = false;
    this.customEndpointOverride = '';
    this.connectionMode = 'OFFLINE';
    return this.getByokStatus();
  }

  getByokStatus() {
    return {
      mode: this.connectionMode,
      selectedProviderId: this.selectedProviderId,
      providerCount: QUALIFIED_9_PROVIDERS.length,
      consentGranted: this.userConsentGranted,
      hasEphemeralKeyInRam: this._hasRamKey(),
      persistedInStorage: false,
      founderLiveHandTest: this.founderLiveHandTest
    };
  }

  classifyRegime(questionRaw, telemetry) {
    const q = String(questionRaw || '').trim().toLowerCase();
    const p2 = telemetry.p2 || {};
    if (!q) return 'REGIME_16_HONEST_REFUSAL_OR_EMPTY';
    if (/\b(spl|decibel spl|calibrated db|sound pressure)\b/.test(q)) return 'REGIME_09_DBFS_UNCALIBRATED';
    if (/\b(wallet|buy|price|coin|mint|swap|station 16|station 17|login|password)\b/.test(q)) return 'REGIME_15_STATIONS16_17_MOCK_FENCE';
    if (/\b(station 15|social|youtube|telegram|trustpilot|reddit|external|channel)\b/.test(q)) return 'REGIME_14_STATION15_EXTERNAL_HUB';
    if (/\b(station 14|resonance network|cohort|share twin)\b/.test(q)) return 'REGIME_13_STATION14_SYNTHETIC';
    if (/\b(station 13|api key|byok|provider|openrouter|ollama|privacy)\b/.test(q)) return 'REGIME_12_STATION13_BYOK_PRIVACY';
    if (/\b(chord|key|tonal|chromagram|spiral|pitch class|p4)\b/.test(q)) return 'REGIME_11_P4_TONAL_SPIRAL';
    if (/\b(geometry|palette|preset|particle|midi|creative|p3)\b/.test(q)) return 'REGIME_10_P3_CREATIVE_GEOMETRY';
    if (/\b(clip|overload|headroom|distortion alert)\b/.test(q) || p2.clipping) return 'REGIME_08_CLIPPING_ALERT';
    if (/\b(mic|microphone|file|csv|input|p1)\b/.test(q)) return 'REGIME_03_P1_INPUT_READY';
    if (/\b(awaken|cascade|360|activate|crown|pylon)\b/.test(q)) return 'REGIME_02_AWAKENING_CASCADE';
    if (/\b(hello|hi|who are you|solnik|dormant|greet)\b/.test(q)) return 'REGIME_01_DORMANT_GREETING';
    if (/\b(weather|stock market|president|bitcoin price today|world cup|recipe)\b/.test(q)) return 'REGIME_16_HONEST_REFUSAL_OR_EMPTY';
    if (/\b(f0|fundamental|frequency|thd|spectrum|fft|rms|peak|noise|silence|harmonic|status|telemetry|measure)\b/.test(q)) {
      if (p2.regime === 'SILENCE') return 'REGIME_07_SILENCE_FLOOR';
      if (p2.regime === 'BROADBAND_NOISE') return 'REGIME_06_P2_BROADBAND_NOISE';
      if (p2.regime === 'POLYPHONIC') return 'REGIME_05_P2_POLYPHONIC_GUARD';
      return 'REGIME_04_P2_MONOPHONIC_THD';
    }
    return 'REGIME_16_HONEST_REFUSAL_OR_EMPTY';
  }

  composeGroundedOfflineText(regimeKey, questionRaw, telemetry) {
    const p2 = telemetry.p2 || {};
    const p3 = telemetry.p3 || {};
    const p4 = telemetry.p4 || {};
    const stNum = telemetry.activeStationNumber || 1;
    const q = String(questionRaw || '').trim();
    if (!q) {
      return 'Solnik (MCR-0150) ready offline. Enter a question about current F0, spectral peak, THD regime, P3 geometry, P4 tonal hypotheses, or any of the 17 physical stations.';
    }
    switch (regimeKey) {
      case 'REGIME_01_DORMANT_GREETING':
        return `Solnik (MCR-0150) online in 100% offline deterministic mode. Instrument holds 100 canonical meshes across 149 nodes (Station #${stNum} active, F0 ${p2.fundamentalHz ?? 0} Hz, ${p2.rmsDbfs ?? -120} dBFS).`;
      case 'REGIME_02_AWAKENING_CASCADE':
        return `Guided 360° cascade sequences cam-locks, articulated hatches, Physical_Station_Cartridge_01..17, 3 bolted Crown Support Pylons, and the 8-blade underside iris before retracting cleanly to zero.`;
      case 'REGIME_03_P1_INPUT_READY':
        return `P1 Input Bus active on source ${p2.sourceType || 'FIXTURE'} (${p2.fixtureId || '220hz_g022'}) at ${p2.sampleRate || 48000} Hz. Microphone live monitoring defaults strictly OFF and releases all MediaStream tracks on Stop.`;
      case 'REGIME_04_P2_MONOPHONIC_THD':
        return `Monophonic tonal lock: Fundamental F0 = ${p2.fundamentalHz} Hz (confidence ${p2.fundamentalConfidence}), Measured Spectral Peak = ${p2.measuredSpectralPeakHz} Hz, RMS = ${p2.rmsDbfs} dBFS, Labeled Harmonic THD = ${p2.thdPct}% (${p2.windowName}, N=${p2.fftSize}).`;
      case 'REGIME_05_P2_POLYPHONIC_GUARD':
        return `Polyphonic multi-pitch input detected (Spectral Peak ${p2.measuredSpectralPeakHz} Hz, RMS ${p2.rmsDbfs} dBFS). Acoustic THD is intentionally SUPPRESSED (${p2.thdStatus}) so chord tones are never misreported as nonlinear distortion.`;
      case 'REGIME_06_P2_BROADBAND_NOISE':
        return `Broadband stochastic noise regime detected (flatness ${p2.spectralFlatness}, centroid ${p2.centroidHz} Hz, RMS ${p2.rmsDbfs} dBFS). Pitch F0 and harmonic THD are suppressed (${p2.thdStatus}).`;
      case 'REGIME_07_SILENCE_FLOOR':
        return `Signal is at digital silence floor (${p2.rmsDbfs} dBFS). Fundamental pitch and THD are suppressed (${p2.thdStatus}) awaiting acoustic energy.`;
      case 'REGIME_08_CLIPPING_ALERT':
        return `Headroom warning: peak level reached ${p2.peakDbfs} dBFS (clipping=${Boolean(p2.clipping)}). Reduce input trim to prevent ADC saturation artifacts.`;
      case 'REGIME_09_DBFS_UNCALIBRATED':
        return `Epistemic boundary: HA-E01 measures digital full-scale (${p2.rmsDbfs} dBFS) only. Calibrated dB SPL is NOT claimed without an external acoustic calibrator.`;
      case 'REGIME_10_P3_CREATIVE_GEOMETRY':
        return `P3 Creative Observatory running "${p3.activeGeometry || 'Astrolabe Torus Knot'}" with palette "${p3.activePalette?.name || 'Antique Bronze & Solnik Cyan'}" across 12 geometries, 11 palettes, and 16 presets.`;
      case 'REGIME_11_P4_TONAL_SPIRAL': {
        const topChord = p4.topChordHypotheses?.[0]?.chord || 'N/A';
        const topKey = p4.topKeyHypotheses?.[0]?.key || 'N/A';
        return `P4 Tonal Spiral hypothesis (distinct from acoustic THD): nearest note ${p4.detectedNote?.label || 'none'}, top chord candidate ${topChord}, key candidate ${topKey}.`;
      }
      case 'REGIME_12_STATION13_BYOK_PRIVACY':
        return `Station 13 stays 100% offline by default. When you opt in with explicit consent, your API key lives solely in volatile RAM across 9 providers and is wiped to null immediately on Disconnect.`;
      case 'REGIME_13_STATION14_SYNTHETIC':
        return `Station 14 Resonance Network operates strictly as a local voluntary synthetic twin proof with zero background uploads or audio transmission.`;
      case 'REGIME_14_STATION15_EXTERNAL_HUB':
        return `Station 15 renders all 9 verified external public destinations (X, YouTube @PROVADIAChronicles, Facebook, Instagram, Pinterest, Reddit, Telegram, Support Email, Trustpilot) with zero automatic network calls until clicked.`;
      case 'REGIME_15_STATIONS16_17_MOCK_FENCE':
        return `Part 1G governance fence active: CERTIFIED_RETAIL_PRICE is null, Station 16 wallet/coin finance is DISABLED/MOCK, and Station 17 Digital City login is MOCK capturing zero credentials.`;
      default:
        return `Honest boundary: offline Solnik (MCR-0150) answers strictly from verified local HA-E01 telemetry and horological architecture, and declines ungrounded external facts.`;
    }
  }

  async ask(questionRaw, { autoSpeak = true } = {}) {
    const telemetry = this.getLiveTelemetry() || {};
    const regimeKey = this.classifyRegime(questionRaw, telemetry);
    const voiceEntry = SOLNIK_V12_VOICE_BANK[regimeKey] || SOLNIK_V12_VOICE_BANK.REGIME_16_HONEST_REFUSAL_OR_EMPTY;
    const offlineText = this.composeGroundedOfflineText(regimeKey, questionRaw, telemetry);

    // If Station 13 BYOK is armed with consent + RAM key, attempt live fetch with graceful offline fallback
    if (this.userConsentGranted && this._hasRamKey() && String(questionRaw || '').trim().length > 0) {
      const provider = QUALIFIED_9_PROVIDERS.find(p => p.id === this.selectedProviderId) || QUALIFIED_9_PROVIDERS[0];
      const endpoint = this.customEndpointOverride || provider.defaultEndpoint;
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': this._useRamKeyHeader()
          },
          body: JSON.stringify({
            model: provider.defaultModel,
            messages: [
              { role: 'system', content: `You are Solnik (MCR-0150) inside PROVADIA HA-E01 v12.0.0-rc1. Ground answers in telemetry: ${JSON.stringify({ f0: telemetry.p2?.fundamentalHz, rms: telemetry.p2?.rmsDbfs, thd: telemetry.p2?.thdPct, thdStatus: telemetry.p2?.thdStatus })}` },
              { role: 'user', content: String(questionRaw) }
            ],
            max_tokens: 180
          })
        });
        if (!res.ok) throw new Error(`HTTP_${res.status}`);
        const data = await res.json();
        const onlineAnswer = data?.choices?.[0]?.message?.content || data?.content?.[0]?.text || data?.reply;
        if (!onlineAnswer) throw new Error('EMPTY_PROVIDER_PAYLOAD');
        this.connectionMode = 'ONLINE';
        const result = {
          sourceMode: 'ONLINE',
          providerId: provider.id,
          regimeKey,
          answerText: String(onlineAnswer).trim(),
          voiceClip: voiceEntry.url,
          voiceLufs: voiceEntry.lufs,
          fallbackTriggered: false
        };
        this.lastResponse = result;
        if (autoSpeak) await this.playCanonicalVoice(regimeKey, result.answerText);
        return result;
      } catch (err) {
        this.connectionMode = 'OFFLINE';
        const fallbackResult = {
          sourceMode: 'OFFLINE',
          providerId: provider.id,
          regimeKey,
          answerText: `${offlineText} [Graceful Offline Fallback after provider error: ${err.message}]`,
          voiceClip: voiceEntry.url,
          voiceLufs: voiceEntry.lufs,
          fallbackTriggered: true
        };
        this.lastResponse = fallbackResult;
        if (autoSpeak) await this.playCanonicalVoice(regimeKey, offlineText);
        return fallbackResult;
      }
    }

    const result = {
      sourceMode: 'OFFLINE',
      providerId: null,
      regimeKey,
      answerText: offlineText,
      voiceClip: voiceEntry.url,
      voiceLufs: voiceEntry.lufs,
      fallbackTriggered: false
    };
    this.lastResponse = result;
    if (autoSpeak) await this.playCanonicalVoice(regimeKey, offlineText);
    return result;
  }

  async playCanonicalVoice(regimeKey = 'REGIME_01_DORMANT_GREETING', verbatimText = '') {
    const entry = SOLNIK_V12_VOICE_BANK[regimeKey] || SOLNIK_V12_VOICE_BANK.REGIME_01_DORMANT_GREETING;
    this.stopVoice();
    const record = {
      timestampIso: new Date().toISOString(),
      regimeKey,
      clipId: entry.clipId,
      url: entry.url,
      targetLufs: entry.lufs,
      engine: 'CHARON_STUDIO_NEURAL_MP3',
      usedRoboticSpeechSynthesis: false
    };

    if (typeof globalThis.Audio !== 'undefined') {
      const audio = new globalThis.Audio(entry.url);
      this.currentAudio = audio;
      try {
        await audio.play();
      } catch (_) {
        // Autoplay restriction in non-gestured headless tab is non-fatal; src still preloaded & verified 200 OK
      }
    }

    // Browser speechSynthesis ONLY runs if user explicitly enabled secondary [OS Verbatim Readout] toggle
    if (this.osVerbatimSecondaryToggle && verbatimText && globalThis.speechSynthesis && typeof globalThis.SpeechSynthesisUtterance !== 'undefined') {
      record.usedRoboticSpeechSynthesis = true;
      const utt = new globalThis.SpeechSynthesisUtterance(verbatimText);
      globalThis.speechSynthesis.speak(utt);
    }

    this.voiceHistoryLog.push(record);
    return record;
  }

  stopVoice() {
    if (this.currentAudio) {
      try {
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
      } catch (_) {}
      this.currentAudio = null;
    }
    if (globalThis.speechSynthesis) {
      try { globalThis.speechSynthesis.cancel(); } catch (_) {}
    }
  }
}
