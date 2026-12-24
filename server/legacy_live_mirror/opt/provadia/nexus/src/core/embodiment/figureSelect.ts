/**
 * NEXUS — Figure Selection
 *
 * Turns the baked surface pool into the exact set of points the figure is
 * made of: evenly spaced, with no clumps and no holes.
 *
 * POISSON-DISK, NOT RANDOM
 *
 * A random subset of surface points has the density of whatever produced
 * them, and even a perfectly uniform random subset has holes — random points
 * cluster, and a cluster next to a gap is precisely the "dots with gaps" look
 * this is here to remove. Random sequential adsorption fixes it: walk the
 * candidates in random order and accept each only if no accepted point lies
 * within radius r. The result is blue noise — every point has neighbours at
 * roughly the same distance — and the dot size can be derived from r so that
 * neighbouring dots always touch.
 *
 * TWO DENSITIES
 *
 * Points a viewer can see (facing forward, above the bottom of the frame) are
 * selected at the full density. The back of the head and the chest below the
 * frame are selected at a fifth of it: they are occluded by the solid front
 * and exist only so a turning head never shows daylight through its edge.
 * Spending the budget where it is visible is what lets the face be dense.
 *
 * The work is chunked across animation frames so selecting ~200k points from
 * ~1M candidates never stalls the scene.
 */

import { isVisibleSurface, type FigurePool } from './figureBake';

export interface FigureCloud {
  positions: Float32Array;
  normals: Float32Array;
  count: number;
  /** Exclusion radius on the visible surface, local units. Drives dot size. */
  spacing: number;
}

/** Density of hidden surface relative to visible. */
const HIDDEN_DENSITY = 0.2;
/** Candidates processed per animation frame. */
const CHUNK = 28000;
/** Cell size for estimating surface area by occupancy, local m. */
const AREA_CELL = 0.01;
/** Initial guess at RSA packing: points ≈ FILL · area / r². Corrected by iteration. */
const FILL = 0.55;
/** Bounds of the pool, local m. Matches PACK_RANGE. */
const RANGE = 0.5;

const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

const shuffle = (array: Uint32Array, n: number) => {
  for (let i = n - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    const t = array[i];
    array[i] = array[j];
    array[j] = t;
  }
};

/**
 * Surface area from grid occupancy. A plane of area A crosses, on average
 * over orientations, 1.5·A/c² cubic cells of size c — so the number of cells
 * the candidates touch measures the area they cover.
 */
const estimateArea = (pos: Float32Array, order: Uint32Array, n: number): number => {
  const dim = Math.ceil((2 * RANGE) / AREA_CELL);
  const grid = new Uint8Array(dim * dim * dim);
  const cell = (v: number) => Math.min(dim - 1, Math.max(0, ((v + RANGE) / AREA_CELL) | 0));
  let occupied = 0;
  for (let k = 0; k < n; k++) {
    const i = order[k] * 3;
    const g = (cell(pos[i]) * dim + cell(pos[i + 1])) * dim + cell(pos[i + 2]);
    if (!grid[g]) {
      grid[g] = 1;
      occupied++;
    }
  }
  return (occupied * AREA_CELL * AREA_CELL) / 1.5;
};

/**
 * Random sequential adsorption over `order[0..n)` with exclusion radius r.
 *
 * Accepted points live in an open-addressed spatial hash keyed on integer
 * cell coordinates, with a linked list per cell. Keys are stored as doubles
 * so three 12-bit coordinates fit without the 31-bit limit of JS bitwise
 * arithmetic.
 */
const poisson = async (
  pos: Float32Array,
  order: Uint32Array,
  n: number,
  radius: number,
): Promise<{ accepted: Uint32Array; count: number }> => {
  const r = Math.max(radius, (2 * RANGE) / 4000);
  const inv = 1 / r;
  const r2 = r * r;

  let cap = 1 << 16;
  while (cap < n * 1.5 && cap < 1 << 22) cap <<= 1;
  const shift = 32 - Math.log2(cap);
  const mask = cap - 1;

  const keys = new Float64Array(cap).fill(-1);
  const heads = new Int32Array(cap);
  const next = new Int32Array(n);
  const accepted = new Uint32Array(n);
  let count = 0;

  const slot = (kx: number, ky: number, kz: number, key: number): number => {
    let h = (Math.imul(kx, 73856093) ^ Math.imul(ky, 19349663) ^ Math.imul(kz, 83492791)) >>> shift;
    while (keys[h] !== -1 && keys[h] !== key) h = (h + 1) & mask;
    return h;
  };

  for (let o = 0; o < n; o++) {
    if (o > 0 && o % CHUNK === 0) await nextFrame();

    const i = order[o] * 3;
    const x = pos[i];
    const y = pos[i + 1];
    const z = pos[i + 2];
    // +1 keeps every neighbour coordinate non-negative.
    const cx = (((x + RANGE) * inv) | 0) + 1;
    const cy = (((y + RANGE) * inv) | 0) + 1;
    const cz = (((z + RANGE) * inv) | 0) + 1;

    let ok = true;
    neighbours: for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dz = -1; dz <= 1; dz++) {
          const kx = cx + dx;
          const ky = cy + dy;
          const kz = cz + dz;
          const key = kx * 16777216 + ky * 4096 + kz;
          const h = slot(kx, ky, kz, key);
          if (keys[h] === -1) continue;
          for (let a = heads[h]; a !== -1; a = next[a]) {
            const j = accepted[a] * 3;
            const ex = pos[j] - x;
            const ey = pos[j + 1] - y;
            const ez = pos[j + 2] - z;
            if (ex * ex + ey * ey + ez * ez < r2) {
              ok = false;
              break neighbours;
            }
          }
        }
      }
    }
    if (!ok) continue;

    const key = cx * 16777216 + cy * 4096 + cz;
    const h = slot(cx, cy, cz, key);
    if (keys[h] === -1) {
      keys[h] = key;
      heads[h] = -1;
    }
    next[count] = heads[h];
    heads[h] = count;
    accepted[count] = order[o];
    count++;
  }

  return { accepted, count };
};

/**
 * Hit a target count with RSA by correcting the radius.
 *
 * Accepted density scales with 1/r², so each pass rescales r by
 * √(accepted / target). The tolerance is tight — within 5% over — because
 * the surplus is trimmed, and every trimmed point is a hole exactly one bead
 * wide. An earlier tolerance of 20% left the face visibly flecked. The pass
 * with the smallest count still at or above the target wins; if none reaches
 * it, the remainder is padded from the pool.
 */
const fit = async (
  pos: Float32Array,
  order: Uint32Array,
  n: number,
  target: number,
  initialRadius: number,
): Promise<{ indices: Uint32Array; radius: number }> => {
  const indices = new Uint32Array(Math.max(0, target));
  if (target <= 0 || n === 0) return { indices, radius: initialRadius };

  let radius = initialRadius;
  let best: { accepted: Uint32Array; count: number; radius: number } | null = null;

  for (let pass = 0; pass < 4; pass++) {
    const result = await poisson(pos, order, n, radius);
    const ratio = result.count / target;

    if (result.count >= target && (!best || best.count < target || result.count < best.count)) {
      best = { ...result, radius };
    } else if (!best) {
      best = { ...result, radius };
    }

    if (ratio >= 1 && ratio <= 1.05) break;
    // Every candidate accepted: the pool is the limit, not the radius.
    if (ratio < 1 && result.count >= n * 0.9) break;

    radius *= Math.sqrt(Math.min(2.5, Math.max(0.35, ratio))) * (ratio < 1 ? 0.985 : 1.005);
  }

  const chosen = best!;
  const take = Math.min(target, chosen.count);
  indices.set(chosen.accepted.subarray(0, take));
  for (let k = take; k < target; k++) indices[k] = order[(Math.random() * n) | 0];

  return { indices, radius: chosen.radius };
};

export const selectFigure = async (
  pool: FigurePool,
  target: number,
  isVisible: (y: number, nz: number) => boolean = isVisibleSurface,
): Promise<FigureCloud> => {
  const { positions: pos, normals: nor, count: total } = pool;

  const visible = new Uint32Array(total);
  const hidden = new Uint32Array(total);
  let nv = 0;
  let nh = 0;
  for (let i = 0; i < total; i++) {
    if (isVisible(pos[i * 3 + 1], nor[i * 3 + 2])) visible[nv++] = i;
    else hidden[nh++] = i;
  }
  shuffle(visible, nv);
  shuffle(hidden, nh);

  const areaVisible = estimateArea(pos, visible, nv);
  const areaHidden = estimateArea(pos, hidden, nh);
  const weighted = areaVisible + areaHidden * HIDDEN_DENSITY || 1;

  const targetVisible = Math.round((target * areaVisible) / weighted);
  const targetHidden = target - targetVisible;
  const radius = Math.sqrt((FILL * areaVisible) / Math.max(1, targetVisible));

  await nextFrame();
  const front = await fit(pos, visible, nv, targetVisible, radius);
  const back = await fit(pos, hidden, nh, targetHidden, radius / Math.sqrt(HIDDEN_DENSITY));

  const all = new Uint32Array(target);
  all.set(front.indices);
  all.set(back.indices, front.indices.length);
  // Order is how particles are assigned to cards and to the scaffold layer;
  // shuffling spreads every card's particles across the whole figure.
  shuffle(all, target);

  const positions = new Float32Array(target * 3);
  const normals = new Float32Array(target * 3);
  for (let k = 0; k < target; k++) {
    const i = all[k] * 3;
    positions[k * 3] = pos[i];
    positions[k * 3 + 1] = pos[i + 1];
    positions[k * 3 + 2] = pos[i + 2];
    normals[k * 3] = nor[i];
    normals[k * 3 + 1] = nor[i + 1];
    normals[k * 3 + 2] = nor[i + 2];
  }

  return { positions, normals, count: target, spacing: front.radius };
};
