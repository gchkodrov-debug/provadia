// PROVADIA v81.3.0 — Section 10 HTTP routes for Paid Private Yacht, Cruise Liner & Submarine Ownership,
// Auto-Renewable Marina & Charter Licenses (Strictly Track 2 2-Rail: PROVADIA Coin & Chain 777111 ONLY),
// Software #336 .GLB Hull SHA-256 & GZ/FEA Registration, v80 Cabin Remodel Staging (VESSEL-CABIN-<vesselId>),
// Pre-Moderated City Hologram Billboard Departure Ads, and 80/20 (.edu 85/15) Non-Custodial Ticket Escrow.
//
// Mounted on provadia-live-checkout (:4578) under /api/v81/maritime/*.
// Public via api.provadiacoin.com -> /etc/nginx/provadia-v81-locations.conf.
// A PROVADIA Production.

const MAX_JSON = 1024 * 1024;
const MAX_GLB_JSON = 10 * 1024 * 1024;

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

function resolveVerifiedOrHeaderPassport(req, gateLock, resolvePassport) {
  const sessionHdr = String(req.headers['x-provadia-session'] || '').trim();
  if (sessionHdr && gateLock && typeof gateLock.validateSession === 'function') {
    const v = gateLock.validateSession(sessionHdr, req);
    if (v && v.ok && v.passportId) return String(v.passportId);
  }
  const fromResolver = typeof resolvePassport === 'function' ? resolvePassport(req) : '';
  if (fromResolver) return String(fromResolver);
  return String(req.headers['x-citizen-passport'] || 'CITIZEN-PASSPORT').trim().slice(0, 96);
}

/**
 * @returns {Promise<boolean>} true when handled.
 */
export async function handleV81MaritimeHttpRequest(req, res, p, method, {
  engine,
  gateLock = null,
  sendJson,
  readRawBody,
  url,
  resolvePassport = null,
}) {
  if (!p.startsWith('/api/v81/maritime')) return false;
  const send = (code, body) => { sendJson(req, res, code, body); return true; };
  const passport = () => resolveVerifiedOrHeaderPassport(req, gateLock, resolvePassport);

  // ---------------- Read-only Health, Free Mobility ($0.00), Catalog & Live Departures ----------------
  if ((method === 'GET' || method === 'HEAD') && (p === '/api/v81/maritime' || p === '/api/v81/maritime/health')) {
    return send(200, engine.health());
  }
  if (method === 'GET' && p === '/api/v81/maritime/free-mobility') {
    return send(200, engine.getFreeMobilityManifest());
  }
  if (method === 'GET' && p === '/api/v81/maritime/catalog') {
    return send(200, engine.getCatalog());
  }
  if (method === 'GET' && p === '/api/v81/maritime/owner-status') {
    const pp = url.searchParams.get('passportId') || passport();
    return send(200, engine.getOwnerStatus(pp));
  }
  if (method === 'GET' && p === '/api/v81/maritime/departures') {
    return send(200, engine.listDepartures({
      vesselClass: url.searchParams.get('vesselClass') || '',
      eduOnly: url.searchParams.get('eduOnly') === '1' || url.searchParams.get('eduOnly') === 'true',
      q: url.searchParams.get('q') || '',
      limit: Number(url.searchParams.get('limit') || 50),
    }));
  }

  // ---------------- Track 2 Marina & Charter Licenses + WA26 Vessel Ownership Deeds ----------------
  if (method === 'POST' && p === '/api/v81/maritime/licenses/acquire') {
    const body = await readJson(readRawBody, req);
    const r = engine.acquireMarinaCharterLicense({
      ...body,
      ownerPassportId: passport(),
    });
    return send(r.httpStatus, r.body);
  }
  if (method === 'POST' && p === '/api/v81/maritime/deeds/acquire') {
    const body = await readJson(readRawBody, req);
    const r = engine.acquireVesselOwnershipDeed({
      ...body,
      ownerPassportId: passport(),
    });
    return send(r.httpStatus, r.body);
  }

  // ---------------- Software #336 .GLB Hull SHA-256 + GZ/FEA Spec Registration ----------------
  if (method === 'POST' && p === '/api/v81/maritime/vessels/register-hull') {
    const body = await readJson(readRawBody, req, MAX_GLB_JSON);
    const r = await engine.registerVesselHull({
      ...body,
      ownerPassportId: passport(),
    });
    return send(r.httpStatus, r.body);
  }

  // ---------------- [TOURISM & CHARTER BUSINESS CONSOLE]: Publish, Stage Cabins & Billboard Ads ----------------
  if (method === 'POST' && p === '/api/v81/maritime/charters/publish') {
    const body = await readJson(readRawBody, req);
    const r = await engine.publishCharterVoyage({
      ...body,
      ownerPassportId: passport(),
    });
    return send(r.httpStatus, r.body);
  }

  if (method === 'POST' && p.startsWith('/api/v81/maritime/charters/')) {
    const rest = decodeURIComponent(p.slice('/api/v81/maritime/charters/'.length));
    if (rest.endsWith('/cabin-stage')) {
      const charterId = rest.slice(0, -'/cabin-stage'.length);
      const body = await readJson(readRawBody, req);
      const r = await engine.stageCabinAndDeckRemodel({
        ...body,
        charterId,
        ownerPassportId: passport(),
      });
      return send(r.httpStatus, r.body);
    }
    if (rest.endsWith('/promote-billboard')) {
      const charterId = rest.slice(0, -'/promote-billboard'.length);
      const body = await readJson(readRawBody, req);
      const r = await engine.promoteCharterOnHologramBillboard({
        ...body,
        charterId,
        ownerPassportId: passport(),
      });
      return send(r.httpStatus, r.body);
    }
  }

  // ---------------- Passenger Cabin & Excursion Ticket Escrow (80/20 & .edu 85/15) + Boarding ----------------
  if (method === 'POST' && p === '/api/v81/maritime/tickets/book') {
    const body = await readJson(readRawBody, req);
    const r = engine.bookCharterTicket({
      ...body,
      buyerPassportId: passport(),
    });
    return send(r.httpStatus, r.body);
  }

  if (method === 'POST' && p.startsWith('/api/v81/maritime/tickets/') && p.endsWith('/board')) {
    const bookingId = decodeURIComponent(p.slice('/api/v81/maritime/tickets/'.length, -'/board'.length));
    const body = await readJson(readRawBody, req);
    const r = engine.boardCharterVessel({
      ...body,
      bookingId,
      buyerPassportId: passport(),
    });
    return send(r.httpStatus, r.body);
  }

  if (method === 'POST' && p === '/api/v81/maritime/board') {
    const body = await readJson(readRawBody, req);
    const r = engine.boardCharterVessel({
      ...body,
      buyerPassportId: passport(),
    });
    return send(r.httpStatus, r.body);
  }

  // ---------------- Scoped QA Cleanup ----------------
  if (method === 'POST' && p === '/api/v81/maritime/qa-cleanup') {
    const body = await readJson(readRawBody, req);
    const r = engine.cleanupQaRows({
      passportId: body.passportId || passport(),
      qaTag: body.qaTag || '',
    });
    return send(r.httpStatus, r.body);
  }

  return send(404, { ok: false, errorCode: 'V81_MARITIME_ROUTE_NOT_FOUND', path: p });
}

export default handleV81MaritimeHttpRequest;
