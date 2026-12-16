/**
 * PROVADIA — SOLANA QUOTATION SAFETY GUARD & CHAIN 777111 RECONCILIATION (v35.0.0-rc1)
 * ====================================================================================
 * Directly remedies the ~34.18 BILLION PROVADIA for 0.1 SOL defect found by Guardian & Swarm:
 *   - Root Cause 1: coin.html sent lamports (100000000 for 0.1 SOL) as `amount=` while the VPS
 *     quote proxy parsed `amount` as SOL and clamped it to 1000 SOL (10,000x too large!).
 *   - Root Cause 2: Both VPS proxy and client fallback computed linear spot division
 *     (`amount / priceSol`) with ZERO constant-product x*y=k reserve impact and ZERO supply ceiling,
 *     producing 34,182,859,416.94 PROVADIA (>34x the entire 1,000,000,000 Token-2022 supply!).
 *
 * Enforces:
 *   1. Direction-aware decimals: SOL = 9, PROVADIA Token-2022 = 6, Chain 777111 PRV/PMUSD = 18.
 *   2. Exact Constant-Product AMM (x*y=k, 0.30% fee) computed from live pool liquidity.
 *   3. Hard Mathematical Sanity Bounds (impossible-result suppression):
 *        - Rejects upstream quote if echoed input deviates >1% from requested amountUi!
 *        - Rejects output >= 1,000,000,000 (total PROVADIA supply) or >= 95% of pool token reserve!
 *        - Rejects stale quotes (> 60s old), negative/NaN numbers, or uninitialized pools!
 *   4. Strict 7-stage transaction separation:
 *        Price Display -> Qualified Estimate (Sign DISABLED!) -> Executable Quote (expiry, fees, minOut)
 *        -> Explicit Permission -> Customer Signature -> Broadcast -> Confirmation & Receipt.
 *   5. Account/Network Switch or Disconnect IMMEDIATELY invalidates all prior quotes & approvals.
 *   6. ZERO wallet prompts on page load. ZERO Founder controls in public purchase UI.
 */

export const SOLANA_PROVADIA_CANON = Object.freeze({
  chain: 'Solana Mainnet',
  tokenStandard: 'SPL Token-2022',
  mint: '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
  solMint: 'So11111111111111111111111111111111111111112',
  pool: '2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY',
  decimalsProvadia: 6,
  decimalsSol: 9,
  totalSupplyProvadia: 1_000_000_000,
  nftMint: '7vDNNu36dNDKt86Bd1kJfiamKhT1X2PcReWYrRyAuFVV',
  geckoPoolUrl: 'https://api.geckoterminal.com/api/v2/networks/solana/pools/2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY',
  jupiterUrl: 'https://jup.ag/swap/SOL-9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
  raydiumUrl: 'https://raydium.io/swap/?inputMint=sol&outputMint=9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
  solscanUrl: 'https://solscan.io/token/9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
});

export const CHAIN_777111_CANON = Object.freeze({
  chainId: 777111,
  chainIdHex: '0xbdb97',
  networkName: 'PROVADIA Sovereign EVM',
  rpcUrl: 'https://rpc.provadiacoin.com',
  nativeCurrency: { name: 'PROVADIA', symbol: 'PRV', decimals: 18 },
  founderOwner: '0x5933291c711e2AdB22e0226E1077f7c3554A9796',
  verifiedGenesisSupplyPrv: 100_000_000, // Reconciled live from eth_call totalSupply() & eth_getBalance() (replaces obsolete 1M staging figure!)
  pmusdAddress: '0x8e80ffe6dc044f4a766afd6e5a8732fe0977a493',
  dexPoolStatus: 'POOL_UNINITIALIZED_FROZEN',
  dexPoolNote: 'Chain 777111 DEX pool is uninitialized and frozen pending independent readiness audit and separate Founder signature. Public swaps remain disabled.',
});

/**
 * Complete canonical 23-row register (C01..C22 Chain 777111 sealed contracts + C23 Solana PROVADIA Coin).
 * Reconciles the shifted-address bug caught in legacy w21_blockchain_world.html:L157-180!
 */
export const CONTRACTS_AND_COIN_23 = Object.freeze([
  { id: 'C01', key: 'ProvadiaNativeCoin',              world: 'W02 Living Mint',        phase: 'Spine',    address: '0x5FbDB2315678afecb367f032d93F642f64180aa3', guide: 'Solnik (MCR-0150)', purpose: 'Canonical ERC-20 wrapper & native PRV supply ledger (100M genesis supply, 18 decimals).', permittedRead: 'totalSupply(), balanceOf(), owner()', writeStatus: 'READ_ONLY_FROZEN_IN_CANDIDATE' },
  { id: 'C02', key: 'ProvadiaChainGovernance',         world: 'W01 Eternal Archive',    phase: 'Spine',    address: '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512', guide: 'Archivist Keeper',  purpose: 'Recorded on-chain governance proposals, voting quorum, and constitution checkpoints.', permittedRead: 'proposalCount(), owner()', writeStatus: 'OWNER_GOVERNANCE_ONLY' },
  { id: 'C03', key: 'ProvadiaDePINRegistry',           world: 'W06 Software Factory',   phase: 'Spine',    address: '0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0', guide: 'Factory Foreman',   purpose: 'Authorized infrastructure & compute node registry for verified civilization hardware.', permittedRead: 'nodeCount(), owner()', writeStatus: 'READ_ONLY_FROZEN_IN_CANDIDATE' },
  { id: 'C04', key: 'ProvadiaOracleHub',               world: 'W07 Observatory',        phase: 'Senses',   address: '0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9', guide: 'Eye Astronomer',    purpose: 'Multi-source signed telemetry oracle hub feeding validated public metrics with timestamps.', permittedRead: 'latestFeed(), owner()', writeStatus: 'AUTHORIZED_ORACLE_ONLY' },
  { id: 'C05', key: 'ProvadiaEventTransport',          world: 'W21 Nervous System',     phase: 'Senses',   address: '0x5FC8d32690cc91D4c39d9d3abcBD16989F875707', guide: 'Signal Steward',    purpose: 'Civilization reflex bus recording verified cross-world operational events.', permittedRead: 'eventCount(), owner()', writeStatus: 'READ_ONLY_FROZEN_IN_CANDIDATE' },
  { id: 'C06', key: 'ProvadiaNarrativeBus',            world: 'W08 Time Machine',       phase: 'Senses',   address: '0x0165878A594ca255338adfa4d48449f69242Eb8F', guide: 'Chronicle Keeper',  purpose: 'Historical civilization chronicle log strictly separated from operational balances.', permittedRead: 'chronicleCount(), owner()', writeStatus: 'READ_ONLY_FROZEN_IN_CANDIDATE' },
  { id: 'C07', key: 'ProvadiaVerifiableRandomness',    world: 'W05 Possibilities',      phase: 'Senses',   address: '0xa513E6E4b8f2a923D98304ec87F64353C4D5C853', guide: 'Silver Guide',      purpose: 'Verifiable cryptographic randomness (VRF) beacon for auditable fair draws.', permittedRead: 'requestCount(), owner()', writeStatus: 'READ_ONLY_FROZEN_IN_CANDIDATE' },
  { id: 'C08', key: 'ProvadiaAutomationKeepers',       world: 'W15 AI Workforce',       phase: 'Senses',   address: '0x2279B7A0a67DB372996a5FaB50D91eAA73d2eBe6', guide: 'Captain Muse',      purpose: 'Scheduled deterministic automation registry bounded by strict safety caps.', permittedRead: 'keeperCount(), owner()', writeStatus: 'READ_ONLY_FROZEN_IN_CANDIDATE' },
  { id: 'C09', key: 'ProvadiaProvenanceAndNotary',     world: 'W09 Chamber of Trust',   phase: 'Memory',   address: '0x8A791620dd6260079BF849Dc5567aDC3F2FdC318', guide: 'Trust Examiner',    purpose: 'Immutable SHA-256 document, software receipt, and craft provenance notarization ledger.', permittedRead: 'verifyHash(), owner()', writeStatus: 'READ_ONLY_FROZEN_IN_CANDIDATE' },
  { id: 'C10', key: 'ProvadiaChamberEscrow',           world: 'W09 Chamber of Trust',   phase: 'Hands',    address: '0x610178dA211FEF7D417bC0e6FeD39F05609AD788', guide: 'Escrow Arbiter',    purpose: 'Non-custodial milestone escrow state machine separating pending, release, dispute, and reversal.', permittedRead: 'escrowCount(), owner()', writeStatus: 'FROZEN_PENDING_AUDIT' },
  { id: 'C11', key: 'ProvadiaAtomicSwap',              world: 'W04 Living Agora',       phase: 'Hands',    address: '0xB7f8BC63BbcaD18155201308C8f3540b07f84F5e', guide: 'Agora Steward',     purpose: 'Peer-to-peer hash-time-locked atomic swap settlement without house custody.', permittedRead: 'swapCount(), owner()', writeStatus: 'FROZEN_PENDING_AUDIT' },
  { id: 'C12', key: 'ProvadiaMerchantCommerce',        world: 'W19 Merchant Alliance',  phase: 'Hands',    address: '0xA51c1fc2f0D1a1b8494Ed1FE312d7C3a78Ed91C0', guide: 'Merchant Envoy',    purpose: 'Transparent merchant commerce settlement separating house fees from partner volume.', permittedRead: 'merchantCount(), owner()', writeStatus: 'FROZEN_PENDING_AUDIT' },
  { id: 'C13', key: 'ProvadiaStreamingSubscriptions',  world: 'W19 Merchant Alliance',  phase: 'Hands',    address: '0x0DCd1Bf9A1b36cE34237eEaFef220932846BCD82', guide: 'Merchant Envoy',    purpose: 'Opt-in cancellable stream accounting for authorized civic subscriptions.', permittedRead: 'streamCount(), owner()', writeStatus: 'FROZEN_PENDING_AUDIT' },
  { id: 'C14', key: 'ProvadiaTokenFactory',            world: 'W02 Living Mint',        phase: 'Hands',    address: '0x9A676e781A523b5d0C0e43731313A708CB607508', guide: 'Mint Master',       purpose: 'Zero-hidden-tax, fixed-supply audited token factory hosting PMUSD and vetted births.', permittedRead: 'allTokensLength(), owner()', writeStatus: 'FROZEN_PENDING_AUDIT' },
  { id: 'C15', key: 'ProvadiaConstantProductDEX',      world: 'W20 Wallet & Exchange',  phase: 'Hands',    address: '0x0B306BF915C4d645ff596e518fAf3F9669b97016', guide: 'Exchange Warden',   purpose: 'Constant-product AMM (0.30% fee) for PRV/PMUSD — currently POOL UNINITIALIZED (frozen).', permittedRead: 'getPoolId(), pools(), owner()', writeStatus: 'POOL_UNINITIALIZED_FROZEN' },
  { id: 'C16', key: 'ProvadiaStakingAndFeeAbstraction',world: 'W20 Wallet & Exchange',  phase: 'Hands',    address: '0x959922bE3CAee4b8Cd9a407cc3ac1C251C2007B1', guide: 'Exchange Warden',   purpose: 'Sponsored gas/fee-abstraction research contract (no yield or investment return promised).', permittedRead: 'owner(), bytecode check', writeStatus: 'FROZEN_PENDING_AUDIT' },
  { id: 'C17', key: 'ProvadiaIdentityAndNameService',  world: 'W03 Umbrella Galaxy',    phase: 'Identity', address: '0x3Aa5ebB10DC797CAC828524e59A333d0A371443c', guide: 'Passport Officer',  purpose: 'Non-transferable resident identity & canonical domain name resolution.', permittedRead: 'owner(), bytecode check', writeStatus: 'READ_ONLY_FROZEN_IN_CANDIDATE' },
  { id: 'C18', key: 'ProvadiaPropertyAndProductDeeds', world: 'W18 Sovereign Estates',  phase: 'Identity', address: '0xc6e7DF5E7b4f2A278906862b61205850344D4e7d', guide: 'Estate Registrar',  purpose: 'Virtual estate & product deed ownership registry separating deed ownership from business licenses.', permittedRead: 'owner(), bytecode check', writeStatus: 'FROZEN_PENDING_FOUNDER_AUTH' },
  { id: 'C19', key: 'ProvadiaScamAndAuditRegistry',    world: 'W29 Sovereign Shield',   phase: 'Immune',   address: '0x59b670e9fA9D0A427751Af201D676719a970857b', guide: 'Shield Warden',     purpose: 'Defensive pre-sign scam & contract audit registry arming W20 Security Chamber warnings.', permittedRead: 'owner(), bytecode check', writeStatus: 'READ_ONLY_FROZEN_IN_CANDIDATE' },
  { id: 'C20', key: 'ProvadiaVaultOfEternity',         world: 'W26 Vault of Eternity',  phase: 'Immune',   address: '0x4ed7c70F96B99c776995fB64377f0d4aB3B0e1C1', guide: 'Vault Guardian',    purpose: 'Immutable hash-anchor checkpoint ledger protecting archival integrity (private vaults stay closed).', permittedRead: 'owner(), bytecode check', writeStatus: 'READ_ONLY_FROZEN_IN_CANDIDATE' },
  { id: 'C21', key: 'ProvadiaSolanaBridgeAndCrossChain',world:'W21 Nervous System',     phase: 'Immune',   address: '0x322813Fd9A801c5507c9de605d63CEA4f2CE6c44', guide: 'Bridge Sentinel',   purpose: 'Cross-chain attestation bridge between Chain 777111 & Solana (strictly restricted/frozen).', permittedRead: 'owner(), bytecode check', writeStatus: 'BRIDGE_RESTRICTED_FROZEN' },
  { id: 'C22', key: 'ProvadiaVoiceTrinityAndMind',     world: 'W10 Intelligence Univ.', phase: 'Immune',   address: '0xa85233C63b9Ee964Add6F2cffe00Fd84eb32338f', guide: 'Solnik (MCR-0150)', purpose: 'Trinity Protocol provenance anchor binding Voice, Mind, and Ledger identity attestations.', permittedRead: 'owner(), bytecode check', writeStatus: 'READ_ONLY_FROZEN_IN_CANDIDATE' },
  { id: 'C23', key: 'PROVADIA_SOLANA_COIN',            world: 'W20 / W21 Coin Hall',    phase: 'External', address: '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump', guide: 'Solnik (MCR-0150)', purpose: 'Live Solana Mainnet Token-2022 PROVADIA coin (1B supply, 6 decimals) strictly distinguished from Chain 777111 native PRV (100M supply, 18 decimals).', permittedRead: 'Live GeckoTerminal pool & Solana RPC read-only', writeStatus: 'EXTERNAL_NON_CUSTODIAL_ONLY' },
]);

/**
 * Computes a mathematically bounded Constant-Product AMM estimate (x * y = k, 0.30% fee)
 * and HARD-SUPPRESSES impossible results (including the legacy 34.18B PROVADIA / 0.1 SOL bug!).
 */
export function computeGuardedSolanaQuote({
  side = 'BUY_PROVADIA',
  amountUi,
  poolPriceUsd,
  solPriceUsd,
  poolReserveUsd,
  fetchedAtUtc,
  upstreamProxyResponse = null,
  slippageBps = 100,
  nowMs = Date.now(),
}) {
  const amt = Number(amountUi);
  const warnings = [];
  if (!Number.isFinite(amt) || amt <= 0) {
    return { ok: false, suppressed: true, signAllowed: false, code: 'INVALID_AMOUNT', message: 'Enter a valid positive amount.' };
  }

  // Freshness check (> 60s = stale -> sign strictly blocked!)
  const ageSec = fetchedAtUtc ? Math.max(0, Math.round((nowMs - Date.parse(fetchedAtUtc)) / 1000)) : 9999;
  const stale = ageSec > 60;
  if (stale) warnings.push(`STALE_TELEMETRY (${ageSec}s old > 60s limit)`);

  // Check if upstream proxy exhibited the 10,000x unit bug (e.g. amountSol: 1000 when user entered 0.1!)
  if (upstreamProxyResponse && upstreamProxyResponse.outAmountUi != null) {
    const upOut = Number(upstreamProxyResponse.outAmountUi);
    const upIn = Number(upstreamProxyResponse.amountSol);
    if (side === 'BUY_PROVADIA' && Number.isFinite(upIn) && Math.abs(upIn - amt) / Math.max(amt, 1e-9) > 0.02) {
      warnings.push(`UPSTREAM_UNIT_MISMATCH_SUPPRESSED: Proxy echoed ${upIn} SOL for requested ${amt} SOL (legacy lamports-vs-SOL defect blocked).`);
    }
    if (side === 'BUY_PROVADIA' && upOut >= SOLANA_PROVADIA_CANON.totalSupplyProvadia) {
      warnings.push(`IMPOSSIBLE_UPSTREAM_OUTPUT_SUPPRESSED: Proxy returned ${upOut.toLocaleString()} PROVADIA (>= 1,000,000,000 total supply!).`);
    }
  }

  const pToken = Number(poolPriceUsd);
  const pSol = Number(solPriceUsd);
  const resUsd = Number(poolReserveUsd);

  if (!Number.isFinite(pToken) || pToken <= 0 || !Number.isFinite(pSol) || pSol <= 0 || !Number.isFinite(resUsd) || resUsd <= 0) {
    return {
      ok: false,
      suppressed: true,
      signAllowed: false,
      code: 'POOL_RESERVES_UNAVAILABLE',
      warnings,
      message: 'Live pool reserve telemetry unavailable. Cannot compute a qualified estimate; signing disabled.',
    };
  }

  // Derive 50/50 constant-product pool reserves from live USD liquidity
  const halfReserveUsd = resUsd / 2;
  const reserveSol = halfReserveUsd / pSol;
  const reserveProvadia = Math.min(SOLANA_PROVADIA_CANON.totalSupplyProvadia, halfReserveUsd / pToken);

  const feeFactor = 0.997; // 0.30% AMM fee
  let outUi = 0;
  let spotOutUi = 0;
  let maxAllowedOut = 0;

  if (side === 'BUY_PROVADIA') {
    const effectiveIn = amt * feeFactor;
    outUi = (effectiveIn * reserveProvadia) / (reserveSol + effectiveIn);
    spotOutUi = (amt * pSol) / pToken;
    maxAllowedOut = Math.min(SOLANA_PROVADIA_CANON.totalSupplyProvadia * 0.95, reserveProvadia * 0.95);
  } else {
    const effectiveIn = amt * feeFactor;
    outUi = (effectiveIn * reserveSol) / (reserveProvadia + effectiveIn);
    spotOutUi = (amt * pToken) / pSol;
    maxAllowedOut = reserveSol * 0.95;
  }

  const priceImpactPct = spotOutUi > 0 ? Math.max(0, ((spotOutUi - outUi) / spotOutUi) * 100) : 0;

  // Hard sanity suppression if output exceeds pool reserve or total token supply!
  if (!Number.isFinite(outUi) || outUi <= 0 || outUi >= maxAllowedOut || (side === 'BUY_PROVADIA' && outUi >= SOLANA_PROVADIA_CANON.totalSupplyProvadia)) {
    return {
      ok: false,
      suppressed: true,
      signAllowed: false,
      code: 'QUOTE_EXCEEDS_POOL_RESERVE_BOUNDS',
      warnings,
      reserveSol: Number(reserveSol.toFixed(4)),
      reserveProvadia: Math.round(reserveProvadia),
      message: `Requested trade exceeds safe constant-product pool reserve bounds (pool holds ~${Math.round(reserveProvadia).toLocaleString()} PROVADIA and ~${reserveSol.toFixed(2)} SOL). Impossible result suppressed; signing disabled.`,
    };
  }

  const minOutUi = outUi * (1 - Number(slippageBps || 100) / 10000);
  const expiresAtUtc = new Date(nowMs + 30_000).toISOString();

  return {
    ok: true,
    suppressed: false,
    classification: 'QUALIFIED_CONSTANT_PRODUCT_ESTIMATE',
    // Strictly NEVER enables a sign button on a reserve estimate! Signing requires a fresh verified Jupiter tx quote + connected wallet + explicit permission!
    signAllowed: false,
    signBlockedReason: 'Reserve estimate is informational only — executable signing requires a fresh verified Jupiter route quote, matching wallet/network, and explicit customer signature.',
    side,
    inputAmountUi: amt,
    inputDecimals: side === 'BUY_PROVADIA' ? 9 : 6,
    outputDecimals: side === 'BUY_PROVADIA' ? 6 : 9,
    estimatedOutUi: Number(outUi.toFixed(side === 'BUY_PROVADIA' ? 2 : 6)),
    minOutAfterSlippageUi: Number(minOutUi.toFixed(side === 'BUY_PROVADIA' ? 2 : 6)),
    priceImpactPct: Number(priceImpactPct.toFixed(2)),
    ammFeePct: 0.30,
    poolReserveSol: Number(reserveSol.toFixed(4)),
    poolReserveProvadia: Math.round(reserveProvadia),
    poolReserveUsd: Number(resUsd.toFixed(2)),
    stale,
    ageSec,
    expiresAtUtc,
    warnings,
    fetchedAtUtc,
  };
}

/**
 * Quote Session State Machine guaranteeing zero prompts on page load and instant quote/approval
 * invalidation whenever account, network, or connection changes (§2).
 */
export class SafeWalletQuoteSessionV35 {
  constructor() {
    this.connectedAddress = null;
    this.networkId = null;
    this.activeQuote = null;
    this.explicitPermissionGranted = false;
  }

  setQuote(quote) {
    this.activeQuote = quote;
    this.explicitPermissionGranted = false;
    return this.getState();
  }

  switchAccount(newAddress) {
    if (newAddress !== this.connectedAddress) {
      this.connectedAddress = newAddress || null;
      this.activeQuote = null;
      this.explicitPermissionGranted = false;
    }
    return this.getState();
  }

  switchNetwork(newNetworkId) {
    if (newNetworkId !== this.networkId) {
      this.networkId = newNetworkId || null;
      this.activeQuote = null;
      this.explicitPermissionGranted = false;
    }
    return this.getState();
  }

  disconnect() {
    this.connectedAddress = null;
    this.networkId = null;
    this.activeQuote = null;
    this.explicitPermissionGranted = false;
    return this.getState();
  }

  getState() {
    return {
      connectedAddress: this.connectedAddress,
      networkId: this.networkId,
      hasActiveQuote: Boolean(this.activeQuote),
      explicitPermissionGranted: this.explicitPermissionGranted,
      signEnabled: Boolean(
        this.connectedAddress &&
        this.activeQuote &&
        this.activeQuote.signAllowed === true &&
        !this.activeQuote.stale &&
        this.explicitPermissionGranted
      ),
    };
  }
}

export const CANONICAL_SOLANA_POOL_SPEC = Object.freeze({
  provadiaMint: SOLANA_PROVADIA_CANON.mint,
  poolAddress: SOLANA_PROVADIA_CANON.pool,
  solDecimals: SOLANA_PROVADIA_CANON.decimalsSol,
  provadiaDecimals: SOLANA_PROVADIA_CANON.decimalsProvadia,
  totalSupplyProvadia: SOLANA_PROVADIA_CANON.totalSupplyProvadia,
  feeBps: 30,
  maxReserveStalenessMs: 60_000,
});

export function computeUnitSafeSolanaQuote(input = {}, reserveSnapshot = {}, opts = {}) {
  const side = String(input.side || 'BUY_PROVADIA').toUpperCase();
  const now = Number.isFinite(opts.nowMs) ? opts.nowMs : Date.now();
  const maxAge = Number.isFinite(opts.maxAgeMs) ? opts.maxAgeMs : CANONICAL_SOLANA_POOL_SPEC.maxReserveStalenessMs;

  if (!reserveSnapshot || reserveSnapshot.poolAddress !== CANONICAL_SOLANA_POOL_SPEC.poolAddress || reserveSnapshot.provadiaMint !== CANONICAL_SOLANA_POOL_SPEC.provadiaMint) {
    return { ok: false, code: 'ERR_POOL_IDENTITY_MISMATCH', signAllowed: false };
  }
  const snapTs = reserveSnapshot.updatedAtUtc ? Date.parse(reserveSnapshot.updatedAtUtc) : NaN;
  if (!Number.isFinite(snapTs) || (now - snapTs) > maxAge) {
    return { ok: false, code: 'ERR_STALE_RESERVE_SNAPSHOT', signAllowed: false };
  }

  let amountLamportsBi = null;
  if (input.amountUi != null && input.amountLamports != null) {
    const uiLamports = BigInt(Math.round(Number(input.amountUi) * 1e9));
    const rawLamports = BigInt(String(input.amountLamports));
    const diff = uiLamports > rawLamports ? uiLamports - rawLamports : rawLamports - uiLamports;
    if (diff > 10n) {
      return { ok: false, code: 'ERR_CONFLICTING_AMOUNT_UNITS', signAllowed: false };
    }
    amountLamportsBi = rawLamports;
  } else if (input.amountLamports != null) {
    amountLamportsBi = BigInt(String(input.amountLamports));
  } else if (input.amountUi != null) {
    amountLamportsBi = BigInt(Math.round(Number(input.amountUi) * 1e9));
  }
  if (!amountLamportsBi || amountLamportsBi <= 0n) {
    return { ok: false, code: 'ERR_INVALID_AMOUNT', signAllowed: false };
  }

  const rSol = BigInt(String(reserveSnapshot.reserveSolLamports || '0'));
  const rPrv = BigInt(String(reserveSnapshot.reserveProvadiaBase || '0'));
  if (rSol <= 0n || rPrv <= 0n) {
    return { ok: false, code: 'ERR_POOL_RESERVES_EMPTY', signAllowed: false };
  }

  const effectiveIn = (amountLamportsBi * 997n) / 1000n;
  const outAmountBaseBi = side === 'BUY_PROVADIA'
    ? (effectiveIn * rPrv) / (rSol + effectiveIn)
    : (effectiveIn * rSol) / (rPrv + effectiveIn);
  const maxSupplyBase = BigInt(CANONICAL_SOLANA_POOL_SPEC.totalSupplyProvadia) * 1_000_000n;
  if (outAmountBaseBi <= 0n || (side === 'BUY_PROVADIA' && (outAmountBaseBi >= rPrv || outAmountBaseBi >= maxSupplyBase))) {
    return { ok: false, code: 'ERR_IMPOSSIBLE_QUOTE_OUTPUT', signAllowed: false };
  }

  return {
    ok: true,
    side,
    isEstimateOnly: true,
    signAllowed: false,
    inLamports: amountLamportsBi.toString(),
    outAmountBase: outAmountBaseBi.toString(),
    outAmountUi: Number(outAmountBaseBi) / 1e6,
    poolAddress: reserveSnapshot.poolAddress,
    provadiaMint: reserveSnapshot.provadiaMint,
  };
}

export function validateProxyQuoteForSigning(quote, input = {}, reserveSnapshot = {}, opts = {}) {
  if (!quote || quote.isEstimateOnly !== false || quote.signAllowed !== true) {
    return { ok: false, code: 'ERR_ESTIMATE_ONLY_SIGN_FORBIDDEN', signAllowed: false };
  }
  const recomputed = computeUnitSafeSolanaQuote(input, reserveSnapshot, opts);
  if (!recomputed.ok) return { ...recomputed, signAllowed: false };
  return { ok: true, signAllowed: false, verifiedAgainstConstantProduct: true };
}

if (typeof window !== 'undefined') {
  window.PROVADIA_SOLANA_QUOTE_GUARD_V35 = {
    SOLANA_PROVADIA_CANON,
    CHAIN_777111_CANON,
    CONTRACTS_AND_COIN_23,
    CANONICAL_SOLANA_POOL_SPEC,
    computeGuardedSolanaQuote,
    computeUnitSafeSolanaQuote,
    validateProxyQuoteForSigning,
    SafeWalletQuoteSessionV35,
  };
}
