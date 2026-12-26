# SKILL S2 — Solana Jupiter Metis + Jito Atomic Bundle Arbitrage SOP

> **Skill ID:** `SKILL_S2_SOLANA_METIS_JITO_ATOMIC_ARB`
> **Stream Status:** `ACTIVE` (Local Simulation + Shadow Ledger -> `FVR-19` Human-Armed Live)
> **Corpus Lineage:** `FMZ Quant` (`UCXwp9XvBIl5AoAWgOIQu2fg`: `digest-topic/11074`, `digest-topic/11073`, `digest-topic/11044`) + Solana Jupiter Metis & Jito Block Engine primary specifications + MCP Typed Tool Bus (`UCPjNBjflYl0-HQtUvOx0Ibw`: `video_id = GOHdTwKdT14`).

---

## 1. Mission & Zero-Legging Atomic Guarantee

Execute pure on-chain cyclic and triangular arbitrage across heterogeneous Solana liquidity venues (Meteora DLMM, Raydium CLMM/CPMM, Orca Whirlpools, Phoenix/OpenBook CLOBs) starting and ending in **USDC** (or **WSOL**) within a **single atomic transaction or Jito 5-transaction atomic bundle**.

**Structural Advantage over Non-Atomic Taker Strategies:**
1. **Zero Legging Risk:** Either all swap hops + validator tip execute sequentially and leave strictly higher ending USDC balance in the vault ATA, OR the entire transaction/bundle fails atomically.
2. **Zero On-Chain Revert Burn via Jito Block Engine:** Jito Block Engines simulate the bundle against top-of-slot/mid-slot state and drop losing/reverting bundles off-chain before block inclusion (`0` lamports lost on stale-pool misses).

---

## 2. Mathematical Model of Cyclic Multi-Pool Arbitrage

Consider an $H$-hop cyclic path $\mathcal{P} = (e_1, e_2, \dots, e_H)$ over token mints $M_0 \to M_1 \to \dots \to M_H$ where $M_0 = M_H = \text{USDC}$ (`EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v`):

1. **Hop Transfer Function $T_h(a_{h-1})$:**
   - **Constant-Product Pool (`x * y = k`, fee rate $\phi_h$ in bps):**
     $$T_h^{\text{CPMM}}(a) = \left\lfloor \frac{Y_h \cdot \lfloor a \cdot (10{,}000 - \phi_h) / 10{,}000 \rfloor}{X_h + \lfloor a \cdot (10{,}000 - \phi_h) / 10{,}000 \rfloor} \right\rfloor$$
   - **Concentrated Tick Pool (Raydium CLMM / Orca Whirlpool, $\sqrt{P}$ Q64.64 ticks):**
     Piecewise exact traversal across initialized tick ranges $[p_r, p_{r+1}]$ with liquidity $\mathcal{L}_r$.
   - **Meteora DLMM Discrete Bins ($P_i X_i + Y_i = L_i$):**
     Zero intra-bin slippage at discrete price $P_i = (1 + s/10000)^i$, net of dynamic fee $f_{\text{total}} = f_{\text{base}} + f_v$.
2. **Optimal Input Size $A^*$ (Concave Profit Maximization Subject to G27 Cap):**
   For two constant-product hops with effective forward exchange rate product $\rho_0 = \prod_{h=1}^H \frac{Y_h(1-\tilde{\phi}_h)}{X_h} > 1$, the unconstrained profit-maximizing input is:
   $$A_{\text{opt}} = \frac{\sqrt{\rho_0} - 1}{\alpha_{\text{eff}}}, \qquad A_{\text{slice}} = \min\left(A_{\text{opt}},\; \texttt{350\_000\_000n},\; B_{\text{vault,uUSD}}\right)$$
   If total profitable capacity exceeds `$350.00` (`350_000_000n` uUSD), G27 enforces discrete slot-separated slices ($1 \times \$29.69$, $1 \times \$50$, $1 \times \$100$, $2 \times \$250$ for `$500`, $3 \times \$343.23$ for `$1,029.69`).

---

## 3. Dynamic Jito Tip Auction & `BigInt` Profit Guard

### 3.1 Tip Sizing Law (Never Hardcode Tips)
Hardcoded low tips lose every competitive slot; hardcoded high tips donate >100% of micro-ticket edge on `$29.69` trades. Poll Jito tip-floor telemetry (`p50`, `p75` landed bundle tip in lamports) and compute:

$$\Pi_{\text{pre\_tip,uUSD}} = A_{\text{out,sim,uUSD}} - A_{\text{in,uUSD}} - F_{\text{base\_cu,uUSD}}$$

$$\Pi_{\text{pre\_tip,lamports}} = \left\lfloor \frac{\Pi_{\text{pre\_tip,uUSD}} \cdot 10^9}{P_{\text{SOL,uUSD}}} \right\rfloor$$

$$L_{\text{tip}} = \left\lfloor \alpha_{\text{bid}} \cdot \Pi_{\text{pre\_tip,lamports}} \right\rfloor, \qquad \alpha_{\text{bid}} \in [0.15, 0.25]$$

**Admission Gate:**
1. Require $L_{\text{tip}} \ge \max(\texttt{1\_000n}, L_{\text{jito,p50\_floor}})$ (bundle is competitive in current slot auction).
2. Require net retained profit after base signature + CU + Jito tip:
   $$\Pi_{\text{retained,uUSD}} = A_{\text{out,sim,uUSD}} - A_{\text{in,uUSD}} - \left\lceil \frac{(L_{\text{base}} + L_{\text{cu}} + L_{\text{tip}}) \cdot P_{\text{SOL,uUSD}}}{10^9} \right\rceil \ge \Pi_{\min,\text{uUSD}}$$
   where $\Pi_{\min,\text{uUSD}} = \max(\texttt{25\_000n}, \lceil A_{\text{in,uUSD}} \cdot 2 / 10{,}000 \rceil)$ (`>= $0.025` AND `>= +2 bps` retained profit).

### 3.2 Worked Micro-Ticket Verification (`$29.69` vs `$1,029.69` at $P_{\text{SOL}} = \$60.00$)
- **`$29.69` (`29_690_000n` uUSD), 2-pool spread `22 bps`, pool fees `4 + 4 = 8 bps`, simulated slippage `2 bps` (`12 bps` pre-chain gross margin $= 356{,}280\text{ uUSD} = 5{,}938{,}000\text{ lamports}$):**
  - Base + CU fee: `10_000n` lamports (`600 uUSD`).
  - Dynamic 18% Jito tip: $\lfloor 0.18 \times 5{,}928{,}000 \rfloor = 1{,}067{,}040$ lamports (`64,023 uUSD` $= \$0.0640$, clearing high congestion tip floors easily!) — or during normal p50 (`15,000` lamports $= \$0.0009$) capped/floored by competitive auction policy, retaining **`+$0.2917` to `+$0.3548` net risk-free USDC** in a single 400 ms slot!
- **`$1,029.69` (`1_029_690_000n` uUSD), G27-sliced into $3 \times \$343.23$ (`343_230_000n` uUSD):**
  - Each `$343.23` slice cleared independently with fresh `simulateTransaction` verification, netting **`+$2.7443`/slice (`+$8.2330` across 3 slices)** at `22 bps` gross / `14 bps` fee+slippage.

---

## 4. Mandatory 6-Stage Execution Pipeline

1. **Stage 1 — Mint Hygiene Veto (`< 2 ms` cached / RPC account check):**
   Every intermediate token $M_1, \dots, M_{H-1}$ MUST pass the Token-2022 Hygiene Gate (`SKILL_TRAPS §2`): reject any mint with `TransferFeeConfig.bps > 0`, `TransferFeeConfigAuthority != null`, `PermanentDelegate != null`, `TransferHook != null`, or `DefaultAccountState == Frozen`.
2. **Stage 2 — Metis Two-Leg Disjoint Route Construction:**
   Query Leg 1 (`USDC -> M_1` via Venue X) and Leg 2 (`M_1 -> USDC` via Venue Y, excluding Venue X pool pubkey so legs never self-cancel on the same pool!) using Address Lookup Tables (ALTs) to fit within the `1,232-byte` Solana IPv6 packet MTU.
3. **Stage 3 — Compute Budget Tightening:**
   Set explicit `ComputeBudgetProgram.setComputeUnitLimit({ units: simUnits * 110 / 100 })` (never leave default `200,000`–`1,400,000` CU waste; lower CU increases Jito/scheduler priority-per-CU density).
4. **Stage 4 — On-Chain Post-Balance Assertion:**
   Include strict `otherAmountThreshold = A_in_uusd + chainCostUusd + minRetainedUusd` on the closing leg so the SPL swap program itself reverts if output USDC falls 1 micro-USD short of net profitability.
5. **Stage 5 — Local RPC `simulateTransaction` Verification:**
   Run `simulateTransaction(..., { sigVerify: false, replaceRecentBlockhash: true, accounts: { addresses: [vaultUsdcAta] } })` and assert `postTokenBalance - preTokenBalance >= minRetainedUusd` before signing/dispatching.
6. **Stage 6 — Jito Bundle Dispatch (`FVR-19` Guarded):**
   In shadow mode, log the exact simulated `postTokenBalance - preTokenBalance` receipt to DuckDB. When human-armed under `FVR-19`, submit `sendBundle` exclusively to Jito Block Engine (`dontFront` account marker included), **never** to unguarded public `sendTransaction` endpoints.

*A PROVADIA Production.*
