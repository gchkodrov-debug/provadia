// PROVADIA v82.0.0 — Software #337 Real WebGL2 GPU Multi-Layer Compositor & Shader Filter Engine
// Hardware-accelerated #version 300 es GLSL pipeline supporting all 27 standard blend modes,
// raster layer masks, clipping masks, layer styles (Drop Shadow, Inner Glow, Outer Glow, Stroke, Bevel),
// and non-destructive adjustment shaders (Levels, RGB Curves, Exposure, Vibrance, Hue/Saturation,
// Color Balance, Black & White, Unsharp Mask, Gaussian Blur, Motion Blur).
// Zero external trademarks, zero server uploads. A PROVADIA Production.

export const BLEND_MODES_27 = Object.freeze([
  { id: 'normal', psd: 'normal', code: 0, label: 'Normal' },
  { id: 'dissolve', psd: 'dissolve', code: 1, label: 'Dissolve' },
  { id: 'darken', psd: 'darken', code: 2, label: 'Darken' },
  { id: 'multiply', psd: 'multiply', code: 3, label: 'Multiply' },
  { id: 'color-burn', psd: 'color burn', code: 4, label: 'Color Burn' },
  { id: 'linear-burn', psd: 'linear burn', code: 5, label: 'Linear Burn' },
  { id: 'darker-color', psd: 'darker color', code: 6, label: 'Darker Color' },
  { id: 'lighten', psd: 'lighten', code: 7, label: 'Lighten' },
  { id: 'screen', psd: 'screen', code: 8, label: 'Screen' },
  { id: 'color-dodge', psd: 'color dodge', code: 9, label: 'Color Dodge' },
  { id: 'linear-dodge', psd: 'linear dodge', code: 10, label: 'Linear Dodge (Add)' },
  { id: 'lighter-color', psd: 'lighter color', code: 11, label: 'Lighter Color' },
  { id: 'overlay', psd: 'overlay', code: 12, label: 'Overlay' },
  { id: 'soft-light', psd: 'soft light', code: 13, label: 'Soft Light' },
  { id: 'hard-light', psd: 'hard light', code: 14, label: 'Hard Light' },
  { id: 'vivid-light', psd: 'vivid light', code: 15, label: 'Vivid Light' },
  { id: 'linear-light', psd: 'linear light', code: 16, label: 'Linear Light' },
  { id: 'pin-light', psd: 'pin light', code: 17, label: 'Pin Light' },
  { id: 'hard-mix', psd: 'hard mix', code: 18, label: 'Hard Mix' },
  { id: 'difference', psd: 'difference', code: 19, label: 'Difference' },
  { id: 'exclusion', psd: 'exclusion', code: 20, label: 'Exclusion' },
  { id: 'subtract', psd: 'subtract', code: 21, label: 'Subtract' },
  { id: 'divide', psd: 'divide', code: 22, label: 'Divide' },
  { id: 'hue', psd: 'hue', code: 23, label: 'Hue' },
  { id: 'saturation', psd: 'saturation', code: 24, label: 'Saturation' },
  { id: 'color', psd: 'color', code: 25, label: 'Color' },
  { id: 'luminosity', psd: 'luminosity', code: 26, label: 'Luminosity' }
]);

const MODE_LOOKUP = new Map();
for (const m of BLEND_MODES_27) {
  MODE_LOOKUP.set(m.id, m);
  MODE_LOOKUP.set(m.psd, m);
  MODE_LOOKUP.set(m.id.replace(/-/g, ''), m);
}

export function normalizeBlendMode(modeStr) {
  const k = String(modeStr || 'normal').trim().toLowerCase();
  return (MODE_LOOKUP.get(k) || BLEND_MODES_27[0]).id;
}

export function toPsdBlendMode(modeStr) {
  const k = String(modeStr || 'normal').trim().toLowerCase();
  return (MODE_LOOKUP.get(k) || BLEND_MODES_27[0]).psd;
}

export function blendModeToCode(modeStr) {
  const k = String(modeStr || 'normal').trim().toLowerCase();
  return (MODE_LOOKUP.get(k) || BLEND_MODES_27[0]).code;
}

const VERT_300 = `#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

const FRAG_BLEND_300 = `#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 outColor;

uniform sampler2D u_dst;
uniform sampler2D u_src;
uniform sampler2D u_mask;
uniform sampler2D u_clipBase;
uniform int u_mode;
uniform float u_opacity;
uniform int u_hasMask;
uniform int u_hasClip;
uniform vec2 u_offset;
uniform vec2 u_texel;
uniform int u_styleDropShadow;
uniform int u_styleStroke;
uniform int u_styleOuterGlow;
uniform int u_styleInnerGlow;
uniform int u_styleBevel;
uniform vec3 u_styleColor;

float lum(vec3 c) { return dot(c, vec3(0.3, 0.59, 0.11)); }

vec3 clipColor(vec3 c) {
  float l = lum(c);
  float n = min(min(c.r, c.g), c.b);
  float x = max(max(c.r, c.g), c.b);
  if (n < 0.0 && l != n) c = l + (((c - l) * l) / (l - n));
  if (x > 1.0 && x != l) c = l + (((c - l) * (1.0 - l)) / (x - l));
  return clamp(c, 0.0, 1.0);
}

vec3 setLum(vec3 c, float l) {
  return clipColor(c + (l - lum(c)));
}

float sat(vec3 c) {
  return max(max(c.r, c.g), c.b) - min(min(c.r, c.g), c.b);
}

vec3 setSat(vec3 c, float s) {
  float cmin = min(min(c.r, c.g), c.b);
  float cmax = max(max(c.r, c.g), c.b);
  if (cmax <= cmin + 1e-6) return vec3(0.0);
  return clamp(((c - cmin) * s) / (cmax - cmin), 0.0, 1.0);
}

float colorDodgeCh(float b, float s) {
  if (b <= 0.0) return 0.0;
  if (s >= 1.0) return 1.0;
  return min(1.0, b / max(1e-5, 1.0 - s));
}

float colorBurnCh(float b, float s) {
  if (b >= 1.0) return 1.0;
  if (s <= 0.0) return 0.0;
  return 1.0 - min(1.0, (1.0 - b) / max(1e-5, s));
}

float softLightCh(float b, float s) {
  if (s <= 0.5) return b - (1.0 - 2.0 * s) * b * (1.0 - b);
  float d = (b <= 0.25) ? (((16.0 * b - 12.0) * b + 4.0) * b) : sqrt(max(0.0, b));
  return b + (2.0 * s - 1.0) * (d - b);
}

float vividCh(float b, float s) {
  return (s <= 0.5) ? colorBurnCh(b, 2.0 * s) : colorDodgeCh(b, 2.0 * (s - 0.5));
}

float pinCh(float b, float s) {
  return (s <= 0.5) ? min(b, 2.0 * s) : max(b, 2.0 * (s - 0.5));
}

vec3 applyBlend27(vec3 b, vec3 s, int m, vec2 uv) {
  if (m == 0) return s; // Normal
  if (m == 1) { // Dissolve
    float h = fract(sin(dot(uv, vec2(12.9898, 78.233))) * 43758.5453);
    return (h <= u_opacity) ? s : b;
  }
  if (m == 2) return min(b, s); // Darken
  if (m == 3) return b * s; // Multiply
  if (m == 4) return vec3(colorBurnCh(b.r, s.r), colorBurnCh(b.g, s.g), colorBurnCh(b.b, s.b));
  if (m == 5) return max(b + s - 1.0, 0.0); // Linear Burn
  if (m == 6) return (lum(s) < lum(b)) ? s : b; // Darker Color
  if (m == 7) return max(b, s); // Lighten
  if (m == 8) return b + s - b * s; // Screen
  if (m == 9) return vec3(colorDodgeCh(b.r, s.r), colorDodgeCh(b.g, s.g), colorDodgeCh(b.b, s.b));
  if (m == 10) return min(b + s, 1.0); // Linear Dodge
  if (m == 11) return (lum(s) >= lum(b)) ? s : b; // Lighter Color
  if (m == 12) return mix(2.0 * b * s, 1.0 - 2.0 * (1.0 - b) * (1.0 - s), step(0.5, b)); // Overlay
  if (m == 13) return vec3(softLightCh(b.r, s.r), softLightCh(b.g, s.g), softLightCh(b.b, s.b));
  if (m == 14) return mix(2.0 * b * s, 1.0 - 2.0 * (1.0 - b) * (1.0 - s), step(0.5, s)); // Hard Light
  if (m == 15) return vec3(vividCh(b.r, s.r), vividCh(b.g, s.g), vividCh(b.b, s.b));
  if (m == 16) return clamp(b + 2.0 * s - 1.0, 0.0, 1.0); // Linear Light
  if (m == 17) return vec3(pinCh(b.r, s.r), pinCh(b.g, s.g), pinCh(b.b, s.b));
  if (m == 18) return vec3(step(0.5, vividCh(b.r, s.r)), step(0.5, vividCh(b.g, s.g)), step(0.5, vividCh(b.b, s.b))); // Hard Mix
  if (m == 19) return abs(b - s); // Difference
  if (m == 20) return b + s - 2.0 * b * s; // Exclusion
  if (m == 21) return max(b - s, 0.0); // Subtract
  if (m == 22) return clamp(b / max(s, vec3(1e-4)), 0.0, 1.0); // Divide
  if (m == 23) return setLum(setSat(s, sat(b)), lum(b)); // Hue
  if (m == 24) return setLum(setSat(b, sat(s)), lum(b)); // Saturation
  if (m == 25) return setLum(s, lum(b)); // Color
  if (m == 26) return setLum(b, lum(s)); // Luminosity
  return s;
}

void main() {
  vec4 dst = texture(u_dst, v_uv);
  vec2 suv = v_uv - u_offset;
  vec4 src = (suv.x >= 0.0 && suv.x <= 1.0 && suv.y >= 0.0 && suv.y <= 1.0) ? texture(u_src, suv) : vec4(0.0);
  if (u_hasMask == 1) {
    vec4 mv = texture(u_mask, v_uv);
    float maskFactor = mv.r * (mv.a > 0.0 ? mv.a : 1.0);
    src.a *= maskFactor;
  }
  if (u_hasClip == 1) {
    src.a *= texture(u_clipBase, v_uv).a;
  }

  // Layer Styles (Drop Shadow, Outer Glow, Stroke, Inner Glow, Bevel)
  vec4 base = dst;
  if (u_styleDropShadow == 1) {
    vec2 shUv = suv - vec2(4.0, -4.0) * u_texel;
    float shA = (shUv.x >= 0.0 && shUv.x <= 1.0 && shUv.y >= 0.0 && shUv.y <= 1.0) ? texture(u_src, shUv).a * 0.55 : 0.0;
    float outA = shA + base.a * (1.0 - shA);
    base = outA > 1e-5 ? vec4((vec3(0.02) * shA + base.rgb * base.a * (1.0 - shA)) / outA, outA) : base;
  }
  if (u_styleOuterGlow == 1 || u_styleStroke == 1) {
    float nMax = 0.0;
    nMax = max(nMax, texture(u_src, clamp(suv + vec2(2.0, 0.0) * u_texel, 0.0, 1.0)).a);
    nMax = max(nMax, texture(u_src, clamp(suv - vec2(2.0, 0.0) * u_texel, 0.0, 1.0)).a);
    nMax = max(nMax, texture(u_src, clamp(suv + vec2(0.0, 2.0) * u_texel, 0.0, 1.0)).a);
    nMax = max(nMax, texture(u_src, clamp(suv - vec2(0.0, 2.0) * u_texel, 0.0, 1.0)).a);
    float ring = clamp(nMax - src.a, 0.0, 1.0) * (u_styleStroke == 1 ? 0.95 : 0.55);
    float outA = ring + base.a * (1.0 - ring);
    base = outA > 1e-5 ? vec4((u_styleColor * ring + base.rgb * base.a * (1.0 - ring)) / outA, outA) : base;
  }
  if (u_styleInnerGlow == 1 && src.a > 0.05) {
    float edge = 1.0 - min(
      min(texture(u_src, clamp(suv + vec2(3.0, 0.0) * u_texel, 0.0, 1.0)).a, texture(u_src, clamp(suv - vec2(3.0, 0.0) * u_texel, 0.0, 1.0)).a),
      min(texture(u_src, clamp(suv + vec2(0.0, 3.0) * u_texel, 0.0, 1.0)).a, texture(u_src, clamp(suv - vec2(0.0, 3.0) * u_texel, 0.0, 1.0)).a)
    );
    src.rgb = mix(src.rgb, u_styleColor, clamp(edge * 0.65, 0.0, 0.8));
  }
  if (u_styleBevel == 1 && src.a > 0.05) {
    float aL = texture(u_src, clamp(suv - vec2(2.0, 2.0) * u_texel, 0.0, 1.0)).a;
    float aR = texture(u_src, clamp(suv + vec2(2.0, 2.0) * u_texel, 0.0, 1.0)).a;
    src.rgb = clamp(src.rgb + (aR - aL) * 0.28, 0.0, 1.0);
  }

  float aS = clamp(src.a * (u_mode == 1 ? 1.0 : u_opacity), 0.0, 1.0);
  float aB = base.a;
  float aOut = aS + aB * (1.0 - aS);
  if (aOut <= 1e-6) {
    outColor = vec4(0.0);
    return;
  }
  vec3 blended = applyBlend27(base.rgb, src.rgb, u_mode, v_uv);
  vec3 cMixed = (1.0 - aB) * src.rgb + aB * blended;
  vec3 cOut = (aS * cMixed + aB * (1.0 - aS) * base.rgb) / aOut;
  outColor = vec4(clamp(cOut, 0.0, 1.0), aOut);
}`;

const FRAG_FILTER_300 = `#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 outColor;

uniform sampler2D u_tex;
uniform int u_filterType;
uniform vec4 u_params; // generic 4-float parameter pack
uniform vec2 u_texel;

vec3 rgb2hsl(vec3 c) {
  float cmax = max(max(c.r, c.g), c.b);
  float cmin = min(min(c.r, c.g), c.b);
  float d = cmax - cmin;
  float l = 0.5 * (cmax + cmin);
  float h = 0.0;
  float s = 0.0;
  if (d > 1e-5) {
    s = d / (1.0 - abs(2.0 * l - 1.0));
    if (cmax == c.r) h = mod((c.g - c.b) / d, 6.0);
    else if (cmax == c.g) h = (c.b - c.r) / d + 2.0;
    else h = (c.r - c.g) / d + 4.0;
    h /= 6.0;
  }
  return vec3(h, clamp(s, 0.0, 1.0), clamp(l, 0.0, 1.0));
}

float hue2rgb(float p, float q, float t) {
  if (t < 0.0) t += 1.0;
  if (t > 1.0) t -= 1.0;
  if (t < 1.0/6.0) return p + (q - p) * 6.0 * t;
  if (t < 0.5) return q;
  if (t < 2.0/3.0) return p + (q - p) * (2.0/3.0 - t) * 6.0;
  return p;
}

vec3 hsl2rgb(vec3 hsl) {
  if (hsl.y <= 1e-5) return vec3(hsl.z);
  float q = hsl.z < 0.5 ? hsl.z * (1.0 + hsl.y) : hsl.z + hsl.y - hsl.z * hsl.y;
  float p = 2.0 * hsl.z - q;
  return vec3(hue2rgb(p, q, hsl.x + 1.0/3.0), hue2rgb(p, q, hsl.x), hue2rgb(p, q, hsl.x - 1.0/3.0));
}

void main() {
  vec4 c = texture(u_tex, v_uv);
  vec3 rgb = c.rgb;

  if (u_filterType == 1) { // Levels: x=inBlack, y=inWhite, z=gamma
    rgb = clamp((rgb - u_params.x) / max(1e-4, u_params.y - u_params.x), 0.0, 1.0);
    rgb = pow(rgb, vec3(1.0 / max(0.1, u_params.z)));
  } else if (u_filterType == 2) { // RGB Curves S-contrast: x=contrast, y=lift, z=gain
    vec3 sCurve = rgb * rgb * (3.0 - 2.0 * rgb);
    rgb = clamp(mix(rgb, sCurve, u_params.x) * u_params.z + u_params.y, 0.0, 1.0);
  } else if (u_filterType == 3) { // Exposure: x=ev, y=offset, z=gamma
    rgb = clamp(rgb * exp2(u_params.x) + u_params.y, 0.0, 1.0);
    rgb = pow(rgb, vec3(1.0 / max(0.1, u_params.z)));
  } else if (u_filterType == 4) { // Vibrance: x=vibrance (-1..1), y=saturation (-1..1)
    float mx = max(max(rgb.r, rgb.g), rgb.b);
    float avg = (rgb.r + rgb.g + rgb.b) / 3.0;
    float amt = (1.0 - (mx - min(min(rgb.r, rgb.g), rgb.b))) * u_params.x + u_params.y;
    rgb = clamp(mix(vec3(avg), rgb, 1.0 + amt), 0.0, 1.0);
  } else if (u_filterType == 5) { // Hue / Saturation / Lightness: x=hueDeg, y=satDelta, z=lightDelta
    vec3 hsl = rgb2hsl(rgb);
    hsl.x = fract(hsl.x + u_params.x / 360.0);
    hsl.y = clamp(hsl.y * (1.0 + u_params.y), 0.0, 1.0);
    hsl.z = clamp(hsl.z + u_params.z, 0.0, 1.0);
    rgb = hsl2rgb(hsl);
  } else if (u_filterType == 6) { // Color Balance: x=cyanRed, y=magentaGreen, z=yellowBlue
    rgb = clamp(rgb + u_params.xyz * 0.35, 0.0, 1.0);
  } else if (u_filterType == 7) { // Black & White weighted monochrome + tint
    float g = dot(rgb, vec3(0.32 + u_params.x * 0.2, 0.56 + u_params.y * 0.2, 0.12 + u_params.z * 0.2));
    rgb = clamp(vec3(g) + vec3(u_params.w * 0.08, u_params.w * 0.04, -u_params.w * 0.05), 0.0, 1.0);
  } else if (u_filterType == 8 || u_filterType == 9) { // 8=Gaussian Blur, 9=Unsharp Mask
    float rad = max(1.0, u_params.x);
    vec3 sum = vec3(0.0);
    float wsum = 0.0;
    for (int dy = -2; dy <= 2; dy++) {
      for (int dx = -2; dx <= 2; dx++) {
        float w = exp(-float(dx*dx + dy*dy) / (2.0 * rad));
        sum += texture(u_tex, clamp(v_uv + vec2(float(dx), float(dy)) * u_texel * rad * 0.6, 0.0, 1.0)).rgb * w;
        wsum += w;
      }
    }
    vec3 blurred = sum / max(1e-5, wsum);
    rgb = (u_filterType == 8) ? blurred : clamp(rgb + (rgb - blurred) * max(0.2, u_params.y), 0.0, 1.0);
  } else if (u_filterType == 10) { // Motion Blur: x=distancePx, y=angleRad
    vec2 dir = vec2(cos(u_params.y), sin(u_params.y)) * u_texel * max(1.0, u_params.x);
    vec3 acc = vec3(0.0);
    for (int i = -4; i <= 4; i++) {
      acc += texture(u_tex, clamp(v_uv + dir * (float(i) / 4.0), 0.0, 1.0)).rgb;
    }
    rgb = acc / 9.0;
  }

  outColor = vec4(rgb, c.a);
}`;

function compileShader(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(s);
    gl.deleteShader(s);
    throw new Error('GLSL compile error: ' + info);
  }
  return s;
}

function createProgram(gl, vsSrc, fsSrc) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  const p = gl.createProgram();
  gl.attachShader(p, vs);
  gl.attachShader(p, fs);
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    throw new Error('GLSL link error: ' + gl.getProgramInfoLog(p));
  }
  return p;
}

export class WebGL2StudioCompositor {
  constructor(canvas) {
    this.displayCanvas = canvas;
    this.offscreen = document.createElement('canvas');
    this.offscreen.width = canvas.width || 1024;
    this.offscreen.height = canvas.height || 640;
    this.gl = this.offscreen.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: false,
      preserveDrawingBuffer: true,
      antialias: false
    });
    this.isWebGL2 = Boolean(this.gl);
    if (this.isWebGL2) this._initGL();
  }

  _initGL() {
    const gl = this.gl;
    this.progBlend = createProgram(gl, VERT_300, FRAG_BLEND_300);
    this.progFilter = createProgram(gl, VERT_300, FRAG_FILTER_300);

    this.quadBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);

    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    this.texSrc = this._makeTex();
    this.texMask = this._makeTex();
    this.texClip = this._makeTex();
    this.fboTexA = this._makeTex();
    this.fboTexB = this._makeTex();
    this.fboA = gl.createFramebuffer();
    this.fboB = gl.createFramebuffer();
    this._allocFbos(this.offscreen.width, this.offscreen.height);
  }

  _makeTex() {
    const gl = this.gl;
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }

  _allocFbos(w, h) {
    const gl = this.gl;
    this.fboW = w;
    this.fboH = h;
    for (const [fbo, tex] of [[this.fboA, this.fboTexA], [this.fboB, this.fboTexB], [null, this.texClip]]) {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      if (fbo) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      }
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  resize(w, h) {
    if (this.displayCanvas.width !== w || this.displayCanvas.height !== h) {
      this.displayCanvas.width = w;
      this.displayCanvas.height = h;
    }
    if (this.offscreen.width !== w || this.offscreen.height !== h) {
      this.offscreen.width = w;
      this.offscreen.height = h;
      if (this.isWebGL2) this._allocFbos(w, h);
    }
  }

  _flattenLayers(nodes, out = []) {
    for (const n of nodes) {
      if (!n || n.visible === false) continue;
      if (n.type === 'group' && Array.isArray(n.children)) {
        this._flattenLayers(n.children, out);
      } else {
        out.push(n);
      }
    }
    return out;
  }

  composite(docWidth, docHeight, layersTree) {
    this.resize(docWidth, docHeight);
    const flat = this._flattenLayers(layersTree, []);
    if (!this.isWebGL2) {
      return this._composite2DFallback(docWidth, docHeight, flat);
    }

    const gl = this.gl;
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.viewport(0, 0, docWidth, docHeight);
    gl.bindVertexArray(this.vao);

    let readTex = this.fboTexA;
    let writeFbo = this.fboB;
    let writeTex = this.fboTexB;

    // Clear both FBOs to transparent
    for (const fbo of [this.fboA, this.fboB]) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }

    for (const layer of flat) {
      if (layer.type === 'adjustment') {
        this._runFilterPass(readTex, writeFbo, docWidth, docHeight, layer.adjustmentType, layer.adjustmentParams);
        const tmpT = readTex;
        readTex = writeTex;
        writeTex = tmpT;
        writeFbo = (writeTex === this.fboTexA) ? this.fboA : this.fboB;
        continue;
      }
      if (!layer.canvas) continue;

      if (!layer.clipping) {
        gl.bindTexture(gl.TEXTURE_2D, this.texClip);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, layer.canvas);
      }

      gl.bindTexture(gl.TEXTURE_2D, this.texSrc);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, layer.canvas);

      const hasMask = Boolean(layer.maskCanvas && layer.maskEnabled !== false);
      if (hasMask) {
        gl.bindTexture(gl.TEXTURE_2D, this.texMask);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, layer.maskCanvas);
      }

      gl.bindFramebuffer(gl.FRAMEBUFFER, writeFbo);
      gl.useProgram(this.progBlend);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, readTex);
      gl.uniform1i(gl.getUniformLocation(this.progBlend, 'u_dst'), 0);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.texSrc);
      gl.uniform1i(gl.getUniformLocation(this.progBlend, 'u_src'), 1);

      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, hasMask ? this.texMask : this.texSrc);
      gl.uniform1i(gl.getUniformLocation(this.progBlend, 'u_mask'), 2);

      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, this.texClip);
      gl.uniform1i(gl.getUniformLocation(this.progBlend, 'u_clipBase'), 3);

      gl.uniform1i(gl.getUniformLocation(this.progBlend, 'u_mode'), blendModeToCode(layer.blendMode));
      gl.uniform1f(gl.getUniformLocation(this.progBlend, 'u_opacity'), layer.opacity ?? 1.0);
      gl.uniform1i(gl.getUniformLocation(this.progBlend, 'u_hasMask'), hasMask ? 1 : 0);
      gl.uniform1i(gl.getUniformLocation(this.progBlend, 'u_hasClip'), layer.clipping ? 1 : 0);
      gl.uniform2f(
        gl.getUniformLocation(this.progBlend, 'u_offset'),
        (layer.x || 0) / docWidth,
        -(layer.y || 0) / docHeight
      );
      gl.uniform2f(gl.getUniformLocation(this.progBlend, 'u_texel'), 1 / docWidth, 1 / docHeight);

      const st = layer.styles || {};
      gl.uniform1i(gl.getUniformLocation(this.progBlend, 'u_styleDropShadow'), st.dropShadow ? 1 : 0);
      gl.uniform1i(gl.getUniformLocation(this.progBlend, 'u_styleStroke'), st.stroke ? 1 : 0);
      gl.uniform1i(gl.getUniformLocation(this.progBlend, 'u_styleOuterGlow'), st.outerGlow ? 1 : 0);
      gl.uniform1i(gl.getUniformLocation(this.progBlend, 'u_styleInnerGlow'), st.innerGlow ? 1 : 0);
      gl.uniform1i(gl.getUniformLocation(this.progBlend, 'u_styleBevel'), st.bevel ? 1 : 0);
      const sc = st.colorRgb || [0.83, 0.686, 0.215];
      gl.uniform3f(gl.getUniformLocation(this.progBlend, 'u_styleColor'), sc[0], sc[1], sc[2]);

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      const tmpT = readTex;
      readTex = writeTex;
      writeTex = tmpT;
      writeFbo = (writeTex === this.fboTexA) ? this.fboA : this.fboB;
    }

    // Blit final readTex to default framebuffer & copy to displayCanvas
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    this._runFilterPass(readTex, null, docWidth, docHeight, 'none', null);

    const ctx2d = this.displayCanvas.getContext('2d');
    ctx2d.clearRect(0, 0, docWidth, docHeight);
    ctx2d.drawImage(this.offscreen, 0, 0);
    return this.displayCanvas;
  }

  _filterCodeAndVec(filterType, params = {}) {
    const t = String(filterType || 'none').toLowerCase();
    if (t === 'levels') return [1, [params.inBlack ?? 0.04, params.inWhite ?? 0.96, params.gamma ?? 1.12, 0]];
    if (t === 'curves') return [2, [params.contrast ?? 0.45, params.lift ?? 0.02, params.gain ?? 1.04, 0]];
    if (t === 'exposure') return [3, [params.ev ?? 0.45, params.offset ?? 0.0, params.gamma ?? 1.0, 0]];
    if (t === 'vibrance') return [4, [params.vibrance ?? 0.35, params.saturation ?? 0.1, 0, 0]];
    if (t === 'hue-saturation' || t === 'hsl') return [5, [params.hueDeg ?? 18, params.sat ?? 0.22, params.light ?? 0.02, 0]];
    if (t === 'color-balance') return [6, [params.red ?? 0.18, params.green ?? 0.04, params.blue ?? -0.12, 0]];
    if (t === 'black-white' || t === 'bw') return [7, [params.redWeight ?? 0.1, params.greenWeight ?? 0.1, params.blueWeight ?? 0.0, params.tint ?? 0.2]];
    if (t === 'gaussian-blur') return [8, [params.radius ?? 2.4, 0, 0, 0]];
    if (t === 'unsharp-mask') return [9, [params.radius ?? 2.0, params.amount ?? 1.15, 0, 0]];
    if (t === 'motion-blur') return [10, [params.distance ?? 6.0, params.angleRad ?? 0.35, 0, 0]];
    return [0, [0, 0, 0, 0]];
  }

  _runFilterPass(srcTex, dstFbo, w, h, filterType, params) {
    const gl = this.gl;
    const [code, vec] = this._filterCodeAndVec(filterType, params);
    gl.bindFramebuffer(gl.FRAMEBUFFER, dstFbo);
    gl.viewport(0, 0, w, h);
    gl.useProgram(this.progFilter);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, srcTex);
    gl.uniform1i(gl.getUniformLocation(this.progFilter, 'u_tex'), 0);
    gl.uniform1i(gl.getUniformLocation(this.progFilter, 'u_filterType'), code);
    gl.uniform4f(gl.getUniformLocation(this.progFilter, 'u_params'), vec[0], vec[1], vec[2], vec[3]);
    gl.uniform2f(gl.getUniformLocation(this.progFilter, 'u_texel'), 1 / w, 1 / h);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  applyDestructiveFilterToLayerCanvas(layerCanvas, filterType, params = {}) {
    const w = layerCanvas.width;
    const h = layerCanvas.height;
    if (!this.isWebGL2) return false;
    const gl = this.gl;
    const prevW = this.offscreen.width;
    const prevH = this.offscreen.height;
    if (prevW !== w || prevH !== h) {
      this.offscreen.width = w;
      this.offscreen.height = h;
      this._allocFbos(w, h);
    }
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.bindVertexArray(this.vao);
    gl.bindTexture(gl.TEXTURE_2D, this.texSrc);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, layerCanvas);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    this._runFilterPass(this.texSrc, null, w, h, filterType, params);

    const ctx = layerCanvas.getContext('2d');
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(this.offscreen, 0, 0);
    if (prevW !== w || prevH !== h) {
      this.offscreen.width = prevW;
      this.offscreen.height = prevH;
      this._allocFbos(prevW, prevH);
    }
    return true;
  }

  _composite2DFallback(w, h, flat) {
    const ctx = this.displayCanvas.getContext('2d');
    ctx.clearRect(0, 0, w, h);
    for (const layer of flat) {
      if (!layer.canvas) continue;
      ctx.save();
      ctx.globalAlpha = layer.opacity ?? 1;
      ctx.globalCompositeOperation = layer.blendMode === 'normal' ? 'source-over' : layer.blendMode;
      ctx.drawImage(layer.canvas, layer.x || 0, layer.y || 0);
      ctx.restore();
    }
    return this.displayCanvas;
  }
}
