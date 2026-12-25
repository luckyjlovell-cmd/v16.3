# Bug Register — Lanterns of Larkfen v16.2

| ID | Region | Summary | Root Cause | Fix Implemented | Automated Status | Human Acceptance |
|---|---|---|---|---|---|---|
| REG-001 | Orchard | Apiary fence/sunflowers overlap + Bram on lantern post | Missing perimeter colliders & unvalidated NPC route | Full apiary fence/sunflower/hive colliders + A* NPC schedule | PASS | Pending Owner Review |
| REG-002 | Village / Orchard | Diagonal wooden bridge blocked by invisible railings | Horizontal railing rects crossing diagonal deck | Parallel diagonal railing polygons + exact bridge deck | PASS | Pending Owner Review |
| REG-003 | Orchard | Chicken on Cider Barn fence + missing layering | Missing fence/barrel colliders & unvalidated animal orbit | Barn fence/barrel colliders + safe anchor + 3D occlusion | PASS | Pending Owner Review |
| REG-004 | Woods | Unreachable glowing dock interaction behind bench | Pond water rect blocked shore entry + bench uncollided | Traced pond shoreline + bench collider + grounded pier marker | PASS | Pending Owner Review |
| REG-005 | Orchard / Woods / Belfry | Walking off staircases onto cliff faces | No elevation layer or stair/cliff polygon guard | Explicit `elevatedZones`, `stairZones`, `cliffZones` + stair rails | PASS | Pending Owner Review |
| REG-006 | Orchard / Belfry / Village | NPCs standing directly on lantern posts | Missing lantern post colliders & rigid patrol lines | Grounded post base colliders + A* NPC schedules | PASS | Pending Owner Review |
| REG-007 | Belfry / Woods / Village | Protagonist walking over water outside piers | Oversized dock shapes + center-only water check | Tight diagonal dock polygons + 9-point circle containment | PASS | Pending Owner Review |
| REG-008 | All Exteriors | Legacy bright pixel-art chest clashes with world art | Legacy `chest.png` without open state or shadows | 4 cohesive illustrated chest types (closed & open) + shadows | PASS | Pending Owner Review |
