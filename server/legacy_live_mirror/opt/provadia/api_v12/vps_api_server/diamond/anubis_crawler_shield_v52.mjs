/**
 * PROVADIA v52.0.0-LIVE — VPS E2 (ALTCHA) & E3 (ANUBIS AI-SCRAPER SHIELD)
 * Protects 5-Door downloads, FVR-19 checkouts, citizen registration, and WA03 Living Mint
 * / File 318 catalogs against aggressive AI-training scraper swarms at $0.00 CAPTCHA cost.
 */

import crypto from 'node:crypto';

const AI_SCRAPER_UA_REGEX = /\b(GPTBot|CCBot|ClaudeBot|Claude-Web|Bytespider|PetalBot|Scrapy|Omgilibot|FacebookBot|Diffbot|Amazonbot)\b/i;

export function createAnubisAndAltchaShieldV52({ hmacSecret } = {}) {
  const secret = String(hmacSecret || crypto.randomBytes(24).toString('hex'));

  function issueAltchaChallenge({ difficulty = 12000, surface = 'checkout' } = {}) {
    const salt = crypto.randomBytes(12).toString('hex');
    const secretNumber = crypto.randomInt(100, difficulty);
    const challenge = crypto.createHash('sha256').update(`${salt}${secretNumber}`).digest('hex');
    const signature = crypto.createHmac('sha256', secret).update(challenge).digest('hex');
    return {
      ok: true,
      algorithm: 'SHA-256',
      surface,
      salt,
      challenge,
      maxnumber: difficulty,
      signature,
      zeroCaptchaFeeUsd: 0,
    };
  }

  function verifyAltchaToken({ payloadBase64 = '' } = {}) {
    if (!payloadBase64 || typeof payloadBase64 !== 'string') {
      return { ok: false, statusCode: 403, code: 'ALTCHA_TOKEN_MISSING' };
    }
    try {
      const p = JSON.parse(Buffer.from(payloadBase64, 'base64').toString('utf8'));
      const expectedSig = crypto.createHmac('sha256', secret).update(String(p.challenge || '')).digest('hex');
      const sigOk = expectedSig.length === String(p.signature || '').length
        && crypto.timingSafeEqual(Buffer.from(expectedSig, 'hex'), Buffer.from(String(p.signature || ''), 'hex'));
      const dig = crypto.createHash('sha256').update(`${String(p.salt || '')}${Number(p.number)}`).digest('hex');
      if (!sigOk || dig !== p.challenge) {
        return { ok: false, statusCode: 403, code: 'ALTCHA_INVALID_OR_TAMPERED_PROOF' };
      }
      return { ok: true, statusCode: 200, verified: true };
    } catch {
      return { ok: false, statusCode: 403, code: 'ALTCHA_MALFORMED_PAYLOAD' };
    }
  }

  function inspectAnubisRequest({ pathname = '/', headers = {} } = {}) {
    const ua = String(headers['user-agent'] || headers['User-Agent'] || '');
    const protectedRoute = pathname.startsWith('/api/mint')
      || pathname.startsWith('/api/bazar')
      || pathname.startsWith('/api/arena')
      || pathname.startsWith('/api/clues')
      || pathname === '/api/v52/sbom';
    if (protectedRoute && AI_SCRAPER_UA_REGEX.test(ua)) {
      return {
        blocked: true,
        statusCode: 403,
        code: 'AI_SCRAPER_SHIELDED',
        shield: 'TecharoHQ/anubis-pow-v52',
        matchedAgent: ua.match(AI_SCRAPER_UA_REGEX)?.[1] || 'BOT',
      };
    }
    return { blocked: false, shield: 'TecharoHQ/anubis-pow-v52' };
  }

  return {
    issueAltchaChallenge,
    verifyAltchaToken,
    inspectAnubisRequest,
  };
}
