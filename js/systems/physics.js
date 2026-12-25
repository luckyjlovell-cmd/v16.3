// Lanterns of Larkfen v16.2 — Authoritative Polygon, Elevation & Swept-Circle Physics Engine
// Single source of truth shared by manual movement, A* pathfinding, NPC navigation, animals, and dev QA overlays.
(function () {
  const PLAYER_RADIUS = 8;
  const MAX_SUBSTEP = 3.0;

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  function circleIntersectsRect(cx, cy, cr, rx, ry, rw, rh) {
    const nx = clamp(cx, rx, rx + rw);
    const ny = clamp(cy, ry, ry + rh);
    const dx = cx - nx, dy = cy - ny;
    return (dx * dx + dy * dy) < cr * cr;
  }

  function circleIntersectsCircle(ax, ay, ar, bx, by, br) {
    const dx = ax - bx, dy = ay - by, r = ar + br;
    return (dx * dx + dy * dy) < r * r;
  }

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      const intersect = ((yi > py) !== (yj > py)) &&
        (px < (xj - xi) * (py - yi) / ((yj - yi) || 1e-9) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function distSqPointToSegment(px, py, ax, ay, bx, by) {
    const vx = bx - ax, vy = by - ay;
    const wx = px - ax, wy = py - ay;
    const lenSq = vx * vx + vy * vy;
    const t = lenSq > 1e-9 ? clamp((wx * vx + wy * vy) / lenSq, 0, 1) : 0;
    const nx = ax + vx * t, ny = ay + vy * t;
    const dx = px - nx, dy = py - ny;
    return dx * dx + dy * dy;
  }

  function circleIntersectsPoly(cx, cy, cr, pts) {
    if (!pts || pts.length < 3) return false;
    if (pointInPoly(cx, cy, pts)) return true;
    const r2 = cr * cr;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      if (distSqPointToSegment(cx, cy, pts[j][0], pts[j][1], pts[i][0], pts[i][1]) < r2) {
        return true;
      }
    }
    return false;
  }

  function circleIntersectsShape(x, y, cr, s) {
    if (!s) return false;
    if (s.shape === 'poly' && s.pts) return circleIntersectsPoly(x, y, cr, s.pts);
    if (s.shape === 'circle') return circleIntersectsCircle(x, y, cr, s.x, s.y, s.r);
    return circleIntersectsRect(x, y, cr, s.x, s.y, s.w, s.h);
  }

  function pointInShape(x, y, s) {
    if (!s) return false;
    if (s.shape === 'poly' && s.pts) return pointInPoly(x, y, s.pts);
    if (s.shape === 'circle') return Math.hypot(x - s.x, y - s.y) <= s.r;
    return x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h;
  }

  class PhysicsEngine {
    constructor() {
      this.PLAYER_RADIUS = PLAYER_RADIUS;
      this.gridMeta = null;
      this.decodedMasks = {};
      this.openGates = {};
      this.recentCollisions = [];
    }

    setOpenGates(map) {
      this.openGates = map || {};
    }

    loadWorldMasks(gridMeta, masksBase64) {
      this.gridMeta = gridMeta || { w: 1344, h: 756, cell: 8, cw: 168, ch: 95 };
      this.decodedMasks = {};
      if (!masksBase64) return;
      for (const [rid, b64] of Object.entries(masksBase64)) {
        let bin;
        if (typeof atob === 'function') {
          const str = atob(b64);
          bin = new Uint8Array(str.length);
          for (let i = 0; i < str.length; i++) bin[i] = str.charCodeAt(i);
        } else if (typeof Buffer !== 'undefined') {
          bin = Uint8Array.from(Buffer.from(b64, 'base64'));
        } else {
          continue;
        }
        const total = this.gridMeta.cw * this.gridMeta.ch;
        const unpacked = new Uint8Array(total);
        for (let i = 0; i < total; i++) unpacked[i] = (bin[i >> 3] >> (i & 7)) & 1;
        this.decodedMasks[rid] = unpacked;
      }
    }

    _pointInList(x, y, list) {
      if (!list) return false;
      for (let i = 0; i < list.length; i++) {
        if (pointInShape(x, y, list[i])) return true;
      }
      return false;
    }

    _circleInList(x, y, cr, list) {
      if (!list) return false;
      for (let i = 0; i < list.length; i++) {
        if (circleIntersectsShape(x, y, cr, list[i])) return true;
      }
      return false;
    }

    // Strict deck check: returns true only if the ENTIRE foot circle (center + 8 edge points)
    // is on dry land OR inside a bridge/dock deck. Prevents walking outside piers onto water!
    _isPointDryOrOnDeck(scene, px, py) {
      if (!scene.waterZones || !scene.waterZones.length) return true;
      if (!this._pointInList(px, py, scene.waterZones)) return true;
      return this._pointInList(px, py, scene.bridges) || this._pointInList(px, py, scene.docks);
    }

    _isCircleWaterBlocked(scene, x, y, cr) {
      if (!scene.waterZones || !scene.waterZones.length) return false;
      // Fast reject: if circle doesn't intersect any water zone at all, it's dry
      if (!this._circleInList(x, y, cr, scene.waterZones)) return false;
      // Center and perimeter points must ALL be dry or on a legitimate bridge/dock deck
      if (!this._isPointDryOrOnDeck(scene, x, y)) return true;
      const r = Math.max(2, cr - 1.5);
      const d = r * 0.7071;
      const pts = [
        [x + r, y], [x - r, y], [x, y + r], [x, y - r],
        [x + d, y + d], [x - d, y + d], [x + d, y - d], [x - d, y - d]
      ];
      for (let i = 0; i < pts.length; i++) {
        if (!this._isPointDryOrOnDeck(scene, pts[i][0], pts[i][1])) return true;
      }
      return false;
    }

    isOnStairs(scene, x, y) {
      return !!(scene && scene.stairZones && this._pointInList(x, y, scene.stairZones));
    }

    getZoneElevation(scene, x, y) {
      if (!scene || !scene.elevatedZones || !scene.elevatedZones.length) return 0;
      for (let i = 0; i < scene.elevatedZones.length; i++) {
        const ez = scene.elevatedZones[i];
        if (pointInShape(x, y, ez)) return ez.level || 1;
      }
      return 0;
    }

    // Compute updated elevation as an entity moves cleanly through stairs
    resolveElevation(scene, x, y, curElev = 0) {
      if (!scene || !scene.elevatedZones || !scene.elevatedZones.length) return 0;
      if (this.isOnStairs(scene, x, y)) return -1; // -1 = on stairs, free to step off onto connected lower or upper level
      return this.getZoneElevation(scene, x, y);
    }

    getColliders(scene) {
      if (!scene) return [];
      const out = [];
      for (const obj of (scene.colliders || [])) {
        if (obj.type === 'gate' && this.openGates[obj.id]) continue;
        out.push(obj);
      }
      for (const ob of (scene.obstacles || [])) {
        out.push({ shape: ob.shape || 'rect', x: ob.x, y: ob.y, w: ob.w, h: ob.h, r: ob.r, pts: ob.pts, label: ob.label });
      }
      if (scene.isV16Layered && scene.objects && window.LARKFEN_V16_TEMPLATES) {
        for (const obj of scene.objects) {
          const c = window.LARKFEN_V16_TEMPLATES.getObjectCollider(obj);
          if (c) out.push(c);
        }
      }
      for (const ch of (scene.chests || [])) {
        if (ch.solid !== false) {
          out.push({ shape: 'rect', x: ch.x - 14, y: ch.y - 10, w: 28, h: 16, label: `Chest (${ch.id})`, isChest: true });
        }
      }
      return out;
    }

    // Single source of truth used by manual movement, A* pathfinding, NPCs, and animals
    isCircleBlocked(scene, x, y, cr = PLAYER_RADIUS, curElev = null) {
      if (!scene) return true;
      const b = scene.bounds || { minX: 16, maxX: (scene.w || 1344) - 16, minY: 16, maxY: (scene.h || 756) - 16 };
      if (x - cr < b.minX || x + cr > b.maxX || y - cr < b.minY || y + cr > b.maxY) return true;

      // 1. Solid objects, fences, lantern posts, buildings, railings, chests
      const cols = this.getColliders(scene);
      for (let i = 0; i < cols.length; i++) {
        if (circleIntersectsShape(x, y, cr, cols[i])) return true;
      }

      // 2. Cliff faces (impassable except on legitimate staircase polygons)
      if (scene.cliffZones && scene.cliffZones.length) {
        if (!this.isOnStairs(scene, x, y) && this._circleInList(x, y, cr, scene.cliffZones)) {
          return true;
        }
      }

      // 3. Explicit elevation guard (cannot jump directly between elevation 0/1/2 without a staircase)
      if (curElev !== null && curElev !== -1 && scene.elevatedZones && scene.elevatedZones.length) {
        if (!this.isOnStairs(scene, x, y)) {
          const targetElev = this.getZoneElevation(scene, x, y);
          if (targetElev !== curElev) return true;
        }
      }

      // 4. Water boundaries (strict deck containment over bridges & docks)
      if (this._isCircleWaterBlocked(scene, x, y, cr)) return true;

      // 5. Legacy bitmask fallback only for regions without explicit authoritative geometry
      if (!scene.useExplicitColliders && this.decodedMasks[scene.id]) {
        const mask = this.decodedMasks[scene.id];
        const gm = this.gridMeta;
        if (mask && gm) {
          const checkPt = (px, py) => {
            const gx = Math.floor(px / gm.cell), gy = Math.floor(py / gm.cell);
            if (gx < 0 || gy < 0 || gx >= gm.cw || gy >= gm.ch) return true;
            return mask[gy * gm.cw + gx] === 1;
          };
          if (checkPt(x, y)) return true;
          const r = Math.max(2, cr - 1), d = r * 0.7071;
          if (checkPt(x + r, y) || checkPt(x - r, y) || checkPt(x, y + r) || checkPt(x, y - r) ||
              checkPt(x + d, y + d) || checkPt(x - d, y + d) || checkPt(x + d, y - d) || checkPt(x - d, y - d)) {
            return true;
          }
        }
      }

      return false;
    }

    // Line-of-sight check across solid colliders (prevents interacting through walls/fences!)
    hasSolidLineOfSight(scene, ax, ay, bx, by) {
      if (!scene) return true;
      const dist = Math.hypot(bx - ax, by - ay);
      if (dist < 16) return true;
      const cols = this.getColliders(scene);
      const steps = Math.max(2, Math.ceil(dist / 8));
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const px = ax + (bx - ax) * t;
        const py = ay + (by - ay) * t;
        for (let k = 0; k < cols.length; k++) {
          const c = cols[k];
          if (c.isChest) continue;
          if (pointInShape(px, py, c)) return false;
        }
      }
      return true;
    }

    // Water-only check for swimming ducks
    isPointInWater(scene, x, y) {
      if (!scene || !scene.waterZones || !scene.waterZones.length) return false;
      if (!this._pointInList(x, y, scene.waterZones)) return false;
      if (this._pointInList(x, y, scene.bridges) || this._pointInList(x, y, scene.docks)) return false;
      return true;
    }

    // Swept substep movement with smooth wall sliding & strictly bounded corner nudge
    moveCircle(scene, sx, sy, dx, dy, cr = PLAYER_RADIUS, allowCornerNudge = true, curElev = null) {
      const dist = Math.hypot(dx, dy);
      if (dist < 1e-5) return { x: sx, y: sy, elevation: curElev ?? this.getZoneElevation(scene, sx, sy), blockedX: false, blockedY: false };

      const steps = Math.max(1, Math.ceil(dist / MAX_SUBSTEP));
      const stepX = dx / steps;
      const stepY = dy / steps;
      let x = sx, y = sy;
      let elev = curElev !== null ? curElev : this.getZoneElevation(scene, sx, sy);
      let blockedX = false, blockedY = false;

      for (let i = 0; i < steps; i++) {
        const nextElev = this.isOnStairs(scene, x + stepX, y + stepY) ? null : elev;
        if (!this.isCircleBlocked(scene, x + stepX, y + stepY, cr, nextElev)) {
          x += stepX;
          y += stepY;
          elev = this.resolveElevation(scene, x, y, elev);
          continue;
        }
        // Axis-separated smooth sliding
        let movedAxis = false;
        if (Math.abs(stepX) > 1e-5) {
          const ex = this.isOnStairs(scene, x + stepX, y) ? null : elev;
          if (!this.isCircleBlocked(scene, x + stepX, y, cr, ex)) {
            x += stepX;
            elev = this.resolveElevation(scene, x, y, elev);
            movedAxis = true;
            if (Math.abs(stepY) > 1e-5) blockedY = true;
          } else {
            blockedX = true;
          }
        }
        if (Math.abs(stepY) > 1e-5) {
          const ey = this.isOnStairs(scene, x, y + stepY) ? null : elev;
          if (!this.isCircleBlocked(scene, x, y + stepY, cr, ey)) {
            y += stepY;
            elev = this.resolveElevation(scene, x, y, elev);
            movedAxis = true;
          } else {
            blockedY = true;
          }
        }

        // Strictly bounded corner nudge (max 3.5px, never crosses cliffs/water/thin fences)
        if (!movedAxis && allowCornerNudge) {
          const nudgeOffsets = [2.0, -2.0, 3.5, -3.5];
          if (Math.abs(stepX) > Math.abs(stepY)) {
            for (const off of nudgeOffsets) {
              const en = this.isOnStairs(scene, x + stepX, y + off) ? null : elev;
              if (!this.isCircleBlocked(scene, x, y + off, cr, en) && !this.isCircleBlocked(scene, x + stepX, y + off, cr, en)) {
                y += off * 0.45;
                x += stepX * 0.65;
                elev = this.resolveElevation(scene, x, y, elev);
                break;
              }
            }
          } else {
            for (const off of nudgeOffsets) {
              const en = this.isOnStairs(scene, x + off, y + stepY) ? null : elev;
              if (!this.isCircleBlocked(scene, x + off, y, cr, en) && !this.isCircleBlocked(scene, x + off, y + stepY, cr, en)) {
                x += off * 0.45;
                y += stepY * 0.65;
                elev = this.resolveElevation(scene, x, y, elev);
                break;
              }
            }
          }
        }
      }

      return { x, y, elevation: elev, blockedX, blockedY };
    }

    findNearestWalkable(scene, tx, ty, cr = PLAYER_RADIUS, maxR = 96) {
      if (!this.isCircleBlocked(scene, tx, ty, cr)) return { x: tx, y: ty };
      for (let r = 4; r <= maxR; r += 4) {
        const count = Math.max(8, Math.round((2 * Math.PI * r) / 8));
        for (let i = 0; i < count; i++) {
          const ang = (i / count) * Math.PI * 2;
          const nx = tx + Math.cos(ang) * r;
          const ny = ty + Math.sin(ang) * r;
          if (!this.isCircleBlocked(scene, nx, ny, cr)) return { x: nx, y: ny };
        }
      }
      return scene.fastTravel || scene.spawn || { x: tx, y: ty };
    }

    getTerrainType(scene, x, y) {
      if (!scene) return 'grass';
      if (scene.type === 'interior') return 'wood';
      if (this._pointInList(x, y, scene.bridges) || this._pointInList(x, y, scene.docks) || this._pointInList(x, y, scene.stairZones)) return 'wood';
      if (this._pointInList(x, y, scene.stoneZones)) return 'stone';
      if (this._pointInList(x, y, scene.dirtZones)) return 'dirt';
      return scene.defaultSurface || 'grass';
    }

    getSurfaceType(scene, x, y) {
      return this.getTerrainType(scene, x, y);
    }
  }

  window.PhysicsEngine = PhysicsEngine;
  window.LARKFEN_GEOM = { pointInPoly, circleIntersectsPoly, circleIntersectsShape, pointInShape };
})();
