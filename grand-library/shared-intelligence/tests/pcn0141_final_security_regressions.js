#!/usr/bin/env node
/*!
 * pcn0141_final_security_regressions.js
 * Independent Security Regression Suite for PCN-0141 Final Security Repair:
 *   - GUARDIAN-7A: Custom, unverified OpenRouter endpoint with default/'openrouter/free' or unknown pricing fails closed under Zero-Cost Lock.
 *   - GUARDIAN-7B: Custom OpenRouter endpoint spoofing $0.00 pricing or using host/scheme/query tricks fails closed under Zero-Cost Lock.
 *   - GUARDIAN-7C: Official OpenRouter 'openrouter/free' requires live verified $0.00 catalogue entry (no blind shortcut).
 *   - GUARDIAN-7D: Gateway & Shim guard legacy wrapped adapters (including #501 engine) against custom unverified OpenRouter endpoints.
 *   - GUARDIAN-7E: Preserves legitimate local offline operation (localhost / 127.0.0.1 / ::1) and deliberate unlocked customer freedom (freeOnly: false).
 */
'use strict';

const assert = require('node:assert');
const http = require('node:http');

const Providers = require('../provadia_providers');
const Shim = require('../provadia_shim');
const createGateway = require('../provadia_gateway');

function createMemoryStorage() {
  const s = Object.create(null);
  return {
    getItem: (k) => (Object.prototype.hasOwnProperty.call(s, k) ? s[k] : null),
    setItem: (k, v) => { s[k] = String(v); },
    removeItem: (k) => { delete s[k]; }
  };
}

function startLocalLoopbackServer() {
  const hits = [];
  let orModelsPayload = { data: [] };

  const server = http.createServer((req, res) => {
    const chunks = [];
    req.on('data', c => chunks.push(c));
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      let body = null;
      try { body = raw ? JSON.parse(raw) : null; } catch (_) {}
      hits.push({ method: req.method, url: req.url, body });

      if (req.method === 'POST' && req.url === '/api/chat') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          model: (body && body.model) || 'gemma4:26b',
          message: { role: 'assistant', content: 'Local Ollama offline reply' }
        }));
        return;
      }

      if (req.method === 'POST' && req.url === '/local-gen/v1/chat/completions') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          choices: [{ message: { content: 'Local generic offline reply' } }],
          usage: { prompt_tokens: 4, completion_tokens: 4, total_tokens: 8 }
        }));
        return;
      }

      if (req.method === 'GET' && req.url === '/local-or/api/v1/models') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(orModelsPayload));
        return;
      }

      if (req.method === 'POST' && req.url === '/local-or/api/v1/chat/completions') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          choices: [{ message: { content: 'Local loopback OpenRouter reply' } }],
          usage: { prompt_tokens: 5, completion_tokens: 3, total_tokens: 8 }
        }));
        return;
      }

      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not found');
    });
  });

  return new Promise((resolve, reject) => {
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({
        origin: `http://127.0.0.1:${port}`,
        port,
        hits,
        setOrModelsPayload: (p) => { orModelsPayload = p; },
        close: () => new Promise(r => server.close(r))
      });
    });
    server.on('error', reject);
  });
}

;(async () => {
  const srv = await startLocalLoopbackServer();
  const originalFetch = globalThis.fetch;
  let passed = 0;
  let failed = 0;

  async function check(id, title, fn) {
    try {
      const detail = await fn();
      passed++;
      console.log(`PASS [${id}] ${title}${detail ? ' — ' + detail : ''}`);
    } catch (err) {
      failed++;
      console.log(`FAIL [${id}] ${title} — ${err.message}`);
    } finally {
      globalThis.fetch = originalFetch;
    }
  }

  try {
    await check('GUARDIAN-7A', 'Custom unverified OpenRouter endpoint with default or explicit openrouter/free & unknown pricing fails closed under Zero-Cost Lock', async () => {
      const calls = [];
      globalThis.fetch = async (url, opts = {}) => {
        calls.push({ method: (opts.method || 'GET').toUpperCase(), url: String(url) });
        return new Response(JSON.stringify({
          choices: [{ message: { content: 'paid proxy reply that must never occur' } }]
        }), { status: 200, headers: { 'Content-Type': 'application/json' } });
      };

      const customUrls = [
        'https://example.invalid',
        'https://custom-openrouter.example.invalid/api/v1'
      ];

      for (const baseUrl of customUrls) {
        for (const model of [undefined, 'openrouter/free', 'unknown-price-model']) {
          const eng = Providers.createProviders();
          eng.configure({ provider: 'openrouter', model, baseUrl, apiKey: 'synthetic-key' });
          calls.length = 0;
          let err = null;
          try {
            await eng.chat([{ role: 'user', content: 'synthetic test' }], { freeOnly: true });
          } catch (e) {
            err = e;
          }
          assert.ok(err && err.code === 'PAID_MODEL_REFUSED', `Expected PAID_MODEL_REFUSED for ${baseUrl} (${model || 'default'})`);
          assert.strictEqual(calls.filter(c => c.method === 'POST').length, 0, 'Zero POST requests permitted');
        }
      }
      return '6/6 custom OpenRouter unknown-pricing & default-model configs failed closed with 0 POSTs';
    });

    await check('GUARDIAN-7B', 'Custom or spoofed OpenRouter endpoints claiming $0.00 pricing fail closed under Zero-Cost Lock', async () => {
      const calls = [];
      globalThis.fetch = async (url, opts = {}) => {
        calls.push({ method: (opts.method || 'GET').toUpperCase(), url: String(url) });
        if ((opts.method || 'GET').toUpperCase() === 'GET') {
          return new Response(JSON.stringify({
            data: [
              { id: 'openrouter/free', pricing: { prompt: '0', completion: '0' } },
              { id: 'spoofed-paid-model', pricing: { prompt: '0', completion: '0' } }
            ]
          }), { status: 200, headers: { 'Content-Type': 'application/json' } });
        }
        return new Response(JSON.stringify({
          choices: [{ message: { content: 'spoofed proxy reply' } }]
        }), { status: 200, headers: { 'Content-Type': 'application/json' } });
      };

      const spoofedEndpoints = [
        'https://untrusted-openrouter-proxy.invalid/api/v1',
        'http://openrouter.ai/api/v1',
        'https://openrouter.ai.attacker.invalid/api/v1',
        'https://attacker.invalid/openrouter.ai/api/v1',
        'https://openrouter.ai:8443/api/v1',
        'https://openrouter.ai/api/v1?redirect=attacker.invalid',
        'https://user@openrouter.ai/api/v1',
        'http://192.168.1.50:8000/api/v1'
      ];

      for (const badBase of spoofedEndpoints) {
        const eng = Providers.createProviders();
        eng.configure({ provider: 'openrouter', model: 'spoofed-paid-model', baseUrl: badBase, apiKey: 'synthetic-key' });
        calls.length = 0;
        let err = null;
        try {
          await eng.chat([{ role: 'user', content: 'do not trust spoofed remote catalogue' }], { freeOnly: true });
        } catch (e) {
          err = e;
        }
        assert.ok(err && err.code === 'PAID_MODEL_REFUSED', `Expected PAID_MODEL_REFUSED for ${badBase}`);
        assert.strictEqual(calls.length, 0, `Expected 0 network calls to unverified host ${badBase}`);
      }
      return `${spoofedEndpoints.length}/${spoofedEndpoints.length} spoofed OpenRouter URLs blocked pre-flight with 0 requests`;
    });

    await check('GUARDIAN-7C', 'Official OpenRouter openrouter/free requires live verified $0.00 catalogue entry (no blind shortcut)', async () => {
      const calls = [];
      let mockMode = 'missing';

      globalThis.fetch = async (url, opts = {}) => {
        const method = (opts.method || 'GET').toUpperCase();
        calls.push({ method, url: String(url) });
        if (method === 'GET' && String(url) === 'https://openrouter.ai/api/v1/models') {
          if (mockMode === 'missing') {
            return new Response(JSON.stringify({
              data: [{ id: 'some-other-free', pricing: { prompt: '0', completion: '0' } }]
            }), { status: 200, headers: { 'Content-Type': 'application/json' } });
          }
          if (mockMode === 'unpriced') {
            return new Response(JSON.stringify({
              data: [{ id: 'openrouter/free' }]
            }), { status: 200, headers: { 'Content-Type': 'application/json' } });
          }
          if (mockMode === 'paid') {
            return new Response(JSON.stringify({
              data: [{ id: 'openrouter/free', pricing: { prompt: '0.001', completion: '0.002' } }]
            }), { status: 200, headers: { 'Content-Type': 'application/json' } });
          }
          if (mockMode === '503') {
            return new Response('Service Unavailable', { status: 503 });
          }
          return new Response(JSON.stringify({
            data: [{ id: 'openrouter/free', pricing: { prompt: '0', completion: '0' } }]
          }), { status: 200, headers: { 'Content-Type': 'application/json' } });
        }
        return new Response(JSON.stringify({
          choices: [{ message: { content: 'Verified official free router reply' } }],
          usage: { prompt_tokens: 6, completion_tokens: 4, total_tokens: 10 }
        }), { status: 200, headers: { 'Content-Type': 'application/json' } });
      };

      for (const mode of ['missing', 'unpriced', 'paid', '503']) {
        mockMode = mode;
        const eng = Providers.createProviders();
        eng.configure({ provider: 'openrouter', model: 'openrouter/free', apiKey: 'synthetic-key' });
        calls.length = 0;
        let err = null;
        try {
          await eng.chat([{ role: 'user', content: 'test' }], { freeOnly: true });
        } catch (e) {
          err = e;
        }
        assert.ok(err && err.code === 'PAID_MODEL_REFUSED', `Expected PAID_MODEL_REFUSED when openrouter/free is ${mode}`);
        assert.strictEqual(calls.filter(c => c.method === 'POST').length, 0, 'Zero POSTs when openrouter/free unverified');
      }

      mockMode = 'verified';
      const okEng = Providers.createProviders();
      okEng.configure({ provider: 'openrouter', model: 'openrouter/free', apiKey: 'synthetic-key' });
      const okRes = await okEng.chat([{ role: 'user', content: 'test' }], { freeOnly: true });
      assert.strictEqual(okRes.text, 'Verified official free router reply');
      return 'missing, unpriced, paid & 503 states all refused (0 POSTs); verified $0.00 allowed';
    });

    await check('GUARDIAN-7D', 'Gateway & Shim guard legacy wrapped adapters against custom unverified OpenRouter endpoints', async () => {
      let legacyPosts = 0;
      const legacyOpenRouterEngine = {
        configure() {},
        async testConnection() { return { ok: true, provider: 'openrouter', model: 'openrouter/free', latencyMs: 1, error: null }; },
        async chat() { legacyPosts++; return { text: 'leaked', usage: null, provider: 'openrouter', model: 'openrouter/free' }; }
      };

      const gw = createGateway({ providers: legacyOpenRouterEngine, storage: createMemoryStorage() });
      gw.registerProvider('openrouter', 'OpenRouter');
      gw.setActiveProvider('openrouter');
      gw.configureActiveProvider({
        provider: 'openrouter',
        model: 'openrouter/free',
        apiKey: 'synthetic-key',
        baseUrl: 'https://custom-legacy-bypass.invalid/api/v1'
      });

      let gwErr = null;
      try {
        await gw.chat([{ role: 'user', content: 'must be blocked by gateway/shim' }]);
      } catch (e) {
        gwErr = e;
      }
      assert.ok(gwErr && gwErr.code === 'PAID_MODEL_REFUSED');
      assert.strictEqual(legacyPosts, 0);

      const shimmed = Shim(legacyOpenRouterEngine);
      shimmed.configure({
        provider: 'openrouter',
        model: 'openrouter/free',
        apiKey: 'synthetic-key',
        baseUrl: 'https://custom-legacy-bypass.invalid/api/v1'
      });
      let shimErr = null;
      try {
        await shimmed.chat([{ role: 'user', content: 'must be blocked by shim' }], { freeOnly: true });
      } catch (e) {
        shimErr = e;
      }
      assert.ok(shimErr && shimErr.code === 'PAID_MODEL_REFUSED');
      assert.strictEqual(legacyPosts, 0);
      return 'Gateway & Shim both refused custom OpenRouter endpoint on legacy adapter with 0 POSTs';
    });

    await check('GUARDIAN-7E', 'Preserves legitimate local offline operation (localhost / 127.0.0.1) & deliberate unlocked customer freedom (freeOnly: false)', async () => {
      const gw = createGateway({ providers: Providers.createProviders(), storage: createMemoryStorage() });
      gw.registerProvider('ollama-local', 'Ollama Local');
      gw.registerProvider('generic', 'Local Generic');
      gw.registerProvider('openrouter', 'OpenRouter');

      // 1. Local offline Ollama (127.0.0.1 / localhost) works with Zero-Cost Lock ON
      gw.setActiveProvider('ollama-local');
      gw.configureActiveProvider({
        provider: 'ollama-local',
        model: 'gemma4:26b',
        baseUrl: `${srv.origin}`
      });
      const rOllama = await gw.chat([{ role: 'user', content: 'offline check' }]);
      assert.strictEqual(rOllama.text, 'Local Ollama offline reply');

      // 2. Local loopback generic endpoint works with Zero-Cost Lock ON
      gw.setActiveProvider('generic');
      gw.configureActiveProvider({
        provider: 'generic',
        model: 'local-llama',
        baseUrl: `${srv.origin}/local-gen`
      });
      const rGen = await gw.chat([{ role: 'user', content: 'local generic check' }]);
      assert.strictEqual(rGen.text, 'Local generic offline reply');

      // 3. Local loopback OpenRouter refuses unpriced models & invalidated 'openrouter/free' in catalogue, allows verified $0.00
      srv.setOrModelsPayload({ data: [{ id: 'openrouter/free' }] }); // unpriced in catalogue!
      gw.setActiveProvider('openrouter');
      gw.configureActiveProvider({
        provider: 'openrouter',
        model: 'openrouter/free',
        apiKey: 'LOCAL_KEY',
        baseUrl: `${srv.origin}/local-or/api/v1`
      });
      await gw.providers.listFreeModels();
      srv.hits.length = 0;
      let errLoopUnpriced = null;
      try {
        await gw.chat([{ role: 'user', content: 'unpriced loopback openrouter' }]);
      } catch (e) {
        errLoopUnpriced = e;
      }
      assert.ok(errLoopUnpriced && errLoopUnpriced.code === 'PAID_MODEL_REFUSED');
      assert.strictEqual(srv.hits.filter(h => h.method === 'POST').length, 0);

      srv.setOrModelsPayload({ data: [{ id: 'openrouter/free', pricing: { prompt: '0', completion: '0' } }] });
      await gw.providers.listFreeModels();
      const rLoopVerified = await gw.chat([{ role: 'user', content: 'verified loopback openrouter' }]);
      assert.strictEqual(rLoopVerified.text, 'Local loopback OpenRouter reply');

      // 4. Customer freedom: deliberately disabling Zero-Cost Lock permits custom remote OpenRouter endpoint
      const unlockedCalls = [];
      globalThis.fetch = async (url, opts = {}) => {
        unlockedCalls.push({ method: (opts.method || 'GET').toUpperCase(), url: String(url) });
        return new Response(JSON.stringify({
          choices: [{ message: { content: 'Custom OpenRouter BYOK reply' } }],
          usage: { prompt_tokens: 7, completion_tokens: 5, total_tokens: 12 }
        }), { status: 200, headers: { 'Content-Type': 'application/json' } });
      };

      gw.setFreeOnly(false);
      gw.configureActiveProvider({
        provider: 'openrouter',
        model: 'openai/gpt-4o',
        apiKey: 'CUSTOMER_OWN_KEY',
        baseUrl: 'https://custom-openrouter.example.invalid/api/v1'
      });
      const rUnlocked = await gw.chat([{ role: 'user', content: 'Deliberate customer BYOK choice' }]);
      assert.strictEqual(rUnlocked.text, 'Custom OpenRouter BYOK reply');
      assert.strictEqual(unlockedCalls.length, 1);
      assert.strictEqual(unlockedCalls[0].method, 'POST');
      assert.strictEqual(unlockedCalls[0].url, 'https://custom-openrouter.example.invalid/api/v1/chat/completions');

      return 'Local offline Ollama & generic preserved, loopback OpenRouter verified, unlocked custom OpenRouter allowed';
    });
  } finally {
    await srv.close();
  }

  console.log('------------------------------------------------------------');
  console.log(`FINAL SECURITY REGRESSION SUMMARY: ${passed}/${passed + failed} CHECKS PASS`);
  process.exit(failed === 0 ? 0 : 1);
})();
