# SKILL S5 — Liquid Yield Base Carry & Meteora DLMM Dynamic Bins SOP

> **Skill ID:** `SKILL_S5_LIQUID_YIELD_AND_METEORA_DLMM`
> **Stream Status:** `ACTIVE` (Base Carry Parking + Volatility-Gated Meteora DLMM Concentrated Bins)
> **Corpus Lineage:** `FMZ Quant` (`UCXwp9XvBIl5AoAWgOIQu2fg`: `digest-topic/11087` *Cybernetics On-Chain 5-Layer LP Bot*, `digest-topic/11073` *FMZ DEX Module Multi-Chain LP*, `digest-topic/11044` *Automated V3/V4 LP Strategy & Micro-Gas Gate*) + Meteora DLMM Primary Fixed-Point Protocol Mathematics.

---

## 1. Mission & Two-Tier Yield Architecture

Capital sitting idle in raw `0.00%` wallet balances while waiting for `SKILL_S1` / `SKILL_S2` arbitrage spikes or `SKILL_S3` high-funding regimes suffers opportunity decay. Stream S5 structures idle and market-making capital into two strictly risk-bounded layers:

1. **Tier 5A — Instant-Liquidity Base Yield Floor (Zero Lockup, Zero Emission Token Risk):**
   - **SOL Inventory Leg:** Held in audited, deep-DEX-liquid Solana Liquid Staking Tokens (`JitoSOL` or `mSOL`), accruing native Solana staking + Jito MEV validator tip yield (`~6.5%–8.5% APR`) while remaining instantly swappable via `SKILL_S2` Jupiter Metis in `< 400 ms` (`0` unbonding lockup; **never** multi-day locked `1,000% APY` farm tokens!).
   - **Stablecoin Reserve Leg:** Held in native Circle `USDC` (`EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v`) or battle-tested over-collateralized T-bill/delta-neutral liquid dollar wrappers subject to a hard **`depeg_circuit_breaker_bps = 25` (`$0.9975` instant atomic exit to USDC)**.
2. **Tier 5B — Meteora DLMM (Dynamic Liquidity Market Maker) Surge-Fee Bin Provision:**
   - Deployed selectively into **SOL/USDC** or **JitoSOL/SOL** DLMM pools ONLY when expected base + volatility surge fees over horizon $H$ exceed worst-case $1.5\sigma_H$ Impermanent Loss + rebalance friction by at least **`1.5x`**.

---

## 2. Exact Meteora DLMM Production Mathematics

### 2.1 Discrete Bin Pricing
Meteora DLMM discretizes price space into signed integer bin indices $i \in \mathbb{Z}$ separated by a fixed basis-point **bin step** $s \in \mathbb{N}$ (e.g., $s = 1 \implies 0.01\%$ for LST/SOL peg pairs; $s = 10 \implies 0.10\%$ or $s = 20 \implies 0.20\%$ for `SOL/USDC`):

$$P_i = \left(1 + \frac{s}{10{,}000}\right)^i$$

In decimal-adjusted human price (base decimals $d_X = 9$ for SOL, quote decimals $d_Y = 6$ for USDC):
$$P_{i,\text{human}} = \left(1 + \frac{s}{10{,}000}\right)^i \cdot 10^{d_X - d_Y}, \qquad i(P_{\text{human}}) = \left\lfloor \frac{\ln\left(P_{\text{human}} \cdot 10^{d_Y - d_X}\right)}{\ln(1 + s / 10{,}000)} \right\rfloor$$

### 2.2 Constant-Sum Intra-Bin Invariant & Reserve Topology
Within each individual bin $i$ holding base reserve $X_i$ and quote reserve $Y_i$, swaps execute along the **constant-sum linear invariant**:

$$P_i \cdot X_i + Y_i = L_i$$

where $L_i \ge 0$ is the quote-denominated bin liquidity:
- **Zero Intra-Bin Slippage:** Any swap $\Delta Y \le P_i X_i$ (buying base $X$) or $\Delta X \le Y_i / P_i$ (selling base $X$) that does not exhaust the active bin $i_{\text{active}}$ executes at exact price $P_{i_{\text{active}}}$ with **0.00 bps price impact**!
- **Strict Bin Segregation:**
  - $\forall i < i_{\text{active}}:\; X_i = 0,\; Y_i = L_i$ (`100%` USDC buy-support bins below spot)
  - $\forall i > i_{\text{active}}:\; Y_i = 0,\; X_i = L_i / P_i$ (`100%` SOL sell-supply bins above spot)
  - $i = i_{\text{active}}:\; X_{i_{\text{active}}} \ge 0,\; Y_{i_{\text{active}}} \ge 0$ (the sole mixed-reserve bin).

### 2.3 Dynamic Volatility Surge Fee Equation ($10^{-9}$ Precision)
Total swap fee rate $f_{\text{total}}$ (scaled against `FEE_PRECISION = 1_000_000_000`, i.e., $10^9 \equiv 100\%$) combines a static base fee $f_{\text{base}}$ and a quadratic volatility surge fee $f_v$:

$$f_{\text{base}} = B \cdot s \cdot 10^5$$

$$v_a = \min\left(v_{\max},\; v_r + \left|i_{\text{ref}} - i_{\text{active}}\right| \cdot 10{,}000\right)$$

$$f_v = \left\lceil \frac{c \cdot \left(v_a \cdot s\right)^2}{10^{11}} \right\rceil$$

$$f_{\text{total}} = \min\left(f_{\text{base}} + f_v,\; f_{\max}\right)$$

where:
- $B$ = `base_factor` (e.g., $B = 10{,}000, s = 10 \implies f_{\text{base}} = 10{,}000 \times 10 \times 10^5 \text{ wait — note } B \cdot s \text{ in Meteora base fee: } f_{\text{base}} = B \cdot s \cdot 10\text{ in } 10^{-9}\text{ units when } B=10{,}000, s=10 \implies 1{,}000{,}000 / 10^9 = 0.10\% = 10\text{ bps}$!),
- *Exact Meteora DLMM `base_fee_rate` scaling check:* In Meteora DLMM (`lb_clmm`), `FEE_PRECISION = 1_000_000_000` ($10^9$) and `BASIS_POINT_MAX = 10_000`:
  $$f_{\text{base}} = B \cdot s \cdot 10 \quad (\text{so } B = 10{,}000,\; s = 10 \implies f_{\text{base}} = 1{,}000{,}000 \text{ out of } 10^9 = 0.001 = 0.10\% = 10\text{ bps!})$$
- $c$ = `variable_fee_control` (e.g., $c = 40{,}000$),
- $v_a$ = `volatility_accumulator` (each bin crossed adds `10,000` to $|i_{\text{ref}} - i_{\text{active}}| \cdot 10{,}000$; if elapsed time $\Delta t \ge t_{\text{decay}}$, $v_r \leftarrow 0, i_{\text{ref}} \leftarrow i_{\text{active}}$; if $t_{\text{filter}} \le \Delta t < t_{\text{decay}}$, $v_r \leftarrow \lfloor v_a \cdot R / 10{,}000 \rfloor$ and $i_{\text{ref}} \leftarrow i_{\text{active}}$).

**Worked `BigInt` Surge Fee Example (`s = 10` bps, `B = 10,000`, `c = 40,000`):**
- **Calm market (`0` bins crossed, $v_a = 0$):**
  $f_{\text{base}} = 10{,}000 \times 10 \times 10 = 1{,}000{,}000$ (`10.0 bps` $= 0.10\%$), $f_v = 0 \implies f_{\text{total}} = 10.0\text{ bps}$.
- **Volatility spike (`15` bins $= 1.5\%$ crossed within filter window, $v_a = 150{,}000$):**
  $$f_v = \left\lceil \frac{40{,}000 \cdot (150{,}000 \cdot 10)^2}{10^{11}} \right\rceil = \left\lceil \frac{40{,}000 \cdot 2.25 \times 10^{12}}{10^{11}} \right\rceil = 900{,}000 \quad (+9.0\text{ bps surge!})$$
  Total LP fee jumps to $f_{\text{total}} = 1{,}900{,}000 / 10^9 = \mathbf{19.0\text{ bps}}$ (`0.19%`), nearly doubling LP fee capture exactly when toxic arbitrageurs sweep bins!
- **Extreme cascade (`35` bins $= 3.5\%$ crossed, $v_a = 350{,}000$):**
  $$f_v = \left\lceil \frac{40{,}000 \cdot (350{,}000 \cdot 10)^2}{10^{11}} \right\rceil = 4{,}900{,}000 \quad (+49.0\text{ bps surge} \implies f_{\text{total}} = \mathbf{59.0\text{ bps!}})$$

---

## 3. Discrete-Bin Impermanent Loss vs Surge-Fee Admission Gate

Following `FMZ digest-topic/11044` (*"Estimate What This Position Can Earn Before Deciding Whether to Open It"*), **never** open a concentrated bin position blindly based on trailing 24h APR rankings (`digest-topic/11087`).

### 3.1 Exact Discrete-Bin Divergence Loss (Impermanent Loss)
Suppose slice notional $N_{0,\text{uUSD}}$ (`<= 350_000_000n` uUSD under G27) is allocated uniformly across $2m + 1$ bins $[i_0 - m,\; i_0 + m]$ around initial active bin $i_0$ ($P_{i_0} = P_0$), with per-bin quote liquidity $L_{\text{bin}} = \frac{N_{0,\text{uUSD}}}{2m + 1}$ (and initial active bin split 50/50).
- Initial holdings: $Y_{\text{init}} = (m + 0.5) L_{\text{bin}}$, $X_{\text{init}} = (0.5 / P_{i_0} + \sum_{j=1}^m 1 / P_{i_0 + j}) L_{\text{bin}}$.
- When price moves to bin $i_1$ ($P_1 = P_{i_1}$):
  - **50/50 HODL Value:** $V_{\text{HODL}}(P_1) = X_{\text{init}} P_1 + Y_{\text{init}}$
  - **DLMM Bin Portfolio Value:**
    $$V_{\text{DLMM}}(P_1) = \sum_{i = i_0 - m}^{\min(i_1 - 1, i_0 + m)} L_{\text{bin}} + \mathbb{I}(i_0 - m \le i_1 \le i_0 + m) L_{\text{bin}} + \sum_{i = \max(i_1 + 1, i_0 - m)}^{i_0 + m} L_{\text{bin}} \frac{P_1}{P_i}$$
    *(evaluating active bin $i_1$ at exit boundary).*
  - **Exact Discrete Impermanent Loss (`uUSD`):**
    $$\text{IL}_{\text{uUSD}}(P_1) = \max\left(0,\; V_{\text{HODL}}(P_1) - V_{\text{DLMM}}(P_1)\right)$$

*(Approximation check for symmetric $\pm \Delta_{\text{range}}$ around $P_0$, e.g. $m = 25$ bins at $s = 20\text{ bps} \implies \pm 5.0\%$ band: if price moves $\pm 3.0\%$ ($\delta = 0.03$) across `60%` of one side, average converted bin price is $\approx P_0(1 \pm 0.015)$, so $\text{IL} \approx 0.30 \times 0.015 \times N_0 = 0.45\% = 45\text{ bps}$ of $N_0$.)*

### 3.2 Mandatory Entry & G27 Micro-Gas Gate
Given projected holding horizon $H$ (`e.g. 24h`), pool active-bin turnover ratio $\tau_H = \frac{V_{\text{vol},H,\text{in-range}}}{L_{\text{pool,active\_band}}}$, expected average fee rate $\bar{f}_{\text{total}}$, and full open+rebalance+close cost $F_{\text{LP\_cycle,uUSD}}$ (Solana rent is refundable upon position close; non-refundable cost is $2 \times$ tx fees + rebalance swap slippage + pool fee on 50% inventory rebalance):

$$\mathbb{E}[\text{Fees}_{H,\text{uUSD}}] = \left\lfloor N_{0,\text{uUSD}} \cdot \tau_H \cdot \frac{\bar{f}_{\text{total}}}{10^9} \right\rfloor$$

**Hard Admission Inequality (`1.5x` Safety Ratio):**
$$\mathbb{E}[\text{Fees}_{H,\text{uUSD}}] \ge \left\lceil \frac{3}{2} \cdot \left(\text{IL}_{\text{uUSD}}\left(P_0 e^{\pm 1.5\sigma_H}\right) + F_{\text{LP\_cycle,uUSD}}\right) \right\rceil$$

- **Capital Tier Routing Rule (`$29.69` to `$1,029.69`):**
  - On **`$29.69`** (`29_690_000n` uUSD): Temporary Solana DLMM position account rent deposit is `~0.057 SOL` (`~$3.42` refundable on close, but locks `11.5%` of working capital while open!). Therefore, for total portfolio `< $100.00`, route **100% of S5 allocation to Tier 5A (`JitoSOL` / `USDC` zero-rent liquid carry)**, and unlock Tier 5B Meteora DLMM active bins at **`>= $100.00`** (`$100`, `$500 -> 2x$250`, `$1,029.69 -> 3x$343.23` G27 slices where refundable rent is `< 1.5%` of portfolio).
- **Delta-Neutral DLMM Option (`S5 + S3 Coupling`):** Pairing a symmetric `$343.23` SOL/USDC DLMM bin position (`50%` initial SOL delta $= \$171.61$) with a `$171.61` `1x` short SOL perp leg (`SKILL_S3`) neutralizes first-order directional delta at entry while collecting **both** Meteora surge fees $f_{\text{base}} + f_v$ AND positive perpetual funding $r_{\text{fund}}$!

*A PROVADIA Production.*
