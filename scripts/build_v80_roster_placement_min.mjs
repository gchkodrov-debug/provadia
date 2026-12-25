// PROVADIA v80 — derive the compact runtime placement table for v80_rigged_characters_286.mjs from the
// canonical roster (config/v80_286_embodied_agents_roster.json, owned by the roster lane). Read-only on the
// source; writes config/v80_286_embodied_agents_placement.min.json (≈40 KB instead of ≈1.1 MB at runtime).
// Usage: node scripts/build_v80_roster_placement_min.mjs
import fs from 'node:fs';
import crypto from 'node:crypto';

const SRC = '/root/provadia-forge/config/v80_286_embodied_agents_roster.json';
const OUT = '/root/provadia-forge/config/v80_286_embodied_agents_placement.min.json';
const raw = fs.readFileSync(SRC);
const r = JSON.parse(raw);
const agents = (r.agents || []).map((a) => ({
  id: a.agentId,
  name: a.name,
  cohort: a.cohort,
  tier: a.tier,
  role: String(a.role || '').slice(0, 90),
  realm: a.station?.realmId || a.homeWorld || null,
  building: a.station?.buildingId || null,
  glb: a.body?.glb || a.body?.lod0Glb || null,
  lod1: a.body?.lod1Glb || null,
  station: a.station ? { worldId: a.station.districtId || null, x: +a.station.x, y: +a.station.y, z: +a.station.z, facing: +(a.station.facingRad ?? 0) } : null
}));
const out = {
  schema: 'provadia.v80.embodied_agents_placement.min.v1',
  derivedFrom: 'config/v80_286_embodied_agents_roster.json',
  sourceSha256: crypto.createHash('sha256').update(raw).digest('hex'),
  sourceGeneratedAtUtc: r.generatedAtUtc || null,
  derivedAtUtc: new Date().toISOString(),
  count: agents.length,
  credit: 'A PROVADIA Production.',
  agents
};
fs.writeFileSync(OUT, JSON.stringify(out));
console.log(JSON.stringify({ out: OUT, count: agents.length, bytes: fs.statSync(OUT).size, sourceSha256: out.sourceSha256 }));
