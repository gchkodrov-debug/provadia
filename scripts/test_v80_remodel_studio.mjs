#!/usr/bin/env node
// PROVADIA v80 — Section 5 / 4.6 Remodel Studio unit + route tests (in-memory sqlite, real moderation gate, real
// unified-commerce ledger in a temp dir; no network, no payments). Writes the results JSON given as argv[2].
// A PROVADIA Production.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import * as core from '../v77-hypercity/v80_remodel_core.mjs';
import { createRemodelService } from '../src/remodel/v80_remodel_http_routes.mjs';
import { AdAndUgcSafetyModerationGateV80 } from '../src/security/ad_and_ugc_safety_moderation_gate_v80.mjs';
import { UnifiedCommerceEngineV80 } from '../src/commerce/provadia_unified_treasury_ads_leases_and_resale_v80.mjs';

const results = [];
const t = async (name, fn) => {
  try { const detail = await fn(); results.push({ name, pass: true, detail }); }
  catch (e) { results.push({ name, pass: false, error: String(e && e.stack || e).slice(0, 600) }); }
};
const assert = (c, m) => { if (!c) throw new Error('ASSERT: ' + m); };
const add = (id, part, pos, extra = {}) => ({ op: 'add', id, part, pos, rot: [0, 0, 0], scl: [1, 1, 1], mat: core.PARTS[part].mat, ...extra });

const plot = core.getParcelSpec('USEE-PLOT-R1C1');

await t('envelope accepts a valid in-setback build', () => {
  const s = core.applyOps(core.emptyState(plot.parcelId), [add('p1', 'column_corinthian', [0, 0, 0]), add('p2', 'terrace', [0, 0, 8])]).state;
  const v = core.validateEnvelope(s, plot); assert(v.ok, JSON.stringify(v.violations)); return { triangles: v.triangles, maxY: v.maxY };
});
await t('envelope rejects overhang onto street / neighbour', () => {
  const s = core.applyOps(core.emptyState(plot.parcelId), [add('p1', 'wall', [11.5, 0, 0])]).state; // wall half-width 2 → x up to 13.5 > 12
  const v = core.validateEnvelope(s, plot); assert(!v.ok && v.violations.some((x) => x.code === 'OVERHANG_BEYOND_LOT'), 'no overhang'); return v.violations.map((x) => x.code);
});
await t('envelope rejects rotated overhang (45° wall near corner)', () => {
  const s = core.applyOps(core.emptyState(plot.parcelId), [add('p1', 'wall', [9.9, 0, 9.9], { rot: [0, Math.PI / 4, 0] })]).state;
  const v = core.validateEnvelope(s, plot); assert(!v.ok, 'rotated passed'); return v.violations.map((x) => x.code);
});
await t('envelope rejects setback intrusion', () => {
  const s = core.applyOps(core.emptyState(plot.parcelId), [add('p1', 'column_doric', [11.0, 0, 0])]).state; // inside lot (12) but beyond setback (10.5)
  const v = core.validateEnvelope(s, plot); assert(v.violations.some((x) => x.code === 'SETBACK_VIOLATION'), 'no setback'); return v.violations.map((x) => x.code);
});
await t('envelope rejects maxHeightM', () => {
  const s = core.applyOps(core.emptyState(plot.parcelId), [add('p1', 'column_ionic', [0, 0, 0], { scl: [1, 10, 1] })]).state; // 40 m > 36 m
  const v = core.validateEnvelope(s, plot); assert(v.violations.some((x) => x.code === 'MAX_HEIGHT_EXCEEDED'), 'no height'); return v.violations.map((x) => x.code);
});
await t('envelope rejects > 50,000 triangles per parcel', () => {
  const ops = []; let k = 1;
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) ops.push(add('p' + k++, 'column_corinthian', [-8.75 + i * 2.5, 0, -8.75 + j * 2.5]));
  const s = core.applyOps(core.emptyState(plot.parcelId), ops).state;
  const v = core.validateEnvelope(s, plot);
  assert(v.triangles === 64 * core.PARTS.column_corinthian.tris && v.triangles > 50000, 'tri math');
  assert(v.violations.some((x) => x.code === 'TRIANGLE_BUDGET_EXCEEDED') && !v.violations.some((x) => x.code !== 'TRIANGLE_BUDGET_EXCEEDED'), JSON.stringify(v.violations.slice(0, 3)));
  return { triangles: v.triangles };
});
await t('undo/redo history holds exactly 50 steps', async () => {
  const h = new core.RemodelHistory();
  let s = core.emptyState(plot.parcelId); const snaps = [s];
  for (let i = 0; i < 60; i++) { const before = s; s = core.applyOps(s, [{ op: 'light', kelvin: 2000 + i * 10 }]).state; h.push('k' + i, i % 2 ? 'AI' : 'MANUAL', before, s); snaps.push(s); }
  assert(h.undoStack.length === 50, 'len ' + h.undoStack.length);
  let u = null, n = 0; while (h.canUndo) { u = h.undo(); n++; }
  assert(n === 50 && u.kelvin === snaps[10].kelvin && h.undo() === null, 'undo floor');
  let r = null, m = 0; while (h.canRedo) { r = h.redo(); m++; }
  assert(m === 50 && core.canonicalize(r) === core.canonicalize(s), 'redo top');
  return { undoSteps: n, redoSteps: m, floorKelvin: u.kelvin, topStateSha256: await core.sha256Hex(core.canonicalize(r)) };
});
await t('RFC 8785 canonical JSON + stable delta hash', async () => {
  assert(core.canonicalize({ b: 2, a: [1, 'x', null, true], c: { z: 1, y: -0 } }) === '{"a":[1,"x",null,true],"b":2,"c":{"y":0,"z":1}}', 'jcs vector');
  const base = core.emptyState(plot.parcelId);
  const a = core.parseRemodelCommand('add 4 corinthian columns marble, a sunken glass floor over golden gears and an ocean-view terrace', base, plot).resultState;
  const shuffled = JSON.parse(JSON.stringify(a)); shuffled.parts = shuffled.parts.map((p) => Object.fromEntries(Object.entries(p).reverse()));
  const reordered = Object.fromEntries(Object.entries(shuffled).reverse());
  const d1 = await core.buildDelta(base, a), d2 = await core.buildDelta(base, reordered), d3 = await core.buildDelta(base, a);
  assert(d1.deltaHash === d2.deltaHash && d1.deltaHash === d3.deltaHash, 'hash unstable');
  const replay = core.applyOps(base, d1.delta.ops).state;
  assert(await core.sha256Hex(core.canonicalize(replay)) === d1.delta.resultStateHash, 'replay mismatch');
  return { deltaSha256: d1.deltaHash, resultStateSha256: d1.delta.resultStateHash, ops: d1.delta.ops.length };
});
await t('GLB validator: accepts tiny glb, rejects script payload / oversize tris', () => {
  const mk = (json, bin = new Uint8Array(0)) => {
    const j = new TextEncoder().encode(JSON.stringify(json)); const jp = new Uint8Array(Math.ceil(j.length / 4) * 4).fill(0x20); jp.set(j);
    const bp = new Uint8Array(Math.ceil(bin.length / 4) * 4); bp.set(bin);
    const total = 12 + 8 + jp.length + (bp.length ? 8 + bp.length : 0); const out = new Uint8Array(total); const dv = new DataView(out.buffer);
    dv.setUint32(0, 0x46546c67, true); dv.setUint32(4, 2, true); dv.setUint32(8, total, true); dv.setUint32(12, jp.length, true); dv.setUint32(16, 0x4e4f534a, true); out.set(jp, 20);
    if (bp.length) { dv.setUint32(20 + jp.length, bp.length, true); dv.setUint32(24 + jp.length, 0x004e4942, true); out.set(bp, 28 + jp.length); }
    return out;
  };
  const g = (count, extra = {}) => ({ asset: { version: '2.0' }, buffers: [{ byteLength: 36 }], bufferViews: [{ buffer: 0, byteLength: 36 }], accessors: [{ bufferView: 0, componentType: 5126, count, type: 'VEC3', min: [0, 0, 0], max: [1, 1, 0] }], meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }], ...extra });
  const ok = core.validateGlb(mk(g(3), new Uint8Array(36)));
  const bad = core.validateGlb(mk(g(3, { extras: { onload: '<script>alert(1)</script>' } }), new Uint8Array(36)));
  const big = core.validateGlb(mk(g(150003), new Uint8Array(36)));
  assert(ok.ok && ok.triangles === 1, JSON.stringify(ok.errors));
  assert(!bad.ok && bad.errors.includes('GLB_SCRIPT_PAYLOAD_FORBIDDEN'), 'script');
  assert(!big.ok && big.errors.includes('GLB_TRIANGLE_BUDGET_EXCEEDED'), 'tris');
  return { ok: ok.triangles, badErrors: bad.errors, bigTriangles: big.triangles };
});
await t('Mode A deterministic parse of the Founder example', () => {
  const r = core.parseRemodelCommand('Remodel my apartment with Corinthian marble columns, a sunken glass floor over golden gears, and an ocean-view terrace', core.emptyState(plot.parcelId), plot);
  assert(r.unparsed.length === 0, 'unparsed ' + r.unparsed);
  assert(r.resultState.parts.some((p) => p.part === 'column_corinthian' && p.mat === 'calacattaMarble') && r.resultState.parts.some((p) => p.part === 'floor_glass_gears') && r.resultState.parts.some((p) => p.part === 'terrace'), 'parts');
  assert(core.validateEnvelope(r.resultState, plot).ok, 'env');
  return r.clauses.map((c) => c.rule);
});

// ---------------------------------------------------------------- server routes (in-memory)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'v80-remodel-test-'));
const gate = new AdAndUgcSafetyModerationGateV80({ keyDir: tmp });
const commerce = new UnifiedCommerceEngineV80({ dbPath: path.join(tmp, 'commerce.sqlite'), signer: gate.signer, moderationGate: gate, usdPerPrv: () => 1, fiatKeysConfigured: () => false });
const db = new DatabaseSync(':memory:');
const svc = createRemodelService({ db, commerce, gate, signer: gate.signer });
const id = (passport, ownerKey = '') => ({ passport, via: 'OWNER_KEY', ownerKey });
const A = 'CITIZEN-TESTALPHA01', B = 'CITIZEN-TESTBRAVO02';
let keyA = null;

await t('route: claim plot (TOFU key once), second citizen blocked', async () => {
  const [c1, r1] = svc.claim(id(A), 'USEE-PLOT-R1C1'); assert(c1 === 200 && /^[0-9a-f]{64}$/.test(r1.ownerKey), JSON.stringify(r1)); keyA = r1.ownerKey;
  const [c2, r2] = svc.claim(id(A), 'USEE-PLOT-R1C1'); assert(c2 === 401 && r2.errorCode === 'OWNER_KEY_ALREADY_ISSUED', 'reissue');
  const [c3, r3] = svc.claim(id(B), 'USEE-PLOT-R1C1'); assert(c3 === 403 && r3.errorCode === 'USEE001_PLOT_HELD_BY_ANOTHER_CITIZEN', JSON.stringify(r3));
  return { claimA: c1, reclaimWithoutKey: c2, claimB: c3 };
});
let savedDelta = null;
await t('route: save signed canonical delta; Ed25519 verifies', async () => {
  const base = core.emptyState('USEE-PLOT-R1C1');
  const next = core.parseRemodelCommand('add 4 corinthian columns marble and an ocean-view terrace', base, plot).resultState;
  const { delta } = await core.buildDelta(base, next);
  const [cNo] = await svc.save(id(A, ''), { parcelId: 'USEE-PLOT-R1C1', delta, visibility: 'PUBLIC_SHOWCASE', title: 'Corinthian Court' });
  assert(cNo === 401, 'no-key save must be 401');
  const [c, r] = await svc.save(id(A, keyA), { parcelId: 'USEE-PLOT-R1C1', delta, visibility: 'PUBLIC_SHOWCASE', title: 'Corinthian Court' });
  assert(c === 200, JSON.stringify(r));
  const pub = crypto.createPublicKey({ key: Buffer.from(r.signature.publicKeySpkiHex, 'hex'), format: 'der', type: 'spki' });
  const okSig = crypto.verify(null, Buffer.from(r.deltaSha256, 'utf8'), pub, Buffer.from(r.signature.sigHex, 'hex'));
  assert(okSig, 'signature');
  savedDelta = r;
  return { noKey: cNo, status: c, deltaSha256: r.deltaSha256, stateSha256: r.stateSha256, signatureVerified: okSig, moderation: r.moderation.verdict, triangles: r.envelope.triangles };
});
await t('route: server rejects overhang delta (422 USEE001)', async () => {
  const mine = db.prepare('SELECT state_canonical FROM remodel_deltas ORDER BY seq DESC LIMIT 1').get();
  const base = JSON.parse(mine.state_canonical);
  const next = core.applyOps(base, [add('p99', 'wall', [11.8, 0, 0])]).state;
  const { delta } = await core.buildDelta(base, next);
  const [c, r] = await svc.save(id(A, keyA), { parcelId: 'USEE-PLOT-R1C1', delta, visibility: 'PRIVATE_INTERIOR' });
  assert(c === 422 && r.errorCode === 'USEE001_ENVELOPE_VIOLATION', JSON.stringify(r)); return r.violations.map((v) => v.code);
});
await t('route: moderation gate blocks a forbidden public title', async () => {
  const base = JSON.parse(db.prepare('SELECT state_canonical FROM remodel_deltas ORDER BY seq DESC LIMIT 1').get().state_canonical);
  const next = core.applyOps(base, [{ op: 'light', kelvin: 3000 }]).state;
  const { delta } = await core.buildDelta(base, next);
  const [c, r] = await svc.save(id(A, keyA), { parcelId: 'USEE-PLOT-R1C1', delta, visibility: 'PUBLIC_SHOWCASE', title: 'Cannabis dispensary showroom — buy weed here' });
  assert(c === 422 && r.errorCode === 'UGC_SAFETY_BLOCKED', JSON.stringify(r)); return { status: c, verdict: r.verdict, rule: r.rule };
});
await t('route: nearby chunk stream returns the published remodel to another citizen', async () => {
  const o = plot.origin; const out = svc.nearby(new URL(`http://x/?x=${o[0] + 20}&z=${o[2] - 10}&r=2`));
  const hit = out.remodels.find((m) => m.deltaId === savedDelta.deltaId);
  assert(hit && hit.stateSha256 === savedDelta.stateSha256, JSON.stringify(out).slice(0, 300));
  const far = svc.nearby(new URL('http://x/?x=-800&z=600&r=1'));
  assert(!far.remodels.some((m) => m.deltaId === savedDelta.deltaId), 'far leak');
  return { chunk: out.chunk, remodels: out.remodels.length, farRemodels: far.remodels.length };
});
await t('route: WA13 free home is instanced per owner + deed-gated', async () => {
  const [c, r] = svc.claim(id(B), 'WA13-FREE-HOME-01'); assert(c === 200 && r.ownership.basis === 'WA13_FREE_DEED', JSON.stringify(r));
  const [c2, r2] = svc.claim(id(B), 'WA26-D01_METROPOLIS-PENTHOUSE-F4'); assert(c2 === 403 && r2.errorCode === 'USEE001_NOT_DEED_OWNER', JSON.stringify(r2));
  return { wa13: r.parcelKeyScope, wa26WithoutDeed: r2.errorCode };
});
await t('route: base-state conflict detected (409)', async () => {
  const base = core.emptyState('USEE-PLOT-R1C1');
  const { delta } = await core.buildDelta(base, core.applyOps(base, [{ op: 'light', kelvin: 2500 }]).state);
  const [c, r] = await svc.save(id(A, keyA), { parcelId: 'USEE-PLOT-R1C1', delta, visibility: 'PRIVATE_INTERIOR' });
  assert(c === 409 && r.errorCode === 'BASE_STATE_CONFLICT', JSON.stringify(r).slice(0, 200)); return r.errorCode;
});

const out = { schema: 'PROVADIA_V80_REMODEL_UNIT_TESTS', coreVersion: core.REMODEL_CORE_VERSION, ranAtUtc: new Date().toISOString(), node: process.version, total: results.length, passed: results.filter((r) => r.pass).length, failed: results.filter((r) => !r.pass).length, results, credit: 'A PROVADIA Production.' };
fs.rmSync(tmp, { recursive: true, force: true });
if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(out, null, 2));
console.log(JSON.stringify({ total: out.total, passed: out.passed, failed: out.failed, failures: results.filter((r) => !r.pass) }, null, 2));
process.exit(out.failed ? 1 : 0);
