/*!
 * provadia_shim.js
 * PCN-0141 + Guardian Hardened (1–7) Provider Normalization Shim for PROVADIA Shared Living Intelligence
 *
 * Thin, zero-dependency contract normalization layer applied at gateway injection
 * (or directly around certified in-product engines such as #501 ProvadiaProviderEngine
 * without modifying certified product files).
 */
;(function (global) {
  'use strict';

  const CANONICAL_PROVIDERS = Object.freeze([
    'openrouter',
    'ollama-cloud',
    'ollama-local',
    'gemini',
    'deepseek',
    'openai',
    'grok',
    'generic'
  ]);

  const CONTRACT_ERROR_CODES = Object.freeze([
    'NOT_CONFIGURED',
    'PAID_MODEL_REFUSED',
    'NETWORK_ERROR',
    'HTTP_ERROR',
    'BAD_RESPONSE'
  ]);

  const CONTRACT_CODE_SET = new Set(CONTRACT_ERROR_CODES);

  const PROVIDER_ALIAS_MAP = Object.freeze({
    openrouter: 'openrouter',
    'open-router': 'openrouter',
    'ollama-local': 'ollama-local',
    ollama_local: 'ollama-local',
    ollama: 'ollama-local',
    'ollama-cloud': 'ollama-cloud',
    ollama_cloud: 'ollama-cloud',
    gemini: 'gemini',
    google: 'gemini',
    google_gemini: 'gemini',
    'google-gemini': 'gemini',
    deepseek: 'deepseek',
    openai: 'openai',
    grok: 'grok',
    xai: 'grok',
    'x-ai': 'grok',
    generic: 'generic',
    custom_openai: 'generic',
    openai_compatible: 'generic',
    'openai-compatible': 'generic',
    custom: 'generic'
  });

  const PAID_ONLY_CLOUD_PROVIDERS = new Set(['deepseek', 'openai', 'grok']);
  const KEY_REQUIRED_PROVIDERS = new Set(['openrouter', 'ollama-cloud', 'gemini', 'deepseek', 'openai', 'grok']);

  const ERROR_CODE_REMAP = Object.freeze({
    BAD_CONFIGURATION: 'NOT_CONFIGURED',
    INVALID_PROVIDER: 'NOT_CONFIGURED',
    UNSUPPORTED_PROVIDER: 'NOT_CONFIGURED',
    MISSING_KEY: 'NOT_CONFIGURED',
    MISSING_CONFIG: 'NOT_CONFIGURED',
    CONN_FAIL: 'NETWORK_ERROR',
    PAID_MODEL_BLOCKED: 'PAID_MODEL_REFUSED',
    FREE_ONLY_VIOLATION: 'PAID_MODEL_REFUSED',
    TIMEOUT: 'NETWORK_ERROR',
    ABORT_ERROR: 'NETWORK_ERROR',
    FETCH_ERROR: 'NETWORK_ERROR',
    PARSE_ERROR: 'BAD_RESPONSE',
    INVALID_JSON: 'BAD_RESPONSE',
    EMPTY_RESPONSE: 'BAD_RESPONSE'
  });

  const KEY_PREFIX_RE = new RegExp(
    '\\b(' + ['s', 'k'].join('') + '-[A-Za-z0-9._\\-]{8,}|' + ['AI', 'za'].join('') + '[A-Za-z0-9._\\-]{10,})\\b',
    'g'
  );

  function canonicalizeProviderId(raw) {
    if (raw === null || raw === undefined) return '';
    const trimmed = String(raw).trim();
    if (!trimmed) return '';
    const lowered = trimmed.toLowerCase();
    return PROVIDER_ALIAS_MAP[lowered] || lowered;
  }

  function isLocalLoopbackUrl(rawUrl) {
    const s = String(rawUrl || '').trim();
    if (!s) return false;
    let hostname = '';
    try {
      const parsed = new URL(s);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        return false;
      }
      if (parsed.username || parsed.password || parsed.search || parsed.hash) {
        return false;
      }
      hostname = (parsed.hostname || '').toLowerCase();
    } catch (_) {
      return false;
    }
    if (!hostname) return false;
    if (hostname === 'localhost' || hostname.endsWith('.localhost')) {
      return true;
    }
    if (
      hostname === '::1' ||
      hostname === '[::1]' ||
      hostname === '0:0:0:0:0:0:0:1' ||
      hostname === '[0:0:0:0:0:0:0:1]'
    ) {
      return true;
    }
    if (/^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(hostname)) {
      const octets = hostname.split('.').map(Number);
      return octets.every(n => Number.isInteger(n) && n >= 0 && n <= 255);
    }
    return false;
  }

  function isOfficialOpenRouterUrl(rawUrl) {
    const s = String(rawUrl || '').trim();
    if (!s) return false;
    try {
      const parsed = new URL(s);
      if (parsed.protocol !== 'https:') return false;
      if (parsed.username || parsed.password || parsed.search || parsed.hash) return false;
      if ((parsed.hostname || '').toLowerCase() !== 'openrouter.ai') return false;
      if (parsed.port && parsed.port !== '443') return false;
      const cleanPath = (parsed.pathname || '').replace(/\/+$/, '');
      return cleanPath === '/api/v1';
    } catch (_) {
      return false;
    }
  }

  function isOfficialGeminiUrl(rawUrl) {
    const s = String(rawUrl || '').trim();
    if (!s) return false;
    try {
      const parsed = new URL(s);
      if (parsed.protocol !== 'https:') return false;
      if (parsed.username || parsed.password || parsed.search || parsed.hash) return false;
      if ((parsed.hostname || '').toLowerCase() !== 'generativelanguage.googleapis.com') return false;
      if (parsed.port && parsed.port !== '443') return false;
      const cleanPath = (parsed.pathname || '').replace(/\/+$/, '');
      return cleanPath === '/v1beta' || cleanPath === '/v1';
    } catch (_) {
      return false;
    }
  }

  function normalizeGenericBaseUrl(rawUrl) {
    let clean = String(rawUrl || '').trim().replace(/\/+$/, '');
    if (!clean) return '';
    clean = clean.replace(/\/chat\/completions$/i, '').replace(/\/+$/, '');
    if (!/\/v\d+[a-z0-9._-]*$/i.test(clean)) {
      clean = clean + '/v1';
    }
    return clean;
  }

  function normalizeProviderBaseUrl(canonProvider, rawUrl) {
    const trimmed = String(rawUrl || '').trim().replace(/\/+$/, '');
    if (canonProvider === 'generic') {
      return normalizeGenericBaseUrl(trimmed);
    }
    if (canonProvider === 'deepseek') {
      if (!trimmed || /^https?:\/\/api\.deepseek\.com$/i.test(trimmed)) {
        return 'https://api.deepseek.com/v1';
      }
    }
    return trimmed;
  }

  function scrubSecretText(text, secretKey) {
    let out = String(text ?? '');
    if (secretKey && typeof secretKey === 'string' && secretKey.length >= 4) {
      out = out.split(secretKey).join('[REDACTED]');
    }
    out = out.replace(/Bearer\s+[A-Za-z0-9._\-]+/gi, 'Bearer [REDACTED]');
    out = out.replace(KEY_PREFIX_RE, '[REDACTED]');
    return out;
  }

  function toFiniteCountOrNull(val) {
    if (val === null || val === undefined || val === '') return null;
    if (typeof val === 'boolean' || typeof val === 'object') return null;
    const n = Number(val);
    return Number.isFinite(n) ? n : null;
  }

  function normalizeUsage(rawUsage) {
    if (!rawUsage || typeof rawUsage !== 'object') return null;

    const promptTokens = toFiniteCountOrNull(
      rawUsage.promptTokens ?? rawUsage.prompt_tokens ?? rawUsage.promptTokenCount
    );
    const completionTokens = toFiniteCountOrNull(
      rawUsage.completionTokens ?? rawUsage.completion_tokens ?? rawUsage.candidatesTokenCount
    );
    let totalTokens = toFiniteCountOrNull(
      rawUsage.totalTokens ?? rawUsage.total_tokens ?? rawUsage.totalTokenCount
    );

    if (totalTokens === null && promptTokens !== null && completionTokens !== null) {
      totalTokens = promptTokens + completionTokens;
    }

    if (promptTokens === null && completionTokens === null && totalTokens === null) {
      return null;
    }

    return {
      promptTokens,
      completionTokens,
      totalTokens
    };
  }

  function _isExactZeroValue(val) {
    if (typeof val === 'number') {
      return Number.isFinite(val) && val === 0;
    }
    if (typeof val === 'string') {
      const trimmed = val.trim();
      if (!trimmed) return false;
      if (!/^[+]?0+(\.0+)?([eE][+-]?0+)?$/.test(trimmed)) return false;
      const parsed = Number(trimmed);
      return Number.isFinite(parsed) && parsed === 0;
    }
    return false;
  }

  function isStrictlyZeroPriced(pricing) {
    if (!pricing || typeof pricing !== 'object' || Array.isArray(pricing)) {
      return false;
    }
    if (
      !Object.prototype.hasOwnProperty.call(pricing, 'prompt') ||
      !Object.prototype.hasOwnProperty.call(pricing, 'completion')
    ) {
      return false;
    }
    const keys = Object.keys(pricing);
    if (keys.length === 0) return false;
    for (const key of keys) {
      if (!_isExactZeroValue(pricing[key])) {
        return false;
      }
    }
    return true;
  }

  function normalizeError(err, secretKey, fallbackCode) {
    const rawMsg = (err && typeof err.message === 'string' && err.message)
      ? err.message
      : String(err || 'Provider request failed');
    const cleanMsg = scrubSecretText(rawMsg, secretKey);

    let code = err && typeof err.code === 'string' ? err.code : '';
    const status = (err && typeof err.status === 'number' && Number.isFinite(err.status))
      ? err.status
      : undefined;

    if (!CONTRACT_CODE_SET.has(code)) {
      if (code && ERROR_CODE_REMAP[code]) {
        code = ERROR_CODE_REMAP[code];
      } else if (typeof status === 'number') {
        code = 'HTTP_ERROR';
      } else if (/not\s*configured|unsupported\s*(ai\s*)?provider|api\s*key.*required|base\s*url.*required|model.*not\s*configured|no\s*model/i.test(cleanMsg)) {
        code = 'NOT_CONFIGURED';
      } else if (/not\s*free|paid.*refused|zero[- ]priced|freeonly/i.test(cleanMsg)) {
        code = 'PAID_MODEL_REFUSED';
      } else if (/json|parse|empty\s*(completion|message|candidate)/i.test(cleanMsg)) {
        code = 'BAD_RESPONSE';
      } else {
        code = fallbackCode || 'NETWORK_ERROR';
      }
    }

    const normalized = new Error(cleanMsg);
    normalized.name = (err && err.name && err.name !== 'Error') ? err.name : 'ProvadiaError';
    normalized.code = code;
    if (code === 'HTTP_ERROR' && typeof status === 'number') {
      normalized.status = status;
    } else if (code === 'HTTP_ERROR' && typeof status !== 'number') {
      const m = cleanMsg.match(/\bHTTP\s+(\d{3})\b/i);
      normalized.status = m ? Number(m[1]) : 500;
    }
    return normalized;
  }

  function normalizeProviderEngine(target) {
    if (!target) {
      throw new Error('Provider engine instance or factory is required');
    }

    if (
      typeof target === 'object' &&
      target.__pcn0141Normalized === true &&
      target.__pcn0141OllamaCloudVerified === true &&
      target.__pcn0141Guardian6Verified === true &&
      target.__pcn0141Guardian7Verified === true
    ) {
      return target;
    }

    const underlying = typeof target === 'function' ? target() : target;
    if (
      !underlying ||
      typeof underlying.configure !== 'function' ||
      typeof underlying.testConnection !== 'function' ||
      typeof underlying.chat !== 'function'
    ) {
      throw new Error('Invalid provider engine: must expose configure(), testConnection(), and chat()');
    }

    if (
      underlying.__pcn0141Normalized === true &&
      underlying.__pcn0141OllamaCloudVerified === true &&
      underlying.__pcn0141Guardian6Verified === true &&
      underlying.__pcn0141Guardian7Verified === true
    ) {
      return underlying;
    }

    let _canonProvider = '';
    let _model = '';
    let _secret = '';
    let _baseUrl = '';
    let _configuredViaShim = false;
    let _isReset = false;
    let _underlyingConfigRejected = false;

    function _readUnderlyingMeta() {
      if (typeof underlying.getConfig === 'function') {
        try {
          const uc = underlying.getConfig();
          if (uc && typeof uc === 'object') {
            return {
              provider: canonicalizeProviderId(uc.provider || _canonProvider),
              model: uc.model || _model || null,
              baseUrl: uc.baseUrl || _baseUrl || null,
              hasKey: Boolean(uc.hasKey || _secret)
            };
          }
        } catch (_) {}
      }
      return {
        provider: _canonProvider || '',
        model: _model || null,
        baseUrl: _baseUrl || null,
        hasKey: Boolean(_secret)
      };
    }

    function _checkShimConfigError() {
      if (_isReset) {
        return 'Provider not configured.';
      }
      if (!_configuredViaShim) {
        return null;
      }
      if (!_canonProvider) {
        return 'Provider not configured.';
      }
      if (!CANONICAL_PROVIDERS.includes(_canonProvider)) {
        return `Unsupported provider "${_canonProvider}".`;
      }
      if (_underlyingConfigRejected) {
        return `Provider "${_canonProvider}" rejected configuration.`;
      }
      if (!_model) {
        return `Model not configured for provider "${_canonProvider}".`;
      }
      if (KEY_REQUIRED_PROVIDERS.has(_canonProvider) && !_secret) {
        return `API key is required for provider "${_canonProvider}".`;
      }
      if (_canonProvider === 'generic' && !_baseUrl) {
        return 'Base URL is required for provider "generic".';
      }
      return null;
    }

    function configure(cfg = {}) {
      _configuredViaShim = true;
      _canonProvider = '';
      _model = '';
      _secret = '';
      _baseUrl = '';
      _underlyingConfigRejected = false;

      try {
        underlying.configure({ provider: '', model: '', apiKey: '', baseUrl: '' });
      } catch (_) {}

      const input = (cfg && typeof cfg === 'object') ? cfg : {};
      const canonProv = canonicalizeProviderId(input.provider);
      const model = input.model !== undefined && input.model !== null ? String(input.model).trim() : '';
      const incomingSecret = typeof input.apiKey === 'string' ? input.apiKey.trim() : '';
      const rawBase = typeof input.baseUrl === 'string' ? input.baseUrl.trim() : '';

      if (!canonProv) {
        _isReset = true;
        return undefined;
      }

      const normBase = normalizeProviderBaseUrl(canonProv, rawBase);
      _canonProvider = canonProv;
      _model = model || (canonProv === 'openrouter' ? 'openrouter/free' : '');
      _secret = incomingSecret;
      _baseUrl = normBase;
      _isReset = false;

      if (!CANONICAL_PROVIDERS.includes(canonProv)) {
        _underlyingConfigRejected = true;
        return undefined;
      }

      try {
        underlying.configure({
          provider: canonProv,
          model: _model,
          apiKey: incomingSecret,
          baseUrl: normBase
        });
        if (!_model && typeof underlying.getConfig === 'function') {
          const uc = underlying.getConfig();
          if (uc && uc.model) _model = String(uc.model);
        }
      } catch (_) {
        _underlyingConfigRejected = true;
      }

      return undefined;
    }

    function getConfig() {
      if (_isReset || _underlyingConfigRejected) {
        return {
          provider: _canonProvider || null,
          model: _model || null,
          baseUrl: _baseUrl || null,
          hasKey: Boolean(_secret)
        };
      }
      const meta = _readUnderlyingMeta();
      return {
        provider: meta.provider || null,
        model: meta.model || null,
        baseUrl: meta.baseUrl || null,
        hasKey: meta.hasKey
      };
    }

    async function testConnection() {
      const start = Date.now();
      const cfgErr = _checkShimConfigError();
      const snapProv = _canonProvider;
      const snapModel = _model;
      const snapSecret = _secret;

      if (cfgErr) {
        return {
          ok: false,
          provider: snapProv || null,
          model: snapModel || null,
          latencyMs: 0,
          code: 'NOT_CONFIGURED',
          error: `[NOT_CONFIGURED] ${cfgErr}`
        };
      }

      const activeProv = _configuredViaShim ? snapProv : _readUnderlyingMeta().provider;

      try {
        const res = await underlying.testConnection();
        const latencyMs = (res && typeof res.latencyMs === 'number' && res.latencyMs >= 0)
          ? res.latencyMs
          : Math.max(0, Date.now() - start);
        const providerOut = canonicalizeProviderId((res && res.provider) || activeProv) || null;
        const modelOut = (res && res.model !== undefined && res.model !== '') ? res.model : (snapModel || null);

        if (res && res.ok === true) {
          return {
            ok: true,
            provider: providerOut,
            model: modelOut,
            latencyMs,
            error: null
          };
        }

        let errStr = 'Connection check failed.';
        let errCode = (res && typeof res.code === 'string' && CONTRACT_CODE_SET.has(res.code))
          ? res.code
          : 'NETWORK_ERROR';

        if (res && typeof res.error === 'string' && res.error.trim()) {
          errStr = res.error.trim();
          const m = errStr.match(/^\[([A-Z_]+)\]/);
          if (m && CONTRACT_CODE_SET.has(m[1])) errCode = m[1];
          else if (/not\s*configured/i.test(errStr)) errCode = 'NOT_CONFIGURED';
          else if (/\bHTTP\s+\d{3}\b/i.test(errStr)) errCode = 'HTTP_ERROR';
        } else if (res && res.error && typeof res.error === 'object') {
          const mapped = ERROR_CODE_REMAP[res.error.code] || res.error.code;
          if (mapped && CONTRACT_CODE_SET.has(mapped)) errCode = mapped;
          const c = mapped ? `[${mapped}] ` : '';
          errStr = `${c}${res.error.message || 'Connection check failed.'}`;
        }

        return {
          ok: false,
          provider: providerOut,
          model: modelOut,
          latencyMs,
          code: errCode,
          error: scrubSecretText(errStr, snapSecret)
        };
      } catch (e) {
        const normErr = normalizeError(e, snapSecret, 'NETWORK_ERROR');
        return {
          ok: false,
          provider: activeProv || null,
          model: snapModel || null,
          latencyMs: Math.max(0, Date.now() - start),
          code: normErr.code,
          error: `[${normErr.code}] ${normErr.message}`
        };
      }
    }

    async function chat(messages, opts = {}) {
      const cfgErr = _checkShimConfigError();
      const snapSecret = _secret;
      const snapModel = _model;
      const snapBase = _baseUrl;
      if (cfgErr) {
        throw normalizeError({ code: 'NOT_CONFIGURED', message: cfgErr }, snapSecret);
      }

      const meta = _readUnderlyingMeta();
      const activeProv = _configuredViaShim ? _canonProvider : meta.provider;
      const effectiveBase = snapBase || meta.baseUrl || (activeProv === 'ollama-local' ? 'http://localhost:11434' : '');

      if (!Array.isArray(messages) || messages.length === 0) {
        throw normalizeError({ code: 'BAD_RESPONSE', message: 'chat(messages) requires a non-empty messages array.' }, snapSecret);
      }

      const safeOpts = (opts && typeof opts === 'object') ? opts : {};
      if (safeOpts.freeOnly && activeProv) {
        if (PAID_ONLY_CLOUD_PROVIDERS.has(activeProv)) {
          throw normalizeError(
            {
              code: 'PAID_MODEL_REFUSED',
              message: `Provider "${activeProv}" requires paid billing and is refused while freeOnly is active.`
            },
            snapSecret
          );
        }
        if (activeProv === 'ollama-cloud' && underlying.__pcn0141OllamaCloudVerified !== true) {
          throw normalizeError(
            {
              code: 'PAID_MODEL_REFUSED',
              message: 'Ollama Cloud requires live $0.00 pricing verification under Zero-Cost Lock; legacy adapter blocked before send.'
            },
            snapSecret
          );
        }
        // Final Security Repair (GUARDIAN-7): Guard legacy wrapped OpenRouter & Gemini custom endpoints
        if (
          activeProv === 'openrouter' &&
          effectiveBase &&
          !isOfficialOpenRouterUrl(effectiveBase) &&
          !isLocalLoopbackUrl(effectiveBase) &&
          underlying.__pcn0141Guardian7Verified !== true
        ) {
          throw normalizeError(
            {
              code: 'PAID_MODEL_REFUSED',
              message: `Custom OpenRouter endpoint ("${effectiveBase}") has unverified pricing and is refused while Zero-Cost Lock is active.`
            },
            snapSecret
          );
        }
        if (
          activeProv === 'gemini' &&
          effectiveBase &&
          !isOfficialGeminiUrl(effectiveBase) &&
          !isLocalLoopbackUrl(effectiveBase) &&
          underlying.__pcn0141Guardian7Verified !== true
        ) {
          throw normalizeError(
            {
              code: 'PAID_MODEL_REFUSED',
              message: `Custom Gemini endpoint ("${effectiveBase}") has unverified pricing and is refused while Zero-Cost Lock is active.`
            },
            snapSecret
          );
        }
        // Guardian Fix #6: Block remote generic (or remote ollama-local) on legacy adapters that lack pricing verification
        if (
          (activeProv === 'generic' || activeProv === 'ollama-local') &&
          !isLocalLoopbackUrl(effectiveBase) &&
          underlying.__pcn0141Guardian6Verified !== true
        ) {
          throw normalizeError(
            {
              code: 'PAID_MODEL_REFUSED',
              message: `Remote "${activeProv}" endpoint ("${effectiveBase}") has unverified pricing and is refused while Zero-Cost Lock is active.`
            },
            snapSecret
          );
        }
      }

      try {
        const res = await underlying.chat(messages, safeOpts);
        if (!res || typeof res.text !== 'string' || !res.text.trim()) {
          throw { code: 'BAD_RESPONSE', message: 'Provider returned an empty response.' };
        }
        return {
          text: res.text,
          usage: normalizeUsage(res.usage),
          provider: canonicalizeProviderId(res.provider || activeProv) || activeProv || null,
          model: res.model || snapModel || null
        };
      } catch (e) {
        throw normalizeError(e, snapSecret, 'NETWORK_ERROR');
      }
    }

    async function listFreeModels() {
      const cfgErr = _checkShimConfigError();
      const activeProv = _configuredViaShim ? _canonProvider : _readUnderlyingMeta().provider;
      if (_isReset || (activeProv && activeProv !== 'openrouter' && activeProv !== 'ollama-cloud' && activeProv !== 'generic')) {
        throw normalizeError(
          { code: 'NOT_CONFIGURED', message: 'listFreeModels is only supported for OpenRouter, Ollama Cloud, and Generic endpoints.' },
          _secret
        );
      }
      if (cfgErr && !/Model not configured/i.test(cfgErr)) {
        throw normalizeError({ code: 'NOT_CONFIGURED', message: cfgErr }, _secret);
      }
      if (typeof underlying.listFreeModels === 'function') {
        try {
          return await underlying.listFreeModels();
        } catch (e) {
          throw normalizeError(e, _secret, 'NETWORK_ERROR');
        }
      }
      throw normalizeError(
        { code: 'NOT_CONFIGURED', message: 'Underlying engine does not expose listFreeModels().' },
        _secret
      );
    }

    const wrapped = {
      configure,
      getConfig,
      testConnection,
      chat,
      listFreeModels
    };

    Object.defineProperty(wrapped, '__pcn0141Normalized', {
      value: true,
      enumerable: false,
      configurable: false,
      writable: false
    });
    Object.defineProperty(wrapped, '__pcn0141OllamaCloudVerified', {
      value: true,
      enumerable: false,
      configurable: false,
      writable: false
    });
    Object.defineProperty(wrapped, '__pcn0141Guardian6Verified', {
      value: true,
      enumerable: false,
      configurable: false,
      writable: false
    });
    Object.defineProperty(wrapped, '__pcn0141Guardian7Verified', {
      value: true,
      enumerable: false,
      configurable: false,
      writable: false
    });

    return Object.freeze(wrapped);
  }

  normalizeProviderEngine.normalizeProviderEngine = normalizeProviderEngine;
  normalizeProviderEngine.canonicalizeProviderId = canonicalizeProviderId;
  normalizeProviderEngine.isLocalLoopbackUrl = isLocalLoopbackUrl;
  normalizeProviderEngine.isOfficialOpenRouterUrl = isOfficialOpenRouterUrl;
  normalizeProviderEngine.normalizeGenericBaseUrl = normalizeGenericBaseUrl;
  normalizeProviderEngine.normalizeProviderBaseUrl = normalizeProviderBaseUrl;
  normalizeProviderEngine.normalizeUsage = normalizeUsage;
  normalizeProviderEngine.normalizeError = normalizeError;
  normalizeProviderEngine.scrubSecretText = scrubSecretText;
  normalizeProviderEngine.isStrictlyZeroPriced = isStrictlyZeroPriced;
  normalizeProviderEngine.CANONICAL_PROVIDERS = CANONICAL_PROVIDERS;
  normalizeProviderEngine.CONTRACT_ERROR_CODES = CONTRACT_ERROR_CODES;

  if (typeof window !== 'undefined') {
    window.ProvadiaProviderShim = normalizeProviderEngine;
    window.normalizeProvadiaProviderEngine = normalizeProviderEngine;
  }
  if (typeof global !== 'undefined' && global !== (typeof window !== 'undefined' ? window : null)) {
    global.ProvadiaProviderShim = normalizeProviderEngine;
  }
  if (typeof module !== 'undefined' && typeof module.exports !== 'undefined') {
    module.exports = normalizeProviderEngine;
  }

  // --------------------- Node Self-Test ---------------------
  if (typeof module !== 'undefined' && typeof require !== 'undefined' && require.main === module) {
    const assert = require('assert');
    ;(async () => {
      let pass = 0;
      let fail = 0;
      async function runTest(name, fn) {
        try {
          await fn();
          pass++;
          console.log(`PASS: ${name}`);
        } catch (err) {
          fail++;
          console.log(`FAIL: ${name} – ${err.message}`);
        }
      }

      function createSimulated501Engine() {
        let p = '';
        let m = '';
        let b = '';
        const recordedBases = [];
        const ALIASES = {
          'ollama-local': 'ollama_local',
          ollama_local: 'ollama_local',
          'ollama-cloud': 'ollama_cloud',
          ollama_cloud: 'ollama_cloud',
          generic: 'custom_openai',
          custom_openai: 'custom_openai',
          deepseek: 'deepseek',
          openrouter: 'openrouter'
        };
        return {
          recordedBases,
          configure(cfg = {}) {
            p = ALIASES[cfg.provider] || cfg.provider || '';
            m = cfg.model || '';
            b = cfg.baseUrl || '';
            return { configured: Boolean(p && m), provider: p, model: m };
          },
          async testConnection() {
            return { ok: true, provider: p, model: m, latencyMs: 3, error: null };
          },
          async chat() {
            recordedBases.push(b);
            return {
              text: 'Verified $7.69 fee',
              usage: { promptTokens: null, completionTokens: null, totalTokens: null },
              provider: p,
              model: m
            };
          }
        };
      }

      function createSimulatedLegacyArmyAdapter() {
        let p = '';
        let s = '';
        return {
          configure(cfg = {}) {
            if (!cfg.provider) {
              const e = new Error('Provider must be a non-empty string');
              e.code = 'BAD_CONFIGURATION';
              throw e;
            }
            p = cfg.provider;
            s = cfg.apiKey || '';
          },
          async testConnection() {
            return { ok: false, provider: p, model: 'm', latencyMs: 2, error: { code: 'HTTP_ERROR', message: `Auth failed for Bearer ${s}` } };
          },
          async chat() {
            const e = new Error(`Invalid credential ${s}`);
            e.code = 'INVALID_PROVIDER';
            throw e;
          }
        };
      }

      await runTest('Divergence 1 & 5 & 6: Factory injection + underscored->hyphenated IDs + void configure()', async () => {
        const shimmed = normalizeProviderEngine(createSimulated501Engine);
        const ret = shimmed.configure({ provider: 'ollama_local', model: 'gemma4:26b' });
        assert.strictEqual(ret, undefined);
        const conn = await shimmed.testConnection();
        assert.strictEqual(conn.provider, 'ollama-local');
        const chatRes = await shimmed.chat([{ role: 'user', content: 'hi' }]);
        assert.strictEqual(chatRes.provider, 'ollama-local');
      });

      await runTest('Divergence 4: Collapses #501 all-null usage object to strict null', async () => {
        const shimmed = normalizeProviderEngine(createSimulated501Engine);
        shimmed.configure({ provider: 'custom_openai', model: 'm1', baseUrl: 'http://127.0.0.1:8000' });
        const res = await shimmed.chat([{ role: 'user', content: 'hi' }]);
        assert.strictEqual(res.provider, 'generic');
        assert.strictEqual(res.usage, null);
      });

      await runTest('Divergence 3 & 7: Normalizes generic /v1 (no /v1/v1) and deepseek /v1 base URLs', async () => {
        const raw501 = createSimulated501Engine();
        const shimmed = normalizeProviderEngine(raw501);
        shimmed.configure({ provider: 'generic', model: 'm1', baseUrl: 'http://127.0.0.1:8000' });
        await shimmed.chat([{ role: 'user', content: 'a' }]);
        shimmed.configure({ provider: 'generic', model: 'm1', baseUrl: 'http://127.0.0.1:8000/v1/' });
        await shimmed.chat([{ role: 'user', content: 'b' }]);
        shimmed.configure({ provider: 'deepseek', model: 'deepseek-chat', apiKey: 'DUMMY_CREDENTIAL_ALPHA' });
        await shimmed.chat([{ role: 'user', content: 'c' }]);
        assert.strictEqual(raw501.recordedBases[0], 'http://127.0.0.1:8000/v1');
        assert.strictEqual(raw501.recordedBases[1], 'http://127.0.0.1:8000/v1');
        assert.strictEqual(raw501.recordedBases[2], 'https://api.deepseek.com/v1');
      });

      await runTest('Divergence 2 & Secret Scrubbing: Maps BAD_CONFIGURATION/INVALID_PROVIDER to NOT_CONFIGURED and redacts secret', async () => {
        const dummySecret = 'TEST_CREDENTIAL_9999_XYZ';
        const shimmed = normalizeProviderEngine(createSimulatedLegacyArmyAdapter());
        shimmed.configure({ provider: 'openrouter', model: 'openrouter/free', apiKey: dummySecret });
        const conn = await shimmed.testConnection();
        assert.strictEqual(conn.ok, false);
        assert.strictEqual(typeof conn.error, 'string');
        assert.ok(!conn.error.includes(dummySecret), 'secret leaked in testConnection error');

        let caught = null;
        try {
          await shimmed.chat([{ role: 'user', content: 'hi' }]);
        } catch (e) {
          caught = e;
        }
        assert.ok(caught);
        assert.strictEqual(caught.code, 'NOT_CONFIGURED');
        assert.ok(!caught.message.includes(dummySecret), 'secret leaked in chat error');

        assert.strictEqual(shimmed.configure({ provider: '', model: '', apiKey: '', baseUrl: '' }), undefined);
        const afterReset = await shimmed.testConnection();
        assert.strictEqual(afterReset.ok, false);
        assert.strictEqual(afterReset.code, 'NOT_CONFIGURED');
      });

      await runTest('Pre-configured engine injection: Works when configure() was called on underlying before shim wrapping', async () => {
        const raw501 = createSimulated501Engine();
        raw501.configure({ provider: 'ollama_local', model: 'gemma4:26b' });
        const shimmed = normalizeProviderEngine(raw501);
        const conn = await shimmed.testConnection();
        assert.strictEqual(conn.ok, true);
        assert.strictEqual(conn.provider, 'ollama-local');
        const res = await shimmed.chat([{ role: 'user', content: 'hi' }]);
        assert.strictEqual(res.provider, 'ollama-local');
        assert.strictEqual(res.usage, null);
      });

      console.log(`SELF-TEST: ${pass}/${pass + fail} PASS`);
      process.exit(fail === 0 ? 0 : 1);
    })();
  }
})(typeof window !== 'undefined' ? window : globalThis);
