/**
 * NEXUS — Adaptive Quality
 *
 * The renderer negotiates a tier at runtime and can be demoted/promoted live by
 * the PerformanceMonitor. Every expensive subsystem reads its budget from here
 * rather than hard-coding counts, so a single tier change rebalances the frame.
 */

export type QualityTier = 'ultra' | 'high' | 'balanced' | 'efficient';

export interface QualityProfile {
  tier: QualityTier;
  label: string;
  /** Device pixel ratio clamp [min, max] */
  dpr: [number, number];
  /** Ambient dust particle count */
  dustCount: number;
  /** Volumetric light shaft count */
  beamCount: number;
  /** Layered fog plane count */
  fogLayers: number;
  /** Enable the postprocessing stack at all */
  postprocessing: boolean;
  bloom: boolean;
  /** Bloom mip levels — the main cost driver */
  bloomLevels: number;
  depthOfField: boolean;
  chromaticAberration: boolean;
  vignette: boolean;
  noise: boolean;
  /** Glass transmission is very expensive; falls back to physical-ish standard */
  transmission: boolean;
  transmissionSamples: number;
  /** Env map resolution for reflections */
  envMapIntensity: number;
  /** Reflective floor */
  floorReflection: boolean;
  floorResolution: number;
  /** Particle trail history length behind a dragged card */
  trailLength: number;
  /** Anisotropic filtering */
  anisotropy: number;
  /** Shadow rendering */
  shadows: boolean;
  /** Particles available to the human-form transformation. Dot size scales
   *  with the spacing these produce, so lower tiers get fewer, larger beads
   *  rather than gaps.
   *
   *  Tens of thousands, not hundreds. At ~9 mm spacing a bead is a few pixels
   *  on screen and reads as a dot. At 171k (5 mm) the beads merged into one
   *  smooth surface and the figure looked like plastic. */
  embodimentParticles: number;
}

export const QUALITY_PROFILES: Record<QualityTier, QualityProfile> = {
  ultra: {
    tier: 'ultra',
    label: 'ULTRA',
    dpr: [1, 2],
    dustCount: 4200,
    beamCount: 7,
    fogLayers: 14,
    postprocessing: true,
    bloom: true,
    bloomLevels: 9,
    depthOfField: true,
    chromaticAberration: true,
    vignette: true,
    noise: true,
    transmission: true,
    transmissionSamples: 6,
    envMapIntensity: 1.15,
    floorReflection: true,
    floorResolution: 512,
    trailLength: 26,
    anisotropy: 8,
    shadows: false,
    embodimentParticles: 64000,
  },
  high: {
    tier: 'high',
    label: 'HIGH',
    dpr: [1, 1.75],
    dustCount: 2800,
    beamCount: 6,
    fogLayers: 11,
    postprocessing: true,
    bloom: true,
    bloomLevels: 8,
    depthOfField: true,
    chromaticAberration: true,
    vignette: true,
    noise: true,
    transmission: true,
    transmissionSamples: 4,
    envMapIntensity: 1.1,
    floorReflection: true,
    floorResolution: 384,
    trailLength: 20,
    anisotropy: 4,
    shadows: false,
    embodimentParticles: 56000,
  },
  balanced: {
    tier: 'balanced',
    label: 'BALANCED',
    dpr: [1, 1.4],
    dustCount: 1500,
    beamCount: 4,
    fogLayers: 8,
    postprocessing: true,
    bloom: true,
    bloomLevels: 6,
    depthOfField: false,
    chromaticAberration: false,
    vignette: true,
    noise: false,
    transmission: false,
    transmissionSamples: 2,
    envMapIntensity: 1.0,
    floorReflection: false,
    floorResolution: 256,
    trailLength: 12,
    anisotropy: 2,
    shadows: false,
    embodimentParticles: 46000,
  },
  efficient: {
    tier: 'efficient',
    label: 'EFFICIENT',
    dpr: [0.8, 1],
    dustCount: 650,
    beamCount: 3,
    fogLayers: 5,
    postprocessing: false,
    bloom: false,
    bloomLevels: 4,
    depthOfField: false,
    chromaticAberration: false,
    vignette: false,
    noise: false,
    transmission: false,
    transmissionSamples: 0,
    envMapIntensity: 0.9,
    floorReflection: false,
    floorResolution: 128,
    trailLength: 0,
    anisotropy: 1,
    shadows: false,
    embodimentParticles: 34000,
  },
};

export const TIER_ORDER: QualityTier[] = ['efficient', 'balanced', 'high', 'ultra'];

export const stepTier = (tier: QualityTier, direction: 1 | -1): QualityTier => {
  const i = TIER_ORDER.indexOf(tier);
  const next = Math.max(0, Math.min(TIER_ORDER.length - 1, i + direction));
  return TIER_ORDER[next];
};

/**
 * Initial guess before we have any frame data. Deliberately conservative on
 * mobile / integrated GPUs so the first impression is smooth rather than pretty.
 */
export const negotiateInitialTier = (): QualityTier => {
  if (typeof window === 'undefined') return 'high';

  const cores = navigator.hardwareConcurrency ?? 4;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  const mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  if (reduced) return 'balanced';
  if (mobile) return cores >= 8 && mem >= 6 ? 'balanced' : 'efficient';
  if (cores >= 10 && mem >= 8) return 'ultra';
  if (cores >= 6 && mem >= 8) return 'high';
  if (cores >= 4) return 'balanced';
  return 'efficient';
};
