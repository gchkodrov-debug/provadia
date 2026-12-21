// PROVADIA v72.0.0 — Lane 2 (Engine #51 / Software #143): Alphabet 1 — Lean 4 Formal Proof Checker
// Lexer, Recursive-Descent Parser, Arbitrary-Precision BigInt Definitional Evaluator (by rfl),
// and Presburger / Fourier-Motzkin Linear Nat Decision Kernel (by omega) with 0-escape enforcement.
// A PROVADIA Production.

import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

export const DEFAULT_DYNASTY_SEAL_PATH = fileURLToPath(
  new URL('../../engines/ProvadiaDynastySeal221.lean', import.meta.url)
);

const FORBIDDEN_ESCAPES = new Set(['sorry', 'admit', 'axiom']);

const KEYWORDS = new Set([
  'namespace',
  'end',
  'def',
  'abbrev',
  'theorem',
  'lemma',
  'example',
  'by',
  'rfl',
  'omega',
  'decide',
  'trivial',
  'sorry',
  'admit',
  'axiom',
  'Nat',
  'Prop',
  'Bool',
  'Int',
]);

function bigintAbs(x) {
  return x < 0n ? -x : x;
}

function bigintGcd(a, b) {
  let x = bigintAbs(a);
  let y = bigintAbs(b);
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

function floorDivBigInt(a, b) {
  if (b <= 0n) throw new RangeError('Divisor must be positive in floorDivBigInt');
  const q = a / b;
  const r = a % b;
  if (r !== 0n && a < 0n) {
    return q - 1n;
  }
  return q;
}

/**
 * Tokenize a Lean 4 specification string while stripping `--` line comments
 * and nested `/- ... -/` block comments.
 */
export function tokenizeLean4(source) {
  if (typeof source !== 'string') {
    throw new TypeError('Lean 4 source must be a string');
  }
  const tokens = [];
  let i = 0;
  let line = 1;
  let col = 1;

  const advance = (count = 1) => {
    for (let k = 0; k < count; k++) {
      if (source[i] === '\n') {
        line++;
        col = 1;
      } else {
        col++;
      }
      i++;
    }
  };

  while (i < source.length) {
    const ch = source[i];
    const next = source[i + 1] || '';

    // Whitespace
    if (ch === ' ' || ch === '\t' || ch === '\r' || ch === '\n') {
      advance(1);
      continue;
    }

    // Line comment `-- ...`
    if (ch === '-' && next === '-') {
      while (i < source.length && source[i] !== '\n') {
        advance(1);
      }
      continue;
    }

    // Nested block comment `/- ... -/`
    if (ch === '/' && next === '-') {
      const startLine = line;
      const startCol = col;
      let depth = 1;
      advance(2);
      while (i < source.length && depth > 0) {
        if (source[i] === '/' && source[i + 1] === '-') {
          depth++;
          advance(2);
        } else if (source[i] === '-' && source[i + 1] === '/') {
          depth--;
          advance(2);
        } else {
          advance(1);
        }
      }
      if (depth !== 0) {
        throw new SyntaxError(`Unterminated block comment at ${startLine}:${startCol}`);
      }
      continue;
    }

    const tokLine = line;
    const tokCol = col;

    // Multi-character operators
    const two = ch + next;
    if (two === ':=' || two === '<=' || two === '>=' || two === '!=' || two === '->' || two === '|-') {
      const canonical =
        two === '<='
          ? '≤'
          : two === '>='
            ? '≥'
            : two === '!='
              ? '≠'
              : two;
      tokens.push({ type: 'OP', value: canonical, raw: two, line: tokLine, col: tokCol });
      advance(2);
      continue;
    }

    // Unicode mathematical operators used in Lean 4
    if (ch === '≤' || ch === '≥' || ch === '≠' || ch === '→' || ch === '⊢' || ch === '∧') {
      const canonical = ch === '→' ? '->' : ch === '⊢' ? '|-' : ch;
      tokens.push({ type: 'OP', value: canonical, raw: ch, line: tokLine, col: tokCol });
      advance(1);
      continue;
    }

    // Single-character punctuation & arithmetic operators
    if (':=+-*/%^()<>.,;'.includes(ch)) {
      tokens.push({ type: 'OP', value: ch, raw: ch, line: tokLine, col: tokCol });
      advance(1);
      continue;
    }

    // Integer literal (supports Lean 4 underscore separators like 16_199_500)
    if (ch >= '0' && ch <= '9') {
      let numStr = '';
      while (i < source.length && ((source[i] >= '0' && source[i] <= '9') || source[i] === '_')) {
        if (source[i] !== '_') numStr += source[i];
        advance(1);
      }
      tokens.push({
        type: 'NAT',
        value: BigInt(numStr),
        raw: numStr,
        line: tokLine,
        col: tokCol,
      });
      continue;
    }

    // Identifiers and keywords
    if ((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || ch === '_') {
      let ident = '';
      while (
        i < source.length &&
        ((source[i] >= 'a' && source[i] <= 'z') ||
          (source[i] >= 'A' && source[i] <= 'Z') ||
          (source[i] >= '0' && source[i] <= '9') ||
          source[i] === '_' ||
          source[i] === "'")
      ) {
        ident += source[i];
        advance(1);
      }
      const isEscape = FORBIDDEN_ESCAPES.has(ident);
      const type = isEscape ? 'ESCAPE' : KEYWORDS.has(ident) ? 'KW' : 'IDENT';
      tokens.push({ type, value: ident, raw: ident, line: tokLine, col: tokCol });
      continue;
    }

    throw new SyntaxError(`Unexpected character '${ch}' at ${tokLine}:${tokCol}`);
  }

  tokens.push({ type: 'EOF', value: 'EOF', raw: '', line, col });
  return tokens;
}

/**
 * Recursive-descent parser for Lean 4 formal invariant specifications.
 */
export function parseLean4(source) {
  const tokens = tokenizeLean4(source);
  const escapes = tokens.filter((t) => t.type === 'ESCAPE');
  if (escapes.length > 0) {
    const first = escapes[0];
    const err = new Error(
      `FORBIDDEN_LEAN4_ESCAPE: '${first.value}' encountered at line ${first.line}, col ${first.col}`,
    );
    err.code = 'FORBIDDEN_LEAN4_ESCAPE';
    err.escapes = escapes;
    throw err;
  }

  let pos = 0;
  const peek = (offset = 0) => tokens[pos + offset] || tokens[tokens.length - 1];
  const next = () => tokens[pos++];

  const expectValue = (val) => {
    const tok = peek();
    if (tok.value !== val) {
      throw new SyntaxError(
        `Expected '${val}' but found '${tok.value}' at ${tok.line}:${tok.col}`,
      );
    }
    return next();
  };

  const expectIdent = () => {
    const tok = peek();
    if (tok.type !== 'IDENT' && tok.type !== 'KW') {
      throw new SyntaxError(
        `Expected identifier but found '${tok.value}' at ${tok.line}:${tok.col}`,
      );
    }
    return next().value;
  };

  const parseDottedName = () => {
    let name = expectIdent();
    while (peek().value === '.') {
      next();
      name += '.' + expectIdent();
    }
    return name;
  };

  // Arithmetic Expression Parser:
  // Primary -> Power -> Multiplicative -> Additive
  const parsePrimary = () => {
    const tok = peek();
    if (tok.type === 'NAT') {
      next();
      return { kind: 'NatLit', value: tok.value };
    }
    if (tok.value === '(') {
      next();
      const inner = parseExpr();
      expectValue(')');
      return inner;
    }
    if (tok.type === 'IDENT') {
      const name = parseDottedName();
      // Check for simple function application `f arg1 arg2` if primaries immediately follow
      // (without consuming binary operators or declaration separators)
      const args = [];
      while (
        peek().type === 'NAT' ||
        peek().type === 'IDENT' ||
        peek().value === '('
      ) {
        if (peek().value === '(') {
          next();
          args.push(parseExpr());
          expectValue(')');
        } else if (peek().type === 'NAT') {
          args.push({ kind: 'NatLit', value: next().value });
        } else {
          args.push({ kind: 'Var', name: parseDottedName() });
        }
      }
      if (args.length > 0) {
        return { kind: 'Call', callee: name, args };
      }
      return { kind: 'Var', name };
    }
    throw new SyntaxError(
      `Unexpected token '${tok.value}' in expression at ${tok.line}:${tok.col}`,
    );
  };

  const parsePower = () => {
    const base = parsePrimary();
    if (peek().value === '^') {
      next();
      const exp = parsePower();
      return { kind: 'BinOp', op: '^', left: base, right: exp };
    }
    return base;
  };

  const parseMul = () => {
    let node = parsePower();
    while (peek().value === '*' || peek().value === '/' || peek().value === '%') {
      const op = next().value;
      const right = parsePower();
      node = { kind: 'BinOp', op, left: node, right };
    }
    return node;
  };

  const parseAdd = () => {
    let node = parseMul();
    while (peek().value === '+' || peek().value === '-') {
      const op = next().value;
      const right = parseMul();
      node = { kind: 'BinOp', op, left: node, right };
    }
    return node;
  };

  const parseExpr = () => parseAdd();

  const parseRelation = () => {
    const lhs = parseExpr();
    const relTok = peek();
    if (['=', '≤', '≥', '<', '>', '≠'].includes(relTok.value)) {
      const op = next().value;
      const rhs = parseExpr();
      return { kind: 'Rel', op, lhs, rhs };
    }
    throw new SyntaxError(
      `Expected relational operator (=, ≤, ≥, <, >, ≠) but found '${relTok.value}' at ${relTok.line}:${relTok.col}`,
    );
  };

  const parseProp = () => {
    let rel = parseRelation();
    const hypotheses = [];
    while (peek().value === '->' || peek().value === '|-') {
      next();
      hypotheses.push(rel);
      rel = parseRelation();
    }
    if (peek().value === '∧') {
      const conjuncts = [rel];
      while (peek().value === '∧') {
        next();
        conjuncts.push(parseRelation());
      }
      return { kind: 'And', hypotheses, conjuncts };
    }
    if (hypotheses.length > 0) {
      return { kind: 'Implies', hypotheses, goal: rel };
    }
    return rel;
  };

  // Parse binder list like `(gross fee : Nat) (h : fee ≤ gross)`
  const parseBinders = () => {
    const vars = [];
    const hypotheses = [];
    while (peek().value === '(') {
      next(); // consume '('
      // Lookahead to see where ':' is inside this binder group
      const names = [];
      while (peek().type === 'IDENT' && peek().value !== ':') {
        names.push(next().value);
      }
      expectValue(':');
      // After ':', either a type (`Nat`, `Int`, `Bool`, `Prop`) or a relational proposition (`fee ≤ gross`)
      if (['Nat', 'Int', 'Bool', 'Prop'].includes(peek().value) && peek(1).value === ')') {
        const typeName = next().value;
        expectValue(')');
        for (const n of names) {
          vars.push({ name: n, type: typeName });
        }
      } else {
        const hypProp = parseRelation();
        expectValue(')');
        hypotheses.push({
          name: names[0] || `h_${hypotheses.length}`,
          prop: hypProp,
        });
      }
    }
    return { vars, hypotheses };
  };

  const namespaces = [];
  const declarations = [];

  while (peek().type !== 'EOF') {
    const tok = peek();
    if (tok.value === 'namespace') {
      next();
      const nsName = parseDottedName();
      namespaces.push(nsName);
      continue;
    }
    if (tok.value === 'end') {
      next();
      const endName = parseDottedName();
      const current = namespaces[namespaces.length - 1];
      if (current !== endName) {
        throw new SyntaxError(
          `Mismatched 'end ${endName}' for namespace '${current || '<root>'}' at ${tok.line}:${tok.col}`,
        );
      }
      namespaces.pop();
      continue;
    }
    if (tok.value === 'def' || tok.value === 'abbrev') {
      const declKind = next().value;
      const name = expectIdent();
      const binders = parseBinders();
      if (binders.hypotheses.length > 0) {
        throw new SyntaxError(`Unexpected propositional binder in '${declKind} ${name}'`);
      }
      let retType = 'Nat';
      if (peek().value === ':') {
        next();
        retType = expectIdent();
      }
      expectValue(':=');
      const body = parseExpr();
      declarations.push({
        kind: 'Def',
        name,
        namespace: namespaces.join('.'),
        params: binders.vars,
        type: retType,
        body,
        line: tok.line,
      });
      continue;
    }
    if (tok.value === 'theorem' || tok.value === 'lemma') {
      const declKind = next().value;
      const name = expectIdent();
      const binders = parseBinders();
      expectValue(':');
      const rawProp = parseProp();
      expectValue(':=');
      expectValue('by');
      const tactics = [];
      const firstTactic = peek();
      if (!['rfl', 'omega', 'decide', 'trivial'].includes(firstTactic.value)) {
        throw new SyntaxError(
          `Unsupported or unverified tactic '${firstTactic.value}' in ${declKind} '${name}' at ${firstTactic.line}:${firstTactic.col}`,
        );
      }
      tactics.push(next().value);
      while (peek().value === ';') {
        next();
        if (['rfl', 'omega', 'decide', 'trivial'].includes(peek().value)) {
          tactics.push(next().value);
        }
      }

      const allHypotheses = [...binders.hypotheses];
      let goal = rawProp;
      if (rawProp.kind === 'Implies') {
        for (let idx = 0; idx < rawProp.hypotheses.length; idx++) {
          allHypotheses.push({ name: `imp_${idx}`, prop: rawProp.hypotheses[idx] });
        }
        goal = rawProp.goal;
      }

      declarations.push({
        kind: 'Theorem',
        declKind,
        name,
        namespace: namespaces.join('.'),
        vars: binders.vars,
        hypotheses: allHypotheses,
        goal,
        tactic: tactics[0],
        tactics,
        line: tok.line,
      });
      continue;
    }

    throw new SyntaxError(
      `Unexpected top-level token '${tok.value}' at ${tok.line}:${tok.col}`,
    );
  }

  if (namespaces.length > 0) {
    throw new SyntaxError(`Unclosed namespace '${namespaces[namespaces.length - 1]}'`);
  }

  return {
    escapeCount: 0,
    tokenCount: tokens.length - 1,
    declarations,
  };
}

/**
 * Evaluate a closed Nat expression in exact Lean 4 BigInt semantics:
 * - Truncated subtraction on Nat: `a - b = max(0, a - b)`
 * - Total division by zero on Nat: `a / 0 = 0`, `a % 0 = a`
 */
export function evalNatExpr(expr, env, fnEnv = new Map()) {
  switch (expr.kind) {
    case 'NatLit':
      return expr.value;
    case 'Var': {
      if (env.has(expr.name)) return env.get(expr.name);
      const shortName = expr.name.includes('.') ? expr.name.split('.').pop() : expr.name;
      if (env.has(shortName)) return env.get(shortName);
      throw new ReferenceError(`Unbound variable or definition '${expr.name}'`);
    }
    case 'Call': {
      const fnDef =
        fnEnv.get(expr.callee) ||
        fnEnv.get(expr.callee.includes('.') ? expr.callee.split('.').pop() : expr.callee);
      if (!fnDef) {
        throw new ReferenceError(`Unknown function '${expr.callee}'`);
      }
      if (expr.args.length !== fnDef.params.length) {
        throw new TypeError(
          `Function '${expr.callee}' expects ${fnDef.params.length} args, got ${expr.args.length}`,
        );
      }
      const localEnv = new Map(env);
      for (let i = 0; i < fnDef.params.length; i++) {
        localEnv.set(fnDef.params[i].name, evalNatExpr(expr.args[i], env, fnEnv));
      }
      return evalNatExpr(fnDef.body, localEnv, fnEnv);
    }
    case 'BinOp': {
      const l = evalNatExpr(expr.left, env, fnEnv);
      const r = evalNatExpr(expr.right, env, fnEnv);
      switch (expr.op) {
        case '+':
          return l + r;
        case '-':
          return l >= r ? l - r : 0n;
        case '*':
          return l * r;
        case '/':
          return r === 0n ? 0n : l / r;
        case '%':
          return r === 0n ? l : l % r;
        case '^': {
          if (r < 0n) return 0n;
          return l ** r;
        }
        default:
          throw new Error(`Unsupported binary operator '${expr.op}'`);
      }
    }
    default:
      throw new Error(`Unknown AST node kind '${expr.kind}'`);
  }
}

// ============================================================================
// Exact BigInt Presburger / Fourier-Motzkin Linear Nat `omega` Decision Kernel
// ============================================================================

function makeLinearConst(c) {
  return { coeffs: new Map(), constant: BigInt(c) };
}

function makeLinearVar(name) {
  const coeffs = new Map();
  coeffs.set(name, 1n);
  return { coeffs, constant: 0n };
}

function addLinear(a, b, scaleB = 1n) {
  const coeffs = new Map(a.coeffs);
  for (const [k, v] of b.coeffs.entries()) {
    const sum = (coeffs.get(k) || 0n) + v * scaleB;
    if (sum === 0n) coeffs.delete(k);
    else coeffs.set(k, sum);
  }
  return { coeffs, constant: a.constant + b.constant * scaleB };
}

function scaleLinear(a, factor) {
  if (factor === 0n) return makeLinearConst(0n);
  const coeffs = new Map();
  for (const [k, v] of a.coeffs.entries()) {
    coeffs.set(k, v * factor);
  }
  return { coeffs, constant: a.constant * factor };
}

/**
 * Normalize linear inequality `sum(a_i * x_i) + c >= 0` over integers Z:
 * Divide all coefficients by `g = gcd(|a_i|)` and tighten `c <- floor(c / g)`.
 */
function tightenInequality(lin) {
  let g = 0n;
  for (const v of lin.coeffs.values()) {
    if (v !== 0n) {
      g = g === 0n ? bigintAbs(v) : bigintGcd(g, bigintAbs(v));
    }
  }
  if (g <= 1n) {
    return { coeffs: new Map(lin.coeffs), constant: lin.constant };
  }
  const coeffs = new Map();
  for (const [k, v] of lin.coeffs.entries()) {
    coeffs.set(k, v / g);
  }
  return { coeffs, constant: floorDivBigInt(lin.constant, g) };
}

function inequalityKey(lin) {
  const entries = [...lin.coeffs.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return entries.map(([k, v]) => `${v}*${k}`).join('+') + `|${lin.constant}`;
}

/**
 * Decide whether a conjunction of integer linear inequalities `L_i >= 0` is SAT over Z.
 * Uses exact BigInt Fourier-Motzkin + GCD integer floor tightening + dark-shadow residue splitting.
 */
function isIntegerSystemSat(rawConstraints, depth = 0) {
  if (depth > 48) {
    throw new Error('Omega elimination exceeded maximum recursion depth');
  }
  const dedup = new Map();
  const varSet = new Set();

  for (const raw of rawConstraints) {
    const ineq = tightenInequality(raw);
    if (ineq.coeffs.size === 0) {
      if (ineq.constant < 0n) return false; // Contradiction `c >= 0` with `c < 0`
      continue;
    }
    for (const k of ineq.coeffs.keys()) varSet.add(k);
    dedup.set(inequalityKey(ineq), ineq);
  }

  if (dedup.size === 0 || varSet.size === 0) {
    return true;
  }

  const constraints = [...dedup.values()];

  // Choose elimination variable minimizing |pos| * |neg| blowup
  let chosenVar = null;
  let bestScore = Infinity;
  for (const v of varSet) {
    let pos = 0;
    let neg = 0;
    let maxCoeff = 1n;
    for (const c of constraints) {
      const a = c.coeffs.get(v) || 0n;
      if (a > 0n) {
        pos++;
        if (a > maxCoeff) maxCoeff = a;
      } else if (a < 0n) {
        neg++;
        if (-a > maxCoeff) maxCoeff = -a;
      }
    }
    const score = pos * neg + (maxCoeff > 1n ? 5 : 0);
    if (score < bestScore) {
      bestScore = score;
      chosenVar = v;
    }
  }

  const lower = []; // a * v + rest >= 0 (a > 0) => a * v >= -rest
  const upper = []; // -b * v + rest >= 0 (b > 0) => b * v <= rest
  const independent = [];

  for (const c of constraints) {
    const a = c.coeffs.get(chosenVar) || 0n;
    if (a === 0n) {
      independent.push(c);
    } else {
      const restCoeffs = new Map(c.coeffs);
      restCoeffs.delete(chosenVar);
      const rest = { coeffs: restCoeffs, constant: c.constant };
      if (a > 0n) {
        lower.push({ coeff: a, rest });
      } else {
        upper.push({ coeff: -a, rest });
      }
    }
  }

  // Unbounded on one side => trivially satisfiable for chosenVar
  if (lower.length === 0 || upper.length === 0) {
    return isIntegerSystemSat(independent, depth + 1);
  }

  // Check if all upper or all lower coefficients are 1 (exact real-to-integer equivalence!)
  const allLowerUnit = lower.every((l) => l.coeff === 1n);
  const allUpperUnit = upper.every((u) => u.coeff === 1n);

  const realShadow = [...independent];
  for (const l of lower) {
    for (const u of upper) {
      // l: a*v + R_l >= 0  (u.coeff * a * v >= -u.coeff * R_l)
      // u: -b*v + R_u >= 0 (l.coeff * b * v <=  l.coeff * R_u)
      // Combined: a * R_u + b * R_l >= 0
      const combined = addLinear(scaleLinear(u.rest, l.coeff), l.rest, u.coeff);
      realShadow.push(combined);
    }
  }

  if (allLowerUnit || allUpperUnit) {
    return isIntegerSystemSat(realShadow, depth + 1);
  }

  // General non-unit coefficients: first check real shadow; if UNSAT, integer is UNSAT.
  if (!isIntegerSystemSat(realShadow, depth + 1)) {
    return false;
  }

  // Check dark shadow: `a * R_u + b * R_l - (a - 1)(b - 1) >= 0`
  const darkShadow = [...independent];
  for (const l of lower) {
    for (const u of upper) {
      const combined = addLinear(scaleLinear(u.rest, l.coeff), l.rest, u.coeff);
      const gap = (l.coeff - 1n) * (u.coeff - 1n);
      darkShadow.push({ coeffs: combined.coeffs, constant: combined.constant - gap });
    }
  }
  if (isIntegerSystemSat(darkShadow, depth + 1)) {
    return true;
  }

  // Exact Omega splinter test over finite residue classes `a * v + R_l = r` for `0 <= r <= a - 2`
  // pick side with smaller max coefficient
  const maxL = lower.reduce((m, l) => (l.coeff > m ? l.coeff : m), 1n);
  const maxU = upper.reduce((m, u) => (u.coeff > m ? u.coeff : m), 1n);
  if (maxL <= maxU) {
    for (const l of lower) {
      if (l.coeff <= 1n) continue;
      for (let r = 0n; r <= l.coeff - 2n; r++) {
        // Enforce equality `a * v + R_l - r = 0` <=> `a*v + R_l - r >= 0` and `-a*v - R_l + r >= 0`
        const eqPos = { coeffs: new Map(l.rest.coeffs), constant: l.rest.constant - r };
        eqPos.coeffs.set(chosenVar, l.coeff);
        const eqNeg = scaleLinear(eqPos, -1n);
        if (isIntegerSystemSat([...constraints, eqPos, eqNeg], depth + 1)) {
          return true;
        }
      }
    }
  } else {
    for (const u of upper) {
      if (u.coeff <= 1n) continue;
      for (let r = 0n; r <= u.coeff - 2n; r++) {
        const eqPos = { coeffs: new Map(u.rest.coeffs), constant: u.rest.constant - r };
        eqPos.coeffs.set(chosenVar, -u.coeff);
        const eqNeg = scaleLinear(eqPos, -1n);
        if (isIntegerSystemSat([...constraints, eqPos, eqNeg], depth + 1)) {
          return true;
        }
      }
    }
  }

  return false;
}

/**
 * Lower a Lean 4 Nat expression into disjunctive linear worlds over Z,
 * splitting every truncated Nat subtraction `A - B` into:
 *   World 1 (`A >= B`): `t = A - B`, `A - B >= 0`
 *   World 2 (`A <  B`): `t = 0`,     `B - A - 1 >= 0`
 * Also expands previously defined closed `Nat` constants and inlines parameterized defs.
 */
function linearizeNatExpr(expr, env, fnEnv, varSet, state = { auxId: 0 }) {
  switch (expr.kind) {
    case 'NatLit':
      return [{ lin: makeLinearConst(expr.value), constraints: [] }];
    case 'Var': {
      if (varSet.has(expr.name)) {
        return [{ lin: makeLinearVar(expr.name), constraints: [] }];
      }
      const shortName = expr.name.includes('.') ? expr.name.split('.').pop() : expr.name;
      if (env.has(expr.name)) {
        return [{ lin: makeLinearConst(env.get(expr.name)), constraints: [] }];
      }
      if (env.has(shortName)) {
        return [{ lin: makeLinearConst(env.get(shortName)), constraints: [] }];
      }
      throw new ReferenceError(`Unknown identifier '${expr.name}' in omega linearizer`);
    }
    case 'Call': {
      const fnDef =
        fnEnv.get(expr.callee) ||
        fnEnv.get(expr.callee.includes('.') ? expr.callee.split('.').pop() : expr.callee);
      if (!fnDef) throw new ReferenceError(`Unknown function '${expr.callee}' in omega`);
      // Substitute arguments into function body AST
      const substMap = new Map();
      for (let i = 0; i < fnDef.params.length; i++) {
        substMap.set(fnDef.params[i].name, expr.args[i]);
      }
      const substAst = (node) => {
        if (node.kind === 'NatLit') return node;
        if (node.kind === 'Var') return substMap.get(node.name) || node;
        if (node.kind === 'BinOp') {
          return { kind: 'BinOp', op: node.op, left: substAst(node.left), right: substAst(node.right) };
        }
        if (node.kind === 'Call') {
          return { kind: 'Call', callee: node.callee, args: node.args.map(substAst) };
        }
        return node;
      };
      return linearizeNatExpr(substAst(fnDef.body), env, fnEnv, varSet, state);
    }
    case 'BinOp': {
      const leftWorlds = linearizeNatExpr(expr.left, env, fnEnv, varSet, state);
      const rightWorlds = linearizeNatExpr(expr.right, env, fnEnv, varSet, state);
      const out = [];
      for (const lw of leftWorlds) {
        for (const rw of rightWorlds) {
          const baseConstraints = [...lw.constraints, ...rw.constraints];
          if (expr.op === '+') {
            out.push({
              lin: addLinear(lw.lin, rw.lin, 1n),
              constraints: baseConstraints,
            });
          } else if (expr.op === '-') {
            // Exact Lean 4 Nat truncated subtraction split!
            // Branch 1: lw.lin - rw.lin >= 0  ==> result is lw.lin - rw.lin
            const diff = addLinear(lw.lin, rw.lin, -1n);
            out.push({
              lin: diff,
              constraints: [...baseConstraints, diff],
            });
            // Branch 2: rw.lin - lw.lin - 1 >= 0 ==> result is 0
            const ltZero = addLinear(rw.lin, lw.lin, -1n);
            out.push({
              lin: makeLinearConst(0n),
              constraints: [
                ...baseConstraints,
                { coeffs: ltZero.coeffs, constant: ltZero.constant - 1n },
              ],
            });
          } else if (expr.op === '*') {
            if (lw.lin.coeffs.size === 0) {
              out.push({
                lin: scaleLinear(rw.lin, lw.lin.constant),
                constraints: baseConstraints,
              });
            } else if (rw.lin.coeffs.size === 0) {
              out.push({
                lin: scaleLinear(lw.lin, rw.lin.constant),
                constraints: baseConstraints,
              });
            } else {
              throw new Error('Non-linear variable multiplication is outside Presburger `omega` fragment');
            }
          } else if (expr.op === '/' && rw.lin.coeffs.size === 0 && lw.lin.coeffs.size === 0) {
            const d = rw.lin.constant;
            out.push({
              lin: makeLinearConst(d === 0n ? 0n : lw.lin.constant / d),
              constraints: baseConstraints,
            });
          } else {
            throw new Error(`Operator '${expr.op}' on free variables is outside linear omega fragment`);
          }
        }
      }
      return out;
    }
    default:
      throw new Error(`Unsupported AST node '${expr.kind}' in omega`);
  }
}

function relationToPositiveConstraints(op, lhsLin, rhsLin) {
  // Returns conjunction of `L >= 0` inequalities encoding `lhs op rhs`
  const lMinusR = addLinear(lhsLin, rhsLin, -1n);
  const rMinusL = addLinear(rhsLin, lhsLin, -1n);
  switch (op) {
    case '=':
      return [lMinusR, rMinusL];
    case '≤':
      return [rMinusL];
    case '<':
      return [{ coeffs: rMinusL.coeffs, constant: rMinusL.constant - 1n }];
    case '≥':
      return [lMinusR];
    case '>':
      return [{ coeffs: lMinusR.coeffs, constant: lMinusR.constant - 1n }];
    default:
      throw new Error(`Unsupported relation '${op}' in omega hypothesis`);
  }
}

function relationToRefutationDisjuncts(op, lhsLin, rhsLin) {
  // Returns disjunctive list of single inequalities encoding `NOT (lhs op rhs)`:
  // To prove `lhs op rhs`, EVERY disjunct combined with hypotheses must be UNSAT.
  const lMinusR = addLinear(lhsLin, rhsLin, -1n);
  const rMinusL = addLinear(rhsLin, lhsLin, -1n);
  switch (op) {
    case '=':
      // !(L = R) <=> (L - R - 1 >= 0) OR (R - L - 1 >= 0)
      return [
        { coeffs: lMinusR.coeffs, constant: lMinusR.constant - 1n },
        { coeffs: rMinusL.coeffs, constant: rMinusL.constant - 1n },
      ];
    case '≤':
      // !(L <= R) <=> L - R - 1 >= 0
      return [{ coeffs: lMinusR.coeffs, constant: lMinusR.constant - 1n }];
    case '<':
      // !(L < R) <=> L - R >= 0
      return [lMinusR];
    case '≥':
      // !(L >= R) <=> R - L - 1 >= 0
      return [{ coeffs: rMinusL.coeffs, constant: rMinusL.constant - 1n }];
    case '>':
      // !(L > R) <=> R - L >= 0
      return [rMinusL];
    case '≠':
      // !(L != R) <=> L = R (single conjunctive branch, handled specially)
      return [{ conjunction: [lMinusR, rMinusL] }];
    default:
      throw new Error(`Unsupported goal relation '${op}' in omega`);
  }
}

/**
 * Prove a linear `Nat` / `Int` theorem obligation using `by omega`.
 */
export function dischargeByOmega(thm, env, fnEnv) {
  const varSet = new Set(thm.vars.map((v) => v.name));
  const natBounds = [];
  for (const v of thm.vars) {
    if (v.type === 'Nat') {
      // Every Nat variable satisfies `v >= 0`
      natBounds.push(makeLinearVar(v.name));
    }
  }

  const state = { auxId: 0 };
  // Build disjunctive world combinations across all hypotheses
  let hypWorlds = [natBounds];
  for (const hyp of thm.hypotheses) {
    const rel = hyp.prop;
    const lwList = linearizeNatExpr(rel.lhs, env, fnEnv, varSet, state);
    const rwList = linearizeNatExpr(rel.rhs, env, fnEnv, varSet, state);
    const nextWorlds = [];
    for (const hw of hypWorlds) {
      for (const lw of lwList) {
        for (const rw of rwList) {
          const relIneqs = relationToPositiveConstraints(rel.op, lw.lin, rw.lin);
          nextWorlds.push([...hw, ...lw.constraints, ...rw.constraints, ...relIneqs]);
        }
      }
    }
    hypWorlds = nextWorlds;
  }

  const goals = thm.goal.kind === 'And' ? thm.goal.conjuncts : [thm.goal];
  let checkedRefutations = 0;

  for (const goalRel of goals) {
    const goalLhsWorlds = linearizeNatExpr(goalRel.lhs, env, fnEnv, varSet, state);
    const goalRhsWorlds = linearizeNatExpr(goalRel.rhs, env, fnEnv, varSet, state);

    for (const hw of hypWorlds) {
      for (const gl of goalLhsWorlds) {
        for (const gr of goalRhsWorlds) {
          const worldConstraints = [...hw, ...gl.constraints, ...gr.constraints];
          // Quick check: if this truncated-subtraction world itself contradicts hypotheses, skip early
          if (!isIntegerSystemSat(worldConstraints)) {
            checkedRefutations++;
            continue;
          }
          const refutations = relationToRefutationDisjuncts(goalRel.op, gl.lin, gr.lin);
          for (const ref of refutations) {
            checkedRefutations++;
            const query = ref.conjunction
              ? [...worldConstraints, ...ref.conjunction]
              : [...worldConstraints, ref];
            if (isIntegerSystemSat(query)) {
              return {
                proved: false,
                tactic: 'omega',
                checkedRefutations,
                reason: `Counterexample exists in Presburger arithmetic for theorem '${thm.name}'`,
              };
            }
          }
        }
      }
    }
  }

  return {
    proved: true,
    tactic: 'omega',
    checkedRefutations,
    method: 'EXACT_BIGINT_PRESBURGER_FOURIER_MOTZKIN_NAT_SPLIT',
  };
}

/**
 * Discharge a theorem using `by rfl` (definitional BigInt equality).
 */
export function dischargeByRfl(thm, env, fnEnv) {
  if (thm.goal.kind !== 'Rel' || thm.goal.op !== '=') {
    return {
      proved: false,
      tactic: 'rfl',
      reason: `by rfl requires an equality goal '=', found '${thm.goal.op || thm.goal.kind}'`,
    };
  }
  if (thm.vars.length > 0) {
    // Check syntactic / additive-multiplicative identity when free variables have no hypotheses needed
    // (Note: in Lean 4, `x + 0 = x` is rfl, whereas `0 + x = x` or `fee + (gross - fee) = gross` is NOT rfl!)
    if (thm.hypotheses.length > 0) {
      return {
        proved: false,
        tactic: 'rfl',
        reason: `by rfl cannot use propositional hypotheses in '${thm.name}'`,
      };
    }
    const astEqual = JSON.stringify(thm.goal.lhs) === JSON.stringify(thm.goal.rhs);
    return {
      proved: astEqual,
      tactic: 'rfl',
      reason: astEqual ? undefined : `Free-variable terms are not definitionally identical in '${thm.name}'`,
    };
  }

  const lhsVal = evalNatExpr(thm.goal.lhs, env, fnEnv);
  const rhsVal = evalNatExpr(thm.goal.rhs, env, fnEnv);
  const proved = lhsVal === rhsVal;
  return {
    proved,
    tactic: 'rfl',
    lhsValue: lhsVal.toString(),
    rhsValue: rhsVal.toString(),
    reason: proved
      ? undefined
      : `Definitional mismatch in '${thm.name}': ${lhsVal.toString()} !== ${rhsVal.toString()}`,
  };
}

/**
 * Verify an arbitrary Lean 4 specification string end-to-end.
 */
export function verifyLean4Source(source, { sourceLabel = '<inline>' } = {}) {
  let parsed;
  try {
    parsed = parseLean4(source);
  } catch (err) {
    return {
      ok: false,
      sourceLabel,
      escapeCount: err.escapes ? err.escapes.length : 0,
      error: err.message,
      errorCode: err.code || 'PARSE_ERROR',
      definitions: {},
      theorems: [],
    };
  }

  const env = new Map();
  const fnEnv = new Map();
  const definitions = {};
  const theorems = [];
  let allProved = true;

  for (const decl of parsed.declarations) {
    const qualified = decl.namespace ? `${decl.namespace}.${decl.name}` : decl.name;
    if (decl.kind === 'Def') {
      if (decl.params.length === 0) {
        const val = evalNatExpr(decl.body, env, fnEnv);
        env.set(decl.name, val);
        env.set(qualified, val);
        definitions[decl.name] = val.toString();
      } else {
        fnEnv.set(decl.name, decl);
        fnEnv.set(qualified, decl);
        definitions[decl.name] = `<fn(${decl.params.map((p) => p.name).join(', ')})>`;
      }
    } else if (decl.kind === 'Theorem') {
      let result;
      if (decl.tactic === 'rfl' || decl.tactic === 'decide') {
        result = dischargeByRfl(decl, env, fnEnv);
      } else if (decl.tactic === 'omega') {
        result = dischargeByOmega(decl, env, fnEnv);
      } else {
        result = { proved: false, tactic: decl.tactic, reason: `Unsupported tactic '${decl.tactic}'` };
      }

      if (!result.proved) allProved = false;
      theorems.push({
        name: decl.name,
        qualifiedName: qualified,
        tactic: decl.tactic,
        ...result,
      });
    }
  }

  return {
    ok: allProved && parsed.escapeCount === 0,
    sourceLabel,
    escapeCount: parsed.escapeCount,
    zeroSorryAdmitAxiom: parsed.escapeCount === 0,
    definitionCount: Object.keys(definitions).length,
    theoremCount: theorems.length,
    provedCount: theorems.filter((t) => t.proved).length,
    definitions,
    theorems,
  };
}

/**
 * Read (read-only) and formally verify ProvadiaDynastySeal221.lean.
 */
export function verifyDynastySeal221(leanFilePath = DEFAULT_DYNASTY_SEAL_PATH) {
  const source = fs.readFileSync(leanFilePath, 'utf8');
  return verifyLean4Source(source, { sourceLabel: leanFilePath });
}
