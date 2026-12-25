// /v77-hypercity/v81_earth/interiors.mjs
// PROVADIA v81 — simple walk-in procedural interiors for real buildings (type from Overture class): apartment,
// boutique, office lobby, hotel lobby, clinic, café / research lab. Built in an isolated pocket above the scene so the
// city geometry stays untouched; obsidian floors with gold inlay, warm cove lights, furniture, windows showing the
// day/night city glow, and an exit door. A PROVADIA Production.
import { patchMaterial } from './shading.mjs';
import { textSprite } from './street.mjs';

const TYPES = { 1: 'APARTMENT', 2: 'BOUTIQUE', 3: 'OFFICE LOBBY', 4: 'HOTEL LOBBY', 5: 'WORKSHOP', 6: 'CIVIC HALL', 7: 'LIBRARY', 8: 'CLINIC', 9: 'SANCTUARY', 10: 'STATION CONCOURSE' };
export const POCKET_Y = 20000;

export function buildInterior(THREE, U, b, region) {
  const type = TYPES[b.cls] || (region === 'POLAR' ? 'RESEARCH LAB' : (b.h > 40 ? 'OFFICE LOBBY' : 'CAFÉ'));
  const W = Math.max(12, Math.min(30, b.radius * 1.4)), D = W * 0.8, H = 4.2;
  const g = new THREE.Group(); g.name = 'V81_INTERIOR_' + type.replace(/\W+/g, '_'); g.position.set(0, POCKET_Y, 0);
  const m = (o, key) => patchMaterial(o, U, { key });
  const floorTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#060607'; x.fillRect(0, 0, 512, 512); x.strokeStyle = '#d4af37'; x.lineWidth = 3; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, 512); x.stroke(); x.beginPath(); x.moveTo(0, i * 64); x.lineTo(512, i * 64); x.stroke(); } x.beginPath(); x.arc(256, 256, 120, 0, Math.PI * 2); x.stroke(); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(W / 8, D / 8); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), m(new THREE.MeshStandardMaterial({ map: floorTex, metalness: 0.6, roughness: 0.18 }), 'ifloor')); floor.rotation.x = -Math.PI / 2; g.add(floor);
  const wallMat = m(new THREE.MeshStandardMaterial({ color: type === 'CLINIC' || type === 'RESEARCH LAB' ? 0xe9ecef : 0xd8ccb4, roughness: 0.7, side: THREE.BackSide }), 'iwall');
  const room = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), wallMat); room.position.y = H / 2; g.add(room);
  const gold = m(new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 1, roughness: 0.25 }), 'igold'); const obs = m(new THREE.MeshStandardMaterial({ color: 0x0b0b0e, metalness: 0.5, roughness: 0.3 }), 'iobs');
  const fabric = m(new THREE.MeshStandardMaterial({ color: type === 'APARTMENT' ? 0x6b2d16 : 0x1d2a4a, roughness: 0.85 }), 'ifab'); const light = m(new THREE.MeshBasicMaterial({ color: 0xffe6b0 }), 'ilight');
  const box = (w, h, d, x, y, z, mat) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); o.position.set(x, y, z); g.add(o); return o; };
  box(W, 0.12, 0.12, 0, H - 0.3, -D / 2 + 0.1, gold); box(W, 0.12, 0.12, 0, H - 0.3, D / 2 - 0.1, gold); box(0.12, 0.12, D, -W / 2 + 0.1, H - 0.3, 0, gold); box(0.12, 0.12, D, W / 2 - 0.1, H - 0.3, 0, gold);
  for (let i = -1; i <= 1; i++) box(W * 0.22, 0.05, 1.2, i * W * 0.3, H - 0.05, 0, light);
  // windows with city glow
  const win = m(new THREE.MeshBasicMaterial({ color: 0x1d2b44 }), 'iwin'); for (let i = -2; i <= 2; i++) box(W * 0.14, H * 0.5, 0.05, i * W * 0.18, H * 0.55, -D / 2 + 0.04, win);
  if (type === 'APARTMENT' || type === 'HOTEL LOBBY') { box(3.2, 0.5, 1.0, 0, 0.25, D * 0.15, fabric); box(3.2, 0.7, 0.25, 0, 0.6, D * 0.15 + 0.4, fabric); box(1.6, 0.4, 0.9, 0, 0.2, -D * 0.05, obs); box(2.2, 0.08, 1.4, -W * 0.3, 0.75, -D * 0.2, gold); }
  if (type === 'BOUTIQUE' || type === 'CAFÉ') { box(W * 0.5, 1.0, 0.8, 0, 0.5, -D * 0.25, obs); box(W * 0.5, 0.06, 0.85, 0, 1.02, -D * 0.25, gold); for (let i = 0; i < 4; i++) { box(0.9, 0.75, 0.9, -W * 0.3 + i * W * 0.2, 0.375, D * 0.2, obs); box(0.95, 0.04, 0.95, -W * 0.3 + i * W * 0.2, 0.77, D * 0.2, gold); } }
  if (type === 'OFFICE LOBBY' || type === 'CIVIC HALL' || type === 'STATION CONCOURSE' || type === 'LIBRARY') { box(4.5, 1.1, 1.0, 0, 0.55, -D * 0.2, obs); box(4.6, 0.06, 1.05, 0, 1.12, -D * 0.2, gold); box(0.6, H, 0.6, -W * 0.3, H / 2, 0, gold); box(0.6, H, 0.6, W * 0.3, H / 2, 0, gold); }
  if (type === 'CLINIC' || type === 'RESEARCH LAB' || type === 'WORKSHOP') { for (let i = 0; i < 3; i++) box(2.4, 0.9, 0.8, -W * 0.25 + i * W * 0.25, 0.45, -D * 0.15, m(new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.4 }), 'ibench')); box(1.2, 0.7, 0.05, 0, 1.6, -D / 2 + 0.06, m(new THREE.MeshBasicMaterial({ color: 0x33d6ff }), 'iscreen')); }
  for (let i = 0; i < 4; i++) { const pot = box(0.5, 0.5, 0.5, (i % 2 ? 1 : -1) * (W / 2 - 1), 0.25, (i < 2 ? 1 : -1) * (D / 2 - 1), gold); const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.6, 7), m(new THREE.MeshLambertMaterial({ color: 0x2f6b3a }), 'ileaf')); leaf.position.set(pot.position.x, 1.3, pot.position.z); g.add(leaf); }
  const door = box(1.8, 2.6, 0.1, 0, 1.3, D / 2 - 0.06, gold); door.name = 'V81_INTERIOR_EXIT_DOOR';
  const sign = textSprite(THREE, [type, 'A PROVADIA Production · [E] exit'], 512, 128); sign.position.set(0, H - 0.9, -D / 2 + 0.3); sign.scale.set(4.4, 1.1, 1); g.add(sign);
  // lighting comes from the dimension's shared hemisphere + sun lights (no per-room lights: avoids global shader recompiles)
  return { group: g, type, W, D, H, spawn: { x: 0, y: POCKET_Y, z: D / 2 - 2 }, door: { x: 0, z: D / 2 - 0.6 } };
}
export default buildInterior;
