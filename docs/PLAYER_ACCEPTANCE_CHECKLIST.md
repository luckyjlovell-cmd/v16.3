# Lanterns of Larkfen v16.1 — Player Acceptance Checklist (Layer E)

Use this checklist during hands-on playtesting on desktop and mobile landscape (`832×384`). Press **F9** (or toggle **Developer Collision Overlay** in Options) at any time to inspect live colliders, bridges, exits, FPS, and capture QA screenshots or export a Bug Report JSON.

## 1. Movement & Controls
- [ ] Walk in all 8 keyboard directions (`WASD` / Arrow keys) and confirm diagonal speed matches straight speed.
- [ ] Hold `Shift` / tap `Run` to sprint; confirm smooth acceleration and prompt stop with feet planted together.
- [ ] Drag the mobile analog joystick in 360°; verify it snaps cleanly back to neutral on release, `touchcancel`, window blur, or menu open.
- [ ] Tap on open ground to trigger A\* tap-to-walk, then nudge keyboard or joystick to confirm manual input immediately cancels auto-walk.

## 2. Exterior Collision & Pathways (All 4 Regions)
- [ ] **Larkfen Village**: Walk across West Bridge & South Bridge; verify railings stop you from stepping into water. Walk onto Brookside Fishing Dock without stepping onto water. Confirm cottage walls, Wishing Well, yard fence, wheelbarrow, bench, woodpile, and trees block cleanly.
- [ ] **Starling Orchard**: Walk along the NE dirt path and curved SE road (previously blocked by invisible apple-grove barriers). Cross both Center and South Bridges and confirm railings block stepping into the stream. Confirm the `Belfry Ridge ↓` exit sits on the dry SW dirt path west of South Bridge, NOT in the stream.
- [ ] **Whispering Woods**: Walk onto Lantern Pier and confirm you cannot step off into Lily Pond water. Walk the stone path NW of the Herb Garden without hitting an invisible wall. Confirm flower cart, woodpile, planter, and Ruin pillars block cleanly.
- [ ] **Belfry Ridge**: Walk around the Stone Shrine circle and confirm the central pedestal and all 4 stone lanterns are solid. Walk onto Deep Pier and Cove Stepping Stones without stepping onto sea water.

## 3. All 7 Illustrated Interiors (Zero Empty Labeled Blocks)
- [ ] **Belfry Lantern Study (`lighthouse_room`)**: Unlock and enter; confirm full circular stone tower interior artwork (Fresnel mirror-lens, spiral stairs, sea charts, chests, compass rug) with smooth curved wall collision.
- [ ] **Traveler's Cottage (`home`)**: Enter and confirm full illustrated interior artwork (quilted bed, stone hearth, workbench, herb planters, chest) and solid furniture collision.
- [ ] **Ancient Ruin Sanctuary (`ruin_chamber`)**: Enter and confirm full illustrated sanctuary artwork (Starlight Prism Pedestal, Glass-Weaver stele, Great Fish mural, runic vault doors).
- [ ] **Hearthstone Hall**: Walk freely across the open west & east floors (v16.0 phantom blocks removed) and confirm the central banquet table is solid.
- [ ] **Bram's Cider Barn**: Walk freely across the SE floor (phantom block removed) and confirm the right writing desk and left barrels/wheelbarrow are solid.
- [ ] **Tessa's Herbalist Cottage**: Confirm right writing desk & chair and bottom-left mushroom planters are solid.
- [ ] **Sunken Memory Vault**: Confirm open stone floor in front of West & East Memory Steles is walkable.

## 4. Transitions, QA Debug Mode & Saves
- [ ] Cross every regional border in both directions and verify natural arrival facing and zero bounce-back.
- [ ] Press `F9` to toggle QA Debug Mode; test individual layer checkboxes, `📷 Shot`, and `🐞 Bug JSON`. Confirm overlay is OFF by default on fresh launch.
- [ ] Save progress, reload page, and confirm Continue Adventure restores position, coins, quests, and flags.
