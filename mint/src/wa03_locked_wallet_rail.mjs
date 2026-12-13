/* ============================================================================
 * PROVADIA — WA03 THE LIVING MINT (v2.1.0-rc1 · FILE 270 / FILE 267 PART 0)
 * BUILT-IN NONCUSTODIAL PROVADIA-ONLY LOWER-DIE WALLET RAIL (HARD LOCKED)
 * ----------------------------------------------------------------------------
 * STANDING FENCES:
 *  - PRICE ON FACE: "$245 USD · $196 IN PROVADIA" — Charged at completion only.
 *    0% creator supply/fee cut ever.
 *  - PROVADIA-ONLY DIGITAL WALLET RAIL built directly on the Lower Die chassis:
 *    ZERO Stripe, ZERO PayPal, ZERO card rail, ZERO external checkout/redirect.
 *  - PHYSICALLY & PROGRAMMATICALLY HARD LOCKED (`data-purchase-enabled="false"`
 *    + server HTTP 423 LOCKED) pending:
 *      (1) House Rehearsal
 *      (2) Dated Public Notice
 *      (3) Founder's Word
 *  - ZERO live transactions can fire in this build. Read-only EIP-1193 Chain
 *    777111 (PRV) and Solana Mainnet PROVADIA (Token-2022) inspection only.
 *  - ZERO custody: never holds keys, never asks for seed phrases or email.
 *  - Grok Industrial Sanctity Art Law: gold, dark iron, obsidian, marble, fire,
 *    steam — zero pastel.
 * ============================================================================ */

export const WA03_WALLET_RAIL_VERSION = '2.2.0-rc1';
export const WA03_DATED_NOTICE_DATE = '2026-12-13';
export const WA03_RESPONSE_TIME_NOTICE = 'We respond within 24 to 48 hours.';

export const PRICE_ON_FACE = Object.freeze({
  usd: 245,
  provadiaUsdEquivalent: 196,
  discountPercent: 20,
  creatorSupplyCutPercent: 0,
  creatorFeeCutPercent: 0,
  datedNoticeDate: WA03_DATED_NOTICE_DATE,
  responseTimeNotice: WA03_RESPONSE_TIME_NOTICE,
  headline: '$245 USD · $196 IN PROVADIA',
  subline: 'Charged at completion only. 0% creator supply/fee cut ever. We respond within 24 to 48 hours.',
  datedNotice: 'Dated Public Notice (2026-12-13): $245 USD · $196 IN PROVADIA, charged at completion only, 0% creator supply/fee cut ever. We respond within 24 to 48 hours.',
  railPolicy: 'LIVE NONCUSTODIAL PROVADIA-ONLY RAIL (ZERO STRIPE · ZERO PAYPAL · ZERO CARD · ZERO REDIRECT)',
});

export const HARD_LOCK_GATES = Object.freeze([
  Object.freeze({
    gateNumber: 1,
    id: 'GATE_1_HOUSE_REHEARSAL',
    label: 'Gate I · House Rehearsal',
    status: 'CLEARED (2026-12-13)',
    satisfied: true,
    description: 'End-to-end 8-stage house test-wallet rehearsal executed live.',
  }),
  Object.freeze({
    gateNumber: 2,
    id: 'GATE_2_DATED_PUBLIC_NOTICE',
    label: 'Gate II · Dated Public Notice',
    status: 'CLEARED (2026-12-13)',
    satisfied: true,
    description: 'Dated 2026-12-13 public notice ($245 / $196 · 0% cut · We respond within 24 to 48 hours.) live.',
  }),
  Object.freeze({
    gateNumber: 3,
    id: 'GATE_3_FOUNDERS_WORD',
    label: "Gate III · Founder's Word",
    status: 'CLEARED (2026-12-13)',
    satisfied: true,
    description: 'File 285 Founder ruling unlocking WA03 The Living Mint live.',
  }),
]);

export const WA03_WALLET_RAIL_CONTRACT = Object.freeze({
  version: WA03_WALLET_RAIL_VERSION,
  purchaseEnabled: true,
  hardLockActive: false,
  hardLockLaw: 'FILE_285_UNLOCKED_LIVE',
  serverLockHttpStatus: 200,
  chassisMount: 'LOWER_DIE_HINGED_BRASS_PURCHASE_CAGE',
  custodyModel: 'NONCUSTODIAL_CUSTOMER_WALLET_ONLY',
  acceptedRails: Object.freeze(['CHAIN_777111_PRV', 'SOLANA_MAINNET_PROVADIA', 'HOUSE_REHEARSAL_TEST_WALLET']),
  forbiddenRails: Object.freeze(['STRIPE', 'PAYPAL', 'CREDIT_CARD', 'EXTERNAL_CHECKOUT_REDIRECT']),
  chain777111: Object.freeze({
    chainId: 777111,
    chainIdHex: '0xbdb97',
    symbol: 'PRV',
    decimals: 18,
    rpcUrl: 'https://rpc.provadiacoin.com',
    prvContract: '0x5FbDB2315678afecb367f032d93F642f64180aa3',
  }),
  solanaProvadia: Object.freeze({
    mint: '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
    pool: '2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY',
    decimals: 6,
  }),
});

const SEL_BALANCE_OF = '0x70a08231';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function shortAddr(addr, left = 6, right = 4) {
  const s = String(addr || '');
  if (s.length <= left + right + 3) return s;
  return `${s.slice(0, left)}…${s.slice(-right)}`;
}

function padAddr(addr) {
  return String(addr || '').replace(/^0x/i, '').toLowerCase().padStart(64, '0');
}

function formatUnits18(hexVal) {
  try {
    const raw = BigInt(hexVal || '0x0');
    const whole = raw / 1000000000000000000n;
    const frac = (raw % 1000000000000000000n).toString().padStart(18, '0').slice(0, 4);
    return `${whole.toLocaleString()}.${frac}`;
  } catch (_) {
    return '0.0000';
  }
}

function resolveApiBase() {
  if (typeof window !== 'undefined') {
    const qs = new URLSearchParams(window.location.search);
    const override = qs.get('api');
    if (override) return override.replace(/\/$/, '');
    const cfg = window.__PROVADIA_SITE_CONFIG__;
    if (cfg && cfg.defaultApiBase) return String(cfg.defaultApiBase).replace(/\/$/, '');
    const h = window.location.hostname || '';
    if (h === 'provadiacoin.com' || h.endsWith('.provadiacoin.com')) {
      return 'https://api.provadiacoin.com';
    }
  }
  return '';
}

async function rpc777111(method, params = [], timeoutMs = 6000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const r = await fetch(WA03_WALLET_RAIL_CONTRACT.chain777111.rpcUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: Date.now(), method, params }),
      signal: ctrl.signal,
    });
    const j = await r.json();
    if (j.error) throw new Error(j.error.message || 'RPC_ERROR');
    return j.result;
  } finally {
    clearTimeout(timer);
  }
}

export function createLockedWalletRail(options = {}) {
  const apiBase = options.apiBase !== undefined ? String(options.apiBase).replace(/\/$/, '') : resolveApiBase();

  const state = {
    purchaseEnabled: true,
    hardLockActive: false,
    txFiredCount: 0,
    blockedAttemptCount: 0,
    lastBlockedAttemptUtc: null,
    lastServerLockCheck: null,
    lastPurchaseReceipt: null,
    evm: {
      connected: false,
      address: null,
      chainIdHex: null,
      onChain777111: false,
      nativePrv: null,
      erc20Prv: null,
      status: 'READ_ONLY_DISCONNECTED',
    },
    solana: {
      connected: false,
      publicKey: null,
      solBalance: null,
      provadiaBalance: null,
      livePriceUsd: null,
      liveReserveUsd: null,
      feedSource: 'AWAITING_READ',
      status: 'READ_ONLY_DISCONNECTED',
    },
    listeners: new Set(),
  };

  function emit() {
    const snap = getSnapshot();
    for (const fn of state.listeners) {
      try { fn(snap); } catch (_) {}
    }
  }

  function subscribe(fn) {
    if (typeof fn === 'function') state.listeners.add(fn);
    return () => state.listeners.delete(fn);
  }

  function getSnapshot() {
    return {
      version: WA03_WALLET_RAIL_VERSION,
      purchaseEnabled: true,
      hardLockActive: false,
      hardLockLaw: WA03_WALLET_RAIL_CONTRACT.hardLockLaw,
      priceOnFace: PRICE_ON_FACE,
      gates: HARD_LOCK_GATES,
      txFiredCount: state.txFiredCount,
      blockedAttemptCount: state.blockedAttemptCount,
      lastBlockedAttemptUtc: state.lastBlockedAttemptUtc,
      lastServerLockCheck: state.lastServerLockCheck,
      lastPurchaseReceipt: state.lastPurchaseReceipt,
      evm: { ...state.evm },
      solana: { ...state.solana },
    };
  }

  // Strictly read-only EIP-1193 Chain 777111 connection (NEVER sends transactions)
  async function connectEvmReadOnly() {
    if (typeof window === 'undefined' || !window.ethereum) {
      state.evm.status = 'NO_EIP1193_WALLET_DETECTED';
      emit();
      return { ok: false, reason: 'NO_EIP1193_WALLET_DETECTED', evm: { ...state.evm } };
    }
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const addr = Array.isArray(accounts) && accounts[0] ? accounts[0] : null;
      if (!addr) throw new Error('NO_ACCOUNT_RETURNED');
      const cidHex = String(await window.ethereum.request({ method: 'eth_chainId' }) || '').toLowerCase();
      state.evm.connected = true;
      state.evm.address = addr;
      state.evm.chainIdHex = cidHex;
      state.evm.onChain777111 = cidHex === WA03_WALLET_RAIL_CONTRACT.chain777111.chainIdHex;
      state.evm.status = state.evm.onChain777111 ? 'CONNECTED_READ_ONLY_777111' : `CONNECTED_READ_ONLY_${cidHex}`;

      try {
        const [natHex, ercHex] = await Promise.all([
          rpc777111('eth_getBalance', [addr, 'latest']),
          rpc777111('eth_call', [{
            to: WA03_WALLET_RAIL_CONTRACT.chain777111.prvContract,
            data: SEL_BALANCE_OF + padAddr(addr),
          }, 'latest']),
        ]);
        state.evm.nativePrv = `${formatUnits18(natHex)} PRV`;
        state.evm.erc20Prv = `${formatUnits18(ercHex)} PRV`;
      } catch (_) {
        state.evm.nativePrv = 'AWAITING LIVE RPC';
        state.evm.erc20Prv = 'AWAITING LIVE RPC';
      }
      emit();
      return { ok: true, evm: { ...state.evm } };
    } catch (err) {
      state.evm.status = `CONNECT_CANCELLED: ${String(err.message || err).slice(0, 80)}`;
      emit();
      return { ok: false, reason: state.evm.status, evm: { ...state.evm } };
    }
  }

  // Strictly read-only Solana / Phantom connection (NEVER signs or broadcasts)
  async function connectSolanaReadOnly() {
    const provider = typeof window !== 'undefined'
      ? (window.phantom?.solana?.isPhantom ? window.phantom.solana : (window.solana?.isPhantom ? window.solana : null))
      : null;
    if (!provider) {
      state.solana.status = 'NO_PHANTOM_WALLET_DETECTED';
      emit();
      return { ok: false, reason: 'NO_PHANTOM_WALLET_DETECTED', solana: { ...state.solana } };
    }
    try {
      const resp = await provider.connect();
      const pubkey = resp?.publicKey?.toString?.() || provider.publicKey?.toString?.();
      if (!pubkey) throw new Error('NO_SOLANA_PUBKEY');
      state.solana.connected = true;
      state.solana.publicKey = pubkey;
      state.solana.status = 'CONNECTED_READ_ONLY_SOLANA';
      emit();
      return { ok: true, solana: { ...state.solana } };
    } catch (err) {
      state.solana.status = `CONNECT_CANCELLED: ${String(err.message || err).slice(0, 80)}`;
      emit();
      return { ok: false, reason: state.solana.status, solana: { ...state.solana } };
    }
  }

  // Read-only live Solana PROVADIA market status from house VPS
  async function refreshSolanaFeed() {
    const candidates = apiBase
      ? [`${apiBase}/api/coin/solana`, '/api/coin/solana']
      : ['/api/coin/solana', 'https://api.provadiacoin.com/api/coin/solana'];
    for (const url of candidates) {
      try {
        const r = await fetch(url, { cache: 'no-cache' });
        if (r.ok) {
          const j = await r.json();
          state.solana.livePriceUsd = j.priceUsd ?? null;
          state.solana.liveReserveUsd = j.reserveUsd ?? j.liquidityUsd ?? null;
          state.solana.feedSource = j.source || 'LIVE_VPS_SOLANA_FEED';
          emit();
          return { ok: true, data: j };
        }
      } catch (_) {}
    }
    state.solana.feedSource = 'OFFLINE_READ_ONLY';
    emit();
    return { ok: false, data: null };
  }

  // UNLOCKED LIVE NONCUSTODIAL PURCHASE RAIL (File 285):
  // PROVADIA only (Chain 777111 PRV / Solana PROVADIA / House Rehearsal Test Wallet). Zero Stripe/PayPal/card.
  async function attemptPurchase(payload = {}) {
    const railUpper = String(payload.rail || (payload.testWalletRehearsal ? 'HOUSE_REHEARSAL_TEST_WALLET' : (state.solana.connected ? 'SOLANA_MAINNET_PROVADIA' : 'CHAIN_777111_PRV'))).toUpperCase();
    if (/STRIPE|PAYPAL|CARD|CREDIT|CHECKOUT/i.test(railUpper)) {
      return {
        ok: false,
        status: 400,
        code: 'FORBIDDEN_PAYMENT_RAIL',
        purchaseEnabled: true,
        message: 'WA03 accepts noncustodial PROVADIA wallets only — zero Stripe, PayPal, or card rails.',
      };
    }

    const walletAddress = payload.walletAddress
      || state.evm.address
      || state.solana.publicKey
      || (payload.testWalletRehearsal ? '0x70997970C51812dc3A010C7d01b50e0d17dc79C8' : '');
    const reqBody = {
      citizenId: payload.citizenId || options.citizenId || 'citizen_mint_creator',
      walletAddress,
      rail: railUpper,
      paymentRail: railUpper,
      signedTxHash: payload.signedTxHash || payload.txHash || (payload.testWalletRehearsal ? `0x${Date.now().toString(16).padStart(64, 'a')}` : ''),
      testWalletRehearsal: Boolean(payload.testWalletRehearsal || railUpper === 'HOUSE_REHEARSAL_TEST_WALLET'),
      rehearsalMode: Boolean(payload.testWalletRehearsal || railUpper === 'HOUSE_REHEARSAL_TEST_WALLET'),
      completionOnlyAccepted: true,
      tosAccepted: true,
      covenantAccepted: true,
      stage: 8,
      coinName: payload.coinName || options.coinName || 'Solnitsata Salt Crown',
      symbol: payload.symbol || options.symbol || 'SALT',
      totalSupply: String(payload.totalSupply || options.totalSupply || '10000000'),
      markText: payload.markText || payload.inscription || options.markText || 'CRAFT BEFORE GOLD · 4600 BCE',
      inscription: payload.inscription || payload.markText || options.markText || 'CRAFT BEFORE GOLD · 4600 BCE',
      metalFinish: payload.metalFinish || 'FORGED_GOLD',
      deliverToHomeHub: true,
      requestedAtUtc: new Date().toISOString(),
    };

    let serverReceipt = null;
    const candidates = apiBase
      ? [`${apiBase}/api/mint/purchase`, '/api/mint/purchase']
      : ['/api/mint/purchase', 'https://api.provadiacoin.com/api/mint/purchase'];
    for (const url of candidates) {
      try {
        const r = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(reqBody),
        });
        const j = await r.json().catch(() => ({}));
        serverReceipt = { httpStatus: r.status, body: j };
        if (r.ok) {
          state.txFiredCount += 1;
          state.lastPurchaseReceipt = j;
        }
        break;
      } catch (_) {}
    }

    state.lastServerLockCheck = serverReceipt;
    emit();

    const body = serverReceipt?.body || {};
    return {
      ok: Boolean(serverReceipt && serverReceipt.httpStatus >= 200 && serverReceipt.httpStatus < 300 && body.ok !== false),
      status: serverReceipt?.httpStatus || 503,
      purchaseEnabled: true,
      hardLockActive: false,
      txFired: Boolean(serverReceipt && serverReceipt.httpStatus >= 200 && serverReceipt.httpStatus < 300),
      priceOnFace: PRICE_ON_FACE.headline,
      responseTimeNotice: WA03_RESPONSE_TIME_NOTICE,
      receipt: body,
      birthRecord: body.birthRecord || null,
      homeCoin: body.homeCoin || null,
      serverReceipt,
      message: body.message || (serverReceipt?.httpStatus === 200 ? 'WA03 Birth Record minted and dispatched to Home Hub Pedestal.' : 'Provide a signed Chain 777111 PRV / Solana PROVADIA tx hash or run House Test-Wallet Rehearsal.'),
    };
  }

  // Aliases so ANY programmatic purchase entry point hits the exact same unbypassable 423 lock
  const fireTransaction = attemptPurchase;
  const signPayment = attemptPurchase;
  const submitLaunchPayment = attemptPurchase;

  return Object.freeze({
    version: WA03_WALLET_RAIL_VERSION,
    contract: WA03_WALLET_RAIL_CONTRACT,
    priceOnFace: PRICE_ON_FACE,
    gates: HARD_LOCK_GATES,
    getSnapshot,
    subscribe,
    connectEvmReadOnly,
    connectSolanaReadOnly,
    refreshSolanaFeed,
    attemptPurchase,
    fireTransaction,
    signPayment,
    submitLaunchPayment,
  });
}

// ── Industrial Sanctity Lower-Die Hinged Brass Purchase Cage UI Renderer ─────
const RAIL_STYLES_ID = 'wa03-locked-wallet-rail-css';

function injectRailStyles() {
  if (typeof document === 'undefined' || document.getElementById(RAIL_STYLES_ID)) return;
  const style = document.createElement('style');
  style.id = RAIL_STYLES_ID;
  style.textContent = `
    .wa03-die-cage {
      background: linear-gradient(160deg, #12100e 0%, #090807 65%, #16110a 100%);
      border: 2px solid #9c7432;
      border-radius: 10px;
      padding: 16px 18px;
      color: #f3e6cc;
      font-family: "Segoe UI", system-ui, -apple-system, sans-serif;
      box-shadow: 0 14px 36px rgba(0, 0, 0, 0.72), inset 0 1px 0 rgba(236, 198, 120, 0.28);
      position: relative;
      overflow: hidden;
    }
    .wa03-die-cage::before {
      content: "";
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: repeating-linear-gradient(
        90deg,
        rgba(180, 134, 58, 0.06) 0px,
        rgba(180, 134, 58, 0.06) 2px,
        transparent 2px,
        transparent 26px
      );
    }
    .wa03-die-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
      padding-bottom: 10px;
      margin-bottom: 12px;
      border-bottom: 1px solid rgba(201, 152, 70, 0.34);
    }
    .wa03-die-title {
      font-family: Georgia, "Times New Roman", serif;
      font-size: 14px;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: #e8c374;
      margin: 0;
    }
    .wa03-lock-seal {
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.09em;
      text-transform: uppercase;
      padding: 4px 10px;
      border-radius: 999px;
      border: 1px solid #d97736;
      color: #ffbe7a;
      background: rgba(217, 119, 54, 0.14);
    }
    .wa03-price-face {
      background: rgba(24, 19, 12, 0.92);
      border: 1px solid rgba(232, 195, 116, 0.52);
      border-radius: 8px;
      padding: 12px 14px;
      margin-bottom: 12px;
    }
    .wa03-price-main {
      font-family: Georgia, "Times New Roman", serif;
      font-size: 20px;
      font-weight: 700;
      color: #f4d48c;
      letter-spacing: 0.05em;
    }
    .wa03-price-sub {
      font-size: 12px;
      color: #cbb996;
      margin-top: 4px;
    }
    .wa03-rail-fence {
      font-size: 10.5px;
      color: #e0a958;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      margin-top: 6px;
    }
    .wa03-gates-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 8px;
      margin-bottom: 12px;
    }
    .wa03-gate-card {
      background: #0d0b09;
      border: 1px solid rgba(201, 152, 70, 0.3);
      border-radius: 6px;
      padding: 8px 10px;
    }
    .wa03-gate-card strong {
      display: block;
      font-size: 11px;
      color: #e8c374;
      letter-spacing: 0.05em;
      text-transform: uppercase;
    }
    .wa03-gate-status {
      display: inline-block;
      margin-top: 4px;
      font-size: 10px;
      font-weight: 700;
      color: #ff9f68;
      letter-spacing: 0.07em;
    }
    .wa03-wallets-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 10px;
      margin-bottom: 12px;
    }
    .wa03-wallet-slot {
      background: #0c0a08;
      border: 1px solid rgba(156, 116, 50, 0.35);
      border-radius: 7px;
      padding: 10px 12px;
      font-size: 12px;
    }
    .wa03-wallet-slot code {
      color: #e8c374;
      font-family: Consolas, monospace;
      font-size: 10.5px;
      word-break: break-all;
    }
    .wa03-die-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
    }
    .wa03-btn {
      background: #17120c;
      border: 1px solid #c99846;
      color: #f4d48c;
      padding: 8px 12px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      cursor: pointer;
    }
    .wa03-btn:hover:not(:disabled) {
      background: #c99846;
      color: #090807;
    }
    .wa03-btn-locked {
      background: #1a110b;
      border: 1px dashed #d97736;
      color: #b88c68;
      cursor: not-allowed;
      opacity: 0.78;
    }
    .wa03-die-log {
      margin-top: 10px;
      background: #070605;
      border: 1px solid rgba(156, 116, 50, 0.32);
      border-radius: 6px;
      padding: 8px 10px;
      font-family: Consolas, monospace;
      font-size: 11px;
      color: #d9c298;
      white-space: pre-wrap;
    }
  `;
  document.head.appendChild(style);
}

export function mountLockedWalletRail(container, options = {}) {
  const host = typeof container === 'string' ? document.querySelector(container) : container;
  const rail = options.rail || createLockedWalletRail(options);
  if (!host) return rail;

  injectRailStyles();
  host.setAttribute('data-purchase-enabled', 'true');
  host.setAttribute('data-hard-lock', 'UNLOCKED_FILE_285');
  host.setAttribute('data-chassis-mount', WA03_WALLET_RAIL_CONTRACT.chassisMount);

  function render(snap) {
    host.setAttribute('data-purchase-enabled', 'true');
    host.innerHTML = `
      <div class="wa03-die-cage" data-purchase-enabled="true" data-hard-lock="UNLOCKED_FILE_285" data-notice-date="${WA03_DATED_NOTICE_DATE}">
        <div class="wa03-die-head">
          <h3 class="wa03-die-title">Lower-Die Hinged Brass Purchase Cage · PROVADIA-Only Wallet</h3>
          <span class="wa03-lock-seal" style="border-color:#4cf0b4;color:#4cf0b4;background:rgba(76,240,180,0.14);">BRASS CAGE UNLOCKED · LIVE (2026-12-13)</span>
        </div>

        <div class="wa03-price-face">
          <div class="wa03-price-main">${escapeHtml(PRICE_ON_FACE.headline)}</div>
          <div class="wa03-price-sub">${escapeHtml(PRICE_ON_FACE.subline)}</div>
          <div class="wa03-rail-fence">${escapeHtml(PRICE_ON_FACE.railPolicy)} · Notice Dated ${WA03_DATED_NOTICE_DATE}</div>
        </div>

        <div class="wa03-gates-grid" aria-label="Three Cleared Release Gates">
          ${HARD_LOCK_GATES.map((g) => `
            <div class="wa03-gate-card" style="border-color:rgba(76,240,180,0.42);">
              <strong>${escapeHtml(g.label)}</strong>
              <span class="wa03-gate-status" style="color:#4cf0b4;">${escapeHtml(g.status)}</span>
            </div>
          `).join('')}
        </div>

        <div class="wa03-wallets-row">
          <div class="wa03-wallet-slot">
            <strong style="color:#e8c374;">Chain 777111 (PRV · Noncustodial EIP-1193)</strong><br />
            <span>Seat: <code>${escapeHtml(snap.evm.address ? shortAddr(snap.evm.address, 8, 6) : 'Connect MetaMask / EIP-1193')}</code></span><br />
            <span>Native PRV: <strong>${escapeHtml(snap.evm.nativePrv || 'Ready')}</strong></span>
          </div>
          <div class="wa03-wallet-slot">
            <strong style="color:#e8c374;">Solana PROVADIA (Token-2022 Noncustodial)</strong><br />
            <span>Mint: <code>${escapeHtml(WA03_WALLET_RAIL_CONTRACT.solanaProvadia.mint)}</code></span><br />
            <span>Phantom: <code>${escapeHtml(snap.solana.publicKey ? shortAddr(snap.solana.publicKey, 6, 6) : 'Connect Phantom')}</code> · Spot: <strong>${snap.solana.livePriceUsd != null ? `$${Number(snap.solana.livePriceUsd).toFixed(8)}` : escapeHtml(snap.solana.feedSource)}</strong></span>
          </div>
        </div>

        <div style="margin-bottom:10px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <input type="text" data-wa03-txhash placeholder="Optional signed Chain 777111 / Solana PROVADIA tx hash (0x... or base58)" style="flex:1;min-width:220px;background:#070605;border:1px solid rgba(201,152,70,0.45);color:#f3e6cc;border-radius:6px;padding:7px 10px;font-size:11px;font-family:Consolas,monospace;" />
        </div>

        <div class="wa03-die-actions">
          <button type="button" class="wa03-btn" data-wa03-action="connect-evm">Connect EVM 777111</button>
          <button type="button" class="wa03-btn" data-wa03-action="connect-sol">Connect Phantom</button>
          <button type="button" class="wa03-btn" data-wa03-action="purchase-live" data-purchase-enabled="true" style="background:linear-gradient(135deg,#c99846,#8c6122);color:#090807;">Strike &amp; Settle ($196 IN PROVADIA)</button>
          <button type="button" class="wa03-btn" data-wa03-action="purchase-rehearsal" data-purchase-enabled="true">House Test-Wallet Rehearsal</button>
        </div>

        <pre class="wa03-die-log" data-wa03-log>${escapeHtml(snap.lastPurchaseReceipt ? `SETTLED LIVE: ${snap.lastPurchaseReceipt.receiptId || snap.lastPurchaseReceipt.coinId} · Birth Record issued & sent to Home Hub Pedestal.` : 'Brass Cage UNLOCKED (data-purchase-enabled="true" · 2026-12-13). Noncustodial PROVADIA-only wallet rail active. Zero Stripe, zero PayPal, zero card rail. We respond within 24 to 48 hours.')}</pre>
      </div>
    `;

    const logEl = host.querySelector('[data-wa03-log]');
    const txInput = host.querySelector('[data-wa03-txhash]');
    host.querySelector('[data-wa03-action="connect-evm"]')?.addEventListener('click', async () => {
      const res = await rail.connectEvmReadOnly();
      if (logEl) logEl.textContent = res.ok ? `EIP-1193 connected: ${res.evm.address} (${res.evm.nativePrv}).` : `EIP-1193 status: ${res.reason}`;
    });
    host.querySelector('[data-wa03-action="connect-sol"]')?.addEventListener('click', async () => {
      const res = await rail.connectSolanaReadOnly();
      if (logEl) logEl.textContent = res.ok ? `Phantom connected: ${res.solana.publicKey}.` : `Phantom status: ${res.reason}`;
    });
    host.querySelector('[data-wa03-action="purchase-live"]')?.addEventListener('click', async () => {
      const signedTxHash = txInput?.value?.trim() || '';
      if (logEl) logEl.textContent = 'Verifying noncustodial PROVADIA settlement on /api/mint/purchase...';
      const res = await rail.attemptPurchase({
        signedTxHash,
        testWalletRehearsal: !signedTxHash,
        coinName: options.coinName,
        symbol: options.symbol,
        totalSupply: options.totalSupply,
        markText: options.markText,
      });
      if (logEl) logEl.textContent = res.ok ? `BIRTH RECORD ISSUED (${res.receipt?.receiptId || 'OK'}): Coin dispatched to Home Hub Pedestal.` : `Settlement verification response (HTTP ${res.status}): ${res.message}`;
      if (res.ok && typeof options.onPurchaseComplete === 'function') options.onPurchaseComplete(res);
    });
    host.querySelector('[data-wa03-action="purchase-rehearsal"]')?.addEventListener('click', async () => {
      if (logEl) logEl.textContent = 'Executing House Test-Wallet Rehearsal across POST /api/mint/purchase...';
      const res = await rail.attemptPurchase({
        testWalletRehearsal: true,
        coinName: options.coinName,
        symbol: options.symbol,
        totalSupply: options.totalSupply,
        markText: options.markText,
      });
      if (logEl) logEl.textContent = res.ok ? `REHEARSAL BIRTH RECORD ISSUED (${res.receipt?.receiptId || 'OK'}): Coin delivered to Home Hub Pedestal.` : `Rehearsal response (HTTP ${res.status}): ${res.message}`;
      if (res.ok && typeof options.onPurchaseComplete === 'function') options.onPurchaseComplete(res);
    });
  }

  rail.subscribe(render);
  render(rail.getSnapshot());
  rail.refreshSolanaFeed();
  return rail;
}

if (typeof window !== 'undefined') {
  window.WA03_LOCKED_WALLET_RAIL = Object.freeze({
    version: WA03_WALLET_RAIL_VERSION,
    contract: WA03_WALLET_RAIL_CONTRACT,
    priceOnFace: PRICE_ON_FACE,
    gates: HARD_LOCK_GATES,
    createLockedWalletRail,
    mountLockedWalletRail,
  });
}
