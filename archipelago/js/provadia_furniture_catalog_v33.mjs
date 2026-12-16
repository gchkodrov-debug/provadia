/**
 * PROVADIA OPERATION IMPERIAL ARCHIPELAGO (v33.0.0-rc1)
 * §09 PROVADIA FURNITURE & APPLIANCE INDUSTRY — 38 SCULPTED 3D ITEMS ACROSS 6 CATEGORIES
 *
 * Pure Three.js r174 ES Module (zero external CDN deps, $0.00 spend, zero hardcoded final prices).
 * Every item creates genuine multi-part 3D geometry with bounding dimensions, material/color
 * customization hooks, and real interactive behavior (SIT, TOGGLE_LIGHT, TOGGLE_FIRE, OPEN_DOOR,
 * BREW, ACTIVATE_HOLOGRAM, PLAY_HARMONIC, OPEN_COMPUTER).
 */
import * as THREE from 'three';
import { getFurnitureItemPricing } from '../../js/provadia_founder_price_schedule_v47.mjs';

export const MATERIAL_PRESETS = Object.freeze({
  atlantean_marble: { id: 'atlantean_marble', label: 'Atlantean Marble', color: 0xeae3d4, roughness: 0.28, metalness: 0.08 },
  orichalcum_gold:  { id: 'orichalcum_gold',  label: 'Orichalcum Gold',  color: 0xdcb252, roughness: 0.30, metalness: 0.82 },
  warm_walnut:      { id: 'warm_walnut',      label: 'Warm Walnut',      color: 0x6a4428, roughness: 0.58, metalness: 0.05 },
  obsidian_slate:   { id: 'obsidian_slate',   label: 'Obsidian Slate',   color: 0x262f3e, roughness: 0.36, metalness: 0.24 },
  pearl_alabaster:  { id: 'pearl_alabaster',  label: 'Pearl Alabaster',  color: 0xf4eff2, roughness: 0.22, metalness: 0.14 },
  emerald_glass:    { id: 'emerald_glass',    label: 'Emerald Glass',    color: 0x249c74, roughness: 0.16, metalness: 0.30 },
});

export const COLOR_SWATCHES = Object.freeze([
  { id: 'ivory',   label: 'Ivory',    hex: 0xede6d8 },
  { id: 'royal',   label: 'Royal Blue', hex: 0x234c78 },
  { id: 'crimson', label: 'Crimson',  hex: 0x8f2836 },
  { id: 'emerald', label: 'Emerald',  hex: 0x1e6c52 },
  { id: 'gold',    label: 'Imperial Gold', hex: 0xdcb252 },
  { id: 'obsidian',label: 'Obsidian', hex: 0x2a313c },
  { id: 'coral',   label: 'Coral Rose', hex: 0xd67488 },
  { id: 'walnut',  label: 'Walnut',   hex: 0x6e482c },
]);

const RAW_FURNITURE_CATALOG = [
  // === LIVING ROOM (8) ===
  { id: 'lr_sofa', category: 'LIVING_ROOM', name: 'Imperial Velvet Sofa', w: 2.2, d: 0.95, h: 0.88, defaultMat: 'warm_walnut', defaultColor: 0x234c78, interaction: 'SIT', pricingStatus: 'PENDING_FOUNDER_APPROVAL' },
  { id: 'lr_armchair', category: 'LIVING_ROOM', name: 'Aurelian Lounge Armchair', w: 0.95, d: 0.92, h: 0.92, defaultMat: 'warm_walnut', defaultColor: 0x8f2836, interaction: 'SIT', pricingStatus: 'PENDING_FOUNDER_APPROVAL' },
  { id: 'lr_coffee_table', category: 'LIVING_ROOM', name: 'Marble & Brass Coffee Table', w: 1.35, d: 0.78, h: 0.46, defaultMat: 'atlantean_marble', defaultColor: 0xede6d8, interaction: 'INSPECT', pricingStatus: 'PENDING_FOUNDER_APPROVAL' },
  { id: 'lr_rug', category: 'LIVING_ROOM', name: 'Woven Archipelago Medallion Rug', w: 2.8, d: 2.0, h: 0.04, defaultMat: 'pearl_alabaster', defaultColor: 0x234c78, interaction: 'INSPECT', passThrough: true, pricingStatus: 'PENDING_FOUNDER_APPROVAL' },
  { id: 'lr_floor_lamp', category: 'LIVING_ROOM', name: 'Orichalcum Arc Floor Lamp', w: 0.55, d: 0.55, h: 1.95, defaultMat: 'orichalcum_gold', defaultColor: 0xdcb252, interaction: 'TOGGLE_LIGHT', pricingStatus: 'PENDING_FOUNDER_APPROVAL' },
  { id: 'lr_fireplace', category: 'LIVING_ROOM', name: 'Carved Stone Hearth Fireplace', w: 1.8, d: 0.65, h: 1.45, defaultMat: 'atlantean_marble', defaultColor: 0xede6d8, interaction: 'TOGGLE_FIRE', pricingStatus: 'PENDING_FOUNDER_APPROVAL' },
  { id: 'lr_entertainment', category: 'LIVING_ROOM', name: 'Acoustic Console Entertainment System', w: 1.9, d: 0.52, h: 0.72, defaultMat: 'obsidian_slate', defaultColor: 0x2a313c, interaction: 'TOGGLE_LIGHT', pricingStatus: 'PENDING_FOUNDER_APPROVAL' },
  { id: 'lr_holo_tv', category: 'LIVING_ROOM', name: 'Holographic Cinema Television', w: 1.75, d: 0.35, h: 1.25, defaultMat: 'obsidian_slate', defaultColor: 0x2a313c, interaction: 'ACTIVATE_HOLOGRAM', pricingStatus: 'PENDING_FOUNDER_APPROVAL' },

  // === BEDROOM (6) ===
  { id: 'br_bed', category: 'BEDROOM', name: 'Canopy Sovereign King Bed', w: 2.1, d: 2.25, h: 2.15, defaultMat: 'warm_walnut', defaultColor: 0xede6d8, interaction: 'SIT', pricingStatus: 'PENDING_FOUNDER_APPROVAL' },
  { id: 'br_wardrobe', category: 'BEDROOM', name: 'Double-Door Arched Wardrobe', w: 1.45, d: 0.65, h: 2.15, defaultMat: 'warm_walnut', defaultColor: 0x6e482c, interaction: 'OPEN_DOOR', pricingStatus: 'PENDING_FOUNDER_APPROVAL' },
  { id: 'br_nightstand', category: 'BEDROOM', name: 'Inlaid Bedside Nightstand', w: 0.58, d: 0.48, h: 0.62, defaultMat: 'warm_walnut', defaultColor: 0x6e482c, interaction: 'INSPECT', pricingStatus: 'PENDING_FOUNDER_APPROVAL' },
  { id: 'br_mirror', category: 'BEDROOM', name: 'Gilded Full-Length Mirror', w: 0.82, d: 0.35, h: 1.88, defaultMat: 'orichalcum_gold', defaultColor: 0xdcb252, interaction: 'INSPECT', pricingStatus: 'PENDING_FOUNDER_APPROVAL' },
  { id: 'br_lamp', category: 'BEDROOM', name: 'Alabaster Dome Table Lamp', w: 0.40, d: 0.40, h: 0.65, defaultMat: 'pearl_alabaster', defaultColor: 0xede6d8, interaction: 'TOGGLE_LIGHT', pricingStatus: 'PENDING_FOUNDER_APPROVAL' },
  { id: 'br_storage', category: 'BEDROOM', name: 'Orichalcum-Bound Storage Chest', w: 1.15, d: 0.56, h: 0.62, defaultMat: 'warm_walnut', defaultColor: 0x6e482c, interaction: 'OPEN_DOOR', pricingStatus: 'PENDING_FOUNDER_APPROVAL' },

  // === KITCHEN (7) ===
  { id: 'kt_fridge', category: 'KITCHEN', name: 'Smart Dual-Door Refrigerator', w: 0.96, d: 0.78, h: 2.02, defaultMat: 'obsidian_slate', defaultColor: 0x2a313c, interaction: 'OPEN_DOOR', pricingStatus: 'PENDING_FOUNDER_APPROVAL' },
  { id: 'kt_oven', category: 'KITCHEN', name: 'Artisan Induction Oven Range', w: 0.92, d: 0.72, h: 0.94, defaultMat: 'obsidian_slate', defaultColor: 0x2a313c, interaction: 'TOGGLE_FIRE', pricingStatus: 'PENDING_FOUNDER_APPROVAL' },
  { id: 'kt_cooker', category: 'KITCHEN', name: 'Copper Culinary Steam Cooker', w: 0.62, d: 0.54, h: 0.96, defaultMat: 'orichalcum_gold', defaultColor: 0xdcb252, interaction: 'BREW', pricingStatus: 'PENDING_FOUNDER_APPROVAL' },
  { id: 'kt_island', category: 'KITCHEN', name: 'Marble Prep Kitchen Island', w: 2.1, d: 0.98, h: 0.94, defaultMat: 'atlantean_marble', defaultColor: 0xede6d8, interaction: 'INSPECT', pricingStatus: 'PENDING_FOUNDER_APPROVAL' },
  { id: 'kt_cabinet', category: 'KITCHEN', name: 'Glass-Front Kitchen Cabinet', w: 1.35, d: 0.54, h: 2.0, defaultMat: 'warm_walnut', defaultColor: 0x6e482c, interaction: 'OPEN_DOOR', pricingStatus: 'PENDING_FOUNDER_APPROVAL' },
  { id: 'kt_dining_set', category: 'KITCHEN', name: 'Grand Dining Table & 4 Chairs', w: 2.15, d: 1.45, h: 0.86, defaultMat: 'warm_walnut', defaultColor: 0x6e482c, interaction: 'SIT', pricingStatus: 'PENDING_FOUNDER_APPROVAL' },
  { id: 'kt_coffee', category: 'KITCHEN', name: 'Brass Espresso Coffee Machine', w: 0.56, d: 0.48, h: 0.95, defaultMat: 'orichalcum_gold', defaultColor: 0xdcb252, interaction: 'BREW', pricingStatus: 'PENDING_FOUNDER_APPROVAL' },

  // === OFFICE (5) ===
  { id: 'of_desk', category: 'OFFICE', name: 'Architect Executive Desk', w: 1.75, d: 0.86, h: 0.78, defaultMat: 'warm_walnut', defaultColor: 0x6e482c, interaction: 'SIT', pricingStatus: 'PENDING_FOUNDER_APPROVAL' },
  { id: 'of_computer', category: 'OFFICE', name: 'PROVADIA Browser Computer Station', w: 1.15, d: 0.72, h: 1.28, defaultMat: 'obsidian_slate', defaultColor: 0x2a313c, interaction: 'OPEN_COMPUTER', pricingStatus: 'PENDING_FOUNDER_APPROVAL' },
  { id: 'of_holo_desk', category: 'OFFICE', name: 'Holographic Command Workstation', w: 1.65, d: 0.92, h: 1.42, defaultMat: 'obsidian_slate', defaultColor: 0x234c78, interaction: 'ACTIVATE_HOLOGRAM', pricingStatus: 'PENDING_FOUNDER_APPROVAL' },
  { id: 'of_bookshelf', category: 'OFFICE', name: 'Floor-to-Ceiling Archive Bookshelf', w: 1.48, d: 0.44, h: 2.25, defaultMat: 'warm_walnut', defaultColor: 0x6e482c, interaction: 'INSPECT', pricingStatus: 'PENDING_FOUNDER_APPROVAL' },
  { id: 'of_conference', category: 'OFFICE', name: 'Council Conference Table & Seating', w: 2.55, d: 1.35, h: 0.84, defaultMat: 'atlantean_marble', defaultColor: 0xede6d8, interaction: 'SIT', pricingStatus: 'PENDING_FOUNDER_APPROVAL' },

  // === OUTDOOR (6) ===
  { id: 'od_bench', category: 'OUTDOOR', name: 'Carved Garden Terrace Bench', w: 1.65, d: 0.66, h: 0.92, defaultMat: 'atlantean_marble', defaultColor: 0xede6d8, interaction: 'SIT', pricingStatus: 'PENDING_FOUNDER_APPROVAL' },
  { id: 'od_fountain', category: 'OUTDOOR', name: 'Tiered Marble Water Fountain', w: 1.85, d: 1.85, h: 1.72, defaultMat: 'atlantean_marble', defaultColor: 0xede6d8, interaction: 'TOGGLE_LIGHT', pricingStatus: 'PENDING_FOUNDER_APPROVAL' },
  { id: 'od_statue', category: 'OUTDOOR', name: 'Navigators Spire Monument Statue', w: 0.95, d: 0.95, h: 2.25, defaultMat: 'orichalcum_gold', defaultColor: 0xdcb252, interaction: 'INSPECT', pricingStatus: 'PENDING_FOUNDER_APPROVAL' },
  { id: 'od_tree', category: 'OUTDOOR', name: 'Sculpted Cypress & Blossom Planter', w: 1.05, d: 1.05, h: 2.45, defaultMat: 'emerald_glass', defaultColor: 0x1e6c52, interaction: 'INSPECT', pricingStatus: 'PENDING_FOUNDER_APPROVAL' },
  { id: 'od_pool', category: 'OUTDOOR', name: 'Heated Mosaic Courtyard Pool', w: 3.1, d: 2.1, h: 0.42, defaultMat: 'atlantean_marble', defaultColor: 0x234c78, interaction: 'TOGGLE_LIGHT', pricingStatus: 'PENDING_FOUNDER_APPROVAL' },
  { id: 'od_lantern', category: 'OUTDOOR', name: 'Solar Courtyard Lantern Pillar', w: 0.48, d: 0.48, h: 2.2, defaultMat: 'orichalcum_gold', defaultColor: 0xdcb252, interaction: 'TOGGLE_LIGHT', pricingStatus: 'PENDING_FOUNDER_APPROVAL' },

  // === PREMIUM (6) ===
  { id: 'pr_chandelier', category: 'PREMIUM', name: 'Imperial Multi-Tier Crystal Chandelier', w: 1.35, d: 1.35, h: 2.45, defaultMat: 'orichalcum_gold', defaultColor: 0xdcb252, interaction: 'TOGGLE_LIGHT', pricingStatus: 'PENDING_FOUNDER_APPROVAL' },
  { id: 'pr_sculpture', category: 'PREMIUM', name: 'Kinetic Astrolabe Ring Sculpture', w: 1.05, d: 1.05, h: 1.85, defaultMat: 'orichalcum_gold', defaultColor: 0xdcb252, interaction: 'ACTIVATE_HOLOGRAM', pricingStatus: 'PENDING_FOUNDER_APPROVAL' },
  { id: 'pr_pedestal', category: 'PREMIUM', name: 'Luxury Emerald-Inlaid Display Pedestal', w: 0.85, d: 0.85, h: 1.35, defaultMat: 'emerald_glass', defaultColor: 0x1e6c52, interaction: 'TOGGLE_LIGHT', pricingStatus: 'PENDING_FOUNDER_APPROVAL' },
  { id: 'pr_instrument', category: 'PREMIUM', name: 'Harmonic Resonance Grand Instrument', w: 1.45, d: 1.05, h: 1.45, defaultMat: 'orichalcum_gold', defaultColor: 0xdcb252, interaction: 'PLAY_HARMONIC', pricingStatus: 'PENDING_FOUNDER_APPROVAL' },
  { id: 'pr_commission', category: 'PREMIUM', name: 'Custom Commissioned Sovereign Throne', w: 1.12, d: 1.02, h: 1.68, defaultMat: 'orichalcum_gold', defaultColor: 0x8f2836, interaction: 'SIT', pricingStatus: 'PENDING_FOUNDER_APPROVAL' },
  { id: 'pr_island_sig', category: 'PREMIUM', name: 'Island Signature Relic Showcase', w: 1.18, d: 1.18, h: 1.78, defaultMat: 'pearl_alabaster', defaultColor: 0xd67488, interaction: 'ACTIVATE_HOLOGRAM', pricingStatus: 'FOUNDER_SCHEDULE_CANDIDATE_V1' },
];

export const FURNITURE_CATALOG = Object.freeze(
  RAW_FURNITURE_CATALOG.map((item) => {
    const p = getFurnitureItemPricing(item);
    return Object.freeze({
      ...item,
      pricingStatus: 'FOUNDER_SCHEDULE_CANDIDATE_V1',
      starterPackIncluded: p.starterPackIncluded,
      usdCard: p.usdCard,
      provadiaCoinUsdEquiv: p.provadiaCoinUsdEquiv,
      priceDisplay: p.priceDisplay,
    });
  })
);

export function getCatalogItem(itemId) {
  return FURNITURE_CATALOG.find((x) => x.id === itemId) || FURNITURE_CATALOG[0];
}

function makeMat(matPresetId, colorHex, opts = {}) {
  const p = MATERIAL_PRESETS[matPresetId] || MATERIAL_PRESETS.atlantean_marble;
  return new THREE.MeshStandardMaterial({
    color: colorHex ?? p.color,
    roughness: opts.roughness ?? p.roughness,
    metalness: opts.metalness ?? p.metalness,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    transparent: Boolean(opts.transparent),
    opacity: opts.opacity ?? 1,
  });
}

function addBox(group, w, h, d, x, y, z, mat) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  group.add(m);
  return m;
}

function addCyl(group, rt, rb, h, seg, x, y, z, mat) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  group.add(m);
  return m;
}

/**
 * Builds an authentic multi-part sculpted Three.js Group for any of the 38 catalog items.
 */
export function buildFurnitureMeshV33(itemId, { materialId, colorHex, active = true } = {}) {
  const spec = getCatalogItem(itemId);
  const g = new THREE.Group();
  const primaryMat = makeMat(materialId || spec.defaultMat, colorHex ?? spec.defaultColor);
  const frameMat = makeMat(materialId || spec.defaultMat, MATERIAL_PRESETS[materialId || spec.defaultMat]?.color ?? 0x6a4428);
  const brassMat = makeMat('orichalcum_gold', 0xe2b858, { metalness: 0.85, roughness: 0.25 });
  const glowMat = new THREE.MeshStandardMaterial({
    color: 0x68f0ff,
    emissive: 0x48e4ff,
    emissiveIntensity: active ? 1.15 : 0.1,
    roughness: 0.2,
    metalness: 0.1,
    transparent: true,
    opacity: active ? 0.88 : 0.3,
  });
  const warmGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffd27a,
    emissive: 0xff9a38,
    emissiveIntensity: active ? 1.35 : 0.05,
    roughness: 0.3,
  });

  const interactiveParts = { glowMat, warmGlowMat, doors: [], spinners: [] };

  switch (spec.id) {
    case 'lr_sofa': {
      addBox(g, 2.1, 0.26, 0.88, 0, 0.28, 0, primaryMat);
      addBox(g, 2.1, 0.46, 0.20, 0, 0.62, -0.34, primaryMat);
      addBox(g, 0.20, 0.38, 0.88, -0.96, 0.50, 0, primaryMat);
      addBox(g, 0.20, 0.38, 0.88, 0.96, 0.50, 0, primaryMat);
      for (const sx of [-0.62, 0, 0.62]) addBox(g, 0.58, 0.12, 0.64, sx, 0.46, 0.06, primaryMat);
      for (const lx of [-0.95, 0.95]) for (const lz of [-0.36, 0.36]) addCyl(g, 0.035, 0.025, 0.16, 8, lx, 0.08, lz, brassMat);
      break;
    }
    case 'lr_armchair':
    case 'pr_commission': {
      const tall = spec.id === 'pr_commission' ? 1.15 : 0.55;
      addBox(g, 0.88, 0.26, 0.84, 0, 0.30, 0, primaryMat);
      addBox(g, 0.88, tall, 0.18, 0, 0.42 + tall * 0.5, -0.34, primaryMat);
      addBox(g, 0.16, 0.36, 0.84, -0.38, 0.52, 0, brassMat);
      addBox(g, 0.16, 0.36, 0.84, 0.38, 0.52, 0, brassMat);
      if (spec.id === 'pr_commission') {
        const crown = new THREE.Mesh(new THREE.OctahedronGeometry(0.16), brassMat);
        crown.position.set(0, 1.58, -0.34);
        g.add(crown);
      }
      for (const lx of [-0.36, 0.36]) for (const lz of [-0.34, 0.34]) addCyl(g, 0.04, 0.03, 0.18, 8, lx, 0.09, lz, brassMat);
      break;
    }
    case 'lr_coffee_table': {
      addBox(g, 1.32, 0.08, 0.74, 0, 0.42, 0, primaryMat);
      addBox(g, 1.16, 0.04, 0.58, 0, 0.18, 0, frameMat);
      for (const lx of [-0.58, 0.58]) for (const lz of [-0.30, 0.30]) addCyl(g, 0.03, 0.03, 0.40, 8, lx, 0.20, lz, brassMat);
      break;
    }
    case 'lr_rug': {
      addBox(g, 2.75, 0.025, 1.95, 0, 0.015, 0, primaryMat);
      addBox(g, 2.35, 0.03, 1.55, 0, 0.018, 0, brassMat);
      addBox(g, 2.18, 0.034, 1.38, 0, 0.02, 0, primaryMat);
      break;
    }
    case 'lr_floor_lamp':
    case 'br_lamp':
    case 'od_lantern': {
      const h = spec.h;
      addCyl(g, 0.20, 0.24, 0.08, 16, 0, 0.04, 0, brassMat);
      addCyl(g, 0.035, 0.045, h - 0.35, 12, 0, (h - 0.35) * 0.5 + 0.06, 0, frameMat);
      const shade = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), warmGlowMat);
      shade.position.set(0, h - 0.18, 0);
      g.add(shade);
      break;
    }
    case 'lr_fireplace': {
      addBox(g, 1.76, 1.38, 0.58, 0, 0.69, 0, primaryMat);
      addBox(g, 1.92, 0.12, 0.68, 0, 1.40, 0, frameMat);
      addBox(g, 0.96, 0.78, 0.36, 0, 0.42, 0.16, makeMat('obsidian_slate', 0x12141a));
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.46, 8), warmGlowMat);
      flame.position.set(0, 0.34, 0.18);
      g.add(flame);
      interactiveParts.spinners.push(flame);
      break;
    }
    case 'lr_holo_tv':
    case 'of_holo_desk':
    case 'of_computer': {
      addBox(g, spec.w * 0.92, 0.72, spec.d * 0.85, 0, 0.36, 0, frameMat);
      const screen = addBox(g, spec.w * 0.82, 0.56, 0.05, 0, 1.04, -0.08, glowMat);
      addBox(g, spec.w * 0.86, 0.60, 0.03, 0, 1.04, -0.11, brassMat);
      if (spec.id === 'of_holo_desk') {
        const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 1), glowMat);
        orb.position.set(0, 1.05, 0.18);
        g.add(orb);
        interactiveParts.spinners.push(orb);
      }
      interactiveParts.screen = screen;
      break;
    }
    case 'br_bed': {
      addBox(g, 2.04, 0.34, 2.18, 0, 0.24, 0, frameMat);
      addBox(g, 1.94, 0.24, 2.06, 0, 0.52, 0, primaryMat);
      addBox(g, 0.72, 0.14, 0.42, -0.46, 0.68, -0.76, makeMat('pearl_alabaster', 0xf7f5f0));
      addBox(g, 0.72, 0.14, 0.42, 0.46, 0.68, -0.76, makeMat('pearl_alabaster', 0xf7f5f0));
      for (const px of [-0.96, 0.96]) for (const pz of [-1.02, 1.02]) addCyl(g, 0.045, 0.05, 2.05, 10, px, 1.04, pz, brassMat);
      addBox(g, 2.02, 0.08, 2.14, 0, 2.08, 0, frameMat);
      break;
    }
    case 'br_wardrobe':
    case 'kt_fridge':
    case 'kt_cabinet': {
      addBox(g, spec.w, spec.h, spec.d * 0.82, 0, spec.h * 0.5, -0.04, primaryMat);
      const doorL = new THREE.Group();
      doorL.position.set(-spec.w * 0.46, spec.h * 0.5, spec.d * 0.38);
      addBox(doorL, spec.w * 0.45, spec.h * 0.90, 0.05, spec.w * 0.23, 0, 0, frameMat);
      addCyl(doorL, 0.015, 0.015, 0.24, 8, spec.w * 0.40, 0, 0.05, brassMat);
      g.add(doorL);
      const doorR = new THREE.Group();
      doorR.position.set(spec.w * 0.46, spec.h * 0.5, spec.d * 0.38);
      addBox(doorR, spec.w * 0.45, spec.h * 0.90, 0.05, -spec.w * 0.23, 0, 0, frameMat);
      addCyl(doorR, 0.015, 0.015, 0.24, 8, -spec.w * 0.40, 0, 0.05, brassMat);
      g.add(doorR);
      interactiveParts.doors.push({ pivot: doorL, dir: -1 }, { pivot: doorR, dir: 1 });
      break;
    }
    case 'kt_oven': {
      addBox(g, 0.90, 0.88, 0.68, 0, 0.44, 0, primaryMat);
      addBox(g, 0.70, 0.46, 0.05, 0, 0.42, 0.34, warmGlowMat);
      for (const bx of [-0.22, 0.22]) for (const bz of [-0.14, 0.14]) addCyl(g, 0.10, 0.10, 0.03, 14, bx, 0.90, bz, warmGlowMat);
      break;
    }
    case 'kt_coffee':
    case 'kt_cooker': {
      addBox(g, 0.52, 0.62, 0.44, 0, 0.31, 0, frameMat);
      addBox(g, 0.42, 0.36, 0.34, 0, 0.78, -0.02, brassMat);
      addCyl(g, 0.07, 0.06, 0.14, 12, 0, 0.69, 0.12, warmGlowMat);
      break;
    }
    case 'kt_dining_set':
    case 'of_conference': {
      addBox(g, spec.w * 0.84, 0.09, spec.d * 0.68, 0, 0.76, 0, primaryMat);
      for (const lx of [-spec.w * 0.34, spec.w * 0.34]) for (const lz of [-spec.d * 0.25, spec.d * 0.25]) addCyl(g, 0.04, 0.035, 0.74, 8, lx, 0.37, lz, brassMat);
      for (const sx of [-0.55, 0.55]) {
        for (const sz of [-spec.d * 0.44, spec.d * 0.44]) {
          addBox(g, 0.44, 0.07, 0.42, sx, 0.45, sz, frameMat);
          addBox(g, 0.44, 0.44, 0.06, sx, 0.68, sz + Math.sign(sz) * 0.19, frameMat);
        }
      }
      break;
    }
    case 'of_bookshelf': {
      addBox(g, 1.44, 2.22, 0.40, 0, 1.11, 0, frameMat);
      for (let row = 0; row < 5; row++) {
        const y = 0.28 + row * 0.42;
        addBox(g, 1.36, 0.04, 0.38, 0, y, 0.02, brassMat);
        for (let b = 0; b < 7; b++) {
          const bCol = [0x8f2836, 0x234c78, 0x1e6c52, 0xdcb252, 0x523c6e][((row * 7 + b) % 5)];
          addBox(g, 0.12, 0.28, 0.24, -0.54 + b * 0.18, y + 0.16, 0.04, makeMat('warm_walnut', bCol));
        }
      }
      break;
    }
    case 'od_fountain': {
      addCyl(g, 0.92, 0.98, 0.32, 20, 0, 0.16, 0, primaryMat);
      addCyl(g, 0.80, 0.80, 0.06, 20, 0, 0.30, 0, glowMat);
      addCyl(g, 0.24, 0.30, 0.95, 16, 0, 0.78, 0, primaryMat);
      addCyl(g, 0.54, 0.26, 0.18, 18, 0, 1.15, 0, primaryMat);
      const jet = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.45, 12), glowMat);
      jet.position.set(0, 1.48, 0);
      g.add(jet);
      interactiveParts.spinners.push(jet);
      break;
    }
    case 'od_pool': {
      addBox(g, 3.05, 0.38, 2.05, 0, 0.19, 0, primaryMat);
      addBox(g, 2.68, 0.32, 1.68, 0, 0.24, 0, glowMat);
      break;
    }
    case 'od_tree': {
      addCyl(g, 0.46, 0.36, 0.54, 12, 0, 0.27, 0, frameMat);
      addCyl(g, 0.09, 0.13, 1.15, 10, 0, 0.95, 0, makeMat('warm_walnut', 0x5e4028));
      const foliage = new THREE.Mesh(new THREE.DodecahedronGeometry(0.62, 1), primaryMat);
      foliage.position.set(0, 1.85, 0);
      foliage.castShadow = true;
      g.add(foliage);
      break;
    }
    case 'pr_chandelier': {
      addCyl(g, 0.12, 0.12, 0.22, 12, 0, 2.34, 0, brassMat);
      const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.035, 10, 28), brassMat);
      ring1.rotation.x = Math.PI / 2;
      ring1.position.y = 1.95;
      g.add(ring1);
      const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.028, 10, 24), brassMat);
      ring2.rotation.x = Math.PI / 2;
      ring2.position.y = 1.68;
      g.add(ring2);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.08), warmGlowMat);
        c.position.set(Math.cos(a) * 0.56, 1.82, Math.sin(a) * 0.56);
        g.add(c);
      }
      interactiveParts.spinners.push(ring1, ring2);
      break;
    }
    case 'pr_sculpture':
    case 'pr_instrument':
    case 'pr_island_sig': {
      addCyl(g, 0.38, 0.44, 0.72, 14, 0, 0.36, 0, frameMat);
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.032, 10, 28), brassMat);
      r1.position.y = 1.24;
      const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.028, 10, 24), primaryMat);
      r2.position.y = 1.24;
      r2.rotation.y = Math.PI / 2;
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.16), glowMat);
      core.position.y = 1.24;
      g.add(r1, r2, core);
      interactiveParts.spinners.push(r1, r2, core);
      break;
    }
    default: {
      // Sculpted fallback for desks, cabinets, chests, nightstands, mirrors, benches, statues, pedestals
      addBox(g, spec.w * 0.92, spec.h * 0.86, spec.d * 0.90, 0, spec.h * 0.43, 0, primaryMat);
      addBox(g, spec.w * 0.98, 0.07, spec.d * 0.96, 0, spec.h * 0.88, 0, brassMat);
      break;
    }
  }

  g.userData.furnitureSpec = spec;
  g.userData.interactiveParts = interactiveParts;
  g.userData.activeState = active;
  return g;
}
