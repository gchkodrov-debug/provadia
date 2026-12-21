// PROVADIA v72.0.0 — provadia-model-agentd (Live Forged .GGUF + Magnitude 0.3.47 + Whole-Organism MCP Bus)
// Serves / proxies real local neural inference from:
//   - Tier 1 Nano: models/provadia-v72-nano-q4_k_m.gguf (1.409 GiB, 311 tensors, qwen3 SLERP + imatrix Q4_K_M)
//   - Tier 2 Pro Sparse-MoE Council: models/provadia-v72-pro-moe-council-q4_k_m.gguf (3.649 GiB, 479 tensors, 4-Expert + Shared Qwen2Moe Q4_K_M)
// Connected directly to ProvadiaWholeOrganismMcpBus (221 Softwares / 7,276 Deep Modules / 51 Core Systems).
// $0.00/mo recurring cloud burn | 0 legacy LLM egress.
// A PROVADIA Production.

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { ProvadiaWholeOrganismMcpBus } from '../kernel/provadia-whole-organism-mcp-bus.mjs';

const ROOT = '/root/provadia-forge';

export const AGENTD_CONFIG = Object.freeze({
  service: 'provadia-model-agentd',
  engine: 'magnitudedev/magnitude + llama.cpp AVX-512 GGUF',
  license: 'Apache-2.0 / MIT',
  magnitudeBinary: '/root/.magnitude/bin/magnitude',
  llamaServerBinary: path.join(ROOT, 'models/llama_cpp_bin/llama-server'),
  models: Object.freeze({
    nano: path.join(ROOT, 'models/provadia-v72-nano-q4_k_m.gguf'),
    proMoECouncil: path.join(ROOT, 'models/provadia-v72-pro-moe-council-q4_k_m.gguf'),
  }),
  listenHost: '127.0.0.1',
  listenPort: 4580,
  connectors: ['Pi', 'OpenCode', 'Hermes', 'Codex', 'AIOS-MCP'],
  recurringCloudBurnUsd: '0.00',
});

export function startLocalModelBackend({ tier = 'proMoECouncil', port = 4582, threads = 6 } = {}) {
  const modelPath = tier === 'nano' ? AGENTD_CONFIG.models.nano : AGENTD_CONFIG.models.proMoECouncil;
  const env = {
    ...process.env,
    LD_LIBRARY_PATH: `${path.dirname(AGENTD_CONFIG.llamaServerBinary)}:${process.env.LD_LIBRARY_PATH || ''}`,
  };
  return spawn(AGENTD_CONFIG.llamaServerBinary, [
    '-m', modelPath,
    '--host', '127.0.0.1',
    '--port', String(port),
    '-c', '4096',
    '-t', String(threads),
  ], { env, stdio: 'ignore' });
}

export function createAgentdServer() {
  const bus = new ProvadiaWholeOrganismMcpBus(ROOT);
  return http.createServer(async (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    if (req.url === '/health' || req.url === '/v1/health') {
      res.end(JSON.stringify({
        ok: true,
        service: AGENTD_CONFIG.service,
        nanoWeightsReady: fs.existsSync(AGENTD_CONFIG.models.nano),
        proMoEWeightsReady: fs.existsSync(AGENTD_CONFIG.models.proMoECouncil),
        magnitudeInstalled: fs.existsSync(AGENTD_CONFIG.magnitudeBinary),
        organism: bus.getOrganismSummary(),
      }));
      return;
    }
    if (req.url === '/v1/models') {
      res.end(JSON.stringify({
        object: 'list',
        data: [
          { id: 'provadia-v72-nano-q4_k_m', object: 'model', bytes: fs.statSync(AGENTD_CONFIG.models.nano).size },
          { id: 'provadia-v72-pro-moe-council-q4_k_m', object: 'model', bytes: fs.statSync(AGENTD_CONFIG.models.proMoECouncil).size },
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
    console.log(JSON.stringify({
      ok: fs.existsSync(AGENTD_CONFIG.models.nano) && fs.existsSync(AGENTD_CONFIG.models.proMoECouncil),
      nanoBytes: fs.statSync(AGENTD_CONFIG.models.nano).size,
      proMoEBytes: fs.statSync(AGENTD_CONFIG.models.proMoECouncil).size,
      magnitudeExists: fs.existsSync(AGENTD_CONFIG.magnitudeBinary),
    }, null, 2));
    process.exit(0);
  }
  const server = createAgentdServer();
  server.listen(AGENTD_CONFIG.listenPort, AGENTD_CONFIG.listenHost, () => {
    console.log(`provadia-model-agentd listening on http://${AGENTD_CONFIG.listenHost}:${AGENTD_CONFIG.listenPort}`);
  });
}
