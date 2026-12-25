// Lanterns of Larkfen v16.2 — Animated Water & Subtle Environmental Ambient System
// Strictly clips water effects to each region's waterZones (subtracting bridges & docks) so grass,
// bridges, and docks are never distorted. Includes directional currents, ripples, Belfry waterfall,
// rotating Starling Windmill blades, chimney smoke, lantern flicker, beehive bees, and drifting petals.
(function () {
  const REGION_WATER_STYLE = {
    village: { kind: 'river', flowX: 18, flowY: 3, waveColor: 'rgba(225,252,255,0.28)', shimmerColor: 'rgba(255,248,215,0.20)' },
    orchard: { kind: 'stream', flowX: -12, flowY: 20, waveColor: 'rgba(225,252,255,0.30)', shimmerColor: 'rgba(255,248,215,0.22)' },
    woods:   { kind: 'pond', flowX: 3.5, flowY: 1.5, waveColor: 'rgba(215,250,248,0.24)', shimmerColor: 'rgba(255,244,195,0.18)' },
    belfry:  { kind: 'ocean', flowX: -16, flowY: 8, waveColor: 'rgba(235,255,255,0.34)', shimmerColor: 'rgba(255,250,230,0.24)' }
  };

  const CHIMNEYS = {
    village: [{ x: 268, y: 78 }],
    orchard: [{ x: 262, y: 404 }],
    woods:   [{ x: 244, y: 108 }],
    belfry:  [{ x: 1204, y: 396 }]
  };

  const LANTERN_FLAMES = {
    village: [[592,150],[418,342],[560,452],[780,452],[922,332]],
    orchard: [[442,430],[436,568],[604,292],[720,308],[720,394],[938,390]],
    woods:   [[580,456]],
    belfry:  [[744,448],[832,464],[1056,356]]
  };

  class EnvironmentSystem {
    constructor() {
      this.rainRipples = [];
      for (let i = 0; i < 18; i++) {
        this.rainRipples.push({ x: Math.random() * 1344, y: Math.random() * 756, phase: Math.random() });
      }
      this.fishDisturb = { timer: 3.2, x: 480, y: 580, age: 99 };
      this.smokePuffs = [];
      for (let i = 0; i < 14; i++) {
        this.smokePuffs.push({ t: i / 14, drift: (Math.random() - 0.5) * 14 });
      }
      this.bees = [];
      for (let i = 0; i < 6; i++) {
        this.bees.push({ a: i * 1.05, r: 16 + (i % 3) * 10, spd: 1.8 + (i % 3) * 0.45, cx: 538 + (i % 2) * 28, cy: 556 + (i % 3) * 18 });
      }
    }

    _traceShape(ctx, s) {
      if (s.shape === 'poly' && s.pts && s.pts.length >= 3) {
        ctx.moveTo(s.pts[0][0], s.pts[0][1]);
        for (let i = 1; i < s.pts.length; i++) ctx.lineTo(s.pts[i][0], s.pts[i][1]);
        ctx.closePath();
      } else if (s.shape === 'circle') {
        ctx.moveTo(s.x + s.r, s.y);
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      } else {
        ctx.rect(s.x, s.y, s.w, s.h);
      }
    }

    // Drawn right AFTER the background map and BEFORE entities (strictly masked to waterZones minus bridges/docks)
    drawAnimatedWater(ctx, reg, nowSec, weather, reducedMotion, animals, bobberPos) {
      if (!reg || reg.type !== 'exterior' || !reg.waterZones || !reg.waterZones.length) return;
      const style = REGION_WATER_STYLE[reg.id] || REGION_WATER_STYLE.village;
      const motionScale = reducedMotion ? 0.25 : 1.0;

      ctx.save();
      // Build even-odd clip region: include waterZones, exclude bridges & docks so dry planks are NEVER animated
      ctx.beginPath();
      for (const wz of reg.waterZones) this._traceShape(ctx, wz);
      for (const br of (reg.bridges || [])) this._traceShape(ctx, br);
      for (const dk of (reg.docks || [])) this._traceShape(ctx, dk);
      ctx.clip('evenodd');

      // 1. Soft directional flowing current streaks
      ctx.lineCap = 'round';
      ctx.strokeStyle = style.waveColor;
      const t = nowSec * motionScale;
      const spacingX = style.kind === 'pond' ? 74 : 58;
      const spacingY = style.kind === 'ocean' ? 28 : 24;
      for (const wz of reg.waterZones) {
        let minX = wz.x ?? 0, minY = wz.y ?? 0, maxX = (wz.x ?? 0) + (wz.w ?? 0), maxY = (wz.y ?? 0) + (wz.h ?? 0);
        if (wz.shape === 'poly' && wz.pts) {
          minX = 1e9; minY = 1e9; maxX = -1e9; maxY = -1e9;
          for (const pt of wz.pts) {
            if (pt[0] < minX) minX = pt[0]; if (pt[1] < minY) minY = pt[1];
            if (pt[0] > maxX) maxX = pt[0]; if (pt[1] > maxY) maxY = pt[1];
          }
        }
        const spanW = Math.max(1, maxX - minX + spacingX);
        const spanH = Math.max(1, maxY - minY + spacingY);
        for (let y0 = minY; y0 < maxY; y0 += spacingY) {
          const rowShift = ((y0 * 13) % spacingX);
          for (let x0 = minX - spacingX; x0 < maxX + spacingX; x0 += spacingX) {
            const px = minX + ((((x0 + rowShift + t * style.flowX) - minX) % spanW) + spanW) % spanW;
            const py = minY + ((((y0 + t * style.flowY * 0.45) - minY) % spanH) + spanH) % spanH;
            const len = style.kind === 'ocean' ? 22 : (style.kind === 'pond' ? 12 : 17);
            const wob = Math.sin(t * 2.2 + px * 0.04 + py * 0.05) * 2.2;
            ctx.lineWidth = style.kind === 'ocean' ? 2.0 : 1.5;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.quadraticCurveTo(px + len * 0.5, py + wob, px + len, py + (style.flowY * 0.08));
            ctx.stroke();
          }
        }
      }

      // 2. Subtle sunlight shimmer glints
      ctx.fillStyle = style.shimmerColor;
      for (let i = 0; i < 16; i++) {
        const sx = ((i * 197 + Math.floor(t * 9) * 3) % reg.w);
        const sy = 160 + ((i * 113) % (reg.h - 180));
        const pulse = 0.5 + 0.5 * Math.sin(t * 3.0 + i * 1.7);
        if (pulse > 0.45) {
          ctx.beginPath();
          ctx.ellipse(sx, sy, 4 + pulse * 5, 1.6, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3. Belfry Ridge animated waterfall cascade & mist splash
      if (reg.id === 'belfry') {
        const wfX = 166, wfTop = 446, wfBot = 588;
        ctx.strokeStyle = 'rgba(240,254,255,0.52)';
        ctx.lineWidth = 3;
        for (let s = 0; s < 7; s++) {
          const sx = wfX - 24 + s * 8;
          const off = ((t * 92 + s * 23) % 44);
          for (let yy = wfTop + off; yy < wfBot; yy += 44) {
            ctx.beginPath();
            ctx.moveTo(sx, yy);
            ctx.lineTo(sx + 4, Math.min(wfBot, yy + 22));
            ctx.stroke();
          }
        }
        // Splash foam & mist rings at base of waterfall
        for (let k = 0; k < 3; k++) {
          const ph = (t * 0.9 + k * 0.33) % 1;
          ctx.strokeStyle = `rgba(242,254,255,${(1 - ph) * 0.55})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(wfX + 18, wfBot + 10, 14 + ph * 34, 6 + ph * 12, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // 4. Orchard stream mini-cascade ripples
      if (reg.id === 'orchard') {
        for (let k = 0; k < 2; k++) {
          const ph = (t * 1.1 + k * 0.5) % 1;
          ctx.strokeStyle = `rgba(240,254,255,${(1 - ph) * 0.45})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(738, 542, 10 + ph * 22, 4 + ph * 9, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // 5. Swimming duck ripples
      if (animals) {
        for (const a of animals) {
          if (a.region !== reg.id || !a.water) continue;
          const ph = (t * 0.85 + a.phase) % 1;
          ctx.strokeStyle = `rgba(245,255,255,${(1 - ph) * 0.55})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.ellipse(a.x, a.y + 3, 10 + ph * 16, 4 + ph * 6, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // 6. Fishing bobber ripples if active
      if (bobberPos) {
        const ph = (t * 1.4) % 1;
        ctx.strokeStyle = `rgba(255,248,210,${(1 - ph) * 0.65})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(bobberPos.x, bobberPos.y, 4 + ph * 18, 2 + ph * 8, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 7. Occasional gentle fish disturbance ripple
      if (!reducedMotion) {
        const fp = (t * 0.18) % 1;
        if (fp < 0.35) {
          const prog = fp / 0.35;
          const fx = reg.id === 'woods' ? 300 : reg.id === 'belfry' ? 420 : reg.id === 'orchard' ? 764 : 1190;
          const fy = reg.id === 'woods' ? 620 : reg.id === 'belfry' ? 684 : reg.id === 'orchard' ? 506 : 566;
          ctx.strokeStyle = `rgba(240,254,255,${(1 - prog) * 0.5})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.ellipse(fx, fy, 4 + prog * 18, 2 + prog * 7, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // 8. Raindrop impact rings during rainy weather
      if (weather === 'Rain' && !reducedMotion) {
        ctx.lineWidth = 1.2;
        for (const rr of this.rainRipples) {
          const ph = (t * 1.6 + rr.phase) % 1;
          ctx.strokeStyle = `rgba(235,250,255,${(1 - ph) * 0.55})`;
          ctx.beginPath();
          ctx.ellipse(rr.x, rr.y, 2 + ph * 12, 1 + ph * 5, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      ctx.restore();
    }

    // Subtle environmental ambient animations drawn AFTER entities (above roofs/lanterns)
    drawAmbientDetails(ctx, reg, nowSec, reducedMotion) {
      if (!reg || reg.type !== 'exterior') return;
      const t = nowSec * (reducedMotion ? 0.2 : 1.0);

      // 1. Rotating subtle wooden Windmill sails shadow/highlight in Starling Orchard
      if (reg.id === 'orchard' && !reducedMotion) {
        const cx = 358, cy = 104;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * 0.42);
        ctx.strokeStyle = 'rgba(255,238,195,0.22)';
        ctx.lineWidth = 4;
        for (let i = 0; i < 4; i++) {
          ctx.rotate(Math.PI / 2);
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -68); ctx.stroke();
        }
        ctx.restore();
      }

      // 2. Soft chimney smoke puffs
      const chims = CHIMNEYS[reg.id] || [];
      if (chims.length && !reducedMotion) {
        for (const ch of chims) {
          for (let i = 0; i < 5; i++) {
            const ph = (t * 0.24 + i * 0.2) % 1;
            const px = ch.x + Math.sin(t + i * 1.3) * 8 + ph * 18;
            const py = ch.y - ph * 46;
            const alpha = Math.sin(ph * Math.PI) * 0.26;
            ctx.fillStyle = `rgba(242,240,234,${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(px, py, 5 + ph * 10, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // 3. Tiny orbiting bees near Orchard beehives
      if (reg.id === 'orchard' && !reducedMotion) {
        for (const b of this.bees) {
          const ang = t * b.spd + b.a;
          const bx = b.cx + Math.cos(ang) * b.r;
          const by = b.cy + Math.sin(ang * 1.4) * (b.r * 0.55);
          ctx.fillStyle = '#f8d24a';
          ctx.beginPath(); ctx.arc(bx, by, 2.0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.75)';
          ctx.beginPath(); ctx.arc(bx - 1, by - 1.5, 1.3, 0, Math.PI * 2); ctx.fill();
        }
      }

      // 4. Warm lantern flame micro-flicker
      const flames = LANTERN_FLAMES[reg.id] || [];
      for (let i = 0; i < flames.length; i++) {
        const [lx, ly] = flames[i];
        const fl = 0.86 + 0.14 * Math.sin(t * 7.5 + i * 2.1);
        const r = 13 * fl;
        const g = ctx.createRadialGradient(lx, ly, 1, lx, ly, r);
        g.addColorStop(0, 'rgba(255,244,188,0.42)');
        g.addColorStop(1, 'rgba(255,204,96,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(lx, ly, r, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  window.EnvironmentSystem = EnvironmentSystem;
})();
