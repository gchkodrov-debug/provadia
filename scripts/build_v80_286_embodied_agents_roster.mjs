#!/usr/bin/env node
// PROVADIA v80 — Phase B1: 286-agent embodied census, deterministic 3D stations & local dual-model brain routing.
// Reads ONLY real sources (File 218 W15 roster code, LWIN-001 30-world agent CSV, v65.6 Package H manifest,
// FC-021 archetype manifest, v77 hypercity cyborg spawn, v79 173-world multi-floor registry) and writes:
//   config/v80_286_embodied_agents_roster.json
//   /opt/provadia/data/provadia_entity_scene_graph.sqlite  (CLASS_07 upsert, ProvadiaEntityContract fields)
// Usage: node scripts/build_v80_286_embodied_agents_roster.mjs [--no-db]
// A PROVADIA Production.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const REPO = '/root/provadia-forge';
const OUT_ROSTER = path.join(REPO, 'config/v80_286_embodied_agents_roster.json');
const SCENE_DB = '/opt/provadia/data/provadia_entity_scene_graph.sqlite';
const SRC = Object.freeze({
  w15RosterCode: '/opt/provadia/api_v12/vps_api_server/provadia_archipelago_232_crew_v13.mjs',
  w15PilotConfig: '/opt/provadia/api_v12/vps_api_server/pilot_interactive_agents.json',
  file218Engine: '/opt/provadia/api_v12/vps_api_server/provadia_rpg_agents_v15.mjs',
  institutions29: '/opt/provadia/api_v12/src/provadia_29_services_and_health_v8_1.mjs',
  lwinCsv: path.join(REPO, 'config/sources_v80/lwin_30_world_agents_12_attributes.csv'),
  packageHManifest: path.join(REPO, 'avatar-wardrobe-v65/provadia_v65_6_10_free_avatars_manifest.json'),
  fc021Manifest: path.join(REPO, 'models/personal_agents_v47/archetypes_manifest_v47.json'),
  hypercityIndex: path.join(REPO, 'v77-hypercity/index.html'),
  worldsManifest: path.join(REPO, 'config/v79_173_worlds_multifloor_manifest.json'),
  worldsRegistryCode: path.join(REPO, 'v77-hypercity/v79_world_multifloor_registry_173.mjs'),
  w15BodyManifest: path.join(REPO, 'models/w15_agents/meshy_body_manifest.json'),
  ivoGlb: path.join(REPO, 'the_arch/assets/models/ivo_cyborg_master_v44.glb'),
});
const DRIVE_REFS = Object.freeze({
  file218Folder: '1f3PLVmISuUF8aly0dUSL1pTWhM8CoQrS',
  file218PilotJson: '1QkOOR6WnPXogk3_esMTkZWDOoznbeUIw',
  lwinPackageZip: '1ex9Ebla0W0KnebJilLfj9HeQEaWeJqNa (csv/lwin_30_world_agents_12_attributes.csv)',
  lwinMasterSpecMd: '1vE-qmGaDwm9PDaGtXs3Ly0rq_yrNEm8Z',
  lwinV030Transcript: '1QWX7giIr9u83bV_O4cDsgtCLfGH-irUm',
});

// Section 12 frozen front-boulevard spawn box.
const SPAWN_BOX = Object.freeze({ xMin: -180, xMax: 180, zMin: -165, zMax: 160 });
const insideSpawnBox = (x, z) => x >= SPAWN_BOX.xMin && x <= SPAWN_BOX.xMax && z >= SPAWN_BOX.zMin && z <= SPAWN_BOX.zMax;

const sha256 = (b) => crypto.createHash('sha256').update(b).digest('hex');
const fileSha = (p) => (fs.existsSync(p) ? sha256(fs.readFileSync(p)) : null);
const r3 = (n) => Math.round(n * 1000) / 1000;
const pad3 = (n) => String(n).padStart(3, '0');
const ref = (p, locator) => ({ path: p, sha256: fileSha(p), locator });

// ---------- tiny RFC4180 CSV parser (quoted fields, embedded commas/newlines) ----------
function parseCsv(text) {
  const rows = []; let row = []; let f = ''; let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; }
      else f += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(f); f = ''; if (row.length > 1 || row[0] !== '') rows.push(row); row = [];
    } else f += c;
  }
  if (f !== '' || row.length) { row.push(f); rows.push(row); }
  const [hdr, ...body] = rows;
  return body.map((r) => Object.fromEntries(hdr.map((h, i) => [h, r[i] ?? ''])));
}

function trimWords(text, maxWords = 35, maxChars = 220) {
  let s = String(text || '').replace(/\s+/g, ' ').trim();
  const w = s.split(' ');
  if (w.length > maxWords) s = w.slice(0, maxWords).join(' ').replace(/[,;:\-]+$/, '') + '.';
  if (s.length > maxChars) s = s.slice(0, maxChars - 1).replace(/\s+\S*$/, '').replace(/[,;:\-]+$/, '') + '.';
  return s;
}

// ---------- world registry ----------
const worlds = JSON.parse(fs.readFileSync(SRC.worldsManifest, 'utf8'));
const realmById = new Map(worlds.realms.map((r) => [r.realmId, r]));
const districtById = new Map(worlds.districts.map((d) => [d.districtId, d]));
function floorY(realm, floorId) {
  const f = (realm.floors || []).find((x) => x.id === floorId) || (realm.floors || []).find((x) => x.id === 'F1');
  return f ? Number(f.y) : 0;
}
function hasFloor(realm, floorId) { return (realm.floors || []).some((x) => x.id === floorId); }

// Deterministic ring placement around a realm's centre. Facing points back at the realm centre (people face the
// citadel/podium they serve) unless faceOutward is set (podiums face their plaza).
function ringStation({ realmId, floorId = 'F1', radius, index, count, phaseRad = 0, faceOutward = false, buildingId }) {
  const realm = realmById.get(realmId);
  if (!realm) throw new Error(`UNKNOWN_REALM:${realmId}`);
  const fid = hasFloor(realm, floorId) ? floorId : 'F1';
  const angle = phaseRad + (2 * Math.PI * index) / Math.max(1, count);
  let dx = Math.cos(angle) * radius;
  let dz = Math.sin(angle) * radius;
  let x = realm.position.x + dx;
  let z = realm.position.z + dz;
  let mirrored = false;
  if (insideSpawnBox(x, z)) { // mirror toward the far side of the citadel (deterministic, stays in realm)
    dz = -Math.abs(dz) - 0.001; z = realm.position.z + dz; mirrored = true;
    if (insideSpawnBox(x, z)) { z = SPAWN_BOX.zMin - 1 - (index % 5); }
  }
  const towardCentre = Math.atan2(realm.position.x - x, realm.position.z - z);
  const facingRad = faceOutward ? towardCentre + Math.PI : towardCentre;
  return {
    districtId: realm.districtId, realmId, buildingId: buildingId || `${realmId}_CITADEL`, floorId: fid,
    x: r3(x), y: floorY(realm, fid), z: r3(z),
    facingRad: r3(Math.atan2(Math.sin(facingRad), Math.cos(facingRad))),
    facingDeg: r3(((facingRad * 180) / Math.PI % 360 + 360) % 360),
    placementRule: `ring(radius=${radius},index=${index}/${count},phase=${r3(phaseRad)})${mirrored ? '+spawnBoxMirror' : ''}`,
  };
}
// Command podium: 4 m in front of the realm centre along the realm->district-centre axis, facing the plaza.
function podiumStation({ realmId, floorId = 'F1', buildingId }) {
  const realm = realmById.get(realmId);
  const d = districtById.get(realm.districtId);
  let vx = d.worldCenter.x - realm.position.x; let vz = d.worldCenter.z - realm.position.z;
  const len = Math.hypot(vx, vz);
  if (len < 1e-6) { vx = 0; vz = 1; } else { vx /= len; vz /= len; }
  let x = realm.position.x + vx * 4; let z = realm.position.z + vz * 4;
  if (insideSpawnBox(x, z)) { z = realm.position.z - Math.abs(vz * 4) - 0.001; }
  const facing = Math.atan2(vx, vz); // facing outward toward the district plaza
  return {
    districtId: realm.districtId, realmId, buildingId: buildingId || `${realmId}_COMMAND_PODIUM`, floorId,
    x: r3(x), y: floorY(realm, floorId), z: r3(z), facingRad: r3(facing),
    facingDeg: r3(((facing * 180) / Math.PI % 360 + 360) % 360), placementRule: 'commandPodium(4m toward district centre, facing plaza)',
  };
}

// ---------- brain routing (zero external endpoints) ----------
const M1 = { id: 'M1_4681', url: 'http://127.0.0.1:4681', label: 'Model #1 Architect (Qwen3-30B-A3B Q4_K_M, local llama.cpp)' };
const M2 = { id: 'M2_4682', url: 'http://127.0.0.1:4682', label: 'Model #2 Coder/3D (Qwen3.6-35B-A3B, local llama.cpp)' };
const BUILDER_RE = /\b(architect|builder|engineer|coder|code|forge|forger|factory|foundry|hologram|robotics?|artisan|synthesi[sz]er)\b/i;
function brainFor({ cohort, tier, role, name }) {
  let pick; let reason;
  if (cohort === 'LWIN_GOVERNOR') { pick = M1; reason = 'LWIN world governor -> M1 architect'; }
  else if (tier === 'KEEPER' || tier === 'CAPTAIN') { pick = M1; reason = `${tier} -> M1 architect`; }
  else if (name === 'Model #2 Cyborg') { pick = M2; reason = 'Model #2 avatar -> M2'; }
  else if (name === 'Model #1 Cyborg') { pick = M1; reason = 'Model #1 avatar -> M1'; }
  else if (BUILDER_RE.test(`${role} ${name}`)) { pick = M2; reason = `builder/coder role match (${(`${role} ${name}`).match(BUILDER_RE)[0]}) -> M2`; }
  else { pick = M1; reason = 'default civic/dialogue role -> M1'; }
  return {
    primary: pick.id, primaryUrl: pick.url, primaryLabel: pick.label,
    secondary: pick === M1 ? M2.id : M1.id,
    routingReason: reason, hardTimeoutMs: 1800,
    fallback: 'FILE218_SHIFT_BARK_DUTY_CARD (<50 ms, deterministic)',
    externalEndpoints: [],
  };
}

// File 218 generic duty-card bark templates (verbatim from getCachedShiftBark in provadia_rpg_agents_v15.mjs).
const file218Templates = (name, worldName) => [
  `${name} here on ${worldName}. Shift checks are clean—inspect the station reel when ready.`,
  `Steady work across ${worldName} this cycle. Ask about the current bench or pick up a craft task.`,
  `Keeping ${worldName} calibrated on watch. Check the Chronicle Stele for verified milestones.`,
];
const WORLD_DIEGETIC_NAMES = Object.freeze({
  W01: 'The Eternal Archive', W02: 'Living Mint', W03: 'Umbrella Galaxy', W04: 'Living Agora', W05: 'Chamber of Possibilities',
  W06: 'Software Factory', W07: 'Observatory Intelligence', W08: 'Time Machine', W09: 'Chamber of Trust', W10: 'Intelligence Universe',
  W11: 'Underground Mine', W12: 'Space Worlds', W13: 'Social Media Universe', W14: 'Software Hospital', W15: 'AI Workforce',
  W16: 'Web3 Services', W17: 'Idea Foundry', W18: 'Sovereign Estates', W19: 'Global Merchant Alliance', W20: 'Wallet & Exchange Universe',
  W21: 'Blockchain Nervous System', W22: 'Eternal Gallery of NFTs', W23: 'The Eternal Builders', W24: 'The Infinite Academy',
  W25: 'The Eternal Spellforge', W26: 'The Vault of Eternity', W27: 'Crystal Dominion', W28: 'Constellation of Minds', W29: 'The Sovereign Shield',
});

const roster = [];
const gaps = [];
const overlaps = [];

// ===================== COHORT 1: 238 W15 workforce (File 204/205/207/208 + File 218) =====================
const { buildPermanentRoster238 } = await import(SRC.w15RosterCode);
const islands = buildPermanentRoster238(null);
const w15 = islands.flatMap((i) => i.agents.map((a) => ({ ...a, worldName: i.worldName }))).sort((a, b) => a.agentNumber - b.agentNumber);
const pilotCfg = JSON.parse(fs.readFileSync(SRC.w15PilotConfig, 'utf8'));
const pilotByNum = new Map(pilotCfg.pilotAgents.map((p) => [p.agentNumber, p]));
// pilot-name consistency check vs File 218 pilot config
const pilotNameMismatches = pilotCfg.pilotAgents.filter((p) => w15.find((a) => a.agentNumber === p.agentNumber)?.name !== p.name)
  .map((p) => ({ agentNumber: p.agentNumber, pilotName: p.name, rosterName: w15.find((a) => a.agentNumber === p.agentNumber)?.name }));
const perWorldIdx = new Map();
const perWorldCount = new Map();
for (const a of w15) perWorldCount.set(a.worldCode, (perWorldCount.get(a.worldCode) || 0) + 1);
for (const a of w15) {
  const idx = perWorldIdx.get(a.worldCode) || 0; perWorldIdx.set(a.worldCode, idx + 1);
  const realmId = `W-${a.worldCode.slice(1)}`;
  const isW15Hub = a.worldCode === 'W15';
  const station = ringStation({
    realmId, floorId: isW15Hub ? 'F3' : 'F1', radius: isW15Hub ? 9 : 11, index: idx, count: perWorldCount.get(a.worldCode),
    buildingId: isW15Hub ? 'W15_238_AGENT_OPS' : `${realmId}_CITADEL`,
  });
  const pilot = pilotByNum.get(a.agentNumber) || null;
  const worldName = WORLD_DIEGETIC_NAMES[a.worldCode] || a.worldName;
  const agentId = `W15-${pad3(a.agentNumber)}`;
  roster.push({
    agentId, cohort: 'W15_WORKFORCE_238', cohortRank: a.agentNumber,
    numberTag: `#${pad3(a.agentNumber)}`, name: a.name, role: a.role, tier: a.tier,
    isNamedCaptain: Boolean(a.isNamedCaptain && a.tier === 'CAPTAIN'), homeWorld: a.worldCode, homeWorldName: worldName,
    sourceAgentId: a.agentId, sourceStatus: 'SOURCED_FROM_LIVE_CODE',
    sourceRefs: [ref(SRC.w15RosterCode, `buildPermanentRoster238() agentNumber=${a.agentNumber}`), ...(pilot ? [ref(SRC.w15PilotConfig, `pilotAgents[agentNumber=${a.agentNumber}]`)] : [])],
    file218Pilot: Boolean(pilot),
    voiceQuirk: pilot?.voiceQuirk || null,
    body: { glb: a.tier === 'KEEPER' ? '/models/w15_agents/solnik_mcr0150_keeper.glb' : a.tier === 'CAPTAIN' ? '/models/w15_agents/w15_captain_hero.glb' : '/models/w15_agents/w15_agent_body_parts.glb', manifest: '/models/w15_agents/meshy_body_manifest.json', tradeCrest: a.tradeCrest },
    station,
    brain: brainFor({ cohort: 'W15', tier: a.tier, role: a.role, name: a.name }),
    fallbackBarks: (pilot?.fallbackBarks?.length ? pilot.fallbackBarks : file218Templates(a.name, worldName)).map((b) => trimWords(b, 30, 210)),
    fallbackBarkSource: pilot ? 'FILE218_PILOT_FALLBACK_BARKS' : 'FILE218_DUTY_CARD_TEMPLATES',
    sideWorkOrders: pilot?.sideWorkOrders?.map((w) => ({ workOrderId: w.workOrderId, title: w.title })) || [],
    legacy: { file218AssignedRoad_NOT_USED: a.assignedRoad, file218AssignedModel_NOT_USED: a.assignedModel, sceneGraphEntityId: `CLASS07_W15_AGENT_${pad3(a.agentNumber)}` },
  });
}

// ===================== COHORT 2: 30 LWIN-001 world governors =====================
const lwinRows = parseCsv(fs.readFileSync(SRC.lwinCsv, 'utf8'));
const inst = await import(SRC.institutions29);
const W29 = (inst.CANONICAL_29_INSTITUTION_SERVICES || []).map((x) => ({ code: x.code, name: x.canonicalName || x.name }));
const STOP = new Set(['the', 'of', 'and', 'world', 'universe', 'nfts', '&']);
const toks = (s) => new Set(String(s).toLowerCase().replace(/\([^)]*\)/g, ' ').replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((t) => t && !STOP.has(t)));
// Manual crosswalk overrides (documented): WA28 "Sovereign Finance" == W20 "Wallet, Exchange & DeFi Universe" per LWIN spec
// attr_01 (non-custodial wallet previews, synthetic intents, coin-discount simulation) — no shared name tokens.
const MANUAL_WA_TO_W = { WA28: { w: 'W20', reason: 'LWIN spec WA28 purpose = non-custodial wallet/exchange previews == W20 Wallet, Exchange & DeFi' } };
const waCrosswalk = [];
for (const row of lwinRows) {
  const wa = row.world_code; const t = toks(row.canonical_world_name);
  let match = null; let method = null; let best = 0;
  for (const w of W29) { // best Jaccard among token-subset candidates (exact token-set equality wins)
    const tw = toks(w.name);
    const aInB = [...t].every((x) => tw.has(x)); const bInA = [...tw].every((x) => t.has(x));
    if (!(t.size && tw.size && (aInB || bInA))) continue;
    const inter = [...t].filter((x) => tw.has(x)).length; const jac = inter / (t.size + tw.size - inter);
    if (jac > best) { best = jac; match = w.code; method = `NAME_TOKEN_SUBSET(jaccard=${jac.toFixed(2)})`; }
  }
  if (!match && MANUAL_WA_TO_W[wa]) { match = MANUAL_WA_TO_W[wa].w; method = `MANUAL_OVERRIDE: ${MANUAL_WA_TO_W[wa].reason}`; }
  waCrosswalk.push({ wa, name: row.canonical_world_name, w: match, method });
}
const unmatchedWa = waCrosswalk.filter((c) => !c.w);
const waRealmsAvailable = worlds.realms.filter((r) => /^WA-\d\d$/.test(r.realmId)).map((r) => r.realmId).sort();
if (unmatchedWa.length > waRealmsAvailable.length) throw new Error(`WA_UNMATCHED_${unmatchedWa.length}_GT_WA_REALMS_${waRealmsAvailable.length}`);
unmatchedWa.forEach((c, i) => { c.realmId = waRealmsAvailable[i]; c.method = `NO_W_EQUIVALENT -> registry institutional basilica ${waRealmsAvailable[i]} (ordered assignment)`; });
for (const c of waCrosswalk) if (c.w) c.realmId = `W-${c.w.slice(1)}`;
for (const row of lwinRows) {
  const wa = row.world_code; const cw = waCrosswalk.find((c) => c.wa === wa);
  const station = podiumStation({ realmId: cw.realmId, floorId: 'F1', buildingId: `${wa}_COMMAND_PODIUM@${cw.realmId}` });
  const isHeart = wa === 'WA14';
  const purpose = row.attr_01_intelligence_and_purpose; const surface = row.attr_11_visitor_interaction_surface;
  roster.push({
    agentId: `LWIN-${wa}`, canonicalGovernorId: `AGT-LWIN-${wa}`, cohort: 'LWIN_GOVERNOR_30', cohortRank: Number(wa.slice(2)),
    name: `${row.canonical_world_name} Governor`, role: row.agent_id, tier: 'GOVERNOR', homeWorld: wa, homeWorldName: row.canonical_world_name,
    sourceAgentId: row.agent_id, sourceStatus: 'SOURCED_FROM_SPEC_CSV',
    sourceRefs: [ref(SRC.lwinCsv, `world_code=${wa}`), { drive: DRIVE_REFS.lwinPackageZip }, { drive: DRIVE_REFS.lwinMasterSpecMd, locator: '§3 COMPLETE THIRTY-WORLD AGENT SPECIFICATION' }],
    worldCrosswalk: { w29: cw.w, method: cw.method },
    attributes12: Object.fromEntries(Object.entries(row).filter(([k]) => k.startsWith('attr_')).map(([k, v]) => [k, trimWords(v, 60, 400)])),
    idleState: isHeart ? { rhythm: 'QUIET', bpm: null, rule: 'WA14 Living Heart stays QUIET (bpm=null) unless verified WA06-backed work occurs' } : { rhythm: 'ON_DUTY' },
    body: { glb: '/models/w15_agents/w15_captain_hero.glb', note: 'governor rides the W15 captain hero body until a dedicated LWIN body ships' },
    station,
    brain: brainFor({ cohort: 'LWIN_GOVERNOR', tier: 'GOVERNOR', role: row.agent_id, name: row.canonical_world_name }),
    fallbackBarks: [trimWords(purpose, 30, 210), trimWords(surface || purpose, 30, 210), trimWords(`${row.canonical_world_name} podium is staffed. ${row.attr_09_independent_autonomy_tier0_1 || ''}`, 30, 210)],
    fallbackBarkSource: 'LWIN_SPEC_CSV_ATTR_01_11_09',
    legacy: {},
  });
}

// ===================== COHORT 3: v65.6 Package H founding envoys (10 free avatar skins) =====================
const pkgH = JSON.parse(fs.readFileSync(SRC.packageHManifest, 'utf8'));
const skins = pkgH.tenFreeSelectableSkins;
function resolveHomeRealm(homeWorld) {
  const s = String(homeWorld || '');
  const cands = [];
  for (const m of s.matchAll(/\bW(\d{2})\b/g)) cands.push(`W-${m[1]}`);
  for (const m of s.matchAll(/\bCity (\d{2})\b/gi)) cands.push(`CITY-${m[1]}`);
  for (const m of s.matchAll(/\b(IA|CP)-(\d{2})\b/g)) cands.push(`${m[1]}-${m[2]}`);
  for (const m of s.matchAll(/\bWA(\d{2})\b/g)) { const c = waCrosswalk.find((x) => x.wa === `WA${m[1]}`); if (c) cands.push(c.realmId); }
  // keep textual order of appearance
  const ordered = cands.map((c) => ({ c, i: s.search(new RegExp(c.replace('W-', 'W').replace('CITY-', 'City ').replace(/[-]/g, '[- ]?'), 'i')) }))
    .sort((a, b) => (a.i < 0 ? 1e9 : a.i) - (b.i < 0 ? 1e9 : b.i));
  const hit = ordered.find((o) => realmById.has(o.c));
  return hit ? hit.c : null;
}
const envoyHome = skins.map((s) => ({ s, realm: resolveHomeRealm(s.homeWorld) }));
const envoyPerRealm = new Map();
for (const e of envoyHome) envoyPerRealm.set(e.realm, (envoyPerRealm.get(e.realm) || 0) + 1);
const envoyIdx = new Map();
const OVERLAP_SKIN = { SOLNIK_MCR0150: 'W15-001', IVO_V44_CYBORG: 'FLAGSHIP-IVO-V44' };
for (const { s, realm } of envoyHome) {
  if (!realm) gaps.push({ cohort: 'FOUNDING_ENVOY', id: s.id, issue: `homeWorld not resolvable to registry realm: ${s.homeWorld}` });
  const i = envoyIdx.get(realm) || 0; envoyIdx.set(realm, i + 1);
  const station = ringStation({ realmId: realm || 'W-15', floorId: 'F1', radius: 16, index: i, count: envoyPerRealm.get(realm), phaseRad: Math.PI / 7, buildingId: `${realm}_ENVOY_PLAZA` });
  const agentId = `ENVOY-${s.id}`;
  const name = s.displayName || s.name || s.code;
  if (OVERLAP_SKIN[s.code]) overlaps.push({ agentId, overlapsWith: OVERLAP_SKIN[s.code], kind: 'SAME_CHARACTER_SKIN', note: `Package H ${s.id} (${s.code}) is the selectable-skin incarnation of ${OVERLAP_SKIN[s.code]}` });
  roster.push({
    agentId, cohort: 'FOUNDING_ENVOY_10_V65_6_PACKAGE_H', cohortRank: Number(String(s.id).replace(/\D/g, '')),
    name, role: `${s.archetype} (Package H companion envoy)`, tier: 'ENVOY', homeWorld: realm, homeWorldName: s.homeWorld,
    sourceAgentId: s.code, sourceStatus: 'SOURCED_FROM_MANIFEST',
    sourceRefs: [ref(SRC.packageHManifest, `tenFreeSelectableSkins[id=${s.id}]`), { note: 'v65.6 Package H = "all 10 Free Articulated 3D Playable Avatars" (v72_organism/harvest/registry_books/master_v70_v72_blueprint.md L149)' }],
    cohortInterpretation: 'Coordinator cohort "10 founding envoys" mapped to v65.6 Package H 10 free SLOT_A_COMPANION-eligible skins (the only documented 10-member founding cohort found).',
    body: { heightMeters: s.heightMeters ?? null, jointCount: s.jointCount ?? null, dualSlotEligible: s.dualSlotEligible || [] },
    station,
    brain: brainFor({ cohort: 'ENVOY', tier: 'ENVOY', role: s.archetype, name }),
    fallbackBarks: [
      trimWords(`${name} on watch at ${s.homeWorld}. Ask me for directions or a walking companion.`, 30, 210),
      trimWords(`I'm a free citizen birthright companion — ${s.archetype}. Pick a bench and I'll walk it with you.`, 30, 210),
      trimWords(`Steady shift here. The Chronicle Stele lists today's verified milestones if you want a starting point.`, 30, 210),
    ],
    fallbackBarkSource: 'DERIVED_FROM_PACKAGE_H_MANIFEST_FIELDS',
    identityOverlap: OVERLAP_SKIN[s.code] || null,
    legacy: {},
  });
}

// ===================== COHORT 4: FC-021 companions (4 GLB archetypes) =====================
const fc = JSON.parse(fs.readFileSync(SRC.fc021Manifest, 'utf8'));
const wa13 = waCrosswalk.find((c) => c.wa === 'WA13');
fc.archetypes.forEach((a, i) => {
  const station = ringStation({ realmId: wa13.realmId, floorId: 'F1', radius: 13, index: i, count: fc.archetypes.length, phaseRad: Math.PI / 4, buildingId: `WA13_SANCTUARY_COMPANION_BAY@${wa13.realmId}` });
  roster.push({
    agentId: `FC021-${a.archetypeId.replace(/_/g, '-')}`, cohort: 'FC021_COMPANION_4', cohortRank: i + 1,
    name: a.displayName, role: 'FC-021 free embodied citizen partner (WA26 harbor visitor scout protocol)', tier: 'COMPANION',
    homeWorld: 'WA13', homeWorldName: wa13.name, sourceAgentId: a.archetypeId, sourceStatus: 'SOURCED_FROM_MANIFEST',
    sourceRefs: [ref(SRC.fc021Manifest, `archetypes[archetypeId=${a.archetypeId}]`), ref(path.join(REPO, a.lod0Url.replace(/^\//, '')), 'lod0 GLB')],
    body: { lod0Glb: a.lod0Url, lod1Glb: a.lod1Url, heightM: a.heightM, boneCount: a.boneCount, animationCount: a.animationCount, lod0Sha256: a.lod0Sha256 },
    station,
    brain: brainFor({ cohort: 'FC021', tier: 'COMPANION', role: a.displayName, name: a.displayName }),
    fallbackBarks: [
      trimWords(`${a.displayName} standing by in the companion bay. Say the word and I'll walk with you.`, 30, 210),
      trimWords(`I can scout a harbor storefront or carry a palm-HUD route for you — no fee, ever.`, 30, 210),
      trimWords(`Companion bay is quiet this cycle. Pick a destination and I'll keep pace.`, 30, 210),
    ],
    fallbackBarkSource: 'DERIVED_FROM_FC021_ARCHETYPE_MANIFEST',
    legacy: { sceneGraphLegacyAliasCandidates: ['CLASS07_AGENT_FC021_ARIA', 'CLASS07_AGENT_FC021_KAEL', 'CLASS07_AGENT_FC021_LYRA', 'CLASS07_AGENT_FC021_ORION'], note: 'v79 harvest named FC-021 partners Aria/Kael/Lyra/Orion with no source; v80 uses the 4 GLB-backed archetypes' },
  });
});

// ===================== COHORT 5: 4 flagship minds =====================
const idx = fs.readFileSync(SRC.hypercityIndex, 'utf8');
function cyborgSpawn(id) {
  const m = idx.match(new RegExp(`spawnMatrixCyborg\\(\\{\\s*id: '${id}'[\\s\\S]*?x: (-?[\\d.]+), z: (-?[\\d.]+)`));
  const line = idx.slice(0, idx.indexOf(`id: '${id}', agentId:`)).split('\n').length;
  const glb = (idx.match(new RegExp(`id: '${id}'[\\s\\S]*?glbUrl: '([^']+)'`)) || [])[1] || null;
  return m ? { x: Number(m[1]), z: Number(m[2]), line, glb } : null;
}
for (const [id, nm] of [['M1', 'Model #1 Cyborg'], ['M2', 'Model #2 Cyborg']]) {
  const sp = cyborgSpawn(id);
  if (!sp) { gaps.push({ cohort: 'FLAGSHIP_MIND', id, issue: 'spawnMatrixCyborg not found in v77-hypercity/index.html' }); continue; }
  roster.push({
    agentId: `FLAGSHIP-${id}-CYBORG`, cohort: 'FLAGSHIP_MIND_4', cohortRank: id === 'M1' ? 1 : 2, name: nm,
    role: id === 'M1' ? 'Sovereign King seat — Model #1 architect avatar' : 'Sovereign King seat — Model #2 coder/3D avatar', tier: 'FLAGSHIP',
    homeWorld: 'SECTION12_FRONT_BOULEVARD', homeWorldName: 'Section 12 front boulevard (v77 hypercity spawn promenade)',
    sourceAgentId: `spawnMatrixCyborg:${id}`, sourceStatus: 'SOURCED_FROM_LIVE_CODE',
    sourceRefs: [ref(SRC.hypercityIndex, `L${sp.line} spawnMatrixCyborg({ id: '${id}' ... x:${sp.x}, z:${sp.z} })`)],
    body: { glb: sp.glb },
    station: { districtId: 'D01_METROPOLIS', realmId: null, buildingId: 'SECTION12_FRONT_BOULEVARD', floorId: 'F1', x: sp.x, y: 0, z: sp.z, facingRad: 0, facingDeg: 0, placementRule: 'canonical v77 spawnMatrixCyborg coordinates (escort patrol zMin=-26..zMax=28)', canonicalSpawnBoxException: true },
    brain: brainFor({ cohort: 'FLAGSHIP', tier: 'FLAGSHIP', role: '', name: nm }),
    fallbackBarks: id === 'M1'
      ? ['Click to talk — or let us walk together.', 'Walking right beside you on the marble promenade!', 'Ask me about any of the 248 architect and enterprise softwares.']
      : ['Click to build, explore, or talk.', 'Walking right beside you — where shall we go?', 'Ask me about any of the 247 coder, robotics, 3D and Web3 softwares.'],
    fallbackBarkSource: 'V77_HYPERCITY_INDEX_CYBORG_SPEECH_STRINGS',
    legacy: { v77AgentIdLabel: id === 'M1' ? 'W15-AG-001' : 'W15-AG-002' },
  });
}
{
  const ivoSkin = skins.find((s) => s.code === 'IVO_V44_CYBORG');
  const realm = resolveHomeRealm(ivoSkin?.homeWorld) || 'W-06';
  const station = ringStation({ realmId: realm, floorId: 'F1', radius: 19, index: 0, count: 1, phaseRad: Math.PI / 3, buildingId: `${realm}_IVO_V44_CORNER` });
  roster.push({
    agentId: 'FLAGSHIP-IVO-V44', cohort: 'FLAGSHIP_MIND_4', cohortRank: 3, name: 'Ivo v44', role: 'Weta-grade hybrid cyborg, playable salt-stone shunt (<82%)', tier: 'FLAGSHIP',
    homeWorld: realm, homeWorldName: ivoSkin?.homeWorld || null, sourceAgentId: 'IVO_V44', sourceStatus: 'SOURCED_FROM_LIVE_CODE',
    sourceRefs: [ref(SRC.ivoGlb, 'ivo_cyborg_master_v44.glb'), ref(path.join(REPO, 'the_arch/js/ivo_playable_corner_runtime_v44.mjs'), 'runtime'), ref(SRC.packageHManifest, 'SKIN-03 homeWorld')],
    body: { glb: '/the_arch/assets/models/ivo_cyborg_master_v44.glb', bones: 23, morphs: 16 },
    station, brain: brainFor({ cohort: 'FLAGSHIP', tier: 'FLAGSHIP', role: 'cyborg factory', name: 'Ivo v44' }),
    fallbackBarks: ['Ivo here. Salt-stone shunt is holding under eighty-two percent.', 'Scan a palm quest with me or watch the factory line.', 'Corner is clear. Walk with me if you need a guide.'],
    fallbackBarkSource: 'DERIVED_FROM_IVO_V44_RUNTIME_DESCRIPTORS', legacy: { sceneGraphEntityId: 'CLASS07_AGENT_IVO_V44_PALM_SCANNER' },
  });
}
{
  const wa26 = waCrosswalk.find((c) => c.wa === 'WA26');
  const station = ringStation({ realmId: wa26.realmId, floorId: 'F4', radius: 6, index: 0, count: 1, phaseRad: Math.PI / 2, buildingId: 'WA26_LEVEL180_CROWN_PENTHOUSE' });
  const lwin26 = lwinRows.find((r) => r.world_code === 'WA26');
  overlaps.push({ agentId: 'FLAGSHIP-SERA-VANE', overlapsWith: 'LWIN-WA26', kind: 'NAMED_IN_GOVERNOR_ID', note: `LWIN WA26 governor agent_id is "${lwin26.agent_id}"; the LWIN spec keeps Sera Vane as WA26's dedicated real-estate envoy under LCIA-CONTRACT-04, so both are kept as distinct embodied seats` });
  roster.push({
    agentId: 'FLAGSHIP-SERA-VANE', cohort: 'FLAGSHIP_MIND_4', cohortRank: 4, name: 'Sera Vane', role: 'WA26 Property Authority Envoy (guided tours, parcel comparisons; zero wallet/signing authority, PCN-20261201-0006)', tier: 'FLAGSHIP',
    homeWorld: 'WA26', homeWorldName: 'Sovereign Estates', sourceAgentId: 'SERA_VANE_WA26_ENVOY', sourceStatus: 'SOURCED_FROM_SPEC_AND_REGISTRY',
    sourceRefs: [ref(SRC.worldsRegistryCode, "district F4 props 'sera_vane_envoy'"), { drive: DRIVE_REFS.lwinMasterSpecMd, locator: 'WA26 Sera Vane under LCIA-CONTRACT-04' }],
    body: { glb: null, note: 'no dedicated Sera Vane GLB found in repo; 3D worker should assign a body' },
    station, brain: brainFor({ cohort: 'FLAGSHIP', tier: 'FLAGSHIP', role: 'concierge envoy', name: 'Sera Vane' }),
    fallbackBarks: ['Sera Vane, WA26 Property Envoy. I can tour you through any parcel — read-only, no signing.', 'Level-180 penthouse doors open at 4.2 metres. Want the guided tour?', 'Compare two parcels side by side and I will walk you through both.'],
    fallbackBarkSource: 'DERIVED_FROM_WA26_REGISTRY_AND_V77_SPEECH', legacy: { sceneGraphEntityId: 'CLASS07_AGENT_SERA_VANE_WA26_ENVOY' },
  });
}

// ---------- collision resolver (same floor, < 1.2 m) : rotate later agent around its realm centre ----------
let collisionsResolved = 0;
for (let i = 0; i < roster.length; i++) {
  const a = roster[i].station; if (!a.realmId) continue;
  let guard = 0;
  const clash = () => roster.slice(0, i).some((b) => b.station.floorId === a.floorId && Math.hypot(b.station.x - a.x, b.station.z - a.z) < 1.2);
  while (clash() && guard < 24) {
    const realm = realmById.get(a.realmId);
    const ang = Math.atan2(a.z - realm.position.z, a.x - realm.position.x) + Math.PI / 12;
    const rad = Math.hypot(a.x - realm.position.x, a.z - realm.position.z) + 0.6;
    let x = realm.position.x + Math.cos(ang) * rad; let z = realm.position.z + Math.sin(ang) * rad;
    if (insideSpawnBox(x, z)) z = realm.position.z - Math.abs(Math.sin(ang) * rad) - 0.001;
    a.x = r3(x); a.z = r3(z);
    const f = Math.atan2(realm.position.x - x, realm.position.z - z); a.facingRad = r3(f); a.facingDeg = r3(((f * 180) / Math.PI % 360 + 360) % 360);
    a.placementRule += '+collisionRotate'; guard++; collisionsResolved++;
  }
}

// ---------- canonical index, contract & validation ----------
roster.forEach((a, i) => {
  a.canonicalIndex = i + 1;
  a.station.insideSpawnBox = insideSpawnBox(a.station.x, a.station.z);
  a.entityContract = {
    entity_id: a.legacy?.sceneGraphEntityId && a.cohort !== 'FOUNDING_ENVOY_10_V65_6_PACKAGE_H' ? a.legacy.sceneGraphEntityId : `CLASS07_V80_${a.agentId.replace(/-/g, '_')}`,
    entity_class: 'CLASS_07_EMBODIED_AGENTS_AND_BOTS',
    world_id: a.station.districtId,
    building_id: a.station.buildingId,
    floor_id: a.station.floorId,
    current_state: { agentId: a.agentId, displayName: a.name, cohort: a.cohort, realmId: a.station.realmId, position: { x: a.station.x, y: a.station.y, z: a.station.z }, facingRad: a.station.facingRad, active: true, nameplateCullM: 18, brainPrimary: a.brain.primary, ...(a.idleState ? { idleState: a.idleState } : {}) },
    deterministic_actions: ['standAtStation', 'talkViaLocalDualBrain', 'shiftBarkFallback', ...(a.cohort === 'LWIN_GOVERNOR_30' ? ['governWorldPodium'] : []), ...(a.cohort.startsWith('W15') ? ['patrolDistrict', 'rideGlassElevator', 'reportToDirector'] : []), ...(a.cohort.startsWith('FC021') || a.cohort.startsWith('FOUNDING') ? ['coWalk'] : [])],
    owner_passport: 'HOUSE',
    parent_coordinator: [a.brain.primary, a.brain.secondary],
    source_path: a.sourceRefs.find((r) => r.path)?.path || null,
  };
});

const byCohort = roster.reduce((m, a) => ((m[a.cohort] = (m[a.cohort] || 0) + 1), m), {});
const ids = new Set(roster.map((a) => a.agentId));
const entityIds = new Set(roster.map((a) => a.entityContract.entity_id));
const spawnViolations = roster.filter((a) => a.station.insideSpawnBox && !a.station.canonicalSpawnBoxException).map((a) => a.agentId);
const spawnExceptions = roster.filter((a) => a.station.canonicalSpawnBoxException).map((a) => a.agentId);
const unknownRealms = roster.filter((a) => a.station.realmId && !realmById.has(a.station.realmId)).map((a) => a.agentId);
const externalBrains = roster.filter((a) => a.brain.externalEndpoints.length || !/^http:\/\/127\.0\.0\.1:468[12]$/.test(a.brain.primaryUrl)).map((a) => a.agentId);
let minSep = Infinity;
for (let i = 0; i < roster.length; i++) for (let j = i + 1; j < roster.length; j++) {
  const A = roster[i].station; const B = roster[j].station;
  if (A.floorId === B.floorId) minSep = Math.min(minSep, Math.hypot(A.x - B.x, A.z - B.z));
}
const CANON = { W15_WORKFORCE_238: 238, LWIN_GOVERNOR_30: 30, FOUNDING_ENVOY_10_V65_6_PACKAGE_H: 10, FC021_COMPANION_4: 4, FLAGSHIP_MIND_4: 4 };
const cohortCheck = Object.entries(CANON).map(([k, v]) => ({ cohort: k, expected: v, actual: byCohort[k] || 0, ok: (byCohort[k] || 0) === v }));
const distinctIdentities = roster.length - new Set(overlaps.filter((o) => o.kind === 'SAME_CHARACTER_SKIN').map((o) => o.agentId)).size;

const out = {
  schema: 'provadia.v80.embodied_agents_roster.v1',
  generatedAtUtc: new Date().toISOString(),
  generator: 'scripts/build_v80_286_embodied_agents_roster.mjs',
  credit: 'A PROVADIA Production.',
  totals: { rosterEntries: roster.length, canonicalTarget: 286, uniqueAgentIds: ids.size, uniqueEntityIds: entityIds.size, distinctCharacterIdentities: distinctIdentities, byCohort, cohortCheck },
  validation: {
    spawnBox: SPAWN_BOX, spawnBoxViolations: spawnViolations, canonicalSpawnBoxExceptions: spawnExceptions,
    unknownRealms, externalBrainEndpoints: externalBrains, minSameFloorSeparationM: r3(minSep), collisionsResolved,
    file218PilotNameMismatches: pilotNameMismatches,
    brainSplit: roster.reduce((m, a) => ((m[a.brain.primary] = (m[a.brain.primary] || 0) + 1), m), {}),
  },
  honesty: { gaps, overlaps, reconstructedFromSpec: roster.filter((a) => a.sourceStatus === 'RECONSTRUCTED_FROM_SPEC').length },
  worldRegistry: { manifest: 'config/v79_173_worlds_multifloor_manifest.json', sha256: fileSha(SRC.worldsManifest), districts: worlds.totalMacroDistricts, realms: worlds.totalMultiFloorRealms, floors: worlds.totalWalkableFloorLevels },
  lwinWorldCrosswalk: waCrosswalk,
  sources: Object.fromEntries(Object.entries(SRC).map(([k, p]) => [k, { path: p, sha256: fileSha(p) }])),
  driveSources: DRIVE_REFS,
  agents: roster,
};
fs.writeFileSync(OUT_ROSTER, JSON.stringify(out, null, 2) + '\n');

// ---------- scene graph upsert ----------
let dbReport = { skipped: true };
if (!process.argv.includes('--no-db')) {
  const db = new DatabaseSync(SCENE_DB);
  db.exec('PRAGMA busy_timeout = 5000;');
  const before = db.prepare("SELECT COUNT(*) AS n FROM entities WHERE entity_class='CLASS_07_EMBODIED_AGENTS_AND_BOTS'").get().n;
  const now = new Date().toISOString();
  const up = db.prepare(`INSERT INTO entities (entity_id, entity_class, world_id, building_id, floor_id, current_state_json, deterministic_actions_json, owner_passport, parent_coordinator_json, source_path, verified_at_utc)
    VALUES (?,?,?,?,?,?,?,?,?,?,?)
    ON CONFLICT(entity_id) DO UPDATE SET entity_class=excluded.entity_class, world_id=excluded.world_id, building_id=excluded.building_id, floor_id=excluded.floor_id,
      current_state_json=excluded.current_state_json, deterministic_actions_json=excluded.deterministic_actions_json, owner_passport=excluded.owner_passport,
      parent_coordinator_json=excluded.parent_coordinator_json, source_path=excluded.source_path, verified_at_utc=excluded.verified_at_utc`);
  const existing = new Set(db.prepare('SELECT entity_id FROM entities').all().map((r) => r.entity_id));
  let inserted = 0; let updated = 0;
  db.exec('BEGIN');
  try {
    for (const a of roster) {
      const c = a.entityContract;
      if (existing.has(c.entity_id)) updated++; else inserted++;
      up.run(c.entity_id, c.entity_class, c.world_id, c.building_id, c.floor_id, JSON.stringify(c.current_state), JSON.stringify(c.deterministic_actions), c.owner_passport, JSON.stringify(c.parent_coordinator), c.source_path, now);
    }
    // Legacy v79 rows superseded by v80 canonical rows: annotate (never delete).
    const supersede = { CLASS07_AGENT_SOLNIK_MCR_0150: 'CLASS07_W15_AGENT_001', CLASS07_AGENT_FC021_ARIA: null, CLASS07_AGENT_FC021_KAEL: null, CLASS07_AGENT_FC021_LYRA: null, CLASS07_AGENT_FC021_ORION: null };
    const getS = db.prepare('SELECT current_state_json FROM entities WHERE entity_id=?');
    const setS = db.prepare('UPDATE entities SET current_state_json=? WHERE entity_id=?');
    for (const [eid, to] of Object.entries(supersede)) {
      const row = getS.get(eid); if (!row) continue;
      const st = JSON.parse(row.current_state_json);
      st.v80SupersededBy = to || 'CLASS07_V80_FC021_* (GLB-backed archetypes; legacy name had no source)';
      setS.run(JSON.stringify(st), eid);
    }
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); throw e; }
  const after = db.prepare("SELECT COUNT(*) AS n FROM entities WHERE entity_class='CLASS_07_EMBODIED_AGENTS_AND_BOTS'").get().n;
  const v80Rows = db.prepare("SELECT COUNT(*) AS n FROM entities WHERE entity_class='CLASS_07_EMBODIED_AGENTS_AND_BOTS' AND json_extract(current_state_json,'$.agentId') IS NOT NULL").get().n;
  db.close();
  dbReport = { db: SCENE_DB, class07Before: before, class07After: after, inserted, updated, rowsWithV80AgentId: v80Rows };
}
console.log(JSON.stringify({ roster: OUT_ROSTER, totals: out.totals, validation: out.validation, honesty: { gaps, overlaps: overlaps.length }, dbReport }, null, 2));
