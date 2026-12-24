/**
 * NEXUS — Figure Bake
 *
 * Finds points on the bust's signed-distance surface, once, on the GPU.
 *
 * WHY BAKE
 *
 * The first version projected every particle onto the SDF in the vertex
 * shader, every frame: six Newton steps, ~34 field evaluations, 16 primitives
 * each, for 200k particles. It was stable, but it was also the most expensive
 * thing in the scene by an order of magnitude — and it could only ever
 * produce the density its random seeds happened to land at. Uniform seeds in
 * a volume pile up on silhouettes and starve concavities, which is exactly
 * the bright-rimmed, gappy look this replaces.
 *
 * Baking moves all of that to one moment at startup and makes the output
 * inspectable on the CPU, where `figureSelect.ts` can spread it evenly.
 *
 * HOW
 *
 *   1. A 512² float texture of seed points.
 *   2. One fragment per seed runs eight Newton steps onto the surface and
 *      writes the result to three RGBA8 attachments: x and y packed 16-bit,
 *      z packed 16-bit plus a validity flag, and the normal.
 *   3. Read back asynchronously (a pixel-pack buffer, no pipeline stall).
 *
 * RGBA8 rather than float targets on purpose: rendering to and reading back
 * float textures needs EXT_color_buffer_float, and 16 bits over a 1 m range
 * is 15 µm in local units — about 0.1 mm on the finished figure.
 *
 * The first round seeds the whole bounding volume. Three further rounds
 * re-seed *around existing surface points*, chosen inversely to how densely
 * their neighbourhood is already covered — so the creases beside the nose
 * and under the jaw, which uniform seeds almost never reach, fill in.
 *
 * Every round renders in horizontal strips, one per frame, so the bake never
 * costs more than a few milliseconds of GPU time in any single frame.
 */

import * as THREE from 'three';

import { HAND_PACK_RANGE, HAND_SDF_CHUNK, HAND_SEED_BOUNDS } from './hand';
import { PACK_RANGE, SDF_CHUNK, SEED_BOUNDS } from './humanoid';

/** Seed texture edge. 512² = 262 144 candidates per round. */
const SIZE = 512;
/** Rows rendered per frame. */
const STRIP = 48;
/** Rounds after the first that re-seed around sparse regions. */
const REFINE_ROUNDS = 3;
/** Grid cell for measuring coverage when choosing refinement seeds, local m. */
const REFINE_CELL = 0.008;
/** Standard deviation of the jitter around a refinement base point, local m. */
const REFINE_JITTER = 0.007;

export interface FigurePool {
  /** Surface points, local units, xyz. */
  positions: Float32Array;
  /** Unit normals, xyz. */
  normals: Float32Array;
  count: number;
}

/** A point is worth refining around if a viewer could ever see it. */
export const isVisibleSurface = (y: number, nz: number) => nz > -0.45 && y > -0.345;

/** Everything a hand shows: it is seen palm-up, from the side, turning. */
export const isVisibleHand = () => true;

/**
 * What the bake needs to know about a shape. The bust and the hand differ
 * only in these; the seeding, the Newton steps, the packing and the readback
 * are the same machine.
 */
export interface BakeSpec {
  /** GLSL defining `${sdf}(vec3)` and `${normal}(vec3)`. */
  chunk: string;
  sdf: string;
  normal: string;
  bounds: { min: readonly [number, number, number]; max: readonly [number, number, number] };
  packRange: number;
  refineRounds: number;
  visible: (y: number, nz: number) => boolean;
}

const BUST_SPEC: BakeSpec = {
  chunk: SDF_CHUNK,
  sdf: 'bustSDF',
  normal: 'bustNormal',
  bounds: SEED_BOUNDS,
  packRange: PACK_RANGE,
  refineRounds: REFINE_ROUNDS,
  visible: isVisibleSurface,
};

const HAND_SPEC: BakeSpec = {
  chunk: HAND_SDF_CHUNK,
  sdf: 'handSDF',
  normal: 'handNormal',
  bounds: HAND_SEED_BOUNDS,
  packRange: HAND_PACK_RANGE,
  refineRounds: 2,
  visible: isVisibleHand,
};

const vertexShader = /* glsl */ `
  precision highp float;
  in vec3 position;
  void main() {
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fragmentShaderFor = (spec: BakeSpec) => /* glsl */ `
  precision highp float;
  precision highp sampler2D;

  uniform sampler2D uSeeds;

  layout(location = 0) out highp vec4 outXY;
  layout(location = 1) out highp vec4 outZ;
  layout(location = 2) out highp vec4 outN;

  ${spec.chunk}

  /* 16-bit fixed point into two unorm8 channels. Exact: the GL float→unorm8
     conversion is round(c·255), and hi/255, lo/255 survive it unchanged. */
  vec2 pack16(float v) {
    float q = floor(clamp(v, 0.0, 1.0) * 65535.0 + 0.5);
    float hi = floor(q / 256.0);
    return vec2(hi, q - hi * 256.0) / 255.0;
  }

  void main() {
    vec3 p = texelFetch(uSeeds, ivec2(gl_FragCoord.xy), 0).xyz;

    for (int i = 0; i < 8; i++) {
      float d = ${spec.sdf}(p);
      p -= ${spec.normal}(p) * d;
    }

    vec3 n = ${spec.normal}(p);
    float residual = abs(${spec.sdf}(p));
    bool valid = residual < 0.0012
      && !any(isnan(p)) && !any(isnan(n))
      && all(lessThan(abs(p), vec3(${(spec.packRange - 0.01).toFixed(3)})));

    vec3 u = p / ${(2 * spec.packRange).toFixed(3)} + 0.5;
    outXY = vec4(pack16(u.x), pack16(u.y));
    outZ = vec4(pack16(u.z), valid ? 1.0 : 0.0, 1.0);
    outN = vec4(n * 0.5 + 0.5, 1.0);
  }
`;

const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

/** Standard normal via Box–Muller. */
const gauss = () => {
  const u = 1 - Math.random();
  const v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};

const fillUniformSeeds = (seeds: Float32Array, bounds: BakeSpec['bounds']) => {
  const [minX, minY, minZ] = bounds.min;
  const [maxX, maxY, maxZ] = bounds.max;
  for (let t = 0; t < SIZE * SIZE; t++) {
    seeds[t * 4] = minX + Math.random() * (maxX - minX);
    seeds[t * 4 + 1] = minY + Math.random() * (maxY - minY);
    seeds[t * 4 + 2] = minZ + Math.random() * (maxZ - minZ);
    seeds[t * 4 + 3] = 1;
  }
};

/**
 * Seeds for a refinement round: jittered copies of visible surface points,
 * drawn with probability inversely proportional to local coverage.
 *
 * Returns false if there is nothing visible to refine around.
 */
const fillRefinementSeeds = (
  seeds: Float32Array,
  positions: Float32Array,
  normals: Float32Array,
  count: number,
  spec: BakeSpec,
): boolean => {
  const packRange = spec.packRange;
  const dim = Math.ceil((2 * packRange) / REFINE_CELL);
  const grid = new Uint32Array(dim * dim * dim);
  const cellOf = new Uint32Array(count);
  const visible = new Uint32Array(count);
  let nv = 0;

  const cell = (v: number) => Math.min(dim - 1, Math.max(0, ((v + packRange) / REFINE_CELL) | 0));

  for (let i = 0; i < count; i++) {
    if (!spec.visible(positions[i * 3 + 1], normals[i * 3 + 2])) continue;
    const g = (cell(positions[i * 3]) * dim + cell(positions[i * 3 + 1])) * dim + cell(positions[i * 3 + 2]);
    grid[g]++;
    cellOf[nv] = g;
    visible[nv++] = i;
  }
  if (!nv) return false;

  // Cumulative inverse-coverage weights. A floor of 2 stops a lone stray
  // point in an otherwise empty cell from absorbing the whole round.
  const cdf = new Float64Array(nv);
  let total = 0;
  for (let k = 0; k < nv; k++) {
    total += 1 / Math.max(2, grid[cellOf[k]]);
    cdf[k] = total;
  }

  for (let t = 0; t < SIZE * SIZE; t++) {
    const target = Math.random() * total;
    let lo = 0;
    let hi = nv - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cdf[mid] < target) lo = mid + 1;
      else hi = mid;
    }
    const i = visible[lo];
    seeds[t * 4] = positions[i * 3] + gauss() * REFINE_JITTER;
    seeds[t * 4 + 1] = positions[i * 3 + 1] + gauss() * REFINE_JITTER;
    seeds[t * 4 + 2] = positions[i * 3 + 2] + gauss() * REFINE_JITTER;
    seeds[t * 4 + 3] = 1;
  }
  return true;
};

const bake = async (renderer: THREE.WebGLRenderer, spec: BakeSpec): Promise<FigurePool | null> => {
  const target = new THREE.WebGLRenderTarget(SIZE, SIZE, {
    count: 3,
    type: THREE.UnsignedByteType,
    format: THREE.RGBAFormat,
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    generateMipmaps: false,
    depthBuffer: false,
    stencilBuffer: false,
  });

  const seedData = new Float32Array(SIZE * SIZE * 4);
  const seeds = new THREE.DataTexture(seedData, SIZE, SIZE, THREE.RGBAFormat, THREE.FloatType);
  seeds.minFilter = THREE.NearestFilter;
  seeds.magFilter = THREE.NearestFilter;
  seeds.generateMipmaps = false;

  const material = new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3,
    vertexShader,
    fragmentShader: fragmentShaderFor(spec),
    uniforms: { uSeeds: { value: seeds } },
    depthTest: false,
    depthWrite: false,
    blending: THREE.NoBlending,
  });

  const geometry = new THREE.PlaneGeometry(2, 2);
  const quad = new THREE.Mesh(geometry, material);
  quad.frustumCulled = false;
  const scene = new THREE.Scene();
  scene.add(quad);
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const capacity = SIZE * SIZE * (1 + spec.refineRounds);
  const positions = new Float32Array(capacity * 3);
  const normals = new Float32Array(capacity * 3);
  let count = 0;

  const bufXY = new Uint8Array(SIZE * SIZE * 4);
  const bufZ = new Uint8Array(SIZE * SIZE * 4);
  const bufN = new Uint8Array(SIZE * SIZE * 4);

  const lost = () => renderer.getContext().isContextLost();

  const renderRound = async (): Promise<boolean> => {
    seeds.needsUpdate = true;
    for (let y = 0; y < SIZE; y += STRIP) {
      if (lost()) return false;

      const previous = renderer.getRenderTarget();
      const autoClear = renderer.autoClear;
      renderer.autoClear = false;
      target.scissor.set(0, y, SIZE, Math.min(STRIP, SIZE - y));
      target.scissorTest = true;
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.setRenderTarget(previous);
      renderer.autoClear = autoClear;

      await nextFrame();
    }
    return true;
  };

  const readRound = async () => {
    await renderer.readRenderTargetPixelsAsync(target, 0, 0, SIZE, SIZE, bufXY, undefined, 0);
    await renderer.readRenderTargetPixelsAsync(target, 0, 0, SIZE, SIZE, bufZ, undefined, 1);
    await renderer.readRenderTargetPixelsAsync(target, 0, 0, SIZE, SIZE, bufN, undefined, 2);

    const packRange = spec.packRange;
    const span = (2 * packRange) / 65535;
    for (let t = 0; t < SIZE * SIZE; t++) {
      const o = t * 4;
      if (bufZ[o + 2] < 128) continue;

      const x = (bufXY[o] * 256 + bufXY[o + 1]) * span - packRange;
      const y = (bufXY[o + 2] * 256 + bufXY[o + 3]) * span - packRange;
      const z = (bufZ[o] * 256 + bufZ[o + 1]) * span - packRange;

      let nx = (bufN[o] / 255) * 2 - 1;
      let ny = (bufN[o + 1] / 255) * 2 - 1;
      let nz = (bufN[o + 2] / 255) * 2 - 1;
      const len = Math.hypot(nx, ny, nz) || 1;
      nx /= len;
      ny /= len;
      nz /= len;

      const k = count * 3;
      positions[k] = x;
      positions[k + 1] = y;
      positions[k + 2] = z;
      normals[k] = nx;
      normals[k + 1] = ny;
      normals[k + 2] = nz;
      count++;
    }
  };

  try {
    fillUniformSeeds(seedData, spec.bounds);
    if (!(await renderRound())) return null;
    await readRound();

    for (let round = 0; round < spec.refineRounds; round++) {
      if (!fillRefinementSeeds(seedData, positions, normals, count, spec)) break;
      if (!(await renderRound())) return null;
      await readRound();
    }

    if (!count) return null;
    return {
      positions: positions.slice(0, count * 3),
      normals: normals.slice(0, count * 3),
      count,
    };
  } finally {
    target.dispose();
    seeds.dispose();
    material.dispose();
    geometry.dispose();
  }
};

/*
 * One bake per shape per page. A pool is plain CPU data, so it survives the
 * renderer being recreated and serves every quality tier — changing tier
 * only re-runs the (much cheaper) selection.
 */
const pending = new Map<BakeSpec, Promise<FigurePool | null>>();

const getPool = (renderer: THREE.WebGLRenderer, spec: BakeSpec, label: string) => {
  let promise = pending.get(spec);
  if (!promise) {
    promise = bake(renderer, spec).then(
      (pool) => {
        if (!pool) pending.delete(spec);
        return pool;
      },
      (err: unknown) => {
        console.error(`[NEXUS] ${label} bake failed`, err);
        pending.delete(spec);
        return null;
      },
    );
    pending.set(spec, promise);
  }
  return promise;
};

export const getFigurePool = (renderer: THREE.WebGLRenderer): Promise<FigurePool | null> =>
  getPool(renderer, BUST_SPEC, 'Figure');

/** Forget the bust's pool so it can be collected; the next request bakes again. */
export const releaseFigurePool = () => pending.delete(BUST_SPEC);
/** Forget the hand's pool likewise. */
export const releaseHandPool = () => pending.delete(HAND_SPEC);

export const getHandPool = (renderer: THREE.WebGLRenderer): Promise<FigurePool | null> =>
  getPool(renderer, HAND_SPEC, 'Hand');
