/**
 * NEXUS — Device Capability Probe
 *
 * Runs once, before the Canvas mounts. Determines whether we render the spatial
 * environment at all, and seeds the initial quality tier.
 */

export interface Capabilities {
  webgl: boolean;
  webgl2: boolean;
  /** Unmasked GPU string when WEBGL_debug_renderer_info is available */
  gpu: string;
  vendor: string;
  maxTextureSize: number;
  /** Float render targets — required for good bloom */
  floatTargets: boolean;
  cores: number;
  memory: number;
  mobile: boolean;
  reducedMotion: boolean;
  /** Camera + WASM available for hand tracking */
  handTracking: boolean;
  /** Secure context — getUserMedia requires HTTPS or localhost */
  secureContext: boolean;
}

let cached: Capabilities | null = null;

const shortenGpu = (raw: string): string => {
  if (!raw) return 'UNKNOWN';
  // "ANGLE (Apple, Apple M3 Pro, OpenGL 4.1)" -> "APPLE M3 PRO"
  const angle = raw.match(/ANGLE \(([^)]+)\)/);
  const body = angle ? angle[1] : raw;
  const parts = body.split(',').map((s) => s.trim());
  const pick = parts.length > 1 ? parts[1] : parts[0];
  return pick
    .replace(/\((R|TM)\)/gi, '')
    .replace(/Direct3D.*$/i, '')
    .replace(/OpenGL.*$/i, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase()
    .slice(0, 26);
};

export const detectCapabilities = (): Capabilities => {
  if (cached) return cached;

  const fallback: Capabilities = {
    webgl: false,
    webgl2: false,
    gpu: 'UNAVAILABLE',
    vendor: 'UNKNOWN',
    maxTextureSize: 0,
    floatTargets: false,
    cores: 1,
    memory: 1,
    mobile: false,
    reducedMotion: false,
    handTracking: false,
    secureContext: false,
  };

  if (typeof window === 'undefined' || typeof document === 'undefined') return fallback;

  const canvas = document.createElement('canvas');
  let gl: WebGL2RenderingContext | WebGLRenderingContext | null = null;
  let webgl2 = false;

  try {
    gl = canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false });
    webgl2 = !!gl;
    if (!gl) {
      gl = (canvas.getContext('webgl') ??
        canvas.getContext('experimental-webgl')) as WebGLRenderingContext | null;
    }
  } catch {
    gl = null;
  }

  if (!gl) {
    cached = { ...fallback, reducedMotion: !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches };
    return cached;
  }

  let gpu = 'GENERIC';
  let vendor = 'UNKNOWN';
  try {
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    if (dbg) {
      gpu = shortenGpu(String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)));
      vendor = String(gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL)).toUpperCase().slice(0, 20);
    }
  } catch {
    /* extension blocked by privacy settings — not fatal */
  }

  const floatTargets = webgl2
    ? !!gl.getExtension('EXT_color_buffer_float')
    : !!gl.getExtension('OES_texture_float');

  const maxTextureSize = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;

  // Release the probe context immediately — contexts are a scarce resource.
  try {
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    /* noop */
  }

  cached = {
    webgl: true,
    webgl2,
    gpu,
    vendor,
    maxTextureSize,
    floatTargets,
    cores: navigator.hardwareConcurrency ?? 4,
    memory: (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4,
    mobile: /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent),
    reducedMotion: !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
    handTracking:
      !!navigator.mediaDevices?.getUserMedia && typeof WebAssembly === 'object',
    secureContext: window.isSecureContext,
  };

  return cached;
};
