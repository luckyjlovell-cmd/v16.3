# Changelog — Lanterns of Larkfen

## v16.3.0 — Layered World Reconstruction (Phase 1: Wishing Well Plaza Prototype) + Full v16.2 Living World
- **Built cleanly on v16.2.0**: Preserves 100% of v16.2's Living World systems (`story.js`, all 7 illustrated interiors, 4 illustrated chest types, `occlusion.js`, `environment.js`, `animation.js` 6-frame directional animations, elevated stairs/cliffs, and all 8 regression fixes REG-001 through REG-008).
- **Clean Object-Free Base Terrain (`assets/v16_3/terrain/plaza_base.jpg`)**: Hand-painted 1344×756 cobblestone plaza, dirt paths, grassy meadows, and south brook with zero baked-in objects, shadows, or rectangular seams.
- **Independent Transparent Environmental Objects (`assets/v16_3/props/*.png`)**: Wishing Well, Lamppost, Wooden Bench, Picket Fence, Cherry Blossom Tree, and Wildflower Bush with crisp alpha transparency.
- **Authoritative Object Templates (`js/world_v16/templates.js`)**: Single source of truth driving rendering, ground-contact anchors, base-only collision footprints, shadows, lantern lighting, and interactions.
- **12-Layer Y-Sorted Renderer (`js/world_v16/scene_renderer.js`)**: Characters pass naturally behind and in front of every lamppost, tree, fence, bench, and well.
- **True 4-Direction NPC Sprite Sheets (`js/world_v16/npc_controller.js`)**: Mira and Pip walk with velocity-driven facing (including genuine rear-facing North sprites), distance-locked stride frames, and obstacle-aware plaza routines.
- **Hidden Developer Scene Editor (`F8`, `js/world_v16/scene_editor.js`)**: Drag-move, delete (revealing intact terrain underneath), place templates, `F9` footprint overlay, and JSON export.

## v16.2.0 — The Living World Update
### Fixed (All 8 Human Acceptance Regressions)
- **REG-001 (Orchard Apiary & Lanterns)**: Traced full apiary fence enclosure, sunflower beds, beehives, and nearby lantern post bases; relocated Bram's navigation nodes to verified open paths.
- **REG-002 (Blocked Bridges)**: Replaced horizontal railings cutting across Village's diagonal West Wooden Bridge with parallel diagonal railings and exact deck polygon; verified bidirectional crossing on all Village and Orchard bridges.
- **REG-003 (Cider Barn Fence & Chicken)**: Added solid colliders for Cider Barn east fence, barrels, and crates; relocated Orchard Hen (`chick_o1`) off the fence/lantern post onto open courtyard ground with physics-validated patrol.
- **REG-004 (Whispering Woods Lantern Pier)**: Traced Lantern Pond shoreline polygon to clear the dry shore approach; collided the pier wooden bench; grounded `echo_pier` and `woods_pier` on open front planks.
- **REG-005 (Staircases & Cliff Boundaries)**: Added explicit elevation layers (`elevatedZones`), traced diagonal `stairZones` + railings, and flanking `cliffZones` across Orchard Windmill Terrace, Woods SE Stairs, and Belfry East Terraces.
- **REG-006 (NPCs Standing on Lantern Posts)**: Collided all lantern post bases across all 4 exteriors and upgraded all 6 principal NPCs to A* activity schedules with obstacle avoidance and 4-direction 6-frame animation.
- **REG-007 (Walking Outside Piers Over Water)**: Implemented strict 9-point foot-circle deck containment over water and traced exact diagonal dock polygons for Belfry Deep Pier, Woods Lantern Pier, and Village Brookside Dock.
- **REG-008 (Mismatched Treasure Chest Art)**: Generated and integrated 4 cohesive hand-painted illustrated chest types (`wood`, `iron`, `moss`, `ornate`) in closed and open states with soft shadows and solid footprints.

### Added
- `js/systems/occlusion.js` — Y-sorted 3D foreground environmental occlusion across all 4 exterior regions.
- `js/systems/environment.js` — Even-odd clipped animated water + subtle ambient environmental motion.
- `js/systems/animation.js` — 6-frame directional player/NPC animations, living A* schedules, and physics-validated directional animals.
- `tests/run_v16_2_qa.mjs` — Independent ground-truth walkability tests, 8 named regression tests, 120s NPC/animal simulation, real headless Chromium FPS measurement (`60.5 FPS`), evidence screenshots, and Visual QA Atlas generator.
