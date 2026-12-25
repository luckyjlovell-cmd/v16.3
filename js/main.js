// Lanterns of Larkfen v14.0 — Core Engine, Renderer, Lighting, Controls & State Coordinator
(function () {
  class LarkfenGame {
    constructor() {
      this.canvas = document.getElementById('game-canvas');
      this.ctx = this.canvas.getContext('2d', { alpha: false });
      this.ctx.imageSmoothingEnabled = false;

      this.currentSlotId = 'slot_1';
      this.state = window.SaveManager.createDefaultState();
      this.images = {};
      this.trees = {};
      this.physics = new window.PhysicsEngine();
      this.pathfinder = new window.PathfindingSystem(this.physics);
      this.occlusion = new window.OcclusionSystem();
      this.environment = new window.EnvironmentSystem();
      this.anim = new window.AnimationSystem(this.physics, this.pathfinder);
      this.activeDialogNpcId = null;
      this.vel = { x: 0, y: 0 };
      this.sprintToggled = false;
      this.lastMoveVec = { x: 0, y: 0 };
      this.audio = new window.AudioSystem();
      this.fishing = new window.FishingSystem(this);
      this.ui = new window.MenuUI(this);

      // v16.3 Layered World Prototype (Wishing Well Plaza)
      if (window.LARKFEN_V16_PLAZA && window.LARKFEN_WORLD && window.LARKFEN_WORLD.REGIONS) {
        window.LARKFEN_WORLD.REGIONS.v16_plaza = window.LARKFEN_V16_PLAZA.buildPlazaRegion();
      }
      this.v16Renderer = window.LARKFEN_V16_RENDERER ? new window.LARKFEN_V16_RENDERER.V16SceneRenderer(this) : null;
      this.v16Npcs = window.LARKFEN_V16_NPC ? new window.LARKFEN_V16_NPC.V16NpcController(this.physics, this.pathfinder) : null;
      this.v16Editor = window.LARKFEN_V16_EDITOR ? new window.LARKFEN_V16_EDITOR.V16SceneEditor(this) : null;

      // Runtime entities & input
      this.npcs = [];
      this.animals = [];
      this.particles = [];
      this.catFollower = { x: 650, y: 420, facing: 'down' };
      this.pathQueue = [];
      this.pendingInteract = null;
      this.keys = {};
      this.joy = { active: false, vx: 0, vy: 0, pointerId: null, originX: 0, originY: 0 };
      this.sprinting = false;
      this.sprintBuffTimer = 0;
      this.cam = { x: 668, y: 414 };
      this.exitCooldown = 0;
      this.fps = 60;
      this.qaLayers = {
        solids: true, walkable: true, player: true, path: true,
        exits: true, interactions: true, npcs: true, occluders: true, labels: false
      };
      this.walkPhase = 0;
      this.stepSfxTimer = 0;
      this.timeAccum = 0;
      this.autoSaveAccum = 0;
      this.nearbyTarget = null;
      this.lastFrame = performance.now();
      this.isTouch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
      this.pinchDist = null;
      this.fadeAlpha = 0;
      this.toastTimer = null;
    }

    async boot() {
      await this._loadAssets();
      this._initRuntimeEntities();
      this._initParticles();
      this._bindInputs();
      this._buildMinimapOnce();

      // Check for existing save & show polished Title Screen
      this.ui.renderTitleScreen();
      this.applySettings();
      this.updateHUD();
      this.syncMinimapMarkers();
      requestAnimationFrame(t => this._loop(t));
    }

    region() {
      return window.LARKFEN_WORLD.REGIONS[this.state.player.region];
    }

    launchV16Prototype() {
      const titleEl = document.getElementById('title-screen');
      if (titleEl) titleEl.classList.add('hidden');
      if (this.ui && this.ui.menuOpen) this.ui.closeMenu();
      if (this.ui && this.ui.modalOpen) this.ui.closeModal();
      const reg = window.LARKFEN_WORLD.REGIONS.v16_plaza;
      if (!reg) return;
      this.state.player.region = 'v16_plaza';
      this.state.player.x = reg.spawn.x;
      this.state.player.y = reg.spawn.y;
      this.state.player.facing = 'up';
      this.cam.x = reg.spawn.x;
      this.cam.y = reg.spawn.y;
      this.pathQueue = [];
      this.pendingInteract = null;
      this.vel.x = 0; this.vel.y = 0;
      if (this.v16Npcs) this.v16Npcs.reset();
      this.updateHUD();
      this.toast('✦ Entered v16.3 Wishing Well Plaza Prototype · Press F8 for Scene Editor, F9 for Footprints');
    }

    async _loadAssets() {
      const assets = window.LARKFEN_ASSETS;
      const loadImg = (key, src) => new Promise(resolve => {
        const img = new Image();
        img.onload = () => { this.images[key] = img; resolve(); };
        img.onerror = () => resolve();
        img.src = src;
      });
      const jobs = [];
      for (const [k, src] of Object.entries(assets.maps)) jobs.push(loadImg('map_' + k, src));
      for (const [k, src] of Object.entries(assets.sprites)) jobs.push(loadImg(k, src));

      // Load masks, trees, and grid metadata (support both inline standalone bundle and fetch)
      if (window.LARKFEN_INLINE_DATA) {
        this.physics.loadWorldMasks(window.LARKFEN_INLINE_DATA.grid, window.LARKFEN_INLINE_DATA.masks);
        this.trees = window.LARKFEN_INLINE_DATA.trees || {};
      } else if (assets.masks && assets.grid) {
        this.physics.loadWorldMasks(assets.grid, assets.masks);
        this.trees = assets.trees || {};
      } else if (assets.data) {
        jobs.push(
          Promise.all([
            fetch(assets.data.masks).then(r => r.json()),
            fetch(assets.data.grid).then(r => r.json()),
            fetch(assets.data.trees).then(r => r.json())
          ]).then(([masks, grid, trees]) => {
            this.physics.loadWorldMasks(grid, masks);
            this.trees = trees || {};
          }).catch(() => {})
        );
      }
      await Promise.all(jobs);
    }

    _initRuntimeEntities() {
      this.npcs = window.LARKFEN_NPCS.NPCS.map(n => {
        const reg = window.LARKFEN_WORLD.REGIONS[n.region];
        const sched = window.LARKFEN_NPC_SCHEDULES && window.LARKFEN_NPC_SCHEDULES[n.id];
        const sx = sched && sched[0] ? sched[0].x : n.route[0][0];
        const sy = sched && sched[0] ? sched[0].y : n.route[0][1];
        const obj = { ...n, x: sx, y: sy, wpIdx: 1, wait: 0, facing: (sched && sched[0] && sched[0].face) || 'down', walkT: 0 };
        this.anim.initNPC(obj, reg);
        return obj;
      });
      this.animals = [];
      for (const [rid, reg] of Object.entries(window.LARKFEN_WORLD.REGIONS)) {
        for (const a of (reg.animals || [])) {
          const obj = { ...a, region: rid, tx: a.bx, ty: a.by, wait: 1 + Math.random() * 2, phase: Math.random() * 6 };
          this.anim.initAnimal(obj, reg);
          this.animals.push(obj);
        }
      }
    }

    _initParticles() {
      this.particles = [];
      for (let i = 0; i < 42; i++) {
        this.particles.push({
          x: Math.random() * 1344, y: Math.random() * 756,
          vx: (Math.random() - 0.5) * 18, vy: 8 + Math.random() * 14,
          size: 2 + Math.random() * 2.5, phase: Math.random() * 6.28,
          kind: i < 12 ? 'butterfly' : i < 24 ? 'firefly' : 'leaf'
        });
      }
    }

    // ====== SAVE / LOAD / NEW GAME ======
    startNewGame(slotId, slotName, playerName, cloakTint = 'default') {
      this.currentSlotId = slotId;
      this.state = window.SaveManager.createDefaultState(slotName, playerName);
      this.state.player.cloakTint = cloakTint;
      this.pathQueue = [];
      this.pendingInteract = null;
      this.exitCooldown = 1.25;
      this.cam.x = this.state.player.x;
      this.cam.y = this.state.player.y;
      this.catFollower = { x: this.state.player.x - 24, y: this.state.player.y + 10, facing: 'down' };
      this.applySettings();
      this.manualSave(slotId, slotName);
      this.updateHUD();
      this.syncMinimapMarkers();
      this._syncAudioTheme();
      this.toast(`✦ Welcome to Larkfen, ${playerName}!`);
      if (!this.state.story?.introSeen && typeof this.ui.openOpeningSequence === 'function') this.ui.openOpeningSequence(0);
    }

    loadSlot(slotId) {
      const res = window.SaveManager.load(slotId);
      if (res.ok) {
        this.applyLoadedState(res.state, slotId);
        if (res.recovered) this.toast('🛡️ Recovered your adventure from automatic backup!');
        else this.toast(`Loaded "${res.state.slotName}"!`);
      } else {
        this.startNewGame(slotId, 'Larkfen Journey', 'Rowan');
      }
    }

    applyLoadedState(newState, slotId) {
      this.currentSlotId = slotId;
      this.state = newState;
      const reg = window.LARKFEN_WORLD.REGIONS[this.state.player.region];
      if (reg) {
        if (this.physics.isCircleBlocked(reg, this.state.player.x, this.state.player.y, this.physics.PLAYER_RADIUS, null)) {
          const safe = this.physics.findNearestWalkable(reg, this.state.player.x, this.state.player.y, this.physics.PLAYER_RADIUS, 160);
          this.state.player.x = safe.x;
          this.state.player.y = safe.y;
        }
        this.state.player.elevation = this.physics.getZoneElevation(reg, this.state.player.x, this.state.player.y);
      }
      this.pathQueue = [];
      this.pendingInteract = null;
      this.exitCooldown = 1.25;
      this.cam.x = this.state.player.x;
      this.cam.y = this.state.player.y;
      this.catFollower = { x: this.state.player.x - 24, y: this.state.player.y + 10, facing: 'down' };
      this.applySettings();
      this.updateHUD();
      this.syncMinimapMarkers();
      this._syncAudioTheme();
    }

    manualSave(slotId = this.currentSlotId, customName = null) {
      if (customName) this.state.slotName = customName;
      const res = window.SaveManager.save(slotId, this.state);
      if (res) this.toast(`💾 Saved "${this.state.slotName}"!`);
      else this.toast('⚠️ Save failed: storage unavailable.');
    }

    autoSave() {
      window.SaveManager.save(this.currentSlotId, this.state);
    }

    // ====== INVENTORY, COINS, XP, QUESTS ======
    hasItem(id) { return this.countItem(id) > 0; }
    countItem(id) {
      return this.state.inventory.filter(x => x.id === id).reduce((s, x) => s + x.qty, 0);
    }
    countCategory(cat) {
      const db = window.LARKFEN_DB.ITEMS;
      return this.state.inventory.filter(x => db[x.id]?.category === cat).reduce((s, x) => s + x.qty, 0);
    }
    addItem(id, qty = 1) {
      const def = window.LARKFEN_DB.ITEMS[id];
      if (!def) return;
      if (def.stackable) {
        const ex = this.state.inventory.find(x => x.id === id);
        if (ex) ex.qty += qty;
        else this.state.inventory.push({ id, qty });
      } else {
        if (!this.hasItem(id)) this.state.inventory.push({ id, qty: 1 });
      }
      this.updateHUD();
    }
    removeItem(id, qty = 1) {
      const idx = this.state.inventory.findIndex(x => x.id === id);
      if (idx === -1) return false;
      this.state.inventory[idx].qty -= qty;
      if (this.state.inventory[idx].qty <= 0) this.state.inventory.splice(idx, 1);
      this.updateHUD();
      return true;
    }
    removeCategory(cat, qty = 1) {
      const db = window.LARKFEN_DB.ITEMS;
      let rem = qty;
      for (let i = this.state.inventory.length - 1; i >= 0 && rem > 0; i--) {
        if (db[this.state.inventory[i].id]?.category === cat) {
          const take = Math.min(rem, this.state.inventory[i].qty);
          this.state.inventory[i].qty -= take;
          rem -= take;
          if (this.state.inventory[i].qty <= 0) this.state.inventory.splice(i, 1);
        }
      }
      this.updateHUD();
    }
    addCoins(n) {
      this.state.coins = Math.max(0, (this.state.coins || 0) + n);
      this.updateHUD();
    }
    addXp(skillName, amount) {
      const sk = this.state.skills[skillName];
      if (!sk) return;
      sk.xp += amount;
      const newLv = 1 + Math.floor(sk.xp / 100);
      if (newLv > sk.level) {
        sk.level = newLv;
        this.toast(`⭐ ${skillName[0].toUpperCase() + skillName.slice(1)} reached Level ${newLv}!`);
      }
    }
    useConsumable(id) {
      const def = window.LARKFEN_DB.ITEMS[id];
      if (!def || !def.useEffect) return;
      this.removeItem(id, 1);
      if (def.useEffect.type === 'speed') {
        this.sprintBuffTimer = Math.max(this.sprintBuffTimer, def.useEffect.duration || 45);
        this.toast(`✨ ${def.name} boosts your stride!`);
      } else if (def.useEffect.type === 'rest') {
        this.toast(`💚 ${def.name} restores your calm and spirit!`);
      }
    }
    startQuest(qid) {
      const q = window.LARKFEN_QUESTS?.QUESTS?.[qid];
      if (!q) return;
      if (this.state.quests.completed.includes(qid) || this.state.quests.active.includes(qid)) return;
      this.state.quests.active.push(qid);
      if (!this.state.quests.tracked || this.state.quests.completed.includes(this.state.quests.tracked)) {
        this.state.quests.tracked = qid;
      }
      this.toast(`📜 New Quest: ${q.title}`);
      this.updateHUD();
    }
    completeQuest(qid) {
      const q = window.LARKFEN_QUESTS.QUESTS[qid];
      if (!q || this.state.quests.completed.includes(qid)) return;
      this.state.quests.completed.push(qid);
      this.state.quests.active = this.state.quests.active.filter(x => x !== qid);
      this.addCoins(q.rewardCoins);
      this.addXp('exploration', q.rewardXp);
      this.toast(`🏆 Quest Completed: ${q.title} (+🪙 ${q.rewardCoins})`);
      this.updateHUD();
    }
    checkQuestsAndAchievements() {
      const st = this.state;
      if (window.LARKFEN_STORY?.computeCurrentAct && st.story) {
        st.story.act = window.LARKFEN_STORY.computeCurrentAct(st);
      }
      if (st.discoveredRegions.includes('ruin_chamber')) this.completeQuest('side_ruin_seal');
      if (st.discoveredRegions.includes('lighthouse_room')) this.completeQuest('side_belfry_study');
      if (Object.keys(st.fishing.records || {}).length >= 6) this.completeQuest('side_angler');
      if ((st.story?.discoveries || []).length >= 5) this.completeQuest('side_discoveries');
      if (st.chests.length >= 8) this.completeQuest('side_relic_hunter');
      if (st.worldFlags.vesperNotesFound && (st.story?.discoveries || []).includes('disc_cindervale_sketch')) {
        this.completeQuest('side_vesper_truth');
      }
      if (st.worldFlags.vesperOutcome && st.echoes.length >= 4 && !st.worldFlags.wellAwakened) {
        if (!st.quests.active.includes('act5_promise') && !st.quests.completed.includes('act5_promise')) {
          st.quests.active.unshift('act5_promise');
          st.quests.tracked = 'act5_promise';
        }
      }
      for (const a of window.LARKFEN_QUESTS.ACHIEVEMENTS) {
        if (!st.achievements.includes(a.id) && a.check(st)) {
          st.achievements.push(a.id);
          this.toast(`🏆 Achievement Unlocked: ${a.title}`);
        }
      }
    }

    // ====== REGION TRANSITIONS & TIME ======
    isNight() {
      const hr = (this.state.time.minutes / 60) % 24;
      return hr < 6 || hr >= 20;
    }

    transitionTo(regionId, tx, ty, facing = null) {
      const reg = window.LARKFEN_WORLD.REGIONS[regionId];
      if (!reg) return;
      const safe = this.physics.findNearestWalkable(reg, tx, ty, this.physics.PLAYER_RADIUS, 64);
      if (this._resetInputs) this._resetInputs();
      this.state.player.region = regionId;
      this.state.player.x = safe.x;
      this.state.player.y = safe.y;
      if (facing) this.state.player.facing = facing;
      this.cam.x = safe.x;
      this.cam.y = safe.y;
      this.catFollower = { x: safe.x - 20, y: safe.y + 8, facing: this.state.player.facing };
      this.pathQueue = [];
      this.pendingInteract = null;
      this.exitCooldown = 1.25;
      this.fadeAlpha = 0.9;

      if (!this.state.discoveredRegions.includes(regionId)) {
        this.state.discoveredRegions.push(regionId);
        this.addXp('exploration', 20);
        this.toast(`🗺️ Discovered ${reg.name}!`);
      }
      this.checkQuestsAndAchievements();
      this._syncAudioTheme();
      this.updateHUD();
      this.syncMinimapMarkers();
      this.autoSave();
    }

    restUntilMorning() {
      const st = this.state;
      st.time.day += 1;
      if (st.time.day % 7 === 1) st.time.seasonIdx = (st.time.seasonIdx + 1) % 4;
      st.time.minutes = 7 * 60 + 30; // 7:30 AM
      const roll = Math.random();
      st.time.weather = roll < 0.62 ? 'Clear' : roll < 0.84 ? 'Mist' : 'Rain';
      st.foragePicked = [];
      for (const n of Object.values(st.npcs)) n.giftedToday = false;
      for (const p of st.home.garden) {
        if (p.crop && st.time.day > p.plantedDay) p.ready = true;
      }
      this.fadeAlpha = 1.0;
      this.audio.sfx('echo');
      const season = window.LARKFEN_WORLD.SEASONS[st.time.seasonIdx];
      this.toast(`🌅 Day ${st.time.day} (${season} · ${st.time.weather}). Forage & planters refreshed!`);
      this._syncAudioTheme();
      this.updateHUD();
      this.autoSave();
    }

    _syncAudioTheme() {
      const reg = window.LARKFEN_WORLD.REGIONS[this.state.player.region];
      if (reg) this.audio.setTheme(reg.musicTheme, this.isNight(), this.state.time.weather);
    }

    // ====== INTERACTION ENGINE (ZERO DUPLICATE REWARDS) ======
    findNearestInteractable() {
      const p = this.state.player;
      const reg = window.LARKFEN_WORLD.REGIONS[p.region];
      if (!reg) return null;
      let best = null;
      const consider = (dist, obj) => {
        if (!this.physics.hasSolidLineOfSight(reg, p.x, p.y, obj.x, obj.y)) return;
        if (!best || dist < best.dist) best = { dist, ...obj };
      };

      // 1. Echoes (uncollected)
      for (const eid of (reg.echoes || [])) {
        if (this.state.echoes.includes(eid)) continue;
        const m = window.LARKFEN_WORLD.ECHO_MEMORIES[eid];
        const d = Math.hypot(p.x - m.x, p.y - m.y);
        if (d < 56) consider(d, { kind: 'echo', action: 'Gather', label: m.subtitle, x: m.x, y: m.y, data: m });
      }
      // 2. Chests (unopened)
      for (const ch of (reg.chests || [])) {
        if (this.state.chests.includes(ch.id)) continue;
        const d = Math.hypot(p.x - ch.x, p.y - ch.y);
        if (d < 56) consider(d, { kind: 'chest', action: 'Open', label: 'Keepsake Chest', x: ch.x, y: ch.y, data: ch });
      }
      // 3. Forageables
      for (const fg of (reg.forageables || [])) {
        if (this.state.foragePicked.includes(fg.id)) continue;
        const d = Math.hypot(p.x - fg.x, p.y - fg.y);
        if (d < 52) consider(d, { kind: 'forage', action: 'Gather', label: fg.label, x: fg.x, y: fg.y, data: fg });
      }
      // 4. NPCs (standard + v16.3 directional NPCs)
      if (reg.isV16Layered && this.v16Npcs) {
        for (const vn of this.v16Npcs.npcs) {
          const d = Math.hypot(p.x - vn.x, p.y - vn.y);
          if (d < 64) {
            const fullNpc = this.npcs.find(x => x.id === vn.npcId) || { id: vn.npcId, name: vn.name, role: vn.role };
            consider(d, { kind: 'npc', action: 'Talk', label: vn.name, x: vn.x, y: vn.y, data: fullNpc, v16Npc: vn });
          }
        }
      } else {
        for (const n of this.npcs) {
          if (n.region !== p.region) continue;
          const d = Math.hypot(p.x - n.x, p.y - n.y);
          if (d < 62) consider(d, { kind: 'npc', action: 'Talk', label: n.name, x: n.x, y: n.y, data: n });
        }
      }
      // 5. Landmarks
      for (const lm of (reg.landmarks || [])) {
        const d = Math.hypot(p.x - lm.x, p.y - lm.y);
        if (d < lm.r) consider(d, { kind: 'landmark', action: lm.action, label: lm.label, x: lm.x, y: lm.y, data: lm });
      }
      // 6. Pettable animals
      for (const a of this.animals) {
        if (a.region !== p.region || !a.pettable) continue;
        const d = Math.hypot(p.x - a.x, p.y - a.y);
        if (d < 48) consider(d, { kind: 'animal', action: 'Pet', label: a.name, x: a.x, y: a.y, data: a });
      }
      return best;
    }

    interact(target = this.nearbyTarget) {
      if (!target || this.ui.isPaused()) return;
      const st = this.state;

      if (target.kind === 'echo') {
        const m = target.data;
        if (st.echoes.includes(m.id)) return; // Guard against duplicates
        st.echoes.push(m.id);
        this.addCoins(15);
        this.addXp('exploration', 25);
        this.audio.sfx('echo');
        this.vibrate([30, 20, 40]);
        this.ui.openEchoSequence(m.id, false);
        this.checkQuestsAndAchievements();
        this.updateHUD();
        this.syncMinimapMarkers();
        this.autoSave();
      } else if (target.kind === 'chest') {
        const ch = target.data;
        if (st.chests.includes(ch.id)) return; // Guard against duplicate chest rewards
        st.chests.push(ch.id);
        const item = window.LARKFEN_DB.ITEMS[ch.item];
        this.addItem(ch.item, 1);
        this.addCoins(ch.coins);
        this.addXp('exploration', 20);
        this.audio.sfx('chest');
        this.vibrate([25, 25, 45]);
        this.toast(`🧰 Found ${item.icon} ${item.name} & +🪙 ${ch.coins}!`);
        this.checkQuestsAndAchievements();
        this.updateHUD();
        this.syncMinimapMarkers();
        this.autoSave();
      } else if (target.kind === 'forage') {
        const fg = target.data;
        if (st.foragePicked.includes(fg.id)) return;
        st.foragePicked.push(fg.id);
        const bonusQty = this.hasItem('honeycomb_charm') && Math.random() < 0.45 ? 2 : 1;
        this.addItem(fg.item, bonusQty);
        this.addXp('gathering', 12);
        this.audio.sfx('click');
        const it = window.LARKFEN_DB.ITEMS[fg.item];
        this.toast(`🌿 Gathered ${it.icon} ${it.name}${bonusQty > 1 ? ' ×2 (Honeycomb Charm!)' : ''}`);
        this.autoSave();
      } else if (target.kind === 'npc') {
        if (target.v16Npc && this.v16Npcs) {
          this.v16Npcs.facePoint(target.v16Npc, this.state.player.x, this.state.player.y);
        }
        this.ui.openDialogue(target.data);
      } else if (target.kind === 'animal') {
        this.audio.sfx('click');
        st.personality.compassion += 1;
        this.toast(`💛 ${target.data.name} nudges your hand happily!`);
      } else if (target.kind === 'landmark') {
        this._interactLandmark(target.data);
      }
    }

    _interactLandmark(lm) {
      const st = this.state;
      if (lm.type === 'well') {
        if (st.worldFlags.wellAwakened) {
          this.ui.openModal('Awakened Wishing Well', `
            <p>Golden lantern-light ripples peacefully across the well water. Elias’s Broken Compass hums gently in your satchel, pointing northeast across the Fog-Sea toward Cindervale.</p>
            <div class="row-gap end"><button class="btn primary" id="lm-ok">Admire the Glow</button></div>
          `);
          document.getElementById('lm-ok').onclick = () => this.ui.closeModal();
          return;
        }
        if (st.echoes.length >= 4 && st.worldFlags.vesperOutcome) {
          this.ui.openWellFinale(0);
        } else if (st.echoes.length >= 4 && !st.worldFlags.vesperOutcome) {
          this.ui.openModal('Larkfen Wishing Well', `
            <p>Your brass lantern hums with ${st.echoes.length}/8 Memory-Echoes, yet a cold violet tremor from Belfry Ridge dampens the well-water. Confront and resolve <strong>Vesper’s claim</strong> on Belfry Ridge before awakening the Wishing Well.</p>
            <div class="row-gap end"><button class="btn primary" id="lm-ok">Understood</button></div>
          `);
          document.getElementById('lm-ok').onclick = () => this.ui.closeModal();
        } else {
          this.ui.openModal('Larkfen Wishing Well', `
            <p>Cool brook water shimmers below the moss-lined rim. Gather at least 4 Memory-Echoes (${st.echoes.length}/8 found — all 8 unlock the Complete Chronicle) and settle Vesper’s claim on Belfry Ridge to awaken the valley’s central lantern.</p>
            <div class="row-gap end"><button class="btn primary" id="lm-ok">Close</button></div>
          `);
          document.getElementById('lm-ok').onclick = () => this.ui.closeModal();
        }
      } else if (lm.type === 'crossing_lantern') {
        if (st.worldFlags.crossingLanternLit) {
          this.ui.openModal('Restored Crossing Lantern', `
            <p>Warm amber light steadies across the South Wooden Bridge. Ever since Elias’s brass lamp touched this wick, the fog hasn’t crept past the cobblestones.</p>
            <div class="row-gap end"><button class="btn primary" id="lm-ok">Close</button></div>
          `);
          document.getElementById('lm-ok').onclick = () => this.ui.closeModal();
        } else {
          st.worldFlags.crossingLanternLit = true;
          this.completeQuest('act1_arrival');
          this.startQuest('char_mira_hearth');
          this.audio.sfx('lantern');
          this.vibrate([25, 20, 45]);
          this.checkQuestsAndAchievements();
          this.updateHUD();
          this.autoSave();
          this.ui.openModal('🕯️ Crossing Lantern Restored!', `
            <p class="story-copy">You touch <strong>Elias’s Brass Lantern</strong> to the cold wick. Instantly, a violet crystal flake pops off the glass and melts—and a warm golden ember flares to life!</p>
            <div class="echo-beat" style="margin:8px 0"><strong>Fragmented Memory · Elias:</strong> “Keep the bridges lit first, kid. When neighbors stop crossing the brook, a valley forgets itself.”</div>
            <p class="ok">Act I Complete! (+🪙 30 · +35 XP · Hearthstone Hall &amp; Valley Exploration open)</p>
            <div class="row-gap end"><button class="btn primary" id="lm-ok">Continue</button></div>
          `);
          document.getElementById('lm-ok').onclick = () => this.ui.closeModal();
        }
      } else if (lm.type === 'puzzle') {
        this.ui.openPuzzle(lm.puzzleId);
      } else if (lm.type === 'discovery') {
        if (lm.grantItem && !this.hasItem(lm.grantItem)) this.addItem(lm.grantItem, 1);
        if (lm.setFlag) st.worldFlags[lm.setFlag] = true;
        this.ui.openDiscovery(lm.discoveryId);
      } else if (lm.type === 'vesper_notes') {
        st.worldFlags.vesperNotesFound = true;
        if (!this.hasItem('vesper_field_notes')) this.addItem('vesper_field_notes', 1);
        this.startQuest('side_vesper_truth');
        this.startQuest('main_vesper');
        this.audio.sfx('echo');
        this.checkQuestsAndAchievements();
        this.autoSave();
        this.ui.openModal('📓 Vesper’s Velvet Field-Case', `
          <div class="letter-box">“Day 14 — Larkfen Woods. The valley’s Memory-Glass is still resonance-pure, just like Cindervale’s was before the winter shatter. Placed two violet dampener needles near the bridge to slow the Echo drift until I can bottle them safely. I won’t watch another valley forget its dead.” — V.</div>
          <p class="ok" style="margin-top:8px">Received Vesper’s Field Notes! This unlocks a special Diplomatic truth option when confronting Vesper on Belfry Ridge.</p>
          <div class="row-gap end"><button class="btn primary" id="lm-ok">Keep Notes</button></div>
        `);
        document.getElementById('lm-ok').onclick = () => this.ui.closeModal();
      } else if (lm.type === 'cider_press') {
        if (st.worldFlags.ciderPressFixed) {
          this.ui.openModal('Restored Heirloom Cider Press', `
            <p>The heavy oak screw turns effortlessly on its new brass drive-gear, filling Bram’s barn with the rich scent of honeycrisp apples and clove.</p>
            <div class="row-gap end"><button class="btn primary" id="lm-ok">Close</button></div>
          `);
          document.getElementById('lm-ok').onclick = () => this.ui.closeModal();
        } else if (this.hasItem('cider_press_gear')) {
          this.removeItem('cider_press_gear', 1);
          st.worldFlags.ciderPressFixed = true;
          this.completeQuest('char_bram_press');
          this.audio.sfx('puzzle');
          this.checkQuestsAndAchievements();
          this.autoSave();
          this.ui.openModal('⚙️ Cider Press Restored!', `
            <p class="ok">You fit the forged Brass Drive-Gear onto the timber screw! The heirloom Cider Press hums smoothly again—and Bram’s Apiary Stand now stocks fresh Spiced Cider!</p>
            <div class="row-gap end"><button class="btn primary" id="lm-ok">Wonderful!</button></div>
          `);
          document.getElementById('lm-ok').onclick = () => this.ui.closeModal();
        } else {
          this.ui.openModal('Jammed Heirloom Cider Press', `
            <p>The wooden cider press is stalled by a cracked drive-gear. Speak with <strong>Bram</strong> outside in Starling Orchard to pick up his spare Brass Drive-Gear.</p>
            <div class="row-gap end"><button class="btn primary" id="lm-ok">Understood</button></div>
          `);
          document.getElementById('lm-ok').onclick = () => this.ui.closeModal();
        }
      } else if (lm.type === 'vault_altar') {
        this.ui.openVaultAltar();
      } else if (lm.type === 'fish') {
        this.fishing.start(st.player.region);
      } else if (lm.type === 'shop') {
        this.ui.openShop(lm.shopId);
      } else if (lm.type === 'notice_board') {
        this.ui.openNoticeBoard();
      } else if (lm.type === 'interior_door') {
        if (lm.requiresItem && !this.hasItem(lm.requiresItem)) {
          this.ui.openModal(lm.label, `<p>${lm.lockedText}</p><div class="row-gap end"><button class="btn primary" id="lm-ok">Understood</button></div>`);
          document.getElementById('lm-ok').onclick = () => this.ui.closeModal();
          return;
        }
        if (lm.requiresFlag && !st.worldFlags[lm.requiresFlag]) {
          this.ui.openModal(lm.label, `<p>${lm.lockedText}</p><div class="row-gap end"><button class="btn primary" id="lm-ok">Understood</button></div>`);
          document.getElementById('lm-ok').onclick = () => this.ui.closeModal();
          return;
        }
        this.audio.sfx('click');
        this.transitionTo(lm.to, lm.tx, lm.ty, lm.facing || null);
      } else if (lm.type === 'bed') {
        this.ui.openModal('Quilted Bed', `
          <p>Rest peacefully until morning? Resting advances to the next day, refreshes forageables, and grows planted herbs.</p>
          <div class="row-gap end">
            <button class="btn" id="bed-no">Not Yet</button>
            <button class="btn primary" id="bed-yes">Rest Until Dawn</button>
          </div>
        `);
        document.getElementById('bed-no').onclick = () => this.ui.closeModal();
        document.getElementById('bed-yes').onclick = () => { this.ui.closeModal(); this.restUntilMorning(); };
      } else if (lm.type === 'craft') {
        this.ui.openMenu('craft');
      } else if (lm.type === 'garden') {
        this.ui.openGardenModal();
      } else if (lm.type === 'keepsake_shelf') {
        const owned = st.inventory.map(e => window.LARKFEN_DB.ITEMS[e.id]).filter(d => d && d.category === 'keepsake');
        this.ui.openModal('Keepsake Display Shelf', `
          <p class="muted">Treasured valley keepsakes you’ve uncovered (${owned.length}):</p>
          <div class="stack">${owned.length ? owned.map(k => `<div class="list-card"><strong>${k.icon} ${k.name}</strong><div class="muted">${k.desc}</div></div>`).join('') : '<div class="muted">Open valley chests to fill your shelf!</div>'}</div>
        `);
      } else if (lm.type === 'trophy_wall') {
        const tf = st.fishing.trophyFish ? window.LARKFEN_DB.FISH_SPECIES.find(f => f.id === st.fishing.trophyFish) : null;
        this.ui.openModal('Angler’s Trophy Wall', tf
          ? `<div class="catch-card">${window.fishSVG(tf)}<div><strong>${tf.name}</strong><div class="muted">Mounted proudly in your Traveler’s Cottage.</div></div></div>`
          : `<p class="muted">No trophy fish mounted yet. Catch a fish and choose “Set Cottage Trophy” in your Bag!</p>`
        );
      } else if (lm.type === 'ruin_pedestal') {
        this.ui.openPuzzle('ruin_prism');
      } else if (lm.type === 'beacon_lens' || lm.type === 'lighthouse_lens') {
        this.ui.openModal('Belfry Mirror-Lens', `<p>Finnegan’s polished brass mirror focuses lantern-light miles across the Fog-Sea. ${st.worldFlags.wellAwakened ? 'Right now it burns with pure gold in answer to the Wishing Well—lighting the sea-lane toward Cindervale!' : 'Once the Wishing Well awakens, this lens will answer across the entire valley.'}</p><div class="row-gap end"><button class="btn primary" id="lm-ok">Close</button></div>`);
        document.getElementById('lm-ok').onclick = () => this.ui.closeModal();
      } else if (lm.type === 'lore') {
        this.ui.openModal(lm.label, `<p>${lm.text}</p><div class="row-gap end"><button class="btn primary" id="lm-ok">Close</button></div>`);
        document.getElementById('lm-ok').onclick = () => this.ui.closeModal();
      }
    }

    // ====== INPUTS (MOBILE LANDSCAPE JOYSTICK, TAP-TO-WALK, PINCH ZOOM, KEYBOARD, GAMEPAD) ======
    _bindInputs() {
      this._resetInputs = () => {
        this.keys = {};
        this.vel.x = 0; this.vel.y = 0;
        this.sprinting = false;
        this.joy.active = false; this.joy.vx = 0; this.joy.vy = 0; this.joy.pointerId = null;
        const jk = document.getElementById('joy-knob');
        if (jk) jk.style.transform = 'translate(0px, 0px)';
        const sb = document.getElementById('btn-sprint');
        if (sb) sb.classList.remove('active');
      };
      window.addEventListener('blur', () => this._resetInputs());
      document.addEventListener('visibilitychange', () => { if (document.hidden) this._resetInputs(); });
      window.addEventListener('touchcancel', () => this._resetInputs());
      window.addEventListener('keydown', e => {
        if (e.key === 'F8') {
          e.preventDefault();
          if (this.v16Editor) {
            this.v16Editor.toggle();
            this.toast(this.v16Editor.active ? 'Scene Editor ON (F8)' : 'Scene Editor OFF');
          }
          return;
        }
        if (e.key === 'F9') {
          e.preventDefault();
          this.state.settings.devCollisionOverlay = !this.state.settings.devCollisionOverlay;
          this.toast(this.state.settings.devCollisionOverlay ? 'Collision Overlay ON (F9)' : 'Collision Overlay OFF');
          return;
        }
        const k = e.key.toLowerCase();
        if (k === 'escape') {
          if (this.ui.modalOpen) this.ui.closeModal();
          else if (this.fishing.active) this.fishing.cancel();
          else this.ui.toggleMenu();
          return;
        }
        this.keys[k] = true;
        if (!this.ui.isPaused()) {
          if (k === this.state.settings.keybinds.interact || k === ' ') {
            e.preventDefault();
            this.interact();
          } else if (k === 'm') {
            this.ui.toggleMenu('map');
          } else if (k === 'i') {
            this.ui.toggleMenu('inventory');
          } else if (k === 'j') {
            this.ui.toggleMenu('quests');
          }
        } else if (this.fishing.active && (k === ' ' || k === 'e')) {
          e.preventDefault();
          this.fishing.onActionDown();
        }
      });
      window.addEventListener('keyup', e => {
        const k = e.key.toLowerCase();
        this.keys[k] = false;
        if (this.fishing.active && (k === ' ' || k === 'e')) this.fishing.onActionUp();
      });

      // Hamburger & HUD buttons
      document.getElementById('btn-menu').onclick = () => this.ui.toggleMenu();
      document.getElementById('menu-close').onclick = () => this.ui.closeMenu();
      document.getElementById('modal-close').onclick = () => {
        if (this.fishing.active) this.fishing.cancel();
        else this.ui.closeModal();
      };
      document.getElementById('btn-audio').onclick = () => {
        const on = this.audio.toggle();
        document.getElementById('btn-audio').textContent = on ? '♪' : '✕';
      };
      document.getElementById('btn-obj-toggle').onclick = () => {
        this.state.settings.objectiveCollapsed = !this.state.settings.objectiveCollapsed;
        this.applySettings();
      };
      document.getElementById('btn-map-toggle').onclick = () => {
        this.state.settings.minimapCollapsed = !this.state.settings.minimapCollapsed;
        this.applySettings();
      };

      // Contextual Action & Sprint buttons
      const actBtn = document.getElementById('btn-act');
      actBtn.onpointerdown = e => { e.preventDefault(); this.audio.init(); this.interact(); };
      const sprBtn = document.getElementById('btn-sprint');
      sprBtn.onpointerdown = e => { e.preventDefault(); this.sprinting = true; sprBtn.classList.add('active'); };
      const stopSprint = () => { this.sprinting = false; sprBtn.classList.remove('active'); };
      sprBtn.onpointerup = stopSprint;
      sprBtn.onpointercancel = stopSprint;
      sprBtn.onpointerleave = stopSprint;

      // Analog Joystick
      const joyZone = document.getElementById('joy-zone');
      const joyKnob = document.getElementById('joy-knob');
      const updateJoy = (cx, cy) => {
        const rect = joyZone.getBoundingClientRect();
        const ox = this.state.settings.floatingJoy ? this.joy.originX : (rect.left + rect.width / 2);
        const oy = this.state.settings.floatingJoy ? this.joy.originY : (rect.top + rect.height / 2);
        const maxR = rect.width * 0.36;
        let dx = cx - ox, dy = cy - oy;
        const d = Math.hypot(dx, dy);
        if (d > maxR) { dx = (dx / d) * maxR; dy = (dy / d) * maxR; }
        joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
        const sens = this.state.settings.joySensitivity || 1.0;
        this.joy.vx = Math.max(-1, Math.min(1, (dx / maxR) * sens));
        this.joy.vy = Math.max(-1, Math.min(1, (dy / maxR) * sens));
        if (d > 5) { this.pathQueue = []; this.pendingInteract = null; }
      };
      joyZone.onpointerdown = e => {
        e.preventDefault();
        this.audio.init();
        this.joy.active = true;
        this.joy.pointerId = e.pointerId;
        this.joy.originX = e.clientX;
        this.joy.originY = e.clientY;
        joyZone.setPointerCapture(e.pointerId);
        updateJoy(e.clientX, e.clientY);
      };
      joyZone.onpointermove = e => { if (this.joy.active && e.pointerId === this.joy.pointerId) updateJoy(e.clientX, e.clientY); };
      const endJoy = e => {
        if (this.joy.pointerId !== e.pointerId) return;
        this.joy.active = false; this.joy.vx = 0; this.joy.vy = 0; this.joy.pointerId = null;
        joyKnob.style.transform = 'translate(0px, 0px)';
      };
      joyZone.onpointerup = endJoy;
      joyZone.onpointercancel = endJoy;

      // Tap-to-Walk (Obstacle-aware A*) & Tap-to-Interact
      this.canvas.addEventListener('pointerdown', e => {
        if (this.ui.isPaused()) return;
        this.audio.init();
        const wpt = this._screenToWorld(e.clientX, e.clientY);
        if (this.v16Editor && this.v16Editor.active && this.v16Editor.onPointerDown(wpt.x, wpt.y)) {
          return;
        }
        const reg = window.LARKFEN_WORLD.REGIONS[this.state.player.region];
        if (!reg) return;

        // Check if tapped directly on an interactable
        const tappedObj = this._findObjectAtPoint(wpt.x, wpt.y);
        if (tappedObj) {
          this.pendingInteract = tappedObj;
          const res = this.pathfinder.findPath(reg, this.state.player.x, this.state.player.y, tappedObj.x, tappedObj.y, { approachRadius: 34 });
          this.pathQueue = res.ok ? res.path : [];
        } else if (this.state.settings.tapToWalk !== false) {
          this.pendingInteract = null;
          const res = this.pathfinder.findPath(reg, this.state.player.x, this.state.player.y, wpt.x, wpt.y);
          this.pathQueue = res.ok ? res.path : [];
        }
      });

      this.canvas.addEventListener('pointermove', e => {
        if (this.v16Editor && this.v16Editor.active && this.v16Editor.dragging) {
          const wpt = this._screenToWorld(e.clientX, e.clientY);
          this.v16Editor.onPointerMove(wpt.x, wpt.y);
        }
      });
      window.addEventListener('pointerup', () => {
        if (this.v16Editor && this.v16Editor.dragging) this.v16Editor.onPointerUp();
      });

      // Mouse wheel & Pinch-to-Zoom
      this.canvas.addEventListener('wheel', e => {
        if (this.ui.isPaused()) return;
        e.preventDefault();
        const z = this.state.settings.cameraZoom + (e.deltaY < 0 ? 0.08 : -0.08);
        this.state.settings.cameraZoom = Math.max(1.0, Math.min(2.1, Number(z.toFixed(2))));
      }, { passive: false });

      this.canvas.addEventListener('touchmove', e => {
        if (e.touches.length === 2) {
          const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
          if (this.pinchDist !== null) {
            const delta = (d - this.pinchDist) * 0.004;
            this.state.settings.cameraZoom = Math.max(1.0, Math.min(2.1, this.state.settings.cameraZoom + delta));
          }
          this.pinchDist = d;
        }
      }, { passive: true });
      this.canvas.addEventListener('touchend', () => { this.pinchDist = null; }, { passive: true });
    }

    _findObjectAtPoint(wx, wy) {
      const reg = window.LARKFEN_WORLD.REGIONS[this.state.player.region];
      if (!reg) return null;
      for (const eid of (reg.echoes || [])) {
        if (this.state.echoes.includes(eid)) continue;
        const m = window.LARKFEN_WORLD.ECHO_MEMORIES[eid];
        if (Math.hypot(wx - m.x, wy - m.y) < 34) return { kind: 'echo', x: m.x, y: m.y, data: m };
      }
      for (const ch of (reg.chests || [])) {
        if (this.state.chests.includes(ch.id)) continue;
        if (Math.hypot(wx - ch.x, wy - ch.y) < 34) return { kind: 'chest', x: ch.x, y: ch.y, data: ch };
      }
      for (const n of this.npcs) {
        if (n.region === reg.id && Math.hypot(wx - n.x, wy - n.y) < 36) return { kind: 'npc', x: n.x, y: n.y, data: n };
      }
      for (const lm of (reg.landmarks || [])) {
        if (Math.hypot(wx - lm.x, wy - lm.y) < 42) return { kind: 'landmark', x: lm.x, y: lm.y, data: lm };
      }
      return null;
    }

    _screenToWorld(cx, cy) {
      const rect = this.canvas.getBoundingClientRect();
      const sx = (cx - rect.left) * (this.canvas.width / rect.width);
      const sy = (cy - rect.top) * (this.canvas.height / rect.height);
      const z = this.state.settings.cameraZoom || 1.35;
      return {
        x: this.cam.x + (sx - this.canvas.width / 2) / z,
        y: this.cam.y + (sy - this.canvas.height / 2) / z
      };
    }

    // ====== SETTINGS & OPTIMIZED MINIMAP (ZERO PER-FRAME DOM RECREATION) ======
    applySettings() {
      const s = this.state.settings;
      this.audio.setVolumes(s);
      document.body.dataset.textSize = s.textSize || 'normal';
      document.body.classList.toggle('left-handed', !!s.leftHanded);
      document.body.classList.toggle('touch-device', this.isTouch);
      document.documentElement.style.setProperty('--joy-scale', s.joySize || 1.0);
      document.documentElement.style.setProperty('--ctrl-opacity', s.joyOpacity || 0.82);

      document.getElementById('hud-obj-body')?.classList.toggle('hidden', !!s.objectiveCollapsed);
      document.getElementById('minimap-grid')?.classList.toggle('hidden', !!s.minimapCollapsed);
    }

    _buildMinimapOnce() {
      const grid = document.getElementById('minimap-grid');
      grid.innerHTML = ['village', 'orchard', 'woods', 'belfry'].map(id => `
        <div class="mm-cell" data-mm="${id}" style="background-image:url('${window.LARKFEN_ASSETS.maps[id]}')">
          <span class="mm-lbl">${id[0].toUpperCase() + id.slice(1)}</span>
          <div class="mm-markers" id="mm-m-${id}"></div>
          <div class="mm-dot hidden" id="mm-dot-${id}"></div>
        </div>
      `).join('');
      grid.querySelectorAll('.mm-cell').forEach(c => c.onclick = () => this.ui.openMenu('map'));
    }

    syncMinimapMarkers() {
      const st = this.state;
      for (const id of ['village', 'orchard', 'woods', 'belfry']) {
        const reg = window.LARKFEN_WORLD.REGIONS[id];
        const box = document.getElementById('mm-m-' + id);
        if (!box) continue;
        const dots = [];
        for (const eid of reg.echoes) {
          if (st.echoes.includes(eid)) continue;
          const m = window.LARKFEN_WORLD.ECHO_MEMORIES[eid];
          dots.push(`<i class="mm-echo" style="left:${(m.x / 1344 * 100).toFixed(1)}%;top:${(m.y / 756 * 100).toFixed(1)}%"></i>`);
        }
        box.innerHTML = dots.join('');
        const cell = box.parentElement;
        cell.classList.toggle('active', st.player.region === id);
      }
    }

    _updateMinimapPlayerDot() {
      const p = this.state.player;
      for (const id of ['village', 'orchard', 'woods', 'belfry']) {
        const dot = document.getElementById('mm-dot-' + id);
        if (!dot) continue;
        if (p.region === id) {
          dot.classList.remove('hidden');
          dot.style.left = (p.x / 1344 * 100).toFixed(1) + '%';
          dot.style.top = (p.y / 756 * 100).toFixed(1) + '%';
        } else {
          dot.classList.add('hidden');
        }
      }
    }

    updateHUD() {
      const st = this.state;
      const reg = window.LARKFEN_WORLD.REGIONS[st.player.region];
      const q = window.LARKFEN_QUESTS.QUESTS[st.quests.tracked] || window.LARKFEN_QUESTS.QUESTS.main_echoes;
      const hr = Math.floor(st.time.minutes / 60) % 24;
      const min = Math.floor(st.time.minutes % 60);
      const clock = `${String(hr).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
      const season = window.LARKFEN_WORLD.SEASONS[st.time.seasonIdx];

      document.getElementById('hud-region').textContent = reg ? reg.name : 'Larkfen';
      document.getElementById('hud-clock').textContent = `Day ${st.time.day} · ${season} · ${clock} · ${st.time.weather}`;
      document.getElementById('hud-objective').textContent = q.getStatus(st);
      document.getElementById('hud-stats').textContent = `✦ ${st.echoes.length}/8 · 🧰 ${st.chests.length}/8 · 🪙 ${st.coins} · 🐟 ${st.fishing.totalCaught || 0}`;
    }

    toast(msg) {
      const el = document.getElementById('toast');
      el.textContent = msg;
      el.classList.add('show');
      if (this.toastTimer) clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
    }

    vibrate(pattern) {
      if (this.state.settings.haptics && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) {
        try { navigator.vibrate(pattern); } catch {}
      }
    }

    renderFishingModal(f) { this.ui.renderFishingModal(f); }
    updateFishingHUD(f) { this.ui.updateFishingHUD(f); }
    showFishingResult(r) { this.ui.showFishingResult(r); }
    closeFishingModal() { this.ui.closeModal(); }

    // ====== MAIN LOOP ======
    _loop(now) {
      const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
      this.lastFrame = now;

      if (this.fishing.active) {
        this.fishing.update(dt);
      } else if (!this.ui.isPaused()) {
        this._update(dt);
      }
      this._render();
      requestAnimationFrame(t => this._loop(t));
    }

    _update(dt) {
      const st = this.state;
      const p = st.player;
      const reg = window.LARKFEN_WORLD.REGIONS[p.region];
      if (!reg) return;

      st.playTimeSec = (st.playTimeSec || 0) + dt;
      if (dt > 0.0001) this.fps = this.fps * 0.9 + (1 / dt) * 0.1;
      if (this.ui && this.ui.isPaused() && (this.joy.active || Object.keys(this.keys).length)) this._resetInputs();
      if (this.exitCooldown > 0) this.exitCooldown -= dt;
      if (this.sprintBuffTimer > 0) this.sprintBuffTimer -= dt;
      if (this.fadeAlpha > 0) this.fadeAlpha = Math.max(0, this.fadeAlpha - dt * 2.2);

      // Gentle time progression (~1 game minute every 1.4 real seconds)
      this.timeAccum += dt;
      if (this.timeAccum >= 1.4) {
        this.timeAccum -= 1.4;
        const wasNight = this.isNight();
        st.time.minutes = (st.time.minutes + 1) % (24 * 60);
        if (st.time.minutes === 0) st.time.day += 1;
        if (wasNight !== this.isNight()) this._syncAudioTheme();
        this.updateHUD();
      }

      // Auto-save every 60 seconds
      this.autoSaveAccum += dt;
      if (this.autoSaveAccum >= 60) {
        this.autoSaveAccum = 0;
        this.autoSave();
      }

      // Movement vector from Keyboard + Joystick + Gamepad + A* Path
      const kb = st.settings.keybinds;
      let vx = this.joy.vx, vy = this.joy.vy;
      if (this.keys[kb.left] || this.keys.arrowleft) vx -= 1;
      if (this.keys[kb.right] || this.keys.arrowright) vx += 1;
      if (this.keys[kb.up] || this.keys.arrowup) vy -= 1;
      if (this.keys[kb.down] || this.keys.arrowdown) vy += 1;

      // Optional Gamepad support
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads && pads[0];
      if (pad) {
        if (Math.abs(pad.axes[0]) > 0.2) vx += pad.axes[0];
        if (Math.abs(pad.axes[1]) > 0.2) vy += pad.axes[1];
      }

      if (Math.hypot(vx, vy) > 0.08) {
        this.pathQueue = [];
        this.pendingInteract = null;
      } else if (this.pathQueue.length) {
        const wp = this.pathQueue[0];
        const dx = wp.x - p.x, dy = wp.y - p.y;
        const d = Math.hypot(dx, dy);
        if (d < 10) {
          this.pathQueue.shift();
          if (!this.pathQueue.length && this.pendingInteract) {
            const targ = this.findNearestInteractable();
            if (targ) this.interact(targ);
            this.pendingInteract = null;
          }
        } else {
          vx = dx / d; vy = dy / d;
        }
      }

      const deadzone = st.settings.joyDeadzone ?? 0.14;
      const rawMag = Math.hypot(vx, vy);
      const mag = rawMag < deadzone ? 0 : Math.min(1, (rawMag - deadzone) / Math.max(0.1, 1 - deadzone));
      const isSprint = this.sprinting || this.sprintToggled || this.keys[kb.sprint] || this.sprintBuffTimer > 0;
      const boots = window.LARKFEN_DB.ITEMS[st.equipment.boots];
      const maxSpd = 108 * (boots?.bonus?.speedMult || 1.0) * (isSprint ? 1.48 : 1.0);
      const targetVx = mag > 0 ? (vx / rawMag) * maxSpd * mag : 0;
      const targetVy = mag > 0 ? (vy / rawMag) * maxSpd * mag : 0;

      // Crisp acceleration & prompt deceleration (responsive, never slippery)
      const accel = mag > 0 ? 18 : 24;
      const blend = Math.min(1, accel * dt);
      this.vel.x += (targetVx - this.vel.x) * blend;
      this.vel.y += (targetVy - this.vel.y) * blend;
      if (mag === 0 && Math.hypot(this.vel.x, this.vel.y) < 3) { this.vel.x = 0; this.vel.y = 0; }
      this.lastMoveVec = { x: this.vel.x, y: this.vel.y };

      const speedNow = Math.hypot(this.vel.x, this.vel.y);
      if (typeof p.elevation !== 'number') p.elevation = this.physics.getZoneElevation(reg, p.x, p.y);
      if (speedNow > 1.5) {
        const res = this.physics.moveCircle(reg, p.x, p.y, this.vel.x * dt, this.vel.y * dt, this.physics.PLAYER_RADIUS, true, p.elevation);
        const moved = Math.hypot(res.x - p.x, res.y - p.y);
        p.x = res.x; p.y = res.y;
        p.elevation = res.elevation ?? this.physics.resolveElevation(reg, p.x, p.y, p.elevation);

        if (this.physics.isCircleBlocked(reg, p.x, p.y, this.physics.PLAYER_RADIUS, p.elevation)) {
          const safe = this.physics.findNearestWalkable(reg, p.x, p.y, this.physics.PLAYER_RADIUS, 48);
          p.x = safe.x; p.y = safe.y;
          p.elevation = this.physics.getZoneElevation(reg, p.x, p.y);
        }

        // Facing direction (preserved when stopping!)
        if (Math.abs(this.vel.x) >= Math.abs(this.vel.y)) p.facing = this.vel.x < 0 ? 'left' : 'right';
        else p.facing = this.vel.y < 0 ? 'up' : 'down';

        // Velocity-synced stride (no sliding feet when pushed against a wall!)
        const actualSpeed = moved / Math.max(dt, 0.001);
        if (actualSpeed > 14) {
          this.walkPhase += dt * (actualSpeed / 14.5);
          this.stepSfxTimer -= dt;
          if (this.stepSfxTimer <= 0) {
            const surf = this.physics.getTerrainType(reg, p.x, p.y);
            if (this.audio.footstep) this.audio.footstep(surf);
            else this.audio.sfx('step');
            this.stepSfxTimer = isSprint ? 0.27 : 0.40;
          }
        } else {
          this.walkPhase = 0;
        }
      } else {
        this.walkPhase = 0; // Feet planted neatly together on stop!
      }

      // Pippin cat companion follows player smoothly if adopted
      if (st.worldFlags.catFollowing) {
        const cdx = (p.x - 24) - this.catFollower.x;
        const cdy = (p.y + 8) - this.catFollower.y;
        const cd = Math.hypot(cdx, cdy);
        if (cd > 26) {
          const cRes = this.physics.moveCircle(reg, this.catFollower.x, this.catFollower.y, (cdx / cd) * 86 * dt, (cdy / cd) * 86 * dt, 6, false);
          this.catFollower.x = cRes.x;
          this.catFollower.y = cRes.y;
          this.catFollower.facing = cdx < 0 ? 'left' : 'right';
        }
      }

      // Update NPCs (living A* schedules, obstacle avoidance, directional facing) & physics-validated Animals
      const dialogNpc = (this.ui && this.ui.isPaused()) ? this.activeDialogNpcId : null;
      if (reg.isV16Layered && this.v16Npcs) {
        this.v16Npcs.update(reg, dt, p, !!(this.ui && this.ui.modalOpen));
      } else {
        this.anim.update(dt, reg, this.npcs, this.animals, p, dialogNpc);
      }

      // Update ambient particles
      if (!st.settings.reducedMotion) {
        for (const pt of this.particles) {
          pt.phase += dt * 2;
          if (st.time.weather === 'Rain') {
            pt.x -= 45 * dt; pt.y += 280 * dt;
          } else {
            pt.x += (pt.vx + Math.sin(pt.phase) * 10) * dt;
            pt.y += pt.vy * dt;
          }
          if (pt.y > reg.h) { pt.y = 0; pt.x = Math.random() * reg.w; }
          if (pt.x < 0) pt.x = reg.w;
          if (pt.x > reg.w) pt.x = 0;
        }
      }

      // Region Exits (with 1.25s anti-bounce cooldown)
      if (this.exitCooldown <= 0) {
        for (const ex of (reg.exits || [])) {
          if (Math.hypot(p.x - ex.x, p.y - ex.y) < ex.r) {
            this.transitionTo(ex.to, ex.tx, ex.ty, ex.facing || null);
            return;
          }
        }
      }

      // Smooth camera tracking & boundary clamping
      this.cam.x += (p.x - this.cam.x) * Math.min(1, dt * 8);
      this.cam.y += (p.y - this.cam.y) * Math.min(1, dt * 8);

      // Contextual Action Button & Prompt
      this.nearbyTarget = this.findNearestInteractable();
      const actBtn = document.getElementById('btn-act');
      const actLbl = document.getElementById('act-label');
      const promptEl = document.getElementById('interact-prompt');
      if (this.nearbyTarget) {
        actLbl.textContent = this.nearbyTarget.action;
        actBtn.classList.add('ready');
        promptEl.textContent = this.isTouch
          ? `${this.nearbyTarget.action}: ${this.nearbyTarget.label}`
          : `[E] ${this.nearbyTarget.action}: ${this.nearbyTarget.label}`;
        promptEl.classList.remove('hidden');
      } else {
        actLbl.textContent = 'Act';
        actBtn.classList.remove('ready');
        promptEl.classList.add('hidden');
      }

      this._updateMinimapPlayerDot();
    }

    // ====== RENDERER ======
    _render() {
      const c = this.canvas, ctx = this.ctx;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.floor(c.clientWidth * dpr);
      const ch = Math.floor(c.clientHeight * dpr);
      if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; }

      const st = this.state;
      const p = st.player;
      const reg = window.LARKFEN_WORLD.REGIONS[p.region];
      if (!reg) return;

      const z = (st.settings.cameraZoom || 1.35) * dpr;
      const halfW = (c.width / 2) / z;
      const halfH = (c.height / 2) / z;

      // Prevent camera from exposing unfinished map edges
      let camX = this.cam.x, camY = this.cam.y;
      if (reg.w > halfW * 2) camX = Math.max(halfW, Math.min(reg.w - halfW, camX));
      else camX = reg.w / 2;
      if (reg.h > halfH * 2) camY = Math.max(halfH, Math.min(reg.h - halfH, camY));
      else camY = reg.h / 2;

      ctx.fillStyle = '#141a1d';
      ctx.fillRect(0, 0, c.width, c.height);

      ctx.save();
      ctx.translate(c.width / 2, c.height / 2);
      ctx.scale(z, z);
      ctx.translate(-camX, -camY);
      ctx.imageSmoothingEnabled = false;

      // 1. v16.3 Layered Scene Renderer (12-layer Y-sorted independent objects & 4-dir NPCs)
      if (reg.isV16Layered && this.v16Renderer) {
        this.v16Renderer.render(ctx, reg, performance.now() * 0.001);
        if (this.pathQueue.length) {
          ctx.fillStyle = 'rgba(255, 224, 130, 0.55)';
          for (const wp of this.pathQueue) {
            ctx.beginPath(); ctx.arc(wp.x, wp.y, 3, 0, Math.PI * 2); ctx.fill();
          }
        }
        const devBadge = document.getElementById('dev-coords');
        if (st.settings.devCollisionOverlay) {
          this._drawDevCollisionOverlay(ctx, reg);
          if (devBadge) {
            devBadge.classList.remove('hidden');
            devBadge.textContent = `${reg.id} (${Math.round(p.x)}, ${Math.round(p.y)}) · ${this.physics.getTerrainType(reg, p.x, p.y)} · F9 Overlay`;
          }
        } else if (devBadge) {
          devBadge.classList.add('hidden');
        }
        ctx.restore();
        if (this.fadeAlpha > 0.01) {
          ctx.fillStyle = `rgba(12,16,20,${this.fadeAlpha.toFixed(2)})`;
          ctx.fillRect(0, 0, c.width, c.height);
        }
        return;
      }

      // 1. Background Map or Interior Room
      const nowSec = performance.now() * 0.001;
      const mapImg = reg.type === 'exterior' ? this.images['map_' + reg.id] : null;
      if (reg.type === 'exterior') {
        if (mapImg) ctx.drawImage(mapImg, 0, 0, reg.w, reg.h);
        // v16.2 Animated Water (strictly masked to waterZones minus bridges/docks)
        this.environment.drawAnimatedWater(ctx, reg, nowSec, st.time.weather, st.settings.reducedMotion, this.animals, null);
      } else {
        this._drawInterior(ctx, reg);
      }

      // 2. Active A* path subtle breadcrumbs
      if (this.pathQueue.length) {
        ctx.fillStyle = 'rgba(255, 224, 130, 0.55)';
        for (const wp of this.pathQueue) {
          ctx.beginPath(); ctx.arc(wp.x, wp.y, 3, 0, Math.PI * 2); ctx.fill();
        }
      }

      // 3. Draw depth-sorted world entities (echoes, chests, forage, notice board, animals, NPCs, cat, player)
      const drawables = [];

      for (const eid of (reg.echoes || [])) {
        if (st.echoes.includes(eid)) continue;
        const m = window.LARKFEN_WORLD.ECHO_MEMORIES[eid];
        drawables.push({
          y: m.y,
          draw: () => {
            const bob = st.settings.reducedMotion ? 0 : Math.sin(nowSec * 3.0 + m.x) * 3.2;
            // Grounded anchor ring so marker sits clearly on the planks/earth rather than floating ambiguously
            ctx.strokeStyle = 'rgba(255, 226, 146, 0.58)';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.ellipse(m.x, m.y + 1, 11, 4.2, 0, 0, Math.PI * 2);
            ctx.stroke();
            const g = ctx.createRadialGradient(m.x, m.y - 12 + bob, 2, m.x, m.y - 12 + bob, 20);
            g.addColorStop(0, 'rgba(255,246,196,0.92)');
            g.addColorStop(0.5, 'rgba(255,206,104,0.48)');
            g.addColorStop(1, 'rgba(255,206,104,0)');
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.arc(m.x, m.y - 12 + bob, 20, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fffbe0';
            ctx.beginPath(); ctx.arc(m.x, m.y - 12 + bob, 4.8, 0, Math.PI * 2); ctx.fill();
          }
        });
      }

      // REG-008 FIX: Cohesive hand-painted illustrated chests (render both closed & open states with soft ground shadows!)
      for (const ch of (reg.chests || [])) {
        const isOpen = st.chests.includes(ch.id);
        const style = ch.style || 'wood';
        const sprKey = `chest_${style}_${isOpen ? 'open' : 'closed'}`;
        drawables.push({
          y: ch.y,
          draw: () => {
            const spr = this.images[sprKey] || this.images.chest_wood_closed || this.images.chest;
            ctx.fillStyle = 'rgba(20, 16, 12, 0.34)';
            ctx.beginPath();
            ctx.ellipse(ch.x, ch.y + 3, 16, 6.2, 0, 0, Math.PI * 2);
            ctx.fill();
            if (spr) ctx.drawImage(spr, ch.x - 18, ch.y - 30, 36, 36);
          }
        });
      }

      for (const fg of (reg.forageables || [])) {
        if (st.foragePicked.includes(fg.id)) continue;
        const it = window.LARKFEN_DB.ITEMS[fg.item];
        drawables.push({
          y: fg.y,
          draw: () => {
            ctx.fillStyle = 'rgba(255,245,190,0.3)';
            ctx.beginPath(); ctx.arc(fg.x, fg.y - 4, 12, 0, Math.PI * 2); ctx.fill();
            ctx.font = '15px sans-serif'; ctx.textAlign = 'center';
            ctx.fillText(it?.icon || '🌿', fg.x, fg.y + 1);
          }
        });
      }

      for (const lm of (reg.landmarks || [])) {
        if (lm.sprite && this.images[lm.sprite]) {
          drawables.push({
            y: lm.y,
            draw: () => {
              const spr = this.images[lm.sprite];
              ctx.drawImage(spr, lm.x - 22, lm.y - 44, 44, 48);
            }
          });
        }
      }

      for (const a of this.animals) {
        if (a.region !== reg.id) continue;
        if (a.id === 'cat_pippin' && st.worldFlags.catFollowing) continue;
        drawables.push({
          y: a.y,
          draw: () => this.anim.drawAnimal(ctx, this.images, a, st.settings.reducedMotion)
        });
      }

      if (st.worldFlags.catFollowing && this.images.cat) {
        drawables.push({
          y: this.catFollower.y,
          draw: () => {
            ctx.fillStyle = 'rgba(18,16,12,0.28)';
            ctx.beginPath(); ctx.ellipse(this.catFollower.x, this.catFollower.y + 2, 10, 4, 0, 0, Math.PI * 2); ctx.fill();
            ctx.save();
            ctx.translate(this.catFollower.x, this.catFollower.y);
            if (this.catFollower.facing === 'left') ctx.scale(-1, 1);
            ctx.drawImage(this.images.cat, -13, -22, 26, 24);
            ctx.restore();
          }
        });
      }

      for (const n of this.npcs) {
        if (n.region !== reg.id) continue;
        drawables.push({
          y: n.y,
          draw: () => this.anim.drawNPC(ctx, this.images, n, Math.hypot(p.x - n.x, p.y - n.y), st.settings.reducedMotion)
        });
      }

      // Player sprite (6-frame smooth directional walk/run/idle with grounded anchor)
      drawables.push({
        y: p.y,
        draw: () => {
          const isMoving = this.walkPhase > 0;
          const isSpr = this.sprinting || this.sprintToggled || this.sprintBuffTimer > 0;
          ctx.save();
          if (p.cloakTint === 'forest') ctx.filter = 'hue-rotate(95deg)';
          else if (p.cloakTint === 'indigo') ctx.filter = 'hue-rotate(215deg)';
          else if (p.cloakTint === 'amber') ctx.filter = 'hue-rotate(36deg) saturate(1.25)';
          this.anim.drawPlayer(ctx, this.images, p, this.walkPhase, isMoving, isSpr, st.settings.reducedMotion);
          ctx.restore();
        }
      });

      // v16.2 Genuine 3D Foreground Environmental Occlusion (interleaved by exact sortY!)
      if (reg.type === 'exterior' && mapImg) {
        const viewRect = { minX: camX - halfW - 60, maxX: camX + halfW + 60, minY: camY - halfH - 60, maxY: camY + halfH + 60 };
        this.occlusion.enqueueOccluders(drawables, ctx, reg, mapImg, viewRect);
      }

      drawables.sort((a, b) => a.y - b.y);
      for (const d of drawables) d.draw();

      // v16.2 Subtle Ambient Environmental Motion (Starling Windmill blades, chimney smoke, beehive bees, lantern flicker)
      if (reg.type === 'exterior') {
        this.environment.drawAmbientDetails(ctx, reg, nowSec, st.settings.reducedMotion);
      }

      // 4. Translucent walk-behind tree canopies (v13 feature preserved & refined)
      const regTrees = this.trees[reg.id] || [];
      if (reg.type === 'exterior' && mapImg && regTrees.length) {
        for (const t of regTrees) {
          const [x1, y1, x2, y2] = t.canopy || [0, 0, 0, 0];
          const trunkY = t.trunk_y || y2;
          if (p.y < trunkY && p.x > x1 - 16 && p.x < x2 + 16 && p.y > y1 - 10) {
            ctx.save();
            ctx.globalAlpha = 0.52;
            ctx.drawImage(mapImg, x1, y1, x2 - x1, y2 - y1, x1, y1, x2 - x1, y2 - y1);
            ctx.restore();
          }
        }
      }

      // 5. Subtle highlight ring on nearby interactable
      if (this.nearbyTarget) {
        const t = this.nearbyTarget;
        ctx.strokeStyle = 'rgba(255, 224, 128, 0.8)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(t.x, t.y + 2, 18 + Math.sin(nowSec * 5) * 2, 8, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 6. Region Exit Signposts (only when approaching)
      for (const ex of (reg.exits || [])) {
        if (Math.hypot(p.x - ex.x, p.y - ex.y) < 130) {
          ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
          const tw = ctx.measureText(ex.label).width + 14;
          ctx.fillStyle = 'rgba(18,26,30,0.82)';
          ctx.fillRect(ex.x - tw / 2, ex.y - 26, tw, 18);
          ctx.strokeStyle = '#e5bc68'; ctx.lineWidth = 1;
          ctx.strokeRect(ex.x - tw / 2, ex.y - 26, tw, 18);
          ctx.fillStyle = '#fff0c4';
          ctx.fillText(ex.label, ex.x, ex.y - 14);
        }
      }

      // 6b. Foreground Occlusion Regions (roof eaves & tree canopies over player)
      if (reg.occluders && reg.occluders.length && this.images['map_' + reg.id]) {
        const mapImg = this.images['map_' + reg.id];
        const sxRatio = mapImg.naturalWidth / reg.w;
        const syRatio = mapImg.naturalHeight / reg.h;
        for (const occ of reg.occluders) {
          if (p.y < occ.sortY) {
            ctx.drawImage(
              mapImg,
              occ.x * sxRatio, occ.y * syRatio, occ.w * sxRatio, occ.h * syRatio,
              occ.x, occ.y, occ.w, occ.h
            );
          }
        }
      }

      // 7. Ambient particles (butterflies, fireflies, leaves, rain)
      if (!st.settings.reducedMotion && reg.type === 'exterior') {
        const night = this.isNight();
        for (const pt of this.particles) {
          if (st.time.weather === 'Rain') {
            ctx.strokeStyle = 'rgba(180,220,255,0.45)';
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(pt.x, pt.y); ctx.lineTo(pt.x - 4, pt.y + 12); ctx.stroke();
          } else if (night && pt.kind === 'firefly') {
            ctx.fillStyle = `rgba(255,235,130,${0.4 + 0.5 * Math.sin(pt.phase * 2)})`;
            ctx.beginPath(); ctx.arc(pt.x, pt.y, 2.2, 0, Math.PI * 2); ctx.fill();
          } else if (!night && pt.kind === 'butterfly') {
            ctx.fillStyle = 'rgba(255,220,165,0.75)';
            ctx.fillRect(pt.x, pt.y, 3, 2);
          }
        }
      }

      // 8. Dynamic Day-Night Cycle, Mist & Lantern/Window Lighting
      this._drawLighting(ctx, reg);

      // 9. v16.2 QA Debug Mode & Collision Visualizer (F9 or Options toggle, OFF by default)
      const devBadge = document.getElementById('dev-coords');
      const qaPanel = document.getElementById('qa-panel');
      if (st.settings.devCollisionOverlay) {
        this._drawDevCollisionOverlay(ctx, reg);
        if (devBadge) {
          devBadge.classList.remove('hidden');
          devBadge.textContent = `${reg.id} (${Math.round(p.x)}, ${Math.round(p.y)}) · ${this.physics.getTerrainType(reg, p.x, p.y)} · ${Math.round(this.fps)} FPS · F9 QA`;
        }
        this._syncQAPanel(reg);
      } else {
        if (devBadge) devBadge.classList.add('hidden');
        if (qaPanel) qaPanel.classList.add('hidden');
      }

      ctx.restore();

      if (this.fadeAlpha > 0.01) {
        ctx.fillStyle = `rgba(12,16,20,${this.fadeAlpha.toFixed(2)})`;
        ctx.fillRect(0, 0, c.width, c.height);
      }
    }

    _syncQAPanel(reg) {
      const panel = document.getElementById('qa-panel');
      if (!panel) return;
      panel.classList.remove('hidden');
      if (!panel.dataset.built) {
        panel.dataset.built = '1';
        const layers = [
          ['solids', 'Solids'], ['walkable', 'Bridges/Water'],
          ['player', 'Player'], ['path', 'A* Path'],
          ['exits', 'Exits/Spawns'], ['interactions', 'Interact'],
          ['npcs', 'NPC Routes'], ['occluders', 'Occluders'],
          ['labels', 'Object IDs']
        ];
        panel.innerHTML = `
          <div class="qa-head"><span>QA Debug · v16.2</span><button class="qa-btn" style="flex:0;padding:1px 6px" id="qa-close">✕</button></div>
          <div class="qa-meta" id="qa-meta"></div>
          <div class="qa-toggles">${layers.map(([k, lbl]) => `<label><input type="checkbox" data-qa-layer="${k}" ${this.qaLayers[k] ? 'checked' : ''}/>${lbl}</label>`).join('')}</div>
          <div class="qa-actions">
            <button class="qa-btn" id="qa-shot">📷 Shot</button>
            <button class="qa-btn" id="qa-bug">🐞 Bug JSON</button>
          </div>
          <div class="qa-log" id="qa-log">No recent collisions</div>
        `;
        panel.querySelectorAll('input[data-qa-layer]').forEach(cb => {
          cb.onchange = () => { this.qaLayers[cb.dataset.qaLayer] = cb.checked; };
        });
        panel.querySelector('#qa-close').onclick = () => {
          this.state.settings.devCollisionOverlay = false;
          panel.classList.add('hidden');
        };
        panel.querySelector('#qa-shot').onclick = () => this.captureQAScreenshot();
        panel.querySelector('#qa-bug').onclick = () => this.exportBugReportJSON();
      }
      const p = this.state.player;
      const meta = panel.querySelector('#qa-meta');
      if (meta) {
        meta.textContent = `${reg.id} (${Math.round(p.x)},${Math.round(p.y)}) dir:${p.facing} · ${Math.round(this.fps)} FPS · r:${this.physics.PLAYER_RADIUS}`;
      }
      const logEl = panel.querySelector('#qa-log');
      if (logEl) {
        const cols = this.physics.recentCollisions || [];
        logEl.innerHTML = cols.length
          ? cols.slice(0, 4).map(c => `• ${c.label} (${c.x},${c.y})`).join('<br/>')
          : 'No recent collisions';
      }
    }

    captureQAScreenshot() {
      const prev = this.state.settings.devCollisionOverlay;
      // 1. Capture with overlay
      this.state.settings.devCollisionOverlay = true;
      this._render();
      const withOverlay = this.canvas.toDataURL('image/png');
      // 2. Capture clean without overlay
      this.state.settings.devCollisionOverlay = false;
      this._render();
      const clean = this.canvas.toDataURL('image/png');
      this.state.settings.devCollisionOverlay = prev;
      this._render();
      window.__larkfenLastQACapture = { region: this.state.player.region, x: Math.round(this.state.player.x), y: Math.round(this.state.player.y), withOverlay, clean };
      try {
        const a = document.createElement('a');
        a.href = withOverlay;
        a.download = `larkfen-qa-${this.state.player.region}-${Math.round(this.state.player.x)}-${Math.round(this.state.player.y)}.png`;
        a.click();
      } catch (_) {}
      this.toast('📷 Captured QA screenshots (clean + overlay)');
      return window.__larkfenLastQACapture;
    }

    exportBugReportJSON() {
      const p = this.state.player;
      const reg = window.LARKFEN_WORLD.REGIONS[p.region];
      const report = {
        game: 'Lanterns of Larkfen',
        version: '16.2.0',
        timestamp: new Date().toISOString(),
        region: p.region,
        regionName: reg ? reg.name : p.region,
        coordinates: { x: Math.round(p.x), y: Math.round(p.y) },
        facing: p.facing,
        surface: reg ? this.physics.getTerrainType(reg, p.x, p.y) : 'unknown',
        fps: Math.round(this.fps),
        viewport: { w: window.innerWidth, h: window.innerHeight, dpr: window.devicePixelRatio || 1 },
        recentCollisions: (this.physics.recentCollisions || []).slice(0, 8),
        activeQuests: this.state.quests?.active || [],
        worldFlags: this.state.worldFlags || {},
        notes: ''
      };
      window.__larkfenLastBugReport = report;
      try {
        const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `larkfen-bug-${p.region}-${Math.round(p.x)}-${Math.round(p.y)}.json`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } catch (_) {}
      this.toast('🐞 Exported QA Bug Report JSON');
      return report;
    }

    _drawShapePath(ctx, s) {
      if (s.shape === 'circle') {
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      } else if (s.shape === 'poly' && s.pts && s.pts.length) {
        ctx.beginPath();
        ctx.moveTo(s.pts[0][0], s.pts[0][1]);
        for (let i = 1; i < s.pts.length; i++) ctx.lineTo(s.pts[i][0], s.pts[i][1]);
        ctx.closePath();
      } else {
        ctx.beginPath(); ctx.rect(s.x, s.y, s.w, s.h);
      }
    }

    _drawPlayer(ctx) {
      const p = this.state.player;
      const st = this.state;
      const isMoving = Math.hypot(this.vel.x, this.vel.y) > 4 || this.pathQueue.length > 0;
      const isSpr = !!(this.keys['ShiftLeft'] || this.keys['ShiftRight'] || this.sprintHeld || this.sprintToggled);
      if (this.anim && this.anim.drawPlayer) {
        this.anim.drawPlayer(ctx, this.images, p, this.walkPhase, isMoving, isSpr, st.settings.reducedMotion);
      }
    }

    _drawDevCollisionOverlay(ctx, reg) {
      ctx.save();
      const L = this.qaLayers;
      // 1. Walkable water, bridges, docks & boundsPoly
      if (L.walkable) {
        for (const wz of (reg.waterZones || [])) {
          ctx.fillStyle = 'rgba(40, 130, 255, 0.28)';
          ctx.strokeStyle = 'rgba(90, 180, 255, 0.85)';
          ctx.lineWidth = 1.2;
          this._drawShapePath(ctx, wz); ctx.fill(); ctx.stroke();
        }
        for (const br of [...(reg.bridges || []), ...(reg.docks || [])]) {
          ctx.fillStyle = 'rgba(70, 235, 130, 0.34)';
          ctx.strokeStyle = 'rgba(120, 255, 165, 0.95)';
          ctx.lineWidth = 1.6;
          this._drawShapePath(ctx, br); ctx.fill(); ctx.stroke();
        }
        if (reg.boundsPoly) {
          ctx.strokeStyle = 'rgba(0, 240, 255, 0.9)';
          ctx.lineWidth = 1.6;
          this._drawShapePath(ctx, { shape: 'poly', pts: reg.boundsPoly });
          ctx.stroke();
        }
      }
      // 2. Solid colliders (red)
      if (L.solids) {
        for (const c of this.physics.getColliders(reg)) {
          ctx.fillStyle = 'rgba(255, 56, 56, 0.38)';
          ctx.strokeStyle = 'rgba(255, 115, 115, 0.92)';
          ctx.lineWidth = 1.5;
          this._drawShapePath(ctx, c); ctx.fill(); ctx.stroke();
          if (L.labels && c.label) {
            ctx.fillStyle = '#fff'; ctx.font = '9px sans-serif'; ctx.textAlign = 'center';
            const lx = c.shape === 'circle' ? c.x : (c.x + c.w / 2);
            const ly = c.shape === 'circle' ? c.y : (c.y + c.h / 2);
            ctx.fillText(c.label, lx, ly);
          }
        }
      }
      // 2b. Staircases (amber), Cliff Faces (orange-red), Elevated Terraces (cyan dashed)
      if (L.walkable) {
        for (const ez of (reg.elevatedZones || [])) {
          ctx.strokeStyle = 'rgba(60, 230, 255, 0.85)';
          ctx.lineWidth = 1.4;
          ctx.setLineDash([5, 4]);
          this._drawShapePath(ctx, ez); ctx.stroke();
          ctx.setLineDash([]);
        }
        for (const stz of (reg.stairZones || [])) {
          ctx.fillStyle = 'rgba(255, 196, 64, 0.34)';
          ctx.strokeStyle = 'rgba(255, 224, 110, 0.95)';
          ctx.lineWidth = 1.6;
          this._drawShapePath(ctx, stz); ctx.fill(); ctx.stroke();
        }
      }
      if (L.solids) {
        for (const cl of (reg.cliffZones || [])) {
          ctx.fillStyle = 'rgba(210, 82, 24, 0.42)';
          ctx.strokeStyle = 'rgba(255, 130, 60, 0.95)';
          ctx.lineWidth = 1.6;
          this._drawShapePath(ctx, cl); ctx.fill(); ctx.stroke();
        }
      }
      // 3. Foreground Occluders (purple)
      const occList = this.occlusion ? this.occlusion.getOccluders(reg.id) : (reg.occluders || []);
      if (L.occluders && occList.length) {
        ctx.strokeStyle = 'rgba(195, 115, 255, 0.9)';
        ctx.fillStyle = 'rgba(180, 90, 255, 0.14)';
        ctx.lineWidth = 1.3;
        for (const occ of occList) {
          this._drawShapePath(ctx, occ); ctx.fill(); ctx.stroke();
        }
      }
      // 4. Interaction zones (sky blue)
      if (L.interactions) {
        ctx.strokeStyle = 'rgba(80, 195, 255, 0.85)';
        ctx.lineWidth = 1.4;
        for (const lm of (reg.landmarks || [])) {
          ctx.beginPath(); ctx.arc(lm.x, lm.y, lm.r || 42, 0, Math.PI * 2); ctx.stroke();
          if (L.labels) {
            ctx.fillStyle = '#a8e6ff'; ctx.font = '9px sans-serif'; ctx.textAlign = 'center';
            ctx.fillText(lm.id, lm.x, lm.y - 4);
          }
        }
      }
      // 5. Exits & Spawn points (gold / cyan)
      if (L.exits) {
        ctx.strokeStyle = 'rgba(255, 215, 80, 0.95)';
        ctx.lineWidth = 1.8;
        for (const ex of (reg.exits || [])) {
          ctx.beginPath(); ctx.arc(ex.x, ex.y, ex.r || 36, 0, Math.PI * 2); ctx.stroke();
        }
        if (reg.spawn) {
          ctx.fillStyle = '#00f5d4';
          ctx.beginPath(); ctx.arc(reg.spawn.x, reg.spawn.y, 5, 0, Math.PI * 2); ctx.fill();
        }
      }
      // 6. Active A* path (gold line + nav nodes)
      if (L.path && this.pathQueue.length) {
        ctx.strokeStyle = '#ffe066'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(this.state.player.x, this.state.player.y);
        for (const wp of this.pathQueue) ctx.lineTo(wp.x, wp.y);
        ctx.stroke();
        ctx.fillStyle = '#ffe066';
        for (const wp of this.pathQueue) { ctx.beginPath(); ctx.arc(wp.x, wp.y, 3, 0, Math.PI * 2); ctx.fill(); }
      }
      // 7. Player radius & velocity
      const p = this.state.player;
      if (L.player) {
        ctx.fillStyle = 'rgba(255, 240, 90, 0.45)'; ctx.strokeStyle = '#fff066'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(p.x, p.y, this.physics.PLAYER_RADIUS, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      // 8. NPCs & navigation routes (magenta)
      if (L.npcs) {
        ctx.strokeStyle = '#ff78e8'; ctx.lineWidth = 1.5;
        for (const n of this.npcs) {
          if (n.region !== p.region) continue;
          ctx.beginPath(); ctx.arc(n.x, n.y, 8, 0, Math.PI * 2); ctx.stroke();
          if (n.route && n.route.length) {
            ctx.beginPath();
            ctx.moveTo(n.route[0][0], n.route[0][1]);
            for (let i = 1; i < n.route.length; i++) ctx.lineTo(n.route[i][0], n.route[i][1]);
            ctx.closePath(); ctx.stroke();
          }
        }
      }
      ctx.restore();
    }

    _drawInterior(ctx, reg) {
      if (reg.illustratedInterior && this.images['map_' + reg.id]) {
        ctx.drawImage(this.images['map_' + reg.id], 0, 0, reg.w, reg.h);
        ctx.save();
        ctx.fillStyle = 'rgba(255, 224, 148, 0.22)';
        ctx.fillRect(reg.w / 2 - 44, reg.h - 46, 88, 16);
        ctx.restore();
        return;
      }

      const pal = reg.palette;
      ctx.fillStyle = pal.wall;
      ctx.fillRect(0, 0, reg.w, reg.h);
      // Floor planks / flagstones
      ctx.fillStyle = pal.floor;
      ctx.fillRect(60, 102, reg.w - 120, reg.h - 140);
      ctx.fillStyle = pal.floorAlt;
      for (let y = 102; y < reg.h - 38; y += 26) ctx.fillRect(60, y, reg.w - 120, 2);
      // Woven center rug
      ctx.fillStyle = pal.rug;
      ctx.fillRect(220, 224, 280, 118);
      ctx.strokeStyle = pal.trim; ctx.lineWidth = 3;
      ctx.strokeRect(226, 230, 268, 106);
      // Exit mat
      ctx.fillStyle = pal.trim;
      ctx.fillRect(322, 404, 76, 18);
      // Furniture blocks with crisp labels
      for (const o of (reg.obstacles || [])) {
        ctx.fillStyle = '#3b2b1e';
        ctx.fillRect(o.x, o.y, o.w, o.h);
        ctx.strokeStyle = pal.trim; ctx.lineWidth = 2;
        ctx.strokeRect(o.x + 1, o.y + 1, o.w - 2, o.h - 2);
        ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
        ctx.fillStyle = '#f5dfb2';
        ctx.fillText(o.label, o.x + o.w / 2, o.y + o.h / 2 + 4);
      }
    }

    _drawLighting(ctx, reg) {
      const st = this.state;
      const hr = (st.time.minutes / 60) % 24;
      let tint = null;
      if (reg.type === 'exterior') {
        if (hr >= 18 && hr < 20.5) tint = 'rgba(210, 115, 58, 0.22)'; // Warm golden dusk
        else if (hr >= 20.5 || hr < 5.5) tint = 'rgba(18, 28, 58, 0.42)'; // Starlit night
        else if (hr >= 5.5 && hr < 7.5) tint = 'rgba(245, 195, 130, 0.14)'; // Dawn
      }
      if (tint) {
        ctx.fillStyle = tint;
        ctx.fillRect(0, 0, reg.w, reg.h);
      }
      if (st.time.weather === 'Mist' && reg.type === 'exterior') {
        ctx.fillStyle = 'rgba(210, 225, 235, 0.16)';
        ctx.fillRect(0, 0, reg.w, reg.h);
      }
      // Warm lantern & window glows
      const night = this.isNight();
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const l of (reg.lights || [])) {
        if (l.nightOnly && !night) continue;
        if (l.wellBoost && !st.worldFlags.wellAwakened && !night) continue;
        const r = l.wellBoost && st.worldFlags.wellAwakened ? l.r * 1.45 : l.r;
        const g = ctx.createRadialGradient(l.x, l.y, 4, l.x, l.y, r);
        g.addColorStop(0, l.color);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(l.x, l.y, r, 0, Math.PI * 2); ctx.fill();
      }
      // Player carries a soft warm pocket lantern at night
      if (night || reg.id === 'ruin_chamber') {
        const p = st.player;
        const g = ctx.createRadialGradient(p.x, p.y - 16, 4, p.x, p.y - 16, 86);
        g.addColorStop(0, 'rgba(255,222,132,0.34)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x, p.y - 16, 86, 0, Math.PI * 2); ctx.fill();
      }
      // v16.0 Persistent world visual states
      if (reg.id === 'village' && st.worldFlags.crossingLanternLit) {
        const g = ctx.createRadialGradient(600, 516, 4, 600, 516, 95);
        g.addColorStop(0, 'rgba(255,214,116,0.52)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(600, 516, 95, 0, Math.PI * 2); ctx.fill();
      }
      if (reg.id === 'village' && st.worldFlags.wellAwakened) {
        const t = performance.now() * 0.0018;
        for (let i = 0; i < 8; i++) {
          const ang = t + (i * Math.PI * 2) / 8;
          const fx = 672 + Math.cos(ang) * (78 + Math.sin(t * 2 + i) * 14);
          const fy = 368 + Math.sin(ang) * (54 + Math.cos(t * 2 + i) * 10);
          ctx.fillStyle = 'rgba(255, 232, 140, 0.72)';
          ctx.beginPath(); ctx.arc(fx, fy, 3.2, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.restore();
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    window.LARKFEN_GAME = new LarkfenGame();
    window.LARKFEN_GAME.boot();
  });
})();
