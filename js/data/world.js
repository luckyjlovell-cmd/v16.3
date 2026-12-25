// Lanterns of Larkfen v16.2 — Authoritative Polygon Geometry, Elevation/Stair/Cliff Layers, Cohesive Chests & All 7 Interiors
(function () {
  const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];

  const ECHO_MEMORIES = {
    echo_bridge: {
      id: 'echo_bridge', region: 'village', x: 672, y: 594,
      title: 'The Crossing of First Lanterns', era: 'Founding Year · 112 Summers Ago',
      subtitle: 'South Bridge Memory',
      text: 'Two travelers met over the flooded brook with only one tallow lamp between them. They hammered four cedar planks from a fallen willow and swore no stranger would cross Larkfen in the dark again.',
      insight: 'Unlocks the origin of the Valley Lantern Pact in your Lore Encyclopedia.'
    },
    echo_hay: {
      id: 'echo_hay', region: 'village', x: 856, y: 458,
      title: 'Harvest Song of the Hay Yard', era: 'Third Autumn Festival',
      subtitle: 'Brookside Plaza Memory',
      text: 'Laughter rings from rafters stacked with golden timothy. When the early frost threatened the orchard, every villager carried armfuls of straw up the hill to wrap the young saplings through the night.',
      insight: 'Reveals how the village and orchard became sister settlements.'
    },
    echo_windmill: {
      id: 'echo_windmill', region: 'orchard', x: 356, y: 242,
      title: 'Sails Against the Silver Squall', era: 'The Great Gale',
      subtitle: 'Windmill Ridge Memory',
      text: 'When the eastern gale tore loose the windmill brake, an apprentice climbed the spar with a belt of woven cider-twine. She held the sails until the bells tolled calm, earning the Orchard’s brass emblem.',
      insight: 'Records the old Millwright’s Oath etched into the windmill beam.'
    },
    echo_gate: {
      id: 'echo_gate', region: 'orchard', x: 1054, y: 378,
      title: 'The Pink-Blossom Truce', era: 'Forty Years Ago',
      subtitle: 'Orchard Grove Memory',
      text: 'Two rival cider houses laid their ledgers beneath the oldest cherry tree. Rather than fence the brook, they grafted one shared tree whose fruit tastes faintly of wild honey and river rain.',
      insight: 'Explains why Starling Orchard has no tollgate on its eastern road.'
    },
    echo_ruin: {
      id: 'echo_ruin', region: 'woods', x: 944, y: 292,
      title: 'Vow of the Mossy Arch', era: 'Before the Village',
      subtitle: 'Ruin Arch Memory',
      text: 'Long before cottages stood by the brook, Glass-Weavers sang memories into quartz shards so grief and joy would not vanish with the mist. They sealed their sanctuary behind a star-shaped stone.',
      insight: 'Hints that the Mossy Star Seal can open the Ancient Ruin Sanctuary.'
    },
    echo_pier: {
      // REG-004 FIX: Grounded on the open center planks of Lantern Pier, completely clear of the wooden bench!
      id: 'echo_pier', region: 'woods', x: 546, y: 576,
      title: 'The Quiet Fisherman’s Lantern', era: 'Twenty Winters Ago',
      subtitle: 'Lantern Pier Memory',
      text: 'A child who could not sleep sat on the damp cedar planks beside a single glowing bobber. A colossal silver-finned shadow circled below, leaving a ripple of warm amber light across the lily pads.',
      insight: 'First recorded sighting of the legendary Lantern Leviathan.'
    },
    echo_shrine: {
      id: 'echo_shrine', region: 'belfry', x: 300, y: 240,
      title: 'Chime of the Ridge Shrine', era: 'The Quiet Century',
      subtitle: 'Belfry Shrine Memory',
      text: 'Pilgrims hung copper bells along the cliff cedars so the wind itself would remember their names. Each chime carried down to the valley well, keeping the water clear even in drought.',
      insight: 'Connects Belfry Ridge’s wind chimes directly to Larkfen’s Wishing Well.'
    },
    echo_light: {
      // Grounded cleanly on Belfry Deep Pier deck inside rope railings
      id: 'echo_light', region: 'belfry', x: 644, y: 630,
      title: 'Beam Over the Fog-Sea', era: 'The Night of Returning Boats',
      subtitle: 'Lighthouse Pier Memory',
      text: 'When thick valley mist swallowed the highland road, the lighthouse keeper burned her own treasured amber sunstone in the mirror-lens. The warm beam guided every lost traveler safely home.',
      insight: 'Reveals why the Belfry Beacon still answers to an awakened Well.'
    }
  };

  function buildRoundLighthouseBoundsPoly() {
    const cx = 448, cy = 286, rx = 278, ry = 114;
    const pts = [];
    const startDeg = 78;
    const endDeg = -258;
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const deg = startDeg + (endDeg - startDeg) * (i / steps);
      const rad = (deg * Math.PI) / 180;
      pts.push([Math.round(cx + Math.cos(rad) * rx), Math.round(cy + Math.sin(rad) * ry)]);
    }
    pts.push([414, 396]);
    pts.push([414, 444]);
    pts.push([482, 444]);
    pts.push([482, 396]);
    return pts;
  }

  const REGIONS = {
    village: {
      id: 'village', name: 'Larkfen Village', subtitle: 'Brookside Settlement & Market Square',
      type: 'exterior', w: 1344, h: 756,
      useExplicitColliders: true,
      defaultSurface: 'grass',
      musicTheme: 'village',
      ambientType: 'village',
      mapDesc: 'Warm thatched cottages, the central cobblestone Wishing Well plaza, Hearthstone Hall, and your Traveler’s Cottage.',
      fastTravel: { x: 672, y: 466 },
      spawn: { x: 672, y: 466 },
      bounds: { minX: 18, maxX: 1326, minY: 22, maxY: 740 },
      colliders: [
        { shape: 'rect', x: 168, y: 74, w: 284, h: 174, label: 'Traveler Cottage' },
        { shape: 'rect', x: 56, y: 205, w: 118, h: 102, label: 'West Yard Fence' },
        { shape: 'rect', x: 164, y: 316, w: 156, h: 46, label: 'South Yard Fence' },
        { shape: 'rect', x: 348, y: 310, w: 32, h: 30, label: 'Cottage Planter' },
        { shape: 'rect', x: 842, y: 58, w: 344, h: 208, label: 'Hearthstone Hall' },
        { shape: 'rect', x: 978, y: 274, w: 54, h: 28, label: 'East Bench' },
        { shape: 'rect', x: 1038, y: 270, w: 120, h: 50, label: 'Hall Woodpile & Barrels' },
        { shape: 'rect', x: 486, y: 184, w: 80, h: 62, label: 'Notice Board' },
        { shape: 'circle', x: 672, y: 368, r: 52, label: 'Wishing Well' },
        { shape: 'rect', x: 468, y: 498, w: 38, h: 32, label: 'Wheelbarrow' },
        { shape: 'rect', x: 196, y: 556, w: 192, h: 152, label: 'Market Stall' },
        { shape: 'rect', x: 824, y: 486, w: 68, h: 36, label: 'Brook Bench' },
        // REG-002 FIX: Diagonal parallel railings for West Wooden Bridge (deck 100% open SW <-> NE!)
        { shape: 'poly', pts: [[134, 456], [268, 382], [278, 398], [144, 472]], label: 'West Bridge NW Rail' },
        { shape: 'poly', pts: [[224, 518], [356, 442], [366, 458], [234, 534]], label: 'West Bridge SE Rail' },
        // South Bridge railings
        { shape: 'rect', x: 598, y: 540, w: 18, h: 146, label: 'South Bridge West Rail' },
        { shape: 'rect', x: 728, y: 540, w: 18, h: 146, label: 'South Bridge East Rail' },
        // REG-007 FIX: Brookside Dock barrel & rope posts
        { shape: 'circle', x: 1122, y: 500, r: 16, label: 'Dock Barrel' },
        // Lantern posts (exact grounded post bases)
        { shape: 'circle', x: 592, y: 232, r: 12, label: 'North Lantern Post' },
        { shape: 'circle', x: 420, y: 434, r: 12, label: 'West Lantern Post' },
        { shape: 'circle', x: 560, y: 544, r: 12, label: 'SW Lantern Post' },
        { shape: 'circle', x: 780, y: 544, r: 12, label: 'SE Lantern Post' },
        { shape: 'circle', x: 922, y: 424, r: 12, label: 'East Lantern Post' },
        // Rocks & bushes
        { shape: 'circle', x: 526, y: 666, r: 22, label: 'SW Brook Rock' },
        { shape: 'circle', x: 832, y: 668, r: 22, label: 'SE Brook Rock' },
        // Tree trunks
        { shape: 'circle', x: 58, y: 176, r: 52, label: 'NW Oak' },
        { shape: 'circle', x: 526, y: 106, r: 46, label: 'North Oak' },
        { shape: 'circle', x: 814, y: 144, r: 44, label: 'North Cherry Tree' },
        { shape: 'circle', x: 1272, y: 194, r: 56, label: 'NE Oak' },
        { shape: 'circle', x: 70, y: 674, r: 72, label: 'SW Oak' },
        { shape: 'circle', x: 1286, y: 672, r: 68, label: 'SE Oak' },
        { shape: 'circle', x: 986, y: 698, r: 46, label: 'South Cherry Tree' }
      ],
      waterZones: [
        { shape: 'poly', pts: [[0, 366], [238, 412], [442, 524], [608, 558], [744, 558], [944, 476], [1344, 444], [1344, 650], [964, 668], [744, 656], [596, 656], [362, 626], [164, 488], [0, 468]], label: 'Larkfen Brook & Pond' }
      ],
      bridges: [
        // REG-002 FIX: Exact diagonal plank deck matching West Wooden Bridge artwork
        { shape: 'poly', pts: [[132, 480], [278, 396], [356, 438], [216, 524]], label: 'West Wooden Bridge' },
        { shape: 'rect', x: 616, y: 526, w: 112, h: 168, label: 'South Wooden Bridge' }
      ],
      docks: [
        // REG-007 FIX: Tight diagonal plank deck inset inside rope railings
        { shape: 'poly', pts: [[972, 486], [1038, 448], [1148, 508], [1082, 552]], label: 'Brookside Fishing Dock' }
      ],
      elevatedZones: [],
      stairZones: [],
      cliffZones: [],
      stoneZones: [
        { shape: 'circle', x: 672, y: 392, r: 220 }
      ],
      exits: [
        { x: 1318, y: 294, r: 44, to: 'orchard', tx: 88,  ty: 388, facing: 'right', label: 'Starling Orchard →' },
        { x: 672,  y: 734, r: 44, to: 'woods',   tx: 672, ty: 88,  facing: 'down',  label: 'Whispering Woods ↓' }
      ],
      echoes: ['echo_bridge', 'echo_hay'],
      chests: [
        { id: 'ch_v1', style: 'wood', x: 122,  y: 540, item: 'river_pearl',       coins: 15, desc: 'Tucked beside the western brook stones.' },
        { id: 'ch_v2', style: 'iron', x: 1184, y: 376, item: 'copper_bell_token', coins: 20, desc: 'Hidden along the eastern orchard trail.' }
      ],
      forageables: [
        { id: 'fg_v1', x: 432, y: 294, item: 'sunberry',       label: 'Sunberry Bush' },
        { id: 'fg_v2', x: 896, y: 334, item: 'clover_blossom', label: 'Clover Patch' },
        { id: 'fg_v3', x: 156, y: 572, item: 'cedar_wood',     label: 'Fallen Cedar' }
      ],
      landmarks: [
        { id: 'well', x: 672, y: 372, r: 66, label: 'Wishing Well', action: 'Examine', type: 'well' },
        { id: 'crossing_lantern', x: 600, y: 516, r: 64, label: 'Crossing Lantern', action: 'Inspect', type: 'crossing_lantern' },
        { id: 'cottage_door', x: 368, y: 266, r: 54, label: 'Traveler’s Cottage', action: 'Enter', type: 'interior_door', to: 'home', tx: 448, ty: 372, facing: 'up' },
        { id: 'tavern_hall', x: 916, y: 274, r: 60, label: 'Hearthstone Hall & Archives', action: 'Enter', type: 'interior_door', to: 'hearthstone_hall', tx: 448, ty: 404, facing: 'up' },
        { id: 'market_stall', x: 394, y: 626, r: 68, label: 'Village Market Stall', action: 'Shop', type: 'shop', shopId: 'market' },
        { id: 'notice_board', x: 528, y: 256, r: 56, label: 'Village Notice Board', action: 'Read', type: 'notice_board' },
        { id: 'village_pier', x: 1054, y: 500, r: 68, label: 'Brookside Dock', action: 'Fish', type: 'fish' }
      ],
      animals: [
        { id: 'cat_pippin', type: 'cat', sprite: 'cat', name: 'Pippin the Ginger Cat', x: 760, y: 304, bx: 760, by: 304, r: 22, patrolRadius: 26, water: false, pettable: true },
        { id: 'duck_v1', type: 'duck', sprite: 'duck', name: 'Brook Duck', x: 472, y: 590, bx: 472, by: 590, r: 22, water: true },
        { id: 'chick_v1', type: 'chicken', sprite: 'chicken', name: 'Speckled Hen', x: 1126, y: 344, bx: 1126, by: 344, r: 22, patrolRadius: 24, water: false, pettable: true }
      ],
      lights: [
        { x: 368, y: 224, r: 95, color: 'rgba(255,204,112,0.42)', nightOnly: true },
        { x: 916, y: 230, r: 110, color: 'rgba(255,196,104,0.45)', nightOnly: true },
        { x: 672, y: 368, r: 120, color: 'rgba(255,222,128,0.50)', wellBoost: true },
        { x: 592, y: 184, r: 85, color: 'rgba(255,210,120,0.40)', always: true },
        { x: 420, y: 386, r: 85, color: 'rgba(255,210,120,0.40)', always: true },
        { x: 922, y: 376, r: 85, color: 'rgba(255,210,120,0.40)', always: true }
      ]
    },

    orchard: {
      id: 'orchard', name: 'Starling Orchard', subtitle: 'Blossom Groves & Windmill Terraces',
      type: 'exterior', w: 1344, h: 756,
      useExplicitColliders: true,
      defaultSurface: 'dirt',
      musicTheme: 'orchard',
      ambientType: 'orchard',
      mapDesc: 'Apple terraces, pink cherry blossoms, Bram’s Cider Barn & apiary, and the hilltop windmill.',
      fastTravel: { x: 508, y: 420 },
      spawn: { x: 508, y: 420 },
      bounds: { minX: 18, maxX: 1326, minY: 22, maxY: 740 },
      colliders: [
        { shape: 'rect', x: 292, y: 108, w: 108, h: 106, label: 'Starling Windmill' },
        { shape: 'rect', x: 136, y: 106, w: 140, h: 48, label: 'North Terrace Fence' },
        { shape: 'rect', x: 136, y: 214, w: 46, h: 52, label: 'Terrace West Fence' },
        { shape: 'rect', x: 400, y: 122, w: 130, h: 36, label: 'Terrace NE Fence' },
        // REG-005 FIX: Diagonal stair railings so player stays strictly on the wooden steps
        { shape: 'poly', pts: [[406, 290], [422, 282], [498, 374], [484, 386]], label: 'Windmill Stair West Rail' },
        { shape: 'poly', pts: [[474, 244], [490, 236], [568, 328], [554, 338]], label: 'Windmill Stair East Rail' },
        // REG-003 FIX: Cider Barn + East Fence + East Barrels & Apple Crates
        { shape: 'rect', x: 74, y: 438, w: 256, h: 170, label: 'Cider Barn' },
        { shape: 'rect', x: 320, y: 462, w: 112, h: 28, label: 'Barn East Fence' },
        { shape: 'rect', x: 310, y: 492, w: 92, h: 92, label: 'Barn East Barrels & Crates' },
        { shape: 'rect', x: 64, y: 564, w: 96, h: 66, label: 'Barn Porch Barrels' },
        { shape: 'rect', x: 176, y: 676, w: 132, h: 42, label: 'Barn Crates & Wheelbarrow' },
        // REG-001 FIX: Complete Apiary enclosure (fences, sunflowers, and beehives) — zero overlap!
        { shape: 'rect', x: 452, y: 602, w: 124, h: 24, label: 'Apiary South Fence' },
        { shape: 'poly', pts: [[568, 624], [642, 516], [628, 506], [556, 610]], label: 'Apiary East Fence' },
        { shape: 'poly', pts: [[496, 496], [568, 472], [640, 508], [628, 524], [566, 492], [506, 512]], label: 'Apiary North Fence & Sunflowers' },
        { shape: 'rect', x: 454, y: 554, w: 62, h: 52, label: 'Apiary Sunflower Bed' },
        { shape: 'rect', x: 520, y: 506, w: 94, h: 92, label: 'Apiary Beehives' },
        { shape: 'circle', x: 678, y: 348, r: 24, label: 'Orchard Well' },
        // Trimmed Apple Groves
        { shape: 'rect', x: 724, y: 32, w: 620, h: 256, label: 'North Apple Grove' },
        { shape: 'rect', x: 964, y: 468, w: 380, h: 286, label: 'South Apple Grove' },
        // REG-002 FIX: Bridge railings aligned cleanly outside the walking decks
        { shape: 'rect', x: 744, y: 374, w: 168, h: 14, label: 'Center Bridge North Rail' },
        { shape: 'rect', x: 744, y: 442, w: 168, h: 14, label: 'Center Bridge South Rail' },
        { shape: 'rect', x: 590, y: 632, w: 168, h: 14, label: 'South Bridge North Rail' },
        { shape: 'rect', x: 590, y: 700, w: 168, h: 14, label: 'South Bridge South Rail' },
        // REG-001 & REG-006 FIX: ALL Orchard Lantern Posts solid at their grounded bases
        { shape: 'circle', x: 438, y: 490, r: 12, label: 'Barn North Lantern Post' },
        { shape: 'circle', x: 444, y: 616, r: 12, label: 'Apiary South Lantern Post' },
        { shape: 'circle', x: 590, y: 342, r: 12, label: 'Stair Lantern Post' },
        { shape: 'circle', x: 716, y: 368, r: 12, label: 'Stream North Lantern Post' },
        { shape: 'circle', x: 716, y: 456, r: 12, label: 'Stream Mid Lantern Post' },
        { shape: 'circle', x: 936, y: 450, r: 12, label: 'East Bridge Lantern Post' },
        // Trees
        { shape: 'circle', x: 44, y: 278, r: 46, label: 'West Apple Tree' },
        { shape: 'circle', x: 44, y: 508, r: 46, label: 'SW Apple Tree' },
        { shape: 'circle', x: 562, y: 118, r: 48, label: 'North Oak' }
      ],
      waterZones: [
        { shape: 'rect', x: 0, y: 146, w: 196, h: 86, label: 'NW Brook' },
        { shape: 'poly', pts: [[568, 224], [654, 210], [826, 304], [872, 412], [848, 520], [744, 620], [742, 756], [608, 756], [604, 600], [678, 502], [750, 412], [696, 308]], label: 'Orchard Stream' }
      ],
      bridges: [
        { shape: 'rect', x: 736, y: 388, w: 184, h: 54, label: 'Center Orchard Bridge' },
        { shape: 'rect', x: 582, y: 646, w: 184, h: 54, label: 'South Orchard Bridge' }
      ],
      docks: [],
      // REG-005 FIX: Explicit Elevation Layer + Diagonal Staircase + Cliff Faces
      elevatedZones: [
        { shape: 'poly', level: 1, pts: [[148, 128], [492, 128], [526, 186], [524, 248], [462, 266], [398, 294], [276, 296], [156, 248]], label: 'Windmill Upper Terrace' }
      ],
      stairZones: [
        { shape: 'poly', pts: [[418, 286], [478, 250], [556, 336], [496, 376]], label: 'Windmill Wooden Stairs' }
      ],
      cliffZones: [
        { shape: 'poly', pts: [[134, 234], [276, 294], [408, 294], [440, 354], [250, 370], [134, 316]], label: 'Windmill South Cliff' },
        { shape: 'poly', pts: [[496, 238], [554, 200], [564, 264], [546, 302]], label: 'Windmill East Cliff' }
      ],
      exits: [
        { x: 26,  y: 388, r: 44, to: 'village', tx: 1248, ty: 294, facing: 'left', label: '← Larkfen Village' },
        { x: 534, y: 726, r: 44, to: 'belfry',  tx: 672,  ty: 88,  facing: 'down', label: 'Belfry Ridge ↓' }
      ],
      echoes: ['echo_windmill', 'echo_gate'],
      chests: [
        { id: 'ch_o1', style: 'wood',   x: 258,  y: 236, item: 'old_cider_recipe', coins: 20, desc: 'Nestled on the windmill terrace.' },
        { id: 'ch_o2', style: 'ornate', x: 1094, y: 396, item: 'honeycomb_charm',  coins: 25, desc: 'Resting beside the sunlit blossom fence.' }
      ],
      forageables: [
        { id: 'fg_o1', x: 626, y: 416, item: 'honeycrisp',  label: 'Honeycrisp Basket' },
        { id: 'fg_o2', x: 966, y: 392, item: 'cherry_leaf', label: 'Cherry Blossom Bough' },
        { id: 'fg_o3', x: 472, y: 476, item: 'wild_honey',  label: 'Meadow Beehive' }
      ],
      landmarks: [
        { id: 'cider_barn_door', x: 264, y: 616, r: 60, label: 'Bram’s Cider Barn', action: 'Enter', type: 'interior_door', to: 'cider_barn', tx: 448, ty: 404, facing: 'up' },
        { id: 'orchard_fish', x: 732, y: 414, r: 64, label: 'Orchard Stream', action: 'Fish', type: 'fish' },
        { id: 'apiary_stall', x: 358, y: 604, r: 66, label: 'Bram’s Apiary & Cider Stand', action: 'Shop', type: 'shop', shopId: 'orchard_shop' },
        { id: 'windmill', x: 374, y: 230, r: 64, label: 'Starling Windmill', action: 'Examine', type: 'lore', text: 'The great wooden sails creak steadily in the highland breeze. Carved into the oak brake-post: “Elias tuned this lantern-vane in the Year of Silver Rain.”' },
        { id: 'disc_windmill_log', x: 252, y: 236, r: 56, label: 'Weathered Windmill Letter', action: 'Read', type: 'lore', text: 'Carved beside the windmill ledger: “When Elias passed through Starling Orchard, he left a margin note inside Bram’s Cider Barn.”' }
      ],
      animals: [
        { id: 'cow_o1', type: 'cow', sprite: 'cow', name: 'Clover the Dairy Cow', x: 364, y: 668, bx: 364, by: 668, r: 22, patrolRadius: 28, water: false, pettable: true },
        // REG-003 FIX: Moved off barn fence/lantern post onto open sunny orchard path!
        { id: 'chick_o1', type: 'chicken', sprite: 'chicken', name: 'Orchard Hen', x: 382, y: 432, bx: 382, by: 432, r: 22, patrolRadius: 22, water: false, pettable: true }
      ],
      lights: [
        { x: 360, y: 210, r: 105, color: 'rgba(255,212,130,0.42)', nightOnly: true },
        { x: 340, y: 540, r: 90, color: 'rgba(255,198,110,0.38)', nightOnly: true },
        { x: 716, y: 344, r: 80, color: 'rgba(255,210,120,0.38)', always: true },
        { x: 438, y: 468, r: 70, color: 'rgba(255,210,120,0.34)', always: true }
      ]
    },

    woods: {
      id: 'woods', name: 'Whispering Woods', subtitle: 'Lantern Pond, Mossy Ruins & Herbal Glade',
      type: 'exterior', w: 1344, h: 756,
      useExplicitColliders: true,
      defaultSurface: 'grass',
      musicTheme: 'woods',
      ambientType: 'woods',
      mapDesc: 'Luminous forest trails, lily-pad Lantern Pond, Tessa’s Herbalist Cottage, and the ancient Ruin Sanctuary.',
      fastTravel: { x: 672, y: 344 },
      spawn: { x: 672, y: 344 },
      bounds: { minX: 18, maxX: 1326, minY: 22, maxY: 740 },
      colliders: [
        { shape: 'rect', x: 124, y: 64, w: 320, h: 240, label: 'Herbalist Cottage' },
        { shape: 'rect', x: 112, y: 342, w: 78, h: 52, label: 'Flower Cart' },
        { shape: 'rect', x: 154, y: 306, w: 86, h: 42, label: 'Cottage Woodpile' },
        { shape: 'rect', x: 266, y: 312, w: 66, h: 36, label: 'Cottage Planter' },
        { shape: 'rect', x: 518, y: 168, w: 164, h: 146, label: 'Herb Garden' },
        { shape: 'rect', x: 512, y: 314, w: 92, h: 42, label: 'Herb Garden SE Fence' },
        { shape: 'rect', x: 896, y: 88, w: 126, h: 112, label: 'Ruin North Arch' },
        { shape: 'circle', x: 832, y: 224, r: 24, label: 'Ruin West Pillar' },
        { shape: 'rect', x: 1044, y: 128, w: 146, h: 184, label: 'Ruin East Columns' },
        { shape: 'circle', x: 1042, y: 304, r: 22, label: 'Ruin SE Pillar' },
        { shape: 'circle', x: 774, y: 404, r: 34, label: 'Golden Sapling' },
        { shape: 'circle', x: 854, y: 454, r: 34, label: 'Woodland Pine' },
        // REG-004 FIX: Lantern Pier bench, lantern post, and barrels accurately collided (dock entrance 100% open!)
        { shape: 'poly', pts: [[506, 534], [554, 504], [572, 522], [522, 554]], label: 'Pier Wooden Bench' },
        { shape: 'circle', x: 556, y: 492, r: 12, label: 'Pier Lantern Post' },
        { shape: 'rect', x: 660, y: 526, w: 84, h: 60, label: 'Pier Barrels' },
        // REG-005 FIX: Diagonal Woodland Stair railings
        { shape: 'poly', pts: [[1012, 476], [1028, 484], [972, 586], [956, 578]], label: 'Woodland Stair West Rail' },
        { shape: 'poly', pts: [[1102, 514], [1118, 522], [1052, 630], [1036, 622]], label: 'Woodland Stair East Rail' },
        // Forest trees
        { shape: 'circle', x: 58, y: 158, r: 56, label: 'NW Forest Oak' },
        { shape: 'circle', x: 530, y: 98, r: 50, label: 'North Oak' },
        { shape: 'circle', x: 840, y: 114, r: 52, label: 'Autumn Oak' },
        { shape: 'circle', x: 1266, y: 188, r: 62, label: 'NE Oak' },
        { shape: 'circle', x: 64, y: 624, r: 80, label: 'SW Pine' },
        { shape: 'circle', x: 162, y: 698, r: 26, label: 'SW Pine Trunk' },
        { shape: 'circle', x: 1274, y: 562, r: 62, label: 'SE Oak' },
        { shape: 'circle', x: 1184, y: 674, r: 26, label: 'SE Pine Trunk' }
      ],
      waterZones: [
        // REG-004 FIX: Traced pond shoreline polygon leaving the dry shore approach (576..654, 480..548) 100% dry!
        { shape: 'poly', pts: [[118, 474], [462, 474], [526, 524], [612, 558], [676, 600], [752, 636], [768, 756], [118, 756]], label: 'Lantern Pond' }
      ],
      bridges: [],
      docks: [
        // REG-004 & REG-007 FIX: Exact diagonal cedar plank deck connected seamlessly to dry shore
        { shape: 'poly', pts: [[568, 512], [648, 554], [516, 636], [448, 592]], label: 'Lantern Pier' }
      ],
      // REG-005 FIX: Explicit Elevation Layer + Diagonal Woodland Staircase + Flanking Cliffs
      elevatedZones: [
        { shape: 'poly', level: 1, pts: [[890, 290], [1344, 290], [1344, 526], [1106, 518], [1024, 484], [890, 464]], label: 'East Woodland Plateau' }
      ],
      stairZones: [
        { shape: 'poly', pts: [[1024, 484], [1106, 518], [1038, 624], [964, 586]], label: 'Woodland Stairs' }
      ],
      cliffZones: [
        { shape: 'poly', pts: [[856, 464], [984, 478], [972, 558], [856, 538]], label: 'Mid-East Cliff' },
        { shape: 'poly', pts: [[1104, 516], [1238, 526], [1238, 608], [1096, 594]], label: 'East Cliff' }
      ],
      exits: [
        { x: 672,  y: 26,  r: 44, to: 'village', tx: 672, ty: 676, facing: 'up',    label: '↑ Larkfen Village' },
        { x: 1318, y: 330, r: 44, to: 'belfry',  tx: 88,  ty: 332, facing: 'right', label: 'Belfry Ridge →' }
      ],
      echoes: ['echo_ruin', 'echo_pier'],
      chests: [
        { id: 'ch_w1', style: 'moss', x: 868,  y: 300, item: 'mossy_star_seal', coins: 30, desc: 'Half-buried near the ancient mossy masonry.' },
        { id: 'ch_w2', style: 'wood', x: 1018, y: 656, item: 'cedar_whistle',   coins: 25, desc: 'Tucked in the southeast wildflower glade.' }
      ],
      forageables: [
        { id: 'fg_w1', x: 540, y: 414, item: 'glowcap',       label: 'Glowcap Ring' },
        { id: 'fg_w2', x: 840, y: 260, item: 'mossy_fern',    label: 'Silver-Tipped Fern' },
        { id: 'fg_w3', x: 1126, y: 374, item: 'glass_shard',  label: 'Weathered Memory-Glass' },
        { id: 'fg_w4', x: 614, y: 454, item: 'moondew_petal', label: 'Moondew Blossom' }
      ],
      landmarks: [
        { id: 'herbalist_door', x: 362, y: 308, r: 60, label: 'Tessa’s Herbalist Cottage', action: 'Enter', type: 'interior_door', to: 'herbalist_cottage', tx: 448, ty: 404, facing: 'up' },
        // REG-004 FIX: Grounded on accessible front planks of Lantern Pier
        { id: 'woods_pier', x: 506, y: 596, r: 72, label: 'Lantern Pier', action: 'Fish', type: 'fish' },
        { id: 'herbal_camp', x: 432, y: 334, r: 64, label: 'Tessa’s Herbal Satchel', action: 'Shop', type: 'shop', shopId: 'herbal_shop' },
        { id: 'ruin_door', x: 966, y: 244, r: 66, label: 'Ancient Ruin Archway', action: 'Enter', type: 'interior_door', to: 'ruin_chamber', tx: 448, ty: 372, facing: 'up', requiresItem: 'mossy_star_seal', lockedText: 'A star-shaped recess is carved into the mossy arch. It looks like a matching Mossy Star Seal would unlock the sanctuary inside.' },
        { id: 'vesper_camp_notes', x: 1068, y: 358, r: 54, label: 'Dropped Velvet Field-Case', action: 'Inspect', type: 'vesper_notes', grantItem: 'vesper_field_notes', setFlag: 'vesperNotesFound' }
      ],
      animals: [
        { id: 'duck_w1', type: 'duck', sprite: 'duck', name: 'Lily Pond Duck', x: 274, y: 586, bx: 274, by: 586, r: 24, water: true }
      ],
      lights: [
        { x: 556, y: 468, r: 115, color: 'rgba(255,222,126,0.48)', always: true },
        { x: 974, y: 244, r: 110, color: 'rgba(148,224,255,0.34)', always: true }
      ]
    },

    belfry: {
      id: 'belfry', name: 'Belfry Ridge', subtitle: 'Highland Shrine, Tackle Pier & Lighthouse Point',
      type: 'exterior', w: 1344, h: 756,
      useExplicitColliders: true,
      defaultSurface: 'dirt',
      musicTheme: 'belfry',
      ambientType: 'belfry',
      mapDesc: 'Wind-swept cliffs, Finnegan’s lighthouse, the highland bell shrine, and deep coastal waters.',
      fastTravel: { x: 672, y: 444 },
      spawn: { x: 672, y: 444 },
      bounds: { minX: 18, maxX: 1326, minY: 22, maxY: 740 },
      colliders: [
        { shape: 'rect', x: 586, y: 268, w: 176, h: 132, label: 'Tackle Stall' },
        { shape: 'rect', x: 1012, y: 330, w: 238, h: 200, label: 'Belfry Lighthouse' },
        { shape: 'rect', x: 1126, y: 492, w: 136, h: 72, label: 'Lighthouse Annex & Woodpile' },
        // Stone Shrine Pedestal & 4 Stone Lanterns
        { shape: 'circle', x: 300, y: 196, r: 26, label: 'Shrine Pedestal' },
        { shape: 'circle', x: 132, y: 174, r: 14, label: 'Shrine NW Lantern' },
        { shape: 'circle', x: 296, y: 108, r: 14, label: 'Shrine N Lantern' },
        { shape: 'circle', x: 460, y: 232, r: 14, label: 'Shrine E Lantern' },
        { shape: 'circle', x: 362, y: 276, r: 14, label: 'Shrine SE Lantern' },
        { shape: 'circle', x: 178, y: 120, r: 34, label: 'Shrine West Arch' },
        { shape: 'circle', x: 408, y: 120, r: 34, label: 'Shrine East Arch' },
        // Cliffs & Terrace Walls
        { shape: 'rect', x: 260, y: 400, w: 204, h: 96, label: 'Cove Cliff' },
        { shape: 'rect', x: 954, y: 36, w: 376, h: 52, label: 'North Terrace Wall' },
        { shape: 'rect', x: 1260, y: 102, w: 72, h: 150, label: 'East Terrace Wall' },
        // REG-005 FIX: Diagonal Terrace Stair railings
        { shape: 'poly', pts: [[934, 236], [950, 240], [914, 316], [900, 312]], label: 'Lower Stair West Rail' },
        { shape: 'poly', pts: [[1012, 256], [1028, 262], [990, 340], [974, 334]], label: 'Lower Stair East Rail' },
        { shape: 'poly', pts: [[1084, 148], [1100, 152], [1064, 226], [1050, 220]], label: 'Upper Stair West Rail' },
        { shape: 'poly', pts: [[1162, 170], [1178, 176], [1140, 250], [1124, 244]], label: 'Upper Stair East Rail' },
        // REG-006 & REG-007 FIX: Pier fences, cargo crates/barrels, and grounded lantern posts
        { shape: 'rect', x: 586, y: 468, w: 140, h: 32, label: 'Pier West Fence' },
        { shape: 'poly', pts: [[834, 496], [924, 516], [1012, 578], [1000, 594], [912, 534], [830, 516]], label: 'Pier East Fence' },
        { shape: 'circle', x: 736, y: 492, r: 12, label: 'Pier West Lantern Post' },
        { shape: 'circle', x: 830, y: 504, r: 12, label: 'Pier East Lantern Post' },
        { shape: 'rect', x: 668, y: 516, w: 50, h: 48, label: 'Pier Barrel & Crate' },
        { shape: 'rect', x: 552, y: 610, w: 58, h: 44, label: 'Pier Cargo Crates' },
        // Trees & coastal rocks
        { shape: 'circle', x: 46, y: 168, r: 50, label: 'NW Tree' },
        { shape: 'circle', x: 512, y: 96, r: 46, label: 'North Tree' },
        { shape: 'circle', x: 812, y: 122, r: 46, label: 'NE Tree' },
        { shape: 'circle', x: 1304, y: 436, r: 52, label: 'East Cliff Tree' },
        { shape: 'circle', x: 72, y: 688, r: 58, label: 'SW Coastal Pine & Rock' }
      ],
      waterZones: [
        { shape: 'rect', x: 0, y: 422, w: 256, h: 196, label: 'Waterfall Cove' },
        { shape: 'rect', x: 160, y: 584, w: 1184, h: 172, label: 'Southern Sea' }
      ],
      bridges: [
        { shape: 'poly', pts: [[236, 616], [412, 608], [412, 664], [236, 672]], label: 'Cove Stepping Stones' }
      ],
      docks: [
        // REG-007 FIX: Tight diagonal plank deck strictly inside rope railings — zero water walk!
        { shape: 'poly', pts: [[736, 496], [802, 522], [634, 694], [552, 656]], label: 'Belfry Deep Pier' }
      ],
      // REG-005 FIX: Two-tier East Terrace Elevations + Diagonal Staircases + Cliff Faces
      elevatedZones: [
        { shape: 'poly', level: 1, pts: [[842, 152], [1096, 152], [1166, 204], [1282, 248], [1282, 310], [998, 294], [836, 236]], label: 'East Mid Terrace' },
        { shape: 'poly', level: 2, pts: [[1088, 84], [1310, 84], [1310, 198], [1166, 186], [1088, 156]], label: 'East Upper Terrace' }
      ],
      stairZones: [
        { shape: 'poly', pts: [[946, 240], [1016, 260], [978, 336], [908, 314]], label: 'Lower Terrace Stairs' },
        { shape: 'poly', pts: [[1096, 152], [1166, 174], [1128, 246], [1058, 224]], label: 'Upper Terrace Stairs' }
      ],
      cliffZones: [
        { shape: 'poly', pts: [[818, 196], [858, 196], [866, 292], [818, 286]], label: 'Mid Terrace West Cliff' },
        { shape: 'poly', pts: [[1026, 292], [1298, 306], [1298, 366], [1026, 344]], label: 'East Terrace Cliff' },
        { shape: 'poly', pts: [[952, 92], [1090, 148], [1078, 182], [936, 130]], label: 'Upper Stone Retaining Wall' },
        { shape: 'poly', pts: [[1168, 176], [1314, 196], [1314, 248], [1160, 226]], label: 'East Upper Stone Wall' }
      ],
      stoneZones: [
        { shape: 'circle', x: 294, y: 200, r: 160 }
      ],
      exits: [
        { x: 672, y: 26,  r: 44, to: 'orchard', tx: 534,  ty: 662, facing: 'up',   label: '↑ Starling Orchard' },
        { x: 26,  y: 332, r: 44, to: 'woods',   tx: 1248, ty: 330, facing: 'left', label: '← Whispering Woods' }
      ],
      echoes: ['echo_shrine', 'echo_light'],
      chests: [
        { id: 'ch_b1', style: 'ornate', x: 294,  y: 256, item: 'amber_sunstone',    coins: 35, desc: 'Warm to the touch inside the stone Shrine Circle.' },
        { id: 'ch_b2', style: 'iron',   x: 1170, y: 148, item: 'brass_lantern_key', coins: 40, desc: 'Gleaming on the upper east garden terrace.' }
      ],
      forageables: [
        { id: 'fg_b1', x: 456, y: 294, item: 'ridge_lavender', label: 'Ridge Lavender' },
        { id: 'fg_b2', x: 472, y: 544, item: 'seamist_mint',   label: 'Seamist Mint' },
        { id: 'fg_b3', x: 966, y: 416, item: 'glass_shard',    label: 'Prism Shard' }
      ],
      landmarks: [
        { id: 'belfry_fish', x: 656, y: 618, r: 68, label: 'Belfry Deep Pier', action: 'Fish', type: 'fish' },
        { id: 'tackle_box', x: 674, y: 414, r: 64, label: 'Finnegan’s Tackle Table', action: 'Shop', type: 'shop', shopId: 'tackle_shop' },
        { id: 'hidden_key_clues', x: 396, y: 250, r: 58, label: 'Chime-Stone Marker', action: 'Inspect', type: 'puzzle', puzzleId: 'hidden_key_trail' },
        { id: 'disc_elias_ridge', x: 980, y: 224, r: 52, label: 'Brass-Pinned Ridge Letter', action: 'Read', type: 'lore', text: 'A salt-worn note pinned beneath a brass brad: “The Chime-Stone riddle points east toward the morning sun. Finnegan’s Star-Chart desk holds my oldest tide map. — E.”' },
        { id: 'lighthouse_door', x: 1054, y: 544, r: 60, label: 'Belfry Lighthouse Study', action: 'Enter', type: 'interior_door', to: 'lighthouse_room', tx: 448, ty: 372, facing: 'up', requiresItem: 'brass_lantern_key', lockedText: 'The heavy oak lighthouse door is bolted with a brass lantern lock. Follow Finnegan’s Chime-Stone clue or find his spare Brass Lantern Key on the upper terrace.' }
      ],
      animals: [
        { id: 'duck_b1', type: 'duck', sprite: 'duck', name: 'Harbor Gull-Duck', x: 448, y: 656, bx: 448, by: 656, r: 22, water: true }
      ],
      lights: [
        { x: 1054, y: 360, r: 160, color: 'rgba(255,226,138,0.52)', always: true },
        { x: 300, y: 196, r: 95, color: 'rgba(180,234,255,0.34)', nightOnly: true },
        { x: 736, y: 454, r: 75, color: 'rgba(255,212,126,0.36)', always: true },
        { x: 830, y: 468, r: 75, color: 'rgba(255,212,126,0.36)', always: true }
      ]
    },

    // ====== ALL 7 FULLY ILLUSTRATED ENTERABLE INTERIORS (896x504 Hand-Painted RPG Maps) ======
    hearthstone_hall: {
      id: 'hearthstone_hall', name: 'Hearthstone Hall & Archives', subtitle: 'Larkfen’s Gathering Hall & Valley Library',
      type: 'interior', illustratedInterior: true, useExplicitColliders: true,
      w: 896, h: 504,
      musicTheme: 'village',
      ambientType: 'interior',
      defaultSurface: 'wood',
      bounds: { minX: 74, maxX: 822, minY: 164, maxY: 454 },
      colliders: [
        { shape: 'rect', x: 334, y: 132, w: 228, h: 72, label: 'Stone Fireplace' },
        { shape: 'rect', x: 76, y: 140, w: 210, h: 86, label: 'West Archive Shelves' },
        { shape: 'rect', x: 604, y: 140, w: 216, h: 86, label: 'East Archive Shelves' },
        { shape: 'rect', x: 296, y: 206, w: 304, h: 86, label: 'Community Banquet Table' }
      ],
      exits: [
        { x: 448, y: 454, r: 44, to: 'village', tx: 916, ty: 298, facing: 'down', label: 'Exit to Larkfen Village ↓' }
      ],
      landmarks: [
        { id: 'hearth_sconces', x: 448, y: 214, r: 66, label: 'Four Brass Hearth Sconces', action: 'Inspect', type: 'puzzle', puzzleId: 'hearthstone_lanterns' },
        { id: 'hall_charter_desk', x: 708, y: 244, r: 64, label: 'Valley Charter Archive Shelf', action: 'Read', type: 'discovery', discoveryId: 'disc_elias_postcard', grantItem: 'valley_charter' },
        { id: 'hall_table_ledger', x: 448, y: 306, r: 66, label: 'Larkfen Community Guestbook', action: 'Read', type: 'lore', text: 'Dozens of travelers signed this oak-bound ledger over a century. Near the back, in familiar slanted ink: “Elias — Leaving my spare brass lantern with Mira’s ward if the fog ever thickens again. — Spring, 7 years ago.”' },
        { id: 'hall_bookshelf_w', x: 180, y: 244, r: 58, label: 'Founders’ Lantern Almanac', action: 'Read', type: 'lore', text: '“Three sconces keep the hall warm in the order a day unfolds: First the Dawn Amber road, then the Dusk Rose table, and last the Starlight Blue watch.”' }
      ],
      lights: [
        { x: 448, y: 176, r: 220, color: 'rgba(255,196,104,0.48)', always: true },
        { x: 214, y: 220, r: 120, color: 'rgba(255,214,132,0.34)', always: true },
        { x: 684, y: 220, r: 120, color: 'rgba(255,214,132,0.34)', always: true }
      ]
    },

    cider_barn: {
      id: 'cider_barn', name: 'Bram’s Cider Barn', subtitle: 'Heirloom Press & Family Ledger Loft',
      type: 'interior', illustratedInterior: true, useExplicitColliders: true,
      w: 896, h: 504,
      musicTheme: 'orchard',
      ambientType: 'interior',
      defaultSurface: 'wood',
      bounds: { minX: 74, maxX: 822, minY: 162, maxY: 454 },
      colliders: [
        { shape: 'rect', x: 348, y: 172, w: 200, h: 124, label: 'Heirloom Cider Press' },
        { shape: 'rect', x: 76, y: 150, w: 184, h: 118, label: 'North Cider Barrels' },
        { shape: 'rect', x: 644, y: 154, w: 174, h: 100, label: 'Apple Crates' },
        { shape: 'rect', x: 752, y: 248, w: 86, h: 120, label: 'Orchard Ledger Desk' },
        { shape: 'rect', x: 56, y: 266, w: 196, h: 162, label: 'Cider Barrels & Wheelbarrow' }
      ],
      exits: [
        { x: 448, y: 454, r: 44, to: 'orchard', tx: 264, ty: 636, facing: 'down', label: 'Exit to Starling Orchard ↓' }
      ],
      landmarks: [
        { id: 'cider_press', x: 448, y: 312, r: 68, label: 'Heirloom Wooden Cider Press', action: 'Inspect', type: 'cider_press' },
        { id: 'barn_ledger_desk', x: 736, y: 316, r: 66, label: 'Starling Orchard Boundary Ledger', action: 'Read', type: 'discovery', discoveryId: 'disc_millwright_note' },
        { id: 'barn_barrels', x: 274, y: 278, r: 58, label: 'Spiced Autumn Casks', action: 'Examine', type: 'lore', text: 'Rows of oak casks smell of honeycrisp apples, clove, and warm cedar. One dusty cask is chalk-marked: “Reserved for Elias’s return.”' }
      ],
      lights: [
        { x: 448, y: 214, r: 210, color: 'rgba(255,214,132,0.44)', always: true }
      ]
    },

    herbalist_cottage: {
      id: 'herbalist_cottage', name: 'Tessa’s Herbalist Cottage', subtitle: 'Botanical Apothecary & Ruin Study',
      type: 'interior', illustratedInterior: true, useExplicitColliders: true,
      w: 896, h: 504,
      musicTheme: 'woods',
      ambientType: 'interior',
      defaultSurface: 'wood',
      bounds: { minX: 74, maxX: 822, minY: 164, maxY: 454 },
      colliders: [
        { shape: 'rect', x: 316, y: 154, w: 256, h: 98, label: 'Alchemy Workbench' },
        { shape: 'rect', x: 76, y: 148, w: 176, h: 108, label: 'Herb Drying Racks' },
        { shape: 'rect', x: 646, y: 154, w: 172, h: 102, label: 'Botanical Bookshelves' },
        { shape: 'rect', x: 668, y: 256, w: 168, h: 164, label: 'Botanical Writing Desk' },
        { shape: 'rect', x: 64, y: 386, w: 224, h: 68, label: 'Glowing Mushroom Planters' },
        { shape: 'rect', x: 64, y: 326, w: 54, h: 64, label: 'West Mushroom Box' }
      ],
      exits: [
        { x: 448, y: 454, r: 44, to: 'woods', tx: 362, ty: 336, facing: 'down', label: 'Exit to Whispering Woods ↓' }
      ],
      landmarks: [
        { id: 'herbal_workbench', x: 448, y: 270, r: 66, label: 'Apothecary Brewing Bench', action: 'Craft', type: 'craft' },
        { id: 'tessa_ruin_desk', x: 652, y: 336, r: 66, label: 'Tessa’s Pressed Star-Moss & Field Notes', action: 'Read', type: 'discovery', discoveryId: 'disc_pressed_starmoss' },
        { id: 'herbal_shelves', x: 248, y: 278, r: 62, label: 'Tessa’s Apothecary Counter', action: 'Shop', type: 'shop', shopId: 'herbal_shop' }
      ],
      lights: [
        { x: 448, y: 204, r: 190, color: 'rgba(156,238,214,0.38)', always: true },
        { x: 690, y: 214, r: 130, color: 'rgba(255,214,132,0.38)', always: true }
      ]
    },

    ruin_vault: {
      id: 'ruin_vault', name: 'Sunken Memory Vault', subtitle: 'Inner Chamber of the Forgotten Promise',
      type: 'interior', illustratedInterior: true, useExplicitColliders: true,
      w: 896, h: 504,
      musicTheme: 'ruins',
      ambientType: 'ruins',
      defaultSurface: 'stone',
      bounds: { minX: 74, maxX: 822, minY: 164, maxY: 454 },
      colliders: [
        { shape: 'rect', x: 354, y: 158, w: 188, h: 108, label: 'Promise Altar' },
        { shape: 'rect', x: 104, y: 166, w: 96, h: 66, label: 'West Memory Stele' },
        { shape: 'rect', x: 696, y: 166, w: 96, h: 66, label: 'East Memory Stele' }
      ],
      exits: [
        { x: 448, y: 454, r: 44, to: 'ruin_chamber', tx: 448, ty: 218, facing: 'down', label: 'Return to Ruin Sanctuary ↓' }
      ],
      landmarks: [
        { id: 'vault_promise_altar', x: 448, y: 288, r: 72, label: 'Altar of the Forgotten Promise', action: 'Commune', type: 'vault_altar' },
        { id: 'vault_stele_w', x: 176, y: 248, r: 64, label: 'Torn Cindervale Sketch & Stele', action: 'Read', type: 'discovery', discoveryId: 'disc_cindervale_sketch' },
        { id: 'vault_stele_e', x: 720, y: 248, r: 64, label: 'Stele of Elias’s Oath', action: 'Read', type: 'lore', text: 'Freshly etched beneath ancient runes: “I crossed the Fog-Sea to trace why Cindervale went dark. If my compass returns to Larkfen before I do, tell my child: keep the Well open, never caged. — Elias.”' }
      ],
      lights: [
        { x: 448, y: 216, r: 230, color: 'rgba(130,236,245,0.48)', always: true },
        { x: 448, y: 200, r: 130, color: 'rgba(255,216,130,0.40)', always: true }
      ]
    },

    home: {
      id: 'home', name: 'Traveler’s Cottage', subtitle: 'Your Cozy Valley Home',
      type: 'interior', illustratedInterior: true, useExplicitColliders: true,
      w: 896, h: 504,
      musicTheme: 'village',
      ambientType: 'interior',
      defaultSurface: 'wood',
      bounds: { minX: 158, maxX: 742, minY: 186, maxY: 438 },
      colliders: [
        { shape: 'rect', x: 194, y: 170, w: 96, h: 98, label: 'Quilted Bed' },
        { shape: 'rect', x: 296, y: 170, w: 46, h: 46, label: 'Nightstand' },
        { shape: 'rect', x: 344, y: 168, w: 104, h: 56, label: 'Stone Cooking Hearth' },
        { shape: 'rect', x: 472, y: 170, w: 106, h: 52, label: 'Crafting Workbench' },
        { shape: 'rect', x: 594, y: 168, w: 86, h: 48, label: 'Keepsake Display Shelf' },
        { shape: 'rect', x: 154, y: 274, w: 72, h: 106, label: 'Indoor Herb Planters' },
        { shape: 'rect', x: 678, y: 296, w: 66, h: 84, label: 'Travel Chest & Tackle' },
        { shape: 'rect', x: 148, y: 384, w: 256, h: 58, label: 'South-West Cottage Wall' },
        { shape: 'rect', x: 492, y: 384, w: 256, h: 58, label: 'South-East Cottage Wall' }
      ],
      exits: [
        { x: 448, y: 428, r: 38, to: 'village', tx: 368, ty: 288, facing: 'down', label: 'Exit to Larkfen Village ↓' }
      ],
      landmarks: [
        { id: 'home_bed', x: 258, y: 282, r: 62, label: 'Quilted Bed (Rest to Morning)', action: 'Rest', type: 'bed' },
        { id: 'home_hearth', x: 456, y: 236, r: 74, label: 'Cooking Hearth & Workbench', action: 'Craft', type: 'craft' },
        { id: 'home_garden', x: 242, y: 336, r: 64, label: 'Indoor Herb Planters', action: 'Tend', type: 'garden' },
        { id: 'home_keepsakes', x: 636, y: 236, r: 64, label: 'Keepsake Display Shelf', action: 'Examine', type: 'keepsake_shelf' },
        { id: 'home_trophy', x: 668, y: 326, r: 66, label: 'Angler’s Trophy Wall', action: 'Examine', type: 'trophy_wall' }
      ],
      lights: [
        { x: 396, y: 186, r: 210, color: 'rgba(255,196,104,0.48)', always: true },
        { x: 634, y: 156, r: 120, color: 'rgba(255,222,128,0.34)', always: true }
      ]
    },

    ruin_chamber: {
      id: 'ruin_chamber', name: 'Ancient Ruin Sanctuary', subtitle: 'Hall of the Glass-Weavers',
      type: 'interior', illustratedInterior: true, useExplicitColliders: true,
      w: 896, h: 504,
      musicTheme: 'ruins',
      ambientType: 'ruins',
      defaultSurface: 'stone',
      bounds: { minX: 162, maxX: 742, minY: 196, maxY: 438 },
      colliders: [
        { shape: 'rect', x: 412, y: 230, w: 72, h: 68, label: 'Starlight Prism Pedestal' },
        { shape: 'rect', x: 150, y: 190, w: 56, h: 126, label: 'Glass-Weaver Inscription Stele' },
        { shape: 'rect', x: 694, y: 190, w: 56, h: 126, label: 'Great Fish Mural Wall' },
        { shape: 'rect', x: 706, y: 332, w: 54, h: 54, label: 'Ancient Amphorae' },
        { shape: 'rect', x: 148, y: 382, w: 256, h: 60, label: 'South-West Ruin Wall' },
        { shape: 'rect', x: 492, y: 382, w: 256, h: 60, label: 'South-East Ruin Wall' }
      ],
      exits: [
        { x: 448, y: 428, r: 38, to: 'woods', tx: 952, ty: 294, facing: 'down', label: 'Exit to Whispering Woods ↓' }
      ],
      landmarks: [
        { id: 'ruin_pedestal', x: 448, y: 314, r: 68, label: 'Starlight Prism Pedestal', action: 'Align', type: 'puzzle', puzzleId: 'ruin_prism' },
        { id: 'ruin_mural_w', x: 224, y: 266, r: 66, label: 'Glass-Weaver Inscription Tablet', action: 'Decode', type: 'puzzle', puzzleId: 'ruin_inscription' },
        { id: 'ruin_mural_e', x: 676, y: 266, r: 66, label: 'Mural of the Great Fish', action: 'Read', type: 'lore', text: 'A gilded carving shows a colossal Lantern Leviathan swimming beneath Whispering Woods whenever dusk or rain touches the lily pads.' },
        { id: 'ruin_vault_door', x: 448, y: 206, r: 58, label: 'Sunken Memory Vault', action: 'Enter', type: 'interior_door', to: 'ruin_vault', tx: 448, ty: 404, facing: 'up', requiresFlag: 'ruinVaultOpen', lockedText: 'A shimmering stone seal bars the inner vault. Decode the West Tablet and align the Starlight Prism Pedestal to unseal the Sunken Memory Vault.' }
      ],
      lights: [
        { x: 448, y: 220, r: 220, color: 'rgba(130,236,245,0.46)', always: true },
        { x: 304, y: 120, r: 100, color: 'rgba(255,212,130,0.34)', always: true },
        { x: 594, y: 120, r: 100, color: 'rgba(255,212,130,0.34)', always: true }
      ]
    },

    lighthouse_room: {
      id: 'lighthouse_room', name: 'Belfry Lantern Study', subtitle: 'Finnegan’s Star-Chart Chamber',
      type: 'interior', illustratedInterior: true, useExplicitColliders: true,
      w: 896, h: 504,
      musicTheme: 'belfry',
      ambientType: 'interior',
      defaultSurface: 'wood',
      bounds: { minX: 164, maxX: 736, minY: 164, maxY: 444 },
      boundsPoly: buildRoundLighthouseBoundsPoly(),
      colliders: [
        { shape: 'rect', x: 256, y: 166, w: 108, h: 90, label: 'Spiral Staircase Base' },
        { shape: 'rect', x: 392, y: 174, w: 112, h: 90, label: 'Fresnel Mirror-Lens Pedestal' },
        { shape: 'rect', x: 176, y: 234, w: 118, h: 106, label: 'Navigation Desk & Stool' },
        { shape: 'rect', x: 552, y: 168, w: 94, h: 66, label: 'Keeper Bookshelf' },
        { shape: 'rect', x: 616, y: 204, w: 90, h: 80, label: 'Logbook Table' },
        { shape: 'rect', x: 664, y: 266, w: 66, h: 60, label: 'East Sea Chest' },
        { shape: 'rect', x: 622, y: 326, w: 72, h: 50, label: 'South-East Sea Chest' }
      ],
      exits: [
        { x: 448, y: 428, r: 38, to: 'belfry', tx: 1054, ty: 572, facing: 'down', label: 'Exit to Belfry Ridge ↓' }
      ],
      landmarks: [
        { id: 'lh_lens', x: 448, y: 282, r: 64, label: 'Belfry Mirror-Lens', action: 'Examine', type: 'lighthouse_lens' },
        { id: 'lh_desk', x: 306, y: 294, r: 62, label: 'Finnegan’s First Tide Chart', action: 'Read', type: 'discovery', discoveryId: 'disc_tide_chart' },
        { id: 'lh_log', x: 604, y: 276, r: 64, label: 'Keeper’s Angler Log', action: 'Read', type: 'lore', text: '“Caught a Starlight Sturgeon at midnight during spring drizzle off Belfry Deep Pier. And on Lantern Pond, the Leviathan rises only for those who respect the dusk.”' }
      ],
      lights: [
        { x: 448, y: 156, r: 240, color: 'rgba(255,222,126,0.52)', always: true },
        { x: 238, y: 224, r: 100, color: 'rgba(255,204,116,0.34)', always: true }
      ]
    },

    art_demo: {
      id: 'art_demo', name: 'Village Square Showcase', subtitle: 'Original Approved Concept Plaza',
      type: 'exterior', w: 1344, h: 756,
      useExplicitColliders: true,
      defaultSurface: 'stone',
      musicTheme: 'village',
      ambientType: 'village',
      mapDesc: 'The original approved Village Square art-direction concept plaza.',
      fastTravel: { x: 672, y: 540 },
      spawn: { x: 672, y: 540 },
      bounds: { minX: 24, maxX: 1320, minY: 28, maxY: 732 },
      colliders: [
        { shape: 'rect', x: 84, y: 138, w: 300, h: 170, label: 'North-West Cottage' },
        { shape: 'rect', x: 486, y: 202, w: 72, h: 66, label: 'Notice Board' },
        { shape: 'rect', x: 892, y: 102, w: 358, h: 210, label: 'Hearthstone Hall' },
        { shape: 'circle', x: 672, y: 386, r: 62, label: 'Wishing Well' },
        { shape: 'circle', x: 672, y: 274, r: 12, label: 'North Lantern Post' },
        { shape: 'circle', x: 470, y: 404, r: 12, label: 'West Lantern Post' },
        { shape: 'circle', x: 868, y: 404, r: 12, label: 'East Lantern Post' },
        { shape: 'rect', x: 204, y: 552, w: 174, h: 112, label: 'Market Stall' },
        { shape: 'rect', x: 1038, y: 492, w: 112, h: 120, label: 'East Gazebo' },
        { shape: 'circle', x: 46, y: 120, r: 44, label: 'NW Oak' },
        { shape: 'circle', x: 1280, y: 132, r: 48, label: 'NE Oak' },
        { shape: 'circle', x: 64, y: 664, r: 54, label: 'SW Oak' },
        { shape: 'circle', x: 1268, y: 658, r: 56, label: 'SE Oak' }
      ],
      waterZones: [
        { shape: 'rect', x: 88, y: 424, w: 116, h: 108, label: 'West Stream' },
        { shape: 'rect', x: 0, y: 492, w: 158, h: 136, label: 'SW Stream' },
        { shape: 'rect', x: 750, y: 556, w: 288, h: 196, label: 'SE Pond' },
        { shape: 'rect', x: 966, y: 460, w: 238, h: 296, label: 'East Pond' }
      ],
      bridges: [
        { shape: 'rect', x: 564, y: 590, w: 190, h: 146, label: 'South Stone Bridge' }
      ],
      docks: [],
      stoneZones: [{ shape: 'circle', x: 672, y: 416, r: 240 }],
      exits: [
        { x: 672, y: 734, r: 44, to: 'village', tx: 672, ty: 466, facing: 'up', label: 'Return to Larkfen Village ↓' }
      ],
      echoes: [], chests: [], forageables: [],
      landmarks: [
        { id: 'demo_well', x: 672, y: 386, r: 80, label: 'Art Direction Showcase Well', action: 'Examine', type: 'lore', text: 'Original concept square that established Larkfen’s modern hand-painted indie RPG art direction.' }
      ],
      animals: [],
      lights: [
        { x: 672, y: 386, r: 140, color: 'rgba(255,222,128,0.48)', always: true }
      ]
    }
  };

  window.LARKFEN_WORLD = { SEASONS, ECHO_MEMORIES, REGIONS };
})();
