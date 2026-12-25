import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');

/**
 * PROVADIA LIVING SIGNATURE — REUSABLE ARTISTIC & MECHANICAL ENGINE
 *
 * Reusable across every EVOLUTION department, world, residence, and commercial instrument:
 *  1. Founder-Original PBR Texture Compiler (synthesizes 1024x1024 Albedo, Tangent Normal,
 *     Roughness, and Electric-Blue Living Circuit Emissive textures directly from the Founder's
 *     original Google Flow `PROVADIA_coin_cylinder_still` + procedural brushed antique bronze).
 *  2. High-Craft Sculpted Mechanical Geometry Builders (beveled notched coin caps, curved
 *     Sovereign Shield chalice bowl, lotus petal rings, planetary gear strata with perimeter
 *     pinions, miniature golden Digital City skyline ring, and authentic Antikythera-class
 *     multi-gimbal alien instruments — ZERO primitive flat plastic discs).
 *  3. Reusable Custom GLSL Living Shaders (Electric-Blue Intelligence Spine & Seams,
 *     Doctor-Strange-inspired Dimensional Mandala Portal Vortex, Volumetric Cosmic Starfield).
 */

export const LIVING_SIGNATURE_PALETTE = Object.freeze({
  ancientAntiqueGold: [0.82, 0.64, 0.28, 1.0],
  darkPatinatedBronze: [0.28, 0.20, 0.12, 1.0],
  forgeObsidianMetal: [0.09, 0.10, 0.13, 1.0],
  luminousElectricBlue: [0.14, 0.88, 1.0, 1.0],
  burnishedBrassHighlight: [0.92, 0.76, 0.38, 1.0],
});

/**
 * Compiles 1024x1024 Founder-Derived PBR Texture Maps (`albedo`, `normal`, `roughness`,
 * `emissive`) from the Founder's actual Google Flow original (`PROVADIA_coin_cylinder_still`)
 * plus a seamless 512x512 brushed ancient-bronze micro-normal map.
 */
export function compileFounderPbrTextures({ outTexDir }) {
  const absTex = path.resolve(outTexDir);
  fs.mkdirSync(absTex, { recursive: true });

  const flowCoinPath = path.join(PKG_ROOT, 'inputs', 'flow_originals', 'PROVADIA_coin_cylinder_still_c317d6a6.jpg');
  const fallbackCoinPath = path.join(PKG_ROOT, 'inputs', '105_coin_closed.png');
  const sourceImg = fs.existsSync(flowCoinPath) ? flowCoinPath : fallbackCoinPath;

  const pyScript = `
import json, math, os, hashlib
import numpy as np
from PIL import Image, ImageFilter, ImageEnhance

src_path = ${JSON.stringify(sourceImg)}
out_dir = ${JSON.stringify(absTex)}

img = Image.open(src_path).convert("RGB")
w, h = img.size
# Detect the bright coin bounding box against the pitch-black background so the coin fills the UV disc tightly!
arr = np.asarray(img, dtype=np.float32)
lum = 0.299 * arr[:,:,0] + 0.587 * arr[:,:,1] + 0.114 * arr[:,:,2]
mask = lum > 22.0
ys, xs = np.where(mask)
if len(xs) > 100:
    x0, x1 = int(xs.min()), int(xs.max())
    y0, y1 = int(ys.min()), int(ys.max())
    cx, cy = (x0 + x1) / 2.0, (y0 + y1) / 2.0
    half = max(x1 - x0, y1 - y0) * 0.505
    crop_box = (int(max(0, cx - half)), int(max(0, cy - half)), int(min(w, cx + half)), int(min(h, cy + half)))
    coin_sq = img.crop(crop_box).resize((1024, 1024), Image.Resampling.LANCZOS)
else:
    side = min(w, h)
    coin_sq = img.crop(((w - side)//2, (h - side)//2, (w + side)//2, (h + side)//2)).resize((1024, 1024), Image.Resampling.LANCZOS)

# Enhance rich antique-gold contrast slightly for physically based Three.js ACES tone-mapping
albedo_img = ImageEnhance.Contrast(coin_sq).enhance(1.12)
albedo_img = ImageEnhance.Sharpness(albedo_img).enhance(1.18)
albedo_path = os.path.join(out_dir, "coin_flow_albedo.png")
albedo_img.save(albedo_path)

# Heightfield from luminance for genuine relief normal map + roughness map!
a_np = np.asarray(albedo_img, dtype=np.float32) / 255.0
height = (0.35 * a_np[:,:,0] + 0.50 * a_np[:,:,1] + 0.15 * a_np[:,:,2])
# Smooth slightly to avoid JPEG noise in tangent normals while keeping engraved gears crisp
h_img = Image.fromarray((np.clip(height, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(radius=0.8))
h_np = np.asarray(h_img, dtype=np.float32) / 255.0

# Sobel tangent-space normal map (strength 4.5 for deep carved relief!)
gx = np.roll(h_np, -1, axis=1) - np.roll(h_np, 1, axis=1)
gy = np.roll(h_np, -1, axis=0) - np.roll(h_np, 1, axis=0)
strength = 4.8
nx = -gx * strength
ny = -gy * strength
nz = np.ones_like(h_np)
inv_len = 1.0 / np.sqrt(nx*nx + ny*ny + nz*nz + 1e-8)
norm_rgb = np.stack([(nx * inv_len * 0.5 + 0.5), (ny * inv_len * 0.5 + 0.5), (nz * inv_len * 0.5 + 0.5)], axis=-1)
normal_path = os.path.join(out_dir, "coin_flow_normal.png")
Image.fromarray((np.clip(norm_rgb, 0, 1) * 255).astype(np.uint8)).save(normal_path)

# Roughness map: raised golden crests polished (0.22), recessed dark patinated grooves rougher (0.72)
rough = np.clip(0.74 - h_np * 0.52, 0.20, 0.78)
rough_path = os.path.join(out_dir, "coin_flow_roughness.png")
Image.fromarray((rough * 255).astype(np.uint8)).save(rough_path)

# Electric-Blue Living Intelligence Circuit Emissive Mask along mechanical seams & concentric rings!
yy, xx = np.mgrid[0:1024, 0:1024]
rr = np.sqrt(((xx - 512.0)/512.0)**2 + ((yy - 512.0)/512.0)**2)
edge_mag = np.sqrt(gx*gx + gy*gy)
seam_glow = np.clip((edge_mag - 0.045) * 7.5, 0.0, 1.0) * (rr > 0.22) * (rr < 0.94)
ring_pulse = (np.abs(rr - 0.44) < 0.008) | (np.abs(rr - 0.71) < 0.007) | (np.abs(rr - 0.87) < 0.006)
glow = np.clip(seam_glow * 0.65 + ring_pulse.astype(np.float32) * 0.95, 0.0, 1.0)
emissive_rgb = np.stack([glow * 0.14, glow * 0.88, glow * 1.0], axis=-1)
emissive_path = os.path.join(out_dir, "coin_flow_emissive.png")
Image.fromarray((np.clip(emissive_rgb, 0, 1) * 255).astype(np.uint8)).save(emissive_path)

# Seamless 512x512 Brushed Patinated Ancient-Bronze Micro-Normal Map for all 31 strata & instrument gears
rng = np.random.default_rng(2026)
by, bx = np.mgrid[0:512, 0:512]
# Anisotropic radial/horizontal machined lathe grooves + subtle hammered bronze pitting
lathe = 0.5 + 0.22 * np.sin(by * 0.42) + 0.12 * np.sin(by * 1.15 + bx * 0.05) + 0.16 * rng.normal(0, 1, (512, 512))
lathe_img = Image.fromarray((np.clip(lathe, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(radius=1.0))
l_np = np.asarray(lathe_img, dtype=np.float32) / 255.0
lgx = np.roll(l_np, -1, axis=1) - np.roll(l_np, 1, axis=1)
lgy = np.roll(l_np, -1, axis=0) - np.roll(l_np, 1, axis=0)
bnx, bny, bnz = -lgx * 3.2, -lgy * 3.2, np.ones_like(l_np)
binv = 1.0 / np.sqrt(bnx*bnx + bny*bny + bnz*bnz + 1e-8)
bnorm = np.stack([(bnx * binv * 0.5 + 0.5), (bny * binv * 0.5 + 0.5), (bnz * binv * 0.5 + 0.5)], axis=-1)
bronze_norm_path = os.path.join(out_dir, "bronze_micro_normal.png")
Image.fromarray((np.clip(bnorm, 0, 1) * 255).astype(np.uint8)).save(bronze_norm_path)

out = {}
for name, p in [
    ("albedo", albedo_path),
    ("normal", normal_path),
    ("roughness", rough_path),
    ("emissive", emissive_path),
    ("bronzeMicroNormal", bronze_norm_path),
]:
    with open(p, "rb") as fp:
        b = fp.read()
    out[name] = {"file": os.path.basename(p), "bytes": len(b), "sha256": hashlib.sha256(b).hexdigest()}
print(json.dumps({"sourceImage": os.path.basename(src_path), "textures": out}))
`;

  const raw = execFileSync('python', ['-'], { input: pyScript, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 });
  return JSON.parse(raw.trim());
}

// ---------- High-Craft Procedural Mechanical Geometry Helpers (Watertight, Beveled, Non-Primitive) ----------
export function mergeBuffers(list) {
  const positions = [], normals = [], uvs = [], indices = [];
  let off = 0;
  for (const g of list) {
    positions.push(...g.positions);
    normals.push(...g.normals);
    uvs.push(...g.uvs);
    for (const idx of g.indices) indices.push(idx + off);
    off += g.positions.length / 3;
  }
  return { positions, normals, uvs, indices };
}

export function makeBoxPart({ cx = 0, cy = 0, cz = 0, sx = 1, sy = 1, sz = 1, rotY = 0 }) {
  const hx = sx / 2, hy = sy / 2, hz = sz / 2;
  const cY = Math.cos(rotY), sY = Math.sin(rotY);
  const rot = ([x, y, z]) => [cx + x * cY - z * sY, cy + y, cz + x * sY + z * cY];
  const rotN = ([x, y, z]) => [x * cY - z * sY, y, x * sY + z * cY];
  const faces = [
    { n: [0, 0, 1], c: [[-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz]] },
    { n: [0, 0, -1], c: [[hx, -hy, -hz], [-hx, -hy, -hz], [-hx, hy, -hz], [hx, hy, -hz]] },
    { n: [1, 0, 0], c: [[hx, -hy, hz], [hx, -hy, -hz], [hx, hy, -hz], [hx, hy, hz]] },
    { n: [-1, 0, 0], c: [[-hx, -hy, -hz], [-hx, -hy, hz], [-hx, hy, hz], [-hx, hy, -hz]] },
    { n: [0, 1, 0], c: [[-hx, hy, hz], [hx, hy, hz], [hx, hy, -hz], [-hx, hy, -hz]] },
    { n: [0, -1, 0], c: [[-hx, -hy, -hz], [hx, -hy, -hz], [hx, -hy, hz], [-hx, -hy, hz]] },
  ];
  const positions = [], normals = [], uvs = [], indices = [];
  let v = 0;
  for (const f of faces) {
    const rn = rotN(f.n);
    const fuv = [[0, 0], [1, 0], [1, 1], [0, 1]];
    for (let i = 0; i < 4; i++) {
      positions.push(...rot(f.c[i]));
      normals.push(...rn);
      uvs.push(...fuv[i]);
    }
    indices.push(v, v + 1, v + 2, v, v + 2, v + 3);
    v += 4;
  }
  return { positions, normals, uvs, indices };
}

/**
 * Lathe-turned beveled mechanical disc / coin cap with clean planar top/bottom UVs
 * so the Founder's 1024x1024 Google Flow coin texture maps razor-sharp onto the coin face!
 */
export function makeBeveledCoinDisc({ radius = 1.0, height = 0.14, bevel = 0.03, segs = 64 }) {
  const hy = height / 2;
  const rIn = radius - bevel;
  const positions = [], normals = [], uvs = [], indices = [];

  // Top face (planar UV in [0..1] matching the Founder's square cropped Flow coin!)
  const topCenterIdx = 0;
  positions.push(0, hy, 0); normals.push(0, 1, 0); uvs.push(0.5, 0.5);
  for (let s = 0; s <= segs; s++) {
    const a = (s / segs) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    positions.push(ca * rIn, hy, sa * rIn);
    normals.push(0, 1, 0);
    uvs.push(0.5 + ca * 0.49, 0.5 + sa * 0.49);
  }
  for (let s = 0; s < segs; s++) indices.push(topCenterIdx, topCenterIdx + 1 + s + 1, topCenterIdx + 1 + s);

  // Bottom face
  const botCenterIdx = positions.length / 3;
  positions.push(0, -hy, 0); normals.push(0, -1, 0); uvs.push(0.5, 0.5);
  for (let s = 0; s <= segs; s++) {
    const a = (s / segs) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    positions.push(ca * rIn, -hy, sa * rIn);
    normals.push(0, -1, 0);
    uvs.push(0.5 + ca * 0.49, 0.5 - sa * 0.49);
  }
  for (let s = 0; s < segs; s++) indices.push(botCenterIdx, botCenterIdx + 1 + s, botCenterIdx + 1 + s + 1);

  // Beveled stepped perimeter profile (4 rings)
  const rings = [
    { r: rIn, y: hy, ny: 0.7 },
    { r: radius, y: hy - bevel, ny: 0.25 },
    { r: radius, y: -hy + bevel, ny: -0.25 },
    { r: rIn, y: -hy, ny: -0.7 },
  ];
  const baseRing = positions.length / 3;
  const stride = segs + 1;
  for (let ri = 0; ri < rings.length; ri++) {
    const { r, y, ny } = rings[ri];
    const nr = Math.sqrt(Math.max(0.01, 1 - ny * ny));
    for (let s = 0; s <= segs; s++) {
      const a = (s / segs) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      positions.push(ca * r, y, sa * r);
      normals.push(ca * nr, ny, sa * nr);
      uvs.push((s / segs) * 4, ri / (rings.length - 1));
    }
  }
  for (let ri = 0; ri < rings.length - 1; ri++) {
    for (let s = 0; s < segs; s++) {
      const a = baseRing + ri * stride + s;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }
  return { positions, normals, uvs, indices };
}

/**
 * Sculpted Sovereign Shield Chalice Bowl (Layer 29, matching Citizen's Google Flow cylinder!)
 */
export function makeSovereignShieldBowl({ rTop = 1.02, rBot = 0.46, height = 0.34, segs = 48 }) {
  const rings = [
    { r: rTop, y: height / 2, ny: 0.2 },
    { r: rTop * 0.96, y: height * 0.12, ny: -0.2 },
    { r: rTop * 0.72, y: -height * 0.22, ny: -0.55 },
    { r: rBot, y: -height / 2, ny: -0.85 },
  ];
  const positions = [], normals = [], uvs = [], indices = [];
  const stride = segs + 1;
  for (let ri = 0; ri < rings.length; ri++) {
    const { r, y, ny } = rings[ri];
    const nr = Math.sqrt(Math.max(0.05, 1 - ny * ny));
    for (let s = 0; s <= segs; s++) {
      const a = (s / segs) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      positions.push(ca * r, y, sa * r);
      normals.push(ca * nr, ny, sa * nr);
      uvs.push((s / segs) * 3, ri / 3);
    }
  }
  for (let ri = 0; ri < rings.length - 1; ri++) {
    for (let s = 0; s < segs; s++) {
      const a = ri * stride + s;
      indices.push(a, a + 1, a + stride + 1, a, a + stride + 1, a + stride);
    }
  }
  // Top golden lip flange
  const flange = makeBeveledCoinDisc({ radius: rTop * 1.02, height: 0.055, bevel: 0.015, segs: 48 });
  for (let i = 1; i < flange.positions.length; i += 3) flange.positions[i] += height / 2 - 0.02;
  return mergeBuffers([{ positions, normals, uvs, indices }, flange]);
}

/**
 * Sculpted Mechanical World Stratum — 5 distinct ancient-alien silhouettes derived directly
 * from Citizen's Google Flow `Provadia_coin_cylinder_layers_di__5d961223.jpg`!
 */
export function makeWorldStratumGeometry(archetype, { radius = 0.96, height = 0.072 } = {}) {
  const parts = [makeBeveledCoinDisc({ radius: radius * 0.90, height, bevel: 0.014, segs: 40 })];
  if (archetype === 'lotus_petal_ring') {
    const n = 18;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      parts.push(makeBoxPart({ cx: Math.cos(a) * radius * 0.96, cy: 0.01, cz: Math.sin(a) * radius * 0.96, sx: 0.22, sy: height * 0.65, sz: 0.14, rotY: -a + 0.32 }));
    }
  } else if (archetype === 'planetary_gear_stratum') {
    const n = 12;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const g = makeBeveledCoinDisc({ radius: 0.15, height: height * 1.18, bevel: 0.012, segs: 14 });
      const px = Math.cos(a) * radius * 0.93, pz = Math.sin(a) * radius * 0.93;
      for (let k = 0; k < g.positions.length; k += 3) { g.positions[k] += px; g.positions[k + 2] += pz; }
      parts.push(g);
    }
  } else if (archetype === 'miniature_city_skyline_ring') {
    // World 18: Sovereign Estates & Digital City — miniature golden skyline towers around the ring!
    const n = 22;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const th = 0.08 + ((i * 37) % 10) * 0.018;
      parts.push(makeBoxPart({ cx: Math.cos(a) * radius * 0.88, cy: height * 0.5 + th / 2, cz: Math.sin(a) * radius * 0.88, sx: 0.09, sy: th, sz: 0.09, rotY: -a }));
    }
  } else if (archetype === 'notched_astrolabe_ring') {
    const n = 29;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      parts.push(makeBoxPart({ cx: Math.cos(a) * radius * 0.97, cy: 0, cz: Math.sin(a) * radius * 0.97, sx: 0.11, sy: height * 0.82, sz: 0.055, rotY: -a }));
    }
  } else {
    // crystalline_rib_ring
    const n = 16;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      parts.push(makeBoxPart({ cx: Math.cos(a) * radius * 0.95, cy: 0, cz: Math.sin(a) * radius * 0.95, sx: 0.14, sy: height * 1.15, sz: 0.085, rotY: -a }));
    }
  }
  return mergeBuffers(parts);
}

/**
 * Reusable Torus Gimbal Ring & Octa-Crystal Core for Authentic Alien Instruments
 */
export function makeTorusGimbal({ majorR = 0.88, minorR = 0.036, segs = 48, tubeSegs = 14, axis = 'z' }) {
  const positions = [], normals = [], uvs = [], indices = [];
  const stride = tubeSegs + 1;
  for (let i = 0; i <= segs; i++) {
    const u = (i / segs) * Math.PI * 2;
    const cu = Math.cos(u), su = Math.sin(u);
    for (let j = 0; j <= tubeSegs; j++) {
      const v = (j / tubeSegs) * Math.PI * 2;
      const cv = Math.cos(v), sv = Math.sin(v);
      const x0 = (majorR + minorR * cv) * cu;
      const y0 = (majorR + minorR * cv) * su;
      const z0 = minorR * sv;
      const nx0 = cv * cu, ny0 = cv * su, nz0 = sv;
      if (axis === 'z') { positions.push(x0, y0, z0); normals.push(nx0, ny0, nz0); }
      else if (axis === 'x') { positions.push(z0, y0, x0); normals.push(nz0, ny0, nx0); }
      else { positions.push(x0, z0, y0); normals.push(nx0, nz0, ny0); }
      uvs.push((i / segs) * 4, j / tubeSegs);
    }
  }
  for (let i = 0; i < segs; i++) {
    for (let j = 0; j < tubeSegs; j++) {
      const a = i * stride + j;
      indices.push(a, a + stride, a + 1, a + 1, a + stride, a + stride + 1);
    }
  }
  return { positions, normals, uvs, indices };
}

export function makeOctaCrystal({ radius = 0.24, height = 0.48 }) {
  const hy = height / 2;
  const pts = [
    [0, hy, 0], [radius, 0, 0], [0, 0, radius], [-radius, 0, 0], [0, 0, -radius], [0, -hy, 0],
  ];
  const tris = [
    [0, 2, 1], [0, 3, 2], [0, 4, 3], [0, 1, 4],
    [5, 1, 2], [5, 2, 3], [5, 3, 4], [5, 4, 1],
  ];
  const positions = [], normals = [], uvs = [], indices = [];
  let vi = 0;
  for (const [a, b, c] of tris) {
    const pa = pts[a], pb = pts[b], pc = pts[c];
    const ux = pb[0] - pa[0], uy = pb[1] - pa[1], uz = pb[2] - pa[2];
    const vx = pc[0] - pa[0], vy = pc[1] - pa[1], vz = pc[2] - pa[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len; ny /= len; nz /= len;
    for (const p of [pa, pb, pc]) { positions.push(...p); normals.push(nx, ny, nz); uvs.push(0.5, 0.5); }
    indices.push(vi, vi + 1, vi + 2);
    vi += 3;
  }
  return { positions, normals, uvs, indices };
}

/**
 * Reusable GLSL Shaders for Living Intelligence Spine & Dimensional Mandala Portal
 */
export const LIVING_SIGNATURE_SHADERS = Object.freeze({
  mandalaPortalVertex: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  mandalaPortalFragment: `
    uniform float uTime;
    uniform float uOpen;
    varying vec2 vUv;
    void main() {
      vec2 p = vUv * 2.0 - 1.0;
      float r = length(p);
      float a = atan(p.y, p.x);
      if (r > 1.0) discard;
      // Rotating sacred alien-geometric rings (Doctor-Strange-inspired original PROVADIA mandala)
      float ringOuter = smoothstep(0.04, 0.0, abs(r - 0.88));
      float ringMid = smoothstep(0.032, 0.0, abs(r - 0.66));
      float ringInner = smoothstep(0.028, 0.0, abs(r - 0.42));
      float runesOuter = smoothstep(0.35, 0.92, sin(a * 29.0 + uTime * 2.2)) * smoothstep(0.07, 0.0, abs(r - 0.77));
      float runesInner = smoothstep(0.4, 0.95, sin(a * 12.0 - uTime * 3.1)) * smoothstep(0.06, 0.0, abs(r - 0.54));
      float vortex = (0.35 + 0.65 * sin(r * 16.0 - uTime * 4.5 + a * 3.0)) * smoothstep(0.92, 0.05, r);
      vec3 gold = vec3(0.95, 0.74, 0.28);
      vec3 cyan = vec3(0.14, 0.92, 1.0);
      vec3 col = gold * (ringOuter * 1.6 + runesOuter * 1.4 + ringMid * 0.9) + cyan * (ringInner * 1.5 + runesInner * 1.3 + vortex * 0.75);
      float alpha = clamp((ringOuter + ringMid + ringInner + runesOuter + runesInner + vortex * 0.55) * uOpen, 0.0, 0.96);
      gl_FragColor = vec4(col, alpha);
    }
  `,
  energySpineVertex: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  energySpineFragment: `
    uniform float uTime;
    uniform float uIntensity;
    varying vec2 vUv;
    void main() {
      float helix1 = smoothstep(0.55, 0.98, sin(vUv.y * 28.0 - uTime * 3.8 + vUv.x * 6.2831));
      float helix2 = smoothstep(0.55, 0.98, sin(vUv.y * 22.0 + uTime * 2.9 - vUv.x * 12.566));
      float fade = smoothstep(0.0, 0.14, vUv.y) * smoothstep(1.0, 0.86, vUv.y);
      vec3 col = mix(vec3(0.10, 0.72, 1.0), vec3(0.95, 0.80, 0.36), helix2 * 0.35);
      float alpha = (0.18 + helix1 * 0.68 + helix2 * 0.35) * fade * uIntensity;
      gl_FragColor = vec4(col * 1.35, alpha);
    }
  `,
});
