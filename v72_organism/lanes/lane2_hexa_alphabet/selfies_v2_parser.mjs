// PROVADIA v72.0.0 — Lane 2 (Engine #51 / Software #143): Alphabet 4 — SELFIES v2 Molecular Grammar Parser
// Complete deterministic SELFIES v2 token lexer & state-machine derivation engine enforcing
// strict IUPAC valence caps (C:4, N:3, O:2, S:2/6, F:1, Cl:1, H:1) so EVERY arbitrary token sequence
// resolves into a 100% chemically valid molecular bond graph with exact integer micro-Dalton mass.
// A PROVADIA Production.

/**
 * Canonical SELFIES v2 16-symbol base-16 index alphabet (values 0..15).
 */
export const SELFIES_V2_INDEX_ALPHABET = Object.freeze([
  '[C]',
  '[Ring1]',
  '[Ring2]',
  '[Branch1]',
  '[=Branch1]',
  '[#Branch1]',
  '[Branch2]',
  '[=Branch2]',
  '[#Branch2]',
  '[O]',
  '[N]',
  '[=N]',
  '[=C]',
  '[#C]',
  '[S]',
  '[P]',
]);

const INDEX_LOOKUP = new Map(
  SELFIES_V2_INDEX_ALPHABET.map((tok, idx) => [tok, idx]),
);

/**
 * Strict IUPAC valence caps and exact NIST/CODATA monoisotopic atomic masses in integer micro-Daltons (uDa).
 * 1 Da = 1,000,000 uDa.
 * Note: Sulfur supports divalent (2) and hexavalent (6) shells (`S: 2/6`).
 */
export const ELEMENT_SPECS = Object.freeze({
  C: Object.freeze({ maxValence: 4, shells: [4], massMicroDa: 12_000_000 }),
  N: Object.freeze({ maxValence: 3, shells: [3], massMicroDa: 14_003_074 }),
  O: Object.freeze({ maxValence: 2, shells: [2], massMicroDa: 15_994_915 }),
  S: Object.freeze({ maxValence: 6, shells: [2, 6], massMicroDa: 31_972_071 }),
  F: Object.freeze({ maxValence: 1, shells: [1], massMicroDa: 18_998_403 }),
  Cl: Object.freeze({ maxValence: 1, shells: [1], massMicroDa: 34_968_853 }),
  H: Object.freeze({ maxValence: 1, shells: [1], massMicroDa: 1_007_825 }),
  P: Object.freeze({ maxValence: 5, shells: [3, 5], massMicroDa: 30_973_762 }),
  B: Object.freeze({ maxValence: 3, shells: [3], massMicroDa: 11_009_305 }),
  Br: Object.freeze({ maxValence: 1, shells: [1], massMicroDa: 78_918_338 }),
  I: Object.freeze({ maxValence: 1, shells: [1], massMicroDa: 126_904_472 }),
});

/**
 * Deterministically decode a SELFIES token into an integer index digit in [0..15].
 * Official index symbols map to 0..15; any non-standard symbol maps deterministically via character hash mod 16.
 */
export function tokenToIndexDigit(token) {
  if (INDEX_LOOKUP.has(token)) {
    return INDEX_LOOKUP.get(token);
  }
  // Support explicit numeric index tokens like [#0]..[#15] or [0]..[15] if supplied
  const inner = token.slice(1, -1).replace(/^#/, '');
  if (/^\d+$/.test(inner)) {
    return Number(inner) % 16;
  }
  let hash = 0;
  for (let i = 0; i < token.length; i++) {
    hash = (hash * 31 + token.charCodeAt(i)) >>> 0;
  }
  return hash % 16;
}

/**
 * Tokenize a SELFIES v2 string (or token array) into canonical `[...]` tokens.
 */
export function tokenizeSelfiesV2(input) {
  if (Array.isArray(input)) {
    return input.map((t) => {
      const s = String(t).trim();
      return s.startsWith('[') && s.endsWith(']') ? s : `[${s}]`;
    });
  }
  if (typeof input !== 'string') {
    throw new TypeError('SELFIES v2 input must be a string or array of token strings');
  }
  const tokens = [];
  let i = 0;
  while (i < input.length) {
    const ch = input[i];
    if (ch === ' ' || ch === '\t' || ch === '\r' || ch === '\n' || ch === '.') {
      i++;
      continue;
    }
    if (ch !== '[') {
      throw new SyntaxError(`Expected '[' at offset ${i} in SELFIES string, found '${ch}'`);
    }
    const close = input.indexOf(']', i + 1);
    if (close === -1) {
      throw new SyntaxError(`Unclosed '[' at offset ${i} in SELFIES string`);
    }
    const tok = input.slice(i, close + 1);
    if (tok.length <= 2) {
      throw new SyntaxError(`Empty SELFIES token '[]' at offset ${i}`);
    }
    tokens.push(tok);
    i = close + 1;
  }
  return tokens;
}

/**
 * Classify a single SELFIES v2 token into `{ kind, ... }`:
 * - Atom token: `[C]`, `[=C]`, `[#C]`, `[N]`, `[=N]`, `[O]`, `[=O]`, `[S]`, `[=S]`, `[F]`, `[Cl]`, `[H]`, etc.
 * - Branch token: `[Branch1]`, `[=Branch1]`, `[#Branch1]`, `[Branch2]`, `[=Branch2]`, `[#Branch2]`
 * - Ring token: `[Ring1]`, `[=Ring1]`, `[#Ring1]`, `[Ring2]`, `[=Ring2]`, `[#Ring2]`
 * - Nop / fallback: `[nop]` or unrecognized symbol (safely ignored as no-op to preserve 100% totality)
 */
export function classifySelfiesToken(token) {
  if (token === '[nop]') {
    return { kind: 'NOP', raw: token };
  }
  const inner = token.slice(1, -1);
  let bondOrder = 1;
  let core = inner;
  if (core.startsWith('=')) {
    bondOrder = 2;
    core = core.slice(1);
  } else if (core.startsWith('#')) {
    bondOrder = 3;
    core = core.slice(1);
  } else if (core.startsWith('/')) {
    bondOrder = 1;
    core = core.slice(1);
  } else if (core.startsWith('\\')) {
    bondOrder = 1;
    core = core.slice(1);
  }

  if (core === 'Branch1' || core === 'Branch2') {
    return {
      kind: 'BRANCH',
      indexSymbols: core === 'Branch1' ? 1 : 2,
      bondOrder,
      raw: token,
    };
  }

  if (core === 'Ring1' || core === 'Ring2') {
    return {
      kind: 'RING',
      indexSymbols: core === 'Ring1' ? 1 : 2,
      bondOrder,
      raw: token,
    };
  }

  // Strip simple organic bracket annotations like `CH1`, `NH1` or charges if ever passed, mapping to neutral IUPAC element
  const elemMatch = /^(Cl|Br|[CNOSFHPBI])/.exec(core);
  if (elemMatch && ELEMENT_SPECS[elemMatch[1]]) {
    const element = elemMatch[1];
    return {
      kind: 'ATOM',
      element,
      bondOrder,
      maxValence: ELEMENT_SPECS[element].maxValence,
      raw: token,
    };
  }

  return { kind: 'NOP', raw: token };
}

function targetShellValence(element, usedBonds) {
  const spec = ELEMENT_SPECS[element];
  for (const shell of spec.shells) {
    if (usedBonds <= shell) return shell;
  }
  return spec.maxValence;
}

/**
 * Format Hill-system molecular formula:
 * - If Carbon is present: `C`, then `H` (if > 0), then all other elements alphabetically.
 * - If Carbon is absent: all present elements alphabetically.
 */
export function formatHillFormula(counts) {
  const keys = Object.keys(counts).filter((k) => counts[k] > 0);
  if (keys.length === 0) return '';
  const ordered = [];
  if (counts.C > 0) {
    ordered.push('C');
    if (counts.H > 0) ordered.push('H');
    const rest = keys.filter((k) => k !== 'C' && k !== 'H').sort();
    ordered.push(...rest);
  } else {
    ordered.push(...keys.sort());
  }
  return ordered.map((el) => (counts[el] === 1 ? el : `${el}${counts[el]}`)).join('');
}

/**
 * Parse and derive any SELFIES v2 token string/sequence into a guaranteed 100% valence-valid molecular graph.
 */
export function parseSelfiesV2(selfiesInput) {
  const tokens = tokenizeSelfiesV2(selfiesInput);
  const atoms = [];
  const bonds = [];
  const bondLookup = new Map(); // "minIdx:maxIdx" -> bond index in `bonds`
  const deferredRings = [];

  const remValence = (atomIdx) => {
    const a = atoms[atomIdx];
    return a.maxValence - a.usedValence;
  };

  const addOrUpgradeBond = (u, v, reqOrder, allowUpgrade = false) => {
    if (u === v || u < 0 || v < 0) return 0;
    const remU = remValence(u);
    const remV = remValence(v);
    if (remU <= 0 || remV <= 0 || reqOrder <= 0) return 0;

    const a = Math.min(u, v);
    const b = Math.max(u, v);
    const key = `${a}:${b}`;

    if (bondLookup.has(key)) {
      if (!allowUpgrade) return 0;
      const bIdx = bondLookup.get(key);
      const existing = bonds[bIdx];
      const delta = Math.min(reqOrder, 3 - existing.order, remU, remV);
      if (delta <= 0) return 0;
      existing.order += delta;
      atoms[u].usedValence += delta;
      atoms[v].usedValence += delta;
      return delta;
    }

    const order = Math.min(reqOrder, 3, remU, remV);
    if (order <= 0) return 0;
    bondLookup.set(key, bonds.length);
    bonds.push({ from: u, to: v, order });
    atoms[u].usedValence += order;
    atoms[v].usedValence += order;
    return order;
  };

  const readIndexValue = (startPos, count, limit) => {
    let val = 0;
    let pos = startPos;
    for (let k = 0; k < count; k++) {
      const digit = pos < limit ? tokenToIndexDigit(tokens[pos]) : 0;
      val = val * 16 + digit;
      if (pos < limit) pos++;
    }
    return { value: val, nextPos: pos };
  };

  /**
   * Derive a contiguous token slice `[startPos, endPos)`.
   * - At molecule root: `anchorIdx = null`, `initStateCap = Infinity`.
   * - Inside a branch: `anchorIdx = currAtom`, `initStateCap = branchCap`.
   */
  const deriveSlice = (startPos, endPos, anchorIdx, initStateCap) => {
    let pos = startPos;
    let currAtom = anchorIdx;
    let stateCap = initStateCap;
    let firstInBranch = anchorIdx !== null;

    while (pos < endPos) {
      // Dead-end state (`state == 0` in SELFIES grammar): stop extending this chain segment
      if (currAtom !== null && (stateCap <= 0 || remValence(currAtom) <= 0)) {
        break;
      }

      const tok = tokens[pos++];
      const info = classifySelfiesToken(tok);

      if (info.kind === 'NOP') {
        continue;
      }

      if (info.kind === 'ATOM') {
        const spec = ELEMENT_SPECS[info.element];
        if (currAtom === null) {
          // Root atom X0 -> X_{maxValence}
          const newIdx = atoms.length;
          atoms.push({
            index: newIdx,
            element: info.element,
            maxValence: spec.maxValence,
            usedValence: 0,
            implicitHydrogens: 0,
            token: tok,
          });
          currAtom = newIdx;
          stateCap = spec.maxValence;
        } else {
          const cap = firstInBranch
            ? Math.min(stateCap, remValence(currAtom))
            : remValence(currAtom);
          if (cap <= 0) {
            break;
          }
          const actualOrder = Math.min(info.bondOrder, cap, spec.maxValence, 3);
          const newIdx = atoms.length;
          atoms.push({
            index: newIdx,
            element: info.element,
            maxValence: spec.maxValence,
            usedValence: 0,
            implicitHydrogens: 0,
            token: tok,
          });
          addOrUpgradeBond(currAtom, newIdx, actualOrder, false);
          currAtom = newIdx;
          stateCap = remValence(newIdx);
          firstInBranch = false;
        }
        continue;
      }

      if (info.kind === 'BRANCH') {
        if (currAtom === null) {
          // In start state X0 before any atom exists, branch token is ignored as no-op
          continue;
        }
        const { value: qVal, nextPos } = readIndexValue(pos, info.indexSymbols, endPos);
        pos = nextPos;
        const branchLen = qVal + 1;
        const branchStart = pos;
        const branchEnd = Math.min(endPos, pos + branchLen);
        pos = branchEnd;

        const avail = firstInBranch
          ? Math.min(stateCap, remValence(currAtom))
          : remValence(currAtom);
        if (avail <= 0) {
          continue;
        }
        // SELFIES v2 rule: if remaining valence > 1 and tokens remain on main chain, reserve >= 1 for main chain
        const hasMoreMainChain = pos < endPos;
        const branchCap =
          avail > 1 && hasMoreMainChain
            ? Math.min(info.bondOrder, avail - 1)
            : Math.min(info.bondOrder, avail);

        deriveSlice(branchStart, branchEnd, currAtom, branchCap);
        stateCap = remValence(currAtom);
        continue;
      }

      if (info.kind === 'RING') {
        if (currAtom === null) {
          // In start state X0 before any atom exists, ring token is ignored as no-op
          continue;
        }
        const { value: qVal, nextPos } = readIndexValue(pos, info.indexSymbols, endPos);
        pos = nextPos;
        const distance = qVal + 1;
        deferredRings.push({
          rightAtom: currAtom,
          distance,
          bondOrder: info.bondOrder,
        });
        continue;
      }
    }
  };

  deriveSlice(0, tokens.length, null, Infinity);

  // Execute deferred bilateral ring closures in FIFO order (`SELFIES v2` post-tree ring pass)
  const ringsFormed = [];
  for (const ring of deferredRings) {
    const targetAtom = Math.max(0, ring.rightAtom - ring.distance);
    if (targetAtom === ring.rightAtom) continue;
    const added = addOrUpgradeBond(targetAtom, ring.rightAtom, ring.bondOrder, true);
    if (added > 0) {
      ringsFormed.push({ from: targetAtom, to: ring.rightAtom, orderAdded: added });
    }
  }

  // Compute implicit hydrogens, verify strict IUPAC valence caps, formula & integer micro-Daltons
  const elementCounts = {};
  let totalImplicitHydrogens = 0;
  let exactMassMicroDa = 0n;
  let valenceValid = true;

  for (const atom of atoms) {
    const shell = targetShellValence(atom.element, atom.usedValence);
    if (atom.usedValence > atom.maxValence || atom.usedValence > shell) {
      valenceValid = false;
    }
    const impH = atom.element === 'H' ? 0 : shell - atom.usedValence;
    atom.implicitHydrogens = impH;
    atom.totalValence = atom.usedValence + impH;

    // Enforce exact IUPAC shell membership
    if (!ELEMENT_SPECS[atom.element].shells.includes(atom.totalValence)) {
      valenceValid = false;
    }

    elementCounts[atom.element] = (elementCounts[atom.element] || 0) + 1;
    exactMassMicroDa += BigInt(ELEMENT_SPECS[atom.element].massMicroDa);

    if (impH > 0) {
      totalImplicitHydrogens += impH;
      elementCounts.H = (elementCounts.H || 0) + impH;
      exactMassMicroDa += BigInt(impH) * BigInt(ELEMENT_SPECS.H.massMicroDa);
    }
  }

  const molecularFormula = formatHillFormula(elementCounts);

  return {
    valid: valenceValid,
    tokenCount: tokens.length,
    tokens,
    atoms: atoms.map((a) => ({
      index: a.index,
      element: a.element,
      explicitBondOrderSum: a.usedValence,
      implicitHydrogens: a.implicitHydrogens,
      totalValence: a.totalValence,
      maxValenceCap: a.maxValence,
    })),
    bonds,
    ringsFormed,
    implicitHydrogens: totalImplicitHydrogens,
    elementCounts,
    molecularFormula,
    exactMonoisotopicMassMicroDa: Number(exactMassMicroDa),
    exactMonoisotopicMassMicroDaBigInt: exactMassMicroDa.toString(),
  };
}
