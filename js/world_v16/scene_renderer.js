// Lanterns of Larkfen v16.3 — 12-Layer Y-Sorted World Renderer
// Dynamically depth-sorts all independent objects, the player, and directional NPCs strictly by ground-contact Y.
(function () {
  class V16SceneRenderer {
    constructor(game) {
      this.game = game;
    }

    render(ctx, scene, timeSec) {
      const g = this.game;
      const images = g.images;
      const T = window.LARKFEN_V16_TEMPLATES.OBJECT_TEMPLATES;

      // LAYER 1: Clean bare base terrain (zero baked-in objects!)
      const bg = images['map_' + scene.id];
      if (bg && bg.naturalWidth) {
        ctx.drawImage(bg, 0, 0, scene.w, scene.h);
      } else {
        ctx.fillStyle = '#4e7844';
        ctx.fillRect(0, 0, scene.w, scene.h);
      }

      // LAYER 2: Animated water surface ripples along the south brook
      ctx.save();
      ctx.strokeStyle = 'rgba(215, 248, 255, 0.28)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 16; i++) {
        const rx = ((i * 94 + timeSec * 14) % (scene.w - 40)) + 20;
        const ry = 696 + (i % 3) * 18 + Math.sin(timeSec * 1.8 + i) * 2;
        const rw = 26 + (i % 4) * 8;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx + rw, ry);
        ctx.stroke();
      }
      ctx.restore();

      // LAYER 4: Soft ground-contact shadows for all independent objects (rendered below all grounded entities)
      ctx.save();
      for (const obj of scene.objects) {
        const tpl = T[obj.templateId];
        if (!tpl || !tpl.shadow) continue;
        const sh = tpl.shadow;
        ctx.fillStyle = `rgba(18, 26, 22, ${sh.opacity || 0.25})`;
        ctx.beginPath();
        ctx.ellipse(obj.x, obj.y + (sh.oy || 0), sh.rx, sh.ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // LAYERS 6–8: Dynamic Y-Sorted Queue (Objects + Player + 4-Dir NPCs sorted strictly by ground-contact Y!)
      const drawQueue = [];

      // Queue all independent transparent objects
      for (const obj of scene.objects) {
        const tpl = T[obj.templateId];
        if (!tpl) continue;
        drawQueue.push({
          sortY: obj.y,
          kind: 'object',
          draw: () => {
            const img = images[tpl.assetKey];
            if (!img || !img.naturalWidth) return;
            const dx = obj.x - tpl.w * tpl.anchorX;
            const dy = obj.y - tpl.h * tpl.anchorY;
            if (tpl.anim && tpl.anim.type === 'sway') {
              // Subtle gentle top-sway anchored at the trunk/root ground point
              const sway = Math.sin(timeSec * tpl.anim.speed + obj.x * 0.02) * tpl.anim.amp;
              ctx.save();
              ctx.translate(obj.x, obj.y);
              ctx.transform(1, 0, sway * 0.008, 1, 0, 0);
              ctx.drawImage(img, -tpl.w * tpl.anchorX, -tpl.h * tpl.anchorY, tpl.w, tpl.h);
              ctx.restore();
            } else {
              ctx.drawImage(img, Math.round(dx), Math.round(dy), tpl.w, tpl.h);
            }
          }
        });
      }

      // Queue Player (anchored at ground-contact feet: player.x, player.y)
      const p = g.state.player;
      drawQueue.push({
        sortY: p.y,
        kind: 'player',
        draw: () => {
          if (typeof g._drawPlayer === 'function') {
            g._drawPlayer(ctx);
          } else {
            // Fallback player draw using standard sprites anchored at feet
            const dir = p.dir || 'down';
            const frame = p.moving ? (Math.floor((p.animT || 0) * 8) % 2) : 0;
            let key = `p_${dir}_${frame}`;
            if (!p.moving && (dir === 'left' || dir === 'right') && images[`p_${dir}_idle`]) {
              key = `p_${dir}_idle`;
            }
            const spr = images[key] || images.p_down_0;
            ctx.save();
            ctx.fillStyle = 'rgba(20, 26, 22, 0.28)';
            ctx.beginPath();
            ctx.ellipse(p.x, p.y, 14, 6, 0, 0, Math.PI * 2);
            ctx.fill();
            if (spr && spr.naturalWidth) {
              const dw = 42, dh = 72;
              ctx.drawImage(spr, Math.round(p.x - dw / 2), Math.round(p.y - dh + 6), dw, dh);
            }
            ctx.restore();
          }
        }
      });

      // Queue v16.3 4-Direction NPCs (Mira & Pip)
      if (g.v16Npcs) {
        for (const npc of g.v16Npcs.npcs) {
          drawQueue.push({
            sortY: npc.y,
            kind: 'npc',
            draw: () => g.v16Npcs.drawNpc(ctx, npc, images)
          });
        }
      }

      // Strict ground-contact depth sort (lower Y renders behind, higher Y renders in front!)
      drawQueue.sort((a, b) => a.sortY - b.sortY);
      for (const item of drawQueue) item.draw();

      // LAYER 10–11: Animated lantern warm glow halos (driven dynamically by live lamppost/well objects!)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const obj of scene.objects) {
        const tpl = T[obj.templateId];
        if (!tpl || !tpl.light) continue;
        const lt = tpl.light;
        const flick = lt.flicker ? (0.90 + Math.sin(timeSec * 5.2 + obj.x * 0.13) * 0.10) : 1;
        const lx = obj.x + (lt.ox || 0);
        const ly = obj.y + (lt.oy || 0);
        const rad = lt.r * flick;
        const grad = ctx.createRadialGradient(lx, ly, 4, lx, ly, rad);
        grad.addColorStop(0, lt.color);
        grad.addColorStop(1, 'rgba(255,210,120,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(lx, ly, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Exit label pill at north path
      for (const ex of (scene.exits || [])) {
        ctx.save();
        ctx.font = '600 12px system-ui, -apple-system, sans-serif';
        const tw = ctx.measureText(ex.label).width;
        ctx.fillStyle = 'rgba(18, 25, 22, 0.78)';
        ctx.beginPath();
        ctx.roundRect(ex.x - tw / 2 - 10, ex.y - 12, tw + 20, 24, 10);
        ctx.fill();
        ctx.strokeStyle = 'rgba(244, 201, 107, 0.5)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = '#ffe9b0';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(ex.label, ex.x, ex.y);
        ctx.restore();
      }

      // Optional F8 Scene Editor overlay
      if (g.v16Editor && g.v16Editor.active) {
        g.v16Editor.drawOverlay(ctx);
      }
    }
  }

  window.LARKFEN_V16_RENDERER = { V16SceneRenderer };
})();
