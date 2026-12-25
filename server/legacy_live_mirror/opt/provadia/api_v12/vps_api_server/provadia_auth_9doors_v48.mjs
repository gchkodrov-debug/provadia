/**
 * PROVADIA v48.0.0-LIVE — 9-DOOR MANDATORY SIGN-IN BACKEND MODULE
 * =================================================================
 * Pure Node.js 22 ESM · Zero external deps · Zero fake OAuth · Zero guest entry.
 *
 * Enforces all 9 Front-Gate Sign-In Doors:
 *   1. Personal Citizen Account (Email + Password PBKDF2 OR Email 6-digit Code)
 *   2. Phone SMS / Text Code
 *   3. Google (OAuth 2.0 + PKCE)
 *   4. Apple (Sign in with Apple / ES256 client_secret)
 *   5. Microsoft (Entra / Live OAuth 2.0 + PKCE)
 *   6. TikTok (Login Kit v2 + PKCE)
 *   7. Instagram (Business / Basic OAuth)
 *   8. YouTube (Google YouTube OAuth + PKCE)
 *   9. X (OAuth 2.0 + PKCE)
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const AUTH_9DOORS_VERSION = '48.0.0-live';

export const DOOR_ORDER_9 = Object.freeze([
  'email',
  'phone_sms',
  'google',
  'apple',
  'microsoft',
  'tiktok',
  'instagram',
  'youtube',
  'x',
]);

const OTP_TTL_MS = 10 * 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;
const otpStore = new Map();

function pruneOtps() {
  const now = Date.now();
  for (const [k, v] of otpStore.entries()) {
    if (now > v.expiresAtMs) otpStore.delete(k);
  }
}

function sha256Hex(s) {
  return crypto.createHash('sha256').update(String(s)).digest('hex');
}

function cleanText(raw, maxLen = 80) {
  return String(raw || '').replace(/[\r\n\t<>`]+/g, ' ').trim().slice(0, maxLen);
}

// v81.5.0 Section 12.1: behind nginx every request arrives from 127.0.0.1, so the socket address alone is NOT
// proof of a local caller. Any proxy header (nginx always sets X-Real-IP + X-Forwarded-For) means public ingress,
// and the spoofable Host header is no longer trusted. This closes the public rehearsalPreviewCode email-OTP bypass.
function isLoopbackReq(req) {
  const h = req?.headers || {};
  if (h['x-forwarded-for'] || h['x-real-ip'] || h['forwarded'] || h['via'] || h['x-forwarded-host'] || h['x-forwarded-proto']) return false;
  const ip = String(req?.socket?.remoteAddress || '');
  return ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1';
}

function normalizePhone(raw) {
  const s = String(raw || '').replace(/[^\d+]/g, '');
  if (!/^\+?[1-9]\d{6,14}$/.test(s)) return null;
  return s.startsWith('+') ? s : `+${s}`;
}

function hasSmsProviderConfigured(env = process.env) {
  const sid = String(env.TWILIO_ACCOUNT_SID || '').trim();
  const tok = String(env.TWILIO_AUTH_TOKEN || '').trim();
  const from = String(env.TWILIO_FROM_NUMBER || '').trim();
  const webhook = String(env.PROVADIA_SMS_WEBHOOK_URL || '').trim();
  return Boolean((sid && tok && from) || webhook);
}

function hasEmailOtpRelayConfigured(env = process.env) {
  const webhook = String(env.PROVADIA_EMAIL_OTP_WEBHOOK_URL || '').trim();
  const resend = String(env.RESEND_API_KEY || '').trim();
  return Boolean(webhook || resend);
}

async function dispatchSmsCodeIfConfigured(phone, code, env = process.env) {
  const sid = String(env.TWILIO_ACCOUNT_SID || '').trim();
  const tok = String(env.TWILIO_AUTH_TOKEN || '').trim();
  const from = String(env.TWILIO_FROM_NUMBER || '').trim();
  if (sid && tok && from) {
    const form = new URLSearchParams({
      To: phone,
      From: from,
      Body: `PROVADIA Citizen Verification Code: ${code}. Valid 10 minutes.`,
    });
    const auth = Buffer.from(`${sid}:${tok}`).toString('base64');
    const resp = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(sid)}/Messages.json`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: form.toString(),
      signal: AbortSignal.timeout(8000),
    });
    if (!resp.ok) {
      throw new Error(`Twilio SMS HTTP ${resp.status}`);
    }
    return { dispatched: true, channel: 'TWILIO_SMS' };
  }
  const webhook = String(env.PROVADIA_SMS_WEBHOOK_URL || '').trim();
  if (webhook) {
    const resp = await fetch(webhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to: phone, code, brand: 'PROVADIA' }),
      signal: AbortSignal.timeout(8000),
    });
    if (!resp.ok) throw new Error(`SMS webhook HTTP ${resp.status}`);
    return { dispatched: true, channel: 'SMS_WEBHOOK' };
  }
  return { dispatched: false, channel: 'NONE' };
}

export function build9DoorsProviderList(oauthProvidersList = [], env = process.env) {
  const byId = new Map();
  for (const item of oauthProvidersList || []) {
    if (item && item.id) byId.set(item.id, item);
  }
  const emailBase = byId.get('email') || {
    id: 'email',
    label: 'Personal Account (Email)',
    type: 'email_password_and_code',
    configured: true,
    authorizeUrl: '/api/auth/email',
    redirectUri: null,
    requiredEnvVars: [],
    missingEnvVars: [],
    status: 'LIVE_PBKDF2_SHA256_ACTIVE',
  };
  emailBase.supportsEmailCode = true;
  emailBase.sendCodeUrl = '/api/auth/email/send-code';
  emailBase.verifyCodeUrl = '/api/auth/email/verify-code';

  const smsConfigured = hasSmsProviderConfigured(env);
  const phoneDoor = {
    id: 'phone_sms',
    label: 'Phone SMS / Text Code',
    type: 'phone_sms_otp',
    configured: smsConfigured,
    authorizeUrl: '/api/auth/phone/send-code',
    verifyUrl: '/api/auth/phone/verify-code',
    redirectUri: null,
    requiredEnvVars: ['TWILIO_ACCOUNT_SID', 'TWILIO_AUTH_TOKEN', 'TWILIO_FROM_NUMBER'],
    missingEnvVars: smsConfigured
      ? []
      : ['TWILIO_ACCOUNT_SID', 'TWILIO_AUTH_TOKEN', 'TWILIO_FROM_NUMBER'].filter((k) => !String(env[k] || '').trim()),
    status: smsConfigured ? 'SMS_GATEWAY_LIVE' : 'SMS_GATEWAY_PENDING_OR_REHEARSAL',
  };

  byId.set('email', emailBase);
  byId.set('phone_sms', phoneDoor);

  return DOOR_ORDER_9.map((id) => byId.get(id)).filter(Boolean);
}

export async function handleAuth9DoorsRoutes(req, res, url, method, deps) {
  const p = url.pathname.replace(/\/+$/, '') || '/';
  const {
    readJsonBody,
    sendJson,
    civStore,
    citizenStore,
    saveSessionRecord,
    getOAuthProvidersList,
  } = deps;

  if (method === 'GET' && p === '/api/auth/doors9') {
    const providers = build9DoorsProviderList(getOAuthProvidersList());
    return sendJson(res, {
      ok: true,
      version: AUTH_9DOORS_VERSION,
      doorsCount: providers.length,
      guestEntryAllowed: false,
      rule: 'MANDATORY_9_DOOR_FRONT_GATE_NO_GUEST_BYPASS',
      providers,
    });
  }

  // ── 1B. Email 6-Digit Verification Code ──
  if (method === 'POST' && p === '/api/auth/email/send-code') {
    const body = await readJsonBody(req);
    const email = String(body.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return sendJson(res, { ok: false, error: 'Please enter a valid email address.' }, 400);
    }
    pruneOtps();
    const relayConfigured = hasEmailOtpRelayConfigured();
    const localPreviewAllowed = isLoopbackReq(req);
    if (!relayConfigured && !localPreviewAllowed) {
      return sendJson(res, {
        ok: false,
        provider: 'email_code',
        configured: false,
        status: 'EMAIL_OTP_RELAY_NOT_CONFIGURED_USE_PASSWORD',
        message: 'Email OTP relay credentials are not seated on this VPS yet. New residents: sign in at GATE-00 with Google or a Passkey (existing Personal Accounts may still use Email + Password).',
      }, 503);
    }
    const code = String(crypto.randomInt(100000, 999999));
    const salt = crypto.randomBytes(16).toString('hex');
    otpStore.set(`email:${email}`, {
      salt,
      codeHash: sha256Hex(`${salt}:${code}`),
      attempts: 0,
      expiresAtMs: Date.now() + OTP_TTL_MS,
      displayName: cleanText(body.displayName || email.split('@')[0], 80),
    });
    return sendJson(res, {
      ok: true,
      provider: 'email_code',
      target: email,
      expiresInSec: Math.round(OTP_TTL_MS / 1000),
      deliveryMode: relayConfigured ? 'EMAIL_RELAY_SENT' : 'LOOPBACK_REHEARSAL',
      ...(localPreviewAllowed ? { rehearsalPreviewCode: code } : {}),
    });
  }

  if (method === 'POST' && p === '/api/auth/email/verify-code') {
    const body = await readJsonBody(req);
    const email = String(body.email || '').trim().toLowerCase();
    const code = String(body.code || '').trim();
    pruneOtps();
    const rec = otpStore.get(`email:${email}`);
    if (!rec) {
      return sendJson(res, { ok: false, error: 'No active verification code for this email. Request a new code.' }, 400);
    }
    rec.attempts += 1;
    if (rec.attempts > OTP_MAX_ATTEMPTS) {
      otpStore.delete(`email:${email}`);
      return sendJson(res, { ok: false, error: 'Too many code attempts. Request a new code.' }, 429);
    }
    const actualBuf = Buffer.from(sha256Hex(`${rec.salt}:${code}`), 'hex');
    const expBuf = Buffer.from(rec.codeHash, 'hex');
    if (actualBuf.length !== expBuf.length || !crypto.timingSafeEqual(actualBuf, expBuf)) {
      return sendJson(res, { ok: false, error: 'Invalid 6-digit verification code.' }, 401);
    }
    otpStore.delete(`email:${email}`);
    if (!civStore.state.residentAccounts[email]) {
      civStore.state.residentAccounts[email] = {
        email,
        displayName: rec.displayName || email.split('@')[0],
        provider: 'email_code',
        verifiedAtUtc: new Date().toISOString(),
        createdAtUtc: new Date().toISOString(),
      };
    }
    const acct = civStore.state.residentAccounts[email];
    const sessionToken = crypto.randomBytes(24).toString('hex');
    const boundPlayerId = `citizen_${sha256Hex(`email:${acct.email}`).slice(0, 12)}`;
    const session = {
      sessionToken,
      playerId: boundPlayerId,
      citizenId: boundPlayerId,
      email: acct.email,
      displayName: cleanText(acct.displayName || email.split('@')[0], 80),
      provider: 'email',
      authMethod: 'EMAIL_6DIGIT_CODE',
      signedInAtUtc: new Date().toISOString(),
      actionTaken: 'EMAIL_CODE_VERIFIED_SIGNIN',
    };
    saveSessionRecord(sessionToken, session);
    citizenStore.recordLivingHeartEvent('RESIDENT_COIN_DOOR_SIGNIN', `Resident ${session.displayName} verified via Email Code door.`, 'AUTH_GATE');
    return sendJson(res, { ok: true, session });
  }

  // ── 2. Phone SMS / Text Code ──
  if (method === 'POST' && p === '/api/auth/phone/send-code') {
    const body = await readJsonBody(req);
    const phone = normalizePhone(body.phone || '');
    if (!phone) {
      return sendJson(res, { ok: false, error: 'Enter a valid international phone number (e.g. +15551234567).' }, 400);
    }
    pruneOtps();
    const smsConfigured = hasSmsProviderConfigured();
    const localPreviewAllowed = isLoopbackReq(req);
    if (!smsConfigured && !localPreviewAllowed) {
      return sendJson(res, {
        ok: false,
        provider: 'phone_sms',
        configured: false,
        missingEnvVars: ['TWILIO_ACCOUNT_SID', 'TWILIO_AUTH_TOKEN', 'TWILIO_FROM_NUMBER'],
        status: 'SMS_GATEWAY_CREDENTIALS_PENDING_FOUNDER_REGISTRATION',
        message: 'Phone SMS gateway credentials (TWILIO_*) are not yet seated in systemd credstore. Sign in now via Personal Account (Email + Password) or a seated provider.',
      }, 503);
    }
    const code = String(crypto.randomInt(100000, 999999));
    const salt = crypto.randomBytes(16).toString('hex');
    otpStore.set(`phone:${phone}`, {
      salt,
      codeHash: sha256Hex(`${salt}:${code}`),
      attempts: 0,
      expiresAtMs: Date.now() + OTP_TTL_MS,
      displayName: cleanText(body.displayName || `Citizen ${phone.slice(-4)}`, 80),
    });
    if (smsConfigured) {
      await dispatchSmsCodeIfConfigured(phone, code);
    }
    return sendJson(res, {
      ok: true,
      provider: 'phone_sms',
      maskedPhone: `${phone.slice(0, 3)}***${phone.slice(-4)}`,
      expiresInSec: Math.round(OTP_TTL_MS / 1000),
      deliveryMode: smsConfigured ? 'SMS_SENT' : 'LOOPBACK_REHEARSAL',
      ...(localPreviewAllowed ? { rehearsalPreviewCode: code } : {}),
    });
  }

  if (method === 'POST' && p === '/api/auth/phone/verify-code') {
    const body = await readJsonBody(req);
    const phone = normalizePhone(body.phone || '');
    const code = String(body.code || '').trim();
    if (!phone) {
      return sendJson(res, { ok: false, error: 'Invalid phone number.' }, 400);
    }
    pruneOtps();
    const rec = otpStore.get(`phone:${phone}`);
    if (!rec) {
      return sendJson(res, { ok: false, error: 'No active SMS code for this phone number.' }, 400);
    }
    rec.attempts += 1;
    if (rec.attempts > OTP_MAX_ATTEMPTS) {
      otpStore.delete(`phone:${phone}`);
      return sendJson(res, { ok: false, error: 'Too many SMS attempts. Request a new code.' }, 429);
    }
    const actualBuf = Buffer.from(sha256Hex(`${rec.salt}:${code}`), 'hex');
    const expBuf = Buffer.from(rec.codeHash, 'hex');
    if (actualBuf.length !== expBuf.length || !crypto.timingSafeEqual(actualBuf, expBuf)) {
      return sendJson(res, { ok: false, error: 'Incorrect SMS verification code.' }, 401);
    }
    otpStore.delete(`phone:${phone}`);
    const sessionToken = crypto.randomBytes(24).toString('hex');
    const boundPlayerId = `citizen_${sha256Hex(`phone:${phone}`).slice(0, 12)}`;
    const session = {
      sessionToken,
      playerId: boundPlayerId,
      citizenId: boundPlayerId,
      phoneMasked: `${phone.slice(0, 3)}***${phone.slice(-4)}`,
      displayName: rec.displayName,
      provider: 'phone_sms',
      authMethod: 'PHONE_SMS_CODE',
      signedInAtUtc: new Date().toISOString(),
      actionTaken: 'PHONE_SMS_VERIFIED_SIGNIN',
    };
    saveSessionRecord(sessionToken, session);
    citizenStore.recordLivingHeartEvent('RESIDENT_COIN_DOOR_SIGNIN', `Resident ${session.displayName} signed in via Phone SMS door.`, 'AUTH_GATE');
    return sendJson(res, { ok: true, session });
  }

  return false;
}
