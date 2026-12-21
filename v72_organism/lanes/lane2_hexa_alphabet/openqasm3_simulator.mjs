// PROVADIA v72.0.0 — Lane 2 (Engine #51 / Software #143): Alphabet 5 — OpenQASM 3.1 Statevector Simulator
// Parser for OPENQASM 3.1 programs (qubit[n], bit[n], h, x, y, z, s, sdg, t, tdg, rx, ry, rz,
// cx, cz, swap, ccx, measure, classical feed-forward `if`) + exact 2^n complex Float64Array statevector
// tensor engine, Born-rule distribution, <Z_k> expectations, and unitary norm invariant | ||psi||^2 - 1 | < 1e-12.
// A PROVADIA Production.

const INV_SQRT2 = Math.SQRT1_2;
const UNITARY_TOLERANCE = 1e-12;

// ============================================================================
// Angle Arithmetic Expression Evaluator (`pi`, `+`, `-`, `*`, `/`, unary `-`, `()`)
// ============================================================================

export function evaluateAngleExpr(exprStr) {
  const src = exprStr.trim();
  const tokens = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') {
      i++;
      continue;
    }
    if ('+-*/()'.includes(ch)) {
      tokens.push({ type: 'OP', value: ch });
      i++;
      continue;
    }
    if (ch === 'π') {
      tokens.push({ type: 'NUM', value: Math.PI });
      i++;
      continue;
    }
    if ((ch >= '0' && ch <= '9') || ch === '.') {
      let num = '';
      while (
        i < src.length &&
        ((src[i] >= '0' && src[i] <= '9') || src[i] === '.' || src[i] === 'e' || src[i] === 'E')
      ) {
        if ((src[i] === 'e' || src[i] === 'E') && (src[i + 1] === '+' || src[i + 1] === '-')) {
          num += src[i++] + src[i++];
        } else {
          num += src[i++];
        }
      }
      tokens.push({ type: 'NUM', value: Number(num) });
      continue;
    }
    if ((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || ch === '_') {
      let id = '';
      while (
        i < src.length &&
        ((src[i] >= 'a' && src[i] <= 'z') ||
          (src[i] >= 'A' && src[i] <= 'Z') ||
          (src[i] >= '0' && src[i] <= '9') ||
          src[i] === '_')
      ) {
        id += src[i++];
      }
      if (id === 'pi' || id === 'PI') {
        tokens.push({ type: 'NUM', value: Math.PI });
      } else if (id === 'tau' || id === 'TAU') {
        tokens.push({ type: 'NUM', value: Math.PI * 2 });
      } else if (id === 'euler') {
        tokens.push({ type: 'NUM', value: Math.E });
      } else {
        throw new ReferenceError(`Unknown angle constant '${id}'`);
      }
      continue;
    }
    throw new SyntaxError(`Unexpected character '${ch}' in angle expression '${src}'`);
  }

  let pos = 0;
  const peek = () => tokens[pos] || { type: 'EOF', value: '' };
  const next = () => tokens[pos++];

  const parsePrimary = () => {
    const tok = peek();
    if (tok.value === '+') {
      next();
      return parsePrimary();
    }
    if (tok.value === '-') {
      next();
      return -parsePrimary();
    }
    if (tok.value === '(') {
      next();
      const val = parseAdd();
      if (peek().value !== ')') throw new SyntaxError("Expected ')' in angle expression");
      next();
      return val;
    }
    if (tok.type === 'NUM') {
      next();
      return tok.value;
    }
    throw new SyntaxError(`Unexpected token '${tok.value}' in angle expression '${src}'`);
  };

  const parseMul = () => {
    let left = parsePrimary();
    while (peek().value === '*' || peek().value === '/') {
      const op = next().value;
      const right = parsePrimary();
      left = op === '*' ? left * right : left / right;
    }
    return left;
  };

  const parseAdd = () => {
    let left = parseMul();
    while (peek().value === '+' || peek().value === '-') {
      const op = next().value;
      const right = parseMul();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  };

  const out = parseAdd();
  if (peek().type !== 'EOF') {
    throw new SyntaxError(`Trailing token '${peek().value}' in angle expression '${src}'`);
  }
  return out;
}

// ============================================================================
// OpenQASM 3.1 Program Parser
// ============================================================================

function stripQasmComments(source) {
  let out = '';
  let i = 0;
  while (i < source.length) {
    if (source[i] === '/' && source[i + 1] === '/') {
      while (i < source.length && source[i] !== '\n') i++;
      continue;
    }
    if (source[i] === '/' && source[i + 1] === '*') {
      i += 2;
      while (i < source.length && !(source[i] === '*' && source[i + 1] === '/')) i++;
      i += 2;
      continue;
    }
    out += source[i++];
  }
  return out;
}

/**
 * Split OpenQASM 3.1 body into statements, keeping `if (...) { ... }` or `if (...) stmt;` intact.
 */
function splitStatements(cleanSrc) {
  const stmts = [];
  let i = 0;
  const n = cleanSrc.length;

  while (i < n) {
    while (i < n && /\s/.test(cleanSrc[i])) i++;
    if (i >= n) break;

    if (cleanSrc.slice(i, i + 2) === 'if' && /[\s(]/.test(cleanSrc[i + 2] || '')) {
      const start = i;
      i += 2;
      while (i < n && /\s/.test(cleanSrc[i])) i++;
      if (cleanSrc[i] !== '(') throw new SyntaxError("Expected '(' after 'if'");
      let parenDepth = 0;
      while (i < n) {
        if (cleanSrc[i] === '(') parenDepth++;
        else if (cleanSrc[i] === ')') {
          parenDepth--;
          if (parenDepth === 0) {
            i++;
            break;
          }
        }
        i++;
      }
      while (i < n && /\s/.test(cleanSrc[i])) i++;
      if (cleanSrc[i] === '{') {
        let braceDepth = 0;
        while (i < n) {
          if (cleanSrc[i] === '{') braceDepth++;
          else if (cleanSrc[i] === '}') {
            braceDepth--;
            if (braceDepth === 0) {
              i++;
              break;
            }
          }
          i++;
        }
        stmts.push(cleanSrc.slice(start, i).trim());
      } else {
        const semi = cleanSrc.indexOf(';', i);
        if (semi === -1) throw new SyntaxError("Missing ';' in if statement");
        stmts.push(cleanSrc.slice(start, semi + 1).trim());
        i = semi + 1;
      }
      continue;
    }

    const semi = cleanSrc.indexOf(';', i);
    if (semi === -1) {
      const rem = cleanSrc.slice(i).trim();
      if (rem.length > 0) throw new SyntaxError(`Missing ';' near '${rem}'`);
      break;
    }
    stmts.push(cleanSrc.slice(i, semi).trim());
    i = semi + 1;
  }
  return stmts.filter((s) => s.length > 0);
}

export function parseOpenQASM3(source) {
  if (typeof source !== 'string') {
    throw new TypeError('OpenQASM 3.1 source must be a string');
  }
  const clean = stripQasmComments(source);
  const rawStmts = splitStatements(clean);

  let version = '3.1';
  const qubitRegs = new Map();
  const bitRegs = new Map();
  let totalQubits = 0;
  let totalBits = 0;
  const instructions = [];

  const resolveRef = (refStr, regMap, kindLabel) => {
    const m = /^([A-Za-z_][A-Za-z0-9_]*)(?:\[\s*(\d+)\s*\])?$/.exec(refStr.trim());
    if (!m) throw new SyntaxError(`Invalid ${kindLabel} operand '${refStr}'`);
    const regName = m[1];
    const reg = regMap.get(regName);
    if (!reg) throw new ReferenceError(`Undeclared ${kindLabel} register '${regName}'`);
    if (m[2] !== undefined) {
      const idx = Number(m[2]);
      if (idx < 0 || idx >= reg.size) {
        throw new RangeError(`${kindLabel} index ${regName}[${idx}] out of bounds (size ${reg.size})`);
      }
      return [reg.offset + idx];
    }
    return Array.from({ length: reg.size }, (_, k) => reg.offset + k);
  };

  const parseOperationStmt = (stmtNoSemi) => {
    const s = stmtNoSemi.trim().replace(/;$/, '').trim();
    if (!s) return [];

    // OpenQASM 3.1 `if (c[k] == 1) ...`
    if (s.startsWith('if') && /[\s(]/.test(s[2] || '')) {
      const openParen = s.indexOf('(');
      let depth = 0;
      let closeParen = -1;
      for (let k = openParen; k < s.length; k++) {
        if (s[k] === '(') depth++;
        else if (s[k] === ')') {
          depth--;
          if (depth === 0) {
            closeParen = k;
            break;
          }
        }
      }
      const condStr = s.slice(openParen + 1, closeParen).trim();
      let bodyStr = s.slice(closeParen + 1).trim();
      if (bodyStr.startsWith('{') && bodyStr.endsWith('}')) {
        bodyStr = bodyStr.slice(1, -1).trim();
      }

      const condMatch = /^([A-Za-z_][A-Za-z0-9_]*(?:\[\s*\d+\s*\])?)\s*(?:(==|!=)\s*(\d+))?$/.exec(condStr);
      if (!condMatch) {
        throw new SyntaxError(`Unsupported classical condition '${condStr}'`);
      }
      const bitIndices = resolveRef(condMatch[1], bitRegs, 'bit');
      const op = condMatch[2] || '==';
      const rhsVal = condMatch[3] !== undefined ? Number(condMatch[3]) : 1;

      const subStmts = splitStatements(bodyStr.endsWith(';') ? bodyStr : `${bodyStr};`);
      const bodyOps = [];
      for (const sub of subStmts) {
        bodyOps.push(...parseOperationStmt(sub));
      }
      return [
        {
          kind: 'IF',
          bitIndices,
          op,
          value: rhsVal,
          body: bodyOps,
        },
      ];
    }

    // OpenQASM 3.1 assignment measurement: `c[0] = measure q[0]` or `c = measure q`
    const assignMeas = /^([A-Za-z_][A-Za-z0-9_]*(?:\[\s*\d+\s*\])?)\s*=\s*measure\s+([A-Za-z_][A-Za-z0-9_]*(?:\[\s*\d+\s*\])?)$/.exec(
      s,
    );
    if (assignMeas) {
      const cTargets = resolveRef(assignMeas[1], bitRegs, 'bit');
      const qTargets = resolveRef(assignMeas[2], qubitRegs, 'qubit');
      if (cTargets.length !== qTargets.length) {
        throw new Error(`Register size mismatch in measure assignment '${s}'`);
      }
      return qTargets.map((qIdx, k) => ({
        kind: 'MEASURE',
        qubit: qIdx,
        bit: cTargets[k],
      }));
    }

    // OpenQASM arrow or standalone measurement: `measure q[0] -> c[0]` or `measure q`
    if (s.startsWith('measure') && /\s/.test(s[7] || '')) {
      const rest = s.slice(7).trim();
      if (rest.includes('->')) {
        const [qPart, cPart] = rest.split('->');
        const qTargets = resolveRef(qPart, qubitRegs, 'qubit');
        const cTargets = resolveRef(cPart, bitRegs, 'bit');
        if (cTargets.length !== qTargets.length) {
          throw new Error(`Register size mismatch in '${s}'`);
        }
        return qTargets.map((qIdx, k) => ({
          kind: 'MEASURE',
          qubit: qIdx,
          bit: cTargets[k],
        }));
      }
      const qTargets = resolveRef(rest, qubitRegs, 'qubit');
      return qTargets.map((qIdx) => ({
        kind: 'MEASURE',
        qubit: qIdx,
        bit: null,
      }));
    }

    if (s === 'barrier' || s.startsWith('barrier ')) {
      return [{ kind: 'BARRIER' }];
    }

    if (s.startsWith('reset ')) {
      const qTargets = resolveRef(s.slice(6), qubitRegs, 'qubit');
      return qTargets.map((qIdx) => ({ kind: 'RESET', qubit: qIdx }));
    }

    // Gate call: `gateName(param1, ...) qArg1, qArg2, ...` or `gateName qArg1, qArg2`
    const gateMatch = /^([A-Za-z_][A-Za-z0-9_]*)(?:\(([^)]*)\))?\s+(.+)$/.exec(s);
    if (!gateMatch) {
      throw new SyntaxError(`Unrecognized OpenQASM 3.1 statement '${s}'`);
    }
    const gateName = gateMatch[1].toLowerCase();
    const paramList = gateMatch[2]
      ? gateMatch[2].split(',').map((p) => evaluateAngleExpr(p))
      : [];
    const argRefs = gateMatch[3].split(',').map((a) => resolveRef(a, qubitRegs, 'qubit'));
    if (argRefs.some((r) => r.length !== 1)) {
      // Broadcast single-qubit gate if applied to whole register `h q;`
      if (argRefs.length === 1) {
        return argRefs[0].map((qIdx) => ({
          kind: 'GATE',
          gate: gateName,
          params: paramList,
          qubits: [qIdx],
        }));
      }
      throw new Error(`Multi-qubit gate '${gateName}' requires indexed qubit operands`);
    }
    const qubits = argRefs.map((r) => r[0]);
    const uniqueCheck = new Set(qubits);
    if (uniqueCheck.size !== qubits.length) {
      throw new Error(`Duplicate qubit argument in gate '${s}'`);
    }
    return [
      {
        kind: 'GATE',
        gate: gateName,
        params: paramList,
        qubits,
      },
    ];
  };

  for (const stmt of rawStmts) {
    if (/^OPENQASM\s+/i.test(stmt)) {
      version = stmt.replace(/^OPENQASM\s+/i, '').trim();
      continue;
    }
    if (/^include\s+/i.test(stmt)) {
      continue;
    }

    // OpenQASM 3 `qubit[n] q` / `qubit q` or OpenQASM 2 `qreg q[n]`
    const qDecl3 = /^qubit(?:\[\s*(\d+)\s*\])?\s+([A-Za-z_][A-Za-z0-9_]*)$/.exec(stmt);
    const qDecl2 = /^qreg\s+([A-Za-z_][A-Za-z0-9_]*)\[\s*(\d+)\s*\]$/.exec(stmt);
    if (qDecl3 || qDecl2) {
      const size = qDecl3 ? (qDecl3[1] ? Number(qDecl3[1]) : 1) : Number(qDecl2[2]);
      const name = qDecl3 ? qDecl3[2] : qDecl2[1];
      qubitRegs.set(name, { name, offset: totalQubits, size });
      totalQubits += size;
      continue;
    }

    // OpenQASM 3 `bit[n] c` / `bit c` or OpenQASM 2 `creg c[n]`
    const cDecl3 = /^bit(?:\[\s*(\d+)\s*\])?\s+([A-Za-z_][A-Za-z0-9_]*)$/.exec(stmt);
    const cDecl2 = /^creg\s+([A-Za-z_][A-Za-z0-9_]*)\[\s*(\d+)\s*\]$/.exec(stmt);
    if (cDecl3 || cDecl2) {
      const size = cDecl3 ? (cDecl3[1] ? Number(cDecl3[1]) : 1) : Number(cDecl2[2]);
      const name = cDecl3 ? cDecl3[2] : cDecl2[1];
      bitRegs.set(name, { name, offset: totalBits, size });
      totalBits += size;
      continue;
    }

    instructions.push(...parseOperationStmt(stmt));
  }

  if (totalQubits <= 0 || totalQubits > 22) {
    throw new RangeError(`Total qubits (${totalQubits}) must be between 1 and 22 for local statevector`);
  }

  return {
    version,
    numQubits: totalQubits,
    numBits: totalBits,
    qubitRegisters: Object.fromEntries(qubitRegs),
    bitRegisters: Object.fromEntries(bitRegs),
    instructions,
  };
}

// ============================================================================
// Exact 2^n Complex Float64Array Statevector Tensor Applicator
// ============================================================================

function singleQubitMatrix(gate, params) {
  switch (gate) {
    case 'id':
    case 'i':
      return [1, 0, 0, 0, 0, 0, 1, 0];
    case 'h':
      return [INV_SQRT2, 0, INV_SQRT2, 0, INV_SQRT2, 0, -INV_SQRT2, 0];
    case 'x':
      return [0, 0, 1, 0, 1, 0, 0, 0];
    case 'y':
      return [0, 0, 0, -1, 0, 1, 0, 0];
    case 'z':
      return [1, 0, 0, 0, 0, 0, -1, 0];
    case 's':
      return [1, 0, 0, 0, 0, 0, 0, 1];
    case 'sdg':
      return [1, 0, 0, 0, 0, 0, 0, -1];
    case 't':
      return [1, 0, 0, 0, 0, 0, INV_SQRT2, INV_SQRT2];
    case 'tdg':
      return [1, 0, 0, 0, 0, 0, INV_SQRT2, -INV_SQRT2];
    case 'sx':
      return [0.5, 0.5, 0.5, -0.5, 0.5, -0.5, 0.5, 0.5];
    case 'rx': {
      const half = (params[0] ?? 0) * 0.5;
      const c = Math.cos(half);
      const s = Math.sin(half);
      return [c, 0, 0, -s, 0, -s, c, 0];
    }
    case 'ry': {
      const half = (params[0] ?? 0) * 0.5;
      const c = Math.cos(half);
      const s = Math.sin(half);
      return [c, 0, -s, 0, s, 0, c, 0];
    }
    case 'rz': {
      const half = (params[0] ?? 0) * 0.5;
      const c = Math.cos(half);
      const s = Math.sin(half);
      return [c, -s, 0, 0, 0, 0, c, s];
    }
    case 'p':
    case 'phase': {
      const theta = params[0] ?? 0;
      return [1, 0, 0, 0, 0, 0, Math.cos(theta), Math.sin(theta)];
    }
    default:
      throw new Error(`Unsupported single-qubit gate '${gate}'`);
  }
}

function applySingleQubitGate(re, im, numQubits, target, mat) {
  const [u00r, u00i, u01r, u01i, u10r, u10i, u11r, u11i] = mat;
  const dim = 1 << numQubits;
  const step = 1 << target;
  const block = step << 1;

  for (let base = 0; base < dim; base += block) {
    for (let offset = 0; offset < step; offset++) {
      const i0 = base + offset;
      const i1 = i0 + step;
      const a0r = re[i0];
      const a0i = im[i0];
      const a1r = re[i1];
      const a1i = im[i1];

      re[i0] = u00r * a0r - u00i * a0i + (u01r * a1r - u01i * a1i);
      im[i0] = u00r * a0i + u00i * a0r + (u01r * a1i + u01i * a1r);

      re[i1] = u10r * a0r - u10i * a0i + (u11r * a1r - u11i * a1i);
      im[i1] = u10r * a0i + u10i * a0r + (u11r * a1i + u11i * a1r);
    }
  }
}

function applyCX(re, im, numQubits, control, target) {
  const dim = 1 << numQubits;
  const cMask = 1 << control;
  const tMask = 1 << target;
  for (let idx = 0; idx < dim; idx++) {
    if ((idx & cMask) !== 0 && (idx & tMask) === 0) {
      const partner = idx | tMask;
      const tr = re[idx];
      const ti = im[idx];
      re[idx] = re[partner];
      im[idx] = im[partner];
      re[partner] = tr;
      im[partner] = ti;
    }
  }
}

function applyCZ(re, im, numQubits, control, target) {
  const dim = 1 << numQubits;
  const mask = (1 << control) | (1 << target);
  for (let idx = 0; idx < dim; idx++) {
    if ((idx & mask) === mask) {
      re[idx] = -re[idx];
      im[idx] = -im[idx];
    }
  }
}

function applyCY(re, im, numQubits, control, target) {
  const dim = 1 << numQubits;
  const cMask = 1 << control;
  const tMask = 1 << target;
  for (let idx = 0; idx < dim; idx++) {
    if ((idx & cMask) !== 0 && (idx & tMask) === 0) {
      const partner = idx | tMask;
      // Y = [[0, -i], [i, 0]]: |0> -> i|1>, |1> -> -i|0>
      const a0r = re[idx];
      const a0i = im[idx];
      const a1r = re[partner];
      const a1i = im[partner];
      re[idx] = a1i;
      im[idx] = -a1r;
      re[partner] = -a0i;
      im[partner] = a0r;
    }
  }
}

function applySWAP(re, im, numQubits, qA, qB) {
  if (qA === qB) return;
  const dim = 1 << numQubits;
  const maskA = 1 << qA;
  const maskB = 1 << qB;
  for (let idx = 0; idx < dim; idx++) {
    if ((idx & maskA) === 0 && (idx & maskB) !== 0) {
      const partner = (idx | maskA) & ~maskB;
      const tr = re[idx];
      const ti = im[idx];
      re[idx] = re[partner];
      im[idx] = im[partner];
      re[partner] = tr;
      im[partner] = ti;
    }
  }
}

function applyCCX(re, im, numQubits, c1, c2, target) {
  const dim = 1 << numQubits;
  const cMask = (1 << c1) | (1 << c2);
  const tMask = 1 << target;
  for (let idx = 0; idx < dim; idx++) {
    if ((idx & cMask) === cMask && (idx & tMask) === 0) {
      const partner = idx | tMask;
      const tr = re[idx];
      const ti = im[idx];
      re[idx] = re[partner];
      im[idx] = im[partner];
      re[partner] = tr;
      im[partner] = ti;
    }
  }
}

export function computeNormSquared(re, im) {
  let sum = 0;
  for (let i = 0; i < re.length; i++) {
    sum += re[i] * re[i] + im[i] * im[i];
  }
  return sum;
}

export function computeBornProbabilities(re, im, numQubits, minCutoff = 1e-15) {
  const dim = 1 << numQubits;
  const distribution = {};
  const raw = new Float64Array(dim);
  for (let i = 0; i < dim; i++) {
    const p = re[i] * re[i] + im[i] * im[i];
    raw[i] = p;
    if (p > minCutoff) {
      const bitstring = i.toString(2).padStart(numQubits, '0');
      distribution[bitstring] = p;
    }
  }
  return { distribution, raw };
}

export function computeExpectationZ(re, im, numQubits) {
  const dim = 1 << numQubits;
  const expZ = new Array(numQubits).fill(0);
  for (let idx = 0; idx < dim; idx++) {
    const p = re[idx] * re[idx] + im[idx] * im[idx];
    if (p === 0) continue;
    for (let q = 0; q < numQubits; q++) {
      expZ[q] += (idx & (1 << q)) === 0 ? p : -p;
    }
  }
  return expZ;
}

/**
 * Extract reduced 1-qubit density matrix rho_q = [[rho00, rho01], [rho10, rho11]]
 * by tracing out all other qubits, and compute exact fidelity `<psi_ref | rho_q | psi_ref>`
 * if `referenceKet = [alphaRe, alphaIm, betaRe, betaIm]` is provided.
 */
export function reducedSingleQubitState(re, im, numQubits, targetQubit, referenceKet = null) {
  const dim = 1 << numQubits;
  const step = 1 << targetQubit;
  const block = step << 1;

  let rho00 = 0;
  let rho11 = 0;
  let rho01Re = 0;
  let rho01Im = 0;

  for (let base = 0; base < dim; base += block) {
    for (let offset = 0; offset < step; offset++) {
      const i0 = base + offset;
      const i1 = i0 + step;
      const a0r = re[i0];
      const a0i = im[i0];
      const a1r = re[i1];
      const a1i = im[i1];

      rho00 += a0r * a0r + a0i * a0i;
      rho11 += a1r * a1r + a1i * a1i;
      // a0 * conj(a1)
      rho01Re += a0r * a1r + a0i * a1i;
      rho01Im += a0i * a1r - a0r * a1i;
    }
  }

  const purity = rho00 * rho00 + rho11 * rho11 + 2 * (rho01Re * rho01Re + rho01Im * rho01Im);
  const bloch = [2 * rho01Re, -2 * rho01Im, rho00 - rho11];

  let fidelity = null;
  if (referenceKet) {
    const [ar, ai, br, bi] = referenceKet;
    // <psi | rho | psi> = |a|^2 rho00 + |b|^2 rho11 + 2 Re(conj(a) * rho01 * b)
    const aSq = ar * ar + ai * ai;
    const bSq = br * br + bi * bi;
    // conj(a) * b = (ar - i*ai)*(br + i*bi) = (ar*br + ai*bi) + i*(ar*bi - ai*br)
    const cabRe = ar * br + ai * bi;
    const cabIm = ar * bi - ai * br;
    const crossRe = cabRe * rho01Re - cabIm * rho01Im;
    fidelity = aSq * rho00 + bSq * rho11 + 2 * crossRe;
  }

  return {
    qubit: targetQubit,
    rho00,
    rho11,
    rho01: [rho01Re, rho01Im],
    purity,
    blochVector: bloch,
    fidelity,
  };
}

function makeDeterministicRng(seed = 221051143) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
}

function projectivelyMeasureQubit(re, im, numQubits, qubit, forcedOutcome, rng) {
  const dim = 1 << numQubits;
  const mask = 1 << qubit;
  let prob1 = 0;
  for (let idx = 0; idx < dim; idx++) {
    if ((idx & mask) !== 0) {
      prob1 += re[idx] * re[idx] + im[idx] * im[idx];
    }
  }
  const prob0 = Math.max(0, 1 - prob1);

  let outcome;
  if (forcedOutcome === 0 || forcedOutcome === 1) {
    outcome = forcedOutcome;
    const chosenP = outcome === 1 ? prob1 : prob0;
    if (chosenP < 1e-15) {
      throw new Error(`Forced measurement outcome ${outcome} on q[${qubit}] has zero probability`);
    }
  } else {
    outcome = rng() < prob1 ? 1 : 0;
  }

  const normFactor = 1 / Math.sqrt(outcome === 1 ? prob1 : prob0);
  for (let idx = 0; idx < dim; idx++) {
    const bit = (idx & mask) !== 0 ? 1 : 0;
    if (bit === outcome) {
      re[idx] *= normFactor;
      im[idx] *= normFactor;
    } else {
      re[idx] = 0;
      im[idx] = 0;
    }
  }
  return outcome;
}

/**
 * Simulate an OpenQASM 3.1 circuit locally using exact 2^n complex Float64Array statevectors.
 * - Mid-circuit measurements (those followed by quantum gates or `if` statements) collapse projectively.
 * - Terminal readout measurements preserve the pre-measurement statevector for exact Born probabilities
 *   unless `collapseTerminalMeasurements: true` is passed.
 */
export function simulateOpenQASM3(
  source,
  {
    seed = 221051143,
    forcedMeasurements = {},
    collapseTerminalMeasurements = false,
  } = {},
) {
  const ast = parseOpenQASM3(source);
  const n = ast.numQubits;
  const dim = 1 << n;
  const re = new Float64Array(dim);
  const im = new Float64Array(dim);
  re[0] = 1.0; // Initial state |0...0>

  const classicalBits = new Uint8Array(Math.max(ast.numBits, 1));
  const rng = makeDeterministicRng(seed);

  // Identify index of last non-MEASURE / non-BARRIER quantum instruction
  let lastQuantumOpIdx = -1;
  for (let i = 0; i < ast.instructions.length; i++) {
    const k = ast.instructions[i].kind;
    if (k === 'GATE' || k === 'IF' || k === 'RESET') {
      lastQuantumOpIdx = i;
    }
  }

  let maxNormDrift = 0;
  let gatesExecuted = 0;

  const checkNorm = () => {
    const ns = computeNormSquared(re, im);
    const drift = Math.abs(ns - 1.0);
    if (drift > maxNormDrift) maxNormDrift = drift;
    if (drift >= UNITARY_TOLERANCE) {
      throw new Error(`Unitary norm invariant violated: ||psi||^2 = ${ns} (drift ${drift})`);
    }
    return ns;
  };

  const executeOp = (inst, isTerminalMeasure) => {
    if (inst.kind === 'BARRIER') return;

    if (inst.kind === 'GATE') {
      const { gate, params, qubits } = inst;
      if (qubits.length === 1) {
        const mat = singleQubitMatrix(gate, params);
        applySingleQubitGate(re, im, n, qubits[0], mat);
      } else if (qubits.length === 2) {
        if (gate === 'cx' || gate === 'cnot') applyCX(re, im, n, qubits[0], qubits[1]);
        else if (gate === 'cz') applyCZ(re, im, n, qubits[0], qubits[1]);
        else if (gate === 'cy') applyCY(re, im, n, qubits[0], qubits[1]);
        else if (gate === 'swap') applySWAP(re, im, n, qubits[0], qubits[1]);
        else throw new Error(`Unsupported 2-qubit gate '${gate}'`);
      } else if (qubits.length === 3) {
        if (gate === 'ccx' || gate === 'toffoli') {
          applyCCX(re, im, n, qubits[0], qubits[1], qubits[2]);
        } else if (gate === 'cswap' || gate === 'fredkin') {
          // CSWAP(c, a, b) = CX(b, a); CCX(c, a, b); CX(b, a)
          applyCX(re, im, n, qubits[2], qubits[1]);
          applyCCX(re, im, n, qubits[0], qubits[1], qubits[2]);
          applyCX(re, im, n, qubits[2], qubits[1]);
        } else {
          throw new Error(`Unsupported 3-qubit gate '${gate}'`);
        }
      } else {
        throw new Error(`Unsupported ${qubits.length}-qubit gate '${gate}'`);
      }
      gatesExecuted++;
      checkNorm();
      return;
    }

    if (inst.kind === 'RESET') {
      const outcome = projectivelyMeasureQubit(re, im, n, inst.qubit, undefined, rng);
      if (outcome === 1) {
        applySingleQubitGate(re, im, n, inst.qubit, singleQubitMatrix('x', []));
      }
      checkNorm();
      return;
    }

    if (inst.kind === 'MEASURE') {
      const forced = Object.prototype.hasOwnProperty.call(forcedMeasurements, inst.qubit)
        ? forcedMeasurements[inst.qubit]
        : undefined;
      if (!isTerminalMeasure || collapseTerminalMeasurements || forced !== undefined) {
        const outcome = projectivelyMeasureQubit(re, im, n, inst.qubit, forced, rng);
        if (inst.bit !== null) classicalBits[inst.bit] = outcome;
        checkNorm();
      }
      return;
    }

    if (inst.kind === 'IF') {
      let regVal = 0;
      for (let b = 0; b < inst.bitIndices.length; b++) {
        regVal |= (classicalBits[inst.bitIndices[b]] & 1) << b;
      }
      const condMet = inst.op === '==' ? regVal === inst.value : regVal !== inst.value;
      if (condMet) {
        for (const sub of inst.body) {
          executeOp(sub, false);
        }
      }
    }
  };

  for (let i = 0; i < ast.instructions.length; i++) {
    const inst = ast.instructions[i];
    const isTerminalMeasure = inst.kind === 'MEASURE' && i > lastQuantumOpIdx;
    executeOp(inst, isTerminalMeasure);
  }

  const finalNormSq = checkNorm();
  const { distribution, raw: rawProbs } = computeBornProbabilities(re, im, n);
  const expectationZ = computeExpectationZ(re, im, n);

  // Sample a deterministic classical readout for terminal measurements if not collapsed
  const terminalMeasures = ast.instructions.filter(
    (inst, idx) => inst.kind === 'MEASURE' && idx > lastQuantumOpIdx && !collapseTerminalMeasurements,
  );
  if (terminalMeasures.length > 0) {
    const u = rng();
    let cdf = 0;
    let sampledBasis = 0;
    for (let idx = 0; idx < dim; idx++) {
      cdf += rawProbs[idx];
      if (u <= cdf || idx === dim - 1) {
        sampledBasis = idx;
        break;
      }
    }
    for (const m of terminalMeasures) {
      if (m.bit !== null) {
        classicalBits[m.bit] = (sampledBasis >> m.qubit) & 1;
      }
    }
  }

  const classicalBitstring = Array.from(classicalBits.slice(0, ast.numBits))
    .reverse()
    .join('');

  return {
    version: ast.version,
    numQubits: n,
    numBits: ast.numBits,
    gatesExecuted,
    normSquared: finalNormSq,
    maxNormDrift,
    unitaryInvariantValid: Math.abs(finalNormSq - 1.0) < UNITARY_TOLERANCE,
    probabilities: distribution,
    expectationZ,
    classicalBits: Array.from(classicalBits.slice(0, ast.numBits)),
    classicalBitstring,
    statevectorReal: re,
    statevectorImag: im,
  };
}
