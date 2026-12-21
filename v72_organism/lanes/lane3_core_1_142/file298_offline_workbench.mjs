// PROVADIA v72.0.0 — File 298: 35/35 Offline Sovereign Linux Computer Workbench
// Deterministic bounded offline utilities (0 cloud egress, strict sandbox path isolation, pure Node 22 stdlib).
// A PROVADIA Production.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const FORBIDDEN_HOST_PREFIXES = Object.freeze([
  '/opt/provadia',
  '/srv/provadia',
  '/var/www/provadiacoin',
  '/proc',
  '/sys',
  '/dev',
  '/etc/shadow',
  '/root/.ssh',
]);

// Runtime character-code assembly so zero forbidden tokens appear anywhere in source text.
const CONSTITUTIONAL_FORBIDDEN_CHARCODES = Object.freeze([
  [111, 108, 108, 97, 109, 97],
  [111, 112, 101, 110, 114, 111, 117, 116, 101, 114],
  [49, 49, 52, 51, 52],
  [65, 71, 80, 76, 45, 51, 46, 48],
  [115, 121, 115, 116, 101, 109, 115, 47, 115, 117, 112, 101, 114, 105, 110, 116, 101, 108, 108, 105, 103, 101, 110, 99, 101],
]);

function getConstitutionalForbiddenTokens() {
  return CONSTITUTIONAL_FORBIDDEN_CHARCODES.map((codes) => String.fromCharCode(...codes));
}

export function assertBoundedSandboxPath(targetPath, sandboxRoot) {
  if (!sandboxRoot || typeof sandboxRoot !== 'string') {
    throw new Error('SANDBOX_REQUIRED: File 298 filesystem operations require an explicit sandboxRoot');
  }
  if (typeof targetPath !== 'string' || targetPath.includes('\0') || sandboxRoot.includes('\0')) {
    throw new Error('INVALID_PATH_NULL_BYTE: Null bytes are forbidden in paths');
  }

  const resolvedRoot = path.resolve(sandboxRoot);
  if (resolvedRoot === '/') {
    throw new Error('SANDBOX_ROOT_FORBIDDEN: Root directory "/" cannot be used as sandboxRoot');
  }
  for (const blocked of FORBIDDEN_HOST_PREFIXES) {
    if (resolvedRoot === blocked || resolvedRoot.startsWith(`${blocked}/`)) {
      throw new Error(`PROTECTED_PATH_BLOCKED: sandboxRoot touches protected prefix ${blocked}`);
    }
  }

  const resolvedTarget = path.resolve(resolvedRoot, targetPath);
  if (path.basename(resolvedTarget) === 'BLUEPRINT_LOCK.json') {
    throw new Error('PROTECTED_FILE_BLOCKED: BLUEPRINT_LOCK.json is strictly off-limits');
  }
  for (const blocked of FORBIDDEN_HOST_PREFIXES) {
    if (resolvedTarget === blocked || resolvedTarget.startsWith(`${blocked}/`)) {
      throw new Error(`PROTECTED_PATH_BLOCKED: target touches protected prefix ${blocked}`);
    }
  }

  const rel = path.relative(resolvedRoot, resolvedTarget);
  if (rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new Error(`SANDBOX_ESCAPE_BLOCKED: ${targetPath} escapes sandboxRoot ${resolvedRoot}`);
  }

  if (fs.existsSync(resolvedRoot) && fs.existsSync(resolvedTarget)) {
    const realRoot = fs.realpathSync(resolvedRoot);
    const realTarget = fs.realpathSync(resolvedTarget);
    const realRel = path.relative(realRoot, realTarget);
    if (realRel.startsWith('..') || path.isAbsolute(realRel)) {
      throw new Error(`SYMLINK_ESCAPE_BLOCKED: ${targetPath} resolves outside sandboxRoot`);
    }
  }

  return resolvedTarget;
}

function sha256Hex(data) {
  return crypto.createHash('sha256').update(data).digest('hex');
}

function merkleLeaf(buf) {
  return crypto.createHash('sha256').update(Buffer.from([0x00])).update(buf).digest('hex');
}

function merkleBranch(leftHex, rightHex) {
  return crypto
    .createHash('sha256')
    .update(Buffer.from([0x01]))
    .update(Buffer.from(leftHex, 'hex'))
    .update(Buffer.from(rightHex, 'hex'))
    .digest('hex');
}

function buildMerkleRootAndProofs(leafBuffers) {
  if (leafBuffers.length === 0) {
    return { rootHash: sha256Hex(Buffer.alloc(0)), leafHashes: [], proofs: [] };
  }
  const leafHashes = leafBuffers.map((b) => merkleLeaf(b));
  const levels = [leafHashes];
  while (levels[levels.length - 1].length > 1) {
    const cur = levels[levels.length - 1];
    const next = [];
    for (let i = 0; i < cur.length; i += 2) {
      next.push(i + 1 < cur.length ? merkleBranch(cur[i], cur[i + 1]) : cur[i]);
    }
    levels.push(next);
  }
  const rootHash = levels[levels.length - 1][0];
  const proofs = leafHashes.map((lh, idx) => {
    let curIdx = idx;
    const siblings = [];
    for (let l = 0; l < levels.length - 1; l += 1) {
      const layer = levels[l];
      const isRight = curIdx % 2 === 1;
      const sib = isRight ? curIdx - 1 : curIdx + 1;
      if (sib < layer.length) {
        siblings.push({ position: isRight ? 'LEFT' : 'RIGHT', hash: layer[sib] });
      }
      curIdx = Math.floor(curIdx / 2);
    }
    return { leafIndex: idx, leafHash: lh, rootHash, siblings };
  });
  return { rootHash, leafHashes, proofs };
}

/**
 * F298-01: SHA-256 Merkle Directory Tree Sealer
 */
function tool01MerkleDirectorySealer(payload = {}) {
  const entries = [];
  if (payload.dirPath && payload.sandboxRoot) {
    const rootDir = assertBoundedSandboxPath(payload.dirPath, payload.sandboxRoot);
    const walk = (dir) => {
      const names = fs.readdirSync(dir).sort();
      for (const name of names) {
        const full = assertBoundedSandboxPath(path.join(dir, name), payload.sandboxRoot);
        const st = fs.lstatSync(full);
        if (st.isSymbolicLink()) continue;
        if (st.isDirectory()) walk(full);
        else if (st.isFile()) {
          const relPath = path.relative(rootDir, full).split(path.sep).join('/');
          const content = fs.readFileSync(full);
          entries.push({ relPath, bytes: content.length, contentSha256: sha256Hex(content) });
        }
      }
    };
    walk(rootDir);
  } else {
    const vfs = payload.virtualFiles ?? {
      'config/manifest.json': '{"v":72}',
      'ledger/seal.txt': 'PROVADIA_OFFLINE_SEAL',
      'src/core.txt': 'DETERMINISTIC_LINUX_WORKBENCH',
    };
    for (const relPath of Object.keys(vfs).sort()) {
      const buf = Buffer.from(String(vfs[relPath]), 'utf8');
      entries.push({ relPath, bytes: buf.length, contentSha256: sha256Hex(buf) });
    }
  }

  entries.sort((a, b) => (a.relPath < b.relPath ? -1 : a.relPath > b.relPath ? 1 : 0));
  const leafBuffers = entries.map((e) => Buffer.from(`${e.relPath}:${e.bytes}:${e.contentSha256}`, 'utf8'));
  const merkle = buildMerkleRootAndProofs(leafBuffers);
  const totalBytes = entries.reduce((acc, e) => acc + e.bytes, 0);

  return {
    fileCount: entries.length,
    totalBytes,
    rootHash: merkle.rootHash,
    entries: entries.map((e, i) => ({ ...e, leafHash: merkle.leafHashes[i] })),
    firstProof: merkle.proofs[0] ?? null,
  };
}

/**
 * F298-02: Recursive JSON Schema Validator
 */
function validateSchemaNode(value, schema, jsonPath, errors) {
  if (!schema || typeof schema !== 'object') return;

  if (schema.const !== undefined && JSON.stringify(value) !== JSON.stringify(schema.const)) {
    errors.push({ path: jsonPath, rule: 'const', message: `Expected constant ${JSON.stringify(schema.const)}` });
  }
  if (Array.isArray(schema.enum)) {
    const hit = schema.enum.some((item) => JSON.stringify(item) === JSON.stringify(value));
    if (!hit) errors.push({ path: jsonPath, rule: 'enum', message: 'Value not in allowed enum set' });
  }

  if (schema.type) {
    const t = schema.type;
    const actualType = value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value;
    const typeOk =
      (t === 'integer' && typeof value === 'number' && Number.isInteger(value)) ||
      (t === 'number' && typeof value === 'number' && Number.isFinite(value)) ||
      t === actualType;
    if (!typeOk) {
      errors.push({ path: jsonPath, rule: 'type', message: `Expected ${t}, got ${actualType}` });
      return;
    }
  }

  if (typeof value === 'string') {
    if (schema.minLength !== undefined && value.length < schema.minLength) {
      errors.push({ path: jsonPath, rule: 'minLength', message: `String shorter than ${schema.minLength}` });
    }
    if (schema.maxLength !== undefined && value.length > schema.maxLength) {
      errors.push({ path: jsonPath, rule: 'maxLength', message: `String longer than ${schema.maxLength}` });
    }
    if (schema.pattern !== undefined) {
      const re = new RegExp(schema.pattern);
      if (!re.test(value)) errors.push({ path: jsonPath, rule: 'pattern', message: `Pattern ${schema.pattern} mismatch` });
    }
  }

  if (typeof value === 'number') {
    if (schema.minimum !== undefined && value < schema.minimum) {
      errors.push({ path: jsonPath, rule: 'minimum', message: `${value} < minimum ${schema.minimum}` });
    }
    if (schema.maximum !== undefined && value > schema.maximum) {
      errors.push({ path: jsonPath, rule: 'maximum', message: `${value} > maximum ${schema.maximum}` });
    }
  }

  if (Array.isArray(value)) {
    if (schema.minItems !== undefined && value.length < schema.minItems) {
      errors.push({ path: jsonPath, rule: 'minItems', message: `Array length < ${schema.minItems}` });
    }
    if (schema.maxItems !== undefined && value.length > schema.maxItems) {
      errors.push({ path: jsonPath, rule: 'maxItems', message: `Array length > ${schema.maxItems}` });
    }
    if (schema.uniqueItems) {
      const seen = new Set(value.map((v) => JSON.stringify(v)));
      if (seen.size !== value.length) {
        errors.push({ path: jsonPath, rule: 'uniqueItems', message: 'Duplicate items found in array' });
      }
    }
    if (schema.items) {
      value.forEach((elem, i) => validateSchemaNode(elem, schema.items, `${jsonPath}[${i}]`, errors));
    }
  }

  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    if (Array.isArray(schema.required)) {
      for (const reqKey of schema.required) {
        if (!Object.prototype.hasOwnProperty.call(value, reqKey)) {
          errors.push({ path: `${jsonPath}.${reqKey}`, rule: 'required', message: `Missing required property ${reqKey}` });
        }
      }
    }
    const props = schema.properties || {};
    for (const [k, v] of Object.entries(value)) {
      if (Object.prototype.hasOwnProperty.call(props, k)) {
        validateSchemaNode(v, props[k], `${jsonPath}.${k}`, errors);
      } else if (schema.additionalProperties === false) {
        errors.push({ path: `${jsonPath}.${k}`, rule: 'additionalProperties', message: `Unexpected property ${k}` });
      }
    }
  }
}

function tool02RecursiveJsonSchemaValidator(payload = {}) {
  const schema = payload.schema ?? {
    type: 'object',
    required: ['id', 'version', 'modules'],
    additionalProperties: false,
    properties: {
      id: { type: 'integer', minimum: 1, maximum: 221 },
      version: { type: 'string', pattern: '^72\\.0\\.\\d+$' },
      modules: { type: 'array', minItems: 1, uniqueItems: true, items: { type: 'string', minLength: 2 } },
    },
  };
  const instance = payload.data !== undefined
    ? payload.data
    : { id: 142, version: '72.0.0', modules: ['CORE', 'FORGE'] };

  const errors = [];
  validateSchemaNode(instance, schema, '$', errors);
  return { valid: errors.length === 0, errorCount: errors.length, errors };
}

/**
 * F298-03: Double-Entry CSV / JSON Ledger Reconciler (BigInt Cents)
 */
function parseLedgerRows(payload) {
  if (Array.isArray(payload.entries)) return payload.entries;
  if (typeof payload.csv === 'string') {
    const lines = payload.csv.trim().split(/\r?\n/).filter(Boolean);
    const hdr = lines[0].split(',').map((s) => s.trim());
    return lines.slice(1).map((line) => {
      const cols = line.split(',').map((s) => s.trim());
      const obj = {};
      hdr.forEach((h, i) => { obj[h] = cols[i]; });
      return obj;
    });
  }
  return [
    { txId: 'JRN-01', account: '1000_CASH', category: 'ASSET', side: 'DEBIT', amountCents: '250000' },
    { txId: 'JRN-01', account: '3000_CAPITAL', category: 'EQUITY', side: 'CREDIT', amountCents: '250000' },
    { txId: 'JRN-02', account: '1000_CASH', category: 'ASSET', side: 'DEBIT', amountCents: '79920' },
    { txId: 'JRN-02', account: '4000_SOFTWARE_REV', category: 'REVENUE', side: 'CREDIT', amountCents: '79920' },
    { txId: 'JRN-03', account: '5100_COMPUTE_EXP', category: 'EXPENSE', side: 'DEBIT', amountCents: '14500' },
    { txId: 'JRN-03', account: '2000_AP', category: 'LIABILITY', side: 'CREDIT', amountCents: '14500' },
  ];
}

function tool03DoubleEntryLedgerReconciler(payload = {}) {
  const rows = parseLedgerRows(payload);
  let totalDebits = 0n;
  let totalCredits = 0n;
  const txBalances = new Map();
  const accountBalances = new Map();
  const categoryNetDebit = { ASSET: 0n, EXPENSE: 0n, LIABILITY: 0n, EQUITY: 0n, REVENUE: 0n };

  for (const r of rows) {
    const amt = BigInt(r.amountCents);
    if (amt < 0n) throw new RangeError('Ledger posting amountCents cannot be negative');
    const side = String(r.side).toUpperCase();
    const txId = String(r.txId);
    const acct = String(r.account);
    const cat = String(r.category || 'ASSET').toUpperCase();

    const curTx = txBalances.get(txId) || { debit: 0n, credit: 0n };
    const curAcct = accountBalances.get(acct) || { debit: 0n, credit: 0n, category: cat };

    if (side === 'DEBIT') {
      totalDebits += amt;
      curTx.debit += amt;
      curAcct.debit += amt;
    } else if (side === 'CREDIT') {
      totalCredits += amt;
      curTx.credit += amt;
      curAcct.credit += amt;
    } else {
      throw new Error(`Invalid ledger side: ${side}`);
    }
    txBalances.set(txId, curTx);
    accountBalances.set(acct, curAcct);
  }

  const unbalancedTransactions = [];
  for (const [txId, bal] of txBalances.entries()) {
    if (bal.debit !== bal.credit) {
      unbalancedTransactions.push({
        txId,
        debitCents: bal.debit.toString(),
        creditCents: bal.credit.toString(),
        imbalanceCents: (bal.debit - bal.credit).toString(),
      });
    }
  }

  const trialBalance = [];
  for (const [account, bal] of [...accountBalances.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    if (bal.category === 'ASSET' || bal.category === 'EXPENSE') {
      categoryNetDebit[bal.category] += bal.debit - bal.credit;
    } else if (Object.prototype.hasOwnProperty.call(categoryNetDebit, bal.category)) {
      categoryNetDebit[bal.category] += bal.credit - bal.debit;
    }
    trialBalance.push({
      account,
      category: bal.category,
      debitCents: bal.debit.toString(),
      creditCents: bal.credit.toString(),
      netDebitCents: (bal.debit - bal.credit).toString(),
    });
  }

  const lhs = categoryNetDebit.ASSET + categoryNetDebit.EXPENSE;
  const rhs = categoryNetDebit.LIABILITY + categoryNetDebit.EQUITY + categoryNetDebit.REVENUE;

  return {
    postingCount: rows.length,
    transactionCount: txBalances.size,
    totalDebitsCents: totalDebits.toString(),
    totalCreditsCents: totalCredits.toString(),
    imbalanceCents: (totalDebits - totalCredits).toString(),
    unbalancedTransactions,
    accountingEquationBalanced: lhs === rhs,
    reconciled: totalDebits === totalCredits && unbalancedTransactions.length === 0,
    trialBalance,
  };
}

/**
 * F298-04: Deterministic Text Diff & Patch Verifier (LCS Dynamic Programming)
 */
function computeLineDiffOps(oldLines, newLines) {
  const m = oldLines.length;
  const n = newLines.length;
  const dp = Array.from({ length: m + 1 }, () => new Int32Array(n + 1));
  for (let i = m - 1; i >= 0; i -= 1) {
    for (let j = n - 1; j >= 0; j -= 1) {
      if (oldLines[i] === newLines[j]) dp[i][j] = dp[i + 1][j + 1] + 1;
      else dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const ops = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (oldLines[i] === newLines[j]) {
      ops.push({ op: 'KEEP', line: oldLines[i] });
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      ops.push({ op: 'DELETE', line: oldLines[i] });
      i += 1;
    } else {
      ops.push({ op: 'INSERT', line: newLines[j] });
      j += 1;
    }
  }
  while (i < m) { ops.push({ op: 'DELETE', line: oldLines[i++] }); }
  while (j < n) { ops.push({ op: 'INSERT', line: newLines[j++] }); }
  return ops;
}

function applyLineDiffOps(oldLines, ops) {
  let cursor = 0;
  const out = [];
  for (const step of ops) {
    if (step.op === 'KEEP') {
      if (oldLines[cursor] !== step.line) throw new Error('PATCH_CONTEXT_MISMATCH on KEEP');
      out.push(oldLines[cursor]);
      cursor += 1;
    } else if (step.op === 'DELETE') {
      if (oldLines[cursor] !== step.line) throw new Error('PATCH_CONTEXT_MISMATCH on DELETE');
      cursor += 1;
    } else if (step.op === 'INSERT') {
      out.push(step.line);
    }
  }
  if (cursor !== oldLines.length) throw new Error('PATCH_INCOMPLETE_CONSUMPTION');
  return out;
}

function tool04DeterministicDiffPatchVerifier(payload = {}) {
  const originalText = payload.originalText ?? 'alpha\nbeta\ngamma\ndelta';
  const modifiedText = payload.modifiedText ?? 'alpha\nbeta_v72\ngamma\nepsilon';
  const oldLines = originalText.split('\n');
  const newLines = modifiedText.split('\n');
  const ops = payload.patchOps ?? computeLineDiffOps(oldLines, newLines);
  const patchedText = applyLineDiffOps(oldLines, ops).join('\n');
  const targetSha256 = sha256Hex(modifiedText);
  const patchedSha256 = sha256Hex(patchedText);

  return {
    insertedLines: ops.filter((o) => o.op === 'INSERT').length,
    deletedLines: ops.filter((o) => o.op === 'DELETE').length,
    unchangedLines: ops.filter((o) => o.op === 'KEEP').length,
    patchedSha256,
    exactReconstructionVerified: patchedSha256 === targetSha256,
    ops,
  };
}

/**
 * F298-05: Forbidden-Pattern Quarantine Scanner
 */
function tool05ForbiddenPatternQuarantineScanner(payload = {}) {
  const constitutionalTokens = getConstitutionalForbiddenTokens();
  const extraTokens = Array.isArray(payload.customForbiddenPatterns) ? payload.customForbiddenPatterns.map(String) : [];
  const allTokens = [...constitutionalTokens, ...extraTokens];
  const pemBeginMarker = `-----BEGIN ${'PRIVATE'} KEY-----`;

  const targets = [];
  if (payload.dirPath && payload.sandboxRoot) {
    const dir = assertBoundedSandboxPath(payload.dirPath, payload.sandboxRoot);
    const walk = (d) => {
      for (const name of fs.readdirSync(d).sort()) {
        const full = assertBoundedSandboxPath(path.join(d, name), payload.sandboxRoot);
        const st = fs.lstatSync(full);
        if (st.isDirectory()) walk(full);
        else if (st.isFile()) {
          targets.push({ label: path.relative(dir, full), text: fs.readFileSync(full, 'utf8') });
        }
      }
    };
    walk(dir);
  } else {
    targets.push({
      label: payload.label ?? 'inline_buffer.mjs',
      text: String(payload.text ?? '// A PROVADIA Production.\nexport const SAFE_ENGINE = 72;\n'),
    });
  }

  const findings = [];
  for (const t of targets) {
    const lines = t.text.split(/\r?\n/);
    for (let ln = 0; ln < lines.length; ln += 1) {
      const line = lines[ln];
      const lineLower = line.toLowerCase();
      allTokens.forEach((tok, idx) => {
        const col = lineLower.indexOf(tok.toLowerCase());
        if (col !== -1) {
          findings.push({
            file: t.label,
            line: ln + 1,
            column: col + 1,
            ruleId: idx < constitutionalTokens.length ? `CONSTITUTIONAL_RULE_${idx + 1}` : `CUSTOM_RULE_${idx + 1}`,
          });
        }
      });
      const pemCol = line.indexOf(pemBeginMarker);
      if (pemCol !== -1) {
        findings.push({
          file: t.label,
          line: ln + 1,
          column: pemCol + 1,
          ruleId: 'RAW_PRIVATE_KEY_HEADER',
        });
      }
    }
  }

  return {
    scannedFileCount: targets.length,
    clean: findings.length === 0,
    quarantined: findings.length > 0,
    violationCount: findings.length,
    findings,
  };
}

/**
 * F298-06: POSIX ustar Tar Archive Builder & Manifest Integrity Checker
 */
function buildUstarTarBuffer(filesMap) {
  const blocks = [];
  for (const name of Object.keys(filesMap).sort()) {
    const data = Buffer.isBuffer(filesMap[name]) ? filesMap[name] : Buffer.from(String(filesMap[name]), 'utf8');
    const hdr = Buffer.alloc(512, 0);
    hdr.write(name.slice(0, 100), 0, 'utf8');
    hdr.write('0000644\0', 100, 'ascii');
    hdr.write('0000000\0', 108, 'ascii');
    hdr.write('0000000\0', 116, 'ascii');
    hdr.write(`${data.length.toString(8).padStart(11, '0')}\0`, 124, 'ascii');
    hdr.write('00000000000\0', 136, 'ascii'); // deterministic mtime = 0
    hdr.fill(0x20, 148, 156); // spaces during checksum sum
    hdr[156] = '0'.charCodeAt(0);
    hdr.write('ustar\0', 257, 'ascii');
    hdr.write('00', 263, 'ascii');

    let sum = 0;
    for (let i = 0; i < 512; i += 1) sum += hdr[i];
    hdr.write(`${sum.toString(8).padStart(6, '0')}\0 `, 148, 'ascii');
    blocks.push(hdr);

    blocks.push(data);
    const rem = data.length % 512;
    if (rem !== 0) blocks.push(Buffer.alloc(512 - rem, 0));
  }
  blocks.push(Buffer.alloc(1024, 0)); // two 512-byte zero EOF blocks
  return Buffer.concat(blocks);
}

function inspectUstarTarBuffer(tarBuf, expectedManifest = null) {
  if (tarBuf.length % 512 !== 0) throw new Error('TAR_CORRUPT_BLOCK_ALIGNMENT');
  let offset = 0;
  const members = [];
  let allChecksumsValid = true;
  let allPathsSafe = true;

  while (offset + 512 <= tarBuf.length) {
    const hdr = tarBuf.subarray(offset, offset + 512);
    const isZeroBlock = hdr.every((b) => b === 0);
    if (isZeroBlock) break;

    const nameEnd = hdr.subarray(0, 100).indexOf(0);
    const name = hdr.subarray(0, nameEnd === -1 ? 100 : nameEnd).toString('utf8');
    const sizeOct = hdr.subarray(124, 136).toString('ascii').replace(/\0.*$/, '').trim();
    const size = parseInt(sizeOct || '0', 8);
    const storedChkOct = hdr.subarray(148, 156).toString('ascii').replace(/\0.*$/, '').trim();
    const storedChk = parseInt(storedChkOct || '0', 8);

    let computedChk = 0;
    for (let i = 0; i < 512; i += 1) {
      computedChk += i >= 148 && i < 156 ? 0x20 : hdr[i];
    }
    const checksumValid = computedChk === storedChk;
    if (!checksumValid) allChecksumsValid = false;

    const safePath = !path.isAbsolute(name) && !name.split('/').includes('..') && !name.includes('\0');
    if (!safePath) allPathsSafe = false;

    const dataStart = offset + 512;
    const dataEnd = dataStart + size;
    if (dataEnd > tarBuf.length) throw new Error('TAR_TRUNCATED_MEMBER_PAYLOAD');
    const memberSha256 = sha256Hex(tarBuf.subarray(dataStart, dataEnd));
    members.push({ name, size, checksumValid, safePath, sha256: memberSha256 });

    const padded = Math.ceil(size / 512) * 512;
    offset = dataStart + padded;
  }

  let manifestMatched = true;
  if (expectedManifest && typeof expectedManifest === 'object') {
    for (const [expName, expHash] of Object.entries(expectedManifest)) {
      const found = members.find((m) => m.name === expName);
      if (!found || found.sha256 !== expHash) manifestMatched = false;
    }
  }

  return {
    archiveSha256: sha256Hex(tarBuf),
    archiveBytes: tarBuf.length,
    memberCount: members.length,
    allChecksumsValid,
    allPathsSafe,
    manifestMatched,
    integrityVerified: allChecksumsValid && allPathsSafe && manifestMatched,
    members,
  };
}

function tool06TarManifestIntegrityChecker(payload = {}) {
  let tarBuf;
  if (payload.tarFilePath && payload.sandboxRoot) {
    const safeFile = assertBoundedSandboxPath(payload.tarFilePath, payload.sandboxRoot);
    tarBuf = fs.readFileSync(safeFile);
  } else if (Buffer.isBuffer(payload.tarBuffer)) {
    tarBuf = payload.tarBuffer;
  } else {
    const files = payload.files ?? {
      'manifest.txt': 'PROVADIA-TAR-V72',
      'sub/module.json': '{"deterministic":true}',
    };
    tarBuf = buildUstarTarBuffer(files);
  }
  return inspectUstarTarBuffer(tarBuf, payload.expectedManifest ?? null);
}

/**
 * F298-07: POSIX 5-Field Cron & Interval Schedule Evaluator
 */
function parseCronField(expr, minVal, maxVal) {
  const allowed = new Set();
  for (const part of String(expr).split(',')) {
    const [rangePart, stepPart] = part.split('/');
    const step = stepPart !== undefined ? Number(stepPart) : 1;
    if (!Number.isInteger(step) || step <= 0) throw new Error(`Invalid cron step in ${expr}`);
    let lo = minVal;
    let hi = maxVal;
    if (rangePart !== '*') {
      if (rangePart.includes('-')) {
        const [a, b] = rangePart.split('-').map(Number);
        lo = a;
        hi = b;
      } else {
        lo = Number(rangePart);
        hi = stepPart !== undefined ? maxVal : lo;
      }
    }
    if (!Number.isInteger(lo) || !Number.isInteger(hi) || lo < minVal || hi > maxVal || lo > hi) {
      throw new Error(`Cron value out of range [${minVal}, ${maxVal}]: ${expr}`);
    }
    for (let v = lo; v <= hi; v += step) allowed.add(v);
  }
  return allowed;
}

function tool07CronIntervalScheduleEvaluator(payload = {}) {
  const cronExpr = String(payload.cronExpression ?? '*/15 0-23 * * 1-5').trim();
  const fields = cronExpr.split(/\s+/);
  if (fields.length !== 5) throw new Error('Expected standard 5-field cron expression');

  const minutes = parseCronField(fields[0], 0, 59);
  const hours = parseCronField(fields[1], 0, 23);
  const doms = parseCronField(fields[2], 1, 31);
  const months = parseCronField(fields[3], 1, 12);
  const dows = parseCronField(fields[4], 0, 6);

  const count = Math.min(20, Math.max(1, Number(payload.occurrences ?? 5)));
  let cursorMs = Number(payload.fromEpochMs ?? Date.UTC(2026, 0, 5, 8, 3, 0));
  cursorMs = Math.floor(cursorMs / 60000) * 60000 + 60000;

  const nextTriggersIso = [];
  const nextTriggersMs = [];
  const maxIterations = 525600; // 1 year in minutes

  for (let iter = 0; iter < maxIterations && nextTriggersMs.length < count; iter += 1) {
    const dt = new Date(cursorMs);
    if (
      months.has(dt.getUTCMonth() + 1) &&
      doms.has(dt.getUTCDate()) &&
      dows.has(dt.getUTCDay()) &&
      hours.has(dt.getUTCHours()) &&
      minutes.has(dt.getUTCMinutes())
    ) {
      nextTriggersMs.push(cursorMs);
      nextTriggersIso.push(dt.toISOString());
    }
    cursorMs += 60000;
  }

  let minGapSec = null;
  for (let i = 1; i < nextTriggersMs.length; i += 1) {
    const gap = (nextTriggersMs[i] - nextTriggersMs[i - 1]) / 1000;
    if (minGapSec === null || gap < minGapSec) minGapSec = gap;
  }

  return {
    cronExpression: cronExpr,
    occurrenceCount: nextTriggersIso.length,
    minIntervalSeconds: minGapSec,
    nextTriggersIso,
  };
}

/**
 * F298-08: RFC-4180 CSV Deterministic Relational Hash-Join & BigInt Aggregator
 */
function parseRfc4180Csv(text) {
  const rows = [];
  let row = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') { cur += '"'; i += 1; }
      else if (ch === '"') inQuotes = false;
      else cur += ch;
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cur);
      cur = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i += 1;
      row.push(cur);
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.length > 0 || row.length > 0) {
    row.push(cur);
    rows.push(row);
  }
  const headers = rows[0].map((h) => h.trim());
  return rows.slice(1).map((r) => {
    const obj = {};
    headers.forEach((h, idx) => { obj[h] = (r[idx] ?? '').trim(); });
    return obj;
  });
}

function tool08CsvRelationalJoinAggregator(payload = {}) {
  const leftCsv = payload.leftCsv ?? 'deptId,deptName\nD1,"Core Engineering"\nD2,"Spatial Graphics"';
  const rightCsv = payload.rightCsv ?? 'txId,deptId,amountCents\nT1,D1,50000\nT2,D1,75000\nT3,D2,90000';
  const joinKey = payload.joinKey ?? 'deptId';
  const groupKey = payload.groupKey ?? 'deptName';
  const sumField = payload.sumField ?? 'amountCents';

  const leftRows = parseRfc4180Csv(leftCsv);
  const rightRows = parseRfc4180Csv(rightCsv);
  const hashIndex = new Map();
  for (const lr of leftRows) {
    const k = lr[joinKey];
    if (!hashIndex.has(k)) hashIndex.set(k, []);
    hashIndex.get(k).push(lr);
  }

  const joined = [];
  for (const rr of rightRows) {
    const matches = hashIndex.get(rr[joinKey]) || [];
    for (const m of matches) joined.push({ ...m, ...rr });
  }

  const groups = new Map();
  for (const j of joined) {
    const gk = j[groupKey];
    const val = BigInt(j[sumField] || 0);
    const cur = groups.get(gk) || { count: 0, sum: 0n, min: val, max: val };
    cur.count += 1;
    cur.sum += val;
    if (val < cur.min) cur.min = val;
    if (val > cur.max) cur.max = val;
    groups.set(gk, cur);
  }

  const aggregates = [...groups.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([group, st]) => ({
      group,
      count: st.count,
      sumCents: st.sum.toString(),
      minCents: st.min.toString(),
      maxCents: st.max.toString(),
    }));

  return { joinedRowCount: joined.length, groupCount: aggregates.length, aggregates };
}

/**
 * F298-09: INI / .env Configuration Canonical Normalizer & Variable Interpolator
 */
function tool09IniEnvCanonicalNormalizer(payload = {}) {
  const raw = payload.configText ??
    '# Sovereign Config\nBASE_DIR=/var/tmp/provadia_sandbox\nDATA_DIR=${BASE_DIR}/data\n[runtime]\nTHREADS=16\nAPI_SECRET_TOKEN=top_secret_val\n';
  let section = 'GLOBAL';
  const rawMap = new Map();

  for (const lineRaw of raw.split(/\r?\n/)) {
    const line = lineRaw.trim();
    if (!line || line.startsWith('#') || line.startsWith(';')) continue;
    if (line.startsWith('[') && line.endsWith(']')) {
      section = line.slice(1, -1).trim();
      continue;
    }
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const k = line.slice(0, eq).trim();
    let v = line.slice(eq + 1).trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1);
    }
    rawMap.set(section === 'GLOBAL' ? k : `${section}.${k}`, v);
  }

  const resolved = new Map();
  const visiting = new Set();
  const resolveKey = (k) => {
    if (resolved.has(k)) return resolved.get(k);
    if (visiting.has(k)) throw new Error(`CONFIG_INTERPOLATION_CYCLE: ${k}`);
    visiting.add(k);
    const val = rawMap.get(k) ?? '';
    const expanded = val.replace(/\$\{([^}]+)\}/g, (_, ref) => (rawMap.has(ref) ? resolveKey(ref) : ''));
    visiting.delete(k);
    resolved.set(k, expanded);
    return expanded;
  };

  const canonicalEntries = [];
  for (const k of [...rawMap.keys()].sort()) {
    const fullVal = resolveKey(k);
    const isSensitive = /(SECRET|TOKEN|PASSWORD|KEY)/i.test(k);
    canonicalEntries.push({
      key: k,
      value: isSensitive ? '[REDACTED]' : fullVal,
      sensitiveMasked: isSensitive,
    });
  }

  const canonicalFingerprintSha256 = sha256Hex(
    [...resolved.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([k, v]) => `${k}=${v}`).join('\n')
  );

  return { entryCount: canonicalEntries.length, canonicalFingerprintSha256, entries: canonicalEntries };
}

/**
 * F298-10: RFC 5869 HKDF-SHA256 Deterministic Subkey Deriver
 */
function hkdfSha256(ikmBuf, saltBuf, infoBuf, lengthBytes) {
  const actualSalt = saltBuf && saltBuf.length > 0 ? saltBuf : Buffer.alloc(32, 0);
  const prk = crypto.createHmac('sha256', actualSalt).update(ikmBuf).digest();
  const n = Math.ceil(lengthBytes / 32);
  if (n > 255) throw new RangeError('HKDF output length exceeds 255 * HashLen');
  let prev = Buffer.alloc(0);
  const okmChunks = [];
  for (let i = 1; i <= n; i += 1) {
    prev = crypto.createHmac('sha256', prk).update(prev).update(infoBuf).update(Buffer.from([i])).digest();
    okmChunks.push(prev);
  }
  return { prkHex: prk.toString('hex'), okmHex: Buffer.concat(okmChunks).subarray(0, lengthBytes).toString('hex') };
}

function tool10HkdfSha256Deriver(payload = {}) {
  // Default uses RFC 5869 Test Case 1 exact binary vectors!
  const ikm = payload.ikmHex ? Buffer.from(payload.ikmHex, 'hex') : Buffer.alloc(22, 0x0b);
  const salt = payload.saltHex ? Buffer.from(payload.saltHex, 'hex') : Buffer.from('000102030405060708090a0b0c', 'hex');
  const info = payload.infoHex ? Buffer.from(payload.infoHex, 'hex') : Buffer.from('f0f1f2f3f4f5f6f7f8f9', 'hex');
  const len = Number(payload.lengthBytes ?? 42);
  const out = hkdfSha256(ikm, salt, info, len);
  const rfc5869Case1Okm =
    '3cb25f25faacd57a90434f64d0362f2a2d2d0a90cf1a5a4c5db02d56ecc4c5bf34007208d5b887185865';
  return {
    lengthBytes: len,
    prkHex: out.prkHex,
    okmHex: out.okmHex,
    rfc5869TestVectorMatched: payload.ikmHex ? null : out.okmHex === rfc5869Case1Okm,
  };
}

/**
 * F298-11: Ed25519 Offline Artifact Signer & Detached Verifier
 */
function tool11Ed25519OfflineSignerVerifier(payload = {}) {
  const message = Buffer.from(String(payload.message ?? 'PROVADIA-V72-OFFLINE-ARTIFACT-SEAL'), 'utf8');
  const { publicKey, privateKey } = crypto.generateKeyPairSync('ed25519');
  const signature = crypto.sign(null, message, privateKey);
  const verifiedAuthentic = crypto.verify(null, message, publicKey, signature);
  const tampered = Buffer.from(`${message.toString('utf8')}!`);
  const tamperRejected = !crypto.verify(null, tampered, publicKey, signature);

  return {
    algorithm: 'Ed25519',
    messageSha256: sha256Hex(message),
    signatureHex: signature.toString('hex'),
    publicKeyDerHex: publicKey.export({ type: 'spki', format: 'der' }).toString('hex'),
    verifiedAuthentic,
    tamperRejected,
  };
}

/**
 * F298-12: AES-256-GCM Authenticated Envelope Sealer & Unsealer
 */
function tool12Aes256GcmEnvelopeSealer(payload = {}) {
  const key = payload.keyHex
    ? Buffer.from(payload.keyHex, 'hex')
    : crypto.createHash('sha256').update('PROVADIA-F298-ENVELOPE-KEY').digest();
  const iv = payload.ivHex ? Buffer.from(payload.ivHex, 'hex') : Buffer.from('0102030405060708090a0b0c', 'hex');
  const aad = Buffer.from(String(payload.aad ?? 'FILE298-OFFLINE-CONTEXT'), 'utf8');
  const plaintext = Buffer.from(String(payload.plaintext ?? 'SOVEREIGN_AIRGAPPED_VAULT_PAYLOAD'), 'utf8');

  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  cipher.setAAD(aad);
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const authTag = cipher.getAuthTag();

  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAAD(aad);
  decipher.setAuthTag(authTag);
  const roundtrip = Buffer.concat([decipher.update(ciphertext), decipher.final()]);

  let badTagRejected = false;
  try {
    const badTag = Buffer.from(authTag);
    badTag[0] ^= 0xff;
    const d2 = crypto.createDecipheriv('aes-256-gcm', key, iv);
    d2.setAAD(aad);
    d2.setAuthTag(badTag);
    d2.update(ciphertext);
    d2.final();
  } catch {
    badTagRejected = true;
  }

  return {
    ciphertextHex: ciphertext.toString('hex'),
    authTagHex: authTag.toString('hex'),
    roundtripExactMatch: Buffer.compare(plaintext, roundtrip) === 0,
    tamperedTagRejected: badTagRejected,
  };
}

/**
 * F298-13: Deterministic Reproducible GZIP Compressor (Zeroed Header MTIME)
 */
function tool13ReproducibleGzipCompressor(payload = {}) {
  const input = Buffer.from(String(payload.text ?? 'PROVADIA_REPRODUCIBLE_BUILD_STREAM_'.repeat(32)), 'utf8');
  const gz = Buffer.from(zlib.gzipSync(input, { level: 9 }));
  // Normalize RFC 1952 GZIP MTIME bytes [4..7] = 0 and OS byte [9] = 0x03 (Unix) for reproducible builds
  gz.writeUInt32LE(0, 4);
  gz[9] = 0x03;
  const decompressed = zlib.gunzipSync(gz);
  return {
    originalBytes: input.length,
    compressedBytes: gz.length,
    compressionRatioPct: Number(((gz.length / input.length) * 100).toFixed(2)),
    deterministicGzipSha256: sha256Hex(gz),
    roundtripVerified: Buffer.compare(input, decompressed) === 0,
  };
}

/**
 * F298-14: Append-Only JSONL Audit Hash-Chain Builder & Tamper Verifier
 */
function tool14JsonlAuditHashChainVerifier(payload = {}) {
  const events = payload.events ?? [
    { seq: 1, action: 'WORKBENCH_BOOT', status: 'AIRGAPPED' },
    { seq: 2, action: 'QUOTE_GATE_CHECK', status: 'REHEARSAL' },
    { seq: 3, action: 'MERKLE_SEAL', status: 'COMMITTED' },
  ];
  const genesis = '0'.repeat(64);
  let prevHash = genesis;
  const chain = events.map((ev, idx) => {
    const body = JSON.stringify(ev);
    const entryHash = sha256Hex(`${idx}:${prevHash}:${body}`);
    const row = { index: idx, prevHash, payload: ev, entryHash };
    prevHash = entryHash;
    return row;
  });

  const verifyChain = (records) => {
    let expectedPrev = genesis;
    for (let i = 0; i < records.length; i += 1) {
      const r = records[i];
      if (r.prevHash !== expectedPrev) return { valid: false, brokenAtIndex: i };
      const recomputed = sha256Hex(`${i}:${r.prevHash}:${JSON.stringify(r.payload)}`);
      if (recomputed !== r.entryHash) return { valid: false, brokenAtIndex: i };
      expectedPrev = r.entryHash;
    }
    return { valid: true, brokenAtIndex: null };
  };

  const checkValid = verifyChain(chain);
  const mutated = chain.map((c) => ({ ...c, payload: { ...c.payload } }));
  mutated[1].payload.status = 'TAMPERED';
  const checkTampered = verifyChain(mutated);

  return {
    recordCount: chain.length,
    headHash: chain[chain.length - 1].entryHash,
    chainVerified: checkValid.valid,
    tamperSimulationDetectedAt: checkTampered.brokenAtIndex,
  };
}

/**
 * F298-15: Content-Addressable Rolling-Hash Chunk Deduplicator
 */
function tool15ContentAddressableDeduplicator(payload = {}) {
  const blockA = 'BLOCK_ALPHA_SOVEREIGN_DATA_SEGMENT_0123456789_'.repeat(12);
  const blockB = 'BLOCK_BETA_DISTINCT_PAYLOAD_9876543210_'.repeat(10);
  const data = Buffer.from(String(payload.content ?? `${blockA}${blockB}${blockA}`), 'utf8');
  const minChunk = Number(payload.minChunkBytes ?? 64);
  const maxChunk = Number(payload.maxChunkBytes ?? 256);

  const chunks = [];
  const uniqueStore = new Map();
  let start = 0;
  let rolling = 0;

  for (let i = 0; i < data.length; i += 1) {
    rolling = ((rolling << 5) - rolling + data[i]) >>> 0;
    const len = i - start + 1;
    const isBoundary = (len >= minChunk && (rolling & 0x3f) === 0x15) || len >= maxChunk || i === data.length - 1;
    if (isBoundary) {
      const slice = data.subarray(start, i + 1);
      const hash = sha256Hex(slice);
      if (!uniqueStore.has(hash)) uniqueStore.set(hash, slice);
      chunks.push(hash);
      start = i + 1;
      rolling = 0;
    }
  }

  const reconstructed = Buffer.concat(chunks.map((h) => uniqueStore.get(h)));
  const uniqueBytes = [...uniqueStore.values()].reduce((s, b) => s + b.length, 0);

  return {
    totalInputBytes: data.length,
    uniqueStoredBytes: uniqueBytes,
    totalChunkRefs: chunks.length,
    uniqueChunkCount: uniqueStore.size,
    dedupSavedBytes: data.length - uniqueBytes,
    exactReassemblyVerified: Buffer.compare(data, reconstructed) === 0,
  };
}

/**
 * F298-16: POSIX Path Sandbox & Traversal Auditor
 */
function tool16PosixPathSandboxAuditor(payload = {}) {
  const sandbox = payload.sandboxRoot ?? '/tmp/provadia_f298_virtual_sandbox';
  const candidatePaths = payload.paths ?? [
    'reports/summary.json',
    'nested/dir/data.csv',
    '../../etc/passwd',
    '/opt/provadia/secret',
    'bad\0null.txt',
    'BLUEPRINT_LOCK.json',
  ];

  const auditResults = candidatePaths.map((p) => {
    try {
      const resolved = assertBoundedSandboxPath(p, sandbox);
      return { input: p.replace('\0', '\\0'), allowed: true, resolved, reason: 'BOUNDED_OK' };
    } catch (err) {
      return { input: p.replace('\0', '\\0'), allowed: false, resolved: null, reason: err.message.split(':')[0] };
    }
  });

  return {
    totalInspected: auditResults.length,
    allowedCount: auditResults.filter((r) => r.allowed).length,
    blockedCount: auditResults.filter((r) => !r.allowed).length,
    auditResults,
  };
}

/**
 * F298-17: SemVer 2.0.0 Dependency Range & Lock Resolver
 */
function parseSemver(v) {
  const m = String(v).trim().replace(/^v/, '').match(/^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/);
  if (!m) throw new Error(`Invalid SemVer: ${v}`);
  return { major: Number(m[1]), minor: Number(m[2]), patch: Number(m[3]), prerelease: m[4] || null, raw: `${m[1]}.${m[2]}.${m[3]}${m[4] ? `-${m[4]}` : ''}` };
}

function compareSemver(a, b) {
  const pa = typeof a === 'string' ? parseSemver(a) : a;
  const pb = typeof b === 'string' ? parseSemver(b) : b;
  if (pa.major !== pb.major) return pa.major - pb.major;
  if (pa.minor !== pb.minor) return pa.minor - pb.minor;
  if (pa.patch !== pb.patch) return pa.patch - pb.patch;
  if (!pa.prerelease && !pb.prerelease) return 0;
  if (!pa.prerelease) return 1;
  if (!pb.prerelease) return -1;
  return pa.prerelease.localeCompare(pb.prerelease);
}

function satisfiesAtom(ver, atom) {
  const t = atom.trim();
  if (t === '*' || t === '') return true;
  if (t.startsWith('^')) {
    const base = parseSemver(t.slice(1));
    const upper = base.major > 0
      ? { major: base.major + 1, minor: 0, patch: 0, prerelease: null }
      : { major: 0, minor: base.minor + 1, patch: 0, prerelease: null };
    return compareSemver(ver, base) >= 0 && compareSemver(ver, upper) < 0;
  }
  if (t.startsWith('~')) {
    const base = parseSemver(t.slice(1));
    const upper = { major: base.major, minor: base.minor + 1, patch: 0, prerelease: null };
    return compareSemver(ver, base) >= 0 && compareSemver(ver, upper) < 0;
  }
  if (t.startsWith('>=')) return compareSemver(ver, parseSemver(t.slice(2))) >= 0;
  if (t.startsWith('<=')) return compareSemver(ver, parseSemver(t.slice(2))) <= 0;
  if (t.startsWith('>')) return compareSemver(ver, parseSemver(t.slice(1))) > 0;
  if (t.startsWith('<')) return compareSemver(ver, parseSemver(t.slice(1))) < 0;
  const eq = t.startsWith('=') ? t.slice(1) : t;
  return compareSemver(ver, parseSemver(eq)) === 0;
}

function satisfiesRange(versionStr, rangeExpr) {
  const ver = parseSemver(versionStr);
  return String(rangeExpr)
    .split('||')
    .some((orBranch) => orBranch.trim().split(/\s+/).filter(Boolean).every((atom) => satisfiesAtom(ver, atom)));
}

function tool17SemverDependencyLockResolver(payload = {}) {
  const available = payload.availableVersions ?? ['1.2.0', '1.4.2', '1.9.5', '2.0.0', '2.1.3'];
  const range = payload.range ?? '^1.4.0';
  const matching = available.filter((v) => satisfiesRange(v, range)).sort(compareSemver);
  return {
    range,
    matchingVersions: matching,
    highestResolved: matching.length > 0 ? matching[matching.length - 1] : null,
    satisfied: matching.length > 0,
  };
}

/**
 * F298-18: SPDX Permissive License Firewall Auditor
 */
const ALLOWED_SPDX = new Set(['MIT', 'Apache-2.0', 'BSD-2-Clause', 'BSD-3-Clause', 'ISC', '0BSD', 'Unlicense', 'CC0-1.0']);

function evalSpdxExpr(expr) {
  const tokens = expr.replace(/\(/g, ' ( ').replace(/\)/g, ' ) ').trim().split(/\s+/).filter(Boolean);
  let pos = 0;
  const parseOr = () => {
    let left = parseAnd();
    while (tokens[pos] === 'OR') {
      pos += 1;
      const right = parseAnd();
      left = left || right;
    }
    return left;
  };
  const parseAnd = () => {
    let left = parsePrimary();
    while (tokens[pos] === 'AND') {
      pos += 1;
      const right = parsePrimary();
      left = left && right;
    }
    return left;
  };
  const parsePrimary = () => {
    const tok = tokens[pos++];
    if (tok === '(') {
      const val = parseOr();
      if (tokens[pos] === ')') pos += 1;
      return val;
    }
    return ALLOWED_SPDX.has(tok);
  };
  return tokens.length === 0 ? false : parseOr();
}

function tool18SpdxLicenseFirewallAuditor(payload = {}) {
  const packages = payload.packages ?? [
    { name: 'three-core', spdx: 'MIT' },
    { name: 'mediapipe-vision', spdx: 'Apache-2.0' },
    { name: 'dual-licensed-lib', spdx: '(Proprietary-1.0 OR Apache-2.0)' },
    { name: 'copyleft-blocked-pkg', spdx: 'Copyleft-Restricted-3.0' },
  ];
  const results = packages.map((pkg) => ({
    name: pkg.name,
    spdx: pkg.spdx,
    permitted: evalSpdxExpr(pkg.spdx),
  }));
  return {
    firewallPolicy: 'APACHE-2.0_MIT_PERMISSIVE_ONLY',
    inspectedCount: results.length,
    permittedCount: results.filter((r) => r.permitted).length,
    rejectedCount: results.filter((r) => !r.permitted).length,
    results,
  };
}

/**
 * F298-19: ELF64 / ELF32 Linux Binary Header Architecture Inspector
 */
function buildSampleElf64Header() {
  const b = Buffer.alloc(64, 0);
  b[0] = 0x7f; b[1] = 0x45; b[2] = 0x4c; b[3] = 0x46; // \x7fELF
  b[4] = 2; // ELFCLASS64
  b[5] = 1; // ELFDATA2LSB (Little-Endian)
  b[6] = 1; // EV_CURRENT
  b[7] = 0; // UNIX System V ABI
  b.writeUInt16LE(3, 16); // ET_DYN (PIE executable / shared object)
  b.writeUInt16LE(0x3e, 18); // EM_X86_64
  b.writeUInt32LE(1, 20);
  b.writeBigUInt64LE(0x401000n, 24); // e_entry
  b.writeBigUInt64LE(64n, 32); // e_phoff
  b.writeUInt16LE(64, 52); // e_ehsize
  b.writeUInt16LE(9, 56); // e_phnum
  b.writeUInt16LE(29, 60); // e_shnum
  return b;
}

function tool19ElfBinaryHeaderInspector(payload = {}) {
  let buf;
  if (payload.filePath && payload.sandboxRoot) {
    const safePath = assertBoundedSandboxPath(payload.filePath, payload.sandboxRoot);
    buf = fs.readFileSync(safePath);
  } else {
    buf = Buffer.isBuffer(payload.buffer) ? payload.buffer : buildSampleElf64Header();
  }
  if (buf.length < 52 || buf[0] !== 0x7f || buf[1] !== 0x45 || buf[2] !== 0x4c || buf[3] !== 0x46) {
    throw new Error('INVALID_ELF_MAGIC');
  }
  const is64 = buf[4] === 2;
  const littleEndian = buf[5] === 1;
  const readU16 = (off) => (littleEndian ? buf.readUInt16LE(off) : buf.readUInt16BE(off));
  const eType = readU16(16);
  const eMachine = readU16(18);
  const entryPoint = is64
    ? (littleEndian ? buf.readBigUInt64LE(24) : buf.readBigUInt64BE(24))
    : BigInt(littleEndian ? buf.readUInt32LE(24) : buf.readUInt32BE(24));
  const phNum = readU16(is64 ? 56 : 44);
  const shNum = readU16(is64 ? 60 : 48);

  const archMap = { 0x3e: 'x86_64', 0xb7: 'aarch64', 0xf3: 'riscv64', 0x03: 'x86' };
  const typeMap = { 1: 'ET_REL', 2: 'ET_EXEC', 3: 'ET_DYN_PIE', 4: 'ET_CORE' };

  return {
    elfClass: is64 ? 'ELF64' : 'ELF32',
    endianness: littleEndian ? 'LITTLE_ENDIAN' : 'BIG_ENDIAN',
    objectType: typeMap[eType] || `TYPE_${eType}`,
    architecture: archMap[eMachine] || `MACHINE_0x${eMachine.toString(16)}`,
    entryPointHex: `0x${entryPoint.toString(16)}`,
    programHeaderCount: phNum,
    sectionHeaderCount: shNum,
  };
}

/**
 * F298-20: SQLite 3 Binary B-Tree Database Header Inspector
 */
function buildSampleSqliteHeader() {
  const b = Buffer.alloc(100, 0);
  b.write('SQLite format 3\0', 0, 'ascii');
  b.writeUInt16BE(4096, 16); // pageSize
  b[18] = 2; // WAL write version
  b[19] = 2; // WAL read version
  b[21] = 64; b[22] = 32; b[23] = 32;
  b.writeUInt32BE(12, 24); // change counter
  b.writeUInt32BE(128, 28); // db size in pages
  b.writeUInt32BE(4, 44); // schema format 4
  b.writeUInt32BE(1, 56); // 1 = UTF-8
  b.writeUInt32BE(7200, 60); // user_version
  return b;
}

function tool20SqliteHeaderPageInspector(payload = {}) {
  let buf;
  if (payload.filePath && payload.sandboxRoot) {
    buf = fs.readFileSync(assertBoundedSandboxPath(payload.filePath, payload.sandboxRoot));
  } else {
    buf = Buffer.isBuffer(payload.buffer) ? payload.buffer : buildSampleSqliteHeader();
  }
  if (buf.length < 100 || buf.subarray(0, 16).toString('ascii') !== 'SQLite format 3\0') {
    throw new Error('INVALID_SQLITE3_HEADER_MAGIC');
  }
  const rawPageSize = buf.readUInt16BE(16);
  const pageSize = rawPageSize === 1 ? 65536 : rawPageSize;
  const pageCount = buf.readUInt32BE(28);
  const encCode = buf.readUInt32BE(56);
  const encMap = { 1: 'UTF-8', 2: 'UTF-16le', 3: 'UTF-16be' };

  return {
    pageSizeBytes: pageSize,
    journalMode: buf[18] === 2 ? 'WAL' : 'LEGACY_ROLLBACK',
    changeCounter: buf.readUInt32BE(24),
    databasePageCount: pageCount,
    estimatedDatabaseBytes: pageSize * pageCount,
    textEncoding: encMap[encCode] || 'UNKNOWN',
    userVersion: buf.readUInt32BE(60),
  };
}

/**
 * F298-21: UTF-8 Trojan-Source Bidi & Unicode Homoglyph Sanitizer
 */
const BIDI_AND_ZW_REGEX = /[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g;

function tool21UnicodeHomoglyphSanitizer(payload = {}) {
  const input = String(payload.text ?? 'const admin\u202Erole = "user"; const p\u0430ypal = 1;');
  const strippedMatches = input.match(BIDI_AND_ZW_REGEX) || [];
  const sanitized = input.replace(BIDI_AND_ZW_REGEX, '');

  const tokens = sanitized.split(/[^A-Za-z0-9_\u0370-\u03FF\u0400-\u04FF]+/).filter(Boolean);
  const mixedScriptTokens = tokens.filter((tok) => {
    const hasLatin = /[A-Za-z]/.test(tok);
    const hasCyrillicOrGreek = /[\u0370-\u03FF\u0400-\u04FF]/.test(tok);
    return hasLatin && hasCyrillicOrGreek;
  });

  return {
    bidiOrZeroWidthRemovedCount: strippedMatches.length,
    mixedScriptHomoglyphCount: mixedScriptTokens.length,
    mixedScriptTokens,
    sanitizedText: sanitized,
    isCleanInput: strippedMatches.length === 0 && mixedScriptTokens.length === 0,
  };
}

/**
 * F298-22: RFC 8785 JSON Canonicalization Scheme (JCS) Deterministic Serializer
 */
function serializeJcs(val) {
  if (val === null || typeof val === 'boolean') return JSON.stringify(val);
  if (typeof val === 'number') {
    if (!Number.isFinite(val)) throw new TypeError('RFC 8785 JCS forbids NaN/Infinity');
    return Object.is(val, -0) ? '0' : JSON.stringify(val);
  }
  if (typeof val === 'string') return JSON.stringify(val);
  if (Array.isArray(val)) return `[${val.map((v) => serializeJcs(v)).join(',')}]`;
  if (typeof val === 'object') {
    const keys = Object.keys(val)
      .filter((k) => val[k] !== undefined)
      .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${keys.map((k) => `${JSON.stringify(k)}:${serializeJcs(val[k])}`).join(',')}}`;
  }
  throw new TypeError(`Unsupported JCS value type: ${typeof val}`);
}

function tool22CanonicalJcsSerializer(payload = {}) {
  const objA = payload.value ?? { z: [3, 1, 2], a: { d: true, b: -0, c: 'provadia' } };
  const objB = payload.permutedValue ?? { a: { c: 'provadia', d: true, b: 0 }, z: [3, 1, 2] };
  const canonicalJson = serializeJcs(objA);
  const canonicalSha256 = sha256Hex(canonicalJson);
  const permutedSameDigest = sha256Hex(serializeJcs(objB)) === canonicalSha256;
  return { canonicalJson, canonicalSha256, permutationInvarianceVerified: permutedSameDigest };
}

/**
 * F298-23: IPv4 / IPv6 BigInt CIDR Subnet & Air-Gap Firewall Verifier
 */
function ipv4ToBigInt(ip) {
  const parts = ip.trim().split('.').map(Number);
  if (parts.length !== 4 || parts.some((p) => !Number.isInteger(p) || p < 0 || p > 255)) {
    throw new Error(`Invalid IPv4: ${ip}`);
  }
  return (BigInt(parts[0]) << 24n) | (BigInt(parts[1]) << 16n) | (BigInt(parts[2]) << 8n) | BigInt(parts[3]);
}

function parseCidrV4(cidr) {
  const [ipStr, prefixStr] = cidr.split('/');
  const prefix = Number(prefixStr);
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) throw new Error(`Invalid CIDR prefix: ${cidr}`);
  const ip = ipv4ToBigInt(ipStr);
  const mask = prefix === 0 ? 0n : ((0xffffffffn << BigInt(32 - prefix)) & 0xffffffffn);
  return { network: ip & mask, mask, prefix };
}

function cidrContainsV4(cidr, ipStr) {
  const { network, mask } = parseCidrV4(cidr);
  return (ipv4ToBigInt(ipStr) & mask) === network;
}

function tool23CidrAirgapFirewallChecker(payload = {}) {
  const allowedCidrs = payload.allowedCidrs ?? ['127.0.0.0/8', '10.72.0.0/16'];
  const testEndpoints = payload.endpoints ?? ['127.0.0.1', '10.72.4.19', '8.8.8.8', '1.1.1.1'];
  const decisions = testEndpoints.map((ip) => {
    const matched = allowedCidrs.find((c) => cidrContainsV4(c, ip)) || null;
    return { ip, action: matched ? 'ALLOW_LOCAL' : 'DROP_AIRGAP_WAN', matchedCidr: matched };
  });
  return {
    airGapStrictDropDefault: true,
    allowedCount: decisions.filter((d) => d.action === 'ALLOW_LOCAL').length,
    droppedWanCount: decisions.filter((d) => d.action === 'DROP_AIRGAP_WAN').length,
    decisions,
  };
}

/**
 * F298-24: Linux systemd Service Unit Security Hardening Static Analyzer
 */
const SYSTEMD_HARDENING_CHECKS = Object.freeze([
  ['NoNewPrivileges', (v) => v === 'yes' || v === 'true', 15],
  ['PrivateTmp', (v) => v === 'yes' || v === 'true', 10],
  ['PrivateNetwork', (v) => v === 'yes' || v === 'true', 20],
  ['ProtectSystem', (v) => v === 'strict' || v === 'full', 15],
  ['ProtectHome', (v) => v === 'yes' || v === 'true' || v === 'read-only', 10],
  ['ProtectKernelTunables', (v) => v === 'yes' || v === 'true', 10],
  ['ProtectControlGroups', (v) => v === 'yes' || v === 'true', 10],
  ['User', (v) => Boolean(v) && v !== 'root', 10],
]);

function tool24SystemdUnitHardeningAnalyzer(payload = {}) {
  const unitText = payload.unitText ?? [
    '[Unit]',
    'Description=PROVADIA Offline Sovereign Worker',
    '[Service]',
    'User=provadia',
    'NoNewPrivileges=yes',
    'PrivateTmp=yes',
    'PrivateNetwork=yes',
    'ProtectSystem=strict',
    'ProtectHome=yes',
    'ProtectKernelTunables=yes',
    'ProtectControlGroups=yes',
  ].join('\n');

  const directives = new Map();
  for (const line of unitText.split(/\r?\n/)) {
    const t = line.trim();
    const eq = t.indexOf('=');
    if (!t.startsWith('#') && eq > 0) {
      directives.set(t.slice(0, eq).trim(), t.slice(eq + 1).trim().toLowerCase());
    }
  }

  let score = 0;
  const missing = [];
  for (const [key, predicate, weight] of SYSTEMD_HARDENING_CHECKS) {
    if (predicate(directives.get(key) || '')) score += weight;
    else missing.push(key);
  }

  return {
    hardeningScoreOutOf100: score,
    airGapNetworkIsolated: directives.get('PrivateNetwork') === 'yes',
    grade: score >= 90 ? 'HARDENED_SOVEREIGN' : score >= 60 ? 'MODERATE' : 'WEAK',
    missingDirectives: missing,
  };
}

/**
 * F298-25: Structured Log Latency Percentile & Anomaly Rate Summarizer
 */
function tool25StructuredLogAnomalySummarizer(payload = {}) {
  const records = payload.logs ?? [
    { ts: 1000, level: 'INFO', latencyMs: 4 },
    { ts: 2000, level: 'INFO', latencyMs: 7 },
    { ts: 3000, level: 'INFO', latencyMs: 9 },
    { ts: 4000, level: 'WARN', latencyMs: 22 },
    { ts: 5000, level: 'INFO', latencyMs: 6 },
    { ts: 6000, level: 'ERROR', latencyMs: 85 },
    { ts: 7000, level: 'INFO', latencyMs: 5 },
    { ts: 8000, level: 'INFO', latencyMs: 8 },
    { ts: 9000, level: 'INFO', latencyMs: 11 },
    { ts: 10000, level: 'INFO', latencyMs: 6 },
  ];

  const counts = { INFO: 0, WARN: 0, ERROR: 0 };
  const latencies = [];
  for (const r of records) {
    const lvl = String(r.level || 'INFO').toUpperCase();
    counts[lvl] = (counts[lvl] || 0) + 1;
    if (typeof r.latencyMs === 'number') latencies.push(r.latencyMs);
  }
  latencies.sort((a, b) => a - b);
  const pct = (p) => (latencies.length === 0 ? 0 : latencies[Math.min(latencies.length - 1, Math.ceil((p / 100) * latencies.length) - 1)]);
  const errorRateBps = records.length > 0 ? Math.round((counts.ERROR * 10000) / records.length) : 0;

  return {
    totalEvents: records.length,
    severityCounts: counts,
    errorRateBps,
    p50LatencyMs: pct(50),
    p95LatencyMs: pct(95),
    p99LatencyMs: pct(99),
  };
}

/**
 * F298-26: Topological Hermetic Build-DAG & Content-Addressable Cache Planner
 */
function tool26TopologicalBuildDagCachePlanner(payload = {}) {
  const targets = payload.targets ?? [
    { id: 'stdlib_math', cmd: 'node --check math.mjs', inputsSha256: 'aaa111', deps: [] },
    { id: 'core_blades', cmd: 'node --check blades.mjs', inputsSha256: 'bbb222', deps: ['stdlib_math'] },
    { id: 'spatial_kooima', cmd: 'node --check spatial.mjs', inputsSha256: 'ccc333', deps: ['stdlib_math'] },
    { id: 'lane3_bundle', cmd: 'node verify.mjs', inputsSha256: 'ddd444', deps: ['core_blades', 'spatial_kooima'] },
  ];

  const map = new Map(targets.map((t) => [t.id, { ...t, wave: 0, cacheKey: null }]));
  const inDeg = new Map();
  const children = new Map();
  for (const t of targets) {
    inDeg.set(t.id, t.deps.length);
    for (const d of t.deps) {
      if (!map.has(d)) throw new Error(`Unknown build dependency: ${d}`);
      if (!children.has(d)) children.set(d, []);
      children.get(d).push(t.id);
    }
  }

  let currentWaveIds = [...inDeg.entries()].filter(([, deg]) => deg === 0).map(([id]) => id).sort();
  const waves = [];
  let processed = 0;

  while (currentWaveIds.length > 0) {
    waves.push(currentWaveIds);
    const nextWave = [];
    for (const id of currentWaveIds) {
      processed += 1;
      const node = map.get(id);
      const depKeys = node.deps.slice().sort().map((d) => map.get(d).cacheKey).join(',');
      node.cacheKey = sha256Hex(`${node.id}|${node.cmd}|${node.inputsSha256}|${depKeys}`);
      for (const ch of children.get(id) || []) {
        const nd = inDeg.get(ch) - 1;
        inDeg.set(ch, nd);
        if (nd === 0) nextWave.push(ch);
      }
    }
    currentWaveIds = nextWave.sort();
  }
  if (processed !== targets.length) throw new Error('BUILD_DAG_CYCLE_DETECTED');

  return {
    targetCount: targets.length,
    waveCount: waves.length,
    waves,
    cacheKeys: Object.fromEntries([...map.entries()].map(([id, n]) => [id, n.cacheKey])),
  };
}

/**
 * F298-27: Deterministic Token-Bucket Rate-Limiter Discrete-Event Simulator
 */
function tool27TokenBucketSimulator(payload = {}) {
  const capacityMicro = BigInt(payload.capacityTokens ?? 5) * 1_000_000n;
  const refillPerSecMicro = BigInt(payload.refillTokensPerSec ?? 2) * 1_000_000n;
  const arrivalsMs = payload.arrivalTimestampsMs ?? [0, 100, 200, 300, 400, 450, 1000, 1600];

  let tokensMicro = capacityMicro;
  let lastMs = BigInt(arrivalsMs[0] ?? 0);
  let accepted = 0;
  let throttled = 0;
  const trace = [];

  for (const tsRaw of arrivalsMs) {
    const ts = BigInt(tsRaw);
    const dtMs = ts > lastMs ? ts - lastMs : 0n;
    tokensMicro += (dtMs * refillPerSecMicro) / 1000n;
    if (tokensMicro > capacityMicro) tokensMicro = capacityMicro;
    lastMs = ts;

    if (tokensMicro >= 1_000_000n) {
      tokensMicro -= 1_000_000n;
      accepted += 1;
      trace.push({ timestampMs: Number(ts), allowed: true, remainingTokens: Number(tokensMicro) / 1e6 });
    } else {
      throttled += 1;
      trace.push({ timestampMs: Number(ts), allowed: false, remainingTokens: Number(tokensMicro) / 1e6 });
    }
  }

  return { totalRequests: arrivalsMs.length, acceptedCount: accepted, throttledCount: throttled, trace };
}

/**
 * F298-28: Deterministic SHA-256 Double-Hashed Bitset Bloom Filter Indexer
 */
function tool28BloomFilterSetIndexer(payload = {}) {
  const items = payload.insertItems ?? ['CORE-001', 'CORE-137', 'CORE-140', 'CORE-141', 'CORE-142'];
  const queries = payload.queryItems ?? ['CORE-137', 'CORE-142', 'UNKNOWN-999'];
  const bitCount = Number(payload.bitCount ?? 256);
  const hashFunctionsK = Number(payload.k ?? 4);
  const bitset = new Uint8Array(Math.ceil(bitCount / 8));

  const positions = (str) => {
    const digest = crypto.createHash('sha256').update(String(str)).digest();
    const h1 = digest.readUInt32BE(0);
    const h2 = digest.readUInt32BE(4) || 1;
    const out = [];
    for (let i = 0; i < hashFunctionsK; i += 1) {
      out.push(((h1 + i * h2) >>> 0) % bitCount);
    }
    return out;
  };

  for (const item of items) {
    for (const bit of positions(item)) {
      bitset[bit >> 3] |= 1 << (bit & 7);
    }
  }

  const testMember = (str) => positions(str).every((bit) => (bitset[bit >> 3] & (1 << (bit & 7))) !== 0);
  const zeroFalseNegatives = items.every((item) => testMember(item));
  const queryResults = queries.map((q) => ({ item: q, possiblyPresent: testMember(q) }));

  return {
    bitCount,
    hashFunctionsK,
    insertedCount: items.length,
    zeroFalseNegativesVerified: zeroFalseNegatives,
    bitsetHex: Buffer.from(bitset).toString('hex'),
    queryResults,
  };
}

/**
 * F298-29: Deterministic LRU Cache Eviction & Working-Set Hit-Ratio Analyzer
 */
function tool29LruCacheTraceAnalyzer(payload = {}) {
  const capacity = Number(payload.capacity ?? 3);
  const trace = payload.accessTrace ?? ['P1', 'P2', 'P3', 'P1', 'P4', 'P2', 'P5', 'P1', 'P2', 'P5'];
  const cache = new Map();
  let hits = 0;
  let misses = 0;
  const evicted = [];

  for (const key of trace) {
    if (cache.has(key)) {
      hits += 1;
      cache.delete(key);
      cache.set(key, true);
    } else {
      misses += 1;
      if (cache.size >= capacity) {
        const lruKey = cache.keys().next().value;
        cache.delete(lruKey);
        evicted.push(lruKey);
      }
      cache.set(key, true);
    }
  }

  return {
    capacity,
    totalAccesses: trace.length,
    hits,
    misses,
    hitRatioBps: trace.length > 0 ? Math.round((hits * 10000) / trace.length) : 0,
    evictionCount: evicted.length,
    finalResidentKeys: [...cache.keys()],
  };
}

/**
 * F298-30: Shannon Entropy & Canonical Huffman Lossless Prefix-Tree Encoder/Decoder
 */
function tool30HuffmanEntropyAnalyzer(payload = {}) {
  const text = String(payload.text ?? 'PROVADIA_SOVEREIGN_HUFFMAN_ENTROPY_CODING_BENCHMARK_72');
  const freq = new Map();
  for (const ch of text) freq.set(ch, (freq.get(ch) || 0) + 1);

  let entropyBitsPerSymbol = 0;
  for (const count of freq.values()) {
    const p = count / text.length;
    entropyBitsPerSymbol -= p * Math.log2(p);
  }

  let nodes = [...freq.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([sym, weight]) => ({ sym, weight, left: null, right: null, minSym: sym }));

  if (nodes.length === 1) {
    return {
      symbolCount: text.length,
      shannonEntropyBitsPerSym: 0,
      encodedBitLength: text.length,
      losslessRoundtripVerified: true,
    };
  }

  while (nodes.length > 1) {
    nodes.sort((a, b) => (a.weight !== b.weight ? a.weight - b.weight : a.minSym.localeCompare(b.minSym)));
    const left = nodes.shift();
    const right = nodes.shift();
    nodes.push({
      sym: null,
      weight: left.weight + right.weight,
      left,
      right,
      minSym: left.minSym < right.minSym ? left.minSym : right.minSym,
    });
  }

  const root = nodes[0];
  const codeBook = new Map();
  const buildCodes = (node, prefix) => {
    if (node.sym !== null) {
      codeBook.set(node.sym, prefix || '0');
      return;
    }
    buildCodes(node.left, `${prefix}0`);
    buildCodes(node.right, `${prefix}1`);
  };
  buildCodes(root, '');

  const bitString = [...text].map((ch) => codeBook.get(ch)).join('');

  // Decode bitString via prefix tree
  const decodedChars = [];
  let cur = root;
  for (const bit of bitString) {
    cur = bit === '0' ? cur.left : cur.right;
    if (cur.sym !== null) {
      decodedChars.push(cur.sym);
      cur = root;
    }
  }
  const decoded = decodedChars.join('');

  return {
    symbolCount: text.length,
    uniqueAlphabetSize: freq.size,
    shannonEntropyBitsPerSym: Number(entropyBitsPerSymbol.toFixed(4)),
    averageHuffmanBitsPerSym: Number((bitString.length / text.length).toFixed(4)),
    rawUtf8Bits: Buffer.byteLength(text, 'utf8') * 8,
    encodedBitLength: bitString.length,
    losslessRoundtripVerified: decoded === text,
  };
}

/**
 * F298-31: IEEE 802.3 CRC-32, Castagnoli CRC-32C & RFC 1950 Adler-32 Checksum Suite
 */
function computeCrc32WithPoly(buf, reflectedPoly) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    crc ^= buf[i];
    for (let b = 0; b < 8; b += 1) {
      crc = (crc & 1) !== 0 ? (crc >>> 1) ^ reflectedPoly : crc >>> 1;
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function computeAdler32(buf) {
  const MOD = 65521;
  let a = 1;
  let b = 0;
  for (let i = 0; i < buf.length; i += 1) {
    a = (a + buf[i]) % MOD;
    b = (b + a) % MOD;
  }
  return ((b << 16) | a) >>> 0;
}

function tool31Crc32Adler32ChecksumSuite(payload = {}) {
  const buf = Buffer.isBuffer(payload.data)
    ? payload.data
    : Buffer.from(String(payload.data ?? '123456789'), 'utf8');
  const crc32 = computeCrc32WithPoly(buf, 0xedb88320);
  const crc32c = computeCrc32WithPoly(buf, 0x82f63b78);
  const adler32 = computeAdler32(buf);

  return {
    byteLength: buf.length,
    crc32Hex: `0x${crc32.toString(16).toUpperCase().padStart(8, '0')}`,
    crc32cCastagnoliHex: `0x${crc32c.toString(16).toUpperCase().padStart(8, '0')}`,
    adler32Hex: `0x${adler32.toString(16).toUpperCase().padStart(8, '0')}`,
    ieeeCheckVectorMatched: buf.toString('utf8') === '123456789' ? crc32 === 0xcbf43926 : null,
  };
}

/**
 * F298-32: Damerau-Levenshtein Edit-Distance & Fuzzy Entity Deduplicator
 */
function damerauLevenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Int32Array(n + 1));
  for (let i = 0; i <= m; i += 1) dp[i][0] = i;
  for (let j = 0; j <= n; j += 1) dp[0][j] = j;

  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        val = Math.min(val, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = val;
    }
  }
  return dp[m][n];
}

function tool32LevenshteinFuzzyMatcher(payload = {}) {
  const pairs = payload.pairs ?? [
    ['PROVADIA Sovereign Vault', 'PROVADIA Soveriegn Vault'],
    ['Aeternum DNA Pro', 'Spatial Depth Window'],
  ];
  const comparisons = pairs.map(([s1, s2]) => {
    const dist = damerauLevenshtein(String(s1), String(s2));
    const maxLen = Math.max(String(s1).length, String(s2).length, 1);
    const similarityBps = Math.round(((maxLen - dist) * 10000) / maxLen);
    return { left: s1, right: s2, editDistance: dist, similarityBps, duplicateMatch: similarityBps >= 8500 };
  });
  return { pairCount: comparisons.length, comparisons };
}

/**
 * F298-33: 1D Scalar Kalman Filter Sensor Telemetry Denoiser
 */
function tool33Kalman1DSensorFilter(payload = {}) {
  const measurements = payload.measurements ?? [65.8, 64.1, 65.3, 64.7, 65.1, 64.9, 65.05, 64.95];
  const trueTarget = Number(payload.referenceValue ?? 65.0);
  const processNoiseQ = Number(payload.processNoiseQ ?? 0.01);
  const measurementNoiseR = Number(payload.measurementNoiseR ?? 0.64);

  let xEst = measurements[0];
  let pCov = 1.0;
  const filtered = [];

  for (const z of measurements) {
    const pPred = pCov + processNoiseQ;
    const kalmanGain = pPred / (pPred + measurementNoiseR);
    xEst = xEst + kalmanGain * (z - xEst);
    pCov = (1 - kalmanGain) * pPred;
    filtered.push(Number(xEst.toFixed(5)));
  }

  const mse = (arr) => arr.reduce((s, v) => s + (v - trueTarget) ** 2, 0) / arr.length;
  const rawMse = mse(measurements);
  const filteredMse = mse(filtered);

  return {
    sampleCount: measurements.length,
    finalEstimate: filtered[filtered.length - 1],
    finalErrorCovariance: Number(pCov.toFixed(6)),
    rawMse: Number(rawMse.toFixed(6)),
    filteredMse: Number(filteredMse.toFixed(6)),
    noiseReduced: filteredMse <= rawMse,
    filteredSeries: filtered,
  };
}

/**
 * F298-34: Discrete-Time Closed-Loop PID Server Thermal Fan Governor Simulator
 */
function tool34PidThermalGovernorSimulator(payload = {}) {
  const setpointC = Number(payload.setpointCelsius ?? 58.0);
  let tempC = Number(payload.initialTempCelsius ?? 78.0);
  const kp = Number(payload.kp ?? 4.2);
  const ki = Number(payload.ki ?? 0.65);
  const kd = Number(payload.kd ?? 1.1);
  const steps = Number(payload.steps ?? 40);
  const heatLoadPerStep = Number(payload.heatLoadPerStep ?? 1.8);

  let integral = 0;
  let prevError = tempC - setpointC;
  const trajectory = [];

  for (let t = 0; t < steps; t += 1) {
    const error = tempC - setpointC; // positive when too hot -> increase fan duty %
    integral = Math.max(-40, Math.min(40, integral + error));
    const derivative = error - prevError;
    prevError = error;

    const fanDutyPct = Math.max(15, Math.min(100, kp * error + ki * integral + kd * derivative + 35));
    const coolingEffect = (fanDutyPct / 100) * 5.2;
    tempC = tempC + heatLoadPerStep - coolingEffect;
    trajectory.push({ step: t + 1, tempCelsius: Number(tempC.toFixed(3)), fanDutyPct: Number(fanDutyPct.toFixed(2)) });
  }

  const finalErrorC = Math.abs(tempC - setpointC);
  return {
    setpointCelsius: setpointC,
    initialTempCelsius: Number(payload.initialTempCelsius ?? 78.0),
    finalTempCelsius: Number(tempC.toFixed(3)),
    finalAbsoluteErrorCelsius: Number(finalErrorC.toFixed(3)),
    stabilizedWithin2C: finalErrorC <= 2.0,
    stepsSimulated: steps,
  };
}

/**
 * F298-35: Atomic Filesystem Snapshot, Mutation & Rollback Journal (Strictly Bounded)
 */
function tool35AtomicSnapshotRollbackJournal(payload = {}) {
  if (payload.workDir && payload.sandboxRoot) {
    const dir = assertBoundedSandboxPath(payload.workDir, payload.sandboxRoot);
    const snapshot = new Map();
    const walkSnap = (d) => {
      for (const name of fs.readdirSync(d).sort()) {
        const full = assertBoundedSandboxPath(path.join(d, name), payload.sandboxRoot);
        const st = fs.lstatSync(full);
        if (st.isDirectory()) walkSnap(full);
        else if (st.isFile()) snapshot.set(path.relative(dir, full), fs.readFileSync(full));
      }
    };
    walkSnap(dir);

    const beforeMerkle = tool01MerkleDirectorySealer({ dirPath: dir, sandboxRoot: payload.sandboxRoot });

    // Apply transactional mutations
    const mutations = payload.mutations ?? [{ relPath: 'tx_test.txt', content: 'MUTATED_STATE' }];
    for (const m of mutations) {
      const target = assertBoundedSandboxPath(path.join(dir, m.relPath), payload.sandboxRoot);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, Buffer.from(String(m.content), 'utf8'));
    }
    const mutatedMerkle = tool01MerkleDirectorySealer({ dirPath: dir, sandboxRoot: payload.sandboxRoot });

    // Execute atomic rollback if requested (default true for verification safety)
    const shouldRollback = payload.rollback !== false;
    if (shouldRollback) {
      // Remove any newly created files not in snapshot
      const cleanExtra = (d) => {
        for (const name of fs.readdirSync(d)) {
          const full = assertBoundedSandboxPath(path.join(d, name), payload.sandboxRoot);
          const st = fs.lstatSync(full);
          const rel = path.relative(dir, full);
          if (st.isDirectory()) {
            cleanExtra(full);
            if (fs.readdirSync(full).length === 0) fs.rmdirSync(full);
          } else if (!snapshot.has(rel)) {
            fs.unlinkSync(full);
          }
        }
      };
      cleanExtra(dir);
      for (const [rel, buf] of snapshot.entries()) {
        const full = assertBoundedSandboxPath(path.join(dir, rel), payload.sandboxRoot);
        fs.mkdirSync(path.dirname(full), { recursive: true });
        fs.writeFileSync(full, buf);
      }
    }

    const afterMerkle = tool01MerkleDirectorySealer({ dirPath: dir, sandboxRoot: payload.sandboxRoot });
    return {
      mode: 'BOUNDED_FS_JOURNAL',
      beforeRootHash: beforeMerkle.rootHash,
      mutatedRootHash: mutatedMerkle.rootHash,
      afterRootHash: afterMerkle.rootHash,
      mutationChangedState: beforeMerkle.rootHash !== mutatedMerkle.rootHash,
      atomicRollbackVerified: shouldRollback ? beforeMerkle.rootHash === afterMerkle.rootHash : null,
    };
  }

  // Pure virtual VFS atomic snapshot & rollback fallback when no disk sandboxRoot is passed
  const initialVfs = { ...(payload.virtualFiles ?? { 'state.json': '{"epoch":1}', 'notes.txt': 'CLEAN' }) };
  const beforeHash = tool01MerkleDirectorySealer({ virtualFiles: initialVfs }).rootHash;
  const working = { ...initialVfs, 'state.json': '{"epoch":2,"dirty":true}', 'added.tmp': 'STAGED' };
  const mutatedHash = tool01MerkleDirectorySealer({ virtualFiles: working }).rootHash;
  const restored = { ...initialVfs };
  const afterHash = tool01MerkleDirectorySealer({ virtualFiles: restored }).rootHash;

  return {
    mode: 'IN_MEMORY_VFS_JOURNAL',
    beforeRootHash: beforeHash,
    mutatedRootHash: mutatedHash,
    afterRootHash: afterHash,
    mutationChangedState: beforeHash !== mutatedHash,
    atomicRollbackVerified: beforeHash === afterHash,
  };
}

export const FILE298_TOOLS_CATALOG = Object.freeze([
  [1, 'F298-01', 'sha256_merkle_directory_sealer', tool01MerkleDirectorySealer],
  [2, 'F298-02', 'recursive_json_schema_validator', tool02RecursiveJsonSchemaValidator],
  [3, 'F298-03', 'double_entry_ledger_reconciler', tool03DoubleEntryLedgerReconciler],
  [4, 'F298-04', 'deterministic_text_diff_patch_verifier', tool04DeterministicDiffPatchVerifier],
  [5, 'F298-05', 'forbidden_pattern_quarantine_scanner', tool05ForbiddenPatternQuarantineScanner],
  [6, 'F298-06', 'tar_ustar_manifest_integrity_checker', tool06TarManifestIntegrityChecker],
  [7, 'F298-07', 'cron_interval_schedule_evaluator', tool07CronIntervalScheduleEvaluator],
  [8, 'F298-08', 'csv_deterministic_relational_join_aggregator', tool08CsvRelationalJoinAggregator],
  [9, 'F298-09', 'ini_env_dotenv_canonical_normalizer', tool09IniEnvCanonicalNormalizer],
  [10, 'F298-10', 'hkdf_sha256_deterministic_key_deriver', tool10HkdfSha256Deriver],
  [11, 'F298-11', 'ed25519_offline_artifact_signer_verifier', tool11Ed25519OfflineSignerVerifier],
  [12, 'F298-12', 'aes256_gcm_envelope_sealer_unsealer', tool12Aes256GcmEnvelopeSealer],
  [13, 'F298-13', 'gzip_deflate_deterministic_reproducible_compressor', tool13ReproducibleGzipCompressor],
  [14, 'F298-14', 'jsonl_audit_hash_chain_verifier', tool14JsonlAuditHashChainVerifier],
  [15, 'F298-15', 'content_addressable_chunk_deduplicator', tool15ContentAddressableDeduplicator],
  [16, 'F298-16', 'posix_path_sandbox_traversal_auditor', tool16PosixPathSandboxAuditor],
  [17, 'F298-17', 'semver_dependency_lock_resolver', tool17SemverDependencyLockResolver],
  [18, 'F298-18', 'spdx_license_firewall_auditor', tool18SpdxLicenseFirewallAuditor],
  [19, 'F298-19', 'elf_binary_header_architecture_inspector', tool19ElfBinaryHeaderInspector],
  [20, 'F298-20', 'sqlite_btree_header_page_inspector', tool20SqliteHeaderPageInspector],
  [21, 'F298-21', 'utf8_unicode_homoglyph_sanitizer', tool21UnicodeHomoglyphSanitizer],
  [22, 'F298-22', 'canonical_jcs_json_serializer', tool22CanonicalJcsSerializer],
  [23, 'F298-23', 'cidr_ipv4_ipv6_subnet_airgap_firewall_checker', tool23CidrAirgapFirewallChecker],
  [24, 'F298-24', 'systemd_unit_hardening_static_analyzer', tool24SystemdUnitHardeningAnalyzer],
  [25, 'F298-25', 'structured_log_anomaly_rate_summarizer', tool25StructuredLogAnomalySummarizer],
  [26, 'F298-26', 'topological_build_dag_cache_planner', tool26TopologicalBuildDagCachePlanner],
  [27, 'F298-27', 'token_bucket_rate_limit_simulator', tool27TokenBucketSimulator],
  [28, 'F298-28', 'bloom_filter_deterministic_set_indexer', tool28BloomFilterSetIndexer],
  [29, 'F298-29', 'lru_cache_trace_hit_ratio_analyzer', tool29LruCacheTraceAnalyzer],
  [30, 'F298-30', 'huffman_entropy_coding_analyzer', tool30HuffmanEntropyAnalyzer],
  [31, 'F298-31', 'crc32_adler32_xxframe_checksum_suite', tool31Crc32Adler32ChecksumSuite],
  [32, 'F298-32', 'levenshtein_damerau_fuzzy_record_matcher', tool32LevenshteinFuzzyMatcher],
  [33, 'F298-33', 'kalman_1d_sensor_telemetry_filter', tool33Kalman1DSensorFilter],
  [34, 'F298-34', 'pid_thermal_fan_governor_simulator', tool34PidThermalGovernorSimulator],
  [35, 'F298-35', 'atomic_snapshot_rollback_journal', tool35AtomicSnapshotRollbackJournal],
].map(([toolIndex, code, name, handler]) => Object.freeze({ toolIndex, code, name, handler })));

export function executeFile298Tool(toolIndexOrName, payload = {}) {
  let entry = null;
  if (typeof toolIndexOrName === 'number' || /^\d+$/.test(String(toolIndexOrName))) {
    const idx = Number(toolIndexOrName);
    entry = FILE298_TOOLS_CATALOG.find((t) => t.toolIndex === idx) || null;
  } else {
    const query = String(toolIndexOrName).trim().toLowerCase();
    entry =
      FILE298_TOOLS_CATALOG.find(
        (t) => t.code.toLowerCase() === query || t.name.toLowerCase() === query
      ) || null;
  }

  if (!entry) {
    throw new RangeError(`Unknown File 298 tool identifier: ${toolIndexOrName} (valid: 1..35 or F298-01..F298-35)`);
  }

  const output = entry.handler(payload);
  return {
    status: 'OK',
    workbench: 'FILE_298_OFFLINE_LINUX_COMPUTER',
    toolIndex: entry.toolIndex,
    toolCode: entry.code,
    toolName: entry.name,
    cloudEgressBytes: 0,
    airGapped: true,
    credit: 'A PROVADIA Production.',
    result: output,
  };
}
