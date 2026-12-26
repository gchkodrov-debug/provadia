#!/usr/bin/env node
// PROVADIA Sovereign Glass v2.9.4 — 1-Command Direct Google Calendar v3 OAuth Connector
// Installed at: /usr/local/bin/provadia-connect-google-calendar (chmod 700, root-only)
// Source: /root/provadia-forge/scripts/provadia_connect_google_calendar_cli.mjs
//
// Usage on Hostinger VPS via private SSH:
//   provadia-connect-google-calendar --status
//   provadia-connect-google-calendar --client-id <GOOGLE_CLIENT_ID> --client-secret <GOOGLE_CLIENT_SECRET>
//
// Stores granted Calendar v3 scope token strictly in /etc/provadia/google_calendar_oauth.json (chmod 600, outside Git).
// Until run, Sovereign Glass honestly reports:
//   calendarApiScopeStatus: "DRIVE_SCOPE_ACTIVE_ICS_LIVE_READY_FOR_1CMD_CALENDAR_OAUTH"
// and serves the live Boss-HMAC-protected RFC-5545 feed at /api/quant/v29/private-audit-calendar.ics.
// A PROVADIA Production.

import fs from 'node:fs';
import https from 'node:https';
import path from 'node:path';
import {
  CALENDAR_OAUTH_TOKEN_PATH,
  DEFAULT_ICS_FILE_PATH,
  detectHonestGoogleCalendarScopeStatus,
} from '../server/quant_v29/google_workspace_and_macro_bridge.mjs';

function postFormHttps(urlStr, formParams) {
  return new Promise((resolve, reject) => {
    const u = new URL(urlStr);
    const body = new URLSearchParams(formParams).toString();
    const req = https.request(
      {
        hostname: u.hostname,
        path: u.pathname + u.search,
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Content-Length': Buffer.byteLength(body),
        },
        timeout: 15_000,
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, json: JSON.parse(Buffer.concat(chunks).toString('utf8')) });
          } catch (err) {
            reject(err);
          }
        });
      }
    );
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--status') || args.length === 0) {
    const st = detectHonestGoogleCalendarScopeStatus();
    console.log(
      JSON.stringify(
        {
          ok: true,
          ...st,
          tokenVaultPath: CALENDAR_OAUTH_TOKEN_PATH,
          localRfc5545IcsPath: DEFAULT_ICS_FILE_PATH,
          localRfc5545IcsExists: fs.existsSync(DEFAULT_ICS_FILE_PATH),
          note:
            'Pass --client-id <ID> --client-secret <SECRET> to run Google OAuth 2.0 Device-Code flow for calendar.events scope, or subscribe Google Calendar directly to the Boss-HMAC-protected /api/quant/v29/private-audit-calendar.ics feed.',
        },
        null,
        2
      )
    );
    return;
  }

  const getArg = (flag) => {
    const i = args.indexOf(flag);
    return i >= 0 && args[i + 1] ? args[i + 1] : '';
  };
  const clientId = getArg('--client-id');
  const clientSecret = getArg('--client-secret');
  if (!clientId || !clientSecret) {
    console.error('Usage: provadia-connect-google-calendar --status | --client-id <ID> --client-secret <SECRET>');
    process.exit(2);
  }

  const devRes = await postFormHttps('https://oauth2.googleapis.com/device/code', {
    client_id: clientId,
    scope: 'https://www.googleapis.com/auth/calendar.events',
  });
  if (devRes.status !== 200 || !devRes.json.device_code) {
    console.error('Google Device-Code initiation failed:', JSON.stringify(devRes.json));
    process.exit(1);
  }

  console.log('\n=== PROVADIA GOOGLE CALENDAR V3 1-COMMAND AUTHORIZATION ===');
  console.log(`1. Open: ${devRes.json.verification_url}`);
  console.log(`2. Enter code: ${devRes.json.user_code}`);
  console.log('Waiting for browser approval...\n');

  const intervalMs = Math.max(5, Number(devRes.json.interval || 5)) * 1000;
  const deadline = Date.now() + Number(devRes.json.expires_in || 600) * 1000;

  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, intervalMs));
    const tokRes = await postFormHttps('https://oauth2.googleapis.com/token', {
      client_id: clientId,
      client_secret: clientSecret,
      device_code: devRes.json.device_code,
      grant_type: 'urn:ietf:params:oauth:grant-type:device_code',
    });
    if (tokRes.status === 200 && tokRes.json.access_token) {
      fs.mkdirSync(path.dirname(CALENDAR_OAUTH_TOKEN_PATH), { recursive: true, mode: 0o700 });
      fs.writeFileSync(
        CALENDAR_OAUTH_TOKEN_PATH,
        JSON.stringify(
          {
            scope: tokRes.json.scope || 'https://www.googleapis.com/auth/calendar.events',
            token_type: tokRes.json.token_type,
            refresh_token: tokRes.json.refresh_token || null,
            access_token: tokRes.json.access_token,
            savedAtUtc: new Date().toISOString(),
          },
          null,
          2
        ),
        { mode: 0o600 }
      );
      fs.chmodSync(CALENDAR_OAUTH_TOKEN_PATH, 0o600);
      console.log('SUCCESS: Google Calendar v3 scope active and sealed in /etc/provadia/google_calendar_oauth.json (chmod 600).');
      return;
    }
    if (tokRes.json?.error && tokRes.json.error !== 'authorization_pending' && tokRes.json.error !== 'slow_down') {
      console.error('OAuth error:', tokRes.json.error);
      process.exit(1);
    }
  }
  console.error('Timed out waiting for Device-Code approval.');
  process.exit(1);
}

main().catch((err) => {
  console.error('[provadia-connect-google-calendar]', err?.message || err);
  process.exit(1);
});
