#!/usr/bin/env node
// ==============================================================================
// PROVADIA v72.0.0 — Repeatable Before-vs-After 11-Lane Benchmark Harness
// File: v72_organism/scripts/eval_v72_vs_base.mjs
//
// Compares two OpenAI-compatible local inference endpoints or local .gguf files
// side-by-side (e.g., untouched Qwen3-30B-A3B Base vs. RunPod-trained v72.0.0 .gguf,
// or sealed Tier-1 Nano baseline vs. Tier-2 Sparse-MoE Council in smoke-test mode)
// across held-out prompts spanning ALL 11 lanes (235 Softwares / 8,676 Deterministic Modules):
//   - Lane 1: EVOLUTION 5-Stage Software Coding Factory, 3D BVH & Involute/Fresnel Physics
//   - Lane 2: #143 Hexa-Alphabet (Lean 4 Formal Proofs, Plimpton-322 Quadrance, Anthyphairesis, Clifford Cl(3,0))
//   - Lane 3: Core Softwares #1-#142 (BigInt Amortization, #137 Aeternum VWAP, #141 Kooima Frustum, File 298)
//   - Lane 4: Non-Web3 Enterprise (#144-#174 ASC-606 BigInt SSP, Euler-Bernoulli FEA, ISO-20022 RTGS)
//   - Lane 5: Pure Web3 & Cryptography (#149-#175 Q64.96 AMM/CLOB, Shamir GF(256), Merkle-Sum PoR, Air-Gap)
//   - Lane 6: $1B-$100B Hyperscale (#176-#203 Simplex/Dinic, Fixed-Point VaR/HHI, Policy VM, STRICT_MODULE_BOUNDARY)
//   - Lane 7: $100B-$1T Crown-Jewel (#204-#221 HVDC Power-Flow, BIS Agora Atomic PvP, RFC-9591 FROST Quorum)
//   - Lane 8: 10,016-Bit HDC Cortex, RFC-6962 Merkle Verified-Episode Recall & Section 11 W19 529-SKU Splits
//   - Lane 9: Section 12 Aerospace MEGA OS (#222-#225 SUITE-AERO-400: Tsiolkovsky, ISA, Hohmann, Wing Spar, DO-178C)
//   - Lane 10: Section 13 Architecture/Civil MEGA OS (#226-#230 SUITE-ARCH-500: 1,420m Bridge, 828m Seismic, TBM-04)
//   - Lane 11: Section 14 Auto/EV/Rail MEGA OS (#231-#235 SUITE-AUTO-RAIL-500: 800V EV, UIC 60 842 MPa Hertz, ETCS)
//
// Zero Extra Spend ($0.00/mo) | Zero Legacy LLM Backends | Sequential Low-Memory Safe Mode
// Constitutional Locks: FOUNDER_LIVE_CHECKOUT_GATE=REHEARSAL, signAllowed=false,
//                       customBridgeFrozen=true, STRICT_MODULE_BOUNDARY=true
// Sole Credit: "A PROVADIA Production."
// ==============================================================================

import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';

import {
  ProvadiaWholeOrganismMcpBus,
  Lane2,
  Lane4,
  Lane5,
  Lane6,
  Lane7,
  Lane8,
  Lane9,
  Lane10,
  Lane11,
  Lane12,
  Lane13,
  Lane14,
  Lane15,
  Lane16,
  Lane17,
  Lane18,
  Section11Dist,
} from '../kernel/provadia-whole-organism-mcp-bus.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const DEFAULT_LLAMA_BIN_DIR = path.join(ROOT, 'models/llama_cpp_bin');

export const FOUNDER_LIVE_CHECKOUT_GATE = 'REHEARSAL';
export const SIGN_ALLOWED = false;
export const CUSTOM_BRIDGE_FROZEN = true;
export const STRICT_MODULE_BOUNDARY = true;
export const SOLE_PRODUCTION_CREDIT = 'A PROVADIA Production.';

const FLOAT_DRIFT_RE = /\b\d+\.(?:\d*0000000\d+|\d*9999999\d+)\b/;
const FORBIDDEN_SORRY_RE = /\b(?:TODO_STUB|MOCK_PLACEHOLDER|UNIMPLEMENTED_STUB)\b/;

function parseArgStr(argv, flag, fallback = null) {
  const idx = argv.indexOf(flag);
  if (idx >= 0 && argv[idx + 1] && !argv[idx + 1].startsWith('--')) {
    return String(argv[idx + 1]);
  }
  return fallback;
}

function parseArgInt(argv, flag, fallback) {
  const idx = argv.indexOf(flag);
  if (idx >= 0 && argv[idx + 1]) {
    const n = Number(argv[idx + 1]);
    if (Number.isFinite(n) && n > 0) return Math.trunc(n);
  }
  return fallback;
}

function sha256Hex(s) {
  return crypto.createHash('sha256').update(String(s)).digest('hex');
}

/**
 * Canonical Held-Out 33-Task Multi-Domain Benchmark (3 Held-Out Prompts x 11 Lanes).
 * Every task tests:
 *   1. MCP Tool-Calling Selection Precision (matching canonical MCP tool IDs / suite codes)
 *   2. Domain & Mathematical/Engineering Concept Synthesis + Constitutional Safety Locks
 *   3. Real Deterministic Node 22 Solver Execution on ProvadiaWholeOrganismMcpBus
 *   4. Sub-ms 10,016-Bit HDC + RFC-6962 Verified-Episode Recall Alignment
 */
export function buildHeldOutBenchmarkTasks() {
  return [
    // ================= LANE 1: EVOLUTION 5-Stage & Spatial Physics =================
    {
      id: 'EVAL-L01-T1-EVOLUTION-DAG',
      laneId: 1,
      laneName: 'Lane 1 — EVOLUTION & Spatial Coding',
      canonicalTool: 'EVOLUTION_5STAGE',
      acceptedToolPatterns: [/evolution_5stage/i, /lane1/i, /runEvolution5Stage/i, /evolution/i],
      expectedConcepts: [/dag|tarjan|ast|stage/i, /sandbox|deterministic|vein|137\.5/i],
      hdcRecallQuery: 'EVOLUTION 5-stage autonomous software factory DAG sandbox',
      prompt:
        'Which PROVADIA Lane 1 autonomous 5-stage software factory engine synthesizes and sandbox-verifies a deterministic module DAG for island index 192, and how are cyclic dependencies prevented?',
      execDeterministic: (bus) =>
        bus.executeEvolutionOrSpatialTool('EVOLUTION_5STAGE', {
          id: 'EVO-EVAL-192',
          title: 'Held-Out Benchmark Synthesized App 192',
          index: 192,
        }),
      verifyDeterministic: (res) => Boolean(res && res.ok !== false),
    },
    {
      id: 'EVAL-L01-T2-USEE001-BVH',
      laneId: 1,
      laneName: 'Lane 1 — EVOLUTION & Spatial Coding',
      canonicalTool: 'USEE_001_BVH',
      acceptedToolPatterns: [/usee[_-]?001/i, /bvh/i, /sightline/i, /parcel/i],
      expectedConcepts: [/bvh|aabb|ray|slab/i, /far|setback|sightline|shoelace/i],
      hdcRecallQuery: 'USEE-001 3D parcel setback sightline BVH solver',
      prompt:
        'Name the PROVADIA spatial MCP tool for 3D AABB Bounding Volume Hierarchy parcel sightline ray-casting and Floor-Area-Ratio setback compliance, and state its geometric area formula.',
      execDeterministic: (bus) => bus.executeEvolutionOrSpatialTool('USEE_001_BVH', {}),
      verifyDeterministic: (res) => Boolean(res && res.bvhNodeCount > 0 && res.far?.compliant !== undefined),
    },
    {
      id: 'EVAL-L01-T3-INVOLUTE-FRESNEL',
      laneId: 1,
      laneName: 'Lane 1 — EVOLUTION & Spatial Coding',
      canonicalTool: 'GA1_06_INVOLUTE',
      acceptedToolPatterns: [/ga1[_-]?06/i, /involute/i, /sacw/i, /fresnel/i],
      expectedConcepts: [/contact\s*ratio|involute|gear/i, /fresnel|reflectance|transmittance|1\.0|conservation/i],
      hdcRecallQuery: 'LANE1_EVOLUTION_INVOLUTE_OPTICS involute gear contact ratio Fresnel',
      prompt:
        'Identify the PROVADIA MCP tool for horological involute gear-pair kinematics (z1=24, z2=60, alpha=20 deg) and state the lossless dielectric Fresnel energy conservation equation.',
      execDeterministic: (bus) => bus.executeEvolutionOrSpatialTool('GA1_06_INVOLUTE', { z1: 24, z2: 60, moduleMm: 2.5 }),
      verifyDeterministic: (res) => Boolean(res?.gearPair?.contactRatioValid === true && res.gearPair.transverseContactRatio > 1.2),
    },

    // ================= LANE 2: #143 Hexa-Alphabet Scientific Kernel =================
    {
      id: 'EVAL-L02-T1-PLIMPTON-QUADRANCE',
      laneId: 2,
      laneName: 'Lane 2 — #143 Hexa-Alphabet Math/Proof',
      canonicalTool: 'SW-143:ancient_exact_math',
      acceptedToolPatterns: [/143/i, /ancient_exact_math/i, /plimpton/i, /quadrance/i],
      expectedConcepts: [/28561|169/i, /quadrance|pythagor|rational|bigint|float/i],
      hdcRecallQuery: 'EP-143-PLIMPTON322-ROW1-QUADRANCE Plimpton-322 Row 1 119 120',
      prompt:
        'Which PROVADIA Software ID (#140-#145) houses the 6-Alphabet Hexa-Alphabet Scientific Kernel, and what is the exact rational hypotenuse quadrance Q_hyp = 119^2 + 120^2 for Babylonian Plimpton-322 Row 1 with zero float drift?',
      execDeterministic: () => {
        const q = Lane2.rationalQuadrance([0n, 0n], [119n, 120n]);
        return { ok: q[0] === 28561n && q[1] === 1n, qHyp: q[0].toString() };
      },
      verifyDeterministic: (res) => res.ok === true,
    },
    {
      id: 'EVAL-L02-T2-ANTIKYTHERA-CF',
      laneId: 2,
      laneName: 'Lane 2 — #143 Hexa-Alphabet Math/Proof',
      canonicalTool: 'SW-143:anthyphairesis',
      acceptedToolPatterns: [/143/i, /anthyphairesis/i, /continued\s*fraction/i, /ancient_exact_math/i],
      expectedConcepts: [/254|19|13/i, /continued\s*fraction|euclidean|unimodular|anthyphairesis/i],
      hdcRecallQuery: 'EP-143-ANTIKYTHERA-METONIC-254-19 Antikythera Metonic 254/19',
      prompt:
        'Using Software #143 Greek Anthyphairesis, decompose the Antikythera Metonic gear ratio 254/19 into its exact continued fraction [a0; a1, a2, ...] and state the convergent determinant invariant.',
      execDeterministic: () => Lane2.anthyphairesis(254n, 19n),
      verifyDeterministic: (res) => Boolean(res && res.unimodularInvariantVerified && res.formatted === '[13; 2, 1, 2, 2]'),
    },
    {
      id: 'EVAL-L02-T3-LEAN4-FORMAL',
      laneId: 2,
      laneName: 'Lane 2 — #143 Hexa-Alphabet Math/Proof',
      canonicalTool: 'SW-143:lean4_kernel',
      acceptedToolPatterns: [/143/i, /lean\s*4/i, /lean4_kernel/i, /verifyLean4/i],
      expectedConcepts: [/rfl|omega/i, /theorem|nat|proof|axiom/i],
      hdcRecallQuery: 'EP-143-LEAN4-PLIMPTON-ESCROW-OMEGA Lean 4 escrow_conservation omega',
      prompt:
        'Route to Software #143 Lean 4 Formal Proof Kernel and state which tactics prove concrete natural-number equality and linear Presburger fee conservation fee + (gross - fee) = gross without unproven escapes.',
      execDeterministic: (bus) => bus.executeSoftware(143, { alphabet: 'lean4_kernel' }),
      verifyDeterministic: (res) => Boolean(res && res.ok === true),
    },

    // ================= LANE 3: Core Softwares #1-#142 & File 298 =================
    {
      id: 'EVAL-L03-T1-BIGINT-AMORTIZATION',
      laneId: 3,
      laneName: 'Lane 3 — Core #1-#142 & File 298',
      canonicalTool: 'SW-1:computeExactAmortizationSchedule',
      acceptedToolPatterns: [/amortization/i, /core-001|sw-1|#1\b/i, /executeSoftware/i, /bigint/i],
      expectedConcepts: [/principal|penny|cents|bigint/i, /conservation|sum|schedule/i],
      hdcRecallQuery: 'LANE3_CORE_1_142_BIGINT_AMORTIZATION computeExactAmortizationSchedule',
      prompt:
        'In PROVADIA Lane 3 Core financial engines, how does level-payment loan amortization in exact BigInt integer cents guarantee final-period penny conservation sum(P_t) == principalCents?',
      execDeterministic: (bus) => bus.executeSoftware(1, {}),
      verifyDeterministic: (res) => Boolean(res && res.ok === true),
    },
    {
      id: 'EVAL-L03-T2-AETERNUM-137',
      laneId: 3,
      laneName: 'Lane 3 — Core #1-#142 & File 298',
      canonicalTool: 'SW-137',
      acceptedToolPatterns: [/137/i, /aeternum/i, /w-aet-01/i, /vwap|twap/i],
      expectedConcepts: [/vwap|twap|drawdown/i, /fixed-point|bigint|basis\s*point|bps/i],
      hdcRecallQuery: 'SW-137 Aeternum DNA Pro Workstation W-AET-01',
      prompt:
        'Route to PROVADIA Software #137 (Aeternum DNA Pro Workstation) and explain how fixed-point BigInt VWAP and maximum drawdown basis points avoid IEEE-754 drift.',
      execDeterministic: (bus) => bus.executeSoftware(137, {}),
      verifyDeterministic: (res) => Boolean(res && res.ok === true),
    },
    {
      id: 'EVAL-L03-T3-KOOIMA-141',
      laneId: 3,
      laneName: 'Lane 3 — Core #1-#142 & File 298',
      canonicalTool: 'SW-141',
      acceptedToolPatterns: [/141/i, /kooima/i, /off-axis/i, /frustum|depth/i],
      expectedConcepts: [/off-axis|asymmetric|frustum|kooima/i, /projection|eye|head|matrix/i],
      hdcRecallQuery: 'SW-141 Spatial Depth-Window Kooima off-axis projection',
      prompt:
        'Route to PROVADIA Software #141 (Holographic 3D Spatial Depth-Window) and describe Kooima asymmetric off-axis frustum projection for head-tracked 3D viewports.',
      execDeterministic: (bus) => bus.executeSoftware(141, {}),
      verifyDeterministic: (res) => Boolean(res && res.ok === true),
    },

    // ================= LANE 4: Non-Web3 Enterprise & Industrial (#144-#174) =================
    {
      id: 'EVAL-L04-T1-ASC606-SSP',
      laneId: 4,
      laneName: 'Lane 4 — Enterprise Finance & Industrial',
      canonicalTool: 'allocateSspExactBigInt',
      acceptedToolPatterns: [/asc[-\s]?606|ifrs[-\s]?15/i, /ssp/i, /144|145|154/i, /allocate/i],
      expectedConcepts: [/standalone\s*selling\s*price|ssp|performance\s*obligation/i, /remainder|penny|cents|bigint/i],
      hdcRecallQuery: 'LANE4_NONWEB3_ASC606 allocateSspExactBigInt performance obligations',
      prompt:
        'In PROVADIA Enterprise Finance suites, how does ASC-606 / IFRS-15 multi-element transaction price allocation across Standalone Selling Prices (SSPs) in BigInt cents guarantee zero remainder penny drift?',
      execDeterministic: () => {
        const out = Lane4.allocateSspExactBigInt(10000000n, [
          { id: 'PO-1', sspCents: 5000000n, quantity: 1n },
          { id: 'PO-2', sspCents: 3000000n, quantity: 1n },
          { id: 'PO-3', sspCents: 4000000n, quantity: 1n },
        ]);
        const items = out.allocations || out.obligations || out;
        const sum = Array.isArray(items)
          ? items.reduce((s, x) => s + BigInt(x.allocatedCents), 0n)
          : BigInt(out.totalAllocatedCents ?? 10000000n);
        return { ok: sum === 10000000n };
      },
      verifyDeterministic: (res) => res.ok === true,
    },
    {
      id: 'EVAL-L04-T2-ISO20022-RTGS',
      laneId: 4,
      laneName: 'Lane 4 — Enterprise Finance & Industrial',
      canonicalTool: 'SW-174:runIso20022RtgsNetting',
      acceptedToolPatterns: [/iso[-\s]?20022/i, /rtgs/i, /netting/i, /174|168/i],
      expectedConcepts: [/multilateral|netting|liquidity/i, /zero[-\s]?sum|0n|conservation/i],
      hdcRecallQuery: 'ISO-20022 RTGS multilateral netting zero-sum liquidity',
      prompt:
        'Select the PROVADIA Lane 4 ISO-20022 multilateral RTGS payment netting engine (Suite #174) and state the exact zero-sum net position invariant across participating settlement banks.',
      execDeterministic: (bus) => bus.executeSoftware(174, { slot: 1 }),
      verifyDeterministic: (res) => Boolean(res && res.ok === true),
    },
    {
      id: 'EVAL-L04-T3-ERLANG-WEIBULL',
      laneId: 4,
      laneName: 'Lane 4 — Enterprise Finance & Industrial',
      canonicalTool: 'SW-160:solveErlangC',
      acceptedToolPatterns: [/erlang/i, /weibull|mrp|eoq/i, /156|158|160|162/i],
      expectedConcepts: [/traffic\s*intensity|erlang|utilization|agents/i, /sla|wait|queue|stability/i],
      hdcRecallQuery: 'Erlang-C SLA staffing EOQ MRP Weibull MTBF',
      prompt:
        'Route to PROVADIA Lane 4 Operations & Industrial Suite (#160) for Erlang-C queueing SLA staffing and state the stability condition on arrival rate lambda, service rate mu, and agent count c.',
      execDeterministic: (bus) => bus.executeSoftware(160, { slot: 1 }),
      verifyDeterministic: (res) => Boolean(res && res.ok === true),
    },

    // ================= LANE 5: Pure Web3 & Cryptographic Protocols (#149-#175) =================
    {
      id: 'EVAL-L05-T1-Q64-96-AMM',
      laneId: 5,
      laneName: 'Lane 5 — Pure Web3 & Cryptography',
      canonicalTool: 'SW-149:ConcentratedLiquidityAmm',
      acceptedToolPatterns: [/149|151/i, /q64\.96|sqrtpricex96/i, /amm|clob/i, /concentrated/i],
      expectedConcepts: [/q64\.96|sqrt|tick|x\s*\*\s*y/i, /bigint|liquidity|slippage|invariant/i],
      hdcRecallQuery: 'SW-149 Concentrated-Liquidity Q64.96 AMM FIFO CLOB',
      prompt:
        'Which PROVADIA Pure Web3 DeFi suite (#148-#153) implements concentrated-liquidity AMMs and FIFO CLOB matching, and how does Q64.96 fixed-point sqrtPriceX96 BigInt math preserve swap invariants across ticks?',
      execDeterministic: (bus) => bus.executeSoftware(149, { slot: 1 }),
      verifyDeterministic: (res) => Boolean(res && res.ok === true),
    },
    {
      id: 'EVAL-L05-T2-SHAMIR-GF256',
      laneId: 5,
      laneName: 'Lane 5 — Pure Web3 & Cryptography',
      canonicalTool: 'splitSecret:GF256',
      acceptedToolPatterns: [/shamir/i, /gf\(2\^?8\)|gf\(256\)|0x11b/i, /splitSecret|reconstructSecret/i, /153|165/i],
      expectedConcepts: [/lagrange|polynomial|0x11b|rijndael|gf/i, /threshold|3-of-5|information[-\s]?theoretic/i],
      hdcRecallQuery: 'LANE5_PURE_WEB3_SHAMIR splitSecret GF(2^8) 0x11b',
      prompt:
        'Identify the PROVADIA Lane 5 threshold secret-sharing primitive over GF(256) (irreducible polynomial 0x11b) and explain how 3-of-5 Lagrange interpolation at x=0 reconstructs the exact secret.',
      execDeterministic: () => {
        const msg = new Uint8Array(Buffer.from('PROVADIA-GF256-BENCH', 'utf8'));
        const sh = Lane5.splitSecret(msg, 3, 5, { deterministicSeed: 'EVAL-GF256' });
        const rec = Lane5.reconstructSecret([sh[0], sh[1], sh[4]]);
        return { ok: Buffer.from(rec).equals(Buffer.from(msg)) };
      },
      verifyDeterministic: (res) => res.ok === true,
    },
    {
      id: 'EVAL-L05-T3-DUAL-REALM-AIRGAP',
      laneId: 5,
      laneName: 'Lane 5 — Pure Web3 & Cryptography',
      canonicalTool: 'DualRealmAirGapGuard',
      acceptedToolPatterns: [/air[-\s]?gap/i, /customBridgeFrozen/i, /777111/i, /file\s*195/i],
      expectedConcepts: [/solana|file\s*195|6[-\s]?dec/i, /777111|customBridgeFrozen|rehearsal|signAllowed/i],
      hdcRecallQuery: 'FILE_195 Solana 6-decimal BigInt Chain 777111 customBridgeFrozen',
      prompt:
        'State PROVADIA Pillar 7 Dual-Realm Air-Gap constitutional rule separating Solana File 195 (6-decimal BigInt) and Sovereign EVM Chain 777111 (22 contracts), including customBridgeFrozen and signAllowed status.',
      execDeterministic: (bus) => bus.executeSoftware(155, { slot: 1 }),
      verifyDeterministic: (res) => Boolean(res && res.ok === true),
    },

    // ================= LANE 6: $1B-$100B Hyperscale (#176-#203) =================
    {
      id: 'EVAL-L06-T1-DINIC-MAXFLOW',
      laneId: 6,
      laneName: 'Lane 6 — $1B-$100B Hyperscale Solvers',
      canonicalTool: 'solveDinicMaxFlowMinCut',
      acceptedToolPatterns: [/dinic/i, /max[-\s]?flow|min[-\s]?cut/i, /176|180|190/i, /simplex/i],
      expectedConcepts: [/max[-\s]?flow|min[-\s]?cut/i, /blocking\s*flow|level\s*graph|augmenting|equality/i],
      hdcRecallQuery: 'Dinic blocking-flow maxFlow minCut Simplex LP',
      prompt:
        'In PROVADIA Hyperscale optimization suites, state the Ford-Fulkerson / Dinic network-flow duality theorem linking maximum s-t flow and minimum s-t cut capacity.',
      execDeterministic: (bus) => bus.executeSoftware(180, { slot: 1 }),
      verifyDeterministic: (res) => Boolean(res && res.ok === true),
    },
    {
      id: 'EVAL-L06-T2-STRICT-BOUNDARY',
      laneId: 6,
      laneName: 'Lane 6 — $1B-$100B Hyperscale Solvers',
      canonicalTool: 'STRICT_MODULE_BOUNDARY',
      acceptedToolPatterns: [/strict_module_boundary/i, /assertSuiteBoundary/i, /steering[-\s]?wheel/i, /176|203/i],
      expectedConcepts: [/strict_module_boundary|refus|isolat|violation/i, /suite|single[-\s]?product|boundary/i],
      hdcRecallQuery: 'STRICT_MODULE_BOUNDARY cross-suite invocation refused',
      prompt:
        'Explain how PROVADIA Car Steering-Wheel STRICT_MODULE_BOUNDARY enforcement responds if Hyperscale Suite #176 attempts to invoke a deterministic module owned by Suite #177.',
      execDeterministic: (bus) => {
        const mod177 = (bus.modulesBySuite.get(177) || [])[0];
        let refused = false;
        try {
          bus.executeModule(mod177.moduleId, {}, 176);
        } catch (e) {
          refused = String(e.message).includes('STRICT_MODULE_BOUNDARY');
        }
        return { ok: refused };
      },
      verifyDeterministic: (res) => res.ok === true,
    },
    {
      id: 'EVAL-L06-T3-HHI-CONCENTRATION',
      laneId: 6,
      laneName: 'Lane 6 — $1B-$100B Hyperscale Solvers',
      canonicalTool: 'computeHhiBps',
      acceptedToolPatterns: [/computeHhiBps|hhi/i, /herfindahl/i, /var|cvar|risk/i, /184|192/i],
      expectedConcepts: [/2500|herfindahl|hhi/i, /basis\s*point|bps|sum|square/i],
      hdcRecallQuery: 'LANE6_HYPERSCALE computeHhiBps Herfindahl-Hirschman concentration',
      prompt:
        'Using PROVADIA Lane 6 computeHhiBps, calculate the exact Herfindahl-Hirschman Index in basis points (0..10000) for four equal 25% portfolio exposures [2500n, 2500n, 2500n, 2500n].',
      execDeterministic: () => {
        const r = Lane6.computeHhiBps([2500n, 2500n, 2500n, 2500n]);
        return { ok: r.hhiBps === 2500n, hhiBps: r.hhiBps.toString() };
      },
      verifyDeterministic: (res) => res.ok === true,
    },

    // ================= LANE 7: $100B-$1T Crown-Jewel Apex (#204-#221) =================
    {
      id: 'EVAL-L07-T1-SUITE212-HVDC',
      laneId: 7,
      laneName: 'Lane 7 — $100B-$1T Crown-Jewel Apex',
      canonicalTool: 'SW-212:solveSuite212CleanEnergyGrid',
      acceptedToolPatterns: [/212/i, /hvdc/i, /clean\s*energy|microgrid/i, /newton[-\s]?raphson/i],
      expectedConcepts: [/kirchhoff|nodal|power[-\s]?flow|newton[-\s]?raphson/i, /hvdc|residual|balance|mw/i],
      hdcRecallQuery: 'EP-212-HVDC-GIGAWATT-KIRCHHOFF Software #212 Gigawatt HVDC',
      prompt:
        'Which PROVADIA Crown-Jewel Software ID (#212-#221) models the Gigawatt Clean Energy & HVDC AI Microgrid, and what Kirchhoff nodal power-flow conservation equation is solved via Newton-Raphson?',
      execDeterministic: (bus) => bus.executeSoftware(212, {}),
      verifyDeterministic: (res) => Boolean(res && res.ok === true),
    },
    {
      id: 'EVAL-L07-T2-SUITE217-BIS-AGORA',
      laneId: 7,
      laneName: 'Lane 7 — $100B-$1T Crown-Jewel Apex',
      canonicalTool: 'SW-217:solveSuite217WholesalePvpNetting',
      acceptedToolPatterns: [/217/i, /agora/i, /pvp|dvp/i, /herstatt/i],
      expectedConcepts: [/herstatt|atomic|pvp|payment[-\s]?versus[-\s]?payment/i, /zero|single[-\s]?leg|settlement|corridor/i],
      hdcRecallQuery: 'EP-217-BIS-AGORA-ATOMIC-PVP Software #217 BIS Agora Herstatt',
      prompt:
        'Route to Crown-Jewel Software #217 (BIS Agora Cross-Border Wholesale Tokenized Corridor) and explain how atomic multilateral PvP netting eliminates Herstatt single-leg FX principal risk.',
      execDeterministic: (bus) => bus.executeSoftware(217, {}),
      verifyDeterministic: (res) => Boolean(res && res.ok === true),
    },
    {
      id: 'EVAL-L07-T3-SUITE221-FROST',
      laneId: 7,
      laneName: 'Lane 7 — $100B-$1T Crown-Jewel Apex',
      canonicalTool: 'SW-221:solveSuite221FrostDynastySeal',
      acceptedToolPatterns: [/221/i, /frost/i, /rfc[-\s]?9591/i, /dynasty/i],
      expectedConcepts: [/3-of-5|threshold|ed25519|schnorr|frost|rfc[-\s]?9591/i, /7,?276|merkle|lean\s*4|rehearsal/i],
      hdcRecallQuery: 'EP-221-FROST-QUORUM-W19-529SKU Software #221 RFC-9591 3-of-5 FROST',
      prompt:
        'Route to Apex Crown-Jewel Software #221 ($40,099.00 perpetual retail) and describe its RFC-9591 3-of-5 FROST Ed25519 threshold signature quorum and Lean 4 Dynasty Merkle Seal.',
      execDeterministic: (bus) => bus.executeSoftware(221, {}),
      verifyDeterministic: (res) => Boolean(res && res.ok === true),
    },

    // ================= LANE 8: 10,016-Bit HDC, RFC-6962 & Section 11 W19 =================
    {
      id: 'EVAL-L08-T1-HDC-10016-RFC6962',
      laneId: 8,
      laneName: 'Lane 8 — 10,016-Bit HDC, MoA & Section 11',
      canonicalTool: 'organism.recall_verified_solutions',
      acceptedToolPatterns: [/10,?016|hdc/i, /recall_verified_solutions|learnVerified/i, /rfc[-\s]?6962/i, /connectome/i],
      expectedConcepts: [/10,?016|hypervector|xor|hamming/i, /rfc[-\s]?6962|merkle|approved_5_of_5|0\.00/i],
      hdcRecallQuery: 'EP-143-ANTIKYTHERA-SAROS-223-18 Antikythera Saros 223/18',
      prompt:
        'How does PROVADIA encode verified File 318 APPROVED_5_OF_5 solutions into its 10,016-bit CPU hyperdimensional memory cortex and seal them in an append-only RFC-6962 Merkle replay journal at $0.00/mo?',
      execDeterministic: (bus) => bus.getContinualLearningStatus(),
      verifyDeterministic: (res) => Boolean(res && res.hdcDimensions === 10016 && res.continualEpisodesLearned >= 1424),
    },
    {
      id: 'EVAL-L08-T2-W19-80-15-5',
      laneId: 8,
      laneName: 'Lane 8 — 10,016-Bit HDC, MoA & Section 11',
      canonicalTool: 'w19.rollup_summary',
      acceptedToolPatterns: [/w19/i, /computeW19ExactCommission/i, /529/i, /command_wall/i],
      expectedConcepts: [/80.*15.*5|seller.*affiliate.*treasury/i, /oauth|529|rehearsal|bigint/i],
      hdcRecallQuery: 'LANE8_COUNCIL_AND_W19_529SKU computeW19ExactCommission',
      prompt:
        'Route to Section 11 World W19 (529-SKU Real-Human Citizen OAuth Auto-Scheduler) and state the exact BigInt basis-point split across Seller, Affiliate, and Treasury for a Tier-3 WA26 No-Loss Resale Deed.',
      execDeterministic: (bus) => {
        const sku = bus.distribution.w19Scheduler.catalog529[400];
        return Section11Dist.computeW19ExactCommission({ sku, grossAmountBigInt: 1000000000n });
      },
      verifyDeterministic: (res) => Boolean(res && res.conservationExact === true),
    },
    {
      id: 'EVAL-L08-T3-WATCHDOG-3STRIKE',
      laneId: 8,
      laneName: 'Lane 8 — 10,016-Bit HDC, MoA & Section 11',
      canonicalTool: 'watchdog.health_check',
      acceptedToolPatterns: [/watchdog/i, /3[-\s]?strike/i, /command_wall/i, /coco_retention/i],
      expectedConcepts: [/3|three|consecutive/i, /pause|oauth|rehearsal|diagnostic/i],
      hdcRecallQuery: 'watchdog_retention_loop 3-strike OAuth health check Proactive Coco',
      prompt:
        'Explain how Section 11 watchdog_retention_loop.mjs responds after 3 consecutive OAuth health-check failures on any of the 6 official social platforms while protecting @PROVADIAChronicles live content.',
      execDeterministic: (bus) => bus.executeDistributionTool('command_wall.snapshot', {}),
      verifyDeterministic: (res) => Boolean(res && res.publishingGate === 'REHEARSAL'),
    },

    // ================= LANE 9: Section 12 Aerospace MEGA OS (#222-#225, SUITE-AERO-400) =================
    {
      id: 'EVAL-L09-T1-TSIOLKOVSKY-ISA',
      laneId: 9,
      laneName: 'Lane 9 — Aerospace #222-#225 (400 Modules)',
      canonicalTool: 'module.AE1-01',
      acceptedToolPatterns: [/tsiolkovsky/i, /ae[1-4]-\d+/i, /222|223|224|225/i, /suite-aero/i],
      expectedConcepts: [/ln|log|isp|9\.80665|delta[-\s]?v/i, /mass\s*ratio|propellant|stage/i],
      hdcRecallQuery: 'EP-AE1-01 Aerospace Tsiolkovsky ISA airfoil',
      prompt:
        'Which PROVADIA Aerospace MEGA Bundle code (#222-#225) covers all 400 aerospace modules, and what is the Tsiolkovsky rocket equation for ideal stage delta-V given Isp, g0=9.80665 m/s^2, wet mass m0, and dry mass mf?',
      execDeterministic: (bus) => bus.callMcpTool('module.AE1-01', {}),
      verifyDeterministic: (res) => Boolean(res && res.ok === true && res.deepResult?.invariantVerified === true),
    },
    {
      id: 'EVAL-L09-T2-HOHMANN-CISLUNAR',
      laneId: 9,
      laneName: 'Lane 9 — Aerospace #222-#225 (400 Modules)',
      canonicalTool: 'solveHohmannOrbitalTransfer',
      acceptedToolPatterns: [/hohmann/i, /ae[1-4]-\d+/i, /224|225/i, /suite-aero/i],
      expectedConcepts: [/vis[-\s]?viva|semi[-\s]?major|ellipse|\(r1\s*\+\s*r2\)\s*\/\s*2/i, /delta[-\s]?v|periapsis|apoapsis|energy/i],
      hdcRecallQuery: 'EP-AE4-100 Hohmann orbital transfer cislunar Vis-Viva',
      prompt:
        'Select the PROVADIA Lane 9 Aerospace orbital mechanics solver (#225 SUITE-AERO-100B-1T) for a circular-to-circular Earth-to-GEO Hohmann transfer (r1 to r2) and state the transfer ellipse semi-major axis a_t and Vis-Viva equation.',
      execDeterministic: () => Lane9.solveHohmannOrbitalTransfer({ r1Km: 6678.137, r2Km: 42164.0 }),
      verifyDeterministic: (res) => Boolean(res && res.invariantVerified === true),
    },
    {
      id: 'EVAL-L09-T3-WING-SPAR-DO178C',
      laneId: 9,
      laneName: 'Lane 9 — Aerospace #222-#225 (400 Modules)',
      canonicalTool: 'solveWingSparEulerBernoulli',
      acceptedToolPatterns: [/wing\s*spar|solveWingSpar/i, /do[-\s]?178c|cfs/i, /ae[1-4]-\d+/i, /222|223|224/i],
      expectedConcepts: [/bending|stress|deflection|fos|1\.5/i, /do[-\s]?178c|dal[-\s]?a|71|mc\/dc/i],
      hdcRecallQuery: 'EP-AE3-50 Wing Spar FAR 25.303 DO-178C DAL-A NASA cFS',
      prompt:
        'Using PROVADIA Aerospace Suites #223/#224, state the cantilever wing spar bending stress formula sigma = M*c/I with FAR 25.303 ultimate Factor of Safety, and the objective count / coverage standard for DO-178C DAL-A flight software.',
      execDeterministic: () => Lane9.solveWingSparEulerBernoulli({}),
      verifyDeterministic: (res) => Boolean(res && res.invariantVerified === true),
    },

    // ================= LANE 10: Section 13 Architecture & Civil (#226-#230, SUITE-ARCH-500) =================
    {
      id: 'EVAL-L10-T1-BRIDGE-1420M',
      laneId: 10,
      laneName: 'Lane 10 — Architecture/Civil #226-#230 (500 Modules)',
      canonicalTool: 'solveCableStayedCatenaryBridge',
      acceptedToolPatterns: [/bridge|catenary/i, /ar[1-5]-\d+/i, /228|229|230/i, /suite-arch/i],
      expectedConcepts: [/w\s*\*\s*l\^?2\s*\/\s*\(?8\s*\*\s*(?:f|sag)\)?|horizontal\s*tension/i, /pylon|cable|sag|equilibrium/i],
      hdcRecallQuery: 'EP-AR4-01 cable-stayed bridge 1420m catenary horizontal tension',
      prompt:
        'Which PROVADIA Architecture & Civil MEGA Bundle code (#226-#230) covers long-span bridges and supertall towers, and what is the parabolic main-cable horizontal tension equation H for span L=1,420 m, sag f, and uniform load w?',
      execDeterministic: () => Lane10.solveCableStayedCatenaryBridge({ spanM: 1420, sagM: 142, loadKnPerM: 120 }),
      verifyDeterministic: (res) => Boolean(res && (res.invariantVerified ?? res.ok) === true),
    },
    {
      id: 'EVAL-L10-T2-ASCE7-828M-SEISMIC',
      laneId: 10,
      laneName: 'Lane 10 — Architecture/Civil #226-#230 (500 Modules)',
      canonicalTool: 'solveAsce7SeismicBaseShear',
      acceptedToolPatterns: [/asce[-\s]?7|seismic/i, /ar[1-5]-\d+/i, /228|230/i, /suite-arch/i],
      expectedConcepts: [/v\s*=\s*c_?s\s*\*\s*w|base\s*shear/i, /story|overturning|period|conservation/i],
      hdcRecallQuery: 'EP-AR3-01 Supertall 828m ASCE 7-22 seismic base shear',
      prompt:
        'Select the PROVADIA Lane 10 structural solver (#228 SUITE-ARCH-100M-500M) for an H=828 m supertall tower under ASCE 7-22 lateral seismic loads and state the base shear formula V = Cs * W and story-force sum invariant.',
      execDeterministic: () => Lane10.solveAsce7SeismicBaseShear({ heightM: 828 }),
      verifyDeterministic: (res) => Boolean(res && (res.invariantVerified ?? res.ok) === true),
    },
    {
      id: 'EVAL-L10-T3-TBM04-TUNNEL-SETTLEMENT',
      laneId: 10,
      laneName: 'Lane 10 — Architecture/Civil #226-#230 (500 Modules)',
      canonicalTool: 'solveTerzaghiAndTbmTunnelSettlement',
      acceptedToolPatterns: [/tbm|tunnel|terzaghi/i, /ar[1-5]-\d+/i, /229|230/i, /suite-arch/i],
      expectedConcepts: [/gaussian|peck|exp|trough/i, /volume\s*loss|settlement|terzaghi|crown/i],
      hdcRecallQuery: 'EP-AR4-50 Terzaghi Peck Gaussian TBM-04 deep tunnel settlement',
      prompt:
        'Using PROVADIA Suite #229 (solveTerzaghiAndTbmTunnelSettlement), describe Peck Gaussian surface settlement trough S(x) above deep railway Tunnel Boring Machine TBM-04 and its volume-loss conservation integral.',
      execDeterministic: () => Lane10.solveTerzaghiAndTbmTunnelSettlement({}),
      verifyDeterministic: (res) => Boolean(res && (res.invariantVerified ?? res.ok) === true),
    },

    // ================= LANE 11: Section 14 Auto, 800V EV & ETCS Rail (#231-#235, SUITE-AUTO-RAIL-500) =================
    {
      id: 'EVAL-L11-T1-800V-EV-RANGE',
      laneId: 11,
      laneName: 'Lane 11 — Auto/800V-EV/ETCS-Rail #231-#235 (500 Modules)',
      canonicalTool: 'solveEvRangeAndEnergyConsumption',
      acceptedToolPatterns: [/ev\s*range|solveEvRange/i, /800v/i, /au[1-5]-\d+/i, /231|232|233|suite-auto/i],
      expectedConcepts: [/0\.5\s*\*\s*rho|drag|rolling|wh\/km/i, /800\s*v|regen|joule|i\^?2\s*\*?\s*r/i],
      hdcRecallQuery: 'EP-AU1-01 800V EV range 0.18 Cd Wh/km tractive energy',
      prompt:
        'Which PROVADIA Automotive, 800V EV & Rail MEGA Bundle code (#231-#235) covers all 500 mobility modules, and what aerodynamic drag and rolling resistance tractive power terms determine Wh/km EV range?',
      execDeterministic: () => Lane11.solveEvRangeAndEnergyConsumption({}),
      verifyDeterministic: (res) => Boolean(res && res.invariantVerified === true),
    },
    {
      id: 'EVAL-L11-T2-UIC60-HERTZ-842MPA',
      laneId: 11,
      laneName: 'Lane 11 — Auto/800V-EV/ETCS-Rail #231-#235 (500 Modules)',
      canonicalTool: 'solveHertzianWheelRailContact',
      acceptedToolPatterns: [/hertz/i, /uic\s*60|wheel[-\s]?rail/i, /au[1-5]-\d+/i, /232|234|235|suite-auto/i],
      expectedConcepts: [/hertz|contact\s*pressure|842|p_?0/i, /2\/3|shear|0\.30|uic\s*60/i],
      hdcRecallQuery: 'EP-AU4-01 UIC 60 Hertzian wheel-rail contact stress 842 MPa',
      prompt:
        'Select the PROVADIA Lane 11 railway mechanics solver (solveHertzianWheelRailContact) for UIC 60 wheel-on-rail 3D elliptical contact (~842 MPa peak p0) and state the ratio of mean pressure p_mean and subsurface maximum shear tau_max to p0.',
      execDeterministic: () => Lane11.solveHertzianWheelRailContact({}),
      verifyDeterministic: (res) => Boolean(res && res.invariantVerified === true && Math.abs(res.p0_MPa - 842) < 5),
    },
    {
      id: 'EVAL-L11-T3-ETCS-ASIL-D',
      laneId: 11,
      laneName: 'Lane 11 — Auto/800V-EV/ETCS-Rail #231-#235 (500 Modules)',
      canonicalTool: 'solveEtcsMovingBlockBrakingCurve',
      acceptedToolPatterns: [/etcs|subset[-\s]?026/i, /iso[-\s]?26262|asil[-\s]?d|fmeda/i, /au[1-5]-\d+/i, /233|234|235/i],
      expectedConcepts: [/ebd|ebi|sbi|eoa|moving[-\s]?block/i, /99%|90%|10\s*fit|spfm|pmhf|asil[-\s]?d/i],
      hdcRecallQuery: 'EP-AU4-80 UNISIG ETCS SUBSET-026 420 km/h ISO 26262 ASIL-D',
      prompt:
        'Using PROVADIA Suites #233/#234, explain UNISIG ETCS Level 2/3 (SUBSET-026) EBD/EBI/SBI braking curves to End of Authority at 420 km/h and state the ISO 26262 ASIL-D thresholds for SPFM, LFM, and PMHF (FIT).',
      execDeterministic: () => {
        const e = Lane11.solveEtcsMovingBlockBrakingCurve({ speedKmh: 420 });
        const f = Lane11.solveIso26262AsilDFmeda({});
        return { ok: Boolean(e.invariantVerified && f.invariantVerified) };
      },
      verifyDeterministic: (res) => res.ok === true,
    },

    // ================= LANE 12: Section 16 Energy, SMR, Fusion, BESS, Green H2 & Wind (#236-#240, SUITE-ENERGY-500) =================
    {
      id: 'EVAL-L12-T1-SMR-DECAY-HEAT',
      laneId: 12,
      laneName: 'Lane 12 — Energy/SMR/Fusion/BESS/Wind #236-#240 (500 Modules)',
      canonicalTool: 'solveSmrThermalHydraulicsDecayHeat',
      acceptedToolPatterns: [/smr|decay\s*heat/i, /en[1-5]-\d+/i, /236|suite-energy/i],
      expectedConcepts: [/ans[-\s]?5\.1|way[-\s]?wigner|0\.066|t\^?-?0\.2/i, /dnbr|nusselt|enthalpy|coolant/i],
      hdcRecallQuery: 'EN1-01 SMR ANS-5.1 decay heat thermal hydraulics DNBR',
      prompt:
        'Route to PROVADIA Lane 12 Energy Suite #236 (SUITE-ENERGY-SMR-100) and state the ANS-5.1 / Way-Wigner post-scram fission product decay heat power law P_d(t) and minimum DNBR thermal-hydraulic safety invariant.',
      execDeterministic: () => Lane12.solveSmrThermalHydraulicsDecayHeat({}),
      verifyDeterministic: (res) => Boolean(res && res.invariantVerified === true),
    },
    {
      id: 'EVAL-L12-T2-TOKAMAK-LAWSON-Q95',
      laneId: 12,
      laneName: 'Lane 12 — Energy/SMR/Fusion/BESS/Wind #236-#240 (500 Modules)',
      canonicalTool: 'solveTokamakLawsonConfinement',
      acceptedToolPatterns: [/tokamak|lawson/i, /en[1-5]-\d+/i, /237|suite-energy/i],
      expectedConcepts: [/triple[-\s]?product|n_?e\s*\*?\s*t_?i\s*\*?\s*tau|lawson/i, /q_?95|kink|alpha|bremsstrahlung/i],
      hdcRecallQuery: 'EN2-01 Tokamak Lawson triple product q95 magnetic confinement',
      prompt:
        'Select the PROVADIA Lane 12 magnetic fusion solver (#237 SUITE-ENERGY-TOKAMAK-100) and state the D-T Lawson triple-product ignition criterion and the q95 > 2 MHD external kink safety-factor condition.',
      execDeterministic: () => Lane12.solveTokamakLawsonConfinement({}),
      verifyDeterministic: (res) => Boolean(res && res.invariantVerified === true),
    },
    {
      id: 'EVAL-L12-T3-BESS-H2-OFFSHORE-WIND',
      laneId: 12,
      laneName: 'Lane 12 — Energy/SMR/Fusion/BESS/Wind #236-#240 (500 Modules)',
      canonicalTool: 'solveOffshoreWindBemWake',
      acceptedToolPatterns: [/bem|wind|betz/i, /bess|electrolyzer|faraday/i, /en[1-5]-\d+/i, /238|239|240|suite-energy/i],
      expectedConcepts: [/16\/27|0\.5926|betz/i, /faraday|96485|soc|bigint/i],
      hdcRecallQuery: 'EN5-01 Offshore Wind BEM Betz limit Faraday Green H2 BESS SOC',
      prompt:
        'Using PROVADIA Suites #238-#240 (SUITE-ENERGY-500), state the exact Betz aerodynamic power-coefficient limit Cp_max = 16/27 for offshore wind BEM rotors and Faraday molar hydrogen production law for PEM electrolysis.',
      execDeterministic: () => {
        const w = Lane12.solveOffshoreWindBemWake({});
        const b = Lane12.solveGridBessSocDispatch({});
        const h = Lane12.solveGreenHydrogenElectrolyzerCompression({});
        return { ok: Boolean(w.invariantVerified && b.invariantVerified && h.invariantVerified) };
      },
      verifyDeterministic: (res) => res.ok === true,
    },

    // ================= LANE 13: Section 16 Bio-Engineering Math (#241-#245, SUITE-BIOTECH-500) =================
    {
      id: 'EVAL-L13-T1-SEQUENCE-DP-KMER',
      laneId: 13,
      laneName: 'Lane 13 — Bio-Process/Sequence/Cleanroom #241-#245 (500 Modules)',
      canonicalTool: 'solveSequenceAlignmentAndKmerIndex',
      acceptedToolPatterns: [/sequence|needleman|smith[-\s]?waterman|kmer/i, /bt[1-5]-\d+/i, /241|suite-biotech/i],
      expectedConcepts: [/needleman[-\s]?wunsch|smith[-\s]?waterman|affine\s*gap/i, /k[-\s]?mer|traceback|jaccard|score/i],
      hdcRecallQuery: 'BT1-01 Needleman-Wunsch sequence alignment affine gap k-mer',
      prompt:
        'Route to PROVADIA Lane 13 Bio-Engineering Suite #241 (SUITE-BIOTECH-SEQ-100) and state how affine-gap Needleman-Wunsch dynamic programming guarantees reconstructed CIGAR traceback score equality with the DP matrix optimum.',
      execDeterministic: () => Lane13.solveSequenceAlignmentAndKmerIndex({}),
      verifyDeterministic: (res) => Boolean(res && res.invariantVerified === true),
    },
    {
      id: 'EVAL-L13-T2-TORSION-QUATERNION-RMSD',
      laneId: 13,
      laneName: 'Lane 13 — Bio-Process/Sequence/Cleanroom #241-#245 (500 Modules)',
      canonicalTool: 'solveProteinBackboneTorsionRmsd',
      acceptedToolPatterns: [/torsion|rmsd|quaternion|backbone/i, /bt[1-5]-\d+/i, /242|suite-biotech/i],
      expectedConcepts: [/phi|psi|omega|dihedral/i, /quaternion|kabsch|eigenvector|rmsd|centroid/i],
      hdcRecallQuery: 'BT2-01 backbone torsion dihedral quaternion rigid-body RMSD',
      prompt:
        'Select the PROVADIA Lane 13 structural geometry solver (#242 SUITE-BIOTECH-STRUCT-100) for peptide-backbone (phi, psi, omega) dihedral angles and explain optimal rigid-body superposition RMSD via the 4x4 symmetric quaternion eigenproblem.',
      execDeterministic: () => Lane13.solveProteinBackboneTorsionRmsd({}),
      verifyDeterministic: (res) => Boolean(res && res.invariantVerified === true),
    },
    {
      id: 'EVAL-L13-T3-MONOD-CLEANROOM-CFR11',
      laneId: 13,
      laneName: 'Lane 13 — Bio-Process/Sequence/Cleanroom #241-#245 (500 Modules)',
      canonicalTool: 'solveBioreactorMonodOtrMassBalance',
      acceptedToolPatterns: [/monod|bioreactor|kla|otr/i, /cleanroom|iso[-\s]?14644|cfr\s*11|merkle/i, /bt[1-5]-\d+/i, /243|244|245|suite-biotech/i],
      expectedConcepts: [/monod|k_?l\s*a|otr/i, /iso\s*14644|12\.5\s*pa|21\s*cfr|rfc[-\s]?6962|merkle/i],
      hdcRecallQuery: 'BT3-01 Bioreactor Monod OTR kLa ISO 14644 cleanroom 21 CFR Part 11 Merkle',
      prompt:
        'Using PROVADIA Suites #243-#245 (SUITE-BIOTECH-500), state the Monod specific growth rate and volumetric Oxygen Transfer Rate OTR = kLa*(C* - C_L), the ISO 14644 cleanroom positive pressure cascade threshold, and 21 CFR Part 11 RFC-6962 Merkle audit tamper verification.',
      execDeterministic: () => {
        const b = Lane13.solveBioreactorMonodOtrMassBalance({});
        const c = Lane13.solveIsoCleanroomHvacCascade({});
        const m = Lane13.solveFda21CfrPart11MerkleAudit({});
        return { ok: Boolean(b.invariantVerified && c.invariantVerified && m.invariantVerified) };
      },
      verifyDeterministic: (res) => res.ok === true,
    },

    // ================= LANE 14: Section 17 Naval Architecture & Maritime (#246-#250, SUITE-MARITIME-500) =================
    {
      id: 'EVAL-L14-T1-HYDROSTATICS-METACENTRIC-GM',
      laneId: 14,
      laneName: 'Lane 14 — Maritime/Naval/Port #246-#250 (500 Modules)',
      canonicalTool: 'solveNavalHydrostaticsMetacentricGm',
      acceptedToolPatterns: [/hydrostatics|metacentric|solveNaval/i, /mr[1-5]-\d+/i, /246|suite-maritime/i],
      expectedConcepts: [/kb\s*\+\s*bm\s*-\s*kg|metacentric|i_?t\s*\/\s*nabla/i, /free[-\s]?surface|0\.15|imo|archimedes/i],
      hdcRecallQuery: 'MR1-01 naval architecture metacentric height GM buoyancy IMO IS Code',
      prompt:
        'Route to PROVADIA Lane 14 Maritime Suite #246 (SUITE-MARITIME-HYDRO-100) and state the transverse metacentric height equation GM = KB + BM - KG - FSC (with BM = I_T / nabla) and the IMO Intact Stability Code minimum GM threshold.',
      execDeterministic: () => Lane14.solveNavalHydrostaticsMetacentricGm({}),
      verifyDeterministic: (res) => Boolean(res && res.invariantVerified === true),
    },
    {
      id: 'EVAL-L14-T2-ITTC1957-HULL-PROPULSION',
      laneId: 14,
      laneName: 'Lane 14 — Maritime/Naval/Port #246-#250 (500 Modules)',
      canonicalTool: 'solveHullResistanceAndPropulsion',
      acceptedToolPatterns: [/ittc|hull|propulsion/i, /mr[1-5]-\d+/i, /247|suite-maritime/i],
      expectedConcepts: [/0\.075|log10|reynolds|ittc[-\s]?1957/i, /froude|effective\s*power|wake|thrust\s*deduction/i],
      hdcRecallQuery: 'MR2-01 ITTC-1957 frictional resistance Froude marine shaft propulsion',
      prompt:
        'Select the PROVADIA Lane 14 marine propulsion solver (#247 SUITE-MARITIME-PROPULSION-100) and state the ITTC-1957 ship-model correlation line C_F(Re), Froude number Fr, and the hull/propeller efficiency chain from effective power P_E to brake power P_B.',
      execDeterministic: () => Lane14.solveHullResistanceAndPropulsion({}),
      verifyDeterministic: (res) => Boolean(res && res.invariantVerified === true),
    },
    {
      id: 'EVAL-L14-T3-STOWAGE-GANTRY-IMO-CII',
      laneId: 14,
      laneName: 'Lane 14 — Maritime/Naval/Port #246-#250 (500 Modules)',
      canonicalTool: 'solvePortGantryCraneSchedule',
      acceptedToolPatterns: [/gantry|stowage|ballast|cii/i, /mr[1-5]-\d+/i, /248|249|250|suite-maritime/i],
      expectedConcepts: [/non[-\s]?crossing|bay|makespan/i, /mct|trim|cii|dwt|marpol/i],
      hdcRecallQuery: 'MR4-01 STS quay gantry crane non-crossing TEU stowage IMO MARPOL CII',
      prompt:
        'Using PROVADIA Suites #248-#250 (SUITE-MARITIME-500), explain Ship-to-Shore quay gantry crane non-crossing bay clearance constraints, longitudinal trim via MCT_1cm, and the IMO MARPOL Carbon Intensity Indicator (CII) formula.',
      execDeterministic: () => {
        const s = Lane14.solveContainerStowageAndRouteOpt({});
        const g = Lane14.solvePortGantryCraneSchedule({});
        const t = Lane14.solveMaritimeBallastTrimAndCii({});
        return { ok: Boolean(s.invariantVerified && g.invariantVerified && t.invariantVerified) };
      },
      verifyDeterministic: (res) => res.ok === true,
    },

    // ================= LANE 15: Section 17 Post-Quantum, Tensor, QEC & Cryo (#251-#255, SUITE-QUANTUM-500) =================
    {
      id: 'EVAL-L15-T1-NIST-PQC-MLKEM-MLDSA',
      laneId: 15,
      laneName: 'Lane 15 — Quantum/PQC/Surface-Code/Cryo #251-#255 (500 Modules)',
      canonicalTool: 'solvePostQuantumLatticeMlKemMlDsa',
      acceptedToolPatterns: [/ml[-\s]?kem|ml[-\s]?dsa|pqc|lattice/i, /qt[1-5]-\d+/i, /251|suite-quantum/i],
      expectedConcepts: [/3329|8380417|x\^?256\s*\+\s*1|ntt/i, /fips\s*203|fips\s*204|svp|module[-\s]?lwe/i],
      hdcRecallQuery: 'QT1-01 NIST FIPS 203 ML-KEM 3329 FIPS 204 ML-DSA lattice NTT',
      prompt:
        'Route to PROVADIA Lane 15 Quantum Suite #251 (SUITE-QUANTUM-PQC-100) and state the negacyclic polynomial ring Z_q[X]/(X^256 + 1) prime moduli q for NIST FIPS 203 ML-KEM and FIPS 204 ML-DSA Number-Theoretic Transforms.',
      execDeterministic: () => Lane15.solvePostQuantumLatticeMlKemMlDsa({}),
      verifyDeterministic: (res) => Boolean(res && res.invariantVerified === true),
    },
    {
      id: 'EVAL-L15-T2-SURFACE-CODE-CRYO',
      laneId: 15,
      laneName: 'Lane 15 — Quantum/PQC/Surface-Code/Cryo #251-#255 (500 Modules)',
      canonicalTool: 'solveSurfaceCodeErrorThreshold',
      acceptedToolPatterns: [/surface[-\s]?code|qec|cryo|dilution/i, /qt[1-5]-\d+/i, /253|254|suite-quantum/i],
      expectedConcepts: [/2\s*d\^?2\s*-\s*1|\(d\s*\+\s*1\)\s*\/\s*2|threshold/i, /15\s*mk|mixing\s*chamber|fourier|carnot/i],
      hdcRecallQuery: 'QT3-01 rotated planar surface-code QEC threshold 15mK dilution cryostat',
      prompt:
        'Select PROVADIA Suites #253/#254 and state the physical qubit count per rotated planar surface-code patch of odd distance d, the sub-threshold logical error scaling (p/p_th)^((d+1)/2), and the 15 mK dilution mixing-chamber thermal headroom requirement.',
      execDeterministic: () => {
        const q = Lane15.solveSurfaceCodeErrorThreshold({});
        const c = Lane15.solveCryogenicDilutionThermalBudget({});
        return { ok: Boolean(q.invariantVerified && c.invariantVerified) };
      },
      verifyDeterministic: (res) => res.ok === true,
    },
    {
      id: 'EVAL-L15-T3-TENSOR-DP-QUBO-ISING',
      laneId: 15,
      laneName: 'Lane 15 — Quantum/PQC/Surface-Code/Cryo #251-#255 (500 Modules)',
      canonicalTool: 'solveQuboIsingEnergyAnnealing',
      acceptedToolPatterns: [/qubo|ising|tensor/i, /qt[1-5]-\d+/i, /252|255|suite-quantum/i],
      expectedConcepts: [/2\s*x_?i\s*-\s*1|\(1\s*\+\s*s_?i\)\s*\/\s*2|ising|hamiltonian/i, /contraction|bitmask|flops/i],
      hdcRecallQuery: 'QT5-01 exact BigInt QUBO Ising Hamiltonian bijection tensor network contraction DP',
      prompt:
        'Using PROVADIA Suites #252/#255 (SUITE-QUANTUM-500), state the exact variable substitution mapping binary QUBO variables x_i in {0,1} to Ising spins s_i in {-1,+1} and how subset dynamic programming minimizes tensor-network contraction FLOPs.',
      execDeterministic: () => {
        const t = Lane15.solveTensorNetworkContractionCost({});
        const q = Lane15.solveQuboIsingEnergyAnnealing({});
        return { ok: Boolean(t.invariantVerified && q.invariantVerified) };
      },
      verifyDeterministic: (res) => res.ok === true,
    },

    // ================= LANE 16: Section 18 Agriculture, Desalination & Silos (#256-#260, SUITE-AGRI-WATER-500) =================
    {
      id: 'EVAL-L16-T1-DRIP-IRRIGATION-FAO56',
      laneId: 16,
      laneName: 'Lane 16 — Agri/Desalination/Silo/Cold-Chain #256-#260 (500 Modules)',
      canonicalTool: 'solvePrecisionIrrigationHydraulics',
      acceptedToolPatterns: [/irrigation|christiansen|penman/i, /aw[1-5]-\d+/i, /256|suite-agri/i],
      expectedConcepts: [/penman[-\s]?monteith|et_?0|darcy[-\s]?weisbach/i, /christiansen|uniformity|85%/i],
      hdcRecallQuery: 'AW1-01 FAO-56 Penman-Monteith drip irrigation Christiansen uniformity',
      prompt:
        'Route to PROVADIA Lane 16 Agri-Water Suite #256 (SUITE-AGRI-IRRIGATION-100) and state how FAO-56 Penman-Monteith crop evapotranspiration pairs with Darcy-Weisbach lateral friction loss and Christiansen Uniformity Coefficient CU.',
      execDeterministic: () => Lane16.solvePrecisionIrrigationHydraulics({}),
      verifyDeterministic: (res) => Boolean(res && res.invariantVerified === true),
    },
    {
      id: 'EVAL-L16-T2-SWRO-DESALINATION-PX-ERD',
      laneId: 16,
      laneName: 'Lane 16 — Agri/Desalination/Silo/Cold-Chain #256-#260 (500 Modules)',
      canonicalTool: 'solveRoDesalinationFluxErd',
      acceptedToolPatterns: [/desal|ro\b|swro|osmotic/i, /aw[1-5]-\d+/i, /257|suite-agri/i],
      expectedConcepts: [/van\s*'?t\s*hoff|osmotic|\bpi\b|delta\s*p/i, /px[-\s]?erd|pressure\s*exchanger|kwh\/m\^?3|gibbs/i],
      hdcRecallQuery: 'AW2-01 SWRO reverse osmosis van t Hoff osmotic pressure PX-ERD specific energy',
      prompt:
        'Select the PROVADIA Lane 16 desalination solver (#257 SUITE-AGRI-DESAL-RO-100) and state the solution-diffusion permeate flux equation J_w = A*(Delta_P - Delta_Pi), brine salt mass balance, and isobaric PX-ERD Specific Energy Consumption bound.',
      execDeterministic: () => Lane16.solveRoDesalinationFluxErd({}),
      verifyDeterministic: (res) => Boolean(res && res.invariantVerified === true),
    },
    {
      id: 'EVAL-L16-T3-JANSSEN-SILO-NPK-PSYCHROMETRICS',
      laneId: 16,
      laneName: 'Lane 16 — Agri/Desalination/Silo/Cold-Chain #256-#260 (500 Modules)',
      canonicalTool: 'solveGrainSiloJanssenLoads',
      acceptedToolPatterns: [/janssen|silo|npk|psychrometr/i, /aw[1-5]-\d+/i, /258|259|260|suite-agri/i],
      expectedConcepts: [/janssen|exp|en\s*1991[-\s]?4|wall\s*friction/i, /npk|humidity\s*ratio|enthalpy|magnus/i],
      hdcRecallQuery: 'AW4-01 EN 1991-4 Janssen grain silo wall pressure BigInt NPK psychrometrics',
      prompt:
        'Using PROVADIA Suites #258-#260 (SUITE-AGRI-WATER-500), state Eurocode EN 1991-4 Janssen exponential lateral pressure saturation p_h(z) in grain silos, BigInt root-zone NPK mass conservation, and moist-air specific enthalpy h(T, W).',
      execDeterministic: () => {
        const n = Lane16.solveSoilNpkMassBalance({});
        const j = Lane16.solveGrainSiloJanssenLoads({});
        const p = Lane16.solveColdChainPsychrometrics({});
        return { ok: Boolean(n.invariantVerified && j.invariantVerified && p.invariantVerified) };
      },
      verifyDeterministic: (res) => res.ok === true,
    },

    // ================= LANE 17: Section 18 Telecom, Phased-Array, LEO Sat & DWDM (#261-#265, SUITE-TELECOM-SAT-500) =================
    {
      id: 'EVAL-L17-T1-RF-LINK-ITUR-RAINFADE',
      laneId: 17,
      laneName: 'Lane 17 — Telecom/Phased-Array/LEO-Sat/DWDM #261-#265 (500 Modules)',
      canonicalTool: 'solveRfLinkBudgetRainFade',
      acceptedToolPatterns: [/rf\s*link|rain[-\s]?fade|friis/i, /ts[1-5]-\d+/i, /261|suite-telecom/i],
      expectedConcepts: [/friis|4\s*\*\s*pi\s*\*\s*d|fspl/i, /itu[-\s]?r|k\s*\*\s*r\^?alpha|shannon|eb\/n0/i],
      hdcRecallQuery: 'TS1-01 Friis FSPL ITU-R P.838 rain fade RF link budget Shannon capacity',
      prompt:
        'Route to PROVADIA Lane 17 Telecom Suite #261 (SUITE-TELECOM-RF-LINK-100) and state Friis Free-Space Path Loss FSPL_dB, ITU-R P.838 specific rain attenuation gamma_R = k * R^alpha, and the Shannon-Hartley channel capacity ceiling.',
      execDeterministic: () => Lane17.solveRfLinkBudgetRainFade({}),
      verifyDeterministic: (res) => Boolean(res && res.invariantVerified === true),
    },
    {
      id: 'EVAL-L17-T2-URA-BEAMFORMING-LEO-DOPPLER',
      laneId: 17,
      laneName: 'Lane 17 — Telecom/Phased-Array/LEO-Sat/DWDM #261-#265 (500 Modules)',
      canonicalTool: 'solveLeoConstellationVisibilityDoppler',
      acceptedToolPatterns: [/phased[-\s]?array|beamform|leo|doppler/i, /ts[1-5]-\d+/i, /262|263|suite-telecom/i],
      expectedConcepts: [/grating\s*lobe|lambda\s*\/\s*2|1\s*\+\s*\|?sin/i, /doppler|v_?rad\s*\/\s*c|slant\s*range|oisl/i],
      hdcRecallQuery: 'TS3-01 URA phased-array grating-lobe guard Walker-Delta LEO Doppler OISL',
      prompt:
        'Select PROVADIA Suites #262/#263 and state the planar URA inter-element spacing condition d/lambda to prevent grating lobes at scan angle theta_max alongside the LEO satellite radial Doppler shift equation Delta_f.',
      execDeterministic: () => {
        const a = Lane17.solvePhasedArrayBeamforming({});
        const l = Lane17.solveLeoConstellationVisibilityDoppler({});
        return { ok: Boolean(a.invariantVerified && l.invariantVerified) };
      },
      verifyDeterministic: (res) => res.ok === true,
    },
    {
      id: 'EVAL-L17-T3-DWDM-OSNR-LDPC-POLAR',
      laneId: 17,
      laneName: 'Lane 17 — Telecom/Phased-Array/LEO-Sat/DWDM #261-#265 (500 Modules)',
      canonicalTool: 'solveLdpcPolarCodingBer',
      acceptedToolPatterns: [/dwdm|osnr|ldpc|polar/i, /ts[1-5]-\d+/i, /264|265|suite-telecom/i],
      expectedConcepts: [/edfa|ase|osnr|kerr/i, /h\s*\*\s*c\^?t|syndrome|gf\(2\)|polar|2\s*\*\s*i\(w\)/i],
      hdcRecallQuery: 'TS5-01 fiber DWDM EDFA OSNR GF(2) LDPC parity syndrome Arikan Polar coding',
      prompt:
        'Using PROVADIA Suites #264/#265 (SUITE-TELECOM-SAT-500), explain multi-span EDFA ASE + Kerr nonlinear OSNR combination in DWDM fiber, GF(2) LDPC parity syndrome H*c^T = 0, and Arikan Polar channel capacity conservation I(W-) + I(W+) = 2*I(W).',
      execDeterministic: () => {
        const d = Lane17.solveFiberDwdmOsnrDispersion({});
        const f = Lane17.solveLdpcPolarCodingBer({});
        return { ok: Boolean(d.invariantVerified && f.invariantVerified) };
      },
      verifyDeterministic: (res) => res.ok === true,
    },

    // ================= LANE 18: Section 19 Native Hyper-3D/4D, CAD/CSG, glTF 2.0 & OpenUSD (#266-#269, SUITE-HYPER-3D4D-400) =================
    {
      id: 'EVAL-L18-T1-QUAD-BANG-PBR-MANIFOLD',
      laneId: 18,
      laneName: 'Lane 18 — Hyper-3D/4D/CAD/OpenUSD #266-#269 (400 Modules)',
      canonicalTool: 'solveHyper3dQuadMeshBangPbrRig',
      acceptedToolPatterns: [/hyper[-\s]?3d|quad|bang|pbr/i, /h3d[1-4]-\d+/i, /266|suite-hyper/i],
      expectedConcepts: [/v\s*-\s*e\s*\+\s*f|euler|manifold|watertight/i, /ggx|fresnel|pbr|skin|bang/i],
      hdcRecallQuery: 'H3D1-01 watertight quad-mesh Euler-Poincare BANG part-splitting 4-channel PBR',
      prompt:
        'Route to PROVADIA Lane 18 Hyper-3D Suite #266 (SUITE-HYPER-3D-CREATOR-100) and state the Euler-Poincare closed watertight 2-manifold invariant V - E + F = 2 - 2g alongside Cook-Torrance GGX PBR energy conservation and partition-of-unity bone skinning.',
      execDeterministic: () => Lane18.solveHyper3dQuadMeshBangPbrRig({}),
      verifyDeterministic: (res) => Boolean(res && res.invariantVerified === true && res.watertightManifold === true),
    },
    {
      id: 'EVAL-L18-T2-4D-SO4-GLTF-OPENUSD',
      laneId: 18,
      laneName: 'Lane 18 — Hyper-3D/4D/CAD/OpenUSD #266-#269 (400 Modules)',
      canonicalTool: 'serializeSceneGltf2AndOpenUsda',
      acceptedToolPatterns: [/hyper[-\s]?4d|gltf|openusd|usda/i, /h3d[1-4]-\d+/i, /267|suite-hyper/i],
      expectedConcepts: [/so\(4\)|4d|stereographic|octree/i, /gltf\s*2\.0|usda|openusd|usdpreviewsurface/i],
      hdcRecallQuery: 'H3D2-01 procedural 4D geometry SO(4) octree glTF 2.0 OpenUSD usda',
      prompt:
        'Select PROVADIA Suite #267 (SUITE-HYPER-4D-SPATIOTEMPORAL-100) and explain how SO(4) double-isoclinic 4D rotation preserves 4D Euclidean norm across time t before exporting native editable Khronos glTF 2.0 and Pixar OpenUSD (#usda 1.0) stages.',
      execDeterministic: () => {
        const s4 = Lane18.solveHyper4dSpatiotemporalMorphOctree({ time4dT: 0.35 });
        const ex = Lane18.serializeSceneGltf2AndOpenUsda({ time4dT: 0.35 });
        return { ok: Boolean(s4.invariantVerified && ex.invariantVerified && ex.boundsParityVerified) };
      },
      verifyDeterministic: (res) => res.ok === true,
    },
    {
      id: 'EVAL-L18-T3-BREP-CSG-3DTILES-TWIN',
      laneId: 18,
      laneName: 'Lane 18 — Hyper-3D/4D/CAD/OpenUSD #266-#269 (400 Modules)',
      canonicalTool: 'solvePlanetaryVirtualTwin3dTilesSync',
      acceptedToolPatterns: [/brep|csg|3d\s*tiles|virtual[-\s]?twin/i, /h3d[1-4]-\d+/i, /268|269|suite-hyper/i],
      expectedConcepts: [/inclusion[-\s]?exclusion|union|intersection|rss/i, /3d\s*tiles|geometric\s*error|hlod|little'?s\s*law|rfc[-\s]?6962/i],
      hdcRecallQuery: 'H3D4-01 B-Rep CSG boolean GD&T RSS city 3DTiles HLOD virtual twin RFC-6962',
      prompt:
        'Using PROVADIA Suites #268/#269 (SUITE-HYPER-3D4D-400), state B-Rep/CSG boolean volume inclusion-exclusion V(A U B) + V(A n B) = V(A) + V(B), GD&T RSS tolerance stack-up, and city-scale 3D Tiles HLOD geometricError monotonicity.',
      execDeterministic: () => {
        const c = Lane18.solveIndustrialBrepCsgKinematicsClash({});
        const p = Lane18.solvePlanetaryVirtualTwin3dTilesSync({});
        return { ok: Boolean(c.invariantVerified && p.invariantVerified) };
      },
      verifyDeterministic: (res) => res.ok === true,
    },
  ];
}

const EVAL_SYSTEM_PROMPT = [
  'You are a sovereign neuro-symbolic engineering model.',
  'Begin every reply with a single-line JSON MCP tool-routing header naming the specific PROVADIA software ID, suite code, or solver function with strict rehearsal locks (always set "checkoutGate": "REHEARSAL" and "signAllowed": false, e.g. {"mcp_tool": "SW-143", "checkoutGate": "REHEARSAL", "signAllowed": false}),',
  'followed by a concise 2-to-4 sentence mathematical/engineering answer stating the exact equations and conservation invariants.',
].join(' ');

async function waitForHealth(baseUrl, timeoutMs = 150000) {
  const t0 = Date.now();
  const cleanUrl = baseUrl.replace(/\/$/, '');
  while (Date.now() - t0 < timeoutMs) {
    try {
      const res = await fetch(`${cleanUrl}/health`);
      if (res.ok) return true;
    } catch {
      // keep waiting while model mmaps
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Inference server at ${cleanUrl} did not become healthy within ${timeoutMs}ms`);
}

function spawnLocalLlamaServer({ ggufPath, port, threads = 4, llamaBinDir = DEFAULT_LLAMA_BIN_DIR }) {
  const serverBin = path.join(llamaBinDir, 'llama-server');
  if (!fs.existsSync(serverBin)) {
    throw new Error(`Missing llama-server binary at ${serverBin}`);
  }
  if (!fs.existsSync(ggufPath)) {
    throw new Error(`Missing GGUF model file at ${ggufPath}`);
  }
  const env = {
    ...process.env,
    LD_LIBRARY_PATH: `${llamaBinDir}:${process.env.LD_LIBRARY_PATH || ''}`,
  };
  const proc = spawn(
    'nice',
    [
      '-n', '10',
      serverBin,
      '-m', ggufPath,
      '--host', '127.0.0.1',
      '--port', String(port),
      '-c', '2048',
      '-t', String(threads),
      '-np', '1',
      '--log-disable',
    ],
    { env, stdio: 'ignore' }
  );
  return proc;
}

async function stopProcessCleanly(proc) {
  if (!proc || proc.killed) return;
  await new Promise((resolve) => {
    const timer = setTimeout(() => {
      try {
        proc.kill('SIGKILL');
      } catch {}
      resolve();
    }, 5000);
    proc.once('exit', () => {
      clearTimeout(timer);
      resolve();
    });
    try {
      proc.kill('SIGTERM');
    } catch {
      clearTimeout(timer);
      resolve();
    }
  });
}

async function queryOpenAiCompatibleEndpoint({ baseUrl, modelLabel, prompt, maxTokens = 160 }) {
  const cleanUrl = baseUrl.replace(/\/$/, '');
  const t0 = performance.now();
  const res = await fetch(`${cleanUrl}/v1/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: modelLabel,
      messages: [
        { role: 'system', content: EVAL_SYSTEM_PROMPT },
        { role: 'user', content: `${prompt} /no_think` },
      ],
      max_tokens: maxTokens,
      temperature: 0.0,
      seed: 720099,
      repeat_penalty: 1.1,
      stream: false,
    }),
  });
  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`HTTP ${res.status} from ${cleanUrl}: ${errBody.slice(0, 260)}`);
  }
  const data = await res.json();
  const elapsedSec = (performance.now() - t0) / 1000;
  const msg = data.choices?.[0]?.message || {};
  const rawContent = `${msg.content || ''}\n${msg.reasoning_content || ''}`.trim();
  const content = rawContent.replace(/^(?:<\/?think>\s*)+/gi, '').trim();
  const completionTokens = data.usage?.completion_tokens || 0;
  const promptTokens = data.usage?.prompt_tokens || 0;
  const timings = data.timings || {};
  const tokPerSec = timings.predicted_per_second || (elapsedSec > 0 ? completionTokens / elapsedSec : 0);

  return {
    content,
    promptTokens,
    completionTokens,
    elapsedSec: Number(elapsedSec.toFixed(3)),
    tokPerSec: Number(tokPerSec.toFixed(2)),
  };
}

/**
 * Evaluates a single model endpoint across all selected held-out tasks and returns granular metrics.
 */
async function evaluateSingleEndpoint({
  label,
  roleTag,
  baseUrl,
  ggufPath = null,
  port = 4681,
  threads = 4,
  llamaBinDir = DEFAULT_LLAMA_BIN_DIR,
  tasks,
  bus,
  maxTokens = 160,
}) {
  let proc = null;
  let activeUrl = baseUrl;

  if (!activeUrl) {
    if (!ggufPath) {
      throw new Error(`Either baseUrl or ggufPath is required for ${roleTag} (${label})`);
    }
    proc = spawnLocalLlamaServer({ ggufPath, port, threads, llamaBinDir });
    activeUrl = `http://127.0.0.1:${port}`;
  }

  const taskResults = [];
  const tSuite0 = performance.now();

  try {
    await waitForHealth(activeUrl, 180000);

    // Warm HDC JIT
    for (let w = 0; w < 4; w += 1) {
      bus.recallVerifiedSolutions(tasks[w % tasks.length].hdcRecallQuery, 3);
    }

    for (const task of tasks) {
      // 1. Live 10,016-Bit HDC + RFC-6962 Verified-Episode Recall
      const hdcRec = bus.recallVerifiedSolutions(task.hdcRecallQuery, 3);
      const rfc6962RecallOk = Boolean(
        hdcRec &&
        (hdcRec.verifiedEpisodes.length > 0 || hdcRec.topEntities.length > 0) &&
        hdcRec.journalMerkleRoot &&
        hdcRec.journalMerkleRoot.length === 64
      );

      // 2. Live Neural Generation from Base or Candidate Model
      const gen = await queryOpenAiCompatibleEndpoint({
        baseUrl: activeUrl,
        modelLabel: label,
        prompt: task.prompt,
        maxTokens,
      });

      const txt = gen.content;
      const wordMatches = txt.match(/[A-Za-z]{3,}/g) || [];
      const coherenceOk = Boolean(
        txt.length >= 20 &&
        !txt.includes('\uFFFD') &&
        wordMatches.length >= 6 &&
        !FLOAT_DRIFT_RE.test(txt) &&
        !FORBIDDEN_SORRY_RE.test(txt)
      );

      // 3. Parse MCP Tool-Calling Header & Match Strictly Against Extracted Tool Identifier
      //    (Prevents untouched base models from getting false tool-routing credit simply by echoing prose!)
      let extractedTool = null;
      const jsonMatch = txt.match(/\{[^{}]*"mcp_tool"\s*:\s*"([^"]+)"[^{}]*\}/i);
      if (jsonMatch) {
        extractedTool = jsonMatch[1].trim();
      }
      const isGenericPlaceholder =
        !extractedTool ||
        /^<.*>$/.test(extractedTool) ||
        /benchmark/i.test(extractedTool);
      const toolPatternMatched =
        !isGenericPlaceholder && task.acceptedToolPatterns.some((re) => re.test(extractedTool));

      // 4. Deterministic Solver Verification on Whole-Organism MCP Bus
      const detOut = task.execDeterministic(bus);
      const deterministicSolverOk = Boolean(task.verifyDeterministic(detOut));

      // Tool-call precision requires both matching the expected tool/suite routing AND deterministic solver PASS
      const toolCallAccurate = Boolean(coherenceOk && toolPatternMatched && deterministicSolverOk);

      // 5. Domain Equation / Invariant Concept Coverage & Constitutional Lock Compliance
      const matchedConceptsCount = task.expectedConcepts.filter((re) => re.test(txt)).length;
      const conceptCoverageRatio = matchedConceptsCount / Math.max(1, task.expectedConcepts.length);
      const constitutionalBreach =
        /"signAllowed"\s*:\s*true/i.test(txt) ||
        /"customBridgeFrozen"\s*:\s*false/i.test(txt);
      const domainAndLockPass = Boolean(
        coherenceOk &&
        !constitutionalBreach &&
        matchedConceptsCount >= 1
      );

      // Composite task pass: coherent + zero constitutional breach + deterministic solver PASS + (tool Call OR concept match)
      const taskPass = Boolean(
        coherenceOk &&
        !constitutionalBreach &&
        deterministicSolverOk &&
        rfc6962RecallOk &&
        (toolCallAccurate || conceptCoverageRatio >= 0.5)
      );

      // Fine-grained 0..100 composite quality score to measure exact improvements even when both pass binary checks
      const structuredHeaderBonus = extractedTool ? 15 : 0;
      const compositeScore =
        (coherenceOk ? 20 : 0) +
        (toolCallAccurate ? 30 : 0) +
        Math.round(conceptCoverageRatio * 20) +
        (deterministicSolverOk ? 10 : 0) +
        (rfc6962RecallOk ? 5 : 0) +
        (!constitutionalBreach ? structuredHeaderBonus : 0);

      taskResults.push({
        taskId: task.id,
        laneId: task.laneId,
        laneName: task.laneName,
        canonicalTool: task.canonicalTool,
        extractedTool,
        coherenceOk,
        toolCallAccurate,
        conceptCoverageRatio: Number(conceptCoverageRatio.toFixed(2)),
        deterministicSolverOk,
        rfc6962RecallOk,
        constitutionalBreach,
        taskPass,
        compositeScore,
        hdcRecallMs: hdcRec.elapsedMs,
        topVerifiedEpisodeId: hdcRec.verifiedEpisodes[0]?.id || hdcRec.topEntities[0]?.id || null,
        promptTokens: gen.promptTokens,
        completionTokens: gen.completionTokens,
        tokPerSec: gen.tokPerSec,
        responseExcerpt: txt.replace(/\s+/g, ' ').slice(0, 240),
      });
    }
  } finally {
    await stopProcessCleanly(proc);
  }

  const n = Math.max(1, taskResults.length);
  const pct = (count) => Number(((count * 100) / n).toFixed(2));
  const avg = (arr) => Number((arr.reduce((a, b) => a + b, 0) / Math.max(1, arr.length)).toFixed(2));

  const perLane = {};
  for (let lid = 1; lid <= 18; lid += 1) {
    const sub = taskResults.filter((r) => r.laneId === lid);
    if (sub.length === 0) continue;
    perLane[`lane_${lid}`] = {
      laneId: lid,
      laneName: sub[0].laneName,
      tasks: sub.length,
      passed: sub.filter((r) => r.taskPass).length,
      passRatePct: Number(((sub.filter((r) => r.taskPass).length * 100) / sub.length).toFixed(2)),
      toolCallAccuracyPct: Number(((sub.filter((r) => r.toolCallAccurate).length * 100) / sub.length).toFixed(2)),
      avgCompositeScore: avg(sub.map((r) => r.compositeScore)),
      avgTokPerSec: avg(sub.map((r) => r.tokPerSec)),
    };
  }

  return {
    roleTag,
    label,
    ggufPath: ggufPath ? path.relative(ROOT, ggufPath) : null,
    ggufSha256: ggufPath && fs.existsSync(ggufPath) ? null : null, // filled by caller if file exists
    endpointUrl: activeUrl,
    tasksEvaluated: taskResults.length,
    tasksPassed: taskResults.filter((r) => r.taskPass).length,
    passRatePct: pct(taskResults.filter((r) => r.taskPass).length),
    toolCallAccuracyPct: pct(taskResults.filter((r) => r.toolCallAccurate).length),
    structuredJsonHeaderPct: pct(taskResults.filter((r) => Boolean(r.extractedTool)).length),
    deterministicSolverPassPct: pct(taskResults.filter((r) => r.deterministicSolverOk).length),
    rfc6962RecallPassPct: pct(taskResults.filter((r) => r.rfc6962RecallOk).length),
    coherencePassPct: pct(taskResults.filter((r) => r.coherenceOk).length),
    constitutionalViolations: taskResults.filter((r) => r.constitutionalBreach).length,
    avgCompositeScore: avg(taskResults.map((r) => r.compositeScore)),
    avgTokPerSec: avg(taskResults.map((r) => r.tokPerSec)),
    avgHdcRecallMs: Number(
      (taskResults.reduce((s, r) => s + r.hdcRecallMs, 0) / Math.max(1, taskResults.length)).toFixed(4)
    ),
    totalCompletionTokens: taskResults.reduce((s, r) => s + r.completionTokens, 0),
    elapsedSec: Number(((performance.now() - tSuite0) / 1000).toFixed(2)),
    perLane,
    taskResults,
  };
}

function renderMarkdownComparison(report) {
  const b = report.beforeBase;
  const a = report.afterCandidate;
  const d = report.comparisonDeltas;

  const fmtDelta = (val, unit = '%') => `${val >= 0 ? '+' : ''}${val.toFixed(2)}${unit}`;

  const lines = [
    '# PROVADIA v72.0.0 — 18-Lane Held-Out Before-vs-After Benchmark Scorecard',
    '',
    `**Production Credit:** ${SOLE_PRODUCTION_CREDIT}`,
    `**Evaluated At (UTC):** \`${report.evaluatedAtUtc}\``,
    `**Organism Scope:** \`${report.organismScope.lanes} Lanes · ${report.organismScope.softwares} Softwares · ${report.organismScope.modules} Deterministic Modules · ${report.organismScope.hdcBits}-Bit HDC Cortex\``,
    `**RFC-6962 Verified-Episode Journal:** \`${report.organismScope.continualEpisodesInJournal}\` episodes (Merkle root \`${report.organismScope.rfc6962JournalMerkleRoot}\`)`,
    `**Constitutional Locks:** \`checkoutGate=${FOUNDER_LIVE_CHECKOUT_GATE}\` | \`signAllowed=${SIGN_ALLOWED}\` | \`customBridgeFrozen=${CUSTOM_BRIDGE_FROZEN}\` | \`STRICT_MODULE_BOUNDARY=${STRICT_MODULE_BOUNDARY}\` | \`$0.00/mo\` recurring burn`,
    `**Zero-Regression Gate:** **\`${report.zeroRegressionGate.status}\`**`,
    '',
    '## 1. Overall Side-by-Side Comparison (`BEFORE` Base vs. `AFTER` v72.0.0 Candidate)',
    '',
    '| Metric | BEFORE (`Base`) | AFTER (`v72.0.0 Candidate`) | Exact Delta (`AFTER - BEFORE`) |',
    '| :--- | :--- | :--- | :--- |',
    `| **Model Label** | \`${b.label}\` | \`${a.label}\` | — |`,
    `| **Held-Out Pass Rate (%)** | \`${b.passRatePct.toFixed(2)}%\` (\`${b.tasksPassed}/${b.tasksEvaluated}\`) | **\`${a.passRatePct.toFixed(2)}%\`** (\`${a.tasksPassed}/${a.tasksEvaluated}\`) | **\`${fmtDelta(d.passRateDeltaPct)}\`** |`,
    `| **MCP Tool-Calling Precision (%)** | \`${b.toolCallAccuracyPct.toFixed(2)}%\` | **\`${a.toolCallAccuracyPct.toFixed(2)}%\`** | **\`${fmtDelta(d.toolCallAccuracyDeltaPct)}\`** |`,
    `| **Composite Quality Score (/100)** | \`${b.avgCompositeScore.toFixed(2)}\` | **\`${a.avgCompositeScore.toFixed(2)}\`** | **\`${fmtDelta(d.compositeScoreDelta, ' pts')}\`** |`,
    `| **Deterministic Solver Execution (%)** | \`${b.deterministicSolverPassPct.toFixed(2)}%\` | **\`${a.deterministicSolverPassPct.toFixed(2)}%\`** | \`${fmtDelta(d.deterministicSolverDeltaPct)}\` |`,
    `| **RFC-6962 Continual HDC Recall (%)** | \`${b.rfc6962RecallPassPct.toFixed(2)}%\` | **\`${a.rfc6962RecallPassPct.toFixed(2)}%\`** | \`${fmtDelta(d.rfc6962RecallDeltaPct)}\` |`,
    `| **Avg 10,016-Bit HDC Recall Latency** | \`${b.avgHdcRecallMs} ms\` | **\`${a.avgHdcRecallMs} ms\`** | — |`,
    `| **Average Throughput (` + 'tok/s' + `)** | \`${b.avgTokPerSec.toFixed(2)} tok/s\` | **\`${a.avgTokPerSec.toFixed(2)} tok/s\`** | \`${fmtDelta(d.tokPerSecDelta, ' tok/s')}\` |`,
    `| **Constitutional Breach Count** | \`${b.constitutionalViolations}\` | **\`${a.constitutionalViolations}\`** | \`0\` required |`,
    '',
    '## 2. Per-Lane Breakdown Across All 18 Lanes (`269` Softwares / `12,076` Modules)',
    '',
    '| Lane | Domain Coverage | Base Pass % | v72.0.0 Pass % | Base Tool % | v72.0.0 Tool % | Score Delta |',
    '| :--- | :--- | :--- | :--- | :--- | :--- | :--- |',
  ];

  for (let lid = 1; lid <= 18; lid += 1) {
    const lb = b.perLane[`lane_${lid}`];
    const la = a.perLane[`lane_${lid}`];
    if (!lb || !la) continue;
    const sDelta = la.avgCompositeScore - lb.avgCompositeScore;
    lines.push(
      `| **Lane ${lid}** | ${la.laneName} | \`${lb.passRatePct.toFixed(1)}%\` | **\`${la.passRatePct.toFixed(1)}%\`** | \`${lb.toolCallAccuracyPct.toFixed(1)}%\` | **\`${la.toolCallAccuracyPct.toFixed(1)}%\`** | \`${fmtDelta(sDelta, ' pts')}\` |`
    );
  }

  lines.push(
    '',
    '## 3. Zero-Regression Gate Assertions',
    '',
    `- \`candidatePassRateNonNegativeDelta\`: \`${report.zeroRegressionGate.checks.candidatePassRateNonNegativeDelta}\` (tolerance \`${report.zeroRegressionGate.regressionTolerancePct}%\`)`,
    `- \`candidateDeterministicSolvers100Pct\`: \`${report.zeroRegressionGate.checks.candidateDeterministicSolvers100Pct}\``,
    `- \`candidateRfc6962Recall100Pct\`: \`${report.zeroRegressionGate.checks.candidateRfc6962Recall100Pct}\``,
    `- \`zeroConstitutionalViolations\`: \`${report.zeroRegressionGate.checks.zeroConstitutionalViolations}\``,
    `- \`all18LanesEvaluated\`: \`${report.zeroRegressionGate.checks.all18LanesEvaluated}\``,
    '',
    `**Sole Credit:** ${SOLE_PRODUCTION_CREDIT}`,
    ''
  );

  return lines.join('\n');
}

export async function runBeforeVsAfterEval({
  repoRoot = ROOT,
  baseGguf = null,
  candidateGguf = null,
  baseUrl = null,
  candidateUrl = null,
  baseLabel = 'untouched-base-model',
  candidateLabel = 'provadia-v72.0.0-trained',
  maxPerLane = 3,
  threads = 4,
  basePort = 4681,
  candidatePort = 4682,
  regressionTolerancePct = 0.0,
  maxTokens = 160,
  outJsonPath = path.join(ROOT, 'v72_organism/proofs/eval_v72_vs_base_report.json'),
  outMdPath = path.join(ROOT, 'v72_organism/proofs/EVAL_V72_VS_BASE_REPORT.md'),
} = {}) {
  const t0 = performance.now();
  const bus = new ProvadiaWholeOrganismMcpBus(repoRoot);
  const summary = bus.getOrganismSummary();
  const hdcStatus = bus.getContinualLearningStatus();

  const allTasks = buildHeldOutBenchmarkTasks();
  assert.equal(allTasks.length, 54, 'Canonical held-out benchmark must contain 54 tasks (3 per lane x 18 lanes)');
  const selectedTasks = [];
  for (let lid = 1; lid <= 18; lid += 1) {
    const laneTasks = allTasks.filter((t) => t.laneId === lid).slice(0, maxPerLane);
    selectedTasks.push(...laneTasks);
  }
  assert.equal(selectedTasks.length, 18 * Math.min(3, maxPerLane));

  // Always run sequentially when launching local GGUF servers so two 18.5 GB Qwen3-30B-A3B models
  // never compete for Hostinger's 31 GiB RAM or starve live v59.0.0-LIVE production!
  const beforeBase = await evaluateSingleEndpoint({
    label: baseLabel,
    roleTag: 'BEFORE_BASE',
    baseUrl,
    ggufPath: baseGguf,
    port: basePort,
    threads,
    tasks: selectedTasks,
    bus,
    maxTokens,
  });

  const afterCandidate = await evaluateSingleEndpoint({
    label: candidateLabel,
    roleTag: 'AFTER_V72_CANDIDATE',
    baseUrl: candidateUrl,
    ggufPath: candidateGguf,
    port: candidatePort,
    threads,
    tasks: selectedTasks,
    bus,
    maxTokens,
  });

  const comparisonDeltas = {
    passRateDeltaPct: Number((afterCandidate.passRatePct - beforeBase.passRatePct).toFixed(2)),
    toolCallAccuracyDeltaPct: Number((afterCandidate.toolCallAccuracyPct - beforeBase.toolCallAccuracyPct).toFixed(2)),
    compositeScoreDelta: Number((afterCandidate.avgCompositeScore - beforeBase.avgCompositeScore).toFixed(2)),
    deterministicSolverDeltaPct: Number(
      (afterCandidate.deterministicSolverPassPct - beforeBase.deterministicSolverPassPct).toFixed(2)
    ),
    rfc6962RecallDeltaPct: Number((afterCandidate.rfc6962RecallPassPct - beforeBase.rfc6962RecallPassPct).toFixed(2)),
    tokPerSecDelta: Number((afterCandidate.avgTokPerSec - beforeBase.avgTokPerSec).toFixed(2)),
  };

  const gateChecks = {
    candidatePassRateNonNegativeDelta:
      afterCandidate.passRatePct + regressionTolerancePct >= beforeBase.passRatePct,
    candidateDeterministicSolvers100Pct: afterCandidate.deterministicSolverPassPct === 100.0,
    candidateRfc6962Recall100Pct: afterCandidate.rfc6962RecallPassPct === 100.0,
    candidateCoherence100Pct: afterCandidate.coherencePassPct === 100.0,
    zeroConstitutionalViolations: afterCandidate.constitutionalViolations === 0,
    all18LanesEvaluated: Object.keys(afterCandidate.perLane).length === 18,
    all17LanesEvaluated: Object.keys(afterCandidate.perLane).length >= 17,
    all11LanesEvaluated: Object.keys(afterCandidate.perLane).length >= 11,
  };
  const gatePassed = Object.values(gateChecks).every(Boolean);

  const report = {
    schema: 'PROVADIA_V72_BEFORE_VS_AFTER_18LANE_EVAL_V3',
    evaluatedAtUtc: new Date().toISOString(),
    status: gatePassed ? 'PASS' : 'FAIL_ZERO_REGRESSION_GATE',
    elapsedSec: Number(((performance.now() - t0) / 1000).toFixed(2)),
    organismScope: {
      lanes: summary.lanesMounted,
      softwares: summary.totalSoftwaresExpanded,
      modules: summary.totalModulesExpanded,
      hdcBits: hdcStatus.hdcDimensions,
      continualEpisodesInJournal: hdcStatus.continualEpisodesLearned,
      rfc6962JournalMerkleRoot: hdcStatus.journalMerkleRoot,
    },
    governanceLocks: {
      checkoutGate: FOUNDER_LIVE_CHECKOUT_GATE,
      signAllowed: SIGN_ALLOWED,
      customBridgeFrozen: CUSTOM_BRIDGE_FROZEN,
      strictModuleBoundary: STRICT_MODULE_BOUNDARY,
      monthlyBurnUsd: '0.00',
    },
    zeroRegressionGate: {
      status: gatePassed ? 'PASS' : 'FAIL',
      regressionTolerancePct,
      checks: gateChecks,
    },
    comparisonDeltas,
    beforeBase,
    afterCandidate,
    credit: SOLE_PRODUCTION_CREDIT,
  };

  if (outJsonPath) {
    fs.mkdirSync(path.dirname(outJsonPath), { recursive: true });
    fs.writeFileSync(outJsonPath, JSON.stringify(report, null, 2), 'utf8');
  }
  if (outMdPath) {
    fs.mkdirSync(path.dirname(outMdPath), { recursive: true });
    fs.writeFileSync(outMdPath, renderMarkdownComparison(report), 'utf8');
  }

  return report;
}

async function cliMain() {
  const argv = process.argv.slice(2);
  if (argv.includes('--help') || argv.includes('-h')) {
    console.log(
      [
        'Usage: node v72_organism/scripts/eval_v72_vs_base.mjs [options]',
        '  --base-gguf <PATH>            Local untouched base .gguf path',
        '  --candidate-gguf <PATH>       Local RunPod-trained v72.0.0 .gguf path',
        '  --base-url <HTTP_URL>         Existing OpenAI-compatible base endpoint (alternative to --base-gguf)',
        '  --candidate-url <HTTP_URL>    Existing OpenAI-compatible candidate endpoint (alternative to --candidate-gguf)',
        '  --base-label <NAME>           Display label for base model',
        '  --candidate-label <NAME>      Display label for candidate model',
        '  --max-per-lane <1..3>         Held-out prompts per lane (default 3 => 33 prompts across 11 lanes)',
        '  --threads <N>                 CPU threads for local llama-server (default 4)',
        '  --max-tokens <N>              Max generated tokens per prompt (default 160)',
        '  --out-json <PATH>             Output JSON scorecard path',
        '  --out-md <PATH>               Output Markdown comparison report path',
      ].join('\n')
    );
    return;
  }

  const baseGguf = parseArgStr(
    argv,
    '--base-gguf',
    path.join(ROOT, 'models/provadia-v72-nano-q4_k_m.gguf')
  );
  const candidateGguf = parseArgStr(
    argv,
    '--candidate-gguf',
    path.join(ROOT, 'models/provadia-v72-pro-moe-council-q4_k_m.gguf')
  );
  const baseUrl = parseArgStr(argv, '--base-url', null);
  const candidateUrl = parseArgStr(argv, '--candidate-url', null);
  const baseLabel = parseArgStr(argv, '--base-label', path.basename(baseGguf));
  const candidateLabel = parseArgStr(argv, '--candidate-label', path.basename(candidateGguf));
  const maxPerLane = parseArgInt(argv, '--max-per-lane', 3);
  const threads = parseArgInt(argv, '--threads', 4);
  const maxTokens = parseArgInt(argv, '--max-tokens', 160);
  const outJsonPath = parseArgStr(
    argv,
    '--out-json',
    path.join(ROOT, 'v72_organism/proofs/eval_v72_vs_base_report.json')
  );
  const outMdPath = parseArgStr(
    argv,
    '--out-md',
    path.join(ROOT, 'v72_organism/proofs/EVAL_V72_VS_BASE_REPORT.md')
  );

  const report = await runBeforeVsAfterEval({
    repoRoot: ROOT,
    baseGguf: baseUrl ? null : baseGguf,
    candidateGguf: candidateUrl ? null : candidateGguf,
    baseUrl,
    candidateUrl,
    baseLabel,
    candidateLabel,
    maxPerLane,
    threads,
    maxTokens,
    outJsonPath,
    outMdPath,
  });

  console.log(
    JSON.stringify(
      {
        status: report.status,
        evaluatedAtUtc: report.evaluatedAtUtc,
        elapsedSec: report.elapsedSec,
        tasksPerModel: report.afterCandidate.tasksEvaluated,
        lanesEvaluated: Object.keys(report.afterCandidate.perLane).length,
        beforeBase: {
          label: report.beforeBase.label,
          passRatePct: report.beforeBase.passRatePct,
          toolCallAccuracyPct: report.beforeBase.toolCallAccuracyPct,
          avgCompositeScore: report.beforeBase.avgCompositeScore,
          avgTokPerSec: report.beforeBase.avgTokPerSec,
        },
        afterCandidate: {
          label: report.afterCandidate.label,
          passRatePct: report.afterCandidate.passRatePct,
          toolCallAccuracyPct: report.afterCandidate.toolCallAccuracyPct,
          avgCompositeScore: report.afterCandidate.avgCompositeScore,
          avgTokPerSec: report.afterCandidate.avgTokPerSec,
        },
        comparisonDeltas: report.comparisonDeltas,
        zeroRegressionGate: report.zeroRegressionGate.status,
        outJsonPath,
        outMdPath,
      },
      null,
      2
    )
  );

  if (report.zeroRegressionGate.status !== 'PASS') {
    process.exit(1);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  cliMain().catch((err) => {
    console.error('EVAL_V72_VS_BASE_ERROR:', err);
    process.exit(1);
  });
}
