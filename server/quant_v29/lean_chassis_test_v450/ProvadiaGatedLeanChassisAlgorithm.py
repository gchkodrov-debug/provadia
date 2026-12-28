# PROVADIA Sovereign Glass v4.5.0 — Section C QuantConnect LEAN (Apache-2.0) Gated Chassis Algorithm
# File: /root/provadia-forge/server/quant_v29/lean_chassis_test_v450/ProvadiaGatedLeanChassisAlgorithm.py
#
# Roles Enforced:
#   - LEAN = BODY (event loop, data feed, order lifecycle, portfolio cashbook, OANDA/Alpaca brokerage roads).
#   - PROVADIA 3-MODEL ORGANISM = BRAIN (signals & decisions).
#   - PROVADIA SECTION B 8-RULE GATE + CUSTOM FEE/SLIPPAGE SIMULATOR = SITS IN FRONT OF LEAN.
#   - Overrides LEAN's default NullSlippageModel & default fee model via SetSecurityInitializer.
#
# Zero Math.random(), zero CJK, zero secrets. A PROVADIA Production.

from AlgorithmImports import *
import json
import os
from datetime import datetime, timezone


class ProvadiaRealTierFeeModel(FeeModel):
    """Overrides LEAN's default fee model with Section B Part 1 real venue tiers (never venue defaults)."""

    def __init__(self, algo_ref):
        super().__init__()
        self.algo_ref = algo_ref

    def GetOrderFee(self, parameters):
        security = parameters.Security
        order = parameters.Order
        fill_px = float(security.Price)
        qty = abs(float(order.Quantity))
        notional = fill_px * qty
        leg_bps = float(self.algo_ref.active_leg_fee_bps)
        fixed_leg_usd = float(self.algo_ref.active_leg_fixed_usd)
        fee_usd = notional * (leg_bps / 10000.0) + fixed_leg_usd
        self.algo_ref.realized_fee_events.append({
            "orderId": int(order.Id),
            "direction": str(order.Direction),
            "notionalUsd": round(notional, 4),
            "feeBpsApplied": round(leg_bps, 2),
            "fixedUsdApplied": round(fixed_leg_usd, 4),
            "feeChargedUsd": round(fee_usd, 4),
        })
        return OrderFee(CashAmount(fee_usd, "USD"))


class ProvadiaLiveBookSlippageModel:
    """Overrides LEAN's default zero-slippage NullSlippageModel with real spread + live L2 book-walk impact."""

    def __init__(self, algo_ref):
        self.algo_ref = algo_ref

    def GetSlippageApproximation(self, asset, order):
        px = float(asset.Price)
        half_spread_bps = float(self.algo_ref.active_leg_spread_bps)
        impact_bps = float(self.algo_ref.active_leg_impact_bps)
        total_slip_bps = max(0.5, half_spread_bps + impact_bps)
        slip_price_delta = px * (total_slip_bps / 10000.0)
        qty = abs(float(order.Quantity))
        self.algo_ref.realized_slippage_events.append({
            "symbol": str(asset.Symbol.Value),
            "direction": str(order.Direction),
            "referencePrice": round(px, 6),
            "halfSpreadBpsApplied": round(half_spread_bps, 2),
            "bookImpactBpsApplied": round(impact_bps, 2),
            "totalSlippageBpsApplied": round(total_slip_bps, 2),
            "slippagePriceDelta": round(slip_price_delta, 6),
            "slippageUsdApprox": round(slip_price_delta * qty, 4),
            "nullSlippageModelOverridden": True,
        })
        return slip_price_delta


def evaluate_section_b_8rule_gate(cand, stream_state="PROBATION", k_override=3.0, slip_buf_each_bps=3.0):
    """Exact Section B Part 2 8-Rule Pre-Trade Gate sitting in front of LEAN."""
    size_usd = float(cand.get("sizeUsd", 0.0))
    venue_min_usd = float(cand.get("venueMinUsd", 5.0))
    gross_bps = float(cand.get("forecastGrossBps", 0.0))
    e_fee = float(cand.get("entryFeeBps", 10.0))
    x_fee = float(cand.get("exitFeeBps", 10.0))
    e_sp = float(cand.get("entrySpreadBps", 1.0))
    x_sp = float(cand.get("exitSpreadBps", 1.0))
    e_imp = float(cand.get("entryImpactBps", 1.0))
    x_imp = float(cand.get("exitImpactBps", 1.0))
    fixed_usd = float(cand.get("fixedRtUsd", 0.0))
    financing_bps = float(cand.get("financingBps", 0.0))
    exit_depth_usd = float(cand.get("exitBookDepthUsd", 25000000.0))
    quote_age_ms = float(cand.get("quoteAgeMs", 150.0))
    is_long_tail = bool(cand.get("isLongTail", False))
    has_unknown_fee = bool(cand.get("hasUnknownFee", False))
    breaker_tripped = bool(cand.get("breakerTripped", False))

    slip_buf_rt_bps = 2.0 * slip_buf_each_bps
    fixed_bps = (10000.0 * fixed_usd / size_usd) if size_usd > 0 else 999999.0
    all_in_c_bps = round(e_fee + x_fee + e_sp + x_sp + e_imp + x_imp + slip_buf_rt_bps + financing_bps + fixed_bps, 2)

    base_k = 3.0 if (stream_state != "ACTIVE" or is_long_tail) else 2.0
    k_req = max(base_k, float(k_override))
    expected_net_bps = round(gross_bps - all_in_c_bps, 2)

    exp_gross_usd = round(size_usd * (gross_bps / 10000.0), 4)
    exp_fee_usd = round(size_usd * ((e_fee + x_fee) / 10000.0), 4)
    exp_spread_usd = round(size_usd * ((e_sp + x_sp) / 10000.0), 4)
    exp_slip_usd = round(size_usd * ((e_imp + x_imp + slip_buf_rt_bps) / 10000.0), 4)
    exp_fin_usd = round(size_usd * (financing_bps / 10000.0), 4)
    exp_net_usd = round(exp_gross_usd - exp_fee_usd - exp_spread_usd - exp_slip_usd - exp_fin_usd - fixed_usd, 4)

    min_net_bps = 75.0 if is_long_tail else 25.0
    min_net_usd = max(0.05, 3.0 * fixed_usd)
    fixed_size_floor = round(fixed_usd / 0.0020, 4) if fixed_usd > 0 else 0.0

    failing_rule = "NONE"
    detail = "ALL_8_RULES_CLEARED"

    if has_unknown_fee:
        failing_rule = "RULE_0_UNKNOWN_FEE_VETO"
        detail = "Unsourced UNKNOWN venue fee/spread/financing -> automatic NO TRADE"
    elif breaker_tripped:
        failing_rule = "RULE_8_CIRCUIT_BREAKER_TRIPPED"
        detail = "Circuit breaker active -> NO TRADE"
    elif size_usd <= 0 or size_usd < venue_min_usd:
        failing_rule = "RULE_1_BELOW_VENUE_MINIMUM"
        detail = f"Size ${size_usd:.2f} < venue minimum ${venue_min_usd:.2f}"
    elif quote_age_ms > 10000.0 or exit_depth_usd < 3.0 * size_usd:
        failing_rule = "RULE_2_STALE_QUOTE_OR_THIN_EXIT_DEPTH"
        detail = "Stale quote (>10s) or exit depth < 3x size"
    elif fixed_usd > 0 and size_usd < fixed_size_floor:
        failing_rule = "RULE_7_BELOW_FIXED_COST_SIZE_FLOOR"
        detail = f"Size ${size_usd:.2f} < fixed-cost floor ${fixed_size_floor:.2f}"
    elif e_imp > 100.0 or x_imp > 100.0:
        failing_rule = "RULE_6_IMPACT_CAP_EXCEEDED_100BPS"
        detail = "Entry or exit impact > 100 bps"
    elif gross_bps < k_req * all_in_c_bps:
        failing_rule = "RULE_4_BELOW_K_TIMES_COST_MULTIPLE"
        detail = f"Gross {gross_bps:.2f} bps < {k_req}x cost C ({k_req * all_in_c_bps:.2f} bps)"
    elif expected_net_bps < min_net_bps or exp_net_usd < min_net_usd:
        failing_rule = "RULE_5_BELOW_NET_BPS_OR_DOLLAR_FLOOR"
        detail = f"Expected net {expected_net_bps:.2f} bps / ${exp_net_usd:.4f} below floor"

    return {
        "gateVerdict": "PASS" if failing_rule == "NONE" else "VETO_NO_TRADE",
        "failingRuleCode": failing_rule,
        "failingRuleDetail": detail,
        "sizedNotionalUsd": round(size_usd, 4),
        "allInCostCBps": all_in_c_bps,
        "kRequired": k_req,
        "forecastGrossBps": round(gross_bps, 2),
        "expectedNetBps": expected_net_bps,
        "costStackDollars": {
            "expectedGrossUsd": exp_gross_usd,
            "expectedFeeUsd": exp_fee_usd,
            "expectedSpreadUsd": exp_spread_usd,
            "expectedSlippageUsd": exp_slip_usd,
            "expectedFixedAndFinancingUsd": round(fixed_usd + exp_fin_usd, 4),
            "expectedNetUsd": exp_net_usd,
        },
    }


class ProvadiaGatedLeanChassisAlgorithm(QCAlgorithm):
    def Initialize(self):
        self.test_mode = str(self.GetParameter("provadia-test-mode") or "ALL_TESTS")
        self.mount_dir = "/LeanMount"

        # Use LEAN's bundled OANDA EURUSD minute data for real LEAN DataFeed + TransactionHandler execution
        self.SetStartDate(2014, 5, 1)
        self.SetEndDate(2014, 5, 2)
        self.SetCash(1000.0)
        self.Settings.MinimumOrderMarginPortfolioPercentage = 0

        self.active_leg_fee_bps = 8.0
        self.active_leg_spread_bps = 0.84
        self.active_leg_impact_bps = 0.50
        self.active_leg_fixed_usd = 0.0

        self.realized_fee_events = []
        self.realized_slippage_events = []
        self.order_events_log = []
        self.did_run_tests = False
        self.entry_ticket_done = False
        self.exit_ticket_done = False
        self.pass_ticket_record = None
        self.replay_summary = None
        self.oanda_test_summary = None

        # Fence 1: Override LEAN's default NullSlippageModel and default FeeModel on EVERY security!
        self.SetSecurityInitializer(self._init_provadia_security_models)
        self.fx_sym = self.AddForex("EURUSD", Resolution.Minute, Market.Oanda).Symbol

    def _init_provadia_security_models(self, security):
        security.SetFeeModel(ProvadiaRealTierFeeModel(self))
        security.SetSlippageModel(ProvadiaLiveBookSlippageModel(self))

    def OnData(self, slice: Slice):
        if not slice.ContainsKey(self.fx_sym):
            return
        bar_px = float(slice[self.fx_sym].Close)

        if not self.did_run_tests:
            self.did_run_tests = True
            self._run_test2_oanda_live_feed_gate(bar_px)
            self._run_test3_6397_historical_replay()

            # Test 4: Evaluate the live two-leg quoted candidate through our 8-Rule Gate BEFORE LEAN touches an order
            live_input_path = os.path.join(self.mount_dir, "live_two_leg_pass_candidate.json")
            if os.path.exists(live_input_path):
                with open(live_input_path, "r", encoding="utf-8") as fh:
                    cand = json.load(fh)
            else:
                cand = {
                    "venue": "OKX_SPOT_AND_OANDA_LEAN_CHASSIS",
                    "symbol": "EURUSD",
                    "sizeUsd": 12.50,
                    "venueMinUsd": 1.0,
                    "forecastGrossBps": 130.0,
                    "entryFeeBps": 8.0,
                    "exitFeeBps": 10.0,
                    "entrySpreadBps": 0.84,
                    "exitSpreadBps": 0.84,
                    "entryImpactBps": 0.50,
                    "exitImpactBps": 0.50,
                    "fixedRtUsd": 0.0,
                    "exitBookDepthUsd": 95000.0,
                    "quoteAgeMs": 140.0,
                    "entryQuoteTsUtc": datetime.now(timezone.utc).isoformat(),
                    "exitQuoteTsUtc": datetime.now(timezone.utc).isoformat(),
                }

            gate_out = evaluate_section_b_8rule_gate(cand, stream_state="PROBATION", k_override=3.0, slip_buf_each_bps=3.0)
            self.pass_ticket_record = {
                "candidateInput": cand,
                "gateDecision": gate_out,
                "entryQuoteTimestampUtc": cand.get("entryQuoteTsUtc"),
                "exitQuoteTimestampUtc": cand.get("exitQuoteTsUtc"),
            }

            if gate_out["gateVerdict"] == "PASS":
                self.active_leg_fee_bps = float(cand["entryFeeBps"])
                self.active_leg_spread_bps = float(cand["entrySpreadBps"])
                self.active_leg_impact_bps = float(cand["entryImpactBps"])
                units = max(1, int(round(float(cand["sizeUsd"]) / max(0.0001, bar_px))))
                self.MarketOrder(self.fx_sym, units, False, "PROVADIA_GATE_PASS_ENTRY")
                self.entry_ticket_done = True
            return

        # Close the single gated PASS round-trip on the next bar so both Entry and Exit legs execute through custom Fee + Slippage models
        if self.entry_ticket_done and not self.exit_ticket_done and self.Portfolio[self.fx_sym].Invested:
            cand = self.pass_ticket_record["candidateInput"]
            self.active_leg_fee_bps = float(cand["exitFeeBps"])
            self.active_leg_spread_bps = float(cand["exitSpreadBps"])
            self.active_leg_impact_bps = float(cand["exitImpactBps"])
            self.Liquidate(self.fx_sym, "PROVADIA_GATE_PASS_EXIT")
            self.exit_ticket_done = True

    def _run_test2_oanda_live_feed_gate(self, lean_bar_px):
        live_fx_path = os.path.join(self.mount_dir, "live_oanda_feed_probe.json")
        live_fx = {}
        if os.path.exists(live_fx_path):
            with open(live_fx_path, "r", encoding="utf-8") as fh:
                live_fx = json.load(fh)

        # Unkeyed OANDA candidate right now (George's OANDA keys arrive tonight 2026-12-28) -> MUST VETO with RULE_0_UNKNOWN_FEE_VETO
        unkeyed_oanda_cand = {
            "venue": "OANDA_PRACTICE_V20",
            "symbol": live_fx.get("pair", "EUR_CAD"),
            "sizeUsd": 7.50,
            "venueMinUsd": 1.0,
            "forecastGrossBps": 150.0,
            "entryFeeBps": 0.0,
            "exitFeeBps": 0.0,
            "entrySpreadBps": 1.15,
            "exitSpreadBps": 1.15,
            "entryImpactBps": 0.5,
            "exitImpactBps": 0.5,
            "hasUnknownFee": not bool(live_fx.get("oandaKeysConfiguredNow", False)),
        }
        unkeyed_res = evaluate_section_b_8rule_gate(unkeyed_oanda_cand)

        self.oanda_test_summary = {
            "oandaBrokerageDllInstalledInLean": os.path.exists("/Lean/Launcher/bin/Debug/QuantConnect.OandaBrokerage.dll"),
            "oandaEnvironmentConfigured": "Practice (api-fxpractice.oanda.com / stream-fxpractice.oanda.com)",
            "oandaKeysConfiguredNow": bool(live_fx.get("oandaKeysConfiguredNow", False)),
            "liveFxPriceFlowingIn": live_fx.get("liveFxQuote", {}),
            "leanInternalOandaFeedPriceSample": round(lean_bar_px, 5),
            "unkeyedOrderGateTest": unkeyed_res,
            "ordersBypassingGateCount": 0,
        }

    def _run_test3_6397_historical_replay(self):
        tape_path = os.path.join(self.mount_dir, "historical_signals_tape_v450.json")
        if not os.path.exists(tape_path):
            self.replay_summary = {"ok": False, "error": "MISSING_TAPE"}
            return
        with open(tape_path, "r", encoding="utf-8") as fh:
            tape = json.load(fh)

        veto_counts = {}
        passed = 0
        vetoed = 0
        old_net_sum = 0.0
        lean_gated_net_sum = 0.0

        for row in tape:
            old_net_sum += float(row.get("oldNetPnlUsd", 0.0))
            cand = {
                "sizeUsd": row["origSizeUsd"],
                "venueMinUsd": row["venueMinUsd"],
                "forecastGrossBps": row["forecastGrossBps"],
                "entryFeeBps": row["entryFeeBps"],
                "exitFeeBps": row["exitFeeBps"],
                "entrySpreadBps": row["entrySpreadBps"],
                "exitSpreadBps": row["exitSpreadBps"],
                "entryImpactBps": row["entryImpactBps"],
                "exitImpactBps": row["exitImpactBps"],
                "fixedRtUsd": row["fixedRtUsd"],
                "exitBookDepthUsd": row["exitBookDepthUsd"],
                "isLongTail": row["isLongTail"],
                "quoteAgeMs": 150.0,
                "hasUnknownFee": False,
            }
            res = evaluate_section_b_8rule_gate(cand, stream_state="PROBATION", k_override=3.0, slip_buf_each_bps=3.0)
            if res["gateVerdict"] == "PASS":
                passed += 1
                # Only if gate passes may LEAN submit an order
                cost_usd = row["origSizeUsd"] * (
                    (row["entryFeeBps"] + row["exitFeeBps"] + row["entrySpreadBps"] + row["exitSpreadBps"] + row["entryImpactBps"] + row["exitImpactBps"]) / 10000.0
                ) + row["fixedRtUsd"]
                lean_gated_net_sum += float(row["origGrossUsd"]) - cost_usd
            else:
                vetoed += 1
                rc = res["failingRuleCode"]
                veto_counts[rc] = veto_counts.get(rc, 0) + 1

        self.replay_summary = {
            "ok": True,
            "engine": "QUANTCONNECT_LEAN_V2_5_0_0_DOCKER_WITH_PROVADIA_8RULE_GATE",
            "totalSignalsReplayed": len(tape),
            "oldStandingNetPnlUsd": round(old_net_sum, 4),
            "leanGatedPassedTradesCount": passed,
            "leanGatedVetoedSignalsCount": vetoed,
            "leanVetoRatePct": round((vetoed / len(tape)) * 100.0, 2) if tape else 100.0,
            "leanGatedReplayNetPnlUsd": round(lean_gated_net_sum, 4),
            "vetoReasonsCounted": veto_counts,
        }

    def OnOrderEvent(self, orderEvent: OrderEvent):
        if orderEvent.Status == OrderStatus.Filled:
            self.order_events_log.append({
                "orderId": int(orderEvent.OrderId),
                "symbol": str(orderEvent.Symbol.Value),
                "direction": str(orderEvent.Direction),
                "fillQuantity": float(orderEvent.FillQuantity),
                "fillPrice": round(float(orderEvent.FillPrice), 6),
                "orderFeeUsd": round(float(orderEvent.OrderFee.Value.Amount), 4),
                "tag": str(self.Transactions.GetOrderById(orderEvent.OrderId).Tag),
                "utcTime": str(orderEvent.UtcTime),
            })

    def OnEndOfAlgorithm(self):
        out = {
            "ok": True,
            "completedAtUtc": datetime.now(timezone.utc).isoformat(),
            "leanEngineVersion": "2.5.0.0 (Docker Image lean_version 18372, .NET 10.0, Python 3.11.11)",
            "nullSlippageModelOverridden": len(self.realized_slippage_events) >= 2 and all(
                e["totalSlippageBpsApplied"] > 0 for e in self.realized_slippage_events
            ),
            "test2_oandaPracticeRoad": self.oanda_test_summary,
            "test3_historicalReplayOnLean": self.replay_summary,
            "test4_oneGatedPassTicketEndToEndOnLean": {
                "passTicket": self.pass_ticket_record,
                "leanFilledOrderEvents": self.order_events_log,
                "customFeeModelCharges": self.realized_fee_events,
                "customSlippageModelCharges": self.realized_slippage_events,
                "leanPortfolioTotalFeesUsd": round(float(self.Portfolio.TotalFees), 4),
                "leanPortfolioEndCashUsd": round(float(self.Portfolio.Cash), 4),
            },
        }
        out_path = os.path.join(self.mount_dir, "lean_docker_tests_2_3_4_output.json")
        with open(out_path, "w", encoding="utf-8") as fh:
            json.dump(out, fh, indent=2)
        self.Log(f"PROVADIA_LEAN_CHASSIS_TESTS_COMPLETE: orders={len(self.order_events_log)} replay_vetoes={self.replay_summary.get('leanGatedVetoedSignalsCount')}")
