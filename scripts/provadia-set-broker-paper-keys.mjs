#!/usr/bin/env node
// PROVADIA Sovereign Glass v3.1.0–v3.4.1 — Root Broker Paper Sandbox Vault CLI
// Installed at: /usr/local/bin/provadia-set-broker-paper-keys (chmod 0755)
// Vault File:   /etc/provadia/broker_paper_vault.json (chmod 0600, NEVER committed to git)
//
// Constitutional Sandbox Hard-Fence:
//   - OANDA Practice ONLY: https://api-fxpractice.oanda.com & https://stream-fxpractice.oanda.com
//   - Alpaca Paper ONLY:   https://paper-api.alpaca.markets & https://data.alpaca.markets
//   - Hard-rejects ANY live-money broker endpoint (HTTP 400 / exit 1).
//   - Zero real money risked ($0.00). A PROVADIA Production.

import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';

export const BROKER_PAPER_VAULT_PATH = '/etc/provadia/broker_paper_vault.json';
export const ALLOWED_OANDA_PRACTICE_ORIGINS = Object.freeze([
  'https://api-fxpractice.oanda.com',
  'https://stream-fxpractice.oanda.com',
]);
export const ALLOWED_ALPACA_PAPER_ORIGINS = Object.freeze([
  'https://paper-api.alpaca.markets',
  'https://data.alpaca.markets',
]);

export function validateBrokerPaperEndpointUrl(brokerName, rawUrl) {
  const broker = String(brokerName || '').trim().toUpperCase();
  const urlStr = String(rawUrl || '').trim();
  let parsed;
  try {
    parsed = new URL(urlStr);
  } catch {
    return {
      ok: false,
      httpStatus: 400,
      code: 'ERR_INVALID_BROKER_URL',
      message: `HTTP 400: Malformed broker endpoint URL (${urlStr}).`,
    };
  }
  const origin = parsed.origin.toLowerCase();
  if (broker === 'OANDA') {
    if (!ALLOWED_OANDA_PRACTICE_ORIGINS.includes(origin)) {
      return {
        ok: false,
        httpStatus: 400,
        code: 'ERR_LIVE_MONEY_OANDA_URL_FORBIDDEN',
        rejectedOrigin: origin,
        allowedOrigins: ALLOWED_OANDA_PRACTICE_ORIGINS,
        message:
          'HTTP 400: Live-money OANDA endpoint strictly forbidden! Only https://api-fxpractice.oanda.com and https://stream-fxpractice.oanda.com are permitted.',
      };
    }
    return { ok: true, httpStatus: 200, broker: 'OANDA_PRACTICE', origin };
  }
  if (broker === 'ALPACA') {
    if (!ALLOWED_ALPACA_PAPER_ORIGINS.includes(origin)) {
      return {
        ok: false,
        httpStatus: 400,
        code: 'ERR_LIVE_MONEY_ALPACA_URL_FORBIDDEN',
        rejectedOrigin: origin,
        allowedOrigins: ALLOWED_ALPACA_PAPER_ORIGINS,
        message:
          'HTTP 400: Live-money Alpaca endpoint strictly forbidden! Only https://paper-api.alpaca.markets and https://data.alpaca.markets are permitted.',
      };
    }
    return { ok: true, httpStatus: 200, broker: 'ALPACA_PAPER', origin };
  }
  return {
    ok: false,
    httpStatus: 400,
    code: 'ERR_UNKNOWN_BROKER_SANDBOX',
    message: `HTTP 400: Unsupported broker '${broker}'. Use OANDA or ALPACA paper sandboxes only.`,
  };
}

export function readRedactedBrokerPaperVaultStatus(vaultPath = BROKER_PAPER_VAULT_PATH) {
  let exists = false;
  let modeOctal = null;
  let doc = null;
  try {
    if (fs.existsSync(vaultPath)) {
      exists = true;
      modeOctal = (fs.statSync(vaultPath).mode & 0o777).toString(8).padStart(4, '0');
      doc = JSON.parse(fs.readFileSync(vaultPath, 'utf8'));
    }
  } catch {
    doc = null;
  }
  const oandaReady = Boolean(doc?.oandaPractice?.apiToken && doc?.oandaPractice?.accountId);
  const alpacaReady = Boolean(doc?.alpacaPaper?.apiKeyId && doc?.alpacaPaper?.apiSecret);
  return {
    ok: true,
    vaultPath,
    vaultFileExists: exists,
    vaultModeOctal: modeOctal,
    oandaPractice: {
      restBaseUrl: 'https://api-fxpractice.oanda.com',
      streamBaseUrl: 'https://stream-fxpractice.oanda.com',
      tokenConfiguredByFounder: oandaReady,
      activeMode: oandaReady ? 'OANDA_V20_PRACTICE_ACCOUNT_LIVE' : 'ZERO_KEY_OANDA_ALIGNED_LOCAL_PAPER_ACTIVE',
      liveMoneyUrlBlockedHttp400: true,
    },
    alpacaPaper: {
      tradingBaseUrl: 'https://paper-api.alpaca.markets',
      marketDataBaseUrl: 'https://data.alpaca.markets',
      keysConfiguredByFounder: alpacaReady,
      activeMode: alpacaReady ? 'ALPACA_V2_PAPER_ACCOUNT_LIVE' : 'ZERO_KEY_PUBLIC_QUOTE_LOCAL_PAPER_ACTIVE',
      liveMoneyUrlBlockedHttp400: true,
    },
    signAllowed: false,
    realMoneyRiskedUsd: 0,
    credit: 'A PROVADIA Production.',
  };
}

function ensureInitialchmod600Stub(vaultPath = BROKER_PAPER_VAULT_PATH) {
  const dir = path.dirname(vaultPath);
  fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(vaultPath)) {
    const initial = {
      schema: 'PROVADIA_BROKER_PAPER_SANDBOX_VAULT_V34',
      updatedAtUtc: new Date().toISOString(),
      oandaPractice: {
        restBaseUrl: 'https://api-fxpractice.oanda.com',
        streamBaseUrl: 'https://stream-fxpractice.oanda.com',
        accountId: '',
        apiToken: '',
      },
      alpacaPaper: {
        tradingBaseUrl: 'https://paper-api.alpaca.markets',
        marketDataBaseUrl: 'https://data.alpaca.markets',
        apiKeyId: '',
        apiSecret: '',
      },
    };
    fs.writeFileSync(vaultPath, JSON.stringify(initial, null, 2) + '\n', { mode: 0o600 });
  }
  fs.chmodSync(vaultPath, 0o600);
}

async function runCliMain() {
  const args = process.argv.slice(2);
  ensureInitialchmod600Stub();

  if (args.includes('--status')) {
    console.log(JSON.stringify(readRedactedBrokerPaperVaultStatus(), null, 2));
    return;
  }

  const valIdx = args.indexOf('--validate-url');
  if (valIdx >= 0) {
    const broker = args[valIdx + 1] || 'OANDA';
    const url = args[valIdx + 2] || '';
    const check = validateBrokerPaperEndpointUrl(broker, url);
    console.log(JSON.stringify(check));
    process.exit(check.ok ? 0 : 1);
  }

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  try {
    console.log('=== PROVADIA Broker Paper Sandbox Key Vault (/etc/provadia/broker_paper_vault.json chmod 0600) ===');
    console.log('Hard-Locked to OANDA fxTrade Practice (api-fxpractice.oanda.com) & Alpaca Paper (paper-api.alpaca.markets).');
    const oandaUrl =
      (await rl.question('OANDA Practice Base URL [https://api-fxpractice.oanda.com]: ')).trim() ||
      'https://api-fxpractice.oanda.com';
    const vOanda = validateBrokerPaperEndpointUrl('OANDA', oandaUrl);
    if (!vOanda.ok) {
      console.error(vOanda.message);
      process.exit(1);
    }
    const oandaAcc = (await rl.question('OANDA Practice Account ID (leave blank to keep current/zero-key fallback): ')).trim();
    const oandaTok = (await rl.question('OANDA Practice v20 Bearer Token (leave blank to keep current/zero-key fallback): ')).trim();

    const alpacaUrl =
      (await rl.question('Alpaca Paper Base URL [https://paper-api.alpaca.markets]: ')).trim() ||
      'https://paper-api.alpaca.markets';
    const vAlpaca = validateBrokerPaperEndpointUrl('ALPACA', alpacaUrl);
    if (!vAlpaca.ok) {
      console.error(vAlpaca.message);
      process.exit(1);
    }
    const alpacaKey = (await rl.question('Alpaca Paper API Key ID (leave blank to keep current/zero-key fallback): ')).trim();
    const alpacaSec = (await rl.question('Alpaca Paper API Secret (leave blank to keep current/zero-key fallback): ')).trim();

    const cur = JSON.parse(fs.readFileSync(BROKER_PAPER_VAULT_PATH, 'utf8'));
    cur.updatedAtUtc = new Date().toISOString();
    cur.oandaPractice.restBaseUrl = vOanda.origin;
    if (oandaAcc) cur.oandaPractice.accountId = oandaAcc;
    if (oandaTok) cur.oandaPractice.apiToken = oandaTok;
    cur.alpacaPaper.tradingBaseUrl = vAlpaca.origin;
    if (alpacaKey) cur.alpacaPaper.apiKeyId = alpacaKey;
    if (alpacaSec) cur.alpacaPaper.apiSecret = alpacaSec;

    fs.writeFileSync(BROKER_PAPER_VAULT_PATH, JSON.stringify(cur, null, 2) + '\n', { mode: 0o600 });
    fs.chmodSync(BROKER_PAPER_VAULT_PATH, 0o600);
    console.log(JSON.stringify(readRedactedBrokerPaperVaultStatus(), null, 2));
  } finally {
    rl.close();
  }
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('provadia-set-broker-paper-keys')) {
  runCliMain().catch((err) => {
    console.error('[provadia-set-broker-paper-keys]', err?.message || err);
    process.exit(1);
  });
}
