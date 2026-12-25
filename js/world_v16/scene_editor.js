// Lanterns of Larkfen v16.3 — Internal Developer Scene Editor (Toggle with F8; hidden during normal play)
// Allows placing, moving, deleting, inspecting ground anchors & collision footprints, and exporting scene JSON.
(function () {
  class V16SceneEditor {
    constructor(game) {
      this.game = game;
      this.active = false;
      this.selectedId = null;
      this.placeTemplateId = null;
      this.dragging = false;
      this.dragOffset = { x: 0, y: 0 };
      this.panelEl = null;
      this._buildPanel();
    }

    _buildPanel() {
      const el = document.createElement('div');
      el.id = 'v16-scene-editor';
      el.style.cssText = [
        'position:fixed', 'top:62px', 'right:12px', 'width:236px', 'z-index:68',
        'background:rgba(16,22,20,0.94)', 'border:1px solid rgba(235,198,120,0.45)',
        'border-radius:12px', 'padding:10px 12px', 'color:#f5ebd6',
        'font:12px/1.4 system-ui,-apple-system,sans-serif', 'display:none',
        'box-shadow:0 10px 28px rgba(0,0,0,0.45)', 'max-height:78vh', 'overflow-y:auto'
      ].join(';');
      document.body.appendChild(el);
      this.panelEl = el;
    }

    toggle(force) {
      const next = typeof force === 'boolean' ? force : !this.active;
      this.active = next;
      if (this.panelEl) this.panelEl.style.display = this.active ? 'block' : 'none';
      if (this.active) this.renderPanel();
    }

    getScene() {
      const reg = this.game && this.game.region ? this.game.region() : null;
      return (reg && reg.isV16Layered) ? reg : null;
    }

    getSelectedObject() {
      const sc = this.getScene();
      if (!sc || !this.selectedId) return null;
      return sc.objects.find(o => o.id === this.selectedId) || null;
    }

    removeObjectById(id) {
      const sc = this.getScene();
      if (!sc) return false;
      const idx = sc.objects.findIndex(o => o.id === id);
      if (idx === -1) return false;
      sc.objects.splice(idx, 1);
      if (this.selectedId === id) this.selectedId = null;
      this.renderPanel();
      return true;
    }

    moveObjectById(id, nx, ny) {
      const sc = this.getScene();
      if (!sc) return false;
      const obj = sc.objects.find(o => o.id === id);
      if (!obj) return false;
      obj.x = Math.round(nx);
      obj.y = Math.round(ny);
      this.renderPanel();
      return true;
    }

    placeObject(templateId, x, y) {
      const sc = this.getScene();
      const tpl = window.LARKFEN_V16_TEMPLATES.OBJECT_TEMPLATES[templateId];
      if (!sc || !tpl) return null;
      const id = `obj_${templateId}_${Date.now().toString(36).slice(-4)}`;
      const inst = { id, templateId, x: Math.round(x), y: Math.round(y), label: tpl.name };
      sc.objects.push(inst);
      this.selectedId = id;
      this.placeTemplateId = null;
      this.renderPanel();
      return inst;
    }

    hitTestObject(wx, wy) {
      const sc = this.getScene();
      if (!sc) return null;
      const T = window.LARKFEN_V16_TEMPLATES.OBJECT_TEMPLATES;
      // Search top-most (highest groundY) first
      const sorted = [...sc.objects].sort((a, b) => b.y - a.y);
      for (const obj of sorted) {
        const tpl = T[obj.templateId];
        if (!tpl) continue;
        const left = obj.x - tpl.w * tpl.anchorX;
        const top = obj.y - tpl.h * tpl.anchorY;
        if (wx >= left && wx <= left + tpl.w && wy >= top && wy <= top + tpl.h) {
          return obj;
        }
      }
      return null;
    }

    onPointerDown(wx, wy) {
      if (!this.active || !this.getScene()) return false;
      if (this.placeTemplateId) {
        this.placeObject(this.placeTemplateId, wx, wy);
        return true;
      }
      const hit = this.hitTestObject(wx, wy);
      if (hit) {
        this.selectedId = hit.id;
        this.dragging = true;
        this.dragOffset = { x: hit.x - wx, y: hit.y - wy };
        this.renderPanel();
        return true;
      }
      this.selectedId = null;
      this.renderPanel();
      return false;
    }

    onPointerMove(wx, wy) {
      if (!this.active || !this.dragging || !this.selectedId) return false;
      this.moveObjectById(this.selectedId, wx + this.dragOffset.x, wy + this.dragOffset.y);
      return true;
    }

    onPointerUp() {
      if (!this.dragging) return false;
      this.dragging = false;
      return true;
    }

    renderPanel() {
      if (!this.panelEl || !this.active) return;
      const sc = this.getScene();
      if (!sc) {
        this.panelEl.innerHTML = `<div style="font-weight:700;color:#f4c96b">Scene Editor (F8)</div><div style="opacity:.8;margin-top:4px">Enter the v16.3 Wishing Well Plaza Prototype to edit layered objects.</div>`;
        return;
      }
      const sel = this.getSelectedObject();
      const T = window.LARKFEN_V16_TEMPLATES.OBJECT_TEMPLATES;
      const tplButtons = Object.values(T).map(t => {
        const active = this.placeTemplateId === t.id;
        return `<button data-place="${t.id}" style="padding:4px 6px;border-radius:6px;border:1px solid ${active?'#f4c96b':'rgba(255,255,255,0.18)'};background:${active?'rgba(244,201,107,0.22)':'rgba(255,255,255,0.06)'};color:#f5ebd6;cursor:pointer;font-size:11px;text-align:left">+ ${t.name}</button>`;
      }).join('');

      this.panelEl.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
          <strong style="color:#f4c96b">v16.3 Scene Editor (F8)</strong>
          <button id="ed-close" style="background:none;border:none;color:#ccc;cursor:pointer;font-size:14px">✕</button>
        </div>
        <div style="font-size:11px;opacity:.82;margin-bottom:8px">
          Click any object to select &amp; drag.<br>Objects in scene: <strong>${sc.objects.length}</strong>
        </div>
        ${sel ? `
          <div style="background:rgba(244,201,107,0.12);border:1px solid rgba(244,201,107,0.35);border-radius:8px;padding:7px;margin-bottom:8px">
            <div style="font-weight:700;color:#ffe29b">${sel.label || sel.templateId}</div>
            <div style="font-size:11px;opacity:.85">Anchor: (${sel.x}, ${sel.y}) · ID: ${sel.id}</div>
            <div style="display:flex;gap:6px;margin-top:6px">
              <button id="ed-del" style="flex:1;padding:4px 6px;border-radius:6px;border:1px solid #e06c6c;background:rgba(224,108,108,0.22);color:#ffd5d5;cursor:pointer;font-size:11px">Remove Object</button>
            </div>
          </div>
        ` : ''}
        <div style="font-weight:600;margin-bottom:4px;font-size:11px;color:#cfd8d3">Place Object Template:</div>
        <div style="display:grid;grid-template-columns:1fr;gap:4px;margin-bottom:8px">${tplButtons}</div>
        <div style="display:flex;gap:5px;flex-wrap:wrap">
          <button id="ed-f9" style="flex:1;padding:5px;border-radius:6px;border:1px solid rgba(255,255,255,0.2);background:rgba(255,255,255,0.08);color:#fff;cursor:pointer;font-size:11px">Toggle F9</button>
          <button id="ed-reset" style="flex:1;padding:5px;border-radius:6px;border:1px solid rgba(255,255,255,0.2);background:rgba(255,255,255,0.08);color:#fff;cursor:pointer;font-size:11px">Reset Plaza</button>
          <button id="ed-export" style="width:100%;padding:5px;border-radius:6px;border:1px solid rgba(126,201,199,0.5);background:rgba(126,201,199,0.16);color:#d9f7f6;cursor:pointer;font-size:11px">Copy Scene JSON</button>
        </div>
      `;

      this.panelEl.querySelector('#ed-close').onclick = () => this.toggle(false);
      const delBtn = this.panelEl.querySelector('#ed-del');
      if (delBtn) delBtn.onclick = () => this.removeObjectById(this.selectedId);
      this.panelEl.querySelectorAll('[data-place]').forEach(btn => {
        btn.onclick = () => {
          const tid = btn.getAttribute('data-place');
          this.placeTemplateId = (this.placeTemplateId === tid) ? null : tid;
          this.renderPanel();
        };
      });
      this.panelEl.querySelector('#ed-f9').onclick = () => {
        if (this.game && this.game.state && this.game.state.settings) {
          this.game.state.settings.devCollisionOverlay = !this.game.state.settings.devCollisionOverlay;
        }
      };
      this.panelEl.querySelector('#ed-reset').onclick = () => {
        sc.objects = window.LARKFEN_V16_PLAZA.createInitialPlazaObjects();
        this.selectedId = null;
        this.renderPanel();
      };
      this.panelEl.querySelector('#ed-export').onclick = () => {
        const json = JSON.stringify({ id: sc.id, objects: sc.objects }, null, 2);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(json).catch(() => {});
        }
        if (this.game && this.game.toast) this.game.toast('Copied v16.3 scene JSON to clipboard!');
      };
    }

    drawOverlay(ctx) {
      if (!this.active) return;
      const sc = this.getScene();
      if (!sc) return;
      const T = window.LARKFEN_V16_TEMPLATES.OBJECT_TEMPLATES;
      ctx.save();
      for (const obj of sc.objects) {
        const tpl = T[obj.templateId];
        if (!tpl) continue;
        const isSel = obj.id === this.selectedId;
        const left = obj.x - tpl.w * tpl.anchorX;
        const top = obj.y - tpl.h * tpl.anchorY;
        if (isSel) {
          ctx.strokeStyle = '#ffe066';
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 3]);
          ctx.strokeRect(left, top, tpl.w, tpl.h);
          ctx.setLineDash([]);
        }
        // Ground-contact anchor crosshair
        ctx.strokeStyle = isSel ? '#ffe066' : 'rgba(130,236,245,0.75)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(obj.x - 6, obj.y); ctx.lineTo(obj.x + 6, obj.y);
        ctx.moveTo(obj.x, obj.y - 6); ctx.lineTo(obj.x, obj.y + 6);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  window.LARKFEN_V16_EDITOR = { V16SceneEditor };
})();
