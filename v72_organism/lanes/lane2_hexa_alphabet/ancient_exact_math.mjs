// PROVADIA v72.0.0 — Lane 2 (Engine #51 / Software #143): Alphabet 6 — Ancient Exact Mathematics Engine
// 1. Greek Euclidean Anthyphairesis exact BigInt continued fractions [a0; a1, ...] & convergents p_k/q_k.
// 2. Plimpton-322 Babylonian Rational Trigonometry: exact BigInt rational quadrance Q & spread s (0 float drift)
//    + algorithmic regular-sexagesimal generator & verifier for all 15 canonical Plimpton-322 rows (b^2 + l^2 = d^2).
// 3. Ancient Egyptian dyadic bitwise multiplication/division & Rhind 2/n + greedy distinct unit fractions.
// A PROVADIA Production.

// ============================================================================
// Pure BigInt Exact Rational Helpers (`0` floating-point instructions anywhere)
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

export function exactRat(num, den = 1n) {
  let n = BigInt(num);
  let d = BigInt(den);
  if (d === 0n) throw new RangeError('Zero denominator in exactRat');
  if (d < 0n) {
    n = -n;
    d = -d;
  }
  if (n === 0n) return [0n, 1n];
  const g = bigintGcd(n, d);
  return [n / g, d / g];
}

function asCoordRat(v) {
  if (Array.isArray(v) && v.length === 2) return exactRat(v[0], v[1]);
  return exactRat(BigInt(v), 1n);
}

export function exactRatAdd(a, b) {
  const [n1, d1] = asCoordRat(a);
  const [n2, d2] = asCoordRat(b);
  return exactRat(n1 * d2 + n2 * d1, d1 * d2);
}

export function exactRatSub(a, b) {
  const [n1, d1] = asCoordRat(a);
  const [n2, d2] = asCoordRat(b);
  return exactRat(n1 * d2 - n2 * d1, d1 * d2);
}

export function exactRatMul(a, b) {
  const [n1, d1] = asCoordRat(a);
  const [n2, d2] = asCoordRat(b);
  return exactRat(n1 * n2, d1 * d2);
}

export function exactRatDiv(a, b) {
  const [n1, d1] = asCoordRat(a);
  const [n2, d2] = asCoordRat(b);
  if (n2 === 0n) throw new RangeError('Exact rational division by zero');
  return exactRat(n1 * d2, d1 * n2);
}

export function exactRatToString([n, d]) {
  return d === 1n ? n.toString() : `${n.toString()}/${d.toString()}`;
}

function floorDivBigInt(a, b) {
  const q = a / b;
  const r = a % b;
  return r !== 0n && a < 0n ? q - 1n : q;
}

export function bigintIsqrt(n) {
  const N = BigInt(n);
  if (N < 0n) throw new RangeError('Negative argument to bigintIsqrt');
  if (N < 2n) return N;
  let x = 1n << (BigInt(N.toString(2).length + 1) >> 1n);
  while (true) {
    const y = (x + N / x) >> 1n;
    if (y >= x) return x;
    x = y;
  }
}

// ============================================================================
// 1. Greek Euclidean Anthyphairesis Continued-Fraction & Convergent Solver
// ============================================================================

/**
 * Compute exact Greek Euclidean Anthyphairesis continued fraction `[a0; a1, a2, ...]`
 * and convergent sequence `p_k / q_k` for rational `num / den`, verifying unimodular
 * determinant `p_k * q_{k-1} - p_{k-1} * q_k = (-1)^(k-1)` at every step.
 */
export function anthyphairesis(num, den) {
  let [r0, r1] = exactRat(num, den);
  const targetNum = r0;
  const targetDen = r1;

  const coefficients = [];
  while (r1 !== 0n) {
    const a = floorDivBigInt(r0, r1);
    coefficients.push(a);
    const rem = r0 - a * r1;
    r0 = r1;
    r1 = rem;
  }

  // Convergent sequence p_k / q_k
  let pPrev2 = 0n;
  let pPrev1 = 1n;
  let qPrev2 = 1n;
  let qPrev1 = 0n;
  const convergents = [];
  let allDeterminantsValid = true;

  for (let k = 0; k < coefficients.length; k++) {
    const ak = coefficients[k];
    const pk = ak * pPrev1 + pPrev2;
    const qk = ak * qPrev1 + qPrev2;

    // Unimodular invariant: p_k * q_{k-1} - p_{k-1} * q_k === (-1)^(k - 1) for k >= 1
    // Note: at k = 0, pk * qPrev1 - pPrev1 * qk = a0*0 - 1*1 = -1 = (-1)^(-1)
    const det = pk * qPrev1 - pPrev1 * qk;
    const expectedDet = k % 2 === 0 ? -1n : 1n;
    if (det !== expectedDet) {
      allDeterminantsValid = false;
    }

    convergents.push({
      step: k,
      a: ak.toString(),
      p: pk,
      q: qk,
      fraction: `${pk.toString()}/${qk.toString()}`,
      determinant: det.toString(),
    });

    pPrev2 = pPrev1;
    pPrev1 = pk;
    qPrev2 = qPrev1;
    qPrev1 = qk;
  }

  const last = convergents[convergents.length - 1];
  const exactReconstruction = last.p === targetNum && last.q === targetDen;

  const formatted =
    coefficients.length === 1
      ? `[${coefficients[0].toString()}]`
      : `[${coefficients[0].toString()}; ${coefficients
          .slice(1)
          .map((c) => c.toString())
          .join(', ')}]`;

  return {
    reducedInput: `${targetNum.toString()}/${targetDen.toString()}`,
    coefficients,
    coefficientStrings: coefficients.map((c) => c.toString()),
    formatted,
    convergents: convergents.map((c) => ({
      step: c.step,
      a: c.a,
      p: c.p.toString(),
      q: c.q.toString(),
      fraction: c.fraction,
      determinant: c.determinant,
    })),
    unimodularInvariantVerified: allDeterminantsValid,
    exactReconstruction,
    zeroFloatDrift: true,
  };
}

/**
 * Pure BigInt periodic Anthyphairesis of quadratic irrational `sqrt(N)` (`[a0; (a1, ..., am)]`).
 */
export function anthyphairesisSqrt(N, convergentCount = 8) {
  const nBig = BigInt(N);
  const a0 = bigintIsqrt(nBig);
  if (a0 * a0 === nBig) {
    return {
      radicand: nBig.toString(),
      isExactSquare: true,
      a0: a0.toString(),
      period: [],
      convergents: [{ p: a0.toString(), q: '1' }],
    };
  }
  let m = 0n;
  let d = 1n;
  let a = a0;
  const period = [];
  do {
    m = d * a - m;
    d = (nBig - m * m) / d;
    a = (a0 + m) / d;
    period.push(a);
  } while (a !== 2n * a0);

  let pPrev2 = 0n;
  let pPrev1 = 1n;
  let qPrev2 = 1n;
  let qPrev1 = 0n;
  const convergents = [];
  for (let k = 0; k < convergentCount; k++) {
    const ak = k === 0 ? a0 : period[(k - 1) % period.length];
    const pk = ak * pPrev1 + pPrev2;
    const qk = ak * qPrev1 + qPrev2;
    convergents.push({
      step: k,
      p: pk.toString(),
      q: qk.toString(),
      pellResidual: (pk * pk - nBig * qk * qk).toString(),
    });
    pPrev2 = pPrev1;
    pPrev1 = pk;
    qPrev2 = qPrev1;
    qPrev1 = qk;
  }

  return {
    radicand: nBig.toString(),
    isExactSquare: false,
    a0: a0.toString(),
    period: period.map((x) => x.toString()),
    periodLength: period.length,
    convergents,
    zeroFloatDrift: true,
  };
}

// ============================================================================
// 2. Plimpton-322 Babylonian Rational Trigonometry (Quadrance, Spread & 15 Rows)
// ============================================================================

/**
 * Exact BigInt Rational Quadrance `Q(A, B) = (x2 - x1)^2 + (y2 - y1)^2` (or 3D if z provided).
 * Accepts integer BigInt/Number coordinates or exact `[num, den]` rational coordinates!
 */
export function rationalQuadrance(pointA, pointB) {
  const dims = Math.max(pointA.length, pointB.length);
  let sum = [0n, 1n];
  for (let i = 0; i < dims; i++) {
    const ai = pointA[i] !== undefined ? asCoordRat(pointA[i]) : [0n, 1n];
    const bi = pointB[i] !== undefined ? asCoordRat(pointB[i]) : [0n, 1n];
    const diff = exactRatSub(bi, ai);
    sum = exactRatAdd(sum, exactRatMul(diff, diff));
  }
  return sum;
}

/**
 * Exact BigInt Rational Spread `s = Q_opp / Q_hyp` for a right triangle (or from two 2D direction vectors).
 */
export function rationalSpreadFromQuadrances(qOpposite, qHypotenuse) {
  const qo = asCoordRat(qOpposite);
  const qh = asCoordRat(qHypotenuse);
  if (qh[0] === 0n) throw new RangeError('Hypotenuse quadrance cannot be zero');
  return exactRatDiv(qo, qh);
}

/**
 * Wildberger / Babylonian exact 2D line/vector spread:
 * `s(u, v) = (ux*vy - uy*vx)^2 / ((ux^2 + uy^2) * (vx^2 + vy^2))`.
 */
export function rationalVectorSpread(vecU, vecV) {
  const ux = asCoordRat(vecU[0]);
  const uy = asCoordRat(vecU[1]);
  const vx = asCoordRat(vecV[0]);
  const vy = asCoordRat(vecV[1]);

  const det = exactRatSub(exactRatMul(ux, vy), exactRatMul(uy, vx));
  const detSq = exactRatMul(det, det);
  const qu = exactRatAdd(exactRatMul(ux, ux), exactRatMul(uy, uy));
  const qv = exactRatAdd(exactRatMul(vx, vx), exactRatMul(vy, vy));
  return exactRatDiv(detSq, exactRatMul(qu, qv));
}

/**
 * Check whether positive BigInt `n` is a regular Babylonian sexagesimal integer (2^a * 3^b * 5^c).
 */
export function isRegularSexagesimal(n) {
  let x = BigInt(n);
  if (x <= 0n) return false;
  while (x % 2n === 0n) x /= 2n;
  while (x % 3n === 0n) x /= 3n;
  while (x % 5n === 0n) x /= 5n;
  return x === 1n;
}

/**
 * Format an exact rational `num / den` (where `den` is 5-smooth regular sexagesimal!)
 * into exact finite base-60 Babylonian sexagesimal digits (e.g. `1;59,00,15`).
 */
export function formatRegularSexagesimal(num, den) {
  let [n, d] = exactRat(num, den);
  if (!isRegularSexagesimal(d)) {
    throw new Error(`Denominator ${d} is not a regular base-60 integer`);
  }
  const intPart = n / d;
  let rem = n % d;
  const intDigits = [];
  if (intPart === 0n) {
    intDigits.push('0');
  } else {
    let x = intPart;
    while (x > 0n) {
      intDigits.unshift((x % 60n).toString());
      x /= 60n;
    }
  }
  const fracDigits = [];
  while (rem > 0n) {
    rem *= 60n;
    const digit = (rem / d).toString().padStart(2, '0');
    fracDigits.push(digit);
    rem %= d;
  }
  return fracDigits.length > 0
    ? `${intDigits.join(',')};${fracDigits.join(',')}`
    : intDigits.join(',');
}

/**
 * Algorithmically generate and verify ALL 15 canonical regular-sexagesimal rows of the
 * Babylonian Plimpton-322 tablet (c. 1800 BCE) using Buck's exact reciprocal-pair theorem:
 * Every coprime regular sexagesimal pair `(p, q)` with `1 <= q <= 60`, `1 <= p <= 125`,
 * and `9/5 <= p/q <= 12/5`, sorted in strictly descending order of `p/q` (decreasing spread)!
 */
export function generateAndVerifyPlimpton322() {
  const regularUpTo125 = [];
  for (let k = 1n; k <= 125n; k++) {
    if (isRegularSexagesimal(k)) regularUpTo125.push(k);
  }

  const pairs = [];
  for (const p of regularUpTo125) {
    for (const q of regularUpTo125) {
      if (q > 60n || p <= q) continue;
      if (bigintGcd(p, q) !== 1n) continue;
      // Check 9/5 <= p/q <= 12/5 in pure BigInt cross-multiplication:
      // p/q >= 9/5 <=> 5*p >= 9*q, and p/q <= 12/5 <=> 5*p <= 12*q
      if (5n * p >= 9n * q && 5n * p <= 12n * q) {
        pairs.push({ p, q });
      }
    }
  }

  // Sort strictly descending by p/q (`p1 * q2 > p2 * q1`)
  pairs.sort((a, b) => {
    const lhs = a.p * b.q;
    const rhs = b.p * a.q;
    return lhs > rhs ? -1 : lhs < rhs ? 1 : 0;
  });

  if (pairs.length !== 15) {
    throw new Error(`Expected 15 canonical Plimpton-322 pairs, generated ${pairs.length}`);
  }

  const rows = pairs.map(({ p, q }, idx) => {
    const rowNumber = idx + 1;
    const rawB = p * p - q * q;
    const rawL = 2n * p * q;
    const rawD = p * p + q * q;

    // Primitive Pythagorean triple reduction + historical tablet normalization:
    // Row 11 (p=2, q=1 => 3,4,5) is scaled by 15 on Plimpton-322 so l = 60 (1,00_60 -> 45, 60, 75).
    // Row 15 (p=9, q=5 => 56,90,106) reduces by gcd=2 to canonical corrected (28, 45, 53).
    const g = bigintGcd(bigintGcd(rawB, rawL), rawD);
    const primB = rawB / g;
    const primL = rawL / g;
    const primD = rawD / g;

    const scale = rowNumber === 11 ? 15n : 1n;
    const b = primB * scale;
    const l = primL * scale;
    const d = primD * scale;

    const qWidth = b * b;
    const qLength = l * l;
    const qDiagonal = d * d;
    const pythagorasExact = qWidth + qLength === qDiagonal;

    // Column I on Plimpton 322: exact finite base-60 sexagesimal value of d^2 / l^2 = 1 + b^2 / l^2
    const col1Rat = exactRat(qDiagonal, qLength);
    const col1Sexagesimal = formatRegularSexagesimal(col1Rat[0], col1Rat[1]);

    // Rational trigonometry spread s = Q_opp / Q_hyp = b^2 / d^2
    const spread = rationalSpreadFromQuadrances(qWidth, qDiagonal);

    return {
      row: rowNumber,
      p: p.toString(),
      q: q.toString(),
      pRegular: isRegularSexagesimal(p),
      qRegular: isRegularSexagesimal(q),
      b: b.toString(),
      l: l.toString(),
      d: d.toString(),
      bSquared: qWidth.toString(),
      lSquared: qLength.toString(),
      dSquared: qDiagonal.toString(),
      pythagorasVerified: pythagorasExact,
      column1Sexagesimal: col1Sexagesimal,
      spreadRational: exactRatToString(spread),
    };
  });

  const allRowsValid = rows.every(
    (r) => r.pythagorasVerified && r.pRegular && r.qRegular,
  );

  return {
    tablet: 'Plimpton-322',
    rowCount: rows.length,
    allRowsValid,
    zeroFloatDrift: true,
    rows,
  };
}

// ============================================================================
// 3. Ancient Egyptian Dyadic Bitwise Arithmetic & Distinct Unit Fractions
// ============================================================================

/**
 * Ancient Egyptian Rhind-Papyrus dyadic bitwise multiplication (`<< 1n`, `>> 1n`, `& 1n`).
 */
export function egyptianMultiply(a, b) {
  let left = BigInt(a);
  let right = BigInt(b);
  const sign = (left < 0n) !== (right < 0n) ? -1n : 1n;
  left = bigintAbs(left);
  right = bigintAbs(right);

  let product = 0n;
  let powerOfTwo = 1n;
  let doubled = right;
  let remMultiplier = left;
  const steps = [];

  while (remMultiplier > 0n) {
    const selected = (remMultiplier & 1n) === 1n;
    if (selected) {
      product += doubled;
    }
    steps.push({
      powerOfTwo: powerOfTwo.toString(),
      doubledMultiplicand: doubled.toString(),
      selected,
    });
    doubled <<= 1n;
    powerOfTwo <<= 1n;
    remMultiplier >>= 1n;
  }

  const signedProduct = sign * product;
  return {
    product: signedProduct,
    productString: signedProduct.toString(),
    exactVerified: signedProduct === BigInt(a) * BigInt(b),
    steps,
  };
}

/**
 * Ancient Egyptian Rhind-Papyrus dyadic bitwise division (doubling table + greedy reverse subtraction).
 * Uses ONLY bitwise shifts (`<< 1n`), addition, and subtraction inside the division kernel!
 */
export function egyptianDivide(dividendInput, divisorInput) {
  const dividend = BigInt(dividendInput);
  const divisor = BigInt(divisorInput);
  if (divisor <= 0n) throw new RangeError('Divisor must be a positive BigInt');
  if (dividend < 0n) throw new RangeError('Dividend must be a non-negative BigInt');

  const table = [];
  let mult = 1n;
  let val = divisor;
  while (val <= dividend) {
    table.push({ multiplier: mult, value: val });
    mult <<= 1n;
    val <<= 1n;
  }

  let quotient = 0n;
  let remainder = dividend;
  const selectedMultipliers = [];

  for (let i = table.length - 1; i >= 0; i--) {
    if (remainder >= table[i].value) {
      remainder -= table[i].value;
      quotient += table[i].multiplier;
      selectedMultipliers.push(table[i].multiplier.toString());
    }
  }

  return {
    quotient,
    remainder,
    quotientString: quotient.toString(),
    remainderString: remainder.toString(),
    selectedMultipliers,
    exactVerified: quotient * divisor + remainder === dividend && remainder < divisor,
  };
}

/**
 * Verify that an array of BigInt denominators `[d1, d2, ...]` consists of strictly distinct
 * positive integers `> 1` whose exact rational sum `1/d1 + 1/d2 + ...` equals `targetNum / targetDen`.
 */
export function verifyUnitFractionSum(targetNum, targetDen, denominators, integerPart = 0n) {
  const target = exactRat(targetNum, targetDen);
  let acc = exactRat(integerPart, 1n);
  const seen = new Set();
  let strictlyIncreasing = true;

  for (let i = 0; i < denominators.length; i++) {
    const d = BigInt(denominators[i]);
    if (d <= 1n) return false;
    const key = d.toString();
    if (seen.has(key)) return false;
    seen.add(key);
    if (i > 0 && d <= BigInt(denominators[i - 1])) {
      strictlyIncreasing = false;
    }
    acc = exactRatAdd(acc, [1n, d]);
  }

  return strictlyIncreasing && acc[0] === target[0] && acc[1] === target[1];
}

/**
 * Exact Ancient Egyptian `2 / n` Recto Table unit-fraction decomposition for odd `n >= 3`:
 * Finds minimal-length canonical Rhind-style 2-term identity (`2/n = 1/a + 1/b` via divisors of `n`)
 * and verifies exact BigInt rational sum!
 * Mathematical theorem: For every odd `n >= 3`, choosing the largest proper divisor `d` of `n`
 * (or `d = 1` when `n` is prime) yields `2/n = 1/((n + d)/2 * (n/d) / ...)` -> specifically:
 * Let `n = u * v` with `u >= v >= 1` (both odd). Let `k = (u + v) / 2`.
 * Wait: `1 / (k * v) + 1 / (k * u) = (u + v) / (k * u * v) = (2 * k) / (k * n) = 2 / n`!!
 * Since `u > v` whenever `n > 1` (`u = n, v = 1` if prime, or smallest prime factor `p` -> `u = n/p * p`?
 * Even better: let `p` be the smallest prime factor of `n`, set `m = n / p`, then:
 * `2 / (p * m) = 1 / (((p + 1)/2) * m) + 1 / (((p + 1)/2) * p * m)`!).
 */
export function egyptianTwoOverN(nInput) {
  const n = BigInt(nInput);
  if (n < 3n || (n & 1n) === 0n) {
    throw new RangeError('Rhind 2/n decomposition requires an odd integer n >= 3');
  }

  // Find smallest odd prime factor `p` of `n` (`p = n` if `n` is prime)
  let smallestFactor = n;
  for (let f = 3n; f * f <= n; f += 2n) {
    if (n % f === 0n) {
      smallestFactor = f;
      break;
    }
  }

  const m = n / smallestFactor;
  const halfPlus = (smallestFactor + 1n) >> 1n;
  const d1 = halfPlus * m;
  const d2 = halfPlus * smallestFactor * m;
  const denominators = [d1, d2];

  const verified = verifyUnitFractionSum(2n, n, denominators, 0n);
  if (!verified) {
    throw new Error(`Internal Rhind 2/${n} verification failed`);
  }

  return {
    input: `2/${n.toString()}`,
    denominators: denominators.map((d) => d.toString()),
    expression: denominators.map((d) => `1/${d.toString()}`).join(' + '),
    distinctDenominators: true,
    exactSumVerified: verified,
    zeroFloatDrift: true,
  };
}

/**
 * General Fibonacci-Sylvester greedy exact Egyptian unit-fraction decomposition
 * for any positive rational `num / den`, returning optional `integerPart` + strictly increasing
 * distinct unit fractions `1/d1 + 1/d2 + ...` verified by exact BigInt rational addition.
 */
export function egyptianUnitFractions(numInput, denInput) {
  let [p, q] = exactRat(numInput, denInput);
  if (p <= 0n) {
    throw new RangeError('Egyptian unit-fraction decomposition requires a positive rational');
  }

  // Use canonical Rhind 2/n rule directly when reduced fraction is 2 / odd
  if (p === 2n && q >= 3n && (q & 1n) === 1n) {
    const rhind = egyptianTwoOverN(q);
    return {
      reducedInput: `2/${q.toString()}`,
      integerPart: '0',
      denominators: rhind.denominators,
      expression: rhind.expression,
      distinctDenominators: true,
      exactSumVerified: rhind.exactSumVerified,
      zeroFloatDrift: true,
    };
  }

  const integerPart = p / q;
  p %= q;

  const denominators = [];
  while (p > 0n) {
    // Ceiling division: ceil(q / p) = (q + p - 1) / p
    const d = (q + p - 1n) / p;
    denominators.push(d);
    // p/q - 1/d = (p*d - q) / (q*d)
    [p, q] = exactRat(p * d - q, q * d);
  }

  const verified = verifyUnitFractionSum(numInput, denInput, denominators, integerPart);
  if (!verified) {
    throw new Error(`Internal Egyptian unit-fraction sum verification failed for ${numInput}/${denInput}`);
  }

  const unitTerms = denominators.map((d) => `1/${d.toString()}`);
  const parts = integerPart > 0n ? [integerPart.toString(), ...unitTerms] : unitTerms;

  return {
    reducedInput: exactRatToString(exactRat(numInput, denInput)),
    integerPart: integerPart.toString(),
    denominators: denominators.map((d) => d.toString()),
    expression: parts.join(' + '),
    distinctDenominators: true,
    exactSumVerified: verified,
    zeroFloatDrift: true,
  };
}
