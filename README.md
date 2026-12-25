# Lanterns of Larkfen — v16.3 (The Living World Update)

A hand-painted indie adventure RPG built in vanilla HTML5 Canvas, CSS, and modular JavaScript.

## What's New in v16.3
- **Authoritative Polygon & Elevation Physics (`js/systems/physics.js`, `js/data/world.js`)**: Replaced loose axis-aligned boxes with pixel-traced polygons for diagonal bridges, piers, staircases, cliffs, fences, and lantern posts, plus explicit elevation layers (`0`, `1`, `2`) connected exclusively by staircases.
- **Genuine 3D Foreground Occlusion (`js/systems/occlusion.js`)**: Y-sorted foreground slices of lantern posts, fences, bridge/stair railings, roofs, stalls, and canopies obscure characters walking behind them.
- **Animated Water & Living Ambience (`js/systems/environment.js`)**: Directional water currents, shimmer glints, waterfalls, and ripples strictly clipped to `waterZones` minus `bridges`/`docks`, plus rotating Starling Windmill blades, chimney smoke, beehive bees, and warm lantern flicker (respects `Reduced Motion`).
- **6-Frame Directional Characters, Living NPCs & Validated Animals (`js/systems/animation.js`)**: Smooth 6-frame directional movement for Rowan and all 6 principal NPCs (Mira, Pip, Bram, Tessa, Finnegan, Vesper) with A* activity schedules, turn-to-player dialogue facing, and physics-validated animals.
- **Cohesive Illustrated Treasure Chests**: Replaced legacy bright pixel-art chests with 4 hand-painted illustrated chest styles (`wood`, `iron`, `moss`, `ornate`) featuring closed and open states, soft ground shadows, and solid footprints.
- **Full Save Compatibility**: Automatically loads v14–v16.1 saves and safely relocates any previously invalid coordinates onto nearest dry walkable ground.

## Running Locally
Open `index.html` in a modern browser (or serve the folder with any static HTTP server), or open the self-contained `Lanterns-of-Larkfen-v16.3-Standalone.html`.

## QA & Verification Docs
- `CHANGELOG.md`
- `docs/ROOT_CAUSE_ANALYSIS_v16.3.md`
- `docs/BUG_REGISTER_v16.3.md`
- `docs/REGRESSION_REPORTS_v16.3.md`
- `docs/VISUAL_QA_ATLAS_v16.3.md` (with rendered overlays in `docs/atlas/`)
- `docs/QA_TEST_RESULTS_v16.3.md`
- `docs/HUMAN_ACCEPTANCE_CHECKLIST_v16.3.md`
