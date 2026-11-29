'use strict';
/*
 * demo-server.js — serves the demo instrument page STATICALLY, as its own
 * process, completely independent of the Heart service process.
 *
 * This independence is acceptance-relevant (spec §8 T11 + critic finding
 * N4): the instrument SHELL must remain reachable while the Heart service
 * is stopped, so the page can show its honest OFFLINE state (with the last
 * verified seq) instead of simply failing to load. The shell being served
 * by a different process than the Heart is what makes that true by
 * construction rather than by assumption.
 *
 * Binds 127.0.0.1 only. DEMO_PORT default 8793.
 */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const PORT = Number(process.env.DEMO_PORT || 8793);
const PAGE = path.join(__dirname, 'index.html');

http.createServer((req, res) => {
  if (req.method === 'GET' && (req.url === '/' || req.url === '/index.html')) {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(fs.readFileSync(PAGE));
    return;
  }
  res.writeHead(404, { 'content-type': 'text/plain' });
  res.end('not found');
}).listen(PORT, '127.0.0.1', () => {
  console.log(`demo shell (static, independent of the Heart service) on http://127.0.0.1:${PORT}`);
});
