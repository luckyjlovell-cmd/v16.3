// Lanterns of Larkfen v16.2 — Foreground Environmental Occlusion System
// Extracts crisp foreground slices directly from the approved illustrated maps and interleaves them
// into the Y-sorted entity render queue so characters behind lantern posts, fences, bridge railings,
// roofs, market stalls, and tree canopies are genuinely obscured in 3D depth.
(function () {
  // Each entry: { sortY, label, shape: 'rect'|'poly', x, y, w, h | pts }
  // Objects with sortY > entity.y draw OVER the entity (obscuring it); sortY <= entity.y draw UNDER.
  const FOREGROUND_OCCLUDERS = {
    village: [
      // Streetlamps (upper pole & glowing lantern head draw in front of anyone walking behind the base)
      { label: 'North Lantern', sortY: 232, shape: 'rect', x: 576, y: 120, w: 34, h: 112 },
      { label: 'West Lantern',  sortY: 434, shape: 'rect', x: 400, y: 312, w: 36, h: 122 },
      { label: 'SW Lantern',    sortY: 544, shape: 'rect', x: 542, y: 420, w: 36, h: 124 },
      { label: 'SE Lantern',    sortY: 544, shape: 'rect', x: 762, y: 420, w: 36, h: 124 },
      { label: 'East Lantern',  sortY: 424, shape: 'rect', x: 904, y: 300, w: 36, h: 124 },
      // Wishing Well wooden roof & stone rim
      { label: 'Wishing Well Roof', sortY: 366, shape: 'rect', x: 602, y: 248, w: 140, h: 118 },
      // Notice Board top frame
      { label: 'Notice Board Top', sortY: 236, shape: 'rect', x: 482, y: 162, w: 94, h: 74 },
      // Cottage roofs (when walking behind eaves)
      { label: 'Traveler Cottage Roof', sortY: 224, shape: 'rect', x: 160, y: 28, w: 298, h: 196 },
      { label: 'Hearthstone Hall Roof', sortY: 246, shape: 'rect', x: 836, y: 14, w: 362, h: 232 },
      // Market Stall red-striped awning
      { label: 'Market Stall Awning', sortY: 646, shape: 'rect', x: 204, y: 536, w: 184, h: 112 },
      // West bridge front railing (diagonal)
      { label: 'West Bridge Front Rail', sortY: 504, shape: 'poly', pts: [[212,480],[362,408],[368,452],[222,528]] },
      // South bridge front/side posts
      { label: 'South Bridge West Rail', sortY: 682, shape: 'rect', x: 582, y: 522, w: 26, h: 164 },
      { label: 'South Bridge East Rail', sortY: 682, shape: 'rect', x: 736, y: 522, w: 26, h: 164 },
      // South cherry blossom canopy & corner trees
      { label: 'South Cherry Canopy', sortY: 716, shape: 'rect', x: 878, y: 564, w: 204, h: 150 },
      { label: 'North Cherry Canopy', sortY: 166, shape: 'rect', x: 714, y: 0, w: 182, h: 164 },
      // Brookside wooden bench
      { label: 'Brook Bench', sortY: 514, shape: 'rect', x: 820, y: 478, w: 76, h: 38 }
    ],

    orchard: [
      // Lantern posts (critical for Defects 1, 3, 6!)
      { label: 'Barn Yard Lantern',   sortY: 486, shape: 'rect', x: 422, y: 400, w: 34, h: 88 },
      { label: 'Apiary West Lantern', sortY: 614, shape: 'rect', x: 416, y: 536, w: 34, h: 80 },
      { label: 'Windmill Stair Lamp', sortY: 346, shape: 'rect', x: 576, y: 262, w: 34, h: 86 },
      { label: 'Bridge West N Lamp',  sortY: 368, shape: 'rect', x: 706, y: 280, w: 30, h: 90 },
      { label: 'Bridge West S Lamp',  sortY: 454, shape: 'rect', x: 706, y: 368, w: 30, h: 88 },
      { label: 'Bridge East Lamp',    sortY: 452, shape: 'rect', x: 924, y: 364, w: 30, h: 90 },
      // Apiary fence & sunflower garden foreground
      { label: 'Apiary South Fence', sortY: 628, shape: 'rect', x: 438, y: 556, w: 158, h: 74 },
      { label: 'Cider Barn East Fence', sortY: 492, shape: 'rect', x: 326, y: 450, w: 112, h: 44 },
      // Cider Barn roof & eaves
      { label: 'Cider Barn Roof', sortY: 574, shape: 'rect', x: 56, y: 394, w: 286, h: 182 },
      // Starling Windmill tower
      { label: 'Windmill Tower', sortY: 210, shape: 'rect', x: 282, y: 12, w: 158, h: 198 },
      // Center bridge front railing
      { label: 'Center Bridge Front Rail', sortY: 444, shape: 'rect', x: 742, y: 404, w: 170, h: 44 },
      // South bridge front railing
      { label: 'South Bridge Front Rail', sortY: 704, shape: 'rect', x: 588, y: 662, w: 170, h: 44 },
      // Windmill staircase front railing
      { label: 'Windmill Stair Front Rail', sortY: 382, shape: 'poly', pts: [[418,292],[502,384],[476,396],[408,314]] },
      // Orchard Well
      { label: 'Orchard Well', sortY: 366, shape: 'rect', x: 650, y: 308, w: 56, h: 58 }
    ],

    woods: [
      // Lantern Pier hanging lantern post
      { label: 'Pier Lantern Post', sortY: 516, shape: 'rect', x: 544, y: 408, w: 54, h: 110 },
      // Herbalist Cottage roof
      { label: 'Herbalist Cottage Roof', sortY: 282, shape: 'rect', x: 118, y: 44, w: 332, h: 238 },
      // Herb Garden front fence
      { label: 'Herb Garden Fence', sortY: 344, shape: 'poly', pts: [[504,316],[692,226],[698,274],[510,362]] },
      // Ruin Archway top stone span
      { label: 'Ruin Arch Top', sortY: 210, shape: 'rect', x: 904, y: 74, w: 156, h: 136 },
      // Center Golden Sapling & Woodland Pine
      { label: 'Golden Sapling Canopy', sortY: 468, shape: 'rect', x: 716, y: 302, w: 122, h: 166 },
      { label: 'Woodland Pine Canopy',  sortY: 526, shape: 'rect', x: 804, y: 356, w: 108, h: 170 },
      // Lantern Pier wooden bench & front posts
      { label: 'Lantern Pier Bench', sortY: 556, shape: 'rect', x: 500, y: 504, w: 72, h: 52 },
      // SE Stairs front rail
      { label: 'Woodland Stair Front Rail', sortY: 626, shape: 'poly', pts: [[972,566],[1058,622],[1046,638],[964,584]] }
    ],

    belfry: [
      // Pier entrance lantern posts (critical for Defect 6!)
      { label: 'Pier West Lantern', sortY: 500, shape: 'rect', x: 722, y: 426, w: 34, h: 76 },
      { label: 'Pier East Lantern', sortY: 522, shape: 'rect', x: 812, y: 444, w: 34, h: 80 },
      // Tackle Stall striped awning
      { label: 'Tackle Stall Awning', sortY: 382, shape: 'rect', x: 574, y: 244, w: 194, h: 140 },
      // Pier entrance fences
      { label: 'Pier West Fence', sortY: 498, shape: 'rect', x: 582, y: 460, w: 136, h: 40 },
      { label: 'Pier East Fence', sortY: 534, shape: 'rect', x: 836, y: 490, w: 112, h: 46 },
      // Lighthouse tower & cottage roof
      { label: 'Lighthouse Tower', sortY: 526, shape: 'rect', x: 1004, y: 286, w: 262, h: 242 },
      // Shrine front stone lanterns & arches
      { label: 'Shrine Front Lantern', sortY: 294, shape: 'rect', x: 344, y: 236, w: 38, h: 60 },
      { label: 'Shrine East Lantern',  sortY: 246, shape: 'rect', x: 440, y: 190, w: 38, h: 58 },
      // Deep Pier front rope rail & posts
      { label: 'Deep Pier Front Rail', sortY: 706, shape: 'poly', pts: [[622,704],[822,526],[830,554],[634,724]] },
      // East terrace staircase front rails
      { label: 'Lower Terrace Rail', sortY: 342, shape: 'poly', pts: [[918,288],[994,340],[984,354],[912,304]] }
    ]
  };

  class OcclusionSystem {
    getOccluders(regionId) {
      return FOREGROUND_OCCLUDERS[regionId] || [];
    }

    // Push foreground occluders into the Y-sorted drawable list
    enqueueOccluders(drawables, ctx, reg, mapImg, viewRect) {
      if (!mapImg || !reg || reg.type !== 'exterior') return;
      const list = FOREGROUND_OCCLUDERS[reg.id];
      if (!list || !list.length) return;

      for (let i = 0; i < list.length; i++) {
        const oc = list[i];
        // Frustum cull outside visible camera
        if (viewRect) {
          if (oc.shape === 'rect') {
            if (oc.x + oc.w < viewRect.minX || oc.x > viewRect.maxX || oc.y + oc.h < viewRect.minY || oc.y > viewRect.maxY) continue;
          }
        }
        drawables.push({
          y: oc.sortY,
          isOccluder: true,
          draw: () => {
            ctx.save();
            ctx.beginPath();
            if (oc.shape === 'poly' && oc.pts) {
              ctx.moveTo(oc.pts[0][0], oc.pts[0][1]);
              for (let k = 1; k < oc.pts.length; k++) ctx.lineTo(oc.pts[k][0], oc.pts[k][1]);
              ctx.closePath();
              ctx.clip();
              // Compute tight bbox for fast sub-image blit
              let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
              for (const pt of oc.pts) {
                if (pt[0] < minX) minX = pt[0];
                if (pt[1] < minY) minY = pt[1];
                if (pt[0] > maxX) maxX = pt[0];
                if (pt[1] > maxY) maxY = pt[1];
              }
              const sx = Math.max(0, Math.floor(minX)), sy = Math.max(0, Math.floor(minY));
              const sw = Math.min(reg.w - sx, Math.ceil(maxX - sx)), sh = Math.min(reg.h - sy, Math.ceil(maxY - sy));
              if (sw > 0 && sh > 0) ctx.drawImage(mapImg, sx, sy, sw, sh, sx, sy, sw, sh);
            } else {
              const sx = Math.max(0, Math.floor(oc.x)), sy = Math.max(0, Math.floor(oc.y));
              const sw = Math.min(reg.w - sx, Math.ceil(oc.w)), sh = Math.min(reg.h - sy, Math.ceil(oc.h));
              if (sw > 0 && sh > 0) ctx.drawImage(mapImg, sx, sy, sw, sh, sx, sy, sw, sh);
            }
            ctx.restore();
          }
        });
      }
    }
  }

  window.OcclusionSystem = OcclusionSystem;
})();
