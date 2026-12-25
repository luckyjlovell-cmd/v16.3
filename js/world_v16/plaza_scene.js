// Lanterns of Larkfen v16.3 — Wishing Well Plaza Prototype Scene Definition
// Built strictly from clean object-free terrain + independent transparent object instances.
(function () {
  function createInitialPlazaObjects() {
    return [
      // Central Stone Wishing Well
      { id: 'obj_well_center', templateId: 'well', x: 672, y: 404, label: 'Wishing Well' },

      // 4 Independent Wrought-Iron Lampposts surrounding the cobblestone plaza
      { id: 'obj_lamp_nw', templateId: 'lamppost', x: 504, y: 288, label: 'NW Plaza Lamppost' },
      { id: 'obj_lamp_ne', templateId: 'lamppost', x: 840, y: 288, label: 'NE Plaza Lamppost' },
      { id: 'obj_lamp_sw', templateId: 'lamppost', x: 504, y: 508, label: 'SW Plaza Lamppost' },
      { id: 'obj_lamp_se', templateId: 'lamppost', x: 840, y: 508, label: 'SE Plaza Lamppost' },

      // 2 Independent Wooden Benches
      { id: 'obj_bench_w', templateId: 'bench', x: 382, y: 486, label: 'West Plaza Bench' },
      { id: 'obj_bench_e', templateId: 'bench', x: 962, y: 486, label: 'East Plaza Bench' },

      // 4 Independent Picket Fence Segments framing the upper meadows
      { id: 'obj_fence_nw1', templateId: 'fence_h', x: 244, y: 312, label: 'NW Picket Fence' },
      { id: 'obj_fence_nw2', templateId: 'fence_h', x: 356, y: 312, label: 'NW Picket Fence 2' },
      { id: 'obj_fence_ne1', templateId: 'fence_h', x: 988, y: 312, label: 'NE Picket Fence' },
      { id: 'obj_fence_ne2', templateId: 'fence_h', x: 1100, y: 312, label: 'NE Picket Fence 2' },

      // 4 Independent Cherry Blossom Trees (trunk-only collision, full canopy occlusion!)
      { id: 'obj_tree_nw', templateId: 'cherry_tree', x: 266, y: 246, label: 'NW Cherry Tree' },
      { id: 'obj_tree_ne', templateId: 'cherry_tree', x: 1080, y: 244, label: 'NE Cherry Tree' },
      { id: 'obj_tree_sw', templateId: 'cherry_tree', x: 224, y: 586, label: 'SW Cherry Tree' },
      { id: 'obj_tree_se', templateId: 'cherry_tree', x: 1126, y: 584, label: 'SE Cherry Tree' },

      // 5 Independent Wildflower Bushes
      { id: 'obj_bush_1', templateId: 'bush_flowers', x: 434, y: 266, label: 'Wildflower Bush' },
      { id: 'obj_bush_2', templateId: 'bush_flowers', x: 912, y: 266, label: 'Wildflower Bush' },
      { id: 'obj_bush_3', templateId: 'bush_flowers', x: 324, y: 562, label: 'Wildflower Bush' },
      { id: 'obj_bush_4', templateId: 'bush_flowers', x: 1022, y: 562, label: 'Wildflower Bush' },
      { id: 'obj_bush_5', templateId: 'bush_flowers', x: 566, y: 632, label: 'Brookside Bush' }
    ];
  }

  function buildPlazaRegion() {
    return {
      id: 'v16_plaza',
      name: 'Wishing Well Plaza (v16.3 Prototype)',
      subtitle: 'Layered Terrain & Independent Objects',
      type: 'exterior',
      isV16Layered: true,
      useExplicitColliders: true,
      w: 1344,
      h: 756,
      defaultSurface: 'grass',
      musicTheme: 'village',
      ambientType: 'village',
      mapDesc: 'Reconstructed Wishing Well Plaza prototype with clean bare terrain, independent transparent objects, Y-sorted occlusion, 4-direction NPC animations, and F8 Scene Editor.',
      fastTravel: { x: 672, y: 520 },
      spawn: { x: 672, y: 520 },
      bounds: { minX: 24, maxX: 1320, minY: 28, maxY: 676 },
      objects: createInitialPlazaObjects(),
      colliders: [], // Derived dynamically from `objects` by PhysicsEngine!
      waterZones: [
        { shape: 'rect', x: 0, y: 682, w: 1344, h: 74, label: 'South Brook Water' }
      ],
      bridges: [],
      docks: [],
      stoneZones: [
        { shape: 'circle', x: 672, y: 396, r: 238 }
      ],
      dirtZones: [
        { shape: 'rect', x: 0, y: 344, w: 1344, h: 92 },
        { shape: 'rect', x: 604, y: 0, w: 136, h: 682 }
      ],
      exits: [
        { x: 672, y: 36, r: 48, to: 'village', tx: 672, ty: 466, label: '↑ Return to Larkfen Village' }
      ],
      echoes: [],
      chests: [],
      forageables: [],
      landmarks: [
        { id: 'v16_well_lm', x: 672, y: 404, r: 86, label: 'Wishing Well', action: 'Examine', type: 'well' }
      ],
      animals: [],
      lights: []
    };
  }

  window.LARKFEN_V16_PLAZA = {
    createInitialPlazaObjects,
    buildPlazaRegion
  };
})();
