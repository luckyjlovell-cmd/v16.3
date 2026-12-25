// Lanterns of Larkfen v15.2 — Unified Mobile-Landscape UI, Title Screen, Menus, Dialogue, Shops, Fishing & Duel
(function () {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  class MenuUI {
    constructor(api) {
      this.api = api;
      this.activeMenuTab = 'inventory';
      this.invCategory = 'all';
      this.invSort = 'rarity';
      this.selectedItemId = null;
      this.menuOpen = false;
      this.modalOpen = false;
      this.dialogueTimer = null;
      this.duelState = null;
    }

    isPaused() {
      const titleEl = document.getElementById('title-screen');
      const titleVisible = titleEl && !titleEl.classList.contains('hidden');
      return titleVisible || this.menuOpen || this.modalOpen || this.api.fishing.active;
    }

    // ====== TITLE SCREEN ======
    renderTitleScreen() {
      const el = document.getElementById('title-screen');
      const slots = window.SaveManager.listSlots();
      const recentId = window.SaveManager.getMostRecentSlot();
      const recent = recentId ? slots.find(x => x.id === recentId && !x.empty) : null;
      const continueBtn = recent
        ? `<button class="btn primary big" id="btn-continue">▶ Continue · ${esc(recent.slotName)} (${esc(recent.playerName)} · ${recent.echoes}/8 Echoes)</button>`
        : '';

      const slotCards = slots.map(s => `
        <div class="slot-card ${s.empty ? 'empty' : ''}">
          <div class="slot-head">
            <strong>${esc(s.slotName || s.id.replace("_", " ").toUpperCase())}</strong>
            <span class="tag">${s.id.replace('_', ' ').toUpperCase()}</span>
          </div>
          ${s.empty
            ? `<div class="muted">Empty save slot</div>
               <div class="row-gap"><button class="btn small primary" data-new-slot="${s.id}">Start Here</button></div>`
            : `<div class="slot-meta">${esc(s.playerName)} · ${esc(s.region)} · ✦ ${s.echoes}/8 · 🪙 ${s.coins} · Act ${s.act || 1} · Day ${s.day}</div>
               <div class="row-gap">
                 <button class="btn small primary" data-load-slot="${s.id}">Load</button>
                 <button class="btn small" data-new-slot="${s.id}">New</button>
               </div>`
          }
        </div>
      `).join('');

      el.innerHTML = `
        <div class="title-card">
          <div class="title-badge">v16.3 · Living World RPG + Wishing Well Plaza Prototype</div>
          <h1>Lanterns of Larkfen</h1>
          <p class="title-sub">Carry Elias’s brass lantern into Larkfen Valley. Uncover five acts of mystery, explore illustrated interiors, solve ancient Glass-Weaver puzzles, and decide the fate of the valley’s light.</p>
          <div class="title-actions">
            ${continueBtn}
            <button class="btn ${recent ? '' : 'primary'} big" id="btn-new-adv">✦ New Adventure</button>
            <button class="btn big" id="btn-v16-proto">✦ v16.3 Wishing Well Prototype</button>
            <button class="btn" id="btn-import-title">⤓ Import Save</button>
          </div>
          <div class="slot-grid">${slotCards}</div>
          <div class="title-foot">Offline-ready · Auto-Save + Rolling Backups · Mobile Landscape &amp; Desktop</div>
        </div>
      `;
      el.classList.remove('hidden');

      el.querySelector('#btn-continue')?.addEventListener('click', () => {
        this.api.audio.init();
        this.api.loadSlot(recent.id);
        el.classList.add('hidden');
      });
      el.querySelector('#btn-v16-proto')?.addEventListener('click', () => {
        this.api.audio.init();
        this.api.launchV16Prototype();
      });
      el.querySelector('#btn-new-adv')?.addEventListener('click', () => {
        this.openNewGameConfirm(recent ? 'slot_1' : 'slot_1');
      });
      el.querySelector('#btn-import-title')?.addEventListener('click', () => this.triggerImportFile());
      el.querySelectorAll('[data-load-slot]').forEach(b => b.addEventListener('click', () => {
        this.api.audio.init();
        this.api.loadSlot(b.dataset.loadSlot);
        el.classList.add('hidden');
      }));
      el.querySelectorAll('[data-new-slot]').forEach(b => b.addEventListener('click', () => {
        this.openNewGameConfirm(b.dataset.newSlot);
      }));
    }

    openNewGameConfirm(slotId) {
      const existing = window.SaveManager.listSlots().find(s => s.id === slotId);
      const warn = existing && !existing.empty
        ? `<p class="warn-box">⚠️ Slot <strong>${esc(existing.slotName)}</strong> already has saved progress (${esc(existing.playerName)}, Day ${existing.day}). Starting a new adventure will overwrite this slot (a backup copy is kept automatically).</p>`
        : '';
      this.openModal('Start New Adventure', `
        ${warn}
        <label class="field">Wayfinder Name
          <input id="ng-name" type="text" maxlength="18" value="Rowan" />
        </label>
        <label class="field">Save Slot Label
          <input id="ng-slot-name" type="text" maxlength="24" value="Larkfen Journey" />
        </label>
        <label class="field">Cloak Tint
          <select id="ng-cloak">
            <option value="default">Crimson Traveler (Classic)</option>
            <option value="forest">Mossy Forest</option>
            <option value="indigo">Starlight Indigo</option>
            <option value="amber">Lantern Amber</option>
          </select>
        </label>
        <div class="row-gap end">
          <button class="btn" id="ng-cancel">Cancel</button>
          <button class="btn primary" id="ng-confirm">Begin Adventure</button>
        </div>
      `);
      document.getElementById('ng-cancel').onclick = () => this.closeModal();
      document.getElementById('ng-confirm').onclick = () => {
        const pname = (document.getElementById('ng-name').value || 'Rowan').trim();
        const sname = (document.getElementById('ng-slot-name').value || 'Larkfen Journey').trim();
        const cloak = document.getElementById('ng-cloak').value;
        this.closeModal();
        this.api.audio.init();
        this.api.startNewGame(slotId, sname, pname, cloak);
        document.getElementById('title-screen').classList.add('hidden');
      };
    }

    // ====== HAMBURGER PAUSE MENU ======
    openMenu(tab = null) {
      if (tab) this.activeMenuTab = tab;
      this.menuOpen = true;
      this.api.audio.sfx('click');
      const ov = document.getElementById('menu-overlay');
      ov.classList.remove('hidden');
      this.renderMenu();
    }

    closeMenu() {
      this.menuOpen = false;
      document.getElementById('menu-overlay').classList.add('hidden');
    }

    toggleMenu(tab = null) {
      if (this.menuOpen && (!tab || tab === this.activeMenuTab)) this.closeMenu();
      else this.openMenu(tab || this.activeMenuTab);
    }

    renderMenu() {
      const tabs = [
        ['inventory', '🎒 Bag'],
        ['equipment', '🧭 Gear'],
        ['quests',    '📜 Quests'],
        ['map',       '🗺️ Map'],
        ['fishing',   '🐟 Fish'],
        ['echoes',    '✦ Echoes'],
        ['villagers', '💛 Folks'],
        ['character', '⭐ Stats'],
        ['craft',     '🍲 Craft'],
        ['saves',     '💾 Saves'],
        ['settings',  '⚙️ Options']
      ];
      const nav = document.getElementById('menu-tabs');
      nav.innerHTML = tabs.map(([id, lbl]) =>
        `<button class="tab-btn ${this.activeMenuTab === id ? 'active' : ''}" data-tab="${id}">${lbl}</button>`
      ).join('');
      nav.querySelectorAll('.tab-btn').forEach(b => b.onclick = () => {
        this.activeMenuTab = b.dataset.tab;
        this.api.audio.sfx('click');
        this.renderMenu();
      });

      const body = document.getElementById('menu-body');
      const t = this.activeMenuTab;
      if (t === 'inventory') this._renderInventory(body);
      else if (t === 'equipment') this._renderEquipment(body);
      else if (t === 'quests') this._renderQuests(body);
      else if (t === 'map') this._renderWorldMap(body);
      else if (t === 'fishing') this._renderFishingJournal(body);
      else if (t === 'echoes') this._renderEchoes(body);
      else if (t === 'villagers') this._renderVillagers(body);
      else if (t === 'character') this._renderCharacter(body);
      else if (t === 'craft') this._renderCraft(body);
      else if (t === 'saves') this._renderSaves(body);
      else if (t === 'settings') this._renderSettings(body);
    }

    _renderInventory(body) {
      const db = window.LARKFEN_DB;
      const st = this.api.state;
      const rRank = { legendary: 5, epic: 4, rare: 3, uncommon: 2, common: 1 };
      let list = st.inventory.map(e => ({ ...e, def: db.ITEMS[e.id] })).filter(x => x.def);
      if (this.invCategory !== 'all') list = list.filter(x => x.def.category === this.invCategory);
      list.sort((a, b) => {
        if (this.invSort === 'rarity') return (rRank[b.def.rarity] || 0) - (rRank[a.def.rarity] || 0);
        if (this.invSort === 'value') return (b.def.value || 0) - (a.def.value || 0);
        return a.def.name.localeCompare(b.def.name);
      });

      const sel = list.find(x => x.id === this.selectedItemId) || list[0] || null;
      if (sel) this.selectedItemId = sel.id;

      body.innerHTML = `
        <div class="subbar">
          <div class="pills">
            ${['all','equipment','keepsake','fish','forage','crafted','bait'].map(c =>
              `<button class="pill ${this.invCategory === c ? 'active' : ''}" data-cat="${c}">${c[0].toUpperCase()+c.slice(1)}</button>`
            ).join('')}
          </div>
          <select id="inv-sort" class="mini-select">
            <option value="rarity" ${this.invSort==='rarity'?'selected':''}>Sort: Rarity</option>
            <option value="value" ${this.invSort==='value'?'selected':''}>Sort: Value</option>
            <option value="name" ${this.invSort==='name'?'selected':''}>Sort: Name</option>
          </select>
        </div>
        <div class="split-2">
          <div class="item-grid">
            ${list.length ? list.map(x => {
              const r = db.RARITY[x.def.rarity] || db.RARITY.common;
              const isEq = Object.values(st.equipment).includes(x.id);
              return `<button class="item-tile ${sel && sel.id === x.id ? 'selected' : ''}" data-item="${x.id}" style="border-color:${r.color}">
                <span class="it-ico">${x.def.icon}</span>
                <span class="it-name">${esc(x.def.name)}</span>
                <span class="it-qty">${isEq ? 'EQ' : (x.qty > 1 ? '×' + x.qty : '')}</span>
              </button>`;
            }).join('') : '<div class="muted">No items in this category yet.</div>'}
          </div>
          <div class="inspect-pane">
            ${sel ? this._renderItemInspect(sel) : '<div class="muted">Select an item to inspect its details.</div>'}
          </div>
        </div>
      `;

      body.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { this.invCategory = b.dataset.cat; this.renderMenu(); });
      body.querySelector('#inv-sort').onchange = e => { this.invSort = e.target.value; this.renderMenu(); };
      body.querySelectorAll('[data-item]').forEach(b => b.onclick = () => { this.selectedItemId = b.dataset.item; this.renderMenu(); });
      this._wireInspectActions(body, sel);
    }

    _renderItemInspect(entry) {
      const def = entry.def;
      const r = window.LARKFEN_DB.RARITY[def.rarity] || window.LARKFEN_DB.RARITY.common;
      const st = this.api.state;
      const isEq = def.equipSlot && st.equipment[def.equipSlot] === def.id;
      const btns = [];
      if (def.equipSlot) btns.push(`<button class="btn primary small" data-act="equip">${isEq ? 'Equipped' : 'Equip'}</button>`);
      if (def.useEffect) btns.push(`<button class="btn primary small" data-act="use">Use</button>`);
      if (def.id === 'cedar_whistle' && st.worldFlags.catAdopted) {
        btns.push(`<button class="btn primary small" data-act="toggle_cat">${st.worldFlags.catFollowing ? 'Send Pippin Home' : 'Call Pippin'}</button>`);
      }
      if (def.category === 'fish') {
        btns.push(`<button class="btn small" data-act="trophy">Set Cottage Trophy</button>`);
        btns.push(`<button class="btn small" data-act="release">Release (+Compassion)</button>`);
      }
      if (def.category !== 'keepsake' && !isEq) {
        btns.push(`<button class="btn small" data-act="sell">Quick Sell (+${def.value}🪙)</button>`);
      }
      return `
        <div class="inspect-head">
          <span class="big-ico">${def.icon}</span>
          <div>
            <h3>${esc(def.name)}</h3>
            <span class="rarity-badge" style="color:${r.color}">${r.label} · ${def.category}</span>
          </div>
        </div>
        <p>${esc(def.desc)}</p>
        <div class="kv"><span>Quantity</span><strong>${entry.qty}</strong></div>
        <div class="kv"><span>Value</span><strong>🪙 ${def.value}</strong></div>
        ${def.bonus ? `<div class="kv"><span>Bonuses</span><strong>${Object.entries(def.bonus).map(([k,v])=>`${k}: ${v}`).join(', ')}</strong></div>` : ''}
        <div class="row-gap" style="margin-top:10px">${btns.join('')}</div>
      `;
    }

    _wireInspectActions(body, sel) {
      if (!sel) return;
      body.querySelectorAll('[data-act]').forEach(b => b.onclick = () => {
        const act = b.dataset.act;
        const st = this.api.state;
        if (act === 'equip' && sel.def.equipSlot) {
          st.equipment[sel.def.equipSlot] = sel.id;
          this.api.toast(`Equipped ${sel.def.name}!`);
          this.api.autoSave('equip');
        } else if (act === 'use') {
          this.api.useConsumable(sel.id);
        } else if (act === 'toggle_cat') {
          st.worldFlags.catFollowing = !st.worldFlags.catFollowing;
          this.api.toast(st.worldFlags.catFollowing ? '🐱 Pippin trots to your side!' : '🐱 Pippin heads back to the village.');
        } else if (act === 'trophy') {
          st.fishing.trophyFish = sel.def.fishId;
          this.api.toast(`🏆 Mounted ${sel.def.name} on your Cottage Trophy Wall!`);
        } else if (act === 'release') {
          this.api.removeItem(sel.id, 1);
          st.personality.compassion += 1;
          this.api.toast(`🌊 Released ${sel.def.name} back to the waters (+1 Compassion).`);
        } else if (act === 'sell') {
          this.api.removeItem(sel.id, 1);
          this.api.addCoins(sel.def.value);
          this.api.toast(`Sold ${sel.def.name} for +${sel.def.value} coins.`);
        }
        this.renderMenu();
      });
    }

    _renderEquipment(body) {
      const db = window.LARKFEN_DB;
      const st = this.api.state;
      const slots = [['rod','🎣 Fishing Rod'],['lure','🪱 Lure / Bait'],['boots','🥾 Boots'],['charm','✨ Charm']];
      body.innerHTML = `
        <div class="split-2">
          <div class="card-col">
            <h3>Equipped Gear</h3>
            ${slots.map(([slot, label]) => {
              const eqId = st.equipment[slot];
              const item = eqId ? db.ITEMS[eqId] : null;
              const options = st.inventory.map(e => db.ITEMS[e.id]).filter(d => d && d.equipSlot === slot);
              return `<div class="eq-row">
                <div><strong>${label}</strong><div class="muted">${item ? `${item.icon} ${esc(item.name)}` : 'None'}</div></div>
                <select class="mini-select" data-eq-slot="${slot}">
                  <option value="">None</option>
                  ${options.map(o => `<option value="${o.id}" ${eqId===o.id?'selected':''}>${esc(o.name)}</option>`).join('')}
                </select>
              </div>`;
            }).join('')}
          </div>
          <div class="card-col">
            <h3>Wayfinder Appearance</h3>
            <label class="field">Name
              <input id="cust-name" type="text" maxlength="18" value="${esc(st.player.name)}" />
            </label>
            <label class="field">Cloak Tint
              <select id="cust-cloak">
                <option value="default" ${st.player.cloakTint==='default'?'selected':''}>Crimson Traveler</option>
                <option value="forest" ${st.player.cloakTint==='forest'?'selected':''}>Mossy Forest</option>
                <option value="indigo" ${st.player.cloakTint==='indigo'?'selected':''}>Starlight Indigo</option>
                <option value="amber" ${st.player.cloakTint==='amber'?'selected':''}>Lantern Amber</option>
              </select>
            </label>
            <button class="btn primary small" id="btn-save-cust">Apply Appearance</button>
          </div>
        </div>
      `;
      body.querySelectorAll('[data-eq-slot]').forEach(sel => sel.onchange = () => {
        st.equipment[sel.dataset.eqSlot] = sel.value || null;
        this.api.toast('Equipment updated!');
        this.api.autoSave('equip');
        this.renderMenu();
      });
      body.querySelector('#btn-save-cust').onclick = () => {
        st.player.name = (body.querySelector('#cust-name').value || 'Rowan').trim();
        st.player.cloakTint = body.querySelector('#cust-cloak').value;
        this.api.toast('Appearance updated!');
        this.api.autoSave('customize');
      };
    }

    _renderQuests(body) {
      const qs = window.LARKFEN_QUESTS.QUESTS;
      const st = this.api.state;
      const cards = Object.values(qs).map(q => {
        const done = st.quests.completed.includes(q.id);
        const tracked = st.quests.tracked === q.id;
        return `<div class="list-card ${done ? 'done' : ''}">
          <div class="slot-head">
            <strong>${done ? '✅ ' : (q.type === 'main' ? '✦ ' : '◈ ')}${esc(q.title)}</strong>
            <span class="tag">${q.type.toUpperCase()}</span>
          </div>
          <p class="muted">${esc(q.desc)}</p>
          <div class="kv"><span>Progress</span><strong>${esc(q.getStatus(st))}</strong></div>
          <div class="row-gap">
            <span class="muted">Reward: 🪙 ${q.rewardCoins} · +${q.rewardXp} XP</span>
            ${!done ? `<button class="btn small ${tracked?'primary':''}" data-track="${q.id}">${tracked ? 'Tracked' : 'Track'}</button>` : ''}
          </div>
        </div>`;
      }).join('');
      body.innerHTML = `<div class="stack">${cards}</div>`;
      body.querySelectorAll('[data-track]').forEach(b => b.onclick = () => {
        st.quests.tracked = b.dataset.track;
        this.api.updateHUD();
        this.renderMenu();
      });
    }

    _renderWorldMap(body) {
      const regs = window.LARKFEN_WORLD.REGIONS;
      const st = this.api.state;
      const extIds = ['village', 'orchard', 'woods', 'belfry'];
      const cards = extIds.map(id => {
        const r = regs[id];
        const disc = st.discoveredRegions.includes(id);
        const ecFound = r.echoes.filter(e => st.echoes.includes(e)).length;
        const chFound = r.chests.filter(c => st.chests.includes(c.id)).length;
        const isHere = st.player.region === id;
        return `<div class="map-card ${disc ? '' : 'locked'}">
          <img src="${window.LARKFEN_ASSETS.maps[id]}" alt="${esc(r.name)}" />
          <div class="map-info">
            <div class="slot-head"><strong>${esc(r.name)}</strong>${isHere ? '<span class="tag">HERE</span>' : ''}</div>
            <p class="muted">${esc(r.mapDesc)}</p>
            <div class="slot-meta">✦ Echoes ${ecFound}/${r.echoes.length}${st.settings.showTreasureMarkers ? ` · 🧰 Chests ${chFound}/${r.chests.length}` : ''}</div>
            <div class="row-gap">
              ${disc && !isHere
                ? `<button class="btn small primary" data-travel="${id}">Fast Travel</button>`
                : (isHere ? '<span class="muted">Current Region</span>' : '<span class="muted">Explore on foot to unlock fast travel</span>')}
            </div>
          </div>
        </div>`;
      }).join('');
      body.innerHTML = `<div class="map-grid">${cards}</div>`;
      body.querySelectorAll('[data-travel]').forEach(b => b.onclick = () => {
        const r = regs[b.dataset.travel];
        this.closeMenu();
        this.api.transitionTo(r.id, r.fastTravel.x, r.fastTravel.y);
        this.api.toast(`🗺️ Fast traveled to ${r.name}`);
      });
    }

    _renderFishingJournal(body) {
      const db = window.LARKFEN_DB;
      const st = this.api.state;
      const recs = st.fishing.records || {};
      const cards = db.FISH_SPECIES.map(f => {
        const rec = recs[f.id];
        const r = db.RARITY[f.rarity] || db.RARITY.common;
        return `<div class="fish-card ${rec ? '' : 'undiscovered'}">
          <div class="fish-art">${rec ? window.fishSVG(f) : `<div class="fish-q" style="filter:brightness(0) invert(1) opacity(0.22)">${window.fishSVG(f)}</div>`}</div>
          <div>
            <div class="slot-head"><strong>${rec ? esc(f.name) : '???'}</strong><span style="color:${r.color};font-size:11px">${r.label}</span></div>
            <div class="muted" style="font-size:11px">Waters: ${f.regions.join(', ')} · Time: ${f.time || (f.nightOnly ? "Night" : "Any")} · Weather: ${f.weather || (f.rainOnly ? "Rain" : "Any")}</div>
            ${rec
              ? `<div class="slot-meta">Caught: ${rec.count} · Best: ${rec.maxCm} cm / ${rec.maxKg} kg · 🪙 ${f.value}</div>`
              : `<div class="muted" style="font-size:11px">Not caught yet</div>`}
          </div>
        </div>`;
      }).join('');
      body.innerHTML = `
        <div class="subbar"><strong>Species Discovered: ${Object.keys(recs).length} / ${db.FISH_SPECIES.length}</strong><span>Total Caught: ${st.fishing.totalCaught || 0}</span></div>
        <div class="fish-grid">${cards}</div>
      `;
    }

    _renderEchoes(body) {
      const mems = window.LARKFEN_WORLD.ECHO_MEMORIES;
      const story = window.LARKFEN_STORY || {};
      const st = this.api.state;
      const cards = Object.values(mems).map(m => {
        const got = st.echoes.includes(m.id);
        const note = st.story?.echoNotes?.[m.id];
        return `<div class="list-card ${got ? '' : 'locked'}">
          <div class="slot-head">
            <strong>${got ? '✦ ' + esc(m.title) : '✦ Undiscovered Memory'}</strong>
            <span class="tag">${esc(m.region.toUpperCase())}</span>
          </div>
          ${got
            ? `<div class="muted" style="font-size:11px">${esc(m.era)} — ${esc(m.subtitle)}</div>
               <p style="margin:6px 0">${esc(m.text)}</p>
               <div class="muted" style="font-size:11px">💡 ${esc(m.insight)}</div>
               ${note ? `<div class="ok" style="font-size:11px;margin-top:4px">Reflection: “${esc(note)}”</div>` : ''}
               <div class="row-gap" style="margin-top:6px"><button class="btn small" data-replay-echo="${m.id}">▶ Replay Memory Sequence</button></div>`
            : `<p class="muted">Explore ${esc(m.region)} to uncover this drifting Memory-Echo.</p>`}
        </div>`;
      }).join('');

      const discs = Object.values(story.DISCOVERIES || {});
      const foundDiscs = st.story?.discoveries || [];
      const discCards = discs.map(d => {
        const got = foundDiscs.includes(d.id);
        return `<div class="list-card ${got ? '' : 'locked'}">
          <div class="slot-head">
            <strong>${got ? '📜 ' + esc(d.title) : '📜 Undiscovered Historical Document'}</strong>
            <span class="tag">${esc((d.location || d.region || '').toUpperCase())}</span>
          </div>
          ${got
            ? `<p style="margin:6px 0">${esc(d.text)}</p>
               <div class="row-gap"><button class="btn small" data-read-disc="${d.id}">Read Full Letter</button></div>`
            : `<p class="muted">Explore Larkfen’s interiors to uncover this hidden document.</p>`}
        </div>`;
      }).join('');

      body.innerHTML = `
        <h3>Memory-Echoes (${st.echoes.length}/8)</h3>
        <div class="stack">${cards}</div>
        <h3 style="margin-top:14px">Hidden Letters &amp; Discoveries (${foundDiscs.length}/${discs.length})</h3>
        <div class="stack">${discCards}</div>
      `;
      body.querySelectorAll('[data-replay-echo]').forEach(b => b.onclick = () => {
        this.closeMenu();
        this.openEchoSequence(b.dataset.replayEcho, true);
      });
      body.querySelectorAll('[data-read-disc]').forEach(b => b.onclick = () => {
        this.closeMenu();
        this.openDiscovery(b.dataset.readDisc);
      });
    }

    _renderVillagers(body) {
      const npcs = window.LARKFEN_NPCS.NPCS;
      const st = this.api.state;
      const hr = (st.time.minutes / 60) % 24;
      const period = st.time.weather === 'Rain' ? 'rain' : (hr < 12 ? 'morning' : hr < 17 ? 'afternoon' : 'evening');
      const cards = npcs.map(n => {
        const rel = st.npcs[n.id] || { hearts: 0, talked: 0 };
        const hearts = '♥'.repeat(Math.min(5, rel.hearts)) + '♡'.repeat(Math.max(0, 5 - rel.hearts));
        const sched = n.schedule?.[period]?.label || `Wandering ${n.region}`;
        const sprSrc = window.LARKFEN_ASSETS?.sprites?.[n.sprite];
        return `<div class="list-card">
          <div class="slot-head">
            <div style="display:flex;align-items:center;gap:8px">
              ${sprSrc ? `<img class="npc-mini-port" src="${sprSrc}" alt="${esc(n.name)}" />` : `<span>${n.portraitIcon}</span>`}
              <strong>${esc(n.name)} <span class="muted">· ${esc(n.role)}</span></strong>
            </div>
            <span class="hearts">${hearts}</span>
          </div>
          <p class="muted">${esc(n.bio)}</p>
          <div class="slot-meta">📍 ${esc(n.region)} — ${esc(sched)} · Conversations: ${rel.talked || 0}</div>
        </div>`;
      }).join('');
      const hist = (st.dialogueHistory || []).slice(-12).reverse().map(h =>
        `<div class="hist-line"><strong>${esc(h.speaker)}:</strong> ${esc(h.text)}</div>`
      ).join('');
      body.innerHTML = `
        <div class="stack">${cards}</div>
        <h3 style="margin-top:12px">Recent Dialogue History</h3>
        <div class="hist-box">${hist || '<div class="muted">No conversations recorded yet.</div>'}</div>
      `;
    }

    _renderCharacter(body) {
      const st = this.api.state;
      const axes = Object.entries(st.personality).map(([k, v]) => `
        <div class="bar-row"><span>${k[0].toUpperCase()+k.slice(1)}</span><div class="bar"><i style="width:${Math.min(100, v * 12)}%"></i></div><strong>${v}</strong></div>
      `).join('');
      const skills = Object.entries(st.skills).map(([k, s]) => `
        <div class="bar-row"><span>${k[0].toUpperCase()+k.slice(1)} Lv.${s.level}</span><div class="bar"><i style="width:${Math.min(100, (s.xp % 100))}%"></i></div><strong>${s.xp} XP</strong></div>
      `).join('');
      const achs = window.LARKFEN_QUESTS.ACHIEVEMENTS.map(a => {
        const got = st.achievements.includes(a.id);
        return `<div class="ach-chip ${got ? 'got' : ''}"><span>${a.icon}</span><div><strong>${esc(a.title)}</strong><div class="muted" style="font-size:11px">${esc(a.desc)}</div></div></div>`;
      }).join('');
      body.innerHTML = `
        <div class="split-2">
          <div class="card-col"><h3>7-Axis Moral Compass</h3>${axes}</div>
          <div class="card-col"><h3>Wayfinder Skills</h3>${skills}</div>
        </div>
        <h3 style="margin-top:12px">Achievements (${st.achievements.length}/${window.LARKFEN_QUESTS.ACHIEVEMENTS.length})</h3>
        <div class="ach-grid">${achs}</div>
      `;
    }

    _renderCraft(body) {
      const db = window.LARKFEN_DB;
      const st = this.api.state;
      const cards = db.RECIPES.map(rec => {
        const unlocked = st.unlockedRecipes.includes(rec.id);
        const out = db.ITEMS[rec.out];
        const canCraft = unlocked && rec.ingredients.every(ing => this.api.countItem(ing.id) >= ing.qty);
        const ingText = rec.ingredients.map(ing => {
          const item = db.ITEMS[ing.id];
          const have = this.api.countItem(ing.id);
          return `<span class="${have >= ing.qty ? 'ok' : 'miss'}">${item?.icon || ''} ${esc(item?.name || ing.id)} (${have}/${ing.qty})</span>`;
        }).join(' · ');
        return `<div class="list-card ${unlocked ? '' : 'locked'}">
          <div class="slot-head"><strong>${out.icon} ${esc(rec.name)}</strong><span class="tag">${unlocked ? 'UNLOCKED' : 'LOCKED'}</span></div>
          <p class="muted">${esc(out.desc)}</p>
          <div class="slot-meta">${ingText}</div>
          <div class="row-gap"><button class="btn small primary" data-craft="${rec.id}" ${canCraft ? '' : 'disabled'}>Craft</button></div>
        </div>`;
      }).join('');
      body.innerHTML = `<div class="stack">${cards}</div>`;
      body.querySelectorAll('[data-craft]').forEach(b => b.onclick = () => {
        const rec = db.RECIPES.find(r => r.id === b.dataset.craft);
        if (!rec) return;
        for (const ing of rec.ingredients) this.api.removeItem(ing.id, ing.qty);
        this.api.addItem(rec.out, rec.qty || 1);
        this.api.addXp('crafting', 22);
        this.api.audio.sfx('chest');
        this.api.toast(`🍲 Crafted ${rec.name}!`);
        this.api.checkQuestsAndAchievements();
        this.api.autoSave('craft');
        this.renderMenu();
      });
    }

    _renderSaves(body) {
      const slots = window.SaveManager.listSlots();
      const cur = this.api.currentSlotId;
      body.innerHTML = `
        <div class="row-gap" style="margin-bottom:10px">
          <button class="btn primary small" id="btn-save-now">💾 Save Current Slot</button>
          <button class="btn small" id="btn-export-save">⤒ Export JSON</button>
          <button class="btn small" id="btn-import-save">⤓ Import JSON</button>
          <button class="btn small" id="btn-to-title">⌂ Title Screen</button>
        </div>
        <div class="stack">
          ${slots.map(s => `
            <div class="list-card">
              <div class="slot-head">
                <strong>${esc(s.slotName || s.id.replace("_", " ").toUpperCase())} ${s.id === cur ? '<span class="tag">ACTIVE</span>' : ''}</strong>
                <span class="muted">${s.id.toUpperCase()}</span>
              </div>
              <div class="slot-meta">${s.empty ? 'Empty slot' : `${esc(s.playerName)} · ${esc(s.region)} · ✦ ${s.echoes}/8 · 🪙 ${s.coins} · Day ${s.day}`}</div>
              <div class="row-gap">
                <button class="btn small primary" data-save-to="${s.id}">Save Here</button>
                ${!s.empty ? `<button class="btn small" data-load-from="${s.id}">Load</button>` : ''}
                ${!s.empty ? `<button class="btn small" data-rename="${s.id}">Rename</button>` : ''}
                <button class="btn small" data-new-here="${s.id}">New Game</button>
              </div>
            </div>
          `).join('')}
        </div>
      `;
      body.querySelector('#btn-save-now').onclick = () => {
        this.api.manualSave(cur);
        this.renderMenu();
      };
      body.querySelector('#btn-export-save').onclick = () => {
        const json = window.SaveManager.exportSlot(cur) || JSON.stringify(this.api.state, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `larkfen-save-${cur}.json`;
        a.click();
        this.api.toast('⤒ Save file exported!');
      };
      body.querySelector('#btn-import-save').onclick = () => this.triggerImportFile();
      body.querySelector('#btn-to-title').onclick = () => {
        this.api.autoSave('title');
        this.closeMenu();
        this.renderTitleScreen();
      };
      body.querySelectorAll('[data-save-to]').forEach(b => b.onclick = () => {
        this.api.manualSave(b.dataset.saveTo);
        this.renderMenu();
      });
      body.querySelectorAll('[data-load-from]').forEach(b => b.onclick = () => {
        this.api.loadSlot(b.dataset.loadFrom);
        this.closeMenu();
      });
      body.querySelectorAll('[data-rename]').forEach(b => b.onclick = () => {
        const n = prompt('Enter new name for this save slot:', this.api.state.slotName);
        if (n && n.trim()) {
          if (b.dataset.rename === cur) this.api.state.slotName = n.trim();
          this.api.manualSave(b.dataset.rename, n.trim());
          this.renderMenu();
        }
      });
      body.querySelectorAll('[data-new-here]').forEach(b => b.onclick = () => {
        this.closeMenu();
        this.openNewGameConfirm(b.dataset.newHere);
      });
    }

    _renderSettings(body) {
      const s = this.api.state.settings;
      body.innerHTML = `
        <div class="split-2">
          <div class="card-col">
            <h3>Audio &amp; Camera</h3>
            <label class="range-row">Music Volume <input type="range" min="0" max="1" step="0.05" data-set="musicVol" value="${s.musicVol}"/></label>
            <label class="range-row">SFX Volume <input type="range" min="0" max="1" step="0.05" data-set="sfxVol" value="${s.sfxVol}"/></label>
            <label class="range-row">Ambience Volume <input type="range" min="0" max="1" step="0.05" data-set="ambienceVol" value="${s.ambienceVol}"/></label>
            <label class="range-row">Camera Zoom <input type="range" min="1.0" max="2.1" step="0.05" data-set="cameraZoom" value="${s.cameraZoom}"/></label>
            <label class="range-row">Joystick Size <input type="range" min="0.75" max="1.35" step="0.05" data-set="joySize" value="${s.joySize}"/></label>
            <label class="range-row">Joystick Sensitivity <input type="range" min="0.6" max="1.5" step="0.05" data-set="joySensitivity" value="${s.joySensitivity}"/></label>
            <label class="range-row">Control Transparency <input type="range" min="0.35" max="1.0" step="0.05" data-set="joyOpacity" value="${s.joyOpacity}"/></label>
          </div>
          <div class="card-col">
            <h3>Controls &amp; Accessibility</h3>
            <label class="chk-row"><input type="checkbox" data-chk="leftHanded" ${s.leftHanded?'checked':''}/> Left-Handed Controls</label>
            <label class="chk-row"><input type="checkbox" data-chk="floatingJoy" ${s.floatingJoy?'checked':''}/> Floating Touch Joystick</label>
            <label class="chk-row"><input type="checkbox" data-chk="haptics" ${s.haptics?'checked':''}/> Vibration Feedback</label>
            <label class="chk-row"><input type="checkbox" data-chk="simplifiedFishing" ${s.simplifiedFishing?'checked':''}/> Simplified Fishing (One-Tap)</label>
            <label class="chk-row"><input type="checkbox" data-chk="reducedMotion" ${s.reducedMotion?'checked':''}/> Reduced Motion</label>
            <label class="chk-row"><input type="checkbox" data-chk="showTreasureMarkers" ${s.showTreasureMarkers?'checked':''}/> Treasure Markers on World Map</label>
            <label class="chk-row"><input type="checkbox" data-chk="tapToWalk" ${s.tapToWalk!==false?'checked':''}/> Tap-to-Walk Pathfinding</label>
            <label class="chk-row"><input type="checkbox" data-chk="cameraLookahead" ${s.cameraLookahead!==false?'checked':''}/> Subtle Camera Lookahead</label>
            <label class="chk-row"><input type="checkbox" data-chk="devCollisionOverlay" ${s.devCollisionOverlay?'checked':''}/> Developer Collision Overlay (F9)</label>
            <div style="margin-top:10px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.12);display:flex;flex-direction:column;gap:6px">
              <button class="btn primary small" id="btn-opt-v16-plaza">✦ Visit Wishing Well Plaza Prototype (v16.3)</button>
              <button class="btn small" id="btn-opt-scene-editor">🛠 Toggle Scene Editor (F8)</button>
              <button class="btn small" id="btn-download-offline">⬇ Download Offline Game (.html)</button>
              <div class="muted" style="font-size:11px">Saves a single self-contained HTML file to your device that plays 100% offline in any browser.</div>
            </div>
            <label class="chk-row"><input type="checkbox" data-chk="tutorialsEnabled" ${s.tutorialsEnabled?'checked':''}/> Show Contextual Hints</label>
            <label class="field">Dialogue Text Size
              <select data-sel="textSize">
                <option value="small" ${s.textSize==='small'?'selected':''}>Compact</option>
                <option value="normal" ${s.textSize==='normal'?'selected':''}>Standard</option>
                <option value="large" ${s.textSize==='large'?'selected':''}>Large</option>
              </select>
            </label>
            <label class="field">Dialogue Speed
              <select data-sel="dialogueSpeed">
                <option value="normal" ${s.dialogueSpeed==='normal'?'selected':''}>Typewriter</option>
                <option value="fast" ${s.dialogueSpeed==='fast'?'selected':''}>Fast</option>
                <option value="instant" ${s.dialogueSpeed==='instant'?'selected':''}>Instant</option>
              </select>
            </label>
          </div>
        </div>
      `;
      body.querySelectorAll('[data-set]').forEach(inp => inp.oninput = () => {
        s[inp.dataset.set] = parseFloat(inp.value);
        this.api.applySettings();
      });
      body.querySelectorAll('[data-chk]').forEach(inp => inp.onchange = () => {
        s[inp.dataset.chk] = inp.checked;
        this.api.applySettings();
      });
      body.querySelectorAll('[data-sel]').forEach(sel => sel.onchange = () => {
        s[sel.dataset.sel] = sel.value;
        this.api.applySettings();
      });
      const plazaBtn = body.querySelector('#btn-opt-v16-plaza');
      if (plazaBtn) plazaBtn.onclick = () => { this.api.launchV16Prototype(); };
      const edBtn = body.querySelector('#btn-opt-scene-editor');
      if (edBtn) edBtn.onclick = () => {
        this.closeMenu();
        if (this.api.v16Editor) this.api.v16Editor.toggle();
      };
      const dlBtn = body.querySelector('#btn-download-offline');
      if (dlBtn) dlBtn.onclick = () => {
        try {
          const html = '<!DOCTYPE html>\n' + document.documentElement.outerHTML;
          const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'Lanterns-of-Larkfen-v16.3-Offline.html';
          document.body.appendChild(a);
          a.click();
          setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1200);
          this.api.toast('⬇ Saved Lanterns-of-Larkfen-v16.3-Offline.html!');
        } catch (err) {
          this.api.toast('Use the Offline ZIP file chip in chat to download.');
        }
      };
    }

    triggerImportFile() {
      const inp = document.createElement('input');
      inp.type = 'file';
      inp.accept = '.json,application/json';
      inp.onchange = async () => {
        const file = inp.files?.[0];
        if (!file) return;
        const txt = await file.text();
        const res = window.SaveManager.importJSON(this.api.currentSlotId, txt);
        if (res.ok) {
          this.api.applyLoadedState(res.state, this.api.currentSlotId);
          document.getElementById('title-screen').classList.add('hidden');
          this.closeMenu();
          this.api.toast('⤓ Save imported successfully!');
        } else {
          this.api.toast('⚠️ Could not import save: ' + res.error);
        }
      };
      inp.click();
    }

    // ====== GENERIC MODAL ======
    openModal(title, html) {
      this.modalOpen = true;
      const ov = document.getElementById('modal-overlay');
      document.getElementById('modal-title').textContent = title;
      document.getElementById('modal-body').innerHTML = html;
      ov.classList.remove('hidden');
    }

    closeModal() {
      this.modalOpen = false;
      if (this.dialogueTimer) { clearInterval(this.dialogueTimer); this.dialogueTimer = null; }
      document.getElementById('modal-overlay').classList.add('hidden');
    }

    // ====== BRANCHING DIALOGUE (v16.2 Portrait + Mood + Typewriter + History) ======
    openDialogue(npc) {
      const st = this.api.state;
      const rel = st.npcs[npc.id] || (st.npcs[npc.id] = { hearts: 0, talked: 0, memories: [], giftedToday: false });
      rel.talked = (rel.talked || 0) + 1;
      const dlg = npc.getDialogue(this.api);
      this._recordHistory(npc.name, dlg.greeting);
      const sprSrc = window.LARKFEN_ASSETS?.sprites?.[npc.sprite];
      const hearts = '♥'.repeat(Math.min(5, rel.hearts)) + '♡'.repeat(Math.max(0, 5 - rel.hearts));
      const moodBadge = dlg.mood ? `<span class="mood-badge">${esc(dlg.mood)}</span>` : '';

      this.openModal(`${npc.name} · ${npc.role}`, `
        <div class="dlg-meta-row">
          <span class="hearts">${hearts}</span>
          ${moodBadge}
          <button class="btn small" id="btn-dlg-hist" style="margin-left:auto">📜 History</button>
        </div>
        <div class="dlg-wrap">
          <div class="portrait" style="background:${npc.portraitColor}">
            ${sprSrc ? `<img class="portrait-sprite" src="${sprSrc}" alt="${esc(npc.name)}" />` : npc.portraitIcon}
          </div>
          <div class="dlg-text" id="dlg-text" title="Click to finish text immediately"></div>
        </div>
        <div id="dlg-hist-panel" class="hist-box hidden" style="margin-bottom:8px"></div>
        <div class="dlg-choices" id="dlg-choices"></div>
      `);
      const histBtn = document.getElementById('btn-dlg-hist');
      const histPanel = document.getElementById('dlg-hist-panel');
      if (histBtn && histPanel) {
        histBtn.onclick = () => {
          const open = histPanel.classList.toggle('hidden');
          if (!open) {
            const lines = (st.dialogueHistory || []).slice(-6).reverse()
              .map(h => `<div class="hist-line"><strong>${esc(h.speaker)}:</strong> ${esc(h.text)}</div>`).join('');
            histPanel.innerHTML = lines || '<div class="muted">No earlier lines yet.</div>';
          }
        };
      }
      this._typeText(document.getElementById('dlg-text'), dlg.greeting, () => {
        this._renderChoices(npc, dlg.choices);
      });
    }

    _typeText(el, fullText, done) {
      if (this.dialogueTimer) clearInterval(this.dialogueTimer);
      const speed = this.api.state.settings.dialogueSpeed;
      if (speed === 'instant' || this.api.state.settings.reducedMotion) {
        el.textContent = fullText;
        done();
        return;
      }
      let i = 0;
      const step = speed === 'fast' ? 3 : 2;
      el.textContent = '';
      this.dialogueTimer = setInterval(() => {
        i += step;
        el.textContent = fullText.slice(0, i);
        if (i >= fullText.length) {
          clearInterval(this.dialogueTimer);
          this.dialogueTimer = null;
          done();
        }
      }, 16);
      el.onclick = () => {
        if (this.dialogueTimer) {
          clearInterval(this.dialogueTimer);
          this.dialogueTimer = null;
          el.textContent = fullText;
          done();
        }
      };
    }

    _renderChoices(npc, choices) {
      const box = document.getElementById('dlg-choices');
      if (!box) return;
      box.innerHTML = choices.map((c, i) => `
        <button class="choice-btn" data-ci="${i}" ${c.disabled ? 'disabled' : ''}>
          ${c.axis ? `<span class="axis-tag">${c.axis}</span>` : ''} ${esc(c.label)}
        </button>
      `).join('');
      box.querySelectorAll('.choice-btn').forEach(b => b.onclick = () => {
        const c = choices[Number(b.dataset.ci)];
        if (!c || c.disabled) return;
        this.api.audio.sfx('click');
        if (c.axis && c.delta) this.api.state.personality[c.axis] = (this.api.state.personality[c.axis] || 1) + c.delta;
        if (c.heart) this.api.state.npcs[npc.id].hearts = Math.min(5, (this.api.state.npcs[npc.id].hearts || 0) + c.heart);
        if (c.onSelect) c.onSelect();
        this.api.checkQuestsAndAchievements();
        this.api.autoSave('dialogue');

        if (c.action === 'close') { this.closeModal(); return; }
        if (c.action === 'shop') { this.openShop(c.shopId); return; }
        if (c.action === 'gift') { this.openGiftPicker(npc); return; }
        if (c.action === 'lantern_duel') { this.startLanternDuel(npc); return; }
        if (c.reply) {
          this._recordHistory(npc.name, c.reply);
          this._typeText(document.getElementById('dlg-text'), c.reply, () => {
            box.innerHTML = `<button class="choice-btn primary" id="dlg-end">Continue</button>`;
            document.getElementById('dlg-end').onclick = () => this.closeModal();
          });
        }
      });
    }

    openGiftPicker(npc) {
      const db = window.LARKFEN_DB;
      const rel = this.api.state.npcs[npc.id];
      if (rel.giftedToday) {
        this.api.toast(`${npc.name} already appreciated a gift today.`);
        return;
      }
      const items = this.api.state.inventory.map(e => ({ ...e, def: db.ITEMS[e.id] }))
        .filter(x => x.def && x.def.category !== 'equipment');
      if (!items.length) { this.api.toast('You have no giftable items right now.'); return; }
      this.openModal(`Gift for ${npc.name}`, `
        <p class="muted">Choose an item to share with ${esc(npc.name)}:</p>
        <div class="stack">
          ${items.map(x => `<button class="choice-btn" data-gift="${x.id}">${x.def.icon} ${esc(x.def.name)} (×${x.qty})</button>`).join('')}
        </div>
      `);
      document.querySelectorAll('[data-gift]').forEach(b => b.onclick = () => {
        const id = b.dataset.gift;
        const fav = npc.favorites.includes(id);
        this.api.removeItem(id, 1);
        rel.giftedToday = true;
        rel.hearts = Math.min(5, rel.hearts + (fav ? 2 : 1));
        this.api.state.personality.generosity += 1;
        this.api.audio.sfx('echo');
        this.api.toast(fav ? `💛 ${npc.name} loved that gift! (+2 Hearts)` : `💛 ${npc.name} thanked you warmly! (+1 Heart)`);
        this.api.autoSave('gift');
        this.closeModal();
      });
    }

    // Non-lethal Lantern Duel against Vesper (Resolve / Clarity / Harmony)
    startLanternDuel(npc) {
      this.duelState = { round: 1, playerGlow: 3, vesperGlow: 3, log: 'Raise your lantern! Warmth beats Prism-Trap, Clarity beats Illusion, Harmony beats Surge.' };
      this._renderDuel();
    }

    _renderDuel() {
      const d = this.duelState;
      this.openModal('Lantern Duel · Vesper', `
        <div class="duel-bars">
          <div><strong>Your Lantern</strong><div class="glow-pips">${'🏮'.repeat(d.playerGlow)}${'○'.repeat(Math.max(0, 3 - d.playerGlow))}</div></div>
          <div><strong>Vesper’s Prism</strong><div class="glow-pips">${'🔮'.repeat(d.vesperGlow)}${'○'.repeat(Math.max(0, 3 - d.vesperGlow))}</div></div>
        </div>
        <p class="duel-log">${esc(d.log)}</p>
        <div class="row-gap">
          <button class="btn primary" data-move="warmth">🔥 Warmth</button>
          <button class="btn primary" data-move="clarity">✨ Clarity</button>
          <button class="btn primary" data-move="harmony">🎶 Harmony</button>
        </div>
      `);
      document.querySelectorAll('[data-move]').forEach(b => b.onclick = () => {
        const mv = b.dataset.move;
        const enemyPool = ['prism', 'illusion', 'surge'];
        const emv = enemyPool[Math.floor(Math.random() * 3)];
        const win = (mv === 'warmth' && emv === 'prism') || (mv === 'clarity' && emv === 'illusion') || (mv === 'harmony' && emv === 'surge');
        const tie = (mv === 'warmth' && emv === 'surge') || (mv === 'clarity' && emv === 'prism') || (mv === 'harmony' && emv === 'illusion');
        if (win) {
          d.vesperGlow--;
          this.api.audio.sfx('echo');
          d.log = `Your ${mv} outshone Vesper’s ${emv}!`;
        } else if (tie) {
          this.api.audio.sfx('click');
          d.log = `Both lanterns flared evenly (${mv} vs ${emv}) — try another stance!`;
        } else {
          d.playerGlow--;
          this.api.audio.sfx('fail');
          d.log = `Vesper’s ${emv} dimmed your ${mv}!`;
        }
        if (d.vesperGlow <= 0) {
          this.api.state.worldFlags.vesperOutcome = 'duel_won';
          if (this.api.state.story?.decisions) this.api.state.story.decisions.vesperBargain = 'duel_won';
          this.api.addItem('starlight_lure', 1);
          this.api.addXp('diplomacy', 45);
          this.api.completeQuest('main_vesper');
          this.api.toast('🏮 You won the Lantern Duel! Vesper yields & gifts a Starlight Lure!');
          this.api.autoSave('duel_win');
          this.closeModal();
        } else if (d.playerGlow <= 0) {
          this.api.toast('Vesper’s prism dazzled you—step back, catch your breath, and try again anytime!');
          this.closeModal();
        } else {
          this._renderDuel();
        }
      });
    }

    // ====== SHOPS, NOTICE BOARD, GARDEN, FISHING ======
    openShop(shopId) {
      const db = window.LARKFEN_DB;
      const shop = db.SHOPS[shopId];
      if (!shop) return;
      const st = this.api.state;
      const discount = (shopId === 'orchard_shop' && st.unlockedRecipes.includes('spiced_cider')) ? 0.85 : 1.0;

      const dynStock = shop.stock.slice();
      if (shopId === 'orchard_shop' && st.worldFlags.ciderPressFixed && !dynStock.includes('spiced_cider')) dynStock.push('spiced_cider');
      if (shopId === 'tackle_shop' && (st.worldFlags.wellAwakened || st.quests.completed.includes('side_angler')) && !dynStock.includes('starlight_lure')) dynStock.push('starlight_lure');
      if (shopId === 'market' && st.worldFlags.wellAwakened && !dynStock.includes('lantern_charm')) dynStock.push('lantern_charm');
      const buyHtml = dynStock.map(id => {
        const it = db.ITEMS[id];
        if (!it) return '';
        const price = Math.max(5, Math.round((it.buyPrice || it.value * 2) * discount));
        const ownedUnique = !it.stackable && this.api.hasItem(id);
        return `<div class="shop-row">
          <div><strong>${it.icon} ${esc(it.name)}</strong><div class="muted" style="font-size:11px">${esc(it.desc)}</div></div>
          <button class="btn small primary" data-buy="${id}" data-price="${price}" ${ownedUnique || st.coins < price ? 'disabled' : ''}>${ownedUnique ? 'Owned' : `Buy 🪙 ${price}`}</button>
        </div>`;
      }).join('');

      const sellable = st.inventory.map(e => ({ ...e, def: db.ITEMS[e.id] }))
        .filter(x => x.def && x.def.category !== 'keepsake' && !Object.values(st.equipment).includes(x.id));
      const sellHtml = sellable.length ? sellable.map(x => `
        <div class="shop-row">
          <div><strong>${x.def.icon} ${esc(x.def.name)} ×${x.qty}</strong></div>
          <button class="btn small" data-sell="${x.id}">Sell 1 (+🪙 ${x.def.value})</button>
        </div>
      `).join('') : '<div class="muted">Nothing extra to sell right now.</div>';

      this.openModal(`${shop.name} · 🪙 ${st.coins}`, `
        <p class="muted">${esc(shop.greeting)}</p>
        <h3>Buy</h3>
        <div class="stack">${buyHtml}</div>
        <h3 style="margin-top:10px">Sell</h3>
        <div class="stack">${sellHtml}</div>
      `);
      document.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => {
        const id = b.dataset.buy, price = Number(b.dataset.price);
        if (st.coins < price) return;
        st.coins -= price;
        this.api.addItem(id, 1);
        this.api.audio.sfx('chest');
        this.api.toast(`Purchased ${db.ITEMS[id].name}!`);
        this.api.autoSave('shop_buy');
        this.openShop(shopId);
      });
      document.querySelectorAll('[data-sell]').forEach(b => b.onclick = () => {
        const id = b.dataset.sell, val = db.ITEMS[id].value;
        this.api.removeItem(id, 1);
        this.api.addCoins(val);
        this.api.audio.sfx('click');
        this.api.autoSave('shop_sell');
        this.openShop(shopId);
      });
    }

    openNoticeBoard() {
      const board = window.LARKFEN_QUESTS.NOTICE_BOARD;
      const st = this.api.state;
      const rows = board.map(n => {
        const done = !!st.quests.progress[n.id];
        const canTurnIn = !done && (n.needItem
          ? this.api.countItem(n.needItem) >= n.needQty
          : this.api.countCategory(n.needCategory) >= n.needQty);
        return `<div class="list-card ${done ? 'done' : ''}">
          <div class="slot-head"><strong>${done ? '✅ ' : '📌 '}${esc(n.title)}</strong><span class="tag">🪙 ${n.rewardCoins}</span></div>
          <p class="muted">From ${esc(n.requester)}: ${esc(n.desc)}</p>
          <div class="row-gap">
            ${done ? '<span class="muted">Completed</span>' : `<button class="btn small primary" data-nb="${n.id}" ${canTurnIn ? '' : 'disabled'}>Deliver</button>`}
          </div>
        </div>`;
      }).join('');
      this.openModal('Village Notice Board', `<div class="stack">${rows}</div>`);
      document.querySelectorAll('[data-nb]').forEach(b => b.onclick = () => {
        const n = board.find(x => x.id === b.dataset.nb);
        if (!n) return;
        if (n.needItem) this.api.removeItem(n.needItem, n.needQty);
        else this.api.removeCategory(n.needCategory, n.needQty);
        st.quests.progress[n.id] = true;
        this.api.addCoins(n.rewardCoins);
        this.api.addXp('gathering', 25);
        this.api.audio.sfx('echo');
        this.api.toast(`📌 Delivered "${n.title}"! +${n.rewardCoins} coins`);
        this.api.autoSave('notice');
        this.openNoticeBoard();
      });
    }

    openGardenModal() {
      const st = this.api.state;
      const hasSeeds = this.api.countItem('herb_seeds') > 0;
      const plots = st.home.garden.map(p => `
        <div class="list-card">
          <div class="slot-head"><strong>Planter #${p.id + 1}</strong><span class="tag">${p.crop ? (p.ready ? 'READY' : 'GROWING') : 'EMPTY'}</span></div>
          <div class="row-gap">
            ${!p.crop ? `<button class="btn small primary" data-plant="${p.id}" ${hasSeeds ? '' : 'disabled'}>Plant Herb Seeds (${this.api.countItem('herb_seeds')})</button>` : ''}
            ${p.ready ? `<button class="btn small primary" data-harvest="${p.id}">Harvest Herbs</button>` : (p.crop ? '<span class="muted">Ready after resting until next morning.</span>' : '')}
          </div>
        </div>
      `).join('');
      this.openModal('Indoor Herb Planters', `<div class="stack">${plots}</div>`);
      document.querySelectorAll('[data-plant]').forEach(b => b.onclick = () => {
        const p = st.home.garden[Number(b.dataset.plant)];
        if (!p || !this.api.hasItem('herb_seeds')) return;
        this.api.removeItem('herb_seeds', 1);
        p.crop = 'herbs'; p.plantedDay = st.time.day; p.ready = false;
        this.api.toast('🌱 Planted Valley Herb Seeds! Rest in bed to grow overnight.');
        this.api.autoSave('plant');
        this.openGardenModal();
      });
      document.querySelectorAll('[data-harvest]').forEach(b => b.onclick = () => {
        const p = st.home.garden[Number(b.dataset.harvest)];
        if (!p || !p.ready) return;
        p.crop = null; p.ready = false;
        this.api.addItem('sunberry', 1);
        this.api.addItem('seamist_mint', 1);
        this.api.addXp('gathering', 18);
        this.api.audio.sfx('chest');
        this.api.toast('🌿 Harvested Sunberry & Seamist Mint!');
        this.api.autoSave('harvest');
        this.openGardenModal();
      });
    }

    renderFishingModal(fishSys) {
      const simple = this.api.state.settings.simplifiedFishing;
      this.openModal('Valley Fishing', `
        <div class="fish-ui">
          <div id="fish-status" class="fish-status">Casting line into the ripples… wait for a bite!</div>
          <div class="meter-label">Catch Progress</div>
          <div class="bar big"><i id="fish-prog" style="width:26%"></i></div>
          <div class="meter-label">Line Tension <span id="fish-surge-badge"></span></div>
          <div class="bar big danger"><i id="fish-tens" style="width:15%"></i></div>
          <div class="row-gap" style="margin-top:12px">
            <button class="btn primary big" id="btn-reel">${simple ? '🎣 Hook Fish' : '🎣 Hold to Reel'}</button>
            <button class="btn" id="btn-fish-cancel">Cancel</button>
          </div>
        </div>
      `);
      const reelBtn = document.getElementById('btn-reel');
      reelBtn.onpointerdown = e => { e.preventDefault(); fishSys.onActionDown(); };
      reelBtn.onpointerup = () => fishSys.onActionUp();
      reelBtn.onpointerleave = () => fishSys.onActionUp();
      document.getElementById('btn-fish-cancel').onclick = () => fishSys.cancel();
    }

    updateFishingHUD(fishSys) {
      const stEl = document.getElementById('fish-status');
      const pEl = document.getElementById('fish-prog');
      const tEl = document.getElementById('fish-tens');
      const sEl = document.getElementById('fish-surge-badge');
      if (!stEl) return;
      if (fishSys.phase === 'waiting') {
        stEl.textContent = 'Watching the bobber drift gently…';
        stEl.className = 'fish-status';
      } else if (fishSys.phase === 'bite') {
        stEl.textContent = `⚡ BITE! Tap Reel now! (${fishSys.biteTimer.toFixed(1)}s)`;
        stEl.className = 'fish-status bite';
      } else if (fishSys.phase === 'reeling') {
        stEl.textContent = fishSys.fishSurge ? '⚠️ FISH SURGING — Release Reel to ease line!' : '🎣 Steady! Hold Reel to bring it in!';
        stEl.className = fishSys.fishSurge ? 'fish-status surge' : 'fish-status';
      }
      if (pEl) pEl.style.width = `${fishSys.progress.toFixed(0)}%`;
      if (tEl) tEl.style.width = `${fishSys.tension.toFixed(0)}%`;
      if (sEl) sEl.textContent = fishSys.fishSurge ? '· SURGE!' : '';
    }

    showFishingResult(res) {
      if (!res.success) {
        this.openModal('Line Empty', `
          <p>${esc(res.reason)}</p>
          <div class="row-gap end">
            <button class="btn" id="fr-close">Done</button>
            <button class="btn primary" id="fr-again">Cast Again</button>
          </div>
        `);
      } else {
        const f = res.fish;
        const r = window.LARKFEN_DB.RARITY[f.rarity] || window.LARKFEN_DB.RARITY.common;
        this.openModal('Catch Reeled In!', `
          <div class="catch-card">
            ${window.fishSVG(f)}
            <div>
              <h3>${esc(f.name)}</h3>
              <span class="rarity-badge" style="color:${r.color}">${r.label}</span>
              <div><strong>${res.cm} cm · ${res.kg} kg</strong> ${res.isNewSpecies ? '<span class="tag">NEW SPECIES</span>' : (res.isNewRecord ? '<span class="tag">NEW RECORD</span>' : '')}</div>
              <div class="muted">Added to Bag · Value 🪙 ${f.value}</div>
              ${res.treasure ? `<div class="ok">✨ Bonus Treasure: ${res.treasure.icon} ${esc(res.treasure.name)}!</div>` : ''}
            </div>
          </div>
          <div class="row-gap end" style="margin-top:12px">
            <button class="btn" id="fr-close">Done</button>
            <button class="btn primary" id="fr-again">Cast Again</button>
          </div>
        `);
      }
      document.getElementById('fr-close').onclick = () => this.api.fishing.cancel();
      document.getElementById('fr-again').onclick = () => this.api.fishing.start(this.api.fishing.regionId);
    }

    _recordHistory(speaker, text) {
      const h = this.api.state.dialogueHistory || (this.api.state.dialogueHistory = []);
      h.push({ speaker, text, day: this.api.state.time.day });
      if (h.length > 40) h.shift();
    }

    // ====== v16.2 ILLUSTRATED OPENING SEQUENCE ======
    openOpeningSequence(panelIdx = 0) {
      const panels = window.LARKFEN_STORY?.OPENING_SEQUENCE || [];
      if (!panels.length) { this.api.state.story.introSeen = true; return; }
      const p = panels[Math.max(0, Math.min(panels.length - 1, panelIdx))];
      const st = this.api.state;
      const mapUrl = window.LARKFEN_ASSETS?.maps?.[p.backdrop || 'village'] || '';
      const rawTxt = typeof p.text === 'function' ? p.text(st.player.name) : String(p.text || '');
      const text = rawTxt.replace(/\{name\}/g, st.player.name);
      this.api.audio.setTheme('title', false, 'Clear');
      this.openModal(`Chapter One · ${p.title}`, `
        <div class="story-panel">
          ${mapUrl ? `<div class="story-art" style="background-image:url('${mapUrl}')"><span class="story-era">${esc(p.eyebrow || p.subtitle || '')}</span></div>` : ''}
          <p class="story-copy">${esc(text)}</p>
          <div class="story-dots">${panels.map((_, i) => `<span class="sdot ${i === panelIdx ? 'on' : ''}"></span>`).join('')}</div>
          <div class="row-gap end">
            <button class="btn small" id="op-skip">Skip</button>
            ${panelIdx > 0 ? '<button class="btn small" id="op-prev">← Back</button>' : ''}
            <button class="btn primary" id="op-next">${panelIdx < panels.length - 1 ? 'Next →' : 'Step Into Larkfen ✦'}</button>
          </div>
        </div>
      `);
      const finish = () => {
        st.story.introSeen = true;
        this.closeModal();
        this.api._syncAudioTheme();
        this.api.autoSave('intro_seen');
        this.api.toast(`🕯️ Act I: Speak with Mira beside the Wishing Well!`);
      };
      document.getElementById('op-skip').onclick = finish;
      if (panelIdx > 0) document.getElementById('op-prev').onclick = () => this.openOpeningSequence(panelIdx - 1);
      document.getElementById('op-next').onclick = () => {
        if (panelIdx < panels.length - 1) this.openOpeningSequence(panelIdx + 1);
        else finish();
      };
    }

    // ====== v16.2 ILLUSTRATED MEMORY-ECHO SEQUENCE ======
    openEchoSequence(echoId, isReplay = false) {
      const m = window.LARKFEN_WORLD.ECHO_MEMORIES[echoId];
      const seq = window.LARKFEN_STORY?.ECHO_SEQUENCES?.[echoId];
      if (!m) return;
      const st = this.api.state;
      const mapUrl = window.LARKFEN_ASSETS?.maps?.[m.region] || '';
      this.api.audio.setTheme('memory', false, 'Clear');
      const beatsHtml = seq && Array.isArray(seq.beats)
        ? seq.beats.map(b => `<div class="echo-beat"><strong>${esc(b.speaker)}:</strong> ${esc(b.line)}</div>`).join('')
        : `<p class="story-copy">${esc(m.text)}</p>`;
      const rawChoices = seq && (Array.isArray(seq.choices) ? seq.choices : seq.interpretations);
      const choices = (rawChoices && !isReplay) ? rawChoices : null;
      this.openModal(`✦ Memory-Echo · ${m.title}`, `
        <div class="story-panel">
          ${mapUrl ? `<div class="story-art" style="background-image:url('${mapUrl}')"><span class="story-era">${esc(m.era)} · ${esc(m.subtitle)}</span></div>` : ''}
          <div class="echo-beats">${beatsHtml}</div>
          <div class="ok" style="margin-top:8px">💡 ${esc(m.insight)}</div>
          ${!isReplay ? `<div class="slot-meta" style="margin-top:6px">Echoes Gathered: ${st.echoes.length}/8 · +🪙 15 · +25 Exploration XP</div>` : ''}
          ${choices
            ? `<div class="dlg-choices" style="margin-top:10px">${choices.map((c, i) => `
                <button class="choice-btn" data-ei="${i}">
                  ${(c.stat || c.axis) ? `<span class="axis-tag">${esc(c.stat || c.axis)}</span>` : ''} ${esc(c.label)}
                </button>`).join('')}</div>`
            : `<div class="row-gap end" style="margin-top:10px"><button class="btn primary" id="echo-close">Keep Memory</button></div>`}
        </div>
      `);
      const done = () => { this.closeModal(); this.api._syncAudioTheme(); };
      if (choices) {
        document.querySelectorAll('[data-ei]').forEach(b => b.onclick = () => {
          const c = choices[Number(b.dataset.ei)];
          if (c) {
            const stKey = c.stat || c.axis;
            if (stKey) st.personality[stKey] = (st.personality[stKey] || 1) + 1;
            if (st.story?.echoNotes) st.story.echoNotes[echoId] = c.note || c.label;
            this.api.toast(`✦ Memory reflected (+1 ${stKey || 'insight'})`);
            this.api.autoSave('echo_reflect');
          }
          done();
        });
      } else {
        document.getElementById('echo-close').onclick = done;
      }
    }

    // ====== v16.2 INTERACTIVE ENVIRONMENTAL PUZZLE MODAL ======
    openPuzzle(puzzleId) {
      const puz = window.LARKFEN_STORY?.PUZZLES?.[puzzleId];
      if (!puz) return;
      const st = this.api.state;
      const solved = !!st.story?.puzzles?.[puzzleId];
      if (solved) {
        this.openModal(`🧩 ${puz.title} (Solved)`, `
          <p class="ok">✓ ${esc(puz.rewardText)}</p>
          <div class="row-gap end" style="margin-top:10px"><button class="btn primary" id="puz-ok">Close</button></div>
        `);
        document.getElementById('puz-ok').onclick = () => this.closeModal();
        return;
      }

      const onSolved = () => {
        st.story.puzzles[puzzleId] = true;
        this.api.audio.sfx('puzzle');
        this.api.addXp('exploration', 35);
        if (puzzleId === 'hearthstone_lanterns') {
          st.worldFlags.hearthSconcesLit = true;
          this.api.addItem('glass_shard', 1);
          if (!st.story.discoveries.includes('disc_elias_postcard')) st.story.discoveries.push('disc_elias_postcard');
          if (st.worldFlags.villageMemoryUnlocked) this.api.completeQuest('char_mira_hearth');
        } else if (puzzleId === 'ruin_inscription') {
          st.worldFlags.ruinInscriptionSolved = true;
          this.api.startQuest('act3_woods_ruins');
        } else if (puzzleId === 'ruin_prism') {
          st.worldFlags.ruinVaultOpen = true;
          if (!this.api.hasItem('memory_lens')) this.api.addItem('memory_lens', 1);
          this.api.startQuest('act3_woods_ruins');
        } else if (puzzleId === 'hidden_key_trail') {
          st.worldFlags.hiddenKeyTrailSolved = true;
          st.personality.honesty = (st.personality.honesty || 1) + 1;
          this.api.startQuest('side_belfry_study');
        }
        this.api.checkQuestsAndAchievements();
        this.api.updateHUD();
        this.api.autoSave('puzzle_solved');
        this.openModal(`✨ ${puz.title} · Solved!`, `
          <p class="ok">${esc(puz.rewardText)}</p>
          <div class="row-gap end" style="margin-top:10px"><button class="btn primary" id="puz-done">Continue</button></div>
        `);
        document.getElementById('puz-done').onclick = () => this.closeModal();
      };

      // Type 1: Ordered Sequence Puzzle (hearthstone_lanterns, ruin_inscription)
      if (Array.isArray(puz.solution) && Array.isArray(puz.options)) {
        let picked = [];
        const renderSeq = (msg = '') => {
          this.openModal(`🧩 ${puz.title}`, `
            <p class="story-copy">${esc(puz.intro.replace(/\*\*/g, '').replace(/\*/g, ''))}</p>
            <div class="slot-meta" style="margin:8px 0">Selected Order: <strong>${picked.length ? picked.join(' → ') : '(none yet)'}</strong></div>
            ${msg ? `<div class="warn-box" style="margin-bottom:8px">${esc(msg)}</div>` : ''}
            <div class="stack">${puz.options.map(o => `<button class="choice-btn" data-po="${o.id}" ${picked.includes(o.id) ? 'disabled' : ''}>${esc(o.label)}</button>`).join('')}</div>
            <div id="puz-hint-box" class="muted hidden" style="margin-top:8px">💡 Hint: ${esc(puz.hint)}</div>
            <div class="row-gap end" style="margin-top:10px">
              <button class="btn small" id="puz-hint">💡 Hint</button>
              <button class="btn small" id="puz-reset">↺ Reset</button>
            </div>
          `);
          document.getElementById('puz-hint').onclick = () => document.getElementById('puz-hint-box').classList.toggle('hidden');
          document.getElementById('puz-reset').onclick = () => { picked = []; renderSeq(); };
          document.querySelectorAll('[data-po]').forEach(b => b.onclick = () => {
            picked.push(b.dataset.po);
            this.api.audio.sfx('click');
            if (picked.length === puz.solution.length) {
              if (picked.every((v, i) => v === puz.solution[i])) onSolved();
              else { this.api.audio.sfx('fail'); picked = []; renderSeq('The resonance fizzles — that order wasn’t quite right. Try again!'); }
            } else renderSeq();
          });
        };
        renderSeq();
        return;
      }

      // Type 2: 3-Dial Prism Alignment (ruin_prism)
      if (Array.isArray(puz.dials)) {
        const vals = puz.dials.map(d => d.choices[0]);
        const renderDials = (msg = '') => {
          this.openModal(`🧩 ${puz.title}`, `
            <p class="story-copy">${esc(puz.intro.replace(/\*\*/g, ''))}</p>
            ${msg ? `<div class="warn-box" style="margin-bottom:8px">${esc(msg)}</div>` : ''}
            <div class="stack">
              ${puz.dials.map((d, i) => `
                <label class="range-row"><strong>${esc(d.name)}</strong>
                  <select data-dial="${i}">${d.choices.map(c => `<option value="${esc(c)}" ${vals[i] === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>
                </label>`).join('')}
            </div>
            <div id="puz-hint-box" class="muted hidden" style="margin-top:8px">💡 Hint: ${esc(puz.hint)}</div>
            <div class="row-gap end" style="margin-top:10px">
              <button class="btn small" id="puz-hint">💡 Hint</button>
              <button class="btn primary" id="puz-align">Align Prism Beam ✨</button>
            </div>
          `);
          document.getElementById('puz-hint').onclick = () => document.getElementById('puz-hint-box').classList.toggle('hidden');
          document.querySelectorAll('[data-dial]').forEach(sel => sel.onchange = () => { vals[Number(sel.dataset.dial)] = sel.value; });
          document.getElementById('puz-align').onclick = () => {
            if (puz.dials.every((d, i) => vals[i] === d.target)) onSolved();
            else { this.api.audio.sfx('fail'); renderDials('The light beam scatters against the mossy stone — adjust the mirrors!'); }
          };
        };
        renderDials();
        return;
      }

      // Type 3: Logical Investigation Riddle (hidden_key_trail)
      if (Array.isArray(puz.choices)) {
        const renderRiddle = (msg = '') => {
          this.openModal(`🧩 ${puz.title}`, `
            <p class="story-copy">${esc(puz.intro.replace(/\*/g, ''))}</p>
            ${msg ? `<div class="warn-box" style="margin-bottom:8px">${esc(msg)}</div>` : ''}
            <div class="stack">${puz.choices.map((c, i) => `<button class="choice-btn" data-rc="${i}">${esc(c.label)}</button>`).join('')}</div>
            <div id="puz-hint-box" class="muted hidden" style="margin-top:8px">💡 Hint: ${esc(puz.hint)}</div>
            <div class="row-gap end" style="margin-top:10px"><button class="btn small" id="puz-hint">💡 Hint</button></div>
          `);
          document.getElementById('puz-hint').onclick = () => document.getElementById('puz-hint-box').classList.toggle('hidden');
          document.querySelectorAll('[data-rc]').forEach(b => b.onclick = () => {
            const c = puz.choices[Number(b.dataset.rc)];
            if (c?.correct) onSolved();
            else { this.api.audio.sfx('fail'); renderRiddle('Not quite — re-read Finnegan’s clue carefully!'); }
          });
        };
        renderRiddle();
      }
    }

    // ====== v16.2 HIDDEN HISTORICAL LETTER / DISCOVERY MODAL ======
    openDiscovery(discoveryId) {
      const d = window.LARKFEN_STORY?.DISCOVERIES?.[discoveryId];
      if (!d) return;
      const st = this.api.state;
      const isNew = !st.story.discoveries.includes(discoveryId);
      if (isNew) {
        st.story.discoveries.push(discoveryId);
        this.api.addXp('exploration', 20);
        this.api.audio.sfx('echo');
        this.api.startQuest('side_discoveries');
        this.api.checkQuestsAndAchievements();
        this.api.autoSave('discovery');
      }
      this.openModal(`📜 ${d.title}`, `
        <div class="muted" style="margin-bottom:6px">${esc(d.location || d.region || '')} · ${esc(d.author || 'Valley Archive')}</div>
        <div class="letter-box">${esc(d.text)}</div>
        <div class="slot-meta" style="margin-top:8px">Historical Discoveries: ${st.story.discoveries.length}/5${isNew ? ' · +20 Exploration XP' : ''}</div>
        <div class="row-gap end" style="margin-top:10px"><button class="btn primary" id="disc-ok">Store in Journal</button></div>
      `);
      document.getElementById('disc-ok').onclick = () => this.closeModal();
    }

    // ====== v16.2 SUNKEN MEMORY VAULT ALTAR (MAJOR DECISION #2) ======
    openVaultAltar() {
      const st = this.api.state;
      const dec = st.story?.decisions?.vaultInscription;
      if (dec) {
        this.openModal('Altar of the Forgotten Promise', `
          <p class="story-copy">Golden constellation inlays pulse peacefully beneath your boots. You chose to keep the Vault’s Cindervale warning <strong>${esc(dec)}</strong>.</p>
          <div class="row-gap end"><button class="btn primary" id="va-ok">Close</button></div>
        `);
        document.getElementById('va-ok').onclick = () => this.closeModal();
        return;
      }
      this.api.audio.setTheme('memory', false, 'Clear');
      this.openModal('✦ Altar of the Forgotten Promise', `
        <p class="story-copy">Your inherited brass lantern flares cyan and gold! An image forms above the altar: <strong>Elias</strong> carving a final message before sailing across the Fog-Sea toward <strong>Cindervale</strong>, warning that hoarding Memory-Glass behind locked vaults is what shattered Cindervale’s light—and that someone is dampening Larkfen’s lanterns right now.</p>
        <p class="muted" style="margin:8px 0">How will you share the Sunken Vault’s warning?</p>
        <div class="dlg-choices">
          <button class="choice-btn" data-vd="public"><span class="axis-tag">honesty</span> Share the warning openly with all of Larkfen Village</button>
          <button class="choice-btn" data-vd="vesper"><span class="axis-tag">diplomacy</span> Bring the Cindervale proof directly to Vesper on Belfry Ridge</button>
          <button class="choice-btn" data-vd="guarded"><span class="axis-tag">pragmatism</span> Keep the deeper vault secret between you, Mira, and Tessa</button>
        </div>
      `);
      document.querySelectorAll('[data-vd]').forEach(b => b.onclick = () => {
        const v = b.dataset.vd;
        st.story.decisions.vaultInscription = v;
        if (v === 'public') st.personality.honesty += 2;
        else if (v === 'vesper') st.personality.diplomacy += 2;
        else st.personality.pragmatism += 2;
        this.api.completeQuest('act3_woods_ruins');
        this.api.startQuest('main_vesper');
        this.api.audio.sfx('revelation');
        this.api.toast(`✦ Vault Decision recorded (${v})! Confront Vesper on Belfry Ridge.`);
        this.api.checkQuestsAndAchievements();
        this.api.autoSave('vault_decision');
        this.closeModal();
        this.api._syncAudioTheme();
      });
    }

    // ====== v16.2 ACT V WISHING WELL FINALE (CHAPTER TWO HOOK) ======
    openWellFinale(beatIdx = 0) {
      const st = this.api.state;
      const beats = window.LARKFEN_STORY?.getWellFinaleBeats?.(st) || [
        { title: 'The Wishing Well Awakens', text: 'Golden light spirals from the central Wishing Well across every lantern in Larkfen Valley!' }
      ];
      const b = beats[Math.max(0, Math.min(beats.length - 1, beatIdx))];
      this.api.audio.setTheme('revelation', false, 'Clear');
      const mapUrl = window.LARKFEN_ASSETS?.maps?.[b.backdrop || (beatIdx === beats.length - 1 ? 'belfry' : 'village')] || '';
      this.openModal(`🏮 Act V · ${b.title}`, `
        <div class="story-panel">
          ${mapUrl ? `<div class="story-art" style="background-image:url('${mapUrl}')"><span class="story-era">${esc(b.eyebrow || 'Chapter One Finale')}</span></div>` : ''}
          <p class="story-copy">${esc(b.text)}</p>
          <div class="story-dots">${beats.map((_, i) => `<span class="sdot ${i === beatIdx ? 'on' : ''}"></span>`).join('')}</div>
          <div class="row-gap end">
            <button class="btn primary" id="wf-next">${beatIdx < beats.length - 1 ? 'Continue →' : 'Claim Elias’s Broken Compass 🧭'}</button>
          </div>
        </div>
      `);
      document.getElementById('wf-next').onclick = () => {
        if (beatIdx < beats.length - 1) {
          this.openWellFinale(beatIdx + 1);
        } else {
          // Strict single-award guard
          if (!st.worldFlags.wellAwakened) {
            st.worldFlags.wellAwakened = true;
            st.worldFlags.eliasCompassFound = true;
            st.worldFlags.chapterOneComplete = true;
            st.story.act = 5;
            this.api.addItem('elias_compass_half', 1);
            this.api.completeQuest('main_echoes');
            this.api.completeQuest('act5_promise');
            this.api.audio.sfx('echo');
            this.api.vibrate([40, 30, 80]);
            this.api.checkQuestsAndAchievements();
            this.api.updateHUD();
            this.api.autoSave('well_awakened');
            this.api.toast('🧭 Chapter One Complete! Received Elias’s Broken Compass — Larkfen shines bright!');
          }
          this.closeModal();
          this.api._syncAudioTheme();
        }
      };
    }

  }

  window.MenuUI = MenuUI;
})();
