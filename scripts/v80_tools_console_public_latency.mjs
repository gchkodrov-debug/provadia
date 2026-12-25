#!/usr/bin/env node
// PROVADIA v80 — measures the live tool console path against the PUBLIC api host (read-only GET schema + POST execute).
// For each sample SKU: GET /api/all-softwares/schema/<sku>, then POST /api/all-softwares/execute with exampleInputs[0],
// 5 runs; records client round-trip and server executionElapsedMs. Usage: node scripts/v80_tools_console_public_latency.mjs [outJson]
// A PROVADIA Production.
import fs from 'node:fs';
const OUT = process.argv[2] || '/tmp/v80_tools_console_public_latency.json';
const API = 'https://api.provadiacoin.com';
const SKUS = ['HY-01', 'SW-222', 'SW-228', 'AP-01', '#97', 'HA-E01', 'SW-334', 'SW-335', 'SW-336'];
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : null; };
const rows = [];
for (const sku of SKUS) {
  const t0 = performance.now();
  const sr = await fetch(`${API}/api/all-softwares/schema/${encodeURIComponent(sku)}`, { headers: { Origin: 'https://provadiacoin.com' } });
  const schema = await sr.json().catch(() => null);
  const row = { sku, schemaHttp: sr.status, schemaMs: +(performance.now() - t0).toFixed(1), schemaAcao: sr.headers.get('access-control-allow-origin'), requiredInputs: (schema?.inputSchema || []).map((f) => f.k), runs: [] };
  const input = schema?.exampleInputs?.[0] || {};
  for (let i = 0; i < 5; i++) {
    const t1 = performance.now();
    const r = await fetch(`${API}/api/all-softwares/execute`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://provadiacoin.com' }, body: JSON.stringify({ sku, input }) });
    const j = await r.json().catch(() => null);
    row.runs.push({ http: r.status, ok: !!j?.ok, roundTripMs: +(performance.now() - t1).toFixed(1), serverExecutionMs: j?.executionElapsedMs ?? null, domainAlgorithm: j?.deterministicOutput?.domainAlgorithm || null, receipt: (j?.receiptSha256 || '').slice(0, 16) });
  }
  row.allOk = row.runs.every((x) => x.ok);
  row.medianRoundTripMs = med(row.runs.map((x) => x.roundTripMs));
  row.medianServerExecutionMs = med(row.runs.map((x) => x.serverExecutionMs).filter((x) => x != null));
  row.serverUnder50ms = row.medianServerExecutionMs != null && row.medianServerExecutionMs < 50;
  rows.push(row);
}
const out = { generatedAtUtc: new Date().toISOString(), api: API, note: 'measured from the VPS itself through nginx (public TLS hostname); browser round-trips from other networks add their own RTT', rows };
fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
console.log(JSON.stringify(rows.map((r) => ({ sku: r.sku, schemaHttp: r.schemaHttp, allOk: r.allOk, medRT: r.medianRoundTripMs, medServer: r.medianServerExecutionMs, under50: r.serverUnder50ms })), null, 0));
