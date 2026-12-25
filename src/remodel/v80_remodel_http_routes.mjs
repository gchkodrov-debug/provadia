// PROVADIA v80.0 — Section 5 / 4.6 · Dual-Mode Remodel Studio · SERVER ROUTES on :4578 (live-checkout).
// Mounted under the existing citizen cloud-state prefix (nginx already proxies /api/citizen/cloud-state/ → :4578):
//   GET  /api/citizen/cloud-state/remodel/parcels                      parcel envelopes + plot claim status
//   POST /api/citizen/cloud-state/remodel/claim      {parcelId}        TOFU owner key (returned ONCE) / session
//   GET  /api/citizen/cloud-state/remodel/mine?parcelId=               owner's latest state (auth)
//   POST /api/citizen/cloud-state/remodel/save       {parcelId, baseStateHash, delta, resultStateHash, visibility, title, description, glbAssets}
//   GET  /api/citizen/cloud-state/remodel/nearby?x=&z=&r=&since=       published PUBLIC_SHOWCASE deltas, spatially chunked
//   GET  /api/citizen/cloud-state/remodel/tour?id=                     a published remodel by deltaId (instanced parcels)
//   GET  /api/citizen/cloud-state/remodel/asset/<sha256>               validated imported .glb bytes
// Auth: X-Provadia-Session (Sovereign Shield session) OR X-Citizen-Passport + X-Remodel-Owner-Key (a 256-bit key issued
// exactly once per passport×parcel on first claim; only its SHA-256 is stored). Ownership: WA13 free deed / WA26 active
// deed in the unified commerce ledger / TOFU studio-plot lease / personal design bay. USEE-001 envelope + triangle budget
// are recomputed server-side from the canonical ops with the SAME pure core the browser uses; public titles pass the
// v80 Ad/UGC moderation gate before anything is broadcast. Each accepted delta = RFC 8785 canonical JSON + SHA-256 +
// Ed25519 signature (v80 commerce signer). No payments, no wallet mutation (FVR-19 untouched).
// A PROVADIA Production.

import crypto from 'node:crypto';
import {
  REMODEL_CORE_VERSION, getParcelSpec, listStaticParcels, emptyState, applyOps, validateEnvelope, canonicalize,
  sha256Hex, chunkOf, validateGlb, MAX_GLB_BYTES,
} from '../../v77-hypercity/v80_remodel_core.mjs';

export const REMODEL_ROUTES_VERSION = '80.0.0-remodel-routes';
const PREFIX = '/api/citizen/cloud-state/remodel/';
const STUDIO_LEASE_DAYS = 30;
const VIS = new Set(['PUBLIC_SHOWCASE', 'PRIVATE_INTERIOR']);

export function ensureRemodelSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS remodel_owner_keys (
      passport_id TEXT NOT NULL, parcel_key TEXT NOT NULL, key_sha256 TEXT NOT NULL, issued_at TEXT NOT NULL,
      PRIMARY KEY (passport_id, parcel_key)
    );
    CREATE TABLE IF NOT EXISTS remodel_plot_leases (
      parcel_id TEXT PRIMARY KEY, owner_passport_id TEXT NOT NULL, claimed_at TEXT NOT NULL, lease_expires_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS remodel_deltas (
      seq INTEGER PRIMARY KEY AUTOINCREMENT,
      delta_id TEXT UNIQUE NOT NULL, parcel_id TEXT NOT NULL, parcel_key TEXT NOT NULL, owner_passport_id TEXT NOT NULL,
      base_state_hash TEXT NOT NULL, delta_canonical TEXT NOT NULL, delta_sha256 TEXT NOT NULL,
      state_canonical TEXT NOT NULL, state_sha256 TEXT NOT NULL, signature_hex TEXT NOT NULL, key_id TEXT NOT NULL,
      visibility TEXT NOT NULL, title TEXT, moderation_verdict TEXT, moderation_receipt_id TEXT,
      triangles INTEGER NOT NULL, shared INTEGER NOT NULL, origin_json TEXT, chunk_x INTEGER, chunk_z INTEGER, created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_remodel_deltas_key ON remodel_deltas(parcel_key, seq);
    CREATE INDEX IF NOT EXISTS idx_remodel_deltas_chunk ON remodel_deltas(shared, visibility, chunk_x, chunk_z, seq);
    CREATE TABLE IF NOT EXISTS remodel_glb_assets (
      sha256 TEXT PRIMARY KEY, bytes BLOB NOT NULL, triangles INTEGER NOT NULL, owner_passport_id TEXT NOT NULL, created_at TEXT NOT NULL
    );
  `);
}

const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const anon16 = (passport) => sha('remodel-instance|' + passport).slice(0, 16);
function parcelKeyFor(spec, passport) { return spec.shared ? spec.parcelId : `${spec.parcelId}#${anon16(passport)}`; }

function latestRow(db, parcelKey) {
  return db.prepare('SELECT * FROM remodel_deltas WHERE parcel_key = ? ORDER BY seq DESC LIMIT 1').get(parcelKey) || null;
}

function publicRow(r) {
  if (!r) return null;
  return {
    deltaId: r.delta_id, seq: r.seq, parcelId: r.parcel_id, visibility: r.visibility, title: r.title,
    state: JSON.parse(r.state_canonical), stateSha256: r.state_sha256, deltaSha256: r.delta_sha256,
    signature: { algorithm: 'Ed25519', keyId: r.key_id, sigHex: r.signature_hex }, triangles: r.triangles,
    origin: r.origin_json ? JSON.parse(r.origin_json) : null, chunk: r.chunk_x == null ? null : [r.chunk_x, r.chunk_z], createdAt: r.created_at,
  };
}

export function createRemodelService({ db, commerce = null, gate = null, signer, shieldKernel = null, now = () => Date.now() }) {
  ensureRemodelSchema(db);

  function resolveIdentity(req) {
    const sess = String(req.headers['x-provadia-session'] || '').trim();
    if (sess && shieldKernel) {
      try { const v = shieldKernel.verifySession(sess, {}); if (v && v.ok) return { passport: String(v.principalId), via: 'SHIELD_SESSION' }; } catch { /* fall through */ }
    }
    const passport = String(req.headers['x-citizen-passport'] || '').trim().slice(0, 96);
    if (!/^[A-Za-z0-9_:.-]{6,96}$/.test(passport)) return null;
    return { passport, via: 'OWNER_KEY', ownerKey: String(req.headers['x-remodel-owner-key'] || '').trim() };
  }

  function keyOk(id, parcelKey) {
    if (id.via === 'SHIELD_SESSION') return true;
    const row = db.prepare('SELECT key_sha256 FROM remodel_owner_keys WHERE passport_id = ? AND parcel_key = ?').get(id.passport, parcelKey);
    if (!row || !/^[0-9a-f]{64}$/.test(id.ownerKey || '')) return false;
    const a = Buffer.from(row.key_sha256, 'hex'), b = Buffer.from(sha(Buffer.from(id.ownerKey, 'hex')), 'hex');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }

  function ownership(spec, passport, { claiming = false } = {}) {
    const nowIso = new Date(now()).toISOString();
    if (spec.claim === 'PERSONAL_DESIGN_BAY') return { ok: true, basis: 'PERSONAL_DESIGN_BAY_$0' };
    if (spec.claim === 'WA13_FREE_DEED') {
      const q = () => commerce && commerce.db.prepare("SELECT deed_id FROM deeds WHERE owner_passport_id = ? AND status = 'ACTIVE' AND asset_ref LIKE ?").get(passport, spec.parcelId + ':%');
      let d = q();
      if (!d && claiming && commerce) { commerce.claimFreeWa13Homes({ passportId: passport }); d = q(); }
      return d ? { ok: true, basis: 'WA13_FREE_DEED', deedId: d.deed_id } : { ok: false, code: commerce ? 'WA13_DEED_NOT_CLAIMED' : 'COMMERCE_LEDGER_UNAVAILABLE' };
    }
    if (spec.claim === 'WA26_ACTIVE_DEED') {
      const d = commerce && commerce.db.prepare("SELECT deed_id FROM deeds WHERE owner_passport_id = ? AND status = 'ACTIVE' AND asset_ref = ?").get(passport, spec.parcelId);
      return d ? { ok: true, basis: 'WA26_ACTIVE_DEED', deedId: d.deed_id } : { ok: false, code: 'USEE001_NOT_DEED_OWNER' };
    }
    if (spec.claim === 'TOFU_FREE_STUDIO_LEASE') {
      const l = db.prepare('SELECT * FROM remodel_plot_leases WHERE parcel_id = ?').get(spec.parcelId);
      if (l && l.owner_passport_id === passport) return { ok: true, basis: 'STUDIO_PLOT_LEASE', leaseExpiresAt: l.lease_expires_at };
      if (l && l.lease_expires_at > nowIso) return { ok: false, code: 'USEE001_PLOT_HELD_BY_ANOTHER_CITIZEN' };
      if (!claiming) return { ok: false, code: 'USEE001_PLOT_NOT_CLAIMED' };
      const other = db.prepare('SELECT parcel_id FROM remodel_plot_leases WHERE owner_passport_id = ? AND lease_expires_at > ?').get(passport, nowIso);
      if (other) return { ok: false, code: 'ONE_STUDIO_PLOT_PER_PASSPORT', heldParcelId: other.parcel_id };
      const exp = new Date(now() + STUDIO_LEASE_DAYS * 864e5).toISOString();
      db.prepare('INSERT INTO remodel_plot_leases (parcel_id, owner_passport_id, claimed_at, lease_expires_at) VALUES (?, ?, ?, ?) ON CONFLICT(parcel_id) DO UPDATE SET owner_passport_id = excluded.owner_passport_id, claimed_at = excluded.claimed_at, lease_expires_at = excluded.lease_expires_at').run(spec.parcelId, passport, nowIso, exp);
      return { ok: true, basis: 'STUDIO_PLOT_LEASE', leaseExpiresAt: exp, newlyClaimed: true };
    }
    return { ok: false, code: 'UNKNOWN_CLAIM_BASIS' };
  }

  function claim(id, parcelId) {
    const spec = getParcelSpec(parcelId);
    if (!spec) return [404, { ok: false, errorCode: 'UNKNOWN_PARCEL' }];
    const parcelKey = parcelKeyFor(spec, id.passport);
    const existing = db.prepare('SELECT 1 FROM remodel_owner_keys WHERE passport_id = ? AND parcel_key = ?').get(id.passport, parcelKey);
    if (existing && !keyOk(id, parcelKey)) return [401, { ok: false, errorCode: 'OWNER_KEY_ALREADY_ISSUED', detail: 'Present the owner key issued at first claim, or a Sovereign Shield session.' }];
    const own = ownership(spec, id.passport, { claiming: true });
    if (!own.ok) return [403, { ok: false, errorCode: own.code, heldParcelId: own.heldParcelId }];
    let ownerKey = null;
    if (!existing && id.via !== 'SHIELD_SESSION') {
      ownerKey = crypto.randomBytes(32).toString('hex');
      db.prepare('INSERT INTO remodel_owner_keys (passport_id, parcel_key, key_sha256, issued_at) VALUES (?, ?, ?, ?)').run(id.passport, parcelKey, sha(Buffer.from(ownerKey, 'hex')), new Date(now()).toISOString());
    }
    return [200, { ok: true, parcel: spec, parcelKeyScope: spec.shared ? 'SHARED_WORLD' : 'INSTANCED_PER_OWNER', ownership: own, ownerKey, ownerKeyIssuedNow: Boolean(ownerKey), authVia: id.via }];
  }

  async function save(id, body) {
    const spec = getParcelSpec(body.parcelId);
    if (!spec) return [404, { ok: false, errorCode: 'UNKNOWN_PARCEL' }];
    const parcelKey = parcelKeyFor(spec, id.passport);
    if (!keyOk(id, parcelKey)) return [401, { ok: false, errorCode: 'REMODEL_AUTH_REQUIRED' }];
    const own = ownership(spec, id.passport);
    if (!own.ok) return [403, { ok: false, errorCode: own.code }];
    const visibility = VIS.has(body.visibility) ? body.visibility : 'PRIVATE_INTERIOR';
    const prev = latestRow(db, parcelKey);
    const base = prev ? JSON.parse(prev.state_canonical) : emptyState(spec.parcelId);
    const baseHash = await sha256Hex(canonicalize(base));
    const delta = body.delta || {};
    if (String(delta.baseStateHash || '') !== baseHash) return [409, { ok: false, errorCode: 'BASE_STATE_CONFLICT', serverStateSha256: baseHash, serverState: base }];
    if (delta.schema !== 'PROVADIA_V80_REMODEL_DELTA' || delta.parcelId !== spec.parcelId || !Array.isArray(delta.ops) || delta.ops.length > 2000) return [400, { ok: false, errorCode: 'DELTA_MALFORMED' }];
    const applied = applyOps(base, delta.ops);
    if (applied.errors.length) return [422, { ok: false, errorCode: 'DELTA_OPS_REJECTED', errors: applied.errors.slice(0, 20) }];
    const next = applied.state;

    // Imported GLBs: every referenced asset must already be stored or be supplied now, and re-validated here.
    const supplied = body.glbAssets && typeof body.glbAssets === 'object' ? body.glbAssets : {};
    for (const p of next.parts.filter((x) => x.part === 'glb_import')) {
      const h = p.asset && p.asset.sha256;
      const have = h && db.prepare('SELECT triangles FROM remodel_glb_assets WHERE sha256 = ?').get(h);
      if (have) { if (have.triangles !== p.asset.tris) return [422, { ok: false, errorCode: 'GLB_TRIANGLE_COUNT_MISMATCH', id: p.id }]; continue; }
      if (!h || typeof supplied[h] !== 'string') return [422, { ok: false, errorCode: 'GLB_ASSET_NOT_UPLOADED', id: p.id }];
      const buf = Buffer.from(supplied[h], 'base64');
      if (buf.length > MAX_GLB_BYTES || sha(buf) !== h) return [422, { ok: false, errorCode: 'GLB_HASH_OR_SIZE_INVALID', id: p.id }];
      const vg = validateGlb(new Uint8Array(buf));
      if (!vg.ok) return [422, { ok: false, errorCode: 'GLB_REJECTED', errors: vg.errors, id: p.id }];
      if (vg.triangles !== p.asset.tris) return [422, { ok: false, errorCode: 'GLB_TRIANGLE_COUNT_MISMATCH', id: p.id, serverTriangles: vg.triangles }];
      db.prepare('INSERT OR IGNORE INTO remodel_glb_assets (sha256, bytes, triangles, owner_passport_id, created_at) VALUES (?, ?, ?, ?, ?)').run(h, buf, vg.triangles, id.passport, new Date(now()).toISOString());
    }

    const env = validateEnvelope(next, spec);
    if (!env.ok) return [422, { ok: false, errorCode: 'USEE001_ENVELOPE_VIOLATION', violations: env.violations.slice(0, 40), triangles: env.triangles, parcel: spec }];
    const stateCanon = canonicalize(next);
    const stateHash = await sha256Hex(stateCanon);
    if (String(delta.resultStateHash || '') !== stateHash) return [409, { ok: false, errorCode: 'RESULT_HASH_MISMATCH', serverStateSha256: stateHash }];

    const title = String(body.title || '').slice(0, 120);
    let moderation = null;
    if (visibility === 'PUBLIC_SHOWCASE') {
      if (!gate) return [503, { ok: false, errorCode: 'MODERATION_GATE_UNAVAILABLE' }];
      moderation = await gate.evaluate({ headline: title || spec.title, description: String(body.description || '').slice(0, 600), context: 'REMODEL_PUBLIC_SHOWCASE' });
      if (moderation.verdict !== 'APPROVED') return [422, { ok: false, errorCode: 'UGC_SAFETY_BLOCKED', verdict: moderation.verdict, rule: moderation.rule, moderationReceiptId: moderation.receiptId }];
    }
    const deltaCanon = canonicalize(delta);
    const deltaHash = await sha256Hex(deltaCanon);
    const sigHex = signer.sign(Buffer.from(deltaHash, 'utf8'));
    const deltaId = 'RMD-' + crypto.randomBytes(8).toString('hex').toUpperCase();
    const origin = spec.origin || null;
    const ch = spec.shared && origin ? chunkOf(origin[0], origin[2]) : [null, null];
    const nowIso = new Date(now()).toISOString();
    db.prepare(`INSERT INTO remodel_deltas (delta_id, parcel_id, parcel_key, owner_passport_id, base_state_hash, delta_canonical, delta_sha256, state_canonical, state_sha256, signature_hex, key_id, visibility, title, moderation_verdict, moderation_receipt_id, triangles, shared, origin_json, chunk_x, chunk_z, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
      deltaId, spec.parcelId, parcelKey, id.passport, baseHash, deltaCanon, deltaHash, stateCanon, stateHash, sigHex, signer.keyId,
      visibility, title, moderation ? moderation.verdict : null, moderation ? moderation.receiptId : null, env.triangles, spec.shared ? 1 : 0,
      origin ? JSON.stringify(origin) : null, ch[0], ch[1], nowIso);
    if (spec.claim === 'TOFU_FREE_STUDIO_LEASE') db.prepare('UPDATE remodel_plot_leases SET lease_expires_at = ? WHERE parcel_id = ? AND owner_passport_id = ?').run(new Date(now() + STUDIO_LEASE_DAYS * 864e5).toISOString(), spec.parcelId, id.passport);
    return [200, {
      ok: true, deltaId, parcelId: spec.parcelId, visibility, stateSha256: stateHash, deltaSha256: deltaHash,
      signature: { algorithm: 'Ed25519', keyId: signer.keyId, publicKeySpkiHex: signer.publicKeySpkiHex, sigHex, signedMessage: 'utf8(deltaSha256)' },
      envelope: { triangles: env.triangles, maxY: env.maxY, maxHeightM: spec.maxHeightM, setbackM: spec.setbackM },
      moderation: moderation ? { verdict: moderation.verdict, receiptId: moderation.receiptId } : { skipped: 'PRIVATE_INTERIOR_NOT_BROADCAST' },
      broadcast: visibility === 'PUBLIC_SHOWCASE' ? (spec.shared ? { mode: 'SPATIAL_CHUNK', chunk: ch } : { mode: 'TOUR_LINK', tourUrl: `https://provadiacoin.com/v77-hypercity/?tour=${deltaId}` }) : null,
      savedAtUtc: nowIso,
    }];
  }

  function nearby(url) {
    const x = Number(url.searchParams.get('x') || 0), z = Number(url.searchParams.get('z') || 0);
    const r = Math.max(0, Math.min(6, Math.floor(Number(url.searchParams.get('r') || 3))));
    const since = Math.max(0, Math.floor(Number(url.searchParams.get('since') || 0)));
    const [cx, cz] = chunkOf(x, z);
    // latest PUBLIC row per shared parcel inside the chunk window (a later PRIVATE save hides it again)
    const rows = db.prepare(`SELECT d.* FROM remodel_deltas d JOIN (SELECT parcel_key, MAX(seq) AS mx FROM remodel_deltas WHERE shared = 1 AND chunk_x BETWEEN ? AND ? AND chunk_z BETWEEN ? AND ? GROUP BY parcel_key) t ON t.parcel_key = d.parcel_key AND t.mx = d.seq WHERE d.seq > ?`).all(cx - r, cx + r, cz - r, cz + r, since);
    const pub = rows.filter((w) => w.visibility === 'PUBLIC_SHOWCASE').map(publicRow);
    const hidden = rows.filter((w) => w.visibility !== 'PUBLIC_SHOWCASE').map((w) => ({ parcelId: w.parcel_id, seq: w.seq }));
    const maxSeq = db.prepare('SELECT COALESCE(MAX(seq), 0) AS m FROM remodel_deltas').get().m;
    return { ok: true, chunk: [cx, cz], radiusChunks: r, chunkSizeM: 64, since, maxSeq, remodels: pub, withdrawn: hidden };
  }

  async function handle(req, res, p, method, { sendJson, readRawBody, url }) {
    if (!p.startsWith(PREFIX.slice(0, -1))) return false;
    const sub = p.slice(PREFIX.length);
    const reply = (code, body) => { sendJson(req, res, code, { routesVersion: REMODEL_ROUTES_VERSION, coreVersion: REMODEL_CORE_VERSION, ...body }); return true; };
    if (method === 'GET' && (sub === 'parcels' || sub === '')) {
      const nowIso = new Date(now()).toISOString();
      const leases = new Map(db.prepare('SELECT parcel_id, lease_expires_at FROM remodel_plot_leases WHERE lease_expires_at > ?').all(nowIso).map((l) => [l.parcel_id, l.lease_expires_at]));
      return reply(200, { ok: true, parcels: listStaticParcels().map((s) => ({ ...s, claimed: leases.has(s.parcelId) })), wa26: 'WA26-<district>-{SHOP-F1|APT-Fn|PENTHOUSE-Fn} with an ACTIVE deed in the unified commerce ledger', maxParcelTriangles: 50000 });
    }
    if (method === 'GET' && sub === 'nearby') return reply(200, nearby(url));
    if (method === 'GET' && sub === 'tour') {
      const r = db.prepare("SELECT * FROM remodel_deltas WHERE delta_id = ? AND visibility = 'PUBLIC_SHOWCASE'").get(String(url.searchParams.get('id') || ''));
      if (!r) return reply(404, { ok: false, errorCode: 'TOUR_NOT_FOUND_OR_PRIVATE' });
      const latest = latestRow(db, r.parcel_key);
      if (latest.visibility !== 'PUBLIC_SHOWCASE') return reply(404, { ok: false, errorCode: 'TOUR_WITHDRAWN_BY_OWNER' });
      return reply(200, { ok: true, remodel: publicRow(latest) });
    }
    if (method === 'GET' && sub.startsWith('asset/')) {
      const h = sub.slice(6);
      const a = /^[0-9a-f]{64}$/.test(h) && db.prepare('SELECT bytes FROM remodel_glb_assets WHERE sha256 = ?').get(h);
      if (!a) return reply(404, { ok: false, errorCode: 'ASSET_NOT_FOUND' });
      res.writeHead(200, { 'Content-Type': 'model/gltf-binary', 'Cache-Control': 'public, max-age=31536000, immutable', 'Access-Control-Allow-Origin': '*', 'X-Content-Type-Options': 'nosniff' });
      res.end(Buffer.from(a.bytes));
      return true;
    }
    const id = resolveIdentity(req);
    if (method === 'GET' && sub === 'mine') {
      if (!id) return reply(401, { ok: false, errorCode: 'CITIZEN_PASSPORT_REQUIRED' });
      const spec = getParcelSpec(url.searchParams.get('parcelId'));
      if (!spec) return reply(404, { ok: false, errorCode: 'UNKNOWN_PARCEL' });
      const key = parcelKeyFor(spec, id.passport);
      if (!keyOk(id, key)) return reply(401, { ok: false, errorCode: 'REMODEL_AUTH_REQUIRED' });
      const r = latestRow(db, key);
      const state = r ? JSON.parse(r.state_canonical) : emptyState(spec.parcelId);
      return reply(200, { ok: true, parcel: spec, remodel: publicRow(r), state, stateSha256: await sha256Hex(canonicalize(state)) });
    }
    if (method === 'POST' && (sub === 'claim' || sub === 'save')) {
      if (!id) return reply(401, { ok: false, errorCode: 'CITIZEN_PASSPORT_REQUIRED' });
      let body;
      try { body = JSON.parse((await readRawBody(req, 1_000_000)).toString('utf8') || '{}'); } catch (e) { return reply(e.message === 'PAYLOAD_TOO_LARGE' ? 413 : 400, { ok: false, errorCode: e.message === 'PAYLOAD_TOO_LARGE' ? 'PAYLOAD_TOO_LARGE' : 'JSON_INVALID' }); }
      const [code, out] = sub === 'claim' ? claim(id, body.parcelId) : await save(id, body);
      return reply(code, out);
    }
    return reply(404, { ok: false, errorCode: 'REMODEL_ROUTE_NOT_FOUND' });
  }

  return { handle, claim, save, nearby, ownership, version: REMODEL_ROUTES_VERSION };
}

export default createRemodelService;
