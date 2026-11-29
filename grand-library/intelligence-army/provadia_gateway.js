/* provadia_gateway.js */
/* Self-contained, zero-dependency Vanilla JS module */

(function () {
  // In-memory storage shim (fallback)
  function createMemoryStorage() {
    const store = Object.create(null);
    return {
      getItem(key) {
        return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null;
      },
      setItem(key, value) {
        store[key] = value;
      },
      removeItem(key) {
        delete store[key];
      },
    };
  }

  // Event Emitter
  function createEmitter() {
    const listeners = new Map(); // event -> Set(fn)
    return {
      on(event, fn) {
        if (!listeners.has(event)) listeners.set(event, new Set());
        listeners.get(event).add(fn);
      },
      off(event, fn) {
        if (listeners.has(event)) listeners.get(event).delete(fn);
      },
      emit(event, payload) {
        if (!listeners.has(event)) return;
        for (const fn of listeners.get(event)) {
          try {
            fn(payload);
          } catch (_) {
            // swallow listener errors
          }
        }
      },
    };
  }

  // Main factory
  function createGateway({ providers, storage } = {}) {
    if (!providers) throw new Error('providers object is required');

    // Resolve storage
    let _storage = storage;
    if (!_storage) {
      if (typeof window !== 'undefined' && window.localStorage) {
        _storage = window.localStorage;
      } else {
        // Node or fallback
        _storage = createMemoryStorage();
        // Note: in-memory shim used when no storage supplied in Node
      }
    }

    // Keys
    const USAGE_KEY = 'provadia.usage.v1';
    const TASKS_KEY = 'provadia.tasks.v1';

    // Internal state
    const _registry = new Map(); // id -> {id,label}
    const _statusMap = new Map(); // id -> {status,error}
    let _activeProviderId = null;
    const _emitter = createEmitter();

    // Load persisted usage
    let _usageData = {};
    try {
      const raw = _storage.getItem(USAGE_KEY);
      if (raw) _usageData = JSON.parse(raw);
    } catch (_) {
      _usageData = {};
    }

    // Load persisted tasks
    let _tasks = [];
    let _taskCounter = 0;
    function _loadTasks() {
      try {
        const raw = _storage.getItem(TASKS_KEY);
        if (raw) {
          const arr = JSON.parse(raw);
          if (Array.isArray(arr)) {
            _tasks = arr;
            // initialise counter to avoid id collisions
            const maxTs = _tasks.reduce((m, t) => Math.max(m, t.id), 0);
            _taskCounter = maxTs % 1000;
            return;
          }
        }
      } catch (_) {}
      _tasks = [];
    }
    _loadTasks();

    // Helper to persist usage
    function _persistUsage() {
      try {
        _storage.setItem(USAGE_KEY, JSON.stringify(_usageData));
      } catch (_) {}
    }

    // Helper to persist tasks
    function _persistTasks() {
      try {
        _storage.setItem(TASKS_KEY, JSON.stringify(_tasks));
      } catch (_) {}
    }

    // Provider registry API
    function registerProvider(id, label) {
      if (!id) throw new Error('Provider id required');
      _registry.set(id, { id, label });
      if (!_statusMap.has(id)) _statusMap.set(id, { status: 'unknown', error: null });
    }

    function listProviders() {
      const list = [];
      for (const [id, { label }] of _registry.entries()) {
        const { status, error } = _statusMap.get(id) || { status: 'unknown', error: null };
        list.push({ id, label, status, error });
      }
      return list;
    }

    function setActiveProvider(id) {
      if (!_registry.has(id)) throw new Error(`Provider ${id} not registered`);
      _activeProviderId = id;
    }

    function getActiveProvider() {
      return _activeProviderId;
    }

    // Connection testing
    async function testActiveConnection() {
      const id = _activeProviderId;
      if (!id) throw new Error('No active provider set');
      const statusObj = _statusMap.get(id) || { status: 'unknown', error: null };
      statusObj.status = 'testing';
      statusObj.error = null;
      _statusMap.set(id, statusObj);
      _emitter.emit('status', { providerId: id, status: 'testing', error: null });

      try {
        const result = await providers.testConnection();
        if (result && result.ok) {
          statusObj.status = 'connected';
          statusObj.error = null;
        } else {
          statusObj.status = 'error';
          statusObj.error = (result && result.error && result.error.message) || 'unknown error';
        }
      } catch (e) {
        statusObj.status = 'error';
        statusObj.error = e && e.message ? e.message : String(e);
      }
      _statusMap.set(id, statusObj);
      _emitter.emit('status', { providerId: id, status: statusObj.status, error: statusObj.error });
    }

    // Chat delegation
    async function chat(messages, opts) {
      if (!_activeProviderId) throw new Error('No active provider set');
      const result = await providers.chat(messages, opts);
      // Record usage
      const usage = result && result.usage ? result.usage : null;
      const provId = _activeProviderId;
      if (!_usageData[provId]) {
        _usageData[provId] = {
          requests: 0,
          promptTokens: 0,
          completionTokens: 0,
          totalTokens: 0,
          lastUsedAt: null,
        };
      }
      const agg = _usageData[provId];
      agg.requests += 1;
      if (usage) {
        agg.promptTokens += usage.promptTokens || 0;
        agg.completionTokens += usage.completionTokens || 0;
        agg.totalTokens += usage.totalTokens || (usage.promptTokens || 0) + (usage.completionTokens || 0);
      }
      agg.lastUsedAt = Date.now();
      _persistUsage();
      _emitter.emit('usage', { providerId: provId, usage: JSON.parse(JSON.stringify(agg)) });
      return result;
    }

    // Usage getter
    function getUsage() {
      return JSON.parse(JSON.stringify(_usageData));
    }

    // Task management
    function addTask({ title, detail }) {
      const id = Date.now() * 1000 + (_taskCounter = (_taskCounter + 1) % 1000);
      const task = {
        id,
        title,
        detail,
        done: false,
        createdAt: new Date().toISOString(),
        completedAt: null,
      };
      _tasks.push(task);
      _persistTasks();
      return JSON.parse(JSON.stringify(task));
    }

    function listTasks() {
      // Return shallow copy in creation order
      return _tasks.map(t => JSON.parse(JSON.stringify(t)));
    }

    function completeTask(id) {
      const task = _tasks.find(t => t.id === id);
      if (task && !task.done) {
        task.done = true;
        task.completedAt = new Date().toISOString();
        _persistTasks();
      }
    }

    function removeTask(id) {
      const idx = _tasks.findIndex(t => t.id === id);
      if (idx >= 0) {
        _tasks.splice(idx, 1);
        _persistTasks();
      }
    }

    // Solnik helper
    function buildSolnikSystemPrompt(verifiedState) {
      const lines = [];
      if (verifiedState.productName) lines.push(`Product: ${verifiedState.productName}`);
      if (Array.isArray(verifiedState.capabilities) && verifiedState.capabilities.length) {
        lines.push('Capabilities:');
        verifiedState.capabilities.forEach(cap => lines.push(`- ${cap}`));
      }
      if (verifiedState.figures && typeof verifiedState.figures === 'object') {
        lines.push('Figures:');
        for (const [label, value] of Object.entries(verifiedState.figures)) {
          lines.push(`${label}: ${value}`);
        }
      }
      if (verifiedState.purchaseStatus) {
        lines.push(`Purchase Status: ${verifiedState.purchaseStatus}`);
      }
      lines.push(
        'Use ONLY the supplied figures and capabilities. Never invent financial numbers, prices, or features. If a question requires data you have not been given, state that plainly.'
      );
      return lines.join('\n');
    }

    async function solnikAsk(question, verifiedState, history) {
      const systemPrompt = buildSolnikSystemPrompt(verifiedState);
      const messages = [{ role: 'system', content: systemPrompt }, ...(history || []), { role: 'user', content: question }];
      return chat(messages);
    }

    // Event API expose
    function on(event, fn) {
      _emitter.on(event, fn);
    }
    function off(event, fn) {
      _emitter.off(event, fn);
    }

    // Return gateway API
    return {
      // Registry
      registerProvider,
      listProviders,
      setActiveProvider,
      getActiveProvider,
      // Connection
      testActiveConnection,
      // Chat
      chat,
      // Usage
      getUsage,
      // Tasks
      addTask,
      listTasks,
      completeTask,
      removeTask,
      // Solnik
      buildSolnikSystemPrompt,
      solnikAsk,
      // Events
      on,
      off,
    };
  }

  // Export for Node and browser
  if (typeof module !== 'undefined' && typeof module.exports !== 'undefined') {
    module.exports = createGateway;
  } else {
    if (typeof window !== 'undefined') {
      window.ProvadiaGateway = createGateway;
    }
  }

  /* SELF-TEST (Node only) */
  if (typeof module !== 'undefined' && typeof require !== 'undefined' && require.main === module) {
    const assert = require('assert');

    let passCount = 0;
    let failCount = 0;
    function test(name, fn) {
      try {
        fn();
        console.log(`PASS: ${name}`);
        passCount++;
      } catch (e) {
        console.log(`FAIL: ${name} – ${e.message}`);
        failCount++;
      }
    }

    // In-memory storage shim for tests
    const testStorage = createMemoryStorage();

    // Mock providers object
    function createMockProviders({ willFailTest = false, chatResponses = [] } = {}) {
      let chatIdx = 0;
      return {
        configure: () => {},
        testConnection: async () => {
          if (willFailTest) {
            return { ok: false, error: { code: 'CONN_FAIL', message: 'connection failed' } };
          }
          return { ok: true, provider: 'mock', model: 'm1', latencyMs: 5 };
        },
        chat: async (messages, opts) => {
          if (chatResponses[chatIdx]) {
            const resp = chatResponses[chatIdx];
            chatIdx++;
            if (resp.throw) {
              const err = new Error(resp.throw.message);
              err.code = resp.throw.code;
              throw err;
            }
            return resp.result;
          }
          // default fallback
          return { text: 'ok', usage: null, provider: 'mock', model: 'm1' };
        },
      };
    }

    // 1. Registry tests
    test('Registry round‑trip', () => {
      const gw = createGateway({ providers: createMockProviders(), storage: testStorage });
      gw.registerProvider('mock1', 'Mock One');
      const list = gw.listProviders();
      assert.strictEqual(list.length, 1);
      assert.strictEqual(list[0].id, 'mock1');
      assert.strictEqual(list[0].label, 'Mock One');
      assert.strictEqual(list[0].status, 'unknown');
      gw.setActiveProvider('mock1');
      assert.strictEqual(gw.getActiveProvider(), 'mock1');
    });

    // 2. Status events
    test('Status event transitions – success', async () => {
      const gw = createGateway({ providers: createMockProviders(), storage: testStorage });
      gw.registerProvider('mock2', 'Mock Two');
      gw.setActiveProvider('mock2');
      let finalStatus = null;
      gw.on('status', ({ providerId, status }) => {
        if (providerId === 'mock2' && status !== 'testing') finalStatus = status;
      });
      await gw.testActiveConnection();
      assert.strictEqual(finalStatus, 'connected');
    });

    test('Status event transitions – failure and chat error propagation', async () => {
      const mockProv = createMockProviders({ willFailTest: true, chatResponses: [{ throw: { code: 'CHAT_ERR', message: 'chat failed' } }] });
      const gw = createGateway({ providers: mockProv, storage: testStorage });
      gw.registerProvider('mock3', 'Mock Three');
      gw.setActiveProvider('mock3');
      let finalStatus = null;
      gw.on('status', ({ providerId, status }) => {
        if (providerId === 'mock3' && status !== 'testing') finalStatus = status;
      });
      await gw.testActiveConnection();
      assert.strictEqual(finalStatus, 'error');

      // chat error propagation
      let caught = false;
      try {
        await gw.chat([{ role: 'user', content: 'hi' }]);
      } catch (e) {
        caught = true;
        assert.strictEqual(e.code, 'CHAT_ERR');
        assert.strictEqual(e.message, 'chat failed');
      }
      assert.ok(caught, 'Chat error should propagate');
    });

    // 3. Task persistence
    test('Task CRUD and persistence', () => {
      const gw1 = createGateway({ providers: createMockProviders(), storage: testStorage });
      const t1 = gw1.addTask({ title: 'Task A', detail: 'Detail A' });
      const t2 = gw1.addTask({ title: 'Task B', detail: 'Detail B' });
      let list = gw1.listTasks();
      assert.strictEqual(list.length, 2);
      assert.strictEqual(list[0].title, 'Task A');

      gw1.completeTask(t1.id);
      list = gw1.listTasks();
      const completed = list.find(t => t.id === t1.id);
      assert.ok(completed.done);
      assert.ok(completed.completedAt);

      gw1.removeTask(t2.id);
      list = gw1.listTasks();
      assert.strictEqual(list.length, 1);
      assert.strictEqual(list[0].id, t1.id);

      // New gateway instance over same storage sees same state
      const gw2 = createGateway({ providers: createMockProviders(), storage: testStorage });
      const list2 = gw2.listTasks();
      assert.strictEqual(list2.length, 1);
      assert.strictEqual(list2[0].id, t1.id);
    });

    // 4. Usage accumulation and persistence
    test('Usage tracking', async () => {
      const mockProv = createMockProviders({
        chatResponses: [
          { result: { text: 'r1', usage: { promptTokens: 5, completionTokens: 7, totalTokens: 12 }, provider: 'mock', model: 'm1' } },
          { result: { text: 'r2', usage: { promptTokens: 3, completionTokens: 4, totalTokens: 7 }, provider: 'mock', model: 'm1' } },
          { result: { text: 'r3', usage: null, provider: 'mock', model: 'm1' } },
        ],
      });
      const gw = createGateway({ providers: mockProv, storage: testStorage });
      gw.registerProvider('mockU', 'Mock Usage');
      gw.setActiveProvider('mockU');

      await gw.chat([{ role: 'user', content: 'q1' }]);
      await gw.chat([{ role: 'user', content: 'q2' }]);
      await gw.chat([{ role: 'user', content: 'q3' }]);

      const usage = gw.getUsage();
      const agg = usage.mockU;
      assert.strictEqual(agg.requests, 3);
      assert.strictEqual(agg.promptTokens, 8);
      assert.strictEqual(agg.completionTokens, 11);
      assert.strictEqual(agg.totalTokens, 19);
      assert.ok(agg.lastUsedAt);

      // New instance sees persisted usage
      const gw2 = createGateway({ providers: mockProv, storage: testStorage });
      const usage2 = gw2.getUsage();
      assert.deepStrictEqual(usage2, usage);
    });

    // 5. Solnik prompt building
    test('Solnik system prompt formatting', () => {
      const state = {
        productName: 'FinWidget',
        capabilities: ['calc', 'report'],
        figures: { revenue: '$10M', users: 5000 },
        purchaseStatus: 'Owned',
      };
      const prompt = createGateway({ providers: createMockProviders(), storage: testStorage }).buildSolnikSystemPrompt(state);
      assert.ok(prompt.includes('Product: FinWidget'));
      assert.ok(prompt.includes('- calc'));
      assert.ok(prompt.includes('- report'));
      assert.ok(prompt.includes('revenue: $10M'));
      assert.ok(prompt.includes('users: 5000'));
      assert.ok(prompt.includes('Purchase Status: Owned'));
      assert.ok(prompt.includes('Use ONLY the supplied figures and capabilities'));
    });

    test('solnikAsk builds correct message order', async () => {
      let capturedMessages = null;
      const mockProv = createMockProviders({
        chatResponses: [
          {
            result: {
              text: 'answer',
              usage: { promptTokens: 1, completionTokens: 1, totalTokens: 2 },
              provider: 'mock',
              model: 'm1',
            },
          },
        ],
      });
      // Wrap chat to capture messages
      const originalChat = mockProv.chat;
      mockProv.chat = async (messages, opts) => {
        capturedMessages = messages;
        return originalChat(messages, opts);
      };
      const gw = createGateway({ providers: mockProv, storage: testStorage });
      gw.registerProvider('mockS', 'Mock Solnik');
      gw.setActiveProvider('mockS');

      const verified = {
        productName: 'ProdX',
        capabilities: ['A', 'B'],
        figures: { price: '$5' },
      };
      await gw.solnikAsk('What is the price?', verified, [{ role: 'assistant', content: 'previous' }]);
      assert.ok(Array.isArray(capturedMessages));
      assert.strictEqual(capturedMessages[0].role, 'system');
      assert.ok(capturedMessages[0].content.includes('Product: ProdX'));
      assert.strictEqual(capturedMessages[1].role, 'assistant');
      assert.strictEqual(capturedMessages[2].role, 'user');
    });

    // 6. Corrupt task storage handling
    test('Corrupt task storage does not crash', () => {
      testStorage.setItem('provadia.tasks.v1', 'not valid json');
      const gw = createGateway({ providers: createMockProviders(), storage: testStorage });
      const list = gw.listTasks(); // should be empty, not throw
      assert.deepStrictEqual(list, []);
    });

    // Summary
    const total = passCount + failCount;
    console.log(`SELF-TEST: ${passCount}/${total} PASS`);
    if (failCount > 0) process.exitCode = 1;
  }
})();
