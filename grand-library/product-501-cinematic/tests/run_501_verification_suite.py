#!/usr/bin/env python3
"""Automated Verification Suite for Provadia #501 Reseller Cinematic Reconstruction & Final Privacy Repair."""

import hashlib
import json
import os
import shutil
import sys
import time
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.chrome.service import Service

APP_PATH = sys.argv[1] if len(sys.argv) > 1 else os.path.join(
    os.path.dirname(__file__), "..", "provadia_501_reseller_living_software.html"
)
CERTIFIED_BASELINE_PATH = sys.argv[2] if len(sys.argv) > 2 else None
EXPECTED_CERTIFIED_SHA256 = "c9df5e521563a5314f4c5b1f44a04d3ff02cff16ea227913f52b9466326807ee"


def main():
    with open(APP_PATH, "rb") as f:
        raw = f.read()
    app_sha256 = hashlib.sha256(raw).hexdigest()
    html = raw.decode("utf-8")

    baseline_intact = None
    if CERTIFIED_BASELINE_PATH and os.path.exists(CERTIFIED_BASELINE_PATH):
        with open(CERTIFIED_BASELINE_PATH, "rb") as bf:
            b_sha = hashlib.sha256(bf.read()).hexdigest()
        baseline_intact = (b_sha == EXPECTED_CERTIFIED_SHA256)
        assert baseline_intact, f"Certified baseline hash mismatch: {b_sha}"

    opts = Options()
    opts.binary_location = shutil.which("chromium") or shutil.which("google-chrome") or "/usr/bin/chromium"
    opts.add_argument("--headless=new")
    opts.add_argument("--no-sandbox")
    opts.add_argument("--disable-dev-shm-usage")
    opts.add_argument("--window-size=1440,900")
    opts.add_argument("--disable-background-timer-throttling")
    opts.add_argument("--disable-renderer-backgrounding")
    opts.set_capability("goog:loggingPrefs", {"browser": "ALL"})
    driver = webdriver.Chrome(service=Service(executable_path=shutil.which("chromedriver")), options=opts)

    try:
        driver.execute_cdp_cmd("Page.enable", {})
        driver.get("about:blank")
        fid = driver.execute_cdp_cmd("Page.getFrameTree", {})["frameTree"]["frame"]["id"]
        driver.execute_cdp_cmd("Page.setDocumentContent", {"frameId": fid, "html": html})
        time.sleep(0.8)

        # 1. Dismiss Entrance Portal & Verify Transition
        veil_initial = driver.execute_script("return !document.getElementById('awakeningVeil').classList.contains('dismissed');")
        driver.execute_script("document.getElementById('btnEnterSanctuary').click();")
        time.sleep(0.8)
        veil_dismissed = driver.execute_script("return document.getElementById('awakeningVeil').classList.contains('dismissed');")

        # 2. Execute all 3 Core In-Page Suites (33 + 10 + 12 = 55)
        res33 = driver.execute_script("return window.runResellerOSTests();")
        res10 = driver.execute_script("return window.runLibraryJourney501Checks();")
        res12 = driver.execute_script("return window.runCinematicReconstruction501Audit();")

        # 3. Interactive Separation & Reassembly Dynamic Test
        driver.execute_script("window.ResellerAIWiring.setSeparationNormalized(0.92);")
        driver.get_screenshot_as_base64()
        time.sleep(0.5)
        driver.get_screenshot_as_base64()
        sep_high = driver.execute_script("return window.ResellerAIWiring.getAppState().strataCurrent;")
        driver.execute_script("window.ResellerAIWiring.setSeparationNormalized(0.05);")
        driver.get_screenshot_as_base64()
        time.sleep(0.5)
        driver.get_screenshot_as_base64()
        sep_low = driver.execute_script("return window.ResellerAIWiring.getAppState().strataCurrent;")

        # 4. Seamless Cinematic -> Workspace -> Focus -> Archive -> Cinematic Mode Cycle
        modes_ok = True
        for m in ["workspace", "focus", "archive", "cinematic"]:
            driver.execute_script(f"window.ResellerAIWiring.setWorldMode('{m}');")
            cur = driver.execute_script("return window.ResellerAIWiring.getAppState().worldMode;")
            if cur != m:
                modes_ok = False

        # 5. Live Calculation Mutation Check ($100 Mercari COGS $40 -> Fee $13.40, Net $46.60)
        driver.execute_script("""
            window.ResellerAIWiring.openAssembly(1, 'cap1');
            document.getElementById('c1Price').value = '100.00';
            document.getElementById('c1ShipChg').value = '0.00';
            document.getElementById('c1ShipPaid').value = '0.00';
            document.getElementById('c1Cogs').value = '40.00';
            document.getElementById('c1Price').dispatchEvent(new Event('input', {bubbles:true}));
        """)
        cap1_text = driver.execute_script("return document.getElementById('tblCap1').innerText;")
        live_calc_ok = ("$13.40" in cap1_text and "$46.60" in cap1_text)

        # 6. Zero-Cost Lock Paid Model Refusal Check (Offline)
        paid_refused = driver.execute_async_script("""
            const done = arguments[0];
            window.ProvadiaProviderEngine.configure({ provider: 'openai', model: 'gpt-4o', apiKey: 'sk-test-dummy' });
            window.ProvadiaProviderEngine.chat([{ role: 'user', content: 'hi' }], { freeOnly: true })
              .then(() => done('UNEXPECTED_ALLOW'))
              .catch((e) => done(e.code || 'ERR'));
        """)
        driver.execute_script("window.ProvadiaProviderEngine.configure({ provider: '', model: '', apiKey: '', baseUrl: '' });")

        # 7. Desktop & Mobile Viewport Layout Audit
        desktop_no_overflow = driver.execute_script("return document.documentElement.scrollWidth <= document.documentElement.clientWidth;")
        driver.execute_cdp_cmd("Emulation.setDeviceMetricsOverride", {"width": 390, "height": 844, "deviceScaleFactor": 2, "mobile": True})
        driver.execute_script("window.ResellerAIWiring.setWorldMode('cinematic');")
        time.sleep(0.4)
        mobile_no_overflow = driver.execute_script("return document.documentElement.scrollWidth <= document.documentElement.clientWidth;")

        # 8. Verify Approved 4K Solnik 5 Lifecycle States & Decoupling from Intelligence
        decoupled_ok = driver.execute_script("""
            const src = document.getElementById('provadia-solnik-cinematic-appearance').textContent;
            const zeroCoupling = !src.includes('ResellerEngine') && !src.includes('ProvadiaProviderEngine') && !src.includes('SolnikLivingIntelligence');
            return Boolean(window.ProvadiaSolnikAvatar && window.ProvadiaSolnikAvatar.IDENTITY.decoupledFromIntelligence && zeroCoupling);
        """)
        states_tested = {}
        for st in ["materialize", "welcome", "float", "guide", "dissolve"]:
            cur_st = driver.execute_script(f"const c = window.ResellerAIWiring.getSolnikControllers().alcove; c.setState('{st}'); return c.getState();")
            states_tested[st] = cur_st["state"] == st and cur_st["atlasReady"] is True
        driver.execute_script("window.ResellerAIWiring.getSolnikControllers().alcove.float();")
        solnik_all_ok = decoupled_ok and all(states_tested.values())

        # 9. Execute 22-Gate Shared Engine Socket, Mock Provider, Activity, Math, Walkthrough & Final Privacy Suite
        intel22 = driver.execute_async_script("""
            const done = arguments[0];
            window.run501IntelligenceIntegrationTests().then(done).catch((e) => done({ error: String(e) }));
        """)
        if intel22.get("failed", 1) > 0:
            print("FAILED INTEL GATES:", [g for g in intel22.get("gates", []) if not g["pass"]], file=sys.stderr)

        logs = driver.get_log("browser")
        console_errors = [l for l in logs if l.get("level") in ("SEVERE", "ERROR", "WARNING")]

        in_page_passed = sum(1 for r in res33 if r["pass"]) + res10["passed"] + res12["passed"] + intel22.get("passed", 0)
        in_page_total = len(res33) + res10["total"] + res12["total"] + intel22.get("total", 0)

        summary = {
            "artifact": os.path.basename(APP_PATH),
            "size_bytes": len(raw),
            "sha256": app_sha256,
            "certified_baseline_untouched": baseline_intact,
            "certified_engine_tests_passed": f"{sum(1 for r in res33 if r['pass'])}/{len(res33)}",
            "grand_library_parity_passed": f"{res10['passed']}/{res10['total']}",
            "cinematic_reconstruction_audit_passed": f"{res12['passed']}/{res12['total']}",
            "intelligence_integration_24_gates": f"{intel22['passed']}/{intel22['total']}",
            "in_page_total_passed": f"{in_page_passed}/{in_page_total}",
            "gate_21_sync_withdrawal_purge": (intel22.get("gates") or [])[20] if len(intel22.get("gates") or []) >= 24 else None,
            "gate_22_no_resurrection_clean_schema": (intel22.get("gates") or [])[21] if len(intel22.get("gates") or []) >= 24 else None,
            "gate_23_async_pending_withdrawal_reenable_invalidated": (intel22.get("gates") or [])[22] if len(intel22.get("gates") or []) >= 24 else None,
            "gate_24_async_overlap_and_unaffected_scope_precision": (intel22.get("gates") or [])[23] if len(intel22.get("gates") or []) >= 24 else None,
            "entrance_portal_transition": bool(veil_initial and veil_dismissed),
            "interactive_separation_kinematics": {"exploded_sampled": round(sep_high, 3), "reassembled_sampled": round(sep_low, 3), "pass": sep_high > 0.65 and sep_low < 0.35},
            "seamless_4_mode_cycle": modes_ok,
            "live_ui_calculation_update": live_calc_ok,
            "zero_cost_lock_paid_model_guard": paid_refused,
            "desktop_1440x900_zero_overflow": desktop_no_overflow,
            "mobile_390x844_zero_overflow": mobile_no_overflow,
            "solnik_decoupled_from_intelligence": decoupled_ok,
            "solnik_5_states_verified": states_tested,
            "browser_console_errors_or_warnings": len(console_errors),
        }
        print(json.dumps(summary, indent=2))
        assert sum(1 for r in res33 if r["pass"]) == 33
        assert res10["passed"] == 10
        assert res12["passed"] == 12
        assert veil_initial and veil_dismissed and modes_ok and live_calc_ok
        assert paid_refused == "PAID_MODEL_REFUSED"
        assert desktop_no_overflow and mobile_no_overflow
        assert solnik_all_ok, f"Solnik state check failed: {states_tested}"
        assert intel22.get("passed") == 24 and intel22.get("total") == 24, f"Intel integration failed: {intel22}"
        assert in_page_passed == 79 and in_page_total == 79
        assert len(console_errors) == 0
    finally:
        driver.quit()


if __name__ == "__main__":
    main()
