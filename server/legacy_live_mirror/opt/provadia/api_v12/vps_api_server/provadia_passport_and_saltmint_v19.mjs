/**
 * PROVADIA v19.0 (FILE 254) — CIVILIZATION PASSPORT, GASLESS PROOF-OF-CRAFT LEDGER,
 * SALT-MINT VAULT & RESILIENT SOLANA COIN QUOTE PROXY
 *
 * Pure Node.js 22 ESM · Zero external npm dependencies · Zero secrets in code/logs.
 * Standing Fences:
 *   - $0.00 user gas on all Proof-of-Craft receipts.
 *   - Purchasing stays CLOSED (non-custodial, zero live checkout charge).
 *   - Civilization Passport is auto-issued FREE on first sign-in, private, citizen-controlled, never sold.
 *   - Reputation is earned, NEVER bought.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const SOLANA_PROVADIA_MINT = '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump';
export const SOLANA_PROVADIA_POOL = '2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY';
export const SOLANA_WRAPPED_SOL_MINT = 'So11111111111111111111111111111111111111112';
export const CHAIN_777111_DEFAULT_RPC = 'https://rpc.provadiacoin.com';
export const FOUNDER_OWNER_EVM = '0x5933291c711e2AdB22e0226E1077f7c3554A9796';

export const VALID_CRAFT_RECEIPT_TYPES = Object.freeze([
  'CARTRIDGE_SEAL',
  'WA13_HOME_DEED',
  'PASSPORT_SEAL',
  'RPG_SEAL',
  'AI_AGENT_WORK_LOG',
  'MICRO_TOOL_SAVE',
]);

export const DEFAULT_AVATAR_STYLES = Object.freeze([
  { id: 'atlantean_navigator', label: 'Atlantean Navigator', accent: '#54ecff' },
  { id: 'solnitsata_artisan', label: 'Solnitsata Artisan', accent: '#e2bc6b' },
  { id: 'aurelia_archivist', label: 'Aurelia Archivist', accent: '#f8dea0' },
  { id: 'harbor_architect', label: 'Harbor Architect', accent: '#62f5a8' },
]);

function cleanStr(val, maxLen = 400) {
  return String(val ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

function cleanId(val, fallback = 'citizen_elena') {
  const s = String(val || '').trim().replace(/[^a-zA-Z0-9_.-]/g, '').slice(0, 64);
  return s || fallback;
}

function sha256Hex(data) {
  return crypto.createHash('sha256').update(String(data)).digest('hex');
}

function readJsonSafe(filePath, fallback) {
  try {
    if (fs.existsSync(filePath)) return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch { /* fallback */ }
  return fallback;
}

function writeJsonAtomic(filePath, data) {
  try {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf-8');
    fs.renameSync(tmp, filePath);
  } catch { /* best effort */ }
}

async function fetchJsonTimeout(url, options = {}, timeoutMs = 5500) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: ctrl.signal });
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch { /* non-json */ }
    return { ok: res.ok, status: res.status, json, text };
  } finally {
    clearTimeout(timer);
  }
}

export function createPassportAndSaltMintEngine({
  stateDir,
  chainRpcUrl = CHAIN_777111_DEFAULT_RPC,
} = {}) {
  const resolvedStateDir = stateDir || path.join(process.cwd(), 'state_v12');
  const passportsFile = path.join(resolvedStateDir, 'citizen_passports_v19.json');
  const saltMintFile = path.join(resolvedStateDir, 'saltmint_ledger_v19.json');

  const rawPassports = readJsonSafe(passportsFile, {});
  const passports = (rawPassports && typeof rawPassports === 'object' && !Array.isArray(rawPassports))
    ? rawPassports
    : {};

  const rawLedger = readJsonSafe(saltMintFile, null);
  const saltMintLedger = (rawLedger && typeof rawLedger === 'object') ? rawLedger : {
    version: 'v19.0',
    purchasingClosed: true,
    userGasUsd: 0,
    discountPercent: 15,
    saltMintVault: {
      burnSliceBps: 500,
      lockSliceBps: 1000,
      codeEnforced: true,
      purchasingClosed: true,
      cumulativeBurnSimulatedUsd: 0,
      cumulativeLockSimulatedUsd: 0,
      liveCheckoutSpendUsd: 0,
    },
    receipts: [],
  };
  if (!Array.isArray(saltMintLedger.receipts)) saltMintLedger.receipts = [];

  let cachedBlockHead = { blockNumber: null, blockHex: null, fetchedAtMs: 0, liveRead: false };
  let cachedPoolQuoteSnap = { data: null, fetchedAtMs: 0 };

  function persistPassports() {
    writeJsonAtomic(passportsFile, passports);
  }

  function persistSaltMint() {
    if (saltMintLedger.receipts.length > 300) saltMintLedger.receipts.length = 300;
    writeJsonAtomic(saltMintFile, saltMintLedger);
  }

  async function readChain777111BlockHead() {
    const now = Date.now();
    if (cachedBlockHead.fetchedAtMs && (now - cachedBlockHead.fetchedAtMs) < 30_000) {
      return cachedBlockHead;
    }
    try {
      const r = await fetchJsonTimeout(chainRpcUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'eth_blockNumber', params: [] }),
      }, 3500);
      if (r.ok && r.json && typeof r.json.result === 'string' && r.json.result.startsWith('0x')) {
        const num = parseInt(r.json.result, 16);
        cachedBlockHead = { blockNumber: num, blockHex: r.json.result, fetchedAtMs: now, liveRead: true };
        return cachedBlockHead;
      }
    } catch { /* offline fallback */ }
    cachedBlockHead = { blockNumber: null, blockHex: null, fetchedAtMs: now, liveRead: false };
    return cachedBlockHead;
  }

  async function stampCraftReceipt({
    citizenId = 'citizen_elena',
    receiptType = 'CARTRIDGE_SEAL',
    subjectId = '',
    subjectTitle = '',
    payload = {},
  }) {
    const cid = cleanId(citizenId);
    const rType = VALID_CRAFT_RECEIPT_TYPES.includes(String(receiptType || '').toUpperCase())
      ? String(receiptType).toUpperCase()
      : 'CARTRIDGE_SEAL';
    const block = await readChain777111BlockHead();
    const nowUtc = new Date().toISOString();
    const canonicalBody = JSON.stringify({
      citizenId: cid,
      receiptType: rType,
      subjectId: cleanStr(subjectId, 120),
      subjectTitle: cleanStr(subjectTitle, 160),
      payload,
      chainId: 777111,
      blockNumber: block.blockNumber,
      stampedAtUtc: nowUtc,
    });
    const contentSha256 = sha256Hex(canonicalBody);
    const receiptId = `CRAFT-777111-${contentSha256.slice(0, 12).toUpperCase()}`;

    const receipt = {
      receiptId,
      receiptType: rType,
      citizenId: cid,
      subjectId: cleanStr(subjectId || receiptId, 120),
      subjectTitle: cleanStr(subjectTitle || rType, 160),
      contentSha256,
      sha256: contentSha256,
      chainId: 777111,
      chainIdHex: '0xbdb97',
      anchoredBlockNumber: block.blockNumber ?? 'AWAITING_LIVE_RPC',
      anchoredBlockHex: block.blockHex || null,
      liveChainAnchor: block.liveRead,
      userGasUsd: 0,
      gasless: true,
      stampedAtUtc: nowUtc,
    };

    saltMintLedger.receipts.unshift(receipt);
    persistSaltMint();
    return receipt;
  }

  function ensurePassport(citizenId, defaults = {}) {
    const cid = cleanId(citizenId);
    if (!passports[cid]) {
      const nowUtc = new Date().toISOString();
      const passportId = `PASSPORT-${sha256Hex(cid).slice(0, 10).toUpperCase()}`;
      passports[cid] = {
        passportId,
        version: 'v19.0',
        privacy: {
          privateByDefault: true,
          citizenControlled: true,
          neverSold: true,
          freeAlways: true,
        },
        identity: {
          citizenId: cid,
          name: cleanStr(defaults.name || defaults.displayName || cid, 80),
          avatarId: cleanStr(defaults.avatarId || 'atlantean_navigator', 48),
          avatarStyle: cleanStr(defaults.avatarStyle || 'Atlantean Navigator', 64),
          homeId: 'WA13',
          homeTitle: 'WA13 MY PROVADIA Personal Sanctuary',
          issuedAtUtc: nowUtc,
        },
        reputation: {
          standing: 'FOUNDING_CITIZEN',
          earnedScore: 100,
          earnedNeverBought: true,
          completedQuests: [],
          certifications: ['WA13_SANCTUARY_ARRIVAL'],
          contributions: [],
        },
        relationships: [
          {
            agentId: 'solnik-mcr-0150',
            name: 'Solnik MCR-0150',
            role: 'Personal Sanctuary Guide & Living Companion',
            trustLevel: 1,
            lastInteractionUtc: nowUtc,
            memoryNotes: ['Welcomed citizen into WA13 MY PROVADIA Sanctuary on first sign-in.'],
          },
        ],
        ownership: [
          {
            itemId: 'WA13-SANCTUARY-DEED',
            kind: 'RESIDENCE',
            title: 'WA13 MY PROVADIA Personal Sanctuary',
            cartridgeUrl: '/my_home.html',
            craftSealId: `SEAL-WA13-${sha256Hex(cid).slice(0, 8).toUpperCase()}`,
            chainId: 777111,
            acquiredAtUtc: nowUtc,
            freeEntitlement: true,
          },
        ],
        chronicle: [
          {
            entryId: `CHR-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
            agentId: 'solnik-mcr-0150',
            title: 'Civilization Passport Issued Free',
            summary: `Auto-issued private Civilization Passport (${passportId}) for WA13 MY PROVADIA Sanctuary.`,
            district: 'WA13',
            loggedAtUtc: nowUtc,
          },
        ],
        savedTools: [],
        updatedAtUtc: nowUtc,
      };
      persistPassports();
    }
    return passports[cid];
  }

  function updatePassport(citizenId, updates = {}) {
    const p = ensurePassport(citizenId, updates);
    if (updates && updates.baseUpdatedAtUtc && p.updatedAtUtc) {
      const serverTs = Date.parse(p.updatedAtUtc);
      const clientTs = Date.parse(String(updates.baseUpdatedAtUtc));
      if (Number.isFinite(serverTs) && Number.isFinite(clientTs) && serverTs > clientTs && updates.forceOverwrite !== true) {
        return {
          __conflict: true,
          statusCode: 409,
          ok: false,
          error: 'CONFLICT_STALE_LOCAL',
          message: 'Server passport is newer than client baseUpdatedAtUtc. Reload authoritative server state before saving.',
          serverUpdatedAtUtc: p.updatedAtUtc,
          clientBaseUpdatedAtUtc: String(updates.baseUpdatedAtUtc),
          passport: p,
        };
      }
    }
    const nowUtc = new Date().toISOString();
    if (updates.name || updates.displayName) {
      p.identity.name = cleanStr(updates.name || updates.displayName, 80);
    }
    if (updates.avatarId) {
      const styleObj = DEFAULT_AVATAR_STYLES.find((s) => s.id === updates.avatarId);
      p.identity.avatarId = cleanStr(updates.avatarId, 48);
      p.identity.avatarStyle = styleObj ? styleObj.label : cleanStr(updates.avatarStyle || updates.avatarId, 64);
    } else if (updates.avatarStyle) {
      p.identity.avatarStyle = cleanStr(updates.avatarStyle, 64);
    }
    if (updates.contribution && typeof updates.contribution === 'string') {
      const note = cleanStr(updates.contribution, 180);
      if (note) {
        p.reputation.contributions.unshift({ note, earnedAtUtc: nowUtc });
        if (p.reputation.contributions.length > 50) p.reputation.contributions.length = 50;
        p.reputation.earnedScore += 10;
      }
    }
    if (updates.relationship && typeof updates.relationship === 'object') {
      const aid = cleanStr(updates.relationship.agentId || '', 64);
      if (aid) {
        let rel = p.relationships.find((r) => r.agentId === aid);
        if (!rel) {
          rel = {
            agentId: aid,
            name: cleanStr(updates.relationship.name || aid, 80),
            role: cleanStr(updates.relationship.role || 'PROVADIA Agent', 80),
            trustLevel: 1,
            lastInteractionUtc: nowUtc,
            memoryNotes: [],
          };
          p.relationships.push(rel);
        } else {
          rel.trustLevel = Math.min(10, (rel.trustLevel || 1) + 1);
          rel.lastInteractionUtc = nowUtc;
        }
        if (updates.relationship.note) {
          rel.memoryNotes.unshift(cleanStr(updates.relationship.note, 200));
          if (rel.memoryNotes.length > 12) rel.memoryNotes.length = 12;
        }
      }
    }
    p.updatedAtUtc = nowUtc;
    persistPassports();
    return p;
  }

  function appendChronicle(citizenId, { agentId = 'solnik-mcr-0150', title = '', summary = '', district = 'WA13', craftSealId = null, tag = '' }) {
    const p = ensurePassport(citizenId);
    const nowUtc = new Date().toISOString();
    const entry = {
      entryId: `CHR-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      agentId: cleanStr(agentId, 64),
      title: cleanStr(title || tag || 'Citizen Milestone', 120),
      tag: tag ? cleanStr(tag, 64) : null,
      summary: cleanStr(summary || 'Recorded in Agent Chronicle.', 360),
      district: cleanStr(district, 48),
      craftSealId: craftSealId ? cleanStr(craftSealId, 64) : null,
      loggedAtUtc: nowUtc,
    };
    p.chronicle.unshift(entry);
    if (p.chronicle.length > 100) p.chronicle.length = 100;
    p.updatedAtUtc = nowUtc;
    persistPassports();
    return { passport: p, entry };
  }

  async function saveMicroToolWork(citizenId, { toolSlug = '', toolId = '', toolName = '', inputSummary = '', outputSummary = '', summary = '', data = {}, payload = null }) {
    const p = ensurePassport(citizenId);
    const slug = cleanStr(toolSlug || toolId || 'solnik-micro-tool', 64);
    const name = cleanStr(toolName || slug, 120);
    const outSum = cleanStr(outputSummary || summary, 300);
    const mergedData = (data && typeof data === 'object' && Object.keys(data).length > 0)
      ? data
      : (payload && typeof payload === 'object' ? payload : {});
    const nowUtc = new Date().toISOString();
    const receipt = await stampCraftReceipt({
      citizenId: p.identity.citizenId,
      receiptType: 'MICRO_TOOL_SAVE',
      subjectId: slug,
      subjectTitle: name,
      payload: { inputSummary: cleanStr(inputSummary, 160), outputSummary: outSum.slice(0, 200) },
    });

    const record = {
      saveId: `TOOL-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      toolSlug: slug,
      toolId: slug,
      toolName: name,
      inputSummary: cleanStr(inputSummary, 220),
      outputSummary: outSum,
      summary: outSum,
      data: mergedData,
      craftSealId: receipt.receiptId,
      savedAtUtc: nowUtc,
    };
    p.savedTools.unshift(record);
    if (p.savedTools.length > 50) p.savedTools.length = 50;
    p.reputation.earnedScore += 5;
    p.updatedAtUtc = nowUtc;
    persistPassports();
    return { passport: p, savedTool: record, craftReceipt: receipt };
  }

  async function recordOwnership(citizenId, { itemId = '', kind = 'CARTRIDGE', title = '', cartridgeUrl = '', metadata = {} }) {
    const p = ensurePassport(citizenId);
    const cleanItemId = cleanStr(itemId || `ITEM-${crypto.randomBytes(3).toString('hex').toUpperCase()}`, 80);
    const cleanTitle = cleanStr(title || cleanItemId, 140);
    const nowUtc = new Date().toISOString();

    const receipt = await stampCraftReceipt({
      citizenId: p.identity.citizenId,
      receiptType: String(kind).toUpperCase() === 'RESIDENCE' ? 'WA13_HOME_DEED' : 'CARTRIDGE_SEAL',
      subjectId: cleanItemId,
      subjectTitle: cleanTitle,
      payload: metadata,
    });

    const existingIdx = p.ownership.findIndex((o) => o.itemId === cleanItemId);
    const item = {
      itemId: cleanItemId,
      kind: cleanStr(kind || 'CARTRIDGE', 40).toUpperCase(),
      title: cleanTitle,
      cartridgeUrl: cleanStr(cartridgeUrl, 240) || null,
      craftSealId: receipt.receiptId,
      craftSealSha256: receipt.contentSha256,
      chainId: 777111,
      acquiredAtUtc: nowUtc,
      metadata: metadata && typeof metadata === 'object' ? metadata : {},
    };
    if (existingIdx >= 0) p.ownership[existingIdx] = item;
    else p.ownership.unshift(item);
    p.updatedAtUtc = nowUtc;
    persistPassports();
    return { passport: p, ownershipItem: item, craftReceipt: receipt };
  }

  function quoteSaltMintDiscount(rawPriceUsd) {
    const baseUsd = Math.max(0, Math.min(100_000, Number(rawPriceUsd) || 49));
    const discountPercent = 15;
    const discountUsd = Number((baseUsd * (discountPercent / 100)).toFixed(2));
    const finalUsd = Number((baseUsd - discountUsd).toFixed(2));
    const saltMintBurnUsd = Number((finalUsd * 0.05).toFixed(2));
    const saltMintLockUsd = Number((finalUsd * 0.10).toFixed(2));
    return {
      ok: true,
      purchasingClosed: true,
      commercialUtilityOnly: true,
      noInvestmentReturnPromise: true,
      baseUsd,
      discountPercent,
      discountUsd,
      finalUsd,
      saltMintVaultSlice: {
        burnBps: 500,
        lockBps: 1000,
        estimatedBurnUsd: saltMintBurnUsd,
        estimatedLockUsd: saltMintLockUsd,
        note: 'Code-enforced Salt-Mint Vault utility slice. Live checkout purchasing remains CLOSED until Founder opens it.',
      },
      solanaMint: SOLANA_PROVADIA_MINT,
      solanaPool: SOLANA_PROVADIA_POOL,
    };
  }

  // v39.0.0-rc1 Reg #30: Exact BigInt Bidirectional Unit-Safe Solana Quote Guard (9-dec SOL <-> 6-dec PROVADIA)
  const SOL_DECIMALS = 9;
  const PRV_DECIMALS = 6;
  const PRV_MAX_SUPPLY_BASE = 1_000_000_000n * 1_000_000n;

  function uiStrToBigIntBase(val, decimals) {
    if (val === null || val === undefined || val === '') return { ok: false, code: 'ERR_MISSING_AMOUNT', message: 'Amount is required.' };
    const s = typeof val === 'number'
      ? (Number.isFinite(val) ? val.toFixed(decimals + 4).replace(/\.?0+$/, '') : '')
      : String(val).trim();
    if (!/^\d+(?:\.\d+)?$/.test(s)) {
      return { ok: false, code: 'ERR_INVALID_AMOUNT_FORMAT', message: `Amount must be a positive decimal number: "${val}"` };
    }
    const [intPart, fracPart = ''] = s.split('.');
    const trimFrac = fracPart.replace(/0+$/, '');
    if (trimFrac.length > decimals) {
      return { ok: false, code: 'ERR_EXCESSIVE_DECIMAL_PRECISION', message: `Amount "${val}" exceeds ${decimals} decimal places.` };
    }
    const padded = trimFrac.padEnd(decimals, '0');
    const baseUnits = BigInt(intPart) * (10n ** BigInt(decimals)) + BigInt(padded || '0');
    if (baseUnits <= 0n) return { ok: false, code: 'ERR_NON_POSITIVE_AMOUNT', message: 'Amount must be greater than zero.' };
    return { ok: true, baseUnits };
  }

  function parseStrictIntBase(val) {
    const s = String(val ?? '').trim();
    if (!/^\d+$/.test(s)) return { ok: false, code: 'ERR_INVALID_BASE_UNITS', message: `Base units must be a positive integer string: "${val}"` };
    const bi = BigInt(s);
    if (bi <= 0n) return { ok: false, code: 'ERR_NON_POSITIVE_AMOUNT', message: 'Base units must be > 0.' };
    return { ok: true, baseUnits: bi };
  }

  function bigIntBaseToUiStr(bi, decimals) {
    const scale = 10n ** BigInt(decimals);
    const whole = bi / scale;
    const frac = (bi % scale).toString().padStart(decimals, '0').replace(/0+$/, '');
    return frac ? `${whole.toString()}.${frac}` : whole.toString();
  }

  async function getSolanaCoinQuote(rawParams = {}) {
    const fail = (statusCode, code, message, extra = {}) => ({
      ok: false,
      statusCode,
      code,
      error: code,
      message,
      isEstimate: true,
      signAllowed: false,
      nonCustodial: true,
      serverSigns: false,
      pool: SOLANA_PROVADIA_POOL,
      provadiaMint: SOLANA_PROVADIA_MINT,
      ...extra,
    });

    const p = rawParams || {};
    const rawSide = p.side !== undefined && p.side !== null && String(p.side).trim() !== ''
      ? String(p.side).trim().toLowerCase()
      : null;
    const rawIn = p.inputMint ? cleanStr(p.inputMint, 64) : null;
    const rawOut = p.outputMint ? cleanStr(p.outputMint, 64) : null;
    const rawPool = p.pool ? cleanStr(p.pool, 64) : null;

    if (rawPool && rawPool !== SOLANA_PROVADIA_POOL) {
      return fail(400, 'ERR_UNSUPPORTED_POOL_ADDRESS', `Pool address must match canonical File 195 pool ${SOLANA_PROVADIA_POOL}.`);
    }

    // Resolve side deterministically and reject conflicting side vs mint pairs
    let side = null;
    if (rawSide) {
      if (['buy', 'buy_provadia', 'sol_to_provadia'].includes(rawSide)) side = 'BUY_PROVADIA';
      else if (['sell', 'sell_provadia', 'provadia_to_sol'].includes(rawSide)) side = 'SELL_PROVADIA';
      else return fail(400, 'ERR_INVALID_SIDE', `Unsupported side "${p.side}". Use "buy" or "sell".`);
    } else if (rawIn || rawOut) {
      if (rawIn === SOLANA_PROVADIA_MINT || rawOut === SOLANA_WRAPPED_SOL_MINT) side = 'SELL_PROVADIA';
      else if (rawIn === SOLANA_WRAPPED_SOL_MINT || rawOut === SOLANA_PROVADIA_MINT) side = 'BUY_PROVADIA';
      else return fail(400, 'ERR_UNSUPPORTED_MINT', 'inputMint/outputMint must be SOL and canonical File 195 PROVADIA.');
    } else {
      side = 'BUY_PROVADIA';
    }

    const isBuy = side === 'BUY_PROVADIA';
    const expectedIn = isBuy ? SOLANA_WRAPPED_SOL_MINT : SOLANA_PROVADIA_MINT;
    const expectedOut = isBuy ? SOLANA_PROVADIA_MINT : SOLANA_WRAPPED_SOL_MINT;
    const decimalsIn = isBuy ? SOL_DECIMALS : PRV_DECIMALS;
    const decimalsOut = isBuy ? PRV_DECIMALS : SOL_DECIMALS;

    if (rawIn && rawIn !== expectedIn) {
      return fail(400, 'ERR_CONFLICTING_SIDE_AND_MINTS', `inputMint "${rawIn}" conflicts with side ${side} (expected ${expectedIn}).`);
    }
    if (rawOut && rawOut !== expectedOut) {
      return fail(400, 'ERR_CONFLICTING_SIDE_AND_MINTS', `outputMint "${rawOut}" conflicts with side ${side} (expected ${expectedOut}).`);
    }

    // Slippage validation
    const slipRaw = p.slippageBps === undefined || p.slippageBps === null || p.slippageBps === '' ? '100' : String(p.slippageBps).trim();
    if (!/^\d+$/.test(slipRaw)) return fail(400, 'ERR_INVALID_SLIPPAGE_BPS', 'slippageBps must be an integer between 1 and 5000.');
    const slip = Number(slipRaw);
    if (slip < 1 || slip > 5000) return fail(400, 'ERR_INVALID_SLIPPAGE_BPS', 'slippageBps must be between 1 and 5000.');

    // Strict amount unit validation — reject mismatched side-specific or conflicting params!
    const has = (v) => v !== undefined && v !== null && String(v).trim() !== '';
    if (!isBuy && (has(p.amountSol) || has(p.amountLamports))) {
      return fail(400, 'ERR_CONFLICTING_AMOUNT_UNITS', 'amountSol / amountLamports are only valid for BUY_PROVADIA (SOL input).');
    }
    if (isBuy && has(p.amountProvadia)) {
      return fail(400, 'ERR_CONFLICTING_AMOUNT_UNITS', 'amountProvadia is only valid for SELL_PROVADIA (PROVADIA input).');
    }

    const parsedCandidates = [];
    const checkUi = (label, v) => {
      if (!has(v)) return null;
      const r = uiStrToBigIntBase(v, decimalsIn);
      if (!r.ok) return r;
      parsedCandidates.push({ label, baseUnits: r.baseUnits });
      return null;
    };
    const checkRaw = (label, v) => {
      if (!has(v)) return null;
      const r = parseStrictIntBase(v);
      if (!r.ok) return r;
      parsedCandidates.push({ label, baseUnits: r.baseUnits });
      return null;
    };

    const errA = checkUi('amountSol', p.amountSol)
      || checkUi('amountProvadia', p.amountProvadia)
      || checkUi('amountUi', p.amountUi)
      || checkUi('amount', p.amount)
      || checkRaw('amountLamports', p.amountLamports)
      || checkRaw('amountRaw', p.amountRaw)
      || checkRaw('amountBaseUnits', p.amountBaseUnits);
    if (errA) return fail(400, errA.code, errA.message);

    let inBaseUnits;
    if (parsedCandidates.length === 0) {
      inBaseUnits = isBuy ? 100_000_000n : 100_000n * 1_000_000n; // default 0.1 SOL or 100,000 PROVADIA
    } else {
      inBaseUnits = parsedCandidates[0].baseUnits;
      for (let i = 1; i < parsedCandidates.length; i += 1) {
        if (parsedCandidates[i].baseUnits !== inBaseUnits) {
          return fail(
            400,
            'ERR_CONFLICTING_AMOUNT_UNITS',
            `Conflicting amount parameters: ${parsedCandidates[0].label} (${inBaseUnits}) !== ${parsedCandidates[i].label} (${parsedCandidates[i].baseUnits}).`,
          );
        }
      }
    }

    const inUiStr = bigIntBaseToUiStr(inBaseUnits, decimalsIn);
    const inUiNum = Number(inUiStr);

    const directLinks = {
      jupiterSwapUrl: isBuy
        ? `https://jup.ag/swap/SOL-${SOLANA_PROVADIA_MINT}`
        : `https://jup.ag/swap/${SOLANA_PROVADIA_MINT}-SOL`,
      raydiumSwapUrl: `https://raydium.io/swap/?inputMint=${isBuy ? 'sol' : SOLANA_PROVADIA_MINT}&outputMint=${isBuy ? SOLANA_PROVADIA_MINT : 'sol'}`,
      pumpFunUrl: `https://pump.fun/coin/${SOLANA_PROVADIA_MINT}`,
      solscanUrl: `https://solscan.io/token/${SOLANA_PROVADIA_MINT}`,
    };

    // 1. Try live Jupiter Quote APIs server-side with strict identity & bounds validation
    if (!p._skipJupiterForTest) {
      const jupEndpoints = [
        `https://lite-api.jup.ag/swap/v1/quote?inputMint=${encodeURIComponent(expectedIn)}&outputMint=${encodeURIComponent(expectedOut)}&amount=${inBaseUnits.toString()}&slippageBps=${slip}`,
        `https://quote-api.jup.ag/v6/quote?inputMint=${encodeURIComponent(expectedIn)}&outputMint=${encodeURIComponent(expectedOut)}&amount=${inBaseUnits.toString()}&slippageBps=${slip}`,
      ];
      for (const jUrl of jupEndpoints) {
        try {
          const r = await fetchJsonTimeout(jUrl, { headers: { Accept: 'application/json' } }, 4000);
          if (r.ok && r.json && /^\d+$/.test(String(r.json.outAmount || ''))) {
            const outBase = BigInt(r.json.outAmount);
            if (r.json.inputMint && r.json.inputMint !== expectedIn) continue;
            if (r.json.outputMint && r.json.outputMint !== expectedOut) continue;
            if (outBase <= 0n) continue;
            if (isBuy && outBase > PRV_MAX_SUPPLY_BASE) continue;
            const outUiStr = bigIntBaseToUiStr(outBase, decimalsOut);
            return {
              ok: true,
              statusCode: 200,
              source: 'LIVE_JUPITER_SERVER_PROXY',
              quoteType: 'LIVE_AGGREGATOR_ESTIMATE',
              isEstimate: true,
              signAllowed: false,
              liveQuote: true,
              stale: false,
              nonCustodial: true,
              serverSigns: false,
              side,
              inputMint: expectedIn,
              outputMint: expectedOut,
              inputSymbol: isBuy ? 'SOL' : 'PROVADIA',
              outputSymbol: isBuy ? 'PROVADIA' : 'SOL',
              decimalsIn,
              decimalsOut,
              pool: SOLANA_PROVADIA_POOL,
              amountSol: isBuy ? inUiNum : Number(outUiStr),
              inAmountLamports: isBuy ? inBaseUnits.toString() : null,
              inAmountRaw: inBaseUnits.toString(),
              inAmountUi: inUiNum,
              inAmountUiStr: inUiStr,
              outAmountRaw: outBase.toString(),
              outAmountUi: Number(outUiStr),
              outAmountUiStr: outUiStr,
              priceImpactPct: r.json.priceImpactPct ?? null,
              slippageBps: slip,
              routePlanSteps: Array.isArray(r.json.routePlan) ? r.json.routePlan.length : 1,
              quoteResponse: r.json,
              directLinks,
              fetchedAtUtc: new Date().toISOString(),
            };
          }
        } catch { /* try next endpoint */ }
      }
    }

    // 2. Fallback: Live GeckoTerminal File 195 pool validated constant-product (x*y=k) estimate
    const now = Date.now();
    let poolSnap = p._mockPoolSnap || ((cachedPoolQuoteSnap.data && (now - cachedPoolQuoteSnap.fetchedAtMs) < 90_000)
      ? cachedPoolQuoteSnap.data
      : null);

    if (!poolSnap) {
      try {
        const g = await fetchJsonTimeout(
          `https://api.geckoterminal.com/api/v2/networks/solana/pools/${SOLANA_PROVADIA_POOL}`,
          { headers: { Accept: 'application/json' } },
          4500,
        );
        if (g.ok && g.json && g.json.data && g.json.data.attributes) {
          const d = g.json.data;
          const a = d.attributes;
          const baseId = d.relationships?.base_token?.data?.id || '';
          const quoteId = d.relationships?.quote_token?.data?.id || '';
          const isExpectedPool = d.id === `solana_${SOLANA_PROVADIA_POOL}` && a.address === SOLANA_PROVADIA_POOL;
          const isBasePrv = baseId === `solana_${SOLANA_PROVADIA_MINT}`;
          const isQuotePrv = quoteId === `solana_${SOLANA_PROVADIA_MINT}`;
          if (isExpectedPool && (isBasePrv || isQuotePrv)) {
            const priceUsd = Number(isBasePrv ? a.base_token_price_usd : a.quote_token_price_usd);
            const priceSol = Number(isBasePrv ? a.base_token_price_native_currency : a.quote_token_price_native_currency);
            const reserveUsd = Number(a.reserve_in_usd);
            if (Number.isFinite(priceUsd) && priceUsd > 0 && Number.isFinite(priceSol) && priceSol > 0 && Number.isFinite(reserveUsd) && reserveUsd > 0) {
              // Constant-product 50/50 USD reserve split -> integer base reserves for x*y=k cap
              const halfUsd = reserveUsd / 2;
              const solPriceUsd = priceUsd / priceSol;
              const reservePrvBase = BigInt(Math.max(1, Math.floor((halfUsd / priceUsd) * 1e6)));
              const reserveSolLamports = BigInt(Math.max(1, Math.floor((halfUsd / solPriceUsd) * 1e9)));
              poolSnap = {
                verifiedNetwork: 'solana',
                verifiedPool: SOLANA_PROVADIA_POOL,
                verifiedMint: SOLANA_PROVADIA_MINT,
                priceSide: isBasePrv ? 'base' : 'quote',
                priceUsd,
                priceSol,
                reserveUsd,
                reserveSolLamports: reserveSolLamports.toString(),
                reserveProvadiaBase: reservePrvBase.toString(),
                fdvUsd: Number.isFinite(Number(a.fdv_usd)) ? Number(a.fdv_usd) : null,
                fetchedAtMs: now,
                fetchedAtUtc: new Date(now).toISOString(),
              };
              cachedPoolQuoteSnap = { data: poolSnap, fetchedAtMs: now };
            }
          }
        }
      } catch { /* ignore */ }
    }

    if (poolSnap && poolSnap.reserveSolLamports && poolSnap.reserveProvadiaBase) {
      const snapAgeMs = now - (poolSnap.fetchedAtMs || Date.parse(poolSnap.fetchedAtUtc || ''));
      if (!Number.isFinite(snapAgeMs) || snapAgeMs > 120_000) {
        return fail(503, 'ERR_STALE_RESERVE_SNAPSHOT', 'Cached pool reserve snapshot is stale (>120s). Zero stale quote emitted.', {
          liveQuote: false,
          stale: true,
          directLinks,
        });
      }
      const rSol = BigInt(poolSnap.reserveSolLamports);
      const rPrv = BigInt(poolSnap.reserveProvadiaBase);
      const reserveIn = isBuy ? rSol : rPrv;
      const reserveOut = isBuy ? rPrv : rSol;
      const feeBps = 30n; // 0.30% AMM constant-product fee
      const inAfterFee = (inBaseUnits * (10000n - feeBps)) / 10000n;
      if (inAfterFee <= 0n) {
        return fail(422, 'ERR_OUTPUT_DUST_ZERO', 'Input amount is too small after AMM fee.', { directLinks });
      }
      const outBase = (reserveOut * inAfterFee) / (reserveIn + inAfterFee);
      if (outBase <= 0n) {
        return fail(422, 'ERR_OUTPUT_DUST_ZERO', 'Quoted output rounds to zero base units.', { directLinks });
      }
      if (outBase >= reserveOut) {
        return fail(422, 'ERR_IMPOSSIBLE_OUTPUT_EXCEEDS_RESERVE', 'Quoted output cannot meet or exceed pool reserve.', { directLinks });
      }
      if (isBuy && outBase > PRV_MAX_SUPPLY_BASE) {
        return fail(422, 'ERR_IMPOSSIBLE_OUTPUT_EXCEEDS_SUPPLY', 'Quoted PROVADIA output exceeds total token supply.', { directLinks });
      }
      const impactPct = Number(((Number(inBaseUnits) / (Number(reserveIn) + Number(inBaseUnits))) * 100).toFixed(4));
      if (impactPct > 50) {
        return fail(422, 'ERR_EXCESSIVE_PRICE_IMPACT', `Order size creates ${impactPct}% price impact against current pool depth (>50% safety cap).`, {
          priceImpactPct: impactPct,
          reserveUsd: poolSnap.reserveUsd,
          directLinks,
        });
      }
      const outUiStr = bigIntBaseToUiStr(outBase, decimalsOut);
      return {
        ok: true,
        statusCode: 200,
        source: 'LIVE_GECKOTERMINAL_CONSTANT_PRODUCT_ESTIMATE',
        quoteType: 'INFORMATIONAL_ESTIMATE_ONLY',
        reserveModel: 'LIVE_GECKO_50_50_CONSTANT_PRODUCT_ESTIMATE',
        isEstimate: true,
        signAllowed: false,
        liveQuote: true,
        stale: false,
        nonCustodial: true,
        serverSigns: false,
        side,
        inputMint: expectedIn,
        outputMint: expectedOut,
        inputSymbol: isBuy ? 'SOL' : 'PROVADIA',
        outputSymbol: isBuy ? 'PROVADIA' : 'SOL',
        decimalsIn,
        decimalsOut,
        pool: SOLANA_PROVADIA_POOL,
        amountSol: isBuy ? inUiNum : Number(outUiStr),
        inAmountLamports: isBuy ? inBaseUnits.toString() : null,
        inAmountRaw: inBaseUnits.toString(),
        inAmountUi: inUiNum,
        inAmountUiStr: inUiStr,
        outAmountRaw: outBase.toString(),
        outAmountUi: Number(outUiStr),
        outAmountUiStr: outUiStr,
        priceSol: poolSnap.priceSol,
        priceUsd: poolSnap.priceUsd,
        priceSide: poolSnap.priceSide,
        reserveUsd: poolSnap.reserveUsd,
        priceImpactPct: impactPct,
        slippageBps: slip,
        directLinks,
        note: 'Informational constant-product (x*y=k) estimate from live verified File 195 GeckoTerminal pool (50/50 reserve model, 0.30% AMM fee). Estimates never enable signing — execute swaps directly in Phantom, Jupiter, or Raydium.',
        fetchedAtUtc: poolSnap.fetchedAtUtc,
      };
    }

    // 3. Honest unavailable response — NEVER fabricates prices or returns false zero!
    return fail(503, 'UPSTREAM_QUOTE_UNAVAILABLE', 'Live Solana quote upstreams are temporarily unreachable. Zero price data is fabricated.', {
      source: 'UPSTREAM_QUOTE_UNAVAILABLE_DIRECT_LINKS_READY',
      liveQuote: false,
      stale: true,
      side,
      inputMint: expectedIn,
      outputMint: expectedOut,
      inAmountRaw: inBaseUnits.toString(),
      inAmountUi: inUiNum,
      outAmountRaw: null,
      outAmountUi: null,
      slippageBps: slip,
      directLinks,
      fetchedAtUtc: new Date().toISOString(),
    });
  }

  async function getSaltMintStatus() {
    const block = await readChain777111BlockHead();
    return {
      ok: true,
      version: 'v19.0',
      purchasingClosed: true,
      userGasUsd: 0,
      gaslessProofOfCraft: true,
      discountPercent: 15,
      chainId: 777111,
      chainIdHex: '0xbdb97',
      chainRpcUrl,
      liveBlockNumber: block.blockNumber ?? 'AWAITING_LIVE_RPC',
      liveChainAnchor: block.liveRead,
      founderOwner: FOUNDER_OWNER_EVM,
      solanaMint: SOLANA_PROVADIA_MINT,
      solanaPool: SOLANA_PROVADIA_POOL,
      saltMintVault: saltMintLedger.saltMintVault,
      totalPassportsIssued: Object.keys(passports).length,
      totalCraftReceipts: saltMintLedger.receipts.length,
      recentReceipts: saltMintLedger.receipts.slice(0, 20),
    };
  }

  function getHealthSummary() {
    return {
      status: 'OK',
      degradedCount: 0,
      passportsIssuedCount: Object.keys(passports).length,
      craftReceiptsCount: saltMintLedger.receipts.length,
      userGasUsd: 0,
      purchasingClosed: true,
      solanaQuoteProxyReady: true,
    };
  }

  return {
    DEFAULT_AVATAR_STYLES,
    ensurePassport,
    updatePassport,
    appendChronicle,
    saveMicroToolWork,
    recordOwnership,
    stampCraftReceipt,
    quoteSaltMintDiscount,
    getSolanaCoinQuote,
    getSaltMintStatus,
    getHealthSummary,
  };
}

export async function handlePassportAndSaltMintRoute(req, res, url, method, readJsonBody, sendJson, engine) {
  const p = url.pathname.replace(/\/+$/, '') || '/';

  // Civilization Passport routes
  if (p === '/api/passport') {
    if (method === 'GET') {
      const cid = url.searchParams.get('citizenId') || url.searchParams.get('playerId') || 'citizen_elena';
      const passport = engine.ensurePassport(cid, { name: url.searchParams.get('name') || '' });
      return sendJson(res, { ok: true, passport, avatarStyles: engine.DEFAULT_AVATAR_STYLES });
    }
    if (method === 'POST') {
      const body = await readJsonBody(req);
      const cid = body.citizenId || body.playerId || 'citizen_elena';
      const result = engine.updatePassport(cid, body);
      if (result && result.__conflict) {
        const { __conflict, statusCode, ...payload } = result;
        return sendJson(res, payload, statusCode || 409);
      }
      return sendJson(res, { ok: true, serverAcknowledged: true, passport: result });
    }
  }

  if (method === 'POST' && p === '/api/passport/chronicle') {
    const body = await readJsonBody(req);
    const cid = body.citizenId || body.playerId || 'citizen_elena';
    const out = engine.appendChronicle(cid, body);
    return sendJson(res, { ok: true, ...out });
  }

  if (method === 'POST' && p === '/api/passport/tool-save') {
    const body = await readJsonBody(req);
    const cid = body.citizenId || body.playerId || 'citizen_elena';
    const out = await engine.saveMicroToolWork(cid, body);
    return sendJson(res, { ok: true, ...out });
  }

  if (method === 'POST' && p === '/api/passport/ownership') {
    const body = await readJsonBody(req);
    const cid = body.citizenId || body.playerId || 'citizen_elena';
    const out = await engine.recordOwnership(cid, body);
    return sendJson(res, { ok: true, ...out });
  }

  // Gasless Proof-of-Craft Ledger & Salt-Mint Vault routes
  if (method === 'GET' && p === '/api/saltmint/status') {
    const status = await engine.getSaltMintStatus();
    return sendJson(res, status);
  }

  if (method === 'POST' && p === '/api/saltmint/receipt') {
    const body = await readJsonBody(req);
    const receipt = await engine.stampCraftReceipt({
      citizenId: body.citizenId || body.playerId || 'citizen_elena',
      receiptType: body.receiptType || body.type || 'CARTRIDGE_SEAL',
      subjectId: body.subjectId || '',
      subjectTitle: body.subjectTitle || body.title || '',
      payload: body.payload && typeof body.payload === 'object' ? body.payload : {},
    });
    return sendJson(res, { ok: true, receipt });
  }

  if (method === 'GET' && p === '/api/saltmint/quote-discount') {
    const price = url.searchParams.get('priceUsd') || url.searchParams.get('usdPrice') || url.searchParams.get('price') || '49';
    return sendJson(res, engine.quoteSaltMintDiscount(price));
  }

  // Bidirectional Unit-Safe Solana Coin Quote Proxy (v39.0.0-rc1 Reg #30)
  if (method === 'GET' && p === '/api/coin/solana/quote') {
    const sp = url.searchParams;
    const out = await engine.getSolanaCoinQuote({
      side: sp.get('side') ?? undefined,
      inputMint: sp.get('inputMint') ?? undefined,
      outputMint: sp.get('outputMint') ?? undefined,
      pool: sp.get('pool') ?? sp.get('poolAddress') ?? undefined,
      amountSol: sp.get('amountSol') ?? undefined,
      amountProvadia: sp.get('amountProvadia') ?? undefined,
      amountUi: sp.get('amountUi') ?? undefined,
      amount: sp.get('amount') ?? undefined,
      amountLamports: sp.get('amountLamports') ?? undefined,
      amountRaw: sp.get('amountRaw') ?? undefined,
      amountBaseUnits: sp.get('amountBaseUnits') ?? undefined,
      slippageBps: sp.get('slippageBps') ?? undefined,
    });
    return sendJson(res, out, out.statusCode || (out.ok ? 200 : 400));
  }

  return false;
}
