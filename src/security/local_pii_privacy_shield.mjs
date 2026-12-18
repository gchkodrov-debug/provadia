/**
 * PROVADIA v52.0.0-LIVE — CLEAN-ROOM BREAKTHROUGH #4 (Browser/Node ESM)
 * DEFAULT-ON ON-DEVICE PII "PRIVACY SHIELD" REDACTOR ACROSS ALL 60 BLADES
 * Replaces SSNs, IBANs, credit cards, ABA routing numbers, emails & phones locally
 * with ephemeral session tokens before any optional BYOK call, and re-hydrates locally.
 */

const PII_PATTERNS = [
  { kind: 'PII_SSN', regex: /\b\d{3}-\d{2}-\d{4}\b/g },
  { kind: 'PII_IBAN', regex: /\b[A-Z]{2}\d{2}[A-Z0-9]{11,30}\b/g },
  { kind: 'PII_ROUTING', regex: /\b(?:ABA|ROUTING)[:#\s-]*\d{9}\b/gi },
  { kind: 'PII_CARD', regex: /\b(?:\d{4}[-\s]?){3}\d{4}\b/g },
  { kind: 'CLIENT_EMAIL', regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g },
  { kind: 'PII_PHONE', regex: /\b(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}\b/g },
];

export class LocalPiiPrivacyShieldV52 {
  constructor() {
    this.enabledByDefault = true;
    this.lastRedactedCount = 0;
  }

  redactSensitivePii(inputText) {
    let redactedText = String(inputText || '');
    const tokenMap = Object.create(null);
    const seq = Object.create(null);
    let redactedCount = 0;

    if (!this.enabledByDefault) {
      return { redactedText, tokenMap, redactedCount: 0, shieldActive: false };
    }

    for (const rule of PII_PATTERNS) {
      redactedText = redactedText.replace(rule.regex, (raw) => {
        seq[rule.kind] = (seq[rule.kind] || 0) + 1;
        const tok = `[${rule.kind}_${seq[rule.kind]}]`;
        tokenMap[tok] = raw;
        redactedCount += 1;
        return tok;
      });
    }
    this.lastRedactedCount = redactedCount;
    return {
      redactedText,
      tokenMap,
      redactedCount,
      shieldActive: true,
    };
  }

  rehydrateSensitivePii(responseText, tokenMap) {
    let out = String(responseText || '');
    if (!tokenMap) return out;
    for (const [tok, raw] of Object.entries(tokenMap)) {
      out = out.split(tok).join(raw);
    }
    return out;
  }
}

export const piiPrivacyShieldV52 = new LocalPiiPrivacyShieldV52();
