// PROVADIA v81.2.0 — Section 9 HTTP Routes for Universal Multi-Modal World Travel & Open-Road Driving Engine.
// File: /root/provadia-forge/src/travel/v81_travel_http_routes.mjs
//
// Mounted on provadia-live-checkout (:4578) under /api/v81/travel/*.
// Public via api.provadiacoin.com -> /etc/nginx/provadia-v81-locations.conf.
//
// Security & Sovereign Shield Law:
//   • Read routes (GET /api/v81/travel/health, /catalog, /state, /route-sample) serve clean deterministic views.
//   • All mutating routes (POST /api/v81/travel/garage, /gps, /cruise, /submarine, /rail, /spaceport, /qa-cleanup)
//     strictly require a verified Sovereign Shield session (gateLock.validateSession via X-Provadia-Session).
// A PROVADIA Production.

import { sampleOsmCorridor } from './v81_multimodal_world_travel.mjs';

const MAX_JSON = 512 * 1024;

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

function isLoopbackDirect(req) {
  const remote = String(req.socket?.remoteAddress || '');
  const hasProxyHdr = Boolean(
    req.headers['x-forwarded-for'] ||
    req.headers['x-real-ip'] ||
    req.headers['forwarded'] ||
    req.headers['via']
  );
  return !hasProxyHdr && (remote === '127.0.0.1' || remote === '::1' || remote === '::ffff:127.0.0.1');
}

/**
 * @returns {Promise<boolean>} true when handled.
 */
export async function handleV81TravelHttpRequest(req, res, p, method, { engine, gateLock, sendJson, readRawBody, url }) {
  if (!p.startsWith('/api/v81/travel')) return false;
  const send = (code, body) => { sendJson(req, res, code, body); return true; };

  const resolveVerifiedSession = () => {
    const token = String(req.headers['x-provadia-session'] || '').trim();
    if (!token || !gateLock || typeof gateLock.validateSession !== 'function') {
      return { ok: false, errorCode: 'SOVEREIGN_SHIELD_SESSION_REQUIRED' };
    }
    const v = gateLock.validateSession(token, req);
    if (!v || !v.ok || !v.passportId) {
      return { ok: false, errorCode: (v && v.errorCode) || 'INVALID_OR_EXPIRED_SHIELD_SESSION' };
    }
    return { ok: true, passportId: String(v.passportId), session: v };
  };

  // ---------------- Read-only views ----------------
  if ((method === 'GET' || method === 'HEAD') && (p === '/api/v81/travel' || p === '/api/v81/travel/health')) {
    return send(200, engine.health());
  }

  if (method === 'GET' && p === '/api/v81/travel/catalog') {
    return send(200, engine.getCatalog());
  }

  if (method === 'GET' && p === '/api/v81/travel/state') {
    const auth = resolveVerifiedSession();
    return send(200, engine.getCitizenState(auth.ok ? auth.passportId : null));
  }

  if (method === 'GET' && p === '/api/v81/travel/route-sample') {
    const routeId = url.searchParams.get('routeId') || 'OSM-NZ-NORTH-SOUTH-GRAND';
    const progressKm = Number(url.searchParams.get('progressKm') || 0);
    return send(200, { ok: true, sample: sampleOsmCorridor(routeId, progressKm) });
  }

  // ---------------- Mutating routes (Verified Sovereign Shield Session REQUIRED) ----------------
  if (method === 'POST' && (
    p === '/api/v81/travel/garage' ||
    p === '/api/v81/travel/gps' ||
    p === '/api/v81/travel/cruise' ||
    p === '/api/v81/travel/submarine' ||
    p === '/api/v81/travel/rail' ||
    p === '/api/v81/travel/spaceport' ||
    p === '/api/v81/travel/qa-cleanup'
  )) {
    const auth = resolveVerifiedSession();
    if (!auth.ok) {
      return send(401, {
        ok: false,
        errorCode: auth.errorCode || 'SOVEREIGN_SHIELD_SESSION_REQUIRED',
        message: 'A verified Sovereign Shield session (X-Provadia-Session) is required to mutate multi-modal travel state.',
      });
    }

    const body = await readJson(readRawBody, req);

    if (p === '/api/v81/travel/garage') {
      const r = engine.saveGarageConfig({
        passportId: auth.passportId,
        vehicleId: body.vehicleId,
        paintHex: body.paintHex,
        trimHex: body.trimHex,
        cameraMode: body.cameraMode,
      });
      return send(r.httpStatus, r.body);
    }

    if (p === '/api/v81/travel/gps') {
      const r = engine.saveDrivingGps({
        passportId: auth.passportId,
        routeId: body.routeId,
        progressKm: body.progressKm,
        lat: body.lat,
        lon: body.lon,
        headingDeg: body.headingDeg,
        speedKmh: body.speedKmh,
        timeScale: body.timeScale,
        vehicleId: body.vehicleId,
        paintHex: body.paintHex,
        trimHex: body.trimHex,
      });
      return send(r.httpStatus, r.body);
    }

    if (p === '/api/v81/travel/cruise') {
      const r = engine.mutateCruiseVoyage({
        passportId: auth.passportId,
        action: body.action || 'EMBARK',
        scheduleId: body.scheduleId,
        cabinDeck: body.cabinDeck,
        cabinCode: body.cabinCode,
        departedAtUtc: body.departedAtUtc,
      });
      return send(r.httpStatus, r.body);
    }

    if (p === '/api/v81/travel/submarine') {
      const r = engine.mutateSubmarineVoyage({
        passportId: auth.passportId,
        action: body.action || 'BOARD_DIVE',
        routeId: body.routeId,
        vesselId: body.vesselId,
        depthM: body.depthM,
        progressPct: body.progressPct,
      });
      return send(r.httpStatus, r.body);
    }

    if (p === '/api/v81/travel/rail') {
      const r = engine.mutateRailJourney({
        passportId: auth.passportId,
        action: body.action || 'BOARD_TRAIN',
        corridorId: body.corridorId,
        stationIndex: body.stationIndex,
        seatCode: body.seatCode,
      });
      return send(r.httpStatus, r.body);
    }

    if (p === '/api/v81/travel/spaceport') {
      const r = engine.mutateSpaceFlight({
        passportId: auth.passportId,
        action: body.action || 'BOARD_SHUTTLE',
        spaceportId: body.spaceportId,
        targetSpaceWorldId: body.targetSpaceWorldId,
      });
      return send(r.httpStatus, r.body);
    }

    if (p === '/api/v81/travel/qa-cleanup') {
      if (!isLoopbackDirect(req) || body.confirmQaCleanup !== true) {
        return send(403, { ok: false, errorCode: 'QA_CLEANUP_LOOPBACK_ONLY' });
      }
      const cleaned = engine.cleanupPassportRows(auth.passportId);
      return send(200, { ok: true, passportId: auth.passportId, cleaned });
    }
  }

  return send(404, { ok: false, errorCode: 'V81_TRAVEL_ROUTE_NOT_FOUND', path: p });
}

export default handleV81TravelHttpRequest;
