#!/usr/bin/env node
/**
 * PROVADIA v40.0.0-rc1 — LANE C: CHAIN 777111 v38 STRICT READ-ONLY READER
 * ============================================================================
 * 100% READ-ONLY · ZERO signing · ZERO chain mutations · ZERO UTF-8 BOMs.
 *
 * Implements every Guardian v34.1 & v38 requirement:
 *   1. Canonical EIP-1474 hex quantity validation (rejects 0x0bdb97, 0x00; preserves 0x0).
 *   2. Verifies canonical genesis block 0x0 hash + chainId 0xbdb97.
 *   3. Pins common block height AND matching block hash (EIP-1898 { blockHash } where
 *      supported, else pinned blockNumberHex with before-and-after blockHash verification).
 *   4. Strict eth_getCode non-empty bytecode checks on all 22 sealed contracts.
 *   5. Actual ProvadiaTokenFactory enumeration returning UNAVAILABLE_ABSENT for missing
 *      PMUSD (NEVER 0 or 0x8e80...a493 ghost fallback!).
 *   6. Explicit per-attempt sanitized telemetry (attemptId, timestampUtc, stage, method,
 *      durationMs, errorCode) and bounded retry ONLY on the failed field.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const ALLOWED_READONLY_METHODS = Object.freeze(new Set([
  'eth_chainId',
  'eth_blockNumber',
  'eth_getBlockByNumber',
  'eth_getBalance',
  'eth_getTransactionCount',
  'eth_getCode',
  'eth_call',
]));

export const CANONICAL_CHAIN_777111 = Object.freeze({
  chainIdDec: 777111,
  chainIdHex: '0xbdb97',
  canonicalGenesisHash: '0x05bd730ed03f263cb74dea8f400625926f8caecd2d9760ec6e4c3c7cd07a0a59',
  rpcUrl: 'https://rpc.provadiacoin.com',
  founderAddress: '0x5933291c711e2AdB22e0226E1077f7c3554A9796',
  genesisBootstrapAddress: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
  prvContract: '0x5FbDB2315678afecb367f032d93F642f64180aa3',
  tokenFactoryContract: '0x9A676e781A523b5d0C0e43731313A708CB607508',
  dexContract: '0x0B306BF915C4d645ff596e518fAf3F9669b97016',
  historicalGhostPmusdAddress: '0x8e80ffe6dc044f4a766afd6e5a8732fe0977a493',
});

export const SEALED_22_CONTRACTS = Object.freeze([
  { id: 'C01', key: 'ProvadiaNativeCoin', address: '0x5FbDB2315678afecb367f032d93F642f64180aa3' },
  { id: 'C02', key: 'ProvadiaChainGovernance', address: '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512' },
  { id: 'C03', key: 'ProvadiaDePINRegistry', address: '0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0' },
  { id: 'C04', key: 'ProvadiaOracleHub', address: '0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9' },
  { id: 'C05', key: 'ProvadiaEventTransport', address: '0x5FC8d32690cc91D4c39d9d3abcBD16989F875707' },
  { id: 'C06', key: 'ProvadiaNarrativeBus', address: '0x0165878A594ca255338adfa4d48449f69242Eb8F' },
  { id: 'C07', key: 'ProvadiaVerifiableRandomness', address: '0xa513E6E4b8f2a923D98304ec87F64353C4D5C853' },
  { id: 'C08', key: 'ProvadiaAutomationKeepers', address: '0x2279B7A0a67DB372996a5FaB50D91eAA73d2eBe6' },
  { id: 'C09', key: 'ProvadiaProvenanceAndNotary', address: '0x8A791620dd6260079BF849Dc5567aDC3F2FdC318' },
  { id: 'C10', key: 'ProvadiaChamberEscrow', address: '0x610178dA211FEF7D417bC0e6FeD39F05609AD788' },
  { id: 'C11', key: 'ProvadiaAtomicSwap', address: '0xB7f8BC63BbcaD18155201308C8f3540b07f84F5e' },
  { id: 'C12', key: 'ProvadiaMerchantCommerce', address: '0xA51c1fc2f0D1a1b8494Ed1FE312d7C3a78Ed91C0' },
  { id: 'C13', key: 'ProvadiaStreamingSubscriptions', address: '0x0DCd1Bf9A1b36cE34237eEaFef220932846BCD82' },
  { id: 'C14', key: 'ProvadiaTokenFactory', address: '0x9A676e781A523b5d0C0e43731313A708CB607508' },
  { id: 'C15', key: 'ProvadiaConstantProductDEX', address: '0x0B306BF915C4d645ff596e518fAf3F9669b97016' },
  { id: 'C16', key: 'ProvadiaStakingAndFeeAbstraction', address: '0x959922bE3CAee4b8Cd9a407cc3ac1C251C2007B1' },
  { id: 'C17', key: 'ProvadiaIdentityAndNameService', address: '0x3Aa5ebB10DC797CAC828524e59A333d0A371443c' },
  { id: 'C18', key: 'ProvadiaPropertyAndProductDeeds', address: '0xc6e7DF5E7b4f2A278906862b61205850344D4e7d' },
  { id: 'C19', key: 'ProvadiaScamAndAuditRegistry', address: '0x59b670e9fA9D0A427751Af201D676719a970857b' },
  { id: 'C20', key: 'ProvadiaVaultOfEternity', address: '0x4ed7c70F96B99c776995fB64377f0d4aB3B0e1C1' },
  { id: 'C21', key: 'ProvadiaSolanaBridgeAndCrossChain', address: '0x322813Fd9A801c5507c9de605d63CEA4f2CE6c44' },
  { id: 'C22', key: 'ProvadiaVoiceTrinityAndMind', address: '0xa85233C63b9Ee964Add6F2cffe00Fd84eb32338f' },
]);

const SEL = Object.freeze({
  totalSupply: '0x18160ddd',
  decimals: '0x313ce567',
  balanceOf: '0x70a08231',
  symbol: '0x95d89b41',
  tokenCount: '0x9f181b5e',
  deployedTokens: '0xec81aadb',
});

// EIP-1474 canonical QUANTITY: 0x0 or 0x[1-9a-fA-F][0-9a-fA-F]* (ZERO leading zeros!)
const EIP1474_QUANTITY_RE = /^0x(0|[1-9a-fA-F][0-9a-fA-F]*)$/;
const HASH32_RE = /^0x[0-9a-fA-F]{64}$/;
const ABI_WORD_RE = /^0x[0-9a-fA-F]{64,}$/;

export function validateEip1474Quantity(raw) {
  if (typeof raw !== 'string') {
    return { ok: false, errorCode: 'NON_STRING_QUANTITY', value: null, rawHex: raw ?? null };
  }
  if (!EIP1474_QUANTITY_RE.test(raw)) {
    return {
      ok: false,
      errorCode: /^0x0[0-9a-fA-F]+$/.test(raw) ? 'NON_CANONICAL_LEADING_ZERO_HEX' : 'INVALID_HEX_QUANTITY',
      value: null,
      rawHex: raw,
    };
  }
  return { ok: true, errorCode: null, value: BigInt(raw), rawHex: raw };
}

export function validateAbiUint256Word(raw) {
  if (typeof raw !== 'string' || !ABI_WORD_RE.test(raw)) {
    return { ok: false, errorCode: raw === '0x' ? 'EMPTY_ABI_RETURN_0X' : 'INVALID_ABI_WORD', value: null, rawHex: raw ?? null };
  }
  return { ok: true, errorCode: null, value: BigInt('0x' + raw.slice(2, 66)), rawHex: raw };
}

export function formatUnitsExact(val, decimals = 18) {
  if (val === null || val === undefined) return null;
  const scale = 10n ** BigInt(decimals);
  const whole = val / scale;
  const frac = (val % scale).toString().padStart(decimals, '0').replace(/0+$/, '');
  return frac.length ? `${whole}.${frac}` : `${whole}`;
}

function padAddr(addr) {
  return String(addr).replace(/^0x/i, '').toLowerCase().padStart(64, '0');
}

function padUint(n) {
  return BigInt(n).toString(16).padStart(64, '0');
}

function decodeAbiAddressWord(raw, wordIdx = 1) {
  if (typeof raw !== 'string') return null;
  const hex = raw.replace(/^0x/i, '');
  const slice = hex.slice(wordIdx * 64, (wordIdx + 1) * 64);
  if (slice.length !== 64 || !/^[0-9a-fA-F]{64}$/.test(slice)) return null;
  return '0x' + slice.slice(24).toLowerCase();
}

function decodeAbiString(raw) {
  if (typeof raw !== 'string' || raw.length < 130) return '';
  const hex = raw.replace(/^0x/i, '');
  const offsetBytes = Number(BigInt('0x' + hex.slice(0, 64)));
  const start = offsetBytes * 2;
  const lenHex = hex.slice(start, start + 64);
  if (lenHex.length !== 64) return '';
  const len = Number(BigInt('0x' + lenHex));
  if (!Number.isFinite(len) || len <= 0 || len > 256) return '';
  const dataHex = hex.slice(start + 64, start + 64 + len * 2);
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i += 1) bytes[i] = parseInt(dataHex.slice(i * 2, i * 2 + 2), 16) || 0;
  return new TextDecoder().decode(bytes);
}

/**
 * Single-field read-only RPC caller with sanitized per-attempt telemetry & bounded retry
 * ONLY on the failed field (zero blind re-execution of succeeded fields).
 */
export async function callReadOnlyField({
  rpcUrl,
  stage,
  method,
  params = [],
  maxRetries = 2,
  timeoutMs = 10000,
  transport = fetch,
  telemetry = [],
}) {
  if (!ALLOWED_READONLY_METHODS.has(method)) {
    throw new Error(`READ_ONLY_FENCE_VIOLATION: ${method}`);
  }
  let lastErrorCode = null;
  for (let attempt = 1; attempt <= maxRetries + 1; attempt += 1) {
    const attemptId = `${stage}_${attempt}_${crypto.randomBytes(3).toString('hex')}`;
    const timestampUtc = new Date().toISOString();
    const t0 = performance.now();
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await transport(rpcUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: attempt, method, params }),
        signal: ctrl.signal,
      });
      const durationMs = Number((performance.now() - t0).toFixed(2));
      if (!res.ok) {
        lastErrorCode = `HTTP_${res.status}`;
        telemetry.push({ attemptId, timestampUtc, stage, method, durationMs, errorCode: lastErrorCode });
        continue;
      }
      const json = await res.json();
      if (json && json.error) {
        lastErrorCode = `RPC_ERR_${json.error.code ?? 'UNKNOWN'}`;
        telemetry.push({ attemptId, timestampUtc, stage, method, durationMs, errorCode: lastErrorCode });
        // Do NOT retry deterministic EVM/RPC parameter errors
        return { ok: false, errorCode: lastErrorCode, result: null, rpcError: json.error.message || null };
      }
      telemetry.push({ attemptId, timestampUtc, stage, method, durationMs, errorCode: null });
      return { ok: true, errorCode: null, result: json?.result ?? null };
    } catch (err) {
      const durationMs = Number((performance.now() - t0).toFixed(2));
      lastErrorCode = err?.name === 'AbortError' ? 'TIMEOUT_ABORT' : 'NETWORK_TRANSPORT_ERROR';
      telemetry.push({ attemptId, timestampUtc, stage, method, durationMs, errorCode: lastErrorCode });
    } finally {
      clearTimeout(timer);
    }
  }
  return { ok: false, errorCode: lastErrorCode || 'UNKNOWN_TRANSPORT_FAILURE', result: null };
}

export async function runStrictReadOnlyCycle({
  cycleIndex = 1,
  rpcUrl = CANONICAL_CHAIN_777111.rpcUrl,
  expectedGenesisHash = CANONICAL_CHAIN_777111.canonicalGenesisHash,
  maxRetriesPerField = 2,
  transport = fetch,
} = {}) {
  const startedAtUtc = new Date().toISOString();
  const telemetry = [];
  const callField = (stage, method, params = []) =>
    callReadOnlyField({ rpcUrl, stage, method, params, maxRetries: maxRetriesPerField, transport, telemetry });

  // 1. Canonical EIP-1474 chainId verification (0xbdb97 ONLY; rejects 0x0bdb97)
  const chainRes = await callField('chainId', 'eth_chainId', []);
  if (!chainRes.ok) {
    return { cycle: cycleIndex, startedAtUtc, completedAtUtc: new Date().toISOString(), ok: false, status: 'TRANSPORT_UNAVAILABLE', errorCode: chainRes.errorCode, telemetry };
  }
  const chainQ = validateEip1474Quantity(chainRes.result);
  if (!chainQ.ok || Number(chainQ.value) !== CANONICAL_CHAIN_777111.chainIdDec) {
    return {
      cycle: cycleIndex,
      startedAtUtc,
      completedAtUtc: new Date().toISOString(),
      ok: false,
      status: chainQ.ok ? 'CHAIN_ID_MISMATCH' : chainQ.errorCode,
      chainIdRaw: chainRes.result,
      telemetry,
    };
  }

  // 2. Canonical genesis block 0x0 hash verification
  const genRes = await callField('genesis_0x0', 'eth_getBlockByNumber', ['0x0', false]);
  const actualGenesisHash = typeof genRes.result?.hash === 'string' ? genRes.result.hash.toLowerCase() : null;
  if (!genRes.ok || !actualGenesisHash || !HASH32_RE.test(actualGenesisHash) || actualGenesisHash !== expectedGenesisHash.toLowerCase()) {
    return {
      cycle: cycleIndex,
      startedAtUtc,
      completedAtUtc: new Date().toISOString(),
      ok: false,
      status: 'GENESIS_HASH_MISMATCH',
      expectedGenesisHash,
      actualGenesisHash,
      telemetry,
    };
  }

  // 3. Pin common block height AND matching block hash BEFORE state reads
  const headNumRes = await callField('head_number', 'eth_blockNumber', []);
  const headQ = validateEip1474Quantity(headNumRes.result);
  if (!headNumRes.ok || !headQ.ok) {
    return {
      cycle: cycleIndex,
      startedAtUtc,
      completedAtUtc: new Date().toISOString(),
      ok: false,
      status: headNumRes.ok ? headQ.errorCode : 'HEAD_UNAVAILABLE',
      headRaw: headNumRes.result,
      telemetry,
    };
  }
  const pinnedBlockHex = headQ.rawHex;
  const pinnedBlockDec = Number(headQ.value);
  const headBeforeRes = await callField('pin_block_before', 'eth_getBlockByNumber', [pinnedBlockHex, false]);
  const pinnedBlockHash = typeof headBeforeRes.result?.hash === 'string' ? headBeforeRes.result.hash.toLowerCase() : null;
  if (!headBeforeRes.ok || !pinnedBlockHash || !HASH32_RE.test(pinnedBlockHash)) {
    return { cycle: cycleIndex, startedAtUtc, completedAtUtc: new Date().toISOString(), ok: false, status: 'PINNED_BLOCK_HASH_UNAVAILABLE', telemetry };
  }

  // Probe EIP-1898 { blockHash } support on eth_getBalance; if unsupported, fall back to pinnedBlockHex + post-read blockHash verification
  let pinMode = 'EIP1898_BLOCK_HASH';
  let blockParam = { blockHash: pinnedBlockHash };
  let founderNativeRes = await callField('founder_native_prv_eip1898', 'eth_getBalance', [CANONICAL_CHAIN_777111.founderAddress, blockParam]);
  if (!founderNativeRes.ok) {
    pinMode = 'PINNED_BLOCK_HEX_WITH_BEFORE_AFTER_HASH_CHECK';
    blockParam = pinnedBlockHex;
    founderNativeRes = await callField('founder_native_prv', 'eth_getBalance', [CANONICAL_CHAIN_777111.founderAddress, blockParam]);
  }
  const founderNativeQ = validateEip1474Quantity(founderNativeRes.result);

  // 4. Core balances & nonce at pinned block
  const [nonceRes, totalSupplyRes, decimalsRes, founderErc20Res, bootstrapErc20Res, dexErc20Res] = await Promise.all([
    callField('founder_nonce', 'eth_getTransactionCount', [CANONICAL_CHAIN_777111.founderAddress, blockParam]),
    callField('prv_totalSupply', 'eth_call', [{ to: CANONICAL_CHAIN_777111.prvContract, data: SEL.totalSupply }, blockParam]),
    callField('prv_decimals', 'eth_call', [{ to: CANONICAL_CHAIN_777111.prvContract, data: SEL.decimals }, blockParam]),
    callField('founder_erc20_prv', 'eth_call', [{ to: CANONICAL_CHAIN_777111.prvContract, data: SEL.balanceOf + padAddr(CANONICAL_CHAIN_777111.founderAddress) }, blockParam]),
    callField('bootstrap_erc20_prv', 'eth_call', [{ to: CANONICAL_CHAIN_777111.prvContract, data: SEL.balanceOf + padAddr(CANONICAL_CHAIN_777111.genesisBootstrapAddress) }, blockParam]),
    callField('dex_erc20_prv', 'eth_call', [{ to: CANONICAL_CHAIN_777111.prvContract, data: SEL.balanceOf + padAddr(CANONICAL_CHAIN_777111.dexContract) }, blockParam]),
  ]);

  const nonceQ = validateEip1474Quantity(nonceRes.result);
  const totalSupplyW = validateAbiUint256Word(totalSupplyRes.result);
  const decimalsW = validateAbiUint256Word(decimalsRes.result);
  const founderErc20W = validateAbiUint256Word(founderErc20Res.result);
  const bootstrapErc20W = validateAbiUint256Word(bootstrapErc20Res.result);
  const dexErc20W = validateAbiUint256Word(dexErc20Res.result);
  const dec = decimalsW.ok ? Number(decimalsW.value) : 18;

  // 5. Strict eth_getCode non-empty bytecode check on ALL 22 sealed contracts
  const contracts22 = [];
  for (const c of SEALED_22_CONTRACTS) {
    const codeRes = await callField(`code_${c.id}`, 'eth_getCode', [c.address, blockParam]);
    const raw = typeof codeRes.result === 'string' ? codeRes.result : null;
    const nonEmpty = Boolean(codeRes.ok && raw && /^0x[0-9a-fA-F]+$/.test(raw) && raw.length > 2);
    contracts22.push({
      id: c.id,
      key: c.key,
      address: c.address,
      deployed: nonEmpty,
      bytecodeBytes: nonEmpty ? (raw.length - 2) / 2 : 0,
      status: !codeRes.ok ? 'RPC_ERROR' : (nonEmpty ? 'VERIFIED_BYTECODE' : 'EMPTY_BYTECODE_0X'),
    });
  }
  const deployedCount = contracts22.filter((c) => c.deployed).length;

  // 6. Actual ProvadiaTokenFactory enumeration (returns UNAVAILABLE_ABSENT for missing PMUSD — NEVER 0!)
  const factoryCountRes = await callField('factory_tokenCount', 'eth_call', [{ to: CANONICAL_CHAIN_777111.tokenFactoryContract, data: SEL.tokenCount }, blockParam]);
  const factoryCountW = validateAbiUint256Word(factoryCountRes.result);
  const ghostCodeRes = await callField('ghost_pmusd_code', 'eth_getCode', [CANONICAL_CHAIN_777111.historicalGhostPmusdAddress, blockParam]);
  const ghostHasBytecode = Boolean(ghostCodeRes.ok && typeof ghostCodeRes.result === 'string' && ghostCodeRes.result.length > 2);

  let pmusdStatus = 'UNAVAILABLE_ABSENT';
  let pmusdAddress = null;
  const enumeratedFactoryTokens = [];
  if (!factoryCountRes.ok || !factoryCountW.ok) {
    pmusdStatus = 'UNAVAILABLE_RPC_ERROR';
  } else if (factoryCountW.value > 0n) {
    const maxScan = Number(factoryCountW.value < 16n ? factoryCountW.value : 16n);
    for (let i = 1; i <= maxScan; i += 1) {
      const tokRes = await callField(`factory_token_${i}`, 'eth_call', [{ to: CANONICAL_CHAIN_777111.tokenFactoryContract, data: SEL.deployedTokens + padUint(i) }, blockParam]);
      const addr = tokRes.ok ? decodeAbiAddressWord(tokRes.result, 1) : null;
      if (!addr || addr === '0x0000000000000000000000000000000000000000') continue;
      const [cRes, sRes] = await Promise.all([
        callField(`factory_token_code_${i}`, 'eth_getCode', [addr, blockParam]),
        callField(`factory_token_sym_${i}`, 'eth_call', [{ to: addr, data: SEL.symbol }, blockParam]),
      ]);
      const hasCode = Boolean(cRes.ok && typeof cRes.result === 'string' && cRes.result.length > 2);
      const sym = sRes.ok ? decodeAbiString(sRes.result).trim().toUpperCase() : '';
      enumeratedFactoryTokens.push({ index: i, address: addr, symbol: sym || null, hasBytecode: hasCode });
      if (hasCode && sym === 'PMUSD') {
        pmusdAddress = addr;
        pmusdStatus = 'DEPLOYED_VERIFIED';
      }
    }
  }

  // 7. Verify pinned block hash AFTER all reads (detects reorg/drift!)
  const headAfterRes = await callField('pin_block_after', 'eth_getBlockByNumber', [pinnedBlockHex, false]);
  const afterBlockHash = typeof headAfterRes.result?.hash === 'string' ? headAfterRes.result.hash.toLowerCase() : null;
  const blockHashMatched = Boolean(headAfterRes.ok && afterBlockHash && afterBlockHash === pinnedBlockHash);

  const allCoreValid =
    blockHashMatched &&
    founderNativeQ.ok &&
    nonceQ.ok &&
    totalSupplyW.ok &&
    founderErc20W.ok &&
    bootstrapErc20W.ok &&
    dexErc20W.ok &&
    deployedCount === 22;

  return {
    cycle: cycleIndex,
    startedAtUtc,
    completedAtUtc: new Date().toISOString(),
    ok: allCoreValid,
    status: !blockHashMatched ? 'BLOCK_HASH_MISMATCH' : (deployedCount !== 22 ? 'INCOMPLETE_CONTRACT_BYTECODE' : (allCoreValid ? 'VERIFIED_MATCHED_BLOCK' : 'PARTIAL_OR_INVALID_FIELD')),
    chainId: { hex: chainQ.rawHex, dec: Number(chainQ.value), eip1474Canonical: true },
    genesis: { blockHex: '0x0', hash: actualGenesisHash, matchesCanonical: true },
    pinnedBlock: {
      pinMode,
      blockHex: pinnedBlockHex,
      blockDec: pinnedBlockDec,
      hashBefore: pinnedBlockHash,
      hashAfter: afterBlockHash,
      hashMatchedBeforeAndAfter: blockHashMatched,
    },
    nativeGasPrv: {
      founderAddress: CANONICAL_CHAIN_777111.founderAddress,
      rawHex: founderNativeQ.rawHex,
      formattedPrv: founderNativeQ.ok ? formatUnitsExact(founderNativeQ.value, 18) : null,
      valid: founderNativeQ.ok,
    },
    founderNonce: { rawHex: nonceQ.rawHex, nonce: nonceQ.ok ? Number(nonceQ.value) : null, valid: nonceQ.ok },
    erc20ProvadiaNativeCoin: {
      contract: CANONICAL_CHAIN_777111.prvContract,
      decimals: dec,
      totalSupplyRawHex: totalSupplyW.rawHex,
      totalSupplyPrv: totalSupplyW.ok ? formatUnitsExact(totalSupplyW.value, dec) : null,
      founderBalanceRawHex: founderErc20W.rawHex,
      founderBalancePrv: founderErc20W.ok ? formatUnitsExact(founderErc20W.value, dec) : null,
      genesisBootstrapBalanceRawHex: bootstrapErc20W.rawHex,
      genesisBootstrapBalancePrv: bootstrapErc20W.ok ? formatUnitsExact(bootstrapErc20W.value, dec) : null,
      dexContractBalanceRawHex: dexErc20W.rawHex,
      dexContractBalancePrv: dexErc20W.ok ? formatUnitsExact(dexErc20W.value, dec) : null,
      dexPoolStatus: !dexErc20W.ok ? 'UNAVAILABLE_RPC_ERROR' : (dexErc20W.value === 0n ? 'POOL_UNINITIALIZED_VERIFIED_ZERO' : 'POOL_FUNDED'),
    },
    pmusdFactoryDiscovery: {
      factoryAddress: CANONICAL_CHAIN_777111.tokenFactoryContract,
      factoryTokenCount: factoryCountW.ok ? Number(factoryCountW.value) : null,
      enumeratedFactoryTokens,
      pmusdStatus,
      pmusdAddress,
      pmusdBalance: pmusdStatus === 'DEPLOYED_VERIFIED' ? 'REQUIRES_SEPARATE_READ' : 'UNAVAILABLE_ABSENT',
      historicalGhostAddress: CANONICAL_CHAIN_777111.historicalGhostPmusdAddress,
      historicalGhostHasBytecode: ghostHasBytecode,
    },
    contracts22: { deployedCount, total: 22, all22HaveBytecode: deployedCount === 22, items: contracts22 },
    telemetryCount: telemetry.length,
    telemetry,
  };
}

export async function runIsolatedNegativeFixtures() {
  const results = [];

  // Fixture 1: Canonical EIP-1474 hex quantity validation (reject 0x0bdb97, 0x00; preserve 0x0)
  const qLeadZeroChain = validateEip1474Quantity('0x0bdb97');
  const qLeadZeroBlock = validateEip1474Quantity('0x00');
  const qZero = validateEip1474Quantity('0x0');
  const qChain = validateEip1474Quantity('0xbdb97');
  results.push({
    fixture: 'EIP1474_LEADING_ZERO_REJECTED_AND_0X0_PRESERVED',
    pass:
      !qLeadZeroChain.ok && qLeadZeroChain.errorCode === 'NON_CANONICAL_LEADING_ZERO_HEX' &&
      !qLeadZeroBlock.ok && qLeadZeroBlock.errorCode === 'NON_CANONICAL_LEADING_ZERO_HEX' &&
      qZero.ok && qZero.value === 0n &&
      qChain.ok && qChain.value === 777111n,
  });

  // Helper mock builder
  const padHex64 = (n) => '0x' + BigInt(n).toString(16).padStart(64, '0');
  const makeMockTransport = (overrides = {}) => {
    let blockCalls = 0;
    let nonceFailsLeft = overrides.transientNonceFails || 0;
    return async (_url, opts) => {
      const req = JSON.parse(opts.body);
      const { method, params } = req;
      if (overrides.networkError) throw new Error('ECONNRESET_SYNTHETIC');
      if (method === 'eth_chainId') return { ok: true, status: 200, json: async () => ({ id: req.id, result: overrides.chainId ?? '0xbdb97' }) };
      if (method === 'eth_blockNumber') return { ok: true, status: 200, json: async () => ({ id: req.id, result: overrides.head ?? '0x33' }) };
      if (method === 'eth_getBlockByNumber') {
        if (params[0] === '0x0') return { ok: true, status: 200, json: async () => ({ id: req.id, result: { hash: CANONICAL_CHAIN_777111.canonicalGenesisHash } }) };
        blockCalls += 1;
        const hash = blockCalls === 1
          ? '0x9b7ec2afd3c7f005042f7fc224dc4abacd6acc4bd42bdbca8b1323bf05ffc6e1'
          : (overrides.mismatchHashAfter ? '0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa' : '0x9b7ec2afd3c7f005042f7fc224dc4abacd6acc4bd42bdbca8b1323bf05ffc6e1');
        return { ok: true, status: 200, json: async () => ({ id: req.id, result: { hash } }) };
      }
      if (method === 'eth_getBalance') {
        if (typeof params[1] === 'object') return { ok: true, status: 200, json: async () => ({ id: req.id, error: { code: -32602, message: 'EIP1898 unsupported in mock' } }) };
        return { ok: true, status: 200, json: async () => ({ id: req.id, result: '0x' + (100_000_000n * 10n ** 18n).toString(16) }) };
      }
      if (method === 'eth_getTransactionCount') {
        if (nonceFailsLeft > 0) {
          nonceFailsLeft -= 1;
          throw new Error('TRANSIENT_SOCKET_CLOSE');
        }
        return { ok: true, status: 200, json: async () => ({ id: req.id, result: '0x0' }) };
      }
      if (method === 'eth_getCode') {
        if (params[0].toLowerCase() === CANONICAL_CHAIN_777111.historicalGhostPmusdAddress) {
          return { ok: true, status: 200, json: async () => ({ id: req.id, result: '0x' }) };
        }
        if (overrides.emptyContractBytecode && params[0].toLowerCase() === SEALED_22_CONTRACTS[5].address.toLowerCase()) {
          return { ok: true, status: 200, json: async () => ({ id: req.id, result: '0x' }) };
        }
        return { ok: true, status: 200, json: async () => ({ id: req.id, result: '0x60806040' }) };
      }
      if (method === 'eth_call') {
        const d = params[0].data;
        if (d === SEL.totalSupply) return { ok: true, status: 200, json: async () => ({ id: req.id, result: padHex64(100_000_010n * 10n ** 18n) }) };
        if (d === SEL.decimals) return { ok: true, status: 200, json: async () => ({ id: req.id, result: padHex64(18n) }) };
        if (d === SEL.tokenCount) return { ok: true, status: 200, json: async () => ({ id: req.id, result: padHex64(0n) }) };
        if (d.endsWith(padAddr(CANONICAL_CHAIN_777111.founderAddress))) return { ok: true, status: 200, json: async () => ({ id: req.id, result: padHex64(1_000_000n * 10n ** 18n) }) };
        if (d.endsWith(padAddr(CANONICAL_CHAIN_777111.genesisBootstrapAddress))) return { ok: true, status: 200, json: async () => ({ id: req.id, result: padHex64(98_810_000n * 10n ** 18n) }) };
        return { ok: true, status: 200, json: async () => ({ id: req.id, result: padHex64(0n) }) };
      }
      return { ok: true, status: 200, json: async () => ({ id: req.id, result: '0x' }) };
    };
  };

  // Fixture 2: Non-canonical chainId 0x0bdb97 rejected end-to-end
  const rLead = await runStrictReadOnlyCycle({ cycleIndex: 1, rpcUrl: 'http://mock.local', transport: makeMockTransport({ chainId: '0x0bdb97' }) });
  results.push({ fixture: 'END_TO_END_LEADING_ZERO_CHAIN_ID_REJECTED', pass: !rLead.ok && rLead.status === 'NON_CANONICAL_LEADING_ZERO_HEX' });

  // Fixture 3: Mismatched block hash after reads rejected
  const rHash = await runStrictReadOnlyCycle({ cycleIndex: 1, rpcUrl: 'http://mock.local', transport: makeMockTransport({ mismatchHashAfter: true }) });
  results.push({ fixture: 'MISMATCHED_BLOCK_HASH_REJECTED', pass: !rHash.ok && rHash.status === 'BLOCK_HASH_MISMATCH' });

  // Fixture 4: Empty bytecode on 1 of 22 contracts rejected
  const rByte = await runStrictReadOnlyCycle({ cycleIndex: 1, rpcUrl: 'http://mock.local', transport: makeMockTransport({ emptyContractBytecode: true }) });
  results.push({ fixture: 'EMPTY_CONTRACT_BYTECODE_REJECTED', pass: !rByte.ok && rByte.status === 'INCOMPLETE_CONTRACT_BYTECODE' && rByte.contracts22.deployedCount === 21 });

  // Fixture 5: Missing PMUSD returns UNAVAILABLE_ABSENT (NEVER 0) + bounded single-field retry recovers transient nonce failure
  const rPmusd = await runStrictReadOnlyCycle({ cycleIndex: 1, rpcUrl: 'http://mock.local', transport: makeMockTransport({ transientNonceFails: 1 }) });
  const nonceTelemetry = rPmusd.telemetry.filter((t) => t.stage === 'founder_nonce');
  results.push({
    fixture: 'MISSING_PMUSD_UNAVAILABLE_ABSENT_AND_BOUNDED_SINGLE_FIELD_RETRY',
    pass:
      rPmusd.ok &&
      rPmusd.pmusdFactoryDiscovery.pmusdStatus === 'UNAVAILABLE_ABSENT' &&
      rPmusd.pmusdFactoryDiscovery.pmusdBalance === 'UNAVAILABLE_ABSENT' &&
      nonceTelemetry.length === 2 &&
      nonceTelemetry[0].errorCode === 'NETWORK_TRANSPORT_ERROR' &&
      nonceTelemetry[1].errorCode === null,
  });

  // Fixture 6: Full network error returns discrete TRANSPORT_UNAVAILABLE with sanitized telemetry
  const rNet = await runStrictReadOnlyCycle({ cycleIndex: 1, rpcUrl: 'http://mock.local', maxRetriesPerField: 1, transport: makeMockTransport({ networkError: true }) });
  results.push({
    fixture: 'NETWORK_ERROR_DISCRETE_STATUS_AND_TELEMETRY',
    pass: !rNet.ok && rNet.status === 'TRANSPORT_UNAVAILABLE' && rNet.errorCode === 'NETWORK_TRANSPORT_ERROR' && rNet.telemetry.length === 2,
  });

  return { ok: results.every((r) => r.pass), passedCount: results.filter((r) => r.pass).length, totalCount: results.length, results };
}

async function main() {
  const args = process.argv.slice(2);
  const outIdx = args.indexOf('--out');
  const outPath = outIdx >= 0 && args[outIdx + 1] ? args[outIdx + 1] : '';
  const liveCycles = args.includes('--no-live') ? 0 : 3;

  const negativeFixtures = await runIsolatedNegativeFixtures();
  const liveChecks = [];
  for (let i = 1; i <= liveCycles; i += 1) {
    liveChecks.push(await runStrictReadOnlyCycle({ cycleIndex: i, rpcUrl: CANONICAL_CHAIN_777111.rpcUrl }));
    if (i < liveCycles) await new Promise((r) => setTimeout(r, 1500));
  }

  const allLiveMatched = liveChecks.length === 3 && liveChecks.every((c) => c.ok && c.pinnedBlock.hashMatchedBeforeAndAfter && c.contracts22.all22HaveBytecode);
  const commonBlockConsistent = liveChecks.length === 3 && liveChecks.every((c) => c.pinnedBlock.blockHex === liveChecks[0].pinnedBlock.blockHex && c.pinnedBlock.hashBefore === liveChecks[0].pinnedBlock.hashBefore);

  const proof = {
    schema: 'provadia.lane_c.chain_777111_strict_reader_proof.v40',
    readOnly: true,
    spendUsd: 0,
    transactionsExecuted: 0,
    generatedAtUtc: new Date().toISOString(),
    rpcUrl: CANONICAL_CHAIN_777111.rpcUrl,
    negativeFixtures,
    liveConsecutiveMatchedBlockChecks: {
      cyclesRequested: liveCycles,
      cyclesSucceeded: liveChecks.filter((c) => c.ok).length,
      allLiveMatched,
      commonBlockConsistentAcrossAll3Cycles: commonBlockConsistent,
      cycles: liveChecks,
    },
    historicalIncidentAttributionStatus: {
      incident: '2026-12-14 10:33 AM CT (16:33 UTC) Captain Muse 6 failed attempts',
      vpsGatewayLogAssessment: 'CONDITIONAL_HEALTHY_EVIDENCE_ONLY: Recorded VPS/nginx/systemd logs show healthy responses and no matching failures in inspected window, but do not uniquely exclude all external transit/client paths.',
      rootCauseStatus: 'UNRESOLVED_EXTERNAL_PREREQUISITE',
      exactExternalPrerequisiteToClose: 'Captain Muse raw 10:33 CT (16:33 UTC) sanitized per-attempt client log (request ID, JSON-RPC method, DNS/connect/TLS/read failure stage, and retry timestamps) correlated against gateway requests.',
      chainResetOrRedeployRequired: false,
    },
  };

  const json = JSON.stringify(proof, null, 2);
  if (outPath) {
    fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
    // Strict UTF-8 WITHOUT BOM (Buffer.from guarantees zero EF BB BF)
    fs.writeFileSync(outPath, Buffer.from(json, 'utf8'));
  }
  console.log(JSON.stringify({
    ok: negativeFixtures.ok && allLiveMatched,
    negativeFixturesPassed: `${negativeFixtures.passedCount}/${negativeFixtures.totalCount}`,
    liveCyclesSucceeded: `${liveChecks.filter((c) => c.ok).length}/${liveCycles}`,
    commonBlockConsistent,
    firstCycleSummary: liveChecks[0] ? {
      status: liveChecks[0].status,
      blockDec: liveChecks[0].pinnedBlock?.blockDec,
      blockHash: liveChecks[0].pinnedBlock?.hashBefore,
      pinMode: liveChecks[0].pinnedBlock?.pinMode,
      nativeGasFounderPrv: liveChecks[0].nativeGasPrv?.formattedPrv,
      erc20TotalSupplyPrv: liveChecks[0].erc20ProvadiaNativeCoin?.totalSupplyPrv,
      erc20FounderPrv: liveChecks[0].erc20ProvadiaNativeCoin?.founderBalancePrv,
      dexPoolStatus: liveChecks[0].erc20ProvadiaNativeCoin?.dexPoolStatus,
      pmusdStatus: liveChecks[0].pmusdFactoryDiscovery?.pmusdStatus,
      contracts22Deployed: liveChecks[0].contracts22?.deployedCount,
    } : null,
  }, null, 2));
  process.exit(negativeFixtures.ok && allLiveMatched ? 0 : 1);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'))) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
