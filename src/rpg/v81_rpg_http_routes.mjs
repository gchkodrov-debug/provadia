// PROVADIA v81.1.0 — Section 8 HTTP routes for the Worldwide & Every-Property RPG Quest Gaming Engine.
// File: /root/provadia-forge/src/rpg/v81_rpg_http_routes.mjs
//
// Mounted on provadia-live-checkout (:4578) under /api/v81/rpg/*.
// Public via api.provadiacoin.com -> /etc/nginx/provadia-v81-locations.conf.
//
// Security & Sovereign Shield Law:
//   • Read routes (GET /api/v81/rpg/health, /catalog, /tour/:spaceId, /profile) serve clean read views.
//   • All mutating routes (POST /api/v81/rpg/accept, /advance-stage, /verify-clue, /place-trophy, /qa-cleanup)
//     strictly require a verified Sovereign Shield session (gateLock.validateSession via X-Provadia-Session).
// A PROVADIA Production.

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
export async function handleV81RpgHttpRequest(req, res, p, method, { engine, gateLock, sendJson, readRawBody, url }) {
  if (!p.startsWith('/api/v81/rpg')) return false;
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
  if ((method === 'GET' || method === 'HEAD') && (p === '/api/v81/rpg' || p === '/api/v81/rpg/health')) {
    return send(200, engine.health());
  }

  if (method === 'GET' && p === '/api/v81/rpg/catalog') {
    return send(200, engine.getCatalog({
      category: url.searchParams.get('category') || '',
      region: url.searchParams.get('region') || '',
    }));
  }

  if (method === 'GET' && p === '/api/v81/rpg/profile') {
    const v = resolveVerifiedSession();
    return send(200, engine.getCitizenProfile(v.ok ? v.passportId : null));
  }

  if (method === 'GET' && p === '/api/v81/rpg/tour') {
    const r = engine.getSpaceTour(url.searchParams.get('spaceId') || '');
    return send(r.httpStatus, r.body);
  }

  if (method === 'GET' && p.startsWith('/api/v81/rpg/tour/')) {
    const spaceId = decodeURIComponent(p.slice('/api/v81/rpg/tour/'.length));
    const r = engine.getSpaceTour(spaceId);
    return send(r.httpStatus, r.body);
  }

  if (method === 'POST' && p === '/api/v81/rpg/showcase-quote') {
    const body = await readJson(readRawBody, req);
    const r = engine.quoteDecoratedSpaceShowcase({
      spaceId: body.spaceId || 'WA13-FREE-HOME-01',
      rail: body.rail || 'solana_prv',
    });
    return send(r.httpStatus, r.body);
  }

  // ---------------- Mutating routes (Verified Sovereign Shield Session REQUIRED) ----------------
  if (method === 'POST' && (
    p === '/api/v81/rpg/accept' ||
    p === '/api/v81/rpg/verify-clue' ||
    p === '/api/v81/rpg/advance-stage' ||
    p === '/api/v81/rpg/place-trophy' ||
    p === '/api/v81/rpg/qa-cleanup'
  )) {
    const auth = resolveVerifiedSession();
    if (!auth.ok) {
      return send(401, {
        ok: false,
        errorCode: auth.errorCode || 'SOVEREIGN_SHIELD_SESSION_REQUIRED',
        message: 'A verified Sovereign Shield session (X-Provadia-Session) is required to mutate RPG state.',
      });
    }

    const body = await readJson(readRawBody, req);

    if (p === '/api/v81/rpg/accept') {
      const r = engine.acceptQuest({
        passportId: auth.passportId,
        questId: body.questId,
      });
      return send(r.httpStatus, r.body);
    }

    if (p === '/api/v81/rpg/verify-clue') {
      const r = engine.verifyClue({
        passportId: auth.passportId,
        questId: body.questId || '',
        clueId: body.clueId || '',
        passphrase: body.passphrase || '',
      });
      return send(r.httpStatus, r.body);
    }

    if (p === '/api/v81/rpg/advance-stage') {
      const r = await engine.advanceStage({
        passportId: auth.passportId,
        questId: body.questId,
        stageId: body.stageId || '',
        telemetry: body.telemetry && typeof body.telemetry === 'object' ? body.telemetry : {},
      });
      return send(r.httpStatus, r.body);
    }

    if (p === '/api/v81/rpg/place-trophy') {
      const r = engine.placeTrophy({
        passportId: auth.passportId,
        trophyId: body.trophyId,
        spaceId: body.spaceId || 'WA13-FREE-HOME-01',
        position: body.position,
        rotation: body.rotation,
        scale: body.scale,
      });
      return send(r.httpStatus, r.body);
    }

    if (p === '/api/v81/rpg/qa-cleanup') {
      if (!isLoopbackDirect(req) || body.confirmQaCleanup !== true) {
        return send(403, { ok: false, errorCode: 'QA_CLEANUP_LOOPBACK_ONLY' });
      }
      const cleaned = engine.cleanupPassportRows(auth.passportId);
      return send(200, { ok: true, passportId: auth.passportId, cleaned });
    }
  }

  return send(404, { ok: false, errorCode: 'V81_RPG_ROUTE_NOT_FOUND', path: p });
}

export default handleV81RpgHttpRequest;
