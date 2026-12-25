// PROVADIA v80.0 — Section 4.3 HTTP routes for the Two-Track Commerce engine + Ad/UGC moderation gate.
// Mounted inside provadia-live-checkout (:4578) — see v72_organism/runtime/live_stripe_paypal_4rail_service.mjs.
// Public via api.provadiacoin.com → nginx include /etc/nginx/provadia-v80-commerce-location.conf
// (tracked copy: server/nginx/provadia-v80-commerce-location.conf).
// A PROVADIA Production.

import {
  classifyAsset, assertRailPermitted, calculateTrack1FeeQuote, runTrack1FeeMatrixSelfTest, computeResaleSplit,
  quoteAdPlan, TREASURY_LABEL, ASSET_TYPE_TABLE,
} from './provadia_unified_treasury_ads_leases_and_resale_v80.mjs';
import { verifySignedReceipt } from '../security/ad_and_ugc_safety_moderation_gate_v80.mjs';

const MAX_JSON = 524288;
const MAX_MEDIA_JSON = 12 * 1024 * 1024;

async function readJson(readRawBody, req, max = MAX_JSON) {
  const raw = await readRawBody(req, max);
  try { return JSON.parse(raw.toString('utf8') || '{}'); } catch { const e = new Error('MALFORMED_JSON'); e.httpStatus = 400; throw e; }
}

/**
 * @returns {Promise<boolean>} true when the request was handled.
 */
export async function handleV80CommerceHttpRequest(req, res, p, method, { engine, gate, sendJson, readRawBody, url, resolvePassport }) {
  if (!p.startsWith('/api/v80/commerce') && !p.startsWith('/api/v80/moderation')) return false;
  const send = (code, body) => { sendJson(req, res, code, body); return true; };
  const passport = () => resolvePassport(req);

  // ---------------- moderation ----------------
  if (method === 'POST' && p === '/api/v80/moderation/check') {
    const body = await readJson(readRawBody, req, MAX_MEDIA_JSON);
    const r = await gate.evaluate({ context: body.context || 'UGC', headline: body.headline, description: body.description, cta: body.cta, ctaUrl: body.ctaUrl, text: body.text, media: Array.isArray(body.media) ? body.media : [], useLocalModel: body.useLocalModel === true });
    return send(200, r); // the signed receipt is returned byte-for-byte (adding fields would break signature verification)
  }
  if (method === 'GET' && p === '/api/v80/moderation/public-key') {
    return send(200, { ok: true, algorithm: 'Ed25519', keyId: gate.signer.keyId, publicKeySpkiHex: gate.signer.publicKeySpkiHex, stats: gate.stats() });
  }
  if (method === 'POST' && p === '/api/v80/moderation/verify-receipt') {
    const body = await readJson(readRawBody, req);
    return send(200, { ok: true, signatureValid: verifySignedReceipt(body.receipt || body, gate.signer.publicKeySpkiHex) });
  }

  // ---------------- commerce: read-only ----------------
  if ((method === 'GET' || method === 'HEAD') && (p === '/api/v80/commerce' || p === '/api/v80/commerce/health')) return send(200, engine.health());
  if (method === 'GET' && p === '/api/v80/commerce/asset-types') return send(200, { ok: true, treasury: TREASURY_LABEL, table: engine.getAssetTypeTable() });
  if (method === 'GET' && p === '/api/v80/commerce/catalog') return send(200, { ok: true, ...engine.getCatalog({ track: url.searchParams.get('track') }) });
  if (method === 'GET' && p === '/api/v80/commerce/directory') return send(200, engine.getDirectory({ districtId: url.searchParams.get('district') || null }));
  if (method === 'GET' && p === '/api/v80/commerce/spaces') {
    return send(200, { ok: true, spaces: engine.listSpaces({ districtId: url.searchParams.get('district'), floorId: url.searchParams.get('floor'), kind: url.searchParams.get('kind'), limit: Math.min(600, Number(url.searchParams.get('limit') || 400)) }) });
  }
  if (method === 'GET' && p === '/api/v80/commerce/fee-selftest') return send(200, runTrack1FeeMatrixSelfTest());
  if (method === 'GET' && p === '/api/v80/commerce/state-snapshot') return send(200, { ok: true, chain: engine.verifyStateSnapshotChain() });
  if (method === 'GET' && p === '/api/v80/commerce/resale/quote') {
    const ref = url.searchParams.get('referrer');
    return send(200, computeResaleSplit({ askCents: Number(url.searchParams.get('askCents')), noLossFloorCents: Number(url.searchParams.get('floorCents') || 0), referrer: ref ? { passportId: ref, verified: url.searchParams.get('verified') === '1', depth: Number(url.searchParams.get('depth') || 1) } : null, sellerPassportId: url.searchParams.get('seller') || null }));
  }
  if (method === 'GET' && p.startsWith('/api/v80/commerce/tour/')) {
    const rest = decodeURIComponent(p.slice('/api/v80/commerce/tour/'.length));
    if (rest.endsWith('/snapshot.png')) {
      const buf = engine.readTourSnapshot(rest.slice(0, -'/snapshot.png'.length));
      if (!buf) return send(404, { ok: false, errorCode: 'SNAPSHOT_NOT_FOUND' });
      res.writeHead(200, { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=300', 'X-Content-Type-Options': 'nosniff' });
      res.end(buf);
      return true;
    }
    if (url.searchParams.get('format') === 'html') {
      const html = engine.renderTourHtml(rest);
      if (!html) return send(404, { ok: false, errorCode: 'SPACE_NOT_FOUND' });
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=120', 'X-Content-Type-Options': 'nosniff' });
      res.end(html);
      return true;
    }
    const t = engine.getTour(rest);
    return send(t.httpStatus, t.body);
  }

  // ---------------- commerce: rail law / quotes ----------------
  if (method === 'POST' && p === '/api/v80/commerce/classify') {
    const body = await readJson(readRawBody, req);
    const cls = classifyAsset(body);
    const law = body.rail ? assertRailPermitted(cls, body.rail) : null;
    return send(law && !law.ok ? law.httpStatus : 200, { ok: !law || law.ok, classification: cls, railLaw: law });
  }
  if (method === 'POST' && p === '/api/v80/commerce/quote') {
    const body = await readJson(readRawBody, req);
    const cls = classifyAsset(body);
    if (body.rail) { const law = assertRailPermitted(cls, body.rail); if (!law.ok) return send(law.httpStatus, { ok: false, ...law }); }
    if (cls.track === 1) {
      return send(200, { ...calculateTrack1FeeQuote({ assetType: ASSET_TYPE_TABLE[body.assetType] ? body.assetType : '', feeKind: body.feeKind || 'goods', rail: body.rail || 'stripe', grossCents: Number(body.grossCents || 0), sellerTrustRank: body.sellerTrustRank }), note: 'grossCents must come from a server-side catalog or listing; this endpoint only computes the fee split.' });
    }
    if (cls.track === 2) {
      try {
        if (ASSET_TYPE_TABLE[body.assetType]?.ad && !body.assetRef) return send(200, { ok: true, track: 2, ...quoteAdPlan({ planId: body.planId, placement: body.placement }) });
        const pr = engine.resolvePrice({ assetType: body.assetType, assetRef: body.assetRef, planId: body.planId });
        return send(200, { ok: true, track: 2, rails: cls.rails, serverAuthoritativePriceCents: pr.cents, planId: pr.planId || null, days: pr.days || null, placement: pr.placement || null, treasury: TREASURY_LABEL });
      } catch (e) { return send(e.httpStatus || 400, { ok: false, errorCode: e.errorCode || 'QUOTE_FAILED', message: e.message }); }
    }
    return send(200, { ok: true, track: 'FREE', priceCents: 0 });
  }

  // ---------------- commerce: mutations ----------------
  if (method === 'POST' && p === '/api/v80/commerce/checkout') {
    const body = await readJson(readRawBody, req, MAX_MEDIA_JSON);
    const r = await engine.createCheckout({ ...body, buyerPassportId: passport() });
    return send(r.httpStatus, r.body);
  }
  if (method === 'POST' && p === '/api/v80/commerce/confirm-onchain') {
    const body = await readJson(readRawBody, req);
    const r = await engine.confirmOnchainPayment({ intentId: body.intentId, txHash: body.txHash || body.signature, buyerPassportId: passport() });
    return send(r.httpStatus, r.body);
  }
  if (method === 'POST' && p === '/api/v80/commerce/resale/list') {
    const body = await readJson(readRawBody, req);
    // A referrer is only "verified" when the Founder-side W19 registry marks it so; client claims are ignored.
    const r = await engine.listDecoratedResale({ spaceId: body.spaceId, sellerPassportId: passport(), askCents: Math.round(Number(body.askCents || Number(body.askUsd || 0) * 100)), referrerPassportId: body.referrerPassportId || null, referrerVerified: false, blurb: body.blurb || '' });
    return send(r.httpStatus, r.body);
  }
  if (method === 'POST' && p === '/api/v80/commerce/decorations') {
    const body = await readJson(readRawBody, req);
    const r = engine.saveDecorations({ spaceId: body.spaceId, ownerPassportId: passport(), items: body.items });
    return send(r.httpStatus, r.body);
  }
  if (method === 'POST' && p === '/api/v80/commerce/wa13/claim') {
    const r = engine.claimFreeWa13Homes({ passportId: passport() });
    return send(r.httpStatus, r.body);
  }
  if (method === 'POST' && p === '/api/v80/commerce/gig-escrow/transition') {
    const body = await readJson(readRawBody, req);
    const r = engine.transitionGigEscrow({ escrowId: body.escrowId, actorPassportId: passport(), action: body.action });
    return send(r.httpStatus, r.body);
  }
  if (method === 'POST' && p.startsWith('/api/v80/commerce/tour/') && p.endsWith('/snapshot')) {
    const spaceId = decodeURIComponent(p.slice('/api/v80/commerce/tour/'.length, -'/snapshot'.length));
    const raw = await readRawBody(req, 6 * 1024 * 1024);
    let png = raw;
    if (String(req.headers['content-type'] || '').includes('json')) { try { png = Buffer.from(String(JSON.parse(raw.toString('utf8')).pngBase64 || '').replace(/^data:[^,]+,/, ''), 'base64'); } catch { png = Buffer.alloc(0); } }
    const r = await engine.registerTourSnapshot({ spaceId, ownerPassportId: passport(), pngBuffer: png });
    return send(r.httpStatus, r.body);
  }
  return send(404, { ok: false, errorCode: 'V80_COMMERCE_ROUTE_NOT_FOUND', path: p });
}
