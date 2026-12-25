// Lanterns of Larkfen v16.3 — Purposeful Velocity-Driven 4-Direction NPC Controller
// Supports 4x4 directional sprite sheets (Row 0: South, Row 1: North, Row 2: East, Row 3: West; Col 0: Idle, Cols 1-3: Walk).
(function () {
  const DIR_ROW = { south: 0, north: 1, east: 2, west: 3 };
  const WALK_SEQ = [1, 2, 3, 2]; // Smooth 4-phase stride cycle from cols 1-3

  class V16NpcController {
    constructor(physics, pathfinder) {
      this.physics = physics;
      this.pathfinder = pathfinder;
      this.npcs = this._createInitialNpcs();
    }

    _createInitialNpcs() {
      return [
        {
          id: 'mira_v16',
          npcId: 'mira',
          name: 'Mira',
          role: 'Lantern-Keeper',
          sheetKey: 'v16_sheet_mira',
          cellW: 64,
          cellH: 80,
          footY: 76,
          x: 672,
          y: 472,
          dir: 'north', // Starts facing the Wishing Well
          moving: false,
          animDist: 0,
          speed: 58,
          pauseTimer: 1.4,
          waypointIdx: 0,
          // Purposeful loop around all 4 sides of the Wishing Well plaza -> guarantees S/N/E/W travel!
          routine: [
            { x: 672, y: 472, pause: 1.6, face: 'north', activity: 'Tending the Wishing Well' },
            { x: 778, y: 472, pause: 1.2, face: 'east',  activity: 'Checking SE Lamppost' },
            { x: 778, y: 312, pause: 1.4, face: 'north', activity: 'Inspecting NE Cobblestones' },
            { x: 564, y: 312, pause: 1.3, face: 'west',  activity: 'Checking NW Lamppost' },
            { x: 564, y: 472, pause: 1.2, face: 'south', activity: 'Greeting Travelers' }
          ],
          path: []
        },
        {
          id: 'pip_v16',
          npcId: 'pip',
          name: 'Pip',
          role: 'Young Scout',
          sheetKey: 'v16_sheet_pip',
          cellW: 64,
          cellH: 80,
          footY: 76,
          x: 444,
          y: 432,
          dir: 'east',
          moving: false,
          animDist: 0,
          speed: 74,
          pauseTimer: 0.9,
          waypointIdx: 0,
          routine: [
            { x: 444, y: 432, pause: 1.1, face: 'south', activity: 'Resting near West Bench' },
            { x: 444, y: 368, pause: 0.8, face: 'east',  activity: 'Scouting West Path' },
            { x: 900, y: 368, pause: 1.2, face: 'east',  activity: 'Checking East Orchard Trail' },
            { x: 900, y: 558, pause: 1.3, face: 'south', activity: 'Watching the Brook' },
            { x: 444, y: 558, pause: 1.0, face: 'north', activity: 'Returning around Plaza' }
          ],
          path: []
        }
      ];
    }

    reset() {
      this.npcs = this._createInitialNpcs();
    }

    // Force an NPC to face a specific direction (useful for dialogue & automated verification)
    facePoint(npc, tx, ty) {
      const dx = tx - npc.x, dy = ty - npc.y;
      if (Math.abs(dx) > Math.abs(dy)) npc.dir = dx >= 0 ? 'east' : 'west';
      else npc.dir = dy >= 0 ? 'south' : 'north';
    }

    update(scene, dt, player, dialogueOpen) {
      if (!scene || !scene.isV16Layered) return;
      for (const npc of this.npcs) {
        if (dialogueOpen && Math.hypot(player.x - npc.x, player.y - npc.y) < 120) {
          npc.moving = false;
          this.facePoint(npc, player.x, player.y);
          continue;
        }

        if (npc.pauseTimer > 0) {
          npc.pauseTimer -= dt;
          npc.moving = false;
          if (npc.pauseTimer <= 0) {
            npc.waypointIdx = (npc.waypointIdx + 1) % npc.routine.length;
            const goal = npc.routine[npc.waypointIdx];
            const res = this.pathfinder.findPath(scene, npc.x, npc.y, goal.x, goal.y);
            npc.path = (res && res.ok && res.path.length) ? res.path : [{ x: goal.x, y: goal.y }];
          }
          continue;
        }

        if (!npc.path || !npc.path.length) {
          const goal = npc.routine[npc.waypointIdx];
          npc.pauseTimer = goal.pause || 1.2;
          npc.moving = false;
          if (goal.face) npc.dir = goal.face;
          continue;
        }

        const wp = npc.path[0];
        const dx = wp.x - npc.x, dy = wp.y - npc.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= 6) {
          npc.path.shift();
          if (!npc.path.length) {
            const goal = npc.routine[npc.waypointIdx];
            npc.pauseTimer = goal.pause || 1.2;
            npc.moving = false;
            if (goal.face) npc.dir = goal.face;
          }
          continue;
        }

        const step = Math.min(npc.speed * dt, dist);
        const vx = (dx / dist) * step;
        const vy = (dy / dist) * step;
        const moved = this.physics.moveCircle(scene, npc.x, npc.y, vx, vy, 8);
        const actualDx = moved.x - npc.x;
        const actualDy = moved.y - npc.y;
        const actualStep = Math.hypot(actualDx, actualDy);

        npc.x = moved.x;
        npc.y = moved.y;

        if (actualStep > 0.15) {
          npc.moving = true;
          // Velocity-driven facing direction (never slides backward!)
          if (Math.abs(actualDx) > Math.abs(actualDy)) {
            npc.dir = actualDx >= 0 ? 'east' : 'west';
          } else {
            npc.dir = actualDy >= 0 ? 'south' : 'north';
          }
          // Stride animation locked directly to physical distance traveled
          npc.animDist += actualStep;
        } else {
          // Blocked by a newly placed object -> replan around it!
          npc.moving = false;
          const goal = npc.routine[npc.waypointIdx];
          const res = this.pathfinder.findPath(scene, npc.x, npc.y, goal.x, goal.y);
          npc.path = (res && res.ok && res.path.length) ? res.path : [];
          if (!npc.path.length) npc.pauseTimer = 0.8;
        }
      }
    }

    drawNpc(ctx, npc, images) {
      const sheet = images[npc.sheetKey];
      if (!sheet || !sheet.naturalWidth) return;
      const row = DIR_ROW[npc.dir] ?? 0;
      const col = npc.moving ? WALK_SEQ[Math.floor(npc.animDist / 16) % WALK_SEQ.length] : 0;
      const sx = col * npc.cellW;
      const sy = row * npc.cellH;
      // Draw anchored cleanly at ground-contact foot pixel (footY = 76)
      const drawW = 54;
      const drawH = 68;
      const anchorYRatio = npc.footY / npc.cellH;
      const dx = Math.round(npc.x - drawW / 2);
      const dy = Math.round(npc.y - drawH * anchorYRatio);

      // Soft ground contact shadow
      ctx.save();
      ctx.fillStyle = 'rgba(20, 26, 22, 0.28)';
      ctx.beginPath();
      ctx.ellipse(npc.x, npc.y, 15, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(sheet, sx, sy, npc.cellW, npc.cellH, dx, dy, drawW, drawH);

      // Clean floating name pill above head
      ctx.font = '600 11px system-ui, -apple-system, sans-serif';
      const tw = ctx.measureText(npc.name).width;
      const px = Math.round(npc.x - tw / 2 - 6);
      const py = dy - 16;
      ctx.fillStyle = 'rgba(18, 24, 22, 0.72)';
      ctx.beginPath();
      ctx.roundRect(px, py, tw + 12, 16, 6);
      ctx.fill();
      ctx.fillStyle = '#f6e7c1';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(npc.name, npc.x, py + 8);
      ctx.restore();
    }
  }

  window.LARKFEN_V16_NPC = { V16NpcController, DIR_ROW };
})();
