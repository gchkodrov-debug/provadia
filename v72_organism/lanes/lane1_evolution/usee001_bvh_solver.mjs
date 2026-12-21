// PROVADIA v72 — Lane 1: USEE-001 3D Parcel / Setback / Sightline SAH-BVH & Zoning Solver
// Features:
//   - Top-down Surface Area Heuristic (SAH) + Midpoint fallback 3D AABB BVHNode builder
//   - Exact Kay-Kajiya slab ray-AABB intersection & BVH sightline occlusion solver
//   - 2D/3D polygon parcel setback inset, Shoelace polygon area, FAR & Solar-Shadow Envelope solver
// A PROVADIA Production.

const EPSILON = 1e-12;

export function toVec3(v) {
  if (Array.isArray(v)) {
    return { x: Number(v[0]), y: Number(v[1]), z: Number(v[2]) };
  }
  return { x: Number(v.x), y: Number(v.y), z: Number(v.z) };
}

export function toPoint2D(p) {
  if (Array.isArray(p)) {
    return { x: Number(p[0]), y: Number(p[1]) };
  }
  const x = Number(p.x);
  const y = p.y !== undefined ? Number(p.y) : Number(p.z);
  return { x, y };
}

export function normalizeParcelBox(raw, fallbackIdx = 0) {
  const pA = toVec3(raw.min);
  const pB = toVec3(raw.max);
  const min = {
    x: Math.min(pA.x, pB.x),
    y: Math.min(pA.y, pB.y),
    z: Math.min(pA.z, pB.z),
  };
  const max = {
    x: Math.max(pA.x, pB.x),
    y: Math.max(pA.y, pB.y),
    z: Math.max(pA.z, pB.z),
  };
  const centroid = {
    x: 0.5 * (min.x + max.x),
    y: 0.5 * (min.y + max.y),
    z: 0.5 * (min.z + max.z),
  };
  return {
    id: String(raw.id ?? `PARCEL-${String(fallbackIdx).padStart(3, '0')}`),
    min,
    max,
    centroid,
    meta: raw.meta || null,
  };
}

export function createEmptyBounds() {
  return {
    min: { x: Infinity, y: Infinity, z: Infinity },
    max: { x: -Infinity, y: -Infinity, z: -Infinity },
  };
}

export function expandBounds(target, box) {
  if (box.min.x < target.min.x) target.min.x = box.min.x;
  if (box.min.y < target.min.y) target.min.y = box.min.y;
  if (box.min.z < target.min.z) target.min.z = box.min.z;
  if (box.max.x > target.max.x) target.max.x = box.max.x;
  if (box.max.y > target.max.y) target.max.y = box.max.y;
  if (box.max.z > target.max.z) target.max.z = box.max.z;
  return target;
}

export function unionBounds(a, b) {
  return {
    min: {
      x: Math.min(a.min.x, b.min.x),
      y: Math.min(a.min.y, b.min.y),
      z: Math.min(a.min.z, b.min.z),
    },
    max: {
      x: Math.max(a.max.x, b.max.x),
      y: Math.max(a.max.y, b.max.y),
      z: Math.max(a.max.z, b.max.z),
    },
  };
}

export function aabbSurfaceArea(bounds) {
  const dx = Math.max(0, bounds.max.x - bounds.min.x);
  const dy = Math.max(0, bounds.max.y - bounds.min.y);
  const dz = Math.max(0, bounds.max.z - bounds.min.z);
  return 2 * (dx * dy + dy * dz + dz * dx);
}

export function aabbVolume(bounds) {
  const dx = Math.max(0, bounds.max.x - bounds.min.x);
  const dy = Math.max(0, bounds.max.y - bounds.min.y);
  const dz = Math.max(0, bounds.max.z - bounds.min.z);
  return dx * dy * dz;
}

export class BVHNode {
  constructor({
    bounds,
    left = null,
    right = null,
    parcels = null,
    splitAxis = -1,
    splitPos = null,
    sahCost = 0,
    depth = 0,
  }) {
    this.bounds = bounds;
    this.left = left;
    this.right = right;
    this.parcels = parcels;
    this.isLeaf = Boolean(parcels && !left && !right);
    this.splitAxis = splitAxis;
    this.splitPos = splitPos;
    this.sahCost = sahCost;
    this.depth = depth;
    this.primitiveCount = this.isLeaf
      ? parcels.length
      : (left ? left.primitiveCount : 0) + (right ? right.primitiveCount : 0);
    this.subtreeNodeCount = 1 + (left ? left.subtreeNodeCount : 0) + (right ? right.subtreeNodeCount : 0);
  }

  checkSightline(origin, target, opts = {}) {
    return checkSightline(this, origin, target, opts);
  }
}

const AXIS_KEYS = ['x', 'y', 'z'];

function computeGroupBounds(items) {
  const b = createEmptyBounds();
  for (let i = 0; i < items.length; i++) {
    expandBounds(b, items[i]);
  }
  return b;
}

function buildBVHRecursive(items, depth, opts) {
  const { maxLeafSize, traversalCost, intersectionCost, maxDepth } = opts;
  const nodeBounds = computeGroupBounds(items);
  const count = items.length;
  const leafCost = count * intersectionCost;

  if (count <= maxLeafSize || depth >= maxDepth) {
    return new BVHNode({
      bounds: nodeBounds,
      parcels: items,
      sahCost: leafCost,
      depth,
    });
  }

  const parentArea = aabbSurfaceArea(nodeBounds);
  let bestCost = Infinity;
  let bestAxis = -1;
  let bestSplitIndex = -1;
  let bestSorted = null;

  if (parentArea > EPSILON) {
    // Exact sweep Surface Area Heuristic across all 3 axes
    for (let axis = 0; axis < 3; axis++) {
      const key = AXIS_KEYS[axis];
      const sorted = items.slice().sort((a, b) => {
        const diff = a.centroid[key] - b.centroid[key];
        return diff !== 0 ? diff : a.id.localeCompare(b.id);
      });

      const rightAreas = new Float64Array(count);
      let accRight = createEmptyBounds();
      for (let i = count - 1; i >= 1; i--) {
        accRight = unionBounds(accRight, sorted[i]);
        rightAreas[i] = aabbSurfaceArea(accRight);
      }

      let accLeft = createEmptyBounds();
      for (let i = 0; i < count - 1; i++) {
        accLeft = unionBounds(accLeft, sorted[i]);
        const leftArea = aabbSurfaceArea(accLeft);
        const leftCount = i + 1;
        const rightCount = count - leftCount;
        const cost =
          traversalCost +
          intersectionCost * ((leftArea * leftCount + rightAreas[i + 1] * rightCount) / parentArea);

        if (cost < bestCost) {
          bestCost = cost;
          bestAxis = axis;
          bestSplitIndex = i + 1;
          bestSorted = sorted;
        }
      }
    }
  }

  // Midpoint fallback along maximum centroid extent if SAH finds degenerate bounds or higher cost than large leaf
  if (bestAxis === -1 || (bestCost >= leafCost && count > maxLeafSize * 2)) {
    let centroidBounds = createEmptyBounds();
    for (let i = 0; i < count; i++) {
      const c = items[i].centroid;
      expandBounds(centroidBounds, { min: c, max: c });
    }
    const ex = centroidBounds.max.x - centroidBounds.min.x;
    const ey = centroidBounds.max.y - centroidBounds.min.y;
    const ez = centroidBounds.max.z - centroidBounds.min.z;
    bestAxis = ex >= ey && ex >= ez ? 0 : ey >= ez ? 1 : 2;
    const key = AXIS_KEYS[bestAxis];
    bestSorted = items.slice().sort((a, b) => {
      const diff = a.centroid[key] - b.centroid[key];
      return diff !== 0 ? diff : a.id.localeCompare(b.id);
    });
    const midCoord = 0.5 * (centroidBounds.min[key] + centroidBounds.max[key]);
    let midIdx = bestSorted.findIndex((p) => p.centroid[key] > midCoord);
    if (midIdx <= 0 || midIdx >= count) {
      midIdx = count >> 1;
    }
    bestSplitIndex = midIdx;
  }

  if (bestCost >= leafCost && count <= maxLeafSize * 2) {
    return new BVHNode({
      bounds: nodeBounds,
      parcels: items,
      sahCost: leafCost,
      depth,
    });
  }

  const key = AXIS_KEYS[bestAxis];
  const leftItems = bestSorted.slice(0, bestSplitIndex);
  const rightItems = bestSorted.slice(bestSplitIndex);
  const splitPos = 0.5 * (
    leftItems[leftItems.length - 1].centroid[key] +
    rightItems[0].centroid[key]
  );

  const leftNode = buildBVHRecursive(leftItems, depth + 1, opts);
  const rightNode = buildBVHRecursive(rightItems, depth + 1, opts);

  return new BVHNode({
    bounds: nodeBounds,
    left: leftNode,
    right: rightNode,
    splitAxis: bestAxis,
    splitPos,
    sahCost: Number.isFinite(bestCost) ? bestCost : leafCost,
    depth,
  });
}

/**
 * Build a top-down Surface Area Heuristic (SAH) / midpoint 3D AABB BVH over parcel/building boxes.
 */
export function buildParcelBVH(rawParcels = [], options = {}) {
  if (!Array.isArray(rawParcels) || rawParcels.length === 0) {
    throw new RangeError('buildParcelBVH requires a non-empty array of 3D parcel boxes');
  }
  const normalized = rawParcels.map((p, idx) => normalizeParcelBox(p, idx));
  const opts = {
    maxLeafSize: Number.isInteger(options.maxLeafSize) && options.maxLeafSize >= 1 ? options.maxLeafSize : 2,
    traversalCost: Number.isFinite(options.traversalCost) ? options.traversalCost : 1.0,
    intersectionCost: Number.isFinite(options.intersectionCost) ? options.intersectionCost : 1.5,
    maxDepth: Number.isInteger(options.maxDepth) ? options.maxDepth : 48,
  };
  return buildBVHRecursive(normalized, 0, opts);
}

/**
 * Exact Kay-Kajiya slab ray-AABB intersection on ray P(t) = origin + t * dir for t in [tMin, tMax].
 * Assumes dir is normalized (or any non-zero vector; t is measured in units of |dir|).
 * Returns { tNear, tFar, tHit } or null if no intersection in [tMin, tMax].
 */
export function intersectRayAABB(origin, dir, bounds, tMin = 0, tMax = Infinity) {
  let tNear = tMin;
  let tFar = tMax;

  for (let axis = 0; axis < 3; axis++) {
    const k = AXIS_KEYS[axis];
    const o = origin[k];
    const d = dir[k];
    const bMin = bounds.min[k];
    const bMax = bounds.max[k];

    if (Math.abs(d) < 1e-15) {
      if (o < bMin || o > bMax) {
        return null;
      }
    } else {
      const invD = 1.0 / d;
      let t1 = (bMin - o) * invD;
      let t2 = (bMax - o) * invD;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      if (t1 > tNear) tNear = t1;
      if (t2 < tFar) tFar = t2;
      if (tNear > tFar) {
        return null;
      }
    }
  }

  return {
    tNear,
    tFar,
    tHit: tNear,
  };
}

function mergeBlockedIntervals(intervals, maxLen) {
  if (intervals.length === 0 || maxLen <= 0) return 0;
  const sorted = intervals
    .map(([a, b]) => [Math.max(0, Math.min(maxLen, a)), Math.max(0, Math.min(maxLen, b))])
    .filter(([a, b]) => b > a)
    .sort((u, v) => u[0] - v[0]);
  if (sorted.length === 0) return 0;

  let blocked = 0;
  let curStart = sorted[0][0];
  let curEnd = sorted[0][1];
  for (let i = 1; i < sorted.length; i++) {
    const [s, e] = sorted[i];
    if (s <= curEnd) {
      if (e > curEnd) curEnd = e;
    } else {
      blocked += curEnd - curStart;
      curStart = s;
      curEnd = e;
    }
  }
  blocked += curEnd - curStart;
  return blocked;
}

/**
 * Exact BVH traversal sightline occlusion solver between origin and target.
 */
export function checkSightline(bvhOrParcels, rawOrigin, rawTarget, opts = {}) {
  const bvh = bvhOrParcels instanceof BVHNode ? bvhOrParcels : buildParcelBVH(bvhOrParcels);
  const origin = toVec3(rawOrigin);
  const target = toVec3(rawTarget);

  const dx = target.x - origin.x;
  const dy = target.y - origin.y;
  const dz = target.z - origin.z;
  const totalDistance = Math.hypot(dx, dy, dz);

  if (totalDistance < EPSILON) {
    return {
      occluded: false,
      clear: true,
      hitDistance: null,
      blockingParcelId: null,
      clearCorridorRatio: 1,
      freeSpanRatio: 1,
      totalDistance: 0,
      nodesVisited: 0,
      leafTests: 0,
    };
  }

  const dir = {
    x: dx / totalDistance,
    y: dy / totalDistance,
    z: dz / totalDistance,
  };

  const tMin = opts.tMin !== undefined ? Number(opts.tMin) : 1e-9;
  const tMaxSegment = opts.tMax !== undefined ? Number(opts.tMax) : totalDistance - 1e-9;
  const ignoreSet = opts.ignoreIds ? new Set(opts.ignoreIds.map(String)) : null;

  let closestHitT = Infinity;
  let blockingParcelId = null;
  let hitExitT = null;
  let nodesVisited = 0;
  let leafTests = 0;

  // Stack-based front-to-back BVH traversal
  const stack = [bvh];
  while (stack.length > 0) {
    const node = stack.pop();
    nodesVisited++;

    const searchUpper = Math.min(tMaxSegment, closestHitT);
    const boxHit = intersectRayAABB(origin, dir, node.bounds, tMin, searchUpper);
    if (!boxHit) continue;

    if (node.isLeaf) {
      const prims = node.parcels;
      for (let i = 0; i < prims.length; i++) {
        const parcel = prims[i];
        if (ignoreSet && ignoreSet.has(parcel.id)) continue;
        leafTests++;
        const hit = intersectRayAABB(origin, dir, parcel, tMin, Math.min(tMaxSegment, closestHitT));
        if (hit) {
          const isCloser =
            hit.tHit < closestHitT - 1e-13 ||
            (Math.abs(hit.tHit - closestHitT) <= 1e-13 &&
              (blockingParcelId === null || parcel.id.localeCompare(blockingParcelId) < 0));
          if (isCloser) {
            closestHitT = hit.tHit;
            blockingParcelId = parcel.id;
            hitExitT = hit.tFar;
          }
        }
      }
    } else {
      const upper = Math.min(tMaxSegment, closestHitT);
      const hitL = node.left ? intersectRayAABB(origin, dir, node.left.bounds, tMin, upper) : null;
      const hitR = node.right ? intersectRayAABB(origin, dir, node.right.bounds, tMin, upper) : null;

      if (hitL && hitR) {
        // Push farther child first so nearer child is popped and visited first
        if (hitL.tNear <= hitR.tNear) {
          stack.push(node.right);
          stack.push(node.left);
        } else {
          stack.push(node.left);
          stack.push(node.right);
        }
      } else if (hitL) {
        stack.push(node.left);
      } else if (hitR) {
        stack.push(node.right);
      }
    }
  }

  // Also collect all interval overlaps along [tMin, tMaxSegment] via BVH to compute exact freeSpanRatio
  const blockedIntervals = [];
  if (blockingParcelId !== null) {
    const spanStack = [bvh];
    while (spanStack.length > 0) {
      const node = spanStack.pop();
      if (!intersectRayAABB(origin, dir, node.bounds, tMin, tMaxSegment)) continue;
      if (node.isLeaf) {
        for (let i = 0; i < node.parcels.length; i++) {
          const p = node.parcels[i];
          if (ignoreSet && ignoreSet.has(p.id)) continue;
          const h = intersectRayAABB(origin, dir, p, tMin, tMaxSegment);
          if (h) blockedIntervals.push([h.tNear, h.tFar]);
        }
      } else {
        if (node.left) spanStack.push(node.left);
        if (node.right) spanStack.push(node.right);
      }
    }
  }

  const occluded = blockingParcelId !== null;
  const hitDistance = occluded ? closestHitT : null;
  const clearCorridorRatio = occluded
    ? Math.max(0, Math.min(1, closestHitT / totalDistance))
    : 1.0;
  const blockedLen = occluded ? mergeBlockedIntervals(blockedIntervals, totalDistance) : 0;
  const freeSpanRatio = Math.max(0, Math.min(1, (totalDistance - blockedLen) / totalDistance));

  const hitPoint = occluded
    ? {
        x: origin.x + dir.x * closestHitT,
        y: origin.y + dir.y * closestHitT,
        z: origin.z + dir.z * closestHitT,
      }
    : null;

  return {
    occluded,
    clear: !occluded,
    hitDistance,
    exitDistance: occluded ? hitExitT : null,
    blockingParcelId,
    clearCorridorRatio,
    freeSpanRatio,
    totalDistance,
    hitPoint,
    nodesVisited,
    leafTests,
  };
}

/**
 * Reference O(N) brute-force ray-AABB occlusion solver for exact verification against SAH-BVH.
 */
export function bruteForceSightline(rawParcels, rawOrigin, rawTarget, opts = {}) {
  const parcels = rawParcels.map((p, idx) => normalizeParcelBox(p, idx));
  const origin = toVec3(rawOrigin);
  const target = toVec3(rawTarget);

  const dx = target.x - origin.x;
  const dy = target.y - origin.y;
  const dz = target.z - origin.z;
  const totalDistance = Math.hypot(dx, dy, dz);

  if (totalDistance < EPSILON) {
    return {
      occluded: false,
      clear: true,
      hitDistance: null,
      blockingParcelId: null,
      clearCorridorRatio: 1,
      freeSpanRatio: 1,
      totalDistance: 0,
    };
  }

  const dir = {
    x: dx / totalDistance,
    y: dy / totalDistance,
    z: dz / totalDistance,
  };
  const tMin = opts.tMin !== undefined ? Number(opts.tMin) : 1e-9;
  const tMaxSegment = opts.tMax !== undefined ? Number(opts.tMax) : totalDistance - 1e-9;
  const ignoreSet = opts.ignoreIds ? new Set(opts.ignoreIds.map(String)) : null;

  let closestHitT = Infinity;
  let blockingParcelId = null;
  const intervals = [];

  for (let i = 0; i < parcels.length; i++) {
    const parcel = parcels[i];
    if (ignoreSet && ignoreSet.has(parcel.id)) continue;
    const hit = intersectRayAABB(origin, dir, parcel, tMin, tMaxSegment);
    if (hit) {
      intervals.push([hit.tNear, hit.tFar]);
      const isCloser =
        hit.tHit < closestHitT - 1e-13 ||
        (Math.abs(hit.tHit - closestHitT) <= 1e-13 &&
          (blockingParcelId === null || parcel.id.localeCompare(blockingParcelId) < 0));
      if (isCloser) {
        closestHitT = hit.tHit;
        blockingParcelId = parcel.id;
      }
    }
  }

  const occluded = blockingParcelId !== null;
  const blockedLen = occluded ? mergeBlockedIntervals(intervals, totalDistance) : 0;
  return {
    occluded,
    clear: !occluded,
    hitDistance: occluded ? closestHitT : null,
    blockingParcelId,
    clearCorridorRatio: occluded ? Math.max(0, Math.min(1, closestHitT / totalDistance)) : 1.0,
    freeSpanRatio: Math.max(0, Math.min(1, (totalDistance - blockedLen) / totalDistance)),
    totalDistance,
  };
}

/**
 * Exact 2D Shoelace Polygon Area, Signed Area, Orientation, Perimeter & Centroid.
 */
export function computeShoelacePolygon(rawPolygon = []) {
  const pts = rawPolygon.map(toPoint2D);
  const n = pts.length;
  if (n < 3) {
    return { area: 0, signedArea: 0, perimeter: 0, orientation: 'DEGENERATE', centroid: { x: 0, y: 0 } };
  }

  let twiceSignedArea = 0;
  let perimeter = 0;
  let cxAcc = 0;
  let cyAcc = 0;

  for (let i = 0; i < n; i++) {
    const p0 = pts[i];
    const p1 = pts[(i + 1) % n];
    const cross = p0.x * p1.y - p1.x * p0.y;
    twiceSignedArea += cross;
    perimeter += Math.hypot(p1.x - p0.x, p1.y - p0.y);
    cxAcc += (p0.x + p1.x) * cross;
    cyAcc += (p0.y + p1.y) * cross;
  }

  const signedArea = 0.5 * twiceSignedArea;
  const area = Math.abs(signedArea);
  const centroid = area > EPSILON
    ? { x: cxAcc / (3 * twiceSignedArea), y: cyAcc / (3 * twiceSignedArea) }
    : {
        x: pts.reduce((s, p) => s + p.x, 0) / n,
        y: pts.reduce((s, p) => s + p.y, 0) / n,
      };

  return {
    area,
    signedArea,
    perimeter,
    orientation: signedArea >= 0 ? 'CCW' : 'CW',
    centroid,
  };
}

function isPolygonConvexCCW(pts) {
  const n = pts.length;
  if (n < 3) return false;
  for (let i = 0; i < n; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % n];
    const c = pts[(i + 2) % n];
    const cross = (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x);
    if (cross < -1e-9) return false;
  }
  return true;
}

function clipPolygonByHalfPlane(poly, pointOnLine, inwardNormal) {
  const n = poly.length;
  if (n === 0) return [];
  const out = [];
  const dist = (p) => (p.x - pointOnLine.x) * inwardNormal.x + (p.y - pointOnLine.y) * inwardNormal.y;

  for (let i = 0; i < n; i++) {
    const cur = poly[i];
    const prev = poly[(i + n - 1) % n];
    const dCur = dist(cur);
    const dPrev = dist(prev);

    if (dCur >= -1e-11) {
      if (dPrev < -1e-11) {
        const t = dPrev / (dPrev - dCur);
        out.push({
          x: prev.x + t * (cur.x - prev.x),
          y: prev.y + t * (cur.y - prev.y),
        });
      }
      out.push(cur);
    } else if (dPrev >= -1e-11) {
      const t = dPrev / (dPrev - dCur);
      out.push({
        x: prev.x + t * (cur.x - prev.x),
        y: prev.y + t * (cur.y - prev.y),
      });
    }
  }
  return out;
}

function intersectOffsetLines2D(p1, d1, p2, d2) {
  const denom = d1.x * d2.y - d1.y * d2.x;
  if (Math.abs(denom) < 1e-10) {
    return { x: 0.5 * (p1.x + p2.x), y: 0.5 * (p1.y + p2.y) };
  }
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const t = (dx * d2.y - dy * d2.x) / denom;
  return {
    x: p1.x + t * d1.x,
    y: p1.y + t * d1.y,
  };
}

/**
 * 2D/3D Polygon Parcel Setback Inset Solver.
 * Supports uniform numeric setback OR per-edge setbacks array `[d0, d1, ...]`
 * plus optional 3D extrusion (`baseElevation`, `podiumHeight`, `towerStepback`, `maxHeight`).
 */
export function computeParcelSetback(rawPolygon = [], setbackSpec = 3.0, envelope3dOpts = {}) {
  const basePts = rawPolygon.map(toPoint2D);
  if (basePts.length < 3) {
    throw new RangeError('computeParcelSetback requires a polygon with at least 3 vertices');
  }

  const baseStats = computeShoelacePolygon(basePts);
  // Ensure CCW winding for deterministic inward normal n = (-dy/L, dx/L)
  const ccwPts = baseStats.signedArea >= 0 ? basePts : basePts.slice().reverse();
  const n = ccwPts.length;

  let edgeSetbacks;
  if (typeof setbackSpec === 'number') {
    edgeSetbacks = new Array(n).fill(Math.max(0, setbackSpec));
  } else if (Array.isArray(setbackSpec)) {
    if (baseStats.signedArea >= 0) {
      edgeSetbacks = ccwPts.map((_, i) => Math.max(0, Number(setbackSpec[i % setbackSpec.length] ?? 0)));
    } else {
      // Reversed winding reverses edge order
      edgeSetbacks = ccwPts.map((_, i) => {
        const origIdx = (n - 1 - i) % setbackSpec.length;
        return Math.max(0, Number(setbackSpec[origIdx] ?? 0));
      });
    }
  } else if (setbackSpec && typeof setbackSpec === 'object') {
    const front = Math.max(0, Number(setbackSpec.front ?? 3));
    const rear = Math.max(0, Number(setbackSpec.rear ?? front));
    const side = Math.max(0, Number(setbackSpec.side ?? front));
    edgeSetbacks = ccwPts.map((_, i) => (i === 0 ? front : i === Math.floor(n / 2) ? rear : side));
  } else {
    edgeSetbacks = new Array(n).fill(0);
  }

  const offsetLines = [];
  for (let i = 0; i < n; i++) {
    const a = ccwPts[i];
    const b = ccwPts[(i + 1) % n];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    if (len < EPSILON) continue;
    const dir = { x: dx / len, y: dy / len };
    const inwardNormal = { x: -dir.y, y: dir.x };
    const d = edgeSetbacks[i];
    const anchor = {
      x: a.x + inwardNormal.x * d,
      y: a.y + inwardNormal.y * d,
    };
    offsetLines.push({ anchor, dir, inwardNormal, setback: d });
  }

  let insetPolygon = [];
  if (isPolygonConvexCCW(ccwPts)) {
    let clipped = ccwPts.slice();
    for (let i = 0; i < offsetLines.length; i++) {
      clipped = clipPolygonByHalfPlane(clipped, offsetLines[i].anchor, offsetLines[i].inwardNormal);
      if (clipped.length < 3) {
        clipped = [];
        break;
      }
    }
    // Deduplicate near-coincident vertices
    for (let i = 0; i < clipped.length; i++) {
      const prev = insetPolygon[insetPolygon.length - 1];
      if (!prev || Math.hypot(clipped[i].x - prev.x, clipped[i].y - prev.y) > 1e-8) {
        insetPolygon.push(clipped[i]);
      }
    }
    if (
      insetPolygon.length >= 2 &&
      Math.hypot(
        insetPolygon[0].x - insetPolygon[insetPolygon.length - 1].x,
        insetPolygon[0].y - insetPolygon[insetPolygon.length - 1].y
      ) <= 1e-8
    ) {
      insetPolygon.pop();
    }
  } else {
    const m = offsetLines.length;
    for (let i = 0; i < m; i++) {
      const prevLine = offsetLines[(i + m - 1) % m];
      const curLine = offsetLines[i];
      insetPolygon.push(intersectOffsetLines2D(prevLine.anchor, prevLine.dir, curLine.anchor, curLine.dir));
    }
  }

  const insetStats = insetPolygon.length >= 3
    ? computeShoelacePolygon(insetPolygon)
    : { area: 0, signedArea: 0, perimeter: 0, orientation: 'COLLAPSED', centroid: baseStats.centroid };

  const baseElevation = Number.isFinite(envelope3dOpts.baseElevation) ? envelope3dOpts.baseElevation : 0;
  const maxHeight = Number.isFinite(envelope3dOpts.maxHeight) ? envelope3dOpts.maxHeight : 36;
  const podiumHeight = Number.isFinite(envelope3dOpts.podiumHeight)
    ? Math.min(maxHeight, envelope3dOpts.podiumHeight)
    : maxHeight;
  const towerStepback = Number.isFinite(envelope3dOpts.towerStepback) ? envelope3dOpts.towerStepback : 0;

  let envelope3D = null;
  if (insetPolygon.length >= 3 && insetStats.area > EPSILON) {
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (const pt of insetPolygon) {
      if (pt.x < minX) minX = pt.x;
      if (pt.x > maxX) maxX = pt.x;
      if (pt.y < minZ) minZ = pt.y;
      if (pt.y > maxZ) maxZ = pt.y;
    }

    const podiumVolume = insetStats.area * podiumHeight;
    let towerPolygon = insetPolygon;
    let towerArea = insetStats.area;
    if (towerStepback > 0 && maxHeight > podiumHeight) {
      const towerInset = computeParcelSetback(insetPolygon, towerStepback, { maxHeight: maxHeight - podiumHeight });
      towerPolygon = towerInset.insetPolygon;
      towerArea = towerInset.buildableArea;
    }
    const towerHeight = Math.max(0, maxHeight - podiumHeight);
    const towerVolume = towerArea * towerHeight;

    envelope3D = {
      aabb: {
        min: { x: minX, y: baseElevation, z: minZ },
        max: { x: maxX, y: baseElevation + maxHeight, z: maxZ },
      },
      podium: {
        footprintXZ: insetPolygon.map((p) => ({ x: p.x, z: p.y })),
        minY: baseElevation,
        maxY: baseElevation + podiumHeight,
        volume: podiumVolume,
      },
      tower: towerHeight > 0
        ? {
            footprintXZ: towerPolygon.map((p) => ({ x: p.x, z: p.y })),
            minY: baseElevation + podiumHeight,
            maxY: baseElevation + maxHeight,
            volume: towerVolume,
          }
        : null,
      totalEnvelopeVolume: podiumVolume + towerVolume,
    };
  }

  return {
    lotArea: baseStats.area,
    lotPerimeter: baseStats.perimeter,
    buildableArea: insetStats.area,
    buildablePerimeter: insetStats.perimeter,
    buildableRatio: baseStats.area > EPSILON ? insetStats.area / baseStats.area : 0,
    insetPolygon,
    envelope3D,
  };
}

/**
 * Floor-Area-Ratio (FAR), Lot Coverage, Story Stacking & Buildable Massing Solver.
 */
export function solveParcelFAR(rawPolygon, zoning = {}) {
  const setback = zoning.setback !== undefined ? zoning.setback : 3.0;
  const maxFAR = Number.isFinite(zoning.maxFAR) ? zoning.maxFAR : 4.5;
  const maxHeight = Number.isFinite(zoning.maxHeight) ? zoning.maxHeight : 45.0;
  const floorHeight = Number.isFinite(zoning.floorToFloorHeight) && zoning.floorToFloorHeight > 0
    ? zoning.floorToFloorHeight
    : 3.5;
  const maxLotCoverage = Number.isFinite(zoning.maxLotCoverage)
    ? Math.max(0, Math.min(1, zoning.maxLotCoverage))
    : 0.75;

  const setbackResult = computeParcelSetback(rawPolygon, setback, { maxHeight });
  const lotArea = setbackResult.lotArea;
  const maxPermittedGFA = lotArea * maxFAR;
  const maxFootprintByCoverage = lotArea * maxLotCoverage;
  const maxPlateArea = Math.min(setbackResult.buildableArea, maxFootprintByCoverage);
  const maxStoriesByHeight = Math.max(0, Math.floor(maxHeight / floorHeight));

  if (lotArea <= EPSILON || maxPlateArea <= EPSILON || maxStoriesByHeight === 0 || maxPermittedGFA <= 0) {
    return {
      feasible: false,
      lotArea,
      buildableFootprintArea: setbackResult.buildableArea,
      effectivePlateArea: 0,
      maxPermittedGFA,
      achievedGFA: 0,
      achievedFAR: 0,
      maxFAR,
      lotCoverageRatio: 0,
      storyCount: 0,
      totalBuildingHeight: 0,
      floorPlates: [],
    };
  }

  const fullFloors = Math.min(maxStoriesByHeight, Math.floor(maxPermittedGFA / maxPlateArea));
  const remainderGFA = Math.max(0, maxPermittedGFA - fullFloors * maxPlateArea);
  const hasPartialTopFloor = fullFloors < maxStoriesByHeight && remainderGFA > 1e-3;

  const floorPlates = [];
  let achievedGFA = 0;
  for (let s = 0; s < fullFloors; s++) {
    floorPlates.push({
      level: s + 1,
      elevationY: s * floorHeight,
      ceilingY: (s + 1) * floorHeight,
      gfa: maxPlateArea,
    });
    achievedGFA += maxPlateArea;
  }
  if (hasPartialTopFloor) {
    const topArea = Math.min(maxPlateArea, remainderGFA);
    floorPlates.push({
      level: fullFloors + 1,
      elevationY: fullFloors * floorHeight,
      ceilingY: (fullFloors + 1) * floorHeight,
      gfa: topArea,
    });
    achievedGFA += topArea;
  }

  const storyCount = floorPlates.length;
  const achievedFAR = achievedGFA / lotArea;

  return {
    feasible: storyCount > 0,
    lotArea,
    buildableFootprintArea: setbackResult.buildableArea,
    effectivePlateArea: maxPlateArea,
    maxPermittedGFA,
    achievedGFA,
    achievedFAR,
    maxFAR,
    farUtilization: maxFAR > 0 ? achievedFAR / maxFAR : 0,
    lotCoverageRatio: maxPlateArea / lotArea,
    maxLotCoverage,
    storyCount,
    maxStoriesByHeight,
    totalBuildingHeight: storyCount * floorHeight,
    maxHeight,
    compliant: achievedFAR <= maxFAR + 1e-9 && storyCount * floorHeight <= maxHeight + 1e-9,
    floorPlates,
  };
}

/**
 * Astronomical solar vector helper from latitude (deg), declination (deg), and hour angle (deg).
 * Coordinate convention: +X = East, +Y = Up (Zenith), +Z = South.
 */
export function computeSolarDirectionVector({ latitudeDeg = 40.7128, declinationDeg = -23.44, hourAngleDeg = 0 } = {}) {
  const lat = (latitudeDeg * Math.PI) / 180;
  const dec = (declinationDeg * Math.PI) / 180;
  const ha = (hourAngleDeg * Math.PI) / 180;

  const sinAlt = Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(ha);
  const clampedSinAlt = Math.max(-1, Math.min(1, sinAlt));
  const altitudeRad = Math.asin(clampedSinAlt);
  const cosAlt = Math.cos(altitudeRad);

  // East component (x) and South component (z)
  const east = -Math.cos(dec) * Math.sin(ha);
  const south = Math.sin(lat) * Math.cos(dec) * Math.cos(ha) - Math.cos(lat) * Math.sin(dec);
  const horizNorm = Math.hypot(east, south);
  const ux = horizNorm > EPSILON ? (east / horizNorm) * cosAlt : 0;
  const uz = horizNorm > EPSILON ? (south / horizNorm) * cosAlt : 0;
  const uy = clampedSinAlt;

  return {
    x: ux,
    y: uy,
    z: uz,
    altitudeDeg: (altitudeRad * 180) / Math.PI,
    azimuthFromSouthDeg: (Math.atan2(east, south) * 180) / Math.PI,
  };
}

function rayPolygonExitDistance2D(origin2D, dir2D, ccwPoly) {
  let minPositiveT = Infinity;
  const n = ccwPoly.length;
  for (let i = 0; i < n; i++) {
    const a = ccwPoly[i];
    const b = ccwPoly[(i + 1) % n];
    const ex = b.x - a.x;
    const ey = b.y - a.y;
    const denom = dir2D.x * ey - dir2D.y * ex;
    if (Math.abs(denom) < 1e-12) continue;
    const rx = a.x - origin2D.x;
    const ry = a.y - origin2D.y;
    const t = (rx * ey - ry * ex) / denom;
    const u = (rx * dir2D.y - ry * dir2D.x) / denom;
    if (t >= -1e-9 && u >= -1e-9 && u <= 1 + 1e-9) {
      if (t < minPositiveT) minPositiveT = Math.max(0, t);
    }
  }
  return Number.isFinite(minPositiveT) ? minPositiveT : 0;
}

function pointInConvexOrGeneralPolygon2D(pt, poly) {
  let inside = false;
  const n = poly.length;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const xi = poly[i].x;
    const yi = poly[i].y;
    const xj = poly[j].x;
    const yj = poly[j].y;
    const intersect = yi > pt.y !== yj > pt.y && pt.x < ((xj - xi) * (pt.y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function convexHull2D(points) {
  if (points.length <= 3) return points.slice();
  const sorted = points
    .slice()
    .sort((a, b) => (a.x !== b.x ? a.x - b.x : a.y - b.y));
  const cross = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);

  const lower = [];
  for (const p of sorted) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) {
      lower.pop();
    }
    lower.push(p);
  }
  const upper = [];
  for (let i = sorted.length - 1; i >= 0; i--) {
    const p = sorted[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) {
      upper.pop();
    }
    upper.push(p);
  }
  lower.pop();
  upper.pop();
  return lower.concat(upper);
}

/**
 * Solar-Shadow Envelope Zoning Solver (Ralph Knowles Solar Envelope + Ground Shadow Projection).
 * Computes the maximum permissible 3D building height field & volume inside a parcel that prevents
 * shadow encroachment above `solarFenceHeight` beyond the lot boundary across all sun vectors,
 * plus exact ground shadow footprint cast by a test massing height.
 */
export function solveSolarShadowEnvelope(rawLotPolygon, opts = {}) {
  const lotPtsRaw = rawLotPolygon.map(toPoint2D);
  const lotStats = computeShoelacePolygon(lotPtsRaw);
  const lotCCW = lotStats.signedArea >= 0 ? lotPtsRaw : lotPtsRaw.slice().reverse();

  const setback = opts.setback !== undefined ? opts.setback : 3.0;
  const maxZoningHeight = Number.isFinite(opts.maxHeight) ? opts.maxHeight : 60.0;
  const solarFenceHeight = Number.isFinite(opts.solarFenceHeight) ? opts.solarFenceHeight : 6.0;
  const gridResolution = Number.isInteger(opts.gridResolution) && opts.gridResolution >= 4 ? opts.gridResolution : 12;

  const defaultSunVectors = [
    computeSolarDirectionVector({ latitudeDeg: 40.7128, declinationDeg: -23.44, hourAngleDeg: -35 }), // Morning
    computeSolarDirectionVector({ latitudeDeg: 40.7128, declinationDeg: -23.44, hourAngleDeg: 0 }),   // Solar Noon
    computeSolarDirectionVector({ latitudeDeg: 40.7128, declinationDeg: -23.44, hourAngleDeg: 35 }),  // Afternoon
  ];
  const rawSuns = Array.isArray(opts.sunVectors) && opts.sunVectors.length > 0 ? opts.sunVectors : defaultSunVectors;
  const activeSuns = rawSuns
    .map((s) => {
      const v = toVec3(s);
      const len = Math.hypot(v.x, v.y, v.z);
      return len > EPSILON ? { x: v.x / len, y: v.y / len, z: v.z / len } : { x: 0, y: 1, z: 0 };
    })
    .filter((s) => s.y > 0.02);

  const setbackRes = computeParcelSetback(lotCCW, setback, { maxHeight: maxZoningHeight });
  const buildPoly = setbackRes.insetPolygon;

  if (buildPoly.length < 3 || setbackRes.buildableArea <= EPSILON) {
    return {
      lotArea: lotStats.area,
      buildableArea: 0,
      solarEnvelopeVolume: 0,
      peakPermittedHeight: 0,
      meanPermittedHeight: 0,
      sampleCount: 0,
      shadowFootprintAreaAtNoon: 0,
      heightSamples: [],
    };
  }

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of buildPoly) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }

  const cellW = (maxX - minX) / gridResolution;
  const cellH = (maxY - minY) / gridResolution;
  const cellArea = cellW * cellH;

  const heightSamples = [];
  let volumeSum = 0;
  let heightSum = 0;
  let peakPermittedHeight = 0;

  for (let ix = 0; ix < gridResolution; ix++) {
    for (let iy = 0; iy < gridResolution; iy++) {
      const samplePt = {
        x: minX + (ix + 0.5) * cellW,
        y: minY + (iy + 0.5) * cellH,
      };
      if (!pointInConvexOrGeneralPolygon2D(samplePt, buildPoly)) continue;

      let permittedH = maxZoningHeight;
      for (const sun of activeSuns) {
        const horizMag = Math.hypot(sun.x, sun.z);
        if (horizMag < 1e-9) continue;
        // Shadow casts opposite to horizontal sun vector: (-sun.x, -sun.z)
        const shadowDir = { x: -sun.x / horizMag, y: -sun.z / horizMag };
        const tanAltitude = sun.y / horizMag;
        const distToLotBoundary = rayPolygonExitDistance2D(samplePt, shadowDir, lotCCW);
        const sunCapH = solarFenceHeight + distToLotBoundary * tanAltitude;
        if (sunCapH < permittedH) permittedH = sunCapH;
      }

      permittedH = Math.max(0, Math.min(maxZoningHeight, permittedH));
      if (permittedH > peakPermittedHeight) peakPermittedHeight = permittedH;
      heightSum += permittedH;
      volumeSum += permittedH * cellArea;
      heightSamples.push({ x: samplePt.x, z: samplePt.y, maxHeight: permittedH });
    }
  }

  // Compute cast ground shadow polygon for a reference extrusion height at primary sun vector
  const primarySun = activeSuns[Math.floor(activeSuns.length / 2)] || { x: 0, y: 0.5, z: 0.8660254 };
  const testBuildingHeight = Number.isFinite(opts.testBuildingHeight)
    ? opts.testBuildingHeight
    : Math.min(maxZoningHeight, peakPermittedHeight > 0 ? peakPermittedHeight * 0.75 : 20);

  const shadowOffset = primarySun.y > EPSILON
    ? {
        x: -(primarySun.x / primarySun.y) * testBuildingHeight,
        y: -(primarySun.z / primarySun.y) * testBuildingHeight,
      }
    : { x: 0, y: 0 };

  const projectedPts = [];
  for (const p of buildPoly) {
    projectedPts.push(p);
    projectedPts.push({ x: p.x + shadowOffset.x, y: p.y + shadowOffset.y });
  }
  const shadowHull = convexHull2D(projectedPts);
  const shadowStats = computeShoelacePolygon(shadowHull);

  return {
    lotArea: lotStats.area,
    buildableArea: setbackRes.buildableArea,
    solarFenceHeight,
    maxZoningHeight,
    solarEnvelopeVolume: volumeSum,
    peakPermittedHeight,
    meanPermittedHeight: heightSamples.length > 0 ? heightSum / heightSamples.length : 0,
    sampleCount: heightSamples.length,
    testBuildingHeight,
    castShadowPolygon: shadowHull,
    castShadowTotalArea: shadowStats.area,
    heightSamples,
  };
}

export default {
  BVHNode,
  buildParcelBVH,
  intersectRayAABB,
  checkSightline,
  bruteForceSightline,
  aabbSurfaceArea,
  aabbVolume,
  computeShoelacePolygon,
  computeParcelSetback,
  solveParcelFAR,
  computeSolarDirectionVector,
  solveSolarShadowEnvelope,
};
