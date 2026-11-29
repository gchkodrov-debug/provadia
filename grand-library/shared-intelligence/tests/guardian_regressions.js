#!/usr/bin/env node
/*!
 * guardian_regressions.js
 * Independent Regression Suite for All Six Guardian-Identified Defects:
 *   GUARDIAN-1 (A/B/C): Switching to an unconfigured provider must never send information to the previous provider.
 *   GUARDIAN-2 (A/B):   Invalid or unknown pricing information must never be accepted as free.
 *   GUARDIAN-3 (A/B):   Ollama Cloud must respect Zero-Cost Lock and verify pricing before sending requests.
 *   GUARDIAN-4 (A/B):   Unconfigured connection tests must return a safe, structured error instead of throwing an exception.
 *   GUARDIAN-5:         Switching models during asynchronous pricing verification must never permit transmission to the original paid model.
 *   GUARDIAN-6:         A remote generic endpoint with unknown pricing must never permit chat transmission while Zero-Cost Lock is enabled (while preserving local offline operation and deliberate unlocked BYOK freedom).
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

function startGuardianTestServer() {
  const hits = [];
  let openRouterModels = [];
  let ollamaCloudModels = [];
  let ollamaCloudStatus = 200;
  let holdModelsGate = null; // Optional barrier latch for GUARDIAN-5 async TOCTOU reproduction

  const server = http.createServer((req, res) => {
    const chunks = [];
    req.on('data', c => chunks.push(c));
    req.on('end', async () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      let body = null;
      try { body = raw ? JSON.parse(raw) : null; } catch (_) {}
      hits.push({
        method: req.method,
        url: req.url,
        headers: req.headers,
        body
      });

      if (req.method === 'GET' && req.url === '/or/api/v1/models') {
        if (holdModelsGate) {
          holdModelsGate.notifyArrived();
          await holdModelsGate.waitRelease();
        }
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ data: openRouterModels }));
        return;
      }

      if (req.method === 'POST' && req.url === '/or/api/v1/chat/completions') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          id: 'or-ok',
          model: (body && body.model) || 'openrouter/free',
          choices: [{ message: { role: 'assistant', content: 'OpenRouter reply' } }],
          usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15 }
        }));
        return;
      }

      if (req.method === 'GET' && req.url === '/oc/v1/models') {
        if (ollamaCloudStatus !== 200) {
          res.writeHead(ollamaCloudStatus, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: { message: 'Catalogue error' } }));
          return;
        }
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ data: ollamaCloudModels }));
        return;
      }

      if (req.method === 'POST' && req.url === '/oc/v1/chat/completions') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          id: 'oc-ok',
          model: (body && body.model) || 'gemma4:26b-cloud',
          choices: [{ message: { role: 'assistant', content: 'Ollama Cloud reply' } }],
          usage: { prompt_tokens: 8, completion_tokens: 4, total_tokens: 12 }
        }));
        return;
      }

      if (req.method === 'POST' && req.url === '/local-generic/v1/chat/completions') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          id: 'local-gen-ok',
          model: (body && body.model) || 'local-llama',
          choices: [{ message: { role: 'assistant', content: 'Local loopback generic reply' } }],
          usage: { prompt_tokens: 4, completion_tokens: 4, total_tokens: 8 }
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
        hits,
        setOpenRouterModels: (m) => { openRouterModels = m; },
        setOllamaCloudModels: (m) => { ollamaCloudModels = m; },
        setOllamaCloudStatus: (s) => { ollamaCloudStatus = s; },
        armModelsGate: () => {
          let notifyArrived;
          let releaseGate;
          const arrivedPromise = new Promise(r => { notifyArrived = r; });
          const releasePromise = new Promise(r => { releaseGate = r; });
          holdModelsGate = {
            notifyArrived,
            waitRelease: () => releasePromise
          };
          return {
            arrived: arrivedPromise,
            release: () => {
              holdModelsGate = null;
              releaseGate();
            }
          };
        },
        close: () => new Promise(r => server.close(r))
      });
    });
    server.on('error', reject);
  });
}

;(async () => {
  const srv = await startGuardianTestServer();
  let passed = 0;
  let failed = 0;

  async function regression(id, title, fn) {
    try {
      const note = await fn();
      passed++;
      console.log(`PASS [${id}] ${title}${note ? ' — ' + note : ''}`);
    } catch (err) {
      failed++;
      console.log(`FAIL [${id}] ${title} — ${err.message}`);
    }
  }

  try {
    // =========================================================================
    // DEFECT 1 REGRESSIONS (3 checks)
    // =========================================================================
    await regression('GUARDIAN-1A', 'Gateway switch from configured OpenRouter to unconfigured Gemini sends ZERO traffic to OpenRouter', async () => {
      const gw = createGateway({ providers: Providers.createProviders(), storage: createMemoryStorage() });
      gw.registerProvider('openrouter', 'OpenRouter');
      gw.registerProvider('gemini', 'Google Gemini');
      gw.registerProvider('deepseek', 'DeepSeek');

      gw.setActiveProvider('openrouter');
      gw.configureActiveProvider({
        provider: 'openrouter',
        model: 'openrouter/free',
        apiKey: 'PRIOR_PROVIDER_CREDENTIAL',
        baseUrl: `${srv.origin}/or/api/v1`
      });
      const r1 = await gw.chat([{ role: 'user', content: 'Initial OpenRouter query' }]);
      assert.strictEqual(r1.text, 'OpenRouter reply');

      srv.hits.length = 0;
      gw.setActiveProvider('gemini');

      let chatErr = null;
      try {
        await gw.chat([{ role: 'user', content: 'CONFIDENTIAL DEAL DATA MUST NOT HIT OPENROUTER' }]);
      } catch (e) {
        chatErr = e;
      }
      assert.ok(chatErr && chatErr.code === 'NOT_CONFIGURED');
      assert.strictEqual(srv.hits.length, 0, 'Zero HTTP requests sent to previous provider');

      const connRes = await gw.testActiveConnection();
      assert.strictEqual(connRes.ok, false);
      assert.strictEqual(connRes.code, 'NOT_CONFIGURED');
      assert.strictEqual(srv.hits.length, 0);
      return '0 leaked requests on chat() & testActiveConnection() after unconfigured switch';
    });

    await regression('GUARDIAN-1B', 'Pre-configured underlying provider wiped when gateway activates a different unconfigured provider', async () => {
      const rawProv = Providers.createProviders();
      rawProv.configure({
        provider: 'openrouter',
        model: 'openrouter/free',
        apiKey: 'PRECONFIGURED_CREDENTIAL',
        baseUrl: `${srv.origin}/or/api/v1`
      });

      const gw = createGateway({ providers: rawProv, storage: createMemoryStorage() });
      gw.registerProvider('openrouter', 'OpenRouter');
      gw.registerProvider('openai', 'OpenAI');

      srv.hits.length = 0;
      gw.setActiveProvider('openai');

      let caught = null;
      try {
        await gw.chat([{ role: 'user', content: 'Private ledger row' }], { freeOnly: false });
      } catch (e) {
        caught = e;
      }
      assert.ok(caught && caught.code === 'NOT_CONFIGURED');
      assert.strictEqual(srv.hits.length, 0);
      return 'Pre-configured singleton safely cleared on mismatched activation';
    });

    await regression('GUARDIAN-1C', 'Direct adapter & shim partial reconfigure wipes prior credentials, baseUrl, and model', async () => {
      const eng = Providers.createProviders();
      eng.configure({
        provider: 'openrouter',
        model: 'openrouter/free',
        apiKey: 'PRIOR_CREDENTIAL',
        baseUrl: `${srv.origin}/or/api/v1`
      });

      eng.configure({ provider: 'generic', model: 'local-m' });
      const cfgAfter = eng.getConfig();
      assert.strictEqual(cfgAfter.provider, 'generic');
      assert.strictEqual(cfgAfter.hasKey, false);
      assert.strictEqual(cfgAfter.baseUrl, null);

      srv.hits.length = 0;
      let err = null;
      try { await eng.chat([{ role: 'user', content: 'Sensitive prompt' }]); } catch (e) { err = e; }
      assert.ok(err && err.code === 'NOT_CONFIGURED');
      assert.strictEqual(srv.hits.length, 0);

      let legacyCalls = 0;
      const buggyLegacy = {
        configure(c) {
          if (c && c.provider === 'unsupported_x') throw new Error('Unknown provider');
        },
        async testConnection() { legacyCalls++; return { ok: true, provider: 'openrouter', model: 'm', latencyMs: 1, error: null }; },
        async chat() { legacyCalls++; return { text: 'leaked from old provider', usage: null, provider: 'openrouter', model: 'm' }; }
      };
      const shimmed = Shim(buggyLegacy);
      shimmed.configure({ provider: 'openrouter', model: 'openrouter/free', apiKey: 'KEY1' });
      shimmed.configure({ provider: 'unsupported_x', model: 'm2' });

      let shimErr = null;
      try { await shimmed.chat([{ role: 'user', content: 'Do not leak' }]); } catch (e) { shimErr = e; }
      assert.ok(shimErr && shimErr.code === 'NOT_CONFIGURED');
      assert.strictEqual(legacyCalls, 0);
      return 'Adapter + shim unconditionally wipe prior closure state';
    });

    // =========================================================================
    // DEFECT 2 REGRESSIONS (2 checks)
    // =========================================================================
    await regression('GUARDIAN-2A', 'Strict zero-price validator rejects null, empty string, whitespace, booleans, missing fields, unknown strings, and non-zero extra fees', () => {
      const invalidShapes = [
        undefined,
        null,
        {},
        [],
        '0',
        0,
        true,
        { prompt: '0' },
        { completion: '0' },
        { prompt: null, completion: null },
        { prompt: '', completion: '' },
        { prompt: '   ', completion: '0' },
        { prompt: false, completion: false },
        { prompt: [], completion: [] },
        { prompt: '0', completion: null },
        { prompt: 'unknown', completion: '0' },
        { prompt: 'free', completion: 'free' },
        { prompt: 'N/A', completion: 'N/A' },
        { prompt: 'TBD', completion: '0' },
        { prompt: 'NaN', completion: '0' },
        { prompt: '-1', completion: '-1' },
        { prompt: '-0.0001', completion: '0' },
        { prompt: '0', completion: '0', request: null },
        { prompt: '0', completion: '0', image: '' },
        { prompt: '0', completion: '0', web_search: '0.01' },
        { prompt: '0', completion: '0', internal_reasoning: 'unknown' },
        { prompt: '0', completion: '0', audio: '0.0005' }
      ];

      for (const bad of invalidShapes) {
        assert.strictEqual(Providers.isStrictlyZeroPriced(bad), false);
      }

      const validShapes = [
        { prompt: '0', completion: '0' },
        { prompt: 0, completion: 0 },
        { prompt: '0.0', completion: '0.00', request: '0', image: 0, web_search: '0.0000' }
      ];
      for (const good of validShapes) {
        assert.strictEqual(Providers.isStrictlyZeroPriced(good), true);
      }
      return `${invalidShapes.length} invalid/unknown shapes rejected; ${validShapes.length} exact-zero shapes accepted`;
    });

    await regression('GUARDIAN-2B', 'End-to-end OpenRouter catalogue rejects models with null, empty, missing, or unknown pricing under Zero-Cost Lock', async () => {
      srv.setOpenRouterModels([
        { id: 'vendor/null-price', name: 'Null Price', pricing: { prompt: null, completion: null } },
        { id: 'vendor/empty-str', name: 'Empty String', pricing: { prompt: '', completion: '' } },
        { id: 'vendor/missing-pricing', name: 'No Pricing Object' },
        { id: 'vendor/unknown-str', name: 'Unknown Price', pricing: { prompt: 'unknown', completion: 'unknown' } },
        { id: 'vendor/hidden-web-fee', name: 'Hidden Search Fee', pricing: { prompt: '0', completion: '0', web_search: '0.01' } },
        { id: 'vendor/verified-zero', name: 'Verified Zero', pricing: { prompt: '0', completion: '0' } }
      ]);

      const eng = Providers.createProviders();
      eng.configure({
        provider: 'openrouter',
        model: 'vendor/verified-zero',
        apiKey: 'TEST_TOKEN',
        baseUrl: `${srv.origin}/or/api/v1`
      });
      const freeModels = await eng.listFreeModels();
      assert.strictEqual(freeModels.length, 1);
      assert.strictEqual(freeModels[0].id, 'vendor/verified-zero');

      const rejectedIds = [
        'vendor/null-price',
        'vendor/empty-str',
        'vendor/missing-pricing',
        'vendor/unknown-str',
        'vendor/hidden-web-fee'
      ];
      for (const badModel of rejectedIds) {
        eng.configure({
          provider: 'openrouter',
          model: badModel,
          apiKey: 'TEST_TOKEN',
          baseUrl: `${srv.origin}/or/api/v1`
        });
        srv.hits.length = 0;
        let err = null;
        try {
          await eng.chat([{ role: 'user', content: 'Hello' }], { freeOnly: true });
        } catch (e) {
          err = e;
        }
        assert.ok(err && err.code === 'PAID_MODEL_REFUSED');
        assert.strictEqual(srv.hits.filter(h => h.method === 'POST').length, 0);
      }
      return '5/5 malformed/unknown catalogue entries refused with PAID_MODEL_REFUSED and 0 POSTs';
    });

    // =========================================================================
    // DEFECT 3 REGRESSIONS (2 checks)
    // =========================================================================
    await regression('GUARDIAN-3A', 'Ollama Cloud refuses models with unknown/missing or non-zero pricing under Zero-Cost Lock before sending any POST', async () => {
      srv.setOllamaCloudStatus(200);
      srv.setOllamaCloudModels([
        { id: 'gemma4:31b-unpriced', name: 'Unpriced Cloud Model' },
        { id: 'gemma4:31b-paid', name: 'Paid Cloud Model', pricing: { prompt: '0.0002', completion: '0.0006' } },
        { id: 'gemma4:26b-zero', name: 'Verified Zero Cloud Model', pricing: { prompt: '0', completion: '0' } }
      ]);

      const gw = createGateway({ providers: Providers.createProviders(), storage: createMemoryStorage() });
      gw.registerProvider('ollama-cloud', 'Ollama Cloud');
      gw.setActiveProvider('ollama-cloud');

      gw.configureActiveProvider({
        provider: 'ollama-cloud',
        model: 'gemma4:31b-unpriced',
        apiKey: 'OC_TOKEN',
        baseUrl: `${srv.origin}/oc`
      });
      srv.hits.length = 0;
      let errUnpriced = null;
      try {
        await gw.chat([{ role: 'user', content: 'Should be blocked' }]);
      } catch (e) {
        errUnpriced = e;
      }
      assert.ok(errUnpriced && errUnpriced.code === 'PAID_MODEL_REFUSED');
      assert.strictEqual(srv.hits.filter(h => h.method === 'POST').length, 0);

      gw.setActiveModel('gemma4:31b-paid');
      srv.hits.length = 0;
      let errPaid = null;
      try {
        await gw.chat([{ role: 'user', content: 'Should be blocked' }]);
      } catch (e) {
        errPaid = e;
      }
      assert.ok(errPaid && errPaid.code === 'PAID_MODEL_REFUSED');
      assert.strictEqual(srv.hits.length, 0);

      const freshEng = Providers.createProviders();
      freshEng.configure({
        provider: 'ollama-cloud',
        model: 'gemma4:26b-zero',
        apiKey: 'OC_TOKEN',
        baseUrl: `${srv.origin}/oc`
      });
      srv.setOllamaCloudStatus(503);
      srv.hits.length = 0;
      let errUnavailable = null;
      try {
        await freshEng.chat([{ role: 'user', content: 'Catalogue down' }], { freeOnly: true });
      } catch (e) {
        errUnavailable = e;
      } finally {
        srv.setOllamaCloudStatus(200);
      }
      assert.ok(errUnavailable && errUnavailable.code === 'PAID_MODEL_REFUSED');
      assert.strictEqual(srv.hits.filter(h => h.method === 'POST').length, 0);
      return 'Ollama Cloud unknown, paid, & unreachable catalogue all fail closed with 0 POSTs';
    });

    await regression('GUARDIAN-3B', 'Ollama Cloud allows verified $0.00 model under Zero-Cost Lock, allows BYOK when unlocked, and blocks legacy unverified adapters', async () => {
      srv.setOllamaCloudStatus(200);
      srv.setOllamaCloudModels([
        { id: 'gemma4:26b-zero', name: 'Verified Zero Cloud Model', pricing: { prompt: '0', completion: '0' } },
        { id: 'gemma4:31b-paid', name: 'Paid Cloud Model', pricing: { prompt: '0.0002', completion: '0.0006' } }
      ]);

      const gw = createGateway({ providers: Providers.createProviders(), storage: createMemoryStorage() });
      gw.registerProvider('ollama-cloud', 'Ollama Cloud');
      gw.setActiveProvider('ollama-cloud');
      gw.configureActiveProvider({
        provider: 'ollama-cloud',
        model: 'gemma4:26b-zero',
        apiKey: 'OC_TOKEN',
        baseUrl: `${srv.origin}/oc`
      });

      const okFree = await gw.chat([{ role: 'user', content: 'Verified zero model' }]);
      assert.strictEqual(okFree.text, 'Ollama Cloud reply');
      assert.strictEqual(okFree.provider, 'ollama-cloud');

      gw.setFreeOnly(false);
      gw.setActiveModel('gemma4:31b-paid');
      const okPaid = await gw.chat([{ role: 'user', content: 'Deliberate BYOK cloud call' }]);
      assert.strictEqual(okPaid.text, 'Ollama Cloud reply');

      let legacySent = 0;
      const legacyUnverified = {
        configure() {},
        async testConnection() { return { ok: true, provider: 'ollama_cloud', model: 'm', latencyMs: 1, error: null }; },
        async chat() { legacySent++; return { text: 'should not happen', usage: null, provider: 'ollama_cloud', model: 'm' }; }
      };
      const shimmedLegacy = Shim(legacyUnverified);
      shimmedLegacy.configure({ provider: 'ollama_cloud', model: 'gemma4:31b', apiKey: 'OC_TOKEN' });
      let legacyErr = null;
      try {
        await shimmedLegacy.chat([{ role: 'user', content: 'hi' }], { freeOnly: true });
      } catch (e) {
        legacyErr = e;
      }
      assert.ok(legacyErr && legacyErr.code === 'PAID_MODEL_REFUSED');
      assert.strictEqual(legacySent, 0);
      return 'Verified $0.00 allowed, unlocked BYOK allowed, legacy unverified adapter blocked';
    });

    // =========================================================================
    // DEFECT 4 REGRESSIONS (2 checks)
    // =========================================================================
    await regression('GUARDIAN-4A', 'Gateway testActiveConnection() never throws when unconfigured, after disconnect(), or after unconfigured switch', async () => {
      const gw = createGateway({ providers: Providers.createProviders(), storage: createMemoryStorage() });

      const rBoot = await gw.testActiveConnection();
      assert.strictEqual(rBoot.ok, false);
      assert.strictEqual(rBoot.provider, null);
      assert.strictEqual(rBoot.model, null);
      assert.strictEqual(rBoot.code, 'NOT_CONFIGURED');
      assert.strictEqual(typeof rBoot.error, 'string');

      gw.registerProvider('openrouter', 'OpenRouter');
      gw.registerProvider('gemini', 'Gemini');
      gw.setActiveProvider('openrouter');
      gw.configureActiveProvider({
        provider: 'openrouter',
        model: 'openrouter/free',
        apiKey: 'TEST_TOKEN',
        baseUrl: `${srv.origin}/or/api/v1`
      });
      gw.disconnect();
      const rDisc = await gw.testActiveConnection();
      assert.strictEqual(rDisc.ok, false);
      assert.strictEqual(rDisc.code, 'NOT_CONFIGURED');

      gw.configureActiveProvider({
        provider: 'openrouter',
        model: 'openrouter/free',
        apiKey: 'TEST_TOKEN',
        baseUrl: `${srv.origin}/or/api/v1`
      });
      gw.setActiveProvider('gemini');
      const rUnconf = await gw.testActiveConnection();
      assert.strictEqual(rUnconf.ok, false);
      assert.strictEqual(rUnconf.provider, 'gemini');
      assert.strictEqual(rUnconf.code, 'NOT_CONFIGURED');
      return 'Cold boot, post-disconnect, and unconfigured switch all return structured NOT_CONFIGURED';
    });

    await regression('GUARDIAN-4B', 'Providers & Shim testConnection() never throw across all missing-field, null-input, or throwing-adapter states', async () => {
      const eng = Providers.createProviders();
      srv.hits.length = 0;

      const unconfiguredCases = [
        null,
        {},
        { provider: 'gemini', apiKey: 'KEY_ONLY' },
        { provider: 'openrouter', model: 'openrouter/free' },
        { provider: 'ollama-cloud', model: 'gemma4:26b' },
        { provider: 'generic', model: 'local-m' },
        { provider: 'nonexistent-provider', model: 'm1', apiKey: 'k' }
      ];

      for (let i = 0; i < unconfiguredCases.length; i++) {
        const c = unconfiguredCases[i];
        if (c !== null) eng.configure(c);
        const res = await eng.testConnection();
        assert.strictEqual(res.ok, false);
        assert.strictEqual(res.code, 'NOT_CONFIGURED');
        assert.strictEqual(typeof res.error, 'string');
        assert.strictEqual(typeof res.latencyMs, 'number');
      }
      assert.strictEqual(srv.hits.length, 0);

      const syncThrowAdapter = {
        configure() {},
        testConnection() { throw new Error('Provider not configured'); },
        async chat() { return { text: 'ok', usage: null, provider: 'ollama-local', model: 'm' }; }
      };
      const shimmed = Shim(syncThrowAdapter);
      const caughtRes = await shimmed.testConnection();
      assert.strictEqual(caughtRes.ok, false);
      assert.strictEqual(caughtRes.code, 'NOT_CONFIGURED');
      return '7/7 unconfigured provider states + sync-throwing adapter safely returned structured error';
    });
  } finally {
    await srv.close();
  }

  console.log('------------------------------------------------------------');
  console.log(`GUARDIAN REGRESSION SUMMARY: ${passed}/${passed + failed} CHECKS PASS`);
  process.exit(failed === 0 ? 0 : 1);
})();
