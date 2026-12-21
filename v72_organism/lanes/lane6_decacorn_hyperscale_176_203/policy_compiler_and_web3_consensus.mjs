// A PROVADIA Production.
/**
 * Lane 6 ($1B-$100B Decacorn, Mega & Hyperscale Suites #176-#203)
 * Policy Bytecode Compiler/VM & Hyperscale Web3 BFT Consensus Engine:
 *  1. Deterministic Policy Rule DSL Lexer, Shunting-Yard AST Parser,
 *     Stack-Bytecode Compiler & Fuel-Metered Bounded Register VM
 *  2. SHA-256 Virtual-Node Consistent-Hash Ring, 3f+1 BFT Quorum Intersection Verifier,
 *     Vector-Clock Causal Ordering Engine & Exact BigInt Token-Bucket / Staking Slasher
 */

import crypto from 'node:crypto';

const BUILTIN_FUNCTIONS = Object.freeze({
  abs: { arity: 1, opcode: 'BUILTIN_ABS' },
  min: { arity: 2, opcode: 'BUILTIN_MIN' },
  max: { arity: 2, opcode: 'BUILTIN_MAX' },
  clamp: { arity: 3, opcode: 'BUILTIN_CLAMP' },
});

const OPERATOR_TABLE = Object.freeze({
  'u-': { prec: 8, assoc: 'R', arity: 1, opcode: 'NEG' },
  '!': { prec: 8, assoc: 'R', arity: 1, opcode: 'NOT' },
  '*': { prec: 7, assoc: 'L', arity: 2, opcode: 'MUL' },
  '/': { prec: 7, assoc: 'L', arity: 2, opcode: 'DIV' },
  '%': { prec: 7, assoc: 'L', arity: 2, opcode: 'MOD' },
  '+': { prec: 6, assoc: 'L', arity: 2, opcode: 'ADD' },
  '-': { prec: 6, assoc: 'L', arity: 2, opcode: 'SUB' },
  '&': { prec: 5, assoc: 'L', arity: 2, opcode: 'BIT_AND' },
  '^': { prec: 5, assoc: 'L', arity: 2, opcode: 'BIT_XOR' },
  '|': { prec: 5, assoc: 'L', arity: 2, opcode: 'BIT_OR' },
  '<': { prec: 4, assoc: 'L', arity: 2, opcode: 'CMP_LT' },
  '<=': { prec: 4, assoc: 'L', arity: 2, opcode: 'CMP_LE' },
  '>': { prec: 4, assoc: 'L', arity: 2, opcode: 'CMP_GT' },
  '>=': { prec: 4, assoc: 'L', arity: 2, opcode: 'CMP_GE' },
  '==': { prec: 3, assoc: 'L', arity: 2, opcode: 'CMP_EQ' },
  '!=': { prec: 3, assoc: 'L', arity: 2, opcode: 'CMP_NE' },
  '&&': { prec: 2, assoc: 'L', arity: 2, opcode: 'LOGIC_AND' },
  '||': { prec: 1, assoc: 'L', arity: 2, opcode: 'LOGIC_OR' },
});

const OPCODE_GAS = Object.freeze({
  LOAD_CONST: 2,
  LOAD_REG: 3,
  STORE_REG: 3,
  ADD: 4,
  SUB: 4,
  MUL: 5,
  DIV: 8,
  MOD: 8,
  BIT_AND: 3,
  BIT_OR: 3,
  BIT_XOR: 3,
  NEG: 2,
  NOT: 2,
  CMP_EQ: 3,
  CMP_NE: 3,
  CMP_LT: 3,
  CMP_LE: 3,
  CMP_GT: 3,
  CMP_GE: 3,
  LOGIC_AND: 3,
  LOGIC_OR: 3,
  BUILTIN_ABS: 5,
  BUILTIN_MIN: 6,
  BUILTIN_MAX: 6,
  BUILTIN_CLAMP: 7,
  HALT: 1,
});

/**
 * Deterministic Policy Rule DSL Lexer.
 */
export function tokenizePolicyDSL(source) {
  if (typeof source !== 'string' || source.trim().length === 0) {
    throw new Error('tokenizePolicyDSL: policy expression must be a non-empty string');
  }

  const tokens = [];
  const len = source.length;
  let i = 0;

  while (i < len) {
    const ch = source[i];
    if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') {
      i++;
      continue;
    }

    if (ch === '(') {
      tokens.push({ type: 'LPAREN', value: '(', pos: i++ });
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'RPAREN', value: ')', pos: i++ });
      continue;
    }
    if (ch === ',') {
      tokens.push({ type: 'COMMA', value: ',', pos: i++ });
      continue;
    }

    const two = source.slice(i, i + 2);
    if (two === '&&' || two === '||' || two === '==' || two === '!=' || two === '<=' || two === '>=') {
      tokens.push({ type: 'OP', value: two, pos: i });
      i += 2;
      continue;
    }

    if ('+-*/%&|^<>!'.includes(ch)) {
      const prev = tokens[tokens.length - 1];
      const expectsOperand =
        !prev || prev.type === 'LPAREN' || prev.type === 'COMMA' || prev.type === 'OP';
      if (ch === '-' && expectsOperand) {
        tokens.push({ type: 'OP', value: 'u-', pos: i++ });
      } else if (ch === '+' && expectsOperand) {
        i++; // unary plus no-op
      } else {
        tokens.push({ type: 'OP', value: ch, pos: i++ });
      }
      continue;
    }

    if (ch >= '0' && ch <= '9') {
      const start = i;
      if (ch === '0' && (source[i + 1] === 'x' || source[i + 1] === 'X')) {
        i += 2;
        while (i < len && /[0-9a-fA-F]/.test(source[i])) i++;
      } else {
        while (i < len && source[i] >= '0' && source[i] <= '9') i++;
      }
      const literal = source.slice(start, i);
      tokens.push({ type: 'NUMBER', value: BigInt(literal), raw: literal, pos: start });
      continue;
    }

    if ((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || ch === '_') {
      const start = i;
      while (
        i < len &&
        ((source[i] >= 'a' && source[i] <= 'z') ||
          (source[i] >= 'A' && source[i] <= 'Z') ||
          (source[i] >= '0' && source[i] <= '9') ||
          source[i] === '_')
      ) {
        i++;
      }
      const ident = source.slice(start, i);
      if (ident === 'true') {
        tokens.push({ type: 'NUMBER', value: 1n, raw: 'true', pos: start });
      } else if (ident === 'false') {
        tokens.push({ type: 'NUMBER', value: 0n, raw: 'false', pos: start });
      } else if (Object.hasOwn(BUILTIN_FUNCTIONS, ident) && source[i] === '(') {
        tokens.push({ type: 'FUNC', value: ident, pos: start });
      } else {
        tokens.push({ type: 'IDENT', value: ident, pos: start });
      }
      continue;
    }

    throw new Error(`tokenizePolicyDSL: unexpected character '${ch}' at position ${i}`);
  }

  return tokens;
}

/**
 * Shunting-Yard AST Parser producing a typed deterministic Abstract Syntax Tree.
 */
export function parsePolicyAST(tokensOrSource) {
  const tokens =
    typeof tokensOrSource === 'string' ? tokenizePolicyDSL(tokensOrSource) : tokensOrSource;
  if (!Array.isArray(tokens) || tokens.length === 0) {
    throw new Error('parsePolicyAST: empty token stream');
  }

  const nodeStack = [];
  const opStack = [];

  function applyTopOperator() {
    const entry = opStack.pop();
    if (!entry || entry.kind !== 'OP') {
      throw new Error('parsePolicyAST: malformed operator stack');
    }
    const spec = OPERATOR_TABLE[entry.op];
    if (spec.arity === 1) {
      if (nodeStack.length < 1) {
        throw new Error(`parsePolicyAST: missing operand for unary operator '${entry.op}'`);
      }
      const operand = nodeStack.pop();
      nodeStack.push({ type: 'UnaryOp', op: entry.op, operand });
    } else {
      if (nodeStack.length < 2) {
        throw new Error(`parsePolicyAST: missing operands for binary operator '${entry.op}'`);
      }
      const right = nodeStack.pop();
      const left = nodeStack.pop();
      nodeStack.push({ type: 'BinaryOp', op: entry.op, left, right });
    }
  }

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];

    if (tok.type === 'NUMBER') {
      nodeStack.push({ type: 'Literal', value: tok.value });
      continue;
    }

    if (tok.type === 'IDENT') {
      nodeStack.push({ type: 'Identifier', name: tok.value });
      continue;
    }

    if (tok.type === 'FUNC') {
      opStack.push({ kind: 'FUNC', name: tok.value, pos: tok.pos });
      continue;
    }

    if (tok.type === 'LPAREN') {
      const top = opStack[opStack.length - 1];
      const isFuncCall = Boolean(top && top.kind === 'FUNC');
      opStack.push({ kind: 'LPAREN', isFuncCall, argCount: 1, pos: tok.pos });
      continue;
    }

    if (tok.type === 'COMMA') {
      while (opStack.length > 0 && opStack[opStack.length - 1].kind !== 'LPAREN') {
        applyTopOperator();
      }
      const lparen = opStack[opStack.length - 1];
      if (!lparen || !lparen.isFuncCall) {
        throw new Error(`parsePolicyAST: unexpected comma at position ${tok.pos}`);
      }
      lparen.argCount++;
      continue;
    }

    if (tok.type === 'RPAREN') {
      while (opStack.length > 0 && opStack[opStack.length - 1].kind !== 'LPAREN') {
        applyTopOperator();
      }
      if (opStack.length === 0) {
        throw new Error(`parsePolicyAST: unmatched ')' at position ${tok.pos}`);
      }
      const lparen = opStack.pop();

      if (lparen.isFuncCall) {
        const fn = opStack.pop();
        const spec = BUILTIN_FUNCTIONS[fn.name];
        if (lparen.argCount !== spec.arity) {
          throw new Error(
            `parsePolicyAST: function '${fn.name}' expects ${spec.arity} args, got ${lparen.argCount}`
          );
        }
        if (nodeStack.length < spec.arity) {
          throw new Error(`parsePolicyAST: insufficient arguments on stack for '${fn.name}'`);
        }
        const args = new Array(spec.arity);
        for (let k = spec.arity - 1; k >= 0; k--) {
          args[k] = nodeStack.pop();
        }
        nodeStack.push({ type: 'Call', name: fn.name, args });
      }
      continue;
    }

    if (tok.type === 'OP') {
      const spec1 = OPERATOR_TABLE[tok.value];
      if (!spec1) {
        throw new Error(`parsePolicyAST: unknown operator '${tok.value}'`);
      }
      while (opStack.length > 0 && opStack[opStack.length - 1].kind === 'OP') {
        const topOp = opStack[opStack.length - 1].op;
        const spec2 = OPERATOR_TABLE[topOp];
        if (spec2.prec > spec1.prec || (spec2.prec === spec1.prec && spec1.assoc === 'L')) {
          applyTopOperator();
        } else {
          break;
        }
      }
      opStack.push({ kind: 'OP', op: tok.value, pos: tok.pos });
      continue;
    }

    throw new Error(`parsePolicyAST: unhandled token type '${tok.type}'`);
  }

  while (opStack.length > 0) {
    const top = opStack[opStack.length - 1];
    if (top.kind === 'LPAREN' || top.kind === 'FUNC') {
      throw new Error(`parsePolicyAST: unclosed '(' at position ${top.pos}`);
    }
    applyTopOperator();
  }

  if (nodeStack.length !== 1) {
    throw new Error(`parsePolicyAST: invalid expression (residual AST stack size ${nodeStack.length})`);
  }

  return nodeStack[0];
}

/**
 * Stack-Bytecode & Bounded Register Map Compiler.
 * Compiles AST or DSL source into content-addressed deterministic bytecode.
 */
export function compilePolicyBytecode(astOrSource, options = {}) {
  const maxInputRegisters = options.maxInputRegisters ?? 28;
  const resultRegister = maxInputRegisters; // Dedicated accumulator output register

  const ast = typeof astOrSource === 'string' ? parsePolicyAST(astOrSource) : astOrSource;
  const constants = [];
  const constIndexByStr = new Map();
  const registerMap = new Map();
  const instructions = [];

  function internConst(valBig) {
    const key = valBig.toString();
    if (constIndexByStr.has(key)) return constIndexByStr.get(key);
    const idx = constants.length;
    constants.push(valBig);
    constIndexByStr.set(key, idx);
    return idx;
  }

  function bindRegister(ident) {
    if (registerMap.has(ident)) return registerMap.get(ident);
    const idx = registerMap.size;
    if (idx >= maxInputRegisters) {
      throw new Error(
        `compilePolicyBytecode: register file overflow (max ${maxInputRegisters} input registers)`
      );
    }
    registerMap.set(ident, idx);
    return idx;
  }

  function emitNode(node) {
    switch (node.type) {
      case 'Literal': {
        const cIdx = internConst(node.value);
        instructions.push({ op: 'LOAD_CONST', arg: cIdx });
        return;
      }
      case 'Identifier': {
        const rIdx = bindRegister(node.name);
        instructions.push({ op: 'LOAD_REG', arg: rIdx, ident: node.name });
        return;
      }
      case 'UnaryOp': {
        emitNode(node.operand);
        instructions.push({ op: OPERATOR_TABLE[node.op].opcode });
        return;
      }
      case 'BinaryOp': {
        emitNode(node.left);
        emitNode(node.right);
        instructions.push({ op: OPERATOR_TABLE[node.op].opcode });
        return;
      }
      case 'Call': {
        for (let i = 0; i < node.args.length; i++) {
          emitNode(node.args[i]);
        }
        instructions.push({ op: BUILTIN_FUNCTIONS[node.name].opcode });
        return;
      }
      default:
        throw new Error(`compilePolicyBytecode: unknown AST node '${node.type}'`);
    }
  }

  emitNode(ast);
  instructions.push({ op: 'STORE_REG', arg: resultRegister });
  instructions.push({ op: 'LOAD_REG', arg: resultRegister });
  instructions.push({ op: 'HALT' });

  const canonicalSerialization = JSON.stringify({
    constants: constants.map((c) => c.toString()),
    registers: [...registerMap.entries()],
    instructions: instructions.map((ins) => (ins.arg !== undefined ? [ins.op, ins.arg] : [ins.op])),
  });
  const bytecodeHash = crypto.createHash('sha256').update(canonicalSerialization).digest('hex');

  const registerSymbols = Object.fromEntries(registerMap.entries());
  return {
    instructions,
    constants,
    registerSymbols,
    inputRegisterCount: registerMap.size,
    totalRegisters: maxInputRegisters + 4,
    resultRegister,
    bytecodeHash,
  };
}

function toVmBigInt(val, name) {
  if (typeof val === 'bigint') return val;
  if (typeof val === 'boolean') return val ? 1n : 0n;
  if (typeof val === 'number' && Number.isFinite(val)) return BigInt(Math.trunc(val));
  if (typeof val === 'string' && /^-?\d+$/.test(val.trim())) return BigInt(val.trim());
  throw new Error(`executePolicyVM: variable '${name}' cannot be converted to exact BigInt`);
}

/**
 * Bounded Register & Stack Virtual Machine with strict deterministic Fuel/Gas Metering.
 */
export function executePolicyVM(program, context = {}, options = {}) {
  const gasLimit = options.gasLimit ?? 10_000;
  const maxStackDepth = options.maxStackDepth ?? 64;
  const totalRegisters = program.totalRegisters ?? 32;

  const registers = new Array(totalRegisters).fill(0n);
  for (const [ident, regIdx] of Object.entries(program.registerSymbols)) {
    if (!Object.hasOwn(context, ident)) {
      throw new Error(`executePolicyVM: unbound register symbol '${ident}'`);
    }
    registers[regIdx] = toVmBigInt(context[ident], ident);
  }

  const stack = [];
  let gasUsed = 0;
  let steps = 0;
  let peakStackDepth = 0;

  function pushStack(val) {
    if (stack.length >= maxStackDepth) {
      const err = new Error(`VM_STACK_OVERFLOW: operand stack exceeded ${maxStackDepth}`);
      err.code = 'VM_STACK_OVERFLOW';
      throw err;
    }
    stack.push(val);
    if (stack.length > peakStackDepth) peakStackDepth = stack.length;
  }

  function popStack() {
    if (stack.length === 0) {
      const err = new Error('VM_STACK_UNDERFLOW: attempted pop on empty stack');
      err.code = 'VM_STACK_UNDERFLOW';
      throw err;
    }
    return stack.pop();
  }

  const code = program.instructions;
  for (let pc = 0; pc < code.length; pc++) {
    const ins = code[pc];
    const cost = OPCODE_GAS[ins.op] ?? 3;
    gasUsed += cost;
    steps++;

    if (gasUsed > gasLimit) {
      const err = new Error(`VM_OUT_OF_GAS: consumed ${gasUsed} > limit ${gasLimit}`);
      err.code = 'VM_OUT_OF_GAS';
      throw err;
    }

    switch (ins.op) {
      case 'LOAD_CONST':
        pushStack(program.constants[ins.arg]);
        break;
      case 'LOAD_REG':
        pushStack(registers[ins.arg]);
        break;
      case 'STORE_REG': {
        const val = popStack();
        registers[ins.arg] = val;
        break;
      }
      case 'NEG':
        pushStack(-popStack());
        break;
      case 'NOT':
        pushStack(popStack() === 0n ? 1n : 0n);
        break;
      case 'ADD': {
        const b = popStack();
        const a = popStack();
        pushStack(a + b);
        break;
      }
      case 'SUB': {
        const b = popStack();
        const a = popStack();
        pushStack(a - b);
        break;
      }
      case 'MUL': {
        const b = popStack();
        const a = popStack();
        pushStack(a * b);
        break;
      }
      case 'DIV': {
        const b = popStack();
        const a = popStack();
        if (b === 0n) {
          const err = new Error('VM_DIV_BY_ZERO: division by zero in policy VM');
          err.code = 'VM_DIV_BY_ZERO';
          throw err;
        }
        pushStack(a / b);
        break;
      }
      case 'MOD': {
        const b = popStack();
        const a = popStack();
        if (b === 0n) {
          const err = new Error('VM_DIV_BY_ZERO: modulo by zero in policy VM');
          err.code = 'VM_DIV_BY_ZERO';
          throw err;
        }
        pushStack(a % b);
        break;
      }
      case 'BIT_AND': {
        const b = popStack();
        const a = popStack();
        pushStack(a & b);
        break;
      }
      case 'BIT_OR': {
        const b = popStack();
        const a = popStack();
        pushStack(a | b);
        break;
      }
      case 'BIT_XOR': {
        const b = popStack();
        const a = popStack();
        pushStack(a ^ b);
        break;
      }
      case 'CMP_EQ': {
        const b = popStack();
        const a = popStack();
        pushStack(a === b ? 1n : 0n);
        break;
      }
      case 'CMP_NE': {
        const b = popStack();
        const a = popStack();
        pushStack(a !== b ? 1n : 0n);
        break;
      }
      case 'CMP_LT': {
        const b = popStack();
        const a = popStack();
        pushStack(a < b ? 1n : 0n);
        break;
      }
      case 'CMP_LE': {
        const b = popStack();
        const a = popStack();
        pushStack(a <= b ? 1n : 0n);
        break;
      }
      case 'CMP_GT': {
        const b = popStack();
        const a = popStack();
        pushStack(a > b ? 1n : 0n);
        break;
      }
      case 'CMP_GE': {
        const b = popStack();
        const a = popStack();
        pushStack(a >= b ? 1n : 0n);
        break;
      }
      case 'LOGIC_AND': {
        const b = popStack();
        const a = popStack();
        pushStack(a !== 0n && b !== 0n ? 1n : 0n);
        break;
      }
      case 'LOGIC_OR': {
        const b = popStack();
        const a = popStack();
        pushStack(a !== 0n || b !== 0n ? 1n : 0n);
        break;
      }
      case 'BUILTIN_ABS': {
        const x = popStack();
        pushStack(x < 0n ? -x : x);
        break;
      }
      case 'BUILTIN_MIN': {
        const b = popStack();
        const a = popStack();
        pushStack(a <= b ? a : b);
        break;
      }
      case 'BUILTIN_MAX': {
        const b = popStack();
        const a = popStack();
        pushStack(a >= b ? a : b);
        break;
      }
      case 'BUILTIN_CLAMP': {
        const hi = popStack();
        const lo = popStack();
        const x = popStack();
        pushStack(x < lo ? lo : x > hi ? hi : x);
        break;
      }
      case 'HALT': {
        const resultValue = popStack();
        return {
          result: resultValue,
          passed: resultValue !== 0n,
          gasUsed,
          gasLimit,
          gasRemaining: gasLimit - gasUsed,
          steps,
          peakStackDepth,
          accumulatorRegister: registers[program.resultRegister],
          bytecodeHash: program.bytecodeHash,
        };
      }
      default:
        throw new Error(`executePolicyVM: unknown opcode '${ins.op}'`);
    }
  }

  throw new Error('executePolicyVM: bytecode terminated without HALT');
}

/**
 * Compile and evaluate a multi-clause enterprise compliance, SLA, or zk-circuit constraint ruleset.
 */
export function evaluatePolicyRuleset(clauses, context, options = {}) {
  if (!Array.isArray(clauses) || clauses.length === 0) {
    throw new Error('evaluatePolicyRuleset: clauses must be a non-empty array');
  }

  const totalGasLimit = options.gasLimit ?? 25_000;
  let remainingGas = totalGasLimit;
  let totalGasUsed = 0;
  let compliant = true;
  const clauseResults = [];

  for (let i = 0; i < clauses.length; i++) {
    const raw = clauses[i];
    const clauseId = typeof raw === 'string' ? `CLAUSE_${i + 1}` : raw.id;
    const expr = typeof raw === 'string' ? raw : raw.expression;
    const program = compilePolicyBytecode(expr);
    const exec = executePolicyVM(program, context, {
      gasLimit: remainingGas,
      maxStackDepth: options.maxStackDepth ?? 64,
    });

    remainingGas -= exec.gasUsed;
    totalGasUsed += exec.gasUsed;
    if (!exec.passed) compliant = false;

    clauseResults.push({
      clauseId,
      passed: exec.passed,
      result: exec.result,
      gasUsed: exec.gasUsed,
      steps: exec.steps,
      bytecodeHash: program.bytecodeHash,
    });
  }

  return {
    compliant,
    clauseCount: clauses.length,
    totalGasUsed,
    totalGasLimit,
    gasRemaining: remainingGas,
    clauseResults,
  };
}

function sha256Uint64(input) {
  const digest = crypto.createHash('sha256').update(String(input)).digest();
  return digest.readBigUInt64BE(0);
}

/**
 * Virtual-Node SHA-256 Consistent-Hashing Ring Router.
 */
export class ConsistentHashRing {
  constructor(nodeIds = [], virtualNodesPerNode = 32) {
    if (!Number.isInteger(virtualNodesPerNode) || virtualNodesPerNode <= 0) {
      throw new Error('ConsistentHashRing: virtualNodesPerNode must be a positive integer');
    }
    this.virtualNodesPerNode = virtualNodesPerNode;
    this.physicalNodes = new Set();
    this.ring = [];

    for (const id of nodeIds) {
      this._insertNodeEntries(id);
    }
    this._sortRing();
  }

  _insertNodeEntries(nodeId) {
    const id = String(nodeId);
    if (this.physicalNodes.has(id)) return;
    this.physicalNodes.add(id);
    for (let v = 0; v < this.virtualNodesPerNode; v++) {
      const point = sha256Uint64(`${id}#vnode:${v}`);
      this.ring.push({ point, nodeId: id, vnode: v });
    }
  }

  _sortRing() {
    this.ring.sort((a, b) => {
      if (a.point < b.point) return -1;
      if (a.point > b.point) return 1;
      return a.nodeId.localeCompare(b.nodeId);
    });
  }

  addNode(nodeId) {
    this._insertNodeEntries(nodeId);
    this._sortRing();
  }

  removeNode(nodeId) {
    const id = String(nodeId);
    if (!this.physicalNodes.delete(id)) return;
    this.ring = this.ring.filter((entry) => entry.nodeId !== id);
  }

  _lowerBoundIndex(hashPoint) {
    let lo = 0;
    let hi = this.ring.length;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (this.ring[mid].point < hashPoint) {
        lo = mid + 1;
      } else {
        hi = mid;
      }
    }
    return lo === this.ring.length ? 0 : lo;
  }

  routeKey(key) {
    if (this.ring.length === 0) {
      throw new Error('ConsistentHashRing: cannot route on an empty ring');
    }
    const point = sha256Uint64(key);
    const idx = this._lowerBoundIndex(point);
    return {
      key: String(key),
      keyHashPoint: point,
      primaryNode: this.ring[idx].nodeId,
      ringPoint: this.ring[idx].point,
    };
  }

  getReplicaNodes(key, replicaCount) {
    if (this.ring.length === 0) {
      throw new Error('ConsistentHashRing: cannot select replicas from an empty ring');
    }
    const target = Math.min(replicaCount, this.physicalNodes.size);
    const point = sha256Uint64(key);
    let idx = this._lowerBoundIndex(point);
    const selected = [];
    const seen = new Set();

    for (let scanned = 0; scanned < this.ring.length && selected.length < target; scanned++) {
      const candidate = this.ring[idx].nodeId;
      if (!seen.has(candidate)) {
        seen.add(candidate);
        selected.push(candidate);
      }
      idx = (idx + 1) % this.ring.length;
    }
    return selected;
  }
}

/**
 * 3f + 1 Byzantine Fault Tolerant Quorum Intersection Verifier.
 * Verifies |Q1|, |Q2| >= requiredQuorumSize and |Q1 ∩ Q2| >= f + 1 (guaranteeing >= 1 honest overlap).
 */
export function verifyBftQuorumIntersection(validators, quorumA, quorumB) {
  if (!Array.isArray(validators) || validators.length < 4) {
    throw new Error('verifyBftQuorumIntersection: BFT requires at least 4 validators (3f + 1 with f >= 1)');
  }

  const validatorSet = new Set(validators.map(String));
  const n = validatorSet.size;
  const maxByzantineFaults = Math.floor((n - 1) / 3);
  const requiredQuorumSize = Math.ceil((n + maxByzantineFaults + 1) / 2);

  const qA = new Set();
  for (const v of quorumA) {
    const id = String(v);
    if (validatorSet.has(id)) qA.add(id);
  }

  const qB = new Set();
  for (const v of quorumB) {
    const id = String(v);
    if (validatorSet.has(id)) qB.add(id);
  }

  const intersection = [];
  for (const id of qA) {
    if (qB.has(id)) intersection.push(id);
  }
  intersection.sort();

  const quorumASufficient = qA.size >= requiredQuorumSize;
  const quorumBSufficient = qB.size >= requiredQuorumSize;
  const intersectionValid = intersection.length >= maxByzantineFaults + 1;
  const honestOverlapLowerBound = intersection.length - maxByzantineFaults;
  const safetyVerified =
    quorumASufficient && quorumBSufficient && intersectionValid && honestOverlapLowerBound >= 1;

  const certPayload = JSON.stringify({
    n,
    f: maxByzantineFaults,
    qA: [...qA].sort(),
    qB: [...qB].sort(),
    intersection,
  });
  const certificateHash = crypto.createHash('sha256').update(certPayload).digest('hex');

  return {
    validatorCount: n,
    maxByzantineFaults,
    requiredQuorumSize,
    quorumASize: qA.size,
    quorumBSize: qB.size,
    intersectionNodes: intersection,
    quorumIntersectionCount: intersection.length,
    honestOverlapLowerBound,
    safetyVerified,
    certificateHash,
  };
}

/**
 * Vector-Clock Operations & Deterministic Causal Event Ordering.
 */
export function incrementVectorClock(clock, nodeId) {
  const next = { ...clock };
  const id = String(nodeId);
  next[id] = (next[id] ?? 0) + 1;
  return next;
}

export function mergeVectorClocks(clockA, clockB) {
  const merged = { ...clockA };
  for (const [k, v] of Object.entries(clockB)) {
    merged[k] = Math.max(merged[k] ?? 0, v);
  }
  return merged;
}

export function compareVectorClocks(clockA, clockB) {
  const keys = new Set([...Object.keys(clockA), ...Object.keys(clockB)]);
  let aLess = false;
  let bLess = false;

  for (const k of keys) {
    const va = clockA[k] ?? 0;
    const vb = clockB[k] ?? 0;
    if (va < vb) aLess = true;
    else if (va > vb) bLess = true;
  }

  if (!aLess && !bLess) return 'EQUAL';
  if (aLess && !bLess) return 'HAPPENS_BEFORE';
  if (bLess && !aLess) return 'HAPPENS_AFTER';
  return 'CONCURRENT';
}

export function sortCausalEvents(events) {
  if (!Array.isArray(events)) {
    throw new Error('sortCausalEvents: events must be an array');
  }
  const n = events.length;
  if (n <= 1) {
    return { orderedEvents: [...events], concurrentPairs: 0, causalOrderVerified: true };
  }

  let concurrentPairs = 0;
  const inDegree = new Int32Array(n);
  const outEdges = Array.from({ length: n }, () => []);

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const rel = compareVectorClocks(events[i].clock, events[j].clock);
      if (rel === 'HAPPENS_BEFORE') {
        outEdges[i].push(j);
        inDegree[j]++;
      } else if (rel === 'HAPPENS_AFTER') {
        outEdges[j].push(i);
        inDegree[i]++;
      } else if (rel === 'CONCURRENT') {
        concurrentPairs++;
      }
    }
  }

  const clockSum = (clock) => Object.values(clock).reduce((acc, v) => acc + v, 0);
  const tieKey = (idx) => {
    const ev = events[idx];
    return `${String(clockSum(ev.clock)).padStart(12, '0')}:${ev.nodeId ?? ''}:${ev.id ?? idx}`;
  };

  const ready = [];
  for (let i = 0; i < n; i++) {
    if (inDegree[i] === 0) ready.push(i);
  }

  const orderedIndices = [];
  while (ready.length > 0) {
    ready.sort((a, b) => tieKey(a).localeCompare(tieKey(b)));
    const cur = ready.shift();
    orderedIndices.push(cur);
    for (const next of outEdges[cur]) {
      inDegree[next]--;
      if (inDegree[next] === 0) ready.push(next);
    }
  }

  const orderedEvents = orderedIndices.map((idx) => events[idx]);
  let causalOrderVerified = orderedEvents.length === n;
  if (causalOrderVerified) {
    for (let i = 0; i < orderedEvents.length; i++) {
      for (let j = i + 1; j < orderedEvents.length; j++) {
        if (compareVectorClocks(orderedEvents[i].clock, orderedEvents[j].clock) === 'HAPPENS_AFTER') {
          causalOrderVerified = false;
          break;
        }
      }
    }
  }

  return {
    orderedEvents,
    concurrentPairs,
    causalOrderVerified,
  };
}

const SLASH_RATES_BPS = Object.freeze({
  NONE: 0n,
  DOWNTIME: 50n,
  EQUIVOCATION: 500n,
  DOUBLE_SIGN: 1000n,
});

/**
 * Exact BigInt Token-Bucket Rate Limiter & BFT Validator Staking Slasher.
 * Guarantees exact conservation: `slashedStake + remainingStake === initialStake`.
 */
export function evaluateTokenBucketAndSlashing(params) {
  const capacity = BigInt(params.capacity);
  const currentTokens = BigInt(params.tokens);
  const refillRatePerSec = BigInt(params.refillRatePerSec);
  const elapsedMs = BigInt(Math.max(0, Number(params.nowMs) - Number(params.lastRefillMs)));
  const requestCost = BigInt(params.requestCost);

  const refilled = currentTokens + (elapsedMs * refillRatePerSec) / 1000n;
  const availableTokens = refilled > capacity ? capacity : refilled;
  const admitted = availableTokens >= requestCost;
  const remainingTokens = admitted ? availableTokens - requestCost : availableTokens;

  const initialStake = BigInt(params.stakeBalance);
  const minValidatorStake = BigInt(params.minValidatorStake ?? 0n);
  const faultType = params.faultType ?? 'NONE';
  const slashBps =
    params.customSlashBps !== undefined
      ? BigInt(params.customSlashBps)
      : (SLASH_RATES_BPS[faultType] ?? 0n);

  if (slashBps < 0n || slashBps > 10000n) {
    throw new Error('evaluateTokenBucketAndSlashing: slashBps must be in [0n, 10000n]');
  }

  const slashedStake = (initialStake * slashBps) / 10000n;
  const remainingStake = initialStake - slashedStake;
  const jailed =
    faultType === 'DOUBLE_SIGN' ||
    faultType === 'EQUIVOCATION' ||
    remainingStake < minValidatorStake;
  const conservationVerified = slashedStake + remainingStake === initialStake;

  return {
    admitted,
    availableTokens,
    remainingTokens,
    initialStake,
    slashBps,
    slashedStake,
    remainingStake,
    jailed,
    conservationVerified,
  };
}
