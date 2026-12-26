# SKILL S3 — Delta-Neutral Spot + `1x` Short Perp Funding Carry SOP

> **Skill ID:** `SKILL_S3_DELTA_NEUTRAL_FUNDING_CARRY`
> **Stream Status:** `ACTIVE` (Shadow Basis Monitor -> `FVR-19` Human-Armed Live)
> **Corpus Lineage:** `FMZ Quant` (`UCXwp9XvBIl5AoAWgOIQu2fg`: `digest-topic/11114` *Boros Funding Rate Hedging: 3-Leg & 4-Leg Yield and Cost Breakdown*, `digest-topic/11091` *The ANT Spread*, `video_id = Ex6inF73Saw`) + Institutional Unified-Margin Haircut Mathematics.

---

## 1. Mission & Zero-Delta Structure

Harvest structural positive perpetual-futures funding payments ($r_{\text{fund}} > 0$, paid every 8 hours or 1 hour by leveraged longs to shorts) while neutralizing directional spot price risk ($\Delta_{\text{net}} = 0$):
- **Leg A (Long Spot):** Hold $+Q$ units of underlying Tier-1 liquid asset (`SOL` or `BTC`).
- **Leg B (`1x` Unlevered Short Perp):** Short $-Q$ units of linear USDT/USDC perpetual swap (`SOL-USDT-SWAP` or `BTC-USDT-SWAP` at **`<= 1.0x` effective perp leverage — NEVER `10x–40x`!**).

Because $\frac{\partial V_{\text{total}}}{\partial P} = +Q - Q = 0$, first-order directional price variance vanishes, leaving three exact mathematical terms: **cumulative funding cashflows**, **4-leg round-trip execution friction**, and **perp-spot basis convergence/drift**.

---

## 2. Exact Net Carry, Basis Drift & Breakeven Horizon Equations

### 2.1 Round-Trip 4-Leg Friction (`BigInt` Micro-USD)
Opening and eventually closing a delta-neutral carry position requires **4 executions** (Spot Buy, Perp Short Open, Spot Sell, Perp Short Close). For hedged notional $N_{0,\text{uUSD}}$:

$$D_{\text{RT,bps}} = 2 \cdot f_{\text{spot,bps}} + 2 \cdot f_{\text{perp,bps}} + 2 \cdot s_{\text{spot,bps}} + 2 \cdot s_{\text{perp,bps}}$$

$$F_{\text{RT,uUSD}} = \left\lceil \frac{N_{0,\text{uUSD}} \cdot D_{\text{RT,bps}}}{10{,}000} \right\rceil = \texttt{(N0\_uusd * D\_rt\_bps + 9\_999n) / 10\_000n}$$

*Maker-First Fee Advantage:* Using passive post-only limit maker on Perp (`2 bps`) hedged immediately on fill via Spot maker/IOC (`5–8 bps`) cuts $D_{\text{RT,bps}}$ from `~36 bps` (all-taker) down to **`18–22 bps`**, cutting the fee-amortization payback time in half!

### 2.2 Basis Drift & Cumulative Net Yield over $K$ Intervals
Define dimensionless entry and exit perp-spot basis (in `bps`):
$$b_{t,\text{bps}} = \left\lfloor \frac{(P_{\text{perp},t} - P_{\text{spot},t}) \cdot 10{,}000}{P_{\text{spot},t}} \right\rfloor$$
Since we are **Long Spot** ($P_{\text{spot},K} - P_{\text{spot},0}$) and **Short Perp** ($P_{\text{perp},0} - P_{\text{perp},K}$), combined mark-to-market basis PnL is:
$$\Pi_{\text{basis,uUSD}} = Q \cdot \left[(P_{\text{perp},0} - P_{\text{spot},0}) - (P_{\text{perp},K} - P_{\text{spot},K})\right] \approx \left\lfloor \frac{N_{0,\text{uUSD}} \cdot (b_{0,\text{bps}} - b_{K,\text{bps}})}{10{,}000} \right\rfloor$$
*(Entering when perp trades at a contango premium $b_0 > 0$ and exiting at parity $b_K \approx 0$ adds a positive basis-convergence bonus; entering at backwardation $b_0 < 0$ is penalized!)*

Total net carry profit after $K$ funding intervals with per-interval notional $N_{k,\text{uUSD}} = Q \cdot P_{\text{mark},k}$ and signed funding rate $r_{k,\text{bps}}$:
$$\Pi_{\text{net\_carry,uUSD}}(K) = \sum_{k=1}^K \left\lfloor \frac{N_{k,\text{uUSD}} \cdot r_{k,\text{bps}}}{10{,}000} \right\rfloor + \Pi_{\text{basis,uUSD}} - F_{\text{RT,uUSD}}$$

### 2.3 Breakeven Holding Horizon Gate (`FMZ digest-topic/11114` Law)
Given 7-day rolling median 8-hour funding rate $\bar{r}_{8\text{h,bps}}$, minimum payback intervals $K_{\min}$ is:
$$K_{\min} = \left\lceil \frac{D_{\text{RT,bps}} + \max(0, -b_{0,\text{bps}})}{\bar{r}_{8\text{h,bps}}} \right\rceil$$

**Strict Entry Gate:**
1. $\bar{r}_{8\text{h,bps}} \ge +1.5\text{ bps}$ (`0.015%` per 8h $\equiv +16.43\%\text{ APR}$ gross on hedged notional).
2. Spot-perp entry basis $b_{0,\text{bps}} \ge -3\text{ bps}$ (never enter deep backwardation where shorts are about to flip to paying longs).
3. Payback horizon $K_{\min} \le 18$ funding intervals (`<= 6.0 days`; e.g., at $D_{\text{RT}} = 22\text{ bps}$ and $\bar{r}_{8\text{h}} = 2.0\text{ bps}$, $K_{\min} = 11$ intervals $= 3.67\text{ days}$, after which every positive 8h print is pure net yield).
4. Apply **G27 Auto-Slicing (`<= $350.00`/tranche)** on entry and exit orders (`$500` $\to 2 \times \$250$ tranches; `$1,029.69` $\to 3 \times \$343.23$ tranches) so neither leg walks thin orderbook levels.

---

## 3. Collateral Haircut Buffer Proof (Why Naive Unified-Margin Carry Liquidates)

A classic fatal mistake in delta-neutral carry (documented across FMZ spot-futures failure post-mortems) is posting `100%` of capital in volatile Spot `SOL` inside a unified portfolio-margin account with zero cash USDC buffer.

**Mathematical Proof of Haircut Drain during Spot Rally:**
Let unified exchange collateral weight on Spot `SOL` be $(1 - h)$ where haircut $h = 0.15$ (`85%` collateral credit) and maintenance margin ratio on Perp be $\text{MMR} = 0.05$ (`5%`). If Spot + Perp both rally from $P_0$ to $P_t = P_0 (1 + \delta)$ ($\delta > 0$):
- Spot collateral value credited by exchange: $Q P_0 (1 + \delta)(1 - h)$
- Unrealized Short Perp variation loss (`100%` deducted!): $-Q P_0 \delta$
- Cash buffer: $B_{\text{cash}}$

Effective available equity after rally $+\delta$:
$$E_{\text{eff}}(\delta) = B_{\text{cash}} + Q P_0 (1 - h) - h \cdot Q P_0 \cdot \delta$$
Notice $-h \cdot Q P_0 \cdot \delta < 0$! Even though true economic equity $B_{\text{cash}} + Q P_0$ is **100% unchanged**, the asymmetric collateral haircut $h$ drains margin equity during violent upside squeezes! To survive a $+\delta_{\text{stress}} = +100\%$ (`2x` instant rally) without breaching maintenance margin $\text{MM}(\delta) = \text{MMR} \cdot Q P_0 (1 + \delta)$, cash USDC buffer MUST satisfy:
$$B_{\text{cash}} + N_0(1 - h - h\delta_{\text{stress}}) \ge \text{MMR} \cdot N_0(1 + \delta_{\text{stress}})$$
$$\implies B_{\text{cash,min}} = N_0 \cdot \left[\text{MMR}(1 + \delta_{\text{stress}}) + h(1 + \delta_{\text{stress}}) - 1\right]^+ \;\; \text{or conservatively } B_{\text{cash}} \ge 0.30 \cdot N_0$$
- **Split-Account Mode (Default Safe Mode for `$29.69`–`$1,029.69`):** Allocate `50%` Spot + `50%` Cash USDC Perp Margin ($N_0 = 0.50 C_{\text{total}}$, `1.0x` short perp), guaranteeing survival up to a `+90%` move even with zero rebalancing, and auto-trimming/transferring margin whenever perp margin ratio crosses `+45%` spot gain.

---

## 4. Negative-Funding & Basis-Blowout Auto-Unwind State Machine

Monitor every `60 s` (basis/margin guard) and at every `8h` funding settlement:

1. **Trigger U1 — Persistent Negative Funding Flip:**
   Compute 3-interval (`24h`) EWMA funding rate $\tilde{r}_t = 0.5 r_t + 0.3 r_{t-1} + 0.2 r_{t-2}$. If $\tilde{r}_t < -0.5\text{ bps}/8\text{h}$ (`-0.005%`), transition immediately to `UNWIND_TWAP`.
2. **Trigger U2 — Cumulative Post-Peak Funding Drawdown:**
   Track peak cumulative net funding $M_{\text{peak}} = \max_{j \le t} \sum_{k=1}^j \text{Fund}_k$. If $\sum_{k=1}^t \text{Fund}_k < M_{\text{peak}} - \lfloor F_{\text{RT,uUSD}} / 3 \rfloor$, transition to `UNWIND_TWAP` (never give back accrued carry waiting for negative funding to recover).
3. **Trigger U3 — Emergency Margin / Basis Circuit Breaker:**
   If perp mark basis spikes $b_{t,\text{bps}} > +120\text{ bps}$ OR unified maintenance margin utilization exceeds `40%` (`margin_health_ratio < 2.5`), execute immediate synchronous dual-leg `REDUCE_ONLY` close in G27-compliant slices and park freed USDC into `SKILL_S5` liquid base yield.

*A PROVADIA Production.*
