/*!
 * provadia_providers.js
 * Unified AI provider interface for PROVADIA Living Software
 * Zero‑dependency, works in browser (<script>) and Node.js
 */
;(function (global) {
  'use strict'

  // --------------------- internal state ---------------------
  let _config = {
    provider: null,
    model: null,
    apiKey: null,
    baseUrl: null
  }

  const _freeModelCache = {
    timestamp: 0,
    models: null
  }

  // --------------------- utilities ---------------------
  function _now () { return Date.now() }

  function _isObject (obj) { return obj !== null && typeof obj === 'object' }

  function _clone (obj) { return JSON.parse(JSON.stringify(obj)) }

  function _throwError (msg, code, extra) {
    const err = new Error(msg)
    err.code = code
    if (extra) Object.assign(err, extra)
    throw err
  }

  // Simple async delay (used in testConnection optional fallback)
  function _delay (ms) { return new Promise(resolve => setTimeout(resolve, ms)) }

  // --------------------- error class ---------------------
  class ProvadiaError extends Error {
    constructor (message, code, extra) {
      super(message)
      this.name = 'ProvadiaError'
      this.code = code
      if (extra) Object.assign(this, extra)
    }
  }

  // --------------------- provider definitions ---------------------
  const providers = {
    openrouter: {
      defaultModel: 'openrouter/free',
      base: 'https://openrouter.ai/api/v1',
      headers: (key) => ({
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': typeof location !== 'undefined' ? location.href : '',
        'X-Title': 'Provadia'
      }),
      chatPath: '/chat/completions',
      listModelsPath: '/models',
      buildBody: (model, messages) => ({
        model,
        messages
      }),
      parseResponse: (json) => {
        const choice = json.choices?.[0]?.message?.content ?? ''
        const usage = json.usage
          ? {
            promptTokens: json.usage.prompt_tokens,
            completionTokens: json.usage.completion_tokens,
            totalTokens: json.usage.total_tokens
          }
          : null
        return { text: choice, usage }
      }
    },

    'ollama-cloud': {
      defaultModel: null,
      base: 'https://ollama.com',
      headers: (key) => ({
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json'
      }),
      chatPath: '/v1/chat/completions',
      listModelsPath: null,
      buildBody: (model, messages) => ({
        model,
        messages
      }),
      parseResponse: (json) => {
        const choice = json.choices?.[0]?.message?.content ?? ''
        const usage = json.usage
          ? {
            promptTokens: json.usage.prompt_tokens,
            completionTokens: json.usage.completion_tokens,
            totalTokens: json.usage.total_tokens
          }
          : null
        return { text: choice, usage }
      }
    },

    'ollama-local': {
      defaultModel: null,
      base: 'http://localhost:11434',
      headers: () => ({
        'Content-Type': 'application/json'
      }),
      chatPath: '/api/chat',
      listModelsPath: null,
      buildBody: (model, messages) => ({
        model,
        messages
      }),
      parseResponse: (json) => {
        const choice = json.message?.content ?? ''
        const usage = null // Ollama does not return usage by default
        return { text: choice, usage }
      }
    },

    gemini: {
      defaultModel: null,
      base: 'https://generativelanguage.googleapis.com/v1beta',
      headers: (key) => ({
        'Content-Type': 'application/json',
        'x-goog-api-key': key
      }),
      // Gemini uses different endpoint per model
      chatPath: (model) => `/models/${model}:generateContent`,
      listModelsPath: null,
      buildBody: (_, messages) => {
        const contents = []
        let systemInstruction = null
        for (const msg of messages) {
          if (msg.role === 'system') {
            systemInstruction = msg.content
          } else {
            contents.push({
              role: msg.role,
              parts: [{ text: msg.content }]
            })
          }
        }
        const body = { contents }
        if (systemInstruction) body.systemInstruction = { parts: [{ text: systemInstruction }] }
        return body
      },
      parseResponse: (json) => {
        const candidate = json.candidates?.[0]
        const parts = candidate?.content?.parts ?? []
        const text = parts.map(p => p.text).join('')
        const usageMeta = candidate?.usageMetadata
        const usage = usageMeta
          ? {
            promptTokens: usageMeta.promptTokenCount,
            completionTokens: usageMeta.candidatesTokenCount,
            totalTokens: usageMeta.totalTokenCount
          }
          : null
        return { text, usage }
      }
    },

    deepseek: {
      defaultModel: null,
      base: 'https://api.deepseek.com',
      headers: (key) => ({
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json'
      }),
      chatPath: '/chat/completions',
      listModelsPath: null,
      buildBody: (model, messages) => ({
        model,
        messages
      }),
      parseResponse: (json) => {
        const choice = json.choices?.[0]?.message?.content ?? ''
        const usage = json.usage
          ? {
            promptTokens: json.usage.prompt_tokens,
            completionTokens: json.usage.completion_tokens,
            totalTokens: json.usage.total_tokens
          }
          : null
        return { text: choice, usage }
      }
    },

    openai: {
      defaultModel: null,
      base: 'https://api.openai.com/v1',
      headers: (key) => ({
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json'
      }),
      chatPath: '/chat/completions',
      listModelsPath: '/models',
      buildBody: (model, messages) => ({
        model,
        messages
      }),
      parseResponse: (json) => {
        const choice = json.choices?.[0]?.message?.content ?? ''
        const usage = json.usage
          ? {
            promptTokens: json.usage.prompt_tokens,
            completionTokens: json.usage.completion_tokens,
            totalTokens: json.usage.total_tokens
          }
          : null
        return { text: choice, usage }
      }
    },

    grok: {
      defaultModel: null,
      base: 'https://api.x.ai/v1',
      headers: (key) => ({
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json'
      }),
      chatPath: '/chat/completions',
      listModelsPath: null,
      buildBody: (model, messages) => ({
        model,
        messages
      }),
      parseResponse: (json) => {
        const choice = json.choices?.[0]?.message?.content ?? ''
        const usage = json.usage
          ? {
            promptTokens: json.usage.prompt_tokens,
            completionTokens: json.usage.completion_tokens,
            totalTokens: json.usage.total_tokens
          }
          : null
        return { text: choice, usage }
      }
    },

    generic: {
      defaultModel: null,
      // baseUrl must be supplied by configure()
      headers: (key) => ({
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json'
      }),
      chatPath: '/v1/chat/completions',
      listModelsPath: null,
      buildBody: (model, messages) => ({
        model,
        messages
      }),
      parseResponse: (json) => {
        const choice = json.choices?.[0]?.message?.content ?? ''
        const usage = json.usage
          ? {
            promptTokens: json.usage.prompt_tokens,
            completionTokens: json.usage.completion_tokens,
            totalTokens: json.usage.total_tokens
          }
          : null
        return { text: choice, usage }
      }
    }
  }

  // --------------------- public API ---------------------
  function configure ({ provider, model, apiKey, baseUrl }) {
    if (!provider || typeof provider !== 'string') {
      _throwError('Provider must be a non‑empty string', 'BAD_CONFIGURATION')
    }
    const p = provider.toLowerCase()
    if (!providers[p]) {
      _throwError(`Unsupported provider "${provider}"`, 'BAD_CONFIGURATION')
    }
    _config.provider = p
    _config.model = model || providers[p].defaultModel || null
    _config.apiKey = apiKey || null
    _config.baseUrl = baseUrl || null
    // clear free model cache when provider changes
    _freeModelCache.models = null
    _freeModelCache.timestamp = 0
  }

  function getConfig () {
    return {
      provider: _config.provider,
      model: _config.model,
      baseUrl: _config.baseUrl,
      hasKey: !!_config.apiKey
    }
  }

  async function testConnection () {
    const { provider, model, apiKey, baseUrl } = _config
    if (!provider) {
      return { ok: false, provider: null, model: null, latencyMs: 0, error: 'Not configured' }
    }
    const prov = providers[provider]
    const start = _now()
    try {
      // Prefer model‑list endpoint if available
      if (prov.listModelsPath) {
        const url = (baseUrl || prov.base) + prov.listModelsPath
        const headers = prov.headers(apiKey || '')
        const resp = await fetch(url, { method: 'GET', headers })
        const latency = _now() - start
        if (!resp.ok) {
          const txt = await resp.text()
          return { ok: false, provider, model, latencyMs: latency, error: `HTTP ${resp.status}: ${txt}` }
        }
        return { ok: true, provider, model, latencyMs: latency, error: null }
      }
      // Fallback: tiny chat request with empty system message
      const chatResp = await chat([], { freeOnly: false }).catch(e => { throw e })
      const latency = _now() - start
      return { ok: true, provider, model, latencyMs: latency, error: null }
    } catch (e) {
      const latency = _now() - start
      return { ok: false, provider, model, latencyMs: latency, error: e.message }
    }
  }

  async function listFreeModels () {
    if (!_config.provider || _config.provider !== 'openrouter') {
      _throwError('listFreeModels is only supported for OpenRouter', 'INVALID_PROVIDER')
    }
    const url = providers.openrouter.base + providers.openrouter.listModelsPath
    const resp = await fetch(url, { method: 'GET', headers: providers.openrouter.headers(_config.apiKey || '') })
    if (!resp.ok) {
      const txt = await resp.text()
      _throwError(`HTTP ${resp.status}: ${txt}`, 'HTTP_ERROR', { status: resp.status })
    }
    const json = await resp.json()
    const models = (json.data || []).filter(m => {
      const pricing = m.pricing || {}
      const prompt = parseFloat(pricing.prompt ?? 'NaN')
      const completion = parseFloat(pricing.completion ?? 'NaN')
      return prompt === 0 && completion === 0
    }).map(m => ({
      id: m.id,
      name: m.name,
      contextLength: m.context_length
    }))
    // cache for session
    _freeModelCache.models = models
    _freeModelCache.timestamp = _now()
    return _clone(models)
  }

  async function _ensureFreeModelAllowed () {
    if (_config.provider !== 'openrouter' || !_config.model) return
    if (_config.model === 'openrouter/free') return
    // Ensure cache
    if (!_freeModelCache.models || (_now() - _freeModelCache.timestamp) > 5 * 60 * 1000) {
      await listFreeModels()
    }
    const allowed = _freeModelCache.models.some(m => m.id === _config.model)
    if (!allowed) {
      _throwError(`Model ${_config.model} is not free`, 'PAID_MODEL_REFUSED')
    }
  }

  async function chat (messages, opts = {}) {
    if (!_config.provider) {
      _throwError('Provider not configured', 'NOT_CONFIGURED')
    }
    const { provider, model, apiKey, baseUrl } = _config
    const prov = providers[provider]

    // Guard for openrouter freeOnly
    if (provider === 'openrouter' && opts.freeOnly) {
      await _ensureFreeModelAllowed()
    }

    const endpointBase = baseUrl || prov.base
    let path = typeof prov.chatPath === 'function' ? prov.chatPath(model) : prov.chatPath
    const url = endpointBase.replace(/\/+$/, '') + path
    const headers = prov.headers(apiKey || '')
    const body = prov.buildBody(model, messages)

    let resp
    try {
      resp = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(body)
      })
    } catch (e) {
      _throwError(`Network error: ${e.message}`, 'NETWORK_ERROR')
    }

    if (!resp.ok) {
      let txt = ''
      try { txt = await resp.text() } catch (_) {}
      _throwError(`HTTP ${resp.status}: ${txt}`, 'HTTP_ERROR', { status: resp.status })
    }

    let json
    try {
      json = await resp.json()
    } catch (e) {
      _throwError('Bad JSON response', 'BAD_RESPONSE')
    }

    // parse provider‑specific
    let parsed
    try {
      parsed = prov.parseResponse(json)
    } catch (e) {
      _throwError('Failed to parse response', 'BAD_RESPONSE')
    }

    return {
      text: parsed.text,
      usage: parsed.usage,
      provider,
      model
    }
  }

  // --------------------- expose API ---------------------
  const API = {
    configure,
    getConfig,
    testConnection,
    chat,
    listFreeModels
  }

  // Export for Node or attach to window
  if (typeof module !== 'undefined' && typeof module.exports !== 'undefined') {
    module.exports = API
  } else {
    global.ProvadiaProviders = API
  }

  // --------------------- Node self‑test ---------------------
  if (typeof module !== 'undefined' && typeof require !== 'undefined' && require.main === module) {
    // simple assert helper
    const assert = (cond, msg) => {
      if (!cond) throw new Error('ASSERTION FAILED: ' + msg)
    }

    // mock fetch recorder
    const recorded = []
    const mockResponses = {}

    function mockFetch (input, init = {}) {
      const url = typeof input === 'string' ? input : input.url
      const method = (init.method || 'GET').toUpperCase()
      const headers = init.headers || {}
      let body = null
      if (init.body) {
        try { body = JSON.parse(init.body) } catch (_) { body = init.body }
      }
      recorded.push({ url, method, headers: _clone(headers), body })
      // Determine response per URL pattern
      if (url.includes('/openrouter.ai/api/v1/models')) {
        return Promise.resolve(new Response(JSON.stringify({
          data: [
            { id: 'openrouter/free', name: 'Free Model', context_length: 8192, pricing: { prompt: '0', completion: '0' } },
            { id: 'openrouter/paid', name: 'Paid Model', context_length: 16384, pricing: { prompt: '0.0005', completion: '0.0015' } }
          ]
        }), { status: 200, headers: { 'Content-Type': 'application/json' } }))
      }

      // generic chat mock
      const genericChat = {
        choices: [{ message: { content: 'Mock reply' } }],
        usage: { prompt_tokens: 5, completion_tokens: 3, total_tokens: 8 }
      }

      // Gemini specific mock
      if (url.includes('/generativelanguage.googleapis.com')) {
        const resp = {
          candidates: [{
            content: { parts: [{ text: 'Gemini mock reply' }] },
            usageMetadata: {
              promptTokenCount: 6,
              candidatesTokenCount: 2,
              totalTokenCount: 8
            }
          }]
        }
        return Promise.resolve(new Response(JSON.stringify(resp), { status: 200, headers: { 'Content-Type': 'application/json' } }))
      }

      // For all other chat endpoints, return genericChat
      return Promise.resolve(new Response(JSON.stringify(genericChat), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }))
    }

    // replace global fetch temporarily
    const originalFetch = globalThis.fetch
    globalThis.fetch = mockFetch

    // Test harness
    (async () => {
      let pass = 0
      let fail = 0
      const report = (ok, name) => {
        if (ok) { pass++; console.log(`PASS: ${name}`) } else { fail++; console.log(`FAIL: ${name}`) }
      }

      // list of providers to test
      const allProviders = Object.keys(providers)

      for (const prov of allProviders) {
        try {
          API.configure({ provider: prov, apiKey: 'TESTKEY', model: providers[prov].defaultModel || 'test-model' })
          recorded.length = 0
          const result = await API.chat([{ role: 'user', content: 'Hello' }])
          // Assertions per provider
          const req = recorded[0]
          assert(req, `${prov} request recorded`)
          // URL contains correct base and path
          const expectedBase = (API.getConfig().baseUrl || providers[prov].base).replace(/\/+$/, '')
          const expectedPath = typeof providers[prov].chatPath === 'function' ? providers[prov].chatPath(API.getConfig().model) : providers[prov].chatPath
          assert(req.url === expectedBase + expectedPath, `${prov} URL correct`)

          // Auth header
          if (prov !== 'ollama-local') {
            const auth = req.headers.Authorization || req.headers.authorization
            assert(auth === `Bearer TESTKEY`, `${prov} auth header present`)
          } else {
            assert(!req.headers.Authorization && !req.headers.authorization, `${prov} no auth header`)
          }

          // Body shape
          if (prov === 'gemini') {
            // Ensure contents array and systemInstruction handling
            assert(Array.isArray(req.body.contents), `${prov} body contains contents array`)
          } else if (prov === 'ollama-local') {
            assert(req.body.model, `${prov} body includes model`)
            assert(req.body.messages, `${prov} body includes messages`)
          } else {
            assert(req.body.model !== undefined, `${prov} body includes model`)
            assert(req.body.messages !== undefined, `${prov} body includes messages`)
          }

          // Normalized output
          assert(result.text === 'Mock reply' || result.text === 'Gemini mock reply', `${prov} result text parsed`)
          assert(result.provider === prov, `${prov} provider returned`)
          report(true, `Provider ${prov} chat request`)
        } catch (e) {
          report(false, `Provider ${prov} chat request – ${e.message}`)
        }
      }

      // OpenRouter free guard tests
      try {
        API.configure({ provider: 'openrouter', apiKey: 'TESTKEY', model: 'openrouter/paid' })
        recorded.length = 0
        let threw = false
        try {
          await API.chat([{ role: 'user', content: 'Hello' }], { freeOnly: true })
        } catch (e) {
          threw = e.code === 'PAID_MODEL_REFUSED'
        }
        assert(threw, 'OpenRouter freeOnly should refuse paid model')
        assert(recorded.length === 0, 'No request should be sent when refusing')
        report(true, 'OpenRouter freeOnly guard')
      } catch (e) {
        report(false, `OpenRouter freeOnly guard – ${e.message}`)
      }

      // listFreeModels filtering test
      try {
        API.configure({ provider: 'openrouter', apiKey: 'TESTKEY', model: 'openrouter/free' })
        const freeModels = await API.listFreeModels()
        assert(Array.isArray(freeModels), 'listFreeModels returns array')
        assert(freeModels.length === 1 && freeModels[0].id === 'openrouter/free', 'listFreeModels filters correctly')
        report(true, 'OpenRouter listFreeModels')
      } catch (e) {
        report(false, `OpenRouter listFreeModels – ${e.message}`)
      }

      // testConnection 401 handling
      try {
        // Prepare mock fetch for 401
        globalThis.fetch = (url, init) => Promise.resolve(new Response('Unauthorized', { status: 401 }))
        const connResult = await API.testConnection()
        assert(connResult.ok === false && connResult.error.includes('401'), 'testConnection handles 401')
        report(true, 'testConnection 401 handling')
      } catch (e) {
        report(false, `testConnection 401 handling – ${e.message}`)
      }

      // Restore original fetch
      globalThis.fetch = originalFetch

      // Summary
      console.log(`SELF-TEST: ${pass}/${pass + fail} PASS`)
      process.exit(fail === 0 ? 0 : 1)
    })()
  }
})(typeof window !== 'undefined' ? window : global)
