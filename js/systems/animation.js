// Lanterns of Larkfen v16.2 — Directional 6-Frame Character & NPC Animation + Living A* Schedules + Physics-Validated Animals
(function () {
  // Bespoke back/side cloak & tunic palette per principal NPC so North/East/West/South facing
  // and 6-frame walking stride read cleanly while preserving the approved illustrated sprites!
  const NPC_VISUAL_PROFILES = {
    mira:     { cloak: '#4d6f8c', trim: '#e6b85c', hair: '#5a3a26', boot: '#3a2417', accent: '#f3d078' },
    pip:      { cloak: '#4f7d49', trim: '#d6a455', hair: '#b86c32', boot: '#3f2818', accent: '#a8d67e' },
    bram:     { cloak: '#8b4c34', trim: '#d8b46c', hair: '#4a3122', boot: '#362216', accent: '#e39a54' },
    tessa:    { cloak: '#4b7365', trim: '#c7b07a', hair: '#6b432b', boot: '#342419', accent: '#9ae2c5' },
    finnegan: { cloak: '#35536e', trim: '#d4b36a', hair: '#d2d4d8', boot: '#2b211a', accent: '#98c4e6' },
    vesper:   { cloak: '#563e6e', trim: '#cbb173', hair: '#2c2536', boot: '#251d2e', accent: '#bfa2e6' }
  };

  // Weighted living activity schedules (every spot verified on walkable dry ground away from lantern posts & fences!)
  const NPC_SCHEDULES = {
    mira: [
      { id: 'well_west',   x: 576, y: 392, face: 'right', minWait: 3.5, maxWait: 7.0, activity: 'Tending the Wishing Well' },
      { id: 'well_south',  x: 672, y: 454, face: 'up',    minWait: 3.0, maxWait: 6.0, activity: 'Checking the lantern reflection' },
      { id: 'notice',      x: 526, y: 274, face: 'up',    minWait: 3.5, maxWait: 6.5, activity: 'Reading village notices' },
      { id: 'hall_front',  x: 866, y: 312, face: 'up',    minWait: 4.0, maxWait: 7.5, activity: 'Sorting Hearthstone archive notes' },
      { id: 'well_east',   x: 774, y: 386, face: 'left',  minWait: 3.0, maxWait: 6.0, activity: 'Greeting passing villagers' }
    ],
    pip: [
      { id: 'market_e',    x: 424, y: 626, face: 'left',  minWait: 2.5, maxWait: 5.0, activity: 'Checking market crates' },
      { id: 'bridge_s',    x: 540, y: 696, face: 'right', minWait: 2.8, maxWait: 5.5, activity: 'Scouting the south brook trail' },
      { id: 'plaza_sw',    x: 510, y: 456, face: 'right', minWait: 2.5, maxWait: 5.0, activity: 'Sketching valley maps' },
      { id: 'west_bridge', x: 360, y: 404, face: 'left',  minWait: 2.5, maxWait: 4.5, activity: 'Watching ripples under West Bridge' },
      { id: 'south_cross', x: 672, y: 696, face: 'up',    minWait: 3.0, maxWait: 5.5, activity: 'Counting fireflies by South Bridge' }
    ],
    bram: [
      { id: 'barn_front',  x: 348, y: 626, face: 'up',    minWait: 4.0, maxWait: 7.0, activity: 'Checking cider press casks' },
      { id: 'apiary_n',    x: 492, y: 452, face: 'down',  minWait: 3.5, maxWait: 6.5, activity: 'Watching the sunlit beehives' },
      { id: 'orchard_mid', x: 626, y: 424, face: 'right', minWait: 3.5, maxWait: 6.0, activity: 'Surveying the apple groves' },
      { id: 'well_side',   x: 622, y: 368, face: 'right', minWait: 3.0, maxWait: 5.5, activity: 'Drawing fresh orchard water' },
      { id: 'south_road',  x: 492, y: 654, face: 'up',    minWait: 3.0, maxWait: 5.5, activity: 'Inspecting south harvest crates' }
    ],
    tessa: [
      { id: 'cottage_porch', x: 368, y: 344, face: 'up',    minWait: 4.0, maxWait: 7.0, activity: 'Sorting dried moondew herbs' },
      { id: 'herb_garden',   x: 472, y: 348, face: 'right', minWait: 3.5, maxWait: 6.5, activity: 'Tending the woodland herb beds' },
      { id: 'pond_path',     x: 616, y: 454, face: 'down',  minWait: 3.5, maxWait: 6.0, activity: 'Studying glowcap moss near Lantern Pond' },
      { id: 'ruin_edge',     x: 744, y: 334, face: 'right', minWait: 3.5, maxWait: 6.0, activity: 'Observing the mossy ruin stones' }
    ],
    finnegan: [
      { id: 'tackle_front', x: 674, y: 432, face: 'up',    minWait: 4.0, maxWait: 7.5, activity: 'Mending coastal fishing lines' },
      { id: 'pier_entry',   x: 774, y: 468, face: 'down',  minWait: 3.5, maxWait: 6.5, activity: 'Checking harbor tide height' },
      { id: 'west_lookout', x: 546, y: 444, face: 'down',  minWait: 3.5, maxWait: 6.0, activity: 'Watching the Waterfall Cove surf' },
      { id: 'lh_path',      x: 896, y: 432, face: 'right', minWait: 4.0, maxWait: 6.5, activity: 'Inspecting the Lighthouse trail' }
    ],
    vesper: [
      { id: 'shrine_s',     x: 300, y: 274, face: 'up',    minWait: 4.5, maxWait: 8.0, activity: 'Recording shrine wind-chime acoustics' },
      { id: 'shrine_w',     x: 214, y: 218, face: 'right', minWait: 3.5, maxWait: 6.5, activity: 'Sketching highland lantern runes' },
      { id: 'shrine_e',     x: 404, y: 224, face: 'left',  minWait: 3.5, maxWait: 6.5, activity: 'Comparing city archive measurements' },
      { id: 'ridge_road',   x: 484, y: 288, face: 'down',  minWait: 3.0, maxWait: 6.0, activity: 'Surveying the valley horizon' }
    ]
  };

  class AnimationSystem {
    constructor(physics, pathfinder) {
      this.physics = physics;
      this.pathfinder = pathfinder;
      this.time = 0;
    }

    initNPC(n, reg) {
      n.state = 'idle';
      n.facing = n.facing || 'down';
      n.walkPhase = 0;
      n.idlePhase = Math.random() * Math.PI * 2;
      n.path = [];
      n.wait = 1.2 + Math.random() * 2.4;
      n.scheduleIdx = 0;
      n.talking = false;
      n.elevation = reg ? this.physics.getZoneElevation(reg, n.x, n.y) : 0;
      // Validate starting position is strictly clear of colliders & lantern posts
      if (reg && this.physics.isCircleBlocked(reg, n.x, n.y, 7, n.elevation)) {
        const safe = this.physics.findNearestWalkable(reg, n.x, n.y, 7, 64);
        n.x = safe.x;
        n.y = safe.y;
        n.elevation = this.physics.getZoneElevation(reg, n.x, n.y);
      }
    }

    initAnimal(a, reg) {
      a.facing = a.facing || 'right';
      a.state = 'idle'; // 'idle' | 'walk' | 'peck' | 'swim'
      a.stateTimer = 1.0 + Math.random() * 2.5;
      a.walkPhase = 0;
      a.idlePhase = Math.random() * Math.PI * 2;
      a.vx = 0;
      a.vy = 0;
      a.tx = a.bx;
      a.ty = a.by;
      if (reg && !a.water && this.physics.isCircleBlocked(reg, a.x, a.y, 7)) {
        const safe = this.physics.findNearestWalkable(reg, a.x, a.y, 7, 64);
        a.x = safe.x; a.y = safe.y;
        a.bx = safe.x; a.by = safe.y;
      }
    }

    update(dt, reg, npcs, animals, player, activeDialogNpcId) {
      this.time += dt;
      if (!reg) return;

      // 1. Update NPCs in current region with living A* schedules & obstacle avoidance
      for (const n of npcs) {
        if (n.region !== reg.id) continue;
        n.idlePhase = (n.idlePhase || 0) + dt * 2.4;

        // If player is talking to this NPC, stop and smoothly turn toward Rowan
        if (activeDialogNpcId === n.id) {
          n.state = 'talk';
          n.walkT = 0;
          n.walkPhase = 0;
          const dx = player.x - n.x, dy = player.y - n.y;
          n.facing = Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
          continue;
        }

        // Briefly pause & acknowledge if player walks right next to NPC
        const distToPlayer = Math.hypot(player.x - n.x, player.y - n.y);
        if (distToPlayer < 46 && n.state === 'walk') {
          n.walkT = 0;
          n.walkPhase = 0;
          n.state = 'idle';
          const dx = player.x - n.x, dy = player.y - n.y;
          n.facing = Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
          continue;
        }

        if (n.wait > 0) {
          n.wait -= dt;
          n.state = 'idle';
          n.walkT = 0;
          n.walkPhase = 0;
          if (n.wait <= 0) {
            this._pickNextNPCDestination(n, reg);
          }
          continue;
        }

        // Follow A* waypoint queue
        if (!n.path || !n.path.length) {
          this._pickNextNPCDestination(n, reg);
          continue;
        }

        const wp = n.path[0];
        const dx = wp.x - n.x, dy = wp.y - n.y;
        const d = Math.hypot(dx, dy);
        if (d < 5) {
          n.path.shift();
          if (!n.path.length) {
            n.state = 'idle';
            n.walkT = 0;
            n.walkPhase = 0;
            const sched = NPC_SCHEDULES[n.id];
            const cur = sched && sched[n.scheduleIdx];
            if (cur) {
              n.facing = cur.face || n.facing;
              n.wait = cur.minWait + Math.random() * (cur.maxWait - cur.minWait);
              n.currentActivity = cur.activity;
            } else {
              n.wait = 2.4 + Math.random() * 2.5;
            }
          }
        } else {
          const spd = n.speed || 26;
          const res = this.physics.moveCircle(reg, n.x, n.y, (dx / d) * spd * dt, (dy / d) * spd * dt, 7, true, n.elevation ?? 0);
          const moved = Math.hypot(res.x - n.x, res.y - n.y);
          n.x = res.x;
          n.y = res.y;
          n.elevation = res.elevation ?? n.elevation ?? 0;

          if (moved < 0.15) {
            // Stuck safety: clear path and pick a fresh valid spot after a short pause
            n.path = [];
            n.state = 'idle';
            n.walkT = 0;
            n.walkPhase = 0;
            n.wait = 1.2;
          } else {
            n.state = 'walk';
            n.facing = Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
            n.walkT = (n.walkT || 0) + dt * 7.2;
            n.walkPhase = (n.walkPhase || 0) + dt * 7.2;
          }
        }

        // Hard safety check: never allow NPC overlap with any collider or lantern post
        if (this.physics.isCircleBlocked(reg, n.x, n.y, 7, n.elevation)) {
          const safe = this.physics.findNearestWalkable(reg, n.x, n.y, 7, 48);
          n.x = safe.x; n.y = safe.y;
          n.path = [];
          n.wait = 1.0;
        }
      }

      // 2. Update Animals with physics-validated movement, directional facing, and idle behaviors
      for (const a of animals) {
        if (a.region !== reg.id) continue;
        a.idlePhase = (a.idlePhase || 0) + dt * 2.6;
        a.stateTimer = (a.stateTimer || 0) - dt;

        if (a.water) {
          // Ducks swim smoothly inside verified waterZones (never onto docks/land!)
          a.state = 'swim';
          a.phase = (a.phase || 0) + dt * 0.9;
          const nx = a.bx + Math.cos(a.phase * 0.65) * 18;
          const ny = a.by + Math.sin(a.phase * 0.48) * 9;
          const dx = nx - a.x;
          if (this.physics.isPointInWater(reg, nx, ny)) {
            if (Math.abs(dx) > 0.04) a.facing = dx < 0 ? 'left' : 'right';
            a.x = nx;
            a.y = ny;
          }
          continue;
        }

        // Land animals (chickens, cows, cats)
        if (a.state === 'walk') {
          const dx = a.tx - a.x, dy = a.ty - a.y;
          const d = Math.hypot(dx, dy);
          if (d < 4 || a.stateTimer <= 0) {
            a.state = a.type === 'chicken' && Math.random() < 0.55 ? 'peck' : 'idle';
            a.stateTimer = 1.6 + Math.random() * 2.8;
            a.walkPhase = 0;
          } else {
            const spd = a.type === 'cow' ? 14 : a.type === 'cat' ? 26 : 22;
            const cr = a.type === 'cow' ? 10 : 7;
            const res = this.physics.moveCircle(reg, a.x, a.y, (dx / d) * spd * dt, (dy / d) * spd * dt, cr, false, 0);
            const moved = Math.hypot(res.x - a.x, res.y - a.y);
            a.x = res.x;
            a.y = res.y;
            if (moved < 0.12) {
              // Blocked by fence/barn/lantern -> stop cleanly & pick a new direction later
              a.state = 'idle';
              a.stateTimer = 1.2 + Math.random() * 1.6;
              a.walkPhase = 0;
            } else {
              a.facing = Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
              a.walkPhase = (a.walkPhase || 0) + dt * (a.type === 'cow' ? 5.0 : 8.5);
            }
          }
        } else if (a.stateTimer <= 0) {
          // Choose a verified walkable spot within the animal's home pasture radius
          const rad = a.patrolRadius || (a.type === 'cow' ? 32 : 28);
          const cr = a.type === 'cow' ? 10 : 7;
          let chosen = null;
          for (let tries = 0; tries < 8; tries++) {
            const ang = Math.random() * Math.PI * 2;
            const dist = 10 + Math.random() * rad;
            const cx = a.bx + Math.cos(ang) * dist;
            const cy = a.by + Math.sin(ang) * dist;
            if (!this.physics.isCircleBlocked(reg, cx, cy, cr, 0)) {
              chosen = { x: cx, y: cy };
              break;
            }
          }
          if (chosen) {
            a.tx = chosen.x;
            a.ty = chosen.y;
            a.state = 'walk';
            a.stateTimer = 3.5;
          } else {
            a.state = 'idle';
            a.stateTimer = 2.0;
          }
        }
      }
    }

    _pickNextNPCDestination(n, reg) {
      const sched = NPC_SCHEDULES[n.id];
      let target = null;
      if (sched && sched.length > 1) {
        // Weighted choice: avoid immediately repeating the exact same spot
        let nextIdx = (n.scheduleIdx + 1) % sched.length;
        if (Math.random() < 0.45) {
          const candidates = sched.map((_, idx) => idx).filter(idx => idx !== n.scheduleIdx);
          nextIdx = candidates[Math.floor(Math.random() * candidates.length)];
        }
        n.scheduleIdx = nextIdx;
        target = sched[nextIdx];
      } else if (n.route && n.route.length) {
        n.wpIdx = ((n.wpIdx || 0) + 1) % n.route.length;
        target = { x: n.route[n.wpIdx][0], y: n.route[n.wpIdx][1] };
      }

      if (!target) { n.wait = 3.0; return; }

      if (this.pathfinder) {
        const res = this.pathfinder.findPath(reg, n.x, n.y, target.x, target.y, { maxNodes: 1800, elevation: n.elevation ?? 0 });
        if (res.ok && res.path.length) {
          n.path = res.path;
          return;
        }
      }
      // Fallback: only walk directly if line of sight is completely clear
      if (!this.physics.isCircleBlocked(reg, target.x, target.y, 7, n.elevation ?? 0)) {
        n.path = [{ x: target.x, y: target.y }];
      } else {
        n.wait = 2.0;
      }
    }

    // 6-frame smooth directional stride & breathing renderer for Rowan (grounded anchor, zero foot sliding!)
    drawPlayer(ctx, images, p, walkPhase, isMoving, isSprinting, reducedMotion) {
      const stepFrame = isMoving ? (Math.floor(walkPhase * 1.5) % 6) : 0;
      const spriteIdx = (stepFrame === 1 || stepFrame === 2) ? 0 : (stepFrame === 4 || stepFrame === 5) ? 1 : 0;
      let sprKey = 'p_down_0';
      if (p.facing === 'up') sprKey = isMoving ? (spriteIdx === 0 ? 'p_up_0' : 'p_up_1') : 'p_up_0';
      else if (p.facing === 'down') sprKey = isMoving ? (spriteIdx === 0 ? 'p_down_0' : 'p_down_1') : 'p_down_0';
      else if (p.facing === 'left') sprKey = isMoving ? (spriteIdx === 0 ? 'p_left_0' : 'p_left_1') : 'p_left_idle';
      else sprKey = isMoving ? (spriteIdx === 0 ? 'p_right_0' : 'p_right_1') : 'p_right_idle';

      const spr = images[sprKey] || images.p_down_0;
      if (!spr) return;

      // 6-frame bounce & subtle stride lean (grounded at p.y!)
      const bobTable = [0, 1.8, 2.6, 0.3, 1.8, 2.6];
      const bob = isMoving ? bobTable[stepFrame] * (isSprinting ? 1.25 : 1.0) : (reducedMotion ? 0 : Math.sin(this.time * 2.6) * 0.45);
      const tilt = isMoving ? (stepFrame < 3 ? 0.025 : -0.025) * (isSprinting ? 1.4 : 1.0) : 0;
      const shadowScale = 1 - bob * 0.04;

      // Grounded soft contact shadow
      ctx.fillStyle = 'rgba(18, 16, 12, 0.34)';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 2, 12 * shadowScale, 4.8 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(p.x, p.y - bob);
      if (tilt) ctx.rotate(tilt);
      ctx.drawImage(spr, -19, -46, 38, 48);
      ctx.restore();
    }

    // 4-direction + 6-frame walking/idle renderer for ALL 6 principal NPCs
    drawNPC(ctx, images, n, playerDist, reducedMotion) {
      const spr = images[n.sprite];
      if (!spr) return;
      const prof = NPC_VISUAL_PROFILES[n.id] || NPC_VISUAL_PROFILES.mira;
      const isWalking = n.state === 'walk' && (n.walkPhase || 0) > 0;
      const stepFrame = isWalking ? (Math.floor(n.walkPhase * 1.5) % 6) : 0;
      const bobTable = [0, 1.6, 2.4, 0.2, 1.6, 2.4];
      const bob = isWalking ? bobTable[stepFrame] : (reducedMotion ? 0 : Math.sin(n.idlePhase || 0) * 0.55);
      const stride = isWalking ? Math.sin((stepFrame / 6) * Math.PI * 2) : 0;
      const shadowScale = 1 - bob * 0.04;

      // Grounded soft shadow
      ctx.fillStyle = 'rgba(18, 16, 12, 0.34)';
      ctx.beginPath();
      ctx.ellipse(n.x, n.y + 2, 11.5 * shadowScale, 4.6 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(n.x, n.y - bob);

      // Animated boots underneath sprite during 6-frame walk cycle
      if (isWalking) {
        ctx.fillStyle = prof.boot;
        const leftFootY = -2 + Math.max(0, stride) * -2.2;
        const rightFootY = -2 + Math.max(0, -stride) * -2.2;
        const footSpread = n.facing === 'left' || n.facing === 'right' ? stride * 4.2 : 3.2;
        if (n.facing === 'left' || n.facing === 'right') {
          ctx.beginPath(); ctx.ellipse(-footSpread, leftFootY, 3.6, 2.2, 0, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(footSpread, rightFootY, 3.6, 2.2, 0, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.beginPath(); ctx.ellipse(-3.5, leftFootY, 3.0, 2.2, 0, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(3.5, rightFootY, 3.0, 2.2, 0, 0, Math.PI * 2); ctx.fill();
        }
      }

      // Directional rendering: flip horizontally for left, subtle 3/4 squash for side profile,
      // and back-cloak + hair overlay when facing North ('up') so NPCs never moonwalk!
      ctx.save();
      if (isWalking) ctx.rotate(stride * 0.032);
      if (n.facing === 'left') {
        ctx.scale(-0.94, 1);
      } else if (n.facing === 'right') {
        ctx.scale(0.94, 1);
      }
      ctx.drawImage(spr, -18, -46, 36, 48);

      // North-facing back cloak & hair detail so walking/looking North reads clearly from behind
      if (n.facing === 'up') {
        ctx.fillStyle = prof.cloak;
        ctx.beginPath();
        ctx.moveTo(-10, -29);
        ctx.lineTo(10, -29);
        ctx.lineTo(12, -8);
        ctx.lineTo(-12, -8);
        ctx.closePath();
        ctx.fill();
        // Cloak trim hem
        ctx.fillStyle = prof.trim;
        ctx.fillRect(-11.5, -11, 23, 2.5);
        // Back of head / hair crown
        ctx.fillStyle = prof.hair;
        ctx.beginPath();
        ctx.ellipse(0, -35, 7.5, 6.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.restore();

      // Subtle name tag on proximity
      if (playerDist < 110) {
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        const tw = ctx.measureText(n.name).width + 10;
        ctx.fillStyle = 'rgba(18,22,26,0.74)';
        ctx.fillRect(n.x - tw / 2, n.y - 59, tw, 13);
        ctx.fillStyle = '#ffe9b0';
        ctx.fillText(n.name, n.x, n.y - 49);
      }
    }

    // Directional & behavioral animal renderer (grounded feet, pecking chickens, swimming ducks)
    drawAnimal(ctx, images, a, reducedMotion) {
      const spr = images[a.sprite];
      if (!spr) return;
      const w = a.type === 'cow' ? 44 : 28;
      const h = a.type === 'cow' ? 38 : 26;
      const isWalking = a.state === 'walk';
      const bob = isWalking ? Math.abs(Math.sin(a.walkPhase || 0)) * (a.type === 'cow' ? 1.6 : 2.2) : 0;
      const peckTilt = a.state === 'peck' && !reducedMotion ? Math.max(0, Math.sin(this.time * 7 + a.bx)) * 0.24 : 0;

      if (a.water) {
        const rip = 13 + Math.sin(this.time * 3 + a.bx) * 2;
        ctx.strokeStyle = 'rgba(235, 248, 255, 0.5)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(a.x, a.y + 2, rip, 4.8, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(18, 16, 12, 0.28)';
        ctx.beginPath();
        ctx.ellipse(a.x, a.y + 2, w * 0.32, 4.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      ctx.translate(a.x, a.y - bob);
      if (a.facing === 'left') ctx.scale(-1, 1);
      if (peckTilt) ctx.rotate(peckTilt);
      ctx.drawImage(spr, -w / 2, -h + 6, w, h);
      ctx.restore();
    }
  }

  window.AnimationSystem = AnimationSystem;
  window.LARKFEN_NPC_SCHEDULES = NPC_SCHEDULES;
})();
