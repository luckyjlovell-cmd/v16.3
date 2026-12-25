# v15.1 Visual Recovery & Collision Reconciliation Notes

## Restored Assets (from `backups/v14.0/`)
- **Exterior Maps (`1344×756`)**: `village.jpg`, `orchard.jpg`, `woods.jpg`, `belfry.jpg`
- **Character Sprites**: `p_down_0/1`, `p_up_0/1`, `p_left_0/1/idle`, `p_right_0/1/idle`, `mira`, `npc_pip`, `npc_bram`, `npc_tessa`, `npc_finnegan`, `npc_vesper`
- **Animal & Prop Sprites**: `cat`, `chicken`, `cow`, `duck`, `chest`, `notice_board`
- **Foreground Canopies**: `assets/data/trees.json`

## Reconciled Collision Architecture (`js/systems/physics.js`)
- Decodes the 1-bit-per-cell `168×95` (`8px`) v14 collision masks and samples a continuous `8px` circular foot collider across swept substeps (`MAX_SUBSTEP = 3.5px`).
- Applies explicit `RECONCILED_MAP_FIXES` walkable bridge/dock/stair overrides so bridges, piers, and staircases traverse smoothly with wood footstep audio.
- Fixes 5 legacy v14 coordinate mismatches caught by the automated traversal validator:
  1. `woods` `Lantern Pier` landmark → `(652, 540)` (moved from open lake onto wooden pier).
  2. `woods` `echo_pier` ("The Quiet Fisherman’s Lantern") → `(632, 548)` (moved onto wooden pier).
  3. `orchard` `Orchard Stream` fishing spot → `(688, 634)` (moved from inside sunflower fence to stream bank beside south bridge).
  4. `orchard` `echo_gate` ("The Pink-Blossom Truce") → `(1124, 384)` (moved from inside fenced grove to open dirt path).
  5. `ruin_chamber → woods` exit arrival → `(1134, 274)` (cleared from east ruin stone pillar).
- Added `cr + 2` corner padding to `PathfindingSystem.hasLineOfSight` so string-pulled A\* routes never snag on sharp fence corners during physical movement.

## Gameplay Screenshots (`docs/screenshots/`)
- `v15_1_village_restored.png` — Restored v14 illustrated Larkfen Village with v15 HUD & continuous movement.
- `v15_1_village_dev_collision.png` — Restored Larkfen Village with `F9` Developer Collision Visualizer active.
- `v15_1_art_direction_preview.png` — Proposed modern indie RPG Village Square art-direction preview.
- `v15_1_art_direction_preview_collision.png` — Proposed Village Square preview with `F9` object-specific collision overlay active.
