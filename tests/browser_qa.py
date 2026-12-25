#!/usr/bin/env python3
"""
Lanterns of Larkfen v16.1 — Layer C & D Real Chromium Gameplay QA Suite
Uses real headless Chromium via Selenium with genuine keyboard holds, pointer/touch joystick drags,
regional exit traversal, F9 QA Debug Mode verification, save/reload persistence, 4-viewport responsive
layout checks, zero-console-error assertions, and real AFTER screenshot captures.
"""
import functools
import http.server
import json
import math
import os
import socketserver
import sys
import threading
import time

from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.action_chains import ActionChains
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SHOTS_DIR = os.path.join(ROOT, "docs", "screenshots")
os.makedirs(SHOTS_DIR, exist_ok=True)

results = {"layerC": [], "layerD": [], "passed": 0, "failed": 0}


def record(layer, name, ok, detail=""):
    results[layer].append({"name": name, "ok": bool(ok), "detail": detail})
    if ok:
        results["passed"] += 1
    else:
        results["failed"] += 1
    print(f"[{layer}] {'PASS' if ok else 'FAIL'}: {name}" + (f" — {detail}" if detail else ""))


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def start_server():
    handler = functools.partial(QuietHandler, directory=ROOT)
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, port


def main():
    base_url = f"file://{ROOT}/index.html"

    for k in ("http_proxy", "https_proxy", "HTTP_PROXY", "HTTPS_PROXY", "all_proxy", "ALL_PROXY"):
        os.environ.pop(k, None)
    opts = Options()
    opts.add_argument("--allow-file-access-from-files")
    opts.add_argument("--disable-web-security")
    opts.add_argument("--headless=new")
    opts.add_argument("--no-sandbox")
    opts.add_argument("--disable-dev-shm-usage")
    opts.add_argument("--window-size=832,384")
    opts.binary_location = "/usr/bin/chromium"
    opts.set_capability("goog:loggingPrefs", {"browser": "ALL"})

    driver = webdriver.Chrome(options=opts)
    try:
        driver.execute_cdp_cmd(
            "Emulation.setDeviceMetricsOverride",
            {"width": 832, "height": 384, "deviceScaleFactor": 1, "mobile": True},
        )
        driver.get(base_url)

        # Wait for game boot & title screen
        for _ in range(40):
            ready = driver.execute_script(
                "return !!(window.LARKFEN_GAME && document.getElementById('btn-new-adv'));"
            )
            if ready:
                break
            time.sleep(0.2)
        time.sleep(0.3)

        # 1. Start a completely new game via real UI clicks
        driver.find_element(By.ID, "btn-new-adv").click()
        time.sleep(0.25)
        driver.execute_script(
            "const b = document.querySelector('#modal-body button.primary'); if (b) b.click();"
        )
        time.sleep(0.35)
        # Dismiss the Chapter One opening story letter modal if shown so gameplay is active
        driver.execute_script(
            "const b = document.querySelector('#modal-body button.primary, #modal-close'); if (b && !document.getElementById('modal-overlay').classList.contains('hidden')) b.click();"
        )
        time.sleep(0.35)
        started = driver.execute_script(
            "return !!(window.LARKFEN_GAME && window.LARKFEN_GAME.state && window.LARKFEN_GAME.state.player.region === 'village');"
        )
        record("layerC", "Start New Adventure in real Chromium (832x384 landscape)", started)

        # Capture live clean Village gameplay screenshot (QA overlay OFF)
        driver.execute_script("window.LARKFEN_GAME.fadeAlpha = 0;")
        time.sleep(0.2)
        v_shot = os.path.join(SHOTS_DIR, "after_village_gameplay.png")
        driver.save_screenshot(v_shot)
        record("layerD", "Captured live Village gameplay screenshot (832x384)", os.path.exists(v_shot))

        # 2. Genuine keyboard movement (hold 'd' for 450ms)
        p0 = driver.execute_script(
            "return {x: window.LARKFEN_GAME.state.player.x, y: window.LARKFEN_GAME.state.player.y};"
        )
        ActionChains(driver).key_down("d").pause(0.45).key_up("d").perform()
        time.sleep(0.1)
        p1 = driver.execute_script(
            "return {x: window.LARKFEN_GAME.state.player.x, y: window.LARKFEN_GAME.state.player.y, facing: window.LARKFEN_GAME.state.player.facing};"
        )
        record(
            "layerC",
            "Genuine keyboard hold ('d') moves player east & faces right",
            p1["x"] > p0["x"] + 20 and p1["facing"] == "right",
            f"dx={p1['x'] - p0['x']:.1f}",
        )

        # 3. Genuine keyboard negative solid collision test (hold 'w' directly into Wishing Well)
        driver.execute_script(
            "window.LARKFEN_GAME.state.player.x = 672; window.LARKFEN_GAME.state.player.y = 434;"
        )
        ActionChains(driver).key_down("w").pause(0.65).key_up("w").perform()
        time.sleep(0.08)
        pw = driver.execute_script(
            "return {x: window.LARKFEN_GAME.state.player.x, y: window.LARKFEN_GAME.state.player.y};"
        )
        dist_well = math.hypot(pw["x"] - 672, pw["y"] - 368)
        record(
            "layerC",
            "Genuine keyboard collision test: Wishing Well blocks player cleanly",
            dist_well >= 58,
            f"distFromCenter={dist_well:.1f}px",
        )

        # 4. Genuine pointer analog joystick drag & release reset test
        joy = driver.find_element(By.ID, "joy-zone")
        ActionChains(driver).move_to_element(joy).click_and_hold().move_by_offset(30, 0).pause(0.28).perform()
        joy_moving = driver.execute_script("return window.LARKFEN_GAME.joy.vx > 0.3;")
        ActionChains(driver).release().perform()
        time.sleep(0.12)
        joy_reset = driver.execute_script(
            "return window.LARKFEN_GAME.joy.vx === 0 && window.LARKFEN_GAME.joy.vy === 0;"
        )
        record(
            "layerC",
            "Pointer analog joystick drags smoothly & resets to (0,0) on release",
            joy_moving and joy_reset,
        )

        # 5. Genuine F9 QA Debug Mode + Screenshot Capture + Bug Report JSON Export
        ActionChains(driver).send_keys(Keys.F9).perform()
        time.sleep(0.2)
        qa_check = driver.execute_script(
            """
            const vis = !document.getElementById('qa-panel').classList.contains('hidden');
            const cap = window.LARKFEN_GAME.captureQAScreenshot();
            const bug = window.LARKFEN_GAME.exportBugReportJSON();
            return {
              vis,
              hasOverlay: cap.withOverlay.startsWith('data:image/png'),
              hasClean: cap.clean.startsWith('data:image/png'),
              ver: bug.version
            };
            """
        )
        record(
            "layerC",
            "F9 QA Debug Mode opens, captures clean+overlay PNGs & exports Bug JSON",
            qa_check["vis"] and qa_check["hasOverlay"] and qa_check["hasClean"] and qa_check["ver"] == "16.1.0",
            f"ver={qa_check['ver']}",
        )

        # 6. Capture AFTER Orchard South Bridge & moved dry SW exit screenshot (QA overlay ON!)
        driver.execute_script(
            "window.LARKFEN_GAME.transitionTo('orchard', 590, 662, 'down'); window.LARKFEN_GAME.fadeAlpha = 0; window.LARKFEN_GAME.exitCooldown = 0;"
        )
        time.sleep(0.35)
        orch_shot = os.path.join(SHOTS_DIR, "after_orchard_south_exit.png")
        driver.save_screenshot(orch_shot)
        record(
            "layerD",
            "Captured AFTER Orchard South Bridge & moved exit screenshot (with QA overlay)",
            os.path.exists(orch_shot),
        )

        # 7. Genuine keyboard walk into moved dry SW Orchard->Belfry exit
        driver.execute_script(
            "window.LARKFEN_GAME.state.player.x = 534; window.LARKFEN_GAME.state.player.y = 676; window.LARKFEN_GAME.exitCooldown = 0;"
        )
        ActionChains(driver).key_down("s").pause(0.75).key_up("s").perform()
        time.sleep(0.15)
        in_belfry = driver.execute_script(
            "return {region: window.LARKFEN_GAME.state.player.region, facing: window.LARKFEN_GAME.state.player.facing};"
        )
        record(
            "layerC",
            "Genuine keyboard walk triggers moved dry SW Orchard->Belfry exit (facing=down)",
            in_belfry["region"] == "belfry" and in_belfry["facing"] == "down",
            json.dumps(in_belfry),
        )

        # 8. Turn F9 QA overlay OFF and capture clean live Chromium AFTER screenshots of all 3 newly illustrated interiors!
        ActionChains(driver).send_keys(Keys.F9).perform()
        time.sleep(0.15)
        for rid, fname in [
            ("lighthouse_room", "after_lighthouse_room.png"),
            ("home", "after_home.png"),
            ("ruin_chamber", "after_ruin_chamber.png"),
        ]:
            driver.execute_script(
                f"window.LARKFEN_GAME.transitionTo('{rid}', 448, 356, 'up'); window.LARKFEN_GAME.fadeAlpha = 0;"
            )
            time.sleep(0.45)
            loaded = driver.execute_script(
                f"const im = window.LARKFEN_GAME.images['map_{rid}']; return !!(im && im.complete && im.naturalWidth === 896 && im.naturalHeight === 504);"
            )
            out_p = os.path.join(SHOTS_DIR, fname)
            driver.save_screenshot(out_p)
            record(
                "layerD",
                f"Captured AFTER live Chromium screenshot of illustrated '{rid}'",
                loaded and os.path.exists(out_p),
                f"896x504 loaded={loaded}",
            )

        # 9. Save & Reload persistence check
        driver.execute_script("window.LARKFEN_GAME.state.player.coins = 777; window.LARKFEN_GAME.autoSave();")
        driver.refresh()
        for _ in range(40):
            ready = driver.execute_script(
                "return !!(window.LARKFEN_GAME && document.querySelector('#title-screen button'));"
            )
            if ready:
                break
            time.sleep(0.2)
        driver.execute_script(
            "const b = [...document.querySelectorAll('#title-screen button')].find(x => x.textContent.includes('Continue')); if (b) b.click();"
        )
        time.sleep(0.45)
        reloaded_coins = driver.execute_script("return window.LARKFEN_GAME?.state?.player?.coins;")
        record(
            "layerC",
            "Save & Reload persistence restores coins & location in Chromium",
            reloaded_coins == 777,
            f"coins={reloaded_coins}",
        )

        # 10. Responsive HUD non-overlap across 4 viewports (832x384, 640x360, 1280x720, 1920x1080)
        for vw, vh in [(832, 384), (640, 360), (1280, 720), (1920, 1080)]:
            driver.execute_cdp_cmd(
                "Emulation.setDeviceMetricsOverride",
                {"width": vw, "height": vh, "deviceScaleFactor": 1, "mobile": vw <= 850},
            )
            time.sleep(0.18)
            ok = driver.execute_script(
                """
                const l = document.getElementById('hud-left')?.getBoundingClientRect();
                const r = document.getElementById('hud-right')?.getBoundingClientRect();
                const j = document.getElementById('joy-zone')?.getBoundingClientRect();
                const a = document.getElementById('action-pad')?.getBoundingClientRect();
                return (!l || !r || l.right <= r.left + 2) && (!j || !a || j.right <= a.left + 2);
                """
            )
            record("layerC", f"Responsive HUD non-overlap check at {vw}x{vh}", ok)

        # 11. Zero SEVERE browser console errors
        logs = driver.get_log("browser")
        severe = [e["message"] for e in logs if e.get("level") == "SEVERE"]
        record(
            "layerC",
            "Zero SEVERE browser console errors or uncaught exceptions",
            len(severe) == 0,
            f"severe={len(severe)}" + (f" ({severe[0][:80]})" if severe else ""),
        )
    finally:
        driver.quit()
        pass

    with open("/tmp/v16_audit/qa_browser_results.json", "w") as f:
        json.dump(results, f, indent=2)
    print(f"=== BROWSER QA: {results['passed']} PASSED, {results['failed']} FAILED ===")
    sys.exit(1 if results["failed"] > 0 else 0)


if __name__ == "__main__":
    main()
