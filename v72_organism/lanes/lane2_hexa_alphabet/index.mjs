// PROVADIA v72.0.0 — Lane 2 (Engine #51 & Software #143): Hexa-Alphabet Scientific Kernel Router
// Deterministic dispatcher across all 6 exact scientific alphabets:
//   1. Lean 4 Formal Proof Checker (`lean4_kernel_verifier.mjs`)
//   2. Clifford Geometric Algebra Cl(3,0) & 3D CSG (`clifford_ga_csg.mjs`)
//   3. 7-Base-Unit SI Dimensional & Buckingham-Pi Matrix Solver (`buckingham_pi_si.mjs`)
//   4. SELFIES v2 Safe-Materials Molecular Grammar Parser (`selfies_v2_parser.mjs`)
//   5. OpenQASM 3.1 Local Statevector Quantum Circuit Simulator (`openqasm3_simulator.mjs`)
//   6. Ancient Exact Math: Anthyphairesis, Plimpton-322 & Egyptian Fractions (`ancient_exact_math.mjs`)
// A PROVADIA Production.

import {
  DEFAULT_DYNASTY_SEAL_PATH,
  verifyDynastySeal221,
  verifyLean4Source,
} from './lean4_kernel_verifier.mjs';

import {
  Multivector3D,
  CAYLEY_TABLE,
  gp,
  wedge,
  inner,
  reverse,
  dual,
  norm,
  normSq,
  createRotor,
  createRotorFromAxisAngle,
  sandwich,
  rotateVector3,
  sdfSphere,
  sdfBox,
  sdfCylinder,
  sdfPlane,
  csgUnion,
  csgIntersection,
  csgDifference,
  evaluateSdfNormal,
  meshBox,
  meshUnion,
  meshIntersection,
  meshDifference,
  computeMeshVolume,
} from './clifford_ga_csg.mjs';

import {
  SI_DIMENSIONS,
  SI_BASE_UNITS,
  rat,
  solveBuckinghamPi,
  validateDimensionalHomogeneity,
} from './buckingham_pi_si.mjs';

import {
  SELFIES_V2_INDEX_ALPHABET,
  ELEMENT_SPECS,
  parseSelfiesV2,
} from './selfies_v2_parser.mjs';

import {
  parseOpenQASM3,
  simulateOpenQASM3,
  reducedSingleQubitState,
} from './openqasm3_simulator.mjs';

import {
  anthyphairesis,
  anthyphairesisSqrt,
  rationalQuadrance,
  rationalSpreadFromQuadrances,
  generateAndVerifyPlimpton322,
  egyptianMultiply,
  egyptianDivide,
  egyptianTwoOverN,
  egyptianUnitFractions,
} from './ancient_exact_math.mjs';

export {
  DEFAULT_DYNASTY_SEAL_PATH,
  verifyDynastySeal221,
  verifyLean4Source,
  Multivector3D,
  CAYLEY_TABLE,
  gp,
  wedge,
  inner,
  reverse,
  dual,
  norm,
  normSq,
  createRotor,
  createRotorFromAxisAngle,
  sandwich,
  rotateVector3,
  sdfSphere,
  sdfBox,
  sdfCylinder,
  sdfPlane,
  csgUnion,
  csgIntersection,
  csgDifference,
  evaluateSdfNormal,
  meshBox,
  meshUnion,
  meshIntersection,
  meshDifference,
  computeMeshVolume,
  SI_DIMENSIONS,
  SI_BASE_UNITS,
  rat,
  solveBuckinghamPi,
  validateDimensionalHomogeneity,
  SELFIES_V2_INDEX_ALPHABET,
  ELEMENT_SPECS,
  parseSelfiesV2,
  parseOpenQASM3,
  simulateOpenQASM3,
  reducedSingleQubitState,
  anthyphairesis,
  anthyphairesisSqrt,
  rationalQuadrance,
  rationalSpreadFromQuadrances,
  generateAndVerifyPlimpton322,
  egyptianMultiply,
  egyptianDivide,
  egyptianTwoOverN,
  egyptianUnitFractions,
};

export const ALPHABET_KEYS = Object.freeze([
  'lean4_kernel',
  'clifford_ga_csg',
  'buckingham_pi_si',
  'selfies_v2',
  'openqasm3',
  'ancient_exact_math',
]);

export const LANE_META = Object.freeze({
  laneId: 2,
  softwareId: 143,
  engineId: 51,
  suiteCode: 'SUITE-TA-143',
  atlasCode: 'HA-E01',
  name: 'Hexa-Alphabet Scientific Kernel',
  alphabetCount: 6,
  alphabets: ALPHABET_KEYS,
  credit: 'A PROVADIA Production.',
});

const ALPHABET_ALIASES = new Map([
  [1, 1],
  ['1', 1],
  ['lean4', 1],
  ['lean4_kernel', 1],
  ['alphabet_1', 1],
  [2, 2],
  ['2', 2],
  ['clifford', 2],
  ['clifford_ga', 2],
  ['clifford_csg', 2],
  ['clifford_ga_csg', 2],
  ['csg', 2],
  ['alphabet_2', 2],
  [3, 3],
  ['3', 3],
  ['buckingham', 3],
  ['buckingham_pi', 3],
  ['buckingham_pi_si', 3],
  ['ha_e01', 3],
  ['si', 3],
  ['alphabet_3', 3],
  [4, 4],
  ['4', 4],
  ['selfies', 4],
  ['selfies_v2', 4],
  ['alphabet_4', 4],
  [5, 5],
  ['5', 5],
  ['openqasm', 5],
  ['openqasm3', 5],
  ['qasm', 5],
  ['alphabet_5', 5],
  [6, 6],
  ['6', 6],
  ['ancient', 6],
  ['ancient_math', 6],
  ['ancient_exact_math', 6],
  ['plimpton_322', 6],
  ['alphabet_6', 6],
]);

function resolveAlphabetIndex(alphabet) {
  const key = typeof alphabet === 'string' ? alphabet.trim().toLowerCase() : alphabet;
  const idx = ALPHABET_ALIASES.get(key);
  if (!idx) {
    throw new RangeError(
      `Unknown Hexa-Alphabet identifier '${String(alphabet)}'; expected 1..6 or one of [${ALPHABET_KEYS.join(', ')}]`,
    );
  }
  return idx;
}

const DEFAULT_PIPE_FLOW_VARIABLES = [
  { name: 'mu', unit: 'kg/(m*s)' },
  { name: 'v', unit: 'm/s' },
  { name: 'D', unit: 'm' },
  { name: 'rho', unit: 'kg/m^3' },
  { name: 'epsilon', unit: 'm' },
];

const CANONICAL_MOLECULE_LIBRARY = [
  '[C][=C][C][=C][C][=C][Ring1][=Branch1]', // Benzene (C6H6)
  '[C][N][C][=N][C][=C][Ring1][Branch1][C][=Branch1][C][=O][N][Branch1][C][C][C][=Branch1][C][=O][N][Ring1][=Branch2][C]', // Caffeine (C8H10N4O2)
  '[C][S][=Branch1][C][=O][=Branch1][C][=O][C]', // Dimethyl sulfone (C2H6O2S)
  '[C][C][=Branch1][C][=O][C][Branch1][C][F][Cl]', // 1-chloro-1-fluoroacetone (C3H4ClFO)
];

/**
 * Execute one of the 6 exact scientific alphabets directly.
 */
export function executeHexaAlphabet(alphabet, payload = {}) {
  const alphabetIndex = resolveAlphabetIndex(alphabet);
  const alphabetKey = ALPHABET_KEYS[alphabetIndex - 1];

  switch (alphabetIndex) {
    case 1: {
      if (typeof payload.source === 'string') {
        const res = verifyLean4Source(payload.source, {
          sourceLabel: payload.sourceLabel || '<payload>',
        });
        return {
          ok: res.ok,
          laneId: LANE_META.laneId,
          engineId: LANE_META.engineId,
          softwareId: LANE_META.softwareId,
          alphabetIndex,
          alphabetKey,
          result: res,
        };
      }
      if (payload.a !== undefined && payload.b !== undefined) {
        const aBig = BigInt(payload.a);
        const bBig = BigInt(payload.b);
        const gross = aBig >= bBig ? aBig : bBig;
        const fee = aBig >= bBig ? bBig : aBig;
        const net = gross - fee;
        const dynamicLean = [
          '-- Dynamic Slot Invariant Specification',
          'namespace SlotProof',
          `def grossVal : Nat := ${gross.toString()}`,
          `def feeVal : Nat := ${fee.toString()}`,
          `def netVal : Nat := grossVal - feeVal`,
          `theorem slot_net_exact : netVal = ${net.toString()} := by rfl`,
          'theorem slot_conservation (g f : Nat) (h : f <= g) : f + (g - f) = g := by omega',
          'end SlotProof',
        ].join('\n');
        const slotProof = verifyLean4Source(dynamicLean, { sourceLabel: '<slot_dynamic>' });
        const sealProof = verifyDynastySeal221(payload.filePath || DEFAULT_DYNASTY_SEAL_PATH);
        return {
          ok: slotProof.ok && sealProof.ok,
          laneId: LANE_META.laneId,
          engineId: LANE_META.engineId,
          softwareId: LANE_META.softwareId,
          alphabetIndex,
          alphabetKey,
          result: { slotProof, sealProof },
        };
      }
      const res = verifyDynastySeal221(payload.filePath || DEFAULT_DYNASTY_SEAL_PATH);
      return {
        ok: res.ok,
        laneId: LANE_META.laneId,
        engineId: LANE_META.engineId,
        softwareId: LANE_META.softwareId,
        alphabetIndex,
        alphabetKey,
        result: res,
      };
    }

    case 2: {
      const axis = payload.axis || [0, 0, 1];
      const angleRad = payload.angleRad !== undefined ? Number(payload.angleRad) : Math.PI / 2;
      const vec = payload.vector || [1, 0, 0];
      const R = createRotorFromAxisAngle(axis, angleRad);
      const rotated = rotateVector3(R, vec);
      const rotorNormSq = normSq(R);

      const offset = payload.boxOffset !== undefined ? Number(payload.boxOffset) : 1.0;
      const boxA = meshBox({ center: [0, 0, 0], halfExtents: [1, 1, 1] });
      const boxB = meshBox({ center: [offset, 0, 0], halfExtents: [1, 1, 1] });
      const volUnion = computeMeshVolume(meshUnion(boxA, boxB));
      const volInter = computeMeshVolume(meshIntersection(boxA, boxB));
      const volDiff = computeMeshVolume(meshDifference(boxA, boxB));

      const sdfScene = csgDifference(
        sdfSphere({ center: [0, 0, 0], radius: 1.5 }),
        sdfBox({ center: [0, 0, 0], halfExtents: [1, 1, 1] }),
      );
      const normalSample = evaluateSdfNormal(sdfScene, [1.5, 0, 0]);

      const ok = Math.abs(rotorNormSq - 1) < 1e-12 && Math.abs(volUnion + volInter - 16) < 1e-9;
      return {
        ok,
        laneId: LANE_META.laneId,
        engineId: LANE_META.engineId,
        softwareId: LANE_META.softwareId,
        alphabetIndex,
        alphabetKey,
        result: {
          rotorNormSq,
          inputVector: vec,
          rotatedVector: rotated,
          csgVolumes: { union: volUnion, intersection: volInter, difference: volDiff },
          sdfSurfaceNormal: normalSample,
        },
      };
    }

    case 3: {
      const variables = payload.variables || DEFAULT_PIPE_FLOW_VARIABLES;
      const repeatingVars = payload.repeatingVars || null;
      const piSolution = solveBuckinghamPi(variables, { repeatingVars });
      const homogeneity = payload.expression
        ? validateDimensionalHomogeneity(payload.expression, payload.varUnits || {})
        : validateDimensionalHomogeneity('rho * v^2 + Pa', {
            rho: 'kg/m^3',
            v: 'm/s',
          });
      const ok =
        piSolution.piGroups.every((g) => g.exactNullspaceVerified) &&
        (payload.expectInhomogeneous ? !homogeneity.homogeneous : homogeneity.homogeneous);
      return {
        ok,
        laneId: LANE_META.laneId,
        engineId: LANE_META.engineId,
        softwareId: LANE_META.softwareId,
        alphabetIndex,
        alphabetKey,
        result: { piSolution, homogeneity },
      };
    }

    case 4: {
      const selfies =
        payload.selfies ||
        CANONICAL_MOLECULE_LIBRARY[
          Math.abs(Number(payload.moleculeIndex || 0)) % CANONICAL_MOLECULE_LIBRARY.length
        ];
      const molecule = parseSelfiesV2(selfies);
      return {
        ok: molecule.valid,
        laneId: LANE_META.laneId,
        engineId: LANE_META.engineId,
        softwareId: LANE_META.softwareId,
        alphabetIndex,
        alphabetKey,
        result: molecule,
      };
    }

    case 5: {
      const qasm =
        payload.qasm ||
        [
          'OPENQASM 3.1;',
          'qubit[3] q;',
          'bit[3] c;',
          'h q[0];',
          'cx q[0], q[1];',
          'cx q[1], q[2];',
          'c = measure q;',
        ].join('\n');
      const sim = simulateOpenQASM3(qasm, payload.options || {});
      return {
        ok: sim.unitaryInvariantValid,
        laneId: LANE_META.laneId,
        engineId: LANE_META.engineId,
        softwareId: LANE_META.softwareId,
        alphabetIndex,
        alphabetKey,
        result: {
          version: sim.version,
          numQubits: sim.numQubits,
          gatesExecuted: sim.gatesExecuted,
          normSquared: sim.normSquared,
          maxNormDrift: sim.maxNormDrift,
          unitaryInvariantValid: sim.unitaryInvariantValid,
          probabilities: sim.probabilities,
          expectationZ: sim.expectationZ,
          classicalBitstring: sim.classicalBitstring,
        },
      };
    }

    case 6: {
      const num = payload.num !== undefined ? BigInt(payload.num) : 355n;
      const den = payload.den !== undefined ? BigInt(payload.den) : 113n;
      const cf = anthyphairesis(num, den > 0n ? den : 1n);
      const plimpton = generateAndVerifyPlimpton322();
      const oddN = ((bigintAbsPositive(den) * 2n + 1n) >= 3n ? bigintAbsPositive(den) * 2n + 1n : 15n);
      const egypt2n = egyptianTwoOverN(oddN);
      const mul = egyptianMultiply(num, den);
      const ok =
        cf.unimodularInvariantVerified &&
        cf.exactReconstruction &&
        plimpton.allRowsValid &&
        plimpton.rowCount === 15 &&
        egypt2n.exactSumVerified &&
        mul.exactVerified;
      return {
        ok,
        laneId: LANE_META.laneId,
        engineId: LANE_META.engineId,
        softwareId: LANE_META.softwareId,
        alphabetIndex,
        alphabetKey,
        result: {
          anthyphairesis: cf,
          plimpton322RowCount: plimpton.rowCount,
          plimpton322AllValid: plimpton.allRowsValid,
          plimptonSampleRow1: plimpton.rows[0],
          egyptianTwoOverN: egypt2n,
          egyptianMultiplyVerified: mul.exactVerified,
        },
      };
    }

    default:
      throw new Error(`Unreachable alphabet index ${alphabetIndex}`);
  }
}

function bigintAbsPositive(x) {
  const b = BigInt(x);
  const abs = b < 0n ? -b : b;
  return abs === 0n ? 1n : abs;
}

function extractSlotNumber(mod) {
  if (typeof mod === 'number' && Number.isInteger(mod) && mod >= 1) {
    return mod;
  }
  if (typeof mod === 'string') {
    const m = /(\d+)$/.exec(mod);
    return m ? Math.max(1, Number(m[1])) : 1;
  }
  if (mod && typeof mod === 'object') {
    if (Number.isInteger(mod.slot) && mod.slot >= 1) return mod.slot;
    if (typeof mod.moduleId === 'string') {
      const m = /(\d+)$/.exec(mod.moduleId);
      if (m) return Math.max(1, Number(m[1]));
    }
  }
  return 1;
}

/**
 * Deterministically map any Software #143 module slot across all 6 exact scientific alphabets
 * and execute real mathematical verification using the module's testVector and caller input.
 */
export function executeLaneModule(mod, input = {}) {
  const slot = extractSlotNumber(mod);
  const moduleId =
    (mod && typeof mod === 'object' && mod.moduleId) ||
    `MOD-${String(slot).padStart(4, '0')}`;
  const tv = (mod && typeof mod === 'object' && mod.testVector) || {};
  const aStr = input.a ?? tv.a ?? String(10000 + slot);
  const bStr = input.b ?? tv.b ?? String(500 + slot);

  const alphabetIndex = input.alphabet
    ? resolveAlphabetIndex(input.alphabet)
    : ((slot - 1) % 6) + 1;

  let payload = { ...input };
  if (Object.keys(input).length === 0) {
    if (alphabetIndex === 1) {
      payload = { a: aStr, b: bStr };
    } else if (alphabetIndex === 2) {
      const frac = ((slot % 10) + 1) * 0.1;
      payload = {
        axis: [0, 0, 1],
        angleRad: Math.PI / 2,
        vector: [Number(bStr), 0, 0],
        boxOffset: Math.min(1.5, 0.5 + frac * 0.5),
      };
    } else if (alphabetIndex === 3) {
      payload = {
        variables: DEFAULT_PIPE_FLOW_VARIABLES,
        repeatingVars: ['mu', 'v', 'D'],
      };
    } else if (alphabetIndex === 4) {
      payload = { moleculeIndex: Math.floor((slot - 1) / 6) };
    } else if (alphabetIndex === 5) {
      const theta = ((slot % 8) + 1) * (Math.PI / 8);
      payload = {
        qasm: [
          'OPENQASM 3.1;',
          'qubit[2] q;',
          'bit[2] c;',
          `ry(${theta}) q[0];`,
          'cx q[0], q[1];',
          'c = measure q;',
        ].join('\n'),
      };
    } else if (alphabetIndex === 6) {
      payload = { num: aStr, den: bStr };
    }
  }

  const execution = executeHexaAlphabet(alphabetIndex, payload);

  return {
    ok: execution.ok,
    laneId: LANE_META.laneId,
    softwareId: LANE_META.softwareId,
    engineId: LANE_META.engineId,
    suiteCode: LANE_META.suiteCode,
    moduleId,
    slot,
    alphabetIndex: execution.alphabetIndex,
    alphabetKey: execution.alphabetKey,
    verification: execution.result,
  };
}
