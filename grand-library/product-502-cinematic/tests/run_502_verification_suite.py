#!/usr/bin/env python3
"""Automated Verification Suite for PROVADIA #502 — Contractor Field Estimator Living Software.

Executes inside real headless Chromium 156 via CDP Page.setDocumentContent:
  1. Verifies certified baselines (LIVING_502.html & LIVING_501.html) remain byte-for-byte untouched.
  2. Verifies Entrance Veil dismissal & zero cold-boot external network requests.
  3. Runs all 4 in-page verification suites (44 + 12 + 12 + 24 = 92/92 checks):
     - window.runContractorTests() (44/44 certified calculation & reconciliation engine)
     - window.runLivingListing502Checks() (12/12 Six-Element Living Listing & .provadia fail-closed)
     - window.runCinematic502Audit() (12/12 Electric-Blue Theodolite, AI Surfer SVG lines & accessibility)
     - window.run502AwakeningAndConsentTests() (24/24 Shared Engine, Zero-Cost Lock & Guardian async consent security)
  4. Exercises dynamic 3D Theodolite mechanical separation & smooth reassembly.
  5. Exercises all 6 Living Software Element switches (word, cinema, demo, surfer, solnik, awakening).
  6. Exercises live UI calculation mutation (Rivera sample $42,655.00 cost -> $53,318.75 quote + 40% markup -> $59,717.00).
  7. Exercises approved 4K electric-blue Solnik across all 5 lifecycle states + strict decoupling audit.
  8. Verifies desktop (1440x900) and mobile (390x844 DPR 2) zero horizontal overflow & zero console errors/warnings.
  9. Captures visual verification screenshots when SCREENSHOT_DIR is set.
"""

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
    os.path.dirname(__file__), "..", "provadia_502_contractor_living_software.html"
)
CERTIFIED_502_PATH = sys.argv[2] if len(sys.argv) > 2 else None
CERTIFIED_501_PATH = sys.argv[3] if len(sys.argv) > 3 else None

EXPECTED_502_SHA256 = "a73df0666ba64b34aba53e47c78cff46b6f66a938dbef45fe9325368b2906446"
EXPECTED_501_SHA256 = "c9df5e521563a5314f4c5b1f44a04d3ff02cff16ea227913f52b9466326807ee"


def sha256_file(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def main():
    with open(APP_PATH, "rb") as f:
        raw = f.read()
    app_sha256 = hashlib.sha256(raw).hexdigest()
    html = raw.decode("utf-8")

    baseline_502_intact = None
    if CERTIFIED_502_PATH and os.path.exists(CERTIFIED_502_PATH):
        b502 = sha256_file(CERTIFIED_502_PATH)
        baseline_502_intact = (b502 == EXPECTED_502_SHA256)
        assert baseline_502_intact, f"Certified #502 baseline hash mismatch: {b502}"

    baseline_501_intact = None
    if CERTIFIED_501_PATH and os.path.exists(CERTIFIED_501_PATH):
        b501 = sha256_file(CERTIFIED_501_PATH)
        baseline_501_intact = (b501 == EXPECTED_501_SHA256)
        assert baseline_501_intact, f"Certified #501 baseline hash mismatch: {b501}"

    opts = Options()
    opts.binary_location = shutil.which("chromium") or shutil.which("google-chrome") or "/usr/bin/chromium"
    opts.add_argument("--headless=new")
    opts.add_argument("--no-sandbox")
    opts.add_argument("--disable-dev-shm-usage")
    opts.add_argument("--window-size=1440,900")
    opts.add_argument("--disable-background-timer-throttling")
    opts.add_argument("--disable-renderer-backgrounding")
    opts.set_capability("goog:loggingPrefs", {"browser": "ALL", "performance": "ALL"})
    driver = webdriver.Chrome(service=Service(executable_path=shutil.which("chromedriver")), options=opts)

    screenshot_dir = os.environ.get("SCREENSHOT_DIR", "")

    try:
        driver.execute_cdp_cmd("Network.enable", {})
        driver.execute_cdp_cmd("Page.enable", {})
        driver.get("about:blank")
        fid = driver.execute_cdp_cmd("Page.getFrameTree", {})["frameTree"]["frame"]["id"]
        driver.execute_cdp_cmd("Page.setDocumentContent", {"frameId": fid, "html": html})
        time.sleep(0.85)

        # Check cold-boot network traffic (must have 0 external http/https requests)
        perf_logs = driver.get_log("performance")
        external_reqs = []
        for entry in perf_logs:
            msg = json.loads(entry["message"])["message"]
            if msg.get("method") == "Network.requestWillBeSent":
                u = msg.get("params", {}).get("request", {}).get("url", "")
                if u.startswith("http://") or u.startswith("https://"):
                    external_reqs.append(u)

        # 1. Dismiss Entrance Veil & capture Element IV (AI Surfer) screenshot
        veil_initial = driver.execute_script("return !document.getElementById('awakeningVeil').classList.contains('dismissed');")
        driver.execute_script("document.getElementById('btnEnterSanctuary').click();")
        time.sleep(0.75)
        veil_dismissed = driver.execute_script("return document.getElementById('awakeningVeil').classList.contains('dismissed');")

        if screenshot_dir:
            os.makedirs(screenshot_dir, exist_ok=True)
            # Load Rivera sample first for rich live numbers on satellites, then return to AI Surfer separated view
            driver.execute_script("""
                window.ContractorAIWiring.loadFreshRiveraSample();
                window.ContractorAIWiring.setWorldMode('surfer');
                window.ContractorAIWiring.setSeparationNormalized(0.78);
                document.querySelector('#surferSatellites .golden-satellite[data-sat-idx="1"]').click();
            """)
            driver.get_screenshot_as_base64()
            time.sleep(0.45)
            driver.save_screenshot(os.path.join(screenshot_dir, "502_01_ai_surfer_separated.png"))

            # Element I: The Word
            driver.execute_script("document.getElementById('elTabWord').click();")
            time.sleep(0.3)
            driver.save_screenshot(os.path.join(screenshot_dir, "502_02_element_word.png"))

            # Element II: The Cinema
            driver.execute_script("document.getElementById('elTabCinema').click();")
            time.sleep(0.3)
            driver.save_screenshot(os.path.join(screenshot_dir, "502_03_element_cinema.png"))

            # Element III: Split Field Desk Estimator (Rivera loaded)
            driver.execute_script("window.ContractorAIWiring.openAssembly(1, 'cap1');")
            time.sleep(0.35)
            driver.save_screenshot(os.path.join(screenshot_dir, "502_04_element_demo_estimator.png"))

            # Element VI: The Awakening Conduit
            driver.execute_script("window.ContractorAIWiring.openConduitModal(true);")
            time.sleep(0.3)
            driver.save_screenshot(os.path.join(screenshot_dir, "502_05_element_awakening_conduit.png"))
            driver.execute_script("window.ContractorAIWiring.openConduitModal(false); window.ContractorAIWiring.setWorldMode('surfer');")
            time.sleep(0.3)

        # 2. Run Core In-Page Suites #1, #2, #3 (44 + 12 + 12 = 68 checks)
        res44 = driver.execute_script("return window.runContractorTests();")
        res12_listing = driver.execute_script("return window.runLivingListing502Checks();")
        res12_cinematic = driver.execute_script("return window.runCinematic502Audit();")

        if res44["failed"] > 0:
            print("FAILED 44:", [r for r in res44["results"] if not r["pass"]], file=sys.stderr)
        if res12_listing["failed"] > 0:
            print("FAILED LISTING 12:", [c for c in res12_listing["checks"] if not c["pass"]], file=sys.stderr)
        if res12_cinematic["failed"] > 0:
            print("FAILED CINEMATIC 12:", [c for c in res12_cinematic["checks"] if not c["pass"]], file=sys.stderr)

        # 3. Dynamic 3D Theodolite Separation & Smooth Reassembly
        driver.execute_script("window.ContractorAIWiring.setWorldMode('surfer'); window.ContractorAIWiring.setSeparationNormalized(0.92);")
        driver.get_screenshot_as_base64()
        time.sleep(0.5)
        driver.get_screenshot_as_base64()
        sep_high = driver.execute_script("return window.ContractorAIWiring.getAppState().strataCurrent;")
        polylines_when_sep = driver.execute_script("return document.querySelectorAll('#surferSvg polyline').length;")

        driver.execute_script("document.getElementById('btnReassembleSurfer').click();")
        driver.get_screenshot_as_base64()
        time.sleep(0.55)
        driver.get_screenshot_as_base64()
        sep_low = driver.execute_script("return window.ContractorAIWiring.getAppState().strataCurrent;")
        driver.execute_script("window.ContractorAIWiring.setSeparationNormalized(0.75);")
        driver.get_screenshot_as_base64()
        time.sleep(0.35)

        # 4. Six-Element Tab Cycle (word, cinema, demo, surfer, solnik, awakening)
        elements_ok = True
        for tab_id, check_js in [
            ("elTabWord", "window.ContractorAIWiring.getAppState().worldMode === 'word'"),
            ("elTabCinema", "window.ContractorAIWiring.getAppState().worldMode === 'cinema'"),
            ("elTabDemo", "window.ContractorAIWiring.getAppState().worldMode === 'workspace'"),
            ("elTabSurfer", "window.ContractorAIWiring.getAppState().worldMode === 'surfer'"),
            ("elTabSolnik", "Boolean(document.getElementById('solnikAlcove'))"),
            ("elTabAwakening", "document.getElementById('intelligenceConduit').classList.contains('open')"),
        ]:
            driver.execute_script(f"document.getElementById('{tab_id}').click();")
            if not driver.execute_script(f"return Boolean({check_js});"):
                elements_ok = False
        driver.execute_script("window.ContractorAIWiring.openConduitModal(false); window.ContractorAIWiring.setWorldMode('surfer');")

        # 5. Live Calculation Mutation Check on Rivera Sample:
        # Rivera ($42,655.00 direct cost): at 25% markup -> $53,318.75 quote; mutate markup to 40% -> $59,717.00 price!
        live_calc = driver.execute_script("""
            window.ContractorAIWiring.loadFreshRiveraSample();
            const tot25 = window.ContractorAIWiring.getAppState().liveTotals;
            window.ContractorAIWiring.openAssembly(3, 'cap4');
            const mk = document.getElementById('mkMarkup');
            mk.value = '40';
            mk.dispatchEvent(new Event('input', { bubbles: true }));
            const tot40 = window.ContractorAIWiring.getAppState().liveTotals;
            const quoteHtml = document.getElementById('clientQuoteSheet').innerHTML;
            const quoteClean = quoteHtml.includes('$59,717.00') && !quoteHtml.includes('$42,655.00') && !quoteHtml.includes('40.00%');
            return {
                cost25: tot25.directCost,
                quote25: tot25.quoteTotal,
                margin25: tot25.marginPct,
                price40: tot40.price,
                gp40: tot40.grossProfit,
                quoteClean: quoteClean
            };
        """)
        live_calc_ok = (
            abs(live_calc["cost25"] - 42655.00) < 1e-6
            and abs(live_calc["quote25"] - 53318.75) < 1e-6
            and abs(live_calc["margin25"] - 20.0) < 1e-6
            and abs(live_calc["price40"] - 59717.00) < 1e-6
            and abs(live_calc["gp40"] - 17062.00) < 1e-6
            and live_calc["quoteClean"] is True
        )

        # 6. Zero-Cost Lock Paid Model Refusal Check via Shared Engine Gateway
        paid_refused = driver.execute_async_script("""
            const done = arguments[0];
            const op = window.ProvadiaShared.createOperation({ provider: 'openai', model: 'gpt-4o', apiKey: 'sk-test-dummy', freeOnly: true }, () => true);
            op.chat([{ role: 'user', content: 'hi' }], { freeOnly: true })
              .then(() => done('UNEXPECTED_ALLOW'))
              .catch((e) => done(e.code || 'ERR'));
        """)

        # 7. Approved 4K Electric-Blue Solnik 5 Lifecycle States & Decoupling Verification
        decoupled_ok = driver.execute_script("""
            const src = document.getElementById('provadia-solnik-cinematic-appearance').textContent;
            const zeroCoupling = !src.includes('ContractorEngine')
                && !src.includes('ProvadiaProviderEngine')
                && !src.includes('Provadia502Intelligence')
                && !src.includes('SolnikLivingIntelligence')
                && !src.includes('ProvadiaShared');
            return Boolean(
                window.ProvadiaSolnikAvatar
                && window.ProvadiaSolnikAvatar.IDENTITY.decoupledFromIntelligence === true
                && window.ProvadiaSolnikAvatar.IDENTITY.energyColor.includes('electric-blue')
                && zeroCoupling
            );
        """)
        states_tested = {}
        for st in ["materialize", "welcome", "float", "guide", "dissolve"]:
            cur_st = driver.execute_script(
                f"const c = window.ContractorAIWiring.getSolnikControllers().alcove; c.setState('{st}'); return c.getState();"
            )
            states_tested[st] = (cur_st["state"] == st and cur_st["atlasReady"] is True)
        driver.execute_script("window.ContractorAIWiring.getSolnikControllers().alcove.float();")
        solnik_all_ok = decoupled_ok and all(states_tested.values())

        # 8. Execute 24-Gate Awakening & Guardian Asynchronous Consent Security Suite
        intel24 = driver.execute_async_script("""
            const done = arguments[0];
            window.run502AwakeningAndConsentTests().then(done).catch((e) => done({ error: String(e) }));
        """)
        if intel24.get("failed", 1) > 0 or "error" in intel24:
            print("FAILED INTEL 24:", intel24.get("error") or [g for g in intel24.get("gates", []) if not g["pass"]], file=sys.stderr)

        # 9. Desktop (1440x900) & Mobile (390x844 DPR 2) Zero Horizontal Overflow Audit
        desktop_no_overflow = driver.execute_script(
            "return document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1;"
        )
        driver.execute_cdp_cmd(
            "Emulation.setDeviceMetricsOverride",
            {"width": 390, "height": 844, "deviceScaleFactor": 2, "mobile": True},
        )
        driver.execute_script("window.ContractorAIWiring.setWorldMode('surfer');")
        time.sleep(0.4)
        mobile_no_overflow = driver.execute_script(
            "return document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1;"
        )
        if screenshot_dir:
            driver.save_screenshot(os.path.join(screenshot_dir, "502_06_mobile_390x844.png"))

        logs = driver.get_log("browser")
        console_errors = [l for l in logs if l.get("level") in ("SEVERE", "ERROR", "WARNING")]
        if console_errors:
            print("CONSOLE ERRORS/WARNINGS:", console_errors, file=sys.stderr)

        in_page_passed = (
            res44["passed"]
            + res12_listing["passed"]
            + res12_cinematic["passed"]
            + intel24.get("passed", 0)
        )
        in_page_total = (
            res44["total"]
            + res12_listing["total"]
            + res12_cinematic["total"]
            + intel24.get("total", 0)
        )

        gates = intel24.get("gates") or []
        summary = {
            "artifact": os.path.basename(APP_PATH),
            "size_bytes": len(raw),
            "sha256": app_sha256,
            "certified_502_baseline_untouched": baseline_502_intact,
            "certified_501_baseline_untouched": baseline_501_intact,
            "cold_boot_external_network_requests": len(external_reqs),
            "certified_contractor_engine_44": f"{res44['passed']}/{res44['total']}",
            "living_listing_six_elements_12": f"{res12_listing['passed']}/{res12_listing['total']}",
            "cinematic_theodolite_surfer_12": f"{res12_cinematic['passed']}/{res12_cinematic['total']}",
            "awakening_and_guardian_consent_24": f"{intel24.get('passed', 0)}/{intel24.get('total', 0)}",
            "in_page_total_passed": f"{in_page_passed}/{in_page_total}",
            "guardian_consent_gates_19_to_24": gates[18:24] if len(gates) >= 24 else gates,
            "entrance_veil_transition": bool(veil_initial and veil_dismissed),
            "ai_surfer_separation_kinematics": {
                "exploded_sampled": round(sep_high, 3),
                "svg_leader_lines_anchored": polylines_when_sep,
                "reassembled_sampled": round(sep_low, 3),
                "pass": sep_high > 0.65 and polylines_when_sep == 6 and sep_low < 0.35,
            },
            "six_elements_navigation_cycle": elements_ok,
            "live_rivera_and_markup_mutation": live_calc,
            "zero_cost_lock_paid_model_guard": paid_refused,
            "solnik_4k_electric_blue_decoupled": decoupled_ok,
            "solnik_5_lifecycle_states": states_tested,
            "desktop_1440x900_zero_overflow": desktop_no_overflow,
            "mobile_390x844_zero_overflow": mobile_no_overflow,
            "browser_console_errors_or_warnings": len(console_errors),
        }
        print(json.dumps(summary, indent=2))

        assert len(external_reqs) == 0, f"Unexpected cold-boot network calls: {external_reqs}"
        assert res44["passed"] == 44 and res44["total"] == 44
        assert res12_listing["passed"] == 12 and res12_listing["total"] == 12
        assert res12_cinematic["passed"] == 12 and res12_cinematic["total"] == 12
        assert intel24.get("passed") == 24 and intel24.get("total") == 24
        assert in_page_passed == 92 and in_page_total == 92
        assert veil_initial and veil_dismissed
        assert sep_high > 0.65 and polylines_when_sep == 6 and sep_low < 0.35
        assert elements_ok and live_calc_ok
        assert paid_refused == "PAID_MODEL_REFUSED"
        assert solnik_all_ok
        assert desktop_no_overflow and mobile_no_overflow
        assert len(console_errors) == 0
    finally:
        driver.quit()


if __name__ == "__main__":
    main()
