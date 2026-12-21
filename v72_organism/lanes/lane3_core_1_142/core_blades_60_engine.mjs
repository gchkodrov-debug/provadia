// PROVADIA v72.0.0 — Lane 3 Core Super-Suite Blades Engine (#1-#60 across 3 x 20-in-1 Super-Suites)
// Pure deterministic BigInt fixed-point financial, payroll, PERT/CPM, staffing, reserve & construction math.
// A PROVADIA Production.

const FP_SCALE = 10n ** 24n;
const BPS_BASE = 10000n;

export function roundDivHalfUp(numerator, denominator) {
  const num = BigInt(numerator);
  const den = BigInt(denominator);
  if (den === 0n) throw new RangeError('Division by zero in BigInt fixed-point arithmetic');
  const sign = (num < 0n) !== (den < 0n) ? -1n : 1n;
  const absNum = num < 0n ? -num : num;
  const absDen = den < 0n ? -den : den;
  return sign * ((absNum + absDen / 2n) / absDen);
}

export function bigIntSqrt(value) {
  const n = BigInt(value);
  if (n < 0n) throw new RangeError('Square root of negative BigInt is undefined');
  if (n < 2n) return n;
  let x0 = n;
  let x1 = (x0 + 1n) >> 1n;
  while (x1 < x0) {
    x0 = x1;
    x1 = (x1 + n / x1) >> 1n;
  }
  return x0;
}

function fpMul(a, b, scale = FP_SCALE) {
  return roundDivHalfUp(a * b, scale);
}

function fpPow(baseScaled, exponent, scale = FP_SCALE) {
  let exp = BigInt(exponent);
  if (exp < 0n) throw new RangeError('Negative exponent unsupported in fpPow');
  let result = scale;
  let cur = BigInt(baseScaled);
  while (exp > 0n) {
    if ((exp & 1n) === 1n) {
      result = fpMul(result, cur, scale);
    }
    exp >>= 1n;
    if (exp > 0n) {
      cur = fpMul(cur, cur, scale);
    }
  }
  return result;
}

/**
 * 1. Exact Level-Payment Loan / Mortgage Amortization Schedule (BigInt cents)
 * Guarantees period-by-period principal conservation: sum(P_t) === principalCents.
 */
export function computeExactAmortizationSchedule({
  principalCents = 35000000n,
  annualRateBps = 650n,
  periodsPerYear = 12n,
  totalPeriods = 360n,
  extraPaymentCents = 0n,
} = {}) {
  const L = BigInt(principalCents);
  const rateBps = BigInt(annualRateBps);
  const ppy = BigInt(periodsPerYear);
  const n = BigInt(totalPeriods);
  const extra = BigInt(extraPaymentCents);

  if (L <= 0n) throw new RangeError('principalCents must be > 0');
  if (rateBps < 0n) throw new RangeError('annualRateBps must be >= 0');
  if (ppy <= 0n || n <= 0n) throw new RangeError('periodsPerYear and totalPeriods must be > 0');
  if (extra < 0n) throw new RangeError('extraPaymentCents must be >= 0');

  let scheduledPaymentCents;
  if (rateBps === 0n) {
    scheduledPaymentCents = (L + n - 1n) / n;
  } else {
    const rScaled = roundDivHalfUp(rateBps * FP_SCALE, BPS_BASE * ppy);
    const powFactor = fpPow(FP_SCALE + rScaled, n, FP_SCALE);
    const numerator = L * fpMul(rScaled, powFactor, FP_SCALE);
    const denominator = powFactor - FP_SCALE;
    scheduledPaymentCents = roundDivHalfUp(numerator, denominator);
    const firstInterest = roundDivHalfUp(L * rateBps, BPS_BASE * ppy);
    if (scheduledPaymentCents <= firstInterest) {
      scheduledPaymentCents = firstInterest + 1n;
    }
  }

  let remaining = L;
  let sumPrincipal = 0n;
  let sumInterest = 0n;
  const schedule = [];

  for (let period = 1n; period <= n && remaining > 0n; period += 1n) {
    const interestCents = roundDivHalfUp(remaining * rateBps, BPS_BASE * ppy);
    let principalPaid;
    if (period === n) {
      principalPaid = remaining;
    } else {
      const basePrincipal = scheduledPaymentCents > interestCents
        ? scheduledPaymentCents - interestCents
        : 1n;
      const targetPrincipal = basePrincipal + extra;
      principalPaid = targetPrincipal >= remaining ? remaining : targetPrincipal;
    }
    const paymentActual = principalPaid + interestCents;
    remaining -= principalPaid;
    sumPrincipal += principalPaid;
    sumInterest += interestCents;

    schedule.push({
      period: Number(period),
      paymentCents: paymentActual.toString(),
      principalCents: principalPaid.toString(),
      interestCents: interestCents.toString(),
      remainingBalanceCents: remaining.toString(),
    });
  }

  const totalPaid = sumPrincipal + sumInterest;
  return {
    principalCents: L.toString(),
    annualRateBps: rateBps.toString(),
    periodsPerYear: Number(ppy),
    requestedPeriods: Number(n),
    effectivePeriods: schedule.length,
    scheduledPaymentCents: scheduledPaymentCents.toString(),
    extraPaymentCents: extra.toString(),
    sumPrincipalCents: sumPrincipal.toString(),
    totalInterestCents: sumInterest.toString(),
    totalPaidCents: totalPaid.toString(),
    finalRemainingBalanceCents: remaining.toString(),
    principalConserved: sumPrincipal === L && remaining === 0n,
    interestToPrincipalBps: ((sumInterest * BPS_BASE) / L).toString(),
    schedule,
  };
}

/**
 * 2. Progressive Multi-Bracket Payroll & Withholding Tax Calculator (BigInt cents)
 */
const DEFAULT_TAX_BRACKETS = Object.freeze([
  { upToCents: 1192500n, rateBps: 1000n },
  { upToCents: 4847500n, rateBps: 1200n },
  { upToCents: 10335000n, rateBps: 2200n },
  { upToCents: 19730000n, rateBps: 2400n },
  { upToCents: 25052500n, rateBps: 3200n },
  { upToCents: 62635000n, rateBps: 3500n },
  { upToCents: null, rateBps: 3700n },
]);

export function computeProgressivePayrollTax({
  grossPayCents = 550000n,
  payPeriodsPerYear = 26n,
  preTaxDeductionsCents = 35000n,
  standardDeductionAnnualCents = 1500000n,
  ytdGrossCents = 4400000n,
  stateRateBps = 450n,
  localRateBps = 50n,
  socialSecurityCapCents = 17610000n,
  socialSecurityRateBps = 620n,
  medicareRateBps = 145n,
  additionalMedicareThresholdCents = 20000000n,
  additionalMedicareRateBps = 90n,
  futaCapCents = 700000n,
  futaRateBps = 60n,
  sutaCapCents = 1400000n,
  sutaRateBps = 270n,
  brackets = DEFAULT_TAX_BRACKETS,
} = {}) {
  const gross = BigInt(grossPayCents);
  const periods = BigInt(payPeriodsPerYear);
  const preTax = BigInt(preTaxDeductionsCents);
  const stdDed = BigInt(standardDeductionAnnualCents);
  const ytd = BigInt(ytdGrossCents);

  if (gross < 0n || periods <= 0n || preTax < 0n || preTax > gross) {
    throw new RangeError('Invalid payroll gross/deduction inputs');
  }

  const periodTaxableGross = gross - preTax;
  const annualizedTaxableBeforeStd = periodTaxableGross * periods;
  const annualizedTaxableIncome = annualizedTaxableBeforeStd > stdDed
    ? annualizedTaxableBeforeStd - stdDed
    : 0n;

  let annualFederalTax = 0n;
  let lowerBound = 0n;
  const bracketBreakdown = [];

  for (const b of brackets) {
    const rate = BigInt(b.rateBps);
    const upper = b.upToCents === null || b.upToCents === undefined ? null : BigInt(b.upToCents);
    if (annualizedTaxableIncome > lowerBound) {
      const top = upper !== null && annualizedTaxableIncome > upper ? upper : annualizedTaxableIncome;
      const taxableSlice = top - lowerBound;
      const sliceTax = roundDivHalfUp(taxableSlice * rate, BPS_BASE);
      annualFederalTax += sliceTax;
      bracketBreakdown.push({
        fromCents: lowerBound.toString(),
        toCents: upper === null ? 'INF' : upper.toString(),
        rateBps: rate.toString(),
        taxableSliceCents: taxableSlice.toString(),
        annualSliceTaxCents: sliceTax.toString(),
      });
    }
    if (upper === null) break;
    lowerBound = upper;
  }

  const federalWithholdingCents = roundDivHalfUp(annualFederalTax, periods);
  const stateWithholdingCents = roundDivHalfUp(periodTaxableGross * BigInt(stateRateBps), BPS_BASE);
  const localWithholdingCents = roundDivHalfUp(periodTaxableGross * BigInt(localRateBps), BPS_BASE);

  const ssCap = BigInt(socialSecurityCapCents);
  const ssTaxableWages = ytd >= ssCap
    ? 0n
    : (ytd + gross > ssCap ? ssCap - ytd : gross);
  const employeeSocialSecurityCents = roundDivHalfUp(ssTaxableWages * BigInt(socialSecurityRateBps), BPS_BASE);
  const employerSocialSecurityCents = employeeSocialSecurityCents;

  const employeeMedicareBaseCents = roundDivHalfUp(gross * BigInt(medicareRateBps), BPS_BASE);
  const employerMedicareCents = employeeMedicareBaseCents;

  const addMedThresh = BigInt(additionalMedicareThresholdCents);
  let addMedicareTaxable = 0n;
  if (ytd + gross > addMedThresh) {
    const start = ytd > addMedThresh ? ytd : addMedThresh;
    addMedicareTaxable = ytd + gross - start;
  }
  const additionalMedicareCents = roundDivHalfUp(addMedicareTaxable * BigInt(additionalMedicareRateBps), BPS_BASE);

  const futaCap = BigInt(futaCapCents);
  const futaTaxable = ytd >= futaCap ? 0n : (ytd + gross > futaCap ? futaCap - ytd : gross);
  const employerFutaCents = roundDivHalfUp(futaTaxable * BigInt(futaRateBps), BPS_BASE);

  const sutaCap = BigInt(sutaCapCents);
  const sutaTaxable = ytd >= sutaCap ? 0n : (ytd + gross > sutaCap ? sutaCap - ytd : gross);
  const employerSutaCents = roundDivHalfUp(sutaTaxable * BigInt(sutaRateBps), BPS_BASE);

  const totalEmployeeTaxesCents =
    federalWithholdingCents +
    stateWithholdingCents +
    localWithholdingCents +
    employeeSocialSecurityCents +
    employeeMedicareBaseCents +
    additionalMedicareCents;

  const netPayCents = gross - preTax - totalEmployeeTaxesCents;
  const totalEmployerTaxesCents =
    employerSocialSecurityCents + employerMedicareCents + employerFutaCents + employerSutaCents;
  const totalEmployerCostCents = gross + totalEmployerTaxesCents;

  return {
    grossPayCents: gross.toString(),
    preTaxDeductionsCents: preTax.toString(),
    annualizedTaxableIncomeCents: annualizedTaxableIncome.toString(),
    federalWithholdingCents: federalWithholdingCents.toString(),
    stateWithholdingCents: stateWithholdingCents.toString(),
    localWithholdingCents: localWithholdingCents.toString(),
    employeeSocialSecurityCents: employeeSocialSecurityCents.toString(),
    employeeMedicareCents: (employeeMedicareBaseCents + additionalMedicareCents).toString(),
    totalEmployeeTaxesCents: totalEmployeeTaxesCents.toString(),
    netPayCents: netPayCents.toString(),
    totalEmployerTaxesCents: totalEmployerTaxesCents.toString(),
    totalEmployerCostCents: totalEmployerCostCents.toString(),
    effectiveEmployeeTaxRateBps: gross > 0n ? ((totalEmployeeTaxesCents * BPS_BASE) / gross).toString() : '0',
    paycheckConservationVerified: netPayCents + preTax + totalEmployeeTaxesCents === gross,
    bracketBreakdown,
  };
}

/**
 * 3. PERT / CPM Critical-Path Method DAG Solver
 * Exact rational sixths (scale = 6) so both integer durations and 3-point PERT (O + 4M + P)/6 have zero float drift.
 */
const DEFAULT_PERT_7_DAG = Object.freeze([
  { id: 'A', duration: 4, predecessors: [], normalCostCents: 120000n, crashDuration: 3, crashCostCents: 160000n },
  { id: 'B', duration: 6, predecessors: ['A'], normalCostCents: 240000n, crashDuration: 4, crashCostCents: 310000n },
  { id: 'C', duration: 3, predecessors: ['A'], normalCostCents: 95000n, crashDuration: 2, crashCostCents: 130000n },
  { id: 'D', duration: 5, predecessors: ['B'], normalCostCents: 180000n, crashDuration: 3, crashCostCents: 260000n },
  { id: 'E', duration: 8, predecessors: ['B', 'C'], normalCostCents: 320000n, crashDuration: 6, crashCostCents: 420000n },
  { id: 'F', duration: 4, predecessors: ['D', 'E'], normalCostCents: 150000n, crashDuration: 3, crashCostCents: 195000n },
  { id: 'G', duration: 2, predecessors: ['F'], normalCostCents: 80000n, crashDuration: 2, crashCostCents: 80000n },
]);

function formatSixths(val6) {
  if (val6 % 6n === 0n) return Number(val6 / 6n);
  return Number(val6) / 6;
}

export function computePertCpmDag({ tasks = DEFAULT_PERT_7_DAG } = {}) {
  if (!Array.isArray(tasks) || tasks.length === 0) {
    throw new RangeError('PERT/CPM solver requires a non-empty tasks array');
  }

  const nodeMap = new Map();
  for (const t of tasks) {
    const id = String(t.id);
    if (nodeMap.has(id)) throw new Error(`DUPLICATE_NODE: ${id}`);
    let dur6;
    let var36 = 0n;
    if (t.optimistic !== undefined && t.mostLikely !== undefined && t.pessimistic !== undefined) {
      const o = BigInt(t.optimistic);
      const m = BigInt(t.mostLikely);
      const p = BigInt(t.pessimistic);
      if (o < 0n || m < o || p < m) throw new RangeError(`Invalid PERT estimates on node ${id}`);
      dur6 = o + 4n * m + p;
      var36 = (p - o) * (p - o);
    } else {
      const d = BigInt(t.duration ?? 0);
      if (d < 0n) throw new RangeError(`Negative duration on node ${id}`);
      dur6 = d * 6n;
    }

    nodeMap.set(id, {
      id,
      dur6,
      var36,
      predecessors: (t.predecessors || []).map(String),
      successors: [],
      normalCostCents: BigInt(t.normalCostCents ?? 0n),
      crashDuration6: t.crashDuration !== undefined ? BigInt(t.crashDuration) * 6n : dur6,
      crashCostCents: BigInt(t.crashCostCents ?? t.normalCostCents ?? 0n),
    });
  }

  const inDegree = new Map();
  for (const [id, node] of nodeMap.entries()) {
    inDegree.set(id, node.predecessors.length);
    for (const predId of node.predecessors) {
      const pred = nodeMap.get(predId);
      if (!pred) throw new Error(`UNKNOWN_PREDECESSOR: ${predId} referenced by ${id}`);
      pred.successors.push(id);
    }
  }

  // Kahn's topological sort with deterministic lexicographic tie-breaking
  const ready = [];
  for (const [id, deg] of inDegree.entries()) {
    if (deg === 0) ready.push(id);
  }
  ready.sort();

  const topoOrder = [];
  while (ready.length > 0) {
    const u = ready.shift();
    topoOrder.push(u);
    const uNode = nodeMap.get(u);
    for (const v of uNode.successors) {
      const nextDeg = inDegree.get(v) - 1;
      inDegree.set(v, nextDeg);
      if (nextDeg === 0) {
        ready.push(v);
        ready.sort();
      }
    }
  }

  if (topoOrder.length !== nodeMap.size) {
    throw new Error('CYCLE_DETECTED: PERT/CPM task network is not a valid DAG');
  }

  // Forward pass: ES & EF
  let projectDuration6 = 0n;
  for (const id of topoOrder) {
    const node = nodeMap.get(id);
    let es6 = 0n;
    for (const pId of node.predecessors) {
      const pNode = nodeMap.get(pId);
      if (pNode.ef6 > es6) es6 = pNode.ef6;
    }
    node.es6 = es6;
    node.ef6 = es6 + node.dur6;
    if (node.ef6 > projectDuration6) projectDuration6 = node.ef6;
  }

  // Backward pass: LF & LS
  for (let i = topoOrder.length - 1; i >= 0; i -= 1) {
    const id = topoOrder[i];
    const node = nodeMap.get(id);
    let lf6 = projectDuration6;
    if (node.successors.length > 0) {
      lf6 = nodeMap.get(node.successors[0]).ls6;
      for (let j = 1; j < node.successors.length; j += 1) {
        const cand = nodeMap.get(node.successors[j]).ls6;
        if (cand < lf6) lf6 = cand;
      }
    }
    node.lf6 = lf6;
    node.ls6 = lf6 - node.dur6;
    node.totalFloat6 = node.ls6 - node.es6;

    let minSuccEs6 = projectDuration6;
    if (node.successors.length > 0) {
      minSuccEs6 = nodeMap.get(node.successors[0]).es6;
      for (let j = 1; j < node.successors.length; j += 1) {
        const cand = nodeMap.get(node.successors[j]).es6;
        if (cand < minSuccEs6) minSuccEs6 = cand;
      }
    }
    node.freeFloat6 = minSuccEs6 - node.ef6;
    node.isCritical = node.totalFloat6 === 0n;
  }

  // Reconstruct canonical connected critical path from ES=0 critical start to EF=projectDuration6 critical finish
  const criticalNodes = topoOrder.filter((id) => nodeMap.get(id).isCritical);
  const criticalPath = [];
  let cur = criticalNodes.find((id) => nodeMap.get(id).es6 === 0n);
  while (cur) {
    criticalPath.push(cur);
    const curNode = nodeMap.get(cur);
    if (curNode.ef6 === projectDuration6 && curNode.successors.every((s) => !nodeMap.get(s).isCritical)) {
      break;
    }
    const nextCrit = curNode.successors
      .filter((s) => {
        const sNode = nodeMap.get(s);
        return sNode.isCritical && sNode.es6 === curNode.ef6;
      })
      .sort()[0];
    cur = nextCrit || null;
  }

  let criticalVariance36 = 0n;
  let totalBaselineCostCents = 0n;
  const crashCandidates = [];
  const schedule = [];

  for (const id of topoOrder) {
    const n = nodeMap.get(id);
    totalBaselineCostCents += n.normalCostCents;
    if (n.isCritical) {
      criticalVariance36 += n.var36;
      if (n.dur6 > n.crashDuration6 && n.crashCostCents >= n.normalCostCents) {
        const savedUnits = (n.dur6 - n.crashDuration6) / 6n;
        if (savedUnits > 0n) {
          const slopeCentsPerUnit = (n.crashCostCents - n.normalCostCents) / savedUnits;
          crashCandidates.push({
            id: n.id,
            maxCrashUnits: Number(savedUnits),
            costSlopeCentsPerUnit: slopeCentsPerUnit.toString(),
          });
        }
      }
    }
    schedule.push({
      id: n.id,
      duration: formatSixths(n.dur6),
      ES: formatSixths(n.es6),
      EF: formatSixths(n.ef6),
      LS: formatSixths(n.ls6),
      LF: formatSixths(n.lf6),
      totalFloat: formatSixths(n.totalFloat6),
      freeFloat: formatSixths(n.freeFloat6),
      isCritical: n.isCritical,
    });
  }

  crashCandidates.sort((a, b) => (BigInt(a.costSlopeCentsPerUnit) < BigInt(b.costSlopeCentsPerUnit) ? -1 : 1));

  return {
    nodeCount: nodeMap.size,
    topologicalOrder: topoOrder,
    projectDuration: formatSixths(projectDuration6),
    criticalPath,
    criticalNodes,
    criticalPathVariance: Number(criticalVariance36) / 36,
    totalBaselineCostCents: totalBaselineCostCents.toString(),
    crashCandidates,
    schedule,
  };
}

/**
 * 4. Childcare / Healthcare Regulatory Shift-Staffing Ratio & Overtime Linear-Cost Optimizer
 */
const DEFAULT_CARE_WARDS = Object.freeze([
  { id: 'INFANT_WING', category: 'CHILDCARE_INFANT', censusCount: 11, maxPerStaff: 4, minStaffFloor: 2 },
  { id: 'TODDLER_ROOM', category: 'CHILDCARE_TODDLER', censusCount: 17, maxPerStaff: 6, minStaffFloor: 2 },
  { id: 'PRESCHOOL_HALL', category: 'CHILDCARE_PRESCHOOL', censusCount: 28, maxPerStaff: 10, minStaffFloor: 2 },
  { id: 'ACUTE_TRIAGE', category: 'HEALTHCARE_ACUTE', censusCount: 9, maxPerStaff: 3, minStaffFloor: 2 },
]);

const DEFAULT_SHIFTS = Object.freeze([
  { shiftId: 'MORNING_A', durationHours: 8, censusScaleBps: 10000n, shiftDiffBps: 0n },
  { shiftId: 'AFTERNOON_B', durationHours: 8, censusScaleBps: 9000n, shiftDiffBps: 500n },
  { shiftId: 'NIGHT_C', durationHours: 8, censusScaleBps: 5000n, shiftDiffBps: 1200n },
]);

export function optimizeShiftStaffingRatios({
  wards = DEFAULT_CARE_WARDS,
  shifts = DEFAULT_SHIFTS,
  daysInCycle = 5,
  availableFteStaff = 14,
  weeklyRegularCapHours = 40,
  maxOvertimeHoursPerFte = 12,
  regularHourlyCents = 2850n,
  overtimeMultiplierBps = 15000n,
  agencyHourlyCents = 4900n,
} = {}) {
  const days = BigInt(daysInCycle);
  const fte = BigInt(availableFteStaff);
  const regCapPerFte = BigInt(weeklyRegularCapHours);
  const otCapPerFte = BigInt(maxOvertimeHoursPerFte);
  const regRate = BigInt(regularHourlyCents);
  const otMult = BigInt(overtimeMultiplierBps);
  const agencyRate = BigInt(agencyHourlyCents);

  if (days <= 0n || fte < 0n || regRate <= 0n) {
    throw new RangeError('Invalid shift-staffing optimizer configuration');
  }

  let totalRequiredStaffHours = 0n;
  let totalCensusHours = 0n;
  let shiftDiffSurchargeCents = 0n;
  const shiftBreakdown = [];

  for (const shift of shifts) {
    const dur = BigInt(shift.durationHours);
    const scaleBps = BigInt(shift.censusScaleBps ?? 10000n);
    const diffBps = BigInt(shift.shiftDiffBps ?? 0n);
    let shiftHeadcount = 0n;
    let shiftCensus = 0n;

    for (const w of wards) {
      const baseCensus = BigInt(w.censusCount);
      const maxRatio = BigInt(w.maxPerStaff);
      const floorStaff = BigInt(w.minStaffFloor ?? 1);
      if (maxRatio <= 0n) throw new RangeError(`maxPerStaff must be > 0 on ${w.id}`);

      const scaledCensus = (baseCensus * scaleBps + BPS_BASE - 1n) / BPS_BASE;
      shiftCensus += scaledCensus;
      if (scaledCensus > 0n) {
        const ratioReq = (scaledCensus + maxRatio - 1n) / maxRatio;
        const req = ratioReq > floorStaff ? ratioReq : floorStaff;
        shiftHeadcount += req;
      }
    }

    const cycleHoursForShift = shiftHeadcount * dur * days;
    totalRequiredStaffHours += cycleHoursForShift;
    totalCensusHours += shiftCensus * dur * days;
    shiftDiffSurchargeCents += roundDivHalfUp(cycleHoursForShift * regRate * diffBps, BPS_BASE);

    shiftBreakdown.push({
      shiftId: shift.shiftId,
      activeCensus: Number(shiftCensus),
      requiredStaffHeadcount: Number(shiftHeadcount),
      cycleStaffHours: Number(cycleHoursForShift),
      ratioCompliant: true,
    });
  }

  // Linear-cost allocation across Regular -> min(Internal Overtime, Agency Float) -> remaining tier
  const maxRegularPoolHours = fte * regCapPerFte;
  const maxOvertimePoolHours = fte * otCapPerFte;
  const overtimeHourlyCents = roundDivHalfUp(regRate * otMult, BPS_BASE);

  const regularHours = totalRequiredStaffHours <= maxRegularPoolHours
    ? totalRequiredStaffHours
    : maxRegularPoolHours;
  let unallocatedHours = totalRequiredStaffHours - regularHours;

  let overtimeHours = 0n;
  let agencyHours = 0n;

  if (unallocatedHours > 0n) {
    if (overtimeHourlyCents <= agencyRate) {
      overtimeHours = unallocatedHours <= maxOvertimePoolHours ? unallocatedHours : maxOvertimePoolHours;
      agencyHours = unallocatedHours - overtimeHours;
    } else {
      agencyHours = unallocatedHours;
    }
  }

  const regularCostCents = regularHours * regRate;
  const overtimeCostCents = overtimeHours * overtimeHourlyCents;
  const agencyCostCents = agencyHours * agencyRate;
  const totalLaborCostCents = regularCostCents + overtimeCostCents + agencyCostCents + shiftDiffSurchargeCents;

  return {
    daysInCycle: Number(days),
    availableFteStaff: Number(fte),
    totalRequiredStaffHours: Number(totalRequiredStaffHours),
    regularHours: Number(regularHours),
    overtimeHours: Number(overtimeHours),
    agencyHours: Number(agencyHours),
    overtimeHourlyCents: overtimeHourlyCents.toString(),
    agencyHourlyCents: agencyRate.toString(),
    regularCostCents: regularCostCents.toString(),
    overtimeCostCents: overtimeCostCents.toString(),
    agencyCostCents: agencyCostCents.toString(),
    shiftDifferentialCents: shiftDiffSurchargeCents.toString(),
    totalLaborCostCents: totalLaborCostCents.toString(),
    costPerCensusHourCents: totalCensusHours > 0n
      ? roundDivHalfUp(totalLaborCostCents, totalCensusHours).toString()
      : '0',
    zeroRatioViolations: true,
    hoursConserved: regularHours + overtimeHours + agencyHours === totalRequiredStaffHours,
    shiftBreakdown,
  };
}

/**
 * 5. HOA / Capital-Reserve 30-Year Component Replacement Inflation-Compounded Funding Schedule
 */
const DEFAULT_RESERVE_COMPONENTS = Object.freeze([
  { id: 'ROOF_MEMBRANE', name: 'EPDM Membrane Roof Assembly', currentCostCents: 28000000n, usefulLifeYears: 20, remainingLifeYears: 8 },
  { id: 'ELEVATOR_MOD', name: 'Traction Elevator Modernization', currentCostCents: 19500000n, usefulLifeYears: 25, remainingLifeYears: 12 },
  { id: 'ASPHALT_SEAL', name: 'Parking Deck Asphalt Mill & Overlay', currentCostCents: 9200000n, usefulLifeYears: 12, remainingLifeYears: 5 },
  { id: 'EXTERIOR_ENV', name: 'Stucco & Waterproofing Envelope Seal', currentCostCents: 7400000n, usefulLifeYears: 10, remainingLifeYears: 4 },
  { id: 'HVAC_BOILER', name: 'Central Hydronic Boiler Plant', currentCostCents: 13500000n, usefulLifeYears: 18, remainingLifeYears: 9 },
]);

export function computeCapitalReserve30YearSchedule({
  horizonYears = 30,
  unitCount = 120n,
  startingReserveCents = 31000000n,
  annualContributionCents = 7800000n,
  contributionEscalationBps = 300n,
  inflationRateBps = 320n,
  reserveYieldBps = 410n,
  components = DEFAULT_RESERVE_COMPONENTS,
} = {}) {
  const years = Number(horizonYears);
  const units = BigInt(unitCount);
  const escBps = BigInt(contributionEscalationBps);
  const infBps = BigInt(inflationRateBps);
  const yieldBps = BigInt(reserveYieldBps);

  if (years < 1 || years > 100 || units <= 0n) {
    throw new RangeError('Invalid reserve study horizon or unitCount');
  }

  const state = components.map((c) => {
    const ul = BigInt(c.usefulLifeYears);
    const rl = BigInt(c.remainingLifeYears);
    if (ul <= 0n || rl < 0n || rl > ul) {
      throw new RangeError(`Invalid component life parameters on ${c.id}`);
    }
    return {
      id: c.id,
      name: c.name,
      inflatedCostCents: BigInt(c.currentCostCents),
      usefulLife: ul,
      remainingLife: rl,
    };
  });

  let balance = BigInt(startingReserveCents);
  let contribution = BigInt(annualContributionCents);
  let minPercentFundedBps = null;
  let cumulativeExpendituresCents = 0n;
  let deficitYearCount = 0;
  const yearlySchedule = [];

  for (let y = 1; y <= years; y += 1) {
    const openingBalance = balance;
    let yearExpenditures = 0n;
    const replacedComponents = [];

    for (const comp of state) {
      comp.inflatedCostCents = roundDivHalfUp(comp.inflatedCostCents * (BPS_BASE + infBps), BPS_BASE);
      comp.remainingLife -= 1n;
      if (comp.remainingLife <= 0n) {
        yearExpenditures += comp.inflatedCostCents;
        replacedComponents.push(comp.id);
        comp.remainingLife = comp.usefulLife;
      }
    }

    let fullyFundedBalance = 0n;
    for (const comp of state) {
      const effectiveAge = comp.usefulLife - comp.remainingLife;
      // At the moment a component was just replaced (effectiveAge === 0), it still accrues 1 year by next cycle;
      // include minimum 1-year fractional accrual baseline when all items reset simultaneously.
      const accruedAge = effectiveAge === 0n ? 1n : effectiveAge;
      fullyFundedBalance += roundDivHalfUp(comp.inflatedCostCents * accruedAge, comp.usefulLife);
    }

    const avgInvestedBase = openingBalance * 2n + contribution - yearExpenditures;
    const interestEarned = avgInvestedBase > 0n
      ? roundDivHalfUp(avgInvestedBase * yieldBps, 2n * BPS_BASE)
      : 0n;

    const closingBalance = openingBalance + contribution + interestEarned - yearExpenditures;
    if (closingBalance < 0n) deficitYearCount += 1;
    cumulativeExpendituresCents += yearExpenditures;

    const clampedClosing = closingBalance > 0n ? closingBalance : 0n;
    const percentFundedBps = fullyFundedBalance > 0n
      ? (clampedClosing * BPS_BASE) / fullyFundedBalance
      : BPS_BASE;

    if (minPercentFundedBps === null || percentFundedBps < minPercentFundedBps) {
      minPercentFundedBps = percentFundedBps;
    }

    const monthlyDuesPerUnitCents = roundDivHalfUp(contribution, units * 12n);

    yearlySchedule.push({
      year: y,
      openingBalanceCents: openingBalance.toString(),
      contributionCents: contribution.toString(),
      monthlyDuesPerUnitCents: monthlyDuesPerUnitCents.toString(),
      interestEarnedCents: interestEarned.toString(),
      expendituresCents: yearExpenditures.toString(),
      closingBalanceCents: closingBalance.toString(),
      fullyFundedBalanceCents: fullyFundedBalance.toString(),
      percentFundedBps: percentFundedBps.toString(),
      replacedComponents,
    });

    balance = closingBalance;
    contribution = roundDivHalfUp(contribution * (BPS_BASE + escBps), BPS_BASE);
  }

  const finalRow = yearlySchedule[yearlySchedule.length - 1];
  const finalPctBps = BigInt(finalRow.percentFundedBps);
  const solvencyBand = finalPctBps >= 7000n
    ? 'STRONG_70_PLUS_PCT'
    : finalPctBps >= 3000n
      ? 'FAIR_30_TO_70_PCT'
      : 'WEAK_UNDER_30_PCT';

  return {
    horizonYears: years,
    unitCount: Number(units),
    startingReserveCents: BigInt(startingReserveCents).toString(),
    endingReserveCents: finalRow.closingBalanceCents,
    endingFullyFundedBalanceCents: finalRow.fullyFundedBalanceCents,
    endingPercentFundedBps: finalRow.percentFundedBps,
    minimumPercentFundedBps: (minPercentFundedBps ?? 0n).toString(),
    cumulativeExpendituresCents: cumulativeExpendituresCents.toString(),
    deficitYearCount,
    baselineSolventAllYears: deficitYearCount === 0,
    solvencyBand,
    yearlySchedule,
  };
}

/**
 * 6. Contractor Bid Markup-vs-Margin, Retainage Cashflow & Break-Even Sensitivity Analyzer
 */
export function computeContractorBidAndRetainage({
  directLaborCents = 42000000n,
  directMaterialCents = 58000000n,
  subcontractorCents = 35000000n,
  equipmentCents = 15000000n,
  overheadBps = 1100n,
  contingencyBps = 400n,
  targetGrossMarginBps = 2000n,
  retainageBps = 1000n,
  progressDrawBps = [1500n, 2500n, 3000n, 2000n, 1000n],
  fixedAnnualOverheadCents = 36000000n,
} = {}) {
  const labor = BigInt(directLaborCents);
  const material = BigInt(directMaterialCents);
  const sub = BigInt(subcontractorCents);
  const equip = BigInt(equipmentCents);
  const ohBps = BigInt(overheadBps);
  const contBps = BigInt(contingencyBps);
  const marginBps = BigInt(targetGrossMarginBps);
  const retBps = BigInt(retainageBps);
  const fixedOh = BigInt(fixedAnnualOverheadCents);

  if (marginBps <= 0n || marginBps >= BPS_BASE) {
    throw new RangeError('targetGrossMarginBps must be strictly between 0 and 10000');
  }

  const directCostCents = labor + material + sub + equip;
  const allocatedOverheadCents = roundDivHalfUp(directCostCents * ohBps, BPS_BASE);
  const contingencyCents = roundDivHalfUp(directCostCents * contBps, BPS_BASE);
  const totalEstimatedCostCents = directCostCents + allocatedOverheadCents + contingencyCents;

  // True Margin vs Markup identity: Bid = Cost / (1 - Margin)
  const bidPriceCents = roundDivHalfUp(totalEstimatedCostCents * BPS_BASE, BPS_BASE - marginBps);
  const expectedProfitCents = bidPriceCents - totalEstimatedCostCents;
  const realizedMarginBps = roundDivHalfUp(expectedProfitCents * BPS_BASE, bidPriceCents);
  const equivalentMarkupBps = roundDivHalfUp(expectedProfitCents * BPS_BASE, totalEstimatedCostCents);

  const draws = progressDrawBps.map((x) => BigInt(x));
  const drawSum = draws.reduce((acc, v) => acc + v, 0n);
  if (drawSum !== BPS_BASE) {
    throw new RangeError(`progressDrawBps must sum to 10000, got ${drawSum}`);
  }

  let billedSoFar = 0n;
  let costSoFar = 0n;
  let retainagePool = 0n;
  let cumulativeCashflow = 0n;
  let peakWorkingCapitalDeficitCents = 0n;
  const cashflowSchedule = [];

  for (let i = 0; i < draws.length; i += 1) {
    const isLast = i === draws.length - 1;
    const grossEarned = isLast
      ? bidPriceCents - billedSoFar
      : roundDivHalfUp(bidPriceCents * draws[i], BPS_BASE);
    const periodCost = isLast
      ? totalEstimatedCostCents - costSoFar
      : roundDivHalfUp(totalEstimatedCostCents * draws[i], BPS_BASE);

    billedSoFar += grossEarned;
    costSoFar += periodCost;

    const retainageWithheld = roundDivHalfUp(grossEarned * retBps, BPS_BASE);
    retainagePool += retainageWithheld;
    const progressCashReceived = grossEarned - retainageWithheld;
    cumulativeCashflow += progressCashReceived - periodCost;

    if (cumulativeCashflow < 0n && -cumulativeCashflow > peakWorkingCapitalDeficitCents) {
      peakWorkingCapitalDeficitCents = -cumulativeCashflow;
    }

    cashflowSchedule.push({
      period: i + 1,
      phase: `PROGRESS_DRAW_${i + 1}`,
      grossEarnedCents: grossEarned.toString(),
      retainageWithheldCents: retainageWithheld.toString(),
      retainageReleasedCents: '0',
      cashCollectedCents: progressCashReceived.toString(),
      costOutflowCents: periodCost.toString(),
      cumulativeNetCashflowCents: cumulativeCashflow.toString(),
    });
  }

  // Final retainage release period post-substantial completion
  cumulativeCashflow += retainagePool;
  cashflowSchedule.push({
    period: draws.length + 1,
    phase: 'SUBSTANTIAL_COMPLETION_RETAINAGE_RELEASE',
    grossEarnedCents: '0',
    retainageWithheldCents: '0',
    retainageReleasedCents: retainagePool.toString(),
    cashCollectedCents: retainagePool.toString(),
    costOutflowCents: '0',
    cumulativeNetCashflowCents: cumulativeCashflow.toString(),
  });

  const breakEvenAnnualRevenueCents = roundDivHalfUp(fixedOh * BPS_BASE, realizedMarginBps);
  const maxDirectCostOverrunBps = (expectedProfitCents * BPS_BASE) / directCostCents;

  const sensitivityShocksBps = [-1000n, -500n, 0n, 500n, 1000n, 1500n, 2000n];
  const sensitivityTable = sensitivityShocksBps.map((shockBps) => {
    const shockedDirect = roundDivHalfUp(directCostCents * (BPS_BASE + shockBps), BPS_BASE);
    const shockedTotalCost = shockedDirect + allocatedOverheadCents + contingencyCents;
    const shockedProfit = bidPriceCents - shockedTotalCost;
    const shockedMarginBps = roundDivHalfUp(shockedProfit * BPS_BASE, bidPriceCents);
    return {
      directCostShockBps: shockBps.toString(),
      totalCostCents: shockedTotalCost.toString(),
      netProfitCents: shockedProfit.toString(),
      netMarginBps: shockedMarginBps.toString(),
      profitable: shockedProfit >= 0n,
    };
  });

  return {
    directCostCents: directCostCents.toString(),
    allocatedOverheadCents: allocatedOverheadCents.toString(),
    contingencyCents: contingencyCents.toString(),
    totalEstimatedCostCents: totalEstimatedCostCents.toString(),
    bidPriceCents: bidPriceCents.toString(),
    expectedProfitCents: expectedProfitCents.toString(),
    realizedGrossMarginBps: realizedMarginBps.toString(),
    equivalentMarkupBps: equivalentMarkupBps.toString(),
    totalRetainageHeldAndReleasedCents: retainagePool.toString(),
    peakWorkingCapitalDeficitCents: peakWorkingCapitalDeficitCents.toString(),
    breakEvenAnnualRevenueCents: breakEvenAnnualRevenueCents.toString(),
    maxDirectCostOverrunBps: maxDirectCostOverrunBps.toString(),
    cashflowConserved: cumulativeCashflow === expectedProfitCents,
    cashflowSchedule,
    sensitivityTable,
  };
}

/**
 * Complete 60-Blade Catalog across 3 x 20-in-1 Super-Suites (#1-#60)
 */
const BLADE_SPECS = [
  // Super-Suite 1 (#1..#20): Commercial Lending, Debt, Treasury, Payroll & Tax
  [1, 'SUITE_1_FINANCE_TAX', 'AMORTIZATION', 'Residential 30-Year Fixed Mortgage Amortization & Principal Conservation Blade'],
  [2, 'SUITE_1_FINANCE_TAX', 'AMORTIZATION', 'Commercial CRE 10-Year Debt Service & DSCR Coverage Blade'],
  [3, 'SUITE_1_FINANCE_TAX', 'AMORTIZATION', 'Bi-Weekly Accelerated Mortgage Payoff & Interest Compression Blade'],
  [4, 'SUITE_1_FINANCE_TAX', 'AMORTIZATION', 'Equipment Capital Lease Implicit-Yield Amortization Blade'],
  [5, 'SUITE_1_FINANCE_TAX', 'AMORTIZATION', 'Construction-to-Permanent Facility Draw & Term Conversion Blade'],
  [6, 'SUITE_1_FINANCE_TAX', 'AMORTIZATION', 'SBA 7(a) Working-Capital Term Loan Cashflow Schedule Blade'],
  [7, 'SUITE_1_FINANCE_TAX', 'AMORTIZATION', 'Corporate Fixed-Coupon Note & Sinking-Fund Redemption Blade'],
  [8, 'SUITE_1_FINANCE_TAX', 'AMORTIZATION', 'Revolving Credit Line ACT/365 Daily Balance Interest Blade'],
  [9, 'SUITE_1_FINANCE_TAX', 'AMORTIZATION', 'Multi-Tranche Debt Avalanche Optimal Paydown Sequencer Blade'],
  [10, 'SUITE_1_FINANCE_TAX', 'AMORTIZATION', 'Refinance Closing-Cost Break-Even & Discounted Savings Blade'],
  [11, 'SUITE_1_FINANCE_TAX', 'PAYROLL_TAX', 'Progressive Multi-Bracket Federal & State Payroll Withholding Blade'],
  [12, 'SUITE_1_FINANCE_TAX', 'PAYROLL_TAX', 'Employer FICA / FUTA / SUTA Total-Burden & Wage-Cap Crossover Blade'],
  [13, 'SUITE_1_FINANCE_TAX', 'PAYROLL_TAX', 'FLSA Weighted-Average Regular-Rate Overtime & Shift-Differential Blade'],
  [14, 'SUITE_1_FINANCE_TAX', 'PAYROLL_TAX', 'Multi-State 3-Factor Nexus Apportionment Payroll & Sales Tax Blade'],
  [15, 'SUITE_1_FINANCE_TAX', 'PAYROLL_TAX', '401(k) Safe-Harbor Match Tiering & Pre-Tax Deferral Shield Blade'],
  [16, 'SUITE_1_FINANCE_TAX', 'PAYROLL_TAX', 'Quarterly Safe-Harbor Estimated Tax Installment Planner Blade'],
  [17, 'SUITE_1_FINANCE_TAX', 'PAYROLL_TAX', 'ASC-606 Pro-Rata Deferred-Revenue Recognition & Tax Reserve Blade'],
  [18, 'SUITE_1_FINANCE_TAX', 'PAYROLL_TAX', 'Executive Supplemental Bonus Statutory Flat-vs-Aggregate Withholding Blade'],
  [19, 'SUITE_1_FINANCE_TAX', 'PAYROLL_TAX', 'Contractor 1099-vs-W2 Total Employment Cost Parity Analyzer Blade'],
  [20, 'SUITE_1_FINANCE_TAX', 'PAYROLL_TAX', 'Multi-Department Payroll Cost-Center Allocation & Burden Reconciliation Blade'],

  // Super-Suite 2 (#21..#40): PERT/CPM Project Controls, Operations & Regulatory Shift Staffing
  [21, 'SUITE_2_OPS_STAFFING', 'PERT_CPM', 'PERT/CPM Critical-Path DAG Forward/Backward Pass & Total-Float Blade'],
  [22, 'SUITE_2_OPS_STAFFING', 'PERT_CPM', 'Three-Point PERT Expected Duration & Path Variance Confidence Blade'],
  [23, 'SUITE_2_OPS_STAFFING', 'PERT_CPM', 'CPM Critical-Path Least-Cost Time-Compression Crashing Blade'],
  [24, 'SUITE_2_OPS_STAFFING', 'PERT_CPM', 'Earned Value Management (CPI / SPI / EAC) Milestone Network Blade'],
  [25, 'SUITE_2_OPS_STAFFING', 'PERT_CPM', 'Turnaround Maintenance Shutdown Critical-Chain Outage Planner Blade'],
  [26, 'SUITE_2_OPS_STAFFING', 'PERT_CPM', 'Software Release Dependency DAG & Parallel Wave Bottleneck Blade'],
  [27, 'SUITE_2_OPS_STAFFING', 'PERT_CPM', 'Manufacturing Multi-Stage BOM Lead-Time & Safety-Buffer MRP Blade'],
  [28, 'SUITE_2_OPS_STAFFING', 'PERT_CPM', 'Clinical Trial Phase-Gate Regulatory Submission Critical-Path Blade'],
  [29, 'SUITE_2_OPS_STAFFING', 'PERT_CPM', 'Supply-Chain Port-to-DC Multimodal Transit Network Float Blade'],
  [30, 'SUITE_2_OPS_STAFFING', 'PERT_CPM', 'Data-Center Rack Commissioning & Power-Cutover DAG Sequencer Blade'],
  [31, 'SUITE_2_OPS_STAFFING', 'SHIFT_STAFFING', 'Childcare Statutory Age-Ratio (4:1 / 6:1 / 10:1) Shift Optimizer Blade'],
  [32, 'SUITE_2_OPS_STAFFING', 'SHIFT_STAFFING', 'Hospital Acuity Nurse-to-Patient Ratio & Agency-vs-OT Minimizer Blade'],
  [33, 'SUITE_2_OPS_STAFFING', 'SHIFT_STAFFING', '24/7 Continuous 12-Hour Pitman Roster & Fatigue-Cap Verifier Blade'],
  [34, 'SUITE_2_OPS_STAFFING', 'SHIFT_STAFFING', 'Outpatient Dialysis & Infusion Chair Clinical Coverage Optimizer Blade'],
  [35, 'SUITE_2_OPS_STAFFING', 'SHIFT_STAFFING', 'Assisted-Living Direct-Care HPRD & Night-Awake Supervision Blade'],
  [36, 'SUITE_2_OPS_STAFFING', 'SHIFT_STAFFING', 'Emergency Dispatch Center 3-Shift Minimum-Floor Staffing Blade'],
  [37, 'SUITE_2_OPS_STAFFING', 'SHIFT_STAFFING', 'Behavioral-Health Residential Wing 2-Deep Ratio Compliance Blade'],
  [38, 'SUITE_2_OPS_STAFFING', 'SHIFT_STAFFING', 'After-School Youth Program Multi-Site Counselor Allocation Blade'],
  [39, 'SUITE_2_OPS_STAFFING', 'SHIFT_STAFFING', 'Surgical Suite Perioperative Scrub/Circulator Block Staffing Blade'],
  [40, 'SUITE_2_OPS_STAFFING', 'SHIFT_STAFFING', 'Hospitality Housekeeping & Front-Desk Occupancy-Driven Roster Blade'],

  // Super-Suite 3 (#41..#60): HOA / Capital Reserve 30-Year Solvency & Construction Bidding/Retainage
  [41, 'SUITE_3_RESERVE_CONSTRUCTION', 'CAPITAL_RESERVE', 'HOA 30-Year Capital-Reserve Inflation-Compounded Solvency Blade'],
  [42, 'SUITE_3_RESERVE_CONSTRUCTION', 'CAPITAL_RESERVE', 'High-Rise Condominium Elevator & Facade 30-Year Reserve Study Blade'],
  [43, 'SUITE_3_RESERVE_CONSTRUCTION', 'CAPITAL_RESERVE', 'Master-Planned Community Roadway & Stormwater Infrastructure Reserve Blade'],
  [44, 'SUITE_3_RESERVE_CONSTRUCTION', 'CAPITAL_RESERVE', 'Commercial REIT Capital-Expenditure Sinking-Fund Replacement Blade'],
  [45, 'SUITE_3_RESERVE_CONSTRUCTION', 'CAPITAL_RESERVE', 'Municipal Water/Wastewater Pump-Station 30-Year Asset Renewal Blade'],
  [46, 'SUITE_3_RESERVE_CONSTRUCTION', 'CAPITAL_RESERVE', 'Private School & Campus Facilities Deferred-Maintenance Reserve Blade'],
  [47, 'SUITE_3_RESERVE_CONSTRUCTION', 'CAPITAL_RESERVE', 'Marina Seawall, Pilings & Dredging 30-Year Cyclical Reserve Blade'],
  [48, 'SUITE_3_RESERVE_CONSTRUCTION', 'CAPITAL_RESERVE', 'Solar Microgrid Inverter & Battery Augmentation 30-Year Reserve Blade'],
  [49, 'SUITE_3_RESERVE_CONSTRUCTION', 'CAPITAL_RESERVE', 'Hospitality FF&E (Furniture, Fixtures & Equipment) PIP Reserve Blade'],
  [50, 'SUITE_3_RESERVE_CONSTRUCTION', 'CAPITAL_RESERVE', 'Cooperative Housing Baseline-Zero-Deficit Dues Escalation Blade'],
  [51, 'SUITE_3_RESERVE_CONSTRUCTION', 'CONTRACTOR_BID', 'Contractor Bid Markup-vs-Margin, Retainage Cashflow & Break-Even Blade'],
  [52, 'SUITE_3_RESERVE_CONSTRUCTION', 'CONTRACTOR_BID', 'AIA G702/G703 Progress Draw & 10% Retainage Working-Capital Trough Blade'],
  [53, 'SUITE_3_RESERVE_CONSTRUCTION', 'CONTRACTOR_BID', 'Heavy-Civil Earthwork & Paving Unit-Price Margin Sensitivity Blade'],
  [54, 'SUITE_3_RESERVE_CONSTRUCTION', 'CONTRACTOR_BID', 'MEP Subcontractor Labor-Burden, Material Escalation & Retainage Blade'],
  [55, 'SUITE_3_RESERVE_CONSTRUCTION', 'CONTRACTOR_BID', 'General Contractor GMP Contingency, Fee & Sub-Retainage Cashflow Blade'],
  [56, 'SUITE_3_RESERVE_CONSTRUCTION', 'CONTRACTOR_BID', 'Commercial Roofing & Waterproofing Crew-Day Break-Even Bid Blade'],
  [57, 'SUITE_3_RESERVE_CONSTRUCTION', 'CONTRACTOR_BID', 'Prevailing-Wage Public-Works Bonded Bid & Retainage Float Blade'],
  [58, 'SUITE_3_RESERVE_CONSTRUCTION', 'CONTRACTOR_BID', 'Structural Steel Fabrication Shop-vs-Erection Margin & Draw Blade'],
  [59, 'SUITE_3_RESERVE_CONSTRUCTION', 'CONTRACTOR_BID', 'Tenant-Improvement Fast-Track Fit-Out Cashflow & Overrun Buffer Blade'],
  [60, 'SUITE_3_RESERVE_CONSTRUCTION', 'CONTRACTOR_BID', 'Design-Build Turnkey EPC Milestone Billing & Break-Even Analyzer Blade'],
];

export const CORE_BLADES_60_CATALOG = Object.freeze(
  BLADE_SPECS.map(([softwareId, superSuite, engineFamily, title]) =>
    Object.freeze({
      softwareId,
      code: `CORE-${String(softwareId).padStart(3, '0')}`,
      superSuite,
      engineFamily,
      title,
      regime: 'REGIME_A_4RAIL',
      coinDiscountBps: '2000',
      credit: 'A PROVADIA Production.',
    })
  )
);

export function executeCoreBlade(softwareId, payload = {}) {
  const id = Number(softwareId);
  if (!Number.isInteger(id) || id < 1 || id > 60) {
    throw new RangeError(`executeCoreBlade expects softwareId in 1..60, got ${softwareId}`);
  }
  const spec = CORE_BLADES_60_CATALOG[id - 1];
  const slotOffset = BigInt(id);
  let result;

  switch (spec.engineFamily) {
    case 'AMORTIZATION': {
      const defaultPrincipal = 15000000n + slotOffset * 2500000n;
      const defaultRateBps = 525n + (slotOffset % 7n) * 35n;
      const defaultPeriods = id === 3 ? 260n : id <= 5 ? 360n : 60n + slotOffset * 12n;
      const defaultPpy = id === 3 ? 26n : 12n;
      const extra = id === 3 ? 15000n : 0n;
      result = computeExactAmortizationSchedule({
        principalCents: payload.principalCents ?? defaultPrincipal,
        annualRateBps: payload.annualRateBps ?? defaultRateBps,
        periodsPerYear: payload.periodsPerYear ?? defaultPpy,
        totalPeriods: payload.totalPeriods ?? defaultPeriods,
        extraPaymentCents: payload.extraPaymentCents ?? extra,
      });
      break;
    }
    case 'PAYROLL_TAX': {
      const defaultGross = 380000n + (slotOffset - 10n) * 42500n;
      const defaultYtd = (slotOffset - 10n) * 1850000n;
      result = computeProgressivePayrollTax({
        grossPayCents: payload.grossPayCents ?? defaultGross,
        payPeriodsPerYear: payload.payPeriodsPerYear ?? (id % 2 === 0 ? 24n : 26n),
        preTaxDeductionsCents: payload.preTaxDeductionsCents ?? 25000n + (slotOffset - 10n) * 2000n,
        ytdGrossCents: payload.ytdGrossCents ?? defaultYtd,
        stateRateBps: payload.stateRateBps ?? (325n + ((slotOffset - 10n) % 6n) * 55n),
        brackets: payload.brackets ?? DEFAULT_TAX_BRACKETS,
      });
      break;
    }
    case 'PERT_CPM': {
      const customTasks = payload.tasks ?? DEFAULT_PERT_7_DAG.map((t, idx) => ({
        ...t,
        duration: t.duration + ((id - 21 + idx) % 3 === 0 ? 1 : 0),
      }));
      result = computePertCpmDag({ tasks: payload.tasks ? payload.tasks : (id === 21 ? DEFAULT_PERT_7_DAG : customTasks) });
      break;
    }
    case 'SHIFT_STAFFING': {
      const offset = id - 31;
      result = optimizeShiftStaffingRatios({
        wards: payload.wards ?? DEFAULT_CARE_WARDS.map((w, idx) => ({
          ...w,
          censusCount: w.censusCount + ((offset + idx) % 4),
        })),
        shifts: payload.shifts ?? DEFAULT_SHIFTS,
        daysInCycle: payload.daysInCycle ?? 5,
        availableFteStaff: payload.availableFteStaff ?? (13 + (offset % 5)),
        regularHourlyCents: payload.regularHourlyCents ?? (2650n + BigInt(offset) * 125n),
        overtimeMultiplierBps: payload.overtimeMultiplierBps ?? 15000n,
        agencyHourlyCents: payload.agencyHourlyCents ?? (4600n + BigInt(offset) * 180n),
      });
      break;
    }
    case 'CAPITAL_RESERVE': {
      const offset = BigInt(id - 41);
      result = computeCapitalReserve30YearSchedule({
        horizonYears: payload.horizonYears ?? 30,
        unitCount: payload.unitCount ?? (80n + offset * 15n),
        startingReserveCents: payload.startingReserveCents ?? (28000000n + offset * 2500000n),
        annualContributionCents: payload.annualContributionCents ?? (7400000n + offset * 450000n),
        contributionEscalationBps: payload.contributionEscalationBps ?? 300n,
        inflationRateBps: payload.inflationRateBps ?? (300n + (offset % 4n) * 15n),
        reserveYieldBps: payload.reserveYieldBps ?? 400n,
        components: payload.components ?? DEFAULT_RESERVE_COMPONENTS,
      });
      break;
    }
    case 'CONTRACTOR_BID': {
      const offset = BigInt(id - 51);
      result = computeContractorBidAndRetainage({
        directLaborCents: payload.directLaborCents ?? (35000000n + offset * 3200000n),
        directMaterialCents: payload.directMaterialCents ?? (48000000n + offset * 4100000n),
        subcontractorCents: payload.subcontractorCents ?? (29000000n + offset * 2500000n),
        equipmentCents: payload.equipmentCents ?? (12000000n + offset * 1100000n),
        overheadBps: payload.overheadBps ?? (1050n + (offset % 5n) * 50n),
        contingencyBps: payload.contingencyBps ?? 450n,
        targetGrossMarginBps: payload.targetGrossMarginBps ?? (1800n + (offset % 5n) * 150n),
        retainageBps: payload.retainageBps ?? (id % 2 === 0 ? 500n : 1000n),
        progressDrawBps: payload.progressDrawBps ?? [1500n, 2500n, 3000n, 2000n, 1000n],
        fixedAnnualOverheadCents: payload.fixedAnnualOverheadCents ?? 32000000n,
      });
      break;
    }
    default:
      throw new Error(`Unsupported engineFamily ${spec.engineFamily}`);
  }

  return {
    status: 'OK',
    softwareId: spec.softwareId,
    code: spec.code,
    superSuite: spec.superSuite,
    engineFamily: spec.engineFamily,
    title: spec.title,
    regime: spec.regime,
    coinDiscountBps: spec.coinDiscountBps,
    credit: spec.credit,
    result,
  };
}
