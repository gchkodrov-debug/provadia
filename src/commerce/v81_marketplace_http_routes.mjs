// PROVADIA v81.4.0 — Section 11 HTTP routes for the 10-Floor 3D World Marketplace Supertall High-Rise,
// <25 ms FTS5 Instant Aisle Teleport Search, 60-Second External Storefront JSON/CSV Importer,
// :4680 Storefront AI Clerk Counter, and 4-Mode Zero-Warehouse Global Shipping & Delivery-Hold Escrow.
// Mounted on provadia-live-checkout (:4578) under /api/v81/marketplace/* and /api/v81/shipping/*.
// Public via api.provadiacoin.com -> /etc/nginx/provadia-v81-locations.conf.
// A PROVADIA Production.

const MAX_JSON = 1024 * 1024;
const MAX_FEED_JSON = 8 * 1024 * 1024;

async function readJson(readRawBody, req, max = MAX_JSON) {
  const raw = await readRawBody(req, max);
  const txt = raw.toString('utf8') || '{}';
  try {
    return JSON.parse(txt);
  } catch {
    const e = new Error('MALFORMED_JSON');
    e.httpStatus = 400;
    throw e;
  }
}

/**
 * @returns {Promise<boolean>} true when handled.
 */
export async function handleV81MarketplaceHttpRequest(req, res, p, method, { engine, sendJson, readRawBody, url, resolvePassport }) {
  if (!p.startsWith('/api/v81/marketplace') && !p.startsWith('/api/v81/shipping')) return false;
  const send = (code, body) => { sendJson(req, res, code, body); return true; };
  const passport = () => (typeof resolvePassport === 'function' ? resolvePassport(req) : '') || 'CITIZEN-PASSPORT';

  // ---------------- Read-only directory, health, floors & <25 ms FTS5 search ----------------
  if ((method === 'GET' || method === 'HEAD') && (p === '/api/v81/marketplace' || p === '/api/v81/marketplace/health' || p === '/api/v81/shipping/health')) {
    return send(200, engine.health());
  }
  if (method === 'GET' && p === '/api/v81/marketplace/directory') {
    return send(200, engine.getDirectory());
  }
  if (method === 'GET' && p.startsWith('/api/v81/marketplace/floors/')) {
    const fl = decodeURIComponent(p.slice('/api/v81/marketplace/floors/'.length));
    const r = engine.getFloorDetail(fl);
    return send(r.httpStatus, r.body);
  }
  if (method === 'GET' && p === '/api/v81/marketplace/search') {
    const r = engine.search({
      q: url.searchParams.get('q') || '',
      floor: url.searchParams.get('floor') || '',
      limit: Number(url.searchParams.get('limit') || 30),
    });
    return send(200, r);
  }
  if (method === 'GET' && p === '/api/v81/shipping/radar') {
    return send(200, engine.getGlobalShippingRadar());
  }

  // ---------------- 60-Second External Storefront JSON/CSV Importer (Floor 4) ----------------
  if (method === 'POST' && p === '/api/v81/marketplace/import-feed') {
    const ctype = String(req.headers['content-type'] || '').toLowerCase();
    let body;
    if (ctype.includes('text/csv') || ctype.includes('text/plain')) {
      const raw = await readRawBody(req, MAX_FEED_JSON);
      body = {
        format: 'csv',
        csvText: raw.toString('utf8'),
        storeTitle: url.searchParams.get('storeTitle') || 'Connected CSV 3D Flagship',
        sellerCountry: url.searchParams.get('sellerCountry') || 'US',
        sellerPublicKeySpkiHex: url.searchParams.get('sellerPublicKeySpkiHex') || '',
      };
    } else {
      body = await readJson(readRawBody, req, MAX_FEED_JSON);
    }
    const r = await engine.importExternalFeed({
      ...body,
      ownerPassportId: passport(),
    });
    return send(r.httpStatus, r.body);
  }

  // ---------------- :4680 Storefront AI Clerk Counter ----------------
  if (method === 'POST' && p === '/api/v81/marketplace/clerk-ask') {
    const body = await readJson(readRawBody, req);
    const r = await engine.askClerk4680({
      storeId: body.storeId,
      clerkId: body.clerkId,
      question: body.question || body.prompt || '',
    });
    return send(r.httpStatus, r.body);
  }

  // ---------------- Orders & 4 Zero-Warehouse Escrow Modes ----------------
  if (method === 'POST' && (p === '/api/v81/marketplace/orders/create' || p === '/api/v81/shipping/orders/create')) {
    const body = await readJson(readRawBody, req);
    const r = engine.createOrder({
      ...body,
      buyerPassportId: passport(),
    });
    return send(r.httpStatus, r.body);
  }

  if (method === 'GET' && p.startsWith('/api/v81/marketplace/orders/')) {
    const rest = decodeURIComponent(p.slice('/api/v81/marketplace/orders/'.length));
    if (rest.endsWith('/download')) {
      const orderId = rest.slice(0, -'/download'.length);
      const r = engine.verifyDigitalDownload(orderId, url.searchParams.get('token') || '');
      return send(r.httpStatus, r.body);
    }
    const r = engine.getOrderStatus(rest);
    return send(r.httpStatus, r.body);
  }

  if (method === 'GET' && p.startsWith('/api/v81/shipping/orders/')) {
    const orderId = decodeURIComponent(p.slice('/api/v81/shipping/orders/'.length));
    const r = engine.getOrderStatus(orderId);
    return send(r.httpStatus, r.body);
  }

  if (method === 'POST' && p === '/api/v81/shipping/local-pickup/verify-handshake') {
    const body = await readJson(readRawBody, req);
    const r = engine.verifyLocalPickupHandshake(body);
    return send(r.httpStatus, r.body);
  }

  if (method === 'POST' && p === '/api/v81/shipping/carrier/submit-tracking') {
    const body = await readJson(readRawBody, req);
    const r = engine.submitCarrierTracking(body);
    return send(r.httpStatus, r.body);
  }

  if (method === 'POST' && p === '/api/v81/shipping/carrier/webhook-status') {
    const body = await readJson(readRawBody, req);
    const r = engine.updateCarrierTrackingStatus(body);
    return send(r.httpStatus, r.body);
  }

  if (method === 'POST' && p === '/api/v81/shipping/carrier/confirm-received') {
    const body = await readJson(readRawBody, req);
    const r = engine.confirmParcelReceivedOrWindowElapsed(body);
    return send(r.httpStatus, r.body);
  }

  if (method === 'POST' && p === '/api/v81/shipping/b2b/confirm-dispatch-30') {
    const body = await readJson(readRawBody, req);
    const r = engine.confirmB2bDispatch30(body);
    return send(r.httpStatus, r.body);
  }

  if (method === 'POST' && p === '/api/v81/shipping/b2b/confirm-delivery-70') {
    const body = await readJson(readRawBody, req);
    const r = engine.confirmB2bDelivery70(body);
    return send(r.httpStatus, r.body);
  }

  return send(404, { ok: false, errorCode: 'V81_MARKETPLACE_ROUTE_NOT_FOUND', path: p });
}
