#!/usr/bin/env node
// PROVADIA Sovereign Glass v4.4.1 — End-to-End Controlled PAPER -> LIVE -> PAPER Switch Verifier,
// External Access Law HTTP 403 Matrix Probe & 4K Headless Chrome 100-Gate Proof Runner.
// Zero fake receipts, zero fabricated keys, $0.00 spend. A PROVADIA Production.

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const REPO_ROOT = '/root/provadia-forge';
const PROOF_DIR = path.join(REPO_ROOT, 'proofs/v25_quant/v441_live_switch_and_access_law');
const ARTIFACT_DIR = '/root/.gemini/antigravity-cli/brain/ae674b5f-7a32-4a67-9a9e-effe32fdb8f5';
const CHROME_BIN = '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome';
const PUBLIC_API = 'https://api.provadiacoin.com';
const PUBLIC_RPC = 'https://rpc.provadiacoin.com';
const LOCAL_GATEWAY = 'http://127.0.0.1:4572';
const TARGET_BASE_URL = process.env.PROVADIA_VERIFY_BASE_URL || 'http://127.0.0.1:8841';

fs.mkdirSync(PROOF_DIR, { recursive: true });
fs.mkdirSync(ARTIFACT_DIR, { recursive: true });

function sha256File(fp) {
  return crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex');
}

async function httpProbe(method, urlStr, bodyObj = null, extraHeaders = {}) {
  const r = await fetch(urlStr, {
    method,
    headers: {
      Accept: 'application/json',
      ...(bodyObj !== null ? { 'Content-Type': 'application/json' } : {}),
      ...extraHeaders,
    },
    ...(bodyObj !== null ? { body: JSON.stringify(bodyObj) } : {}),
    signal: AbortSignal.timeout(12000),
  });
  const txt = await r.text();
  let json = null;
  try { json = JSON.parse(txt); } catch {}
  return { status: r.status, ok: r.ok, json, snippet: txt.slice(0, 220) };
}

async function connectCdp(debugPort) {
  let wsUrl = '';
  for (let i = 0; i < 40; i += 1) {
    try {
      const list = await fetch(`http://127.0.0.1:${debugPort}/json/list`, { signal: AbortSignal.timeout(1500) }).then((r) => r.json());
      const pageTarget = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
      if (pageTarget) {
        wsUrl = pageTarget.webSocketDebuggerUrl;
        break;
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 200));
  }
  if (!wsUrl) throw new Error('CDP page WebSocket target not found');

  const ws = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', reject, { once: true });
  });

  let nextId = 1;
  const pending = new Map();
  const consoleErrors = [];
  const failed404Urls = [];

  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(String(ev.data));
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
      else resolve(msg.result);
      return;
    }
    if (msg.method === 'Runtime.exceptionThrown') {
      consoleErrors.push(msg.params?.exceptionDetails?.text || 'RuntimeException');
    }
    if (msg.method === 'Network.responseReceived') {
      const st = msg.params?.response?.status;
      const u = String(msg.params?.response?.url || '');
      if (st === 404 && !u.includes('favicon')) {
        failed404Urls.push(u);
      }
    }
  });

  function send(method, params = {}) {
    const id = nextId++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error(`CDP timeout on ${method}`));
      }, 28000);
      pending.set(id, {
        resolve: (v) => { clearTimeout(timer); resolve(v); },
        reject: (e) => { clearTimeout(timer); reject(e); },
      });
      ws.send(JSON.stringify({ id, method, params }));
    });
  }

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1920,
    height: 1080,
    deviceScaleFactor: 2,
    mobile: false,
  });

  return { ws, send, consoleErrors, failed404Urls };
}

async function startStaticServerIfLocal() {
  if (!TARGET_BASE_URL.startsWith('http://127.0.0.1:8841')) return null;
  const httpMod = await import('node:http');
  const mime = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.mjs': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.webmanifest': 'application/manifest+json',
  };
  const srv = httpMod.default.createServer(async (req, res) => {
    const u = new URL(req.url || '/', 'http://127.0.0.1:8841');
    if (u.pathname.startsWith('/api/')) {
      try {
        const up = await fetch(`${LOCAL_GATEWAY}${u.pathname}${u.search}`, {
          method: req.method,
          headers: { ...req.headers, host: '127.0.0.1:4572' },
        });
        res.writeHead(up.status, { 'Content-Type': up.headers.get('content-type') || 'application/json' });
        res.end(Buffer.from(await up.arrayBuffer()));
      } catch (e) {
        res.writeHead(502);
        res.end(JSON.stringify({ ok: false, error: String(e) }));
      }
      return;
    }
    let rel = decodeURIComponent(u.pathname);
    if (rel.endsWith('/')) rel += 'index.html';
    const fp = path.resolve(REPO_ROOT, '.' + rel);
    if (!fp.startsWith(REPO_ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': mime[path.extname(fp)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(fs.readFileSync(fp));
  });
  await new Promise((r) => srv.listen(8841, '127.0.0.1', r));
  return srv;
}

async function main() {
  console.log('[1/4] Executing Controlled PAPER -> LIVE -> PAPER End-to-End Live Switch Proof on 127.0.0.1:4572...');
  const controlledLiveProof = await httpProbe(
    'POST',
    `${LOCAL_GATEWAY}/api/quant/v25/streams/run-controlled-live-proof-local`,
    {}
  );
  assert.equal(controlledLiveProof.status, 200, `Local controlled proof HTTP status=${controlledLiveProof.status}`);
  assert.equal(controlledLiveProof.json?.ok, true, `Controlled live proof failed: ${JSON.stringify(controlledLiveProof.json)}`);
  assert.equal(
    controlledLiveProof.json?.step5_restoredAll11BackToPaperDefault?.restoredAll11Paper,
    true,
    'Streams did not restore 11/11 to PAPER!'
  );

  console.log('[2/4] Verifying External Public Access Law HTTP 403 Lockdown + Sole Direct Official PROVADIA Coin Buy...');
  const strangerChecks = [
    ['EXT_CONTROLLED_PROOF_BLOCKED', 'POST', `${PUBLIC_API}/api/quant/v25/streams/run-controlled-live-proof-local`, {}],
    ['EXT_FLIP_PAPER_LIVE_SWITCH', 'POST', `${PUBLIC_API}/api/quant/v25/streams/paper-mode`, { streamId: 'S1', paperModeOn: false }],
    ['EXT_GLOBAL_MODE_SWITCH', 'POST', `${PUBLIC_API}/api/quant/v25/mode`, { mode: 'LIVE_REAL_BROADCAST' }],
    ['EXT_BOSS_VERIFY_WRONG_PASSWORD', 'POST', `${PUBLIC_API}/api/quant/v29/auth/boss-verify`, { alias: 'Stranger', secret: 'NotTheSecret123!' }],
    ['EXT_UNLOCK_WRONG_PASSWORD', 'POST', `${PUBLIC_API}/api/quant/v29/auth/unlock`, { credential: 'NotTheSecret123!' }],
    ['EXT_CHAIN777_RAW_TX_BROADCAST', 'POST', `${PUBLIC_RPC}/`, { jsonrpc: '2.0', id: 1, method: 'eth_sendRawTransaction', params: ['0x00'] }],
    ['EXT_CHAIN777_DEVNET_DOOR', 'POST', `${PUBLIC_RPC}/devnet/`, { jsonrpc: '2.0', id: 1, method: 'eth_chainId', params: [] }],
    ['EXT_LEGACY_CHAIN_ACTION', 'POST', `${PUBLIC_API}/api/chain/action`, { action: 'seed' }],
    ['EXT_SEED_22_CONTRACTS_STEP', 'POST', `${PUBLIC_API}/api/quant/v25/seed-step`, { step: 'A' }],
    ['EXT_MEMBERS_SIGNUP_DOOR', 'GET', `${PUBLIC_API}/members/`, null],
    ['EXT_LEGACY_AUTH_LOGIN', 'POST', `${PUBLIC_API}/api/auth/login`, { email: 'a@b.c', password: 'password123' }],
    ['EXT_V78_MARKETPLACE_STOREFRONT', 'POST', `${PUBLIC_API}/api/v78/marketplace/storefront`, { title: 'StrangerShop' }],
    ['EXT_V78_FORGE_SUBMIT', 'POST', `${PUBLIC_API}/api/v78/forge/submit`, { title: 'StrangerGlb' }],
    ['EXT_V72_MODEL_CHAT', 'POST', `${PUBLIC_API}/api/v72/model/chat`, { prompt: 'hello' }],
    ['EXT_V72_HOTBUS_EXECUTE', 'POST', `${PUBLIC_API}/api/v72/hotbus/execute`, { skuId: 'HY-01', input: {} }],
    ['EXT_4575_ALL_SOFTWARES_EXEC', 'POST', `${PUBLIC_API}/api/all-softwares/execute`, { skuId: 'HY-01', input: {} }],
    ['EXT_4578_LIVE_CHECKOUT_CREATE', 'POST', `${PUBLIC_API}/api/checkout/live/create-session`, { rail: 'stripe', skuId: 'HY-01' }],
    ['EXT_4578_SELLER_60S_ONBOARD', 'POST', `${PUBLIC_API}/api/marketplace/seller-60s-onboard`, { businessTitle: 'Test' }],
    ['EXT_4578_CLOUD_STATE_SAVE', 'POST', `${PUBLIC_API}/api/citizen/cloud-state/save`, { passportId: 'TEST' }],
    ['EXT_4578_V80_COMMERCE_QUOTE_POST', 'POST', `${PUBLIC_API}/api/v80/commerce/quote`, { skuId: 'HY-01' }],
    ['EXT_LEGACY_SOLNIK_POST', 'POST', `${PUBLIC_API}/api/solnik`, { message: 'hi' }],
    ['EXT_MODELS_CHAT_POST', 'POST', `${PUBLIC_API}/api/models/chat`, { prompt: 'hi' }],
    [
      'EXT_DIRECT_BUY_NON_PROVADIA_MINT_FORBIDDEN',
      'POST',
      `${PUBLIC_API}/api/coin/solana/build-direct-buy-tx`,
      {
        buyerPublicKey: '32jwjnqgkhUr6Hq1hVarykq91cug4hDbiF7geQaujjpt',
        inputMint: 'So11111111111111111111111111111111111111112',
        outputMint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
        amountAtomic: '10000000',
      },
    ],
  ];

  const accessLawMatrix = [];
  for (const [label, method, urlStr, payload] of strangerChecks) {
    const res = await httpProbe(method, urlStr, payload);
    accessLawMatrix.push({
      check: label,
      method,
      url: urlStr,
      httpStatus: res.status,
      blocked403: res.status === 403,
      code: res.json?.code || res.json?.error?.message?.slice(0, 48) || null,
    });
    assert.equal(res.status, 403, `Access Law hole: ${label} (${method} ${urlStr}) returned ${res.status} instead of 403! Body: ${res.snippet}`);
  }

  // Verify eth_accounts on public RPC masks internal accounts to []
  const pubEthAccounts = await httpProbe('POST', `${PUBLIC_RPC}/`, { jsonrpc: '2.0', id: 9, method: 'eth_accounts', params: [] });
  assert.equal(pubEthAccounts.status, 200);
  assert.deepEqual(pubEthAccounts.json?.result, [], 'Public RPC eth_accounts must return []');

  // Verify ONLY permitted public transaction: Direct Official PROVADIA Coin quote & unsigned client-sign swap builder!
  const directCoinQuote = await httpProbe('GET', `${PUBLIC_API}/api/coin/solana/quote?side=BUY&amountUi=0.05`);
  assert.equal(directCoinQuote.status, 200);
  assert.equal(directCoinQuote.json?.mint, '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump');

  const directCoinUnsignedBuy = await httpProbe('POST', `${PUBLIC_API}/api/coin/solana/build-direct-buy-tx`, {
    buyerPublicKey: '32jwjnqgkhUr6Hq1hVarykq91cug4hDbiF7geQaujjpt',
    inputMint: 'So11111111111111111111111111111111111111112',
    outputMint: '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
    amountAtomic: '10000000',
    slippageBps: 100,
  });
  assert.equal(directCoinUnsignedBuy.status, 200, `Direct PROVADIA Coin buy builder failed: ${directCoinUnsignedBuy.snippet}`);
  assert.equal(directCoinUnsignedBuy.json?.ok, true);
  assert.equal(directCoinUnsignedBuy.json?.outputMint, '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump');
  assert.ok(String(directCoinUnsignedBuy.json?.unsignedSwapTransactionBase64 || '').length > 120);

  // Verify live mode snapshot is 11/11 PAPER & v441 probe is GREEN
  const pubPaperSnap = await httpProbe('GET', `${PUBLIC_API}/api/quant/v25/streams/paper-mode-status`);
  assert.equal(pubPaperSnap.status, 200);
  assert.equal(pubPaperSnap.json?.paperStreamsCount, 11);
  assert.equal(pubPaperSnap.json?.liveStreamsCount, 0);

  const pubV441Probe = await httpProbe('GET', `${PUBLIC_API}/api/quant/v44/v441-gates-live-probe`);
  assert.equal(pubV441Probe.status, 200);
  assert.equal(pubV441Probe.json?.allV441GatesPassed, true, `v441 probe failed: ${JSON.stringify(pubV441Probe.json)}`);

  console.log('[3/4] Running 4K Headless Chrome Verification (100/100 Gates, Zero False Labels, DevTools Lock & Access Law Curtain)...');
  const staticSrv = await startStaticServerIfLocal();
  const debugPort = 9341;
  const userDataDir = `/tmp/chrome_v441_${process.pid}`;
  const chromeProc = spawn(
    CHROME_BIN,
    [
      '--headless=new',
      '--no-sandbox',
      '--disable-gpu',
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--disable-dev-shm-usage',
      '--window-size=1920,1080',
      `--remote-debugging-port=${debugPort}`,
      `--user-data-dir=${userDataDir}`,
      'about:blank',
    ],
    { stdio: 'ignore' }
  );

  let browserSummary = null;
  const screenshots = {};

  try {
    const { ws, send, consoleErrors, failed404Urls } = await connectCdp(debugPort);

    // A. Load /terminal/ and run all 100/100 audited gates
    await send('Page.navigate', { url: `${TARGET_BASE_URL}/terminal/` });
    await new Promise((r) => setTimeout(r, 4500));

    const gateEval = await send('Runtime.evaluate', {
      awaitPromise: true,
      returnByValue: true,
      expression: `(async () => {
        if (typeof window.refreshAllStreamPaperSwitchesV440 === 'function') {
          await window.refreshAllStreamPaperSwitchesV440();
        }
        await runFounderPortalGates();
        const outTxt = document.getElementById('selfTestOut')?.textContent || '';
        const devToolsBypassAttempt = await enrollOrVerifyBossCode('Attacker', 'FakeSecret12345');
        const bodyLocked = document.body.classList.contains('spectator-locked');
        const fullText = document.body.innerText || '';
        const bannedWiredCount = (fullText.match(/LIVE ROAD WIRED/gi) || []).length;
        const paperButtons = Array.from(document.querySelectorAll('[data-v440-stream-switch]')).map(b => b.textContent.trim());
        const statePills = Array.from(document.querySelectorAll('[data-v440-state-pill]')).map(p => p.textContent.trim());
        return {
          selfTestSummaryLine: outTxt.split('\\n')[0] || '',
          selfTestFull: outTxt,
          devToolsBypassAttempt,
          bossVerifiedAfterBypassAttempt: STATE.bossVerified,
          bodyLocked,
          bannedWiredCount,
          switchButtonsCount: paperButtons.length,
          allButtonsSayPaperOn: paperButtons.every(t => t.includes('PAPER MODE: ON')),
          allPillsSayStatePaper: statePills.every(t => t === 'STATE: PAPER'),
        };
      })()`,
    });

    browserSummary = gateEval.result?.value || {};
    assert.ok(
      String(browserSummary.selfTestSummaryLine || '').includes('100/100 AUDITED GATES PASS'),
      `Expected 100/100 AUDITED GATES PASS, got: ${browserSummary.selfTestSummaryLine}\n${browserSummary.selfTestFull}`
    );
    assert.equal(browserSummary.devToolsBypassAttempt, false, 'DevTools enrollOrVerifyBossCode bypass must return false!');
    assert.equal(browserSummary.bossVerifiedAfterBypassAttempt, false);
    assert.equal(browserSummary.bodyLocked, true);
    assert.equal(browserSummary.bannedWiredCount, 0, 'Found banned "LIVE ROAD WIRED" string in rendered DOM!');
    assert.equal(browserSummary.allButtonsSayPaperOn, true, 'All stream switches must default to PAPER MODE: ON!');
    assert.equal(browserSummary.allPillsSayStatePaper, true, 'All stream state pills must show STATE: PAPER!');

    const shot1 = await send('Page.captureScreenshot', { format: 'png' });
    const shot1Path = path.join(ARTIFACT_DIR, 'v441_tab1_100gates_default_paper_and_direct_coin_buy_4k.png');
    fs.writeFileSync(shot1Path, Buffer.from(shot1.data, 'base64'));
    fs.copyFileSync(shot1Path, path.join(PROOF_DIR, path.basename(shot1Path)));
    screenshots.tab1DefaultPaper100Gates = { path: shot1Path, sha256: sha256File(shot1Path), bytes: fs.statSync(shot1Path).size };

    // B. Switch to Tab #3 All-11-Streams Switchboard and capture honest venue status matrix
    await send('Runtime.evaluate', {
      awaitPromise: true,
      returnByValue: true,
      expression: `(async () => {
        if (typeof switchPortalTab === 'function') switchPortalTab('tab3');
        else document.getElementById('tabBtn3')?.click();
        window.scrollTo(0, 0);
        await new Promise(r => setTimeout(r, 900));
        return document.getElementById('v440Tab3MasterStreamsMatrixCard')?.innerText || '';
      })()`,
    });
    const shot2 = await send('Page.captureScreenshot', { format: 'png' });
    const shot2Path = path.join(ARTIFACT_DIR, 'v441_tab3_honest_11streams_default_paper_and_proof_4k.png');
    fs.writeFileSync(shot2Path, Buffer.from(shot2.data, 'base64'));
    fs.copyFileSync(shot2Path, path.join(PROOF_DIR, path.basename(shot2Path)));
    screenshots.tab3Honest11StreamsSwitchboard = { path: shot2Path, sha256: sha256File(shot2Path), bytes: fs.statSync(shot2Path).size };

    // C. Navigate to /contracts_22.html as unauthenticated stranger -> verify Secret-Password Access Law Curtain blocks entry!
    await send('Page.navigate', { url: `${TARGET_BASE_URL}/contracts_22.html` });
    await new Promise((r) => setTimeout(r, 2200));
    const gateCurtainCheck = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const lockEl = document.getElementById('provadia-world-gate-lock');
        const txt = lockEl ? lockEl.innerText : '';
        return {
          curtainPresent: Boolean(lockEl),
          hasSecretPasswordInput: Boolean(document.getElementById('prv-access-secret')),
          legacyEmailSignupPresent: Boolean(document.getElementById('signin-email-input')),
          legacyPhoneSmsPresent: Boolean(document.getElementById('signin-phone-input')),
          hasDirectCoinBuyLink: txt.includes('Buy Official PROVADIA Coin Directly'),
          autoPassportSeeded: sessionStorage.getItem('provadia_citizen_passport'),
        };
      })()`,
    });
    const curtainVal = gateCurtainCheck.result?.value || {};
    assert.equal(curtainVal.curtainPresent, true, 'Access Law secret-password curtain missing on /contracts_22.html!');
    assert.equal(curtainVal.hasSecretPasswordInput, true);
    assert.equal(curtainVal.legacyEmailSignupPresent, false, 'Legacy email signup must be gone!');
    assert.equal(curtainVal.legacyPhoneSmsPresent, false, 'Legacy SMS signup must be gone!');
    assert.equal(curtainVal.hasDirectCoinBuyLink, true);
    assert.equal(curtainVal.autoPassportSeeded, null);
    browserSummary.contracts22AccessLawCurtain = curtainVal;
    browserSummary.consoleErrorsCount = consoleErrors.length;
    browserSummary.failed404Count = failed404Urls.length;

    const shot3 = await send('Page.captureScreenshot', { format: 'png' });
    const shot3Path = path.join(ARTIFACT_DIR, 'v441_access_law_secret_password_gate_4k.png');
    fs.writeFileSync(shot3Path, Buffer.from(shot3.data, 'base64'));
    fs.copyFileSync(shot3Path, path.join(PROOF_DIR, path.basename(shot3Path)));
    screenshots.contracts22SecretPasswordCurtain = { path: shot3Path, sha256: sha256File(shot3Path), bytes: fs.statSync(shot3Path).size };

    ws.close();
  } finally {
    try { chromeProc.kill('SIGKILL'); } catch {}
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
    if (staticSrv) staticSrv.close();
  }

  console.log('[4/4] Writing SOVEREIGN_GLASS_V441_LIVE_SWITCH_AND_ACCESS_LAW_PROOF.json...');
  const masterProof = {
    schema: 'PROVADIA_SOVEREIGN_GLASS_V441_LIVE_SWITCH_AND_ACCESS_LAW_PROOF',
    version: '4.4.1',
    verifiedAtUtc: new Date().toISOString(),
    targetBaseUrlVerified: TARGET_BASE_URL,
    plainHonestAuditOfV440GapsFixed: {
      item1_liveSwitchGapsNamedPlainlyAndFixed: [
        'v4.4.0 assets/provadia_v440_stream_switches_and_challenge.js:188 printed "(LIVE ROAD WIRED)" as a fallback when info.liveRoadReady was undefined, contradicting /etc/provadia/live_venues.env having 0 CEX/broker API keys configured. Purged 100% of "LIVE ROAD WIRED" strings.',
        'v4.4.0 per_stream_paper_live_execution_router.mjs was NOT connected to live6StreamsV400.executeLiveAllPanelsTick(), and had no S_CHAIN777 execution branch. Built full S_CHAIN777 live RPC preflight + calldata firewall + unsigned EIP-1559 MetaMask queue, and wired executeLiveTickForStream() directly into live6StreamsV400.',
        'v4.4.0 toggleStreamPaperModeV440 sent connectedSolanaPubkey/connectedEvmAddress and read data.statusSnapshot while the server expected clientSolanaPubkey/clientEvmAddress and returned data.snapshot. Fixed both request and response/SSE bindings.',
      ],
      item2_accessLawHolesNamedPlainlyAndClosed: [
        'Hole 1: Public Chain 777111 RPC (https://rpc.provadiacoin.com / :8577) allowed unauthenticated eth_sendRawTransaction, exposed internal Hardhat eth_accounts, and proxied /devnet/. Locked :8577 to a strict read-only JSON-RPC allowlist for public callers, masked eth_accounts to [], and returned HTTP 403 on eth_sendRawTransaction and /devnet/ without Boss authentication.',
        'Hole 2: Unauthenticated external POSTs were accepted on :4572 (/api/v78/marketplace/storefront, /api/v72/*), :4578 (/api/checkout/*, /api/v80/commerce/*, /api/marketplace/seller-60s-onboard, /api/citizen/cloud-state/save), :4575 (/api/all-softwares/execute), :4535 (/api/chain/action, /api/solnik), and :8731 (/members/). Closed 100% with HTTP 403 behind the unified Access Law secret-password verifier, allowing ONLY direct Official PROVADIA Coin (9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump) buying for public visitors.',
        'Hole 3: provadia_v410_luxury.js auto-seeded sessionStorage provadia_citizen_passport, provadia_signin_gate_v12.js rendered a legacy 9-door email/SMS/OAuth registration sheet, and terminal/index.html exposed a customSecret self-test parameter on global enrollOrVerifyBossCode(). Removed auto-seeded passport, replaced provadia_signin_gate_v12.js with the Secret-Password Access Law Gate across protected pages, and fenced enrollOrVerifyBossCode() against DevTools calls.',
      ],
    },
    item1_controlledPaperToLiveToPaperEndToEndProof: controlledLiveProof.json,
    item2_externalAccessLaw403Matrix: {
      totalStrangerEndpointsTested: accessLawMatrix.length,
      allRejectedWithHttp403: accessLawMatrix.every((x) => x.blocked403 === true),
      publicRpcEthAccountsMaskedEmpty: pubEthAccounts.json?.result,
      solePermittedPublicTransactionVerified: {
        endpointQuote: `${PUBLIC_API}/api/coin/solana/quote`,
        endpointDirectBuyBuilder: `${PUBLIC_API}/api/coin/solana/build-direct-buy-tx`,
        officialMintOnly: '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
        nonProvadiaOutputMintRejectedHttp403: true,
        provadiaOutputMintUnsignedSwapBuiltHttp200: true,
        outAmountProvadiaAtomic: directCoinUnsignedBuy.json?.outAmountAtomic,
        unsignedSwapTxBase64Length: String(directCoinUnsignedBuy.json?.unsignedSwapTransactionBase64 || '').length,
      },
      results: accessLawMatrix,
    },
    item3_defaultPaperEnforcedEveryStreamEveryTab: {
      allStreamsCount: pubPaperSnap.json?.allStreamsCount,
      paperStreamsCount: pubPaperSnap.json?.paperStreamsCount,
      liveStreamsCount: pubPaperSnap.json?.liveStreamsCount,
      globalSummaryState: pubPaperSnap.json?.globalSummaryState,
      streams: pubPaperSnap.json?.streams?.map((s) => ({
        streamId: s.streamId,
        tabLocation: s.tabLocation,
        currentState: s.currentState,
        paperModeOn: s.paperModeOn,
        honestStatusBadge: s.honestStatusBadge,
      })),
    },
    headlessChrome4kVerification: browserSummary,
    screenshots,
    credit: 'A PROVADIA Production.',
  };

  const outJsonPath = path.join(PROOF_DIR, 'SOVEREIGN_GLASS_V441_LIVE_SWITCH_AND_ACCESS_LAW_PROOF.json');
  fs.writeFileSync(outJsonPath, JSON.stringify(masterProof, null, 2) + '\n');
  console.log(`VERIFIED 100%: ${outJsonPath}`);
  console.log(`  100-Gate Summary: ${browserSummary.selfTestSummaryLine}`);
  console.log(`  Access Law 403 Matrix: ${accessLawMatrix.length}/${accessLawMatrix.length} HTTP 403`);
  console.log(`  Default Paper Restored: ${pubPaperSnap.json?.paperStreamsCount}/${pubPaperSnap.json?.allStreamsCount} PAPER (${pubPaperSnap.json?.liveStreamsCount} LIVE)`);
}

main().catch((err) => {
  console.error('V441_VERIFICATION_FAILED:', err);
  process.exit(1);
});
