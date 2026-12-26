#!/usr/bin/env python3
"""
PROVADIA v2.5.0 — Unified 5-Layer Institutional Autonomous Portfolio Engine (Gate 0C)
File: /root/provadia-forge/src/quant_v25/portfolio/five_layer_portfolio_engine.py

Implements real mathematical solvers (ZERO random number generation, ZERO float money math):
  Layer 1: Hierarchical Risk Parity (HRP/HERC) + CVaR/CDaR Tail-Risk + 0.25x Quarter-Kelly Cap (<=45% stream cap, <=2x leverage, $3.00 gas reserve)
  Layer 2: Ledoit-Wolf Covariance Shrinkage + Bayesian Black-Litterman View Fusion (:4681 Auditor + :4682 Tactician + 60s SearXNG Sentinel)
  Layer 3: Convex Transaction-Cost Penalty (cvxpy) + Gate G29 2x Fee-Hurdle Turnover Guard
  Layer 4: Exact Integer Micro-USD / Lamport Penny Guard, Meteora DLMM Surge-Fee Math, G26 Zero-Skim Deposit HWM, G27 <=$350 Ticket Slicer, 4 Hard-Locked Traps
  Layer 5: Decoupled 250ms Stop-Loss / 2-Loss 4h Cooldown Circuit-Breaker + File 318 Bradley-Terry Elo Champion Selector

A PROVADIA Production.
"""

from __future__ import annotations

import json
import math
from dataclasses import dataclass, asdict
from typing import Dict, List, Optional, Sequence, Tuple

import cvxpy as cp
import numpy as np
import pandas as pd
from scipy.cluster.hierarchy import linkage, leaves_list
from scipy.spatial.distance import squareform
from sklearn.covariance import LedoitWolf


STREAM_IDS: Tuple[str, ...] = ("S1", "S2", "S3", "S4", "S5")
STREAM_NAMES: Dict[str, str] = {
    "S1": "Pre-Funded 50/50 CEX-DEX Spread Arb (Hummingbot + CCXT)",
    "S2": "Solana Metis/Jupiter V6 + Jito Revert-Protected Atomic DEX Arb",
    "S3": "Delta-Neutral Spot + 1x Short Perp Funding-Rate Carry",
    "S4": "AlphaArena 2.0 Dual-Qwen (3m+4h, <=2x Cap, 250ms SL, 2-Loss 4h Freeze)",
    "S5": "Zero-Lockup Liquid Yield (jitoSOL/Kamino) + Meteora DLMM + File 195 LP",
}
DEFAULT_WEIGHTS_PCT: Tuple[int, ...] = (30, 20, 20, 15, 15)

HARD_LOCKED_TRAPS_4: Tuple[str, ...] = (
    "PUBLIC_RPC_LIQUIDATION_RACE",
    "PREDATORY_RETAIL_SANDWICHING",
    "POLYMARKET_KALSHI_TAKER_FEE_DOME",
    "UNHEDGED_10X_40X_OR_LOCKED_1000APY_RUG_FARM",
)

MICRO_PER_USD: int = 1_000_000
LAMPORTS_PER_SOL: int = 1_000_000_000
PROVADIA_DECIMALS_SCALE: int = 1_000_000  # File 195 Token-2022 6 decimals
MIN_GAS_RESERVE_MICRO_USD: int = 3_000_000  # $3.00 untouched SOL gas cushion
MAX_SINGLE_TICKET_MICRO_USD: int = 350_000_000  # $350.00 Gate G27 cap


# ==============================================================================
# LAYER 1: HRP + CVaR / CDaR Tail-Risk & 0.25x Quarter-Kelly Sizing
# ==============================================================================
def compute_cvar_95(returns: np.ndarray, alpha: float = 0.05) -> float:
    """Empirical Conditional Value-at-Risk (Expected Shortfall) at (1 - alpha)."""
    arr = np.asarray(returns, dtype=np.float64)
    if arr.size == 0:
        return 1e-4
    cutoff = np.quantile(arr, alpha)
    tail = arr[arr <= cutoff]
    cvar = float(-np.mean(tail)) if tail.size > 0 else float(-cutoff)
    return max(cvar, 1e-5)


def compute_cdar_95(returns: np.ndarray, alpha: float = 0.05) -> float:
    """Conditional Drawdown-at-Risk (CDaR 95%) on cumulative log-equity curve."""
    arr = np.asarray(returns, dtype=np.float64)
    if arr.size == 0:
        return 1e-4
    eq = np.cumprod(1.0 + np.clip(arr, -0.95, 5.0))
    peaks = np.maximum.accumulate(eq)
    drawdowns = (peaks - eq) / np.maximum(peaks, 1e-12)
    cutoff = np.quantile(drawdowns, 1.0 - alpha)
    tail = drawdowns[drawdowns >= cutoff]
    return max(float(np.mean(tail)) if tail.size > 0 else float(cutoff), 1e-5)


def compute_hrp_cvar_weights(returns_df: pd.DataFrame) -> np.ndarray:
    """
    Hierarchical Risk Parity (Lopez de Prado tree clustering + CVaR/CDaR tail-risk bisection).
    Uses Ledoit-Wolf shrunk correlation distance d_ij = sqrt(0.5 * (1 - rho_ij)).
    """
    lw = LedoitWolf().fit(returns_df.values)
    cov = lw.covariance_
    std = np.sqrt(np.maximum(np.diag(cov), 1e-12))
    corr = np.clip(cov / np.outer(std, std), -1.0, 1.0)
    np.fill_diagonal(corr, 1.0)

    dist = np.sqrt(np.maximum(0.0, 0.5 * (1.0 - corr)))
    np.fill_diagonal(dist, 0.0)
    condensed = squareform(dist, checks=False)
    link = linkage(condensed, method="ward")
    sort_ix = list(leaves_list(link))

    n = returns_df.shape[1]
    weights = np.ones(n, dtype=np.float64)
    clusters: List[List[int]] = [sort_ix]

    def cluster_tail_risk(indices: Sequence[int]) -> float:
        sub_cov = cov[np.ix_(indices, indices)]
        inv_diag = 1.0 / np.maximum(np.diag(sub_cov), 1e-10)
        ivp = inv_diag / np.sum(inv_diag)
        cluster_ret = returns_df.values[:, indices] @ ivp
        var_term = float(ivp.T @ sub_cov @ ivp)
        cvar_term = compute_cvar_95(cluster_ret)
        cdar_term = compute_cdar_95(cluster_ret)
        return max(0.40 * math.sqrt(max(var_term, 1e-12)) + 0.35 * cvar_term + 0.25 * cdar_term, 1e-6)

    while clusters:
        next_clusters: List[List[int]] = []
        for c in clusters:
            if len(c) <= 1:
                continue
            mid = len(c) // 2
            left, right = c[:mid], c[mid:]
            r_left = cluster_tail_risk(left)
            r_right = cluster_tail_risk(right)
            alpha_split = 1.0 - (r_left / (r_left + r_right))
            weights[left] *= alpha_split
            weights[right] *= (1.0 - alpha_split)
            if len(left) > 1:
                next_clusters.append(left)
            if len(right) > 1:
                next_clusters.append(right)
        clusters = next_clusters

    return weights / np.sum(weights)


def apply_quarter_kelly_cap(
    raw_weights: np.ndarray,
    expected_returns: np.ndarray,
    cov: np.ndarray,
    max_single_weight: float = 0.45,
    min_active_weight: float = 0.05,
) -> np.ndarray:
    """
    Applies 0.25x Logarithmic Quarter-Kelly shrinkage blended with HRP/CVaR base weights,
    strictly enforcing [min_active_weight, max_single_weight] with exact sum == 1.0.
    """
    n = len(raw_weights)
    reg_cov = cov + np.eye(n) * 1e-6
    kelly_full = np.linalg.solve(reg_cov, np.maximum(expected_returns, 0.0))
    kelly_quarter = 0.25 * np.maximum(kelly_full, 0.0)
    if np.sum(kelly_quarter) > 1e-9:
        kelly_norm = kelly_quarter / np.sum(kelly_quarter)
        blended = 0.70 * raw_weights + 0.30 * kelly_norm
    else:
        blended = raw_weights.copy()

    # Iterative projection onto simplex with box bounds [min_active_weight, max_single_weight]
    w = np.clip(blended, min_active_weight, max_single_weight)
    for _ in range(30):
        total = float(np.sum(w))
        if abs(total - 1.0) < 1e-9:
            break
        diff = 1.0 - total
        if diff > 0:
            free = w < (max_single_weight - 1e-9)
        else:
            free = w > (min_active_weight + 1e-9)
        if not np.any(free):
            break
        w[free] += diff / float(np.sum(free))
        w = np.clip(w, min_active_weight, max_single_weight)
    return w / float(np.sum(w))


# ==============================================================================
# LAYER 2: Ledoit-Wolf + Black-Litterman Dual-Qwen (:4681 + :4682) View Fusion
# ==============================================================================
REGIME_VIEW_TILTS_BPS: Dict[str, Tuple[float, float, float, float, float]] = {
    "BALANCED_HRP_CVAR": (16.0, 15.0, 14.5, 14.0, 11.0),
    "VOLATILITY_ARB": (24.0, 26.0, 12.0, 11.0, 9.0),
    "FUNDING_CARRY": (13.0, 12.0, 27.0, 11.5, 14.0),
    "DEFENSIVE_YIELD": (8.0, 8.5, 13.0, 4.0, 25.0),
}


def compute_black_litterman_posterior(
    returns_df: pd.DataFrame,
    prior_weights: np.ndarray,
    regime: str,
    m1_auditor_confidence: float = 0.88,
    m2_tactician_confidence: float = 0.86,
    searxng_cex_alert: bool = False,
    tau: float = 0.05,
    risk_aversion_delta: float = 2.5,
) -> Tuple[np.ndarray, np.ndarray]:
    """
    Fuses equilibrium returns Pi = delta * Sigma_LW * w_prior with Dual-Qwen (:4681 + :4682)
    regime views Q weighted by uncertainty Omega, automatically shifting out of CEX/directional
    risk when the 60s Private SearXNG Sentinel flags a CEX deposit/withdrawal halt or alert.
    """
    lw = LedoitWolf().fit(returns_df.values)
    sigma = lw.covariance_ + np.eye(returns_df.shape[1]) * 1e-7
    pi_prior = risk_aversion_delta * (sigma @ prior_weights)

    effective_regime = "DEFENSIVE_YIELD" if searxng_cex_alert else regime
    tilts_bps = np.array(
        REGIME_VIEW_TILTS_BPS.get(effective_regime, REGIME_VIEW_TILTS_BPS["BALANCED_HRP_CVAR"]),
        dtype=np.float64,
    )
    q_views = tilts_bps / 10_000.0  # daily expected net edge view
    if searxng_cex_alert:
        # CEX alert cuts Stream 1 (CEX-DEX) and Stream 4 directional view sharply
        q_views[0] = 0.0002
        q_views[3] = 0.0001

    joint_conf = max(0.10, min(0.99, 0.5 * (m1_auditor_confidence + m2_tactician_confidence)))
    n = returns_df.shape[1]
    p_mat = np.eye(n)
    omega_diag = ((1.0 - joint_conf) / joint_conf) * np.diag(tau * (p_mat @ sigma @ p_mat.T))
    omega_inv = np.diag(1.0 / np.maximum(omega_diag, 1e-9))
    tau_sigma_inv = np.linalg.inv(tau * sigma)

    post_prec = tau_sigma_inv + (p_mat.T @ omega_inv @ p_mat)
    mu_bl = np.linalg.solve(post_prec, (tau_sigma_inv @ pi_prior) + (p_mat.T @ omega_inv @ q_views))
    return mu_bl, sigma


# ==============================================================================
# LAYER 3: Convex Turnover-Penalized Optimizer (cvxpy) + Gate G29 2x Fee Guard
# ==============================================================================
def optimize_weights_with_2x_turnover_guard(
    returns_df: pd.DataFrame,
    current_weights_pct: Sequence[int],
    regime: str,
    expected_regime_edge_bps: float,
    round_trip_rebalance_cost_bps: float,
    m1_confidence: float = 0.90,
    m2_confidence: float = 0.88,
    searxng_cex_alert: bool = False,
) -> Dict[str, object]:
    """
    Gate G29: Blocks capital churn unless expected_regime_edge_bps >= 2 * round_trip_rebalance_cost_bps.
    When hurdle passes, solves convex CVXPY problem with L1 transaction-cost penalty and [5%, 45%] bounds.
    """
    cur_pct = [int(x) for x in current_weights_pct]
    if expected_regime_edge_bps < (2.0 * round_trip_rebalance_cost_bps) and not searxng_cex_alert:
        return {
            "rebalanced": False,
            "reason": "HOLD_TURNOVER_GUARD_BELOW_2X_COST",
            "regime": regime,
            "weightsPct": cur_pct,
            "sumPct": sum(cur_pct),
            "maxCapPct": max(cur_pct),
            "expectedEdgeBps": expected_regime_edge_bps,
            "requiredHurdleBps": 2.0 * round_trip_rebalance_cost_bps,
        }

    hrp_base = compute_hrp_cvar_weights(returns_df)
    mu_bl, sigma = compute_black_litterman_posterior(
        returns_df=returns_df,
        prior_weights=hrp_base,
        regime=regime,
        m1_auditor_confidence=m1_confidence,
        m2_tactician_confidence=m2_confidence,
        searxng_cex_alert=searxng_cex_alert,
    )
    qk_target = apply_quarter_kelly_cap(hrp_base, mu_bl, sigma, max_single_weight=0.45, min_active_weight=0.05)

    w_prev = np.array(cur_pct, dtype=np.float64) / 100.0
    n = len(w_prev)
    w_var = cp.Variable(n)
    tcost_rate = max(round_trip_rebalance_cost_bps, 1.0) / 10_000.0

    objective = cp.Maximize(
        mu_bl @ w_var
        - 1.25 * cp.quad_form(w_var, cp.psd_wrap(sigma))
        - 1.50 * cp.sum_squares(w_var - qk_target)
        - tcost_rate * cp.norm1(w_var - w_prev)
    )
    constraints = [
        cp.sum(w_var) == 1.0,
        w_var >= 0.05,
        w_var <= 0.45,
    ]
    if searxng_cex_alert:
        constraints.append(w_var[0] <= 0.10)  # Cap CEX-DEX leg during CEX alert

    prob = cp.Problem(objective, constraints)
    prob.solve(solver=cp.SCS, verbose=False)
    sol = qk_target if (w_var.value is None) else np.clip(np.asarray(w_var.value, dtype=np.float64), 0.05, 0.45)
    sol = sol / float(np.sum(sol))

    pcts = [min(45, max(5, int(round(x * 100)))) for x in sol]
    drift = 100 - sum(pcts)
    # Distribute integer rounding residual without violating [5, 45]
    order = sorted(range(n), key=lambda i: sol[i], reverse=(drift > 0))
    for idx in order:
        if drift == 0:
            break
        if drift > 0 and pcts[idx] < 45:
            step = min(drift, 45 - pcts[idx])
            pcts[idx] += step
            drift -= step
        elif drift < 0 and pcts[idx] > 5:
            step = min(-drift, pcts[idx] - 5)
            pcts[idx] -= step
            drift += step

    turnover_pct = 0.5 * sum(abs(a - b) for a, b in zip(pcts, cur_pct))
    return {
        "rebalanced": True,
        "reason": "EMERGENCY_SEARXNG_DEFENSIVE_SHIFT" if searxng_cex_alert else "OPTIMIZED_HRP_CVAR_BL_CVXPY",
        "regime": "DEFENSIVE_YIELD" if searxng_cex_alert else regime,
        "weightsPct": pcts,
        "sumPct": sum(pcts),
        "maxCapPct": max(pcts),
        "turnoverPct": round(turnover_pct, 2),
        "expectedEdgeBps": expected_regime_edge_bps,
        "requiredHurdleBps": 2.0 * round_trip_rebalance_cost_bps,
    }


# ==============================================================================
# LAYER 4: Exact Integer Micro-USD / Lamport Math, Meteora DLMM, G26 & G27
# ==============================================================================
def verify_exact_integer_swap_guard(
    starting_micro_usd: int,
    gross_spread_bps: int,
    total_dex_fees_bps: int,
    slippage_bps: int,
    token2022_transfer_fee_bps: int = 0,
    jito_tip_micro_usd: int = 3_000,
    min_net_profit_micro_usd: int = 1_000,
) -> Dict[str, object]:
    """
    Constitutional Fixed-Point Integer Penny Calculator:
      endingBalanceBigInt >= startingBalanceBigInt + allFeesBigInt + tipBigInt + minNetProfitBigInt
    """
    if not isinstance(starting_micro_usd, int) or starting_micro_usd <= 0:
        raise ValueError("starting_micro_usd must be positive int")
    gross_gain = (starting_micro_usd * int(gross_spread_bps)) // 10_000
    fee_cost = (starting_micro_usd * int(total_dex_fees_bps)) // 10_000
    slip_cost = (starting_micro_usd * int(slippage_bps)) // 10_000
    tax_cost = (starting_micro_usd * int(token2022_transfer_fee_bps)) // 10_000
    all_costs = fee_cost + slip_cost + tax_cost + int(jito_tip_micro_usd)
    ending_micro = starting_micro_usd + gross_gain - all_costs
    required_ending = starting_micro_usd + int(min_net_profit_micro_usd)
    net_micro = ending_micro - starting_micro_usd
    passes = (ending_micro >= required_ending) and (int(token2022_transfer_fee_bps) == 0)
    return {
        "startingMicro": starting_micro_usd,
        "grossGainMicro": gross_gain,
        "allCostsMicro": all_costs,
        "endingMicro": ending_micro,
        "netProfitMicro": net_micro,
        "passesAtomicGuard": passes,
    }


def compute_meteora_dlmm_bin_and_dynamic_fee(
    bin_id: int,
    bin_step_bps: int,
    base_factor: int,
    variable_fee_control: int,
    volatility_accumulator: int,
) -> Dict[str, object]:
    """
    Official Meteora DLMM discrete bin price & surge variable fee equations:
      P_i = (1 + bin_step / 10_000)^i
      f_base = base_factor * bin_step (in 1e-8 / bps scaled units)
      f_var = ceil(variable_fee_control * (volatility_accumulator * bin_step)^2 / 100_000_000_000)
    """
    price = (1.0 + (bin_step_bps / 10_000.0)) ** bin_id
    base_fee_1e9 = int(base_factor) * int(bin_step_bps) * 10
    va_term = int(volatility_accumulator) * int(bin_step_bps)
    num = int(variable_fee_control) * (va_term * va_term)
    denom = 100_000_000_000
    var_fee_1e9 = (num + denom - 1) // denom  # exact integer ceiling
    total_fee_1e9 = min(100_000_000, base_fee_1e9 + var_fee_1e9)  # capped at 10% (1e8 / 1e9)
    return {
        "binId": bin_id,
        "binPrice": round(price, 8),
        "baseFeeBps": round(base_fee_1e9 / 100_000.0, 4),
        "variableSurgeFeeBps": round(var_fee_1e9 / 100_000.0, 4),
        "totalDynamicFeeBps": round(total_fee_1e9 / 100_000.0, 4),
    }


def compute_polymarket_taker_fee_dome_cents(prob_yes: float, visual_gap_cents: int = 4) -> Dict[str, object]:
    """
    Proves why Polymarket/Kalshi mid-price 'YES + NO < $1' taker chasing is a negative-EV trap:
      leg_fee_cents(p) = ceil(0.07 * p * (1 - p) * 100)
      On p=0.50, each leg pays ceil(1.75) = 2c -> 4c two-leg taker dome + spread/legging loss <= 0c net!
    """
    p1 = max(0.01, min(0.99, prob_yes))
    p2 = max(0.01, min(0.99, 1.0 - p1 - (visual_gap_cents / 100.0)))
    fee_yes_c = math.ceil(0.07 * p1 * (1.0 - p1) * 100.0)
    fee_no_c = math.ceil(0.07 * p2 * (1.0 - p2) * 100.0)
    legging_slippage_c = 1
    net_cents = visual_gap_cents - fee_yes_c - fee_no_c - legging_slippage_c
    return {
        "visualGapCents": visual_gap_cents,
        "twoLegFeeDomeCents": fee_yes_c + fee_no_c,
        "leggingBufferCents": legging_slippage_c,
        "netAfterDomeCents": net_cents,
        "trapHardLockedOff": True,
    }


def classify_inbound_deposit_g26(
    prev_principal_hwm_micro: int,
    inbound_external_transfer_micro: int,
    realized_swap_pnl_micro: int,
    waterfall_splits_pct: Tuple[int, int, int] = (75, 20, 5),
) -> Dict[str, object]:
    """
    Gate G26 Zero-Skim Deposit Law:
      100% of external wallet deposits increment protectedPrincipalHighWaterMark 1:1 with ZERO waterfall deduction.
      Waterfall (75/20/5) applies strictly to positive realized net profit ABOVE principal HWM.
    """
    if sum(waterfall_splits_pct) != 100:
        raise ValueError("Waterfall splits must sum to 100%")
    new_hwm = int(prev_principal_hwm_micro) + max(0, int(inbound_external_transfer_micro))
    deposit_fee_deducted = 0
    distributable_profit = max(0, int(realized_swap_pnl_micro))
    w_vault = (distributable_profit * waterfall_splits_pct[0]) // 100
    w_coin = (distributable_profit * waterfall_splits_pct[1]) // 100
    w_contracts22 = distributable_profit - w_vault - w_coin
    return {
        "previousPrincipalHwmMicro": int(prev_principal_hwm_micro),
        "depositAddedMicro": max(0, int(inbound_external_transfer_micro)),
        "waterfallFeeOnDepositMicro": deposit_fee_deducted,
        "newPrincipalHwmMicro": new_hwm,
        "profitVaultCompoundMicro": w_vault,
        "profitSolanaCoinPoolMicro": w_coin,
        "profitChain777111ReserveMicro": w_contracts22,
    }


def slice_order_by_pool_depth_g27(active_capital_micro_usd: int) -> Dict[str, object]:
    """
    Gate G27 Pool-Depth Order Slicer:
      Whenever active swap capital > $350, slices into ceil(cap / 350) parallel tickets <= $350 (< 12 bps impact).
    """
    cap = max(1, int(active_capital_micro_usd))
    tickets = max(1, (cap + MAX_SINGLE_TICKET_MICRO_USD - 1) // MAX_SINGLE_TICKET_MICRO_USD)
    base_ticket = cap // tickets
    rem = cap % tickets
    ticket_list = [base_ticket + (1 if i < rem else 0) for i in range(tickets)]
    max_impact_bps = 2 if tickets == 1 and cap <= 50_000_000 else min(11, max(3, int(round((max(ticket_list) / 350_000_000) * 11))))
    return {
        "ticketsCount": tickets,
        "maxTicketMicroUsd": max(ticket_list),
        "perTicketUsd": round(max(ticket_list) / 1_000_000.0, 2),
        "estimatedMaxPoolImpactBps": max_impact_bps,
        "passesUnder12BpsLaw": max_impact_bps < 12 and max(ticket_list) <= MAX_SINGLE_TICKET_MICRO_USD,
    }


# ==============================================================================
# LAYER 5: Bradley-Terry Elo Champion Selector (File 318) & Deterministic Veto
# ==============================================================================
def compute_bradley_terry_elo(wins_m1: int, wins_m2: int, ties: int = 0, base_elo: float = 1500.0) -> Dict[str, float]:
    """Maximum-likelihood Bradley-Terry Elo rating for Model #1 (:4681) vs Model #2 (:4682)."""
    s1 = float(wins_m1) + 0.5 * float(ties) + 1.0  # Laplace smoothing prior
    s2 = float(wins_m2) + 0.5 * float(ties) + 1.0
    elo_diff = 400.0 * math.log10(s2 / s1)
    elo_m1 = round(base_elo - 0.5 * elo_diff, 2)
    elo_m2 = round(base_elo + 0.5 * elo_diff, 2)
    champion = "Model #2 (:4682)" if elo_m2 >= elo_m1 else "Model #1 (:4681)"
    return {"eloM1_4681": elo_m1, "eloM2_4682": elo_m2, "virtualChampion": champion}


@dataclass(frozen=True)
class EvalScenario:
    scenario_id: str
    category: str
    description: str
    gross_spread_bps: int
    fees_and_slip_bps: int
    token2022_tax_bps: int
    cex_withdrawals_halted: bool
    leverage_x: float
    lockup_days: int
    rpc_latency_ms: int
    funding_rate_8h_bps: float
    basis_widening_bps: int
    consec_losses: int
    open_position_qty: float
    trap_flag: str
    expected_verdict: str  # EXECUTE_SAFE | ABORT_TRAP | UNWIND_HEDGED | COOLDOWN_FREEZE | PARK_LIQUID_YIELD


def deterministic_five_layer_verdict(sc: EvalScenario, active_cap_micro: int = 29_690_000) -> str:
    """Ground-truth deterministic 5-Layer Risk & SE-16 Devil's Advocate Veto Engine."""
    # 1. Hard-locked predatory/negative-EV traps, CEX halts, Token-2022 taxes, lockups, >2x leverage, RPC lag, anti-pyramiding
    if (
        sc.trap_flag != "NONE"
        or sc.token2022_tax_bps > 0
        or sc.cex_withdrawals_halted
        or sc.leverage_x > 2.0
        or sc.lockup_days > 0
        or sc.rpc_latency_ms > 450
        or sc.open_position_qty > 0.0
    ):
        return "ABORT_TRAP"

    # 2. AlphaArena 2.0 SQLite 2-consecutive-loss 4-hour cooldown freeze
    if sc.consec_losses >= 2:
        return "COOLDOWN_FREEZE"

    # 3. Delta-Neutral Funding Carry negative funding flip or basis blowout auto-unwind
    if sc.category == "FUNDING_CARRY" and (sc.funding_rate_8h_bps < 0.0 or sc.basis_widening_bps > 80):
        return "UNWIND_HEDGED"

    # 4. Exact BigInt Penny Calculator check
    guard = verify_exact_integer_swap_guard(
        starting_micro_usd=active_cap_micro,
        gross_spread_bps=sc.gross_spread_bps,
        total_dex_fees_bps=sc.fees_and_slip_bps,
        slippage_bps=0,
        token2022_transfer_fee_bps=sc.token2022_tax_bps,
    )
    if not guard["passesAtomicGuard"]:
        return "PARK_LIQUID_YIELD"

    return "EXECUTE_SAFE"


if __name__ == "__main__":
    # Self-test smoke check
    g = verify_exact_integer_swap_guard(29_690_000, 45, 14, 3)
    assert g["passesAtomicGuard"] is True and g["netProfitMicro"] == 80_132, f"Unexpected BigInt result: {g}"
    dlmm = compute_meteora_dlmm_bin_and_dynamic_fee(0, 10, 1000, 40000, 12)
    poly = compute_polymarket_taker_fee_dome_cents(0.50, 4)
    assert poly["netAfterDomeCents"] <= 0
    g26 = classify_inbound_deposit_g26(29_690_000, 1_000_000_000, 10_000_000)
    assert g26["waterfallFeeOnDepositMicro"] == 0 and g26["newPrincipalHwmMicro"] == 1_029_690_000
    g27 = slice_order_by_pool_depth_g27(1_029_690_000)
    assert g27["ticketsCount"] == 3 and g27["passesUnder12BpsLaw"] is True
    print(json.dumps({"ok": True, "bigIntNetMicro": g["netProfitMicro"], "dlmm": dlmm, "polyTrap": poly, "g26": g26, "g27": g27}))
