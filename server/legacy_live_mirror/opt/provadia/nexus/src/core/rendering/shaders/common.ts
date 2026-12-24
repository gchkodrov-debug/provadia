/**
 * NEXUS — Shared GLSL chunks
 *
 * Injected into the custom materials. Kept as strings (not .glsl files) so they
 * participate in HMR and type-checking alongside the rest of the codebase.
 */

/** Cheap hash + 3D value noise + fbm. Good enough for atmosphere, very fast. */
export const NOISE_CHUNK = /* glsl */ `
  float hash11(float p) {
    p = fract(p * 0.1031);
    p *= p + 33.33;
    p *= p + p;
    return fract(p);
  }

  float hash13(vec3 p3) {
    p3 = fract(p3 * 0.1031);
    p3 += dot(p3, p3.zyx + 31.32);
    return fract((p3.x + p3.y) * p3.z);
  }

  vec3 hash33(vec3 p3) {
    p3 = fract(p3 * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yxz + 33.33);
    return fract((p3.xxy + p3.yxx) * p3.zyx);
  }

  float noise3(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);

    return mix(
      mix(
        mix(hash13(i + vec3(0,0,0)), hash13(i + vec3(1,0,0)), f.x),
        mix(hash13(i + vec3(0,1,0)), hash13(i + vec3(1,1,0)), f.x), f.y),
      mix(
        mix(hash13(i + vec3(0,0,1)), hash13(i + vec3(1,0,1)), f.x),
        mix(hash13(i + vec3(0,1,1)), hash13(i + vec3(1,1,1)), f.x), f.y),
      f.z);
  }

  float fbm(vec3 p, int octaves) {
    float value = 0.0;
    float amplitude = 0.5;
    for (int i = 0; i < 6; i++) {
      if (i >= octaves) break;
      value += amplitude * noise3(p);
      p *= 2.02;
      amplitude *= 0.5;
    }
    return value;
  }
`;

/** Utility easing / shaping functions used across materials. */
export const SHAPING_CHUNK = /* glsl */ `
  float saturate1(float x) { return clamp(x, 0.0, 1.0); }

  // Signed distance to a rounded box — used for card frames and glow rings.
  float sdRoundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  // Fresnel term. power ~2-5 for glass rims.
  float fresnel(vec3 viewDir, vec3 normal, float power) {
    return pow(1.0 - saturate1(dot(viewDir, normal)), power);
  }

  // Rec.709 luminance
  float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }

  // Interleaved gradient noise — best-in-class cheap dither for banding.
  float ign(vec2 pix) {
    return fract(52.9829189 * fract(dot(pix, vec2(0.06711056, 0.00583715))));
  }
`;
