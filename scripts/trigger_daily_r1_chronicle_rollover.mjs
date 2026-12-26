#!/usr/bin/env node
// PROVADIA v2.9.0 — Daily Midnight Chronicle Rollover & Brain #3 (:4683 DeepSeek-R1) Daily Synthesis Trigger
// File: /root/provadia-forge/scripts/trigger_daily_r1_chronicle_rollover.mjs
// Invoked daily via provadia-quant-v29-daily-chronicle.timer (0 external APIs, $0.00 spend).
// A PROVADIA Production.

import http from 'node:http';

const req = http.request(
  {
    hostname: '127.0.0.1',
    port: 4572,
    path: '/api/quant/v29/chronicle/internal-rollover',
    method: 'POST',
    timeout: 30_000,
    headers: {
      'Content-Type': 'application/json',
      'X-Internal-Loopback-Rollover': '1',
    },
  },
  (res) => {
    const chunks = [];
    res.on('data', (c) => chunks.push(c));
    res.on('end', () => {
      console.log(`[v29-daily-chronicle-rollover] status=${res.statusCode} body=${Buffer.concat(chunks).toString('utf8').slice(0, 240)}`);
      process.exit(res.statusCode >= 200 && res.statusCode < 300 ? 0 : 1);
    });
  }
);
req.on('error', (err) => {
  console.error('[v29-daily-chronicle-rollover-err]', err.message);
  process.exit(1);
});
req.write('{}');
req.end();
