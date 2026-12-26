# SKILL S1 — Pre-Funded Dual-Inventory CEX-DEX Arbitrage SOP

> **Skill ID:** `SKILL_S1_PREFUNDED_CEX_DEX_ARB`
> **Stream Status:** `ACTIVE` (Shadow-First -> `FVR-19` Human-Armed Live)
> **Corpus Lineage:** `FMZ Quant` (`UCXwp9XvBIl5AoAWgOIQu2fg`: `digest-topic/11116`, `digest-topic/11074`, `digest-topic/11073`, `video_id = FpMGWfFVlM8`, `ozrEqKaydHs`) + Thin-Agent Thick-`SKILL.md` SOP (`UCPjNBjflYl0-HQtUvOx0Ibw`: `video_id = xHsftiyT9pQ`, `eA9Zf2-qYYM`).

---

## 1. Mission & Architectural Invariant

Capture cross-venue price dislocations between a Tier-1 Centralized Exchange orderbook (OKX, Kraken, Coinbase, Gate, Bitget, KuCoin) and a Solana on-chain liquidity router (Jupiter Metis / Raydium CLMM / Orca Whirlpool / Meteora DLMM) **with zero bridge or withdrawal latency exposure**.

**Core Invariant (Zero In-Flight Bridge Exposure):**
Never buy on Venue A, withdraw across chain, and pray the spread survives for 3–15 minutes. Both venues hold **pre-funded split inventory** (`50%` CEX sub-account, `50%` Solana vault), and both legs execute within the same `< 800 ms` execution window so net portfolio delta remains $\Delta_{\text{net}} = 0$ at every slot.

---

## 2. Inventory Topology & G27 Slicing Law

Given total allocated S1 capital $C_{\text{uUSD}}$ (`BigInt` micro-USD, $1\text{ USD} = 10^6\text{ uUSD}$):

1. **Initial Pre-Funded 4-Bucket Split:**
   - $B_{\text{CEX,USDC}} = \lfloor 0.25 \cdot C_{\text{uUSD}} \rfloor$
   - $B_{\text{CEX,SOL}} = \lfloor 0.25 \cdot C_{\text{uUSD}} \cdot 10^9 / P_{\text{SOL,uUSD}} \rfloor$ lamports
   - $B_{\text{DEX,USDC}} = \lfloor 0.25 \cdot C_{\text{uUSD}} \rfloor$
   - $B_{\text{DEX,SOL}} = \lfloor 0.25 \cdot C_{\text{uUSD}} \cdot 10^9 / P_{\text{SOL,uUSD}} \rfloor$ lamports (plus `50_000_000n` lamports $= 0.05\text{ SOL}$ untouchable gas reserve).
2. **G27 Ticket Auto-Slicing (`MAX_SLICE_UUSD = 350_000_000n`):**
   For deployable leg size $W_{\text{uUSD}}$, enforce equal-tranche slicing:
   $$k = \left\lceil \frac{W_{\text{uUSD}}}{350{,}000{,}000} \right\rceil, \qquad N_j = \left\lfloor \frac{W_{\text{uUSD}}}{k} \right\rfloor + \mathbb{I}(j \le W_{\text{uUSD}} \bmod k)$$
   - `$29.69` (`29_690_000n` uUSD) $\implies 1 \times \$29.69$
   - `$50.00` (`50_000_000n` uUSD) $\implies 1 \times \$50.00$
   - `$100.00` (`100_000_000n` uUSD) $\implies 1 \times \$100.00$
   - `$500.00` (`500_000_000n` uUSD) $\implies 2 \times \$250.00$ (`250_000_000n` uUSD each)
   - `$1,029.69` (`1_029_690_000n` uUSD) $\implies 3 \times \$343.23$ (`343_230_000n` uUSD each)

---

## 3. Exact `BigInt` Pre-Trade Net Edge Equation

### 3.1 L2 Orderbook & AMM Depth VWAP Pricing
Never evaluate spreads from top-of-book mid-prices (`(bid1 + ask1)/2`). Walk the live L2 orderbook levels $\{(p_m, q_m)\}_{m=1}^M$ up to target base quantity $Q_{\text{target}}$ (truncated to exchange lot precision via FMZ-style `_N(Q, amountPrecision)` and `tickSize` price increments):
$$P_{\text{CEX,VWAP}}(Q_{\text{target}}) = \frac{\sum_{m=1}^{m^*} p_m \cdot \tilde{q}_m}{Q_{\text{target}}}, \qquad \sum_{m=1}^{m^*} \tilde{q}_m = Q_{\text{target}}$$
Require available top-5-level depth $\sum_{m=1}^5 q_m \ge 3 \cdot Q_{\text{target}}$ (3x depth safety ratio from `digest-topic/11116`).

### 3.2 Micro-USD Profit & Breakeven Formula
For Direction A (`Buy DEX Ask` at $P_{\text{DEX,eff}}$, `Sell CEX Bid` at $P_{\text{CEX,VWAP}}$) on slice notional $N_{\text{uUSD}}$:

1. **Executable Gross Spread (`bps`):**
   $$S_{\text{gross,bps}} = \left\lfloor \frac{(P_{\text{CEX,VWAP,uUSD}} - P_{\text{DEX,quote,uUSD}}) \cdot 10{,}000}{P_{\text{DEX,quote,uUSD}}} \right\rfloor$$
   $$G_{\text{uUSD}} = \texttt{(N\_uusd * S\_gross\_bps) / 10\_000n}$$
2. **Proportional Venue Friction (`CEIL`):**
   $$D_{\text{bps}} = f_{\text{CEX,taker,bps}} + f_{\text{DEX,pool,bps}} + s_{\text{CEX,guard,bps}} + s_{\text{DEX,guard,bps}}$$
   $$D_{\text{prop,uUSD}} = \texttt{(N\_uusd * D\_bps + 9\_999n) / 10\_000n}$$
3. **On-Chain Execution + Amortized Rebalance Fixed Cost (`CEIL`):**
   $$F_{\text{fixed,uUSD}} = \left\lceil \frac{(L_{\text{base}} + L_{\text{cu}} + L_{\text{jito\_tip}}) \cdot P_{\text{SOL,uUSD}}}{10^9} \right\rceil + F_{\text{reb\_amort,uUSD}}$$
   where $F_{\text{reb\_amort,uUSD}} = \lceil F_{\text{withdrawal,uUSD}} / M_{\text{natural\_cycles}} \rceil$ (default `5_000n` uUSD $= \$0.0050$ when natural bi-directional mean-reversion clears $\ge 85\%$ of inventory skews without withdrawals).
4. **Strict Execution Admission Gate:**
   $$\Pi_{\text{net,uUSD}} = G_{\text{uUSD}} - D_{\text{prop,uUSD}} - F_{\text{fixed,uUSD}} \ge \Pi_{\min,\text{uUSD}}$$
   where $\Pi_{\min,\text{uUSD}} = \max\left(\texttt{50\_000n},\; \lceil N_{\text{uUSD}} \cdot 3 / 10{,}000 \rceil\right)$ (at least `$0.05` AND `+3 bps` net post-friction margin).

### 3.3 Reference `BigInt` TypeScript/Node Implementation
```javascript
export function evaluateS1SliceBigInt({
  notionalUusd,       // e.g. 29_690_000n ($29.69)
  grossSpreadBps,     // e.g. 35n
  cexFeeBps,          // e.g. 10n (0.10% taker)
  dexFeeBps,          // e.g. 4n  (0.04% CLMM/DLMM)
  slippageGuardBps,   // e.g. 2n..7n (depth-scaled)
  chainLamports,      // e.g. 25_000n
  solPriceUusd,       // e.g. 60_000_000n ($60.00)
  rebAmortUusd = 5_000n,
}) {
  if (notionalUusd <= 0n || notionalUusd > 350_000_000n) {
    return { admit: false, veto: 'ERR_G27_SLICE_BOUND_VIOLATION' };
  }
  const grossUusd = (notionalUusd * grossSpreadBps) / 10_000n;
  const totalDragBps = cexFeeBps + dexFeeBps + slippageGuardBps;
  const propCostUusd = (notionalUusd * totalDragBps + 9_999n) / 10_000n;
  const chainCostUusd =
    (chainLamports * solPriceUusd + 999_999_999n) / 1_000_000_000n;
  const fixedCostUusd = chainCostUusd + rebAmortUusd;
  const netProfitUusd = grossUusd - propCostUusd - fixedCostUusd;
  const minFloorUusd =
    (notionalUusd * 3n + 9_999n) / 10_000n > 50_000n
      ? (notionalUusd * 3n + 9_999n) / 10_000n
      : 50_000n;
  const minBreakevenBps =
    totalDragBps + ((fixedCostUusd + minFloorUusd) * 10_000n + notionalUusd - 1n) / notionalUusd;
  return {
    admit: netProfitUusd >= minFloorUusd,
    grossUusd,
    propCostUusd,
    fixedCostUusd,
    netProfitUusd,
    minBreakevenBps,
  };
}
```

---

## 4. Two-Leg Execution Sequence & Legging Failure Recovery

1. **Pre-Flight Check (`< 15 ms`):**
   - Verify `SKILL_TRAPS` Token-2022 mint hygiene (`0` transfer fee, `null` permanent delegate, `null` transfer hook, un-frozen vault ATA).
   - Verify CEX currency network status via CCXT (`deposit === true && withdraw === true`) so inventory is never trapped on a halted exchange rail.
   - Verify exchange symbol `tickSize`, `lotSize`, and `minNotional` (e.g., `$5.00` or `$10.00` CEX minimum — `$29.69` clears all Tier-1 CEX `minNotional` thresholds cleanly).
2. **Leg Ordering (`Less-Liquid / Uncertain On-Chain Leg First`):**
   - Submit Solana DEX swap via Jito bundle with tight `slippageBps <= 8` (`minAmountOut` hard-enforced on-chain).
   - The instant Jito bundle confirmation / pre-confirmation arrives (`1` slot $\approx 400\text{ ms}$), fire CEX `IOC` limit order (`price = bid_vwap * (1 - 0.0005)`) for exact filled base quantity `filledLamports`.
   - **Emergency Hedge Fallback:** If CEX IOC partially fills (`filled < target`), immediately fire CEX market/aggressive-IOC sweep on residual `target - filled`; if CEX API returns `5xx` timeout, unwind the on-chain fill back to USDC in the next Solana slot and open a `COOLDOWN_15M` breaker on that CEX connector.

---

## 5. Inventory Skew & Off-Peak Rebalance Policy

Define normalized inventory skew for asset $A$:
$$\sigma_{\text{skew}} = \frac{|Q_{A,\text{CEX}} - Q_{A,\text{DEX}}|}{Q_{A,\text{CEX}} + Q_{A,\text{DEX}}}$$
- **Zone 1 ($\sigma_{\text{skew}} \le 0.50$):** Symmetric normal operation (`both directions armed`).
- **Zone 2 ($0.50 < \sigma_{\text{skew}} \le 0.75$):** Asymmetric threshold bias — lower required margin on skew-reducing direction by `-2 bps` (down to `+3 bps` floor) and raise threshold on skew-increasing direction by `+8 bps` so natural market oscillation rebalances inventory for **profit instead of withdrawal fees**.
- **Zone 3 ($\sigma_{\text{skew}} > 0.75$ for $> 6\text{ hours}$):** Execute single batched USDC SPL transfer + CEX deposit during low-volatility window, keeping opposite inventory delta hedged throughout transit.

*A PROVADIA Production.*
