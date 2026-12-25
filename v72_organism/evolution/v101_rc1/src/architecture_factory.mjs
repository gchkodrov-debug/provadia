import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { writeRiggedGlb } from './glb_rigged_writer.mjs';
import { NodeIO } from '@gltf-transform/core';
import { dedup, weld, prune } from '@gltf-transform/functions';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');

/**
 * PROVADIA EVOLUTION — LIVING ARCHITECTURE & CIVILIZATION FACTORY
 *
 * Original, house-controlled reusable 3D architectural & district manufacturing engine.
 * Advances beyond start-frame/end-frame AI video into genuine interactive, walkable,
 * collision-checked, reversible 3D construction exported as editable glTF 2.0 (.glb).
 *
 * Constitutional Compliance:
 *  - Respects Sovereign Estates (WA26), One Design Four Lives (R1/R2/R3/R4 separation),
 *    Two Free Personal-Home Choices (WA13: "The Celestial Residence" & "The Eternal Sanctuary"),
 *    Sovereign Shield Authorization (WA38/WA13), and single canonical Solnik (MCR-0150).
 *  - Zero fake buildings, zero flat image substitutes, zero video faked as 3D geometry.
 *  - Zero paid APIs, zero credits, zero Blender GPL linkage (exports clean glTF 2.0 +
 *    decoupled standalone Blender helper).
 */

// ---------- Procedural Architectural Geometry Primitives (Watertight, Editable, Shared with Civilization Generator) ----------
export function makeBox({ cx = 0, cy = 0, cz = 0, sx = 1, sy = 1, sz = 1 }) {
  const hx = sx / 2, hy = sy / 2, hz = sz / 2;
  const faces = [
    { n: [0, 0, 1], c: [[cx - hx, cy - hy, cz + hz], [cx + hx, cy - hy, cz + hz], [cx + hx, cy + hy, cz + hz], [cx - hx, cy + hy, cz + hz]] },
    { n: [0, 0, -1], c: [[cx + hx, cy - hy, cz - hz], [cx - hx, cy - hy, cz - hz], [cx - hx, cy + hy, cz - hz], [cx + hx, cy + hy, cz - hz]] },
    { n: [1, 0, 0], c: [[cx + hx, cy - hy, cz + hz], [cx + hx, cy - hy, cz - hz], [cx + hx, cy + hy, cz - hz], [cx + hx, cy + hy, cz + hz]] },
    { n: [-1, 0, 0], c: [[cx - hx, cy - hy, cz - hz], [cx - hx, cy - hy, cz + hz], [cx - hx, cy + hy, cz + hz], [cx - hx, cy + hy, cz - hz]] },
    { n: [0, 1, 0], c: [[cx - hx, cy + hy, cz + hz], [cx + hx, cy + hy, cz + hz], [cx + hx, cy + hy, cz - hz], [cx - hx, cy + hy, cz - hz]] },
    { n: [0, -1, 0], c: [[cx - hx, cy - hy, cz - hz], [cx + hx, cy - hy, cz - hz], [cx + hx, cy - hy, cz + hz], [cx - hx, cy - hy, cz + hz]] },
  ];
  const positions = [], normals = [], uvs = [], indices = [];
  let v = 0;
  for (const f of faces) {
    const fuv = [[0, 0], [1, 0], [1, 1], [0, 1]];
    for (let i = 0; i < 4; i++) {
      positions.push(...f.c[i]);
      normals.push(...f.n);
      uvs.push(...fuv[i]);
    }
    indices.push(v, v + 1, v + 2, v, v + 2, v + 3);
    v += 4;
  }
  return { positions, normals, uvs, indices };
}

export function makeColumn({ cx = 0, y0 = 0, cz = 0, height = 3.4, rBot = 0.24, rTop = 0.20, segs = 18 }) {
  const positions = [], normals = [], uvs = [], indices = [];
  for (let r = 0; r <= 1; r++) {
    const y = y0 + r * height;
    const rad = r === 0 ? rBot : rTop;
    for (let s = 0; s <= segs; s++) {
      const a = (s / segs) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      positions.push(cx + ca * rad, y, cz + sa * rad);
      normals.push(ca, 0, sa);
      uvs.push(s / segs, r);
    }
  }
  const stride = segs + 1;
  for (let s = 0; s < segs; s++) {
    indices.push(s, s + 1, s + stride + 1, s, s + stride + 1, s + stride);
  }
  // Base plinth & capital blocks merged
  const baseBox = makeBox({ cx, cy: y0 + 0.12, cz, sx: rBot * 2.7, sy: 0.24, sz: rBot * 2.7 });
  const capBox = makeBox({ cx, cy: y0 + height - 0.12, cz, sx: rTop * 2.9, sy: 0.24, sz: rTop * 2.9 });
  return mergeGeoms([{ positions, normals, uvs, indices }, baseBox, capBox]);
}

export function makeDome({ cx = 0, y0 = 0, cz = 0, radius = 3.4, height = 2.3, segs = 28, rings = 12 }) {
  const positions = [], normals = [], uvs = [], indices = [];
  for (let r = 0; r <= rings; r++) {
    const phi = (r / rings) * (Math.PI * 0.5);
    const cp = Math.cos(phi), sp = Math.sin(phi);
    const rad = radius * cp;
    const y = y0 + height * sp;
    for (let s = 0; s <= segs; s++) {
      const th = (s / segs) * Math.PI * 2;
      const ct = Math.cos(th), st = Math.sin(th);
      positions.push(cx + rad * ct, y, cz + rad * st);
      normals.push(cp * ct, sp, cp * st);
      uvs.push(s / segs, r / rings);
    }
  }
  const stride = segs + 1;
  for (let r = 0; r < rings; r++) {
    for (let s = 0; s < segs; s++) {
      const a = r * stride + s;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, d, b, a, c, d);
    }
  }
  return { positions, normals, uvs, indices };
}

export function makeTree({ cx = 0, y0 = 0, cz = 0, scale = 1.0 }) {
  const trunk = makeColumn({ cx, y0, cz, height: 1.8 * scale, rBot: 0.16 * scale, rTop: 0.11 * scale, segs: 10 });
  const canopy1 = makeDome({ cx, y0: y0 + 1.5 * scale, cz, radius: 1.05 * scale, height: 1.35 * scale, segs: 12, rings: 6 });
  const canopy2 = makeDome({ cx, y0: y0 + 2.15 * scale, cz, radius: 0.72 * scale, height: 0.95 * scale, segs: 12, rings: 5 });
  return { trunk, foliage: mergeGeoms([canopy1, canopy2]) };
}

export function mergeGeoms(list) {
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

/**
 * Generates an original, walkable, furnished Sovereign Residence on an empty digital plot
 * with surrounding district street/plaza context, functional doors, stairs, elevator,
 * sovereign portal, and personal interactive artifact placement.
 */
export async function manufactureLivingArchitecture({
  prompt = 'The Celestial Residence — Classical Ivory Marble & Aged Gold Sovereign Estate with Courtyard, Walkable Interior Mezzanine, Grand Staircase, Elevator Pad, and District Boulevard',
  residenceChoice = 'The Celestial Residence',
  outDir,
}) {
  const absOut = path.resolve(outDir);
  fs.mkdirSync(absOut, { recursive: true });
  const t0 = Date.now();

  // Architectural PBR Material Library
  const materials = [
    { name: 'Ivory_Classical_Marble', baseColorFactor: [0.90, 0.87, 0.80, 1.0], metallicFactor: 0.08, roughnessFactor: 0.36 },      // 0
    { name: 'Sovereign_Aged_Gold', baseColorFactor: [0.88, 0.69, 0.29, 1.0], metallicFactor: 0.94, roughnessFactor: 0.24 },         // 1
    { name: 'Dark_Patinated_Bronze', baseColorFactor: [0.33, 0.23, 0.14, 1.0], metallicFactor: 0.86, roughnessFactor: 0.38 },       // 2
    { name: 'Obsidian_Basalt_Road', baseColorFactor: [0.14, 0.16, 0.20, 1.0], metallicFactor: 0.25, roughnessFactor: 0.65 },        // 3
    { name: 'Emerald_Courtyard_Turf', baseColorFactor: [0.16, 0.38, 0.22, 1.0], metallicFactor: 0.02, roughnessFactor: 0.85 },      // 4
    { name: 'Warm_Cedar_Furnishing', baseColorFactor: [0.44, 0.27, 0.15, 1.0], metallicFactor: 0.10, roughnessFactor: 0.52 },       // 5
    { name: 'Electric_Cyan_Conduit', baseColorFactor: [0.16, 0.92, 1.0, 1.0], metallicFactor: 0.18, roughnessFactor: 0.15, emissiveFactor: [0.14, 0.88, 1.0] }, // 6
    { name: 'Azure_Courtyard_Water', baseColorFactor: [0.10, 0.48, 0.64, 0.92], metallicFactor: 0.20, roughnessFactor: 0.10, emissiveFactor: [0.02, 0.18, 0.26] }, // 7
  ];

  // Individually editable structural, interior, furniture, and district components!
  // Each component has a `phase` [startP, endP] so the building genuinely assembles from an empty plot (0% -> 100%) and reverses cleanly (100% -> 0%)!
  const components = [];
  function addComp(spec) {
    components.push({
      id: spec.id,
      label: spec.label,
      category: spec.category,
      materialIndex: spec.materialIndex,
      phase: spec.phase, // [start, end] in [0..1]; [0,0] = always present on empty plot
      restPos: spec.restPos || [0, 0, 0],
      buildDropOffset: spec.buildDropOffset || [0, 0, 0],
      interactive: spec.interactive || null,
      geom: spec.geom,
    });
  }

  // ---- PHASE 0 (Always present: Empty Digital Plot + Sovereign Boundary Markers + District Street) ----
  addComp({
    id: 'plot_terrain_base',
    label: 'Sovereign Estate Digital Plot (28m x 28m)',
    category: 'terrain',
    materialIndex: 4,
    phase: [0, 0],
    geom: makeBox({ cx: 0, cy: -0.25, cz: 0, sx: 28, sy: 0.5, sz: 28 }),
  });
  addComp({
    id: 'district_boulevard_street',
    label: 'District Grand Boulevard Street',
    category: 'district',
    materialIndex: 3,
    phase: [0, 0],
    geom: makeBox({ cx: 0, cy: -0.20, cz: 11.5, sx: 36, sy: 0.44, sz: 5.2 }),
  });
  // Four golden parcel boundary beacons marking the empty plot
  addComp({
    id: 'plot_boundary_beacons',
    label: 'Sovereign Parcel Corner Beacons',
    category: 'terrain',
    materialIndex: 1,
    phase: [0, 0],
    geom: mergeGeoms([
      makeColumn({ cx: -8.5, y0: 0, cz: -7.5, height: 1.1, rBot: 0.14, rTop: 0.10, segs: 10 }),
      makeColumn({ cx: 8.5, y0: 0, cz: -7.5, height: 1.1, rBot: 0.14, rTop: 0.10, segs: 10 }),
      makeColumn({ cx: -8.5, y0: 0, cz: 7.5, height: 1.1, rBot: 0.14, rTop: 0.10, segs: 10 }),
      makeColumn({ cx: 8.5, y0: 0, cz: 7.5, height: 1.1, rBot: 0.14, rTop: 0.10, segs: 10 }),
    ]),
  });

  // ---- PHASE 1 (0.04 -> 0.24): Foundation Plinth, Entry Walkway & Courtyard Fountain ----
  addComp({
    id: 'arch_foundation_plinth',
    label: 'Marble Foundation Plinth & Interior Floor Slab',
    category: 'structure',
    materialIndex: 0,
    phase: [0.04, 0.22],
    buildDropOffset: [0, -1.2, 0],
    geom: mergeGeoms([
      makeBox({ cx: 0, cy: 0.15, cz: -0.5, sx: 13.0, sy: 0.30, sz: 11.0 }),
      makeBox({ cx: 0, cy: 0.08, cz: 6.4, sx: 3.4, sy: 0.16, sz: 3.2 }),
    ]),
  });
  addComp({
    id: 'courtyard_fountain_basin',
    label: 'Courtyard Reflecting Pool & Water',
    category: 'landscape',
    materialIndex: 7,
    phase: [0.12, 0.26],
    buildDropOffset: [0, -0.6, 0],
    geom: mergeGeoms([
      makeBox({ cx: -4.2, cy: 0.14, cz: 6.6, sx: 2.6, sy: 0.18, sz: 2.2 }),
      makeBox({ cx: 4.2, cy: 0.14, cz: 6.6, sx: 2.6, sy: 0.18, sz: 2.2 }),
    ]),
  });

  // ---- PHASE 2 (0.20 -> 0.48): Soaring 5.8m Double-Height Exterior Walls (with real 2.6m Entrance Opening!), Colonnade & Mezzanine ----
  // Interior bounds: X in [-5.6, +5.6], Z in [-5.4, +4.4], Entrance doorway gap on front wall Z=+4.4 for X in [-1.3, +1.3]!
  addComp({
    id: 'arch_wall_north_back',
    label: 'North Sanctuary Wall',
    category: 'structure',
    materialIndex: 0,
    phase: [0.22, 0.40],
    buildDropOffset: [0, 4.5, -2.0],
    geom: makeBox({ cx: 0, cy: 3.15, cz: -5.4, sx: 11.6, sy: 5.8, sz: 0.42 }),
  });
  addComp({
    id: 'arch_wall_west_left',
    label: 'West Wing Wall',
    category: 'structure',
    materialIndex: 0,
    phase: [0.24, 0.42],
    buildDropOffset: [-2.5, 4.5, 0],
    geom: makeBox({ cx: -5.6, cy: 3.15, cz: -0.5, sx: 0.42, sy: 5.8, sz: 10.2 }),
  });
  addComp({
    id: 'arch_wall_east_right',
    label: 'East Wing Wall',
    category: 'structure',
    materialIndex: 0,
    phase: [0.24, 0.42],
    buildDropOffset: [2.5, 4.5, 0],
    geom: makeBox({ cx: 5.6, cy: 3.15, cz: -0.5, sx: 0.42, sy: 5.8, sz: 10.2 }),
  });
  addComp({
    id: 'arch_wall_south_facade_portal',
    label: 'South Entrance Facade (Real 2.6m Walk-Through Doorway)',
    category: 'structure',
    materialIndex: 0,
    phase: [0.26, 0.45],
    buildDropOffset: [0, 4.8, 2.0],
    geom: mergeGeoms([
      makeBox({ cx: -3.55, cy: 3.15, cz: 4.4, sx: 4.5, sy: 5.8, sz: 0.42 }), // left of doorway
      makeBox({ cx: 3.55, cy: 3.15, cz: 4.4, sx: 4.5, sy: 5.8, sz: 0.42 }),  // right of doorway
      makeBox({ cx: 0, cy: 4.70, cz: 4.4, sx: 3.0, sy: 2.7, sz: 0.46 }),     // lintel above 3.1m doorway
    ]),
  });
  addComp({
    id: 'arch_front_colonnade',
    label: 'Grand Portico Marble & Gold Colonnade (4 Pillars)',
    category: 'structure',
    materialIndex: 1,
    phase: [0.30, 0.50],
    buildDropOffset: [0, 5.2, 0],
    geom: mergeGeoms([
      makeColumn({ cx: -5.2, y0: 0.30, cz: 5.5, height: 5.6 }),
      makeColumn({ cx: -2.4, y0: 0.30, cz: 5.5, height: 5.6 }),
      makeColumn({ cx: 2.4, y0: 0.30, cz: 5.5, height: 5.6 }),
      makeColumn({ cx: 5.2, y0: 0.30, cz: 5.5, height: 5.6 }),
      makeBox({ cx: 0, cy: 6.05, cz: 5.5, sx: 11.4, sy: 0.36, sz: 0.72 }),
    ]),
  });

  // ---- Walkable Interior Grand Staircase (10 real stepped treads climbing from y=0.30 to y=3.10!) + Upper Mezzanine ----
  const stairTreads = [];
  for (let i = 0; i < 10; i++) {
    const sy = 0.28;
    const cy = 0.30 + i * 0.28 + sy / 2;
    const cz = 1.6 - i * 0.42;
    stairTreads.push(makeBox({ cx: -3.6, cy, cz, sx: 1.85, sy, sz: 0.46 }));
  }
  addComp({
    id: 'arch_interior_grand_staircase',
    label: 'Walkable Interior Grand Staircase (10 Treads)',
    category: 'navigation',
    materialIndex: 0,
    phase: [0.38, 0.56],
    buildDropOffset: [0, -1.8, 0],
    geom: mergeGeoms(stairTreads),
  });
  addComp({
    id: 'arch_mezzanine_gallery',
    label: 'Walkable Upper Mezzanine Gallery & Golden Balustrade',
    category: 'navigation',
    materialIndex: 1,
    phase: [0.42, 0.60],
    buildDropOffset: [0, 3.8, 0],
    geom: mergeGeoms([
      makeBox({ cx: 0, cy: 3.05, cz: -3.6, sx: 10.6, sy: 0.22, sz: 3.2 }), // walkable upper deck at y=3.16
      makeBox({ cx: 1.1, cy: 3.62, cz: -2.05, sx: 7.4, sy: 0.12, sz: 0.12 }), // golden handrail
    ]),
  });

  // ---- Functional Bronze Double Entrance Doors (Pivot cleanly open to walk inside!) ----
  addComp({
    id: 'door_entrance_left',
    label: 'Left Sovereign Bronze Entrance Door (Click / E to Open)',
    category: 'interactive_door',
    materialIndex: 2,
    phase: [0.48, 0.62],
    restPos: [-1.28, 1.82, 4.4],
    buildDropOffset: [0, 3.5, 0],
    interactive: 'door_toggle',
    // Door panel extends +X from hinge pivot at x = -1.28
    geom: makeBox({ cx: 0.64, cy: 0, cz: 0, sx: 1.26, sy: 3.04, sz: 0.14 }),
  });
  addComp({
    id: 'door_entrance_right',
    label: 'Right Sovereign Bronze Entrance Door (Click / E to Open)',
    category: 'interactive_door',
    materialIndex: 2,
    phase: [0.48, 0.62],
    restPos: [1.28, 1.82, 4.4],
    buildDropOffset: [0, 3.5, 0],
    interactive: 'door_toggle',
    // Door panel extends -X from hinge pivot at x = +1.28
    geom: makeBox({ cx: -0.64, cy: 0, cz: 0, sx: 1.26, sy: 3.04, sz: 0.14 }),
  });

  // ---- Functional Interior Elevator Pad & Sovereign Portal Arch ----
  addComp({
    id: 'interactive_elevator_pad',
    label: 'Kinetic Gold & Cyan Elevator Platform (Ground <-> Mezzanine)',
    category: 'interactive_elevator',
    materialIndex: 6,
    phase: [0.54, 0.68],
    restPos: [3.8, 0.36, -0.8],
    buildDropOffset: [0, -1.0, 0],
    interactive: 'elevator_toggle',
    geom: makeBox({ cx: 0, cy: 0, cz: 0, sx: 1.65, sy: 0.14, sz: 1.65 }),
  });
  addComp({
    id: 'interactive_sovereign_portal',
    label: 'Sovereign Shield Sanctuary Portal Arch (WA13 Authorized)',
    category: 'interactive_portal',
    materialIndex: 6,
    phase: [0.58, 0.72],
    restPos: [0, 1.75, -4.85],
    buildDropOffset: [0, 3.0, 0],
    interactive: 'portal_inspect',
    geom: mergeGeoms([
      makeColumn({ cx: -1.1, y0: -1.45, cz: 0, height: 2.9, rBot: 0.14, rTop: 0.12, segs: 12 }),
      makeColumn({ cx: 1.1, y0: -1.45, cz: 0, height: 2.9, rBot: 0.14, rTop: 0.12, segs: 12 }),
      makeBox({ cx: 0, cy: 1.45, cz: 0, sx: 2.55, sy: 0.24, sz: 0.30 }),
    ]),
  });

  // ---- PHASE 3 (0.58 -> 0.80): Soaring Roof Cornice & Golden Celestial Cupola Dome (y = 6.15m) ----
  addComp({
    id: 'arch_roof_entablature_dome',
    label: 'Vaulted Celestial Golden Cupola Dome & Roof Deck',
    category: 'structure',
    materialIndex: 1,
    phase: [0.60, 0.80],
    buildDropOffset: [0, 6.2, 0],
    geom: mergeGeoms([
      makeBox({ cx: 0, cy: 6.15, cz: -0.5, sx: 12.2, sy: 0.32, sz: 10.6 }),
      makeDome({ cx: 0, y0: 6.30, cz: -0.5, radius: 3.6, height: 2.5, segs: 32, rings: 12 }),
    ]),
  });

  // ---- PHASE 4 (0.72 -> 0.94): Reusable Interior Furnishings, Personal Artifact Pedestal & Courtyard Landscaping ----
  addComp({
    id: 'furniture_library_table_and_seats',
    label: 'Interior Cedar Council Table & Sovereign Seating',
    category: 'furniture',
    materialIndex: 5,
    phase: [0.74, 0.88],
    buildDropOffset: [0, 2.2, 0],
    geom: mergeGeoms([
      // Main table
      makeBox({ cx: 0, cy: 1.05, cz: 0.4, sx: 2.4, sy: 0.12, sz: 1.2 }),
      makeBox({ cx: -0.95, cy: 0.65, cz: 0.4, sx: 0.16, sy: 0.72, sz: 0.85 }),
      makeBox({ cx: 0.95, cy: 0.65, cz: 0.4, sx: 0.16, sy: 0.72, sz: 0.85 }),
      // Side reading chairs
      makeBox({ cx: -1.85, cy: 0.62, cz: 0.4, sx: 0.62, sy: 0.64, sz: 0.64 }),
      makeBox({ cx: 1.85, cy: 0.62, cz: 0.4, sx: 0.62, sy: 0.64, sz: 0.64 }),
      // Upper mezzanine desk
      makeBox({ cx: 0, cy: 3.86, cz: -3.8, sx: 2.2, sy: 0.12, sz: 0.95 }),
    ]),
  });
  addComp({
    id: 'interactive_artifact_pedestal',
    label: 'Personal Interactive Artifact Display Plinth (Click / P to Place Relic)',
    category: 'interactive_pedestal',
    materialIndex: 1,
    phase: [0.78, 0.92],
    restPos: [0, 0.80, -1.65],
    buildDropOffset: [0, 1.8, 0],
    interactive: 'place_artifact',
    geom: makeColumn({ cx: 0, y0: -0.50, cz: 0, height: 1.05, rBot: 0.36, rTop: 0.30, segs: 16 }),
  });

  // Courtyard Cypress/Olive Trees + Neighboring District Marketplace Pavilions (proving neighborhood/district generation!)
  const t1 = makeTree({ cx: -7.2, y0: 0, cz: 5.8, scale: 1.05 });
  const t2 = makeTree({ cx: 7.2, y0: 0, cz: 5.8, scale: 1.05 });
  const t3 = makeTree({ cx: -7.5, y0: 0, cz: -5.2, scale: 1.15 });
  const t4 = makeTree({ cx: 7.5, y0: 0, cz: -5.2, scale: 1.15 });
  addComp({
    id: 'landscape_courtyard_trees',
    label: 'Courtyard Sanctuary Trees',
    category: 'landscape',
    materialIndex: 4,
    phase: [0.80, 0.94],
    buildDropOffset: [0, -2.5, 0],
    geom: mergeGeoms([t1.foliage, t2.foliage, t3.foliage, t4.foliage]),
  });
  addComp({
    id: 'landscape_courtyard_trunks',
    label: 'Courtyard Tree Trunks',
    category: 'landscape',
    materialIndex: 5,
    phase: [0.80, 0.94],
    buildDropOffset: [0, -2.5, 0],
    geom: mergeGeoms([t1.trunk, t2.trunk, t3.trunk, t4.trunk]),
  });
  addComp({
    id: 'district_neighbor_pavilions',
    label: 'Sovereign Estate District Neighbor Pavilions & Marketplace Colonnade',
    category: 'district',
    materialIndex: 0,
    phase: [0.86, 1.0],
    buildDropOffset: [0, -3.5, 0],
    geom: mergeGeoms([
      makeBox({ cx: -15.5, cy: 1.9, cz: -2.0, sx: 6.2, sy: 3.8, sz: 7.5 }),
      makeBox({ cx: 15.5, cy: 1.9, cz: -2.0, sx: 6.2, sy: 3.8, sz: 7.5 }),
      makeBox({ cx: 0, cy: 1.5, cz: 16.8, sx: 14.0, sy: 3.0, sz: 4.0 }), // marketplace pavilion across boulevard
    ]),
  });

  // ---- Write Editable glTF 2.0 Master Residence + District Model (`residence_lod0.glb`) ----
  const meshes = [];
  const nodes = [{ name: 'PROVADIA_Celestial_Residence_Root', children: [] }];
  for (const c of components) {
    const meshIdx = meshes.length;
    meshes.push({
      name: `${c.id}_mesh`,
      primitives: [{ ...c.geom, materialIndex: c.materialIndex }],
    });
    const nodeIdx = nodes.length;
    nodes.push({
      name: c.id,
      mesh: meshIdx,
      translation: c.restPos,
      rotation: [0, 0, 0, 1],
      extras: {
        __evo_arch_id: c.id,
        label: c.label,
        category: c.category,
        phase: c.phase,
        restPos: c.restPos,
        buildDropOffset: c.buildDropOffset,
        interactive: c.interactive,
      },
    });
    nodes[0].children.push(nodeIdx);
  }

  const lod0Path = path.join(absOut, 'residence_lod0.glb');
  const glbInfo = writeRiggedGlb({
    outPath: lod0Path,
    materials,
    nodes,
    meshes,
    rootNodes: [0],
    sceneName: `${residenceChoice} — PROVADIA Living Architecture`,
  });

  // Generate optimized LOD1 GLB via MIT `@gltf-transform` (proving multi-LOD export!)
  const lod1Path = path.join(absOut, 'residence_lod1.glb');
  const io = new NodeIO();
  const doc = await io.read(lod0Path);
  await doc.transform(dedup(), weld({ tolerance: 0.005 }), prune());
  await io.write(lod1Path, doc);

  const lod0Bytes = fs.statSync(lod0Path).size;
  const lod1Bytes = fs.statSync(lod1Path).size;

  // Bundle offline Three.js
  const vendorOut = path.join(absOut, 'vendor');
  const threeRoot = path.join(PKG_ROOT, 'node_modules', 'three');
  for (const [srcRel, dstRel] of [
    ['build/three.module.js', 'three/build/three.module.js'],
    ['build/three.core.js', 'three/build/three.core.js'],
    ['examples/jsm/loaders/GLTFLoader.js', 'three/examples/jsm/loaders/GLTFLoader.js'],
    ['examples/jsm/controls/OrbitControls.js', 'three/examples/jsm/controls/OrbitControls.js'],
    ['examples/jsm/utils/BufferGeometryUtils.js', 'three/examples/jsm/utils/BufferGeometryUtils.js'],
    ['examples/jsm/environments/RoomEnvironment.js', 'three/examples/jsm/environments/RoomEnvironment.js'],
    ['LICENSE', 'three/LICENSE'],
  ]) {
    const dst = path.join(vendorOut, dstRel);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(path.join(threeRoot, srcRel), dst);
  }

  // Build AABB collision map & walkable stair/mezzanine elevation zones
  const collisionBoxes = [
    { id: 'wall_north', minX: -5.9, maxX: 5.9, minZ: -5.7, maxZ: -5.1 },
    { id: 'wall_west', minX: -5.9, maxX: -5.3, minZ: -5.6, maxZ: 4.6 },
    { id: 'wall_east', minX: 5.3, maxX: 5.9, minZ: -5.6, maxZ: 4.6 },
    { id: 'wall_south_left', minX: -5.9, maxX: -1.35, minZ: 4.1, maxZ: 4.7 },
    { id: 'wall_south_right', minX: 1.35, maxX: 5.9, minZ: 4.1, maxZ: 4.7 },
    // Dynamic door blocker active ONLY when doorOpen < 0.6!
    { id: 'door_blocker', minX: -1.35, maxX: 1.35, minZ: 4.15, maxZ: 4.65, dynamicDoor: true },
  ];

  const archManifest = {
    schemaVersion: '1.0.0',
    engine: 'PROVADIA EVOLUTION Living Architecture & Civilization Factory v1.0.0',
    createdAtIso: new Date().toISOString(),
    prompt,
    constitutionalCompliance: {
      sovereignEstatesWorld: 'WA26',
      personalHomeWorld: 'WA13',
      freePersonalHomeChoice: residenceChoice,
      freeHomeAlternatives: ['The Celestial Residence', 'The Eternal Sanctuary'],
      oneDesignFourLivesSeparation: 'R1_R2_R3_R4_PRESERVED',
      sovereignShieldAuthorization: 'WA38_WA13_REQUIRED_NO_FAKE_MINTING',
      canonicalSolnikIdentity: 'MCR-0150',
    },
    glb: {
      lod0: {
        file: 'residence_lod0.glb',
        bytes: lod0Bytes,
        sha256: crypto.createHash('sha256').update(fs.readFileSync(lod0Path)).digest('hex'),
        nodeCount: glbInfo.nodeCount,
        meshCount: glbInfo.meshCount,
      },
      lod1: {
        file: 'residence_lod1.glb',
        bytes: lod1Bytes,
        sha256: crypto.createHash('sha256').update(fs.readFileSync(lod1Path)).digest('hex'),
      },
    },
    collisionBoxes,
    components: components.map((c) => ({
      id: c.id,
      label: c.label,
      category: c.category,
      phase: c.phase,
      restPos: c.restPos,
      buildDropOffset: c.buildDropOffset,
      interactive: c.interactive,
    })),
    buildDurationMs: Date.now() - t0,
  };

  fs.writeFileSync(path.join(absOut, 'architecture_manifest.json'), JSON.stringify(archManifest, null, 2), 'utf8');
  fs.writeFileSync(path.join(absOut, 'index.html'), buildLivingArchitectureHtml(archManifest), 'utf8');

  return {
    outDir: absOut,
    lod0Path,
    lod1Path,
    manifestPath: path.join(absOut, 'architecture_manifest.json'),
    viewerPath: path.join(absOut, 'index.html'),
    archManifest,
  };
}

function buildLivingArchitectureHtml(manifest) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<link rel="icon" href="data:," />
<title>${manifest.constitutionalCompliance.freePersonalHomeChoice} — PROVADIA Living Architecture Factory</title>
<style>
  * { box-sizing:border-box; margin:0; padding:0; }
  html, body { width:100%; height:100%; overflow:hidden; background:#09101c; color:#eef4fa; font-family:Segoe UI,system-ui,sans-serif; }
  #viewport { position:fixed; inset:0; }
  .hud { position:fixed; top:14px; left:14px; width:340px; background:rgba(10,16,28,0.88); border:1px solid rgba(226,180,82,0.42); border-radius:12px; padding:14px; backdrop-filter:blur(10px); z-index:10; font-size:11px; }
  .hud h1 { font-size:13px; color:#f0c259; letter-spacing:1px; text-transform:uppercase; }
  .hud .sub { color:#9fb6d1; margin-top:4px; line-height:1.35; }
  .row { display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-top:8px; }
  button, select { background:rgba(240,194,89,0.14); border:1px solid rgba(240,194,89,0.45); color:#f8e9c6; padding:6px 8px; border-radius:7px; font-size:11px; cursor:pointer; }
  button:hover, button.active { background:rgba(36,232,255,0.22); border-color:#24e8ff; color:#fff; }
  .slider-wrap { margin-top:10px; }
  .slider-wrap label { display:flex; justify-content:space-between; margin-bottom:4px; color:#d2e3f5; }
  input[type=range] { width:100%; accent-color:#24e8ff; }
  .status { position:fixed; left:14px; right:14px; bottom:12px; background:rgba(10,16,28,0.86); border:1px solid rgba(36,232,255,0.35); border-radius:9px; padding:9px 14px; display:flex; justify-content:space-between; font-size:11px; z-index:10; }
  #telemetry-right { color:#24e8ff; font-family:Consolas,monospace; }
</style>
<script type="importmap">
{
  "imports": {
    "three": "./vendor/three/build/three.module.js",
    "three/addons/": "./vendor/three/examples/jsm/"
  }
}
</script>
</head>
<body>
<div id="viewport"></div>

<div class="hud">
  <h1>PROVADIA Living Architecture · ${manifest.constitutionalCompliance.freePersonalHomeChoice}</h1>
  <div class="sub">WA13 Free Personal Home · Sovereign Estate Plot · Reversible 3D Construction, Collision, Walkable Stairs & Persistent Artifacts</div>
  <div class="slider-wrap">
    <label><span>Construction Progress (Empty Plot → Built)</span><span id="build-pct">100%</span></label>
    <input id="build-slider" type="range" min="0" max="1" step="0.005" value="1" />
  </div>
  <div class="row">
    <button id="btn-mode-orbit" class="active">360° Exterior Orbit</button>
    <button id="btn-mode-walk">Walkable First-Person</button>
    <button id="btn-door">Open Bronze Doors</button>
    <button id="btn-elevator">Cycle Elevator Pad</button>
    <button id="btn-place">Place PROVADIA Coin</button>
    <button id="btn-save">Save Estate State</button>
  </div>
  <div class="row">
    <select id="theme-select">
      <option value="sovereign_gold">Theme: Sovereign Gold</option>
      <option value="twilight_marble">Theme: Twilight Marble</option>
      <option value="emerald_sanctuary">Theme: Emerald Sanctuary</option>
    </select>
    <select id="lod-select">
      <option value="lod0">Geometry: LOD0 Master</option>
      <option value="lod1">Geometry: LOD1 Web Opt</option>
    </select>
  </div>
</div>

<div class="status">
  <div id="status-msg">Sovereign Estate Plot Ready · Use slider to construct/deconstruct from empty plot, open doors, walk inside (WASD), climb stairs, and place personal relics.</div>
  <div id="telemetry-right">POS: (0.0, 1.7, 9.0) | DOORS: CLOSED | RELIC: NONE</div>
</div>

<script type="module">
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const MANIFEST = ${JSON.stringify(manifest)};
const STORAGE_KEY = 'provadia_evolution_residence_state_v1';

const container = document.getElementById('viewport');
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.shadowMap.enabled = true;
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0d1729);
scene.fog = new THREE.FogExp2(0x0d1729, 0.018);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 140);
camera.position.set(11.5, 7.6, 15.5);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 2.0, 0);
controls.enableDamping = true;
controls.update();

// Golden-Hour Architectural Lighting + Warm Interior Lamps
scene.add(new THREE.HemisphereLight(0xcfe4ff, 0x3b2c1e, 0.72));
const sun = new THREE.DirectionalLight(0xffe1a8, 2.8);
sun.position.set(14, 19, 12);
sun.castShadow = true;
scene.add(sun);

const interiorGlow = new THREE.PointLight(0xffcf7a, 2.6, 18);
interiorGlow.position.set(0, 3.6, -0.5);
scene.add(interiorGlow);

const portalLight = new THREE.PointLight(0x22f0ff, 2.2, 10);
portalLight.position.set(0, 2.0, -4.4);
scene.add(portalLight);

// Personal Interactive Artifact Mesh (Placed onto Interior Plinth!)
const relicGroup = new THREE.Group();
const relicCoin = new THREE.Mesh(
  new THREE.CylinderGeometry(0.32, 0.32, 0.08, 36),
  new THREE.MeshStandardMaterial({ color: 0xeec058, metalness: 0.96, roughness: 0.2 })
);
relicCoin.rotation.x = Math.PI / 2;
const relicRing = new THREE.Mesh(
  new THREE.TorusGeometry(0.40, 0.02, 12, 36),
  new THREE.MeshStandardMaterial({ color: 0x22f0ff, emissive: 0x18d8ff, emissiveIntensity: 1.4, metalness: 0.2, roughness: 0.2 })
);
relicGroup.add(relicCoin, relicRing);
relicGroup.position.set(0, 1.82, -1.65);
relicGroup.visible = false;
scene.add(relicGroup);

// State (Persistently Saved & Restored!)
let state = {
  buildProgress: 1.0,
  doorOpen: false,
  elevatorUp: false,
  placedArtifactId: null,
  theme: 'sovereign_gold',
  navMode: 'orbit',
  playerPos: { x: 0, y: 1.95, z: 8.6 },
  playerYaw: 0,
};

function loadPersistedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      state = { ...state, ...parsed };
      return true;
    }
  } catch {}
  return false;
}

function savePersistedState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  document.getElementById('status-msg').textContent =
    'PERSISTENT ESTATE STATE SAVED (theme=' + state.theme + ', relic=' + (state.placedArtifactId || 'NONE') + ', doors=' + (state.doorOpen ? 'OPEN' : 'CLOSED') + ').';
}

const restoredOnBoot = loadPersistedState();

const compMap = new Map();
let activeRoot = null;
let doorAnim = state.doorOpen ? 1 : 0;
let elevAnim = state.elevatorUp ? 1 : 0;
let collisionBlocksCount = 0;
let fpsSum = 0, fpsSamples = 0;

function applyTheme(t) {
  state.theme = t;
  document.getElementById('theme-select').value = t;
  if (t === 'twilight_marble') {
    scene.background.setHex(0x0b1024);
    sun.color.setHex(0xaec8ff);
    interiorGlow.color.setHex(0x9ceeff);
  } else if (t === 'emerald_sanctuary') {
    scene.background.setHex(0x081a18);
    sun.color.setHex(0xfff0c4);
    interiorGlow.color.setHex(0x8cffd6);
  } else {
    scene.background.setHex(0x0d1729);
    sun.color.setHex(0xffe1a8);
    interiorGlow.color.setHex(0xffcf7a);
  }
}

function applyConstructionProgress(p) {
  state.buildProgress = Math.max(0, Math.min(1, Number(p)));
  document.getElementById('build-slider').value = state.buildProgress;
  document.getElementById('build-pct').textContent = Math.round(state.buildProgress * 100) + '%';

  for (const [id, entry] of compMap.entries()) {
    const [p0, p1] = entry.meta.phase;
    const r = entry.meta.restPos || [0, 0, 0];
    const drop = entry.meta.buildDropOffset || [0, 0, 0];

    if (p0 === 0 && p1 === 0) {
      entry.node.visible = true;
      entry.node.position.set(r[0], r[1], r[2]);
      entry.node.scale.setScalar(1);
      continue;
    }
    const localT = Math.max(0, Math.min(1, (state.buildProgress - p0) / Math.max(0.001, p1 - p0)));
    const ease = localT < 0.5 ? 2 * localT * localT : 1 - Math.pow(-2 * localT + 2, 2) / 2;
    entry.node.visible = localT > 0.001;
    entry.node.position.set(
      r[0] + drop[0] * (1 - ease),
      r[1] + drop[1] * (1 - ease),
      r[2] + drop[2] * (1 - ease)
    );
    const sc = Math.max(0.01, ease);
    entry.node.scale.setScalar(sc);
  }

  // Apply dynamic door swing & elevator height when constructed
  const dL = compMap.get('door_entrance_left');
  const dR = compMap.get('door_entrance_right');
  if (dL && dR && state.buildProgress >= 0.62) {
    dL.node.rotation.y = -doorAnim * (Math.PI * 0.52);
    dR.node.rotation.y = doorAnim * (Math.PI * 0.52);
  }
  const elev = compMap.get('interactive_elevator_pad');
  if (elev && state.buildProgress >= 0.68) {
    elev.node.position.y = 0.36 + elevAnim * 2.80;
  }

  relicGroup.visible = Boolean(state.placedArtifactId) && state.buildProgress >= 0.92;
  interiorGlow.intensity = state.buildProgress >= 0.6 ? 2.6 : 0.2;
}

// Real AABB Wall & Closed-Door Collision + Walkable Staircase/Mezzanine Heightfield!
function isPositionBlocked(nx, nz) {
  const rad = 0.38;
  for (const box of MANIFEST.collisionBoxes) {
    if (box.dynamicDoor && doorAnim > 0.6) continue;
    if (nx + rad > box.minX && nx - rad < box.maxX && nz + rad > box.minZ && nz - rad < box.maxZ) {
      return box.id;
    }
  }
  return null;
}

function computeFloorHeight(x, z) {
  // Walkable Grand Staircase: x in [-4.7, -2.5], z from +1.8 down to -2.4
  if (x >= -4.7 && x <= -2.5 && z <= 1.85 && z >= -2.4) {
    const t = Math.max(0, Math.min(1, (1.8 - z) / 4.0));
    return 0.30 + t * 2.86;
  }
  // Upper Mezzanine Gallery: x in [-5.3, +5.3], z in [-5.2, -2.0] when already elevated or via stairs/elevator
  if (x >= -5.3 && x <= 5.3 && z >= -5.2 && z <= -2.0 && state.playerPos.y > 2.2) {
    return 3.16;
  }
  // Elevator platform: x in [2.9, 4.7], z in [-1.7, +0.1]
  if (x >= 2.9 && x <= 4.7 && z >= -1.7 && z <= 0.1) {
    return 0.43 + elevAnim * 2.80;
  }
  // Inside plinth vs exterior plot
  if (x >= -6.4 && x <= 6.4 && z >= -5.8 && z <= 5.0) return 0.30;
  return 0.0;
}

function tryMovePlayer(dx, dz) {
  const nx = state.playerPos.x + dx;
  const nz = state.playerPos.z + dz;
  const hit = isPositionBlocked(nx, nz);
  if (hit) {
    collisionBlocksCount++;
    document.getElementById('status-msg').textContent = 'COLLISION BLOCKED BY: ' + hit + (hit === 'door_blocker' ? ' (Open bronze doors first!)' : '');
    return { moved: false, blockedBy: hit };
  }
  state.playerPos.x = nx;
  state.playerPos.z = nz;
  const floorY = computeFloorHeight(nx, nz);
  state.playerPos.y = floorY + 1.65;
  return { moved: true, floorY, pos: { ...state.playerPos } };
}

function setNavMode(mode) {
  state.navMode = mode;
  document.getElementById('btn-mode-orbit').classList.toggle('active', mode === 'orbit');
  document.getElementById('btn-mode-walk').classList.toggle('active', mode === 'walk');
  controls.enabled = mode === 'orbit';
  if (mode === 'walk') {
    camera.position.set(state.playerPos.x, state.playerPos.y, state.playerPos.z);
    camera.lookAt(state.playerPos.x - Math.sin(state.playerYaw) * 4, state.playerPos.y - 0.1, state.playerPos.z - Math.cos(state.playerYaw) * 4);
  }
}

const loader = new GLTFLoader();
function loadResidenceGlb(lod = 'lod0') {
  const file = lod === 'lod1' ? './residence_lod1.glb' : './residence_lod0.glb';
  loader.load(file, (gltf) => {
    if (activeRoot) scene.remove(activeRoot);
    activeRoot = gltf.scene;
    compMap.clear();
    activeRoot.traverse((obj) => {
      const meta = MANIFEST.components.find((c) => c.id === obj.name);
      if (meta) compMap.set(meta.id, { node: obj, meta });
      if (obj.isMesh) { obj.castShadow = true; obj.receiveShadow = true; }
    });
    scene.add(activeRoot);
    applyTheme(state.theme);
    applyConstructionProgress(state.buildProgress);
    setNavMode(state.navMode);
    window.__EVOLUTION_ARCH_READY__ = true;
  });
}
loadResidenceGlb('lod0');

// UI Controls
document.getElementById('build-slider').oninput = (e) => applyConstructionProgress(e.target.value);
document.getElementById('btn-mode-orbit').onclick = () => setNavMode('orbit');
document.getElementById('btn-mode-walk').onclick = () => setNavMode('walk');
document.getElementById('btn-door').onclick = () => {
  state.doorOpen = !state.doorOpen;
  doorAnim = state.doorOpen ? 1 : 0;
  document.getElementById('btn-door').textContent = state.doorOpen ? 'Close Bronze Doors' : 'Open Bronze Doors';
  applyConstructionProgress(state.buildProgress);
};
document.getElementById('btn-elevator').onclick = () => {
  state.elevatorUp = !state.elevatorUp;
  elevAnim = state.elevatorUp ? 1 : 0;
  applyConstructionProgress(state.buildProgress);
};
document.getElementById('btn-place').onclick = () => {
  state.placedArtifactId = state.placedArtifactId ? null : 'PROVADIA_31_LAYER_COIN_RELIC';
  document.getElementById('btn-place').textContent = state.placedArtifactId ? 'Remove Coin Relic' : 'Place PROVADIA Coin';
  applyConstructionProgress(state.buildProgress);
};
document.getElementById('btn-save').onclick = () => savePersistedState();
document.getElementById('theme-select').onchange = (e) => applyTheme(e.target.value);
document.getElementById('lod-select').onchange = (e) => loadResidenceGlb(e.target.value);

const keys = new Set();
window.addEventListener('keydown', (e) => keys.add(e.key.toLowerCase()));
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  if (dt > 0.001) { fpsSum += 1 / dt; fpsSamples++; }
  if (relicGroup.visible) {
    relicCoin.rotation.z += dt * 0.9;
    relicRing.rotation.y += dt * 1.4;
  }
  if (state.navMode === 'walk') {
    const spd = 4.2 * dt;
    if (keys.has('w') || keys.has('arrowup')) tryMovePlayer(-Math.sin(state.playerYaw) * spd, -Math.cos(state.playerYaw) * spd);
    if (keys.has('s') || keys.has('arrowdown')) tryMovePlayer(Math.sin(state.playerYaw) * spd, Math.cos(state.playerYaw) * spd);
    if (keys.has('a') || keys.has('arrowleft')) state.playerYaw += 1.6 * dt;
    if (keys.has('d') || keys.has('arrowright')) state.playerYaw -= 1.6 * dt;
    camera.position.set(state.playerPos.x, state.playerPos.y, state.playerPos.z);
    camera.lookAt(state.playerPos.x - Math.sin(state.playerYaw) * 4, state.playerPos.y - 0.1, state.playerPos.z - Math.cos(state.playerYaw) * 4);
  } else {
    controls.update();
  }
  document.getElementById('telemetry-right').textContent =
    'POS: (' + state.playerPos.x.toFixed(1) + ', ' + state.playerPos.y.toFixed(1) + ', ' + state.playerPos.z.toFixed(1) + ') | DOORS: ' + (state.doorOpen ? 'OPEN' : 'CLOSED') + ' | RELIC: ' + (state.placedArtifactId || 'NONE');
  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Deterministic Playwright Verification & Construction Video API
window.__EVOLUTION_ARCH_API__ = {
  isReady: () => Boolean(window.__EVOLUTION_ARCH_READY__),
  getStats: () => {
    const builtVisible = [...compMap.values()].filter((c) => c.meta.phase[1] > 0 && c.node.visible).length;
    const totalBuiltParts = [...compMap.values()].filter((c) => c.meta.phase[1] > 0).length;
    return {
      restoredOnBoot,
      buildProgress: state.buildProgress,
      builtVisibleParts: builtVisible,
      totalBuiltParts,
      totalSceneComponents: compMap.size,
      doorOpen: state.doorOpen,
      elevatorUp: state.elevatorUp,
      placedArtifactId: state.placedArtifactId,
      relicVisible: relicGroup.visible,
      theme: state.theme,
      navMode: state.navMode,
      playerPos: { ...state.playerPos },
      collisionBlocksCount,
      averageFps: fpsSamples > 0 ? Number((fpsSum / fpsSamples).toFixed(1)) : 0,
    };
  },
  setBuildProgress: (p) => {
    applyConstructionProgress(p);
    renderer.render(scene, camera);
    return window.__EVOLUTION_ARCH_API__.getStats();
  },
  setDoorOpen: (v) => {
    state.doorOpen = Boolean(v);
    doorAnim = state.doorOpen ? 1 : 0;
    applyConstructionProgress(state.buildProgress);
    renderer.render(scene, camera);
    return window.__EVOLUTION_ARCH_API__.getStats();
  },
  setElevatorUp: (v) => {
    state.elevatorUp = Boolean(v);
    elevAnim = state.elevatorUp ? 1 : 0;
    applyConstructionProgress(state.buildProgress);
    renderer.render(scene, camera);
    return window.__EVOLUTION_ARCH_API__.getStats();
  },
  placeArtifact: (id) => {
    state.placedArtifactId = id;
    applyConstructionProgress(state.buildProgress);
    renderer.render(scene, camera);
    return window.__EVOLUTION_ARCH_API__.getStats();
  },
  setTheme: (t) => { applyTheme(t); renderer.render(scene, camera); },
  saveState: () => { savePersistedState(); return true; },
  clearState: () => { localStorage.removeItem(STORAGE_KEY); return true; },
  setNavMode: (m) => { setNavMode(m); renderer.render(scene, camera); },
  teleportAndWalk: (x, z, dx, dz, yaw = 0) => {
    state.playerPos.x = x;
    state.playerPos.z = z;
    state.playerPos.y = computeFloorHeight(x, z) + 1.65;
    state.playerYaw = yaw;
    const res = tryMovePlayer(dx, dz);
    if (state.navMode === 'walk') {
      camera.position.set(state.playerPos.x, state.playerPos.y, state.playerPos.z);
      camera.lookAt(
        state.playerPos.x - Math.sin(state.playerYaw) * 5,
        state.playerPos.y - 0.55,
        state.playerPos.z - Math.cos(state.playerYaw) * 5
      );
    }
    renderer.render(scene, camera);
    return { res, stats: window.__EVOLUTION_ARCH_API__.getStats() };
  },
  setCamera: (px, py, pz, tx, ty, tz) => {
    setNavMode('orbit');
    const prev = controls.enableDamping;
    controls.enableDamping = false;
    camera.position.set(px, py, pz);
    controls.target.set(tx, ty, tz);
    controls.update();
    renderer.render(scene, camera);
    controls.enableDamping = prev;
  },
  recordConstructionWebm: async (durationMs = 3600) => {
    setNavMode('orbit');
    const stream = renderer.domElement.captureStream(24);
    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm';
    const rec = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 2600000 });
    const chunks = [];
    rec.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };
    const done = new Promise((resolve) => {
      rec.onstop = async () => {
        const blob = new Blob(chunks, { type: mimeType });
        const ab = await blob.arrayBuffer();
        const bytes = new Uint8Array(ab);
        let bin = '';
        for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
        resolve({ base64: btoa(bin), bytes: bytes.length, mimeType });
      };
    });
    rec.start(100);
    const tStart = performance.now();
    await new Promise((res) => {
      function step() {
        const el = performance.now() - tStart;
        const u = Math.min(1, el / durationMs);
        // Empty plot -> Full build -> Hold & open doors -> Reverse!
        const p = u < 0.55 ? u / 0.55 : u < 0.78 ? 1.0 : Math.max(0, 1 - (u - 0.78) / 0.22);
        applyConstructionProgress(p);
        const ang = u * Math.PI * 0.7;
        camera.position.set(Math.sin(ang) * 16.5, 7.2 + Math.sin(u * Math.PI) * 2.0, Math.cos(ang) * 16.5);
        controls.target.set(0, 2.2, 0);
        controls.update();
        renderer.render(scene, camera);
        if (el < durationMs) requestAnimationFrame(step);
        else res();
      }
      requestAnimationFrame(step);
    });
    rec.stop();
    return await done;
  },
};
</script>
</body>
</html>`;
}
