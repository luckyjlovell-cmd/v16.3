# Lanterns of Larkfen v16.1 — Bidirectional Transition Inventory

Every regional exit and building doorway has been audited for dry walkable placement, anti-bounce spacing (arrival outside return trigger radius + 1.25s `exitCooldown`), and natural arrival facing direction.

| Source Scene | Exit / Doorway Trigger | Destination Scene | Arrival Spawn | Arrival Facing | Anti-Bounce Check | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `village` | East Road Exit `(1318, 294, r=44)` | `orchard` | `(88, 388)` | `right` | 62px from return exit | Verified |
| `orchard` | West Road Exit `(26, 388, r=44)` | `village` | `(1248, 294)` | `left` | 70px from return exit | Verified |
| `village` | South Bridge Exit `(672, 734, r=44)` | `woods` | `(672, 88)` | `down` | 62px from return exit | Verified |
| `woods` | North Road Exit `(672, 26, r=44)` | `village` | `(672, 676)` | `up` | 58px from return exit | Verified |
| `orchard` | Dry SW Path Exit `(534, 726, r=44)` *(Moved off South Bridge)* | `belfry` | `(672, 88)` | `down` | 62px from return exit | Verified |
| `belfry` | North Ridge Exit `(672, 26, r=44)` | `orchard` | `(534, 662)` | `up` | 64px from return exit | Verified |
| `woods` | East Trail Exit `(1318, 330, r=44)` | `belfry` | `(88, 332)` | `right` | 62px from return exit | Verified |
| `belfry` | West Ridge Exit `(26, 332, r=44)` | `woods` | `(1248, 330)` | `left` | 70px from return exit | Verified |
| `village` | Traveler's Cottage Door `(368, 266)` | `home` | `(448, 372)` | `up` | 56px north of exit | Verified |
| `home` | South Doorway `(448, 428, r=38)` | `village` | `(368, 288)` | `down` | Exterior doorway | Verified |
| `village` | Hearthstone Hall Door `(916, 274)` | `hearthstone_hall` | `(448, 404)` | `up` | 50px north of exit | Verified |
| `hearthstone_hall` | South Doorway `(448, 454, r=44)` | `village` | `(916, 298)` | `down` | Exterior doorway | Verified |
| `orchard` | Cider Barn Double Doors `(264, 616)` | `cider_barn` | `(448, 404)` | `up` | 50px north of exit | Verified |
| `cider_barn` | South Doorway `(448, 454, r=44)` | `orchard` | `(264, 636)` | `down` | Exterior doorway | Verified |
| `woods` | Herbalist Cottage Door `(362, 308)` | `herbalist_cottage` | `(448, 404)` | `up` | 50px north of exit | Verified |
| `herbalist_cottage` | South Doorway `(448, 454, r=44)` | `woods` | `(362, 336)` | `down` | Exterior doorway | Verified |
| `woods` | Ancient Ruin Archway `(966, 244)` | `ruin_chamber` | `(448, 372)` | `up` | 56px north of exit | Verified |
| `ruin_chamber` | South Archway `(448, 428, r=38)` | `woods` | `(952, 294)` | `down` | Exterior doorway | Verified |
| `ruin_chamber` | Sunken Vault Seal `(448, 206)` | `ruin_vault` | `(448, 404)` | `up` | 50px north of exit | Verified |
| `ruin_vault` | South Stairway `(448, 454, r=44)` | `ruin_chamber` | `(448, 218)` | `down` | 210px north of exit | Verified |
| `belfry` | Lighthouse Door `(1054, 544)` | `lighthouse_room` | `(448, 372)` | `up` | 56px north of exit | Verified |
| `lighthouse_room` | South Doorway `(448, 428, r=38)` | `belfry` | `(1054, 572)` | `down` | Exterior doorway | Verified |
