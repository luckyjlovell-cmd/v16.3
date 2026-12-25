// Lanterns of Larkfen v16.3 — Authoritative Reusable World Object Templates
// Single source of truth for visual dimensions, ground-contact anchors, physical footprints, shadows & animations.
(function () {
  const OBJECT_TEMPLATES = {
    well: {
      id: 'well',
      name: 'Stone Wishing Well',
      category: 'structure',
      assetKey: 'v16_prop_well',
      w: 138,
      h: 184,
      anchorX: 0.5,
      anchorY: 0.89, // Ground-contact center of stone foundation
      footprint: { shape: 'circle', ox: 0, oy: -18, r: 44 },
      shadow: { rx: 56, ry: 22, oy: -2, opacity: 0.28 },
      occludes: true,
      light: { ox: 0, oy: -54, r: 120, color: 'rgba(255,222,128,0.34)', flicker: true },
      interact: { id: 'v16_well', r: 86, label: 'Wishing Well', action: 'Examine', type: 'well' }
    },
    lamppost: {
      id: 'lamppost',
      name: 'Village Lamppost',
      category: 'outdoor',
      assetKey: 'v16_prop_lamppost',
      w: 32,
      h: 148,
      anchorX: 0.5,
      anchorY: 0.94, // Bottom stone-and-iron base
      footprint: { shape: 'circle', ox: 0, oy: -4, r: 10 }, // Blocks ONLY its base, never its 148px height!
      shadow: { rx: 16, ry: 7, oy: 0, opacity: 0.30 },
      occludes: true,
      light: { ox: 0, oy: -118, r: 105, color: 'rgba(255,212,122,0.42)', flicker: true }
    },
    bench: {
      id: 'bench',
      name: 'Wooden Plaza Bench',
      category: 'outdoor',
      assetKey: 'v16_prop_bench',
      w: 78,
      h: 76,
      anchorX: 0.5,
      anchorY: 0.86,
      footprint: { shape: 'rect', ox: -32, oy: -18, w: 64, h: 22 },
      shadow: { rx: 38, ry: 12, oy: 2, opacity: 0.26 },
      occludes: true,
      interact: { id: 'v16_bench', r: 62, label: 'Plaza Bench', action: 'Rest', type: 'lore', text: 'Warm cedar planks overlook the cobblestone square. You can hear the brook murmuring just beyond the south path.' }
    },
    fence_h: {
      id: 'fence_h',
      name: 'Picket Fence Segment',
      category: 'infrastructure',
      assetKey: 'v16_prop_fence_h',
      w: 116,
      h: 58,
      anchorX: 0.5,
      anchorY: 0.88,
      footprint: { shape: 'rect', ox: -54, oy: -12, w: 108, h: 14 },
      shadow: { rx: 56, ry: 7, oy: 2, opacity: 0.22 },
      occludes: true
    },
    cherry_tree: {
      id: 'cherry_tree',
      name: 'Cherry Blossom Tree',
      category: 'vegetation',
      assetKey: 'v16_prop_cherry_tree',
      w: 213,
      h: 210,
      anchorX: 0.5,
      anchorY: 0.90, // Trunk root base
      footprint: { shape: 'circle', ox: 0, oy: -8, r: 18 }, // Blocks ONLY the trunk, never the 213px canopy!
      shadow: { rx: 72, ry: 26, oy: -4, opacity: 0.24 },
      occludes: true,
      anim: { type: 'sway', amp: 1.6, speed: 1.3 }
    },
    bush_flowers: {
      id: 'bush_flowers',
      name: 'Wildflower Bush',
      category: 'vegetation',
      assetKey: 'v16_prop_bush_flowers',
      w: 75,
      h: 64,
      anchorX: 0.5,
      anchorY: 0.86,
      footprint: { shape: 'circle', ox: 0, oy: -8, r: 22 },
      shadow: { rx: 32, ry: 12, oy: 0, opacity: 0.24 },
      occludes: true,
      anim: { type: 'sway', amp: 0.9, speed: 1.8 }
    }
  };

  // Convert an object instance + its template into an authoritative physics collider
  function getObjectCollider(obj) {
    const tpl = OBJECT_TEMPLATES[obj.templateId];
    if (!tpl || !tpl.footprint) return null;
    const fp = tpl.footprint;
    if (fp.shape === 'circle') {
      return {
        shape: 'circle',
        x: obj.x + (fp.ox || 0),
        y: obj.y + (fp.oy || 0),
        r: fp.r,
        label: obj.label || tpl.name,
        objectId: obj.id
      };
    }
    return {
      shape: 'rect',
      x: obj.x + (fp.ox || 0),
      y: obj.y + (fp.oy || 0),
      w: fp.w,
      h: fp.h,
      label: obj.label || tpl.name,
      objectId: obj.id
    };
  }

  window.LARKFEN_V16_TEMPLATES = {
    OBJECT_TEMPLATES,
    getObjectCollider
  };
})();
