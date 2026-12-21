// PROVADIA v72.0.0 — Lane 2 (Engine #51 / Software #143): Alphabet 3 — 7-Base-Unit SI & Buckingham-Pi Solver
// Exact BigInt rational [num, den] arithmetic (gcd-reduced, zero float rounding),
// 7-row SI dimensional matrix [D] over [kg, m, s, A, K, mol, cd] ([M, L, T, I, Theta, N, J]),
// exact rational Gauss-Jordan RREF rank finder, nullspace Pi-group generator, and homogeneity verifier.
// A PROVADIA Production.

export const SI_DIMENSIONS = Object.freeze(['M', 'L', 'T', 'I', 'Theta', 'N', 'J']);
export const SI_BASE_UNITS = Object.freeze(['kg', 'm', 's', 'A', 'K', 'mol', 'cd']);

// ============================================================================
// Exact BigInt Rational `[num, den]` Arithmetic (`den > 0n`, gcd-reduced)
// ============================================================================

export function bigintAbs(x) {
  return x < 0n ? -x : x;
}

export function bigintGcd(a, b) {
  let x = bigintAbs(a);
  let y = bigintAbs(b);
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

export function bigintLcm(a, b) {
  if (a === 0n || b === 0n) return 0n;
  return bigintAbs((a / bigintGcd(a, b)) * b);
}

/**
 * Construct canonical exact rational `[num, den]` with `den > 0n` and `gcd(|num|, den) === 1n`.
 */
export function rat(num, den = 1n) {
  let n = BigInt(num);
  let d = BigInt(den);
  if (d === 0n) {
    throw new RangeError('Rational denominator cannot be zero');
  }
  if (d < 0n) {
    n = -n;
    d = -d;
  }
  if (n === 0n) {
    return [0n, 1n];
  }
  const g = bigintGcd(n, d);
  return [n / g, d / g];
}

export function asRat(v) {
  if (Array.isArray(v) && v.length === 2) {
    return rat(v[0], v[1]);
  }
  if (typeof v === 'bigint' || typeof v === 'number') {
    if (typeof v === 'number' && !Number.isInteger(v)) {
      throw new TypeError(`Floating-point literal ${v} forbidden in exact rational arithmetic`);
    }
    return rat(BigInt(v), 1n);
  }
  if (typeof v === 'string') {
    const trimmed = v.trim();
    if (trimmed.includes('/')) {
      const [ns, ds] = trimmed.split('/');
      return rat(BigInt(ns.trim()), BigInt(ds.trim()));
    }
    return rat(BigInt(trimmed), 1n);
  }
  throw new TypeError(`Cannot coerce value to exact BigInt rational: ${String(v)}`);
}

export function ratAdd(a, b) {
  const [n1, d1] = asRat(a);
  const [n2, d2] = asRat(b);
  return rat(n1 * d2 + n2 * d1, d1 * d2);
}

export function ratSub(a, b) {
  const [n1, d1] = asRat(a);
  const [n2, d2] = asRat(b);
  return rat(n1 * d2 - n2 * d1, d1 * d2);
}

export function ratMul(a, b) {
  const [n1, d1] = asRat(a);
  const [n2, d2] = asRat(b);
  return rat(n1 * n2, d1 * d2);
}

export function ratDiv(a, b) {
  const [n1, d1] = asRat(a);
  const [n2, d2] = asRat(b);
  if (n2 === 0n) throw new RangeError('Division by zero rational');
  return rat(n1 * d2, d1 * n2);
}

export function ratNeg(a) {
  const [n, d] = asRat(a);
  return [-n, d];
}

export function ratIsZero(a) {
  return a[0] === 0n;
}

export function ratEq(a, b) {
  const r1 = asRat(a);
  const r2 = asRat(b);
  return r1[0] === r2[0] && r1[1] === r2[1];
}

export function ratToString(r) {
  const [n, d] = asRat(r);
  return d === 1n ? n.toString() : `${n.toString()}/${d.toString()}`;
}

// ============================================================================
// 7-Base-Unit SI Dimensional Dictionary & Unit Expression Parser
// Order: [M (kg), L (m), T (s), I (A), Theta (K), N (mol), J (cd)]
// ============================================================================

function intVec7(arr) {
  return arr.map((x) => rat(x, 1n));
}

export const KNOWN_SI_UNITS = Object.freeze({
  '1': intVec7([0, 0, 0, 0, 0, 0, 0]),
  dimensionless: intVec7([0, 0, 0, 0, 0, 0, 0]),
  rad: intVec7([0, 0, 0, 0, 0, 0, 0]),
  sr: intVec7([0, 0, 0, 0, 0, 0, 0]),
  // 7 SI base units
  kg: intVec7([1, 0, 0, 0, 0, 0, 0]),
  m: intVec7([0, 1, 0, 0, 0, 0, 0]),
  s: intVec7([0, 0, 1, 0, 0, 0, 0]),
  A: intVec7([0, 0, 0, 1, 0, 0, 0]),
  K: intVec7([0, 0, 0, 0, 1, 0, 0]),
  mol: intVec7([0, 0, 0, 0, 0, 1, 0]),
  cd: intVec7([0, 0, 0, 0, 0, 0, 1]),
  // Derived SI units
  Hz: intVec7([0, 0, -1, 0, 0, 0, 0]),
  N: intVec7([1, 1, -2, 0, 0, 0, 0]),
  Pa: intVec7([1, -1, -2, 0, 0, 0, 0]),
  J: intVec7([1, 2, -2, 0, 0, 0, 0]),
  W: intVec7([1, 2, -3, 0, 0, 0, 0]),
  C: intVec7([0, 0, 1, 1, 0, 0, 0]),
  V: intVec7([1, 2, -3, -1, 0, 0, 0]),
  Ohm: intVec7([1, 2, -3, -2, 0, 0, 0]),
  S: intVec7([-1, -2, 3, 2, 0, 0, 0]),
  F: intVec7([-1, -2, 4, 2, 0, 0, 0]),
  Wb: intVec7([1, 2, -2, -1, 0, 0, 0]),
  T: intVec7([1, 0, -2, -1, 0, 0, 0]),
  H: intVec7([1, 2, -2, -2, 0, 0, 0]),
  lm: intVec7([0, 0, 0, 0, 0, 0, 1]),
  lx: intVec7([0, -2, 0, 0, 0, 0, 1]),
});

export function zeroDimVector() {
  return intVec7([0, 0, 0, 0, 0, 0, 0]);
}

export function addDimVectors(u, v) {
  return u.map((x, i) => ratAdd(x, v[i]));
}

export function subDimVectors(u, v) {
  return u.map((x, i) => ratSub(x, v[i]));
}

export function scaleDimVector(u, powerRat) {
  const p = asRat(powerRat);
  return u.map((x) => ratMul(x, p));
}

export function dimVectorsEqual(u, v) {
  for (let i = 0; i < 7; i++) {
    if (!ratEq(u[i], v[i])) return false;
  }
  return true;
}

export function formatDimVector(vec) {
  const parts = [];
  for (let i = 0; i < 7; i++) {
    if (!ratIsZero(vec[i])) {
      const s = ratToString(vec[i]);
      parts.push(s === '1' ? SI_BASE_UNITS[i] : `${SI_BASE_UNITS[i]}^${s.includes('/') ? `(${s})` : s}`);
    }
  }
  return parts.length === 0 ? '1' : parts.join('*');
}

/**
 * Parse a compound SI unit string (e.g. `"kg/(m*s)"`, `"m/s^2"`, `"Pa*s"`, `"kg^(1/2)*m^(-3/2)"`)
 * into an exact 7-element rational dimension vector `[M, L, T, I, Theta, N, J]`.
 */
export function parseUnitDimensions(unitExpr) {
  if (Array.isArray(unitExpr) && unitExpr.length === 7) {
    return unitExpr.map(asRat);
  }
  if (typeof unitExpr !== 'string') {
    throw new TypeError('Unit specification must be a string or 7-element dimension array');
  }
  const src = unitExpr.trim();
  if (src === '' || src === '1') return zeroDimVector();
  if (KNOWN_SI_UNITS[src]) return KNOWN_SI_UNITS[src].map((r) => [...r]);

  // Tokenize unit expression: identifiers, signed integers, *, /, ^, (, )
  const tokens = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch === ' ' || ch === '\t') {
      i++;
      continue;
    }
    if ('*/^()+-'.includes(ch)) {
      tokens.push({ type: 'OP', value: ch });
      i++;
      continue;
    }
    if (ch >= '0' && ch <= '9') {
      let num = '';
      while (i < src.length && src[i] >= '0' && src[i] <= '9') {
        num += src[i++];
      }
      tokens.push({ type: 'INT', value: BigInt(num) });
      continue;
    }
    if ((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || ch === '_') {
      let id = '';
      while (
        i < src.length &&
        ((src[i] >= 'a' && src[i] <= 'z') || (src[i] >= 'A' && src[i] <= 'Z') || src[i] === '_')
      ) {
        id += src[i++];
      }
      tokens.push({ type: 'UNIT', value: id });
      continue;
    }
    throw new SyntaxError(`Unexpected character '${ch}' in unit string '${src}'`);
  }

  let pos = 0;
  const peek = () => tokens[pos] || { type: 'EOF', value: '' };
  const next = () => tokens[pos++];

  const parseRationalExponent = () => {
    let sign = 1n;
    if (peek().value === '-') {
      next();
      sign = -1n;
    } else if (peek().value === '+') {
      next();
    }
    if (peek().value === '(') {
      next();
      let innerSign = 1n;
      if (peek().value === '-') {
        next();
        innerSign = -1n;
      } else if (peek().value === '+') {
        next();
      }
      const numTok = next();
      if (numTok.type !== 'INT') throw new SyntaxError('Expected integer numerator in exponent');
      let den = 1n;
      if (peek().value === '/') {
        next();
        const denTok = next();
        if (denTok.type !== 'INT') throw new SyntaxError('Expected integer denominator in exponent');
        den = denTok.value;
      }
      if (peek().value !== ')') throw new SyntaxError("Expected ')' closing rational exponent");
      next();
      return rat(sign * innerSign * numTok.value, den);
    }
    const tok = next();
    if (tok.type !== 'INT') {
      throw new SyntaxError(`Expected integer exponent, got '${tok.value}'`);
    }
    return rat(sign * tok.value, 1n);
  };

  const parsePrimaryUnit = () => {
    const tok = peek();
    if (tok.value === '(') {
      next();
      const inner = parseMulDiv();
      if (peek().value !== ')') throw new SyntaxError("Expected ')' in unit expression");
      next();
      return inner;
    }
    if (tok.type === 'INT' && tok.value === 1n) {
      next();
      return zeroDimVector();
    }
    if (tok.type === 'UNIT') {
      next();
      const known = KNOWN_SI_UNITS[tok.value];
      if (!known) {
        throw new Error(`Unknown SI unit symbol '${tok.value}'`);
      }
      return known.map((r) => [...r]);
    }
    throw new SyntaxError(`Unexpected token '${tok.value}' in unit string '${src}'`);
  };

  const parsePowUnit = () => {
    let vec = parsePrimaryUnit();
    if (peek().value === '^') {
      next();
      const exp = parseRationalExponent();
      vec = scaleDimVector(vec, exp);
    }
    return vec;
  };

  const parseMulDiv = () => {
    let vec = parsePowUnit();
    while (peek().value === '*' || peek().value === '/') {
      const op = next().value;
      const rhs = parsePowUnit();
      vec = op === '*' ? addDimVectors(vec, rhs) : subDimVectors(vec, rhs);
    }
    return vec;
  };

  const result = parseMulDiv();
  if (peek().type !== 'EOF') {
    throw new SyntaxError(`Trailing token '${peek().value}' in unit expression '${src}'`);
  }
  return result;
}

export class DimensionalInhomogeneityError extends Error {
  constructor(message, { op, lhsUnit, rhsUnit, lhsDim, rhsDim } = {}) {
    super(message);
    this.name = 'DimensionalInhomogeneityError';
    this.code = 'DIMENSIONAL_INHOMOGENEITY';
    this.op = op;
    this.lhsUnit = lhsUnit;
    this.rhsUnit = rhsUnit;
    this.lhsDim = lhsDim;
    this.rhsDim = rhsDim;
  }
}

/**
 * Evaluate dimensional homogeneity of an algebraic physical expression over SI units or named variables.
 * Rejects inhomogeneous sums/differences like `kg + m` or `rho + v`!
 */
export function evaluateDimensionalExpression(exprStr, varUnits = {}) {
  const tokens = [];
  let i = 0;
  while (i < exprStr.length) {
    const ch = exprStr[i];
    if (ch === ' ' || ch === '\t') {
      i++;
      continue;
    }
    if ('+-*/^()'.includes(ch)) {
      tokens.push({ type: 'OP', value: ch });
      i++;
      continue;
    }
    if (ch >= '0' && ch <= '9') {
      let num = '';
      while (i < exprStr.length && exprStr[i] >= '0' && exprStr[i] <= '9') {
        num += exprStr[i++];
      }
      tokens.push({ type: 'NUM', value: BigInt(num) });
      continue;
    }
    if ((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || ch === '_') {
      let id = '';
      while (
        i < exprStr.length &&
        ((exprStr[i] >= 'a' && exprStr[i] <= 'z') ||
          (exprStr[i] >= 'A' && exprStr[i] <= 'Z') ||
          (exprStr[i] >= '0' && exprStr[i] <= '9') ||
          exprStr[i] === '_')
      ) {
        id += exprStr[i++];
      }
      tokens.push({ type: 'IDENT', value: id });
      continue;
    }
    throw new SyntaxError(`Unexpected character '${ch}' in dimensional expression`);
  }

  let pos = 0;
  const peek = () => tokens[pos] || { type: 'EOF', value: '' };
  const next = () => tokens[pos++];

  const parsePrimary = () => {
    const tok = peek();
    if (tok.value === '(') {
      next();
      const inner = parseAddSub();
      if (peek().value !== ')') throw new SyntaxError("Expected ')'");
      next();
      return inner;
    }
    if (tok.type === 'NUM') {
      next();
      return zeroDimVector();
    }
    if (tok.type === 'IDENT') {
      next();
      if (Object.prototype.hasOwnProperty.call(varUnits, tok.value)) {
        return parseUnitDimensions(varUnits[tok.value]);
      }
      if (KNOWN_SI_UNITS[tok.value]) {
        return KNOWN_SI_UNITS[tok.value].map((r) => [...r]);
      }
      throw new ReferenceError(`Unknown variable or SI unit '${tok.value}'`);
    }
    throw new SyntaxError(`Unexpected token '${tok.value}'`);
  };

  const parsePower = () => {
    let base = parsePrimary();
    if (peek().value === '^') {
      next();
      let sign = 1n;
      if (peek().value === '-') {
        next();
        sign = -1n;
      }
      const expTok = next();
      if (expTok.type !== 'NUM') throw new SyntaxError('Expected integer power');
      base = scaleDimVector(base, rat(sign * expTok.value, 1n));
    }
    return base;
  };

  const parseMulDiv = () => {
    let left = parsePower();
    while (peek().value === '*' || peek().value === '/') {
      const op = next().value;
      const right = parsePower();
      left = op === '*' ? addDimVectors(left, right) : subDimVectors(left, right);
    }
    return left;
  };

  const parseAddSub = () => {
    let left = parseMulDiv();
    while (peek().value === '+' || peek().value === '-') {
      const op = next().value;
      const right = parseMulDiv();
      if (!dimVectorsEqual(left, right)) {
        const lhsUnit = formatDimVector(left);
        const rhsUnit = formatDimVector(right);
        throw new DimensionalInhomogeneityError(
          `Dimensionally inhomogeneous '${op}' operation: cannot combine [${lhsUnit}] with [${rhsUnit}]`,
          { op, lhsUnit, rhsUnit, lhsDim: left, rhsDim: right },
        );
      }
    }
    return left;
  };

  const dim = parseAddSub();
  if (peek().type !== 'EOF') {
    throw new SyntaxError(`Unexpected trailing token '${peek().value}'`);
  }
  return {
    homogeneous: true,
    dimensions: dim,
    formattedUnit: formatDimVector(dim),
    isDimensionless: dimVectorsEqual(dim, zeroDimVector()),
  };
}

export function validateDimensionalHomogeneity(exprStr, varUnits = {}) {
  try {
    return evaluateDimensionalExpression(exprStr, varUnits);
  } catch (err) {
    if (err instanceof DimensionalInhomogeneityError) {
      return {
        homogeneous: false,
        errorCode: err.code,
        error: err.message,
        lhsUnit: err.lhsUnit,
        rhsUnit: err.rhsUnit,
      };
    }
    throw err;
  }
}

// ============================================================================
// 7-Row SI Dimensional Matrix [D], Exact Rational Gauss-Jordan RREF & Nullspace
// ============================================================================

/**
 * Build the 7 x n exact BigInt rational SI dimensional matrix [D]
 * over rows [M, L, T, I, Theta, N, J] (`[kg, m, s, A, K, mol, cd]`).
 * `variables`: Array of `{ name, unit }` or `{ name, dimensions }`.
 */
export function buildDimensionalMatrix(variables) {
  if (!Array.isArray(variables) || variables.length === 0) {
    throw new RangeError('At least one physical variable is required');
  }
  const n = variables.length;
  const colVectors = variables.map((v) =>
    parseUnitDimensions(v.dimensions || v.unit),
  );
  // 7 rows x n cols
  const matrix = SI_DIMENSIONS.map((_, rowIdx) =>
    colVectors.map((col) => [col[rowIdx][0], col[rowIdx][1]]),
  );
  return {
    rows: SI_DIMENSIONS,
    units: SI_BASE_UNITS,
    variables: variables.map((v) => v.name),
    matrix,
  };
}

/**
 * Exact BigInt Rational Gauss-Jordan Elimination to Row-Reduced Echelon Form (RREF).
 */
export function gaussJordanRREF(matrix) {
  const numRows = matrix.length;
  const numCols = numRows > 0 ? matrix[0].length : 0;
  const M = matrix.map((row) => row.map(asRat));

  const pivotCols = [];
  let pivotRow = 0;

  for (let col = 0; col < numCols && pivotRow < numRows; col++) {
    let sel = -1;
    for (let r = pivotRow; r < numRows; r++) {
      if (!ratIsZero(M[r][col])) {
        sel = r;
        break;
      }
    }
    if (sel === -1) continue;

    // Swap `sel` into `pivotRow`
    if (sel !== pivotRow) {
      const tmp = M[pivotRow];
      M[pivotRow] = M[sel];
      M[sel] = tmp;
    }

    // Normalize pivot row so M[pivotRow][col] === [1n, 1n]
    const pivotVal = M[pivotRow][col];
    for (let c = col; c < numCols; c++) {
      M[pivotRow][c] = ratDiv(M[pivotRow][c], pivotVal);
    }

    // Eliminate `col` from all other rows (0..numRows-1)
    for (let r = 0; r < numRows; r++) {
      if (r === pivotRow) continue;
      const factor = M[r][col];
      if (ratIsZero(factor)) continue;
      for (let c = col; c < numCols; c++) {
        M[r][c] = ratSub(M[r][c], ratMul(factor, M[pivotRow][c]));
      }
    }

    pivotCols.push(col);
    pivotRow++;
  }

  const pivotSet = new Set(pivotCols);
  const freeCols = [];
  for (let c = 0; c < numCols; c++) {
    if (!pivotSet.has(c)) freeCols.push(c);
  }

  return {
    rref: M,
    rank: pivotCols.length,
    pivotCols,
    freeCols,
  };
}

/**
 * Multiply 7 x n rational matrix `D` by n-vector `x` and verify exact zero `[0n, 1n]^7`.
 */
export function multiplyMatrixVector(D, x) {
  return D.map((row) => {
    let acc = [0n, 1n];
    for (let j = 0; j < row.length; j++) {
      acc = ratAdd(acc, ratMul(row[j], x[j]));
    }
    return acc;
  });
}

function clearVectorDenominators(ratVec) {
  let l = 1n;
  for (const [, d] of ratVec) {
    l = bigintLcm(l, d);
  }
  const ints = ratVec.map(([n, d]) => n * (l / d));
  let g = 0n;
  for (const v of ints) {
    if (v !== 0n) g = g === 0n ? bigintAbs(v) : bigintGcd(g, bigintAbs(v));
  }
  if (g > 1n) {
    for (let i = 0; i < ints.length; i++) ints[i] /= g;
  }
  return ints.map((v) => rat(v, 1n));
}

function formatPiMonomial(varNames, exponents) {
  const numParts = [];
  const denParts = [];
  for (let i = 0; i < varNames.length; i++) {
    const [n, d] = exponents[i];
    if (n === 0n) continue;
    const absExp = d === 1n ? bigintAbs(n).toString() : `(${bigintAbs(n)}/${d})`;
    const term = absExp === '1' ? varNames[i] : `${varNames[i]}^${absExp}`;
    if (n > 0n) numParts.push(term);
    else denParts.push(term);
  }
  const numStr = numParts.length > 0 ? numParts.join(' * ') : '1';
  return denParts.length > 0
    ? `${numStr} / ${denParts.length > 1 ? `(${denParts.join(' * ')})` : denParts[0]}`
    : numStr;
}

/**
 * Compute exact Buckingham-Pi dimensionless basis groups for physical variables.
 * Optionally accepts `repeatingVars` (names of repeating variables placed first as pivot candidates)
 * while returning all exponent vectors mapped back to the caller's original variable order!
 */
export function solveBuckinghamPi(variables, { repeatingVars = null } = {}) {
  let orderedVars = variables.slice();
  let indexPerm = variables.map((_, idx) => idx);

  if (Array.isArray(repeatingVars) && repeatingVars.length > 0) {
    const repSet = new Set(repeatingVars);
    const repIndices = repeatingVars.map((name) => {
      const idx = variables.findIndex((v) => v.name === name);
      if (idx === -1) throw new Error(`Unknown repeating variable '${name}'`);
      return idx;
    });
    const restIndices = [];
    for (let i = 0; i < variables.length; i++) {
      if (!repSet.has(variables[i].name)) restIndices.push(i);
    }
    indexPerm = [...repIndices, ...restIndices];
    orderedVars = indexPerm.map((idx) => variables[idx]);
  }

  const { matrix: orderedD } = buildDimensionalMatrix(orderedVars);
  const { matrix: originalD } = buildDimensionalMatrix(variables);
  const { rref, rank, pivotCols, freeCols } = gaussJordanRREF(orderedD);
  const n = variables.length;
  const numPiGroups = n - rank;

  const piGroups = freeCols.map((freeCol, idx) => {
    const orderedVec = Array.from({ length: n }, () => rat(0n, 1n));
    orderedVec[freeCol] = rat(1n, 1n);
    for (let r = 0; r < pivotCols.length; r++) {
      const pCol = pivotCols[r];
      orderedVec[pCol] = ratNeg(rref[r][freeCol]);
    }

    // Map back to original variable ordering
    const origRationalVec = Array.from({ length: n }, () => rat(0n, 1n));
    for (let k = 0; k < n; k++) {
      origRationalVec[indexPerm[k]] = orderedVec[k];
    }

    const integerizedVec = clearVectorDenominators(origRationalVec);
    const residual = multiplyMatrixVector(originalD, origRationalVec);
    const exactNullspaceVerified = residual.every(ratIsZero);
    if (!exactNullspaceVerified) {
      throw new Error(`Internal nullspace verification failed for Pi_${idx + 1}`);
    }

    const varNames = variables.map((v) => v.name);
    const exponentsByVar = {};
    for (let j = 0; j < n; j++) {
      exponentsByVar[varNames[j]] = ratToString(origRationalVec[j]);
    }

    return {
      id: `Pi_${idx + 1}`,
      freeVariable: orderedVars[freeCol].name,
      rationalExponents: origRationalVec,
      rationalExponentStrings: origRationalVec.map(ratToString),
      integerExponents: integerizedVec.map((r) => r[0].toString()),
      exponentsByVar,
      expression: formatPiMonomial(varNames, origRationalVec),
      reciprocalExpression: formatPiMonomial(varNames, origRationalVec.map(ratNeg)),
      exactNullspaceVerified,
    };
  });

  return {
    atlasEngine: 'HA-E01',
    baseUnits: SI_BASE_UNITS,
    dimensions: SI_DIMENSIONS,
    variableCount: n,
    rank,
    piGroupCount: numPiGroups,
    dimensionalMatrix: originalD.map((row) => row.map(ratToString)),
    rref: rref.map((row) => row.map(ratToString)),
    pivotVariables: pivotCols.map((c) => orderedVars[c].name),
    freeVariables: freeCols.map((c) => orderedVars[c].name),
    piGroups,
    zeroFloats: true,
  };
}
