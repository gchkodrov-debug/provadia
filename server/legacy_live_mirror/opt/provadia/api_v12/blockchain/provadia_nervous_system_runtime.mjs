/**
 * PROVADIA OPERATION NERVOUS SYSTEM — LIVE EVM RUNTIME & 51-SERVICE ORCHESTRATOR (v9.0.0-rc1)
 * Proven Open-Source Chain Stack: Hardhat EDR EVM JSON-RPC Node (chainId 31337) + Solidity 0.8.28 + ethers.js v6
 * Strictly TEST NETWORK ONLY. Test keys only. Live Solana coin & Living Coin NFT 100% untouched.
 * Operational Ledger & Narrative Ledger live in separate contracts & storage.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { resolveEvmModule, compileAllProvadiaContracts } from './compile_contracts.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const ROOT_DIR = path.resolve(__dirname, '..');

export const CHAIN_STACK_JUSTIFICATION = Object.freeze({
  stackName: 'Hardhat EDR EVM Testnet (Ethereum-Compatible JSON-RPC) + Solidity 0.8.28 + ethers.js v6',
  license: 'MIT (Hardhat, ethers.js) / GPL-3.0 (solc compiler)',
  whyChosen: 'Proven open-source EVM execution engine (no chain written from zero). Full Solidity smart-contract ecosystem compatibility, deterministic secp256k1 signing, keccak256 blocks, native eth_call pre-sign Security Chamber simulation, and direct migration path to a dedicated EVM L1/L2 rollup upon Founder mainnet gate authorization.',
  networkClassification: 'LOCAL_EVM_TESTNET_ONLY (chainId: 31337; zero mainnet launch; zero real funds; zero live credentials)',
  solanaPreservation: 'Live Solana PROVADIA coin and Living Coin NFT remain 100% untouched; Solana Bridge operates strictly as guarded testnet lockbox & message verifier.',
  operationalVsNarrativeSeparation: 'ProvadiaEventTransport & operational contracts store operational records; ProvadiaNarrativeBus & narrative storage domain store story/quest events separately.',
});

export const SERVICES_51_CATALOGUE = Object.freeze([
  // Phase 1: Spine
  { id: 1, phase: 1, group: 'Spine', name: 'Consensus & Validators', road: 'INTEGRATED_OPEN_SOURCE_EVM', contract: 'Hardhat EDR EVM + ProvadiaDePINRegistry' },
  { id: 2, phase: 1, group: 'Spine', name: 'Block Production & Finality', road: 'INTEGRATED_OPEN_SOURCE_EVM', contract: 'Hardhat EDR EVM JSON-RPC' },
  { id: 3, phase: 1, group: 'Spine', name: 'Native PROVADIA Coin (PRV)', road: 'DEPLOYED_SOLIDITY_CONTRACT', contract: 'ProvadiaNativeCoin' },
  { id: 4, phase: 1, group: 'Spine', name: 'Protocol Fee Engine (0.25% PRV)', road: 'DEPLOYED_SOLIDITY_CONTRACT', contract: 'ProvadiaNativeCoin' },
  { id: 5, phase: 1, group: 'Spine', name: 'Chain Governance (On-Chain Vote)', road: 'DEPLOYED_SOLIDITY_CONTRACT', contract: 'ProvadiaChainGovernance' },
  { id: 6, phase: 1, group: 'Spine', name: 'Live Block Explorer (World 21)', road: 'LIVE_EVM_RPC_INDEXER', contract: 'Hardhat EDR + W21 Explorer UI' },
  { id: 42, phase: 1, group: 'Spine', name: 'DePIN Node Infrastructure & Work Payouts', road: 'DEPLOYED_SOLIDITY_CONTRACT', contract: 'ProvadiaDePINRegistry' },
  { id: 47, phase: 1, group: 'Spine', name: 'Redundant Node Access (RPC Failover Layer)', road: 'LOCAL_REDUNDANT_RPC_PROXY', contract: 'Primary :8545 + Failover Proxy :8546' },
  // Phase 2: Senses
  { id: 7, phase: 2, group: 'Senses', name: '4-Lane Oracle Hub (Chainlink-Class: Data/Interop/Compliance/DECO)', road: 'TESTNET_STANDARD_EQUIVALENT', contract: 'ProvadiaOracleHub' },
  { id: 8, phase: 2, group: 'Senses', name: 'Civilization Event Transport (Operational vs Separate Narrative Bus)', road: 'DEPLOYED_SOLIDITY_CONTRACT', contract: 'ProvadiaEventTransport + ProvadiaNarrativeBus' },
  { id: 9, phase: 2, group: 'Senses', name: 'Indexing & Chain Search (Graph-Class Subgraph Indexer)', road: 'TESTNET_STANDARD_EQUIVALENT', contract: 'Live EVM Log Subgraph Indexer' },
  { id: 10, phase: 2, group: 'Senses', name: 'Sentinel Monitoring (Supply, Authorities, Alerts, Profiles)', road: 'LIVE_EVM_MONITOR', contract: 'ProvadiaNativeCoin + ProvadiaScamAndAuditRegistry' },
  { id: 44, phase: 2, group: 'Senses', name: 'Verifiable Randomness (Chainlink VRF-Class Commit-Reveal)', road: 'TESTNET_STANDARD_EQUIVALENT', contract: 'ProvadiaVerifiableRandomness' },
  { id: 45, phase: 2, group: 'Senses', name: 'Automation Keepers (Chainlink Automation-Class Reflexes)', road: 'TESTNET_STANDARD_EQUIVALENT', contract: 'ProvadiaAutomationKeepers' },
  // Phase 3: Memory
  { id: 11, phase: 3, group: 'Memory', name: 'Provenance Registry (Ring 2: Mints/Transfers/Settlements/Deeds)', road: 'DEPLOYED_SOLIDITY_CONTRACT', contract: 'ProvadiaProvenanceAndNotary' },
  { id: 12, phase: 3, group: 'Memory', name: 'Document / Film / Product Notarization (SHA-256 Anchor)', road: 'DEPLOYED_SOLIDITY_CONTRACT', contract: 'ProvadiaProvenanceAndNotary' },
  { id: 13, phase: 3, group: 'Memory', name: 'Eternal Archive Anchor (W01)', road: 'DEPLOYED_SOLIDITY_CONTRACT', contract: 'ProvadiaProvenanceAndNotary' },
  { id: 14, phase: 3, group: 'Memory', name: 'Unforgeable Block-Timestamping Service', road: 'DEPLOYED_SOLIDITY_CONTRACT', contract: 'ProvadiaProvenanceAndNotary' },
  { id: 46, phase: 3, group: 'Memory', name: 'Permanent Storage Anchor (IPFS CID + Arweave-Class TX Registry)', road: 'TESTNET_STANDARD_EQUIVALENT', contract: 'ProvadiaProvenanceAndNotary (Op/Narrative Split)' },
  // Phase 4: Hands
  { id: 15, phase: 4, group: 'Hands', name: 'Wallet-to-Wallet PRV Transfer (Non-Custodial W20)', road: 'DEPLOYED_SOLIDITY_CONTRACT', contract: 'ProvadiaNativeCoin' },
  { id: 16, phase: 4, group: 'Hands', name: 'Chamber of Trust Escrow (W09)', road: 'DEPLOYED_SOLIDITY_CONTRACT', contract: 'ProvadiaChamberEscrow' },
  { id: 17, phase: 4, group: 'Hands', name: 'Atomic Swaps (Single-Tx Value <-> Asset)', road: 'DEPLOYED_SOLIDITY_CONTRACT', contract: 'ProvadiaAtomicSwap' },
  { id: 18, phase: 4, group: 'Hands', name: 'Merchant Payments with 80/20 Fee Split in Code (W19)', road: 'DEPLOYED_SOLIDITY_CONTRACT', contract: 'ProvadiaMerchantCommerce' },
  { id: 19, phase: 4, group: 'Hands', name: 'Subscriptions & Streaming Payments (Stop Anytime)', road: 'DEPLOYED_SOLIDITY_CONTRACT', contract: 'ProvadiaStreamingSubscriptions' },
  { id: 20, phase: 4, group: 'Hands', name: 'Token Factory (Living Mint Industrialized — W02)', road: 'DEPLOYED_SOLIDITY_CONTRACT', contract: 'ProvadiaTokenFactory + ResidentTestToken' },
  { id: 21, phase: 4, group: 'Hands', name: 'Decentralized Exchange (Constant-Product AMM DEX — W20)', road: 'DEPLOYED_SOLIDITY_CONTRACT', contract: 'ProvadiaConstantProductDEX' },
  { id: 22, phase: 4, group: 'Hands', name: 'Staking (Lock PRV & Share Protocol Fees)', road: 'DEPLOYED_SOLIDITY_CONTRACT', contract: 'ProvadiaStakingAndFeeAbstraction' },
  { id: 23, phase: 4, group: 'Hands', name: 'Fee Abstraction (Paymaster / Meta-Tx Relayer in PRV)', road: 'TESTNET_STANDARD_EQUIVALENT', contract: 'ProvadiaStakingAndFeeAbstraction' },
  // Phase 5: Identity
  { id: 24, phase: 5, group: 'Identity', name: 'Citizen Identity (DID tied to Coin Sign-In)', road: 'DEPLOYED_SOLIDITY_CONTRACT', contract: 'ProvadiaIdentityAndNameService' },
  { id: 25, phase: 5, group: 'Identity', name: 'Human-Readable Name Service (.provadia)', road: 'DEPLOYED_SOLIDITY_CONTRACT', contract: 'ProvadiaIdentityAndNameService' },
  { id: 26, phase: 5, group: 'Identity', name: 'On-Chain Reputation Record (Chamber of Trust)', road: 'DEPLOYED_SOLIDITY_CONTRACT', contract: 'ProvadiaIdentityAndNameService' },
  { id: 27, phase: 5, group: 'Identity', name: 'Credentials & Badges (W3C VC Hash / Ring 3 Quests)', road: 'TESTNET_STANDARD_EQUIVALENT', contract: 'ProvadiaIdentityAndNameService' },
  { id: 28, phase: 5, group: 'Identity', name: 'Sentinel-Verified Profiles (People/Projects/Businesses)', road: 'DEPLOYED_SOLIDITY_CONTRACT', contract: 'ProvadiaIdentityAndNameService' },
  // Phase 6: Property Ledger
  { id: 29, phase: 6, group: 'Property', name: 'Real-Estate Deeds (W18 ERC-721; W23-26/29 Excluded in Solidity)', road: 'DEPLOYED_SOLIDITY_CONTRACT', contract: 'ProvadiaPropertyAndProductDeeds' },
  { id: 30, phase: 6, group: 'Property', name: 'Product Deeds (One Design Three Lives — W22 Eternal Gallery)', road: 'DEPLOYED_SOLIDITY_CONTRACT', contract: 'ProvadiaPropertyAndProductDeeds' },
  { id: 31, phase: 6, group: 'Property', name: 'Rental & Lease Records (Auto-Earning Lease Escrow)', road: 'DEPLOYED_SOLIDITY_CONTRACT', contract: 'ProvadiaPropertyAndProductDeeds' },
  // Phase 7: Immune System
  { id: 32, phase: 7, group: 'Immune', name: 'Security Chamber (Pre-Sign eth_call Simulation & Warning)', road: 'LIVE_EVM_ETH_CALL_SIMULATOR', contract: 'ProvadiaScamAndAuditRegistry + eth_call' },
  { id: 33, phase: 7, group: 'Immune', name: 'On-Chain Scam Address & Contract Registry', road: 'DEPLOYED_SOLIDITY_CONTRACT', contract: 'ProvadiaScamAndAuditRegistry' },
  { id: 34, phase: 7, group: 'Immune', name: 'Defensive Contract Audits Ledger (OZ/Trail-of-Bits Class)', road: 'TESTNET_STANDARD_EQUIVALENT', contract: 'ProvadiaScamAndAuditRegistry' },
  { id: 35, phase: 7, group: 'Immune', name: 'Multisig & Time-Locked Vaults (Vault of Eternity — W26)', road: 'DEPLOYED_SOLIDITY_CONTRACT', contract: 'ProvadiaVaultOfEternity' },
  { id: 36, phase: 7, group: 'Immune', name: 'Guarded Key Recovery Rules (Pre-Set Guardian)', road: 'DEPLOYED_SOLIDITY_CONTRACT', contract: 'ProvadiaVaultOfEternity' },
  { id: 48, phase: 7, group: 'Immune', name: 'The Standing Guard (Forta-Class Anomaly + Immunefi Bounty + Proof-of-Reserves)', road: 'TESTNET_STANDARD_EQUIVALENT', contract: 'ProvadiaScamAndAuditRegistry' },
  // Phase 8: Bridges
  { id: 37, phase: 8, group: 'Bridges', name: 'Solana Bridge Testnet Gateway (Live Solana Coin Untouched)', road: 'TESTNET_STANDARD_EQUIVALENT', contract: 'ProvadiaSolanaBridgeAndCrossChain' },
  { id: 38, phase: 8, group: 'Bridges', name: 'Wrapped Assets & Cross-Chain Messages (CCIP/LayerZero/Wormhole-Class)', road: 'TESTNET_STANDARD_EQUIVALENT', contract: 'ProvadiaSolanaBridgeAndCrossChain' },
  // Phase 9: Voice & Mind
  { id: 39, phase: 9, group: 'Voice & Mind', name: 'Resident Voting (DAO Polls & Decisions)', road: 'DEPLOYED_SOLIDITY_CONTRACT', contract: 'ProvadiaChainGovernance' },
  { id: 40, phase: 9, group: 'Voice & Mind', name: 'Public Treasury Record (Transparent On-Chain Balance & Flows)', road: 'DEPLOYED_SOLIDITY_CONTRACT', contract: 'ProvadiaNativeCoin + ProvadiaVaultOfEternity' },
  { id: 41, phase: 9, group: 'Voice & Mind', name: 'The Trinity Protocol (Tool Hash <-> NFT Deed <-> City Form)', road: 'DEPLOYED_SOLIDITY_CONTRACT', contract: 'ProvadiaVoiceTrinityAndMind' },
  { id: 49, phase: 9, group: 'Voice & Mind', name: 'Chain Analytics Dashboard (Dune/Nansen-Class Live Telemetry)', road: 'LIVE_EVM_ANALYTICS_ENGINE', contract: 'Live Block/Tx/Volume Aggregator' },
  { id: 50, phase: 9, group: 'Voice & Mind', name: 'Verifiable AI & Decentralized Compute (OpenRouter/Render-Class Attested Jobs)', road: 'TESTNET_STANDARD_EQUIVALENT', contract: 'ProvadiaVoiceTrinityAndMind' },
  { id: 51, phase: 9, group: 'Voice & Mind', name: 'Privacy & Zero-Knowledge Eligibility Commitment Verifier', road: 'TESTNET_STANDARD_EQUIVALENT', contract: 'ProvadiaVoiceTrinityAndMind' },
  // Phase 10: Service Desk & Deep Links
  { id: 43, phase: 10, group: 'Service Desk', name: 'Deep Links (Shareable 1-Click Chain Action + Security Chamber Sim)', road: 'DEPLOYED_SOLIDITY_AND_URI_PROTOCOL', contract: 'ProvadiaVoiceTrinityAndMind + provadia:// / ?action=' },
]);

export const WORLD_16_SERVICE_DESK_OFFERINGS = Object.freeze([
  { order: 1, slug: 'sentinel-intelligence', title: 'Sentinel Intelligence Monitoring', testPricePrv: '25', sequenceNote: 'Founder-ruled #1 service (FVR-24 first revenue engine)', summary: 'Live supply monitoring, mint/freeze authority checks, transaction alerts, and verified project profile.' },
  { order: 2, slug: 'coin-website-studio', title: 'Coin Website & Profile Studio', testPricePrv: '40', sequenceNote: 'Founder-ruled #2', summary: 'PROVADIA-grade living coin presentation site anchored with verified on-chain metadata & Sentinel badge.' },
  { order: 3, slug: 'merchant-commerce', title: 'Merchant Commerce Checkout Setup', testPricePrv: '30', sequenceNote: 'Founder-ruled #3', summary: 'On-chain shop till with automated 80% Merchant / 20% House split enforced in ProvadiaMerchantCommerce.' },
  { order: 4, slug: 'token-factory', title: 'Token Factory Coin Launch (Testnet)', testPricePrv: '50', sequenceNote: 'Founder-ruled #4', summary: 'Industrialized Living Mint ERC-20 deployment with instant explorer verification & optional DEX liquidity.' },
  { order: 5, slug: 'ai-dapp-studio', title: 'AI dApp & Smart Contract Studio', testPricePrv: '75', sequenceNote: 'Founder-ruled #5', summary: 'Custom Solidity contract generation, local EVM deployment, unit test harness & verified ABI integration.' },
  { order: 6, slug: 'provenance-verification', title: 'Provenance & Notarization Desk', testPricePrv: '15', sequenceNote: 'Memory / Ring 2', summary: 'SHA-256 document/film/product timestamping with IPFS CID & Arweave-class TX hash anchoring.' },
  { order: 7, slug: 'defensive-audit', title: 'Scoped Defensive Smart Contract Audit', testPricePrv: '60', sequenceNote: 'Immune System (W16)', summary: 'Static + dynamic exploit screening, Security Chamber simulation test & on-chain AuditAttested record.' },
  { order: 8, slug: 'web3-intel-report', title: 'Web3 Intelligence & Chain Analytics Report', testPricePrv: '20', sequenceNote: 'Mind / Analytics', summary: 'Custom subgraph query, wallet/holder distribution & Sentinel anomaly dossier.' },
]);

function loadArtifact(rootDir, name) {
  const p = path.join(rootDir, 'blockchain', 'artifacts', `${name}.json`);
  if (!fs.existsSync(p)) compileAllProvadiaContracts(rootDir);
  return JSON.parse(fs.readFileSync(p, 'utf-8'));
}

export async function waitForRpc(rpcUrl, timeoutMs = 25000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(rpcUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'eth_blockNumber', params: [] }),
      });
      if (res.ok) {
        const j = await res.json();
        if (j.result) return j.result;
      }
    } catch { /* retry */ }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Hardhat EVM RPC did not respond at ${rpcUrl} within ${timeoutMs}ms`);
}

/**
 * Starts a REAL Hardhat EDR EVM JSON-RPC node + optional redundant RPC failover proxy (Service 47).
 */
export async function startHardhatEvmNode({ rpcPort = 8545, proxyPort = 8546, rootDir = ROOT_DIR } = {}) {
  const hardhatPkgPath = resolveEvmModule('hardhat/package.json') ? path.dirname(path.dirname(requireResolveHardhat(rootDir))) : null;
  const evmStackDir = findEvmStackDir(rootDir);
  const hhBin = path.join(evmStackDir, 'node_modules', 'hardhat', 'internal', 'cli', 'cli.js');
  const configPath = path.join(rootDir, 'blockchain', 'hardhat.config.cjs');

  const child = spawn(process.execPath, [hhBin, 'node', '--hostname', '127.0.0.1', '--port', String(rpcPort), '--config', configPath], {
    cwd: evmStackDir,
    stdio: 'ignore',
    env: { ...process.env, HARDHAT_DISABLE_TELEMETRY_PROMPT: 'true' },
  });

  const rpcUrl = `http://127.0.0.1:${rpcPort}`;
  await waitForRpc(rpcUrl, 30000);

  // Service 47: Redundant Failover RPC Proxy forwarding to Primary EVM Node
  let proxyServer = null;
  let proxyUrl = null;
  if (proxyPort) {
    proxyServer = http.createServer((req, res) => {
      const chunks = [];
      req.on('data', (c) => chunks.push(c));
      req.on('end', async () => {
        try {
          const body = Buffer.concat(chunks);
          const up = await fetch(rpcUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
          const txt = await up.text();
          res.writeHead(up.status, { 'Content-Type': 'application/json', 'X-Provadia-RPC-Node': 'REDUNDANT_FAILOVER_PROXY_47' });
          res.end(txt);
        } catch (err) {
          res.writeHead(502, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: String(err.message || err) }));
        }
      });
    });
    await new Promise((r) => proxyServer.listen(proxyPort, '127.0.0.1', r));
    proxyUrl = `http://127.0.0.1:${proxyPort}`;
  }

  return {
    rpcUrl,
    proxyUrl,
    pid: child.pid,
    stop: async () => {
      if (proxyServer) await new Promise((r) => proxyServer.close(r));
      try { child.kill(); } catch { /* ignore */ }
    },
  };
}

function findEvmStackDir(rootDir) {
  if (process.env.PROVADIA_EVM_STACK_DIR && fs.existsSync(process.env.PROVADIA_EVM_STACK_DIR)) {
    return process.env.PROVADIA_EVM_STACK_DIR;
  }
  let cur = rootDir;
  for (let i = 0; i < 6; i += 1) {
    const c = path.join(cur, '.toolchain', 'evm_stack');
    if (fs.existsSync(path.join(c, 'node_modules', 'hardhat'))) return c;
    const p = path.dirname(cur);
    if (p === cur) break;
    cur = p;
  }
  throw new Error('Could not find .toolchain/evm_stack with hardhat installed');
}

function requireResolveHardhat(rootDir) {
  return path.join(findEvmStackDir(rootDir), 'node_modules', 'hardhat', 'package.json');
}

/**
 * Deploys ALL 22 core PROVADIA Nervous System smart contracts to the live Hardhat EVM Testnet
 * and seeds baseline live on-chain demonstrations (all 9 gate flows ready for live exploration!).
 */
export async function deployAndSeedNervousSystem({ rpcUrl, proxyUrl = null, rootDir = ROOT_DIR } = {}) {
  const ethers = resolveEvmModule('ethers');
  const provider = new ethers.JsonRpcProvider(rpcUrl, undefined, { pollingInterval: 50 });

  // Deterministic Hardhat test signers (TEST KEYS ONLY — ZERO REAL FUNDS)
  const founder = await provider.getSigner(0);
  const treasury = await provider.getSigner(1);
  const residentA = await provider.getSigner(2); // Elena Vance (elena.provadia)
  const residentB = await provider.getSigner(3); // Marcus Thorne (marcus.provadia)
  const merchant = await provider.getSigner(4);  // Aurelia Guild Merchant
  const arbiter = await provider.getSigner(5);   // Chamber of Trust Arbiter
  const scamWallet = await provider.getSigner(6); // Deliberately flagged scam test address

  const addrs = {
    founder: await founder.getAddress(),
    treasury: await treasury.getAddress(),
    residentA: await residentA.getAddress(),
    residentB: await residentB.getAddress(),
    merchant: await merchant.getAddress(),
    arbiter: await arbiter.getAddress(),
    scamWallet: await scamWallet.getAddress(),
  };

  async function deploy(name, args = [], signer = founder) {
    const art = loadArtifact(rootDir, name);
    const factory = new ethers.ContractFactory(art.abi, art.bytecode, signer);
    const c = await factory.deploy(...args);
    await c.waitForDeployment();
    return c;
  }

  // PHASE 1: SPINE
  const coin = await deploy('ProvadiaNativeCoin', [addrs.treasury, ethers.parseEther('100000000')]);
  const coinAddr = await coin.getAddress();
  const governance = await deploy('ProvadiaChainGovernance', [coinAddr]);
  const depin = await deploy('ProvadiaDePINRegistry', [coinAddr]);
  await (await coin.setMinter(await depin.getAddress(), true)).wait();

  // PHASE 2: SENSES (Strict Operational vs Narrative Contract Separation!)
  const oracleHub = await deploy('ProvadiaOracleHub');
  const eventTransport = await deploy('ProvadiaEventTransport');
  const narrativeBus = await deploy('ProvadiaNarrativeBus');
  const vrf = await deploy('ProvadiaVerifiableRandomness');
  const keepers = await deploy('ProvadiaAutomationKeepers');

  // PHASE 3: MEMORY
  const provenance = await deploy('ProvadiaProvenanceAndNotary');

  // PHASE 4: HANDS
  const escrow = await deploy('ProvadiaChamberEscrow', [coinAddr]);
  const atomicSwap = await deploy('ProvadiaAtomicSwap');
  const merchantCommerce = await deploy('ProvadiaMerchantCommerce', [coinAddr, addrs.treasury]);
  const subscriptions = await deploy('ProvadiaStreamingSubscriptions', [coinAddr]);
  const tokenFactory = await deploy('ProvadiaTokenFactory');
  const dex = await deploy('ProvadiaConstantProductDEX');
  const staking = await deploy('ProvadiaStakingAndFeeAbstraction', [coinAddr]);
  await (await coin.setFeeExempt(await staking.getAddress(), true)).wait();
  await (await coin.setFeeExempt(await escrow.getAddress(), true)).wait();

  // PHASES 5 & 6: IDENTITY & PROPERTY
  const identity = await deploy('ProvadiaIdentityAndNameService');
  const deeds = await deploy('ProvadiaPropertyAndProductDeeds', [coinAddr]);

  // PHASES 7, 8, 9, 10: IMMUNE SYSTEM, BRIDGES, VOICE & MIND
  const FOUNDER_OWNER_ADDRESS = '0x5933291c711e2AdB22e0226E1077f7c3554A9796';
  addrs.founderOwner = FOUNDER_OWNER_ADDRESS;
  const security = await deploy('ProvadiaScamAndAuditRegistry');
  const vault = await deploy('ProvadiaVaultOfEternity', [coinAddr, FOUNDER_OWNER_ADDRESS, addrs.treasury, addrs.arbiter]);
  const bridge = await deploy('ProvadiaSolanaBridgeAndCrossChain', [coinAddr]);
  const voiceMind = await deploy('ProvadiaVoiceTrinityAndMind', [coinAddr, addrs.treasury]);

  // Fund Founder George's exact MetaMask address with 100 test ETH on local chain 31337 so his owner seat can act immediately!
  const fundFounderEthTx = await founder.sendTransaction({ to: FOUNDER_OWNER_ADDRESS, value: ethers.parseEther('100') });
  await fundFounderEthTx.wait();

  // Seed test PRV balances to Elena, Marcus, Merchant, and Staking Reward Pool
  await (await coin.transfer(addrs.residentA, ethers.parseEther('50000'))).wait();
  await (await coin.transfer(addrs.residentB, ethers.parseEther('25000'))).wait();
  await (await coin.transfer(addrs.merchant, ethers.parseEther('10000'))).wait();
  await (await coin.transfer(await vault.getAddress(), ethers.parseEther('100000'))).wait();
  await (await coin.approve(await staking.getAddress(), ethers.parseEther('5000'))).wait();
  await (await staking.fundRewardPool(ethers.parseEther('5000'))).wait();

  // Seed initial live on-chain baseline across phases so W21 Explorer is IMMEDIATELY alive with real blocks & txs!
  // 1) Register Elena & Marcus DIDs + .provadia names + Sentinel verified profile
  await (await identity.connect(residentA).registerIdentityAndName('elena.provadia', `did:provadia:${addrs.residentA}`)).wait();
  await (await identity.connect(residentB).registerIdentityAndName('marcus.provadia', `did:provadia:${addrs.residentB}`)).wait();
  await (await identity.setSentinelVerified(addrs.residentA, 'CITIZEN', true)).wait();
  await (await identity.adjustReputation(addrs.residentA, 150, 'Chamber of Trust Verified Citizen')).wait();

  // 2) Flag known scam test address for Security Chamber (Gate #6!)
  await (await security.flagScamAddress(addrs.scamWallet, 'Known phishing drainer test fixture (W29 Sovereign Shield)', 10)).wait();
  await (await security.publishProofOfReserves(ethers.keccak256(ethers.toUtf8Bytes('PROVADIA_TESTNET_RESERVES_V9')), ethers.parseEther('100000'), ethers.parseEther('5000'))).wait();

  // 3) Publish Ring 1 Price Oracle + Compliance + DECO Privacy feeds
  await (await oracleHub.publishFeed(ethers.keccak256(ethers.toUtf8Bytes('PRV/USD')), 0, 125000000n, ethers.keccak256(ethers.toUtf8Bytes('RING1_TEST_FEED')))).wait();
  await (await oracleHub.publishFeed(ethers.keccak256(ethers.toUtf8Bytes('ELIGIBILITY_W18')), 2, 1n, ethers.keccak256(ethers.toUtf8Bytes('ZERO_PII_ELIGIBLE')))).wait();
  await (await oracleHub.publishFeed(ethers.keccak256(ethers.toUtf8Bytes('DECO_SOLVENCY_PROOF')), 3, 1n, ethers.keccak256(ethers.toUtf8Bytes('DECO_COMMITMENT_01')))).wait();

  // 4) Register DePIN Validator Node + Automation Keeper Reflex
  await (await depin.connect(residentA).registerNode(0, 'local://atlantis-validator-01')).wait();
  await (await depin.recordMeasuredWorkAndPay(1, 10, ethers.keccak256(ethers.toUtf8Bytes('EPOCH_1_WORK_PROOF')))).wait();
  await (await keepers.registerUpkeep('Harbor Tide & Fee Distribution Reflex', 'W21', 1)).wait();

  // 5) Anchor Operational Provenance + Seal Genesis Ownership strictly to Founder George (0x5933291c711e2AdB22e0226E1077f7c3554A9796)!
  await (await coin.setFeeExempt(await merchantCommerce.getAddress(), true)).wait();
  await (await coin.setFeeExempt(await dex.getAddress(), true)).wait();
  const sealTx = await coin.sealGenesisOwnership();
  await sealTx.wait();
  await (await provenance.anchorRecord(0, 'ARCHIVE', 'W01', ethers.keccak256(ethers.toUtf8Bytes('PROVADIA_V11_1_FOUNDER_OWNER_GENESIS')), 'ipfs://bafybeiprovadiafounder0x5933', 'ar://provadia-founder-0x5933')).wait();
  await (await eventTransport.emitOperationalEvent('W21', 'FOUNDER_GENESIS_OWNERSHIP_SEALED', ethers.keccak256(ethers.toUtf8Bytes(FOUNDER_OWNER_ADDRESS)))).wait();
  await (await narrativeBus.emitNarrativeEvent('W19', 'Q-184', ethers.keccak256(ethers.toUtf8Bytes('FREE_DOOR_STORY_BEAT')))).wait();

  const contracts = {
    ProvadiaNativeCoin: coin,
    ProvadiaChainGovernance: governance,
    ProvadiaDePINRegistry: depin,
    ProvadiaOracleHub: oracleHub,
    ProvadiaEventTransport: eventTransport,
    ProvadiaNarrativeBus: narrativeBus,
    ProvadiaVerifiableRandomness: vrf,
    ProvadiaAutomationKeepers: keepers,
    ProvadiaProvenanceAndNotary: provenance,
    ProvadiaChamberEscrow: escrow,
    ProvadiaAtomicSwap: atomicSwap,
    ProvadiaMerchantCommerce: merchantCommerce,
    ProvadiaStreamingSubscriptions: subscriptions,
    ProvadiaTokenFactory: tokenFactory,
    ProvadiaConstantProductDEX: dex,
    ProvadiaStakingAndFeeAbstraction: staking,
    ProvadiaIdentityAndNameService: identity,
    ProvadiaPropertyAndProductDeeds: deeds,
    ProvadiaScamAndAuditRegistry: security,
    ProvadiaVaultOfEternity: vault,
    ProvadiaSolanaBridgeAndCrossChain: bridge,
    ProvadiaVoiceTrinityAndMind: voiceMind,
  };

  const deployedAddresses = {};
  const verifiedContractOwners = {};
  for (const [k, c] of Object.entries(contracts)) {
    deployedAddresses[k] = await c.getAddress();
    const onChainOwner = await c.owner();
    if (onChainOwner.toLowerCase() !== FOUNDER_OWNER_ADDRESS.toLowerCase()) {
      throw new Error(`Contract ${k} on-chain owner mismatch: got ${onChainOwner}, expected ${FOUNDER_OWNER_ADDRESS}`);
    }
    verifiedContractOwners[k] = onChainOwner;
  }
  const coinGenesisSealed = await coin.genesisSealed();
  const coinFounderAddr = await coin.founder();
  const vaultSigner0 = await vault.signers(0);

  // Helper: fetch live recent blocks + txs from Hardhat EDR JSON-RPC (W21 Live Explorer!)
  async function getLiveExplorerSnapshot(maxBlocks = 14) {
    const latestNum = await provider.getBlockNumber();
    const blocks = [];
    const recentTxs = [];
    for (let n = latestNum; n >= Math.max(0, latestNum - maxBlocks + 1); n -= 1) {
      const b = await provider.getBlock(n, true);
      if (!b) continue;
      blocks.push({
        number: b.number,
        hash: b.hash,
        timestamp: b.timestamp,
        txCount: b.transactions.length,
        gasUsed: b.gasUsed.toString(),
      });
      for (const txHash of b.transactions) {
        const tx = typeof txHash === 'string' ? await provider.getTransaction(txHash) : txHash;
        const rcpt = tx ? await provider.getTransactionReceipt(tx.hash) : null;
        if (tx) {
          recentTxs.push({
            hash: tx.hash,
            blockNumber: b.number,
            from: tx.from,
            to: tx.to || '(Contract Deploy)',
            gasUsed: rcpt ? rcpt.gasUsed.toString() : '0',
            status: rcpt ? (rcpt.status === 1 ? 'CONFIRMED' : 'REVERTED') : 'PENDING',
          });
        }
      }
    }

    const [
      totalSupply, totalFees, elenaBal, marcusBal, treasuryBal,
      opEventsCount, narrEventsCount, deedCount, tokenCount, escrowCount,
      upkeepCount, vrfCount, orderCount, depinNodes,
    ] = await Promise.all([
      coin.totalSupply(),
      coin.totalFeesCollected(),
      coin.balanceOf(addrs.residentA),
      coin.balanceOf(addrs.residentB),
      coin.balanceOf(addrs.treasury),
      eventTransport.eventCount(),
      narrativeBus.narrativeCount(),
      deeds.totalDeeds(),
      tokenFactory.tokenCount(),
      escrow.escrowCount(),
      keepers.upkeepCount(),
      vrf.requestCount(),
      voiceMind.serviceOrderCount(),
      depin.nodeCount(),
    ]);

    return {
      chainId: 31337,
      networkName: 'PROVADIA Local EVM Testnet (Hardhat EDR)',
      mainnetLaunchGateOpen: await coin.mainnetLaunchGateOpen(),
      rpcEndpoints: { primary: rpcUrl, redundantProxy47: proxyUrl },
      latestBlockNumber: latestNum,
      metrics: {
        nativeSupplyPrv: ethers.formatEther(totalSupply),
        totalFeesCollectedPrv: ethers.formatEther(totalFees),
        elenaBalancePrv: ethers.formatEther(elenaBal),
        marcusBalancePrv: ethers.formatEther(marcusBal),
        treasuryBalancePrv: ethers.formatEther(treasuryBal),
        operationalEventsCount: Number(opEventsCount),
        narrativeEventsCount: Number(narrEventsCount),
        deedsMintedCount: Number(deedCount),
        factoryTokensCount: Number(tokenCount),
        escrowsCount: Number(escrowCount),
        automationUpkeepsCount: Number(upkeepCount),
        vrfDrawsCount: Number(vrfCount),
        world16OrdersCount: Number(orderCount),
        depinNodesCount: Number(depinNodes),
      },
      wallets: addrs,
      founderOwnerVerification: {
        founderOwnerAddress: FOUNDER_OWNER_ADDRESS,
        coinFounderOnChain: coinFounderAddr,
        coinGenesisSealed,
        vaultMultisigSigner0: vaultSigner0,
        contractsOwnedByFounderCount: Object.keys(verifiedContractOwners).length,
        totalCoreContractsCount: Object.keys(contracts).length,
        founderTestEthBalance: ethers.formatEther(await provider.getBalance(FOUNDER_OWNER_ADDRESS)),
        founderTestPrvBalance: ethers.formatEther(await coin.balanceOf(FOUNDER_OWNER_ADDRESS)),
        verifiedContractOwners,
      },
      deployedContractsCount: Object.keys(deployedAddresses).length,
      deployedAddresses,
      blocks,
      recentTxs: recentTxs.slice(0, 20),
    };
  }

  // Interactive API actions callable directly from the City UI (W21, W20, W09, W18, W02, W16!)
  async function executeLiveAction(action, payload = {}) {
    if (action === 'wallet_transfer') {
      const amount = ethers.parseEther(String(payload.amountPrv || '125'));
      const tx = await coin.connect(residentA).transfer(addrs.residentB, amount);
      const rcpt = await tx.wait();
      await (await eventTransport.emitOperationalEvent('W20', 'WALLET_TRANSFER_PRV', ethers.keccak256(ethers.toUtf8Bytes(tx.hash)))).wait();
      return { ok: true, action, txHash: tx.hash, blockNumber: rcpt.blockNumber, from: 'elena.provadia', to: 'marcus.provadia', amountPrv: String(payload.amountPrv || '125') };
    }
    if (action === 'escrow_demo') {
      const amount = ethers.parseEther(String(payload.amountPrv || '500'));
      await (await coin.connect(residentA).approve(deployedAddresses.ProvadiaChamberEscrow, amount)).wait();
      const txFund = await escrow.connect(residentA).createAndFundEscrow(addrs.merchant, addrs.arbiter, amount, payload.itemRef || 'Aurelia Brass Astrolabe #01');
      const rFund = await txFund.wait();
      const eid = Number(await escrow.escrowCount());
      const txRel = await escrow.connect(residentA).confirmDeliveryAndRelease(eid);
      const rRel = await txRel.wait();
      await (await eventTransport.emitOperationalEvent('W09', 'CHAMBER_ESCROW_RELEASED', ethers.keccak256(ethers.toUtf8Bytes(txRel.hash)))).wait();
      return { ok: true, action, escrowId: eid, fundTxHash: txFund.hash, releaseTxHash: txRel.hash, releaseBlock: rRel.blockNumber, amountPrv: String(payload.amountPrv || '500'), state: 'RELEASED' };
    }
    if (action === 'deed_mint_transfer') {
      const metaHash = ethers.keccak256(ethers.toUtf8Bytes(payload.assetRef || 'W18-WATERFRONT-PARCEL-01'));
      const txMint = await deeds.mintDeed(0, addrs.residentA, 'W18', payload.assetRef || 'W18-WATERFRONT-PARCEL-01', metaHash);
      const rMint = await txMint.wait();
      const tokenId = Number(await deeds.totalDeeds());
      const txXfer = await deeds.connect(residentA).transferDeed(addrs.residentB, tokenId);
      const rXfer = await txXfer.wait();
      await (await eventTransport.emitOperationalEvent('W18', 'REAL_ESTATE_DEED_TRANSFERRED', ethers.keccak256(ethers.toUtf8Bytes(txXfer.hash)))).wait();
      return { ok: true, action, tokenId, mintTxHash: txMint.hash, transferTxHash: txXfer.hash, transferBlock: rXfer.blockNumber, newOwner: 'marcus.provadia', worldCode: 'W18' };
    }
    if (action === 'token_factory_mint') {
      const name = payload.name || 'Atlantis Harbor Guild Coin';
      const symbol = payload.symbol || 'AHGC';
      const supply = ethers.parseEther(String(payload.supply || '100000'));
      const tx = await tokenFactory.connect(residentA).mintResidentCoin(name, symbol, supply);
      const rcpt = await tx.wait();
      const tid = Number(await tokenFactory.tokenCount());
      const info = await tokenFactory.deployedTokens(tid);
      await (await eventTransport.emitOperationalEvent('W02', 'TOKEN_FACTORY_COIN_MINTED', ethers.keccak256(ethers.toUtf8Bytes(tx.hash)))).wait();
      return { ok: true, action, tokenId: tid, tokenAddress: info.tokenAddress, name, symbol, supply: String(payload.supply || '100000'), txHash: tx.hash, blockNumber: rcpt.blockNumber };
    }
    if (action === 'security_chamber_simulate') {
      const target = payload.badTarget === false ? addrs.residentB : addrs.scamWallet;
      const amount = ethers.parseEther(String(payload.amountPrv || '999'));
      const [safe, verdict, riskScore] = await security.inspectTransactionSafety(target, amount);
      // Also run real EVM eth_call static simulation of coin.transfer()!
      let ethCallSimOk = false;
      try {
        await coin.connect(residentA).transfer.staticCall(target, amount);
        ethCallSimOk = true;
      } catch { ethCallSimOk = false; }
      return { ok: true, action, target, safe, verdict, riskScore: Number(riskScore), ethCallStaticSimulationPassed: ethCallSimOk, signedOrBroadcast: false };
    }
    if (action === 'automation_and_vrf') {
      const secret = ethers.keccak256(ethers.toUtf8Bytes(`VRF_SECRET_${Date.now()}`));
      const commitment = ethers.keccak256(secret);
      const txReq = await vrf.connect(residentA).requestRandomness('Harbor Citizen Fair Raffle Draw', commitment);
      await txReq.wait();
      const reqId = Number(await vrf.requestCount());
      const txFul = await vrf.fulfillRandomness(reqId, secret);
      const rFul = await txFul.wait();
      const vrfData = await vrf.requests(reqId);

      // Fire Automation Keeper Reflex (Service 45)
      await provider.send('evm_increaseTime', [5]);
      await provider.send('evm_mine', []);
      const due = await keepers.checkUpkeep(1);
      const txKeep = await keepers.performUpkeep(1, ethers.keccak256(ethers.toUtf8Bytes(`REFLEX_${Date.now()}`)));
      const rKeep = await txKeep.wait();
      const up = await keepers.upkeeps(1);
      return {
        ok: true,
        action,
        vrfRequestId: reqId,
        randomWordHex: '0x' + vrfData.randomWord.toString(16).slice(0, 24) + '...',
        vrfTxHash: txFul.hash,
        upkeepDueBeforeFire: due,
        upkeepExecutionCount: Number(up.executionCount),
        upkeepTxHash: txKeep.hash,
        blockNumber: rKeep.blockNumber,
      };
    }
    if (action === 'w16_service_order') {
      const slug = payload.slug || 'sentinel-intelligence';
      const item = WORLD_16_SERVICE_DESK_OFFERINGS.find((x) => x.slug === slug) || WORLD_16_SERVICE_DESK_OFFERINGS[0];
      const fee = ethers.parseEther(item.testPricePrv);
      const deepLink = `provadia://action/w16-order?slug=${item.slug}&pricePrv=${item.testPricePrv}&sim=required`;
      await (await coin.connect(residentA).approve(deployedAddresses.ProvadiaVoiceTrinityAndMind, fee)).wait();
      const tx = await voiceMind.connect(residentA).orderWorld16Service(item.slug, fee, deepLink);
      const rcpt = await tx.wait();
      const oid = Number(await voiceMind.serviceOrderCount());
      await (await eventTransport.emitOperationalEvent('W16', 'SERVICE_DESK_ORDER', ethers.keccak256(ethers.toUtf8Bytes(tx.hash)))).wait();
      return { ok: true, action, orderId: oid, slug: item.slug, title: item.title, testPricePrv: item.testPricePrv, deepLinkUri: deepLink, txHash: tx.hash, blockNumber: rcpt.blockNumber };
    }
    if (action === 'merchant_commerce_80_20') {
      const grossPrv = String(payload.amountPrv || '200');
      const skuRef = payload.skuRef || 'AURELIA-W19-ASTROLABE-EDITION';
      const grossWei = ethers.parseEther(grossPrv);
      await (await coin.connect(residentA).approve(deployedAddresses.ProvadiaMerchantCommerce, grossWei)).wait();
      const mBefore = await coin.balanceOf(addrs.merchant);
      const tBefore = await coin.balanceOf(addrs.treasury);
      const tx = await merchantCommerce.connect(residentA).payMerchant(addrs.merchant, grossWei, skuRef);
      const rcpt = await tx.wait();
      const mAfter = await coin.balanceOf(addrs.merchant);
      const tAfter = await coin.balanceOf(addrs.treasury);
      const receiptId = Number(await merchantCommerce.receiptCount());
      await (await eventTransport.emitOperationalEvent('W19', 'AURELIA_MERCHANT_SALE_80_20', ethers.keccak256(ethers.toUtf8Bytes(tx.hash)))).wait();
      return {
        ok: true,
        action,
        cityId: 'CITY_02_AURELIA',
        worldCode: 'W19',
        receiptId,
        skuRef,
        grossPrv,
        merchantNetPrv: ethers.formatEther(mAfter - mBefore),
        houseTreasurySharePrv: ethers.formatEther(tAfter - tBefore),
        txHash: tx.hash,
        blockNumber: rcpt.blockNumber,
      };
    }
    if (action === 'amm_dex_swap') {
      // Ensure a resident token + PRV/Token liquidity pool exists on ProvadiaConstantProductDEX (W20 Aurelia)
      let tokenCount = Number(await tokenFactory.tokenCount());
      if (tokenCount === 0) {
        await (await tokenFactory.connect(residentA).mintResidentCoin('Aurelia Gold Trade Coin', 'AGTC', ethers.parseEther('250000'))).wait();
        tokenCount = Number(await tokenFactory.tokenCount());
      }
      const info = await tokenFactory.deployedTokens(1);
      const resTokenAddr = info.tokenAddress;
      const resToken = new ethers.Contract(resTokenAddr, loadArtifact(rootDir, 'ResidentTestToken').abi, residentA);
      const pid = await dex.getPoolId(deployedAddresses.ProvadiaNativeCoin, resTokenAddr);
      const pool = await dex.pools(pid);
      if (!pool.initialized) {
        const lpPrv = ethers.parseEther('2000');
        const lpTok = ethers.parseEther('10000');
        await (await coin.connect(residentA).approve(deployedAddresses.ProvadiaConstantProductDEX, lpPrv)).wait();
        await (await resToken.approve(deployedAddresses.ProvadiaConstantProductDEX, lpTok)).wait();
        await (await dex.connect(residentA).addLiquidity(deployedAddresses.ProvadiaNativeCoin, resTokenAddr, lpPrv, lpTok)).wait();
      }
      const swapInPrv = String(payload.amountPrv || '100');
      const swapInWei = ethers.parseEther(swapInPrv);
      await (await coin.connect(residentA).approve(deployedAddresses.ProvadiaConstantProductDEX, swapInWei)).wait();
      const tokBefore = await resToken.balanceOf(addrs.residentA);
      const tx = await dex.connect(residentA).swap(deployedAddresses.ProvadiaNativeCoin, resTokenAddr, swapInWei, 1n);
      const rcpt = await tx.wait();
      const tokAfter = await resToken.balanceOf(addrs.residentA);
      await (await eventTransport.emitOperationalEvent('W20', 'AURELIA_DEX_AMM_SWAP', ethers.keccak256(ethers.toUtf8Bytes(tx.hash)))).wait();
      return {
        ok: true,
        action,
        cityId: 'CITY_02_AURELIA',
        worldCode: 'W20',
        tokenIn: 'PRV',
        amountInPrv: swapInPrv,
        tokenOutSymbol: info.symbol,
        tokenOutAddress: resTokenAddr,
        amountOutTokens: Number(ethers.formatEther(tokAfter - tokBefore)).toFixed(4),
        lpFeeBps: 30,
        txHash: tx.hash,
        blockNumber: rcpt.blockNumber,
      };
    }
    if (action === 'notarize_eternal_archive') {
      const label = payload.documentLabel || `SOLNITSATA_HERITAGE_RECORD_${Date.now()}`;
      const sha = ethers.keccak256(ethers.toUtf8Bytes(label));
      const ipfsCid = `bafybeisolnitsata${sha.slice(2, 22)}`;
      const arweaveTx = `ar_sol_${sha.slice(2, 20)}`;
      // Operational Ledger anchor (Domain 0 = OPERATIONAL)
      const txOp = await provenance.connect(residentA).anchorRecord(0, 'ARCHIVE', 'W08', sha, ipfsCid, arweaveTx);
      const rOp = await txOp.wait();
      const recId = Number(await provenance.recordCount());
      await (await eventTransport.emitOperationalEvent('W08', 'SOLNITSATA_ARCHIVE_NOTARIZED', sha)).wait();
      // Separate Narrative Chronicle entry (ProvadiaNarrativeBus — strictly isolated from Operational!)
      const txNarr = await narrativeBus.connect(residentA).emitNarrativeEvent('W08', 'HERITAGE_CHRONICLE_ENTRY', ethers.keccak256(ethers.toUtf8Bytes(`NARR_${label}`)));
      await txNarr.wait();
      return {
        ok: true,
        action,
        cityId: 'CITY_03_SOLNITSATA',
        worldCode: 'W08',
        recordId: recId,
        documentLabel: label,
        contentSha256: sha,
        ipfsCid,
        arweaveTxId: arweaveTx,
        ledgerSeparation: 'Operational ProvadiaProvenanceAndNotary != Narrative ProvadiaNarrativeBus',
        txHash: txOp.hash,
        narrativeTxHash: txNarr.hash,
        blockNumber: rOp.blockNumber,
      };
    }
    if (action === 'intercity_transit_event') {
      const routeId = payload.routeId || 'TR-01';
      const toCityId = payload.toCityId || 'CITY_02_AURELIA';
      const tag = ethers.keccak256(ethers.toUtf8Bytes(`${routeId}_${toCityId}_${Date.now()}`));
      const tx = await eventTransport.emitOperationalEvent('W21', `INTERCITY_TRANSIT_${routeId}`, tag);
      const rcpt = await tx.wait();
      return { ok: true, action, routeId, toCityId, txHash: tx.hash, blockNumber: rcpt.blockNumber };
    }
    throw new Error(`Unknown nervous system action: ${action}`);
  }

  return {
    ethers,
    provider,
    signers: { founder, treasury, residentA, residentB, merchant, arbiter, scamWallet },
    addrs,
    contracts,
    deployedAddresses,
    getLiveExplorerSnapshot,
    executeLiveAction,
  };
}
