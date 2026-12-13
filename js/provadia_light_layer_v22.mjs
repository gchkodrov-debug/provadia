/**
 * PROVADIA FILE 287 (v22.0.0-rc1) — THE LIGHT LAYER: GUARDIAN TIERMANAGER
 * ============================================================================
 * Pure ES Module · Zero external deps · $0.00 spend · Leaves FULL 100% byte-untouched!
 *
 * Implements Guardian File 281 Phase 2 + Phase 4 in full:
 *  - Tiers: 'FULL' | 'LIGHT' | 'FEATHER'
 *  - Auto-detection: Mobile default = LIGHT; Cellular / Save-Data floor = FEATHER;
 *    weak GPU / low RAM / reduced-motion -> LIGHT or FEATHER.
 *  - Frame-time monitor:
 *      * 1-second warmup discard (1000ms) after boot, tier switch, or tab resume
 *      * Rolling >= 60-frame true MEDIAN frame time (never raw mean)
 *      * 2 consecutive bad windows debounce before automatic stepDown()
 *      * visibilitychange pause (resets current window & warmup on resume)
 *      * NEVER auto-steps UP without explicit visitor tap (offers passive
 *        "Your machine is running well — try FULL?" banner instead!)
 *  - Render scaling:
 *      * FULL:    native DPR (<= 2.0), 2048px shadows ON (100% unchanged from v17.0)
 *      * LIGHT:   DPR <= 1.5, 512px shadows ON
 *      * FEATHER: DPR <= 1.0, shadows OFF, static poster on front door (preload="none")
 *  - Derived Asset URL Resolver:
 *      * Draco for once-loaded hero cylinder GLB
 *      * Meshopt for repeated rooms / home / agent GLBs
 *      * KTX2/Basis textures where supported
 *      * 720p (LIGHT) / 360p (FEATHER) MP4s + JPEG poster (FULL untouched!)
 *  - Persistent LIGHT MODE toggle button (entry + city, remembered per visitor in localStorage).
 */

export const TIERS = Object.freeze(['FULL', 'LIGHT', 'FEATHER']);
export const STORAGE_KEY_TIER = 'provadia.lightLayer.tier.v22';
export const WARMUP_MS = 1000;
export const WINDOW_MIN_FRAMES = 60;
export const BAD_WINDOWS_REQUIRED = 2;
export const GOOD_WINDOWS_FOR_OFFER = 3;

export const TIER_RENDER_CONFIGS = Object.freeze({
  FULL: Object.freeze({
    tier: 'FULL',
    maxDpr: 2.0,
    shadowsEnabled: true,
    shadowMapSize: 2048,
    particleScale: 1.0,
    videoMode: 'MASTER',
    videoPreload: 'auto',
    staticPosterOnly: false,
    useDerivedAssets: false,
  }),
  LIGHT: Object.freeze({
    tier: 'LIGHT',
    maxDpr: 1.5,
    shadowsEnabled: true,
    shadowMapSize: 512,
    particleScale: 0.55,
    videoMode: '720P',
    videoPreload: 'none',
    staticPosterOnly: false,
    useDerivedAssets: true,
  }),
  FEATHER: Object.freeze({
    tier: 'FEATHER',
    maxDpr: 1.0,
    shadowsEnabled: false,
    shadowMapSize: 0,
    particleScale: 0.2,
    videoMode: 'STATIC_POSTER',
    videoPreload: 'none',
    staticPosterOnly: true,
    useDerivedAssets: true,
  }),
});

/**
 * Pure statistical median helper (Guardian Phase 2 requires true median, not mean).
 */
export function computeMedian(values) {
  if (!Array.isArray(values) || values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) * 0.5;
}

function readQueryTierOverride() {
  if (typeof window === 'undefined') return null;
  try {
    const qs = new URLSearchParams(window.location.search);
    const t = (qs.get('tier') || qs.get('lightLayer') || '').trim().toUpperCase();
    if (TIERS.includes(t)) return t;
    if (qs.get('light') === '1' || qs.get('lightMode') === '1') return 'LIGHT';
    if (qs.get('feather') === '1') return 'FEATHER';
  } catch (_) {}
  return null;
}

function readStoredTier() {
  if (typeof window === 'undefined') return null;
  try {
    const v = String(window.localStorage.getItem(STORAGE_KEY_TIER) || '').trim().toUpperCase();
    return TIERS.includes(v) ? v : null;
  } catch (_) {
    return null;
  }
}

function writeStoredTier(tier) {
  if (typeof window === 'undefined') return;
  try {
    if (tier && TIERS.includes(tier)) {
      window.localStorage.setItem(STORAGE_KEY_TIER, tier);
    } else {
      window.localStorage.removeItem(STORAGE_KEY_TIER);
    }
  } catch (_) {}
}

function probeHardwareAndNetwork() {
  const nav = typeof navigator !== 'undefined' ? navigator : {};
  const conn = nav.connection || nav.mozConnection || nav.webkitConnection || null;
  const ua = String(nav.userAgent || '');
  const isMobileUa = /Android|iPhone|iPad|iPod|Mobile|webOS|BlackBerry/i.test(ua);
  const narrowViewport = typeof window !== 'undefined' && window.innerWidth <= 820;
  const isMobile = isMobileUa || narrowViewport;

  const effectiveType = String(conn?.effectiveType || '').toLowerCase();
  const saveData = Boolean(conn?.saveData);
  const downlinkMbps = typeof conn?.downlink === 'number' ? conn.downlink : null;
  const isCellularFloor =
    saveData ||
    effectiveType === 'slow-2g' ||
    effectiveType === '2g' ||
    effectiveType === '3g' ||
    (downlinkMbps !== null && downlinkMbps > 0 && downlinkMbps <= 1.8);

  const cores = Number(nav.hardwareConcurrency || 4);
  const deviceMemoryGb = Number(nav.deviceMemory || 4);
  const reducedMotion =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let renderer = 'UNKNOWN';
  let ktx2Supported = false;
  if (typeof document !== 'undefined') {
    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl2') || c.getContext('webgl');
      if (gl) {
        const dbg = gl.getExtension('WEBGL_debug_renderer_info');
        renderer = String((dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)) || 'WEBGL');
        ktx2Supported = Boolean(
          gl.getExtension('WEBGL_compressed_texture_astc') ||
          gl.getExtension('WEBGL_compressed_texture_etc') ||
          gl.getExtension('WEBGL_compressed_texture_s3tc')
        );
      }
    } catch (_) {}
  }

  const weakGpuRegex = /(swiftshader|llvmpipe|software|gt\s*730|gt\s*710|gt\s*610|intel\s*hd\s*(2000|3000|4000|500)|mali-4|adreno\s*3)/i;
  const isWeakGpu = weakGpuRegex.test(renderer);

  return {
    isMobile,
    isCellularFloor,
    saveData,
    effectiveType: effectiveType || 'unknown',
    downlinkMbps,
    cores,
    deviceMemoryGb,
    reducedMotion,
    renderer,
    isWeakGpu,
    ktx2Supported,
  };
}

let toggleStylesInjected = false;

function injectToggleStyles() {
  if (toggleStylesInjected || typeof document === 'undefined') return;
  toggleStylesInjected = true;
  const style = document.createElement('style');
  style.id = 'provadia-light-layer-v22-styles';
  style.textContent = `
    .prv-ll-dock {
      position: fixed;
      left: 14px;
      bottom: 14px;
      z-index: 9850;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 8px;
      font-family: ui-monospace, Consolas, 'Inter', sans-serif;
    }
    .prv-ll-btn {
      appearance: none;
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 6px 12px;
      border-radius: 999px;
      border: 1px solid rgba(226, 188, 107, 0.48);
      background: rgba(6, 12, 22, 0.88);
      color: #f8dea0;
      font-family: inherit;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      cursor: pointer;
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.55);
      transition: border-color 160ms ease, color 160ms ease, box-shadow 160ms ease;
    }
    .prv-ll-btn:hover {
      border-color: #54ecff;
      color: #54ecff;
      box-shadow: 0 0 18px rgba(84, 236, 255, 0.28);
    }
    .prv-ll-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #5ceab8;
      box-shadow: 0 0 8px currentColor;
    }
    .prv-ll-btn[data-tier="LIGHT"] .prv-ll-dot { background: #54ecff; }
    .prv-ll-btn[data-tier="FEATHER"] .prv-ll-dot { background: #f0c975; }
    .prv-ll-offer {
      display: none;
      align-items: center;
      gap: 8px;
      padding: 7px 12px;
      border-radius: 10px;
      border: 1px solid rgba(84, 236, 255, 0.48);
      background: rgba(6, 16, 28, 0.94);
      color: #dff8ff;
      font-size: 11px;
      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.62);
    }
    .prv-ll-offer.is-visible { display: inline-flex; }
    .prv-ll-offer-btn {
      appearance: none;
      border: 1px solid #f0c975;
      background: rgba(88, 64, 24, 0.85);
      color: #fff2cc;
      border-radius: 6px;
      padding: 3px 8px;
      font-size: 10px;
      font-weight: 800;
      cursor: pointer;
    }
    .prv-ll-offer-dismiss {
      appearance: none;
      border: none;
      background: transparent;
      color: #8cb2cf;
      font-size: 12px;
      cursor: pointer;
      padding: 0 4px;
    }
  `;
  document.head.appendChild(style);
}

/**
 * Guardian File 281 Phase 2 + Phase 4 TierManager.
 */
export class TierManager {
  constructor(opts = {}) {
    this.listeners = new Set();
    this.probe = probeHardwareAndNetwork();
    this.override = null;
    this.currentTier = 'FULL';
    this.stepDownHistory = [];
    this.offerTryFullVisible = false;
    this.offerDismissed = false;
    this.manifest = null;

    // Frame monitor state
    this._rafId = null;
    this._lastFrameTs = null;
    this._warmupUntilTs = 0;
    this._windowFramesMs = [];
    this._consecutiveBadWindows = 0;
    this._consecutiveGoodWindows = 0;
    this._lastMedianFrameMs = null;
    this._lastMedianFps = null;
    this._pausedByVisibility = false;
    this._dockEl = null;

    this._onVisibilityChange = () => {
      if (typeof document === 'undefined') return;
      if (document.hidden) {
        this._pausedByVisibility = true;
        this._lastFrameTs = null;
        this._windowFramesMs = [];
      } else {
        this._pausedByVisibility = false;
        this._resetWarmup();
      }
    };

    this.detect();
    if (opts.autoMountToggle && typeof document !== 'undefined') {
      this.mountLightModeToggle();
    }
    if (opts.autoMonitor !== false && typeof window !== 'undefined') {
      this.startFrameMonitor();
    }
  }

  /**
   * Detects initial tier following exact Guardian Phase 2 precedence:
   *  1. URL query override (?tier=full|light|feather)
   *  2. Saved visitor preference in localStorage
   *  3. Cellular / Save-Data floor -> FEATHER
   *  4. Weak GPU or very low RAM (<= 2 GB) or reduced-motion -> FEATHER
   *  5. Mobile viewport/UA or modest RAM (<= 4 GB) -> LIGHT
   *  6. Capable desktop -> FULL
   */
  detect() {
    this.probe = probeHardwareAndNetwork();
    const queryTier = readQueryTierOverride();
    const storedTier = readStoredTier();

    if (queryTier) {
      this.override = queryTier;
      this.currentTier = queryTier;
    } else if (storedTier) {
      this.override = storedTier;
      this.currentTier = storedTier;
    } else if (this.probe.isCellularFloor) {
      this.currentTier = 'FEATHER';
    } else if (this.probe.isWeakGpu || this.probe.deviceMemoryGb <= 2 || this.probe.reducedMotion) {
      this.currentTier = 'FEATHER';
    } else if (this.probe.isMobile || this.probe.deviceMemoryGb <= 4 || this.probe.cores <= 4) {
      this.currentTier = 'LIGHT';
    } else {
      this.currentTier = 'FULL';
    }

    this._syncDocumentAttributes();
    return this.currentTier;
  }

  _syncDocumentAttributes() {
    if (typeof document === 'undefined') return;
    document.documentElement.dataset.provadiaTier = this.currentTier;
    if (document.body) {
      document.body.dataset.provadiaTier = this.currentTier;
    }
    this._syncToggleUI();
  }

  _resetWarmup() {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    this._warmupUntilTs = now + WARMUP_MS;
    this._lastFrameTs = null;
    this._windowFramesMs = [];
    this._consecutiveBadWindows = 0;
  }

  subscribe(fn) {
    if (typeof fn !== 'function') return () => {};
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  _emit(reason = 'change') {
    const snapshot = this.getAuditState();
    for (const fn of this.listeners) {
      try { fn(snapshot, reason); } catch (_) {}
    }
  }

  /**
   * Explicit visitor tier selection (the ONLY way to step UP!).
   */
  setTier(tier, { persist = true, reason = 'USER_OVERRIDE' } = {}) {
    const next = String(tier || '').toUpperCase();
    if (!TIERS.includes(next)) return this.currentTier;
    this.override = next;
    this.currentTier = next;
    this.offerTryFullVisible = false;
    if (persist) writeStoredTier(next);
    this._resetWarmup();
    this._syncDocumentAttributes();
    this._emit(reason);
    return this.currentTier;
  }

  /**
   * Automatic one-way stepDown() on sustained poor median frame times.
   * NEVER steps up!
   */
  stepDown(reason = 'SUSTAINED_FRAME_TIME') {
    const prev = this.currentTier;
    if (prev === 'FULL') {
      this.currentTier = 'LIGHT';
    } else if (prev === 'LIGHT') {
      this.currentTier = 'FEATHER';
    } else {
      return this.currentTier; // Already at FEATHER floor
    }

    this.stepDownHistory.push({
      from: prev,
      to: this.currentTier,
      reason,
      medianFrameMs: this._lastMedianFrameMs,
      atUtc: new Date().toISOString(),
    });
    this._resetWarmup();
    this._syncDocumentAttributes();
    this._emit(`STEP_DOWN:${prev}->${this.currentTier}`);
    return this.currentTier;
  }

  getRenderConfig() {
    return TIER_RENDER_CONFIGS[this.currentTier] || TIER_RENDER_CONFIGS.FULL;
  }

  /**
   * Applies tier render scaling to a Three.js WebGLRenderer and optional shadow lights.
   */
  applyToRenderer(renderer, shadowLights = []) {
    if (!renderer) return this.getRenderConfig();
    const cfg = this.getRenderConfig();
    const nativeDpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    const targetDpr = Math.min(nativeDpr, cfg.maxDpr);
    if (typeof renderer.setPixelRatio === 'function') {
      renderer.setPixelRatio(targetDpr);
    }
    if (renderer.shadowMap) {
      renderer.shadowMap.enabled = cfg.shadowsEnabled;
    }
    for (const light of shadowLights || []) {
      if (light) {
        light.castShadow = cfg.shadowsEnabled;
        if (cfg.shadowsEnabled && light.shadow?.mapSize) {
          light.shadow.mapSize.set(cfg.shadowMapSize, cfg.shadowMapSize);
        }
      }
    }
    return cfg;
  }

  /**
   * Applies Guardian Phase 4 front-door video & poster policy:
   *  - FULL:    leaves master video 100% untouched.
   *  - LIGHT:   sets poster + preload="none", upgrades src to 720p derived MP4.
   *  - FEATHER: sets static JPEG poster ONLY, pauses video & strips heavy MP4 download!
   */
  applyToFrontDoorVideo(videoEl, {
    masterUrl = '/assets/main_page_bg_rings.mp4',
    posterUrl = '/assets/tiers/poster/main_page_bg_rings.jpg',
  } = {}) {
    if (!videoEl) return null;
    const cfg = this.getRenderConfig();
    videoEl.setAttribute('poster', posterUrl);

    if (cfg.tier === 'FULL') {
      videoEl.dataset.featherPosterOnly = 'false';
      videoEl.setAttribute('preload', 'auto');
      videoEl.setAttribute('autoplay', '');
      if (videoEl.getAttribute('src') !== masterUrl) {
        videoEl.setAttribute('src', masterUrl);
        try { videoEl.load(); } catch (_) {}
      }
      try { const p = videoEl.play(); if (p && typeof p.catch === 'function') p.catch(() => {}); } catch (_) {}
      return { tier: 'FULL', mode: 'MASTER_UNTOUCHED', src: masterUrl, poster: posterUrl };
    }

    videoEl.setAttribute('preload', 'none');

    if (cfg.staticPosterOnly) {
      // FEATHER: static poster only — zero heavy MP4 download on cellular / weak PC!
      try { videoEl.pause(); } catch (_) {}
      videoEl.removeAttribute('autoplay');
      videoEl.dataset.featherPosterOnly = 'true';
      videoEl.removeAttribute('src');
      try { videoEl.load(); } catch (_) {}
      return { tier: 'FEATHER', mode: 'STATIC_POSTER_ONLY', poster: posterUrl };
    }

    // LIGHT: lightweight 720p derived MP4 with automatic master fallback if not yet staged
    const derived720 = this.resolveAssetUrl(masterUrl, 'video');
    videoEl.dataset.featherPosterOnly = 'false';
    videoEl.setAttribute('autoplay', '');
    videoEl.onerror = () => {
      if (videoEl.getAttribute('src') !== masterUrl) {
        videoEl.setAttribute('src', masterUrl);
      }
    };
    if (videoEl.getAttribute('src') !== derived720) {
      videoEl.setAttribute('src', derived720);
      try { videoEl.load(); } catch (_) {}
    }
    try { const p = videoEl.play(); if (p && typeof p.catch === 'function') p.catch(() => {}); } catch (_) {}
    return { tier: 'LIGHT', mode: 'DERIVED_720P', src: derived720, poster: posterUrl };
  }

  async loadManifest(manifestUrl = '/assets/tiers/light_layer_manifest_v22.json') {
    if (typeof fetch !== 'function') return null;
    try {
      const res = await fetch(manifestUrl, { cache: 'no-cache' });
      if (res.ok) {
        this.manifest = await res.json();
        return this.manifest;
      }
    } catch (_) {}
    return null;
  }

  /**
   * Derived URL resolver — leaves FULL 100% byte-untouched!
   * Matches exact parallel directories built by build_light_layer_derived_assets_v22.mjs:
   *  - /models/<subRel>  -> /models/tiers/{light|feather}/<subRel> (Draco+KTX2 for cylinder; Meshopt+KTX2 for rooms/home/agents)
   *  - /assets/<name>.mp4 -> /assets/tiers/{light|feather}/<name>.mp4 (720p LIGHT / 360p FEATHER)
   *  - NEVER redirects /mint/ assets!
   */
  resolveAssetUrl(masterUrl, kind = 'glb') {
    if (!masterUrl || this.currentTier === 'FULL') return masterUrl;
    const clean = String(masterUrl).trim();
    if (/^\/?mint(\/|$)/i.test(clean) || /\/tiers\//i.test(clean)) return masterUrl;
    const tierDir = this.currentTier === 'FEATHER' ? 'feather' : 'light';
    const normKey = clean.startsWith('/') ? clean : `/${clean.replace(/^\.\//, '')}`;
    if (this.manifest) {
      const mEntry = this.manifest.models?.[normKey] || this.manifest.videos?.[normKey];
      if (mEntry && mEntry[tierDir]) return mEntry[tierDir];
    }

    if (normKey.toLowerCase().endsWith('.glb') || kind === 'cylinder' || kind === 'room' || kind === 'glb') {
      const subRel = normKey.replace(/^\/?models\//i, '').replace(/^\/+/, '');
      return `/models/tiers/${tierDir}/${subRel}`;
    }
    if (normKey.toLowerCase().endsWith('.mp4') || kind === 'video') {
      const file = normKey.split('/').pop() || '';
      return `/assets/tiers/${tierDir}/${file}`;
    }
    return masterUrl;
  }

  /**
   * Attaches local open-source Three.js r174 decoders (Draco + Meshopt + KTX2/Basis) to a GLTFLoader
   * AND wraps loader.load() so LIGHT/FEATHER pull derived compressed GLBs with transparent master fallback,
   * while FULL loads untouched masters byte-for-byte. Zero external CDNs!
   */
  async configureTieredGltfLoader(loader, renderer = null) {
    if (!loader || loader.__provadiaTieredV22) return loader;
    loader.__provadiaTieredV22 = true;

    const decoderReady = (async () => {
      try {
        const [{ DRACOLoader }, { KTX2Loader }, meshoptMod] = await Promise.all([
          import('/three/examples/jsm/loaders/DRACOLoader.js'),
          import('/three/examples/jsm/loaders/KTX2Loader.js'),
          import('/three/examples/jsm/libs/meshopt_decoder.module.js'),
        ]);
        const draco = new DRACOLoader();
        draco.setDecoderPath('/three/examples/jsm/libs/draco/gltf/');
        loader.setDRACOLoader(draco);

        if (meshoptMod?.MeshoptDecoder) {
          loader.setMeshoptDecoder(meshoptMod.MeshoptDecoder);
        }

        const ktx2 = new KTX2Loader();
        ktx2.setTranscoderPath('/three/examples/jsm/libs/basis/');
        let detTarget = renderer || (typeof window !== 'undefined' ? window.__PROVADIA_LL_RENDERER__ : null);
        if (renderer && typeof window !== 'undefined') window.__PROVADIA_LL_RENDERER__ = renderer;
        if (!detTarget && typeof document !== 'undefined') {
          try {
            const probeCanvas = document.createElement('canvas');
            probeCanvas.width = 1;
            probeCanvas.height = 1;
            const pGl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
            if (pGl) {
              const isWebGL2 = typeof WebGL2RenderingContext !== 'undefined' && pGl instanceof WebGL2RenderingContext;
              const extCache = new Map();
              const checkExt = (name) => {
                if (!extCache.has(name)) extCache.set(name, Boolean(pGl.getExtension(name)));
                return extCache.get(name);
              };
              detTarget = {
                capabilities: { isWebGL2 },
                extensions: { has: checkExt, get: (n) => pGl.getExtension(n) },
              };
              if (typeof ktx2.detectSupport === 'function') {
                ktx2.detectSupport(detTarget);
              }
              const lose = pGl.getExtension('WEBGL_lose_context');
              if (lose) lose.loseContext();
              detTarget = null;
            }
          } catch (_) {}
        }
        if (detTarget && typeof ktx2.detectSupport === 'function') {
          try { ktx2.detectSupport(detTarget); } catch (_) {}
        }
        loader.setKTX2Loader(ktx2);
      } catch (_) {
        // If local decoders fail in a non-browser unit test, fall back cleanly to masters
      }
    })();

    const origLoad = loader.load.bind(loader);
    loader.load = (url, onLoad, onProgress, onError) => {
      const resolvedUrl = this.resolveAssetUrl(url, 'glb');
      const useFallback = resolvedUrl !== url;
      decoderReady.then(() => {
        origLoad(
          resolvedUrl,
          onLoad,
          onProgress,
          (err) => {
            if (useFallback) {
              origLoad(url, onLoad, onProgress, onError);
            } else if (typeof onError === 'function') {
              onError(err);
            }
          },
        );
      });
    };
    await decoderReady;
    return loader;
  }

  /**
   * Starts Guardian Phase 2 rolling >=60-frame median monitor with 1s warmup discard,
   * 2-window debounce, visibilitychange pause, and passive "try FULL?" offer.
   */
  startFrameMonitor() {
    if (this._rafId || typeof requestAnimationFrame !== 'function') return;
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this._onVisibilityChange);
    }
    this._resetWarmup();

    const tick = (now) => {
      this._rafId = requestAnimationFrame(tick);
      if (this._pausedByVisibility) return;
      if (now < this._warmupUntilTs) {
        this._lastFrameTs = now;
        return;
      }
      if (this._lastFrameTs !== null) {
        const dt = now - this._lastFrameTs;
        if (dt > 0 && dt < 1000) {
          this._windowFramesMs.push(dt);
        }
      }
      this._lastFrameTs = now;

      if (this._windowFramesMs.length >= WINDOW_MIN_FRAMES) {
        const medMs = computeMedian(this._windowFramesMs);
        this._lastMedianFrameMs = Number(medMs.toFixed(2));
        this._lastMedianFps = Number((1000 / Math.max(1, medMs)).toFixed(1));
        this._windowFramesMs = [];

        const badThresholdMs = this.currentTier === 'FULL' ? 41.67 : 50.0;
        if (medMs > badThresholdMs) {
          this._consecutiveBadWindows += 1;
          this._consecutiveGoodWindows = 0;
          if (this._consecutiveBadWindows >= BAD_WINDOWS_REQUIRED && this.currentTier !== 'FEATHER') {
            this.stepDown(`MEDIAN_${this._lastMedianFrameMs}MS_X${BAD_WINDOWS_REQUIRED}`);
          }
        } else {
          this._consecutiveBadWindows = 0;
          // Passive offer ONLY — NEVER auto-step-up!
          if (
            this.currentTier !== 'FULL' &&
            !this.probe.isCellularFloor &&
            !this.offerDismissed &&
            medMs <= 18.5
          ) {
            this._consecutiveGoodWindows += 1;
            if (this._consecutiveGoodWindows >= GOOD_WINDOWS_FOR_OFFER && !this.offerTryFullVisible) {
              this.offerTryFullVisible = true;
              this._syncToggleUI();
              this._emit('OFFER_TRY_FULL');
            }
          }
        }
      }
    };
    this._rafId = requestAnimationFrame(tick);
  }

  stopFrameMonitor() {
    if (this._rafId && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this._onVisibilityChange);
    }
  }

  /**
   * Mounts the persistent LIGHT MODE button (entry + city, remembered per visitor).
   */
  mountLightModeToggle({ hostEl = null } = {}) {
    if (typeof document === 'undefined') return null;
    injectToggleStyles();
    if (this._dockEl && this._dockEl.isConnected) {
      this._syncToggleUI();
      return this._dockEl;
    }

    const dock = document.createElement('div');
    dock.className = 'prv-ll-dock';
    dock.id = 'provadia-light-layer-dock';
    dock.innerHTML = `
      <div class="prv-ll-offer" id="prv-ll-offer" role="status">
        <span>Your machine is running well — try FULL?</span>
        <button type="button" class="prv-ll-offer-btn" id="prv-ll-try-full">Try FULL</button>
        <button type="button" class="prv-ll-offer-dismiss" id="prv-ll-dismiss" aria-label="Dismiss">×</button>
      </div>
      <button type="button" class="prv-ll-btn" id="prv-ll-toggle-btn" data-tier="${this.currentTier}" title="Switch visual performance tier (FULL · LIGHT · FEATHER)">
        <span class="prv-ll-dot"></span>
        <span id="prv-ll-label">LIGHT MODE: ${this.currentTier}</span>
      </button>
    `;

    (hostEl || document.body).appendChild(dock);
    this._dockEl = dock;

    dock.querySelector('#prv-ll-toggle-btn').addEventListener('click', () => {
      const idx = TIERS.indexOf(this.currentTier);
      const next = TIERS[(idx + 1) % TIERS.length];
      this.setTier(next, { persist: true, reason: 'LIGHT_MODE_BUTTON' });
    });

    dock.querySelector('#prv-ll-try-full').addEventListener('click', () => {
      this.setTier('FULL', { persist: true, reason: 'PASSIVE_OFFER_ACCEPTED' });
    });

    dock.querySelector('#prv-ll-dismiss').addEventListener('click', () => {
      this.offerDismissed = true;
      this.offerTryFullVisible = false;
      this._syncToggleUI();
    });

    this._syncToggleUI();
    return dock;
  }

  _syncToggleUI() {
    if (!this._dockEl) return;
    const btn = this._dockEl.querySelector('#prv-ll-toggle-btn');
    const lbl = this._dockEl.querySelector('#prv-ll-label');
    const offer = this._dockEl.querySelector('#prv-ll-offer');
    if (btn) btn.setAttribute('data-tier', this.currentTier);
    if (lbl) lbl.textContent = `LIGHT MODE: ${this.currentTier}`;
    if (offer) offer.classList.toggle('is-visible', Boolean(this.offerTryFullVisible && this.currentTier !== 'FULL'));
  }

  getAuditState() {
    return {
      currentTier: this.currentTier,
      override: this.override,
      renderConfig: this.getRenderConfig(),
      probe: this.probe,
      warmupMs: WARMUP_MS,
      windowMinFrames: WINDOW_MIN_FRAMES,
      badWindowsRequired: BAD_WINDOWS_REQUIRED,
      neverAutoStepUp: true,
      offerTryFullVisible: this.offerTryFullVisible,
      lastMedianFrameMs: this._lastMedianFrameMs,
      lastMedianFps: this._lastMedianFps,
      stepDownHistory: [...this.stepDownHistory],
    };
  }

  dispose() {
    this.stopFrameMonitor();
    if (this._dockEl) {
      this._dockEl.remove();
      this._dockEl = null;
    }
    this.listeners.clear();
  }
}

let singletonManager = null;

export function getLightLayerManager(opts = {}) {
  if (!singletonManager) {
    singletonManager = new TierManager(opts);
    if (typeof window !== 'undefined') {
      window.PROVADIA_LIGHT_LAYER_V22 = singletonManager;
    }
  }
  return singletonManager;
}
