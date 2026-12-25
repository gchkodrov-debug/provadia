// Local static server for World B testing: serves repo root, /__h/ -> scratch harness dir, proxies /api/* -> hotbus :4575
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const ROOT = '/root/provadia-forge';
const H = path.dirname(new URL(import.meta.url).pathname);
const PORT = Number(process.argv[2] || 8931);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp4': 'video/mp4', '.css': 'text/css', '.wasm': 'application/wasm', '.svg': 'image/svg+xml' };
http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname.startsWith('/api/')) {
    const port = u.pathname.startsWith('/api/all-softwares') ? 4575 : (u.pathname.startsWith('/api/checkout') ? 4578 : 4572);
    const pr = http.request({ host: '127.0.0.1', port, path: req.url, method: req.method, headers: { ...req.headers, host: '127.0.0.1' } }, (r) => { res.writeHead(r.statusCode, r.headers); r.pipe(res); });
    pr.on('error', () => { res.writeHead(502); res.end('{}'); });
    req.pipe(pr); return;
  }
  let p = u.pathname.startsWith('/__h/') ? path.join(H, u.pathname.slice(5)) : path.join(ROOT, decodeURIComponent(u.pathname));
  if (p.endsWith('/')) p += 'index.html';
  fs.stat(p, (e, st) => {
    if (e || !st.isFile()) { res.writeHead(404); res.end('nf'); return; }
    res.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' });
    fs.createReadStream(p).pipe(res);
  });
}).listen(PORT, () => console.log('serving on', PORT));
