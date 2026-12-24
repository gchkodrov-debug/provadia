/**
 * NEXUS — Cinematic Grade
 *
 * A single full-screen pass that does the colour work bloom cannot: it
 * separates the shadows from the highlights by hue.
 *
 * WHY THIS EXISTS
 *
 * Before this pass, every pixel in NEXUS sat on one axis — a blue ramp from
 * near-black to white. That reads as monochrome no matter how much bloom you
 * add, because bloom only changes luminance. Cinema gets its depth from
 * *chromatic* separation: shadows fall one way, highlights the other. Almost
 * every graded film pushes cool shadows against warm highlights, and the eye
 * reads that split as depth even when the composition is flat.
 *
 * So the grade runs four stages, in the order a colourist would:
 *
 *  1. FILMIC CONTRAST — a soft S-curve pivoting at mid grey. Deepens the void
 *     without clipping the emissive frames, which a linear multiply would.
 *  2. SPLIT TONE — violet into the shadows, warm white into the highlights,
 *     weighted by luminance so mid-tones keep the signature NEXUS blue. This is
 *     the stage that does the actual work.
 *  3. HALATION — bright areas bleed a warm halo, the way light scatters in a
 *     real lens's glass elements. Sampled at a wide radius from the already
 *     bloomed input, so it reads as an optical artefact rather than a glow.
 *  4. VIGNETTE-WEIGHTED SATURATION — colour falls off toward the frame edge.
 *     Cheap, and it focuses attention centrally without darkening the corners
 *     twice over.
 *
 * All parameters are uniforms driven per-frame by `live.env`, so each world
 * carries its own colour temperature and the grade morphs with the room.
 *
 * `exposure` sits in front of all four: a single multiplier used to dim the
 * whole frame during the human-form transformation without touching any of
 * the world's authored values.
 */

import { BlendFunction, Effect } from 'postprocessing';
import * as THREE from 'three';

const fragment = /* glsl */ `
  uniform vec3 uShadowTint;
  uniform vec3 uHighlightTint;
  uniform float uSplit;
  uniform float uContrast;
  uniform float uHalation;
  uniform float uSaturation;
  uniform float uTemperature;
  uniform float uExposure;

  /* Rec. 709 luma — matches how the eye weights the channels. */
  float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }

  void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
    vec3 color = inputColor.rgb * uExposure;

    /* ---- 1. Filmic contrast ----
       Pivot at 0.18 (18% grey, the photographic mid-point) rather than 0.5, so
       the curve deepens shadows without washing the emissive surfaces that
       carry most of this scene's information. */
    color = (color - 0.18) * uContrast + 0.18;
    color = max(color, 0.0);

    /* ---- 2. Split tone ----
       Shadow and highlight weights are complementary and non-linear: the
       shadow lift falls off fast so mid-tones are barely touched, which is
       what keeps the blue identity intact. */
    float l = luma(color);
    float shadowWeight = pow(1.0 - clamp(l, 0.0, 1.0), 3.0);
    float highlightWeight = pow(clamp(l, 0.0, 1.0), 2.2);

    color += uShadowTint * shadowWeight * uSplit;
    color += uHighlightTint * highlightWeight * uSplit * 0.55;

    /* ---- 3. Halation ----
       Eight taps on a ring. A gaussian would be better and eight times more
       expensive; at this radius and this opacity the difference is invisible,
       and the pass has to fit in a 60fps budget alongside bloom and DOF. */
    if (uHalation > 0.001) {
      vec3 bleed = vec3(0.0);
      const float R = 0.006;
      for (int i = 0; i < 8; i++) {
        float a = float(i) * 0.7853981634; // 2π/8
        vec2 offset = vec2(cos(a), sin(a)) * R;
        vec3 s = texture2D(inputBuffer, uv + offset).rgb;
        // Only genuinely bright pixels halate — otherwise the whole frame fogs.
        bleed += max(s - 0.62, 0.0);
      }
      bleed /= 8.0;
      // Warm-biased: real halation is red-dominant because longer wavelengths
      // scatter further through the lens stack.
      color += bleed * vec3(1.0, 0.62, 0.38) * uHalation;
    }

    /* ---- 4. Temperature + edge-weighted saturation ---- */
    color.r *= 1.0 + uTemperature * 0.06;
    color.b *= 1.0 - uTemperature * 0.06;

    float edge = distance(uv, vec2(0.5)) * 1.414;
    float sat = uSaturation * (1.0 - edge * 0.28);
    color = mix(vec3(luma(color)), color, sat);

    outputColor = vec4(color, inputColor.a);
  }
`;

export interface GradeOptions {
  shadowTint?: THREE.Color;
  highlightTint?: THREE.Color;
  split?: number;
  contrast?: number;
  halation?: number;
  saturation?: number;
  temperature?: number;
  exposure?: number;
}

export class CinematicGradeEffect extends Effect {
  constructor({
    /* Violet-indigo. Deliberately not blue: the scene is already blue, and
       tinting shadows with the same hue as the mid-tones produces no
       separation at all — it just darkens. */
    shadowTint = new THREE.Color('#2a1f6b'),
    /* Warm white, barely amber. Any more and the holographic surfaces start
       looking like tungsten, which fights the whole premise. */
    highlightTint = new THREE.Color('#ffd9b0'),
    split = 0.16,
    contrast = 1.12,
    halation = 0.55,
    saturation = 1.14,
    temperature = 0.12,
    exposure = 1,
  }: GradeOptions = {}) {
    super('CinematicGrade', fragment, {
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map<string, THREE.Uniform>([
        ['uShadowTint', new THREE.Uniform(shadowTint)],
        ['uHighlightTint', new THREE.Uniform(highlightTint)],
        ['uSplit', new THREE.Uniform(split)],
        ['uContrast', new THREE.Uniform(contrast)],
        ['uHalation', new THREE.Uniform(halation)],
        ['uSaturation', new THREE.Uniform(saturation)],
        ['uTemperature', new THREE.Uniform(temperature)],
        ['uExposure', new THREE.Uniform(exposure)],
      ]),
    });
  }

  private u(name: string): THREE.Uniform {
    return this.uniforms.get(name) as THREE.Uniform;
  }

  get shadowTint(): THREE.Color {
    return this.u('uShadowTint').value as THREE.Color;
  }

  get highlightTint(): THREE.Color {
    return this.u('uHighlightTint').value as THREE.Color;
  }

  set split(v: number) {
    this.u('uSplit').value = v;
  }
  get split(): number {
    return this.u('uSplit').value as number;
  }

  set contrast(v: number) {
    this.u('uContrast').value = v;
  }
  get contrast(): number {
    return this.u('uContrast').value as number;
  }

  set halation(v: number) {
    this.u('uHalation').value = v;
  }
  get halation(): number {
    return this.u('uHalation').value as number;
  }

  set saturation(v: number) {
    this.u('uSaturation').value = v;
  }
  get saturation(): number {
    return this.u('uSaturation').value as number;
  }

  set temperature(v: number) {
    this.u('uTemperature').value = v;
  }
  get temperature(): number {
    return this.u('uTemperature').value as number;
  }

  set exposure(v: number) {
    this.u('uExposure').value = v;
  }
  get exposure(): number {
    return this.u('uExposure').value as number;
  }
}
