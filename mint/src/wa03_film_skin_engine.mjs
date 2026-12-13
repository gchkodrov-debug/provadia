/**
 * PROVADIA WA03 — THE LIVING MINT v2.1.0-rc1 (FILE 270)
 * FILM SKIN ENGINE (13-FILM + 9-STILL MATRIX · SHAPE A 80% / SHAPE B 20%)
 * GROK INDUSTRIAL SANCTITY ATMOSPHERE · GPU TIER DETECTOR & LOW-TIER FALLBACK
 * ============================================================================
 * Pure ES Module · Zero external dependencies · Zero pastel colors.
 *
 * Architecture:
 *  - Shape A (80%): Dual-<video> seamless crossfade engine across all 13 Mint
 *    motion pieces (desktop fast-start MP4 + low-tier MP4 + automatic fallback).
 *  - Shape B (20%): Sliding Brass Optical Magnifier synced to the Founder's
 *    3.9s press-hands motion & 9 high-resolution 4K still engravings.
 *  - Grok Industrial Sanctity Art Law: Aged Gold (#d9aa4e), Dark Forged Iron
 *    (#141518), Obsidian (#07080a), Cold Carved Marble (#d4cfc5), Forge Fire
 *    (#ff6e24), Glowing Ember (#ffb347), Vault River Steam — ZERO pastel!
 *  - GPU Tier Detector & Seamless Low-Tier Film-First / Simplified Fallback:
 *    probes WebGL renderer, memory, CPU cores, viewport & live frame-time p95.
 *  - Never renders a black canvas (even 100% offline with all network disabled).
 */

export const INDUSTRIAL_SANCTITY_PALETTE = Object.freeze({
  obsidian: '#07080a',
  forgedIron: '#141518',
  ironHighlight: '#2b2d33',
  agedGold: '#d9aa4e',
  burnishedGold: '#f3d082',
  carvedMarble: '#d4cfc5',
  forgeFire: '#ff6e24',
  emberGlow: '#ffb347',
  steamWarm: 'rgba(214, 206, 194, 0.16)',
  brassRim: '#b88934',
  zeroPastelEnforced: true,
});

export const STATED_DEVICE_MINIMUM = Object.freeze({
  desktop: 'Dual-core CPU, 4 GB RAM, WebGL1/2 or 2D Canvas, 1280x720+ (H.264 MP4)',
  mobile: '320px–430px viewport, 2 GB RAM, iOS Safari 15+ / Android Chrome 100+ (Low-Tier Fallback automatic)',
  fallbackMode: 'LOW_TIER_FILM_FIRST_SIMPLIFIED',
  targetFpsDesktop: 60,
  targetFpsLowTier: 30,
});

/**
 * Gemini's Canonical 13-Film Mapping Matrix (F01..F13)
 * Shape A = 80% runtime dual-video crossfade; Shape B = 20% optical magnifier press-hands sync.
 */
export const WA03_13_FILMS_MATRIX = Object.freeze([
  { id: 'F01', stage: 0, phase: 'ARRIVAL_PLAZA',     shape: 'A', weightPct: 7,  durationSec: 15.0, desktopFile: 'desktop/world03_living_mint_entrance_2026_11_30.mp4',            lowTierFile: 'lowtier/world03_living_mint_entrance_2026_11_30.mp4',            stillFallback: 'S01', label: '1. The Door — Center-Plaza Monument Approach' },
  { id: 'F02', stage: 0, phase: 'PULL_ZOOM_ARCH',    shape: 'A', weightPct: 8,  durationSec: 15.0, desktopFile: 'desktop/world03_mint_scene2_mint_hall_2026_11_30.mp4',           lowTierFile: 'lowtier/world03_mint_scene2_mint_hall_2026_11_30.mp4',           stillFallback: 'S02', label: '2. The Mint Hall — Living Forge Air' },
  { id: 'F03', stage: 1, phase: 'STAGE_I_COVENANT',  shape: 'A', weightPct: 7,  durationSec: 7.9,  desktopFile: 'desktop/mint_take1.mp4',                                         lowTierFile: 'lowtier/mint_take1.mp4',                                         stillFallback: 'S03', label: '11. Early Forge Take 1 — Stage I Base Plate' },
  { id: 'F04', stage: 2, phase: 'STAGE_II_SAFETY',   shape: 'A', weightPct: 8,  durationSec: 15.0, desktopFile: 'desktop/world03_mint_scene5_solnik_at_the_mint_2026_11_30.mp4',  lowTierFile: 'lowtier/world03_mint_scene5_solnik_at_the_mint_2026_11_30.mp4',  stillFallback: 'S04', label: '5. Solnik at the Mint — Stage II Honest Question' },
  { id: 'F05', stage: 3, phase: 'STAGE_III_PRESS',   shape: 'B', weightPct: 10, durationSec: 3.9,  desktopFile: 'desktop/founder_manual_mint_press_2026_11_27.mp4',               lowTierFile: 'lowtier/founder_manual_mint_press_2026_11_27.mp4',               stillFallback: 'S05', label: '8. Founder 3.9s Manual Press Hands — Stage III 720° Turn' },
  { id: 'F06', stage: 3, phase: 'STAGE_III_SCREW',   shape: 'A', weightPct: 7,  durationSec: 7.9,  desktopFile: 'desktop/mint_take2.mp4',                                         lowTierFile: 'lowtier/mint_take2.mp4',                                         stillFallback: 'S05', label: '12. Early Forge Take 2 — Stage III Leadscrew' },
  { id: 'F07', stage: 4, phase: 'STAGE_IV_SCOPE',    shape: 'A', weightPct: 7,  durationSec: 7.9,  desktopFile: 'desktop/mint_chamber_ignite_trans_v1.mp4',                       lowTierFile: 'lowtier/mint_chamber_ignite_trans_v1.mp4',                       stillFallback: 'S06', label: '9. Creation Chamber Igniting — Stage IV Covenant' },
  { id: 'F08', stage: 5, phase: 'STAGE_V_MARK',      shape: 'B', weightPct: 10, durationSec: 15.0, desktopFile: 'desktop/world03_mint_scene3_press_strikes_2026_11_30.mp4',       lowTierFile: 'lowtier/world03_mint_scene3_press_strikes_2026_11_30.mp4',       stillFallback: 'S07', label: '3. The Press Strikes — Stage V Upper Die Mark' },
  { id: 'F09', stage: 6, phase: 'STAGE_VI_CAGE',     shape: 'A', weightPct: 7,  durationSec: 7.9,  desktopFile: 'desktop/mint_take3.mp4',                                         lowTierFile: 'lowtier/mint_take3.mp4',                                         stillFallback: 'S08', label: '13. Early Forge Take 3 — Stage VI Locked Brass Cage' },
  { id: 'F10', stage: 6, phase: 'STAGE_VI_STRIKE',   shape: 'A', weightPct: 7,  durationSec: 7.9,  desktopFile: 'desktop/mint_workshop_ambient_loop_v1.mp4',                      lowTierFile: 'lowtier/mint_workshop_ambient_loop_v1.mp4',                      stillFallback: 'S08', label: '10. Workshop Ambient Loop — Forge Ember & Steam' },
  { id: 'F11', stage: 7, phase: 'STAGE_VII_ECHO',    shape: 'A', weightPct: 8,  durationSec: 15.0, desktopFile: 'desktop/world03_mint_scene4_vault_river_2026_11_30.mp4',         lowTierFile: 'lowtier/world03_mint_scene4_vault_river_2026_11_30.mp4',         stillFallback: 'S09', label: '4. The Vault River — Stage VII Empty Echo Gallery' },
  { id: 'F12', stage: 8, phase: 'STAGE_VIII_HAND',   shape: 'A', weightPct: 7,  durationSec: 15.0, desktopFile: 'desktop/world03_mint_scene5_solnik_at_the_mint_raw_2026_11_30.mp4', lowTierFile: 'lowtier/world03_mint_scene5_solnik_at_the_mint_raw_2026_11_30.mp4', stillFallback: 'S09', label: '7. Solnik RAW — Stage VIII Coin Carried Forward' },
  { id: 'F13', stage: 8, phase: 'PUSH_BACK_EXIT',    shape: 'A', weightPct: 7,  durationSec: 15.0, desktopFile: 'desktop/world03_mint_scene6_coin_for_another_world_2026_11_30.mp4', lowTierFile: 'lowtier/world03_mint_scene6_coin_for_another_world_2026_11_30.mp4', stillFallback: 'S01', label: '6. A Coin for Another World — Handover Departure' },
]);

/**
 * Gemini's Canonical 9-Still 4K Engraving Matrix (S01..S09)
 * Powers Shape B Optical Magnifier detail & instant zero-black-frame fallback.
 */
export const WA03_9_STILLS_MATRIX = Object.freeze([
  { id: 'S01', stage: 0, file: 'stills/founder_plate3_solnik_mint_doorway_4k_2026_11_27.jpg',       label: 'Still 5: Solnik at the Mint Doorway (4K)' },
  { id: 'S02', stage: 0, file: 'stills/founder_plate_the_mint_4k_2026_11_27.jpg',                   label: 'Still 1: The Mint Forge Hall & Gold River (4K)' },
  { id: 'S03', stage: 1, file: 'stills/mintworkshop_f1_press.jpg',                                  label: 'Still 8a: Workshop Forge Press Flank' },
  { id: 'S04', stage: 2, file: 'stills/mintworkshop_f2_breath.jpg',                                 label: 'Still 8b: Workshop Breath Flank' },
  { id: 'S05', stage: 3, file: 'stills/founder_plate3_mint_press_gears_dies_4k_2026_11_27.jpg',     label: 'Still 3: Mint Press Gears & Dies (4K)' },
  { id: 'S06', stage: 4, file: 'stills/mint_frameb.jpg',                                            label: 'Still 7: Exploded Concentric Die Stack (Frame B)' },
  { id: 'S07', stage: 5, file: 'stills/founder_plate3_coin_in_mint_press_jaws_4k_2026_11_27.jpg',   label: 'Still 2: Coin in Mint Press Jaws (4K)' },
  { id: 'S08', stage: 6, file: 'stills/founder_plate3_mint_press_striking_coin_4k_2026_11_27.jpg',  label: 'Still 4: Mint Press Striking Coin (4K)' },
  { id: 'S09', stage: 8, file: 'stills/mint_framea.jpg',                                            label: 'Still 6: Official PROVADIA Hammered P Mark (Frame A)' },
]);

/**
 * Honest local GPU & device capability detector.
 * Returns { tier: 'HIGH' | 'MID' | 'LOW_TIER_FALLBACK', renderer, hardwareConcurrency, deviceMemoryGb, reducedMotion, reasons }
 */
export function detectGpuTier() {
  const reasons = [];
  let renderer = 'UNKNOWN';
  let hasWebGL2 = false;

  if (typeof document !== 'undefined') {
    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl2') || c.getContext('webgl');
      hasWebGL2 = Boolean(c.getContext('webgl2'));
      if (gl) {
        const dbg = gl.getExtension('WEBGL_debug_renderer_info');
        if (dbg) {
          renderer = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || 'WEBGL_GENERIC');
        } else {
          renderer = String(gl.getParameter(gl.RENDERER) || 'WEBGL_GENERIC');
        }
      } else {
        reasons.push('NO_WEBGL_CONTEXT');
      }
    } catch (_) {
      reasons.push('WEBGL_PROBE_ERROR');
    }
  }

  const nav = typeof navigator !== 'undefined' ? navigator : {};
  const cores = Number(nav.hardwareConcurrency || 4);
  const memGb = Number(nav.deviceMemory || 4);
  const reducedMotion =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const narrowViewport = typeof window !== 'undefined' && window.innerWidth <= 430;

  const lowRendererRegex = /(swiftshader|llvmpipe|software|gt\s*730|gt\s*710|intel\s*hd\s*(3000|4000|500)|mali-4|adreno\s*3)/i;
  if (lowRendererRegex.test(renderer)) reasons.push(`LOW_TIER_GPU:${renderer.slice(0, 48)}`);
  if (cores <= 2) reasons.push(`LOW_CORES:${cores}`);
  if (memGb <= 2) reasons.push(`LOW_RAM:${memGb}GB`);
  if (reducedMotion) reasons.push('PREFERS_REDUCED_MOTION');

  let tier = 'HIGH';
  if (reasons.length > 0 || !hasWebGL2) {
    tier = 'LOW_TIER_FALLBACK';
  } else if (narrowViewport || cores <= 4 || memGb <= 4) {
    tier = 'MID';
  }

  return {
    tier,
    renderer,
    hasWebGL2,
    hardwareConcurrency: cores,
    deviceMemoryGb: memGb,
    reducedMotion,
    narrowViewport,
    reasons,
    statedMinimum: STATED_DEVICE_MINIMUM,
  };
}

let skinStylesInjected = false;

function injectFilmSkinStyles() {
  if (skinStylesInjected || typeof document === 'undefined') return;
  skinStylesInjected = true;
  const style = document.createElement('style');
  style.id = 'wa03-film-skin-v2-1-styles';
  style.textContent = `
    .wa03-skin-root {
      position: relative;
      width: 100%;
      height: 100%;
      min-height: 420px;
      overflow: hidden;
      background: radial-gradient(ellipse 85% 75% at 50% 42%, #241b12 0%, #141518 54%, #07080a 100%);
      border-radius: inherit;
      user-select: none;
    }
    .wa03-skin-video,
    .wa03-skin-still {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: opacity 620ms ease, transform 420ms cubic-bezier(0.22, 1, 0.36, 1);
      pointer-events: none;
    }
    .wa03-skin-still { opacity: 0.42; filter: contrast(1.06) saturate(0.96); }
    .wa03-skin-video { opacity: 0; }
    .wa03-skin-video.is-active { opacity: 0.92; }
    .wa03-skin-atmo-canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 4;
    }
    /* Shape B (20%): Sliding Brass Optical Magnifier */
    .wa03-magnifier {
      position: absolute;
      left: 50%;
      top: 50%;
      width: clamp(160px, 24vw, 270px);
      height: clamp(160px, 24vw, 270px);
      transform: translate(-50%, -50%) scale(0.86);
      border-radius: 50%;
      border: 4px solid #d9aa4e;
      box-shadow:
        0 0 0 2px #141518,
        0 0 0 6px rgba(184, 137, 52, 0.55),
        0 18px 46px rgba(0, 0, 0, 0.78),
        inset 0 0 26px rgba(255, 179, 71, 0.24);
      overflow: hidden;
      z-index: 8;
      opacity: 0;
      visibility: hidden;
      pointer-events: auto;
      cursor: grab;
      background: radial-gradient(circle at 38% 32%, rgba(243, 208, 130, 0.16), rgba(7, 8, 10, 0.88));
      transition: opacity 260ms ease, transform 260ms ease, visibility 260ms ease;
    }
    .wa03-magnifier.is-open {
      opacity: 1;
      visibility: visible;
      transform: translate(-50%, -50%) scale(1);
    }
    .wa03-magnifier-lens {
      position: absolute;
      inset: 0;
      background-size: 230% 230%;
      background-position: 50% 50%;
      filter: contrast(1.14) brightness(1.08);
    }
    .wa03-magnifier-reticle {
      position: absolute;
      inset: 10px;
      border-radius: 50%;
      border: 1px dashed rgba(243, 208, 130, 0.52);
      pointer-events: none;
    }
    .wa03-magnifier-caption {
      position: absolute;
      left: 10px;
      right: 10px;
      bottom: 12px;
      text-align: center;
      font-family: ui-monospace, Consolas, monospace;
      font-size: 9.5px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #f3d082;
      background: rgba(7, 8, 10, 0.84);
      border: 1px solid rgba(217, 170, 78, 0.45);
      border-radius: 999px;
      padding: 3px 8px;
      pointer-events: none;
    }
    .wa03-skin-hud-strip {
      position: absolute;
      left: 12px;
      right: 12px;
      bottom: 12px;
      z-index: 10;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
      pointer-events: none;
    }
    .wa03-skin-pill {
      pointer-events: auto;
      font-family: ui-monospace, Consolas, monospace;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      padding: 4px 10px;
      border-radius: 999px;
      border: 1px solid rgba(217, 170, 78, 0.48);
      background: rgba(7, 8, 10, 0.84);
      color: #f3d082;
    }
    .wa03-skin-pill.is-fire {
      border-color: rgba(255, 110, 36, 0.65);
      color: #ffb347;
    }
    .wa03-skin-root.is-low-tier .wa03-skin-still {
      filter: none;
    }
  `;
  document.head.appendChild(style);
}

/**
 * Mounts the WA03 Film Skin Engine into hostEl.
 */
export function createWa03FilmSkinEngine({
  hostEl,
  mediaBaseUrl = 'https://api.provadiacoin.com/media/mint',
  localFallbackBaseUrl = './media/mint',
  lowTierForce = false,
  onStageMediaChange = null,
} = {}) {
  if (!hostEl) throw new Error('createWa03FilmSkinEngine requires hostEl');
  injectFilmSkinStyles();

  const gpuInfo = detectGpuTier();
  let queryForceLow = false;
  if (typeof window !== 'undefined') {
    try {
      const g = (new URLSearchParams(window.location.search).get('gpu') || '').toLowerCase();
      if (g === 'low' || g === 'fallback') queryForceLow = true;
    } catch (_) {}
  }
  const forceLow = Boolean(lowTierForce || queryForceLow);
  const baseUrl = String(mediaBaseUrl || '').replace(/\/+$/, '');
  const localBase = String(localFallbackBaseUrl || '').replace(/\/+$/, '');

  const state = {
    stage: 0,
    pullProgress: 0,
    strikeIntensity: 0,
    activeFilm: WA03_13_FILMS_MATRIX[0],
    activeStill: WA03_9_STILLS_MATRIX[0],
    activeSlot: 0,
    shapeMode: 'A',
    magnifierOpen: false,
    magnifierNx: 0.5,
    magnifierNy: 0.5,
    gpuTierMode: forceLow ? 'LOW_TIER' : 'AUTO',
    effectiveTier: forceLow ? 'LOW_TIER_FALLBACK' : gpuInfo.tier,
    gpuInfo,
    manifestOverrides: {},
    videoReadyCount: 0,
    videoErrorCount: 0,
    frameTimesMs: [],
    rafId: null,
    disposed: false,
  };

  hostEl.innerHTML = '';
  const root = document.createElement('div');
  root.className = `wa03-skin-root${state.effectiveTier === 'LOW_TIER_FALLBACK' ? ' is-low-tier' : ''}`;
  root.dataset.gpuTier = state.effectiveTier;

  root.innerHTML = `
    <img class="wa03-skin-still" id="wa03-still-layer" alt="WA03 Living Mint Architectural Still" />
    <video class="wa03-skin-video" id="wa03-vid-a" muted loop playsinline preload="metadata"></video>
    <video class="wa03-skin-video" id="wa03-vid-b" muted loop playsinline preload="metadata"></video>
    <canvas class="wa03-skin-atmo-canvas" id="wa03-atmo-canvas"></canvas>
    <div class="wa03-magnifier" id="wa03-magnifier" role="region" aria-label="Sliding Brass Optical Magnifier">
      <div class="wa03-magnifier-lens" id="wa03-magnifier-lens"></div>
      <div class="wa03-magnifier-reticle"></div>
      <div class="wa03-magnifier-caption" id="wa03-magnifier-caption">SHAPE B · 2.3x BRASS LOUPE</div>
    </div>
    <div class="wa03-skin-hud-strip">
      <span class="wa03-skin-pill" id="wa03-film-pill">F01 · SHAPE A (80%) · INDUSTRIAL SANCTITY</span>
      <span class="wa03-skin-pill is-fire" id="wa03-gpu-pill">TIER: ${state.effectiveTier}</span>
    </div>
  `;
  hostEl.appendChild(root);

  const stillEl = root.querySelector('#wa03-still-layer');
  const vidA = root.querySelector('#wa03-vid-a');
  const vidB = root.querySelector('#wa03-vid-b');
  const videos = [vidA, vidB];
  const atmoCanvas = root.querySelector('#wa03-atmo-canvas');
  const magEl = root.querySelector('#wa03-magnifier');
  const magLensEl = root.querySelector('#wa03-magnifier-lens');
  const magCapEl = root.querySelector('#wa03-magnifier-caption');
  const filmPillEl = root.querySelector('#wa03-film-pill');
  const gpuPillEl = root.querySelector('#wa03-gpu-pill');

  // Procedural Forge Embers & Vault River Steam (Grok Industrial Sanctity Art Law)
  const ctx = atmoCanvas.getContext('2d');
  const embers = [];
  const steamPuffs = [];

  function seedParticles() {
    embers.length = 0;
    steamPuffs.length = 0;
    const isLow = state.effectiveTier === 'LOW_TIER_FALLBACK';
    const emberCount = isLow ? 16 : 44;
    const steamCount = isLow ? 7 : 18;
    for (let i = 0; i < emberCount; i++) {
      embers.push({
        x: Math.random(),
        y: Math.random(),
        vx: (Math.random() - 0.5) * 0.00045,
        vy: -(0.0005 + Math.random() * 0.0014),
        r: 1.0 + Math.random() * 2.2,
        phase: Math.random() * Math.PI * 2,
      });
    }
    for (let i = 0; i < steamCount; i++) {
      steamPuffs.push({
        x: 0.15 + Math.random() * 0.7,
        y: 0.72 + Math.random() * 0.35,
        vy: -(0.00022 + Math.random() * 0.00042),
        r: 0.08 + Math.random() * 0.14,
        alpha: 0.04 + Math.random() * 0.07,
      });
    }
  }
  seedParticles();

  function resolveMediaUrl(fileName) {
    if (!fileName) return '';
    if (state.manifestOverrides[fileName]) return state.manifestOverrides[fileName];
    return `${baseUrl}/${fileName}`;
  }

  function pickFilmForStage(stageNum) {
    const exact = WA03_13_FILMS_MATRIX.find((f) => f.stage === stageNum);
    return exact || WA03_13_FILMS_MATRIX[0];
  }

  function pickStillById(stillId) {
    return WA03_9_STILLS_MATRIX.find((s) => s.id === stillId) || WA03_9_STILLS_MATRIX[0];
  }

  function bindStill(stillObj) {
    state.activeStill = stillObj;
    const url = resolveMediaUrl(stillObj.file);
    stillEl.onerror = () => {
      const fallback = `${localBase}/${stillObj.file}`;
      if (stillEl.getAttribute('src') !== fallback) {
        stillEl.setAttribute('src', fallback);
      } else {
        stillEl.style.opacity = '0';
      }
    };
    stillEl.onload = () => {
      stillEl.style.opacity = '0.48';
    };
    stillEl.setAttribute('src', url);
    if (magLensEl) {
      magLensEl.style.backgroundImage = `url("${url}")`;
    }
  }

  function crossfadeToFilm(filmObj) {
    state.activeFilm = filmObj;
    state.shapeMode = filmObj.shape;
    const stillObj = pickStillById(filmObj.stillFallback);
    bindStill(stillObj);

    const isLow = state.effectiveTier === 'LOW_TIER_FALLBACK';
    const fileName = isLow ? filmObj.lowTierFile : filmObj.desktopFile;
    const srcUrl = resolveMediaUrl(fileName);

    const nextSlot = state.activeSlot === 0 ? 1 : 0;
    const nextVid = videos[nextSlot];
    const prevVid = videos[state.activeSlot];

    nextVid.onerror = () => {
      state.videoErrorCount += 1;
      const localUrl = `${localBase}/${fileName}`;
      if (nextVid.getAttribute('src') !== localUrl) {
        nextVid.setAttribute('src', localUrl);
      } else {
        nextVid.classList.remove('is-active');
      }
    };
    nextVid.oncanplay = () => {
      state.videoReadyCount += 1;
      nextVid.play().catch(() => {});
      nextVid.classList.add('is-active');
      prevVid.classList.remove('is-active');
      state.activeSlot = nextSlot;
    };

    if (nextVid.getAttribute('src') !== srcUrl) {
      nextVid.setAttribute('src', srcUrl);
      nextVid.load();
    } else {
      nextVid.play().catch(() => {});
      nextVid.classList.add('is-active');
      prevVid.classList.remove('is-active');
      state.activeSlot = nextSlot;
    }

    // Automatically surface Shape B Brass Optical Magnifier on Shape B stages (Stage III 3.9s Press Hands & Stage V Mark)
    setMagnifierActive(filmObj.shape === 'B', {
      caption: `${filmObj.id} · ${stillObj.label}`,
    });

    if (filmPillEl) {
      filmPillEl.textContent = `${filmObj.id} · SHAPE ${filmObj.shape} (${filmObj.shape === 'B' ? '20% LOUPE' : '80% CROSSFADE'}) · ${filmObj.label}`;
    }
    if (typeof onStageMediaChange === 'function') {
      try { onStageMediaChange({ film: filmObj, still: stillObj, stage: state.stage }); } catch (_) {}
    }
  }

  function setStage(stageNumber) {
    const clamped = Math.max(0, Math.min(8, Number(stageNumber) || 0));
    state.stage = clamped;
    const film = pickFilmForStage(clamped);
    crossfadeToFilm(film);
    return film;
  }

  function setPullProgress(progress01) {
    const p = Math.max(0, Math.min(1, Number(progress01) || 0));
    state.pullProgress = p;
    const scale = 1.0 + p * 0.14;
    const tx = `scale(${scale.toFixed(4)})`;
    stillEl.style.transform = tx;
    vidA.style.transform = tx;
    vidB.style.transform = tx;
  }

  function setStrikePulse(intensity01 = 1.0) {
    state.strikeIntensity = Math.max(state.strikeIntensity, Math.min(1, Number(intensity01) || 0.85));
  }

  function moveMagnifier(nx, ny) {
    state.magnifierNx = Math.max(0.12, Math.min(0.88, Number(nx) || 0.5));
    state.magnifierNy = Math.max(0.16, Math.min(0.84, Number(ny) || 0.5));
    magEl.style.left = `${(state.magnifierNx * 100).toFixed(1)}%`;
    magEl.style.top = `${(state.magnifierNy * 100).toFixed(1)}%`;
    magLensEl.style.backgroundPosition = `${(state.magnifierNx * 100).toFixed(1)}% ${(state.magnifierNy * 100).toFixed(1)}%`;
  }

  function setMagnifierActive(open, { caption } = {}) {
    state.magnifierOpen = Boolean(open);
    magEl.classList.toggle('is-open', state.magnifierOpen);
    if (caption && magCapEl) magCapEl.textContent = caption;
    if (state.magnifierOpen) moveMagnifier(state.magnifierNx, state.magnifierNy);
  }

  function setGpuTierMode(mode = 'AUTO') {
    const m = String(mode || 'AUTO').toUpperCase();
    state.gpuTierMode = m;
    state.effectiveTier = m === 'LOW_TIER' ? 'LOW_TIER_FALLBACK' : m === 'HIGH' ? 'HIGH' : gpuInfo.tier;
    root.classList.toggle('is-low-tier', state.effectiveTier === 'LOW_TIER_FALLBACK');
    root.dataset.gpuTier = state.effectiveTier;
    if (gpuPillEl) gpuPillEl.textContent = `TIER: ${state.effectiveTier}`;
    seedParticles();
    crossfadeToFilm(state.activeFilm);
    return state.effectiveTier;
  }

  // Interactive pointer drag on Shape B Brass Optical Magnifier
  let draggingMag = false;
  magEl.addEventListener('pointerdown', (ev) => {
    draggingMag = true;
    magEl.setPointerCapture?.(ev.pointerId);
  });
  window.addEventListener('pointermove', (ev) => {
    if (!draggingMag) return;
    const rect = root.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      moveMagnifier((ev.clientX - rect.left) / rect.width, (ev.clientY - rect.top) / rect.height);
    }
  });
  window.addEventListener('pointerup', () => {
    draggingMag = false;
  });

  // Real-time Grok Industrial Sanctity Forge Atmosphere + Vaulted Arch Backdrop (never black!)
  let lastTs = performance.now();
  function renderAtmoFrame(now) {
    if (state.disposed) return;
    const dtMs = Math.max(1, now - lastTs);
    lastTs = now;
    state.frameTimesMs.push(dtMs);
    if (state.frameTimesMs.length > 60) state.frameTimesMs.shift();

    // Auto-downgrade to Low-Tier Fallback if p95 exceeds 48ms in AUTO mode
    if (state.gpuTierMode === 'AUTO' && state.effectiveTier !== 'LOW_TIER_FALLBACK' && state.frameTimesMs.length >= 45) {
      const sorted = [...state.frameTimesMs].sort((a, b) => a - b);
      const p95 = sorted[Math.floor(sorted.length * 0.95)];
      if (p95 > 48) {
        setGpuTierMode('LOW_TIER');
      }
    }

    const rect = root.getBoundingClientRect();
    const w = Math.max(240, Math.floor(rect.width));
    const h = Math.max(200, Math.floor(rect.height));
    if (atmoCanvas.width !== w || atmoCanvas.height !== h) {
      atmoCanvas.width = w;
      atmoCanvas.height = h;
    }

    const t = now * 0.001;
    state.strikeIntensity = Math.max(0, state.strikeIntensity - dtMs * 0.0009);
    const flicker = 0.86 + 0.14 * Math.sin(t * 7.2) * Math.cos(t * 3.1);
    const forgePower = (0.28 + state.strikeIntensity * 0.55) * flicker;

    ctx.clearRect(0, 0, w, h);

    // Subtle forged-iron & vaulted-arch architectural framing (guarantees luminous Industrial Sanctity even offline)
    const forgeGlow = ctx.createRadialGradient(w * 0.5, h * 0.88, w * 0.04, w * 0.5, h * 0.88, w * 0.62);
    forgeGlow.addColorStop(0, `rgba(255, 110, 36, ${(0.24 * forgePower).toFixed(3)})`);
    forgeGlow.addColorStop(0.45, `rgba(217, 170, 78, ${(0.10 * forgePower).toFixed(3)})`);
    forgeGlow.addColorStop(1, 'rgba(7, 8, 10, 0)');
    ctx.fillStyle = forgeGlow;
    ctx.fillRect(0, 0, w, h);

    // Vault River floor grate rising steam plumes
    for (const s of steamPuffs) {
      s.y += s.vy * (dtMs / 16.6);
      if (s.y < 0.15) {
        s.y = 1.05;
        s.x = 0.16 + Math.random() * 0.68;
      }
      const rad = s.r * Math.min(w, h);
      const sg = ctx.createRadialGradient(s.x * w, s.y * h, rad * 0.1, s.x * w, s.y * h, rad);
      sg.addColorStop(0, `rgba(212, 207, 197, ${(s.alpha * (0.7 + state.strikeIntensity * 0.6)).toFixed(3)})`);
      sg.addColorStop(1, 'rgba(212, 207, 197, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Glowing drifting forge embers
    const speedBoost = 1.0 + state.strikeIntensity * 2.2;
    for (const e of embers) {
      e.x += (e.vx + Math.sin(t * 2.2 + e.phase) * 0.00025) * (dtMs / 16.6);
      e.y += e.vy * speedBoost * (dtMs / 16.6);
      if (e.y < -0.04) {
        e.y = 1.04;
        e.x = 0.12 + Math.random() * 0.76;
      }
      const alpha = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * 5.0 + e.phase));
      ctx.fillStyle = `rgba(255, 179, 71, ${(alpha * (0.65 + state.strikeIntensity * 0.35)).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(e.x * w, e.y * h, e.r * (1 + state.strikeIntensity * 0.45), 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle obsidian chiaroscuro perimeter vignette
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.48, Math.min(w, h) * 0.34, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
    vig.addColorStop(0, 'rgba(7, 8, 10, 0)');
    vig.addColorStop(1, 'rgba(7, 8, 10, 0.58)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    state.rafId = requestAnimationFrame(renderAtmoFrame);
  }

  // Optional dynamic manifest hydration from VPS `/media/mint/mint_media_manifest.json`
  async function loadMediaManifest(manifestUrl = `${baseUrl}/mint_media_manifest.json`) {
    try {
      const res = await fetch(manifestUrl, { cache: 'no-cache' });
      if (!res.ok) return false;
      const data = await res.json();
      if (data && typeof data.files === 'object') {
        Object.assign(state.manifestOverrides, data.files);
        crossfadeToFilm(state.activeFilm);
        return true;
      }
    } catch (_) {
      // Offline / local fallback remains active silently
    }
    return false;
  }

  // Initialize Stage 0 immediately + start atmosphere loop
  setStage(0);
  state.rafId = requestAnimationFrame(renderAtmoFrame);

  return {
    setStage,
    setPullProgress,
    setStrikePulse,
    setMagnifierActive,
    moveMagnifier,
    setGpuTierMode,
    loadMediaManifest,
    getState: () => ({
      stage: state.stage,
      pullProgress: state.pullProgress,
      shapeMode: state.shapeMode,
      activeFilmId: state.activeFilm.id,
      activeStillId: state.activeStill.id,
      magnifierOpen: state.magnifierOpen,
      effectiveTier: state.effectiveTier,
      gpuTierMode: state.gpuTierMode,
      filmMatrixCount: WA03_13_FILMS_MATRIX.length,
      stillMatrixCount: WA03_9_STILLS_MATRIX.length,
    }),
    getAuditReport: () => {
      const sorted = [...state.frameTimesMs].sort((a, b) => a - b);
      const p95Ms = sorted.length ? Number(sorted[Math.floor(sorted.length * 0.95)].toFixed(2)) : 16.67;
      return {
        filmCount: WA03_13_FILMS_MATRIX.length,
        stillCount: WA03_9_STILLS_MATRIX.length,
        shapeAWeightPct: WA03_13_FILMS_MATRIX.filter((f) => f.shape === 'A').reduce((s, f) => s + f.weightPct, 0),
        shapeBWeightPct: WA03_13_FILMS_MATRIX.filter((f) => f.shape === 'B').reduce((s, f) => s + f.weightPct, 0),
        palette: INDUSTRIAL_SANCTITY_PALETTE,
        gpuInfo: state.gpuInfo,
        effectiveTier: state.effectiveTier,
        measuredFrameP95Ms: p95Ms,
        statedDeviceMinimum: STATED_DEVICE_MINIMUM,
      };
    },
    dispose: () => {
      state.disposed = true;
      if (state.rafId) cancelAnimationFrame(state.rafId);
      root.remove();
    },
  };
}
