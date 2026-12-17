/**
 * PROVADIA v51.0.0-LIVE — PILLAR 5a: SGLANG DETERMINISTIC SCHEMA GUARD (Browser ESM)
 * Rejects malformed JSON or out-of-schema payloads before any agent or UI component renders.
 */

export const SGLANG_SCHEMAS_V51 = Object.freeze({
  agent_response: {
    type: 'object',
    required: ['agentId', 'reply', 'confidence', 'actions', 'spendUsd'],
    properties: {
      agentId: { type: 'string', minLength: 1, maxLength: 64 },
      reply: { type: 'string', minLength: 1, maxLength: 2000 },
      confidence: { type: 'number', min: 0, max: 1 },
      actions: { type: 'array', itemType: 'string' },
      spendUsd: { type: 'number', min: 0, max: 0 },
    },
  },
  support_reply: {
    type: 'object',
    required: ['channel', 'language', 'reply', 'escalated'],
    properties: {
      channel: { type: 'string', minLength: 1, maxLength: 48 },
      language: { type: 'string', minLength: 2, maxLength: 8 },
      reply: { type: 'string', minLength: 1, maxLength: 2000 },
      escalated: { type: 'boolean' },
    },
  },
});

export function validateSglangSchema(input, schemaName = 'agent_response') {
  const schema = SGLANG_SCHEMAS_V51[schemaName] || SGLANG_SCHEMAS_V51.agent_response;
  let obj = input;
  if (typeof input === 'string') {
    try { obj = JSON.parse(input); } catch {
      return { ok: false, code: 'ERR_SGLANG_MALFORMED_JSON', schemaName, errors: ['Malformed JSON string'] };
    }
  }
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    return { ok: false, code: 'ERR_SGLANG_NOT_OBJECT', schemaName, errors: ['Expected JSON object'] };
  }
  const errors = [];
  for (const k of schema.required || []) {
    if (!Object.prototype.hasOwnProperty.call(obj, k) || obj[k] === undefined || obj[k] === null) {
      errors.push(`Missing required field: ${k}`);
    }
  }
  for (const [k, rule] of Object.entries(schema.properties || {})) {
    if (!Object.prototype.hasOwnProperty.call(obj, k)) continue;
    const v = obj[k];
    if (rule.type === 'array') {
      if (!Array.isArray(v)) errors.push(`${k}: expected array`);
      else if (rule.itemType && v.some((x) => typeof x !== rule.itemType)) errors.push(`${k}: array items must be ${rule.itemType}`);
    } else if (typeof v !== rule.type) {
      errors.push(`${k}: expected ${rule.type}, got ${typeof v}`);
    } else if (rule.type === 'number') {
      if (!Number.isFinite(v) || (rule.min !== undefined && v < rule.min) || (rule.max !== undefined && v > rule.max)) {
        errors.push(`${k}: numeric range violation`);
      }
    } else if (rule.type === 'string') {
      if ((rule.minLength && v.length < rule.minLength) || (rule.maxLength && v.length > rule.maxLength)) {
        errors.push(`${k}: string length violation`);
      }
    }
  }
  return {
    ok: errors.length === 0,
    code: errors.length ? 'ERR_SGLANG_SCHEMA_VIOLATION' : 'VALID_SGLANG_SCHEMA',
    schemaName,
    errors,
    validatedPayload: errors.length === 0 ? obj : null,
  };
}

if (typeof window !== 'undefined') {
  window.PROVADIA_SGLANG_GUARD_V51 = { SGLANG_SCHEMAS_V51, validateSglangSchema };
}
