// PROVADIA v79.0.0-LIVE — Shared Sovereign Shield HTTP Route Handler (:4578 & :4572)
// File: /root/provadia-forge/src/security/shield_http_routes_v79.mjs
// Serves BOTH /api/security/* AND /api/shield/* backed by /opt/provadia/security/sovereign_shield_state.sqlite
// Strict fail-closed session + step-up access control on credential & session mutations.
// A PROVADIA Production.

import {
  SovereignShieldKernel,
  SOVEREIGN_SHIELD_CHAMBERS_6,
} from './sovereign_shield_core_v79.mjs';

let sharedKernelSingleton = null;

export function getSharedShieldKernel(opts = {}) {
  if (!sharedKernelSingleton) {
    sharedKernelSingleton = new SovereignShieldKernel({
      gatewayId: opts.gatewayId || 'provadia-v79-shared-shield',
      stateDbPath: opts.stateDbPath || process.env.PROVADIA_SHIELD_DB_PATH || '/opt/provadia/security/sovereign_shield_state.sqlite',
      ...opts,
    });
  }
  return sharedKernelSingleton;
}

function defaultApplyHeaders(req, res) {
  const origin = req.headers?.origin || 'https://provadiacoin.com';
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Citizen-Passport, X-Provadia-Session, Idempotency-Key');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
}

function defaultSendJson(req, res, statusCode, obj) {
  defaultApplyHeaders(req, res);
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}

function readJsonBody(req, maxBytes = 262144) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let len = 0;
    req.on('data', (c) => {
      len += c.length;
      if (len > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('MALFORMED_JSON'));
      }
    });
    req.on('error', reject);
  });
}

function getExplicitPrincipal(req, url, body = {}) {
  const raw =
    url.searchParams.get('passportId') ||
    url.searchParams.get('accountId') ||
    url.searchParams.get('principalId') ||
    req.headers?.['x-citizen-passport'] ||
    body.passportId ||
    body.accountId ||
    body.principalId ||
    body.citizenId ||
    '';
  const clean = String(raw).trim();
  return clean || null;
}

function resolvePrincipalId(req, url, body = {}) {
  return getExplicitPrincipal(req, url, body) || 'CITIZEN-DEFAULT';
}

function getAccountCredentialStatus(kernel, principalId) {
  const hasTotp = Boolean(kernel.db.prepare('SELECT 1 FROM totp_accounts WHERE account_id = ? LIMIT 1').get(principalId));
  const hasWebAuthn = Boolean(kernel.db.prepare('SELECT 1 FROM webauthn_credentials WHERE account_id = ? LIMIT 1').get(principalId));
  const hasRecovery = Boolean(kernel.db.prepare('SELECT 1 FROM recovery_codes WHERE account_id = ? AND used_at_ms IS NULL LIMIT 1').get(principalId));
  const pRow = kernel.db.prepare('SELECT password_verifier FROM principals WHERE principal_id = ?').get(principalId);
  const hasPassword = Boolean(pRow && pRow.password_verifier);
  return {
    hasTotp,
    hasWebAuthn,
    hasRecovery,
    hasPassword,
    hasTotpOrWebAuthn: hasTotp || hasWebAuthn,
    hasAny: hasTotp || hasWebAuthn || hasRecovery || hasPassword,
  };
}

function requireVerifiedSession(req, url, body, kernel) {
  const sessHdr = String(req.headers?.['x-provadia-session'] || '').trim();
  if (!sessHdr) {
    return {
      ok: false,
      httpStatus: 401,
      errorCode: 'SHIELD_SESSION_REQUIRED',
      message: 'Valid X-Provadia-Session header is required.',
    };
  }
  const explicitPrincipal = getExplicitPrincipal(req, url, body);
  const ver = kernel.verifySession(sessHdr, {
    bodyCitizenId: body.citizenId || null,
    userAgent: req.headers?.['user-agent'] || '',
  });
  if (!ver.ok) {
    return {
      ok: false,
      httpStatus: ver.errorCode === 'IDOR_PRINCIPAL_MISMATCH_DENIED' ? 403 : 401,
      ...ver,
    };
  }
  if (explicitPrincipal && explicitPrincipal !== ver.principalId) {
    kernel.logSecurityEvent('IDOR_SPOOF_BLOCKED', ver.principalId, { attemptedTarget: explicitPrincipal });
    return {
      ok: false,
      httpStatus: 403,
      errorCode: 'SHIELD_IDOR_FORBIDDEN',
      boundPrincipalId: ver.principalId,
      requestedPrincipalId: explicitPrincipal,
    };
  }
  const sRow = kernel.db.prepare('SELECT step_up_verified_at_ms FROM sessions WHERE session_nonce = ?').get(ver.sessionNonce);
  return {
    ok: true,
    principalId: ver.principalId,
    sessionNonce: ver.sessionNonce,
    worldId: ver.worldId,
    stepUpVerifiedAtMs: Number(sRow?.step_up_verified_at_ms || 0),
  };
}

function requireStepUpIfEnrolled(kernel, sessionAuth, body = {}) {
  const credStatus = getAccountCredentialStatus(kernel, sessionAuth.principalId);
  if (!credStatus.hasTotpOrWebAuthn) {
    return { ok: true };
  }
  if (sessionAuth.stepUpVerifiedAtMs > 0 && Date.now() - sessionAuth.stepUpVerifiedAtMs <= 10 * 60 * 1000) {
    return { ok: true };
  }
  if (body.passkeyAssertion && typeof body.passkeyAssertion === 'object') {
    const pkRes = kernel.verifyPasskeyAssertion(sessionAuth.principalId, body.passkeyAssertion);
    if (pkRes.ok) {
      kernel.elevateSessionStepUp(sessionAuth.sessionNonce);
      return { ok: true };
    }
    return { ok: false, httpStatus: 403, errorCode: 'SHIELD_STEP_UP_REQUIRED', detail: pkRes.errorCode };
  }
  if (body.totpCode !== undefined || body.currentTotpCode !== undefined) {
    const code = body.totpCode ?? body.currentTotpCode;
    const totpRes = kernel.verifyTotp(sessionAuth.principalId, code, Date.now(), { activateOnPass: false });
    if (totpRes.ok) {
      kernel.elevateSessionStepUp(sessionAuth.sessionNonce);
      return { ok: true };
    }
    return { ok: false, httpStatus: 403, errorCode: 'SHIELD_STEP_UP_REQUIRED', detail: totpRes.errorCode };
  }
  return {
    ok: false,
    httpStatus: 403,
    errorCode: 'SHIELD_STEP_UP_REQUIRED',
    message: 'Account already has TOTP or WebAuthn enrolled; step-up verification is required before modifying credentials.',
  };
}

export async function handleShieldHttpRequest(req, res, pathname, method, deps = {}) {
  const cleanPath = String(pathname || '/').replace(/\/+$/, '') || '/';
  let subPath = null;
  if (cleanPath === '/api/security' || cleanPath.startsWith('/api/security/')) {
    subPath = cleanPath.slice('/api/security'.length).replace(/^\/+/, '');
  } else if (cleanPath === '/api/shield' || cleanPath.startsWith('/api/shield/')) {
    subPath = cleanPath.slice('/api/shield'.length).replace(/^\/+/, '');
  } else {
    return false;
  }

  const m = String(method || req.method || 'GET').toUpperCase();
  const reply = deps.sendJson
    ? (code, obj) => deps.sendJson(req, res, code, obj)
    : (code, obj) => defaultSendJson(req, res, code, obj);

  if (m === 'OPTIONS') {
    defaultApplyHeaders(req, res);
    res.writeHead(204);
    res.end();
    return true;
  }

  const kernel = deps.shieldKernel || getSharedShieldKernel();
  const url = new URL(req.url || cleanPath, `http://${req.headers?.host || '127.0.0.1'}`);

  let body = deps.body && typeof deps.body === 'object' ? deps.body : null;
  if (body === null && (m === 'POST' || m === 'PUT' || m === 'PATCH')) {
    try {
      body = await readJsonBody(req);
    } catch (err) {
      reply(err.message === 'PAYLOAD_TOO_LARGE' ? 413 : 400, { ok: false, errorCode: err.message });
      return true;
    }
  }
  body = body || {};

  const principalId = resolvePrincipalId(req, url, body);

  // 1. GET /api/{security,shield}/status
  if ((m === 'GET' || m === 'HEAD') && (subPath === 'status' || subPath === '')) {
    const totpRow = kernel.db
      .prepare('SELECT enabled, last_accepted_step, failed_attempts, locked_until_ms FROM totp_accounts WHERE account_id = ?')
      .get(principalId);
    const passkeys = kernel.db
      .prepare('SELECT credential_id, algorithm, sign_count, created_at_ms FROM webauthn_credentials WHERE account_id = ?')
      .all(principalId);
    const sessHdr = String(req.headers?.['x-provadia-session'] || '').trim();
    const sessVer = sessHdr ? kernel.verifySession(sessHdr, { userAgent: req.headers?.['user-agent'] || '' }) : { ok: false };
    const activeSessions = sessVer.ok && sessVer.principalId === principalId
      ? kernel.listActiveSessions(principalId)
      : [];

    reply(200, {
      ok: true,
      principalId,
      sqlitePersistence: true,
      chambers6: SOVEREIGN_SHIELD_CHAMBERS_6.map((c) => c.title),
      chambersDetail: SOVEREIGN_SHIELD_CHAMBERS_6,
      totpEnrolled: Boolean(totpRow),
      totpEnabled: Boolean(totpRow && Number(totpRow.enabled) === 1),
      totpLocked: Boolean(totpRow && Number(totpRow.locked_until_ms) > Date.now()),
      webauthnCredentialsCount: passkeys.length,
      webauthnCredentials: passkeys.map((k) => ({
        credentialId: k.credential_id,
        algorithm: k.algorithm,
        signCount: Number(k.sign_count),
      })),
      activeSessions,
      onChainCryptoDisclosure: 'Solana (Ed25519) & EVM Chain 777111 (secp256k1) use classical cryptography today; off-chain OTA, deeds & Cold Vault backups run Hybrid X25519+ML-KEM-768, ML-DSA-65 & SLH-DSA-SHA2-128f.',
    });
    return true;
  }

  // 2. POST /api/{security,shield}/totp/enroll (Requires valid X-Provadia-Session + step-up if already enrolled)
  if (m === 'POST' && subPath === 'totp/enroll') {
    const auth = requireVerifiedSession(req, url, body, kernel);
    if (!auth.ok) {
      const { httpStatus, ...payload } = auth;
      reply(httpStatus, payload);
      return true;
    }
    const stepUp = requireStepUpIfEnrolled(kernel, auth, body);
    if (!stepUp.ok) {
      const { httpStatus, ...payload } = stepUp;
      reply(httpStatus, payload);
      return true;
    }
    const out = kernel.enrollTotp(auth.principalId);
    reply(200, out);
    return true;
  }

  // 3. POST /api/{security,shield}/totp/verify
  if (m === 'POST' && subPath === 'totp/verify') {
    const out = kernel.verifyTotp(
      principalId,
      body.code ?? body.token ?? body.totpCode,
      body.nowMs || Date.now(),
      { activateOnPass: body.activateOnPass !== false }
    );
    if (out.ok) {
      const sessHdr = String(req.headers?.['x-provadia-session'] || '').trim();
      if (sessHdr) {
        const ver = kernel.verifySession(sessHdr, { userAgent: req.headers?.['user-agent'] || '' });
        if (ver.ok && ver.principalId === principalId) {
          kernel.elevateSessionStepUp(ver.sessionNonce);
          out.stepUpVerified = true;
        }
      }
    }
    const status = out.ok ? 200 : (out.errorCode === 'TOTP_RATE_LIMIT_LOCKED' ? 429 : 401);
    reply(status, out);
    return true;
  }

  // 4. POST / GET /api/{security,shield}/webauthn/challenge
  if ((m === 'POST' || m === 'GET') && subPath === 'webauthn/challenge') {
    const ceremony = url.searchParams.get('ceremony') || body.ceremony || 'authentication';
    const out = kernel.issueWebAuthnChallenge(principalId, ceremony);
    reply(200, out);
    return true;
  }

  // 5. POST /api/{security,shield}/webauthn/register (Requires valid X-Provadia-Session + step-up if already enrolled)
  if (m === 'POST' && subPath === 'webauthn/register') {
    const auth = requireVerifiedSession(req, url, body, kernel);
    if (!auth.ok) {
      const { httpStatus, ...payload } = auth;
      reply(httpStatus, payload);
      return true;
    }
    const stepUp = requireStepUpIfEnrolled(kernel, auth, body);
    if (!stepUp.ok) {
      const { httpStatus, ...payload } = stepUp;
      reply(httpStatus, payload);
      return true;
    }
    const out = kernel.registerPasskey(auth.principalId, {
      credentialId: body.credentialId,
      publicKeyPem: body.publicKeyPem,
      algorithm: body.algorithm || 'ES256',
      initialSignCount: body.initialSignCount ?? body.signCount ?? 0,
      label: body.label || 'Citizen Passkey',
      clientDataJSONBase64Url: body.clientDataJSONBase64Url || null,
      expectedOrigin: body.expectedOrigin || null,
    });
    reply(out.ok ? 200 : 400, out);
    return true;
  }

  // 6. POST /api/{security,shield}/webauthn/verify
  if (m === 'POST' && subPath === 'webauthn/verify') {
    const out = kernel.verifyPasskeyAssertion(principalId, {
      credentialId: body.credentialId,
      authenticatorDataBase64Url: body.authenticatorDataBase64Url,
      clientDataJSONBase64Url: body.clientDataJSONBase64Url,
      signatureBase64Url: body.signatureBase64Url,
      expectedChallenge: body.expectedChallenge,
      expectedOrigin: body.expectedOrigin,
      rpId: body.rpId,
      requireUserVerification: Boolean(body.requireUserVerification),
      challengeBuffer: body.challengeBase64 ? Buffer.from(body.challengeBase64, 'base64') : undefined,
      newSignCount: body.newSignCount,
      signatureBuffer: body.signatureBase64 ? Buffer.from(body.signatureBase64, 'base64') : undefined,
    });
    if (out.ok) {
      const sessHdr = String(req.headers?.['x-provadia-session'] || '').trim();
      if (sessHdr) {
        const ver = kernel.verifySession(sessHdr, { userAgent: req.headers?.['user-agent'] || '' });
        if (ver.ok && ver.principalId === principalId) {
          kernel.elevateSessionStepUp(ver.sessionNonce);
          out.stepUpVerified = true;
        }
      }
    }
    reply(out.ok ? 200 : 401, out);
    return true;
  }

  // 7. POST /api/{security,shield}/sessions/issue
  // Passwordless Citizen Passport issuance is permitted ONLY for brand-new/unenrolled principals.
  // Any account with enrolled credentials MUST prove possession via valid X-Provadia-Session, passkeyAssertion, totpCode, or recoveryCode.
  if (m === 'POST' && subPath === 'sessions/issue') {
    const credStatus = getAccountCredentialStatus(kernel, principalId);
    const sessHdr = String(req.headers?.['x-provadia-session'] || '').trim();
    let authenticatedStepUp = false;

    if (credStatus.hasAny) {
      let proven = false;
      if (sessHdr) {
        const ver = kernel.verifySession(sessHdr, {
          bodyCitizenId: body.citizenId || null,
          userAgent: req.headers?.['user-agent'] || '',
        });
        if (ver.ok && ver.principalId === principalId) {
          proven = true;
        }
      }
      if (!proven && body.passkeyAssertion && typeof body.passkeyAssertion === 'object') {
        const pkRes = kernel.verifyPasskeyAssertion(principalId, body.passkeyAssertion);
        if (pkRes.ok) {
          proven = true;
          authenticatedStepUp = true;
        }
      }
      if (!proven && body.totpCode !== undefined) {
        const totpRes = kernel.verifyTotp(principalId, body.totpCode, Date.now(), { activateOnPass: false });
        if (totpRes.ok) {
          proven = true;
          authenticatedStepUp = true;
        }
      }
      if (!proven && body.recoveryCode !== undefined) {
        const recRes = kernel.consumeRecoveryCode(principalId, body.recoveryCode);
        if (recRes.ok) {
          proven = true;
          authenticatedStepUp = true;
        }
      }
      if (!proven) {
        reply(401, {
          ok: false,
          errorCode: 'SHIELD_CREDENTIAL_PROOF_REQUIRED',
          message: 'Principal has enrolled security credentials; provide a valid X-Provadia-Session, passkeyAssertion, totpCode, or recoveryCode.',
        });
        return true;
      }
    } else if (sessHdr) {
      const ver = kernel.verifySession(sessHdr, {
        bodyCitizenId: body.citizenId || null,
        userAgent: req.headers?.['user-agent'] || '',
      });
      if (!ver.ok || ver.principalId !== principalId) {
        reply(ver.ok ? 403 : 401, ver.ok ? { ok: false, errorCode: 'SHIELD_IDOR_FORBIDDEN' } : ver);
        return true;
      }
    }

    const out = kernel.issueSession(principalId, {
      worldId: body.worldId || 'v77-hypercity',
      deviceLabel: body.deviceLabel || 'Web Browser',
      userAgent: req.headers?.['user-agent'] || '',
      ttlMs: Number(body.ttlMs) > 0 ? Number(body.ttlMs) : 24 * 3600 * 1000,
    });
    if (authenticatedStepUp) {
      kernel.elevateSessionStepUp(out.sessionNonce);
      out.stepUpVerified = true;
    }
    reply(200, out);
    return true;
  }

  // 8. GET|POST /api/{security,shield}/sessions/list (Strictly requires valid X-Provadia-Session)
  if ((m === 'GET' || m === 'POST') && subPath === 'sessions/list') {
    const auth = requireVerifiedSession(req, url, body, kernel);
    if (!auth.ok) {
      const { httpStatus, ...payload } = auth;
      reply(httpStatus, payload);
      return true;
    }
    const sessions = kernel.listActiveSessions(auth.principalId);
    reply(200, { ok: true, principalId: auth.principalId, sessions, count: sessions.length });
    return true;
  }

  // 9. POST /api/{security,shield}/sessions/revoke (Strictly requires valid X-Provadia-Session)
  if (m === 'POST' && subPath === 'sessions/revoke') {
    const auth = requireVerifiedSession(req, url, body, kernel);
    if (!auth.ok) {
      const { httpStatus, ...payload } = auth;
      reply(httpStatus, payload);
      return true;
    }
    const targetNonce = String(body.sessionNonce || body.nonce || '').trim();
    if (!targetNonce) {
      reply(400, { ok: false, errorCode: 'SESSION_NONCE_REQUIRED' });
      return true;
    }
    const out = kernel.revokeSession(auth.principalId, targetNonce);
    reply(out.ok ? 200 : 404, out);
    return true;
  }

  // 10. POST /api/{security,shield}/pre-tx-simulate or pre-tx-check
  if (m === 'POST' && (subPath === 'pre-tx-simulate' || subPath === 'pre-tx-check')) {
    const txObj = body.tx || (body.to ? { to: body.to, from: body.from, data: body.data, value: body.value, chainId: body.chainId } : null);
    const out = await kernel.evaluateWalletRequestLive({
      rawUserInput: body.rawUserInput || '',
      tx: txObj,
      pg043SignedConsent: Boolean(body.pg043SignedConsent),
      rpcUrl: body.rpcUrl || null,
    });
    reply(out.allowed ? 200 : 403, out);
    return true;
  }

  // 11. POST /api/{security,shield}/recovery-codes/issue & consume
  if (m === 'POST' && subPath === 'recovery-codes/issue') {
    const auth = requireVerifiedSession(req, url, body, kernel);
    if (!auth.ok) {
      const { httpStatus, ...payload } = auth;
      reply(httpStatus, payload);
      return true;
    }
    const stepUp = requireStepUpIfEnrolled(kernel, auth, body);
    if (!stepUp.ok) {
      const { httpStatus, ...payload } = stepUp;
      reply(httpStatus, payload);
      return true;
    }
    const out = kernel.issueRecoveryCodes(auth.principalId, Number(body.count) || 8);
    reply(200, out);
    return true;
  }
  if (m === 'POST' && subPath === 'recovery-codes/consume') {
    const out = kernel.consumeRecoveryCode(principalId, body.code);
    reply(out.ok ? 200 : 401, out);
    return true;
  }

  reply(404, { ok: false, errorCode: 'SHIELD_ROUTE_NOT_FOUND', path: cleanPath });
  return true;
}
