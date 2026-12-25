# Root Cause Analysis — v16.1 Human Acceptance Failures

1. **Axis-Aligned Rectangles on Diagonal Art (`REG-002`, `REG-007`)**: Village West Bridge, Village Brookside Dock, Woods Lantern Pier, and Belfry Deep Pier are illustrated at isometric diagonals, but v16.1 used horizontal rectangles. Horizontal railings cut across bridge entrances, while loose dock rectangles hung over open water.
2. **Missing Elevation & Cliff Architecture (`REG-005`)**: v16.1 treated staircases as flat bridges with no elevation state or flanking cliff polygons, allowing players to walk sideways off staircases onto cliff faces.
3. **Uncollided Props & Unvalidated Wildlife (`REG-001`, `REG-003`, `REG-006`)**: Apiary perimeter fences, Cider Barn east fence/barrels, and multiple lantern post bases lacked colliders. Animals used pure `Math.cos`/`Math.sin` orbits without physics checks, causing `chick_o1` to balance on a fence post.
4. **Pond Water Rect Blocking Pier Entry (`REG-004`)**: Woods Lantern Pond used a coarse rectangle extending into the dry dirt shoreline approach, while the glowing echo marker sat behind the uncollided pier bench.
5. **Single-Layer Rendering & Static Sprites (`REG-003`, `REG-006`, `REG-008`)**: v16.1 lacked a Y-sorted foreground occlusion pass, rendered NPCs as a single static sprite pacing rigid 3-point loops, had static water, and reused a bright legacy pixel-art `chest.png`.
