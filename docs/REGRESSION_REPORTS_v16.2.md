# Regression Test Reports — v16.2 (REG-001 through REG-008)

All 8 mandatory human-reported defects were converted into automated verification checks in `tests/run_v16_2_qa.mjs` and captured as live Chromium gameplay evidence under `docs/evidence/`.

- **REG-001 (PASS)**: Verified apiary south/east/north fences, sunflower bed, beehives, and both nearby lantern posts return `blocked=true` for an 8px player circle; Bram navigates exclusively along clear A* paths. Evidence: `docs/evidence/reg001_orchard_apiary.jpg`.
- **REG-002 (PASS)**: Verified manual continuous traversal of Village West Wooden Bridge SW→NE and NE→SW, Village South Bridge, Orchard Center Bridge, Orchard South Bridge, and A* pathfinding across West Bridge. Evidence: `docs/evidence/reg002_village_west_bridge.jpg`.
- **REG-003 (PASS)**: Verified Cider Barn east fence and barrels/crates are solid; Orchard Hen (`chick_o1`) starts and moves strictly on clear open ground with 0 collider violations across 120s simulation. Evidence: `docs/evidence/reg003_orchard_barn_chicken.jpg`.
- **REG-004 (PASS)**: Verified uninterrupted manual walk and A* route from dry Woods shore onto Lantern Pier to `echo_pier` and `woods_pier` with `[E] Fish: Lantern Pier` active; wooden bench is solid. Evidence: `docs/evidence/reg004_woods_pier_interact.jpg`.
- **REG-005 (PASS)**: Verified elevation transitions (`0 → stairs → 1` on Orchard Windmill Stairs and Woods SE Stairs; `0 → 1 → 2` on Belfry Lower/Upper Terrace Stairs) and verified cliff-face blocking (`121px` short of cliff target). Evidence: `docs/evidence/reg005_orchard_stairs_cliff.jpg`.
- **REG-006 (PASS)**: Verified 120-second simulation of all 6 principal NPCs and all animals across all 4 regions yielded **0** collider/lantern/water violations, with every NPC moving >30px and cycling >=2 facing directions. Evidence: `docs/evidence/reg006_npcs_animated.jpg`.
- **REG-007 (PASS)**: Verified attempting to walk off Belfry Deep Pier, Woods Lantern Pier, and Village Brookside Dock into surrounding water stops strictly on the wooden deck planks (`isPointInWater === false`). Evidence: `docs/evidence/reg007_belfry_deep_pier.jpg`.
- **REG-008 (PASS)**: Verified all 8 treasure chests across all 4 exteriors load cohesive illustrated `closed` and `open` PNGs (`wood`, `iron`, `moss`, `ornate`) and enforce solid footprints. Evidence: `docs/evidence/reg008_cohesive_chests.jpg`.
