/**
 * PROVADIA v41.0.0-rc1 — SHARED CIVILIZATION ORGANISM BUS
 * ============================================================================
 * Deterministic typed state & fixed-timestep (1/60s) simulation decoupled from
 * render FPS, connecting IA-21 Living Canvas, Canonical MCR-0150 Solnik, and
 * Harmonic Atlas (HA-E01) validated instrument readbacks.
 *
 * EXPLICIT AUTHORITY BOUNDARY:
 *   UI / local simulation state is NEVER authoritative for Chain 777111,
 *   Solana, Wallet, Living Mint, or any financial / on-chain state.
 *   Zero secrets · Zero network calls · Zero external dependencies.
 */

export const FIXED_DT = 1 / 60;
export const MAX_SUBSTEPS = 10;

export const VALID_TIME_OF_DAY = Object.freeze(['DAYLIGHT', 'SUNSET', 'NIGHT']);
export const VALID_WEATHER = Object.freeze(['CLEAR', 'BREEZE', 'MIST', 'STORM']);
export const VALID_SOLNIK_MOODS = Object.freeze([
  'CALM', 'WELCOMING', 'LISTENING', 'THINKING', 'SPEAKING', 'POINTING', 'DELIGHTED', 'UNCERTAIN', 'QUIET',
]);

export const FORBIDDEN_AUTHORITY_KEYS = Object.freeze(new Set([
  'chainId', 'prvBalance', 'pmusdBalance', 'solanaQuote', 'solanaMint',
  'walletSignature', 'privateKey', 'seedPhrase', 'mintPayment', 'txHash', 'dexPoolReserves',
]));

export const AUTHORITY_BOUNDARY = Object.freeze({
  scope: 'LOCAL_VISUAL_AND_CAUSAL_SIMULATION_ONLY',
  isAuthoritativeForChainOrFinance: false,
  forbiddenDomains: ['CHAIN_777111', 'SOLANA_MAINNET', 'NON_CUSTODIAL_WALLETS', 'LIVING_MINT_BILLING'],
});

const LIGHTMAP_BY_TOD = Object.freeze({ DAYLIGHT: 1.15, SUNSET: 0.85, NIGHT: 0.28 });
const SUN_ELEV_BY_TOD = Object.freeze({ DAYLIGHT: 54, SUNSET: 11, NIGHT: -18 });

function clamp(v, lo, hi) {
  const n = Number(v);
  if (!Number.isFinite(n)) return lo;
  return Math.max(lo, Math.min(hi, n));
}

function round4(v) {
  return Math.round(v * 10000) / 10000;
}

function deepCloneFreeze(obj) {
  return Object.freeze(JSON.parse(JSON.stringify(obj)));
}

function createInitialState() {
  return {
    tick: 0,
    simTime: 0,
    timeOfDay: 'DAYLIGHT',
    lightMapIntensity: LIGHTMAP_BY_TOD.DAYLIGHT,
    sunElevationDeg: SUN_ELEV_BY_TOD.DAYLIGHT,
    wind: { speed: 1.8, dirX: 0.85, dirZ: 0.5268, gust: 0, effectiveSpeed: 1.8 },
    water: { waveAmp: 0.14, current: 0.32 },
    weather: { condition: 'CLEAR', precipitation: 0 },
    ecological: { poppySway: 0.22, birdsActive: true },
    energyConduit: { resonanceHz: 432, intensity: 0.35, crystalResonance: 0.35 },
    lamps: { autoOn: false, brightness: 0 },
    instruments: {
      activeStation: 'S01',
      cascadeGain: 0.5,
      fftPeakHz: 432,
      validatedReadback: false,
      lastValidatedAtTick: null,
      lastRequestEpoch: 0,
    },
    solnik: {
      mood: 'CALM',
      energyColor: '#f5c76b',
      gazeTarget: 'VISITOR',
    },
    accessibility: {
      reducedMotion: false,
      quietMode: false,
    },
    authorityBoundary: { ...AUTHORITY_BOUNDARY },
  };
}

export class CivilizationOrganismBus {
  constructor(initialOverrides = {}) {
    this._state = createInitialState();
    this._accumulator = 0;
    this._listeners = new Set();
    this._disposed = false;
    this._eventLog = [];
    if (initialOverrides && typeof initialOverrides === 'object') {
      if (initialOverrides.timeOfDay) this.setTimeOfDay(initialOverrides.timeOfDay);
      if (initialOverrides.wind) this.setWind(initialOverrides.wind);
      if (initialOverrides.weather) this.setWeather(initialOverrides.weather);
      if (initialOverrides.accessibility) this.setAccessibility(initialOverrides.accessibility);
    }
    this._recomputeDerived();
  }

  _assertNotDisposed() {
    if (this._disposed) throw new Error('ERR_BUS_DISPOSED');
  }

  _assertAuthorityBoundary(payload) {
    if (!payload || typeof payload !== 'object') return;
    for (const k of Object.keys(payload)) {
      if (FORBIDDEN_AUTHORITY_KEYS.has(k)) {
        throw new Error(`ERR_NON_AUTHORITATIVE_BOUNDARY_VIOLATION: key "${k}" is forbidden on CivilizationOrganismBus`);
      }
    }
  }

  _recomputeDerived() {
    const s = this._state;
    const quietOrReduced = Boolean(s.accessibility.reducedMotion || s.accessibility.quietMode);

    // 1. Lighting & Lamps causal rule: timeOfDay -> lightMapIntensity + lamps.autoOn
    s.lightMapIntensity = LIGHTMAP_BY_TOD[s.timeOfDay];
    s.sunElevationDeg = SUN_ELEV_BY_TOD[s.timeOfDay];
    if (s.timeOfDay === 'NIGHT') {
      s.lamps.autoOn = true;
      s.lamps.brightness = 1.0;
    } else if (s.timeOfDay === 'SUNSET') {
      s.lamps.autoOn = true;
      s.lamps.brightness = 0.55;
    } else {
      s.lamps.autoOn = false;
      s.lamps.brightness = 0;
    }

    // 2. Wind deterministic gust + causal effects on Water & Poppies
    const rawGust = quietOrReduced
      ? 0
      : Math.sin(s.simTime * 0.7) * 0.35 + Math.sin(s.simTime * 1.9) * 0.15;
    s.wind.gust = round4(Math.max(0, rawGust) * (s.weather.condition === 'STORM' ? 2.2 : 1.0));
    s.wind.effectiveSpeed = round4(quietOrReduced ? Math.min(s.wind.speed, 0.25) : Math.max(0, s.wind.speed + s.wind.gust));

    const weatherWaveBoost = s.weather.condition === 'STORM' ? 0.22 : (s.weather.condition === 'BREEZE' ? 0.08 : 0);
    s.water.waveAmp = round4(quietOrReduced ? 0.02 : clamp(0.05 + s.wind.effectiveSpeed * 0.06 + weatherWaveBoost, 0.02, 0.95));
    s.water.current = round4(quietOrReduced ? 0.05 : clamp(0.15 + s.wind.effectiveSpeed * 0.1, 0.05, 1.5));

    // 3. Ecological causal rule: wind + weather + timeOfDay + reducedMotion -> poppySway & birdsActive
    s.ecological.poppySway = round4(quietOrReduced ? 0 : clamp(s.wind.effectiveSpeed * 0.14, 0, 1.0));
    s.ecological.birdsActive = !quietOrReduced && s.timeOfDay !== 'NIGHT' && s.weather.condition !== 'STORM';

    // 4. Instrument -> Energy Conduit -> Crystal Resonance causal chain
    const baseHz = clamp(s.instruments.fftPeakHz, 60, 2000);
    const gain = clamp(s.instruments.cascadeGain, 0, 1);
    const validatedBoost = s.instruments.validatedReadback ? 0.25 : 0;
    s.energyConduit.resonanceHz = round4(baseHz);
    s.energyConduit.intensity = round4(clamp(0.15 + gain * 0.6 + validatedBoost, 0.1, 1.0));
    const harmonicPulse = quietOrReduced ? 1.0 : (0.92 + 0.08 * Math.sin(s.simTime * (baseHz / 120)));
    s.energyConduit.crystalResonance = round4(clamp(s.energyConduit.intensity * harmonicPulse, 0.05, 1.0));

    // 5. Solnik quiet-mode coupling
    if (s.accessibility.quietMode && s.solnik.mood !== 'QUIET') {
      s.solnik.mood = 'QUIET';
    }
  }

  _emit(type, detail) {
    const entry = { tick: this._state.tick, simTime: this._state.simTime, type, detail };
    this._eventLog.push(entry);
    if (this._eventLog.length > 200) this._eventLog.shift();
    const snap = this.getSnapshot();
    for (const fn of this._listeners) {
      try { fn(snap, entry); } catch (_) {}
    }
  }

  setTimeOfDay(tod) {
    this._assertNotDisposed();
    const clean = String(tod || '').toUpperCase();
    if (!VALID_TIME_OF_DAY.includes(clean)) {
      throw new Error(`ERR_INVALID_TIME_OF_DAY: ${tod}`);
    }
    this._state.timeOfDay = clean;
    this._recomputeDerived();
    this._emit('TIME_OF_DAY_CHANGED', { timeOfDay: clean, lampsAutoOn: this._state.lamps.autoOn });
    return this.getSnapshot();
  }

  setWind({ speed, dirX, dirZ } = {}) {
    this._assertNotDisposed();
    if (speed !== undefined) this._state.wind.speed = round4(clamp(speed, 0, 20));
    if (dirX !== undefined || dirZ !== undefined) {
      const dx = Number.isFinite(Number(dirX)) ? Number(dirX) : this._state.wind.dirX;
      const dz = Number.isFinite(Number(dirZ)) ? Number(dirZ) : this._state.wind.dirZ;
      const len = Math.hypot(dx, dz) || 1;
      this._state.wind.dirX = round4(dx / len);
      this._state.wind.dirZ = round4(dz / len);
    }
    this._recomputeDerived();
    this._emit('WIND_CHANGED', { speed: this._state.wind.speed, effectiveSpeed: this._state.wind.effectiveSpeed });
    return this.getSnapshot();
  }

  setWeather({ condition, precipitation } = {}) {
    this._assertNotDisposed();
    if (condition !== undefined) {
      const clean = String(condition).toUpperCase();
      if (!VALID_WEATHER.includes(clean)) throw new Error(`ERR_INVALID_WEATHER: ${condition}`);
      this._state.weather.condition = clean;
    }
    if (precipitation !== undefined) this._state.weather.precipitation = round4(clamp(precipitation, 0, 1));
    this._recomputeDerived();
    this._emit('WEATHER_CHANGED', { ...this._state.weather });
    return this.getSnapshot();
  }

  applyValidatedInstrumentReadback(readback) {
    this._assertNotDisposed();
    this._assertAuthorityBoundary(readback);
    if (!readback || readback.validatedReadback !== true) {
      return { ok: false, errorCode: 'ERR_UNVALIDATED_INSTRUMENT_READBACK', state: this.getSnapshot() };
    }
    const station = String(readback.activeStation || '').trim();
    const fftHz = Number(readback.fftPeakHz);
    const gain = Number(readback.cascadeGain);
    if (!station || !Number.isFinite(fftHz) || fftHz <= 0 || !Number.isFinite(gain)) {
      return { ok: false, errorCode: 'ERR_INVALID_INSTRUMENT_METRICS', state: this.getSnapshot() };
    }
    this._state.instruments = {
      activeStation: station,
      cascadeGain: round4(clamp(gain, 0, 1)),
      fftPeakHz: round4(clamp(fftHz, 60, 2000)),
      validatedReadback: true,
      lastValidatedAtTick: this._state.tick,
      lastRequestEpoch: Number(readback.requestEpoch) || (this._state.instruments.lastRequestEpoch + 1),
    };
    this._recomputeDerived();
    this._emit('INSTRUMENT_READBACK_APPLIED', {
      activeStation: station,
      resonanceHz: this._state.energyConduit.resonanceHz,
      crystalResonance: this._state.energyConduit.crystalResonance,
    });
    return { ok: true, errorCode: null, state: this.getSnapshot() };
  }

  setSolnikState({ mood, energyColor, gazeTarget } = {}) {
    this._assertNotDisposed();
    if (mood !== undefined) {
      const m = String(mood).toUpperCase();
      if (!VALID_SOLNIK_MOODS.includes(m)) throw new Error(`ERR_INVALID_SOLNIK_MOOD: ${mood}`);
      this._state.solnik.mood = m;
    }
    if (energyColor !== undefined) {
      if (!/^#[0-9a-fA-F]{6}$/.test(String(energyColor))) throw new Error(`ERR_INVALID_ENERGY_COLOR: ${energyColor}`);
      this._state.solnik.energyColor = String(energyColor).toLowerCase();
    }
    if (gazeTarget !== undefined) {
      this._state.solnik.gazeTarget = String(gazeTarget).slice(0, 64);
    }
    this._recomputeDerived();
    this._emit('SOLNIK_STATE_CHANGED', { ...this._state.solnik });
    return this.getSnapshot();
  }

  setAccessibility({ reducedMotion, quietMode } = {}) {
    this._assertNotDisposed();
    if (reducedMotion !== undefined) this._state.accessibility.reducedMotion = Boolean(reducedMotion);
    if (quietMode !== undefined) this._state.accessibility.quietMode = Boolean(quietMode);
    this._recomputeDerived();
    this._emit('ACCESSIBILITY_CHANGED', { ...this._state.accessibility });
    return this.getSnapshot();
  }

  dispatch(action) {
    this._assertNotDisposed();
    if (!action || typeof action !== 'object') throw new Error('ERR_INVALID_ACTION');
    this._assertAuthorityBoundary(action);
    this._assertAuthorityBoundary(action.payload);
    switch (action.type) {
      case 'SET_TIME_OF_DAY': return this.setTimeOfDay(action.payload?.timeOfDay);
      case 'SET_WIND': return this.setWind(action.payload);
      case 'SET_WEATHER': return this.setWeather(action.payload);
      case 'APPLY_INSTRUMENT_READBACK': return this.applyValidatedInstrumentReadback(action.payload);
      case 'SET_SOLNIK_STATE': return this.setSolnikState(action.payload);
      case 'SET_ACCESSIBILITY': return this.setAccessibility(action.payload);
      default: throw new Error(`ERR_UNKNOWN_BUS_ACTION: ${action.type}`);
    }
  }

  /**
   * Fixed-timestep (1/60s) simulation advance decoupled from render FPS.
   */
  step(dtSeconds) {
    this._assertNotDisposed();
    const dt = Math.max(0, Number(dtSeconds) || 0);
    this._accumulator += dt;
    let ticksAdvanced = 0;
    while (this._accumulator + 1e-12 >= FIXED_DT && ticksAdvanced < MAX_SUBSTEPS) {
      this._accumulator = Math.max(0, this._accumulator - FIXED_DT);
      this._state.tick += 1;
      this._state.simTime = round4(this._state.tick * FIXED_DT);
      this._recomputeDerived();
      ticksAdvanced += 1;
    }
    if (ticksAdvanced >= MAX_SUBSTEPS && this._accumulator > FIXED_DT) {
      this._accumulator = 0; // spiral-of-death guard
    }
    return {
      ticksAdvanced,
      simTime: this._state.simTime,
      alpha: round4(this._accumulator / FIXED_DT),
      state: this.getSnapshot(),
    };
  }

  getSnapshot() {
    return deepCloneFreeze(this._state);
  }

  getEventLog() {
    return deepCloneFreeze(this._eventLog);
  }

  subscribe(listener) {
    this._assertNotDisposed();
    if (typeof listener !== 'function') throw new Error('ERR_LISTENER_NOT_FUNCTION');
    this._listeners.add(listener);
    return () => this._listeners.delete(listener);
  }

  reset() {
    this._assertNotDisposed();
    this._state = createInitialState();
    this._accumulator = 0;
    this._recomputeDerived();
    this._emit('BUS_RESET', {});
    return this.getSnapshot();
  }

  dispose() {
    this._listeners.clear();
    this._eventLog.length = 0;
    this._disposed = true;
  }
}

export function createCivilizationOrganismBus(initialOverrides) {
  return new CivilizationOrganismBus(initialOverrides);
}
