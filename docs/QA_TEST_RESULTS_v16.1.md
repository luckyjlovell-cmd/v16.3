# Lanterns of Larkfen v16.1 — Multi-Layer QA Test Results

**Automated & Browser Execution Summary (Layers A–D):** `42 PASSED, 0 FAILED`
**Layer E (Human Owner Acceptance Testing):** **PENDING PLAYER SIGN-OFF** (see `docs/PLAYER_ACCEPTANCE_CHECKLIST.md`).

## Layer A — Unit Tests (Node VM)

- **[PASS]** Lighthouse circular room center walkable — `(448,330)`
- **[PASS]** Lighthouse curved void corner blocked — `(180,180)`
- **[PASS]** Lighthouse Fresnel lens pedestal blocked — `(448,220)`
- **[PASS]** Lighthouse doorway alcove walkable to exit — `(448,424)`
- **[PASS]** Swept substep stops at Orchard South Bridge north rail — `stopped y=640.0`
- **[PASS]** QA telemetry records recent collision event — `last=South Bridge North Rail`
- **[PASS]** Solid LOS blocks interaction through cottage walls — `throughWall=false, open=true`
- **[PASS]** A* routes cleanly around Wishing Well — `waypoints=3`
- **[PASS]** Save migration preserves legacy v16.0 progress — `coins=120, echoes=4`
- **[PASS]** All 7 interiors use 896x504 illustrated maps (zero placeholder blocks) — `7/7 verified`

## Layer B — World, Collision, Transition & NPC Integration Tests

- **[PASS]** Scene 'village' spawn walkable & all exits reachable via A* — `exits=2`
- **[PASS]** Scene 'orchard' spawn walkable & all exits reachable via A* — `exits=2`
- **[PASS]** Scene 'woods' spawn walkable & all exits reachable via A* — `exits=2`
- **[PASS]** Scene 'belfry' spawn walkable & all exits reachable via A* — `exits=2`
- **[PASS]** Scene 'hearthstone_hall' spawn walkable & all exits reachable via A* — `exits=1`
- **[PASS]** Scene 'cider_barn' spawn walkable & all exits reachable via A* — `exits=1`
- **[PASS]** Scene 'herbalist_cottage' spawn walkable & all exits reachable via A* — `exits=1`
- **[PASS]** Scene 'ruin_vault' spawn walkable & all exits reachable via A* — `exits=1`
- **[PASS]** Scene 'home' spawn walkable & all exits reachable via A* — `exits=1`
- **[PASS]** Scene 'ruin_chamber' spawn walkable & all exits reachable via A* — `exits=1`
- **[PASS]** Scene 'lighthouse_room' spawn walkable & all exits reachable via A* — `exits=1`
- **[PASS]** Negative solid & water checks (30 points strictly blocked) — `30/30 blocked`
- **[PASS]** Positive walkable pathway/bridge/floor checks (22 points unobstructed) — `22/22 clear`
- **[PASS]** All regional & interior transitions land on clear walkable spots with anti-bounce spacing & facing — `All transitions clean`
- **[PASS]** All 6 NPC patrol routes 100% clear of solids & water — `6/6 NPCs clean`

## Layer C — Real Chromium Gameplay Tests (Selenium + Genuine Keyboard/Pointer Events)

- **[PASS]** Start New Adventure in real Chromium (832x384 landscape)
- **[PASS]** Genuine keyboard hold ('d') moves player east & faces right — `dx=47.0`
- **[PASS]** Genuine keyboard collision test: Wishing Well blocks player cleanly — `distFromCenter=60.1px`
- **[PASS]** Pointer analog joystick drags smoothly & resets to (0,0) on release
- **[PASS]** F9 QA Debug Mode opens, captures clean+overlay PNGs & exports Bug JSON — `ver=16.1.0`
- **[PASS]** Genuine keyboard walk triggers moved dry SW Orchard->Belfry exit (facing=down) — `{"facing": "down", "region": "belfry"}`
- **[PASS]** Save & Reload persistence restores coins & location in Chromium — `coins=777`
- **[PASS]** Responsive HUD non-overlap check at 832x384
- **[PASS]** Responsive HUD non-overlap check at 640x360
- **[PASS]** Responsive HUD non-overlap check at 1280x720
- **[PASS]** Responsive HUD non-overlap check at 1920x1080
- **[PASS]** Zero SEVERE browser console errors or uncaught exceptions — `severe=0`

## Layer D — Visual Verification & Live Chromium Screenshots

- **[PASS]** Captured live Village gameplay screenshot (832x384)
- **[PASS]** Captured AFTER Orchard South Bridge & moved exit screenshot (with QA overlay)
- **[PASS]** Captured AFTER live Chromium screenshot of illustrated 'lighthouse_room' — `896x504 loaded=True`
- **[PASS]** Captured AFTER live Chromium screenshot of illustrated 'home' — `896x504 loaded=True`
- **[PASS]** Captured AFTER live Chromium screenshot of illustrated 'ruin_chamber' — `896x504 loaded=True`

## Layer E — Human Owner Acceptance Testing (Pending)

Final release validation requires hands-on playtesting by the project owner on desktop and mobile (`832×384` landscape) using `docs/PLAYER_ACCEPTANCE_CHECKLIST.md`. Automated tests do not replace human acceptance.