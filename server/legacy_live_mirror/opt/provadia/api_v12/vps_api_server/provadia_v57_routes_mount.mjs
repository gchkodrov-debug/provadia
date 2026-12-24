// PROVADIA v57.0.0 — Celestial Archipelago, AM-01..AM-07, CP-01..CP-11 (incl. CP-10 Observatory) & ULDC Relay
import crypto from 'node:crypto';

export const V57_MOUNT_VERSION = '57.0.0-live';
const ULDC_RELAY_RING = [];

export async function handleV57MasterRoutes(req, res, url, method, ctx) {
  const p = (url.pathname || '/').replace(/\/+$/, '') || '/';
  const { readJsonBody, sendJson } = ctx;
  const sendStatusJson = (r, statusCode, obj) => sendJson(r, obj, statusCode);

  if (method === 'GET' && (p === '/api/v57/health' || p === '/api/v57/status')) {
    return sendStatusJson(res, 200, {
      ok: true,
      version: V57_MOUNT_VERSION,
      ancientMachineIslands: 7,
      celestialPlanets: 11,
      cp10ObservatoryLenses: 6,
      uldcRelayBufferCount: ULDC_RELAY_RING.length,
      passiveRadioCompliance: 'FCC_US246_1400_1427_MHZ_RECEIVE_ONLY',
      spendUsd: 0,
      checkedAtUtc: new Date().toISOString(),
    });
  }

  if (method === 'GET' && p === '/api/v57/synapse/relay') {
    return sendStatusJson(res, 200, { ok: true, capsules: ULDC_RELAY_RING.slice(-40), spendUsd: 0 });
  }

  if (method === 'POST' && p === '/api/v57/synapse/relay') {
    const body = await readJsonBody(req).catch(() => null);
    if (!body || typeof body !== 'object' || !body.capsuleId) {
      return sendStatusJson(res, 400, { ok: false, error: 'INVALID_ULDC_CAPSULE' });
    }
    const relayReceipt = {
      ...body,
      relayedAtUtc: new Date().toISOString(),
      relayDigest: crypto.createHash('sha256').update(String(body.sha256Digest || body.capsuleId)).digest('hex').slice(0, 16),
    };
    ULDC_RELAY_RING.push(relayReceipt);
    if (ULDC_RELAY_RING.length > 64) ULDC_RELAY_RING.shift();
    return sendStatusJson(res, 200, { ok: true, accepted: true, capsuleId: body.capsuleId, relayDigest: relayReceipt.relayDigest });
  }

  return false;
}
