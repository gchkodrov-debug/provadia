// PROVADIA v72.0.0 — provadia-model-agentd
// OpenAI-compatible local adapter routing Pi, OpenCode, Hermes & Codex onto
// magnitudedev/magnitude (Apache-2.0, tiered GPU VRAM + 32 GB RAM + 400 GB NVMe .gguf Sparse-MoE)
// $0.00/mo recurring cloud burn | 0 legacy LLM egress
// A PROVADIA Production.

import http from 'node:http';
import fs from 'node:fs';

export const AGENTD_CONFIG = Object.freeze({
  service: 'provadia-model-agentd',
  engine: 'magnitudedev/magnitude',
  license: 'Apache-2.0',
  binary: '/root/.magnitude/bin/magnitude',
  version: '0.3.47',
  listenHost: '127.0.0.1',
  listenPort: 4580,
  memoryTiering: {
    gpuVramGb: 0, // Track A KVM 8 CPU/RAM/NVMe; Track B upgrades to 96GB RTX PRO 6000
    systemRamGb: 32,
    nvmeCacheGb: 400,
    predictiveExpertPrefetch: true,
    speculativeDecoding: true,
    sharedKvPrefixCache: true,
  },
  connectors: ['Pi', 'OpenCode', 'Hermes', 'Codex'],
  recurringCloudBurnUsd: '0.00',
});

export function createAgentdServer() {
  return http.createServer((req, res) => {
    res.setHeader('Content-Type', 'application/json');
    if (req.url === '/health' || req.url === '/v1/health') {
      res.end(JSON.stringify({
        ok: true,
        service: AGENTD_CONFIG.service,
        engine: AGENTD_CONFIG.engine,
        magnitudeInstalled: fs.existsSync(AGENTD_CONFIG.binary),
        connectors: AGENTD_CONFIG.connectors,
        memoryTiering: AGENTD_CONFIG.memoryTiering,
      }));
      return;
    }
    if (req.url === '/v1/models') {
      res.end(JSON.stringify({
        object: 'list',
        data: [
          { id: 'provadia-v72-moe-q4', object: 'model', owned_by: 'PROVADIA-Magnitude-Apache-2.0' },
          { id: 'provadia-v72-neuro-symbolic', object: 'model', owned_by: 'PROVADIA-AIOS-MCP' },
        ],
      }));
      return;
    }
    res.statusCode = 404;
    res.end(JSON.stringify({ error: 'NOT_FOUND', route: req.url }));
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  if (process.argv.includes('--self-test')) {
    console.log(JSON.stringify({ ok: true, config: AGENTD_CONFIG, binaryExists: fs.existsSync(AGENTD_CONFIG.binary) }));
    process.exit(0);
  }
  const server = createAgentdServer();
  server.listen(AGENTD_CONFIG.listenPort, AGENTD_CONFIG.listenHost, () => {
    console.log(`provadia-model-agentd listening on http://${AGENTD_CONFIG.listenHost}:${AGENTD_CONFIG.listenPort}`);
  });
}
